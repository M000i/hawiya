// The dashboard example works like a real back office (owner's request, 2026-11-30: «as if it were a real
// experience»; picker/scenes/dashboard.js): its pages, filters, panels, dialogs and menus do what they show, what the
// user did survives a new identity and a language switch, and every opened state fits a phone's preview.
'use strict';
const { test, expect } = require('./stage-test.js');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { pathToFileURL } = require('url');

const PAGE = pathToFileURL(path.join(__dirname, '../../picker/index.html')).href;
const box = { self: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../../picker/scenes/dashboard.js'), 'utf8'), box);
const TEXT = box.self.Hawiya.scenes.dashboard.text;
const AR = TEXT.ar;
const EN = TEXT.en;

function watchErrors(page) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error' && !/fonts\.googleapis|ERR_|net::|Failed to load resource/.test(m.text()))
      errors.push(m.text());
  });
  return errors;
}
async function open(page, lang) {
  await page.route('https://fonts.googleapis.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'text/css', body: '' })
  );
  await page.goto(PAGE);
  if (lang === 'en') await page.locator('[data-preview-lang="en"]').click();
  await page.locator('[data-preview-scene="dashboard"]').click();
}
const scene = (page) => page.locator('#preview');
const k = (page, key) => scene(page).locator(`[data-k="${key}"]`);
const rows = (page) => scene(page).locator('.sc-table tbody tr[data-row]');
const toast = (page) => scene(page).locator('.sc-toast');
// Nothing stands out of the scene's box, nor makes the scene or the page scroll sideways.
const sideways = (page) =>
  page.evaluate(() => {
    const wrap = document.getElementById('preview').shadowRoot.querySelector('.scene');
    const r0 = wrap.getBoundingClientRect();
    let out = 0;
    wrap.querySelectorAll('*').forEach((n) => {
      const r = n.getBoundingClientRect();
      if (r.width) out = Math.max(out, r0.left - r.left, r.right - r0.right);
    });
    const d = document.documentElement;
    return Math.max(Math.round(out), wrap.scrollWidth - wrap.clientWidth, d.scrollWidth - d.clientWidth);
  });

test('overview: the period switch changes the numbers and the chart; the bars say their value; the warning closes', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  const first = scene(page).locator('.sc-kpi strong').first();
  await expect(first).toHaveText('48,250');
  await k(page, 'period-0').click();
  await expect(first).toHaveText('1,840');
  await expect(k(page, 'period-0')).toHaveAttribute('aria-pressed', 'true');
  await expect(scene(page).locator('.sc-chart h3')).toHaveText(AR.overview.chart.titles[0]);
  await expect(k(page, 'bar-0')).toHaveAccessibleName(new RegExp('^' + AR.overview.chart.labels[0][0]));
  await k(page, 'period-2').click();
  await expect(scene(page).locator('.sc-month')).toHaveCount(6);
  await expect(scene(page).locator('.sc-alert')).toBeVisible();
  await k(page, 'alert-close').click();
  await expect(scene(page).locator('.sc-alert')).toHaveCount(0);
  // «New report» goes to the reports page.
  await k(page, 'new-report').click();
  await expect(scene(page).locator('.sc-top h2')).toHaveText(AR.reports.title);
  await expect(k(page, 'nav-reports')).toHaveAttribute('aria-current', 'page');
  expect(errors).toEqual([]);
});

