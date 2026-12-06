/* global DataTransfer, ClipboardEvent -- used inside page.evaluate, which runs in the browser */
// The account example on the web (add-ons batch 3, picker/scenes/account.js): sign in as the identity's account
// screens say (layout, method, providers), sign up short or full, forgot the password, the six-box code, the
// profile, the plan and invoices, and deleting the account; dialogs hold the focus and close with Esc; every layout
// fits a phone in both languages.
'use strict';
const { test, expect } = require('./stage-test.js');
const path = require('path');
const { pathToFileURL } = require('url');

const PAGE = pathToFileURL(path.join(__dirname, '../../picker/index.html')).href;
const TEXT = (() => {
  const ctx = { self: {} };
  require('vm').runInNewContext(
    require('fs').readFileSync(path.join(__dirname, '../../picker/scenes/account.js'), 'utf8'),
    ctx
  );
  return ctx.self.Hawiya.scenes.account.text;
})();
const AR = TEXT.ar;
const EN = TEXT.en;
const LAYOUTS = ['account-card', 'account-split', 'account-plain', 'account-phone', 'account-steps'];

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
async function open(page, o = {}) {
  await page.route('https://fonts.googleapis.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'text/css', body: '' })
  );
  if (o.clock) await page.clock.install();
  await page.goto(PAGE);
  if (o.account)
    expect(
      await page.evaluate(async (a) => {
        await window.Hawiya.library.load('account');
        return window.Hawiya.state.change((c) => {
          c.selections.account = a;
        });
      }, o.account)
    ).toBe(true);
  // Since the identities with their own layout (21f02de), the page keeps on screen only the chosen type's examples
  // (the lead ones while no type is chosen), so a later choice moved an example opened by the engine away. It is
  // opened as a user would: a type that lists it (web app, the identity's default type), then its key.
  await page.locator('#project-type').selectOption('web-app');
  await page.locator('[data-preview-scene="account"]').click();
  await page.locator(`[data-preview-lang="${o.lang || 'ar'}"]`).click();
}
const k = (page, key) => page.locator(`#preview [data-k="${key}"]`);
const scene = (page, css) => page.locator(`#preview .scene ${css}`);
const focused = (page) =>
  page.evaluate(() => {
    const a = document.getElementById('preview').shadowRoot.activeElement;
    return a ? a.getAttribute('data-k') : null;
  });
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
async function signIn(page) {
  await k(page, 'f-si-id').fill('sara@example.com');
  await k(page, 'f-si-pass').fill('Hawiya-2026');
  await k(page, 'si-submit').click();
  await expect(k(page, 'heading')).toHaveText(AR.profile.title);
}
async function paste(page, key, text) {
  await k(page, key).evaluate((input, t) => {
    const dt = new DataTransfer();
    dt.setData('text', t);
    input.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true }));
  }, text);
}

test('the first state is the sign-in screen: nothing covers it, the identity’s button, the card layout', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  const root = scene(page, '.ac-page');
  await expect(root).toHaveAttribute('data-screen', 'signin');
  await expect(root).toHaveAttribute('data-layout', 'card');
  await expect(root).toHaveAttribute('data-method', 'password');
  await expect(k(page, 'heading')).toHaveText(AR.signin.title);
  for (const covers of ['.ac-veil', '[role="dialog"]', '[role="alertdialog"]', '.hw-toast'])
    await expect(scene(page, covers)).toHaveCount(0);
  await expect(k(page, 'si-submit')).toHaveClass(/hw-btn/);
  await expect(k(page, 'si-submit')).toHaveText(AR.signin.submit);
  // The fields name what they hold for the browser and password managers.
  await expect(k(page, 'f-si-id')).toHaveAttribute('autocomplete', 'email');
  await expect(k(page, 'f-si-id')).toHaveAttribute('type', 'email');
  await expect(k(page, 'f-si-pass')).toHaveAttribute('autocomplete', 'current-password');
  await expect(k(page, 'f-si-pass')).toHaveAttribute('type', 'password');
  // The identity's providers: Google and Apple, in that order.
  await expect(scene(page, '.ac-provider')).toHaveText([AR.providers.google, AR.providers.apple]);
  expect(errors).toEqual([]);
});

