// The product launch example works like a real pre-order page (owner's request, 2026-11-30: five examples per
// project type, landing pages «with animation and the things they usually have»; picker/scenes/launch.js): the
// colour picker recolours every drawing of the product, the case turns by drag, arrow keys and dots, the comparison
// switch highlights what changed, the specs open and close, quantity and add-ons update the total, the cart drawer
// changes quantities, removes with undo and checks out to an order number, the sold-out colour asks for an email and
// checks it, the film plays in a dialog, the countdown ticks in place, the header links scroll to their sections
// and fold into a drawer on a phone. What the user did stays through a new identity and the preview's language; the
// opened states fit a phone; without reduced motion the parts come in as they scroll and the numbers count up.
'use strict';
const { test, expect } = require('./stage-test.js');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { pathToFileURL } = require('url');

const PAGE = pathToFileURL(path.join(__dirname, '../../picker/index.html')).href;
const context = { self: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../../picker/scenes/launch.js'), 'utf8'), context);
const T = context.self.Hawiya.scenes.launch.text;
const ar = T.ar;
const en = T.en;
const PRICE = ar.price.now;
const EXTRAS = ar.order.extras.map((x) => x[1]);
const DIFFERS = ar.compare.rows.filter((r) => JSON.stringify(r[1]) !== JSON.stringify(r[2])).length;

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
  await page.locator('#project-type').selectOption('landing');
  await page.locator('[data-preview-scene="launch"]').click();
  await expect(page.locator('#preview .lc-launch')).toBeVisible();
}
const k = (page, key) => page.locator(`#preview [data-k="${key}"]`);
const scene = (page, css) => page.locator(`#preview .scene ${css}`);
const inScene = (page, fn) =>
  page.locator('#preview').evaluate((host, f) => new Function('root', f)(host.shadowRoot), fn);
const total = (page) => scene(page, '[data-total]:not([data-total="true"])').getAttribute('data-total');
// Nothing of the example (dialogs and drawers included) stands out of its box, nor makes anything scroll sideways.
const fits = (page) =>
  page.evaluate(() => {
    const wrap = document.getElementById('preview').shadowRoot.querySelector('.scene');
    const box = wrap.getBoundingClientRect();
    let outside = 0;
    wrap.querySelectorAll('*').forEach((n) => {
      const r = n.getBoundingClientRect();
      if (r.width) outside = Math.max(outside, box.left - r.left, r.right - box.right);
    });
    const d = document.documentElement;
    return Math.round(Math.max(outside, wrap.scrollWidth - wrap.clientWidth, d.scrollWidth - d.clientWidth));
  });

test('the first view: the headline, the price and a countdown that ticks in place, not by a new drawing', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await expect(scene(page, '.lc-title')).toHaveText(ar.title);
  await expect(scene(page, '.lc-hero-buy .lc-price > strong .hw-money-n')).toHaveText(String(PRICE));
  // The price is in the identity's currency: the riyal sign stands with it, the old price and the saving too.
  await expect(scene(page, '.lc-hero-buy .lc-price svg.hw-riyal')).toHaveCount(3);
  await expect(k(page, 'cart')).toHaveAttribute('aria-label', ar.cartKey.replace('{n}', '0'));
  const seconds = scene(page, '.lc-count [data-unit="3"]');
  await seconds.evaluate((n) => (n.dataset.mark = 'same'));
  const before = await seconds.textContent();
  await expect.poll(() => seconds.textContent(), { timeout: 4000 }).not.toBe(before);
  await expect(seconds).toHaveAttribute('data-mark', 'same');
  await expect(scene(page, '.lc-count [data-unit="0"]')).toHaveText('2');
  expect(errors).toEqual([]);
});

