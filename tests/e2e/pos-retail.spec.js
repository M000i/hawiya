// The shop's checkout counter (pos-retail, catalog plan phase 7, batch 2): an item added by its code (and the error for
// a code no item has), a cash payment that gives change and ends on the receipt, and an order held and brought back.
'use strict';
const { test, expect } = require('./stage-test.js');
const path = require('path');
const { pathToFileURL } = require('url');

const PAGE = pathToFileURL(path.join(__dirname, '../../picker/index.html')).href;

async function open(page, name = 'pos-retail', lang = 'en', width = 1440, height = 900) {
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
// The quantity on the order line that holds the item whose name key is given.
const qty = (page, line) =>
  page.locator('#preview .ps-line', { has: page.locator(`[data-k="${line}"]`) }).locator('.ps-step-n');

test('pos-retail: a code adds its item, an unknown code says so, and a weighed item is added from the scale', async ({
  page
}) => {
  await open(page);
  // The start: three lines (the coffee once), online, no dialog.
  await expect(page.locator('#preview .ps-line')).toHaveCount(3);
  await expect(qty(page, 'pr-line-l3')).toHaveText('1');
  await expect(page.locator('#preview .ps-modal')).toHaveCount(0);
  // The coffee's barcode, typed and Enter: one more coffee on its line.
  await k(page, 'pr-code').fill('6281000010021');
  await k(page, 'pr-code').press('Enter');
  await expect(qty(page, 'pr-line-l3')).toHaveText('2');
  await expect(k(page, 'pr-code')).toHaveValue('');
  // A code no item has: the error next to the field, and the field marked.
  await k(page, 'pr-code').fill('12345');
  await k(page, 'pr-code').press('Enter');
  await expect(k(page, 'pr-code-err')).toContainText('12345');
  await expect(k(page, 'pr-code')).toHaveAttribute('aria-invalid', 'true');
  await expect(page.locator('#preview .ps-line')).toHaveCount(3);
  // The item code of dates sold by weight, on the pad, then Add: the scale settles and the line is added by weight.
  await k(page, 'pr-pad-clear').click();
  for (const d of ['1', '0', '1']) await k(page, `pr-pad-${d}`).click();
  await k(page, 'pr-add').click();
  await expect(k(page, 'pr-weigh')).toBeVisible();
  await expect(k(page, 'pr-weigh-add')).toBeEnabled({ timeout: 5000 });
  await k(page, 'pr-weigh-add').click();
  await expect(k(page, 'pr-weigh')).toHaveCount(0);
  await expect(page.locator('#preview .ps-line')).toHaveCount(4);
  await expect(page.locator('#preview .ps-line').last()).toContainText('1.250 kg');
});

test('pos-retail: paying cash gives the change and ends on the receipt', async ({ page }) => {
  await open(page);
  // F9 opens Pay; cash is chosen; 250 on the pad for 211 due.
  await k(page, 'pr-code').focus();
  await page.keyboard.press('F9');
  await expect(k(page, 'pr-paym')).toBeVisible();
  await expect(k(page, 'pr-method-cash')).toHaveAttribute('aria-checked', 'true');
  await expect(k(page, 'pr-done')).toBeDisabled();
  for (const d of ['2', '5', '0']) await k(page, `pr-cash-${d}`).click();
  await expect(k(page, 'pr-given')).toHaveValue('250');
  await expect(k(page, 'pr-change')).toContainText('Change due');
  await expect(k(page, 'pr-change')).toContainText('39');
  await k(page, 'pr-done').click();
  // The receipt: the simplified tax invoice with what was paid and the change; New sale starts an empty order.
  await expect(k(page, 'pr-rcpt')).toBeVisible();
  const receipt = scene(page, '.ps-receipt');
  await expect(receipt).toContainText('Simplified tax invoice');
  await expect(receipt).toContainText('Paid · Cash');
  await expect(receipt.locator('.ps-rc-pay')).toContainText('39');
  await k(page, 'pr-new').click();
  await expect(k(page, 'pr-rcpt')).toHaveCount(0);
  await expect(scene(page, '.ps-empty')).toBeVisible();
  await expect(k(page, 'pr-pay')).toBeDisabled();
  await expect(scene(page, '.pr-title')).toHaveText('Order #0155');
});

test('pos-retail: an order is held under a label, a new one starts, and it comes back from the held list', async ({
  page
}) => {
  await open(page);
  await expect(k(page, 'pr-held')).toHaveAttribute('aria-label', 'Held orders: 1');
  await k(page, 'pr-hold').click();
  await expect(k(page, 'pr-holdm')).toBeVisible();
  await k(page, 'pr-hold-label').fill('Abu Fahad, back soon');
  await k(page, 'pr-hold-go').click();
  // A new, empty order; the count says two held orders.
  await expect(k(page, 'pr-holdm')).toHaveCount(0);
  await expect(scene(page, '.ps-empty')).toBeVisible();
  await expect(scene(page, '.pr-title')).toHaveText('Order #0155');
  await expect(k(page, 'pr-held')).toHaveAttribute('aria-label', 'Held orders: 2');
  await expect(scene(page, '.ps-toast')).toContainText('Abu Fahad, back soon');
  // The held list: the order by its label, brought back with its three lines.
  await k(page, 'pr-held').click();
  await expect(k(page, 'pr-heldm')).toBeVisible();
  const row = page.locator('#preview .pr-held-row', { hasText: 'Abu Fahad, back soon' });
  await expect(row).toContainText('#0154');
  await row.locator('button').click();
  await expect(k(page, 'pr-heldm')).toHaveCount(0);
  await expect(page.locator('#preview .ps-line')).toHaveCount(3);
  await expect(scene(page, '.pr-title')).toHaveText('Order #0154');
  await expect(k(page, 'pr-held')).toHaveAttribute('aria-label', 'Held orders: 1');
});
