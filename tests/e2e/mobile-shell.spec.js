// The app shell (add-ons batch 6, «شكل تطبيق الجوال»): four presets, each card drawing a small phone in its look; a
// row per part (platform, navigation, header, sheet, lists, swipe actions, pull to refresh, haptics, touch target),
// each an adjustment of the template; the live phone is the app kit at work (scenes/app-kit.js): the tabs switch, a
// row's actions show from a swipe or its «⋯» key, deleting asks first and can be undone, the sheet keeps the focus and
// Esc closes it, the page refreshes from a key, the switch pulses; the unified look is drawn in an iPhone and in an
// Android phone; a draft from before the element reopens unchanged and gains nothing until the shell is chosen.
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
const SHELLS = DATA.templates['mobile-shell'];
const BEFORE = JSON.parse(fs.readFileSync(path.join(ROOT, 'tests/fixtures/storage/before-app.json'), 'utf8'));
const PARTS = ['platform', 'nav', 'header', 'sheet', 'list', 'swipe', 'refresh', 'haptics', 'touch'];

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
const panel = (page) => page.locator('#g-panel-mobile-shell');
const card = (page, id) => panel(page).locator(`[data-template="${id}"]`);
const key = (page, part, value) => panel(page).locator(`[data-shell-${part}="${value}"]`);
// The live phone (the first one: the unified look draws two) and a key in it by its data-k.
const phone = (page) => panel(page).locator('[data-shell-sample] .st-phone').first();
const k = (page, name) => phone(page).locator(`[data-k="${name}"]`);

async function openShell(page) {
  await page.locator('[data-element="mobile-shell"] > .g-toggle').click();
  await expect(panel(page).locator('[data-template]')).toHaveCount(SHELLS.length);
}

// What the live phone draws now.
function live(page) {
  return phone(page).evaluate((host) => {
    const r = host.shadowRoot;
    const screen = r.querySelector('.app-screen');
    const a = r.activeElement;
    return {
      frame: r.querySelector('.dv-phone').className,
      screen: screen.className,
      nav: screen.getAttribute('data-nav'),
      touch: screen.getAttribute('data-touch'),
      header: r.querySelector('.app-header').getAttribute('data-header'),
      title: (r.querySelector('.ios-large, .md-large-title, .app-header h1:not([aria-hidden])') || {}).textContent,
      rows: r.querySelectorAll('[data-k^="row-"][data-k$="-more"]').length,
      list: r.querySelector('.app-list').getAttribute('data-style'),
      focus: a ? a.getAttribute('data-k') : null,
      inSheet: !!(a && a.closest('.app-sheet'))
    };
  });
}

test('the gallery: four presets, each card a small phone in its look; the default is the native iPhone', async ({
  page
}) => {
  const errors = watchErrors(page);
  await page.goto(PAGE);
  await expect(page.locator('[data-element="mobile-shell"] .g-toggle-label')).toHaveText(ar['element.mobileShell']);
  await openShell(page);
  expect(SHELLS.map((t) => t.id)).toEqual(['shell-ios', 'shell-android', 'shell-unified', 'shell-simple']);
  expect(SHELLS.map((t) => t.name.ar)).toEqual(['آيفون أصلي', 'أندرويد أصلي', 'موحّد عصري', 'بسيط']);
  for (const t of SHELLS) {
    const drawn = await card(page, t.id)
      .locator('[data-app-template]')
      .evaluate((host) => {
        const r = host.shadowRoot;
        return {
          frame: r.querySelector('.dv-phone').className,
          screen: r.querySelector('.app-screen').className,
          nav: r.querySelector('.app-screen').getAttribute('data-nav'),
          inert: r.querySelector('.st-stage').hasAttribute('inert')
        };
      });
    const platform = t.tokens.shell.platform.$value;
    expect(drawn.frame, t.id).toBe(platform === 'android' ? 'dv-phone dv-droid' : 'dv-phone');
    expect(drawn.screen, t.id).toContain(platform === 'ios' ? 'ios-screen' : 'md-screen');
    expect(drawn.screen.includes('un-screen'), t.id).toBe(platform === 'unified');
    expect(drawn.nav, t.id).toBe(t.tokens.shell.nav.$value);
    expect(drawn.inert).toBe(true);
  }
  await expect(card(page, 'shell-ios')).toHaveAttribute('aria-checked', 'true');
  expect((await identity(page)).extensions.app.shell).toEqual({
    platform: 'ios',
    nav: 'tabbar',
    header: 'large',
    sheet: 'half',
    list: 'inset',
    swipe: 'on',
    refresh: 'on',
    haptics: 'light',
    touch: '44'
  });
  expect(errors).toEqual([]);
});

