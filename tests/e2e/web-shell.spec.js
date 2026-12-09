// The web app shell (add-ons batch 7, «هيكل تطبيق الويب»): four presets, each card drawing a small web app in its
// shell; a row per part (sidebar, top bar, density, command palette, shortcuts, notifications, saving, undo, offline),
// each an adjustment of the template; the live app is the web app kit at work (scenes/webapp-kit.js): the palette on
// Ctrl+K and ⌘K (it filters, the arrows choose, Enter runs, Esc gives the focus back), «?» for the shortcuts, the
// notifications panel or page, the save state (automatic, or the Save key with its dot), deleting with undo or a
// confirmation, the offline banner, and the checklist's spotlight tour; a draft from before the element reopens
// unchanged and gains nothing until the shell is chosen.
'use strict';
const { test, expect } = require('./stage-test.js');
const { asBefore } = require('../helpers/as-before.js');
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const ROOT = path.join(__dirname, '../..');
const PAGE = pathToFileURL(path.join(ROOT, 'picker/index.html')).href;
const ar = require('../../picker/i18n/ar.js');
const en = require('../../picker/i18n/en.js');
const build = require('../../tools/build.js');

const DATA = build.select(build.load(path.join(ROOT, 'library'))).data;
const SHELLS = DATA.templates['web-shell'];
const BEFORE = JSON.parse(fs.readFileSync(path.join(ROOT, 'tests/fixtures/storage/before-webapp.json'), 'utf8'));
// The kit's own words (scenes/webapp-kit.js), read the way the page reads them.
const vm = require('vm');
const kitBox = { self: {} };
vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'picker/scenes/webapp-kit.js'), 'utf8'), kitBox);
const KIT = kitBox.self.Hawiya.webApp.text;
const PARTS = ['sidebar', 'topbar', 'density', 'palette', 'shortcuts', 'notifications', 'save', 'undo', 'offline'];
// Since the editing panels moved to the sidebar on a wide screen (0ef5dcc: 20-30rem from 70rem wide), the live
// app there is narrower than the kit's 34rem breakpoint, so it draws the phone layout (the side column in the drawer;
// the last test checks that). The tests of the wide app open the page just under 70rem, where the panel spans the
// page (about 900px, as the panel was before) and the app shows its side column, rail and top navigation.
const WIDE_APP = { width: 1100, height: 800 };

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
const panel = (page) => page.locator('#g-panel-web-shell');
const card = (page, id) => panel(page).locator(`[data-template="${id}"]`);
const key = (page, part, value) => panel(page).locator(`[data-wshell-${part}="${value}"]`);
const app = (page) => panel(page).locator('[data-wshell-sample]');
const k = (page, name) => app(page).locator(`[data-k="${name}"]`);
const rows = (page) => app(page).locator('tbody .hw-tr');
const focused = (page) =>
  app(page).evaluate((host) => {
    const a = host.shadowRoot.activeElement;
    return a ? a.getAttribute('data-k') : null;
  });

async function openShell(page) {
  await page.locator('[data-element="web-shell"] > .g-toggle').click();
  await expect(panel(page).locator('[data-template]')).toHaveCount(SHELLS.length);
  await expect(app(page).locator('.wa-app')).toHaveCount(1);
}
// What the live app draws now.
function live(page) {
  return app(page).evaluate((host) => {
    const r = host.shadowRoot;
    const a = r.querySelector('.wa-app');
    return {
      sidebar: a.getAttribute('data-sidebar'),
      topbar: a.getAttribute('data-topbar'),
      density: a.getAttribute('data-density'),
      folded: a.getAttribute('data-folded'),
      side: !!r.querySelector('.wa-side'),
      topnav: !!r.querySelector('.wa-topnav'),
      find: !!r.querySelector('button.wa-find'),
      field: !!r.querySelector('.wa-find--field input'),
      crumbs: !!r.querySelector('.wa-crumbs'),
      save: (r.querySelector('.wa-save') || { getAttribute: () => null }).getAttribute('data-state'),
      saveKey: !!r.querySelector('[data-k="wa-save"]')
    };
  });
}

