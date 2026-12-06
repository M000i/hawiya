// The food delivery example is an iPhone app that works (owner's requests, 2026-11-30: «every project type at least
// five examples», «the phone close to an iPhone in shape», «an experience close to 100%»; picker/scenes/delivery.js on
// the device kit, picker/scenes/devices.js): one iPhone with its frame on a wide preview and without it on a phone;
// a search that finds restaurants and dishes as it is typed; categories and a sort that change the list; a
// restaurant pushed and popped with a back key, its sections that scroll and follow; a dish sheet whose size, extras
// and quantity change the total; a cart bar, the cart with quantities, removing with «Undo», a promo code, the tip
// and the payment sheet; placing the order and its steps moving on by themselves (a fake clock), the courier's call
// and chat, the rating sheet at the end; the address sheet with a checked form; another restaurant's dish asking
// first; favourites, orders (reorder, rate), the account (switches, signing out and in). What the user did survives
// a new identity and a language switch, and the open states fit a phone in both languages.
'use strict';
const { test, expect } = require('./stage-test.js');
const path = require('path');
const { pathToFileURL } = require('url');

const PAGE = pathToFileURL(path.join(__dirname, '../../picker/index.html')).href;
const delivery = (() => {
  const ctx = { self: {} };
  require('vm').runInNewContext(
    require('fs').readFileSync(path.join(__dirname, '../../picker/scenes/delivery.js'), 'utf8'),
    ctx
  );
  return ctx.self.Hawiya.scenes.delivery;
})();
const AR = delivery.text.ar;
const EN = delivery.text.en;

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
// Opened like a user: the project type first, then its example (the transitions are quick without motion).
async function open(page, width = 1440, height = 900) {
  await page.setViewportSize({ width, height });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.route('https://fonts.googleapis.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'text/css', body: '' })
  );
  await page.goto(PAGE);
  await page.locator('#project-type').selectOption('mobile-app');
  await page.locator('[data-preview-scene="delivery"]').click();
  await page.locator('[data-preview-lang="ar"]').click();
}
const k = (page, key) => page.locator(`#preview [data-k="${key}"]`);
const scene = (page, css) => page.locator(`#preview .scene ${css}`);
// The page on screen (for half a second after a push or a pop, the page that leaves is still drawn under it).
const cur = (page, css) => page.locator(`#preview .dl-page:not(.dl-leave) ${css}`);
// A sheet: iOS's, or Material's bottom sheet (the app shell's platform).
const sheet = (page) => scene(page, ':is(.ios-sheet, .md-sheet)[role="dialog"]');
// The identity's app shell (add-ons batch 6): a preset of «شكل تطبيق الجوال» (its templates load on demand).
async function useShell(page, shell) {
  const ok = await page.evaluate(async (s) => {
    await window.Hawiya.library.load('mobile-shell');
    return window.Hawiya.state.change((c) => (c.selections['mobile-shell'] = { template: s }), ['mobile-shell']);
  }, shell);
  expect(ok).toBe(true);
}
const focused = (page) =>
  page.evaluate(() => {
    const a = document.getElementById('preview').shadowRoot.activeElement;
    return a ? a.getAttribute('data-k') : null;
  });
// Text with the identity's digits read as Latin ones.
const latin = (s) => s.replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/٫/g, '.');
const textOf = async (loc) => latin((await loc.textContent()) || '');
// An amount as the scene draws it (ctx.money, core/locale.js) in the starting identity's currency, the riyal sign: the
// sign is an SVG with a name and no text, so the text is the number with a space on the sign's side.
const LOCALE = require('../../picker/js/core/locale.js');
const money = (n, lang = 'ar') => {
  const m = LOCALE.money(n, lang, 'latn', 'symbol');
  return m.first === 'number' ? m.number + ' ' : ' ' + m.number;
};
// What can be seen of the example stays in its box (as in scenes.spec.js: what a row or pane clips is not counted),
// and nothing makes it scroll sideways.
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
    return {
      outside: Math.round(worst),
      sideways: Math.max(wrap.scrollWidth - wrap.clientWidth, d.scrollWidth - d.clientWidth)
    };
  });
// Whether card n (from 1) of a row is in its view.
const inView = (page, name, n) =>
  page.locator(`#preview [data-rail="${name}"]`).evaluate((r, i) => {
    const a = r.getBoundingClientRect();
    const b = r.children[i - 1].getBoundingClientRect();
    return b.left >= a.left - 1 && b.right <= a.right + 1;
  }, n);
const box = (page, css) =>
  page.evaluate((sel) => {
    const n = document.getElementById('preview').shadowRoot.querySelector(sel);
    const r = n.getBoundingClientRect();
    const cs = getComputedStyle(n);
    return { width: r.width, height: r.height, display: cs.display, radius: cs.borderTopLeftRadius };
  }, css);
// Adds the first dish of Al Deerah Mandi (chicken mandi, SAR 32) from its sheet, as it comes.
async function addMandi(page) {
  await k(page, 'rest-0').click();
  await k(page, 'dish-0-0').click();
  await k(page, 'dish-add').click();
  await expect(sheet(page)).toHaveCount(0);
}

