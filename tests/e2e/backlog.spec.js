// Old backlog items fixed on 2026-12-11 (backlog-triage.md): what the page says after Export on the published site
// (B-092) and with a refused name (B-045), the brand of the examples in an English preview (B-093), and the colors
// line with the user's own changes (B-103).
'use strict';
const { test, expect } = require('./stage-test.js');
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const ROOT = path.join(__dirname, '../../picker');
const PAGE = pathToFileURL(path.join(ROOT, 'index.html')).href;
const ar = require('../../picker/i18n/ar.js');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };

function watchErrors(page) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  return errors;
}
async function fonts(page) {
  await page.route('https://fonts.googleapis.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'text/css', body: '' })
  );
}
// The page served from a web address, as on GitHub Pages: every file from the picker folder.
async function fromWeb(page) {
  await fonts(page);
  await page.route('https://hawiya.test/**', (route) => {
    const rel = decodeURIComponent(new URL(route.request().url()).pathname).replace(/^\/+/, '') || 'index.html';
    const file = path.join(ROOT, rel);
    if (!file.startsWith(ROOT) || !fs.existsSync(file)) return route.fulfill({ status: 404, body: '' });
    route.fulfill({
      status: 200,
      contentType: TYPES[path.extname(file)] || 'application/octet-stream',
      body: fs.readFileSync(file)
    });
  });
  await page.goto('https://hawiya.test/index.html');
}

test('B-092: on the published site, Export says the files are ready (not «the page is open as a file»)', async ({
  page
}) => {
  const errors = watchErrors(page);
  await fromWeb(page);
  await page.locator('#export-btn').click();
  await expect(page.locator('#export-status')).toHaveText(ar['export.webMode']);
  expect(errors).toEqual([]);
});

test('B-092: opened as a file, Export still says so', async ({ page }) => {
  await fonts(page);
  await page.goto(PAGE);
  await page.locator('#export-btn').click();
  await expect(page.locator('#export-status')).toHaveText(ar['export.fileMode']);
});

test('B-045: with a refused name in the field, Export says the files keep the previous name', async ({ page }) => {
  await fonts(page);
  await page.goto(PAGE);
  const before = await page.evaluate(() => window.Hawiya.state.identity().name);
  const field = page.locator('#identity-name');
  await field.fill('   ');
  await field.blur();
  await expect(field).toHaveAttribute('aria-invalid', 'true');
  await page.locator('#export-btn').click();
  await expect(page.locator('#export-status')).toContainText(
    ar['export.refusedName'].replace('{name}', '\u2068' + before + '\u2069')
  );
  // a valid name again: no such line
  await field.fill('متجر الورد');
  await field.blur();
  await page.locator('#export-btn').click();
  await expect(page.locator('#export-status')).toHaveText(ar['export.fileMode']);
});

test('B-093: a ready identity shows its English name on English examples, its Arabic name on Arabic ones', async ({
  page
}) => {
  await fonts(page);
  await page.goto(PAGE);
  const names = await page.evaluate(() => {
    const id = window.Hawiya.data.identities.find((i) => i.id === 'calm-corporate');
    window.Hawiya.identities.use('calm-corporate');
    return id.name;
  });
  const text = () => page.evaluate(() => document.getElementById('preview').shadowRoot.textContent);
  await page.locator('[data-preview-lang="ar"]').click();
  await expect.poll(text).toContain(names.ar);
  await page.locator('[data-preview-lang="en"]').click();
  await expect.poll(text).toContain(names.en);
  expect(await text()).not.toContain(names.ar);
});

test('B-103: a choice with the user’s own changes says so in its line', async ({ page }) => {
  await fonts(page);
  await page.goto(PAGE);
  const line = page.locator('[data-element="colors"] > .g-toggle .g-toggle-current');
  const plain = await line.textContent();
  expect(plain).not.toContain('بتعديلك');
  await page.evaluate(() =>
    window.Hawiya.state.change((c) => {
      c.selections.colors.overrides = { primary: '#7c3aed' };
    }, 'colors')
  );
  await expect(line).toHaveText(ar['gallery.adjusted'].replace('{name}', '\u2068' + plain + '\u2069'));
});

test('B-037: a change in another window of the same project shows a warning; nothing is merged', async ({
  context
}) => {
  const a = await context.newPage();
  const b = await context.newPage();
  for (const p of [a, b]) {
    await fonts(p);
    await p.goto(PAGE);
  }
  const note = a.locator('#other-tab');
  await expect(note).toBeHidden();
  const before = await a.evaluate(() => window.Hawiya.state.identity().name);
  const name = b.locator('#identity-name');
  await name.fill('متجر الورد');
  await name.blur();
  await expect(note).toHaveText(ar['storage.otherTab']);
  // this window keeps what it shows
  expect(await a.evaluate(() => window.Hawiya.state.identity().name)).toBe(before);
  // the window that made the change says nothing
  await expect(b.locator('#other-tab')).toBeHidden();
});