test('sign in: errors next to each field, show and hide the password, remember me, then the account', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'si-submit').click();
  await expect(scene(page, '#ac-si-id-err')).toHaveText(AR.errors.email);
  await expect(scene(page, '#ac-si-pass-err')).toHaveText(AR.errors.password);
  await expect(k(page, 'f-si-id')).toHaveAttribute('aria-invalid', 'true');
  await expect(k(page, 'f-si-id')).toHaveAttribute('aria-describedby', 'ac-si-id-err');
  // Each error stands right under its own field.
  const below = await page.evaluate(() => {
    const r = document.getElementById('preview').shadowRoot;
    const f = r.querySelector('[data-field="si-id"]');
    return f.contains(r.querySelector('#ac-si-id-err'));
  });
  expect(below).toBe(true);
  expect(await focused(page)).toBe('f-si-id');
  // A valid email clears its error as it is typed.
  await k(page, 'f-si-id').fill('sara@example.com');
  await expect(scene(page, '#ac-si-id-err')).toHaveCount(0);
  // Show and hide.
  await k(page, 'f-si-pass').fill('Hawiya-2026');
  await k(page, 'show-si-pass').click();
  await expect(k(page, 'f-si-pass')).toHaveAttribute('type', 'text');
  await expect(k(page, 'show-si-pass')).toHaveAttribute('aria-pressed', 'true');
  await expect(k(page, 'show-si-pass')).toHaveText(AR.signin.hide);
  await expect(k(page, 'f-si-pass')).toHaveValue('Hawiya-2026');
  await k(page, 'show-si-pass').click();
  await expect(k(page, 'f-si-pass')).toHaveAttribute('type', 'password');
  // Remember me is a tick, on by default.
  await expect(k(page, 'si-remember')).toBeChecked();
  await k(page, 'si-remember').uncheck();
  await expect(k(page, 'si-remember')).not.toBeChecked();
  await k(page, 'si-submit').click();
  await expect(k(page, 'si-submit')).toHaveAttribute('aria-busy', 'true');
  await expect(k(page, 'heading')).toHaveText(AR.profile.title);
  await expect(scene(page, '.ac-page')).toHaveAttribute('data-screen', 'account');
  await expect(scene(page, '.ac-nav > button')).toHaveText(AR.sections);
  await expect(k(page, 'sec-0')).toHaveAttribute('aria-current', 'page');
  // Signing out goes back to the sign-in screen.
  await k(page, 'signout').click();
  await expect(k(page, 'heading')).toHaveText(AR.signin.title);
  expect(errors).toEqual([]);
});

test('forgot the password: an email or phone, a success alert that does not say whether it exists, a countdown', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page, { clock: true });
  await k(page, 'si-forgot').click();
  await expect(k(page, 'heading')).toHaveText(AR.forgot.title);
  expect(await focused(page)).toBe('f-fp-id');
  await k(page, 'fp-submit').click();
  await expect(scene(page, '#ac-fp-id-err')).toHaveText(AR.errors.id);
  // A phone number is as good as an email.
  await k(page, 'f-fp-id').fill('٠٥٥١٢٣٤٥٦٧');
  await k(page, 'fp-submit').click();
  await page.clock.runFor(700);
  await expect(k(page, 'heading')).toHaveText(AR.forgot.sentTitle);
  const alert = scene(page, '.hw-alert.hw-alert--success');
  await expect(alert).toHaveText(AR.forgot.sentBody);
  await expect(alert).toHaveAttribute('role', 'status');
  await expect(scene(page, '[data-wait]')).toHaveText('إعادة الإرسال بعد 30 ثانية');
  await page.clock.runFor(5000);
  await expect(scene(page, '[data-wait]')).toHaveText('إعادة الإرسال بعد 25 ثانية');
  await expect(k(page, 'fp-resend')).toHaveCount(0);
  await page.clock.runFor(26000);
  await expect(k(page, 'fp-resend')).toHaveText(AR.resend);
  await k(page, 'fp-resend').click();
  await expect(scene(page, '.hw-toast')).toHaveText(AR.resent);
  await expect(scene(page, '[data-wait]')).toHaveText('إعادة الإرسال بعد 30 ثانية');
  await k(page, 'fp-back').click();
  await expect(k(page, 'heading')).toHaveText(AR.signin.title);
  expect(errors).toEqual([]);
});

