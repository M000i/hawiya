// Header and menu (add-ons batch 5, «رأس الصفحة والقائمة»): the element's gallery draws each of its eight templates
// with its real recipe as a page's header; two rows adjust how it behaves (while scrolling, and how the menu opens on a
// phone); the live sample shows the identity's header on a phone at the top, after scrolling and with the menu open,
// and on a wide screen; a draft from before the element reopens unchanged and gains nothing until a header is chosen.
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
const HEADERS = DATA.templates.header;
const BEFORE = JSON.parse(fs.readFileSync(path.join(ROOT, 'tests/fixtures/storage/before-site.json'), 'utf8'));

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
const panel = (page) => page.locator('#g-panel-header');
const card = (page, id) => panel(page).locator(`[data-template="${id}"]`);

async function openHeader(page) {
  await page.locator('[data-element="header"] > .g-toggle').click();
  await expect(panel(page).locator('[data-template]')).toHaveCount(HEADERS.length);
}

// What the live sample shows: per phone page its state, the header's behavior and whether the nav or the menu key
// shows; the open menu; the wide header.
function sample(page) {
  return panel(page)
    .locator('[data-header-sample]')
    .evaluate((host) => {
      const root = host.shadowRoot;
      const shown = (n) => !!n && getComputedStyle(n).display !== 'none';
      const pages = [...root.querySelectorAll('[data-header-state]')].map((p) => {
        const h = p.querySelector('.hw-header');
        return {
          state: p.getAttribute('data-header-state'),
          sticky: h.getAttribute('data-sticky'),
          menu: h.getAttribute('data-menu'),
          scrolled: h.hasAttribute('data-scrolled'),
          nav: shown(h.querySelector('.hw-nav')),
          menuKey: shown(h.querySelector('.hw-menu-btn')),
          drawer: p.querySelector('.hw-menu-layer')
            ? p.querySelector('.hw-menu-layer').getAttribute('data-menu')
            : null,
          links: [...p.querySelectorAll('.hw-drawer .hw-nav-link')].map((n) => n.textContent)
        };
      });
      const wide = root.querySelector('.st-page[data-w="wide"] .hw-header');
      return {
        pages,
        wideNav: shown(wide.querySelector('.hw-nav')),
        wideMenuKey: shown(wide.querySelector('.hw-menu-btn')),
        current: wide.querySelector('[aria-current="page"]').textContent,
        css: root.querySelector('style').textContent
      };
    });
}

test('the gallery: eight templates, each drawn with its real recipe as a page header', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto(PAGE);
  await expect(page.locator('[data-element="header"] .g-toggle-label')).toHaveText(ar['element.header']);
  await openHeader(page);
  expect(HEADERS.map((t) => t.id)).toEqual([
    'header-classic',
    'header-centered',
    'header-pill',
    'header-transparent',
    'header-underline',
    'header-floating',
    'header-minimal',
    'header-search'
  ]);
  for (const t of HEADERS) {
    const c = card(page, t.id);
    await expect(c.locator('.g-card-name')).toHaveText(t.name.ar);
    const s = await c.locator('[data-site-template]').evaluate((host) => {
      const st = host.shadowRoot.querySelector('.st-stage');
      const h = st.querySelector('.hw-header');
      return {
        template: h.getAttribute('data-header-template'),
        text: st.textContent,
        links: st.querySelectorAll('.hw-nav .hw-nav-link').length,
        nav: getComputedStyle(st.querySelector('.hw-nav')).display !== 'none',
        search: !!st.querySelector('.hw-header-search'),
        css: host.shadowRoot.querySelector('style').textContent
      };
    });
    expect(s.template, t.id).toBe(t.id);
    expect(s.text, t.id).toContain(ar['gallery.site.s.home']);
    expect(s.text, t.id).not.toContain('{');
    expect(s.links, t.id).toBe(4);
    expect(s.css, t.id).toContain(t.recipe.css);
    // Only the minimal header folds its links into the menu key on every width; only the search header has a field.
    expect(s.nav, t.id).toBe(t.id !== 'header-minimal');
    expect(s.search, t.id).toBe(t.id === 'header-search');
  }
  await expect(card(page, 'header-classic')).toHaveAttribute('aria-checked', 'true');
  expect((await identity(page)).extensions.site.header).toEqual({ sticky: 'sticky', mobileMenu: 'drawer' });
  expect(errors).toEqual([]);
});

