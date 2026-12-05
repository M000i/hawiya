// The online magazine example works like a real one (owner's request, 2026-11-30: five examples per project type,
// «as if it were a real experience»; picker/scenes/blog.js): pages switch from links and show from their top, the
// header hides on the way down and comes back on the way up, an article has a reading bar, contents that follow the
// scroll and jump, a text size key, footnotes in a popover, «save for later» with a reading list, claps, and threaded
// comments with likes, replies, a sort and a checked form; the search covers the window with results as you type and
// remembers; a section filters and sorts, all articles load more behind a skeleton; the weekly letter and the
// subscribe dialog check what is typed; a writer, About, Contact and a missing link work; a drawer holds it all on a
// phone, and the opened states fit a phone in both languages.
'use strict';
const { test, expect, mediumRadius } = require('./stage-test.js');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { pathToFileURL } = require('url');

const PAGE = pathToFileURL(path.join(__dirname, '../../picker/index.html')).href;
const context = { self: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../../picker/scenes/blog.js'), 'utf8'), context);
const T = context.self.Hawiya.scenes.blog.text;
const ar = T.ar;
const en = T.en;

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
// How far anything in the example stands out of its box, sideways, measured where it can be seen (a code block that
// scrolls sideways clips its own lines), as tests/e2e/scenes.spec.js measures it.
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
        if (R <= L) return;
        worst = Math.max(worst, box.left - L, R - box.right);
      });
      return Math.round(worst);
    };
  });
});
async function open(page, width = 1440, height = 900) {
  await page.setViewportSize({ width, height });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.route('https://fonts.googleapis.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'text/css', body: '' })
  );
  await page.goto(PAGE);
  // The example's key shows once its project type is chosen, as a user would.
  await page.locator('#project-type').selectOption('website');
  await page.locator('[data-preview-scene="blog"]').click();
  await expect(page.locator('#preview .bl')).toBeVisible();
}
const k = (page, key) => page.locator(`#preview [data-k="${key}"]`);
const scene = (page, css) => page.locator(`#preview .scene ${css}`);
const shown = (page) => scene(page, '.bl-main').getAttribute('data-page');
const h1 = (page) => scene(page, '.bl-main h1').first();
const cards = (page) => scene(page, '.bl-main .bl-cards .bl-card');
// The window scrolls there, and the example sees it (two frames) before the next move.
const scrollTo = (page, y) =>
  page.locator('#stage-window').evaluate(async (w, top) => {
    w.scrollTop = top;
    await new Promise((done) => window.requestAnimationFrame(() => window.requestAnimationFrame(done)));
  }, y);
const scrolled = (page) => page.locator('#stage-window').evaluate((w) => w.scrollTop);
const inScene = (page, fn) =>
  page.locator('#preview').evaluate((host, f) => new Function('root', f)(host.shadowRoot), fn);
// Where an element of the example stands from the top of the stage's window, and where it is in the scrolled page.
const offset = (page, css) =>
  inScene(
    page,
    `const w = root.host.closest('.stage-window'); const n = root.querySelector('${css}'); const t = n.getBoundingClientRect().top - w.getBoundingClientRect().top; return { at: Math.round(t), top: Math.round(t + w.scrollTop) };`
  );
const fits = (page) =>
  page.evaluate(() => {
    const wrap = document.getElementById('preview').shadowRoot.querySelector('.scene');
    const d = document.documentElement;
    return Math.max(window.__outside(wrap), wrap.scrollWidth - wrap.clientWidth, d.scrollWidth - d.clientWidth);
  });
const fontSize = (page) =>
  scene(page, '.bl-text > p')
    .first()
    .evaluate((n) => parseFloat(getComputedStyle(n).fontSize));

