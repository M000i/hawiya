// The online store example works like a real store (owner's request, 2026-11-30: five examples per project type,
// «as if it were a real experience»; picker/scenes/store.js): the messages turn, the mega menu opens by hover and by
// click, the search suggests departments and products as you type, a department filters live with counts and chips,
// sorts, switches grid and list and loads more with a skeleton, a product has colours and sizes (sold-out sizes
// cannot be chosen) and goes into the cart, which changes quantities, removes with undo, takes one promo code and
// shows the free shipping bar and the VAT line, the checkout checks the address and the card's format and ends with an
// order number that tracking finds, the wishlist counts, the sign-in takes a mobile number and a code, the slider and
// the countdown change in place, both languages and currencies work, and the opened states fit a phone.
'use strict';
const { test, expect, mediumRadius } = require('./stage-test.js');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { pathToFileURL } = require('url');

const PAGE = pathToFileURL(path.join(__dirname, '../../picker/index.html')).href;
const context = { self: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../../picker/scenes/store.js'), 'utf8'), context);
const T = context.self.Hawiya.scenes.store.text;
const ar = T.ar;
const en = T.en;
const fill = (s, v) => s.replace(/\{([a-z]+)\}/g, (all, key) => (key in v ? String(v[key]) : all));
// Amounts in riyals come in the identity's format (core/locale.js): the starting identity writes the riyal sign.
const riyals = (box, n) =>
  Promise.all([
    expect(box.locator('.hw-money .hw-money-n')).toHaveText(n),
    expect(box.locator('.hw-money svg.hw-riyal')).toHaveCount(1)
  ]);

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
// The example's key shows once its project type is chosen, as a user would do it.
async function open(page, width = 1440, height = 900, motion = 'reduce') {
  await page.setViewportSize({ width, height });
  await page.emulateMedia({ reducedMotion: motion });
  await page.route('https://fonts.googleapis.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'text/css', body: '' })
  );
  await page.goto(PAGE);
  await page.locator('#project-type').selectOption('website');
  await page.locator('[data-preview-scene="store"]').click();
  await expect(page.locator('#preview .st-store')).toBeVisible();
}
const k = (page, key) => page.locator(`#preview [data-k="${key}"]`);
const scene = (page, css) => page.locator(`#preview .scene ${css}`);
const shown = (page) => page.locator('#preview .st-main').getAttribute('data-page');
const h1 = (page) => page.locator('#preview .st-main h1').first();
const total = async (page) => Number(await scene(page, '.st-total').getAttribute('data-count'));
const countOf = async (page, key) =>
  Number(
    await page
      .locator(`#preview [data-k="${key}"] ~ .st-n, #preview [data-k="${key}"] .st-n`)
      .first()
      .getAttribute('data-count')
  );
const cartCount = async (page) => {
  const badge = page.locator('#preview [data-k="cart"] .st-count');
  return (await badge.count()) ? Number(await badge.getAttribute('data-n')) : 0;
};
const prices = (page) =>
  page
    .locator('#preview .st-grid .st-card .st-price > b')
    .evaluateAll((list) => list.map((n) => Number(n.dataset.price)));
// How far anything of the example stands out of its box (where it can be seen: a row that scrolls sideways clips its
// cards), and whether anything scrolls sideways.
const fits = (page) =>
  page.evaluate(() => {
    const wrap = document.getElementById('preview').shadowRoot.querySelector('.scene');
    const box = wrap.getBoundingClientRect();
    const spans = new Map([[wrap, [-Infinity, Infinity]]]);
    const span = (n) => {
      if (spans.has(n)) return spans.get(n);
      const up = n.parentElement || (n.parentNode && n.parentNode.host) || wrap;
      let [l, r] = up === n ? [-Infinity, Infinity] : span(up);
      if (up !== wrap && up !== n && getComputedStyle(up).overflowX !== 'visible') {
        const b = up.getBoundingClientRect();
        l = Math.max(l, b.left);
        r = Math.min(r, b.right);
      }
      spans.set(n, [l, r]);
      return [l, r];
    };
    let worst = 0;
    wrap.querySelectorAll('*').forEach((n) => {
      const r = n.getBoundingClientRect();
      if (r.width === 0) return;
      const [l, rt] = span(n);
      const L = Math.max(r.left, l);
      const R = Math.min(r.right, rt);
      if (R <= L) return;
      worst = Math.max(worst, box.left - L, R - box.right);
    });
    const d = document.documentElement;
    return Math.round(Math.max(worst, wrap.scrollWidth - wrap.clientWidth, d.scrollWidth - d.clientWidth));
  });

test('the header: the messages turn in place; the mega menu opens on hover and on click, Esc closes it', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  // The messages are the identity's announcement bar: rotating site extras turn them (the simple ones show the first).
  await expect(k(page, 'note-next')).toHaveCount(0);
  await page.evaluate(() =>
    window.Hawiya.state.change((c) => {
      c.selections['site-extras'] = { template: 'extras-saudi-store' };
    })
  );
  const note = scene(page, '.hw-announce-msg');
  await expect(note).toContainText(ar.notes[0].split('{money}')[0].trim());
  await note.evaluate((n) => (n.dataset.mark = 'same'));
  await k(page, 'note-next').click();
  await expect(note).toContainText(ar.notes[1].split('{n}')[0].trim());
  await k(page, 'note-next').click();
  await expect(note.locator('bdi')).toHaveText('HALA10');
  await expect(note).toHaveAttribute('data-mark', 'same');
  // Hover opens it, leaving closes it.
  const mega = scene(page, '.st-mega');
  await k(page, 'nav-shop').hover();
  await expect(mega).toBeVisible();
  await expect(mega.locator('.st-mega-col')).toHaveCount(ar.cats.length);
  await page.mouse.move(5, 5);
  await expect(mega).toHaveCount(0);
  // A click opens it (and keeps it); Esc closes it and gives the focus back.
  await k(page, 'nav-shop').click();
  await expect(k(page, 'nav-shop')).toHaveAttribute('aria-expanded', 'true');
  await page.mouse.move(5, 5);
  await page.waitForTimeout(400);
  await expect(mega).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(mega).toHaveCount(0);
  await expect(k(page, 'nav-shop')).toBeFocused();
  // A department from the menu; its title takes the focus.
  await k(page, 'nav-shop').click();
  await k(page, 'mega-cat-2').click();
  expect(await shown(page)).toBe('category');
  await expect(h1(page)).toHaveText(ar.cats[2][0]);
  await expect(h1(page)).toBeFocused();
  await expect(mega).toHaveCount(0);
  // A product from the menu.
  await k(page, 'nav-shop').click();
  await k(page, 'mega-p-0').click();
  expect(await shown(page)).toBe('product');
  await expect(h1(page)).toHaveText(ar.items[0][0]);
  expect(errors).toEqual([]);
});

