// The wallet example is a banking app on an iPhone that works (owner's request, 2026-11-30: «every project type at
// least five examples», «the phone close to an iPhone», «an experience close to 100%»; picker/scenes/wallet.js on the
// device kit, picker/scenes/devices.js): an iPhone with its frame on a wide preview and without it on a phone; four
// tabs with large titles; a deck of cards that moves by its dots, the arrow keys and a swipe, a card that turns over
// to show its number; the eye that hides the balance; sending money from a contact through the app's own number pad
// (it checks the amount as it is typed), a note, the review and a face scan to «Sent», the receipt and its share
// sheet, the balance and the list following; requests, top-ups and bills; freezing a card (frost on it), its
// switches, a daily limit, the PIN after an alert, the phone wallet; the activity's search and chips, a move's details
// with its map, splitting and reporting; the profile's switches, its pushed lists and signing out after an alert. What
// the user did survives a new identity and a language switch, and the open states fit a phone in both languages.
'use strict';
const { test, expect } = require('./stage-test.js');
const path = require('path');
const { pathToFileURL } = require('url');

const PAGE = pathToFileURL(path.join(__dirname, '../../picker/index.html')).href;
const wallet = (() => {
  const ctx = { self: {} };
  require('vm').runInNewContext(
    require('fs').readFileSync(path.join(__dirname, '../../picker/scenes/wallet.js'), 'utf8'),
    ctx
  );
  return ctx.self.Hawiya.scenes.wallet;
})();
const AR = wallet.text.ar;
const EN = wallet.text.en;
const fill = (s, v) => s.replace(/\{([a-z]+)\}/g, (all, k) => (k in v ? String(v[k]) : ''));
// Amounts come in the identity's format (core/locale.js); the starting identity writes the riyal sign, an SVG with no
// text. said(locator) is the text as a reader sees it with the sign written ¤; sar(n) an Arabic amount in that form.
const said = (loc) =>
  loc.evaluate((n) => {
    const c = n.cloneNode(true);
    c.querySelectorAll('svg.hw-riyal').forEach((x) => x.replaceWith('¤'));
    return c.textContent.replace(/\s+/g, ' ').trim();
  });
const sar = (n) => n + ' ¤';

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
  await page.locator('[data-preview-scene="wallet"]').click();
  await page.locator('[data-preview-lang="ar"]').click();
}
// The identity's app shell (add-ons batch 6): a preset of «شكل تطبيق الجوال» (its templates load on demand).
async function useShell(page, shell) {
  const ok = await page.evaluate(async (s) => {
    await window.Hawiya.library.load('mobile-shell');
    return window.Hawiya.state.change((c) => (c.selections['mobile-shell'] = { template: s }), ['mobile-shell']);
  }, shell);
  expect(ok).toBe(true);
}
const k = (page, key) => page.locator(`#preview [data-k="${key}"]`);
const scene = (page, css) => page.locator(`#preview .scene ${css}`);
// The page on screen (for half a second after a push or a pop, the page that leaves is still drawn under it).
const cur = (page, css) => page.locator(`#preview .wl-page:not(.wl-leave) ${css}`);
const large = (page) => cur(page, '.ios-large');
const focused = (page) =>
  page.evaluate(() => {
    const a = document.getElementById('preview').shadowRoot.activeElement;
    return a ? a.getAttribute('data-k') : null;
  });
const front = (page) => scene(page, '.wl-slot[data-at="cur"]');
const balance = (page) => cur(page, '.wl-balance');
const banner = (page) => scene(page, '.ios-banner');
const rows = (page) => cur(page, '.wl-results [data-k^="tx-"]');
const fits = (page) =>
  page.evaluate(() => {
    const wrap = document.getElementById('preview').shadowRoot.querySelector('.scene');
    const box = wrap.getBoundingClientRect();
    let worst = 0;
    wrap.querySelectorAll('*').forEach((n) => {
      const r = n.getBoundingClientRect();
      if (r.width === 0) return;
      worst = Math.max(worst, box.left - r.left, r.right - box.right);
    });
    const d = document.documentElement;
    return {
      outside: Math.round(worst),
      sideways: Math.max(wrap.scrollWidth - wrap.clientWidth, d.scrollWidth - d.clientWidth)
    };
  });
const box = (page, css) =>
  page.evaluate((sel) => {
    const n = document.getElementById('preview').shadowRoot.querySelector(sel);
    const r = n.getBoundingClientRect();
    const cs = getComputedStyle(n);
    return { width: r.width, height: r.height, display: cs.display, radius: cs.borderTopLeftRadius };
  }, css);
// A face scan runs, then gives way.
async function scan(page) {
  await expect(scene(page, '.wl-auth')).toBeVisible();
  await expect(scene(page, '.wl-auth')).toHaveCount(0, { timeout: 6000 });
}

