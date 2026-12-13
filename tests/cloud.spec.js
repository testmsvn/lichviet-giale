import { test, expect } from "@playwright/test";
async function login(page) {
  await page.goto("/api/google-oauth/start", { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => {
    try {
      return !!JSON.parse(localStorage.getItem("lv_family_cloud_meta_v1"))
        .googleEmail;
    } catch {
      return false;
    }
  });
  return page.evaluate(() =>
    JSON.parse(localStorage.getItem("lv_family_cloud_meta_v1")),
  );
}
test("OAuth callback restores the original frontend and another browser sees the same cloud book", async ({
  browser,
}) => {
  const a = await browser.newContext(),
    b = await browser.newContext();
  const p = await a.newPage(),
    q = await b.newPage();
  const meta = await login(p);
  const saved = await p.evaluate(
    async (m) =>
      (
        await fetch("/api/family-book/save", {
          method: "POST",
          body: JSON.stringify({
            familyId: m.familyId,
            anniversaries: [
              {
                id: "e2e-cloud",
                title: "Giỗ đồng bộ hai thiết bị",
                ancestorName: "Ông Nguyễn",
                day: 10,
                month: 3,
                category: "Giỗ Gia Tiên",
                bookLabel: "Gia Tiên",
              },
            ],
          }),
        })
      ).json(),
    meta,
  );
  expect(saved.ok).toBe(true);
  const other = await login(q);
  expect(other.familyId).toBe(meta.familyId);
  await expect(q.locator("#root")).toContainText("Giỗ đồng bộ hai thiết bị");
  const server = await q.evaluate(
    async (id) => (await fetch("/api/family-book/get?familyId=" + id)).json(),
    meta.familyId,
  );
  expect(server.payload.anniversaries.some((x) => x.id === "e2e-cloud")).toBe(
    true,
  );
  await a.close();
  await b.close();
});
test("Offline save is queued and sent to server after connection returns", async ({
  page,
  context,
}) => {
  const meta = await login(page);
  await page.evaluate(() => navigator.serviceWorker.ready);
  await context.setOffline(true);
  const queued = await page.evaluate(
    async (m) =>
      (
        await fetch("/api/family-book/save", {
          method: "POST",
          body: JSON.stringify({
            familyId: m.familyId,
            ownerName: "Thay đổi lúc mất mạng",
          }),
        })
      ).json(),
    meta,
  );
  expect(queued.ok).toBe(false);
  expect(
    await page.evaluate(
      () =>
        Object.keys(
          JSON.parse(localStorage.getItem("lv_server_sync_v2")).pending,
        ).length,
    ),
  ).toBeGreaterThan(0);
  await context.setOffline(false);
  await page.evaluate(() => window.dispatchEvent(new Event("online")));
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          Object.keys(
            JSON.parse(localStorage.getItem("lv_server_sync_v2")).pending,
          ).length,
      ),
    )
    .toBe(0);
  const remote = await page.evaluate(
    async (id) => (await fetch("/api/family-book/get?familyId=" + id)).json(),
    meta.familyId,
  );
  expect(remote.payload.ownerName).toBe("Thay đổi lúc mất mạng");
});
test("Original Google sign-in button initiates OAuth", async ({
  page,
  context,
}) => {
  await page.goto("/so-gio-gia-tien");
  const popup = context
    .waitForEvent("page", { timeout: 5000 })
    .catch(() => null);
  await page
    .getByRole("button", { name: /Đăng nhập Google/ })
    .first()
    .click();
  const next = await popup;
  const target = next || page;
  await expect
    .poll(async () =>
      target.evaluate(() => {
        try {
          return (
            JSON.parse(localStorage.getItem("lv_family_cloud_meta_v1") || "{}")
              .googleEmail || ""
          );
        } catch {
          return "";
        }
      }),
    )
    .toContain("@example.test");
});

test("Mobile Zalo sign-in uses browser OAuth fallback and restores a cloud book", async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    userAgent:
      "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/120.0.0.0 Mobile Safari/537.36",
  });
  const page = await context.newPage();
  // A non-local hostname would disable the source native-app branch. Exercise its short legacy poll ID explicitly.
  await page.goto("/api/zalo-oauth/start?web_poll=1&session=s12345678abcdef");
  await page.waitForFunction(() => {
    try {
      const m = JSON.parse(
        localStorage.getItem("lv_family_cloud_meta_v1") || "{}",
      );
      return !!m.zaloUid && !!m.adminSecret && m.familyId.startsWith("GD-");
    } catch {
      return false;
    }
  });
  const meta = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("lv_family_cloud_meta_v1")),
  );
  expect(meta.zaloUid).toBe("alice");
  expect(meta.isOwner).toBe(true);
  const remote = await page.evaluate(
    async (id) => (await fetch("/api/family-book/get?familyId=" + id)).json(),
    meta.familyId,
  );
  expect(remote.ok).toBe(true);
  await context.close();
});
test("Shared book opens read-only in a signed-out browser through the original frontend", async ({
  browser,
}) => {
  const owner = await browser.newContext(),
    guest = await browser.newContext();
  const p = await owner.newPage(),
    q = await guest.newPage();
  const meta = await login(p);
  await p.evaluate(
    async (m) =>
      fetch("/api/family-book/save", {
        method: "POST",
        body: JSON.stringify({
          familyId: m.familyId,
          anniversaries: [
            {
              id: "share-ui",
              title: "Ngày giỗ chia sẻ",
              lunarDay: 10,
              lunarMonth: 3,
              category: "Giỗ Gia Tiên",
              bookLabel: "Bên Nội",
            },
          ],
        }),
      }),
    meta,
  );
  const link = await p.evaluate(
    (m) => window.lvShareBook(m, ["Bên Nội"]),
    meta,
  );
  await q.goto(link);
  await expect(q.locator("#root")).toContainText("Ngày giỗ chia sẻ");
  const local = await q.evaluate(() =>
    JSON.parse(localStorage.getItem("lv_anniversary_book_v1") || "[]"),
  );
  expect(local.find((x) => x.id === "share-ui")?.readOnly).toBe(true);
  await owner.close();
  await guest.close();
});
test("Competing changes show recovery choices without overwriting the server", async ({
  browser,
}) => {
  const a = await browser.newContext(),
    b = await browser.newContext();
  const p = await a.newPage(),
    q = await b.newPage();
  const meta = await login(p);
  await login(q);
  const write = (page, name) =>
    page.evaluate(
      async (data) =>
        (
          await fetch("/api/family-book/save", {
            method: "POST",
            body: JSON.stringify(data),
          })
        ).json(),
      { familyId: meta.familyId, spouseName: name },
    );
  expect((await write(p, "Bản A")).ok).toBe(true);
  const conflict = await write(q, "Bản B");
  expect(conflict.code).toBe("SYNC_CONFLICT");
  await expect(
    q.getByRole("heading", { name: "Có thay đổi từ thiết bị khác" }),
  ).toBeVisible();
  const remote = await p.evaluate(
    async (id) => (await fetch("/api/family-book/get?familyId=" + id)).json(),
    meta.familyId,
  );
  expect(remote.payload.spouseName).toBe("Bản A");
  await q
    .getByRole("button", { name: "Dùng bản trên máy chủ", exact: true })
    .click();
  await expect
    .poll(() =>
      q.evaluate(
        () =>
          Object.keys(
            JSON.parse(localStorage.getItem("lv_server_sync_v2")).pending,
          ).length,
      ),
    )
    .toBe(0);
  await a.close();
  await b.close();
});
