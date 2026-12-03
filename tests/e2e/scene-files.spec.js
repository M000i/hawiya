// The files example is a file manager on a Mac desktop that works (owner's request, 2026-11-30: five examples per
// project type, «the computer like a real one: an experience close to 100%»; picker/scenes/files.js on the device kit,
// picker/scenes/devices.js): folders open and back and forward walk them; four views (icons, a list that sorts and
// unfolds folders, columns, a gallery) from the toolbar, the View menu and the keyboard; rename in place with its
// checks; a new folder that goes into renaming; the Trash with undo and an emptying that asks first; a context menu
// at the pointer (duplicate, tags, compress); Quick Look with the arrows; Get Info; several picked with the keys and a
// dragged rectangle, counted in the status bar; search as typed in this folder or everywhere; files dragged onto the
// sidebar, cut, copied and pasted. What the user did survives a new identity and a language switch, and every opened
// state fits a phone in both languages.
'use strict';
const { test, expect } = require('./stage-test.js');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { pathToFileURL } = require('url');

const PAGE = pathToFileURL(path.join(__dirname, '../../picker/index.html')).href;
const box = { self: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../../picker/scenes/files.js'), 'utf8'), box);
const TEXT = box.self.Hawiya.scenes.files.text;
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
// The desktop app look (desktop-shell) picked in the identity: a template, or { template, overrides }.
async function useShell(page, shell) {
  const done = await page.evaluate(async (s) => {
    await window.Hawiya.library.load('desktop-shell');
    return window.Hawiya.state.change(
      (c) => (c.selections['desktop-shell'] = typeof s === 'string' ? { template: s } : s),
      ['desktop-shell']
    );
  }, shell);
  expect(done).toBe(true);
}
// Opened like a user: the project type first, then its example (the transitions are quick without motion). The
// page's default identity has the Windows look; the tests below pick the Mac (today's look) unless they say otherwise.
async function open(page, lang = 'ar', width = 1440, height = 900, shell = 'deskshell-mac') {
  await page.setViewportSize({ width, height });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.route('https://fonts.googleapis.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'text/css', body: '' })
  );
  await page.goto(PAGE);
  await page.locator('#project-type').selectOption('desktop-app');
  await page.locator('[data-preview-scene="files"]').click();
  await page.locator(`[data-preview-lang="${lang}"]`).click();
  await useShell(page, shell);
}
const k = (page, key) => page.locator(`#preview [data-k="${key}"]`);
const scene = (page, css) => page.locator(`#preview .scene ${css}`);
const title = (page) => scene(page, '.fm-title');
const status = (page) => scene(page, '.fm-status');
const note = (page) => scene(page, '.fm-note');
const tiles = (page) => scene(page, '.fm-wide .fm-tile');
const focused = (page) =>
  page.evaluate(() => {
    const a = document.getElementById('preview').shadowRoot.activeElement;
    return a ? a.getAttribute('data-k') : null;
  });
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
// A press on the empty part of the view (it takes the keyboard there).
const emptySpot = (page) => k(page, 'fm-pane').click({ position: { x: 40, y: 230 } });

test('folders open with a double click, back and forward walk them, the sidebar, path bar and Go menu lead there', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await expect(title(page)).toHaveText(AR.names.documents);
  await expect(k(page, 'side-documents')).toHaveAttribute('aria-current', 'true');
  await expect(tiles(page)).toHaveCount(7);
  await expect(status(page)).toHaveText('7 عناصر، 12.4 غ.ب متاحة');
  await expect(k(page, 'tb-back')).toBeDisabled();
  await k(page, 'it-work').locator('.fm-tile-ic').dblclick();
  await expect(title(page)).toHaveText(AR.names.work);
  // A double click on the name of an item that was not selected opens it too.
  await k(page, 'it-reports').locator('.fm-name').dblclick();
  await expect(title(page)).toHaveText(AR.names.reports);
  await expect(tiles(page)).toHaveCount(3);
  await k(page, 'tb-back').click();
  await expect(title(page)).toHaveText(AR.names.work);
  // The folder the window came back from is the selection.
  await expect(k(page, 'it-reports')).toHaveAttribute('aria-selected', 'true');
  await k(page, 'tb-back').click();
  await expect(title(page)).toHaveText(AR.names.documents);
  await k(page, 'tb-fwd').click();
  await expect(title(page)).toHaveText(AR.names.work);
  // The path bar: each folder above is a key.
  await expect(scene(page, '.fm-pathbar')).toContainText(AR.names.disk);
  await k(page, 'path-home').click();
  await expect(title(page)).toHaveText('sara');
  await k(page, 'side-downloads').click();
  await expect(title(page)).toHaveText(AR.names.downloads);
  await expect(k(page, 'side-downloads')).toHaveAttribute('aria-current', 'true');
  // ⌘↑: the enclosing folder, with the one it came from selected.
  await page.keyboard.press('ControlOrMeta+ArrowUp');
  await expect(title(page)).toHaveText('sara');
  await expect(k(page, 'it-downloads')).toHaveAttribute('aria-selected', 'true');
  // The Go menu.
  await k(page, 'dv-menu-5').click();
  await expect(k(page, 'dv-menu-5')).toHaveAttribute('aria-expanded', 'true');
  await k(page, 'dv-item-5-5').click();
  await expect(title(page)).toHaveText(AR.names.desktop);
  await expect(k(page, 'it-invoice')).toContainText(AR.names.invoice);
  // More room in the cloud: a plan picked in the dialog changes the storage bar.
  await expect(scene(page, '.fm-cloudbar')).toContainText('مستخدم 3.1 غ.ب من 5 غ.ب');
  await k(page, 'cloud-more').click();
  await expect(scene(page, '.fm-alert[role="dialog"]')).toContainText(AR.plan[1]);
  await expect(k(page, 'plan-0')).toBeFocused();
  await k(page, 'plan-1').click();
  await expect(k(page, 'plan-1')).toHaveAttribute('aria-checked', 'true');
  await k(page, 'plan-go').click();
  await expect(scene(page, '.fm-cloudbar')).toContainText('مستخدم 3.1 غ.ب من 200 غ.ب');
  await expect(note(page)).toContainText('200 غ.ب');
  expect(errors).toEqual([]);
});

