import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { randomBytes } from "node:crypto";
if (existsSync(".env")) console.log(".env đã tồn tại; giữ nguyên.");
else {
  writeFileSync(
    ".env",
    readFileSync(".env.example", "utf8").replace(
      "APP_SECRET=",
      "APP_SECRET=" + randomBytes(48).toString("base64url"),
    ),
    { mode: 0o600 },
  );
  console.log("Đã tạo .env với khóa ngẫu nhiên. Điền cấu hình OAuth khi có.");
}
