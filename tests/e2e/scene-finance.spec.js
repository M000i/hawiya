// The finance example works like a small business's real money dashboard (owner's request, 2026-11-30: five
// examples per project type, «an experience close to 100%»; picker/scenes/finance.js): the accounts change the
// figures, the month picker, the chart legend and the ring of categories work, budgets are edited with checks and
// warn, transactions are searched, filtered, sorted, re-categorised, deleted with undo and opened in a panel, a new
// transaction is checked, a bill is paid from the balance, an invoice's lines add up with VAT, the pages switch, and
// it all holds in both languages and fits a phone in every state opened here.
'use strict';
const { test, expect } = require('./stage-test.js');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { pathToFileURL } = require('url');

const PAGE = pathToFileURL(path.join(__dirname, '../../picker/index.html')).href;
const box = { self: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../../picker/scenes/finance.js'), 'utf8'), box);
const TEXT = box.self.Hawiya.scenes.finance.text;
const AR = TEXT.ar;
const EN = TEXT.en;
const LOCALE = require('../../picker/js/core/locale.js');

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
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.route('https://fonts.googleapis.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'text/css', body: '' })
  );
  await page.goto(PAGE);
  await page.locator('#project-type').selectOption('dashboard');
  if (lang === 'en') await page.locator('[data-preview-lang="en"]').click();
  else await page.locator('[data-preview-lang="ar"]').click();
  await page.locator('[data-preview-scene="finance"]').click();
}
const scene = (page) => page.locator('#preview');
const k = (page, key) => scene(page).locator(`[data-k="${key}"]`);
const rows = (page) => scene(page).locator('.fn-table:not(.fn-itable) tbody tr[data-row]');
const irows = (page) => scene(page).locator('.fn-itable tbody tr[data-row]');
const toast = (page) => scene(page).locator('.fn-toast');
const pager = (page) => scene(page).locator('.fn-pager > span');
// An amount in riyals as the starting identity's locale writes it (core/locale.js): the riyal sign, an image
// without text, beside the number, so the text is the number alone.
const money = (n) => n;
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
const total = async (page) => Number((await pager(page).textContent()).split(' ').pop().replace(/\D/g, ''));