test('the first state: Home in one iPhone, with what other tests read', async ({ page }) => {
  const s = delivery.start();
  expect([s.tab, s.stack.length, s.sheet, s.alert, s.order, s.cart.lines.length]).toEqual([0, 0, null, null, null, 0]);
  const errors = watchErrors(page);
  await open(page);
  await expect(scene(page, '.dv-phone')).toHaveCount(1);
  await expect(scene(page, '.dv-phone .ios-screen')).toHaveCount(1);
  await expect(k(page, 'tab-0')).toHaveAttribute('aria-current', 'page');
  await expect(cur(page, '.ios-large')).toHaveText(AR.home.hello);
  await expect(k(page, 'addr')).toContainText(AR.addr.list[0][0]);
  // The last order is ready to order again with the identity's own button.
  await expect(scene(page, 'button.hw-btn[data-k="reorder-last"]')).toHaveText(AR.home.last[1]);
  // Every restaurant is listed; the rows hold all their cards, the first ones in view.
  await expect(cur(page, '.dl-rcards > li')).toHaveCount(8);
  await expect(cur(page, '[data-rail="cats"] > *')).toHaveCount(10);
  await expect(cur(page, '[data-rail="near"] > *')).toHaveCount(6);
  await expect(cur(page, '[data-rail="offers"] > *')).toHaveCount(3);
  expect(await inView(page, 'near', 1)).toBe(true);
  expect(await inView(page, 'near', 3)).toBe(false);
  expect(errors).toEqual([]);
});

test('the frame: an iPhone on a wide preview, larger in full screen; on a phone the screen fills the window', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  for (const part of ['.dv-phone', '.dv-island', '.dv-status', '.dv-home', '.ios-tabbar'])
    await expect(scene(page, part)).toBeVisible();
  await expect(scene(page, '.dv-key')).toHaveCount(4);
  const small = await box(page, '.dv-phone');
  expect(parseFloat(small.radius)).toBeGreaterThan(20);
  // Since the preview got wider and taller (0ef5dcc, «Expand the desktop preview»), the phone is already large in the
  // page, so full screen no longer makes it 1.4× taller. The promise stays: full screen gives the stage more height,
  // and the phone, sized by that height, grows with it.
  const room = () => page.locator('#stage-window').evaluate((w) => w.clientHeight);
  const before = await room();
  await page.locator('#stage-full').click();
  await expect(page.locator('#preview-wrap')).toHaveClass(/is-full/);
  await expect.poll(room).toBeGreaterThan(before);
  const grown = (await room()) - before;
  await expect.poll(async () => (await box(page, '.dv-phone')).height).toBeGreaterThan(small.height + grown * 0.9);
  await page.locator('#stage-full').click();
  await expect(page.locator('#preview-wrap')).not.toHaveClass(/is-full/);
  await page.setViewportSize({ width: 375, height: 800 });
  await expect.poll(async () => (await box(page, '.dv-island')).display).toBe('none');
  expect((await box(page, '.dv-phone')).radius).toBe('0px');
  const glass = await box(page, '.dv-glass');
  const win = await page.locator('#stage-window').evaluate((w) => ({ width: w.clientWidth, height: w.clientHeight }));
  expect(Math.abs(glass.width - win.width)).toBeLessThanOrEqual(1);
  expect(glass.height).toBeGreaterThanOrEqual(win.height - 1);
  await expect(scene(page, '.ios-tabbar')).toBeVisible();
  expect(await fits(page)).toEqual({ outside: 0, sideways: 0 });
  expect(errors).toEqual([]);
});

test('the search shows restaurants and dishes as it is typed; categories and the sort change the list', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'search').fill('برجر');
  await expect(k(page, 'hit-rest-1')).toContainText(AR.rests[1][0]);
  await expect(k(page, 'hit-dish-1-0')).toContainText(AR.menus[1].dishes[0][0]);
  await expect(cur(page, '.dl-rcards')).toHaveCount(0);
  // Without the shadda, and a dish's name alone.
  await k(page, 'search').fill('جدتي');
  await expect(k(page, 'hit-rest-3')).toBeVisible();
  await k(page, 'search').fill('كنافة');
  await expect(cur(page, '[data-k^="hit-dish-6-"]')).toHaveCount(2);
  await expect(cur(page, '[data-k^="hit-rest-"]')).toHaveCount(1);
  await k(page, 'search').fill('بيتزا');
  await expect(cur(page, '.dl-empty')).toContainText(AR.results[2].replace('{q}', 'بيتزا'));
  // A dish found opens its restaurant with the dish's sheet.
  await k(page, 'search').fill('لقيمات');
  await k(page, 'hit-dish-6-0').click();
  await expect(sheet(page)).toBeVisible();
  await expect(scene(page, '#dl-dish-title')).toHaveText(AR.menus[6].dishes[0][0]);
  await page.keyboard.press('Escape');
  await expect(sheet(page)).toHaveCount(0);
  expect(await focused(page)).toBe('dish-6-0');
  await k(page, 'back').click();
  await expect(k(page, 'search')).toHaveValue('لقيمات');
  await k(page, 'search-clear').click();
  await expect(k(page, 'search')).toHaveValue('');
  expect(await focused(page)).toBe('search');
  // A category filters the list (again: all of them); the sort orders it.
  await k(page, 'cat-4').click();
  await expect(k(page, 'cat-4')).toHaveAttribute('aria-pressed', 'true');
  await expect(cur(page, '.dl-rcards > li')).toHaveCount(1);
  await expect(cur(page, '.dl-rcard-name')).toHaveText(AR.rests[4][0]);
  await k(page, 'unfilter').click();
  await expect(cur(page, '.dl-rcards > li')).toHaveCount(8);
  await k(page, 'sort-1').click();
  await expect(k(page, 'sort-1')).toHaveAttribute('aria-checked', 'true');
  await expect(cur(page, '.dl-rcard-name').first()).toHaveText(AR.rests[4][0]);
  await k(page, 'sort-3').click();
  await expect(cur(page, '.dl-rcard-name').first()).toHaveText(AR.rests[4][0]);
  await k(page, 'sort-2').click();
  await expect(cur(page, '.dl-rcard-name').last()).toHaveText(AR.rests[5][0]);
  expect(errors).toEqual([]);
});

