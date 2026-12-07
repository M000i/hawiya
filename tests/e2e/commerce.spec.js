// The store and payment (add-ons batch 5, part C, «المتجر والدفع»): six templates, each card drawing two product
// cards in its look with the rating, the pay-later line and the payment badges; a row per part, each an adjustment of
// the template, and the payment methods as switches (a list, any number); the live sample is the identity's product
// cards, a price with the pay-later line (in riyals, with the riyal sign) and the badges in words, the cart and the
// checkout drawn as sketches, and the invoice (the simplified tax invoice with a decorative QR mark that never claims
// to scan); a draft from after part B reopens unchanged and gains nothing until the store and payment is chosen.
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
const COMMERCE = DATA.templates.commerce;
const BEFORE = JSON.parse(fs.readFileSync(path.join(ROOT, 'tests/fixtures/storage/before-commerce.json'), 'utf8'));
const PARTS = ['productCard', 'rating', 'cart', 'checkout', 'payments', 'installments', 'invoice'];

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
const panel = (page) => page.locator('#g-panel-commerce');
const card = (page, id) => panel(page).locator(`[data-template="${id}"]`);
const key = (page, part, value) => panel(page).locator(`[data-commerce-${part}="${value}"]`);
const pay = (page, id) => panel(page).locator(`[data-commerce-pay="${id}"]`);

async function openCommerce(page) {
  await page.locator('[data-element="commerce"] > .g-toggle').click();
  await expect(panel(page).locator('[data-template]')).toHaveCount(COMMERCE.length);
}

// The live sample: what it draws, and whether anything stands out of its page.
function sample(page) {
  return panel(page)
    .locator('[data-commerce-sample]')
    .evaluate((host) => {
      const r = host.shadowRoot;
      const out = (p) => {
        const box = p.getBoundingClientRect();
        let o = 0;
        p.querySelectorAll('*').forEach((n) => {
          const b = n.getBoundingClientRect();
          if (b.width) o = Math.max(o, box.left - b.left, b.right - box.right);
        });
        return Math.round(o);
      };
      const wide = r.querySelector('[data-commerce-width="wide"]');
      const buy = r.querySelector('[data-commerce-buy]');
      const inv = r.querySelector('.hw-invoice');
      const install = buy.querySelector('.hw-install');
      return {
        cards: [...wide.querySelectorAll('.hw-product')].map((c) => c.getAttribute('data-card')),
        rating: buy.querySelector('.hw-rating').getAttribute('data-rating'),
        ratingLabel: buy.querySelector('.hw-rating').getAttribute('aria-label'),
        install: install ? install.getAttribute('data-install') : null,
        installText: install ? install.textContent : null,
        riyal: install ? install.querySelectorAll('.hw-money svg.hw-riyal').length : 0,
        bnpl: install ? [...install.querySelectorAll('[data-bnpl]')].map((b) => b.textContent) : [],
        pays: [...buy.querySelectorAll('.hw-pays [data-pay]')].map((b) => b.getAttribute('data-pay')),
        payGlyphs: [...buy.querySelectorAll('.hw-pays [data-pay] svg')].length,
        payWords: [...buy.querySelectorAll('.hw-pays [data-pay]')].map((b) => b.textContent),
        cart: r.querySelector('[data-commerce-cart]').getAttribute('data-commerce-cart'),
        drawer: !!r.querySelector('.st-cartdrawer'),
        checkout: r.querySelector('[data-commerce-checkout]').getAttribute('data-commerce-checkout'),
        steps: r.querySelectorAll('.st-costeps li').length,
        invoice: inv.getAttribute('data-invoice'),
        invoiceRows: [...inv.querySelectorAll('[data-row]')].map((x) => x.getAttribute('data-row')),
        qr: inv.querySelector('.hw-qr') ? inv.querySelector('.hw-qr figcaption').textContent : null,
        out: [wide, buy, inv.closest('.st-page')].map(out)
      };
    });
}

test('the gallery: six templates, each card drawing its product cards, rating, pay-later line and badges', async ({
  page
}) => {
  const errors = watchErrors(page);
  await page.goto(PAGE);
  await expect(page.locator('[data-element="commerce"] .g-toggle-label')).toHaveText(ar['element.commerce']);
  await openCommerce(page);
  expect(COMMERCE.map((t) => t.id)).toEqual([
    'commerce-classic',
    'commerce-saudi',
    'commerce-minimal',
    'commerce-boutique',
    'commerce-catalog',
    'commerce-marketplace'
  ]);
  for (const t of COMMERCE) {
    const drawn = await card(page, t.id)
      .locator('[data-site-template]')
      .evaluate((host) => ({
        card: host.shadowRoot.querySelector('.hw-product').getAttribute('data-card'),
        pays: [...host.shadowRoot.querySelectorAll('.hw-pays [data-pay]')].map((b) => b.getAttribute('data-pay'))
      }));
    expect(drawn.card).toBe(t.tokens.commerce.productCard.$value);
    expect(drawn.pays).toEqual(t.extras.payments);
  }
  await expect(card(page, 'commerce-classic')).toHaveAttribute('aria-checked', 'true');
  expect((await identity(page)).extensions.site.commerce).toEqual({
    productCard: 'classic',
    rating: 'stars',
    cart: 'drawer',
    checkout: 'steps',
    payments: ['mada', 'applepay', 'stcpay', 'visa', 'mastercard', 'cod'],
    installments: 'both',
    invoice: 'vat'
  });
  expect(errors).toEqual([]);
});