test('overview: the accounts change the figures; the month picker, the legend and the ring of categories work', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  const balance = k(page, 'balance');
  await expect(balance).toHaveText(money('412,450'));
  await expect(k(page, 'acct-all')).toHaveAttribute('aria-pressed', 'true');
  const income = k(page, 'kpi-0').locator('strong');
  await expect(income).toHaveText(money('77,960'));
  // Each account has its own balance and figures.
  await k(page, 'acct-current').click();
  await expect(balance).toHaveText(money('179,420'));
  await expect(k(page, 'acct-current')).toHaveAttribute('aria-pressed', 'true');
  await expect(income).toHaveText(money('77,200'));
  await k(page, 'acct-card').click();
  await expect(balance).toHaveText(money('11,045'));
  await expect(scene(page).locator('.fn-hero')).toContainText(AR.overview.owed.split(' {d}')[0]);
  await expect(income).toHaveText(money('0'));
  await k(page, 'acct-savings').click();
  await expect(balance).toHaveText(money('244,075'));
  await expect(scene(page).locator('.fn-panel')).toContainText([AR.overview.donut[3]]);
  await k(page, 'acct-all').click();
  // The month picker: the keys step a month, the menu picks one; the figures follow.
  await expect(k(page, 'month-next')).toBeDisabled();
  await k(page, 'month-prev').click();
  await expect(k(page, 'pop-month')).toHaveText(/أكتوبر/);
  await expect(balance).not.toHaveText(money('412,450'));
  await k(page, 'pop-month').click();
  await expect(k(page, 'pop-month')).toHaveAttribute('aria-expanded', 'true');
  await k(page, 'mo-2').click();
  await expect(k(page, 'pop-month')).toHaveText(/أغسطس/);
  // A bar's column says its values, and a click picks its month.
  await expect(k(page, 'bar-5')).toHaveAccessibleName(/^نوفمبر 2026/);
  await k(page, 'bar-5').click();
  await expect(k(page, 'pop-month')).toHaveText(/نوفمبر/);
  await expect(k(page, 'bar-5')).toHaveAttribute('aria-pressed', 'true');
  // The legend hides and shows a series.
  const bars = scene(page).locator('.fn-r');
  await expect(bars).toHaveCount(12);
  await k(page, 'legend-1').click();
  await expect(k(page, 'legend-1')).toHaveAttribute('aria-pressed', 'false');
  await expect(bars).toHaveCount(6);
  await k(page, 'legend-0').click();
  await expect(bars).toHaveCount(0);
  await expect(scene(page).locator('.fn-empty-chart')).toHaveText(AR.overview.pickSeries);
  await k(page, 'legend-0').click();
  await k(page, 'legend-1').click();
  await expect(bars).toHaveCount(12);
  // The ring's centre: the total, then the category under the pointer, then the chosen one.
  const centre = k(page, 'centre');
  await expect(centre).toContainText(money('58,465'));
  await k(page, 'cat-rent').hover();
  await expect(centre).toContainText(AR.cats.rent);
  await expect(centre).toContainText(money('9,500'));
  await k(page, 'cat-payroll').click();
  await expect(k(page, 'cat-payroll')).toHaveAttribute('aria-pressed', 'true');
  await page.mouse.move(0, 0);
  await expect(centre).toContainText(money('31,500'));
  await expect(centre).toContainText(AR.cats.payroll);
  // «See the transactions» opens them, filtered to that category.
  await k(page, 'cat-view').click();
  await expect(k(page, 'nav-transactions')).toHaveAttribute('aria-current', 'page');
  await expect(k(page, 'f-cat')).toHaveValue('payroll');
  await expect(rows(page)).toHaveCount(1);
  expect(errors).toEqual([]);
});

test('budgets: warnings, an edit in place with a checked number, and the savings goal', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'nav-budgets').click();
  await expect(scene(page).locator('.fn-top h2')).toHaveText(AR.pages.budgets);
  await expect(k(page, 'bstate-marketing')).toHaveAttribute('data-tone', 'over');
  await expect(k(page, 'bstate-software')).toHaveAttribute('data-tone', 'near');
  await expect(k(page, 'bstate-travel')).toHaveAttribute('data-tone', 'ok');
  await k(page, 'bedit-marketing').click();
  await expect(k(page, 'bin-marketing')).toBeFocused();
  await k(page, 'bin-marketing').fill('abc');
  await k(page, 'bsave-marketing').click();
  await expect(k(page, 'bin-marketing')).toHaveAttribute('aria-invalid', 'true');
  await expect(scene(page).locator('.fn-brow .fn-error')).toHaveText(AR.ui.badAmount);
  await k(page, 'bin-marketing').fill('٨٠٠٠');
  await page.keyboard.press('Enter');
  await expect(k(page, 'bstate-marketing')).toHaveAttribute('data-tone', 'near');
  await expect(toast(page)).toContainText(AR.cats.marketing);
  await expect(k(page, 'bedit-marketing')).toBeFocused();
  await k(page, 'bedit-marketing').click();
  await expect(k(page, 'bin-marketing')).toHaveValue('8000');
  await k(page, 'bin-marketing').fill('10000');
  await k(page, 'bsave-marketing').click();
  await expect(k(page, 'bstate-marketing')).toHaveAttribute('data-tone', 'ok');
  // Esc leaves an edit without saving.
  await k(page, 'bedit-rent').click();
  await k(page, 'bin-rent').fill('1');
  await page.keyboard.press('Escape');
  await expect(k(page, 'bin-rent')).toHaveCount(0);
  await expect(k(page, 'bstate-rent')).toHaveAttribute('data-tone', 'near');
  // The goal: moving money to savings moves the ring and the savings balance, and can be undone.
  await expect(k(page, 'acct-savings')).toContainText('244,075');
  await k(page, 'goal-move').click();
  await expect(k(page, 'acct-savings')).toContainText('249,075');
  await expect(k(page, 'acct-current')).toContainText('174,420');
  await k(page, 'toast-undo').click();
  await expect(k(page, 'acct-savings')).toContainText('244,075');
  expect(errors).toEqual([]);
});

