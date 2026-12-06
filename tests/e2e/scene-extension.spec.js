// The extension example is a reading-list extension in a browser on a Mac desktop that works (owner's requests,
// 2026-11-30: «as if it were a real experience», then «the computer like a real one: an experience close to 100%»;
// picker/scenes/extension.js on the device kit, picker/scenes/devices.js): the menu bar with the browser's menus
// (File → New Tab, Close Tab, Reopen Closed Tab; View zooms; History; Bookmarks; Window), the window keys, the dock;
// the browser's tabs (switch, close, a new one), back and forward per tab, the address field; the extension's key and
// badge, its popup under the key (Save, List, Settings) that a click outside closes; the small toolbar over the
// highlighted sentence; the browser's own menu with the extension's item; the extensions menu that pins the key; the
// options page; the new tab page. What the user did stays through a new identity and a language switch, and every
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
const extension = load('extension.js').scenes.extension;
const AR = extension.text.ar;
const EN = extension.text.en;
const KIT = load('devices.js').devices.text;
// The menu bar: the system's menu (0), the browser's own (1), then File (2), Edit, View, History, Bookmarks, Window,
// Help (8).
const FILE = 2;
const VIEW = 4;
const HISTORY = 5;
const BOOKMARKS = 6;
const WINDOW = 7;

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
// Opened like a user: the project type first, then its example.
async function open(page, width = 1440, height = 900) {
  await page.setViewportSize({ width, height });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.route('https://fonts.googleapis.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'text/css', body: '' })
  );
  await page.goto(PAGE);
  await page.locator('#project-type').selectOption('browser-extension');
  await page.locator('[data-preview-scene="extension"]').click();
  await page.locator('[data-preview-lang="ar"]').click();
}
const k = (page, name) => page.locator(`#preview [data-k="${name}"]`);
const scene = (page, css) => page.locator(`#preview .scene ${css}`);
const item = (page, menu, i) => k(page, `dv-item-${menu}-${i}`);
const focused = (page) =>
  page.evaluate(() => {
    const a = document.getElementById('preview').shadowRoot.activeElement;
    return a ? a.getAttribute('data-k') : null;
  });
const badge = (page) => scene(page, '.xt-badge');
const tabs = (page) => scene(page, '.dv-tabs [role="tab"]');
// The title of the tab in front (the tab's key also holds its favicon's letter).
const selectedTab = (page) => scene(page, '.dv-tabs [role="tab"][aria-selected="true"] .dv-tab-title');
const listTitles = (page) => scene(page, '.sc-recent > li > span:first-child > span').allTextContents();
const tabId = async (page, n) => Number((await tabs(page).nth(n).getAttribute('data-k')).slice(7));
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

test('the first state: a browser on a Mac desktop, the menu bar with its menus, two tabs, the popup closed; one press opens it under its key', async ({
  page
}) => {
  const errors = watchErrors(page);
  // The start state's contract (the scene's header comment).
  const s = extension.start();
  expect([s.active, s.tabs.map((t) => t.h[t.at]), !!s.xtPop, s.xtView || 'save', s.items.length]).toEqual([
    1,
    ['article', 'newtab'],
    false,
    'save',
    6
  ]);
  await open(page);
  await expect(scene(page, '.dv-mac')).toHaveCount(1);
  const names = await scene(page, '.dv-menubar-key').allTextContents();
  expect(names.slice(1)).toEqual([AR.browser, ...AR.menus]);
  await expect(scene(page, '.dv-window.dv-browser')).toBeVisible();
  await expect(tabs(page)).toHaveCount(2);
  await expect(selectedTab(page)).toHaveText(AR.pages.article[0]);
  await expect(k(page, 'dv-url')).toHaveValue(AR.pages.article[1]);
  await expect(k(page, 'dv-back')).toBeDisabled();
  await expect(k(page, 'dv-forward')).toBeDisabled();
  await expect(scene(page, '.sc-article h2')).toHaveText(AR.article.title);
  // The extension at work on the page: its key with its badge, its toolbar over the highlighted sentence. The popup
  // starts closed (it would cover half of a phone's window); the key calls for a press until it has been opened.
  await expect(scene(page, '.dv-tools [data-k="xt-action"]')).toHaveAccessibleName(AR.name);
  await expect(k(page, 'xt-action')).toHaveAttribute('aria-expanded', 'false');
  await expect(k(page, 'xt-action')).toHaveAttribute('data-hint', 'true');
  await expect(badge(page)).toHaveText('6');
  await expect(scene(page, '.sc-float')).toBeVisible();
  await expect(scene(page, 'mark')).toHaveText(AR.article.mark);
  await expect(scene(page, '.dv-popup')).toHaveCount(0);
  await k(page, 'xt-action').click();
  await expect(k(page, 'xt-action')).toHaveAttribute('aria-expanded', 'true');
  expect(await focused(page)).toBe('xt-ptab-save');
  const popup = scene(page, '.dv-popup.xt-popup');
  await expect(popup).toHaveAttribute('role', 'dialog');
  await expect(popup).toHaveAccessibleName(AR.name);
  const key = await k(page, 'xt-action').boundingBox();
  const box = await popup.boundingBox();
  expect(key.x + key.width / 2).toBeGreaterThan(box.x);
  expect(key.x + key.width / 2).toBeLessThan(box.x + box.width);
  expect(box.y).toBeGreaterThanOrEqual(key.y + key.height - 8);
  // Opened once, the key no longer calls; closed again, it stays quiet.
  await expect(k(page, 'xt-action')).not.toHaveAttribute('data-hint', 'true');
  await k(page, 'xt-action').click();
  await expect(scene(page, '.dv-popup')).toHaveCount(0);
  await expect(k(page, 'xt-action')).not.toHaveAttribute('data-hint', 'true');
  // The dock shows when the desktop is tall enough. Since the wider, taller preview (0ef5dcc, «Expand the desktop
  // preview») the stage at 1440×900 is tall already: the dock shows there.
  await expect(scene(page, '.dv-dock')).toBeVisible();
  // A shorter stage (the stacked layout under 70rem, as the stage was before): no dock. Full screen (the tool's key)
  // makes it tall: the dock shows.
  await page.setViewportSize({ width: 1024, height: 900 });
  await expect(scene(page, '.dv-dock')).toBeHidden();
  await page.locator('#stage-full').click();
  await expect(scene(page, '.dv-dock')).toBeVisible();
  await expect(scene(page, '.dv-dock-item[data-open="true"]')).toHaveAccessibleName(AR.browser);
  await page.locator('#stage-full').click();
  await expect(scene(page, '.dv-dock')).toBeHidden();
  expect(errors).toEqual([]);
});

