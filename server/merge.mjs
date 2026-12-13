export class ApiError extends Error {
  constructor(status, message, extra = {}) {
    super(message);
    this.status = status;
    this.extra = extra;
  }
}
const equal = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const object = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
const keyed = (v) =>
  Array.isArray(v) &&
  v.every((x) => object(x) && typeof x.id === "string") &&
  new Set(v.map((x) => x.id)).size === v.length;
// Three-way merge: independent changes merge; edit/edit and edit/delete conflicts never silently overwrite.
export function merge(base, local, remote, path = "$") {
  if (equal(local, base)) return remote;
  if (equal(remote, base) || equal(local, remote)) return local;
  if (object(local) && object(remote) && (object(base) || base === undefined)) {
    const out = {};
    for (const key of new Set([
      ...Object.keys(base || {}),
      ...Object.keys(local),
      ...Object.keys(remote),
    ])) {
      if (["__proto__", "constructor", "prototype"].includes(key)) continue;
      const value = merge(
        base?.[key],
        local[key],
        remote[key],
        `${path}.${key}`,
      );
      if (value !== undefined) out[key] = value;
    }
    return out;
  }
  if (keyed(local) && keyed(remote) && (keyed(base) || base === undefined)) {
    const toMap = (items) =>
      Object.fromEntries((items || []).map((x) => [x.id, x]));
    return Object.values(merge(toMap(base), toMap(local), toMap(remote), path));
  }
  if (
    path.endsWith("lv_family_genealogy_v1") &&
    typeof local === "string" &&
    typeof remote === "string"
  ) {
    try {
      return JSON.stringify(
        merge(
          base ? JSON.parse(base) : undefined,
          JSON.parse(local),
          JSON.parse(remote),
          path + ".tree",
        ),
      );
    } catch (e) {
      if (e instanceof ApiError) throw e;
    }
  }
  throw new ApiError(
    409,
    "Hai thiết bị đã sửa cùng dữ liệu. Bản thay đổi trên thiết bị đã được giữ lại; hãy xem và xử lý xung đột.",
    { code: "SYNC_CONFLICT", path },
  );
}
export function combine(a = {}, b = {}) {
  // Explicit, user-approved import: keep distinct IDs, prefer target for matching IDs.
  if (keyed(a) && keyed(b))
    return [...new Map([...a, ...b].map((v) => [v.id, v])).values()];
  if (object(a) && object(b)) {
    const result = { ...a };
    for (const [k, v] of Object.entries(b)) {
      if (!["__proto__", "prototype", "constructor"].includes(k))
        result[k] = k in a ? combine(a[k], v) : v;
    }
    return result;
  }
  if (Array.isArray(a) && Array.isArray(b)) return [...new Set([...a, ...b])];
  if (
    typeof a === "string" &&
    typeof b === "string" &&
    a.startsWith("{") &&
    b.startsWith("{")
  ) {
    try {
      return JSON.stringify(combine(JSON.parse(a), JSON.parse(b)));
    } catch {}
  }
  return b;
}
