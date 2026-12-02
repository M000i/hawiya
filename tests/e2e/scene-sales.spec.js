// The sales example works like a real CRM (owner's request, 2026-11-30: five examples per project type, «an
// experience close to 100%»; picker/scenes/sales.js): cards move between stages by dragging them with the mouse or
// from their «move to» menu, the counts and totals follow, the deal's panel takes notes, a next step, won and lost
// (with a reason), the new deal dialog checks its fields, the list and the board switch, tasks are ticked off (the
// header's badge counts what is left), the global search opens what it finds, both languages work, and every state
// opened fits a phone's preview (the board scrolls sideways only inside its own pane).
'use strict';
const { test, expect } = require('./stage-test.js');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { pathToFileURL } = require('url');

const PAGE = pathToFileURL(path.join(__dirname, '../../picker/index.html')).href;
const box = { self: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../../picker/scenes/sales.js'), 'utf8'), box);
const TEXT = box.self.Hawiya.scenes.sales.text;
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
// The example is opened like a user would: the project type first, then its key.
async function open(page, lang, width = 1440, height = 900) {
  await page.setViewportSize({ width, height });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.route('https://fonts.googleapis.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'text/css', body: '' })
  );
  await page.goto(PAGE);
  if (lang === 'en') await page.locator('[data-preview-lang="en"]').click();
  await page.locator('#project-type').selectOption('dashboard');
  await page.locator('[data-preview-scene="sales"]').click();
  await expect(scene(page).locator('.sl-app')).toBeVisible();
}
const scene = (page) => page.locator('#preview');
const k = (page, key) => scene(page).locator(`[data-k="${key}"]`);
const col = (page, stage) => scene(page).locator(`.sl-col[data-stage="${stage}"]`);
const cards = (page, stage) => col(page, stage).locator('.sl-card');
const total = (page, stage) => col(page, stage).locator('.sl-col-total');
const toast = (page) => scene(page).locator('.sl-toast');
const panel = (page) => scene(page).locator('.sl-side');
// Nothing stands out of the scene's box, nor makes the scene or the page scroll sideways. The board's own pane may
// scroll sideways (its columns beyond it are clipped by it): the pane itself must fit, and only what is inside it is
// left out of the count.
const sideways = (page) =>
  page.evaluate(() => {
    const wrap = document.getElementById('preview').shadowRoot.querySelector('.scene');
    const r0 = wrap.getBoundingClientRect();
    let out = 0;
    wrap.querySelectorAll('*').forEach((n) => {
      if (n.parentElement && n.parentElement.closest('[data-hscroll]')) return;
      const r = n.getBoundingClientRect();
      if (r.width) out = Math.max(out, r0.left - r.left, r.right - r0.right);
    });
    const d = document.documentElement;
    return Math.max(Math.round(out), wrap.scrollWidth - wrap.clientWidth, d.scrollWidth - d.clientWidth);
  });
// Drags a card with the mouse to a stage, at the card's own height (the stages stand side by side). A stage out of
// sight comes into view the way a user brings it: holding the card near the board's side until the board scrolls.
async function drag(page, id, stage, check) {
  const card = scene(page).locator(`.sl-card[data-deal="${id}"]`);
  await card.scrollIntoViewIfNeeded();
  // The card a little under the window's top (near its edges the window scrolls by itself while dragging).
  await card.evaluate((n) => {
    const w = n.getRootNode().host.closest('.stage-window');
    w.scrollTop += n.getBoundingClientRect().top - w.getBoundingClientRect().top - 110;
  });
  const from = await card.boundingBox();
  const y = from.y + Math.min(30, from.height / 2);
  await page.mouse.move(from.x + from.width / 2, y);
  await page.mouse.down();
  await page.mouse.move(from.x + from.width / 2 + 12, y + 4, { steps: 3 });
  for (let i = 0; i < 40; i++) {
    const pane = await scene(page).locator('.sl-board').boundingBox();
    const t = await col(page, stage).boundingBox();
    const cx = t.x + t.width / 2;
    if (cx > pane.x + 70 && cx < pane.x + pane.width - 70) break;
    await page.mouse.move(cx < pane.x + pane.width / 2 ? pane.x + 10 : pane.x + pane.width - 10, y + 6, { steps: 2 });
    await page.waitForTimeout(120);
  }
  const to = await col(page, stage).boundingBox();
  await page.mouse.move(to.x + to.width / 2, y + 6, { steps: 12 });
  if (check) await check();
  await page.mouse.up();
}

test('the board: a card dragged with the mouse lands in another stage; counts, totals and undo follow', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'nav-pipeline').click();
  await expect(scene(page).locator('.sl-head h2')).toHaveText(AR.pipeline.title);
  await expect(cards(page, 'proposal')).toHaveCount(3);
  await expect(cards(page, 'qualified')).toHaveCount(3);
  await expect(total(page, 'proposal')).toContainText('278,000');
  await expect(total(page, 'qualified')).toContainText('204,000');
  await drag(page, 212, 'qualified', async () => {
    // While dragging: a ghost follows the pointer, the stage under it lights up and says what it would add.
    await expect(scene(page).locator('.sl-ghost')).toHaveCount(1);
    await expect(scene(page).locator('.sl-col.sl-over')).toHaveAttribute('data-stage', 'qualified');
    await expect(col(page, 'qualified').locator('.sl-col-plus')).toContainText('186,000');
    await expect(col(page, 'qualified').locator('.sl-drop-line')).toHaveCount(1);
  });
  await expect(scene(page).locator('.sl-ghost')).toHaveCount(0);
  await expect(cards(page, 'qualified')).toHaveCount(4);
  await expect(cards(page, 'proposal')).toHaveCount(2);
  await expect(col(page, 'qualified').locator('.sl-card[data-deal="212"]')).toHaveCount(1);
  await expect(total(page, 'qualified')).toContainText('390,000');
  await expect(total(page, 'proposal')).toContainText('92,000');
  await expect(col(page, 'qualified').locator('.sl-count')).toHaveText('4');
  await expect(toast(page)).toContainText(AR.stages.qualified);
  // A drag is not a click: the deal's panel did not open.
  await expect(panel(page)).toHaveCount(0);
  // Undo puts it back.
  await k(page, 'toast-undo').click();
  await expect(cards(page, 'proposal')).toHaveCount(3);
  await expect(total(page, 'qualified')).toContainText('204,000');
  // A drop on «won» celebrates (the toast says so) and the overview's numbers follow.
  await drag(page, 216, 'won');
  await expect(cards(page, 'won')).toHaveCount(4);
  await expect(toast(page)).toContainText(AR.companies[6][0]);
  await expect(toast(page)).toHaveAttribute('data-tone', 'won');
  // A drop on «lost» asks why first; cancelling leaves the card where it was.
  await drag(page, 218, 'lost');
  const dialog = scene(page).locator('.sl-modal[role="alertdialog"]');
  await expect(dialog).toBeVisible();
  await expect(k(page, 'lost-reason')).toBeFocused();
  await k(page, 'lost-cancel').click();
  await expect(dialog).toHaveCount(0);
  await expect(cards(page, 'lost')).toHaveCount(2);
  await expect(cards(page, 'new')).toHaveCount(2);
  // A plain click on a card opens it.
  await k(page, 'open-215').click();
  await expect(panel(page)).toBeVisible();
  await expect(panel(page).locator('h3')).toHaveText(AR.companies[5][0]);
  expect(errors).toEqual([]);
});