test('the rows scroll sideways card by card: the next key, a swipe, the offers dots', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'near-next').click();
  await expect(k(page, 'near-prev')).toHaveAttribute('aria-disabled', 'false');
  await expect
    .poll(() => page.locator('#preview [data-rail="near"]').evaluate((r) => Math.abs(r.scrollLeft)))
    .toBeGreaterThan(50);
  await expect.poll(() => inView(page, 'near', 3)).toBe(true);
  expect(await inView(page, 'near', 1)).toBe(false);
  await k(page, 'dot-2').click();
  await expect(k(page, 'dot-2')).toHaveAttribute('aria-current', 'true');
  await expect.poll(() => inView(page, 'offers', 3)).toBe(true);
  // A redraw (a category chosen) keeps the rows where they were.
  await k(page, 'cat-0').click();
  await expect(k(page, 'dot-2')).toHaveAttribute('aria-current', 'true');
  await expect
    .poll(() => page.locator('#preview [data-rail="near"]').evaluate((r) => Math.abs(r.scrollLeft)))
    .toBeGreaterThan(50);
  expect(await fits(page)).toEqual({ outside: 0, sideways: 0 });
  // The first dot brings the first offer back; its key copies the code into the cart.
  await k(page, 'dot-0').click();
  await expect(k(page, 'dot-0')).toHaveAttribute('aria-current', 'true');
  await k(page, 'offer-0').click();
  await expect(scene(page, '.ios-banner')).toContainText('SUFRA20');
  expect(errors).toEqual([]);
});

test('a restaurant pushes and pops; its sections scroll and follow; its heart is a favourite', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'rest-0').click();
  await expect(cur(page, '.dl-rest-name')).toHaveText(AR.rests[0][0]);
  await expect(scene(page, '.ios-tabbar')).toHaveCount(0);
  expect(await focused(page)).toBe('back');
  // The menu loads once (a skeleton), then its dishes.
  await expect(k(page, 'dish-0-7')).toBeVisible();
  await expect(k(page, 'sec-0')).toHaveAttribute('aria-current', 'true');
  await k(page, 'sec-3').click();
  await expect(k(page, 'sec-3')).toHaveAttribute('aria-current', 'true');
  await expect
    .poll(() => page.locator('#preview [data-scroll="rest-0"]').evaluate((s) => s.scrollTop))
    .toBeGreaterThan(300);
  // A short section near the end stays marked although the menu cannot bring it to the top.
  await k(page, 'sec-2').click();
  await expect(k(page, 'sec-2')).toHaveAttribute('aria-current', 'true');
  await page.waitForTimeout(400);
  await expect(k(page, 'sec-2')).toHaveAttribute('aria-current', 'true');
  // Scrolling back up marks the section being read.
  await page.locator('#preview [data-scroll="rest-0"]').evaluate((s) => s.scrollTo(0, 0));
  await expect(k(page, 'sec-0')).toHaveAttribute('aria-current', 'true');
  await k(page, 'rest-fav').click();
  await expect(k(page, 'rest-fav')).toHaveAttribute('aria-pressed', 'false');
  await expect(scene(page, '.ios-banner')).toContainText(AR.banner.unfav.replace('{name}', AR.rests[0][0]));
  await k(page, 'back').click();
  await expect(k(page, 'tab-0')).toHaveAttribute('aria-current', 'page');
  expect(await focused(page)).toBe('rest-0');
  await expect(k(page, 'fav-rest-0')).toHaveAttribute('aria-pressed', 'false');
  await k(page, 'fav-rest-2').click();
  await k(page, 'tab-2').click();
  await expect(cur(page, '.dl-rcard-name')).toHaveText([AR.rests[4][0], AR.rests[2][0]]);
  await k(page, 'fav-favs-4').click();
  await k(page, 'fav-favs-2').click();
  await expect(cur(page, '.dl-empty')).toContainText(AR.favs.empty[0]);
  expect(errors).toEqual([]);
});