test('orders: search, tabs, sorting, ticks with a bulk delete that can be undone, paging, and the order panel', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'nav-orders').click();
  await expect(rows(page)).toHaveCount(5);
  await expect(scene(page).locator('.sc-pager')).toContainText('14');
  // Paging.
  await k(page, 'pg-next').click();
  await expect(k(page, 'pg-1')).toHaveAttribute('aria-current', 'page');
  await k(page, 'pg-2').click();
  await expect(rows(page)).toHaveCount(4);
  await expect(k(page, 'pg-next')).toBeDisabled();
  await k(page, 'pg-0').click();
  // Search (typed into the page's own field; the caret stays while the list redraws).
  await k(page, 'orders-q').click();
  await page.keyboard.type('نورة');
  await expect(rows(page)).toHaveCount(1);
  await expect(rows(page).first()).toContainText('نورة القحطاني');
  await expect(k(page, 'orders-q')).toBeFocused();
  await k(page, 'orders-q').fill('zzz');
  await expect(scene(page).locator('.sc-empty')).toContainText(AR.orders.none[0]);
  await k(page, 'clear-q').click();
  // Status tabs filter, with counts.
  await k(page, 'otab-3').click();
  await expect(rows(page)).toHaveCount(2);
  await expect(k(page, 'otab-3')).toContainText('2');
  await k(page, 'otab-0').click();
  // Sorting by amount, then the other way.
  await k(page, 'sort-amount').click();
  const amounts = () =>
    scene(page)
      .locator('.sc-table td[data-col="amount"]')
      .evaluateAll((l) => l.map((c) => Number(c.querySelector('.hw-money-n').textContent.replace(/,/g, ''))));
  let a = await amounts();
  expect(a).toEqual([...a].sort((x, y) => x - y));
  await k(page, 'sort-amount').click();
  a = await amounts();
  expect(a).toEqual([...a].sort((x, y) => y - x));
  await k(page, 'sort-id').click();
  await k(page, 'sort-id').click();
  // Select the page, delete, undo.
  await k(page, 'pick-all').click();
  await expect(scene(page).locator('.sc-bulk')).toContainText('5');
  await k(page, 'bulk-remove').click();
  await expect(scene(page).locator('[role="alertdialog"]')).toBeVisible();
  await k(page, 'confirm-yes').click();
  await expect(scene(page).locator('.sc-pager')).toContainText('9');
  await expect(toast(page)).toContainText('5');
  await k(page, 'toast-undo').click();
  await expect(scene(page).locator('.sc-pager')).toContainText('14');
  // A row opens its order: items, totals, steps; completing it changes its status.
  await rows(page).filter({ hasText: '1055' }).locator('td').nth(2).click();
  const panel = scene(page).locator('.sc-side-panel');
  await expect(panel).toBeVisible();
  await expect(panel).toHaveAttribute('role', 'dialog');
  await expect(panel.locator('h3')).toContainText('1055');
  await expect(panel.locator('.sc-lines li[data-total="true"]')).toContainText(AR.order.total);
  await expect(k(page, 'panel-close')).toBeFocused();
  await k(page, 'order-done').click();
  await expect(panel.locator('.sc-pill')).toHaveText(AR.statuses.done);
  await expect(toast(page)).toContainText('1055');
  // Esc closes it, and the focus goes back to the order's key.
  await page.keyboard.press('Escape');
  await expect(panel).toHaveCount(0);
  await expect(k(page, 'open-1055')).toBeFocused();
  expect(errors).toEqual([]);
});

// Amounts, the orders' days and the phone number follow the identity's locale (core/locale.js): the modern one
// (the starting identity) writes the riyal sign, the Gregorian calendar and +966; the classic one «ر.س», Eastern
// Arabic digits, the Hijri calendar and a local number.
test('money, dates and the phone number follow the identity locale', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'nav-orders').click();
  const cell = (col) => rows(page).first().locator(`td[data-col="${col}"]`);
  await expect(cell('amount').locator('.hw-money svg.hw-riyal')).toHaveCount(1);
  const day = await cell('date').textContent();
  expect(day).toMatch(/^\d+ /);
  await k(page, 'open-1056').click();
  await expect(scene(page).locator('.sc-side-panel .sc-lines li[data-total="true"] .hw-money')).toHaveCount(1);
  await page.keyboard.press('Escape');
  await page.evaluate(() =>
    window.Hawiya.state.change((c) => {
      c.selections.locale = { template: 'locale-sa-classic' };
    })
  );
  await expect(cell('date')).not.toHaveText(day);
  await expect(cell('date')).toHaveText(/^[٠-٩]+ /);
  await expect(cell('amount').locator('.hw-money')).toHaveText(/^[٠-٩٬]+ ر\.س$/);
  await k(page, 'nav-settings').click();
  await expect(k(page, 'acc-phone')).toHaveValue('٠٥٥ ١٢٣ ٤٥٦٧');
  expect(errors).toEqual([]);
});

