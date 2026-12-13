import { test, expect } from "@playwright/test";
import fs from "node:fs";
const routes = JSON.parse(
  fs.readFileSync(new URL("./routes.json", import.meta.url)),
);
test("All public routes render without JavaScript crashes", async ({
  page,
}) => {
  test.setTimeout(120000);
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.route("https://**/*", (route) => route.abort());
  for (const path of ["/", ...routes]) {
    await page.goto(path, { waitUntil: "domcontentloaded" });
    await expect(page.locator("#root")).toContainText("Lịch Việt & Gia Lễ");
    await expect(page.locator("#root button").first()).toBeVisible();
    await expect
      .poll(async () => (await page.locator("#root").innerText()).length, {
        message: path,
      })
      .toBeGreaterThan(200);
  }
  expect(errors).toEqual([]);
});
test("Calendar tabs and mobile layout", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Lịch Tháng", exact: true }).click();
  await expect(page.locator("#root")).toContainText("CN");
  await page.getByRole("button", { name: "Đổi Ngày", exact: true }).click();
  await expect(page.locator("#root")).toContainText("Tra Cứu Đổi Ngày");
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(390);
});
test("Signed-out clients cannot write cloud data", async ({ page }) => {
  await page.goto("/");
  const data = await page.evaluate(async () =>
    (
      await fetch("/api/family-book/save", {
        method: "POST",
        body: JSON.stringify({ anniversaries: [] }),
      })
    ).json(),
  );
  expect(data.ok).toBe(false);
  expect(data.error).toContain("đăng nhập");
});
test("Installed cache opens calendar and prayer data offline", async ({
  page,
  context,
}) => {
  await page.goto("/");
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await context.setOffline(true);
  await page.goto("/van-khan");
  await expect(page.locator("#root")).toContainText("Kho 88 Bài Văn Khấn");
  const data = await page.evaluate(async () =>
    (await fetch("/data/vankhan_full.json")).json(),
  );
  expect(Object.keys(data).length).toBeGreaterThan(0);
});
