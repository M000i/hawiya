// The workspace example (add-ons batch 7, part A1; picker/scenes/workspace.js): a team's project space built only with
// the web app kit, so it follows the identity's web app shell and data tables. The board (a drag, the «move to» menu,
// Alt with the arrows), the calendar in the identity's calendar, the tasks table, the members (an invite checked
// before it is sent, roles, removal after a confirmation), the activity, the settings (tabs, offline, the danger
// zone), the notifications, the palette and the shortcuts, undo after deleting, the checklist and the tour; in both
// languages and at a phone's width, where the sidebar becomes a drawer.
'use strict';
const { test, expect } = require('./stage-test.js');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { pathToFileURL } = require('url');

const PAGE = pathToFileURL(path.join(__dirname, '../../picker/index.html')).href;
const box = { self: {} };
for (const f of ['webapp-kit.js', 'workspace.js'])
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../../picker/scenes', f), 'utf8'), box);
const TEXT = box.self.Hawiya.scenes.workspace.text;
const KIT = box.self.Hawiya.webApp.text;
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
  // The seventh web app: its key shows once the web-app type is chosen.
  await page.locator('#project-type').selectOption('web-app');
  if (lang === 'en') await page.locator('[data-preview-lang="en"]').click();
  await page.locator('[data-preview-scene="workspace"]').click();
  await expect(scene(page).locator('.wa-app')).toHaveCount(1);
}
// A web app shell or data tables template, with adjustments (loaded first if the page has not yet).
async function choose(page, element, template, overrides) {
  const ok = await page.evaluate(
    async ([e, t, o]) => {
      await window.Hawiya.library.load(e);
      return window.Hawiya.state.change(
        (c) => {
          c.selections[e] = o ? { template: t, overrides: o } : { template: t };
        },
        [e]
      );
    },
    [element, template, overrides || null]
  );
  expect(ok).toBe(true);
}
const scene = (page) => page.locator('#preview');
const k = (page, key) => scene(page).locator(`[data-k="${key}"]`);
const col = (page, c) => scene(page).locator(`.wk-col[data-col="${c}"]`);
const count = (page, c) => col(page, c).locator('.wk-col-head small');
const cards = (page, c) => col(page, c).locator('.wk-card');
const toast = (page) => scene(page).locator('.wa-toast');
const title = (page) => scene(page).locator('.wk-title');
const said = (page) => scene(page).locator('main [role="status"].hw-sr');
const nav = (page, p) => k(page, `wa-nav-${p}`);
const focused = (page) =>
  page.evaluate(() => {
    const a = document.getElementById('preview').shadowRoot.activeElement;
    return a ? a.getAttribute('data-k') : null;
  });
const sideways = (page) =>
  page.evaluate(() => {
    const wrap = document.getElementById('preview').shadowRoot.querySelector('.scene');
    const r0 = wrap.getBoundingClientRect();
    let out = 0;
    wrap.querySelectorAll('*').forEach((n) => {
      const r = n.getBoundingClientRect();
      if (!r.width) return;
      // Content a box clips (the table's own sideways scroll) is measured where it can be seen.
      let clip = n.parentElement;
      while (clip && clip !== wrap && getComputedStyle(clip).overflowX === 'visible') clip = clip.parentElement;
      const c = clip && clip !== wrap ? clip.getBoundingClientRect() : r0;
      const L = Math.max(r.left, c.left);
      const R = Math.min(r.right, c.right);
      if (R <= L) return;
      out = Math.max(out, r0.left - L, R - r0.right);
    });
    const d = document.documentElement;
    return Math.max(Math.round(out), wrap.scrollWidth - wrap.clientWidth, d.scrollWidth - d.clientWidth);
  });

