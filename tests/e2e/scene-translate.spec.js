// The translate example is «Jisr», a translation extension in the kit's browser on the computer's desktop (owner's
// request, 2026-11-30: five examples per project type, «an experience close to 100%»; picker/scenes/translate.js on
// picker/scenes/devices.js). The pages are in the language the preview does not speak and open translated (the
// user's «always translate» rule); the bar shows the original and translates again with a shimmer, translated blocks
// keep the layout and take their own direction, hovering shows the original; a double click, a drag or the small key
// shows the bubble (listen, copy, save to the phrasebook); the right-click menu has Jisr's items; the popup translates
// the sample phrases as typed, swaps and picks languages, keeps recent translations, a phrasebook (remove with undo)
// and settings (switches, the default language, rules with undo); tabs, the recipe and product pages, a new tab; ⌥T
// and Esc. What the user did survives a new identity and a language switch, and the opened states fit a phone.
'use strict';
const { test, expect } = require('./stage-test.js');
const path = require('path');
const { pathToFileURL } = require('url');

const PAGE = pathToFileURL(path.join(__dirname, '../../picker/index.html')).href;
const translate = (() => {
  const ctx = { self: {} };
  require('vm').runInNewContext(
    require('fs').readFileSync(path.join(__dirname, '../../picker/scenes/translate.js'), 'utf8'),
    ctx
  );
  return ctx.self.Hawiya.scenes.translate;
})();
// The extension kit's own words (scenes/ext-kit.js), in each language.
const KIT = (() => {
  const ctx = { self: {} };
  require('vm').runInNewContext(
    require('fs').readFileSync(path.join(__dirname, '../../picker/scenes/ext-kit.js'), 'utf8'),
    ctx
  );
  return ctx.self.Hawiya.extKit.text;
})();
const AR = translate.text.ar;
const EN = translate.text.en;
const fill = (s, v) => s.replace(/\{([a-z]+)\}/g, (all, key) => (key in v ? String(v[key]) : ''));
const para = (X, b) => X.news.blocks[b].join(' ');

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
// Opened like a user: the project type first, then its example; the full-screen view gives the window room.
async function open(page, lang = 'ar', { width = 1440, height = 900, full = true } = {}) {
  await page.setViewportSize({ width, height });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.route('https://fonts.googleapis.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'text/css', body: '' })
  );
  await page.goto(PAGE);
  await page.locator('#project-type').selectOption('browser-extension');
  await page.locator('[data-preview-scene="translate"]').click();
  await page.locator(`[data-preview-lang="${lang}"]`).click();
  if (full) await page.locator('#stage-full').click();
}
const k = (page, key) => page.locator(`#preview [data-k="${key}"]`);
const scene = (page, css) => page.locator(`#preview .scene ${css}`);
const block = (page, b) => scene(page, `.tr-u[data-b="${b}"]`);
const bubble = (page) => scene(page, '.tr-bubble');
const toast = (page) => scene(page, '.tr-toast');
const focused = (page) =>
  page.evaluate(() => {
    const a = document.getElementById('preview').shadowRoot.activeElement;
    return a ? a.getAttribute('data-k') : null;
  });
// The text of a block without its hidden tooltip.
const shownText = (page, b) =>
  page.evaluate((name) => {
    const n = document.getElementById('preview').shadowRoot.querySelector(`.tr-u[data-b="${name}"]`);
    return [...n.querySelectorAll(':scope > [data-s]')].map((s) => s.textContent).join(' ');
  }, b);
// A block in the middle of the page's box (the translation bar stays at its top).
const centre = (page, b) => block(page, b).evaluate((n) => n.scrollIntoView({ block: 'center' }));
// The middle of a word of a page's sentence, on screen.
async function wordPoint(page, b, s, word) {
  await centre(page, b);
  return page.evaluate(
    ([name, i, w]) => {
      const root = document.getElementById('preview').shadowRoot;
      const span = root.querySelector(`.tr-u[data-b="${name}"] [data-s="${i}"]`);
      const walk = document.createTreeWalker(span, NodeFilter.SHOW_TEXT);
      let n;
      while ((n = walk.nextNode())) {
        const at = n.textContent.indexOf(w);
        if (at >= 0) {
          const r = document.createRange();
          r.setStart(n, at + 1);
          r.setEnd(n, at + 2);
          const box = r.getBoundingClientRect();
          return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
        }
      }
      return null;
    },
    [b, s, word]
  );
}
// The two ends of a sentence, on screen (for a drag that selects it).
async function sentenceEnds(page, b, s) {
  await centre(page, b);
  return page.evaluate(
    ([name, i]) => {
      const root = document.getElementById('preview').shadowRoot;
      const t = root.querySelector(`.tr-u[data-b="${name}"] [data-s="${i}"]`).firstChild;
      const at = (a, z) => {
        const r = document.createRange();
        r.setStart(t, a);
        r.setEnd(t, z);
        const box = r.getBoundingClientRect();
        return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
      };
      return [at(0, 1), at(t.length - 2, t.length - 1)];
    },
    [b, s]
  );
}
const fits = (page) =>
  page.evaluate(() => {
    const wrap = document.getElementById('preview').shadowRoot.querySelector('.scene');
    const box = wrap.getBoundingClientRect();
    let worst = 0;
    let who = '';
    wrap.querySelectorAll('*').forEach((n) => {
      const r = n.getBoundingClientRect();
      if (r.width === 0) return;
      const o = Math.max(box.left - r.left, r.right - box.right);
      if (o > worst) {
        worst = o;
        who = typeof n.className === 'string' ? n.className : n.tagName;
      }
    });
    const d = document.documentElement;
    return {
      outside: Math.round(worst),
      who,
      sideways: Math.max(wrap.scrollWidth - wrap.clientWidth, d.scrollWidth - d.clientWidth)
    };
  });

// A template of the extension's look (ext-shell) or pages (ext-pages), not in the starter data.
async function choose(page, element, template) {
  const ok = await page.evaluate(
    async ([e, t]) => {
      await window.Hawiya.library.load(e);
      return window.Hawiya.state.change((c) => (c.selections[e] = { template: t }), [e]);
    },
    [element, template]
  );
  expect(ok).toBe(true);
}