test('the colour picker recolours every drawing of the product; the three pickers agree', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  const drawings = scene(page, '[data-follow]');
  expect(await drawings.count()).toBeGreaterThanOrEqual(4);
  const tones = () => drawings.evaluateAll((list) => list.map((n) => n.getAttribute('data-tone')));
  expect(new Set(await tones())).toEqual(new Set(['0']));
  await k(page, 'colour-1').click();
  await expect.poll(async () => [...new Set(await tones())]).toEqual(['1']);
  for (const key of ['colour-1', 'hero-colour-1', 'order-colour-1'])
    await expect(k(page, key)).toHaveAttribute('aria-pressed', 'true');
  await expect(k(page, 'colour-0')).toHaveAttribute('aria-pressed', 'false');
  // The drawing has the colour of its swatch, and the names say it.
  const colours = await inScene(
    page,
    'return [getComputedStyle(root.querySelector(\'.lc-prod[data-size="hero"]\')).color, getComputedStyle(root.querySelector(\'[data-k="colour-1"] .lc-dot\')).color];'
  );
  expect(colours[0]).toBe(colours[1]);
  await expect(scene(page, '.lc-hero-art .lc-picked')).toContainText(ar.colours[1][0]);
  await k(page, 'hero-colour-2').click();
  await expect.poll(async () => [...new Set(await tones())]).toEqual(['2']);
  await expect(k(page, 'order-colour-2')).toHaveAttribute('aria-pressed', 'true');
  expect(errors).toEqual([]);
});

test('drag and the arrow keys turn the case between its angles; the dots too', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  const turn = k(page, 'turn');
  const turnOf = () => turn.locator('.lc-obj').evaluate((n) => n.style.transform);
  await expect(turn).toHaveAttribute('aria-valuenow', '1');
  await expect(turn).toHaveAttribute('aria-valuetext', ar.design.views[1]);
  await turn.press('ArrowRight');
  await expect(turn).toHaveAttribute('aria-valuenow', '2');
  expect(await turnOf()).toContain('rotateY(0deg)');
  await expect(k(page, 'angle-2')).toHaveAttribute('aria-pressed', 'true');
  await turn.press('End');
  await expect(turn).toHaveAttribute('aria-valuenow', '4');
  await turn.press('ArrowRight'); // the last angle stays
  await expect(turn).toHaveAttribute('aria-valuenow', '4');
  await turn.press('Home');
  await expect(turn).toHaveAttribute('aria-valuenow', '0');
  expect(await turnOf()).toContain('rotateY(-58deg)');
  // A drag to the side turns it on, one angle every 40 pixels; back the other way turns it back.
  await turn.scrollIntoViewIfNeeded();
  const box = await turn.boundingBox();
  const y = box.y + box.height / 2;
  await page.mouse.move(box.x + box.width / 2, y);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 + 90, y, { steps: 6 });
  await page.mouse.up();
  await expect(turn).toHaveAttribute('aria-valuenow', '2');
  await page.mouse.move(box.x + box.width / 2, y);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 - 45, y, { steps: 4 });
  await page.mouse.up();
  await expect(turn).toHaveAttribute('aria-valuenow', '1');
  await k(page, 'angle-3').click();
  await expect(turn).toHaveAttribute('aria-valuenow', '3');
  expect(await turnOf()).toContain('rotateY(30deg)');
  // The angle stays through a drawing that something else asks for.
  await k(page, 'quote-next').click();
  await expect(turn).toHaveAttribute('aria-valuenow', '3');
  expect(errors).toEqual([]);
});