test('the dish sheet: size, extras and quantity change the total; the cart bar counts and adds up', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'rest-0').click();
  await k(page, 'dish-0-0').click();
  await expect(sheet(page)).toHaveAttribute('aria-modal', 'true');
  expect(await focused(page)).toBe('dish-add');
  const total = scene(page, '[data-k="dish-add"] [data-total]');
  expect(await textOf(total)).toBe(money(32));
  await expect(total.locator('svg.hw-riyal')).toHaveAttribute('aria-label', 'ريال سعودي');
  await expect(k(page, 'size-0')).toHaveAttribute('aria-checked', 'true');
  await k(page, 'size-1').click();
  await expect(k(page, 'size-1')).toHaveAttribute('aria-checked', 'true');
  expect(await textOf(total)).toBe(money(60));
  await k(page, 'extra-0').click();
  await k(page, 'extra-1').click();
  await expect(k(page, 'extra-1')).toHaveAttribute('aria-checked', 'true');
  expect(await textOf(total)).toBe(money(70));
  await k(page, 'qty-plus').click();
  expect(await textOf(total)).toBe(money(140));
  await k(page, 'qty-minus').click();
  await expect(k(page, 'qty-minus')).toBeDisabled();
  await k(page, 'size-1').press('ArrowDown');
  await expect(k(page, 'size-2')).toHaveAttribute('aria-checked', 'true');
  await k(page, 'size-2').press('ArrowUp');
  await k(page, 'extra-1').click();
  expect(await textOf(total)).toBe(money(68));
  await k(page, 'dish-note').fill('بدون بصل');
  await k(page, 'dish-add').click();
  await expect(sheet(page)).toHaveCount(0);
  expect(await focused(page)).toBe('dish-0-0');
  await expect(scene(page, '.ios-banner')).toContainText(AR.banner.added.replace('{name}', AR.menus[0].dishes[0][0]));
  const bar = k(page, 'cartbar');
  await expect(bar.locator('.dl-cartbar-count')).toHaveText(/^[1١]$/);
  expect(await textOf(bar)).toContain(money(68));
  // «+» adds a dish as it comes; the key then shows how many are in the cart.
  await k(page, 'add-0-6').click();
  await expect(bar.locator('.dl-cartbar-count')).toHaveText(/^[2٢]$/);
  expect(await textOf(bar)).toContain(money(72));
  await expect(k(page, 'add-0-6')).toHaveAttribute('data-count', '1');
  await k(page, 'add-0-6').click();
  await expect(bar.locator('.dl-cartbar-count')).toHaveText(/^[3٣]$/);
  // Back on Home, the bar floats over the tab bar.
  await k(page, 'back').click();
  await expect(k(page, 'cartbar')).toBeVisible();
  expect(errors).toEqual([]);
});

test('the cart: quantities, removing with Undo, the promo code, the tip, the payment sheet, the bill', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await addMandi(page);
  await k(page, 'add-0-6').click();
  await k(page, 'cartbar').click();
  await expect(cur(page, '.ios-large')).toHaveText(AR.cart.title);
  const total = cur(page, '.dl-sum > li[data-total] > span:last-child');
  // 32 + 4, delivery 9, service 2, a tip of 5
  expect(await textOf(total)).toBe(money(52));
  const plus = cur(page, '[data-k^="plus-"]').first();
  await plus.click();
  expect(await textOf(total)).toBe(money(84));
  const minus = cur(page, '[data-k^="minus-"]').first();
  await minus.click();
  // At one, «−» removes the dish; the banner brings it back.
  await expect(cur(page, '.dl-lines > li')).toHaveCount(2);
  await cur(page, '[data-k^="minus-"]').last().click();
  await expect(cur(page, '.dl-lines > li')).toHaveCount(1);
  await expect(scene(page, '.ios-banner')).toContainText(AR.banner.removed.replace('{name}', AR.menus[0].dishes[6][0]));
  await k(page, 'undo').click();
  await expect(cur(page, '.dl-lines > li')).toHaveCount(2);
  expect(await textOf(total)).toBe(money(52));
  // A wrong code says so; the right one takes 20% off the dishes.
  await k(page, 'promo').fill('SAVE50');
  await k(page, 'promo-apply').click();
  await expect(k(page, 'promo')).toHaveAttribute('aria-invalid', 'true');
  await expect(scene(page, '#dl-promo-msg')).toContainText('SUFRA20');
  await k(page, 'promo').fill('sufra20');
  await k(page, 'promo').press('Enter');
  await expect(cur(page, '.dl-promo-on')).toContainText('SUFRA20');
  expect(await focused(page)).toBe('promo-remove');
  expect(await textOf(cur(page, '.dl-sum > li[data-off] > span:last-child'))).toMatch(/^[\u061c\u200e]?-7 $/);
  expect(await textOf(total)).toBe(money(45));
  // The tip
  await k(page, 'tip-3').click();
  await expect(k(page, 'tip-3')).toHaveAttribute('aria-checked', 'true');
  expect(await textOf(total)).toBe(money(55));
  await k(page, 'tip-3').press(rtlKey('next'));
  await expect(k(page, 'tip-0')).toHaveAttribute('aria-checked', 'true');
  expect(await textOf(total)).toBe(money(40));
  expect(await textOf(cur(page, '.ios-foot').last())).toContain(AR.cart.summary[6].split(' {n}')[0]);
  // Payment: a sheet with the methods; the choice shows in the cart.
  await k(page, 'cart-pay').click();
  await expect(sheet(page)).toBeVisible();
  expect(await focused(page)).toBe('pay-0');
  await k(page, 'pay-3').click();
  await expect(sheet(page)).toHaveCount(0);
  await expect(k(page, 'cart-pay')).toContainText(AR.pays[3][0]);
  expect(await focused(page)).toBe('cart-pay');
  // The amounts follow the identity's locale: the classic one writes Eastern Arabic digits and «ر.س».
  await page.evaluate(() =>
    window.Hawiya.state.change((c) => {
      c.selections.locale = { template: 'locale-sa-classic' };
    })
  );
  await expect(cur(page, '.dl-sum > li[data-total] > span:last-child')).toHaveText('٤٠ ر.س');
  expect(errors).toEqual([]);
});