test('the move menu (keyboard and touch): arrows, Enter, Esc, and the totals follow (English)', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page, 'en');
  await k(page, 'nav-pipeline').click();
  await k(page, 'move-211').focus();
  await page.keyboard.press('Enter');
  const menu = scene(page).locator('.sl-menu[role="menu"]');
  await expect(menu).toBeVisible();
  await expect(k(page, 'move-211')).toHaveAttribute('aria-expanded', 'true');
  await expect(k(page, 'mv-211-proposal')).toBeFocused();
  await expect(k(page, 'mv-211-proposal')).toHaveAttribute('aria-checked', 'true');
  await page.keyboard.press('ArrowDown');
  await expect(k(page, 'mv-211-negotiation')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(menu).toHaveCount(0);
  await expect(cards(page, 'negotiation')).toHaveCount(4);
  await expect(cards(page, 'proposal')).toHaveCount(2);
  await expect(total(page, 'negotiation')).toContainText('530,000');
  await expect(k(page, 'move-211')).toBeFocused();
  await expect(toast(page)).toContainText(EN.companies[4][0] + ' moved to ' + EN.stages.negotiation);
  // Esc closes the menu and gives the focus back to its key.
  await page.keyboard.press('Enter');
  await expect(menu).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(menu).toHaveCount(0);
  await expect(k(page, 'move-211')).toBeFocused();
  // A click on the key works too (touch), and «won» from the menu moves the card.
  await k(page, 'move-210').click();
  await k(page, 'mv-210-won').click();
  await expect(cards(page, 'won')).toHaveCount(4);
  await expect(toast(page)).toContainText(EN.companies[11][0]);
  // The board and the list switch; the owner filter and sorting work in the list.
  await k(page, 'view-1').click();
  await expect(k(page, 'view-1')).toHaveAttribute('aria-selected', 'true');
  const rows = scene(page).locator('.sl-table tbody tr');
  await expect(rows).toHaveCount(17);
  await expect(scene(page).locator('.sl-board')).toHaveCount(0);
  await k(page, 'owner').selectOption('1');
  await expect(rows).toHaveCount(3);
  await k(page, 'clear-filters').click();
  await expect(rows).toHaveCount(17);
  await k(page, 'sort-value').click();
  const values = await rows.evaluateAll((l) =>
    l.map((r) => Number(r.querySelectorAll('td')[2].textContent.replace(/[^0-9]/g, '')))
  );
  expect(values).toEqual([...values].sort((x, y) => x - y));
  await k(page, 'band').selectOption('3');
  await expect(rows).toHaveCount(3);
  await k(page, 'view-0').click();
  await expect(scene(page).locator('.sl-board')).toBeVisible();
  expect(errors).toEqual([]);
});

