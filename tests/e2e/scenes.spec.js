// Task 2.7 (R-028, R-034): the four scenes work in Arabic/English × light/dark, without errors or horizontal
// scrolling, follow every choice, and the mobile scene carries the "approximate" label.
'use strict';
const { test, expect, mediumRadius } = require('./stage-test.js');
const path = require('path');
const { pathToFileURL } = require('url');

const PAGE = pathToFileURL(path.join(__dirname, '../../picker/index.html')).href;
const ar = require('../../picker/i18n/ar.js');
const en = require('../../picker/i18n/en.js');
const fs = require('fs');
const KITS = [
  'devices.js',
  'app-kit.js',
  'tablet-kit.js',
  'pos-kit.js',
  'email-kit.js',
  'web.js',
  'blocks.js',
  'shop.js',
  'webapp-kit.js',
  'desktop-kit.js',
  'ext-kit.js'
];
// Every example in picker/scenes (devices.js holds the frames, web.js, blocks.js and shop.js the website kit; a file still being written
// registers nothing). A
// file may register more than one (account.js: the account screens on the web and in the iPhone).
const SCENES = fs
  .readdirSync(path.join(__dirname, '../../picker/scenes'))
  .filter((f) => f.endsWith('.js') && !KITS.includes(f))
  .flatMap((f) =>
    [
      ...fs
        .readFileSync(path.join(__dirname, `../../picker/scenes/${f}`), 'utf8')
        .matchAll(/H\.scenes(?:\.([a-z]+)|\['([a-z-]+)'\]) =/g)
    ].map((m) => m[1] || m[2])
  )
  // A screen pattern's form (pattern.js) has no key in the bar: the «Screens» panel opens it; patterns.spec.js draws
  // every form in it with the same checks.
  .filter((s) => s !== 'pattern' && s !== 'pattern-phone');

function watchErrors(page) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  return errors;
}
// How far anything in the example stands out of its box, sideways. Content that a box inside the example clips (a row
// that scrolls sideways, a pane with its own scroll) is measured where it can be seen: a card scrolled out of view in
// a carousel stands nowhere (2026-12-01, the new examples' rails and boards). Each box's visible span is worked out
// once, from its parent's.
test.beforeEach(async ({ page }) => {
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
        if (R <= L) return; // wholly hidden inside a box that clips it
        worst = Math.max(worst, box.left - L, R - box.right);
      });
      return Math.round(worst);
    };
  });
});

const rgb = (hex) => `rgb(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(', ')})`;

async function show(page, scene, lang, mode) {
  // A key of another project type's example is hidden until that type is chosen: the engine shows it directly.
  // Since the ready identities with their own layout (2026-12-04), the page keeps only the examples of the chosen type
  // (or the lead ones) through any later choice, so an example of another type is opened as a user would: its type
  // first, then its key.
  const key = page.locator(`[data-preview-scene="${scene}"]`);
  // The identity's own layout shows only for a ready identity that has one.
  if (scene === 'identity-layout') await page.locator('[data-identity="weighted-bento"]').first().click();
  if (!(await key.isVisible())) {
    const type = await page.evaluate((s) => {
      const types = [
        'website',
        'landing',
        'web-app',
        'dashboard',
        'mobile-app',
        'tablet-app',
        'pos-kiosk',
        'desktop-app',
        'browser-extension',
        'email'
      ];
      return types.find((t) => window.Hawiya.projectType.scenes(t).indexOf(s) !== -1) || null;
    }, scene);
    if (type) await page.locator('#project-type').selectOption(type);
  }
  if (await key.isVisible()) await key.click();
  else await page.evaluate((s) => window.Hawiya.preview.setScene(s), scene);
  await page.locator(`[data-preview-lang="${lang}"]`).click();
  await page.locator(`[data-preview-mode="${mode}"]`).click();
}

const state = (page) =>
  page.evaluate(() => {
    const root = document.getElementById('preview').shadowRoot;
    const wrap = root.querySelector('.scene');
    // An identity's own layout (identity-layout) draws its main key itself, with the identity's medium corners.
    const btn = root.querySelector('.hw-btn') || root.querySelector('.hla-accent');
    const doc = document.documentElement;
    return {
      scene: wrap.getAttribute('data-scene'),
      dir: wrap.getAttribute('dir'),
      mode: wrap.getAttribute('data-mode'),
      background: getComputedStyle(wrap).backgroundColor,
      buttonRadius: btn && getComputedStyle(btn).borderTopLeftRadius,
      // No horizontal scrolling: neither the page nor anything inside the scene is wider than its box.
      pageOverflow: doc.scrollWidth - doc.clientWidth,
      sceneOverflow: wrap.scrollWidth - wrap.clientWidth,
      outside: window.__outside(wrap)
    };
  });

