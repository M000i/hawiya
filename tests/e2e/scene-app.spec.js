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
const toast = (page) => scene(page).locator('.sc-toast');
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
  await k(page, 'toast-undo').click();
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
  await k(page, 'toast-undo').click();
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
  await k(page, 'toast-undo').click();
  await expect(column(page, 'review')).not.toContainText('تجهيز العرض');
});

test('the command palette: Ctrl+K, filtering, arrows and Enter run commands and open tasks', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'find').click();
  const pal = scene(page).locator('.sc-palette');
  await expect(pal).toBeVisible();
  await expect(k(page, 'pal-q')).toBeFocused();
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
  await expect(k(page, 'pal-q')).toHaveAttribute('aria-activedescendant', 'sc-pal-1');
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
  await k(page, 'sort-title').click();
  await expect(scene(page).locator('th[aria-sort="ascending"]')).toHaveCount(1);
  await k(page, 'pick-all').click();
  await expect(scene(page).locator('.sc-bulk')).toContainText('8');
  await k(page, 'bulk-done').click();
  await expect(scene(page).locator('tr[data-group]')).toHaveCount(1);
  await k(page, 'toast-undo').click();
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
  await k(page, 'project-2').click();
  await expect(scene(page).locator('.sc-empty')).toContainText(AR.ui.empty[0]);
  await k(page, 'add-project').click();
  await k(page, 'np-add').click();
  await expect(k(page, 'np-name')).toHaveAttribute('aria-invalid', 'true');
  await k(page, 'np-name').fill('حملة العيد');
  await k(page, 'np-color-2').click();
  await k(page, 'np-add').click();
  await expect(scene(page).locator('.sc-title h2')).toHaveText('حملة العيد');
  await expect(k(page, 'project-3')).toHaveAttribute('aria-current', 'page');
  // Alerts: read, and one opens its task.
  await k(page, 'pop-alerts').click();
  await k(page, 'mark-read').click();
  await expect(scene(page).locator('.sc-dot')).toHaveCount(0);
  await k(page, 'alert-1').click();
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
  await expect(k(page, 'project-3')).toContainText('حملة العيد');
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
    await k(page, 'fold').click();
    await expect(scene(page).locator('.sc-drawer')).toBeVisible();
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
    await k(page, 'pop-alerts').click();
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
    await k(page, 'find').click();
    await check(lang + ' palette');
    await page.keyboard.press('Escape');
    await k(page, 'view-1').click();
    await check(lang + ' list');
    await k(page, 'view-2').click();
    await check(lang + ' calendar');
    await k(page, 'fold').click();
    await k(page, 'd-project-2').click();
    await check(lang + ' empty project');
    await k(page, 'fold').click();
    await k(page, 'd-add-project').click();
    await check(lang + ' new project');
    await page.keyboard.press('Escape');
  }
  expect(seen.filter((s) => s[1] > 0)).toEqual([]);
  expect(errors).toEqual([]);
});
