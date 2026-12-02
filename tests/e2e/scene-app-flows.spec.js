// The core app screens example (add-ons batch 6, part B, picker/scenes/app-flows.js, H.scenes['app-flows']): a coffee
// loyalty app built only with the app kit, the seventh mobile app example. It walks through the welcome pages, the
// permissions (a card that explains, then the system's own dialog; or asked in context), the sign-in with the face or
// the finger and its success (the passcode always there), the app and its nav, an order followed live (the Dynamic
// Island on an iPhone, the ongoing notification and its shade on Android), the home screen with the app icon and the
// widget, the paywall, the rating after the order is picked up (in the app, then the store's own, named in words),
// offline (banner or screen) and the update prompt (soft or forced); in both platforms and at phone width.
'use strict';
const { test, expect } = require('./stage-test.js');
const path = require('path');
const { pathToFileURL } = require('url');

const PAGE = pathToFileURL(path.join(__dirname, '../../picker/index.html')).href;
const TEXT = (() => {
  const ctx = { self: {} };
  require('vm').runInNewContext(
    require('fs').readFileSync(path.join(__dirname, '../../picker/scenes/app-flows.js'), 'utf8'),
    ctx
  );
  return ctx.self.Hawiya.scenes['app-flows'].text;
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
test.beforeEach(async ({ page }) => {
  // How far anything in the example stands out of its box, sideways (as in scenes.spec.js).
  await page.addInitScript(() => {
    window.__outside = (wrap) => {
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
      return Math.round(worst);
    };
  });
});
async function open(page, o = {}) {
  await page.route('https://fonts.googleapis.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'text/css', body: '' })
  );
  await page.clock.install();
  await page.goto(PAGE);
  // Time stands still unless a test moves it (the order's steps, the sign-in's check, the messages).
  await page.clock.pauseAt(Date.now() + 1000);
  if (o.shell || o.flows)
    await page.evaluate(
      ([shell, flows]) =>
        window.Hawiya.state.change(
          (c) => {
            if (shell) c.selections['mobile-shell'] = { template: shell };
            if (flows) c.selections['app-flows'] = typeof flows === 'string' ? { template: flows } : flows;
          },
          ['mobile-shell', 'app-flows']
        ),
      [o.shell || null, o.flows || null]
    );
  // The mobile-app type lists it (its key shows); any other type reaches it through the engine.
  await page.evaluate(() => window.Hawiya.preview.setScene('app-flows'));
  await page.locator(`[data-preview-lang="${o.lang || 'ar'}"]`).click();
}
const k = (page, key) => page.locator(`#preview [data-k="${key}"]`);
const scene = (page, css) => page.locator(`#preview .scene ${css}`);
const toast = (page) => scene(page, '.app-toast[role="status"]');
const outside = (page) =>
  page.evaluate(() => {
    const wrap = document.getElementById('preview').shadowRoot.querySelector('.scene');
    const doc = document.documentElement;
    return Math.max(window.__outside(wrap), doc.scrollWidth - doc.clientWidth);
  });

// Through the welcome, the permissions (pre-prompt: both allowed) and the sign-in with the passcode, into the app.
async function intoApp(page) {
  await k(page, 'af-welcome-skip').click();
  if (await k(page, 'af-pre-allow').count()) {
    await k(page, 'af-pre-allow').click();
    await k(page, 'af-sys-while').click();
    await k(page, 'af-pre-allow').click();
    await k(page, 'af-sys-allow').click();
  }
  await k(page, 'af-bio-fallback').click();
  for (const d of ['1', '2', '3', '4', '5', '6']) await k(page, `af-pass-${d}`).click();
  await expect(scene(page, '[data-k="af-tab-0"][aria-current="page"]')).toHaveCount(1);
}
async function order(page, drink) {
  await k(page, 'af-tab-1').click();
  await k(page, `af-drink-${drink || 1}`).click();
  await k(page, 'af-place').click();
}

test('in an iPhone: the welcome pages first, the identity’s button, nothing over them', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  await expect(scene(page, '.dv-phone')).toBeVisible();
  await expect(scene(page, '.app-welcome')).toHaveAttribute('data-welcome', 'swipe');
  await expect(scene(page, '.app-welcome h1')).toHaveText(AR.pages[0].title);
  await expect(k(page, 'af-welcome-next')).toHaveClass(/hw-btn/);
  for (const covers of ['.app-overlay', '.ios-dim', '.ios-alert', '.app-toast', '.dv-island--live'])
    await expect(scene(page, covers)).toHaveCount(0);
  await expect(page.locator('#approx-badge')).toBeVisible();
  // The pages turn: the next key, the arrow keys (forward is to the left in Arabic) and the dots.
  await k(page, 'af-welcome-next').click();
  await expect(scene(page, '.app-welcome h1')).toHaveText(AR.pages[1].title);
  await k(page, 'af-welcome-pages').focus();
  await page.keyboard.press('ArrowLeft');
  await expect(scene(page, '.app-welcome h1')).toHaveText(AR.pages[2].title);
  await k(page, 'af-welcome-dot-0').click();
  await expect(k(page, 'af-welcome-dot-0')).toHaveAttribute('aria-current', 'step');
  // «I have an account» goes straight to the sign-in.
  await k(page, 'af-welcome-secondary').click();
  await expect(k(page, 'af-bio-main')).toBeVisible();
  expect(errors).toEqual([]);
});

test('on iPhone: the permission cards and the system alerts, the face sign-in and its success', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'af-welcome-skip').click();
  // The location: why first, then the system's alert, true to iOS (three keys, stacked; no logo).
  await expect(scene(page, '.app-preprompt h1')).toHaveText(AR.perm.location.title);
  await k(page, 'af-pre-allow').click();
  const alert = scene(page, '.ios-alert[data-system="true"]');
  await expect(alert.locator('h2')).toHaveText('السماح لـ «حبّة» باستخدام موقعك؟');
  await expect(alert.locator('p')).toHaveText(AR.perm.location.reason);
  await expect(alert.locator('button')).toHaveCount(3);
  await k(page, 'af-sys-while').click();
  // The notifications, the same way; «Not now» on the card skips the system's dialog.
  await expect(scene(page, '.app-preprompt h1')).toHaveText(AR.perm.notifications.title);
  await k(page, 'af-pre-later').click();
  // The sign-in: the iPhone's face first, the finger as the other, the passcode always.
  await expect(k(page, 'af-bio-main')).toHaveText('الدخول بالوجه');
  await expect(k(page, 'af-bio-other')).toHaveText('أو الدخول بالبصمة');
  await expect(k(page, 'af-bio-fallback')).toBeVisible();
  await k(page, 'af-bio-main').click();
  const hud = scene(page, '.app-bio-hud');
  await expect(hud).toHaveAttribute('data-phase', 'scan');
  await page.clock.runFor(1100);
  await expect(hud).toHaveAttribute('data-phase', 'ok');
  await page.clock.runFor(900);
  await expect(hud).toHaveCount(0);
  await expect(toast(page)).toContainText('أهلًا سارة');
  // The permissions as answered, in the account.
  await k(page, 'af-tab-3').click();
  await expect(scene(page, '.app-list').nth(1)).toContainText(AR.account.states.on);
  await expect(scene(page, '.app-list').nth(1)).toContainText(AR.account.states.none);
  expect(errors).toEqual([]);
});

