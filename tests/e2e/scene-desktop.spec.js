// The desktop example is a notes app on a Mac desktop that works (owner's requests, 2026-11-30: «as if it were a real
// experience», then «the computer, set it up like a real one: an experience close to 100%»; picker/scenes/desktop.js
// on the device kit, picker/scenes/devices.js): the menu bar with the app's menus (a click, arrows, Esc, items that do
// what they say, checked items, a search field in Help), the window keys (close and open again, minimize to the dock,
// full screen without the menu bar and the dock), the about box, the dock only when the window is tall enough; in the
// app: folders of the user's own, tags, search and sorting, a gallery, tabs, typing with a live word count and
// «saving…» or File → Save, formatting and lists, ticks, undo and redo, the note's own menu with Recently Deleted and a
// question before a delete for good, sharing, sheets to export and print, the settings in a second window with tabs
// that apply at once, shortcuts. What the user did stays through a new identity and a language switch, and every
// opened state fits a phone.
'use strict';
const { test, expect } = require('./stage-test.js');
const path = require('path');
const { pathToFileURL } = require('url');

const PAGE = pathToFileURL(path.join(__dirname, '../../picker/index.html')).href;
const load = (file) => {
  const ctx = { self: {} };
  require('vm').runInNewContext(
    require('fs').readFileSync(path.join(__dirname, '../../picker/scenes', file), 'utf8'),
    ctx
  );
  return ctx.self.Hawiya;
};
const desktop = load('desktop.js').scenes.desktop;
const AR = desktop.text.ar;
const EN = desktop.text.en;
const KIT = load('devices.js').devices.text;
// The menu bar: the system's menu (0), the app's (1), then File (2), Edit, Format, View, Window, Help (7).
const FILE = 2;
const EDIT = 3;
const VIEW = 5;
const HELP = 7;

function watchErrors(page) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error' && !/fonts\.googleapis|ERR_|net::|Failed to load resource/.test(m.text())) {
      errors.push(m.text());
    }
  });
  return errors;
}
// The identity's desktop app shell (add-ons batch 7): the tests below were written for the Mac (deskshell-mac); the
// first identity of the page may use another, so each test picks its shell.
async function useShell(page, shell) {
  const done = await page.evaluate(async (s) => {
    await window.Hawiya.library.load('desktop-shell');
    return window.Hawiya.state.change((c) => (c.selections['desktop-shell'] = { template: s }), ['desktop-shell']);
  }, shell);
  expect(done).toBe(true);
}
// Opened like a user: the project type first, then its example.
async function open(page, width = 1440, height = 900, shell = 'deskshell-mac') {
  await page.setViewportSize({ width, height });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.route('https://fonts.googleapis.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'text/css', body: '' })
  );
  await page.goto(PAGE);
  await useShell(page, shell);
  await page.locator('#project-type').selectOption('desktop-app');
  await page.locator('[data-preview-scene="desktop"]').click();
  await page.locator('[data-preview-lang="ar"]').click();
}
const k = (page, key) => page.locator(`#preview [data-k="${key}"]`);
const scene = (page, css) => page.locator(`#preview .scene ${css}`);
const item = (page, menu, i) => k(page, `dv-item-${menu}-${i}`);
const menuItem = (page, label) => scene(page, '.dv-menubar .dv-menu .dv-menu-item').filter({ hasText: label });
const focused = (page) =>
  page.evaluate(() => {
    const a = document.getElementById('preview').shadowRoot.activeElement;
    return a ? a.getAttribute('data-k') : null;
  });
const titles = (page) => scene(page, '.nt-note .nt-note-title > strong').allTextContents();
const fits = (page) =>
  page.evaluate(() => {
    const wrap = document.getElementById('preview').shadowRoot.querySelector('.scene');
    const box = wrap.getBoundingClientRect();
    let worst = 0;
    let who = '';
    wrap.querySelectorAll('*').forEach((n) => {
      const r = n.getBoundingClientRect();
      if (r.width === 0) return;
      const o = Math.max(box.left - r.left, r.right - box.right);
      if (o > worst) {
        worst = o;
        who = typeof n.className === 'string' ? n.className : n.tagName;
      }
    });
    const d = document.documentElement;
    return {
      outside: Math.round(worst),
      sideways: Math.max(wrap.scrollWidth - wrap.clientWidth, d.scrollWidth - d.clientWidth),
      who
    };
  });
const fontSize = (page, key) => k(page, key).evaluate((n) => parseFloat(getComputedStyle(n).fontSize));

test('the first state: a Mac desktop, the menu bar with the app menus, the notes window, the dock when tall enough', async ({
  page
}) => {
  const errors = watchErrors(page);
  // The start state's contract (the scene's header comment).
  const s = desktop.start();
  expect([s.folder, s.active, s.tabs, s.layout, s.panel, s.sheet]).toEqual(['all', 1, [1, 2], 'list', null, null]);
  await open(page);
  await expect(scene(page, '.dv-mac')).toHaveCount(1);
  const names = await scene(page, '.dv-menubar-key').allTextContents();
  expect(names.slice(1)).toEqual([
    AR.app,
    ...['file', 'edit', 'format', 'view', 'window', 'help'].map((m) => AR.menus[m])
  ]);
  await expect(scene(page, '.dv-window.nt-win')).toBeVisible();
  await expect(scene(page, '.dv-sidebar')).toBeVisible();
  await expect(scene(page, '.dv-titlebar .nt-bar')).toBeVisible();
  await expect(scene(page, '.nt-title strong')).toHaveText(AR.folders[0][1]);
  expect(await titles(page)).toEqual([0, 1, 2, 3, 4].map((i) => AR.notes[i][0]));
  await expect(scene(page, '.nt-group').first()).toHaveText(AR.groups[0]);
  await expect(k(page, 'title')).toHaveValue(AR.notes[0][0]);
  // macOS sizes: 13 px text, compact rows.
  expect(await fontSize(page, 'folder-all')).toBe(13);
  expect((await k(page, 'folder-all').boundingBox()).height).toBeLessThanOrEqual(32);
  // The dock shows when the desktop is tall enough. Since the wider, taller preview (0ef5dcc, «Expand the desktop
  // preview») the stage at 1440×900 is tall already: the dock shows there.
  await expect(scene(page, '.dv-mac')).toHaveAttribute('data-room', 'tall');
  await expect(scene(page, '.dv-dock')).toBeVisible();
  // A shorter stage (the stacked layout under 70rem, as the stage was before): short, no dock. Full screen (the
  // tool's key) makes it tall: the dock shows.
  await page.setViewportSize({ width: 1024, height: 900 });
  await expect(scene(page, '.dv-mac')).toHaveAttribute('data-room', 'short');
  await expect(scene(page, '.dv-dock')).toBeHidden();
  await page.locator('#stage-full').click();
  await expect(scene(page, '.dv-mac')).toHaveAttribute('data-room', 'tall');
  await expect(scene(page, '.dv-dock')).toBeVisible();
  await expect(scene(page, '.dv-dock-item[data-open="true"]')).toHaveAccessibleName(AR.app);
  await page.locator('#stage-full').click();
  await expect(scene(page, '.dv-dock')).toBeHidden();
  expect(errors).toEqual([]);
});