// In the Arabic preview the arrow that moves «forward» in a row is the left one.
function rtlKey(dir) {
  return dir === 'next' ? 'ArrowLeft' : 'ArrowRight';
}

test('placing the order: the steps move on by themselves, the courier rides, call and chat, then the rating', async ({
  page
}) => {
  const errors = watchErrors(page);
  await page.clock.install();
  await open(page);
  await addMandi(page);
  await k(page, 'cartbar').click();
  await k(page, 'place').click();
  await expect(k(page, 'place')).toHaveAttribute('aria-busy', 'true');
  await page.clock.runFor(1000);
  await expect(cur(page, '#dl-track-title')).toHaveText(AR.track.steps[0][0]);
  await expect(scene(page, '.dl-map svg')).toBeVisible();
  await expect(cur(page, '.dl-steps > li[aria-current="step"]')).toContainText(AR.track.steps[0][0]);
  const eta = cur(page, '.dl-eta [data-eta]');
  const first = Number(await textOf(eta));
  expect(first).toBeGreaterThan(20);
  await page.clock.runFor(4000);
  await expect(cur(page, '#dl-track-title')).toHaveText(AR.track.steps[1][0]);
  await expect(scene(page, '.ios-banner')).toContainText(AR.banner.preparing.replace('{name}', AR.rests[0][0]));
  // The courier's call and chat
  await k(page, 'call').click();
  await expect(scene(page, '.ios-alert')).toContainText(AR.call[0]);
  await k(page, 'call-cancel').click();
  expect(await focused(page)).toBe('call');
  await k(page, 'chat').click();
  await expect(sheet(page)).toContainText(AR.chat.first);
  await k(page, 'quick-2').click();
  await expect(sheet(page).locator('.dl-msg[data-me="true"]')).toHaveText(AR.chat.quick[2]);
  await expect(sheet(page).locator('.dl-typing')).toBeVisible();
  await page.clock.runFor(1600);
  await expect(sheet(page).locator('.dl-msg').last()).toHaveText(AR.chat.replies[2]);
  await k(page, 'chat-input').fill('شكرًا');
  await k(page, 'chat-input').press('Enter');
  await expect(sheet(page).locator('.dl-msg[data-me="true"]').last()).toHaveText('شكرًا');
  await page.keyboard.press('Escape');
  await expect(sheet(page)).toHaveCount(0);
  // On the way: the courier rides and the minutes go down.
  await page.clock.runFor(4000);
  await expect(cur(page, '#dl-track-title')).toHaveText(AR.track.steps[2][0]);
  await expect(scene(page, '.dl-courier')).toHaveCount(1);
  const at = () =>
    page.evaluate(() => {
      const c = document.getElementById('preview').shadowRoot.querySelector('.dl-courier');
      return c.style.transform;
    });
  const start = await at();
  await page.clock.runFor(6000);
  expect(await at()).not.toBe(start);
  expect(Number(await textOf(eta))).toBeLessThan(first);
  // Delivered: the rating sheet rises by itself.
  await page.clock.runFor(10000);
  await expect(cur(page, '#dl-track-title')).toHaveText(AR.track.steps[3][0]);
  await page.clock.runFor(1600);
  await expect(sheet(page)).toContainText(AR.rate.title);
  await expect(k(page, 'rate-send')).toBeDisabled();
  await k(page, 'star-3').click();
  await expect(k(page, 'star-3')).toHaveAttribute('aria-checked', 'true');
  await expect(scene(page, '.dl-star-word')).toHaveText(AR.rate.words[4]);
  await k(page, 'tag-1').click();
  await expect(k(page, 'tag-1')).toHaveAttribute('aria-pressed', 'true');
  await k(page, 'rate-send').click();
  await expect(sheet(page)).toHaveCount(0);
  await expect(scene(page, '.ios-banner')).toContainText(AR.banner.rated);
  // The order is in Orders now, with its stars.
  await k(page, 'track-home').click();
  await k(page, 'tab-1').click();
  await expect(cur(page, '.dl-order').first()).toContainText(AR.rests[0][0]);
  await expect(cur(page, '.dl-order').first().locator('.dl-mini-stars [data-off]')).toHaveCount(1);
  expect(errors).toEqual([]);
});

