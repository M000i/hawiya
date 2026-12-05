// The multi-page website example works like a real site (owner's request, 2026-11-30: «as if it were a real
// experience»; picker/scenes/site.js): the header switches pages shown from their top, the gallery filters, the
// service tabs and «request a quote», the blog's search, categories and pages, an article with sharing and comments,
// the contact form, the site search, the newsletter, the language key and a drawer on a phone. What the user did
// stays through a new identity; the opened states fit a phone in both languages.
'use strict';
const { test, expect, mediumRadius } = require('./stage-test.js');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { pathToFileURL } = require('url');

const PAGE = pathToFileURL(path.join(__dirname, '../../picker/index.html')).href;
const context = { self: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../../picker/scenes/site.js'), 'utf8'), context);
const T = context.self.Hawiya.scenes.site.text;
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
async function open(page, width = 1440, height = 900) {
  await page.setViewportSize({ width, height });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.route('https://fonts.googleapis.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'text/css', body: '' })
  );
  await page.goto(PAGE);
  await page.locator('[data-preview-scene="site"]').click();
}
const k = (page, key) => page.locator(`#preview [data-k="${key}"]`);
const shown = (page) => page.locator('#preview .sc-main').getAttribute('data-page');
const h1 = (page) => page.locator('#preview .sc-main h1').first();
const scrolled = (page) => page.locator('#stage-window').evaluate((w) => w.scrollTop);
const fits = (page) =>
  page.evaluate(() => {
    const wrap = document.getElementById('preview').shadowRoot.querySelector('.scene');
    const box = wrap.getBoundingClientRect();
    let outside = 0;
    wrap.querySelectorAll('*').forEach((n) => {
      const r = n.getBoundingClientRect();
      if (r.width) outside = Math.max(outside, box.left - r.left, r.right - box.right);
    });
    const d = document.documentElement;
    return Math.round(Math.max(outside, wrap.scrollWidth - wrap.clientWidth, d.scrollWidth - d.clientWidth));
  });

test('the header switches real pages, each shown from its top, and marks the current one', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  expect(await shown(page)).toBe('home');
  await expect(k(page, 'nav-home')).toHaveAttribute('aria-current', 'page');
  await page.locator('#stage-window').evaluate((w) => (w.scrollTop = 600));
  await k(page, 'nav-about').click();
  expect(await shown(page)).toBe('about');
  await expect(h1(page)).toHaveText(ar.about.title);
  await expect(k(page, 'nav-about')).toHaveAttribute('aria-current', 'page');
  await expect.poll(() => scrolled(page)).toBe(0);
  await expect(page.locator('#preview [data-block="team"] .hw-avatar')).toHaveCount(ar.about.team.length);
  await expect(page.locator('#preview .sc-timeline li')).toHaveCount(ar.about.timeline.length);
  await k(page, 'brand').click();
  expect(await shown(page)).toBe('home');
  expect(errors).toEqual([]);
});

test('home: the gallery chips filter the projects; the service and news links open their pages', async ({ page }) => {
  await open(page);
  const tiles = page.locator('#preview .sc-work');
  await expect(tiles).toHaveCount(6);
  await k(page, 'work-2').click();
  await expect(k(page, 'work-2')).toHaveAttribute('aria-pressed', 'true');
  await expect(tiles).toHaveCount(2);
  await k(page, 'work-0').click();
  await expect(tiles).toHaveCount(6);
  await k(page, 'home-services').click();
  expect(await shown(page)).toBe('services');
  await k(page, 'nav-home').click();
  await k(page, 'home-post-1').click();
  expect(await shown(page)).toBe('article');
  await expect(h1(page)).toHaveText(ar.blog.posts[1][0]);
});

test('services: the tabs show each service (arrows too); «request a quote» opens Contact with it chosen', async ({
  page
}) => {
  await open(page);
  await k(page, 'nav-services').click();
  const panel = page.locator('#preview [role="tabpanel"]');
  await expect(panel.locator('h3')).toHaveText(ar.services.list[0][0]);
  await k(page, 'svc-2').click();
  await expect(k(page, 'svc-2')).toHaveAttribute('aria-selected', 'true');
  await expect(panel.locator('h3')).toHaveText(ar.services.list[2][0]);
  // Right to left: ArrowLeft is the next tab.
  await k(page, 'svc-2').focus();
  await page.keyboard.press('ArrowLeft');
  await expect(k(page, 'svc-3')).toBeFocused();
  await expect(panel.locator('h3')).toHaveText(ar.services.list[3][0]);
  await k(page, 'svc-quote').click();
  expect(await shown(page)).toBe('contact');
  await expect(k(page, 'ct-subject')).toHaveValue('4');
});

