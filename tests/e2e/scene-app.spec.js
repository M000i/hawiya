// The web app example works like a real task manager (owner's request, 2026-11-30: «as if it were a real experience»;
// picker/scenes/app.js): the board, the list and the calendar, the task panel, the dialogs, the command palette and
// the menus do what they show; what the user did survives a new identity and a language switch; every opened state
// fits a phone's preview.
'use strict';
const { test, expect } = require('./stage-test.js');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { pathToFileURL } = require('url');

const PAGE = pathToFileURL(path.join(__dirname, '../../picker/index.html')).href;
const box = { self: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../../picker/scenes/app.js'), 'utf8'), box);
const TEXT = box.self.Hawiya.scenes.app.text;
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
  await page.locator('[data-preview-scene="app"]').click();
}
const scene = (page) => page.locator('#preview');
const k = (page, key) => scene(page).locator(`[data-k="${key}"]`);
const column = (page, col) => scene(page).locator(`.sc-col[data-col="${col}"]`);
const count = (page, col) => column(page, col).locator('.sc-col-head small');
const panel = (page) => scene(page).locator('.sc-side-panel');
const toast = (page) => scene(page).locator('.wa-toast');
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

test('the board: counts, a card menu that moves the card (and undo), a quick add, and a card that opens', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await expect(count(page, 'todo')).toHaveText('3');
  await expect(count(page, 'review')).toHaveText('2');
  await k(page, 'menu-2').click();
  await expect(k(page, 'menu-2')).toHaveAttribute('aria-expanded', 'true');
  await k(page, 'move-2-review').click();
  await expect(count(page, 'todo')).toHaveText('2');
  await expect(count(page, 'review')).toHaveText('3');
  await expect(toast(page)).toContainText(AR.columns.review);
  await k(page, 'wa-undo').click();
  await expect(count(page, 'todo')).toHaveText('3');
  // Quick add at the bottom of a column.
  await k(page, 'add-doing').click();
  await expect(k(page, 'add-input')).toBeFocused();
  await page.keyboard.type('مهمة سريعة');
  await page.keyboard.press('Enter');
  await expect(column(page, 'doing')).toContainText('مهمة سريعة');
  await expect(count(page, 'doing')).toHaveText('3');
  await page.keyboard.press('Escape');
  await expect(k(page, 'add-input')).toHaveCount(0);
  // The getting-started card ticked «add your first task».
  await expect(scene(page).locator('.sc-start li[data-done="true"]')).toHaveCount(2);
  // A card opens its task.
  await k(page, 'open-1').click();
  await expect(panel(page)).toBeVisible();
  await expect(k(page, 't-title')).toHaveValue(AR.tasks[0][0]);
  await expect(k(page, 'panel-close')).toBeFocused();
  expect(errors).toEqual([]);
});

test('the task panel: checklist, a new item, a comment, status, people, priority; delete with undo', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'open-1').click();
  const progress = panel(page).locator('.sc-progress').first();
  await expect(progress).toContainText('2/3');
  await k(page, 'check-2').click();
  await expect(progress).toContainText('3/3');
  await k(page, 'new-item').click();
  await page.keyboard.type('بند جديد');
  await page.keyboard.press('Enter');
  await expect(panel(page).locator('.sc-check-list li')).toHaveCount(4);
  await expect(progress).toContainText('3/4');
  await k(page, 'comment').fill('تم، أرسلت الملف.');
  await k(page, 'send').click();
  await expect(panel(page).locator('.sc-comments li')).toHaveCount(3);
  await expect(panel(page).locator('.sc-comments')).toContainText('تم، أرسلت الملف.');
  await expect(panel(page).locator('.sc-log')).toContainText(AR.log.commented);
  await k(page, 't-pri-low').click();
  await expect(k(page, 't-pri-low')).toHaveAttribute('aria-pressed', 'true');
  await k(page, 'people').click();
  await k(page, 'person-3').click();
  await expect(panel(page).locator('.sc-props .sc-faces .sc-avatar')).toHaveCount(3);
  await k(page, 't-status').selectOption('3');
  await page.keyboard.press('Escape'); // closes the people menu first
  await page.keyboard.press('Escape');
  await expect(panel(page)).toHaveCount(0);
  await expect(column(page, 'done')).toContainText(AR.tasks[0][0]);
  await expect(column(page, 'done').locator('.sc-progress').first()).toContainText('3/4');
  // Delete, with a confirmation, then undo.
  await k(page, 'open-1').click();
  await k(page, 't-remove').click();
  await expect(scene(page).locator('[role="alertdialog"]')).toBeVisible();
  await k(page, 'remove-yes').click();
  await expect(scene(page).locator('.sc-board')).not.toContainText(AR.tasks[0][0]);
  await k(page, 'wa-undo').click();
  await expect(column(page, 'done')).toContainText(AR.tasks[0][0]);
  expect(errors).toEqual([]);
});