test('the menu bar: File from a click, arrows inside and to the next menu, ⌘N makes a note, View switches list and gallery, Esc closes', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, `dv-menu-${FILE}`).click();
  await expect(k(page, `dv-menu-${FILE}`)).toHaveAttribute('aria-expanded', 'true');
  await expect(scene(page, '.dv-menu')).toHaveCount(1);
  expect(await focused(page)).toBe(`dv-item-${FILE}-0`);
  await expect(item(page, FILE, 0)).toContainText(AR.items.newNote);
  await expect(item(page, FILE, 0).locator('kbd')).toHaveText('⌘N');
  await page.keyboard.press('ArrowDown');
  expect(await focused(page)).toBe(`dv-item-${FILE}-1`);
  await page.keyboard.press('ArrowUp');
  expect(await focused(page)).toBe(`dv-item-${FILE}-0`);
  // Arabic: ArrowLeft is the next menu in the reading direction.
  await page.keyboard.press('ArrowLeft');
  await expect(k(page, `dv-menu-${EDIT}`)).toHaveAttribute('aria-expanded', 'true');
  await expect(k(page, `dv-menu-${FILE}`)).toHaveAttribute('aria-expanded', 'false');
  // Its first item that can be chosen (nothing to undo or redo yet).
  await expect(item(page, EDIT, 0)).toBeDisabled();
  expect(await focused(page)).toBe(`dv-item-${EDIT}-2`);
  // Esc closes it, the focus back on the menu's name.
  await page.keyboard.press('Escape');
  await expect(scene(page, '.dv-menu')).toHaveCount(0);
  expect(await focused(page)).toBe(`dv-menu-${EDIT}`);
  // File → New Note: a new note in the list and in a tab, its title ready for typing.
  const before = (await titles(page)).length;
  await k(page, `dv-menu-${FILE}`).click();
  await item(page, FILE, 0).click();
  await expect(scene(page, '.dv-menu')).toHaveCount(0);
  expect((await titles(page)).length).toBe(before + 1);
  expect(await focused(page)).toBe('title');
  await expect(scene(page, '.nt-tab')).toHaveCount(3);
  await expect(scene(page, '.nt-group').first()).toHaveText(AR.groups[0]);
  // View: «as List» and «as Gallery» are checked items.
  await k(page, `dv-menu-${VIEW}`).click();
  await expect(item(page, VIEW, 0)).toHaveAttribute('role', 'menuitemcheckbox');
  await expect(item(page, VIEW, 0)).toHaveAttribute('aria-checked', 'true');
  await expect(item(page, VIEW, 1)).toHaveAttribute('aria-checked', 'false');
  await item(page, VIEW, 1).click();
  await expect(scene(page, '.nt-gallery')).toBeVisible();
  await expect(scene(page, '.nt-list')).toHaveCount(0);
  await expect(k(page, 'layout-gallery')).toHaveAttribute('aria-pressed', 'true');
  await k(page, `dv-menu-${VIEW}`).click();
  await expect(item(page, VIEW, 1)).toHaveAttribute('aria-checked', 'true');
  await expect(item(page, VIEW, 0)).toHaveAttribute('aria-checked', 'false');
  // A gallery card opens its note full width, with a back key to the gallery.
  await page.keyboard.press('Escape');
  await k(page, 'card-3').click();
  await expect(k(page, 'title')).toHaveValue(AR.notes[2][0]);
  await expect(scene(page, '.nt-gallery')).toBeHidden();
  await k(page, 'back').click();
  await expect(scene(page, '.nt-gallery')).toBeVisible();
  await k(page, `dv-menu-${VIEW}`).click();
  await item(page, VIEW, 0).click();
  await expect(scene(page, '.nt-list')).toBeVisible();
  // View → Show Sidebar is checked; unchecked, the sidebar goes.
  await k(page, `dv-menu-${VIEW}`).click();
  await expect(menuItem(page, AR.items.sidebar)).toHaveAttribute('aria-checked', 'true');
  await menuItem(page, AR.items.sidebar).click();
  await expect(scene(page, '.dv-sidebar')).toBeHidden();
  await k(page, 'side').click();
  await expect(scene(page, '.dv-sidebar')).toBeVisible();
  // A click elsewhere closes an open menu (the kit's catcher covers the desktop while a menu is open).
  await k(page, `dv-menu-${VIEW}`).click();
  await expect(scene(page, '.dv-menu')).toHaveCount(1);
  const page1 = await scene(page, '.nt-page').boundingBox();
  await page.mouse.click(page1.x + 20, page1.y + 20);
  await expect(scene(page, '.dv-menu')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('Help: a search field that finds menu items and runs them; the shortcuts window; the about box', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, `dv-menu-${HELP}`).click();
  await expect(k(page, 'help-q')).toBeFocused();
  await page.keyboard.type('مجلد');
  await expect(scene(page, '.nt-helphead')).toHaveText(AR.items.found);
  await expect(k(page, 'help-0')).toContainText(AR.items.newFolder);
  await expect(k(page, 'help-0')).toContainText(AR.menus.file);
  await k(page, 'help-0').click();
  // New Folder: named in place.
  await expect(k(page, 'rename')).toBeFocused();
  await page.keyboard.type('السفر');
  await page.keyboard.press('Enter');
  await expect(k(page, 'folder-f1')).toContainText('السفر');
  await expect(k(page, 'folder-f1')).toHaveAttribute('aria-current', 'true');
  // Nothing found says so.
  await k(page, `dv-menu-${HELP}`).click();
  await page.keyboard.type('zzz');
  await expect(scene(page, '.nt-helphead')).toHaveText(AR.items.none);
  await page.keyboard.press('Escape');
  await expect(scene(page, '.dv-menu')).toHaveCount(0);
  expect(await focused(page)).toBe(`dv-menu-${HELP}`);
  // The keyboard shortcuts, from the menus' own keys.
  await k(page, `dv-menu-${HELP}`).click();
  await menuItem(page, AR.items.shortcuts).click();
  await expect(scene(page, '.nt-panel')).toHaveAccessibleName(AR.keysTitle);
  await expect(scene(page, '.nt-keys')).toContainText(AR.items.newNote);
  await expect(scene(page, '.nt-keys kbd').first()).toHaveText('⌘,');
  await k(page, 'panel-close').click();
  await expect(scene(page, '.nt-panel')).toHaveCount(0);
  // About, from Help and from the app's menu: the kit's box with the app's name.
  await k(page, `dv-menu-${HELP}`).click();
  await menuItem(page, AR.items.about).click();
  await expect(scene(page, '.dv-about')).toHaveAccessibleName(AR.app);
  await expect(k(page, 'dv-about-ok')).toBeFocused();
  await k(page, 'dv-about-ok').click();
  await expect(scene(page, '.dv-about')).toHaveCount(0);
  await k(page, 'dv-menu-1').click();
  await item(page, 1, 0).click();
  await expect(scene(page, '.dv-about')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(scene(page, '.dv-about')).toHaveCount(0);
  expect(await focused(page)).toBe('dv-menu-1');
  expect(errors).toEqual([]);
});