test('the gallery: four presets, each card a small web app in its shell; the default is the calm office', async ({
  page
}) => {
  const errors = watchErrors(page);
  await page.goto(PAGE);
  await expect(page.locator('[data-element="web-shell"] .g-toggle-label')).toHaveText(ar['element.webShell']);
  await openShell(page);
  expect(SHELLS.map((t) => t.id)).toEqual(['webshell-calm', 'webshell-pro', 'webshell-simple', 'webshell-team']);
  expect(SHELLS.map((t) => t.name.ar)).toEqual(['مكتب هادئ', 'مضغوط للمحترفين', 'بسيط بقائمة علوية', 'تعاوني']);
  for (const t of SHELLS) {
    const drawn = await card(page, t.id)
      .locator('[data-ws-template]')
      .evaluate((host) => {
        const r = host.shadowRoot;
        const a = r.querySelector('.wa-app');
        return {
          inert: r.querySelector('.ws-stage').hasAttribute('inert'),
          sidebar: a.getAttribute('data-sidebar'),
          density: a.getAttribute('data-density'),
          tour: !!r.querySelector('.wa-tour'),
          rows: r.querySelectorAll('tbody .hw-tr').length
        };
      });
    expect(drawn).toEqual({
      inert: true,
      sidebar: t.tokens.webShell.sidebar.$value,
      density: t.tokens.webShell.density.$value,
      tour: false,
      rows: 4
    });
  }
  // The first ready identity names the calm office: it is marked, and its files carry it.
  await expect(card(page, 'webshell-calm')).toHaveAttribute('aria-checked', 'true');
  expect((await identity(page)).extensions.webApp.shell.sidebar).toBe('collapsible');
  await card(page, 'webshell-team').click();
  expect((await choices(page)).selections['web-shell']).toEqual({ template: 'webshell-team' });
  expect((await identity(page)).extensions.webApp.shell).toEqual({
    sidebar: 'full',
    topbar: 'breadcrumbs',
    density: 'comfortable',
    palette: 'on',
    shortcuts: 'on',
    notifications: 'panel',
    save: 'auto',
    undo: 'toast',
    offline: 'banner'
  });
  await expect(panel(page).locator('[data-ws-older]')).toBeHidden();
  expect(errors).toEqual([]);
});

