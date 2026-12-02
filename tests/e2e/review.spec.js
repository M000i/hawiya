// Task 3.4 (R-061, R-065): the review page shows every template of an element, drafts too, each in the four states
// (Arabic and English, light and dark); «Approve» changes the library file and the «reviewed» counter rises by one.
'use strict';
const { test, expect } = require('./stage-test.js');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');

const ROOT = path.join(__dirname, '../..');

function library() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hawiya-review-e2e-'));
  const lib = path.join(dir, 'library');
  fs.cpSync(path.join(ROOT, 'library'), lib, { recursive: true });
  const file = path.join(lib, 'elements', 'radius.json');
  const list = JSON.parse(fs.readFileSync(file, 'utf8'));
  const pill = JSON.parse(JSON.stringify(list[1]));
  Object.assign(pill, {
    id: 'radius-pill',
    name: { ar: 'زوايا كبسولية', en: 'Pill corners' },
    status: { state: 'draft' }
  });
  for (const k of ['sm', 'md', 'lg']) pill.tokens.radius[k].$value.value *= 3;
  list.push(pill);
  fs.writeFileSync(file, JSON.stringify(list, null, 2) + '\n');
  return { dir, lib, file };
}

// How many templates of the copied library are reviewed and how many are drafts.
function counts(lib) {
  const n = { reviewed: 0, draft: 0 };
  const dir = path.join(lib, 'elements');
  for (const f of fs.readdirSync(dir)) {
    for (const t of JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))) if (t && t.status) n[t.status.state]++;
  }
  return n;
}

function start(lib) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [path.join(ROOT, 'tools/review-server.js'), '--library', lib, '--no-open'], {
      stdio: ['ignore', 'pipe', 'inherit']
    });
    let out = '';
    child.stdout.on('data', (d) => {
      out += d;
      const i = out.indexOf('\n');
      if (i !== -1) resolve({ child, url: JSON.parse(out.slice(0, i)).url });
    });
    child.on('error', reject);
  });
}

test('every template in four states; approve changes the file and the counter', async ({ page }) => {
  const L = library();
  const s = await start(L.lib);
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && !/fonts\.g|net::/.test(m.text()) && errors.push(m.text()));
  await page.route('https://fonts.googleapis.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'text/css', body: '' })
  );
  try {
    await page.goto(s.url);
    await expect(page.locator('html')).toHaveAttribute('data-ready', 'true');
    // The token leaves the address bar at once.
    expect(page.url()).not.toContain('token');
    const n = counts(L.lib); // the whole reviewed library (task 3.14); the drafts include the radius-pill draft made above
    expect(n.reviewed).toBeGreaterThanOrEqual(240);
    await expect(page.locator('#count-reviewed')).toHaveText(String(n.reviewed));
    await expect(page.locator('#count-drafts')).toHaveText(String(n.draft));

    await page.locator('.r-tab[data-element="radius"]').click();
    const card = page.locator('.r-card[data-template="radius-pill"]');
    await expect(card).toHaveAttribute('data-state', 'draft');
    // Every corner setting of the copied library, the pill draft included.
    await expect(page.locator('.r-card')).toHaveCount(JSON.parse(fs.readFileSync(L.file, 'utf8')).length);
    // Four states, each a drawn landing scene in its language and mode.
    const scenes = card.locator('.r-scene');
    await expect(scenes).toHaveCount(4);
    await card.scrollIntoViewIfNeeded();
    await expect(card.locator('.r-scene[data-drawn="true"]')).toHaveCount(4);
    const states = await scenes.evaluateAll((hosts) =>
      hosts.map((h) => {
        const scene = h.shadowRoot.querySelector('.scene');
        return [scene.getAttribute('lang'), scene.getAttribute('dir'), scene.getAttribute('data-mode')];
      })
    );
    expect(states).toEqual([
      ['ar', 'rtl', 'light'],
      ['ar', 'rtl', 'dark'],
      ['en', 'ltr', 'light'],
      ['en', 'ltr', 'dark']
    ]);
    // The scene uses this template's corners (the pill radius, 24px medium).
    const radius = await scenes
      .first()
      .evaluate((h) => h.shadowRoot.querySelector('.scene').style.getPropertyValue('--radius-md'));
    expect(radius).toBe('24px');
    // The rest is «Calm corporate» (blue, IBM Plex), whatever identity file sorts first (arabic-heritage, task 3.13).
    const base = await scenes.first().evaluate((h) => {
      const st = h.shadowRoot.querySelector('.scene').style;
      return [st.getPropertyValue('--color-primary'), st.getPropertyValue('--font-body')];
    });
    expect(base[0]).toBe('#2563eb');
    expect(base[1]).toContain('IBM Plex Sans Arabic');

    await card.locator('[data-action="approve"]').click();
    await expect(page.locator('#count-reviewed')).toHaveText(String(n.reviewed + 1));
    await expect(page.locator('#count-drafts')).toHaveText(String(n.draft - 1));
    await expect(page.locator('.r-card[data-template="radius-pill"]')).toHaveAttribute('data-state', 'reviewed');
    const saved = JSON.parse(fs.readFileSync(L.file, 'utf8')).find((t) => t.id === 'radius-pill');
    expect(saved.status.state).toBe('reviewed');
    expect(saved.status.reviewedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);

    // Back to draft, and the interface in English.
    await page.locator('.r-card[data-template="radius-pill"] [data-action="draft"]').click();
    await expect(page.locator('#count-reviewed')).toHaveText(String(n.reviewed));
    await page.locator('#r-lang').click();
    await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
    await expect(page.locator('.r-card[data-template="radius-pill"] [data-action="approve"]')).toHaveText('Approve');
    expect(errors).toEqual([]);
  } finally {
    s.child.kill();
    fs.rmSync(L.dir, { recursive: true, force: true });
  }
});