test('the first state: the pages open translated, a sample word is highlighted with Jisr’s small key', async ({
  page
}) => {
  const s = translate.start();
  expect([s.tabs.map((t) => t.page), s.active, !!s.xtPop, s.tr]).toEqual([
    ['news', 'recipe', 'product'],
    1,
    false,
    { news: true, recipe: true, product: true }
  ]);
  const errors = watchErrors(page);
  await open(page);
  await expect(scene(page, '.tr-bar')).toHaveAttribute('data-state', 'done');
  await expect(scene(page, '.tr-bar')).toContainText(fill(AR.bar.done, { a: AR.langs.en, b: AR.langs.ar }));
  await expect(scene(page, '.tr-site')).toHaveAttribute('dir', 'ltr');
  await expect(block(page, 'title')).toHaveAttribute('dir', 'rtl');
  await expect(scene(page, '.tr-mark')).toHaveText('الظل');
  await expect(k(page, 'mini')).toBeVisible();
  await expect(k(page, 'xt-action')).toHaveAttribute('data-on', 'true');
  await expect(k(page, 'xt-action')).toHaveAttribute('aria-expanded', 'false');
  // Nothing covers the page: the popup is closed, Jisr's key calls with soft rings until it is first opened; the
  // bar's key is the identity's own button.
  await expect(scene(page, '.tr-pop')).toHaveCount(0);
  await expect(k(page, 'xt-action')).toHaveAttribute('data-hint', 'true');
  await expect(k(page, 'bar-orig')).toHaveClass(/hw-btn/);
  await expect(k(page, 'dv-url')).toHaveValue(EN.news.url);
  await expect(k(page, 'dv-tab-1')).toContainText(AR.news.tab.slice(0, 12));
  // The small key opens the bubble for the word: the original is English.
  await k(page, 'mini').click();
  await expect(bubble(page)).toBeVisible();
  await expect(bubble(page).locator('.tr-bub-out')).toHaveText(EN.words[0][0]);
  await expect(bubble(page).locator('.tr-tag')).toHaveText(AR.bub.word);
  await expect(k(page, 'bub-say')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(bubble(page)).toHaveCount(0);
  await expect(scene(page, '.tr-mark')).toHaveCount(0);
  await k(page, 'xt-action').click();
  await k(page, 'xt-pop-x').click();
  await expect(k(page, 'xt-action')).not.toHaveAttribute('data-hint', 'true');
  expect(errors).toEqual([]);
});

test('the page: show original, translate with a shimmer, translated blocks keep the layout and take their direction', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'bar-orig').click();
  await expect(scene(page, '.tr-bar')).toHaveAttribute('data-state', 'offer');
  expect(await shownText(page, 'p1')).toBe(para(EN, 'p1'));
  await expect(block(page, 'p1')).toHaveAttribute('dir', 'ltr');
  await expect(k(page, 'dv-tab-1')).toContainText(EN.news.tab.slice(0, 12));
  await expect(k(page, 'xt-action')).not.toHaveAttribute('data-on', 'true');
  // From and to: the page's language and the preview's.
  await expect(k(page, 'bar-from')).toHaveValue('en');
  await expect(k(page, 'bar-to')).toHaveValue('ar');
  await expect(k(page, 'bar-never')).toHaveText(fill(AR.bar.never, { l: AR.langs.en }));
  // Translate: the bar says so, the blocks shimmer, then each shows its translation.
  await k(page, 'bar-go').click();
  await expect(scene(page, '.tr-bar')).toHaveAttribute('data-state', 'busy');
  await expect(scene(page, '.tr-u.is-busy').first()).toBeVisible();
  await expect(scene(page, '.tr-bar')).toHaveAttribute('data-state', 'done');
  expect(await shownText(page, 'p1')).toBe(para(AR, 'p1'));
  await expect(block(page, 'p1')).toHaveAttribute('dir', 'rtl');
  await expect(block(page, 'p1')).toHaveAttribute('lang', 'ar');
  await expect(scene(page, '.tr-site')).toHaveAttribute('dir', 'ltr');
  await expect(scene(page, '.tr-site')).toHaveAttribute('lang', 'en');
  // Hovering a translated block shows its original.
  await block(page, 'p3').hover();
  const tip = block(page, 'p3').locator('.tr-tip');
  await expect(tip).toBeVisible();
  await expect(tip).toContainText(EN.news.blocks.p3[0]);
  await expect(tip).toContainText(fill(AR.tip.orig, { l: AR.langs.en }));
  // Cancel stops a translation half way; the popup's page card translates too.
  await k(page, 'bar-orig').click();
  await k(page, 'bar-go').click();
  await k(page, 'bar-cancel').click();
  await expect(scene(page, '.tr-bar')).toHaveAttribute('data-state', 'offer');
  expect(await shownText(page, 'p1')).toBe(para(EN, 'p1'));
  await k(page, 'xt-action').click();
  await expect(scene(page, '.tr-pcard')).toContainText(fill(AR.pop.page[0], { l: AR.langs.en }));
  await k(page, 'pg-tr').click();
  await expect(scene(page, '.tr-bar')).toHaveAttribute('data-state', 'done');
  await page.keyboard.press('Escape');
  await expect(scene(page, '.tr-pop')).toHaveCount(0);
  // «Never translate English»: the original comes back, the bar goes, and undo brings both back.
  await k(page, 'bar-orig').click();
  await k(page, 'bar-never').click();
  await expect(scene(page, '.tr-bar')).toHaveCount(0);
  await expect(toast(page)).toContainText(fill(AR.toasts.never, { l: AR.langs.en }));
  await k(page, 'toast-undo').click();
  await expect(scene(page, '.tr-bar')).toBeVisible();
  // «Always translate this site» is a rule in the settings.
  await k(page, 'bar-always').check();
  await expect(toast(page)).toContainText(AR.toasts.always);
  await k(page, 'xt-action').click();
  await k(page, 'xt-ptab-settings').click();
  await expect(k(page, 'rule-always-news')).toBeVisible();
  expect(errors).toEqual([]);
});

