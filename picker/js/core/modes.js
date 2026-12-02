/*
 * Light and dark color sets from one primary color (task 1.5, R-042/R-081).
 * Browser: window.Hawiya.modes (load color.js, contrast.js, ramp.js first).
 *
 *   derive('#3b82f6' [, { secondary: '#rrggbb' }]) →
 *     { light: colorSet, dark: colorSet, ramps: { primary, secondary, neutral } }   (shape of identity.schema.json)
 *
 * colorSet keys: primary, onPrimary, secondary, onSecondary, accentText, background, surface, onSurface,
 * mutedText, border, success, warning, danger, info.
 *
 *   options: { secondary?: '#rrggbb', level?: 'AA' | 'AAA', status?: { success, warning, danger, info } }
 *   (level defaults to AA; status gives the four status seeds as '#rrggbb', each defaulting to STATUS below, the
 *   seeds of the "status-classic" template, so output without it is unchanged)
 *
 * Readability guarantees (WCAG AA, 4.5:1; with level AAA, 7:1), in BOTH modes:
 * - onSurface, mutedText, accentText and the four status colors reach 4.5:1 on background AND on surface,
 *   so each can be used as text anywhere. They are picked from their own ramps (nearest step that passes);
 *   if no step passes, onSurface is used.
 * - onPrimary / onSecondary are black or white, whichever is stronger (always ≥ 4.58:1).
 * - With level AAA: the text roles above reach 7:1 instead; the derived secondary (none given) is the nearest
 *   step of its ramp whose black or white text reaches 7:1; the dark-mode fills also keep 7:1 for their text.
 *   The chosen primary and a given secondary are kept as they are: if their own text misses 7:1 the rules
 *   engine (rules.js) blocks them and suggests the nearest step that passes. Level AA output is unchanged.
 * - In dark mode the primary and secondary fills reach 3:1 against the dark background and surface (WCAG 1.4.11).
 *   (In light mode the input is kept as the primary as chosen; its visibility on white is a rules-engine
 *   warning, backlog B-001.)
 * Neutrals and the automatic secondary are tinted with the primary's hue, in proportion to the primary's
 * chroma (full tint from chroma FULL_TINT_AT): a gray or near-gray primary gives gray neutrals and secondary,
 * because its hue is only rounding noise (see color.isAchromatic). Dark surfaces use neutral steps 9 and 10 of the tinted
 * neutral ramp, which stay distinguishable (backlog B-009 concerns ramps of a black input, not used here).
 */