test('the search suggests departments and products as you type; arrow keys and Enter, a click, the results page', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  const field = k(page, 'search-q');
  await field.click();
  await expect(k(page, 'term-0')).toHaveText(ar.search.terms[0]);
  await page.keyboard.type('دلة');
  await expect(k(page, 'sugg-p-0')).toBeVisible();
  await expect(k(page, 'sugg-p-0')).toContainText(ar.items[0][0]);
  await expect(field).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(field).toHaveAttribute('aria-activedescendant', 'st-opt-0');
  await expect(k(page, 'sugg-p-0')).toHaveAttribute('aria-selected', 'true');
  await page.keyboard.press('Enter');
  expect(await shown(page)).toBe('product');
  await expect(h1(page)).toHaveText(ar.items[0][0]);
  await expect(field).toHaveValue('');
  // A department, by a click.
  await field.click();
  await page.keyboard.type('مطبخ');
  await k(page, 'sugg-c-1').click();
  expect(await shown(page)).toBe('category');
  await expect(h1(page)).toHaveText(ar.cats[1][0]);
  // Nothing found; Esc closes the list.
  await field.click();
  await page.keyboard.type('كلمة غريبة');
  await expect(scene(page, '.st-sugg p')).toContainText('كلمة غريبة');
  await page.keyboard.press('Escape');
  await expect(scene(page, '.st-sugg')).toHaveCount(0);
  // Enter without a chosen suggestion shows the results page.
  await field.fill('وسادة');
  await page.keyboard.press('Enter');
  await expect(h1(page)).toHaveText(fill(ar.search.results, { q: 'وسادة' }));
  expect(await total(page)).toBe(1);
  await expect(scene(page, '.st-grid .st-card')).toHaveCount(1);
  expect(errors).toEqual([]);
});

test('a department: filters with counts and chips, the price handles, sort, grid or list, load more, the empty state', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'home-best-all').click();
  expect(await shown(page)).toBe('category');
  expect(await total(page)).toBe(20);
  const cards = scene(page, '.st-grid .st-card');
  await expect(cards).toHaveCount(8);
  // A colour: the count beside it is what the list then shows; a chip says it.
  const indigo = await countOf(page, 'f-c-3');
  expect(indigo).toBeGreaterThan(2);
  await k(page, 'f-c-3').check();
  expect(await total(page)).toBe(indigo);
  await expect(k(page, 'chip-c3')).toBeVisible();
  await expect(scene(page, '[data-chip="c3"]')).toContainText(ar.colours[3]);
  // A size, on top of it.
  const large = await countOf(page, 'f-s-2');
  await k(page, 'f-s-2').click();
  await expect(k(page, 'f-s-2')).toHaveAttribute('aria-pressed', 'true');
  expect(await total(page)).toBe(large);
  await k(page, 'chip-c3').click();
  await expect(k(page, 'chip-c3')).toHaveCount(0);
  await k(page, 'chips-clear').click();
  expect(await total(page)).toBe(20);
  // The price's upper handle: every product shown costs no more.
  await k(page, 'f-max').fill('150');
  await expect(k(page, 'chip-price')).toBeVisible();
  const cheap = await prices(page);
  expect(cheap.length).toBeGreaterThan(0);
  expect(cheap.every((p) => p <= 150)).toBe(true);
  expect(await total(page)).toBe(13);
  // In stock only.
  const inStock = await countOf(page, 'f-stock');
  await k(page, 'f-stock').check();
  expect(await total(page)).toBe(inStock);
  // Sort by price, low to high.
  await k(page, 'sort').selectOption('2');
  const sorted = await prices(page);
  expect(sorted).toEqual([...sorted].sort((a, b) => a - b));
  await k(page, 'sort').selectOption('3');
  const down = await prices(page);
  expect(down).toEqual([...down].sort((a, b) => b - a));
  // Grid or list.
  await k(page, 'view-list').click();
  await expect(k(page, 'view-list')).toHaveAttribute('aria-pressed', 'true');
  await expect(scene(page, '.st-grid')).toHaveAttribute('data-view', 'list');
  await k(page, 'view-grid').click();
  // Load more: a skeleton, then the next products, and the focus on the first of them.
  await k(page, 'f-clear').click();
  await k(page, 'sort').selectOption('0');
  await expect(cards).toHaveCount(8);
  await k(page, 'more').click();
  await expect(scene(page, '.st-skel').first()).toBeVisible();
  await expect(cards).toHaveCount(16);
  await expect(scene(page, '.st-skel')).toHaveCount(0);
  await k(page, 'more').click();
  await expect(cards).toHaveCount(20);
  await expect(k(page, 'more')).toHaveCount(0);
  // The empty state.
  await k(page, 'f-min').fill('450');
  await k(page, 'f-c-3').check();
  await expect(scene(page, '.st-empty')).toContainText(ar.cat.empty.title);
  await k(page, 'empty-reset').click();
  expect(await total(page)).toBe(20);
  // A department from the side column.
  await k(page, 'f-dep-3').click();
  await expect(k(page, 'f-dep-3')).toHaveAttribute('aria-current', 'true');
  expect(await total(page)).toBe(4);
  expect(errors).toEqual([]);
});

