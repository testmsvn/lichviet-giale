/**
 * PHÙNG TỘC GIA PHẢ – backend Google Apps Script
 * Giao diện Apps Script dùng google.script.run; bản GitHub Pages gọi cùng API qua doPost/doGet RPC.
 * Cơ sở dữ liệu là chính file Google Sheets có sẵn các sheet:
 *   • "Tổng quan Dòng họ"   – thống kê (tự tính bằng công thức) + khối "Thông tin Phả hệ & Cấu hình"
 *   • "Thành viên Dòng họ"  – mỗi thành viên một dòng (cha/mẹ, vợ/chồng ghi bằng họ tên)
 * Các sheet phụ tự tạo khi cần: "Ảnh chân dung", "Thắp hương", "Nguồn cội", "Yêu cầu chỉnh sửa", "Góp ý", "Thư viện ảnh".
 * Có thể sửa trực tiếp trong Sheets, ứng dụng web đọc/ghi cùng một nguồn dữ liệu.
 */

// ADMIN_PIN: đặt trong Apps Script → Project Settings → Script Properties.
//   Chỉ admin được thêm / sửa / xóa thành viên, sửa "Thông tin dòng họ", dùng "Quản lý dữ liệu",
//   đăng bài ở "Nguồn cội" và duyệt yêu cầu chỉnh sửa.
//   Người khác chỉ xem, thắp hương và gửi YÊU CẦU chỉnh sửa (lưu ở sheet "Yêu cầu chỉnh sửa"),
//   thay đổi chỉ được áp dụng sau khi admin bấm Duyệt.
function adminPin_() { return String(PropertiesService.getScriptProperties().getProperty("ADMIN_PIN") || ""); }

const SHEET_OVERVIEW = "Tổng quan Dòng họ";
const SHEET_MEMBERS  = "Thành viên Dòng họ";
const SHEET_PHOTOS   = "Ảnh chân dung";
const SHEET_OFFERS   = "Thắp hương";
const SHEET_ARTICLES = "Nguồn cội";
const SHEET_REQUESTS = "Yêu cầu chỉnh sửa";
const SHEET_IDLOG_  = "Đối chiếu ID";
const CFG_TITLE      = "Thông tin Phả hệ & Cấu hình";

// key trong ứng dụng -> tiêu đề cột trong sheet (7 cột cuối là cột phụ, tự thêm nếu chưa có)
const COLS = [
  ["id", "Mã số (ID)"], ["name", "Họ và Tên"], ["gender", "Giới tính"], ["line", "Thành phận"],
  ["gen", "Thế hệ (Đời)"], ["rank", "Thứ tự / Vai trò"], ["birthYear", "Năm sinh"],
  ["birthDate", "Ngày sinh (Dương lịch)"], ["alive", "Tình trạng"], ["deathDate", "Ngày mất (Dương lịch)"],
  ["deathLunar", "Ngày mất (Âm lịch)"], ["parent", "Cha / Mẹ (Họ tên)"], ["spouse", "Vợ / Chồng (Họ tên)"],
  ["title", "Danh hiệu / Xưng hô"], ["birthPlace", "Nơi sinh"], ["address", "Địa chỉ / Nơi ở"],
  ["job", "Nghề nghiệp"], ["note", "Tiểu sử"],
  ["mother", "Con của mẹ (Họ tên)"], ["birthDM", "Ngày sinh (ngày/tháng)"], ["phone", "Điện thoại"], ["spouseTitle", "Danh xưng vợ/chồng"],
  ["guess", "Tạm xếp"], ["order", "Thứ tự (số)"], ["eldest", "Con trưởng"], ["burial", "Nơi an táng"],
  ["parentId", "ID Cha/Mẹ"], ["motherId", "ID Mẹ (con của)"], ["spouseOf", "ID Vợ/Chồng"]   // liên kết theo ID: tên chỉ để đọc cho dễ
];

// Mã thành viên dạng TV_00000
const TV_RE_ = /^TV_(\d{5,})$/;
function tvMax_(ids) { let mx = 0; ids.forEach(id => { const x = TV_RE_.exec(String(id || "")); if (x && +x[1] > mx) mx = +x[1]; }); return mx; }
function tvFmt_(n) { return "TV_" + String(n).padStart(5, "0"); }
const NUM_KEYS = { gen: 1, birthYear: 1, order: 1 };

const CFG_LABELS = {
  familyName: "Tên dòng họ", title: "Tiêu đề phả hệ", originTop: "Thủy tổ", originLine: "Nguồn gốc dòng họ",
  homeland: "Quê quán", settled: "Nơi định cư", coupletLeft: "Câu đối trái", coupletRight: "Câu đối phải",
  slogan1: "Khẩu hiệu 1", slogan2: "Khẩu hiệu 2", quote: "Trích dẫn / Lời huấn", yearText: "Năm dựng phả",
  motto: "Phương châm", intro: "Ghi chú", updated: "Cập nhật", infoRows: "Hồ sơ dòng họ (JSON)"
};
const CHUNK = 45000, MAX_OFFERS = 500;

function doGet(e) {
  // GitHub Pages gọi backend qua JSONP chỉ để thăm dò kết quả RPC.
  // Các thao tác đọc/ghi đều được gửi bằng POST, không đưa mã PIN hay dữ liệu vào URL.
  if (e && e.parameter && e.parameter.__rpc === "poll") return rpcPoll_(e.parameter);
  return HtmlService.createHtmlOutputFromFile("Index")
    .setTitle("Phùng Tộc Gia Phả")
    .addMetaTag("viewport", "width=device-width, initial-scale=1, viewport-fit=cover")
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

/* ===================== API cho bản tĩnh (GitHub Pages) ===================== */
const RPC_CACHE_SECONDS_ = 300, RPC_PART_CHARS_ = 25000;
const RPC_APIS_ = {
  api_load, api_login, api_bulk, api_bulkAdmin, api_saveConfig, api_addOffering, api_saveArticle, api_deleteArticle,
  api_submitRequest, api_listRequests, api_reviewRequest, api_migrateIds, api_submitFeedback, api_feedbackImage,
  api_listFeedback, api_setFeedbackStatus, api_saveGalleryItem, api_deleteGalleryItem, api_galleryList,
  api_driveImage, api_reviewFeedbackPhotos
};

function doPost(e) {
  let req = {};
  try {
    const body = e && e.postData && e.postData.contents || "";
    req = JSON.parse(body);
    if (!req || req.__rpc !== "call" || !/^[-a-zA-Z0-9_]{16,80}$/.test(String(req.id || ""))) throw new Error("Yêu cầu RPC không hợp lệ.");
    const fn = String(req.fn || "");
    if (!/^api_[A-Za-z0-9_]+$/.test(fn) || !RPC_APIS_[fn]) throw new Error("API không được hỗ trợ.");
    const result = RPC_APIS_[fn].apply(null, Array.isArray(req.args) ? req.args : []);
    rpcStore_(req.id, { ok: true, value: result === undefined ? null : result });
  } catch (err) {
    if (req && /^[-a-zA-Z0-9_]{16,80}$/.test(String(req.id || ""))) {
      rpcStore_(req.id, { ok: false, error: String(err && err.message || err || "Lỗi máy chủ.") });
    }
  }
  return ContentService.createTextOutput("ok").setMimeType(ContentService.MimeType.TEXT);
}

function rpcStore_(id, value) {
  const cache = CacheService.getScriptCache(), key = "rpc_" + id;
  const text = JSON.stringify(value), parts = [];
  for (let i = 0; i < text.length; i += RPC_PART_CHARS_) parts.push(text.slice(i, i + RPC_PART_CHARS_));
  const entries = {};
  parts.forEach((part, i) => { entries[key + "_" + i] = part; });
  cache.putAll(entries, RPC_CACHE_SECONDS_);
  cache.put(key + "_n", String(parts.length), RPC_CACHE_SECONDS_);
}

function rpcPoll_(p) {
  const id = String(p.id || ""), callback = String(p.callback || ""), part = Math.max(0, parseInt(p.part, 10) || 0);
  if (!/^[-a-zA-Z0-9_]{16,80}$/.test(id) || !/^[$A-Z_a-z][$\w]{0,80}$/.test(callback)) {
    return ContentService.createTextOutput("/**/null;").setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  const cache = CacheService.getScriptCache(), key = "rpc_" + id, n = parseInt(cache.get(key + "_n"), 10) || 0;
  let result = { pending: true };
  if (n > 0) {
    const value = cache.get(key + "_" + part);
    result = value == null ? { missing: true } : { pending: false, part, total: n, data: value };
  }
  return ContentService.createTextOutput("/**/" + callback + "(" + JSON.stringify(result) + ");")
    .setMimeType(ContentService.MimeType.JAVASCRIPT);
}

/* ===================== tiện ích ===================== */
const noDia_ = s => String(s == null ? "" : s).replace(/đ/g, "d").replace(/Đ/g, "D").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\s+/g, " ").trim().toUpperCase();
const splitNames_ = s => String(s == null ? "" : s).split(/[;\n]/).map(x => x.trim()).filter(Boolean);
function ss_() {
  const id = PropertiesService.getScriptProperties().getProperty("SHEET_ID");
  return id ? SpreadsheetApp.openById(id) : SpreadsheetApp.getActiveSpreadsheet();
}
function isAdmin_(pin) { const adminPin = adminPin_(); return adminPin !== "" && String(pin || "") === adminPin; }
// chống dò mã: quá 6 lần sai trong 10 phút thì khóa tạm
function failCount_() { return Number(CacheService.getScriptCache().get("adm_fail") || 0); }
function checkAdmin_(pin) {
  if (failCount_() >= 6) throw new Error("Nhập sai mã quá nhiều lần, hãy chờ 10 phút rồi thử lại.");
  if (isAdmin_(pin)) return;
  if (adminPin_() !== "") CacheService.getScriptCache().put("adm_fail", String(failCount_() + 1), 600);
  throw new Error("SAI_PIN_ADMIN");
}
function locked_(fn) {
  const lock = LockService.getScriptLock(); lock.waitLock(25000);
  try { return fn(); } finally { lock.releaseLock(); }
}
function colLetter_(n) { let s = ""; while (n > 0) { const m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); } return s; }
function dateStr_(v, fmt) {
  if (v instanceof Date && !isNaN(v)) return Utilities.formatDate(v, ss_().getSpreadsheetTimeZone(), fmt || "yyyy-MM-dd");
  return v == null ? "" : String(v).trim();
}
function sheetByName_(name, create, head) {
  const ss = ss_(); let sh = ss.getSheetByName(name);
  if (!sh && create) {
    sh = ss.insertSheet(name);
    if (head) { sh.getRange(1, 1, 1, head.length).setValues([head]).setFontWeight("bold"); sh.setFrozenRows(1); }
  }
  return sh;
}