test('the comparison switch highlights what changed; the specs open and close, all at once too', async ({ page }) => {
  await open(page);
  const lit = scene(page, '.lc-table tr[data-hl="true"]');
  await expect(k(page, 'diff')).toHaveAttribute('aria-checked', 'false');
  await expect(lit).toHaveCount(0);
  await k(page, 'diff').click();
  await expect(k(page, 'diff')).toHaveAttribute('aria-checked', 'true');
  await expect(lit).toHaveCount(DIFFERS);
  await expect(scene(page, '.lc-table .lc-tag')).toHaveCount(DIFFERS);
  await expect(lit.first()).toContainText(ar.compare.rows[0][0]);
  await k(page, 'diff').click();
  await expect(lit).toHaveCount(0);

  await expect(k(page, 'spec-0')).toHaveAttribute('aria-expanded', 'true');
  await expect(scene(page, '#lc-spec-1')).toBeHidden();
  await k(page, 'spec-1').click();
  await expect(k(page, 'spec-1')).toHaveAttribute('aria-expanded', 'true');
  await expect(scene(page, '#lc-spec-1')).toBeVisible();
  await expect(scene(page, '#lc-spec-1')).toContainText(ar.specs.groups[1][1][0][0]);
  await k(page, 'specs-all').click();
  for (let i = 0; i < 4; i++) await expect(k(page, `spec-${i}`)).toHaveAttribute('aria-expanded', 'true');
  await expect(k(page, 'specs-all')).toHaveText(ar.specs.none);
  await k(page, 'specs-all').click();
  for (let i = 0; i < 4; i++) await expect(scene(page, `#lc-spec-${i}`)).toBeHidden();
  // The questions and the quotes.
  await k(page, 'faq-1').click();
  await expect(scene(page, '#lc-faq-1')).toHaveText(ar.faq[1][1]);
  const quote = scene(page, '.lc-quote blockquote');
  await expect(quote).toHaveText(ar.press.quotes[0][0]);
  await k(page, 'quote-prev').click(); // wraps
  await expect(quote).toHaveText(ar.press.quotes[2][0]);
  await k(page, 'quote-1').click();
  await expect(quote).toHaveText(ar.press.quotes[1][0]);
  // The delivery estimate follows the city.
  await k(page, 'city').selectOption('5');
  await expect(scene(page, '.lc-eta')).toHaveAttribute('data-eta', '3-5');
  await expect(scene(page, '.lc-eta strong')).toContainText(String(ar.ship.day + 5));
});

test('the quantity and the add-ons update the total; the warranty link adds Care+', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  await expect.poll(() => total(page)).toBe(String(PRICE));
  await expect(k(page, 'qty-less')).toBeDisabled();
  await k(page, 'qty-more').click();
  await k(page, 'qty-more').click();
  await expect(scene(page, '.lc-order-panel [data-qty]')).toHaveAttribute('data-qty', '3');
  await expect.poll(() => total(page)).toBe(String(PRICE * 3));
  await k(page, 'addon-0').click();
  await expect(k(page, 'addon-0')).toBeChecked();
  await expect.poll(() => total(page)).toBe(String((PRICE + EXTRAS[0]) * 3));
  await k(page, 'addon-1').click();
  await expect.poll(() => total(page)).toBe(String((PRICE + EXTRAS[0] + EXTRAS[1]) * 3));
  await k(page, 'qty-less').click();
  await expect.poll(() => total(page)).toBe(String((PRICE + EXTRAS[0] + EXTRAS[1]) * 2));
  await k(page, 'addon-1').click();
  await expect(k(page, 'addon-1')).not.toBeChecked();
  for (let i = 0; i < 3; i++) await k(page, 'qty-more').click();
  await expect(scene(page, '.lc-order-panel [data-qty]')).toHaveAttribute('data-qty', '5');
  await expect(k(page, 'qty-more')).toBeDisabled();
  await k(page, 'care').click();
  await expect(k(page, 'addon-1')).toBeChecked();
  await expect(scene(page, '.lc-toast')).toHaveText(ar.warranty.added);
  expect(errors).toEqual([]);
});