test('a product: colour, a sold-out size that cannot be chosen, quantity, add to cart, wishlist, delivery, tabs, a review, bought together', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'nav-shop').click();
  await k(page, 'mega-p-0').click();
  await expect(h1(page)).toHaveText(ar.items[0][0]);
  await expect(k(page, 'size-2')).toBeDisabled();
  await expect(k(page, 'size-2')).toHaveAttribute('aria-label', fill(ar.product.sizeOut, { name: ar.sizes[2] }));
  await expect(k(page, 'size-0')).toBeEnabled();
  // No size yet: the page says so and the sizes take the focus.
  await k(page, 'add').click();
  await expect(scene(page, '#st-size-err')).toHaveText(ar.product.sizeErr);
  await expect(k(page, 'size-0')).toBeFocused();
  expect(await cartCount(page)).toBe(0);
  await k(page, 'colour-4').click();
  await expect(k(page, 'colour-4')).toHaveAttribute('aria-pressed', 'true');
  await expect(scene(page, '.st-gal-slide[data-on="true"] .st-obj')).toHaveAttribute('data-c', '4');
  await k(page, 'size-1').click();
  await expect(k(page, 'size-1')).toHaveAttribute('aria-pressed', 'true');
  await k(page, 'qty-more').click();
  await k(page, 'qty-more').click();
  await expect(scene(page, '.st-buy [data-qty]')).toHaveAttribute('data-qty', '3');
  await k(page, 'add').click();
  expect(await cartCount(page)).toBe(3);
  await expect(scene(page, '.st-toast')).toContainText(ar.product.added);
  await expect(k(page, 'cart')).toHaveAttribute('aria-label', fill(ar.cartKey, { n: 3 }));
  // The wishlist.
  await k(page, 'pdp-wish').click();
  await expect(k(page, 'pdp-wish')).toHaveAttribute('aria-pressed', 'true');
  await expect(k(page, 'wish')).toHaveAttribute('aria-label', fill(ar.wish.key, { n: 1 }));
  // Delivery by city.
  const riyadh = await k(page, 'estimate').textContent();
  await k(page, 'city').selectOption('5');
  await expect(k(page, 'estimate')).not.toHaveText(riyadh);
  // The dates follow the identity's calendar: the classic Saudi locale writes them in Hijri.
  const gregorian = await k(page, 'estimate').textContent();
  await page.evaluate(() =>
    window.Hawiya.state.change((c) => {
      c.selections.locale = { template: 'locale-sa-classic' };
    })
  );
  await expect(k(page, 'estimate')).not.toHaveText(gregorian);
  await expect(k(page, 'estimate')).toHaveText(/[٠-٩]/);
  await page.evaluate(() =>
    window.Hawiya.state.change((c) => {
      c.selections.locale = { template: 'locale-sa-modern' };
    })
  );
  await expect(k(page, 'estimate')).toHaveText(gregorian);
  // The gallery's thumbnails.
  await k(page, 'thumb-2').click();
  await expect(k(page, 'thumb-2')).toHaveAttribute('aria-pressed', 'true');
  await expect(scene(page, '.st-gal-slide[data-on="true"]')).toHaveAttribute('data-i', '2');
  // Tabs (right to left: ArrowLeft is the next one).
  await k(page, 'tab-1').click();
  await expect(scene(page, '.st-specs')).toContainText(ar.items[0][2]);
  await k(page, 'tab-1').focus();
  await page.keyboard.press('ArrowLeft');
  await expect(k(page, 'tab-2')).toBeFocused();
  await expect(k(page, 'tab-2')).toHaveAttribute('aria-selected', 'true');
  const reviews = scene(page, '.st-revlist li');
  await expect(reviews).toHaveCount(ar.product.reviews.sample.length);
  await k(page, 'rv-send').click();
  await expect(scene(page, '#st-rv-name-err')).toHaveText(ar.product.reviews.errName);
  await expect(k(page, 'rv-name')).toBeFocused();
  await k(page, 'rv-name').fill('منى');
  await k(page, 'rv-send').click();
  await expect(scene(page, '#st-rv-stars-err')).toHaveText(ar.product.reviews.errStars);
  await k(page, 'rv-star-4').click();
  await k(page, 'rv-text').fill('دلة جميلة وتحفظ الحرارة جيدًا.');
  await k(page, 'rv-send').click();
  await expect(reviews).toHaveCount(ar.product.reviews.sample.length + 1);
  await expect(reviews.first()).toContainText('دلة جميلة وتحفظ الحرارة جيدًا.');
  await expect(k(page, 'tab-2')).toContainText('215');
  // Bought together: three pieces go into the cart.
  await k(page, 'fbt-add').click();
  expect(await cartCount(page)).toBe(6);
  await k(page, 'fbt-1').uncheck();
  await expect(k(page, 'fbt-add')).toContainText('2');
  // Viewed lately.
  await k(page, 'crumb-cat').click();
  await scene(page, '.st-grid .st-card-name').first().click();
  await expect(scene(page, '[data-rail="recent"] .st-card[data-pid="0"]')).toBeVisible();
  expect(errors).toEqual([]);
});