test('the first state; the frame: an iPhone on a wide preview, larger in full screen, the screen alone on a phone', async ({
  page
}) => {
  // The start state's contract (the scene's header comment).
  const s = wallet.start();
  expect([s.tab, s.stack.length, s.sheet, s.alert, s.auth, s.out, s.card, s.flip]).toEqual([
    0,
    0,
    null,
    null,
    null,
    false,
    0,
    false
  ]);
  const errors = watchErrors(page);
  await open(page);
  await expect(scene(page, '.dv-phone')).toHaveCount(1);
  await expect(scene(page, '.dv-phone .ios-screen')).toHaveCount(1);
  for (const part of ['.dv-phone', '.dv-island', '.dv-status', '.dv-home'])
    await expect(scene(page, part)).toBeVisible();
  await expect(scene(page, '.dv-key')).toHaveCount(4);
  const small = await box(page, '.dv-phone');
  expect(parseFloat(small.radius)).toBeGreaterThan(20);
  // The identity's card and button are in Home (the button keeps its own colors inside the phone).
  await expect(scene(page, '.wl-spend.hw-card button.hw-btn')).toHaveText(AR.spend.see);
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
  await page.setViewportSize({ width: 375, height: 800 });
  await expect.poll(async () => (await box(page, '.dv-island')).display).toBe('none');
  await expect(scene(page, '.dv-key').first()).toBeHidden();
  expect((await box(page, '.dv-phone')).radius).toBe('0px');
  const glass = await box(page, '.dv-glass');
  const win = await page.locator('#stage-window').evaluate((w) => ({ width: w.clientWidth, height: w.clientHeight }));
  expect(Math.abs(glass.width - win.width)).toBeLessThanOrEqual(1);
  expect(glass.height).toBeGreaterThanOrEqual(win.height - 1);
  await expect(scene(page, '.ios-tabbar')).toBeVisible();
  expect(errors).toEqual([]);
});

test('the tabs switch; the deck moves by its dots, the arrow keys and a swipe; a card turns over; the eye hides the balance', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await expect(large(page)).toHaveText(fill(AR.hello[0], { name: AR.hello[1] }));
  for (const [i, title] of [
    [1, AR.cardsTab.title],
    [2, AR.activity.title],
    [3, AR.profile.title],
    [0, fill(AR.hello[0], { name: AR.hello[1] })]
  ]) {
    await k(page, `tab-${i}`).click();
    await expect(k(page, `tab-${i}`)).toHaveAttribute('aria-current', 'page');
    await expect(large(page)).toHaveText(title);
  }
  // The deck: the first card in front, a carousel of slides.
  await expect(scene(page, '.wl-cards')).toHaveAttribute('aria-roledescription', AR.cards.kind);
  await expect(front(page)).toHaveAttribute('data-i', '0');
  await expect(k(page, 'dot-0')).toHaveAttribute('aria-current', 'true');
  // In Arabic the next card lies to the left: ArrowLeft brings it.
  await k(page, 'card-face').focus();
  await page.keyboard.press('ArrowLeft');
  await expect(front(page)).toHaveAttribute('data-i', '1');
  await expect(k(page, 'dot-1')).toHaveAttribute('aria-current', 'true');
  expect(await focused(page)).toBe('card-face');
  await page.keyboard.press('ArrowRight');
  await expect(front(page)).toHaveAttribute('data-i', '0');
  await k(page, 'dot-2').click();
  await expect(front(page)).toHaveAttribute('data-i', '2');
  // A swipe toward the left (in Arabic) brings the card before; a swipe is not a tap.
  const r = await k(page, 'card-face').boundingBox();
  const y = r.y + r.height / 2;
  await page.mouse.move(r.x + r.width / 2, y);
  await page.mouse.down();
  await page.mouse.move(r.x + r.width / 2 - 120, y, { steps: 6 });
  await page.mouse.up();
  await expect(front(page)).toHaveAttribute('data-i', '1');
  await expect(front(page).locator('.wl-card')).toHaveAttribute('data-flip', 'false');
  // A tap turns it over: the number stays hidden until «Show».
  await page.waitForTimeout(450);
  await k(page, 'card-face').click();
  await expect(front(page).locator('.wl-card')).toHaveAttribute('data-flip', 'true');
  expect(await focused(page)).toBe('card-turn');
  await expect(front(page).locator('.wl-back .wl-pan')).toHaveText('•••• •••• •••• 7730');
  await k(page, 'card-num').click();
  await expect(k(page, 'card-num')).toHaveAttribute('aria-pressed', 'true');
  await expect(front(page).locator('.wl-back .wl-pan')).toHaveText('5312 7704 2289 7730');
  await expect(front(page).locator('.wl-back')).toContainText('642');
  await k(page, 'card-turn').click();
  await expect(front(page).locator('.wl-card')).toHaveAttribute('data-flip', 'false');
  expect(await focused(page)).toBe('card-face');
  // The eye hides the balance (and says so to a screen reader), then shows it again.
  await expect(balance(page)).toHaveText('18,450.75');
  await k(page, 'eye').click();
  await expect(k(page, 'eye')).toHaveAttribute('aria-pressed', 'true');
  await expect(balance(page)).toHaveText('••••••');
  await expect(cur(page, '.wl-big .wl-sr')).toHaveText(AR.balance[3]);
  await k(page, 'eye').click();
  await expect(balance(page)).toHaveText('18,450.75');
  expect(errors).toEqual([]);
});