test('the extension key opens and closes the popup; saving the page counts it, says so and can be undone', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'xt-action').click();
  await expect(scene(page, '.xt-popup')).toBeVisible();
  await k(page, 'xt-action').click();
  await expect(scene(page, '.xt-popup')).toHaveCount(0);
  await expect(k(page, 'xt-action')).toHaveAttribute('aria-expanded', 'false');
  await k(page, 'xt-action').click();
  expect(await focused(page)).toBe('xt-ptab-save');
  // The title, the tags (a new one typed with Enter), the folder and the reminder.
  await k(page, 'p-title').fill('مقال التباين');
  await k(page, 'tag-2').click();
  await expect(k(page, 'tag-2')).toHaveAttribute('aria-pressed', 'true');
  await k(page, 'tag-new').fill('مرجع');
  await k(page, 'tag-new').press('Enter');
  await expect(k(page, 'tag-3')).toHaveText('مرجع');
  await expect(k(page, 'tag-3')).toHaveAttribute('aria-pressed', 'true');
  expect(await focused(page)).toBe('tag-new');
  await k(page, 'p-folder').selectOption('2');
  await k(page, 'remind').click();
  await expect(k(page, 'remind')).toHaveAttribute('aria-checked', 'false');
  await k(page, 'p-save').click();
  await expect(badge(page)).toHaveText('7');
  await expect(scene(page, '.sc-toast')).toContainText(AR.toasts.saved);
  await expect(scene(page, '.sc-done')).toContainText(AR.saved[0]);
  expect(await focused(page)).toBe('unsave');
  await expect(scene(page, '.sc-recent li').first()).toContainText('مقال التباين');
  await expect(k(page, 'f-save')).toHaveAttribute('aria-pressed', 'true');
  await k(page, 'unsave').click();
  await expect(badge(page)).toHaveText('6');
  await expect(k(page, 'p-save')).toBeVisible();
  // Esc closes the popup and gives the focus to its key.
  await k(page, 'p-title').click();
  await page.keyboard.press('Escape');
  await expect(scene(page, '.xt-popup')).toHaveCount(0);
  expect(await focused(page)).toBe('xt-action');
  // A click outside the popup closes it, as in a real browser.
  await k(page, 'xt-action').click();
  await expect(scene(page, '.xt-popup')).toBeVisible();
  await scene(page, '.sc-article h2').click();
  await expect(scene(page, '.xt-popup')).toHaveCount(0);
  // The extension's own shortcut (Alt S) saves the page.
  await page.keyboard.press('Alt+KeyS');
  await expect(badge(page)).toHaveText('7');
  await expect(scene(page, '.sc-toast')).toContainText(AR.toasts.saved);
  expect(errors).toEqual([]);
});

test('the list: search as typed, folders, delete with undo in the popup, an empty result, open in a new tab', async ({
  page
}) => {
  await open(page);
  await k(page, 'xt-action').click();
  await k(page, 'xt-ptab-list').click();
  await expect(k(page, 'xt-ptab-list')).toHaveAttribute('aria-selected', 'true');
  expect(await listTitles(page)).toHaveLength(6);
  await k(page, 'search').fill('الخطوط');
  expect(await listTitles(page)).toEqual([AR.items[2][0]]);
  await k(page, 'search').fill('');
  await k(page, 'lf-3').click(); // Lessons
  expect(await listTitles(page)).toEqual([AR.items[3][0], AR.items[5][0]]);
  await k(page, 'lf-0').click();
  await k(page, 'del-2').click();
  await expect(badge(page)).toHaveText('5');
  await expect(scene(page, '.xt-popup .sc-ptoast')).toContainText(AR.toasts.deleted);
  expect(await focused(page)).toBe('toast-undo');
  await k(page, 'toast-undo').click();
  await expect(badge(page)).toHaveText('6');
  await expect(scene(page, '.xt-popup')).toBeVisible();
  await k(page, 'search').fill('zzz');
  await expect(scene(page, '.sc-empty strong')).toHaveText(AR.empty[0]);
  await k(page, 'clear-search').click();
  expect(await listTitles(page)).toHaveLength(6);
  expect(await focused(page)).toBe('search');
  // Open: the saved page in a new tab, in front; the popup there says it is saved.
  await k(page, 'open-3').click();
  await expect(scene(page, '.xt-popup')).toHaveCount(0);
  await expect(tabs(page)).toHaveCount(3);
  await expect(selectedTab(page)).toHaveText(AR.items[2][0]);
  await expect(k(page, 'dv-url')).toHaveValue(AR.items[2][1]);
  await expect(scene(page, '.sc-article h2')).toHaveText(AR.items[2][0]);
  await k(page, 'xt-action').click();
  await k(page, 'xt-ptab-save').click();
  await expect(scene(page, '.sc-done')).toContainText(AR.saved[0]);
  await expect(k(page, 'p-title')).toHaveValue(AR.items[2][0]);
});

