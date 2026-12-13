import { test, expect } from "@playwright/test";
import fs from "node:fs";
const routes = JSON.parse(
  fs.readFileSync(new URL("../routes.json", import.meta.url)),
);
for (const base of ["/lichviet-giale/", "/"]) {
  test(
    "Static routes, images, modules and data work at " + base,
    async ({ page }) => {
      test.setTimeout(120000);
      const errors = [],
        missing = [];
      page.on("pageerror", (e) => errors.push(e.message));
      page.on("response", (r) => {
        if (r.url().startsWith("http://127.0.0.1:4180") && r.status() >= 400)
          missing.push(r.url());
      });
      await page.route("https://**/*", (r) => r.abort());
      for (const route of ["/", ...routes]) {
        const response = await page.goto(base + route.slice(1), {
          waitUntil: "domcontentloaded",
        });
        expect(response.status()).toBe(200);
        await expect
          .poll(() =>
            page
              .locator("#root")
              .innerText()
              .then((x) => x.length),
          )
          .toBeGreaterThan(200);
      }
      await page.goto(base + "van-khan/");
      await expect(page.locator("#root")).toContainText("Kho 88 Bài Văn Khấn");
      const data = await page.evaluate(
        async (url) => (await fetch(url)).json(),
        base + "data/vankhan_full.json",
      );
      expect(Object.keys(data).length).toBeGreaterThan(0);
      expect(errors).toEqual([]);
      expect(missing).toEqual([]);
    },
  );
}
test("Offline deep-link reload and correctly scoped PWA", async ({
  page,
  context,
}) => {
  await page.goto("/lichviet-giale/");
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  const registration = await page.evaluate(
    async () => (await navigator.serviceWorker.ready).scope,
  );
  expect(registration).toBe("http://127.0.0.1:4180/lichviet-giale/");
  const manifest = await page.evaluate(async () =>
    (await fetch("/lichviet-giale/manifest.json")).json(),
  );
  expect(manifest.start_url).toBe("/lichviet-giale/");
  expect(manifest.scope).toBe("/lichviet-giale/");
  await context.setOffline(true);
  await page.goto("/lichviet-giale/van-khan/");
  await expect(page.locator("#root")).toContainText("Kho 88 Bài Văn Khấn");
  await page.reload();
  await expect(page.locator("#root")).toContainText("Kho 88 Bài Văn Khấn");
});
test("OAuth opens static explanation and no API call leaves the browser", async ({
  page,
  context,
}) => {
  const calls = [];
  page.on("request", (r) => {
    if (r.url().includes("/api/")) calls.push(r.url());
  });
  await page.goto("/lichviet-giale/so-gio-gia-tien/");
  const popup = context
    .waitForEvent("page", { timeout: 3000 })
    .catch(() => null);
  await page
    .getByRole("button", { name: /Đăng nhập Google/ })
    .first()
    .click();
  const target = (await popup) || page;
  await expect(
    target.getByRole("heading", { name: "Tài khoản và đồng bộ" }),
  ).toBeVisible();
  expect(target.url()).toContain("/lichviet-giale/cloud.html");
  expect(calls).toEqual([]);
});
test("Static-only book drafts survive reload", async ({ page }) => {
  await page.goto("/lichviet-giale/so-gio-gia-tien/");
  await page.evaluate(() =>
    localStorage.setItem(
      "lv_anniversary_book_v1",
      JSON.stringify([
        {
          id: "pages-local",
          title: "Giỗ lưu trên Pages",
          lunarDay: 10,
          lunarMonth: 3,
          category: "Giỗ Gia Tiên",
          bookLabel: "Bên Nội",
        },
      ]),
    ),
  );
  await page.reload();
  await expect(page.locator("#root")).toContainText("Giỗ lưu trên Pages");
  const response = await page.evaluate(async () =>
    (
      await fetch("/api/family-book/save", { method: "POST", body: "{}" })
    ).json(),
  );
  expect(response.code).toBe("STATIC_HOSTING");
  await page.reload();
  await expect(page.locator("#root")).toContainText("Giỗ lưu trên Pages");
});