test('the four views: icons, list, columns that open the next folder and preview the file, gallery; the View menu and ⌘1–⌘4', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'view-1').click();
  await expect(k(page, 'view-1')).toHaveAttribute('aria-pressed', 'true');
  await expect(scene(page, '.fm-wide tbody tr.fm-row')).toHaveCount(7);
  await k(page, 'view-2').click();
  await expect(scene(page, '.fm-col')).toHaveCount(1);
  await k(page, 'co-work').click();
  await expect(scene(page, '.fm-col')).toHaveCount(2);
  await k(page, 'co-reports').click();
  await expect(scene(page, '.fm-col')).toHaveCount(3);
  await expect(title(page)).toHaveText(AR.names.reports);
  await k(page, 'co-q3').click();
  await expect(scene(page, '.fm-colprev')).toContainText(AR.names.q3);
  await expect(scene(page, '.fm-colprev .fm-paper')).toBeVisible();
  // The keyboard: down goes to the next file in the column, the reading direction's back key to the column before.
  await page.keyboard.press('ArrowDown');
  await expect(k(page, 'co-review')).toHaveAttribute('aria-selected', 'true');
  await page.keyboard.press('ArrowRight');
  await expect(scene(page, '.fm-col')).toHaveCount(3);
  await expect(k(page, 'co-reports')).toHaveClass(/is-active/);
  await k(page, 'view-3').click();
  await expect(scene(page, '.fm-gal .fm-stage')).toBeVisible();
  await expect(scene(page, '.fm-strip [role="option"]')).toHaveCount(7);
  await k(page, 'ga-resume').click();
  await expect(scene(page, '.fm-gal-info')).toContainText(AR.names.resume);
  // In Arabic the left arrow goes on.
  await page.keyboard.press('ArrowLeft');
  await expect(k(page, 'ga-pitch')).toHaveAttribute('aria-selected', 'true');
  await expect(scene(page, '.fm-gal .fm-slide')).toContainText(AR.slides.pitch[0]);
  // The View menu says which view is on, and switches.
  await k(page, 'dv-menu-4').click();
  await expect(k(page, 'dv-item-4-3')).toHaveAttribute('aria-checked', 'true');
  await k(page, 'dv-item-4-0').click();
  await expect(k(page, 'view-0')).toHaveAttribute('aria-pressed', 'true');
  await expect(tiles(page)).toHaveCount(7);
  await page.keyboard.press('ControlOrMeta+2');
  await expect(k(page, 'view-1')).toHaveAttribute('aria-pressed', 'true');
  await page.keyboard.press('ControlOrMeta+1');
  await expect(k(page, 'view-0')).toHaveAttribute('aria-pressed', 'true');
  // Hiding the path bar from the menu.
  await k(page, 'dv-menu-4').click();
  await k(page, 'dv-item-4-5').click();
  await expect(scene(page, '.fm-pathbar')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('the list sorts by name, date, size and kind, and folders unfold inline', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page, 'en');
  await k(page, 'view-1').click();
  const ids = () => scene(page, '.fm-wide tbody tr.fm-row').evaluateAll((l) => l.map((r) => r.getAttribute('data-id')));
  await expect(scene(page, '.fm-wide th[data-col="name"]')).toHaveAttribute('aria-sort', 'ascending');
  expect(await ids()).toEqual(['personal', 'projects', 'work', 'budget', 'pitch', 'notes', 'resume']);
  await k(page, 'li-sort-name').click();
  await expect(scene(page, '.fm-wide th[data-col="name"]')).toHaveAttribute('aria-sort', 'descending');
  // Folders stay on top, as with the Mac's «keep folders on top».
  expect(await ids()).toEqual(['work', 'projects', 'personal', 'resume', 'notes', 'pitch', 'budget']);
  await k(page, 'li-sort-size').click();
  await expect(scene(page, '.fm-wide th[data-col="size"]')).toHaveAttribute('aria-sort', 'descending');
  expect((await ids()).slice(0, 2)).toEqual(['pitch', 'resume']);
  await k(page, 'li-sort-date').click();
  expect((await ids())[0]).toBe('notes');
  await expect(scene(page, '.fm-wide tr[data-id="notes"] td[data-col="date"]')).toHaveText('Today at 9:12 AM');
  await k(page, 'li-sort-kind').click();
  await expect(scene(page, '.fm-wide th[data-col="kind"]')).toHaveAttribute('aria-sort', 'ascending');
  await expect(scene(page, '.fm-wide tbody tr.fm-row').first().locator('td[data-col="kind"]')).toHaveText(
    EN.kinds.folder
  );
  await k(page, 'li-sort-name').click();
  // Disclosure triangles.
  await k(page, 'li-tri-work').click();
  await expect(k(page, 'li-tri-work')).toHaveAttribute('aria-expanded', 'true');
  await expect(scene(page, '.fm-wide tbody tr.fm-row')).toHaveCount(10);
  await expect(k(page, 'li-reports')).toHaveAttribute('aria-level', '2');
  await k(page, 'li-tri-reports').click();
  await expect(k(page, 'li-q3')).toHaveAttribute('aria-level', '3');
  await expect(k(page, 'li-q3')).toContainText('Q3 report.pdf');
  await k(page, 'li-tri-work').click();
  await expect(scene(page, '.fm-wide tbody tr.fm-row')).toHaveCount(7);
  // The keyboard: right unfolds the selected folder, left folds it.
  await k(page, 'li-projects').click();
  await page.keyboard.press('ArrowRight');
  await expect(k(page, 'li-projects')).toHaveAttribute('aria-expanded', 'true');
  await expect(k(page, 'li-website')).toBeVisible();
  await page.keyboard.press('ArrowLeft');
  await expect(k(page, 'li-website')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('rename in place: Enter, empty and taken names refused, then the new name; undo; a double click on a selected name; Esc', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'it-notes').click();
  await page.keyboard.press('Enter');
  const field = scene(page, '.fm-wide .fm-rn');
  await expect(field).toBeFocused();
  await expect(field).toHaveValue(AR.names.notes);
  // The name is selected without its extension.
  expect(await field.evaluate((n) => [n.selectionStart, n.selectionEnd])).toEqual([0, 'ملاحظات'.length]);
  await field.fill('');
  await page.keyboard.press('Enter');
  await expect(scene(page, '.fm-wide .fm-rnerr')).toHaveText(AR.errs.empty);
  await expect(field).toHaveAttribute('aria-invalid', 'true');
  await field.fill(AR.names.resume);
  await page.keyboard.press('Enter');
  await expect(scene(page, '.fm-wide .fm-rnerr')).toContainText(AR.names.resume);
  await expect(scene(page, '.fm-wide .fm-rnerr')).toContainText('مستخدم في هذا المجلد');
  await field.fill('مهام الأسبوع.txt');
  await page.keyboard.press('Enter');
  await expect(field).toHaveCount(0);
  await expect(k(page, 'it-notes')).toContainText('مهام الأسبوع.txt');
  await expect(k(page, 'it-notes')).toBeFocused();
  await page.keyboard.press('ControlOrMeta+z');
  await expect(k(page, 'it-notes')).toContainText(AR.names.notes);
  await expect(note(page)).toContainText(AR.undoNames.rename);
  // A double click on the name of the selected item renames it; Esc leaves the name as it was.
  await k(page, 'it-notes').locator('.fm-name').dblclick();
  await expect(field).toBeFocused();
  await page.keyboard.type('x');
  await page.keyboard.press('Escape');
  await expect(field).toHaveCount(0);
  await expect(k(page, 'it-notes')).toContainText(AR.names.notes);
  expect(errors).toEqual([]);
});

