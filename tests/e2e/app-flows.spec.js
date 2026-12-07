// The core app screens (add-ons batch 6, part B, «شاشات التطبيق الأساسية»): four presets, each card drawing its
// welcome and its paywall in small phones; a row per part (welcome, permissions, biometric sign-in, paywall, rating,
// offline, update), each an adjustment of the template; a choice of screen, and the live phone is the app kit at work
// (scenes/app-kit.js): the welcome pages turn, the permission card leads to the system's own dialog (iOS's alert or
// Android's, no OS logo), the sign-in checks the face or the finger with a passcode always there, the paywall states the
// price, the period, how to cancel and restore purchases, the rating asks in the app before the store, offline retries
// and the update prompt waits or blocks; a draft from before the element reopens unchanged.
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
const FLOWS = DATA.templates['app-flows'];
const BEFORE = JSON.parse(fs.readFileSync(path.join(ROOT, 'tests/fixtures/storage/before-flows.json'), 'utf8'));
const PARTS = ['welcome', 'permissions', 'biometric', 'paywall', 'rating', 'offline', 'update'];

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
const panel = (page) => page.locator('#g-panel-app-flows');
const card = (page, id) => panel(page).locator(`[data-template="${id}"]`);
const key = (page, part, value) => panel(page).locator(`[data-flows-${part}="${value}"]`);
const phone = (page) => panel(page).locator('[data-flows-sample] .st-phone');
const k = (page, name) => phone(page).locator(`[data-k="${name}"]`);
const show = (page, what) => panel(page).locator(`[data-flows-show="${what}"]`).click();
const toast = (page) => phone(page).locator('.app-toast[role="status"]');

async function openFlows(page, shell) {
  if (shell)
    await page.evaluate(
      (s) => window.Hawiya.state.change((c) => (c.selections['mobile-shell'] = { template: s }), ['mobile-shell']),
      shell
    );
  await page.locator('[data-element="app-flows"] > .g-toggle').click();
  await expect(panel(page).locator('[data-template]')).toHaveCount(FLOWS.length);
}
// What the live phone draws now.
function live(page) {
  return phone(page).evaluate((host) => {
    const r = host.shadowRoot;
    const flow = r.querySelector('.app-flow');
    const a = r.activeElement;
    return {
      frame: r.querySelector('.dv-phone').className,
      flow: flow ? flow.className : null,
      welcome: flow && flow.getAttribute('data-welcome'),
      paywall: flow && flow.getAttribute('data-paywall'),
      title: (r.querySelector('.app-flow h1, .app-alert h2, .app-sheet h2') || {}).textContent || null,
      focus: a ? a.getAttribute('data-k') : null
    };
  });
}

test('the gallery: four presets, each card its welcome and paywall in small phones; the default is the standard', async ({
  page
}) => {
  const errors = watchErrors(page);
  await page.goto(PAGE);
  await expect(page.locator('[data-element="app-flows"] .g-toggle-label')).toHaveText(ar['element.appFlows']);
  await openFlows(page);
  expect(FLOWS.map((t) => t.id)).toEqual(['flows-standard', 'flows-quick', 'flows-premium', 'flows-secure']);
  expect(FLOWS.map((t) => t.name.ar)).toEqual(['الأساسي', 'سريع ومباشر', 'اشتراك مميز', 'آمن وصارم']);
  for (const t of FLOWS) {
    const drawn = await card(page, t.id)
      .locator('[data-app-template]')
      .evaluate((host) => {
        const r = host.shadowRoot;
        return {
          phones: r.querySelectorAll('.dv-phone').length,
          welcome: r.querySelector('.app-welcome').getAttribute('data-welcome'),
          paywall: r.querySelector('.app-paywall').getAttribute('data-paywall'),
          inert: r.querySelector('.st-stage').hasAttribute('inert')
        };
      });
    expect(drawn, t.id).toEqual({
      phones: 2,
      welcome: t.tokens.flows.welcome.$value,
      paywall: t.tokens.flows.paywall.$value,
      inert: true
    });
  }
  await expect(card(page, 'flows-standard')).toHaveAttribute('aria-checked', 'true');
  expect((await identity(page)).extensions.app.flows).toEqual({
    welcome: 'swipe',
    permissions: 'pre-prompt',
    biometric: 'both',
    paywall: 'plans',
    rating: 'stars',
    offline: 'banner',
    update: 'soft'
  });
  expect(errors).toEqual([]);
});

