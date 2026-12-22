/* global DataTransfer, ClipboardEvent -- used inside page.evaluate, which runs in the browser */
// The account example in an iPhone (add-ons batch 3, picker/scenes/account.js, H.scenes['account-mobile']): the same
// screens as on the web, built by the same builders inside the phone kit: sign in, sign up, forgot the password,
// the six-box code (paste included), the profile, the plan and invoices (a list), and deleting the account in a
// sheet that holds the focus; the tab bar moves between the account's sections. It follows the identity's app shell
// (add-ons batch 6, part C): a Material 3 app on Android, the identity's own look in the unified shell, an invoice's
// swipe actions and the plan's pull to refresh.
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
  return ctx.self.Hawiya.scenes['account-mobile'].text;
})();
const AR = TEXT.ar;
const EN = TEXT.en;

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
  // The mobile-app type lists it (its key shows). Since the identities with their own layout (21f02de), the page keeps
  // on screen only the chosen type's examples (the lead ones while no type is chosen), so a later choice (an app
  // shell, an account layout) moved an example opened by the engine away: it is opened as a user would, type first.
  await page.locator('#project-type').selectOption('mobile-app');
  await page.locator('[data-preview-scene="account-mobile"]').click();
  await page.locator(`[data-preview-lang="${o.lang || 'ar'}"]`).click();
}
const k = (page, key) => page.locator(`#preview [data-k="${key}"]`);
const scene = (page, css) => page.locator(`#preview .scene ${css}`);
const focused = (page) =>
  page.evaluate(() => {
    const a = document.getElementById('preview').shadowRoot.activeElement;
    return a ? a.getAttribute('data-k') : null;
  });
// The identity's app shell (add-ons batch 6): a preset of «شكل تطبيق الجوال» (its templates load on demand).
async function useShell(page, shell) {
  const ok = await page.evaluate(async (s) => {
    await window.Hawiya.library.load('mobile-shell');
    return window.Hawiya.state.change((c) => (c.selections['mobile-shell'] = { template: s }), ['mobile-shell']);
  }, shell);
  expect(ok).toBe(true);
}
async function signIn(page) {
  await k(page, 'f-si-id').fill('sara@example.com');
  await k(page, 'f-si-pass').fill('Hawiya-2026');
  await k(page, 'si-submit').click();
  await expect(k(page, 'heading')).toHaveText(AR.profile.title);
}

test('in an iPhone: the sign-in screen first, the identity’s button, nothing over it', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  await expect(scene(page, '.dv-phone')).toBeVisible();
  const screen = scene(page, '.ios-screen.ac-screen');
  await expect(screen).toHaveAttribute('data-screen', 'signin');
  await expect(screen).toHaveAttribute('data-layout', 'card');
  await expect(k(page, 'heading')).toHaveText(AR.signin.title);
  await expect(k(page, 'si-submit')).toHaveClass(/hw-btn/);
  for (const covers of ['.ios-sheet', '.ios-dim', '.ios-alert', '.hw-toast'])
    await expect(scene(page, covers)).toHaveCount(0);
  await expect(scene(page, '.ac-provider')).toHaveText([AR.providers.google, AR.providers.apple]);
  // The approximate label: the example is in a device.
  await expect(page.locator('#approx-badge')).toBeVisible();
  expect(errors).toEqual([]);
});

// The core app screens (add-ons batch 6, part B) come seventh, after it.
test('the mobile-app type lists it sixth, after its five examples', async ({ page }) => {
  await open(page);
  await page.locator('#project-type').selectOption('mobile-app');
  const keys = page.locator('.seg-scenes [data-preview-scene]:not([hidden])');
  await expect(keys).toHaveCount(7);
  await expect(keys.nth(5)).toHaveAttribute('data-preview-scene', 'account-mobile');
  await expect(keys.nth(5)).toHaveText(require('../../picker/i18n/ar.js')['preview.example.accountMobile']);
  await expect(keys.last()).toHaveAttribute('data-preview-scene', 'app-flows');
  await keys.nth(5).click();
  await expect(scene(page, '.ac-screen')).toBeVisible();
});