test('selection: a double click on a word or a drag over a sentence shows the bubble, which speaks and saves', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'bar-orig').click();
  const pt = await wordPoint(page, 'p1', 0, 'pavement');
  await page.mouse.dblclick(pt.x, pt.y);
  await expect(bubble(page)).toBeVisible();
  await expect(scene(page, '.tr-mark')).toHaveText('pavement');
  await expect(bubble(page).locator('.tr-bub-out')).toHaveText(AR.words[1][0]);
  await expect(bubble(page).locator('.tr-bub-out')).toHaveAttribute('dir', 'rtl');
  await expect(bubble(page).locator('.tr-bub-also')).toContainText(AR.words[1][2][0]);
  await expect(bubble(page).locator('.tr-pos')).toHaveText(AR.words[1][1]);
  // Listen: the key speaks for a moment.
  await k(page, 'bub-say').click();
  await expect(k(page, 'bub-say')).toHaveAttribute('aria-pressed', 'true');
  await expect(k(page, 'bub-say')).toHaveAttribute('aria-label', AR.pop.stop);
  await expect(k(page, 'bub-say')).toHaveAttribute('aria-pressed', 'false', { timeout: 5000 });
  // Save to the phrasebook.
  await k(page, 'bub-save').click();
  await expect(k(page, 'bub-save')).toHaveAttribute('aria-pressed', 'true');
  await expect(toast(page)).toContainText(AR.toasts.saved);
  await k(page, 'bub-copy').click();
  await expect(toast(page)).toContainText(AR.toasts.copied);
  await expect(toast(page)).toHaveCount(0, { timeout: 6000 });
  // A click elsewhere on the page closes it.
  await block(page, 'kicker').click();
  await expect(bubble(page)).toHaveCount(0);
  // A drag over a sentence: its translation.
  const [a, z] = await sentenceEnds(page, 'p3', 1);
  await page.mouse.move(a.x, a.y);
  await page.mouse.down();
  await page.mouse.move(z.x, z.y, { steps: 6 });
  await page.mouse.up();
  await expect(bubble(page).locator('.tr-bub-out')).toHaveText(AR.news.blocks.p3[1]);
  await expect(bubble(page).locator('.tr-tag')).toHaveText(AR.bub.sentence);
  // «Open in Jisr» puts the sentence in the popup's box, translated there too.
  await k(page, 'bub-open').click();
  await expect(scene(page, '.tr-pop')).toBeVisible();
  await expect(k(page, 'p-text')).toHaveValue(EN.news.blocks.p3[1]);
  await expect(scene(page, '.tr-out')).toHaveText(AR.news.blocks.p3[1]);
  // The saved word is in the phrasebook.
  await k(page, 'xt-ptab-book').click();
  await expect(scene(page, '.tr-book-item').first()).toContainText('pavement');
  await expect(scene(page, '.tr-book-item').first()).toContainText(AR.words[1][0]);
  expect(errors).toEqual([]);
});

test('the right-click menu has Jisr’s items: translate the sentence under the pointer, translate the page', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'bar-orig').click();
  const pt = await wordPoint(page, 'p2', 0, 'gap');
  await page.mouse.click(pt.x, pt.y, { button: 'right' });
  // The kit's menu: the browser's items (back, forward, reload, copy), then Jisr's one item (ext-pages contextMenu
  // «single», the default) for the sentence under the pointer.
  const menu = scene(page, '.xt-menu[role="menu"]');
  await expect(menu).toBeVisible();
  await expect(menu).toContainText(AR.cm[4]);
  await expect(menu).not.toContainText(AR.cm[5]);
  await expect(k(page, 'xt-ctx-0')).toBeDisabled();
  await expect(k(page, 'xt-ctx-2')).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(k(page, 'xt-ctx-3')).toBeFocused();
  await expect(k(page, 'xt-ctx-4')).toHaveText(AR.cm[4]);
  await k(page, 'xt-ctx-4').click();
  await expect(menu).toHaveCount(0);
  await expect(bubble(page).locator('.tr-bub-out')).toHaveText(AR.news.blocks.p2[0]);
  await page.keyboard.press('Escape');
  await expect(bubble(page)).toHaveCount(0);
  // Esc closes the menu; then, right-clicked away from the text, Jisr's item is «Translate this page with Jisr».
  await page.mouse.click(pt.x, pt.y, { button: 'right' });
  await expect(menu).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(menu).toHaveCount(0);
  await expect(k(page, 'site')).toBeFocused();
  await scene(page, '.tr-mast').click({ button: 'right', position: { x: 4, y: 4 } });
  await expect(k(page, 'xt-ctx-4')).toHaveText(AR.cm[5]);
  await k(page, 'xt-ctx-4').click();
  await expect(scene(page, '.tr-bar')).toHaveAttribute('data-state', 'done');
  expect(await shownText(page, 'p2')).toBe(para(AR, 'p2'));
  expect(errors).toEqual([]);
});

