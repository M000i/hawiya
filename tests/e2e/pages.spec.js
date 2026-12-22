// From page to page (phase 9, batch 3): the pack's own code, run as DESIGN.md gives it on a small shop of HTML pages and
// in a small app, and the same move in the preview's examples. What matters most: the picture grows into its page and
// goes back to its own card, Back brings the list as it was, and without motion the page is simply there.
'use strict';
const path = require('path');
const { pathToFileURL } = require('url');
const { test, expect } = require('./stage-test');

const build = require('../../tools/build.js');
const resolve = require('../../picker/js/core/resolve.js');
const generate = require('../../picker/js/core/generate.js');
const DATA = build.select(build.load(path.join(__dirname, '../../library'))).data;
const PAGE = pathToFileURL(path.join(__dirname, '../../picker/index.html')).href;

function watchErrors(page) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error' && !/fonts\.googleapis|ERR_|net::|Failed to load/.test(m.text())) errors.push(m.text());
  });
  return errors;
}

/* ---------- the pack ---------- */

const PACK = (() => {
  const ready = DATA.identities.find((i) => i.id === 'clean-store');
  const selections = {};
  for (const e of resolve.ELEMENTS) if (ready.templates[e]) selections[e] = { template: ready.templates[e] };
  selections.motion = { template: 'motion-medium' };
  const id = resolve.resolve({ name: 'x', project: { type: 'website' }, selections }, DATA);
  const md = generate.designMd(id);
  const all = md.slice(md.indexOf("### The website's own motion"));
  const own = all.slice(all.indexOf('### From page to page'));
  const blocks = (text, lang) =>
    [...text.matchAll(new RegExp('```' + lang + '\\n([\\s\\S]*?)```', 'g'))].map((m) => m[1]);
  const [both, html, app, move] = blocks(own, 'js');
  return {
    css: generate.valueFiles(id)['tokens.css'].replace(/@import[^;]*;/g, '') + blocks(own, 'css')[0],
    time: /const time = [\s\S]*?\n};/.exec(blocks(all, 'js')[0])[0],
    both,
    html,
    app,
    move
  };
})();
const COLORS = ['teal', 'tomato', 'goldenrod', 'navy', 'purple', 'green', 'brown', 'gray'];
const svg = (i, w, h) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="${COLORS[i]}"/></svg>`;
const card = (i) =>
  `<article data-card data-id="p${i}"><a href="/p/${i}"><span class="card-picture"><img src="/i/${i}-300-300.svg" alt="" width="300" height="300" loading="lazy"></span><h3>منتج ${i}</h3></a></article>`;
const BODY = {
  list: (odd) =>
    `<a href="/?kind=odd" id="odd">فردي</a><h1 tabindex="-1">القائمة</h1><div class="grid">${COLORS.map((c, i) => (odd && !(i % 2) ? '' : card(i))).join('')}</div>`,
  product: (i) =>
    `<div class="card-picture" data-opened style="inline-size: 800px"><img src="/i/${i}-800-600.svg" alt="" width="800" height="600"></div><h1 tabindex="-1">منتج ${i}</h1><div class="grid">${card((i + 1) % 8)}${card((i + 7) % 8)}</div>`,
  step: (n) => `<div data-step="${n}"><h1 tabindex="-1">خطوة ${n}</h1><a href="/s/${n + 1}">التالي</a></div>`
};
const bodyOf = (url) => {
  const m = /^\/([ps])\/(\d)/.exec(url);
  return !m ? BODY.list() : m[1] === 'p' ? BODY.product(Number(m[2])) : BODY.step(Number(m[2]));
};
const shell = (url, dir, head, body) => `<!doctype html><html lang="${dir === 'rtl' ? 'ar' : 'en'}" dir="${dir}">
<head><meta charset="utf-8"><title>${url}</title><style>${PACK.css}
:root { --way: 1; } [dir="rtl"] { --way: -1; }
* { box-sizing: border-box; } body { margin: 0; } .hw-header { position: sticky; inset-block-start: 0; block-size: 64px; background: #eee; }
.card-picture { display: block; overflow: hidden; } main { overflow-x: clip; } [hidden] { display: none; } .grid { display: grid; grid-template-columns: repeat(3, 300px); gap: 24px; } img { display: block; }</style>${head}</head>
<body><header class="hw-header"><a href="/">الرئيسية</a> <a href="/s/1">الشراء</a></header><main id="page">${body}</main></body></html>`;

// What the transition of the page that arrives is made of, read once it is ready.
const SPY = () => {
  const read = (t) =>
    t.ready.then(
      () => {
        const list = document.getAnimations().filter((a) => a.effect && a.effect.pseudoElement);
        const group = list.find((a) => a.effect.pseudoElement === '::view-transition-group(opened)');
        const first = group && group.effect.getKeyframes()[0];
        const slide = list.find((a) => a.animationName === 'page-in');
        window.seen = {
          names: [...new Set(list.map((a) => /\((.*)\)/.exec(a.effect.pseudoElement)[1]))].sort(),
          from: first ? [parseFloat(first.width), parseFloat(first.height)] : null,
          slide: slide ? parseFloat(slide.effect.getKeyframes()[0].translate) : 0
        };
      },
      () => (window.seen = { names: ['skipped'] })
    );
  window.addEventListener('pagereveal', (e) => (e.viewTransition ? read(e.viewTransition) : (window.seen = null)));
  const start = document.startViewTransition;
  if (start)
    document.startViewTransition = function (f) {
      const t = start.call(document, f);
      read(t);
      return t;
    };
};
async function shop(page, kind, dir = 'rtl') {
  await page.setViewportSize({ width: 1200, height: 800 });
  await page.addInitScript(SPY);
  await page.route('http://shop.test/**', (route) => {
    const url = new URL(route.request().url()).pathname;
    const picture = /^\/i\/(\d)-(\d+)-(\d+)/.exec(url);
    if (picture)
      return route.fulfill({ contentType: 'image/svg+xml', body: svg(...picture.slice(1).map((x) => Number(x))) });
    const code =
      kind === 'html'
        ? PACK.both + PACK.html
        : `${PACK.time}\n${PACK.both}\n${PACK.app}\n${PACK.move}
const COLORS = ${JSON.stringify(COLORS)}; const card = ${card};
const pages = { p: ${BODY.product}, s: ${BODY.step}, list: ${BODY.list} };
const draw = () => { const m = /^\\/([ps])\\/(\\d)/.exec(location.pathname); document.querySelector('#page').innerHTML = m ? pages[m[1]](Number(m[2])) : pages.list(/kind=odd/.test(location.search)); };
document.addEventListener('click', (e) => { const a = e.target.closest('a'); if (!a) return; e.preventDefault(); history.pushState({ key: String(performance.now()) }, '', a.href); turnPage(draw); });
addEventListener('popstate', () => turnPage(draw, { back: true }));`;
    return route.fulfill({
      contentType: 'text/html',
      body: shell(url, dir, `<script>${code}</script>`, bodyOf(url))
    });
  });
  await page.goto('http://shop.test/');
}
const seen = async (page, url) => {
  await page.waitForURL('**' + url);
  await page.waitForFunction(() => window.seen !== undefined);
  const s = await page.evaluate(() => window.seen);
  // Until it is over: the names are taken away again, so the next one starts clean.
  await page.waitForFunction(
    () =>
      !document.querySelector('[style*="view-transition"]') &&
      !document.getAnimations().some((a) => a.effect && a.effect.pseudoElement)
  );
  await page.evaluate(() => delete window.seen);
  return s;
};

for (const kind of ['html', 'app'])
  test(`${kind}: the card's picture grows into its page, and goes back into the same card, the list where it was`, async ({
    page
  }) => {
    const errors = watchErrors(page);
    await shop(page, kind);
    await page.evaluate(() => {
      window.scrollTo(0, 320);
      delete window.seen;
    });
    await page.locator('a[href="/p/4"] h3').click();
    const open = await seen(page, '/p/4');
    expect(open.names).toEqual(['header', 'opened', 'root']);
    expect(open.from).toEqual([300, 300]);
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
    if (kind === 'app') await expect(page.locator('h1')).toBeFocused();

    await page.goBack();
    const back = await seen(page, '/');
    expect(back.names).toEqual(['header', 'opened', 'root']);
    expect(back.from).toEqual([800, 600]);
    expect(await page.evaluate(() => window.scrollY)).toBe(320);
    if (kind === 'app') await expect(page.locator('a[href="/p/4"]')).toBeFocused();

    // A page that no card opened: the short fade alone, with the header in its place.
    await page.locator('a[href="/s/1"]').click();
    expect((await seen(page, '/s/1')).names).toEqual(['header', 'root']);
    expect(errors).toEqual([]);
  });