test('sign in with errors next to the fields, then the account with its tab bar', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'si-submit').click();
  await expect(scene(page, '#ac-si-id-err')).toHaveText(AR.errors.email);
  await expect(k(page, 'f-si-id')).toHaveAttribute('aria-invalid', 'true');
  await k(page, 'show-si-pass').click();
  await expect(k(page, 'f-si-pass')).toHaveAttribute('type', 'text');
  await signIn(page);
  const tabs = scene(page, '.ios-tabbar .ios-tab');
  await expect(tabs).toHaveText(AR.sections);
  await expect(k(page, 'sec-0')).toHaveAttribute('aria-current', 'page');
  await k(page, 'sec-1').click();
  await expect(k(page, 'heading')).toHaveText(AR.billing.title);
  await k(page, 'sec-0').click();
  await k(page, 'signout').click();
  await expect(k(page, 'heading')).toHaveText(AR.signin.title);
  expect(errors).toEqual([]);
});

test('sign up and forgot the password, in the phone', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page, { clock: true });
  await k(page, 'to-signup').click();
  await expect(k(page, 'heading')).toHaveText(AR.signup.title);
  await k(page, 'su-submit').click();
  await expect(scene(page, '#ac-su-name-err')).toHaveText(AR.errors.name);
  await k(page, 'to-signin').click();
  await k(page, 'si-forgot').click();
  await expect(k(page, 'heading')).toHaveText(AR.forgot.title);
  await k(page, 'f-fp-id').fill('sara@example.com');
  await k(page, 'fp-submit').click();
  await page.clock.runFor(700);
  await expect(scene(page, '.hw-alert--success')).toHaveText(AR.forgot.sentBody);
  await expect(scene(page, '[data-wait]')).toHaveText('إعادة الإرسال بعد 30 ثانية');
  await page.clock.runFor(30000);
  await expect(k(page, 'fp-resend')).toBeVisible();
  expect(errors).toEqual([]);
});

test('the code in the phone: paste fills the six boxes, a wrong one shows the danger alert', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page, { account: { template: 'account-phone' }, clock: true });
  await k(page, 'f-si-id').fill('+966551234567');
  await k(page, 'si-submit').click();
  await page.clock.runFor(700);
  await expect(k(page, 'heading')).toHaveText(AR.otp.title);
  await expect(scene(page, 'bdi.hw-tel[data-masked]')).toHaveText('+966 55 ••• 4567');
  await expect(scene(page, '.ac-code input')).toHaveCount(6);
  const paste = (text) =>
    k(page, 'otp-0').evaluate((input, t) => {
      const dt = new DataTransfer();
      dt.setData('text', t);
      input.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true }));
    }, text);
  await paste('654321');
  await expect(k(page, 'otp-5')).toHaveValue('1');
  await page.clock.runFor(700);
  await expect(scene(page, '.hw-alert.hw-alert--danger')).toContainText(AR.otp.wrong[0]);
  // Arabic-Indic digits are digits too.
  await paste('١٢٣٤٥٦');
  await page.clock.runFor(700);
  await expect(k(page, 'heading')).toHaveText(AR.profile.title);
  expect(errors).toEqual([]);
});

test('plan and invoices in the phone: a list with the riyal sign; the plan sheet holds the focus', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  await signIn(page);
  await k(page, 'sec-1').click();
  await expect(scene(page, '[data-renews]')).toContainText('2026');
  const rows = scene(page, '.ac-invoices > li');
  await expect(rows).toHaveCount(4);
  await expect(scene(page, '.ac-invoices')).toHaveAttribute('aria-labelledby', 'ac-inv-title');
  expect(
    await rows
      .first()
      .locator('.ac-inv')
      .evaluate((r) => getComputedStyle(r).display)
  ).toBe('grid');
  await expect(rows.first().locator('svg.hw-riyal')).toHaveCount(1);
  await k(page, 'plan-change').click();
  const sheet = scene(page, '.ios-sheet[data-dialog="plan"]');
  await expect(sheet).toHaveAttribute('role', 'dialog');
  await expect(sheet.locator('svg.hw-riyal')).toHaveCount(3);
  await expect(scene(page, '.ios-scroll')).toHaveAttribute('inert', '');
  await expect(scene(page, '.ios-tabbar')).toHaveAttribute('inert', '');
  expect(await focused(page)).toBe('plan-opt-1');
  for (let i = 0; i < 4; i++) await page.keyboard.press('Tab');
  expect(['plan-opt-1', 'plan-cancel', 'plan-confirm']).toContain(await focused(page));
  await page.keyboard.press('Escape');
  await expect(sheet).toHaveCount(0);
  expect(await focused(page)).toBe('plan-change');
  await k(page, 'plan-change').click();
  await k(page, 'plan-opt-0').click();
  await k(page, 'plan-confirm').click();
  await expect(scene(page, '.ac-plan-name')).toHaveText(AR.billing.plans[0][0]);
  expect(errors).toEqual([]);
});