test('sending money: a contact by search, the pad checks the amount as typed, a note, the review, a face scan, «Sent», the receipt; the balance follows', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  const S = AR.send;
  await k(page, 'act-send').click();
  await expect(cur(page, '.ios-nav-title')).toHaveText(S.title);
  expect(await focused(page)).toBe('c-q');
  await expect(scene(page, '.ios-tabbar')).toHaveCount(0);
  await expect(cur(page, '[data-k^="recent-"]')).toHaveCount(4);
  await k(page, 'c-q').fill('ريم');
  await expect(cur(page, '[data-k^="contact-"]')).toHaveCount(1);
  await expect(cur(page, '[data-k^="recent-"]')).toHaveCount(0);
  expect(await focused(page)).toBe('c-q');
  await k(page, 'c-q').fill('شخص غير موجود');
  await expect(cur(page, '.wl-empty')).toContainText(S.none[0]);
  await k(page, 'c-q-clear').click();
  expect(await focused(page)).toBe('c-q');
  await expect(cur(page, '[data-k^="contact-"]')).toHaveCount(6);
  await k(page, 'contact-1').click();
  // The amount: formatted as it is typed; over the limit, over the balance, the minimum, two decimals.
  const amount = cur(page, '.wl-amount > span');
  const err = cur(page, '#wl-amount-err');
  await expect(cur(page, '.wl-to')).toContainText(AR.contacts[1][0]);
  await expect(k(page, 'amount-next')).toBeDisabled();
  for (const d of '12000') await k(page, `key-${d}`).click();
  await expect(amount).toHaveText('12,000');
  await expect.poll(() => said(err)).toBe(fill(S.errors[1], { money: sar('10,000') }));
  await expect(k(page, 'amount-next')).toBeDisabled();
  await k(page, 'key-0').click();
  await expect(amount).toHaveText('120,000');
  await expect(err).toHaveText(S.errors[0]);
  for (let i = 0; i < 6; i++) await k(page, 'key-del').click();
  await expect(amount).toHaveText('0');
  await expect(cur(page, '.wl-amount')).toHaveAttribute('data-empty', 'true');
  await k(page, 'key-dot').click();
  await k(page, 'key-5').click();
  await expect(amount).toHaveText('0.5');
  await k(page, 'amount-next').click();
  await expect.poll(() => said(err)).toBe(fill(S.errors[2], { money: sar('1') }));
  await expect(cur(page, '.ios-nav-title')).toHaveText(S.amount);
  for (let i = 0; i < 3; i++) await k(page, 'key-del').click();
  // The phone's keyboard types on the pad too.
  await page.keyboard.type('250.555');
  await expect(amount).toHaveText('250.55');
  await expect(err).toHaveText(S.errors[3]);
  await page.keyboard.press('Backspace');
  await page.keyboard.press('Backspace');
  await page.keyboard.press('Backspace');
  await expect(amount).toHaveText('250');
  await expect(err).toHaveText('');
  await k(page, 'amount-next').click();
  // A note (counted) and the purpose (a radio group).
  await expect(cur(page, '.ios-nav-title')).toHaveText(S.note);
  expect(await focused(page)).toBe('back');
  const note = 'حصتي من العشاء';
  await k(page, 'note').fill(note);
  await expect(cur(page, '#wl-note-count')).toHaveText(fill(S.count, { n: note.length, max: 60 }));
  await k(page, 'purpose-0').focus();
  await page.keyboard.press('ArrowDown');
  await expect(k(page, 'purpose-1')).toHaveAttribute('aria-checked', 'true');
  expect(await focused(page)).toBe('purpose-1');
  await k(page, 'note-next').click();
  // The review, then the face scan, then «Sent» with a banner.
  await expect(cur(page, '.ios-nav-title')).toHaveText(S.review);
  await expect(cur(page, '.wl-hero')).toContainText('250.00');
  await expect(cur(page, '.ios-list')).toContainText(note);
  await expect(cur(page, '.ios-list')).toContainText(S.purposes[1]);
  await k(page, 'confirm').click();
  await expect(scene(page, '.wl-auth')).toContainText(AR.auth[2]);
  await expect(scene(page, '.wl-auth')).toContainText(AR.auth[1]);
  await expect(cur(page, '.wl-done h2')).toHaveText(S.done);
  expect(await focused(page)).toBe('receipt');
  await expect
    .poll(() => said(banner(page)))
    .toContain(fill(AR.banner.sent, { money: sar('250'), name: AR.contacts[1][0] }));
  // The receipt sheet and its share sheet (Esc goes back to the receipt).
  await k(page, 'receipt').click();
  const sheet = scene(page, '.ios-sheet');
  await expect(sheet).toHaveAttribute('role', 'dialog');
  await expect(sheet).toHaveAccessibleName(AR.receipt.title);
  await expect(sheet.locator('.ios-grabber')).toBeVisible();
  await expect(sheet).toContainText(note);
  expect(await focused(page)).toBe('receipt-close');
  await k(page, 'receipt-share').click();
  const share = scene(page, '.wl-actions');
  await expect(share).toHaveAccessibleName(AR.receipt.shareTitle);
  expect(await focused(page)).toBe('share-0');
  await page.keyboard.press('Escape');
  await expect(sheet).toHaveAccessibleName(AR.receipt.title);
  expect(await focused(page)).toBe('receipt-share');
  await k(page, 'receipt-share').click();
  await k(page, 'share-2').click();
  await expect(scene(page, '.ios-sheet, .wl-actions')).toHaveCount(0);
  await expect(banner(page)).toContainText(AR.banner.shared[2]);
  expect(await focused(page)).toBe('receipt');
  // Done: Home, the balance less the transfer, the transfer first in the list.
  await k(page, 'finish').click();
  await expect(balance(page)).toHaveText('18,200.75');
  expect(await focused(page)).toBe('act-send');
  await expect(cur(page, '.wl-tx').first()).toContainText(fill(AR.to, { name: AR.contacts[1][0] }));
  await expect(cur(page, '.wl-tx').first()).toContainText('250.00');
  // Its details offer the receipt again.
  await cur(page, '.wl-tx').first().click();
  await expect(k(page, 'tx-receipt')).toBeVisible();
  await expect(k(page, 'split')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('request money, top up and pay bills: each sheet checks what it needs; the balance follows', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  const sheet = scene(page, '.ios-sheet');
  // Request: someone, then an amount (typed in either digits).
  await k(page, 'act-request').click();
  await expect(sheet).toHaveAccessibleName(AR.request.title);
  expect(await focused(page)).toBe('rq-0');
  await k(page, 'rq-send').click();
  await expect(sheet.locator('#wl-rq-err')).toHaveText(AR.request.errors[0]);
  await k(page, 'rq-1').click();
  await expect(k(page, 'rq-1')).toHaveAttribute('aria-checked', 'true');
  await k(page, 'rq-send').click();
  await expect
    .poll(() => said(sheet.locator('#wl-rq-err')))
    .toBe(fill(AR.request.errors[1], { a: sar('1'), b: sar('10,000') }));
  expect(await focused(page)).toBe('rq-amount');
  await expect(k(page, 'rq-amount')).toHaveAttribute('aria-invalid', 'true');
  await k(page, 'rq-amount').fill('١٥٠');
  await k(page, 'rq-send').click();
  await expect(sheet).toHaveCount(0);
  await expect
    .poll(() => said(banner(page)))
    .toContain(fill(AR.banner.requested, { money: sar('150'), name: AR.contacts[1][0] }));
  expect(await focused(page)).toBe('act-request');
  // Top up 500 from the card: a face scan, the balance up.
  await k(page, 'act-topup').click();
  await expect(sheet).toHaveAccessibleName(AR.topup.title);
  await expect(k(page, 'tp-amt-1')).toHaveAttribute('aria-checked', 'true');
  await k(page, 'tp-amt-2').click();
  await expect.poll(() => said(k(page, 'tp-go'))).toContain(fill(AR.topup.go, { money: sar('500') }));
  await k(page, 'tp-go').click();
  await scan(page);
  await expect(sheet).toHaveCount(0);
  await expect(balance(page)).toHaveText('18,950.75');
  await expect.poll(() => said(banner(page))).toContain(fill(AR.banner.topup, { money: sar('500') }));
  // Bills: the water bill is chosen; add the internet; pay both.
  await k(page, 'act-bills').click();
  await expect(sheet).toHaveAccessibleName(AR.bills.title);
  await expect(k(page, 'bill-0')).toHaveAttribute('aria-checked', 'true');
  await k(page, 'bill-1').click();
  await expect(k(page, 'bill-1')).toHaveAttribute('aria-checked', 'true');
  await expect.poll(() => said(k(page, 'bl-pay'))).toContain(fill(AR.bills.pay, { money: sar('326.40') }));
  await k(page, 'bl-pay').click();
  await scan(page);
  await expect(balance(page)).toHaveText('18,624.35');
  await expect.poll(() => said(banner(page))).toContain(fill(AR.banner.paid, { money: sar('326.40') }));
  await k(page, 'act-bills').click();
  await expect(k(page, 'bill-0')).toBeDisabled();
  await expect(k(page, 'bill-0')).toContainText(AR.bills.paid);
  await expect(k(page, 'bl-pay')).toBeDisabled();
  await page.keyboard.press('Escape');
  await expect(sheet).toHaveCount(0);
  expect(await focused(page)).toBe('act-bills');
  expect(errors).toEqual([]);
});

test('cards: freezing frosts the card (switch and key), switches switch, a limit slides, the PIN shows after an alert, the phone wallet', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  const C = AR.cardsTab;
  await k(page, 'tab-1').click();
  await expect(k(page, 'pick-0')).toHaveAttribute('aria-pressed', 'true');
  await expect(cur(page, '.wl-frost')).toHaveCount(0);
  await k(page, 'sw-freeze').click();
  await expect(k(page, 'sw-freeze')).toHaveAttribute('aria-checked', 'true');
  await expect(cur(page, '.wl-big-card .wl-frost')).toBeVisible();
  await expect(cur(page, '.wl-big-card .wl-frost')).toContainText(AR.cards.frozen);
  await expect(k(page, 'q-freeze')).toHaveAttribute('aria-pressed', 'true');
  await expect(cur(page, '.ios-foot').first()).toHaveText(C.frozenFoot);
  await expect(banner(page)).toContainText(fill(AR.banner.frozen, { card: AR.cards.items[0][0] }));
  await expect(k(page, 'card-face')).toHaveAccessibleName(new RegExp(AR.cards.frozen));
  // The deck on Home shows the frost too.
  await k(page, 'tab-0').click();
  await expect(front(page).locator('.wl-frost')).toBeVisible();
  await k(page, 'tab-1').click();
  await k(page, 'q-freeze').click();
  await expect(k(page, 'sw-freeze')).toHaveAttribute('aria-checked', 'false');
  await expect(cur(page, '.wl-frost')).toHaveCount(0);
  await expect(banner(page)).toContainText(fill(AR.banner.unfrozen, { card: AR.cards.items[0][0] }));
  await k(page, 'sw-online').click();
  await expect(k(page, 'sw-online')).toHaveAttribute('aria-checked', 'false');
  // A daily limit slides (the keyboard moves it too).
  await k(page, 'limit-0').focus();
  await page.keyboard.press('End');
  await expect.poll(() => said(cur(page, 'output[for="wl-limit-0"]'))).toBe(sar('20,000'));
  await expect(banner(page)).toContainText(fill(AR.banner.limits, { card: AR.cards.items[0][0] }));
  await expect(k(page, 'limit-0')).toHaveAttribute('aria-valuetext', '20,000 ر.س');
  // The PIN: an alert first (Cancel gives the focus back), then a face scan, then the digits.
  await k(page, 'pin').click();
  const alert = scene(page, '.ios-alert');
  await expect(alert).toHaveAttribute('role', 'alertdialog');
  await expect(alert.locator('h3')).toHaveText(C.pinAlert[0]);
  expect(await focused(page)).toBe('pin-cancel');
  await k(page, 'pin-cancel').click();
  await expect(alert).toHaveCount(0);
  expect(await focused(page)).toBe('pin');
  await k(page, 'pin').click();
  await k(page, 'pin-show').click();
  await scan(page);
  await expect(cur(page, '.wl-pin-code')).toHaveText('4072');
  await expect(k(page, 'pin')).toContainText(/يختفي بعد/);
  // The phone wallet: three steps in a sheet.
  await k(page, 'wallet').click();
  const sheet = scene(page, '.ios-sheet');
  await expect(sheet).toHaveAccessibleName(AR.wallet.title);
  await expect(sheet).toContainText(AR.wallet.steps[0][0]);
  expect(await focused(page)).toBe('w-next');
  await k(page, 'w-next').click();
  await expect(sheet).toContainText(AR.wallet.steps[1][0]);
  await expect(sheet).toContainText(AR.wallet.steps[2][0]);
  expect(await focused(page)).toBe('w-done');
  await k(page, 'w-done').click();
  await expect(sheet).toHaveCount(0);
  await expect(k(page, 'wallet')).toContainText(C.wallet[1]);
  await expect(k(page, 'q-wallet')).toBeDisabled();
  await expect(banner(page)).toContainText(fill(AR.banner.wallet, { card: AR.cards.items[0][0] }));
  // Each card keeps its own settings; the credit card shows what is left of its limit.
  await k(page, 'pick-1').click();
  await expect(k(page, 'pick-1')).toHaveAttribute('aria-pressed', 'true');
  await expect(k(page, 'sw-online')).toHaveAttribute('aria-checked', 'true');
  await expect
    .poll(() => said(cur(page, '.wl-credit')))
    .toContain(fill(C.credit, { a: sar('11,760'), b: sar('15,000') }));
  await expect(k(page, 'wallet')).toContainText(C.wallet[0]);
  expect(errors).toEqual([]);
});