for (const kind of ['html', 'app'])
  test(`${kind}: Back from one product to another that shows it: its picture goes into its own card, not the other way`, async ({
    page
  }) => {
    await shop(page, kind);
    await page.goto('http://shop.test/p/2');
    await page.evaluate(() => delete window.seen);
    await page.evaluate(() => document.querySelector('.grid').scrollIntoView({ block: 'end' }));
    await page.locator('a[href="/p/3"] h3').click();
    expect((await seen(page, '/p/3')).from).toEqual([300, 300]);
    // Product 3 shows product 2 among its own cards, and in the window.
    await page.evaluate(() => window.scrollTo(0, 260));
    await page.goBack();
    expect((await seen(page, '/p/2')).from).toEqual([800, 600]);
  });

test('app: a filter in the address moves the things of the list alone; Back from a product brings the filtered list, where it was', async ({
  page
}) => {
  const errors = watchErrors(page);
  await shop(page, 'app');
  await page.evaluate(() => delete window.seen);
  await page.locator('#odd').click();
  await expect(page.locator('article')).toHaveCount(4);
  expect(await page.evaluate(() => window.seen)).toBe(undefined);
  // What stays moves; and the list does not jump to its top, nor does the focus leave for the title.
  await expect(page.locator('h1')).not.toBeFocused();
  await page.evaluate(() => {
    window.scrollTo(0, 90);
    document.querySelector('a[href="/p/3"]').click(); // not by the pointer, which first scrolls it into view
  });
  await seen(page, '/p/3');
  await page.goBack();
  expect((await seen(page, '/?kind=odd')).from).toEqual([800, 600]);
  await expect(page.locator('article')).toHaveCount(4);
  expect(await page.evaluate(() => window.scrollY)).toBe(90);
  await expect(page.locator('a[href="/p/3"]')).toBeFocused();
  expect(errors).toEqual([]);
});

