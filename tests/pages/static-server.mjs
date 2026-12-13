import http from "node:http";
import { readFile, stat } from "node:fs/promises";
import { resolve, extname } from "node:path";
const mime = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".mp3": "audio/mpeg",
};
http
  .createServer(async (req, res) => {
    const url = new URL(req.url, "http://localhost");
    const project = url.pathname.startsWith("/lichviet-giale/");
    const root = resolve(project ? "dist-pages" : "dist-pages-root");
    const suffix = decodeURIComponent(
      project
        ? url.pathname.slice("/lichviet-giale/".length)
        : url.pathname.slice(1),
    );
    let path = resolve(root, suffix);
    if (path !== root && !path.startsWith(root + "/")) {
      res.writeHead(403);
      return res.end();
    }
    try {
      if ((await stat(path)).isDirectory()) {
        if (!url.pathname.endsWith("/")) {
          res.writeHead(301, { Location: url.pathname + "/" + url.search });
          return res.end();
        }
        path += "/index.html";
      }
      const data = await readFile(path);
      res.writeHead(200, {
        "Content-Type": mime[extname(path)] || "application/octet-stream",
      });
      res.end(data);
    } catch {
      res.writeHead(404, { "Content-Type": "text/html; charset=utf-8" });
      res.end(await readFile(root + "/404.html"));
    }
  })
  .listen(4180, "127.0.0.1", () =>
    console.log("Static-only Pages test server on :4180"),
  );
