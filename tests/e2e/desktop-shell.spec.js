// The desktop app shell (add-ons batch 7, part B1, «شكل تطبيق الكمبيوتر»): four presets, each card drawing a small
// notebook app on its computer; a row per part (platform, window frame, side column, toolbar, status bar, tabs,
// density, a quick window, a badge, notifications), each an adjustment of the template; the live desktop is the
// desktop app kit at work (scenes/desktop-kit.js, ctx.desk) in the Mac frame or the Windows 11 frame
// (scenes/devices.js, ctx.windows): tabs and their arrow keys, a right-click menu (and Shift+F10) that gives the focus
// back, a second window and the focus moving between windows, the settings (⌘, or Ctrl+,), the update (offered,
// downloaded, restart), the tray window, the badge and a notification; Windows' window keys at the end of the title bar,
// mirrored in Arabic; the frame goes at a phone's width; a draft from before the element reopens unchanged.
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
const SHELLS = DATA.templates['desktop-shell'];
const BEFORE = JSON.parse(fs.readFileSync(path.join(ROOT, 'tests/fixtures/storage/before-desktop.json'), 'utf8'));
const vm = require('vm');
const kitBox = { self: {} };
vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'picker/scenes/desktop-kit.js'), 'utf8'), kitBox);
const KIT = kitBox.self.Hawiya.deskKit.text;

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
const panel = (page) => page.locator('#g-panel-desktop-shell');
const card = (page, id) => panel(page).locator(`[data-template="${id}"]`);
const key = (page, part, value) => panel(page).locator(`[data-dshell-${part}="${value}"]`);
const app = (page) => panel(page).locator('[data-dshell-sample]');
const k = (page, name) => app(page).locator(`[data-k="${name}"]`);
const focused = (page) =>
  app(page).evaluate((host) => {
    const a = host.shadowRoot.activeElement;
    return a ? a.getAttribute('data-k') : null;
  });

// What the next two tests check is the desktop the sample draws at a computer's width (its menus, the taskbar).
// Since the controls moved to a sidebar on wide screens (0ef5dcc, «Expand the desktop preview and move controls to the
// sidebar») the panel there is 260–400px wide and the sample takes its phone form (the frame goes, as it does in the
// preview; see the phone-width test below). Under 70rem the page stacks and the panel spans it again (912px, as before).
const DESKTOP_PANEL = { width: 1100, height: 720 };

async function openDesk(page) {
  await page.locator('[data-element="desktop-shell"] > .g-toggle').click();
  await expect(panel(page).locator('[data-template]')).toHaveCount(SHELLS.length);
  await expect(app(page).locator('.dk-root')).toHaveCount(1);
}
// What the live desktop draws now.
function live(page) {
  return app(page).evaluate((host) => {
    const r = host.shadowRoot;
    const root = r.querySelector('.dk-root');
    const w = r.querySelector('[data-dk-win="main"]');
    return {
      frame: root.classList.contains('dv-win11') ? 'windows' : 'mac',
      look: root.getAttribute('data-look'),
      window: w.getAttribute('data-frame'),
      side: w.getAttribute('data-side'),
      density: w.getAttribute('data-density'),
      sidebar: !!w.querySelector('.dk-side'),
      labels: !!w.querySelector('.dk-tool-label'),
      status: !!w.querySelector('.dk-status'),
      tabs: !!w.querySelector('[role="tablist"]'),
      tray: !!r.querySelector('[data-k="dk-tray-key"]'),
      badge: !!r.querySelector('.dv-badge')
    };
  });
}

test('the gallery: four presets, each card a small computer in its shell; choosing one writes it', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto(PAGE);
  await expect(page.locator('[data-element="desktop-shell"] .g-toggle-label')).toHaveText(ar['element.desktopShell']);
  await openDesk(page);
  expect(SHELLS.map((t) => t.id)).toEqual([
    'deskshell-mac',
    'deskshell-windows',
    'deskshell-neutral',
    'deskshell-compact'
  ]);
  expect(SHELLS.map((t) => t.name.ar)).toEqual(['ماك أصلي', 'ويندوز أصلي', 'محايد', 'مضغوط']);
  for (const t of SHELLS) {
    const drawn = await card(page, t.id)
      .locator('[data-dd-template]')
      .evaluate((host) => {
        const r = host.shadowRoot;
        const root = r.querySelector('.dk-root');
        return {
          inert: r.querySelector('.dd-stage').hasAttribute('inert'),
          frame: root.classList.contains('dv-win11') ? 'windows' : 'mac',
          look: root.getAttribute('data-look')
        };
      });
    const platform = t.tokens.desktopShell.platform.$value;
    expect(drawn).toEqual({ inert: true, frame: platform === 'windows' ? 'windows' : 'mac', look: platform });
  }
  // The ready identity's shell is marked, and its files carry it.
  const chosen = (await identity(page)).selections['desktop-shell'].template;
  await expect(card(page, chosen)).toHaveAttribute('aria-checked', 'true');
  await card(page, 'deskshell-compact').click();
  expect((await choices(page)).selections['desktop-shell']).toEqual({ template: 'deskshell-compact' });
  expect((await identity(page)).extensions.desktopApp.shell).toEqual({
    platform: 'macos',
    window: 'unified',
    sidebar: 'solid',
    toolbar: 'icons',
    statusbar: 'on',
    tabs: 'on',
    density: 'compact',
    tray: 'menubar',
    badge: 'on',
    notify: 'none'
  });
  await expect(panel(page).locator('[data-dd-older]')).toBeHidden();
  expect(errors).toEqual([]);
});