test('the toolbar over the sentence: another highlight, save, share; the browser menu on a right click', async ({
  page
}) => {
  await open(page);
  const hue = () => scene(page, 'mark').getAttribute('data-hue');
  expect(await hue()).toBe('0');
  await k(page, 'xt-action').click();
  await expect(scene(page, '.xt-popup')).toBeVisible();
  await k(page, 'f-mark').click();
  expect(await hue()).toBe('1');
  await expect(scene(page, '.xt-popup')).toHaveCount(0); // a click on the page closed it
  await k(page, 'f-share').click();
  await expect(k(page, 'f-share')).toHaveAttribute('aria-expanded', 'true');
  expect(await focused(page)).toBe('sh-0');
  await page.keyboard.press('ArrowDown');
  expect(await focused(page)).toBe('sh-1');
  await page.keyboard.press('Enter');
  await expect(scene(page, '.sc-toast')).toContainText(AR.toasts.mailed);
  await k(page, 'f-save').click();
  await expect(badge(page)).toHaveText('7');
  await expect(k(page, 'f-save')).toContainText(AR.float[3]);
  await k(page, 'f-save').click();
  await expect(badge(page)).toHaveText('6');
  // The browser's own menu at the pointer, with the extension's item (back and forward greyed: nothing to go to).
  await scene(page, '.sc-article h2').click({ button: 'right' });
  await expect(scene(page, '.xt-menu [data-ext="true"]')).toHaveText(AR.browserMenu[3]);
  await expect(k(page, 'xt-ctx-0')).toBeDisabled();
  expect(await focused(page)).toBe('xt-ctx-2');
  await page.keyboard.press('ArrowDown');
  expect(await focused(page)).toBe('xt-ctx-3');
  await page.keyboard.press('Enter');
  await expect(badge(page)).toHaveText('7');
  await expect(scene(page, '.xt-menu')).toHaveCount(0);
  // A click elsewhere closes the menu (the kit's menu lies over the page: the click lands on its catcher there).
  await scene(page, '.sc-article h2').click({ button: 'right' });
  await expect(scene(page, '.xt-menu')).toBeVisible();
  await scene(page, '.sc-article .sc-meta').click({ force: true });
  await expect(scene(page, '.xt-menu')).toHaveCount(0);
  // The setting hides the toolbar.
  await k(page, 'xt-action').click();
  await k(page, 'xt-ptab-settings').click();
  await k(page, 'set-p0').click();
  await expect(k(page, 'set-p0')).toHaveAttribute('aria-checked', 'false');
  await expect(scene(page, '.sc-float')).toHaveCount(0);
});

test('the browser: tabs switch and close, back and forward per tab, a new tab, the address field', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  // Switch to the new tab page and back.
  await k(page, 'dv-tab-2').click();
  await expect(k(page, 'dv-tab-2')).toHaveAttribute('aria-selected', 'true');
  await expect(scene(page, '.sc-newtab')).toBeVisible();
  await expect(k(page, 'dv-url')).toHaveValue('');
  await expect(scene(page, '.xt-popup')).toHaveCount(0);
  await k(page, 'dv-tab-1').click();
  await expect(scene(page, '.sc-article h2')).toHaveText(AR.article.title);
  // A link on the page; back and forward through what this tab visited.
  await k(page, 'rel-0').click();
  await expect(k(page, 'dv-url')).toHaveValue(AR.items[0][1]);
  await expect(scene(page, '.sc-article h2')).toHaveText(AR.items[0][0]);
  await expect(k(page, 'dv-back')).toBeEnabled();
  await expect(k(page, 'dv-forward')).toBeDisabled();
  await k(page, 'dv-back').click();
  await expect(k(page, 'dv-url')).toHaveValue(AR.pages.article[1]);
  await expect(k(page, 'dv-back')).toBeDisabled();
  await expect(k(page, 'dv-forward')).toBeEnabled();
  expect(await focused(page)).toBe('dv-forward');
  await k(page, 'dv-forward').click();
  await expect(k(page, 'dv-url')).toHaveValue(AR.items[0][1]);
  // The other tab has its own history.
  await k(page, 'dv-tab-2').click();
  await expect(k(page, 'dv-back')).toBeDisabled();
  // History lists the pages visited; one opens in the tab in front.
  await k(page, 'dv-menu-' + HISTORY).click();
  const visited = scene(page, '.dv-menubar .dv-menu .dv-menu-item');
  await expect(visited.filter({ hasText: AR.items[0][0] })).toHaveCount(1);
  await expect(visited.filter({ hasText: AR.pages.article[0] })).toHaveCount(1);
  await visited.filter({ hasText: AR.items[0][0] }).click();
  await expect(scene(page, '.sc-article h2')).toHaveText(AR.items[0][0]);
  // The + key: a new tab in front, the address field ready to type.
  await k(page, 'dv-tab-new').click();
  await expect(tabs(page)).toHaveCount(3);
  await expect(scene(page, '.sc-newtab')).toBeVisible();
  expect(await focused(page)).toBe('dv-url');
  // A known address opens its page; another one cannot be reached; words are a search.
  await k(page, 'dv-url').fill('type.example.com');
  await k(page, 'dv-url').press('Enter');
  await expect(scene(page, '.sc-article h2')).toHaveText(AR.items[2][0]);
  await k(page, 'dv-url').fill('nowhere.test');
  await k(page, 'dv-url').press('Enter');
  await expect(scene(page, '.sc-oops h2')).toHaveText(AR.error[0]);
  await expect(selectedTab(page)).toHaveText('nowhere.test');
  await k(page, 'dv-url').fill('الخطوط');
  await k(page, 'dv-url').press('Enter');
  await expect(scene(page, '.sc-results')).toContainText(AR.items[2][0]);
  await k(page, 'res-0').click();
  await expect(scene(page, '.sc-article h2')).toHaveText(AR.items[2][0]);
  // Typing in the address field, then Esc: the address of the page comes back.
  await k(page, 'dv-url').fill('somewhere');
  await page.keyboard.press('Escape');
  await expect(k(page, 'dv-url')).toHaveValue(AR.items[2][1]);
  // Closing the tab in front brings the next one.
  const third = await tabId(page, 2);
  await k(page, `dv-tab-x-${third}`).click();
  await expect(tabs(page)).toHaveCount(2);
  await expect(k(page, `dv-tab-${third}`)).toHaveCount(0);
  await expect(selectedTab(page)).toHaveCount(1);
  expect(errors).toEqual([]);
});