test('the first state: the board with the checklist and the identity’s button, nothing over the page', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await expect(title(page)).toHaveText(AR.pages.board);
  await expect(nav(page, 'board')).toHaveAttribute('aria-current', 'page');
  for (const [c, n] of [
    ['todo', '3'],
    ['doing', '2'],
    ['review', '1'],
    ['done', '1']
  ])
    await expect(count(page, c)).toHaveText(n);
  await expect(scene(page).locator('.wa-check')).toBeVisible();
  await expect(k(page, 'wa-tour-start')).toHaveClass(/hw-btn/);
  await expect(k(page, 'new-task')).toHaveClass(/hw-btn/);
  await expect(scene(page).locator('.wa-tour, .wa-palette, [role="dialog"]')).toHaveCount(0);
  await expect(scene(page).locator('.wa-save')).toContainText(KIT.ar.allSaved);
  // The calm office shell: the side column that folds, the search key, the notifications panel.
  await expect(scene(page).locator('.wa-app')).toHaveAttribute('data-sidebar', 'collapsible');
  await expect(k(page, 'wa-bell').locator('.wa-badge')).toHaveText('3');
  expect(errors).toEqual([]);
});

test('the board: a card moves from its menu, with Alt and the arrows and by a drag; quick add; delete and undo', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  // The «move to» menu: the focus goes to its first item; a move is said aloud and saved.
  await k(page, 'menu-t0').click();
  await expect(k(page, 'menu-t0')).toHaveAttribute('aria-expanded', 'true');
  await expect(k(page, 'move-t0-0')).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(k(page, 'move-t0-1')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(scene(page).locator('.wk-menu')).toHaveCount(0);
  await expect(k(page, 'menu-t0')).toBeFocused();
  await k(page, 'menu-t0').click();
  await k(page, 'move-t0-1').click();
  await expect(count(page, 'todo')).toHaveText('2');
  await expect(count(page, 'review')).toHaveText('2');
  await expect(said(page)).toHaveText(`نُقلت «${AR.tasks[0]}» إلى «${AR.cols.review}»`);
  await expect(scene(page).locator('.wa-save[data-state="saving"], .wa-save[data-state="saved"]')).toHaveCount(1);
  // The checklist ticked «move a card».
  await expect(scene(page).locator('.wa-check li[data-done="true"]')).toHaveCount(1);
  // The keyboard: Alt with the arrows, in the reading direction (in Arabic the next column is on the left).
  await k(page, 'card-t1').focus();
  await page.keyboard.press('Alt+ArrowLeft');
  await expect(cards(page, 'doing').last()).toHaveAttribute('data-card', 't1');
  await expect(k(page, 'card-t1')).toBeFocused();
  await page.keyboard.press('Alt+ArrowRight');
  await expect(cards(page, 'todo').last()).toHaveAttribute('data-card', 't1');
  await page.keyboard.press('Alt+ArrowUp');
  await expect(cards(page, 'todo').first()).toHaveAttribute('data-card', 't1');
  await expect(said(page)).toHaveText(`صارت «${AR.tasks[1]}» أعلى في «${AR.cols.todo}»`);
  // A drag with the pointer, to another column.
  const from = await k(page, 'card-t6').boundingBox();
  const to = await col(page, 'done').boundingBox();
  await page.mouse.move(from.x + from.width / 2, from.y + 10);
  await page.mouse.down();
  for (let i = 1; i <= 10; i++)
    await page.mouse.move(
      from.x + from.width / 2 + ((to.x + to.width / 2 - from.x - from.width / 2) * i) / 10,
      from.y + 10 + ((to.y + 30 - from.y - 10) * i) / 10
    );
  await expect(col(page, 'done')).toHaveAttribute('data-over', 'true');
  await page.mouse.up();
  await expect(cards(page, 'done').last()).toHaveAttribute('data-card', 't6');
  await expect(count(page, 'done')).toHaveText('2');
  // Quick add, from the header's key (N too).
  await k(page, 'new-task').click();
  await expect(k(page, 'add-input-todo')).toBeFocused();
  await page.keyboard.type('مراجعة الأسعار');
  await page.keyboard.press('Enter');
  await expect(col(page, 'todo')).toContainText('مراجعة الأسعار');
  await expect(scene(page).locator('.wa-check li[data-done="true"]')).toHaveCount(2);
  await k(page, 'wa-nav-board').focus();
  await page.keyboard.press('n');
  await expect(k(page, 'add-input-todo')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(k(page, 'add-todo')).toBeFocused();
  // Delete from the menu: at once, with undo (the calm office shell).
  await k(page, 'menu-t2').click();
  await k(page, 'move-t2-del').click();
  await expect(k(page, 'card-t2')).toHaveCount(0);
  await expect(toast(page)).toContainText(AR.tasks[2]);
  await k(page, 'wa-undo').click();
  await expect(k(page, 'card-t2')).toHaveCount(1);
  // With undo none, a confirmation first.
  await choose(page, 'web-shell', 'webshell-calm', { undo: 'none' });
  await k(page, 'menu-t2').click();
  await k(page, 'move-t2-del').click();
  await expect(scene(page).locator('[role="alertdialog"]')).toContainText(`«${AR.tasks[2]}»`);
  await k(page, 'wa-confirm-yes').click();
  await expect(k(page, 'card-t2')).toHaveCount(0);
  await expect(k(page, 'wa-undo')).toHaveCount(0);
  // The activity logged what happened.
  await nav(page, 'activity').click();
  await expect(scene(page).locator('.wk-log li').first()).toContainText(AR.tasks[2]);
  expect(errors).toEqual([]);
});

test('the palette, the shortcuts and the notifications follow the shell', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  await nav(page, 'board').focus();
  await page.keyboard.press('Control+k');
  const palette = scene(page).locator('.wa-palette');
  await expect(palette).toBeVisible();
  await expect(palette.locator('[role="option"]')).toHaveCount(10);
  await page.keyboard.type(AR.pages.members);
  await expect(palette.locator('[role="option"]')).toHaveCount(1);
  await page.keyboard.press('Enter');
  await expect(title(page)).toHaveText(AR.pages.members);
  await nav(page, 'board').click();
  // The palette counts as tried in the checklist.
  await expect(scene(page).locator('.wa-check li[data-done="true"]')).toHaveCount(1);
  // «?» lists the kit's shortcuts and the example's own.
  await nav(page, 'board').focus();
  await page.keyboard.press('Shift+Slash');
  const keys = scene(page).locator('[data-k="wa-keys"]');
  await expect(keys).toContainText(AR.shortcutNew);
  await expect(keys).toContainText(AR.shortcutMove);
  await page.keyboard.press('Escape');
  await expect(nav(page, 'board')).toBeFocused();
  // The notifications panel; an item opens what it is about.
  await k(page, 'wa-bell').click();
  await expect(scene(page).locator('#wa-bell-panel .wa-note')).toHaveCount(3);
  await k(page, 'wa-bell-n2').click();
  await expect(title(page)).toHaveText(AR.pages.members);
  await expect(k(page, 'wa-bell').locator('.wa-badge')).toHaveText('2');
  // A shell with the notifications on a page: the bell opens it.
  await choose(page, 'web-shell', 'webshell-calm', { notifications: 'page' });
  await k(page, 'wa-bell').click();
  await expect(title(page)).toHaveText(AR.pages.notifications);
  await expect(scene(page).locator('.wa-notes .wa-note')).toHaveCount(3);
  // The palette off: Ctrl+K does nothing, the search is a field.
  await choose(page, 'web-shell', 'webshell-simple');
  await expect(scene(page).locator('.wa-app')).toHaveAttribute('data-sidebar', 'top');
  await k(page, 'wa-t-board').focus();
  await page.keyboard.press('Control+k');
  await expect(palette).toHaveCount(0);
  await expect(scene(page).locator('[data-k="wa-save"]')).toBeVisible();
  expect(errors).toEqual([]);
});

