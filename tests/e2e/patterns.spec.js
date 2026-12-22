// Screen patterns in the «Screens» panel (catalog plan, phase 3, batch 1; the owner's pick «the strip»): under a
// screen whose layout is a pattern, its forms as live thumbnails in the identity; picking one draws it big in the
// preview and writes it in the identity and the files. The switch opens every pattern by group, with a search.
'use strict';
const { test, expect } = require('./stage-test.js');
const path = require('path');
const { pathToFileURL } = require('url');

const ROOT = path.join(__dirname, '../..');
const PAGE = pathToFileURL(path.join(ROOT, 'picker/index.html')).href;
const ar = require('../../picker/i18n/ar.js');
const pt = require('../../picker/js/core/patterns.js');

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
async function open(page) {
  await page.route('https://fonts.googleapis.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'text/css', body: '' })
  );
  await page.goto(PAGE);
  await page.evaluate(() => new Promise((done) => window.Hawiya.state.whenReady(done)));
}
async function withDomain(page, type, domain) {
  await page.locator('#project-type').selectOption(type);
  await page.locator('#step-screens').click();
  await page.locator('#screens-domain').selectOption(domain);
  await expect(page.locator('#screens-status')).toHaveText(ar['screens.added']);
}
const strip = (page, screen) => page.locator(`[data-screen="${screen}"] .screen-strip`);
const forms = (page) => page.evaluate(() => window.Hawiya.state.identity().extensions.blueprint.forms || null);
const drawn = (page) =>
  page.evaluate(() => {
    const n = document.getElementById('preview').shadowRoot.querySelector('[data-pattern]');
    return n ? n.getAttribute('data-pattern') : null;
  });

test('a phone app: each pattern screen shows its forms; a pick draws it and reaches the identity and the files', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await withDomain(page, 'mobile-app', 'delivery');
  // Home, the restaurant, the dish and the cart take a pattern: a strip each, the first form chosen.
  for (const [screen, pid] of [
    ['home', 'appHome'],
    ['restaurant', 'list'],
    ['dish', 'details'],
    ['cart', 'checkout']
  ]) {
    const cards = strip(page, screen).locator('[data-screen-form]');
    await expect(cards).toHaveCount(pt.get(pid).forms.length);
    await expect(cards.first()).toHaveAttribute('aria-checked', 'true');
    // Each thumbnail is the form itself, drawn in a shadow root at a phone's width.
    const root = await cards
      .first()
      .locator('.screen-thumb-pic')
      .evaluate((n) => {
        const s = n.shadowRoot.querySelector('.pt-stage');
        return {
          phone: s.classList.contains('pt-thumb-phone'),
          kids: s.children.length,
          w: n.getBoundingClientRect().width
        };
      });
    expect(root.phone).toBe(true);
    expect(root.kids).toBe(1);
    expect(Math.round(root.w)).toBe(64);
  }
  expect(await forms(page)).toBe(null);
  // Picking «Offers in a strip» for the home: the identity, the preview in the iPhone, the line under the strip.
  await strip(page, 'home').locator('[data-screen-form="offers"]').click();
  await expect(strip(page, 'home').locator('[data-screen-form="offers"]')).toHaveAttribute('aria-checked', 'true');
  expect(await forms(page)).toEqual({ home: 'offers' });
  await expect.poll(() => page.evaluate(() => window.Hawiya.preview.scene())).toBe('pattern-phone');
  await expect.poll(() => drawn(page)).toBe('appHome.offers');
  await expect(page.locator('[data-screen-fit="home"]')).toContainText(pt.form('appHome', 'offers').name.ar);
  // The arrows move the choice within the strip (one radiogroup, one Tab stop).
  await strip(page, 'restaurant').locator('[aria-checked="true"]').focus();
  await page.keyboard.press('ArrowLeft');
  expect(await forms(page)).toEqual({ home: 'offers', restaurant: 'rows' });
  // The files: the layout in words under the screen, and the form in code.
  const md = await page.evaluate(async () => {
    await window.Hawiya.load.group('pack'); // the pack's tools load when needed (loader.js)
    return window.Hawiya.bundle.build(window.Hawiya.state.identity()).files['DESIGN.md'] || '';
  });
  expect(md).toContain('`appHome.offers`');
  expect(md).toContain('### Reference layouts');
  expect(md).toContain('<main class="pt-rows">');
  // It stays after a reload.
  await page.reload();
  await page.evaluate(() => new Promise((done) => window.Hawiya.state.whenReady(done)));
  expect(await forms(page)).toEqual({ home: 'offers', restaurant: 'rows' });
  await page.locator('#step-screens').click();
  await expect(strip(page, 'home').locator('[data-screen-form="offers"]')).toHaveAttribute('aria-checked', 'true');
  expect(errors).toEqual([]);
});