/* ===================== sheet thành viên ===================== */
const HEAD_KEY_ = (() => { const m = {}; COLS.forEach(c => { m[noDia_(c[1])] = c[0]; }); m[noDia_("Ghi chú")] = "note"; return m; })();   // sổ cũ vẫn gọi là "Ghi chú"

// đọc tiêu đề dòng 1 -> {key: số cột (1-based)}; create=true thì thêm cột còn thiếu vào bên phải
function columns_(sh, create) {
  const lastCol = Math.max(sh.getLastColumn(), 1);
  const head = sh.getRange(1, 1, 1, lastCol).getValues()[0];
  const cols = {};
  head.forEach((h, i) => { const k = HEAD_KEY_[noDia_(h)]; if (k && !cols[k]) cols[k] = i + 1; });
  if (create) {
    let next = head.reduce((a, h, i) => (String(h).trim() ? i + 1 : a), 0) + 1;
    COLS.forEach(c => {
      if (!cols[c[0]]) { sh.getRange(1, next).setValue(c[1]).setFontWeight("bold"); cols[c[0]] = next++; }
    });
  }
  return cols;
}
function membersSheet_() { return sheetByName_(SHEET_MEMBERS, true, COLS.map(c => c[1])); }

function readRaw_(sh, cols) {
  const last = sh.getLastRow(), width = sh.getLastColumn();
  if (last < 2) return [];
  const vals = sh.getRange(2, 1, last - 1, width).getValues();
  return vals.map(r => { const o = {}; for (const k in cols) o[k] = r[cols[k] - 1]; return o; })
    .filter(o => String(o.name == null ? "" : o.name).trim() !== "");
}

// dòng sheet -> đối tượng thành viên (chưa nối cha/mẹ, vợ/chồng)
function rawToMember_(o) {
  const t = v => (v == null ? "" : String(v).trim());
  const ln = noDia_(o.line);
  const line = /NUOI|ADOPT/.test(ln) ? "adopted" : /DAU|RE\b|INLAW/.test(ln) && !/HUYET|MAU/.test(ln) ? "inlaw" : "blood";
  const num = v => { const n = parseInt(String(v == null ? "" : v).replace(/[^\d-]/g, ""), 10); return isNaN(n) ? null : n; };
  const st = noDia_(o.alive);
  const deathDate = dateStr_(o.deathDate), deathLunar = t(o.deathLunar);
  const alive = st ? !/MAT|QUA DOI|KHONG/.test(st) : !(deathDate || deathLunar);
  const rank = t(o.rank), rk = noDia_(rank), dig = rk.match(/(\d+)/);
  const yes = v => /^(CO|X|1|TRUE|YES)$/.test(noDia_(v)) || v === true;
  const order = num(o.order) != null ? num(o.order) : (dig ? +dig[1] : null);
  const eldest = String(o.eldest == null ? "" : o.eldest).trim() !== "" ? yes(o.eldest) : rk.includes("TRUONG");
  const birthDate = dateStr_(o.birthDate);
  let birthYear = num(o.birthYear); if (birthYear == null && birthDate) birthYear = num(birthDate.slice(0, 4));
  let phone = t(o.phone).replace(/\.0+$/, ""); if (/^\d{9}$/.test(phone)) phone = "0" + phone;
  return {
    id: t(o.id), name: t(o.name).replace(/\s+/g, " "), gender: noDia_(o.gender).startsWith("NU") ? "Nữ" : "Nam", line,
    gen: num(o.gen), title: t(o.title), rank, birthYear, birthDM: dateStr_(o.birthDM, "dd/MM"), birthDate,
    alive, deathDate, deathLunar, birthPlace: t(o.birthPlace), address: t(o.address), phone, job: t(o.job), note: t(o.note), burial: t(o.burial),
    parentId: "", motherId: "", guess: yes(o.guess), spouseOf: "", spouseText: "", spouseTitle: t(o.spouseTitle), photo: "", order, eldest,
    _parent: t(o.parent), _spouse: t(o.spouse), _mother: t(o.mother), _pid: t(o.parentId), _sid: t(o.spouseOf), _mid: t(o.motherId)
  };
}

// nối cha/mẹ, vợ/chồng: ưu tiên theo ID (cột "ID ..."); ô ID trống hoặc không tìm thấy thì mới dò theo họ tên (ưu tiên đúng đời)
function linkMembers_(list) {
  const byId = new Map(); list.forEach(m => { if (m.id && !byId.has(m.id)) byId.set(m.id, m); });
  const blood = new Map();
  list.filter(m => m.line !== "inlaw").forEach(m => { const k = noDia_(m.name); if (!blood.has(k)) blood.set(k, []); blood.get(k).push(m); });
  const pick = (name, gen, self) => {
    const c = (blood.get(noDia_(name)) || []).filter(x => x !== self); if (!c.length) return null;
    return c.find(x => gen && x.gen === gen) || c[0];
  };
  list.forEach(m => {
    if (m.line !== "inlaw") {
      const q = m._pid && byId.get(m._pid);
      if (q && q !== m && q.line !== "inlaw") m.parentId = q.id;
      else if (m._parent) { const p = pick(m._parent, m.gen ? m.gen - 1 : 0, m); if (p) m.parentId = p.id; }
    } else {
      const q = m._sid && byId.get(m._sid);
      if (q && q !== m && q.line !== "inlaw") m.spouseOf = q.id;
      else if (m._spouse) {
        for (const nm of splitNames_(m._spouse)) { const p = pick(nm, m.gen, m); if (p) { m.spouseOf = p.id; break; } }
        if (!m.spouseOf) m.spouseText = m._spouse;
      }
    }
  });
  list.forEach(m => {   // dòng máu ghi tên dâu/rể
    if (m.line === "inlaw" || !m._spouse) return;
    const rest = [];
    splitNames_(m._spouse).forEach(nm => {
      const il = list.find(x => x.line === "inlaw" && !x.spouseOf && noDia_(x.name) === noDia_(nm));
      if (il) { il.spouseOf = m.id; il.spouseText = ""; }
      else if (!list.some(x => x.line === "inlaw" && x.spouseOf === m.id && noDia_(x.name) === noDia_(nm))) rest.push(nm);
    });
    m.spouseText = rest.join("; ");
  });
  list.forEach(m => {   // "Con của mẹ": chọn trong số vợ/chồng của cha/mẹ ruột
    if (m.line === "inlaw" || !m.parentId) return;
    const q = m._mid && byId.get(m._mid);
    if (q && q.line === "inlaw" && q.spouseOf === m.parentId) { m.motherId = q.id; return; }
    if (!m._mother) return;
    const mo = list.find(x => x.line === "inlaw" && x.spouseOf === m.parentId && noDia_(x.name) === noDia_(m._mother));
    if (mo) m.motherId = mo.id;
  });
  list.forEach(m => { delete m._parent; delete m._spouse; delete m._mother; delete m._pid; delete m._sid; delete m._mid; });
}