test('sign up, short: a name and an email, errors next to them, then the account with a welcome', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'top-signup').click();
  await expect(k(page, 'heading')).toHaveText(AR.signup.title);
  await expect(scene(page, '.ac-page')).toHaveAttribute('data-screen', 'signup');
  // Short: no password, no terms.
  await expect(k(page, 'f-su-pass')).toHaveCount(0);
  await expect(k(page, 'su-terms')).toHaveCount(0);
  await expect(k(page, 'f-su-name')).toHaveAttribute('autocomplete', 'name');
  await k(page, 'su-submit').click();
  await expect(scene(page, '#ac-su-name-err')).toHaveText(AR.errors.name);
  await expect(scene(page, '#ac-su-id-err')).toHaveText(AR.errors.email);
  expect(await focused(page)).toBe('f-su-name');
  await k(page, 'f-su-name').fill('هند');
  await k(page, 'f-su-id').fill('hind@example.com');
  await k(page, 'su-submit').click();
  await expect(k(page, 'heading')).toHaveText(AR.profile.title);
  await expect(scene(page, '.hw-toast')).toContainText('هند');
  await expect(k(page, 'f-pf-name')).toHaveValue('هند');
  await expect(k(page, 'f-pf-email')).toHaveValue('hind@example.com');
  expect(errors).toEqual([]);
});

test('sign up, full: a strength meter, the confirmation, and the terms with a link that opens them', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page, { account: { template: 'account-split' } });
  await expect(scene(page, '.ac-auth')).toHaveAttribute('data-layout', 'split');
  await expect(scene(page, '.ac-brandside h2')).toHaveText(AR.brand.title);
  await k(page, 'to-signup').click();
  await k(page, 'f-su-name').fill('سارة');
  await k(page, 'f-su-id').fill('sara@example.com');
  await expect(k(page, 'f-su-pass')).toHaveAttribute('autocomplete', 'new-password');
  await expect(k(page, 'f-su-pass2')).toHaveAttribute('autocomplete', 'new-password');
  const meter = scene(page, '.ac-meter');
  await expect(meter).toHaveAttribute('data-level', '0');
  await k(page, 'f-su-pass').pressSequentially('abc');
  await expect(meter).toHaveAttribute('data-level', '1');
  await expect(meter).toContainText(AR.signup.strength[0]);
  await k(page, 'f-su-pass').pressSequentially('12345');
  await expect(meter).toHaveAttribute('data-level', '3');
  await k(page, 'f-su-pass').pressSequentially('!xy');
  await expect(meter).toHaveAttribute('data-level', '4');
  await expect(meter).toContainText(AR.signup.strength[3]);
  expect(await focused(page)).toBe('f-su-pass'); // typing keeps the caret where it is
  await k(page, 'f-su-pass2').fill('abc');
  await k(page, 'su-submit').click();
  await expect(scene(page, '#ac-su-pass2-err')).toHaveText(AR.errors.pass2);
  await expect(scene(page, '#ac-su-terms-err')).toHaveText(AR.errors.terms);
  await k(page, 'f-su-pass2').fill('abc12345!xy');
  // The terms link opens them in a dialog that holds the focus; Esc closes it and the focus comes back.
  await k(page, 'su-terms-link').click();
  const dialog = scene(page, '[data-dialog="terms"]');
  await expect(dialog).toHaveAttribute('role', 'dialog');
  await expect(dialog).toHaveAttribute('aria-modal', 'true');
  await expect(dialog.locator('li')).toHaveText(AR.terms.points);
  expect(await focused(page)).toBe('terms-close');
  await page.keyboard.press('Tab');
  expect(await focused(page)).toBe('terms-close');
  await page.keyboard.press('Shift+Tab');
  expect(await focused(page)).toBe('terms-close');
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  expect(await focused(page)).toBe('su-terms-link');
  await k(page, 'su-terms').check();
  await k(page, 'su-submit').click();
  await expect(k(page, 'heading')).toHaveText(AR.profile.title);
  expect(errors).toEqual([]);
});

