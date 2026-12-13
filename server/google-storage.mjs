import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { createGoogleStorageClient } from "./google-storage-client.mjs";

export const HEADERS = [
  "Loai",
  "MaBanGhi",
  "PhienBan",
  "NgayLuu",
  "Nhanh",
  "MaThanhVien",
  "HoTen",
  "MaChaMe",
  "MaVoChong",
  "GioiTinh",
  "NamSinh",
  "MaAnhDrive",
  "Phan",
  "DuLieuJSON",
];
const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");
const chunks = (value) => {
  const chars = Array.from(JSON.stringify(value));
  const parts = [];
  for (let i = 0; i < chars.length; i += 30000)
    parts.push(chars.slice(i, i + 30000).join(""));
  return parts.length ? parts : [""];
};
function decodeImage(value) {
  const match =
    /^data:image\/(png|jpeg|webp|gif);base64,([A-Za-z0-9+/]*={0,2})$/.exec(
      value,
    );
  if (!match) throw new Error("Định dạng ảnh gia phả không được hỗ trợ.");
  const bytes = Buffer.from(match[2], "base64");
  if (!bytes.length || bytes.length > 5 * 1024 * 1024)
    throw new Error("Ảnh gia phả vượt quá 5 MB hoặc không hợp lệ.");
  const valid =
    match[1] === "png"
      ? bytes.subarray(0, 8).equals(Buffer.from("89504e470d0a1a0a", "hex"))
      : match[1] === "jpeg"
        ? bytes[0] === 0xff && bytes[1] === 0xd8
        : match[1] === "gif"
          ? ["GIF87a", "GIF89a"].includes(bytes.subarray(0, 6).toString())
          : bytes.subarray(0, 4).toString() === "RIFF" &&
            bytes.subarray(8, 12).toString() === "WEBP";
  if (!valid) throw new Error("Nội dung ảnh gia phả không hợp lệ.");
  return { bytes, mime: `image/${match[1]}`, digest: sha256(bytes) };
}
export function googleStorage(store, config = {}) {
  const configured = !!(
    config.client ||
    (config.clientId &&
      config.clientSecret &&
      config.spreadsheetId &&
      config.folderId &&
      (config.refreshToken ||
        (config.tokenFile && existsSync(config.tokenFile))))
  );
  const client = configured
    ? config.client || createGoogleStorageClient(config)
    : null;
  const destination = sha256(
    JSON.stringify([
      config.spreadsheetId || "test",
      config.sheetName || "GiaPha",
      config.folderId || "test",
    ]),
  );
  let processing = false;
  let stopped = false;
  let prepared = false;
  let timer;
  function enqueue(type, resourceId, revision, snapshot) {
    if (!snapshot) return;
    const id = `${type}:${resourceId}:${revision}`;
    const digest = sha256(JSON.stringify(snapshot));
    const key = `${type}:${resourceId}`;
    if (store.get("google_last_snapshot", key)?.digest === digest) return;
    store.put("google_jobs", id, {
      type,
      resourceId,
      revision,
      snapshot,
      createdAt: new Date().toISOString(),
      attempts: 0,
      nextAttempt: 0,
    });
    store.put("google_last_snapshot", key, { digest });
    if (configured)
      setImmediate(() => {
        if (!stopped) void drain();
      });
  }
  function status(type, resourceId) {
    const jobs = store.db
      .prepare(
        `SELECT json_extract(value, '$.attempts') AS attempts, json_extract(value, '$.lastError') AS error FROM records WHERE kind='google_jobs' AND json_extract(value, '$.type')=? AND json_extract(value, '$.resourceId')=?`,
      )
      .all(type, resourceId);
    return {
      configured,
      pending: jobs.length,
      ...(jobs.find((job) => job.error)
        ? { error: jobs.find((job) => job.error).error }
        : {}),
      state: jobs.length
        ? jobs.some((job) => job.attempts)
          ? "retrying"
          : "pending"
        : "synced",
    };
  }
  function removeResource(type, resourceId) {
    const resourceKey = `${type}:${resourceId}`;
    const jobs = store.db
      .prepare(
        `SELECT id FROM records WHERE kind='google_jobs' AND json_extract(value, '$.type')=? AND json_extract(value, '$.resourceId')=?`,
      )
      .all(type, resourceId);
    for (const job of jobs) store.remove("google_jobs", job.id);
    store.remove("google_last_snapshot", resourceKey);
    const savedRanges = store.get("google_ranges", resourceKey);
    const ranges = savedRanges?.ranges || [];
    if (ranges.length) {
      const id = `delete:${resourceKey}:${Date.now()}`;
      store.put("google_jobs", id, {
        type,
        resourceId,
        operation: "delete",
        destination: savedRanges.destination,
        ranges,
        createdAt: new Date().toISOString(),
        attempts: 0,
        nextAttempt: 0,
      });
      if (configured)
        setImmediate(() => {
          if (!stopped) void drain();
        });
    }
  }
  async function processJob(job) {
    if (!store.get("google_jobs", job.id)) return;
    if (job.operation === "delete") {
      if (job.destination !== destination)
        throw new Error("Google storage destination changed");
      await client.prepareSheet(HEADERS);
      if (stopped || !store.get("google_jobs", job.id)) return;
      await client.clearRows(job.ranges);
      if (!stopped && store.get("google_jobs", job.id)) {
        store.remove("google_ranges", `${job.type}:${job.resourceId}`);
        store.remove("google_jobs", job.id);
      }
      return;
    }
    const parsed =
      typeof job.snapshot === "string"
        ? JSON.parse(job.snapshot)
        : structuredClone(job.snapshot);
    const trees =
      job.type === "book"
        ? parsed.trees || {}
        : { [parsed.clanSide || "gia-pha"]: parsed };
    const filteredTrees = Object.fromEntries(
      Object.entries(trees).filter(([, tree]) => tree && !tree.isSampleDemo),
    );
    if (job.type === "book") parsed.trees = filteredTrees;
    const prefix = [job.type, job.resourceId, job.revision, job.createdAt];
    const members = [];
    for (const [treeId, tree] of Object.entries(filteredTrees)) {
      for (const member of tree.members || []) {
        if (
          typeof member.avatarDataUrl === "string" &&
          member.avatarDataUrl.startsWith("data:image/")
        ) {
          const image = decodeImage(member.avatarDataUrl);
          const key = `${config.folderId || "test"}:${image.digest}`;
          let fileId = store.get("google_images", key)?.fileId;
          if (!fileId) {
            fileId =
              (await client.findImage(image.digest)) ||
              (await client.uploadImage(image.bytes, image.mime, image.digest));
            if (stopped || !store.get("google_jobs", job.id)) return;
            store.put("google_images", key, { fileId });
          }
          member.avatarDataUrl = `drive://${fileId}`;
        }
        members.push([treeId, member]);
      }
    }
    const rows = [];
    const append = (type, values, json) =>
      chunks(json).forEach((chunk, i) =>
        rows.push([type, ...prefix.slice(1), ...values, i + 1, chunk]),
      );
    append(`${job.type}:snapshot`, Array(8).fill(""), parsed);
    for (const [treeId, member] of members) {
      const avatar =
        typeof member.avatarDataUrl === "string" &&
        member.avatarDataUrl.startsWith("drive://")
          ? member.avatarDataUrl.slice(8)
          : "";
      append(
        `${job.type}:member`,
        [
          treeId,
          member.id || "",
          member.fullName || "",
          member.parentId || "",
          member.spouseOfId || "",
          member.gender || "",
          member.birthYear || "",
          avatar,
        ],
        member,
      );
    }
    if (!prepared) {
      const next = await client.prepareSheet(HEADERS);
      if (stopped) return;
      const settingsKey = `nextRow:${destination}`;
      const saved = store.get("google_settings", settingsKey)?.value || 2;
      store.put("google_settings", settingsKey, {
        value: Math.max(next, saved),
      });
      prepared = true;
    }
    if (job.rowStart && job.destination !== destination)
      throw new Error("Google storage destination changed");
    if (!job.rowStart) {
      const allocation = store.transaction(() => {
        const current = store.get("google_jobs", job.id);
        if (!current) return null;
        const settingsKey = `nextRow:${destination}`;
        const resourceKey = `${job.type}:${job.resourceId}`;
        const savedRanges = store.get("google_ranges", resourceKey);
        if (savedRanges && savedRanges.destination !== destination)
          throw new Error("Google storage destination changed");
        const start = store.get("google_settings", settingsKey).value;
        const ranges = [
          ...(savedRanges?.ranges || []),
          { start, count: rows.length },
        ];
        store.put("google_settings", settingsKey, {
          value: start + rows.length,
        });
        store.put("google_jobs", job.id, {
          ...current,
          rowStart: start,
          rowCount: rows.length,
          destination,
        });
        store.put("google_ranges", resourceKey, { destination, ranges });
        return start;
      });
      if (!allocation) return;
      Object.assign(job, {
        rowStart: allocation,
        rowCount: rows.length,
        destination,
      });
    }
    if (!job.rowStart || !store.get("google_jobs", job.id)) return;
    if (rows.length !== job.rowCount)
      throw new Error("Google Sheet queued row count changed");
    await client.writeRows(job.rowStart, rows);
    if (!stopped) store.remove("google_jobs", job.id);
  }
  async function drain() {
    if (!configured || processing || stopped) return;
    processing = true;
    try {
      while (!stopped) {
        const row = store.db
          .prepare(
            `SELECT id, value FROM records WHERE kind='google_jobs' AND COALESCE(json_extract(value, '$.nextAttempt'), 0) <= ? ORDER BY json_extract(value, '$.createdAt'), id LIMIT 1`,
          )
          .get(Date.now());
        if (!row) break;
        const job = { id: row.id, ...JSON.parse(row.value) };
        try {
          await processJob(job);
        } catch (error) {
          if (stopped) break;
          if (!store.get("google_jobs", job.id)) continue;
          job.attempts++;
          job.nextAttempt =
            Date.now() +
            Math.min(300000, 2000 * 2 ** Math.min(job.attempts, 7));
          job.lastError = error.message?.startsWith("Google API HTTP ")
            ? error.message
            : "Không thể đồng bộ Google Sheets/Drive. Kiểm tra cấu hình và quyền truy cập.";
          store.put("google_jobs", job.id, job);
          console.error(
            "Google storage sync failed for",
            job.type,
            job.resourceId,
            job.lastError,
          );
          continue;
        }
      }
    } finally {
      processing = false;
    }
  }
  if (configured) {
    timer = setInterval(() => void drain(), 5000);
    timer.unref();
    setImmediate(() => void drain());
  }
  return {
    enqueue,
    removeResource,
    status,
    drain,
    get configured() {
      return configured;
    },
    stop() {
      stopped = true;
      clearInterval(timer);
    },
  };
}