test('an article opens from home and shows from its top; the header marks its section and switches pages', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  expect(await shown(page)).toBe('home');
  await expect(k(page, 'nav-home')).toHaveAttribute('aria-current', 'page');
  await expect(scene(page, '.bl-rows > li')).toHaveCount(5);
  await expect(scene(page, '.bl-most > li')).toHaveCount(5);
  await scrollTo(page, 500);
  await k(page, 'hero-title').click();
  expect(await shown(page)).toBe('article');
  await expect(h1(page)).toHaveText(ar.articles[0][0]);
  await expect.poll(() => scrolled(page)).toBe(0);
  await expect(k(page, 'nav-1')).toHaveAttribute('aria-current', 'page');
  await expect(h1(page)).toBeFocused();
  await k(page, 'nav-3').click();
  expect(await shown(page)).toBe('section');
  await expect(h1(page)).toHaveText(ar.cats[3]);
  await expect(k(page, 'nav-3')).toHaveAttribute('aria-current', 'page');
  await k(page, 'brand').click();
  expect(await shown(page)).toBe('home');
  expect(errors).toEqual([]);
});

test('a header that hides on scroll slides away while scrolling down and comes back on the way up', async ({
  page
}) => {
  await open(page);
  // The identity's header says how it behaves (ctx.header): here it hides on the way down.
  await page.evaluate(() =>
    window.Hawiya.state.change((c) => {
      c.selections.header = { template: 'header-classic', overrides: { sticky: 'hide-on-scroll' } };
    })
  );
  await k(page, 'hero-title').click();
  const head = scene(page, '.bl');
  const bar = scene(page, '.hw-header');
  await expect(head).toHaveAttribute('data-head', 'shown');
  await expect(bar).toHaveAttribute('data-sticky', 'hide-on-scroll');
  await scrollTo(page, 300);
  await expect(head).toHaveAttribute('data-head', 'hidden');
  await expect(bar).toHaveAttribute('data-hidden', '');
  await scrollTo(page, 900);
  await expect(bar).toHaveAttribute('data-hidden', '');
  await scrollTo(page, 700);
  await expect(head).toHaveAttribute('data-head', 'shown');
  await expect(bar).not.toHaveAttribute('data-hidden');
  // A key of the header that takes the focus brings it back too.
  await scrollTo(page, 1200);
  await expect(bar).toHaveAttribute('data-hidden', '');
  await k(page, 'search').focus();
  await expect(bar).not.toHaveAttribute('data-hidden');
  await expect(head).toHaveAttribute('data-head', 'shown');
  // A header that stays at the top never hides.
  await page.evaluate(() =>
    window.Hawiya.state.change((c) => {
      c.selections.header = { template: 'header-classic' };
    })
  );
  await scrollTo(page, 300);
  await scrollTo(page, 1300);
  await expect(bar).toHaveAttribute('data-sticky', 'sticky');
  await expect(bar).not.toHaveAttribute('data-hidden');
  await expect(head).toHaveAttribute('data-head', 'shown');
});

test('the reading bar grows with the scroll; the contents follow the heading being read and jump to one', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'hero-title').click();
  const bar = scene(page, '.bl-progress');
  await expect(bar).toHaveAttribute('role', 'progressbar');
  await expect(bar).toHaveAttribute('aria-valuenow', '0');
  const text = await inScene(
    page,
    "const w = root.host.closest('.stage-window'); const t = root.querySelector('.bl-text').getBoundingClientRect(); return { top: t.top - w.getBoundingClientRect().top + w.scrollTop, length: t.height - w.clientHeight };"
  );
  await scrollTo(page, Math.round(text.top + text.length * 0.3));
  await expect.poll(async () => Number(await bar.getAttribute('aria-valuenow'))).toBeGreaterThan(20);
  const first = Number(await bar.getAttribute('aria-valuenow'));
  expect(first).toBeLessThan(40);
  await scrollTo(page, Math.round(text.top + text.length * 0.6));
  await expect.poll(async () => Number(await bar.getAttribute('aria-valuenow'))).toBeGreaterThan(first);
  await expect(scene(page, '.bl-remain')).not.toHaveText(ar.art.finished);
  // The contents mark the heading that has reached the top of the window.
  const heads = ar.full[0].body.filter((b) => b[0] === 'h');
  await expect(scene(page, '.bl-toc ol button')).toHaveCount(heads.length);
  const second = await offset(page, '[data-h="1"]');
  await scrollTo(page, second.top - 60);
  await expect(k(page, 'toc-1')).toHaveAttribute('aria-current', 'true');
  await expect(k(page, 'toc-0')).not.toHaveAttribute('aria-current', 'true');
  // A press jumps to a heading: it stands near the top of the window, clear of the header.
  await scrollTo(page, 0);
  await expect(k(page, 'toc-1')).not.toHaveAttribute('aria-current', 'true');
  await k(page, 'toc-3').click();
  await expect(k(page, 'toc-3')).toHaveAttribute('aria-current', 'true');
  await expect(k(page, 'toc-3')).toHaveText(heads[3][1]);
  await expect.poll(async () => (await offset(page, '[data-h="3"]')).at).toBeGreaterThanOrEqual(0);
  const at = (await offset(page, '[data-h="3"]')).at;
  expect(at).toBeLessThan(200);
  expect(await scrolled(page)).toBeGreaterThan(1000);
  // At the very end the bar is full.
  await page.locator('#stage-window').evaluate((w) => (w.scrollTop = w.scrollHeight));
  await expect(bar).toHaveAttribute('aria-valuenow', '100');
  await expect(scene(page, '.bl-remain')).toHaveText(ar.art.finished);
  expect(errors).toEqual([]);
});