test('«Add to cart» opens the cart: quantities change, a removed line comes back with Undo, checkout gives an order number', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  const cart = scene(page, '.lc-cart');
  const sum = () => cart.locator('[data-sum]').getAttribute('data-sum');
  await k(page, 'qty-more').click();
  await k(page, 'addon-0').click();
  await k(page, 'add').click();
  await expect(cart).toHaveAccessibleName(ar.cart.title);
  await expect(k(page, 'cart-close')).toBeFocused();
  await expect(cart.locator('.lc-line')).toHaveCount(1);
  await expect(cart.locator('[data-qty]')).toHaveAttribute('data-qty', '2');
  expect(await sum()).toBe(String((PRICE + EXTRAS[0]) * 2));
  await expect(k(page, 'cart')).toHaveAttribute('aria-label', ar.cartKey.replace('{n}', '2'));
  await k(page, 'cq-more-1').click();
  await expect(cart.locator('[data-qty]')).toHaveAttribute('data-qty', '3');
  expect(await sum()).toBe(String((PRICE + EXTRAS[0]) * 3));
  await k(page, 'cq-less-1').click();
  await expect(cart.locator('[data-qty]')).toHaveAttribute('data-qty', '2');
  // Remove, then Undo.
  await k(page, 'remove-1').click();
  await expect(cart.locator('.lc-line')).toHaveCount(0);
  await expect(cart.locator('.lc-undo')).toContainText(ar.product);
  await expect(cart.locator('.lc-empty')).toContainText(ar.cart.empty);
  await expect(k(page, 'undo')).toBeFocused();
  await k(page, 'undo').click();
  await expect(cart.locator('.lc-line')).toHaveCount(1);
  await expect(k(page, 'remove-1')).toBeFocused();
  expect(await sum()).toBe(String((PRICE + EXTRAS[0]) * 2));
  // Esc closes the cart, and the focus goes back to the key that opened it.
  await page.keyboard.press('Escape');
  await expect(cart).toHaveCount(0);
  await expect(k(page, 'add')).toBeFocused();
  // Another colour is another line; the same choice again adds to its line.
  await k(page, 'order-colour-2').click();
  await k(page, 'addon-0').click();
  await k(page, 'add').click();
  await expect(cart.locator('.lc-line')).toHaveCount(2);
  await page.keyboard.press('Escape');
  await k(page, 'add').click();
  await expect(cart.locator('.lc-line')).toHaveCount(2);
  await expect(cart.locator('.lc-line[data-line="2"] [data-qty]')).toHaveAttribute('data-qty', '4');
  await page.keyboard.press('Escape');
  // The header's key opens it too; the checkout confirms with an order number and empties the cart.
  await k(page, 'cart').click();
  await expect(k(page, 'cart-close')).toBeFocused();
  await k(page, 'checkout').click();
  await expect(cart).toContainText(ar.cart.paying);
  const done = scene(page, '.sc-layer [role="dialog"]');
  await expect(done).toHaveAccessibleName(ar.done.title);
  await expect(done.locator('[data-order]')).toHaveAttribute('data-order', '48213');
  await expect(done.locator('[data-amount]')).toHaveAttribute(
    'data-amount',
    String((PRICE + EXTRAS[0]) * 2 + PRICE * 4)
  );
  await expect(k(page, 'done-close')).toBeFocused();
  await k(page, 'done-ok').click();
  await expect(done).toHaveCount(0);
  await expect(k(page, 'cart')).toBeFocused();
  await expect(k(page, 'cart')).toHaveAttribute('aria-label', ar.cartKey.replace('{n}', '0'));
  await expect(scene(page, '.lc-n')).toHaveCount(0);
  await k(page, 'cart').click();
  await expect(cart.locator('.lc-empty')).toBeVisible();
  await k(page, 'cart-keep').click();
  await expect(cart).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('the sold-out colour asks for an email instead: it says what is wrong, then that it worked', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'order-colour-3').click();
  await expect(k(page, 'add')).toHaveCount(0);
  await expect(scene(page, '.lc-notify')).toContainText(ar.order.notify.title);
  const msg = scene(page, '#lc-notify-msg');
  await k(page, 'notify-send').click();
  await expect(msg).toHaveText(ar.order.notify.empty);
  await k(page, 'notify-email').fill('sara@');
  await k(page, 'notify-email').press('Enter');
  await expect(msg).toHaveText(ar.order.notify.invalid);
  await expect(k(page, 'notify-email')).toHaveAttribute('aria-invalid', 'true');
  await k(page, 'notify-email').fill('sara@example.com');
  await k(page, 'notify-send').click();
  await expect(msg).toContainText('sara@example.com');
  await expect(msg).toContainText(ar.colours[3][0]);
  await expect(k(page, 'notify-email')).not.toHaveAttribute('aria-invalid', 'true');
  // Another colour brings the cart key back.
  await k(page, 'colour-0').click();
  await expect(k(page, 'add')).toBeVisible();
  expect(errors).toEqual([]);
});