test('the menu bar: File opens, closes and reopens tabs; View zooms; Bookmarks and the star; Window lists the tabs', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'xt-action').click();
  await k(page, `dv-menu-${FILE}`).click();
  await expect(k(page, `dv-menu-${FILE}`)).toHaveAttribute('aria-expanded', 'true');
  await expect(scene(page, '.xt-popup')).toHaveCount(0); // a click outside closed the popup
  await expect(item(page, FILE, 0)).toContainText(AR.file[0]);
  await expect(item(page, FILE, 0)).toContainText('⌘T');
  await expect(item(page, FILE, 1)).toBeDisabled(); // nothing closed yet
  await item(page, FILE, 0).click();
  await expect(scene(page, '.dv-menu')).toHaveCount(0);
  await expect(tabs(page)).toHaveCount(3);
  await expect(scene(page, '.sc-newtab')).toBeVisible();
  expect(await focused(page)).toBe('dv-url');
  // File → Close Tab, then Reopen Closed Tab.
  const opened = await tabId(page, 1);
  await k(page, `dv-menu-${FILE}`).click();
  await item(page, FILE, 2).click();
  await expect(tabs(page)).toHaveCount(2);
  await k(page, `dv-menu-${FILE}`).click();
  await expect(item(page, FILE, 1)).toBeEnabled();
  await item(page, FILE, 1).click();
  await expect(tabs(page)).toHaveCount(3);
  await expect(k(page, `dv-tab-${opened}`)).toHaveAttribute('aria-selected', 'true');
  // View → Zoom In: the page is larger and the address field shows it; a press there gives the actual size.
  await k(page, 'dv-tab-1').click();
  await k(page, `dv-menu-${VIEW}`).click();
  await item(page, VIEW, 2).click();
  await expect(k(page, 'zoom')).toBeVisible();
  await expect(scene(page, '.sc-web')).toHaveCSS('zoom', '1.1');
  await k(page, 'zoom').click();
  await expect(k(page, 'zoom')).toHaveCount(0);
  await expect(scene(page, '.sc-web')).toHaveCSS('zoom', '1');
  // The star bookmarks the page; Bookmarks lists it, checked for the page in front.
  await expect(k(page, 'dv-star')).toHaveAttribute('aria-pressed', 'false');
  await k(page, 'dv-star').click();
  await expect(k(page, 'dv-star')).toHaveAttribute('aria-pressed', 'true');
  await k(page, `dv-menu-${BOOKMARKS}`).click();
  await expect(item(page, BOOKMARKS, 0)).toHaveAttribute('aria-checked', 'true');
  const marks = scene(page, '.dv-menubar .dv-menu .dv-menu-item');
  await expect(marks.filter({ hasText: AR.pages.article[0] })).toHaveCount(1);
  await marks.filter({ hasText: AR.tiles[1][0] }).click();
  await expect(scene(page, '.sc-article h2')).toHaveText(AR.tiles[1][0]);
  // Window: the tabs, the one in front checked; another one comes to the front.
  await k(page, `dv-menu-${WINDOW}`).click();
  const list = scene(page, '.dv-menubar .dv-menu .dv-menu-item[role="menuitemcheckbox"]');
  await expect(list).toHaveCount(3);
  await expect(list.filter({ hasText: AR.tiles[1][0] })).toHaveAttribute('aria-checked', 'true');
  await list.filter({ hasText: AR.pages.newtab[0] }).first().click();
  await expect(scene(page, '.sc-newtab')).toBeVisible();
  expect(errors).toEqual([]);
});