test('quick hands: two presses at once, or Back in the middle, end at the right page with nothing left behind', async ({
  page
}) => {
  for (const kind of ['html', 'app']) {
    const errors = watchErrors(page);
    await page.unrouteAll();
    await shop(page, kind);
    await page.evaluate((app) => {
      const second = () => document.querySelector('.hw-header a[href="/s/1"]').click();
      document.querySelector('a[href="/p/1"]').click();
      // In an app in the middle of the move; a page of HTML may be gone by then, and the second press with it.
      if (app) setTimeout(second, 30);
      else second();
    }, kind === 'app');
    await expect(page.locator('h1')).toHaveText('خطوة 1');
    await page.locator('.hw-header a[href="/"]').click();
    await page.locator('a[href="/p/4"] h3').click();
    await page.goBack({ waitUntil: 'commit' });
    await expect(page.locator('h1')).toHaveText('القائمة');
    await page.waitForFunction(
      () =>
        !document.querySelector('[style*="view-transition"]') &&
        !document.documentElement.dataset.way &&
        !document.getAnimations().some((a) => a.effect && a.effect.pseudoElement)
    );
    expect(new URL(page.url()).pathname).toBe('/');
    expect(errors, kind).toEqual([]);
  }
});

for (const kind of ['html', 'app'])
  test(`${kind}: a press in the middle of the move ends it, and reaches what is under it`, async ({ page }) => {
    const errors = watchErrors(page);
    await shop(page, kind);
    const link = await page.locator('.hw-header a[href="/s/1"]').boundingBox();
    const spot = [link.x + link.width / 2, link.y + link.height / 2];
    for (const wait of [60, 160, 260]) {
      await page.locator('a[href="/p/2"] h3').click();
      await expect(page.locator('h1')).toHaveText('منتج 2');
      await page.waitForTimeout(wait);
      await page.mouse.click(...spot);
      await expect(page.locator('h1')).toHaveText('خطوة 1');
      await page.locator('.hw-header a[href="/"]').click();
      await expect(page.locator('h1')).toHaveText('القائمة');
    }
    expect(errors).toEqual([]);
  });