test('a new order: the dialog checks its fields, then the order is first in the list', async ({ page }) => {
  await open(page);
  await k(page, 'nav-orders').click();
  await k(page, 'new-order').click();
  const dialog = scene(page).locator('.sc-modal[role="dialog"]');
  await expect(dialog).toBeVisible();
  await expect(k(page, 'no-who')).toBeFocused();
  await k(page, 'no-add').click();
  await expect(dialog.locator('.sc-error')).toHaveCount(2);
  await expect(k(page, 'no-who')).toHaveAttribute('aria-invalid', 'true');
  await k(page, 'no-who').fill('هند');
  await k(page, 'no-amount').fill('٢٥٠');
  await k(page, 'no-add').click();
  await expect(dialog).toHaveCount(0);
  await expect(rows(page).first()).toContainText('1057');
  await expect(rows(page).first()).toContainText('هند');
  await expect(toast(page)).toContainText('1057');
  // Esc in an open dialog closes it, not the example.
  await k(page, 'new-order').click();
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(k(page, 'new-order')).toBeFocused();
});

test('customers, reports and settings work, and what was done survives a new identity and a language switch', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  // Customers: segments, list view, a profile with a note.
  await k(page, 'nav-customers').click();
  await expect(scene(page).locator('.sc-person')).toHaveCount(14);
  await k(page, 'seg-2').click();
  await expect(scene(page).locator('.sc-person')).toHaveCount(3);
  await k(page, 'view-1').click();
  await expect(scene(page).locator('.sc-table tbody tr')).toHaveCount(3);
  await k(page, 'cust-4').click();
  await k(page, 'cust-note').fill('يفضّل التوصيل مساءً');
  await page.keyboard.press('Escape');
  await k(page, 'cust-4').click();
  await expect(k(page, 'cust-note')).toHaveValue('يفضّل التوصيل مساءً');
  await page.keyboard.press('Escape');
  // Reports: ranges, the export takes a moment and says it is done.
  await k(page, 'nav-reports').click();
  await k(page, 'range-3').click();
  await expect(scene(page).locator('.sc-month')).toHaveCount(4);
  await k(page, 'export-report').click();
  await expect(k(page, 'export-report')).toHaveText(AR.ui.exporting);
  await expect(toast(page)).toContainText(AR.toasts.exported);
  // Settings: account checks, a team invite, a switch, the store's delete needs its name.
  await k(page, 'nav-settings').click();
  await k(page, 'acc-email').fill('sara@');
  await k(page, 'acc-save').click();
  await expect(k(page, 'acc-email')).toHaveAttribute('aria-invalid', 'true');
  await k(page, 'acc-email').fill('sara@example.com');
  await k(page, 'acc-save').click();
  await expect(toast(page)).toContainText(AR.toasts.saved);
  await k(page, 'stab-1').click();
  await k(page, 'invite').click();
  await k(page, 'inv-email').fill('new@example.com');
  await k(page, 'inv-send').click();
  await expect(scene(page).locator('.sc-list')).toContainText('new@example.com');
  await expect(scene(page).locator('.sc-list')).toContainText(AR.settings.team.pending);
  await k(page, 'stab-2').click();
  await expect(k(page, 'notify-2')).toHaveAttribute('aria-checked', 'false');
  await k(page, 'notify-2').click();
  await expect(k(page, 'notify-2')).toHaveAttribute('aria-checked', 'true');
  await k(page, 'stab-4').click();
  await k(page, 'danger-1').click();
  await expect(k(page, 'store-delete')).toBeDisabled();
  const brand = await page.evaluate(() => window.Hawiya.state.identity().name);
  await k(page, 'confirm-name').fill(brand);
  await expect(k(page, 'store-delete')).toBeEnabled();
  await k(page, 'store-cancel').click();
  await k(page, 'stab-2').click();

  // A new identity, then English: the same page, tab and switch.
  await page.locator('[data-identity="warm-friendly"]').click();
  await expect(k(page, 'nav-settings')).toHaveAttribute('aria-current', 'page');
  await expect(k(page, 'notify-2')).toHaveAttribute('aria-checked', 'true');
  await page.locator('[data-preview-lang="en"]').click();
  await expect(k(page, 'stab-2')).toHaveAttribute('aria-selected', 'true');
  await expect(k(page, 'notify-2')).toHaveAttribute('aria-checked', 'true');
  await expect(scene(page).locator('.sc-top h2')).toHaveText(EN.settings.title);
  await k(page, 'stab-1').click();
  await expect(scene(page).locator('.sc-list')).toContainText('new@example.com');
  await expect(scene(page).locator('.sc-list')).toContainText(EN.settings.team.pending);
  expect(errors).toEqual([]);
});

