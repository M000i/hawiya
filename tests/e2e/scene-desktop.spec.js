// The desktop example works like a real notes app (owner's request, 2026-11-30: «as if it were a real experience»;
// picker/scenes/desktop.js): menus from the mouse and the keyboard, window keys, folders, tags, search and sorting,
// tabs, typing with a live word count and «saving…», formatting, the checklist, sharing, the note's own menu with a
// confirmed delete and undo, preferences with a live text size, about. What the user did stays through a new
// identity and a language switch, and every opened state fits a phone.
'use strict';
const { test, expect } = require('./stage-test.js');
const path = require('path');
const { pathToFileURL } = require('url');

const PAGE = pathToFileURL(path.join(__dirname, '../../picker/index.html')).href;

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
async function open(page, width = 1440, height = 900) {
  await page.setViewportSize({ width, height });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.route('https://fonts.googleapis.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'text/css', body: '' })
  );
  await page.goto(PAGE);
  await page.locator('[data-preview-scene="desktop"]').click();
}
const k = (page, name) => page.locator(`#preview [data-k="${name}"]`);
const inScene = (page, sel) => page.locator(`#preview ${sel}`);
const T = (page, lang = 'ar') => page.evaluate((l) => window.Hawiya.scenes.desktop.text[l], lang);
const active = (page) =>
  page.evaluate(() => {
    const a = document.getElementById('preview').shadowRoot.activeElement;
    return a ? a.getAttribute('data-k') : null;
  });
const noteTitles = (page) => inScene(page, '.sc-note .sc-note-head > strong').allTextContents();
// Nothing stands outside the example's box and nothing makes it scroll sideways.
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
    return { outside: Math.round(worst), sideways: wrap.scrollWidth - wrap.clientWidth, who };
  });