test('transactions: search, filters, sorting, a category per row, bulk delete with undo, and the details panel', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'nav-transactions').click();
  await expect(rows(page)).toHaveCount(8);
  const nov = await total(page);
  expect(nov).toBeGreaterThan(15);
  // Search (typed into the page's field; the caret stays while the list redraws).
  await k(page, 'tx-q').click();
  await page.keyboard.type('الكهرباء');
  await expect(rows(page)).toHaveCount(1);
  await expect(rows(page).first()).toContainText(AR.payees.power);
  await expect(k(page, 'tx-q')).toBeFocused();
  await k(page, 'f-date').selectOption('2');
  await expect(pager(page)).toContainText('11');
  await k(page, 'tx-q').fill('zzz');
  await expect(scene(page).locator('.fn-empty')).toContainText(AR.tx.none[0]);
  await k(page, 'clear-filters').click();
  await k(page, 'f-date').selectOption('0');
  // Type and category filters.
  await k(page, 'f-type').selectOption('1');
  await expect(pager(page)).toContainText('5');
  const signs = await scene(page).locator('.fn-table td[data-col="amount"]').allTextContents();
  expect(signs.every((s) => s.includes('+'))).toBe(true);
  await k(page, 'f-cat').selectOption('services');
  await expect(rows(page)).toHaveCount(1);
  await k(page, 'f-type').selectOption('2');
  await expect(k(page, 'f-cat')).toHaveValue('all');
  // Sorting by amount, then the other way (expenses: the largest first, then the smallest).
  const amounts = () =>
    scene(page)
      .locator('.fn-table td[data-col="amount"]')
      .evaluateAll((l) => l.map((c) => Number(c.textContent.replace(/[^\d.-]/g, '').replace(/\.$/, ''))));
  await k(page, 'sort-amount').click();
  let a = await amounts();
  expect(a).toEqual([...a].sort((x, y) => x - y));
  expect(a[0]).toBe(-31500);
  await k(page, 'sort-amount').click();
  a = await amounts();
  expect(a).toEqual([...a].sort((x, y) => y - x));
  await k(page, 'f-type').selectOption('0');
  await k(page, 'sort-date').click();
  // A row's category changes in place.
  const salaries = rows(page).filter({ hasText: AR.payees.payroll });
  const id = await salaries.getAttribute('data-row');
  await expect(k(page, 'cat-of-' + id)).toHaveValue('payroll');
  await k(page, 'cat-of-' + id).selectOption('other');
  await expect(toast(page)).toContainText(AR.cats.other);
  await expect(k(page, 'cat-of-' + id)).toHaveValue('other');
  // Ticks: the whole page, delete, undo.
  await k(page, 'pick-all').click();
  await expect(scene(page).locator('.fn-bulk')).toContainText('8');
  await k(page, 'bulk-remove').click();
  await expect(pager(page)).toContainText(String(nov - 8));
  await expect(toast(page)).toContainText('8');
  await k(page, 'toast-undo').click();
  await expect(pager(page)).toContainText(String(nov));
  // Two ticks, moved to a category together.
  await rows(page).nth(1).locator('.fn-box').click();
  await rows(page).nth(2).locator('.fn-box').click();
  await expect(scene(page).locator('.fn-bulk strong')).toContainText('2');
  await k(page, 'bulk-cat').selectOption('other');
  await expect(toast(page)).toContainText(AR.cats.other);
  await expect(scene(page).locator('.fn-bulk')).toHaveCount(0);
  // A row opens its details: a receipt to attach, notes; Esc closes it and the focus goes back.
  await k(page, 'tx-q').fill('حملة');
  await expect(rows(page)).toHaveCount(1);
  const adId = await rows(page).first().getAttribute('data-row');
  await rows(page).first().locator('td[data-col="date"]').click();
  const panel = scene(page).locator('.fn-sheet');
  await expect(panel).toHaveAttribute('role', 'dialog');
  await expect(panel.locator('h3')).toHaveText(AR.payees.searchAds);
  await expect(k(page, 'panel-close')).toBeFocused();
  await k(page, 'attach').click();
  await expect(panel.locator('.fn-upload')).toBeVisible();
  await expect(panel.locator('.fn-receipt')).toBeVisible();
  await expect(panel.locator('.fn-receipt')).toContainText(AR.detail.receiptVat);
  await expect(toast(page)).toContainText(AR.toasts.attached);
  await k(page, 'tx-note').fill('حملة الجمعة البيضاء');
  await page.keyboard.press('Escape');
  await expect(panel).toHaveCount(0);
  await expect(k(page, 'open-' + adId)).toBeFocused();
  await expect(rows(page).first()).toContainText(AR.tx.note);
  await expect(rows(page).first()).toContainText(AR.tx.receipt);
  expect(errors).toEqual([]);
});