test('the deal panel: a note, a next step with its date, lost with a reason, reopen, won', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'nav-pipeline').click();
  await k(page, 'open-209').click();
  await expect(panel(page)).toHaveAttribute('role', 'dialog');
  await expect(panel(page).locator('h3')).toHaveText(AR.companies[2][0]);
  await expect(k(page, 'panel-close')).toBeFocused();
  await expect(k(page, 'step-negotiation')).toHaveAttribute('aria-current', 'step');
  // A note: empty is refused, then it tops the timeline.
  await k(page, 'note-add').click();
  await expect(k(page, 'note-text')).toHaveAttribute('aria-invalid', 'true');
  await expect(k(page, 'note-text')).toBeFocused();
  await k(page, 'note-text').fill('طلبوا خصمًا على الدفع السنوي');
  await k(page, 'note-add').click();
  await expect(panel(page).locator('.sl-timeline li').first()).toContainText('طلبوا خصمًا على الدفع السنوي');
  await expect(toast(page)).toContainText(AR.toasts.note);
  // The activity filter.
  await k(page, 'act-1').click();
  await expect(panel(page).locator('.sl-timeline li')).toHaveCount(2);
  await k(page, 'act-0').click();
  // The next step and its date.
  await k(page, 'next-edit').click();
  await expect(k(page, 'next-text')).toBeFocused();
  await k(page, 'next-text').fill('');
  await k(page, 'next-save').click();
  await expect(k(page, 'next-text')).toHaveAttribute('aria-invalid', 'true');
  await k(page, 'next-text').fill('اجتماع مع المدير المالي');
  await k(page, 'next-due').fill('2026-12-04');
  await k(page, 'next-save').click();
  await expect(panel(page).locator('.sl-next')).toContainText('اجتماع مع المدير المالي');
  await expect(panel(page).locator('.sl-next')).toContainText('4 ' + AR.months[11]);
  // A call from the contacts is logged.
  await k(page, 'call-3').click();
  await expect(panel(page).locator('.sl-timeline li').first()).toContainText(AR.people[3][0]);
  // Lost needs a reason.
  await k(page, 'deal-lost').click();
  await expect(scene(page).locator('[role="alertdialog"]')).toBeVisible();
  await k(page, 'lost-go').click();
  await expect(k(page, 'lost-reason')).toHaveAttribute('aria-invalid', 'true');
  await k(page, 'lost-reason').selectOption('1');
  await k(page, 'lost-go').click();
  await expect(scene(page).locator('[role="alertdialog"]')).toHaveCount(0);
  await expect(panel(page).locator('.sl-banner')).toContainText(AR.reasons[0]);
  await expect(k(page, 'deal-reopen')).toBeFocused();
  await expect(cards(page, 'lost')).toHaveCount(3);
  // Reopen, then won.
  await k(page, 'deal-reopen').click();
  await expect(k(page, 'step-negotiation')).toHaveAttribute('aria-current', 'step');
  await k(page, 'deal-won').click();
  await expect(panel(page).locator('.sl-banner[data-tone="success"]')).toBeVisible();
  await expect(toast(page)).toContainText(AR.companies[2][0]);
  await expect(k(page, 'step-won')).toHaveAttribute('aria-current', 'step');
  // Esc closes the panel; the focus goes back to the card (now in «won»).
  await page.keyboard.press('Escape');
  await expect(panel(page)).toHaveCount(0);
  await expect(col(page, 'won').locator('.sl-card[data-deal="209"]')).toHaveCount(1);
  await expect(k(page, 'open-209')).toBeFocused();
  expect(errors).toEqual([]);
});