test('the popup: a sample phrase translates as typed, the languages swap, other text is a polite sample, the picker searches', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'xt-action').click();
  const pop = scene(page, '.tr-pop');
  await expect(pop).toBeVisible();
  await expect(pop).toHaveAttribute('role', 'dialog');
  await expect(k(page, 'xt-action')).toHaveAttribute('aria-expanded', 'true');
  await expect(k(page, 'p-text')).toBeFocused();
  await expect(k(page, 'p-swap')).toBeDisabled();
  await page.keyboard.type(EN.phrases[1]);
  await expect(scene(page, '.tr-out')).toHaveText(AR.phrases[1]);
  await expect(scene(page, '.tr-detected')).toContainText(AR.langs.en);
  await expect(k(page, 'p-text')).toBeFocused();
  // Swap: the translation becomes the text, and the languages change places.
  await k(page, 'p-swap').click();
  await expect(k(page, 'p-text')).toHaveValue(AR.phrases[1]);
  await expect(scene(page, '.tr-out')).toHaveText(EN.phrases[1]);
  await expect(k(page, 'p-from')).toContainText(AR.langs.ar);
  await expect(k(page, 'p-to')).toContainText(AR.langs.en);
  // Listen, copy, save.
  await k(page, 'p-save').click();
  await expect(k(page, 'p-save')).toHaveAttribute('aria-pressed', 'true');
  // Any other text: the sample says so, politely, with phrases to try.
  await k(page, 'p-text').fill('hello there');
  await expect(scene(page, '.tr-note')).toContainText(AR.pop.sample[0]);
  await k(page, 'sug-0').click();
  await expect(scene(page, '.tr-out')).toBeVisible();
  // The beginning of a phrase suggests it.
  await k(page, 'p-text').fill('Where is');
  await expect(scene(page, '.tr-note')).toContainText(AR.pop.suggest);
  await k(page, 'sug-0').click();
  await expect(k(page, 'p-text')).toHaveValue(EN.phrases[0]);
  // The picker: search, choose French, and the sample says French is not part of it.
  await k(page, 'p-from').click();
  await k(page, 'pk-auto').click();
  await k(page, 'p-to').click();
  await expect(k(page, 'pk-q')).toBeFocused();
  await page.keyboard.type('فرن');
  await expect(k(page, 'pk-fr')).toBeVisible();
  await expect(k(page, 'pk-de')).toHaveCount(0);
  await k(page, 'pk-fr').click();
  await expect(k(page, 'p-to')).toBeFocused();
  await expect(scene(page, '.tr-note')).toContainText(fill(AR.pop.other, { l: AR.langs.fr }));
  // Esc closes the picker first, then the popup, and the focus goes back to Jisr's key.
  await k(page, 'p-to').click();
  await page.keyboard.press('Escape');
  await expect(k(page, 'p-to')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(pop).toHaveCount(0);
  await expect(k(page, 'xt-action')).toBeFocused();
  // Recent translations come back in the box.
  await k(page, 'xt-action').click();
  await expect(scene(page, '.tr-recent')).toContainText(AR.phrases[1]);
  await k(page, 'rec-0').click();
  await expect(k(page, 'p-text')).not.toHaveValue('');
  await k(page, 'rec-clear').click();
  await expect(scene(page, '.tr-rec')).toHaveCount(0);
  await k(page, 'toast-undo').click();
  await expect(scene(page, '.tr-rec').first()).toBeVisible();
  expect(errors).toEqual([]);
});

test('the phrasebook: search, remove with undo; and it survives a new identity and a language switch', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'xt-action').click();
  await k(page, 'xt-ptab-book').click();
  const items = scene(page, '.tr-book-item');
  await expect(items).toHaveCount(4);
  await k(page, 'book-q').fill('هيل');
  await expect(items).toHaveCount(1);
  await expect(items.first()).toContainText(EN.words[11][0]);
  await k(page, 'book-q').fill('');
  await k(page, 'book-rm-1').click();
  await expect(items).toHaveCount(3);
  await expect(toast(page)).toContainText(AR.toasts.unsaved);
  await k(page, 'toast-undo').click();
  await expect(items).toHaveCount(4);
  await k(page, 'book-rm-2').click();
  await expect(items).toHaveCount(3);
  await k(page, 'book-say-3').click();
  await expect(k(page, 'book-say-3')).toHaveAttribute('aria-pressed', 'true');
  // A new identity, then English: the same tab of the popup, the same phrasebook.
  await page.locator('#stage-full').click();
  await page.locator('[data-identity="warm-friendly"]').click();
  await page.locator('[data-preview-lang="en"]').click();
  await expect(k(page, 'xt-ptab-book')).toHaveAttribute('aria-selected', 'true');
  await expect(items).toHaveCount(3);
  await expect(k(page, 'xt-ptab-book')).toContainText(EN.pop.tabs[1]);
  expect(errors).toEqual([]);
});