test('a new folder goes into renaming; Move to Trash and ⌘Z; the Trash empties only after its confirm', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await emptySpot(page);
  await page.keyboard.press('ControlOrMeta+Shift+N');
  const field = scene(page, '.fm-wide .fm-rn');
  await expect(field).toBeFocused();
  await expect(field).toHaveValue(AR.untitled);
  await page.keyboard.type('فواتير');
  await page.keyboard.press('Enter');
  await expect(k(page, 'it-n1')).toContainText('فواتير');
  await expect(status(page)).toContainText('تم تحديد 1 من 8');
  // The File menu makes another; Esc keeps its first name.
  await k(page, 'dv-menu-2').click();
  await k(page, 'dv-item-2-1').click();
  await expect(field).toHaveValue(AR.untitled);
  await page.keyboard.press('Escape');
  await expect(k(page, 'it-n2')).toContainText(AR.untitled);
  await expect(k(page, 'it-n2')).toBeFocused();
  await page.keyboard.press('ControlOrMeta+Backspace');
  await expect(k(page, 'it-n2')).toHaveCount(0);
  await expect(note(page)).toContainText(AR.untitled);
  await expect(status(page)).toContainText('8 عناصر');
  await page.keyboard.press('ControlOrMeta+z');
  await expect(k(page, 'it-n2')).toBeVisible();
  await expect(k(page, 'it-n2')).toHaveAttribute('aria-selected', 'true');
  // From the notification's Undo too.
  await page.keyboard.press('ControlOrMeta+Backspace');
  await k(page, 'note-undo').click();
  await expect(k(page, 'it-n2')).toBeVisible();
  await page.keyboard.press('ControlOrMeta+Backspace');
  await k(page, 'side-trash').click();
  await expect(title(page)).toHaveText(AR.names.trash);
  await expect(tiles(page)).toHaveCount(3);
  await k(page, 'trash-empty').click();
  const alert = scene(page, '[role="alertdialog"]');
  await expect(alert).toBeVisible();
  await expect(alert).toContainText(AR.alert[0]);
  await expect(k(page, 'al-no')).toBeFocused();
  await k(page, 'al-no').click();
  await expect(alert).toHaveCount(0);
  await expect(tiles(page)).toHaveCount(3);
  await k(page, 'trash-empty').click();
  await k(page, 'al-yes').click();
  await expect(scene(page, '.fm-wide .fm-empty')).toContainText(AR.empty[1]);
  await expect(status(page)).toContainText(AR.items[0]);
  await expect(note(page)).toContainText('تم إفراغ سلة المهملات');
  await expect(k(page, 'trash-empty')).toBeDisabled();
  expect(errors).toEqual([]);
});