function photoMap_(resolveDrive = true) {
  const sh = sheetByName_(SHEET_PHOTOS, false), m = new Map();
  if (!sh || sh.getLastRow() < 2) return m;
  sh.getRange(2, 1, sh.getLastRow() - 1, 7).getValues().forEach(r => { if (r[0]) { const value = r.slice(2).join(""); m.set(String(r[0]), resolveDrive ? portraitData_(value) : value); } });
  return m;
}
// New portraits live on Drive; existing base64 portraits in Sheets remain readable.
// The photo sheet keeps the existing seven columns and stores only drive:<file ID>.
function storePortrait_(value) {
  const match = /^data:(image\/(?:png|jpeg|webp|gif));base64,([A-Za-z0-9+/=\s]+)$/.exec(value);
  if (!match) return value;
  const bytes = Utilities.base64Decode(match[2]);
  if (bytes.length > 2 * 1024 * 1024) throw new Error("Ảnh chân dung quá lớn (tối đa 2 MB).");
  const hash = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, bytes)
    .map(b => (b < 0 ? b + 256 : b).toString(16).padStart(2, "0")).join("");
  const root = feedbackFolder_(), folders = root.getFoldersByName("Ảnh chân dung");
  const folder = folders.hasNext() ? folders.next() : root.createFolder("Ảnh chân dung");
  const name = hash + "." + match[1].split("/")[1], existing = folder.getFilesByName(name);
  const file = existing.hasNext() ? existing.next() : folder.createFile(Utilities.newBlob(bytes, match[1], name));
  return "drive:" + file.getId();
}
function portraitData_(value) {
  if (!/^drive:[\w-]+$/.test(value)) return value;
  const id = value.slice(6), cache = CacheService.getScriptCache(), key = "portrait_" + id;
  const cached = imgCacheGet_(cache, key); if (cached) return cached;
  const blob = DriveApp.getFileById(id).getBlob();
  const data = "data:" + blob.getContentType() + ";base64," + Utilities.base64Encode(blob.getBytes());
  imgCachePut_(cache, key, data);
  return data;
}

function readMembers_(sh, cols) {
  const list = readRaw_(sh, cols).map(rawToMember_);
  linkMembers_(list);
  return list;
}

// đối tượng thành viên -> giá trị ô theo key
function memberToCells_(m, byId) {
  const par = m.parentId && byId.get(m.parentId), sp = m.spouseOf && byId.get(m.spouseOf);
  const mo = m.motherId && byId.get(m.motherId), motherName = mo && mo.line === "inlaw" && mo.spouseOf === m.parentId ? mo.name : "";
  const yn = b => (b ? "Có" : "");
  return {
    id: m.id, name: m.name || "", gender: m.gender || "", line: m.line === "inlaw" ? "Dâu / Rể" : m.line === "adopted" ? "Con nuôi" : "Dòng máu",
    gen: m.gen == null || m.gen === "" ? "" : Number(m.gen), rank: m.rank || "",
    birthYear: m.birthYear == null || m.birthYear === "" ? "" : Number(m.birthYear),
    birthDate: m.birthDate || "", alive: m.alive === false ? "Đã mất" : "Còn sống", deathDate: m.deathDate || "",
    deathLunar: m.deathLunar || "", parent: par ? par.name : "",
    spouse: m.line === "inlaw" ? (sp ? sp.name : (m.spouseText || "")) : (m.spouseText || ""),
    title: m.title || "", birthPlace: m.birthPlace || "", address: m.address || "", job: m.job || "", note: m.note || "", burial: m.burial || "",
    mother: motherName, birthDM: m.birthDM || "", phone: m.phone || "", spouseTitle: m.spouseTitle || "", guess: yn(m.guess),
    order: m.order == null || m.order === "" ? "" : Number(m.order), eldest: yn(m.eldest),
    parentId: par ? par.id : "", motherId: motherName ? mo.id : "", spouseOf: m.line === "inlaw" && sp ? sp.id : ""
  };
}

// ghi toàn bộ danh sách thành viên về sheet (chỉ đụng các cột ứng dụng quản lý, giữ nguyên cột khác của bạn)
function writeMembers_(sh, cols, list) {
  const byId = new Map(list.map(m => [m.id, m]));
  const cells = list.map(m => memberToCells_(m, byId));
  const last = sh.getLastRow(), n = list.length;
  COLS.forEach(c => {
    const k = c[0], col = cols[k];
    if (last > 1) sh.getRange(2, col, last - 1, 1).clearContent();
    if (!n) return;
    const rng = sh.getRange(2, col, n, 1);
    if (!NUM_KEYS[k]) rng.setNumberFormat("@");
    rng.setValues(cells.map(r => [r[k]]));
  });
}

/* ===================== cấu hình (khối cuối sheet Tổng quan) ===================== */
function readConfig_() {
  const sh = sheetByName_(SHEET_OVERVIEW, false), cfg = {};
  if (!sh || sh.getLastRow() < 1) return cfg;
  const vals = sh.getRange(1, 1, sh.getLastRow(), 2).getValues();
  const inv = {}; Object.keys(CFG_LABELS).forEach(k => { inv[noDia_(CFG_LABELS[k])] = k; });
  vals.forEach(r => { const k = inv[noDia_(r[0])]; if (k && String(r[1]).trim() !== "") cfg[k] = String(r[1]); });
  return cfg;
}
function writeConfig_(cfg) {
  const sh = sheetByName_(SHEET_OVERVIEW, true);
  let last = sh.getLastRow();
  const vals = last ? sh.getRange(1, 1, last, 2).getValues() : [];
  let start = vals.findIndex(r => noDia_(r[0]) === noDia_(CFG_TITLE)) + 1;
  if (!start) { start = Math.max(last + 2, 17); sh.getRange(start, 1).setValue(CFG_TITLE).setFontWeight("bold"); last = Math.max(last, start); }
  Object.keys(CFG_LABELS).forEach(k => {
    if (cfg[k] == null || (k === "updated" && !cfg[k])) return;
    let row = 0;
    vals.forEach((r, i) => { if (i + 1 > start && noDia_(r[0]) === noDia_(CFG_LABELS[k])) row = i + 1; });
    if (!row) { row = ++last; sh.getRange(row, 1).setValue(CFG_LABELS[k]); }
    sh.getRange(row, 2).setNumberFormat("@").setValue(String(cfg[k]));
  });
  // tiêu đề đầu trang
  if (cfg.title && String(sh.getRange("A1").getValue()).trim()) sh.getRange("A1").setValue(cfg.title);
  if (String(sh.getRange("A2").getValue()).indexOf("Khẩu hiệu:") === 0)
    sh.getRange("A2").setValue("Khẩu hiệu: " + (cfg.motto || "") + " | Cội nguồn: " + (cfg.homeland || ""));
}

// các ô thống kê ở đầu sheet Tổng quan: dùng công thức để luôn khớp dữ liệu
function ensureStats_(cols) {
  const ov = sheetByName_(SHEET_OVERVIEW, false); if (!ov || noDia_(ov.getRange("A4").getValue()) !== "TONG SO THANH VIEN") return;
  const M = "'" + SHEET_MEMBERS + "'!", rng = k => M + colLetter_(cols[k]) + "2:" + colLetter_(cols[k]);
  const set = (a, f) => { const c = ov.getRange(a); if (String(c.getFormula()) !== f) c.setFormula(f); };
  set("A5", "=COUNTA(" + rng("name") + ")");
  set("C5", '=COUNTIF(' + rng("alive") + ',"Còn sống")');
  set("E5", '=COUNTIF(' + rng("alive") + ',"Đã mất")');
  set("G5", '=COUNTIF(' + rng("line") + ',"Dòng máu")');
  set("I5", '=COUNTIF(' + rng("line") + ',"Dâu / Rể")');
  for (let r = 10; r < 60; r++) {
    const m = String(ov.getRange(r, 1).getValue()).match(/^Đời thứ (\d+)/i); if (!m) break;
    set("B" + r, "=COUNTIF(" + rng("gen") + "," + m[1] + ")");
  }
}

/* ===================== API gọi từ giao diện ===================== */
function api_load(pin) {   // pin (không bắt buộc): đúng mã admin thì nhận đủ Thư viện ảnh (cả ảnh ẩn, link gốc)
  const sh = membersSheet_();
  let cols = columns_(sh, false);
  if (!cols.name) cols = columns_(sh, false);
  const list = readMembers_(sh, cols);
  const missing = list.some(m => !m.id);
  if (missing) {   // dòng nhập tay chưa có mã: cấp mã rồi ghi lại cột ID
    locked_(() => {
      const c2 = columns_(sh, true), fresh = readRaw_(sh, c2);
      const lastRow = sh.getLastRow();
      if (lastRow > 1 && c2.id) {
        const idCol = sh.getRange(2, c2.id, lastRow - 1, 1), nameCol = sh.getRange(2, c2.name, lastRow - 1, 1);
        const ids = idCol.getValues(), names = nameCol.getValues(); let n = 0;
        let seq = tvMax_(ids.map(r => r[0]));
        ids.forEach((r, i) => { if (!String(r[0]).trim() && String(names[i][0]).trim()) { r[0] = tvFmt_(++seq); n++; } });
        if (n) { idCol.setNumberFormat("@").setValues(ids); }
      }
    });
    cols = columns_(sh, false);
    const again = readMembers_(sh, cols); list.length = 0; again.forEach(m => list.push(m));
  }
  const photos = photoMap_();
  list.forEach(m => { m.photo = photos.get(m.id) || ""; });
  const offerings = (() => {
    const so = sheetByName_(SHEET_OFFERS, false); if (!so || so.getLastRow() < 2) return [];
    return so.getRange(2, 1, so.getLastRow() - 1, 6).getValues()
      .filter(r => r[0]).map(r => ({ id: String(r[0]), pid: String(r[1] || ""), by: String(r[2] || ""), msg: String(r[3] || ""), kind: String(r[4] || "huong"), at: dateStr_(r[5], "yyyy-MM-dd'T'HH:mm:ss'Z'") }))
      .sort((a, b) => (a.at < b.at ? 1 : -1)).slice(0, MAX_OFFERS);
  })();
  return { members: list, config: readConfig_(), offerings, articles: readArticles_(), gallery: galleryFor_(isAdmin_(pin)), needPin: false, adminEnabled: adminPin_() !== "" };
}