test('the code: the masked phone, six boxes that move on, paste, Backspace back, a wrong code, a countdown', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page, { account: { template: 'account-phone' }, clock: true });
  await expect(scene(page, '.ac-auth')).toHaveAttribute('data-layout', 'phone');
  await expect(k(page, 'f-si-id')).toHaveAttribute('type', 'tel');
  await expect(k(page, 'f-si-id')).toHaveAttribute('autocomplete', 'tel');
  await expect(k(page, 'f-si-pass')).toHaveCount(0);
  await expect(k(page, 'si-submit')).toHaveText(AR.signin.sendCode);
  // Nafath only: its words beside a fingerprint, never a drawn logo.
  await expect(scene(page, '.ac-provider')).toHaveText([AR.providers.nafath]);
  await expect(scene(page, '.ac-provider .hw-provider-icon')).toHaveAttribute('data-provider', 'nafath');
  await k(page, 'f-si-id').fill('0512');
  await k(page, 'si-submit').click();
  await expect(scene(page, '#ac-si-id-err')).toHaveText(AR.errors.phone);
  await k(page, 'f-si-id').fill('0551234567');
  await k(page, 'si-submit').click();
  await page.clock.runFor(700);
  await expect(k(page, 'heading')).toHaveText(AR.otp.title);
  // The phone as the identity writes it (+966 …), its middle digits hidden, left to right.
  const tel = scene(page, 'bdi.hw-tel[data-masked]');
  await expect(tel).toHaveText('+966 55 ••• 4567');
  await expect(tel).toHaveAttribute('dir', 'ltr');
  const group = scene(page, '.ac-code');
  await expect(group).toHaveAttribute('role', 'group');
  await expect(group).toHaveAttribute('dir', 'ltr');
  await expect(group.locator('input')).toHaveCount(6);
  await expect(k(page, 'otp-0')).toHaveAttribute('autocomplete', 'one-time-code');
  await expect(k(page, 'otp-0')).toHaveAttribute('inputmode', 'numeric');
  expect(await focused(page)).toBe('otp-0');
  // Typing moves on box by box; Backspace in an empty box goes back and clears the one before.
  await page.keyboard.type('12');
  expect(await focused(page)).toBe('otp-2');
  await expect(k(page, 'otp-1')).toHaveValue('2');
  await page.keyboard.press('Backspace');
  expect(await focused(page)).toBe('otp-1');
  await expect(k(page, 'otp-1')).toHaveValue('');
  // A wrong code: the danger alert, the boxes cleared.
  await page.keyboard.type('99999');
  await page.clock.runFor(700);
  const wrong = scene(page, '.hw-alert.hw-alert--danger');
  await expect(wrong).toContainText(AR.otp.wrong[0]);
  await expect(wrong).toHaveAttribute('role', 'alert');
  await expect(k(page, 'otp-0')).toHaveValue('');
  await expect(k(page, 'otp-0')).toHaveAttribute('aria-invalid', 'true');
  // The countdown, then «send again».
  await expect(scene(page, '[data-wait]')).toBeVisible();
  await page.clock.runFor(31000);
  await expect(k(page, 'otp-resend')).toHaveText(AR.resend);
  // A pasted code fills every box and is checked.
  await paste(page, 'otp-0', ' 123-456 ');
  await expect(k(page, 'otp-5')).toHaveValue('6');
  await page.clock.runFor(700);
  await expect(k(page, 'heading')).toHaveText(AR.profile.title);
  expect(errors).toEqual([]);
});