test('the rows: each part an adjustment of the template; the live desktop follows; a card clears them', async ({
  page
}) => {
  const errors = watchErrors(page);
  await page.goto(PAGE);
  await openDesk(page);
  await card(page, 'deskshell-mac').click();
  expect(await live(page)).toEqual({
    frame: 'mac',
    look: 'macos',
    window: 'unified',
    side: 'translucent',
    density: 'comfortable',
    sidebar: true,
    labels: false,
    status: true,
    tabs: true,
    tray: false,
    badge: false
  });
  await key(page, 'platform', 'windows').click();
  await key(page, 'window', 'titled').click();
  await key(page, 'sidebar', 'none').click();
  await key(page, 'toolbar', 'labels').click();
  await key(page, 'statusbar', 'off').click();
  await key(page, 'tabs', 'off').click();
  await key(page, 'density', 'compact').click();
  await key(page, 'tray', 'menubar').click();
  await key(page, 'badge', 'on').click();
  expect(await live(page)).toEqual({
    frame: 'windows',
    look: 'windows',
    window: 'titled',
    side: 'none',
    density: 'compact',
    sidebar: false,
    labels: true,
    status: false,
    tabs: false,
    tray: true,
    badge: true
  });
  expect((await choices(page)).selections['desktop-shell']).toEqual({
    template: 'deskshell-mac',
    overrides: {
      platform: 'windows',
      window: 'titled',
      sidebar: 'none',
      toolbar: 'labels',
      statusbar: 'off',
      tabs: 'off',
      density: 'compact',
      tray: 'menubar',
      badge: 'on'
    }
  });
  await expect(key(page, 'platform', 'windows')).toHaveAttribute('aria-checked', 'true');
  // A value equal to the template's own is dropped; a card clears them all.
  await key(page, 'platform', 'macos').click();
  expect('platform' in (await choices(page)).selections['desktop-shell'].overrides).toBe(false);
  await card(page, 'deskshell-neutral').click();
  expect((await choices(page)).selections['desktop-shell']).toEqual({ template: 'deskshell-neutral' });
  const n = await live(page);
  expect([n.frame, n.look, n.window, n.side]).toEqual(['mac', 'neutral', 'titled', 'solid']);
  // The neutral window: the identity's own window, its keys at the end of the title bar.
  expect(await app(page).locator('[data-dk-win="main"] .wn-controls').count()).toBe(1);
  expect(errors).toEqual([]);
});

