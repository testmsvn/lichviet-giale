import { ApiError, merge, combine } from "./merge.mjs";
import { random, hash } from "./auth.mjs";
const fields = [
  "anniversaries",
  "customLabels",
  "userProfile",
  "ownerName",
  "spouseName",
  "ancestorName",
  "address",
  "mien",
  "birthYear",
  "role",
  "phone",
  "notifyDays",
  "notifyHour",
];
function sanitize(body) {
  const result = {};
  for (const field of fields)
    if (body[field] !== undefined) result[field] = body[field];
  for (const field of ["anniversaries", "customLabels", "notifyDays"])
    if (result[field] !== undefined && !Array.isArray(result[field]))
      throw new ApiError(400, `${field} phải là danh sách.`);
  if (result.anniversaries) {
    if (
      result.anniversaries.length > 10000 ||
      result.anniversaries.some((v) => !v || typeof v.id !== "string") ||
      new Set(result.anniversaries.map((v) => v.id)).size !==
        result.anniversaries.length
    )
      throw new ApiError(400, "Ngày giỗ cần ID duy nhất và tối đa 10000 mục.");
  }
  if (result.userProfile) {
    if (
      typeof result.userProfile !== "object" ||
      Array.isArray(result.userProfile)
    )
      throw new ApiError(400, "Hồ sơ không hợp lệ.");
    result.userProfile = Object.fromEntries(
      Object.entries(result.userProfile).filter(
        ([k, v]) =>
          (k.startsWith("lv_profile_") ||
            ["lv_family_genealogy_v1", "lv_custom_book_labels_v1"].includes(
              k,
            )) &&
          typeof v === "string",
      ),
    );
  }
  return result;
}
export function books(app, store, auth, config, google) {
  const get = (id) => {
    let b = store.get("books", id);
    const visited = new Set();
    while (b?.alias) {
      if (visited.has(b.alias)) throw new ApiError(500, "Alias cycle");
      visited.add(b.alias);
      b = store.get("books", b.alias);
    }
    if (!b || b.deleted) throw new ApiError(404, "Không tìm thấy sổ.");
    return b;
  };
  const owned = (b, req, secret) => {
    const user = auth.session(req)?.userId;
    return (
      !!user &&
      (b.owners.includes(user) || secret === auth.capability("admin", b.id))
    );
  };
  const assertOwner = (b, req, secret, allowLink = false) => {
    const user = auth.requireUser(req);
    if (!(b.owners.includes(user) || (allowLink && owned(b, req, secret))))
      throw new ApiError(403, "Bạn không có quyền quản lý sổ này.");
  };
  const findFor = (user) =>
    store
      .all("books")
      .find((b) => !b.alias && !b.deleted && b.owners?.includes(user));
  const identities = (b) => {
    const profiles = {};
    for (const user of b.owners) {
      for (const provider of ["google", "zalo"]) {
        const p = auth.profileFor(user, provider);
        if (p) profiles[provider] = p;
      }
    }
    const g = profiles.google,
      z = profiles.zalo;
    return {
      googleSub: g?.sub,
      googleEmail: g?.email,
      googleName: g?.name,
      googleAvatar: g?.avatar,
      zaloUid: z?.sub,
      zaloName: z?.name,
      zaloAvatar: z?.avatar,
      ownerGoogleConnected: !!g,
      ownerZaloConnected: !!z,
    };
  };
  const shareKey = (b) =>
    hash(auth.capability("share", b.id + ":" + b.shareVersion)).toUpperCase();
  const save = (b, payload, actor) => {
    b = {
      ...b,
      payload,
      revision: b.revision + 1,
      updatedAt: new Date().toISOString(),
    };
    store.put("books", b.id, b);
    store.saveRevision(b.id, b.revision, payload);
    google.enqueue(
      "book",
      b.id,
      b.revision,
      payload.userProfile?.lv_family_genealogy_v1,
    );
    store.audit(actor, "book.save", b.id);
    return b;
  };
  const create = (user, payload) => {
    const b = {
      id: "GD-" + hash(random()).slice(0, 24).toUpperCase(),
      owners: [user],
      shareVersion: 1,
      payload: { anniversaries: [], customLabels: [], ...payload },
      revision: 0,
      createdAt: new Date().toISOString(),
    };
    return save(b, b.payload, user);
  };
  const result = (b, isOwner, labels = "") => {
    const identity = identities(b);
    let payload = b.payload;
    if (!isOwner) {
      const selected = labels ? labels.split("|") : [];
      payload = {
        anniversaries: (b.payload.anniversaries || [])
          .filter(
            (a) =>
              !a.readOnly &&
              (!selected.length ||
                selected.includes(a.bookLabel || a.category)),
          )
          .map((a) => ({ ...a, readOnly: true })),
        customLabels: b.payload.customLabels || [],
      };
    }
    return {
      ok: true,
      familyId: b.id,
      isOwner,
      revision: b.revision,
      updatedAt: b.updatedAt,
      payload,
      anniversaries: payload.anniversaries,
      ownerLabel:
        b.payload.ownerName ||
        identity.googleName ||
        identity.zaloName ||
        "Gia đình",
      ownerAvatar: identity.googleAvatar || identity.zaloAvatar || "",
      ...(isOwner ? identity : {}),
      ...(isOwner
        ? {
            googleStorage: google.status("book", b.id),
            adminSecret: auth.capability("admin", b.id),
            joinKey: shareKey(b),
            bookShortUrl: `${config.origin}/so-gio-gia-tien?family=${b.id}&key=${shareKey(b)}`,
            members: b.members || [],
            notifyDays: payload.notifyDays || [7, 3, 1, 0],
            notifyHour: payload.notifyHour || "06:00",
            phone: payload.phone,
          }
        : {}),
    };
  };
  const requireRead = (req, b, params) => {
    const owner = owned(b, req, params.adminSecret);
    const member = b.members?.some(
      (m) => m.userId === auth.session(req)?.userId,
    );
    if (!owner && !member && params.key !== shareKey(b))
      throw new ApiError(
        403,
        "Liên kết chia sẻ không hợp lệ hoặc quyền truy cập đã bị thu hồi.",
      );
    return owner;
  };
  app.get("/s/:code", (req, res, next) => {
    if (req.params.code.startsWith("GP-")) return next();
    const candidate = req.params.code.startsWith("GD-")
      ? req.params.code
      : "GD-" + req.params.code;
    const b = get(candidate);
    const params = new URLSearchParams({ family: b.id });
    if (req.query.key) params.set("key", String(req.query.key));
    if (req.query.labels) params.set("nhom", String(req.query.labels));
    res.redirect("/so-gio-gia-tien?" + params);
  });
  app.post("/api/family-book/save", (req, res) => {
    const user = auth.requireUser(req),
      input = sanitize(req.body);
    const data = store.transaction(() => {
      if (!req.body.familyId) {
        if (findFor(user))
          throw new ApiError(409, "Tài khoản đã có sổ. Hãy mở sổ hiện có.");
        return result(create(user, input), true);
      }
      let b;
      try {
        b = get(req.body.familyId);
      } catch (e) {
        const z = auth.profileFor(user, "zalo");
        if (
          e.status === 404 &&
          z &&
          req.body.familyId === `ZALO-${z.sub}` &&
          !findFor(user)
        )
          return result(create(user, input), true);
        throw e;
      }
      assertOwner(b, req, req.body.adminSecret);
      const version = req.body.baseRevision;
      if (!Number.isInteger(version))
        throw new ApiError(428, "Cần tải phiên bản sổ trước khi lưu.", {
          code: "REVISION_REQUIRED",
        });
      const base = store.revision(req.body.familyId, version);
      if (!base)
        throw new ApiError(409, "Phiên bản gốc không còn tồn tại.", {
          code: "SYNC_CONFLICT",
        });
      const proposed = { ...base, ...input };
      const payload =
        version === b.revision && req.body.familyId === b.id
          ? proposed
          : merge(base, proposed, b.payload);
      return result(save(b, payload, user), true);
    });
    res.json(data);
  });
  app.get("/api/family-book/get", (req, res) => {
    const b = get(req.query.familyId);
    res.json(
      result(b, requireRead(req, b, req.query), String(req.query.labels || "")),
    );
  });
  app.get("/api/family-book/list", (req, res) => {
    const user = auth.requireUser(req);
    res.json({
      ok: true,
      books: store
        .all("books")
        .filter((b) => !b.alias && !b.deleted && b.owners.includes(user))
        .map((b) => result(b, true)),
    });
  });
  app.get("/api/family-book/restore-by-zalo", (req, res) => {
    const user = auth.requireUser(req),
      z = auth.profileFor(user, "zalo");
    if (!z || z.sub !== req.query.zaloUid)
      throw new ApiError(403, "Cần xác thực Zalo chính chủ.");
    const b = findFor(user);
    if (!b) return res.json({ ok: false, error: "Tài khoản chưa có sổ." });
    res.json(result(b, true));
  });
  const summary = (b) =>
    b
      ? {
          familyId: b.id,
          ownerLabel: b.payload.ownerName,
          totalGioCount: b.payload.anniversaries?.length || 0,
          customGiaPhaClans: [],
        }
      : null;
  app.get("/api/family-book/google-inspect", (req, res) => {
    const user = auth.proofUser(req, req.query.proof);
    let current = null;
    if (req.query.currentFamilyId) {
      current = get(req.query.currentFamilyId);
      assertOwner(current, req, req.query.currentAdminSecret, true);
    }
    const book = findFor(user);
    res.json({
      ok: true,
      googleProfile: auth.profileFor(user, "google"),
      hasCurrentBook: !!current,
      hasGoogleBook: !!book,
      sameBook: !!current && book?.id === current.id,
      googleBookSummary: summary(book),
      currentBookSummary: summary(current),
    });
  });
  const resolve = (req, provider) =>
    store.transaction(() => {
      const user =
        provider === "google"
          ? auth.proofUser(req, req.body.proof)
          : auth.requireUser(req);
      const p = auth.profileFor(user, provider);
      if (!p || (provider === "zalo" && p.sub !== req.body.zaloUid))
        throw new ApiError(403, "Danh tính chưa được xác thực.");
      const action = req.body.action;
      const allowed =
        provider === "google"
          ? [
              "open_google_only",
              "merge_local_into_google",
              "link_google_to_current",
              "merge_two_cloud_books",
            ]
          : ["link_zalo_to_current", "merge_two_cloud_books"];
      if (!allowed.includes(action))
        throw new ApiError(400, "Thao tác liên kết không hợp lệ.");
      let own = findFor(user),
        current;
      if (req.body.currentFamilyId) {
        current = get(req.body.currentFamilyId);
        assertOwner(current, req, req.body.currentAdminSecret, true);
      }
      if (action.startsWith("link_") || action === "merge_two_cloud_books") {
        if (!current) throw new ApiError(400, "Chưa chọn sổ cần liên kết.");
        if (own && own.id !== current.id) {
          if (action !== "merge_two_cloud_books")
            throw new ApiError(
              409,
              "Tài khoản đã có sổ riêng; cần chọn gộp sổ.",
            );
          current.owners = [
            ...new Set([...current.owners, ...own.owners, user]),
          ];
          current = save(current, combine(own.payload, current.payload), user);
          store.put("books", own.id, { alias: current.id });
        } else {
          current.owners = [...new Set([...current.owners, user])];
          store.put("books", current.id, current);
        }
        own = current;
      } else if (!own) {
        own = create(user, sanitize(req.body));
      } else if (action === "merge_local_into_google") {
        own = save(own, combine(sanitize(req.body), own.payload), user);
      }
      store.audit(user, "identity." + action, own.id);
      return result(own, true);
    });
  app.post("/api/family-book/google-resolve", (req, res) =>
    res.json(resolve(req, "google")),
  );
  app.post("/api/family-book/zalo-link-resolve", (req, res) =>
    res.json(resolve(req, "zalo")),
  );
  app.post("/api/family-book/join", (req, res) => {
    const user = auth.requireUser(req),
      b = get(req.body.familyId);
    requireRead(req, b, req.body);
    b.members = (b.members || []).filter((m) => m.userId !== user);
    b.members.push({
      id: hash(user + b.id).slice(0, 24),
      userId: user,
      member_name: String(req.body.memberName || "Thành viên").slice(0, 200),
      device_id: String(req.body.deviceId || "").slice(0, 100),
    });
    store.put("books", b.id, b);
    res.json({ ok: true });
  });
  app.post("/api/family-book/leave", (req, res) => {
    const user = auth.requireUser(req),
      b = get(req.body.familyId);
    b.members = (b.members || []).filter((m) => m.userId !== user);
    store.put("books", b.id, b);
    res.json({ ok: true });
  });
  app.post("/api/family-book/remove-member", (req, res) => {
    const b = get(req.body.familyId);
    assertOwner(b, req, req.body.adminSecret);
    b.members = (b.members || []).filter((m) => m.id !== req.body.memberId);
    b.shareVersion++;
    store.put("books", b.id, b);
    res.json({
      ...result(b, true),
      warning: "Liên kết chia sẻ đã được đổi để thu hồi quyền truy cập.",
    });
  });
  app.post("/api/family-book/rotate-share-key", (req, res) => {
    const b = get(req.body.familyId);
    assertOwner(b, req, req.body.adminSecret);
    b.shareVersion++;
    store.put("books", b.id, b);
    res.json(result(b, true));
  });
  app.post("/api/family-book/delete", (req, res) => {
    const b = get(req.body.familyId);
    assertOwner(b, req, req.body.adminSecret);
    store.transaction(() => {
      const linked = store.all("books").filter((row) => {
        try {
          return get(row.id).id === b.id;
        } catch {
          return false;
        }
      });
      for (const row of linked) {
        google.removeResource("book", row.id);
        store.put("books", row.id, { id: row.id, deleted: true });
        store.db.prepare("DELETE FROM revisions WHERE id=?").run(row.id);
      }
      store.audit(auth.requireUser(req), "book.delete", b.id);
    });
    res.json({ ok: true });
  });
  return { get, result, assertOwner };
}
