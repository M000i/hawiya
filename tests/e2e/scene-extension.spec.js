// The extension example works like a real reading-list extension (owner's request, 2026-11-30: «as if it were a real
// experience»; picker/scenes/extension.js): the browser's tabs, back and forward; the extension's key and badge; the
// popup's Save, List and Settings; the small toolbar over the highlighted sentence; the browser's own menu with the
// extension's item; the options page; the new tab page. What the user did stays through a new identity and a
// language switch, and every opened state fits a phone.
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
  await page.locator('[data-preview-scene="extension"]').click();
}
const k = (page, name) => page.locator(`#preview [data-k="${name}"]`);
const inScene = (page, sel) => page.locator(`#preview ${sel}`);
const T = (page, lang = 'ar') => page.evaluate((l) => window.Hawiya.scenes.extension.text[l], lang);
const active = (page) =>
  page.evaluate(() => {
    const a = document.getElementById('preview').shadowRoot.activeElement;
    return a ? a.getAttribute('data-k') : null;
  });
const badge = (page) => inScene(page, '.sc-badge');
const listTitles = (page) => inScene(page, '.sc-recent > li > span:first-child > span').allTextContents();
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

test('the extension key opens and closes the popup; saving the page counts it, says so and can be undone', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  const t = await T(page);
  await expect(inScene(page, '[role="dialog"]')).toHaveAccessibleName(t.name);
  await expect(badge(page)).toHaveText('6');
  await k(page, 'ext').click();
  await expect(inScene(page, '.sc-popup')).toHaveCount(0);
  await expect(k(page, 'ext')).toHaveAttribute('aria-expanded', 'false');
  await k(page, 'ext').click();
  expect(await active(page)).toBe('ptab-0');
  // The title, the tags (a new one typed with Enter), the folder and the reminder.
  await k(page, 'p-title').fill('مقال التباين');
  await k(page, 'tag-2').click();
  await expect(k(page, 'tag-2')).toHaveAttribute('aria-pressed', 'true');
  await k(page, 'tag-new').fill('مرجع');
  await k(page, 'tag-new').press('Enter');
  await expect(k(page, 'tag-3')).toHaveText('مرجع');
  await expect(k(page, 'tag-3')).toHaveAttribute('aria-pressed', 'true');
  expect(await active(page)).toBe('tag-new');
  await k(page, 'p-folder').selectOption('2');
  await k(page, 'remind').click();
  await expect(k(page, 'remind')).toHaveAttribute('aria-checked', 'false');
  await k(page, 'p-save').click();
  await expect(badge(page)).toHaveText('7');
  await expect(inScene(page, '.sc-toast')).toContainText(t.toasts.saved);
  await expect(inScene(page, '.sc-done')).toContainText(t.saved[0]);
  await expect(inScene(page, '.sc-recent li').first()).toContainText('مقال التباين');
  await expect(k(page, 'f-save')).toHaveAttribute('aria-pressed', 'true');
  await k(page, 'unsave').click();
  await expect(badge(page)).toHaveText('6');
  await expect(k(page, 'p-save')).toBeVisible();
  // Esc closes the popup and gives the focus to its key.
  await k(page, 'p-title').click();
  await page.keyboard.press('Escape');
  await expect(inScene(page, '.sc-popup')).toHaveCount(0);
  expect(await active(page)).toBe('ext');
  expect(errors).toEqual([]);
});

test('the list: search as typed, folders, delete with undo, and an empty result', async ({ page }) => {
  await open(page);
  const t = await T(page);
  await k(page, 'ptab-1').click();
  await expect(k(page, 'ptab-1')).toHaveAttribute('aria-selected', 'true');
  expect(await listTitles(page)).toHaveLength(6);
  await k(page, 'search').fill('الخطوط');
  expect(await listTitles(page)).toEqual([t.items[2][0]]);
  await k(page, 'search').fill('');
  await k(page, 'lf-3').click(); // Lessons
  expect(await listTitles(page)).toEqual([t.items[3][0], t.items[5][0]]);
  await k(page, 'lf-0').click();
  await k(page, 'del-2').click();
  await expect(badge(page)).toHaveText('5');
  await expect(inScene(page, '.sc-toast')).toContainText(t.toasts.deleted);
  await k(page, 'toast-undo').click();
  await expect(badge(page)).toHaveText('6');
  await k(page, 'search').fill('zzz');
  await expect(inScene(page, '.sc-empty strong')).toHaveText(t.empty[0]);
  await k(page, 'clear-search').click();
  expect(await listTitles(page)).toHaveLength(6);
  expect(await active(page)).toBe('search');
});

test('the toolbar over the sentence: another highlight, save, share; the browser menu on a right click', async ({
  page
}) => {
  await open(page);
  const t = await T(page);
  const hue = () => inScene(page, 'mark').getAttribute('data-hue');
  expect(await hue()).toBe('0');
  await k(page, 'f-mark').click();
  expect(await hue()).toBe('1');
  await k(page, 'f-share').click();
  await expect(k(page, 'f-share')).toHaveAttribute('aria-expanded', 'true');
  expect(await active(page)).toBe('sh-0');
  await page.keyboard.press('ArrowDown');
  expect(await active(page)).toBe('sh-1');
  await page.keyboard.press('Enter');
  await expect(inScene(page, '.sc-toast')).toContainText(t.toasts.mailed);
  await k(page, 'f-save').click();
  await expect(badge(page)).toHaveText('7');
  await expect(k(page, 'f-save')).toContainText(t.float[3]);
  await k(page, 'f-save').click();
  await expect(badge(page)).toHaveText('6');
  // The browser's own menu, with the extension's item.
  await inScene(page, '.sc-article h2').click({ button: 'right' });
  await expect(inScene(page, '.sc-menu [data-ext="true"]')).toHaveText(t.browserMenu[2]);
  expect(await active(page)).toBe('bm-0');
  await inScene(page, '.sc-menu [data-ext="true"]').click();
  await expect(badge(page)).toHaveText('7');
  await expect(inScene(page, '.sc-menu')).toHaveCount(0);
  // The setting hides the toolbar.
  await k(page, 'ptab-2').click();
  await k(page, 'set-p0').click();
  await expect(k(page, 'set-p0')).toHaveAttribute('aria-checked', 'false');
  await expect(inScene(page, '.sc-float')).toHaveCount(0);
});

