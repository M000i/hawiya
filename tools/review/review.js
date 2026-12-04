/*
 * The library review page (task 3.4, R-061, R-065). Served by tools/review-server.js; never published.
 *
 * One element at a time: every template of it, drafts too, each drawn in the landing preview scene in the four
 * states (Arabic and English, light and dark), with the identity the first ready identity gives when this template
 * replaces its choice for the element (the picker's own drawing code: preview.sceneNodes, resolve, generate).
 * «Approve» and «Return to draft» ask the server to change the status in the library file; the counters follow.
 * A template the check finds problems in shows them and cannot be approved (the server refuses it too).
 * Everything from the library is written with textContent / setAttribute; recipes are rebuilt by preview.js from
 * the allow-list. The token comes from the address (#token=...) and is removed from the address bar at once.
 */
(function () {
  'use strict';

  var H = window.Hawiya;
  var R = window.HawiyaReview;
  var ELEMENTS = [
    'colors',
    'modes',
    'fonts',
    'type-scale',
    'radius',
    'shadows',
    'icons',
    'buttons',
    'cards',
    'spacing',
    'direction',
    'status',
    'motion',
    'inputs',
    'alerts',
    'locale',
    'account',
    'chart-colors',
    'charts',
    'kpi',
    'header',
    'footer',
    'site-extras',
    'hero',
    'sections',
    'commerce',
    'mobile-shell',
    'app-icon',
    'app-flows',
    'web-shell',
    'data-table',
    'desktop-shell',
    'ext-shell',
    'ext-pages'
  ];
  var STATES = [
    { lang: 'ar', mode: 'light', key: 'stateArLight' },
    { lang: 'ar', mode: 'dark', key: 'stateArDark' },
    { lang: 'en', mode: 'light', key: 'stateEnLight' },
    { lang: 'en', mode: 'dark', key: 'stateEnDark' }
  ];
  var EASTERN = '٠١٢٣٤٥٦٧٨٩';

  var m = /(?:^#|&)token=([A-Za-z0-9_-]{20,256})(?:&|$)/.exec(location.hash);
  var token = m ? m[1] : null;
  if (token) history.replaceState(null, '', location.pathname);

  var lang = 'ar';
  try {
    if (localStorage.getItem('hawiya.review.lang') === 'en') lang = 'en';
  } catch (e) {
    /* storage blocked: Arabic */
  }
  var data = { elements: {}, identities: [], problems: {} };
  var current = 'colors';
  var observer = null;

  function t(key, params) {
    var s = (R.text[lang] && R.text[lang][key]) || R.text.ar[key] || key;
    return s.replace(/\{([a-z]+)\}/g, function (all, k) {
      return params && Object.prototype.hasOwnProperty.call(params, k) ? String(params[k]) : all;
    });
  }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function say(text, kind) {
    var box = document.getElementById('r-message');
    box.textContent = text || '';
    if (kind) box.setAttribute('data-kind', kind);
    else box.removeAttribute('data-kind');
  }

  function api(path, body) {
    var init = { headers: { 'X-Hawiya-Token': token || '' }, cache: 'no-store' };
    if (body) {
      init.method = 'POST';
      init.headers['Content-Type'] = 'application/json';
      init.body = JSON.stringify(body);
    }
    return fetch(path, init).then(function (res) {
      return res.json().then(
        function (json) {
          return { status: res.status, body: json };
        },
        function () {
          return { status: res.status, body: {} };
        }
      );
    });
  }

  /* ---------- counts ---------- */

  // An entry of an element file that is a template-like object (a broken one is shown, never counted).
  function isEntry(tpl) {
    return !!tpl && typeof tpl === 'object' && !Array.isArray(tpl) && typeof tpl.id === 'string';
  }

  // The entries the picker's code may read (library.find, resolve): template-like objects only.
  function clean(list) {
    return (Array.isArray(list) ? list : []).filter(isEntry);
  }

  function stateOf(tpl) {
    return tpl && tpl.status && tpl.status.state === 'reviewed' ? 'reviewed' : 'draft';
  }

  function count(list) {
    var c = { reviewed: 0, drafts: 0 };
    clean(list).forEach(function (tpl) {
      if (stateOf(tpl) === 'reviewed') c.reviewed++;
      else c.drafts++;
    });
    return c;
  }

  function renderCounts() {
    var all = { reviewed: 0, drafts: 0 };
    ELEMENTS.forEach(function (e) {
      var c = count(data.elements[e]);
      all.reviewed += c.reviewed;
      all.drafts += c.drafts;
    });
    document.getElementById('count-reviewed').textContent = String(all.reviewed);
    document.getElementById('count-drafts').textContent = String(all.drafts);
  }

  /* ---------- interface language ---------- */

  function applyLang() {
    var html = document.documentElement;
    html.lang = lang;
    html.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.title = t('title');
    document.getElementById('r-title').textContent = t('title');
    document.getElementById('r-lang').textContent = t('langToggle');
    document.getElementById('r-tabs').setAttribute('aria-label', t('elementsLabel'));
    Array.prototype.forEach.call(document.querySelectorAll('[data-text]'), function (n) {
      n.textContent = t(n.getAttribute('data-text'));
    });
  }

  /* ---------- tabs ---------- */

  function renderTabs() {
    var nav = document.getElementById('r-tabs');
    nav.textContent = '';
    ELEMENTS.forEach(function (e) {
      var c = count(data.elements[e]);
      var b = el('button', 'r-tab');
      b.type = 'button';
      b.setAttribute('data-element', e);
      b.setAttribute('aria-current', e === current ? 'true' : 'false');
      b.appendChild(document.createTextNode(t('element.' + e) + ' '));
      var small = el(
        'small',
        null,
        c.reviewed + '/' + (c.reviewed + c.drafts) + (data.errors && data.errors[e] ? ' ⚠' : '')
      );
      small.setAttribute('data-tab-count', e);
      b.appendChild(small);
      b.addEventListener('click', function () {
        current = e;
        say('');
        renderTabs();
        renderList();
      });
      nav.appendChild(b);
    });
  }

  /* ---------- identities ---------- */

  // «Calm corporate»'s choices (the first ready identity if it is missing), with any missing choice taken from the
  // first template of its element. By id, not by file order: identities are read in file-name order (task 3.13).
  var BASE_IDENTITY = 'calm-corporate';
  function baseSelections() {
    var first =
      data.identities.filter(function (i) {
        return i && i.id === BASE_IDENTITY;
      })[0] || data.identities[0];
    var sel = {};
    ELEMENTS.forEach(function (e) {
      var list = clean(data.elements[e]);
      var id = first && first.templates && first.templates[e];
      var found = list.some(function (x) {
        return x.id === id;
      });
      if (!found) id = list[0] && list[0].id;
      if (id) sel[e] = { template: id };
    });
    return sel;
  }

  function identityFor(element, tpl) {
    var sel = baseSelections();
    sel[element] = { template: tpl.id };
    return H.resolve.resolve({ name: 'Hawiya', selections: sel }, { templates: H.data.templates });
  }

  function fontFamilies(identity) {
    var f = H.library.find('fonts', identity.selections.fonts && identity.selections.fonts.template);
    var ex = (f && f.extras) || {};
    return [ex.arabic, ex.latin, ex.headingArabic, ex.headingLatin, ex.numeralsFont].filter(function (n, i, all) {
      return n && all.indexOf(n) === i;
    });
  }

  /* ---------- one template ---------- */

  // Form fields and alerts do not show in the landing scene: their recipe's own sample is drawn instead, in the
  // state's language and mode, with the identity's variables (as the page's gallery draws it, elements/components.js).
  var SAMPLED = ['inputs', 'alerts', 'kpi', 'data-table'];
  // Which component of the identity each sampled element names.
  var COMPONENT = { inputs: 'input', alerts: 'alert', kpi: 'kpi', 'data-table': 'table' };
  var SAMPLE_CSS =
    ':host{all:initial;display:block}' +
    '.r-sample{box-sizing:border-box;display:grid;padding:16px;font-family:var(--font-body);font-size:16px;' +
    'line-height:var(--line-height);color:var(--color-on-surface);background:var(--color-background)}' +
    '.r-sample *{box-sizing:border-box}' +
    '.hw-icon{display:inline-flex;align-items:center;justify-content:center;flex:none;inline-size:1.25em;' +
    'block-size:1.25em}.hw-icon svg{inline-size:100%;block-size:100%}';
  function sampleValues(lang) {
    var table = R.text[lang] || R.text.ar;
    var out = {};
    Object.keys(table).forEach(function (k) {
      if (k.indexOf('sample.') === 0) out[k.slice(7)] = table[k];
    });
    return out;
  }
  // A number cards sample (a rise and a fall, two cards, as the page's gallery draws them) or a data table's (three
  // rows, one selected, the bulk bar, the empty state and the pager): its words in the state's language.
  function prefixed(lang, prefix) {
    var table = R.text[lang] || R.text.ar;
    var out = {};
    Object.keys(table).forEach(function (k) {
      if (k.indexOf(prefix) === 0) out[k.slice(prefix.length)] = table[k];
    });
    return out;
  }
  function drawSample(root, identity, s, element) {
    var c = identity.extensions.components;
    var tpl = H.library.find(element, c[COMPONENT[element]]);
    if (!tpl || !tpl.recipe || H.recipe.check(tpl.recipe).length) return false;
    var style = el('style');
    style.textContent = SAMPLE_CSS + '\n' + tpl.recipe.css;
    var wrap = el('div', 'r-sample');
    wrap.setAttribute('dir', s.lang === 'ar' ? 'rtl' : 'ltr');
    wrap.setAttribute('lang', s.lang);
    wrap.setAttribute('data-mode', s.mode);
    wrap.setAttribute('inert', '');
    wrap.style.colorScheme = s.mode;
    H.generate.cssVariables(identity, s.mode).forEach(function (p) {
      wrap.style.setProperty(p[0], p[1]);
    });
    wrap.style.setProperty('--line-height', String(identity.tokens.font.lineHeight[s.lang]));
    var values =
      element === 'kpi'
        ? prefixed(s.lang, 'kpi.')
        : element === 'data-table'
          ? prefixed(s.lang, 'table.')
          : sampleValues(s.lang);
    var node = H.preview.fromRecipe(tpl.recipe, values);
    if (element === 'alerts') H.preview.alertIcons(node, identity);
    wrap.appendChild(node);
    root.appendChild(style);
    root.appendChild(wrap);
    return true;
  }

  function drawState(host, identity, s, element) {
    var root = host.shadowRoot || host.attachShadow({ mode: 'open' });
    root.textContent = '';
    if (SAMPLED.indexOf(element) !== -1) {
      if (drawSample(root, identity, s, element)) host.setAttribute('data-drawn', 'true');
      return;
    }
    var nodes = H.preview.sceneNodes(identity, s.lang, s.mode, 'landing');
    if (!nodes) return;
    root.appendChild(nodes[0]);
    root.appendChild(nodes[1]);
    host.setAttribute('data-drawn', 'true');
  }

  // A shadow token (a list of layers) as a CSS box-shadow; anything not a plain number or #rrggbb is left out.
  function shadowCss(layers) {
    if (!Array.isArray(layers) || !layers.length) return 'none';
    var out = [];
    layers.forEach(function (l) {
      var n = function (d) {
        return d && typeof d.value === 'number' && isFinite(d.value) ? d.value + 'px' : null;
      };
      var c = l && l.color;
      var hex = c && typeof c.hex === 'string' && /^#[0-9a-f]{6}$/i.test(c.hex) ? c.hex : null;
      var a = c && typeof c.alpha === 'number' && c.alpha >= 0 && c.alpha <= 1 ? c.alpha : 1;
      var parts = [n(l.offsetX), n(l.offsetY), n(l.blur), n(l.spread)];
      if (!hex || parts.indexOf(null) !== -1) return;
      var rgb = [1, 3, 5].map(function (i) {
        return parseInt(hex.slice(i, i + 2), 16);
      });
      out.push((l.inset === true ? 'inset ' : '') + parts.join(' ') + ' rgba(' + rgb.join(', ') + ', ' + a + ')');
    });
    return out.length ? out.join(', ') : 'none';
  }

  function extraFor(element, tpl) {
    var box = el('div', 'r-extra');
    var ex = tpl.extras || {};
    if (element === 'shadows') {
      // The landing scene barely shows shadows: each size on a light and on a dark surface (task 3.9).
      var sh = (tpl.tokens && tpl.tokens.shadow) || {};
      ['light', 'dark'].forEach(function (mode) {
        var row = el('div', 'r-shadows');
        row.setAttribute('data-mode', mode);
        row.appendChild(el('span', 'r-meta', t(mode === 'light' ? 'shadowsLight' : 'shadowsDark')));
        ['sm', 'md', 'lg'].forEach(function (size) {
          var tile = el('span', 'r-shadow-tile', size);
          tile.setAttribute('data-size', size);
          tile.style.boxShadow = shadowCss(sh[mode] && sh[mode][size] && sh[mode][size].$value);
          row.appendChild(tile);
        });
        box.appendChild(row);
      });
    } else if (element === 'icons' && H.icons) {
      // The scene shows icons small: the fourteen at a readable size, each named, on a light and a dark surface.
      ['light', 'dark'].forEach(function (mode) {
        var panel = el('div', 'r-icons');
        panel.setAttribute('data-mode', mode);
        panel.appendChild(
          el('span', 'r-meta', t('icons') + ' · ' + t(mode === 'light' ? 'shadowsLight' : 'shadowsDark'))
        );
        var grid = el('div', 'r-icon-grid');
        H.icons.MEANINGS.forEach(function (meaning) {
          var icon = H.icons.render(tpl, meaning, {
            fill: ex.fill === 'filled' || ex.fill === 'duotone' ? ex.fill : 'outline',
            container: ex.container // circle, square or rounded (icons.js allows only these), task 3.10
          });
          if (!icon) return;
          var tile = el('span', 'r-icon-tile');
          tile.appendChild(icon);
          tile.appendChild(el('span', 'r-icon-name', t('meaning.' + meaning)));
          grid.appendChild(tile);
        });
        panel.appendChild(grid);
        box.appendChild(panel);
      });
    } else if (element === 'fonts') {
      box.appendChild(el('span', 'r-meta', t('digits')));
      var digits = el('span', null, '0123456789' + (ex.easternArabicDigits ? '  ' + EASTERN : ''));
      digits.setAttribute('dir', 'ltr');
      var family = typeof ex.numeralsFont === 'string' ? ex.numeralsFont : ex.arabic || ex.latin;
      if (family && /^[A-Za-z0-9 -]{1,60}$/.test(family))
        digits.style.fontFamily = '"' + family + '", system-ui, sans-serif';
      box.appendChild(digits);
    } else if (element === 'modes') {
      var d = tpl.tokens && tpl.tokens.mode && tpl.tokens.mode.default && tpl.tokens.mode.default.$value;
      box.appendChild(el('span', 'r-meta', t('defaultMode', { mode: String(d) })));
      var sw = tpl.tokens && tpl.tokens.mode && tpl.tokens.mode.switch && tpl.tokens.mode.switch.$value;
      box.appendChild(el('span', 'r-meta', t(sw === 'none' ? 'switchNone' : 'switchOffered')));
    } else if (element === 'direction') {
      var dir = tpl.tokens && tpl.tokens.direction && tpl.tokens.direction.$value;
      box.appendChild(
        el(
          'span',
          'r-meta',
          t('directionInfo', { dir: String(dir), numerals: String(ex.numerals), calendar: String(ex.calendar) })
        )
      );
    } else if (element === 'motion') {
      var mo = (tpl.tokens && tpl.tokens.motion) || {};
      var ms = function (k) {
        var v = mo.duration && mo.duration[k] && mo.duration[k].$value;
        return v ? String(v.value) + (v.unit === 's' ? 's' : '') : '?';
      };
      var dist = mo.distance && mo.distance.$value;
      box.appendChild(
        el(
          'span',
          'r-meta',
          t('motionInfo', {
            level: String(ex.level),
            fast: ms('fast'),
            base: ms('base'),
            slow: ms('slow'),
            distance: dist ? String(dist.value) : '?'
          })
        )
      );
    } else if (element === 'locale') {
      var lc = (tpl.tokens && tpl.tokens.locale) || {};
      var part = function (k) {
        return lc[k] ? String(lc[k].$value) : '?';
      };
      box.appendChild(
        el(
          'span',
          'r-meta',
          t('localeInfo', {
            numerals: part('numerals'),
            calendar: part('calendar'),
            currency: part('currency'),
            phone: part('phone'),
            address: part('address')
          })
        )
      );
    } else if (element === 'chart-colors') {
      var ch = (tpl.tokens && tpl.tokens.chart) || {};
      var hex = function (g, k) {
        var v = ch[g] && ch[g][k] && ch[g][k].$value;
        return v && typeof v.hex === 'string' ? v.hex : '?';
      };
      var row = el('div', 'r-chips');
      ['1', '2', '3', '4', '5', '6', '7', '8'].forEach(function (k) {
        var chip = el('span', 'r-chip');
        var h = hex('categorical', k);
        if (/^#[0-9a-f]{6}$/.test(h)) chip.style.backgroundColor = h;
        chip.setAttribute('title', h);
        row.appendChild(chip);
      });
      box.appendChild(row);
      box.appendChild(
        el(
          'span',
          'r-meta',
          t('chartColorsInfo', {
            series: ['1', '2', '3', '4', '5', '6', '7', '8']
              .map(function (k) {
                return hex('categorical', k);
              })
              .join(' '),
            start: hex('sequential', 'start'),
            end: hex('sequential', 'end'),
            low: hex('diverging', 'low'),
            mid: hex('diverging', 'mid'),
            high: hex('diverging', 'high')
          })
        )
      );
      if (ex.derive === 'brand') box.appendChild(el('span', 'r-meta', t('chartColorsBrand')));
    } else if (element === 'charts') {
      var cs = (tpl.tokens && tpl.tokens.charts) || {};
      var cp = function (k) {
        return cs[k] ? String(cs[k].$value) : '?';
      };
      box.appendChild(
        el(
          'span',
          'r-meta',
          t('chartsInfo', {
            bars: cp('bars'),
            lines: cp('lines'),
            weight: cp('weight'),
            area: cp('area'),
            grid: cp('grid'),
            labels: cp('labels'),
            numbers: cp('numbers'),
            delta: cp('delta'),
            live: cp('live')
          })
        )
      );
    } else if (element === 'header' || element === 'site-extras') {
      // Websites (add-ons batch 5): the parts the landing scene cannot all show at once (a phone menu, scrolling).
      var group = (tpl.tokens && tpl.tokens[element === 'header' ? 'header' : 'site']) || {};
      var gp = function (k) {
        return group[k] ? String(group[k].$value) : '?';
      };
      box.appendChild(
        el(
          'span',
          'r-meta',
          element === 'header'
            ? t('headerInfo', {
                sticky: gp('sticky'),
                menu: gp('mobileMenu'),
                collapse: String(ex.collapse),
                search: String(ex.search)
              })
            : t('extrasInfo', {
                whatsapp: gp('whatsapp'),
                announce: gp('announce'),
                cookies: gp('cookies'),
                language: gp('language'),
                toTop: gp('toTop'),
                stickyCta: gp('stickyCta')
              })
        )
      );
    } else if (element === 'hero' || element === 'sections') {
      // The first screen and the ready sections (part B): every part, since a scene shows only the blocks it has.
      var sp = (tpl.tokens && tpl.tokens[element]) || {};
      var vals = {};
      Object.keys(sp).forEach(function (k) {
        vals[k] = sp[k] && sp[k].$value != null ? String(sp[k].$value) : '?';
      });
      box.appendChild(el('span', 'r-meta', t(element === 'hero' ? 'heroInfo' : 'sectionsInfo', vals)));
    } else if (element === 'commerce') {
      // The store and payment (part C): its six parts and its payment methods.
      var cm = (tpl.tokens && tpl.tokens.commerce) || {};
      var cv = {};
      Object.keys(cm).forEach(function (k) {
        cv[k] = cm[k] && cm[k].$value != null ? String(cm[k].$value) : '?';
      });
      var pays = tpl.extras && Array.isArray(tpl.extras.payments) ? tpl.extras.payments : [];
      cv.payments = pays.length ? pays.join(', ') : '—';
      box.appendChild(el('span', 'r-meta', t('commerceInfo', cv)));
    } else if (element === 'mobile-shell' || element === 'app-icon' || element === 'app-flows') {
      // The app shell's nine parts, the app icon's four or the app flows' seven (add-ons batch 6).
      var appGroup = { 'mobile-shell': 'shell', 'app-icon': 'appIcon', 'app-flows': 'flows' }[element];
      var ag = (tpl.tokens && tpl.tokens[appGroup]) || {};
      var av = {};
      Object.keys(ag).forEach(function (k) {
        av[k] = ag[k] && ag[k].$value != null ? String(ag[k].$value) : '?';
      });
      var info = { 'mobile-shell': 'shellInfo', 'app-icon': 'appIconInfo', 'app-flows': 'flowsInfo' }[element];
      box.appendChild(el('span', 'r-meta', t(info, av)));
    } else if (element === 'web-shell') {
      // The web app shell's nine parts (add-ons batch 7).
      var wg = (tpl.tokens && tpl.tokens.webShell) || {};
      var wv = {};
      Object.keys(wg).forEach(function (k) {
        wv[k] = wg[k] && wg[k].$value != null ? String(wg[k].$value) : '?';
      });
      box.appendChild(el('span', 'r-meta', t('webShellInfo', wv)));
    } else if (element === 'desktop-shell') {
      // The desktop app shell's ten parts (add-ons batch 7, part B1).
      var dg = (tpl.tokens && tpl.tokens.desktopShell) || {};
      var dv = {};
      Object.keys(dg).forEach(function (k) {
        dv[k] = dg[k] && dg[k].$value != null ? String(dg[k].$value) : '?';
      });
      box.appendChild(el('span', 'r-meta', t('deskShellInfo', dv)));
    } else if (element === 'ext-shell' || element === 'ext-pages') {
      // The browser extension's look and pages (add-ons batch 8, part A): eight parts each.
      var xg = (tpl.tokens && tpl.tokens[element === 'ext-shell' ? 'extShell' : 'extPages']) || {};
      var xv = {};
      Object.keys(xg).forEach(function (k) {
        xv[k] = xg[k] && xg[k].$value != null ? String(xg[k].$value) : '?';
      });
      box.appendChild(el('span', 'r-meta', t(element === 'ext-shell' ? 'extShellInfo' : 'extPagesInfo', xv)));
    } else if (element === 'data-table') {
      // How a data table shows on a phone, and whether its first column stays (add-ons batch 7).
      box.appendChild(
        el(
          'span',
          'r-meta',
          t('tableInfo', {
            phone: t(ex.phone === 'cards' ? 'tablePhoneCards' : 'tablePhoneScroll'),
            sticky: t(ex.stickyFirst === true ? 'yes' : 'no')
          })
        )
      );
    } else if (element === 'footer') {
      var fl = tpl.tokens && tpl.tokens.footer && tpl.tokens.footer.layout;
      box.appendChild(
        el(
          'span',
          'r-meta',
          t('footerInfo', {
            layout: fl ? String(fl.$value) : '?',
            blocks: Array.isArray(ex.blocks) ? ex.blocks.join(', ') : '?'
          })
        )
      );
    } else if (element === 'account') {
      var ac = (tpl.tokens && tpl.tokens.account) || {};
      var ap = function (k) {
        return ac[k] ? String(ac[k].$value) : '?';
      };
      var providers = tpl.extras && Array.isArray(tpl.extras.providers) ? tpl.extras.providers : [];
      box.appendChild(
        el(
          'span',
          'r-meta',
          t('accountInfo', {
            layout: ap('layout'),
            method: ap('method'),
            providers: providers.length ? providers.join(', ') : t('accountNone'),
            signup: ap('signup')
          })
        )
      );
    }
    return box.childNodes.length ? box : null;
  }

  function renderCard(element, tpl) {
    var card = el('article', 'r-card');
    card.setAttribute('data-template', tpl.id);
    card.setAttribute('data-state', stateOf(tpl));

    var head = el('div', 'r-card-head');
    var name = (tpl.name && (tpl.name[lang] || tpl.name.ar)) || tpl.id;
    var other = tpl.name && tpl.name[lang === 'ar' ? 'en' : 'ar'];
    var h = el('h2', null, name);
    head.appendChild(h);
    if (other) {
      var o = el('span', 'r-meta', other);
      o.setAttribute('lang', lang === 'ar' ? 'en' : 'ar');
      o.setAttribute('dir', 'auto');
      head.appendChild(o);
    }
    head.appendChild(el('span', 'r-id', tpl.id));
    var st = stateOf(tpl);
    var badge = el(
      'span',
      'r-status',
      st === 'reviewed' ? t('statusReviewed', { date: tpl.status.reviewedAt || '' }) : t('statusDraft')
    );
    badge.setAttribute('data-state', st);
    head.appendChild(badge);

    var problems = data.problems[element + '/' + tpl.id] || [];
    var actions = el('div', 'r-actions');
    var approve = el('button', 'r-btn', t('approve'));
    approve.type = 'button';
    approve.setAttribute('data-action', 'approve');
    approve.disabled = st === 'reviewed' || problems.length > 0;
    approve.addEventListener('click', function () {
      change(element, tpl, 'reviewed');
    });
    var back = el('button', 'r-btn', t('toDraft'));
    back.type = 'button';
    back.setAttribute('data-action', 'draft');
    back.disabled = st === 'draft';
    back.addEventListener('click', function () {
      change(element, tpl, 'draft');
    });
    actions.appendChild(approve);
    actions.appendChild(back);
    head.appendChild(actions);
    card.appendChild(head);

    var meta = el('p', 'r-meta');
    meta.textContent =
      t('kind') +
      ': ' +
      tpl.kind +
      ' · ' +
      t('tags') +
      ': ' +
      (Array.isArray(tpl.tags) ? tpl.tags.join(', ') : String(tpl.tags)) +
      ' · ' +
      t('source') +
      ': ' +
      (tpl.source ? tpl.source.name + ' (' + tpl.source.license + ')' : '—');
    card.appendChild(meta);

    if (problems.length) {
      var pbox = el('div', 'r-problems');
      pbox.setAttribute('data-problems', String(problems.length));
      pbox.appendChild(el('p', null, t('problems')));
      var ul = el('ul');
      problems.forEach(function (p) {
        var li = el('li', null, '[' + p.kind + '] ' + p.message);
        li.setAttribute('dir', 'ltr');
        ul.appendChild(li);
      });
      pbox.appendChild(ul);
      card.appendChild(pbox);
    }

    var extra = extraFor(element, tpl);
    if (extra) card.appendChild(extra);

    var identity = null;
    try {
      identity = identityFor(element, tpl);
    } catch (e) {
      var why = e && e.problems ? e.problems.slice(0, 3).join('; ') : (e && e.message) || String(e);
      var err = el('p', 'r-problems', t('noIdentity', { why: why }));
      err.setAttribute('data-no-identity', 'true');
      card.appendChild(err);
    }
    if (identity) {
      var grid = el('div', 'r-states');
      STATES.forEach(function (s) {
        var fig = el('figure', 'r-state');
        fig.appendChild(el('figcaption', null, t(s.key)));
        var host = el('div', 'r-scene');
        host.setAttribute('data-lang', s.lang);
        host.setAttribute('data-mode', s.mode);
        host.reviewDraw = function () {
          if (H.fonts) H.fonts.load(fontFamilies(identity));
          drawState(host, identity, s, element);
        };
        fig.appendChild(host);
        grid.appendChild(fig);
        if (observer) observer.observe(host);
        else host.reviewDraw();
      });
      card.appendChild(grid);
    }
    return card;
  }

  function renderList() {
    var list = document.getElementById('r-list');
    list.textContent = '';
    if (observer) observer.disconnect();
    if (data.errors && data.errors[current]) {
      var fe = el('p', 'r-problems', t('fileError', { why: data.errors[current] }));
      fe.setAttribute('data-file-error', 'true');
      list.appendChild(fe);
    }
    var templates = Array.isArray(data.elements[current]) ? data.elements[current] : [];
    if (!templates.length) {
      list.appendChild(el('p', 'r-meta', t('empty')));
      return;
    }
    // One broken entry never hides the others: it gets a card that says what is wrong.
    templates.forEach(function (tpl, i) {
      var card = null;
      var why = null;
      if (isEntry(tpl)) {
        try {
          card = renderCard(current, tpl);
        } catch (e) {
          why = (e && e.message) || String(e);
        }
      } else why = 'not a template object';
      if (!card) {
        card = el('article', 'r-card');
        card.setAttribute('data-broken', String(i + 1));
        var p = el('p', 'r-problems', t('broken', { n: i + 1, id: isEntry(tpl) ? tpl.id : '—', why: why }));
        p.setAttribute('dir', 'auto');
        card.appendChild(p);
      }
      list.appendChild(card);
    });
  }

  function replaceCard(element, tpl) {
    var old = document.querySelector('.r-card[data-template="' + CSS.escape(tpl.id) + '"]');
    if (!old || element !== current) return;
    try {
      old.replaceWith(renderCard(element, tpl));
    } catch (e) {
      renderList(); // the list draws a broken card for it
    }
  }

  /* ---------- approve / back to draft ---------- */

  function change(element, tpl, state) {
    var name = (tpl.name && (tpl.name[lang] || tpl.name.ar)) || tpl.id;
    var fp = data.fingerprints && data.fingerprints[element + '/' + tpl.id];
    api('/api/status', { element: element, id: tpl.id, state: state, from: stateOf(tpl), fingerprint: fp || '' }).then(
      function (r) {
        if (r.status === 200) {
          tpl.status = r.body.status;
          say(t('saved', { name: name, state: t(state === 'reviewed' ? 'reviewed' : 'drafts') }));
        } else if (r.status === 409 && r.body.error === 'problems') {
          data.problems[element + '/' + tpl.id] = r.body.problems || [];
          say(t('blocked', { name: name }), 'bad');
        } else if (r.status === 409 && r.body.error === 'duplicate id') {
          say(t('duplicate', { id: tpl.id }), 'bad');
        } else if (r.status === 409 && r.body.error === 'changed') {
          say(t('changed'), 'bad');
        } else if (r.status === 401 || r.status === 403) {
          say(t('closed'), 'bad');
        } else {
          say(t('failed', { why: r.body.error || r.status }), 'bad');
        }
        renderCounts();
        renderTabs();
        replaceCard(element, tpl);
      },
      function () {
        say(t('closed'), 'bad');
      }
    );
  }

  /* ---------- start ---------- */

  function start() {
    applyLang();
    document.getElementById('r-lang').addEventListener('click', function () {
      lang = lang === 'ar' ? 'en' : 'ar';
      try {
        localStorage.setItem('hawiya.review.lang', lang);
      } catch (e) {
        /* not remembered */
      }
      applyLang();
      renderTabs();
      renderList();
    });
    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (en) {
            if (en.isIntersecting && en.target.reviewDraw) {
              observer.unobserve(en.target);
              en.target.reviewDraw();
            }
          });
        },
        { rootMargin: '400px' }
      );
    }
    if (!token) {
      say(t('noToken'), 'bad');
      return;
    }
    say(t('loading'));
    api('/api/library').then(
      function (r) {
        if (r.status !== 200) {
          say(
            r.status === 401 || r.status === 403 ? t('closed') : t('loadFailed', { why: r.body.error || r.status }),
            'bad'
          );
          return;
        }
        data = r.body;
        var templates = {};
        ELEMENTS.forEach(function (e) {
          templates[e] = clean(data.elements[e]);
        });
        H.data = { templates: templates, identities: data.identities };
        say('');
        renderCounts();
        renderTabs();
        renderList();
        document.documentElement.setAttribute('data-ready', 'true');
      },
      function () {
        say(t('closed'), 'bad');
      }
    );
  }

  start();
})();