test('blog: search, categories, pages and the empty state', async ({ page }) => {
  await open(page);
  await k(page, 'nav-blog').click();
  const cards = page.locator('#preview .sc-main .sc-post');
  await expect(cards).toHaveCount(3);
  await expect(page.locator('#preview .sc-pager')).toContainText('1');
  await k(page, 'blog-next').click();
  await expect(cards).toHaveCount(3);
  await expect(k(page, 'blog-next')).toBeDisabled();
  await k(page, 'blog-prev').click();
  await k(page, 'cat-3').click();
  await expect(cards).toHaveCount(2);
  await k(page, 'cat-0').click();
  await k(page, 'blog-q').fill('العزل');
  await expect(cards).toHaveCount(1);
  await expect(cards.first()).toContainText(ar.blog.posts[1][0]);
  await expect(k(page, 'blog-q')).toBeFocused();
  await k(page, 'blog-q').fill('لا يوجد شيء كهذا');
  await expect(page.locator('#preview .sc-empty')).toContainText(ar.blog.none);
  await k(page, 'blog-reset').click();
  await expect(cards).toHaveCount(3);
});

test('an article: the path back, sharing, and a comment that is checked and added', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'nav-blog').click();
  await k(page, 'post-0').click();
  expect(await shown(page)).toBe('article');
  await expect(k(page, 'nav-blog')).toHaveAttribute('aria-current', 'page');
  await expect(page.locator('#preview .sc-article blockquote')).toHaveText(ar.article.quote);
  await k(page, 'share-copy').click();
  await expect(page.locator('#preview .sc-toast')).toHaveText(ar.article.copied);
  const comments = page.locator('#preview .sc-comments li');
  await expect(comments).toHaveCount(2);
  await k(page, 'c-send').click();
  await expect(page.locator('#preview #sc-c-err')).toHaveText(ar.article.comments.error);
  await k(page, 'c-name').fill('ريم');
  await k(page, 'c-text').fill('فكرة رائعة، سأجربها.');
  await k(page, 'c-send').click();
  await expect(comments).toHaveCount(3);
  await expect(comments.last()).toContainText('فكرة رائعة، سأجربها.');
  await expect(k(page, 'c-name')).toHaveValue('');
  // A related post, then the path back.
  await page.locator('#preview .sc-block .sc-post').first().click();
  await expect(comments).toHaveCount(2);
  await k(page, 'crumb-blog').click();
  expect(await shown(page)).toBe('blog');
  expect(errors).toEqual([]);
});

test('contact: the form says what is missing, sends, and thanks by name', async ({ page }) => {
  await open(page);
  await k(page, 'nav-contact').click();
  await k(page, 'ct-send').click();
  await expect(page.locator('#preview .sc-form .sc-msg')).toHaveCount(3);
  await expect(k(page, 'ct-name')).toBeFocused();
  await k(page, 'ct-name').fill('خالد');
  await k(page, 'ct-email').fill('khalid@example.com');
  await k(page, 'ct-message').fill('أريد تصميم بيت بفناء داخلي.');
  await k(page, 'ct-subject').selectOption('1');
  await k(page, 'ct-send').click();
  await expect(page.locator('#preview .sc-form')).toContainText(ar.contact.sending);
  await expect(page.locator('#preview .sc-done h2')).toHaveText('وصلتنا رسالتك يا خالد');
  await k(page, 'contact-again').click();
  await expect(k(page, 'ct-name')).toHaveValue('');
});

test('the site search finds pages and posts and opens them; Esc closes it', async ({ page }) => {
  await open(page);
  await k(page, 'search').click();
  await expect(page.locator('#preview [role="dialog"]')).toHaveAccessibleName(ar.search.label);
  await expect(k(page, 'search-q')).toBeFocused();
  await page.keyboard.type('الفناء');
  await expect(k(page, 'hit-post-0')).toBeVisible();
  await k(page, 'hit-post-0').click();
  expect(await shown(page)).toBe('article');
  await k(page, 'search').click();
  await page.keyboard.type('نحن');
  await k(page, 'hit-about').click();
  expect(await shown(page)).toBe('about');
  await k(page, 'search').click();
  await page.keyboard.type('كلمة غريبة');
  await expect(page.locator('#preview .sc-results p')).toContainText('كلمة غريبة');
  await page.keyboard.press('Escape');
  await expect(page.locator('#preview [role="dialog"]')).toHaveCount(0);
  await expect(k(page, 'search')).toBeFocused();
});