test('a new transaction: the dialog checks its fields, then the transaction is first, and a recurring one adds a bill', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'nav-transactions').click();
  await k(page, 'add-tx').click();
  const dialog = scene(page).locator('.fn-modal[role="dialog"]');
  await expect(dialog).toBeVisible();
  await expect(k(page, 'add-amount')).toBeFocused();
  await k(page, 'add-go').click();
  await expect(dialog.locator('.fn-error')).toHaveCount(2);
  await expect(k(page, 'add-amount')).toHaveAttribute('aria-invalid', 'true');
  await expect(k(page, 'add-payee')).toHaveAttribute('aria-invalid', 'true');
  await k(page, 'add-amount').fill('٢٥٠');
  await k(page, 'add-payee').fill('قهوة للمكتب');
  await k(page, 'add-date').fill('2026-05-01');
  await k(page, 'add-go').click();
  const day = (m, d) => LOCALE.date(new Date(2026, m, d), 'ar', 'latn', 'gregory');
  await expect(dialog.locator('.fn-error')).toHaveText([
    AR.ui.badDate.replace('{a}', day(5, 1)).replace('{b}', day(10, 30))
  ]);
  await k(page, 'add-date').fill('2026-11-30');
  await k(page, 'add-recurring').click();
  await expect(k(page, 'add-recurring')).toHaveAttribute('aria-checked', 'true');
  await k(page, 'add-go').click();
  await expect(dialog).toHaveCount(0);
  await expect(toast(page)).toContainText(AR.toasts.added);
  await expect(rows(page).first()).toContainText('قهوة للمكتب');
  await expect(rows(page).first().locator('td[data-col="amount"]')).toContainText('-250');
  // The recurring one is an upcoming bill on the overview.
  await k(page, 'nav-overview').click();
  await expect(scene(page).locator('[data-sec="bills"]')).toContainText('قهوة للمكتب');
  // Income takes the income categories; Esc closes the dialog, and the focus goes back.
  await k(page, 'add-tx').click();
  await k(page, 'add-kind-1').click();
  await expect(k(page, 'add-cat')).toHaveValue('sales');
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(k(page, 'add-tx')).toBeFocused();
  expect(errors).toEqual([]);
});