test('the window keys: close and open again, minimize to the dock and back, full screen without the menu bar and the dock', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  // Close: an empty desktop with a key to open the window again.
  await k(page, 'dv-light-close').click();
  await expect(scene(page, '.dv-window')).toHaveCount(0);
  await expect(scene(page, '.dv-empty')).toContainText(KIT.ar.closed[0]);
  await k(page, 'dv-reopen').click();
  await expect(scene(page, '.nt-win')).toBeVisible();
  await expect(k(page, 'title')).toHaveValue(AR.notes[0][0]);
  // Minimize: the window goes to the dock; the app's key in the dock brings it back.
  await page.locator('#stage-full').click();
  await expect(scene(page, '.dv-dock')).toBeVisible();
  await k(page, 'dv-light-min').click();
  await expect(scene(page, '.dv-window')).toHaveCount(0);
  await expect(scene(page, '.dv-empty')).toContainText(KIT.ar.minimized[0]);
  await scene(page, '.dv-dock-item[data-open="true"]').click();
  await expect(scene(page, '.nt-win')).toBeVisible();
  // Full screen (the green key): no menu bar, no dock; the same key comes back.
  await k(page, 'dv-light-zoom').click();
  await expect(scene(page, '.dv-mac')).toHaveAttribute('data-win', 'full');
  await expect(scene(page, '.dv-menubar')).toBeHidden();
  await expect(scene(page, '.dv-dock')).toBeHidden();
  await expect(k(page, 'dv-light-zoom')).toHaveAccessibleName(KIT.ar.keys[3]);
  await k(page, 'dv-light-zoom').click();
  await expect(scene(page, '.dv-menubar')).toBeVisible();
  await expect(scene(page, '.dv-dock')).toBeVisible();
  // File → Close Window, then the window opens as the settings say: a new note.
  await k(page, 'dv-menu-1').click();
  await item(page, 1, 1).click();
  await k(page, 'p-start').selectOption('1');
  await k(page, 'panel-close').click();
  const before = (await titles(page)).length;
  await k(page, `dv-menu-${FILE}`).click();
  await menuItem(page, AR.items.close).click();
  await expect(scene(page, '.dv-window')).toHaveCount(0);
  expect(await focused(page)).toBe('dv-reopen');
  await k(page, 'dv-reopen').click();
  expect((await titles(page)).length).toBe(before + 1);
  await expect(k(page, 'title')).toBeFocused();
  await expect(k(page, 'title')).toHaveValue('');
  expect(errors).toEqual([]);
});

test('folders, tags, search and sorting filter the list; groups by date; an empty result says so', async ({ page }) => {
  await open(page);
  await k(page, 'folder-work').click();
  expect(await titles(page)).toEqual([AR.notes[0][0], AR.notes[3][0]]);
  await expect(k(page, 'folder-work')).toHaveAttribute('aria-current', 'true');
  await expect(scene(page, '.nt-title strong')).toHaveText(AR.folders[2][1]);
  await k(page, 'folder-all').click();
  await k(page, 'tag-1').click();
  await expect(k(page, 'tag-1')).toHaveAttribute('aria-pressed', 'true');
  expect(await titles(page)).toEqual([AR.notes[1][0]]);
  await k(page, 'tag-1').click();
  await k(page, 'search').fill('المشتريات');
  expect(await titles(page)).toEqual([AR.notes[2][0]]);
  await k(page, 'search').fill('لا يوجد');
  await expect(scene(page, '.nt-notes .nt-empty strong')).toHaveText(AR.emptyList[0]);
  // Esc in the search field clears it.
  await k(page, 'search').press('Escape');
  await expect(k(page, 'search')).toHaveValue('');
  expect((await titles(page)).length).toBe(5);
  // Groups: pinned, the last seven days, the last thirty.
  expect(await scene(page, '.nt-group').allTextContents()).toEqual([AR.groups[0], AR.groups[2], AR.groups[3]]);
  // Oldest first: the pinned note stays on top, then the oldest.
  await k(page, 'sort').selectOption('1');
  const oldest = await titles(page);
  expect(oldest.slice(0, 2)).toEqual([AR.notes[0][0], AR.notes[4][0]]);
  // By title (from the View menu): one group after the pinned one.
  await k(page, `dv-menu-${VIEW}`).click();
  await menuItem(page, AR.items.sortBy.replace('{s}', AR.sorts[2])).click();
  await expect(k(page, 'sort')).toHaveValue('2');
  expect(await scene(page, '.nt-group').allTextContents()).toEqual([AR.groups[0], AR.groups[4]]);
  // Arrows move through the list (the open note follows, the focus stays in the list).
  await k(page, 'note-1').click();
  await page.keyboard.press('ArrowDown');
  const second = await focused(page);
  expect(second).toMatch(/^note-\d$/);
  await expect(k(page, second)).toHaveAttribute('aria-current', 'true');
});