test('a broken entry gets its own card and never hides the others', async ({ page }) => {
  const L = library();
  const colors = path.join(L.lib, 'elements', 'colors.json');
  const list = JSON.parse(fs.readFileSync(colors, 'utf8'));
  const odd = JSON.parse(JSON.stringify(list[0]));
  Object.assign(odd, { id: 'palette-odd', tags: 'minimal', status: { state: 'draft' } });
  list.splice(1, 0, null, odd);
  fs.writeFileSync(colors, JSON.stringify(list, null, 2) + '\n');
  const s = await start(L.lib);
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.route('https://fonts.googleapis.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'text/css', body: '' })
  );
  try {
    await page.goto(s.url);
    await expect(page.locator('html')).toHaveAttribute('data-ready', 'true');
    // Every palette and the odd draft as cards, the null entry as a broken card; all in file order.
    await expect(page.locator('.r-card[data-template]')).toHaveCount(
      list.filter((t) => t && typeof t === 'object').length
    );
    await expect(page.locator('.r-card[data-broken="2"]')).toHaveCount(1);
    await expect(page.locator('.r-card[data-template="palette-odd"] .r-problems')).toBeVisible();
    await expect(page.locator('.r-card[data-template="palette-odd"] [data-action="approve"]')).toBeDisabled();
    // The library's drafts, the radius test draft and palette-odd (the null entry is no template).
    await expect(page.locator('#count-drafts')).toHaveText(String(counts(L.lib).draft));
    expect(errors).toEqual([]);
  } finally {
    s.child.kill();
    fs.rmSync(L.dir, { recursive: true, force: true });
  }
});

test('without the token the page says how to open it and loads nothing', async ({ page }) => {
  const L = library();
  const s = await start(L.lib);
  try {
    await page.goto(s.url.split('#')[0]);
    await expect(page.locator('#r-message')).toContainText('npm run review');
    await expect(page.locator('.r-card')).toHaveCount(0);
  } finally {
    s.child.kill();
    fs.rmSync(L.dir, { recursive: true, force: true });
  }
});