test('the window keys: close and open again with the tabs kept; the last tab closes the window; File → Close Window', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'dv-light-close').click();
  await expect(scene(page, '.dv-window')).toHaveCount(0);
  await expect(scene(page, '.dv-empty')).toContainText(KIT.ar.closed[0]);
  await k(page, 'dv-reopen').click();
  await expect(tabs(page)).toHaveCount(2);
  await expect(scene(page, '.sc-article h2')).toHaveText(AR.article.title);
  // Closing both tabs closes the window; it opens again on a new tab.
  await k(page, 'dv-tab-x-2').click();
  await k(page, 'dv-tab-x-1').click();
  await expect(scene(page, '.dv-window')).toHaveCount(0);
  expect(await focused(page)).toBe('dv-reopen');
  await k(page, 'dv-reopen').click();
  await expect(tabs(page)).toHaveCount(1);
  await expect(scene(page, '.sc-newtab')).toBeVisible();
  await k(page, `dv-menu-${FILE}`).click();
  await item(page, FILE, 3).click();
  await expect(scene(page, '.dv-window')).toHaveCount(0);
  expect(await focused(page)).toBe('dv-reopen');
  expect(errors).toEqual([]);
});

test('the extensions menu: opens the extension, pins and unpins its key', async ({ page }) => {
  await open(page);
  await k(page, 'dv-puzzle').click();
  await expect(scene(page, '.xt-popup')).toHaveCount(0);
  await expect(scene(page, '.xt-extmenu')).toHaveAccessibleName(AR.extMenu[0]);
  await expect(k(page, 'dv-puzzle')).toHaveAttribute('aria-expanded', 'true');
  expect(await focused(page)).toBe('xt-em-open');
  await expect(k(page, 'xt-em-pin')).toHaveAttribute('aria-pressed', 'true');
  await k(page, 'xt-em-pin').click();
  await expect(k(page, 'xt-em-pin')).toHaveAttribute('aria-pressed', 'false');
  await expect(k(page, 'xt-action')).toHaveCount(0); // unpinned: no key in the toolbar
  await page.keyboard.press('Escape');
  await expect(scene(page, '.xt-extmenu')).toHaveCount(0);
  expect(await focused(page)).toBe('dv-puzzle');
  // Opened from the menu (the extension kit's), the popup opens with its key still unpinned.
  await k(page, 'dv-puzzle').click();
  await k(page, 'xt-em-open').click();
  await expect(scene(page, '.xt-popup')).toBeVisible();
  await expect(k(page, 'xt-action')).toHaveCount(0);
  await page.keyboard.press('Escape');
  await expect(k(page, 'xt-action')).toHaveCount(0);
  expect(await focused(page)).toBe('dv-puzzle');
  // Pinned again.
  await k(page, 'dv-puzzle').click();
  await k(page, 'xt-em-pin').click();
  await expect(k(page, 'xt-action')).toBeVisible();
});

test('the options page from the popup: sites to skip, export, delete everything', async ({ page }) => {
  await open(page);
  await k(page, 'xt-action').click();
  await k(page, 'xt-ptab-settings').click();
  await k(page, 'options').click();
  await expect(scene(page, '.xt-popup')).toHaveCount(0);
  await expect(tabs(page)).toHaveCount(3);
  await expect(selectedTab(page)).toHaveText(AR.pages.options[0]);
  await expect(k(page, 'dv-url')).toHaveValue(AR.pages.options[1]);
  await expect(scene(page, '.sc-options h2')).toHaveText(AR.options.title);
  // Again from the popup: the same tab comes to the front.
  await k(page, 'dv-tab-1').click();
  await k(page, 'xt-action').click();
  await k(page, 'xt-ptab-settings').click();
  await k(page, 'options').click();
  await expect(tabs(page)).toHaveCount(3);
  await expect(scene(page, '.sc-options h2')).toHaveText(AR.options.title);
  // Sites to skip: a wrong one refused, a right one added, one removed.
  await expect(scene(page, '.sc-sites li')).toHaveCount(2);
  await k(page, 'site-field').fill('not a site');
  await k(page, 'site-add').click();
  await expect(k(page, 'site-field')).toHaveAttribute('aria-invalid', 'true');
  await expect(scene(page, '.sc-error')).toHaveText(AR.options.skipError);
  await k(page, 'site-field').fill('news.example.net');
  await k(page, 'site-field').press('Enter');
  await expect(scene(page, '.sc-sites li')).toHaveCount(3);
  await expect(scene(page, '.sc-sites bdi').last()).toHaveText('news.example.net');
  await k(page, 'site-rm-0').click();
  await expect(scene(page, '.sc-sites li')).toHaveCount(2);
  await k(page, 'export').click();
  await expect(scene(page, '.sc-toast')).toContainText(AR.toasts.exported);
  await k(page, 'clear').click();
  expect(await focused(page)).toBe('clear-no');
  await k(page, 'clear-yes').click();
  await expect(badge(page)).toHaveCount(0); // nothing saved: no badge
  await expect(scene(page, '.sc-toast')).toContainText(AR.toasts.cleared);
});

test('signing out and in again, from the popup', async ({ page }) => {
  await open(page);
  await k(page, 'xt-action').click();
  await k(page, 'xt-ptab-settings').click();
  await k(page, 'signout-p').click();
  await expect(scene(page, '.xt-popup .sc-out')).toContainText(AR.account[2]);
  await k(page, 'signin-p').click();
  await expect(scene(page, '.xt-popup .sc-ptoast')).toContainText(AR.toasts.signedIn);
  await expect(k(page, 'signout-p')).toBeVisible();
});

