#!/usr/bin/env node
'use strict';
/* global document, getComputedStyle, window */

/*
 * «طابق» (catalog plan, phase 5): does a build match its Hawiya pack? For the owner, never published, not part of
 * the skill. A build tool gets the pack (design/), builds, and this tool measures the result against the pack.
 *
 *   npm run tabiq -- --design <dir> --site <dir> [--out <dir>] [--max-views <n>]
 *   npm run tabiq -- --design <dir> --app <dir>  [--out <dir>]
 *
 *   --design   the pack folder (identity.json, tokens.json, tokens.css, DESIGN.md)
 *   --site     a web build: its index.html is opened in a hidden Chrome (HAWIYA_PW_CHANNEL as in the browser tests),
 *              and every page and view its links reach (same site, up to --max-views, default 30) is measured at
 *              1280px in light and dark and at 375px in light. The design folder's common parent is served, so a
 *              site may link ../design/tokens.css.
 *   --app      an app build (Flutter, SwiftUI, Compose, React Native): its source is read, not run.
 *   --out      where report.md, report.json and (for a site) the screenshots go. Default: <site or app>/../tabiq
 *
 * What a site is measured on (each value counted once per element that shows it):
 *   colors     text, background and border colors: the pack's own (tokens.css in that mode, ramps included), the
 *              pack's color with transparency, or a mix of one with the background, surface or white/black (the
 *              tints the reference layouts write with color-mix). Anything else is off the palette.
 *   fonts      the first family of every text is one of the pack's families (or the device font, when the pack
 *              chose it), and the pack's fonts are loaded.
 *   sizes      every text size is one of the pack's sizes (as tokens.css gives them at that width).
 *   corners    every corner is a pack radius, 0, or round (half the box or more).
 *   spacing    every padding and gap is a pack space (the scale, the button and card padding, the icon size).
 *   contrast   text below 4.5:1 (3:1 when large) against what is behind it; text over a picture or a gradient is
 *              not judged.
 *   modes      the page opens in the pack's mode, and dark is reached the pack's way (<html data-theme="dark">).
 *   width      nothing scrolls sideways at 375px.
 *   screens    the pack's screens found: a view whose address, data-screen mark, title, main headings or current
 *              navigation item names the screen (its id, or its Arabic or English name).
 *   texts      the pack's ready texts (the screens' and the domain's) found in the site's files or views.
 * An app is measured on its source: the pack's theme file is there and used, and the colors, text sizes, corners and
 * spaces written as numbers outside it are the pack's.
 *
 * The report says how far the build is from the pack, not whether it is good: a tool that departs from the pack
 * shows where the pack's wording should change. Exit 0 when measured, 1 on a wrong call or a site that cannot open.
 */

const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');

const VIEWPORTS = { wide: { width: 1280, height: 800 }, phone: { width: 375, height: 812 } };
const NATIVE_FILES = ['hawiya_theme.dart', 'HawiyaTheme.swift', 'HawiyaTheme.kt', 'hawiya-theme.ts'];
// The names each theme file gives the app (a build that names one of them uses the file).
const NATIVE_USE =
  /\b(HawiyaColors|HawiyaColor|HawiyaText|HawiyaTextStyle|HawiyaSpace|HawiyaRadius|HawiyaSizes|hawiyaTheme|hawiyaColors|hawiyaText|HawiyaTheme|hawiyaThemeMode|HawiyaLayout|HawiyaMode)\b/;
const SOURCE_EXT = {
  '.dart': 'dart',
  '.swift': 'swift',
  '.kt': 'kotlin',
  '.ts': 'ts',
  '.tsx': 'ts',
  '.js': 'ts',
  '.jsx': 'ts'
};
const SKIP_DIRS = new Set([
  'node_modules',
  '.git',
  'build',
  '.dart_tool',
  'ios',
  'android',
  'macos',
  'linux',
  'windows',
  'web',
  'test',
  '.build',
  'Pods'
]);

/* ---------- colors ---------- */

// "rgb(1, 2, 3)", "rgba(1, 2, 3, 0.5)", "#abc", "#aabbcc", "#aabbccdd", "color(srgb 0.1 0.2 0.3 / 0.5)" -> [r, g, b, a]
function parseColor(text) {
  const s = String(text || '')
    .trim()
    .toLowerCase();
  let m = /^#([0-9a-f]{3,8})$/.exec(s);
  if (m) {
    let h = m[1];
    if (h.length === 3 || h.length === 4) h = h.replace(/./g, (c) => c + c);
    if (h.length !== 6 && h.length !== 8) return null;
    const n = (i) => parseInt(h.slice(i, i + 2), 16);
    return [n(0), n(2), n(4), h.length === 8 ? n(6) / 255 : 1];
  }
  m = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/.exec(s);
  if (m) {
    const a = m[4] === undefined ? 1 : m[4].endsWith('%') ? parseFloat(m[4]) / 100 : parseFloat(m[4]);
    return [+m[1], +m[2], +m[3], a];
  }
  m = /^color\(srgb\s+([\d.e-]+)\s+([\d.e-]+)\s+([\d.e-]+)(?:\s*\/\s*([\d.]+%?))?\s*\)$/.exec(s);
  if (m) {
    const a = m[4] === undefined ? 1 : m[4].endsWith('%') ? parseFloat(m[4]) / 100 : parseFloat(m[4]);
    return [m[1] * 255, m[2] * 255, m[3] * 255, a];
  }
  if (s === 'transparent') return [0, 0, 0, 0];
  return null;
}
function hex(c) {
  return (
    '#' +
    c
      .slice(0, 3)
      .map((v) => Math.round(v).toString(16).padStart(2, '0'))
      .join('') +
    (c[3] < 1 ? ' @' + Math.round(c[3] * 100) + '%' : '')
  );
}
function dist(a, b) {
  return Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]), Math.abs(a[2] - b[2]));
}
// The nearest point to c on the line from base to token (a color-mix of the two), as the largest channel distance.
function mixDist(c, token, base) {
  let num = 0;
  let den = 0;
  for (let i = 0; i < 3; i++) {
    num += (c[i] - base[i]) * (token[i] - base[i]);
    den += (token[i] - base[i]) * (token[i] - base[i]);
  }
  if (den === 0) return dist(c, base);
  const k = Math.min(1, Math.max(0, num / den));
  return dist(
    c,
    [0, 1, 2].map((i) => base[i] + k * (token[i] - base[i]))
  );
}
/*
 * Where a color stands against a palette ({ tokens: [[r,g,b]], bases: [[r,g,b]] }), tolerance 3 of 255 per channel:
 * 'token' (one of them, any transparency), 'tint' (a mix of one with a base), or 'off'.
 */
