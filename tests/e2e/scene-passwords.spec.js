// The «passwords» example works like a real password manager extension in a browser (owner's request, 2026-11-30:
// five examples per project type, «an experience close to 100%»; picker/scenes/passwords.js on the device kit): the
// popup opens locked and unlocks with the sample phrase or the fingerprint; the bank's sign-in page fills from the
// inline menu; the shop's sign-up page takes a strong password and the bar under the toolbar saves the login; the
// generator, the item's details (copy, the clipboard countdown, reveal, edit, delete with undo), the security report
// and the settings work; the vault page adds items with checks, imports with a progress bar, asks before an export
// and counts down its two-step codes; the browser's tabs, back and forward, address field and menus work. What the
// user did stays through a new identity and a language switch, and every opened state fits a phone.
'use strict';
const { test, expect } = require('./stage-test.js');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { pathToFileURL } = require('url');

const PAGE = pathToFileURL(path.join(__dirname, '../../picker/index.html')).href;
const box = { self: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../../picker/scenes/passwords.js'), 'utf8'), box);
const TEXT = box.self.Hawiya.scenes.passwords.text;
const AR = TEXT.ar;
const EN = TEXT.en;
const locale = require('../../picker/js/core/locale.js');
// The menu bar: the system's menu (0), the browser's (1), then File (2), Edit (3), View (4) and History (5).
const FILE = 2;
const VIEW = 4;
const HISTORY = 5;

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
// Opened like a user: the project type first, then its example.
async function open(page, width = 1440, height = 900, lang = 'ar') {
  await page.setViewportSize({ width, height });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.route('https://fonts.googleapis.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'text/css', body: '' })
  );
  await page.goto(PAGE);
  await page.locator('#project-type').selectOption('browser-extension');
  await page.locator('[data-preview-scene="passwords"]').click();
  await page.locator(`[data-preview-lang="${lang}"]`).click();
}
// A template of a setting element not in the starter data (the extension's look and pages).
async function choose(page, element, template) {
  const ok = await page.evaluate(
    async ([e, t]) => {
      await window.Hawiya.library.load(e);
      return window.Hawiya.state.change((c) => (c.selections[e] = { template: t }), [e]);
    },
    [element, template]
  );
  expect(ok).toBe(true);
}
const k = (page, key) => page.locator(`#preview [data-k="${key}"]`);
const scene = (page, css) => page.locator(`#preview .scene ${css}`);
const focused = (page) =>
  page.evaluate(() => {
    const a = document.getElementById('preview').shadowRoot.activeElement;
    return a ? a.getAttribute('data-k') : null;
  });
// The popup starts closed: the extension's key opens it.
async function unlock(page, T = AR) {
  if (!(await page.locator('#preview .dv-popup').count())) await k(page, 'xt-action').click();
  await k(page, 'pop-phrase').fill(T.lock.phrase);
  await k(page, 'pop-unlock').click();
  await expect(k(page, 'pop-q')).toBeVisible();
}
const fits = (page) =>
  page.evaluate(() => {
    const wrap = document.getElementById('preview').shadowRoot.querySelector('.scene');
    const r0 = wrap.getBoundingClientRect();
    let worst = 0;
    let who = '';
    wrap.querySelectorAll('*').forEach((n) => {
      const r = n.getBoundingClientRect();
      if (r.width === 0) return;
      const o = Math.max(r0.left - r.left, r.right - r0.right);
      if (o > worst) {
        worst = o;
        who = typeof n.className === 'string' ? n.className : n.tagName;
      }
    });
    const d = document.documentElement;
    return {
      outside: Math.round(worst),
      sideways: Math.max(wrap.scrollWidth - wrap.clientWidth, d.scrollWidth - d.clientWidth),
      who
    };
  });

test('the popup starts closed, opens locked: a wrong phrase is refused, the sample phrase and the fingerprint unlock, lock now locks', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  // Nothing covers the page at first: the key calls for a look and already counts the site's logins.
  await expect(scene(page, '.dv-popup')).toHaveCount(0);
  await expect(k(page, 'xt-action')).toHaveAttribute('aria-expanded', 'false');
  await expect(k(page, 'xt-action')).toHaveAttribute('data-hint', 'true');
  await expect(k(page, 'xt-action')).toHaveAttribute('data-locked', 'true');
  await expect(scene(page, '.xt-badge')).toHaveText('2');
  await expect(k(page, 'bank-hisn')).toBeVisible();
  await k(page, 'xt-action').click();
  await expect(scene(page, '.dv-popup')).toHaveCount(1);
  await expect(k(page, 'xt-action')).toHaveAttribute('aria-expanded', 'true');
  await expect(k(page, 'xt-action')).not.toHaveAttribute('data-hint', 'true');
  await expect(k(page, 'pop-phrase')).toBeFocused();
  await expect(scene(page, '.pw-pop[role="dialog"]')).toHaveAccessibleName(AR.app);
  await expect(scene(page, '.pw-lock h2')).toHaveText(AR.lock.title);
  await expect(scene(page, '.pw-lock .pw-phint')).toContainText(AR.lock.phrase);
  await expect(scene(page, '.pw-lock .pw-sample')).toHaveText(AR.lock.sample);
  // The phrase field is a text field drawn with dots, so the visitor's own browser does not offer to save it.
  await expect(k(page, 'pop-phrase')).toHaveAttribute('type', 'text');
  expect(await k(page, 'pop-phrase').evaluate((n) => getComputedStyle(n).webkitTextSecurity)).toBe('disc');
  await k(page, 'pop-unlock').click();
  await expect(scene(page, '.pw-lock .pw-err')).toHaveText(AR.lock.empty);
  await k(page, 'pop-phrase').fill('كلمة خاطئة');
  await k(page, 'pop-phrase').press('Enter');
  await expect(scene(page, '.pw-lock .pw-err')).toHaveText(AR.lock.wrong);
  await expect(k(page, 'pop-phrase')).toHaveAttribute('aria-invalid', 'true');
  expect(await focused(page)).toBe('pop-phrase');
  // «Type it for me», then unlock: the vault, the site's two logins and the key's count.
  await k(page, 'pop-useit').click();
  await expect(k(page, 'pop-phrase')).toHaveValue(AR.lock.phrase);
  await k(page, 'pop-unlock').click();
  await expect(k(page, 'pop-q')).toBeFocused();
  await expect(scene(page, '.pw-pop .pw-h').first()).toContainText('online.wahabank.example');
  await expect(k(page, 'pop-fill-waha1')).toBeVisible();
  await expect(k(page, 'pop-fill-waha2')).toBeVisible();
  await expect(scene(page, '.xt-badge')).toHaveText('2');
  await expect(k(page, 'xt-action')).toHaveAccessibleName(new RegExp(AR.ext.name));
  // Search and categories.
  await k(page, 'pop-q').fill('برق');
  await expect(scene(page, '.pw-all > li')).toHaveCount(2);
  await k(page, 'pop-clear-q').click();
  await k(page, 'pop-cat-card').click();
  await expect(k(page, 'pop-cat-card')).toHaveAttribute('aria-pressed', 'true');
  await expect(scene(page, '.pw-all > li')).toHaveCount(2);
  await k(page, 'pop-cat-all').click();
  await expect(scene(page, '.pw-all > li')).toHaveCount(14);
  // Lock now (the settings), then the fingerprint.
  await k(page, 'xt-ptab-set').click();
  await expect(k(page, 'xt-ptab-set')).toHaveAttribute('aria-selected', 'true');
  await k(page, 'set-locknow').click();
  await expect(k(page, 'pop-phrase')).toBeVisible();
  await expect(k(page, 'xt-action')).toHaveAttribute('data-locked', 'true');
  await k(page, 'pop-touch').click();
  await expect(k(page, 'pop-touch')).toHaveAttribute('aria-busy', 'true');
  await expect(k(page, 'pop-q')).toBeVisible();
  await expect(k(page, 'pop-q')).toBeFocused();
  // Esc closes the popup and the focus goes back to the extension's key; the key opens it again.
  await page.keyboard.press('Escape');
  await expect(scene(page, '.pw-pop')).toHaveCount(0);
  await expect(k(page, 'xt-action')).toBeFocused();
  await expect(k(page, 'xt-action')).toHaveAttribute('aria-expanded', 'false');
  await k(page, 'xt-action').click();
  await expect(k(page, 'pop-q')).toBeFocused();
  await expect(k(page, 'xt-action')).not.toHaveAttribute('data-hint', 'true');
  expect(errors).toEqual([]);
});