test('the menus open from a click and from the keyboard, one at a time, and close on Esc or a click elsewhere', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  const t = await T(page);
  await k(page, 'm-0').click();
  await expect(k(page, 'm-0')).toHaveAttribute('aria-expanded', 'true');
  await expect(inScene(page, '[role="menu"]')).toHaveCount(1);
  await expect(inScene(page, '[role="menu"]')).toHaveAccessibleName(t.menus[0][0]);
  expect(await active(page)).toBe('mi-0-0');
  await page.keyboard.press('ArrowDown');
  expect(await active(page)).toBe('mi-0-1');
  await page.keyboard.press('End');
  expect(await active(page)).toBe('mi-0-4');
  // Arabic: ArrowLeft is the next menu in the reading direction.
  await page.keyboard.press('ArrowLeft');
  await expect(k(page, 'm-1')).toHaveAttribute('aria-expanded', 'true');
  await expect(k(page, 'm-0')).toHaveAttribute('aria-expanded', 'false');
  expect(await active(page)).toBe('mi-1-0');
  await page.keyboard.press('Escape');
  await expect(inScene(page, '[role="menu"]')).toHaveCount(0);
  expect(await active(page)).toBe('m-1');
  // A click elsewhere closes it.
  await k(page, 'm-2').click();
  await expect(inScene(page, '[role="menu"]')).toHaveCount(1);
  await inScene(page, '.sc-page').click({ position: { x: 5, y: 5 } });
  await expect(inScene(page, '[role="menu"]')).toHaveCount(0);
  // Help → About opens a small window; OK closes it.
  await k(page, 'm-3').click();
  await inScene(page, '[data-action="about"]').click();
  await expect(inScene(page, '[role="dialog"]')).toHaveAccessibleName(t.about[0]);
  expect(await active(page)).toBe('about-ok');
  await k(page, 'about-ok').click();
  await expect(inScene(page, '[role="dialog"]')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('a new note from the menu, typed into: the list, the tab, the title bar, the word count and «saving…» follow', async ({
  page
}) => {
  await open(page);
  const t = await T(page);
  const before = (await noteTitles(page)).length;
  await k(page, 'm-0').click();
  await inScene(page, '[data-action="new"]').click();
  expect((await noteTitles(page)).length).toBe(before + 1);
  expect(await active(page)).toBe('title');
  await page.keyboard.type('موعد الطبيب');
  await expect(inScene(page, '.sc-note[aria-current="true"] strong')).toHaveText('موعد الطبيب');
  await expect(inScene(page, '.sc-wintitle')).toHaveText('موعد الطبيب — ' + t.app);
  await expect(inScene(page, '.sc-doctab[data-on="true"] > button').first()).toHaveText('موعد الطبيب');
  await k(page, 'body').click();
  await page.keyboard.type('الخميس الساعة الرابعة');
  await expect(inScene(page, '.sc-sync')).toHaveText(t.status[1]);
  await expect(inScene(page, '.sc-facts > span').first()).toHaveText('3 ' + t.status[2]);
  await expect(inScene(page, '.sc-sync')).toHaveText(t.status[0], { timeout: 3000 });
  // The caret stayed in the field through every redraw.
  expect(await active(page)).toBe('body');
  expect(await k(page, 'body').inputValue()).toBe('الخميس الساعة الرابعة');
});

test('folders, tags, search and sorting filter the list; an empty result says so', async ({ page }) => {
  await open(page);
  const t = await T(page);
  await k(page, 'folder-work').click();
  expect(await noteTitles(page)).toEqual([t.notes[0][0], t.notes[3][0]]);
  await expect(k(page, 'folder-work')).toHaveAttribute('aria-current', 'true');
  await k(page, 'folder-all').click();
  await k(page, 'tag-1').click();
  expect(await noteTitles(page)).toEqual([t.notes[1][0]]);
  await k(page, 'tag-1').click();
  await k(page, 'search').fill('المشتريات');
  expect(await noteTitles(page)).toEqual([t.notes[2][0]]);
  await k(page, 'search').fill('لا يوجد');
  await expect(inScene(page, '.sc-notes .sc-empty strong')).toHaveText(t.emptyList[0]);
  await k(page, 'search').fill('');
  // Oldest first: the pinned note stays on top, then the oldest.
  await k(page, 'sort').selectOption('1');
  const titles = await noteTitles(page);
  expect(titles[0]).toBe(t.notes[0][0]);
  expect(titles[1]).toBe(t.notes[4][0]);
});

test('tabs open, switch and close; the last one closed leaves an empty editor; formatting and ticks work', async ({
  page
}) => {
  await open(page);
  const t = await T(page);
  await k(page, 'note-4').click();
  await expect(inScene(page, '.sc-doctab')).toHaveCount(3);
  await expect(k(page, 'title')).toHaveValue(t.notes[3][0]);
  await k(page, 'tab-1').click();
  await expect(k(page, 'title')).toHaveValue(t.notes[0][0]);
  // Bold changes the text and stays pressed.
  await k(page, 'fmt-b').click();
  await expect(k(page, 'fmt-b')).toHaveAttribute('aria-pressed', 'true');
  expect(await k(page, 'body').evaluate((b) => getComputedStyle(b).fontWeight)).toBe('700');
  // A tick.
  await expect(k(page, 'check-2')).toHaveAttribute('aria-checked', 'false');
  await k(page, 'check-2').click();
  await expect(k(page, 'check-2')).toHaveAttribute('aria-checked', 'true');
  for (const id of [1, 2, 4]) await k(page, 'close-' + id).click();
  await expect(inScene(page, '.sc-editor .sc-empty strong')).toHaveText(t.emptyEditor[0]);
  await k(page, 'new-empty').click();
  expect(await active(page)).toBe('title');
});

test('the note menu: a right click, pin, move, delete after a question, and undo from the toast', async ({ page }) => {
  await open(page);
  const t = await T(page);
  await k(page, 'note-3').click({ button: 'right' });
  await expect(inScene(page, '.sc-ctx')).toBeVisible();
  expect(await active(page)).toBe('cm-0');
  await k(page, 'cm-0').click(); // pin
  expect((await noteTitles(page)).slice(0, 2)).toEqual([t.notes[0][0], t.notes[2][0]]);
  await expect(inScene(page, '.sc-toast')).toContainText(t.toasts.pinned);
  // Delete: asked first, the focus on «Cancel».
  await k(page, 'note-3').click({ button: 'right' });
  await inScene(page, '.sc-ctx [data-danger="true"]').click();
  await expect(inScene(page, '[role="dialog"]')).toHaveAccessibleName(t.confirm[0]);
  expect(await active(page)).toBe('confirm-no');
  await page.keyboard.press('Escape');
  await expect(inScene(page, '[role="dialog"]')).toHaveCount(0);
  await k(page, 'note-3').click({ button: 'right' });
  await inScene(page, '.sc-ctx [data-danger="true"]').click();
  await k(page, 'confirm-yes').click();
  expect(await noteTitles(page)).not.toContain(t.notes[2][0]);
  await expect(inScene(page, '.sc-toast')).toContainText(t.toasts.deleted);
  await k(page, 'toast-undo').click();
  expect(await noteTitles(page)).toContain(t.notes[2][0]);
});

test('share: copy the link, a wrong address refused, a right one invited', async ({ page }) => {
  await open(page);
  const t = await T(page);
  await k(page, 'share').click();
  await expect(k(page, 'share')).toHaveAttribute('aria-expanded', 'true');
  await k(page, 'invite').fill('not-an-address');
  await k(page, 'invite-send').click();
  await expect(k(page, 'invite')).toHaveAttribute('aria-invalid', 'true');
  await k(page, 'invite').fill('reem@example.com');
  await k(page, 'invite').press('Enter');
  await expect(inScene(page, '.sc-people bdi')).toHaveText('reem@example.com');
  await k(page, 'copy-link').click();
  await expect(inScene(page, '.sc-toast')).toContainText(t.toasts.copied);
  await expect(inScene(page, '.sc-pop')).toHaveCount(0);
});

test('preferences: tabs, a text size slider that resizes the note as it moves, cancel puts it back, save keeps it', async ({
  page
}) => {
  await open(page);
  const t = await T(page);
  const size = () => k(page, 'body').evaluate((b) => parseFloat(getComputedStyle(b).fontSize));
  const start = await size();
  await k(page, 'w-prefs').click();
  await expect(inScene(page, '[role="dialog"]')).toHaveAccessibleName(t.prefs.title);
  expect(await active(page)).toBe('ptab-0');
  await page.keyboard.press('ArrowDown');
  expect(await active(page)).toBe('ptab-1');
  await expect(k(page, 'ptab-1')).toHaveAttribute('aria-selected', 'true');
  await k(page, 'size').fill('22');
  expect(await size()).toBeGreaterThan(start * 1.3);
  await k(page, 'theme-1').click();
  await expect(k(page, 'theme-1')).toHaveAttribute('aria-checked', 'true');
  await k(page, 'prefs-cancel').click();
  expect(await size()).toBeCloseTo(start, 1);
  expect(await active(page)).toBe('w-prefs');
  // Save keeps it, from the menu this time; a switch on the first tab too.
  await k(page, 'm-1').click();
  await inScene(page, '[data-action="prefs"]').click();
  await k(page, 'sw-2').click();
  await expect(k(page, 'sw-2')).toHaveAttribute('aria-checked', 'false');
  await k(page, 'ptab-1').click();
  await k(page, 'size').fill('20');
  await k(page, 'prefs-save').click();
  await expect(inScene(page, '.sc-toast')).toContainText(t.toasts.saved);
  expect(await size()).toBeGreaterThan(start * 1.2);
  // The word count was switched off.
  await expect(inScene(page, '.sc-facts > span')).toHaveCount(2);
});

test('window keys and the View menu: minimize, full width, close and open again, sidebar and zoom', async ({
  page
}) => {
  await open(page);
  const t = await T(page);
  await k(page, 'win-min').click();
  await expect(inScene(page, '.sc-desk')).toBeHidden();
  await k(page, 'win-min').click();
  await expect(inScene(page, '.sc-desk')).toBeVisible();
  await k(page, 'win-max').click();
  await expect(inScene(page, '.sc-desk-stage')).toHaveAttribute('data-max', 'true');
  await k(page, 'm-2').click();
  await inScene(page, '[data-action="side"]').click();
  await expect(inScene(page, '.sc-side')).toBeHidden();
  await k(page, 'm-2').click();
  await expect(inScene(page, '[data-action="side"]')).toHaveAttribute('aria-checked', 'false');
  await inScene(page, '[data-action="zoomIn"]').click();
  await expect(inScene(page, '.sc-facts > span').last()).toHaveText(/^\D*110\D*%\D*$/);
  await k(page, 'win-close').click();
  await expect(inScene(page, '.sc-closed')).toContainText(t.closed[0]);
  expect(await active(page)).toBe('reopen');
  await k(page, 'reopen').click();
  await expect(inScene(page, '.sc-win')).toBeVisible();
});

test('what the user did stays through a new identity and a language switch', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'note-5').click();
  await k(page, 'title').fill('My own title');
  await k(page, 'folder-archive').click();
  await page.locator('[data-identity="warm-friendly"]').click();
  await page.locator('[data-preview-lang="en"]').click();
  const en = await T(page, 'en');
  await expect(k(page, 'folder-archive')).toHaveAttribute('aria-current', 'true');
  expect(await noteTitles(page)).toEqual(['My own title']);
  await expect(inScene(page, '.sc-menukey').first()).toHaveText(en.menus[0][0]);
  await expect(inScene(page, '.scene')).toHaveAttribute('dir', 'ltr');
  // English: ArrowRight is the next menu.
  await k(page, 'm-0').click();
  await page.keyboard.press('ArrowRight');
  await expect(k(page, 'm-1')).toHaveAttribute('aria-expanded', 'true');
  expect(errors).toEqual([]);
});