test('footer: the newsletter checks the email, its links switch pages, and the language key switches the preview', async ({
  page
}) => {
  await open(page);
  await k(page, 'news-email').fill('x@');
  await k(page, 'news-send').click();
  await expect(page.locator('#preview #sc-news-msg')).toHaveText(ar.footer.newsErr);
  await k(page, 'news-email').fill('x@example.com');
  await k(page, 'news-email').press('Enter');
  await expect(page.locator('#preview #sc-news-msg')).toHaveText(ar.footer.newsDone);
  await k(page, 'foot-0-1').click();
  expect(await shown(page)).toBe('services');
  // The site's own language key: the preview turns to English, the page stays.
  await k(page, 'lang').click();
  await expect(page.locator('[data-preview-lang="en"]')).toHaveAttribute('aria-checked', 'true');
  expect(await shown(page)).toBe('services');
  await expect(h1(page)).toHaveText(en.services.title);
  // The identity's language key (ctx.langSwitch): the other language, short in the simple extras.
  await expect(k(page, 'lang').locator('[lang]')).toHaveText('AR');
});

test('what the user did stays through a new identity', async ({ page }) => {
  await open(page);
  await k(page, 'nav-blog').click();
  await k(page, 'cat-2').click();
  await page.locator('[data-identity="warm-friendly"]').click();
  const radius = await mediumRadius(page);
  await radius.fill('20');
  expect(await shown(page)).toBe('blog');
  await expect(k(page, 'cat-2')).toHaveAttribute('aria-pressed', 'true');
});

test('a phone: a drawer holds the pages; pages, the search and the article fit, in both languages', async ({
  page
}) => {
  await open(page, 375, 800);
  for (const lang of ['ar', 'en']) {
    await page.locator(`[data-preview-lang="${lang}"]`).click();
    await expect(k(page, 'nav-home')).toBeHidden();
    await k(page, 'menu').click();
    await expect(k(page, 'drawer-home')).toBeFocused();
    expect([lang, 'drawer', await fits(page)]).toEqual([lang, 'drawer', 0]);
    await k(page, 'drawer-contact').click();
    expect(await shown(page)).toBe('contact');
    await expect(k(page, 'menu')).toBeFocused();
    await k(page, 'ct-send').click();
    expect([lang, 'contact', await fits(page)]).toEqual([lang, 'contact', 0]);
    for (const p of ['home', 'about', 'services', 'blog']) {
      await page.evaluate(() => window.Hawiya.preview.reset('site'));
      await k(page, 'menu').click();
      await k(page, 'drawer-' + p).click();
      expect([lang, p, await fits(page)]).toEqual([lang, p, 0]);
    }
    await k(page, 'post-0').click();
    expect([lang, 'article', await fits(page)]).toEqual([lang, 'article', 0]);
    await k(page, 'search').click();
    expect([lang, 'search', await fits(page)]).toEqual([lang, 'search', 0]);
    await page.keyboard.press('Escape');
    await page.evaluate(() => window.Hawiya.preview.reset('site'));
  }
});

test('the locale: the office phone, the address and the phone sample follow the identity', async ({ page }) => {
  const L = require('../../picker/js/core/locale.js');
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'nav-contact').click();
  const info = page.locator('#preview .sc-info');
  // Modern Saudi: +966, the short national address.
  await expect(info.locator('.hw-tel')).toHaveText(L.phone('+966112345678', 'ar', 'latn', 'intl'));
  await expect(info.locator('.hw-address')).toHaveText('RRRD2929');
  await expect(k(page, 'ct-phone')).toHaveAttribute('placeholder', L.phone('0501234567', 'ar', 'latn', 'intl'));
  // Classic Saudi: the local form in Eastern Arabic digits, the full address.
  await page.evaluate(() =>
    window.Hawiya.state.change((c) => {
      c.selections.locale = { template: 'locale-sa-classic' };
    })
  );
  await expect(info.locator('.hw-tel')).toHaveText(L.phone('+966112345678', 'ar', 'arab', 'local'));
  await expect(info.locator('.hw-address')).toHaveText(L.address(L.SAMPLE.address, 'ar', 'arab', 'full').text);
  await expect(k(page, 'ct-phone')).toHaveAttribute('placeholder', L.phone('0501234567', 'ar', 'arab', 'local'));
  expect(errors).toEqual([]);
});