test('the rows: while scrolling and the phone menu; a choice is an adjustment; a card clears them', async ({
  page
}) => {
  const errors = watchErrors(page);
  await page.goto(PAGE);
  await openHeader(page);
  await expect(panel(page).locator('[data-header-sticky="sticky"]')).toHaveAttribute('aria-checked', 'true');
  await expect(panel(page).locator('[data-header-mobileMenu="drawer"]')).toHaveAttribute('aria-checked', 'true');
  await expect(panel(page).locator('[data-header-sticky]')).toHaveText([
    ar['gallery.header.sticky.none'],
    ar['gallery.header.sticky.sticky'],
    ar['gallery.header.sticky.shrink'],
    ar['gallery.header.sticky.hide']
  ]);
  await panel(page).locator('[data-header-sticky="shrink"]').click();
  expect((await identity(page)).extensions.site.header.sticky).toBe('shrink');
  await panel(page).locator('[data-header-sticky="hide-on-scroll"]').click();
  await panel(page).locator('[data-header-mobileMenu="sheet"]').click();
  expect((await identity(page)).extensions.site.header).toEqual({ sticky: 'hide-on-scroll', mobileMenu: 'sheet' });
  expect((await choices(page)).selections.header).toEqual({
    template: 'header-classic',
    overrides: { sticky: 'hide-on-scroll', 'mobile-menu': 'sheet' }
  });
  let s = await sample(page);
  expect(s.pages.map((p) => [p.sticky, p.menu])).toEqual([
    ['hide-on-scroll', 'sheet'],
    ['hide-on-scroll', 'sheet'],
    ['hide-on-scroll', 'sheet']
  ]);
  expect(s.pages[2].drawer).toBe('sheet');
  // Back to the template's own values: the adjustments go.
  await panel(page).locator('[data-header-sticky="sticky"]').click();
  await panel(page).locator('[data-header-mobileMenu="drawer"]').click();
  expect((await choices(page)).selections.header).toEqual({ template: 'header-classic' });
  // A card sets the template and its own behavior.
  await card(page, 'header-minimal').click();
  expect((await identity(page)).extensions.site.header).toEqual({ sticky: 'none', mobileMenu: 'fullscreen' });
  expect((await identity(page)).extensions.components.header).toBe('header-minimal');
  await expect(panel(page).locator('[data-header-mobileMenu="fullscreen"]')).toHaveAttribute('aria-checked', 'true');
  s = await sample(page);
  expect(s.css).toContain(HEADERS.find((t) => t.id === 'header-minimal').recipe.css);
  // The minimal header shows the menu key on a wide screen too.
  expect([s.wideNav, s.wideMenuKey]).toEqual([false, true]);
  expect(errors).toEqual([]);
});

test('the live sample: the header on a phone at the top, after scrolling and with the menu open, and wide', async ({
  page
}) => {
  await page.goto(PAGE);
  await openHeader(page);
  await card(page, 'header-transparent').click();
  const s = await sample(page);
  expect(s.pages.map((p) => p.state)).toEqual(['top', 'scrolled', 'open']);
  // On a phone the links fold into the menu key; on a wide screen they show and the key goes.
  for (const p of s.pages) expect([p.nav, p.menuKey], p.state).toEqual([false, true]);
  expect([s.wideNav, s.wideMenuKey]).toEqual([true, false]);
  // Only the scrolled one is solid; only the open one shows the menu, with every link.
  expect(s.pages.map((p) => p.scrolled)).toEqual([false, true, false]);
  expect(s.pages[2].drawer).toBe('fullscreen');
  expect(s.pages[2].links).toEqual([
    ar['gallery.site.s.home'],
    ar['gallery.site.s.about'],
    ar['gallery.site.s.services'],
    ar['gallery.site.s.contact']
  ]);
  expect(s.current).toBe(ar['gallery.site.s.home']);
  // The transparent header turns solid once scrolled: its background differs between the two pages.
  const bg = await panel(page)
    .locator('[data-header-sample]')
    .evaluate((host) =>
      [...host.shadowRoot.querySelectorAll('[data-header-state] .hw-header')].map(
        (h) => getComputedStyle(h).backgroundColor
      )
    );
  expect(bg[0]).toBe('rgba(0, 0, 0, 0)');
  expect(bg[1]).not.toBe('rgba(0, 0, 0, 0)');
  await expect(panel(page).locator('[data-i18n="gallery.header.note"]')).toHaveText(ar['gallery.header.note']);
  await page.locator('#lang-toggle').click();
  await expect(panel(page).locator('[data-i18n="gallery.header.note"]')).toHaveText(en['gallery.header.note']);
  expect((await sample(page)).current).toBe(en['gallery.site.s.home']);
});

test('a draft and saved identities from before the element reopen unchanged, and gain nothing until chosen', async ({
  page
}) => {
  const errors = watchErrors(page);
  await page.addInitScript((entries) => {
    if (localStorage.getItem('test.seeded')) return;
    localStorage.setItem('test.seeded', '1');
    for (const [k, v] of Object.entries(entries)) localStorage.setItem(k, v);
  }, BEFORE);
  await page.goto(PAGE);
  const old = JSON.parse(BEFORE['hawiya.draft']).identity;
  await expect(page.locator('#identity-name')).toHaveValue(old.name);
  let id = await identity(page);
  expect(asBefore(id.extensions)).toEqual(old.extensions);
  expect(id.tokens).toEqual(old.tokens);
  expect('header' in (await choices(page)).selections).toBe(false);
  expect(id.autoFilled).toEqual([
    ...old.autoFilled,
    'header',
    'footer',
    'site-extras',
    'hero',
    'sections',
    'commerce',
    'mobile-shell',
    'app-icon',
    'app-flows',
    'web-shell',
    'data-table',
    'desktop-shell',
    'ext-shell',
    'ext-pages'
  ]);
  const md = await page.evaluate(() => window.Hawiya.generate.designMd(window.Hawiya.state.identity()));
  expect(md).not.toContain('hw-header');
  // The panel shows the template it is built with, and says the header is not in its files yet.
  await openHeader(page);
  await expect(card(page, 'header-classic')).toHaveAttribute('aria-checked', 'true');
  await expect(panel(page).locator('[data-site-older]')).toBeVisible();
  await expect(panel(page).locator('[data-header-sticky="sticky"]')).toHaveAttribute('aria-checked', 'true');
  // The first choice made here writes the header into the choices and the files.
  await panel(page).locator('[data-header-mobileMenu="fullscreen"]').click();
  id = await identity(page);
  expect(id.extensions.site).toEqual({ header: { sticky: 'sticky', mobileMenu: 'fullscreen' } });
  expect(id.extensions.components.header).toBe('header-classic');
  expect((await choices(page)).selections.header).toEqual({
    template: 'header-classic',
    overrides: { 'mobile-menu': 'fullscreen' }
  });
  await expect(panel(page).locator('[data-site-older]')).toBeHidden();
  expect(id.autoFilled).not.toContain('header');
  expect(errors).toEqual([]);
});