test('a new task: N opens the dialog, it checks the title, and the task lands in its column', async ({ page }) => {
  await open(page);
  await k(page, 'open-3').focus(); // the keyboard is in the example
  await page.keyboard.press('n');
  const dialog = scene(page).locator('.sc-modal[role="dialog"]');
  await expect(dialog).toBeVisible();
  await expect(k(page, 'nt-title')).toBeFocused();
  await k(page, 'nt-add').click();
  await expect(k(page, 'nt-title')).toHaveAttribute('aria-invalid', 'true');
  await k(page, 'nt-title').fill('تجهيز العرض');
  await k(page, 'nt-status').selectOption('2');
  await k(page, 'nt-pri-high').click();
  await k(page, 'nt-add').click();
  await expect(dialog).toHaveCount(0);
  await expect(column(page, 'review')).toContainText('تجهيز العرض');
  await expect(toast(page)).toContainText(AR.columns.review);
  await k(page, 'wa-undo').click();
  await expect(column(page, 'review')).not.toContainText('تجهيز العرض');
});

test('the command palette: Ctrl+K, filtering, arrows and Enter run commands and open tasks', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'wa-search').click();
  const pal = scene(page).locator('.wa-palette');
  await expect(pal).toBeVisible();
  await expect(k(page, 'wa-pal-q')).toBeFocused();
  await expect(scene(page).locator('.sc-start li[data-done="true"]')).toHaveCount(2);
  await page.keyboard.type('التقويم');
  await expect(pal.locator('[role="option"]')).toHaveCount(1);
  await page.keyboard.press('Enter');
  await expect(pal).toHaveCount(0);
  await expect(k(page, 'view-2')).toHaveAttribute('aria-selected', 'true');
  // Ctrl+K from inside the example, a task by its title, the arrows.
  await k(page, 'view-0').click();
  await page.keyboard.press('Control+k');
  await expect(pal).toBeVisible();
  await page.keyboard.type('الدفع');
  await expect(pal.locator('[role="option"]')).toHaveCount(1);
  await page.keyboard.press('Enter');
  await expect(k(page, 't-title')).toHaveValue(AR.tasks[1][0]);
  await page.keyboard.press('Escape');
  await page.keyboard.press('Control+k');
  await page.keyboard.press('ArrowDown');
  await expect(pal.locator('[role="option"][aria-selected="true"]')).toContainText(AR.commands[1][1]);
  await expect(k(page, 'wa-pal-q')).toHaveAttribute('aria-activedescendant', 'wa-pal-1');
  await page.keyboard.press('Escape');
  await expect(pal).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('the list and the calendar: groups, sorting, a bulk «done» with undo, months, and tasks on their days', async ({
  page
}) => {
  await open(page);
  await k(page, 'view-1').click();
  await expect(scene(page).locator('tr[data-group]')).toHaveCount(4);
  await k(page, 'list-sort-title').click();
  await expect(scene(page).locator('th[aria-sort="ascending"]')).toHaveCount(1);
  await k(page, 'list-all').click();
  await expect(scene(page).locator('.hw-table-bar')).toContainText('8');
  await k(page, 'list-bulk-done').click();
  await expect(scene(page).locator('tr[data-group]')).toHaveCount(1);
  await k(page, 'wa-undo').click();
  await expect(scene(page).locator('tr[data-group]')).toHaveCount(4);
  await k(page, 'view-2').click();
  const cal = scene(page).locator('.sc-cal-head strong');
  await expect(cal).toHaveText(AR.months[11] + ' 2026');
  await expect(scene(page).locator('.sc-cal-cell[data-today="true"]')).toContainText('1');
  await k(page, 'cal-next').click();
  await expect(cal).toHaveText(AR.months[0] + ' 2027');
  await k(page, 'cal-today').click();
  await k(page, 'cal-2').click();
  await expect(k(page, 't-title')).toHaveValue(AR.tasks[1][0]);
});