test('tabs, formatting and lists, ticks, undo and redo; the last tab closed leaves an empty editor', async ({
  page
}) => {
  await open(page);
  await k(page, 'note-4').click();
  await expect(scene(page, '.nt-tab')).toHaveCount(3);
  await expect(k(page, 'title')).toHaveValue(AR.notes[3][0]);
  await expect(k(page, 'tab-4')).toHaveAttribute('aria-current', 'page');
  await k(page, 'tab-1').click();
  await expect(k(page, 'title')).toHaveValue(AR.notes[0][0]);
  // Bold from the format bar, italic from the Format menu, underline from ⌘U.
  await k(page, 'fmt-b').click();
  await expect(k(page, 'fmt-b')).toHaveAttribute('aria-pressed', 'true');
  expect(await k(page, 'body').evaluate((b) => getComputedStyle(b).fontWeight)).toBe('700');
  await k(page, 'dv-menu-4').click();
  await menuItem(page, AR.items.italic).click();
  expect(await k(page, 'body').evaluate((b) => getComputedStyle(b).fontStyle)).toBe('italic');
  await k(page, 'body').click();
  await page.keyboard.press('Meta+U');
  expect(await k(page, 'body').evaluate((b) => getComputedStyle(b).textDecorationLine)).toBe('underline');
  await k(page, 'dv-menu-4').click();
  await expect(menuItem(page, AR.items.underline)).toHaveAttribute('aria-checked', 'true');
  await page.keyboard.press('Escape');
  // A bulleted list, and Edit → Undo takes it back (its label says what it undoes), Redo again.
  await k(page, 'fmt-bullets').click();
  await expect(k(page, 'body')).toHaveValue('• ' + AR.notes[0][1]);
  await expect(k(page, 'fmt-bullets')).toHaveAttribute('aria-pressed', 'true');
  await k(page, `dv-menu-${EDIT}`).click();
  await expect(item(page, EDIT, 0)).toContainText(AR.items.undoWhat.replace('{what}', AR.acts.list));
  await item(page, EDIT, 0).click();
  await expect(k(page, 'body')).toHaveValue(AR.notes[0][1]);
  await page.keyboard.press('Meta+Shift+Z');
  await expect(k(page, 'body')).toHaveValue('• ' + AR.notes[0][1]);
  // A tick, undone with ⌘Z.
  await expect(k(page, 'check-2')).toHaveAttribute('aria-checked', 'false');
  await k(page, 'check-2').click();
  await expect(k(page, 'check-2')).toHaveAttribute('aria-checked', 'true');
  await page.keyboard.press('Meta+Z');
  await expect(k(page, 'check-2')).toHaveAttribute('aria-checked', 'false');
  // Window → Show Next Tab.
  await k(page, 'dv-menu-6').click();
  await menuItem(page, AR.items.nextTab).click();
  await expect(k(page, 'title')).toHaveValue(AR.notes[1][0]);
  for (const id of [1, 2, 4]) await k(page, 'close-' + id).click();
  await expect(scene(page, '.nt-editor .nt-empty strong')).toHaveText(AR.emptyEditor[0]);
  await k(page, 'new-empty').click();
  await expect(k(page, 'title')).toBeFocused();
});

test('typing: the tab, the title bar of the list and the word count follow; «saving…»; without autosave File → Save', async ({
  page
}) => {
  await open(page);
  await k(page, 'compose').click();
  await expect(k(page, 'title')).toBeFocused();
  await page.keyboard.type('موعد الطبيب');
  await expect(scene(page, '.nt-note[aria-current="true"] strong')).toHaveText('موعد الطبيب');
  await expect(scene(page, '.nt-tab[data-on="true"] .nt-tab-key')).toHaveText('موعد الطبيب');
  await expect(scene(page, '.nt-group').nth(1)).toHaveText(AR.groups[1]);
  await page.keyboard.press('Enter');
  await expect(k(page, 'body')).toBeFocused();
  await page.keyboard.type('الخميس الساعة الرابعة');
  await expect(scene(page, '.nt-sync')).toHaveText(AR.status.saving);
  await expect(scene(page, '.nt-words')).toHaveText(AR.status.words.few.replace('{n}', '3'));
  await expect(scene(page, '.nt-sync')).toHaveText(AR.status.saved, { timeout: 3000 });
  // The caret stayed in the field through every redraw.
  await expect(k(page, 'body')).toBeFocused();
  expect(await k(page, 'body').inputValue()).toBe('الخميس الساعة الرابعة');
  // Undo takes the whole run of typing back at once.
  await k(page, `dv-menu-${EDIT}`).click();
  await expect(item(page, EDIT, 0)).toContainText(AR.acts.typing);
  // Without autosave: «edited» until File → Save.
  await page.keyboard.press('Escape');
  await k(page, 'dv-menu-1').click();
  await item(page, 1, 1).click();
  await k(page, 'p-auto').uncheck();
  await k(page, 'panel-close').click();
  await k(page, `dv-menu-${FILE}`).click();
  await expect(menuItem(page, AR.items.save)).toBeDisabled();
  await page.keyboard.press('Escape');
  await k(page, 'body').click();
  await page.keyboard.type(' مساءً');
  await expect(scene(page, '.nt-sync')).toHaveText(AR.status.edited);
  await k(page, `dv-menu-${FILE}`).click();
  await menuItem(page, AR.items.save).click();
  await expect(scene(page, '.nt-sync')).toHaveText(AR.status.saved);
});