test('the cart: quantities, the free shipping bar, remove with undo; the cart page takes one promo code and shows the VAT', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  // The chopping board (95 riyals) from the department.
  await k(page, 'home-cat-1').click();
  await k(page, 'grid-6-add').click();
  expect(await cartCount(page)).toBe(1);
  await k(page, 'cart').click();
  const drawer = page.locator('#preview [role="dialog"]');
  await expect(drawer).toHaveAccessibleName(ar.cart.title + ' (1)');
  await expect(k(page, 'cart-close')).toBeFocused();
  const bar = drawer.locator('.st-ship');
  await expect(bar).toContainText(ar.cart.away.split('{money}')[0].trim());
  await riyals(bar, '105');
  const line = drawer.locator('.st-line').first();
  const id = await line.getAttribute('data-line');
  await k(page, `cd-more-${id}`).click();
  await expect(line.locator('[data-price]')).toHaveAttribute('data-price', '190');
  await k(page, `cd-more-${id}`).click();
  await expect(bar).toHaveAttribute('data-free', 'true');
  await expect(bar).toContainText(ar.cart.free);
  // Remove, then undo.
  await k(page, `cd-remove-${id}`).click();
  await expect(drawer.locator('.st-line')).toHaveCount(0);
  await expect(drawer.locator('.st-undo')).toContainText(ar.items[6][0]);
  await expect(k(page, 'cd-undo')).toBeFocused();
  await k(page, 'cd-undo').click();
  await expect(drawer.locator('.st-line')).toHaveCount(1);
  await expect(drawer.locator('[data-qty]')).toHaveAttribute('data-qty', '3');
  // The cart page.
  await k(page, 'cd-view').click();
  expect(await shown(page)).toBe('cart');
  await expect(drawer).toHaveCount(0);
  await k(page, 'promo-in').fill('XYZ');
  await k(page, 'promo-apply').click();
  await expect(scene(page, '#st-promo-err')).toHaveText(ar.cart.promoErr);
  await k(page, 'promo-in').fill('hala10');
  await k(page, 'promo-in').press('Enter');
  await expect(scene(page, '.st-promo-on')).toContainText('HALA10');
  const box = scene(page, '.st-box');
  await expect(box.locator('[data-row="discount"] dd')).toHaveAttribute('data-amount', '28.5');
  await expect(box.locator('[data-row="total"] dd')).toHaveAttribute('data-amount', '256.5');
  await expect(box.locator('[data-row="shipping"] dd')).toHaveText(ar.cart.shipFree);
  // VAT is included: 15/115 of the total.
  await expect(box.locator('.st-vat')).toHaveAttribute(
    'data-vat',
    String(Math.round(((256.5 * 15) / 115) * 100) / 100)
  );
  await expect(box.locator('.st-vat')).toContainText(fill(ar.cart.vat, { n: 15 }));
  // Under the threshold, shipping is paid.
  const pl = scene(page, '.st-cartlines .st-line').first();
  const pid = await pl.getAttribute('data-line');
  await k(page, `cp-less-${pid}`).click();
  await k(page, `cp-less-${pid}`).click();
  await riyals(box.locator('[data-row="shipping"] dd'), '25');
  await k(page, 'promo-remove').click();
  await expect(box.locator('[data-row="discount"]')).toHaveCount(0);
  await expect(k(page, 'promo-in')).toBeFocused();
  expect(errors).toEqual([]);
});

for (const [width, lang] of [
  [1440, 'ar'],
  [375, 'en']
]) {
  test(`checkout (${lang}, ${width}): the address is checked, shipping, a card form that checks the format, a review, the order number that tracking finds`, async ({
    page
  }) => {
    const L = T[lang];
    const errors = watchErrors(page);
    const seen = [];
    const note = async (what) => seen.push([what, await fits(page)]);
    await open(page, width, 800);
    if (lang === 'en') await page.locator('[data-preview-lang="en"]').click();
    await k(page, 'best-12-add').click();
    await k(page, 'cart').click();
    await note('cart drawer');
    await k(page, 'cd-checkout').click();
    expect(await shown(page)).toBe('checkout');
    await expect(scene(page, '.st-steps [aria-current="step"]')).toContainText(L.checkout.steps[0]);
    await k(page, 'co-next').click();
    await expect(scene(page, '.st-co-main .st-msg[data-tone="danger"]')).toHaveCount(4);
    await expect(k(page, 'co-name')).toBeFocused();
    await note('address errors');
    await k(page, 'co-name').fill('خالد العتيبي');
    await k(page, 'co-phone').fill('055 123 4567');
    await k(page, 'co-city').selectOption('1');
    await k(page, 'co-district').fill('الروضة');
    await k(page, 'co-street').fill('شارع الأمير سلطان 12');
    await k(page, 'co-code').fill('ABC');
    await k(page, 'co-next').click();
    await expect(scene(page, '#st-co-code-err')).toHaveText(L.checkout.address.errors.code);
    await k(page, 'co-code').fill('JDRA2929');
    await k(page, 'co-next').click();
    await expect(k(page, 'co-title')).toHaveText(L.checkout.ship.title);
    await expect(k(page, 'co-title')).toBeFocused();
    await k(page, 'ship-1').check();
    await expect(scene(page, '.st-co [data-row="shipping"] dd')).toContainText('39');
    await note('shipping');
    await k(page, 'co-next').click();
    await expect(k(page, 'co-title')).toHaveText(L.checkout.pay.title);
    await k(page, 'card-number').fill('4242');
    await k(page, 'co-next').click();
    await expect(scene(page, '#st-card-number-err')).toHaveText(L.checkout.pay.errors.number);
    await expect(k(page, 'card-number')).toBeFocused();
    await note('card errors');
    await k(page, 'card-number').fill('4242424242424242');
    await expect(k(page, 'card-number')).toHaveValue('4242 4242 4242 4242');
    await k(page, 'card-name').fill('KHALID ALOTAIBI');
    await k(page, 'card-exp').fill('0120');
    await k(page, 'card-cvc').fill('123');
    await k(page, 'co-next').click();
    await expect(scene(page, '#st-card-exp-err')).toHaveText(L.checkout.pay.errors.exp);
    await k(page, 'card-exp').fill('1230');
    await expect(k(page, 'card-exp')).toHaveValue('12/30');
    await k(page, 'co-next').click();
    await expect(k(page, 'co-title')).toHaveText(L.checkout.review.title);
    await expect(scene(page, '.st-reviewgrid')).toContainText('4242');
    await expect(scene(page, '.st-reviewgrid .hw-tel')).toHaveText('+966 55 123 4567');
    await note('review');
    // Back to the address with «Edit», then forward again.
    await k(page, 'co-edit-0').click();
    await expect(k(page, 'co-name')).toHaveValue('خالد العتيبي');
    await k(page, 'co-next').click();
    await k(page, 'co-next').click();
    await k(page, 'co-next').click();
    await k(page, 'co-next').click();
    await expect(scene(page, '.st-sending')).toContainText(L.checkout.placing);
    await expect(h1(page)).toHaveText(fill(L.done.title, { name: 'خالد' }));
    await expect(scene(page, '[data-order]')).toHaveAttribute('data-order', '48213');
    expect(await cartCount(page)).toBe(0);
    await note('done');
    // Tracking finds the order.
    await k(page, 'done-track').click();
    expect(await shown(page)).toBe('track');
    await expect(scene(page, '.st-status')).toHaveAttribute('data-step', '1');
    await expect(scene(page, '.st-timeline [aria-current="step"]')).toContainText(L.track.steps[1]);
    await k(page, 'track-q').fill('123');
    await k(page, 'track-go').click();
    await expect(scene(page, '#st-track-err')).toHaveText(L.track.errFormat);
    await k(page, 'track-q').fill('99999');
    await k(page, 'track-q').press('Enter');
    await expect(scene(page, '#st-track-err')).toHaveText(L.track.errNone);
    await k(page, 'track-try').click();
    await k(page, 'track-go').click();
    await expect(scene(page, '.st-status')).toHaveAttribute('data-step', '2');
    await note('track');
    expect(seen.filter((s) => s[1] > 0)).toEqual([]);
    expect(errors).toEqual([]);
  });
}

