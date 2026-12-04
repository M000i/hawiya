// Form fields and alerts (add-ons batch 1): every template's recipe draws a text field, a list, a checkbox, a radio
// button and a switch (or four status messages and a toast) that work and show their states; the galleries picture
// each template; choosing one changes the form example's fields (or the toasts of the form and app examples); the
// defaults look as the examples did before; every form fields template fits a phone in both languages; a draft saved
// before the elements existed still opens, with the defaults filled in automatically.
'use strict';
const { test, expect } = require('./stage-test.js');
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const ROOT = path.join(__dirname, '../..');
const PAGE = pathToFileURL(path.join(ROOT, 'picker/index.html')).href;
const ar = require('../../picker/i18n/ar.js');
const build = require('../../tools/build.js');
const resolve = require('../../picker/js/core/resolve.js');
const generate = require('../../picker/js/core/generate.js');

const DATA = build.select(build.load(path.join(ROOT, 'library'))).data;
const INPUTS = DATA.templates.inputs;
const ALERTS = DATA.templates.alerts;
const KINDS = ['success', 'warning', 'danger', 'info'];
const BEFORE = JSON.parse(fs.readFileSync(path.join(ROOT, 'tests/fixtures/storage/before-inputs.json'), 'utf8'));
const ready = DATA.identities.find((i) => i.id === 'calm-corporate');
const selections = {};
for (const e of resolve.ELEMENTS) selections[e] = { template: ready.templates[e] };
const vars = generate.valueFiles(resolve.resolve({ name: 'test', selections }, DATA))['tokens.css'];

function watchErrors(page) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error' && !/fonts\.googleapis|ERR_|net::|Failed to load resource/.test(m.text()))
      errors.push(m.text());
  });
  return errors;
}
async function open(page) {
  await page.route('https://fonts.googleapis.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'text/css', body: '' })
  );
  await page.goto(PAGE);
}
const identity = (page) => page.evaluate(() => window.Hawiya.state.identity());
const choices = (page) => page.evaluate(() => window.Hawiya.state.choices());
const panel = (page, e) => page.locator(`#g-panel-${e}`);
const card = (page, e, id) => panel(page, e).locator(`[data-template="${id}"]`);
const k = (page, key) => page.locator(`#preview [data-k="${key}"]`);
async function openGallery(page, e, count) {
  await page.locator(`[data-element="${e}"] > .g-toggle`).click();
  await expect(panel(page, e).locator('[data-template]')).toHaveCount(count);
}
// A template's sample page: the recipe's own HTML (placeholders filled) in the identity's variables.
const sample = (t, dir, values) =>
  `<!doctype html><html lang="${dir === 'rtl' ? 'ar' : 'en'}" dir="${dir}"><head><style>${vars}\n${t.recipe.css}\n` +
  '/* the states themselves, not their animation */ *,*::before{transition-duration:0s!important}</style></head>' +
  `<body style="padding:24px;font:16px system-ui;background:var(--color-background)">${t.recipe.html.replace(
    /\{([a-zA-Z]+)\}/g,
    (all, key) => values[key] || key
  )}</body></html>`;

test('every form fields template draws a field, a list, a checkbox, a radio button and a switch that work', async ({
  page
}) => {
  test.setTimeout(120000);
  expect(INPUTS.length).toBeGreaterThanOrEqual(8);
  const errors = watchErrors(page);
  for (const t of INPUTS) {
    for (const dir of ['rtl', 'ltr']) {
      await page.setContent(sample(t, dir, { value: 'Sara' }));
      // The label wraps its control: a click on its text ticks it.
      for (const kind of ['check', 'radio', 'switch']) {
        const control = page.locator(`.hw-${kind} > input`);
        await control.evaluate((n) => (n.checked = false));
        const off = await control.evaluate((n) => {
          const s = getComputedStyle(n);
          const b = getComputedStyle(n, '::before');
          return [s.backgroundColor, s.borderTopColor, s.borderTopWidth, b.opacity, b.insetInlineStart];
        });
        await page.locator(`.hw-${kind} > span`).click();
        await expect(control).toBeChecked();
        const on = await control.evaluate((n) => {
          const s = getComputedStyle(n);
          const b = getComputedStyle(n, '::before');
          return [s.backgroundColor, s.borderTopColor, s.borderTopWidth, b.opacity, b.insetInlineStart];
        });
        expect([t.id, dir, kind, on]).not.toEqual([t.id, dir, kind, off]);
      }
      // The switch's knob slides to the end of the line, in either direction, and stays inside its track.
      const knob = await page.locator('.hw-switch > input').evaluate((n) => {
        const r = n.getBoundingClientRect();
        const b = getComputedStyle(n, '::before');
        return { w: r.width, size: parseFloat(b.width), start: parseFloat(b.insetInlineStart) };
      });
      expect([t.id, knob.size < knob.w]).toEqual([t.id, true]);
      // Keyboard focus on the text field shows (an outline, or a border or shadow of its own).
      const field = page.locator('.hw-input');
      const rest = await field.evaluate((n) => {
        const s = getComputedStyle(n);
        return [s.outlineStyle, s.boxShadow, s.borderBottomColor];
      });
      await field.focus();
      const focused = await field.evaluate((n) => {
        const s = getComputedStyle(n);
        return [s.outlineStyle, s.boxShadow, s.borderBottomColor];
      });
      expect([t.id, focused]).not.toEqual([t.id, rest]);
      expect([t.id, focused[0] !== 'none' || focused[1] !== 'none']).toEqual([t.id, true]);
      await page.locator('.hw-switch > input').focus();
      await page.keyboard.press('Space');
      await expect(page.locator('.hw-switch > input')).not.toBeChecked();
    }
  }
  expect(errors).toEqual([]);
});