for (const scene of SCENES) {
  for (const lang of ['ar', 'en']) {
    for (const mode of ['light', 'dark']) {
      test(`${scene}: ${lang} / ${mode} works, follows choices, no horizontal scroll`, async ({ page }) => {
        const errors = watchErrors(page);
        await page.goto(PAGE);
        // The examples load when shown (scene-loader.js); these tests draw them directly.
        await page.evaluate(() => window.Hawiya.sceneLoader.ensureAll());
        await show(page, scene, lang, mode);
        await expect(page.locator(`[data-preview-scene="${scene}"]`)).toHaveAttribute('aria-checked', 'true');
        const radius = await mediumRadius(page);
        await radius.fill('16');
        const id = await page.evaluate(() => window.Hawiya.state.identity());
        const s = await state(page);
        expect([s.scene, s.dir, s.mode]).toEqual([scene, lang === 'ar' ? 'rtl' : 'ltr', mode]);
        expect(s.background).toBe(rgb(id.tokens.color[mode].background));
        // An identity's own layout is a short drawing; some have no key at all.
        if (scene !== 'identity-layout' || s.buttonRadius !== null) expect(s.buttonRadius).toBe('16px');
        expect(s.pageOverflow).toBeLessThanOrEqual(0);
        expect(s.sceneOverflow).toBeLessThanOrEqual(0);
        expect(s.outside).toBeLessThanOrEqual(0);
        // The scene's own sample text is in the preview language
        // (the brand is the identity name: the user's own text, in any language).
        const text = (
          await page.evaluate(() => document.getElementById('preview').shadowRoot.querySelector('.scene').innerText)
        )
          .split(id.name)
          .join('');
        if (lang === 'en') expect(text).not.toMatch(/[؀-ۿ]/);
        else expect(text).toMatch(/[؀-ۿ]/);
        expect(errors).toEqual([]);
      });
    }
  }
}

test('at phone width every scene fits in both languages', async ({ page }) => {
  test.setTimeout(120000);
  await page.setViewportSize({ width: 375, height: 800 });
  const errors = watchErrors(page);
  await page.goto(PAGE);
  // The examples load when shown (scene-loader.js); these tests draw them directly.
  await page.evaluate(() => window.Hawiya.sceneLoader.ensureAll());
  for (const scene of SCENES) {
    for (const lang of ['ar', 'en']) {
      await show(page, scene, lang, 'light');
      const s = await state(page);
      expect([scene, lang, s.pageOverflow]).toEqual([scene, lang, 0]);
      expect([scene, lang, s.outside <= 0]).toEqual([scene, lang, true]);
    }
  }
  expect(errors).toEqual([]);
});

// Add-ons batch 6, part C: the phone examples follow the identity's app shell. Each one, drawn on Android and in the
// unified look (Material's blocks; the iPhone is the default, above), fits a phone in both languages and in both modes.
// The phone examples moved onto the app kit so far (part C adds the others as they move).
const ON_KIT = ['mobile', 'wallet', 'delivery', 'fitness', 'travel', 'account-mobile'];
test('at phone width the phone examples fit on Android and in the unified look, in both languages', async ({
  page
}) => {
  test.setTimeout(120000);
  await page.setViewportSize({ width: 375, height: 800 });
  const errors = watchErrors(page);
  await page.goto(PAGE);
  // The examples load when shown (scene-loader.js); these tests draw them directly.
  await page.evaluate(() => window.Hawiya.sceneLoader.ensureAll());
  for (const shell of ['shell-android', 'shell-unified']) {
    const ok = await page.evaluate(async (t) => {
      await window.Hawiya.library.load('mobile-shell');
      return window.Hawiya.state.change((c) => (c.selections['mobile-shell'] = { template: t }), ['mobile-shell']);
    }, shell);
    expect(ok).toBe(true);
    for (const scene of ON_KIT) {
      for (const lang of ['ar', 'en']) {
        for (const mode of ['light', 'dark']) {
          await show(page, scene, lang, mode);
          const drawn = await page.evaluate(() => {
            const r = document.getElementById('preview').shadowRoot;
            return [!!r.querySelector('.dv-droid'), !!r.querySelector('.md-screen'), !!r.querySelector('.un-screen')];
          });
          expect([scene, shell, drawn]).toEqual([
            scene,
            shell,
            [shell === 'shell-android', true, shell === 'shell-unified']
          ]);
          const s = await state(page);
          expect([scene, shell, lang, mode, s.pageOverflow]).toEqual([scene, shell, lang, mode, 0]);
          expect([scene, shell, lang, mode, s.outside <= 0]).toEqual([scene, shell, lang, mode, true]);
        }
      }
    }
  }
  expect(errors).toEqual([]);
});