test('settings: translate on hover, the bubble on selection, the default language, the rules with undo', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'xt-action').click();
  await k(page, 'xt-ptab-settings').click();
  await expect(k(page, 'set-hover')).toHaveAttribute('aria-checked', 'false');
  await k(page, 'set-hover').click();
  await expect(k(page, 'set-hover')).toHaveAttribute('aria-checked', 'true');
  await expect(k(page, 'set-bubble')).toHaveAttribute('aria-checked', 'true');
  await k(page, 'set-bubble').click();
  await expect(k(page, 'set-bubble')).toHaveAttribute('aria-checked', 'false');
  // The rules: remove one, then undo.
  await expect(k(page, 'rule-auto')).toBeVisible();
  await k(page, 'rule-ns-0').click();
  await expect(k(page, 'rule-ns-0')).toHaveCount(0);
  await expect(toast(page)).toContainText(AR.toasts.rule);
  await k(page, 'toast-undo').click();
  await expect(k(page, 'rule-ns-0')).toBeVisible();
  await page.keyboard.press('Escape');
  // On hover, an original block shows its translation.
  await k(page, 'bar-orig').click();
  await block(page, 'p1').hover();
  await expect(block(page, 'p1').locator('.tr-tip')).toContainText(AR.news.blocks.p1[0]);
  await expect(block(page, 'p1').locator('.tr-tip')).toContainText(fill(AR.tip.tr, { l: AR.langs.ar }));
  // Without the bubble, a selection shows the small key; the key opens the bubble.
  const pt = await wordPoint(page, 'p3', 1, 'Sensors');
  await page.mouse.dblclick(pt.x, pt.y);
  await expect(k(page, 'mini')).toBeVisible();
  await expect(bubble(page)).toHaveCount(0);
  await k(page, 'mini').click();
  await expect(bubble(page).locator('.tr-bub-out')).toHaveText(AR.words[4][0]);
  await page.keyboard.press('Escape');
  // The default language: French is not part of the sample, and the bar says so.
  await k(page, 'xt-action').click();
  await k(page, 'xt-ptab-settings').click();
  await k(page, 'set-target').selectOption('fr');
  await page.keyboard.press('Escape');
  await expect(k(page, 'bar-to')).toHaveValue('fr');
  await k(page, 'bar-go').click();
  await expect(toast(page)).toContainText(fill(AR.toasts.other, { l: AR.langs.fr }));
  await expect(scene(page, '.tr-bar')).toHaveAttribute('data-state', 'offer');
  // Without the offer, the bar stays away from original pages.
  await k(page, 'xt-action').click();
  await k(page, 'xt-ptab-settings').click();
  await k(page, 'set-offer').click();
  await expect(scene(page, '.tr-bar')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('tabs: the recipe and the product pages work, a new tab, back, close; ⌥T opens Jisr and Esc closes it', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'dv-tab-2').click();
  await expect(k(page, 'dv-tab-2')).toHaveAttribute('aria-selected', 'true');
  await expect(scene(page, '.tr-site--recipe')).toBeVisible();
  await expect.poll(() => shownText(page, 'title')).toBe(AR.recipe.blocks.title[0]);
  await expect(k(page, 'dv-url')).toHaveValue(EN.recipe.url);
  await k(page, 'ing-0').check();
  await expect(scene(page, '.tr-ing-item').first()).toHaveClass(/is-done/);
  await k(page, 'r-save').click();
  await expect(k(page, 'r-save')).toHaveAttribute('aria-pressed', 'true');
  await k(page, 'bar-orig').click();
  await expect.poll(() => shownText(page, 'title')).toBe(EN.recipe.blocks.title[0]);
  await expect(scene(page, '.tr-ing-item').first()).toHaveClass(/is-done/);
  // The product page: color, quantity, the cart.
  await k(page, 'dv-tab-3').click();
  await expect(scene(page, '.tr-site--product')).toBeVisible();
  await k(page, 'color-1').click();
  await expect(k(page, 'color-1')).toHaveAttribute('aria-checked', 'true');
  await k(page, 'qty-plus').click();
  await expect(scene(page, '.tr-qty')).toHaveText('2');
  await k(page, 'add-cart').click();
  await expect(scene(page, '.tr-cart-n')).toHaveText('2');
  await expect(k(page, 'add-cart')).toContainText(AR.product.added);
  await k(page, 'helpful-0').click();
  await expect(k(page, 'helpful-0')).toHaveAttribute('aria-pressed', 'true');
  // A new tab: its shortcuts open a site there; back returns to it.
  await k(page, 'dv-tab-new').click();
  await expect(scene(page, '.tr-home')).toBeVisible();
  await expect(k(page, 'nt-q')).toBeFocused();
  await expect(scene(page, '.dv-tab')).toHaveCount(4);
  await k(page, 'tile-news').click();
  await expect(scene(page, '.tr-site--news')).toBeVisible();
  await k(page, 'dv-back').click();
  await expect(scene(page, '.tr-home')).toBeVisible();
  await k(page, 'nt-q').fill('somewhere.example');
  await page.keyboard.press('Enter');
  await expect(scene(page, '.tr-home-note')).toHaveText(AR.home.note);
  await k(page, 'dv-tab-x-4').click();
  await expect(scene(page, '.dv-tab')).toHaveCount(3);
  // ⌥T from the page opens the popup; Esc closes it and the focus goes back to Jisr's key.
  await k(page, 'dv-tab-1').click();
  await block(page, 'kicker').click();
  await page.keyboard.press('Alt+KeyT');
  await expect(scene(page, '.tr-pop')).toBeVisible();
  await page.keyboard.press('Alt+KeyT');
  await expect(scene(page, '.tr-pop')).toHaveCount(0);
  await page.keyboard.press('Alt+KeyT');
  await page.keyboard.press('Escape');
  await expect(scene(page, '.tr-pop')).toHaveCount(0);
  expect(await focused(page)).toBe('xt-action');
  // The extensions menu opens Jisr too.
  await k(page, 'dv-puzzle').click();
  await k(page, 'xt-em-open').click();
  await expect(scene(page, '.tr-pop')).toBeVisible();
  expect(errors).toEqual([]);
});

test('the computer’s menus: View translates and shows the original, Extensions opens the phrasebook', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page, 'en');
  // The menu bar: the system's menu (0), the app's (1), then File, View, History, Extensions, Window.
  await k(page, 'dv-menu-3').click();
  await scene(page, '.dv-menu .dv-menu-item').filter({ hasText: EN.menus.view[3] }).click();
  await expect(scene(page, '.tr-bar')).toHaveAttribute('data-state', 'offer');
  await k(page, 'dv-menu-3').click();
  await scene(page, '.dv-menu .dv-menu-item').filter({ hasText: EN.menus.view[2] }).click();
  await expect(scene(page, '.tr-bar')).toHaveAttribute('data-state', 'done');
  await k(page, 'dv-menu-5').click();
  await scene(page, '.dv-menu .dv-menu-item').filter({ hasText: EN.menus.ext[2] }).click();
  await expect(k(page, 'xt-ptab-book')).toHaveAttribute('aria-selected', 'true');
  expect(errors).toEqual([]);
});

test('in English: Arabic pages open translated into English; the original is right to left, its words have bubbles', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page, 'en');
  await expect(scene(page, '.tr-bar')).toContainText(fill(EN.bar.done, { a: EN.langs.ar, b: EN.langs.en }));
  await expect(scene(page, '.tr-site')).toHaveAttribute('dir', 'rtl');
  await expect(block(page, 'p1')).toHaveAttribute('dir', 'ltr');
  expect(await shownText(page, 'p1')).toBe(para(EN, 'p1'));
  await expect(k(page, 'dv-url')).toHaveValue(AR.news.url);
  await k(page, 'bar-orig').click();
  expect(await shownText(page, 'p1')).toBe(para(AR, 'p1'));
  await expect(block(page, 'p1')).toHaveAttribute('dir', 'rtl');
  const pt = await wordPoint(page, 'p1', 0, 'الرصيف');
  await page.mouse.dblclick(pt.x, pt.y);
  await expect(bubble(page).locator('.tr-bub-out')).toHaveText(EN.words[1][0]);
  await expect(bubble(page).locator('.tr-bub-out')).toHaveAttribute('dir', 'ltr');
  await page.keyboard.press('Escape');
  await k(page, 'bar-go').click();
  await expect(scene(page, '.tr-bar')).toHaveAttribute('data-state', 'done');
  await expect(block(page, 'p1')).toHaveAttribute('dir', 'ltr');
  // The popup in English: an Arabic phrase translates into English.
  await k(page, 'xt-action').click();
  await page.keyboard.type(AR.phrases[5]);
  await expect(scene(page, '.tr-out')).toHaveText(EN.phrases[5]);
  await expect(scene(page, '.tr-detected')).toContainText(EN.langs.ar);
  expect(errors).toEqual([]);
});

