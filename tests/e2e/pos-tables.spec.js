// The restaurant's server station (catalog plan, phase 7, batch 2; picker/scenes/pos-tables.js): the floor plan of a
// sit-down restaurant on the counter's screen. Its main paths: open a table, add a dish with a note for the kitchen
// and send it; split a bill evenly and pay both parts (cash, then card on the reader), after which the table is free;
// seat guests at a free table.
'use strict';
const { test, expect } = require('./stage-test.js');
const path = require('path');
const { pathToFileURL } = require('url');

const PAGE = pathToFileURL(path.join(__dirname, '../../picker/index.html')).href;

async function open(page, name = 'pos-tables', lang = 'ar', width = 1440, height = 900) {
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

test('pos-tables: open a table, add a dish with a note, and send it to the kitchen', async ({ page }) => {
  await open(page);
  // Table 4 starts with two dishes not yet sent, and says so on the plan.
  await expect(k(page, 'pt-t-4')).toHaveAttribute('aria-label', /لم يُرسل للمطبخ/);
  await k(page, 'pt-t-4').click();
  await expect(k(page, 'pt-back')).toBeVisible();
  await expect(page.locator('#preview .pt-line--new')).toHaveCount(2);

  // A dessert from the menu: a new line, not sent.
  await k(page, 'pt-cat-2').click();
  await k(page, 'pt-tile-kunafa').click();
  const fresh = page.locator('#preview .pt-line--new').filter({ hasText: 'كنافة' });
  await expect(fresh).toHaveCount(1);
  await expect(fresh).toContainText('لم يُرسل');

  // Its note: a quick chip and a typed word.
  await fresh.locator('[data-k^="pt-note-"]').click();
  await expect(k(page, 'pt-note')).toBeVisible();
  await k(page, 'pt-chip-0').click();
  await expect(k(page, 'pt-chip-0')).toHaveAttribute('aria-pressed', 'true');
  await k(page, 'pt-note-text').fill('للطفل');
  await k(page, 'pt-note-save').click();
  await expect(k(page, 'pt-note')).toHaveCount(0);
  await expect(fresh).toContainText('بدون بصل، للطفل');

  // Send: every new line is marked sent with the time, and a toast says so.
  await expect(k(page, 'pt-send')).toContainText(/[3٣]/);
  await k(page, 'pt-send').click();
  await expect(page.locator('#preview .pt-line--new')).toHaveCount(0);
  await expect(page.locator('#preview .pt-line').filter({ hasText: 'كنافة' })).toContainText('أُرسل');
  await expect(k(page, 'pt-toast')).toContainText('أُرسل للمطبخ');
  await expect(k(page, 'pt-send')).toBeDisabled();

  // A sent dish is voided only with a reason, and stays on the order struck through.
  const kabsa = page.locator('#preview .pt-line').filter({ hasText: 'كبسة لحم' });
  await kabsa.locator('[data-k^="pt-void-"]').click();
  await expect(k(page, 'pt-void-go')).toBeDisabled();
  await k(page, 'pt-reason-2').click();
  await k(page, 'pt-void-go').click();
  await expect(kabsa).toHaveClass(/pt-line--void/);
  await expect(kabsa).toContainText('أُدخل بالخطأ');

  // Back to the plan: no count of unsent dishes on table 4 any more.
  await k(page, 'pt-back').click();
  await expect(k(page, 'pt-t-4')).not.toHaveAttribute('aria-label', /لم يُرسل للمطبخ/);
});

test('pos-tables: split the bill evenly and pay both parts, then the table is free', async ({ page }) => {
  await open(page, 'pos-tables', 'en');
  await expect(k(page, 'pt-t-7')).toContainText('Waiting for bill');
  await k(page, 'pt-t-7').click();
  // A table waiting for the bill opens on its bill.
  await expect(k(page, 'pt-view-bill')).toHaveAttribute('aria-selected', 'true');
  await k(page, 'pt-split-even').click();
  await expect(page.locator('#preview .pt-part')).toHaveCount(2);

  // Guest 1 pays cash: the exact amount, no change.
  await k(page, 'pt-part-1-cash').click();
  await expect(k(page, 'pt-pay')).toBeVisible();
  await expect(k(page, 'pt-pay-go')).toBeDisabled();
  await k(page, 'pt-quick-0').click();
  await expect(scene(page, '.pt-pay-change')).toContainText('Change to give');
  await k(page, 'pt-pay-go').click();
  await expect(k(page, 'pt-pay')).toHaveCount(0);
  await expect(k(page, 'pt-part-1-paid')).toContainText('Paid in cash');
  // The split is fixed once payment has started.
  await expect(k(page, 'pt-split-one')).toBeDisabled();

  // Guest 2 pays by card: the reader asks for the card, then approves.
  await k(page, 'pt-part-2-card').click();
  await k(page, 'pt-pay-go').click();
  await expect(page.locator('#preview .dv-reader--wait')).toHaveCount(1);
  await expect(page.locator('#preview .dv-reader-text')).toContainText('Present card');
  await expect(page.locator('#preview .dv-reader--ok')).toHaveCount(1, { timeout: 5000 });
  await expect(page.locator('#preview .dv-reader-text')).toContainText('Approved');

  // Everything paid: the receipt, and the table is free again.
  await expect(k(page, 'pt-receipt')).toBeVisible({ timeout: 5000 });
  await expect(scene(page, '.ps-receipt')).toContainText('Mixed grill');
  await k(page, 'pt-done').click();
  await expect(k(page, 'pt-receipt')).toHaveCount(0);
  await expect(k(page, 'pt-t-7')).toContainText('Free');
  await expect(k(page, 'pt-t-7')).toBeFocused();
});

test('pos-tables: seat guests at a free table', async ({ page }) => {
  await open(page);
  await expect(k(page, 'pt-t-5')).toContainText('متاحة');
  await k(page, 'pt-t-5').click();
  await expect(k(page, 'pt-seat')).toBeVisible();
  await expect(k(page, 'pt-seat-t-5')).toHaveAttribute('aria-checked', 'true');
  // Two guests to start with; make it five. A two-seat table is then too small.
  await k(page, 'pt-seat-g-more').click();
  await k(page, 'pt-seat-g-more').click();
  await k(page, 'pt-seat-g-more').click();
  await expect(k(page, 'pt-seat-t-1')).toBeDisabled();
  await k(page, 'pt-seat-go').click();
  await expect(k(page, 'pt-seat')).toHaveCount(0);
  await expect(k(page, 'pt-t-5')).toContainText('جالسون');
  await expect(k(page, 'pt-t-5')).toContainText(/[5٥] ضيوف/);
  await expect(k(page, 'pt-toast')).toContainText(/طاولة [5٥]/);

  // The main key seats guests at the best free table that fits them.
  await k(page, 'pt-seat-cta').click();
  await expect(k(page, 'pt-seat-t-1')).toHaveAttribute('aria-checked', 'true');
  await page.keyboard.press('Escape');
  await expect(k(page, 'pt-seat')).toHaveCount(0);
  await expect(k(page, 'pt-seat-cta')).toBeFocused();
});