test('A− and A+ change the size of the article text, within limits', async ({ page }) => {
  await open(page);
  await k(page, 'hero-title').click();
  const base = await fontSize(page);
  await k(page, 'font-up').click();
  await expect.poll(() => fontSize(page)).toBeGreaterThan(base);
  await k(page, 'font-up').click();
  await k(page, 'font-up').click();
  await expect(k(page, 'font-up')).toBeDisabled();
  const big = await fontSize(page);
  expect(big).toBeGreaterThan(base * 1.3);
  await expect(scene(page, '.bl-size output')).toHaveText(/140/);
  for (let i = 0; i < 4; i++) await k(page, 'font-down').click();
  await expect(k(page, 'font-down')).toBeDisabled();
  expect(await fontSize(page)).toBeLessThan(base);
  // The headings grow with the text.
  await k(page, 'font-up').click();
  await expect.poll(() => fontSize(page)).toBeCloseTo(base, 0);
});

test('a footnote opens in a popover under its mark; Esc or a click elsewhere closes it', async ({ page }) => {
  await open(page);
  await k(page, 'hero-title').click();
  await k(page, 'fn-1').click();
  const pop = scene(page, '#bl-note');
  await expect(pop).toBeVisible();
  await expect(pop).toHaveAttribute('role', 'dialog');
  await expect(pop).toContainText(ar.full[0].notes[0]);
  await expect(k(page, 'fn-1')).toHaveAttribute('aria-expanded', 'true');
  await expect(k(page, 'note-close')).toBeFocused();
  // It stands just under its mark, inside the article's column.
  const where = await inScene(
    page,
    "const p = root.querySelector('#bl-note').getBoundingClientRect(); const r = root.querySelector('[data-k=\"fn-1\"]').getBoundingClientRect(); const t = root.querySelector('.bl-text').getBoundingClientRect(); return { gap: Math.round(p.top - r.bottom), inside: p.left >= t.left - 1 && p.right <= t.right + 1 };"
  );
  expect(where.gap).toBeGreaterThanOrEqual(0);
  expect(where.gap).toBeLessThan(20);
  expect(where.inside).toBe(true);
  await page.keyboard.press('Escape');
  await expect(pop).toHaveCount(0);
  await expect(k(page, 'fn-1')).toBeFocused();
  // The second note sits in the list; a click outside closes it.
  await k(page, 'fn-2').click();
  await expect(pop).toContainText(ar.full[0].notes[1]);
  await scene(page, '.bl-a-head h1').click();
  await expect(pop).toHaveCount(0);
  // The notes at the end lead back to their marks.
  await expect(scene(page, '.bl-notes li')).toHaveCount(2);
});