test('app: each step of the history has its own place, also where one address comes twice', async ({ page }) => {
  await shop(page, 'app');
  await page.evaluate(() => window.scrollTo(0, 120));
  await page.evaluate(() => document.querySelector('a[href="/p/1"]').click());
  await expect(page.locator('h1')).toHaveText('منتج 1');
  await page.evaluate(() => document.querySelector('.hw-header a[href="/"]').click());
  await expect(page.locator('h1')).toHaveText('القائمة');
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  await page.goBack();
  await expect(page.locator('h1')).toHaveText('منتج 1');
  await page.goBack();
  await expect(page.locator('h1')).toHaveText('القائمة');
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(120);
});

for (const [dir, sign] of [
  ['rtl', -1],
  ['ltr', 1]
])
  test(`the steps of a checkout in ${dir}: the next one comes from the side the text goes to, the one before from the other`, async ({
    page
  }) => {
    for (const kind of ['html', 'app']) {
      await page.unrouteAll();
      await shop(page, kind, dir);
      await page.evaluate(() => delete window.seen);
      await page.locator('a[href="/s/1"]').click();
      expect((await seen(page, '/s/1')).slide, kind).toBe(0);
      await page.locator('a[href="/s/2"]').click();
      expect(Math.sign((await seen(page, '/s/2')).slide), kind + ' next').toBe(sign);
      await page.goBack();
      expect(Math.sign((await seen(page, '/s/1')).slide), kind + ' back').toBe(-sign);
    }
  });

test('less motion, pages of HTML: the page is simply there', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await shop(page, 'html');
  await page.locator('a[href="/p/1"] h3').click();
  await page.waitForURL('**/p/1');
  expect(await page.evaluate(() => window.seen)).toBe(null);
});

for (const without of [false, true])
  test(`${without ? 'a browser without it' : 'less motion'}, in an app: the page changes at once, with the same place and focus`, async ({
    page
  }) => {
    const errors = watchErrors(page);
    if (without) await page.addInitScript(() => delete window.Document.prototype.startViewTransition);
    else await page.emulateMedia({ reducedMotion: 'reduce' });
    await shop(page, 'app');
    expect(await page.evaluate(() => 'startViewTransition' in document)).toBe(!without);
    await page.evaluate(() => {
      window.scrollTo(0, 320);
      delete window.seen;
    });
    await page.locator('a[href="/p/4"] h3').click();
    await expect(page.locator('h1')).toHaveText('منتج 4');
    await expect(page.locator('h1')).toBeFocused();
    await page.goBack();
    await expect(page.locator('a[href="/p/4"]')).toBeFocused();
    expect(await page.evaluate(() => [window.scrollY, window.seen])).toEqual([320, undefined]);
    expect(errors).toEqual([]);
  });