// Sets one element's choice as the gallery does (the identity is rebuilt and the example drawn again).
const choose = (page, element, selection) =>
  page.evaluate(([e, s]) => window.Hawiya.state.change((c) => (c.selections[e] = s), [e]), [element, selection]);

test('the home and about pages take the identity’s first screen and sections, and fit a phone', async ({ page }) => {
  await open(page);
  const variants = () =>
    page.locator('#preview .hw-sec').evaluateAll((list) => list.map((s) => s.dataset.block + ':' + s.dataset.variant));
  expect(await variants()).toEqual(['features:grid', 'logos:strip', 'cta:card']);
  await expect(page.locator('#preview .sc-hero')).toHaveAttribute('data-layout', 'split');
  // A hero whose trust line shows the partners: the partners' section goes.
  await choose(page, 'hero', { template: 'hero-centered' });
  await expect(page.locator('#preview .sc-hero [data-trust-line="logos"] li')).toHaveCount(ar.home.partners.length);
  expect(await variants()).toEqual(['features:grid', 'cta:card']);
  await choose(page, 'sections', { template: 'sections-technical' });
  expect(await variants()).toEqual(['features:list', 'cta:band']);
  // The keys still work in every look.
  await k(page, 'home-cta').click();
  await expect(k(page, 'nav-contact')).toHaveAttribute('aria-current', 'page');
  await k(page, 'nav-about').click();
  expect(await variants()).toEqual(['stats:inline', 'team:list']);
  await expect(page.locator('#preview [data-block="team"] .hw-avatar')).toHaveCount(ar.about.team.length);
  await page.setViewportSize({ width: 375, height: 800 });
  expect(['about', await fits(page)]).toEqual(['about', 0]);
  // (On a phone the links are in the menu.)
  await k(page, 'menu').click();
  await k(page, 'drawer-home').click();
  await expect(page.locator('#preview .sc-hero')).toBeVisible();
  expect(['home', await fits(page)]).toEqual(['home', 0]);
});

/* ---------- the extra pages (add-ons batch 5, part C) ---------- */

const footLink = (page, text) => page.locator('#preview .hw-footer').getByRole('button', { name: text, exact: true });

test('a missing page: reached from the footer, it says what happened, opens the search and links the main pages', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await footLink(page, ar.extra.column[1][2][1]).click();
  expect(await shown(page)).toBe('missing');
  await expect(h1(page)).toHaveText(ar.extra.missing.title);
  await expect(page.locator('#preview .sc-missing-code')).toHaveText('404');
  await expect(page.locator('#preview .sc-links button')).toHaveCount(4);
  await k(page, 'missing-search').click();
  await expect(k(page, 'search-q')).toBeFocused();
  await page.keyboard.press('Escape');
  await k(page, 'missing-contact').click();
  expect(await shown(page)).toBe('contact');
  await footLink(page, ar.extra.column[1][2][1]).click();
  await k(page, 'missing-home').click();
  expect(await shown(page)).toBe('home');
  expect(errors).toEqual([]);
});

test('the search results page: Enter or «see all» in the search opens it; it counts, lists and searches again', async ({
  page
}) => {
  const errors = watchErrors(page);
  await open(page);
  await k(page, 'search').click();
  await k(page, 'search-q').fill('من');
  await k(page, 'search-all').click();
  expect(await shown(page)).toBe('results');
  await expect(h1(page)).toHaveText(ar.extra.results.title.replace('{q}', 'من'));
  const count = page.locator('#preview .sc-count');
  const n = Number(await count.getAttribute('data-count'));
  expect(n).toBeGreaterThan(0);
  await expect(page.locator('#preview .sc-hits li, #preview .sc-posts .sc-post')).toHaveCount(n);
  // Searching again on the page.
  await k(page, 'results-q').fill('قلعة لا توجد');
  await k(page, 'results-go').click();
  await expect(count).toHaveAttribute('data-count', '0');
  await expect(count).toHaveText(ar.extra.results.count.zero);
  await expect(page.locator('#preview .sc-empty')).toContainText('قلعة لا توجد');
  // Enter in the search dialog opens it too.
  await k(page, 'search').click();
  await k(page, 'search-q').fill('about');
  await k(page, 'search-q').press('Enter');
  await expect(h1(page)).toHaveText(ar.extra.results.title.replace('{q}', 'about'));
  expect(errors).toEqual([]);
});

