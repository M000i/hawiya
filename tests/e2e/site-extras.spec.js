// Site extras (add-ons batch 5, «إضافات الموقع»): four presets drawn as small phones; a row per part (the WhatsApp
// key, the announcement bar, the cookie notice, the language key, back to top and the action bar on phones), each an
// adjustment of the preset; the live sample is a phone screen with the extras placed as a page places them (the
// WhatsApp key at the bottom on the end side of the reading direction); a draft from before the element reopens
// unchanged and gains nothing until the extras are chosen.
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
const EXTRAS = DATA.templates['site-extras'];
const BEFORE = JSON.parse(fs.readFileSync(path.join(ROOT, 'tests/fixtures/storage/before-site.json'), 'utf8'));
const PARTS = ['whatsapp', 'announce', 'cookies', 'language', 'toTop', 'stickyCta'];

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
const panel = (page) => page.locator('#g-panel-site-extras');
const card = (page, id) => panel(page).locator(`[data-template="${id}"]`);
const key = (page, part, value) => panel(page).locator(`[data-extras-${part}="${value}"]`);

async function openExtras(page) {
  await page.locator('[data-element="site-extras"] > .g-toggle').click();
  await expect(panel(page).locator('[data-template]')).toHaveCount(EXTRAS.length);
}

// The phone sample: what it shows, and where the WhatsApp key stands against the screen's sides.
function phone(page) {
  return panel(page)
    .locator('[data-extras-sample]')
    .evaluate((host) => {
      const p = host.shadowRoot.querySelector('[data-extras-phone]');
      const box = p.getBoundingClientRect();
      const wa = p.querySelector('.hw-whatsapp');
      const r = wa ? wa.getBoundingClientRect() : null;
      const shown = (sel) => {
        const n = p.querySelector(sel);
        return !!n && getComputedStyle(n).display !== 'none' && getComputedStyle(n).visibility !== 'hidden';
      };
      return {
        dir: getComputedStyle(p).direction,
        announce: p.querySelector('.hw-announce')
          ? p.querySelector('.hw-announce').getAttribute('data-announce')
          : null,
        whatsapp: wa ? wa.getAttribute('data-whatsapp') : null,
        whatsappText: wa ? wa.textContent : null,
        // Distance from the screen's left and right edges (the end side is the nearer one).
        sides: r ? [Math.round(r.left - box.left), Math.round(box.right - r.right)] : null,
        cookies: p.querySelector('.hw-cookie') ? p.querySelector('.hw-cookie').getAttribute('data-cookies') : null,
        language: p.querySelector('.hw-lang [lang]').textContent,
        toTop: shown('.hw-totop'),
        cta: shown('.hw-dock-bar .hw-sticky-cta')
      };
    });
}

test('the gallery: four presets drawn as phones with their extras', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto(PAGE);
  await expect(page.locator('[data-element="site-extras"] .g-toggle-label')).toHaveText(ar['element.siteExtras']);
  await openExtras(page);
  expect(EXTRAS.map((t) => [t.id, t.name.ar])).toEqual([
    ['extras-simple', 'بسيط'],
    ['extras-company', 'شركة'],
    ['extras-saudi-store', 'متجر سعودي'],
    ['extras-campaign', 'حملة']
  ]);
  for (const t of EXTRAS) {
    const mini = card(page, t.id).locator('.sx-mini');
    await expect(mini).toHaveAttribute('data-whatsapp', t.tokens.site.whatsapp.$value);
    await expect(mini).toHaveAttribute('data-cookies', t.tokens.site.cookies.$value);
  }
  await expect(card(page, 'extras-simple')).toHaveAttribute('aria-checked', 'true');
  expect((await identity(page)).extensions.site.extras).toEqual({
    whatsapp: 'none',
    announce: 'static',
    cookies: 'bar',
    language: 'short',
    toTop: 'none',
    stickyCta: 'none'
  });
  expect(errors).toEqual([]);
});

test('the rows: each part an adjustment of the preset; the phone sample follows', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto(PAGE);
  await openExtras(page);
  for (const p of PARTS) await expect(panel(page).locator(`[data-site-part="${p}"]`)).toBeVisible();
  let s = await phone(page);
  expect(s).toMatchObject({
    announce: 'static',
    whatsapp: null,
    cookies: 'bar',
    language: 'EN',
    toTop: false,
    cta: false
  });
  await key(page, 'whatsapp', 'pill').click();
  await key(page, 'announce', 'rotating').click();
  await key(page, 'cookies', 'card').click();
  await key(page, 'language', 'text').click();
  await key(page, 'toTop', 'button').click();
  await key(page, 'stickyCta', 'mobile').click();
  expect((await identity(page)).extensions.site.extras).toEqual({
    whatsapp: 'pill',
    announce: 'rotating',
    cookies: 'card',
    language: 'text',
    toTop: 'button',
    stickyCta: 'mobile'
  });
  expect((await choices(page)).selections['site-extras']).toEqual({
    template: 'extras-simple',
    overrides: {
      whatsapp: 'pill',
      announce: 'rotating',
      cookies: 'card',
      language: 'text',
      'to-top': 'button',
      'sticky-cta': 'mobile'
    }
  });
  s = await phone(page);
  expect(s).toMatchObject({
    announce: 'rotating',
    whatsapp: 'pill',
    cookies: 'card',
    language: 'English',
    toTop: true,
    cta: true
  });
  expect(s.whatsappText).toBe('تواصل معنا');
  // In Arabic the key stands at the bottom on the left: the end side of right-to-left reading.
  expect(s.dir).toBe('rtl');
  expect(s.sides[0]).toBeLessThan(s.sides[1]);
  // In English it stands on the right.
  await page.locator('#lang-toggle').click();
  s = await phone(page);
  expect(s.dir).toBe('ltr');
  expect(s.sides[1]).toBeLessThan(s.sides[0]);
  expect(s.whatsappText).toBe('Chat with us');
  expect(s.language).toBe('العربية');
  await expect(panel(page).locator('[data-i18n="gallery.extras.note"]')).toHaveText(en['gallery.extras.note']);
  // A preset sets every part (its adjustments cleared).
  await card(page, 'extras-company').click();
  expect((await choices(page)).selections['site-extras']).toEqual({ template: 'extras-company' });
  await expect(key(page, 'whatsapp', 'circle')).toHaveAttribute('aria-checked', 'true');
  expect((await phone(page)).announce).toBe(null);
  expect(errors).toEqual([]);
});

test('a draft from before the element reopens unchanged; the first choice writes the extras', async ({ page }) => {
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
  expect('site-extras' in (await choices(page)).selections).toBe(false);
  await openExtras(page);
  await expect(card(page, 'extras-simple')).toHaveAttribute('aria-checked', 'true');
  await expect(panel(page).locator('[data-site-older]')).toBeVisible();
  await key(page, 'whatsapp', 'circle').click();
  id = await identity(page);
  expect(id.extensions.site).toEqual({
    extras: {
      whatsapp: 'circle',
      announce: 'static',
      cookies: 'bar',
      language: 'short',
      toTop: 'none',
      stickyCta: 'none'
    }
  });
  expect((await choices(page)).selections['site-extras']).toEqual({
    template: 'extras-simple',
    overrides: { whatsapp: 'circle' }
  });
  await expect(panel(page).locator('[data-site-older]')).toBeHidden();
  expect(errors).toEqual([]);
});