test('activity: the search and the chips filter; a move pushes its details with a map; split and report; back', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'tab-2').click();
  await expect(rows(page)).toHaveCount(11);
  await k(page, 'chip-1').click();
  await expect(k(page, 'chip-1')).toHaveAttribute('aria-pressed', 'true');
  await expect(rows(page)).toHaveCount(2);
  await k(page, 'chip-2').click();
  await expect(rows(page)).toHaveCount(8);
  await k(page, 'chip-3').click();
  await expect(rows(page)).toHaveCount(2);
  await k(page, 'chip-0').click();
  await k(page, 'a-q').fill('قهوة');
  await expect(rows(page)).toHaveCount(1);
  await k(page, 'a-q').fill('لا شيء بهذا الاسم');
  await expect(cur(page, '.wl-empty')).toContainText(AR.activity.empty[0]);
  await k(page, 'a-q-clear').click();
  expect(await focused(page)).toBe('a-q');
  await expect(rows(page)).toHaveCount(11);
  // The details: pushed with a back key, the place on a map.
  await k(page, 'tx-3').click();
  await expect(cur(page, '.ios-nav-title')).toHaveText(AR.tx.title);
  expect(await focused(page)).toBe('back');
  await expect(k(page, 'back')).toHaveAccessibleName(AR.back);
  // The back key itself is not turned (only its chevron points back): the card's back face has its own class.
  expect(await k(page, 'back').evaluate((b) => getComputedStyle(b).transform)).toBe('none');
  await expect(cur(page, '.wl-hero')).toContainText(AR.txs[2][0]);
  await expect(cur(page, '.wl-map')).toHaveAttribute('role', 'img');
  await expect(cur(page, '.wl-map')).toHaveAccessibleName(fill(AR.tx.map, { name: AR.txs[2][0] }));
  await expect(cur(page, '.wl-map-label')).toHaveText(AR.txs[2][1]);
  // Split it: nobody chosen says so; two friends, a share each.
  await k(page, 'split').click();
  const sheet = scene(page, '.ios-sheet');
  await expect(sheet).toHaveAccessibleName(AR.split.title);
  await k(page, 'split-send').click();
  await expect(sheet.locator('#wl-split-say')).toHaveText(AR.split.pickFirst);
  await k(page, 'split-1').click();
  await k(page, 'split-3').click();
  await expect(k(page, 'split-3')).toHaveAttribute('aria-pressed', 'true');
  await expect.poll(() => said(sheet.locator('#wl-split-say'))).toBe(fill(AR.split.each, { money: sar('62.17') }));
  await k(page, 'split-send').click();
  await expect(sheet).toHaveCount(0);
  await expect.poll(() => said(banner(page))).toContain(fill(AR.banner.split, { money: sar('62.17') }));
  await expect.poll(() => said(k(page, 'split'))).toBe(fill(AR.tx.splitDone, { money: sar('62.17') }));
  // Report a problem: a reason is needed; then «sending», then the report's number.
  await k(page, 'report').click();
  await expect(sheet).toHaveAccessibleName(AR.report.title);
  await k(page, 'report-send').click();
  await expect(sheet.locator('#wl-report-err')).toHaveText(AR.report.need);
  expect(await focused(page)).toBe('reason-0');
  await k(page, 'reason-1').click();
  await expect(k(page, 'reason-1')).toHaveAttribute('aria-checked', 'true');
  await k(page, 'report-text').fill('ظهرت العملية مرتين في نفس الدقيقة.');
  await k(page, 'report-send').click();
  await expect(sheet).toContainText(AR.report.sending);
  await expect(sheet).toHaveCount(0);
  await expect(banner(page)).toContainText(fill(AR.banner.report, { n: '48216' }));
  await expect(k(page, 'report')).toHaveText(fill(AR.tx.reported, { n: '48216' }));
  // Back: the list again, the focus on the move.
  await k(page, 'back').click();
  await expect(large(page)).toHaveText(AR.activity.title);
  expect(await focused(page)).toBe('tx-3');
  // «See all» on Home and «See your spending» open the list with their filter.
  await k(page, 'tab-0').click();
  await k(page, 'see-spending').click();
  await expect(k(page, 'chip-2')).toHaveAttribute('aria-pressed', 'true');
  expect(errors).toEqual([]);
});

