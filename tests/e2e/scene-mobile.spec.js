// The phone example is an iPhone app that works (owner's requests, 2026-11-30: «as if it were a real experience»
// and «for the phone it matters to me that it looks close to an iPhone»; picker/scenes/mobile.js on the device kit,
// picker/scenes/devices.js): one iPhone with its frame on a wide preview and without it on a phone, larger in full
// screen; a tab bar that switches tabs, a search and chips that filter, ticks that move the progress, a details
// screen pushed and popped with a back key, row actions revealed as by a swipe, an action sheet, iOS alerts, a
// new-task sheet with a banner and «Undo», alerts that are read, settings that switch, a pushed language list and
// profile, and signing out into the first run in the same phone: onboarding, the phone number, a four-box code, a
// welcome that opens Home again. What the user did survives a new identity and a language switch, and the open
// states fit a phone in both languages.
'use strict';
const { test, expect } = require('./stage-test.js');
const path = require('path');
const { pathToFileURL } = require('url');

const PAGE = pathToFileURL(path.join(__dirname, '../../picker/index.html')).href;
const mobile = (() => {
  const ctx = { self: {} };
  require('vm').runInNewContext(
    require('fs').readFileSync(path.join(__dirname, '../../picker/scenes/mobile.js'), 'utf8'),
    ctx
  );
  return ctx.self.Hawiya.scenes.mobile;
})();
const AR = mobile.text.ar;
const EN = mobile.text.en;
const locale = require('../../picker/js/core/locale.js');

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
  await page.locator('[data-preview-scene="mobile"]').click();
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
const cur = (page, css) => page.locator(`#preview .mb-page:not(.mb-leave) ${css}`);
const focused = (page) =>
  page.evaluate(() => {
    const a = document.getElementById('preview').shadowRoot.activeElement;
    return a ? a.getAttribute('data-k') : null;
  });
const homeTitles = (page) => cur(page, '.mb-tasks .mb-title').allTextContents();
const large = (page) => cur(page, '.ios-large');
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
const cardTitle = (d, n) => AR.card[0].replace('{d}', d).replace('{n}', n);
const box = (page, css) =>
  page.evaluate((sel) => {
    const n = document.getElementById('preview').shadowRoot.querySelector(sel);
    const r = n.getBoundingClientRect();
    const cs = getComputedStyle(n);
    return { width: r.width, height: r.height, display: cs.display, radius: cs.borderTopLeftRadius };
  }, css);

test('the first state: the app on Home in one iPhone, with what other tests read', async ({ page }) => {
  // The start state's contract (the scene's header comment).
  const s = mobile.start();
  expect([s.tab, s.stack.length, s.sheet, s.alert, s.swipe, s.flow]).toEqual([0, 0, null, null, 0, null]);
  await open(page);
  await expect(scene(page, '.dv-phone')).toHaveCount(1);
  await expect(scene(page, '.dv-phone .ios-screen')).toHaveCount(1);
  await expect(k(page, 'tab-0')).toHaveAttribute('aria-current', 'page');
  await expect(scene(page, '.ios-tabbar.sc-tabs .hw-icon[data-meaning="check"]')).toHaveCount(1);
  await expect(large(page)).toHaveText(AR.hello[0].replace('{name}', AR.hello[1]));
  // The progress card is the identity's card, with the identity's button in it (the button's own colors).
  await expect(scene(page, '.ios-scroll .hw-card .hw-card-title')).toHaveText(cardTitle(1, 3));
  await expect(scene(page, '.hw-card button.hw-btn')).toHaveText(AR.card[3]);
  const colors = await page.evaluate(() => {
    const b = document.getElementById('preview').shadowRoot.querySelector('.hw-btn');
    return [getComputedStyle(b).backgroundColor, getComputedStyle(b.firstElementChild).color];
  });
  expect(colors[0]).not.toBe(colors[1]);
});