test('the rows: each part an adjustment; the payment methods are switches; the sample follows and fits', async ({
  page
}) => {
  const errors = watchErrors(page);
  await page.goto(PAGE);
  await openCommerce(page);
  for (const p of PARTS) await expect(panel(page).locator(`[data-site-part="${p}"]`)).toBeVisible();
  let s = await sample(page);
  expect(s).toMatchObject({
    cards: ['classic', 'classic', 'classic'],
    rating: 'stars',
    install: 'both',
    riyal: 1,
    bnpl: ['tabby', 'tamara'],
    pays: ['mada', 'applepay', 'stcpay', 'visa', 'mastercard', 'cod'],
    cart: 'drawer',
    drawer: true,
    checkout: 'steps',
    steps: 4,
    invoice: 'vat',
    invoiceRows: ['seller', 'vat-number', 'number', 'date', 'net', 'tax', 'total']
  });
  // Visa and Mastercard are glyphs from the icon packs; mada, Apple Pay, STC Pay and cash on delivery are words.
  expect(s.payGlyphs).toBe(2);
  expect(s.payWords.slice(0, 3)).toEqual(['مدى', 'Apple Pay', 'STC Pay']);
  // The identity's digits (the starting identity writes Western digits).
  expect(s.installText).toContain('أو قسّمها على 4 دفعات بـ');
  expect(s.ratingLabel).toBe('التقييم 4.6 من 5 في 128 تقييم');
  // The QR mark is labelled as an illustration that does not scan.
  expect(s.qr).toBe('رمز QR (شكل توضيحي، لا يُمسح)');
  expect(s.out.every((o) => o <= 1)).toBe(true);

  await key(page, 'rating', 'number').click();
  await key(page, 'cart', 'page').click();
  await key(page, 'checkout', 'one-page').click();
  await key(page, 'installments', 'tamara').click();
  await key(page, 'invoice', 'simple').click();
  await pay(page, 'stcpay').click();
  await pay(page, 'cod').click();
  await expect(pay(page, 'stcpay')).toHaveAttribute('aria-checked', 'false');
  expect((await choices(page)).selections.commerce).toEqual({
    template: 'commerce-classic',
    overrides: {
      rating: 'number',
      cart: 'page',
      checkout: 'one-page',
      installments: 'tamara',
      invoice: 'simple',
      payments: 'mada,applepay,visa,mastercard'
    }
  });
  s = await sample(page);
  expect(s).toMatchObject({
    rating: 'number',
    install: 'tamara',
    bnpl: ['tamara'],
    pays: ['mada', 'applepay', 'visa', 'mastercard'],
    cart: 'page',
    drawer: false,
    checkout: 'one-page',
    steps: 0,
    invoice: 'simple',
    invoiceRows: ['seller', 'number', 'date', 'total'],
    qr: null
  });
  // Every payment method off: the badges go and a note says so; back on, the list keeps its fixed order.
  for (const id of ['mada', 'applepay', 'visa', 'mastercard']) await pay(page, id).click();
  await expect(panel(page).locator('[data-commerce-none]')).toBeVisible();
  expect((await identity(page)).extensions.site.commerce.payments).toEqual([]);
  await pay(page, 'cod').click();
  await pay(page, 'mada').click();
  expect((await identity(page)).extensions.site.commerce.payments).toEqual(['mada', 'cod']);
  // Every product card draws without standing out of its page; none pays later.
  for (const v of ['classic', 'minimal', 'overlay', 'list']) {
    await key(page, 'productCard', v).click();
    s = await sample(page);
    expect(s.cards, v).toEqual([v, v, v]);
    expect(
      s.out.every((o) => o <= 1),
      v
    ).toBe(true);
  }
  await key(page, 'installments', 'none').click();
  expect((await sample(page)).install).toBe(null);
  // A card sets every part (its adjustments cleared).
  await card(page, 'commerce-catalog').click();
  expect((await choices(page)).selections.commerce).toEqual({ template: 'commerce-catalog' });
  await expect(key(page, 'productCard', 'list')).toHaveAttribute('aria-checked', 'true');
  await expect(pay(page, 'cod')).toHaveAttribute('aria-checked', 'true');
  await expect(pay(page, 'applepay')).toHaveAttribute('aria-checked', 'false');
  expect(errors).toEqual([]);
});

test('in English: the pay-later line, the badges and the invoice read in English', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto(PAGE);
  await page.locator('#lang-toggle').click();
  await openCommerce(page);
  const s = await sample(page);
  expect(s.installText).toContain('Or split it into 4 interest-free payments of');
  expect(s.payWords).toEqual(['mada', 'Apple Pay', 'STC Pay', 'Visa', 'Mastercard', 'Cash on delivery']);
  expect(s.qr).toBe('QR code (an illustration; it does not scan)');
  expect(errors).toEqual([]);
});

test('a draft from after part B reopens unchanged; the first choice writes the store and payment', async ({ page }) => {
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
  expect('commerce' in (await choices(page)).selections).toBe(false);
  await openCommerce(page);
  await expect(card(page, 'commerce-classic')).toHaveAttribute('aria-checked', 'true');
  await expect(panel(page).locator('[data-site-older]')).toBeVisible();
  await pay(page, 'cod').click();
  id = await identity(page);
  expect(Object.keys(id.extensions.site)).toEqual(['header', 'extras', 'hero', 'sections', 'commerce']);
  expect(id.extensions.site.commerce.payments).toEqual(['mada', 'applepay', 'stcpay', 'visa', 'mastercard']);
  expect((await choices(page)).selections.commerce).toEqual({
    template: 'commerce-classic',
    overrides: { payments: 'mada,applepay,stcpay,visa,mastercard' }
  });
  await expect(panel(page).locator('[data-site-older]')).toBeHidden();
  expect(errors).toEqual([]);
});