// Add-ons batch 7, part B2: the five desktop examples follow the identity's desktop app shell. Each one, in each
// platform (the Mac, Windows, the neutral look; and the compact Mac), fits a computer and a phone in both languages and
// both modes: nothing stands out sideways.
const ON_DESK = ['desktop', 'calendar', 'music', 'files', 'photos'];
const DESK_SHELLS = [
  ['deskshell-mac', 'mac'],
  ['deskshell-windows', 'windows'],
  ['deskshell-neutral', 'neutral'],
  ['deskshell-compact', 'mac']
];
for (const [width, height] of [
  [1280, 900],
  [375, 800]
]) {
  test(`at ${width} wide the desktop examples fit in every desktop app shell, in both languages and modes`, async ({
    page
  }) => {
    test.setTimeout(180000);
    await page.setViewportSize({ width, height });
    const errors = watchErrors(page);
    await page.goto(PAGE);
    // The examples load when shown (scene-loader.js); these tests draw them directly.
    await page.evaluate(() => window.Hawiya.sceneLoader.ensureAll());
    for (const [shell, frame] of DESK_SHELLS) {
      const ok = await page.evaluate(async (t) => {
        await window.Hawiya.library.load('desktop-shell');
        return window.Hawiya.state.change((c) => (c.selections['desktop-shell'] = { template: t }), ['desktop-shell']);
      }, shell);
      expect(ok).toBe(true);
      for (const scene of ON_DESK) {
        for (const lang of ['ar', 'en']) {
          for (const mode of ['light', 'dark']) {
            await show(page, scene, lang, mode);
            const drawn = await page.evaluate(() => {
              const r = document.getElementById('preview').shadowRoot;
              const w = r.querySelector('.dk-win[data-dk-win="main"]');
              return [
                r.querySelector('.dv-win11') ? 'windows' : r.querySelector('.dv-mac') ? 'mac' : 'none',
                w ? w.getAttribute('data-look') : null
              ];
            });
            expect([scene, shell, drawn]).toEqual([
              scene,
              shell,
              [frame === 'windows' ? 'windows' : 'mac', frame === 'mac' ? 'macos' : frame]
            ]);
            const s = await state(page);
            expect([scene, shell, lang, mode, s.pageOverflow]).toEqual([scene, shell, lang, mode, 0]);
            expect([scene, shell, lang, mode, s.outside <= 0]).toEqual([scene, shell, lang, mode, true]);
          }
        }
      }
    }
    expect(errors).toEqual([]);
  });
}