test('the frame: an iPhone on a wide preview, larger in full screen; on a phone the screen fills the window', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  for (const part of ['.dv-phone', '.dv-island', '.dv-status', '.dv-home'])
    await expect(scene(page, part)).toBeVisible();
  await expect(scene(page, '.dv-key')).toHaveCount(4);
  const small = await box(page, '.dv-phone');
  expect(parseFloat(small.radius)).toBeGreaterThan(20);
  expect((await box(page, '.dv-island')).width).toBeGreaterThan(20);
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
  await expect(k(page, 'tab-0')).toHaveAttribute('aria-current', 'page');
  await page.locator('#stage-full').click();
  await expect(page.locator('#preview-wrap')).not.toHaveClass(/is-full/);
  // A phone's own browser: no frame, no island, no side keys; the screen is as wide as the window.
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

test('Home: the search and the chips filter, a tick moves the progress, a task pushes its details and pops back', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  expect(await homeTitles(page)).toEqual([AR.tasks[0][0], AR.tasks[1][0], AR.tasks[2][0]]);
  await k(page, 'search').fill('الفريق');
  expect(await homeTitles(page)).toEqual([AR.tasks[1][0]]);
  expect(await focused(page)).toBe('search');
  await k(page, 'search').fill('شيء غير موجود');
  await expect(cur(page, '.mb-empty')).toContainText(AR.empty[0]);
  await k(page, 'search-clear').click();
  expect(await focused(page)).toBe('search');
  expect(await homeTitles(page)).toHaveLength(3);
  await k(page, 'chip-1').click();
  await expect(k(page, 'chip-1')).toHaveAttribute('aria-pressed', 'true');
  expect(await homeTitles(page)).toEqual([AR.tasks[0][0]]);
  await k(page, 'chip-0').click();
  // A tick: the card and the bar count it.
  await k(page, 'tick-2').click();
  await expect(k(page, 'tick-2')).toHaveAttribute('aria-checked', 'true');
  await expect(cur(page, '.hw-card-title')).toHaveText(cardTitle(2, 3));
  await expect(cur(page, '.mb-progress')).toHaveAttribute('aria-valuenow', '2');
  await k(page, 'tick-3').click();
  await expect(cur(page, '.hw-card-body')).toHaveText(AR.card[2]);
  // The details screen is pushed: a back key, the nav title, the task as the title; the tab bar stays.
  await k(page, 'open-2').click();
  await expect(cur(page, '.ios-nav-title')).toHaveText(AR.detail.title);
  await expect(cur(page, '.mb-detail-title')).toHaveText(AR.tasks[1][0]);
  await expect(k(page, 'back')).toHaveAttribute('aria-label', AR.detail.back);
  expect(await focused(page)).toBe('back');
  await expect(scene(page, '.ios-tabbar')).toBeVisible();
  await k(page, 'sub-1').click();
  await expect(k(page, 'sub-1')).toHaveAttribute('aria-checked', 'true');
  await k(page, 'detail-done').click();
  await expect(k(page, 'detail-done')).toHaveText(AR.tick[0]);
  // Back pops it: Home again, the focus on the task that opened it.
  await k(page, 'back').click();
  await expect(cur(page, '.mb-detail-title')).toHaveCount(0);
  await expect(large(page)).toContainText(AR.hello[1]);
  expect(await focused(page)).toBe('open-2');
  await expect(k(page, 'tick-2')).toHaveAttribute('aria-checked', 'false');
  // The card's key opens the next task; the tab key of the current tab pops to its root.
  await k(page, 'card-next').click();
  await expect(cur(page, '.mb-detail-title')).toHaveText(AR.tasks[1][0]);
  await k(page, 'tab-0').click();
  await expect(cur(page, '.mb-detail-title')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('Tasks: the segments; «⋯» or a swipe shows the row actions; the action sheet; move and delete, each with «Undo»', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'tab-1').click();
  await expect(large(page)).toHaveText(AR.tasksTitle);
  await k(page, 'seg-1').click();
  await expect(k(page, 'seg-1')).toHaveAttribute('aria-pressed', 'true');
  await expect(cur(page, '.mb-tasks .mb-title')).toHaveText([AR.tasks[3][0], AR.tasks[4][0]]);
  // «⋯» reveals the row's actions; Esc hides them.
  await k(page, 'more-4').click();
  await expect(k(page, 'more-4')).toHaveAttribute('aria-expanded', 'true');
  await expect(k(page, 'swipe-delete-4')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(k(page, 'swipe-delete-4')).toHaveCount(0);
  expect(await focused(page)).toBe('more-4');
  // A swipe toward the row's start (rightward in Arabic) reveals them too, and back hides them.
  const row = await k(page, 'open-5').boundingBox();
  const y = row.y + row.height / 2;
  await page.mouse.move(row.x + 20, y);
  await page.mouse.down();
  await page.mouse.move(row.x + 110, y, { steps: 5 });
  await page.mouse.up();
  await expect(k(page, 'swipe-move-5')).toBeVisible();
  await expect(cur(page, '.mb-detail-title')).toHaveCount(0); // the swipe is not a tap
  // More: the action sheet, with the focus inside; Esc gives it back.
  await k(page, 'swipe-more-5').click();
  const sheet = scene(page, '.mb-actions');
  await expect(sheet).toBeVisible();
  await expect(sheet).toHaveAttribute('role', 'dialog');
  await expect(sheet).toHaveAttribute('aria-modal', 'true');
  await expect(k(page, 'act-1')).toHaveText(AR.actions[2]);
  expect(await focused(page)).toBe('act-0');
  await page.keyboard.press('Escape');
  await expect(sheet).toHaveCount(0);
  expect(await focused(page)).toBe('more-5');
  // The veil closes it too.
  await k(page, 'more-4').click();
  await k(page, 'swipe-more-4').click();
  await scene(page, '.ios-dim').click({ position: { x: 60, y: 120 } });
  await expect(sheet).toHaveCount(0);
  // Move to today from the sheet: a banner says so, «Undo» takes it back.
  await k(page, 'more-5').click();
  await k(page, 'swipe-more-5').click();
  await k(page, 'act-1').click();
  const banner = scene(page, '.ios-banner');
  await expect(banner).toContainText(AR.banner.moved);
  await expect(banner).toHaveAttribute('role', 'status');
  await expect(cur(page, '.mb-tasks .mb-title')).toHaveText([AR.tasks[3][0]]);
  await k(page, 'undo').click();
  await expect(banner).toHaveCount(0);
  await expect(cur(page, '.mb-tasks .mb-title')).toHaveText([AR.tasks[3][0], AR.tasks[4][0]]);
  // Delete from the row: an iOS alert first, then the banner with «Undo».
  await k(page, 'more-5').click();
  await k(page, 'swipe-delete-5').click();
  const alert = scene(page, '.ios-alert');
  await expect(alert).toHaveAttribute('role', 'alertdialog');
  await expect(alert.locator('h2')).toHaveText(AR.confirm[0]);
  expect(await focused(page)).toBe('confirm-cancel');
  await k(page, 'confirm-delete').click();
  await expect(alert).toHaveCount(0);
  await expect(cur(page, '.mb-tasks .mb-title')).toHaveText([AR.tasks[3][0]]);
  await expect(banner).toContainText(AR.banner.deleted);
  await k(page, 'undo').click();
  await expect(cur(page, '.mb-tasks .mb-title')).toHaveText([AR.tasks[3][0], AR.tasks[4][0]]);
  // Move with the row's own key; the banner goes by itself.
  await k(page, 'more-5').click();
  await k(page, 'swipe-move-5').click();
  await expect(banner).toContainText(AR.banner.moved);
  await expect(banner).toHaveCount(0, { timeout: 6000 });
  expect(errors).toEqual([]);
});

test('the new-task sheet rises with a grabber; an empty name is refused; the new task comes first; edit renames it', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'add').click();
  const sheet = scene(page, '.ios-sheet');
  await expect(sheet).toHaveAttribute('role', 'dialog');
  await expect(sheet.locator('.ios-grabber')).toBeVisible();
  await expect(sheet.locator('h2')).toHaveText(AR.form.title[0]);
  expect(await focused(page)).toBe('draft-title');
  await k(page, 'draft-save').click();
  await expect(scene(page, '#mb-draft-err')).toHaveText(AR.form.error);
  await expect(k(page, 'draft-title')).toHaveAttribute('aria-invalid', 'true');
  expect(await focused(page)).toBe('draft-title');
  await k(page, 'draft-title').fill('الاتصال بالمورد');
  await expect(scene(page, '#mb-draft-err')).toHaveCount(0);
  await k(page, 'pri-2').click();
  await expect(k(page, 'pri-2')).toHaveAttribute('aria-checked', 'true');
  // The segmented choices are radio groups: the arrows move the choice.
  await k(page, 'date-0').focus();
  await page.keyboard.press('ArrowLeft');
  await expect(k(page, 'date-1')).toHaveAttribute('aria-checked', 'true');
  expect(await focused(page)).toBe('date-1');
  await k(page, 'date-0').click();
  await k(page, 'draft-remind').click();
  await expect(k(page, 'draft-remind')).toHaveAttribute('aria-checked', 'false');
  await k(page, 'draft-save').click();
  await expect(sheet).toHaveCount(0);
  expect(await focused(page)).toBe('add');
  expect((await homeTitles(page))[0]).toBe('الاتصال بالمورد');
  await expect(scene(page, '.ios-banner')).toContainText(AR.banner.added);
  await expect(cur(page, '.hw-card-title')).toHaveText(cardTitle(1, 4));
  // Undo takes it away again.
  await k(page, 'undo').click();
  expect(await homeTitles(page)).toHaveLength(3);
  // Edit a task from its action sheet; for later, it moves to the upcoming list.
  await k(page, 'tab-1').click();
  await k(page, 'more-2').click();
  await k(page, 'swipe-more-2').click();
  await k(page, 'act-0').click();
  await expect(sheet.locator('h2')).toHaveText(AR.form.title[1]);
  await expect(k(page, 'draft-title')).toHaveValue(AR.tasks[1][0]);
  await k(page, 'draft-title').fill('اجتماع الفريق الأسبوعي');
  await k(page, 'date-1').click();
  await k(page, 'draft-save').click();
  await expect(scene(page, '.ios-banner')).toContainText(AR.banner.saved);
  await k(page, 'seg-1').click();
  await expect(cur(page, '.mb-tasks .mb-title').first()).toHaveText('اجتماع الفريق الأسبوعي');
  expect(errors).toEqual([]);
});

