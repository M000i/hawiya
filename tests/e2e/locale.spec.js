// Numbers, dates and currency (add-ons batch 2, «العربية والسعودية»): the locale element's gallery shows the five
// templates with a price, a date and a phone each; below them one row of choices per part with a live sample; the
// riyal sign is SAMA's SVG with a name for screen readers; what turns around in Arabic and the mixed-text note; a
// draft and saved identities from before the element reopen with their own numerals and calendar and gain nothing
// until a locale is chosen; the guided numerals and calendar answers adjust the locale.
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
const L = require('../../picker/js/core/locale.js');

const DATA = build.select(build.load(path.join(ROOT, 'library'))).data;
const LOCALE = DATA.templates.locale;
const BEFORE = JSON.parse(fs.readFileSync(path.join(ROOT, 'tests/fixtures/storage/before-locale.json'), 'utf8'));
const PARTS = ['numerals', 'calendar', 'currency', 'phone', 'address'];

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
const panel = (page) => page.locator('#g-panel-locale');
const card = (page, id) => panel(page).locator(`[data-template="${id}"]`);
const sample = (page, part) => panel(page).locator(`[data-locale-sample="${part}"] .lc-value`);
const own = (t) => PARTS.map((p) => t.tokens.locale[p].$value);

async function openLocale(page) {
  await page.locator('[data-element="locale"] > .g-toggle').click();
  await expect(panel(page).locator('[data-template]')).toHaveCount(LOCALE.length);
}

test('the gallery: five templates, each with a price, a date and a phone; the modern Saudi one is the start', async ({
  page
}) => {
  const errors = watchErrors(page);
  await page.goto(PAGE);
  await expect(page.locator('[data-element="locale"] .g-toggle-label')).toHaveText(ar['element.locale']);
  await openLocale(page);
  expect(LOCALE.map((t) => t.id)).toEqual([
    'locale-sa-modern',
    'locale-sa-official',
    'locale-sa-classic',
    'locale-gulf',
    'locale-arab'
  ]);
  for (const t of LOCALE) {
    const c = card(page, t.id);
    await expect(c.locator('.g-card-name')).toHaveText(t.name.ar);
    const [numerals, calendar, currency, phone] = own(t);
    const price = L.money(L.SAMPLE.price, 'ar', numerals, currency);
    await expect(c.locator('[data-locale-card="currency"] .hw-money-n')).toHaveText(price.number);
    await expect(c.locator('[data-locale-card="currency"] .hw-money')).toHaveAttribute('data-currency', currency);
    await expect(c.locator('[data-locale-card="phone"]')).toHaveText(L.phone(L.SAMPLE.phone, 'ar', numerals, phone));
    if (calendar === 'both') await expect(c.locator('[data-locale-card="calendar"]')).toContainText(' الموافق ');
  }
  await expect(card(page, 'locale-sa-modern')).toHaveAttribute('aria-checked', 'true');
  await expect(page.locator('[data-element="locale"] .g-toggle-current')).toHaveText(LOCALE[0].name.ar);
  const id = await identity(page);
  expect(PARTS.map((p) => id.extensions[p])).toEqual(own(LOCALE[0]));
  expect(errors).toEqual([]);
});