test('filters, an empty project, a new project, the alerts, and the state through a new identity and English', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'f-mine').click();
  await expect(k(page, 'f-mine')).toHaveAttribute('aria-pressed', 'true');
  await expect(scene(page).locator('.sc-card')).toHaveCount(3);
  await k(page, 'f-label-content').click();
  await expect(scene(page).locator('.sc-card')).toHaveCount(1);
  await k(page, 'f-week').click();
  await expect(scene(page).locator('.sc-card')).toHaveCount(1);
  await k(page, 'f-mine').click();
  await expect(scene(page).locator('.sc-card')).toHaveCount(2);
  await k(page, 'f-label-dev').click();
  await expect(scene(page).locator('.sc-empty')).toContainText(AR.ui.noMatch[0]);
  await k(page, 'clear-filters').click();
  await expect(scene(page).locator('.sc-card')).toHaveCount(8);
  // An empty project, then a new one.
  await k(page, 'wa-nav-project-2').click();
  await expect(scene(page).locator('.sc-empty')).toContainText(AR.ui.empty[0]);
  await k(page, 'wa-group-1').click();
  await k(page, 'np-add').click();
  await expect(k(page, 'np-name')).toHaveAttribute('aria-invalid', 'true');
  await k(page, 'np-name').fill('حملة العيد');
  await k(page, 'np-color-2').click();
  await k(page, 'np-add').click();
  await expect(scene(page).locator('.sc-title h2')).toHaveText('حملة العيد');
  await expect(k(page, 'wa-nav-project-3')).toHaveAttribute('aria-current', 'page');
  // Alerts: read, and one opens its task.
  await k(page, 'wa-bell').click();
  await k(page, 'wa-bell-all').click();
  await expect(scene(page).locator('.wa-badge')).toHaveCount(0);
  await k(page, 'wa-bell-1').click();
  await expect(k(page, 't-title')).toHaveValue(AR.tasks[3][0]);
  await page.keyboard.press('Escape');
  await k(page, 'view-1').click();
  await k(page, 'hide-start').click();
  await expect(scene(page).locator('.sc-start')).toHaveCount(0);
  // A new identity, then English: the same project, view and hidden card.
  await page.locator('[data-identity="warm-friendly"]').click();
  await expect(k(page, 'view-1')).toHaveAttribute('aria-selected', 'true');
  await page.locator('[data-preview-lang="en"]').click();
  await expect(k(page, 'view-1')).toHaveAttribute('aria-selected', 'true');
  await expect(scene(page).locator('.sc-title h2')).toHaveText(EN.projects[0]);
  await expect(scene(page).locator('.sc-start')).toHaveCount(0);
  // (warm-friendly's web app shell has a top menu: the project is in the top bar.)
  await expect(scene(page).locator('[data-nav="project-3"]').first()).toContainText('حملة العيد');
  await expect(scene(page).locator('tr[data-group] th').first()).toContainText(EN.columns.todo);
  expect(errors).toEqual([]);
});