test('Alerts and Account: reading alerts, the count on the tab, switches, the pushed language list and profile', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  const badge = k(page, 'tab-2').locator('b');
  await expect(badge).toHaveText('2');
  // The switch for the count hides it.
  await k(page, 'tab-3').click();
  await expect(large(page)).toHaveText(AR.account.title);
  await k(page, 'pref-badge').click();
  await expect(k(page, 'pref-badge')).toHaveAttribute('aria-checked', 'false');
  await expect(k(page, 'pref-badge')).toHaveAccessibleName(AR.account.rows[1]);
  await expect(badge).toHaveCount(0);
  await k(page, 'pref-badge').click();
  await expect(badge).toHaveText('2');
  await k(page, 'pref-notif').click();
  await expect(k(page, 'pref-notif')).toHaveAttribute('aria-checked', 'false');
  // The language: a pushed list with a check; back shows the new value.
  await k(page, 'pref-lang').click();
  await expect(cur(page, '.ios-nav-title')).toHaveText(AR.account.langTitle);
  expect(await focused(page)).toBe('back');
  await k(page, 'lang-1').click();
  await expect(k(page, 'lang-1')).toHaveAttribute('aria-checked', 'true');
  await expect(k(page, 'lang-0')).toHaveAttribute('aria-checked', 'false');
  await k(page, 'back').click();
  await expect(k(page, 'pref-lang')).toContainText(AR.account.langs[1]);
  expect(await focused(page)).toBe('pref-lang');
  // The profile: the name typed there greets you on Home.
  await k(page, 'profile').click();
  await expect(cur(page, '.ios-nav-title')).toHaveText(AR.profile.title);
  await k(page, 'me-name').fill('نورة');
  await expect(cur(page, '.mb-hero strong')).toHaveText('نورة');
  // The number in the profile is written as the identity's locale says (+966 and Western digits, then 05… in
  // Eastern Arabic digits with the classic locale).
  await expect(cur(page, '.hw-tel')).toHaveText(locale.phone('0551234567', 'ar', 'latn', 'intl'));
  await page.evaluate(() =>
    window.Hawiya.state.change((c) => {
      c.selections.locale = { template: 'locale-sa-classic' };
    })
  );
  await expect(cur(page, '.hw-tel')).toHaveText(locale.phone('0551234567', 'ar', 'arab', 'local'));
  await page.evaluate(() =>
    window.Hawiya.state.change((c) => {
      c.selections.locale = { template: 'locale-sa-modern' };
    })
  );
  await k(page, 'back').click();
  await expect(k(page, 'profile')).toContainText('نورة');
  // Alerts: the bell on Home opens them; a tap reads one; «Unread» filters; «Mark all as read».
  await k(page, 'tab-0').click();
  await expect(large(page)).toHaveText(AR.hello[0].replace('{name}', 'نورة'));
  await k(page, 'bell').click();
  await expect(large(page)).toHaveText(AR.alertsTitle);
  expect(await focused(page)).toBe('tab-2');
  await k(page, 'alert-0').click();
  await expect(badge).toHaveText('1');
  await k(page, 'aseg-1').click();
  await expect(cur(page, '.mb-alerts > li')).toHaveCount(1);
  await k(page, 'read-all').click();
  await expect(badge).toHaveCount(0);
  await expect(k(page, 'read-all')).toBeDisabled();
  await expect(cur(page, '.mb-empty')).toContainText(AR.noUnread[0]);
  await k(page, 'aseg-0').click();
  await expect(cur(page, '.mb-alerts > li')).toHaveCount(5);
  expect(errors).toEqual([]);
});

