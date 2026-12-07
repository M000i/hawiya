// The first screen (add-ons batch 5, part B, «الواجهة الأولى»): seven templates, each card drawing its hero with
// sample content; a row per part (layout, alignment, picture, keys, trust line), each an adjustment of the template;
// the live sample is the identity's hero on a wide screen and on a phone; the picture behind the text is veiled as
// much as the identity's contrast needs; a draft from after part A reopens unchanged and gains nothing until the first
// screen is chosen.
'use strict';
const { test, expect } = require('./stage-test.js');
const { asBefore } = require('../helpers/as-before.js');
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const ROOT = path.join(__dirname, '../..');
const PAGE = pathToFileURL(path.join(ROOT, 'picker/index.html')).href;
const ar = require('../../picker/i18n/ar.js');
const build = require('../../tools/build.js');

const DATA = build.select(build.load(path.join(ROOT, 'library'))).data;
const HERO = DATA.templates.hero;
const BEFORE = JSON.parse(fs.readFileSync(path.join(ROOT, 'tests/fixtures/storage/before-hero.json'), 'utf8'));
const PARTS = ['layout', 'align', 'media', 'cta', 'trust'];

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
const panel = (page) => page.locator('#g-panel-hero');
const card = (page, id) => panel(page).locator(`[data-template="${id}"]`);
const key = (page, part, value) => panel(page).locator(`[data-hero-${part}="${value}"]`);

async function openHero(page) {
  await page.locator('[data-element="hero"] > .g-toggle').click();
  await expect(panel(page).locator('[data-template]')).toHaveCount(HERO.length);
}

// The live samples: each hero's parts, what it draws, and whether anything stands out of its page.
function samples(page) {
  return panel(page)
    .locator('[data-hero-sample]')
    .evaluate((host) =>
      [...host.shadowRoot.querySelectorAll('[data-hero-width]')].map((p) => {
        const h = p.querySelector('.hw-hero');
        const box = p.getBoundingClientRect();
        let out = 0;
        h.querySelectorAll('*').forEach((n) => {
          const r = n.getBoundingClientRect();
          if (r.width) out = Math.max(out, box.left - r.left, r.right - box.right);
        });
        return {
          width: p.getAttribute('data-hero-width'),
          parts: ['layout', 'align', 'media', 'cta', 'trust'].map((a) => h.getAttribute('data-' + a)),
          keys: h.querySelectorAll('.hw-hero-actions > *').length,
          trust: h.querySelector('[data-trust-line]') ? h.querySelector('[data-trust-line]').dataset.trustLine : null,
          media: !!h.querySelector('.hw-hero-media, .hw-hero-back'),
          poster: !!h.querySelector('.hw-poster .hw-hero-play'),
          form: !!h.querySelector('.hw-hero-form input[type="email"]'),
          contrast: h.getAttribute('data-contrast'),
          veil: getComputedStyle(h).getPropertyValue('--hw-veil').trim(),
          out: Math.round(out)
        };
      })
    );
}

test('the gallery: seven templates, each card drawing its own hero', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto(PAGE);
  await expect(page.locator('[data-element="hero"] .g-toggle-label')).toHaveText(ar['element.hero']);
  await openHero(page);
  expect(HERO.map((t) => t.id)).toEqual([
    'hero-split',
    'hero-centered',
    'hero-overlay',
    'hero-product',
    'hero-form',
    'hero-type',
    'hero-video'
  ]);
  for (const t of HERO) {
    const drawn = await card(page, t.id)
      .locator('[data-site-template]')
      .evaluate((host) => host.shadowRoot.querySelector('.hw-hero').getAttribute('data-layout'));
    expect(drawn).toBe(t.tokens.hero.layout.$value);
  }
  await expect(card(page, 'hero-split')).toHaveAttribute('aria-checked', 'true');
  expect((await identity(page)).extensions.site.hero).toEqual({
    layout: 'split',
    align: 'start',
    media: 'shot',
    cta: 'two',
    trust: 'rating'
  });
  expect(errors).toEqual([]);
});

