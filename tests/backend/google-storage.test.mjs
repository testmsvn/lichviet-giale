import { test } from "node:test";
import assert from "node:assert/strict";
import { openStore } from "../../server/store.mjs";
import { googleStorage, HEADERS } from "../../server/google-storage.mjs";
import { createGoogleStorageClient } from "../../server/google-storage-client.mjs";
import { OAuth2Client } from "google-auth-library";

const png =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+nmWQAAAAASUVORK5CYII=";
const makeClient = () => {
  const images = new Map(),
    rows = new Map();
  let uploads = 0,
    writes = 0,
    failWrite = false;
  return {
    images,
    rows,
    get uploads() {
      return uploads;
    },
    get writes() {
      return writes;
    },
    failNextWrite() {
      failWrite = true;
    },
    async prepareSheet(headers) {
      assert.deepEqual(headers, HEADERS);
      return 2;
    },
    async findImage(digest) {
      return images.get(digest) || null;
    },
    async uploadImage(bytes, mime, digest) {
      assert.equal(mime, "image/png");
      assert(bytes.length);
      uploads++;
      const id = "file-" + uploads;
      images.set(digest, id);
      return id;
    },
    async clearRows(ranges) {
      for (const range of ranges) rows.delete(range.start);
    },
    async writeRows(start, values) {
      writes++;
      rows.set(start, structuredClone(values));
      if (failWrite) {
        failWrite = false;
        throw new Error("timeout after remote write");
      }
    },
  };
};
const member = {
  id: "member-a",
  fullName: "Nguyễn Văn A",
  birthYear: 1950,
  avatarDataUrl: png,
};

test("Snapshots use member rows, move embedded images to Drive and preserve large Unicode data", async () => {
  const store = openStore(":memory:");
  const client = makeClient();
  const sync = googleStorage(store, { client, folderId: "folder" });
  const tree = {
    clanSide: "noi-toc",
    members: [member],
    note: "😀".repeat(40000),
  };
  sync.enqueue("clan", "GP-A", 1, tree);
  await sync.drain();
  assert.equal(sync.status("clan", "GP-A").state, "synced");
  assert.equal(client.uploads, 1);
  const rows = client.rows.get(2);
  assert(rows.length >= 3);
  assert(
    rows.every((row) => row.length === 14 && !row[13].includes("data:image")),
  );
  const memberRow = rows.find((row) => row[0] === "clan:member");
  assert.equal(memberRow[6], "Nguyễn Văn A");
  assert.equal(memberRow[11], "file-1");
  const snapshot = JSON.parse(
    rows
      .filter((row) => row[0] === "clan:snapshot")
      .map((row) => row[13])
      .join(""),
  );
  assert.equal(snapshot.note, tree.note);
  assert.equal(snapshot.members[0].avatarDataUrl, "drive://file-1");
  sync.enqueue("clan", "GP-A", 2, tree);
  await sync.drain();
  assert.equal(client.uploads, 1);
  assert.equal(client.writes, 1); // unchanged data is not duplicated
  sync.stop();
  store.close();
});

test("A failed write is retried into the same rows without duplicating the Drive image", async () => {
  const store = openStore(":memory:");
  const client = makeClient();
  const sync = googleStorage(store, { client, folderId: "folder" });
  client.failNextWrite();
  sync.enqueue("clan", "GP-RETRY", 1, { members: [member] });
  await sync.drain();
  const job = store.all("google_jobs")[0];
  assert.equal(sync.status("clan", "GP-RETRY").state, "retrying");
  assert.equal(job.rowStart, 2);
  job.nextAttempt = 0;
  store.put("google_jobs", job.id, job);
  await sync.drain();
  assert.equal(sync.status("clan", "GP-RETRY").pending, 0);
  assert.equal(client.uploads, 1);
  assert.equal(client.writes, 2);
  assert.deepEqual([...client.rows.keys()], [2]);
  sync.stop();
  store.close();
});

test("Jobs stay queued without credentials and are processed when storage is configured", async () => {
  const store = openStore(":memory:");
  const offline = googleStorage(store);
  offline.enqueue(
    "book",
    "GD-A",
    2,
    JSON.stringify({
      trees: {
        "noi-toc": { members: [member] },
        "ngoai-toc": { isSampleDemo: true, members: [{ id: "sample" }] },
      },
    }),
  );
  assert.deepEqual(offline.status("book", "GD-A"), {
    configured: false,
    pending: 1,
    state: "pending",
  });
  offline.stop();
  const client = makeClient();
  const online = googleStorage(store, { client, folderId: "folder" });
  await online.drain();
  const rows = client.rows.get(2);
  assert.equal(rows.filter((row) => row[0] === "book:member").length, 1);
  assert.equal(online.status("book", "GD-A").pending, 0);
  online.stop();
  store.close();
});