test('signing out plays the first run in the same phone: slides, a checked number, a code box by box, a welcome, Home', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  const O = AR.onboarding;
  const title = cur(page, '.mb-run-title');
  await k(page, 'tick-2').click();
  await k(page, 'tab-3').click();
  await k(page, 'sign-out').click();
  const alert = scene(page, '.ios-alert');
  await expect(alert).toHaveAttribute('role', 'alertdialog');
  await expect(alert.locator('h2')).toHaveText(AR.account.outAlert[0]);
  expect(await focused(page)).toBe('out-cancel');
  await k(page, 'out-cancel').click();
  await expect(alert).toHaveCount(0);
  expect(await focused(page)).toBe('sign-out');
  await k(page, 'sign-out').click();
  await k(page, 'out-confirm').click();
  // The same phone, no tab bar, a banner that says the tasks are kept.
  await expect(scene(page, '.dv-phone')).toHaveCount(1);
  await expect(scene(page, '.ios-tabbar')).toHaveCount(0);
  await expect(scene(page, '.ios-banner')).toContainText(AR.banner.out);
  await expect(title).toHaveText(O.slides[0][0]);
  expect(await focused(page)).toBe('ob-next');
  await k(page, 'ob-next').click();
  await expect(title).toHaveText(O.slides[1][0]);
  await expect(k(page, 'ob-dot-1')).toHaveAttribute('aria-current', 'step');
  await k(page, 'ob-dot-2').click();
  await expect(k(page, 'ob-next')).toHaveText(O.start);
  await k(page, 'ob-next').click();
  await expect(title).toHaveText(O.phone[0]);
  expect(await focused(page)).toBe('ob-phone');
  // Back to the slides and on again; then a wrong number, then a right one.
  await k(page, 'ob-back').click();
  await expect(title).toHaveText(O.slides[2][0]);
  await k(page, 'ob-next').click();
  await k(page, 'ob-phone').fill('12345');
  await k(page, 'ob-send').click();
  await expect(scene(page, '#mb-ob-err')).toHaveText(O.phone[4]);
  await expect(k(page, 'ob-phone')).toHaveAttribute('aria-invalid', 'true');
  await k(page, 'ob-phone').fill('512345678');
  await k(page, 'ob-send').click();
  await expect(k(page, 'ob-send')).toContainText(O.phone[6]);
  await expect(title).toHaveText(O.code[0]);
  await expect(cur(page, '.mb-run-body .hw-tel')).toHaveText(locale.phone('512345678', 'ar', 'latn', 'intl'));
  await expect(cur(page, '.mb-run-foot')).toContainText(O.code[5]);
  expect(await focused(page)).toBe('code-0');
  // Box by box: the focus moves on; Backspace in an empty box goes back.
  await page.keyboard.type('12');
  expect(await focused(page)).toBe('code-2');
  await page.keyboard.press('Backspace');
  expect(await focused(page)).toBe('code-1');
  await expect(k(page, 'code-1')).toHaveValue('');
  await page.keyboard.type('234');
  await expect(title).toHaveText(O.welcome[0]);
  // Start: Home again, the tasks as they were.
  await k(page, 'ob-start').click();
  await expect(k(page, 'tab-0')).toHaveAttribute('aria-current', 'page');
  expect(await focused(page)).toBe('tab-0');
  await expect(k(page, 'tick-2')).toHaveAttribute('aria-checked', 'true');
  // «Show the first run» from Account; skip goes to the number; «Try from the start» from the welcome.
  await k(page, 'tab-3').click();
  await k(page, 'pref-intro').click();
  await expect(title).toHaveText(O.slides[0][0]);
  await k(page, 'ob-skip').click();
  await expect(title).toHaveText(O.phone[0]);
  expect(errors).toEqual([]);
});