test('a right click opens a real menu at the pointer: duplicate, tags (and the sidebar tag filters), compress, views', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  const r = await k(page, 'it-resume').boundingBox();
  const x = Math.round(r.x + r.width / 2);
  const y = Math.round(r.y + 24);
  await page.mouse.click(x, y, { button: 'right' });
  const menu = scene(page, '.fm-ctx[role="menu"]');
  await expect(menu).toBeVisible();
  const m = await menu.boundingBox();
  // Arabic: the menu opens from the pointer toward the reading direction's end (its start edge is at the pointer).
  expect(Math.abs(m.x + m.width - x)).toBeLessThan(3);
  expect(Math.abs(m.y - y)).toBeLessThan(3);
  for (const label of [AR.cm[0], AR.cm[3], AR.cm[4], AR.cm[6], AR.cm[8], AR.cm[14]])
    await expect(menu).toContainText(label);
  await expect(k(page, 'it-resume')).toHaveAttribute('aria-selected', 'true');
  expect(await focused(page)).toBe('cm-open');
  await k(page, 'cm-dup').click();
  await expect(menu).toHaveCount(0);
  await expect(k(page, 'it-n1')).toContainText('السيرة الذاتية نسخة.pdf');
  await expect(k(page, 'it-n1')).toHaveAttribute('aria-selected', 'true');
  // A tag from the menu, and the sidebar tag lists the files that carry it.
  await k(page, 'it-n1').click({ button: 'right' });
  await expect(k(page, 'cm-tag-0')).toHaveAttribute('aria-checked', 'false');
  await k(page, 'cm-tag-0').click();
  await expect(k(page, 'it-n1').locator('.fm-dot[data-tag="0"]')).toHaveCount(1);
  await k(page, 'side-tag-0').click();
  await expect(title(page)).toHaveText(AR.tags[0]);
  await expect(k(page, 'it-n1')).toBeVisible();
  await expect(k(page, 'it-invoice')).toBeVisible();
  await expect(k(page, 'it-resume')).toHaveCount(0);
  // Compress: a moment of progress, then the archive, selected.
  await k(page, 'side-documents').click();
  await k(page, 'it-pitch').click({ button: 'right' });
  await k(page, 'cm-zip').click();
  await expect(note(page)).toContainText('جارٍ ضغط');
  await expect(scene(page, '.fm-wide .fm-tile[aria-selected="true"]')).toContainText('عرض المستثمرين.key.zip');
  await expect(note(page)).toContainText('تم إنشاء');
  // The empty part of the view has its own menu; Esc closes a menu and the focus goes back.
  await k(page, 'fm-pane').click({ position: { x: 40, y: 230 }, button: 'right' });
  await expect(k(page, 'cm-new')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(menu).toHaveCount(0);
  await k(page, 'fm-pane').click({ position: { x: 40, y: 230 }, button: 'right' });
  await k(page, 'cm-view-1').click();
  await expect(k(page, 'view-1')).toHaveAttribute('aria-pressed', 'true');
  expect(errors).toEqual([]);
});

test('Quick Look opens with the space bar, the arrows go to the next file, space closes; Get Info tells the facts', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page, 'en');
  await k(page, 'it-notes').click();
  await page.keyboard.press(' ');
  const ql = scene(page, '.fm-ql[role="dialog"]');
  await expect(ql).toBeVisible();
  await expect(ql).toHaveAttribute('aria-modal', 'true');
  await expect(ql.locator('h3')).toHaveText('Notes.txt');
  await expect(ql.locator('.fm-text')).toContainText(EN.texts.notes[0]);
  await expect(ql.locator('.fm-count')).toHaveText('6 of 7');
  await page.keyboard.press('ArrowRight');
  await expect(ql.locator('h3')).toHaveText('Resume.pdf');
  await expect(ql.locator('.fm-paper')).toContainText(EN.pdfs.resume[0]);
  await expect(k(page, 'it-resume')).toHaveAttribute('aria-selected', 'true');
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('ArrowLeft');
  await expect(ql.locator('h3')).toHaveText('Investor pitch.key');
  await expect(ql.locator('.fm-slide')).toContainText(EN.slides.pitch[0]);
  await page.keyboard.press('ArrowLeft');
  await expect(ql.locator('.fm-sheet')).toContainText(EN.sheets.budget[0]);
  await k(page, 'ql-next').click();
  await page.keyboard.press(' ');
  await expect(ql).toHaveCount(0);
  await expect(k(page, 'it-pitch')).toBeFocused();
  // Get Info.
  await page.keyboard.press('ControlOrMeta+i');
  const info = scene(page, '.fm-info[role="dialog"]');
  await expect(info).toBeVisible();
  await expect(info.locator('h3')).toContainText('Investor pitch.key');
  for (const fact of [
    'Presentation',
    '24.6 MB (24,618,440 bytes)',
    'System Disk › Users › sara › Documents',
    'Yesterday at 2:15 PM'
  ])
    await expect(info.locator('.fm-facts')).toContainText(fact);
  await k(page, 'info-tag-2').click();
  await expect(k(page, 'it-pitch').locator('.fm-dot[data-tag="2"]')).toHaveCount(1);
  // Locked: it can't be renamed.
  await k(page, 'info-lock').check();
  await page.keyboard.press('Escape');
  await expect(info).toHaveCount(0);
  await expect(k(page, 'it-pitch')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(scene(page, '.fm-rn')).toHaveCount(0);
  await expect(note(page)).toContainText('is locked');
  expect(errors).toEqual([]);
});