test('the note menu: a right click, pin, move, delete to Recently Deleted with undo, recover, delete for good after a question', async ({
  page
}) => {
  await open(page);
  await k(page, 'note-3').click({ button: 'right' });
  await expect(scene(page, '.nt-ctx')).toBeVisible();
  expect(await focused(page)).toBe('cm-0');
  await page.keyboard.press('ArrowDown');
  expect(await focused(page)).toBe('cm-1');
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('Enter'); // pin
  expect((await titles(page)).slice(0, 2)).toEqual([AR.notes[0][0], AR.notes[2][0]]);
  await expect(scene(page, '.nt-toast')).toContainText(AR.toasts.pinned);
  // Move to Work.
  await k(page, 'note-3').click({ button: 'right' });
  await scene(page, '.nt-ctx .dv-menu-item').filter({ hasText: AR.folders[2][1] }).click();
  await expect(scene(page, '.nt-toast')).toContainText(AR.toasts.moved.replace('{f}', AR.folders[2][1]));
  await expect(k(page, 'folder-work').locator('.nt-count')).toHaveText('3');
  // Delete: to Recently Deleted; the notification's Undo brings it back.
  await k(page, 'note-3').click({ button: 'right' });
  await scene(page, '.nt-ctx [data-danger="true"]').click();
  expect(await titles(page)).not.toContain(AR.notes[2][0]);
  await expect(scene(page, '.nt-toast')).toContainText(AR.toasts.deleted);
  await expect(k(page, 'folder-trash').locator('.nt-count')).toHaveText('1');
  await k(page, 'toast-undo').click();
  expect(await titles(page)).toContain(AR.notes[2][0]);
  await expect(k(page, 'folder-trash').locator('.nt-count')).toHaveText('0');
  // Deleted again (the Delete key on the row); in Recently Deleted it reads only, and recovers.
  await k(page, 'note-3').focus();
  await page.keyboard.press('Delete');
  await k(page, 'folder-trash').click();
  expect(await titles(page)).toEqual([AR.notes[2][0]]);
  await k(page, 'note-3').click();
  await expect(k(page, 'title')).toHaveAttribute('readonly', '');
  await k(page, 'recover').click();
  await expect(scene(page, '.nt-toast')).toContainText(AR.toasts.recovered);
  await expect(scene(page, '.nt-notes .nt-empty strong')).toHaveText(AR.emptyTrash[0]);
  // Delete for good: asked first in a sheet, the focus on Cancel; Esc keeps it.
  await k(page, 'folder-all').click();
  await k(page, 'note-3').click({ button: 'right' });
  await scene(page, '.nt-ctx [data-danger="true"]').click();
  await k(page, 'folder-trash').click();
  await k(page, 'note-3').click({ button: 'right' });
  await scene(page, '.nt-ctx [data-danger="true"]').click();
  await expect(scene(page, '.nt-sheet')).toHaveAccessibleName(AR.erase[0].replace('{n}', AR.notes[2][0]));
  await expect(scene(page, '.nt-sheet')).toHaveAttribute('aria-modal', 'true');
  expect(await focused(page)).toBe('sheet-cancel');
  await page.keyboard.press('Escape');
  await expect(scene(page, '.nt-sheet')).toHaveCount(0);
  expect(await focused(page)).toBe('note-3');
  await k(page, 'note-3').click({ button: 'right' });
  await scene(page, '.nt-ctx [data-danger="true"]').click();
  await k(page, 'sheet-ok').click();
  await expect(scene(page, '.nt-toast')).toContainText(AR.toasts.erased);
  await k(page, 'folder-all').click();
  expect(await titles(page)).not.toContain(AR.notes[2][0]);
});

test('share: copy the link, a wrong address refused, a right one invited', async ({ page }) => {
  await open(page);
  await k(page, 'share').click();
  await expect(k(page, 'share')).toHaveAttribute('aria-expanded', 'true');
  expect(await focused(page)).toBe('copy-link');
  await k(page, 'invite').fill('not-an-address');
  await k(page, 'invite-send').click();
  await expect(k(page, 'invite')).toHaveAttribute('aria-invalid', 'true');
  await k(page, 'invite').fill('reem@example.com');
  await k(page, 'invite').press('Enter');
  await expect(scene(page, '.nt-people bdi')).toHaveText('reem@example.com');
  await k(page, 'copy-link').click();
  await expect(scene(page, '.nt-toast')).toContainText(AR.toasts.copied);
  await expect(scene(page, '.nt-pop')).toHaveCount(0);
  // Esc closes it, and a click elsewhere does too.
  await k(page, 'share').click();
  await page.keyboard.press('Escape');
  await expect(scene(page, '.nt-pop')).toHaveCount(0);
  expect(await focused(page)).toBe('share');
  await k(page, 'share').click();
  await k(page, 'note-2').click();
  await expect(scene(page, '.nt-pop')).toHaveCount(0);
  await expect(k(page, 'title')).toHaveValue(AR.notes[1][0]);
});