// Amounts, days and phone numbers follow the identity's locale (core/locale.js): the modern one (the starting
// identity) writes the riyal sign, the Gregorian calendar and +966; the classic one «ر.س», Eastern Arabic digits,
// the Hijri calendar and a local number.
test('money, dates and phone numbers follow the identity locale', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  // The overview's three amounts count up in their number, with the sign beside it.
  await expect(scene(page).locator('.hw-kpi-value .hw-money svg.hw-riyal')).toHaveCount(3);
  await k(page, 'nav-pipeline').click();
  await expect(total(page, 'proposal').locator('.hw-money svg.hw-riyal')).toHaveCount(1);
  const when = cards(page, 'proposal').first().locator('.sl-when');
  const day = await when.textContent();
  expect(day).toMatch(/\d+ /);
  await k(page, 'nav-contacts').click();
  const phone = scene(page).locator('.sl-table tbody tr').first().locator('td[data-col="phone"]');
  await expect(phone).toHaveText('+966 55 214 3380');
  await page.evaluate(() =>
    window.Hawiya.state.change((c) => {
      c.selections.locale = { template: 'locale-sa-classic' };
    })
  );
  await expect(phone).toHaveText('٠٥٥ ٢١٤ ٣٣٨٠');
  await k(page, 'nav-pipeline').click();
  await expect(total(page, 'proposal')).toHaveText('٢٧٨٬٠٠٠ ر.س');
  await expect(when).not.toHaveText(day);
  await expect(when).toHaveText(/[٠-٩]+ /);
  expect(errors).toEqual([]);
});

