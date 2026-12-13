import { cp, rm, readdir, readFile, writeFile, mkdir } from "node:fs/promises";
import { createHash } from "node:crypto";
import { join } from "node:path";
const raw = process.env.PAGES_BASE_PATH || "/lichviet-giale/";
if (!/^\/?[a-zA-Z0-9_./-]*$/.test(raw) || raw.includes(".."))
  throw Error("PAGES_BASE_PATH must be a URL path, e.g. /lichviet-giale/");
const base =
  "/" +
  raw.split("/").filter(Boolean).join("/") +
  (raw.split("/").filter(Boolean).length ? "/" : "");
let cloud = process.env.CLOUD_APP_URL || "";
if (cloud) {
  const u = new URL(cloud);
  if (
    u.protocol !== "https:" ||
    u.username ||
    u.password ||
    u.search ||
    u.hash ||
    u.pathname !== "/"
  )
    throw Error(
      "CLOUD_APP_URL must be an HTTPS origin without credentials, query or path.",
    );
  cloud = u.origin;
}
const out = process.env.PAGES_OUTPUT_DIR || "dist-pages";
if (!/^dist-pages(?:-[a-z0-9-]+)?$/.test(out))
  throw Error("Invalid Pages output directory");
await rm(out, { recursive: true, force: true });
await cp("public", out, { recursive: true });
async function files(dir) {
  const result = [];
  for (const item of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, item.name);
    result.push(...(item.isDirectory() ? await files(path) : [path]));
  }
  return result.sort();
}
const rootFiles = (await readdir("public", { withFileTypes: true }))
  .filter((x) => x.isFile())
  .map((x) => x.name);
const assetPattern = new RegExp(
  "([\"'`(])(/(?:assets/|data/|" +
    rootFiles.map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|") +
    "))",
  "g",
);
for (const path of await files(out)) {
  if (
    !/\.(js|css|json|html)$/.test(path) ||
    path.endsWith("/sw.js") ||
    path.endsWith("/local-runtime.js")
  )
    continue;
  let s = await readFile(path, "utf8");
  s = s.replace(assetPattern, (_, quote, url) => quote + base + url.slice(1));
  if (path.endsWith(".js")) {
    s = s.replace(
      'Zr=function(n){return"/"+n}',
      "Zr=function(n){return" + JSON.stringify(base) + "+n}",
    );
    s = s.replaceAll("window.location.pathname", "window.lvPathname()");
    // OAuth navigation becomes an explanatory static page. No credentials or third-party cookies on Pages.
    s = s.replace(
      /\$\{\w+\}\/((?:google|zalo))-oauth\/start/g,
      (_, provider) => '${window.lvOAuthStart("' + provider + '")}',
    );
    s = s.replaceAll(
      "${window.location.origin}/s/",
      "${window.location.origin}" + base + "s/",
    );
  }
  if (path.endsWith(".css")) s = s.replace(/url\(\/(?!\/)/g, "url(" + base);
  await writeFile(path, s);
}
let html = await readFile(join(out, "index.html"), "utf8");
html = html
  .replace(/<link rel="(?:canonical|alternate)"[^>]*>/g, "")
  .replace(/<meta property="og:url"[^>]*>/g, "")
  .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, "");