test('what the user did stays through a new identity and a language switch', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'xt-action').click();
  await k(page, 'p-title').fill('My saved article');
  await k(page, 'p-save').click();
  await k(page, 'xt-ptab-list').click();
  await k(page, 'search').fill('My saved');
  await page.locator('[data-identity="warm-friendly"]').click();
  await page.locator('[data-preview-lang="en"]').click();
  await expect(k(page, 'xt-ptab-list')).toHaveAttribute('aria-selected', 'true');
  await expect(k(page, 'xt-ptab-list')).toHaveText(EN.ptabs[1]);
  expect(await listTitles(page)).toEqual(['My saved article']);
  await expect(badge(page)).toHaveText('7');
  await expect(scene(page, '.dv-menubar-key.dv-app-name')).toHaveText(EN.browser);
  await expect(selectedTab(page)).toHaveText(EN.pages.article[0]);
  await expect(page.locator('#preview .scene')).toHaveAttribute('dir', 'ltr');
  // English: ArrowRight is the next popup tab.
  await k(page, 'xt-ptab-list').focus();
  await page.keyboard.press('ArrowRight');
  await expect(k(page, 'xt-ptab-settings')).toHaveAttribute('aria-selected', 'true');
  expect(errors).toEqual([]);
});

test('the shortcuts the menus show work from the keyboard: ⌘T, ⌘W, ⇧⌘T, ⌘[ and ⌘], ⌘+ and ⌘0', async ({ page }) => {
  await open(page);
  await scene(page, '.sc-article h2').click();
  await page.keyboard.press('ControlOrMeta+KeyT');
  await expect(tabs(page)).toHaveCount(3);
  expect(await focused(page)).toBe('dv-url');
  await page.keyboard.press('ControlOrMeta+KeyW');
  await expect(tabs(page)).toHaveCount(2);
  await page.keyboard.press('ControlOrMeta+Shift+KeyT');
  await expect(tabs(page)).toHaveCount(3);
  await k(page, 'dv-tab-1').click();
  await k(page, 'rel-2').click();
  await page.keyboard.press('ControlOrMeta+BracketLeft');
  await expect(k(page, 'dv-url')).toHaveValue(AR.pages.article[1]);
  await page.keyboard.press('ControlOrMeta+BracketRight');
  await expect(k(page, 'dv-url')).toHaveValue(AR.items[2][1]);
  await page.keyboard.press('ControlOrMeta+Equal');
  await expect(k(page, 'zoom')).toBeVisible();
  await page.keyboard.press('ControlOrMeta+Digit0');
  await expect(k(page, 'zoom')).toHaveCount(0);
});

test('on a phone (375) every opened state fits, in both languages, and the page does not scroll sideways', async ({
  page
}) => {
  test.setTimeout(90000);
  const errors = watchErrors(page);
  await open(page, 375, 800);
  for (const lang of ['ar', 'en']) {
    await page.locator(`[data-preview-lang="${lang}"]`).click();
    await page.evaluate(() => window.Hawiya.preview.reset('extension'));
    const seen = [];
    const look = async (what) => seen.push([what, await fits(page)]);
    // The example opens on the page, the popup closed; opened, it spans the window under the toolbar.
    await expect(scene(page, '.dv-popup')).toHaveCount(0);
    await look('start');
    await k(page, 'xt-action').click();
    const pop = await scene(page, '.xt-popup').boundingBox();
    const win = await scene(page, '.dv-browser').boundingBox();
    expect(pop.width).toBeGreaterThan(win.width - 24);
    await look('save');
    await k(page, 'tag-new').fill('another tag');
    await k(page, 'tag-new').press('Enter');
    await k(page, 'p-save').click();
    await look('saved');
    await k(page, 'xt-ptab-list').click();
    await look('list');
    await k(page, 'xt-ptab-settings').click();
    await look('settings');
    await k(page, 'xt-action').click();
    await k(page, 'f-share').click();
    await look('share');
    await k(page, 'f-share').click();
    await scene(page, '.sc-article h2').click({ button: 'right' });
    await look('browser menu');
    await page.keyboard.press('Escape');
    await k(page, 'dv-puzzle').click();
    await look('extensions');
    await k(page, 'xt-em-options').click();
    await k(page, 'site-field').fill('x');
    await k(page, 'site-add').click();
    await k(page, 'clear').click();
    await look('options');
    await k(page, 'dv-tab-new').click();
    await look('new tab');
    await k(page, 'xt-action').click();
    await look('new tab with popup');
    await page.keyboard.press('Escape');
    await k(page, 'dv-url').fill('nowhere.test');
    await k(page, 'dv-url').press('Enter');
    await look('cannot reach');
    await k(page, 'dv-url').fill('design');
    await k(page, 'dv-url').press('Enter');
    await look('search');
    await k(page, 'dv-light-close').click();
    await look('closed');
    const bad = seen.filter(([, m]) => m.outside > 0 || m.sideways > 0);
    expect([lang, bad]).toEqual([lang, []]);
  }
  expect(errors).toEqual([]);
});