(function (root, factory) {
  var node = typeof module === 'object' && module.exports;
  var H = node ? null : root.Hawiya || {};
  var color = node ? require('./color.js') : H.color;
  var contrast = node ? require('./contrast.js') : H.contrast;
  var ramp = node ? require('./ramp.js') : H.ramp;
  if (!color || !contrast || !ramp) throw new Error('Hawiya.modes: load color.js, contrast.js and ramp.js first');
  var api = factory(color, contrast, ramp);
  if (node) module.exports = api;
  else root.Hawiya.modes = api;
})(typeof self !== 'undefined' ? self : this, function (color, contrast, ramp) {
  'use strict';

  var AA = 4.5;
  var AAA = 7;
  var WHITE = '#ffffff';
  var BLACK = '#000000';
  /* Status seeds (green, amber, red, blue); each becomes a ramp, then the readable step is picked per mode.
     The status element's templates may give other seeds (options.status); these are the default. */
  var STATUS = { success: '#16a34a', warning: '#d97706', danger: '#dc2626', info: '#2563eb' };
  var NEUTRAL_L = 0.55;
  var NEUTRAL_TINT = 0.012;
  var SECONDARY_L = 0.5;
  var SECONDARY_C = 0.05;
  /* Primary chroma at which neutrals and the auto secondary get their full tint; below it the tint shrinks
     in proportion, so a near-gray primary (hue = rounding noise) gives near-gray neutrals and secondary. */
  var FULL_TINT_AT = 0.08;
  /* Filled buttons in dark mode must stand out from the dark background and surface (WCAG 1.4.11: 3:1). */
  var UI = 3;

  function onColor(hex) {
    return contrast.ratio(WHITE, hex) >= contrast.ratio(BLACK, hex) ? WHITE : BLACK;
  }

  function readableOn(hex, backgrounds, min) {
    for (var i = 0; i < backgrounds.length; i++) {
      if (contrast.ratio(hex, backgrounds[i]) < (min || AA)) return false;
    }
    return true;
  }

  /* Dark-mode fill: start one step lighter than the input's step (kept within 2..5), then go lighter until
     it reaches 3:1 on the dark background and surface. */
  function darkFill(r, backgrounds, min) {
    var i = clamp(r.anchor - 1, 2, 5);
    while (i > 0 && !(readableOn(r.steps[i], backgrounds, UI) && textOn(r.steps[i], min))) i--;
    return r.steps[i];
  }

  /* At AA black or white always reaches 4.5:1 on any fill; at AAA the fill's own text is checked too. */
  function textOn(fill, min) {
    return min <= AA || contrast.ratio(onColor(fill), fill) >= min;
  }

  /* Nearest step of a ramp to its input (ties: the darker one) whose black or white text reaches `min`. */
  function nearestFill(r, min) {
    for (var d = 0; d < r.steps.length; d++) {
      var down = r.anchor + d;
      var up = r.anchor - d;
      if (down < r.steps.length && textOn(r.steps[down], min)) return r.steps[down];
      if (up >= 0 && textOn(r.steps[up], min)) return r.steps[up];
    }
    return r.steps[r.anchor];
  }

  /* First step from `start`, moving by `dir` (+1 darker, -1 lighter), that is readable on every background. */
  function pickText(steps, start, dir, backgrounds, fallback, min) {
    for (var i = start; i >= 0 && i < steps.length; i += dir) {
      if (readableOn(steps[i], backgrounds, min)) return steps[i];
    }
    return fallback;
  }

  function clamp(i, lo, hi) {
    return i < lo ? lo : i > hi ? hi : i;
  }

  function derive(primaryHex, options) {
    var opts = options || {};
    if (opts.level !== undefined && opts.level !== 'AA' && opts.level !== 'AAA') {
      throw new Error('Hawiya.modes: level must be "AA" or "AAA"');
    }
    var min = opts.level === 'AAA' ? AAA : AA;
    var primary = color.normalizeHex(primaryHex);
    var po = color.toOklch(primary);
    var gray = color.isAchromatic(po);
    var tint = gray ? 0 : Math.min(1, po.C / FULL_TINT_AT);

    var neutralSeed = color.toHex({ L: NEUTRAL_L, C: NEUTRAL_TINT * tint, H: po.H });
    var secondaryHex = opts.secondary != null
      ? color.normalizeHex(opts.secondary)
      : color.toHex({ L: SECONDARY_L, C: SECONDARY_C * tint, H: po.H });

    var P = ramp.generate(primary);
    var S = ramp.generate(secondaryHex);
    if (opts.secondary == null && min > AA) secondaryHex = nearestFill(S, min);
    var N = ramp.generate(neutralSeed).steps;
    var seeds = opts.status != null ? opts.status : {};
    if (typeof seeds !== 'object') throw new Error('Hawiya.modes: status must be an object of four colors');
    var status = {};
    Object.keys(STATUS).forEach(function (k) {
      status[k] = ramp.generate(seeds[k] != null ? color.normalizeHex(seeds[k]) : STATUS[k]).steps;
    });

    /* ---------- light ---------- */
    var lBg = WHITE;
    var lSurface = N[0];
    var lBgs = [lBg, lSurface];
    var lText = pickText(N, 10, -1, lBgs, BLACK, min);
    var light = {
      primary: primary,
      onPrimary: onColor(primary),
      secondary: secondaryHex,
      onSecondary: onColor(secondaryHex),
      accentText: readableOn(primary, lBgs, min) ? primary : pickText(P.steps, P.anchor + 1, 1, lBgs, lText, min),
      background: lBg,
      surface: lSurface,
      onSurface: lText,
      mutedText: pickText(N, 6, 1, lBgs, lText, min),
      border: N[2]
    };

    /* ---------- dark ---------- */
    var dBg = N[10];
    var dSurface = N[9];
    var dBgs = [dBg, dSurface];
    var dText = pickText(N, 0, 1, dBgs, WHITE, min);
    var dPrimary = darkFill(P, dBgs, min);
    var dSecondary = darkFill(S, dBgs, min);
    var dPrimaryIdx = P.steps.indexOf(dPrimary);
    var dark = {
      primary: dPrimary,
      onPrimary: onColor(dPrimary),
      secondary: dSecondary,
      onSecondary: onColor(dSecondary),
      accentText: pickText(P.steps, dPrimaryIdx, -1, dBgs, dText, min),
      background: dBg,
      surface: dSurface,
      onSurface: dText,
      mutedText: pickText(N, 4, -1, dBgs, dText, min),
      border: N[8]
    };

    Object.keys(STATUS).forEach(function (k) {
      light[k] = pickText(status[k], 5, 1, lBgs, lText, min);
      dark[k] = pickText(status[k], 5, -1, dBgs, dText, min);
    });

    return {
      light: order(light),
      dark: order(dark),
      ramps: { primary: P.steps, secondary: S.steps, neutral: N }
    };
  }

  /* Fixed key order (identity.schema.json colorSet) so the generated files are byte-stable. */
  var KEYS = ['primary', 'onPrimary', 'secondary', 'onSecondary', 'accentText', 'background', 'surface', 'onSurface',
    'mutedText', 'border', 'success', 'warning', 'danger', 'info'];
  function order(set) {
    var out = {};
    KEYS.forEach(function (k) {
      out[k] = set[k];
    });
    return out;
  }

  /* =============================================================================================================
   * Chart colors (add-ons batch 4): the colors a chart draws its marks with, derived for
   * each mode the way the status colors are, from a template's seeds (tokens.chart):
   *   categorical  8 seeds in a fixed order (identity: which series), assigned in that order, never cycled
   *   sequential   start (light) and end (dark) of one hue (magnitude): 5 steps
   *   diverging    low, mid (a quiet neutral) and high (polarity around a baseline)
   * Each categorical seed and each diverging pole becomes a ramp, and each mode takes the step nearest the seed that
   * reaches 3:1 against the page's background and surface (WCAG 1.4.11, graphics) and sits in that mode's lightness
   * band (OKLCH L 0.43..0.77 light, 0.48..0.67 dark: below it a hue turns muddy, above it it fades). The sequential
   * steps run light → dark in light mode and dark → light in dark mode (the low end recedes into the page; the high
   * end reaches 3:1). The diverging midpoint is a near-page neutral in each mode.
   * A template with derive "brand" ("from your brand") starts from the identity's own primary: it takes the first
   * place (in place of the template's seed nearest its hue), the other seven follow in the order that keeps neighbours
   * the most distinct for common color-vision deficiencies, and the sequential hue is the primary's. A muted primary
   * is made chart-ready (its hue, more chroma); a gray primary gives the secondary's hue instead, and when both are
   * gray the template's own seeds are used.
   *
   * chartProblems() is the check (tools/check.js, the panel's note): the categorical colors keep 3:1, the band and a
   * chroma floor of 0.10, and adjacent colors stay apart under simulated protanopia and deuteranopia (Machado,
   * Oliveira and Fernandes 2009, severity 1) by ΔE ≥ 6 in OKLab ×100 (8 is the target; 6..8 needs labels or a
   * legend, which Hawiya's charts always carry) and by ΔE ≥ 15 for normal vision.
   * ============================================================================================================= */
  var CHART_UI = 3;
  var CHART_BAND = { light: [0.43, 0.77], dark: [0.48, 0.67] };
  var CHART_CHROMA = 0.1;
  var CVD_FLOOR = 6;
  var CVD_TARGET = 8;
  var NORMAL_FLOOR = 15;
  var CHART_SLOTS = 8;
  // Sequential: 5 steps between start and end (OKLab, evenly); the dark mode takes them in the other order.
  var SEQ_STEPS = 5;
  // The diverging midpoint: this step of the mid seed's ramp in each mode (near the page, so it reads as "nothing").
  var MID_STEP = { light: 1, dark: 8 };
  // Machado, Oliveira & Fernandes (2009), severity 1.0, on linear RGB.
  var MACHADO = {
    protan: [
      [0.152286, 1.052583, -0.204868],
      [0.114503, 0.786281, 0.099216],
      [-0.003882, -0.048116, 1.051998]
    ],
    deutan: [
      [0.367322, 0.860646, -0.227968],
      [0.280085, 0.672501, 0.047413],
      [-0.01182, 0.04294, 0.968881]
    ]
  };

  function linearRgb(hex) {
    var h = color.normalizeHex(hex);
    return [1, 3, 5].map(function (i) {
      var c = parseInt(h.slice(i, i + 2), 16) / 255;
      return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    });
  }
  function oklab(lin) {
    var l = Math.cbrt(0.4122214708 * lin[0] + 0.5363325363 * lin[1] + 0.0514459929 * lin[2]);
    var m = Math.cbrt(0.2119034982 * lin[0] + 0.6806995451 * lin[1] + 0.1073969566 * lin[2]);
    var s = Math.cbrt(0.0883024619 * lin[0] + 0.2817188376 * lin[1] + 0.6299787005 * lin[2]);
    return [
      0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
      1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
      0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
    ];
  }
  function simulate(lin, kind) {
    var M = MACHADO[kind];
    return M.map(function (row) {
      var v = row[0] * lin[0] + row[1] * lin[1] + row[2] * lin[2];
      return v < 0 ? 0 : v > 1 ? 1 : v;
    });
  }
  // ΔE between two colors (OKLab ×100), as seen with normal vision (kind omitted) or 'protan' / 'deutan'.
  function deltaE(a, b, kind) {
    var la = linearRgb(a);
    var lb = linearRgb(b);
    var x = oklab(kind ? simulate(la, kind) : la);
    var y = oklab(kind ? simulate(lb, kind) : lb);
    return 100 * Math.sqrt((x[0] - y[0]) * (x[0] - y[0]) + (x[1] - y[1]) * (x[1] - y[1]) + (x[2] - y[2]) * (x[2] - y[2]));
  }
  // The smaller of the protanopia and deuteranopia distances.
  function cvdDelta(a, b) {
    return Math.min(deltaE(a, b, 'protan'), deltaE(a, b, 'deutan'));
  }

  function inBand(hex, mode) {
    var L = color.toOklch(hex).L;
    return L >= CHART_BAND[mode][0] && L <= CHART_BAND[mode][1];
  }

  /* The step of a seed's ramp a mark takes in a mode: nearest the seed that reaches 3:1 on every background and sits
     in the band (ties: the darker step in light mode, the lighter one in dark mode); else the nearest that reaches
     3:1; else the seed itself (chartProblems names it). */
  function markStep(seed, backgrounds, mode) {
    var r = ramp.generate(seed);
    var best = null;
    var loose = null;
    for (var d = 0; d < r.steps.length; d++) {
      var order = mode === 'light' ? [r.anchor + d, r.anchor - d] : [r.anchor - d, r.anchor + d];
      for (var k = 0; k < (d ? 2 : 1); k++) {
        var i = order[k];
        if (i < 0 || i >= r.steps.length) continue;
        var s = r.steps[i];
        if (!readableOn(s, backgrounds, CHART_UI)) continue;
        if (!loose) loose = s;
        if (!best && inBand(s, mode)) best = s;
      }
      if (best) break;
    }
    return best || loose || color.normalizeHex(seed);
  }

  function mix(a, b, t) {
    var x = oklab(linearRgb(a));
    var y = oklab(linearRgb(b));
    var L = x[0] + (y[0] - x[0]) * t;
    var A = x[1] + (y[1] - x[1]) * t;
    var B = x[2] + (y[2] - x[2]) * t;
    var C = Math.sqrt(A * A + B * B);
    var H = (Math.atan2(B, A) * 180) / Math.PI;
    return color.toHex({ L: L, C: C, H: H < 0 ? H + 360 : H });
  }

  // Five sequential steps, light → dark; the dark end darkened along its ramp until it reaches 3:1 in light mode.
  function sequentialSteps(start, end, backgrounds) {
    var r = ramp.generate(end);
    var strong = color.normalizeHex(end);
    for (var i = r.anchor; i < r.steps.length && !readableOn(strong, backgrounds, CHART_UI); i++) strong = r.steps[i];
    var out = [];
    for (var k = 0; k < SEQ_STEPS; k++) out.push(k === SEQ_STEPS - 1 ? strong : mix(start, strong, k / (SEQ_STEPS - 1)));
    out[0] = color.normalizeHex(start);
    return out;
  }

  // One mode's chart colors from (ordered) seeds.
  function chartMode(seeds, set, mode, sequential) {
    var bgs = [set.background, set.surface];
    var light = sequential.light;
    return {
      categorical: seeds.categorical.map(function (s) {
        return markStep(s, bgs, mode);
      }),
      sequential: mode === 'light' ? light.slice() : light.slice().reverse(),
      diverging: [
        markStep(seeds.diverging.low, bgs, mode),
        ramp.generate(seeds.diverging.mid).steps[MID_STEP[mode]],
        markStep(seeds.diverging.high, bgs, mode)
      ]
    };
  }

  // The smallest adjacent distance of an order (CVD and normal), over both modes, from a table of distances.
  function orderScore(order, table) {
    var cvd = Infinity;
    var normal = Infinity;
    for (var i = 1; i < order.length; i++) {
      var d = table[order[i - 1]][order[i]];
      if (d[0] < cvd) cvd = d[0];
      if (d[1] < normal) normal = d[1];
    }
    return { cvd: cvd, normal: normal };
  }
  function better(a, b) {
    var okA = a.normal >= NORMAL_FLOOR;
    var okB = b.normal >= NORMAL_FLOOR;
    if (okA !== okB) return okA;
    return a.cvd > b.cvd + 1e-9;
  }

  /* derive "brand": the primary in the first place, in place of the seed nearest its hue; the other seven in the
     order (of all 5040) whose closest neighbours are the most distinct in both modes (normal vision ≥ 15 first, then
     the largest CVD distance); ties keep the template's order. */
  var brandMemo = {};
  function brandOrder(categorical, primary, sets) {
    var key = [primary, sets.light.surface, sets.dark.background, sets.dark.surface].concat(categorical).join();
    if (brandMemo[key]) return brandMemo[key].slice();
    var ph = color.toOklch(primary).H;
    var near = 0;
    var nearD = Infinity;
    categorical.forEach(function (s, i) {
      var h = Math.abs(color.toOklch(s).H - ph) % 360;
      if (h > 180) h = 360 - h;
      if (h < nearD) {
        nearD = h;
        near = i;
      }
    });
    var rest = categorical.filter(function (s, i) {
      return i !== near;
    });
    var all = [primary].concat(rest);
    // The distances between every two colors as each mode draws them: [smallest CVD of the two modes, normal].
    var drawn = ['light', 'dark'].map(function (m) {
      var bgs = [sets[m].background, sets[m].surface];
      return all.map(function (s) {
        return markStep(s, bgs, m);
      });
    });
    var table = all.map(function (x, i) {
      return all.map(function (y, j) {
        if (i === j) return [0, 0];
        return [
          Math.min(cvdDelta(drawn[0][i], drawn[0][j]), cvdDelta(drawn[1][i], drawn[1][j])),
          Math.min(deltaE(drawn[0][i], drawn[0][j]), deltaE(drawn[1][i], drawn[1][j]))
        ];
      });
    });
    var best = null;
    var bestScore = null;
    var used = [];
    var perm = [0];
    (function walk() {
      if (perm.length === all.length) {
        var s = orderScore(perm, table);
        if (!bestScore || better(s, bestScore)) {
          best = perm.slice();
          bestScore = s;
        }
        return;
      }
      for (var i = 1; i < all.length; i++) {
        if (used[i]) continue;
        used[i] = true;
        perm.push(i);
        walk();
        perm.pop();
        used[i] = false;
      }
    })();
    var out = best.map(function (i) {
      return all[i];
    });
    brandMemo[key] = out.slice();
    return out;
  }

  // A primary with a hue to give: the step each mode would draw it with keeps the chroma floor.
  function colorful(primary, sets) {
    return ['light', 'dark'].every(function (m) {
      return color.toOklch(markStep(primary, [sets[m].background, sets[m].surface], m)).C >= CHART_CHROMA;
    });
  }

  /* The brand seed of a "brand" template: the primary when each mode's step of it keeps the chroma floor; else, for a
     primary with a hue (a muted, very dark or teal one), that hue made chart-ready: OKLCH chroma 0.16 (or as much as
     the screen shows), at the lightness from 0.45 to 0.70 (in steps of 0.05) nearest the primary's whose steps keep
     the floor; a gray primary (or a hue that cannot keep it) gives none. */
  var BRAND_MIN_HUE = 0.04; // below this chroma a primary is a gray (its hue is only a tint)
  function brandSeed(primary, sets) {
    if (colorful(primary, sets)) return primary;
    var o = color.toOklch(primary);
    if (o.C < BRAND_MIN_HUE) return null;
    var best = null;
    var near = Infinity;
    for (var L = 0.45; L <= 0.7001; L += 0.05) {
      var seed = color.toHex({ L: L, C: 0.16, H: o.H });
      var d = Math.abs(L - o.L);
      if (d < near - 1e-9 && colorful(seed, sets)) {
        best = seed;
        near = d;
      }
    }
    return best;
  }

  /* The chart colors of an identity.
       spec    { categorical: [8 × '#rrggbb'], sequential: { start, end }, diverging: { low, mid, high },
                 derive?: 'brand' }
       sets    modes.derive(...) (its light and dark sets: background, surface, primary)
     → { light: { categorical: [8], sequential: [5], diverging: [low, mid, high] }, dark: { same } } */
  function chart(spec, sets) {
    if (!spec || !Array.isArray(spec.categorical) || spec.categorical.length !== CHART_SLOTS)
      throw new Error('Hawiya.modes: chart colors need ' + CHART_SLOTS + ' categorical seeds');
    var seeds = {
      categorical: spec.categorical.map(color.normalizeHex),
      sequential: { start: color.normalizeHex(spec.sequential.start), end: color.normalizeHex(spec.sequential.end) },
      diverging: {
        low: color.normalizeHex(spec.diverging.low),
        mid: color.normalizeHex(spec.diverging.mid),
        high: color.normalizeHex(spec.diverging.high)
      }
    };
    var brand = spec.derive === 'brand' ? brandSeed(sets.light.primary, sets) || brandSeed(sets.light.secondary, sets) : null;
    if (brand) {
      seeds.categorical = brandOrder(seeds.categorical, brand, sets);
      var P = ramp.generate(brand).steps;
      seeds.sequential = { start: P[1], end: P[8] };
    }
    var seq = { light: sequentialSteps(seeds.sequential.start, seeds.sequential.end, [sets.light.background, sets.light.surface]) };
    return { light: chartMode(seeds, sets.light, 'light', seq), dark: chartMode(seeds, sets.dark, 'dark', seq) };
  }

  /* What keeps one mode's chart colors from doing their job (empty when none), and the worst adjacent distances:
     → { problems: [text], cvd, normal } */
  function chartProblems(colors, set, mode) {
    var out = [];
    var bgs = [set.background, set.surface];
    var cat = colors.categorical;
    cat.forEach(function (c, i) {
      var o = color.toOklch(c);
      if (!readableOn(c, bgs, CHART_UI))
        out.push('series ' + (i + 1) + ' ' + c + ' is below 3:1 on the ' + mode + ' background or surface');
      if (o.L < CHART_BAND[mode][0] || o.L > CHART_BAND[mode][1])
        out.push('series ' + (i + 1) + ' ' + c + ' is outside the ' + mode + ' lightness band (L ' + o.L.toFixed(2) + ')');
      if (o.C < CHART_CHROMA) out.push('series ' + (i + 1) + ' ' + c + ' reads as gray (chroma ' + o.C.toFixed(3) + ')');
    });
    var cvd = Infinity;
    var normal = Infinity;
    for (var i = 1; i < cat.length; i++) {
      var d = cvdDelta(cat[i - 1], cat[i]);
      var n = deltaE(cat[i - 1], cat[i]);
      if (d < cvd) cvd = d;
      if (n < normal) normal = n;
      if (d < CVD_FLOOR)
        out.push('series ' + i + ' and ' + (i + 1) + ' look alike with a red-green deficiency (ΔE ' + d.toFixed(1) + ')');
      if (n < NORMAL_FLOOR)
        out.push('series ' + i + ' and ' + (i + 1) + ' are too close for normal vision (ΔE ' + n.toFixed(1) + ')');
    }
    var seq = colors.sequential;
    var L = seq.map(function (c) {
      return color.toOklch(c).L;
    });
    for (var k = 1; k < L.length; k++) {
      if (mode === 'light' ? !(L[k] < L[k - 1]) : !(L[k] > L[k - 1])) {
        out.push('the sequential steps do not run ' + (mode === 'light' ? 'light to dark' : 'dark to light'));
        break;
      }
    }
    if (!readableOn(seq[seq.length - 1], bgs, CHART_UI)) out.push('the strongest sequential step is below 3:1');
    var dv = colors.diverging;
    if (!readableOn(dv[0], bgs, CHART_UI) || !readableOn(dv[2], bgs, CHART_UI))
      out.push('a diverging end is below 3:1 on the ' + mode + ' background or surface');
    if (color.toOklch(dv[1]).C > 0.04) out.push('the diverging midpoint is not a neutral');
    return { problems: out, cvd: cvd, normal: normal };
  }

  return {
    AA: AA,
    AAA: AAA,
    UI: UI,
    KEYS: KEYS,
    STATUS: STATUS,
    FULL_TINT_AT: FULL_TINT_AT,
    derive: derive,
    chart: chart,
    chartProblems: chartProblems,
    CHART: { slots: CHART_SLOTS, steps: SEQ_STEPS, cvdFloor: CVD_FLOOR, cvdTarget: CVD_TARGET, normalFloor: NORMAL_FLOOR },
    deltaE: deltaE,
    cvdDelta: cvdDelta
  };
});