test('the riyal sign is SAMA’s SVG, sized to the text, with a name, to the left of the number', async ({ page }) => {
  await page.goto(PAGE);
  await openLocale(page);
  const money = sample(page, 'currency').locator('.hw-money');
  await expect(money).toHaveAttribute('data-currency', 'symbol');
  const sign = money.locator('svg.hw-riyal');
  await expect(sign).toBeVisible();
  await expect(sign).toHaveAttribute('role', 'img');
  await expect(sign).toHaveAttribute('aria-label', 'ريال سعودي');
  await expect(sign).toHaveAttribute('viewBox', L.RIYAL.viewBox);
  expect(await sign.locator('path').evaluateAll((p) => p.map((x) => x.getAttribute('d')))).toEqual(L.RIYAL.paths);
  // Its color is the text's, its height about 0.85em, and it stands on the left of the number with a space.
  const box = await money.evaluate((m) => {
    const svg = m.querySelector('svg');
    const num = m.querySelector('.hw-money-n');
    const s = svg.getBoundingClientRect();
    const n = num.getBoundingClientRect();
    return {
      fill: getComputedStyle(svg).fill,
      color: getComputedStyle(m).color,
      ratio: s.height / parseFloat(getComputedStyle(m).fontSize),
      gap: n.left - s.right,
      text: m.textContent
    };
  });
  expect(box.fill).toBe(box.color);
  expect(box.ratio).toBeGreaterThan(0.8);
  expect(box.ratio).toBeLessThan(0.9);
  expect(box.gap).toBeGreaterThan(2);
  expect(box.text).toBe('1,250 '); // the number, then the space; the sign is a picture, never U+FDFC or U+20C1
  // The other currencies are words, on the left of the number too.
  for (const [cur, word] of [
    ['abbr', 'ر.س'],
    ['code', 'SAR'],
    ['word', 'ريال']
  ]) {
    await panel(page).locator(`[data-locale-currency="${cur}"]`).click();
    await expect(sample(page, 'currency').locator('.hw-money-u')).toHaveText(word);
    const left = await sample(page, 'currency')
      .locator('.hw-money')
      .evaluate(
        (m) =>
          m.querySelector('.hw-money-u').getBoundingClientRect().right <=
          m.querySelector('.hw-money-n').getBoundingClientRect().left
      );
    expect([cur, left]).toEqual([cur, true]);
  }
});

test('each part has its row and a live sample; a choice is an adjustment, dropped when it is the template’s own', async ({
  page
}) => {
  const errors = watchErrors(page);
  await page.goto(PAGE);
  await openLocale(page);
  for (const p of PARTS) await expect(panel(page).locator(`[data-locale-part="${p}"]`)).toBeVisible();
  await expect(sample(page, 'numerals')).toHaveText('1,234,567.5');
  await expect(sample(page, 'phone')).toHaveText('+966 50 123 4567');
  await expect(sample(page, 'address')).toHaveText('RRRD2929');
  await expect(sample(page, 'phone').locator('bdi.hw-tel')).toHaveAttribute('dir', 'ltr');

  await panel(page).locator('[data-locale-numerals="arab"]').click();
  await expect(sample(page, 'numerals')).toHaveText('١٬٢٣٤٬٥٦٧٫٥');
  await panel(page).locator('[data-locale-calendar="both"]').click();
  await expect(sample(page, 'calendar')).toHaveText(
    L.date(new Date(L.SAMPLE.date), 'ar', 'arab', 'both', { dateStyle: 'long', timeZone: 'UTC' })
  );
  await expect(sample(page, 'calendar')).toContainText('هـ الموافق ');
  await panel(page).locator('[data-locale-phone="local"]').click();
  await expect(sample(page, 'phone')).toHaveText('٠٥٠ ١٢٣ ٤٥٦٧');
  await panel(page).locator('[data-locale-address="full"]').click();
  await expect(sample(page, 'address')).toHaveText('٢٩٢٩ طريق الملك فهد، حي العليا، الرياض ١٢٢١٤ - ٧٧٨٨');
  await expect(panel(page).locator('[data-locale-calendar="both"]')).toHaveAttribute('aria-checked', 'true');

  let id = await identity(page);
  expect(PARTS.map((p) => id.extensions[p])).toEqual(['arab', 'both', 'symbol', 'local', 'full']);
  expect((await choices(page)).selections.locale).toEqual({
    template: 'locale-sa-modern',
    overrides: { numerals: 'arab', calendar: 'both', phone: 'local', address: 'full' }
  });
  // Back to the template's own values: the adjustments go.
  for (const [p, v] of [
    ['numerals', 'latn'],
    ['calendar', 'gregory'],
    ['phone', 'intl'],
    ['address', 'short']
  ])
    await panel(page).locator(`[data-locale-${p}="${v}"]`).click();
  expect((await choices(page)).selections.locale).toEqual({ template: 'locale-sa-modern' });
  // A card sets every part.
  await card(page, 'locale-sa-official').click();
  id = await identity(page);
  expect(PARTS.map((p) => id.extensions[p])).toEqual(['arab', 'both', 'symbol', 'local', 'full']);
  expect(errors).toEqual([]);
});