test('on a phone every opened state fits, in both languages', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page, 375, 800);
  for (const lang of ['ar', 'en']) {
    await page.locator(`[data-preview-lang="${lang}"]`).click();
    await page.evaluate(() => window.Hawiya.preview.reset('desktop'));
    const seen = [];
    const look = async (what) => seen.push([what, await fits(page)]);
    await look('start');
    await k(page, 'drawer').click();
    await expect(inScene(page, '.sc-side')).toBeVisible();
    await look('folders');
    await k(page, 'folder-work').click();
    await k(page, 'note-1').click();
    await expect(k(page, 'title')).toBeVisible();
    await expect(k(page, 'back')).toBeVisible();
    await look('note');
    await k(page, 'share').click();
    await look('share');
    await k(page, 'share').click();
    await k(page, 'back').click();
    await k(page, 'note-1').click({ button: 'right' });
    await look('note menu');
    await inScene(page, '.sc-ctx [data-danger="true"]').click();
    await look('confirm');
    await k(page, 'confirm-no').click();
    await k(page, 'w-prefs').click();
    for (const tab of [0, 1, 2, 3]) {
      await k(page, 'ptab-' + tab).click();
      await look('prefs ' + tab);
    }
    await k(page, 'prefs-cancel').click();
    await k(page, 'win-close').click();
    await look('closed');
    const bad = seen.filter(([, m]) => m.outside > 0 || m.sideways > 1);
    expect([lang, bad]).toEqual([lang, []]);
  }
  expect(errors).toEqual([]);
});
