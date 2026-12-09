// The browser extension's look and pages (add-ons batch 8, part A, «شكل الإضافة» and «صفحات الإضافة»): four looks and
// three sets of pages, each card a small browser drawn by the extension kit (scenes/ext-kit.js, ctx.ext); a row per
// part, each an adjustment of the template; the live browser is the kit at work: the extension's key and its popup
// (tabs and arrow keys, Esc gives the focus back), the extensions menu (pin, remove with a question), the right-click
// menu on the page, the install with its permissions, the welcome, the new tab and the update; the browser goes to the
// panel's width on a phone; a draft from before the elements reopens unchanged.
'use strict';
const { test, expect } = require('./stage-test.js');
const { asBefore } = require('../helpers/as-before.js');
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const ROOT = path.join(__dirname, '../..');
const PAGE = pathToFileURL(path.join(ROOT, 'picker/index.html')).href;
const ar = require('../../picker/i18n/ar.js');
const en = require('../../picker/i18n/en.js');
const build = require('../../tools/build.js');

const DATA = build.select(build.load(path.join(ROOT, 'library'))).data;
const SHELLS = DATA.templates['ext-shell'];
const PAGES = DATA.templates['ext-pages'];
const BEFORE = JSON.parse(fs.readFileSync(path.join(ROOT, 'tests/fixtures/storage/before-extension.json'), 'utf8'));

function watchErrors(page) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error' && !/fonts\.googleapis|ERR_|net::/.test(m.text())) errors.push(m.text());
  });
  return errors;
}
const identity = (page) => page.evaluate(() => window.Hawiya.state.identity());
const choices = (page) => page.evaluate(() => window.Hawiya.state.choices());
const panel = (page, el) => page.locator(`#g-panel-${el}`);
const card = (page, el, id) => panel(page, el).locator(`[data-template="${id}"]`);
const ATTR = { 'ext-shell': 'data-xshell', 'ext-pages': 'data-xpages' };
const key = (page, el, part, value) => panel(page, el).locator(`[${ATTR[el]}-${part}="${value}"]`);
const live = (page, el) => panel(page, el).locator(`[${ATTR[el]}-sample]`);
const k = (page, el, name) => live(page, el).locator(`[data-k="${name}"]`);
const focused = (page, el) =>
  live(page, el).evaluate((host) => {
    const a = host.shadowRoot.activeElement;
    return a ? a.getAttribute('data-k') : null;
  });
const parts = (t) =>
  Object.fromEntries(
    Object.entries(t.tokens[t.element === 'ext-pages' ? 'extPages' : 'extShell']).map(([n, v]) => [n, v.$value])
  );

async function open(page, el) {
  await page.locator(`[data-element="${el}"] > .g-toggle`).click();
  await expect(panel(page, el).locator('[data-template]')).toHaveCount(el === 'ext-shell' ? 4 : 3);
  await expect(live(page, el).locator('.xt-browser')).toHaveCount(1);
}
// What the live browser draws now.
function drawn(page, el) {
  return live(page, el).evaluate((host) => {
    const r = host.shadowRoot;
    const pop = r.querySelector('.xt-popup');
    return {
      look: r.querySelector('.xt-browser').getAttribute('data-xt-look'),
      pinned: !!r.querySelector('.dv-toolbar [data-k="xt-action"]'),
      badge: r.querySelector('.xt-badge') ? r.querySelector('.xt-badge').getAttribute('data-color') : null,
      popup: pop ? [pop.getAttribute('data-size'), pop.getAttribute('data-layout')] : null
    };
  });
}