function classifyColor(color, palette, tol) {
  const t = tol === undefined ? 3 : tol;
  const c = typeof color === 'string' ? parseColor(color) : color;
  if (!c) return 'off';
  if (palette.tokens.some((p) => dist(c, p) <= t)) return 'token';
  for (const p of palette.tokens) for (const b of palette.bases) if (mixDist(c, p, b) <= t) return 'tint';
  return 'off';
}

/* ---------- contrast ---------- */

function luminance(c) {
  const f = (v) => {
    const x = v / 255;
    return x <= 0.04045 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
}
function over(top, bottom) {
  const a = top[3];
  return [0, 1, 2].map((i) => top[i] * a + bottom[i] * (1 - a)).concat(1);
}
function contrast(fg, bg) {
  const a = luminance(fg);
  const b = luminance(bg);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

/* ---------- scales ---------- */

function onScale(value, list, tol) {
  const t = tol === undefined ? 0.5 : tol;
  return list.some((v) => Math.abs(v - value) <= t);
}
function pct(good, all) {
  return all ? Math.round((1000 * good) / all) / 10 : null;
}

/* ---------- the pack ---------- */

function readPack(dir) {
  const read = (n) => fs.readFileSync(path.join(dir, n), 'utf8');
  const identity = JSON.parse(read('identity.json'));
  const tokens = JSON.parse(read('tokens.json'));
  const css = read('tokens.css');
  const md = fs.existsSync(path.join(dir, 'DESIGN.md')) ? read('DESIGN.md') : '';
  return { dir, identity, tokens, css, md };
}
// Every color the tokens.json names (both modes, the ramps, the charts): [[r,g,b]].
function jsonColors(tokens) {
  const out = [];
  (function walk(o) {
    if (!o || typeof o !== 'object') return;
    if (o.$value !== undefined) {
      if (o.$value && o.$value.hex) out.push(parseColor(o.$value.hex).slice(0, 3));
      return;
    }
    for (const k of Object.keys(o)) if (!k.startsWith('$')) walk(o[k]);
  })(tokens.color || {});
  return out;
}
function families(tokens) {
  const f = (tokens.font && tokens.font.family) || {};
  const out = new Set();
  for (const k of Object.keys(f)) {
    const list = f[k].$value || [];
    for (const name of list) out.add(String(name).replace(/["']/g, '').trim().toLowerCase());
  }
  return out;
}
const GENERIC = new Set([
  'system-ui',
  'sans-serif',
  'serif',
  'monospace',
  'ui-sans-serif',
  'ui-serif',
  'ui-monospace',
  '-apple-system',
  'blinkmacsystemfont',
  'cursive',
  'fantasy'
]);
// The pack's own families (every one named that is not a generic or device name).
function ownFamilies(tokens) {
  const f = (tokens.font && tokens.font.family) || {};
  const out = new Set();
  for (const k of Object.keys(f)) {
    for (const n of (f[k].$value || []).map((x) => String(x).replace(/["']/g, '').trim()))
      if (!GENERIC.has(n.toLowerCase()) && !/^(segoe ui|roboto|helvetica|arial|tahoma|sf pro.*|geeza pro)$/i.test(n))
        out.add(n);
  }
  return [...out];
}

// The chosen screens, with their names: [{ id, ar, en }]. From the identity's blueprint, else from DESIGN.md.
function screensOf(pack, blueprints) {
  const ext = pack.identity.extensions || {};
  const choice = ext.blueprint;
  if (choice && blueprints) {
    const bp = blueprints.get(choice.domain);
    if (bp) {
      return choice.screens
        .map((id) => bp.screens.find((s) => s.id === id))
        .filter(Boolean)
        .map((s) => ({ id: s.id, ar: s.name.ar, en: s.name.en }));
    }
  }
  const at = pack.md.indexOf('\n## Screens\n');
  if (at < 0) return [];
  const end = pack.md.indexOf('\n### Reference layouts', at);
  const part = pack.md.slice(at, end < 0 ? undefined : end);
  return [...part.matchAll(/\n### (.+?) \(`([A-Za-z0-9_-]+)`\)\n/g)].map((m) => ({ id: m[2], ar: '', en: m[1] }));
}
// The ready texts the build should carry: the domain's, and those of the chosen screens. [{ key, ar, en }]
function readyTexts(pack, blueprints) {
  const choice = (pack.identity.extensions || {}).blueprint;
  if (!choice || !blueprints) return [];
  const bp = blueprints.get(choice.domain);
  if (!bp || !bp.copy) return [];
  return bp.copy
    .filter((c) => !c[1] || choice.screens.includes(c[1]))
    .map((c) => ({ key: c[0], ar: c[2].ar, en: c[2].en }));
}
function plain(s) {
  return String(s || '')
    .replace(/[ً-ْـ]/g, '')
    .replace(/[‌-‏]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}
// True when the text (or, when it has {placeholders}, its longest fixed part of 6 letters or more) is in the haystack.
function textFound(haystack, text) {
  const parts = plain(text)
    .split(/\{[^}]*\}/)
    .map((p) => p.trim())
    .filter(Boolean)
    .sort((a, b) => b.length - a.length);
  if (!parts.length) return false;
  const key = parts[0].length >= 6 || parts.length === 1 ? parts[0] : null;
  return key ? haystack.includes(key) : false;
}
function idForms(id) {
  const kebab = id.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
  return [...new Set([id.toLowerCase(), kebab, kebab.replace(/-/g, '_'), kebab.replace(/-/g, '')])];
}
// Does a view name the screen? view: { url, marks, title, heads, current }
function viewNames(view, screen) {
  if (view.marks.includes(screen.id)) return 'mark';
  const u = decodeURIComponent(view.url).toLowerCase();
  const tail = u.replace(/^[a-z]+:\/\/[^/]+/, '');
  for (const f of idForms(screen.id))
    if (new RegExp('(^|[/#=_.-])' + f.replace(/[-_]/g, '[-_]?') + '([/#?&._-]|$)').test(tail)) return 'address';
  const names = [screen.ar, screen.en].map(plain).filter((n) => n.length >= 3);
  const said = [view.title, view.current].concat(view.heads).map(plain);
  if (names.some((n) => said.some((s) => s === n || s.includes(n)))) return 'name';
  return null;
}

/* ---------- reading a site ---------- */

function serve(root) {
  const TYPES = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.json': 'application/json',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.webp': 'image/webp',
    '.woff2': 'font/woff2',
    '.woff': 'font/woff',
    '.ico': 'image/x-icon'
  };
  const server = http.createServer((req, res) => {
    let p;
    try {
      p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    } catch {
      res.writeHead(400).end();
      return;
    }
    const file = path.join(root, p);
    if (!file.startsWith(root + path.sep) && file !== root) {
      res.writeHead(403).end();
      return;
    }
    let f = file;
    if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
    if (!fs.existsSync(f)) {
      res.writeHead(404).end();
      return;
    }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(f).toLowerCase()] || 'application/octet-stream' });
    fs.createReadStream(f).pipe(res);
  });
  return new Promise((ok) => server.listen(0, '127.0.0.1', () => ok(server)));
}
function commonParent(a, b) {
  const x = path.resolve(a).split(path.sep);
  const y = path.resolve(b).split(path.sep);
  let i = 0;
  while (i < x.length && i < y.length && x[i] === y[i]) i++;
  return x.slice(0, i).join(path.sep) || path.sep;
}
// The links of a view that stay on the site: other pages, and views of a one-page site (#hash).
function siteLinks(hrefs, base, origin) {
  const out = [];
  for (const h of hrefs) {
    if (!h || /^(mailto|tel|javascript|data):/i.test(h)) continue;
    let u;
    try {
      u = new URL(h, base);
    } catch {
      continue;
    }
    if (u.origin !== origin) continue;
    if (!/\.html?$|\/$/i.test(u.pathname)) continue;
    u.search = '';
    out.push(u.href.replace(/#$/, ''));
  }
  return [...new Set(out)];
}
function allFiles(dir, exts) {
  const out = [];
  (function walk(d) {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      if (e.name.startsWith('.')) continue;
      const p = path.join(d, e.name);
      if (e.isDirectory()) {
        if (!SKIP_DIRS.has(e.name)) walk(p);
      } else if (!exts || exts.includes(path.extname(e.name).toLowerCase())) out.push(p);
    }
  })(dir);
  return out.sort();
}

// In the page: the pack's values as tokens.css gives them here (this width, this mode).
function probeTokens(cssText) {
  const style = document.createElement('style');
  style.textContent = cssText;
  document.head.appendChild(style);
  const names = [...new Set([...cssText.matchAll(/(--[a-z0-9-]+)\s*:/g)].map((m) => m[1]))];
  const box = document.createElement('div');
  document.body.appendChild(box);
  const out = { colors: [], sizes: [], spaces: [], radii: [] };
  for (const n of names) {
    if (n.startsWith('--color-')) {
      box.style.color = 'rgb(1, 2, 3)';
      box.style.color = 'var(' + n + ')';
      const v = getComputedStyle(box).color;
      if (v !== 'rgb(1, 2, 3)') out.colors.push(v);
    } else if (n.startsWith('--font-size-')) {
      box.style.fontSize = 'var(' + n + ')';
      out.sizes.push(parseFloat(getComputedStyle(box).fontSize));
      box.style.fontSize = '';
    } else if (/^--(space-\d|button-padding|card-padding|icon-size)/.test(n)) {
      box.style.paddingTop = 'var(' + n + ')';
      out.spaces.push(parseFloat(getComputedStyle(box).paddingTop));
      box.style.paddingTop = '';
    } else if (n.startsWith('--radius-')) {
      box.style.borderTopLeftRadius = 'var(' + n + ')';
      out.radii.push(parseFloat(getComputedStyle(box).borderTopLeftRadius));
      box.style.borderTopLeftRadius = '';
    }
  }
  box.remove();
  style.remove();
  return out;
}

// In the page: what every shown element uses.
function collect() {
  const cut = (s, n) => (s.length > n ? s.slice(0, n) + '…' : s);
  const name = (el) => {
    let s = el.tagName.toLowerCase();
    if (el.id) s += '#' + el.id;
    else if (el.classList.length) s += '.' + [...el.classList].slice(0, 2).join('.');
    return s;
  };
  const where = (el) => {
    const parts = [];
    for (let e = el; e && e !== document.body && parts.length < 3; e = e.parentElement) parts.unshift(name(e));
    return parts.join(' > ');
  };
  const out = { texts: [], fills: [], borders: [], radii: [], spaces: [], gaps: [] };
  const rootBg = getComputedStyle(document.documentElement).backgroundColor;
  const bodyBg = getComputedStyle(document.body).backgroundColor;
  const shown = (el, cs) => {
    if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0) return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  };
  // The layers behind an element, nearest first: [color, ...] or null when a picture or gradient is among them.
  const behind = (el) => {
    const layers = [];
    for (let e = el; e; e = e.parentElement) {
      const cs = getComputedStyle(e);
      if (cs.backgroundImage && cs.backgroundImage !== 'none') return null;
      if (cs.backgroundColor && cs.backgroundColor !== 'rgba(0, 0, 0, 0)') layers.push(cs.backgroundColor);
    }
    return layers;
  };
  for (const el of document.body.querySelectorAll('*')) {
    if (el.closest('svg') && el.tagName.toLowerCase() !== 'svg') continue;
    const cs = getComputedStyle(el);
    if (!shown(el, cs)) continue;
    const at = where(el);
    const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
    if (own) {
      out.texts.push({
        color: cs.color,
        family: cs.fontFamily,
        size: parseFloat(cs.fontSize),
        weight: +cs.fontWeight || 400,
        behind: behind(el),
        at,
        text: cut(el.textContent.trim().replace(/\s+/g, ' '), 40)
      });
    }
    if (cs.backgroundColor && cs.backgroundColor !== 'rgba(0, 0, 0, 0)') out.fills.push({ v: cs.backgroundColor, at });
    for (const side of ['Top', 'Right', 'Bottom', 'Left']) {
      if (parseFloat(cs['border' + side + 'Width']) > 0 && cs['border' + side + 'Style'] !== 'none') {
        out.borders.push({ v: cs['border' + side + 'Color'], at });
        break;
      }
    }
    const r = el.getBoundingClientRect();
    const half = Math.min(r.width, r.height) / 2;
    for (const c of ['TopLeft', 'TopRight', 'BottomRight', 'BottomLeft']) {
      const raw = cs['border' + c + 'Radius'];
      if (!raw || raw === '0px') continue;
      const v = raw.endsWith('%') ? (parseFloat(raw) >= 50 ? Infinity : -1) : parseFloat(raw);
      out.radii.push({ v: v >= half - 0.5 ? Infinity : v, at });
      break;
    }
    for (const side of ['Top', 'Right', 'Bottom', 'Left']) {
      const v = parseFloat(cs['padding' + side]);
      if (v > 0) out.spaces.push({ v, at, k: 'padding' });
    }
    if (/flex|grid/.test(cs.display)) {
      for (const g of ['rowGap', 'columnGap']) {
        const v = parseFloat(cs[g]);
        if (v > 0) out.gaps.push({ v, at, k: 'gap' });
      }
    }
  }
  const heads = [...document.querySelectorAll('h1, h2, [role="heading"][aria-level="1"]')]
    .filter((h) => getComputedStyle(h).display !== 'none' && h.getBoundingClientRect().height > 0)
    .slice(0, 3)
    .map((h) => h.textContent.trim().replace(/\s+/g, ' '));
  const cur = document.querySelector('[aria-current="page"], [aria-current="true"], [aria-selected="true"]');
  return {
    out,
    rootBg,
    bodyBg,
    title: document.title,
    heads,
    current: cur ? cur.textContent.trim().replace(/\s+/g, ' ') : '',
    marks: [...document.querySelectorAll('[data-screen]')].map((e) => e.getAttribute('data-screen')),
    hrefs: [...document.querySelectorAll('a[href]')].map((a) => a.getAttribute('href')),
    sideways: document.documentElement.scrollWidth > window.innerWidth + 1,
    text: document.body.innerText,
    theme: document.documentElement.getAttribute('data-theme')
  };
}

// In the page: the look of each button and text field (selectors given), as words: fill, border, corners, underline.
function partsOf(sel) {
  const alpha = (c) => {
    const m = /rgba?\(([^)]+)\)/.exec(c);
    if (!m) return 1;
    const p = m[1].split(/[\s,/]+/).filter(Boolean);
    return p.length > 3 ? parseFloat(p[3]) : 1;
  };
  const sig = (el) => {
    const cs = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    const fill = cs.backgroundImage !== 'none' || alpha(cs.backgroundColor) > 0.05 ? 'filled' : 'no fill';
    // A border the color of the fill draws nothing of its own.
    const w = ['Top', 'Right', 'Bottom', 'Left'].map(
      (s) =>
        parseFloat(cs['border' + s + 'Width']) > 0 &&
        cs['border' + s + 'Style'] !== 'none' &&
        alpha(cs['border' + s + 'Color']) > 0.05 &&
        !(fill === 'filled' && cs['border' + s + 'Color'] === cs.backgroundColor)
    );
    const n = w.filter(Boolean).length;
    const border = n === 4 ? 'outlined' : n === 0 ? 'no border' : w[2] && n === 1 ? 'bottom line only' : 'some sides';
    const raw = cs.borderTopLeftRadius;
    const px = parseFloat(raw) || 0;
    let radius = 'rounded';
    if (raw.endsWith('%')) radius = parseFloat(raw) >= 50 ? 'round' : 'rounded';
    else if (px === 0) radius = 'square';
    else if (px >= Math.min(r.width, r.height) / 2 - 0.5) radius = 'round';
    const parts = [fill, border, radius];
    if (/underline/.test(cs.textDecorationLine)) parts.push('underlined text');
    return parts.join(', ');
  };
  const shown = (el) => {
    const cs = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    return cs.display !== 'none' && cs.visibility !== 'hidden' && r.width > 0 && r.height > 0;
  };
  const pick = (q, withText) =>
    [...document.querySelectorAll(q)]
      .filter(shown)
      // An action button has a word on it; tabs, menu items, options and switches are other parts.
      .filter(
        (el) =>
          !withText ||
          (/\p{L}{2}/u.test(el.textContent) &&
            !el.closest('[role="tab"], [role="menuitem"], [role="option"], [role="switch"]'))
      )
      .map(sig);
  return { button: pick(sel.button, true), input: pick(sel.input, false) };
}
const PART_SELECTORS = {
  button: 'button, [role="button"], input[type="submit"], input[type="button"], a[class*="btn"], a[class*="button"]',
  input:
    'input[type="text"], input[type="email"], input[type="search"], input[type="tel"], input[type="password"], input[type="number"], input:not([type]), textarea'
};
// The chosen button and field styles' code: the identity's own (extensions.recipes), else the library's by id.
function chosenRecipes(identity) {
  const ext = identity.extensions || {};
  const ids = ext.components || {};
  const own = ext.recipes || {};
  const out = {};
  let lib = null;
  for (const [kind, element] of [
    ['button', 'buttons'],
    ['input', 'inputs']
  ]) {
    if (own[kind] && own[kind].css) {
      out[kind] = { id: ids[kind], css: own[kind].css, html: own[kind].html };
      continue;
    }
    if (!ids[kind]) continue;
    try {
      if (!lib) {
        const build = require('./build.js');
        lib = build.select(build.load(path.join(__dirname, '..', 'library'))).data.templates;
      }
      const t = (lib[element] || []).find((x) => x.id === ids[kind]);
      if (t && t.recipe) out[kind] = { id: t.id, css: t.recipe.css, html: t.recipe.html };
    } catch {
      /* no library here: the parts are not judged */
    }
  }
  return out;
}

async function launch() {
  const { chromium } = require('@playwright/test');
  const channel = process.env.HAWIYA_PW_CHANNEL || 'chrome';
  return chromium.launch({ channel: channel === 'chromium' ? undefined : channel, headless: true });
}

// Opens a screen at the address DESIGN.md asks for: <id>.html next to the start page, or the start page's #<id>
// (or #/<id>) when it shows something other than the start page. The address, or null.
async function openByAddress(browser, start, screen, startSig) {
  const tries = [];
  for (const f of idForms(screen.id)) tries.push(new URL(f + '.html', start).href, start + '#' + f, start + '#/' + f);
  for (const url of tries) {
    // A fresh page for each try: a hash on a page already open would not load it again.
    const page = await browser.newPage({ viewport: VIEWPORTS.wide });
    try {
      const resp = await page.goto(url).catch(() => null);
      if (!resp || resp.status() >= 400) continue;
      await settle(page);
      const got = await page.evaluate(collect).catch(() => null);
      if (got && (!url.includes('#') || got.text.replace(/\s+/g, ' ').trim() !== startSig)) return url;
    } finally {
      await page.close();
    }
  }
  return null;
}

async function settle(page) {
  await page.waitForLoadState('load').catch(() => {});
  await page.waitForLoadState('networkidle', { timeout: 4000 }).catch(() => {});
  await page.evaluate(() => document.fonts && document.fonts.ready).catch(() => {});
  // Scroll through the page once, so parts that appear when scrolled to (reveal on scroll) are shown, then back.
  await page
    .evaluate(async () => {
      const step = Math.max(200, window.innerHeight * 0.8);
      for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 40));
      }
      window.scrollTo(0, 0);
    })
    .catch(() => {});
  await page.waitForTimeout(400);
}

async function measureSite(pack, siteDir, outDir, opts) {
  const blueprints = loadBlueprints();
  const root = commonParent(pack.dir, siteDir);
  const server = await serve(root);
  const origin = 'http://127.0.0.1:' + server.address().port;
  const start = origin + '/' + path.relative(root, path.join(siteDir, 'index.html')).split(path.sep).join('/');
  const browser = await launch();
  const shots = path.join(outDir, 'shots');
  fs.mkdirSync(shots, { recursive: true });
  const result = { kind: 'site', views: [], passes: {}, problems: [] };
  try {
    // The pack's values at each width and mode.
    const palettes = {};
    for (const [vw, size] of Object.entries(VIEWPORTS)) {
      for (const mode of ['light', 'dark']) {
        const page = await browser.newPage({ viewport: size });
        await page.setContent('<!doctype html><html data-theme="' + mode + '"><head></head><body></body></html>');
        palettes[vw + ':' + mode] = await page.evaluate(probeTokens, pack.css);
        await page.close();
      }
    }
    // The chosen button and field, drawn from their own code with the pack's tokens.
    const recipes = chosenRecipes(pack.identity);
    const chosen = {};
    if (Object.keys(recipes).length) {
      const page = await browser.newPage({ viewport: VIEWPORTS.wide });
      const fill = (h) => String(h || '').replace(/\{[A-Za-z]+\}/g, 'نص');
      const all = Object.values(recipes);
      await page.setContent(
        '<!doctype html><html dir="rtl" data-theme="light"><head><style>' +
          pack.css +
          all.map((r) => r.css).join('\n') +
          '</style></head><body>' +
          all.map((r) => fill(r.html)).join('') +
          '</body></html>'
      );
      const got = await page.evaluate(partsOf, { button: '.hw-btn', input: '.hw-input' });
      if (recipes.button && got.button[0]) chosen.button = { id: recipes.button.id, look: got.button[0] };
      if (recipes.input && got.input[0]) chosen.input = { id: recipes.input.id, look: got.input[0] };
      await page.close();
    }
    const partTally = { button: {}, input: {} };
    const json = jsonColors(pack.tokens);
    const paletteOf = (key) => {
      const p = palettes[key];
      const tokens = p.colors.map((c) => parseColor(c).slice(0, 3)).concat(json);
      const mode = key.split(':')[1];
      const bases = [
        [255, 255, 255],
        [0, 0, 0]
      ];
      // The mode's background and surface (tokens.css lists them by name; a tint mixes a color into one of them).
      for (const n of ['background', 'surface']) {
        const t = pack.tokens.color && pack.tokens.color[mode] && pack.tokens.color[mode][n];
        if (t && t.$value && t.$value.hex) bases.push(parseColor(t.$value.hex).slice(0, 3));
      }
      return { tokens, bases };
    };

    // Find the views: the start page, then every page and view its links reach.
    const page = await browser.newPage({ viewport: VIEWPORTS.wide });
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e.message || e).slice(0, 200)));
    const queue = [start];
    const seen = new Set();
    const texts = new Set();
    let startSig = '';
    const max = opts.maxViews || 30;
    const views = [];
    while (queue.length && views.length < max) {
      const url = queue.shift();
      if (seen.has(url)) continue;
      seen.add(url);
      const resp = await page.goto(url).catch((e) => ({ error: e }));
      // A link to a place on the same page answers null (no new document): it is a view, not a broken link.
      if ((resp && resp.error) || (resp && resp.status && resp.status() >= 400)) {
        if (url === start) throw new Error('the site does not open: ' + start);
        result.problems.push('a link leads nowhere: ' + url.replace(origin, ''));
        continue;
      }
      await settle(page);
      const first = await page.evaluate(collect);
      const sig = first.text.replace(/\s+/g, ' ').trim();
      if (texts.has(sig)) continue;
      if (!texts.size) startSig = sig;
      texts.add(sig);
      views.push({ url, title: first.title, heads: first.heads, current: first.current, marks: first.marks });
      for (const l of siteLinks(first.hrefs, url, origin)) if (!seen.has(l)) queue.push(l);
    }
    result.views = views.map((v) => ({ ...v, url: v.url.replace(origin, '') }));
    result.jsErrors = [...new Set(errors)].slice(0, 10);

    // Measure every view: wide light, wide dark, phone light. And how it opens on a dark device.
    const tally = {};
    const offs = {};
    const lows = [];
    const sideways = [];
    let darkReached = 0;
    let darkTried = 0;
    let opensRight = 0;
    let opensTried = 0;
    const fontsLoaded = {};
    const fams = families(pack.tokens);
    for (const m of pack.css.matchAll(/font-family:\s*"([^"]+)"/g)) fams.add(m[1].toLowerCase());
    const own = ownFamilies(pack.tokens);
    const rule = modeRule(pack.identity);
    const opensIn = rule.open;
    const MODES = rule.only ? [rule.only] : ['light', 'dark'];
    const passes = MODES.map((m) => ['wide', m]).concat([['phone', MODES[0]]]);
    const add = (k, good) => {
      tally[k] = tally[k] || { good: 0, all: 0 };
      tally[k].all++;
      if (good) tally[k].good++;
    };
    const off = (k, v, at) => {
      offs[k] = offs[k] || {};
      const e = (offs[k][v] = offs[k][v] || { n: 0, at });
      e.n++;
    };
    let i = 0;
    for (const v of views) {
      i++;
      for (const [vw, mode] of passes) {
        const p = await browser.newPage({ viewport: VIEWPORTS[vw], colorScheme: mode });
        await p.goto(v.url).catch(() => {});
        await settle(p);
        const before = await p.evaluate(collect);
        if (vw === 'wide') {
          // As it opens on a device in this mode, before the pack's switch: the pack's own mode, or the device's.
          const bg = parseColor(before.bodyBg !== 'rgba(0, 0, 0, 0)' ? before.bodyBg : before.rootBg) || [
            255, 255, 255, 1
          ];
          const want = opensIn === 'system' ? mode : opensIn;
          opensTried++;
          if (luminance(bg) < 0.2 === (want === 'dark')) opensRight++;
        }
        await p.evaluate((m) => document.documentElement.setAttribute('data-theme', m), mode);
        await p.waitForTimeout(120);
        const got = await p.evaluate(collect);
        if (mode === 'dark' && !rule.only) {
          darkTried++;
          const bg = parseColor(got.bodyBg !== 'rgba(0, 0, 0, 0)' ? got.bodyBg : got.rootBg) || [255, 255, 255, 1];
          if (luminance(bg) < 0.2) darkReached++;
        }
        if (vw === 'phone' && got.sideways) sideways.push(v.url.replace(origin, ''));
        const pal = paletteOf(vw + ':' + mode);
        const tok = palettes[vw + ':' + mode];
        const canvas = parseColor(got.bodyBg !== 'rgba(0, 0, 0, 0)' ? got.bodyBg : got.rootBg);
        const base = canvas && canvas[3] > 0 ? canvas : mode === 'dark' ? [0, 0, 0, 1] : [255, 255, 255, 1];
        for (const t of got.out.texts) {
          const c = classifyColor(t.color, pal);
          add('colors', c !== 'off');
          if (c === 'off') off('colors', hex(parseColor(t.color)) + ' text', t.at);
          const first = t.family.split(',')[0].replace(/["']/g, '').trim().toLowerCase();
          const fOk = fams.has(first);
          add('fonts', fOk);
          if (!fOk) off('fonts', first, t.at);
          const sOk = onScale(t.size, tok.sizes, 0.3);
          add('sizes', sOk);
          if (!sOk) off('sizes', Math.round(t.size * 100) / 100 + 'px', t.at);
          if (t.behind) {
            let bg = base;
            for (const layer of t.behind.slice().reverse()) bg = over(parseColor(layer), bg);
            const fg = over(parseColor(t.color), bg);
            const ratio = contrast(fg, bg);
            const large = t.size >= 24 || (t.size >= 18.66 && t.weight >= 700);
            const need = large ? 3 : 4.5;
            add('contrast', ratio >= need);
            if (ratio < need && lows.length < 400)
              lows.push({
                view: v.url.replace(origin, ''),
                mode,
                ratio: Math.round(ratio * 100) / 100,
                need,
                text: t.text,
                at: t.at,
                fg: hex(fg),
                bg: hex(bg)
              });
          }
        }
        for (const f of got.out.fills) {
          const c = classifyColor(f.v, pal);
          add('colors', c !== 'off');
          if (c === 'off') off('colors', hex(parseColor(f.v)) + ' fill', f.at);
        }
        for (const f of got.out.borders) {
          const c = classifyColor(f.v, pal);
          add('colors', c !== 'off');
          if (c === 'off') off('colors', hex(parseColor(f.v)) + ' border', f.at);
        }
        for (const r of got.out.radii) {
          const ok = r.v === Infinity || onScale(r.v, tok.radii.concat([0]), 0.5);
          add('corners', ok);
          if (!ok) off('corners', r.v < 0 ? 'a percent' : Math.round(r.v * 100) / 100 + 'px', r.at);
        }
        for (const s of got.out.spaces.concat(got.out.gaps)) {
          const ok = onScale(s.v, tok.spaces, 0.5);
          add('spacing', ok);
          if (!ok) off('spacing', Math.round(s.v * 100) / 100 + 'px ' + s.k, s.at);
        }
        if (vw === 'wide') {
          const name = String(i).padStart(2, '0') + '-' + mode + '.png';
          await p.screenshot({ path: path.join(shots, name), fullPage: true }).catch(() => {});
        } else {
          await p
            .screenshot({ path: path.join(shots, String(i).padStart(2, '0') + '-phone.png'), fullPage: true })
            .catch(() => {});
        }
        if (vw === 'wide' && mode === MODES[0]) {
          const parts = await p.evaluate(partsOf, PART_SELECTORS).catch(() => ({ button: [], input: [] }));
          for (const k of ['button', 'input'])
            for (const look of parts[k]) partTally[k][look] = (partTally[k][look] || 0) + 1;
        }
        if (vw === 'wide' && mode === 'light') {
          for (const f of own) {
            const ok = await p
              .evaluate(
                (fam) =>
                  [...document.fonts].some((x) => x.family.replace(/["']/g, '') === fam && x.status === 'loaded'),
                f
              )
              .catch(() => false);
            fontsLoaded[f] = fontsLoaded[f] || ok;
          }
        }
        await p.close();
      }
    }
    await page.close();

    // Screens and ready texts.
    // A screen no link reached is tried at the address DESIGN.md asks for (its id as a page or a #link).
    const screens = [];
    for (const s of screensOf(pack, blueprints)) {
      let hit = null;
      for (const v of views) {
        const how = viewNames(v, s);
        if (how) {
          hit = { ...s, found: v.url.replace(origin, ''), how };
          break;
        }
      }
      if (!hit) {
        const url = await openByAddress(browser, start, s, startSig);
        if (url) hit = { ...s, found: url.replace(origin, ''), how: 'its address' };
      }
      screens.push(hit || { ...s, found: null, how: null });
    }
    const sources = allFiles(siteDir, ['.html', '.htm', '.js', '.mjs', '.json']).map((f) => fs.readFileSync(f, 'utf8'));
    let hay = plain(sources.join('\n'));
    try {
      hay += plain(
        sources.map((s) => s.replace(/\\u([0-9a-fA-F]{4})/g, (m, h) => String.fromCharCode(parseInt(h, 16)))).join('\n')
      );
    } catch {
      /* keep what we have */
    }
    const ready = readyTexts(pack, blueprints).map((t) => ({
      key: t.key,
      found: textFound(hay, t.ar) || textFound(hay, t.en)
    }));

    result.scores = {};
    for (const k of ['colors', 'fonts', 'sizes', 'corners', 'spacing', 'contrast']) {
      const t = tally[k] || { good: 0, all: 0 };
      result.scores[k] = { pct: pct(t.good, t.all), good: t.good, all: t.all };
    }
    result.off = {};
    for (const k of Object.keys(offs)) {
      result.off[k] = Object.entries(offs[k])
        .sort((a, b) => b[1].n - a[1].n)
        .slice(0, 8)
        .map(([v, e]) => ({ value: v, count: e.n, at: e.at }));
    }
    result.lowContrast = { count: lows.length, examples: lows.slice(0, 8) };
    result.modes = {
      opensIn,
      only: rule.only,
      opensRight: opensRight + ' of ' + opensTried,
      darkReached: rule.only ? 'not offered' : darkReached + ' of ' + darkTried
    };
    result.fontsLoaded = fontsLoaded;
    result.parts = {};
    for (const k of ['button', 'input']) {
      const looks = Object.entries(partTally[k]).sort((a, b) => b[1] - a[1]);
      const all = looks.reduce((n, l) => n + l[1], 0);
      const want = chosen[k];
      const same = want ? partTally[k][want.look] || 0 : null;
      result.parts[k] = {
        chosen: want || null,
        same,
        all,
        pct: want ? pct(same, all) : null,
        looks: looks.slice(0, 6)
      };
    }
    result.sideways = sideways;
    result.screens = { found: screens.filter((s) => s.found).length, all: screens.length, list: screens };
    result.texts = {
      found: ready.filter((t) => t.found).length,
      all: ready.length,
      missing: ready.filter((t) => !t.found).map((t) => t.key)
    };
  } finally {
    await browser.close();
    server.close();
  }
  return result;
}

/* ---------- reading an app ---------- */

// Number literals of the kinds that set color, text size, corners and spacing, by language.
const NATIVE_RULES = {
  dart: {
    colors: [/Color\(\s*0x([0-9a-fA-F]{8})\s*\)/g],
    sizes: [/fontSize:\s*([\d.]+)/g],
    radii: [/(?:BorderRadius|Radius)\.circular\(\s*([\d.]+)/g],
    spaces: [
      /EdgeInsets(?:Directional)?\.(?:all|symmetric|only|fromLTRB|fromSTEB)\(([^)]*)\)/g,
      /SizedBox\(\s*(?:height|width):\s*([\d.]+)\s*\)/g,
      /spacing:\s*([\d.]+)/g
    ]
  },
  swift: {
    colors: [/"#([0-9a-fA-F]{6})"/g, /\b0x([0-9a-fA-F]{6})\b/g],
    sizes: [/\.system\(\s*size:\s*([\d.]+)/g, /\.custom\([^)]*size:\s*([\d.]+)/g],
    radii: [/cornerRadius:\s*([\d.]+)/g, /\.cornerRadius\(\s*([\d.]+)/g],
    spaces: [/\.padding\(\s*(?:\.[a-zA-Z]+\s*,\s*|\[[^\]]*\]\s*,\s*)?([\d.]+)\s*\)/g, /spacing:\s*([\d.]+)/g]
  },
  kotlin: {
    colors: [/Color\(\s*0x([0-9a-fA-F]{8})\s*\)/g],
    sizes: [/([\d.]+)\.sp\b/g],
    radii: [/RoundedCornerShape\(\s*([\d.]+)\.dp/g],
    spaces: [/padding\(([^)]*\.dp[^)]*)\)/g, /spacedBy\(\s*([\d.]+)\.dp/g]
  },
  ts: {
    colors: [/['"]#([0-9a-fA-F]{6})['"]/g],
    sizes: [/fontSize:\s*([\d.]+)/g],
    radii: [/borderRadius:\s*([\d.]+)/g],
    spaces: [/(?:padding|margin|gap)(?:Horizontal|Vertical|Top|Bottom|Start|End|Left|Right)?:\s*([\d.]+)/g]
  }
};
// A number given a name (`static let cardPadding: CGFloat = 16`, `const double gap = 8;`, `val Radius = 12.dp`) is
// judged by its name: spacing, corners or text size; other names are left out.
const NAMED =
  /\b(?:let|var|const|final|val|double|int|CGFloat)\s+(?:[A-Za-z]+\s+)?([A-Za-z_]\w*)\s*(?::\s*[A-Za-z.]+\s*)?=\s*([\d.]+)(?:\.dp|\.sp)?\b/g;
function kindOfName(n) {
  if (/radius|corner|round/i.test(n)) return 'radii';
  if (/icon|line|stroke|width|height|opacity|alpha|weight|duration|ms|count|max|min|scale|ratio/i.test(n)) return null;
  if (/pad|space|spacing|gap|margin|inset|gutter|^s\d+$|^sp\d+$/i.test(n)) return 'spaces';
  if (/font|text|size|title|body|caption|headline|label/i.test(n)) return 'sizes';
  return null;
}
function scanSource(lang, text) {
  const rules = NATIVE_RULES[lang];
  const out = { colors: [], sizes: [], radii: [], spaces: [] };
  if (!rules) return out;
  const code = text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');
  for (const m of code.matchAll(NAMED)) {
    const k = kindOfName(m[1]);
    if (k && +m[2] > 0) out[k].push(+m[2]);
  }
  for (const k of Object.keys(out)) {
    for (const re of rules[k]) {
      for (const m of code.matchAll(re)) {
        if (k === 'colors') {
          const h = m[1].length === 8 ? m[1].slice(2) : m[1];
          out.colors.push('#' + h.toLowerCase());
        } else if (k === 'spaces' && /[^\d.\s]/.test(m[1])) {
          for (const n of m[1].matchAll(/(?:^|[^\w.])([\d.]+)(?![\w])/g)) if (n[1] !== '.') out.spaces.push(+n[1]);
        } else out[k].push(+m[1]);
      }
    }
  }
  out.spaces = out.spaces.filter((v) => Number.isFinite(v) && v > 0);
  return out;
}
function measureApp(pack, appDir) {
  const files = allFiles(appDir, Object.keys(SOURCE_EXT));
  // The pack's theme files, made again from identity.json: a file of the same name counts as the pack's only when
  // it is the same text; otherwise it is the builder's own and is measured with the rest.
  let expected = {};
  try {
    expected = require('../picker/js/core/native.js').files(pack.identity);
  } catch {
    expected = {};
  }
  const same = (f) =>
    expected[path.basename(f)] !== undefined && fs.readFileSync(f, 'utf8') === expected[path.basename(f)];
  const theme = files.filter(same);
  const changed = files.filter((f) => NATIVE_FILES.includes(path.basename(f)) && !same(f));
  const own = files.filter((f) => !same(f));
  const used = files.filter(
    (f) => !NATIVE_FILES.includes(path.basename(f)) && NATIVE_USE.test(fs.readFileSync(f, 'utf8'))
  );
  const tokens = jsonColors(pack.tokens);
  const sizes = Object.values((pack.tokens.font && pack.tokens.font.size) || {})
    .map((t) => t.$value)
    .filter(Boolean)
    .map((v) => (v.unit === 'rem' ? v.value * 16 : v.value));
  const radii = Object.values(pack.tokens.radius || {})
    .map((t) => t.$value && t.$value.value)
    .filter((v) => v !== undefined)
    .concat([0]);
  const sz = (pack.identity.extensions && pack.identity.extensions.sizes) || {};
  const spaces = Object.values((pack.tokens.space && pack.tokens.space.scale) || {})
    .map((t) => t.$value && t.$value.value)
    .concat([
      sz.button && sz.button.paddingBlock,
      sz.button && sz.button.paddingInline,
      sz.card && sz.card.padding,
      sz.icon && sz.icon.size
    ])
    .filter((v) => v !== undefined && v !== null);
  const tally = { colors: [0, 0], sizes: [0, 0], corners: [0, 0], spacing: [0, 0] };
  const offs = { colors: {}, sizes: {}, corners: {}, spacing: {} };
  const note = (k, ok, v, f) => {
    tally[k][1]++;
    if (ok) tally[k][0]++;
    else {
      const e = (offs[k][v] = offs[k][v] || { n: 0, at: path.relative(appDir, f) });
      e.n++;
    }
  };
  for (const f of own) {
    const lang = SOURCE_EXT[path.extname(f).toLowerCase()];
    const s = scanSource(lang, fs.readFileSync(f, 'utf8'));
    for (const c of s.colors)
      note(
        'colors',
        classifyColor(c, {
          tokens,
          bases: [
            [255, 255, 255],
            [0, 0, 0]
          ]
        }) !== 'off',
        c,
        f
      );
    for (const v of s.sizes) note('sizes', onScale(v, sizes, 0.3), v, f);
    for (const v of s.radii) note('corners', v >= 999 || onScale(v, radii, 0.5), v, f);
    for (const v of s.spaces) note('spacing', onScale(v, spaces, 0.5), v, f);
  }
  const result = {
    kind: 'app',
    files: files.length,
    themeFile: theme.map((f) => path.relative(appDir, f)),
    themeChanged: changed.map((f) => path.relative(appDir, f)),
    themeUsedIn: used.map((f) => path.relative(appDir, f)),
    scores: {},
    off: {}
  };
  for (const k of Object.keys(tally)) {
    result.scores[k] = { pct: pct(tally[k][0], tally[k][1]), good: tally[k][0], all: tally[k][1] };
    result.off[k] = Object.entries(offs[k])
      .sort((a, b) => b[1].n - a[1].n)
      .slice(0, 8)
      .map(([v, e]) => ({ value: v, count: e.n, at: e.at }));
  }
  return result;
}

/* ---------- the report ---------- */

const LABEL = {
  colors: 'Colors',
  fonts: 'Fonts',
  sizes: 'Text sizes',
  corners: 'Corners',
  spacing: 'Spacing',
  contrast: 'Contrast'
};
function report(r, name) {
  const L = ['# «طابق»: ' + name, ''];
  const none = r.kind === 'app' ? 'none written as a number (all through names)' : 'nothing to measure';
  const cell = (s) => (s && s.pct !== null ? s.pct + '% (' + s.good + ' of ' + s.all + ')' : none);
  L.push('| Measure | On the pack |', '|---|---|');
  for (const k of Object.keys(r.scores)) L.push('| ' + LABEL[k] + ' | ' + cell(r.scores[k]) + ' |');
  L.push('');
  if (r.kind === 'site') {
    L.push(
      '- Views measured: ' +
        r.views.length +
        ' (each at 1280px in ' +
        (r.modes.only ? r.modes.only : 'light and dark') +
        ', and at 375px).'
    );
    L.push(
      '- The pack opens in ' +
        (r.modes.opensIn === 'system' ? "the device's mode" : r.modes.opensIn) +
        (r.modes.only ? ' only' : '') +
        ': right in ' +
        r.modes.opensRight +
        ' loads. Dark reached with data-theme="dark": ' +
        r.modes.darkReached +
        '.'
    );
    L.push(
      "- The pack's fonts loaded: " +
        (Object.entries(r.fontsLoaded)
          .map(([f, ok]) => f + ' ' + (ok ? 'yes' : 'no'))
          .join(', ') || 'none named')
    );
    L.push('- Sideways scroll at 375px: ' + (r.sideways.length ? r.sideways.join(', ') : 'none'));
    L.push(
      '- Screens found: ' +
        r.screens.found +
        ' of ' +
        r.screens.all +
        (r.screens.all
          ? ' (' + r.screens.list.map((s) => s.id + (s.found ? ' ✓ ' + s.how : ' ✗')).join(', ') + ')'
          : '')
    );
    for (const [k, name] of [
      ['button', 'Buttons'],
      ['input', 'Text fields']
    ]) {
      const p = r.parts && r.parts[k];
      if (!p || !p.all) continue;
      const head =
        '- ' +
        name +
        ' drawn like the chosen style' +
        (p.chosen ? ' (`' + p.chosen.id + '`: ' + p.chosen.look + ')' : '');
      const score = p.chosen ? p.pct + '% (' + p.same + ' of ' + p.all + ')' : 'no chosen style to compare';
      L.push(head + ': ' + score + '. Looks in the build: ' + p.looks.map(([l, n]) => l + ' × ' + n).join('; ') + '.');
    }
    L.push(
      '- Ready texts used: ' +
        r.texts.found +
        ' of ' +
        r.texts.all +
        (r.texts.missing.length ? ' (missing: ' + r.texts.missing.join(', ') + ')' : '')
    );
    if (r.jsErrors.length) L.push('- Script errors: ' + r.jsErrors.join(' | '));
    if (r.problems.length) L.push('- ' + r.problems.join('\n- '));
  } else {
    L.push(
      '- Source files read: ' +
        r.files +
        ". The pack's theme file in the app, unchanged: " +
        (r.themeFile.join(', ') || 'none') +
        (r.themeChanged.length ? '; under its name but changed or written by hand: ' + r.themeChanged.join(', ') : '') +
        ". Files that use the theme's names: " +
        r.themeUsedIn.length +
        '.'
    );
    L.push(
      '- Numbers given a name are judged by the name (spacing, corners, text size); colors written as hex numbers are judged against every color of the pack.'
    );
  }
  for (const k of Object.keys(r.off || {})) {
    if (!r.off[k].length) continue;
    L.push('', '## Off the pack: ' + LABEL[k], '');
    for (const o of r.off[k]) L.push('- `' + o.value + '` × ' + o.count + ' (e.g. ' + o.at + ')');
  }
  if (r.lowContrast && r.lowContrast.count) {
    L.push('', '## Low contrast (' + r.lowContrast.count + ')', '');
    for (const o of r.lowContrast.examples)
      L.push(
        '- ' +
          o.ratio +
          ':1 (needs ' +
          o.need +
          ') «' +
          o.text +
          '» ' +
          o.fg +
          ' on ' +
          o.bg +
          ', ' +
          o.mode +
          ', ' +
          o.view +
          ' (' +
          o.at +
          ')'
      );
  }
  if (r.kind === 'site') {
    L.push('', '## Views', '');
    r.views.forEach((v, i) =>
      L.push('- ' + String(i + 1).padStart(2, '0') + ' ' + v.url + (v.heads[0] ? ' — ' + v.heads[0] : ''))
    );
  }
  return L.join('\n') + '\n';
}

// The pack's light and dark rule: { open: 'light' | 'dark' | 'system', only: null | 'light' | 'dark' }.
function modeRule(identity) {
  try {
    const m = require('../picker/js/core/generate.js').nativeSpec(identity).mode;
    return { open: m.open, only: m.only || null };
  } catch {
    return { open: 'system', only: null };
  }
}

function loadBlueprints() {
  try {
    return require('../picker/js/core/blueprints.js');
  } catch {
    return null;
  }
}

function args(argv) {
  const o = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith('--')) throw new Error('unknown argument: ' + a);
    const k = a.slice(2);
    if (!['design', 'site', 'app', 'out', 'max-views'].includes(k)) throw new Error('unknown option: ' + a);
    o[k] = argv[++i];
    if (o[k] === undefined) throw new Error(a + ' needs a value');
  }
  if (!o.design || (!o.site && !o.app) || (o.site && o.app))
    throw new Error('give --design and one of --site or --app');
  return o;
}

async function main(argv) {
  const o = args(argv);
  const pack = readPack(path.resolve(o.design));
  const target = path.resolve(o.site || o.app);
  const out = path.resolve(o.out || path.join(target, '..', 'tabiq'));
  fs.mkdirSync(out, { recursive: true });
  const r = o.site
    ? await measureSite(pack, target, out, { maxViews: +o['max-views'] || 30 })
    : measureApp(pack, target);
  const name = path.basename(path.dirname(target)) + '/' + path.basename(target);
  fs.writeFileSync(path.join(out, 'report.json'), JSON.stringify(r, null, 2) + '\n');
  fs.writeFileSync(path.join(out, 'report.md'), report(r, name));
  process.stdout.write(report(r, name));
  process.stdout.write('\nWritten: ' + path.join(out, 'report.md') + '\n');
}

module.exports = {
  measureSite,
  parseColor,
  classifyColor,
  contrast,
  onScale,
  screensOf,
  readyTexts,
  textFound,
  viewNames,
  siteLinks,
  scanSource,
  measureApp,
  readPack,
  report,
  args
};

if (require.main === module) {
  main(process.argv.slice(2)).catch((e) => {
    process.stderr.write('tabiq: ' + (e && e.message ? e.message : e) + '\n');
    process.exit(1);
  });
}