// Add-ons batch 8, part B: the reading list on the extension kit follows the identity's extension look (ext-shell)
// and pages (ext-pages). The default presets keep its own look (its badge in the danger color at the key's foot, its
// toolbar over the sentence, Save, List and Settings as tabs, the options page); the others change it.
async function use(page, element, template) {
  const ok = await page.evaluate(
    async ([e, t]) => {
      await window.Hawiya.library.load(e);
      return window.Hawiya.state.change((c) => (c.selections[e] = { template: t }), [e]);
    },
    [element, template]
  );
  expect(ok).toBe(true);
}

test('the default look on the kit: its own badge, its toolbar over the sentence, three tabs and no settings key', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await expect(badge(page)).toHaveAttribute('data-color', 'danger');
  const key = await k(page, 'xt-action').boundingBox();
  const b = await badge(page).boundingBox();
  expect(b.y + b.height).toBeGreaterThan(key.y + key.height - 3); // at the key's foot
  await expect(scene(page, '.sc-float')).toBeVisible();
  await k(page, 'xt-action').click();
  await expect(scene(page, '.xt-popup')).toHaveAttribute('data-layout', 'tabs');
  await expect(scene(page, '.xt-ptabs [role="tab"]')).toHaveCount(3);
  await expect(k(page, 'xt-pop-settings')).toHaveCount(0);
  await expect(scene(page, '.xt-pop-site')).toHaveCount(0); // no site switch: its sites to skip are in the options
  expect(errors).toEqual([]);
});

test('compact: a small popup, Save first and the others from its head, a dot on a colored icon, a chip in the text', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await use(page, 'ext-shell', 'extshell-compact');
  await expect(scene(page, '.xt-action .xt-tile')).toHaveAttribute('data-icon', 'glyph-on-color');
  await expect(badge(page)).toHaveAttribute('data-dot', 'true');
  await expect(badge(page)).toHaveText('');
  await expect(scene(page, '.sc-float')).toHaveCount(0);
  await expect(scene(page, '.xt-chip')).toBeVisible();
  await k(page, 'xt-in-save').click();
  await expect(k(page, 'xt-in-unsave')).toBeVisible();
  await k(page, 'xt-action').click();
  await expect(scene(page, '.xt-popup')).toHaveAttribute('data-size', 'compact');
  await expect(scene(page, '.xt-ptabs')).toHaveCount(0);
  await expect(k(page, 'unsave')).toBeVisible(); // Save: this page is saved
  await k(page, 'xt-view-list').click();
  await expect(k(page, 'search')).toBeVisible();
  await k(page, 'xt-pop-back').click();
  await k(page, 'xt-view-settings').click();
  await expect(k(page, 'set-p0')).toBeVisible();
  await k(page, 'options').click();
  await expect(scene(page, '.sc-options')).toBeVisible();
  expect(errors).toEqual([]);
});

test('side panel: a wide popup that lists its views, its settings in the browser’s side panel, a card on the page', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await use(page, 'ext-shell', 'extshell-sidepanel');
  await expect(badge(page)).toHaveAttribute('data-color', 'neutral');
  await expect(scene(page, '.xt-card')).toBeVisible();
  await k(page, 'xt-in-mark').click();
  expect(await scene(page, 'mark').getAttribute('data-hue')).toBe('1');
  await k(page, 'xt-action').click();
  await expect(scene(page, '.xt-popup')).toHaveAttribute('data-size', 'wide');
  await expect(k(page, 'xt-view-save')).toBeVisible();
  await expect(k(page, 'xt-view-list')).toBeVisible();
  await expect(k(page, 'xt-view-settings')).toHaveCount(0);
  await k(page, 'xt-view-list').click();
  await expect(k(page, 'search')).toBeVisible();
  await k(page, 'xt-pop-settings').click();
  await expect(scene(page, '.xt-side')).toBeVisible();
  await k(page, 'set-s0').click();
  await expect(k(page, 'set-s0')).toHaveAttribute('aria-checked', 'false');
  await expect(scene(page, '.xt-card')).toHaveCount(0); // the setting hides what shows on the page
  await k(page, 'xt-side-x').click();
  await expect(scene(page, '.xt-side')).toHaveCount(0);
  // Help opens the side panel too; the extensions menu has no options page here.
  await k(page, 'dv-menu-8').click();
  await k(page, 'dv-item-8-0').click();
  await expect(scene(page, '.xt-side')).toBeVisible();
  await k(page, 'dv-puzzle').click();
  await expect(k(page, 'xt-em-side')).toBeVisible();
  await expect(k(page, 'xt-em-options')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('simple, in English: the compact browser, a letter for its icon, no badge, nothing in the page', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await page.locator('[data-preview-lang="en"]').click();
  await use(page, 'ext-shell', 'extshell-simple');
  await expect(scene(page, '.xt-browser')).toHaveAttribute('data-xt-look', 'safari');
  await expect(scene(page, '.xt-action .xt-letter')).toHaveText(EN.name.charAt(0));
  await expect(badge(page)).toHaveCount(0);
  await expect(scene(page, '.sc-float, .xt-chip, .xt-card')).toHaveCount(0);
  await k(page, 'xt-action').click();
  await expect(scene(page, '.xt-popup')).toHaveAttribute('data-layout', 'single');
  await expect(scene(page, '.xt-popup')).toHaveAccessibleName(EN.name);
  await k(page, 'p-save').click();
  await expect(scene(page, '.xt-popup .sc-done')).toContainText(EN.saved[0]);
  await expect(scene(page, '.xt-popup')).not.toContainText(/[؀-ۿ]/);
  expect(errors).toEqual([]);
});

test('the full pages: a submenu on a right click, the address keyword, its new tab page, remove, the survey, install again, the welcome', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await use(page, 'ext-pages', 'extpages-full');
  // The right-click menu: the extension's name with its items.
  await scene(page, '.sc-article h2').click({ button: 'right' });
  await k(page, 'xt-ctx-ext').click();
  await expect(k(page, 'xt-sub-0')).toHaveText(AR.ctxItems[0]);
  await k(page, 'xt-sub-1').click();
  await expect(scene(page, '.xt-popup')).toBeVisible();
  await expect(k(page, 'xt-ptab-list')).toHaveAttribute('aria-selected', 'true');
  await page.keyboard.press('Escape');
  // «قراءة» and a space: the list's pages as suggestions.
  await k(page, 'dv-url').fill(AR.keyword + ' ');
  await expect(scene(page, '.xt-kw')).toBeVisible();
  await page.keyboard.type('الخطوط');
  await expect(scene(page, '.xt-sug')).toHaveCount(2);
  await page.keyboard.press('Enter');
  await expect(scene(page, '.sc-article h2')).toHaveText(AR.items[2][0]);
  // Its own new tab page, until the usual one is asked back.
  await k(page, 'dv-tab-2').click();
  await expect(scene(page, '.xt-newtab[data-kind="dashboard"]')).toBeVisible();
  await k(page, 'xt-nt-restore').click();
  await expect(scene(page, '.sc-newtab')).toBeVisible();
  // Remove: asked first, then the goodbye page with its questions; install again; the welcome.
  await k(page, 'dv-puzzle').click();
  await k(page, 'xt-em-remove').click();
  await k(page, 'xt-ask-yes').click();
  await expect(k(page, 'xt-action')).toHaveCount(0);
  await expect(scene(page, '.xt-bye[data-kind="survey"]')).toBeVisible();
  await k(page, 'xt-why-1').check();
  await k(page, 'xt-why-send').click();
  await expect(scene(page, '.xt-bye [role="status"]')).toBeVisible();
  await k(page, 'xt-bye-again').click();
  await k(page, 'xt-explain-go').click();
  await k(page, 'xt-inst-add').click();
  await expect(scene(page, '.xt-welcome')).toBeVisible();
  await expect(k(page, 'xt-action')).toBeVisible();
  await k(page, 'xt-step-try').click();
  await expect(scene(page, '.sc-article h2')).toHaveText(AR.article.title);
  await expect(scene(page, '.xt-popup')).toBeVisible();
  expect(errors).toEqual([]);
});