// đăng nhập quản trị: trả về {admin:true} nếu đúng mã
function api_login(pin) {
  if (adminPin_() === "") return { admin: false, err: "NOPIN" };
  checkAdmin_(pin);
  return { admin: true };
}

// ops: [{type:"set", m:{...}} | {type:"del", id:"..."}]
function api_bulk(ops, pin) { checkAdmin_(pin); return locked_(() => bulk_(ops)); }
// nhập Excel / khôi phục sao lưu: chỉ admin
function api_bulkAdmin(ops, pin) { checkAdmin_(pin); return locked_(() => bulk_(ops)); }

function bulk_(ops) {   // gọi bên trong locked_()
  {
    const sh = membersSheet_(), cols = columns_(sh, true);
    const list = readMembers_(sh, cols);
    let seq = tvMax_(list.map(m => m.id).concat((ops || []).map(o => o && o.m && o.m.id)));
    list.forEach(m => { if (!m.id) m.id = tvFmt_(++seq); });
    const idx = new Map(list.map((m, i) => [m.id, i]));
    // mã do trình duyệt đề xuất: nếu trùng người vừa được thêm bởi máy khác (isNew) hoặc không đúng dạng TV_00000 thì cấp mã mới và sửa các liên kết trong cùng lô
    const idMap = {};
    (ops || []).forEach(o => {
      if (!o || o.type === "del" || !o.m || !o.m.id) return;
      const id = o.m.id;
      if (idMap[id]) return;
      if ((o.isNew && idx.has(id)) || (!idx.has(id) && !TV_RE_.test(id))) idMap[id] = tvFmt_(++seq);
    });
    if (Object.keys(idMap).length) {
      const R = v => (v && idMap[v]) || v;
      ops = ops.map(o => (!o || o.type === "del" || !o.m) ? o : Object.assign({}, o, { m: Object.assign({}, o.m, { id: R(o.m.id), parentId: R(o.m.parentId), spouseOf: R(o.m.spouseOf), motherId: R(o.m.motherId) }) }));
    }
    const photos = photoMap_(false); let phoDirty = false;
    const gone = new Set();
    (ops || []).forEach(o => {
      if (o.type === "del") { gone.add(o.id); if (photos.delete(o.id)) phoDirty = true; }
      else if (o.m && o.m.id) {
        const m = Object.assign({}, o.m), photo = String(m.photo || ""); delete m.photo;
        if (photo.length > CHUNK * 5) throw new Error("Ảnh của \"" + (m.name || m.id) + "\" quá lớn, hãy chọn ảnh nhỏ hơn.");
        gone.delete(m.id);
        if (idx.has(m.id)) list[idx.get(m.id)] = m; else { idx.set(m.id, list.length); list.push(m); }
        if (photo) { const stored = storePortrait_(photo); if (photos.get(m.id) !== stored) { photos.set(m.id, stored); phoDirty = true; } }
        else if (photos.delete(m.id)) phoDirty = true;
      }
    });
    const out = list.filter(m => !gone.has(m.id));
    // người bị xóa: gỡ liên kết cha/mẹ, vợ/chồng đang trỏ tới họ (theo tên nên cần dọn)
    out.forEach(m => { if (m.parentId && gone.has(m.parentId)) m.parentId = ""; if (m.spouseOf && gone.has(m.spouseOf)) m.spouseOf = ""; if (m.motherId && gone.has(m.motherId)) m.motherId = ""; });
    writeMembers_(sh, cols, out);
    if (phoDirty) {
      const sp = sheetByName_(SHEET_PHOTOS, true, ["Mã số (ID)", "Họ tên", "Ảnh 1", "Ảnh 2", "Ảnh 3", "Ảnh 4", "Ảnh 5"]);
      const names = new Map(out.map(m => [m.id, m.name]));
      const rows = [...photos.entries()].filter(e => names.has(e[0])).map(([id, p]) => {
        const r = [id, names.get(id)]; for (let i = 0; i < 5; i++) r.push(p.substr(i * CHUNK, CHUNK)); return r;
      });
      const last = sp.getLastRow(); if (last > 1) sp.getRange(2, 1, last - 1, 7).clearContent();
      if (rows.length) sp.getRange(2, 1, rows.length, 7).setNumberFormat("@").setValues(rows);
    }
    ensureStats_(cols);
    return { ok: true, idMap };
  }
}

function api_saveConfig(cfg, pin) {
  checkAdmin_(pin);
  return locked_(() => { writeConfig_(cfg || {}); return { ok: true }; });
}

// Thắp hương: không cần PIN
function api_addOffering(o) {
  return locked_(() => {
    const sh = sheetByName_(SHEET_OFFERS, true, ["Mã", "Thành viên (ID)", "Người thắp", "Lời nguyện", "Loại", "Thời gian"]);
    const row = [String(o.id || "o-" + Date.now()).slice(0, 40), String(o.pid || "").slice(0, 60), String(o.by || "").slice(0, 60),
      String(o.msg || "").slice(0, 240), String(o.kind || "huong").slice(0, 20), String(o.at || new Date().toISOString())];
    const r = sh.getLastRow() + 1;
    sh.getRange(r, 1, 1, row.length).setNumberFormat("@").setValues([row]);
    const extra = sh.getLastRow() - 1 - MAX_OFFERS * 4; if (extra > 0) sh.deleteRows(2, extra);
    return { ok: true };
  });
}

/* ===================== Nguồn cội (bài viết) – chỉ admin đăng/sửa/xóa ===================== */
const ART_HEAD = ["Mã", "Tiêu đề", "Chuyên mục", "Tác giả", "Ngày đăng", "Tóm tắt", "Ảnh bìa", "Nội dung", "Cập nhật", "Thứ tự", "Trạng thái"];
const ART_KEYS = ["id", "title", "cat", "author", "date", "summary", "cover", "body", "updatedAt", "order", "status"];
function readArticles_() {
  const sh = sheetByName_(SHEET_ARTICLES, false);
  if (!sh || sh.getLastRow() < 2) return [];
  return sh.getRange(2, 1, sh.getLastRow() - 1, ART_HEAD.length).getValues().filter(r => String(r[0]).trim()).map(r => {
    const a = {}; ART_KEYS.forEach((k, i) => { a[k] = k === "date" ? dateStr_(r[i]) : (r[i] == null ? "" : String(r[i])); }); return a;
  });
}
function api_saveArticle(a, pin) {
  checkAdmin_(pin);
  if (!a || !String(a.title || "").trim() || !String(a.body || "").trim()) throw new Error("Bài viết cần có tiêu đề và nội dung.");
  if (String(a.body).length > CHUNK) throw new Error("Nội dung quá dài (tối đa " + CHUNK + " ký tự), hãy tách thành nhiều bài.");
  return locked_(() => {
    const sh = sheetByName_(SHEET_ARTICLES, true, ART_HEAD);
    sh.getRange(1, 1, 1, ART_HEAD.length).setValues([ART_HEAD]).setFontWeight("bold");   // sổ cũ: bổ sung tiêu đề cột mới
    const clip = (v, n) => String(v == null ? "" : v).slice(0, n);
    const row = [clip(a.id || "a-" + Utilities.getUuid().slice(0, 8), 40), clip(a.title, 200), clip(a.cat, 60), clip(a.author, 80),
      clip(a.date, 10), clip(a.summary, 600), clip(a.cover, 600), String(a.body), new Date().toISOString(),
      clip(a.order, 6), String(a.status) === "Ẩn" ? "Ẩn" : "Hiển thị"];
    const last = sh.getLastRow(); let r = 0;
    if (last > 1) sh.getRange(2, 1, last - 1, 1).getValues().forEach((x, i) => { if (String(x[0]) === row[0]) r = i + 2; });
    if (!r) r = last + 1;
    sh.getRange(r, 1, 1, row.length).setNumberFormat("@").setValues([row]);
    return { ok: true, id: row[0], updatedAt: row[8] };
  });
}
function api_deleteArticle(id, pin) {
  checkAdmin_(pin);
  return locked_(() => {
    const sh = sheetByName_(SHEET_ARTICLES, false); if (!sh || sh.getLastRow() < 2) return { ok: true };
    const ids = sh.getRange(2, 1, sh.getLastRow() - 1, 1).getValues();
    for (let i = ids.length - 1; i >= 0; i--) if (String(ids[i][0]) === String(id)) sh.deleteRow(i + 2);
    return { ok: true };
  });
}