test('on iPhone: an order followed live in the Dynamic Island, then the rating after picking it up', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await intoApp(page);
  await k(page, 'af-tab-1').click();
  await k(page, 'af-drink-1').click();
  // The order sheet: the size, «Tell me when it's ready» (allowed already: on), the identity's button.
  await expect(scene(page, '.app-sheet[role="dialog"]')).toBeVisible();
  await expect(k(page, 'af-notify')).toHaveAttribute('aria-checked', 'true');
  await k(page, 'af-size-2').click();
  await expect(k(page, 'af-size-2')).toHaveAttribute('aria-checked', 'true');
  await expect(k(page, 'af-place')).toHaveClass(/hw-btn/);
  await k(page, 'af-place').click();
  // The island: a key; folded, the glyph and the minutes; open, the card with the steps; Esc folds it.
  const island = k(page, 'af-live');
  await expect(island).toHaveAttribute('aria-expanded', 'false');
  await expect(island).toHaveAttribute('aria-label', `نشاط مباشر من حبّة: ${AR.order.status[0]}`);
  await expect(island).toContainText('6 د');
  await island.click();
  await expect(island).toHaveAttribute('aria-expanded', 'true');
  await expect(island.locator('.app-live-bar > span[data-on="true"]')).toHaveCount(1);
  await expect(island.locator('.app-live-steps')).toContainText(AR.order.steps[2]);
  await page.keyboard.press('Escape');
  await expect(island).toHaveAttribute('aria-expanded', 'false');
  await expect(scene(page, '.af-order')).toContainText(AR.order.hint[0]);
  // It moves on: being made, then ready.
  await page.clock.runFor(3600);
  await expect(scene(page, '.af-order [role="status"]')).toHaveText(AR.order.status[1]);
  await page.clock.runFor(4600);
  await expect(scene(page, '.af-order [role="status"]')).toHaveText(AR.order.status[2]);
  await expect(island).toContainText(AR.order.steps[2]);
  // Picked up: a stamp, and the rating, once: stars in the app, then the store's own prompt in words.
  await k(page, 'af-pick').click();
  await expect(scene(page, '.dv-island--live')).toHaveCount(0);
  await expect(scene(page, '.af-stamps-head span')).toHaveText('8 من 10');
  const rate = scene(page, '.app-rate');
  await expect(rate).toHaveAttribute('data-stage', 'ask');
  await expect(k(page, 'af-rate-send')).toBeDisabled();
  await k(page, 'af-rate-star-5').click();
  await k(page, 'af-rate-send').click();
  await expect(rate).toHaveAttribute('data-stage', 'store');
  await expect(k(page, 'af-rate-store')).toHaveText('قيّمنا في المتجر');
  await expect(rate).toContainText('App Store');
  await k(page, 'af-rate-store').click();
  await expect(toast(page)).toContainText(AR.rate.store);
  // Asked once: the next order picked up does not ask again.
  await order(page, 0);
  await page.clock.runFor(8200);
  await k(page, 'af-pick').click();
  await expect(rate).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('on Android: Material dialogs, the fingerprint sheet, the order as an ongoing notification in the shade', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page, { shell: 'shell-android', lang: 'en' });
  await expect(scene(page, '.dv-phone.dv-droid')).toBeVisible();
  await k(page, 'af-welcome-skip').click();
  await k(page, 'af-pre-allow').click();
  const dialog = scene(page, '.md-dialog[data-system="true"]');
  await expect(dialog.locator('.app-alert-icon')).toHaveCount(1);
  await expect(dialog.locator('h2')).toHaveText('Allow Habba to access this device’s location?');
  await k(page, 'af-sys-once').click();
  await k(page, 'af-pre-allow').click();
  await expect(scene(page, '.md-dialog[data-system="true"] h2')).toHaveText('Allow Habba to send you notifications?');
  await k(page, 'af-sys-deny').click();
  // The fingerprint first on Android; the system's sheet with its passcode key; a touch on the sensor checks.
  await expect(k(page, 'af-bio-main')).toHaveText('Sign in with your fingerprint');
  await k(page, 'af-bio-main').click();
  const sheet = scene(page, '.app-bio-sheet[role="dialog"]');
  await expect(sheet.locator('h2')).toHaveText('Sign in to Habba');
  await k(page, 'af-bio-sys-sensor').click();
  await expect(sheet).toHaveAttribute('data-phase', 'ok');
  await page.clock.runFor(1900);
  await expect(sheet).toHaveCount(0);
  await expect(toast(page)).toHaveClass(/md-snackbar/);
  // Notifications were not allowed: the order sheet says so instead of the switch.
  await k(page, 'af-tab-1').click();
  await k(page, 'af-drink-0').click();
  await expect(k(page, 'af-notify')).toHaveCount(0);
  await expect(scene(page, '.app-sheet .af-note')).toHaveText(EN.order.notifyOff);
  await k(page, 'af-place').click();
  // The ongoing notification: its icon in the status bar, the shade from the key over it.
  await expect(scene(page, '.dv-island--live')).toHaveCount(0);
  await expect(scene(page, '.dv-status .dv-status-note')).toHaveCount(1);
  const pull = k(page, 'af-live-key');
  await expect(pull).toHaveAttribute('aria-expanded', 'false');
  await pull.click();
  const shade = scene(page, '.dv-shade[role="dialog"]');
  await expect(shade).toBeVisible();
  const note = shade.locator('.app-note[data-ongoing="true"]');
  await expect(note).toContainText('Your order: Saudi coffee');
  await expect(note.locator('[role="progressbar"]')).toHaveAttribute('aria-valuenow', '0');
  await page.clock.runFor(3600);
  await expect(note.locator('[role="progressbar"]')).toHaveAttribute('aria-valuenow', '50');
  await page.keyboard.press('Escape');
  await expect(shade).toHaveCount(0);
  await expect(scene(page, '.af-order')).toContainText(EN.order.hint[1]);
  // The paywall names Google Play.
  await k(page, 'af-tab-2').click();
  await k(page, 'af-join').click();
  await expect(scene(page, '.app-paywall-cancel')).toContainText('Google Play');
  expect(errors).toEqual([]);
});