test('at 375 px every view and every opened panel, dialog, menu and the palette fit, in both languages', async ({
  page
}) => {
  test.setTimeout(90000);
  await page.setViewportSize({ width: 375, height: 800 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const errors = watchErrors(page);
  await open(page);
  const seen = [];
  const check = async (what) => seen.push([what, await sideways(page)]);
  for (const lang of ['ar', 'en']) {
    await page.locator(`[data-preview-lang="${lang}"]`).click();
    await page.evaluate(() => window.Hawiya.preview.reset('app'));
    await check(lang + ' board');
    await k(page, 'wa-menu').click();
    await expect(scene(page).locator('.wa-drawer')).toBeVisible();
    await check(lang + ' drawer');
    await k(page, 'd-pop-ws').click();
    await check(lang + ' workspaces');
    await page.keyboard.press('Escape');
    await page.keyboard.press('Escape');
    await k(page, 'menu-1').click();
    await check(lang + ' card menu');
    await page.keyboard.press('Escape');
    await k(page, 'add-todo').click();
    await check(lang + ' quick add');
    await page.keyboard.press('Escape');
    await k(page, 'wa-bell').click();
    await check(lang + ' alerts');
    await k(page, 'pop-me').click();
    await check(lang + ' account');
    await k(page, 'me-1').click();
    await check(lang + ' shortcuts');
    await page.keyboard.press('Escape');
    await k(page, 'open-1').click();
    await k(page, 'people').click();
    await check(lang + ' task panel');
    await page.keyboard.press('Escape');
    await k(page, 't-remove').click();
    await check(lang + ' delete');
    await page.keyboard.press('Escape');
    await page.keyboard.press('Escape');
    await k(page, 'new-task').click();
    await k(page, 'nt-add').click();
    await check(lang + ' new task with an error');
    await page.keyboard.press('Escape');
    await k(page, 'wa-search').click();
    await check(lang + ' palette');
    await page.keyboard.press('Escape');
    await k(page, 'view-1').click();
    await check(lang + ' list');
    await k(page, 'view-2').click();
    await check(lang + ' calendar');
    await k(page, 'wa-menu').click();
    await k(page, 'wa-d-project-2').click();
    await check(lang + ' empty project');
    await k(page, 'wa-menu').click();
    await k(page, 'wa-d-group-1').click();
    await check(lang + ' new project');
    await page.keyboard.press('Escape');
  }
  expect(seen.filter((s) => s[1] > 0)).toEqual([]);
  expect(errors).toEqual([]);
});

// Add-ons batch 7, part A2: the example follows the identity's web app shell (ctx.shell) and data tables (ctx.table).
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
const frame = (page) => scene(page).locator('.wa-app');

test('the calm office shell: the side column folds, «?» lists the shortcuts, the palette runs a command, saving shows', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await expect(frame(page)).toHaveAttribute('data-sidebar', 'collapsible');
  // Nothing about saving before a change.
  await expect(scene(page).locator('.wa-save')).toHaveCount(0);
  await k(page, 'wa-menu').click();
  await expect(frame(page)).toHaveAttribute('data-folded', 'true');
  await expect(k(page, 'wa-nav-project-0')).toHaveAttribute('aria-label', /.+/);
  await k(page, 'wa-menu').click();
  await expect(frame(page)).not.toHaveAttribute('data-folded', 'true');
  // «?» from the page opens the shortcuts; N is among them; Esc gives the focus back.
  await k(page, 'open-3').focus();
  await page.keyboard.press('?');
  const keys = scene(page).locator('[data-k="wa-keys"]');
  await expect(keys).toBeVisible();
  await expect(keys).toContainText(AR.ui.shortcutList[1][1]);
  await page.keyboard.press('Escape');
  await expect(keys).toHaveCount(0);
  await expect(k(page, 'open-3')).toBeFocused();
  // The account menu opens the same dialog.
  await k(page, 'pop-me').click();
  await k(page, 'me-1').click();
  await expect(keys).toBeVisible();
  await page.keyboard.press('Escape');
  // The palette: a command by typing, and the getting-started card ticks itself.
  await page.keyboard.press('Control+k');
  await page.keyboard.type('القائمة');
  await page.keyboard.press('Enter');
  await expect(k(page, 'view-1')).toHaveAttribute('aria-selected', 'true');
  await expect(scene(page).locator('.sc-start li[data-done="true"]')).toHaveCount(2);
  // A change: the save state says it is saving, then saved.
  await k(page, 'view-0').click();
  await k(page, 'menu-2').click();
  await k(page, 'move-2-done').click();
  await expect(scene(page).locator('.wa-save')).toBeVisible();
  await expect(scene(page).locator('.wa-save')).toContainText('حُفظ قبل لحظات');
  expect(errors).toEqual([]);
});

test('compact for pros: a rail with tips, compact rows, offline from the account menu queues the changes', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await choose(page, 'web-shell', 'webshell-pro');
  await expect(frame(page)).toHaveAttribute('data-sidebar', 'rail');
  await expect(frame(page)).toHaveAttribute('data-density', 'compact');
  await expect(k(page, 'wa-menu')).toBeHidden();
  // The rail: icons only, the name in a tip on hover.
  const item = k(page, 'wa-nav-project-1');
  await expect(item).toHaveAttribute('aria-label', new RegExp(AR.projects[1]));
  await expect(item.locator('.wa-nav-label')).toBeHidden();
  await item.hover();
  await expect(item.locator('.wa-nav-label')).toBeVisible();
  // Offline: the banner, a change waits, then it is sent.
  await k(page, 'pop-me').click();
  await k(page, 'me-2').click();
  await expect(scene(page).locator('.wa-offline')).toBeVisible();
  await k(page, 'menu-2').click();
  await k(page, 'move-2-done').click();
  await expect(scene(page).locator('.wa-offline')).toContainText('1');
  await expect(scene(page).locator('.wa-save')).toHaveAttribute('data-state', 'waiting');
  await k(page, 'pop-me').click();
  await k(page, 'me-2').click();
  await expect(scene(page).locator('.wa-offline')).toHaveCount(0);
  await expect(scene(page).locator('.wa-toast', { hasText: 'عاد الاتصال' })).toContainText('1');
  await expect(scene(page).locator('.wa-save')).toHaveAttribute('data-state', /saving|saved/);
  expect(errors).toEqual([]);
});