test('the rows: each part an adjustment of the template; the live app follows; a card clears them', async ({
  page
}) => {
  const errors = watchErrors(page);
  await page.setViewportSize(WIDE_APP);
  await page.goto(PAGE);
  await openShell(page);
  for (const p of PARTS) await expect(panel(page).locator(`[data-ws-part="${p}"]`)).toBeVisible();
  expect(await live(page)).toMatchObject({
    sidebar: 'collapsible',
    topbar: 'search',
    density: 'comfortable',
    side: true,
    find: true,
    save: 'saved'
  });
  await key(page, 'sidebar', 'rail').click();
  await key(page, 'topbar', 'breadcrumbs').click();
  await key(page, 'density', 'compact').click();
  expect((await choices(page)).selections['web-shell']).toEqual({
    template: 'webshell-calm',
    overrides: { sidebar: 'rail', topbar: 'breadcrumbs', density: 'compact' }
  });
  await expect(key(page, 'sidebar', 'rail')).toHaveAttribute('aria-checked', 'true');
  expect(await live(page)).toMatchObject({ sidebar: 'rail', topbar: 'breadcrumbs', density: 'compact', crumbs: true });
  // The rail: icons only, each key named, the name shown in a tip on keyboard focus.
  const nav = k(page, 'wa-nav-reports');
  await expect(nav).toHaveAttribute('aria-label', ar['gallery.webShell.demo.pageReports']);
  await nav.hover();
  await expect(nav.locator('.wa-nav-label')).toBeVisible();
  await k(page, 'wa-nav-home').focus();
  await page.keyboard.press('Tab');
  await expect(k(page, 'wa-nav-tasks')).toBeFocused();
  await expect(k(page, 'wa-nav-tasks').locator('.wa-nav-label')).toBeVisible();
  // Back to the template's own value: the adjustment is dropped.
  await key(page, 'sidebar', 'collapsible').click();
  expect((await choices(page)).selections['web-shell'].overrides).toEqual({
    topbar: 'breadcrumbs',
    density: 'compact'
  });
  // The collapsible sidebar: the menu key at the start of the top bar folds it to the rail and back.
  await expect(k(page, 'wa-menu')).toHaveAttribute('aria-expanded', 'true');
  await k(page, 'wa-menu').click();
  expect((await live(page)).folded).toBe('true');
  await expect(k(page, 'wa-menu')).toBeFocused();
  await expect(k(page, 'wa-menu')).toHaveAttribute('aria-expanded', 'false');
  await k(page, 'wa-menu').click();
  expect((await live(page)).folded).toBe(null);
  // Top: no side column, the navigation in the top bar.
  await key(page, 'sidebar', 'top').click();
  expect(await live(page)).toMatchObject({ side: false, topnav: true });
  await k(page, 'wa-t-reports').click();
  await expect(app(page).locator('.ws-page-title')).toHaveText(ar['gallery.webShell.demo.pageReports']);
  await k(page, 'wa-t-tasks').click();
  // The palette off and a search top bar: a search field instead of the palette key.
  await key(page, 'topbar', 'search').click();
  await key(page, 'palette', 'off').click();
  expect(await live(page)).toMatchObject({ find: false, field: true });
  // A card sets every part, its adjustments cleared.
  await card(page, 'webshell-simple').click();
  expect((await choices(page)).selections['web-shell']).toEqual({ template: 'webshell-simple' });
  await expect(key(page, 'save', 'manual')).toHaveAttribute('aria-checked', 'true');
  expect(await live(page)).toMatchObject({ sidebar: 'top', topbar: 'minimal', save: 'clean', saveKey: true });
  expect(errors).toEqual([]);
});