test('the wishlist counts and lists; sign in by mobile number and a code, then the account menu', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'best-4-wish').click();
  await k(page, 'best-12-wish').click();
  await expect(k(page, 'best-4-wish')).toHaveAttribute('aria-pressed', 'true');
  await expect(k(page, 'wish')).toHaveAttribute('aria-label', fill(ar.wish.key, { n: 2 }));
  await k(page, 'best-4-wish').click();
  await expect(k(page, 'wish')).toHaveAttribute('aria-label', fill(ar.wish.key, { n: 1 }));
  await k(page, 'wish').click();
  expect(await shown(page)).toBe('wishlist');
  await expect(scene(page, '.st-grid .st-card')).toHaveCount(1);
  await k(page, 'wish-all').click();
  expect(await cartCount(page)).toBe(1);
  await k(page, 'wl-12-wish').click();
  await expect(scene(page, '.st-empty')).toContainText(ar.wishlist.empty);
  // Sign in.
  await k(page, 'acct').click();
  const dialog = page.locator('#preview [role="dialog"]');
  await expect(dialog).toHaveAccessibleName(ar.signin.title);
  await expect(k(page, 'si-phone')).toBeFocused();
  await k(page, 'si-send').click();
  await expect(scene(page, '#st-si-phone-err')).toHaveText(ar.signin.phoneErr);
  await k(page, 'si-phone').fill('٠٥٥١٢٣٤٥٦٧');
  await k(page, 'si-send').click();
  await expect(k(page, 'si-code')).toBeFocused();
  await expect(dialog.locator('.hw-tel')).toHaveText('+966 55 123 4567');
  await k(page, 'si-code').fill('12');
  await k(page, 'si-verify').click();
  await expect(scene(page, '#st-si-code-err')).toHaveText(ar.signin.codeErr);
  await k(page, 'si-code').fill('1234');
  await k(page, 'si-code').press('Enter');
  await expect(dialog).toHaveCount(0);
  await expect(k(page, 'acct')).toHaveAttribute('aria-label', ar.account.mine);
  await expect(k(page, 'acct')).toBeFocused();
  await k(page, 'acct').click();
  await expect(k(page, 'acct')).toHaveAttribute('aria-expanded', 'true');
  await expect(k(page, 'acct-orders')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(k(page, 'acct-out')).toHaveCount(0);
  await k(page, 'acct').click();
  await k(page, 'acct-out').click();
  await expect(k(page, 'acct')).toHaveAttribute('aria-label', ar.account.signIn);
  // Esc closes the dialog and gives the focus back.
  await k(page, 'acct').click();
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(k(page, 'acct')).toBeFocused();
  expect(errors).toEqual([]);
});

test('home: the slider and the countdown change in place; the newsletter reveals the code', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  const slides = scene(page, '.st-slide');
  await slides.nth(0).evaluate((n) => (n.dataset.mark = 'same'));
  await k(page, 'hero-next').click();
  await expect(slides.nth(1)).toHaveAttribute('data-on', 'true');
  await expect(slides.nth(0)).toHaveAttribute('data-on', 'false');
  await expect(k(page, 'dot-1')).toHaveAttribute('aria-current', 'true');
  await k(page, 'dot-2').click();
  await expect(slides.nth(2)).toHaveAttribute('data-on', 'true');
  await k(page, 'hero-prev').click();
  await expect(slides.nth(1)).toHaveAttribute('data-on', 'true');
  await expect(slides.nth(0)).toHaveAttribute('data-mark', 'same');
  // The slide's key opens its department.
  const seconds = scene(page, '.st-clock [data-unit="2"]');
  await seconds.evaluate((n) => (n.dataset.mark = 'same'));
  const before = await seconds.textContent();
  await expect.poll(() => seconds.textContent(), { timeout: 4000 }).not.toBe(before);
  await expect(seconds).toHaveAttribute('data-mark', 'same');
  await expect(scene(page, '.st-clock [data-unit="0"]')).toHaveText('05');
  // The newsletter.
  await k(page, 'news-email').fill('x@');
  await k(page, 'news-send').click();
  await expect(scene(page, '#st-news-msg')).toHaveText(ar.home.news.err);
  await k(page, 'news-email').fill('noura@example.com');
  await k(page, 'news-email').press('Enter');
  await expect(scene(page, '.st-code bdi')).toHaveText('HALA10');
  await expect(k(page, 'news-copy')).toBeFocused();
  await k(page, 'slide-1').click();
  await expect(h1(page)).toHaveText(ar.cats[0][0]);
  expect(errors).toEqual([]);
});