test('the profile: the photo, name and email, the phone (ctx.tel), the national address, language and look', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await signIn(page);
  await expect(k(page, 'f-pf-name')).toHaveValue(AR.user.name);
  await expect(k(page, 'f-pf-email')).toHaveValue(AR.user.email);
  const phone = scene(page, '[data-read="phone"] bdi.hw-tel');
  await expect(phone).toHaveText('+966 55 123 4567');
  await expect(phone).toHaveAttribute('dir', 'ltr');
  await expect(scene(page, '[data-read="address"]')).toContainText('RRRD2929');
  // The photo: change it, remove it (removing is off while there is none).
  await expect(k(page, 'photo-remove')).toBeDisabled();
  await k(page, 'photo-change').click();
  await expect(scene(page, '.ac-shell .ac-avatar')).toHaveAttribute('data-photo', '1');
  await expect(scene(page, '.hw-toast')).toHaveText(AR.profile.photoChanged);
  await k(page, 'photo-remove').click();
  await expect(scene(page, '.ac-shell .ac-avatar')).not.toHaveAttribute('data-photo', /./);
  // Language and appearance: radio groups, the arrows move the choice.
  await expect(k(page, 'pf-lang-0')).toHaveAttribute('aria-checked', 'true');
  await k(page, 'pf-theme-2').click();
  await expect(k(page, 'pf-theme-2')).toHaveAttribute('aria-checked', 'true');
  await k(page, 'pf-theme-2').press('ArrowLeft');
  await expect(k(page, 'pf-theme-0')).toHaveAttribute('aria-checked', 'true');
  expect(await focused(page)).toBe('pf-theme-0');
  // The email switch.
  await expect(k(page, 'pf-notify')).toHaveAttribute('role', 'switch');
  await k(page, 'pf-notify').uncheck();
  await expect(k(page, 'pf-notify')).not.toBeChecked();
  // A new name, kept through other changes, then saved: the header follows.
  await k(page, 'f-pf-name').fill('سارة محمد');
  await k(page, 'pf-theme-1').click();
  await expect(k(page, 'f-pf-name')).toHaveValue('سارة محمد');
  await k(page, 'pf-save').click();
  await expect(scene(page, '.hw-toast')).toHaveText(AR.profile.saved);
  await expect(scene(page, '.ac-who')).toContainText('سارة محمد');
  expect(errors).toEqual([]);
});