test('the address sheet: saved addresses, and a new one checked before it is saved', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'addr').click();
  await expect(sheet(page)).toContainText(AR.addr.title);
  expect(await focused(page)).toBe('addr-0');
  await k(page, 'addr-1').click();
  await expect(sheet(page)).toHaveCount(0);
  await expect(k(page, 'addr')).toContainText(AR.addr.list[1][0]);
  expect(await focused(page)).toBe('addr');
  await k(page, 'addr').click();
  await k(page, 'addr-new').click();
  await expect(sheet(page)).toContainText(AR.addr.newTitle);
  expect(await focused(page)).toBe('addr-district');
  await k(page, 'addr-save').click();
  await expect(k(page, 'addr-district')).toHaveAttribute('aria-invalid', 'true');
  await expect(scene(page, '#dl-addr-err')).toHaveText(AR.addr.need);
  await k(page, 'kind-2').click();
  await k(page, 'addr-district').fill('حي الياسمين');
  await k(page, 'addr-details').fill('شارع الثمامة');
  await k(page, 'addr-save').click();
  await expect(sheet(page)).toHaveCount(0);
  await expect(k(page, 'addr')).toContainText('حي الياسمين');
  await expect(scene(page, '.ios-banner')).toContainText('حي الياسمين');
  // The back key of the form, and Esc
  await k(page, 'addr').click();
  await expect(k(page, 'addr-3')).toHaveAttribute('aria-checked', 'true');
  await k(page, 'addr-new').click();
  await k(page, 'addr-back').click();
  await expect(k(page, 'addr-new')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(sheet(page)).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('another restaurant’s dish asks before a new cart; reorder and rate from Orders; the account', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await addMandi(page);
  await k(page, 'back').click();
  await k(page, 'rest-1').click();
  await k(page, 'add-1-0').click();
  await expect(scene(page, '.ios-alert')).toContainText(AR.newCart[0]);
  await k(page, 'newcart-cancel').click();
  expect(await focused(page)).toBe('add-1-0');
  await expect(k(page, 'cartbar').locator('.dl-cartbar-count')).toHaveText(/^[1١]$/);
  await k(page, 'add-1-0').click();
  await k(page, 'newcart-ok').click();
  await expect(scene(page, '.ios-banner')).toContainText(AR.banner.fresh.replace('{name}', AR.rests[1][0]));
  expect(await textOf(k(page, 'cartbar'))).toContain(money(34));
  await k(page, 'undo').click();
  expect(await textOf(k(page, 'cartbar'))).toContain(money(32));
  await k(page, 'back').click();
  // Orders: rate one, reorder another (the cart asks again, then opens with it).
  await k(page, 'tab-1').click();
  await expect(cur(page, '.ios-large')).toHaveText(AR.orders.title);
  const unrated = delivery.start().orders.find((o) => !o.rating);
  await k(page, `rate-${unrated.id}`).click();
  await k(page, 'star-4').click();
  await k(page, 'rate-send').click();
  await expect(k(page, `rate-${unrated.id}`)).toHaveCount(0);
  await k(page, `reorder-${unrated.id}`).click();
  await k(page, 'newcart-ok').click();
  await expect(cur(page, '.ios-large')).toHaveText(AR.cart.title);
  await expect(cur(page, '.dl-cart-rest strong')).toHaveText(AR.rests[unrated.rest][0]);
  await expect(cur(page, '.dl-lines > li')).toHaveCount(unrated.lines.length);
  await k(page, 'back').click();
  // The account: switches switch; signing out asks first, then signing in again.
  await k(page, 'tab-3').click();
  await expect(k(page, 'pref-offers')).toHaveAttribute('aria-checked', 'false');
  await k(page, 'pref-offers').click();
  await expect(k(page, 'pref-offers')).toHaveAttribute('aria-checked', 'true');
  await k(page, 'signout').click();
  await expect(scene(page, '.ios-alert')).toContainText(AR.account.outAlert[0]);
  await k(page, 'out-cancel').click();
  expect(await focused(page)).toBe('signout');
  await k(page, 'signout').click();
  await k(page, 'out-ok').click();
  await expect(scene(page, '.dl-signin h1')).toHaveText(AR.out[0]);
  await expect(scene(page, '.ios-tabbar')).toHaveCount(0);
  await k(page, 'signin').click();
  await expect(k(page, 'tab-0')).toHaveAttribute('aria-current', 'page');
  await expect(scene(page, '.ios-banner')).toContainText(AR.banner.in);
  expect(errors).toEqual([]);
});