test('profile: switches switch, the look and the language are pushed lists, signing out asks first; a face scan opens Home', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  const P = AR.profile;
  await k(page, 'bell').click();
  await expect(cur(page, '.ios-nav-title')).toHaveText(AR.notifs.title);
  await k(page, 'back').click();
  await expect(k(page, 'bell').locator('.wl-ping')).toHaveCount(0);
  await k(page, 'me').click();
  await expect(large(page)).toHaveText(P.title);
  await expect(k(page, 'tab-3')).toHaveAttribute('aria-current', 'page');
  await k(page, 'pref-push').click();
  await expect(k(page, 'pref-push')).toHaveAttribute('aria-checked', 'false');
  await expect(k(page, 'pref-push')).toHaveAccessibleName(P.notif[0][0]);
  // Hiding the balance here hides it on Home.
  await k(page, 'pref-hide').click();
  await k(page, 'tab-0').click();
  await expect(balance(page)).toHaveText('••••••');
  await k(page, 'tab-3').click();
  await k(page, 'pref-hide').click();
  // The look: a pushed list whose choice changes the example's mode.
  await k(page, 'pref-look').click();
  await expect(cur(page, '.ios-nav-title')).toHaveText(P.look);
  await k(page, 'look-2').click();
  await expect(page.locator('#preview .scene')).toHaveAttribute('data-mode', 'dark');
  await expect(k(page, 'look-2')).toHaveAttribute('aria-checked', 'true');
  await k(page, 'back').click();
  await expect(k(page, 'pref-look')).toContainText(P.looks[2]);
  // The language: the example speaks English, then Arabic again.
  await k(page, 'pref-lang').click();
  await k(page, 'lang-1').click();
  await expect(page.locator('#preview .scene')).toHaveAttribute('lang', 'en');
  await expect(k(page, 'lang-1')).toHaveAttribute('aria-checked', 'true');
  await k(page, 'lang-0').click();
  await expect(page.locator('#preview .scene')).toHaveAttribute('lang', 'ar');
  await k(page, 'back').click();
  // Signing out: an alert (Cancel gives the focus back), then the locked screen.
  await k(page, 'sign-out').click();
  const alert = scene(page, '.ios-alert');
  await expect(alert).toHaveAttribute('role', 'alertdialog');
  await expect(alert.locator('h3')).toHaveText(P.outAlert[0]);
  expect(await focused(page)).toBe('out-cancel');
  await k(page, 'out-cancel').click();
  await expect(alert).toHaveCount(0);
  expect(await focused(page)).toBe('sign-out');
  await k(page, 'sign-out').click();
  await k(page, 'out-confirm').click();
  await expect(cur(page, '.wl-out h2')).toHaveText(fill(AR.out.hello, { name: AR.hello[1] }));
  await expect(scene(page, '.ios-tabbar')).toHaveCount(0);
  await expect(banner(page)).toContainText(AR.banner.out);
  expect(await focused(page)).toBe('sign-in');
  await k(page, 'sign-in').click();
  await scan(page);
  await expect(k(page, 'tab-0')).toHaveAttribute('aria-current', 'page');
  await expect(banner(page)).toContainText(fill(AR.banner.welcome, { name: AR.hello[1] }));
  // Without the face scan, sending asks for a plain confirmation.
  await k(page, 'tab-3').click();
  await k(page, 'pref-face').click();
  await k(page, 'tab-0').click();
  await k(page, 'act-send').click();
  await k(page, 'contact-0').click();
  await k(page, 'key-5').click();
  await k(page, 'amount-next').click();
  await k(page, 'note-next').click();
  await expect(k(page, 'confirm')).toHaveText(AR.send.confirm[1]);
  expect(errors).toEqual([]);
});

