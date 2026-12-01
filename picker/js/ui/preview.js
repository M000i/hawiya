/*
 * Preview engine (task 2.6, R-028/R-029). Browser: window.Hawiya.preview.
 * Load generate.js, the scenes (picker/scenes/*.js) and the library data first.
 *
 *   preview.mount(hostElement)   creates the Shadow DOM (tool styles and scene styles never mix)
 *   preview.render(identity)     redraws the current scene with that identity (call on every change)
 *   preview.setLang('ar'|'en')   preview language (independent of the tool's interface language)
 *   preview.setMode('light'|'dark')
 *   preview.lang() / preview.mode() / preview.scene()
 *
 * The identity reaches the scene only as the CSS variables tokens.css would hold (generate.cssVariables), so
 * the preview shows what the exported files say. Button and card come from the chosen library recipes by id;
 * recipe placeholders ({label}, {title}, {body}) are filled as text, never parsed as HTML (in a value, placeholder
 * or aria-label attribute too, as plain attribute text).
 * Form fields and alerts (add-ons batch 1) follow the chosen inputs and alerts templates: their recipe CSS is in every
 * scene, and a scene builds the controls with ctx.input and the messages with ctx.alert (below), whose class names
 * the recipes style (.hw-field, .hw-input, .hw-select, .hw-check, .hw-radio, .hw-switch; .hw-alert, .hw-toast).
 * Until the user picks a preview language or mode, they follow the identity: its project language, and the
 * default mode of its "modes" template (system = the device's setting).
 *
 * The examples work like the products they show (owner's request, 2026-11-30: «as if it were a real experience»):
 * pages switch, menus and windows open, fields take typing, switches switch. A scene keeps what the user did in it
 * (its state) while the page is open: a new identity, language or mode redraws it as it was. What a scene gets for
 * that, besides the drawing helpers:
 *   ctx.state         the scene's own object (scene.start() makes the first one); the review page gets a fresh one
 *   ctx.set(patch)    merges into the state (or runs patch(state)) and redraws the scene; the element with the focus
 *                     (found again by its data-k), the caret in a field and inner scrolls (data-scroll) are kept
 *   ctx.keep(patch)   merges into the state without redrawing (what a field holds while it is typed into)
 *   ctx.later(ms, fn) runs fn(state) after a while and redraws, if the scene is still on screen (a toast fading)
 *   ctx.layer         a box that stays at the top of the stage's window while the example scrolls: dialogs, side
 *                     panels and toasts go in it, sized by var(--sc-view), the height of the window
 *   ctx.live          false where nothing can be clicked (the library review page)
 *   ctx.reveal(sel)   scrolls the stage's window (only it, never the page) to the scene's element that matches the
 *                     selector, or to the top for 0: a menu link to a section, a new page shown from its start
 *   ctx.view          the window's height in pixels (also var(--sc-view), and var(--sc-view-n) as a plain number)
 *   ctx.input(kind, o) a form control in the identity's inputs template. kind: 'text' | 'textarea' | 'select' give
 *                     <label class="hw-field"><span>o.label</span><control></label> (o.bare: the control alone, for
 *                     a scene with its own label), the control an <input class="hw-input" type="o.type">, a
 *                     <textarea class="hw-input"> or a <select class="hw-select"> of o.options (texts; o.selected:
 *                     the chosen index); o.value, o.placeholder. 'check' | 'radio' | 'switch' give
 *                     <label class="hw-check"><input type="checkbox"><span>o.label</span></label> (a radio with
 *                     o.name, a switch with role="switch"), ticked with o.checked. The scene finds the control in it.
 *   ctx.alert(kind, title, body [, o])
 *                     a message in the identity's alerts template. kind 'success' | 'warning' | 'danger' | 'info':
 *                     <div class="hw-alert hw-alert--kind" role="status|alert"> with the identity's icon for it, the
 *                     title (strong) and the body (p), each left out when empty; 'toast': <div class="hw-toast"
 *                     role="status"> with an icon (o.icon, a check by default) and the title as its text: the scene
 *                     adds its keys (class hw-toast-action). o.role overrides the role.
 *   ctx.money(n [, opts]) an amount in the identity's currency (add-ons batch 2): <bdi class="hw-money"> with the
 *                     number in the identity's digits and the unit on its left (the riyal sign as SAMA's SVG with a
 *                     name, ر.س, SAR or ريال; SAR on English pages); opts go to Intl.NumberFormat
 *   ctx.moneyText(n [, opts]) the same as plain text (an aria-label, a placeholder: the sign is written ر.س / SAR)
 *   ctx.date(d [, opts])  a Date in the identity's calendar and digits (dateStyle long unless opts names fields);
 *                     the calendar "both" gives the Hijri date, «الموافق» (" / " in English), then the
 *                     Gregorian one; ctx.dates(d [, opts]) gives them as a list, ctx.dateSeparator joins them
 *   ctx.tel(sample)   a Saudi phone number (0501234567, +966…) as the identity writes it (050 123 4567 or
 *                     +966 50 123 4567) in <bdi dir="ltr">, so it stays left to right in Arabic text; ctx.telText(sample)
 *                     the same as text. (ctx.phone is the iPhone frame, below.)
 *   ctx.address(sample) a national address ({ short, building, street, district, city, postal, extra }, names as
 *                     { ar, en }): the short code in <bdi dir="ltr">, or the full address, as the identity chooses
 *   ctx.rich(text, values) a sentence with {placeholders} whose values may be nodes (ctx.money...), as a fragment
 *   ctx.account       the identity's account screens (add-ons batch 3): { layout, method, providers, signup }, its own
 *                     or, for an identity made before the element, the ones the template it is built with gives
 *   ctx.provider(p)   a sign-in provider's glyph (google, apple, nafath; core/providers.js) for the identity's icons
 *   ctx.phone(o), ctx.mac(o), ctx.macWindow(o), ctx.browser(o)
 *                     device frames (scenes/devices.js: an iPhone, a computer's desktop and window, a browser) for a
 *                     scene that says scene.device ('phone', 'mac' or 'browser'): it then gets their styles, and is
 *                     drawn again when the window's height changes (the full-screen key)
 *
 * The keyboard (so the choices under the stage stay a few Tab presses away): the example's keys and fields are out of
 * the page's Tab order until the user enters the example: a click in it, or Enter on the stage's window (which is a
 * tab stop while the example has controls, app.js). Inside, Tab goes through the example; Esc (when nothing in the
 * example used it, a dialog closing say) or leaving it puts them out of the order again.
 *   preview.hasControls()   true when the scene on screen has something to press or type into
 *   preview.enter()         lets the keyboard into the example and focuses its first control
 */