test('several picked with ⌘ and ⇧ clicks, a dragged rectangle and ⌘A; the status bar counts them', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'it-resume').click();
  await expect(status(page)).toContainText('تم تحديد 1 من 7');
  await k(page, 'it-notes').click({ modifiers: ['ControlOrMeta'] });
  await expect(status(page)).toContainText('تم تحديد 2 من 7');
  await k(page, 'it-work').click({ modifiers: ['Shift'] });
  await expect(status(page)).toContainText('تم تحديد 6 من 7');
  await expect(k(page, 'it-budget')).toHaveAttribute('aria-selected', 'false');
  await emptySpot(page);
  await expect(status(page)).toContainText('7 عناصر');
  // A rectangle from the empty space below the row up to the second item (Arabic: the first items are on the right).
  const pane = await k(page, 'fm-pane').boundingBox();
  const second = await k(page, 'it-projects').boundingBox();
  const x0 = pane.x + pane.width - 6;
  const y0 = second.y + second.height + 40;
  await page.mouse.move(x0, y0);
  await page.mouse.down();
  await page.mouse.move(second.x + second.width / 2, second.y + second.height / 2, { steps: 6 });
  await expect(scene(page, '.fm-band')).toBeVisible();
  await page.mouse.up();
  await expect(scene(page, '.fm-band')).toHaveCount(0);
  await expect(status(page)).toContainText('تم تحديد 2 من 7');
  await expect(k(page, 'it-work')).toHaveAttribute('aria-selected', 'true');
  await expect(k(page, 'it-projects')).toHaveAttribute('aria-selected', 'true');
  await page.keyboard.press('ControlOrMeta+a');
  await expect(status(page)).toContainText('تم تحديد 7 من 7');
  // The path bar follows the selection.
  await k(page, 'it-budget').click();
  await expect(scene(page, '.fm-pathbar')).toContainText(AR.names.budget);
  expect(errors).toEqual([]);
});

test('search shows results as it is typed, in this folder or on the whole Mac; Esc ends it', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'fm-q').click();
  await page.keyboard.type('ملاحظات');
  await expect(k(page, 'fm-q')).toBeFocused();
  await expect(title(page)).toContainText('البحث عن');
  await expect(k(page, 'scope-here')).toHaveAttribute('aria-pressed', 'true');
  await expect(tiles(page)).toHaveCount(1);
  await expect(k(page, 'it-notes')).toBeVisible();
  await k(page, 'scope-all').click();
  await expect(tiles(page)).toHaveCount(3);
  await expect(k(page, 'it-meeting')).toBeVisible();
  await expect(scene(page, '.fm-scope .fm-count')).toHaveText('3 عناصر');
  // Letters with or without hamza are found alike; a folder deep down in this folder is searched too.
  await k(page, 'scope-here').click();
  await k(page, 'fm-q').fill('الاداء');
  await expect(k(page, 'it-review')).toBeVisible();
  await k(page, 'fm-q').fill('zzz');
  await expect(scene(page, '.fm-wide .fm-empty')).toContainText('zzz');
  await page.keyboard.press('Escape');
  await expect(k(page, 'fm-q')).toHaveValue('');
  await expect(title(page)).toHaveText(AR.names.documents);
  await expect(tiles(page)).toHaveCount(7);
  expect(errors).toEqual([]);
});

test('files dragged onto a sidebar folder move there (undo puts them back); copy, cut and paste', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'it-notes').dragTo(k(page, 'side-desktop'));
  await expect(k(page, 'it-notes')).toHaveCount(0);
  await expect(note(page)).toContainText(AR.names.desktop);
  await k(page, 'note-undo').click();
  await expect(k(page, 'it-notes')).toBeVisible();
  await k(page, 'it-notes').dragTo(k(page, 'side-desktop'));
  await k(page, 'side-desktop').click();
  await expect(k(page, 'it-notes')).toBeVisible();
  // Copy and paste: a copy with the same name in another folder.
  await k(page, 'side-documents').click();
  await k(page, 'it-resume').click();
  await page.keyboard.press('ControlOrMeta+c');
  await k(page, 'side-downloads').click();
  await page.keyboard.press('ControlOrMeta+v');
  await expect(k(page, 'it-n1')).toContainText(AR.names.resume);
  await expect(k(page, 'it-n1')).toHaveAttribute('aria-selected', 'true');
  // Cut and paste moves it.
  await page.keyboard.press('ControlOrMeta+x');
  await expect(k(page, 'it-n1')).toHaveClass(/is-cut/);
  await k(page, 'side-cloud').click();
  await page.keyboard.press('ControlOrMeta+v');
  await expect(k(page, 'it-n1')).toBeVisible();
  await k(page, 'side-downloads').click();
  await expect(k(page, 'it-n1')).toHaveCount(0);
  await k(page, 'side-documents').click();
  await expect(k(page, 'it-resume')).toBeVisible();
  expect(errors).toEqual([]);
});