test('the sign-in page: the inline menu lists the site’s logins and fills both fields; a typed login is offered for saving', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  // Locked, the inline menu offers to unlock.
  await k(page, 'bank-hisn').click();
  await expect(scene(page, '.pw-inline')).toContainText(AR.bank.inlineLocked);
  await k(page, 'inl-unlock').click();
  await unlock(page);
  // Unlocked: the field opens the menu with the two logins; one fills both fields with a toast.
  await k(page, 'bank-user').click();
  const menu = scene(page, '.pw-inline');
  await expect(menu).toBeVisible();
  await expect(scene(page, '.pw-pop')).toHaveCount(0);
  await expect(menu.locator('.pw-opt')).toHaveCount(2);
  await expect(k(page, 'bank-hisn')).toHaveAttribute('aria-expanded', 'true');
  // The keyboard: down into the menu, Esc back to the field.
  await k(page, 'bank-user').press('ArrowDown');
  await expect(k(page, 'inl-waha1')).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(k(page, 'inl-waha2')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(menu).toHaveCount(0);
  await expect(k(page, 'bank-user')).toBeFocused();
  await k(page, 'bank-hisn').click();
  await k(page, 'inl-waha1').click();
  await expect(k(page, 'bank-user')).toHaveValue('sara.alharbi');
  await expect(k(page, 'bank-pass')).not.toHaveValue('');
  expect(await k(page, 'bank-pass').evaluate((n) => getComputedStyle(n).webkitTextSecurity)).toBe('disc');
  await expect(k(page, 'bank-user')).toHaveAttribute('data-filled', 'true');
  await expect(k(page, 'bank-pass')).toHaveAttribute('data-filled', 'true');
  await expect(scene(page, '.pw-toast')).toContainText(AR.toasts.filled);
  await expect(k(page, 'bank-go')).toBeFocused();
  // The page's own «show password».
  await k(page, 'bank-show').click();
  expect(await k(page, 'bank-pass').evaluate((n) => getComputedStyle(n).webkitTextSecurity)).toBe('none');
  // Signing in shows the accounts; a filled login is not offered again.
  await k(page, 'bank-go').click();
  await expect(scene(page, '.pw-accounts h1')).toHaveText(AR.bank.hello);
  // The balances and moves in the identity's currency (the riyal sign), the older move's day as a calendar date.
  await expect(scene(page, '.pw-balance .hw-money svg.hw-riyal')).toHaveCount(2);
  await expect(scene(page, '.pw-balance .hw-money-n').first()).toHaveText(
    locale.number(18450.75, 'ar', 'latn', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  );
  await expect(scene(page, '.pw-moves .hw-money')).toHaveCount(4);
  await expect(scene(page, '.pw-moves small').nth(2)).toHaveText(
    locale.date(new Date(2026, 10, 27), 'ar', 'latn', 'gregory', { day: 'numeric', month: 'short' })
  );
  await expect(k(page, 'dv-url')).toHaveValue('https://online.wahabank.example/accounts');
  await expect(k(page, 'dv-tab-t1')).toContainText(AR.titles.bankIn);
  await expect(scene(page, '.pw-offer')).toHaveCount(0);
  // Signed out, a login typed by hand: Hisn offers to save it, and «not now» closes the bar.
  await k(page, 'bank-out').click();
  await expect(k(page, 'bank-user')).toHaveValue('sara.alharbi');
  await k(page, 'bank-user').fill('sara.new');
  await page.keyboard.press('Escape');
  await k(page, 'bank-pass').fill('My-own-sample-1');
  await k(page, 'bank-go').click();
  await expect(scene(page, '.pw-offer')).toContainText('online.wahabank.example');
  await expect(k(page, 'offer-save')).toBeFocused();
  await k(page, 'offer-later').click();
  await expect(scene(page, '.pw-offer')).toHaveCount(0);
  // A known username with a new password: Hisn offers to update it.
  await k(page, 'bank-out').click();
  await k(page, 'bank-user').fill('sara.alharbi');
  await page.keyboard.press('Escape');
  await k(page, 'bank-pass').fill('Another-sample-2');
  await k(page, 'bank-go').click();
  await expect(scene(page, '.pw-offer')).toContainText(AR.offer.yesUpdate);
  await k(page, 'offer-save').click();
  await expect(scene(page, '.pw-toast')).toContainText(AR.toasts.updated);
  // Empty fields are refused.
  await k(page, 'bank-out').click();
  await k(page, 'bank-user').fill('');
  await page.keyboard.press('Escape');
  await k(page, 'bank-go').click();
  await expect(k(page, 'bank-user')).toHaveAttribute('aria-invalid', 'true');
  await expect(k(page, 'bank-pass')).toHaveAttribute('aria-invalid', 'true');
  expect(errors).toEqual([]);
});

test('the generator: the options change the password and its strength, copy says copied, the history keeps the old ones', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await unlock(page);
  await k(page, 'xt-ptab-gen').click();
  const out = k(page, 'gen-out');
  const level = scene(page, '.pw-genbox .pw-strength b');
  const first = await out.textContent();
  expect(first).toHaveLength(20);
  await expect(level).toHaveText(AR.gen.levels[3]);
  await k(page, 'gen-symbols').click();
  await expect(k(page, 'gen-symbols')).toHaveAttribute('aria-checked', 'false');
  const second = await out.textContent();
  expect(second).not.toBe(first);
  expect(second).toMatch(/^[A-Za-z0-9]{20}$/);
  // A shorter password, then letters only: weaker.
  await k(page, 'gen-len').fill('8');
  await expect(out).toHaveText(/^[A-Za-z0-9]{8}$/);
  await expect(scene(page, '.pw-len output')).toHaveText('8');
  await k(page, 'gen-digits').click();
  await expect(out).toHaveText(/^[A-Za-z]{8}$/);
  await expect(level).toHaveText(AR.gen.levels[0]);
  // The last kind stays on (its switch says it can't be turned off).
  await expect(k(page, 'gen-letters')).toHaveAttribute('aria-disabled', 'true');
  await k(page, 'gen-letters').click({ force: true });
  await expect(k(page, 'gen-letters')).toHaveAttribute('aria-checked', 'true');
  await expect(scene(page, '.pw-opts .pw-hint')).toHaveText(AR.gen.last);
  await k(page, 'gen-symbols').click();
  await k(page, 'gen-len').fill('32');
  await expect(level).toHaveText(AR.gen.levels[3]);
  // Again: a new one, and the old one goes to the history.
  const before = await out.textContent();
  await k(page, 'gen-again').click();
  await expect(out).not.toHaveText(before);
  await expect(scene(page, '.pw-hist > li')).toHaveCount(1);
  await expect(scene(page, '.pw-hist > li').first()).toHaveText(before);
  // Copy: «copied», and the clipboard's countdown.
  await k(page, 'gen-copy').click();
  await expect(k(page, 'gen-copy')).toHaveText(AR.pop.copied);
  await expect(k(page, 'gen-copy')).toHaveAttribute('data-done', 'true');
  await expect(scene(page, '.pw-pop .pw-pnote')).toContainText(AR.pop.clip.split('.')[0]);
  await expect(scene(page, '.pw-hist > li')).toHaveCount(2);
  await expect(k(page, 'gen-copy')).toHaveText(AR.gen.copy, { timeout: 4000 });
  await k(page, 'gen-clear').click();
  await expect(scene(page, '.pw-hist')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('an item: reveal, copy with «copied» and a clipboard countdown, a two-step code, edit with checks, delete with undo', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await unlock(page);
  await k(page, 'pop-it-barq').click();
  await expect(k(page, 'pop-back')).toBeFocused();
  await expect(scene(page, '.pw-pop .pw-dhead h2')).toHaveText(AR.items.barq.name);
  const pass = scene(page, '.pw-pop .pw-val[data-f="pass"]');
  await expect(pass).toHaveText('••••••••••');
  await k(page, 'p-show-pass').click();
  await expect(pass).toHaveText('Tm4!qZ8#cW2&yR6e');
  await expect(k(page, 'p-show-pass')).toHaveAttribute('aria-pressed', 'true');
  await k(page, 'p-copy-pass').click();
  await expect(k(page, 'p-copy-pass')).toContainText(AR.pop.copied);
  const clip = scene(page, '.pw-pop .pw-pnote');
  await expect(clip).toBeVisible();
  const left = Number(await clip.getAttribute('data-left'));
  expect(left).toBeGreaterThan(25);
  await expect.poll(async () => Number(await clip.getAttribute('data-left')), { timeout: 4000 }).toBeLessThan(left);
  // The two-step code: six digits and a ring that counts down in place.
  const code = scene(page, '.pw-pop .pw-totp');
  await expect(code.locator('.pw-code')).toHaveText(/^\d{3} \d{3}$/);
  await expect(code.locator('.pw-ring circle.pw-arc')).toHaveCount(1);
  const secs = Number(await code.getAttribute('data-left'));
  await expect.poll(async () => Number(await code.getAttribute('data-left')), { timeout: 4000 }).not.toBe(secs);
  // Edit: an empty name is refused; a new one is saved.
  await k(page, 'pop-edit').click();
  await expect(k(page, 'pe-name')).toBeFocused();
  await k(page, 'pe-name').fill('');
  await k(page, 'pe-pass').fill('');
  await k(page, 'pe-save').click();
  await expect(k(page, 'pe-name')).toHaveAttribute('aria-invalid', 'true');
  await expect(k(page, 'pe-pass')).toHaveAttribute('aria-invalid', 'true');
  await k(page, 'pe-name').fill('بريد برق الجديد');
  await k(page, 'pe-gen').click();
  await expect(k(page, 'pe-pass')).toHaveValue(/^.{20}$/);
  await k(page, 'pe-save').click();
  await expect(scene(page, '.pw-pop .pw-dhead h2')).toHaveText('بريد برق الجديد');
  await expect(scene(page, '.pw-pop .pw-pnote')).toHaveText(AR.pop.saved);
  // Open site: the address isn't one of the example's pages, so a new tab says so.
  // Delete, then undo.
  await k(page, 'pop-remove').click();
  await expect(k(page, 'pop-it-barq')).toHaveCount(0);
  await expect(scene(page, '.pw-pop .pw-pnote')).toContainText('بريد برق الجديد');
  await k(page, 'pn-undo').click();
  await expect(k(page, 'pop-it-barq')).toHaveCount(1);
  await expect(k(page, 'pop-it-barq')).toContainText('بريد برق الجديد');
  // A card: the number is hidden until it is revealed; a site that isn't in the example opens a tab that says so.
  await k(page, 'pop-it-card1').click();
  await expect(scene(page, '.pw-pop .pw-val[data-f="number"]')).toHaveText('•••• •••• •••• 1111');
  await k(page, 'p-show-number').click();
  await expect(scene(page, '.pw-pop .pw-val[data-f="number"]')).toHaveText('4111 1111 1111 1111');
  await k(page, 'pop-back').click();
  await expect(k(page, 'pop-it-card1')).toBeFocused();
  await k(page, 'pop-it-sahab').click();
  await k(page, 'p-open').click();
  await expect(scene(page, '.pw-none h1')).toHaveText(AR.none.title);
  await expect(scene(page, '.dv-tab')).toHaveCount(3);
  expect(errors).toEqual([]);
});

test('the security report: a fix changes the password, lowers the count and raises the score; the settings work', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await unlock(page);
  await k(page, 'xt-ptab-sec').click();
  // Weak: two business logins share «Waha2023», the streaming login and the gym's.
  await expect(k(page, 'pop-n-weak')).toHaveText('4');
  await expect(k(page, 'pop-n-reused')).toHaveText('4');
  await expect(k(page, 'pop-n-old')).toHaveText('3');
  const score = Number(await k(page, 'pop-score').textContent());
  await expect(k(page, 'pop-g-weak')).toHaveAttribute('aria-expanded', 'true');
  await k(page, 'pop-fix-weak-shasha').click();
  await expect(k(page, 'pop-n-weak')).toHaveText('3');
  await expect(k(page, 'pop-n-old')).toHaveText('2');
  await expect(scene(page, '.pw-pop .pw-pnote')).toContainText(AR.items.shasha.name);
  expect(Number(await k(page, 'pop-score').textContent())).toBeGreaterThan(score);
  // A reused password: both items stop being reused once one changes.
  await k(page, 'pop-g-reused').click();
  await expect(k(page, 'pop-g-reused')).toHaveAttribute('aria-expanded', 'true');
  await expect(k(page, 'pop-g-weak')).toHaveAttribute('aria-expanded', 'false');
  await k(page, 'pop-fix-reused-mizan').click();
  await expect(k(page, 'pop-n-reused')).toHaveText('2');
  // Settings: the auto-lock select and the switches.
  await k(page, 'xt-ptab-set').click();
  await k(page, 'set-lock').selectOption('3');
  await expect(k(page, 'set-lock')).toHaveValue('3');
  await expect(k(page, 'set-fill')).toHaveAttribute('aria-checked', 'false');
  await k(page, 'set-fill').click();
  await expect(k(page, 'set-fill')).toHaveAttribute('aria-checked', 'true');
  // Autofill on page load: the bank's page fills itself when it opens.
  await page.keyboard.press('Escape');
  await k(page, 'dv-reload').click();
  await expect(k(page, 'bank-user')).toHaveValue('sara.alharbi');
  await expect(scene(page, '.pw-toast')).toContainText(AR.toasts.autoFilled);
  // The inline menu can be turned off.
  await k(page, 'xt-action').click();
  await k(page, 'xt-ptab-set').click();
  await k(page, 'set-inline').click();
  await page.keyboard.press('Escape');
  await k(page, 'bank-user').click();
  await expect(scene(page, '.pw-inline')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('the sign-up page: Hisn offers a strong password; after «create account» the bar saves the login, or never', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await unlock(page);
  await k(page, 'dv-tab-t2').click();
  await expect(scene(page, '.pw-pop')).toHaveCount(0);
  await expect(k(page, 'dv-url')).toHaveValue('https://nakhla.example/signup');
  await expect(scene(page, '.xt-badge')).toHaveCount(0);
  await k(page, 'shop-go').click();
  await expect(scene(page, '.pw-shop .pw-err')).toHaveCount(3);
  await expect(k(page, 'shop-full')).toBeFocused();
  // The identity fills the name and the email (from the popup).
  await k(page, 'xt-action').click();
  await k(page, 'pop-fillid-me').click();
  await expect(k(page, 'shop-full')).toHaveValue(AR.items.me.full);
  await expect(k(page, 'shop-email')).toHaveValue('sara@barq.example');
  await expect(scene(page, '.pw-perks .hw-money')).toHaveCount(1);
  // The password field: Hisn's suggestion.
  await k(page, 'shop-pass').click();
  await expect(scene(page, '.pw-inline')).toContainText(AR.shop.suggest);
  await k(page, 'sug-use').click();
  await expect(k(page, 'shop-pass')).toHaveValue(/^.{20}$/);
  await expect(k(page, 'shop-pass')).toHaveAttribute('data-filled', 'true');
  await expect(scene(page, '.pw-reqs > li[data-ok="true"]')).toHaveCount(3);
  await expect(scene(page, '.pw-toast')).toContainText(AR.toasts.strong);
  await k(page, 'shop-go').click();
  await expect(k(page, 'shop-go')).toHaveText(AR.shop.going);
  // The bar under the toolbar: save.
  const bar = scene(page, '.pw-offer');
  await expect(bar).toContainText('nakhla.example');
  await expect(bar).toContainText('sara@barq.example');
  await expect(k(page, 'offer-save')).toBeFocused();
  await k(page, 'offer-save').click();
  await expect(bar).toHaveCount(0);
  await expect(scene(page, '.pw-toast')).toContainText('nakhla.example');
  await expect(scene(page, '.xt-badge')).toHaveText('1');
  await expect(scene(page, '.pw-shop h1')).toContainText('سارة');
  await k(page, 'xt-action').click();
  await expect(scene(page, '.pw-pop .pw-list').first()).toContainText('sara@barq.example');
  await page.keyboard.press('Escape');
  // Again with another email: «never for this site», and the settings list it.
  await k(page, 'shop-out').click();
  await k(page, 'shop-full').fill('Noura');
  await k(page, 'shop-email').fill('noura@example.com');
  await k(page, 'shop-pass').fill('sample-pass-77!');
  await k(page, 'shop-go').click();
  await expect(bar).toBeVisible();
  await k(page, 'offer-never').click();
  await expect(scene(page, '.pw-toast')).toContainText('nakhla.example');
  await k(page, 'xt-action').click();
  await k(page, 'xt-ptab-set').click();
  await expect(scene(page, '.pw-never')).toContainText('nakhla.example');
  await k(page, 'set-never-0').click();
  await expect(scene(page, '.pw-never')).toHaveCount(0);
  // Saving while locked asks to unlock first, then saves.
  await k(page, 'set-locknow').click();
  await page.keyboard.press('Escape');
  await k(page, 'shop-out').click();
  await k(page, 'shop-full').fill('Huda');
  await k(page, 'shop-email').fill('huda@example.com');
  await k(page, 'shop-pass').fill('sample-pass-88!');
  await k(page, 'shop-go').click();
  await k(page, 'offer-save').click();
  await expect(scene(page, '.pw-lock')).toContainText('nakhla.example');
  await unlock(page);
  await expect(bar).toHaveCount(0);
  await expect(scene(page, '.xt-badge')).toHaveText('2');
  expect(errors).toEqual([]);
});

test('the vault page: the new item dialog checks its fields, import shows progress, export asks first, two-step codes count down', async ({
  page
}) => {
  test.setTimeout(60000);
  const errors = watchErrors(page);
  await open(page);
  await unlock(page);
  await k(page, 'pop-vault').click();
  await expect(scene(page, '.dv-tab')).toHaveCount(3);
  await expect(k(page, 'dv-url')).toHaveValue('extension://hisn/vault.html');
  await expect(scene(page, '.pw-vmain .pw-sample')).toHaveText(AR.vault.sample);
  await expect(scene(page, '.pw-vrow')).toHaveCount(14);
  await expect(k(page, 'v-sec-all')).toHaveAttribute('aria-current', 'page');
  // Sections and search.
  await k(page, 'v-sec-card').click();
  await expect(scene(page, '.pw-vrow')).toHaveCount(2);
  await k(page, 'v-sec-f:work').click();
  await expect(scene(page, '.pw-vrow')).toHaveCount(4);
  await k(page, 'v-sec-all').click();
  await k(page, 'v-q').fill('sara.h');
  await expect(scene(page, '.pw-vrow')).toHaveCount(1);
  await k(page, 'v-clear-q').click();
  // A row opens the item's panel; Esc closes it and the focus goes back to the row.
  await k(page, 'v-row-waha1').click();
  const panel = scene(page, '.pw-panel[role="dialog"]');
  await expect(panel).toBeVisible();
  await expect(k(page, 'v-panel-close')).toBeFocused();
  await k(page, 'vp-copy-user').click();
  await expect(k(page, 'vp-copy-user')).toContainText(AR.pop.copied);
  await k(page, 'v-move').selectOption('1');
  await page.keyboard.press('Escape');
  await expect(panel).toHaveCount(0);
  await expect(k(page, 'v-row-waha1')).toBeFocused();
  await expect(k(page, 'v-row-waha1')).toContainText(AR.folders.work);
  // The new item dialog checks its fields.
  await k(page, 'v-add').click();
  const dialog = scene(page, '.pw-dialog[role="dialog"]');
  await expect(dialog).toBeVisible();
  await expect(k(page, 'v-d-name')).toBeFocused();
  await k(page, 'v-d-host').fill('not a site');
  await k(page, 'v-d-save').click();
  await expect(dialog.locator('.pw-err')).toHaveCount(4);
  await expect(k(page, 'v-d-name')).toHaveAttribute('aria-invalid', 'true');
  await expect(k(page, 'v-d-name')).toBeFocused();
  await k(page, 'v-d-name').fill('منصة مثال');
  await k(page, 'v-d-user').fill('sara@example.com');
  await k(page, 'v-d-gen').click();
  await expect(k(page, 'v-d-pass')).toHaveValue(/^.{20}$/);
  await expect(dialog.locator('.pw-strength b')).toHaveText(AR.gen.levels[3]);
  await k(page, 'v-d-host').fill('https://new.example/login');
  await k(page, 'v-d-save').click();
  await expect(dialog).toHaveCount(0);
  await expect(scene(page, '.pw-vrow')).toHaveCount(15);
  await expect(k(page, 'v-row-n1')).toBeFocused();
  await expect(scene(page, '.pw-toast')).toContainText('منصة مثال');
  // A card: the number and the date are checked; Esc closes the dialog.
  await k(page, 'v-add').click();
  await k(page, 'v-d-cat').selectOption('1');
  await k(page, 'v-d-name').fill('بطاقة');
  await k(page, 'v-d-number').fill('1234');
  await k(page, 'v-d-exp').fill('13/30');
  await k(page, 'v-d-save').click();
  await expect(k(page, 'v-d-number')).toHaveAttribute('aria-invalid', 'true');
  await expect(k(page, 'v-d-exp')).toHaveAttribute('aria-invalid', 'true');
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(k(page, 'v-add')).toBeFocused();
  // Import: a progress bar, then the items in their folder.
  await k(page, 'v-import').click();
  await k(page, 'v-imp-2').click();
  await expect(k(page, 'v-imp-2')).toHaveAttribute('aria-checked', 'true');
  await k(page, 'v-imp-go').click();
  await expect(scene(page, '.pw-progress[role="progressbar"]')).toBeVisible();
  await expect(scene(page, '.pw-dialog')).toHaveCount(0, { timeout: 8000 });
  await expect(k(page, 'v-sec-f:imported')).toHaveAttribute('aria-current', 'page');
  await expect(scene(page, '.pw-vrow')).toHaveCount(3);
  await expect(scene(page, '.pw-toast')).toContainText(AR.folders.imported);
  // Export asks first.
  await k(page, 'v-export').click();
  await expect(scene(page, '.pw-dialog[role="alertdialog"]')).toBeVisible();
  await expect(k(page, 'v-exp-go')).toBeDisabled();
  await k(page, 'v-exp-ok').click();
  await expect(k(page, 'v-exp-go')).toBeEnabled();
  await k(page, 'v-exp-go').click();
  await expect(scene(page, '.pw-toast')).toContainText('hisn-export.csv');
  await expect(scene(page, '.pw-dialog')).toHaveCount(0);
  // Two-step codes: a ring per code, counting down every second.
  await k(page, 'v-sec-codes').click();
  await expect(scene(page, '.pw-codecard')).toHaveCount(3);
  const code = scene(page, '.pw-codecard .pw-totp').first();
  await expect(code.locator('.pw-code')).toHaveText(/^\d{3} \d{3}$/);
  await expect(code.locator('.pw-ring svg .pw-arc')).toHaveAttribute('stroke-dasharray', '62.83');
  const secs = Number(await code.getAttribute('data-left'));
  await expect.poll(async () => Number(await code.getAttribute('data-left')), { timeout: 4000 }).not.toBe(secs);
  // Delete with undo, the trash, restore.
  await k(page, 'v-sec-all').click();
  await k(page, 'v-row-nabd').click();
  await k(page, 'v-remove').click();
  await expect(k(page, 'v-row-nabd')).toHaveCount(0);
  await k(page, 'toast-undo').click();
  await expect(k(page, 'v-row-nabd')).toHaveCount(1);
  await k(page, 'v-row-nabd').click();
  await k(page, 'v-remove').click();
  await k(page, 'v-sec-trash').click();
  await expect(scene(page, '.pw-trashrow')).toHaveCount(1);
  await k(page, 'v-restore-nabd').click();
  await expect(scene(page, '.pw-trashrow')).toHaveCount(0);
  // The security report in the page (the imported «malaab2022» is weak too).
  await k(page, 'v-sec-security').click();
  await expect(k(page, 'v-n-weak')).toHaveText('5');
  await k(page, 'v-fix-weak-shasha').click();
  await expect(k(page, 'v-n-weak')).toHaveText('4');
  expect(errors).toEqual([]);
});

test('the browser: tabs, a new tab, the address field, back and forward, the menus, the extensions menu pins Hisn', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'dv-tab-t2').click();
  await expect(k(page, 'dv-tab-t2')).toHaveAttribute('aria-selected', 'true');
  await expect(scene(page, '.pw-pagebox')).toHaveAttribute('data-page', 'shop');
  // File → New Tab: the new tab page, its search field takes an address.
  await k(page, `dv-menu-${FILE}`).click();
  await k(page, `dv-item-${FILE}-0`).click();
  await expect(scene(page, '.dv-tab')).toHaveCount(3);
  await expect(k(page, 'nt-q')).toBeFocused();
  await k(page, 'nt-q').fill('nakhla.example');
  await k(page, 'nt-q').press('Enter');
  await expect(scene(page, '.pw-pagebox')).toHaveAttribute('data-page', 'shop');
  await expect(k(page, 'dv-back')).toBeEnabled();
  await k(page, 'dv-back').click();
  await expect(scene(page, '.pw-pagebox')).toHaveAttribute('data-page', 'new');
  await k(page, 'dv-forward').click();
  await expect(scene(page, '.pw-pagebox')).toHaveAttribute('data-page', 'shop');
  // An address that isn't one of the example's pages.
  await k(page, 'dv-url').fill('example.org');
  await k(page, 'dv-url').press('Enter');
  await expect(scene(page, '.pw-none h1')).toHaveText(AR.none.title);
  await expect(scene(page, '.pw-none')).toContainText('example.org');
  await k(page, 'none-back').click();
  await expect(scene(page, '.pw-pagebox')).toHaveAttribute('data-page', 'shop');
  // Close the tab, reopen it from the File menu.
  await k(page, 'dv-tab-x-t3').click();
  await expect(scene(page, '.dv-tab')).toHaveCount(2);
  await k(page, `dv-menu-${FILE}`).click();
  await k(page, `dv-item-${FILE}-1`).click();
  await expect(scene(page, '.dv-tab')).toHaveCount(3);
  await expect(k(page, 'dv-tab-t3')).toHaveAttribute('aria-selected', 'true');
  // History: back, and a page visited before.
  await k(page, `dv-menu-${HISTORY}`).click();
  await k(page, `dv-item-${HISTORY}-0`).click();
  await expect(scene(page, '.pw-pagebox')).toHaveAttribute('data-page', 'new');
  await k(page, `dv-menu-${HISTORY}`).click();
  await scene(page, '.dv-menu .dv-menu-item').filter({ hasText: AR.titles.bank }).click();
  await expect(scene(page, '.pw-pagebox')).toHaveAttribute('data-page', 'bank');
  // The extensions menu unpins Hisn and opens it; View shows it again.
  await k(page, 'dv-puzzle').click();
  await expect(k(page, 'dv-puzzle')).toHaveAttribute('aria-expanded', 'true');
  await expect(k(page, 'xt-em-pin')).toHaveAttribute('aria-pressed', 'true');
  await k(page, 'xt-em-pin').click();
  await expect(k(page, 'xt-action')).toHaveCount(0);
  await k(page, 'xt-em-open').click();
  await expect(scene(page, '.pw-pop')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(k(page, 'dv-puzzle')).toBeFocused();
  await k(page, `dv-menu-${VIEW}`).click();
  await expect(k(page, `dv-item-${VIEW}-1`)).toHaveAttribute('aria-checked', 'false');
  await k(page, `dv-item-${VIEW}-1`).click();
  await expect(k(page, 'xt-action')).toBeVisible();
  // File → Close Tab.
  await k(page, `dv-menu-${FILE}`).click();
  await k(page, `dv-item-${FILE}-2`).click();
  await expect(scene(page, '.dv-tab')).toHaveCount(2);
  expect(errors).toEqual([]);
});

test('in English, and what the user did survives a new identity and a language switch', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page, 1440, 900, 'en');
  await k(page, 'xt-action').click();
  await expect(scene(page, '.pw-lock h2')).toHaveText(EN.lock.title);
  await expect(scene(page, '.pw-lock .pw-phint')).toContainText(EN.lock.phrase);
  await unlock(page, EN);
  await k(page, 'xt-ptab-gen').click();
  await k(page, 'gen-symbols').click();
  await page.keyboard.press('Escape');
  await k(page, 'bank-user').click();
  await k(page, 'inl-waha2').click();
  await expect(k(page, 'bank-user')).toHaveValue('sara@alwaha-trading.example');
  await expect(scene(page, '.pw-toast')).toContainText(EN.toasts.filled);
  // A new identity, then Arabic: the same fields, the same generator options.
  await page.locator('[data-identity="warm-friendly"]').click();
  await expect(k(page, 'bank-user')).toHaveValue('sara@alwaha-trading.example');
  await page.locator('[data-preview-lang="ar"]').click();
  await expect(k(page, 'bank-user')).toHaveValue('sara@alwaha-trading.example');
  await expect(scene(page, '.pw-card h1')).toHaveText(AR.bank.title);
  // The popup opens again on the generator, where it was.
  await k(page, 'xt-action').click();
  await expect(k(page, 'xt-ptab-gen')).toHaveAttribute('aria-selected', 'true');
  await expect(k(page, 'gen-symbols')).toHaveAttribute('aria-checked', 'false');
  await expect(k(page, 'xt-ptab-gen')).toHaveText(AR.pop.tabs[1]);
  await page.locator('[data-preview-lang="en"]').click();
  await expect(k(page, 'xt-ptab-gen')).toHaveText(EN.pop.tabs[1]);
  await k(page, 'xt-ptab-list').click();
  await expect(k(page, 'pop-it-barq')).toContainText(EN.items.barq.name);
  expect(errors).toEqual([]);
});

