import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { fixture, googleBook } from "./helpers.mjs";
let f;
before(async () => {
  f = await fixture();
});
after(async () => f.close());
test("Google OAuth with PKCE: session, replay rejection and same book on second device", async () => {
  const a = f.client(),
    b = f.client();
  const login = await a.login("google", "two-devices");
  assert.equal(
    (await a.request(login.callback.pathname + login.callback.search)).status,
    400,
  );
  const created = (
    await a.request("/api/family-book/google-resolve", {
      proof: login.proof,
      action: "open_google_only",
      anniversaries: [{ id: "a", title: "Giỗ ông" }],
    })
  ).data;
  assert.equal(created.ok, true);
  assert.equal(created.googleEmail, "two-devices@example.test");
  const restored = await googleBook(b, "two-devices");
  assert.equal(restored.familyId, created.familyId);
  assert.equal(restored.payload.anniversaries[0].title, "Giỗ ông");
  assert.equal(
    (
      await f
        .client()
        .request("/api/family-book/google-inspect?proof=" + login.proof)
    ).status,
    401,
  );
  await a.request("/api/auth/logout", {});
  assert.equal(
    (
      await a.request(
        "/api/family-book/get?familyId=" +
          created.familyId +
          "&adminSecret=" +
          created.adminSecret,
      )
    ).status,
    403,
  );
});
test("Cannot spoof a Google/Zalo identity, OAuth state, or owner access", async () => {
  const victim = f.client(),
    attacker = f.client(),
    anonymous = f.client();
  const b = await googleBook(victim, "victim");
  await attacker.login("google", "attacker");
  assert.equal(
    (
      await anonymous.request("/api/family-book/save", {
        googleEmail: "victim@example.test",
      })
    ).status,
    401,
  );
  assert.equal(
    (
      await attacker.request("/api/family-book/save", {
        familyId: b.familyId,
        baseRevision: b.revision,
        zaloUid: "victim",
        anniversaries: [],
      })
    ).status,
    403,
  );
  assert.equal(
    (await attacker.request("/api/family-book/restore-by-zalo?zaloUid=victim"))
      .status,
    403,
  );
  assert.equal(
    (
      await attacker.request(
        "/api/google-oauth/callback?state=forged&code=forged",
      )
    ).status,
    400,
  );
  const start = await victim.request("/api/google-oauth/start");
  const state = new URL(
    start.response.headers.get("location"),
  ).searchParams.get("state");
  assert.equal(
    (
      await attacker.request(
        "/api/google-oauth/callback?state=" + state + "&code=fake",
      )
    ).status,
    400,
  );
  assert.equal(
    (
      await victim.request(
        "/api/family-book/save",
        { familyId: b.familyId, baseRevision: b.revision },
        { headers: { Origin: "https://evil.test" } },
      )
    ).status,
    403,
  );
});
test("Zalo and Google link only after verified OAuth and explicit owner authorization", async () => {
  const a = f.client();
  const g = await googleBook(a, "linked-google", [
    { id: "a", title: "Giỗ bà" },
  ]);
  await a.login("zalo", "linked-zalo");
  assert.equal(
    (await a.request("/api/family-book/restore-by-zalo?zaloUid=linked-zalo"))
      .data.ok,
    false,
  );
  const linked = await a.request("/api/family-book/zalo-link-resolve", {
    zaloUid: "linked-zalo",
    action: "link_zalo_to_current",
    currentFamilyId: g.familyId,
    currentAdminSecret: g.adminSecret,
  });
  assert.equal(linked.data.ok, true);
  assert.equal(linked.data.googleEmail, "linked-google@example.test");
  assert.equal(linked.data.zaloUid, "linked-zalo");
  const device = f.client();
  await device.login("zalo", "linked-zalo");
  const restored = await device.request(
    "/api/family-book/restore-by-zalo?zaloUid=linked-zalo",
  );
  assert.equal(restored.data.familyId, g.familyId);
  const third = f.client();
  assert.equal((await googleBook(third, "linked-google")).familyId, g.familyId);
});
test("Versioned sync merges independent additions, persists deletions, rejects competing edits", async () => {
  const a = f.client(),
    b = f.client();
  const initial = await googleBook(a, "merge", [
    { id: "original", title: "Original" },
  ]);
  await googleBook(b, "merge");
  const write = (c, base, items) =>
    c.request("/api/family-book/save", {
      familyId: initial.familyId,
      baseRevision: base,
      anniversaries: items,
    });
  const first = await write(a, initial.revision, [
    { id: "original", title: "Original" },
    { id: "a", title: "Device A" },
  ]);
  assert.equal(first.data.ok, true);
  const second = await write(b, initial.revision, [
    { id: "original", title: "Original" },
    { id: "b", title: "Device B" },
  ]);
  assert.equal(second.data.payload.anniversaries.length, 3);
  const base = second.data.revision;
  const rows = second.data.payload.anniversaries;
  const edit = await write(
    a,
    base,
    rows.map((x) => (x.id === "original" ? { ...x, title: "Edit A" } : x)),
  );
  assert.equal(edit.data.ok, true);
  const conflict = await write(
    b,
    base,
    rows.map((x) => (x.id === "original" ? { ...x, title: "Edit B" } : x)),
  );
  assert.equal(conflict.status, 409);
  assert.equal(conflict.data.code, "SYNC_CONFLICT");
  const deleted = await write(
    a,
    edit.data.revision,
    rows.filter((x) => x.id !== "original"),
  );
  assert.equal(
    deleted.data.payload.anniversaries.some((x) => x.id === "original"),
    false,
  );
  const stale = await write(b, base, rows);
  assert.equal(
    stale.data.payload.anniversaries.some((x) => x.id === "original"),
    false,
  );
  assert.equal(
    (
      await a.request("/api/family-book/save", {
        familyId: initial.familyId,
        anniversaries: [],
      })
    ).status,
    428,
  );
});
test("Share links expose only read-only calendar data; removing members revokes old link", async () => {
  const owner = f.client(),
    member = f.client(),
    guest = f.client();
  const book = await googleBook(owner, "sharing", [
    { id: "x", title: "Shared" },
  ]);
  const shared = await guest.request(
    `/api/family-book/get?familyId=${book.familyId}&key=${book.joinKey}`,
  );
  assert.equal(shared.data.isOwner, false);
  assert.equal(shared.data.adminSecret, undefined);
  assert.equal(shared.data.googleEmail, undefined);
  assert.equal(shared.data.payload.userProfile, undefined);
  await member.login("google", "member");
  await member.request("/api/family-book/join", {
    familyId: book.familyId,
    key: book.joinKey,
    memberName: "Member",
  });
  assert.equal(
    (
      await member.request("/api/family-book/save", {
        familyId: book.familyId,
        baseRevision: book.revision,
        anniversaries: [],
      })
    ).status,
    403,
  );
  const current = (
    await owner.request("/api/family-book/get?familyId=" + book.familyId)
  ).data;
  const removed = await owner.request("/api/family-book/remove-member", {
    familyId: book.familyId,
    memberId: current.members[0].id,
  });
  assert.equal(removed.data.ok, true);
  assert.equal(
    (
      await guest.request(
        `/api/family-book/get?familyId=${book.familyId}&key=${book.joinKey}`,
      )
    ).status,
    403,
  );
  assert.equal(
    (await member.request("/api/family-book/get?familyId=" + book.familyId))
      .status,
    403,
  );
});
test("Genealogy publish, request approval, revision and access enforcement", async () => {
  const owner = f.client(),
    member = f.client();
  await owner.login("google", "tree-owner");
  await member.login("google", "tree-member");
  const initial = (
    await owner.request("/api/giapha/publish", {
      clanTitle: "Họ Nguyễn",
      tree: { members: [{ id: "root", fullName: "Ông" }] },
    })
  ).data;
  assert.equal(initial.ok, true);
  const pending = (
    await member.request("/api/giapha/request-join", {
      clanCode: initial.clanCode,
      requesterName: "Cháu",
      targetNodeId: "root",
      proposedMemberId: "child",
    })
  ).data;
  const forbidden = await member.request("/api/giapha/review-request", {
    clanCode: initial.clanCode,
    requestId: pending.requestId,
    action: "reject",
  });
  assert.equal(forbidden.status, 403);
  const accepted = await owner.request("/api/giapha/review-request", {
    clanCode: initial.clanCode,
    requestId: pending.requestId,
    baseRevision: initial.revision,
    action: "approve",
    updatedTree: {
      members: [
        { id: "root", fullName: "Ông" },
        { id: "child", fullName: "Cháu", parentId: "root" },
      ],
    },
  });
  assert.equal(accepted.data.tree.members.length, 2);
  assert.equal(accepted.data.pendingRequests.length, 0);
  const publicTree = (
    await f.client().request("/api/giapha/get?code=" + initial.clanCode)
  ).data;
  assert.equal(publicTree.ownerSecret, undefined);
  assert.equal(publicTree.pendingRequests, undefined);
});
test("Database and sessions survive server restart; deletion removes readable data", async () => {
  const a = f.client();
  const book = await googleBook(a, "persistent", [
    { id: "keep", title: "Persistent" },
  ]);
  await f.restart();
  assert.equal(
    (await a.request("/api/family-book/get?familyId=" + book.familyId)).data
      .payload.anniversaries[0].title,
    "Persistent",
  );
  assert.equal(
    (await a.request("/api/family-book/delete", { familyId: book.familyId }))
      .data.ok,
    true,
  );
  assert.equal(
    (await a.request("/api/family-book/get?familyId=" + book.familyId)).status,
    404,
  );
});
test("Handoff requires the signed-in owner and unknown APIs fail explicitly", async () => {
  const a = f.client(),
    b = f.client();
  await a.login("google", "handoff-a");
  await b.login("google", "handoff-b");
  const saved = await a.request("/api/pwa-handoff/save", {
    snapshot: { anniversaries: [{ id: "a" }] },
  });
  assert.equal(
    (await b.request("/api/pwa-handoff/get?token=" + saved.data.token)).status,
    404,
  );
  assert.equal(
    (await a.request("/api/pwa-handoff/get?token=" + saved.data.token)).data
      .snapshot.anniversaries.length,
    1,
  );
  assert.equal((await a.request("/api/does-not-exist")).status, 404);
});

