// The examples work like real products (owner's request, 2026-11-30: «as if it were a real experience»). The engine
// part (picker/js/ui/preview.js): a scene keeps what the user did in it through new identities, languages and
// modes; a redraw after a click or a key keeps the focus, the caret and inner scrolls; the layer for dialogs stays
// in the stage's window; later() runs and redraws only while the scene is on screen; the review page's drawings
// start fresh. A small test scene is drawn for this; each example has its own spec for what it does.
'use strict';
const { test, expect, mediumRadius } = require('./stage-test.js');
const path = require('path');
const { pathToFileURL } = require('url');

const PAGE = pathToFileURL(path.join(__dirname, '../../picker/index.html')).href;

async function open(page) {
  await page.route('https://fonts.googleapis.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'text/css', body: '' })
  );
  await page.goto(PAGE);
  // A scene with a counter, a field echoed live, a scroll box and a dialog in the layer.
  await page.evaluate(() => {
    window.Hawiya.scenes.probe = {
      css: '.p-scroll { block-size: 5rem; overflow-y: auto; } .p-tall { block-size: 40rem; }',
      text: { ar: {}, en: {} },
      start: () => ({ count: 0, typed: '', open: false, faded: false }),
      render: (ctx) => {
        const S = ctx.state;
        const root = ctx.el('div', 'p-root');
        const add = ctx.el('button', 'p-add', String(S.count));
        add.setAttribute('data-k', 'add');
        add.addEventListener('click', () => ctx.set({ count: S.count + 1 }));
        root.appendChild(add);
        const field = ctx.el('input', 'p-field');
        field.setAttribute('data-k', 'field');
        field.setAttribute('aria-label', 'probe');
        field.value = S.typed;
        field.addEventListener('input', () => ctx.set({ typed: field.value }));
        root.appendChild(field);
        root.appendChild(ctx.el('output', 'p-echo', S.typed.toUpperCase()));
        const box = ctx.el('div', 'p-scroll');
        box.setAttribute('data-scroll', 'list');
        box.appendChild(ctx.el('div', 'p-tall'));
        root.appendChild(box);
        const openKey = ctx.el('button', 'p-open', 'open');
        openKey.addEventListener('click', () => {
          ctx.set({ open: true });
          ctx.later(300, (s) => {
            s.faded = true;
          });
        });
        root.appendChild(openKey);
        if (S.open) ctx.layer.appendChild(ctx.el('div', 'p-dialog', S.faded ? 'faded' : 'shown'));
        root.appendChild(ctx.el('div', 'p-tall'));
        root.appendChild(ctx.el('div', 'p-target', 'here'));
        root.appendChild(ctx.el('div', 'p-tall'));
        window.__probeReveal = (sel) => ctx.reveal(sel);
        return root;
      }
    };
    window.Hawiya.preview.setScene('probe');
  });
}
const inScene = (page, fn, arg) =>
  page.evaluate(
    ([f, a]) => new Function('root', 'arg', f)(document.getElementById('preview').shadowRoot, a),
    [fn, arg]
  );

test('a scene keeps its state through clicks, new identities, languages and modes', async ({ page }) => {
  await open(page);
  // Since the identities with their own layout (21f02de), the page keeps on screen only the examples it lists (with
  // no project type chosen, the lead ones): a later choice, such as a new identity, moves any other scene to the
  // first of them. A user only ever sees listed examples, so the probe stands in for the first lead example here
  // («site»), fresh, and is reached through that example's key.
  await page.evaluate(() => {
    const H = window.Hawiya;
    H.scenes.site = H.scenes.probe;
    H.preview.reset('site');
    H.preview.setScene('site');
  });
  const count = () => inScene(page, "return root.querySelector('.p-add').textContent");
  await inScene(page, "root.querySelector('.p-add').click(); root.querySelector('.p-add').click();");
  expect(await count()).toBe('2');
  await page.locator('[data-identity="warm-friendly"]').click();
  const radius = await mediumRadius(page);
  await radius.fill('20');
  await page.locator('[data-preview-lang="en"]').click();
  await page.locator('[data-preview-mode="dark"]').click();
  expect(await count()).toBe('2');
  // Another example and back: still there.
  await page.locator('[data-preview-scene="dashboard"]').click();
  await page.locator('[data-preview-scene="site"]').click();
  expect(await count()).toBe('2');
  // reset() starts it again.
  await page.evaluate(() => window.Hawiya.preview.reset('site'));
  expect(await count()).toBe('0');
});