test('at 375 px every opened state fits, in both languages', async ({ page }) => {
  test.setTimeout(120000);
  const errors = watchErrors(page);
  await open(page, 375, 800);
  for (const lang of ['ar', 'en']) {
    const T = lang === 'ar' ? AR : EN;
    await page.locator(`[data-preview-lang="${lang}"]`).click();
    await page.evaluate(() => window.Hawiya.preview.reset('passwords'));
    const seen = [];
    const look = async (what) => seen.push([lang + ' ' + what, await fits(page)]);
    await look('start');
    await k(page, 'xt-action').click();
    await look('locked popup');
    await k(page, 'pop-unlock').click();
    await look('wrong phrase');
    await unlock(page, T);
    await look('vault list');
    await k(page, 'pop-it-waha1').click();
    await k(page, 'p-show-pass').click();
    await k(page, 'p-copy-pass').click();
    await look('item details');
    await k(page, 'pop-edit').click();
    await k(page, 'pe-name').fill('');
    await k(page, 'pe-save').click();
    await look('edit form');
    await k(page, 'pe-cancel').click();
    await k(page, 'xt-ptab-gen').click();
    await k(page, 'gen-again').click();
    await look('generator');
    await k(page, 'xt-ptab-sec').click();
    await look('security');
    await k(page, 'xt-ptab-set').click();
    await look('settings');
    await page.keyboard.press('Escape');
    await k(page, 'bank-user').click();
    await look('inline menu');
    await k(page, 'inl-waha1').click();
    await look('filled');
    await k(page, 'bank-go').click();
    await expect(scene(page, '.pw-accounts')).toBeVisible();
    await look('accounts');
    await k(page, 'dv-tab-t2').click();
    await k(page, 'shop-go').click();
    await look('sign-up errors');
    await k(page, 'shop-full').fill('Sara');
    await k(page, 'shop-email').fill('sara@example.com');
    await k(page, 'shop-pass').click();
    await look('suggestion');
    await k(page, 'sug-use').click();
    await k(page, 'shop-go').click();
    await expect(scene(page, '.pw-offer')).toBeVisible();
    await look('save bar');
    await k(page, 'offer-later').click();
    await k(page, 'dv-puzzle').click();
    await look('extensions menu');
    await k(page, 'xt-em-open').click();
    await k(page, 'pop-vault').click();
    await look('vault page');
    await k(page, 'v-row-waha1').click();
    await look('item panel');
    await page.keyboard.press('Escape');
    await k(page, 'v-add').click();
    await k(page, 'v-d-save').click();
    await look('new item with errors');
    await page.keyboard.press('Escape');
    await k(page, 'v-import').click();
    await look('import');
    await page.keyboard.press('Escape');
    await k(page, 'v-export').click();
    await look('export');
    await page.keyboard.press('Escape');
    await k(page, 'v-secsel').selectOption({ label: T.vault.tools.codes });
    await look('codes');
    await k(page, 'v-secsel').selectOption({ label: T.vault.tools.security });
    await look('vault security');
    await k(page, 'v-secsel').selectOption({ label: T.vault.tools.trash });
    await look('trash');
    await k(page, 'dv-tab-new').click();
    await look('new tab');
    await k(page, 'dv-url').fill('example.org');
    await k(page, 'dv-url').press('Enter');
    await look('unknown site');
    expect(seen.filter((s) => s[1].outside > 0 || s[1].sideways > 0)).toEqual([]);
  }
  expect(errors).toEqual([]);
});

