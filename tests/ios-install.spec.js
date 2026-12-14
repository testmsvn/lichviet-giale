import { test, expect } from '@playwright/test';

const iphone = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';
const desktopMac = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15';
const android = 'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36';

for (const device of [
  { name: 'iPhone Safari', ua: iphone, touch: 5, visible: true },
  { name: 'iPad using desktop Safari', ua: desktopMac, platform: 'MacIntel', touch: 5, visible: true },
  { name: 'installed iPhone app', ua: iphone, touch: 5, standalone: true, visible: false },
  { name: 'Mac Safari', ua: desktopMac, platform: 'MacIntel', touch: 0, visible: false },
  { name: 'Android Chrome', ua: android, touch: 5, visible: false },
]) {
  test(`Install notice: ${device.name}`, async ({ browser }) => {
    const context = await browser.newContext({ userAgent: device.ua, viewport: { width: 390, height: 844 } });
    await context.addInitScript(({ platform, touch, standalone }) => {
      Object.defineProperty(navigator, 'platform', { get: () => platform || 'iPhone' });
      Object.defineProperty(navigator, 'maxTouchPoints', { get: () => touch });
      Object.defineProperty(navigator, 'standalone', { get: () => !!standalone });
    }, device);
    const page = await context.newPage();
    await page.route('https://**/*', route => route.abort());
    await page.goto('http://127.0.0.1:4173/?tab=calendar');
    const notice = page.getByRole('button', { name: /Đưa ứng dụng ra Màn hình chính/ });
    await expect(page.locator('.bottom-folk-nav')).toBeVisible();
    if (device.visible) {
      await expect(notice).toBeVisible();
      await expect(page.getByRole('dialog', { name: 'Thêm ứng dụng vào Màn hình chính' })).toBeHidden();
      await notice.click();
      const dialog = page.getByRole('dialog', { name: 'Thêm ứng dụng vào Màn hình chính' });
      await expect(dialog).toBeVisible();
      await expect(dialog).toContainText('Safari');
      await expect(dialog).toContainText('Chia sẻ');
      await expect(dialog).toContainText('Thêm vào Màn hình chính');
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await dialog.getByRole('button', { name: 'Đã hiểu' }).click();
      await expect(dialog).toBeHidden();
      await expect(notice).toBeFocused();
      await notice.click();
      await page.keyboard.press('Escape');
      await expect(dialog).toBeHidden();
      await page.getByRole('button', { name: 'Ẩn gợi ý cài ứng dụng' }).click();
      await expect(notice).toBeHidden();
    } else {
      await expect(notice).toHaveCount(0);
    }
    await context.close();
  });
}

test('Menu has no obsolete backup action and iOS installation settings have no privacy link', async ({ page }) => {
  await page.route('https://**/*', route => route.abort());
  await page.goto('/?tab=calendar');
  await page.getByRole('button', { name: /Mở menu/i }).click();
  const menu = page.getByRole('dialog', { name: 'Menu Tiện Ích Mở Rộng & Cài Đặt' });
  await expect(menu).toBeVisible();
  await expect(menu.getByRole('button', { name: 'Sao Lưu Sổ Giỗ' })).toHaveCount(0);
  await expect(menu.getByRole('button', { name: 'Chia Sẻ App' })).toBeVisible();
  await menu.getByRole('button', { name: 'Cài Đặt', exact: true }).click();
  await expect(page.getByText('4. Cài đặt ứng dụng', { exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Quyền riêng tư', exact: true })).toHaveCount(0);
});