test('what the user did survives a new identity and a language switch; English reads its own text', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'tick-2').click();
  await k(page, 'tab-1').click();
  await k(page, 'seg-2').click();
  await page.locator('[data-identity="warm-friendly"]').click();
  await expect(k(page, 'seg-2')).toHaveAttribute('aria-pressed', 'true');
  await page.locator('[data-preview-lang="en"]').click();
  await expect(large(page)).toHaveText(EN.tasksTitle);
  await expect(cur(page, '.mb-tasks .mb-title')).toHaveText([EN.tasks[0][0], EN.tasks[1][0]]);
  await k(page, 'tab-0').click();
  await expect(cur(page, '.hw-card-title')).toHaveText(EN.card[0].replace('{d}', '2').replace('{n}', '3'));
  await expect(k(page, 'tab-2')).toHaveAccessibleName(new RegExp(EN.tabs[2]));
  expect(errors).toEqual([]);
});

for (const shell of [null, 'shell-android', 'shell-unified'])
  test(`at phone width the open states fit, in both languages${shell ? ': ' + shell : ''}`, async ({ page }) => {
    await open(page, 375, 800);
    if (shell) await useShell(page, shell);
    const seen = [];
    for (const lang of ['ar', 'en']) {
      await page.locator(`[data-preview-lang="${lang}"]`).click();
      await page.evaluate(() => window.Hawiya.preview.reset('mobile'));
      seen.push([lang, 'home', await fits(page)]);
      await k(page, 'open-2').click();
      seen.push([lang, 'details', await fits(page)]);
      await k(page, 'detail-more').click();
      seen.push([lang, 'actions', await fits(page)]);
      await k(page, 'act-2').click();
      await expect(scene(page, '.app-alert')).toBeVisible();
      seen.push([lang, 'alert', await fits(page)]);
      await k(page, 'confirm-cancel').click();
      await k(page, 'back').click();
      await k(page, 'add').click();
      await k(page, 'draft-save').click();
      seen.push([lang, 'new task', await fits(page)]);
      await page.keyboard.press('Escape');
      await k(page, 'tab-1').click();
      await k(page, 'more-2').click();
      seen.push([lang, 'row actions', await fits(page)]);
      await k(page, 'swipe-move-2').click();
      seen.push([lang, 'banner', await fits(page)]);
      await k(page, 'tab-2').click();
      seen.push([lang, 'alerts', await fits(page)]);
      await k(page, 'tab-3').click();
      seen.push([lang, 'account', await fits(page)]);
      await k(page, 'profile').click();
      seen.push([lang, 'profile', await fits(page)]);
      await k(page, 'back').click();
      await k(page, 'pref-intro').click();
      seen.push([lang, 'slides', await fits(page)]);
      await k(page, 'ob-skip').click();
      await k(page, 'ob-phone').fill('512345678');
      await k(page, 'ob-send').click();
      await expect(k(page, 'code-0')).toBeVisible();
      seen.push([lang, 'code', await fits(page)]);
    }
    expect(seen.filter((s) => s[2].outside > 0 || s[2].sideways > 1)).toEqual([]);
  });