test('«save for later» fills the reading list; claps count up', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  await expect(scene(page, '[data-k="saved-key"] .bl-badge')).toHaveText('1');
  await k(page, 'hero-title').click();
  await expect(k(page, 'save')).toHaveAttribute('aria-pressed', 'false');
  await k(page, 'save').click();
  await expect(k(page, 'save')).toHaveAttribute('aria-pressed', 'true');
  await expect(k(page, 'save')).toHaveText(ar.art.saved);
  await expect(scene(page, '.bl-toast')).toContainText(ar.art.savedToast);
  await expect(scene(page, '[data-k="saved-key"] .bl-badge')).toHaveText('2');
  // Claps: the count grows with every press.
  const clap = k(page, 'clap');
  const base = ar.articles[0][10];
  await expect(clap).toHaveAttribute('data-count', String(base));
  await clap.click();
  await clap.click();
  await clap.click();
  await expect(clap).toHaveAttribute('data-count', String(base + 3));
  await expect(clap).toHaveAttribute('data-mine', 'true');
  await expect(scene(page, '.bl-claps p')).toHaveText(ar.art.clapsMine.replace('{n}', '3'));
  // The toast's key opens the list: the new one first.
  await k(page, 'save').click();
  await k(page, 'save').click();
  await k(page, 'toast-view').click();
  expect(await shown(page)).toBe('saved');
  const rows = scene(page, '.bl-main .bl-rows > li');
  await expect(rows).toHaveCount(2);
  await expect(rows.first()).toContainText(ar.articles[0][0]);
  await k(page, 'sv-x-0').click();
  await expect(rows).toHaveCount(1);
  await expect(k(page, 'sv-x-5')).toBeFocused();
  await k(page, 'saved-clear').click();
  await expect(scene(page, '.bl-empty')).toContainText(ar.saved.empty);
  await expect(scene(page, '[data-k="saved-key"] .bl-badge')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('comments: likes, a reply in its thread, the sort, and a form that says what is missing', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'hero-title').click();
  const C = ar.cm;
  const thread = scene(page, '.bl-thread > li');
  await expect(thread).toHaveCount(3);
  await expect(scene(page, '#bl-cm-title')).toHaveText(`${C.title} (5)`);
  // The top first, then the newest.
  await expect(thread.first()).toHaveAttribute('data-cid', 's3');
  await k(page, 'cm-sort-1').click();
  await expect(k(page, 'cm-sort-1')).toHaveAttribute('aria-pressed', 'true');
  await expect(thread.first()).toHaveAttribute('data-cid', 's0');
  // A like, and taking it back.
  await expect(k(page, 'cm-like-s0')).toHaveAttribute('data-count', '24');
  await k(page, 'cm-like-s0').click();
  await expect(k(page, 'cm-like-s0')).toHaveAttribute('aria-pressed', 'true');
  await expect(k(page, 'cm-like-s0')).toHaveAttribute('data-count', '25');
  await k(page, 'cm-like-s0').click();
  await expect(k(page, 'cm-like-s0')).toHaveAttribute('data-count', '24');
  // A reply: checked, then placed in the thread it answers.
  await k(page, 'cm-reply-s2').click();
  await expect(k(page, 'cm-reply-text')).toBeFocused();
  await expect(scene(page, '.bl-reply label')).toHaveText(C.replyLabel.replace('{name}', ar.full[0].comments[2][0]));
  await k(page, 'cm-reply-send').click();
  await expect(scene(page, '#bl-reply-err')).toHaveText(C.replyErr);
  await k(page, 'cm-reply-text').fill('شكرًا، سأجرب الدليل.');
  await k(page, 'cm-reply-send').click();
  const replies = scene(page, '[data-cid="s1"] .bl-replies > li');
  await expect(replies).toHaveCount(2);
  await expect(replies.last()).toContainText('شكرًا، سأجرب الدليل.');
  await expect(replies.last()).toContainText(C.replyTo.replace('{name}', ar.full[0].comments[2][0]));
  await expect(replies.last()).toContainText(C.you);
  await expect(k(page, 'cm-reply-s2')).toBeFocused();
  await expect(scene(page, '.bl-toast')).toContainText(C.replied);
  // Esc folds a reply being written.
  await k(page, 'cm-reply-s0').click();
  await page.keyboard.press('Escape');
  await expect(k(page, 'cm-reply-text')).toHaveCount(0);
  await expect(k(page, 'cm-reply-s0')).toBeFocused();
  // The form.
  await k(page, 'cm-send').click();
  await expect(scene(page, '#bl-cm-err-0')).toHaveText(C.errs[0]);
  await expect(scene(page, '#bl-cm-err-1')).toHaveText(C.errs[1]);
  await expect(k(page, 'cm-name')).toBeFocused();
  await k(page, 'cm-name').fill('ريم');
  await k(page, 'cm-text').fill('هل');
  await k(page, 'cm-send').click();
  await expect(scene(page, '#bl-cm-err-0')).toHaveCount(0);
  await expect(k(page, 'cm-text')).toBeFocused();
  await k(page, 'cm-text').fill('مقال رائع، طبقته على موقعنا.');
  await k(page, 'cm-send').click();
  await expect(thread).toHaveCount(4);
  await expect(thread.first()).toContainText('مقال رائع، طبقته على موقعنا.');
  await expect(thread.first()).toContainText('ريم');
  await expect(k(page, 'cm-text')).toHaveValue('');
  await expect(k(page, 'cm-name')).toHaveValue('ريم');
  await expect(scene(page, '#bl-cm-title')).toHaveText(`${C.title} (7)`);
  // Another article has its own comments; one without any says so.
  await k(page, 'rel-3').click();
  await expect(scene(page, '.bl-cm .bl-status')).toHaveText(C.empty);
  expect(errors).toEqual([]);
});