test('asked in context (inline): the branch row and the order’s switch ask the system when used', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page, { flows: 'flows-quick', lang: 'en' });
  // One welcome page, no card before the sign-in; the fingerprint alone (no other method), the passcode always.
  await expect(scene(page, '.app-welcome')).toHaveAttribute('data-welcome', 'single');
  await expect(k(page, 'af-welcome-skip')).toHaveCount(0);
  await k(page, 'af-welcome-next').click();
  await expect(scene(page, '.app-preprompt')).toHaveCount(0);
  await expect(k(page, 'af-bio-main')).toHaveText('Sign in with your fingerprint');
  await expect(k(page, 'af-bio-other')).toHaveCount(0);
  await k(page, 'af-bio-main').click();
  await page.clock.runFor(2000);
  // The branch row asks for the location only when its key is pressed.
  await expect(scene(page, '[data-k="af-branch-list"], .app-list').first()).toBeVisible();
  await k(page, 'af-branch-ask').click();
  await expect(scene(page, '.ios-alert[data-system="true"] h2')).toHaveText('Allow “Habba” to use your location?');
  await k(page, 'af-sys-while').click();
  await expect(k(page, 'af-branch-ask')).toHaveCount(0);
  await expect(scene(page, '.app-body')).toContainText('400 m away');
  // The order's switch asks for notifications the first time it is turned on.
  await k(page, 'af-tab-1').click();
  await k(page, 'af-drink-2').click();
  await expect(k(page, 'af-notify')).toHaveAttribute('aria-checked', 'false');
  await k(page, 'af-notify').click();
  await expect(scene(page, '.ios-alert[data-system="true"] h2')).toHaveText(
    '“Habba” Would Like to Send You Notifications'
  );
  await k(page, 'af-sys-allow').click();
  await expect(k(page, 'af-notify')).toHaveAttribute('aria-checked', 'true');
  // Thumbs: the rating answers at once.
  await k(page, 'af-place').click();
  await page.clock.runFor(8200);
  await k(page, 'af-pick').click();
  await k(page, 'af-rate-down').click();
  await expect(scene(page, '.app-rate')).toHaveAttribute('data-stage', 'feedback');
  await k(page, 'af-rate-text').fill('More oat milk');
  await k(page, 'af-rate-send').click();
  await expect(toast(page)).toContainText(EN.rate.sent);
  expect(errors).toEqual([]);
});