// Safari gives a pressed link no focus, and then draws the outline around whatever a script puts the focus on.
test('in an app: after a press the title takes the focus without an outline, after a key with one', async ({
  page
}) => {
  await shop(page, 'app');
  const outlined = (selector) =>
    page.locator(selector).evaluate((n) => [n === document.activeElement, n.matches(':focus-visible')]);
  await page.locator('a[href="/p/1"] h3').click();
  await expect(page.locator('h1')).toHaveText('منتج 1');
  await expect(page.locator('h1')).toBeFocused();
  expect(await outlined('h1')).toEqual([true, false]);
  await page.goBack();
  await expect(page.locator('a[href="/p/1"]')).toBeFocused();
  expect(await outlined('a[href="/p/1"]')).toEqual([true, false]);
  await page.keyboard.press('Enter');
  await expect(page.locator('h1')).toHaveText('منتج 1');
  await expect(page.locator('h1')).toBeFocused();
  expect(await outlined('h1')).toEqual([true, true]);
});

test('inside a page: what stays goes from its old place to its new one, also in the middle of a move', async ({
  page
}) => {
  await shop(page, 'app');
  const steps = await page.evaluate(() => {
    const box = document.querySelector('.grid');
    const at = (id) => {
      const r = box.querySelector(`[data-id="${id}"]`).getBoundingClientRect();
      return [Math.round(r.left), Math.round(r.top)];
    };
    const all = [...box.children];
    const odd = () => box.replaceChildren(...all.filter((n, i) => i % 2));
    const every = () => box.replaceChildren(...all);
    const hold = (part) => {
      for (const a of document.getAnimations()) {
        a.pause();
        a.currentTime = a.effect.getTiming().duration * part;
      }
    };
    const before = at('p3');
    // eslint-disable-next-line no-undef
    rearrange(box, odd);
    hold(0);
    const start = at('p3');
    hold(0.5);
    const middle = at('p3');
    // eslint-disable-next-line no-undef
    rearrange(box, every);
    hold(0);
    const again = at('p3');
    // p0 is new here: it does not fly, it fades in.
    const fresh = box.querySelector('[data-id="p0"]').getAnimations()[0].effect.getKeyframes()[0];
    for (const a of document.getAnimations()) a.finish();
    return { before, start, middle, again, end: at('p3'), fresh: [fresh.opacity, fresh.translate] };
  });
  expect(steps.start).toEqual(steps.before);
  expect(steps.middle).not.toEqual(steps.before);
  expect(steps.again).toEqual(steps.middle);
  expect(steps.end).toEqual(steps.before);
  expect(steps.fresh).toEqual(['0', undefined]);
});

test('inside a page: things a filter only hides do not fly in from the corner; a wide one on its way does not widen the page', async ({
  page
}) => {
  await shop(page, 'app');
  const seen = await page.evaluate(() => {
    const box = document.querySelector('.grid');
    const first = box.children[0];
    /* eslint-disable no-undef */
    rearrange(box, () => (first.hidden = true));
    const hidden = first.getAnimations().length;
    for (const a of document.getAnimations()) a.finish();
    rearrange(box, () => (first.hidden = false));
    const frames = first.getAnimations()[0].effect.getKeyframes()[0];
    for (const a of document.getAnimations()) a.finish();
    rearrange(box, () => (box.style.gridTemplateColumns = '1fr'));
    /* eslint-enable no-undef */
    for (const a of document.getAnimations()) (a.pause(), (a.currentTime = 1));
    return {
      hidden,
      back: [frames.opacity, frames.translate],
      wide: document.documentElement.scrollWidth - window.innerWidth
    };
  });
  expect(seen.hidden).toBe(0);
  expect(seen.back).toEqual(['0', undefined]);
  expect(seen.wide).toBeLessThanOrEqual(0);
});