test('sheets: export asks a name (an empty one refused), print checks the copies', async ({ page }) => {
  await open(page);
  await k(page, `dv-menu-${FILE}`).click();
  await menuItem(page, AR.items.exportPdf).click();
  await expect(scene(page, '.nt-sheet')).toHaveAccessibleName(AR.exportBox[0]);
  await expect(k(page, 'ex-name')).toBeFocused();
  await expect(k(page, 'ex-name')).toHaveValue(AR.notes[0][0] + '.pdf');
  await k(page, 'ex-name').fill('');
  await k(page, 'sheet-ok').click();
  await expect(k(page, 'ex-name')).toHaveAttribute('aria-invalid', 'true');
  await expect(scene(page, '.nt-hint[data-bad="true"]')).toHaveText(AR.exportBox[6]);
  await k(page, 'ex-name').fill('plan');
  await k(page, 'ex-where').selectOption('1');
  await k(page, 'ex-name').press('Enter');
  await expect(scene(page, '.nt-sheet')).toHaveCount(0);
  await expect(scene(page, '.nt-toast')).toContainText(AR.toasts.exported.replace('{f}', 'plan.pdf'));
  expect(await focused(page)).toBe(`dv-menu-${FILE}`);
  // Print: Tab stays in the sheet; 0 copies refused; Cancel puts the focus back.
  await k(page, `dv-menu-${FILE}`).click();
  await menuItem(page, AR.items.print).click();
  await expect(k(page, 'pr-printer')).toBeFocused();
  await k(page, 'pr-copies').fill('0');
  await k(page, 'sheet-ok').click();
  await expect(k(page, 'pr-copies')).toHaveAttribute('aria-invalid', 'true');
  await expect(k(page, 'pr-copies')).toBeFocused();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  expect(await focused(page)).toBe('pr-printer');
  await k(page, 'pr-copies').fill('2');
  await k(page, 'sheet-ok').click();
  await expect(scene(page, '.nt-toast')).toContainText(AR.toasts.printed);
});

test('settings: a second window with tabs in its title bar that apply at once, in front or behind the main window', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  const start = await fontSize(page, 'body');
  // From the app's menu, as on a Mac (⌘, too).
  await k(page, 'dv-menu-1').click();
  await item(page, 1, 1).click();
  const panel = scene(page, '.nt-panel');
  await expect(panel).toHaveAccessibleName(AR.prefs.tabs[0]);
  await expect(scene(page, '.nt-panelbar [role="tablist"] [role="tab"]')).toHaveCount(3);
  expect(await focused(page)).toBe('ptab-0');
  // Arabic: ArrowLeft is the next tab; the window's title follows.
  await page.keyboard.press('ArrowLeft');
  expect(await focused(page)).toBe('ptab-1');
  await expect(k(page, 'ptab-1')).toHaveAttribute('aria-selected', 'true');
  await expect(panel).toHaveAccessibleName(AR.prefs.tabs[1]);
  // Accounts: upgrade, sign out and in again.
  await k(page, 'upgrade').click();
  await expect(scene(page, '.nt-plan')).toHaveText(AR.prefs.account[3][1]);
  await expect(scene(page, '.nt-toast')).toContainText(AR.toasts.upgraded);
  await k(page, 'signout').click();
  await expect(scene(page, '.nt-account strong')).toHaveText(AR.prefs.account[6]);
  await k(page, 'signin').click();
  await expect(scene(page, '.nt-account strong')).toHaveText(AR.prefs.account[0]);
  // Appearance: the text size resizes the note as it moves; dark makes the app's windows dark.
  await k(page, 'ptab-2').click();
  await k(page, 'size').fill('22');
  expect(await fontSize(page, 'body')).toBeGreaterThan(start * 1.4);
  const light = await scene(page, '.nt-editor').evaluate((n) => getComputedStyle(n).backgroundColor);
  await k(page, 'theme-1').click();
  await expect(k(page, 'theme-1')).toHaveAttribute('aria-checked', 'true');
  await expect(scene(page, '.nt-win')).toHaveAttribute('data-force', 'dark');
  await expect(panel).toHaveAttribute('data-force', 'dark');
  expect(await scene(page, '.nt-editor').evaluate((n) => getComputedStyle(n).backgroundColor)).not.toBe(light);
  // A click on the main window brings it to the front; the Window menu brings the settings back.
  await k(page, 'folder-all').click();
  await expect(panel).toHaveAttribute('data-front', 'false');
  await k(page, 'dv-menu-6').click();
  await menuItem(page, AR.prefs.tabs[2]).click();
  await expect(panel).toHaveAttribute('data-front', 'true');
  // Restore Defaults; Esc closes the window, what was set stays.
  await k(page, 'p-reset').click();
  expect(await fontSize(page, 'body')).toBeCloseTo(start, 1);
  await expect(scene(page, '.nt-win')).not.toHaveAttribute('data-force', 'dark');
  await k(page, 'size').fill('18');
  await page.keyboard.press('Escape');
  await expect(panel).toHaveCount(0);
  expect(await focused(page)).toBe('dv-menu-6');
  expect(await fontSize(page, 'body')).toBeGreaterThan(start * 1.2);
  // General: the word count switched off.
  await k(page, 'body').click();
  await page.keyboard.press('Meta+Comma');
  await k(page, 'ptab-0').click();
  await k(page, 'p-words').uncheck();
  await expect(scene(page, '.nt-words')).toHaveCount(0);
  await k(page, 'p-lang').selectOption('1');
  await expect(scene(page, '.nt-facts')).toContainText(AR.status.langs[1]);
  expect(errors).toEqual([]);
});

test('what the user did stays through a new identity and a language switch', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'note-5').click();
  await k(page, 'title').fill('My own title');
  await k(page, 'folder-archive').click();
  await k(page, 'layout-gallery').click();
  await page.locator('[data-identity="warm-friendly"]').click();
  await page.locator('[data-preview-lang="en"]').click();
  await expect(k(page, 'folder-archive')).toHaveAttribute('aria-current', 'true');
  await expect(k(page, 'layout-gallery')).toHaveAttribute('aria-pressed', 'true');
  await expect(scene(page, '.nt-card strong')).toHaveText(['My own title']);
  await expect(k(page, `dv-menu-${FILE}`)).toHaveText(EN.menus.file);
  await expect(scene(page, '.dv-app-name')).toHaveText(EN.app);
  await expect(page.locator('#preview .scene')).toHaveAttribute('dir', 'ltr');
  // English: ArrowRight is the next menu.
  await k(page, `dv-menu-${FILE}`).click();
  await page.keyboard.press('ArrowRight');
  await expect(k(page, `dv-menu-${EDIT}`)).toHaveAttribute('aria-expanded', 'true');
  await expect(item(page, EDIT, 0)).toContainText(EN.items.undoWhat.replace('{what}', EN.acts.typing));
  expect(errors).toEqual([]);
});