test("Google API client uses private folder, RAW values and retry-safe image lookup", async () => {
  const originalFetch = globalThis.fetch,
    originalToken = OAuth2Client.prototype.getAccessToken;
  const requests = [];
  OAuth2Client.prototype.getAccessToken = async () => ({
    token: "mock-access",
  });
  globalThis.fetch = async (url, options = {}) => {
    requests.push({ url: String(url), options });
    if (String(url).includes("/upload/drive/"))
      return Response.json({ id: "created" });
    if (String(url).includes("/drive/v3/files?"))
      return Response.json({ files: [{ id: "existing" }] });
    if (String(url).includes("?fields=sheets"))
      return Response.json({
        sheets: [
          {
            properties: {
              title: "GiaPha",
              sheetId: 7,
              gridProperties: { rowCount: 2 },
            },
          },
        ],
      });
    if (String(url).includes("values/") && !options.method)
      return Response.json({
        values: String(url).includes("A1%3AN1")
          ? [HEADERS]
          : [[HEADERS[0]], ["old"]],
      });
    return Response.json({});
  };
  try {
    const client = createGoogleStorageClient({
      clientId: "id",
      clientSecret: "secret",
      refreshToken: "refresh",
      spreadsheetId: "sheet",
      folderId: "folder",
      sheetName: "GiaPha",
    });
    assert.equal(await client.prepareSheet(HEADERS), 3);
    assert.equal(await client.findImage("abcdef"), "existing");
    await client.uploadImage(Buffer.from("picture"), "image/png", "abcdef");
    await client.writeRows(3, [["=not-a-formula"]]);
    const lookup = new URL(
      requests.find((r) => r.url.includes("/drive/v3/files?")).url,
    );
    assert(lookup.searchParams.get("q").includes("'folder' in parents"));
    const upload = requests.find((r) => r.url.includes("/upload/drive/"));
    assert(Buffer.isBuffer(upload.options.body));
    assert(upload.options.body.includes(Buffer.from('"parents":["folder"]')));
    const resize = requests.find((r) => r.url.endsWith(":batchUpdate"));
    assert.equal(
      JSON.parse(resize.options.body).requests[0].appendDimension.sheetId,
      7,
    );
    const write = requests.find((r) => r.options.method === "PUT");
    assert(write.url.includes("valueInputOption=RAW"));
    assert.equal(JSON.parse(write.options.body).values[0][0], "=not-a-formula");
    assert(
      requests.every(
        (r) => r.options.headers.Authorization === "Bearer mock-access",
      ),
    );
  } finally {
    globalThis.fetch = originalFetch;
    OAuth2Client.prototype.getAccessToken = originalToken;
  }
});

test("Saving a family profile and publishing a tree enqueue both normal frontend flows", async () => {
  const { fixture } = await import("./helpers.mjs");
  const client = makeClient();
  const server = await fixture(0, { client, folderId: "folder" });
  try {
    const browser = server.client();
    const { proof } = await browser.login("google", "storage-user");
    const profile = JSON.stringify({
      trees: { "noi-toc": { isSampleDemo: false, members: [member] } },
    });
    const book = await browser.request("/api/family-book/google-resolve", {
      proof,
      action: "open_google_only",
      userProfile: { lv_family_genealogy_v1: profile },
    });
    assert.equal(book.data.ok, true);
    const tree = await browser.request("/api/giapha/publish", {
      clanTitle: "Gia phả",
      tree: { clanSide: "noi-toc", members: [member] },
    });
    assert.equal(tree.data.ok, true);
    const deadline = Date.now() + 3000;
    while (server.store.all("google_jobs").length && Date.now() < deadline)
      await new Promise((resolve) => setTimeout(resolve, 20));
    assert.equal(server.store.all("google_jobs").length, 0);
    const rows = [...client.rows.values()].flat();
    assert(
      rows.some(
        (row) => row[0] === "book:member" && row[1] === book.data.familyId,
      ),
    );
    assert(
      rows.some(
        (row) => row[0] === "clan:member" && row[1] === tree.data.clanCode,
      ),
    );
    assert.equal(client.uploads, 1);
  } finally {
    await server.close();
  }
});

test("Deleting a book cancels pending writes and clears its saved Sheet rows", async () => {
  const store = openStore(":memory:");
  const client = makeClient();
  const sync = googleStorage(store, { client, folderId: "folder" });
  sync.enqueue(
    "book",
    "GD-DELETE",
    1,
    JSON.stringify({ trees: { "noi-toc": { members: [member] } } }),
  );
  await sync.drain();
  assert.equal(client.rows.size, 1);
  store.transaction(() => sync.removeResource("book", "GD-DELETE"));
  await sync.drain();
  assert.equal(client.rows.size, 0);
  assert.equal(store.get("google_ranges", "book:GD-DELETE"), null);
  sync.enqueue(
    "book",
    "GD-QUEUED",
    1,
    JSON.stringify({ trees: { "noi-toc": { members: [member] } } }),
  );
  store.transaction(() => sync.removeResource("book", "GD-QUEUED"));
  await sync.drain();
  assert.equal(client.rows.size, 0);
  assert.equal(sync.status("book", "GD-QUEUED").pending, 0);
  sync.stop();
  store.close();
});

test("Pending genealogy survives closing and reopening SQLite", async () => {
  const { mkdtempSync, rmSync } = await import("node:fs");
  const { tmpdir } = await import("node:os");
  const { join } = await import("node:path");
  const dir = mkdtempSync(join(tmpdir(), "lichviet-google-"));
  const path = join(dir, "db.sqlite");
  let store = openStore(path),
    sync = googleStorage(store);
  sync.enqueue("clan", "GP-PERSIST", 1, { members: [member] });
  sync.stop();
  store.close();
  store = openStore(path);
  const client = makeClient();
  sync = googleStorage(store, { client, folderId: "folder" });
  await sync.drain();
  assert.equal(sync.status("clan", "GP-PERSIST").pending, 0);
  assert.equal(client.uploads, 1);
  sync.stop();
  store.close();
  rmSync(dir, { recursive: true, force: true });
});