// Unlocks the popup whatever view it opens on (the list of views, on the «side panel» look).
async function unlockAny(page, T = AR) {
  if (!(await page.locator('#preview .dv-popup').count())) await k(page, 'xt-action').click();
  await k(page, 'pop-phrase').fill(T.lock.phrase);
  await k(page, 'pop-unlock').click();
  await expect(k(page, 'pop-phrase')).toHaveCount(0);
}
// Signs in to the bank with a login Hisn doesn't know, so Hisn asks to save it.
async function signInTyped(page) {
  await k(page, 'bank-user').fill('new.user');
  await page.keyboard.press('Escape');
  await k(page, 'bank-pass').fill('secret123');
  await k(page, 'bank-go').click();
  await expect(scene(page, '.pw-accounts')).toBeVisible();
}

test('the extension look «compact»: a mark on a color and a dot, one view with keys in its head, a chip after the heading asks to save', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await choose(page, 'ext-shell', 'extshell-compact');
  await expect(scene(page, '[data-k="xt-action"] .xt-tile')).toHaveAttribute('data-icon', 'glyph-on-color');
  await expect(scene(page, '.xt-badge')).toHaveAttribute('data-dot', 'true');
  await expect(k(page, 'xt-action')).toHaveAttribute('data-locked', 'true');
  await k(page, 'xt-action').click();
  await expect(scene(page, '.pw-pop')).toHaveAttribute('data-size', 'compact');
  await expect(scene(page, '.pw-pop')).toHaveAttribute('data-layout', 'single');
  await expect(k(page, 'pop-phrase')).toBeFocused();
  await expect(k(page, 'xt-view-gen')).toHaveCount(0);
  await unlock(page);
  // The other views open from keys in the head, with a back key.
  await expect(k(page, 'xt-view-gen')).toHaveAccessibleName(AR.pop.tabs[1]);
  await k(page, 'xt-view-gen').click();
  await expect(k(page, 'gen-symbols')).toBeVisible();
  await k(page, 'xt-pop-back').click();
  await expect(k(page, 'pop-q')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(scene(page, '.pw-pop')).toHaveCount(0);
  // The save question is a chip after the page's heading.
  await signInTyped(page);
  await expect(scene(page, '.pw-offer')).toHaveCount(0);
  await expect(scene(page, '.pw-accounts .xt-chip')).toContainText('online.wahabank.example');
  await expect(k(page, 'xt-in-save')).toBeFocused();
  await k(page, 'xt-in-save').click();
  await expect(scene(page, '.xt-chip')).toHaveCount(0);
  await expect(scene(page, '.pw-toast')).toContainText('online.wahabank.example');
  // In English.
  await page.locator('[data-preview-lang="en"]').click();
  await k(page, 'xt-action').click();
  await expect(k(page, 'xt-view-gen')).toHaveAccessibleName(EN.pop.tabs[1]);
  await expect(scene(page, '.pw-pop')).toHaveAccessibleName(EN.app);
  expect(errors).toEqual([]);
});

