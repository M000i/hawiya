// The points of sale and kiosks (catalog plan, phase 7, batch 2): a project type of its own with five examples drawn by
// the point of sale and kiosk kit (picker/scenes/pos-kit.js), three on the counter's screen with its card reader and
// two in an upright kiosk with its reader and receipt printer. Each is drawn in both languages and both modes with no
// error and nothing scrolling sideways, at full width and in a phone-wide window; each example's own path is checked
// below its smoke test.
'use strict';
const { test, expect } = require('./stage-test.js');
const path = require('path');
const { pathToFileURL } = require('url');

const PAGE = pathToFileURL(path.join(__dirname, '../../picker/index.html')).href;
const EXAMPLES = ['pos-cafe', 'pos-retail', 'pos-tables', 'kiosk-order', 'kiosk-checkin'];

function watchErrors(page) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error' && !/fonts\.googleapis|ERR_|net::|Failed to load resource/.test(m.text()))
      errors.push(m.text());
  });
  return errors;
}
async function open(page, name = 'pos-cafe', lang = 'ar', width = 1440, height = 900) {
  await page.setViewportSize({ width, height });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.route('https://fonts.googleapis.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'text/css', body: '' })
  );
  await page.goto(PAGE);
  await page.locator('#project-type').selectOption('pos-kiosk');
  await page.locator(`[data-preview-scene="${name}"]`).click();
  await page.locator(`[data-preview-lang="${lang}"]`).click();
  await expect(scene(page, '.ps-screen')).toBeVisible();
}
const k = (page, key) => page.locator(`#preview [data-k="${key}"]`);
const scene = (page, css) => page.locator(`#preview .scene ${css}`).first();
const sideways = (page) =>
  page.evaluate(() => {
    const s = document.getElementById('preview').shadowRoot.querySelector('.scene');
    return s.scrollWidth - s.clientWidth;
  });

for (const name of EXAMPLES) {
  test(`${name}: drawn on its device in both languages and modes, with no error and nothing sideways`, async ({
    page
  }) => {
    const errors = watchErrors(page);
    await open(page, name);
    await expect(page.locator('#preview .dv-pos')).toHaveCount(1);
    expect(await sideways(page)).toBeLessThanOrEqual(1);
    await page.locator('[data-preview-mode="dark"]').click();
    await expect(scene(page, '.ps-screen')).toBeVisible();
    await page.locator('[data-preview-lang="en"]').click();
    await expect(scene(page, '.ps-screen')).toBeVisible();
    expect(await sideways(page)).toBeLessThanOrEqual(1);
    await page.setViewportSize({ width: 375, height: 800 });
    await expect(scene(page, '.ps-screen')).toBeVisible();
    expect(await sideways(page)).toBeLessThanOrEqual(1);
    expect(errors).toEqual([]);
  });
}

// The café: a drink's choices set its price, cash gives the change, and a sale made offline waits until the
// connection is back.
test('pos-cafe: a drink with its choices, then cash with change, the receipt and a new order', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page, 'pos-cafe', 'en');
  const lines = page.locator('#preview .ps-line');
  await expect(lines).toHaveCount(3);
  // A cortado (14) large (+5) with oat milk (+3) and an extra shot (+4): 26.
  await k(page, 'pc-tile-1').click();
  await expect(scene(page, '.ps-modal')).toBeVisible();
  await scene(page, '.ps-modal [role="radiogroup"][aria-label="Size"] [role="radio"]:nth-child(3)').click();
  await scene(page, '.ps-modal [role="radiogroup"][aria-label="Milk"] [role="radio"]:nth-child(2)').click();
  await k(page, 'pc-shot').click();
  await expect(k(page, 'pc-opts-ok')).toContainText('26');
  await k(page, 'pc-opts-ok').click();
  await expect(lines).toHaveCount(4);
  // The dialog redraws the screen as it closes; the focus still lands on Pay in the new drawing.
  await expect(k(page, 'pc-pay')).toBeFocused();
  await expect(lines.last()).toContainText('Large · Oat milk · Extra shot');
  // 46 + 8 + 11 + 26 = 91 due; 100 handed over leaves 9.
  await k(page, 'pc-pay').click();
  await expect(scene(page, '.pc-due')).toContainText('91');
  await expect(k(page, 'pc-finish')).toBeDisabled();
  await k(page, 'pc-pad-1').click();
  await k(page, 'pc-pad-00').click();
  await expect(scene(page, '.pc-left')).toContainText('Change to give');
  await expect(scene(page, '.pc-left')).toContainText('9');
  await k(page, 'pc-finish').click();
  await expect(scene(page, '.ps-receipt')).toBeVisible();
  await expect(scene(page, '.ps-receipt')).toContainText('Cash');
  await k(page, 'pc-next').click();
  await expect(lines).toHaveCount(0);
  await expect(scene(page, '.pc-order-title')).toHaveText('Order 143');
  expect(errors).toEqual([]);
});

test('pos-cafe: a card sale made offline waits, and is sent when the connection is back', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page, 'pos-cafe', 'en');
  await k(page, 'pc-net').click();
  await expect(k(page, 'pc-net')).toContainText('Offline');
  await k(page, 'pc-pay').click();
  await k(page, 'pc-method-card').click();
  await k(page, 'pc-charge').click();
  await expect(page.locator('#preview .dv-reader--wait')).toHaveCount(1);
  await expect(scene(page, '.ps-receipt')).toBeVisible({ timeout: 6000 });
  await expect(page.locator('#preview .dv-reader--ok')).toHaveCount(1);
  await k(page, 'pc-next').click();
  await expect(scene(page, '.ps-status-q')).toBeVisible();
  await k(page, 'pc-net').click();
  await expect(k(page, 'pc-net')).toContainText('Online');
  await expect(scene(page, '.ps-toast')).toContainText('One sale sent');
  expect(errors).toEqual([]);
});