test('the rows: each part an adjustment of the template; the live phone follows; a card clears them', async ({
  page
}) => {
  const errors = watchErrors(page);
  await page.goto(PAGE);
  await openFlows(page);
  for (const p of PARTS) await expect(panel(page).locator(`[data-app-part="${p}"]`)).toBeVisible();
  expect(await live(page)).toMatchObject({ frame: 'dv-phone', welcome: 'swipe' });
  await key(page, 'welcome', 'video').click();
  await key(page, 'paywall', 'compare').click();
  await key(page, 'offline', 'screen').click();
  expect((await choices(page)).selections['app-flows']).toEqual({
    template: 'flows-standard',
    overrides: { welcome: 'video', paywall: 'compare', offline: 'screen' }
  });
  await expect(key(page, 'welcome', 'video')).toHaveAttribute('aria-checked', 'true');
  expect((await live(page)).welcome).toBe('video');
  await expect(phone(page).locator('.app-welcome-poster')).toBeVisible();
  await show(page, 'paywall');
  expect((await live(page)).paywall).toBe('compare');
  await expect(phone(page).locator('.app-compare tbody tr')).toHaveCount(4);
  await show(page, 'offline');
  expect((await live(page)).flow).toContain('app-offline');
  // Back to the template's own value: the adjustment is dropped.
  await key(page, 'welcome', 'swipe').click();
  expect((await choices(page)).selections['app-flows'].overrides).toEqual({ paywall: 'compare', offline: 'screen' });
  // A card sets every part, its adjustments cleared.
  await card(page, 'flows-secure').click();
  expect((await choices(page)).selections['app-flows']).toEqual({ template: 'flows-secure' });
  await expect(key(page, 'update', 'forced')).toHaveAttribute('aria-checked', 'true');
  expect(errors).toEqual([]);
});