test('the calendar: month and week in the identity’s calendar, previous, next and today', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  await nav(page, 'calendar').click();
  await expect(scene(page).locator('.wk-cal-title')).toHaveText('ديسمبر 2026');
  await expect(scene(page).locator('.wk-cal-day[aria-current="date"] .wk-cal-num')).toHaveText('3');
  await expect(scene(page).locator('.wk-cal-day').filter({ hasText: AR.tasks[0] })).toHaveCount(1);
  await k(page, 'cal-next').click();
  await expect(scene(page).locator('.wk-cal-title')).toHaveText('يناير 2027');
  await k(page, 'cal-today').click();
  await k(page, 'cal-week').click();
  await expect(k(page, 'cal-week')).toHaveAttribute('aria-pressed', 'true');
  await expect(scene(page).locator('.wk-cal-day')).toHaveCount(7);
  await expect(scene(page).locator('.wk-cal-day').filter({ hasText: AR.tasks[4] })).toHaveCount(1);
  // The Hijri calendar: the month's name and its days are the Hijri ones.
  await choose(page, 'locale', 'locale-sa-classic');
  await k(page, 'cal-month').click();
  await expect(scene(page).locator('.wk-cal-title')).toContainText('جمادى');
  await expect(scene(page).locator('.wk-cal-title')).toContainText('هـ');
  expect(errors).toEqual([]);
});