// Amounts in riyals and the days follow the identity's locale (core/locale.js): the modern one (the starting identity)
// writes the riyal sign and the Gregorian calendar; the classic one «ر.س», Eastern Arabic digits and the Hijri
// calendar. Dollars and dirhams keep the scene's own words.
test('money and dates follow the identity locale', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  await expect(k(page, 'balance').locator('.hw-money svg.hw-riyal')).toHaveCount(1);
  await k(page, 'nav-transactions').click();
  const date = rows(page).first().locator('td[data-col="date"]');
  const day = await date.textContent();
  expect(day).toMatch(/^\d+ /);
  await page.evaluate(() =>
    window.Hawiya.state.change((c) => {
      c.selections.locale = { template: 'locale-sa-classic' };
    })
  );
  await expect(date).not.toHaveText(day);
  await expect(date).toHaveText(/^[٠-٩]+ /);
  await k(page, 'nav-overview').click();
  await expect(k(page, 'balance')).toHaveText('٤١٢٬٤٥٠ ر.س');
  await k(page, 'nav-settings').click();
  await k(page, 'set-currency').selectOption('1');
  await k(page, 'set-save').click();
  await k(page, 'nav-overview').click();
  await expect(k(page, 'balance')).toContainText(AR.cur[1]);
  await expect(k(page, 'balance').locator('.hw-money')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('a bill: «pay» books it, the balance moves, and undo puts it back', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  const balance = k(page, 'balance');
  await expect(balance).toHaveText(money('412,450'));
  const bills = scene(page).locator('[data-sec="bills"] li');
  await expect(bills.first()).toHaveAttribute('data-late', 'true');
  await k(page, 'pay-0').click();
  await expect(balance).toHaveText(money('411,760'));
  await expect(bills.first()).toHaveAttribute('data-paid', 'true');
  await expect(bills.first()).toContainText(AR.overview.bills[2]);
  await expect(toast(page)).toContainText('178,730');
  await expect(k(page, 'pay-1')).toBeFocused();
  await k(page, 'toast-undo').click();
  await expect(balance).toHaveText(money('412,450'));
  await expect(k(page, 'pay-0')).toBeVisible();
  expect(errors).toEqual([]);
});

test('invoices: tabs with counts, a new invoice whose lines add up with VAT, sending and recording a payment', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'nav-invoices').click();
  await expect(irows(page)).toHaveCount(9);
  await expect(k(page, 'itab-4')).toContainText('2');
  await k(page, 'itab-4').click();
  await expect(irows(page)).toHaveCount(2);
  await k(page, 'itab-0').click();
  // The dialog: its checks, then the lines and their totals.
  await k(page, 'inv-new').click();
  await expect(k(page, 'inv-client')).toBeFocused();
  await k(page, 'inv-create').click();
  await expect(k(page, 'inv-client')).toHaveAttribute('aria-invalid', 'true');
  await expect(scene(page).locator('.fn-modal [role="alert"]')).toHaveText(AR.invoices.create.badLine);
  await k(page, 'inv-client').selectOption('1');
  await k(page, 'ln-d-0').fill('تصميم شعار');
  await k(page, 'ln-q-0').fill('2');
  await k(page, 'ln-p-0').fill('1500');
  await expect(k(page, 'inv-total')).toHaveText(money('3,450'));
  await k(page, 'ln-add').click();
  await expect(k(page, 'ln-d-1')).toBeFocused();
  await k(page, 'ln-d-1').fill('طباعة');
  await k(page, 'ln-p-1').fill('٤٠٠');
  await expect(k(page, 'inv-sub')).toHaveText(money('3,400'));
  await expect(k(page, 'inv-vat')).toHaveText(money('510'));
  await expect(k(page, 'inv-total')).toHaveText(money('3,910'));
  await k(page, 'inv-create').click();
  await expect(scene(page).locator('.fn-modal')).toHaveCount(0);
  await expect(toast(page)).toContainText('INV-1049');
  await expect(irows(page).first()).toContainText('1049');
  await expect(irows(page).first()).toContainText(AR.invoices.statuses.sent);
  await expect(irows(page).first()).toContainText('3,910');
  await expect(k(page, 'itab-0')).toContainText('10');
  // A draft is sent; a sent one is recorded as paid, and its money reaches the current account.
  await k(page, 'inv-send-1048').click();
  await expect(irows(page).filter({ hasText: '1048' })).toContainText(AR.invoices.statuses.sent);
  const current = await k(page, 'acct-current').locator('.fn-acct-sum').textContent();
  await k(page, 'inv-paid-1047').click();
  await expect(irows(page).filter({ hasText: '1047' })).toContainText(AR.invoices.statuses.paid);
  await expect(k(page, 'acct-current').locator('.fn-acct-sum')).not.toHaveText(current);
  // An invoice opens as a document, with its VAT.
  await k(page, 'inv-open-1046').click();
  const doc = scene(page).locator('.fn-sheet .fn-doc');
  await expect(doc).toContainText(AR.invoices.doc.vat);
  await expect(doc).toContainText(AR.clients[2]);
  await page.keyboard.press('Escape');
  await expect(k(page, 'inv-open-1046')).toBeFocused();
  expect(errors).toEqual([]);
});