test('a redraw keeps the focus, the caret and inner scrolls, and tells the rest of the tool nothing', async ({
  page
}) => {
  await open(page);
  let events = 0;
  await page.exposeFunction('previewEvent', () => events++);
  await page.evaluate(() => document.addEventListener('hawiya:preview', () => window.previewEvent()));
  await inScene(page, "root.querySelector('.p-scroll').scrollTop = 120; root.querySelector('.p-field').focus();");
  await page.keyboard.type('salam');
  // The caret two letters back (set directly: on a right-to-left page ArrowLeft moves forward).
  await inScene(page, "root.querySelector('.p-field').setSelectionRange(3, 3);");
  await page.keyboard.type('-');
  const s = await inScene(
    page,
    "const f = root.querySelector('.p-field'); return { value: f.value, echo: root.querySelector('.p-echo').textContent, focused: root.activeElement === f, caret: f.selectionStart, scroll: root.querySelector('.p-scroll').scrollTop };"
  );
  expect(s).toEqual({ value: 'sal-am', echo: 'SAL-AM', focused: true, caret: 4, scroll: 120 });
  // A key keeps the focus on itself after the redraw it causes.
  await inScene(page, "root.querySelector('.p-add').focus();");
  await page.keyboard.press('Enter');
  expect(await inScene(page, 'return root.activeElement && root.activeElement.className')).toBe('p-add');
  expect(events).toBe(0);
});

test('the layer stays in the window while the example scrolls; later() redraws while the scene shows', async ({
  page
}) => {
  await page.setViewportSize({ width: 1100, height: 700 });
  await open(page);
  await page.locator('#stage-window').evaluate((w) => (w.scrollTop = 300));
  await inScene(page, "root.querySelector('.p-open').click();");
  const box = async () => {
    const [d, w] = await Promise.all([
      inScene(page, "const r = root.querySelector('.p-dialog').getBoundingClientRect(); return [r.top, r.height];"),
      page.locator('#stage-window').evaluate((w) => {
        const r = w.getBoundingClientRect();
        return [r.top + w.clientTop, w.clientHeight];
      })
    ]);
    return { top: Math.round(d[0] - w[0]), fits: Math.abs(d[1] - w[1]) <= 2 };
  };
  expect(await box()).toEqual({ top: 0, fits: true });
  await expect.poll(() => inScene(page, "return root.querySelector('.p-dialog').textContent")).toBe('faded');
});

test('the review page draws a scene from its first state, not from what the user did', async ({ page }) => {
  await open(page);
  await inScene(page, "root.querySelector('.p-add').click();");
  const fresh = await page.evaluate(() => {
    const H = window.Hawiya;
    const nodes = H.preview.sceneNodes(H.state.identity(), 'ar', 'light', 'probe');
    return nodes[1].querySelector('.p-add').textContent;
  });
  expect(fresh).toBe('0');
});

test('the keyboard: the example is one stop until Enter lets it in; Tab then goes through it, Esc comes back out', async ({
  page
}) => {
  const ar = require('../../picker/i18n/ar.js');
  await open(page);
  const stage = page.locator('#stage-window');
  await expect(stage).toHaveAttribute('tabindex', '0');
  await expect(page.locator('.stage-hint')).toHaveText(ar['preview.tryHint']);
  const out = () =>
    inScene(page, "return [...root.querySelectorAll('button, input')].map((n) => n.tabIndex).join(',')");
  expect(await out()).toBe('-1,-1,-1');
  const active = () =>
    page.evaluate(() => {
      const a = document.activeElement;
      return a.id === 'preview' ? a.shadowRoot.activeElement.className : a.id;
    });
  await stage.focus();
  await page.keyboard.press('Enter');
  expect(await active()).toBe('p-add');
  expect(await out()).toBe('0,0,0');
  await page.keyboard.press('Tab');
  expect(await active()).toBe('p-field');
  await page.keyboard.press('Escape');
  expect(await active()).toBe('stage-window');
  expect(await out()).toBe('-1,-1,-1');
  // A click inside lets the keyboard in as well, and it stays in through the redraw the click causes.
  await inScene(
    page,
    "root.querySelector('.p-add').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, composed: true }));"
  );
  await inScene(page, "root.querySelector('.p-add').focus(); root.querySelector('.p-add').click();");
  expect(await out()).toBe('0,0,0');
  await page.keyboard.press('Tab');
  expect(await active()).toBe('p-field');
});

test('reveal() scrolls the stage window, never the page, to an element of the example or back to its top', async ({
  page
}) => {
  await page.setViewportSize({ width: 1100, height: 700 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page);
  await page.evaluate(() => window.__probeReveal('.p-target'));
  const where = () =>
    page.evaluate(() => {
      const w = document.getElementById('stage-window');
      const t = document.getElementById('preview').shadowRoot.querySelector('.p-target').getBoundingClientRect();
      return { offset: Math.round(t.top - w.getBoundingClientRect().top), page: window.scrollY, scrolled: w.scrollTop };
    });
  let m = await where();
  expect(m.page).toBe(0);
  expect(m.offset).toBeGreaterThanOrEqual(0);
  expect(m.offset).toBeLessThanOrEqual(12);
  await page.evaluate(() => window.__probeReveal(0));
  m = await where();
  expect(m.scrolled).toBe(0);
});