test('what turns around in Arabic, with the identity’s icons; numbers, links and phones stay left to right', async ({
  page
}) => {
  await page.goto(PAGE);
  await openLocale(page);
  const id = await identity(page);
  const mirrored = panel(page).locator('[data-locale-pairs="mirror"] .lc-pair');
  const kept = panel(page).locator('[data-locale-pairs="neverMirror"] .lc-pair');
  await expect(mirrored).toHaveCount(id.extensions.rtl.mirror.length);
  await expect(kept).toHaveCount(id.extensions.rtl.neverMirror.length);
  // An arrow: drawn as is on the left-to-right side, turned on the right-to-left side.
  const arrow = panel(page).locator('[data-locale-pairs="mirror"] [data-meaning="arrow"] svg');
  await expect(arrow).toHaveCount(2);
  const turns = await arrow.evaluateAll((s) => s.map((x) => getComputedStyle(x).transform));
  expect(turns[0]).toBe('none');
  expect(turns[1]).toBe('matrix(-1, 0, 0, 1, 0, 0)');
  // A clock never turns.
  const clock = panel(page).locator('[data-locale-pairs="neverMirror"] [data-meaning="clock"] svg');
  expect(await clock.evaluateAll((s) => s.map((x) => getComputedStyle(x).transform))).toEqual(['none', 'none']);
  await expect(panel(page).locator('[data-locale-mixed]')).toHaveText(ar['gallery.locale.mixed']);
  // In English the panel speaks English.
  await page.locator('#lang-toggle').click();
  await expect(panel(page).locator('[data-locale-mixed]')).toHaveText(en['gallery.locale.mixed']);
  await expect(page.locator('[data-element="locale"] .g-toggle-label')).toHaveText(en['element.locale']);
});

test('a draft and saved identities from before the element keep their numerals and calendar and gain nothing', async ({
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
  expect([id.extensions.numerals, id.extensions.calendar]).toEqual(['arab', 'islamic-umalqura']);
  expect(asBefore(id.extensions)).toEqual(old.extensions);
  expect(id.tokens).toEqual(old.tokens);
  expect('locale' in (await choices(page)).selections).toBe(false);
  // The panel shows the locale it was built with, and says the new parts are not in its files yet.
  await openLocale(page);
  await expect(card(page, 'locale-sa-classic')).toHaveAttribute('aria-checked', 'true');
  await expect(panel(page).locator('[data-locale-older]')).toBeVisible();
  await expect(panel(page).locator('[data-locale-numerals="arab"]')).toHaveAttribute('aria-checked', 'true');
  // Its export has no locale section.
  expect(await page.evaluate(() => window.Hawiya.generate.designMd(window.Hawiya.state.identity()))).not.toContain(
    '## Locale'
  );

  // A saved one with Western digits and the Hijri calendar: the same.
  const items = JSON.parse(BEFORE['hawiya.saved']).items;
  await expect(page.locator('.saved-item')).toHaveCount(items.length);
  const hijri = items.find((i) => i.identity.extensions.numerals === 'latn');
  await page.locator(`.saved-item button[data-open="${hijri.id}"]`).click();
  await expect(page.locator('#identity-name')).toHaveValue(hijri.identity.name);
  id = await identity(page);
  expect(asBefore(id.extensions)).toEqual(hijri.identity.extensions);
  await expect(panel(page).locator('[data-locale-calendar="islamic-umalqura"]')).toHaveAttribute(
    'aria-checked',
    'true'
  );

  // The first choice made here writes the locale, with the numerals and calendar it already had.
  await panel(page).locator('[data-locale-currency="word"]').click();
  id = await identity(page);
  expect(PARTS.map((p) => id.extensions[p])).toEqual(['latn', 'islamic-umalqura', 'word', 'intl', 'short']);
  const c = await choices(page);
  expect(c.selections.locale).toEqual({
    template: 'locale-sa-modern',
    overrides: { calendar: 'islamic-umalqura', currency: 'word' }
  });
  expect(c.selections.direction.overrides).toBeUndefined();
  await expect(panel(page).locator('[data-locale-older]')).toBeHidden();
  expect(errors).toEqual([]);
});