test('every alerts template tells the four statuses apart and draws a toast', async ({ page }) => {
  test.setTimeout(60000);
  expect(ALERTS.length).toBeGreaterThanOrEqual(8);
  for (const t of ALERTS) {
    await page.setContent(sample(t, 'rtl', {}));
    const looks = await page.evaluate((kinds) => {
      const css = (n) => {
        const s = getComputedStyle(n);
        const icon = getComputedStyle(n.querySelector('.hw-alert-icon'));
        return [s.borderTopColor, s.borderRightColor, s.borderBottomColor, s.borderLeftColor, icon.color].join(' ');
      };
      return kinds.map((k) => css(document.querySelector('.hw-alert--' + k)));
    }, KINDS);
    expect([t.id, new Set(looks).size]).toEqual([t.id, 4]);
    const toast = page.locator('.hw-toast');
    await expect(toast).toBeVisible();
    expect(await toast.evaluate((n) => getComputedStyle(n).backgroundColor)).not.toBe('');
  }
});

test('the galleries picture every template; choosing one changes the form fields and the toasts', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  await expect(page.locator('[data-element="inputs"] .g-toggle-label')).toHaveText(ar['element.inputs']);
  await expect(page.locator('[data-element="alerts"] .g-toggle-label')).toHaveText(ar['element.alerts']);
  await openGallery(page, 'inputs', INPUTS.length);
  for (const t of INPUTS) {
    await expect(card(page, 'inputs', t.id).locator('.g-card-name')).toHaveText(t.name.ar);
    const drawn = await card(page, 'inputs', t.id)
      .locator('[data-recipe]')
      .evaluate((h) =>
        ['.hw-input', '.hw-select', '.hw-check', '.hw-radio', '.hw-switch'].map((s) => !!h.shadowRoot.querySelector(s))
      );
    expect([t.id, drawn]).toEqual([t.id, [true, true, true, true, true]]);
  }
  await expect(card(page, 'inputs', 'input-outline')).toHaveAttribute('aria-checked', 'true');
  // The form example's fields follow the chosen template.
  await page.locator('[data-preview-scene="form"]').click();
  const radius = () => k(page, 'f-name').evaluate((n) => getComputedStyle(n).borderTopLeftRadius);
  expect(await radius()).toBe(`${(await identity(page)).tokens.radius.md}px`);
  await card(page, 'inputs', 'input-pill').click();
  expect((await choices(page)).selections.inputs).toEqual({ template: 'input-pill' });
  expect((await identity(page)).extensions.components.input).toBe('input-pill');
  await expect.poll(radius).toBe('9999px');

  await openGallery(page, 'alerts', ALERTS.length);
  for (const t of ALERTS) {
    const host = card(page, 'alerts', t.id).locator('[data-recipe]');
    // Each message carries the identity's own icon.
    expect(await host.evaluate((h) => h.shadowRoot.querySelectorAll('.hw-alert-icon .hw-icon svg').length)).toBe(4);
    expect(await host.evaluate((h) => h.shadowRoot.querySelectorAll('.hw-toast-icon .hw-icon svg').length)).toBe(1);
  }
  await expect(card(page, 'alerts', 'alert-edge')).toHaveAttribute('aria-checked', 'true');
  await k(page, 'draft').click();
  const toast = page.locator('#preview .sc-layer .sc-toast');
  await expect(toast).toHaveClass(/hw-toast/);
  const fill = () => toast.evaluate((n) => getComputedStyle(n).backgroundColor);
  const dark = await fill();
  await card(page, 'alerts', 'alert-pill').click();
  expect((await identity(page)).extensions.components.alert).toBe('alert-pill');
  await k(page, 'draft').click();
  await expect.poll(fill).not.toBe(dark);
  expect(errors).toEqual([]);
});