test('what the user did survives a new identity and a language switch; English reads its own text', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'dot-1').click();
  await k(page, 'eye').click();
  await k(page, 'tab-2').click();
  await k(page, 'chip-1').click();
  await page.locator('[data-identity="warm-friendly"]').click();
  await expect(k(page, 'chip-1')).toHaveAttribute('aria-pressed', 'true');
  await page.locator('[data-preview-lang="en"]').click();
  await expect(large(page)).toHaveText(EN.activity.title);
  await expect(rows(page)).toHaveCount(2);
  await k(page, 'tab-0').click();
  await expect(front(page)).toHaveAttribute('data-i', '1');
  await expect(balance(page)).toHaveText('••••••');
  await expect(k(page, 'tab-1')).toHaveAccessibleName(new RegExp(EN.tabs[1]));
  const name = await page.evaluate(() => window.Hawiya.state.identity().name);
  const text = (
    await page.evaluate(() => document.getElementById('preview').shadowRoot.querySelector('.scene').innerText)
  )
    .split(name)
    .join('');
  expect(text).not.toMatch(/[؀-ۿ]/);
  expect(errors).toEqual([]);
});

for (const shell of [null, 'shell-android', 'shell-unified'])
  test(`at phone width the open states fit, in both languages${shell ? ': ' + shell : ''}`, async ({ page }) => {
    test.setTimeout(120000);
    const errors = watchErrors(page);
    await open(page, 375, 800);
    if (shell) await useShell(page, shell);
    const seen = [];
    const at = async (lang, name) => seen.push([lang, name, await fits(page)]);
    for (const lang of ['ar', 'en']) {
      await page.locator(`[data-preview-lang="${lang}"]`).click();
      await page.evaluate(() => window.Hawiya.preview.reset('wallet'));
      await at(lang, 'home');
      await k(page, 'card-face').click();
      await k(page, 'card-num').click();
      await at(lang, 'card back');
      await k(page, 'card-turn').click();
      await k(page, 'act-send').click();
      await at(lang, 'contacts');
      await k(page, 'contact-3').click();
      for (const d of '1234567') await k(page, `key-${d}`).click();
      await at(lang, 'amount, too much');
      for (let i = 0; i < 6; i++) await k(page, 'key-del').click();
      await k(page, 'quick-2').click();
      await k(page, 'amount-next').click();
      await k(page, 'note').fill('Dinner at the corner place, with the whole team');
      await at(lang, 'note');
      await k(page, 'note-next').click();
      await at(lang, 'review');
      await k(page, 'confirm').click();
      await expect(scene(page, '.wl-auth')).toBeVisible();
      await at(lang, 'face scan');
      await k(page, 'receipt').click();
      await at(lang, 'receipt');
      await k(page, 'receipt-share').click();
      await at(lang, 'share');
      await k(page, 'share-cancel').click();
      await page.keyboard.press('Escape');
      await at(lang, 'sent');
      await k(page, 'finish').click();
      await k(page, 'act-request').click();
      await k(page, 'rq-send').click();
      await at(lang, 'request');
      await page.keyboard.press('Escape');
      await k(page, 'act-topup').click();
      await at(lang, 'top up');
      await page.keyboard.press('Escape');
      await k(page, 'act-bills').click();
      await at(lang, 'bills');
      await page.keyboard.press('Escape');
      await k(page, 'bell').click();
      await at(lang, 'notifications');
      await k(page, 'back').click();
      await k(page, 'tab-1').click();
      await k(page, 'sw-freeze').click();
      await at(lang, 'cards, frozen');
      await k(page, 'pin').click();
      await at(lang, 'pin alert');
      await k(page, 'pin-cancel').click();
      await k(page, 'wallet').click();
      await at(lang, 'phone wallet');
      await page.keyboard.press('Escape');
      await k(page, 'pick-1').click();
      await at(lang, 'credit card');
      await k(page, 'tab-2').click();
      await at(lang, 'activity');
      // The first load stands in for the moves for a moment; then the moves themselves are measured.
      await expect(scene(page, '.app-skel')).toHaveCount(0);
      await at(lang, 'activity, loaded');
      await k(page, 'tx-7').click();
      await at(lang, 'details');
      await k(page, 'split').click();
      await k(page, 'split-0').click();
      await at(lang, 'split');
      await page.keyboard.press('Escape');
      await k(page, 'report').click();
      await k(page, 'report-send').click();
      await at(lang, 'report');
      await page.keyboard.press('Escape');
      await k(page, 'back').click();
      await k(page, 'tab-3').click();
      await at(lang, 'profile');
      await k(page, 'sign-out').click();
      await at(lang, 'sign-out alert');
      await k(page, 'out-confirm').click();
      await at(lang, 'signed out');
    }
    expect(seen.filter((s) => s[2].outside > 0 || s[2].sideways > 1)).toEqual([]);
    expect(errors).toEqual([]);
  });

