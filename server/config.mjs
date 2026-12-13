import { resolve } from "node:path";
export function configuration(env = process.env) {
  const origin = new URL(env.APP_ORIGIN || "http://localhost:5173").origin;
  const secret = env.APP_SECRET || "";
  if (secret.length < 32)
    throw new Error(
      "APP_SECRET phải có ít nhất 32 ký tự. Xem .env.example và chạy npm run setup.",
    );
  if (env.NODE_ENV === "production" && !origin.startsWith("https:"))
    throw new Error("APP_ORIGIN phải dùng HTTPS trong production.");
  return {
    origin,
    secret,
    trustProxy: env.TRUST_PROXY || false,
    port: Number(env.PORT || 3001),
    database: env.DATABASE_PATH || resolve("var/lichviet.sqlite"),
    staticDir: resolve("dist"),
    production: env.NODE_ENV === "production",
    googleStorage: {
      clientId: env.GOOGLE_STORAGE_CLIENT_ID || env.GOOGLE_CLIENT_ID,
      clientSecret:
        env.GOOGLE_STORAGE_CLIENT_SECRET || env.GOOGLE_CLIENT_SECRET,
      spreadsheetId: env.GOOGLE_SPREADSHEET_ID,
      folderId: env.GOOGLE_DRIVE_FOLDER_ID,
      sheetName: env.GOOGLE_SHEET_NAME || "GiaPha",
      tokenFile:
        env.GOOGLE_STORAGE_TOKEN_FILE ||
        resolve("var/google-storage-token.json"),
      refreshToken: env.GOOGLE_STORAGE_REFRESH_TOKEN,
    },
    providers: {
      google: {
        clientId: env.GOOGLE_CLIENT_ID,
        clientSecret: env.GOOGLE_CLIENT_SECRET,
        authorize: "https://accounts.google.com/o/oauth2/v2/auth",
        token: "https://oauth2.googleapis.com/token",
        jwks: "https://www.googleapis.com/oauth2/v3/certs",
        issuer: ["https://accounts.google.com", "accounts.google.com"],
      },
      zalo: {
        clientId: env.ZALO_APP_ID,
        clientSecret: env.ZALO_APP_SECRET,
        authorize: "https://oauth.zaloapp.com/v4/permission",
        token: "https://oauth.zaloapp.com/v4/access_token",
        profile: "https://graph.zalo.me/v2.0/me",
      },
    },
  };
}