test('the rows: each part an adjustment of the template; the samples follow and fit', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto(PAGE);
  await openHero(page);
  for (const p of PARTS) await expect(panel(page).locator(`[data-site-part="${p}"]`)).toBeVisible();
  let s = await samples(page);
  expect(s.map((x) => x.width)).toEqual(['wide', 'phone']);
  expect(s[0]).toMatchObject({ parts: ['split', 'start', 'shot', 'two', 'rating'], keys: 2, trust: 'rating' });
  await key(page, 'cta', 'one').click();
  await key(page, 'trust', 'logos').click();
  await key(page, 'align', 'center').click();
  expect((await choices(page)).selections.hero).toEqual({
    template: 'hero-split',
    overrides: { cta: 'one', trust: 'logos', align: 'center' }
  });
  s = await samples(page);
  expect(s[0]).toMatchObject({ parts: ['split', 'center', 'shot', 'one', 'logos'], keys: 1, trust: 'logos' });
  // Back to the template's own value: the adjustment goes.
  await key(page, 'cta', 'two').click();
  expect((await choices(page)).selections.hero.overrides).toEqual({ trust: 'logos', align: 'center' });
  // Every layout draws on both widths without standing out of its page.
  for (const layout of ['split', 'centered', 'overlay', 'product', 'form', 'type', 'video']) {
    await key(page, 'layout', layout).click();
    s = await samples(page);
    for (const x of s) {
      expect(x.parts[0], `${layout} ${x.width}`).toBe(layout);
      expect(x.out, `${layout} ${x.width}`).toBeLessThanOrEqual(1);
    }
    if (layout === 'form') expect(s[0].form).toBe(true);
    if (layout === 'video') expect(s[0].poster).toBe(true);
    if (layout === 'type') expect(s[0].media).toBe(false);
  }
  // A card sets every part (its adjustments cleared).
  await card(page, 'hero-type').click();
  expect((await choices(page)).selections.hero).toEqual({ template: 'hero-type' });
  await expect(key(page, 'media', 'none')).toHaveAttribute('aria-checked', 'true');
  expect(errors).toEqual([]);
});

test('the picture behind the text: a veil the contrast check sets, in light and dark', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto(PAGE);
  await openHero(page);
  await card(page, 'hero-overlay').click();
  for (const mode of ['light', 'dark']) {
    await page.evaluate((m) => window.Hawiya.preview.setMode(m), mode);
    const [wide] = await samples(page);
    expect(wide.parts[0]).toBe('overlay');
    expect(Number(wide.contrast), mode).toBeGreaterThanOrEqual(4.5);
    expect(Number(wide.veil), mode).toBeGreaterThan(0);
    // The text takes the color on the primary, which reaches the level on the primary itself too.
    const pair = await panel(page)
      .locator('[data-hero-sample]')
      .evaluate((host) => {
        const h = host.shadowRoot.querySelector('.hw-hero');
        return [getComputedStyle(h.querySelector('.hw-hero-title')).color, getComputedStyle(h).backgroundColor];
      });
    expect(pair[0]).not.toBe(pair[1]);
  }
  expect(errors).toEqual([]);
});

test('a draft from after part A reopens unchanged; the first choice writes the first screen', async ({ page }) => {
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
  expect('hero' in (await choices(page)).selections).toBe(false);
  await openHero(page);
  await expect(card(page, 'hero-split')).toHaveAttribute('aria-checked', 'true');
  await expect(panel(page).locator('[data-site-older]')).toBeVisible();
  await key(page, 'layout', 'video').click();
  id = await identity(page);
  expect(Object.keys(id.extensions.site)).toEqual(['header', 'extras', 'hero']);
  expect(id.extensions.site.hero.layout).toBe('video');
  expect((await choices(page)).selections.hero).toEqual({ template: 'hero-split', overrides: { layout: 'video' } });
  await expect(panel(page).locator('[data-site-older]')).toBeHidden();
  expect(errors).toEqual([]);
});