test('what was done survives a new identity and the language switch; the English example reads in English', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'it-notes').click();
  await page.keyboard.press('Enter');
  await scene(page, '.fm-wide .fm-rn').fill('مهام.txt');
  await page.keyboard.press('Enter');
  await k(page, 'view-1').click();
  await k(page, 'li-tri-work').click();
  await page.locator('[data-identity="warm-friendly"]').click();
  await expect(k(page, 'view-1')).toHaveAttribute('aria-pressed', 'true');
  await expect(k(page, 'li-tri-work')).toHaveAttribute('aria-expanded', 'true');
  await expect(k(page, 'li-notes')).toContainText('مهام.txt');
  await page.locator('[data-preview-lang="en"]').click();
  await expect(title(page)).toHaveText('Documents');
  await expect(k(page, 'li-tri-work')).toHaveAttribute('aria-expanded', 'true');
  await expect(k(page, 'li-resume')).toContainText('Resume.pdf');
  await expect(k(page, 'li-notes')).toContainText('مهام.txt');
  await expect(status(page)).toContainText('1 of 10 selected, 12.4 GB available');
  await expect(k(page, 'dv-menu-2')).toHaveText('File');
  await expect(k(page, 'side-recents')).toHaveText('Recents');
  await k(page, 'side-recents').click();
  await expect(title(page)).toHaveText('Recents');
  await expect(scene(page, '.fm-wide tbody tr.fm-row')).toHaveCount(12);
  expect(errors).toEqual([]);
});

test('at 375 px the list, the place select, the actions key and every opened state fit, in both languages', async ({
  page
}) => {
  test.setTimeout(90000);
  const errors = watchErrors(page);
  await open(page, 'ar', 375, 800);
  const seen = [];
  const check = async (what) => seen.push([what, await sideways(page)]);
  for (const lang of ['ar', 'en']) {
    await page.locator(`[data-preview-lang="${lang}"]`).click();
    await page.evaluate(() => window.Hawiya.preview.reset('files'));
    await expect(scene(page, '.fm-narrow')).toBeVisible();
    await expect(scene(page, '.fm-wide')).toBeHidden();
    await expect(scene(page, '.fm-side')).toBeHidden();
    await check(lang + ' first');
    await k(page, 'fm-place').selectOption('downloads');
    await expect(k(page, 'nl-trip')).toBeVisible();
    await check(lang + ' downloads');
    await k(page, 'fm-place').selectOption('documents');
    await k(page, 'nl-tri-work').click();
    await check(lang + ' unfolded');
    await k(page, 'nl-resume').click({ button: 'right' });
    await expect(scene(page, '.fm-ctx')).toBeVisible();
    await check(lang + ' context menu');
    await page.keyboard.press('Escape');
    await page.keyboard.press(' ');
    await expect(scene(page, '.fm-ql')).toBeVisible();
    await check(lang + ' quick look');
    await page.keyboard.press('Escape');
    await page.keyboard.press('ControlOrMeta+i');
    await expect(scene(page, '.fm-info')).toBeVisible();
    await check(lang + ' info');
    await page.keyboard.press('Escape');
    await page.keyboard.press('Enter');
    await scene(page, '.fm-narrow .fm-rn').fill('');
    await page.keyboard.press('Enter');
    await expect(scene(page, '.fm-narrow .fm-rnerr')).toBeVisible();
    await check(lang + ' rename error');
    await page.keyboard.press('Escape');
    await k(page, 'tb-more').click();
    await check(lang + ' more');
    await k(page, 'pop-m-share').click();
    await expect(k(page, 'pop-sh-1')).toBeVisible();
    await check(lang + ' share');
    await page.keyboard.press('Escape');
    await k(page, 'tb-find').click();
    await expect(k(page, 'fm-nq')).toBeFocused();
    await page.keyboard.type('a');
    await check(lang + ' search');
    await page.keyboard.press('Escape');
    await k(page, 'fm-place').selectOption('trash');
    await k(page, 'trash-empty').click();
    await check(lang + ' empty trash');
    await page.keyboard.press('Escape');
    await k(page, 'fm-place').selectOption('tag-0');
    await check(lang + ' a tag');
  }
  expect(seen.filter((s) => s[1] > 0)).toEqual([]);
  expect(errors).toEqual([]);
});

/* ---------- the desktop app look (desktop-shell, part B2) ---------- */

// The window's keys at its end (after the tabs or the title in the reading direction).
const keysAtEnd = (page) =>
  page.evaluate(() => {
    const w = document.getElementById('preview').shadowRoot.querySelector('.fm-win');
    const keys = w.querySelector('.wn-controls').getBoundingClientRect();
    const title = w.querySelector('.fm-tabs-bar, .wn-title').getBoundingClientRect();
    return getComputedStyle(w).direction === 'rtl' ? keys.right <= title.left : keys.left >= title.right;
  });
const tabs = (page) => scene(page, '.fm-tabs-bar .dk-tab');