test('amounts, dates and the phone number follow the identity’s locale', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  const locale = (template) =>
    page.evaluate((t) => {
      window.Hawiya.state.change((c) => {
        c.selections.locale = { template: t };
      });
    }, template);
  // The starting identity: the riyal sign next to the balance, Gregorian dates, +966 numbers.
  await expect(cur(page, '.wl-big svg.hw-riyal')).toHaveCount(1);
  await k(page, 'tab-2').click();
  const day = cur(page, '.ios-caption').filter({ hasText: 'الخميس' });
  await expect(day).toHaveText('الخميس، 27 نوفمبر');
  // The classic Saudi locale: the Hijri calendar, Eastern Arabic digits, «ر.س» and local numbers.
  await locale('locale-sa-classic');
  await expect(day).toHaveText('الخميس، ٦ جمادى الآخرة');
  await k(page, 'tab-0').click();
  await expect(cur(page, '.wl-big svg.hw-riyal')).toHaveCount(0);
  await expect(cur(page, '.wl-big small')).toHaveText('ر.س');
  await k(page, 'tab-3').click();
  await expect(cur(page, '.hw-tel')).toHaveText('٠٥٥ ••• ٤٤١٧');
  await locale('locale-sa-modern');
  await expect(cur(page, '.hw-tel')).toHaveText('+966 55 ••• 4417');
  expect(errors).toEqual([]);
});

