// Inserted values and counts (design system "Hawiya Design System", Language and numbers; Migration step 8c): every
// value put into a sentence is isolated (FSI…PDI), so «#0045DA» or a Latin file name keeps its own direction in an
// Arabic sentence; a list isolates each item, so it reads in order; counts take their plural form (Arabic has six).
'use strict';
const { test, expect } = require('@playwright/test');
const path = require('path');
const { pathToFileURL } = require('url');

const PAGE = pathToFileURL(path.join(__dirname, '../../picker/index.html')).href;
const FSI = '⁨';
const PDI = '⁩';

async function start(page) {
  await page.route('https://fonts.googleapis.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'text/css', body: '' })
  );
  await page.goto(PAGE);
}

test('a value in a sentence is isolated; a list isolates each item and keeps one separator', async ({ page }) => {
  await start(page);
  const out = await page.evaluate(() => {
    const i = window.Hawiya.i18n;
    return {
      one: i.t('saved.created', { name: 'Brand' }),
      list: i.list(['design/DESIGN.md', 'design/tokens.json']),
      nested: i.t('export.saved', { names: i.list(['a.md', 'b.md']) })
    };
  });
  expect(out.one).toContain(FSI + 'Brand' + PDI);
  expect(out.list).toBe(FSI + 'design/DESIGN.md' + PDI + '، ' + FSI + 'design/tokens.json' + PDI);
  // A list is not wrapped again: an outer isolate would make the whole list one left-to-right run.
  expect(out.nested).toContain('مشروعك: ' + FSI + 'a.md' + PDI + '، ' + FSI + 'b.md' + PDI + '.');
});

test('in an Arabic sentence the first file of a list is read first (on the right)', async ({ page }) => {
  await start(page);
  const xs = await page.evaluate(() => {
    const p = document.createElement('p');
    p.dir = 'rtl';
    p.style.cssText = 'position:absolute;inset-inline-start:0;white-space:nowrap;font:16px monospace';
    p.textContent = window.Hawiya.i18n.t('export.saved', { names: window.Hawiya.i18n.list(['first.md', 'second.md']) });
    document.body.appendChild(p);
    const at = (word) => {
      const node = p.firstChild;
      const k = node.textContent.indexOf(word);
      const r = document.createRange();
      r.setStart(node, k);
      r.setEnd(node, k + word.length);
      return r.getBoundingClientRect().left;
    };
    const res = { first: at('first.md'), second: at('second.md') };
    p.remove();
    return res;
  });
  expect(xs.first).toBeGreaterThan(xs.second);
});

test('counts take their plural form in Arabic and English', async ({ page }) => {
  await start(page);
  const forms = (lang) =>
    page.evaluate(
      (lang) => [1, 2, 3, 10, 11, 99, 100].map((n) => window.Hawiya.i18n.plural('rules.more', n).replace(/[⁨⁩]/g, '')),
      lang
    );
  expect(await forms('ar')).toEqual([
    'وسبب آخر.',
    'وسببان آخران.',
    'و3 أسباب أخرى.',
    'و10 أسباب أخرى.',
    'و11 سببًا آخر.',
    'و99 سببًا آخر.',
    'و100 سبب آخر.'
  ]);
  await page.locator('#lang-toggle').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  expect(await forms('en')).toEqual([
    'and one more reason.',
    'and 2 more reasons.',
    'and 3 more reasons.',
    'and 10 more reasons.',
    'and 11 more reasons.',
    'and 99 more reasons.',
    'and 100 more reasons.'
  ]);
});

test('a contrast ratio in an Arabic rule message reads «5.17:1», not «1:5.17»', async ({ page }) => {
  await start(page);
  await page.locator('[data-element="colors"] > .g-toggle').click();
  await page.locator('[data-contrast-level="AAA"]').click();
  const reason = page.locator('#rules [data-rules-block] li').first();
  await expect(reason).toBeVisible();
  const x = await reason.evaluate((li) => {
    const node = [...li.childNodes].find((n) => n.nodeType === 3 && /:1/.test(n.textContent)) || li.firstChild;
    const s = node.textContent;
    const at = (from, len) => {
      const r = document.createRange();
      r.setStart(node, from);
      r.setEnd(node, from + len);
      return r.getBoundingClientRect().left;
    };
    const colon = s.indexOf(':1');
    const num = s.lastIndexOf(String.fromCharCode(0x2068), colon) + 1;
    return { number: at(num, 1), colon: at(colon, 2) };
  });
  // Inside the left-to-right ratio the number comes first, on the left of «:1».
  expect(x.number).toBeLessThan(x.colon);
});