test('simple with a top menu: the navigation on top, no palette or shortcuts, the alerts as a page, a Save key', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page, 'en');
  await choose(page, 'web-shell', 'webshell-simple');
  await expect(frame(page)).toHaveAttribute('data-sidebar', 'top');
  await expect(scene(page).locator('.wa-side')).toHaveCount(0);
  await k(page, 'wa-t-project-1').click();
  await expect(scene(page).locator('.sc-title h2')).toHaveText(EN.projects[1]);
  await k(page, 'wa-t-project-0').click();
  // No palette, no shortcuts: Ctrl+K and «?» do nothing, the account menu has no shortcuts item.
  await expect(k(page, 'wa-search')).toHaveCount(0);
  await k(page, 'open-3').focus();
  await page.keyboard.press('Control+k');
  await page.keyboard.press('?');
  await expect(scene(page).locator('.wa-palette, [data-k="wa-keys"]')).toHaveCount(0);
  await k(page, 'pop-me').click();
  await expect(k(page, 'me-1')).toHaveCount(0);
  await page.keyboard.press('Escape');
  // The alerts are a page.
  await k(page, 'wa-bell').click();
  await expect(scene(page).locator('.sc-alerts-page h2')).toHaveText(EN.ui.alerts);
  await expect(k(page, 'wa-bell')).toHaveAttribute('aria-current', 'page');
  await k(page, 'wa-note-1').click();
  await expect(k(page, 't-title')).toHaveValue(EN.tasks[3][0]);
  await page.keyboard.press('Escape');
  await k(page, 'wa-t-nav-0').click();
  // Manual saving: a change leaves the Save key on, Ctrl+S saves.
  await expect(k(page, 'wa-save')).toBeDisabled();
  await k(page, 'menu-2').click();
  await k(page, 'move-2-done').click();
  await expect(k(page, 'wa-save')).toBeEnabled();
  await expect(scene(page).locator('.wa-save')).toHaveAttribute('data-state', 'dirty');
  await k(page, 'open-3').focus();
  await page.keyboard.press('Control+s');
  await expect(scene(page).locator('.wa-save')).toHaveAttribute('data-state', 'clean');
  await expect(k(page, 'wa-save')).toBeDisabled();
  expect(errors).toEqual([]);
});

