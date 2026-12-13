import http from "node:http";
import { generateKeyPair, exportJWK, SignJWT } from "jose";
import { createHash, randomUUID } from "node:crypto";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { createApp } from "../../server/app.mjs";
export async function fixture(port = 0, googleStorage = undefined) {
  const { privateKey, publicKey } = await generateKeyPair("RS256");
  const jwk = {
    ...(await exportJWK(publicKey)),
    kid: "test-key",
    alg: "RS256",
    use: "sig",
  };
  const codes = new Map(),
    tokens = new Map();
  let providerOrigin;
  const provider = http.createServer(async (req, res) => {
    const url = new URL(req.url, providerOrigin);
    const send = (data) => {
      res.setHeader("Content-Type", "application/json");
      res.end(JSON.stringify(data));
    };
    if (url.pathname === "/jwks") return send({ keys: [jwk] });
    if (url.pathname === "/authorize") {
      const code = randomUUID();
      codes.set(code, {
        nonce: url.searchParams.get("nonce"),
        sub: url.searchParams.get("test_subject") || "alice",
        challenge: url.searchParams.get("code_challenge"),
      });
      const target = new URL(url.searchParams.get("redirect_uri"));
      target.searchParams.set("code", code);
      target.searchParams.set("state", url.searchParams.get("state"));
      res.writeHead(302, { Location: target.href });
      return res.end();
    }
    if (url.pathname === "/token") {
      let raw = "";
      for await (const chunk of req) raw += chunk;
      const form = new URLSearchParams(raw);
      const data = codes.get(form.get("code"));
      codes.delete(form.get("code"));
      if (
        !data ||
        createHash("sha256")
          .update(form.get("code_verifier") || "")
          .digest("base64url") !== data.challenge
      ) {
        res.statusCode = 400;
        return send({ error: "invalid_grant" });
      }
      const access = randomUUID();
      tokens.set(access, data);
      const jwt = await new SignJWT({
        email: data.sub + "@example.test",
        email_verified: true,
        name: data.sub,
        nonce: data.nonce,
      })
        .setProtectedHeader({ alg: "RS256", kid: "test-key" })
        .setSubject(data.sub)
        .setIssuer(providerOrigin)
        .setAudience(
          data.sub === "invalid-audience" ? "other-client" : "test-client",
        )
        .setIssuedAt()
        .setExpirationTime("5m")
        .sign(privateKey);
      return send({ access_token: access, id_token: jwt });
    }
    if (url.pathname === "/profile") {
      const data = tokens.get(req.headers.access_token);
      if (!data) {
        res.statusCode = 401;
        return send({ error: 1 });
      }
      return send({
        id: data.sub,
        name: data.sub,
        picture: { data: { url: "" } },
      });
    }
    res.statusCode = 404;
    res.end();
  });
  await new Promise((r) => provider.listen(0, "127.0.0.1", r));
  providerOrigin = "http://127.0.0.1:" + provider.address().port;
  const dir = mkdtempSync(join(tmpdir(), "lichviet-test-"));
  const config = {
    origin: "http://127.0.0.1",
    secret: "test-only-secret-with-more-than-32-characters",
    database: join(dir, "test.sqlite"),
    staticDir: resolve("dist"),
    production: false,
    providers: {
      google: {
        clientId: "test-client",
        clientSecret: "test-secret",
        authorize: providerOrigin + "/authorize",
        token: providerOrigin + "/token",
        jwks: providerOrigin + "/jwks",
        issuer: providerOrigin,
      },
      zalo: {
        clientId: "test-client",
        clientSecret: "test-secret",
        authorize: providerOrigin + "/authorize",
        token: providerOrigin + "/token",
        profile: providerOrigin + "/profile",
      },
    },
  };
  if (googleStorage) config.googleStorage = googleStorage;
  let service = createApp(config),
    server = service.app.listen(port, "127.0.0.1");
  await new Promise((r) => server.once("listening", r));
  config.origin = "http://127.0.0.1:" + server.address().port;
  const client = () => {
    const jar = new Map();
    return {
      jar,
      async request(path, body, extra = {}) {
        const headers = {
          cookie: [...jar].map(([k, v]) => `${k}=${v}`).join(";"),
          "X-LV-Client": "web",
          Connection: "close",
          ...extra.headers,
        };
        if (body !== undefined) headers["Content-Type"] = "application/json";
        const response = await fetch(config.origin + path, {
          redirect: "manual",
          ...extra,
          method: body !== undefined ? "POST" : "GET",
          headers,
          body: body === undefined ? undefined : JSON.stringify(body),
        });
        for (const value of response.headers.getSetCookie()) {
          const [pair] = value.split(";");
          const i = pair.indexOf("=");
          jar.set(pair.slice(0, i), pair.slice(i + 1));
        }
        let data;
        try {
          data = await response.clone().json();
        } catch {}
        return { response, data, status: response.status };
      },
      async login(provider = "google", subject = "alice") {
        const start = await this.request(`/api/${provider}-oauth/start`);
        const authorize = new URL(start.response.headers.get("location"));
        authorize.searchParams.set("test_subject", subject);
        const r = await fetch(authorize, { redirect: "manual" });
        const callback = new URL(r.headers.get("location"));
        const done = await this.request(callback.pathname + callback.search);
        if (done.status !== 302) throw Error(JSON.stringify(done.data));
        const target = new URL(
          done.response.headers.get("location"),
          config.origin,
        );
        return {
          proof: target.searchParams.get("google_proof"),
          target,
          callback,
        };
      },
    };
  };
  return {
    config,
    client,
    get store() {
      return service.store;
    },
    async restart() {
      await new Promise((r) => server.close(r));
      service.close();
      service = createApp(config);
      server = service.app.listen(
        Number(new URL(config.origin).port),
        "127.0.0.1",
      );
      await new Promise((r) => server.once("listening", r));
    },
    async close() {
      await new Promise((r) => server.close(r));
      service.close();
      await new Promise((r) => provider.close(r));
      rmSync(dir, { recursive: true, force: true });
    },
  };
}
export async function googleBook(
  client,
  subject = "alice",
  anniversaries = [],
) {
  const { proof } = await client.login("google", subject);
  const r = await client.request("/api/family-book/google-resolve", {
    proof,
    action: "open_google_only",
    anniversaries,
    ownerName: subject,
  });
  if (!r.data?.ok) throw Error(JSON.stringify(r.data));
  return r.data;
}