test('the search covers the window, answers as you type, remembers, and closes with Esc', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'search').click();
  const dialog = scene(page, '.bl-search');
  await expect(dialog).toHaveAttribute('role', 'dialog');
  await expect(dialog).toHaveAccessibleName(ar.search.title);
  await expect(k(page, 'search-q')).toBeFocused();
  // It covers the whole window.
  const cover = await inScene(
    page,
    "const w = root.host.closest('.stage-window').getBoundingClientRect(); const d = root.querySelector('.bl-search').getBoundingClientRect(); return [Math.round(d.top - w.top), Math.round(d.height - w.height)];"
  );
  expect(Math.abs(cover[0])).toBeLessThan(3);
  expect(Math.abs(cover[1])).toBeLessThan(4);
  await expect(k(page, 'recent-0')).toHaveText(ar.search.samples[0]);
  await expect(k(page, 'recent-1')).toHaveText(ar.search.samples[1]);
  await page.keyboard.type('الخط');
  await expect(k(page, 'sr-art-12')).toBeVisible();
  await expect(k(page, 'sr-art-0')).toBeVisible();
  await expect(k(page, 'sr-tag-0')).toBeVisible();
  await expect(scene(page, '[data-k="sr-art-5"] mark')).toHaveText('الخط');
  await expect(k(page, 'search-q')).toBeFocused();
  await k(page, 'sr-art-12').click();
  expect(await shown(page)).toBe('article');
  await expect(h1(page)).toHaveText(ar.articles[12][0]);
  // The search remembers what was looked for.
  await k(page, 'search').click();
  await expect(k(page, 'search-q')).toHaveValue('');
  await expect(k(page, 'recent-0')).toHaveText('الخط');
  await k(page, 'recent-x-0').click();
  await expect(k(page, 'recent-0')).toHaveText(ar.search.samples[0]);
  await k(page, 'recent-0').click();
  await expect(k(page, 'search-q')).toHaveValue(ar.search.samples[0]);
  await expect(k(page, 'sr-tag-4')).toBeVisible();
  // A writer by name; nothing for a stray word; Enter opens the first result.
  await k(page, 'search-q').fill('فيصل');
  await expect(k(page, 'sr-wr-1')).toBeVisible();
  await k(page, 'search-q').fill('كلمة لا توجد');
  await expect(scene(page, '.bl-search-none')).toContainText('كلمة لا توجد');
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(k(page, 'search')).toBeFocused();
  await k(page, 'search').click();
  await expect(k(page, 'search-q')).toHaveValue('');
  await page.keyboard.type('المدن');
  await page.keyboard.press('Enter');
  expect(await shown(page)).toBe('article');
  await expect(h1(page)).toHaveText(ar.articles[2][0]);
  expect(errors).toEqual([]);
});