test('a website: wide thumbnails; a bound screen’s form is the identity part, a free one draws as a page', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await withDomain(page, 'website', 'store');
  const pay = strip(page, 'checkout').locator('[data-screen-form]');
  await expect(pay).toHaveCount(2);
  expect(
    await pay
      .first()
      .locator('.screen-thumb-pic')
      .evaluate((n) => n.classList.contains('is-web'))
  ).toBe(true);
  await strip(page, 'checkout').locator('[data-screen-form="steps"]').click();
  expect(await page.evaluate(() => window.Hawiya.state.identity().extensions.site.commerce.checkout)).toBe('steps');
  expect(await forms(page)).toBe(null);
  await expect(strip(page, 'signin').locator('[data-screen-form]')).toHaveCount(5);
  // The cart and the invoice (batch 2) are store parts too: a pick sets the part.
  await strip(page, 'cart').locator('[data-screen-form="page"]').click();
  expect(await page.evaluate(() => window.Hawiya.state.identity().extensions.site.commerce.cart)).toBe('page');
  await expect(strip(page, 'confirmation').locator('[data-screen-form]')).toHaveCount(2);
  await strip(page, 'confirmation').locator('[data-screen-form="vat"]').click();
  expect(await page.evaluate(() => window.Hawiya.state.identity().extensions.site.commerce.invoice)).toBe('vat');
  expect(await forms(page)).toBe(null);
  // A free screen (the product page) draws as a page.
  await strip(page, 'product').locator('[data-screen-form="tabs"]').click();
  expect(await forms(page)).toEqual({ product: 'tabs' });
  await expect.poll(() => page.evaluate(() => window.Hawiya.preview.scene())).toBe('pattern');
  await expect.poll(() => drawn(page)).toBe('details.tabs');
  expect(errors).toEqual([]);
});

test('the thumbnails and the big drawing follow the corners of the keys and fields the user picks', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await withDomain(page, 'website', 'store');
  await expect(strip(page, 'home').locator('[data-screen-form="shop"]')).toHaveCount(1);
  await strip(page, 'product').locator('[data-screen-form="tabs"]').click();
  await expect.poll(() => drawn(page)).toBe('details.tabs');
  // The home page's thumbnail (a key and a field), and the product page drawn big (a key).
  const corners = () =>
    page.evaluate(() => {
      const thumb = document.querySelector('[data-screen="home"] [data-screen-form="shop"] .screen-thumb-pic');
      return [
        [thumb.shadowRoot, '.pt-shshop-primary'],
        [thumb.shadowRoot, '.pt-shshop-search input'],
        [document.getElementById('preview').shadowRoot, '.pt-tabs-add']
      ].map(([root, s]) => {
        const n = root.querySelector(s);
        return n ? getComputedStyle(n).borderRadius : null;
      });
    });
  // Only the parts change: the identity's tokens are the same in all three.
  for (const [button, input, key, field] of [
    ['button-square-solid', 'input-underline', '0', 'none'],
    ['button-pill-solid', 'input-pill', 'full', 'full'],
    ['button-solid', 'input-outline', 'md', 'md']
  ]) {
    const radius = await page.evaluate(
      async ([b, i]) => {
        const H = window.Hawiya;
        const next = H.state.choices().selections;
        next.buttons = { template: b };
        next.inputs = { template: i };
        await H.library.ensure(next);
        H.state.change((c) => {
          c.selections.buttons = next.buttons;
          c.selections.inputs = next.inputs;
        });
        return H.state.identity().tokens.radius;
      },
      [button, input]
    );
    const px = (r) => (radius[r] === undefined ? '0px' : `${radius[r]}px`);
    // A new button takes the preview to an example that shows it: back to the screen.
    await strip(page, 'product').locator('[data-screen-form="tabs"]').click();
    await expect.poll(corners, button).toEqual([px(key), px(field), px(key)]);
  }
  expect(errors).toEqual([]);
});

