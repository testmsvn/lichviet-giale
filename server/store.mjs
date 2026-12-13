import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
export function openStore(path) {
  if (path !== ":memory:")
    mkdirSync(dirname(path), { recursive: true, mode: 0o700 });
  const db = new DatabaseSync(path);
  db.exec(`PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000;
    CREATE TABLE IF NOT EXISTS records (kind TEXT NOT NULL, id TEXT NOT NULL, value TEXT NOT NULL, PRIMARY KEY(kind,id));
    CREATE TABLE IF NOT EXISTS revisions (id TEXT NOT NULL, version INTEGER NOT NULL, payload TEXT NOT NULL, PRIMARY KEY(id,version));
    CREATE TABLE IF NOT EXISTS audit (id INTEGER PRIMARY KEY, at TEXT NOT NULL, user_id TEXT, action TEXT NOT NULL, resource TEXT);
  `);
  return {
    db,
    get(kind, id) {
      const row = db
        .prepare("SELECT value FROM records WHERE kind=? AND id=?")
        .get(kind, String(id || ""));
      return row ? JSON.parse(row.value) : null;
    },
    put(kind, id, value) {
      db.prepare(
        "INSERT INTO records VALUES(?,?,?) ON CONFLICT(kind,id) DO UPDATE SET value=excluded.value",
      ).run(kind, String(id), JSON.stringify(value));
      return value;
    },
    remove(kind, id) {
      db.prepare("DELETE FROM records WHERE kind=? AND id=?").run(
        kind,
        String(id),
      );
    },
    all(kind) {
      return db
        .prepare("SELECT id,value FROM records WHERE kind=?")
        .all(kind)
        .map((r) => ({ id: r.id, ...JSON.parse(r.value) }));
    },
    revision(id, v) {
      const r = db
        .prepare("SELECT payload FROM revisions WHERE id=? AND version=?")
        .get(id, v);
      return r ? JSON.parse(r.payload) : null;
    },
    saveRevision(id, v, payload) {
      db.prepare("INSERT INTO revisions VALUES(?,?,?)").run(
        id,
        v,
        JSON.stringify(payload),
      );
    },
    audit(user, action, resource) {
      db.prepare(
        "INSERT INTO audit(at,user_id,action,resource) VALUES(?,?,?,?)",
      ).run(new Date().toISOString(), user || null, action, resource || null);
    },
    transaction(fn) {
      db.exec("BEGIN IMMEDIATE");
      try {
        const result = fn();
        db.exec("COMMIT");
        return result;
      } catch (e) {
        db.exec("ROLLBACK");
        throw e;
      }
    },
    close() {
      db.close();
    },
  };
}