// Add-ons batch 6, part C: the example follows the identity's app shell («شكل تطبيق الجوال»).
test('on Android: a Material 3 app, its top app bar, navigation bar and floating key, bottom sheets, a dialog, snackbars', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await useShell(page, 'shell-android');
  await expect(scene(page, '.dv-phone.dv-droid .md-screen.mb-screen')).toHaveCount(1);
  await expect(scene(page, '.ios-screen, .ios-tabbar, .ios-nav')).toHaveCount(0);
  // The inline header carries the greeting; the navigation bar has the pill behind Home.
  await expect(scene(page, '.md-topbar h1')).toHaveText(AR.hello[0].replace('{name}', AR.hello[1]));
  await expect(scene(page, '.md-navbar [aria-current="page"] .md-nav-pill')).toHaveCount(1);
  await expect(scene(page, '.md-navbar .md-badge')).toHaveText(/^[2٢]$/);
  await expect(scene(page, '.md-chip[aria-pressed="true"]')).toHaveCount(1);
  // The floating key adds a task (the bars keep no «+» of their own): a bottom sheet with its handle.
  await expect(k(page, 'add')).toHaveClass(/md-fab/);
  await k(page, 'add').click();
  const sheet = scene(page, '.md-sheet');
  await expect(sheet).toHaveAttribute('role', 'dialog');
  await expect(sheet.locator('.md-handle')).toBeVisible();
  await expect(sheet.locator('h2')).toHaveText(AR.form.title[0]);
  await expect(sheet.locator('.md-seg [aria-checked="true"]')).toHaveCount(2);
  await k(page, 'draft-title').fill('اتصل بالمورد');
  await k(page, 'draft-save').click();
  await expect(sheet).toHaveCount(0);
  const snack = scene(page, '.md-snackbar');
  await expect(snack).toContainText(AR.banner.added);
  await expect(k(page, 'undo')).toHaveClass(/md-snackbar-action/);
  // A row's actions: the action sheet is a bottom sheet with a list; deleting asks in a Material dialog.
  await k(page, 'tab-1').click();
  await k(page, 'more-2').click();
  await k(page, 'swipe-more-2').click();
  await expect(scene(page, '.md-sheet .md-list [data-k="act-0"]')).toHaveText(AR.actions[0]);
  await page.keyboard.press('Escape');
  await expect(scene(page, '.md-sheet')).toHaveCount(0);
  await k(page, 'more-2').click();
  await k(page, 'swipe-delete-2').click();
  const dialog = scene(page, '.md-dialog');
  await expect(dialog).toHaveAttribute('role', 'alertdialog');
  await expect(dialog.locator('h2')).toHaveText(AR.confirm[0]);
  await expect(dialog.locator('.md-text-btn')).toHaveCount(2);
  await k(page, 'confirm-delete').click();
  await expect(snack).toContainText(AR.banner.deleted);
  // A pushed page: the back arrow in the top app bar, the switches are Material's.
  await k(page, 'tab-3').click();
  await expect(scene(page, '[data-k="pref-notif"].md-switch .md-switch-thumb')).toHaveCount(1);
  await k(page, 'profile').click();
  await expect(k(page, 'back')).toHaveClass(/md-icon-btn/);
  await expect(cur(page, '.md-topbar h1')).toHaveText(AR.profile.title);
  expect(errors).toEqual([]);
});