test('a section filters by topic and sorts; all the articles load more behind a skeleton; a tag has its page', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'nav-2').click();
  await expect(cards(page)).toHaveCount(5);
  await expect(cards(page).last()).toContainText(ar.articles[15][0]);
  await k(page, 'sort-1').click();
  await expect(k(page, 'sort-1')).toHaveAttribute('aria-pressed', 'true');
  await expect(cards(page).last()).toContainText(ar.articles[8][0]);
  await expect(cards(page).first()).toContainText(ar.articles[1][0]);
  await k(page, 'chip-4').click();
  await expect(k(page, 'chip-4')).toHaveAttribute('aria-pressed', 'true');
  await expect(cards(page)).toHaveCount(2);
  await k(page, 'chip--1').click();
  await expect(cards(page)).toHaveCount(5);
  // All the articles: six, then six more after a moment of skeletons, then the last four.
  await k(page, 'brand').click();
  await k(page, 'home-all').click();
  await expect(h1(page)).toHaveText(ar.cats[0]);
  await expect(cards(page)).toHaveCount(6);
  await k(page, 'more').click();
  await expect(scene(page, '.bl-skel')).toHaveCount(6);
  await expect(k(page, 'more')).toHaveAttribute('aria-disabled', 'true');
  await expect(cards(page)).toHaveCount(12);
  await expect(scene(page, '.bl-skel')).toHaveCount(0);
  await expect(k(page, 'more')).toBeFocused();
  await k(page, 'more').click();
  await expect(scene(page, '.bl-skel')).toHaveCount(4);
  await expect(cards(page)).toHaveCount(16);
  await expect(k(page, 'more')).toHaveCount(0);
  await expect(scene(page, '.bl-loadrow')).toHaveText(ar.list.end);
  await expect(scene(page, '.bl-main .bl-status').first()).toHaveText(
    ar.list.shown.replace('{n}', '16').replace('{total}', '16')
  );
  // A section chip on all the articles.
  await k(page, 'chip-4').click();
  await expect(cards(page)).toHaveCount(2);
  // A tag from an article.
  await cards(page).first().locator('.bl-t').click();
  await k(page, 'a-tag-12').click();
  expect(await shown(page)).toBe('tag');
  await expect(h1(page)).toHaveText('#' + ar.tags[12][0]);
  await expect(cards(page)).toHaveCount(2);
  expect(errors).toEqual([]);
});

test('the weekly letter checks the email and thanks; the subscribe key opens the letters', async ({ page }) => {
  await open(page);
  await k(page, 'news-email').fill('x@');
  await k(page, 'news-send').click();
  await expect(scene(page, '#bl-news-msg')).toHaveText(ar.news.err);
  await expect(k(page, 'news-email')).toHaveAttribute('aria-invalid', 'true');
  await k(page, 'news-email').fill('x@example.com');
  await k(page, 'news-email').press('Enter');
  await expect(scene(page, '#bl-news-msg')).toHaveText(ar.news.done.replace('{email}', 'x@example.com'));
  await expect(k(page, 'subscribe')).toHaveText(ar.top.subscribed);
  // The dialog, from a fresh start.
  await page.evaluate(() => window.Hawiya.preview.reset('blog'));
  await k(page, 'subscribe').click();
  const dialog = scene(page, '[role="dialog"][aria-modal="true"]');
  await expect(dialog).toHaveAccessibleName(ar.news.dialog);
  await expect(k(page, 'sub-pick-0')).toBeFocused();
  await k(page, 'sub-pick-0').uncheck();
  await k(page, 'sub-send').click();
  await expect(scene(page, '#bl-sub-err-0')).toHaveText(ar.news.pickErr);
  await expect(scene(page, '#bl-sub-err-1')).toHaveText(ar.news.err);
  await k(page, 'sub-pick-2').check();
  await expect(scene(page, '#bl-sub-err-0')).toHaveCount(0);
  await k(page, 'sub-email').fill('reader@example.com');
  await k(page, 'sub-send').click();
  await expect(dialog).toContainText(ar.news.sending);
  await expect(dialog.locator('.bl-done h3')).toHaveText(ar.news.doneTitle);
  await expect(dialog).toContainText('reader@example.com');
  await k(page, 'sub-ok').click();
  await expect(dialog).toHaveCount(0);
  await expect(k(page, 'subscribe')).toBeFocused();
  await expect(scene(page, '#bl-news-msg')).toContainText('reader@example.com');
  // Esc closes the dialog too.
  await k(page, 'subscribe').click();
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
});