test('at 375 px the states that open fit, in both languages', async ({ page }) => {
  test.setTimeout(120000);
  const errors = watchErrors(page);
  await open(page, 'ar', { width: 375, height: 800 });
  const seen = [];
  const check = async (what) => seen.push([what, await fits(page)]);
  for (const lang of ['ar', 'en']) {
    await page.locator(`[data-preview-lang="${lang}"]`).click();
    await page.evaluate(() => window.Hawiya.preview.reset('translate'));
    await check(lang + ' first');
    await k(page, 'mini').click();
    await check(lang + ' bubble (word)');
    await page.keyboard.press('Escape');
    await k(page, 'bar-orig').click();
    await check(lang + ' original, the offer bar');
    await k(page, 'bar-go').click();
    await check(lang + ' translating');
    await expect(scene(page, '.tr-bar')).toHaveAttribute('data-state', 'done');
    await block(page, 'p1').hover();
    await check(lang + ' hover');
    await k(page, 'bar-orig').click();
    const [a, z] = await sentenceEnds(page, 'p3', 0);
    await page.mouse.move(a.x, a.y);
    await page.mouse.down();
    await page.mouse.move(z.x, z.y, { steps: 6 });
    await page.mouse.up();
    await expect(bubble(page)).toBeVisible();
    await check(lang + ' bubble (sentence)');
    await page.keyboard.press('Escape');
    const pt = await wordPoint(page, 'p2', 0, lang === 'ar' ? 'gap' : 'الفارق');
    await page.mouse.click(pt.x, pt.y, { button: 'right' });
    await expect(scene(page, '.xt-menu')).toBeVisible();
    await check(lang + ' right-click menu');
    await page.keyboard.press('Escape');
    await k(page, 'xt-action').click();
    await check(lang + ' popup');
    await k(page, 'p-text').fill(lang === 'ar' ? EN.phrases[2] : AR.phrases[2]);
    await check(lang + ' popup with a translation');
    await k(page, 'p-text').fill('zzz');
    await check(lang + ' popup, sample only');
    await k(page, 'p-to').click();
    await check(lang + ' language picker');
    await page.keyboard.press('Escape');
    await k(page, 'xt-ptab-book').click();
    await check(lang + ' phrasebook');
    await k(page, 'xt-ptab-settings').click();
    await check(lang + ' settings');
    await k(page, 'xt-pop-x').click();
    await k(page, 'dv-puzzle').click();
    await check(lang + ' extensions menu');
    await k(page, 'dv-puzzle').click();
    await k(page, 'dv-tab-2').click();
    await check(lang + ' recipe');
    await k(page, 'dv-tab-3').click();
    await check(lang + ' product');
    await k(page, 'dv-tab-new').click();
    await check(lang + ' new tab');
  }
  // The stage as a visitor first sees it (narrower than the full-screen view).
  await page.locator('#stage-full').click();
  for (const lang of ['ar', 'en']) {
    await page.locator(`[data-preview-lang="${lang}"]`).click();
    await page.evaluate(() => window.Hawiya.preview.reset('translate'));
    await check(lang + ' stage: first');
    await k(page, 'mini').click();
    await check(lang + ' stage: bubble');
    await page.keyboard.press('Escape');
    await k(page, 'bar-orig').click();
    await check(lang + ' stage: the offer bar');
    await k(page, 'xt-action').click();
    await check(lang + ' stage: popup');
    await k(page, 'p-from').click();
    await check(lang + ' stage: picker');
    await page.keyboard.press('Escape');
    for (const i of ['book', 'settings']) {
      await k(page, 'xt-ptab-' + i).click();
      await check(lang + ' stage: popup tab ' + i);
    }
  }
  expect(seen.filter((s) => s[1].outside > 0 || s[1].sideways > 0)).toEqual([]);
  expect(errors).toEqual([]);
});

// The identity's extension look and pages (ext-shell, ext-pages; the kit, scenes/ext-kit.js): the default presets keep
// Jisr's look (above); the others change its key, popup, settings surface, in-page parts and right-click menu.
test('the default look: Jisr’s mark on a tile, the kit’s extensions menu opens the options page; a site turned off shows its original', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await expect(k(page, 'xt-action').locator('.xt-tile')).toHaveAttribute('data-icon', 'glyph-on-color');
  await expect(k(page, 'xt-action').locator('.tr-jmark')).toHaveCount(1);
  await expect(k(page, 'xt-action')).toHaveAttribute('aria-keyshortcuts', 'Alt+T');
  // The popup has the settings as its third tab, no gear, no site switch (siteToggle: the options page).
  await k(page, 'xt-action').click();
  await expect(k(page, 'xt-ptab-settings')).toHaveText(AR.pop.tabs[2]);
  await expect(k(page, 'xt-pop-settings')).toHaveCount(0);
  await expect(k(page, 'xt-site')).toHaveCount(0);
  await k(page, 'xt-pop-x').click();
  await k(page, 'dv-puzzle').click();
  await expect(scene(page, '.xt-extmenu')).toBeVisible();
  await k(page, 'xt-em-options').click();
  await expect(k(page, 'dv-url')).toHaveValue(AR.opt.url);
  await expect(scene(page, '.xt-options')).toContainText(AR.set.target);
  // The same settings as the popup's (keys «opt-…»); the sites, each with its switch.
  await k(page, 'opt-set-hover').click();
  await expect(k(page, 'opt-set-hover')).toHaveAttribute('aria-checked', 'true');
  await expect(k(page, 'xt-site-0')).toHaveAttribute('aria-checked', 'true');
  await k(page, 'xt-site-0').click();
  await expect(k(page, 'xt-site-0')).toHaveAttribute('aria-checked', 'false');
  // Off on the news site: its original, no bar, no small key, no Jisr item in the right-click menu.
  await k(page, 'dv-tab-1').click();
  await expect(block(page, 'p1')).toHaveAttribute('dir', 'ltr');
  expect(await shownText(page, 'p1')).toBe(para(EN, 'p1'));
  await expect(scene(page, '.tr-bar')).toHaveCount(0);
  await expect(k(page, 'mini')).toHaveCount(0);
  await block(page, 'p1').click({ button: 'right' });
  await expect(scene(page, '.xt-menu')).toBeVisible();
  await expect(scene(page, '.xt-menu')).not.toContainText(AR.cm[4]);
  await page.keyboard.press('Escape');
  // The recipe's site is still on: translated, with its bar.
  await k(page, 'dv-tab-2').click();
  await expect(scene(page, '.tr-bar')).toHaveAttribute('data-state', 'done');
  expect(errors).toEqual([]);
});