test('without reduced motion the slides turn by themselves and wait under the pointer', async ({ page }) => {
  test.setTimeout(45000);
  const errors = watchErrors(page);
  await open(page, 1440, 900, 'no-preference');
  const on = () => scene(page, '.st-slide[data-on="true"]').evaluate((n) => [...n.parentNode.children].indexOf(n));
  expect(await on()).toBe(0);
  await scene(page, '.st-hero').hover();
  await page.waitForTimeout(6500);
  expect(await on()).toBe(0);
  await page.mouse.move(5, 5);
  await expect.poll(on, { timeout: 8000 }).toBe(1);
  expect(errors).toEqual([]);
});

test('both languages and currencies: English text, prices in another currency, the store’s language select', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'lang').selectOption('en');
  await expect(page.locator('[data-preview-lang="en"]')).toHaveAttribute('aria-checked', 'true');
  await expect(k(page, 'nav-shop')).toContainText(en.nav.shop);
  await expect(scene(page, '.st-slide[data-on="true"] h2')).toHaveText(en.home.slides[0][1]);
  const price = scene(page, '[data-k="best-0-name"]').locator('xpath=..').locator('.st-price > b');
  await riyals(price, '289');
  // English: the unit stands first (on the left), as in Arabic.
  await expect(price.locator('.hw-money')).toHaveAttribute('dir', 'ltr');
  await expect(price.locator('svg.hw-riyal')).toHaveAttribute('aria-label', 'Saudi riyal');
  await k(page, 'currency').selectOption('2');
  await expect(price).toHaveText('USD 77.08');
  await expect(price.locator('.hw-money')).toHaveCount(0);
  await k(page, 'currency').selectOption('0');
  await k(page, 'lang').selectOption('ar');
  await expect(page.locator('[data-preview-lang="ar"]')).toHaveAttribute('aria-checked', 'true');
  await riyals(price, '289');
  await expect(price.locator('.hw-money')).toHaveAttribute('dir', 'rtl');
  // The classic Saudi locale: Eastern Arabic digits and «ر.س».
  await page.evaluate(() =>
    window.Hawiya.state.change((c) => {
      c.selections.locale = { template: 'locale-sa-classic' };
    })
  );
  await expect(price.locator('.hw-money')).toHaveText('٢٨٩ ر.س');
  await page.evaluate(() =>
    window.Hawiya.state.change((c) => {
      c.selections.locale = { template: 'locale-sa-modern' };
    })
  );
  await riyals(price, '289');
  // What the user did stays through a new identity.
  await k(page, 'best-0-wish').click();
  await page.locator('[data-identity="warm-friendly"]').click();
  const radius = await mediumRadius(page);
  await radius.fill('20');
  await expect(k(page, 'best-0-wish')).toHaveAttribute('aria-pressed', 'true');
  expect(errors).toEqual([]);
});

test('a phone: the drawer, the filter drawer, the gallery pager, the search, the dialogs; the states fit, in both languages', async ({
  page
}) => {
  test.setTimeout(90000);
  const errors = watchErrors(page);
  await open(page, 375, 800);
  const seen = [];
  const note = async (lang, what) => seen.push([lang, what, await fits(page)]);
  for (const lang of ['ar', 'en']) {
    const L = T[lang];
    await page.locator(`[data-preview-lang="${lang}"]`).click();
    await expect(k(page, 'nav-shop')).toBeHidden();
    await note(lang, 'home');
    await k(page, 'menu').click();
    await expect(k(page, 'drawer-cat-0')).toBeFocused();
    await note(lang, 'drawer');
    await k(page, 'drawer-cat-4').click();
    await expect(h1(page)).toHaveText(L.cats[4][0]);
    await note(lang, 'department');
    await k(page, 'filters-open').click();
    await expect(k(page, 'fd-dep-all')).toBeFocused();
    await k(page, 'fd-c-1').check();
    await expect(k(page, 'fd-show')).toContainText(String(await total(page)));
    await note(lang, 'filter drawer');
    await k(page, 'fd-show').click();
    await expect(scene(page, '.st-chip')).toHaveCount(1);
    await note(lang, 'chips');
    await scene(page, '.st-grid .st-card-name').first().click();
    expect(await shown(page)).toBe('product');
    await expect(k(page, 'gdot-0')).toBeVisible();
    await expect(k(page, 'thumb-0')).toBeHidden();
    await k(page, 'gdot-2').click();
    await expect(k(page, 'gdot-2')).toHaveAttribute('aria-current', 'true');
    await note(lang, 'product');
    await k(page, 'tab-2').click();
    await note(lang, 'reviews');
    await k(page, 'search-q').click();
    await page.keyboard.type(lang === 'ar' ? 'صينية' : 'tray');
    await expect(k(page, 'sugg-p-3')).toBeVisible();
    await note(lang, 'search');
    await k(page, 'sugg-p-3').click();
    await k(page, 'add').click();
    await expect(scene(page, '#st-size-err')).toBeVisible();
    await k(page, 'size-0').click();
    await k(page, 'add').click();
    await k(page, 'cart').click();
    await note(lang, 'cart drawer');
    await k(page, 'cd-view').click();
    await k(page, 'promo-in').fill('NOPE');
    await k(page, 'promo-apply').click();
    await note(lang, 'cart page');
    await k(page, 'acct').click();
    await k(page, 'si-send').click();
    await note(lang, 'sign in');
    await page.keyboard.press('Escape');
    await k(page, 'wish').click();
    await note(lang, 'wishlist');
    await k(page, 'foot-track').click();
    await k(page, 'track-try').click();
    await k(page, 'track-go').click();
    await note(lang, 'track');
    await page.evaluate(() => window.Hawiya.preview.reset('store'));
  }
  expect(seen.filter((s) => s[2] > 0)).toEqual([]);
  expect(errors).toEqual([]);
});