test('a new deal: the dialog checks its fields, then the deal tops its stage', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'rail-add').click();
  const dialog = scene(page).locator('.sl-modal[role="dialog"]');
  await expect(dialog).toBeVisible();
  await expect(k(page, 'nd-company')).toBeFocused();
  await k(page, 'nd-add').click();
  await expect(dialog.locator('.sl-error')).toHaveCount(3);
  await expect(k(page, 'nd-company')).toHaveAttribute('aria-invalid', 'true');
  await k(page, 'nd-company').fill('شركة الأفق الرقمية');
  await k(page, 'nd-name').fill('اشتراك سنوي للفريق');
  await k(page, 'nd-value').fill('صفر');
  await k(page, 'nd-add').click();
  await expect(dialog.locator('.sl-error')).toHaveCount(1);
  await expect(k(page, 'nd-value')).toBeFocused();
  await k(page, 'nd-value').fill('٧٥٬٠٠٠');
  await k(page, 'nd-stage').selectOption('1');
  await k(page, 'nd-add').click();
  await expect(dialog).toHaveCount(0);
  await expect(k(page, 'nav-pipeline')).toHaveAttribute('aria-current', 'page');
  await expect(cards(page, 'qualified')).toHaveCount(4);
  await expect(cards(page, 'qualified').first()).toHaveAttribute('data-deal', '219');
  await expect(cards(page, 'qualified').first()).toContainText('75,000');
  await expect(toast(page)).toContainText('شركة الأفق الرقمية');
  await expect(k(page, 'open-219')).toBeFocused();
  // Esc closes the dialog, not the example; the focus goes back to its opener.
  await k(page, 'new-deal').click();
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(k(page, 'new-deal')).toBeFocused();
  expect(errors).toEqual([]);
});

test('tasks: ticking off counts down the header badge, undo and a quick add count it up', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  const badge = k(page, 'due').locator('b');
  await expect(badge).toHaveText('5');
  await k(page, 'due').click();
  await expect(k(page, 'nav-tasks')).toHaveAttribute('aria-current', 'page');
  await expect(scene(page).locator('.sl-task')).toHaveCount(7);
  await k(page, 'tick-1').click();
  await expect(k(page, 'tick-1')).toHaveAttribute('aria-checked', 'true');
  await expect(badge).toHaveText('4');
  await expect(k(page, 'nav-tasks').locator('.sl-badge')).toHaveText('4');
  await expect(scene(page).locator('.sl-progress')).toContainText('3');
  await k(page, 'toast-undo').click();
  await expect(badge).toHaveText('5');
  await k(page, 'tick-4').click();
  await k(page, 'tick-5').click();
  await expect(badge).toHaveText('3');
  await k(page, 'ttab-2').click();
  await expect(scene(page).locator('.sl-task')).toHaveCount(4);
  await k(page, 'ttab-1').click();
  await expect(scene(page).locator('.sl-task')).toHaveCount(3);
  await k(page, 'ttab-0').click();
  await k(page, 'task-add').click();
  await expect(k(page, 'task-new')).toHaveAttribute('aria-invalid', 'true');
  await k(page, 'task-new').fill('أرسل العقد النهائي إلى مستشفى السلامة');
  await page.keyboard.press('Enter');
  await expect(badge).toHaveText('4');
  await expect(scene(page).locator('.sl-tasks')).toContainText('أرسل العقد النهائي إلى مستشفى السلامة');
  // A task's deal opens from it.
  await k(page, 'task-deal-2').click();
  await expect(panel(page).locator('h3')).toHaveText(AR.companies[1][0]);
  expect(errors).toEqual([]);
});