test('plan and invoices: the renewal date, prices with the riyal sign, a plan dialog, the payment method', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await signIn(page);
  await k(page, 'sec-1').click();
  await expect(k(page, 'heading')).toHaveText(AR.billing.title);
  await expect(scene(page, '[data-plan]')).toHaveAttribute('data-plan', '1');
  await expect(scene(page, '.ac-plan-name')).toHaveText(AR.billing.plans[1][0]);
  // The renewal date in the identity's calendar (Gregorian by default), the price with SAMA's sign.
  await expect(scene(page, '[data-renews]')).toHaveText('تتجدد في 28 ديسمبر 2026');
  await expect(scene(page, '.ac-price .hw-money svg.hw-riyal')).toHaveAttribute('role', 'img');
  await expect(scene(page, '.ac-price .hw-money-n')).toHaveText('79');
  // The invoices: date, number, amount (the riyal sign), status, download.
  const rows = scene(page, '.ac-table tbody tr');
  await expect(rows).toHaveCount(4);
  await expect(scene(page, '.ac-table th')).toHaveText(AR.billing.cols);
  // The date as the identity's locale writes it (core/locale.js), the same as ctx.date gives.
  const date = await page.evaluate(() =>
    window.Hawiya.locale.date(new Date(Date.UTC(2026, 10, 28)), 'ar', 'latn', 'gregory', {
      dateStyle: 'medium',
      timeZone: 'UTC'
    })
  );
  await expect(rows.first().locator('[data-col="date"]')).toHaveText(date);
  await expect(rows.first().locator('[data-col="no"]')).toHaveText('INV-2026-0112');
  await expect(rows.first().locator('[data-col="amount"] svg.hw-riyal')).toHaveCount(1);
  await expect(rows.first().locator('[data-col="amount"] .hw-money-n')).toHaveText('90.85');
  await expect(rows.first().locator('.ac-badge')).toHaveAttribute('data-tone', 'success');
  await expect(rows.nth(2).locator('.ac-badge')).toHaveAttribute('data-tone', 'danger');
  await expect(rows.nth(2).locator('.ac-badge')).toHaveText(AR.billing.status.failed);
  await k(page, 'dl-0').click();
  await expect(scene(page, '.hw-toast')).toContainText('INV-2026-0112');
  await expect(k(page, 'dl-1')).toHaveAttribute('aria-label', 'تنزيل الفاتورة INV-2026-0098');
  // The payment method: a masked mada card or Apple Pay, words only.
  await expect(scene(page, '[data-method="mada"]')).toContainText('•••• 4821');
  await expect(scene(page, '[data-method="mada"]')).toHaveAttribute('data-default', 'true');
  await expect(scene(page, '.ac-pay img')).toHaveCount(0);
  await k(page, 'pay-1').click();
  await expect(scene(page, '[data-method="applepay"]')).toHaveAttribute('data-default', 'true');
  // The plan dialog: prices, the arrows choose, Tab stays inside, Esc closes and the focus comes back.
  await k(page, 'plan-change').click();
  const dialog = scene(page, '[data-dialog="plan"]');
  await expect(dialog).toHaveAttribute('role', 'dialog');
  await expect(dialog.locator('.ac-plan')).toHaveCount(3);
  await expect(dialog.locator('.ac-plan svg.hw-riyal')).toHaveCount(3);
  expect(await focused(page)).toBe('plan-opt-1');
  for (let i = 0; i < 5; i++) await page.keyboard.press('Tab');
  expect(['plan-opt-1', 'plan-cancel', 'plan-confirm']).toContain(await focused(page));
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  expect(await focused(page)).toBe('plan-change');
  await k(page, 'plan-change').click();
  await page.keyboard.press('ArrowDown');
  await expect(k(page, 'plan-opt-2')).toHaveAttribute('aria-checked', 'true');
  await k(page, 'plan-confirm').click();
  await expect(scene(page, '.ac-plan-name')).toHaveText(AR.billing.plans[2][0]);
  await expect(scene(page, '.hw-toast')).toContainText(AR.billing.plans[2][0]);
  expect(await focused(page)).toBe('plan-change');
  expect(errors).toEqual([]);
});

test('on a phone the invoices are a list, and every screen fits', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await open(page);
  await signIn(page);
  await k(page, 'sec-1').click();
  const look = await page.evaluate(() => {
    const r = document.getElementById('preview').shadowRoot;
    return {
      head: getComputedStyle(r.querySelector('.ac-table thead')).position,
      row: getComputedStyle(r.querySelector('.ac-table tbody tr')).display,
      label: getComputedStyle(r.querySelector('.ac-table td[data-col="no"]'), '::before').content
    };
  });
  expect(look).toEqual({ head: 'absolute', row: 'grid', label: '"رقم الفاتورة "' });
  expect(await fits(page)).toEqual({ outside: 0, sideways: 0 });
  for (const i of [0, 2]) {
    await k(page, `sec-${i}`).click();
    expect(await fits(page)).toEqual({ outside: 0, sideways: 0 });
  }
});