test('the gallery: four looks and three sets of pages, each card a small browser; choosing one writes it', async ({
  page
}) => {
  const errors = watchErrors(page);
  await page.goto(PAGE);
  expect(SHELLS.map((t) => t.id)).toEqual([
    'extshell-standard',
    'extshell-compact',
    'extshell-sidepanel',
    'extshell-simple'
  ]);
  expect(PAGES.map((t) => t.id)).toEqual(['extpages-medium', 'extpages-full', 'extpages-light']);
  await open(page, 'ext-shell');
  for (const t of SHELLS) {
    const got = await card(page, 'ext-shell', t.id)
      .locator('[data-xe-template]')
      .evaluate((host) => {
        const r = host.shadowRoot;
        const pop = r.querySelector('.xt-popup');
        return {
          inert: r.querySelector('.xe-stage').hasAttribute('inert'),
          look: r.querySelector('.xt-browser').getAttribute('data-xt-look'),
          popup: pop ? pop.getAttribute('data-size') : null
        };
      });
    const p = parts(t);
    expect(got, t.id).toEqual({ inert: true, look: p.browser, popup: p.popup });
  }
  await open(page, 'ext-pages');
  for (const t of PAGES) {
    const got = await card(page, 'ext-pages', t.id)
      .locator('[data-xe-template]')
      .evaluate((host) => {
        const r = host.shadowRoot;
        const nt = r.querySelector('.xt-newtab');
        return {
          inert: r.querySelector('.xe-stage').hasAttribute('inert'),
          newtab: nt ? nt.getAttribute('data-kind') : null,
          sub: !!r.querySelector('.xt-sub'),
          menu: !!r.querySelector('.xt-menu')
        };
      });
    const p = parts(t);
    expect(got, t.id).toEqual({
      inert: true,
      newtab: p.newtab === 'none' ? null : p.newtab,
      sub: p.contextMenu === 'submenu',
      menu: true
    });
  }
  // The ready identity's choices are marked; a card writes its parts into the identity.
  await expect(card(page, 'ext-shell', 'extshell-standard')).toHaveAttribute('aria-checked', 'true');
  await expect(card(page, 'ext-pages', 'extpages-medium')).toHaveAttribute('aria-checked', 'true');
  await card(page, 'ext-shell', 'extshell-sidepanel').click();
  await card(page, 'ext-pages', 'extpages-full').click();
  expect((await choices(page)).selections['ext-shell']).toEqual({ template: 'extshell-sidepanel' });
  expect((await choices(page)).selections['ext-pages']).toEqual({ template: 'extpages-full' });
  const ext = (await identity(page)).extensions.browserExt;
  expect(ext.shell).toEqual(parts(SHELLS[2]));
  expect(ext.pages).toEqual(parts(PAGES[1]));
  await expect(panel(page, 'ext-shell').locator('[data-xe-older]')).toBeHidden();
  await expect(panel(page, 'ext-pages').locator('[data-xe-older]')).toBeHidden();
  expect(errors).toEqual([]);
});

test('the rows: each part an adjustment of the template; the live browser follows; a card clears them', async ({
  page
}) => {
  const errors = watchErrors(page);
  await page.goto(PAGE);
  await open(page, 'ext-shell');
  await card(page, 'ext-shell', 'extshell-standard').click();
  expect(await drawn(page, 'ext-shell')).toEqual({ look: 'chromium', pinned: true, badge: 'primary', popup: null });
  await key(page, 'ext-shell', 'popup', 'wide').click();
  await key(page, 'ext-shell', 'layout', 'list').click();
  await key(page, 'ext-shell', 'badgeColor', 'danger').click();
  await key(page, 'ext-shell', 'browser', 'safari').click();
  expect((await choices(page)).selections['ext-shell']).toEqual({
    template: 'extshell-standard',
    overrides: { popup: 'wide', layout: 'list', 'badge-color': 'danger', browser: 'safari' }
  });
  await expect(key(page, 'ext-shell', 'popup', 'wide')).toHaveAttribute('aria-checked', 'true');
  await k(page, 'ext-shell', 'xt-action').click();
  expect(await drawn(page, 'ext-shell')).toEqual({
    look: 'safari',
    pinned: true,
    badge: 'danger',
    popup: ['wide', 'list']
  });
  // A value equal to the template's own is dropped; a card clears them all.
  await key(page, 'ext-shell', 'browser', 'chromium').click();
  expect('browser' in (await choices(page)).selections['ext-shell'].overrides).toBe(false);
  await card(page, 'ext-shell', 'extshell-simple').click();
  expect((await choices(page)).selections['ext-shell']).toEqual({ template: 'extshell-simple' });
  expect((await drawn(page, 'ext-shell')).look).toBe('safari');
  // The pages: a row changes the identity's pages.
  await open(page, 'ext-pages');
  await key(page, 'ext-pages', 'contextMenu', 'submenu').click();
  await key(page, 'ext-pages', 'omnibox', 'on').click();
  expect((await choices(page)).selections['ext-pages']).toEqual({
    template: 'extpages-medium',
    overrides: { 'context-menu': 'submenu', omnibox: 'on' }
  });
  const pages = (await identity(page)).extensions.browserExt.pages;
  expect([pages.contextMenu, pages.omnibox, pages.newtab]).toEqual(['submenu', 'on', 'minimal']);
  expect(errors).toEqual([]);
});