html = html.replace(
  /<script src="[^"]*local-runtime\.js"><\/script>/,
  '<script src="' +
    base +
    'pages-config.js"></script>\n    <script src="' +
    base +
    'pages-runtime.js"></script>',
);
html = html.replace(/href="\/(?!\/)(?!assets\/)([^"?#]*)"/g, (match, path) =>
  path.startsWith(base.slice(1)) && base !== "/"
    ? match
    : 'href="' + base + path + '"',
);
// The resource rewrite already prefixed icons and CSS; avoid prefixing twice.
await writeFile(join(out, "index.html"), html);
await writeFile(join(out, "404.html"), html);
await writeFile(
  join(out, "pages-config.js"),
  "window.LV_PAGES=" + JSON.stringify({ base, cloudAppUrl: cloud }) + ";\n",
);
await cp("scripts/pages-runtime.js", join(out, "pages-runtime.js"));
await rm(join(out, "local-runtime.js"), { force: true });
const manifest = JSON.parse(await readFile(join(out, "manifest.json"), "utf8"));
Object.assign(manifest, {
  id: base,
  start_url: base,
  scope: base,
  prefer_related_applications: false,
});
delete manifest.related_applications;
await writeFile(join(out, "manifest.json"), JSON.stringify(manifest, null, 2));
const original = await readFile("public/index.html", "utf8");
const routes = new Set(
  [...original.matchAll(/href="(\/[a-z][^"?#.]*)"/g)].map((m) => m[1]),
);
for (const file of (await files("public/assets")).filter((p) =>
  p.endsWith(".js"),
)) {
  const s = await readFile(file, "utf8");
  for (const match of s.matchAll(/case"(\/[a-z][a-z0-9/-]*)":/g))
    routes.add(match[1]);
}
for (const route of routes) {
  if (route.includes("..")) continue;
  const dir = join(out, route);
  await mkdir(dir, { recursive: true });
  await writeFile(join(dir, "index.html"), html);
}
const cloudPage = `<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Lưu dữ liệu — Lịch Việt</title><script src="${base}pages-config.js"></script><style>body{font:16px/1.7 system-ui;background:#fff8e8;color:#632b20;max-width:560px;margin:12vh auto;padding:24px}a{color:#8b1e1e}button,a.action{display:block;margin:16px 0;padding:12px;border-radius:8px;background:#8b1e1e;color:white;text-decoration:none}h1{font-size:26px}</style><h1>Lưu dữ liệu</h1><p>Mục Gia Tiên mới kết nối Google Sheets và Google Drive qua Google Apps Script của dòng họ. Dữ liệu dùng chung chỉ được tải và lưu khi kết nối thành công.</p><p>Dữ liệu Sổ Giỗ và Gia Phả của phiên bản cũ vẫn được giữ trên thiết bị. Vào Gia Tiên và chọn “Sao lưu dữ liệu cũ” để tải bản dự phòng; dữ liệu này chưa tự chuyển sang Google Sheets.</p><div id="cloud"></div><a href="${base}so-gio-gia-tien/">Quay lại Gia Tiên</a><script>if(window.LV_PAGES.cloudAppUrl){const a=document.createElement('a');a.className='action';a.textContent='Mở bản ứng dụng có máy chủ';a.href=window.LV_PAGES.cloudAppUrl+'/so-gio-gia-tien';a.rel='noopener noreferrer';document.getElementById('cloud').append(a);}</script></html>`;
await writeFile(join(out, "cloud.html"), cloudPage);
await writeFile(join(out, ".nojekyll"), "");
// Cache only this repository; never remove another Pages app's caches on the same origin.
const list = (await files(out)).filter((p) => !p.endsWith("/sw.js"));
const hash = createHash("sha256");
for (const file of list) {
  hash.update(file);
  hash.update(await readFile(file));
}
const prefix =
  "lichviet-pages-" +
  createHash("sha256").update(base).digest("hex").slice(0, 10) +
  "-";
const cache = prefix + hash.digest("hex").slice(0, 16);
const assets = [
  base,
  ...list
    .filter((p) => !p.endsWith("404.html") && !p.endsWith(".nojekyll"))
    .map((p) => base + p.slice(out.length + 1)),
];
await writeFile(
  join(out, "sw.js"),
  `const CACHE=${JSON.stringify(cache)},PREFIX=${JSON.stringify(prefix)},BASE=${JSON.stringify(base)},ASSETS=${JSON.stringify(assets)};
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||!u.pathname.startsWith(BASE))return;e.respondWith(fetch(e.request).catch(async()=>await caches.match(e.request,{ignoreSearch:true})||(e.request.mode==='navigate'?caches.match(BASE):Response.error())));});`,
);
console.log(
  "GitHub Pages build: " +
    out +
    " (base " +
    base +
    ", " +
    routes.size +
    " routes)",
);