test('the table: the tasks in the identity’s data tables, sorted, filtered, selected and moved or deleted', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await nav(page, 'table').click();
  const rows = scene(page).locator('tbody .hw-tr');
  await expect(rows).toHaveCount(6);
  await expect(scene(page).locator('th[data-col="due"]')).toHaveAttribute('aria-sort', 'ascending');
  await expect(rows.first()).toContainText(AR.tasks[5]);
  await k(page, 'tasks-sort-title').click();
  await expect(scene(page).locator('th[data-col="title"]')).toHaveAttribute('aria-sort', 'ascending');
  await k(page, 'tasks-filter-todo').click();
  await expect(rows).toHaveCount(3);
  await k(page, 'tasks-search').fill(AR.tasks[0].slice(0, 4));
  await expect(rows).toHaveCount(1);
  await k(page, 'tasks-search').fill('');
  await k(page, 'tasks-all').check();
  await expect(scene(page).locator('.hw-table-bar')).toContainText('3');
  await k(page, 'tasks-bulk-done').click();
  await expect(rows).toHaveCount(0);
  await expect(scene(page).locator('.hw-table-empty')).toContainText(AR.table.emptyTitle);
  await k(page, 'tasks-filter-done').click();
  await expect(rows).toHaveCount(4);
  await k(page, 'tasks-all').check();
  await k(page, 'tasks-bulk-remove').click();
  await expect(rows).toHaveCount(0);
  await k(page, 'wa-undo').click();
  await expect(rows).toHaveCount(4);
  // The table follows the identity's data tables template.
  await choose(page, 'data-table', 'table-zebra-soft');
  await expect
    .poll(() =>
      scene(page).evaluate((h) => getComputedStyle(h.shadowRoot.querySelector('tbody .hw-tr .hw-td')).backgroundColor)
    )
    .not.toBe('rgba(0, 0, 0, 0)');
  expect(errors).toEqual([]);
});