test('what the user did survives a new identity and a language switch; English reads its own text', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await addMandi(page);
  await k(page, 'back').click();
  await k(page, 'cat-1').click();
  await page.locator('[data-identity="warm-friendly"]').click();
  await expect(k(page, 'cat-1')).toHaveAttribute('aria-pressed', 'true');
  await page.locator('[data-preview-lang="en"]').click();
  await expect(cur(page, '.ios-large')).toHaveText(EN.home.hello);
  await expect(cur(page, '.dl-rcard-name')).toHaveText(EN.rests[1][0]);
  await expect(k(page, 'cartbar')).toContainText(EN.cartbar[0]);
  expect(await textOf(k(page, 'cartbar'))).toContain(money(32, 'en'));
  await expect(k(page, 'tab-1')).toHaveAccessibleName(new RegExp(EN.tabs[1]));
  await k(page, 'cartbar').click();
  await expect(cur(page, '.dl-line-main strong')).toHaveText(EN.menus[0].dishes[0][0]);
  expect(errors).toEqual([]);
});

for (const shell of [null, 'shell-android', 'shell-unified'])
  test(`at phone width the open states fit, in both languages${shell ? ': ' + shell : ''}`, async ({ page }) => {
    test.setTimeout(120000);
    const errors = watchErrors(page);
    await page.clock.install();
    await open(page, 375, 800);
    if (shell) await useShell(page, shell);
    const seen = [];
    for (const lang of ['ar', 'en']) {
      await page.locator(`[data-preview-lang="${lang}"]`).click();
      await page.evaluate(() => window.Hawiya.preview.reset('delivery'));
      seen.push([lang, 'home', await fits(page)]);
      await k(page, 'search').fill(lang === 'ar' ? 'شاورما' : 'shawarma');
      seen.push([lang, 'search', await fits(page)]);
      await k(page, 'search-cancel').click();
      await k(page, 'addr').click();
      seen.push([lang, 'addresses', await fits(page)]);
      await k(page, 'addr-new').click();
      await k(page, 'addr-save').click();
      seen.push([lang, 'new address', await fits(page)]);
      await page.keyboard.press('Escape');
      await k(page, 'near-next').click();
      await page.clock.runFor(800);
      seen.push([lang, 'near, next', await fits(page)]);
      await k(page, 'rest-3').click();
      await page.clock.runFor(800);
      await expect(k(page, 'dish-3-0')).toBeVisible();
      seen.push([lang, 'restaurant', await fits(page)]);
      await k(page, 'dish-3-0').click();
      await k(page, 'extra-1').click();
      await k(page, 'qty-plus').click();
      seen.push([lang, 'dish', await fits(page)]);
      await k(page, 'dish-add').click();
      await k(page, 'back').click();
      await k(page, 'rest-0').click();
      await page.clock.runFor(800);
      await k(page, 'add-0-0').click();
      seen.push([lang, 'new cart alert', await fits(page)]);
      await k(page, 'newcart-cancel').click();
      await k(page, 'cartbar').click();
      await k(page, 'promo').fill('X');
      await k(page, 'promo-apply').click();
      seen.push([lang, 'cart', await fits(page)]);
      await k(page, 'cart-pay').click();
      seen.push([lang, 'payment', await fits(page)]);
      await k(page, 'pay-1').click();
      await k(page, 'place').click();
      await page.clock.runFor(1000);
      seen.push([lang, 'tracking', await fits(page)]);
      await page.clock.runFor(10000);
      await k(page, 'track-details').click();
      seen.push([lang, 'on the way', await fits(page)]);
      await k(page, 'chat').click();
      await k(page, 'quick-1').click();
      seen.push([lang, 'chat', await fits(page)]);
      await page.keyboard.press('Escape');
      await page.clock.runFor(17000);
      await expect(sheet(page)).toBeVisible();
      seen.push([lang, 'rating', await fits(page)]);
      await page.keyboard.press('Escape');
      await k(page, 'track-home').click();
      await k(page, 'tab-1').click();
      seen.push([lang, 'orders', await fits(page)]);
      await k(page, 'tab-2').click();
      seen.push([lang, 'favourites', await fits(page)]);
      await k(page, 'tab-3').click();
      seen.push([lang, 'account', await fits(page)]);
      await k(page, 'signout').click();
      seen.push([lang, 'sign out', await fits(page)]);
      await k(page, 'out-ok').click();
      seen.push([lang, 'signed out', await fits(page)]);
      await k(page, 'signin').click();
    }
    expect(seen.filter((s) => s[2].outside > 0 || s[2].sideways > 1)).toEqual([]);
    expect(errors).toEqual([]);
  });