test('on iPhone: the welcome pages, the permission card and its system alert, the sign-in and its passcode', async ({
  page
}) => {
  const errors = watchErrors(page);
  await page.goto(PAGE);
  await openFlows(page);
  // The welcome pages: the next key, the arrow keys and the dots turn them; the last key starts.
  await expect(k(page, 'fw-dot-0')).toHaveAttribute('aria-current', 'step');
  await k(page, 'fw-next').click();
  await expect(k(page, 'fw-dot-1')).toHaveAttribute('aria-current', 'step');
  expect((await live(page)).title).toBe(ar['gallery.flows.demo.pageTwoTitle']);
  await k(page, 'fw-pages').focus();
  await page.keyboard.press('ArrowLeft'); // forward in Arabic
  await expect(k(page, 'fw-dot-2')).toHaveAttribute('aria-current', 'step');
  await expect(k(page, 'fw-next')).toHaveText(/ابدأ/);
  await k(page, 'fw-dot-0').click();
  await expect(k(page, 'fw-dot-0')).toHaveAttribute('aria-current', 'step');
  await k(page, 'fw-skip').click();
  await expect(toast(page)).toContainText(ar['gallery.flows.demo.signedIn']);

  // The permission: the card says why first, then the system's alert (three keys, stacked), true to iOS.
  await show(page, 'permissions');
  expect((await live(page)).title).toBe(ar['gallery.flows.demo.preTitle']);
  await k(page, 'fp-allow').click();
  const alert = phone(page).locator('.ios-alert[data-system="true"]');
  await expect(alert).toBeVisible();
  await expect(alert.locator('h2')).toHaveText('السماح لـ «حبّة» باستخدام موقعك؟');
  await expect(alert.locator('p')).toHaveText(ar['gallery.flows.demo.reason']);
  await expect(alert.locator('.ios-alert-actions[data-stack="true"] button')).toHaveText([
    'السماح مرة واحدة',
    'السماح أثناء استخدام التطبيق',
    'عدم السماح'
  ]);
  await expect(k(page, 'fp-sys-deny')).toBeFocused();
  await k(page, 'fp-sys-while').click();
  await expect(alert).toHaveCount(0);
  await expect(toast(page)).toContainText(ar['gallery.flows.demo.allowed']);
  // Asked in context: no card, the key where the feature is asks the system at once.
  await key(page, 'permissions', 'inline').click();
  await show(page, 'permissions');
  await expect(phone(page).locator('.app-preprompt')).toHaveCount(0);
  await k(page, 'fp-inline').click();
  await expect(alert).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(toast(page)).toContainText(ar['gallery.flows.demo.denied']);

  // The sign-in: both methods (the iPhone's face first, the finger second), and the passcode always.
  await show(page, 'biometric');
  await expect(k(page, 'fb-main')).toHaveText('الدخول بالوجه');
  await expect(k(page, 'fb-other')).toHaveText('أو الدخول بالبصمة');
  await expect(k(page, 'fb-fallback')).toHaveText('استخدم رمز الدخول');
  await k(page, 'fb-main').click();
  const hud = phone(page).locator('.app-bio-hud');
  await expect(hud).toHaveAttribute('data-phase', 'scan');
  await expect(hud).toHaveAttribute('role', 'status');
  await expect(hud).toHaveAttribute('data-phase', 'ok');
  await expect(hud).toHaveCount(0, { timeout: 3000 });
  await expect(toast(page)).toContainText(ar['gallery.flows.demo.signedIn']);
  // The fallback: six digits on the pad (or the keyboard), a digit erased.
  await k(page, 'fb-fallback').click();
  await expect(phone(page).locator('.app-passcode h1')).toHaveText('أدخل رمز الدخول');
  await k(page, 'fb-pass-1').click();
  await k(page, 'fb-pass-2').click();
  await expect(phone(page).locator('.app-pass-dot[data-on="true"]')).toHaveCount(2);
  await k(page, 'fb-pass-erase').click();
  await expect(phone(page).locator('.app-pass-dot[data-on="true"]')).toHaveCount(1);
  await k(page, 'fb-pass-1').focus();
  for (const d of ['2', '3', '4', '5', '6']) await page.keyboard.press(d);
  await expect(phone(page).locator('.app-passcode')).toHaveCount(0);
  await expect(toast(page)).toContainText(ar['gallery.flows.demo.signedIn']);
  expect(await page.evaluate(() => window.Hawiya.appKit.vibrations())).toBe(0);
  expect(errors).toEqual([]);
});