test('every pattern: by group with a dot on the drawn ones, a search, the forms and where the project uses it', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await withDomain(page, 'mobile-app', 'restaurant');
  await page.locator('[data-screens-view="all"]').click();
  await expect(page.locator('#screens-patterns')).toBeVisible();
  await expect(page.locator('#screens-body')).toBeHidden();
  await expect(page.locator('#screens-groups [data-pattern-group]')).toHaveCount(11);
  await expect(page.locator('#screens-groups .screens-dot')).toHaveCount(
    pt.groups().filter((g) => g.patterns.some(pt.drawn)).length
  );
  await page.locator('[data-pattern-group="browse"]').click();
  const chips = page.locator('#screens-pattern-list [data-pattern]');
  await expect(chips).toHaveCount(4);
  // Since phase 3 batch 5 every pattern is drawn: none of them is disabled.
  await expect(page.locator('#screens-pattern-list [data-pattern]:disabled')).toHaveCount(0);
  await expect(page.locator('[data-pattern="list"]')).toHaveAttribute('aria-checked', 'true');
  await expect(page.locator('#screens-pattern-pick [data-screen-form]')).toHaveCount(4);
  await expect(page.locator('[data-pattern-used]')).toContainText(ar['screens.usedIn'].split(':')[0]);
  // A form drawn in the preview; the project's own choice does not change.
  await page.locator('#screens-pattern-pick [data-screen-form="sections"]').click();
  await expect.poll(() => drawn(page)).toBe('list.sections');
  expect(await forms(page)).toBe(null);
  // The search finds a pattern by its name, across the groups; nothing found says so.
  await page.locator('#screens-pattern-search').fill('الدفع');
  await expect(page.locator('#screens-pattern-list [data-pattern="checkout"]')).toBeVisible();
  await page.locator('#screens-pattern-search').fill('zzz');
  await expect(chips).toHaveCount(0);
  await expect(page.locator('#screens-pattern-status')).toHaveText(ar['screens.noMatch']);
  await page.locator('[data-screens-view="mine"]').click();
  await expect(page.locator('#screens-body')).toBeVisible();
  await expect(page.locator('#screens-patterns')).toBeHidden();
  expect(errors).toEqual([]);
});

test('every form draws in the preview, in a phone and as a page, in both languages and modes, without overflow', async ({
  page
}) => {
  test.setTimeout(120000);
  const errors = watchErrors(page);
  await open(page);
  const all = pt.list().filter((p) => pt.drawn(p.id));
  for (const lang of ['ar', 'en'])
    for (const mode of ['light', 'dark']) {
      await page.locator(`[data-preview-lang="${lang}"]`).click();
      await page.locator(`[data-preview-mode="${mode}"]`).click();
      for (const p of all)
        for (const f of pt.get(p.id).forms)
          for (const name of ['pattern-phone', 'pattern']) {
            const key = p.id + '.' + f.id;
            await page.evaluate(
              ([n, k]) => window.Hawiya.patterns.ensure(k.split('.')[0]).then(() => window.Hawiya.preview.visit(n, k)),
              [name, key]
            );
            const s = await page.evaluate(() => {
              const root = document.getElementById('preview').shadowRoot;
              const wrap = root.querySelector('.scene');
              const stage = root.querySelector('[data-pattern]');
              return {
                scene: wrap.getAttribute('data-scene'),
                drawn: stage && stage.getAttribute('data-pattern'),
                bg: getComputedStyle(stage).backgroundColor,
                text: stage.innerText,
                overflow: Math.max(
                  document.documentElement.scrollWidth - document.documentElement.clientWidth,
                  wrap.scrollWidth - wrap.clientWidth
                )
              };
            });
            const id = await page.evaluate(() => window.Hawiya.state.identity());
            expect([key, name, s.scene, s.drawn]).toEqual([key, name, name, key]);
            expect([key, s.bg]).toEqual([key, rgb(id.tokens.color[mode].background)]);
            expect([key, name, s.overflow <= 0]).toEqual([key, name, true]);
            if (lang === 'en') expect([key, /[\u0600-\u06FF]/.test(s.text)]).toEqual([key, false]);
            else expect([key, /[\u0600-\u06FF]/.test(s.text)]).toEqual([key, true]);
          }
    }
  expect(errors).toEqual([]);
});

function rgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return `rgb(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255})`;
}