test('Windows: a File Explorer window, folder tabs in the title bar, the menus in the window with Ctrl keys', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page, 'ar', 1440, 900, 'deskshell-windows');
  await expect(scene(page, '.dv-win11')).toHaveCount(1);
  await expect(scene(page, '.dv-mac')).toHaveCount(0);
  await expect(scene(page, '.wn-taskbar')).toBeVisible();
  await expect(scene(page, '.fm-win')).toHaveAttribute('data-look', 'windows');
  // The toolbar is the command bar under the menus, with the keys' names; the status bar stays.
  await expect(scene(page, '.fm-bar.dk-cmdbar')).toBeVisible();
  await expect(scene(page, '.fm-bar .dk-tool-label').first()).toBeVisible();
  await expect(status(page)).toHaveText('7 عناصر، 12.4 غ.ب متاحة');
  // Tabs: always in the title bar, with a new-tab key; the window keys at the end.
  await expect(scene(page, '.wn-titlebar .fm-tabs-bar')).toBeVisible();
  await expect(tabs(page)).toHaveCount(1);
  await expect(k(page, 'dk-tab-1')).toHaveText(AR.names.documents);
  await expect(k(page, 'dk-tab-new')).toBeVisible();
  expect(await keysAtEnd(page)).toBe(true);
  // A new tab opens the same folder; each tab keeps its own folder and history.
  await k(page, 'dk-tab-new').click();
  await expect(tabs(page)).toHaveCount(2);
  await expect(k(page, 'dk-tab-2')).toHaveAttribute('aria-selected', 'true');
  await expect(title(page)).toHaveText(AR.names.documents);
  await k(page, 'side-downloads').click();
  await expect(title(page)).toHaveText(AR.names.downloads);
  await expect(k(page, 'dk-tab-2')).toHaveText(AR.names.downloads);
  await k(page, 'dk-tab-1').click();
  await expect(k(page, 'dk-tab-1')).toHaveAttribute('aria-selected', 'true');
  await expect(title(page)).toHaveText(AR.names.documents);
  await expect(k(page, 'tb-back')).toBeDisabled();
  await k(page, 'dk-tab-2').click();
  await expect(title(page)).toHaveText(AR.names.downloads);
  await k(page, 'tb-back').click();
  await expect(title(page)).toHaveText(AR.names.documents);
  // File: Ctrl shortcuts, New Tab (Ctrl+T), and Exit (Alt+F4) as on Windows.
  await k(page, 'dv-menu-0').click();
  await expect(scene(page, '.wn-menu')).toBeVisible();
  await expect(k(page, 'dv-item-0-0').locator('kbd')).toHaveText('Ctrl+N');
  await expect(k(page, 'dv-item-0-1').locator('kbd')).toHaveText('Ctrl+Shift+N');
  await expect(scene(page, '.wn-menu .dv-menu-item').filter({ hasText: AR.tabs[0] }).locator('kbd')).toHaveText(
    'Ctrl+T'
  );
  await expect(scene(page, '.wn-menu kbd').filter({ hasText: 'Alt+F4' })).toHaveCount(1);
  // The arrows go to the next menu in the reading direction; Esc closes.
  await page.keyboard.press('ArrowLeft');
  await expect(k(page, 'dv-menu-1')).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Escape');
  await expect(scene(page, '.wn-menu')).toHaveCount(0);
  // Ctrl+T and Ctrl+W; Window › Show Next Tab; a tab's own menu closes it.
  await k(page, 'it-work').click();
  await page.keyboard.press('Control+t');
  await expect(tabs(page)).toHaveCount(3);
  await expect(k(page, 'dk-tab-3')).toHaveAttribute('aria-selected', 'true');
  await page.keyboard.press('Control+w');
  await expect(tabs(page)).toHaveCount(2);
  await expect(scene(page, '.fm-win')).toBeVisible();
  await k(page, 'dv-menu-4').click();
  await scene(page, '.wn-menu .dv-menu-item').filter({ hasText: AR.tabs[3] }).click();
  await expect(k(page, 'dk-tab-1')).toHaveAttribute('aria-selected', 'true');
  await k(page, 'dk-tab-2').click({ button: 'right' });
  await expect(k(page, 'dk-ctx-1')).toContainText(AR.tabs[1]);
  await k(page, 'dk-ctx-1').click();
  await expect(tabs(page)).toHaveCount(1);
  await expect(k(page, 'dk-tab-1')).toHaveAttribute('aria-selected', 'true');
  // Ctrl keys: Get Info, its close key a Windows close key at the end of its bar.
  await k(page, 'it-notes').click();
  await page.keyboard.press('Control+i');
  await expect(scene(page, '.fm-info .wn-ctl--close')).toHaveAttribute('data-k', 'info-x');
  await k(page, 'info-x').click();
  await expect(scene(page, '.fm-info')).toHaveCount(0);
  // The Shortcuts help says the keys the Windows way.
  await k(page, 'dv-menu-5').click();
  await scene(page, '.wn-menu .dv-menu-item').first().click();
  await expect(scene(page, '.fm-alert dt').filter({ hasText: 'Ctrl+Shift+N' })).toHaveCount(1);
  await expect(scene(page, '.fm-alert dt').filter({ hasText: '⌘' })).toHaveCount(0);
  await page.keyboard.press('Escape');
  // A move to the Trash: the notification is a toast over the taskbar, at the bottom, with Ctrl keys.
  await k(page, 'it-notes').click();
  await page.keyboard.press('Control+Backspace');
  await expect(note(page)).toBeVisible();
  const toast = await note(page).boundingBox();
  const bar = await scene(page, '.wn-taskbar').boundingBox();
  expect(toast.y + toast.height).toBeLessThanOrEqual(bar.y);
  expect(toast.y).toBeGreaterThan(bar.y - 200);
  // In English the keys are at the end too.
  await page.locator('[data-preview-lang="en"]').click();
  await expect(k(page, 'dk-tab-1')).toHaveText(EN.names.documents);
  expect(await keysAtEnd(page)).toBe(true);
  expect(errors).toEqual([]);
});