test('the extension look «side panel»: a list of views, the settings in the side panel (locked first), the save question as a card', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page, 1440, 900, 'en');
  await choose(page, 'ext-shell', 'extshell-sidepanel');
  await expect(scene(page, '.xt-badge')).toHaveAttribute('data-color', 'neutral');
  await expect(scene(page, '.xt-badge')).toHaveText('2');
  await k(page, 'xt-action').click();
  await expect(scene(page, '.pw-pop')).toHaveAttribute('data-layout', 'list');
  // Locked: the lock, not the list of views.
  await expect(scene(page, '.xt-vlist')).toHaveCount(0);
  await unlockAny(page, EN);
  await expect(scene(page, '.xt-vlist .xt-vrow')).toHaveCount(4);
  await k(page, 'xt-view-sec').click();
  await expect(scene(page, '.pw-pop .pw-score')).toBeVisible();
  await k(page, 'xt-pop-back').click();
  await expect(scene(page, '.xt-vlist')).toBeVisible();
  // The key in the head opens the side panel: the settings, and «lock now» locks it.
  await k(page, 'xt-pop-settings').click();
  await expect(scene(page, '.xt-side')).toBeVisible();
  await expect(scene(page, '.xt-side')).toContainText(EN.set.autoLock);
  await k(page, 'sd-locknow').click();
  await expect(k(page, 'sd-phrase')).toBeVisible();
  await k(page, 'sd-useit').click();
  await k(page, 'sd-unlock').click();
  await expect(k(page, 'sd-lock')).toBeFocused();
  await k(page, 'xt-side-x').click();
  await expect(scene(page, '.xt-side')).toHaveCount(0);
  // The extensions menu opens the side panel; there is no options page.
  await k(page, 'dv-puzzle').click();
  await expect(k(page, 'xt-em-side')).toBeVisible();
  await expect(k(page, 'xt-em-options')).toHaveCount(0);
  await page.keyboard.press('Escape');
  // The save question is a card at the window's end corner.
  await signInTyped(page);
  await expect(scene(page, '.pw-offer')).toHaveCount(0);
  await expect(scene(page, '.xt-card')).toContainText('online.wahabank.example');
  await expect(scene(page, '.xt-card')).toContainText('new.user');
  await k(page, 'xt-in-never').click();
  await expect(scene(page, '.xt-card')).toHaveCount(0);
  await expect(scene(page, '.pw-toast')).toContainText('online.wahabank.example');
  expect(errors).toEqual([]);
});