test('on iPhone: the paywall, the rating before the store, offline and the update prompt', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto(PAGE);
  await openFlows(page);
  // The paywall: the plans as a radio group (arrow keys), the price and period, how to cancel, restore purchases.
  await show(page, 'paywall');
  const plans = phone(page).locator('.app-plans[role="radiogroup"] [role="radio"]');
  await expect(plans).toHaveCount(2);
  await expect(k(page, 'fy-plan-year')).toHaveAttribute('aria-checked', 'true');
  await expect(k(page, 'fy-plan-month')).toContainText('شهريًا');
  await expect(k(page, 'fy-plan-year').locator('.hw-money')).toBeVisible();
  await k(page, 'fy-plan-year').focus();
  await page.keyboard.press('ArrowUp');
  await expect(k(page, 'fy-plan-month')).toHaveAttribute('aria-checked', 'true');
  await expect(k(page, 'fy-plan-month')).toBeFocused();
  await expect(phone(page).locator('.app-paywall-cancel')).toContainText('App Store');
  await expect(phone(page).locator('.app-paywall-cancel')).toContainText('ألغِه');
  await k(page, 'fy-restore').click();
  await expect(toast(page)).toContainText(ar['gallery.flows.demo.restored']);
  await k(page, 'fy-buy').click();
  await expect(toast(page)).toContainText(ar['gallery.flows.demo.subscribed']);

  // The rating: stars in the app; send waits for a star; five lead to the store's own prompt, named in words.
  await show(page, 'rating');
  const rate = phone(page).locator('.app-rate');
  await expect(rate).toHaveAttribute('data-stage', 'ask');
  await expect(k(page, 'fr-send')).toBeDisabled();
  await k(page, 'fr-star-5').click();
  await expect(k(page, 'fr-star-5')).toHaveAttribute('aria-checked', 'true');
  await k(page, 'fr-send').click();
  await expect(rate).toHaveAttribute('data-stage', 'store');
  await expect(k(page, 'fr-store')).toHaveText('قيّمنا في المتجر');
  await expect(rate.locator('p')).toContainText('App Store');
  await expect(rate.locator('img, svg[aria-label]')).toHaveCount(0);
  await k(page, 'fr-store').click();
  await expect(toast(page)).toContainText(ar['gallery.flows.demo.storeOpened']);
  // A poor answer asks what to improve, in the app; thumbs answer at once.
  await show(page, 'rating');
  await k(page, 'fr-star-2').click();
  await k(page, 'fr-send').click();
  await expect(rate).toHaveAttribute('data-stage', 'feedback');
  await expect(k(page, 'fr-text')).toBeFocused();
  await key(page, 'rating', 'thumbs').click();
  await show(page, 'rating');
  await k(page, 'fr-up').click();
  await expect(rate).toHaveAttribute('data-stage', 'store');

  // Offline: a banner over what was saved (its retry key works), or a full screen.
  await show(page, 'offline');
  const banner = phone(page).locator('.app-offline-banner[role="status"]');
  await expect(banner).toContainText('أنت غير متصل');
  await k(page, 'fo-retry').click();
  await expect(k(page, 'fo-retry')).toBeDisabled();
  await expect(k(page, 'fo-retry')).toBeEnabled({ timeout: 3000 });
  await key(page, 'offline', 'screen').click();
  await show(page, 'offline');
  await expect(phone(page).locator('.app-offline h1')).toHaveText('لا يوجد اتصال بالإنترنت');

  // The update: soft, a card sheet that can wait; forced, a screen with only the update key.
  await show(page, 'update');
  const sheet = phone(page).locator('.app-sheet[data-kind="card"]');
  await expect(sheet).toBeVisible();
  await expect(sheet.locator('h2')).toHaveText('إصدار جديد متاح');
  await k(page, 'fu-later').click();
  await expect(sheet).toHaveCount(0);
  await key(page, 'update', 'forced').click();
  await show(page, 'update');
  const blocker = phone(page).locator('.app-update[role="alertdialog"]');
  await expect(blocker).toBeVisible();
  await expect(blocker.locator('button')).toHaveCount(1);
  await expect(k(page, 'fu-now')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(k(page, 'fu-now')).toBeFocused();
  expect(errors).toEqual([]);
});