// Add-ons batch 6, part C: the example follows the identity's app shell («شكل تطبيق الجوال»).
test('on Android: a Material 3 wallet, its top app bar, navigation bar and floating «Send», bottom sheets, a dialog', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await useShell(page, 'shell-android');
  await expect(scene(page, '.dv-phone.dv-droid .md-screen.wl-screen')).toHaveCount(1);
  await expect(scene(page, '.ios-screen, .ios-tabbar, .ios-nav')).toHaveCount(0);
  await expect(cur(page, '.md-topbar h1')).toHaveText(AR.hello[0].replace('{name}', AR.hello[1]));
  await expect(scene(page, '.md-navbar [aria-current="page"]')).toHaveAttribute('data-k', 'tab-0');
  // The floating key starts sending money, like Home's «Send».
  await expect(k(page, 'fab-send')).toHaveClass(/md-fab/);
  await k(page, 'fab-send').click();
  await expect(cur(page, '.md-topbar h1')).toHaveText(AR.send.title);
  await expect(k(page, 'back')).toHaveClass(/md-icon-btn/);
  await expect(scene(page, '.md-navbar')).toHaveCount(0);
  await k(page, 'back').click();
  // Sheets are Material's bottom sheets (a handle, their own scrim); the share sheet is a list.
  await k(page, 'act-topup').click();
  const sheet = scene(page, '.md-sheet');
  await expect(sheet).toHaveAttribute('role', 'dialog');
  await expect(sheet.locator('.md-handle')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(sheet).toHaveCount(0);
  // The cards: Material's switches; the PIN asks in a Material dialog.
  await k(page, 'tab-1').click();
  await expect(scene(page, '[data-k="sw-online"].md-switch .md-switch-thumb')).toHaveCount(1);
  await k(page, 'pin').click();
  const dialog = scene(page, '.md-dialog');
  await expect(dialog).toHaveAttribute('role', 'alertdialog');
  await expect(dialog.locator('h2')).toHaveText(AR.cardsTab.pinAlert[0]);
  await k(page, 'pin-cancel').click();
  await expect(dialog).toHaveCount(0);
  // A move's receipt and its share sheet, then a snackbar.
  await k(page, 'tab-2').click();
  await k(page, 'tx-4').click();
  await k(page, 'tx-receipt').click();
  await k(page, 'receipt-share').click();
  await expect(scene(page, '.md-sheet .md-list [data-k="share-2"]')).toHaveText(AR.receipt.ways[2]);
  await k(page, 'share-2').click();
  await expect(scene(page, '.md-snackbar')).toContainText(AR.banner.shared[2]);
  expect(errors).toEqual([]);
});

test('the unified look: the identity’s own shapes in the iPhone, a centered header, card lists, a card sheet', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await useShell(page, 'shell-unified');
  await expect(scene(page, '.dv-phone:not(.dv-droid) .md-screen.un-screen')).toHaveCount(1);
  await expect(cur(page, '.md-topbar[data-size="center"]')).toHaveCount(1);
  await k(page, 'tab-2').click();
  await expect(cur(page, '.wl-results .wl-list').first()).toHaveAttribute('data-style', 'cards');
  await k(page, 'tab-0').click();
  await k(page, 'act-bills').click();
  await expect(scene(page, '.md-sheet')).toHaveAttribute('data-kind', 'card');
  expect(errors).toEqual([]);
});

test('swipe and refresh follow the app shell: a move’s actions by swipe or «⋯»; a pull or its key syncs', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'tab-2').click();
  // «⋯» on a spending move shows its actions: split and report (no receipt: not a transfer).
  await k(page, 'row-7-more').click();
  await expect(k(page, 'row-7-more')).toHaveAttribute('aria-expanded', 'true');
  expect(await focused(page)).toBe('row-7-act-0');
  await expect(k(page, 'row-7-act-0')).toHaveText(AR.tx.swipe[1]);
  await expect(k(page, 'row-7-act-1')).toHaveText(AR.tx.swipe[2]);
  await k(page, 'row-7-act-1').click();
  await expect(scene(page, '.ios-sheet')).toBeVisible();
  expect(await focused(page)).toBe('reason-0');
  await page.keyboard.press('Escape');
  await expect(scene(page, '.ios-sheet')).toHaveCount(0);
  // A swipe toward the start of a transfer shows its receipt first; Esc hides the actions.
  await cur(page, '[data-scroll="activity"]').evaluate((n) => (n.scrollTop = 0));
  const row = cur(page, '[data-k="tx-4"]');
  const b = await row.boundingBox();
  const y = b.y + b.height / 2;
  await page.mouse.move(b.x + b.width / 2, y);
  await page.mouse.down();
  for (let i = 1; i <= 8; i++) await page.mouse.move(b.x + b.width / 2 + i * 25, y);
  await page.mouse.up();
  await expect(k(page, 'row-4-more')).toHaveAttribute('aria-expanded', 'true');
  await expect(k(page, 'row-4-act-0')).toHaveText(AR.tx.swipe[0]);
  await k(page, 'row-4-act-0').focus();
  await page.keyboard.press('Escape');
  await expect(k(page, 'row-4-more')).toHaveAttribute('aria-expanded', 'false');
  // Pulling the moves down (or the «Refresh» key) syncs them.
  await k(page, 'activity-refresh').focus();
  await page.keyboard.press('Enter');
  await expect(cur(page, '[data-scroll="activity"]')).toHaveAttribute('data-pull', 'busy');
  await expect(banner(page)).toContainText(AR.banner.synced);
  await expect(cur(page, '[data-scroll="activity"]')).toHaveAttribute('data-pull', 'idle');
  // «بسيط»: no swipe and no refresh; the rows open their details as before.
  await useShell(page, 'shell-simple');
  await expect(k(page, 'row-7-more')).toHaveCount(0);
  await expect(k(page, 'activity-refresh')).toHaveCount(0);
  await k(page, 'tx-7').click();
  await expect(cur(page, '.ios-nav-title')).toHaveText(AR.tx.title);
  expect(errors).toEqual([]);
});