/* ---------- the store and payment (add-ons batch 5, part C): the identity's commerce parts ---------- */

// The identity's store and payment: a template and adjustments, chosen the way the panel does.
const commerce = (page, template, overrides) =>
  page.evaluate(
    ([t, o]) =>
      window.Hawiya.state.change(
        (c) => {
          c.selections.commerce = o ? { template: t, overrides: o } : { template: t };
        },
        ['commerce']
      ),
    [template, overrides || null]
  );
// One piece in the cart and the checkout open.
async function toCheckout(page) {
  await k(page, 'brand').click();
  await k(page, 'best-12-add').click();
  await k(page, 'foot-cart').click();
  await k(page, 'cart-checkout').click();
  expect(await shown(page)).toBe('checkout');
}
async function address(page) {
  await k(page, 'co-name').fill('خالد العتيبي');
  await k(page, 'co-phone').fill('0551234567');
  await k(page, 'co-district').fill('الروضة');
  await k(page, 'co-street').fill('شارع الأمير سلطان 12');
}
async function card(page) {
  await k(page, 'card-number').fill('4242424242424242');
  await k(page, 'card-name').fill('KHALID ALOTAIBI');
  await k(page, 'card-exp').fill('1230');
  await k(page, 'card-cvc').fill('123');
}

test('the product cards and the rating follow the identity: classic, minimal, overlay, a list; stars or a number', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  const cards = scene(page, '.st-card');
  await expect(cards.first()).toHaveAttribute('data-card', 'classic');
  await expect(cards.first().locator('.hw-rating')).toHaveAttribute('data-rating', 'stars');
  await expect(cards.first().locator('.hw-rating')).toHaveAttribute('aria-label', /^التقييم .+ من .+ في .+ تقييم$/);
  for (const v of ['minimal', 'overlay', 'list']) {
    await commerce(page, 'commerce-classic', { 'product-card': v });
    await expect(cards.first()).toHaveAttribute('data-card', v);
    expect(await fits(page), v).toBe(0);
  }
  // A list card shows a department as a list until the visitor picks a view.
  await k(page, 'nav-sale').click();
  await expect(scene(page, '.st-grid')).toHaveAttribute('data-view', 'list');
  await k(page, 'view-grid').click();
  await expect(scene(page, '.st-grid')).toHaveAttribute('data-view', 'grid');
  // Minimal: the add key shows under the pointer and the focus.
  await commerce(page, 'commerce-minimal');
  const quick = cards.first().locator('.st-quick');
  await expect(quick).toHaveCSS('opacity', '0');
  await quick.focus();
  await expect(quick).toHaveCSS('opacity', '1');
  await expect(cards.first().locator('.hw-rating')).toBeHidden();
  // The number style: ★ 4.6 (128).
  await commerce(page, 'commerce-saudi');
  const r = cards.first().locator('.hw-rating');
  await expect(r).toHaveAttribute('data-rating', 'number');
  await expect(r).toContainText('★');
  await expect(r).toContainText(/\(\d+\)/);
  expect(errors).toEqual([]);
});

test('the product page: the pay-later line in riyals with tabby, tamara or both by name, or none', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'nav-shop').click();
  await k(page, 'mega-p-0').click();
  const line = scene(page, '.st-bigprice .hw-install');
  await expect(line).toHaveAttribute('data-install', 'both');
  await expect(line).toContainText(fill(T.ar.product.vat, {}).slice(0, 0) + 'أو قسّمها على');
  await riyals(line, await line.getAttribute('data-each'));
  await expect(line.locator('[data-bnpl]')).toHaveText(['tabby', 'tamara']);
  // The brand names are words, never a drawn logo.
  await expect(line.locator('svg:not(.hw-riyal)')).toHaveCount(0);
  await commerce(page, 'commerce-classic', { installments: 'tamara' });
  await expect(line.locator('[data-bnpl]')).toHaveText(['tamara']);
  await commerce(page, 'commerce-minimal');
  await expect(scene(page, '.st-bigprice .hw-install')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('the cart opens as its own page when the identity says so; the payment badges are the identity’s, in words', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  // The footer lists every way to pay: Visa and Mastercard with their glyphs, the others by name.
  const foot = scene(page, '.st-paycol .hw-pays');
  await expect(foot.locator('[data-pay]')).toHaveCount(6);
  await expect(foot.locator('[data-pay="mada"]')).toHaveText('مدى');
  await expect(foot.locator('[data-pay="applepay"]')).toHaveText('Apple Pay');
  await expect(foot.locator('[data-pay="visa"] svg')).toHaveCount(1);
  await expect(foot.locator('[data-pay="mada"] svg')).toHaveCount(0);
  await commerce(page, 'commerce-minimal');
  await expect(foot.locator('[data-pay]')).toHaveCount(3);
  await k(page, 'best-12-add').click();
  await k(page, 'cart').click();
  expect(await shown(page)).toBe('cart');
  await expect(scene(page, '[data-kind="cart"]')).toHaveCount(0);
  await expect(scene(page, '.st-box .hw-pays [data-pay]')).toHaveCount(3);
  // The toast's «view the cart» goes to the page too.
  await k(page, 'nav-shop').click();
  await k(page, 'mega-p-0').click();
  await k(page, 'size-0').click();
  await k(page, 'add').click();
  await k(page, 'toast-cart').click();
  expect(await shown(page)).toBe('cart');
  expect(errors).toEqual([]);
});

