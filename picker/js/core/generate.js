/*
 * Generator. Works in the browser (window.Hawiya.generate) and in Node (module.exports).
 * No dates or randomness anywhere: same input, same bytes (R-077).
 *
 * 1. generate.valueFiles(identity)  (task 1.8) - the final generator, from a full identity (schema/identity.schema.json):
 *      -> { "identity.json", "tokens.json", "tokens.css", "theme.css" }   (strings, each ending with one newline)
 *    The identity is checked first with validate.js (browser: load schemas.js, validate.js and contrast.js first);
 *    an invalid identity throws, with the checker's errors on error.errors. Nothing is written from unchecked data.
 *
 *    generate.designMd(identity)  (task 1.9) - the full DESIGN.md (format: @google/design.md, version alpha), from the
 *    same checked identity. Browser: also load contrast.js. generate.uiColors(colorSet) gives the focus-ring and
 *    control-border colors it uses (both reach 3:1 against background and surface when the identity allows it).
 *
 *    generate.styleGuide(identity)  (task 1.10) - style-guide.html; generate.cssVariables(identity, mode) - the
 *    preview's variables. The page builds all six files through bundle.js (task 1.11). Load interface-system.js
 *    before exporting an identity that includes an approved interface flow.
 *
 *    Latin size adjustment (task 6.2, R-103): tokens.css, theme.css and style-guide.html carry @font-face rules of the
 *    adjusted Latin family, from the rules recorded by `npm run fonts` (picker/data/font-faces.js). Browser: load
 *    that data script before using the generator, as the page does; Node reads the same file.
 */