test('deleting the account in the phone: the word, the disabled key, Esc, then the goodbye', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page, { lang: 'en' });
  await k(page, 'f-si-id').fill('sara@example.com');
  await k(page, 'f-si-pass').fill('Hawiya-2026');
  await k(page, 'si-submit').click();
  await expect(k(page, 'heading')).toHaveText(EN.profile.title);
  await k(page, 'sec-2').click();
  await k(page, 'del-open').click();
  const sheet = scene(page, '.ios-sheet[data-dialog="delete"]');
  await expect(sheet).toHaveAttribute('role', 'alertdialog');
  expect(await focused(page)).toBe('f-del-word');
  await expect(k(page, 'del-confirm')).toBeDisabled();
  await k(page, 'f-del-word').fill('delete');
  await expect(k(page, 'del-confirm')).toBeDisabled();
  await page.keyboard.press('Escape');
  await expect(sheet).toHaveCount(0);
  expect(await focused(page)).toBe('del-open');
  await k(page, 'del-open').click();
  await k(page, 'f-del-word').fill('DELETE');
  await expect(k(page, 'del-confirm')).toBeEnabled();
  await k(page, 'del-confirm').click();
  await expect(k(page, 'heading')).toHaveText(EN.delete.byeTitle);
  await k(page, 'bye-again').click();
  await expect(k(page, 'heading')).toHaveText(EN.signin.title);
  expect(errors).toEqual([]);
});

for (const shell of [null, 'shell-android', 'shell-unified'])
  test(`every layout fits inside the phone in both languages${shell ? ': ' + shell : ''}`, async ({ page }) => {
    const errors = watchErrors(page);
    await open(page);
    if (shell) await useShell(page, shell);
    await page.evaluate(() => window.Hawiya.library.load('account'));
    for (const t of ['account-card', 'account-split', 'account-plain', 'account-phone', 'account-steps']) {
      await page.evaluate(
        (a) =>
          window.Hawiya.state.change((c) => {
            c.selections.account = { template: a };
          }),
        t
      );
      for (const lang of ['ar', 'en']) {
        await page.locator(`[data-preview-lang="${lang}"]`).click();
        await expect(scene(page, '.ac-screen')).toHaveAttribute('data-layout', t.slice(8));
        const worst = await page.evaluate(() => {
          const r = document.getElementById('preview').shadowRoot;
          const box = r.querySelector('.app-screen').getBoundingClientRect();
          let w = 0;
          r.querySelectorAll('.app-screen *').forEach((n) => {
            const b = n.getBoundingClientRect();
            if (b.width === 0) return;
            w = Math.max(w, box.left - b.left, b.right - box.right);
          });
          return Math.round(w);
        });
        expect([t, lang, worst]).toEqual([t, lang, 0]);
      }
    }
    expect(errors).toEqual([]);
  });

// Add-ons batch 6, part C: the example follows the identity's app shell («شكل تطبيق الجوال»).
test('on Android: a Material 3 account, its top app bar, navigation bar, bottom sheets, snackbars', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await useShell(page, 'shell-android');
  await expect(scene(page, '.dv-phone.dv-droid .md-screen.ac-screen')).toHaveCount(1);
  await expect(scene(page, '.ios-screen, .ios-tabbar, .ios-sheet')).toHaveCount(0);
  // The sign-in screens have no bar; the account has Material's top app bar and navigation bar.
  await expect(scene(page, '.md-topbar')).toHaveCount(0);
  await signIn(page);
  await expect(scene(page, '.md-topbar h1')).toHaveText(AR.app);
  await expect(scene(page, '.md-navbar .md-nav-item')).toHaveText(AR.sections);
  await expect(k(page, 'sec-0')).toHaveAttribute('aria-current', 'page');
  await k(page, 'sec-1').click();
  await expect(k(page, 'heading')).toHaveText(AR.billing.title);
  // The plan's sheet: a half bottom sheet with its handle, the page and the bar behind it inert.
  await k(page, 'plan-change').click();
  const sheet = scene(page, '.md-sheet[data-dialog="plan"]');
  await expect(sheet).toHaveAttribute('role', 'dialog');
  await expect(sheet).toHaveAttribute('data-kind', 'half');
  await expect(sheet.locator('.md-handle')).toHaveCount(1);
  await expect(scene(page, '.md-scroll')).toHaveAttribute('inert', '');
  await expect(scene(page, '.md-navbar')).toHaveAttribute('inert', '');
  expect(await focused(page)).toBe('plan-opt-1');
  await page.keyboard.press('Escape');
  await expect(sheet).toHaveCount(0);
  expect(await focused(page)).toBe('plan-change');
  // A download says so in a snackbar.
  await k(page, 'dl-0').click();
  await expect(scene(page, '.md-snackbar')).toContainText(AR.billing.downloading.replace('{no}', 'INV-2026-0112'));
  expect(errors).toEqual([]);
});