test('tabs, back and forward; the options page from the popup: sites to skip, export, delete everything', async ({
  page
}) => {
  await open(page);
  const t = await T(page);
  const address = () => inScene(page, '.sc-browser .sc-address > span:last-child').textContent();
  expect(await address()).toBe(t.tabs.article[1]);
  await expect(k(page, 'bback')).toBeDisabled();
  await k(page, 'ptab-2').click();
  await k(page, 'options').click();
  await expect(k(page, 'btab-options')).toHaveAttribute('aria-current', 'page');
  expect(await address()).toBe(t.tabs.options[1]);
  await expect(inScene(page, '.sc-options h2')).toHaveText(t.options.title);
  // Back to the article, forward to the options again.
  await k(page, 'bback').click();
  expect(await address()).toBe(t.tabs.article[1]);
  await k(page, 'bfwd').click();
  expect(await address()).toBe(t.tabs.options[1]);
  // Sites to skip: a wrong one refused, a right one added, one removed.
  await expect(inScene(page, '.sc-sites li')).toHaveCount(2);
  await k(page, 'site-field').fill('not a site');
  await k(page, 'site-add').click();
  await expect(k(page, 'site-field')).toHaveAttribute('aria-invalid', 'true');
  await expect(inScene(page, '.sc-error')).toHaveText(t.options.skipError);
  await k(page, 'site-field').fill('news.example.net');
  await k(page, 'site-field').press('Enter');
  await expect(inScene(page, '.sc-sites li')).toHaveCount(3);
  await expect(inScene(page, '.sc-sites bdi').last()).toHaveText('news.example.net');
  await k(page, 'site-rm-0').click();
  await expect(inScene(page, '.sc-sites li')).toHaveCount(2);
  await k(page, 'export').click();
  await expect(inScene(page, '.sc-toast')).toContainText(t.toasts.exported);
  await k(page, 'clear').click();
  expect(await active(page)).toBe('clear-no');
  await k(page, 'clear-yes').click();
  await expect(badge(page)).toHaveText('0');
  // A new tab, then closing it.
  await k(page, 'bnew').click();
  await expect(inScene(page, '.sc-newtab')).toBeVisible();
  await k(page, 'bclose-newtab').click();
  await expect(inScene(page, '.sc-newtab')).toHaveCount(0);
});

test('signing out and in again, from the popup', async ({ page }) => {
  await open(page);
  const t = await T(page);
  await k(page, 'ptab-2').click();
  await k(page, 'signout-p').click();
  await expect(inScene(page, '.sc-popup .sc-out')).toContainText(t.account[2]);
  await k(page, 'signin-p').click();
  await expect(inScene(page, '.sc-toast')).toContainText(t.toasts.signedIn);
  await expect(k(page, 'signout-p')).toBeVisible();
});

test('what the user did stays through a new identity and a language switch', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'p-title').fill('My saved article');
  await k(page, 'p-save').click();
  await k(page, 'ptab-1').click();
  await k(page, 'search').fill('My saved');
  await page.locator('[data-identity="warm-friendly"]').click();
  await page.locator('[data-preview-lang="en"]').click();
  const en = await T(page, 'en');
  await expect(k(page, 'ptab-1')).toHaveAttribute('aria-selected', 'true');
  await expect(k(page, 'ptab-1')).toHaveText(en.ptabs[1]);
  expect(await listTitles(page)).toEqual(['My saved article']);
  await expect(badge(page)).toHaveText('7');
  await expect(inScene(page, '.scene')).toHaveAttribute('dir', 'ltr');
  // English: ArrowRight is the next popup tab.
  await k(page, 'ptab-1').focus();
  await page.keyboard.press('ArrowRight');
  await expect(k(page, 'ptab-2')).toHaveAttribute('aria-selected', 'true');
  expect(errors).toEqual([]);
});

test('on a phone every opened state fits, in both languages', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page, 375, 800);
  for (const lang of ['ar', 'en']) {
    await page.locator(`[data-preview-lang="${lang}"]`).click();
    await page.evaluate(() => window.Hawiya.preview.reset('extension'));
    const seen = [];
    const look = async (what) => seen.push([what, await fits(page)]);
    await look('save');
    await k(page, 'tag-new').fill('another tag');
    await k(page, 'tag-new').press('Enter');
    await k(page, 'p-save').click();
    await look('saved');
    await k(page, 'ptab-1').click();
    await look('list');
    await k(page, 'ptab-2').click();
    await look('settings');
    await k(page, 'f-share').click();
    await look('share');
    await k(page, 'f-share').click();
    await inScene(page, '.sc-article h2').click({ button: 'right' });
    await look('browser menu');
    await page.keyboard.press('Escape');
    await k(page, 'options').click();
    await k(page, 'site-field').fill('x');
    await k(page, 'site-add').click();
    await k(page, 'clear').click();
    await look('options');
    await k(page, 'bnew').click();
    await look('new tab');
    await k(page, 'ext').click();
    await look('new tab with popup');
    const bad = seen.filter(([, m]) => m.outside > 0 || m.sideways > 1);
    expect([lang, bad]).toEqual([lang, []]);
  }
  expect(errors).toEqual([]);
});
