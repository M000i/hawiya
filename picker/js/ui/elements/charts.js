/*
 * Charts (add-ons batch 4, the owner's dashboards): chart colors, chart and number style, number cards.
 * Browser: window.Hawiya.galleryParts['chart-colors'], .charts and .kpi. Load core/modes.js, core/locale.js,
 * library.js, state.js, preview.js (H.preview.chartOf, .sparkline, .delta, .live, .kpi) and the gallery first.
 *
 * - Chart colors: one card per template, its eight series colors as this identity draws them in light mode; under the
 *   cards the identity's colors in light and in dark (series, sequential steps, diverging low / mid / high), a live
 *   bar chart, line chart and donut in them, and a note on color vision (the smallest distance between neighbours
 *   for a red-green deficiency, from modes.chartProblems).
 * - Chart and number style: one card per template, a small drawing in its style; a row of choices for each of its
 *   nine parts (an adjustment of the template, dropped when it equals the template's own value); the same small
 *   charts, a change mark, a number and the live marker redrawn as chosen.
 * - Number cards: one card per template, its real recipe (two cards, a rise and a fall); under them four live cards
 *   with a sparkline, a change and a target, as the preview's scenes get them (ctx.kpi).
 *
 * Samples are pictures: their shadow roots are inert, so a click chooses the card around them. An identity made before
 * an element has none of it in its files (resolve.js, Charts): the panel shows the defaults it is built with, says so,
 * and the first choice made here writes the element into the choices. Every word comes from the dictionaries; colors
 * come only from the built identity (checked #rrggbb values) and are set as style properties.
 */