test('the unified look: the identity’s own shapes in the iPhone, a centered header, card sheets', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  await useShell(page, 'shell-unified');
  await expect(scene(page, '.dv-phone:not(.dv-droid) .md-screen.un-screen')).toHaveCount(1);
  await signIn(page);
  await expect(scene(page, '.md-topbar[data-size="center"] h1')).toHaveText(AR.app);
  await k(page, 'sec-2').click();
  await k(page, 'del-open').click();
  await expect(scene(page, '.md-sheet[data-dialog="delete"]')).toHaveAttribute('data-kind', 'card');
  expect(errors).toEqual([]);
});

test('swipe and refresh follow the app shell: an invoice’s actions by swipe or «⋯»; a pull or its key syncs the plan', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await signIn(page);
  await expect(k(page, 'ac-account-refresh')).toHaveCount(0);
  await k(page, 'sec-1').click();
  // «⋯» on an invoice: download it, email it.
  await k(page, 'inv-0-more').click();
  await expect(k(page, 'inv-0-more')).toHaveAttribute('aria-expanded', 'true');
  expect(await focused(page)).toBe('inv-0-act-0');
  await expect(k(page, 'inv-0-act-0')).toHaveText(AR.billing.download);
  await expect(k(page, 'inv-0-act-1')).toHaveText(AR.billing.swipe);
  await k(page, 'inv-0-act-1').click();
  await expect(scene(page, '.hw-toast')).toContainText(AR.billing.emailed.replace('{no}', 'INV-2026-0112'));
  expect(await focused(page)).toBe('inv-0-more');
  await expect(k(page, 'inv-0-more')).toHaveAttribute('aria-expanded', 'false');
  // A swipe toward the start shows them too.
  const row = scene(page, '.ac-inv[data-invoice="INV-2026-0085"]');
  await row.evaluate((n) => n.scrollIntoView({ block: 'center' }));
  const b = await row.boundingBox();
  const y = b.y + b.height / 2;
  await page.mouse.move(b.x + 40, y);
  await page.mouse.down();
  for (let i = 1; i <= 8; i++) await page.mouse.move(b.x + 40 + i * 25, y);
  await page.mouse.up();
  await expect(k(page, 'inv-2-more')).toHaveAttribute('aria-expanded', 'true');
  // The row's spring first: a key still under the row would make the browser scroll, and a scroll closes the row.
  await expect(row.locator('xpath=ancestor::*[contains(@class, "app-row-main")]')).toHaveCSS('translate', '152px');
  await k(page, 'inv-2-act-0').click();
  await expect(scene(page, '.hw-toast')).toContainText(AR.billing.downloading.replace('{no}', 'INV-2026-0085'));
  // Pulling the plan down (or its «Refresh» key) brings it up to date.
  await k(page, 'ac-account-refresh').focus();
  await page.keyboard.press('Enter');
  await expect(scene(page, '[data-scroll="ac-account"]')).toHaveAttribute('data-pull', 'busy');
  await expect(scene(page, '.hw-toast')).toContainText(AR.billing.synced);
  await expect(scene(page, '[data-scroll="ac-account"]')).toHaveAttribute('data-pull', 'idle');
  // «بسيط»: no swipe and no refresh; the download key stays.
  await useShell(page, 'shell-simple');
  await expect(k(page, 'inv-0-more')).toHaveCount(0);
  await expect(k(page, 'ac-account-refresh')).toHaveCount(0);
  await expect(k(page, 'dl-0')).toBeVisible();
  expect(errors).toEqual([]);
});