test('inside a page: a thing still fading in goes on from there; a picture goes to its new size; what leaves fades in its place', async ({
  page
}) => {
  await shop(page, 'app');
  const seen = await page.evaluate(async () => {
    const box = document.querySelector('.grid');
    const all = [...box.children];
    const odd = () => box.replaceChildren(...all.filter((n, i) => i % 2));
    const every = () => box.replaceChildren(...all);
    const hold = (part) => {
      for (const a of document.getAnimations()) {
        a.pause();
        a.currentTime = a.effect.getTiming().duration * part;
      }
    };
    const shown = (n) => Number(getComputedStyle(n).opacity).toFixed(2);
    const at = (n) => [n.getBoundingClientRect().left, n.getBoundingClientRect().top].map(Math.round);
    const place = at(all[0]);
    /* eslint-disable no-undef */
    rearrange(box, odd);
    const copy = [...box.querySelectorAll('[inert]')].pop(); // the last one in is the first one there
    const left = {
      at: at(copy),
      place,
      link: copy.matches('[data-card], [data-id]'),
      number: box.querySelectorAll('[inert]').length
    };
    for (const a of document.getAnimations()) a.finish();
    await new Promise((r) => setTimeout(r, 50));
    left.after = box.querySelectorAll('[inert]').length;
    rearrange(box, every);
    hold(0.4);
    const middle = shown(all[0]);
    rearrange(box, () => box.classList.toggle('again'));
    hold(0);
    const fade = [middle, shown(all[0])];
    for (const a of document.getAnimations()) a.finish();
    const picture = all[3].querySelector('.card-picture');
    const size = () =>
      [picture.getBoundingClientRect(), at(picture)].flatMap((r) => (r.width ? Math.round(r.width) : r));
    const before = size();
    rearrange(box, () => (box.style.gridTemplateColumns = '120px'));
    /* eslint-enable no-undef */
    hold(0);
    const start = size();
    for (const a of document.getAnimations()) a.finish();
    return { left, fade, before, start, end: size() };
  });
  expect(seen.left.at).toEqual(seen.left.place);
  expect([seen.left.link, seen.left.number, seen.left.after]).toEqual([false, 3, 0]); // the fourth was below the window
  expect(Number(seen.fade[0])).toBeGreaterThan(0.1);
  expect(seen.fade[1]).toBe(seen.fade[0]);
  expect(seen.start).toEqual(seen.before);
  expect(seen.end[0]).toBeLessThan(seen.before[0]);
});

/* ---------- the preview ---------- */

const S = (page, css) => page.locator(`#preview .scene ${css}`);
const k = (page, key) => page.locator(`#preview [data-k="${key}"]`).first();
// No picture on its way is left. Asked in the page: right after an animation ends, `toHaveCount` sometimes never answers
// (the page itself does, and runs nothing).
const gone = (page) =>
  page.waitForFunction(() => {
    const root = [...document.querySelectorAll('#preview, #preview *')].map((n) => n.shadowRoot).find(Boolean);
    return !root.querySelector('.hw-grow');
  });
// Every move made by the examples is written down, and held at `window.hold` of its time when that is set.
async function example(page, scene, o = {}) {
  await page.setViewportSize({ width: o.width || 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: o.still ? 'reduce' : 'no-preference' });
  await page.route('https://fonts.googleapis.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'text/css', body: '' })
  );
  await page.addInitScript(() => {
    const animate = window.Element.prototype.animate;
    window.moves = [];
    window.Element.prototype.animate = function (frames, how) {
      const a = animate.call(this, frames, how);
      const grown = !!this.closest('.hw-grow');
      window.moves.push({ grown, id: this.getAttribute('data-move'), step: this.hasAttribute('data-step'), frames });
      if (window.hold !== undefined) {
        a.pause();
        a.currentTime = how.duration * window.hold;
      }
      return a;
    };
  });
  await page.goto(PAGE);
  await page.locator('#project-type').selectOption('website');
  await page.locator(`[data-preview-scene="${scene}"]`).click();
  await expect(S(page, '[data-page="home"]')).toBeVisible();
  if (o.lang === 'en') {
    await page.evaluate(() => window.Hawiya.preview.setLang('en'));
    await expect(page.locator('#preview .scene')).toHaveAttribute('dir', 'ltr');
  }
  await page.evaluate(() => (window.moves = []));
}
const moves = (page) => page.evaluate(() => window.moves.splice(0));
const top = (page) => page.evaluate(() => Math.round(document.querySelector('.stage-window').scrollTop));
const boxOf = (loc) =>
  loc.evaluate((n) => {
    const r = n.getBoundingClientRect();
    return [r.left, r.top, r.width, r.height].map(Math.round);
  });