test('the club’s paywall, the home screen and its widget, offline, the update, starting over', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page, { lang: 'en' });
  await intoApp(page);
  // The paywall: the plans (a radio group), the price and the period, how to cancel, restore purchases.
  await k(page, 'af-tab-2').click();
  await k(page, 'af-join').click();
  const pay = scene(page, '.app-paywall[role="dialog"]');
  await expect(pay).toHaveAttribute('data-paywall', 'plans');
  await expect(k(page, 'af-pay-plan-year')).toHaveAttribute('aria-checked', 'true');
  await expect(k(page, 'af-pay-plan-month')).toContainText('a month');
  await expect(k(page, 'af-pay-plan-month').locator('.hw-money')).toContainText('29');
  await expect(scene(page, '.app-paywall-cancel')).toContainText('App Store');
  await k(page, 'af-pay-restore').click();
  await k(page, 'af-pay-plan-month').click();
  await expect(k(page, 'af-pay-plan-month')).toHaveAttribute('aria-checked', 'true');
  await expect(k(page, 'af-pay-buy')).toHaveClass(/hw-btn/);
  await k(page, 'af-pay-buy').click();
  await expect(pay).toHaveCount(0);
  await expect(scene(page, '.af-club')).toContainText(EN.rewards.member);
  // The message goes after a while.
  await page.clock.runFor(3300);
  await expect(toast(page)).toHaveCount(0);

  // The phone's home screen: the app icon and the stamps widget; the icon opens the app again.
  await k(page, 'af-widget-row').click();
  await expect(scene(page, '.app-home')).toBeVisible();
  await expect(scene(page, '.app-widget')).toContainText(EN.widget.title);
  await expect(k(page, 'af-open-app')).toHaveAttribute('aria-label', 'Open Habba');
  await expect(k(page, 'af-open-app').locator('.app-icon')).toHaveCount(1);
  await k(page, 'af-open-app').click();
  await expect(scene(page, '.app-home')).toHaveCount(0);

  // Offline: the banner over what was saved; retry connects again.
  await k(page, 'af-tab-3').click();
  await k(page, 'af-offline').click();
  const banner = scene(page, '.app-offline-banner[role="status"]');
  await expect(banner).toContainText('You’re offline');
  await k(page, 'af-off-retry').click();
  await expect(k(page, 'af-off-retry')).toBeDisabled();
  await page.clock.runFor(1300);
  await expect(banner).toHaveCount(0);
  await expect(toast(page)).toContainText(EN.online);

  // A new version, soft: a card sheet that can wait.
  await k(page, 'af-try-update').click();
  await expect(scene(page, '.app-sheet[data-kind="card"] h2')).toHaveText('A new version is available');
  await k(page, 'af-upd-later').click();
  await expect(scene(page, '.app-sheet')).toHaveCount(0);

  // Starting over: the splash (the app icon element's), then the welcome pages.
  await k(page, 'af-try-restart').click();
  await expect(scene(page, '.app-splash')).toHaveAttribute('aria-label', 'Splash screen: Habba');
  await page.clock.runFor(1600);
  await expect(scene(page, '.app-welcome')).toBeVisible();
  expect(errors).toEqual([]);
});