// Add-ons batch 6, part C: the example follows the identity's app shell («شكل تطبيق الجوال»).
test('on Android: a Material 3 delivery app, its top app bar, navigation bar, bottom sheets, a dialog, snackbars', async ({
  page
}) => {
  const errors = watchErrors(page);
  await page.clock.install();
  await open(page);
  await useShell(page, 'shell-android');
  await expect(scene(page, '.dv-phone.dv-droid .md-screen.dl-screen')).toHaveCount(1);
  await expect(scene(page, '.ios-screen, .ios-tabbar, .ios-nav, .ios-sheet')).toHaveCount(0);
  await expect(scene(page, '.md-navbar [aria-current="page"]')).toHaveAttribute('data-k', 'tab-0');
  // The greeting stays in Home's page; the search is Material's search bar.
  await expect(cur(page, '.md-large-title')).toHaveText(AR.home.hello);
  await expect(scene(page, '.md-search.dl-search')).toHaveCount(1);
  // A dish opens a full bottom sheet; adding it says so in a snackbar, with the cart's floating bar over the nav bar.
  await k(page, 'rest-0').click();
  await page.clock.runFor(800);
  await expect(k(page, 'back')).toHaveClass(/md-icon-btn/);
  await k(page, 'dish-0-0').click();
  await expect(sheet(page)).toHaveAttribute('data-kind', 'full');
  await k(page, 'dish-add').click();
  await expect(sheet(page)).toHaveCount(0);
  await expect(scene(page, '.md-snackbar')).toBeVisible();
  // Another restaurant's dish asks in a Material dialog.
  await k(page, 'back').click();
  await k(page, 'rest-1').click();
  await page.clock.runFor(800);
  await k(page, 'add-1-0').click();
  const dialog = scene(page, '.md-dialog');
  await expect(dialog).toHaveAttribute('role', 'alertdialog');
  await expect(dialog.locator('.md-text-btn')).toHaveCount(2);
  await k(page, 'newcart-cancel').click();
  await expect(dialog).toHaveCount(0);
  // The payment sheet is a half bottom sheet with its handle; the switches in Account are Material's.
  await k(page, 'cartbar').click();
  await k(page, 'cart-pay').click();
  await expect(sheet(page)).toHaveAttribute('data-kind', 'half');
  await expect(sheet(page).locator('.md-handle')).toHaveCount(1);
  await page.keyboard.press('Escape');
  await k(page, 'back').click();
  await k(page, 'back').click();
  await k(page, 'tab-3').click();
  await expect(scene(page, '.md-switch .md-switch-thumb').first()).toBeVisible();
  expect(errors).toEqual([]);
});

test('the unified look: the identity’s own shapes in the iPhone, a centered header, card sheets', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  await useShell(page, 'shell-unified');
  await expect(scene(page, '.dv-phone:not(.dv-droid) .md-screen.un-screen')).toHaveCount(1);
  await k(page, 'tab-1').click();
  await expect(cur(page, '.md-topbar[data-size="center"] h1')).toHaveText(AR.orders.title);
  await k(page, 'tab-0').click();
  await k(page, 'addr').click();
  await expect(sheet(page)).toHaveAttribute('data-kind', 'card');
  expect(errors).toEqual([]);
});

test('swipe and refresh follow the app shell: a past order’s actions by swipe or «⋯»; a pull or its key syncs', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'tab-1').click();
  // «⋯» on an order that is not rated yet: order again, rate, hide.
  await k(page, 'order-48191-more').click();
  await expect(k(page, 'order-48191-more')).toHaveAttribute('aria-expanded', 'true');
  expect(await focused(page)).toBe('order-48191-act-0');
  await expect(k(page, 'order-48191-act-0')).toHaveText(AR.orders.reorder);
  await expect(k(page, 'order-48191-act-1')).toHaveText(AR.orders.rate);
  await expect(k(page, 'order-48191-act-2')).toHaveText(AR.orders.hide);
  // Hiding it says so, with «Undo» that brings it back.
  await k(page, 'order-48191-act-2').click();
  await expect(cur(page, '.dl-orders > li')).toHaveCount(2);
  await expect(scene(page, '.ios-banner')).toContainText(AR.banner.hidden.split('{name}')[0].trim());
  await k(page, 'undo').click();
  await expect(cur(page, '.dl-orders > li')).toHaveCount(3);
  // A rated order: order again and hide only. A swipe toward the start shows them too.
  const card = cur(page, '.dl-orders > li').first().locator('.dl-order');
  const b = await card.boundingBox();
  const y = b.y + 20;
  await page.mouse.move(b.x + 40, y);
  await page.mouse.down();
  for (let i = 1; i <= 8; i++) await page.mouse.move(b.x + 40 + i * 25, y);
  await page.mouse.up();
  await expect(k(page, 'order-48207-more')).toHaveAttribute('aria-expanded', 'true');
  await expect(k(page, 'order-48207-act-1')).toHaveText(AR.orders.hide);
  await k(page, 'order-48207-act-0').click();
  // Ordering it again opens the cart with it.
  await expect(cur(page, '.ios-large')).toHaveText(AR.cart.title);
  await k(page, 'back').click();
  // Pulling the orders down (or the «Refresh» key) syncs them.
  await k(page, 'tab-1').click();
  await k(page, 'orders-refresh').focus();
  await page.keyboard.press('Enter');
  await expect(cur(page, '[data-scroll="orders"]')).toHaveAttribute('data-pull', 'busy');
  await expect(scene(page, '.ios-banner')).toContainText(AR.banner.synced);
  await expect(cur(page, '[data-scroll="orders"]')).toHaveAttribute('data-pull', 'idle');
  // «بسيط»: no swipe and no refresh; the order's own keys stay.
  await useShell(page, 'shell-simple');
  await expect(k(page, 'order-48191-more')).toHaveCount(0);
  await expect(k(page, 'orders-refresh')).toHaveCount(0);
  await expect(k(page, 'reorder-48191')).toBeVisible();
  expect(errors).toEqual([]);
});
