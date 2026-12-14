import { test, expect } from '@playwright/test';

const frameSelector = 'iframe[title="Phùng tộc gia phả"]';
const tab = (page, name) => page.locator('.bottom-folk-nav').getByRole('button', { name, exact: true });

async function mockAppsScript(page, { hold = false } = {}) {
  const calls = [];
  const responses = new Map();
  const data = {
    members: Array.from({ length: 40 }, (_, i) => ({
      id: `TV_${String(i + 1).padStart(5, '0')}`, name: `Phùng Văn ${i + 1}`,
      gender: 'Nam', line: 'blood', gen: 1, alive: true,
    })),
    config: { familyName: 'Phùng' }, offerings: [], articles: [], gallery: [],
    needPin: false, adminEnabled: true,
  };
  await page.route('https://**/*', async route => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.hostname !== 'script.google.com') return route.abort();
    if (request.method() === 'POST') {
      const call = request.postDataJSON();
      calls.push(call.fn);
      responses.set(call.id, call);
      return route.fulfill({ body: 'ok' });
    }
    const call = responses.get(url.searchParams.get('id'));
    const value = call?.fn === 'api_load' ? data : { gallery: [], feedback: [], requests: [] };
    const response = !call || (hold && call.fn === 'api_load')
      ? { pending: true }
      : { pending: false, part: 0, total: 1, data: JSON.stringify({ ok: true, value }) };
    return route.fulfill({
      contentType: 'application/javascript',
      body: `${url.searchParams.get('callback')}(${JSON.stringify(response)});`,
    });
  });
  return { loads: () => calls.filter(fn => fn === 'api_load').length, release: () => { hold = false; } };
}

test('Gia Tiên keeps its first loading screen and reuses the iframe and data on return', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const api = await mockAppsScript(page, { hold: true });
  await page.goto('/?tab=gia-tien');
  const iframe = page.locator(frameSelector);
  const content = page.frameLocator(frameSelector);
  await expect.poll(api.loads).toBe(1);
  await expect(content.locator('#boot')).toBeVisible();
  await expect(content.locator('#boot')).toHaveAttribute('role', 'progressbar');
  await expect(content.locator('#boot')).toHaveCSS('position', 'fixed');
  await expect(content.locator('#btFill')).toHaveText('馮');
  await expect(content.locator('#boot .bt-deco')).toHaveCSS('animation-name', 'btSpin');
  await expect.poll(() => content.locator('#boot').getAttribute('aria-valuenow').then(Number)).toBeGreaterThan(0);
  const frame = await iframe.elementHandle().then(el => el.contentFrame());
  await frame.evaluate(() => { window.cacheVisitMarker = 'first-document'; });

  // Leaving during the first request must not restart or duplicate that request.
  await tab(page, 'Lịch').click();
  await expect(iframe).toBeHidden();
  await tab(page, 'Gia Tiên').click();
  await expect(content.locator('#boot')).toBeVisible();
  expect(api.loads()).toBe(1);
  api.release();
  await expect(content.locator('#boot')).toBeHidden();
  await frame.evaluate(() => setTab('members'));
  await content.locator('#q').fill('Phùng');
  await expect(content.locator('#q')).toHaveValue('Phùng');
  await frame.evaluate(() => window.scrollTo(0, 400));
  const scrollY = await frame.evaluate(() => window.scrollY);
  expect(scrollY).toBeGreaterThan(0);

  // Exercise both an immediate tab and a lazy-loaded tab inside Suspense.
  for (const name of ['Lịch', 'Xem Ngày']) {
    await tab(page, name).click();
    await expect(iframe).toBeHidden();
    await frame.evaluate(() => gasPoll());
    expect(api.loads()).toBe(1);
    await tab(page, 'Gia Tiên').click();
    await expect(iframe).toBeVisible();
    await expect(content.locator('#boot')).toBeHidden();
    await expect(content.locator('#q')).toHaveValue('Phùng');
    expect(await frame.evaluate(() => window.cacheVisitMarker)).toBe('first-document');
    expect(await frame.evaluate(() => window.scrollY)).toBe(scrollY);
    expect(api.loads()).toBe(1);
  }
  // A full page reload deliberately starts a fresh memory session.
  await page.reload();
  await expect.poll(api.loads).toBe(2);
  await expect(content.locator('#boot')).toBeHidden();
  expect(errors).toEqual([]);
});

test('Opening the calendar does not load Apps Script before the first Gia Tiên visit', async ({ page }) => {
  const api = await mockAppsScript(page);
  await page.goto('/?tab=calendar');
  await expect(tab(page, 'Lịch')).toHaveClass(/active/);
  await expect(page.locator(frameSelector)).toHaveCount(0);
  expect(api.loads()).toBe(0);
  await tab(page, 'Gia Tiên').click();
  await expect.poll(api.loads).toBe(1);
  await expect(page.frameLocator(frameSelector).locator('#boot')).toBeHidden();
});

test('Lịch shows a return button after scrolling one screen', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 450 });
  await mockAppsScript(page);
  await page.goto('/?tab=calendar');
  await expect(tab(page, "Lịch")).toHaveClass(/active/);
  const back = page.getByRole('button', { name: 'Về đầu trang', exact: true });
  await expect(back).toBeHidden();
  await page.evaluate(() => window.scrollTo(0, window.innerHeight + 100));
  await expect(back).toBeVisible();
  await back.click();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  await expect(back).toBeHidden();
  await page.evaluate(() => window.scrollTo(0, window.innerHeight + 100));
  await expect(back).toBeVisible();
  await tab(page, 'Gia Tiên').click();
  await expect(back).toHaveCount(0);
});