test('the header: alerts read and lead to their page, signing out shows the sign-in page and back (English)', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page, 'en');
  await expect(k(page, 'pop-alerts')).toContainText('3');
  await k(page, 'pop-alerts').click();
  await expect(k(page, 'pop-alerts')).toHaveAttribute('aria-expanded', 'true');
  await k(page, 'mark-read').click();
  await expect(scene(page).locator('.sc-dot')).toHaveCount(0);
  await k(page, 'alert-0').click();
  await expect(scene(page).locator('.sc-side-panel h3')).toContainText('1056');
  await page.keyboard.press('Escape');
  // The header search jumps to the orders.
  await k(page, 'search').click();
  await page.keyboard.type('Dana');
  await expect(k(page, 'nav-orders')).toHaveAttribute('aria-current', 'page');
  await expect(rows(page)).toHaveCount(1);
  // A click outside closes the account menu.
  await k(page, 'pop-me').click();
  await expect(scene(page).locator('.sc-pop[role="menu"]')).toBeVisible();
  await scene(page).locator('.sc-top h2').click();
  await expect(scene(page).locator('.sc-pop[role="menu"]')).toHaveCount(0);
  await k(page, 'pop-me').click();
  await k(page, 'me-out').click();
  await expect(scene(page).locator('.sc-signin h2')).toHaveText(EN.signIn.title);
  await k(page, 'in-go').click();
  await expect(k(page, 'in-pass')).toHaveAttribute('aria-invalid', 'true');
  await k(page, 'in-pass').fill('secret');
  await k(page, 'in-go').click();
  await expect(scene(page).locator('.sc-signin')).toHaveCount(0);
  await expect(toast(page)).toContainText(EN.toasts.welcome);
  // Folding the side menu leaves its icons, named.
  await k(page, 'fold').click();
  await expect(scene(page).locator('.sc-dash')).toHaveAttribute('data-folded', 'true');
  await expect(k(page, 'nav-reports')).toHaveAccessibleName(EN.pages.reports);
  expect(errors).toEqual([]);
});

test('at 375 px every page and every opened panel, dialog and menu fits, in both languages', async ({ page }) => {
  test.setTimeout(90000);
  await page.setViewportSize({ width: 375, height: 800 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const errors = watchErrors(page);
  await open(page);
  const seen = [];
  const check = async (what) => seen.push([what, await sideways(page)]);
  for (const lang of ['ar', 'en']) {
    await page.locator(`[data-preview-lang="${lang}"]`).click();
    await page.evaluate(() => window.Hawiya.preview.reset('dashboard'));
    await check(lang + ' overview');
    await k(page, 'pop-alerts').click();
    await check(lang + ' alerts');
    await k(page, 'pop-me').click();
    await check(lang + ' account');
    await k(page, 'pop-me').click();
    await k(page, 'fold').click();
    await expect(scene(page).locator('.sc-drawer')).toBeVisible();
    await check(lang + ' drawer');
    await k(page, 'drawer-orders').click();
    await check(lang + ' orders');
    await k(page, 'otab-4').click();
    await check(lang + ' orders, a tab');
    await k(page, 'otab-0').click();
    await k(page, 'open-1056').click();
    await check(lang + ' order panel');
    await k(page, 'order-remove').click();
    await check(lang + ' confirm');
    await page.keyboard.press('Escape');
    await page.keyboard.press('Escape');
    await k(page, 'new-order').click();
    await k(page, 'no-add').click();
    await check(lang + ' new order with errors');
    await page.keyboard.press('Escape');
    for (const p of ['customers', 'reports', 'settings']) {
      await k(page, 'fold').click();
      await k(page, 'drawer-' + p).click();
      await check(lang + ' ' + p);
    }
    for (let i = 1; i <= 4; i++) {
      await k(page, 'stab-' + i).click();
      await check(lang + ' settings tab ' + i);
    }
    await k(page, 'danger-1').click();
    await check(lang + ' delete store');
    await page.keyboard.press('Escape');
    await k(page, 'fold').click();
    await k(page, 'drawer-customers').click();
    await k(page, 'cust-0').click();
    await check(lang + ' customer panel');
    await page.keyboard.press('Escape');
    await k(page, 'pop-me').click();
    await k(page, 'me-out').click();
    await check(lang + ' sign-in');
  }
  expect(seen.filter((s) => s[1] > 0)).toEqual([]);
  expect(errors).toEqual([]);
});