test('the unified look: the identity’s own shapes in the iPhone, a centered header and card lists', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await useShell(page, 'shell-unified');
  await expect(scene(page, '.dv-phone:not(.dv-droid) .md-screen.un-screen')).toHaveCount(1);
  await expect(scene(page, '.md-topbar[data-size="center"]')).toHaveCount(1);
  await k(page, 'tab-1').click();
  await expect(scene(page, '.mb-tasks')).toHaveAttribute('data-style', 'cards');
  await k(page, 'add').click();
  await expect(scene(page, '.md-sheet')).toHaveAttribute('data-kind', 'card');
  expect(errors).toEqual([]);
});

test('swipe and refresh follow the app shell: «⋯» opens the actions at once without swipe; a pull or its key syncs', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  // The default shell (swipe and refresh on): pulling the tasks down syncs them, and so does the «Refresh» key.
  await k(page, 'tab-1').click();
  const body = scene(page, '[data-scroll="tasks"]');
  const at = await scene(page, '.ios-large').boundingBox();
  await page.mouse.move(at.x + at.width / 2, at.y + 10);
  await page.mouse.down();
  for (let y = 20; y <= 240; y += 20) await page.mouse.move(at.x + at.width / 2, at.y + y);
  await expect(body).toHaveAttribute('data-pull', 'ready');
  await page.mouse.up();
  await expect(scene(page, '[data-scroll="tasks"]')).toHaveAttribute('data-pull', 'busy');
  await expect(scene(page, '.ios-banner')).toContainText(AR.banner.synced);
  await k(page, 'tasks-refresh').focus();
  await expect(k(page, 'tasks-refresh')).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(scene(page, '[data-scroll="tasks"]')).toHaveAttribute('data-pull', 'busy');
  await expect(scene(page, '[data-scroll="tasks"]')).toHaveAttribute('data-pull', 'idle');
  await expect(scene(page, '.ios-foot')).toHaveText(AR.hint);
  // «بسيط»: no swipe and no refresh. «⋯» opens the action sheet at once; no row actions, no refresh key.
  await useShell(page, 'shell-simple');
  await expect(k(page, 'tasks-refresh')).toHaveCount(0);
  await expect(k(page, 'more-2')).toHaveAttribute('aria-haspopup', 'dialog');
  await expect(scene(page, '.ios-foot')).toHaveText(AR.hintOff);
  await k(page, 'more-2').click();
  await expect(scene(page, '.mb-actions')).toBeVisible();
  await expect(scene(page, '.mb-swipe')).toHaveCount(0);
  expect(await focused(page)).toBe('act-0');
  // The simple shell's inline header carries the title; its lists are plain.
  await k(page, 'act-cancel').click();
  await expect(scene(page, '.ios-nav-title')).toHaveText(AR.tasksTitle);
  await expect(scene(page, '.mb-tasks')).toHaveClass(/app-list--plain/);
  expect(errors).toEqual([]);
});