test('«Watch the film» plays in a dialog: play moves the progress, pause stops it, chapters jump, Esc closes', async ({
  page
}) => {
  await open(page);
  await k(page, 'film').click();
  const dialog = scene(page, '.sc-layer [role="dialog"]');
  await expect(dialog).toHaveAccessibleName(ar.video.title);
  await expect(k(page, 'video-big')).toBeFocused();
  const now = () => scene(page, '[role="progressbar"]').getAttribute('aria-valuenow');
  expect(await now()).toBe('0');
  await k(page, 'video-play').click();
  await expect(k(page, 'video-play')).toHaveAttribute('aria-pressed', 'true');
  await expect.poll(async () => Number(await now()), { timeout: 5000 }).toBeGreaterThan(2);
  await k(page, 'video-play').click();
  const stopped = Number(await now());
  await page.waitForTimeout(1000);
  expect(Number(await now())).toBe(stopped);
  await k(page, 'chapter-2').click();
  expect(Number(await now())).toBeGreaterThanOrEqual(66);
  await expect(k(page, 'chapter-2')).toHaveAttribute('aria-current', 'true');
  await expect(dialog.locator('.lc-player > p')).toHaveText(ar.video.chapters[2]);
  await k(page, 'video-mute').click();
  await expect(k(page, 'video-mute')).toHaveAttribute('aria-pressed', 'true');
  await expect(k(page, 'video-mute')).toHaveAttribute('aria-label', ar.video.unmute);
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(k(page, 'film')).toBeFocused();
});

test('the header links scroll the window to their sections and mark the one chosen; Pre-order goes to the order', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  const where = (name) =>
    inScene(
      page,
      `const w = root.host.closest('.stage-window'); const s = root.querySelector('[data-section="${name}"]').getBoundingClientRect(); return { scrolled: w.scrollTop, offset: Math.round(s.top - w.getBoundingClientRect().top) };`
    );
  await k(page, 'nav-2').click();
  await expect(k(page, 'nav-2')).toHaveAttribute('aria-current', 'true');
  const compare = await where('compare');
  expect(compare.scrolled).toBeGreaterThan(300);
  expect(compare.offset).toBeGreaterThanOrEqual(0);
  expect(compare.offset).toBeLessThan(200);
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  await k(page, 'top-order').click();
  const order = await where('order');
  expect(order.scrolled).toBeGreaterThan(compare.scrolled);
  expect(order.offset).toBeLessThan(200);
  await k(page, 'up').click();
  expect((await where('order')).scrolled).toBe(0);
  expect(errors).toEqual([]);
});

test('what the user did stays through a new identity and the English preview, which has no Arabic left', async ({
  page
}) => {
  await open(page);
  await k(page, 'colour-2').click();
  await k(page, 'turn').press('End');
  await k(page, 'diff').click();
  await k(page, 'quote-next').click();
  await k(page, 'city').selectOption('3');
  await k(page, 'add').click();
  await page.keyboard.press('Escape');
  await page.locator('[data-identity="warm-friendly"]').click();
  await page.locator('[data-preview-lang="en"]').click();
  await expect(k(page, 'colour-2')).toHaveAttribute('aria-pressed', 'true');
  await expect(scene(page, '[data-follow]').first()).toHaveAttribute('data-tone', '2');
  await expect(k(page, 'turn')).toHaveAttribute('aria-valuenow', '4');
  await expect(k(page, 'turn')).toHaveAttribute('aria-valuetext', en.design.views[4]);
  await expect(k(page, 'diff')).toHaveAttribute('aria-checked', 'true');
  await expect(scene(page, '.lc-quote blockquote')).toHaveText(en.press.quotes[1][0]);
  await expect(k(page, 'city')).toHaveValue('3');
  await expect(k(page, 'cart')).toHaveAttribute('aria-label', en.cartKey.replace('{n}', '1'));
  await expect(scene(page, '.lc-title')).toHaveText(en.title);
  const name = await page.evaluate(() => window.Hawiya.state.identity().name);
  // (The language key names Arabic in Arabic, as a language key does: its words are left out.)
  const text = (
    await inScene(
      page,
      "const k = root.querySelector('.hw-lang'); const t = root.querySelector('.scene').innerText; return k ? t.split(k.innerText).join('') : t;"
    )
  )
    .split(name)
    .join('');
  expect(text).not.toMatch(/[؀-ۿ]/);
});