test('search, overview, contacts and the header work; what was done survives a new identity and English', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  // The global search: grouped results, arrows, Enter.
  await k(page, 'gsearch').click();
  await page.keyboard.type('نخيل');
  const options = scene(page).locator('.sl-results [role="option"]');
  await expect(options.first()).toBeVisible();
  expect(await options.count()).toBeGreaterThanOrEqual(3);
  await expect(k(page, 'gsearch')).toHaveAttribute('aria-expanded', 'true');
  await expect(k(page, 'gsearch')).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(options.nth(1)).toHaveAttribute('aria-selected', 'true');
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('Enter');
  await expect(panel(page).locator('h3')).toHaveText(AR.companies[0][0]);
  await page.keyboard.press('Escape');
  await expect(k(page, 'gsearch')).toBeFocused();
  await k(page, 'gsearch').fill('zzz');
  await expect(scene(page).locator('.sl-results')).toContainText('zzz');
  await page.keyboard.press('Escape');
  await expect(scene(page).locator('.sl-results')).toHaveCount(0);
  // The overview: the team tabs filter it (after a moment), a rep's name opens the board with their deals.
  const won = scene(page).locator('.hw-kpi-value').nth(1);
  const before = await won.textContent();
  await k(page, 'team-2').click();
  await expect(k(page, 'team-2')).toHaveAttribute('aria-selected', 'true');
  await expect(won).not.toHaveText(before);
  await expect(scene(page).locator('.sl-leaders > li')).toHaveCount(2);
  await k(page, 'leader-2').click();
  await expect(k(page, 'nav-pipeline')).toHaveAttribute('aria-current', 'page');
  await expect(k(page, 'owner')).toHaveValue('3');
  await expect(scene(page).locator('.sl-card')).toHaveCount(3);
  await k(page, 'pq').fill('');
  await k(page, 'clear-filters').click();
  await k(page, 'pq').fill('مدار');
  await expect(scene(page).locator('.sl-card')).toHaveCount(1);
  await k(page, 'pq').fill('');
  // Contacts: people and companies, search, the profile panels lead to each other.
  await k(page, 'nav-contacts').click();
  await expect(scene(page).locator('.sl-table tbody tr')).toHaveCount(14);
  await k(page, 'cq').fill('مستشفى');
  await expect(scene(page).locator('.sl-table tbody tr')).toHaveCount(2);
  await k(page, 'person-3').click();
  await expect(panel(page).locator('h3')).toHaveText(AR.people[3][0]);
  await k(page, 'p-task').click();
  await expect(k(page, 'due').locator('b')).toHaveText('6');
  await k(page, 'p-company').click();
  await expect(panel(page).locator('h3')).toHaveText(AR.companies[2][0]);
  await k(page, 'c-deal-209').click();
  await expect(panel(page).locator('.sl-deal-value')).toContainText('240,000');
  await page.keyboard.press('Escape');
  await expect(k(page, 'person-3')).toBeFocused();
  await k(page, 'ctab-1').click();
  await k(page, 'cq').fill('');
  await expect(scene(page).locator('.sl-table tbody tr')).toHaveCount(12);
  // The header: notifications lead to their deal, the account menu opens the shortcuts, signing out and back.
  await expect(k(page, 'pop-alerts')).toContainText('3');
  await k(page, 'pop-alerts').click();
  await k(page, 'mark-read').click();
  await expect(k(page, 'pop-alerts').locator('.sl-badge')).toHaveCount(0);
  await k(page, 'alert-3').click();
  await expect(panel(page).locator('h3')).toHaveText(AR.companies[7][0]);
  await page.keyboard.press('Escape');
  await k(page, 'pop-me').click();
  await expect(scene(page).locator('.sl-pop[role="menu"]')).toBeVisible();
  await k(page, 'me-1').click();
  await expect(scene(page).locator('.sl-modal')).toContainText(AR.shortcuts[0]);
  await page.keyboard.press('Escape');
  await k(page, 'pop-me').click();
  await k(page, 'me-out').click();
  await expect(scene(page).locator('.sl-out h2')).toHaveText(AR.out[0]);
  await k(page, 'sign-in').click();
  await expect(toast(page)).toContainText(AR.toasts.welcome);
  // A move, then a new identity and English: the same page and the same board.
  await k(page, 'nav-pipeline').click();
  await k(page, 'move-217').click();
  await k(page, 'mv-217-proposal').click();
  await expect(cards(page, 'proposal')).toHaveCount(4);
  await page.locator('[data-identity="warm-friendly"]').click();
  await expect(cards(page, 'proposal')).toHaveCount(4);
  await page.locator('[data-preview-lang="en"]').click();
  await expect(cards(page, 'proposal')).toHaveCount(4);
  await expect(scene(page).locator('.sl-head h2')).toHaveText(EN.pipeline.title);
  await expect(col(page, 'proposal')).toContainText(EN.companies[8][0]);
  expect(errors).toEqual([]);
});