test('Mac: the tab bar comes with a second tab (⌘T, File › New Tab) and goes with it (⌘W)', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page, 'en');
  await expect(scene(page, '.dv-mac')).toHaveCount(1);
  await expect(scene(page, '.fm-tabs-bar')).toHaveCount(0);
  await emptySpot(page);
  await page.keyboard.press('Meta+t');
  await expect(tabs(page)).toHaveCount(2);
  await expect(k(page, 'dk-tab-2')).toHaveAttribute('aria-selected', 'true');
  await k(page, 'side-downloads').click();
  await expect(k(page, 'dk-tab-2')).toHaveText(EN.names.downloads);
  // ⇧⌘[ goes to the previous tab, with its own folder.
  await page.keyboard.press('Meta+Shift+BracketLeft');
  await expect(k(page, 'dk-tab-1')).toHaveAttribute('aria-selected', 'true');
  await expect(title(page)).toHaveText(EN.names.documents);
  // File › New Tab says ⌘T; File › Close says Close Tab while there are several.
  await k(page, 'dv-menu-2').click();
  await expect(scene(page, '.dv-menu .dv-menu-item').filter({ hasText: EN.tabs[0] }).locator('kbd')).toHaveText('⌘T');
  await scene(page, '.dv-menu .dv-menu-item').filter({ hasText: EN.tabs[1] }).click();
  await expect(scene(page, '.fm-tabs-bar')).toHaveCount(0);
  await expect(title(page)).toHaveText(EN.names.downloads);
  // With one tab ⌘W closes the window.
  await emptySpot(page);
  await page.keyboard.press('Meta+w');
  await expect(scene(page, '.fm-win')).toBeHidden();
  expect(errors).toEqual([]);
});

test('neutral and compact: the shell parts followed (tabs off, status bar off, sidebar none, compact rows, no notes)', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page, 'ar', 1440, 900, 'deskshell-neutral');
  // The Mac's menu bar and dock; the window is the identity's own, its keys at the end.
  await expect(scene(page, '.dv-mac')).toHaveCount(1);
  await expect(scene(page, '.fm-win')).toHaveAttribute('data-look', 'neutral');
  expect(await keysAtEnd(page)).toBe(true);
  await expect(scene(page, '.fm-bar.dk-cmdbar')).toBeVisible();
  // Tabs off: no New Tab, ⌘T opens none; status bar off.
  await expect(status(page)).toHaveCount(0);
  await k(page, 'dv-menu-2').click();
  await expect(scene(page, '.dv-menu .dv-menu-item').filter({ hasText: AR.tabs[0] })).toHaveCount(0);
  await page.keyboard.press('Escape');
  await emptySpot(page);
  await page.keyboard.press('Meta+t');
  await expect(scene(page, '.fm-tabs-bar')).toHaveCount(0);
  // Quick Look's close key at the end of its bar.
  await k(page, 'it-notes').click();
  await page.keyboard.press(' ');
  await expect(scene(page, '.fm-ql .wn-ctl--close')).toHaveAttribute('data-k', 'ql-x');
  await k(page, 'ql-x').click();
  await expect(scene(page, '.fm-ql')).toHaveCount(0);
  // Compact (a Mac): rows tighter than the comfortable 28px; notify none: no notification.
  await useShell(page, 'deskshell-compact');
  await expect(scene(page, '.fm-win')).toHaveAttribute('data-density', 'compact');
  expect((await k(page, 'side-documents').boundingBox()).height).toBeLessThan(28);
  await expect(scene(page, '.fm-win .dv-lights')).toBeVisible();
  await k(page, 'it-notes').click();
  await page.keyboard.press('Meta+Backspace');
  await expect(k(page, 'it-notes')).toHaveCount(0);
  await expect(note(page)).toHaveCount(0);
  // A shell without a sidebar: hidden until View › Show Sidebar.
  await useShell(page, { template: 'deskshell-mac', overrides: { sidebar: 'none' } });
  await expect(scene(page, '.fm-side')).toHaveCount(0);
  await emptySpot(page);
  await page.keyboard.press('Meta+Alt+s');
  await expect(scene(page, '.fm-side')).toBeVisible();
  expect(errors).toEqual([]);
});

test('on a phone (375) the Windows and neutral looks fit, in both languages', async ({ page }) => {
  test.setTimeout(90000);
  const errors = watchErrors(page);
  for (const shell of ['deskshell-windows', 'deskshell-neutral']) {
    await open(page, 'ar', 375, 800, shell);
    const mod = shell === 'deskshell-windows' ? 'Control' : 'Meta';
    for (const lang of ['ar', 'en']) {
      await page.locator(`[data-preview-lang="${lang}"]`).click();
      await page.evaluate(() => window.Hawiya.preview.reset('files'));
      const seen = [['start', await sideways(page)]];
      await expect(scene(page, '.wn-taskbar')).toBeHidden();
      await expect(scene(page, '.fm-narrow')).toBeVisible();
      await k(page, 'nl-notes').click();
      await page.keyboard.press(' ');
      await expect(scene(page, '.fm-ql')).toBeVisible();
      seen.push(['quick look', await sideways(page)]);
      await page.keyboard.press('Escape');
      await page.keyboard.press(mod + '+i');
      await expect(scene(page, '.fm-info')).toBeVisible();
      seen.push(['info', await sideways(page)]);
      await page.keyboard.press('Escape');
      await k(page, 'tb-more').click();
      seen.push(['more', await sideways(page)]);
      await page.keyboard.press('Escape');
      await k(page, 'nl-notes').click();
      await page.keyboard.press(mod + '+Backspace');
      await expect(note(page)).toBeVisible();
      seen.push(['note', await sideways(page)]);
      expect([shell, lang, seen.filter((s) => s[1] > 1)]).toEqual([shell, lang, []]);
    }
  }
  expect(errors).toEqual([]);
});