test('compact: the chip at the top of the page, one view with keys for the others, the options in a tab', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await choose(page, 'ext-shell', 'extshell-compact');
  await expect(scene(page, '.tr-bar')).toHaveCount(0);
  const chip = scene(page, '.tr-inrow .xt-chip');
  await expect(chip).toContainText(fill(AR.bar.done, { a: AR.langs.en, b: AR.langs.ar }));
  // The bubble and the small key stay in the page.
  await k(page, 'mini').click();
  await expect(bubble(page)).toBeVisible();
  await page.keyboard.press('Escape');
  await k(page, 'xt-in-orig').click();
  expect(await shownText(page, 'p1')).toBe(para(EN, 'p1'));
  await expect(chip).toContainText(AR.bar.offer);
  await k(page, 'xt-in-go').click();
  await expect(chip).toContainText(fill(AR.bar.done, { a: AR.langs.en, b: AR.langs.ar }));
  expect(await shownText(page, 'p1')).toBe(para(AR, 'p1'));
  // The popup: compact, the translate view first, keys for the phrasebook and the settings.
  await k(page, 'xt-action').click();
  await expect(scene(page, '.tr-pop')).toHaveAttribute('data-size', 'compact');
  await expect(k(page, 'p-text')).toBeFocused();
  await expect(scene(page, '.xt-ptabs')).toHaveCount(0);
  await k(page, 'xt-view-book').click();
  await expect(scene(page, '.tr-book-item')).toHaveCount(4);
  await k(page, 'xt-pop-back').click();
  await k(page, 'xt-view-settings').click();
  await expect(k(page, 'set-hover')).toBeVisible();
  // The right-click menu (pages medium): still Jisr's one item.
  await page.keyboard.press('Escape');
  await block(page, 'p2').click({ button: 'right' });
  await expect(scene(page, '[data-k="xt-ctx-4"][data-ext="true"]')).toHaveText(AR.cm[4]);
  expect(errors).toEqual([]);
});

test('side panel: the card at the window’s corner, a list of views, the settings in the side panel', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page, 'en');
  await choose(page, 'ext-shell', 'extshell-sidepanel');
  await expect(scene(page, '.tr-bar')).toHaveCount(0);
  const card = scene(page, '.xt-card');
  await expect(card).toContainText(fill(EN.bar.done, { a: EN.langs.ar, b: EN.langs.en }));
  await k(page, 'xt-in-orig').click();
  await expect(card).toContainText(EN.bar.offer);
  await expect(k(page, 'bar-always')).toBeVisible();
  // Closed, the card stays away on this page until it is opened again.
  await card.locator('[data-k="xt-in-x"]').click();
  await expect(card).toHaveCount(0);
  // The popup: wide, a list of the views (no settings among them), a gear for the side panel.
  await k(page, 'xt-action').click();
  await expect(scene(page, '.tr-pop')).toHaveAttribute('data-size', 'wide');
  await expect(k(page, 'xt-view-translate')).toBeVisible();
  await expect(k(page, 'xt-view-settings')).toHaveCount(0);
  await k(page, 'xt-view-book').click();
  await expect(scene(page, '.tr-book-item')).toHaveCount(4);
  await k(page, 'xt-pop-settings').click();
  const side = scene(page, '.xt-side');
  await expect(side).toBeVisible();
  await expect(side).toContainText(EN.set.target);
  await k(page, 'set-bubble').click();
  await expect(k(page, 'set-bubble')).toHaveAttribute('aria-checked', 'false');
  await k(page, 'xt-side-x').click();
  await expect(side).toHaveCount(0);
  // The extensions menu opens the side panel; no options page with this look.
  await k(page, 'dv-puzzle').click();
  await expect(k(page, 'xt-em-options')).toHaveCount(0);
  await k(page, 'xt-em-side').click();
  await expect(side).toBeVisible();
  expect(errors).toEqual([]);
});

test('simple: the Safari-like browser, a letter key, nothing inside the page; the right-click item opens the popup', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await choose(page, 'ext-shell', 'extshell-simple');
  await expect(scene(page, '.xt-browser')).toHaveAttribute('data-xt-look', 'safari');
  await expect(k(page, 'xt-action').locator('.xt-letter')).toHaveText(AR.name.charAt(0));
  await expect(scene(page, '.tr-bar')).toHaveCount(0);
  await expect(scene(page, '.tr-inrow')).toHaveCount(0);
  await expect(scene(page, '.xt-card')).toHaveCount(0);
  await expect(k(page, 'mini')).toHaveCount(0);
  await expect(scene(page, '.tr-tip')).toHaveCount(0);
  // The settings have no switches for in-page parts.
  await k(page, 'xt-action').click();
  await k(page, 'xt-view-settings').click();
  await expect(k(page, 'set-target')).toBeVisible();
  await expect(k(page, 'set-hover')).toHaveCount(0);
  await page.keyboard.press('Escape');
  // A selection: no bubble; the right-click item puts the sentence in the popup.
  const pt = await wordPoint(page, 'p2', 0, 'الفارق');
  await page.mouse.dblclick(pt.x, pt.y);
  await expect(bubble(page)).toHaveCount(0);
  await page.mouse.click(pt.x, pt.y, { button: 'right' });
  await k(page, 'xt-ctx-4').click();
  await expect(scene(page, '.tr-pop')).toBeVisible();
  await expect(k(page, 'p-text')).toBeFocused();
  await expect(k(page, 'p-text')).not.toHaveValue('');
  expect(errors).toEqual([]);
});

