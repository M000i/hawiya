/*
 * Websites and landing pages, part A (add-ons batch 5): the header and menu, the footer and the site extras.
 * Browser: window.Hawiya.galleryParts.header, .footer and ['site-extras']. Load core/brands.js, scenes/web.js
 * (H.web), library.js, state.js, preview.js and the gallery (H.gallery.segment) first.
 *
 * - Header: each card draws the template's recipe as a page's header; below the cards, a row for how it behaves while
 *   scrolling and one for how the menu opens on a phone (each an adjustment of the template, dropped when it equals
 *   the template's own); then the identity's header on a phone at the top, after scrolling and with the menu open,
 *   and on a wide screen.
 * - Footer: each card draws the template's footer with sample content; then the identity's footer on a wide screen
 *   and on a phone.
 * - Site extras: each card a small drawing of a phone with the preset's extras; a row per part; then a phone screen
 *   with the announcement bar, the header, the cookie notice, the WhatsApp and back-to-top keys and the action bar.
 *
 * Every sample is drawn with the website kit the examples use (scenes/web.js), in a shadow root in the identity's
 * variables. An identity made before an element has nothing of it in its files (resolve.js, Websites): the panel shows
 * what its template gives, says so, and the first choice made here writes the element into the choices. Every word
 * comes from the dictionaries, or is the kit's sample content.
 */