/* ===================== Yêu cầu chỉnh sửa (người thường gửi, admin duyệt) ===================== */
const REQ_HEAD = ["Mã", "Thời gian gửi", "Trạng thái", "Người gửi", "Liên hệ", "Lý do / nguồn thông tin", "Tóm tắt", "Nội dung (JSON)", "Ghi chú của admin", "Thời gian duyệt"];
const REQ_PENDING = "Chờ duyệt", REQ_OK = "Đã duyệt", REQ_NO = "Từ chối", REQ_FAIL = "Không áp dụng được";
const REQ_FIELDS = ["name", "gender", "line", "gen", "title", "rank", "birthYear", "birthDM", "birthDate", "alive", "deathDate", "deathLunar",
  "birthPlace", "address", "phone", "job", "note", "burial", "parentId", "motherId", "guess", "spouseOf", "spouseText", "spouseTitle", "photo", "order", "eldest"];
const clip_ = (v, n) => String(v == null ? "" : v).replace(/\s+$/g, "").slice(0, n);

function cleanOps_(ops) {
  if (!Array.isArray(ops) || !ops.length) throw new Error("Yêu cầu không có nội dung.");
  if (ops.length > 30) throw new Error("Một yêu cầu tối đa 30 thay đổi.");
  return ops.map(o => {
    const id = clip_(o && o.id, 40); if (!id) throw new Error("Yêu cầu không hợp lệ.");
    if (o.type === "del") return { type: "del", id, name: clip_(o.name, 120) };
    const f = {};
    REQ_FIELDS.forEach(k => {
      if (!o.fields || !(k in o.fields)) return;
      const v = o.fields[k];
      f[k] = (typeof v === "number" || typeof v === "boolean") ? v : (v == null ? "" : clip_(v, k === "photo" ? CHUNK : (k === "note" ? 3000 : 300)));
    });
    return { type: "set", id, isNew: !!o.isNew, name: clip_(o.name || f.name, 120), fields: f };
  });
}

// Gửi yêu cầu: không cần PIN
function api_submitRequest(req) {
  const by = clip_(req && req.by, 80).trim();
  if (!by) throw new Error("Cần nhập họ tên người gửi.");
  const cache = CacheService.getScriptCache(), n = Number(cache.get("req_n") || 0);
  if (n >= 30) throw new Error("Đang có quá nhiều yêu cầu gửi lên, vui lòng thử lại sau ít phút.");
  const ops = cleanOps_(req.ops);
  let json = JSON.stringify(ops);
  for (let i = 0; json.length > CHUNK && i < ops.length; i++) { if (ops[i].fields && ops[i].fields.photo) { delete ops[i].fields.photo; json = JSON.stringify(ops); } }
  if (json.length > CHUNK) throw new Error("Yêu cầu quá dài, hãy tách thành nhiều yêu cầu nhỏ hơn.");
  return locked_(() => {
    const sh = sheetByName_(SHEET_REQUESTS, true, REQ_HEAD);
    let pending = 0;
    if (sh.getLastRow() > 1) sh.getRange(2, 3, sh.getLastRow() - 1, 1).getValues().forEach(r => { if (r[0] === REQ_PENDING) pending++; });
    if (pending >= 300) throw new Error("Hàng chờ duyệt đang đầy, vui lòng thử lại sau.");
    const id = "q-" + Utilities.getUuid().slice(0, 8);
    const row = [id, new Date().toISOString(), REQ_PENDING, by, clip_(req.contact, 120), clip_(req.note, 600), clip_(req.summary, 400), json, "", ""];
    sh.getRange(sh.getLastRow() + 1, 1, 1, row.length).setNumberFormat("@").setValues([row]);
    cache.put("req_n", String(n + 1), 600);
    return { ok: true, id };
  });
}

function api_listRequests(pin) {
  checkAdmin_(pin);
  const sh = sheetByName_(SHEET_REQUESTS, false);
  if (!sh || sh.getLastRow() < 2) return { requests: [] };
  const out = sh.getRange(2, 1, sh.getLastRow() - 1, REQ_HEAD.length).getValues().filter(r => String(r[0]).trim()).map(r => {
    let ops = []; try { ops = JSON.parse(r[7]); } catch (e) {}
    return { id: String(r[0]), at: String(r[1]), status: String(r[2]), by: String(r[3]), contact: String(r[4]), note: String(r[5]), summary: String(r[6]), ops, reviewNote: String(r[8]), reviewedAt: String(r[9]) };
  });
  out.sort((a, b) => (a.at < b.at ? 1 : -1));
  const pend = out.filter(x => x.status === REQ_PENDING).reverse();   // chờ duyệt: cũ nhất lên đầu
  return { requests: pend.concat(out.filter(x => x.status !== REQ_PENDING).slice(0, 100)) };
}

// decision: "approve" | "reject"
function api_reviewRequest(id, decision, note, pin) {
  checkAdmin_(pin);
  return locked_(() => {
    const sh = sheetByName_(SHEET_REQUESTS, false);
    if (!sh || sh.getLastRow() < 2) throw new Error("Không tìm thấy yêu cầu.");
    const ids = sh.getRange(2, 1, sh.getLastRow() - 1, 1).getValues();
    let r = 0; ids.forEach((x, i) => { if (String(x[0]) === String(id)) r = i + 2; });
    if (!r) throw new Error("Không tìm thấy yêu cầu.");
    const row = sh.getRange(r, 1, 1, REQ_HEAD.length).getValues()[0];
    if (row[2] !== REQ_PENDING) throw new Error("Yêu cầu này đã được xử lý.");
    let status = REQ_NO, message = "Đã từ chối yêu cầu.", why = clip_(note, 400);
    if (decision === "approve") {
      try {
        let ops = []; try { ops = JSON.parse(row[7]); } catch (e) { throw new Error("Nội dung yêu cầu bị hỏng."); }
        const msh = membersSheet_(), cols = columns_(msh, true), cur = new Map(readMembers_(msh, cols).map(m => [m.id, m]));
        const photos = photoMap_(), apply = [];
        {   // yêu cầu thêm người mới mà mã bị trùng người đã có: cấp mã mới, sửa liên kết trong cùng yêu cầu
          let seq = tvMax_([...cur.keys()].concat(ops.map(o => o && o.id))); const rm = {};
          ops.forEach(o => { if (o && o.type !== "del" && o.isNew && cur.has(o.id) && !rm[o.id]) rm[o.id] = tvFmt_(++seq); });
          if (Object.keys(rm).length) {
            const R = v => (v && rm[v]) || v;
            ops = ops.map(o => { if (!o || o.type === "del") return o; const f = Object.assign({}, o.fields || {}); ["parentId", "spouseOf", "motherId"].forEach(k => { if (f[k]) f[k] = R(f[k]); }); return Object.assign({}, o, { id: R(o.id), fields: f }); });
          }
        }
        ops.forEach(o => {
          if (o.type === "del") { if (cur.has(o.id)) apply.push({ type: "del", id: o.id }); return; }
          const base = cur.get(o.id);
          if (!o.isNew && !base) throw new Error("\"" + (o.name || o.id) + "\" đã bị xóa khỏi sổ nên không sửa được.");
          const m = Object.assign({}, base || { id: o.id, alive: true }, o.fields || {});
          if (!("photo" in (o.fields || {}))) m.photo = photos.get(o.id) || "";
          m.id = o.id; m.updatedAt = new Date().toISOString();
          apply.push({ type: "set", m, isNew: !!o.isNew });
        });
        bulk_(apply);
        status = REQ_OK; message = "Đã duyệt và áp dụng thay đổi.";
      } catch (e) { status = REQ_FAIL; why = String(e.message || e); message = "Không áp dụng được: " + why; }
    }
    sh.getRange(r, 3).setValue(status);
    sh.getRange(r, 9, 1, 2).setNumberFormat("@").setValues([[why, new Date().toISOString()]]);
    return { ok: status !== REQ_FAIL, status, message };
  });
}


/* ===================== Chuẩn hóa mã thành viên về dạng TV_00000 ===================== */
// Chạy MỘT LẦN từ trình soạn thảo Apps Script: chọn hàm chuanHoaID_TV rồi bấm Chạy.
// Việc làm: cấp mã TV_00001… cho mọi dòng chưa đúng dạng, đổi các liên kết cha/mẹ - vợ/chồng - con của mẹ sang mã mới,
// cập nhật sheet Ảnh chân dung, Thắp hương, Yêu cầu chỉnh sửa (đang chờ) và ghi bảng đối chiếu mã cũ → mã mới.
function chuanHoaID_TV() { return locked_(() => migrateIds_()); }
function api_migrateIds(pin) { checkAdmin_(pin); return locked_(() => migrateIds_()); }