test('on a Mac: tabs, a right-click menu, a second window, settings, the update, the tray window and a banner', async ({
  page
}) => {
  const errors = watchErrors(page);
  await page.setViewportSize(DESKTOP_PANEL);
  await page.goto(PAGE);
  await openDesk(page);
  await card(page, 'deskshell-compact').click();
  await key(page, 'notify', 'banner').click();
  // The menus are in the menu bar at the top of the screen, with ⌘ shortcuts and a Help menu.
  const bar = app(page).locator('.dv-menubar');
  await expect(bar.getByRole('menuitem', { name: KIT.ar.help })).toHaveCount(1);
  // Tabs: the arrow keys move between them (in Arabic, the left arrow goes forward).
  await k(page, 'dk-tab-ideas').click();
  await page.keyboard.press('ArrowLeft');
  await expect(k(page, 'dk-tab-plan')).toHaveAttribute('aria-selected', 'true');
  expect(await focused(page)).toBe('dk-tab-plan');
  // A right click on a note opens its menu there; Esc closes it and gives the focus back.
  await k(page, 'dd-note-books').click({ button: 'right' });
  await expect(k(page, 'dk-ctx')).toBeVisible();
  expect(await focused(page)).toBe('dk-ctx-0');
  await page.keyboard.press('Escape');
  await expect(k(page, 'dk-ctx')).toHaveCount(0);
  expect(await focused(page)).toBe('dd-note-books');
  // Shift+F10 opens it from the keyboard; «Open in a new window» opens a second window, in front.
  await page.keyboard.press('Shift+F10');
  await expect(k(page, 'dk-ctx')).toBeVisible();
  await page.keyboard.press('Enter');
  const second = k(page, 'dk-win-note-books');
  await expect(second).toBeVisible();
  await expect(app(page).locator('.dk-root')).toHaveAttribute('data-dk-front', 'other');
  // A click in the main window brings it to the front.
  await app(page).locator('[data-dk-win="main"] .dd-note').click();
  await expect(app(page).locator('.dk-root')).toHaveAttribute('data-dk-front', 'main');
  await expect(app(page).locator('[data-dk-win="main"]')).toHaveAttribute('data-active', 'true');
  await expect(second).toHaveAttribute('data-active', 'false');
  // The main window covers it now; ⌘` (Ctrl+`) brings the next window to the front, with the focus.
  await k(page, 'dk-tab-plan').focus();
  await page.keyboard.press('Control+Backquote');
  await expect(second).toHaveAttribute('data-active', 'true');
  await expect(app(page).locator('.dk-root')).toHaveAttribute('data-dk-front', 'other');
  // Its close key closes it.
  await k(page, 'dk-win-note-books-light-close').click();
  await expect(second).toHaveCount(0);
  // ⌘, (or Ctrl+,) opens the settings window; a setting applies at once; Esc closes it.
  await k(page, 'dk-tab-plan').focus();
  await page.keyboard.press('Control+,');
  await expect(k(page, 'dk-win-prefs')).toBeVisible();
  await k(page, 'dd-pref-count').uncheck();
  await expect(app(page).locator('.dk-status')).not.toContainText(/\d/);
  await page.keyboard.press('Escape');
  await expect(k(page, 'dk-win-prefs')).toHaveCount(0);
  // The update: offered with what is new, downloaded with its progress, then restart; the app says it was updated.
  await bar.getByRole('menuitem', { name: KIT.ar.help }).click();
  await app(page).getByRole('menuitem', { name: KIT.ar.check }).click();
  const upd = k(page, 'dk-win-update');
  await expect(upd).toContainText(KIT.ar.update.news);
  await k(page, 'dk-upd-get').click();
  await expect(upd.getByRole('progressbar')).toBeVisible();
  await expect(k(page, 'dk-upd-restart')).toBeVisible({ timeout: 5000 });
  await expect(upd.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '100');
  await k(page, 'dk-upd-restart').click();
  await expect(upd).toHaveCount(0);
  await expect(app(page).locator('.dk-banners .dk-note')).toContainText('1.1');
  // The tray window from the menu bar: Esc closes it and gives the focus back to its key.
  await k(page, 'dk-tray-key').click();
  await expect(app(page).locator('.dk-tray[role="dialog"]')).toBeVisible();
  expect(await focused(page)).toBe('dd-tray-q');
  await page.keyboard.press('Escape');
  await expect(app(page).locator('.dk-tray')).toHaveCount(0);
  expect(await focused(page)).toBe('dk-tray-key');
  // The badge on the dock's icon says its count in its name.
  await expect(app(page).locator('.dv-dock .dv-badge')).toHaveCount(1);
  // With notifications none, «Remind me» shows nothing.
  await key(page, 'notify', 'none').click();
  await k(page, 'dk-tool-remind').click();
  await expect(app(page).locator('.dk-banners')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('on Windows: the taskbar, the start menu, the calendar, a toast; the window keys at the end, mirrored in Arabic', async ({
  page
}) => {
  const errors = watchErrors(page);
  await page.setViewportSize(DESKTOP_PANEL);
  await page.goto(PAGE);
  await openDesk(page);
  await card(page, 'deskshell-windows').click();
  const root = app(page).locator('.dv-win11');
  await expect(root).toHaveCount(1);
  // No logo: the start key draws the plain four squares.
  await expect(k(page, 'wn-start')).toHaveAttribute('aria-label', /.+/);
  // The toolbar is a band of its own under the menus: it keeps its height and leaves the room to the notes.
  const band = await app(page).evaluate((host) => {
    const b = host.shadowRoot.querySelector('[data-dk-win="main"] .wn-toolbar-band');
    return b ? b.getBoundingClientRect().height : 0;
  });
  expect(band).toBeGreaterThan(20);
  expect(band).toBeLessThan(60);
  // The menus are inside the window; the first gains Settings and Exit, with Ctrl shortcuts.
  const menus = app(page).locator('[data-dk-win="main"] .wn-menubar');
  await expect(menus).toHaveCount(1);
  await menus.getByRole('menuitem').first().click();
  await expect(app(page).getByRole('menuitem', { name: new RegExp(KIT.ar.exit) })).toContainText('Alt+F4');
  await expect(app(page).getByRole('menuitem', { name: new RegExp(KIT.ar.settings) })).toContainText('Ctrl+,');
  await page.keyboard.press('Escape');
  // The keys at the end of the title bar: in Arabic (right to left) close is the leftmost thing in the bar.
  const where = () =>
    app(page).evaluate((host) => {
      const w = host.shadowRoot.querySelector('[data-dk-win="main"]');
      const bar = w.querySelector('.wn-titlebar').getBoundingClientRect();
      const close = w.querySelector('.wn-ctl--close').getBoundingClientRect();
      const min = w.querySelector('.wn-ctl--min').getBoundingClientRect();
      return {
        closeLeft: close.left - bar.left,
        closeRight: bar.right - close.right,
        minBeforeClose: min.left > close.left
      };
    });
  let at = await where();
  expect(at.closeLeft).toBeLessThan(2);
  expect(at.minBeforeClose).toBe(true);
  // The start menu and the calendar open over the taskbar; Esc gives the focus back.
  await k(page, 'wn-start').click();
  await expect(app(page).locator('.wn-start')).toBeVisible();
  await page.keyboard.press('Escape');
  expect(await focused(page)).toBe('wn-start');
  await k(page, 'wn-clock').click();
  await expect(app(page).locator('.wn-cal [aria-current="date"]')).toHaveCount(1);
  await page.keyboard.press('Escape');
  // The tray window over the notification area, and a toast over the taskbar.
  await k(page, 'dk-tray-key').click();
  await expect(app(page).locator('.dk-tray.wn-flyout')).toBeVisible();
  await page.keyboard.press('Escape');
  await k(page, 'dk-tool-remind').click();
  await expect(app(page).locator('.wn-toasts .dk-note')).toHaveCount(1);
  // «About» is a window of the app (Help menu).
  await menus.getByRole('menuitem', { name: KIT.ar.help }).click();
  await app(page)
    .getByRole('menuitem', { name: new RegExp(KIT.ar.about.replace('{app}', '')) })
    .click();
  await expect(k(page, 'dk-win-about')).toBeVisible();
  await k(page, 'dk-about-ok').click();
  await expect(k(page, 'dk-win-about')).toHaveCount(0);
  // In English the keys sit at the right end.
  await page.locator('#lang-toggle').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(app(page).locator('.dv-win11')).toHaveCount(1);
  at = await where();
  expect(at.closeRight).toBeLessThan(2);
  expect(at.minBeforeClose).toBe(false);
  await expect(menus.getByRole('menuitem', { name: KIT.en.help })).toHaveCount(1);
  expect(errors).toEqual([]);
});

test("at a phone's width the frame goes and the window fills the screen", async ({ page }) => {
  const errors = watchErrors(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(PAGE);
  await openDesk(page);
  for (const id of ['deskshell-windows', 'deskshell-mac']) {
    await card(page, id).click();
    const shown = await app(page).evaluate((host) => {
      const r = host.shadowRoot;
      const vis = (sel) => {
        const n = r.querySelector(sel);
        return !!n && getComputedStyle(n).display !== 'none';
      };
      const stage = r.querySelector('.dd-stage').getBoundingClientRect();
      const w = r.querySelector('[data-dk-win="main"]').getBoundingClientRect();
      return {
        taskbar: vis('.wn-taskbar'),
        dock: vis('.dv-dock'),
        side: vis('.dv-sidebar'),
        fills: w.width >= stage.width - 1
      };
    });
    expect(shown, id).toEqual({ taskbar: false, dock: false, side: false, fills: true });
  }
  expect(errors).toEqual([]);
});

test('a draft from after the web apps reopens unchanged; the first choice writes the desktop app shell', async ({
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
  expect('desktop-shell' in (await choices(page)).selections).toBe(false);
  await openDesk(page);
  await expect(card(page, 'deskshell-mac')).toHaveAttribute('aria-checked', 'true');
  await expect(panel(page).locator('[data-dd-older]')).toBeVisible();
  // The live desktop draws the default all the same: today's Mac.
  expect((await live(page)).frame).toBe('mac');
  await key(page, 'tabs', 'off').click();
  id = await identity(page);
  expect(
    Object.keys(id.extensions)
      .filter((k) => k !== 'modes')
      .slice(-5)
  ).toEqual(['webApp', 'desktopApp', 'sizes', 'recipes', 'rtl']);
  expect(id.extensions.desktopApp.shell.tabs).toBe('off');
  expect((await choices(page)).selections['desktop-shell']).toEqual({
    template: 'deskshell-mac',
    overrides: { tabs: 'off' }
  });
  await expect(panel(page).locator('[data-dd-older]')).toBeHidden();
  expect(errors).toEqual([]);
});