// Add-ons batch 8, part B: the six browser extension examples follow the identity's extension look (ext-shell). Each
// one, in each look (standard, compact, side panel, simple), fits a computer and a phone in both languages and both
// modes, at first and with its popup open: nothing stands out sideways.
const ON_EXT = ['extension', 'passwords', 'translate', 'blocker', 'tabs', 'pricewatch'];
const EXT_SHELLS = [
  ['extshell-standard', 'chromium'],
  ['extshell-compact', 'chromium'],
  ['extshell-sidepanel', 'chromium'],
  ['extshell-simple', 'safari']
];
for (const [width, height] of [
  [1280, 900],
  [375, 800]
]) {
  test(`at ${width} wide the browser extension examples fit in every extension look, in both languages and modes`, async ({
    page
  }) => {
    test.setTimeout(240000);
    await page.setViewportSize({ width, height });
    const errors = watchErrors(page);
    await page.goto(PAGE);
    // The examples load when shown (scene-loader.js); these tests draw them directly.
    await page.evaluate(() => window.Hawiya.sceneLoader.ensureAll());
    for (const [shell, look] of EXT_SHELLS) {
      const ok = await page.evaluate(async (t) => {
        await window.Hawiya.library.load('ext-shell');
        return window.Hawiya.state.change((c) => (c.selections['ext-shell'] = { template: t }), ['ext-shell']);
      }, shell);
      expect(ok).toBe(true);
      for (const scene of ON_EXT) {
        for (const lang of ['ar', 'en']) {
          for (const mode of ['light', 'dark']) {
            await show(page, scene, lang, mode);
            await page.evaluate((s) => window.Hawiya.preview.reset(s), scene);
            const drawn = await page.evaluate(() => {
              const b = document.getElementById('preview').shadowRoot.querySelector('.xt-browser');
              return b ? b.getAttribute('data-xt-look') : null;
            });
            expect([scene, shell, drawn]).toEqual([scene, shell, look]);
            const s = await state(page);
            expect([scene, shell, lang, mode, s.pageOverflow]).toEqual([scene, shell, lang, mode, 0]);
            expect([scene, shell, lang, mode, s.outside <= 0]).toEqual([scene, shell, lang, mode, true]);
            // Its popup open (the price tracker starts before its install: no key yet).
            const key = page.locator('#preview [data-k="xt-action"]');
            if (await key.count()) {
              await key.click();
              await expect(page.locator('#preview .xt-popup')).toHaveCount(1);
              const o = await state(page);
              expect([scene, shell, lang, mode, 'popup', o.pageOverflow]).toEqual([
                scene,
                shell,
                lang,
                mode,
                'popup',
                0
              ]);
              expect([scene, shell, lang, mode, 'popup', o.outside <= 0]).toEqual([
                scene,
                shell,
                lang,
                mode,
                'popup',
                true
              ]);
            }
          }
        }
      }
    }
    expect(errors).toEqual([]);
  });
}

test('the examples in a device, and only they, carry the "approximate" label in the tool language', async ({
  page
}) => {
  await page.goto(PAGE);
  // The examples load when shown (scene-loader.js); these tests draw them directly.
  await page.evaluate(() => window.Hawiya.sceneLoader.ensureAll());
  const badge = page.locator('#approx-badge');
  await expect(badge).toBeHidden();
  await page.locator('[data-preview-scene="mobile"]').click();
  await expect(badge).toBeVisible();
  await expect(badge).toHaveText(ar['preview.approximate']);
  await page.locator('#lang-toggle').click();
  await expect(badge).toHaveText(en['preview.approximate']);
  await page.locator('[data-preview-scene="form"]').click();
  await expect(badge).toBeHidden();
  await expect(page.locator('#mobile-notice')).toHaveText(en['notice.mobile']);
});

test('dashboard numbers use the identity digits in Arabic and Latin digits in English', async ({ page }) => {
  await page.goto(PAGE);
  // The examples load when shown (scene-loader.js); these tests draw them directly.
  await page.evaluate(() => window.Hawiya.sceneLoader.ensureAll());
  await show(page, 'dashboard', 'ar', 'light');
  const kpi = () =>
    page.evaluate(() => document.getElementById('preview').shadowRoot.querySelector('.hw-kpi-value').textContent);
  expect(await kpi()).toBe('48,250');
  await page.evaluate(() =>
    window.Hawiya.state.change((c) => {
      c.selections.locale.overrides = { numerals: 'arab' }; // Eastern Arabic digits (the locale element)
    })
  );
  expect(await kpi()).toBe('٤٨٬٢٥٠');
  await page.locator('[data-preview-lang="en"]').click();
  expect(await kpi()).toBe('48,250');
});