test('secure flows: the offline screen and the forced update block the app; signing out', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page, { flows: 'flows-secure', lang: 'en' });
  await expect(scene(page, '.app-welcome')).toHaveAttribute('data-welcome', 'single');
  await k(page, 'af-welcome-next').click();
  await k(page, 'af-pre-later').click();
  await k(page, 'af-pre-later').click();
  await k(page, 'af-bio-fallback').click();
  await expect(scene(page, '.app-passcode h1')).toHaveText('Enter your passcode');
  for (const d of ['1', '2', '3', '4', '5', '6']) await k(page, `af-pass-${d}`).click();
  await k(page, 'af-tab-3').click();
  await k(page, 'af-offline').click();
  await expect(scene(page, '.app-offline h1')).toHaveText('No internet connection');
  await k(page, 'af-off-retry').click();
  await page.clock.runFor(1300);
  await expect(scene(page, '.app-offline')).toHaveCount(0);
  await k(page, 'af-try-update').click();
  const blocker = scene(page, '.app-update[role="alertdialog"]');
  await expect(blocker).toBeVisible();
  await expect(blocker.locator('button')).toHaveCount(1);
  await expect(k(page, 'af-upd-now')).toBeFocused();
  await k(page, 'af-upd-now').click();
  await expect(blocker).toHaveCount(0);
  await expect(toast(page)).toContainText(EN.update.opened);
  await k(page, 'af-try-signout').click();
  await expect(k(page, 'af-bio-main')).toBeVisible();
  expect(errors).toEqual([]);
});

