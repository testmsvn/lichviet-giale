import { randomBytes, createHash, createHmac } from "node:crypto";
import { createRemoteJWKSet, jwtVerify } from "jose";
import { ApiError } from "./merge.mjs";
export const random = () => randomBytes(32).toString("base64url");
export const hash = (value) =>
  createHash("sha256").update(String(value)).digest("hex");
const cookies = (req) =>
  Object.fromEntries(
    (req.headers.cookie || "").split(";").map((x) => x.trim().split("=")),
  );
export function authentication(app, store, config) {
  const secure = config.origin.startsWith("https:");
  const cookie = (res, name, value, age) =>
    res.cookie(name, value, {
      httpOnly: true,
      secure,
      sameSite: "lax",
      path: "/",
      maxAge: age,
    });
  const now = () => Date.now();
  const capability = (type, id) =>
    createHmac("sha256", config.secret)
      .update(`${type}:${id}`)
      .digest("base64url");
  const session = (req) => {
    const token = cookies(req).lv_session;
    const s = token && store.get("sessions", hash(token));
    return s && s.expires > now() ? s : null;
  };
  const setSession = (res, userId) => {
    const token = random();
    store.put("sessions", hash(token), {
      userId,
      expires: now() + 30 * 86400000,
    });
    cookie(res, "lv_session", token, 30 * 86400000);
    return hash(token);
  };
  const identity = (provider, profile) =>
    store.transaction(() => {
      const key = provider + ":" + profile.sub;
      let entry = store.get("identities", key);
      if (!entry) entry = { userId: random() };
      store.put("identities", key, { ...entry, provider, profile });
      store.put("users", entry.userId, {
        name: profile.name,
        createdAt:
          store.get("users", entry.userId)?.createdAt ||
          new Date().toISOString(),
      });
      return entry.userId;
    });
  const requireUser = (req) => {
    const s = session(req);
    if (!s) throw new ApiError(401, "Vui lòng đăng nhập Google hoặc Zalo.");
    return s.userId;
  };
  const profileFor = (user, provider) =>
    store
      .all("identities")
      .find((i) => i.userId === user && i.provider === provider)?.profile;
  const proofUser = (req, proof) => {
    const s = session(req);
    const p = store.get("proofs", hash(proof || ""));
    if (!s || !p || p.userId !== s.userId || p.expires < now())
      throw new ApiError(
        401,
        "Phiên xác thực đã hết hạn. Vui lòng đăng nhập lại.",
      );
    return s.userId;
  };
  app.get("/api/auth/session", (req, res) => {
    const s = session(req);
    res.json({
      ok: true,
      authenticated: !!s,
      user: s
        ? {
            id: s.userId,
            google: profileFor(s.userId, "google"),
            zalo: profileFor(s.userId, "zalo"),
          }
        : null,
      providers: Object.fromEntries(
        Object.entries(config.providers).map(([k, v]) => [
          k,
          !!(v.clientId && v.clientSecret),
        ]),
      ),
    });
  });
  app.post("/api/auth/logout", (req, res) => {
    const token = cookies(req).lv_session;
    if (token) store.remove("sessions", hash(token));
    res.clearCookie("lv_session", { path: "/", secure, sameSite: "lax" });
    res.json({ ok: true });
  });
  for (const provider of ["google", "zalo"]) {
    const settings = config.providers[provider];
    let jwks;
    app.get(`/api/${provider}-oauth/start`, (req, res) => {
      if (!settings.clientId || !settings.clientSecret)
        throw new ApiError(
          503,
          `Chưa cấu hình ứng dụng ${provider === "google" ? "Google" : "Zalo"}. Quản trị viên cần điền biến môi trường và đăng ký callback ${config.origin}/api/${provider}-oauth/callback.`,
        );
      const state = random(),
        binding = random(),
        verifier = random(),
        nonce = random();
      // Legacy poll IDs are accepted only with a browser-bound initiation cookie.
      const poll = String(req.query.session || "");
      if (poll && !/^[a-zA-Z0-9_-]{12,128}$/.test(poll))
        throw new ApiError(400, "Mã phiên không hợp lệ.");
      store.put("oauth", hash(state), {
        provider,
        binding: hash(binding),
        verifier,
        nonce,
        poll,
        expires: now() + 600000,
      });
      cookie(res, "lv_oauth", binding, 600000);
      if (poll) {
        store.put("polls", hash(poll), {
          binding: hash(binding),
          provider,
          expires: now() + 600000,
        });
        cookie(res, "lv_poll", binding, 600000);
      }
      const url = new URL(settings.authorize);
      url.searchParams.set(
        provider === "zalo" ? "app_id" : "client_id",
        settings.clientId,
      );
      url.searchParams.set(
        "redirect_uri",
        `${config.origin}/api/${provider}-oauth/callback`,
      );
      url.searchParams.set("state", state);
      url.searchParams.set(
        "code_challenge",
        createHash("sha256").update(verifier).digest("base64url"),
      );
      url.searchParams.set("code_challenge_method", "S256");
      if (provider === "google") {
        url.searchParams.set("response_type", "code");
        url.searchParams.set("scope", "openid email profile");
        url.searchParams.set("nonce", nonce);
        url.searchParams.set("prompt", "select_account");
      }
      res.redirect(url.href);
    });
    app.get(`/api/${provider}-oauth/callback`, async (req, res) => {
      const state = store.get("oauth", hash(req.query.state || ""));
      if (
        !state ||
        state.provider !== provider ||
        state.expires < now() ||
        state.binding !== hash(cookies(req).lv_oauth || "")
      )
        throw new ApiError(400, "Phiên OAuth không hợp lệ hoặc đã hết hạn.");
      store.remove("oauth", hash(req.query.state));
      if (req.query.error || typeof req.query.code !== "string")
        return res.redirect(`/so-gio-gia-tien?${provider}_error=access_denied`);
      const form = new URLSearchParams({
        code: req.query.code,
        grant_type: "authorization_code",
        code_verifier: state.verifier,
        redirect_uri: `${config.origin}/api/${provider}-oauth/callback`,
      });
      if (provider === "google") {
        form.set("client_id", settings.clientId);
        form.set("client_secret", settings.clientSecret);
      } else form.set("app_id", settings.clientId);
      const response = await fetch(settings.token, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          ...(provider === "zalo" ? { secret_key: settings.clientSecret } : {}),
        },
        body: form,
        signal: AbortSignal.timeout(15000),
      });
      const tokens = await response.json();
      if (!response.ok || !tokens.access_token)
        throw new ApiError(
          502,
          "Nhà cung cấp không cấp quyền đăng nhập. Vui lòng thử lại.",
        );
      let profile;
      if (provider === "google") {
        jwks ||= createRemoteJWKSet(new URL(settings.jwks));
        let payload;
        try {
          ({ payload } = await jwtVerify(tokens.id_token, jwks, {
            issuer: settings.issuer,
            audience: settings.clientId,
            algorithms: ["RS256"],
          }));
        } catch {
          throw new ApiError(401, "Token Google không hợp lệ hoặc đã hết hạn.");
        }
        if (
          payload.nonce !== state.nonce ||
          !payload.sub ||
          payload.email_verified !== true
        )
          throw new ApiError(401, "Không thể xác minh danh tính Google.");
        profile = {
          sub: payload.sub,
          email: payload.email,
          name: payload.name || payload.email,
          avatar: payload.picture || "",
        };
      } else {
        const url = new URL(settings.profile);
        url.searchParams.set("fields", "id,name,picture");
        const r = await fetch(url, {
          headers: { access_token: tokens.access_token },
          signal: AbortSignal.timeout(15000),
        });
        const data = await r.json();
        if (!r.ok || data.error || !data.id)
          throw new ApiError(401, "Không thể xác minh danh tính Zalo.");
        profile = {
          sub: String(data.id),
          name: data.name || "Tài khoản Zalo",
          avatar: data.picture?.data?.url || "",
        };
      }
      const userId = identity(provider, profile);
      setSession(res, userId);
      const proof = random();
      store.put("proofs", hash(proof), { userId, expires: now() + 600000 });
      const result =
        provider === "google"
          ? { googleProof: proof }
          : {
              zaloUid: profile.sub,
              zaloName: profile.name,
              zaloAvatar: profile.avatar,
              zaloRestore: true,
            };
      if (state.poll)
        store.put("polls", hash(state.poll), {
          provider,
          binding: state.binding,
          expires: now() + 600000,
          userId,
          result,
        });
      store.audit(userId, "login", provider);
      const params =
        provider === "google"
          ? new URLSearchParams({ google_proof: proof })
          : new URLSearchParams({
              zalo_uid: profile.sub,
              zalo_name: profile.name,
              zalo_avatar: profile.avatar,
              zalo_restore: "1",
            });
      res.redirect("/so-gio-gia-tien?" + params);
    });
    app.get(`/api/${provider}-oauth/poll`, (req, res) => {
      const poll = store.get("polls", hash(req.query.session || ""));
      if (
        !poll ||
        poll.provider !== provider ||
        poll.expires < now() ||
        poll.binding !== hash(cookies(req).lv_poll || "")
      )
        throw new ApiError(403, "Không có quyền truy cập phiên đăng nhập.");
      if (poll.result) {
        setSession(res, poll.userId);
        res.json({ ok: true, completed: true, ...poll.result });
      } else res.json({ ok: true, completed: false });
    });
  }
  // Browser OAuth is the supported path. Native bridges and cross-browser magic links need a separately registered app.
  app.post("/api/zalo-quick-auth/init", (req, res) =>
    res
      .status(501)
      .json({
        ok: false,
        error: "Dùng luồng OAuth Zalo trên trình duyệt này.",
      }),
  );
  return { session, requireUser, profileFor, proofUser, capability };
}