(function (root, factory) {
  var api;
  if (typeof module === 'object' && module && module.exports && typeof require === 'function') {
    var faces; // read once
    api = factory(function () {
      if (!faces) {
        // The page data the build makes (picker/data/font-faces.js, task 6.1), run the way the page runs it, so Node
        // gets exactly what the page gets as window.Hawiya.data.fontFaces.
        var ctx = {};
        ctx.self = ctx;
        require('vm').runInNewContext(require('fs').readFileSync(require.resolve('../../data/font-faces.js'), 'utf8'), ctx);
        faces = JSON.parse(JSON.stringify(ctx.Hawiya.data.fontFaces));
      }
      return { validate: require('./validate.js'), schemas: require('./schemas.js'), contrast: require('./contrast.js'), fontFaces: faces, locale: require('./locale.js'), recipe: require('./recipe.js') };
    });
    module.exports = api;
  } else {
    api = factory(function () {
      var H = root.Hawiya || {};
      return { validate: H.validate, schemas: H.schemas, contrast: H.contrast, fontFaces: H.data && H.data.fontFaces, locale: H.locale, recipe: H.recipe };
    });
    root.Hawiya = root.Hawiya || {};
    root.Hawiya.generate = api;
  }
})(typeof self !== 'undefined' ? self : this, function (deps) {
  'use strict';

  function fail(msg) {
    throw new Error('Hawiya.generate: ' + msg);
  }

  /* Markdown-inert version of the name for prose (no headings, emphasis, links, code). */
  function proseName(name) {
    return name.replace(/[\\`*_#\[\]<>|]/g, '');
  }

  /*
   * The chosen parts' code that may be written into the files (identity.extensions.recipes, catalog plan phase 5):
   * each one the recipe checker passes (recipe.js, the rule the library is built with), else left out, since an
   * identity can come from a file. null when none is left.
   */
  var PART_KEYS = ['button', 'card', 'input', 'alert'];
  function chosenParts(ext) {
    var r = ext && ext.recipes;
    var check = deps().recipe;
    if (!r || !check) return null;
    var out = null;
    PART_KEYS.forEach(function (k) {
      var p = r[k];
      if (!p || check.check({ html: p.html, css: p.css }).length) return;
      if (p.reducedMotion && check.check({ html: '<div></div>', css: p.reducedMotion }).length) return;
      (out = out || {})[k] = p;
    });
    return out;
  }
  // A recipe's one-line CSS as one rule a line (a closing brace ends a line), for reading.
  function cssLines(css) {
    return String(css)
      .replace(/\}(?!\s*$)/g, '}\n')
      .replace(/\n+/g, '\n')
      .trim();
  }

  /*
   * The chosen parts as values, read from their own code (2026-12-22). The tokens at the top of DESIGN.md, its color
   * table and prose, and the app theme files all describe the parts from here, so the pack never holds two different
   * descriptions of one part. partLooks(id) -> null (no chosen parts) or
   *   { button, secondary, card, head, input, check, checked, alert, toast }, each a look or null (head: a card's colored
   *   head; check, checked: the check box, empty and ticked):
   *   look: { style, fill, text, border, edges, radius, topOnly, shadow, size, weight, lineHeight, underline }
   * Colors are role names as in DESIGN.md (`on-secondary`); fill is 'transparent' for none; radius 'none' for square.
   * A value written in a way not read here is undefined: the description then leaves it to the code.
   */
  function cssRule(css, sel) {
    var d = {};
    String(css).replace(/([^{}]+)\{([^{}]*)\}/g, function (all, sels, body) {
      var mine = sels.split(',').some(function (x) {
        return x.trim() === sel;
      });
      if (mine)
        body.split(';').forEach(function (decl) {
          var i = decl.indexOf(':');
          if (i > 0) d[decl.slice(0, i).trim()] = decl.slice(i + 1).trim();
        });
      return all;
    });
    return d;
  }
  function cssRole(v) {
    if (v === 'transparent' || v === 'none') return 'transparent';
    var m = /^var\(--color-([a-z-]+)\)$/.exec(v || '');
    var known = m && (m[1] === 'control-border' || m[1] === 'focus-ring' || ROLES.map(kebab).indexOf(m[1]) !== -1);
    return known ? m[1] : undefined;
  }
  // '2px solid var(--color-primary)' -> { width, style, color }; none, 0 or a transparent line -> null.
  function cssLine(v) {
    if (v === undefined || v === 'none' || v === '0') return null;
    var m = /^(\d*\.?\d+)px (solid|dashed|dotted|double) (.+)$/.exec(v);
    var color = m && cssRole(m[3]);
    if (!color) return undefined;
    return color === 'transparent' ? null : { width: +m[1], style: m[2], color: color };
  }
  var EDGES = ['block-start', 'block-end', 'inline-start', 'inline-end'];
  function lookOf(css, sel, textSel) {
    var d = cssRule(css, sel);
    var look = { fill: cssRole(d.background || d['background-color'] || 'transparent'), border: cssLine(d.border), edges: [] };
    look.text = cssRole(d.color || cssRule(css, textSel || sel).color);
    EDGES.forEach(function (e) {
      var line = cssLine(d['border-' + e]);
      if (line) look.edges.push({ side: e, width: line.width, style: line.style, color: line.color });
    });
    var r = d['border-radius'];
    var m = /^var\(--radius-(sm|md|lg|full)\)( var\(--radius-\1\) 0 0)?$/.exec(r || '');
    look.radius = m ? m[1] : r === undefined || r === '0' ? 'none' : undefined;
    look.topOnly = !!(m && m[2]);
    m = /^var\(--shadow-(sm|md|lg)\)$/.exec(d['box-shadow'] || '');
    look.shadow = m ? m[1] : d['box-shadow'] === undefined || d['box-shadow'] === 'none' ? null : { css: d['box-shadow'] };
    m = /^var\(--font-size-([a-z0-9]+)\)$/.exec(d['font-size'] || '');
    look.size = m ? m[1] : undefined;
    look.weight = /^[1-9]00$/.test(d['font-weight']) ? +d['font-weight'] : 400; // a button's own weight in a browser
    look.lineHeight = /^\d*\.?\d+$/.test(d['line-height']) ? +d['line-height'] : undefined;
    look.underline = d['text-decoration'] === 'underline';
    return look;
  }
  function partLooks(id) {
    var parts = chosenParts(id.extensions);
    if (!parts) return null;
    var names = id.extensions.components;
    var out = { button: null, secondary: null, card: null, head: null, input: null, check: null, checked: null, alert: null, toast: null };
    if (parts.button) {
      var b = (out.button = lookOf(parts.button.css, '.hw-btn'));
      b.style = names.button;
      // The secondary button: the main one's look, its colors one step down.
      out.secondary = JSON.parse(JSON.stringify(b));
      if (b.fill) out.secondary.fill = b.fill === 'transparent' ? 'transparent' : 'surface';
      out.secondary.text = 'accent-text';
      if (b.border) out.secondary.border.color = 'control-border';
    }
    if (parts.card) {
      out.card = lookOf(parts.card.css, '.hw-card', '.hw-card-title');
      out.card.style = names.card;
      var head = lookOf(parts.card.css, '.hw-card-head');
      if (head.fill && head.fill !== 'transparent') {
        out.head = head;
        out.card.text = cssRole(cssRule(parts.card.css, '.hw-card-body').color); // the title sits in the head
      }
    }
    if (parts.input) {
      out.input = lookOf(parts.input.css, '.hw-input');
      out.input.style = names.input;
      out.check = lookOf(parts.input.css, '.hw-check>input');
      out.checked = lookOf(parts.input.css, '.hw-check>input:checked');
    }
    if (parts.alert) {
      out.alert = lookOf(parts.alert.css, '.hw-alert');
      out.alert.style = names.alert;
      out.toast = lookOf(parts.alert.css, '.hw-toast');
    }
    return out;
  }
  // 'on-secondary' -> 'onSecondary', the role's name in identity.json and the app theme files.
  function camelRole(role) {
    return role.replace(/-([a-z])/g, function (all, ch) {
      return ch.toUpperCase();
    });
  }
  /* A look in words. o.role(name) writes a color role, o.token(name) a radius or shadow name, o.unit is px or pt. */
  function lookWords(look, o) {
    var line = function (l) {
      return l.width + o.unit + ' ' + (l.style === 'solid' ? '' : l.style + ' ') + o.role(l.color);
    };
    var SIDE = { 'block-start': 'at the top', 'block-end': 'at the bottom', 'inline-start': 'on the start side', 'inline-end': 'on the end side' };
    var w = [];
    if (look.fill) w.push(look.fill === 'transparent' ? 'no fill' : o.role(look.fill) + ' fill');
    if (look.text) w.push(o.role(look.text) + ' text' + (look.underline ? ', underlined' : ''));
    if (look.border) w.push('a ' + line(look.border) + ' line around it');
    else if (look.border === null && !look.edges.length) w.push('no border');
    look.edges.forEach(function (e) {
      w.push('a ' + line(e) + ' line ' + SIDE[e.side]);
    });
    if (look.radius) w.push(look.radius === 'none' ? 'square corners' : o.token(look.radius) + ' corners' + (look.topOnly ? ' at the top only' : ''));
    if (look.shadow === null) w.push('no shadow');
    else if (typeof look.shadow === 'string') w.push('the ' + o.token(look.shadow) + ' shadow');
    else if (look.shadow)
      w.push(
        'a hard shadow (' +
          look.shadow.css.replace(/var\(--color-([a-z-]+)\)/g, function (a, r) {
            return o.role(r);
          }) +
          ')'
      );
    return w.join(', ');
  }
  function mdWords(look) {
    var code = function (x) {
      return '`' + x + '`';
    };
    return lookWords(look, { role: code, token: code, unit: 'px' });
  }
  function andList(items) {
    return items.length < 2 ? items.join('') : items.slice(0, -1).join(', ') + ' and ' + items[items.length - 1];
  }
  // What each color role is for, with the chosen parts that take it (keys: the role names of the identity). Only the
  // roles a part can take; the others keep their one description.
  function roleUses(looks, screen) {
    var filled = function (role) {
      return [['cards', looks.card], ["the card's head", looks.head], ['form fields', looks.input], ['main buttons', looks.button], ['secondary buttons', looks.secondary]]
        .filter(function (p) {
          return p[1] && p[1].fill === role;
        })
        .map(function (p) {
          return p[0];
        });
    };
    var takes = function (base, role) {
      return andList(base.concat(filled(role)));
    };
    // Which parts draw their line (a border or one edge) in a color.
    var lined = function (list, color) {
      return list
        .filter(function (p) {
          return p[1] && ((p[1].border && p[1].border.color === color) || p[1].edges.some(function (e) { return e.color === color; }));
        })
        .map(function (p) {
          return p[0];
        });
    };
    var main = filled('primary').indexOf('main buttons') !== -1;
    var others = filled('primary').filter(function (x) {
      return x !== 'main buttons';
    });
    var fill = looks.button && looks.button.fill;
    var controls = lined([['check boxes', looks.check], ['radios', looks.check], ['switches', looks.check], ['form fields', looks.input], ['secondary buttons', looks.secondary], ['cards', looks.card]], 'control-border');
    return {
      primary: main || !looks.button
        ? 'main action fill (one main action per screen), selected states' + (others.length ? '; fill of ' + andList(others) : '')
        : 'selected states (a ticked box, a switch that is on)' + (others.length ? '; fill of ' + andList(others) : '') +
          (fill ? '. Not the main button\'s fill: its style has ' + (fill === 'transparent' ? 'none' : 'the ' + fill + ' color') : ''),
      secondary: 'second accent: badges, secondary highlights' + (filled('secondary').length ? '; fill of ' + andList(filled('secondary')) : ''),
      background: takes([screen], 'background'),
      surface: takes(['panels', 'menus'], 'surface'),
      border: 'dividers and decorative borders' + (lined([['form fields', looks.input]], 'border').length ? ', and the line of the chosen form fields (not for other control boundaries)' : ' (not for control boundaries)'),
      controlBorder: 'boundaries of ' + (controls.length ? andList(controls) : 'controls that have no style here')
    };
  }
  function sentence(s) {
    return s.charAt(0).toUpperCase() + s.slice(1) + '.';
  }

  /* A form field on a block of its own color (2026-12-22): a field filled with `surface` sits, in most identities, in a
   * card, a panel or a dialog filled with `surface` too, where only its line is left. There it takes the other of the
   * two. null when the field has no fill of its own, or one that no container takes. */
  function fieldSwap(looks) {
    var own = looks && looks.input && looks.input.fill;
    if (own !== 'surface' && own !== 'background') return null;
    var card = looks.card && looks.card.fill === own;
    // Panels, dialogs and menus are `surface`; the page itself is `background`, where a field drawn with it has its line.
    if (own === 'background' && !card) return null;
    if (own === 'background' && looks.input.border) return null;
    return { own: own, to: own === 'surface' ? 'background' : 'surface', card: card };
  }

  /*
   * What sits on a colored card. Focus rings and control borders are picked against background and surface (uiColors),
   * so on a card filled with primary or secondary they can vanish (1.35:1 and 1.53:1 in one ready identity, and in all
   * ten that choose such a card). onCard(id, looks) -> null when the card and its head have no color of their own, or
   *   { part: 'card' | 'head', fill, on, weak: on is under 3:1, against(role) -> { light, dark }, stands(role) }
   * on: the first color that reaches 3:1 on that fill in both modes, its own text color first.
   */
  function onCard(id, looks) {
    var plain = [undefined, 'transparent', 'background', 'surface'];
    var part = looks && looks.card && plain.indexOf(looks.card.fill) === -1 ? 'card' : looks && looks.head && plain.indexOf(looks.head.fill) === -1 ? 'head' : null;
    if (!part) return null;
    var k = onFill(id, looks[part].fill);
    k.part = part;
    return k;
  }
  // The same for any block with a fill of its own (a primary band, a footer).
  function onFill(id, fill) {
    var ct = c();
    var sets = {};
    ['light', 'dark'].forEach(function (mode) {
      var ui = uiColors(id.tokens.color[mode]);
      sets[mode] = { 'focus-ring': ui.focusRing, 'control-border': ui.controlBorder };
      ROLES.forEach(function (r) {
        sets[mode][kebab(r)] = id.tokens.color[mode][r];
      });
    });
    var against = function (role) {
      return { light: ct.ratio(sets.light[role], sets.light[fill]), dark: ct.ratio(sets.dark[role], sets.dark[fill]) };
    };
    var least = function (role) {
      var r = against(role);
      return Math.min(r.light, r.dark);
    };
    var on = null;
    ['on-' + fill, 'on-surface', 'background', 'surface'].forEach(function (role) {
      if (!sets.light[role]) return;
      if (on === null || (least(on) < NON_TEXT_MIN && least(role) > least(on))) on = role;
    });
    return {
      fill: fill,
      on: on,
      weak: least(on) < NON_TEXT_MIN,
      against: against,
      // How a box with a fill of its own stands on the card: 'none' (no fill), 'same' (the card's), 'weak', 'clear'.
      stands: function (role) {
        if (role === 'transparent') return 'none';
        if (role === fill) return 'same';
        return role && least(role) >= NON_TEXT_MIN ? 'clear' : 'weak';
      }
    };
  }

  function q(s) {
    return JSON.stringify(String(s)); // JSON strings are valid YAML double-quoted scalars
  }

  // The module: generate.valueFiles, generate.designMd, generate.styleGuide, ... (the phase-0 prototype generator
  // that used to be callable here was removed with the final export, task 2.21 / backlog B-013).
  var generate = {};

  /* =================================================================================================
   * Final generator (task 1.8): identity.json, tokens.json (DTCG 2025.10), tokens.css, theme.css (Tailwind v4)
   * ================================================================================================= */

  var hasOwn = Function.prototype.call.bind(Object.prototype.hasOwnProperty);
  var ROLES = ['primary', 'onPrimary', 'secondary', 'onSecondary', 'accentText', 'background', 'surface', 'onSurface',
    'mutedText', 'border', 'success', 'warning', 'danger', 'info'];
  var RAMPS = ['primary', 'secondary', 'neutral'];
  var RAMP_STEPS = ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950'];
  var FONT_ROLES = ['heading', 'body', 'numerals'];
  var SIZES = ['sm', 'md', 'lg'];
  var RADII = ['sm', 'md', 'lg', 'full'];
  var EXT_KEY = 'hawiya'; // $extensions key in tokens.json (DTCG: vendor-specific key)

  var DARK_MEDIA = '@media (prefers-color-scheme: dark)';
  var DARK_AUTO = ':root:not([data-theme="light"])';
  var DARK_FORCED = ':root[data-theme="dark"]';
  // The icon sets whose license (CC BY 4.0) asks for credit, with the credit line of THIRD_PARTY_NOTICES.md (B-067).
  var ICON_CREDIT = {
    solar: 'Solar Icons Set by 480 Design, licensed under CC BY 4.0',
    streamline: 'Free vector icons by Streamline (https://streamlinehq.com), licensed under CC BY 4.0',
    iconamoon: 'IconaMoon by Dariush Habibpour, licensed under CC BY 4.0',
    basil: 'Basil Icons by Craftwork, licensed under CC BY 4.0'
  };
  // DESIGN.md: the identity's light and dark rule when it is not the default (follow the system, switch offered).
  var MODE_TEXT = {
    'light-offered': '**Modes:** the app opens in **light**, whatever the device prefers, and offers a light/dark switch (in the settings or the header) that sets `<html data-theme="dark">` and remembers the choice.',
    'dark-offered': '**Modes:** the app opens in **dark**, whatever the device prefers: put `<html data-theme="dark">` by default. It offers a light/dark switch (in the settings or the header) that removes it for light and remembers the choice.',
    'light-none': '**Modes:** **light only.** Build no dark mode and no light/dark switch, and do not follow the device\'s dark setting; the dark values above are for reference only and are not in tokens.css or theme.css.',
    'dark-none': '**Modes:** **dark only.** Build the dark mode only, with no light/dark switch, whatever the device prefers; tokens.css and theme.css give the dark values as the only colors.',
    'system-none': '**Modes:** the app follows the device: dark when the device prefers dark. Build no light/dark switch.'
  };
  var SHADOW_VAR = '--hawiya-shadow-'; // runtime shadow variables used by theme.css
  var GENERATED = 'Generated by Hawiya from identity.json. Do not edit by hand: change the identity and export again.';

  function kebab(s) {
    return s.replace(/[A-Z]/g, function (c) {
      return '-' + c.toLowerCase();
    });
  }

  /* ---------- checking and identity.json ---------- */

  function checkIdentity(identity) {
    var d = deps();
    if (!d.validate || !d.schemas) fail('load schemas.js and validate.js before generate.js to build the export files');
    var r = d.validate.check('identity', identity);
    if (!r.valid) {
      var e = new Error(
        'Hawiya.generate: identity is not valid: ' +
          r.errors
            .slice(0, 5)
            .map(function (x) {
              return (x.instancePath || '(root)') + ' ' + x.message;
            })
            .join('; ')
      );
      e.errors = r.errors;
      throw e;
    }
    return d.schemas.identity;
  }

  function deref(rootSchema, s) {
    var guard = 0;
    while (s && typeof s === 'object' && typeof s.$ref === 'string' && guard++ < 20) {
      var node = rootSchema;
      s.$ref.slice(2).split('/').forEach(function (part) {
        node = node[part.replace(/~1/g, '/').replace(/~0/g, '~')];
      });
      s = node;
    }
    return s;
  }

  // A copy of a checked value with object keys in the schema's order; map keys (selections, overrides) follow the
  // schema's enum order when there is one, otherwise code-unit order. So the input's key order never changes a byte.
  function canonical(rootSchema, schema, value) {
    var s = deref(rootSchema, schema) || {};
    if (Array.isArray(value)) {
      return value.map(function (v) {
        return canonical(rootSchema, s.items, v);
      });
    }
    if (value === null || typeof value !== 'object') return value;
    var props = s.properties || {};
    var out = {};
    Object.keys(props).forEach(function (k) {
      if (hasOwn(value, k)) out[k] = canonical(rootSchema, props[k], value[k]);
    });
    var rest = Object.keys(value).filter(function (k) {
      return !hasOwn(props, k);
    });
    var names = s.propertyNames ? deref(rootSchema, s.propertyNames) : null;
    var order = names && Array.isArray(names.enum) ? names.enum : null;
    rest.sort(function (a, b) {
      if (order) return order.indexOf(a) - order.indexOf(b);
      return a < b ? -1 : a > b ? 1 : 0;
    });
    rest.forEach(function (k) {
      out[k] = canonical(rootSchema, s.additionalProperties, value[k]);
    });
    return out;
  }

  /* ---------- shared value helpers ---------- */

  function rgb(hex) {
    var n = parseInt(hex.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  /* ---------- The device's own fonts (task 8.1, CHG-7, R-109) ----------
   * The CSS generic families (keywords the browser resolves) and the system fonts ("-apple-system",
   * BlinkMacSystemFont, ...) name fonts the device already has, not fonts with a source: no Google Fonts file, no
   * record in library/font-faces.json, no link and no @import. The one rule for `npm run fonts`, the build and
   * `npm run check` (tools/build.js: templateFamilies) and this generator (fontFamilies). Letter case and the spaces
   * around a name do not count. A system font is a known name or a "-" name without spaces (-apple-system), so a
   * text that only starts with "-" is not one (task 9.1, CHG-8). In the font stacks a device font is unquoted
   * (cssFont): a quoted "system-ui" names a font that does not exist. */
  var GENERIC_FAMILIES = ['serif', 'sans-serif', 'monospace', 'cursive', 'fantasy', 'system-ui', 'ui-serif',
    'ui-sans-serif', 'ui-monospace', 'ui-rounded', 'emoji', 'math', 'fangsong'];
  var SYSTEM_FONTS = ['apple color emoji', 'blinkmacsystemfont', 'segoe ui emoji', 'segoe ui symbol'];

  function systemFont(name) {
    var n = String(name).trim().toLowerCase();
    return /^-[a-z0-9-]*[a-z0-9]$/.test(n) || SYSTEM_FONTS.indexOf(n) !== -1;
  }

  function deviceFont(name) {
    return systemFont(name) || GENERIC_FAMILIES.indexOf(String(name).trim().toLowerCase()) !== -1;
  }

  function rem(px) {
    return px / 16; // division by a power of two: exact, so the printed number is the same in every engine
  }

  // Font names first (Latin before Arabic: Latin text then uses the chosen Latin font and Arabic letters, which it
  // lacks, fall through to the Arabic font), then the generic families.
  function familyList(ref) {
    var names = [];
    if (ref.latin) names.push(ref.latin);
    if (ref.arabic && ref.arabic !== ref.latin) names.push(ref.arabic);
    return { names: names, fallback: ref.fallback.slice() };
  }

  // Names for the type scale, relative to the base size: ..., 2xs, xs, sm, base, lg, xl, 2xl, 3xl, ...
  function sizeNames(ts) {
    var steps = ts.steps;
    var baseIdx = steps.indexOf(ts.base);
    if (baseIdx === -1) {
      baseIdx = 0;
      for (var i = 1; i < steps.length; i++) if (Math.abs(steps[i] - ts.base) < Math.abs(steps[baseIdx] - ts.base)) baseIdx = i;
    }
    return steps.map(function (_, i) {
      var d = i - baseIdx;
      if (d === 0) return 'base';
      if (d === -1) return 'sm';
      if (d === -2) return 'xs';
      if (d < -2) return -d - 1 + 'xs';
      if (d === 1) return 'lg';
      if (d === 2) return 'xl';
      return d - 1 + 'xl';
    });
  }

  function mainLineHeight(id) {
    return id.project.language === 'en' ? id.tokens.font.lineHeight.en : id.tokens.font.lineHeight.ar;
  }

  /* ---------- tokens.json (DTCG Format Module 2025.10 + Color Module 2025.10) ---------- */

  function dtcgColor(hex, alpha) {
    var c = rgb(hex);
    var v = {
      colorSpace: 'srgb',
      components: c.map(function (x) {
        return Number((x / 255).toFixed(4));
      })
    };
    if (alpha !== undefined && alpha !== 1) v.alpha = alpha;
    v.hex = hex;
    return v;
  }

  function dim(value, unit) {
    return { value: value, unit: unit };
  }

  function dtcgShadow(layers) {
    if (layers.length === 0) {
      // DTCG has no "none": a fully transparent, zero-size shadow draws nothing.
      return { color: dtcgColor('#000000', 0), offsetX: dim(0, 'px'), offsetY: dim(0, 'px'), blur: dim(0, 'px'), spread: dim(0, 'px') };
    }
    return layers.map(function (l) {
      var v = { color: dtcgColor(l.color, l.alpha), offsetX: dim(l.x, 'px'), offsetY: dim(l.y, 'px'), blur: dim(l.blur, 'px'), spread: dim(l.spread, 'px') };
      if (l.inset === true) v.inset = true;
      return v;
    });
  }

  function designDetails() {
    if (typeof module === 'object' && module.exports) return require('./design-details.js');
    return (typeof self !== 'undefined' ? self.Hawiya : window.Hawiya).designDetails;
  }

  function interfaceContract(id, lang) {
    var choice = id.extensions.interfaceFlow;
    if (!choice) return null;
    var system = typeof module === 'object' && module.exports
      ? require('./interface-system.js')
      : (typeof self !== 'undefined' ? self.Hawiya : window.Hawiya).interfaceSystem;
    if (!system) fail('load interface-system.js before generating an identity with an interface flow');
    return system.contract(choice, lang);
  }

  // The screens and features the user kept (blueprints.js), or null.
  function blueprintContract(id, lang) {
    if (!id.extensions.blueprint) return null;
    var bp = typeof module === 'object' && module.exports
      ? require('./blueprints.js')
      : (typeof self !== 'undefined' ? self.Hawiya : window.Hawiya).blueprints;
    if (!bp) fail('load blueprints.js before generating an identity with screens');
    // An identity made before the parts' code keeps the texts whole.
    if (!partLooks(id)) return bp.contract(id.extensions, lang);
    var hero = hasOwn(SITE_TYPES, id.project.type) && id.extensions.site && id.extensions.site.hero;
    return bp.contract(id.extensions, lang, { oneKey: !!hero && hero.cta === 'one' });
  }

  // The layouts of the kept screens that take a pattern (patterns.js: its form, in words and in code), or null.
  /* What the layouts of the screens leave to the parts the user chose (patterns.js, fitted; 2026-12-22). An identity made
   * before the parts' code keeps the layouts whole; the website's parts only when the identity has them all. */
  function layoutParts(id) {
    var ext = id.extensions;
    if (!partLooks(id)) return null;
    var out = { heading: 'var(--line-height-heading)', container: ext.icons.container, parts: null };
    var comp = ext.components;
    var site = ext.site || {};
    if (!hasOwn(SITE_TYPES, id.project.type) || !comp.header || !comp.footer || !site.hero || !site.sections) return out;
    var h = site.hero;
    out.parts = {
      header: { id: comp.header, form: comp.header, where: '"Header and menu"' },
      footer: { id: comp.footer, form: comp.footer, where: '"Footer"' },
      hero: {
        id: id.selections.hero && id.selections.hero.template,
        form: [h.layout, h.align, h.media, h.cta, h.trust].join(' '),
        where: '"First screen"'
      }
    };
    ['stats', 'logos', 'features', 'testimonials', 'gallery', 'faq', 'cta'].forEach(function (k) {
      out.parts[k] = { id: site.sections[k], form: site.sections[k], where: '"Ready sections"' };
    });
    if (site.commerce) out.parts.product = { id: site.commerce.productCard, form: site.commerce.productCard, where: '"Store and payment"' };
    return out;
  }

  function patternContract(id, lang) {
    if (!id.extensions.blueprint) return null;
    var pt = typeof module === 'object' && module.exports
      ? require('./patterns.js')
      : (typeof self !== 'undefined' ? self.Hawiya : window.Hawiya).patterns;
    if (!pt) return null;
    return pt.contract(id.extensions, id.project.type, lang, id.project.language === 'en' ? 'en' : 'ar', layoutParts(id));
  }

  // The moments and states (moments.js, phase 8 batch 4): for an identity whose motion template has a spring, or null.
  function momentsOf(id) {
    if (!id.extensions.motionSpec || !id.extensions.motionSpec.spring) return null;
    var mo = typeof module === 'object' && module.exports
      ? require('./moments.js')
      : (typeof self !== 'undefined' ? self.Hawiya : window.Hawiya).moments;
    if (!mo) fail('load moments.js before generating an identity with a motion spring');
    return mo;
  }

  // A website's or a landing page's own motion (site-motion.js, phase 9), with a motion template that has a spring; or null.
  function siteMotionOf(id) {
    if (!hasOwn(SITE_TYPES, id.project.type) || !id.extensions.motionSpec || !id.extensions.motionSpec.spring) return null;
    var sm = typeof module === 'object' && module.exports
      ? require('./site-motion.js')
      : (typeof self !== 'undefined' ? self.Hawiya : window.Hawiya).siteMotion;
    if (!sm) fail('load site-motion.js before generating a website with a motion spring');
    return sm;
  }
  // The project has a vibration map (hapticsLines): a phone app whose shell does not turn haptics off.
  function hasHaptics(id) {
    var shell = id.extensions.app && id.extensions.app.shell;
    return id.project.type === 'mobile-app' && !(shell && shell.haptics === 'none');
  }

  function detailPairs(id) {
    return id.extensions.details ? designDetails().variables(id.extensions.details) : [];
  }

  function tokensJson(id) {
    var t = id.tokens;
    var color = { $type: 'color' };
    var looks = partLooks(id);
    ['light', 'dark'].forEach(function (mode) {
      var g = { $description: 'Colors of the ' + mode + ' mode. color.light and color.dark have the same names; use one set per mode.' };
      ROLES.forEach(function (role) {
        g[kebab(role)] = { $value: dtcgColor(t.color[mode][role]) };
      });
      var ui = uiColors(t.color[mode]);
      g['focus-ring'] = { $value: dtcgColor(ui.focusRing), $description: 'Keyboard focus outline; reaches 3:1 against background and surface when the identity allows it.' };
      g['control-border'] = { $value: dtcgColor(ui.controlBorder), $description: (looks ? sentence(roleUses(looks, '').controlBorder).slice(0, -1) : 'Boundaries of inputs and secondary buttons') + ' (not the decorative border).' };
      color[mode] = g;
    });
    // Charts (add-ons batch 4): only for an identity that chose chart colors.
    var chartColors = id.extensions.chart && id.extensions.chart.colors;
    if (chartColors) {
      color.chart = {
        $description:
          'Chart colors of each mode (light and dark have the same names): series-1..8 in this order, never cycled; sequential-1..5 from the lowest value to the highest; diverging-low, -mid (the baseline) and -high. Each mark color reaches 3:1 against the background and surface of its mode.'
      };
      ['light', 'dark'].forEach(function (mode) {
        var set = chartColors[mode];
        var g = {};
        set.categorical.forEach(function (hex, i) {
          g['series-' + (i + 1)] = { $value: dtcgColor(hex) };
        });
        set.sequential.forEach(function (hex, i) {
          g['sequential-' + (i + 1)] = { $value: dtcgColor(hex) };
        });
        DIVERGING.forEach(function (k, i) {
          g['diverging-' + k] = { $value: dtcgColor(set.diverging[i]) };
        });
        color.chart[mode] = g;
      });
    }
    color.ramp = { $description: 'Eleven-step ramps (50 lightest, 950 darkest), shared by both modes.' };
    RAMPS.forEach(function (r) {
      var g = {};
      RAMP_STEPS.forEach(function (step, i) {
        g[step] = { $value: dtcgColor(t.color.ramps[r][i]) };
      });
      color.ramp[r] = g;
    });

    var family = { $type: 'fontFamily' };
    FONT_ROLES.forEach(function (role) {
      var ref = t.font[role];
      var fl = familyList(ref);
      var tok = { $value: fl.names.concat(fl.fallback) };
      var ext = {};
      if (ref.arabic) ext.arabic = ref.arabic;
      if (ref.latin) ext.latin = ref.latin;
      if (hasOwn(ref, 'latinSizeAdjust')) ext.latinSizeAdjust = ref.latinSizeAdjust;
      if (hasOwn(ref, 'easternArabicDigits')) ext.easternArabicDigits = ref.easternArabicDigits;
      tok.$extensions = {};
      tok.$extensions[EXT_KEY] = ext;
      family[role] = tok;
    });
    var size = { $type: 'dimension', $description: 'Type scale; base is the body size.' };
    var names = sizeNames(t.typeScale);
    t.typeScale.steps.forEach(function (px, i) {
      size[names[i]] = { $value: dim(rem(px), 'rem') };
    });
    var lineHeight = {
      $type: 'number',
      $description: 'Line height as a multiple of the font size, for Arabic (ar) and Latin (en) text.',
      ar: { $value: t.font.lineHeight.ar },
      en: { $value: t.font.lineHeight.en }
    };
    if (headingLineHeight(id)) lineHeight.heading = { $value: headingLineHeight(id), $description: 'Every heading, in Arabic and in Latin.' };

    var radius = { $type: 'dimension' };
    RADII.forEach(function (r) {
      radius[r] = { $value: dim(t.radius[r], 'px') };
    });

    var shadow = { $type: 'shadow' };
    ['light', 'dark'].forEach(function (mode) {
      var g = {};
      SIZES.forEach(function (sz) {
        var layers = t.shadow[mode][sz];
        g[sz] = { $value: dtcgShadow(layers) };
        if (layers.length === 0) g[sz].$description = 'No shadow.';
      });
      shadow[mode] = g;
    });

    var scale = {};
    t.spacing.scale.forEach(function (px, i) {
      scale[String(i)] = { $value: dim(px, 'px') };
    });
    var space = { $type: 'dimension', unit: { $value: dim(t.spacing.unit, 'px') }, scale: scale };

    var ext = {
      schemaVersion: id.schemaVersion,
      name: id.name,
      project: id.project,
      extensions: id.extensions,
      selections: id.selections,
      autoFilled: id.autoFilled,
      leaveToAI: id.leaveToAI
    };
    if (id.extensions.details) {
      ext.detailVariables = Object.fromEntries(detailPairs(id));
    }
    var doc = {
      $description:
        'Design tokens of the Hawiya identity \u201c' + id.name + '\u201d (DTCG format 2025.10). ' + GENERATED +
        ' Light and dark values sit in sibling groups (color.light / color.dark, shadow.light / shadow.dark) with the same names.',
      color: color,
      font: { family: family, size: size, 'line-height': lineHeight },
      radius: radius,
      shadow: shadow,
      space: space,
      $extensions: {}
    };
    doc.$extensions[EXT_KEY] = ext;
    return JSON.stringify(doc, null, 2) + '\n';
  }

  /* ---------- CSS ---------- */

  /* ---------- Latin size adjustment (task 6.2, R-103) ----------
   * A size adjustment between the two families of a role (R-090) only takes effect through the size-adjust descriptor
   * of the Latin family's @font-face rules, and a Google Fonts <link> cannot carry one. So the exported CSS declares
   * the Latin family again under a name of its own, '<Latin> Hawiya <percent>', from the font files Google Fonts
   * serves (recorded by `npm run fonts`, picker/data/font-faces.js), with size-adjust; the font stack starts with that
   * name, then the Latin family itself (used if those files ever stop loading), then the Arabic one. A value that
   * rounds to 100%, one family for both languages, or a family the record lacks: no rule, and the stack is as before. */
  var FACE_URL = /^https:\/\/fonts\.gstatic\.com\/s\/[a-z0-9]+\/v[0-9]+\/[A-Za-z0-9_-]+\.woff2$/;
  var FACE_RANGE = /^U\+[0-9A-F]{1,6}(-[0-9A-F]{1,6})?(, U\+[0-9A-F]{1,6}(-[0-9A-F]{1,6})?)*$/;

  // The recorded faces of a family (task 6.1; every family of the library since task 7.1), or null. The build checked
  // them; checked again here because each value is written into CSS: a woff2 file on fonts.gstatic.com, U+ ranges,
  // and a weight of 400, 600 or 700 only.
  function recordedFaces(family) {
    var all = deps().fontFaces;
    if (!all || !hasOwn(all, family)) return null;
    var faces = all[family] && all[family].faces;
    if (!Array.isArray(faces) || !faces.length) return null;
    faces.forEach(function (f) {
      if (!f || !FACE_URL.test(f.url) || !FACE_RANGE.test(f.unicodeRange) || [400, 600, 700].indexOf(f.weight) === -1)
        fail('the recorded @font-face rules of "' + family + '" are not sound (run npm run fonts, then npm run build)');
    });
    return faces;
  }

  // The Latin-script faces of a family (latin-ext and latin): the size-adjusted family draws Latin text only, so a
  // family that also has arabic faces (Cairo, in a hand-edited identity) never scales Arabic letters (task 7.2).
  function latinFaces(family) {
    var faces = recordedFaces(family);
    return faces
      ? faces.filter(function (f) {
          return f.subset === 'latin' || f.subset === 'latin-ext';
        })
      : [];
  }

  function adjustedFamily(ref) {
    if (!ref.latin || !ref.arabic || ref.latin === ref.arabic) return null;
    // A value that rounds to 100% (1.00001) changes nothing: no rule, as with 1.
    if (!hasOwn(ref, 'latinSizeAdjust') || pct(ref.latinSizeAdjust) === '100%') return null;
    if (!latinFaces(ref.latin).length) return null;
    return ref.latin + ' Hawiya ' + pct(ref.latinSizeAdjust).slice(0, -1);
  }

  // The @font-face rules of the adjusted Latin families of an identity, once per name (the roles usually share one).
  function fontFaceRules(t) {
    var seen = {};
    var lines = [];
    FONT_ROLES.forEach(function (role) {
      var ref = t.font[role];
      var name = adjustedFamily(ref);
      if (!name || hasOwn(seen, name)) return;
      seen[name] = true;
      var size = pct(ref.latinSizeAdjust);
      lines.push('/* ' + ref.latin + ' drawn at ' + size + ' so it looks the same size as ' + ref.arabic + ' (files from Google Fonts) */');
      latinFaces(ref.latin).forEach(function (f) {
        lines.push(
          '@font-face {',
          '  font-family: "' + name + '";',
          '  font-style: normal;',
          '  font-weight: ' + f.weight + ';',
          '  font-display: swap;',
          '  src: url(' + f.url + ') format("woff2");',
          '  unicode-range: ' + f.unicodeRange + ';',
          '  size-adjust: ' + size + ';',
          '}'
        );
      });
    });
    return lines;
  }

  /* ---------- Every font of the identity (task 7.2, CHG-6, R-107) ----------
   * tokens.css and theme.css declare every family of the identity under its own name, from the recorded Google Fonts
   * files, so they draw both families wherever they come among the stylesheets or however a bundler joins them (an
   * @import is ignored after any rule). A family the record lacks (a hand-edited identity.json) keeps its @import
   * lines at the top of tokens.css (unrecordedFamilies, fontImports). */
  function familyFaceRules(t) {
    var lines = [];
    fontFamilies(t).forEach(function (fam) {
      var faces = recordedFaces(fam);
      if (!faces) return;
      lines.push('/* ' + fam + ' (files from Google Fonts) */');
      faces.forEach(function (f) {
        lines.push(
          '@font-face {',
          '  font-family: "' + fam + '";', // familyName in the schema allows only letters, digits, spaces and hyphens
          '  font-style: normal;',
          '  font-weight: ' + f.weight + ';',
          '  font-display: swap;',
          '  src: url(' + f.url + ') format("woff2");',
          '  unicode-range: ' + f.unicodeRange + ';',
          '}'
        );
      });
    });
    return lines;
  }

  function unrecordedFamilies(t) {
    return fontFamilies(t).filter(function (fam) {
      return !recordedFaces(fam);
    });
  }

  function cssFont(ref) {
    var fl = familyList(ref);
    var adjusted = adjustedFamily(ref);
    return (adjusted ? [adjusted] : [])
      .concat(fl.names)
      .map(function (n) {
        // familyName in the schema allows only letters, digits, spaces and hyphens; a device font stays a keyword
        // or system name, as CSS reads it (task 9.1, B-123)
        return deviceFont(n) ? n : '"' + n + '"';
      })
      .concat(fl.fallback)
      .join(', ');
  }

  // A shadow with a side offset (a hard offset shadow) mirrors in right-to-left (B-017): in the CSS files its x is
  // written times --shadow-x, which is -1 under <html dir="rtl"> (sideShadowRule).
  function sideShadow(t) {
    return ['light', 'dark'].some(function (mode) {
      return SIZES.some(function (sz) {
        return (t.shadow[mode][sz] || []).some(function (l) {
          return l.x !== 0;
        });
      });
    });
  }
  function sideShadowRule(indent) {
    return [
      indent + '/* right to left: shadows with a side offset fall to the other side */',
      indent + ':root[dir="rtl"] {',
      indent + '  --shadow-x: -1;',
      indent + '}'
    ];
  }

  function cssShadow(layers, mirrored) {
    // Not 'none': Tailwind and authors combine shadows in one box-shadow list (rings, focus outlines), and a list
    // containing 'none' is invalid, which would drop the whole box-shadow. This transparent zero shadow draws nothing.
    if (layers.length === 0) return '0 0 #0000';
    return layers
      .map(function (l) {
        var c = rgb(l.color);
        var x = mirrored && l.x !== 0 ? 'calc(' + l.x + 'px * var(--shadow-x, 1))' : l.x + 'px';
        return (l.inset === true ? 'inset ' : '') + x + ' ' + l.y + 'px ' + l.blur + 'px ' + l.spread + 'px rgb(' + c.join(' ') + ' / ' + l.alpha + ')';
      })
      .join(', ');
  }

  function decls(pairs, indent) {
    return pairs.map(function (p) {
      return p.comment ? indent + '/* ' + p.comment + ' */' : indent + p[0] + ': ' + p[1] + ';';
    });
  }

  function colorPairs(t, mode) {
    var out = [{ comment: 'colors (' + mode + ')' }];
    ROLES.forEach(function (role) {
      out.push(['--color-' + kebab(role), t.color[mode][role]]);
    });
    var ui = uiColors(t.color[mode]);
    out.push(['--color-focus-ring', ui.focusRing]);
    out.push(['--color-control-border', ui.controlBorder]);
    return out;
  }

  function shadowPairs(t, mode, prefix) {
    var out = [{ comment: 'shadows (' + mode + ')' }];
    SIZES.forEach(function (sz) {
      out.push([prefix + sz, cssShadow(t.shadow[mode][sz], true)]);
    });
    return out;
  }

  function modePairs(t, mode) {
    return colorPairs(t, mode).concat(shadowPairs(t, mode, '--shadow-'));
  }

  function rampPairs(t) {
    var out = [{ comment: 'color ramps, same in both modes (50 lightest, 950 darkest)' }];
    RAMPS.forEach(function (r) {
      RAMP_STEPS.forEach(function (step, i) {
        out.push(['--color-' + r + '-' + step, t.color.ramps[r][i]]);
      });
    });
    return out;
  }

  function radiusPairs(t) {
    var out = [{ comment: 'corner radius' }];
    RADII.forEach(function (r) {
      out.push(['--radius-' + r, t.radius[r] + 'px']);
    });
    return out;
  }

  /* Motion (add-ons batch 1): only for an identity that carries extensions.motionSpec (identities made before it have
     none, and their files stay byte for byte the same). Durations, easings and the largest movement; under
     prefers-reduced-motion every duration and the movement become 0. */
  var MOTION_DURATIONS = ['fast', 'base', 'slow'];
  var MOTION_EASINGS = ['standard', 'enter', 'exit'];
  function bezier(v) {
    return 'cubic-bezier(' + v.join(', ') + ')';
  }
  /* The numbers of a personality beyond its template (phase 8, batch 4; phase 9, batch 1), one place for the pack and
     the preview. momentNumbers: the moments and states (moments.js says what each is for). siteNumbers: a website's own
     motion: how far and how long a section takes to come in, and what the pointer does to a card, a picture and an
     arrow. null without a spring (identities made before phase 8). */
  function between(low, x, high) {
    return Math.max(low, Math.min(high, Math.round(x)));
  }
  function momentNumbers(m) {
    if (!m || !m.spring) return null;
    var still = !(m.spring.response > 0);
    var count = still ? 0 : between(400, m.duration.slow * 2, 800);
    return {
      still: still,
      count: count, // ms: a number on its way to its new value
      draw: still ? 0 : count + 200, // ms: a chart, a ring or a route drawing itself
      bump: still ? 1 : m.spring.damping < 1 ? 1.3 : 1.18, // what a badge or a heart grows to
      shake: still ? 0 : between(4, m.distance, 8), // points to each side
      shakeTime: still ? 0 : between(300, m.duration.slow * 1.5, 400), // ms, both swings
      skeletonAfter: 300, // ms: an answer that comes sooner shows no skeleton
      skeletonStay: 500, // ms: a skeleton that has appeared stays at least this long
      skeletonPulse: still ? 0 : 1200, // ms: one breath
      emptyDrift: still ? 0 : 4, // points: how far an empty state's picture floats
      emptyCycle: still ? 0 : 2400 // ms: one float; two of them, then it rests (under 5 seconds in all)
    };
  }
  function siteNumbers(m) {
    if (!m || !m.spring) return null;
    var still = !(m.spring.response > 0);
    return {
      still: still,
      sectionDistance: still ? 0 : between(12, m.distance * 3, 40), // px a section rises as it comes in
      sectionDuration: still ? 0 : between(28, m.duration.slow * 0.16, 64) * 10, // ms
      lift: still ? 0 : between(2, m.distance / 2, 6), // px a card rises under the pointer
      zoom: still ? 1 : (100 + between(2, m.distance * 0.4, 6)) / 100, // a picture inside its frame
      nudge: still ? 0 : between(3, m.distance / 2, 6), // px an arrow moves the way the text reads
      // The scroll story: what its picture grows from and how many windows of scrolling that takes, how many each stop
      // of a turn or of the steps takes, and the pictures a turn is made of. A quiet identity has a smaller story.
      storyFrom: still ? 1 : m.distance < 8 ? 0.84 : 0.55,
      storyLength: still ? 0 : m.distance < 8 ? 0.6 : 1,
      storyStop: still ? 0 : m.distance < 8 ? 0.65 : 0.8,
      storyFrames: still ? 1 : m.distance < 8 ? 12 : 24,
      // From page to page: the fade between two pages, and the picture of a card that grows into its page.
      pageDuration: still ? 0 : between(12, m.duration.base * 0.1, 24) * 10,
      openDuration: still ? 0 : between(24, m.duration.slow * 0.12, 45) * 10
    };
  }
  var SITE_TYPES = { website: true, landing: true };
  // The variables of a website's own motion and of its moments: [name, value, value under reduced motion].
  function siteMotionPairs(id) {
    var m = id.extensions.motionSpec;
    var w = hasOwn(SITE_TYPES, id.project.type) ? siteNumbers(m) : null;
    if (!w) return [];
    var n = momentNumbers(m);
    var sections = id.extensions.site && id.extensions.site.sections;
    var kind = !w.still && sections && sections.story !== 'none' && sections.story;
    var story = [];
    if (kind === 'grow') story.push(['--motion-story-from', String(w.storyFrom), '1']);
    if (kind) story.push(['--motion-story-length', String(kind === 'grow' ? w.storyLength : w.storyStop), '0']);
    // A landing page has no other pages to go to.
    if (id.project.type === 'website')
      story.push(['--motion-page-duration', w.pageDuration + 'ms', '0ms'], ['--motion-open-duration', w.openDuration + 'ms', '0ms']);
    return story.concat([
      ['--motion-section-distance', w.sectionDistance + 'px', '0px'],
      ['--motion-section-duration', w.sectionDuration + 'ms', '0ms'],
      ['--motion-lift', w.lift + 'px', '0px'],
      ['--motion-zoom', String(w.zoom), '1'],
      ['--motion-nudge', w.nudge + 'px', '0px'],
      ['--motion-count', n.count + 'ms', '0ms'],
      ['--motion-draw', n.draw + 'ms', '0ms'],
      ['--motion-bump', String(n.bump), '1'],
      ['--motion-shake', n.shake + 'px', '0px'],
      ['--motion-shake-duration', n.shakeTime + 'ms', '0ms'],
      ['--motion-skeleton-after', n.skeletonAfter + 'ms', null],
      ['--motion-skeleton-stay', n.skeletonStay + 'ms', null],
      ['--motion-skeleton-pulse', n.skeletonPulse + 'ms', '0ms'],
      ['--motion-empty-drift', n.emptyDrift + 'px', '0px'],
      ['--motion-empty-cycle', n.emptyCycle + 'ms', '0ms']
    ]);
  }
  function motionPairs(id) {
    var m = id.extensions.motionSpec;
    if (!m) return [];
    var out = [{ comment: 'motion (' + id.extensions.motion + '): durations, easings, the largest movement; 0 under reduced motion' }];
    MOTION_DURATIONS.forEach(function (k) {
      out.push(['--motion-duration-' + k, m.duration[k] + 'ms']);
    });
    MOTION_EASINGS.forEach(function (k) {
      out.push(['--motion-ease-' + k, bezier(m.easing[k])]);
    });
    out.push(['--motion-distance', m.distance + 'px']);
    // The personality (phase 8): the spring as a CSS easing with the time it takes to settle, the pressed scale and
    // the step between list items.
    if (m.spring) {
      var sp = springCurve(m.spring.response, m.spring.damping);
      out.push(['--motion-spring', sp.easing]);
      out.push(['--motion-spring-duration', sp.ms + 'ms']);
    }
    if (m.press !== undefined) out.push(['--motion-press-scale', String(m.press)]);
    if (m.stagger !== undefined) out.push(['--motion-stagger', m.stagger + 'ms']);
    var site = siteMotionPairs(id);
    if (site.length) out.push({ comment: "the website's own motion: sections, the pointer, numbers, refused fields, loading, empty states" });
    return out.concat(
      site.map(function (p) {
        return [p[0], p[1]];
      })
    );
  }
  function motionStillPairs(id) {
    var m = id.extensions.motionSpec;
    if (!m) return [];
    return MOTION_DURATIONS.map(function (k) {
      return ['--motion-duration-' + k, '0ms'];
    })
      .concat([['--motion-distance', '0px']])
      .concat(m.spring ? [['--motion-spring-duration', '0ms']] : [])
      .concat(m.press !== undefined ? [['--motion-press-scale', '1']] : [])
      .concat(m.stagger !== undefined ? [['--motion-stagger', '0ms']] : [])
      .concat(
        siteMotionPairs(id)
          .filter(function (p) {
            return p[2] !== null;
          })
          .map(function (p) {
            return [p[0], p[2]];
          })
      );
  }

  /* A spring (phase 8) as the platforms define it: response = the period in seconds of the undamped spring, damping
     = the damping fraction (1 = critically damped, no bounce). Simulated from rest at 0 to its target 1 (mass 1,
     stiffness (2 pi / response) squared, 1 ms steps) until it stays within 0.1% of the target: ms is that settling time, easing
     the curve as a CSS linear() easing of 25 even steps (it can overshoot past 1, so a bounce shows). response 0 is
     at once. The page's motion lab and the exported CSS read the same curve. */
  function springCurve(response, damping) {
    if (!(response > 0)) return { ms: 0, easing: 'linear', points: [0, 1] };
    var T = response / 1000;
    var k = Math.pow((2 * Math.PI) / T, 2);
    var c = 2 * damping * Math.sqrt(k);
    var x = 0, v = 0, dt = 0.001, t = 0, xs = [0], still = 0;
    while (t < 3) {
      var a = -k * (x - 1) - c * v;
      v += a * dt;
      x += v * dt;
      t += dt;
      xs.push(x);
      still = Math.abs(x - 1) < 0.001 && Math.abs(v) < 0.05 ? still + 1 : 0;
      if (still >= 20) break;
    }
    var n = xs.length - 1;
    var points = [];
    for (var i = 0; i <= 24; i++) points.push(Math.round(xs[Math.round((i / 24) * n)] * 1000) / 1000);
    points[24] = 1;
    return { ms: n, easing: 'linear(' + points.join(', ') + ')', points: points };
  }
  var REDUCED_MEDIA = '@media (prefers-reduced-motion: reduce)';

  /* Charts (add-ons batch 4): the chart colors of a mode, only for an identity that chose them (it carries
     extensions.chart.colors; identities made before have none, and their files stay byte for byte the same). The
     series in their fixed order, the sequential steps from the lowest value to the highest, the diverging ends and
     midpoint. */
  var DIVERGING = ['low', 'mid', 'high'];
  function chartPairs(id, mode) {
    var c = id.extensions.chart && id.extensions.chart.colors;
    if (!c) return [];
    var set = c[mode];
    var out = [{ comment: 'chart colors (' + mode + '): series in this order, never cycled; sequential low to high; diverging' }];
    set.categorical.forEach(function (hex, i) {
      out.push(['--color-chart-' + (i + 1), hex]);
    });
    set.sequential.forEach(function (hex, i) {
      out.push(['--color-chart-seq-' + (i + 1), hex]);
    });
    DIVERGING.forEach(function (k, i) {
      out.push(['--color-chart-div-' + k, set.diverging[i]]);
    });
    return out;
  }

  // Mode-independent variables shared by tokens.css and style-guide.html: fonts, line heights, type scale, radius, spacing.
  function basePairs(id) {
    var t = id.tokens;
    var out = [];
    out.push({ comment: 'fonts: chosen families, then generic fallbacks' });
    FONT_ROLES.forEach(function (role) {
      out.push(['--font-' + role, cssFont(t.font[role])]);
    });
    // With @font-face rules (task 6.2) the value is already applied: say so, so it is never applied a second time.
    if (FONT_ROLES.some(function (role) { return adjustedFamily(t.font[role]); }))
      out.push({ comment: 'Latin size adjustment: already applied by the @font-face rules above; for reference only, never multiply sizes by it' });
    FONT_ROLES.forEach(function (role) {
      if (hasOwn(t.font[role], 'latinSizeAdjust')) out.push(['--font-' + role + '-latin-size-adjust', String(t.font[role].latinSizeAdjust)]);
    });
    out.push({ comment: 'line height: Arabic text, Latin text, and the default for this project' });
    out.push(['--line-height-ar', String(t.font.lineHeight.ar)]);
    out.push(['--line-height-en', String(t.font.lineHeight.en)]);
    out.push(['--line-height', String(mainLineHeight(id))]);
    if (headingLineHeight(id)) out.push(['--line-height-heading', String(headingLineHeight(id))]);
    out.push({ comment: 'type scale (base = body text)' });
    var names = sizeNames(t.typeScale);
    t.typeScale.steps.forEach(function (px, i) {
      out.push(['--font-size-' + names[i], rem(px) + 'rem']);
    });
    out = out.concat(radiusPairs(t));
    out.push({ comment: 'spacing: --space-unit and the allowed steps' });
    out.push(['--space-unit', t.spacing.unit + 'px']);
    t.spacing.scale.forEach(function (px, i) {
      out.push(['--space-' + i, px + 'px']);
    });
    return out.concat(sizePairs(id), cornerPairs(id), motionPairs(id), detailPairs(id));
  }

  // Light and dark (catalog plan, phase 1; B-032, B-072): extensions.modes, when present, says which mode the app
  // opens in and whether it offers a switch. Without it: follow the system, with a switch (what the files always did).
  //   auto   dark applies when the system prefers dark      forced  dark applies with <html data-theme="dark">
  //   only   'light' or 'dark' when the app has one mode only (the other mode's values are not written)
  function modeOf(id) {
    var m = id.extensions.modes;
    if (!m) return { auto: true, forced: true, only: null, open: 'system' };
    if (m.switch === 'none' && m.default !== 'system') return { auto: false, forced: false, only: m.default, open: m.default };
    return { auto: m.default === 'system', forced: m.switch === 'offered', only: null, open: m.default };
  }
  // The header lines of tokens.css and theme.css that say when the dark values apply.
  function modeHeader(m, what) {
    if (m.only === 'light') return [' * Light only: the app has no dark mode, whatever the system prefers; the dark values are left out.'];
    if (m.only === 'dark') return [' * Dark only: the dark values are the app\'s only ' + what + ', whatever the system prefers.'];
    if (!m.forced) return [' * The app follows the system: dark applies when the system prefers dark. There is no light/dark switch.'];
    if (m.open === 'light')
      return [' * The app opens in light, whatever the system prefers. Dark applies only with <html data-theme="dark">,', ' * set by the app\'s light/dark switch (remember the choice).'];
    return [' * The app opens in dark: put <html data-theme="dark"> by default, whatever the system prefers; the app\'s', ' * light/dark switch removes it for light (remember the choice).'];
  }
  // DESIGN.md, the shadows: the same rule, in the words of tokens.css.
  function shadowModes(m) {
    if (m.only) return 'The app is ' + m.only + ' only: the ' + (m.only === 'dark' ? 'light' : 'dark') + ' values are for reference.';
    if (!m.auto) return 'Dark values apply only with `<html data-theme="dark">`.';
    if (!m.forced) return 'Dark values apply when the system prefers dark.';
    return 'Dark values apply when the system prefers dark unless the page sets `<html data-theme="light">`, and always with `<html data-theme="dark">`.';
  }
  // The sizes the chosen buttons, cards and icons templates draw with (B-036), as CSS variables.
  function sizePairs(id) {
    var z = partSizes(id);
    if (!z) return [];
    var out = [{ comment: 'component sizes from the chosen templates: button and card inner padding, icon size and stroke' }];
    out.push(['--button-padding-block', z.button.paddingBlock + 'px']);
    out.push(['--button-padding-inline', z.button.paddingInline + 'px']);
    out.push(['--card-padding', z.card.padding + 'px']);
    out.push(['--icon-size', z.icon.size + 'px']);
    if (hasOwn(z.icon, 'strokeWidth')) out.push(['--icon-stroke-width', String(z.icon.strokeWidth)]);
    return out;
  }

  /* The corners of a key and of a field: the chosen parts' own, which the layouts of the screens take (2026-12-22: 84 of
     the 85 ready identities have keys that are not pills, and every layout drew them as pills). An identity made
     before the chosen parts has the md corners DESIGN.md gives both; without a domain it has no layouts, and its files
     stay as they were. */
  function cornerPairs(id) {
    var looks = partLooks(id);
    if (!looks && !id.extensions.blueprint) return [];
    var corner = function (look) {
      var r = look && look.radius;
      if (r === 'none') return '0';
      r = 'var(--radius-' + (r || 'md') + ')';
      return look && look.topOnly ? r + ' ' + r + ' 0 0' : r;
    };
    return [
      { comment: "the corners of a key and of a field (text field, list): the chosen parts'" },
      ['--button-radius', corner(looks && looks.button)],
      ['--input-radius', corner(looks && looks.input)]
    ];
  }

  function tokensCss(id) {
    var t = id.tokens;
    var m = modeOf(id);
    var base = m.only === 'dark' ? 'dark' : 'light';
    var root = [['color-scheme', base]].concat(modePairs(t, base), chartPairs(id, base), rampPairs(t));
    root = root.concat(basePairs(id));

    var dark = [['color-scheme', 'dark']].concat(modePairs(t, 'dark'), chartPairs(id, 'dark'));
    var lines = ['/*'];
    if (m.auto && m.forced)
      lines.push(
        ' * Hawiya design tokens: CSS variables for the light and dark modes.',
        ' * ' + GENERATED,
        ' * Light is the default. Dark applies when the system prefers dark (unless <html data-theme="light">)',
        ' * and always with <html data-theme="dark">. Use logical properties (inline-start / inline-end) for layout.'
      );
    else
      lines = lines.concat(
        [' * Hawiya design tokens: CSS variables' + (m.only ? ' for the ' + m.only + ' mode.' : ' for the light and dark modes.'), ' * ' + GENERATED],
        modeHeader(m, 'colors'),
        [' * Use logical properties (inline-start / inline-end) for layout.']
      );
    // Task 7.2 (R-107): @font-face rules for every recorded family; @import only for a family the record lacks (CSS
    // takes it only before every other rule). The header says which, so an agent knows what this file loads.
    var imports = fontImports(t);
    var own = familyFaceRules(t);
    var unrecorded = unrecordedFamilies(t);
    if (own.length && !imports.length)
      lines.push(
        ' * The @font-face rules below load every font of the identity from the Google Fonts files, so linking or',
        ' * importing this file alone is enough, wherever it comes among the stylesheets.'
      );
    if (imports.length) {
      lines.push(' * The @import lines load ' + unrecorded.join(', ') + ' from Google Fonts; a browser takes them only while this file');
      lines.push(' * comes before any other CSS.' + (own.length ? ' The @font-face rules below load the other fonts from the Google Fonts files.' : ''));
    }
    lines.push(' */');
    if (imports.length) lines = lines.concat(imports, ['']);
    if (own.length) lines = lines.concat(own, ['']);
    var faces = fontFaceRules(t);
    if (faces.length) lines = lines.concat(faces, ['']);
    lines.push(':root {');
    lines = lines.concat(decls(root, '  '), ['}']);
    if (sideShadow(t)) lines = lines.concat([''], sideShadowRule(''));
    // A bilingual project's English pages (<html lang="en">) take the Latin line height (B-019).
    if (id.project.language === 'ar+en')
      lines = lines.concat(['', '/* English pages (<html lang="en">): the line height for Latin text */', ':root:lang(en) {', '  --line-height: ' + t.font.lineHeight.en + ';', '}']);
    // Motion values turn to 0 under reduced motion (only with extensions.motionSpec), before the dark blocks.
    var still = motionStillPairs(id);
    if (still.length) lines = lines.concat(['', REDUCED_MEDIA + ' {', '  :root {'], decls(still, '    '), ['  }', '}']);
    if (!m.only && m.auto) lines = lines.concat(['', DARK_MEDIA + ' {', '  ' + (m.forced ? DARK_AUTO : ':root') + ' {'], decls(dark, '    '), ['  }', '}']);
    if (!m.only && m.forced) lines = lines.concat(['', DARK_FORCED + ' {'], decls(dark, '  '), ['}']);
    return lines.join('\n') + '\n';
  }

  function themeCss(id) {
    var t = id.tokens;
    var m = modeOf(id);
    var base = m.only === 'dark' ? 'dark' : 'light';
    var theme = colorPairs(t, base).concat(chartPairs(id, base), rampPairs(t));
    theme.push({ comment: 'shadows: Tailwind copies @theme shadow values into each utility at build time, so they point at' });
    theme.push({ comment: 'runtime variables (set below) that switch with the mode' });
    SIZES.forEach(function (sz) {
      theme.push(['--shadow-' + sz, 'var(' + SHADOW_VAR + sz + ')']);
    });
    theme.push({ comment: 'fonts (font-sans is the default text font)' });
    theme.push(['--font-sans', cssFont(t.font.body)]);
    FONT_ROLES.forEach(function (role) {
      theme.push(['--font-' + role, cssFont(t.font[role])]);
    });
    theme.push({ comment: 'type scale, each size with the project line height' });
    var names = sizeNames(t.typeScale);
    // A bilingual project: each size takes the page's line height (--line-height below: Arabic, or Latin on
    // <html lang="en"> pages), not the Arabic one everywhere (B-019).
    var bilingual = id.project.language === 'ar+en';
    var lh = bilingual ? 'var(--line-height)' : String(mainLineHeight(id));
    t.typeScale.steps.forEach(function (px, i) {
      theme.push(['--text-' + names[i], rem(px) + 'rem']);
      theme.push(['--text-' + names[i] + '--line-height', lh]);
    });
    theme.push({ comment: 'line height for Arabic (leading-ar) and Latin (leading-en) text' + (headingLineHeight(id) ? ', and for every heading (leading-heading)' : '') });
    theme.push(['--leading-ar', String(t.font.lineHeight.ar)]);
    theme.push(['--leading-en', String(t.font.lineHeight.en)]);
    if (headingLineHeight(id)) theme.push(['--leading-heading', String(headingLineHeight(id))]);
    theme = theme.concat(radiusPairs(t));
    theme.push({ comment: 'spacing unit: p-4 = 4 \u00d7 --spacing' });
    theme.push(['--spacing', t.spacing.unit + 'px']);

    var light = [['color-scheme', base]].concat(shadowPairs(t, base, SHADOW_VAR), sizePairs(id), cornerPairs(id), motionPairs(id), detailPairs(id));
    var still = motionStillPairs(id);
    var dark = [['color-scheme', 'dark']].concat(colorPairs(t, 'dark'), chartPairs(id, 'dark'), shadowPairs(t, 'dark', SHADOW_VAR));
    var lines = [
      '/*',
      ' * Hawiya theme for Tailwind CSS v4. Import it after Tailwind:',
      ' *   @import "tailwindcss";',
      ' *   @import "./design/theme.css";',
      ' * ' + GENERATED
    ];
    if (m.auto && m.forced)
      lines.push(
        ' * Colors and shadows switch to the dark mode with the system setting (unless <html data-theme="light">)',
        ' * or with <html data-theme="dark">; utilities such as bg-primary and shadow-md follow on their own,',
        ' * and the dark: variant below follows the same rule (it replaces any other dark: variant of the project).'
      );
    else
      lines = lines.concat(
        modeHeader(m, 'colors and shadows'),
        [' * Utilities such as bg-primary and shadow-md follow on their own, and the dark: variant below follows the same', ' * rule (it replaces any other dark: variant of the project).']
      );
    // Task 7.2 (R-107): the rules of every recorded family; the header names a family the record lacks (no rule here,
    // and Tailwind would drop an @import), so an agent adds its links (DESIGN.md).
    var own = familyFaceRules(t);
    var missing = unrecordedFamilies(t);
    if (own.length && !missing.length) lines.push(' * The @font-face rules below load every font of the identity from the Google Fonts files.');
    else if (own.length) lines.push(' * The @font-face rules below load the identity fonts from the Google Fonts files, except ' + missing.join(', ') + ':', ' * this file does not load ' + (missing.length > 1 ? 'them' : 'it') + '; add the Google Fonts links of DESIGN.md.');
    else if (missing.length) lines.push(' * This file loads no font: add the Google Fonts links of DESIGN.md.');
    else lines.push(' * Every font of the identity is one the device already has: there is no font file to load.'); // task 8.1
    lines.push(' */');
    if (own.length) lines = lines.concat(own, ['']);
    var faces = fontFaceRules(t);
    if (faces.length) lines = lines.concat(faces, ['']);
    // The dark: variant and the dark blocks, by the mode (modeOf): the system setting, the switch, or one mode only.
    var variant = [];
    var darkBlocks = [];
    if (m.only === 'dark') variant = ['  &:where(:root, :root *) {', '    @slot;', '  }'];
    else if (m.only === 'light') variant = ['  &:where(:not(*)) {', '    @slot;', '  }'];
    else {
      if (m.auto) {
        variant = variant.concat(['  ' + DARK_MEDIA + ' {', '    &:where(' + (m.forced ? DARK_AUTO + ', ' + DARK_AUTO : ':root, :root') + ' *) {', '      @slot;', '    }', '  }']);
        darkBlocks = darkBlocks.concat(['', '  ' + DARK_MEDIA + ' {', '    ' + (m.forced ? DARK_AUTO : ':root') + ' {'], decls(dark, '      '), ['    }', '  }']);
      }
      if (m.forced) {
        // Only <html data-theme="dark">, where the dark values are set (B-026): an inner section marked dark would
        // otherwise get dark: utilities over the light values, and text the color of its background.
        variant = variant.concat(['  &:where(' + DARK_FORCED + ', ' + DARK_FORCED + ' *) {', '    @slot;', '  }']);
        darkBlocks = darkBlocks.concat(['', '  ' + DARK_FORCED + ' {'], decls(dark, '    '), ['  }']);
      }
    }
    lines.push('@theme {');
    lines = lines.concat(
      decls(theme, '  '),
      [
        '}',
        '',
        '@custom-variant dark {'
      ],
      variant,
      ['}', '', '@layer theme {', '  :root {'],
      decls(light, '    '),
      bilingual ? ['    --line-height: ' + mainLineHeight(id) + ';', '  }', '', '  /* English pages (<html lang="en">): the line height for Latin text */', '  :root:lang(en) {', '    --line-height: ' + t.font.lineHeight.en + ';'] : [],
      ['  }'],
      sideShadow(t) ? [''].concat(sideShadowRule('  ')) : [],
      darkBlocks,
      still.length ? ['', '  ' + REDUCED_MEDIA + ' {', '    :root {'].concat(decls(still, '      '), ['    }', '  }', '}']) : ['}']
    );
    return lines.join('\n') + '\n';
  }

  function valueFiles(identity) {
    var schema = checkIdentity(identity);
    var id = canonical(schema, schema, identity);
    return {
      'identity.json': JSON.stringify(id, null, 2) + '\n',
      'tokens.json': tokensJson(id),
      'tokens.css': tokensCss(id),
      'theme.css': themeCss(id)
    };
  }

  /* =================================================================================================
   * DESIGN.md (task 1.9): front matter tokens (format "alpha" of @google/design.md) + written guidance
   * ================================================================================================= */

  // Arabic text kept as code points so this source file stays plain ASCII (output must not depend on page charset).
  function cp() {
    return String.fromCharCode.apply(null, arguments);
  }
  var AR_SECTION = 'Arabic & Direction (' + cp(0x627, 0x644, 0x639, 0x631, 0x628, 0x64a, 0x20, 0x648, 0x627, 0x644, 0x627, 0x62a, 0x62c, 0x627, 0x647) + ')';
  var EASTERN_DIGITS = cp(0x660, 0x661, 0x662, 0x663, 0x664, 0x665, 0x666, 0x667, 0x668, 0x669);
  var NON_TEXT_MIN = 3; // WCAG 1.4.11: focus rings and control borders
  function textMin(id) {
    return id.project.contrast === 'AAA' ? 7 : 4.5;
  }

  var TYPE_LABEL = { landing: 'landing page', website: 'website', 'web-app': 'web application', dashboard: 'dashboard', 'html-page': 'single HTML page',
    'mobile-app': 'mobile app', 'tablet-app': 'tablet app', 'pos-kiosk': 'point of sale or kiosk', 'desktop-app': 'desktop app', 'browser-extension': 'browser extension', email: 'email' };
  // Built outside the browser page: the values below are written for the web (CSS px) and carried over by hand.
  var NATIVE = { 'mobile-app': true, 'tablet-app': true, 'desktop-app': true };
  // What people open in a browser, so on an iPhone too.
  var IN_BROWSER = { website: true, landing: true, 'web-app': true, dashboard: true, 'html-page': true, 'pos-kiosk': true };
  var LANGUAGE_LABEL = { ar: 'Arabic', en: 'English', 'ar+en': 'Arabic and English' };
  var DIRECTION_LABEL = { rtl: 'right-to-left', ltr: 'left-to-right', both: 'both directions (Arabic pages right-to-left, English pages left-to-right)' };
  var ROLE_USE = {
    primary: 'Main action fill (one main action per screen), selected states.',
    onPrimary: 'Text and icons on primary.',
    secondary: 'Second accent: badges, secondary highlights.',
    onSecondary: 'Text and icons on secondary.',
    accentText: 'Links and accent-colored text on background and surface.',
    background: 'Page background.',
    surface: 'Cards, inputs, panels and secondary buttons.',
    onSurface: 'Body text and headings.',
    mutedText: 'Captions, helper text, metadata.',
    border: 'Dividers and decorative borders (not for control boundaries).',
    success: 'Success state: icons, borders, fills.',
    warning: 'Warning state: icons, borders, fills.',
    danger: 'Error and destructive state: icons, borders, fills.',
    info: 'Information state: icons, borders, fills.'
  };
  // The personalities (phase 8; the levels keep their old keys, so a saved identity opens as it was).
  var MOTION_NAME = { none: 'None', subtle: 'Calm', medium: 'Crisp', soft: 'Soft', strong: 'Playful' };
  var MOTION_TEXT = {
    none: 'No animation. State changes (hover, open, close, page changes) are instant; never animate movement.',
    subtle: 'Short fades and color changes only: 120-180ms, ease-out. Movement at most 4px. Nothing loops.',
    medium: 'Quick and decisive, with no bounce: fades plus small movement, 180-250ms, ease-out for entering, ease-in for leaving. Movement at most 8px.',
    soft: 'Unhurried and smooth: 200-420ms with long, gentle decelerations, a spring that settles without a bounce. Movement at most 12px.',
    strong: 'Playful: expressive entrances and transitions, 250-400ms with ease-in-out, and a spring with a light bounce for what opens and what is pressed. Larger movement and scale are allowed for key moments, never for every element.'
  };
  // The motion values in words (DESIGN.md prose, not front matter): only for an identity with extensions.motionSpec.
  function motionProse(m) {
    var d = m.duration;
    if (!d.fast && !d.base && !d.slow && !m.distance)
      return 'Motion variables (tokens.css): every `--motion-duration-*` is 0ms and `--motion-distance` is 0px, so a transition written with them changes at once.';
    return (
      'Motion variables (tokens.css): durations `--motion-duration-fast` (' + d.fast + 'ms) for small changes such as hover and focus, `--motion-duration-base` (' + d.base + 'ms) for most transitions and `--motion-duration-slow` (' + d.slow + 'ms) for panels and dialogs; easings `--motion-ease-standard` (' + bezier(m.easing.standard) + '), `--motion-ease-enter` (' + bezier(m.easing.enter) + ') for what appears and `--motion-ease-exit` (' + bezier(m.easing.exit) + ') for what leaves; movement at most `--motion-distance` (' + m.distance + 'px). ' +
      'Write transitions with them, for example `transition: opacity var(--motion-duration-base) var(--motion-ease-standard)`; under `prefers-reduced-motion: reduce` the durations and the distance become 0.'
    );
  }
  // Which motion for which moment (phase 8): only for an identity whose motion template has a spring. Native apps
  // read the same values from HawiyaMotion in their theme file.
  function motionMoments(m, project, screens, numbers) {
    var still = !m.spring.response && !m.duration.slow;
    if (still)
      return ['Motion by moment: none. Pressed controls do not shrink, sheets and screens appear at once, lists show all their items together, and nothing shakes or counts up.', ''];
    var app = NATIVE[project.type];
    var site = hasOwn(SITE_TYPES, project.type);
    var where = app ? ' (`HawiyaMotion.spring`, `HawiyaMotion.press`, `HawiyaMotion.stagger` in the app theme file)' : '';
    var bounce = m.spring.damping < 1 ? 'a light bounce (damping ' + m.spring.damping + ')' : 'no bounce';
    var out = [
      'Motion by moment' + where + ':',
      '',
      '| Moment | Motion |',
      '| --- | --- |',
      '| A control is pressed | It shrinks to `--motion-press-scale` (' + m.press + ') at once, and springs back when released. A chosen part with its own pressed look (a 1px drop) keeps that look instead; never both. Never delay the action for it. |',
      '| A sheet, menu or dialog opens | The spring (`--motion-spring`, settles in `--motion-spring-duration`): ' + bounce + '. It closes with `--motion-duration-base` and `--motion-ease-exit`, faster than it opened. |',
      '| Something follows a finger (a sheet dragged down, a row swiped) | It moves with the finger without delay; on release the same spring takes it to its place from where it is, at the speed it was thrown. |',
      (screens
        ? '| A new screen comes in | The platform\'s own push, as "Moving between screens" below says; never a fade or slide of your own in its place. |'
        : site
          ? project.type === 'website' && !siteNumbers(m).still
            ? '| Another page opens | A short fade, `--motion-page-duration` (' + siteNumbers(m).pageDuration + 'ms); from a card, its picture grows into the page ("From page to page" below). No slide and no loading screen of your own over it. |'
            : '| Another page opens | As the browser opens it: the new page is simply there. No slide, no fade and no loading screen of your own over it. |'
          : '| A new screen comes in | `--motion-duration-slow` with `--motion-ease-enter`, moving at most `--motion-distance`; the way back takes `--motion-duration-base`. |'),
      (site
        ? '| Items are added to a list (more products) | They come in one after another, `--motion-stagger` (' + m.stagger + 'ms) apart, for the first 8 at most. A grid that is in the page from the start comes in with its section, as one piece. |\n| A list is filtered, sorted or changes its view | What stays moves to its new place in `--motion-duration-slow`; what is new fades in there (`rearrange` below). |'
        : '| A list or grid first appears | Its items come in one after another, `--motion-stagger` (' + m.stagger + 'ms) apart, for the first 8 at most; the rest are there at once. Never again on scroll or refresh. |'),
      '| Success (a payment, a sent form) | A check mark that draws itself with `--motion-duration-slow`, once. |',
      '| An error in a field | The field shakes sideways twice and its message appears, by the numbers under "Moments and states" below. |',
      '| A number changes (a balance, a count) | It counts from the old value to the new one within ' + numbers.count + 'ms; screen readers hear only the final value. |',
      '',
      'Every motion can be interrupted: a new touch stops it where it is and goes on from there, never from its start. Under reduced motion each of these is instant, or a plain fade under 100ms' + (app ? ' (`HawiyaMotion.reducedFade`; in Flutter ask `HawiyaMotion.reduced(context)`, which also hears the iPhone\'s Reduce Motion)' : '') + '.',
      ''
    ];
    return out;
  }
  // The vibration map (phase 8, mobile apps): each moment's call on each platform, never on every tap. The app
  // shell's own haptics setting decides the moments (light: a selection and success; rich: an error and a gesture's light impact
  // too; none: no map); an identity without a shell takes all three.
  function hapticsLines(id) {
    var shell = id.extensions.app && id.extensions.app.shell;
    var level = shell && shell.haptics ? shell.haptics : 'rich';
    if (level === 'none') return [];
    var rows = [
      '| A switch, a check box or a picker value changes | `.sensoryFeedback(.selection, trigger:)` | `HapticFeedbackType.SegmentTick` | `HapticFeedback.selectionClick()` | `Haptics.selectionAsync()` |',
      '| Success | `.sensoryFeedback(.success, trigger:)` | `HapticFeedbackType.Confirm` | `HapticFeedback.mediumImpact()` | `Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)` |',
      '| A warning or an error | `.sensoryFeedback(.error, trigger:)` | `HapticFeedbackType.Reject` | `HapticFeedback.heavyImpact()` | `Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)` |',
      '| A row\'s actions open, a row lifts for reordering, a pull starts a refresh | `.sensoryFeedback(.impact(weight: .light), trigger:)` | `HapticFeedbackType.GestureThresholdActivate` | `HapticFeedback.lightImpact()` | `Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)` |'
    ];
    return [
      'Vibration (haptics), for touch screens only, and only for these moments' + (shell ? ' (the mobile shell\'s haptics: **' + level + '**)' : '') + ':',
      '',
      '| Moment | iOS (SwiftUI) | Android (Compose 1.8+) | Flutter | React Native (expo-haptics) |',
      '| --- | --- | --- | --- | --- |'
    ]
      .concat(level === 'light' ? rows.slice(0, 2) : rows)
      .concat([
        '',
        'Success is for what the user came to do, once it is done (sent, paid, booked); a box ticked along the way is a selection. No vibration on ordinary taps, scrolling or page changes, and none at all when the system setting turns it off.',
        ''
      ]);
  }
  // Moving between screens (phase 8, batch 2): the push, a card that opens into its screen, the sheet's stops, the
  // title, a picture at the head of a screen and the tabs, as the mobile shell and the motion personality say. Phone
  // and tablet apps only; null otherwise. platform: ios | android | unified, or system when the identity has no shell
  // (each system's own).
  function screensSpec(id) {
    var ext = id.extensions;
    var m = ext.motionSpec;
    var type = id.project.type;
    if (!m || !m.spring || (type !== 'mobile-app' && type !== 'tablet-app')) return null;
    var shell = (ext.app && ext.app.shell) || null;
    var still = !(m.spring.response > 0);
    var sheet = (shell && shell.sheet) || 'half';
    return {
      platform: shell ? shell.platform : 'system',
      still: still,
      header: (shell && shell.header) || 'large',
      sheet: sheet,
      sheetStops: sheet === 'half' ? [0.5, 1] : sheet === 'card' ? [0.5] : [1],
      zoom: !still,
      parallax: still ? 0 : 0.5,
      stretch: !still,
      tabFade: still ? 0 : m.duration.fast
    };
  }
  var PUSH_TEXT = {
    ios: 'the system\'s own push (`NavigationStack`): the new screen comes in from the trailing edge and the one under it moves a third of the way and dims; back is the back key or a swipe from the leading edge that follows the finger and can be let go back. Keep it as the system draws it: no slide or fade of your own in its place',
    android: 'Material\'s: the new screen slides in a little from the trailing side and fades in while the old one slides toward the leading side and fades out (shared axis X, about 300ms); back is the back key or the **predictive back** swipe from either edge: the screen shrinks and follows the finger, a release takes it away, and letting go early brings it back',
    unified: 'the identity\'s own: the new screen slides in from the trailing edge with the spring and the one under it moves a third of the way and dims; back is the back key, the Android back key or a swipe from the leading edge that follows the finger. Where the framework takes a spring for it (Compose `slideIntoContainer(..., animationSpec = HawiyaMotion.springSpec())`, the JS stack of React Navigation with a spring `transitionSpec`), give it the spring; where it does not (SwiftUI `NavigationStack`, Flutter\'s page routes), keep the system\'s push',
    system: 'each system\'s own: iOS\'s push on an iPhone (the new screen from the trailing edge, back by a swipe from the leading edge) and Material\'s on Android (shared axis X, predictive back)'
  };
  var SHEET_STOP_TEXT = {
    half: 'it opens at **half the screen** and stops there or at the full height; it follows the finger when dragged by its handle, a quick flick down or a drag past half its height closes it, and a release anywhere else takes it with the spring to the nearest stop',
    full: 'it opens at the **full height** (no half stop); it follows the finger when dragged by its handle, and a quick flick down or a drag past a third of its height closes it, else it springs back',
    card: 'it opens as a **floating card** of about half the screen (one stop); it follows the finger when dragged by its handle, and a quick flick down or a drag past half its height closes it, else it springs back'
  };
  function screenLines(sc) {
    var out = ['Moving between screens' + (sc.platform === 'system' ? '' : ' (the mobile shell: **' + sc.platform + '**)') + ', in the app theme file as `HawiyaScreens`:', ''];
    out.push('- **Direction:** in Arabic (any right-to-left language) every move mirrors: a new screen comes in from the **left**, the back swipe starts at the **right** edge and the back arrow points right. Never write left or right in this code: use leading and trailing (start and end), which mirror by themselves (`SlideDirection.Start` and `End` in Compose, `Directionality` in Flutter, the system\'s push in SwiftUI and in React Native\'s native stack with `I18nManager`).');
    out.push('- **A screen opens over another (push):** ' + PUSH_TEXT[sc.platform] + '.');
    if (sc.still) {
      out.push('- **Motion none:** the system\'s own push and sheet stay as the platform draws them, and the identity adds nothing: a card does not grow into its screen, a picture at the head of a screen scrolls with the page and does not stretch, and tabs change at once.');
      out.push('- **Sheets:** ' + SHEET_STOP_TEXT[sc.sheet] + '.');
      out.push('');
      return out;
    }
    out.push('- **A card opens into its screen** (a product, a dish, a photo, a place): the card itself grows into the screen and its picture becomes the head of the screen; back shrinks it into its place in the list. The other cards stay where they are. A plain row of a list pushes instead.');
    out.push('- **Sheets:** ' + SHEET_STOP_TEXT[sc.sheet] + '. The system\'s sheet keeps its own spring; a sheet the app draws itself uses `HawiyaMotion.spring`.');
    out.push(
      '- **The title:** ' +
        (sc.header === 'large'
          ? 'the large title at the top of a tab\'s page shrinks into the bar as the page scrolls up, and the bar takes its background and line only once content scrolls under it; pulled down past the top, the large title stays where it is'
          : 'it stays in the bar; the bar takes its background and line only once content scrolls under it') +
        '.'
    );
    out.push('- **A picture at the head of a screen:** as the page scrolls, it moves slower than the content (`HawiyaScreens.parallax`, ' + sc.parallax + ': at half its speed), so it slips behind it; when the page is pulled down past its top it stretches from its bottom edge (no gap above it) and springs back on release.');
    out.push('- **Tabs:** never a slide (tabs are places side by side, not steps): the new tab\'s page fades in within `HawiyaScreens.tabFade` (' + sc.tabFade + 'ms). Each tab keeps its own scroll position and its own pushed screens; tapping the current tab takes it back to its first screen, then to its top.');
    out.push('- **Under reduced motion:** screens change by a plain fade (SwiftUI does this by itself; elsewhere `HawiyaMotion.reducedFade`; in Flutter the push still slides on an iPhone, so give the app a `MaterialPageRoute` of its own whose `buildTransitions`, when `HawiyaMotion.reduced(context)` and not `popGestureInProgress`, calls `super.buildTransitions(context, kAlwaysCompleteAnimation, kAlwaysDismissedAnimation, FadeTransition(opacity: animation, child: child))`, which keeps the back swipe), nothing slides, zooms, moves behind the content or stretches, and sheets appear at their stop at once. The back swipe and the back key still work.');
    out.push('');
    out.push('| Moment | SwiftUI | Compose | Flutter | React Native |');
    out.push('| --- | --- | --- | --- | --- |');
    out.push('| A screen opens over another | `NavigationStack` and `NavigationLink` | `NavHost` with `enterTransition = { slideIntoContainer(AnimatedContentTransitionScope.SlideDirection.Start) }` and `popExitTransition = { slideOutOfContainer(AnimatedContentTransitionScope.SlideDirection.End) }`; predictive back on (`android:enableOnBackInvokedCallback="true"`) | `ThemeData(pageTransitionsTheme: HawiyaScreens.pageTransitions)` (set in `hawiyaTheme`) | `@react-navigation/native-stack` |');
    out.push('| A card opens into its screen | `.matchedTransitionSource(id: item.id, in: namespace)` on the card and `.navigationTransition(.zoom(sourceID: item.id, in: namespace))` on the screen (iOS 18) | `SharedTransitionLayout` and `Modifier.sharedBounds(rememberSharedContentState(key = item.id), animatedVisibilityScope)` (Compose 1.7) | `Hero(tag: item.id)` around the picture on both screens | Reanimated\'s `sharedTransitionTag` (experimental), else a plain push |');
    out.push('| A sheet | `.presentationDetents(HawiyaScreens.sheetDetents)` and `.presentationDragIndicator(.visible)` | `ModalBottomSheet(sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = HawiyaScreens.sheetFullOnly))` | `showModalBottomSheet(isScrollControlled: true, showDragHandle: true, sheetAnimationStyle: AnimationStyle(duration: HawiyaMotion.springDuration, reverseDuration: HawiyaMotion.base))` holding `DraggableScrollableSheet(expand: false, snap: true, snapSizes: HawiyaScreens.sheetStops, initialChildSize: HawiyaScreens.sheetStops.first, minChildSize: 0, maxChildSize: HawiyaScreens.sheetStops.last)` (`minChildSize` at 0, never at the first stop: a sheet closes when it comes to its smallest size, so it would close on its way back to that stop) | `presentation: \'formSheet\'`, `sheetAllowedDetents: hawiyaScreens.sheetStops`, `sheetGrabberVisible: true` |');
    if (sc.header === 'large')
      out.push('| The large title | `.navigationTitle(...)` and `.navigationBarTitleDisplayMode(.large)` | `LargeTopAppBar(scrollBehavior = TopAppBarDefaults.exitUntilCollapsedScrollBehavior())` and `Modifier.nestedScroll(scrollBehavior.nestedScrollConnection)` | `CupertinoSliverNavigationBar` (iOS look; inside a `CupertinoPageScaffold`, or its line shows before anything is under it) or `SliverAppBar.large` (Material) in a `CustomScrollView` | `headerLargeTitle: true` (iOS) |');
    else
      out.push('| The title in the bar | `.navigationBarTitleDisplayMode(.inline)` | `TopAppBar` or `CenterAlignedTopAppBar` with `TopAppBarDefaults.pinnedScrollBehavior()` | `SliverAppBar(pinned: true)` | the native stack\'s header |');
    out.push('| A picture at the head of a screen | in the header, read the scroll offset (`onScrollGeometryChange`, iOS 18) and move the picture down by `offset * HawiyaScreens.parallax`; above the top, grow its height by the pull and move it up by the same pull, so what is under it does not move | `Modifier.graphicsLayer { translationY = scrollState.value * HawiyaScreens.parallax }` | `SliverAppBar(stretch: true, flexibleSpace: FlexibleSpaceBar(collapseMode: CollapseMode.parallax, stretchModes: [StretchMode.zoomBackground]))` | `Animated.ScrollView` and `scrollY.interpolate(...)` (Reanimated `useScrollViewOffset`) |');
    out.push('| Tabs | `TabView`; with a tab bar of your own, `.transition(.opacity)` and `withAnimation(.easeOut(duration: HawiyaScreens.tabFade))` | `AnimatedContent(targetState = tab, transitionSpec = { fadeIn(tween(HawiyaScreens.tabFade)) togetherWith fadeOut(tween(HawiyaScreens.tabFade)) })` | each tab kept in an `IndexedStack` under a `TickerMode(enabled: isChosen)` (without it a hidden tab goes on moving), the one shown faded in with a `FadeTransition` of `HawiyaScreens.tabFade` | `@react-navigation/bottom-tabs` with `animation: \'fade\'` |');
    out.push('');
    return out;
  }
  // Gestures and small feedback (phase 8, batch 3): what follows a finger, where it settles and how a control answers,
  // as the mobile shell and the motion personality say. Phone and tablet apps only; null otherwise.
  function gesturesSpec(id) {
    return screensSpec(id) ? gestureNumbers(id.extensions.motionSpec, id.extensions.app && id.extensions.app.shell) : null;
  }
  // The numbers alone, from a motion template and a mobile shell (the phone preview's kit moves by them too).
  function gestureNumbers(m, shell) {
    var still = !(m.spring.response > 0);
    var sheet = (shell && shell.sheet) || 'half';
    return {
      still: still,
      swipe: !shell || shell.swipe !== 'off',
      refresh: !shell || shell.refresh !== 'off',
      sheet: sheet,
      rubber: 0.55,
      fling: 500,
      swipeOpen: 0.4,
      sheetDismiss: sheet === 'full' ? 0.33 : 0.5,
      refreshAt: 64,
      hold: 450,
      lift: still ? 1 : 1.03,
      tabPulse: still ? 1 : m.spring.damping < 1 ? 1.18 : 1.1,
      tick: still ? 0 : m.duration.base
    };
  }
  function gestureLines(g) {
    var out = ['Gestures and small feedback, in the app theme file as `HawiyaGestures`:', ''];
    out.push('- **The rule for every gesture:** while the finger is down, the thing is under it, point for point: no easing, no delay. ' +
      (g.still
        ? 'On release it goes to its place at once (motion none). '
        : 'On release the spring (`HawiyaMotion.spring`) takes it on **from where it is, at the speed it had**: never a jump, never a fixed-time ease. A finger that comes down while it still moves catches it there. ') +
      'Speed counts as much as distance: a flick faster than `HawiyaGestures.fling` (' + g.fling + ' points a second) goes where it was thrown, however short.');
    out.push('- **Past an edge** (a row past its actions, a sheet above its top stop): it gives like rubber, less and less: `HawiyaGestures.rubberBand(past, size)` (`hawiyaRubberBand` in React Native), with how far the finger is past the edge and the size of the thing dragged; never a dead stop, never free.');
    out.push(g.swipe
      ? '- **A row\'s actions (swipe):** the row slides toward its start and its actions show at its end, delete last. Let go past `HawiyaGestures.swipeOpen` (' + g.swipeOpen + ') of their width, or with a flick, and it stays open; else it closes. One row is open at a time, and scrolling the list or a tap elsewhere closes it. A long swipe never runs an action by itself.'
      : '- **A row\'s actions:** no swipe (the mobile shell turns it off): the row\'s menu key and the long press below show them.');
    out.push('- **A long press** on a row or a card (`HawiyaGestures.hold`, ' + g.hold + 'ms, the finger still) opens a menu of its actions beside it, the same ones its menu key shows, delete last in the danger color.');
    out.push('- **Reordering**, only in a list whose order is the user\'s own (tasks, favorites, a playlist), never one sorted by time or price: after the long press, moving the finger lifts the row (' + (g.still ? 'a shadow, no growth' : 'it grows to `HawiyaGestures.lift`, ' + g.lift + ', with a shadow') + ') and it follows the finger; the others make room ' + (g.still ? 'at once' : 'with the spring (a system list makes room in its own time: keep it)') + ', and it settles where it is let go. The menu closes when the finger moves, and carries **Move up** and **Move down** for those who do not drag.');
    if (g.refresh)
      out.push('- **Pull to refresh:** the system\'s own control; one the app draws itself follows the pull with the rubber above, refreshes when let go past `HawiyaGestures.refreshAt` (' + g.refreshAt + ' points), and the list keeps its content while it loads.');
    out.push('- **A sheet** the app draws itself: it follows the finger down and the dimming behind it lightens with it; past `HawiyaGestures.sheetDismiss` (' + g.sheetDismiss + ') of its height, or with a flick down, it closes from where it is; above its top stop it gives like rubber. Its fill is the page\'s background color, its handle 36 by 5 points (32 by 4 on Android), and the dimming black at 32%. The system\'s sheet does all this already: keep it.');
    if (g.still) out.push('- **Small answers:** a switch, a check box and a tab change at once, with no movement of their own.');
    else
      out.push('- **Small answers, once each, only when the user changes them** (never when a screen first appears): a **switch**\'s thumb slides across (the system\'s own switch does it); a **check box** fills and its mark draws itself from its short stroke to its long one within `HawiyaGestures.tick` (' + g.tick + 'ms), never mirrored in Arabic, and unchecks at once; the **icon of the tab just chosen** grows to `HawiyaGestures.tabPulse` (' + g.tabPulse + ') and springs back (leave the system\'s own tab bar as it is).');
    out.push('- **Nothing by gesture alone:** every gesture has a key that does the same (the row\'s menu key, a refresh key or menu item, the sheet\'s close key) and is offered to screen readers as an action.');
    if (!g.still)
      out.push('- **Under reduced motion:** things still follow the finger (the user moves them), but on release they go to their place at once: no spring, no growth on lifting, no pulse, and the check mark appears whole.');
    out.push('');
    out.push('| Gesture | SwiftUI | Compose | Flutter | React Native |');
    out.push('| --- | --- | --- | --- | --- |');
    if (g.swipe)
      out.push('| A row\'s actions | `.swipeActions(edge: .trailing, allowsFullSwipe: false)` on a `List` row | `AnchoredDraggableState` with two anchors (0 and the actions\' width) and `Modifier.anchoredDraggable(state, Orientation.Horizontal)`, which mirrors by itself | a row of your own: `GestureDetector(onHorizontalDragUpdate:, onHorizontalDragEnd:)` over an `AnimationController.unbounded` (Flutter\'s `Dismissible` only removes a row, it shows no actions) | `ReanimatedSwipeable` (react-native-gesture-handler); it names physical sides, so `renderLeftActions` when `I18nManager.isRTL`, else `renderRightActions` |');
    out.push('| A long-press menu | `.contextMenu { ... }` | `Modifier.combinedClickable(onLongClick = ...)` and `DropdownMenu` | `GestureDetector(onLongPressStart:)` and a menu in the page\'s own `Overlay` (`MenuAnchor`, `OverlayPortal`); `showMenu` pushes a route, which ends the finger\'s touch, so use it only where the row cannot be lifted | `Pressable` with `delayLongPress={hawiyaGestures.hold}` and a menu |');
    out.push('| Reordering | `ForEach(...).onMove { ... }` in a `List` | `Modifier.pointerInput(Unit) { detectDragGesturesAfterLongPress(...) }`' + (g.still ? '' : ', the others with `Modifier.animateItem(placementSpec = HawiyaMotion.springSpec())`') + ' | `ReorderableListView.builder` with a `proxyDecorator` that scales by `HawiyaGestures.lift` | `Gesture.Pan().activateAfterLongPress(hawiyaGestures.hold)`' + (g.still ? '' : ', the others with Reanimated\'s `LinearTransition`') + ' |');
    if (g.refresh)
      out.push('| Pull to refresh | `.refreshable { await ... }` | `PullToRefreshBox(isRefreshing, onRefresh)` (Material 3 1.3) | `RefreshIndicator.adaptive(onRefresh:)` | `refreshControl={<RefreshControl refreshing onRefresh />}` |');
    if (!g.still) {
      out.push('| Something of your own that follows a finger | `DragGesture(minimumDistance: 0)`: `onChanged` sets the offset with no animation; `onEnded` moves inside `withAnimation(HawiyaMotion.release(value.velocity.height, over: target - now))`, since `HawiyaMotion.spring` alone drops the finger\'s speed and a `@GestureState` alone jumps back. To catch it on its way, take `now` from an `Animatable` modifier\'s `animatableData` (the state already holds the target) | `Animatable`: `snapTo` while it is dragged; on release `animateTo(target, HawiyaMotion.springSpec(), initialVelocity = velocity)` | `AnimationController.unbounded`: set `value` while it is dragged; on release `animateWith(SpringSimulation(HawiyaMotion.spring, controller.value, target, velocity))` (points a second); `stop()` on touch | `Gesture.Pan()` and a shared value; on release `withSpring(target, { ...hawiyaMotion.spring, velocity })`; `cancelAnimation` on touch |');
      out.push('| A check mark of your own | a `Shape` with `.trim(from: 0, to: isOn ? 1 : 0)` and `.environment(\\.layoutDirection, .leftToRight)` on it (in Arabic SwiftUI mirrors every `Shape` by itself, this mark and a ring too) | `Checkbox` draws itself | `Checkbox` draws itself | an SVG path\'s `strokeDashoffset` with `withTiming` |');
      out.push('| The chosen tab\'s icon, in a tab bar of your own | `.symbolEffect(.bounce, value: isChosen)` or a `scaleEffect` with `HawiyaMotion.spring` | `Animatable`: `animateTo(HawiyaGestures.tabPulse, tween(HawiyaMotion.fast))`, then `animateTo(1f, HawiyaMotion.springSpec())` | a `ScaleTransition` whose controller goes to `HawiyaGestures.tabPulse`, then back with `animateWith(SpringSimulation(...))` | `withSequence(withTiming(hawiyaGestures.tabPulse, { duration: hawiyaMotion.duration.fast }), withSpring(1, hawiyaMotion.spring))` |');
    }
    out.push('');
    return out;
  }
  var CONTAINER_TEXT = {
    none: 'no container (the icon alone)',
    circle: 'a circular container',
    square: 'a square container with sharp corners',
    rounded: 'a square container with the md corner radius'
  };

  function c() {
    var d = deps();
    if (!d.contrast) fail('load contrast.js before generate.js to build the export files');
    return d.contrast;
  }

  // First candidate that reaches `min` against both background and surface; else the best of them.
  function pickNonText(set, candidates) {
    var ct = c();
    var best = null;
    var bestMin = -1;
    for (var i = 0; i < candidates.length; i++) {
      var hex = candidates[i];
      var m = Math.min(ct.ratio(hex, set.background), ct.ratio(hex, set.surface));
      if (m >= NON_TEXT_MIN) return hex;
      if (m > bestMin) {
        best = hex;
        bestMin = m;
      }
    }
    return best;
  }

  // Focus ring: primary when it reaches 3:1, else accent text (an AA text color always does). Control borders
  // (inputs, secondary buttons): border when it reaches 3:1, else muted text.
  function uiColors(set) {
    return {
      focusRing: pickNonText(set, [set.primary, set.accentText, set.onSurface]),
      controlBorder: pickNonText(set, [set.border, set.mutedText, set.onSurface])
    };
  }

  // The family that draws the digits: Latin digits come from the first family of the stack (Latin first),
  // Eastern Arabic digits from the Arabic family.
  function numeralsFontName(id) {
    var ref = id.tokens.font.numerals;
    return id.extensions.numerals === 'arab' ? ref.arabic || ref.latin : ref.latin || ref.arabic;
  }

  function mainFontName(id, role) {
    var ref = id.tokens.font[role];
    return id.project.language === 'en' ? ref.latin || ref.arabic : ref.arabic || ref.latin;
  }

  function shown(a, b) {
    var ct = c();
    return a + ' on ' + b + ': ' + ct.display(ct.ratio(a, b)) + ':1';
  }

  function pct(x) {
    return Math.round(x * 10000) / 100 + '%';
  }

  function belowMark(a, b, min) {
    var r = c().ratio(a, b);
    if (r >= min) return '';
    if (min === NON_TEXT_MIN || r < 3) return ' (below ' + (min === NON_TEXT_MIN ? NON_TEXT_MIN : 3) + ':1: do not use)';
    return ' (below the ' + min + ':1 target: large text only)';
  }

  function list(items) {
    return items
      .map(function (x) {
        return '`' + x + '`';
      })
      .join(', ');
  }

  // The words on the chosen button as a type style (its code's size, weight and line height); null without one.
  function buttonLabel(id, looks) {
    var b = looks && looks.button;
    if (!b) return null;
    var at = sizeNames(id.tokens.typeScale).indexOf(b.size || 'base');
    return { name: 'button-label', role: 'body', size: at === -1 ? id.tokens.typeScale.base : id.tokens.typeScale.steps[at], weight: b.weight, lineHeight: b.lineHeight || mainLineHeight(id) };
  }

  /* The sizes the chosen parts are drawn with (2026-12-22): what their own code says, at this identity's spacing.
   * extensions.sizes holds the templates' plain numbers (a 24px button beside spacing whose `space-6` is 32px), and
   * DESIGN.md told builders one while the code drew the other in 71 of the 85 ready identities. An identity without the
   * parts' code keeps the plain numbers; null for one made before the sizes. */
  function cssSpace(id, v) {
    if (v === '0') return 0;
    var m = /^(\d*\.?\d+)px$/.exec(v || '');
    if (m) return +m[1];
    m = /^var\(--space-(\d+)\)$/.exec(v || '');
    return m ? id.tokens.spacing.scale[+m[1]] : undefined;
  }
  function partSizes(id) {
    var z = id.extensions.sizes;
    if (!z) return null;
    z = JSON.parse(JSON.stringify(z));
    var parts = chosenParts(id.extensions);
    var take = function (to, key, v) {
      var px = cssSpace(id, v);
      if (px !== undefined) to[key] = px;
    };
    if (parts && parts.button) {
      var btn = cssRule(parts.button.css, '.hw-btn');
      take(z.button, 'paddingBlock', btn['padding-block'] || btn.padding);
      take(z.button, 'paddingInline', btn['padding-inline'] || btn.padding);
    }
    if (parts && parts.card) {
      var pad = cssRule(parts.card.css, '.hw-card').padding;
      // A card with a colored head has its padding on the head and on the body, not on itself.
      take(z.card, 'padding', pad === '0' ? cssRule(parts.card.css, '.hw-card-body').padding || pad : pad);
    }
    return z;
  }

  /* The line height of every heading, in Arabic and in Latin (2026-12-22): the tokens gave the headings the body's (1.7),
   * the ready layouts and the preview draw them at 1.2 to 1.4. One number, which the layouts' code takes too
   * (patterns.js). An identity made before the parts' code has only the body's: null. */
  var HEADING_LINE_HEIGHT = 1.3;
  function headingLineHeight(id) {
    return chosenParts(id.extensions) ? HEADING_LINE_HEIGHT : null;
  }

  // Elevation & Depth: the shadow each chosen part has.
  function shadowWords(looks) {
    return [['card', looks.card], ['main button', looks.button], ['form field', looks.input]]
      .filter(function (p) {
        return p[1];
      })
      .map(function (p) {
        var sh = p[1].shadow;
        return p[0] + ': ' + (sh === null ? 'none' : typeof sh === 'string' ? sh : 'a hard one');
      })
      .join('; ');
  }

  // Shapes: which corner radius goes to what, the chosen parts at theirs.
  function shapeWords(looks, radius) {
    var to = { none: [], sm: ['small controls', 'tags'], md: [], lg: ['dialogs'], full: ['pills', 'avatars'] };
    [['buttons', looks.button], ['form fields', looks.input], ['cards', looks.card]].forEach(function (p) {
      var r = p[1] ? p[1].radius : { buttons: 'md', 'form fields': 'md', cards: 'lg' }[p[0]];
      if (r) to[r].push(p[0] + (p[1] && p[1].topOnly ? ' (the top corners only)' : ''));
    });
    if (!to.md.length) to.md.push('menus and other medium blocks');
    return (
      'Corner radius: ' +
      (to.none.length ? 'none for ' + andList(to.none) + ' (square corners), ' : '') +
      SIZES.map(function (r) {
        return r + ' ' + radius[r] + 'px (' + to[r].join(', ') + ')';
      }).join(', ') +
      ', full for ' + andList(to.full) +
      '. The chosen parts keep their own corners wherever they sit; any other element is never rounder than the container around it.'
    );
  }

  /* "On a colored card" (Components): what a control, a button, an alert and a toast take on the chosen card when it, or
   * its head, is filled with a color. Every color named here is measured, not guessed: see onCard. */
  function onCardLines(id, looks, k) {
    var ct = c();
    var fill = '`' + k.fill + '`';
    var on = '`' + k.on + '`';
    var isCard = k.part === 'card';
    var place = isCard ? 'the card' : "the card's head";
    var sel = isCard ? '.hw-card' : '.hw-card-head';
    var out = ['### On a colored card', ''];
    out.push(
      (isCard ? 'The chosen card is filled with ' : 'The head of the chosen card is filled with ') + fill +
        '. `focus-ring` and `control-border` are picked for `background` and `surface`, not for it. Measured against ' + fill + ' (the edge of a control and the focus ring need ' + NON_TEXT_MIN + ':1, text ' + textMin(id) + ':1):',
      '',
      '| Color | Light | Dark |',
      '|---|---|---|'
    );
    var seen = [k.fill];
    [k.on, 'primary', 'focus-ring', 'control-border', 'accent-text', 'on-surface', 'muted-text'].forEach(function (role) {
      if (seen.indexOf(role) !== -1) return;
      seen.push(role);
      var r = k.against(role);
      out.push('| `' + role + '`' + (role === k.on ? ' (use this one)' : '') + ' | ' + ct.display(r.light) + ':1 | ' + ct.display(r.dark) + ':1 |');
    });
    out.push('');
    if (k.weak) out.push('**Warning:** no color of this identity reaches ' + NON_TEXT_MIN + ':1 on ' + fill + ' in both modes. Adjust the colors before building.', '');
    out.push('So on ' + place + ':', '');
    var css = [];
    var rule = function (s, body) {
      css.push(s + '{' + body + '}');
    };
    var v = function (role) {
      return 'var(--color-' + role + ')';
    };
    var ring = 'box-shadow:0 0 0 2px ' + v(k.on);

    out.push('- **Switch, check box and radio:** drawn as their code draws them, on and off, inside a 2px ring in ' + on + '; the words beside them in ' + on + '.');
    out.push('- **Keyboard focus:** the 2px outline in ' + on + ' instead of `focus-ring`; 4px away from a switch, check box or radio (outside its ring), 2px from anything else. Inside an alert, `focus-ring` as usual.');
    // Not inside an alert: it has a fill of its own, which `focus-ring` is right for.
    rule(sel + ' :is(a,button,input,select,textarea):not(.hw-alert *):focus-visible', 'outline:2px solid ' + v(k.on) + ';outline-offset:2px');
    rule(sel + ' :is(.hw-check,.hw-radio,.hw-switch,.hw-field>span)', 'color:' + v(k.on));
    rule(sel + ' :is(.hw-check,.hw-radio,.hw-switch)>input', ring);
    rule(sel + ' :is(.hw-check,.hw-radio,.hw-switch)>input:focus-visible', 'outline-offset:4px');

    var bare = looks.input && looks.input.fill === 'transparent';
    out.push(
      '- **Form field:** its line, its label and the words under it in ' + on + (bare ? ', and since it has no fill, the typed text and the placeholder too' : '; its fill and the text inside it stay as they are') +
        '. An error is said by an icon and words, not by the color of the line.'
    );
    rule(sel + ' :is(.hw-input,.hw-select)', (bare ? 'color:' + v(k.on) + ';' : '') + 'border-color:' + v(k.on));
    if (bare) {
      rule(sel + ' .hw-input::placeholder', 'color:' + v(k.on));
      rule(sel + ' .hw-select option', 'color:' + v('on-surface') + ';background:' + v('surface'));
    }

    var button = function (look, what) {
      if (!look) return;
      var how = k.stands(look.fill);
      out.push(
        '- **' + what + ':** ' +
          (how === 'none'
            ? 'it has no fill, so its text' + (look.border ? ' and its line' : '') + ' in ' + on
            : how === 'same'
              ? 'its fill is the color of ' + place + ', so the two colors swap: ' + on + ' fill, ' + fill + ' text'
              : how === 'weak'
                ? 'as it is, inside a 2px ring in ' + on + ' (its fill alone is under ' + NON_TEXT_MIN + ':1 here)'
                : 'as it is; its own fill stands out here') +
          '.'
      );
      return how;
    };
    var how = button(looks.button, 'Main button');
    button(looks.secondary, 'Secondary button');
    if (how === 'none') {
      rule(sel + ' .hw-btn', 'color:' + v(k.on) + ';border-color:' + v(k.on) + ';background:transparent');
      rule(sel + ' .hw-btn:hover', 'color:' + v(k.fill) + ';background:' + v(k.on));
    } else if (how === 'same') rule(sel + ' .hw-btn', 'color:' + v(k.fill) + ';border-color:' + v(k.on) + ';background:' + v(k.on));
    else if (how === 'weak') rule(sel + ' .hw-btn', ring);

    out.push(
      '- **Links, icons, captions, dividers:** ' + on + ', not `accent-text`, `muted-text` or `border`. A status is an icon in ' + on + ' next to its words.' +
        (k.fill === 'secondary' ? ' A badge swaps its colors: ' + on + ' fill, ' + fill + ' text.' : '')
    );

    if (looks.alert && isCard) {
      var none = looks.alert.fill === 'transparent';
      var ringed = k.stands(none ? 'surface' : looks.alert.fill) !== 'clear';
      out.push(
        '- **Alert:** ' + (none ? 'it has no fill of its own, so give it a `surface` fill with `space-3` of padding, and its text and icon keep their colors' : 'it keeps its own fill, text and icon colors') +
          (ringed ? ', inside a 2px ring in ' + on : '') + '.'
      );
      if (none) rule(sel + ' .hw-alert', 'background:' + v('surface') + ';padding:var(--space-3)');
      if (ringed) rule(sel + ' .hw-alert', 'outline:2px solid ' + v(k.on));
    }
    if (looks.toast) {
      var stands = k.stands(looks.toast.fill);
      if (stands === 'clear') out.push('- **Toast:** as it is; its own fill stands out over ' + place + '.');
      else {
        out.push(
          '- **Toast:** ' + (stands === 'same' ? 'it has the same fill as ' + place + ', so over it the toast would vanish' : 'its fill is under ' + NON_TEXT_MIN + ':1 over ' + place) +
            ': always draw a 2px line in ' + on + ' around it, since one toast floats over the page and over ' + place + ' alike.'
        );
        rule('.hw-toast', 'outline:2px solid ' + v(k.on));
      }
    }
    if (NATIVE[id.project.type]) out.push('', 'In the app theme files this color is `' + camelRole(k.on) + '`.', '');
    else out.push('', 'The same as CSS, after the code of the parts:', '', '```css', css.join('\n'), '```', '');
    return out;
  }

  function fullDesignMd(identity) {
    var schema = checkIdentity(identity);
    var id = canonical(schema, schema, identity);
    var t = id.tokens;
    var ext = id.extensions;
    var ui = { light: uiColors(t.color.light), dark: uiColors(t.color.dark) };
    var names = sizeNames(t.typeScale);
    var lh = mainLineHeight(id);
    var hasBelow = names.indexOf('sm') !== -1;
    var TEXT_MIN = textMin(id);
    var looks = partLooks(id); // null for an identity made before the chosen parts: its lines stay as they were
    var uses = looks && roleUses(looks, 'page background');
    var colored = looks && onCard(id, looks);
    var onSite = !!looks && hasOwn(SITE_TYPES, id.project.type); // a website or a landing page: its bands and footer may be primary

    /* ----- front matter ----- */
    var y = ['---', 'version: alpha', 'name: ' + q(id.name)];
    y.push('description: ' + q('Design identity for a ' + TYPE_LABEL[id.project.type] + ' (' + LANGUAGE_LABEL[id.project.language] + ', ' + id.project.direction + '), generated by Hawiya.'));
    y.push('colors:');
    [['light', ''], ['dark', 'dark-']].forEach(function (m) {
      ROLES.forEach(function (role) {
        y.push('  ' + m[1] + kebab(role) + ': ' + q(t.color[m[0]][role]));
      });
      y.push('  ' + m[1] + 'focus-ring: ' + q(ui[m[0]].focusRing));
      y.push('  ' + m[1] + 'control-border: ' + q(ui[m[0]].controlBorder));
    });
    y.push('typography:');
    function typo(name, role, px, weight, extra, height) {
      y.push('  ' + name + ':');
      y.push('    fontFamily: ' + q(role === 'numerals' ? numeralsFontName(id) : mainFontName(id, role)));
      y.push('    fontSize: ' + q(px + 'px'));
      y.push('    fontWeight: ' + weight);
      y.push('    lineHeight: ' + q(String(height || lh))); // quoted: the pinned tool drops a bare number when reading it back
      if (extra) y.push('    fontFeature: ' + q(extra));
    }
    for (var i = t.typeScale.steps.length - 1; i >= 0; i--) {
      var nm = names[i];
      var px = t.typeScale.steps[i];
      if (nm === 'base') {
        typo('body-md', 'body', px, 400);
        typo('label-md', 'body', px, 600);
        typo('numeric-md', 'numerals', px, 400, '"tnum" 1');
      } else if (nm === 'sm' || /xs$/.test(nm)) {
        typo('body-' + nm, 'body', px, 400);
      } else {
        typo('headline-' + nm, 'heading', px, 700, null, headingLineHeight(id));
      }
    }
    // The words on the chosen button: its own size, weight and line height.
    var label = buttonLabel(id, looks);
    if (label) typo(label.name, label.role, label.size, label.weight, null, label.lineHeight);
    y.push('rounded:');
    RADII.forEach(function (r) {
      y.push('  ' + r + ': ' + q(t.radius[r] + 'px'));
    });
    y.push('spacing:');
    y.push('  unit: ' + q(t.spacing.unit + 'px'));
    t.spacing.scale.forEach(function (sp, k) {
      y.push('  space-' + k + ': ' + q(sp + 'px'));
    });
    y.push('components:');
    if (looks) y.push('  # The buttons, card and form field below are the chosen styles, read from their code ("The chosen parts in code").', '  # This format has no border or shadow: take those from the code too.');
    function comp(name, props) {
      y.push('  ' + name + ':');
      props.forEach(function (pp) {
        y.push(pp[0] === '#' ? '    # ' + pp[1] : '    ' + pp[0] + ': ' + q(pp[1]));
      });
    }
    // A chosen part's own values; `old` when the identity carries no code for it.
    function chosen(name, look, typography, col, old) {
      if (!look) return comp(name, old);
      var props = [];
      if (look.fill === 'transparent') props.push(['#', 'no fill of its own']);
      else if (look.fill) props.push(['backgroundColor', col(look.fill)]);
      if (look.text) props.push(['textColor', col(look.text)]);
      if (typography) props.push(['typography', '{typography.' + typography + '}']);
      if (look.radius) props.push(['rounded', look.radius === 'none' ? '0px' : '{rounded.' + look.radius + '}']);
      if (look.topOnly) props.push(['#', 'rounded at the top corners only']);
      comp(name, props);
    }
    var smallText = hasBelow ? '{typography.body-sm}' : '{typography.body-md}';
    [['', ''], ['-dark', 'dark-']].forEach(function (m) {
      var col = function (n) {
        return '{colors.' + m[1] + n + '}';
      };
      comp('page' + m[0], [['backgroundColor', col('background')], ['textColor', col('on-surface')], ['typography', '{typography.body-md}']]);
      chosen('button-primary' + m[0], looks && looks.button, label ? label.name : 'body-md', col, [['backgroundColor', col('primary')], ['textColor', col('on-primary')], ['typography', '{typography.label-md}'], ['rounded', '{rounded.md}']]);
      chosen('button-secondary' + m[0], looks && looks.secondary, label ? label.name : 'body-md', col, [['backgroundColor', col('surface')], ['textColor', col('accent-text')], ['typography', '{typography.label-md}'], ['rounded', '{rounded.md}']]);
      comp('badge-secondary' + m[0], [['backgroundColor', col('secondary')], ['textColor', col('on-secondary')], ['typography', '{typography.label-md}'], ['rounded', '{rounded.full}']]);
      chosen('card' + m[0], looks && looks.card, null, col, [['backgroundColor', col('surface')], ['textColor', col('on-surface')], ['rounded', '{rounded.lg}']]);
      if (looks && looks.head) comp('card-head' + m[0], [['backgroundColor', col(looks.head.fill)]].concat(looks.head.text ? [['textColor', col(looks.head.text)]] : []));
      comp('caption' + m[0], [['backgroundColor', col('surface')], ['textColor', col('muted-text')], ['typography', smallText]]);
      comp('link' + m[0], [['backgroundColor', col('background')], ['textColor', col('accent-text')], ['typography', '{typography.body-md}']]);
      chosen('input-field' + m[0], looks && looks.input, 'body-md', col, [['backgroundColor', col('surface')], ['textColor', col('on-surface')], ['typography', '{typography.body-md}'], ['rounded', '{rounded.md}']]);
      if (looks) {
        var ticked = looks.checked && looks.checked.fill && looks.checked.text ? looks.checked : { fill: 'primary', text: 'on-primary' };
        comp('control-checked' + m[0], [['backgroundColor', col(ticked.fill)], ['textColor', col(ticked.text)]]);
      }
      comp('control-outline' + m[0], [['backgroundColor', col('control-border')], ['width', '1px']]);
      comp('focus-ring' + m[0], [['backgroundColor', col('focus-ring')], ['width', '2px']]);
      comp('divider' + m[0], [['backgroundColor', col('border')], ['height', '1px']]);
      ['success', 'warning', 'danger', 'info'].forEach(function (st) {
        comp('status-' + st + m[0], [['backgroundColor', col(st)], ['size', '8px']]);
      });
    });
    y.push('---');

    /* ----- prose ----- */
    var title = proseName(id.name).replace(/[~&$@]/g, ' ').replace(/:\/\//g, ' ').replace(/\bwww\./gi, 'www ').replace(/\s+/g, ' ').trim() || 'Hawiya identity';
    var b = ['# ' + title, ''];

    b.push('## Overview', '');
    b.push(
      'A design identity for a ' + TYPE_LABEL[id.project.type] + ' in ' + LANGUAGE_LABEL[id.project.language] + ', written ' +
        DIRECTION_LABEL[id.project.direction] + '. The tokens above are normative; `tokens.css`, `theme.css` (Tailwind v4) and `tokens.json` next to this file carry the same values for code. Where this file is silent, stay plain and consistent rather than decorative.'
    );
    b.push('');
    // Catalog plan, phase 4: the export of a mobile or desktop app carries the four app theme files (native.js).
    if (NATIVE[id.project.type])
      b.push(
        '- Built as a ' + TYPE_LABEL[id.project.type] + ': the values here are written for the web (CSS, px). `hawiya_theme.dart` (Flutter), `HawiyaTheme.swift` (SwiftUI), `HawiyaTheme.kt` (Jetpack Compose) and `hawiya-theme.ts` (React Native) next to this file carry the same values ready for the app\'s code (1px = 1pt or 1dp): put the one of the app\'s framework in the app as it is and take every color, size and style from it. With another framework, carry the same values into the app\'s own styling.'
      );
    b.push('- ' + (NATIVE[id.project.type] ? '' : 'Platform: web. ') + 'Contrast target: WCAG ' + id.project.contrast + ' (' + (id.project.contrast === 'AAA' ? '7:1' : '4.5:1') + ' for body text).');
    b.push('- Button style: `' + ext.components.button + '`. Card style: `' + ext.components.card + '`.');
    // Form fields and alerts (add-ons batch 1): only for an identity that names them (older ones keep their bytes).
    if (ext.components.input || ext.components.alert)
      b.push(
        '-' +
          (ext.components.input ? ' Form field style: `' + ext.components.input + '`.' : '') +
          (ext.components.alert ? ' Alert and toast style: `' + ext.components.alert + '`.' : '')
      );
    if (id.autoFilled.length) b.push('- Filled in automatically (refine freely, keep the tokens): ' + list(id.autoFilled) + '.');
    if (id.leaveToAI.length) b.push('- Left to your judgment, within these tokens: ' + list(id.leaveToAI) + '.');
    b.push('');

    if (ext.layout) {
      b.push('## Interface layout', '');
      var guidanceLanguages = id.project.language === 'ar+en' ? ['ar', 'en'] : [id.project.language];
      guidanceLanguages.forEach(function (lang) {
        var guidance = ext.layout.name[lang] + ' \u2014 ' + ext.layout.description[lang];
        b.push('- ' + guidance.replace(/[\\`*_[\]]/g, '\\$&'));
      });
      b.push('');
    }

    b.push('## Colors', '');
    b.push('Two modes share the same roles. In the tokens above the light value has the plain name (`primary`) and the dark value a `dark-` prefix (`dark-primary`). In code both live under one variable (`--color-primary` in tokens.css, `bg-primary` in Tailwind) that switches with the mode.');
    b.push('');
    // Light and dark (catalog plan, phase 1; B-032, B-072): only when the identity's mode is not the default one.
    if (ext.modes) {
      b.push(MODE_TEXT[ext.modes.default + '-' + ext.modes.switch]);
      b.push('');
    }
    b.push('| Role | Light | Dark | Use |', '|---|---|---|---|');
    ROLES.forEach(function (role) {
      b.push('| `' + kebab(role) + '` | ' + t.color.light[role] + ' | ' + t.color.dark[role] + ' | ' + (uses && uses[role] ? sentence(uses[role]) : ROLE_USE[role]) + ' |');
    });
    b.push('| `focus-ring` | ' + ui.light.focusRing + ' | ' + ui.dark.focusRing + ' | Keyboard focus outline. |');
    b.push('| `control-border` | ' + ui.light.controlBorder + ' | ' + ui.dark.controlBorder + ' | ' + (uses ? sentence(uses.controlBorder) : 'Boundaries of inputs and secondary buttons.') + ' |');
    b.push('');
    b.push('Measured contrast (WCAG 2). The ' + id.project.contrast + ' target is ' + TEXT_MIN + ':1 for body text' + (TEXT_MIN === 7 ? ' and 4.5:1 for large text (24px, or 18.66px bold)' : ' and 3:1 for large text') + '; focus rings and control borders need ' + NON_TEXT_MIN + ':1. A pair below the body-text target is marked and may carry large text only:');
    b.push('');
    ['light', 'dark'].forEach(function (mode) {
      var s = t.color[mode];
      var pairs = [
        ['Text on primary', s.onPrimary, s.primary, TEXT_MIN],
        ['Text on secondary', s.onSecondary, s.secondary, TEXT_MIN],
        ['Body text on background', s.onSurface, s.background, TEXT_MIN],
        ['Body text on surface', s.onSurface, s.surface, TEXT_MIN],
        ['Muted text on surface', s.mutedText, s.surface, TEXT_MIN],
        ['Accent text on background', s.accentText, s.background, TEXT_MIN],
        ['Focus ring on background', ui[mode].focusRing, s.background, NON_TEXT_MIN],
        ['Control border on background', ui[mode].controlBorder, s.background, NON_TEXT_MIN]
      ];
      b.push('- **' + (mode === 'light' ? 'Light' : 'Dark') + ':** ' + pairs.map(function (pr) {
        return pr[0] + ' `' + shown(pr[1], pr[2]) + '`' + belowMark(pr[1], pr[2], pr[3]);
      }).join('; ') + '.');
    });
    b.push('');
    b.push('Status colors (success, warning, danger, info) are for icons, borders and fills. Use one as text only where it reaches ' + TEXT_MIN + ':1 against both background and surface (shown: against the background):');
    b.push('');
    ['light', 'dark'].forEach(function (mode) {
      var s = t.color[mode];
      var ct = c();
      b.push('- **' + (mode === 'light' ? 'Light' : 'Dark') + ':** ' + ['success', 'warning', 'danger', 'info'].map(function (st) {
        var ok = Math.min(ct.ratio(s[st], s.background), ct.ratio(s[st], s.surface)) >= TEXT_MIN;
        return st + ' `' + shown(s[st], s.background) + '` (' + (ok ? 'text allowed' : 'not for text') + ')';
      }).join('; ') + '.');
    });
    b.push('');
    b.push('Focus ring: `--color-focus-ring` (Tailwind `outline-focus-ring`), the primary color when it reaches ' + NON_TEXT_MIN + ':1 against background and surface, otherwise a role with more contrast (accent text, then body text). Control boundaries: `--color-control-border` (Tailwind `border-control-border`), never the lighter decorative `border`' + (looks && looks.input && looks.input.border && looks.input.border.color === 'border' ? ' (one exception: the chosen form field, whose own code draws its line with `border`)' : '') + '. Both switch with the mode like every other color.' + (colored ? ' On the chosen card they are too weak: "On a colored card", under Components, says what to use there.' : ''));
    var weakUi = [];
    ['light', 'dark'].forEach(function (mode) {
      var s = t.color[mode];
      ['focusRing', 'controlBorder'].forEach(function (k) {
        if (Math.min(c().ratio(ui[mode][k], s.background), c().ratio(ui[mode][k], s.surface)) < NON_TEXT_MIN) weakUi.push(mode + ' ' + (k === 'focusRing' ? 'focus ring' : 'control border'));
      });
    });
    if (weakUi.length) b.push('', '**Warning:** no color of this identity reaches ' + NON_TEXT_MIN + ':1 for: ' + weakUi.join(', ') + '. Adjust the colors before building.');
    var weakText = [];
    ['light', 'dark'].forEach(function (mode) {
      var s = t.color[mode];
      [['text on primary', s.onPrimary, s.primary], ['text on secondary', s.onSecondary, s.secondary], ['body text on background', s.onSurface, s.background],
        ['body text on surface', s.onSurface, s.surface], ['muted text on surface', s.mutedText, s.surface], ['accent text on background', s.accentText, s.background]].forEach(function (pr) {
        if (c().ratio(pr[1], pr[2]) < TEXT_MIN) weakText.push(mode + ' ' + pr[0]);
      });
    });
    if (weakText.length) {
      b.push('', '**Warning:** this identity does not meet the ' + id.project.contrast + ' target (' + TEXT_MIN + ':1) for: ' + weakText.join(', ') + '. The components above still use these pairs at normal text size, so the result meets ' + (TEXT_MIN === 7 ? 'AA, not AAA' : 'neither target') + '. Adjust the colors (or choose AA) before building.');
    }
    b.push('');
    b.push('Eleven-step ramps for tints and shades, the same in both modes (50 lightest, 950 darkest; `--color-primary-50` ... `--color-primary-950` in tokens.css):');
    b.push('');
    RAMPS.forEach(function (r) {
      b.push('- **' + r + ':** ' + t.color.ramps[r].join(', ') + '.');
    });
    b.push('');

    b.push('## Typography', '');
    FONT_ROLES.forEach(function (role) {
      var ref = t.font[role];
      var parts = [];
      if (ref.arabic) parts.push('Arabic **' + ref.arabic + '**');
      if (ref.latin) parts.push('Latin **' + ref.latin + '**');
      var line = '- **' + role.charAt(0).toUpperCase() + role.slice(1) + ':** ' + parts.join(', ') + ', then `' + ref.fallback.join(', ') + '`.';
      if (ref.arabic && ref.latin && hasOwn(ref, 'latinSizeAdjust')) {
        line += ' Latin size adjustment: **' + ref.latinSizeAdjust + '** (the Latin family drawn at ' + pct(ref.latinSizeAdjust) + ' so it looks the same size as the Arabic one).';
      }
      b.push(line);
    });
    b.push('');
    var adjusted = FONT_ROLES.filter(function (role) {
      var ref = t.font[role];
      return ref.arabic && ref.latin && hasOwn(ref, 'latinSizeAdjust');
    });
    // Task 6.2 (R-103): with the rules in tokens.css and theme.css, the agent has nothing to write but must not
    // double the adjustment.
    var ready = [];
    FONT_ROLES.forEach(function (role) {
      var ref = t.font[role];
      var name = adjustedFamily(ref);
      if (name && !ready.some(function (r) { return r.name === name; })) ready.push({ name: name, ref: ref });
    });
    if (ready.length) {
      b.push('');
      b.push(
        'The Latin size adjustment is already applied in tokens.css and theme.css: their `@font-face` rules declare ' +
          ready
            .map(function (r) {
              return '**' + r.ref.latin + '** again as `"' + r.name + '"` with `size-adjust: ' + pct(r.ref.latinSizeAdjust) + ';`';
            })
            .join(', and ') +
          ', loading the same font files from Google Fonts, and the font stacks start with that name. Use the stacks as they are: do not add `size-adjust` yourself and do not change font sizes for Latin text. Without tokens.css or theme.css, copy those `@font-face` rules into your CSS.'
      );
    }
    // The old instruction: every adjusted role when no rule is written (as before 6.2), otherwise only a role whose
    // family the record lacks (a hand-edited identity.json), so no role's value is ever left without a word.
    // A value of 1 (100%) changes nothing, so it asks for nothing (B-112).
    var manual = adjusted.filter(function (role) {
      var ref = t.font[role];
      return (!ready.length || !adjustedFamily(ref)) && pct(ref.latinSizeAdjust) !== '100%';
    });
    if (manual.length) {
      b.push('');
      b.push('Apply a Latin size adjustment to the font itself, not to elements: add the `size-adjust` descriptor to the `@font-face` rules of the Latin family (for example `size-adjust: ' + pct(t.font[manual[0]].latinSizeAdjust) + ';` when self-hosting the font or copying the Google Fonts `@font-face` rules). It scales only that family\'s letters wherever they appear, so it needs no extra markup and never compounds. If two roles use the same Latin family with different values, give each its own `@font-face` family name.');
    }
    b.push('');
    // Task 6.8 (CHG-5), task 7.2 (CHG-6, R-106): which file loads what, and the exact links, so no agent leaves a
    // family unloaded.
    var unrecorded = unrecordedFamilies(t);
    var bold = function (list) {
      return list
        .map(function (f) {
          return '**' + f + '**';
        })
        .join(' and ');
    };
    var loaded = fontFamilies(t);
    if (!loaded.length)
      // Device fonts only (task 8.1, R-109): nothing to load.
      b.push('Every font of the identity is one the device already has (a system font or a generic family): there is no font file to load and no link to add.');
    else if (unrecorded.length === loaded.length)
      // No family has recorded rules (a hand-edited identity): only the @import lines of tokens.css, as in CHG-5.
      b.push(
        'Fonts load from Google Fonts. tokens.css loads them with `@import` lines, which a browser ignores unless tokens.css comes before any other CSS, and theme.css does not load them, so add these links to the `<head>` of every page:'
      );
    else
      b.push(
        'Fonts load from the Google Fonts files. tokens.css and theme.css load every font of the identity themselves with `@font-face` rules, so linking or importing either one is enough, wherever it comes among your stylesheets; add no Google Fonts links or `@import` lines for them.' +
          (unrecorded.length
            ? ' Except ' +
              bold(unrecorded) +
              ': tokens.css loads ' + (unrecorded.length > 1 ? 'them' : 'it') + ' with `@import`, which a browser ignores unless tokens.css comes before any other CSS, and theme.css does not load ' + (unrecorded.length > 1 ? 'them' : 'it') + ', so add ' + (unrecorded.length > 1 ? 'their' : 'its') + ' links below to every page.'
            : '') +
          ' Only for the font stacks without either file, add these links to the `<head>` of every page:'
      );
    b.push('');
    if (loaded.length) {
      b.push('```html');
      fontLinks(t).forEach(function (l) {
        b.push(l);
      });
      b.push('```');
      b.push('');
    }
    b.push('Font stacks for code: `--font-heading`, `--font-body` and `--font-numerals` in tokens.css (Latin family first, so Latin text uses it and Arabic letters fall through to the Arabic family).');
    b.push('');
    b.push('Line height: ' + t.font.lineHeight.ar + ' for Arabic text and ' + t.font.lineHeight.en + ' for Latin text (`--line-height-ar`, `--line-height-en`). Arabic needs the extra height for its marks and descenders.' +
      (headingLineHeight(id)
        ? ' **Every heading** (`h1` to `h6`, the `headline-*` styles, the title of a card or a dialog) takes **' + headingLineHeight(id) + '** in both languages (`--line-height-heading`; in Tailwind add `leading-heading`, since a text size there carries the line height of the text).'
        : ''));
    b.push('');
    b.push('Type scale (base ' + t.typeScale.base + 'px, ratio ' + t.typeScale.ratio + '): ' + t.typeScale.steps.map(function (sp, k) {
      return names[k] + ' ' + sp + 'px';
    }).join(', ') + '. Headings use weight 700, labels 600, body 400. Use only these sizes.');
    b.push('');

    b.push('## Layout', '');
    b.push('Spacing comes from a ' + t.spacing.unit + 'px unit. Allowed steps, with the tokens.css variable and the Tailwind multiplier: ' + t.spacing.scale.map(function (sp, k) {
      var mult = sp / t.spacing.unit;
      return sp + 'px (`--space-' + k + '`' + (Math.floor(mult) === mult ? ', `p-' + mult + '`' : '') + ')';
    }).join(', ') + '. Use no other gaps: in Tailwind the number is a multiple of the unit, not the step index.');
    b.push('');
    b.push('Lay out with logical properties only (`margin-inline-start`, `padding-inline-end`, `inset-inline-start`, `text-align: start`), so the same CSS works in both directions. Group related content in cards; keep the reading column comfortable (about 60-75 characters of Latin text).');
    b.push('');

    b.push('## Elevation & Depth', '');
    b.push('Shadows per mode (CSS `box-shadow` values; `--shadow-sm|md|lg` in tokens.css). ' + shadowModes(modeOf(id)));
    b.push('');
    ['light', 'dark'].forEach(function (mode) {
      b.push('- **' + (mode === 'light' ? 'Light' : 'Dark') + ':** ' + SIZES.map(function (sz) {
        var layers = t.shadow[mode][sz];
        return sz + ' ' + (layers.length ? '`' + cssShadow(layers) + '`' : 'no shadow');
      }).join('; ') + '.');
    });
    b.push('');
    b.push((looks ? 'The chosen parts carry the shadow of their own code (' + shadowWords(looks) + '); use md for menus, lg for dialogs' : 'Use sm for controls, md for cards and menus, lg for dialogs') + '. Where a mode has no shadow, separate layers with surface color and borders instead.');
    if (sideShadow(t))
      b.push('These shadows fall to one side; on right-to-left pages they mirror to the other side. tokens.css and theme.css do it already: each side offset is multiplied by `--shadow-x`, which is -1 under `<html dir="rtl">`. Writing a shadow by hand, mirror its first value the same way.');
    b.push('');

    b.push('## Shapes', '');
    if (looks) b.push(shapeWords(looks, t.radius));
    else b.push('Corner radius: sm ' + t.radius.sm + 'px (small controls, tags), md ' + t.radius.md + 'px (buttons, inputs), lg ' + t.radius.lg + 'px (cards, dialogs), full for pills and avatars. An element is never rounder than the container around it.');
    b.push('');

    b.push('## Components', '');
    b.push('Every component has a `-dark` twin in the tokens above with the dark colors.');
    b.push('');
    // The chosen styles (phase 5): their code is below, so the lines name them instead of a generic look.
    var parts = chosenParts(ext);
    var named = function (k) {
      return '`' + ext.components[k] + '` (' + proseName(parts[k].name.en) + ')';
    };
    var CODE = '"The chosen parts in code" below';
    if (parts && parts.button) {
      b.push('- **Primary button:** the chosen style ' + named('button') + ', drawn with its code in ' + CODE + ', as it is: its fill, border, corners, padding and states. That is: ' + mdWords(looks.button) + '. One per screen.');
      b.push('- **Secondary button:** the same code as the primary, so the same look: a fill only if the primary has one, a border only where it has one, its corners, padding and underline. Only the colors step down: accent-text text, a surface fill where the primary is filled, control-border where it has a border. That is: ' + mdWords(looks.secondary) + '. No other button look (no filled or ghost variant of your own).');
    } else {
      b.push('- **Primary button:** primary fill, on-primary text, label-md, rounded md. One per screen.');
      b.push('- **Secondary button:** surface fill, accent-text text, 1px control-border outline, rounded md.');
    }
    if (parts && parts.card) b.push('- **Card:** the chosen style ' + named('card') + ', drawn with its code in ' + CODE + ': ' + mdWords(looks.card) + (looks.head ? '; its head (the title): ' + mdWords({ fill: looks.head.fill, text: looks.head.text, edges: [], shadow: undefined }) : '') + '.' + (colored ? ' What sits on it follows "On a colored card" below.' : ''));
    else b.push('- **Card:** surface fill, on-surface text, rounded lg, 1px border or the md shadow.');
    if (parts && parts.input) b.push('- **Input field:** the chosen style ' + named('input') + ', drawn with its code in ' + CODE + ' (the text field, the list, the check box, the radio and the switch): ' + mdWords(looks.input) + '; muted-text for helper text and placeholders.');
    else b.push('- **Input field:** surface fill, on-surface text, 1px control-border outline, rounded md; muted-text for helper text and placeholders.');
    if (parts && parts.input && hasOwn(IN_BROWSER, id.project.type))
      b.push('- **Fields under a finger:** on an iPhone Safari zooms the whole page into a field whose text is under 16px, and leaves it zoomed. So on a touch screen no field is smaller, the one exception to the type scale: `@media (pointer: coarse){.hw-input,.hw-select{font-size:max(16px,1em)}}`. A field with a size of its own takes the same: `max(16px, var(--font-size-sm))`.');
    var swap = fieldSwap(looks);
    if (swap)
      b.push(
        '- **A field on its own color:** the field\'s fill is `' + swap.own + '`, so inside ' +
          (swap.card ? 'the card' + (swap.own === 'surface' ? ', a panel or a dialog' : '') : 'a panel or a dialog') + ', which ' + (swap.card && swap.own !== 'surface' ? 'is' : 'are') + ' `' + swap.own + '` too, it would vanish. There, and in any other block filled with `' + swap.own + '`, a text field and a list take a `' + swap.to + '` fill; everything else about them stays.' +
          (NATIVE[id.project.type] ? '' : ' In CSS, with the class of the block: `' + (swap.card ? '.hw-card' : '.panel') + ' :is(.hw-input,.hw-select){background:var(--color-' + swap.to + ')}`.')
      );
    b.push('- **Badge:** secondary fill, on-secondary text, rounded full.' +
      // A builder found the mark in two colors: one in a home page's layout, another in the search results'.
      (id.extensions.blueprint ? ' A discount mark ("20% off") is the one other color: `danger` fill, `surface` text, the same wherever it shows.' : ''));
    b.push('- **Link:** accent-text, underlined.');
    b.push('- **Focus:** every interactive element shows a 2px focus-ring outline with a 2px offset on keyboard focus (`:focus-visible`)' + (colored ? '; on the chosen card in another color ("On a colored card" below)' : '') + (onSite ? '; on a primary background in another color ("On a primary background" below)' : '') + '.');
    b.push('- **Status:** a status color as an icon, border or 8px dot next to the message; the message text stays on-surface.');
    if (parts && parts.alert) b.push('- **Alerts and toasts:** the chosen style ' + named('alert') + ', drawn with its code in ' + CODE + '.');
    // The sizes of the chosen templates (B-036): written so a builder does not guess them.
    var sizes = partSizes(id);
    if (sizes) {
      var plainSizes = ['button', 'card'].every(function (k) {
        return JSON.stringify(sizes[k]) === JSON.stringify(ext.sizes[k]);
      });
      b.push(
        '- **Sizes:** buttons ' + sizes.button.paddingBlock + 'px block and ' + sizes.button.paddingInline + 'px inline padding (`--button-padding-block`, `--button-padding-inline`); cards ' + sizes.card.padding + 'px padding (`--card-padding`). Use these, not a framework default.' +
          // As with easternArabicDigits: say what the other number in the pack is, so nobody weighs one against the other.
          (plainSizes ? '' : ' (They are what the code of the chosen parts draws with this identity\'s spacing. `extensions.sizes` in identity.json only keeps the templates\' numbers from before that spacing; do not take them from there.)')
      );
    }
    b.push('');
    if (parts) {
      b.push('### The chosen parts in code', '');
      b.push(
        'The code the preview drew these parts with, in the variables of `tokens.css`: this is the look the user chose. Use it as it is and keep every rule (the class names may become the project\'s own); ' +
          (NATIVE[id.project.type] ? 'in the app, draw the same fill, border, corners, padding, underline and states with its own views. ' : '') +
          'the words in `{\u2026}` are sample texts.',
        ''
      );
      var PART_TITLE = { button: 'Button', card: 'Card', input: 'Form fields', alert: 'Alerts and toasts' };
      PART_KEYS.forEach(function (k) {
        if (!parts[k]) return;
        b.push('#### ' + PART_TITLE[k] + ': ' + proseName(parts[k].name.en) + ' (`' + ext.components[k] + '`)', '');
        b.push('```html', parts[k].html, '```', '');
        var css = cssLines(parts[k].css);
        if (parts[k].reducedMotion) css += '\n@media (prefers-reduced-motion: reduce) {\n' + cssLines(parts[k].reducedMotion) + '\n}';
        b.push('```css', css, '```', '');
      });
    }
    if (colored) b.push.apply(b, onCardLines(id, looks, colored));
    if (onSite) b.push.apply(b, onFillLines(id, looks));

    b.push("## Do's and Don'ts", '');
    b.push(looks && looks.button && looks.button.fill !== 'primary' ? '- Do use the main button, in its chosen style, for the single main action on each screen.' : '- Do use the primary color for the single main action on each screen.');
    b.push('- Do keep body text at ' + TEXT_MIN + ':1 or more (WCAG ' + id.project.contrast + '), and focus rings and control borders at ' + NON_TEXT_MIN + ':1 or more' + (colored ? ', on the chosen card too' : '') + '.');
    b.push('- Do use only the colors, sizes, radii, shadows and spacing steps defined here; if Tailwind is used, ignore its default palette and scales.');
    b.push('- Do use CSS logical properties (`margin-inline-start`, `padding-inline-end`, `inset-inline-start`), never `left` / `right`.');
    b.push("- Don't add letter-spacing, uppercase or italic to Arabic text.");
    b.push("- Don't add fonts, colors or icon sets that are not listed here.");
    b.push('');

    b.push('## Iconography', '');
    b.push('Use the **' + ext.icons.library + '** icon set only, weight **' + ext.icons.weight + '**, **' + ext.icons.fill + '** style, with **' + ext.icons.container + '** container (' + CONTAINER_TEXT[ext.icons.container] + '). ' + (ext.sizes ? 'Draw icons at **' + ext.sizes.icon.size + 'px** (`--icon-size`)' + (hasOwn(ext.sizes.icon, 'strokeWidth') ? ' with a **' + ext.sizes.icon.strokeWidth + '** stroke width (`--icon-stroke-width`)' : '') + ' and color them with `currentColor`.' : 'Size icons with the text (1em to 1.25em) and color them with `currentColor`.') + ' Mirroring rules are in the Arabic & Direction section.');
    if (looks)
      b.push(
        ext.icons.container === 'none'
          ? 'So an icon beside a title (a service, a feature, a way to get in touch) has no box, no circle and no tint behind it, in the layouts below too.'
          : 'That container goes around an icon that stands beside or above a title (a service, a feature, a way to get in touch, an upload area), in the layouts below too; an icon inside a button, a field or a line of text has none.'
      );
    // A set under CC BY 4.0 must credit its authors in the app that uses it (B-067), in the words of
    // THIRD_PARTY_NOTICES.md.
    if (hasOwn(ICON_CREDIT, ext.icons.library))
      b.push('This icon set is licensed under **CC BY 4.0**, which requires credit: put this line where the app lists its credits or licenses (an About or Licenses screen, a footer link, or a `LICENSES` file shipped with the app): "' + ICON_CREDIT[ext.icons.library] + ' (https://creativecommons.org/licenses/by/4.0/)".');
    b.push('');

    b.push('## Motion', '');
    b.push('Motion personality: **' + MOTION_NAME[ext.motion] + '** (`' + ext.motion + '`). ' + MOTION_TEXT[ext.motion]);
    b.push('');
    if (ext.motionSpec) b.push(motionProse(ext.motionSpec), '');
    var screens = screensSpec(id);
    var moments = momentsOf(id);
    if (ext.motionSpec && ext.motionSpec.spring) b.push.apply(b, motionMoments(ext.motionSpec, id.project, screens, moments.numbers(ext.motionSpec)));
    if (screens) b.push.apply(b, screenLines(screens));
    var gestures = gesturesSpec(id);
    if (gestures) b.push.apply(b, gestureLines(gestures));
    if (id.project.type === 'mobile-app' && ext.motionSpec && ext.motionSpec.spring) b.push.apply(b, hapticsLines(id));
    if (moments) b.push.apply(b, moments.lines(ext, { native: !!NATIVE[id.project.type], site: hasOwn(SITE_TYPES, id.project.type), haptics: hasHaptics(id) }));
    var siteMotion = siteMotionOf(id);
    if (siteMotion) b.push.apply(b, siteMotion.lines(ext, { pages: id.project.type === 'website' }));
    b.push('Always honor `prefers-reduced-motion: reduce`: then nothing moves (instant changes or plain fades under 100ms).');
    b.push('');

    var arNu = ext.numerals === 'arab' ? 'arab' : 'latn';
    var calStr = '-u-ca-' + ext.calendar;
    b.push('## Numbers & Calendar', '');
    if (ext.numerals === 'arab') {
      b.push('Digits: **Eastern Arabic** (' + EASTERN_DIGITS + ') in Arabic text, Western digits (0123456789) in English text. Format numbers with `new Intl.NumberFormat("ar-u-nu-arab")` in Arabic text and `new Intl.NumberFormat("en-u-nu-latn")` in English text.');
    } else {
      b.push('Digits: **Western** (0123456789), also in Arabic text. Format numbers with `new Intl.NumberFormat("ar-u-nu-latn")` in Arabic text and `new Intl.NumberFormat("en-u-nu-latn")` in English text.' +
        // Builders read the font's flag as a request for Eastern digits four times (catalog plan, phases 4, 5 and 7).
        (t.font.numerals.easternArabicDigits === true ? ' (`easternArabicDigits: true` in identity.json only says the numbers font can draw Eastern Arabic digits; it is not this choice.)' : ''));
    }
    var digits = t.font.numerals.easternArabicDigits;
    b.push('');
    var digitsNote = '';
    if (ext.numerals === 'arab') {
      digitsNote = digits === true ? 'It draws Eastern Arabic digits.' : digits === false ? 'It does not draw Eastern Arabic digits; they fall back to the next font in the stack.' : 'Whether it draws Eastern Arabic digits was not tested.';
    }
    b.push('Numbers font: ' + numeralsFontName(id) + ' draws the digits (`--font-numerals`). ' + digitsNote + (digitsNote ? ' ' : '') + 'In tables and figures that must line up, use `font-variant-numeric: tabular-nums` (the numeric-md token).');
    b.push('');
    if (ext.calendar === 'both')
      // Add-ons batch 2: both calendars, the Hijri date first (only an identity that chose it; older ones keep their bytes).
      b.push('Calendar: **Hijri (Umm al-Qura) and Gregorian**. Write the Hijri date first, then ` \u00b7 `, then the Gregorian date (for example `' + localeDate(id, 'ar') + '`). Format the two parts with `new Intl.DateTimeFormat("ar-u-ca-islamic-umalqura-nu-' + arNu + '")` and `new Intl.DateTimeFormat("ar-u-ca-gregory-nu-' + arNu + '")` in Arabic text, and with `"en-u-ca-islamic-umalqura-nu-latn"` and `"en-u-ca-gregory-nu-latn"` in English text.');
    else
      b.push('Calendar: **' + (ext.calendar === 'islamic-umalqura' ? 'Hijri (Umm al-Qura)' : 'Gregorian') + '**. Format dates with `new Intl.DateTimeFormat("ar' + calStr + '-nu-' + arNu + '")` in Arabic text and `new Intl.DateTimeFormat("en' + calStr + '-nu-latn")` in English text.');
    b.push('');

    // Add-ons batch 2: money, phone numbers, the national address and mixed text, only for an identity that chose a
    // locale (it carries currency, phone and address); an identity made before the element keeps its bytes.
    if (ext.currency || ext.phone || ext.address) localeSection(id).forEach(function (l) {
      b.push(l);
    });

    // Add-ons batch 3: the account screens, only for an identity that chose them (it carries extensions.account); an
    // identity made before the element keeps its bytes.
    if (ext.account) accountSection(id).forEach(function (l) {
      b.push(l);
    });

    // Add-ons batch 4: charts, only for an identity that chose chart colors, a chart style or number cards (it carries
    // extensions.chart or components.kpi); an identity made before the elements keeps its bytes.
    if (ext.chart || ext.components.kpi) chartsSection(id).forEach(function (l) {
      b.push(l);
    });

    // Add-ons batch 5: the header and menu, the footer and the site extras, only for an identity that chose them (it
    // carries components.header / .footer or site.extras); an identity made before the elements keeps its bytes.
    // Part B adds the first screen and the ready sections (site.hero, site.sections), the same way; part C the store
    // and payment (site.commerce).
    if (ext.components.header || ext.components.footer || (ext.site && (ext.site.extras || ext.site.hero || ext.site.sections || ext.site.commerce)))
      websiteSection(id).forEach(function (l) {
        b.push(l);
      });

    // Add-ons batch 6: the mobile app, only for an identity that chose its shell, its icon or its core screens (it
    // carries extensions.app); an identity made before the elements keeps its bytes.
    if (ext.app) mobileSection(id).forEach(function (l) {
      b.push(l);
    });
    // Catalog plan, phase 7: a tablet app's own rules (the big screen, its columns, the keyboard, the pointer, the
    // pencil), for every tablet project.
    if (id.project.type === 'tablet-app') tabletSection(id).forEach(function (l) {
      b.push(l);
    });
    // Catalog plan, phase 7, batch 2: a point of sale's or kiosk's own rules (touch at arm's length, the order in
    // view, payment at the reader, the tax invoice, working offline, the kiosk's attract and idle screens).
    if (id.project.type === 'pos-kiosk') posSection(id).forEach(function (l) {
      b.push(l);
    });
    // Catalog plan, phase 7, batch 3: an email's own rules (tables, inline styles, Outlook, dark mode, the preview
    // text, pictures blocked, the footer the law asks for) and the five ready emails of the pack.
    if (id.project.type === 'email') emailSection(id).forEach(function (l) {
      b.push(l);
    });

    // Add-ons batch 7: the web app, only for an identity that chose its shell or its data tables (it carries
    // extensions.webApp or components.table); an identity made before the elements keeps its bytes.
    if ((ext.webApp && ext.webApp.shell) || ext.components.table) webAppSection(id).forEach(function (l) {
      b.push(l);
    });

    // Add-ons batch 7, part B1: the desktop app, only for an identity that chose its shell (it carries
    // extensions.desktopApp); an identity made before the element keeps its bytes.
    if (ext.desktopApp && ext.desktopApp.shell) desktopSection(id).forEach(function (l) {
      b.push(l);
    });

    // Add-ons batch 8: the browser extension, only for an identity that chose its look or its pages (it carries
    // extensions.browserExt); an identity made before the elements keeps its bytes.
    if (ext.browserExt) extensionSection(id).forEach(function (l) {
      b.push(l);
    });

    if (ext.details) {
      b.push('## Design details', '');
      designDetails().selected(ext.details).forEach(function (entry) {
        b.push('- **' + entry.detail.label.en + ' \u2014 ' + entry.option.label.en + '.** ' + entry.option.guidance.en);
      });
      var detailsCss = detailPairs(id);
      if (detailsCss.length) {
        b.push('', 'The selected values are available in `tokens.css` and `theme.css` as CSS custom properties:');
        detailsCss.forEach(function (pair) {
          b.push('- `' + pair[0] + '` \u2014 `' + pair[1] + '`');
        });
      }
      b.push('');
    }

    var flow = interfaceContract(id, 'en');
    if (flow) {
      b.push('## Interface system', '', '### ' + flow.title, '', flow.summary, '');
      [[flow.labels.screens, flow.screens], [flow.labels.states, flow.states]].forEach(function (section) {
        b.push('**' + section[0] + '**', '');
        section[1].forEach(function (entry) {
          b.push('- **' + entry.name + '** \u2014 ' + entry.rule);
        });
        b.push('');
      });
      b.push('**' + flow.labels.acceptance + '**', '');
      flow.acceptance.forEach(function (criterion) {
        b.push('- ' + criterion);
      });
      b.push('');
    }

    var plan = blueprintContract(id, 'en');
    var planAr = plan && blueprintContract(id, 'ar');
    var shapes = plan && patternContract(id, 'en');
    var shapeOf = function (screenId) {
      if (!shapes) return null;
      for (var i = 0; i < shapes.screens.length; i++) if (shapes.screens[i].screen === screenId) return shapes.screens[i];
      return null;
    };
    if (plan) {
      b.push('## Screens', '', '### ' + plan.title, '', plan.summary, '');
      b.push('Build these screens with the parts above. Each screen lists its purpose, its sections, the states it must handle and how to check it is done. The ready texts in both languages are at the end of this section.', '');
      b.push('**' + plan.labels.users + '**', '');
      plan.users.forEach(function (u) {
        b.push('- **' + u.name + '** \u2014 ' + u.rule);
      });
      b.push('');
      plan.screens.forEach(function (scr) {
        b.push('### ' + scr.name + ' (`' + scr.id + '`)', '');
        b.push('- ' + plan.labels.purpose + ': ' + scr.purpose);
        if (scr.variant) b.push('- ' + plan.labels.variant + ': ' + scr.variant + '.');
        var shape = shapeOf(scr.id);
        if (shape) {
          b.push('- Layout: ' + shape.pattern + ', **' + shape.form + '** (`' + shape.formId + '`, in code under "Reference layouts" below):');
          shape.layout.forEach(function (x) {
            b.push('  - ' + x);
          });
        }
        b.push('- ' + plan.labels.sections + ':');
        scr.sections.forEach(function (x) {
          b.push('  - ' + x);
        });
        b.push('- ' + plan.labels.states + ':');
        scr.states.forEach(function (x) {
          b.push('  - **' + x.name + '** \u2014 ' + x.rule);
        });
        var own = moments ? moments.forScreen(ext, scr.id, hasHaptics(id)) : [];
        if (own.length) b.push('- Moments:');
        own.forEach(function (x) {
          b.push('  - **' + x.name + '** \u2014 ' + x.text);
        });
        b.push('- ' + plan.labels.acceptance + ':');
        scr.acceptance.forEach(function (x) {
          b.push('  - [ ] ' + x);
        });
        b.push('');
      });
      if (plan.left.length) b.push('**' + plan.labels.left + ':** ' + plan.left.join(', ') + '.' + (looks ? ' Nothing leads to them: a link, a key, a check or a ready text that still names one is left out with it.' : ''), '');
      if (plan.features.length) {
        b.push('**' + plan.labels.features + '**', '');
        plan.features.forEach(function (f) {
          b.push('- **' + f.name + '** \u2014 ' + f.rule);
        });
        b.push('');
      }
      b.push('**' + plan.labels.data + '**', '');
      plan.data.forEach(function (d) {
        b.push('- **' + d.name + '**: ' + d.fields + '.');
      });
      b.push('', '**' + plan.labels.nav + '**', '');
      plan.nav.forEach(function (x) {
        b.push('- ' + x);
      });
      b.push('', '**' + plan.labels.copy + '**', '');
      b.push('| key | \u0627\u0644\u0639\u0631\u0628\u064a\u0629 | English |', '| --- | --- | --- |');
      plan.copy.forEach(function (c, i) {
        b.push('| `' + c.key + '` | ' + planAr.copy[i].text + ' | ' + c.text + ' |');
      });
      b.push('');
      if (shapes) {
        b.push('### Reference layouts', '');
        b.push('The layout each screen above takes, as markup and CSS in the variables of `tokens.css`. Build the screen to this shape: the same order of parts, the same columns on a phone and from 768px, the same parts that stay in view. The content, the names and the data are the screen\'s own: every section the screen lists above has its place in this shape, and where the two seem to differ, keep the section and put it where this shape has room for it. Draw the keys, fields and cards with the button, field and card styles above (their corners, ' + (looks ? 'padding, ' : '') + 'borders and states); the reference CSS gives the layout, not their look. A key takes `--button-radius` and a field `--input-radius`, the corners of those styles; only choices (filter chips, tabs, tags, reactions), switches, counts and map pins are pills, and a key that is an icon alone is a circle where the layout draws it so. Repeated items are written twice, then a comment.' + (layoutParts(id) && layoutParts(id).parts ? ' A comment such as `<!-- The first screen: see "First screen" (\u2026) -->` stands where one of the website\'s chosen parts goes: build that part there, as its section under "Website" says.' : ''), '');
        shapes.forms.forEach(function (f) {
          b.push('#### ' + f.pattern + ': ' + f.name + ' (`' + f.id + '`)', '', '```html', f.html, '```', '', '```css', f.css, '```', '');
        });
      }
    }

    b.push('## ' + AR_SECTION, '');
    if (id.project.language === 'ar') b.push('- Pages: `<html lang="ar" dir="rtl">`.');
    else if (id.project.language === 'en') b.push('- Pages: `<html lang="en" dir="ltr">`; Arabic passages inside get `lang="ar" dir="rtl"`.');
    else {
      b.push('- Arabic pages: `<html lang="ar" dir="rtl">`; English pages: `<html lang="en" dir="ltr">`. A passage in the other language gets its own `lang` and `dir`.');
      b.push('- English pages take the Latin family and the Latin line height: the font stacks already list the Latin family first, and tokens.css and theme.css set `--line-height` (and every Tailwind text size) to ' + t.font.lineHeight.en + ' under `<html lang="en">`. The front matter\'s `typography` gives the Arabic pages\' family and line height.');
    }
    b.push('- Use logical properties only: `margin-inline-start` / `margin-inline-end`, `padding-inline-*`, `inset-inline-start` / `inset-inline-end`, `border-inline-*`, `text-align: start` / `end`. Never physical left / right values.');
    b.push('- Mirror in right-to-left: ' + list(ext.rtl.mirror) + ' (for example `.icon-' + ext.rtl.mirror[0] + ':dir(rtl) { scale: -1 1; }`: `:dir()` follows the nearest `dir`, so icons inside a left-to-right passage stay as they are, and the `scale` property keeps any other transform).');
    b.push('- Never mirror: ' + list(ext.rtl.neverMirror) + '.');
    b.push('- Arabic text: line height ' + t.font.lineHeight.ar + (headingLineHeight(id) ? ' (headings ' + headingLineHeight(id) + ')' : '') + '; no letter-spacing, uppercase or italic; never break or justify words letter by letter.');
    b.push('- Latin snippets inside Arabic text (emails, URLs, code, product names) go in `<bdi>` or an element with `dir="ltr"` (add `lang="en"` for English words), so their order stays correct.');
    b.push('');

    // Catalog plan, phase 4: the build order, right after the overview (and before the first section it names).
    var at = b.indexOf('## Overview');
    var next = -1;
    for (var k = at + 1; k < b.length; k++) {
      if (/^## /.test(b[k])) {
        next = k;
        break;
      }
    }
    var order = buildOrder(id, b, plan, flow);
    b.splice.apply(b, [next, 0].concat(order));

    return y.join('\n') + '\n\n' + b.join('\n').replace(/\n+$/, '') + '\n';
  }

  /* ---------- Build order (catalog plan, phase 4) ----------
   * Five steps an agent follows in order: the identity, the shared parts, the screens (in the order of the screen
   * plan when there is one), their states, the final check. It names only the sections this DESIGN.md has: the
   * headings are read from the finished body (b), so a section the project type leaves out is never named. */
  var CORE_SECTIONS = ['Overview', 'Colors', 'Typography', 'Layout', 'Elevation & Depth', 'Shapes', 'Components',
    'Do\'s and Don\'ts', 'Iconography', 'Motion', 'Numbers & Calendar', 'Locale', 'Screens', 'Interface system'];
  var APP_FILES_TEXT = '`hawiya_theme.dart` (Flutter), `HawiyaTheme.swift` (SwiftUI), `HawiyaTheme.kt` (Jetpack Compose) or `hawiya-theme.ts` (React Native)';
  function buildOrder(id, body, plan, flow) {
    var moments = momentsOf(id);
    var moving = !!moments && !moments.numbers(id.extensions.motionSpec).still;
    var heads = body
      .filter(function (l) {
        return /^## /.test(l);
      })
      .map(function (l) {
        return l.slice(3);
      });
    // The project's own frame first (its shell, header or layout), then the rest in the file's order.
    var FIRST = ['Email', 'Interface layout', 'Mobile app', 'Website', 'Web app', 'Desktop app', 'Browser extension'];
    var parts = heads.filter(function (h) {
      return CORE_SECTIONS.indexOf(h) === -1 && h !== AR_SECTION;
    });
    parts = parts
      .filter(function (h) {
        return FIRST.indexOf(h) !== -1;
      })
      .sort(function (a2, b2) {
        return FIRST.indexOf(a2) - FIRST.indexOf(b2);
      })
      .concat(
        parts.filter(function (h) {
          return FIRST.indexOf(h) === -1;
        })
      );
    var touch = id.project.type === 'mobile-app';
    var tablet = id.project.type === 'tablet-app'; // touch, and a keyboard and a pointer too
    var pos = id.project.type === 'pos-kiosk'; // touch at arm's length, on fixed screens
    var mail = id.project.type === 'email'; // read in mail apps, not browsers
    var quote = function (h) {
      return '"' + h + '"';
    };
    var m = modeOf(id);
    var modes = m.only ? 'in the ' + m.only + ' mode (the only one)' : 'in both modes';
    var app = NATIVE[id.project.type];
    var out = ['## Build order', ''];
    out.push('Build in this order and finish each step, with its check, before the next. The sections named here are in this file.', '');
    out.push(
      '1. **The identity.** ' +
        (app
          ? 'Put the theme file of the app\'s framework in the app as it is (' + APP_FILES_TEXT + ', next to this file); with another framework, carry the values of "Colors", "Typography" and "Shapes" into its styling. Add the fonts of "Typography".'
          : mail
            ? 'Start from the ready emails (' + EMAIL_FILES_TEXT + ', next to this file): they already carry the values of "Colors", "Typography" and "Shapes", written on each element as an email needs (see "Email").'
            : 'Link `tokens.css` (or, with Tailwind, import `theme.css` after Tailwind) and the fonts of "Typography".') +
        ' Set the language and direction ("' + AR_SECTION + '") and the light and dark rule ("Colors"). Check: the background, the body text and a primary button show the values of "Colors" ' + modes + '.'
    );
    if (mail)
      out.push(
        '2. **The parts.** Build once the parts every email shares, as the ready emails draw them: the brand at the top, the heading and the text, the key (with its Outlook drawing), the box, the label and value rows, the pictures and the footer. Emails are made of these parts. Check: every part reads ' + modes + ' and with pictures blocked.'
      );
    else out.push(
      '2. **The parts.** Build once the parts every screen shares: "Components" (buttons, card, input field, badge, link, focus, status' +
        (chosenParts(id.extensions) ? ', drawn with "The chosen parts in code"' : '') +
        ')' +
        (parts.length ? ', then ' + parts.map(quote).join(', ') : '') +
        ', each with its states (' + (touch ? 'pressed, disabled, error' : tablet ? 'pressed, pointer hover, keyboard focus, disabled, error' : 'hover, pressed, keyboard focus, disabled, error') + '). Screens are made of these parts: no screen draws its own button, field or card. Check: every part shows every state ' + modes + '.'
    );
    if (plan) {
      out.push(
        '3. **The screens,** in this order: ' +
          plan.screens
            .map(function (s) {
              return s.name + ' (`' + s.id + '`)';
            })
            .join(', ') +
          '. Each one with its layout (under the screen, in code under "Reference layouts" when it has one), its sections, the ready texts and sample records of "' + plan.labels.data + '", linked as "' + plan.labels.nav + '" says. Build none of the screens not wanted.' +
          // Phase 5: views a button alone switched to could not be opened by a link, a reload or a check.
          (app ? '' : ' Give every screen an address of its own, named by its id (a page such as `' + plan.screens[0].id + '.html` or a link such as `#' + plan.screens[0].id + '`), so a link or a reload opens it, with the sample records while no real sign-in guards it.') +
          ' Check: every screen opens from the navigation' + (app ? '.' : ' and from its address.')
      );
      out.push(
        '4. **The states.** Every state listed under each screen (empty, loading, error, offline and the others named there)' +
          (flow ? ', and the flow of "Interface system"' : '') +
          ', with the ready texts' + (moving ? ', and the moments listed under each screen, by the numbers in "Motion"' : '') + '. Check: each state can be reached' + (moving ? ', each moment plays when its cause does' : '') + ', and every acceptance box of every screen is ticked.'
      );
    } else {
      out.push(
        mail
          ? '3. **The emails** the user asks for, each a copy of the ready email closest to it, made only of the parts of step 2. Check: each email has its subject, its preview text and its one main key.'
          : '3. **The screens** the user asks for, made only of the parts of step 2' + (flow ? ', the flow of "Interface system" first' : '') + '. Check: every screen opens from the navigation.'
      );
      if (mail)
        out.push(
          '4. **The edge cases.** For every email: a merge tag left empty (a kind fallback instead, such as "Hello" without the name), a long name, one line and many lines in an order, and no picture at all. Check: each email still reads well.'
        );
      else out.push(
        '4. **The states.** For every screen, its empty, loading and error states (and offline when it needs the network)' +
          (flow ? ', and the states of "Interface system"' : '') +
          ', with the status part and plain messages. Check: each state can be reached.'
      );
    }
    out.push(
      '5. **The final check.** Every ' + (mail ? 'email ' : 'screen ') + modes +
        (id.project.direction === 'both' ? ', in Arabic (right to left) and English (left to right)' : '') +
        (app
          ? ', on the smallest and the largest device the app runs on'
          : pos
            ? ', on the counter\'s screen (1366\u00d7768, on its side) and the kiosk\'s (1080\u00d71920, upright), and at 375px wide'
            : mail
              ? ' (the email\'s own light and dark), in Gmail (web and app), Outlook for Windows, Outlook.com, Apple Mail and iOS Mail, at 600px and 375px wide'
              : ', at 375px and 1280px wide') +
        (touch
          ? ', with the largest text size and with the screen reader (VoiceOver, TalkBack)'
          : tablet
            ? ', upright and on its side, in a narrow window (Split View, Slide Over), with the largest text size, with the screen reader (VoiceOver, TalkBack) and with a hardware keyboard alone'
            : pos
              ? ', by touch alone, with the keyboard alone, with the screen reader, with the connection off, and through a whole sale from the first tap to the receipt'
              : mail
                ? ', with pictures blocked, with the screen reader, and with every link and merge tag tried in a test send'
                : ', with the keyboard alone') +
        ', and against "Do\'s and Don\'ts". Where the result differs from this file, change the result.'
    );
    out.push('');
    return out;
  }

  /* ---------- Charts (add-ons batch 4) ---------- */

  var CHART_STYLE_TEXT = {
    bars: { square: 'square value ends', rounded: 'value ends rounded (4px), the baseline end square' },
    lines: { straight: 'straight segments', smooth: 'a smooth curve (monotone, never overshooting the data)' },
    weight: { thin: '2px lines', bold: '3px lines' },
    area: { none: 'no fill under lines', soft: 'a soft fill under lines (the series color at about 12% opacity)' },
    grid: { none: 'no gridlines', light: 'horizontal hairlines in the border color', full: 'hairlines in both directions' },
    labels: {
      axis: 'values read from the axis and the tooltip',
      direct: 'values written on the chart, selectively (bar ends, line ends, the highlighted point; never on every point)'
    }
  };
  var LIVE_TEXT = {
    dot: 'a small dot in the success color beside the word',
    pulse: 'a dot in the success color that pulses gently (still under prefers-reduced-motion)',
    badge: 'a rounded badge with a border, the word and a dot, in the danger color'
  };

  function chartsSection(id) {
    var ext = id.extensions;
    var chart = ext.chart || {};
    var L = deps().locale;
    var sel = function (e) {
      return id.selections[e] && id.selections[e].template;
    };
    var out = ['## Charts', ''];
    out.push('Charts, numbers and number cards for dashboards and reports. A chart starts from what the data does (a magnitude, a share, a change over time, a single headline), and some answers are a number card, not a chart.');
    out.push('');
    if (chart.colors) {
      var c = chart.colors;
      out.push('### Chart colors' + (sel('chart-colors') ? ' (`' + sel('chart-colors') + '`)' : ''));
      out.push('');
      out.push('Use them by role; each mark color reaches 3:1 against the background and the surface in its mode (`--color-chart-*` in tokens.css and theme.css switch with the mode).');
      out.push('');
      out.push('| Role | Light | Dark | Variable |', '|---|---|---|---|');
      c.light.categorical.forEach(function (hex, i) {
        out.push('| Series ' + (i + 1) + ' | ' + hex + ' | ' + c.dark.categorical[i] + ' | `--color-chart-' + (i + 1) + '` |');
      });
      c.light.sequential.forEach(function (hex, i) {
        out.push('| Sequential ' + (i + 1) + (i === 0 ? ' (lowest)' : i === 4 ? ' (highest)' : '') + ' | ' + hex + ' | ' + c.dark.sequential[i] + ' | `--color-chart-seq-' + (i + 1) + '` |');
      });
      DIVERGING.forEach(function (k, i) {
        out.push('| Diverging ' + k + (k === 'mid' ? ' (the baseline)' : '') + ' | ' + c.light.diverging[i] + ' | ' + c.dark.diverging[i] + ' | `--color-chart-div-' + k + '` |');
      });
      out.push('');
      out.push('- **Series (identity):** assign the colors in this order, one per series, and keep a series on its color when filters change the others; never cycle: a ninth series goes into "Other" or a small multiple. Where any two marks can sit side by side (scatter plots, maps, small multiples) use the first three only.');
      out.push('- **Sequential (magnitude):** one hue, from the lowest value to the highest; in dark mode the low end is the dark one. For heat maps and choropleths.');
      out.push('- **Diverging (above and below a baseline):** the two ends for the two sides, the midpoint for the baseline itself.');
      out.push('- **Status colors keep their meaning:** a series that means good or bad (errors, pass and fail) takes the success and danger colors with an icon and a label; an ordinary series never does.');
      out.push('');
    }
    if (chart.style) {
      var st = chart.style;
      out.push('### Chart and number style' + (sel('charts') ? ' (`' + sel('charts') + '`)' : ''));
      out.push('');
      out.push('- **Marks:** bars with ' + CHART_STYLE_TEXT.bars[st.bars] + ', anchored to the baseline, a 2px gap between neighbours; lines in ' + CHART_STYLE_TEXT.lines[st.lines] + ', ' + CHART_STYLE_TEXT.weight[st.weight] + ', ' + CHART_STYLE_TEXT.area[st.area] + '; points at least 8px, ringed with the surface color where marks overlap.');
      out.push('- **Grid and axes:** ' + CHART_STYLE_TEXT.grid[st.grid] + '; one value axis (never two scales on one chart: two measures get two charts); axis text in the muted text color; ' + CHART_STYLE_TEXT.labels[st.labels] + '.');
      var full = L ? L.compact(1250000, 'en', 'latn', 'full') : '1,250,000';
      if (st.numbers === 'compact')
        out.push('- **Numbers:** compact in charts and cards (`' + (L ? L.compact(1250000, 'en', 'latn', 'compact') : '1.25M') + '`; in Arabic `' + (L ? L.compact(1250000, 'ar', ext.numerals, 'compact') : '') + '`), with `new Intl.NumberFormat(locale, { notation: "compact", maximumFractionDigits: 2 })` and the identity digits; tooltips and tables give the full value (`' + full + '`).');
      else
        out.push('- **Numbers:** in full everywhere (`' + full + '`; in Arabic `' + (L ? L.compact(1250000, 'ar', ext.numerals, 'full') : '') + '`), with `Intl.NumberFormat` and the identity digits; tabular figures in tables and axes.');
      var up = L ? L.delta(12.4, 'en', 'latn', st.delta) : { arrow: '', text: '12.4%' };
      var down = L ? L.delta(-3.1, 'en', 'latn', st.delta) : { arrow: '', text: '3.1%' };
      var mark = function (d) {
        return (d.arrow ? d.arrow + ' ' : '') + d.text;
      };
      var DELTA_TEXT = {
        'arrow-color': 'an arrow and the status color: `' + mark(up) + '` in the success color, `' + mark(down) + '` in the danger color',
        color: 'a sign and the status color, no arrow: `' + mark(up) + '` in the success color, `' + mark(down) + '` in the danger color',
        text: 'a sign only, in the text color: `' + mark(up) + '`, `' + mark(down) + '`'
      };
      out.push('- **Changes:** ' + DELTA_TEXT[st.delta] + '. A fall that is good news (costs, errors, wait times) takes the success color, a rise the danger color. The arrow is `aria-hidden`; the words are said (a visually hidden "up 12.4%", "' + (L ? L.words('ar').up : '') + ' ...").');
      out.push('- **Live data:** the "Live" marker (`' + (L ? L.words('ar').live : '') + '` in Arabic) is ' + LIVE_TEXT[st.live] + '.');
      out.push('');
    }
    if (ext.components.kpi) {
      out.push('### Number cards (`' + ext.components.kpi + '`)');
      out.push('');
      out.push('- Build each card with the classes of its recipe: `.hw-kpi` (the card), `.hw-kpi-label`, `.hw-kpi-value` (the number, in the numerals font), `.hw-kpi-delta` with `--up` or `--down` (the change, as above), `.hw-kpi-spark` (a small line of recent values, `aria-hidden="true"`: the number is written), `.hw-kpi-target` (an optional bar to a target, `role="img"` with its percent as `aria-label`) and `.hw-kpi-icon` (an optional icon, decorative).');
      out.push('- Group cards in a responsive grid (`repeat(auto-fit, minmax(10rem, 1fr))`); a card never shows two numbers of the same weight.');
      out.push('');
    }
    out.push('### Reading a chart');
    out.push('');
    out.push('- **Tooltips:** on hover and on keyboard focus (every mark or point reachable with Tab or the arrow keys); a crosshair on line and area charts; the series name, the category or date and the full value; a hit target larger than the mark; Esc closes it.');
    out.push('- **Legends:** for two series or more, in the series order, above or beside the chart; up to four series are also labelled at their ends. One series needs no legend: the title names it. Filters sit in one row above the charts and never repaint the series that stay.');
    out.push('- **Accessibility:** never color alone: names in the legend or on the chart, an arrow or sign with every change, the status icon with every state; every chart has a text alternative (a short summary) and a table of its data one click away (or visually hidden); text keeps the text colors, never a series color; motion stops under `prefers-reduced-motion`; in Arabic the time axis runs right to left and numbers keep the identity digits.');
    out.push('');
    return out;
  }

  /* ---------- Websites: header and menu, footer, site extras (add-ons batch 5) ---------- */

  var STICKY_TEXT = {
    none: 'it **scrolls away** with the page',
    sticky: 'it **stays at the top** of the window (`position: sticky; top: 0`)',
    shrink:
      'it **stays at the top and gets smaller once**: at the top of the page it has its full height; after the first scroll it is a slimmer bar with a slightly smaller logo, and back at the top it is full again. Its place in the page never changes, so nothing under it moves',
    'hide-on-scroll':
      'it **hides while the visitor scrolls down and comes back on the way up** (sticky, moved out with `transform: translateY(-100%)`; it also comes back when a key in it takes the focus, and never hides while its menu is open)'
  };
  var MENU_TEXT = {
    drawer: 'a **drawer** that slides in from the start side (the right in Arabic, the left in English)',
    fullscreen: 'a **full-screen** panel over the page',
    sheet: 'a **sheet** that rises from the bottom, with rounded top corners'
  };
  var WHATSAPP_TEXT = {
    circle: 'a **round key** with the WhatsApp glyph',
    pill: 'a **key with the WhatsApp glyph and the words "Chat with us"**'
  };
  var ANNOUNCE_TEXT = {
    static: '**one message** in the primary color above the header, with a key to hide it',
    rotating:
      '**messages in turn** above the header (every 5 seconds, with previous and next keys and a count; it pauses on hover and focus and stands still under `prefers-reduced-motion`), with a key to hide it'
  };
  var COOKIES_TEXT = {
    bar: 'a **bar across the bottom**',
    card: 'a **small card** in the bottom corner on the start side'
  };

  /* How each header and footer template looks, in words (2026-12-22): the templates were named and never described, so
   * every builder drew one of their own. Read from the templates' own code in library/elements/header.json and
   * footer.json (tests/one-description.test.js holds the two together). bar: the bar itself, links: its links, menu: the
   * phone menu, always: its links are in the menu at every width; fill: a footer's own fill. */
  var HEADER_LOOK = {
    'header-classic': {
      bar: 'one row on the `background` color with a 1px `border` line under it: the logo at the start, the links and then the keys at the end',
      links: 'small text in `muted-text` with `full` corners around it; under the pointer a `surface` fill; the current page a `primary` fill with `on-primary` text, bold',
      menu: 'the `background` color, its links one under the other with `md` corners'
    },
    'header-centered': {
      bar: 'one row on the `background` color with a 1px `border` line under it: the links at the start, the logo a size larger in the middle, the keys at the end',
      links: 'small text in `muted-text`, no fill; `on-surface` under the pointer; the current page `on-surface` and bold',
      menu: 'the `background` color, its links centered and large in the heading font, the current one in `accent-text`'
    },
    'header-pill': {
      bar: 'one row on the `background` color with no line under it: the logo at the start, the links in one capsule in the middle (`surface` fill, a 1px `border` line, `full` corners), the keys at the end',
      links: 'small text in `muted-text`; `on-surface` under the pointer; the current page a `primary` capsule inside the big one with `on-primary` text',
      menu: 'the `background` color with `lg` corners at the top, its links centered capsules'
    },
    'header-transparent': {
      bar: 'one row with no fill and no line: the logo at the start, the links and then the keys at the end. It has its own height above the first screen, so what shows through it is the page\'s `background`, never the picture or the color of the first screen, and its text stays `on-surface`',
      links: 'small semi-bold text in `on-surface`, no fill; under the pointer, and for the current page, `accent-text`',
      menu: 'the `background` color, its links very large in the heading font'
    },
    'header-underline': {
      bar: 'one row on the `background` color with a 2px `border` line under it: the logo at the start, the links and then the keys at the end',
      links: 'small semi-bold text in `muted-text`, no fill, as tall as the bar; the current page `on-surface` with a 2px `primary` line that lies on the bar\'s own line',
      menu: 'the `background` color, a 1px `border` line between its links, the current one with a 3px `primary` line at its start'
    },
    'header-floating': {
      bar: 'a card that floats over the page, with `space-2` above it and `space-3` at its sides: `surface` fill, a 1px `border` line, `lg` corners, the `md` shadow; the logo at the start, the links and then the keys at the end',
      links: 'small semi-bold text in `muted-text` with `md` corners around it; under the pointer, and for the current page, a `background` fill, the current one\'s text in `accent-text`',
      menu: 'a card too: the `background` color, a 1px `border` line, `lg` corners, the `lg` shadow'
    },
    'header-minimal': {
      bar: 'one row on the `background` color with no line under it: the logo at the start and the menu key at the end (44px, no fill, no line)',
      links: 'none in the bar',
      menu: 'the `background` color, its links very large in the heading font, the current one in `accent-text`',
      always: true
    },
    'header-search': {
      bar: 'one low row on the `background` color with a 1px `border` line under it and the `sm` shadow: the logo at the start, a wide search field beside it (`surface` fill, a 1px `border` line, `full` corners; on a phone in a row of its own under the logo), the links and then the keys at the end',
      links: 'small semi-bold text in `muted-text` with `md` corners around it; under the pointer, and for the current page, a `surface` fill, the current one\'s text in `accent-text`',
      menu: 'the `background` color, its links with `md` corners, the current one on `surface` in `accent-text`'
    }
  };
  var FOOTER_LOOK = {
    'footer-columns': {
      fill: 'background',
      text: 'the `background` color with a 1px `border` line above it. Side by side: the brand and a line about it, then a column per group of links, its title in `on-surface` and its links in `muted-text` (`accent-text` under the pointer); under them, after a 1px `border` line, the rights at the start and the legal links at the end, in `muted-text`'
    },
    'footer-line': {
      fill: 'background',
      text: 'one low row on the `background` color with a 1px `border` line above it: the brand in `on-surface`, a few links, the rights and the legal links, all in `muted-text`; no columns, no titles, no line about the brand'
    },
    'footer-brand': {
      fill: 'primary',
      text: 'a `primary` fill with everything on it in `on-primary`. The brand\'s name comes first, on a row of its own, very large (36px on a phone to 80px, weight 800, line height 1), with a line about it; then a column per group of links (underlined under the pointer); then, after a 1px `on-primary` line, the rights at the start and the legal links at the end'
    },
    'footer-newsletter': {
      fill: 'surface',
      text: 'a `surface` fill with a 1px `border` line above it. The newsletter comes first, in a box of its own (`background` fill, a 1px `border` line, `lg` corners); then the brand and a column per group of links, titles in `on-surface` and links in `muted-text`; then, after a 1px `border` line, the rights and the legal links'
    },
    'footer-contact': {
      fill: 'background',
      text: 'the `background` color with a thick 4px `primary` line above it. The brand in `accent-text` with a line about it, then how to reach the business and its hours in a box (`surface` fill, `md` corners), then a column per group of links, titles in `on-surface` and links in `muted-text`; then, after a 1px `border` line, the rights and the legal links'
    },
    'footer-trust': {
      fill: 'background',
      text: 'the `background` color with a 1px `control-border` line above it. The brand and a column per group of links, titles in `on-surface` and links in `muted-text`; under them the trust row in a box (`surface` fill, a 1px `border` line, `md` corners); then, after a 1px `border` line, the rights and the legal links'
    },
    'footer-dark': {
      fill: 'on-surface',
      text: 'the page\'s colors turned over: an `on-surface` fill with everything on it in `background` (so it is dark in the light mode and light in the dark one). The brand, then a column per group of links (underlined under the pointer); then, after a 1px `muted-text` line, the rights and the legal links'
    }
  };

  /* What sits on a `primary` fill, in a website or a landing page (2026-12-22): `focus-ring` and the main button are
   * picked for the page, and both are often the primary color itself, so on a primary band they vanish. The same
   * measured colors as on a colored card (onCard). Class names: .on-primary, and .on-footer for the turned-over
   * footer. */
  function filledParts(id) {
    var ext = id.extensions;
    var site = ext.site || {};
    var out = [];
    if (site.extras && site.extras.announce !== 'none') out.push('the announcement bar');
    if (site.hero && site.hero.layout === 'overlay') out.push('the first screen');
    if (site.sections && site.sections.cta === 'band') out.push('the last call');
    if (FOOTER_LOOK[ext.components.footer] && FOOTER_LOOK[ext.components.footer].fill === 'primary') out.push('the footer');
    return out;
  }
  function onFillLines(id, looks) {
    var out = [];
    var filled = filledParts(id);
    var k = onFill(id, 'primary');
    out = out.concat(
      onFillPart(id, looks, k, {
        title: 'On a primary background',
        cls: 'on-primary',
        where:
          (filled.length ? 'Here ' + andList(filled) + (filled.length > 1 ? ' have' : ' has') + ' a `primary` fill, and so may a band of your own.' : 'No part chosen here has a `primary` fill, but a band of your own may.') +
          ' Give every such block the class `on-primary`.'
      })
    );
    if (FOOTER_LOOK[id.extensions.components.footer] && FOOTER_LOOK[id.extensions.components.footer].fill === 'on-surface')
      out = out.concat(
        onFillPart(id, looks, onFill(id, 'on-surface'), { title: 'On the footer', cls: 'hw-footer', where: 'The chosen footer has an `on-surface` fill.' })
      );
    return out;
  }
  function onFillPart(id, looks, k, o) {
    var ct = c();
    var fill = '`' + k.fill + '`';
    var on = '`' + k.on + '`';
    var v = function (role) {
      return 'var(--color-' + role + ')';
    };
    var low = function (role) {
      var r = k.against(role);
      return ct.display(Math.min(r.light, r.dark)) + ':1';
    };
    var out = ['### ' + o.title, ''];
    out.push(
      o.where + ' `focus-ring` and the main button are picked for `background` and `surface`: on ' + fill + ' `focus-ring` has ' + low('focus-ring') +
        (looks.button && looks.button.fill && looks.button.fill !== 'transparent' ? ' and the fill of the main button ' + (looks.button.fill === k.fill ? 'is the same color' : low(looks.button.fill)) : '') +
        ' in the weaker mode (a control needs ' + NON_TEXT_MIN + ':1); ' + on + ' has ' + low(k.on) + '. So there:',
      ''
    );
    if (k.weak) out.push('**Warning:** no color of this identity reaches ' + NON_TEXT_MIN + ':1 on ' + fill + ' in both modes. Adjust the colors before building.', '');
    var css = [];
    var sel = '.' + o.cls;
    out.push('- **Text, icons, links, lines:** ' + on + ' (a link underlined), never `accent-text`, `muted-text` or `border`.');
    css.push(sel + '{color:' + v(k.on) + ';background:' + v(k.fill) + '}');
    out.push('- **Keyboard focus:** the 2px outline in ' + on + ' instead of `focus-ring`.');
    css.push(sel + ' :is(a,button,input,select,textarea,summary):focus-visible{outline:2px solid ' + v(k.on) + ';outline-offset:2px}');
    var b = looks.button;
    if (b) {
      var how = k.stands(b.fill);
      var filled = how !== 'none';
      out.push(
        '- **Main button:** ' +
          (how === 'none'
            ? 'it has no fill, so its text' + (b.border ? ' and its line are' : ' is') + ' in ' + on
            : how === 'same'
              ? 'the two colors swap: ' + on + ' fill, ' + fill + ' text'
              : how === 'weak'
                ? 'as it is, inside a 2px ring in ' + on
                : 'as it is; its own fill stands out here') +
          '. Its corners, padding and words stay as its code draws them.'
      );
      if (how === 'none') css.push(sel + ' .hw-btn,' + sel + ' .hw-btn:hover{color:' + v(k.on) + ';border-color:' + v(k.on) + ';background:transparent}');
      else if (how === 'same') css.push(sel + ' .hw-btn,' + sel + ' .hw-btn:hover{color:' + v(k.fill) + ';border-color:' + v(k.on) + ';background:' + v(k.on) + '}');
      else if (how === 'weak') css.push(sel + ' .hw-btn{box-shadow:0 0 0 2px ' + v(k.on) + '}');
      out.push(
        '- **Secondary button** (when there is one; the class `is-secondary`): no fill, ' + on + ' text' + (filled ? ' and a 1px ' + on + ' line, so the main one stays the only filled button' : ', underlined, with no line, so the main one stays the stronger') + '.'
      );
      css.push(
        sel + ' .hw-btn.is-secondary,' + sel + ' .hw-btn.is-secondary:hover{color:' + v(k.on) + ';background:transparent;' +
          (filled ? 'border:1px solid ' + v(k.on) : 'border-color:transparent;text-decoration:underline;text-underline-offset:3px') + ';box-shadow:none}'
      );
    }
    if (looks.input) {
      var bare = looks.input.fill === 'transparent';
      out.push('- **Form field:** its line, its label and the words under it in ' + on + (bare ? ', and since it has no fill, the typed text and the placeholder too.' : '; its fill and the text in it stay as they are.'));
      css.push(sel + ' :is(.hw-input,.hw-select){' + (bare ? 'color:' + v(k.on) + ';' : '') + 'border-color:' + v(k.on) + '}');
      if (bare) css.push(sel + ' .hw-input::placeholder{color:' + v(k.on) + '}');
    }
    out.push('', 'The same as CSS, after the code of the parts:', '', '```css', css.join('\n'), '```', '');
    return out;
  }

  // The first screen (part B) in words.
  var HERO_LAYOUT_TEXT = {
    split: '**text and picture side by side** (the text first in the reading direction, the picture at the end side; stacked on a phone)',
    centered: '**centered**: the text in one narrow centered column, the picture under it',
    overlay: '**the picture behind the text**: a band in the primary color with the picture under a veil of the primary color, the text in the on-primary color; make the veil strong enough that the text keeps the identity\'s contrast level over the lightest and the darkest parts of the picture (the picker checks it against white and black and uses at most a 0.35 opacity for the picture)',
    product: '**a big product shot** on a soft stage in the surface color with a floor shadow, beside a narrower text column',
    form: '**a form in the first screen**: a card with an email field and the main action beside the text; the field is checked on sending and says what is wrong',
    type: '**big type only**: a very large headline with no picture, the keys under it',
    video: '**video**: a 16:9 poster frame (a still of the video) with a round play key in the middle and its length in a corner; the key opens the player (a dialog with play and pause) and never plays on its own'
  };
  var HERO_MEDIA_TEXT = {
    shot: 'the page\'s own picture (a product shot, a screen of the app)',
    shapes: 'decorative shapes in the identity\'s primary and secondary colors (no photo)',
    none: 'no picture'
  };
  var HERO_TRUST_TEXT = {
    none: 'nothing',
    logos: 'a strip of customers\' names under a short title, in muted text',
    rating: 'a rating line: five stars (with a name for a screen reader) and the score with the number of reviews'
  };
  // The ready sections (part B): each block's variant in words.
  var SECTION_TEXT = {
    features: { grid: 'cards in a grid, each with an icon, a title and a line', list: 'a two-column list with an icon beside each title and line', alternating: 'rows whose text and picture change sides from one row to the next' },
    testimonials: { cards: 'quote cards in a grid (the quote, the name and the role, an initial)', quote: 'one quote at a time, large, with previous and next keys and a dot for each (the current one `aria-current`)', video: 'video reviews: poster frames with a play key each and the name under them (the key opens the player)' },
    faq: { accordion: 'an accordion: each question a button with `aria-expanded` and `aria-controls`, its answer hidden until opened', 'two-column': 'two columns with every answer shown (a definition list)' },
    pricing: { cards: 'plan cards (the featured one marked) with the monthly price and, under it, the price when paid yearly', table: 'a table with the plans as columns, the price row, a row per feature (a check or a dash, with words for a screen reader) and the keys', toggle: 'plan cards with a monthly / yearly switch (two buttons with `aria-pressed`) that changes the prices, the old price struck through' },
    stats: { counters: 'big numbers that count up the first time they come into view (shown at their value at once under reduced motion; a screen reader hears the final value)', inline: 'one line of numbers and their labels between two rules' },
    logos: { strip: 'a still row of names', marquee: 'a strip that moves its names slowly in a loop, with a pause key, stopping on hover and focus and standing still under reduced motion' },
    cta: { band: 'a full-width band in the primary color, its text and keys in the band\'s colors', card: 'a centered card in the surface color' },
    team: { grid: 'cards with a round avatar, the name and the role', list: 'a list of rows: avatar, name and role' },
    gallery: { grid: 'equal tiles in a grid with a caption under each', masonry: 'tiles of varied heights in columns (masonry)' },
    contact: { form: 'the form (name, email, message, checked on sending) with the contact details under it', split: 'the details, a map placeholder and the opening hours beside the form' },
    compare: { table: 'a comparison table (a check or a dash with words for a screen reader)', 'before-after': 'two pictures one over the other with a slider between them: a range input the arrow keys move, named for what it compares; the after picture shows from the line to the end side of the reading direction' },
    guarantee: { badge: 'a round seal with the number of days beside the promise', banner: 'a banner with a shield icon, the promise and its line, a stripe on the start side in the success color' }
  };

  // The store and payment (part C) in words.
  var CARD_TEXT = {
    classic: '**classic**: a framed card (the picture, the department, the name, the rating, the price and an "Add to cart" key under it)',
    minimal: '**minimal**: no frame; the picture, the name and the price, the "Add to cart" key showing under the pointer and on keyboard focus (always shown on a touch screen)',
    overlay: '**the name over the picture**: the details on a solid panel in the background color laid over the bottom of the picture (never text straight on the picture)',
    list: '**a row**: a small picture beside the details, the key at the end; a product listing shows as a list by default (with a grid / list switch)'
  };
  var RATING_TEXT = {
    stars: 'five stars filled to the score (the warning color on the border color), then the score and the number of reviews',
    number: 'one star, the score and the number of reviews: `\u2605 4.6 (128)`'
  };
  var CART_TEXT = {
    drawer: 'a **side panel** from the end side of the reading direction (a modal dialog: the focus moves in and stays, Esc and a click outside close it), with the pieces, their quantities, the total and the checkout key; the cart page stays one click away',
    page: 'its **own page**: the cart key and "View the cart" go straight to it (the pieces, the promo code, the summary with the VAT line, the checkout key)'
  };
  var CHECKOUT_TEXT = {
    steps: '**in steps**: address \u2192 shipping \u2192 payment \u2192 review, a numbered step bar (the current step `aria-current="step"`), Back and Next keys; each step is checked before the next, and the step\'s heading takes the focus',
    'one-page': '**on one page**: the address, the shipping and the payment one under the other, each with its heading, and one "Place order" key that checks the address, then the card\'s format, and places the order (the first wrong field takes the focus)'
  };
  var PAY_TEXT = {
    mada: 'mada (its name in a neutral badge)',
    applepay: 'Apple Pay (its name in a neutral badge)',
    stcpay: 'STC Pay (its name in a neutral badge)',
    visa: 'Visa (its mark)',
    mastercard: 'Mastercard (its mark)',
    cod: 'cash on delivery (in words, with its fee shown before the order is placed)'
  };

  /* The marks of Visa and Mastercard. Most icon sets have neither (a builder searched lucide for them and drew their
     own), so DESIGN.md names the two the preview draws (brands.js, whose choice this repeats: a test holds the two
     together) and, where they are not in the identity's own set, holds them: Tabler Icons, MIT. */
  var CARD_MARKS = {
    visa: '<path d="m21 15l-1-6l-2.5 6M9 15l1-6M3 9h1v6h.5L7 9m9 .5a.5.5 0 0 0-.5-.5h-.75c-.721 0-1.337.521-1.455 1.233l-.09.534A1.06 1.06 0 0 0 14.25 12a1.06 1.06 0 0 1 1.045 1.233l-.09.534A1.476 1.476 0 0 1 13.75 15H13a.5.5 0 0 1-.5-.5M18 14h2.7"/>',
    mastercard: '<path d="M11 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0"/><path d="M12 9.765a3 3 0 1 0 0 4.47"/><path d="M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>'
  };
  function cardMarks(id) {
    var c = id.extensions.site && id.extensions.site.commerce;
    var list = c ? c.payments.filter(function (p) { return hasOwn(CARD_MARKS, p); }) : [];
    if (!list.length) return null;
    var i = id.extensions.icons;
    var own = i.library === 'tabler' || i.library === 'mingcute';
    var names = list.map(function (p) {
      return '`' + (i.library === 'mingcute' ? 'mingcute:' + p + (i.fill === 'filled' ? '-fill' : '-line') : 'tabler:brand-' + p) + '`';
    });
    return { list: list, own: own, names: names };
  }
  function cardMarkLines(id) {
    var m = cardMarks(id);
    if (!m) return [];
    var many = m.list.length > 1;
    if (m.own) return ['- **Card marks:** ' + m.names.join(' and ') + ', from the identity\'s own icon set, in the text color, beside the name for a screen reader.'];
    return [
      '- **Card marks:** ' + (many ? 'these two' : 'this one') + ' (' + m.names.join(' and ') + ', Tabler Icons, MIT), in the text color, with the name for a screen reader. ' + (many ? 'They come' : 'It comes') + ' from there whatever the icon set, so do not look for ' + (many ? 'them' : 'it') + ' in the identity\'s, and do not draw another:',
      '',
      '```html'
    ].concat(m.list.map(function (p) {
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + CARD_MARKS[p] + '</svg><!-- ' + p + ' -->';
    }), ['```', '']);
  }

  function commerceSection(id) {
    var c = id.extensions.site.commerce;
    var tpl = id.selections.commerce && id.selections.commerce.template;
    var out = ['### Store and payment (`' + tpl + '`)', ''];
    out.push('- **Classes:** `.hw-product` with `data-card` (`.hw-product-pic`, `.hw-product-body`, `.hw-product-name`, `.hw-product-price`, `.hw-product-add`), `.hw-rating` with `data-rating`, `.hw-pays` (a list of `.hw-pay` badges), `.hw-install` (the pay-later line) and `.hw-invoice` with `data-invoice`.');
    out.push('- **Product card:** ' + CARD_TEXT[c.productCard] + '. The whole card is not one link: the picture and the name open the product, the add key adds it, the wishlist key says `aria-pressed`.' + (id.extensions.blueprint ? '' : ' A discount mark on it: `danger` fill, `surface` text.'));
    out.push('- **Rating:** ' + RATING_TEXT[c.rating] + '; a screen reader hears one sentence ("Rated 4.6 out of 5 from 128 reviews").');
    out.push('- **Cart:** ' + CART_TEXT[c.cart] + '.');
    out.push('- **Checkout:** ' + CHECKOUT_TEXT[c.checkout] + '. Each shipping method shows its price and the day it arrives; the summary beside it lists the pieces, the shipping, any fee, the total and the 15% VAT it includes.');
    out.push('- **Payment methods:** ' + (c.payments.length ? c.payments.map(function (p) { return PAY_TEXT[p]; }).join(', ') : 'none listed (the page says how to pay)') + '. The card form checks only the format; the real payment goes through a certified payment gateway. Never redraw or imitate the logos of mada, Apple Pay, STC Pay, tabby or tamara, and never invent their brand colors: in the real product use each provider\'s official assets and guidelines.');
    cardMarkLines(id).forEach(function (l) { out.push(l); });
    out.push('- **Pay later:** ' + (c.installments === 'none' ? 'none.' : 'a line under the product\'s price: "Or split it into 4 interest-free payments of SAR \u2026 with ' + (c.installments === 'both' ? 'tabby or tamara' : c.installments) + '" (in Arabic \u00ab\u0623\u0648 \u0642\u0633\u0651\u0645\u0647\u0627 \u0639\u0644\u0649 ' + (id.extensions.numerals === 'arab' ? '\u0664' : '4') + ' \u062f\u0641\u0639\u0627\u062a \u0628\u0640 \u2026\u00bb), the amount in the identity\'s money format, the provider\'s name in words; at the checkout it is a way to pay named with the provider. Follow the provider\'s own widget and wording in the real product.'));
    out.push('- **Invoice:** ' + (c.invoice === 'vat' ? 'the look of a **simplified tax invoice** (Saudi Arabia): the seller\'s name and VAT number, the invoice number, the date and time, the lines, the total before VAT, the VAT amount (15%), the total with VAT, and a QR code. **A real e-invoice must follow the ZATCA (Fatoora) rules and be produced by a certified e-invoicing solution**, which also makes the QR code; a page may show its look but never draws a QR code of its own that claims to scan.' : 'a **simple receipt**: the store, the invoice number, the date, the lines and the total. If the business is registered for VAT, a real e-invoice must follow the ZATCA (Fatoora) rules and be produced by a certified e-invoicing solution.'));
    out.push('- **Also:** order tracking by number (a step timeline, the current step `aria-current="step"`), a wishlist, one promo code field whose success and error are announced (`role="status"` / `role="alert"`), and amounts in the identity\'s money format everywhere.');
    out.push('');
    return out;
  }

  function heroSection(id) {
    var h = id.extensions.site.hero;
    var tpl = id.selections.hero && id.selections.hero.template;
    var out = ['### First screen (`' + tpl + '`)', ''];
    out.push('- **Classes:** `.hw-hero` with `data-layout`, `data-align`, `data-media`, `data-cta`, `data-trust`; inside, `.hw-hero-text` (`.hw-hero-kicker`, the `<h1>` `.hw-hero-title`, `.hw-hero-lead`, `.hw-hero-actions`, `.hw-hero-trust`) and `.hw-hero-media`.');
    out.push('- **Layout:** ' + HERO_LAYOUT_TEXT[h.layout] + '.');
    out.push('- **Text:** aligned ' + (h.align === 'center' ? 'to the **center**' : 'to the **start** of the reading direction') + '. **Picture:** ' + HERO_MEDIA_TEXT[h.media] + '.');
    out.push('- **Keys:** ' + (h.cta === 'one' ? '**one** main action (the identity\'s button)' : '**two**: the main action (the identity\'s button) and a quieter second one (a link or a secondary button)') + '. **Under the keys:** ' + HERO_TRUST_TEXT[h.trust] + '.');
    out.push('- The page has one `<h1>`, in the first screen; it stacks into one column on a phone and nothing in it scrolls sideways.');
    out.push('');
    return out;
  }

  function sectionsSection(id) {
    var x = id.extensions.site.sections;
    var own = siteMotionOf(id);
    var tpl = id.selections.sections && id.selections.sections.template;
    var out = ['### Ready sections (`' + tpl + '`)', ''];
    out.push(
      'Blocks a page uses where it has the content for them; each is a `<section class="hw-sec hw-sec--<block>">` with an `<h2>` that names it.' +
        // 2026-12-22: a page that is the block (a Contact us page) had two descriptions, this one and its own layout's.
        (layoutParts(id) && id.extensions.blueprint
          ? ' They are for a page that shows the block among others (the home page). A screen under "Screens" that is itself the block (Contact us, Pricing, the work, the testimonials) takes the layout written under that screen instead.'
          : '')
    );
    out.push('');
    Object.keys(SECTION_TEXT).forEach(function (k) {
      out.push('- **' + k.charAt(0).toUpperCase() + k.slice(1) + ' (`' + x[k] + '`):** ' + ((own && own.sectionText(id.extensions, k, x[k])) || SECTION_TEXT[k][x[k]]) + '.');
    });
    // With the website's own motion (phase 9) the numbers have names, and an identity without motion reveals nothing.
    if (own) out.push('- **Coming into view:** ' + own.revealText(id.extensions));
    else out.push('- **Coming into view:** ' + (x.reveal === 'none' ? 'sections are simply there (no reveal).' : 'each section ' + (x.reveal === 'rise' ? 'fades in and rises by a few `--motion-distance`' : 'fades in') + ' once, the first time it comes into view, with `--motion-duration-slow` and `--motion-ease-enter`; never under reduced motion, and never hiding content from a screen reader.'));
    // The scroll story (phase 9, batch 2); an identity made before it says nothing.
    if (own && x.story) out.push('- **Scroll story:** ' + own.storyText(id.extensions));
    out.push('- **Exit offer:** ' + (x.exitOffer === 'once' ? 'a dialog (`role="dialog"`, `aria-modal="true"`, a title, a discount code, a main key and a quiet "No, thanks") shown **once** per visit when the pointer leaves the page through its top edge; Esc and a click outside close it, the focus goes to its main key and stays inside. Never on a phone page load, never over another dialog.' : 'none.'));
    out.push('- A long page may add a sticky in-page nav under the header (`.hw-secnav`, a `<nav aria-label>` of buttons) that scrolls to each section and marks the one being read with `aria-current="true"`.');
    out.push('');
    return out;
  }

  function websiteSection(id) {
    var ext = id.extensions;
    var comp = ext.components;
    var site = ext.site || {};
    var own = siteMotionOf(id); // the website's own motion (phase 9)
    var looks = partLooks(id); // null for an identity made before the parts' code: its lines stay as they were
    var out = ['## Website', ''];
    out.push('The header, the footer and the extras of a website or a landing page. Build them with the classes below; the look comes from the identity\'s tokens, and every part uses logical properties.');
    out.push('');
    if (comp.header) {
      var hd = site.header || {};
      out.push('### Header and menu (`' + comp.header + '`)');
      out.push('');
      out.push('- **Classes:** `.hw-header` (the bar), `.hw-brand` (the logo, a link home), `.hw-nav` with `.hw-nav-link` (the current page carries `aria-current="page"`; a section of a one-page site `aria-current="true"`), `.hw-header-actions` (search, language, account, cart, the main action), `.hw-menu-btn` (the menu key) and `.hw-drawer` (the menu on a phone).');
      var hl = looks && HEADER_LOOK[comp.header];
      if (hl) out.push('- **Look:** ' + hl.bar + '. **Links:** ' + hl.links + '. **The open menu:** ' + hl.menu + '.');
      if (hd.sticky) out.push('- **While scrolling:** ' + STICKY_TEXT[hd.sticky] + '.');
      if (own) out = out.concat(own.headerLines(ext));
      if (hd.mobileMenu)
        out.push('- **' + (hl && hl.always ? 'The menu:** at every width the links are in the menu key, which opens ' : 'On a phone:** below about 44rem the links fold into the menu key, which opens ') + MENU_TEXT[hd.mobileMenu] + '. The menu is a modal dialog (`role="dialog"`, `aria-modal="true"`): the key says `aria-expanded`, the focus moves to the first link and stays inside, Esc and a tap outside close it and give the focus back to the key; a link to a part of the same page closes it and leaves the focus at that part, not at the key.');
      out.push('- **Accessibility:** the header is a `<header>` with a `<nav aria-label>`; every key is a real button or link with a name; the menu key\'s icon is decorative; focus stays visible on every key.');
      out.push('');
    }
    if (comp.footer) {
      out.push('### Footer (`' + comp.footer + '`)');
      out.push('');
      out.push('- **Classes:** `.hw-footer`, `.hw-footer-cols` with one `.hw-footer-col` per column (a title and a `.hw-footer-links` list), and `.hw-footer-bottom` (the rights line, the legal links and back to top).');
      if (looks && FOOTER_LOOK[comp.footer]) out.push('- **Look:** ' + FOOTER_LOOK[comp.footer].text + '.');
      out.push('- **Content:** keep the site\'s own columns and links; add a newsletter, contact and opening hours, or a trust row only where the template draws them. A trust row shows the commercial registration number and the VAT number as plain text lines, and the accepted payment methods: mada, Apple Pay and STC Pay as their names in neutral badges, Visa and Mastercard as their marks' + (cardMarks(id) ? ' ("Store and payment" below)' : ', if the project has them') + '; in the real product use each provider\'s official assets and guidelines, never a redrawn look-alike or an invented brand color.');
      out.push('- **Accessibility:** the footer is a `<footer>`; each list has a heading; link text says where it goes; columns stack into one on a phone.');
      out.push('');
    }
    var x = site.extras;
    if (x) {
      out.push('### Site extras (`' + (id.selections['site-extras'] && id.selections['site-extras'].template) + '`)');
      out.push('');
      out.push('- **WhatsApp key:** ' + (x.whatsapp === 'none' ? 'none.' : WHATSAPP_TEXT[x.whatsapp] + ', fixed at the bottom on the end side of the reading direction (the left in Arabic, the right in English), named "Chat with us on WhatsApp"; it opens the chat with the business\'s number (`https://wa.me/<number>`). Use WhatsApp\'s official brand assets and guidelines in the real product.'));
      out.push('- **Announcement bar:** ' + (x.announce === 'none' ? 'none.' : ANNOUNCE_TEXT[x.announce] + '.'));
      out.push('- **Cookie notice:** ' + (x.cookies === 'none' ? 'none.' : COOKIES_TEXT[x.cookies] + ', shown once the visitor scrolls a little (never covering the page when it opens), a region (`role="region"` with a name) with "Accept" and "Necessary only" keys of equal weight; the answer is kept and the notice does not come back.'));
      out.push('- **Language key:** ' + (x.language === 'short' ? 'short: `EN` on an Arabic page, `AR` on an English page' : 'the language\'s own name: `English` on an Arabic page, `\u0627\u0644\u0639\u0631\u0628\u064a\u0629` on an English page') + ', with `lang` on the word and a visually hidden description; its accessible name keeps the visible words.');
      out.push('- **Back to top:** ' + (x.toTop === 'button' ? 'a round floating key above the WhatsApp key, shown after the visitor scrolls about one screen, that scrolls back to the top.' : 'none (the footer may still have a "back to top" link).'));
      out.push('- **Action bar on phones:** ' + (x.stickyCta === 'mobile' ? 'below about 40rem, a bar fixed at the bottom with the page\'s main action (the identity\'s button), above the safe area; it never covers a form field being typed into, nor what the Tab key brings to the bottom (`scroll-padding-block-end` with its height).' : 'none.'));
      out.push('- Floating keys sit in the page\'s layer above the content and below dialogs; while the cookie notice asks, the floating keys wait behind it.');
      out.push('');
    }
    if (site.hero) out = out.concat(heroSection(id));
    if (site.sections) out = out.concat(sectionsSection(id));
    if (site.commerce) out = out.concat(commerceSection(id));
    return out;
  }

  /* ---------- Mobile apps (add-ons batch 6) ---------- */

  var PLATFORM_TEXT = {
    ios: '**iOS**: follow Apple\'s Human Interface Guidelines. Build with the system\'s own components (the navigation bar, the tab bar, sheets, alerts, lists, switches) so they behave as people expect, in the identity\'s colors and fonts',
    android: '**Android**: follow Material Design 3 (m3.material.io). Build with Material components (the top app bar, the navigation bar, sheets, dialogs, lists, switches, the floating action button), their color roles taken from the identity: primary and secondary containers from the identity\'s ramps (tone 100 on light, 800 on dark, their text at the identity\'s contrast level), surface containers as the identity\'s background tinted toward its primary, and the inverse surface for snackbars',
    unified: '**unified**: the identity\'s own look on both systems, neither Apple\'s nor Google\'s: the identity\'s radii, borders, buttons and form fields, the same screens on iOS and Android. Keep each system\'s behavior all the same: the back gesture and the Android back key, the system\'s permission dialogs and keyboard, safe areas'
  };
  var NAV_TEXT = {
    tabbar: 'a **tab bar** at the bottom with 3 to 5 destinations (an icon and a short label each; the current one marked and `aria-current` / selected for assistive technology); on Android the navigation bar with a pill behind the active icon',
    'tabbar-fab': 'a **tab bar** at the bottom and a **floating action key** for the main action (one per screen, an icon with a name for assistive technology; extended with its label when there is room). On iOS it is a round key beside the tab bar',
    drawer: 'a **navigation drawer**: the menu key at the start of the top bar opens it from the start side; it is modal (the focus moves in and stays, Esc, the back key or a tap outside close it, the focus returns to the menu key); the current destination is marked',
    'top-tabs': '**tabs under the top bar**: one row of 2 to 5 tabs (`role="tablist"`, arrow keys move), the current one underlined; the content below swipes between them'
  };
  var HEADER_TEXT = {
    large: 'a **large title** at the top of the page that shrinks into the bar as the page scrolls (iOS large titles; Material\'s large top app bar)',
    inline: 'the title **in the bar** (centered on iOS, at the start on Android)',
    centered: 'the title **centered in the bar** on both systems'
  };
  var SHEET_TEXT = {
    half: '**half the screen** first, growing to the full height from its handle or a drag up (iOS detents medium and large; Material\'s standard bottom sheet)',
    full: '**full height**, under the status bar',
    card: 'a **floating card** with a margin all around and the corners rounded on every side'
  };
  var LIST_TEXT = {
    inset: '**grouped in rounded blocks** inset from the edges (iOS inset grouped; on Android a list in a rounded container)',
    plain: '**full width**, rows divided by thin lines',
    cards: '**a card per row**, with space between the cards'
  };
  var HAPTIC_TEXT = {
    none: '**none**',
    light: '**light**: only for a selection that changes (a switch, a segmented control, a picker) and for success',
    rich: '**rich**: also a light impact on the main keys, on revealing row actions and on refreshing, and a warning before a destructive confirmation'
  };
  var ICON_TEXT = {
    gradient: 'a **gradient** from the primary color to the secondary, the glyph in white or black, whichever reads better',
    flat: 'the **primary color** flat, the glyph in white or black, whichever reads better',
    'glyph-on-color': 'the glyph in a **deep tone of the primary on a soft tone** of it',
    letter: 'the brand\'s **first letter** in the heading font on the primary color',
    outline: '**lines**: the glyph and a thin inner ring in a deep tone of the primary on a light ground'
  };
  var SPLASH_TEXT = {
    logo: 'the app icon centered on the background color',
    'brand-fill': 'the brand color filling the screen with the glyph in white or black',
    shapes: 'soft shapes of the primary and secondary colors behind the icon (iOS; Android 12 and later show the icon on the background color only)'
  };

  function mobileSection(id) {
    var app = id.extensions.app;
    var sel = function (e) {
      return id.selections[e] && id.selections[e].template;
    };
    var out = ['## Mobile app', ''];
    out.push('How the phone app looks and behaves. Every screen respects the safe areas (the status bar, the camera cut-out, the home indicator or gesture bar), mirrors in right-to-left (navigation, back arrows, swipe directions) and scales with the system text size.');
    out.push('');
    var s = app.shell;
    if (s) {
      out.push('### Mobile shell (`' + sel('mobile-shell') + '`)');
      out.push('');
      out.push('- **Platform:** ' + PLATFORM_TEXT[s.platform] + '.');
      out.push('- **Navigation:** ' + NAV_TEXT[s.nav] + '.');
      out.push('- **Screen title:** ' + HEADER_TEXT[s.header] + '; a pushed screen has a back key at the start (pointing to the start, so to the right in Arabic).');
      out.push('- **Sheets:** ' + SHEET_TEXT[s.sheet] + '. A sheet is modal: it has a drag handle and a close key, the focus moves in and stays, Esc, the back key and a tap on the dimmed screen close it, and the focus returns to the key that opened it.');
      out.push('- **Lists:** ' + LIST_TEXT[s.list] + '; a row is at least the touch target high, with the main text, a secondary line and a value or a chevron at the end.');
      out.push('- **Swipe actions:** ' + (s.swipe === 'on' ? 'on: swiping a row toward the start reveals its actions at the end (a destructive one last, in the danger color, asking before it deletes, or with an undo). Every action is also reachable without the gesture: a menu key on the row and the accessibility actions (iOS `accessibilityCustomActions`, Android `AccessibilityAction`).' : 'off: row actions are in the row\'s menu key or on its own screen.'));
      out.push('- **Pull to refresh:** ' + (s.refresh === 'on' ? 'on, for lists that change (orders, messages, transactions): the system\'s refresh indicator, and a refresh key or menu item for those who do not drag.' : 'off: lists refresh by themselves, or from a key.'));
      out.push('- **Haptics:** ' + HAPTIC_TEXT[s.haptics] + '.' + (s.haptics === 'none' ? '' : ' Use the system\'s feedback (iOS `UISelectionFeedbackGenerator`, `UIImpactFeedbackGenerator`, `UINotificationFeedbackGenerator`; Android `View.performHapticFeedback`); in a web app `navigator.vibrate` only where it exists. Never the only signal, and none when the system turns haptics off.'));
      out.push('- **Touch targets:** at least **' + s.touch + (s.touch === '44' ? ' points' : 'dp') + '** square for every key, with at least 8 between targets (Apple asks 44 points, Material 48dp).');
      out.push('');
    }
    var ic = app.icon;
    if (ic) {
      var c = id.tokens.color.light;
      out.push('### App icon (`' + sel('app-icon') + '`)');
      out.push('');
      out.push('- **Icon:** ' + ICON_TEXT[ic.icon] + ' (primary `' + c.primary + '`, secondary `' + c.secondary + '`)' + (ic.icon === 'letter' ? '' : '; the glyph is the **' + ic.glyph + '** icon of the **' + id.extensions.icons.library + '** set') + '. No words, photos or fine detail: it must read at 29 points.');
      out.push('- **Sizes:** iOS: one **1024 \u00d7 1024 px** square image for the App Store and the device, with no transparency and no rounded corners (the system draws the rounded shape), plus the dark and tinted versions iOS asks for. Android: an **adaptive icon** of two layers of **108 \u00d7 108 dp**, a foreground and a background; only the inner **72 \u00d7 72 dp** (the safe zone) shows through the device\'s mask, so keep the glyph inside it (inside the central 66dp to be safe with every mask shape), plus a monochrome layer for themed icons and a **512 \u00d7 512 px** icon for Google Play.');
      out.push('- **Export them from the real design tool** (the project\'s design file) at these sizes; do not draw the store icons in code. The previews in this identity are a guide to the look only.');
      out.push('- **Splash screen:** ' + SPLASH_TEXT[ic.splash] + '. iOS: a launch screen in Info.plist (`UILaunchScreen`) or a storyboard, with no text that needs translating. Android: the SplashScreen API (Android 12 and later), the icon on `windowSplashScreenBackground`. It stays only while the app loads: never a timed delay.');
      out.push('- **Notifications:** ' + (ic.notification === 'rich' ? '**rich**: the app\'s name, the title and the text, a picture (iOS a notification attachment; Android `BigPictureStyle`) and up to three action keys with short verbs' : '**standard**: the app\'s name, the title and the text, and a tap opens the right screen') + '. On Android the small notification icon is the glyph as a single-color silhouette.');
      out.push('');
    }
    var f = app.flows;
    if (f) {
      out.push('### App flows (`' + sel('app-flows') + '`)');
      out.push('');
      out.push('The core screens around the app\'s own: the first launch, permissions, sign-in, the paywall, the rating, offline and updates. Each keeps to the platform\'s rules below.');
      out.push('');
      out.push('- **Welcome:** ' + WELCOME_TEXT[f.welcome] + '. Shown once, on the first launch, with a skip key; it never stands between the person and an app that already works.');
      out.push('- **Permissions:** ' + PERMISSION_TEXT[f.permissions] + '. **Ask for a permission only when it is needed, and explain why first**, in the app\'s own words; then the system\'s own dialog (iOS: the purpose string in Info.plist, such as `NSLocationWhenInUseUsageDescription`; Android: `requestPermissions`, with the rationale when `shouldShowRequestPermissionRationale` says so). A refusal never blocks the rest of the app; asking again later points to the settings.');
      out.push('- **Biometric sign-in:** ' + BIO_TEXT[f.biometric] + ', through the system\'s own prompt and its own symbols (iOS LocalAuthentication, Android BiometricPrompt). **It always has a fallback**: the passcode or the password, one tap away. The biometric data stays on the device; the app keeps only a key in the Keychain or the Android Keystore.');
      out.push('- **Paywall:** ' + PAYWALL_TEXT[f.paywall] + '. **It states the price and the period** of every plan (and any free trial and what follows it), **how to cancel** (in the App Store or Google Play subscription settings), and has **Restore purchases**, the terms and the privacy policy, and a close key that is easy to find. Purchases go through StoreKit or Google Play Billing.');
      out.push('- **Rating:** ' + ASK_RATING_TEXT[f.rating] + ' in the app first, **only after a good moment** (an order picked up, a task done), never on launch, and **rarely** (once a version at most). A good answer leads to **the platform\'s own prompt** (iOS `requestReview`, Android the In-App Review API), named in words ("Rate us in the store"), never a store logo; a poor one asks what to improve, in the app.');
      out.push('- **Offline:** ' + OFFLINE_TEXT[f.offline] + ', with a retry key; what was saved stays readable, and an action that needs the network says so and waits.');
      out.push('- **Update:** ' + UPDATE_TEXT[f.update] + '. The key opens the store (Android in-app updates, flexible or immediate; iOS the App Store page).');
      out.push('');
    }
    return out;
  }

  /* ---------- Tablet apps (catalog plan, phase 7) ---------- */

  function tabletSection(id) {
    var shell = id.extensions.app && id.extensions.app.shell;
    var droid = shell && shell.platform === 'android';
    var mod = droid ? 'Ctrl' : '\u2318';
    var out = ['## Tablet app', ''];
    out.push('The same app on a big screen: not a phone screen stretched, but columns side by side. It runs upright and on its side, full screen or in a part of the screen beside another app, with fingers, a keyboard, a mouse or trackpad, and a pencil. Everything in "Mobile app" (when present) still holds; this section adds what a tablet needs.');
    out.push('');
    out.push('- **Layout by width, not by device:** lay the screen out by the width the app has now (iOS size classes: regular or compact width; Android window size classes: compact under 600dp, medium 600\u2013840dp, expanded over 840dp), never by "is it an iPad". The same app gets a compact width in a narrow Split View or Slide Over window, and must then look like the phone app.');
    out.push('- **Navigation:** ' + (droid ? 'a **navigation rail** at the start side on medium width, the **navigation drawer** kept open on expanded width (Material 3), the bottom navigation bar only on compact width' : 'a **sidebar** at the start side (iPadOS `UISplitViewController`, SwiftUI `NavigationSplitView` with a sidebar) that the person can hide with its key; the tab bar only on compact width') + '. The current destination is marked and carries `aria-current` (or the platform\'s selected trait).');
    out.push('- **List and details side by side (split view):** a collection (messages, notes, patients, deals) shows its list in one column and the open item beside it; choosing a row opens it in the next column without leaving the list, and the selection stays visible. On compact width the columns fold back into a list that pushes the item, with a back key.');
    out.push('- **Popovers, not bottom sheets:** a menu or a small choice opens in a **popover** next to the key that opened it (iOS `popover`, Material menus); a form opens as a **form sheet** in the middle of the screen (UIKit `.formSheet`, SwiftUI `.presentationSizing(.form)` on the sheet, a Material dialog), not a sheet across the whole width. On compact width they become the phone\'s sheets. They are modal: the focus moves in and stays, Esc and a tap outside close them, and the focus returns to the key that opened them.');
    out.push('- **Keyboard:** every main action has a shortcut with ' + mod + ' (new, search, delete, undo with ' + mod + ' Z, redo, the next and previous item), declared to the system so it lists them (iOS `UIKeyCommand` or SwiftUI `.keyboardShortcut`, listed when \u2318 is held; Android `KeyboardShortcutGroup`, listed with Meta /). Tab and the arrows move through the screen, Return opens, Esc closes; the focus is always visible.');
    out.push('- **Pointer:** rows and keys answer the mouse or trackpad (iPadOS pointer effects: a hover highlight and lift; Material hover state layers), a secondary click opens the same actions as a long press (a context menu), and drag and drop works between the app\'s columns and with other apps where it makes sense.');
    out.push('- **Pencil (where the app draws or writes):** draw with the pencil and scroll with a finger; pressure and tilt shape the line; the tools (pen, marker, eraser, lasso, colors, undo and redo) sit in a floating toolbar; Scribble (iPadOS) or handwriting input (Android) writes into text fields. Nothing needs the pencil that a finger cannot do.');
    out.push('- **Multitasking and orientation:** the app supports every orientation and resizing (iPadOS: all four orientations and multitasking; Android: resizable, no fixed orientation), keeps its state through a resize or a rotation, and never letterboxes. A line of text is never wider than about 70 characters: on a wide column the text gets a measure and the space goes to the margins.');
    out.push('- **Touch targets:** the same as the phone (at least 44 points or 48dp); denser rows only for the pointer.');
    out.push('');
    return out;
  }

  /* ---------- Points of sale and kiosks (catalog plan, phase 7, batch 2) ---------- */

  function posSection(id) {
    var vat = id.project.language !== 'en'; // an Arabic project: Saudi VAT and the ZATCA invoice
    var out = ['## Point of sale and kiosk', ''];
    out.push('Screens used standing, by touch, many times an hour: the cashier\'s screen on the counter (on its side, about 1366\u00d7768, with a card reader and a receipt printer beside it) and the self-service kiosk (upright, about 1080\u00d71920, with its own reader and printer). It is a web app that runs full screen in a locked browser (kiosk mode); every rule of the rest of this file still holds, and this section adds what a counter and a kiosk need.');
    out.push('');
    out.push('- **Touch at arm\'s length:** every key at least **56px** on the cashier\'s screen and **72px** on the kiosk, with at least 8px between keys; the main action (Pay, Add to order) the biggest key on the screen, and **the only one filled with the primary color**: a chosen category tab or a chosen option is marked with a border, a tint or a check, not the primary fill. Nothing depends on hover, a double tap, a long press or a swipe alone: every action is a visible key. A tap answers at once (the key\'s pressed state), even when the work behind it takes longer.');
    out.push('- **The order always in view:** on the cashier\'s screen the products (categories as tabs, then tiles with the name and the price) take the wide part and **the order stays in a column beside them**, with its lines, the quantity stepper on each line, and the totals and the Pay key fixed at its foot. On the kiosk the order is a bar at the bottom (the count, the total, "Review order") that opens the full order. Adding an item never hides the order; the tile shows how many are already in it.');
    out.push('- **Items with choices:** an item with choices (size, milk, extras, what to leave out) opens them in a dialog with each choice\'s added price, the line\'s total on the Add key, and the required choices chosen by default. An item that is sold out stays in its place, dimmed and marked "Sold out" in words, and cannot be added.');
    out.push('- **Prices and tax:** ' + (vat ? 'prices are shown **with VAT included** (15% in Saudi Arabia); the totals say the items\' sum, any discount, **the VAT included in it** (VAT = total \u00d7 15 \u00f7 115) and the total to pay, in the numbers font with tabular figures and the currency as the identity writes it.' : 'prices are shown as the law where the store is asks (with tax included or added at the end); the totals say the items\' sum, any discount, the tax and the total to pay, in the numbers font with tabular figures.') + ' Money is never rounded on the way: it is computed in the smallest unit (halalas, cents) and shown with two decimals only where they are not zero.');
    out.push('- **Payment steps:** Pay opens the methods (cash, card, phone wallets) as big choices. **Cash:** a number pad (in the calculator\'s order, 1 2 3 from the left, in Arabic too) and quick amounts (the exact total, then the next round notes), the amount received and **the change to give** in large type; the sale cannot finish while the amount is short. **Card and phone:** the screen says "Present the card at the reader" and the reader shows the amount; the states are **waiting, checking, approved, declined**, each said in words (`role="status"`), with Cancel while waiting and "Try again" or another method after a decline. Nothing is charged twice: the Pay key is disabled from the first tap until the answer.');
    out.push('- **The receipt:** after the payment, the receipt shows on the screen with "Print" and "New order"; ' + (vat ? 'in Saudi Arabia it is a **simplified tax invoice** (ZATCA e-invoicing): the seller\'s name and VAT number, the invoice number, the date and time, the lines, the VAT and the total, and the **QR code** the phase requires' : 'it carries what the law where the store is requires (the seller, the number, the date and time, the lines, the tax and the total)') + '. It is laid out for a narrow paper roll (58 or 80mm): one column, the store at the top, the totals in bold.');
    out.push('- **Working offline:** the connection drops at a counter. The bar says "Offline" in words with **how many sales are waiting**; sales go on (cash and an offline card mode if the provider allows it) and are kept on the device; when the connection returns they are sent in order and a message says how many were sent. Prices and products are kept on the device so the screen never empties.');
    out.push('- **Hold, clear and undo:** an order can be **held** (with a short label) and resumed from a list with a count; "Clear order" removes it at once with **Undo** for a few seconds, never a dialog for every line. Removing a line that was already sent (to the kitchen, to the customer) needs a reason.');
    out.push('- **The cashier\'s keyboard and scanner:** a barcode scanner types into the code field and ends with Enter, so the field keeps the focus between scans; shortcuts for the main actions (search, pay, new order) are shown next to their keys. The focus is always visible and the dialogs keep it inside until they close, then give it back.');
    out.push('- **The kiosk\'s attract screen:** when nobody uses it, the kiosk shows an **attract screen** (the brand, one offer, "Touch to start") and, on it, the choice of language. The first touch starts the order; there is no account and no sign-in to order.');
    out.push('- **The kiosk\'s idle timeout:** after about 30 seconds without a touch on any screen but the attract one, a dialog asks "Are you still there?" with a **countdown** (about 20 seconds, said in words and shown as a ring) and two keys, "Continue" and "Start over". When it ends, the order is **cleared** and the attract screen returns, so the next person never sees the last one\'s order, phone number or name.');
    out.push('- **Reach and readability (kiosk):** one key, always visible, moves the content to the **lower part of the screen** so it can be reached from a wheelchair (and a short person), and makes the text larger; a second press undoes it. The language can be changed on any screen. Text is never smaller than 18px on the kiosk.');
    out.push('- **The order number and the ticket:** a kiosk order ends with the **order number** in very large type on the screen and on the printed ticket, what to do next ("Watch the screen", "Take a table number"), and the attract screen a few seconds later.');
    out.push('- **Privacy at the counter:** a phone number or a name typed for loyalty is shown grouped and partly hidden once found; nothing personal stays on the screen after the sale.');
    out.push('');
    return out;
  }

  var EMAIL_FILES_TEXT = '`email-welcome.html` (welcome), `email-order.html` (order confirmation), `email-invoice.html` (tax invoice), `email-reset.html` (password reset) and `email-newsletter.html` (newsletter)';

  function emailSection(id) {
    var ar = id.project.language !== 'en';
    var out = ['## Email', ''];
    out.push('HTML email, read in Gmail (web and app), Outlook (Windows, Mac, Outlook.com and the phone apps), Apple Mail and iOS Mail, and the phone makers\' mail apps. Every rule of the rest of this file holds (colors, fonts, corners, spaces), but an email is not a web page: each mail app keeps only part of HTML and CSS, so this section adds how to write it. The pack has five ready emails next to this file, made from this identity: ' + EMAIL_FILES_TEXT + '.');
    out.push('');
    out.push('- **Start from a ready email:** every new email starts as a copy of the ready file closest to it, keeping its tables, its inline styles, its Outlook parts (the `<!--[if mso]>` comments) and its `<style>` block, and changing only the words and the rows. The words the sender fills in are `{{merge_tags}}`: rename them to the sending service\'s own form (for example `*|FNAME|*` or `{{first_name}}`).');
    out.push('- **Layout:** tables with `role="presentation"`, one column **600px** wide at most, in the middle; the widths in the `width` attribute and in the style; no flex, grid, `position` or `float`. Spaces are padding on the cells (never margins on blocks), in the spaces of "Shapes". Two columns at most, side by side on a computer; under 620px (one media query) they stack, the sides narrow to 16px, the main heading gets smaller and the key fills the width.');
    out.push('- **Styles on each element:** every style is written on the element itself (`style="..."`); some mail apps drop the `<style>` block, others keep it. The block holds only what cannot be inline: the phone rules, the dark mode and the fixes for the links a mail app adds to dates and numbers.');
    out.push('- **Fonts:** the identity\'s family first, then fonts every reader has (' + (ar ? '`Tahoma`, `Segoe UI`, `Arial` for Arabic' : '`-apple-system`, `Segoe UI`, `Helvetica`, `Arial`') + '). The family shows where the mail app loads web fonts (Apple Mail, iOS, some Android apps); Outlook for Windows and Gmail show the fallbacks, so the email must read well in them. Body text **16px**, small text never under **13px**, the main heading in the "Typography" sizes (smaller on a phone).');
    out.push('- **The key:** a link styled as the identity\'s button (its colors, padding and corners), at least **44px** high and **260px** wide on a computer; for Outlook for Windows the same key is drawn in VML (`v:roundrect`), as in the ready files. Never a picture of a key. One main key per email, saying what it does ("Track your order", not "Click here").');
    out.push('- **Dark mode:** the `color-scheme` meta and `:root { color-scheme }` say the email has both modes; `@media (prefers-color-scheme: dark)` gives each part (the `hw-*` classes of the ready files) the identity\'s dark colors, and the same rules under `[data-ogsc]` (text) and `[data-ogsb]` (backgrounds) catch the dark mode Outlook.com and the Outlook apps force. The Gmail app changes some colors itself: never a logo or a picture with dark text on a transparent background; give it its own background or use the brand\'s name in text, as the ready files do.');
    out.push('- **The subject and the preview text:** a subject of about 50 characters at most, and **preview text** (40 to 100 characters, hidden in the body right after `<body>`) that adds to the subject instead of repeating it; the hidden spaces after it keep the mail app from filling the preview with the body\'s first words.');
    out.push('- **Direction and language:** `lang` and `dir` on `<html>`, on the wrapper and on **every table**' + (ar ? ' (`dir="rtl"`, the text aligned to the right)' : '') + '; codes, email addresses, links and order numbers in a left-to-right island (`dir="ltr"`). Numbers in the identity\'s digits.');
    out.push('- **Pictures:** each with its `width` and `height`, `display: block`, a background color in the surface color and **words in `alt`** that say what it shows; a picture at twice its size for sharp screens (a 600px wide picture is a 1200px file), and the whole email under about 1MB. The email must read with **pictures blocked**: no words only in a picture, no key that is a picture.');
    out.push('- **Reading it with a screen reader:** the wrapper has `role="article"` and `aria-label` (the subject); one `h1`, headings in order; layout tables have `role="presentation"`; link words say where they go; the contrast of "Colors" holds in both modes.');
    out.push('- **Size:** the HTML under **100KB** (Gmail cuts a longer email and hides the rest behind "View entire message"); the ready files are about 13 to 20KB. Send a plain-text part with every email (the sending service makes it from the HTML).');
    out.push('- **Service and marketing emails:** a service email (order, invoice, password reset) says why it came and comes even after an unsubscribe. A marketing email (newsletter, offers) is sent only to people who agreed, has an **unsubscribe link that works in one step** and the one-click unsubscribe header (`List-Unsubscribe`, `List-Unsubscribe-Post`, set in the sending service), the preferences link, and the sender\'s address' + (ar ? ' and commercial registration number' : '') + '.');
    out.push('- **Security emails:** a password reset has a code and a link that **expire** (30 minutes) and work once, says the device, the approximate place and the time of the request, and says plainly what to do if it was not you and that the code is never asked for by phone. Never the password itself, and nothing personal in a link but its token.');
    out.push('- **The invoice:** ' + (ar ? 'in Saudi Arabia a **tax invoice** with the seller\'s name and VAT number, the invoice number and date, the lines, the total before VAT, the VAT (15%) and the total with it, and the **QR code** of ZATCA e-invoicing as a picture; the PDF is attached and linked.' : 'the seller, the invoice number and date, the lines, the tax and the total, as the law where the business is requires; the PDF is attached and linked.'));
    out.push('');
    return out;
  }

  /* ---------- Web apps (add-ons batch 7) ---------- */

  var SIDEBAR_TEXT = {
    full: 'a **side column** at the start side with an icon and a name for every destination, grouped under small headings; the current page is marked and carries `aria-current="page"`',
    rail: 'a **rail**: a narrow side column of icons only; each key is named (`aria-label`) and shows its name in a tip on hover and on keyboard focus; the current page carries `aria-current="page"`',
    collapsible: 'a **side column that folds**: icons and names; the menu key at the start of the top bar folds it to a rail of icons (`aria-expanded` on the key; the names then show in tips on hover and keyboard focus) and back; the current page carries `aria-current="page"`',
    top: '**no side column**: the destinations are links in the top bar beside the brand; the current page carries `aria-current="page"`'
  };
  var TOPBAR_TEXT = {
    search: 'a **search key** at the start of the top bar (it opens the command palette when there is one, or is a search field), then the save state, the notifications and the account at the end',
    breadcrumbs: '**breadcrumbs**: a `<nav aria-label>` with an ordered list of the path, each level a link and the current page last with `aria-current="page"` (the separator is decoration); the save state, the notifications and the account at the end',
    minimal: 'the **page title** only, then the save state, the notifications and the account at the end'
  };
  var NOTIFY_TEXT = {
    panel: 'a **panel** that opens under the bell key (`aria-expanded`), a list of the notifications with the unread ones marked, each one a link to what it is about, and "Mark all as read"; Esc and a click outside close it and give the focus back to the bell',
    page: 'a **page of their own**: the bell key opens it (and carries `aria-current="page"` there), with the unread ones marked and "Mark all as read"'
  };
  var SAVE_TEXT = {
    auto: '**automatic**: every change is saved as it is made; the top bar says so in a status line (`role="status"`): a small spinner and "Saving\u2026", then "Saved just now"; never a Save key',
    manual: '**a Save key**: changes wait until it is pressed (Ctrl+S and \u2318S too); while there are some, a dot and "Unsaved changes" stand beside the key, and leaving with unsaved changes asks first'
  };
  var UNDO_TEXT = {
    toast: 'deleting happens **at once**, and a message at the bottom says what went with an **"Undo" key** for about six seconds (the identity\'s toast; the key is reachable from the keyboard and the message is a status, not an alert)',
    none: '**a confirmation first**: a dialog (`role="alertdialog"`) names what will be deleted, the keys are Cancel and Delete (in the danger color), and nothing is deleted before Delete'
  };
  var OFFLINE_SHELL_TEXT = {
    banner: 'when the connection drops, **a banner** at the top of the page says so in words (`role="status"`): changes are kept on this device and sent when the connection is back, with how many are waiting; when it returns, a message says they were sent',
    none: 'no banner: the save state says "Waiting for a connection" with how many changes are waiting, and they are sent when the connection is back'
  };
  var PHONE_TABLE_TEXT = {
    cards: 'on a narrow screen (below about 34rem) **each row becomes a card**: the header row stays only for assistive technology and every cell shows its column\'s name before its value',
    scroll: 'on a narrow screen the table **scrolls sideways in its own box** (a focusable region with a name, so the arrow keys scroll it), the page itself never does'
  };

  function webAppSection(id) {
    var ext = id.extensions;
    var shell = ext.webApp && ext.webApp.shell;
    var table = ext.components.table;
    var sel = function (e) {
      return id.selections[e] && id.selections[e].template;
    };
    var out = ['## Web app', ''];
    out.push('How the web app is framed and behaves. Every part uses logical properties and mirrors in right-to-left; the looks come from the identity\'s tokens and recipes.');
    out.push('');
    if (shell) {
      out.push('### Web app shell (`' + sel('web-shell') + '`)');
      out.push('');
      out.push('- **Navigation:** ' + SIDEBAR_TEXT[shell.sidebar] + '. On a narrow screen (below about 34rem) the navigation moves into a **drawer** from the start side, opened by a menu key in the top bar: it is modal, the focus moves in and stays, Esc and the scrim close it and give the focus back to the key.');
      out.push('- **Top bar:** ' + TOPBAR_TEXT[shell.topbar] + '.');
      out.push('- **Density:** ' + (shell.density === 'compact' ? '**compact**: smaller paddings, rows and gaps (table rows about 32px), for people who work in the app all day; targets stay at least 24px' : '**comfortable**: the identity\'s spacing as it is (table rows about 44px)') + '.');
      out.push('- **Notifications:** ' + NOTIFY_TEXT[shell.notifications] + '. The bell key\'s name says how many are unread; the count on it is decoration.');
      out.push('- **Saving:** ' + SAVE_TEXT[shell.save] + '.');
      out.push('- **Deleting:** ' + UNDO_TEXT[shell.undo] + '.');
      out.push('- **Offline:** ' + OFFLINE_SHELL_TEXT[shell.offline] + '.');
      out.push('');
      out.push('### Keyboard');
      out.push('');
      if (shell.palette === 'on')
        out.push('- **Command palette:** **Ctrl+K** (and **\u2318K** on a Mac) opens it from anywhere in the app, and the search key opens it too (`aria-keyshortcuts`). It is a modal dialog with a search field (`role="combobox"`, `aria-expanded`, `aria-controls`, `aria-activedescendant`) over a list of commands (`role="listbox"`, options grouped under headings): typing filters, the up and down arrows choose, Enter runs the chosen command and closes it, Esc closes it, and the focus goes back where it was.');
      else out.push('- **Command palette:** none; the top bar\'s search is a plain search field.');
      if (shell.shortcuts === 'on')
        out.push('- **Shortcuts:** **?** (when not typing in a field) opens a dialog listing every shortcut: the app\'s own and the palette, Save, ? and Esc. Single-letter shortcuts never fire while typing, and a person can see them all from that dialog.');
      else out.push('- **Shortcuts:** no dialog of shortcuts; the app keeps only the standard ones (Esc, Enter, Tab).');
      out.push('- **Esc** closes what is open, the newest first (the tour, the palette, a dialog, a panel, the drawer), and the focus returns to the key that opened it. **Tab** stays inside a modal dialog. Every action reachable with the pointer (a drag, a swipe) has a keyboard way too.');
      out.push('');
      out.push('### Onboarding and the tour');
      out.push('');
      out.push('- **A checklist** of the first steps (a list with a progress bar, `role="progressbar"` with its value in words), each step a key that starts it, ticked when done, with a key to hide it. It never covers the page.');
      out.push('- **A spotlight tour** starts only from its key ("Start the tour"), never by itself on the first visit. Each step dims the page except a hole around what it shows, with a card (a modal dialog named by the step\'s title) that says "Step n of m" and has Back, Next (Finish on the last) and Skip; Esc skips, Tab stays in the card, the page under it is not clickable, and when it ends the focus goes back to the key that started it. A step whose target is hidden (in the drawer on a phone) points at the key that shows it.');
      out.push('');
    }
    if (table) {
      out.push('### Data tables (`' + table + '`)');
      out.push('');
      out.push('- **Classes:** `.hw-table` (a real `<table>` with a `<caption>`, visible or for assistive technology only), `.hw-th` (header cells with `scope="col"`), `.hw-tr` (rows; a selected row carries `aria-selected="true"`), `.hw-td` (cells), `.hw-table-bar` (the bulk actions bar), `.hw-table-empty` (the empty state) and `.hw-pager` (the pages).');
      out.push('- **Sorting:** a sortable column\'s header holds a button; the header carries `aria-sort` (`ascending`, `descending`, or `none` on the other sortable columns), and the caption says how the table is sorted. The arrow beside the name is decoration.');
      out.push('- **Filters and search:** filter chips as toggle buttons (`aria-pressed`, one at a time, "All" first) and a search field with a label; both filter the rows as they change and send the table back to its first page.');
      out.push('- **Selection:** a checkbox per row (named by the row) and one in the header for the page (mixed when some are chosen). While rows are chosen, the bulk actions bar (a region with a name) says how many (`role="status"`) and holds the actions and "Clear the selection".');
      out.push('- **Pages:** a `<nav aria-label>` with Previous, the page numbers (the current one with `aria-current="page"`, numbers in the identity\'s digits) and Next, and "Showing 1\u20135 of 12".');
      out.push('- **Empty and loading:** an empty table says so in words with what to do next (`role="status"`); while loading, skeleton rows stand in (`aria-busy="true"` on the table, the movement off under reduced motion).');
      out.push('- **Header:** the header row stays at the top while a long table scrolls (`position: sticky`).');
      var lay = (ext.webApp && ext.webApp.table) || { phone: 'scroll', stickyFirst: false };
      out.push('- **On a phone:** ' + PHONE_TABLE_TEXT[lay.phone] + '.' + (lay.stickyFirst ? ' The **first column stays** while the table scrolls sideways (`position: sticky; inset-inline-start: 0`, its cells filled so the rows pass under it).' : ''));
      out.push('- **Numbers, money and dates** align to the end in tabular figures, in the identity\'s locale (its digits, currency and calendar).');
      out.push('');
    }
    return out;
  }

  /* ---------- Desktop apps (add-ons batch 7, part B1) ---------- */

  var DESK_PLATFORM_TEXT = {
    macos: '**macOS**: the menu bar at the top of the screen holds the app\'s menus, the window keys (close, minimize, zoom) sit at the start of the title bar, the dock at the bottom of the screen',
    windows: '**Windows 11**: the menus are inside the window, the window keys (minimize, maximize or restore, close) sit at the end of the title bar, the taskbar at the bottom of the screen with the start key in its middle and the notification area at its end',
    neutral: '**neutral**: the identity\'s own look for the window (its radius, shadow, surface and keys), inside a Mac frame: the menu bar at the top of the screen, the window keys at the end of the title bar drawn with the identity\'s icons'
  };
  var DESK_MENU_TEXT = {
    macos: 'in the **menu bar at the top of the screen**: the app menu (About, Settings\u2026 \u2318,, Hide \u2318H, Quit \u2318Q), then File, Edit, View, Window and Help; a menu opens on a click or with the arrow keys, Esc closes it',
    windows: '**inside the window**: a menu bar under the title bar (File, Edit, View, Help; Alt or F10 shows the access keys) or a command bar; the app\'s settings are a page or window of the app, and Alt+F4 closes it',
    neutral: 'in the **menu bar at the top of the screen**, as on macOS: the app menu (About, Settings\u2026, Hide, Quit), then the app\'s own menus'
  };
  var WINDOW_TEXT = {
    unified: '**unified**: the toolbar sits in the title bar beside the window keys (one band at the top)',
    titled: '**titled**: a title bar with the window\'s title, the toolbar in its own band under it',
    frameless: '**frameless**: no title bar; the window keys float over the top of the content, and the top of the side column (or of the content) is the place to drag the window'
  };
  var CONTROLS_TEXT = {
    macos: 'Close, minimize and zoom are three round keys at the **start** of the title bar (top left; mirrored to the top right in right-to-left, as macOS does); their symbols show on hover and keyboard focus; zoom fills the screen and minimize sends the window to the dock',
    windows: 'Minimize, maximize (restore when maximized) and close are three wide keys (about 46 by 32 px) at the **end** of the title bar; close turns red on hover; in right-to-left the title bar mirrors as Windows does: the keys at the top left, close outermost',
    neutral: 'Minimize, full screen and close are the identity\'s icon keys at the **end** of the title bar, named (`aria-label`), close last'
  };
  var SIDE_TEXT = {
    translucent: '**translucent**: the platform\'s material (a vibrancy blur of what is behind on macOS, Mica on Windows: a tinted, blurred backdrop of the desktop with the content layer opaque beside it); text on it keeps the identity\'s contrast',
    solid: '**solid**: an opaque surface (the identity\'s surface color) with a hairline between it and the content',
    none: '**none**: no side column; the places are reached from the toolbar or the menus'
  };
  var TOOL_TEXT = {
    icons: '**icons**: each key an icon with a name (`aria-label`) and a tip on hover and keyboard focus; a key that toggles carries `aria-pressed`',
    labels: '**labels**: each key an icon with its name written beside it'
  };
  var TRAY_TEXT = {
    none: 'no tray window',
    menubar: 'a **tray window**: an icon in the menu bar (macOS, at its end) or in the notification area of the taskbar (Windows) opens a small window (a dialog under or above the icon, with the app\'s most used controls); Esc or a click outside closes it and the focus goes back to the icon'
  };
  var NOTIFY_DESK_TEXT = {
    banner: '**banners**: on macOS at the top end of the screen, on Windows a toast at the bottom end above the taskbar; each one names the app, says what happened (`role="status"`, never stealing the focus), has its actions and a close key, and goes after about five seconds',
    none: '**none**: the app tells what happened inside its window only'
  };

  function desktopSection(id) {
    var ext = id.extensions;
    var shell = ext.desktopApp.shell;
    var tpl = id.selections['desktop-shell'] && id.selections['desktop-shell'].template;
    var win = shell.platform === 'windows';
    var mod = function (k) {
      return win ? 'Ctrl+' + k : '\u2318' + k;
    };
    var out = ['## Desktop app', ''];
    out.push('How the desktop app is framed and behaves, following its platform\'s conventions. Every part uses logical properties and mirrors in right-to-left; the looks come from the identity\'s tokens and recipes.');
    out.push('');
    out.push('### Desktop app shell (`' + tpl + '`)');
    out.push('');
    out.push('- **Platform:** ' + DESK_PLATFORM_TEXT[shell.platform] + '.');
    out.push('- **Menus:** ' + DESK_MENU_TEXT[shell.platform] + '. Every menu is `role="menu"` with `menuitem`s; the shortcut beside an item is written the platform\'s way and stays left-to-right in Arabic text.');
    out.push('- **Window:** ' + WINDOW_TEXT[shell.window] + '. ' + CONTROLS_TEXT[shell.platform] + '. A double click on the title bar ' + (win ? 'maximizes and restores' : 'zooms') + ' the window. Each window is a region named by its title; with more than one, a click or the focus inside one brings it to the front (its title bar active, the others dimmed).');
    out.push('- **Side column:** ' + SIDE_TEXT[shell.sidebar] + '.');
    out.push('- **Toolbar:** ' + TOOL_TEXT[shell.toolbar] + '.');
    out.push('- **Status bar:** ' + (shell.statusbar === 'on' ? 'a bar along the bottom of the window says the counts and the state of a task (`role="status"`, short words)' : 'none; counts and states show where they belong in the window') + '.');
    out.push('- **Tabs:** ' + (shell.tabs === 'on' ? 'a document or a place per tab (`role="tablist"`, ' + (win ? 'in the title bar' : 'under the title bar') + '), each with a close key, and a key for a new tab; ' + mod('T') + ' opens one, ' + mod('W') + ' closes it, Ctrl+Tab moves to the next' : 'none; one document or place per window') + '.');
    out.push('- **Density:** ' + (shell.density === 'compact' ? '**compact**: a lower title bar and toolbar, smaller rows and gaps; targets stay at least 24px' : '**comfortable**: the platform\'s usual sizes (rows about 28 to 32px, toolbar keys 28 to 32px)') + '.');
    out.push('- **Tray:** ' + TRAY_TEXT[shell.tray] + '.');
    out.push('- **Badge:** ' + (shell.badge === 'on' ? 'a count on the app\'s icon in the ' + (win ? 'taskbar' : 'dock') + ' (the icon\'s name says it too, for example "Mail, 3 unread"); it goes when nothing waits' : 'none on the app\'s icon') + '.');
    out.push('- **Notifications:** ' + NOTIFY_DESK_TEXT[shell.notify] + '.');
    out.push('- **Context menus:** a right click, Shift+F10 or the Menu key opens one where it was asked for, with rounded corners' + (win ? ' (about 8px, as Windows 11 draws them)' : '') + '; the arrow keys move, Enter runs, Esc closes and gives the focus back.');
    out.push('');
    out.push('### Keyboard');
    out.push('');
    out.push('- **Standard shortcuts** with ' + (win ? '**Ctrl**' : '**\u2318** (Command)') + ': new ' + mod('N') + ', open ' + mod('O') + ', save ' + mod('S') + ', find ' + mod('F') + ', undo ' + mod('Z') + ', redo ' + (win ? 'Ctrl+Y' : '\u21e7\u2318Z') + ', close the window ' + mod('W') + ', ' + (win ? 'exit Alt+F4' : 'quit \u2318Q, settings \u2318,, the next window \u2318`') + '. Never take a shortcut the system owns.');
    out.push('- **Esc** closes what is open, the newest first (a menu, the tray window, a sheet or dialog), and the focus returns to what opened it. **Tab** stays inside a modal window or sheet.');
    out.push('');
    out.push('### About, settings and updates');
    out.push('');
    out.push('- **About:** a small window with the app\'s icon, name, version and copyright, and a key to close it.');
    out.push('- **Settings:** ' + (win ? 'a window (or page) of the app with a navigation list at the start side and the settings beside it' : 'Settings\u2026 (\u2318,) in the app menu opens a window with a toolbar of panes') + '; a change applies at once, with no OK or Cancel.');
    out.push('- **Updates:** a window says "Update available" with the version and what is new, and the keys Later and Install; installing shows its progress (`role="progressbar"` with its value), then asks to restart. The app never restarts without asking.');
    out.push('');
    return out;
  }

  /* ---------- Browser extensions (add-ons batch 8) ---------- */

  var EXT_POPUP_TEXT = {
    standard: '**standard**: about 370px wide, as tall as its content up to about 560px (then its middle scrolls)',
    compact: '**compact**: about 300px wide and a few rows high: the one answer and one or two keys',
    wide: '**wide**: about 420px wide, room for a list beside the chosen item\'s details'
  };
  var EXT_LAYOUT_TEXT = {
    tabs: '**tabs** at the top of the popup (`role="tablist"`; the arrow keys move between them, following the reading direction)',
    single: '**one view**: the main view only; its other parts open behind keys at its foot, each with a back key',
    list: '**a list of places**: the popup opens on a list; each place opens in the popup with a back key at its top'
  };
  var EXT_ICON_TEXT = {
    glyph: '**a glyph** in the identity\'s accent color, on the toolbar\'s own background',
    'glyph-on-color': '**a glyph on a colored tile**: the glyph in `on-primary` on a `primary` rounded tile',
    letter: '**the first letter** of the extension\'s name on a `primary` rounded tile',
    outline: '**an outline glyph** in the toolbar\'s text color, like the browser\'s own keys'
  };
  var EXT_BADGE_TEXT = {
    count: '**a count**: at most 4 characters (`999+` beyond), in the identity\'s digits',
    dot: '**a dot**: something waits, with no number',
    none: '**none**'
  };
  var EXT_BADGE_COLOR_TEXT = { primary: '`primary` with `on-primary`', danger: '`danger` with the background\'s color for its digits (only for what needs action)', neutral: 'the toolbar\'s text color with the background\'s' };
  var EXT_SETTINGS_TEXT = {
    options: '**an options page** in a tab of its own (`options_ui`, opened from the popup\'s settings key and from the extensions menu)',
    'side-panel': '**the side panel**: the browser\'s panel at the window\'s end side (`side_panel`); it stays open beside the page while the user browses, so the settings and the longer work live there',
    both: '**both**: the side panel for the work beside the page, the options page for the settings'
  };
  var EXT_INPAGE_TEXT = {
    float: '**a small floating bar** beside what the user selected, with two or three keys',
    card: '**a card** at the page\'s end corner (bottom end), with a close key; it never covers the page\'s own controls',
    inline: '**marks inside the text**: small chips after what the extension found, each opening its details on a click',
    none: '**nothing**: the extension works from its popup only'
  };
  var EXT_BROWSER_TEXT = {
    chromium: '**tabs above a toolbar** (Chromium browsers): the extensions\' keys at the toolbar\'s end, the others behind the extensions (puzzle) key, from which an extension is pinned',
    safari: '**one compact bar**: the extensions\' keys beside the address field, the tabs in a row under it'
  };
  var EXT_WELCOME_TEXT = {
    steps: '**three steps**: pin the icon (shown on a small picture of the toolbar), what the permissions are for, and a first try on a sample page',
    single: '**one page**: what the extension does, and a key for a first try',
    none: '**none**: the first popup says it all'
  };
  var EXT_PERM_TEXT = {
    explain: '**explained first**: before the browser\'s install dialog, the extension\'s own card lists each permission with why it is needed, in plain words, and a key that goes on to the browser\'s dialog',
    'dialog-only': '**the browser\'s dialog only**: the permissions read as the browser words them'
  };
  var EXT_CTX_TEXT = {
    single: '**one item** in the browser\'s menu, named with the extension (for example "Track this product with ...")',
    submenu: '**a submenu** under the extension\'s name, holding its items (the arrow keys open and leave it)'
  };
  var EXT_NEWTAB_TEXT = {
    none: '**the browser\'s own**: the extension leaves the new tab page alone',
    minimal: '**simple**: a search field and a few of the extension\'s items',
    dashboard: '**a dashboard**: the extension\'s own page, its items and numbers'
  };
  var EXT_SITE_TEXT = {
    popup: '**a switch in the popup**: "On this site", for the site of the tab in front',
    options: '**a list of sites in the settings**: the sites it is off on, each removable, and a field to add one',
    both: '**both**: the switch in the popup, and the list in the settings'
  };
  var EXT_NEWS_TEXT = {
    page: '**a page** in a new tab, only for a big update; a small one changes nothing on screen',
    'badge-dot': '**a dot on the icon**: the notes wait at the top of the popup, and the dot goes once they were seen',
    none: '**none**'
  };
  var EXT_BYE_TEXT = {
    survey: '**a short survey**: "Why are you leaving?" with a few reasons to tick (none required), a send key and a reinstall key',
    simple: '**a simple goodbye**: thanks, and a reinstall key',
    none: '**none**: nothing opens'
  };

  function extensionSection(id) {
    var bx = id.extensions.browserExt;
    var out = ['## Browser extension', ''];
    out.push('How the browser extension looks and behaves, following the browsers\' extension conventions (Manifest V3). The extension\'s own parts (its popup, side panel and pages) take the identity\'s tokens and recipes; the browser\'s own parts (the install dialog, the permission prompt, the right-click menu, the address bar\'s suggestions, the side panel\'s frame) stay the browser\'s and are drawn neutrally, never with a browser maker\'s logo. Every part uses logical properties and mirrors in right-to-left.');
    out.push('');
    if (bx.shell) {
      var s = bx.shell;
      var stpl = id.selections['ext-shell'] && id.selections['ext-shell'].template;
      out.push('### Extension look (`' + stpl + '`)');
      out.push('');
      out.push('- **Popup:** ' + EXT_POPUP_TEXT[s.popup] + '. The popup is small and fast: it shows the one thing the user came for at once and holds no long forms (those belong in the ' + (s.settings === 'options' ? 'options page' : 'side panel') + '). It is a `dialog` named by the extension; the focus moves into it when it opens, and Esc or a click outside closes it and gives the focus back to the icon.');
      out.push('- **Views:** ' + EXT_LAYOUT_TEXT[s.layout] + '.');
      out.push('- **Toolbar icon:** ' + EXT_ICON_TEXT[s.icon] + '. It must read at 16px: one simple shape, drawn at 16, 32, 48 and 128px, no words inside it. The key is named by the extension (`aria-label`), says `aria-haspopup="dialog"` and `aria-expanded`.');
      out.push('- **Badge:** ' + EXT_BADGE_TEXT[s.badge] + (s.badge === 'none' ? '' : ', ' + EXT_BADGE_COLOR_TEXT[s.badgeColor] + ', at the icon\'s top end with a ring of the toolbar\'s color; the icon\'s name says it in words too ("3 price drops")') + '.');
      out.push('- **Settings:** ' + EXT_SETTINGS_TEXT[s.settings] + '.');
      out.push('- **In web pages:** ' + EXT_INPAGE_TEXT[s.inpage] + '.' + (s.inpage === 'none' ? '' : ' What the extension adds to a page lives in its own shadow root (the page\'s styles never reach it), is named for assistive technology, closes with Esc and never steals the focus from the page.'));
      out.push('- **Browser:** ' + EXT_BROWSER_TEXT[s.browser] + '. Until the icon is pinned, the popup opens from the extensions menu; on a phone-sized window the popup spans the window.');
      out.push('');
    }
    if (bx.pages) {
      var p = bx.pages;
      var ptpl = id.selections['ext-pages'] && id.selections['ext-pages'].template;
      out.push('### Extension pages (`' + ptpl + '`)');
      out.push('');
      out.push('- **Permissions:** ask only for the permissions the extension needs, when it needs them (an optional permission asked the first time its feature is used), and say why in plain words. ' + EXT_PERM_TEXT[p.permissions] + '.');
      out.push('- **Welcome page** (opened once, after install): ' + EXT_WELCOME_TEXT[p.welcome] + '.');
      out.push('- **Right-click menu:** ' + EXT_CTX_TEXT[p.contextMenu] + '; only on what it acts on (an image, a link, a selection).');
      out.push('- **Address bar:** ' + (p.omnibox === 'on' ? 'a keyword (the extension\'s short name) then a space switches the address bar to the extension: its name shows at the start of the field, its suggestions under it (`role="listbox"`; the arrow keys choose, Enter opens, Esc leaves the keyword)' : 'no keyword; the address bar stays the browser\'s') + '.');
      out.push('- **New tab page:** ' + EXT_NEWTAB_TEXT[p.newtab] + '.' + (p.newtab === 'none' ? '' : ' Never change the new tab page without saying so: the page names the extension and offers the way back to the browser\'s own page.'));
      out.push('- **Off on one site:** ' + EXT_SITE_TEXT[p.siteToggle] + '. The site switch is always one click away, and it says the site it acts on.');
      out.push('- **What\'s new:** ' + EXT_NEWS_TEXT[p.whatsNew] + '.');
      out.push('- **Goodbye page:** ' + EXT_BYE_TEXT[p.uninstall] + '.' + (p.uninstall === 'none' ? '' : ' The uninstall page is optional and short: it never blocks, never asks for an account, and the extension is already gone when it opens.'));
      out.push('');
    }
    return out;
  }

  // The app flows' values (add-ons batch 6, part B), as DESIGN.md writes them.
  var WELCOME_TEXT = {
    swipe: '**three pages to swipe**, with dots and a skip key',
    single: '**one page** with the main key',
    video: '**a short video** behind a poster with a play key (muted until played, with captions; the poster alone says what the app does)'
  };
  var PERMISSION_TEXT = {
    'pre-prompt': '**explained first**: a card in the app says why and what the person gets, with Allow and Not now; only Allow brings the system\'s dialog',
    inline: '**asked in context**: the system\'s dialog shows when the feature is first used (the nearest branch, a notification switch), with the reason beside the key'
  };
  var BIO_TEXT = {
    face: '**face**',
    fingerprint: '**fingerprint**',
    both: '**face or fingerprint**, as the device offers (the face first on an iPhone, the fingerprint first on Android)'
  };
  var PAYWALL_TEXT = {
    plans: '**plans to choose**: the periods side by side as one choice, the best value marked, each with its price',
    compare: '**free against paid**: a table of the features, then the price',
    single: '**one offer**: the plan with its price and period'
  };
  var ASK_RATING_TEXT = { stars: '**Stars** (one to five)', thumbs: '**Thumbs up or down**' };
  var OFFLINE_TEXT = {
    banner: '**a banner** under the top bar, over the last saved content',
    screen: '**a full screen** that says what happened'
  };
  var UPDATE_TEXT = {
    soft: '**soft**: a prompt that can wait (Later), shown at most once a version',
    forced: '**forced**: a screen that blocks the app until the update, only for a version that can no longer work (security, a retired service), with the update key alone'
  };

  /* ---------- Account screens (add-ons batch 3) ---------- */

  var NAFATH_AR = cp(0x627, 0x644, 0x62f, 0x62e, 0x648, 0x644, 0x20, 0x639, 0x628, 0x631, 0x20, 0x646, 0x641, 0x627, 0x630); // "Sign in with Nafath" in Arabic
  var ACCOUNT_LAYOUT = {
    card: 'a **centered card** on a soft background (the surface color), the form inside it',
    split: '**two halves**: a brand panel (the primary color, a headline and a few points) beside the form; on a phone the panel stacks above the form',
    plain: 'a **plain page** with no card: one narrow column with generous whitespace',
    phone: '**phone first**: a compact card that asks for the phone number, then the code',
    steps: '**one question per step** with a progress line (step n of total) and Back / Next keys'
  };
  var ACCOUNT_METHOD = {
    password: '**email and password**, with a show / hide key, a "remember me" checkbox and a "forgot your password?" link',
    otp: '**phone number and a 6-digit code** sent by SMS: six boxes that move on as digits come, take a pasted code and go back with Backspace, and a resend key after a countdown',
    link: '**email link**: the email only, then a single-use sign-in link sent to it, with a resend key after a countdown'
  };
  var ACCOUNT_SIGNUP = {
    short: '**short**: the name, and the phone number (code sign-in) or the email',
    full: '**full**: the name, the phone number or the email, a password with a strength meter, its confirmation, and the terms checkbox with a link to the terms'
  };
  var PROVIDER_NAME = { google: 'Continue with Google', apple: 'Continue with Apple', nafath: 'Sign in with Nafath (`' + NAFATH_AR + '`)' };

  function accountSection(id) {
    var a = id.extensions.account;
    var tpl = id.selections.account && id.selections.account.template;
    var out = ['## Account screens', ''];
    out.push('Sign-in, sign-up and account pages' + (tpl ? ' (account `' + tpl + '`)' : '') + ', built with the form field, button and alert styles above.');
    out.push('');
    out.push('- **Screens to build:** sign in; sign up; forgot password; verification code (OTP); profile (photo, name, email, phone, national address, language, appearance); subscription and invoices (the plan with its renewal date, change plan, the payment method, the invoices with date, number, amount, status and download; a list on phones); delete account (a danger zone and a confirmation).');
    out.push('- **Layout:** ' + (ACCOUNT_LAYOUT[a.layout] || a.layout) + '.');
    out.push('- **Sign-in method:** ' + (ACCOUNT_METHOD[a.method] || a.method) + '.');
    out.push('- **Sign-up form:** ' + (ACCOUNT_SIGNUP[a.signup] || a.signup) + '.');
    if (a.providers.length) {
      out.push('- **Outside sign-in:** ' + a.providers.map(function (p) {
        return PROVIDER_NAME[p] || p;
      }).join(', ') + ', under the form after an "or" divider.');
      out.push('- **Provider buttons:** follow each provider\'s official button guidelines in the real product (Sign in with Apple in Apple\'s Human Interface Guidelines: a black or white button; Google Identity\'s sign-in branding guidelines: a white button with a border or a dark one; the Nafath integration guide of the National Information Center). Use their official marks only, never a redrawn look-alike or an invented brand color; Nafath gets its words beside a neutral icon until its official asset is used.');
    } else out.push('- **Outside sign-in:** none; the sign-in method only.');
    out.push('- **Security:** never say whether an email or phone has an account (the same message on sign in, sign up and forgot password); rate-limit sign-in attempts, code requests and code checks (a resend countdown in the page, limits on the server), and let codes and links expire after one use; ask for the password or a fresh code again before deleting the account or changing the email, phone or password; deleting needs a typed confirmation and says what will be lost.');
    out.push('- **Accessibility:** give every field its `autocomplete`: `name`, `email`, `tel`, `current-password` on sign in, `new-password` on sign up and reset, `one-time-code` on the code (with `inputmode="numeric"`); write each error next to its field (`aria-describedby`, `aria-invalid="true"`) and move the focus to the first one; the show / hide key has `aria-pressed`; dialogs are modal, hold the focus and close with Esc; a code and a phone number stay left to right in Arabic text.');
    out.push('');
    return out;
  }

  /* ---------- Locale (add-ons batch 2) ---------- */

  var AR_RIYAL = cp(0x631, 0x64a, 0x627, 0x644, 0x20, 0x633, 0x639, 0x648, 0x62f, 0x64a); // the sign's Arabic name
  function localeDate(id, lang) {
    var L = deps().locale;
    return L ? L.sampleDate(lang, id.extensions.numerals, id.extensions.calendar) : '';
  }

  function localeSection(id) {
    var ext = id.extensions;
    var L = deps().locale;
    if (!L) fail('load locale.js before generating an identity with a locale');
    var cur = ext.currency || 'symbol';
    var out = ['## Locale', ''];
    var tpl = id.selections.locale && id.selections.locale.template;
    out.push('Money, phone numbers and addresses follow Saudi and Arab conventions' + (tpl ? ' (locale `' + tpl + '`)' : '') + '; the digits and the calendar are in the section above.');
    out.push('');
    if (cur === 'symbol') {
      out.push('- **Currency: the Saudi riyal sign.** Use the official symbol published by the Saudi Central Bank (SAMA, ' + L.RIYAL.source + '), as the SVG below, inline in the text. Fonts do not carry its code point (U+20C1) yet, so never type it as a character and never replace it with the old ligature U+FDFC; if the SVG cannot be used, write `' + L.money(1250, 'ar', ext.numerals, 'abbr').text.replace(/^\S+\s/, '') + '` in Arabic text and `SAR` in English text.');
      out.push('- SAMA\'s rules: the sign stands to the **left of the number with a space** (in Arabic text it comes after the number in reading order, in English text before it); keep clear space of one third of its height around it; keep enough contrast with the background; never redraw, stretch or recolor parts of it.');
      out.push('- Size it with the text: `height: 0.85em; width: auto; vertical-align: -0.02em; fill: currentColor;` and give it `role="img"` with `aria-label="' + AR_RIYAL + '"` (Arabic) or `aria-label="Saudi riyal"` (English). Keep the number and the sign together (`white-space: nowrap`).');
      out.push('');
      out.push('```svg');
      out.push(L.riyalSvgText());
      out.push('```');
      out.push('');
    } else {
      var names = { abbr: 'the abbreviation', code: 'the code SAR', word: 'the word riyal' };
      out.push('- **Currency: ' + names[cur] + '.** In Arabic text write it after the number with a space (`' + L.money(1250, 'ar', ext.numerals, cur).text + '`); in English text write `' + L.money(1250, 'en', ext.numerals, cur).text + '`. Never use the old ligature U+FDFC. Keep the number and the unit together (`white-space: nowrap`).');
    }
    var ph = ext.phone || 'intl';
    out.push('- **Phone numbers:** ' + (ph === 'local' ? 'the local form `' + L.phone('0501234567', 'en', 'latn', 'local') + '` (0, then 2, 3 and 4 digits)' : 'the international form `' + L.phone('0501234567', 'en', 'latn', 'intl') + '` (+966, then 2, 3 and 4 digits)') + (ext.numerals === 'arab' ? ', with Eastern Arabic digits in Arabic text (`' + L.phone('0501234567', 'ar', 'arab', ph) + '`)' : '') + '. Always left to right: wrap a number in Arabic text in `<bdi dir="ltr">`, and give phone fields `type="tel" dir="ltr"`.');
    var ad = ext.address || 'short';
    out.push('- **Addresses:** the Saudi national address, ' + (ad === 'short' ? 'as the **short address** (4 letters and 4 digits, for example `RRRD2929`), written left to right in `<bdi dir="ltr">`.' : 'in **full**: building number and street, district, city with the postal code and the additional number (for example `' + L.address(L.SAMPLE.address, 'en', 'latn', 'full').text + '`); in Arabic text the same order, joined with Arabic commas.'));
    out.push('- **Mixed text:** numbers, links, emails and phone numbers stay left to right inside Arabic text: put each in `<bdi>` (or an element with `dir="ltr"`), so the Arabic around them keeps its order.');
    out.push('');
    return out;
  }

  generate.designMd = fullDesignMd;
  generate.uiColors = uiColors;

  /* =================================================================================================
   * style-guide.html (task 1.10): a standalone page that shows the identity in both modes.
   * No script at all; a Content-Security-Policy in the page forbids scripts. Every text taken from the
   * identity goes through escapeHtml; the identity name never reaches the CSS.
   * ================================================================================================= */

  var SG_LABELS = {
    title: ['\u062f\u0644\u064a\u0644 \u0627\u0644\u0647\u0648\u064a\u0629 \u0627\u0644\u0628\u0635\u0631\u064a\u0629', 'Style guide'],
    light: ['\u0627\u0644\u0648\u0636\u0639 \u0627\u0644\u0641\u0627\u062a\u062d', 'Light mode'],
    dark: ['\u0627\u0644\u0648\u0636\u0639 \u0627\u0644\u062f\u0627\u0643\u0646', 'Dark mode'],
    colors: ['\u0627\u0644\u0623\u0644\u0648\u0627\u0646', 'Colors'],
    ramps: ['\u0627\u0644\u062a\u062f\u0631\u062c\u0627\u062a', 'Ramps'],
    fonts: ['\u0627\u0644\u062e\u0637\u0648\u0637', 'Fonts'],
    scale: ['\u0633\u0644\u0651\u0645 \u0627\u0644\u0623\u062d\u062c\u0627\u0645', 'Type scale'],
    radius: ['\u0627\u0644\u0632\u0648\u0627\u064a\u0627', 'Corners'],
    shadows: ['\u0627\u0644\u0638\u0644\u0627\u0644', 'Shadows'],
    buttons: ['\u0627\u0644\u0623\u0632\u0631\u0627\u0631', 'Buttons'],
    cards: ['\u0627\u0644\u0643\u0631\u0648\u062a', 'Cards'],
    primary: ['\u0632\u0631 \u0623\u0633\u0627\u0633\u064a', 'Primary'],
    secondary: ['\u0632\u0631 \u062b\u0627\u0646\u0648\u064a', 'Secondary'],
    focused: ['\u0639\u0646\u062f \u0627\u0644\u062a\u0631\u0643\u064a\u0632', 'Focused'],
    cardTitle: ['\u0639\u0646\u0648\u0627\u0646 \u0627\u0644\u0643\u0631\u062a', 'Card title'],
    cardBody: ['\u0646\u0635 \u0642\u0635\u064a\u0631 \u062f\u0627\u062e\u0644 \u0627\u0644\u0643\u0631\u062a \u0628\u0644\u0648\u0646 \u0627\u0644\u0646\u0635 \u0627\u0644\u0623\u0633\u0627\u0633\u064a\u060c \u0648\u0645\u0639\u0647 \u0646\u0635 \u062b\u0627\u0646\u0648\u064a \u0623\u062e\u0641\u062a.', 'Short card text in the body color, with quieter secondary text.'],
    muted: ['\u0646\u0635 \u062b\u0627\u0646\u0648\u064a', 'Secondary text'],
    link: ['\u0631\u0627\u0628\u0637', 'Link'],
    none: ['\u0628\u0644\u0627 \u0638\u0644', 'No shadow'],
    inputs: ['\u062d\u0642\u0648\u0644 \u0627\u0644\u0646\u0645\u0627\u0630\u062c', 'Form fields'],
    alerts: ['\u0627\u0644\u062a\u0646\u0628\u064a\u0647\u0627\u062a', 'Alerts'],
    generated: ['\u0635\u0641\u062d\u0629 \u0645\u0648\u0644\u0651\u062f\u0629 \u0645\u0646 identity.json \u0628\u0648\u0627\u0633\u0637\u0629 \u0647\u0648\u064a\u0629. \u0644\u0627 \u062a\u0639\u062f\u0651\u0644\u0647\u0627 \u064a\u062f\u0648\u064a\u064b\u0627.', 'Generated by Hawiya from identity.json. Do not edit by hand.']
  };
  var SG_SAMPLE_AR = '\u0647\u0648\u064a\u0629 \u0648\u0627\u0636\u062d\u0629 \u062a\u0628\u062f\u0623 \u0628\u062e\u0637 \u0645\u0642\u0631\u0648\u0621 \u0648\u0644\u0648\u0646 \u0648\u0627\u062d\u062f';
  var SG_SAMPLE_EN = 'A clear identity starts with one readable font';
  // The sample words of the chosen parts' {placeholders} in the style guide (phase 5); an unknown one is left empty.
  var SG_PART_TEXT = {
    label: '\u0627\u0644\u0627\u0633\u0645',
    value: '\u0633\u0627\u0631\u0629',
    choose: '\u0627\u0644\u0645\u062f\u064a\u0646\u0629',
    option: '\u0627\u0644\u0631\u064a\u0627\u0636',
    other: '\u062c\u062f\u0629',
    check: '\u0623\u0648\u0627\u0641\u0642 \u0639\u0644\u0649 \u0627\u0644\u0634\u0631\u0648\u0637',
    radio: '\u0634\u0647\u0631\u064a',
    switch: '\u0627\u0644\u0625\u0634\u0639\u0627\u0631\u0627\u062a',
    successTitle: '\u062a\u0645 \u0627\u0644\u062d\u0641\u0638',
    successBody: '\u062d\u064f\u0641\u0638\u062a \u0627\u0644\u062a\u063a\u064a\u064a\u0631\u0627\u062a.',
    warningTitle: '\u062a\u0646\u0628\u064a\u0647',
    warningBody: '\u062a\u0646\u062a\u0647\u064a \u0627\u0644\u0628\u0627\u0642\u0629 \u0628\u0639\u062f 3 \u0623\u064a\u0627\u0645.',
    dangerTitle: '\u062a\u0639\u0630\u0651\u0631 \u0627\u0644\u062f\u0641\u0639',
    dangerBody: '\u062a\u062d\u0642\u0642 \u0645\u0646 \u0627\u0644\u0628\u0637\u0627\u0642\u0629 \u0648\u062d\u0627\u0648\u0644 \u0645\u0631\u0629 \u0623\u062e\u0631\u0649.',
    infoTitle: '\u0645\u0639\u0644\u0648\u0645\u0629',
    infoBody: '\u064a\u0635\u0644 \u0627\u0644\u0637\u0644\u0628 \u062e\u0644\u0627\u0644 \u064a\u0648\u0645\u064a\u0646.',
    toast: '\u0623\u064f\u0636\u064a\u0641 \u0625\u0644\u0649 \u0627\u0644\u0633\u0644\u0629.',
    action: '\u062a\u0631\u0627\u062c\u0639'
  };
  // A chosen part's markup with its sample words (escaped; the markup itself passed the recipe checker), for a panel.
  function sgPart(html, words, mode) {
    return String(html)
      .replace(/\{([A-Za-z]+)\}/g, function (m, key) {
        return escapeHtml(hasOwn(words, key) ? words[key] : hasOwn(SG_PART_TEXT, key) ? SG_PART_TEXT[key] : '');
      })
      .replace(/name="hw-sample"/g, 'name="hw-sample-' + mode + '"');
  }
  var SG_DIGITS = '\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669 \u00b7 0123456789';
  var SG_CSP = "default-src 'none'; style-src 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src data:; base-uri 'none'; form-action 'none'";

  function escapeHtml(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function label(key) {
    var l = SG_LABELS[key];
    return '<span lang="ar">' + escapeHtml(l[0]) + '</span> <span class="en" lang="en">' + escapeHtml(l[1]) + '</span>';
  }

  // The families of the identity that load from Google Fonts: a device font (deviceFont) keeps its place in the font
  // stacks (cssFont) but has no record, no link and no @import (task 8.1, R-109).
  function fontFamilies(t) {
    var out = [];
    FONT_ROLES.forEach(function (role) {
      [t.font[role].arabic, t.font[role].latin].forEach(function (fam) {
        if (fam && !deviceFont(fam) && out.indexOf(fam) === -1) out.push(fam);
      });
    });
    return out;
  }

  // Google Fonts stylesheets per family, one weight each: the regular weight always exists; the semibold and the bold
  // may not, and the failure of one is harmless. One request for both weights would fail whole when a family lacks the bold one.
  function fontUrls(t, families) {
    var urls = [];
    (families || fontFamilies(t)).forEach(function (fam) {
      var qf = fam.replace(/ /g, '+'); // familyName in the schema allows only letters, digits, spaces and hyphens
      urls.push('https://fonts.googleapis.com/css2?family=' + qf + '&display=swap');
      // The semibold (600: labels, small headings) when the family has it, as tokens.css does (B-119); without it the
      // page drew 600 with the bold face.
      var rec = recordedFaces(fam);
      if (rec && rec.some(function (f) { return f.weight === 600; }))
        urls.push('https://fonts.googleapis.com/css2?family=' + qf + ':wght@600&display=swap');
      urls.push('https://fonts.googleapis.com/css2?family=' + qf + ':wght@700&display=swap');
    });
    return urls;
  }

  function fontLinks(t) {
    return fontUrls(t).map(function (u) {
      return '<link rel="stylesheet" href="' + escapeHtml(u) + '">';
    });
  }

  // Task 6.8 (CHG-5), task 7.2 (CHG-6): the @import lines of the families the record lacks only (the others have their
  // @font-face rules, familyFaceRules). CSS takes an @import only before every other rule, so they come right after
  // the header comment of tokens.css. Not in theme.css: Tailwind places its content after its own rules.
  function fontImports(t) {
    return fontUrls(t, unrecordedFamilies(t)).map(function (u) {
      return '@import url("' + u + '");';
    });
  }

  function sgCss(id) {
    var t = id.tokens;
    var names = sizeNames(t.typeScale);
    var root = rampPairs(t).concat(basePairs(id));
    var lines = fontFaceRules(t).concat([':root {'], decls(root, '  '), ['}']);
    ['light', 'dark'].forEach(function (mode) {
      lines.push('[data-mode="' + mode + '"] {');
      lines = lines.concat(decls([['color-scheme', mode]].concat(modePairs(t, mode)), '  '));
      lines.push('}');
    });
    var roles = ROLES.map(kebab).concat(['focus-ring', 'control-border']);
    roles.forEach(function (r) {
      lines.push('.chip-' + r + ' { background: var(--color-' + r + '); }');
    });
    lines.push('.chip-primary { color: var(--color-on-primary); }', '.chip-secondary { color: var(--color-on-secondary); }');
    RAMPS.forEach(function (r) {
      RAMP_STEPS.forEach(function (step) {
        lines.push('.ramp-' + r + '-' + step + ' { background: var(--color-' + r + '-' + step + '); }');
      });
    });
    t.typeScale.steps.forEach(function (_, i) {
      lines.push('.size-' + names[i] + ' { font-size: var(--font-size-' + names[i] + '); }');
    });
    RADII.forEach(function (r) {
      lines.push('.radius-' + r + ' { border-radius: var(--radius-' + r + '); }');
    });
    SIZES.forEach(function (sz) {
      lines.push('.shadow-' + sz + ' { box-shadow: var(--shadow-' + sz + '); }');
    });
    lines = lines.concat([
      '* { box-sizing: border-box; }',
      'html { -webkit-text-size-adjust: 100%; }',
      'body { margin: 0; font-family: var(--font-body); font-size: var(--font-size-base); line-height: var(--line-height); background: var(--color-background); color: var(--color-on-surface); }',
      '.en { color: var(--color-muted-text); font-weight: 400; }',
      'header.page { padding: 32px 24px 16px; }',
      'header.page h1 { font-family: var(--font-heading); font-size: var(--font-size-lg); margin: 0 0 4px; overflow-wrap: anywhere; }',
      'header.page p { margin: 0; }',
      'section.shared { padding: 8px 24px 24px; }',
      '.modes { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 480px), 1fr)); }',
      '.mode { background: var(--color-background); color: var(--color-on-surface); padding: 24px; min-width: 0; }',
      '.mode h2, section.shared h2 { font-family: var(--font-heading); font-size: var(--font-size-lg); margin: 0 0 16px; }',
      '.mode h3, section.shared h3 { font-size: var(--font-size-base); margin: 24px 0 8px; }',
      '.swatches { display: grid; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); gap: 12px; }',
      '.swatch { background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-md); overflow: hidden; }',
      '.chip { block-size: 56px; display: flex; align-items: center; padding-inline: 12px; font-weight: 700; }',
      '.swatch .meta { padding: 8px 12px; font-size: var(--font-size-base); }',
      '.swatch .meta code, .meta-line { color: var(--color-muted-text); }',
      'code { font-family: ui-monospace, monospace; font-size: 0.875em; }',
      '.ramp { display: grid; grid-template-columns: repeat(11, minmax(0, 1fr)); border: 1px solid var(--color-neutral-200); border-radius: var(--radius-md); overflow: hidden; margin-block-end: 8px; }',
      '.ramp div { block-size: 40px; }',
      '.font-sample { background: var(--color-surface); border-radius: var(--radius-md); padding: 12px 16px; margin-block-end: 8px; overflow-wrap: anywhere; }',
      '.font-sample .ar { font-size: var(--font-size-lg); line-height: var(--line-height-ar); }',
      '.font-sample .lat { line-height: var(--line-height-en); }',
      '.f-heading { font-family: var(--font-heading); font-weight: 700; }',
      '.f-body { font-family: var(--font-body); }',
      '.f-numerals { font-family: var(--font-numerals); font-variant-numeric: tabular-nums; }',
      '.scale p { margin: 0 0 8px; line-height: 1.3; overflow-wrap: anywhere; }',
      '.scale .px { font-size: var(--font-size-base); color: var(--color-muted-text); font-family: ui-monospace, monospace; }',
      '.boxes { display: flex; flex-wrap: wrap; gap: 16px; }',
      '.box { inline-size: 120px; block-size: 72px; background: var(--color-surface); border: 1px solid var(--color-border); display: flex; align-items: center; justify-content: center; text-align: center; font-size: var(--font-size-base); }',
      '.box.shadow-sm, .box.shadow-md, .box.shadow-lg { border-color: transparent; }',
      '.buttons { display: flex; flex-wrap: wrap; gap: 12px; align-items: center; }',
      '.btn { font: inherit; font-weight: 600; border: 1px solid transparent; border-radius: var(--radius-md); padding-block: 8px; padding-inline: 20px; cursor: default; }',
      '.btn-primary { background: var(--color-primary); color: var(--color-on-primary); }',
      '.btn-secondary { background: var(--color-surface); color: var(--color-accent-text); border-color: var(--color-control-border); }',
      '.btn-focus { outline: 2px solid var(--color-focus-ring); outline-offset: 2px; }',
      '.card { background: var(--color-surface); color: var(--color-on-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); box-shadow: var(--shadow-md); padding: 20px; max-inline-size: 420px; }',
      '.card h4 { font-family: var(--font-heading); font-size: var(--font-size-lg); margin: 0 0 8px; }',
      '.card p { margin: 0 0 8px; }',
      '.card .muted { color: var(--color-muted-text); }',
      '.card a { color: var(--color-accent-text); }',
      'footer.page { padding: 16px 24px 32px; color: var(--color-muted-text); }'
    ]);
    // The chosen parts (phase 5): their own code, as the preview drew them.
    var parts = chosenParts(id.extensions);
    if (parts) {
      lines.push('.parts { display: grid; gap: 12px; max-inline-size: 420px; }');
      PART_KEYS.forEach(function (k) {
        if (!parts[k]) return;
        lines.push(cssLines(parts[k].css));
        // The secondary button: the chosen button's look, its colors one step down, as DESIGN.md says.
        if (k === 'button') {
          var second = partLooks(id).secondary;
          lines.push('.hw-btn.btn-second{' + (second.fill === 'surface' ? 'background:var(--color-surface);' : '') + 'color:var(--color-accent-text)' + (second.border ? ';border-color:var(--color-control-border)' : '') + '}');
        }
        if (parts[k].reducedMotion) lines.push('@media (prefers-reduced-motion: reduce) {', cssLines(parts[k].reducedMotion), '}');
      });
    }
    return lines.join('\n');
  }

  function sgPanel(id, mode) {
    var t = id.tokens;
    var s = t.color[mode];
    var ui = uiColors(s);
    var ct = c();
    var names = sizeNames(t.typeScale);
    var h = [];
    h.push('<section class="mode" data-mode="' + mode + '" lang="ar">'); // the page's own labels and samples are Arabic
    h.push('<h2>' + label(mode) + '</h2>');

    h.push('<div data-section="colors"><h3>' + label('colors') + '</h3><div class="swatches">');
    var pairs = { primary: s.onPrimary, secondary: s.onSecondary };
    ROLES.map(kebab).concat(['focus-ring', 'control-border']).forEach(function (r) {
      var key = r === 'focus-ring' ? null : r === 'control-border' ? null : ROLES[ROLES.map(kebab).indexOf(r)];
      var hex = key ? s[key] : r === 'focus-ring' ? ui.focusRing : ui.controlBorder;
      var on = key && pairs[key] ? ' ' + escapeHtml(ct.display(ct.ratio(pairs[key], hex))) + ':1' : '';
      h.push('<div class="swatch" data-role="' + r + '"><div class="chip chip-' + r + '">' + (on ? 'Aa' : '') + '</div><div class="meta"><strong>' + escapeHtml(r) + '</strong><br><code dir="ltr">' + escapeHtml(hex) + '</code>' + (on ? ' <code dir="ltr">' + on + '</code>' : '') + '</div></div>');
    });
    h.push('</div></div>');

    h.push('<div data-section="fonts"><h3>' + label('fonts') + '</h3>');
    FONT_ROLES.forEach(function (role) {
      var ref = t.font[role];
      var fams = [ref.arabic, ref.latin].filter(Boolean).map(escapeHtml).join(' + ');
      var sample = role === 'numerals' ? '<div class="ar">' + escapeHtml(SG_DIGITS) + '</div>' : '<div class="ar" lang="ar">' + escapeHtml(SG_SAMPLE_AR) + '</div><div class="lat" lang="en" dir="ltr">' + escapeHtml(SG_SAMPLE_EN) + '</div>';
      h.push('<div class="font-sample f-' + role + '"><div class="meta-line"><code>' + role + '</code> ' + fams + '</div>' + sample + '</div>');
    });
    h.push('</div>');

    h.push('<div data-section="scale" class="scale"><h3>' + label('scale') + '</h3>');
    for (var i = t.typeScale.steps.length - 1; i >= 0; i--) {
      h.push('<p class="size-' + names[i] + '" data-size="' + names[i] + '">' + escapeHtml(SG_SAMPLE_AR.split(' ').slice(0, 2).join(' ')) + ' <span class="px" dir="ltr">' + names[i] + ' ' + t.typeScale.steps[i] + 'px</span></p>');
    }
    h.push('</div>');

    h.push('<div data-section="radius"><h3>' + label('radius') + '</h3><div class="boxes">');
    RADII.forEach(function (r) {
      h.push('<div class="box radius-' + r + '">' + r + '<br>' + t.radius[r] + 'px</div>');
    });
    h.push('</div></div>');

    h.push('<div data-section="shadows"><h3>' + label('shadows') + '</h3><div class="boxes">');
    SIZES.forEach(function (sz) {
      h.push('<div class="box radius-md shadow-' + sz + '">' + sz + (t.shadow[mode][sz].length ? '' : '<br>' + escapeHtml(SG_LABELS.none[0])) + '</div>');
    });
    h.push('</div></div>');

    var parts = chosenParts(id.extensions);
    h.push('<div data-section="buttons"><h3>' + label('buttons') + '</h3><div class="buttons">');
    if (parts && parts.button) {
      // The chosen button (phase 5): its own markup and code, then the same focused.
      h.push(sgPart(parts.button.html, { label: SG_LABELS.primary[0] }, mode));
      h.push(sgPart(parts.button.html, { label: SG_LABELS.secondary[0] }, mode).replace('class="hw-btn"', 'class="hw-btn btn-second"'));
      h.push(sgPart(parts.button.html, { label: SG_LABELS.focused[0] }, mode).replace('class="hw-btn"', 'class="hw-btn btn-focus"'));
    } else {
      h.push('<button type="button" class="btn btn-primary">' + escapeHtml(SG_LABELS.primary[0]) + '</button>');
      h.push('<button type="button" class="btn btn-secondary">' + escapeHtml(SG_LABELS.secondary[0]) + '</button>');
      h.push('<button type="button" class="btn btn-primary btn-focus">' + escapeHtml(SG_LABELS.focused[0]) + '</button>');
    }
    h.push('</div></div>');

    h.push('<div data-section="cards"><h3>' + label('cards') + '</h3>');
    if (parts && parts.card) h.push('<div class="parts">' + sgPart(parts.card.html, { title: SG_LABELS.cardTitle[0], body: SG_LABELS.cardBody[0] }, mode) + '</div>');
    else h.push('<div class="card"><h4>' + escapeHtml(SG_LABELS.cardTitle[0]) + '</h4><p>' + escapeHtml(SG_LABELS.cardBody[0]) + '</p><p class="muted">' + escapeHtml(SG_LABELS.muted[0]) + ' \u00b7 <a href="#">' + escapeHtml(SG_LABELS.link[0]) + '</a></p></div>');
    h.push('</div>');
    if (parts && parts.input) h.push('<div data-section="inputs"><h3>' + label('inputs') + '</h3><div class="parts">' + sgPart(parts.input.html, {}, mode) + '</div></div>');
    if (parts && parts.alert) h.push('<div data-section="alerts"><h3>' + label('alerts') + '</h3><div class="parts">' + sgPart(parts.alert.html, {}, mode) + '</div></div>');

    h.push('</section>');
    return h.join('\n');
  }

  function styleGuide(identity) {
    var schema = checkIdentity(identity);
    var id = canonical(schema, schema, identity);
    var t = id.tokens;
    var lang = id.project.language === 'en' ? 'en' : 'ar';
    var dir = lang === 'en' ? 'ltr' : 'rtl';
    var name = escapeHtml(id.name);
    var lines = [
      '<!doctype html>',
      '<html lang="' + lang + '" dir="' + dir + '">',
      '<head>',
      '<meta charset="utf-8">',
      '<meta name="viewport" content="width=device-width, initial-scale=1">',
      '<meta http-equiv="Content-Security-Policy" content="' + SG_CSP + '">', // constant: no quotes or brackets inside
      '<meta name="referrer" content="no-referrer">',
      '<title>' + name + ' \u2014 ' + escapeHtml(SG_LABELS.title[1]) + '</title>'
    ];
    lines = lines.concat(fontLinks(t));
    lines.push('<style>', sgCss(id), '</style>', '</head>', '<body data-mode="light">');
    lines.push('<header class="page"><h1 dir="auto">' + name + '</h1><p>' + label('title') + '</p></header>');
    var layout = id.extensions.layout;
    if (layout) {
      lines.push('<section class="shared" data-section="layout"><h2>' + escapeHtml(layout.name[lang]) + '</h2>');
      lines.push('<p>' + escapeHtml(layout.description[lang]) + '</p></section>');
    }
    if (id.extensions.details) {
      lines.push('<section class="shared" data-section="details"><h2>' + (lang === 'ar' ? '\u062a\u0641\u0627\u0635\u064a\u0644 \u0627\u0644\u062a\u0635\u0645\u064a\u0645' : 'Design details') + '</h2><dl>');
      designDetails().selected(id.extensions.details).forEach(function (entry) {
        var name = entry.detail.label[lang] + ' \u2014 ' + entry.option.label[lang];
        lines.push('<dt><strong>' + escapeHtml(name) + '</strong></dt><dd>' + escapeHtml(entry.option.guidance[lang]) + '</dd>');
      });
      lines.push('</dl></section>');
    }
    var flow = interfaceContract(id, lang);
    if (flow) {
      lines.push('<section class="shared" data-section="interface-system"><h2>' + escapeHtml(flow.title) + '</h2>');
      lines.push('<p>' + escapeHtml(flow.summary) + '</p>');
      [[flow.labels.screens, flow.screens], [flow.labels.states, flow.states]].forEach(function (section) {
        lines.push('<h3>' + escapeHtml(section[0]) + '</h3><dl>');
        section[1].forEach(function (entry) {
          lines.push('<dt><strong>' + escapeHtml(entry.name) + '</strong></dt><dd>' + escapeHtml(entry.rule) + '</dd>');
        });
        lines.push('</dl>');
      });
      lines.push('<h3>' + escapeHtml(flow.labels.acceptance) + '</h3><ul>');
      flow.acceptance.forEach(function (criterion) {
        lines.push('<li>' + escapeHtml(criterion) + '</li>');
      });
      lines.push('</ul></section>');
    }
    lines.push('<section class="shared" data-section="ramps"><h2>' + label('ramps') + '</h2>');
    RAMPS.forEach(function (r) {
      lines.push('<h3><code>' + r + '</code></h3><div class="ramp">' + RAMP_STEPS.map(function (step) {
        return '<div class="ramp-' + r + '-' + step + '" title="' + r + '-' + step + ' ' + escapeHtml(t.color.ramps[r][RAMP_STEPS.indexOf(step)]) + '"></div>';
      }).join('') + '</div>');
    });
    lines.push('</section>');
    lines.push('<div class="modes">', sgPanel(id, 'light'), sgPanel(id, 'dark'), '</div>');
    lines.push('<footer class="page">' + label('generated') + '</footer>');
    lines.push('</body>', '</html>');
    return lines.join('\n') + '\n';
  }

  /*
   * Catalog plan, phase 4: the values of a checked identity as plain data, for the app theme files (native.js:
   * Flutter, SwiftUI, Jetpack Compose, React Native). The same values tokens.css and DESIGN.md give: the colors of
   * each mode with the focus ring and control border, the ramps, the chart colors, the fonts the text uses, the
   * type styles of DESIGN.md (name, role, size, weight), the line height, radius, spacing, shadows, the component
   * sizes and the motion, and the light and dark rule (modeOf). Throws, like valueFiles, on an invalid identity.
   */
  generate.nativeSpec = function (identity) {
    var schema = checkIdentity(identity);
    var id = canonical(schema, schema, identity);
    var t = id.tokens;
    var ext = id.extensions;
    var m = modeOf(id);
    var modes = m.only ? [m.only] : ['light', 'dark'];
    var colors = {};
    var shadows = {};
    modes.forEach(function (mode) {
      var set = {};
      ROLES.forEach(function (role) {
        set[role] = t.color[mode][role];
      });
      var ui = uiColors(t.color[mode]);
      set.focusRing = ui.focusRing;
      set.controlBorder = ui.controlBorder;
      // Material's error buttons need a color on the danger fill: white or black, whichever reads better on it.
      set.onDanger = c().ratio('#ffffff', set.danger) >= c().ratio('#000000', set.danger) ? '#ffffff' : '#000000';
      colors[mode] = set;
      shadows[mode] = {};
      SIZES.forEach(function (sz) {
        shadows[mode][sz] = t.shadow[mode][sz].map(function (l) {
          return { x: l.x, y: l.y, blur: l.blur, spread: l.spread, color: l.color, alpha: l.alpha, inset: l.inset === true };
        });
      });
    });
    var chart = null;
    if (ext.chart && ext.chart.colors) {
      chart = {};
      modes.forEach(function (mode) {
        var set = ext.chart.colors[mode];
        chart[mode] = { series: set.categorical.slice(), sequential: set.sequential.slice(), diverging: set.diverging.slice() };
      });
    }
    function font(name) {
      return { name: name, device: deviceFont(name) };
    }
    var names = sizeNames(t.typeScale);
    var text = [];
    for (var i = t.typeScale.steps.length - 1; i >= 0; i--) {
      var nm = names[i];
      var px = t.typeScale.steps[i];
      if (nm === 'base') {
        text.push({ name: 'body-md', role: 'body', size: px, weight: 400 });
        text.push({ name: 'label-md', role: 'body', size: px, weight: 600 });
        text.push({ name: 'numeric-md', role: 'numerals', size: px, weight: 400, tabular: true });
      } else if (nm === 'sm' || /xs$/.test(nm)) {
        text.push({ name: 'body-' + nm, role: 'body', size: px, weight: 400 });
      } else {
        var head = { name: 'headline-' + nm, role: 'heading', size: px, weight: 700 };
        if (headingLineHeight(id)) head.lineHeight = headingLineHeight(id);
        text.push(head);
      }
    }
    var looks = partLooks(id);
    var label = buttonLabel(id, looks);
    if (label) text.push(label);
    var ramps = {};
    RAMPS.forEach(function (r) {
      ramps[r] = t.color.ramps[r].slice();
    });
    return {
      name: id.name,
      type: id.project.type,
      typeLabel: TYPE_LABEL[id.project.type],
      language: id.project.language,
      direction: id.project.direction,
      contrast: id.project.contrast,
      mode: { open: m.open, offersSwitch: m.forced, only: m.only },
      modes: modes,
      colors: colors,
      ramps: ramps,
      chart: chart,
      fonts: { heading: font(mainFontName(id, 'heading')), body: font(mainFontName(id, 'body')), numerals: font(numeralsFontName(id)) },
      easternArabicDigits: ext.numerals === 'arab',
      lineHeight: mainLineHeight(id),
      text: text,
      radius: { sm: t.radius.sm, md: t.radius.md, lg: t.radius.lg, full: t.radius.full },
      spacing: { unit: t.spacing.unit, scale: t.spacing.scale.slice() },
      shadows: shadows,
      sizes: partSizes(id),
      motion: ext.motionSpec ? JSON.parse(JSON.stringify(ext.motionSpec)) : null,
      screens: screensSpec(id),
      gestures: gesturesSpec(id),
      moments: momentsOf(id) && momentsOf(id).values(momentsOf(id).numbers(ext.motionSpec)),
      parts: looks && { looks: looks, uses: roleUses(looks, 'screen background'), onCard: onCard(id, looks) }
    };
  };
  generate.NATIVE_TYPES = Object.keys(NATIVE);
  generate.springCurve = springCurve;
  generate.lookWords = lookWords;
  generate.camelRole = camelRole;
  generate.gestureNumbers = gestureNumbers;
  generate.momentNumbers = momentNumbers;
  generate.siteNumbers = siteNumbers;
  generate.partSizes = partSizes;
  generate.chosenParts = chosenParts;

  generate.styleGuide = styleGuide;
  generate.escapeHtml = escapeHtml;

  generate.valueFiles = valueFiles;
  generate.sizeNames = sizeNames;

  /*
   * The CSS variables tokens.css sets for one mode ('light' | 'dark'), as [name, value] pairs: colors, focus ring,
   * control border and shadows of that mode, the ramps, fonts, line heights, type scale, radius and spacing.
   * The page preview (task 2.6) uses it so the preview shows exactly what the exported files hold.
   * Expects an identity that already passed the checker (from resolve.js).
   */
  // The size-adjusted Latin family of one font role and its @font-face rules, as the exported CSS writes them:
  // { name, css } or null (task 6.3: the page declares them for the preview and the fonts gallery). ref is
  // { arabic, latin, latinSizeAdjust }, a role of identity.tokens.font or the families of a fonts template.
  generate.fontFace = function (ref) {
    if (!ref || typeof ref !== 'object') return null;
    var name = adjustedFamily(ref);
    if (!name) return null;
    return { name: name, css: fontFaceRules({ font: { heading: ref, body: ref, numerals: ref } }).join('\n') };
  };

  generate.systemFont = systemFont;
  generate.deviceFont = deviceFont;

  generate.cssVariables = function (id, mode) {
    if (mode !== 'light' && mode !== 'dark') fail('mode must be light or dark');
    return modePairs(id.tokens, mode)
      .concat(chartPairs(id, mode), rampPairs(id.tokens), basePairs(id))
      .filter(function (p) {
        return Array.isArray(p);
      });
  };

  return generate;
});