for (const [width, lang] of [
  [1440, 'ar'],
  [375, 'en']
]) {
  test(`checkout on one page (${lang}, ${width}): the address, shipping with dates and the identity's ways to pay, one key; the invoice`, async ({
    page
  }) => {
    const L = T[lang];
    const errors = watchErrors(page);
    const seen = [];
    const note = async (what) => seen.push([what, await fits(page)]);
    await open(page, width, 800);
    if (lang === 'en') await page.locator('[data-preview-lang="en"]').click();
    await commerce(page, 'commerce-saudi', { payments: 'mada,applepay,stcpay,cod' });
    await toCheckout(page);
    await expect(scene(page, '.st-co')).toHaveAttribute('data-checkout', 'one-page');
    await expect(scene(page, '.st-steps')).toBeHidden();
    await expect(scene(page, '[data-co-part]')).toHaveCount(3);
    await expect(k(page, 'co-back')).toHaveCount(0);
    await expect(k(page, 'co-next')).toHaveText(L.checkout.place);
    // Each shipping method with its price and the day it arrives.
    await expect(scene(page, '[data-co-part="1"] .st-radio')).toHaveCount(3);
    await expect(scene(page, '[data-co-part="1"] .st-radio').first()).toContainText(
      L.checkout.arrives.split('{date}')[0].trim()
    );
    // The ways to pay: the card (mada), a wallet named Apple Pay or STC Pay, cash on delivery and instalments with
    // tabby or tamara; the accepted badges under them.
    const ways = scene(page, '[data-co-part="2"] .st-radio');
    await expect(ways).toHaveCount(4);
    await expect(ways.nth(1)).toContainText('Apple Pay');
    await expect(ways.nth(1)).toContainText('STC Pay');
    await expect(ways.nth(3)).toContainText('tabby');
    await expect(scene(page, '.st-accepts [data-pay]')).toHaveCount(4);
    await note('one page');
    // One key: the address is checked first, then the card's format.
    await k(page, 'co-next').click();
    await expect(k(page, 'co-name')).toBeFocused();
    await expect(scene(page, '[data-co-part="0"] .st-msg[data-tone="danger"]')).toHaveCount(4);
    await address(page);
    await k(page, 'co-next').click();
    await expect(k(page, 'card-number')).toBeFocused();
    await note('errors');
    await card(page);
    await k(page, 'co-next').click();
    await expect(h1(page)).toHaveText(fill(L.done.title, { name: 'خالد' }));
    // The invoice: the look of a simplified tax invoice with the VAT number, the VAT and a decorative QR mark.
    await k(page, 'done-invoice').click();
    await expect(k(page, 'done-invoice')).toHaveAttribute('aria-expanded', 'true');
    const inv = scene(page, '#st-invoice');
    await expect(inv).toHaveAttribute('data-invoice', 'vat');
    await expect(inv.locator('h3')).toHaveText(lang === 'ar' ? 'فاتورة ضريبية مبسطة' : 'Simplified tax invoice');
    await expect(inv.locator('[data-row="vat-number"] dd')).toHaveText('310123456700003');
    const tot = Number(await inv.getAttribute('data-total'));
    const vat = Number(await inv.getAttribute('data-vat'));
    expect(vat).toBeCloseTo((tot * 15) / 115, 2);
    expect(tot).toBe(Number(await scene(page, '.st-receipt [data-amount]').getAttribute('data-amount')));
    await expect(inv.locator('.hw-qr figcaption')).toHaveText(
      lang === 'ar' ? 'رمز QR (شكل توضيحي، لا يُمسح)' : 'QR code (an illustration; it does not scan)'
    );
    await expect(inv.locator('.hw-invoice-note')).toContainText(lang === 'ar' ? 'هيئة الزكاة' : 'ZATCA');
    await note('invoice');
    expect(seen.filter((s) => s[1] > 0)).toEqual([]);
    expect(errors).toEqual([]);
  });
}

test('steps and the simple invoice; a way to pay the identity drops falls back; no card when only cash is listed', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await commerce(page, 'commerce-minimal', { checkout: 'steps' });
  await toCheckout(page);
  await expect(scene(page, '.st-co')).toHaveAttribute('data-checkout', 'steps');
  await address(page);
  await k(page, 'co-next').click();
  await k(page, 'co-next').click();
  // Only the card (mada, Visa, Mastercard): no wallet, no cash, no instalments.
  await expect(scene(page, '.st-co-main .st-radio')).toHaveCount(1);
  await card(page);
  await k(page, 'co-next').click();
  await k(page, 'co-next').click();
  await k(page, 'done-invoice').click();
  const inv = scene(page, '#st-invoice');
  await expect(inv).toHaveAttribute('data-invoice', 'simple');
  await expect(inv.locator('[data-row="vat-number"]')).toHaveCount(0);
  await expect(inv.locator('.hw-qr')).toHaveCount(0);
  await k(page, 'done-invoice').click();
  await expect(scene(page, '#st-invoice')).toHaveCount(0);
  // Cash on delivery only: the way to pay is cash, and its fee shows in the summary.
  await commerce(page, 'commerce-classic', { payments: 'cod', installments: 'none' });
  await toCheckout(page);
  await address(page);
  await k(page, 'co-next').click();
  await k(page, 'co-next').click();
  await expect(scene(page, '.st-co-main .st-radio')).toHaveCount(1);
  await expect(k(page, 'pay-1')).toBeChecked();
  await expect(scene(page, '.st-co [data-row="cod"]')).toHaveCount(1);
  expect(errors).toEqual([]);
});