test('a writer, About, Contact, and a link that leads nowhere', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'hero-title').click();
  await k(page, 'a-writer').click();
  expect(await shown(page)).toBe('writer');
  await expect(h1(page)).toHaveText(ar.authors[0][0]);
  const followersStat = scene(page, '.bl-stats li').nth(1).locator('strong');
  await expect(followersStat).toHaveText('4,820');
  await k(page, 'w-follow').click();
  await expect(k(page, 'w-follow')).toHaveAttribute('aria-pressed', 'true');
  await expect(followersStat).toHaveText('4,821');
  const theirs = ar.articles.filter((a) => a[5] === 0).length;
  await expect(cards(page)).toHaveCount(theirs);
  await k(page, 'person-2').click();
  await expect(h1(page)).toHaveText(ar.authors[2][0]);
  // About: the editors open their pages; «write with us» opens Contact with a pitch chosen.
  await k(page, 'foot-about').click();
  await expect(h1(page)).toHaveText(ar.about.title);
  await expect(scene(page, '.bl-member')).toHaveCount(ar.authors.length);
  await k(page, 'about-write').click();
  expect(await shown(page)).toBe('contact');
  await expect(k(page, 'ct-subject')).toHaveValue('1');
  await k(page, 'ct-send').click();
  await expect(scene(page, '.bl-form .bl-msg')).toHaveCount(3);
  await expect(k(page, 'ct-name')).toBeFocused();
  await k(page, 'ct-name').fill('خالد');
  await k(page, 'ct-email').fill('khalid@example.com');
  await k(page, 'ct-message').fill('أقترح مقالًا عن الخط العربي في لافتات الشوارع.');
  await k(page, 'ct-send').click();
  await expect(scene(page, '.bl-form')).toContainText(ar.contact.sending);
  await expect(scene(page, '.bl-done h3')).toHaveText(ar.contact.doneTitle.replace('{name}', 'خالد'));
  // The old link in the first article leads to a missing page, which searches.
  await k(page, 'nav-home').click();
  await k(page, 'hero-title').click();
  await expect(k(page, 'inlink-2')).toHaveText('مقالنا القديم عن الخطوط');
  await expect(k(page, 'inlink-2')).toHaveAttribute('role', 'link');
  // The keyboard follows it too (Enter), as a link.
  await k(page, 'inlink-1').focus();
  await page.keyboard.press('Enter');
  await expect(h1(page)).toHaveText(ar.articles[12][0]);
  await k(page, 'nav-home').click();
  await k(page, 'hero-title').click();
  await k(page, 'inlink-2').click();
  expect(await shown(page)).toBe('missing');
  await expect(h1(page)).toHaveText(ar.missing.title);
  await expect(scene(page, '.bl-card')).toHaveCount(3);
  await k(page, 'miss-q').fill('المدن');
  await k(page, 'miss-q').press('Enter');
  await expect(k(page, 'search-q')).toHaveValue('المدن');
  await expect(k(page, 'sr-tag-10')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(k(page, 'miss-go')).toBeFocused();
  // The footer's old archive leads there too.
  await k(page, 'foot-archive').click();
  expect(await shown(page)).toBe('missing');
  expect(errors).toEqual([]);
});

test('what the reader did stays through a new identity and the English preview', async ({ page }) => {
  await open(page);
  await k(page, 'hero-title').click();
  await k(page, 'clap').click();
  await k(page, 'font-up').click();
  await page.locator('[data-identity="warm-friendly"]').click();
  const radius = await mediumRadius(page);
  await radius.fill('20');
  expect(await shown(page)).toBe('article');
  await expect(k(page, 'clap')).toHaveAttribute('data-count', String(ar.articles[0][10] + 1));
  await expect(scene(page, '.bl-text')).toHaveAttribute('data-size', '2');
  await page.locator('[data-preview-lang="en"]').click();
  await expect(h1(page)).toHaveText(en.articles[0][0]);
  await expect(k(page, 'toc-0')).toHaveText(en.full[0].body.find((b) => b[0] === 'h')[1]);
  await expect(page.locator('#preview .scene')).toHaveAttribute('dir', 'ltr');
});