test('deleting the account: a danger zone, a dialog that asks for the word, then a goodbye', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  await signIn(page);
  await k(page, 'sec-2').click();
  await expect(scene(page, '.ac-zone h2')).toHaveText(AR.delete.zone);
  await k(page, 'del-open').click();
  const dialog = scene(page, '[data-dialog="delete"]');
  await expect(dialog).toHaveAttribute('role', 'alertdialog');
  await expect(dialog.locator('li')).toHaveText(AR.delete.losses);
  expect(await focused(page)).toBe('f-del-word');
  // The page behind is out of reach while it is open.
  await expect(scene(page, '.ac-page-body')).toHaveAttribute('inert', '');
  const final = k(page, 'del-confirm');
  await expect(final).toBeDisabled();
  await k(page, 'f-del-word').pressSequentially('حذ');
  await expect(final).toBeDisabled();
  await k(page, 'f-del-word').pressSequentially('ف');
  await expect(final).toBeEnabled();
  expect(await focused(page)).toBe('f-del-word');
  // Tab and Shift+Tab stay inside.
  await page.keyboard.press('Tab');
  expect(await focused(page)).toBe('del-cancel');
  await page.keyboard.press('Tab');
  expect(await focused(page)).toBe('del-confirm');
  await page.keyboard.press('Tab');
  expect(await focused(page)).toBe('f-del-word');
  await page.keyboard.press('Shift+Tab');
  expect(await focused(page)).toBe('del-confirm');
  // Esc keeps the account.
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  expect(await focused(page)).toBe('del-open');
  await k(page, 'del-open').click();
  await expect(k(page, 'f-del-word')).toHaveValue('');
  await k(page, 'f-del-word').fill('حذف');
  await k(page, 'del-confirm').click();
  await expect(k(page, 'heading')).toHaveText(AR.delete.byeTitle);
  await expect(scene(page, '.ac-bye')).toHaveAttribute('role', 'status');
  await k(page, 'bye-again').click();
  await expect(k(page, 'heading')).toHaveText(AR.signin.title);
  expect(errors).toEqual([]);
});

test('the providers: Google and Apple in their neutral colours, Nafath through its number, then signed in', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page, { account: { template: 'account-steps' } });
  const google = k(page, 'via-google');
  const apple = k(page, 'via-apple');
  const colors = (l) => l.evaluate((b) => [getComputedStyle(b).backgroundColor, getComputedStyle(b).color]);
  expect(await colors(google)).toEqual(['rgb(255, 255, 255)', 'rgb(31, 31, 31)']);
  expect(await colors(apple)).toEqual(['rgb(0, 0, 0)', 'rgb(255, 255, 255)']);
  await page.locator('[data-preview-mode="dark"]').click();
  expect(await colors(apple)).toEqual(['rgb(255, 255, 255)', 'rgb(0, 0, 0)']);
  // Each glyph is the icon pack's, drawn in the text's colour; no picture is loaded.
  await expect(scene(page, '.ac-provider svg path').first()).toBeVisible();
  await expect(scene(page, '.ac-provider img')).toHaveCount(0);
  await k(page, 'via-nafath').click();
  const dialog = scene(page, '[data-dialog="nafath"]');
  await expect(dialog).toHaveAttribute('role', 'dialog');
  await expect(dialog.locator('.ac-number')).toHaveText('42');
  expect(await focused(page)).toBe('nafath-confirm');
  await k(page, 'nafath-confirm').click();
  await expect(k(page, 'heading')).toHaveText(AR.profile.title);
  await expect(scene(page, '.hw-toast')).toHaveText('دخلت عبر نفاذ.');
  // Google signs in at once.
  await k(page, 'signout').click();
  await k(page, 'via-google').click();
  await expect(scene(page, '.hw-toast')).toHaveText('دخلت عبر Google.');
  expect(errors).toEqual([]);
});

