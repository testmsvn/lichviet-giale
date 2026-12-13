import { random, hash } from "./auth.mjs";
import { ApiError, merge } from "./merge.mjs";
export function genealogy(app, store, auth, config, google) {
  const get = (code) => {
    const c = store.get("clans", code);
    if (!c) throw new ApiError(404, "Không tìm thấy gia phả.");
    return c;
  };
  const owner = (c, req, secret) =>
    !!auth.session(req) &&
    (c.owner === auth.session(req).userId ||
      secret === auth.capability("clan", c.id));
  const view = (c, isOwner) => ({
    ok: true,
    clanCode: c.id,
    clanTitle: c.title,
    ownerName: c.ownerName,
    tree: c.tree,
    revision: c.revision,
    isOwner,
    ...(isOwner
      ? {
          googleStorage: google.status("clan", c.id),
          ownerSecret: auth.capability("clan", c.id),
          pendingRequests: c.requests,
        }
      : {}),
    shareUrl: `${config.origin}/s/${c.id}`,
  });
  const valid = (tree) => {
    if (
      !tree ||
      !Array.isArray(tree.members) ||
      tree.members.length > 10000 ||
      tree.members.some((m) => !m || typeof m.id !== "string") ||
      new Set(tree.members.map((m) => m.id)).size !== tree.members.length
    )
      throw new ApiError(400, "Gia phả không hợp lệ.");
    return tree;
  };
  app.post("/api/giapha/publish", (req, res) => {
    const user = auth.requireUser(req);
    const out = store.transaction(() => {
      let c = req.body.clanCode ? get(req.body.clanCode) : null;
      const tree = valid(req.body.tree);
      if (c) {
        if (!owner(c, req, req.body.ownerSecret))
          throw new ApiError(403, "Chỉ chủ gia phả được xuất bản.");
        const base =
          Number.isInteger(req.body.baseRevision) &&
          store.revision(c.id, req.body.baseRevision);
        if (!base)
          throw new ApiError(428, "Cần tải gia phả trước khi sửa.", {
            code: "REVISION_REQUIRED",
          });
        c.tree = merge(base, tree, c.tree);
      } else
        c = {
          id: "GP-" + hash(random()).slice(0, 24).toUpperCase(),
          owner: user,
          tree,
          revision: 0,
          requests: [],
        };
      c.title = String(req.body.clanTitle || "Gia phả").slice(0, 300);
      c.ownerName = String(req.body.ownerName || "Chủ sổ").slice(0, 200);
      c.revision++;
      store.put("clans", c.id, c);
      store.saveRevision(c.id, c.revision, c.tree);
      google.enqueue("clan", c.id, c.revision, c.tree);
      store.audit(user, "clan.publish", c.id);
      return view(c, true);
    });
    res.json(out);
  });
  app.get("/api/giapha/get", (req, res) => {
    const c = get(req.query.code);
    res.json(view(c, owner(c, req, req.query.ownerSecret)));
  });
  app.get("/s/:code", (req, res) => {
    get(req.params.code);
    const p = new URLSearchParams({ giapha: req.params.code });
    if (req.query.branch) p.set("branch", String(req.query.branch));
    res.redirect("/cay-gia-pha-xung-ho-dong-ho?" + p);
  });
  app.post("/api/giapha/request-join", (req, res) => {
    const user = auth.requireUser(req),
      c = get(req.body.clanCode);
    if (c.requests.length >= 500)
      throw new ApiError(429, "Gia phả có quá nhiều yêu cầu đang chờ.");
    const request = {};
    for (const field of [
      "requesterName",
      "contributorName",
      "requestType",
      "gender",
      "birthYear",
      "phone",
      "zaloPhone",
      "residence",
      "relationMode",
      "targetNodeId",
      "targetNodeName",
      "targetBranchName",
      "proposedMemberId",
      "memberPatch",
      "sharedByName",
    ])
      if (req.body[field] !== undefined) request[field] = req.body[field];
    request.id = random();
    request.userId = user;
    request.createdAt = new Date().toISOString();
    c.requests.push(request);
    store.put("clans", c.id, c);
    res.json({ ok: true, requestId: request.id, request });
  });
  app.post("/api/giapha/review-request", (req, res) => {
    const c = get(req.body.clanCode);
    if (!owner(c, req, req.body.ownerSecret))
      throw new ApiError(403, "Chỉ chủ gia phả được duyệt yêu cầu.");
    if (!c.requests.some((r) => r.id === req.body.requestId))
      throw new ApiError(404, "Yêu cầu không còn tồn tại.");
    if (!["approve", "reject"].includes(req.body.action))
      throw new ApiError(400, "Thao tác không hợp lệ.");
    store.transaction(() => {
      if (req.body.action === "approve") {
        const base =
          Number.isInteger(req.body.baseRevision) &&
          store.revision(c.id, req.body.baseRevision);
        if (!base) throw new ApiError(428, "Cần tải gia phả trước khi duyệt.");
        c.tree = merge(base, valid(req.body.updatedTree), c.tree);
        c.revision++;
        store.saveRevision(c.id, c.revision, c.tree);
        google.enqueue("clan", c.id, c.revision, c.tree);
      }
      c.requests = c.requests.filter((r) => r.id !== req.body.requestId);
      store.put("clans", c.id, c);
    });
    res.json(view(c, true));
  });
}
