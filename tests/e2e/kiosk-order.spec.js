// The self-order kiosk (catalog plan, phase 7, batch 2; picker/scenes/kiosk-order.js): a customer at «Al Hara Burger»
// starts, eats in, makes a burger their own (size, an ingredient left out), adds it, says no to the dessert, pays at
// the card reader and gets the order number from the printer. Left alone, the kiosk asks «Are you still there?» and
// «Start over» clears the order. Help makes the text larger.
'use strict';
const { test, expect } = require('./stage-test.js');
const path = require('path');
const { pathToFileURL } = require('url');

const PAGE = pathToFileURL(path.join(__dirname, '../../picker/index.html')).href;

async function open(page, name = 'kiosk-order', lang = 'en', width = 1440, height = 900) {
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

test('kiosk-order: dine in, a burger made your own, no dessert, paid by card, the number printed', async ({ page }) => {
  await open(page);
  // The attract screen, with the identity's main key on it.
  await expect(scene(page, '.ps-attract')).toBeVisible();
  await expect(k(page, 'ko-lang-en')).toHaveClass(/hw-btn/);
  await k(page, 'ko-lang-en').click();
  await k(page, 'ko-where-in').click();
  await expect(k(page, 'ko-cat-burgers')).toHaveAttribute('aria-selected', 'true');
  await expect(k(page, 'ko-review')).toBeDisabled();

  // The item: large, no onion, two of them.
  await k(page, 'ko-tile-classic').click();
  const dialog = k(page, 'ko-item');
  await expect(dialog).toBeVisible();
  await k(page, 'ko-size-lg').click();
  await expect(k(page, 'ko-size-lg')).toHaveAttribute('aria-checked', 'true');
  await k(page, 'ko-out-onion').click();
  await expect(k(page, 'ko-out-onion')).toHaveAttribute('aria-checked', 'true');
  await k(page, 'ko-qty-more').click();
  await expect(k(page, 'ko-add')).toContainText('56'); // (22 + 6) × 2
  await k(page, 'ko-add').click();
  await expect(dialog).toHaveCount(0);
  await expect(scene(page, '.ko-obar')).toContainText('2 items');

  // The upsell once, declined; the review lists the line with its choices.
  await k(page, 'ko-review').click();
  await expect(k(page, 'ko-upsell')).toBeVisible();
  await k(page, 'ko-ups-no').click();
  await expect(k(page, 'ko-upsell')).toHaveCount(0);
  await expect(scene(page, '.ps-line-note')).toHaveText('Large, No onion');
  await expect(scene(page, '.ps-tot--due')).toContainText('56');

  // The card at the reader: it waits, then approves; the printer gives the order number.
  await k(page, 'ko-pay').click();
  await k(page, 'ko-pay-card').click();
  await expect(page.locator('#preview .dv-reader')).toHaveClass(/dv-reader--wait/);
  await expect(page.locator('#preview .dv-reader')).toHaveClass(/dv-reader--ok/, { timeout: 5000 });
  await expect(page.locator('#preview .dv-ticket')).toContainText('247', { timeout: 5000 });
  await expect(scene(page, '.ko-num')).toHaveText('247');
  await expect(scene(page, '.ko-done')).toContainText('take a table number');

  // Done: back to the attract screen for the next customer.
  await k(page, 'ko-done').click();
  await expect(scene(page, '.ps-attract')).toBeVisible();
  await expect(page.locator('#preview .dv-ticket')).toHaveCount(0);
});

test('kiosk-order: left alone, it asks «Are you still there?» and «Start over» clears the order', async ({ page }) => {
  // The kiosk's clock is Playwright's: 30 s of no touch pass at once, then the countdown's 1 s steps.
  await page.clock.install();
  await open(page);
  await k(page, 'ko-lang-en').click();
  await k(page, 'ko-where-out').click();
  await k(page, 'ko-cat-sides').click();
  await k(page, 'ko-tile-fries').click();
  await k(page, 'ko-add').click();
  await expect(scene(page, '.ko-cart-n')).toHaveText('1');

  await page.clock.fastForward(31000);
  const idle = k(page, 'ko-idle');
  await expect(idle).toBeVisible();
  await expect(idle).toContainText('Are you still there?');
  const before = await scene(page, '.ps-idle-n').textContent();
  await page.clock.fastForward(3000);
  await expect(scene(page, '.ps-idle-n')).not.toHaveText(before);

  await k(page, 'ko-idle-end').click();
  await expect(idle).toHaveCount(0);
  await expect(scene(page, '.ps-attract')).toBeVisible();
  // A new order starts empty.
  await k(page, 'ko-lang-en').click();
  await k(page, 'ko-where-in').click();
  await expect(scene(page, '.ko-cart-n')).toHaveCount(0);
  await expect(k(page, 'ko-review')).toBeDisabled();
});

test('kiosk-order: Help makes the text larger and calls a staff member', async ({ page }) => {
  await open(page, 'kiosk-order', 'ar');
  await k(page, 'ko-lang-ar').click();
  await k(page, 'ko-where-in').click();
  await k(page, 'ko-help').click();
  await expect(k(page, 'ko-helpbox')).toBeVisible();
  await k(page, 'ko-big').click();
  await expect(k(page, 'ko-big')).toHaveAttribute('aria-checked', 'true');
  await expect(scene(page, '.ps-screen')).toHaveClass(/ko-big/);
  await k(page, 'ko-staff').click();
  await expect(k(page, 'ko-helpbox')).toHaveCount(0);
  await expect(k(page, 'ko-toast')).toContainText('أبلغنا الفريق');
  await expect(k(page, 'ko-help')).toBeFocused();
});