test('at 375 px every page and every opened panel, dialog and menu fits, in both languages', async ({ page }) => {
  test.setTimeout(180000);
  const errors = watchErrors(page);
  await open(page, 'ar', 375, 800);
  const seen = [];
  const check = async (what) => {
    seen.push([what, await sideways(page)]);
  };
  for (const lang of ['ar', 'en']) {
    await page.locator(`[data-preview-lang="${lang}"]`).click();
    await page.evaluate(() => window.Hawiya.preview.reset('sales'));
    await check(lang + ' overview');
    await k(page, 'gsearch').click();
    await page.keyboard.type(lang === 'ar' ? 'ا' : 'a');
    await expect(scene(page).locator('.sl-results')).toBeVisible();
    await check(lang + ' search');
    await page.keyboard.press('Escape');
    await k(page, 'pop-alerts').click();
    await check(lang + ' alerts');
    await k(page, 'pop-me').click();
    await check(lang + ' account');
    await k(page, 'pop-me').click();
    await k(page, 'menu-key').click();
    await expect(scene(page).locator('.sl-drawer')).toBeVisible();
    await check(lang + ' drawer');
    await k(page, 'drawer-pipeline').click();
    await check(lang + ' board');
    // The board scrolls sideways inside its own pane, and only there.
    const pane = await scene(page)
      .locator('.sl-board')
      .evaluate((n) => [n.scrollWidth, n.clientWidth]);
    expect(pane[0]).toBeGreaterThan(pane[1]);
    await k(page, 'move-212').click();
    await check(lang + ' move menu');
    await page.keyboard.press('Escape');
    await k(page, 'open-212').click();
    await check(lang + ' deal panel');
    await k(page, 'next-edit').click();
    await check(lang + ' next step');
    await k(page, 'deal-lost').click();
    await k(page, 'lost-go').click();
    await check(lang + ' lost dialog');
    await page.keyboard.press('Escape');
    await page.keyboard.press('Escape');
    await k(page, 'view-1').click();
    await check(lang + ' list');
    await k(page, 'new-deal').click();
    await k(page, 'nd-add').click();
    await check(lang + ' new deal with errors');
    await page.keyboard.press('Escape');
    await k(page, 'menu-key').click();
    await k(page, 'drawer-contacts').click();
    await check(lang + ' people');
    await k(page, 'person-0').click();
    await check(lang + ' person panel');
    await k(page, 'p-company').click();
    await check(lang + ' company panel');
    await page.keyboard.press('Escape');
    await k(page, 'ctab-1').click();
    await check(lang + ' companies');
    await k(page, 'menu-key').click();
    await k(page, 'drawer-tasks').click();
    await check(lang + ' tasks');
    await k(page, 'tick-1').click();
    await check(lang + ' a task done');
    await k(page, 'ttab-1').click();
    await check(lang + ' upcoming');
    await k(page, 'pop-me').click();
    await k(page, 'me-1').click();
    await check(lang + ' shortcuts');
    await page.keyboard.press('Escape');
    await k(page, 'pop-me').click();
    await k(page, 'me-out').click();
    await check(lang + ' signed out');
    await k(page, 'sign-in').click();
  }
  expect(seen.filter((s) => s[1] > 0)).toEqual([]);
  expect(errors).toEqual([]);
});