test('the privacy policy: its date, the contents jump to each part and back', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  await footLink(page, ar.extra.column[1][0][1]).click();
  expect(await shown(page)).toBe('privacy');
  await expect(h1(page)).toHaveText(ar.extra.privacy.title);
  await expect(page.locator('#preview .sc-title p')).toContainText(ar.extra.privacy.updated.split('{date}')[0].trim());
  await expect(page.locator('#preview nav.sc-toc li')).toHaveCount(ar.extra.privacy.sections.length);
  await expect(page.locator('#preview nav.sc-toc')).toHaveAttribute('aria-labelledby', 'sc-toc-h');
  await k(page, 'toc-rights').click();
  await expect(k(page, 'pv-rights')).toBeFocused();
  await expect.poll(() => scrolled(page)).toBeGreaterThan(0);
  await k(page, 'pv-top-rights').click();
  await expect(k(page, 'toc-rights')).toBeFocused();
  expect(errors).toEqual([]);
});

test('the share card of a post and the newsletter email, in both languages', async ({ page }) => {
  const errors = watchErrors(page);
  await open(page);
  for (const [lang, L] of [
    ['ar', ar],
    ['en', en]
  ]) {
    if (lang === 'en') await page.locator('[data-preview-lang="en"]').click();
    await k(page, 'nav-blog').click();
    await page.locator('#preview .sc-post').first().click();
    expect(await shown(page)).toBe('article');
    await k(page, 'share-preview').click();
    await expect(k(page, 'share-preview')).toHaveAttribute('aria-expanded', 'true');
    const card = page.locator('#preview .sc-article .hw-share');
    await expect(card.locator('.hw-share-card strong')).toHaveText(await h1(page).textContent());
    await expect(card.locator('.hw-share-domain')).toHaveText(L.extra.share.domain);
    await expect(card.locator('figcaption')).not.toBeEmpty();
    await k(page, 'share-preview').click();
    await expect(card).toHaveCount(0);
    // The newsletter: after subscribing, its email.
    await k(page, 'news-email').fill('sara@example.com');
    await k(page, 'news-send').click();
    await k(page, 'news-view').click();
    expect(await shown(page)).toBe('letter');
    await expect(h1(page)).toHaveText(L.extra.letter.title);
    const mail = page.locator('#preview .hw-email');
    await expect(mail.locator('[data-row="to"] dd')).toHaveText(L.extra.letter.to);
    await expect(mail.locator('[data-row="subject"] dd')).toContainText(L.extra.letter.preheader);
    await expect(mail.locator('.hw-email-items li')).toHaveCount(3);
    await expect(mail.locator('.hw-email-band')).toBeVisible();
    await expect(mail.locator('.hw-btn')).toHaveText(L.extra.letter.action);
    await page.evaluate(() => window.Hawiya.preview.reset('site'));
  }
  expect(errors).toEqual([]);
});

test('a phone: the extra pages fit, in both languages', async ({ page }) => {
  test.setTimeout(90000);
  const errors = watchErrors(page);
  await open(page, 375, 800);
  const seen = [];
  for (const [lang, L] of [
    ['ar', ar],
    ['en', en]
  ]) {
    await page.locator(`[data-preview-lang="${lang}"]`).click();
    for (const [i, name] of [
      [2, 'missing'],
      [0, 'privacy'],
      [1, 'letter']
    ]) {
      await footLink(page, L.extra.column[1][i][1]).click();
      expect(await shown(page)).toBe(name);
      seen.push([lang, name, await fits(page)]);
    }
    await k(page, 'search').click();
    await k(page, 'search-q').fill(lang === 'ar' ? 'تصميم' : 'design');
    await k(page, 'search-q').press('Enter');
    expect(await shown(page)).toBe('results');
    seen.push([lang, 'results', await fits(page)]);
    await k(page, 'menu').click();
    await k(page, 'drawer-blog').click();
    await k(page, 'post-0').click();
    await k(page, 'share-preview').click();
    seen.push([lang, 'share card', await fits(page)]);
    await page.evaluate(() => window.Hawiya.preview.reset('site'));
  }
  expect(seen.filter((s) => s[2] > 0)).toEqual([]);
  expect(errors).toEqual([]);
});