test('the members: an invite checked before it is sent, a role changed, removal after a confirmation', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await nav(page, 'members').click();
  await expect(scene(page).locator('.wk-member')).toHaveCount(4);
  await expect(scene(page).locator('.wk-member').first()).toContainText(AR.roles.owner);
  // Empty, not an address, already in: each said, the field marked and focused.
  await k(page, 'invite-send').click();
  await expect(scene(page).locator('.wk-error[role="alert"]')).toHaveText(AR.members.empty);
  await expect(k(page, 'invite-email')).toHaveAttribute('aria-invalid', 'true');
  await expect(k(page, 'invite-email')).toBeFocused();
  await k(page, 'invite-email').fill('nora@');
  await k(page, 'invite-send').click();
  await expect(scene(page).locator('.wk-error')).toHaveText(AR.members.invalid);
  await k(page, 'invite-email').fill('Mona@Sanad.example');
  await k(page, 'invite-send').click();
  await expect(scene(page).locator('.wk-error')).toHaveText(AR.members.taken);
  await k(page, 'invite-email').fill('nora@sanad.example');
  await k(page, 'invite-role').selectOption('1');
  await k(page, 'invite-send').click();
  await expect(scene(page).locator('.wk-error')).toHaveCount(0);
  await expect(scene(page).locator('.wk-member')).toHaveCount(5);
  await expect(scene(page).locator('.wk-member').last()).toContainText(AR.members.pending);
  await expect(toast(page)).toContainText('nora@sanad.example');
  // A role changed from its list.
  await k(page, 'role-p1').selectOption('1');
  await expect(toast(page)).toContainText(`${AR.people[1][0]} ${AR.roles.viewer}`);
  // Removal: a confirmation; cancel keeps the member, and the focus goes back.
  await k(page, 'remove-p3').click();
  const ask = scene(page).locator('[role="alertdialog"]');
  await expect(ask).toContainText(AR.people[3][0]);
  await expect(k(page, 'ask-remove-no')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(ask).toHaveCount(0);
  await expect(k(page, 'remove-p3')).toBeFocused();
  await k(page, 'remove-p3').click();
  await k(page, 'ask-remove-yes').click();
  await expect(scene(page).locator('.wk-member')).toHaveCount(4);
  // The activity, filtered to the members.
  await nav(page, 'activity').click();
  await k(page, 'log-people').click();
  await expect(k(page, 'log-people')).toHaveAttribute('aria-pressed', 'true');
  const log = scene(page).locator('.wk-log li');
  await expect(log.first()).toContainText(AR.people[3][0]);
  await expect(log).toHaveCount(4);
  await k(page, 'log-tasks').click();
  await expect(log).toHaveCount(3);
  // The checklist ticked «invite a teammate».
  await nav(page, 'board').click();
  await expect(scene(page).locator('.wa-check li[data-done="true"]')).toHaveCount(1);
  expect(errors).toEqual([]);
});

test('the settings: tabs by the arrows, offline with the banner and the changes waiting, the danger zone', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await choose(page, 'web-shell', 'webshell-team');
  await nav(page, 'settings').click();
  await expect(k(page, 'tab-general')).toHaveAttribute('aria-selected', 'true');
  // Offline: the shell's banner, and the changes wait.
  await k(page, 'ws-offline').check();
  const banner = scene(page).locator('.wa-offline[role="status"]');
  await expect(banner).toBeVisible();
  await k(page, 'ws-name').fill('إطلاق المتجر');
  await k(page, 'ws-name').press('Tab');
  await expect(banner).toContainText('1');
  await expect(scene(page).locator('.wk-project')).toHaveText('إطلاق المتجر');
  await k(page, 'ws-offline').uncheck();
  await expect(banner).toHaveCount(0);
  await expect(toast(page)).toContainText('1');
  // The tabs: the arrows move between them (the next is on the left in Arabic).
  await k(page, 'tab-general').focus();
  await page.keyboard.press('ArrowLeft');
  await expect(k(page, 'tab-notifications')).toBeFocused();
  await expect(k(page, 'tab-notifications')).toHaveAttribute('aria-selected', 'true');
  await k(page, 'pref-digest').check();
  await expect(k(page, 'pref-digest')).toBeChecked();
  await page.keyboard.press('Shift+Tab');
  await k(page, 'tab-notifications').focus();
  await page.keyboard.press('End');
  await expect(k(page, 'tab-danger')).toHaveAttribute('aria-selected', 'true');
  await k(page, 'danger-destroy').click();
  const ask = scene(page).locator('[role="alertdialog"]');
  await expect(ask).toContainText('إطلاق المتجر');
  await k(page, 'ask-danger-yes').click();
  await expect(toast(page)).toContainText(AR.settings.example);
  expect(errors).toEqual([]);
});