// Task 3.8: a pair with its own heading family shows it in the scenes' headings, and the page loads its files.
test('a font pair with its own heading family draws it in the scenes and loads it', async ({ page }) => {
  const L = library();
  const s = await start(L.lib);
  const requested = [];
  await page.route('https://fonts.googleapis.com/**', (route) => {
    requested.push(decodeURIComponent(route.request().url()));
    return route.fulfill({ status: 200, contentType: 'text/css', body: '' });
  });
  try {
    await page.goto(s.url);
    await expect(page.locator('html')).toHaveAttribute('data-ready', 'true');
    await page.locator('.r-tab[data-element="fonts"]').click();
    const card = page.locator('.r-card[data-template="pair-ar-el-messiri-tajawal"]');
    await card.scrollIntoViewIfNeeded();
    await expect(card.locator('.r-scene[data-drawn="true"]')).toHaveCount(4);
    const fonts = await card
      .locator('.r-scene')
      .first()
      .evaluate((h) => {
        const scene = h.shadowRoot.querySelector('.scene');
        const h1 = scene.querySelector('h1');
        return [
          scene.style.getPropertyValue('--font-heading'),
          scene.style.getPropertyValue('--font-body'),
          getComputedStyle(h1).fontFamily
        ];
      });
    expect(fonts[0]).toMatch(/^"El Messiri"/);
    expect(fonts[1]).toMatch(/^"Tajawal"/);
    expect(fonts[2]).toMatch(/^"El Messiri"/);
    await expect.poll(() => requested.some((u) => u.includes('family=El+Messiri'))).toBe(true);
  } finally {
    s.child.kill();
    fs.rmSync(L.dir, { recursive: true, force: true });
  }
});

// Task 3.9: a mode setting shows its default mode and whether the app offers the light/dark switch.
test('a mode setting shows its default and its switch', async ({ page }) => {
  const L = library();
  const s = await start(L.lib);
  await page.route('https://fonts.googleapis.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'text/css', body: '' })
  );
  try {
    await page.goto(s.url);
    await expect(page.locator('html')).toHaveAttribute('data-ready', 'true');
    await page.locator('.r-tab[data-element="modes"]').click();
    await expect(page.locator('.r-card[data-template]')).toHaveCount(5);
    await expect(page.locator('.r-card[data-template="modes-dark-only"]')).toContainText('لا يوجد (وضع واحد)');
    await expect(page.locator('.r-card[data-template="modes-light-first"]')).toContainText('متاح للمستخدم');
  } finally {
    s.child.kill();
    fs.rmSync(L.dir, { recursive: true, force: true });
  }
});

// Task 3.9: each shadow template shows its three sizes on a light and on a dark surface, with its own values.
test('a shadow template shows each size on a light and a dark surface', async ({ page }) => {
  const L = library();
  const s = await start(L.lib);
  await page.route('https://fonts.googleapis.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'text/css', body: '' })
  );
  try {
    await page.goto(s.url);
    await expect(page.locator('html')).toHaveAttribute('data-ready', 'true');
    await page.locator('.r-tab[data-element="shadows"]').click();
    const card = page.locator('.r-card[data-template="shadow-crisp"]');
    const tiles = await card
      .locator('.r-shadow-tile')
      .evaluateAll((all) =>
        all.map((t) => [t.parentElement.getAttribute('data-mode'), t.getAttribute('data-size'), t.style.boxShadow])
      );
    expect(tiles).toEqual([
      ['light', 'sm', 'rgb(0, 0, 0) 2px 2px 0px 0px'],
      ['light', 'md', 'rgb(0, 0, 0) 4px 4px 0px 0px'],
      ['light', 'lg', 'rgb(0, 0, 0) 8px 8px 0px 0px'],
      ['dark', 'sm', 'rgba(255, 255, 255, 0.85) 2px 2px 0px 0px'],
      ['dark', 'md', 'rgba(255, 255, 255, 0.85) 4px 4px 0px 0px'],
      ['dark', 'lg', 'rgba(255, 255, 255, 0.85) 8px 8px 0px 0px']
    ]);
    // A size with no shadow (the flat template's small one) draws none.
    const flat = await page
      .locator('.r-card[data-template="shadow-flat"] .r-shadows[data-mode="light"] .r-shadow-tile[data-size="sm"]')
      .evaluate((t) => t.style.boxShadow);
    expect(flat).toBe('none');
  } finally {
    s.child.kill();
    fs.rmSync(L.dir, { recursive: true, force: true });
  }
});