(function () {
  'use strict';

  var H = (window.Hawiya = window.Hawiya || {});
  H.galleryParts = H.galleryParts || {};

  var SVG = 'http://www.w3.org/2000/svg';
  var HEX = /^#[0-9a-f]{6}$/;
  // The nine parts of the chart and number style, each with its choices (resolve.CHARTS, in the panel's order).
  var PARTS = [
    {
      id: 'bars',
      key: 'gallery.charts.bars.label',
      items: [
        { id: 'rounded', key: 'gallery.charts.bars.rounded' },
        { id: 'square', key: 'gallery.charts.bars.square' }
      ]
    },
    {
      id: 'lines',
      key: 'gallery.charts.lines.label',
      items: [
        { id: 'straight', key: 'gallery.charts.lines.straight' },
        { id: 'smooth', key: 'gallery.charts.lines.smooth' }
      ]
    },
    {
      id: 'weight',
      key: 'gallery.charts.weight.label',
      items: [
        { id: 'thin', key: 'gallery.charts.weight.thin' },
        { id: 'bold', key: 'gallery.charts.weight.bold' }
      ]
    },
    {
      id: 'area',
      key: 'gallery.charts.area.label',
      items: [
        { id: 'none', key: 'gallery.charts.area.none' },
        { id: 'soft', key: 'gallery.charts.area.soft' }
      ]
    },
    {
      id: 'grid',
      key: 'gallery.charts.grid.label',
      items: [
        { id: 'none', key: 'gallery.charts.grid.none' },
        { id: 'light', key: 'gallery.charts.grid.light' },
        { id: 'full', key: 'gallery.charts.grid.full' }
      ]
    },
    {
      id: 'labels',
      key: 'gallery.charts.labels.label',
      items: [
        { id: 'axis', key: 'gallery.charts.labels.axis' },
        { id: 'direct', key: 'gallery.charts.labels.direct' }
      ]
    },
    {
      id: 'numbers',
      key: 'gallery.charts.numbers.label',
      items: [
        { id: 'full', key: 'gallery.charts.numbers.full' },
        { id: 'compact', key: 'gallery.charts.numbers.compact' }
      ]
    },
    {
      id: 'delta',
      key: 'gallery.charts.delta.label',
      items: [
        { id: 'arrow-color', key: 'gallery.charts.delta.arrowColor' },
        { id: 'color', key: 'gallery.charts.delta.color' },
        { id: 'text', key: 'gallery.charts.delta.text' }
      ]
    },
    {
      id: 'live',
      key: 'gallery.charts.live.label',
      items: [
        { id: 'dot', key: 'gallery.charts.live.dot' },
        { id: 'pulse', key: 'gallery.charts.live.pulse' },
        { id: 'badge', key: 'gallery.charts.live.badge' }
      ]
    }
  ];
  // The chart colors' rows and the two modes they are shown in.
  var KINDS = [
    { id: 'categorical', key: 'gallery.chartColors.categorical' },
    { id: 'sequential', key: 'gallery.chartColors.sequential' },
    { id: 'diverging', key: 'gallery.chartColors.diverging' }
  ];
  var MODES = [
    { id: 'light', key: 'gallery.chartColors.light' },
    { id: 'dark', key: 'gallery.chartColors.dark' }
  ];
  // The color-vision note: neighbours apart (8 or more), or close enough that the series need names on the chart.
  var CVD = { apart: { key: 'gallery.chartColors.cvd' }, close: { key: 'gallery.chartColors.cvdLabels' } };
  var QUARTERS = [
    { key: 'gallery.chart.s.qa' },
    { key: 'gallery.chart.s.qb' },
    { key: 'gallery.chart.s.qc' },
    { key: 'gallery.chart.s.qd' }
  ];

  function uiLang() {
    return H.i18n && H.i18n.lang ? H.i18n.lang() : 'ar';
  }
  function previewMode() {
    return H.preview && H.preview.mode ? H.preview.mode() : 'light';
  }
  function numeralsOf(identity) {
    var ext = identity.extensions || {};
    return H.locale ? H.locale.of(ext).numerals : ext.numerals;
  }

  /* ---------- the small charts (shared by the three panels) ---------- */

  function svgEl(tag, attrs) {
    var n = document.createElementNS(SVG, tag);
    Object.keys(attrs || {}).forEach(function (k) {
      n.setAttribute(k, String(attrs[k]));
    });
    return n;
  }

  // A bar from the baseline up, its value end square or rounded (the baseline end stays square).
  function barPath(x, y, w, h, rounded) {
    var r = rounded ? Math.min(3, w / 2, h) : 0;
    var b = y + h;
    return (
      'M' +
      x +
      ' ' +
      b +
      ' L' +
      x +
      ' ' +
      (y + r) +
      (r ? ' Q' + x + ' ' + y + ' ' + (x + r) + ' ' + y : '') +
      ' L' +
      (x + w - r) +
      ' ' +
      y +
      (r ? ' Q' + (x + w) + ' ' + y + ' ' + (x + w) + ' ' + (y + r) : '') +
      ' L' +
      (x + w) +
      ' ' +
      b +
      ' Z'
    );
  }

  function linePath(pts, smooth) {
    var d = 'M' + pts[0][0].toFixed(1) + ' ' + pts[0][1].toFixed(1);
    for (var i = 1; i < pts.length; i++) {
      if (smooth) {
        var mx = ((pts[i - 1][0] + pts[i][0]) / 2).toFixed(1);
        d +=
          ' C' +
          mx +
          ' ' +
          pts[i - 1][1].toFixed(1) +
          ' ' +
          mx +
          ' ' +
          pts[i][1].toFixed(1) +
          ' ' +
          pts[i][0].toFixed(1) +
          ' ' +
          pts[i][1].toFixed(1);
      } else d += ' L' + pts[i][0].toFixed(1) + ' ' + pts[i][1].toFixed(1);
    }
    return d;
  }

  // Gridlines in the plot area (x0..x1, y0..y1): none, horizontal hairlines, or both directions.
  function grid(svg, style, x0, x1, y0, y1, rows, cols) {
    if (style.grid === 'none') return;
    for (var r = 0; r <= rows; r++) {
      var y = y0 + ((y1 - y0) * r) / rows;
      svg.appendChild(svgEl('line', { x1: x0, x2: x1, y1: y, y2: y, class: 'cg-grid' }));
    }
    if (style.grid === 'full')
      for (var c = 0; c <= cols; c++) {
        var x = x0 + ((x1 - x0) * c) / cols;
        svg.appendChild(svgEl('line', { x1: x, x2: x, y1: y0, y2: y1, class: 'cg-grid' }));
      }
  }

  // A number or a name in a chart (data or a dictionary text, given by the caller).
  function label(svg, x, y, text, cls, anchor) {
    var n = svgEl('text', { x: x, y: y, class: cls, 'text-anchor': anchor || 'middle' });
    n.textContent = text;
    svg.appendChild(n);
    return n;
  }

  /* The sample data: three cities, four quarters, two weeks of visits, five sources. Words from the dictionaries. */
  var BARS = [
    [120, 95, 70],
    [150, 110, 60],
    [135, 130, 85],
    [175, 120, 95]
  ];
  var LINES = [
    [42, 48, 45, 58, 61, 57, 70],
    [30, 33, 39, 36, 42, 47, 45]
  ];
  var SHARES = [38, 24, 17, 13, 8];

  // The plot's width and height (a viewBox), and how a chart reads in a right-to-left page: its marks mirrored (the
  // first quarter at the start, the axis at the start edge), its words and numbers placed where the marks are but
  // never mirrored themselves.
  var W = 200;
  var PH = 132;
  function marks(svg, o) {
    var g = svgEl('g');
    if (o.rtl) g.setAttribute('transform', 'matrix(-1 0 0 1 ' + W + ' 0)');
    svg.appendChild(g);
    return g;
  }
  function at(o, x) {
    return o.rtl ? W - x : x;
  }
  function side(o, anchor) {
    if (!o.rtl || anchor === 'middle') return anchor;
    return anchor === 'end' ? 'start' : 'end';
  }

  function barChart(o) {
    var style = o.style;
    var svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + PH, class: 'cg-svg', 'data-chart': 'bars' });
    var g = marks(svg, o);
    var x0 = style.labels === 'axis' ? 30 : 6;
    var x1 = W - 4;
    var y0 = 14;
    var y1 = PH - 18;
    var max = 200;
    grid(g, style, x0, x1, y0, y1, 4, 4);
    if (style.labels === 'axis')
      for (var r = 0; r <= 4; r++)
        label(svg, at(o, x0 - 4), y1 - ((y1 - y0) * r) / 4 + 3, o.num((max * r) / 4), 'cg-tick', side(o, 'end'));
    g.appendChild(svgEl('line', { x1: x0, x2: x1, y1: y1, y2: y1, class: 'cg-base' }));
    var group = (x1 - x0) / BARS.length;
    var bw = Math.min(12, (group - 10) / 3 - 2);
    BARS.forEach(function (vals, gi) {
      var gx = x0 + group * gi + (group - (bw * 3 + 4)) / 2;
      vals.forEach(function (v, s) {
        var h = ((y1 - y0) * v) / max;
        var x = gx + s * (bw + 2);
        g.appendChild(
          svgEl('path', {
            d: barPath(x, y1 - h, bw, h, style.bars === 'rounded'),
            fill: 'var(--color-chart-' + (s + 1) + ')',
            'data-series': s + 1
          })
        );
        // Direct labels are selective: the first series only, never a number on every bar.
        if (style.labels === 'direct' && s === 0) label(svg, at(o, x + bw / 2), y1 - h - 3, o.num(v), 'cg-value');
      });
      label(svg, at(o, x0 + group * gi + group / 2), y1 + 13, o.t(QUARTERS[gi].key), 'cg-tick');
    });
    return svg;
  }

  function lineChart(o) {
    var style = o.style;
    var svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + PH, class: 'cg-svg', 'data-chart': 'lines' });
    var g = marks(svg, o);
    var x0 = style.labels === 'axis' ? 26 : 6;
    var x1 = style.labels === 'direct' ? W - 30 : W - 6;
    var y0 = 14;
    var y1 = PH - 18;
    var max = 80;
    grid(g, style, x0, x1, y0, y1, 4, 6);
    if (style.labels === 'axis')
      for (var r = 0; r <= 4; r++)
        label(svg, at(o, x0 - 4), y1 - ((y1 - y0) * r) / 4 + 3, o.num((max * r) / 4), 'cg-tick', side(o, 'end'));
    g.appendChild(svgEl('line', { x1: x0, x2: x1, y1: y1, y2: y1, class: 'cg-base' }));
    LINES.forEach(function (vals, s) {
      var pts = vals.map(function (v, i) {
        return [x0 + ((x1 - x0) * i) / (vals.length - 1), y1 - ((y1 - y0) * v) / max];
      });
      var d = linePath(pts, style.lines === 'smooth');
      var c = 'var(--color-chart-' + (s + 1) + ')';
      if (style.area === 'soft')
        g.appendChild(
          svgEl('path', {
            d: d + ' L' + x1 + ' ' + y1 + ' L' + x0 + ' ' + y1 + ' Z',
            fill: c,
            'fill-opacity': 0.12,
            stroke: 'none'
          })
        );
      g.appendChild(
        svgEl('path', {
          d: d,
          fill: 'none',
          stroke: c,
          'stroke-width': style.weight === 'bold' ? 3 : 2,
          'stroke-linecap': 'round',
          'stroke-linejoin': 'round',
          'data-series': s + 1,
          'data-curve': style.lines
        })
      );
      var end = pts[pts.length - 1];
      // The end of each line: a marker ringed in the surface, so it stays apart from the other line.
      g.appendChild(svgEl('circle', { cx: end[0], cy: end[1], r: 4, fill: c, class: 'cg-ring' }));
      if (style.labels === 'direct')
        label(svg, at(o, end[0] + 7), end[1] + 3, o.num(vals[vals.length - 1]), 'cg-value', side(o, 'start'));
    });
    return svg;
  }

  function donut(o) {
    var svg = svgEl('svg', { viewBox: '0 0 140 140', class: 'cg-svg cg-donut', 'data-chart': 'donut' });
    var total = SHARES.reduce(function (a, b) {
      return a + b;
    }, 0);
    var at = -Math.PI / 2;
    var R = 58;
    var r = 36;
    SHARES.forEach(function (v, i) {
      var a1 = at + (2 * Math.PI * v) / total;
      var large = a1 - at > Math.PI ? 1 : 0;
      var p = function (rad, ang) {
        return (70 + rad * Math.cos(ang)).toFixed(2) + ' ' + (70 + rad * Math.sin(ang)).toFixed(2);
      };
      svg.appendChild(
        svgEl('path', {
          d:
            'M' +
            p(R, at) +
            ' A' +
            R +
            ' ' +
            R +
            ' 0 ' +
            large +
            ' 1 ' +
            p(R, a1) +
            ' L' +
            p(r, a1) +
            ' A' +
            r +
            ' ' +
            r +
            ' 0 ' +
            large +
            ' 0 ' +
            p(r, at) +
            ' Z',
          fill: 'var(--color-chart-' + (i + 1) + ')',
          class: 'cg-slice',
          'data-series': i + 1
        })
      );
      at = a1;
    });
    label(svg, 70, 74, o.num(total * 113), 'cg-center');
    return svg;
  }

  // A legend: a key for each series, its name beside it (the color is never the only way to tell them apart).
  function legend(names) {
    var box = document.createElement('div');
    box.className = 'cg-legend';
    names.forEach(function (name, i) {
      var item = document.createElement('span');
      var key = document.createElement('span');
      key.className = 'cg-key';
      key.style.background = 'var(--color-chart-' + (i + 1) + ')';
      item.appendChild(key);
      item.appendChild(document.createTextNode(name));
      box.appendChild(item);
    });
    return box;
  }

  // A chart with its title (a dictionary text) and legend.
  function figure(text, chart, names) {
    var f = document.createElement('figure');
    f.className = 'cg-figure';
    var cap = document.createElement('figcaption');
    cap.textContent = text;
    f.appendChild(cap);
    f.appendChild(chart);
    if (names) f.appendChild(legend(names));
    return f;
  }

  var STAGE =
    ':host{display:block;inline-size:100%}' +
    '.cg-stage{display:grid;gap:12px;box-sizing:border-box;inline-size:100%;padding:12px;border-radius:inherit;' +
    'pointer-events:none;background:var(--color-background);color:var(--color-on-surface);font-family:var(--font-body);' +
    'line-height:var(--line-height);font-size:13px}' +
    '.cg-row{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,190px),1fr));gap:12px;align-items:start}' +
    '.cg-figure{display:grid;gap:6px;margin:0;min-inline-size:0;padding:10px;background:var(--color-surface);' +
    'border:1px solid var(--color-border);border-radius:var(--radius-md)}' +
    '.cg-figure figcaption{font-weight:700;font-size:12px}' +
    '.cg-svg{display:block;inline-size:100%;block-size:auto;overflow:visible}' +
    '.cg-donut{max-inline-size:140px;justify-self:center}' +
    '.cg-grid{stroke:var(--color-border);stroke-width:1;vector-effect:non-scaling-stroke}' +
    '.cg-base{stroke:var(--color-control-border);stroke-width:1;vector-effect:non-scaling-stroke}' +
    '.cg-tick{fill:var(--color-muted-text);font-size:10px;font-family:var(--font-numerals)}' +
    '.cg-value{fill:var(--color-on-surface);font-size:10px;font-weight:700;font-family:var(--font-numerals)}' +
    '.cg-center{fill:var(--color-on-surface);font-size:13px;font-weight:700;font-family:var(--font-numerals)}' +
    '.cg-slice,.cg-ring{stroke:var(--color-surface);stroke-width:2}' +
    '.cg-legend{display:flex;flex-wrap:wrap;gap:4px 10px;color:var(--color-muted-text);font-size:11px}' +
    '.cg-legend>span{display:inline-flex;align-items:center;gap:4px}' +
    '.cg-key{flex:none;inline-size:9px;block-size:9px;border-radius:2px}' +
    '.cg-marks{display:flex;flex-wrap:wrap;align-items:center;gap:8px 16px}' +
    '.cg-number{font-family:var(--font-numerals);font-weight:700;font-size:18px}' +
    '.cg-kpis{display:grid}' +
    '.hw-icon{display:inline-flex;align-items:center;justify-content:center;flex:none;inline-size:1.25em;' +
    'block-size:1.25em}.hw-icon svg{inline-size:100%;block-size:100%}' +
    '@media (prefers-reduced-motion: reduce){.cg-stage *{transition:none!important;animation:none!important}}';

  // The preview's own marks (ctx.delta, ctx.liveMark) need its base rules: the few the samples use.
  var MARKS =
    '.hw-sr{position:absolute;inline-size:1px;block-size:1px;margin:-1px;padding:0;overflow:hidden;' +
    'clip-path:inset(50%);white-space:nowrap;border:0}' +
    '.hw-delta{display:inline-flex;align-items:center;gap:.2em;font-variant-numeric:tabular-nums;white-space:nowrap;' +
    'font-weight:600}.hw-delta-arrow{font-size:.75em}.hw-delta--up{color:var(--color-success)}' +
    '.hw-delta--down{color:var(--color-danger)}' +
    '.hw-live{display:inline-flex;align-items:center;gap:.4em;font-size:.85em;font-weight:600;' +
    'color:var(--color-on-surface);white-space:nowrap}' +
    '.hw-live-dot{position:relative;flex:none;inline-size:.55em;block-size:.55em;border-radius:50%;' +
    'background:var(--color-success)}' +
    '.hw-live[data-live="pulse"] .hw-live-dot::after{content:"";position:absolute;inset:0;border-radius:inherit;' +
    'background:var(--color-success);animation:cg-pulse 1.6s ease-out infinite}' +
    '@keyframes cg-pulse{from{transform:scale(1);opacity:.6}to{transform:scale(2.6);opacity:0}}' +
    '.hw-live[data-live="badge"]{padding-block:.1em;padding-inline:.55em;color:var(--color-danger);' +
    'border:1px solid currentColor;border-radius:var(--radius-full)}' +
    '.hw-live[data-live="badge"] .hw-live-dot{background:currentColor}';

  function recipeCss(element, id) {
    var tpl = H.library.find(element, id) || H.library.find(element, H.resolve.DEFAULTS[element]);
    return tpl && tpl.recipe && H.recipe && !H.recipe.check(tpl.recipe).length ? tpl.recipe.css : '';
  }

  // A stage in its own shadow root, in the identity's variables for a mode (and the given chart colors).
  function stage(host, identity, mode, chart, css) {
    var root = host.shadowRoot || host.attachShadow({ mode: 'open' });
    root.textContent = '';
    var style = document.createElement('style');
    css = STAGE + MARKS + (css || '');
    style.textContent = css;
    var box = document.createElement('div');
    box.className = 'cg-stage';
    box.setAttribute('inert', '');
    box.setAttribute('data-mode', mode);
    box.setAttribute('dir', uiLang() === 'en' ? 'ltr' : 'rtl');
    box.setAttribute('lang', uiLang());
    box.style.colorScheme = mode;
    H.generate.cssVariables(identity, mode).forEach(function (p) {
      box.style.setProperty(p[0], p[1]);
    });
    H.preview.chartVars(chart).forEach(function (p) {
      box.style.setProperty(p[0], p[1]);
    });
    box.style.setProperty('--line-height', String(identity.tokens.font.lineHeight[uiLang() === 'en' ? 'en' : 'ar']));
    root.appendChild(style);
    root.appendChild(box);
    return box;
  }

  // Numbers in the interface language, in the identity's digits, as the chart style writes them.
  function numberFn(identity, style) {
    var L = uiLang();
    var numerals = numeralsOf(identity);
    return function (n) {
      return H.locale ? H.locale.compact(n, L, numerals, style.numbers, { maximumFractionDigits: 1 }) : String(n);
    };
  }

  // The three small charts, in a chart's colors and style.
  function drawCharts(box, identity, chart, t) {
    var o = { style: chart.style, num: numberFn(identity, chart.style), t: t, rtl: uiLang() !== 'en' };
    var row = document.createElement('div');
    row.className = 'cg-row';
    row.appendChild(
      figure(t('gallery.chart.s.barsTitle'), barChart(o), [
        t('gallery.chart.s.riyadh'),
        t('gallery.chart.s.jeddah'),
        t('gallery.chart.s.dammam')
      ])
    );
    row.appendChild(
      figure(t('gallery.chart.s.linesTitle'), lineChart(o), [
        t('gallery.chart.s.thisWeek'),
        t('gallery.chart.s.lastWeek')
      ])
    );
    row.appendChild(
      figure(t('gallery.chart.s.donutTitle'), donut(o), [
        t('gallery.chart.s.search'),
        t('gallery.chart.s.direct'),
        t('gallery.chart.s.social'),
        t('gallery.chart.s.email'),
        t('gallery.chart.s.other')
      ])
    );
    box.appendChild(row);
  }

  /* ---------- chart colors ---------- */

  function swatch(c, label) {
    var sw = document.createElement('span');
    sw.className = 'c-swatch';
    if (HEX.test(c)) sw.style.backgroundColor = c;
    sw.setAttribute('data-hex', c);
    sw.setAttribute('title', label + ' ' + c);
    return sw;
  }

  // The chart colors a template would give this identity (light mode, as the card shows them).
  function derivedOf(tpl, identity) {
    var read = H.resolve.chartSpec(tpl);
    if (read.problems.length) return null;
    try {
      return H.modes.chart(read.spec, identity.tokens.color);
    } catch (e) {
      return null;
    }
  }

  var shownColors = null;
  var shownStyle = null;
  var shownKpi = null;
  document.addEventListener('hawiya:preview', function () {
    if (!H.state) return;
    var id = H.state.identity();
    if (shownColors && shownColors.isConnected) drawColors(shownColors, id, H.i18n.t);
    if (shownStyle && shownStyle.isConnected) drawStyle(shownStyle, id, H.i18n.t);
    if (shownKpi && shownKpi.isConnected) drawKpi(shownKpi, id, H.i18n.t);
  });

  function drawColors(panel, identity, t) {
    // The cards: each template's eight series as this identity would draw them.
    Array.prototype.forEach.call(panel.querySelectorAll('[data-chart-template]'), function (box) {
      var tpl = H.library.find('chart-colors', box.getAttribute('data-chart-template'));
      var d = tpl ? derivedOf(tpl, identity) : null;
      box.textContent = '';
      if (!d) return;
      d.light.categorical.forEach(function (c, i) {
        var sw = swatch(c, t('gallery.chartColors.series', { n: i + 1 }));
        sw.setAttribute('data-series', String(i + 1));
        box.appendChild(sw);
      });
    });
    var older = panel.querySelector('[data-chart-older]');
    var light = H.preview.chartOf(identity, 'light');
    if (older) older.hidden = light.present.colors;
    ['light', 'dark'].forEach(function (mode) {
      var c = mode === 'light' ? light : H.preview.chartOf(identity, 'dark');
      KINDS.forEach(function (k) {
        var kind = k.id;
        var steps = panel.querySelector('[data-chart-mode="' + mode + '"][data-chart-kind="' + kind + '"] .c-steps');
        if (!steps || !c.colors) return;
        steps.textContent = '';
        c.colors[kind].forEach(function (hex, i) {
          var sw = swatch(hex, t(k.key) + ' ' + (i + 1));
          sw.setAttribute('data-step', String(i + 1));
          steps.appendChild(sw);
        });
      });
    });
    // The color-vision note: the smallest distance between neighbours, in each mode.
    var note = panel.querySelector('[data-chart-cvd]');
    if (note && light.colors) {
      var worst = ['light', 'dark'].map(function (mode) {
        var c = mode === 'light' ? light : H.preview.chartOf(identity, 'dark');
        return H.modes.chartProblems(c.colors, identity.tokens.color[mode], mode).cvd;
      });
      var low = Math.min(worst[0], worst[1]);
      var fmt = function (v) {
        return H.locale
          ? H.locale.number(v, uiLang(), numeralsOf(identity), { maximumFractionDigits: 1 })
          : v.toFixed(1);
      };
      var apart = low >= H.modes.CHART.cvdTarget;
      var values = { light: fmt(worst[0]), dark: fmt(worst[1]), target: fmt(H.modes.CHART.cvdTarget) };
      note.setAttribute('data-cvd', low.toFixed(1));
      note.setAttribute('data-cvd-ok', String(apart));
      // Below the target (6 to 8), the series must be named on the chart, not only in a legend.
      note.textContent = t(CVD[apart ? 'apart' : 'close'].key, values);
    }
    var host = panel.querySelector('[data-chart-sample]');
    if (host) {
      var mode = previewMode();
      var chart = mode === 'light' ? light : H.preview.chartOf(identity, 'dark');
      drawCharts(stage(host, identity, mode, chart), identity, chart, t);
    }
  }

  function colorsRow(ctx, mode, k) {
    var row = ctx.el('div', 'c-ramp');
    row.setAttribute('data-chart-mode', mode);
    row.setAttribute('data-chart-kind', k.id);
    var name = ctx.el('span', 'c-ramp-name');
    name.setAttribute('data-i18n', k.key);
    name.textContent = ctx.t(k.key);
    row.appendChild(name);
    row.appendChild(ctx.el('span', 'c-steps'));
    return row;
  }

  H.galleryParts['chart-colors'] = {
    sample: function (tpl, ctx) {
      var box = ctx.el('span', 'g-sample c-dots cg-dots');
      box.setAttribute('data-chart-template', tpl.id);
      box.setAttribute('aria-hidden', 'true');
      if (tpl.extras && tpl.extras.derive === 'brand') box.setAttribute('data-brand', 'true');
      return box;
    },

    after: function (ctx) {
      var box = ctx.el('div', 'c-custom cg-result');
      var older = ctx.el('p', 'note');
      older.setAttribute('data-chart-older', '');
      older.setAttribute('data-i18n', 'gallery.chartColors.older');
      older.textContent = ctx.t('gallery.chartColors.older');
      older.hidden = true;
      box.appendChild(older);
      MODES.forEach(function (m) {
        var result = ctx.el('div', 'c-result');
        result.setAttribute('data-chart-result', m.id);
        var title = ctx.el('p', 'c-title');
        title.setAttribute('data-i18n', m.key);
        title.textContent = ctx.t(m.key);
        result.appendChild(title);
        KINDS.forEach(function (k) {
          result.appendChild(colorsRow(ctx, m.id, k));
        });
        box.appendChild(result);
      });
      var sample = ctx.el('div', 'c-result');
      var st = ctx.el('p', 'c-title');
      st.setAttribute('data-i18n', 'gallery.chartColors.sample');
      st.textContent = ctx.t('gallery.chartColors.sample');
      sample.appendChild(st);
      var host = ctx.el('span', 'c-sample cg-sample');
      host.setAttribute('data-chart-sample', '');
      host.setAttribute('aria-hidden', 'true');
      sample.appendChild(host);
      box.appendChild(sample);
      var cvd = ctx.el('p', 'note');
      cvd.setAttribute('data-chart-cvd', '');
      box.appendChild(cvd);
      var brand = ctx.el('p', 'note');
      brand.setAttribute('data-i18n', 'gallery.chartColors.brand');
      brand.textContent = ctx.t('gallery.chartColors.brand');
      box.appendChild(brand);
      return box;
    },

    update: function (panel, ctx) {
      shownColors = panel;
      drawColors(panel, ctx.identity, ctx.t);
    }
  };

  /* ---------- chart and number style ---------- */

  function ownPart(tpl, part) {
    var a = tpl && tpl.tokens && tpl.tokens.charts;
    return a && a[part] ? a[part].$value : undefined;
  }

  // The chart style in the choices: an identity made before the element takes the template it is built with.
  function materialize(c, identity) {
    if (!c.selections.charts) {
      var built = identity && identity.selections && identity.selections.charts;
      c.selections.charts = built ? JSON.parse(JSON.stringify(built)) : { template: H.resolve.DEFAULTS.charts };
    }
    return c.selections.charts;
  }

  // One part set on the choices: an adjustment of the template, dropped when it is the template's own value.
  function setPart(c, part, value, identity) {
    var s = materialize(c, identity);
    var tpl = H.library.find('charts', s.template);
    var ov = s.overrides || {};
    if (ownPart(tpl, part) === value) delete ov[part];
    else ov[part] = value;
    if (Object.keys(ov).length) s.overrides = ov;
    else delete s.overrides;
  }

  // A card's drawing: three bars and a line in the template's style, in the tool's own colors.
  function styleDrawing(ctx, tpl) {
    var style = {};
    PARTS.forEach(function (p) {
      style[p.id] = ownPart(tpl, p.id);
    });
    var wrap = ctx.el('span', 'g-sample cs-mini');
    wrap.setAttribute('aria-hidden', 'true');
    var svg = svgEl('svg', { viewBox: '0 0 120 60', class: 'cs-svg' });
    grid(svg, style, 4, 116, 6, 54, 3, 4);
    [30, 44, 22, 38].forEach(function (v, i) {
      svg.appendChild(
        svgEl('path', { d: barPath(10 + i * 14, 54 - v, 9, v, style.bars === 'rounded'), class: 'cs-bar' })
      );
    });
    var pts = [
      [64, 40],
      [76, 30],
      [88, 34],
      [100, 18],
      [112, 22]
    ];
    var d = linePath(pts, style.lines === 'smooth');
    if (style.area === 'soft') svg.appendChild(svgEl('path', { d: d + ' L112 54 L64 54 Z', class: 'cs-area' }));
    svg.appendChild(svgEl('path', { d: d, class: 'cs-line', 'stroke-width': style.weight === 'bold' ? 3 : 1.75 }));
    wrap.appendChild(svg);
    return wrap;
  }

  function currentStyle(identity) {
    return H.preview.chartOf(identity, previewMode()).style;
  }

  function drawStyle(panel, identity, t) {
    var chart = H.preview.chartOf(identity, previewMode());
    var older = panel.querySelector('[data-charts-older]');
    if (older) older.hidden = chart.present.style;
    PARTS.forEach(function (p) {
      Array.prototype.forEach.call(panel.querySelectorAll('[data-charts-' + p.id + ']'), function (b) {
        H.choice.mark(b, b.getAttribute('data-charts-' + p.id) === chart.style[p.id]);
      });
    });
    var host = panel.querySelector('[data-charts-sample]');
    if (!host) return;
    var box = stage(host, identity, previewMode(), chart);
    drawCharts(box, identity, chart, t);
    // A headline number, two changes, and the live marker, as the style writes them.
    var marks = document.createElement('div');
    marks.className = 'cg-marks';
    var L = uiLang();
    var numerals = numeralsOf(identity);
    var big = document.createElement('span');
    big.className = 'cg-number';
    big.setAttribute('data-charts-number', '');
    var text = H.locale ? H.locale.compact(1250000, L, numerals, chart.style.numbers) : '1250000';
    big.textContent = text;
    marks.appendChild(big);
    marks.appendChild(H.preview.delta(12.4, L, numerals, chart.style));
    marks.appendChild(H.preview.delta(-3.1, L, numerals, chart.style));
    marks.appendChild(H.preview.live(L, chart.style));
    box.appendChild(marks);
  }

  H.galleryParts.charts = {
    setPart: setPart,
    current: currentStyle,

    sample: function (tpl, ctx) {
      return styleDrawing(ctx, tpl);
    },

    // A card sets every part (its adjustments cleared).
    pick: function (c, tpl) {
      c.selections.charts = { template: tpl.id };
    },

    after: function (ctx) {
      var box = ctx.el('div', 'i-settings cs-settings');
      var older = ctx.el('p', 'note');
      older.setAttribute('data-charts-older', '');
      older.setAttribute('data-i18n', 'gallery.charts.older');
      older.textContent = ctx.t('gallery.charts.older');
      older.hidden = true;
      box.appendChild(older);
      PARTS.forEach(function (p) {
        var r = H.gallery.segment(ctx, {
          key: p.key,
          items: p.items,
          attr: 'data-charts-' + p.id,
          pick: function (v) {
            ctx.change(
              function (c) {
                setPart(c, p.id, v, H.state.identity());
              },
              ['charts']
            );
          }
        });
        r.setAttribute('data-charts-part', p.id);
        box.appendChild(r);
      });
      var result = ctx.el('div', 'c-result');
      var title = ctx.el('p', 'c-title');
      title.setAttribute('data-i18n', 'gallery.charts.sample');
      title.textContent = ctx.t('gallery.charts.sample');
      result.appendChild(title);
      var host = ctx.el('span', 'c-sample cg-sample');
      host.setAttribute('data-charts-sample', '');
      host.setAttribute('aria-hidden', 'true');
      result.appendChild(host);
      box.appendChild(result);
      var note = ctx.el('p', 'note');
      note.setAttribute('data-i18n', 'gallery.charts.note');
      note.textContent = ctx.t('gallery.charts.note');
      box.appendChild(note);
      return box;
    },

    update: function (panel, ctx) {
      shownStyle = panel;
      drawStyle(panel, ctx.identity, ctx.t);
    }
  };

  /* ---------- number cards ---------- */

  var SPARKS = [
    [12, 14, 13, 17, 16, 19, 22],
    [30, 28, 31, 27, 26, 24, 23],
    [5, 7, 6, 8, 10, 9, 12],
    [3.1, 3.3, 3.2, 3.6, 3.4, 3.8, 3.9]
  ];

  function kpiTools(identity, chart) {
    var L = uiLang();
    var numerals = numeralsOf(identity);
    var tpl = H.library.find('icons', identity.selections.icons && identity.selections.icons.template);
    return {
      L: L,
      numerals: numerals,
      style: chart.style,
      compact: function (n) {
        return H.locale ? H.locale.compact(n, L, numerals, chart.style.numbers) : String(n);
      },
      icon: function (meaning) {
        var ext = identity.extensions;
        var node =
          tpl && H.icons
            ? H.icons.render(tpl, meaning, { fill: ext.icons.fill, container: 'none', mirror: ext.rtl.mirror })
            : null;
        return node || document.createElement('span');
      }
    };
  }

  // A card's sample: the template's recipe (two cards), its sparkline slots filled.
  function drawKpiCard(host, identity, t) {
    var tpl = H.library.find('kpi', host.getAttribute('data-recipe'));
    var mode = previewMode();
    var chart = H.preview.chartOf(identity, mode);
    var box = stage(host, identity, mode, chart, tpl && tpl.recipe ? recipeCss('kpi', tpl.id) : '');
    if (!tpl || !tpl.recipe) return;
    var L = uiLang();
    var numerals = numeralsOf(identity);
    var num = function (n) {
      return H.locale ? H.locale.compact(n, L, numerals, chart.style.numbers) : String(n);
    };
    var pct = function (v) {
      var d = H.locale ? H.locale.delta(v, L, numerals, chart.style.delta) : { arrow: '', text: v + '%' };
      return (d.arrow ? d.arrow + ' ' : '') + d.text;
    };
    var node = H.preview.fromRecipe(tpl.recipe, {
      label: t('gallery.kpi.s.revenue'),
      value: num(1250000),
      delta: pct(12.4),
      name: t('gallery.kpi.s.returns'),
      amount: num(342),
      change: pct(-3.1)
    });
    Array.prototype.forEach.call(node.querySelectorAll ? node.querySelectorAll('.hw-kpi-spark') : [], function (s, i) {
      s.appendChild(H.preview.sparkline(SPARKS[i], chart.style));
    });
    Array.prototype.forEach.call(node.querySelectorAll ? node.querySelectorAll('.hw-kpi-icon') : [], function (s) {
      s.appendChild(kpiTools(identity, chart).icon('plus'));
    });
    box.appendChild(node);
  }

  function drawKpi(panel, identity, t) {
    Array.prototype.forEach.call(panel.querySelectorAll('[data-recipe]'), function (host) {
      drawKpiCard(host, identity, t);
    });
    var older = panel.querySelector('[data-kpi-older]');
    var comp = identity.extensions.components || {};
    if (older) older.hidden = !!comp.kpi;
    var host = panel.querySelector('[data-kpi-sample]');
    if (!host) return;
    var mode = previewMode();
    var chart = H.preview.chartOf(identity, mode);
    var chosen = comp.kpi || (identity.selections.kpi && identity.selections.kpi.template);
    var box = stage(host, identity, mode, chart, recipeCss('kpi', chosen));
    var tools = kpiTools(identity, chart);
    var group = document.createElement('div');
    group.className = 'hw-kpis';
    group.appendChild(
      H.preview.kpi(t('gallery.kpi.s.revenue'), 1250000, 12.4, { spark: SPARKS[0], icon: 'plus', target: 0.72 }, tools)
    );
    group.appendChild(H.preview.kpi(t('gallery.kpi.s.orders'), 4830, 5.2, { spark: SPARKS[2], icon: 'check' }, tools));
    group.appendChild(
      H.preview.kpi(t('gallery.kpi.s.returns'), 342, -3.1, { spark: SPARKS[1], icon: 'undo', inverse: true }, tools)
    );
    group.appendChild(
      H.preview.kpi(
        t('gallery.kpi.s.conversion'),
        H.locale
          ? H.locale.number(0.039, tools.L, tools.numerals, { style: 'percent', maximumFractionDigits: 1 })
          : '3.9%',
        0,
        {
          spark: SPARKS[3],
          icon: 'user',
          target: 0.45
        },
        tools
      )
    );
    box.appendChild(group);
  }

  H.galleryParts.kpi = {
    sample: function (tpl, ctx) {
      var host = ctx.el('span', 'g-sample c-sample');
      host.setAttribute('data-recipe', tpl.id);
      host.setAttribute('aria-hidden', 'true');
      return host;
    },

    after: function (ctx) {
      var box = ctx.el('div', 'c-custom');
      var older = ctx.el('p', 'note');
      older.setAttribute('data-kpi-older', '');
      older.setAttribute('data-i18n', 'gallery.kpi.older');
      older.textContent = ctx.t('gallery.kpi.older');
      older.hidden = true;
      box.appendChild(older);
      var result = ctx.el('div', 'c-result');
      var title = ctx.el('p', 'c-title');
      title.setAttribute('data-i18n', 'gallery.kpi.sample');
      title.textContent = ctx.t('gallery.kpi.sample');
      result.appendChild(title);
      var host = ctx.el('span', 'c-sample cg-sample');
      host.setAttribute('data-kpi-sample', '');
      host.setAttribute('aria-hidden', 'true');
      result.appendChild(host);
      box.appendChild(result);
      var note = ctx.el('p', 'note');
      note.setAttribute('data-i18n', 'gallery.kpi.note');
      note.textContent = ctx.t('gallery.kpi.note');
      box.appendChild(note);
      return box;
    },

    update: function (panel, ctx) {
      shownKpi = panel;
      drawKpi(panel, ctx.identity, ctx.t);
    }
  };
})();