test('premium flows: the intro video poster plays and pauses, no file; the paywall compares', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page, { flows: 'flows-premium' });
  const poster = scene(page, '.app-welcome-poster');
  await expect(poster).toHaveAttribute('data-playing', 'false');
  await expect(scene(page, 'video, source')).toHaveCount(0);
  await k(page, 'af-welcome-play').click();
  await expect(poster).toHaveAttribute('data-playing', 'true');
  await expect(k(page, 'af-welcome-play')).toHaveAttribute('aria-pressed', 'true');
  await k(page, 'af-welcome-play').click();
  await expect(poster).toHaveAttribute('data-playing', 'false');
  await intoApp(page);
  await k(page, 'af-tab-2').click();
  await k(page, 'af-join').click();
  await expect(scene(page, '.app-paywall')).toHaveAttribute('data-paywall', 'compare');
  await expect(scene(page, '.app-compare tbody tr')).toHaveCount(4);
  expect(errors).toEqual([]);
});

for (const shell of ['shell-ios', 'shell-android', 'shell-unified']) {
  test(`at phone width every step fits, in both languages: ${shell}`, async ({ page }) => {
    test.setTimeout(90000);
    const errors = watchErrors(page);
    await page.setViewportSize({ width: 375, height: 800 });
    await open(page, { shell });
    for (const lang of ['ar', 'en']) {
      await page.locator(`[data-preview-lang="${lang}"]`).click();
      // The example starts again from its first state.
      await page.evaluate(() => {
        window.Hawiya.preview.reset('app-flows');
        window.Hawiya.preview.setScene('app-flows');
      });
      const bad = [];
      const check = async (step) => {
        const o = await outside(page);
        if (o > 0) bad.push([lang, step, o]);
      };
      await check('welcome');
      await k(page, 'af-welcome-skip').click();
      await check('permission card');
      await k(page, 'af-pre-allow').click();
      await check('system dialog');
      await k(page, 'af-sys-while').click();
      await k(page, 'af-pre-later').click();
      await check('sign-in');
      await k(page, 'af-bio-main').click();
      await check('biometric');
      await page.clock.runFor(2000);
      for (const tab of [0, 1, 2, 3]) {
        await k(page, `af-tab-${tab}`).click();
        await check(`tab ${tab}`);
      }
      await k(page, 'af-tab-1').click();
      await k(page, 'af-drink-3').click();
      await check('order sheet');
      await k(page, 'af-place').click();
      await check('live');
      await k(page, shell === 'shell-android' ? 'af-live-key' : 'af-live').click();
      await check('live open');
      await page.keyboard.press('Escape');
      await k(page, 'af-tab-2').click();
      await k(page, 'af-join').click();
      await check('paywall');
      await k(page, 'af-pay-close').click();
      await k(page, 'af-widget-row').click();
      await check('home screen');
      await k(page, 'af-open-app').click();
      await page.clock.runFor(8200);
      await k(page, 'af-tab-0').click();
      await k(page, 'af-pick').click();
      await check('rating');
      await k(page, 'af-rate-later').click();
      await k(page, 'af-tab-3').click();
      await k(page, 'af-offline').click();
      await check('offline');
      await k(page, 'af-try-update').click();
      await check('update');
      expect(bad).toEqual([]);
    }
    expect(errors).toEqual([]);
  });
}