test('the light pages, in English: remove says so in a toast, no goodbye page; the new tab is the browser’s own', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await page.locator('[data-preview-lang="en"]').click();
  await use(page, 'ext-pages', 'extpages-light');
  await k(page, 'dv-tab-2').click();
  await expect(scene(page, '.sc-newtab')).toBeVisible();
  await expect(scene(page, '.sc-widget')).toHaveCount(0);
  await k(page, 'dv-puzzle').click();
  await k(page, 'xt-em-remove').click();
  await k(page, 'xt-ask-yes').click();
  await expect(scene(page, '.sc-toast')).toContainText(EN.toasts.removed);
  await expect(scene(page, '.xt-bye')).toHaveCount(0);
  await expect(tabs(page)).toHaveCount(2);
  // Without the extension: no item of its own in the right-click menu, no toolbar over the sentence.
  await k(page, 'dv-tab-1').click();
  await expect(scene(page, '.sc-float')).toHaveCount(0);
  await scene(page, '.sc-article h2').click({ button: 'right' });
  await expect(scene(page, '.xt-menu [data-ext="true"]')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('on a phone (375) the other looks fit too, in both languages', async ({ page }) => {
  test.setTimeout(120000);
  const errors = watchErrors(page);
  await open(page, 375, 800);
  for (const shell of ['extshell-compact', 'extshell-sidepanel', 'extshell-simple']) {
    await use(page, 'ext-shell', shell);
    for (const lang of ['ar', 'en']) {
      await page.locator(`[data-preview-lang="${lang}"]`).click();
      await page.evaluate(() => window.Hawiya.preview.reset('extension'));
      const seen = [];
      const look = async (what) => seen.push([what, await fits(page)]);
      await look('start');
      await k(page, 'xt-action').click();
      await look('popup');
      if (shell === 'extshell-sidepanel') {
        await k(page, 'xt-view-list').click();
        await look('list');
        await k(page, 'xt-pop-settings').click();
        await look('side panel');
        await k(page, 'xt-side-x').click();
      } else {
        await k(page, 'xt-view-list').click();
        await look('list');
        await page.keyboard.press('Escape');
      }
      // On a phone the side panel look's card covers most of the page: it closes first.
      if (shell === 'extshell-sidepanel') {
        await look('card');
        await k(page, 'xt-in-x').click();
        await expect(scene(page, '.xt-card')).toHaveCount(0);
      }
      await scene(page, '.sc-article h2').click({ button: 'right' });
      await look('browser menu');
      await page.keyboard.press('Escape');
      await k(page, 'dv-puzzle').click();
      await look('extensions');
      const bad = seen.filter(([, m]) => m.outside > 0 || m.sideways > 0);
      expect([shell, lang, bad]).toEqual([shell, lang, []]);
    }
  }
  expect(errors).toEqual([]);
});
