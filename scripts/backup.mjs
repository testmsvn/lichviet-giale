import { DatabaseSync, backup } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
const source = process.env.DATABASE_PATH || "var/lichviet.sqlite";
const target = resolve(
  process.argv[2] ||
    `var/backups/lichviet-${new Date().toISOString().replaceAll(":", "-")}.sqlite`,
);
mkdirSync(dirname(target), { recursive: true, mode: 0o700 });
const db = new DatabaseSync(source, { readOnly: true });
await backup(db, target);
db.close();
console.log("SQLite backup created: " + target);