test('the tour: it starts from the checklist’s key, dims the page around each step, and Esc ends it', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'wa-tour-start').click();
  const card = scene(page).locator('.wa-tour-card[role="dialog"]');
  await expect(card).toContainText(AR.tour[0][0]);
  await expect(k(page, 'wa-tour-next')).toBeFocused();
  const around = (target) =>
    scene(page).evaluate((host, t) => {
      const r = host.shadowRoot;
      const h = r.querySelector('.wa-tour-hole').getBoundingClientRect();
      const n = r.querySelector(`[data-k="${t}"]`).getBoundingClientRect();
      return h.left <= n.left + 1 && h.right >= n.right - 1 && h.top <= n.top + 1 && h.bottom >= n.bottom - 1;
    }, target);
  await expect.poll(() => around('wa-nav-board')).toBe(true);
  await k(page, 'wa-tour-next').click();
  await k(page, 'wa-tour-next').click();
  await expect(card).toContainText(AR.tour[2][0]);
  await expect.poll(() => around('col-doing')).toBe(true);
  for (let i = 0; i < 3; i++) {
    await page.keyboard.press('Tab');
    expect(['wa-tour-skip', 'wa-tour-back', 'wa-tour-next']).toContain(await focused(page));
  }
  await page.keyboard.press('Escape');
  await expect(card).toHaveCount(0);
  await expect(k(page, 'wa-tour-start')).toBeFocused();
  expect(errors).toEqual([]);
});

test('in English, and at a phone’s width in both languages: the drawer, and every page and open state fits', async ({
  page
}) => {
  const errors = watchErrors(page);
  await page.setViewportSize({ width: 375, height: 812 });
  for (const lang of ['en', 'ar']) {
    const T = lang === 'en' ? EN : AR;
    await open(page, lang);
    await expect(title(page)).toHaveText(T.pages.board);
    expect(await sideways(page)).toBeLessThanOrEqual(0);
    // The side column is in the drawer behind the menu key.
    await expect(scene(page).locator('.wa-app > .wa-side')).toBeHidden();
    for (const p of ['calendar', 'table', 'members', 'activity', 'settings', 'board']) {
      await k(page, 'wa-menu').click();
      await expect(scene(page).locator('.wa-drawer')).toBeVisible();
      await k(page, `wa-d-${p}`).click();
      await expect(title(page)).toHaveText(T.pages[p]);
      expect([lang, p, await sideways(page)]).toEqual([lang, p, 0]);
    }
    // Open states: a card's menu, the palette, the shortcuts, the bell, the tour, the week, a confirmation.
    await k(page, 'menu-t0').click();
    expect(await sideways(page)).toBeLessThanOrEqual(0);
    await page.keyboard.press('Escape');
    await k(page, 'wa-search').click();
    await expect(scene(page).locator('.wa-palette')).toBeVisible();
    expect(await sideways(page)).toBeLessThanOrEqual(0);
    await page.keyboard.press('Escape');
    await k(page, 'wa-bell').click();
    expect(await sideways(page)).toBeLessThanOrEqual(0);
    await page.keyboard.press('Escape');
    await k(page, 'wa-tour-start').click();
    await expect(scene(page).locator('.wa-tour-card')).toContainText(T.tour[0][0]);
    expect(await sideways(page)).toBeLessThanOrEqual(0);
    await page.keyboard.press('Escape');
    await k(page, 'wa-menu').click();
    await k(page, 'wa-d-calendar').click();
    await k(page, 'cal-week').click();
    expect(await sideways(page)).toBeLessThanOrEqual(0);
    await k(page, 'wa-menu').click();
    await k(page, 'wa-d-members').click();
    await k(page, 'remove-p2').click();
    await expect(scene(page).locator('[role="alertdialog"]')).toBeVisible();
    expect(await sideways(page)).toBeLessThanOrEqual(0);
    await page.keyboard.press('Escape');
    // No Arabic in the English example (the identity's name aside).
    if (lang === 'en') {
      const id = await page.evaluate(() => window.Hawiya.state.identity());
      const text = (await scene(page).evaluate((h) => h.shadowRoot.querySelector('.scene').innerText))
        .split(id.name)
        .join('');
      expect(text).not.toMatch(/[؀-ۿ]/);
    }
    await page.evaluate(() => window.Hawiya.preview.reset('workspace'));
  }
  expect(errors).toEqual([]);
});