test('on Android: Material dialogs with their icon, the fingerprint sheet, Google Play named in words', async ({
  page
}) => {
  const errors = watchErrors(page);
  await page.goto(PAGE);
  await page.locator('#lang-toggle').click();
  await openFlows(page, 'shell-android');
  expect((await live(page)).frame).toBe('dv-phone dv-droid');
  await show(page, 'permissions');
  await k(page, 'fp-allow').click();
  const dialog = phone(page).locator('.md-dialog[data-system="true"]');
  await expect(dialog).toBeVisible();
  await expect(dialog.locator('.app-alert-icon .app-glyph')).toHaveCount(1);
  await expect(dialog.locator('h2')).toHaveText('Allow Habba to access this device’s location?');
  await expect(dialog.locator('.md-dialog-actions[data-stack="true"] button')).toHaveText([
    'While using the app',
    'Only this time',
    'Don’t allow'
  ]);
  await k(page, 'fp-sys-once').click();
  await expect(toast(page)).toHaveClass(/md-snackbar/);

  // Both methods on Android: the fingerprint first; the system's sheet with the passcode key and cancel.
  await show(page, 'biometric');
  await expect(k(page, 'fb-main')).toHaveText('Sign in with your fingerprint');
  await k(page, 'fb-main').click();
  const sheet = phone(page).locator('.app-bio-sheet[role="dialog"]');
  await expect(sheet).toBeVisible();
  await expect(sheet.locator('h2')).toHaveText('Sign in to Habba');
  await expect(k(page, 'fb-sys-sensor')).toBeFocused();
  await expect(k(page, 'fb-sys-fallback')).toHaveText('Use passcode');
  await page.keyboard.press('Escape');
  await expect(sheet).toHaveCount(0);

  await show(page, 'paywall');
  await expect(phone(page).locator('.app-paywall-cancel')).toContainText('Google Play');
  await show(page, 'rating');
  await k(page, 'fr-star-4').click();
  await k(page, 'fr-send').click();
  await expect(phone(page).locator('.app-rate p')).toContainText('Google Play');
  expect(errors).toEqual([]);
});

test('at phone width the panel and its live phone fit the screen', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(PAGE);
  await openFlows(page);
  for (const what of ['welcome', 'paywall', 'rating']) {
    await show(page, what);
    await panel(page).locator('[data-flows-sample]').scrollIntoViewIfNeeded();
    const over = await panel(page).evaluate((p) => {
      const w = document.documentElement.clientWidth;
      let o = 0;
      p.querySelectorAll('[data-flows-sample] .st-phone, [data-template]').forEach((h) => {
        const b = h.getBoundingClientRect();
        o = Math.max(o, -b.left, b.right - w);
      });
      return { o: Math.round(o), scroll: document.documentElement.scrollWidth - w };
    });
    expect(over.o, what).toBeLessThanOrEqual(1);
    expect(over.scroll, what).toBeLessThanOrEqual(1);
  }
});

test('a draft from after the app shell and icon reopens unchanged; the first choice writes the app flows', async ({
  page
}) => {
  const errors = watchErrors(page);
  await page.addInitScript((entries) => {
    if (localStorage.getItem('test.seeded')) return;
    localStorage.setItem('test.seeded', '1');
    for (const [key, v] of Object.entries(entries)) localStorage.setItem(key, v);
  }, BEFORE);
  await page.goto(PAGE);
  const old = JSON.parse(BEFORE['hawiya.draft']).identity;
  await expect(page.locator('#identity-name')).toHaveValue(old.name);
  let id = await identity(page);
  expect(asBefore(id.extensions)).toEqual(old.extensions);
  expect('app-flows' in (await choices(page)).selections).toBe(false);
  await openFlows(page);
  await expect(card(page, 'flows-standard')).toHaveAttribute('aria-checked', 'true');
  await expect(panel(page).locator('[data-app-older]')).toBeVisible();
  // The live phone draws the default all the same, in the draft's own Android shell.
  expect(await live(page)).toMatchObject({ frame: 'dv-phone dv-droid', welcome: 'swipe' });
  await key(page, 'rating', 'thumbs').click();
  id = await identity(page);
  expect(Object.keys(id.extensions.app)).toEqual(['shell', 'icon', 'flows']);
  expect(id.extensions.app.shell).toEqual(old.extensions.app.shell);
  expect(id.extensions.app.flows.rating).toBe('thumbs');
  expect((await choices(page)).selections['app-flows']).toEqual({
    template: 'flows-standard',
    overrides: { rating: 'thumbs' }
  });
  await expect(panel(page).locator('[data-app-older]')).toBeHidden();
  expect(errors).toEqual([]);
});
