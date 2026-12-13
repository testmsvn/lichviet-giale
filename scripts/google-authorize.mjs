import http from "node:http";
import { randomBytes } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { OAuth2Client } from "google-auth-library";

const clientId =
  process.env.GOOGLE_STORAGE_CLIENT_ID || process.env.GOOGLE_CLIENT_ID;
const clientSecret =
  process.env.GOOGLE_STORAGE_CLIENT_SECRET || process.env.GOOGLE_CLIENT_SECRET;
if (!clientId || !clientSecret)
  throw new Error(
    "Configure GOOGLE_STORAGE_CLIENT_ID and GOOGLE_STORAGE_CLIENT_SECRET in .env first.",
  );
const port = 8765;
const redirect = `http://localhost:${port}/oauth/callback`;
const tokenFile = resolve(
  process.env.GOOGLE_STORAGE_TOKEN_FILE || "var/google-storage-token.json",
);
const oauth = new OAuth2Client(clientId, clientSecret, redirect);
const state = randomBytes(32).toString("base64url");
const url = oauth.generateAuthUrl({
  access_type: "offline",
  prompt: "consent",
  state,
  scope: [
    "https://www.googleapis.com/auth/spreadsheets",
    "https://www.googleapis.com/auth/drive",
  ],
});
let finished = false;
const server = http.createServer(async (request, response) => {
  const callback = new URL(request.url, redirect);
  if (
    callback.pathname !== "/oauth/callback" ||
    callback.searchParams.get("state") !== state ||
    finished
  ) {
    response.writeHead(400).end("Phiên xác thực không hợp lệ.");
    return;
  }
  finished = true;
  try {
    if (callback.searchParams.get("error"))
      throw new Error("Google authorization was declined.");
    const { tokens } = await oauth.getToken(callback.searchParams.get("code"));
    if (!tokens.refresh_token)
      throw new Error(
        "Google did not issue a refresh token. Retry and grant offline access.",
      );
    await mkdir(dirname(tokenFile), { recursive: true, mode: 0o700 });
    await writeFile(
      tokenFile,
      JSON.stringify({ refresh_token: tokens.refresh_token }),
      { mode: 0o600 },
    );
    response
      .writeHead(200, { "Content-Type": "text/plain; charset=utf-8" })
      .end("Đã kết nối Google. Bạn có thể đóng cửa sổ này.");
    console.log("Google storage authorization saved to", tokenFile);
  } catch (error) {
    response
      .writeHead(400, { "Content-Type": "text/plain; charset=utf-8" })
      .end("Không thể kết nối Google. Kiểm tra cấu hình OAuth và thử lại.");
    console.error("Google storage authorization failed:", error.message);
    process.exitCode = 1;
  } finally {
    server.close();
  }
});
server.listen(port, "127.0.0.1", () => {
  console.log(
    `Register this redirect URI with your Google OAuth client: ${redirect}`,
  );
  console.log(
    "Open this URL in a browser on this computer and grant access to the shared Google account:",
  );
  console.log(url);
});
setTimeout(
  () => {
    if (!finished) {
      console.error("Authorization timed out.");
      server.close();
      process.exitCode = 1;
    }
  },
  10 * 60 * 1000,
).unref();