// Phase 8, batch 2: moving between screens follows the app shape and the motion personality (DESIGN.md, «Moving
// between screens»): a card grows into its screen and shrinks back; Android slides on Material's shared axis; the
// identity's own look slides in its spring, from the left in Arabic; no motion keeps nothing of its own; a large
// title moves into the bar once it scrolls under it; with «reduce motion» a card pushes plainly.
test('moving between screens follows the app shape and the motion personality', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  // The example reads «reduce motion» when it draws: one tab there and back draws it again.
  await k(page, 'tab-1').click();
  await k(page, 'tab-0').click();
  const motion = (m) =>
    page.evaluate(async (t) => {
      await window.Hawiya.library.load('motion');
      return window.Hawiya.state.change((c) => (c.selections.motion = { template: t }), ['motion']);
    }, m);
  const style = (sel, prop) =>
    page.evaluate(
      ([s, p]) => {
        const n = document.getElementById('preview').shadowRoot.querySelector(s);
        return n ? getComputedStyle(n)[p] : null;
      },
      [sel, prop]
    );
  const growing = () =>
    page.evaluate(() => {
      const n = document.getElementById('preview').shadowRoot.querySelector('.mb-page[data-enter="zoom"]');
      return n
        ? n.getAnimations().some((a) => a.effect.getKeyframes().some((f) => /inset/.test(f.clipPath || '')))
        : false;
    });

  // The ready identity's iPhone: the progress card grows into the task's screen, and the screen shrinks back into it.
  await k(page, 'card-next').click();
  await expect(scene(page, '.mb-page[data-enter="zoom"]')).toHaveCount(1);
  expect(await growing()).toBe(true);
  await k(page, 'back').click();
  await expect(scene(page, '.mb-leave[data-leave="zoom"]')).toHaveCount(1);
  await expect(scene(page, '.mb-leave')).toHaveCount(0);

  // A large title moves into the bar once it scrolls under it, and leaves it at the top.
  await k(page, 'tab-1').click();
  const bar = cur(page, '.app-header[data-header="large"]');
  await page.evaluate(() => {
    const sc = document.getElementById('preview').shadowRoot.querySelector('.mb-page:not(.mb-leave) [data-scroll]');
    const pad = document.createElement('div');
    pad.style.blockSize = '1200px';
    sc.appendChild(pad);
    sc.scrollTop = 400;
  });
  await expect(bar).toHaveAttribute('data-collapsed', '');
  await expect(bar.locator('h1')).toHaveText(AR.tasksTitle);
  await expect(bar.locator('h1')).toHaveAttribute('aria-hidden', 'true');
  await page.evaluate(() => {
    document.getElementById('preview').shadowRoot.querySelector('.mb-page:not(.mb-leave) [data-scroll]').scrollTop = 0;
  });
  await expect(bar).not.toHaveAttribute('data-collapsed', '');
  await expect(bar.locator('h1')).toHaveText('');

  // Android: a plain row pushes on Material's shared axis.
  await useShell(page, 'shell-android');
  await k(page, 'tab-3').click();
  await k(page, 'profile').click();
  expect(await style('.mb-page[data-enter="push"]', 'animationName')).toBe('mb-axis-in');
  await expect(scene(page, '.mb-leave')).toHaveCount(0);
  await k(page, 'back').click();

  // The identity's own look, «مرحة»: the slide takes the spring (CSS linear()), from the left in Arabic.
  await useShell(page, 'shell-unified');
  expect(await motion('motion-strong')).toBe(true);
  await k(page, 'tab-3').click();
  await k(page, 'profile').click();
  expect(await style('.mb-page[data-enter="push"]', 'animationTimingFunction')).toMatch(/^linear\(/);
  expect(await style('.mb-page[data-enter="push"]', 'animationName')).toBe('mb-in-rtl');
  await expect(scene(page, '.mb-leave')).toHaveCount(0);
  await k(page, 'back').click();
  await expect(scene(page, '.mb-leave')).toHaveCount(0);

  // No motion: the identity's own look changes screens at once, and a card does not grow.
  expect(await motion('motion-none')).toBe(true);
  await k(page, 'profile').click();
  expect(await style('.mb-page[data-enter="push"]', 'animationDuration')).toBe('0s');
  await k(page, 'back').click();
  await k(page, 'tab-0').click();
  await k(page, 'card-next').click();
  await expect(scene(page, '.mb-page[data-enter="push"]')).toHaveCount(1);
  await expect(scene(page, '.mb-page[data-enter="zoom"]')).toHaveCount(0);
  await k(page, 'back').click();

  // Under «reduce motion» a card pushes plainly (the preview stills every animation).
  expect(await motion('motion-subtle')).toBe(true);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.evaluate(() => window.Hawiya.state.change(() => {}, 'auto'));
  await expect(scene(page, '.mb-leave')).toHaveCount(0);
  await k(page, 'card-next').click();
  await expect(scene(page, '.mb-page[data-enter="zoom"]')).toHaveCount(0);
  expect(errors).toEqual([]);
});