test('the rows: each part an adjustment of the template; the live phone follows; a card clears them', async ({
  page
}) => {
  const errors = watchErrors(page);
  await page.goto(PAGE);
  await openShell(page);
  for (const p of PARTS) await expect(panel(page).locator(`[data-app-part="${p}"]`)).toBeVisible();
  let s = await live(page);
  expect(s).toMatchObject({ frame: 'dv-phone', nav: 'tabbar', touch: '44', header: 'large', list: 'inset' });
  expect(s.screen).toContain('ios-screen');

  await key(page, 'platform', 'android').click();
  await key(page, 'header', 'centered').click();
  await key(page, 'list', 'cards').click();
  await key(page, 'touch', '48').click();
  expect((await choices(page)).selections['mobile-shell']).toEqual({
    template: 'shell-ios',
    overrides: { platform: 'android', header: 'centered', list: 'cards', touch: '48' }
  });
  await expect(key(page, 'platform', 'android')).toHaveAttribute('aria-checked', 'true');
  s = await live(page);
  expect(s).toMatchObject({ frame: 'dv-phone dv-droid', touch: '48', header: 'centered', list: 'cards' });
  expect(s.screen).toContain('md-screen');
  // Back to the template's own value: the adjustment is dropped.
  await key(page, 'platform', 'ios').click();
  expect((await choices(page)).selections['mobile-shell'].overrides).toEqual({
    header: 'centered',
    list: 'cards',
    touch: '48'
  });
  // The drawer: the header's menu key opens it, Esc closes it and the focus goes back to the key.
  await key(page, 'nav', 'drawer').click();
  await k(page, 'app-menu').click();
  await expect(phone(page).locator('.app-drawer')).toBeVisible();
  await expect(phone(page).locator('.app-drawer [aria-current="page"]')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(phone(page).locator('.app-drawer')).toHaveCount(0);
  await expect(k(page, 'app-menu')).toBeFocused();
  // Top tabs: a tab list under the header.
  await key(page, 'nav', 'top-tabs').click();
  await expect(phone(page).locator('[role="tablist"] [role="tab"]')).toHaveCount(4);
  // The floating key comes with the tab bar that has one.
  await key(page, 'nav', 'tabbar-fab').click();
  await expect(k(page, 'fab')).toBeVisible();
  // A card sets every part, its adjustments cleared.
  await card(page, 'shell-simple').click();
  expect((await choices(page)).selections['mobile-shell']).toEqual({ template: 'shell-simple' });
  await expect(key(page, 'swipe', 'off')).toHaveAttribute('aria-checked', 'true');
  s = await live(page);
  expect(s).toMatchObject({ header: 'inline', list: 'plain', rows: 0 });
  await expect(phone(page).locator('.app-refresh-key')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('the live phone works: tabs, row actions from «⋯» and a swipe, delete and undo, the sheet, refresh, haptics', async ({
  page
}) => {
  const errors = watchErrors(page);
  await page.goto(PAGE);
  await openShell(page);
  // The tabs.
  await k(page, 'tab-1').click();
  expect((await live(page)).title).toBe(ar['gallery.shell.demo.tabOrders']);
  await k(page, 'tab-0').click();
  expect((await live(page)).title).toBe(ar['gallery.shell.demo.tabHome']);
  expect((await live(page)).rows).toBe(3);

  // «⋯» shows the row's actions and moves the focus to the first; Esc hides them and the focus goes back.
  await k(page, 'row-0-more').click();
  await expect(phone(page).locator('.app-row[data-open="true"]')).toHaveCount(1);
  await expect(k(page, 'row-0-more')).toHaveAttribute('aria-expanded', 'true');
  await expect(k(page, 'row-0-act-0')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(phone(page).locator('.app-row[data-open="true"]')).toHaveCount(0);
  await expect(k(page, 'row-0-more')).toBeFocused();

  // A swipe toward the start (to the right in Arabic) shows them too.
  const row = phone(page).locator('.app-row').nth(1).locator('.app-row-main');
  const box = await row.boundingBox();
  await page.mouse.move(box.x + 30, box.y + box.height / 2);
  await page.mouse.down();
  for (let i = 1; i <= 8; i++) await page.mouse.move(box.x + 30 + i * 22, box.y + box.height / 2);
  await page.mouse.up();
  await expect(phone(page).locator('.app-row').nth(1)).toHaveAttribute('data-open', 'true');

  // Deleting asks first (the cancel key has the focus), then says so with an undo.
  await k(page, 'row-1-act-1').click();
  const alert = phone(page).locator('[role="alertdialog"]');
  await expect(alert).toBeVisible();
  await expect(k(page, 'ask-no')).toBeFocused();
  await k(page, 'ask-yes').click();
  await expect(alert).toHaveCount(0);
  expect((await live(page)).rows).toBe(2);
  const toast = phone(page).locator('.app-toast[role="status"]');
  await expect(toast).toContainText(ar['gallery.shell.demo.toast']);
  await k(page, 'undo').click();
  expect((await live(page)).rows).toBe(3);

  // The sheet: the focus moves in (to its close key) and stays there; Esc closes it.
  await k(page, 'open-sheet').click();
  await expect(phone(page).locator('.app-sheet[role="dialog"]')).toBeVisible();
  await expect(k(page, 'sheet-close')).toBeFocused();
  for (let i = 0; i < 6; i++) {
    await page.keyboard.press('Tab');
    expect((await live(page)).inSheet).toBe(true);
  }
  // Its handle grows it to full and back.
  await k(page, 'sheet-handle').click();
  await expect(phone(page).locator('.app-sheet')).toHaveClass(/ios-sheet--full/);
  await page.keyboard.press('Escape');
  await expect(phone(page).locator('.app-sheet')).toHaveCount(0);

  // Pull to refresh, from its key (it shows on keyboard focus): a spinner, then the page is new again.
  await k(page, 'body-0-refresh').focus();
  await expect(k(page, 'body-0-refresh')).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(phone(page).locator('.app-body[data-pull="busy"]')).toHaveCount(1);
  await expect(phone(page).locator('.app-body[data-pull="idle"]')).toHaveCount(1, { timeout: 3000 });
  await expect(toast).toContainText(ar['gallery.shell.demo.refreshed']);

  // The switch switches, and the haptic pulse shows on it (light haptics play on a selection); nothing vibrates here.
  await k(page, 'notify').click();
  await expect(k(page, 'notify')).toHaveAttribute('aria-checked', 'true');
  await expect(k(page, 'notify')).toHaveClass(/app-pulse/);
  expect(await page.evaluate(() => window.Hawiya.appKit.vibrations())).toBe(0);
  expect(errors).toEqual([]);
});

test("unified: the live phone is drawn in an iPhone and in an Android phone, in the identity's own look", async ({
  page
}) => {
  const errors = watchErrors(page);
  await page.goto(PAGE);
  await page.locator('#lang-toggle').click();
  await openShell(page);
  await card(page, 'shell-unified').click();
  const phones = panel(page).locator('[data-shell-sample] .st-phone');
  await expect(phones).toHaveCount(2);
  const drawn = await phones.evaluateAll((list) =>
    list.map((h) => [
      h.getAttribute('data-frame'),
      h.shadowRoot.querySelector('.dv-phone').className,
      h.shadowRoot.querySelector('.app-screen').className,
      h.shadowRoot.querySelector('figcaption').textContent
    ])
  );
  expect(drawn).toEqual([
    ['phone', 'dv-phone', 'md-screen un-screen app-screen', 'On iPhone'],
    ['android', 'dv-phone dv-droid', 'md-screen un-screen app-screen', 'On Android']
  ]);
  // They share what was done in them.
  await panel(page).locator('[data-shell-sample] .st-phone').nth(1).locator('[data-k="tab-2"]').click();
  await expect(phones.nth(0).locator('.app-header h1')).toHaveText('Alerts');
  expect(errors).toEqual([]);
});

test('at phone width the panel and its live phone fit the screen', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(PAGE);
  await openShell(page);
  await card(page, 'shell-unified').click();
  await expect(panel(page).locator('[data-shell-sample] .st-phone')).toHaveCount(2);
  await panel(page).locator('[data-shell-sample]').scrollIntoViewIfNeeded();
  const over = await panel(page).evaluate((p) => {
    const w = document.documentElement.clientWidth;
    let o = 0;
    p.querySelectorAll('[data-shell-sample] .st-phone').forEach((h) => {
      const b = h.getBoundingClientRect();
      o = Math.max(o, -b.left, b.right - w);
    });
    return { o: Math.round(o), scroll: document.documentElement.scrollWidth - w };
  });
  expect(over.o).toBeLessThanOrEqual(1);
  expect(over.scroll).toBeLessThanOrEqual(1);
});

test('a draft from after the store and payment reopens unchanged; the first choice writes the app shell', async ({
  page
}) => {
  const errors = watchErrors(page);
  await page.addInitScript((entries) => {
    if (localStorage.getItem('test.seeded')) return;
    localStorage.setItem('test.seeded', '1');
    for (const [k, v] of Object.entries(entries)) localStorage.setItem(k, v);
  }, BEFORE);
  await page.goto(PAGE);
  const old = JSON.parse(BEFORE['hawiya.draft']).identity;
  await expect(page.locator('#identity-name')).toHaveValue(old.name);
  let id = await identity(page);
  expect(asBefore(id.extensions)).toEqual(old.extensions);
  expect('mobile-shell' in (await choices(page)).selections).toBe(false);
  await openShell(page);
  await expect(card(page, 'shell-ios')).toHaveAttribute('aria-checked', 'true');
  await expect(panel(page).locator('[data-app-older]')).toBeVisible();
  // The live phone draws the default (today's iPhone look) all the same.
  expect((await live(page)).frame).toBe('dv-phone');
  await key(page, 'haptics', 'rich').click();
  id = await identity(page);
  expect(
    Object.keys(id.extensions)
      .filter((k) => k !== 'modes')
      .slice(-5)
  ).toEqual(['site', 'app', 'sizes', 'recipes', 'rtl']);
  expect(Object.keys(id.extensions.app)).toEqual(['shell']);
  expect(id.extensions.app.shell.haptics).toBe('rich');
  expect((await choices(page)).selections['mobile-shell']).toEqual({
    template: 'shell-ios',
    overrides: { haptics: 'rich' }
  });
  await expect(panel(page).locator('[data-app-older]')).toBeHidden();
  expect(errors).toEqual([]);
});