for (const [scene, cards, picture, press, crumb] of [
  ['store', '.st-card', '[data-opens]', '.st-card-name', 'crumb-home'],
  ['blog', '.bl-row', '[data-opens]', '[data-title]', 'crumb-home'],
  ['site', '.sc-post', '[data-opens]', 'strong', 'crumb-home']
])
  for (const lang of ['ar', 'en'])
    test(`${scene} (${lang}): the picture of the card grows into its page, and returns to the card with its place and focus`, async ({
      page
    }) => {
      const errors = watchErrors(page);
      await example(page, scene, { lang });
      const c = S(page, cards).nth(1);
      await c.scrollIntoViewIfNeeded();
      const place = await top(page);
      const small = await boxOf(c.locator(picture));
      await page.evaluate(() => (window.hold = 0));
      await c.locator(press).first().click();
      await expect(S(page, '.hw-grow > * > *')).toHaveCount(1);
      // It starts where the card's picture was (a card under the pointer is a few pixels higher), and covers it.
      const start = await boxOf(S(page, '.hw-grow > * > *'));
      const mid = (b) => [b[0] + b[2] / 2, b[1] + b[3] / 2];
      expect(Math.abs(mid(start)[0] - mid(small)[0])).toBeLessThan(8);
      expect(Math.abs(mid(start)[1] - mid(small)[1])).toBeLessThan(12);
      expect(start[2]).toBeGreaterThanOrEqual(small[2] - 2);
      expect(start[3]).toBeGreaterThanOrEqual(small[3] - 2);
      expect(await top(page)).toBe(0);
      // It ends in the page's own picture, and leaves nothing behind.
      await page.evaluate(() => {
        delete window.hold;
        const root = [...document.querySelectorAll('#preview, #preview *')].map((n) => n.shadowRoot).find(Boolean);
        for (const a of root.querySelector('.hw-grow > * > *').getAnimations()) a.finish();
      });
      await gone(page);
      expect(await S(page, '[data-opened]').evaluate((n) => window.getComputedStyle(n).visibility)).toBe('visible');
      expect((await moves(page)).filter((m) => m.grown)).toHaveLength(1);
      await k(page, crumb).click();
      await expect(S(page, '[data-page="home"]')).toBeVisible();
      expect(await top(page)).toBe(place);
      expect((await moves(page)).filter((m) => m.grown)).toHaveLength(1);
      await gone(page);
      const focus = await S(page, cards)
        .nth(1)
        .evaluate((n) => {
          const a = n.getRootNode().activeElement;
          return n === a || n.contains(a);
        });
      expect(focus).toBe(true);
      expect(errors).toEqual([]);
    });

test('the store: a sort and the other view move the products, the tabs move their mark, and nothing else does', async ({
  page
}) => {
  await example(page, 'store');
  await S(page, '.st-card-name').first().click();
  await k(page, 'crumb-cat').click();
  await expect(S(page, '.st-grid .st-card')).toHaveCount(4);
  await moves(page);
  await k(page, 'sort').selectOption('2');
  const sorted = await moves(page);
  expect(sorted.filter((m) => m.frames.translate).length).toBeGreaterThan(0);
  expect(sorted.every((m) => /^item-/.test(m.id))).toBe(true);
  // The other view: the picture of a card goes to its new size with it.
  await k(page, 'view-list').click();
  const list = await moves(page);
  expect(list.filter((m) => m.frames.scale && m.frames.scale[0] !== m.frames.scale[1]).length).toBeGreaterThan(0);
  await k(page, 'view-grid').click();
  await moves(page);
  // A press that changes no list moves nothing.
  await S(page, '.st-heart').first().click();
  expect(await moves(page)).toEqual([]);
  await S(page, '.st-card-name').first().click();
  await expect(S(page, '[data-page="product"]')).toBeVisible();
  await moves(page);
  await k(page, 'tab-1').click();
  const tabs = await moves(page);
  expect(tabs.map((m) => m.id)).toEqual(['tab-mark']);
  expect(parseFloat(tabs[0].frames.translate[0])).toBeGreaterThan(0); // from the tab on its right, in Arabic
});