test('on a phone (375) every opened state fits, the folders open from the toolbar, the list and the note take turns', async ({
  page
}) => {
  test.setTimeout(90000);
  const errors = watchErrors(page);
  await open(page, 375, 800);
  for (const lang of ['ar', 'en']) {
    const T = lang === 'ar' ? AR : EN;
    await page.locator(`[data-preview-lang="${lang}"]`).click();
    await page.evaluate(() => window.Hawiya.preview.reset('desktop'));
    const seen = [];
    const look = async (what) => seen.push([what, await fits(page)]);
    await look('start');
    // The kit hides the sidebar and the app's menus; the toolbar's folders key opens the folders over the window.
    await expect(scene(page, '.dv-sidebar')).toBeHidden();
    await expect(k(page, `dv-menu-${FILE}`)).toBeHidden();
    await expect(k(page, 'title')).toBeHidden();
    await k(page, 'drawer').click();
    await expect(k(page, 'drawer')).toHaveAttribute('aria-expanded', 'true');
    await expect(scene(page, '.dv-sidebar')).toBeVisible();
    await look('folders');
    await k(page, 'folder-work').click();
    await expect(scene(page, '.dv-sidebar')).toBeHidden();
    await expect(scene(page, '.nt-title strong')).toHaveText(T.folders[2][1]);
    await k(page, 'note-1').click();
    await expect(k(page, 'title')).toBeVisible();
    await expect(scene(page, '.nt-list')).toBeHidden();
    await look('note');
    await k(page, 'share').click();
    await look('share');
    await k(page, 'share').click();
    await k(page, 'back').click();
    await expect(scene(page, '.nt-list')).toBeVisible();
    await k(page, 'note-1').click({ button: 'right' });
    await look('note menu');
    await scene(page, '.nt-ctx [data-danger="true"]').click();
    await look('deleted');
    await k(page, 'drawer').click();
    await k(page, 'folder-trash').click();
    await k(page, 'note-1').click({ button: 'right' });
    await scene(page, '.nt-ctx [data-danger="true"]').click();
    await expect(scene(page, '.nt-sheet')).toBeVisible();
    await look('question');
    await k(page, 'sheet-cancel').click();
    await k(page, 'dv-menu-1').click();
    await look('app menu');
    await item(page, 1, 1).click();
    for (const tab of [0, 1, 2]) {
      await k(page, 'ptab-' + tab).click();
      await look('settings ' + tab);
    }
    await k(page, 'panel-close').click();
    await k(page, 'layout-gallery').evaluate((b) => b.click());
    await look('gallery');
    await k(page, 'dv-menu-1').click();
    await item(page, 1, 0).click();
    await look('about');
    await k(page, 'dv-about-ok').click();
    await k(page, 'dv-light-close').click();
    await look('closed');
    const bad = seen.filter(([, m]) => m.outside > 0 || m.sideways > 1);
    expect([lang, bad]).toEqual([lang, []]);
  }
  expect(errors).toEqual([]);
});

/* ---------- the identity's desktop app shell (add-ons batch 7, part B2): Windows, neutral, compact ---------- */

const DESK = load('desktop-kit.js').deskKit.text;
// Where the window keys sit against the title: at the end of the title bar (the left in Arabic, as Windows mirrors).
const keysAtEnd = (page) =>
  page.evaluate(() => {
    const r = document.getElementById('preview').shadowRoot;
    const w = r.querySelector('.nt-win');
    const keys = w.querySelector('.wn-controls').getBoundingClientRect();
    const title = w.querySelector('.wn-title').getBoundingClientRect();
    return getComputedStyle(w).direction === 'rtl' ? keys.right <= title.left : keys.left >= title.right;
  });

test('Windows: a Windows 11 app, the menus in the window with Ctrl keys, the keys at the end, the update window', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page, 1440, 900, 'deskshell-windows');
  await expect(scene(page, '.dv-win11')).toHaveCount(1);
  await expect(scene(page, '.dv-mac')).toHaveCount(0);
  await expect(scene(page, '.wn-taskbar')).toBeVisible();
  // The menus inside the window: File first (dv-menu-0), then the app's; Help last.
  const names = await scene(page, '.nt-win .wn-menubar-key').allTextContents();
  expect(names).toEqual(['file', 'edit', 'format', 'view', 'window', 'help'].map((m) => AR.menus[m]));
  expect(await keysAtEnd(page)).toBe(true);
  // The toolbar is the command bar under the menus, with the keys' names (the Windows preset shows labels).
  await expect(scene(page, '.nt-bar.dk-cmdbar')).toBeVisible();
  await expect(scene(page, '.nt-bar [data-k="compose"] .dk-tool-label')).toHaveText(AR.tools.compose);
  // File: Ctrl shortcuts, then Settings (Ctrl+,) and Exit (Alt+F4) as on Windows.
  await k(page, 'dv-menu-0').click();
  await expect(scene(page, '.wn-menu')).toBeVisible();
  await expect(k(page, 'dv-item-0-0').locator('kbd')).toHaveText('Ctrl+N');
  await expect(k(page, 'dv-item-0-1').locator('kbd')).toHaveText('Ctrl+Shift+N');
  await expect(scene(page, '.wn-menu kbd').filter({ hasText: 'Alt+F4' })).toHaveCount(1);
  await scene(page, '.wn-menu .dv-menu-item').filter({ hasText: DESK.ar.settings }).click();
  await expect(scene(page, '.nt-panel')).toBeVisible();
  // Its close key is a Windows close key at the end of its bar.
  await expect(scene(page, '.nt-panel .wn-ctl--close')).toHaveAttribute('data-k', 'panel-close');
  await k(page, 'panel-close').click();
  await expect(scene(page, '.nt-panel')).toHaveCount(0);
  // Ctrl+N makes a note (the shortcuts are Ctrl on Windows).
  const before = (await titles(page)).length;
  await k(page, 'search').click();
  await page.keyboard.press('Control+n');
  await expect(k(page, 'title')).toBeFocused();
  await k(page, 'folder-all').click();
  expect((await titles(page)).length).toBe(before + 1);
  // Arrows move between the window's menus.
  await k(page, 'dv-menu-0').click();
  await page.keyboard.press('ArrowLeft');
  await expect(k(page, 'dv-menu-1')).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Escape');
  // Help › Check for updates: available → the download's progress → restart → the app says it was updated.
  await k(page, 'dv-menu-5').click();
  await scene(page, '.wn-menu .dv-menu-item').filter({ hasText: DESK.ar.check }).click();
  await expect(k(page, 'dk-win-update')).toBeVisible();
  await expect(k(page, 'dk-win-update')).toContainText(AR.update[0]);
  await k(page, 'dk-upd-get').click();
  await expect(scene(page, '[data-k="dk-win-update"] [role="progressbar"]')).toBeVisible();
  await expect(k(page, 'dk-upd-restart')).toBeVisible({ timeout: 5000 });
  await k(page, 'dk-upd-restart').click();
  await expect(k(page, 'dk-win-update')).toHaveCount(0);
  await expect(scene(page, '.wn-toasts .dk-note')).toContainText('1.1');
  // Help › About is the kit's about window on Windows, with the new version.
  await k(page, 'dv-menu-5').click();
  await scene(page, '.wn-menu .dv-menu-item').filter({ hasText: AR.items.about }).click();
  await expect(k(page, 'dk-win-about')).toContainText('1.1');
  await k(page, 'dk-about-ok').click();
  await expect(k(page, 'dk-win-about')).toHaveCount(0);
  // English: the keys at the end are on the right.
  await page.locator('[data-preview-lang="en"]').click();
  expect(await keysAtEnd(page)).toBe(true);
  // A note's delete: the notification is a toast over the taskbar, at the bottom.
  await k(page, 'note-3').click({ button: 'right' });
  await k(page, 'cm-4').click();
  const toast = await scene(page, '.nt-toast').boundingBox();
  const bar = await scene(page, '.wn-taskbar').boundingBox();
  expect(toast.y + toast.height).toBeLessThanOrEqual(bar.y);
  expect(toast.y).toBeGreaterThan(bar.y - 200);
  expect(errors).toEqual([]);
});