function migrateIds_() {
  const sh = membersSheet_(), cols = columns_(sh, true), list = readMembers_(sh, cols);
  let seq = tvMax_(list.map(m => m.id)); const map = {}, rows = [];
  list.forEach(m => {
    if (TV_RE_.test(m.id)) return;
    const old = m.id, nid = tvFmt_(++seq);
    if (old && !map[old]) map[old] = nid;
    rows.push([old || "(trống)", nid, m.name]); m.id = nid;
  });
  if (!rows.length) return { ok: true, changed: 0, message: "Tất cả mã đã đúng dạng TV_00000." };
  const R = v => (v && map[v]) || v;
  list.forEach(m => { m.parentId = R(m.parentId); m.spouseOf = R(m.spouseOf); m.motherId = R(m.motherId); });
  writeMembers_(sh, cols, list);
  // ảnh chân dung (cột A = mã)
  const sp = sheetByName_(SHEET_PHOTOS, false);
  if (sp && sp.getLastRow() > 1) { const r = sp.getRange(2, 1, sp.getLastRow() - 1, 1), v = r.getValues(); r.setNumberFormat("@").setValues(v.map(x => [R(String(x[0]))])); }
  // thắp hương (cột B = mã thành viên)
  const so = sheetByName_(SHEET_OFFERS, false);
  if (so && so.getLastRow() > 1) { const r = so.getRange(2, 2, so.getLastRow() - 1, 1), v = r.getValues(); r.setNumberFormat("@").setValues(v.map(x => [R(String(x[0]))])); }
  // yêu cầu đang chờ duyệt (cột H = JSON)
  const sq = sheetByName_(SHEET_REQUESTS, false);
  if (sq && sq.getLastRow() > 1) {
    const r = sq.getRange(2, 8, sq.getLastRow() - 1, 1), v = r.getValues(), st = sq.getRange(2, 3, sq.getLastRow() - 1, 1).getValues();
    r.setNumberFormat("@").setValues(v.map((x, i) => {
      if (st[i][0] !== REQ_PENDING) return [x[0]];
      try {
        const ops = JSON.parse(x[0]);
        ops.forEach(o => { o.id = R(o.id); if (o.fields) ["parentId", "spouseOf", "motherId"].forEach(k => { if (o.fields[k]) o.fields[k] = R(o.fields[k]); }); });
        return [JSON.stringify(ops)];
      } catch (e) { return [x[0]]; }
    }));
  }
  // bảng đối chiếu
  const lg = sheetByName_(SHEET_IDLOG_, true, ["Mã cũ", "Mã mới (TV_)", "Họ và tên", "Thời gian đổi"]);
  const now = new Date().toISOString(), out = rows.map(x => x.concat([now]));
  lg.getRange(lg.getLastRow() + 1, 1, out.length, 4).setNumberFormat("@").setValues(out);
  ensureStats_(cols);
  return { ok: true, changed: rows.length, message: "Đã chuẩn hóa " + rows.length + " mã thành viên sang dạng TV_00000." };
}


/* ===================== Góp ý (ai cũng gửi được) – ảnh lưu Google Drive ===================== */
// Lần đầu dùng: mở trình soạn thảo Apps Script, chọn hàm capQuyenDrive rồi bấm Chạy để cấp quyền Google Drive,
// sau đó Triển khai > Quản lý bản triển khai > Sửa > Phiên bản mới.
// Ảnh được lưu trong thư mục FEEDBACK_FOLDER_NAME ở Drive của chủ ứng dụng (hoặc thư mục có ID ghi ở Script Property "FEEDBACK_FOLDER_ID").
const SHEET_FEEDBACK = "Góp ý";
const FEEDBACK_FOLDER_NAME = "Gia phả – Góp ý hình ảnh";
const FEEDBACK_SHARE_LINK = true;   // true: ảnh xem được bằng đường liên kết (để hiện ảnh trong ứng dụng / làm ảnh bìa bài viết)
const FB_HEAD = ["Mã", "Thời gian gửi", "Loại", "Người gửi", "Liên hệ", "Tiêu đề", "Nội dung", "Số ảnh", "Hình ảnh & chú thích", "Trạng thái", "Ảnh (JSON)", "Thư mục ảnh"];
const FB_KINDS_ = ["Góp ý chung", "Gửi bài viết", "Gửi hình ảnh"];
const FB_MAX_IMG = 10, FB_MAX_BYTES = 6 * 1024 * 1024;

function capQuyenDrive() { const f = feedbackFolder_(); Logger.log("Thư mục ảnh góp ý: " + f.getUrl()); return f.getUrl(); }

function feedbackFolder_() {
  const props = PropertiesService.getScriptProperties(), id = props.getProperty("FEEDBACK_FOLDER_ID");
  if (id) { try { return DriveApp.getFolderById(id); } catch (e) {} }
  const it = DriveApp.getFoldersByName(FEEDBACK_FOLDER_NAME);
  const f = it.hasNext() ? it.next() : DriveApp.createFolder(FEEDBACK_FOLDER_NAME);
  props.setProperty("FEEDBACK_FOLDER_ID", f.getId());
  return f;
}
function feedbackSheet_() {
  const sh = sheetByName_(SHEET_FEEDBACK, true, FB_HEAD);
  if (String(sh.getRange(1, FB_HEAD.length).getValue()) !== FB_HEAD[FB_HEAD.length - 1]) sh.getRange(1, 1, 1, FB_HEAD.length).setValues([FB_HEAD]).setFontWeight("bold");
  return sh;
}
function feedbackRow_(sh, id) {
  if (sh.getLastRow() < 2) return 0;
  const ids = sh.getRange(2, 1, sh.getLastRow() - 1, 1).getValues();
  for (let i = ids.length - 1; i >= 0; i--) if (String(ids[i][0]) === String(id)) return i + 2;
  return 0;
}

// Bước 1: gửi nội dung, nhận mã + vé tải ảnh (vé hết hạn sau 30 phút)
function api_submitFeedback(fb) {
  fb = fb || {};
  const by = clip_(fb.by, 80).trim(); if (!by) throw new Error("Cần nhập họ tên người gửi.");
  const kind = FB_KINDS_.indexOf(String(fb.kind)) >= 0 ? String(fb.kind) : FB_KINDS_[0];
  const title = clip_(fb.title, 200).trim(), body = clip_(fb.body, kind === "Gửi bài viết" ? CHUNK : 5000).trim();
  const images = Math.max(0, Math.min(FB_MAX_IMG, parseInt(fb.images, 10) || 0));
  if (kind === "Gửi bài viết" && (!title || !body)) throw new Error("Bài viết cần có tiêu đề và nội dung.");
  if (kind === "Góp ý chung" && !body) throw new Error("Vui lòng nhập nội dung góp ý.");
  if (kind === "Gửi hình ảnh" && !images) throw new Error("Hãy chọn ít nhất một ảnh.");
  if (kind === "Gửi hình ảnh" && images > 1 && !title) throw new Error("Gửi nhiều ảnh (album) cần có tên album.");
  const cache = CacheService.getScriptCache(), n = Number(cache.get("fb_n") || 0);
  if (n >= 40) throw new Error("Đang có quá nhiều góp ý gửi lên, vui lòng thử lại sau ít phút.");
  return locked_(() => {
    const sh = feedbackSheet_();
    const id = "g-" + Utilities.getUuid().slice(0, 8), token = Utilities.getUuid();
    const row = [id, new Date().toISOString(), kind, by, clip_(fb.contact, 120), title, body, String(images), "", "Mới", "[]", ""];
    sh.getRange(sh.getLastRow() + 1, 1, 1, row.length).setNumberFormat("@").setValues([row]);
    cache.put("fb_n", String(n + 1), 600);
    if (images) cache.put("fbt_" + id, JSON.stringify({ token, left: images }), 1800);
    return { ok: true, id, token };
  });
}