test('the live browser: the popup and its keys, the right-click menu, the extensions menu, remove and install', async ({
  page
}) => {
  const errors = watchErrors(page);
  await page.goto(PAGE);
  await open(page, 'ext-shell');
  await card(page, 'ext-shell', 'extshell-standard').click();
  const el = 'ext-shell';
  // The key opens the popup; the focus goes in; arrow keys move between the tabs; Esc gives the focus back.
  await expect(k(page, el, 'xt-action')).toHaveAttribute('aria-expanded', 'false');
  await expect(k(page, el, 'xt-action')).toHaveAttribute('aria-label', /^ملاحظات الويب، الملاحظات: \u2068?2\u2069?$/);
  await k(page, el, 'xt-action').click();
  await expect(live(page, el).locator('.xt-popup[role="dialog"]')).toHaveCount(1);
  await expect(k(page, el, 'xt-action')).toHaveAttribute('aria-expanded', 'true');
  await expect.poll(() => focused(page, el)).toBe('xt-ptab-notes');
  await page.keyboard.press('ArrowLeft');
  await expect.poll(() => focused(page, el)).toBe('xt-ptab-add');
  await expect(k(page, el, 'xt-ptab-add')).toHaveAttribute('aria-selected', 'true');
  await k(page, el, 'xe-field').fill('x');
  await k(page, el, 'xe-add').click();
  await expect(live(page, el).locator('.xt-badge')).toHaveText(/^\u2068?3\u2069?$/);
  await page.keyboard.press('Escape');
  await expect(live(page, el).locator('.xt-popup')).toHaveCount(0);
  await expect.poll(() => focused(page, el)).toBe('xt-action');
  // The right-click menu on the quote: the browser's items, then the extension's own.
  await k(page, el, 'xe-quote').click({ button: 'right' });
  const menu = live(page, el).locator('.xt-menu[role="menu"]');
  await expect(menu).toHaveCount(1);
  await expect(menu.locator('[data-ext="true"]')).toHaveText(ar['gallery.extShell.demo.ctxSave']);
  await menu.locator('[data-ext="true"]').click();
  await expect(menu).toHaveCount(0);
  await expect(live(page, el).locator('.xt-badge')).toHaveText(/^\u2068?4\u2069?$/);
  await expect.poll(() => focused(page, el)).toBe('xe-quote');
  // The extensions menu: unpin, pin again; remove asks first, then the goodbye page.
  await k(page, el, 'dv-puzzle').click();
  await k(page, el, 'xt-em-pin').click();
  expect((await drawn(page, el)).pinned).toBe(false);
  await expect.poll(() => focused(page, el)).toBe('xt-em-pin');
  await k(page, el, 'xt-em-pin').click();
  expect((await drawn(page, el)).pinned).toBe(true);
  await expect(k(page, el, 'xt-em-pin')).toHaveAttribute('aria-pressed', 'true');
  await k(page, el, 'xt-em-remove').click();
  await expect(k(page, el, 'xt-ask-yes')).toBeVisible();
  await k(page, el, 'xt-ask-yes').click();
  await expect(live(page, el).locator('.xt-bye')).toHaveCount(1);
  expect(await k(page, el, 'xt-action').count()).toBe(0);
  // Back to the article: install, the permissions explained first, then the browser's dialog, then the welcome.
  await k(page, el, 'xt-bye-again').click();
  await expect(k(page, el, 'xe-try-install')).toBeVisible();
  await k(page, el, 'xe-try-install').click();
  await expect(live(page, el).locator('.xt-explain')).toHaveCount(1);
  await expect.poll(() => focused(page, el)).toBe('xt-explain-go');
  await k(page, el, 'xt-explain-go').click();
  await expect(live(page, el).locator('.xt-sys[role]')).toHaveCount(1);
  await k(page, el, 'xt-inst-add').click();
  await expect(live(page, el).locator('.xt-welcome')).toHaveCount(1);
  await expect(live(page, el).locator('.xt-dialog')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('the pages in English: the full set shows the submenu, the address keyword and the update page', async ({
  page
}) => {
  const errors = watchErrors(page);
  await page.goto(PAGE);
  await page.locator('#lang-toggle').click();
  await open(page, 'ext-pages');
  await card(page, 'ext-pages', 'extpages-full').click();
  const el = 'ext-pages';
  await k(page, el, 'xe-quote').click({ button: 'right' });
  await k(page, el, 'xt-ctx-ext').click();
  await expect(live(page, el).locator('.xt-sub[role="menu"]')).toHaveCount(1);
  await expect.poll(() => focused(page, el)).toBe('xt-sub-0');
  await page.keyboard.press('Enter');
  await expect(live(page, el).locator('.xt-menu')).toHaveCount(0);
  // The address field: the keyword, then a space, offers the extension's suggestions.
  await k(page, el, 'dv-url').fill('');
  await page.keyboard.type(`${en['gallery.extShell.demo.keyword']} `);
  await expect(live(page, el).locator('.xt-sugs')).toHaveCount(1);
  await page.keyboard.press('Escape');
  // The update opens its own page.
  await k(page, el, 'xe-try-update').click();
  await expect(live(page, el).locator('.xt-whatsnew')).toHaveCount(1);
  expect(errors).toEqual([]);
});

test("at a phone's width the browser fits the panel and nothing stands out sideways", async ({ page }) => {
  const errors = watchErrors(page);
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto(PAGE);
  for (const el of ['ext-shell', 'ext-pages']) {
    await open(page, el);
    await k(page, el, 'xt-action').click();
    const fit = await live(page, el).evaluate((host) => {
      const r = host.shadowRoot;
      const box = host.getBoundingClientRect();
      const pop = r.querySelector('.xt-popup').getBoundingClientRect();
      const tab = r.querySelector('.dv-page');
      return {
        inside: pop.left >= box.left - 1 && pop.right <= box.right + 1,
        tab: tab.scrollWidth <= tab.clientWidth,
        page: document.documentElement.scrollWidth <= window.innerWidth
      };
    });
    expect(fit, el).toEqual({ inside: true, tab: true, page: true });
    await page.keyboard.press('Escape');
  }
  expect(errors).toEqual([]);
});

test('a draft from before the extension elements reopens unchanged; the first choice writes them', async ({ page }) => {
  const errors = watchErrors(page);
  await page.addInitScript((entries) => {
    if (localStorage.getItem('test.seeded')) return;
    localStorage.setItem('test.seeded', '1');
    for (const [n, v] of Object.entries(entries)) localStorage.setItem(n, v);
  }, BEFORE);
  await page.goto(PAGE);
  const old = JSON.parse(BEFORE['hawiya.draft']).identity;
  await expect(page.locator('#identity-name')).toHaveValue(old.name);
  let id = await identity(page);
  expect(asBefore(id.extensions)).toEqual(old.extensions);
  expect('ext-shell' in (await choices(page)).selections).toBe(false);
  await open(page, 'ext-shell');
  await expect(card(page, 'ext-shell', 'extshell-standard')).toHaveAttribute('aria-checked', 'true');
  await expect(panel(page, 'ext-shell').locator('[data-xe-older]')).toBeVisible();
  // The live browser draws the default all the same.
  expect((await drawn(page, 'ext-shell')).look).toBe('chromium');
  await key(page, 'ext-shell', 'badge', 'dot').click();
  id = await identity(page);
  expect(
    Object.keys(id.extensions)
      .filter((k) => k !== 'modes')
      .slice(-5)
  ).toEqual(['desktopApp', 'browserExt', 'sizes', 'recipes', 'rtl']);
  expect(id.extensions.browserExt.shell.badge).toBe('dot');
  expect('pages' in id.extensions.browserExt).toBe(false);
  expect((await choices(page)).selections['ext-shell']).toEqual({
    template: 'extshell-standard',
    overrides: { badge: 'dot' }
  });
  await expect(panel(page, 'ext-shell').locator('[data-xe-older]')).toBeHidden();
  expect(errors).toEqual([]);
});