test('a phone: the links fold into a drawer; the drawer, the cart, the dialogs and the messages fit, in both languages', async ({
  page
}) => {
  test.setTimeout(90000);
  const errors = watchErrors(page);
  await open(page, 375, 800);
  for (const lang of ['ar', 'en']) {
    await page.locator(`[data-preview-lang="${lang}"]`).click();
    expect([lang, 'page', await fits(page)]).toEqual([lang, 'page', 0]);
    await expect(k(page, 'nav-0')).toBeHidden();
    await k(page, 'menu').click();
    await expect(scene(page, '.hw-drawer')).toBeVisible();
    await expect(k(page, 'drawer-0')).toBeFocused();
    expect([lang, 'drawer', await fits(page)]).toEqual([lang, 'drawer', 0]);
    await k(page, 'drawer-2').click();
    await expect(scene(page, '.hw-drawer')).toHaveCount(0);
    await expect(k(page, 'menu')).toBeFocused();
    await k(page, 'diff').click();
    await k(page, 'specs-all').click();
    await k(page, 'turn').press('Home');
    expect([lang, 'compare and specs', await fits(page)]).toEqual([lang, 'compare and specs', 0]);
    await k(page, 'addon-0').click();
    await k(page, 'add').click();
    await expect(scene(page, '.lc-cart')).toBeVisible();
    expect([lang, 'cart', await fits(page)]).toEqual([lang, 'cart', 0]);
    await k(page, 'remove-1').click();
    expect([lang, 'undo', await fits(page)]).toEqual([lang, 'undo', 0]);
    await k(page, 'undo').click();
    await k(page, 'checkout').click();
    await expect(k(page, 'done-ok')).toBeVisible();
    expect([lang, 'done', await fits(page)]).toEqual([lang, 'done', 0]);
    await page.keyboard.press('Escape');
    await k(page, 'film').click();
    expect([lang, 'film', await fits(page)]).toEqual([lang, 'film', 0]);
    await page.keyboard.press('Escape');
    await k(page, 'order-colour-3').click();
    await k(page, 'notify-email').fill('sara@');
    await k(page, 'notify-send').click();
    await expect(scene(page, '#lc-notify-msg')).toBeVisible();
    expect([lang, 'notify', await fits(page)]).toEqual([lang, 'notify', 0]);
    await page.evaluate(() => window.Hawiya.preview.reset('launch'));
  }
  expect(errors).toEqual([]);
});