test('reports, settings and the header; what was done survives a new identity and English', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  // Alerts: read, and each leads to its page.
  await expect(k(page, 'pop-alerts')).toContainText('3');
  await k(page, 'pop-alerts').click();
  await k(page, 'alert-2').click();
  await expect(k(page, 'nav-invoices')).toHaveAttribute('aria-current', 'page');
  await expect(k(page, 'itab-4')).toHaveAttribute('aria-selected', 'true');
  await k(page, 'pop-alerts').click();
  await k(page, 'mark-read').click();
  await expect(scene(page).locator('.fn-badge')).toHaveCount(0);
  // The header search jumps to the transactions.
  await k(page, 'search').click();
  await page.keyboard.type('رواتب');
  await expect(k(page, 'nav-transactions')).toHaveAttribute('aria-current', 'page');
  await expect(rows(page)).toHaveCount(6);
  await k(page, 'tx-q').fill('');
  // The account menu closes on a click outside.
  await k(page, 'pop-me').click();
  await expect(scene(page).locator('.fn-pop[role="menu"]')).toBeVisible();
  await scene(page).locator('.fn-top h2').click();
  await expect(scene(page).locator('.fn-pop[role="menu"]')).toHaveCount(0);
  // Reports: the comparison changes period after a short load; the fiscal year to date.
  await k(page, 'nav-reports').click();
  const ytd = k(page, 'ytd-0');
  await expect(ytd).toBeVisible();
  const ytdJan = await ytd.textContent();
  await k(page, 'rp-1').click();
  await expect(scene(page).locator('.fn-cmp')).toContainText(AR.reports.margin);
  await expect(scene(page).locator('.fn-panel').first()).toContainText('سبتمبر');
  // Settings: a wrong VAT number is caught; the fiscal year and the currency apply on save.
  await k(page, 'nav-settings').click();
  await k(page, 'set-vat').fill('12345');
  await k(page, 'set-save').click();
  await expect(k(page, 'set-vat')).toHaveAttribute('aria-invalid', 'true');
  await k(page, 'set-vat').fill('300123456700003');
  await k(page, 'set-fy').selectOption('9');
  await expect(scene(page).locator('.fn-form')).toContainText('1 أكتوبر 2026');
  await k(page, 'set-save').click();
  await expect(toast(page)).toContainText(AR.toasts.saved);
  await expect(scene(page).locator('.fn-fy')).toContainText('أكتوبر');
  await k(page, 'nav-reports').click();
  await expect(k(page, 'ytd-0')).not.toHaveText(ytdJan);
  await k(page, 'nav-settings').click();
  await k(page, 'set-currency').selectOption('1');
  await k(page, 'set-save').click();
  await expect(k(page, 'acct-all')).toContainText(AR.cur[1]);
  await k(page, 'set-currency').selectOption('0');
  await k(page, 'set-save').click();
  await k(page, 'stab-1').click();
  await expect(k(page, 'notify-3')).toHaveAttribute('aria-checked', 'false');
  await k(page, 'notify-3').click();
  await expect(k(page, 'notify-3')).toHaveAttribute('aria-checked', 'true');
  // A new identity, then English: the same page, tab, switch and fiscal year.
  await page.locator('[data-identity="warm-friendly"]').click();
  await expect(k(page, 'nav-settings')).toHaveAttribute('aria-current', 'page');
  await expect(k(page, 'notify-3')).toHaveAttribute('aria-checked', 'true');
  await page.locator('[data-preview-lang="en"]').click();
  await expect(k(page, 'stab-1')).toHaveAttribute('aria-selected', 'true');
  await expect(scene(page).locator('.fn-top h2')).toHaveText(EN.pages.settings);
  await expect(scene(page).locator('.fn-fy')).toContainText('October');
  await k(page, 'nav-overview').click();
  await expect(k(page, 'balance')).toHaveText(money('412,450'));
  // Folding the side menu leaves its icons, named.
  await k(page, 'fold').click();
  await expect(scene(page).locator('.fn-app')).toHaveAttribute('data-folded', 'true');
  await expect(k(page, 'nav-reports')).toHaveAccessibleName(EN.pages.reports);
  expect(errors).toEqual([]);
});