test('the defaults look as the form and app examples did before', async ({ page }) => {
  await open(page);
  await page.locator('[data-preview-scene="form"]').click();
  await page.locator('[data-preview-mode="light"]').click();
  const id = await identity(page);
  expect(id.selections.inputs).toEqual({ template: 'input-outline' });
  const light = id.tokens.color.light;
  const look = await k(page, 'f-name').evaluate((n) => {
    const s = getComputedStyle(n);
    return [
      s.borderTopWidth,
      s.borderTopStyle,
      s.borderTopLeftRadius,
      s.paddingTop,
      s.paddingInlineStart,
      s.backgroundColor
    ];
  });
  const hex = (rgb) =>
    '#' +
    rgb
      .match(/\d+/g)
      .slice(0, 3)
      .map((x) => Number(x).toString(16).padStart(2, '0'))
      .join('');
  expect(look.slice(0, 5)).toEqual(['1px', 'solid', `${id.tokens.radius.md}px`, '8px', '12px']);
  expect(hex(look[5])).toBe(light.background);
  // The toast: the page's color on the main text color, as before.
  await k(page, 'draft').click();
  const toast = page.locator('#preview .sc-layer .sc-toast');
  const colors = await toast.evaluate((n) => [getComputedStyle(n).color, getComputedStyle(n).backgroundColor]);
  expect(colors.map(hex)).toEqual([light.background, light.onSurface]);
});

test('every form fields template fits a phone in both languages', async ({ page }) => {
  test.setTimeout(120000);
  await page.setViewportSize({ width: 375, height: 800 });
  await open(page);
  await page.locator('[data-preview-scene="form"]').click();
  for (const lang of ['ar', 'en']) {
    await page.locator(`[data-preview-lang="${lang}"]`).click();
    for (const t of INPUTS) {
      await page.evaluate(
        (id) => window.Hawiya.state.change((c) => (c.selections.inputs = { template: id }), ['inputs']),
        t.id
      );
      const outside = await page.evaluate(() => {
        const wrap = document.getElementById('preview').shadowRoot.querySelector('.scene');
        const box = wrap.getBoundingClientRect();
        let worst = 0;
        wrap.querySelectorAll('.sc-card *').forEach((n) => {
          const r = n.getBoundingClientRect();
          if (r.width === 0) return;
          worst = Math.max(worst, box.left - r.left, r.right - box.right);
        });
        return Math.round(worst);
      });
      expect([lang, t.id, outside]).toEqual([lang, t.id, 0]);
    }
  }
});

test('a ready identity brings its own form fields and alerts', async ({ page }) => {
  await open(page);
  await page.locator('[data-identity="brutalist"]').click();
  const r = DATA.identities.find((i) => i.id === 'brutalist');
  const c = await choices(page);
  expect([c.selections.inputs, c.selections.alerts]).toEqual([
    { template: r.templates.inputs },
    { template: r.templates.alerts }
  ]);
  expect(r.templates.inputs).toBe('input-bold');
});

test('a draft and saved identities from before the two elements still open, with the defaults', async ({ page }) => {
  const errors = watchErrors(page);
  await page.addInitScript((entries) => {
    if (localStorage.getItem('test.seeded')) return;
    localStorage.setItem('test.seeded', '1');
    for (const [key, v] of Object.entries(entries)) localStorage.setItem(key, v);
  }, BEFORE);
  await open(page);
  const old = JSON.parse(BEFORE['hawiya.draft']).identity;
  await expect(page.locator('#identity-name')).toHaveValue(old.name);
  const c = await choices(page);
  expect([c.selections.inputs, c.selections.alerts]).toEqual([
    { template: 'input-outline' },
    { template: 'alert-edge' }
  ]);
  const id = await identity(page);
  expect(id.tokens).toEqual(old.tokens);
  expect(id.selections.motion).toEqual(old.selections.motion);
  expect(id.autoFilled).toEqual([
    ...old.autoFilled,
    'inputs',
    'alerts',
    'locale',
    'account',
    'chart-colors',
    'charts',
    'kpi',
    'header',
    'footer',
    'site-extras',
    'hero',
    'sections',
    'commerce',
    'mobile-shell',
    'app-icon',
    'app-flows',
    'web-shell',
    'data-table',
    'desktop-shell',
    'ext-shell',
    'ext-pages'
  ]);
  await expect(page.locator('[data-element="inputs"] [data-auto-filled]')).toHaveCount(1);
  expect(await page.evaluate(() => window.Hawiya.state.chosen())).not.toContain('alerts');
  expect(errors).toEqual([]);
});