(function () {
  'use strict';

  var H = (window.Hawiya = window.Hawiya || {});
  H.galleryParts = H.galleryParts || {};

  var HEADER_ROWS = [
    {
      id: 'sticky',
      key: 'gallery.header.sticky.label',
      items: [
        { id: 'none', key: 'gallery.header.sticky.none' },
        { id: 'sticky', key: 'gallery.header.sticky.sticky' },
        { id: 'hide-on-scroll', key: 'gallery.header.sticky.hide' }
      ]
    },
    {
      id: 'mobileMenu',
      key: 'gallery.header.menu.label',
      items: [
        { id: 'drawer', key: 'gallery.header.menu.drawer' },
        { id: 'fullscreen', key: 'gallery.header.menu.fullscreen' },
        { id: 'sheet', key: 'gallery.header.menu.sheet' }
      ]
    }
  ];
  var EXTRAS_ROWS = [
    {
      id: 'whatsapp',
      key: 'gallery.extras.whatsapp.label',
      items: [
        { id: 'none', key: 'gallery.extras.none' },
        { id: 'circle', key: 'gallery.extras.whatsapp.circle' },
        { id: 'pill', key: 'gallery.extras.whatsapp.pill' }
      ]
    },
    {
      id: 'announce',
      key: 'gallery.extras.announce.label',
      items: [
        { id: 'none', key: 'gallery.extras.none' },
        { id: 'static', key: 'gallery.extras.announce.static' },
        { id: 'rotating', key: 'gallery.extras.announce.rotating' }
      ]
    },
    {
      id: 'cookies',
      key: 'gallery.extras.cookies.label',
      items: [
        { id: 'bar', key: 'gallery.extras.cookies.bar' },
        { id: 'card', key: 'gallery.extras.cookies.card' },
        { id: 'none', key: 'gallery.extras.none' }
      ]
    },
    {
      id: 'language',
      key: 'gallery.extras.language.label',
      items: [
        { id: 'text', key: 'gallery.extras.language.text' },
        { id: 'short', key: 'gallery.extras.language.short' }
      ]
    },
    {
      id: 'toTop',
      key: 'gallery.extras.toTop.label',
      items: [
        { id: 'none', key: 'gallery.extras.none' },
        { id: 'button', key: 'gallery.extras.toTop.button' }
      ]
    },
    {
      id: 'stickyCta',
      key: 'gallery.extras.stickyCta.label',
      items: [
        { id: 'none', key: 'gallery.extras.none' },
        { id: 'mobile', key: 'gallery.extras.stickyCta.mobile' }
      ]
    }
  ];
  var GROUP = { header: 'header', 'site-extras': 'site' };
  // The header's sample states, and each panel's notes (the older-identity note, the sample's title, the note).
  var STATES = [
    { id: 'top', key: 'gallery.header.top' },
    { id: 'scrolled', key: 'gallery.header.scrolled' },
    { id: 'open', key: 'gallery.header.open' }
  ];
  var NOTES = {
    header: {
      older: { key: 'gallery.header.older' },
      sample: { key: 'gallery.header.sample' },
      note: { key: 'gallery.header.note' }
    },
    footer: {
      older: { key: 'gallery.footer.older' },
      sample: { key: 'gallery.footer.sample' },
      note: { key: 'gallery.footer.note' }
    },
    'site-extras': {
      older: { key: 'gallery.extras.older' },
      sample: { key: 'gallery.extras.sample' },
      note: { key: 'gallery.extras.note' }
    }
  };

  function el(tag, cls) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    return n;
  }

  function uiLang() {
    return H.i18n && H.i18n.lang ? H.i18n.lang() : 'ar';
  }
  function previewMode() {
    return H.preview && H.preview.mode ? H.preview.mode() : 'light';
  }

  // A template's own value for one part (tokens.header or tokens.site).
  function own(element, tpl, part) {
    var g = tpl && tpl.tokens && tpl.tokens[GROUP[element]];
    return g && g[part] ? g[part].$value : undefined;
  }

  // The element in the choices: an identity made before it takes the template it is built with.
  function materialize(c, element, identity) {
    if (!c.selections[element]) {
      var built = identity && identity.selections && identity.selections[element];
      c.selections[element] = built ? JSON.parse(JSON.stringify(built)) : { template: H.resolve.DEFAULTS[element] };
    }
    return c.selections[element];
  }

  // One part set on the choices: an adjustment of the template, dropped when it is the template's own value.
  function setPart(c, element, part, value, identity) {
    var s = materialize(c, element, identity);
    var tpl = H.library.find(element, s.template);
    var ov = s.overrides || {};
    // Adjustments are named in lowercase with hyphens (mobileMenu → mobile-menu: resolve.js).
    var name = H.resolve.adjustment(part);
    if (own(element, tpl, part) === value) delete ov[name];
    else ov[name] = value;
    if (Object.keys(ov).length) s.overrides = ov;
    else delete s.overrides;
  }

  /* ---------- the stage: a shadow root in the identity's variables ---------- */

  var STAGE =
    ':host{display:block;inline-size:100%}' +
    '.st-stage{box-sizing:border-box;display:grid;gap:12px;inline-size:100%;padding:12px;overflow-x:auto;border-radius:inherit;' +
    'background:var(--color-surface);color:var(--color-on-surface);font-family:var(--font-body);' +
    'line-height:var(--line-height);font-size:16px;text-align:start}' +
    '.st-stage *,.st-stage *::before,.st-stage *::after{box-sizing:border-box}' +
    '.hw-icon{display:inline-flex;align-items:center;justify-content:center;flex:none;inline-size:1.25em;' +
    'block-size:1.25em}.hw-icon svg{inline-size:100%;block-size:100%}' +
    '[dir="rtl"] .hw-icon[data-mirror="true"] svg{transform:scaleX(-1)}' +
    '.hw-sr{position:absolute;inline-size:1px;block-size:1px;margin:-1px;padding:0;overflow:hidden;' +
    'clip-path:inset(50%);white-space:nowrap;border:0}' +
    '.st-row{display:flex;flex-wrap:wrap;align-items:start;gap:12px}' +
    '.st-cap{margin:0 0 4px;font-size:.8rem;font-weight:700;color:var(--color-muted-text)}' +
    '.st-page{position:relative;container-type:inline-size;display:grid;align-content:start;overflow:hidden;' +
    'background:var(--color-background);border:1px solid var(--color-border);border-radius:10px;--sc-view:100%}' +
    '.st-page[data-w="phone"]{inline-size:340px;block-size:440px;zoom:.72}' +
    '.st-page[data-w="wide"]{inline-size:800px;zoom:.74}' +
    '.st-page[data-w="card"]{inline-size:760px;zoom:.34;border-radius:18px}.st-stage-card{padding:6px}' +
    '.st-page>.hw-menu-layer{position:absolute;inset:0;z-index:30}' +
    '.st-page .hw-header[data-sticky]{position:relative;inset-block-start:auto}' +
    '.st-body{display:grid;gap:8px;padding:14px}' +
    '.st-hero{block-size:70px;border-radius:8px;background:var(--color-surface)}' +
    '.st-line{block-size:9px;border-radius:5px;background:var(--color-surface)}' +
    '.st-line:nth-child(3){inline-size:70%}' +
    '.st-page[data-state="scrolled"] .st-hero{display:none}' +
    '.st-page .hw-dock{position:absolute;inset:0;z-index:25;display:flex}' +
    '.st-stage .st-page .hw-dock .hw-dock-float{visibility:visible}' +
    '.st-page.st-tall{block-size:600px}' +
    '@media (prefers-reduced-motion: reduce){.st-stage *{transition:none!important;animation:none!important}}';

  function recipeCss(element, id) {
    var tpl = H.library.find(element, id) || H.library.find(element, H.resolve.DEFAULTS[element]);
    return tpl && tpl.recipe && H.recipe && !H.recipe.check(tpl.recipe).length ? tpl.recipe.css : '';
  }

  function stage(host, identity, extra) {
    var root = host.shadowRoot || host.attachShadow({ mode: 'open' });
    root.textContent = '';
    var mode = previewMode();
    var L = uiLang();
    var comp = identity.extensions.components || {};
    var style = document.createElement('style');
    var css = [
      STAGE,
      H.web ? H.web.css : '',
      recipeCss('buttons', comp.button),
      recipeCss('inputs', comp.input || (identity.selections.inputs && identity.selections.inputs.template)),
      extra || ''
    ].join('\n');
    style.textContent = css;
    var box = document.createElement('div');
    box.className = 'st-stage';
    box.setAttribute('inert', '');
    box.setAttribute('data-mode', mode);
    box.setAttribute('dir', L === 'en' ? 'ltr' : 'rtl');
    box.setAttribute('lang', L);
    box.style.colorScheme = mode;
    H.generate.cssVariables(identity, mode).forEach(function (p) {
      box.style.setProperty(p[0], p[1]);
    });
    box.style.setProperty('--line-height', String(identity.tokens.font.lineHeight[L === 'en' ? 'en' : 'ar']));
    root.appendChild(style);
    root.appendChild(box);
    return box;
  }

  /* A small ctx for the website kit (scenes/web.js): the panel's language and the identity's icons, button and form
     fields; nothing to click or scroll (ctx.live false, no layer). */
  function kit(identity, site) {
    var L = uiLang();
    var ext = identity.extensions;
    var iconsTpl = H.library.find('icons', identity.selections.icons && identity.selections.icons.template);
    var btn = H.library.find('buttons', ext.components.button);
    var numerals = ext.numerals === 'arab' ? 'arab' : 'latn';
    var draw = function (meaning, container) {
      var node =
        iconsTpl && H.icons
          ? H.icons.render(iconsTpl, meaning, { fill: ext.icons.fill, container: container, mirror: ext.rtl.mirror })
          : null;
      return node || el('span', 'hw-icon');
    };
    return {
      lang: L,
      el: function (tag, cls, text) {
        var n = el(tag, cls);
        if (text != null) n.textContent = text;
        return n;
      },
      brand: identity.name,
      live: false,
      layer: null,
      state: {},
      view: 440,
      site: site,
      icons: ext.icons,
      icon: function (m) {
        return draw(m, ext.icons.container);
      },
      glyph: function (m) {
        return draw(m, 'none');
      },
      button: function (label) {
        return btn && H.preview ? H.preview.fromRecipe(btn.recipe, { label: label }) : el('button');
      },
      input: H.preview ? H.preview.input : null,
      num: function (n, opts) {
        try {
          return new Intl.NumberFormat(L === 'ar' ? 'ar-u-nu-' + numerals : 'en-u-nu-latn', opts).format(n);
        } catch (e) {
          return String(n);
        }
      }
    };
  }

  // The identity's website parts, with one element's parts replaced (a card's template).
  function siteWith(identity, element, tpl) {
    var site = H.preview.siteOf(identity);
    if (!tpl) return site;
    if (element === 'header') {
      var x = tpl.extras || {};
      site.header = {
        template: tpl.id,
        sticky: own('header', tpl, 'sticky'),
        mobileMenu: own('header', tpl, 'mobileMenu'),
        collapse: x.collapse === 'always' ? 'always' : 'narrow',
        search: x.search === true
      };
    } else if (element === 'footer') {
      var lay = tpl.tokens && tpl.tokens.footer && tpl.tokens.footer.layout;
      site.footer = {
        template: tpl.id,
        layout: lay && lay.$value === 'line' ? 'line' : 'columns',
        blocks: ((tpl.extras && tpl.extras.blocks) || []).map(function (b) {
          return { name: String(b).replace(/\?$/, ''), optional: /\?$/.test(String(b)) };
        })
      };
    }
    return site;
  }

  /* ---------- sample content (the dictionaries) ---------- */

  function headerOptions(K, t, o) {
    o = o || {};
    return {
      links: [
        { id: 'home', label: t('gallery.site.s.home'), current: true },
        { id: 'about', label: t('gallery.site.s.about') },
        { id: 'services', label: t('gallery.site.s.services') },
        { id: 'contact', label: t('gallery.site.s.contact') }
      ],
      actions: o.actions || [K.button(t('gallery.site.s.cta'))],
      search: { label: t('gallery.site.s.search') },
      state: o.state,
      menu: { open: !!o.into, into: o.into }
    };
  }

  function footerOptions(t) {
    return {
      about: t('gallery.site.s.aboutText'),
      columns: [
        {
          title: t('gallery.site.s.company'),
          links: [
            { label: t('gallery.site.s.about') },
            { label: t('gallery.site.s.services') },
            { label: t('gallery.site.s.contact') }
          ]
        },
        {
          title: t('gallery.site.s.help'),
          links: [
            { label: t('gallery.site.s.faq') },
            { label: t('gallery.site.s.shipping') },
            { label: t('gallery.site.s.returns') }
          ]
        }
      ],
      social: [{ label: t('gallery.site.s.x') }, { label: t('gallery.site.s.instagram') }]
    };
  }

  function page(K, width, state) {
    var p = K.el('div', 'st-page');
    p.setAttribute('data-w', width);
    if (state) p.setAttribute('data-state', state);
    return p;
  }
  function body(K) {
    var b = K.el('div', 'st-body');
    b.appendChild(K.el('div', 'st-hero'));
    b.appendChild(K.el('div', 'st-line'));
    b.appendChild(K.el('div', 'st-line'));
    return b;
  }
  function captioned(K, text, node) {
    var box = K.el('div');
    box.appendChild(K.el('p', 'st-cap', text));
    box.appendChild(node);
    return box;
  }

  /* ---------- header ---------- */

  function drawHeaderCard(host, identity, t) {
    var tpl = H.library.find('header', host.getAttribute('data-site-template'));
    var box = stage(host, identity, recipeCss('header', tpl && tpl.id));
    box.classList.add('st-stage-card');
    if (!tpl || !H.web) return;
    var K = kit(identity, siteWith(identity, 'header', tpl));
    var p = page(K, 'card');
    p.appendChild(H.web.header(K, headerOptions(K, t)));
    p.appendChild(body(K));
    box.appendChild(p);
  }

  function drawHeader(panel, identity, t) {
    Array.prototype.forEach.call(panel.querySelectorAll('[data-site-template]'), function (host) {
      drawHeaderCard(host, identity, t);
    });
    var site = H.preview.siteOf(identity);
    var older = panel.querySelector('[data-site-older]');
    if (older) older.hidden = site.header.present;
    HEADER_ROWS.forEach(function (row) {
      Array.prototype.forEach.call(panel.querySelectorAll('[data-header-' + row.id + ']'), function (b) {
        H.choice.mark(b, b.getAttribute('data-header-' + row.id) === site.header[row.id]);
      });
    });
    var host = panel.querySelector('[data-header-sample]');
    if (!host || !H.web) return;
    var box = stage(host, identity, recipeCss('header', site.header.template));
    var K = kit(identity, site);
    var row = K.el('div', 'st-row');
    STATES.forEach(function (st) {
      var p = page(K, 'phone', st.id);
      p.appendChild(
        H.web.header(
          K,
          headerOptions(K, t, { state: st.id === 'scrolled' ? 'scrolled' : null, into: st.id === 'open' ? p : null })
        )
      );
      p.appendChild(body(K));
      // The open menu goes over the page, as in the examples.
      var layer = p.querySelector(':scope > .hw-menu-layer');
      if (layer) p.appendChild(layer);
      p.setAttribute('data-header-state', st.id);
      row.appendChild(captioned(K, t(st.key), p));
    });
    box.appendChild(row);
    var wide = page(K, 'wide');
    wide.appendChild(H.web.header(K, headerOptions(K, t)));
    box.appendChild(captioned(K, t('gallery.header.wide'), wide));
  }

  /* ---------- footer ---------- */

  function drawFooterCard(host, identity, t) {
    var tpl = H.library.find('footer', host.getAttribute('data-site-template'));
    var box = stage(host, identity, recipeCss('footer', tpl && tpl.id));
    box.classList.add('st-stage-card');
    if (!tpl || !H.web) return;
    var K = kit(identity, siteWith(identity, 'footer', tpl));
    var p = page(K, 'card');
    p.appendChild(H.web.footer(K, footerOptions(t)));
    box.appendChild(p);
  }

  function drawFooter(panel, identity, t) {
    Array.prototype.forEach.call(panel.querySelectorAll('[data-site-template]'), function (host) {
      drawFooterCard(host, identity, t);
    });
    var site = H.preview.siteOf(identity);
    var older = panel.querySelector('[data-site-older]');
    if (older) older.hidden = site.footer.present;
    var host = panel.querySelector('[data-footer-sample]');
    if (!host || !H.web) return;
    var box = stage(host, identity, recipeCss('footer', site.footer.template));
    var K = kit(identity, site);
    var wide = page(K, 'wide');
    wide.setAttribute('data-footer-width', 'wide');
    wide.appendChild(H.web.footer(K, footerOptions(t)));
    box.appendChild(wide);
    var phone = page(K, 'phone');
    phone.setAttribute('data-footer-width', 'phone');
    phone.style.blockSize = 'auto';
    phone.appendChild(H.web.footer(K, footerOptions(t)));
    box.appendChild(phone);
  }

  /* ---------- site extras ---------- */

  // A card's drawing: a phone with the preset's extras as boxes.
  function extrasDrawing(ctx, tpl) {
    var mini = ctx.el('span', 'g-sample sx-mini');
    mini.setAttribute('aria-hidden', 'true');
    ['whatsapp', 'announce', 'cookies', 'stickyCta', 'toTop'].forEach(function (p) {
      mini.setAttribute('data-' + p.toLowerCase(), own('site-extras', tpl, p) || 'none');
    });
    ['sx-announce', 'sx-head', 'sx-body', 'sx-cookie', 'sx-whatsapp', 'sx-top', 'sx-cta'].forEach(function (c) {
      mini.appendChild(ctx.el('span', c));
    });
    return mini;
  }

  function drawExtras(panel, identity, t) {
    var site = H.preview.siteOf(identity);
    var older = panel.querySelector('[data-site-older]');
    if (older) older.hidden = site.extras.present;
    EXTRAS_ROWS.forEach(function (row) {
      Array.prototype.forEach.call(panel.querySelectorAll('[data-extras-' + row.id + ']'), function (b) {
        H.choice.mark(b, b.getAttribute('data-extras-' + row.id) === site.extras[row.id]);
      });
    });
    var host = panel.querySelector('[data-extras-sample]');
    if (!host || !H.web) return;
    var box = stage(host, identity, recipeCss('header', site.header.template));
    var K = kit(identity, site);
    var p = page(K, 'phone');
    p.className += ' st-tall';
    var bar = H.web.announce(K, [
      { tag: t('gallery.site.s.tag'), text: t('gallery.site.s.announceOne') },
      { text: t('gallery.site.s.announceTwo') }
    ]);
    if (bar) p.appendChild(bar);
    p.appendChild(H.web.header(K, headerOptions(K, t, { actions: [H.web.langSwitch(K)] })));
    p.appendChild(body(K));
    var dock = K.el('div', 'hw-dock');
    var float = K.el('div', 'hw-dock-float');
    var cookie = K.el('div', 'hw-dock-cookie');
    var cta = K.el('div', 'hw-dock-bar');
    dock.appendChild(float);
    dock.appendChild(cookie);
    dock.appendChild(cta);
    H.web.toTop(K, { into: float, shown: true });
    H.web.whatsapp(K, { into: float });
    H.web.cookies(K, { phase: 'ask', into: cookie });
    H.web.stickyCta(K, t('gallery.site.s.cta'), { into: cta });
    p.appendChild(dock);
    p.setAttribute('data-extras-phone', '');
    box.appendChild(p);
  }

  /* ---------- the parts ---------- */

  var shown = {};
  var DRAW = { header: drawHeader, footer: drawFooter, 'site-extras': drawExtras };
  document.addEventListener('hawiya:preview', function () {
    if (!H.state) return;
    Object.keys(shown).forEach(function (e) {
      if (shown[e] && shown[e].isConnected) DRAW[e](shown[e], H.state.identity(), H.i18n.t);
    });
  });

  function rows(ctx, element, defs, prefix) {
    var box = ctx.el('div', 'i-settings st-settings');
    defs.forEach(function (def) {
      var r = H.gallery.segment(ctx, {
        key: def.key,
        items: def.items,
        attr: 'data-' + prefix + '-' + def.id,
        pick: function (v) {
          ctx.change(
            function (c) {
              setPart(c, element, def.id, v, H.state.identity());
            },
            [element]
          );
        }
      });
      r.setAttribute('data-site-part', def.id);
      box.appendChild(r);
    });
    return box;
  }

  function olderNote(ctx, key) {
    var older = ctx.el('p', 'note');
    older.setAttribute('data-site-older', '');
    older.setAttribute('data-i18n', key);
    older.textContent = ctx.t(key);
    older.hidden = true;
    return older;
  }

  function result(ctx, key, attr) {
    var box = ctx.el('div', 'c-result');
    var title = ctx.el('p', 'c-title');
    title.setAttribute('data-i18n', key);
    title.textContent = ctx.t(key);
    box.appendChild(title);
    var host = ctx.el('span', 'c-sample st-sample');
    host.setAttribute(attr, '');
    host.setAttribute('aria-hidden', 'true');
    box.appendChild(host);
    return box;
  }

  function note(ctx, key) {
    var n = ctx.el('p', 'note');
    n.setAttribute('data-i18n', key);
    n.textContent = ctx.t(key);
    return n;
  }

  function recipeSample(tpl, ctx) {
    var host = ctx.el('span', 'g-sample c-sample st-card');
    host.setAttribute('data-site-template', tpl.id);
    host.setAttribute('aria-hidden', 'true');
    return host;
  }

  H.galleryParts.header = {
    setPart: setPart,
    sample: recipeSample,
    // A card sets the template, its behavior adjustments cleared.
    pick: function (c, tpl) {
      c.selections.header = { template: tpl.id };
    },
    after: function (ctx) {
      var box = ctx.el('div', 'c-custom');
      box.appendChild(olderNote(ctx, NOTES.header.older.key));
      box.appendChild(rows(ctx, 'header', HEADER_ROWS, 'header'));
      box.appendChild(result(ctx, NOTES.header.sample.key, 'data-header-sample'));
      box.appendChild(note(ctx, NOTES.header.note.key));
      return box;
    },
    update: function (panel, ctx) {
      shown.header = panel;
      drawHeader(panel, ctx.identity, ctx.t);
    }
  };

  H.galleryParts.footer = {
    sample: recipeSample,
    after: function (ctx) {
      var box = ctx.el('div', 'c-custom');
      box.appendChild(olderNote(ctx, NOTES.footer.older.key));
      box.appendChild(result(ctx, NOTES.footer.sample.key, 'data-footer-sample'));
      box.appendChild(note(ctx, NOTES.footer.note.key));
      return box;
    },
    update: function (panel, ctx) {
      shown.footer = panel;
      drawFooter(panel, ctx.identity, ctx.t);
    }
  };

  H.galleryParts['site-extras'] = {
    setPart: setPart,
    sample: function (tpl, ctx) {
      return extrasDrawing(ctx, tpl);
    },
    pick: function (c, tpl) {
      c.selections['site-extras'] = { template: tpl.id };
    },
    after: function (ctx) {
      var box = ctx.el('div', 'c-custom');
      box.appendChild(olderNote(ctx, NOTES['site-extras'].older.key));
      box.appendChild(rows(ctx, 'site-extras', EXTRAS_ROWS, 'extras'));
      box.appendChild(result(ctx, NOTES['site-extras'].sample.key, 'data-extras-sample'));
      box.appendChild(note(ctx, NOTES['site-extras'].note.key));
      return box;
    },
    update: function (panel, ctx) {
      shown['site-extras'] = panel;
      drawExtras(panel, ctx.identity, ctx.t);
    }
  };
})();