(function () {
  'use strict';

  var H = (window.Hawiya = window.Hawiya || {});

  var BASE = [
    ':host { all: initial; display: block; }',
    '.scene { box-sizing: border-box; min-block-size: 100%; container: scene / inline-size; font-family: var(--font-body); font-size: var(--sc-body);',
    '  line-height: var(--line-height); color: var(--color-on-surface); background: var(--color-background);',
    // The frame (edge, corner, clipping) is the tool's, on the host element (picker.css .preview); nothing here
    // reads a --pk- name. Rules the tool puts on the host element itself win over :host, so the scene resets what
    // it would inherit.
    '  font-style: normal; font-weight: 400; letter-spacing: normal; word-spacing: normal; text-transform: none;',
    '  text-align: start; text-indent: 0; white-space: normal; visibility: visible; }',
    '.scene *, .scene *::before, .scene *::after { box-sizing: border-box; }',
    // Icons (task 2.12): sized to the text; meanings in the mirror list turn around in right-to-left text (R-093).
    '.hw-icon { display: inline-flex; align-items: center; justify-content: center; flex: none; inline-size: 1.25em; block-size: 1.25em; vertical-align: -0.25em; }',
    '.hw-icon svg { inline-size: 100%; block-size: 100%; }',
    '.hw-icon--circle, .hw-icon--square, .hw-icon--rounded { inline-size: 2em; block-size: 2em; padding: 0.4em; background: var(--color-surface); border: 1px solid var(--color-border); }',
    '.hw-icon--circle { border-radius: 50%; }',
    '.hw-icon--rounded { border-radius: var(--radius-md); }',
    '[dir="rtl"] .hw-icon[data-mirror="true"] svg { transform: scaleX(-1); }',
    // Keyboard focus is always visible, in the identity's own focus-ring color (3:1 or more; task 2.22).
    '.scene :focus-visible { outline: 3px solid var(--color-focus-ring); outline-offset: 2px; }',
    // The layer for dialogs, side panels and toasts: it takes no room and stays at the top of the stage's window.
    '.sc-layer { position: sticky; inset-block-start: 0; z-index: 30; block-size: 0; }',
    '.sc-layer > * { position: absolute; inset-inline: 0; inset-block-start: 0; block-size: var(--sc-view); }',
    // The page's own «reduce motion» rule does not reach inside this shadow root: the scene repeats it.
    '@media (prefers-reduced-motion: reduce) { .scene *, .scene *::before, .scene *::after { transition: none !important; animation: none !important; } }'
  ].join('\n');

  var host = null;
  var shadow = null;
  var identity = null;
  var sceneName = 'landing';
  var chosen = { lang: null, mode: null }; // null = follow the identity
  var memory = {}; // scene name → what the user did in it, kept while the page is open
  var inside = false; // the keyboard is inside the example: its controls are in the Tab order
  var drawing = false; // a redraw is replacing the example (its focus moves on without leaving)
  var FOCUSABLE = 'a[href], button, input, select, textarea, [tabindex]';

  function template(element, id) {
    return H.library.find(element, id);
  }

  function autoLang(id) {
    return id && id.project.language === 'en' ? 'en' : 'ar';
  }

  function autoMode(id) {
    var m = id && template('modes', id.selections.modes && id.selections.modes.template);
    var d = m && m.tokens && m.tokens.mode && m.tokens.mode.default && m.tokens.mode.default.$value;
    if (d === 'light' || d === 'dark') return d;
    try {
      return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    } catch (e) {
      return 'light';
    }
  }

  function lang() {
    return chosen.lang || autoLang(identity);
  }
  function mode() {
    return chosen.mode || autoMode(identity);
  }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  /* A library recipe as DOM, rebuilt node by node from the allow-list (recipe.js): the recipe's markup is never
     inserted as such (parsed in an inert document, so nothing in it can load or run). Values go in as text only.
     A recipe outside the allow-list is not drawn: a plain element with the label stands in. */
  var FILLED = ['value', 'placeholder', 'aria-label']; // attributes whose {placeholders} are filled (as text)
  function fill(text, values) {
    return text.replace(/\{([a-z]+)\}/gi, function (all, k) {
      return Object.prototype.hasOwnProperty.call(values, k) ? values[k] : '';
    });
  }
  function fromRecipe(recipe, values) {
    var plain = el('span', null, values.label || values.title || '');
    if (!H.recipe || !recipe || H.recipe.check(recipe).length) return plain;
    var doc = document.implementation.createHTMLDocument('');
    var box = doc.createElement('div');
    box.innerHTML = recipe.html; // an inert document: no image loads, no handler runs
    function copy(src) {
      if (src.nodeType === 3) return document.createTextNode(fill(src.nodeValue, values));
      if (src.nodeType !== 1 || src.namespaceURI !== 'http://www.w3.org/1999/xhtml') return null;
      var name = src.localName;
      if (!H.recipe.isTag(name)) return null;
      var n = document.createElement(name);
      Array.prototype.forEach.call(src.attributes, function (a) {
        if (H.recipe.isAttribute(a.name))
          n.setAttribute(a.name, FILLED.indexOf(a.name) !== -1 ? fill(a.value, values) : a.value);
      });
      Array.prototype.forEach.call(src.childNodes, function (c) {
        var k = copy(c);
        if (k) n.appendChild(k);
      });
      return n;
    }
    var first = box.firstElementChild ? copy(box.firstElementChild) : null;
    return first || plain;
  }

  /* The icon of each message in an alerts recipe (or ctx.alert): the identity's icon library, without its container
     (the alerts template frames its icons itself). A meaning for each status; a toast shows a check. */
  var ALERT_ICON = { success: 'check', warning: 'bell', danger: 'close', info: 'bell', toast: 'check' };
  function alertIcon(id, meaning) {
    var tpl = id && template('icons', id.selections.icons && id.selections.icons.template);
    var ext = id && id.extensions;
    var node =
      tpl && H.icons
        ? H.icons.render(tpl, meaning, { fill: ext.icons.fill, container: 'none', mirror: ext.rtl.mirror })
        : null;
    return node || el('span', 'hw-icon');
  }
  function alertIcons(node, id) {
    if (!node || !node.querySelectorAll) return node;
    Array.prototype.forEach.call(node.querySelectorAll('.hw-alert'), function (a) {
      var box = a.querySelector('.hw-alert-icon');
      var kind = (/(?:^|\s)hw-alert--([a-z]+)/.exec(a.className) || [])[1];
      if (box && !box.firstChild && ALERT_ICON[kind]) box.appendChild(alertIcon(id, ALERT_ICON[kind]));
    });
    Array.prototype.forEach.call(node.querySelectorAll('.hw-toast-icon'), function (box) {
      if (!box.firstChild) box.appendChild(alertIcon(id, ALERT_ICON.toast));
    });
    return node;
  }

  // The identity's inputs or alerts template (or the default one, for an identity made before the element).
  function addon(id, element, key) {
    var ext = id.extensions.components || {};
    var chosen = ext[key] || (id.selections[element] && id.selections[element].template);
    var t = chosen ? template(element, chosen) : null;
    if (!t && H.resolve && H.resolve.DEFAULTS) t = template(element, H.resolve.DEFAULTS[element]);
    return t;
  }

  // A form control (ctx.input): built from the class contract the inputs recipes style, as DOM, text as text.
  function inputNode(kind, o) {
    o = o || {};
    var control;
    if (kind === 'check' || kind === 'radio' || kind === 'switch') {
      var box = el('label', 'hw-' + kind);
      control = el('input');
      control.type = kind === 'radio' ? 'radio' : 'checkbox';
      if (kind === 'switch') control.setAttribute('role', 'switch');
      if (o.name) control.name = o.name;
      control.checked = !!o.checked;
      if (o.checked) control.setAttribute('checked', '');
      box.appendChild(control);
      if (o.label != null) box.appendChild(el('span', null, o.label));
      return box;
    }
    if (kind === 'select') {
      control = el('select', 'hw-select');
      (o.options || []).forEach(function (text, i) {
        var opt = el('option', null, text);
        opt.value = String(i);
        if (i === o.selected) opt.selected = true;
        control.appendChild(opt);
      });
    } else if (kind === 'textarea') {
      control = el('textarea', 'hw-input');
    } else {
      control = el('input', 'hw-input');
      control.type = o.type || 'text';
    }
    if (o.value != null && kind !== 'select') control.value = o.value;
    if (o.placeholder != null) control.placeholder = o.placeholder;
    if (o.bare) return control;
    var field = el('label', 'hw-field');
    field.appendChild(el('span', null, o.label == null ? '' : o.label));
    field.appendChild(control);
    return field;
  }

  // A message (ctx.alert): the class contract the alerts recipes style.
  function alertNode(id, kind, title, body, o) {
    o = o || {};
    if (kind === 'toast') {
      var toast = el('div', 'hw-toast');
      toast.setAttribute('role', o.role || 'status');
      var ti = el('span', 'hw-toast-icon');
      ti.appendChild(alertIcon(id, o.icon || ALERT_ICON.toast));
      toast.appendChild(ti);
      toast.appendChild(el('span', 'hw-toast-text', title == null ? '' : title));
      return toast;
    }
    var k = ALERT_ICON[kind] && kind !== 'toast' ? kind : 'info';
    var a = el('div', 'hw-alert hw-alert--' + k);
    a.setAttribute('role', o.role || (k === 'danger' ? 'alert' : 'status'));
    var icon = el('span', 'hw-alert-icon');
    icon.appendChild(alertIcon(id, o.icon || ALERT_ICON[k]));
    a.appendChild(icon);
    var text = el('div', 'hw-alert-text');
    if (title) text.appendChild(el('strong', 'hw-alert-title', title));
    if (body) text.appendChild(el('p', 'hw-alert-body', body));
    a.appendChild(text);
    return a;
  }

  // The identity's numbers, dates and currency (core/locale.js): its own parts, or for an identity made before the
  // locale element the ones its locale template would give (elements/locale.js), as the gallery shows them.
  function localeParts(id) {
    var part = H.galleryParts && H.galleryParts.locale;
    if (part && part.current) return part.current(id);
    return H.locale
      ? H.locale.of(id.extensions)
      : { numerals: id.extensions.numerals, calendar: id.extensions.calendar };
  }

  // The identity's account screens (elements/account.js): its own, or the ones its account template would give.
  function accountParts(id) {
    var part = H.galleryParts && H.galleryParts.account;
    if (part && part.current) return part.current(id);
    var a = id.extensions.account;
    return a
      ? JSON.parse(JSON.stringify(a))
      : { layout: 'card', method: 'password', providers: ['google', 'apple'], signup: 'short' };
  }

  // A sentence with {placeholders} whose values may be nodes (ctx.money, ctx.tel...): text stays text.
  function rich(text, values) {
    var frag = document.createDocumentFragment();
    String(text)
      .split(/(\{[a-zA-Z]+\})/)
      .forEach(function (piece) {
        var m = /^\{([a-zA-Z]+)\}$/.exec(piece);
        var v = m && values && Object.prototype.hasOwnProperty.call(values, m[1]) ? values[m[1]] : null;
        if (v && typeof v === 'object' && v.nodeType) frag.appendChild(v);
        else if (m && v != null) frag.appendChild(document.createTextNode(String(v)));
        else if (piece) frag.appendChild(document.createTextNode(piece));
      });
    return frag;
  }

  // A recipe's CSS, only when the recipe passes the allow-list.
  function recipeCss(tpl) {
    return tpl && tpl.recipe && H.recipe && !H.recipe.check(tpl.recipe).length ? tpl.recipe.css : '';
  }

  /* Scene sizes picked from the type scale around the base size (the names vary with the number of steps). */
  function sizes(id) {
    var ts = id.tokens.typeScale;
    var steps = ts.steps;
    var b = steps.indexOf(ts.base);
    if (b === -1) b = 0;
    var at = function (d) {
      return steps[Math.max(0, Math.min(steps.length - 1, b + d))] / 16 + 'rem';
    };
    return { '--sc-small': at(-1), '--sc-body': at(0), '--sc-h3': at(1), '--sc-h2': at(2), '--sc-h1': at(3) };
  }

  function fresh(scene) {
    return typeof scene.start === 'function' ? scene.start() : {};
  }

  // The height of the stage's window the scene is seen through (or of the host where there is no stage).
  function viewHeight() {
    var box = host && host.closest ? host.closest('.stage-window') : null;
    var h = box ? box.clientHeight : host ? host.clientHeight : 0;
    return h > 0 ? h : 480;
  }

  /* The nodes of one scene for an identity, a language and a mode: [style, scene]. Shared with the library review
     page (tools/review/), which draws every template in the four states (R-065); there (live false) the scene starts
     from its first state every time and nothing redraws it. */
  function sceneNodes(identity, L, M, name, live) {
    var scene = H.scenes && H.scenes[name];
    if (!scene || !identity) return null;
    var state = live ? memory[name] || (memory[name] = fresh(scene)) : fresh(scene);
    function current() {
      return live && sceneName === name && shadow;
    }
    function merge(patch) {
      if (typeof patch === 'function') patch(state);
      else if (patch)
        Object.keys(patch).forEach(function (k) {
          state[k] = patch[k];
        });
    }
    var parts = localeParts(identity);
    var button = template('buttons', identity.extensions.components.button);
    var card = template('cards', identity.extensions.components.card);
    var inputs = addon(identity, 'inputs', 'input');
    var alerts = addon(identity, 'alerts', 'alert');

    var style = el('style');
    // A scene in a device (scene.device: phone, mac or browser) gets the frames' styles too (scenes/devices.js), and
    // so does a page that shows a device in itself (scene.kit: a phone in an app's landing page).
    var kit = (scene.device || scene.kit) && H.devices ? H.devices.css : '';
    style.textContent = [
      BASE,
      kit,
      recipeCss(button),
      recipeCss(card),
      recipeCss(inputs),
      recipeCss(alerts),
      scene.css
    ].join('\n');

    var wrap = el('div', 'scene');
    wrap.setAttribute('dir', L === 'ar' ? 'rtl' : 'ltr');
    wrap.setAttribute('lang', L);
    wrap.setAttribute('data-mode', M);
    wrap.setAttribute('data-scene', name);
    wrap.style.colorScheme = M;
    H.generate.cssVariables(identity, M).forEach(function (p) {
      wrap.style.setProperty(p[0], p[1]);
    });
    // The stacks start with the size-adjusted Latin family (task 6.3, R-103): declare its @font-face rules in the
    // page, as the exported CSS does. The review page (tools/review) has no font loader and no rules: stacks as before.
    if (H.fonts && typeof H.fonts.declare === 'function')
      ['heading', 'body', 'numerals'].forEach(function (role) {
        H.fonts.declare(identity.tokens.font[role]);
      });
    // The scene's language decides the line height (Arabic needs more), like the exported pages do.
    wrap.style.setProperty('--line-height', String(identity.tokens.font.lineHeight[L]));
    var sz = sizes(identity);
    Object.keys(sz).forEach(function (k) {
      wrap.style.setProperty(k, sz[k]);
    });
    var view = live ? viewHeight() : 600;
    wrap.style.setProperty('--sc-view', view + 'px');
    wrap.style.setProperty('--sc-view-n', String(view)); // the same height as a plain number (a device's scale)
    var layer = el('div', 'sc-layer');
    wrap.appendChild(layer);

    var ctx = {
      lang: L,
      mode: M,
      el: el,
      brand: identity.name,
      state: state,
      live: !!live,
      layer: layer,
      set: function (patch) {
        merge(patch);
        if (current()) draw(true);
      },
      keep: merge,
      reveal: function (sel) {
        var box = live && host && host.closest ? host.closest('.stage-window') : null;
        if (!box || !current()) return;
        var top = 0;
        if (sel) {
          var n = shadow.querySelector(sel);
          if (!n) return;
          top = n.getBoundingClientRect().top - box.getBoundingClientRect().top - box.clientTop + box.scrollTop - 8;
        }
        var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        box.scrollTo({ top: Math.max(0, top), behavior: still ? 'auto' : 'smooth' });
      },
      later: function (ms, fn) {
        if (!live) return;
        setTimeout(function () {
          fn(state);
          if (current()) draw(true);
        }, ms);
      },
      // Money, dates, phone numbers and addresses as the identity's locale writes them (core/locale.js), in the
      // preview language (see the head of this file).
      money: function (n, opts) {
        return H.locale
          ? H.locale.moneyNode(document, n, L, parts.numerals, parts.currency, opts)
          : el('span', null, String(n));
      },
      moneyText: function (n, opts) {
        return H.locale ? H.locale.money(n, L, parts.numerals, parts.currency, opts).text : String(n);
      },
      date: function (d, opts) {
        return H.locale ? H.locale.date(d, L, parts.numerals, parts.calendar, opts) : '';
      },
      dates: function (d, opts) {
        return H.locale ? H.locale.dates(d, L, parts.numerals, parts.calendar, opts) : [];
      },
      dateSeparator: H.locale ? H.locale.bothSeparator(L) : ' / ',
      tel: function (sample) {
        var text = H.locale ? H.locale.phone(sample, L, parts.numerals, parts.phone) : String(sample);
        return H.locale ? H.locale.phoneNode(document, text) : el('span', null, text);
      },
      telText: function (sample) {
        return H.locale ? H.locale.phone(sample, L, parts.numerals, parts.phone) : String(sample);
      },
      address: function (sample) {
        if (!H.locale) return el('span', null, sample && sample.short ? sample.short : '');
        return H.locale.addressNode(document, H.locale.address(sample, L, parts.numerals, parts.address));
      },
      rich: rich,
      account: accountParts(identity),
      provider: function (p) {
        return H.providers ? H.providers.glyph(document, p, identity.extensions.icons) : el('span', 'hw-icon');
      },
      // Numbers in the preview language; Arabic uses the identity's digits (latn or arab).
      num: function (n, opts) {
        var locale = L === 'ar' ? 'ar-u-nu-' + identity.extensions.numerals : 'en-u-nu-latn';
        try {
          return new Intl.NumberFormat(locale, opts).format(n);
        } catch (e) {
          return String(n);
        }
      },
      icon: function (meaning) {
        var tpl = template('icons', identity.selections.icons && identity.selections.icons.template);
        var ext = identity.extensions;
        var node =
          tpl && H.icons
            ? H.icons.render(tpl, meaning, {
                fill: ext.icons.fill,
                container: ext.icons.container,
                mirror: ext.rtl.mirror
              })
            : null;
        return node || el('span', 'hw-icon');
      },
      button: function (label) {
        return button ? fromRecipe(button.recipe, { label: label }) : el('button', null, label);
      },
      card: function (title, body) {
        return card ? fromRecipe(card.recipe, { title: title, body: body }) : el('div', null, title);
      },
      input: inputNode,
      alert: function (kind, title, body, o) {
        return alertNode(identity, kind, title, body, o);
      },
      view: view
    };
    // The device frames (scenes/devices.js): an iPhone, a computer's desktop and window, a browser.
    ['phone', 'mac', 'macWindow', 'browser'].forEach(function (name) {
      ctx[name] = function (o) {
        return H.devices ? H.devices[name](ctx, o) : el('div');
      };
    });
    wrap.appendChild(scene.render(ctx));

    return [style, wrap];
  }

  /* What a redraw must keep: the focused element (by its data-k), the caret in a field, and the inner scrolls. */
  function snapshot() {
    var s = { k: null, sel: null, scroll: {} };
    var a = shadow.activeElement;
    if (a) {
      s.k = a.getAttribute('data-k');
      try {
        if (typeof a.selectionStart === 'number') s.sel = [a.selectionStart, a.selectionEnd];
      } catch (e) {
        /* a field without a caret (a checkbox) */
      }
    }
    Array.prototype.forEach.call(shadow.querySelectorAll('[data-scroll]'), function (n) {
      s.scroll[n.getAttribute('data-scroll')] = n.scrollTop;
    });
    return s;
  }

  function restore(s) {
    Object.keys(s.scroll).forEach(function (k) {
      var n = shadow.querySelector('[data-scroll="' + k + '"]');
      if (n) n.scrollTop = s.scroll[k];
    });
    if (!s.k) return;
    var n = shadow.querySelector('[data-k="' + s.k + '"]');
    if (!n) return;
    n.focus({ preventScroll: true });
    if (s.sel)
      try {
        n.setSelectionRange(s.sel[0], s.sel[1]);
      } catch (e) {
        /* not a text field any more */
      }
  }

  /* Outside the example, its controls leave the Tab order (marked, so entering puts them back as they were). */
  function syncTabOrder() {
    if (!shadow) return;
    Array.prototype.forEach.call(shadow.querySelectorAll(FOCUSABLE), function (n) {
      if (inside) {
        if (n.hasAttribute('data-pk-out')) {
          var was = n.getAttribute('data-pk-out');
          if (was) n.setAttribute('tabindex', was);
          else n.removeAttribute('tabindex');
          n.removeAttribute('data-pk-out');
        }
      } else if (!n.hasAttribute('data-pk-out') && n.tabIndex >= 0) {
        n.setAttribute('data-pk-out', n.getAttribute('tabindex') || '');
        n.setAttribute('tabindex', '-1');
      }
    });
  }

  function setInside(on) {
    if (inside === on) return;
    inside = on;
    syncTabOrder();
  }

  function firstControl() {
    var list = shadow ? shadow.querySelectorAll(FOCUSABLE) : [];
    for (var i = 0; i < list.length; i++) if (list[i].tabIndex >= 0 && !list[i].disabled) return list[i];
    return null;
  }

  /* quiet: a redraw after something the user did inside the example; the rest of the tool is not told. */
  function draw(quiet) {
    if (!shadow || !identity) return;
    var L = lang();
    var M = mode();
    var keep = quiet ? snapshot() : null;
    var nodes = sceneNodes(identity, L, M, sceneName, true);
    if (!nodes) return;
    drawing = true;
    shadow.textContent = '';
    shadow.appendChild(nodes[0]);
    shadow.appendChild(nodes[1]);
    host.setAttribute('data-lang', L);
    host.setAttribute('data-mode', M);
    syncTabOrder();
    if (keep) restore(keep);
    drawing = false;
    if (keep) return;
    document.dispatchEvent(new CustomEvent('hawiya:preview', { detail: { lang: L, mode: M, scene: sceneName } }));
  }

  H.preview = {
    mount: function (elm) {
      host = elm;
      shadow = elm.attachShadow({ mode: 'open' });
      // A click inside lets the keyboard in too (Tab then goes on inside the example); leaving puts it out.
      shadow.addEventListener('pointerdown', function () {
        setInside(true);
      });
      // Focus that moves to another node of the example stays inside; anything else leaves (not a redraw's own).
      shadow.addEventListener('focusout', function (e) {
        if (!drawing && (!e.relatedTarget || !shadow.contains(e.relatedTarget))) setInside(false);
      });
      shadow.addEventListener('keydown', function (e) {
        if (e.key !== 'Escape' || e.defaultPrevented || !inside) return;
        setInside(false);
        var box = host.closest ? host.closest('.stage-window') : null;
        if (box && box.hasAttribute('tabindex')) box.focus();
      });
      // The layer for dialogs follows the window's height.
      if (window.ResizeObserver) {
        var box = elm.closest ? elm.closest('.stage-window') : null;
        var seen = 0;
        var again = null;
        new window.ResizeObserver(function () {
          var wrap = shadow.querySelector('.scene');
          var h = viewHeight();
          if (wrap) {
            wrap.style.setProperty('--sc-view', h + 'px');
            wrap.style.setProperty('--sc-view-n', String(h));
          }
          // A device lays itself out for the window's height (the computer's dock, say): draw it again, as it was.
          var scene = H.scenes && H.scenes[sceneName];
          if (seen && h !== seen && scene && scene.device) {
            clearTimeout(again);
            again = setTimeout(function () {
              draw(true);
            }, 120);
          }
          seen = h;
        }).observe(box || elm);
      }
    },
    render: function (id) {
      identity = id;
      draw();
    },
    setLang: function (l) {
      if (l !== 'ar' && l !== 'en') return;
      chosen.lang = l;
      draw();
    },
    setScene: function (name) {
      if (!H.scenes || !Object.prototype.hasOwnProperty.call(H.scenes, name)) return;
      sceneName = name;
      draw();
    },
    setMode: function (m) {
      if (m !== 'light' && m !== 'dark') return;
      chosen.mode = m;
      draw();
    },
    // The gallery's button and card samples draw recipes the same way (elements/components.js).
    fromRecipe: fromRecipe,
    // The identity's icons in an alerts recipe drawn with fromRecipe (the gallery's samples, the review page).
    alertIcons: alertIcons,
    // A form control and a message as ctx.input and ctx.alert build them (the account panel's sample).
    input: inputNode,
    alert: alertNode,
    sceneNodes: sceneNodes,
    hasControls: function () {
      return !!(shadow && shadow.querySelector(FOCUSABLE));
    },
    enter: function () {
      setInside(true);
      var first = firstControl();
      if (first) first.focus();
      return !!first;
    },
    // Starts a scene again from its first state (and the next draw shows it so).
    reset: function (name) {
      delete memory[name || sceneName];
      draw();
    },
    lang: lang,
    mode: mode,
    scene: function () {
      return sceneName;
    }
  };
})();
