/*
 * Account screens (add-ons batch 3): sign in, sign up and the account pages. Browser: window.Hawiya.galleryParts.account.
 * Load core/providers.js (H.providers), library.js, state.js, preview.js and the gallery (H.gallery.segment) first.
 *
 * - Cards: one per template (centred card, split, plain page, phone first, step by step), each with a small drawing
 *   of its layout.
 * - Below the cards, a row of choices for the sign-in method, the outside sign-in buttons (each one on or off, any
 *   number of them) and the sign-up form: a choice is an adjustment of the template, dropped when it equals the
 *   template's own value.
 * - A small live sign-in sample in the identity's own form fields, buttons and alerts recipes (.hw-input, .hw-btn,
 *   .hw-alert), drawn as the parts say, and a note that each provider's official button guidelines apply.
 *
 * An identity made before the element has no account screens in its files (resolve.js, Account screens): the panel
 * shows the parts of the template it is built with, says so, and the first choice made here writes the element into
 * the choices. Every word comes from the dictionaries.
 */
(function () {
  'use strict';

  var H = (window.Hawiya = window.Hawiya || {});
  H.galleryParts = H.galleryParts || {};

  var PARTS = ['layout', 'method', 'providers', 'signup'];
  var ROWS = [
    {
      id: 'method',
      key: 'gallery.account.method.label',
      items: [
        { id: 'password', key: 'gallery.account.method.password' },
        { id: 'otp', key: 'gallery.account.method.otp' },
        { id: 'link', key: 'gallery.account.method.link' }
      ]
    },
    {
      id: 'signup',
      key: 'gallery.account.signup.label',
      items: [
        { id: 'short', key: 'gallery.account.signup.short' },
        { id: 'full', key: 'gallery.account.signup.full' }
      ]
    }
  ];
  var PROVIDERS = [
    { id: 'google', key: 'gallery.account.providers.google' },
    { id: 'apple', key: 'gallery.account.providers.apple' },
    { id: 'nafath', key: 'gallery.account.providers.nafath' }
  ];
  var ORDER = ['google', 'apple', 'nafath'];
  // What each provider's button says in the sample.
  var BUTTONS = [
    { id: 'google', key: 'gallery.account.s.google' },
    { id: 'apple', key: 'gallery.account.s.apple' },
    { id: 'nafath', key: 'gallery.account.s.nafath' }
  ];

  // A template's own value for one part (layout, method and signup in tokens.account; the providers list in extras).
  function own(tpl, part) {
    if (!tpl) return undefined;
    if (part === 'providers') {
      var p = tpl.extras && tpl.extras.providers;
      return Array.isArray(p) ? p.slice() : undefined;
    }
    var a = tpl.tokens && tpl.tokens.account;
    return a && a[part] ? a[part].$value : undefined;
  }

  function sameList(a, b) {
    return (
      Array.isArray(a) &&
      Array.isArray(b) &&
      a.length === b.length &&
      a.every(function (x, i) {
        return x === b[i];
      })
    );
  }

  // The four parts as the identity has them; for an identity made before the element, the ones its account template
  // (with its adjustments) would give. present: the identity carries them (they are in its files).
  function current(identity) {
    var ext = identity.extensions || {};
    if (ext.account) {
      var a = JSON.parse(JSON.stringify(ext.account));
      a.present = true;
      return a;
    }
    var s = identity.selections.account || { template: H.resolve.DEFAULTS.account };
    var tpl = H.library.find('account', s.template) || H.library.find('account', H.resolve.DEFAULTS.account);
    var out = { present: false };
    PARTS.forEach(function (p) {
      var ov = s.overrides && Object.prototype.hasOwnProperty.call(s.overrides, p) ? s.overrides[p] : undefined;
      // The providers adjustment is the list as text ("google,apple"; "" for none: resolve.js).
      if (p === 'providers' && typeof ov === 'string') ov = ov ? ov.split(',') : [];
      out[p] = ov !== undefined ? ov : own(tpl, p);
    });
    if (!Array.isArray(out.providers)) out.providers = [];
    return out;
  }

  // The account screens in the choices: an identity made before the element takes the template it is built with.
  function materialize(c, identity) {
    if (!c.selections.account) {
      var built = identity && identity.selections && identity.selections.account;
      c.selections.account = built ? JSON.parse(JSON.stringify(built)) : { template: H.resolve.DEFAULTS.account };
    }
    return c.selections.account;
  }

  // One part set on the choices (the providers as a list): an adjustment of the template, dropped when it is the
  // template's own value.
  function setPart(c, part, value, identity) {
    var s = materialize(c, identity);
    var tpl = H.library.find('account', s.template);
    var ov = s.overrides || {};
    var mine = own(tpl, part);
    if (part === 'providers' ? sameList(mine, value) : mine === value) delete ov[part];
    else ov[part] = part === 'providers' ? value.join(',') : value;
    if (Object.keys(ov).length) s.overrides = ov;
    else delete s.overrides;
  }

  // A provider switched on or off, the list kept in its fixed order.
  function toggled(list, id) {
    var on = list.indexOf(id) === -1;
    return ORDER.filter(function (p) {
      return p === id ? on : list.indexOf(p) !== -1;
    });
  }

  /* ---------- the card's drawing: the layout as boxes ---------- */

  function bars(ctx, box, n, strong) {
    for (var i = 0; i < n; i++) box.appendChild(ctx.el('span', 'ac-bar'));
    if (strong) box.appendChild(ctx.el('span', 'ac-bar ac-strong'));
  }

  function drawing(ctx, layout) {
    var mini = ctx.el('span', 'g-sample ac-mini');
    mini.setAttribute('aria-hidden', 'true');
    mini.setAttribute('data-layout', layout);
    var panel;
    if (layout === 'split') {
      mini.appendChild(ctx.el('span', 'ac-brand'));
      panel = ctx.el('span', 'ac-form');
      bars(ctx, panel, 2, true);
      mini.appendChild(panel);
    } else if (layout === 'phone') {
      panel = ctx.el('span', 'ac-phone');
      bars(ctx, panel, 1, false);
      var code = ctx.el('span', 'ac-code');
      for (var i = 0; i < 4; i++) code.appendChild(ctx.el('span'));
      panel.appendChild(code);
      bars(ctx, panel, 0, true);
      mini.appendChild(panel);
    } else if (layout === 'steps') {
      panel = ctx.el('span', 'ac-panel');
      var line = ctx.el('span', 'ac-progress');
      line.appendChild(ctx.el('span'));
      panel.appendChild(line);
      bars(ctx, panel, 1, true);
      mini.appendChild(panel);
    } else if (layout === 'plain') {
      panel = ctx.el('span', 'ac-page');
      bars(ctx, panel, 2, true);
      mini.appendChild(panel);
    } else {
      panel = ctx.el('span', 'ac-panel');
      bars(ctx, panel, 2, true);
      mini.appendChild(panel);
    }
    return mini;
  }

  /* ---------- the live sample: the identity's own recipes ---------- */

  var STAGE =
    ':host{display:block;inline-size:100%}' +
    '.c-stage{display:grid;gap:10px;box-sizing:border-box;inline-size:100%;max-inline-size:360px;padding:16px;' +
    'border-radius:inherit;pointer-events:none;background:var(--color-background);color:var(--color-on-surface);' +
    'font-family:var(--font-body);line-height:var(--line-height)}' +
    '.c-stage>*{max-inline-size:100%;box-sizing:border-box;text-align:start}' +
    '.ac-title{margin:0;font-family:var(--font-heading);font-size:1.15rem;font-weight:700}' +
    '.ac-or{margin:0;font-size:0.85rem;color:var(--color-muted-text);text-align:center}' +
    '.ac-providers{display:grid;gap:8px}' +
    '.ac-provider{display:flex;align-items:center;justify-content:center;gap:8px;min-block-size:40px;' +
    'padding-inline:12px;border-radius:var(--radius-md);border:1px solid var(--color-border);' +
    'background:var(--color-surface);color:var(--color-on-surface);font:inherit;font-weight:600}' +
    '.hw-icon{display:inline-flex;align-items:center;justify-content:center;flex:none;inline-size:1.25em;' +
    'block-size:1.25em}.hw-icon svg{inline-size:100%;block-size:100%}' +
    '@media (prefers-reduced-motion: reduce){.c-stage *{transition:none!important;animation:none!important}}';

  function recipeCss(element, id) {
    var tpl = H.library.find(element, id) || H.library.find(element, H.resolve.DEFAULTS[element]);
    return tpl && tpl.recipe && H.recipe && !H.recipe.check(tpl.recipe).length ? tpl.recipe.css : '';
  }

  function drawSample(host, identity, t) {
    var root = host.shadowRoot || host.attachShadow({ mode: 'open' });
    root.textContent = '';
    if (!H.preview || !H.preview.input) return;
    var parts = current(identity);
    var ext = identity.extensions;
    var comp = ext.components || {};
    var mode = H.preview.mode ? H.preview.mode() : 'light';
    var style = document.createElement('style');
    var css = [
      STAGE,
      recipeCss('buttons', comp.button),
      recipeCss('inputs', comp.input || (identity.selections.inputs && identity.selections.inputs.template)),
      recipeCss('alerts', comp.alert || (identity.selections.alerts && identity.selections.alerts.template))
    ].join('\n');
    style.textContent = css;
    var stage = document.createElement('div');
    stage.className = 'c-stage';
    stage.setAttribute('inert', '');
    stage.setAttribute('data-mode', mode);
    stage.setAttribute('data-method', parts.method);
    stage.style.colorScheme = mode;
    H.generate.cssVariables(identity, mode).forEach(function (p) {
      stage.style.setProperty(p[0], p[1]);
    });
    stage.style.setProperty('--line-height', String(identity.tokens.font.lineHeight.ar));

    var title = document.createElement('p');
    title.className = 'ac-title';
    title.textContent = t('gallery.account.s.title');
    stage.appendChild(title);
    var otp = parts.method === 'otp';
    stage.appendChild(
      H.preview.input('text', {
        label: otp ? t('gallery.account.s.phone') : t('gallery.account.s.email'),
        type: otp ? 'tel' : 'email'
      })
    );
    if (parts.method === 'password')
      stage.appendChild(H.preview.input('text', { label: t('gallery.account.s.password'), type: 'password' }));
    stage.appendChild(
      H.preview.alert(identity, 'danger', t('gallery.account.s.errorTitle'), t('gallery.account.s.errorBody'))
    );
    var submit =
      parts.method === 'otp'
        ? t('gallery.account.s.sendCode')
        : parts.method === 'link'
          ? t('gallery.account.s.sendLink')
          : t('gallery.account.s.submit');
    var tpl = H.library.find('buttons', comp.button);
    stage.appendChild(tpl ? H.preview.fromRecipe(tpl.recipe, { label: submit }) : document.createElement('button'));
    if (parts.providers.length) {
      var or = document.createElement('p');
      or.className = 'ac-or';
      or.textContent = t('gallery.account.s.or');
      stage.appendChild(or);
      var list = document.createElement('div');
      list.className = 'ac-providers';
      BUTTONS.forEach(function (p) {
        if (parts.providers.indexOf(p.id) === -1) return;
        var b = document.createElement('span');
        b.className = 'ac-provider';
        b.setAttribute('data-provider', p.id);
        if (H.providers) b.appendChild(H.providers.glyph(document, p.id, ext.icons));
        var label = document.createElement('span');
        label.textContent = t(p.key);
        b.appendChild(label);
        list.appendChild(b);
      });
      stage.appendChild(list);
    }
    root.appendChild(style);
    root.appendChild(stage);
  }

  var shown = null; // the open panel, redrawn when the preview changes mode
  document.addEventListener('hawiya:preview', function () {
    if (shown && shown.isConnected && H.state) {
      var host = shown.querySelector('[data-account-sample]');
      if (host) drawSample(host, H.state.identity(), H.i18n.t);
    }
  });

  H.galleryParts.account = {
    current: current,
    setPart: setPart,

    sample: function (tpl, ctx) {
      return drawing(ctx, own(tpl, 'layout'));
    },

    // A card sets every part (its adjustments cleared).
    pick: function (c, tpl) {
      c.selections.account = { template: tpl.id };
    },

    after: function (ctx) {
      var box = ctx.el('div', 'i-settings ac-settings');
      var older = ctx.el('p', 'note');
      older.setAttribute('data-account-older', '');
      older.setAttribute('data-i18n', 'gallery.account.older');
      older.textContent = ctx.t('gallery.account.older');
      older.hidden = true;
      box.appendChild(older);

      function change(part, value) {
        ctx.change(
          function (c) {
            setPart(c, part, value, H.state.identity());
          },
          ['account']
        );
      }

      function row(def) {
        var r = H.gallery.segment(ctx, {
          key: def.key,
          items: def.items,
          attr: 'data-account-' + def.id,
          pick: function (v) {
            change(def.id, v);
          }
        });
        r.setAttribute('data-account-part', def.id);
        return r;
      }

      // The method, then the outside sign-in buttons, then the sign-up form.
      box.appendChild(row(ROWS[0]));

      // The outside sign-in buttons: each one on or off (any number, none included), so a group of checkboxes.
      var prov = ctx.el('div', 'i-setting');
      prov.setAttribute('data-account-part', 'providers');
      var head = ctx.el('p', 'c-title');
      head.id = 'ac-providers-label';
      head.setAttribute('data-i18n', 'gallery.account.providers.label');
      head.textContent = ctx.t('gallery.account.providers.label');
      prov.appendChild(head);
      var seg = ctx.el('div', 'seg ac-toggles');
      seg.setAttribute('role', 'group');
      seg.setAttribute('aria-labelledby', head.id);
      PROVIDERS.forEach(function (p) {
        var b = ctx.el('button');
        b.type = 'button';
        b.setAttribute('role', 'checkbox');
        b.setAttribute('aria-checked', 'false');
        b.setAttribute('data-account-provider', p.id);
        b.setAttribute('data-i18n', p.key);
        b.textContent = ctx.t(p.key);
        b.addEventListener('click', function () {
          change('providers', toggled(current(H.state.identity()).providers, p.id));
        });
        seg.appendChild(b);
      });
      prov.appendChild(seg);
      var none = ctx.el('p', 'note');
      none.setAttribute('data-account-none', '');
      none.setAttribute('data-i18n', 'gallery.account.providers.none');
      none.textContent = ctx.t('gallery.account.providers.none');
      none.hidden = true;
      prov.appendChild(none);
      box.appendChild(prov);
      box.appendChild(row(ROWS[1]));

      var result = ctx.el('div', 'c-result ac-result');
      var title = ctx.el('p', 'c-title');
      title.setAttribute('data-i18n', 'gallery.account.sample');
      title.textContent = ctx.t('gallery.account.sample');
      result.appendChild(title);
      var host = ctx.el('span', 'c-sample ac-sample');
      host.setAttribute('data-account-sample', '');
      host.setAttribute('aria-hidden', 'true');
      result.appendChild(host);
      box.appendChild(result);

      var note = ctx.el('p', 'note');
      note.setAttribute('data-account-guidelines', '');
      note.setAttribute('data-i18n', 'gallery.account.guidelines');
      note.textContent = ctx.t('gallery.account.guidelines');
      box.appendChild(note);
      return box;
    },

    update: function (panel, ctx) {
      shown = panel;
      var parts = current(ctx.identity);
      var older = panel.querySelector('[data-account-older]');
      if (older) older.hidden = parts.present;
      ROWS.forEach(function (row) {
        Array.prototype.forEach.call(panel.querySelectorAll('[data-account-' + row.id + ']'), function (b) {
          H.choice.mark(b, b.getAttribute('data-account-' + row.id) === parts[row.id]);
        });
      });
      Array.prototype.forEach.call(panel.querySelectorAll('[data-account-provider]'), function (b) {
        b.setAttribute('aria-checked', String(parts.providers.indexOf(b.getAttribute('data-account-provider')) !== -1));
      });
      var none = panel.querySelector('[data-account-none]');
      if (none) none.hidden = parts.providers.length > 0;
      var host = panel.querySelector('[data-account-sample]');
      if (host) drawSample(host, ctx.identity, ctx.t);
    }
  };
})();