test('pages full: Jisr’s submenu, the address keyword, the site switch in the popup; removed: the survey, then installed again with the welcome', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page, 'en');
  await choose(page, 'ext-pages', 'extpages-full');
  // The right-click menu: Jisr's name with both items.
  await block(page, 'p2').click({ button: 'right' });
  await k(page, 'xt-ctx-ext').click();
  await expect(scene(page, '.xt-sub')).toContainText(EN.cm[4]);
  await expect(scene(page, '.xt-sub')).toContainText(EN.cm[6]);
  await k(page, 'xt-sub-1').click();
  await expect(scene(page, '.tr-bar')).toHaveAttribute('data-state', 'offer');
  // The address field: Jisr's keyword, a space, a sample phrase: its translation is the first suggestion.
  await k(page, 'dv-url').fill(EN.omni.keyword);
  await k(page, 'dv-url').press('Space');
  await page.keyboard.type(AR.phrases[5]);
  await expect(scene(page, '.xt-sugs')).toContainText(EN.phrases[5]);
  await page.keyboard.press('Enter');
  await expect(scene(page, '.tr-pop')).toBeVisible();
  await expect(scene(page, '.tr-out')).toHaveText(EN.phrases[5]);
  // The site switch is in the popup too (siteToggle both): off, the page shows its original and no bar.
  await k(page, 'xt-site').click();
  await expect(k(page, 'xt-site')).toHaveAttribute('aria-checked', 'false');
  await expect(scene(page, '.tr-bar')).toHaveCount(0);
  await k(page, 'xt-site').click();
  await k(page, 'xt-pop-x').click();
  // Remove (asked first): the goodbye survey; Jisr's key goes, the pages show their original.
  await k(page, 'dv-puzzle').click();
  await k(page, 'xt-em-remove').click();
  await k(page, 'xt-ask-yes').click();
  await expect(k(page, 'xt-action')).toHaveCount(0);
  await expect(scene(page, '.xt-bye')).toHaveAttribute('data-kind', 'survey');
  await k(page, 'xt-why-1').check();
  await k(page, 'xt-why-send').click();
  await expect(scene(page, '.xt-bye')).toContainText(KIT.en.bye.sent);
  await k(page, 'dv-tab-1').click();
  await expect(scene(page, '.tr-bar')).toHaveCount(0);
  await expect(block(page, 'p1')).toHaveAttribute('dir', 'rtl');
  // Installed again: the permissions explained, the browser's dialog, then the welcome page (unpinned at first).
  await k(page, 'dv-tab-4').click();
  await k(page, 'xt-bye-again').click();
  await k(page, 'xt-explain-go').click();
  await k(page, 'xt-inst-add').click();
  await expect(scene(page, '.xt-welcome')).toBeVisible();
  await expect(k(page, 'xt-action')).toHaveCount(0);
  await k(page, 'xt-step-pin').click();
  await expect(k(page, 'xt-action')).toBeVisible();
  await k(page, 'xt-step-try').click();
  await expect(scene(page, '.tr-bar')).toHaveAttribute('data-state', 'done');
  expect(errors).toEqual([]);
});

test('pages light: removed with no goodbye page, added again with no welcome (toasts say it)', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  await choose(page, 'ext-pages', 'extpages-light');
  await k(page, 'dv-puzzle').click();
  await k(page, 'xt-em-remove').click();
  await k(page, 'xt-ask-yes').click();
  await expect(toast(page)).toHaveText(AR.toasts.removed);
  await expect(scene(page, '.dv-tab')).toHaveCount(3);
  await expect(k(page, 'xt-action')).toHaveCount(0);
  await k(page, 'dv-puzzle').click();
  await expect(scene(page, '.xt-extmenu')).toContainText(KIT.ar.none);
  expect(errors).toEqual([]);
});

test('at 375 px the other looks fit: the compact popup, the card, the side panel, the options and goodbye pages', async ({
  page
}) => {
  test.setTimeout(120000);
  const errors = watchErrors(page);
  await open(page, 'ar', { width: 375, height: 800 });
  const seen = [];
  const check = async (what) => seen.push([what, await fits(page)]);
  for (const lang of ['ar', 'en']) {
    await page.locator(`[data-preview-lang="${lang}"]`).click();
    await choose(page, 'ext-shell', 'extshell-compact');
    await page.evaluate(() => window.Hawiya.preview.reset('translate'));
    await check(lang + ' compact: the chip');
    await k(page, 'xt-action').click();
    await check(lang + ' compact popup');
    await k(page, 'xt-view-settings').click();
    await check(lang + ' compact settings');
    await page.keyboard.press('Escape');
    await k(page, 'dv-puzzle').click();
    await check(lang + ' extensions menu');
    await k(page, 'xt-em-options').click();
    await check(lang + ' options page');
    await choose(page, 'ext-shell', 'extshell-sidepanel');
    await k(page, 'dv-tab-1').click();
    await check(lang + ' the card');
    await k(page, 'xt-action').click();
    await check(lang + ' the list of views');
    await k(page, 'xt-pop-settings').click();
    await check(lang + ' side panel');
    await k(page, 'xt-side-x').click();
    await choose(page, 'ext-pages', 'extpages-full');
    await block(page, 'p2').click({ button: 'right' });
    await k(page, 'xt-ctx-ext').click();
    await check(lang + ' submenu');
    await page.keyboard.press('Escape');
    await page.keyboard.press('Escape');
    await k(page, 'dv-puzzle').click();
    await k(page, 'xt-em-remove').click();
    await k(page, 'xt-ask-yes').click();
    await check(lang + ' goodbye survey');
    await choose(page, 'ext-shell', 'extshell-standard');
    await choose(page, 'ext-pages', 'extpages-medium');
  }
  expect(seen.filter((s) => s[1].outside > 0 || s[1].sideways > 0)).toEqual([]);
  expect(errors).toEqual([]);
});