test('the palette: Ctrl+K and ⌘K open it, typing filters, the arrows choose, Enter runs, Esc gives the focus back', async ({
  page
}) => {
  const errors = watchErrors(page);
  await page.setViewportSize(WIDE_APP);
  await page.goto(PAGE);
  await openShell(page);
  const palette = app(page).locator('.wa-palette[role="dialog"]');
  await k(page, 'wa-search').click();
  await expect(palette).toBeVisible();
  await expect(k(page, 'wa-pal-q')).toBeFocused();
  await expect(palette.locator('[role="option"]')).toHaveCount(3);
  await page.keyboard.press('Escape');
  await expect(palette).toHaveCount(0);
  await expect(k(page, 'wa-search')).toBeFocused();
  // From the keyboard, anywhere in the app.
  await k(page, 'wa-nav-home').focus();
  await page.keyboard.press('Control+k');
  await expect(palette).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(k(page, 'wa-nav-home')).toBeFocused();
  await page.keyboard.press('Meta+k');
  await expect(palette).toBeVisible();
  // Typing filters; the combobox names the chosen option.
  await page.keyboard.type(ar['gallery.webShell.demo.cmdReports'].slice(0, 6));
  await expect(palette.locator('[role="option"]')).toHaveCount(1);
  await page.keyboard.press('Backspace');
  await k(page, 'wa-pal-q').fill('');
  await expect(palette.locator('[role="option"]')).toHaveCount(3);
  await page.keyboard.press('ArrowDown');
  await expect(palette.locator('[role="option"]').nth(1)).toHaveAttribute('aria-selected', 'true');
  await expect(k(page, 'wa-pal-q')).toHaveAttribute('aria-activedescendant', 'wa-pal-1');
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('ArrowUp');
  await expect(palette.locator('[role="option"]').nth(2)).toHaveAttribute('aria-selected', 'true');
  // Enter runs the chosen command: back to the first, «new task».
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(palette).toHaveCount(0);
  await expect(rows(page)).toHaveCount(5);
  // The palette off: Ctrl+K does nothing.
  await key(page, 'palette', 'off').click();
  await k(page, 'wa-nav-home').focus();
  await page.keyboard.press('Control+k');
  await expect(palette).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('the shortcuts, the notifications, saving, undo or a confirmation, and offline', async ({ page }) => {
  const errors = watchErrors(page);
  await page.setViewportSize(WIDE_APP);
  await page.goto(PAGE);
  await openShell(page);
  // «?» opens the shortcuts (the kit's own and the app's «N»); Esc closes them and the focus goes back.
  await k(page, 'wa-nav-home').focus();
  await page.keyboard.press('Shift+Slash');
  const keys = app(page).locator('[data-k="wa-keys"][role="dialog"]');
  await expect(keys).toBeVisible();
  await expect(keys.locator('.wa-keys-row')).toHaveCount(4);
  await expect(k(page, 'wa-keys-close')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(keys).toHaveCount(0);
  await expect(k(page, 'wa-nav-home')).toBeFocused();
  // Not while typing in a field.
  await key(page, 'palette', 'off').click();
  await k(page, 'wa-search').focus();
  await page.keyboard.press('Shift+Slash');
  await expect(keys).toHaveCount(0);
  await key(page, 'palette', 'on').click();

  // The notifications panel: the bell says how many are unread; each opens; «mark all as read».
  const bell = k(page, 'wa-bell');
  await expect(bell).toHaveAttribute('aria-label', new RegExp(ar['gallery.webShell.demo.pageNotifications']));
  await bell.click();
  await expect(bell).toHaveAttribute('aria-expanded', 'true');
  await expect(app(page).locator('#wa-bell-panel [data-unread="true"]')).toHaveCount(2);
  await k(page, 'wa-bell-all').click();
  await expect(app(page).locator('.wa-badge')).toHaveCount(0);
  await page.keyboard.press('Escape');
  await expect(app(page).locator('#wa-bell-panel')).toHaveCount(0);
  await expect(bell).toBeFocused();
  // As a page: the bell opens the notifications page.
  await key(page, 'notifications', 'page').click();
  await k(page, 'wa-bell').click();
  await expect(app(page).locator('.ws-page-title')).toHaveText(ar['gallery.webShell.demo.pageNotifications']);
  await expect(k(page, 'wa-bell')).toHaveAttribute('aria-current', 'page');
  await k(page, 'wa-nav-tasks').click();

  // Automatic saving: a spinner while it saves, then «saved just now».
  await k(page, 'demo-edit').click();
  await expect(app(page).locator('.wa-save[data-state="saving"] .wa-spin')).toHaveCount(1);
  await expect(app(page).locator('.wa-save[data-state="saved"]')).toContainText(KIT.ar.saved);
  // Manual: a dot and «unsaved changes», then the Save key (or Ctrl+S).
  await key(page, 'save', 'manual').click();
  await expect(k(page, 'wa-save')).toBeDisabled();
  await k(page, 'demo-edit').click();
  await expect(app(page).locator('.wa-save[data-state="dirty"] .wa-dot')).toHaveCount(1);
  await k(page, 'wa-save').click();
  await expect(app(page).locator('.wa-save[data-state="clean"]')).toHaveCount(1);
  await k(page, 'demo-edit').click();
  await k(page, 'demo-edit').focus();
  await page.keyboard.press('Control+s');
  await expect(app(page).locator('.wa-save[data-state="clean"]')).toHaveCount(1);

  // Deleting: at once, with «undo» in the message.
  await k(page, 'demo-remove-pay').click();
  await expect(rows(page)).toHaveCount(3);
  await expect(app(page).locator('.wa-toast')).toContainText(ar['gallery.webShell.demo.taskPay']);
  await k(page, 'wa-undo').click();
  await expect(rows(page)).toHaveCount(4);
  await expect(rows(page).nth(1)).toContainText(ar['gallery.webShell.demo.taskPay']);
  // With undo none: a confirmation first (the cancel key keeps nothing deleted).
  await key(page, 'undo', 'none').click();
  await k(page, 'demo-remove-pay').click();
  const confirm = app(page).locator('[role="alertdialog"]');
  await expect(confirm).toBeVisible();
  await expect(k(page, 'wa-confirm-yes')).toBeFocused();
  await k(page, 'wa-confirm-no').click();
  await expect(rows(page)).toHaveCount(4);
  await k(page, 'demo-remove-pay').click();
  await k(page, 'wa-confirm-yes').click();
  await expect(rows(page)).toHaveCount(3);
  await expect(k(page, 'wa-undo')).toHaveCount(0);

  // Offline: the banner, changes wait; back online they are sent.
  await key(page, 'offline', 'banner').click();
  await key(page, 'save', 'auto').click();
  await k(page, 'demo-offline').click();
  const banner = app(page).locator('.wa-offline[role="status"]');
  await expect(banner).toBeVisible();
  await k(page, 'demo-edit').click();
  await k(page, 'demo-edit').click();
  await expect(banner).toContainText('2');
  await expect(app(page).locator('.wa-save[data-state="waiting"]')).toHaveCount(1);
  await k(page, 'demo-offline').click();
  await expect(banner).toHaveCount(0);
  await expect(app(page).locator('.wa-toast')).toContainText('2');
  // Offline with none: no banner, the save state says it waits.
  await key(page, 'offline', 'none').click();
  await k(page, 'demo-offline').click();
  await expect(banner).toHaveCount(0);
  await expect(app(page).locator('.wa-save[data-state="waiting"]')).toHaveCount(1);
  await k(page, 'demo-offline').click();
  expect(errors).toEqual([]);
});

test('the checklist and the tour: it starts only from its key, dims the page around each step, Esc ends it', async ({
  page
}) => {
  const errors = watchErrors(page);
  await page.setViewportSize(WIDE_APP);
  await page.goto(PAGE);
  await openShell(page);
  // Nothing covers the app at first: the checklist shows, with the identity's button to start the tour.
  await expect(app(page).locator('.wa-tour')).toHaveCount(0);
  const start = k(page, 'wa-tour-start');
  await expect(start).toHaveClass(/hw-btn/);
  await expect(app(page).locator('.wa-meter')).toHaveAttribute('aria-valuenow', '0');
  await k(page, 'wa-check-task').click();
  await expect(app(page).locator('.wa-meter')).toHaveAttribute('aria-valuenow', '1');
  await start.click();
  const card = app(page).locator('.wa-tour-card[role="dialog"]');
  await expect(card).toBeVisible();
  await expect(k(page, 'wa-tour-next')).toBeFocused();
  await expect(card).toContainText(ar['gallery.webShell.demo.tourNavTitle']);
  // The hole is around the step's target.
  const around = async (target) =>
    app(page).evaluate((host, t) => {
      const r = host.shadowRoot;
      const h = r.querySelector('.wa-tour-hole').getBoundingClientRect();
      const n = r.querySelector(`[data-k="${t}"]`).getBoundingClientRect();
      return h.left <= n.left + 1 && h.right >= n.right - 1 && h.top <= n.top + 1 && h.bottom >= n.bottom - 1;
    }, target);
  await expect.poll(() => around('wa-nav-tasks')).toBe(true);
  // Tab stays in the card.
  for (let i = 0; i < 4; i++) {
    await page.keyboard.press('Tab');
    expect(['wa-tour-skip', 'wa-tour-back', 'wa-tour-next']).toContain(await focused(page));
  }
  await k(page, 'wa-tour-next').click();
  await expect(card).toContainText(ar['gallery.webShell.demo.tourSearchTitle']);
  await expect.poll(() => around('wa-search')).toBe(true);
  await k(page, 'wa-tour-back').click();
  await expect(card).toContainText(ar['gallery.webShell.demo.tourNavTitle']);
  await expect(k(page, 'wa-tour-back')).toBeDisabled();
  for (let i = 0; i < 3; i++) await k(page, 'wa-tour-next').click();
  await expect(card).toContainText(ar['gallery.webShell.demo.tourTableTitle']);
  await expect(k(page, 'wa-tour-next')).toHaveText(KIT.ar.tourDone);
  await page.keyboard.press('Escape');
  await expect(card).toHaveCount(0);
  await expect(start).toBeFocused();
  expect(errors).toEqual([]);
});

test('in English and at phone width: the words, the drawer behind the menu key, and nothing sticks out', async ({
  page
}) => {
  const errors = watchErrors(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(PAGE);
  await page.locator('#lang-toggle').click();
  await openShell(page);
  await expect(app(page).locator('.ws-page-title')).toHaveText(en['gallery.webShell.demo.pageTasks']);
  // The side column is in a drawer: the menu key opens it, Esc closes it and the focus goes back to the key.
  await expect(app(page).locator('.wa-app > .wa-side')).toBeHidden();
  await k(page, 'wa-menu').click();
  const drawer = app(page).locator('.wa-drawer');
  await expect(drawer).toBeVisible();
  await expect(k(page, 'wa-drawer-close')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(drawer).toHaveCount(0);
  await expect(k(page, 'wa-menu')).toBeFocused();
  await k(page, 'wa-menu').click();
  await k(page, 'wa-d-reports').click();
  await expect(app(page).locator('.ws-page-title')).toHaveText(en['gallery.webShell.demo.pageReports']);
  await k(page, 'wa-menu').click();
  await k(page, 'wa-d-tasks').click();
  // The tour's first step points at the menu key when the navigation is in the drawer.
  await k(page, 'wa-tour-start').click();
  await expect(app(page).locator('.wa-tour-card')).toContainText(en['gallery.webShell.demo.tourNavTitle']);
  await page.keyboard.press('Escape');
  await app(page).scrollIntoViewIfNeeded();
  const over = await panel(page).evaluate((p) => {
    const w = document.documentElement.clientWidth;
    let o = 0;
    p.querySelectorAll('[data-wshell-sample], [data-ws-template]').forEach((h) => {
      const b = h.getBoundingClientRect();
      o = Math.max(o, -b.left, b.right - w);
    });
    return { o: Math.round(o), scroll: document.documentElement.scrollWidth - w };
  });
  expect(over.o).toBeLessThanOrEqual(1);
  expect(over.scroll).toBeLessThanOrEqual(1);
  expect(errors).toEqual([]);
});

test('a draft from after the mobile apps reopens unchanged; the first choice writes the web app shell', async ({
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
  expect('web-shell' in (await choices(page)).selections).toBe(false);
  await openShell(page);
  await expect(card(page, 'webshell-calm')).toHaveAttribute('aria-checked', 'true');
  await expect(panel(page).locator('[data-ws-older]')).toBeVisible();
  // The live app draws the default all the same.
  expect((await live(page)).sidebar).toBe('collapsible');
  await key(page, 'density', 'compact').click();
  id = await identity(page);
  expect(
    Object.keys(id.extensions)
      .filter((k) => k !== 'modes')
      .slice(-5)
  ).toEqual(['app', 'webApp', 'sizes', 'recipes', 'rtl']);
  expect(id.extensions.webApp.shell.density).toBe('compact');
  expect((await choices(page)).selections['web-shell']).toEqual({
    template: 'webshell-calm',
    overrides: { density: 'compact' }
  });
  expect('table' in id.extensions.components).toBe(false);
  await expect(panel(page).locator('[data-ws-older]')).toBeHidden();
  expect(errors).toEqual([]);
});