// Task 3.10: an icon style's sample row shows its container and its fill.
test('an icon style shows its icons in its container and fill', async ({ page }) => {
  const L = library();
  const s = await start(L.lib);
  await page.route('https://fonts.googleapis.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'text/css', body: '' })
  );
  try {
    await page.goto(s.url);
    await expect(page.locator('html')).toHaveAttribute('data-ready', 'true');
    await page.locator('.r-tab[data-element="icons"]').click();
    // The fourteen on a light and on a dark surface, each named, at a readable size.
    const row = page.locator('.r-card[data-template="icons-phosphor-fill-circle"] .r-extra');
    await expect(row.locator('.r-icons')).toHaveCount(2);
    await expect(row.locator('.hw-icon')).toHaveCount(28);
    await expect(row.locator('.hw-icon--circle')).toHaveCount(28);
    await expect(row.locator('.r-icons[data-mode="light"] .r-icon-name').nth(3)).toHaveText('بحث');
    const size = await row
      .locator('.r-icons[data-mode="dark"] .hw-icon--circle svg')
      .first()
      .evaluate((n) => n.getBoundingClientRect().width);
    expect(size).toBeGreaterThanOrEqual(26);
    const radius = await row
      .locator('.hw-icon')
      .first()
      .evaluate((n) => getComputedStyle(n).borderRadius);
    expect(radius).toBe('50%');
    await expect(page.locator('.r-card[data-template="icons-lucide-outline"] .r-extra .hw-icon--none')).toHaveCount(28);
  } finally {
    s.child.kill();
    fs.rmSync(L.dir, { recursive: true, force: true });
  }
});

// Task 3.14 (R-065, AC-13): every published template (every reviewed one), drawn as the review page draws it (the
// landing scene of «Calm corporate» with that template in its place), in the four states: no error, the scene in its
// language, direction and mode, and nothing wider than the scene.
test('every published template draws in the four states without errors or overflow', async ({ page }) => {
  test.setTimeout(240000);
  const L = library();
  const s = await start(L.lib);
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && !/fonts\.g|net::/.test(m.text()) && errors.push(m.text()));
  await page.route('https://fonts.googleapis.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'text/css', body: '' })
  );
  try {
    await page.goto(s.url);
    await expect(page.locator('html')).toHaveAttribute('data-ready', 'true');
    const result = await page.evaluate(() => {
      const H = window.Hawiya;
      const base = H.data.identities.find((i) => i.id === 'calm-corporate').templates;
      const host = document.createElement('div');
      host.style.cssText = 'position:absolute;inset-inline-start:0;inset-block-start:0;inline-size:400px';
      document.body.appendChild(host);
      const root = host.attachShadow({ mode: 'open' });
      const STATES = [
        ['ar', 'light'],
        ['ar', 'dark'],
        ['en', 'light'],
        ['en', 'dark']
      ];
      const bad = [];
      let drawn = 0;
      for (const element of Object.keys(H.data.templates)) {
        for (const tpl of H.data.templates[element]) {
          if (!tpl.status || tpl.status.state !== 'reviewed') continue; // the radius-pill draft of this test file
          const selections = {};
          for (const e of Object.keys(base)) selections[e] = { template: e === element ? tpl.id : base[e] };
          let identity;
          try {
            identity = H.resolve.resolve({ name: 'Hawiya', selections }, { templates: H.data.templates });
          } catch (e) {
            bad.push(`${tpl.id}: ${e.message}`);
            continue;
          }
          for (const [L, M] of STATES) {
            const nodes = H.preview.sceneNodes(identity, L, M, 'landing');
            root.textContent = '';
            root.appendChild(nodes[0]);
            root.appendChild(nodes[1]);
            const scene = root.querySelector('.scene');
            const where = `${tpl.id} ${L} ${M}`;
            if (scene.getAttribute('lang') !== L || scene.getAttribute('data-mode') !== M) bad.push(`${where}: state`);
            if (scene.getAttribute('dir') !== (L === 'ar' ? 'rtl' : 'ltr')) bad.push(`${where}: direction`);
            // (The ready sections decide whether the features are cards: a sections template may draw them as a
            // list; every other template is seen with the default sections, whose features are cards.)
            if (!scene.querySelector('.hw-btn') || (element !== 'sections' && !scene.querySelector('.hw-card')))
              bad.push(`${where}: no button or card`);
            if (scene.scrollWidth > scene.clientWidth + 1)
              bad.push(`${where}: ${scene.scrollWidth} > ${scene.clientWidth}`);
            drawn++;
          }
        }
      }
      host.remove();
      return { bad, drawn };
    });
    expect(result.bad).toEqual([]);
    expect(result.drawn).toBeGreaterThanOrEqual(240 * 4);
    expect(errors).toEqual([]);
  } finally {
    s.child.kill();
    fs.rmSync(L.dir, { recursive: true, force: true });
  }
});