test('with motion: parts come in as they scroll, the numbers count up, the side progress follows, colours change softly', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page, 1440, 900, 'no-preference');
  const battery = scene(page, '.lc-feat[data-feature="1"]');
  await expect(battery).toHaveAttribute('data-in', 'false');
  await expect(battery.locator('.lc-big')).toHaveText('0');
  expect(await scene(page, '.lc-prod[data-size="hero"]').evaluate((n) => getComputedStyle(n).transitionDuration)).toBe(
    '0.45s'
  );
  // The side progress's key scrolls to its feature, which comes in and counts up to its number.
  await k(page, 'rail-1').click();
  await expect(battery).toHaveAttribute('data-in', 'true');
  await expect(battery.locator('.lc-big')).toHaveText(String(ar.features.items[1][3]), { timeout: 5000 });
  await expect(k(page, 'rail-1')).toHaveAttribute('aria-current', 'true');
  // Scrolling the window on to the last feature moves the mark there.
  await inScene(
    page,
    "const w = root.host.closest('.stage-window'); const f = root.querySelector('.lc-feat[data-feature=\"3\"]'); w.scrollTop += f.getBoundingClientRect().top - w.getBoundingClientRect().top - 60;"
  );
  await expect(k(page, 'rail-3')).toHaveAttribute('aria-current', 'true', { timeout: 5000 });
  await expect(k(page, 'rail-1')).not.toHaveAttribute('aria-current', 'true');
  // What came in stays in through a new drawing (a new identity).
  await page.locator('[data-identity="warm-friendly"]').click();
  await expect(battery).not.toHaveAttribute('data-in', 'false');
  await expect(battery.locator('.lc-big')).toHaveText(String(ar.features.items[1][3]));
  expect(errors).toEqual([]);
});

// Sets one element's choice as the gallery does (the identity is rebuilt and the example drawn again).
const choose = (page, element, selection) =>
  page.evaluate(([e, s]) => window.Hawiya.state.change((c) => (c.selections[e] = s), [e]), [element, selection]);

test('the first screen takes the identity’s layout; the video poster plays the film; every layout fits a phone', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  for (const t of [
    'hero-split',
    'hero-centered',
    'hero-overlay',
    'hero-product',
    'hero-form',
    'hero-type',
    'hero-video'
  ]) {
    await choose(page, 'hero', { template: t });
    await expect(scene(page, '.lc-hero')).toHaveAttribute('data-layout', t.replace('hero-', ''));
    await expect(scene(page, '.lc-title')).toHaveText(ar.title);
    await expect(scene(page, '.lc-hero-buy .lc-price > strong .hw-money-n')).toHaveText(String(PRICE));
  }
  await k(page, 'hero-play').click();
  await expect(page.locator('#preview [role="dialog"]')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(k(page, 'hero-play')).toBeFocused();
  await page.setViewportSize({ width: 375, height: 800 });
  for (const lang of ['ar', 'en']) {
    await page.locator(`[data-preview-lang="${lang}"]`).click();
    for (const t of ['hero-split', 'hero-overlay', 'hero-product', 'hero-video']) {
      await choose(page, 'hero', { template: t });
      expect([lang, t, await fits(page)]).toEqual([lang, t, 0]);
    }
  }
  expect(errors).toEqual([]);
});

test('with the identity’s before-and-after comparison, a slider the keyboard moves shows both generations', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await expect(scene(page, '.hw-ba')).toHaveCount(0);
  await choose(page, 'sections', { template: 'sections-bold' });
  const slider = k(page, 'compare-slider');
  await expect(slider).toHaveValue('50');
  await expect(scene(page, '.hw-ba-layer[data-side="before"] .hw-ba-label')).toHaveText(ar.compare.models[1]);
  await expect(scene(page, '.hw-ba-layer[data-side="after"] .hw-ba-label')).toHaveText(ar.compare.models[0]);
  // The after picture is cut at the line: in Arabic it shows from the line to the left (the end side).
  const clip = () => inScene(page, 'return root.querySelector(\'.hw-ba-layer[data-side="after"]\').style.clipPath;');
  expect(await clip()).toBe('inset(0px 50% 0px 0px)');
  await slider.focus();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  const moved = Number(await slider.inputValue());
  expect(moved).not.toBe(50);
  expect(await clip()).toBe(`inset(0px ${moved}% 0px 0px)`);
  await page.keyboard.press('Home');
  await expect(slider).toHaveValue('0');
  // It keeps its place when the page is drawn again, and reads in English the other way round.
  await page.locator('[data-preview-lang="en"]').click();
  await expect(k(page, 'compare-slider')).toHaveValue('0');
  expect(await clip()).toBe('inset(0px 0px 0px 0%)');
  await page.setViewportSize({ width: 375, height: 800 });
  expect(await fits(page)).toBe(0);
  expect(errors).toEqual([]);
});