test('collaborative: the full side column, breadcrumbs, undo by the shell, and the list as the identity data table', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await choose(page, 'web-shell', 'webshell-team');
  await expect(frame(page)).toHaveAttribute('data-sidebar', 'full');
  await expect(k(page, 'wa-menu')).toBeHidden();
  const crumbs = scene(page).locator('.wa-crumbs');
  await expect(crumbs).toContainText(AR.ws[0]);
  await expect(crumbs.locator('[aria-current="page"]')).toHaveText(AR.projects[0]);
  await k(page, 'wa-nav-project-1').click();
  await expect(crumbs.locator('[aria-current="page"]')).toHaveText(AR.projects[1]);
  await k(page, 'wa-crumb-0').click();
  await k(page, 'wa-search').click();
  await expect(scene(page).locator('.wa-palette')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(k(page, 'wa-search')).toBeFocused();
  // The list: sorting by a column, a bulk action with the shell's undo; undo none drops the key.
  await k(page, 'wa-nav-project-0').click();
  await k(page, 'view-1').click();
  await expect(scene(page).locator('.hw-table')).toBeVisible();
  await k(page, 'list-sort-pri').click();
  await expect(scene(page).locator('th[data-col="pri"]')).toHaveAttribute('aria-sort', 'ascending');
  await k(page, 'list-row-1').check();
  await k(page, 'list-bulk-done').click();
  await expect(scene(page).locator('tr[data-group="done"]')).toBeVisible();
  await k(page, 'wa-undo').click();
  await choose(page, 'web-shell', 'webshell-team', { undo: 'none' });
  await k(page, 'list-row-1').check();
  await k(page, 'list-bulk-done').click();
  await expect(scene(page).locator('.wa-toast')).toBeVisible();
  await expect(k(page, 'wa-undo')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('at phone width every shell puts the navigation in a drawer, and nothing sticks out sideways', async ({
  page
}) => {
  test.setTimeout(90000);
  await page.setViewportSize({ width: 375, height: 800 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const errors = watchErrors(page);
  await open(page);
  const seen = [];
  for (const shell of ['webshell-calm', 'webshell-pro', 'webshell-simple', 'webshell-team']) {
    await choose(page, 'web-shell', shell);
    for (const lang of ['ar', 'en']) {
      await page.locator(`[data-preview-lang="${lang}"]`).click();
      await page.evaluate(() => window.Hawiya.preview.reset('app'));
      await expect(scene(page).locator('.wa-side')).toBeHidden();
      seen.push([shell, lang, 'board', await sideways(page)]);
      await k(page, 'wa-menu').click();
      await expect(scene(page).locator('.wa-drawer')).toBeVisible();
      await expect(k(page, 'wa-d-project-1')).toBeVisible();
      seen.push([shell, lang, 'drawer', await sideways(page)]);
      await k(page, 'wa-d-project-1').click();
      await expect(scene(page).locator('.wa-drawer')).toHaveCount(0);
      await k(page, 'wa-menu').click();
      await k(page, 'wa-d-project-0').click();
      await k(page, 'view-1').click();
      seen.push([shell, lang, 'list', await sideways(page)]);
      await k(page, 'view-0').click();
      await k(page, 'menu-2').click();
      await k(page, 'move-2-done').click();
      seen.push([shell, lang, 'saved', await sideways(page)]);
      await k(page, 'wa-bell').click();
      seen.push([shell, lang, 'alerts', await sideways(page)]);
    }
  }
  expect(seen.filter((s) => s[3] > 0)).toEqual([]);
  expect(errors).toEqual([]);
});