// Bước 2: tải từng ảnh (kèm chú thích bắt buộc) lên Google Drive
function api_feedbackImage(id, token, img) {
  const cache = CacheService.getScriptCache(), key = "fbt_" + String(id || "");
  let t = null; try { t = JSON.parse(cache.get(key) || "null"); } catch (e) {}
  if (!t || t.token !== String(token || "") || !(t.left > 0)) throw new Error("Phiên gửi ảnh đã hết hạn, vui lòng gửi lại góp ý.");
  img = img || {};
  const caption = clip_(img.caption, 500).trim();   // gửi 1 ảnh: bắt buộc tiêu đề; gửi album (nhiều ảnh, có tên album): tiêu đề từng ảnh không bắt buộc
  const m = String(img.data || "").match(/^data:(image\/(?:jpeg|png|gif|webp));base64,([A-Za-z0-9+/=]+)$/);
  if (!m) throw new Error("Tệp ảnh không hợp lệ.");
  const bytes = Utilities.base64Decode(m[2]);
  if (bytes.length > FB_MAX_BYTES) throw new Error("Ảnh quá lớn (tối đa 6 MB).");
  const idx = Math.max(1, parseInt(img.idx, 10) || 1), ext = { "image/jpeg": "jpg", "image/png": "png", "image/gif": "gif", "image/webp": "webp" }[m[1]];
  const base = clip_(String(img.name || "anh").replace(/\.[^.]+$/, "").replace(/[\\/:*?"<>|#%]+/g, "_"), 60) || "anh";
  return locked_(() => {
    const sh = feedbackSheet_(), r = feedbackRow_(sh, id); if (!r) throw new Error("Không tìm thấy góp ý.");
    const row = sh.getRange(r, 1, 1, FB_HEAD.length).getValues()[0];
    const isAlbum = String(row[2]) === "Gửi hình ảnh" && Number(row[7]) > 1 && String(row[5] || "").trim();
    if (!caption && !isAlbum) throw new Error("Ảnh cần có tiêu đề.");
    const root = feedbackFolder_();
    // mỗi góp ý một thư mục con: "<ngày> <mã> – <người gửi>"
    let folderUrl = String(row[11] || ""), folder = null;
    const fm = folderUrl.match(/folders\/([\w-]+)/);
    if (fm) { try { folder = DriveApp.getFolderById(fm[1]); } catch (e) {} }
    if (!folder) {
      folder = root.createFolder(Utilities.formatDate(new Date(), ss_().getSpreadsheetTimeZone(), "yyyy-MM-dd") + " " + id + " – " + clip_(row[3], 40));
      folderUrl = folder.getUrl();
    }
    const blob = Utilities.newBlob(bytes, m[1], String(idx).padStart(2, "0") + "_" + base + "." + ext);
    const file = folder.createFile(blob);
    file.setDescription((caption || String(row[5] || "")) + "\n— Người gửi: " + row[3] + (row[5] ? "\n— " + row[5] : "") + "\n— Mã góp ý: " + id);
    if (FEEDBACK_SHARE_LINK) { try { file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); } catch (e) {} }
    let list = []; try { list = JSON.parse(row[10] || "[]"); } catch (e) {}
      const desc = clip_(img.desc, 1000).trim();
      list.push({ url: file.getUrl(), caption, desc, name: file.getName(), fileId: file.getId() });
    const text = list.map((p, i) => (i + 1) + ". " + (p.caption || "(ảnh trong album)") + "\n   " + p.url).join("\n");
    sh.getRange(r, 9).setNumberFormat("@").setValue(text.slice(0, CHUNK));
    sh.getRange(r, 11, 1, 2).setNumberFormat("@").setValues([[JSON.stringify(list).slice(0, CHUNK), folderUrl]]);
    t.left--; if (t.left > 0) cache.put(key, JSON.stringify(t), 1800); else cache.remove(key);
    return { ok: true, url: file.getUrl() };
  });
}

function api_listFeedback(pin) {
  checkAdmin_(pin);
  const sh = sheetByName_(SHEET_FEEDBACK, false);
  if (!sh || sh.getLastRow() < 2) return { items: [] };
  const items = sh.getRange(2, 1, sh.getLastRow() - 1, FB_HEAD.length).getValues().filter(r => String(r[0]).trim()).map(r => {
    let photos = []; try { photos = JSON.parse(r[10] || "[]"); } catch (e) {}
    return { id: String(r[0]), at: dateStr_(r[1], "yyyy-MM-dd'T'HH:mm:ss'Z'"), kind: String(r[2]), by: String(r[3]), contact: String(r[4]), title: String(r[5]),
      body: String(r[6]), images: Number(r[7]) || 0, status: String(r[9] || "Mới"), photos, folder: String(r[11] || "") };
  });
  items.sort((a, b) => (a.at < b.at ? 1 : -1));
  return { items: items.slice(0, 200) };
}
function api_setFeedbackStatus(id, status, pin) {
  checkAdmin_(pin);
  return locked_(() => {
    const sh = sheetByName_(SHEET_FEEDBACK, false), r = sh ? feedbackRow_(sh, id) : 0;
    if (!r) throw new Error("Không tìm thấy góp ý.");
    sh.getRange(r, 10).setValue(String(status) === "Đã xem" ? "Đã xem" : "Mới");
    return { ok: true };
  });
}


/* ===================== Thư viện ảnh – admin thêm/sửa/xóa; ảnh người dùng gửi (Góp ý loại "Gửi hình ảnh") được admin duyệt vào đây ===================== */
// Sheet "Thư viện ảnh" (tự tạo). Ảnh admin tải lên lưu trong thư mục con GALLERY_FOLDER_NAME, nằm trong thư mục ảnh góp ý trên Google Drive.
// Cần chạy capQuyenDrive một lần (xem phần Góp ý) để cấp quyền Google Drive.
const SHEET_GALLERY = "Thư viện ảnh";
const GALLERY_FOLDER_NAME = "Thư viện ảnh";
const GAL_HEAD = ["Mã", "Tiêu đề", "Mô tả", "Ảnh (link)", "Album / sự kiện", "Người gửi / nguồn", "Ngày", "Thứ tự", "Trạng thái", "Cập nhật", "Mã góp ý", "Tệp Drive (ID)", "Ảnh nguồn (ID)"];
const GAL_KEYS = ["id", "title", "desc", "url", "album", "by", "date", "order", "status", "updatedAt", "fbId", "fileId", "srcId"];
const FB_DONE = "Đã duyệt";

function readGallery_() {
  const sh = sheetByName_(SHEET_GALLERY, false);
  if (!sh || sh.getLastRow() < 2) return [];
  return sh.getRange(2, 1, sh.getLastRow() - 1, GAL_HEAD.length).getValues().filter(r => String(r[0]).trim()).map(rowToGallery_);
}

/* ----- Ảnh hiển thị trong ứng dụng được tải THẲNG từ link Google Drive (thư mục ảnh phải chia sẻ "Bất kỳ ai có đường liên kết") ----- */
// lh3.googleusercontent.com hiển thị được trên điện thoại (không cần cookie Google); drive.google.com/thumbnail bị trình duyệt điện thoại chặn
const driveThumb_ = (fid, w) => "https://lh3.googleusercontent.com/d/" + fid + "=w" + (w || 1400);
function gallerySheet_() {
  const sh = sheetByName_(SHEET_GALLERY, true, GAL_HEAD);
  if (String(sh.getRange(1, GAL_HEAD.length).getValue()) !== GAL_HEAD[GAL_HEAD.length - 1]) sh.getRange(1, 1, 1, GAL_HEAD.length).setValues([GAL_HEAD]).setFontWeight("bold");
  return sh;
}
function galleryFolder_() {
  const root = feedbackFolder_(), it = root.getFoldersByName(GALLERY_FOLDER_NAME);
  return it.hasNext() ? it.next() : root.createFolder(GALLERY_FOLDER_NAME);
}
function galleryRow_(sh, id) {
  if (sh.getLastRow() < 2) return 0;
  const ids = sh.getRange(2, 1, sh.getLastRow() - 1, 1).getValues();
  for (let i = ids.length - 1; i >= 0; i--) if (String(ids[i][0]) === String(id)) return i + 2;
  return 0;
}
const driveId_ = u => { const m = String(u || "").match(/(?:\/d\/|[?&]id=)([\w-]{20,})/); return m ? m[1] : ""; };
function shareFile_(fileId) {   // ảnh trong thư viện phải xem được bằng đường liên kết thì mới hiện trong ứng dụng
  if (!fileId) return;
  try { DriveApp.getFileById(fileId).setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); } catch (e) {}
}
function galleryItemRow_(it) {
  return [clip_(it.id, 40), clip_(it.title, 200), clip_(it.desc, 2000), clip_(it.url, 600), clip_(it.album, 120), clip_(it.by, 120), clip_(it.date, 10),
    clip_(it.order, 6), String(it.status) === "Ẩn" ? "Ẩn" : "Hiển thị", new Date().toISOString(), clip_(it.fbId, 40), clip_(it.fileId, 80), clip_(it.srcId, 80)];
}
function rowToGallery_(row) {
  const a = {}; GAL_KEYS.forEach((k, i) => { a[k] = k === "date" ? dateStr_(row[i]) : (row[i] == null ? "" : String(row[i])); });
  if (!a.srcId) a.srcId = a.fileId || driveId_(a.url);   // dòng cũ chưa có cột "Ảnh nguồn"
  return a;
}

// Thêm / sửa một ảnh. img = {data:"data:image/...;base64,...", name} khi tải ảnh mới lên; null khi chỉ sửa thông tin hoặc dùng link ảnh
function api_saveGalleryItem(it, img, pin) {
  checkAdmin_(pin);
  it = it || {};
  if (!String(it.title || "").trim()) throw new Error("Ảnh cần có tiêu đề.");
  let upload = null;
  if (img && img.data) {   // tải lên Drive trước, ngoài khóa, cho nhanh
    const m = String(img.data).match(/^data:(image\/(?:jpeg|png|gif|webp));base64,([A-Za-z0-9+/=]+)$/);
    if (!m) throw new Error("Tệp ảnh không hợp lệ.");
    const bytes = Utilities.base64Decode(m[2]);
    if (bytes.length > FB_MAX_BYTES) throw new Error("Ảnh quá lớn (tối đa 6 MB).");
    const ext = { "image/jpeg": "jpg", "image/png": "png", "image/gif": "gif", "image/webp": "webp" }[m[1]];
    const base = clip_(String(it.title || img.name || "anh").replace(/[\\/:*?"<>|#%]+/g, "_"), 60) || "anh";
    const file = galleryFolder_().createFile(Utilities.newBlob(bytes, m[1], Utilities.formatDate(new Date(), ss_().getSpreadsheetTimeZone(), "yyyyMMdd-HHmmss") + "_" + base + "." + ext));
    file.setDescription(String(it.title) + (it.desc ? "\n" + clip_(it.desc, 800) : "") + (it.album ? "\n— Album: " + clip_(it.album, 120) : ""));
    shareFile_(file.getId());
    upload = { url: file.getUrl(), fileId: file.getId() };
  }
  return locked_(() => {
    const sh = gallerySheet_();
    const id = clip_(it.id, 40) || ("h-" + Utilities.getUuid().slice(0, 8));
    const r0 = galleryRow_(sh, id), old = r0 ? rowToGallery_(sh.getRange(r0, 1, 1, GAL_HEAD.length).getValues()[0]) : null;
    const item = Object.assign({}, old || {}, it, { id });
    if (upload) { item.url = upload.url; item.fileId = upload.fileId; item.srcId = upload.fileId; }
    else if (old && String(item.url || "") === String(old.url || "")) { item.fileId = old.fileId; item.srcId = old.srcId; }
    else { item.fileId = ""; item.srcId = driveId_(item.url); }   // link mới (hoặc đổi sang link khác): tệp cũ không còn dùng
    if (!/^https:\/\//i.test(String(item.url || ""))) {
      if (upload) { try { DriveApp.getFileById(upload.fileId).setTrashed(true); } catch (e) {} }
      throw new Error("Hãy chọn ảnh để tải lên hoặc dán link ảnh bắt đầu bằng https.");
    }
    if (!item.date) item.date = Utilities.formatDate(new Date(), ss_().getSpreadsheetTimeZone(), "yyyy-MM-dd");
    const row = galleryItemRow_(item), r = r0 || sh.getLastRow() + 1;
    sh.getRange(r, 1, 1, row.length).setNumberFormat("@").setValues([row]);
    if (old && old.srcId && old.srcId !== row[12]) dropDriveImage_(sh, old);   // ảnh cũ đã được thay: xóa luôn trên Google Drive
    return { ok: true, item: rowToGallery_(row) };
  });
}

// Xóa tệp ảnh trên Google Drive (vào Thùng rác của Drive). Gọi bên trong locked_(), SAU khi đã xóa/sửa dòng thư viện.
// Chỉ xóa ảnh do ứng dụng lưu (admin tải lên hoặc người dùng gửi rồi được duyệt); ảnh dán link từ nơi khác không bị đụng tới.
// Bỏ qua nếu còn ảnh khác trong thư viện dùng chung tệp đó.
function dropDriveImage_(sh, g) {
  const fid = String(g.srcId || ""); if (!fid || !(g.fileId || g.fbId)) return false;
  if (sh.getLastRow() > 1 && sh.getRange(2, 1, sh.getLastRow() - 1, GAL_HEAD.length).getValues().some(r => String(r[0]).trim() && rowToGallery_(r).srcId === fid)) return false;
  let ok = false;
  try { DriveApp.getFileById(fid).setTrashed(true); ok = true; } catch (e) {}
  return ok;
}

function api_deleteGalleryItem(id, pin) {
  checkAdmin_(pin);
  return locked_(() => {
    const sh = sheetByName_(SHEET_GALLERY, false), r = sh ? galleryRow_(sh, id) : 0;
    if (!r) return { ok: true };
    const old = rowToGallery_(sh.getRange(r, 1, 1, GAL_HEAD.length).getValues()[0]);
    sh.deleteRow(r);
    return { ok: true, driveDeleted: dropDriveImage_(sh, old) };
  });
}

// Thư viện ảnh theo quyền: người thường không thấy ảnh đang ẩn; ảnh trên Drive chỉ nhận link ẢNH HIỂN THỊ (thumbnail), không nhận link mở tệp gốc
function galleryFor_(adm) {
  const all = readGallery_();
  if (adm) return all;
  return all.filter(g => g.status !== "Ẩn").map(g => ({ id: g.id, title: g.title, desc: g.desc, album: g.album, by: g.by, date: g.date, order: g.order, status: g.status, updatedAt: g.updatedAt,
    url: g.srcId ? driveThumb_(g.srcId) : g.url }));
}
function api_galleryList(pin) { return { gallery: galleryFor_(isAdmin_(pin)) }; }

/* ----- Ảnh dự phòng: khi điện thoại không tải được ảnh thẳng từ Google Drive, máy chủ đọc ảnh rồi gửi về dạng data URL.
   Chỉ phục vụ ảnh ĐÃ chia sẻ "Bất kỳ ai có đường liên kết" (vốn đã xem công khai được); lưu đệm 6 giờ. ----- */
const IMG_PROXY_MAX = 5 * 1024 * 1024, IMG_CACHE_MAX = 900 * 1024, IMG_PART = 95000;
function api_driveImage(fid, w) {
  fid = String(fid || "").trim();
  if (!/^[\w-]{20,}$/.test(fid)) throw new Error("Mã ảnh không hợp lệ.");
  const cache = CacheService.getScriptCache(), key = "img_" + fid;
  const hit = imgCacheGet_(cache, key); if (hit) return hit;
  let file; try { file = DriveApp.getFileById(fid); } catch (e) { throw new Error("Không tìm thấy ảnh."); }
  if (file.isTrashed()) throw new Error("Ảnh đã bị xóa.");
  const acc = file.getSharingAccess();
  if (acc !== DriveApp.Access.ANYONE_WITH_LINK && acc !== DriveApp.Access.ANYONE) throw new Error("Ảnh chưa được chia sẻ công khai.");
  if (!/^image\//.test(String(file.getMimeType()))) throw new Error("Tệp không phải ảnh.");
  let blob = file.getSize() <= IMG_PROXY_MAX ? file.getBlob() : null;
  if (!blob) { try { blob = file.getThumbnail(); } catch (e) {} }
  if (!blob) throw new Error("Ảnh quá lớn.");
  const url = "data:" + (blob.getContentType() || "image/jpeg") + ";base64," + Utilities.base64Encode(blob.getBytes());
  imgCachePut_(cache, key, url);
  return url;
}
function imgCacheGet_(cache, key) {
  const n = parseInt(cache.get(key + "_n"), 10); if (!(n > 0)) return "";
  const keys = []; for (let i = 0; i < n; i++) keys.push(key + "_" + i);
  const got = cache.getAll(keys), parts = keys.map(k => got[k]);
  return parts.every(p => p != null) ? parts.join("") : "";
}
function imgCachePut_(cache, key, s) {
  if (s.length > IMG_CACHE_MAX) return;
  const o = {}; let n = 0;
  for (let i = 0; i < s.length; i += IMG_PART) o[key + "_" + (n++)] = s.slice(i, i + IMG_PART);
  try { cache.putAll(o, 21600); cache.put(key + "_n", String(n), 21600); } catch (e) {}
}

// Duyệt ảnh người dùng gửi: decisions = [{i: thứ tự ảnh (từ 0), ok: true/false, title, desc, album}]
// Ảnh được duyệt được THÊM VÀO THƯ VIỆN ẢNH; khi mọi ảnh của góp ý đã xử lý, góp ý chuyển sang "Đã duyệt".
function api_reviewFeedbackPhotos(id, decisions, pin) {
  checkAdmin_(pin);
  if (!Array.isArray(decisions) || !decisions.length) throw new Error("Chưa chọn ảnh nào.");
  return locked_(() => {
    const fs = sheetByName_(SHEET_FEEDBACK, false), r = fs ? feedbackRow_(fs, id) : 0;
    if (!r) throw new Error("Không tìm thấy góp ý.");
    const row = fs.getRange(r, 1, 1, FB_HEAD.length).getValues()[0];
    let photos = []; try { photos = JSON.parse(row[10] || "[]"); } catch (e) {}
    const gs = gallerySheet_(), added = [], today = Utilities.formatDate(new Date(), ss_().getSpreadsheetTimeZone(), "yyyy-MM-dd");
    decisions.forEach(d => {
      const i = parseInt(d && d.i, 10), p = photos[i];
      if (!p || p.st) return;
      if (!d.ok) { p.st = "no"; return; }
      shareFile_(p.fileId || driveId_(p.url));
      const album = d.album != null ? clip_(d.album, 120).trim() : String(row[5] || "").trim();
      const item = { id: "h-" + Utilities.getUuid().slice(0, 8), title: clip_(d.title, 200).trim() || p.caption || album || "Ảnh tư liệu", desc: d.desc != null ? d.desc : (p.desc || ""),
        url: p.url, album, by: String(row[3] || ""), date: today, order: "", status: "Hiển thị", fbId: String(row[0]), fileId: "", srcId: p.fileId || driveId_(p.url) };
      const out = galleryItemRow_(item);
      gs.getRange(gs.getLastRow() + 1, 1, 1, out.length).setNumberFormat("@").setValues([out]);
      p.st = "ok"; p.gid = out[0]; added.push(rowToGallery_(out));
    });
    const all = photos.length > 0 && photos.every(p => p.st);
    fs.getRange(r, 11).setNumberFormat("@").setValue(JSON.stringify(photos).slice(0, CHUNK));
    if (all) fs.getRange(r, 10).setValue(FB_DONE);
    return { ok: true, added, photos, status: all ? FB_DONE : String(row[9] || "Mới") };
  });
}