test('the extension look «simple»: a letter, no badge, the compact browser and nothing inside the page; the right-click menu still reaches Hisn', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await choose(page, 'ext-shell', 'extshell-simple');
  await expect(scene(page, '.xt-browser')).toHaveAttribute('data-xt-look', 'safari');
  await expect(scene(page, '[data-k="xt-action"] .xt-letter')).toHaveText(AR.letters.vault);
  await expect(scene(page, '.xt-badge')).toHaveCount(0);
  await expect(k(page, 'xt-action')).toHaveAccessibleName(new RegExp(AR.ext.name));
  await expect(k(page, 'bank-hisn')).toHaveCount(0);
  await k(page, 'bank-user').click();
  await expect(scene(page, '.pw-inline')).toHaveCount(0);
  // The browser's menu on the field: Hisn's item opens the popup (locked first).
  await k(page, 'bank-user').click({ button: 'right' });
  await expect(k(page, 'xt-ctx')).toBeVisible();
  await expect(scene(page, '.xt-mitem[data-ext="true"] .xt-mlabel')).toHaveText(AR.cm.fill);
  await scene(page, '.xt-mitem[data-ext="true"]').click();
  await expect(k(page, 'pop-phrase')).toBeVisible();
  await unlock(page);
  await page.keyboard.press('Escape');
  // Nothing asks inside the page.
  await signInTyped(page);
  await expect(scene(page, '.pw-offer, .xt-card, .xt-chip')).toHaveCount(0);
  await page.locator('[data-preview-lang="en"]').click();
  await expect(scene(page, '[data-k="xt-action"] .xt-letter')).toHaveText(EN.letters.vault);
  expect(errors).toEqual([]);
});