test('the office: a filter of the articles; what leaves fades where it was, behind the others, and is gone', async ({
  page
}) => {
  await example(page, 'site');
  await k(page, 'nav-blog').click();
  await S(page, '.sc-post').first().scrollIntoViewIfNeeded();
  await page.evaluate(() => document.querySelector('.stage-window').scrollBy(0, 250));
  const place = await boxOf(S(page, '[data-move="post-0"]'));
  await moves(page);
  await page.evaluate(() => (window.hold = 0.2));
  await k(page, 'cat-2').evaluate((n) => n.click());
  await expect(S(page, '[data-move="post-0"]')).toHaveCount(0);
  await expect(S(page, '.hw-grow.is-under')).not.toHaveCount(0);
  const left = await boxOf(S(page, '.hw-grow.is-under > * > *').last());
  expect(Math.abs(left[0] - place[0]) + Math.abs(left[1] - place[1])).toBeLessThan(2);
  const made = await moves(page);
  expect(made.some((m) => m.grown && m.frames.opacity && Number(m.frames.opacity[1]) === 0)).toBe(true);
  await page.evaluate(() => {
    delete window.hold;
    const root = [...document.querySelectorAll('#preview, #preview *')].map((n) => n.shadowRoot).find(Boolean);
    for (const n of root.querySelectorAll('.hw-grow > * > *')) for (const a of n.getAnimations()) a.finish();
  });
  await gone(page);
});

test('the store: a step of the checkout comes from the left in Arabic, and the one before it from the right', async ({
  page
}) => {
  await example(page, 'store');
  await page.evaluate(() => window.Hawiya.preview.visit('store', 'checkout'));
  await expect(S(page, '[data-page="checkout"]')).toBeVisible();
  await moves(page);
  for (const [field, words] of [
    ['name', 'نورة العتيبي'],
    ['phone', '0501234567'],
    ['district', 'الروضة'],
    ['street', 'شارع التحلية']
  ])
    await k(page, 'co-' + field).fill(words);
  await k(page, 'co-next').click();
  await expect(S(page, '[data-step="1"]')).toBeVisible();
  const next = (await moves(page)).filter((m) => m.step);
  expect(next).toHaveLength(1);
  expect(parseFloat(next[0].frames.translate[0])).toBeLessThan(0);
  await k(page, 'co-back').click();
  await expect(S(page, '[data-step="0"]')).toBeVisible();
  const back = (await moves(page)).filter((m) => m.step);
  expect(parseFloat(back[0].frames.translate[0])).toBeGreaterThan(0);
});

test('less motion: the examples change at once, with the same place and focus', async ({ page }) => {
  await example(page, 'store', { still: true });
  const c = S(page, '.st-card').nth(1);
  await c.scrollIntoViewIfNeeded();
  const place = await top(page);
  await c.locator('.st-card-name').click();
  await expect(S(page, '[data-page="product"]')).toBeVisible();
  expect(await top(page)).toBe(0);
  await k(page, 'crumb-home').click();
  await expect(c.locator('.st-card-name')).toBeFocused();
  expect(await top(page)).toBe(place);
  expect((await moves(page)).filter((m) => m.grown || m.id)).toEqual([]);
});
