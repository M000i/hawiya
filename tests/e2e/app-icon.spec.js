// The app icon and splash (add-ons batch 6, «أيقونة التطبيق والبداية»): five presets, each card drawing the icon as an
// iPhone icon (squircle) and as an Android adaptive icon (circle); a row per part (style, splash, notification, the
// glyph from the identity's icon set), each an adjustment of the template; the sample shows the icon at several
// sizes, the home screen with the icon and a widget, the splash and a notification on the lock screen, in the
// identity's platform; a draft from before the element reopens unchanged and gains nothing until it is chosen.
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
const ICONS = DATA.templates['app-icon'];
const BEFORE = JSON.parse(fs.readFileSync(path.join(ROOT, 'tests/fixtures/storage/before-app.json'), 'utf8'));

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
const panel = (page) => page.locator('#g-panel-app-icon');
const card = (page, id) => panel(page).locator(`[data-template="${id}"]`);
const key = (page, part, value) => panel(page).locator(`[data-icon-${part}="${value}"]`);

async function openIcon(page) {
  await page.locator('[data-element="app-icon"] > .g-toggle').click();
  await expect(panel(page).locator('[data-template]')).toHaveCount(ICONS.length);
}

// What the sample draws now.
function sample(page) {
  return panel(page)
    .locator('[data-icon-sample]')
    .evaluate((host) => {
      const r = host.shadowRoot;
      const icon = (n) => [n.getAttribute('data-style'), n.getAttribute('data-shape')];
      const home = r.querySelector('[data-app-home]');
      const splash = r.querySelector('[data-app-splash] .app-splash');
      const lock = r.querySelector('[data-app-lock]');
      const note = lock.querySelector('.app-note');
      return {
        sizes: [...r.querySelectorAll('[data-app-sizes] .app-icon')].map((n) =>
          icon(n).concat(
            n.getBoundingClientRect().width > 0 ? Math.round(parseFloat(n.style.getPropertyValue('--ai-size'))) : 0
          )
        ),
        captions: [...r.querySelectorAll('[data-app-sizes] figcaption')].map((n) => n.textContent),
        frames: [...r.querySelectorAll('.dv-phone')].map((n) => n.className),
        homeIcon: icon(home.querySelector('.app-home-app--mine .app-icon')),
        homeName: home.querySelector('.app-home-app--mine .app-home-name').textContent,
        widget: !!home.querySelector('.app-widget'),
        apps: home.querySelectorAll('.app-home-app').length,
        splash: splash.getAttribute('data-splash'),
        shapes: splash.querySelectorAll('.app-splash-shape').length,
        note: note.getAttribute('data-note'),
        pic: !!note.querySelector('.app-note-pic'),
        actions: [...note.querySelectorAll('.app-note-action')].map((b) => b.textContent),
        letter: (r.querySelector('[data-app-sizes] .app-icon-letter') || {}).textContent || null,
        glyph: (r.querySelector('[data-app-sizes] .app-icon .hw-icon') || { getAttribute: () => null }).getAttribute(
          'data-meaning'
        )
      };
    });
}

test('the gallery: five presets, each card drawing the icon as an iPhone icon and an Android adaptive icon', async ({
  page
}) => {
  const errors = watchErrors(page);
  await page.goto(PAGE);
  await expect(page.locator('[data-element="app-icon"] .g-toggle-label')).toHaveText(ar['element.appIcon']);
  await openIcon(page);
  expect(ICONS.map((t) => t.id)).toEqual(['icon-gradient', 'icon-flat', 'icon-glyph', 'icon-letter', 'icon-outline']);
  for (const t of ICONS) {
    const drawn = await card(page, t.id)
      .locator('[data-app-template]')
      .evaluate((host) =>
        [...host.shadowRoot.querySelectorAll('.app-icon')].map((n) => [
          n.getAttribute('data-style'),
          n.getAttribute('data-shape')
        ])
      );
    const style = t.tokens.appIcon.icon.$value;
    expect(drawn, t.id).toEqual([
      [style, 'squircle'],
      [style, 'circle']
    ]);
  }
  await expect(card(page, 'icon-gradient')).toHaveAttribute('aria-checked', 'true');
  expect((await identity(page)).extensions.app.icon).toEqual({
    icon: 'gradient',
    splash: 'logo',
    notification: 'standard',
    glyph: 'check'
  });
  expect(errors).toEqual([]);
});