test('the steps layout: one question at a time with a progress line, back and next', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page, { account: { template: 'account-steps' } });
  const bar = scene(page, '.ac-progress [role="progressbar"]');
  await expect(bar).toHaveAttribute('aria-valuenow', '1');
  await expect(bar).toHaveAttribute('aria-valuemax', '2');
  await expect(k(page, 'heading')).toHaveText(AR.steps.ask.phone);
  await k(page, 'to-signup').click();
  // Sign up, full, with a phone: name, phone, password, terms, then the code.
  await expect(bar).toHaveAttribute('aria-valuemax', '5');
  await expect(k(page, 'heading')).toHaveText(AR.steps.ask.name);
  await k(page, 'f-su-name').fill('سارة');
  await k(page, 'su-submit').click();
  await expect(bar).toHaveAttribute('aria-valuenow', '2');
  expect(await focused(page)).toBe('f-su-id');
  await k(page, 'su-back').click();
  await expect(k(page, 'f-su-name')).toHaveValue('سارة');
  await k(page, 'su-submit').click();
  await k(page, 'f-su-id').fill('0551234567');
  await k(page, 'su-submit').click();
  await expect(k(page, 'heading')).toHaveText(AR.steps.ask.newPassword);
  await k(page, 'f-su-pass').fill('abc12345!xy');
  await k(page, 'f-su-pass2').fill('abc12345!xy');
  await k(page, 'su-submit').click();
  await expect(k(page, 'heading')).toHaveText(AR.steps.ask.terms);
  await k(page, 'su-terms').check();
  await k(page, 'su-submit').click();
  await expect(k(page, 'heading')).toHaveText(AR.otp.title);
  await expect(bar).toHaveAttribute('aria-valuenow', '5');
  await page.keyboard.type('123456');
  await expect(k(page, 'heading')).toHaveText(AR.profile.title);
  await expect(scene(page, '.hw-toast')).toContainText('سارة');
  expect(errors).toEqual([]);
});

test('the email-link method: send the link, check the email, a countdown, then signed in', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page, { account: { template: 'account-plain' }, lang: 'en' });
  await expect(scene(page, '.ac-auth')).toHaveAttribute('data-layout', 'plain');
  await expect(scene(page, '.ac-provider')).toHaveCount(0);
  await expect(k(page, 'f-si-pass')).toHaveCount(0);
  await expect(k(page, 'si-forgot')).toHaveCount(0);
  await expect(k(page, 'si-submit')).toHaveText(EN.signin.sendLink);
  await k(page, 'f-si-id').fill('sara@example.com');
  await k(page, 'si-submit').click();
  await expect(k(page, 'heading')).toHaveText(EN.signin.linkTitle);
  await expect(scene(page, '.hw-alert--success')).toHaveText(EN.signin.linkBody);
  await expect(scene(page, '[data-wait]')).toContainText('Send again in');
  await k(page, 'link-open').click();
  await expect(k(page, 'heading')).toHaveText(EN.profile.title);
  expect(errors).toEqual([]);
});

test('every layout and method fits a phone in both languages, and the keyboard reaches the controls', async ({
  page
}) => {
  test.setTimeout(60000);
  await page.setViewportSize({ width: 375, height: 800 });
  const errors = watchErrors(page);
  await open(page);
  await page.evaluate(() => window.Hawiya.library.load('account'));
  for (const t of LAYOUTS) {
    await page.evaluate(
      (a) =>
        window.Hawiya.state.change((c) => {
          c.selections.account = { template: a };
        }),
      t
    );
    for (const lang of ['ar', 'en']) {
      await page.locator(`[data-preview-lang="${lang}"]`).click();
      await expect(scene(page, '.ac-auth')).toHaveAttribute('data-layout', t.slice(8));
      expect([t, lang, await fits(page)]).toEqual([t, lang, { outside: 0, sideways: 0 }]);
    }
  }
  // The split layout stacks on a phone: the brand half above the form.
  await page.evaluate(() =>
    window.Hawiya.state.change((c) => {
      c.selections.account = { template: 'account-split' };
    })
  );
  const stacked = await page.evaluate(() => {
    const r = document.getElementById('preview').shadowRoot;
    const a = r.querySelector('.ac-brandside').getBoundingClientRect();
    const b = r.querySelector('.ac-card').getBoundingClientRect();
    return a.bottom <= b.top + 1;
  });
  expect(stacked).toBe(true);
  // The keyboard: entering the example puts its first control in reach, Tab goes on through the form.
  expect(await page.evaluate(() => window.Hawiya.preview.enter())).toBe(true);
  expect(await focused(page)).toBe('top-signup');
  await page.keyboard.press('Tab');
  expect(await focused(page)).toBe('f-si-id');
  await page.keyboard.press('Tab');
  expect(await focused(page)).toBe('f-si-pass');
  expect(errors).toEqual([]);
});
