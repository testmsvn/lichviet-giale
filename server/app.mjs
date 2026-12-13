import express from "express";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import { openStore } from "./store.mjs";
import { authentication, random, hash } from "./auth.mjs";
import { googleStorage } from "./google-storage.mjs";
import { books } from "./books.mjs";
import { genealogy } from "./genealogy.mjs";
import { ApiError } from "./merge.mjs";
import { join } from "node:path";
export function createApp(config) {
  const app = express(),
    store = openStore(config.database);
  app.disable("x-powered-by");
  if (config.trustProxy) app.set("trust proxy", config.trustProxy);
  app.use(
    helmet({
      contentSecurityPolicy: false,
      crossOriginEmbedderPolicy: false,
      referrerPolicy: { policy: "no-referrer" },
      strictTransportSecurity: config.production ? undefined : false,
    }),
  );
  app.use("/api", (req, res, next) => {
    res.set("Cache-Control", "no-store");
    next();
  });
  app.use(
    "/api",
    rateLimit({
      windowMs: 60000,
      limit: 300,
      standardHeaders: "draft-8",
      legacyHeaders: false,
    }),
  );
  app.use(
    ["/api/google-oauth/start", "/api/zalo-oauth/start"],
    rateLimit({
      windowMs: 60000,
      limit: 20,
      standardHeaders: "draft-8",
      legacyHeaders: false,
    }),
  );
  app.use("/api", (req, res, next) => {
    if (!["GET", "HEAD", "OPTIONS"].includes(req.method)) {
      if (req.headers.origin && req.headers.origin !== config.origin)
        return next(new ApiError(403, "Nguồn yêu cầu không hợp lệ."));
      if (req.headers["sec-fetch-site"] === "cross-site")
        return next(new ApiError(403, "Không chấp nhận yêu cầu khác website."));
      if (!req.is("application/json"))
        return next(
          new ApiError(415, "Yêu cầu cần Content-Type application/json."),
        );
      if (!req.headers.origin && req.headers["x-lv-client"] !== "web")
        return next(new ApiError(403, "Thiếu thông tin nguồn yêu cầu."));
    }
    next();
  });
  app.use(express.json({ limit: "16mb" }));
  app.use((req, res, next) => {
    if (
      req.method === "POST" &&
      (req.body === null ||
        Array.isArray(req.body) ||
        typeof req.body !== "object")
    )
      return next(new ApiError(400, "Nội dung JSON không hợp lệ."));
    next();
  });
  app.get("/api/health", (req, res) =>
    res.json({ ok: true, storage: "sqlite" }),
  );
  const auth = authentication(app, store, config);
  const google = googleStorage(store, config.googleStorage);
  books(app, store, auth, config, google);
  genealogy(app, store, auth, config, google);
  app.post("/api/stats/heartbeat", (req, res) => res.json({ ok: true }));
  app.post("/api/pwa-handoff/save", (req, res) => {
    const user = auth.requireUser(req);
    let token = req.body.token;
    const previous = token && store.get("handoff", hash(token));
    if (previous && previous.user !== user)
      throw new ApiError(403, "Không có quyền ghi bản chuyển thiết bị.");
    if (!previous) token = random();
    store.put("handoff", hash(token), {
      user,
      snapshot: req.body.snapshot,
      expires: Date.now() + 86400000,
    });
    res.json({ ok: true, token });
  });
  app.get("/api/pwa-handoff/get", (req, res) => {
    const user = auth.requireUser(req),
      record = store.get("handoff", hash(req.query.token || ""));
    if (!record || record.user !== user || record.expires < Date.now())
      throw new ApiError(
        404,
        "Bản chuyển thiết bị đã hết hạn hoặc không thuộc tài khoản.",
      );
    res.json({ ok: true, snapshot: record.snapshot });
  });
  app.use("/api", (req, res) =>
    res.status(404).json({ ok: false, error: "API không tồn tại." }),
  );
  app.use(
    express.static(config.staticDir, {
      setHeaders(res, path) {
        if (
          path.endsWith("sw.js") ||
          path.endsWith(".html") ||
          path.endsWith("local-runtime.js")
        )
          res.set("Cache-Control", "no-cache");
      },
    }),
  );
  app.use((req, res, next) => {
    if (req.method === "GET" && !req.path.split("/").pop().includes("."))
      return res.sendFile(join(config.staticDir, "index.html"));
    next();
  });
  app.use((error, req, res, next) => {
    const status = error.status || 500;
    if (status >= 500) console.error("Request failed:", req.path, error.name); // Never log credentials, query strings, body, or OAuth tokens.
    res.status(status).json({
      ok: false,
      error: status === 500 ? "Lỗi máy chủ. Vui lòng thử lại." : error.message,
      ...error.extra,
    });
  });
  const cleanup = setInterval(() => {
    for (const kind of ["sessions", "oauth", "proofs", "polls", "handoff"])
      for (const item of store.all(kind))
        if (item.expires < Date.now()) store.remove(kind, item.id);
  }, 3600000);
  cleanup.unref();
  return {
    app,
    store,
    close() {
      clearInterval(cleanup);
      google.stop();
      store.close();
    },
  };
}