test('the right-click menu on the sign-in fields, and removing Hisn: the goodbye page follows the extension pages', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  // Default: one item, Hisn's; Shift+F10 opens it too.
  await k(page, 'bank-user').click({ button: 'right' });
  await expect(scene(page, '.xt-mitem[data-ext="true"] .xt-mlabel')).toHaveText(AR.cm.fill);
  await page.keyboard.press('Escape');
  await expect(k(page, 'xt-ctx')).toHaveCount(0);
  await unlock(page);
  await page.keyboard.press('Escape');
  await k(page, 'bank-pass').focus();
  await page.keyboard.press('Shift+F10');
  await expect(k(page, 'xt-ctx')).toBeVisible();
  await scene(page, '.xt-mitem[data-ext="true"]').click();
  await expect(scene(page, '.pw-inline')).toBeVisible();
  await page.keyboard.press('Escape');
  // «Full» pages: a submenu under Hisn's name; the strong password on the sign-up page.
  await choose(page, 'ext-pages', 'extpages-full');
  await k(page, 'dv-tab-t2').click();
  await k(page, 'shop-pass').click({ button: 'right' });
  await k(page, 'xt-ctx-ext').click();
  await expect(k(page, 'xt-sub-0')).toHaveText(AR.cm.gen);
  await expect(k(page, 'xt-sub-1')).toHaveText(AR.cm.open);
  await k(page, 'xt-sub-0').click();
  await expect(k(page, 'sug-use')).toBeVisible();
  // Remove, asked first: the goodbye page with its reasons; installing again opens the vault, locked.
  const tabs = await scene(page, '.dv-tab').count();
  await k(page, 'dv-puzzle').click();
  await k(page, 'xt-em-remove').click();
  await k(page, 'xt-ask-yes').click();
  await expect(scene(page, '.dv-tab')).toHaveCount(tabs + 1);
  await expect(scene(page, '.xt-bye')).toHaveAttribute('data-kind', 'survey');
  await expect(scene(page, '.xt-bye')).toContainText(AR.bye.reasons[1]);
  await expect(k(page, 'xt-action')).toHaveCount(0);
  await k(page, 'xt-why-1').check();
  await k(page, 'xt-why-send').click();
  await expect(k(page, 'xt-bye-again')).toBeFocused();
  await k(page, 'dv-tab-t1').click();
  await expect(k(page, 'bank-hisn')).toHaveCount(0);
  await k(page, 'bank-user').click({ button: 'right' });
  await expect(scene(page, '.xt-mitem[data-ext="true"]')).toHaveCount(0);
  await page.keyboard.press('Escape');
  await k(page, 'dv-tab-t3').click();
  await k(page, 'xt-bye-again').click();
  await expect(k(page, 'v-phrase')).toBeVisible();
  await expect(k(page, 'xt-action')).toBeVisible();
  // «Light» pages: removing opens no page.
  await choose(page, 'ext-pages', 'extpages-light');
  const now = await scene(page, '.dv-tab').count();
  await k(page, 'dv-puzzle').click();
  await k(page, 'xt-em-remove').click();
  await k(page, 'xt-ask-yes').click();
  await expect(k(page, 'xt-action')).toHaveCount(0);
  await expect(scene(page, '.dv-tab')).toHaveCount(now);
  await expect(scene(page, '.xt-bye')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('at 375 px the other extension looks fit, in both languages', async ({ page }) => {
  test.setTimeout(120000);
  const errors = watchErrors(page);
  await open(page, 375, 800);
  const seen = [];
  for (const shell of ['extshell-compact', 'extshell-sidepanel', 'extshell-simple'])
    for (const lang of ['ar', 'en']) {
      const T = lang === 'ar' ? AR : EN;
      await choose(page, 'ext-shell', shell);
      await page.locator(`[data-preview-lang="${lang}"]`).click();
      await page.evaluate(() => window.Hawiya.preview.reset('passwords'));
      const look = async (what) => seen.push([shell + ' ' + lang + ' ' + what, await fits(page)]);
      await look('start');
      await k(page, 'xt-action').click();
      await look('locked popup');
      await unlockAny(page, T);
      await look('popup');
      if (shell !== 'extshell-simple') {
        await k(page, 'xt-view-sec').click();
        await look('security');
      }
      if (shell === 'extshell-sidepanel') {
        await k(page, 'xt-pop-settings').click();
        await look('side panel');
        await k(page, 'xt-side-x').click();
      } else await page.keyboard.press('Escape');
      await k(page, 'dv-puzzle').click();
      await look('extensions menu');
      await page.keyboard.press('Escape');
      await k(page, 'bank-user').click({ button: 'right' });
      await look('right-click menu');
      await page.keyboard.press('Escape');
      await signInTyped(page);
      await look('save question');
    }
  expect(seen.filter((s) => s[1].outside > 0 || s[1].sideways > 0)).toEqual([]);
  expect(errors).toEqual([]);
});