test('neutral and compact: the identity window in the Mac frame, the shell parts followed (tabs, status bar, sidebar)', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page, 1440, 900, 'deskshell-neutral');
  // The Mac's menu bar and dock; the window is the identity's own, its keys at the end.
  await expect(scene(page, '.dv-mac')).toHaveCount(1);
  await expect(scene(page, '.nt-win')).toHaveAttribute('data-look', 'neutral');
  expect(await keysAtEnd(page)).toBe(true);
  await expect(k(page, `dv-menu-${FILE}`)).toHaveText(AR.menus.file);
  // Titled: the toolbar is a band under the title bar; labels; tabs off: one note at a time, no strip; status off.
  await expect(scene(page, '.nt-bar.dk-cmdbar')).toBeVisible();
  await expect(scene(page, '.nt-tab')).toHaveCount(0);
  await expect(scene(page, '.nt-tabs')).toBeHidden();
  await expect(scene(page, '.nt-status')).toHaveCount(0);
  await expect(k(page, 'title')).toHaveValue(AR.notes[0][0]);
  await k(page, 'note-2').click();
  await expect(k(page, 'title')).toHaveValue(AR.notes[1][0]);
  // The settings window: the close key at the end of its bar.
  await page.keyboard.press('Meta+,');
  await expect(scene(page, '.nt-panel .wn-ctl--close')).toBeVisible();
  await k(page, 'panel-close').click();
  await expect(scene(page, '.nt-panel')).toHaveCount(0);
  // Compact (a Mac): the Mac window, rows tighter than the comfortable 28px.
  await useShell(page, 'deskshell-compact');
  await expect(scene(page, '.nt-win .dv-lights')).toBeVisible();
  await expect(scene(page, '.nt-win')).toHaveAttribute('data-density', 'compact');
  expect((await k(page, 'folder-all').boundingBox()).height).toBeLessThan(28);
  // A shell without a sidebar: the side column is hidden until View › Sidebar shows it.
  const none = await page.evaluate(async () => {
    const H = window.Hawiya;
    return H.state.change(
      (c) => (c.selections['desktop-shell'] = { template: 'deskshell-mac', overrides: { sidebar: 'none' } }),
      ['desktop-shell']
    );
  });
  expect(none).toBe(true);
  await expect(scene(page, '.nt-win .dv-sidebar')).toBeHidden();
  await expect(k(page, 'side')).toHaveAttribute('aria-pressed', 'false');
  await k(page, 'side').click();
  await expect(scene(page, '.nt-win .dv-sidebar')).toBeVisible();
  expect(errors).toEqual([]);
});

test('on a phone (375) the Windows and neutral looks fit, without the taskbar and the window menus', async ({
  page
}) => {
  test.setTimeout(90000);
  const errors = watchErrors(page);
  for (const shell of ['deskshell-windows', 'deskshell-neutral']) {
    await open(page, 375, 800, shell);
    for (const lang of ['ar', 'en']) {
      await page.locator(`[data-preview-lang="${lang}"]`).click();
      await page.evaluate(() => window.Hawiya.preview.reset('desktop'));
      const seen = [['start', await fits(page)]];
      await expect(scene(page, '.wn-taskbar')).toBeHidden();
      await expect(scene(page, '.wn-menubar')).toBeHidden();
      await k(page, 'drawer').click();
      seen.push(['drawer', await fits(page)]);
      await page.keyboard.press('Escape');
      await k(page, 'note-3').click();
      seen.push(['note', await fits(page)]);
      await page.keyboard.press('Control+,');
      seen.push(['prefs', await fits(page)]);
      await k(page, 'panel-close').click();
      const bad = seen.filter(([, m]) => m.outside > 0 || m.sideways > 1);
      expect([shell, lang, bad]).toEqual([shell, lang, []]);
    }
  }
  expect(errors).toEqual([]);
});