test("Google token for another OAuth client is rejected before a session is issued", async () => {
  const client = f.client();
  const start = await client.request("/api/google-oauth/start");
  const authorize = new URL(start.response.headers.get("location"));
  authorize.searchParams.set("test_subject", "invalid-audience");
  const r = await fetch(authorize, { redirect: "manual" });
  const callback = new URL(r.headers.get("location"));
  assert.equal(
    (await client.request(callback.pathname + callback.search)).status,
    401,
  );
  assert.equal(
    (await client.request("/api/auth/session")).data.authenticated,
    false,
  );
});
test("Merging two books preserves both identities and safely accepts an old-device independent edit", async () => {
  const first = f.client(),
    second = f.client();
  const a = await googleBook(first, "merge-owner-a", [
    { id: "from-a", title: "Book A" },
  ]);
  const b = await googleBook(second, "merge-owner-b", [
    { id: "from-b", title: "Book B" },
  ]);
  const { proof } = await first.login("google", "merge-owner-b");
  const merged = await first.request("/api/family-book/google-resolve", {
    proof,
    action: "merge_two_cloud_books",
    currentFamilyId: a.familyId,
    currentAdminSecret: a.adminSecret,
  });
  assert.equal(merged.data.payload.anniversaries.length, 2);
  const oldDevice = await second.request("/api/family-book/save", {
    familyId: b.familyId,
    baseRevision: b.revision,
    anniversaries: [
      { id: "from-b", title: "Book B" },
      { id: "late", title: "Late edit" },
    ],
  });
  assert.equal(oldDevice.data.ok, true);
  assert.equal(oldDevice.data.familyId, a.familyId);
  assert.equal(oldDevice.data.payload.anniversaries.length, 3);
  await first.request("/api/family-book/delete", { familyId: a.familyId });
  assert.equal(f.store.revision(a.familyId, a.revision), null);
  assert.equal(f.store.revision(b.familyId, b.revision), null);
  assert.equal(
    (await second.request("/api/family-book/get?familyId=" + b.familyId))
      .status,
    404,
  );
});