test('a phone: a drawer holds the sections and pages; the opened states fit, in both languages', async ({ page }) => {
  test.setTimeout(120000);
  const errors = watchErrors(page);
  await open(page, 375, 800);
  for (const lang of ['ar', 'en']) {
    await page.locator(`[data-preview-lang="${lang}"]`).click();
    await page.evaluate(() => window.Hawiya.preview.reset('blog'));
    const L = T[lang];
    const fit = async (what) => expect([lang, what, await fits(page)]).toEqual([lang, what, 0]);
    await expect(k(page, 'nav-home')).toBeHidden();
    await expect(k(page, 'subscribe')).toBeHidden();
    await fit('home');
    await k(page, 'menu').click();
    await expect(k(page, 'menu')).toHaveAttribute('aria-expanded', 'true');
    await expect(k(page, 'drawer-home')).toBeFocused();
    await fit('drawer');
    await k(page, 'drawer-2').click();
    expect(await shown(page)).toBe('section');
    await expect(h1(page)).toHaveText(L.cats[2]);
    await fit('section');
    await k(page, 'menu').click();
    await k(page, 'drawer-sub').click();
    await k(page, 'sub-pick-0').uncheck();
    await k(page, 'sub-send').click();
    await fit('letters');
    await page.keyboard.press('Escape');
    await expect(k(page, 'menu')).toBeFocused();
    await k(page, 'foot-cat-0').click();
    await k(page, 'more').click();
    await fit('loading');
    await expect(cards(page)).toHaveCount(12);
    await k(page, 'list-0').click();
    await fit('article');
    // On a phone the contents fold above the text.
    await expect(k(page, 'toc-0')).toBeHidden();
    await k(page, 'toc-key').click();
    await expect(k(page, 'toc-0')).toBeVisible();
    await fit('contents');
    await k(page, 'toc-2').click();
    await expect(k(page, 'toc-2')).toBeHidden();
    await expect.poll(async () => (await offset(page, '[data-h="2"]')).at).toBeGreaterThanOrEqual(0);
    await k(page, 'fn-1').click();
    await fit('note');
    await page.keyboard.press('Escape');
    for (let i = 0; i < 3; i++) await k(page, 'font-up').click();
    await fit('large text');
    await k(page, 'cm-reply-s1').click();
    await k(page, 'cm-reply-send').click();
    await k(page, 'cm-send').click();
    await fit('comments');
    await k(page, 'search').click();
    await page.keyboard.type(lang === 'ar' ? 'الخط' : 'type');
    await expect(k(page, 'sr-art-0')).toBeVisible();
    await fit('search');
    await page.keyboard.press('Escape');
    await k(page, 'a-writer').click();
    await fit('writer');
    await k(page, 'saved-key').click();
    await fit('saved');
    await k(page, 'foot-about').click();
    await fit('about');
    await k(page, 'about-write').click();
    await k(page, 'ct-send').click();
    await fit('contact');
    await k(page, 'foot-archive').click();
    await fit('missing');
  }
  expect(errors).toEqual([]);
});

// The article layout (author, reading time, quote, contents, share; add-ons batch 5, part C) gains the link preview:
// how the article's link looks when it is sent in a chat (the website kit's share card).
test('an article: the author, the reading time, the quote, the contents, sharing and the link preview', async ({
  page
}) => {
  const errors = watchErrors(page);
  for (const [width, lang] of [
    [1440, 'ar'],
    [375, 'en']
  ]) {
    await open(page, width, 800);
    if (lang === 'en') await page.locator('[data-preview-lang="en"]').click();
    const L = T[lang];
    await k(page, 'hero-title').click();
    expect(await shown(page)).toBe('article');
    await expect(k(page, 'a-by')).toBeVisible();
    await expect(scene(page, '.bl-text blockquote').first()).toBeVisible();
    await expect(scene(page, '.bl-toc')).toHaveCount(1);
    await expect(k(page, 'share-copy')).toBeVisible();
    await k(page, 'share-preview').click();
    await expect(k(page, 'share-preview')).toHaveAttribute('aria-expanded', 'true');
    const card = scene(page, '#bl-share-card');
    await expect(card.locator('.hw-share-card strong')).toHaveText(L.articles[0][0]);
    await expect(card.locator('.hw-share-domain')).toHaveText(L.art.previewDomain);
    await expect(card.locator('.hw-share-url')).toHaveAttribute('dir', 'ltr');
    expect(await fits(page), `${lang} ${width}`).toBe(0);
    await k(page, 'share-preview').click();
    await expect(card).toHaveCount(0);
  }
  expect(errors).toEqual([]);
});