test('the rows: each part an adjustment; the sizes, the home screen, the splash and the lock screen follow', async ({
  page
}) => {
  const errors = watchErrors(page);
  await page.goto(PAGE);
  await openIcon(page);
  for (const p of ['icon', 'splash', 'notification', 'glyph'])
    await expect(panel(page).locator(`[data-app-part="${p}"]`)).toBeVisible();
  let s = await sample(page);
  // iOS's sizes (the App Store's 1024 shown smaller), then Android's adaptive icon and the launcher's.
  expect(s.sizes).toEqual([
    ['gradient', 'squircle', 120],
    ['gradient', 'squircle', 60],
    ['gradient', 'squircle', 40],
    ['gradient', 'squircle', 29],
    ['gradient', 'circle', 108],
    ['gradient', 'circle', 48]
  ]);
  expect(s.captions).toEqual([
    ar['gallery.appIcon.size.store'],
    ar['gallery.appIcon.size.home'],
    ar['gallery.appIcon.size.spotlight'],
    ar['gallery.appIcon.size.settings'],
    ar['gallery.appIcon.size.adaptive'],
    ar['gallery.appIcon.size.launcher']
  ]);
  expect(s).toMatchObject({
    frames: ['dv-phone', 'dv-phone', 'dv-phone'],
    homeIcon: ['gradient', 'squircle'],
    widget: true,
    apps: 8,
    splash: 'logo',
    shapes: 0,
    note: 'standard',
    pic: false,
    actions: [],
    glyph: 'check'
  });
  expect(s.homeName).toBe((await identity(page)).name);

  await key(page, 'icon', 'letter').click();
  await key(page, 'splash', 'shapes').click();
  await key(page, 'notification', 'rich').click();
  expect((await choices(page)).selections['app-icon']).toEqual({
    template: 'icon-gradient',
    overrides: { icon: 'letter', splash: 'shapes', notification: 'rich' }
  });
  s = await sample(page);
  expect(s.sizes[0].slice(0, 2)).toEqual(['letter', 'squircle']);
  expect(s.letter).toMatch(/^\S$/);
  expect(s).toMatchObject({ splash: 'shapes', shapes: 3, note: 'rich', pic: true });
  expect(s.actions).toEqual([ar['gallery.appIcon.demo.noteOpen'], ar['gallery.appIcon.demo.noteLater']]);
  // The glyph comes from the identity's icon set.
  await key(page, 'icon', 'gradient').click();
  await key(page, 'glyph', 'bell').click();
  expect((await sample(page)).glyph).toBe('bell');
  // Back to the template's own value: the adjustment is dropped.
  await key(page, 'glyph', 'check').click();
  expect((await choices(page)).selections['app-icon'].overrides).toEqual({ splash: 'shapes', notification: 'rich' });
  // On Android (the app shell's platform): adaptive circles and the Android phone.
  await page.evaluate(() =>
    window.Hawiya.state.change(
      (c) => {
        c.selections['mobile-shell'] = { template: 'shell-android' };
      },
      ['mobile-shell']
    )
  );
  s = await sample(page);
  expect(s.frames).toEqual(['dv-phone dv-droid', 'dv-phone dv-droid', 'dv-phone dv-droid']);
  expect(s.homeIcon).toEqual(['gradient', 'circle']);
  // A card sets every part, its adjustments cleared.
  await card(page, 'icon-outline').click();
  expect((await choices(page)).selections['app-icon']).toEqual({ template: 'icon-outline' });
  await expect(key(page, 'glyph', 'clock')).toHaveAttribute('aria-checked', 'true');
  expect(errors).toEqual([]);
});

test('in English: the size names and the notification read in English', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto(PAGE);
  await page.locator('#lang-toggle').click();
  await openIcon(page);
  await key(page, 'notification', 'rich').click();
  const s = await sample(page);
  expect(s.captions[0]).toBe('App Store (1024)');
  expect(s.actions).toEqual([en['gallery.appIcon.demo.noteOpen'], en['gallery.appIcon.demo.noteLater']]);
  expect(errors).toEqual([]);
});

test('a draft from after the store and payment reopens unchanged; the first choice writes the app icon', async ({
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
  expect('app-icon' in (await choices(page)).selections).toBe(false);
  await openIcon(page);
  await expect(card(page, 'icon-gradient')).toHaveAttribute('aria-checked', 'true');
  await expect(panel(page).locator('[data-app-older]')).toBeVisible();
  await key(page, 'splash', 'brand-fill').click();
  id = await identity(page);
  expect(Object.keys(id.extensions.app)).toEqual(['icon']);
  expect(id.extensions.app.icon.splash).toBe('brand-fill');
  expect('mobile-shell' in (await choices(page)).selections).toBe(false);
  await expect(panel(page).locator('[data-app-older]')).toBeHidden();
  expect(errors).toEqual([]);
});