test('at 375 px every page and every opened panel, dialog and menu fits, in both languages', async ({ page }) => {
  test.setTimeout(120000);
  await page.setViewportSize({ width: 375, height: 800 });
  const errors = watchErrors(page);
  await open(page);
  const seen = [];
  const check = async (what) => seen.push([what, await sideways(page)]);
  for (const lang of ['ar', 'en']) {
    await page.locator(`[data-preview-lang="${lang}"]`).click();
    await page.evaluate(() => window.Hawiya.preview.reset('finance'));
    await check(lang + ' overview');
    await k(page, 'hero-acct').selectOption('card');
    await check(lang + ' overview, the card');
    await k(page, 'hero-acct').selectOption('all');
    await k(page, 'pop-alerts').click();
    await check(lang + ' alerts');
    await k(page, 'pop-me').click();
    await check(lang + ' account menu');
    await k(page, 'pop-month').click();
    await check(lang + ' month menu');
    await k(page, 'pop-month').click();
    await k(page, 'cat-payroll').click();
    await check(lang + ' a category');
    await k(page, 'fold').click();
    await expect(scene(page).locator('.fn-drawer')).toBeVisible();
    await check(lang + ' drawer');
    await k(page, 'drawer-transactions').click();
    await check(lang + ' transactions');
    await k(page, 'pick-all').click();
    await check(lang + ' bulk bar');
    await k(page, 'bulk-clear').click();
    await rows(page).first().locator('td[data-col="date"]').click();
    await check(lang + ' details panel');
    await page.keyboard.press('Escape');
    await k(page, 'add-tx').click();
    await k(page, 'add-go').click();
    await check(lang + ' new transaction with errors');
    await page.keyboard.press('Escape');
    await k(page, 'fold').click();
    await k(page, 'drawer-budgets').click();
    await k(page, 'bedit-marketing').click();
    await k(page, 'bin-marketing').fill('x');
    await k(page, 'bsave-marketing').click();
    await check(lang + ' budget edit with an error');
    await page.keyboard.press('Escape');
    await k(page, 'fold').click();
    await k(page, 'drawer-invoices').click();
    await check(lang + ' invoices');
    await k(page, 'inv-new').click();
    await k(page, 'ln-add').click();
    await k(page, 'inv-create').click();
    await check(lang + ' new invoice with errors');
    await page.keyboard.press('Escape');
    await k(page, 'inv-open-1048').click();
    await check(lang + ' invoice panel');
    await page.keyboard.press('Escape');
    for (const p of ['reports', 'settings']) {
      await k(page, 'fold').click();
      await k(page, 'drawer-' + p).click();
      await check(lang + ' ' + p);
    }
    await k(page, 'stab-1').click();
    await check(lang + ' settings, alerts');
  }
  expect(seen.filter((s) => s[1] > 0)).toEqual([]);
  expect(errors).toEqual([]);
});
