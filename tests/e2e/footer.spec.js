// Footer (add-ons batch 5, «تذييل الصفحة»): the element's gallery draws each of its seven templates with its real
// recipe and sample content (the blocks each template draws: columns, a newsletter, contact and hours, the trust row
// with the commercial registration and VAT lines and the payment names); the live sample shows the identity's footer
// on a wide screen and on a phone; a draft from before the element reopens unchanged and gains nothing until chosen.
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
const FOOTERS = DATA.templates.footer;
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
const panel = (page) => page.locator('#g-panel-footer');
const card = (page, id) => panel(page).locator(`[data-template="${id}"]`);

async function openFooter(page) {
  await page.locator('[data-element="footer"] > .g-toggle').click();
  await expect(panel(page).locator('[data-template]')).toHaveCount(FOOTERS.length);
}

test('the gallery: seven templates, each drawn with its real recipe and the blocks it shows', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto(PAGE);
  await expect(page.locator('[data-element="footer"] .g-toggle-label')).toHaveText(ar['element.footer']);
  await openFooter(page);
  expect(FOOTERS.map((t) => t.id)).toEqual([
    'footer-columns',
    'footer-line',
    'footer-brand',
    'footer-newsletter',
    'footer-contact',
    'footer-trust',
    'footer-dark'
  ]);
  const drawn = {};
  for (const t of FOOTERS) {
    const c = card(page, t.id);
    await expect(c.locator('.g-card-name')).toHaveText(t.name.ar);
    drawn[t.id] = await c.locator('[data-site-template]').evaluate((host) => {
      const st = host.shadowRoot.querySelector('.st-stage');
      const f = st.querySelector('.hw-footer');
      return {
        template: f.getAttribute('data-footer-template'),
        layout: f.getAttribute('data-layout'),
        blocks: [...f.children].map((n) => n.className),
        news: !!f.querySelector('.hw-footer-news form'),
        contact: !!f.querySelector('.hw-footer-contact'),
        trust: !!f.querySelector('.hw-footer-trust'),
        css: host.shadowRoot.querySelector('style').textContent,
        text: f.textContent
      };
    });
    expect(drawn[t.id].template, t.id).toBe(t.id);
    expect(drawn[t.id].css, t.id).toContain(t.recipe.css);
    expect(drawn[t.id].text, t.id).toContain(ar['gallery.site.s.about']);
  }
  // The sample gives columns and social keys only: each template adds what it draws with sample content.
  expect(drawn['footer-line'].layout).toBe('line');
  expect(drawn['footer-columns'].blocks).toEqual(['hw-footer-cols', 'hw-footer-bottom']);
  expect(drawn['footer-newsletter'].blocks).toEqual(['hw-footer-news', 'hw-footer-cols', 'hw-footer-bottom']);
  expect(drawn['footer-newsletter'].news).toBe(true);
  expect(drawn['footer-contact'].contact).toBe(true);
  expect(drawn['footer-trust'].blocks).toEqual(['hw-footer-cols', 'hw-footer-trust', 'hw-footer-bottom']);
  for (const id of ['footer-columns', 'footer-brand', 'footer-dark', 'footer-line'])
    expect([drawn[id].news, drawn[id].contact, drawn[id].trust], id).toEqual([false, false, false]);
  await expect(card(page, 'footer-columns')).toHaveAttribute('aria-checked', 'true');
  expect((await identity(page)).extensions.components.footer).toBe('footer-columns');
  expect(errors).toEqual([]);
});

test('the live sample: the trust footer wide and on a phone, with sample numbers and the payment names', async ({
  page
}) => {
  const errors = watchErrors(page);
  await page.goto(PAGE);
  await openFooter(page);
  await card(page, 'footer-trust').click();
  expect((await identity(page)).extensions.components.footer).toBe('footer-trust');
  expect((await choices(page)).selections.footer).toEqual({ template: 'footer-trust' });
  const s = await panel(page)
    .locator('[data-footer-sample]')
    .evaluate((host) =>
      [...host.shadowRoot.querySelectorAll('[data-footer-width]')].map((p) => {
        const f = p.querySelector('.hw-footer');
        return {
          width: p.getAttribute('data-footer-width'),
          blocks: [...f.children].map((n) => n.className),
          trust: f.querySelector('.hw-footer-trust').textContent,
          pay: [...f.querySelectorAll('.hw-pay')].map((n) => [n.getAttribute('data-pay'), !!n.querySelector('svg')]),
          // Each column's start edge: the phone stacks them (one start), the wide footer sets them side by side.
          starts: new Set([...f.querySelectorAll('.hw-footer-col')].map((c) => Math.round(c.getBoundingClientRect().x)))
            .size,
          overflow: p.scrollWidth - p.clientWidth
        };
      })
    );
  expect(s.map((x) => x.width)).toEqual(['wide', 'phone']);
  for (const x of s) {
    expect(x.blocks).toEqual(['hw-footer-cols', 'hw-footer-trust', 'hw-footer-bottom']);
    expect(x.trust).toContain('السجل التجاري: ');
    expect(x.trust).toContain('الرقم الضريبي: ');
    // mada, Apple Pay and STC Pay as names; Visa and Mastercard from the icon packs.
    expect(x.pay).toEqual([
      ['mada', false],
      ['applepay', false],
      ['stcpay', false],
      ['visa', true],
      ['mastercard', true]
    ]);
    expect(x.overflow, x.width).toBeLessThanOrEqual(1);
  }
  expect(s[0].starts).toBeGreaterThan(1);
  expect(s[1].starts).toBe(1);
  await expect(panel(page).locator('[data-i18n="gallery.footer.note"]')).toHaveText(ar['gallery.footer.note']);
  await page.locator('#lang-toggle').click();
  await expect(panel(page).locator('[data-i18n="gallery.footer.note"]')).toHaveText(en['gallery.footer.note']);
  const trust = await panel(page)
    .locator('[data-footer-sample]')
    .evaluate((host) => host.shadowRoot.querySelector('.hw-footer-trust').textContent);
  expect(trust).toContain('Commercial registration: 1010123456');
  expect(trust).toContain('VAT number: 300123456700003');
  expect(errors).toEqual([]);
});

test('a draft from before the element reopens unchanged; choosing a footer writes it', async ({ page }) => {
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
  expect('footer' in (await choices(page)).selections).toBe(false);
  await openFooter(page);
  await expect(card(page, 'footer-columns')).toHaveAttribute('aria-checked', 'true');
  await expect(panel(page).locator('[data-site-older]')).toBeVisible();
  await card(page, 'footer-line').click();
  id = await identity(page);
  expect(id.extensions.components.footer).toBe('footer-line');
  expect('site' in id.extensions).toBe(false); // the header and the extras are still not chosen
  await expect(panel(page).locator('[data-site-older]')).toBeHidden();
  expect(errors).toEqual([]);
});