// Task 5.5 (R-028, R-065, B-076, B-084): at phone width every scene fits for every ready identity, the new ones of
// CHG-3 too (drawn from a copy of the page that publishes the drafts they wait for), in both languages. Their
// spacing, corners, fonts and buttons are what overflowed before (the default identity alone never did).
// Since the examples were made complete and working (2026-11-30) there are eight of them: each identity is drawn
// straight into the preview's window through the preview engine, the way a click on its card does, which keeps the
// test quick. Nothing may stand out of the scene's box, and nothing may make the scene or the page scroll sideways.
// The dashboards draw with the identity's charts (add-ons batch 4): every chart style and every number cards
// template, in both languages, still fits a phone, and the wrapper carries the style's drawing parts.
test('at phone width the six dashboards fit with every chart style and number cards template', async ({ page }) => {
  test.setTimeout(120000);
  await page.setViewportSize({ width: 375, height: 800 });
  await page.route('https://fonts.googleapis.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'text/css', body: '' })
  );
  const errors = watchErrors(page);
  await page.goto(PAGE);
  // The examples load when shown (scene-loader.js); these tests draw them directly.
  await page.evaluate(() => window.Hawiya.sceneLoader.ensureAll());
  const result = await page.evaluate(() => {
    const H = window.Hawiya;
    const root = document.getElementById('preview').shadowRoot;
    const doc = document.documentElement;
    const lib = H.library.view();
    const styles = lib.templates.charts.map((t) => t.id);
    const cards = lib.templates.kpi.map((t) => t.id);
    const base = H.state.choices();
    const bad = [];
    const parts = [];
    let drawn = 0;
    cards.forEach((card, i) => {
      const selections = JSON.parse(JSON.stringify(base.selections));
      selections.kpi = { template: card };
      selections.charts = { template: styles[i % styles.length] };
      const identity = H.resolve.resolve({ name: 'x', selections }, lib);
      for (const scene of ['dashboard', 'analytics', 'finance', 'sales', 'servers', 'operations']) {
        for (const lang of ['ar', 'en']) {
          const nodes = H.preview.sceneNodes(identity, lang, 'light', scene);
          root.textContent = '';
          root.appendChild(nodes[0]);
          root.appendChild(nodes[1]);
          const wrap = nodes[1];
          const outside = window.__outside(wrap);
          const sideways = Math.max(wrap.scrollWidth - wrap.clientWidth, doc.scrollWidth - doc.clientWidth);
          if (outside > 0.5 || sideways > 1)
            bad.push([card, styles[i % styles.length], scene, lang, outside, sideways]);
          if (scene === 'operations' && lang === 'ar')
            parts.push([
              styles[i % styles.length],
              wrap.getAttribute('data-chart-bars'),
              wrap.querySelectorAll('.hw-kpi').length
            ]);
          drawn++;
        }
      }
    });
    return { bad, drawn, parts, styles: styles.length, cards: cards.length };
  });
  expect(result.cards).toBe(8);
  expect(result.drawn).toBe(8 * 6 * 2);
  expect(result.bad).toEqual([]);
  for (const [style, bars, kpis] of result.parts) {
    expect(['rounded', 'square']).toContain(bars);
    expect(kpis, style).toBe(4);
  }
  expect(errors).toEqual([]);
});

// Since every project type has five examples or more (2026-11-30), the examples are checked a few at a time.
const GROUPS = [];
for (let i = 0; i < SCENES.length; i += 4) GROUPS.push(SCENES.slice(i, i + 4));
for (const group of GROUPS)
  test(`at phone width every scene fits for every ready identity, in both languages: ${group.join(', ')}`, async ({
    page
  }) => {
    test.setTimeout(180000);
    const { fullPickerPage } = require('../helpers/full-library.js');
    await page.setViewportSize({ width: 375, height: 800 });
    await page.route('https://fonts.googleapis.com/**', (route) =>
      route.fulfill({ status: 200, contentType: 'text/css', body: '' })
    );
    const errors = watchErrors(page);
    await page.goto(fullPickerPage());
    // The examples load when shown (scene-loader.js); these tests draw them directly.
    await page.evaluate(() => window.Hawiya.sceneLoader.ensureAll());
    const result = await page.evaluate((scenes) => {
      const H = window.Hawiya;
      const root = document.getElementById('preview').shadowRoot;
      const doc = document.documentElement;
      const bad = [];
      let drawn = 0;
      for (const ready of H.data.identities) {
        const selections = {};
        for (const e of Object.keys(ready.templates)) selections[e] = { template: ready.templates[e] };
        const identity = H.resolve.resolve({ name: ready.name.ar, selections }, H.library.view());
        for (const scene of scenes) {
          for (const lang of ['ar', 'en']) {
            const nodes = H.preview.sceneNodes(identity, lang, 'light', scene);
            root.textContent = '';
            root.appendChild(nodes[0]);
            root.appendChild(nodes[1]);
            const wrap = nodes[1];
            const outside = window.__outside(wrap);
            const sideways = Math.max(wrap.scrollWidth - wrap.clientWidth, doc.scrollWidth - doc.clientWidth);
            if (outside > 0.5 || sideways > 1) bad.push([ready.id, scene, lang, Math.round(outside), sideways]);
            drawn++;
          }
        }
      }
      return { bad, drawn, ids: H.data.identities.length };
    }, group);
    expect(result.ids).toBeGreaterThanOrEqual(14);
    expect(result.bad).toEqual([]);
    expect(result.drawn).toBe(result.ids * group.length * 2);
    expect(errors).toEqual([]);
  });