// Migration slice 5 (design system "Hawiya Design System"): the review page paints with the picker's shared tokens
// and fonts, and follows the device's light or dark setting like the picker; its specimen grounds stay fixed.
test('the review page uses the picker’s shared colours and fonts, light and dark', async ({ page }) => {
  const L = library();
  const s = await start(L.lib);
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && !/fonts\.g|net::/.test(m.text()) && errors.push(m.text()));
  await page.route('https://fonts.googleapis.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'text/css', body: '' })
  );
  const look = () =>
    page.evaluate(async () => {
      await document.fonts.ready;
      const cs = (sel) => getComputedStyle(document.querySelector(sel));
      return {
        page: cs('body').backgroundColor,
        text: cs('body').color,
        card: cs('.r-card').backgroundColor,
        font: document.fonts.check('16px pk-sans-arabic', 'مراجعة'),
        family: cs('body').fontFamily.split(',')[0]
      };
    });
  try {
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto(s.url);
    await expect(page.locator('html')).toHaveAttribute('data-ready', 'true');
    expect(await look()).toEqual({
      page: 'rgb(236, 238, 240)',
      text: 'rgb(20, 20, 20)',
      card: 'rgb(255, 255, 255)',
      font: true,
      family: 'pk-sans'
    });
    await page.emulateMedia({ colorScheme: 'dark' });
    expect(await look()).toEqual({
      page: 'rgb(20, 20, 20)',
      text: 'rgb(239, 239, 239)',
      card: 'rgb(28, 28, 28)',
      font: true,
      family: 'pk-sans'
    });
    // The shadow samples keep their fixed light ground on a dark page.
    await page.locator('.r-tab[data-element="shadows"]').click();
    await expect(page.locator('.r-shadows[data-mode="light"]').first()).toHaveCSS(
      'background-color',
      'rgb(244, 244, 245)'
    );
    expect(errors).toEqual([]);
  } finally {
    s.child.kill();
    fs.rmSync(L.dir, { recursive: true, force: true });
  }
});

// The tool's own parts on the design system (ReviewCard): the current element is an ink chip (blue is for focus
// only), «اعتماد» is the card's ink button, a disabled button keeps readable text without opacity, and the empty
// message line stays in the page (a live region) without room.
test('the review page: ink for the current tab and for «اعتماد», disabled without opacity, message kept', async ({
  page
}) => {
  const L = library();
  const s = await start(L.lib);
  await page.route('https://fonts.googleapis.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'text/css', body: '' })
  );
  try {
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto(s.url);
    await expect(page.locator('html')).toHaveAttribute('data-ready', 'true');
    const seen = await page.evaluate(() => {
      const cs = (el) => getComputedStyle(el);
      const tab = document.querySelector('.r-tab[aria-current="true"]');
      const approve = document.querySelector('.r-card [data-action="approve"]');
      const off = document.querySelector('.r-card .r-btn:disabled');
      const msg = document.getElementById('r-message');
      const r = msg.getBoundingClientRect();
      return {
        tab: [cs(tab).backgroundColor, cs(tab).color],
        approve: approve.disabled ? null : cs(approve).backgroundColor,
        off: [cs(off).opacity, cs(off).color, cs(off).backgroundColor],
        message: { shown: cs(msg).display !== 'none', empty: msg.textContent === '', size: r.width * r.height },
        card: cs(document.querySelector('.r-card')).borderTopColor
      };
    });
    expect(seen.tab).toEqual(['rgb(20, 20, 20)', 'rgb(255, 255, 255)']);
    expect(seen.off).toEqual(['1', 'rgb(82, 82, 82)', 'rgb(239, 239, 239)']);
    if (seen.approve) expect(seen.approve).toBe('rgb(20, 20, 20)');
    expect(seen.message).toEqual({ shown: true, empty: true, size: 0 });
    expect(seen.card).toBe('rgb(226, 226, 226)'); // a hairline, not a control edge
  } finally {
    s.child.kill();
    fs.rmSync(L.dir, { recursive: true, force: true });
  }
});
