/*
 * Mobile apps (add-ons batch 6): the app shell and the app icon. Browser: window.Hawiya.galleryParts['mobile-shell']
 * and ['app-icon']. Load scenes/devices.js and scenes/app-kit.js (H.devices, H.appKit), library.js, state.js,
 * preview.js and the gallery (H.gallery.segment) first.
 *
 * - App shell: each card draws a small phone in the preset's look (its frame, header, list and navigation); a row per
 *   part (platform, navigation, header, sheet, lists, swipe actions, pull to refresh, haptics, touch target), each an
 *   adjustment of the template, dropped when it equals the template's own; then a live phone with the chosen shell
 *   that works: the tabs switch, the search and the segments answer, a row's actions show from a swipe or its «⋯»
 *   key, the list refreshes, a sheet opens, a message shows, a switch switches (with the haptic pulse). With the
 *   unified platform it is drawn twice, in an iPhone and in an Android phone, side by side.
 * - App icon: each card draws the preset's icon as an iPhone icon and as an Android adaptive icon; a row per part
 *   (the icon's style, the splash, the notification, the glyph from the identity's icon set); then the icon at several
 *   sizes, the home screen with the icon and a widget, the splash, and a notification on the lock screen, in the
 *   identity's platform (an iPhone for iOS and unified).
 *
 * - Core app screens (part B): each card draws the preset's welcome and paywall in small phones; a row per part
 *   (welcome, permissions, biometric sign-in, paywall, rating, offline, update); then a choice of screen and a live phone
 *   in the identity's platform that works: the welcome pages turn, the permission card leads to the system's dialog,
 *   the sign-in checks the face or the finger (or the passcode), the plans choose, the rating answers, offline retries,
 *   the update prompt waits or blocks.
 *
 * Every sample is drawn with the app kit the examples use (scenes/app-kit.js), in a shadow root in the identity's
 * variables. An identity made before an element has nothing of it in its files (resolve.js, Mobile apps): the panel
 * shows what its template gives, says so, and the first choice made here writes the element into the choices. Every
 * word comes from the dictionaries.
 */
(function () {
  'use strict';

  var H = (window.Hawiya = window.Hawiya || {});
  H.galleryParts = H.galleryParts || {};

  // The parts and their values, with the dictionaries' keys.
  var SHELL_ROWS = [
    {
      id: 'platform',
      key: 'gallery.shell.platform.label',
      items: [
        { id: 'ios', key: 'gallery.shell.platform.ios' },
        { id: 'android', key: 'gallery.shell.platform.android' },
        { id: 'unified', key: 'gallery.shell.platform.unified' }
      ]
    },
    {
      id: 'nav',
      key: 'gallery.shell.nav.label',
      items: [
        { id: 'tabbar', key: 'gallery.shell.nav.tabbar' },
        { id: 'tabbar-fab', key: 'gallery.shell.nav.tabbarFab' },
        { id: 'drawer', key: 'gallery.shell.nav.drawer' },
        { id: 'top-tabs', key: 'gallery.shell.nav.topTabs' }
      ]
    },
    {
      id: 'header',
      key: 'gallery.shell.header.label',
      items: [
        { id: 'large', key: 'gallery.shell.header.large' },
        { id: 'inline', key: 'gallery.shell.header.inline' },
        { id: 'centered', key: 'gallery.shell.header.centered' }
      ]
    },
    {
      id: 'sheet',
      key: 'gallery.shell.sheet.label',
      items: [
        { id: 'half', key: 'gallery.shell.sheet.half' },
        { id: 'full', key: 'gallery.shell.sheet.full' },
        { id: 'card', key: 'gallery.shell.sheet.card' }
      ]
    },
    {
      id: 'list',
      key: 'gallery.shell.list.label',
      items: [
        { id: 'inset', key: 'gallery.shell.list.inset' },
        { id: 'plain', key: 'gallery.shell.list.plain' },
        { id: 'cards', key: 'gallery.shell.list.cards' }
      ]
    },
    {
      id: 'swipe',
      key: 'gallery.shell.swipe.label',
      items: [
        { id: 'on', key: 'gallery.shell.swipe.on' },
        { id: 'off', key: 'gallery.shell.swipe.off' }
      ]
    },
    {
      id: 'refresh',
      key: 'gallery.shell.refresh.label',
      items: [
        { id: 'on', key: 'gallery.shell.refresh.on' },
        { id: 'off', key: 'gallery.shell.refresh.off' }
      ]
    },
    {
      id: 'haptics',
      key: 'gallery.shell.haptics.label',
      items: [
        { id: 'none', key: 'gallery.shell.haptics.none' },
        { id: 'light', key: 'gallery.shell.haptics.light' },
        { id: 'rich', key: 'gallery.shell.haptics.rich' }
      ]
    },
    {
      id: 'touch',
      key: 'gallery.shell.touch.label',
      items: [
        { id: '44', key: 'gallery.shell.touch.apple' },
        { id: '48', key: 'gallery.shell.touch.material' }
      ]
    }
  ];
  var ICON_ROWS = [
    {
      id: 'icon',
      key: 'gallery.appIcon.icon.label',
      items: [
        { id: 'gradient', key: 'gallery.appIcon.icon.gradient' },
        { id: 'flat', key: 'gallery.appIcon.icon.flat' },
        { id: 'glyph-on-color', key: 'gallery.appIcon.icon.glyphOnColor' },
        { id: 'letter', key: 'gallery.appIcon.icon.letter' },
        { id: 'outline', key: 'gallery.appIcon.icon.outline' }
      ]
    },
    {
      id: 'splash',
      key: 'gallery.appIcon.splash.label',
      items: [
        { id: 'logo', key: 'gallery.appIcon.splash.logo' },
        { id: 'brand-fill', key: 'gallery.appIcon.splash.brandFill' },
        { id: 'shapes', key: 'gallery.appIcon.splash.shapes' }
      ]
    },
    {
      id: 'notification',
      key: 'gallery.appIcon.notification.label',
      items: [
        { id: 'standard', key: 'gallery.appIcon.notification.standard' },
        { id: 'rich', key: 'gallery.appIcon.notification.rich' }
      ]
    },
    {
      id: 'glyph',
      key: 'gallery.appIcon.glyph.label',
      items: [
        { id: 'check', key: 'gallery.appIcon.glyph.check' },
        { id: 'home', key: 'gallery.appIcon.glyph.home' },
        { id: 'bell', key: 'gallery.appIcon.glyph.bell' },
        { id: 'clock', key: 'gallery.appIcon.glyph.clock' },
        { id: 'play', key: 'gallery.appIcon.glyph.play' },
        { id: 'user', key: 'gallery.appIcon.glyph.user' }
      ]
    }
  ];
  var FLOWS_ROWS = [
    {
      id: 'welcome',
      key: 'gallery.flows.welcome.label',
      items: [
        { id: 'swipe', key: 'gallery.flows.welcome.swipe' },
        { id: 'single', key: 'gallery.flows.welcome.single' },
        { id: 'video', key: 'gallery.flows.welcome.video' }
      ]
    },
    {
      id: 'permissions',
      key: 'gallery.flows.permissions.label',
      items: [
        { id: 'pre-prompt', key: 'gallery.flows.permissions.prePrompt' },
        { id: 'inline', key: 'gallery.flows.permissions.inline' }
      ]
    },
    {
      id: 'biometric',
      key: 'gallery.flows.biometric.label',
      items: [
        { id: 'face', key: 'gallery.flows.biometric.face' },
        { id: 'fingerprint', key: 'gallery.flows.biometric.fingerprint' },
        { id: 'both', key: 'gallery.flows.biometric.both' }
      ]
    },
    {
      id: 'paywall',
      key: 'gallery.flows.paywall.label',
      items: [
        { id: 'plans', key: 'gallery.flows.paywall.plans' },
        { id: 'compare', key: 'gallery.flows.paywall.compare' },
        { id: 'single', key: 'gallery.flows.paywall.single' }
      ]
    },
    {
      id: 'rating',
      key: 'gallery.flows.rating.label',
      items: [
        { id: 'stars', key: 'gallery.flows.rating.stars' },
        { id: 'thumbs', key: 'gallery.flows.rating.thumbs' }
      ]
    },
    {
      id: 'offline',
      key: 'gallery.flows.offline.label',
      items: [
        { id: 'banner', key: 'gallery.flows.offline.banner' },
        { id: 'screen', key: 'gallery.flows.offline.screen' }
      ]
    },
    {
      id: 'update',
      key: 'gallery.flows.update.label',
      items: [
        { id: 'soft', key: 'gallery.flows.update.soft' },
        { id: 'forced', key: 'gallery.flows.update.forced' }
      ]
    }
  ];
  var GROUP = { 'mobile-shell': 'shell', 'app-icon': 'appIcon', 'app-flows': 'flows' };
  // Each panel's notes: the older-identity note, the sample's title, the note under it.
  var NOTES = {
    'mobile-shell': {
      older: { key: 'gallery.shell.older' },
      sample: { key: 'gallery.shell.sample' },
      note: { key: 'gallery.shell.note' }
    },
    'app-icon': {
      older: { key: 'gallery.appIcon.older' },
      sample: { key: 'gallery.appIcon.sample' },
      note: { key: 'gallery.appIcon.note' }
    },
    'app-flows': {
      older: { key: 'gallery.flows.older' },
      sample: { key: 'gallery.flows.sample' },
      note: { key: 'gallery.flows.note' }
    }
  };
  var PREFIX = { 'mobile-shell': 'shell', 'app-icon': 'icon', 'app-flows': 'flows' };

  function t(key, values) {
    return H.i18n.t(key, values);
  }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function uiLang() {
    return H.i18n && H.i18n.lang ? H.i18n.lang() : 'ar';
  }
  function previewMode() {
    return H.preview && H.preview.mode ? H.preview.mode() : 'light';
  }

  // A template's own value for one part (tokens.shell or tokens.appIcon).
  function own(element, tpl, part) {
    var g = tpl && tpl.tokens && tpl.tokens[GROUP[element]];
    return g && g[part] ? g[part].$value : undefined;
  }
  // A template's parts (the default's when it has none).
  function partsOfTpl(element, tpl) {
    return H.resolve.partsOf(element, tpl || {}).parts;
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
    var name = H.resolve.adjustment(part);
    if (own(element, tpl, part) === value) delete ov[name];
    else ov[name] = value;
    if (Object.keys(ov).length) s.overrides = ov;
    else delete s.overrides;
  }

  /* ---------- the stage: a shadow root in the identity's variables, with the device kit's styles ---------- */

  var STAGE =
    ':host{display:block;inline-size:100%}' +
    '.st-stage{box-sizing:border-box;display:flex;flex-wrap:wrap;align-items:start;gap:14px;inline-size:100%;' +
    'padding:12px;border-radius:inherit;background:var(--color-surface);color:var(--color-on-surface);' +
    'font-family:var(--font-body);line-height:var(--line-height);font-size:16px;text-align:start}' +
    '.st-stage *,.st-stage *::before,.st-stage *::after{box-sizing:border-box}' +
    '.hw-icon{display:inline-flex;align-items:center;justify-content:center;flex:none;inline-size:1.25em;' +
    'block-size:1.25em}.hw-icon svg{inline-size:100%;block-size:100%}' +
    '[dir="rtl"] .hw-icon[data-mirror="true"] svg{transform:scaleX(-1)}' +
    '.hw-sr{position:absolute;inline-size:1px;block-size:1px;margin:-1px;padding:0;overflow:hidden;' +
    'clip-path:inset(50%);white-space:nowrap;border:0}' +
    '.st-stage :focus-visible{outline:3px solid var(--color-focus-ring);outline-offset:2px}' +
    '.st-cap{display:grid;justify-items:center;gap:6px;margin:0;font-size:.8rem;font-weight:700;' +
    'color:var(--color-muted-text)}' +
    '.st-mini{padding:4px;justify-content:center}' +
    '.st-mini .dv-phone-stage{padding:0;background:none;min-block-size:0}' +
    '.st-mini .dv-phone{zoom:.3}' +
    '.st-live .dv-phone-stage{padding:4px;background:none;min-block-size:0}' +
    '.st-live .dv-phone{zoom:.62}' +
    // The phone is drawn smaller: its keyboard ring is drawn thicker, so it still shows 3px.
    '.st-live .dv-phone :focus-visible,.st-live .dv-phone .md-search:focus-within{outline-width:5px;outline-offset:3px}' +
    '.st-icons{display:flex;flex-wrap:wrap;align-items:end;gap:18px}' +
    '.st-icon-cards{display:flex;justify-content:center;align-items:center;gap:14px;padding:10px 4px}' +
    '.st-phones .dv-phone-stage{padding:0;background:none;min-block-size:0}' +
    '.st-phones .dv-phone{zoom:.42}' +
    '.st-flow-cards{flex-wrap:nowrap;gap:6px}.st-flow-cards .dv-phone{zoom:.21}' +
    '@media (prefers-reduced-motion: reduce){.st-stage *{transition:none!important;animation:none!important}}';

  function stage(root, identity, cls) {
    root.textContent = '';
    var mode = previewMode();
    var L = uiLang();
    var style = document.createElement('style');
    var css = [STAGE, H.devices ? H.devices.css : '', H.appKit ? H.appKit.css : ''].join('\n');
    style.textContent = css;
    var box = document.createElement('div');
    // The kit's rules read the direction and the mode from a .scene ancestor (no scene container here: the frame
    // stays at every width).
    box.className = 'st-stage scene ' + (cls || '');
    box.setAttribute('data-mode', mode);
    box.setAttribute('dir', L === 'en' ? 'ltr' : 'rtl');
    box.setAttribute('lang', L);
    box.style.colorScheme = mode;
    H.generate.cssVariables(identity, mode).forEach(function (p) {
      box.style.setProperty(p[0], p[1]);
    });
    box.style.setProperty('--line-height', String(identity.tokens.font.lineHeight[L === 'en' ? 'en' : 'ar']));
    box.style.setProperty('--sc-view-n', '900');
    root.appendChild(style);
    root.appendChild(box);
    return box;
  }

  /* A small ctx for the app kit: the panel's language, the identity's icons and colors; state, set and later redraw
     the drawing they belong to (redraw), when there is one. */
  function kitCtx(identity, state, redraw) {
    var L = uiLang();
    var ext = identity.extensions;
    var iconsTpl = H.library.find('icons', identity.selections.icons && identity.selections.icons.template);
    var numerals = ext.numerals === 'arab' ? 'arab' : 'latn';
    var mode = previewMode();
    var draw = function (meaning, container) {
      var node =
        iconsTpl && H.icons
          ? H.icons.render(iconsTpl, meaning, { fill: ext.icons.fill, container: container, mirror: ext.rtl.mirror })
          : null;
      return node || el('span', 'hw-icon');
    };
    var ctx = {
      lang: L,
      mode: mode,
      el: el,
      brand: identity.name,
      live: !!redraw,
      state: state || {},
      view: 760,
      colors: identity.tokens.color[mode],
      ramps: identity.tokens.color.ramps,
      brandColors: identity.tokens.color.light,
      contrastLevel: (identity.project && identity.project.contrast) || 'AA',
      motion: ext.motionSpec || null,
      icon: function (m) {
        return draw(m, ext.icons.container);
      },
      glyph: function (m) {
        return draw(m, 'none');
      },
      num: function (n, opts) {
        try {
          return new Intl.NumberFormat(L === 'ar' ? 'ar-u-nu-' + numerals : 'en-u-nu-latn', opts).format(n);
        } catch (e) {
          return String(n);
        }
      },
      date: function (d, opts) {
        return H.locale ? H.locale.date(d, L, numerals, ext.calendar || 'gregory', opts) : '';
      },
      set: function (patch) {
        merge(patch);
        if (redraw) redraw();
      },
      keep: merge,
      later: function (ms, fn) {
        if (!redraw) return;
        setTimeout(function () {
          fn(ctx.state);
          redraw();
        }, ms);
      }
    };
    function merge(patch) {
      if (typeof patch === 'function') patch(ctx.state);
      else if (patch)
        Object.keys(patch).forEach(function (k) {
          ctx.state[k] = patch[k];
        });
    }
    ['phone', 'android'].forEach(function (name) {
      ctx[name] = function (o) {
        return H.devices[name](ctx, o);
      };
    });
    return ctx;
  }

  // The kit for an identity, with one element's parts replaced (a card's template) and the frame forced.
  function kitFor(ctx, identity, replace, frame) {
    var parts = H.preview.appOf(identity);
    Object.keys(replace || {}).forEach(function (k) {
      parts[k] = replace[k];
    });
    var app = H.appKit.make(ctx, parts);
    if (frame) {
      var frameOf = app.frame;
      app.frame = function (o) {
        return frame === 'android' ? ctx.android(o) : frameOf(o);
      };
    }
    return app;
  }

  /* ---------- the app shell ---------- */

  // The panel's sample app (the dictionaries' words): four tabs, a list with actions, a sheet, a message.
  function words() {
    return {
      app: t('gallery.shell.demo.app'),
      tabs: [
        t('gallery.shell.demo.tabHome'),
        t('gallery.shell.demo.tabOrders'),
        t('gallery.shell.demo.tabAlerts'),
        t('gallery.shell.demo.tabAccount')
      ],
      rows: [
        [t('gallery.shell.demo.rowCoffee'), t('gallery.shell.demo.rowCoffeeSub')],
        [t('gallery.shell.demo.rowRenew'), t('gallery.shell.demo.rowRenewSub')],
        [t('gallery.shell.demo.rowVisit'), t('gallery.shell.demo.rowVisitSub')]
      ],
      seg: [t('gallery.shell.demo.segToday'), t('gallery.shell.demo.segWeek')],
      chips: [t('gallery.shell.demo.chipAll'), t('gallery.shell.demo.chipActive'), t('gallery.shell.demo.chipDone')],
      search: t('gallery.shell.demo.search'),
      archive: t('gallery.shell.demo.archive'),
      remove: t('gallery.shell.demo.remove'),
      sheet: t('gallery.shell.demo.sheet'),
      sheetKey: t('gallery.shell.demo.sheetKey'),
      toastKey: t('gallery.shell.demo.toastKey'),
      toast: t('gallery.shell.demo.toast'),
      undo: t('gallery.shell.demo.undo'),
      refreshed: t('gallery.shell.demo.refreshed'),
      notify: t('gallery.shell.demo.notify'),
      notifySub: t('gallery.shell.demo.notifySub'),
      add: t('gallery.shell.demo.add'),
      confirm: [
        t('gallery.shell.demo.confirmTitle'),
        t('gallery.shell.demo.confirmBody'),
        t('gallery.shell.demo.confirmYes'),
        t('gallery.shell.demo.confirmNo')
      ],
      empty: t('gallery.shell.demo.empty')
    };
  }
  var TAB_ICONS = ['home', 'check', 'bell', 'user'];

  // One screen of the sample app. mini: a still drawing for a card (fewer pieces, no keys that do anything).
  function shellScreen(app, ctx, mini) {
    var W = words();
    var S = ctx.state;
    if (!S.rows) S.rows = [0, 1, 2];
    var tab = S.tab || 0;
    var screen = app.screen({ grouped: true });
    var nodes = [];
    var listRows = function () {
      return S.rows.map(function (r) {
        return {
          title: W.rows[r][0],
          sub: W.rows[r][1],
          icon: TAB_ICONS[r % 4],
          k: 'row-' + r,
          run: mini ? null : function () {},
          actions: [
            { label: W.archive, icon: 'check', tone: 'primary', run: drop(r, false) },
            { label: W.remove, icon: 'close', tone: 'danger', run: drop(r, true) }
          ]
        };
      });
    };
    function drop(r, ask) {
      return function () {
        if (ask) ctx.set({ ask: r, appSwipe: null });
        else gone(r);
      };
    }
    function gone(r) {
      ctx.set(function (s) {
        s.rows = s.rows.filter(function (x) {
          return x !== r;
        });
        s.ask = null;
        s.appSwipe = null;
        s.toast = W.toast;
        s.undoRow = r;
      });
      ctx.later(4200, function (s) {
        s.toast = null;
        s.undoRow = null;
      });
    }
    if (tab === 0) {
      if (!mini)
        nodes.push(
          app.search(
            S.q || '',
            function (v) {
              ctx.keep({ q: v });
            },
            { label: W.search, placeholder: W.search, k: 'search' }
          )
        );
      nodes.push(
        app.segmented(
          W.seg,
          S.seg || 0,
          function (i) {
            ctx.set({ seg: i });
          },
          { label: W.app, k: 'seg' }
        )
      );
      if (!mini)
        nodes.push(
          app.chips(
            W.chips,
            S.chip || 0,
            function (i) {
              ctx.set({ chip: i });
            },
            { label: W.app, k: 'chip' }
          )
        );
      nodes.push(
        S.rows.length ? app.list(listRows(), { k: 'list', caption: W.tabs[1] }) : el('p', 'ios-foot', W.empty)
      );
      if (!mini) {
        var sw = app.switch(!!S.on, {
          k: 'notify',
          labelledby: 'st-notify-label',
          onChange: function (v) {
            ctx.set({ on: v });
          }
        });
        nodes.push(
          app.list([{ title: W.notify, sub: W.notifySub, icon: 'bell', trailing: sw, k: 'notify-row' }], {
            k: 'prefs'
          })
        );
        // The row's title names the switch.
        var title = nodes[nodes.length - 1].querySelector('.ios-cell-main > span, .md-item-title');
        if (title) title.id = 'st-notify-label';
        var keys = el('div', 'st-keys');
        keys.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;padding-inline:16px;margin-block-end:16px';
        keys.appendChild(
          app.button(W.sheetKey, {
            kind: 'tonal',
            k: 'open-sheet',
            run: function () {
              ctx.set({ sheet: true });
            }
          })
        );
        keys.appendChild(
          app.button(W.toastKey, {
            kind: 'text',
            k: 'show-toast',
            run: function () {
              app.haptic('success', 'show-toast');
              ctx.set({ toast: W.refreshed, undoRow: null });
              ctx.later(3200, function (s) {
                s.toast = null;
              });
            }
          })
        );
        nodes.push(keys);
      }
    } else {
      nodes.push(
        app.list(
          [0, 1, 2].map(function (r) {
            return { title: W.rows[r][0], sub: W.rows[r][1], icon: TAB_ICONS[(r + tab) % 4], k: 'tab-row-' + r };
          }),
          { k: 'tab-list' }
        )
      );
    }
    screen.appendChild(
      app.body(nodes, {
        title: W.tabs[tab],
        k: 'body-' + tab,
        onRefresh: mini
          ? null
          : function (s) {
              s.rows = [0, 1, 2];
              s.toast = W.refreshed;
            }
      })
    );
    screen.appendChild(
      app.header(W.tabs[tab], {
        actions: [
          {
            label: W.add,
            icon: 'plus',
            k: 'add',
            run: function () {
              ctx.set({ sheet: true });
            }
          }
        ]
      })
    );
    screen.appendChild(
      app.nav(
        W.tabs.map(function (label, i) {
          return { label: label, icon: TAB_ICONS[i], badge: i === 2 ? 3 : 0, k: 'tab-' + i };
        }),
        tab,
        function (i) {
          ctx.set({ tab: i, appDrawer: false, appSwipe: null });
        },
        {
          label: W.app,
          title: W.app,
          fab: {
            label: W.add,
            icon: 'plus',
            k: 'fab',
            run: function () {
              ctx.set({ sheet: true });
            }
          }
        }
      )
    );
    if (!mini && S.sheet)
      screen.appendChild(
        app.sheet(
          [
            app.list(
              [0, 1, 2].map(function (r) {
                return { title: W.rows[r][0], sub: W.rows[r][1], icon: TAB_ICONS[r], k: 'sheet-row-' + r };
              }),
              { k: 'sheet-list' }
            )
          ],
          {
            title: W.sheet,
            k: 'sheet',
            onClose: function () {
              ctx.set({ sheet: false });
            }
          }
        )
      );
    if (!mini && S.ask != null)
      screen.appendChild(
        app.alert(
          W.confirm[0],
          W.confirm[1],
          [
            {
              label: W.confirm[3],
              tone: 'cancel',
              k: 'ask-no',
              run: function () {
                ctx.set({ ask: null });
              }
            },
            {
              label: W.confirm[2],
              tone: 'danger',
              k: 'ask-yes',
              run: function () {
                app.haptic('warning', 'ask-yes');
                gone(S.ask);
              }
            }
          ],
          { k: 'ask' }
        )
      );
    if (!mini && S.toast) {
      var undo = S.undoRow;
      screen.appendChild(
        app.toast(S.toast, {
          title: W.app,
          action:
            undo != null
              ? {
                  label: W.undo,
                  k: 'undo',
                  run: function () {
                    ctx.set(function (s) {
                      s.rows = s.rows.concat([undo]).sort();
                      s.toast = null;
                      s.undoRow = null;
                    });
                  }
                }
              : null
        })
      );
    }
    return screen;
  }

  function drawShellCard(host, identity) {
    var tpl = H.library.find('mobile-shell', host.getAttribute('data-app-template'));
    var root = host.shadowRoot || host.attachShadow({ mode: 'open' });
    var box = stage(root, identity, 'st-mini');
    box.setAttribute('inert', '');
    if (!tpl || !H.appKit) return;
    var ctx = kitCtx(identity, {}, null);
    var app = kitFor(ctx, identity, { shell: partsOfTpl('mobile-shell', tpl) });
    box.appendChild(app.frame({ screen: shellScreen(app, ctx, true), label: tpl.id }));
  }

  // The live phones: what the visitor did in them stays while the page is open (the two phones of the unified look
  // share it). Each phone has its own shadow root, so its ids stay its own.
  var demo = { state: {} };
  function drawShellLive(host, identity) {
    var root = host.shadowRoot || host.attachShadow({ mode: 'open' });
    function redraw() {
      if (!host.isConnected) return;
      // Keep the focus (by data-k) and the scroll of each list across the redraw, as the preview does.
      var keepK = null;
      var at = -1;
      var scroll = [];
      Array.prototype.forEach.call(root.querySelectorAll('.st-phone'), function (ph, i) {
        var r = ph.shadowRoot;
        var a = r && r.activeElement;
        if (a && a.getAttribute('data-k')) {
          keepK = a.getAttribute('data-k');
          at = i;
        }
        var m = {};
        if (r)
          Array.prototype.forEach.call(r.querySelectorAll('[data-scroll]'), function (n) {
            m[n.getAttribute('data-scroll')] = n.scrollTop;
          });
        scroll.push(m);
      });
      paint();
      Array.prototype.forEach.call(root.querySelectorAll('.st-phone'), function (ph, i) {
        var r = ph.shadowRoot;
        Array.prototype.forEach.call(r.querySelectorAll('[data-scroll]'), function (n) {
          var v = scroll[i] && scroll[i][n.getAttribute('data-scroll')];
          if (v) n.scrollTop = v;
        });
        if (i === at && keepK) {
          var n = r.querySelector('[data-k="' + keepK + '"]');
          if (n) n.focus({ preventScroll: true });
        }
      });
    }
    function paint() {
      var id = H.state.identity();
      var shell = H.preview.appOf(id).shell;
      var frames = shell.platform === 'unified' ? ['phone', 'android'] : [shell.platform];
      // The phones stay (their roots too, so the focus and the kit's keys find their way back); only their drawing is
      // new, and a phone is added or taken away when the platform changes how many there are.
      var row = root.querySelector('.st-phones-row');
      if (!row) {
        var style = document.createElement('style');
        var css =
          ':host{display:block}.st-phones-row{display:flex;flex-wrap:wrap;gap:12px;justify-content:center}' +
          '.st-phone{flex:none}';
        style.textContent = css;
        root.appendChild(style);
        row = el('div', 'st-phones-row');
        root.appendChild(row);
      }
      while (row.children.length > frames.length) row.removeChild(row.lastChild);
      frames.forEach(function (f, i) {
        var ph = row.children[i];
        if (!ph) {
          ph = el('div', 'st-phone');
          ph.attachShadow({ mode: 'open' });
          row.appendChild(ph);
        }
        ph.setAttribute('data-frame', f);
        var box = stage(ph.shadowRoot, id, 'st-live');
        var ctx = kitCtx(id, demo.state, redraw);
        var app = kitFor(ctx, id, null, frames.length > 1 ? f : null);
        var cap = el('figure', 'st-cap');
        cap.appendChild(app.frame({ screen: shellScreen(app, ctx, false), label: t('gallery.shell.demo.app') }));
        if (frames.length > 1)
          cap.appendChild(
            el('figcaption', null, f === 'android' ? t('gallery.shell.onAndroid') : t('gallery.shell.onIphone'))
          );
        box.appendChild(cap);
      });
    }
    paint();
  }

  /* ---------- the app icon ---------- */

  function drawIconCard(host, identity) {
    var tpl = H.library.find('app-icon', host.getAttribute('data-app-template'));
    var root = host.shadowRoot || host.attachShadow({ mode: 'open' });
    var box = stage(root, identity, 'st-icon-cards');
    box.setAttribute('inert', '');
    if (!tpl || !H.appKit) return;
    var ctx = kitCtx(identity, {}, null);
    var icon = partsOfTpl('app-icon', tpl);
    ['ios', 'android'].forEach(function (p) {
      var shell = JSON.parse(JSON.stringify(H.preview.appOf(identity).shell));
      shell.platform = p;
      var app = kitFor(ctx, identity, { shell: shell, icon: icon });
      box.appendChild(app.appIcon({ size: 64 }));
    });
  }

  function drawIconSample(host, identity) {
    var root = host.shadowRoot || host.attachShadow({ mode: 'open' });
    var box = stage(root, identity, 'st-phones');
    if (!H.appKit) return;
    var ctx = kitCtx(identity, {}, null);
    var parts = H.preview.appOf(identity);
    var app = kitFor(ctx, identity, null);
    // The sizes: iOS's squircle at 1024 (shown at 120), 180, 120, 87 and 58 pixels; Android's adaptive icon.
    var sizes = el('div', 'st-icons');
    sizes.setAttribute('data-app-sizes', '');
    var ios = JSON.parse(JSON.stringify(parts.shell));
    ios.platform = 'ios';
    var droid = JSON.parse(JSON.stringify(parts.shell));
    droid.platform = 'android';
    var iosApp = kitFor(ctx, identity, { shell: ios });
    var droidApp = kitFor(ctx, identity, { shell: droid });
    [
      [iosApp, 120, { key: 'gallery.appIcon.size.store' }],
      [iosApp, 60, { key: 'gallery.appIcon.size.home' }],
      [iosApp, 40, { key: 'gallery.appIcon.size.spotlight' }],
      [iosApp, 29, { key: 'gallery.appIcon.size.settings' }],
      [droidApp, 108, { key: 'gallery.appIcon.size.adaptive' }],
      [droidApp, 48, { key: 'gallery.appIcon.size.launcher' }]
    ].forEach(function (d) {
      var f = el('figure', 'st-cap');
      f.appendChild(d[0].appIcon({ size: d[1] }));
      f.appendChild(el('figcaption', null, t(d[2].key)));
      sizes.appendChild(f);
    });
    box.appendChild(sizes);
    function phone(screenNode, name, attr) {
      var key = name.key;
      var screen = app.screen({});
      screen.appendChild(screenNode);
      var f = el('figure', 'st-cap');
      f.setAttribute(attr, '');
      f.appendChild(app.frame({ screen: screen, label: t(key), bar: 'light' }));
      f.appendChild(el('figcaption', null, t(key)));
      box.appendChild(f);
    }
    phone(
      app.home({
        widget: {
          title: t('gallery.appIcon.demo.widgetTitle'),
          value: ctx.num(12),
          sub: t('gallery.appIcon.demo.widgetSub'),
          share: 0.6
        },
        badge: 3
      }),
      { key: 'gallery.appIcon.home' },
      'data-app-home'
    );
    var splash = app.splash({});
    phone(splash, { key: 'gallery.appIcon.splash.label' }, 'data-app-splash');
    phone(
      app.lock({
        date: ctx.date ? ctx.date(new Date(2026, 11, 6), { weekday: 'long', day: 'numeric', month: 'long' }) : '',
        notification: {
          title: t('gallery.appIcon.demo.noteTitle'),
          body: t('gallery.appIcon.demo.noteBody'),
          actions: [{ label: t('gallery.appIcon.demo.noteOpen') }, { label: t('gallery.appIcon.demo.noteLater') }]
        }
      }),
      { key: 'gallery.appIcon.lock' },
      'data-app-lock'
    );
  }

  /* ---------- the core app screens (part B) ---------- */

  // The sample app's words for the core screens (the dictionaries'), and its plans' prices in the identity's money.
  function flowWords(identity) {
    var L = uiLang();
    var lp = H.galleryParts.locale && H.galleryParts.locale.current ? H.galleryParts.locale.current(identity) : null;
    if (!lp && H.locale) lp = H.locale.of(identity.extensions);
    var money = function (n) {
      return H.locale && lp
        ? H.locale.moneyNode(document, n, L, lp.numerals, lp.currency)
        : el('span', null, String(n));
    };
    return {
      app: t('gallery.flows.demo.app'),
      pages: [
        {
          title: t('gallery.flows.demo.pageOneTitle'),
          body: t('gallery.flows.demo.pageOneBody'),
          art: 'coffee'
        },
        { title: t('gallery.flows.demo.pageTwoTitle'), body: t('gallery.flows.demo.pageTwoBody'), art: 'gift' },
        { title: t('gallery.flows.demo.pageThreeTitle'), body: t('gallery.flows.demo.pageThreeBody'), art: 'timer' }
      ],
      plans: function () {
        return [
          { id: 'month', name: t('gallery.flows.demo.planMonth'), price: money(29), period: 'month' },
          {
            id: 'year',
            name: t('gallery.flows.demo.planYear'),
            price: money(279),
            period: 'year',
            note: t('gallery.flows.demo.planYearNote'),
            badge: t('gallery.flows.demo.best')
          }
        ];
      },
      features: [
        { label: t('gallery.flows.demo.featOrder'), free: true, paid: true },
        { label: t('gallery.flows.demo.featHalf'), free: false, paid: true },
        { label: t('gallery.flows.demo.featDelivery'), free: false, paid: true },
        { label: t('gallery.flows.demo.featStamps'), free: false, paid: true }
      ]
    };
  }

  /* One core screen of the sample app, drawn with the kit: what = a part of the app flows (FLOWS_ROWS). S is the drawing's state (the
     live phone's, or a card's empty one); still: a card's small drawing (nothing opens over it). */
  function flowScreen(app, ctx, identity, what, still) {
    var W = flowWords(identity);
    var S = ctx.state;
    var screen = app.screen({});
    var toast = null;
    function done(text) {
      return function () {
        ctx.set({ flowToast: text });
        ctx.later(2600, function (s) {
          s.flowToast = null;
        });
      };
    }
    if (what === 'welcome') {
      screen.appendChild(
        app.welcome({
          pages: W.pages,
          page: S.flowPage || 0,
          playing: !!S.flowPlaying,
          poster: { title: t('gallery.flows.demo.videoTitle'), length: ctx.num(0) + ':' + ctx.num(30) },
          k: 'fw',
          onPage: function (i) {
            ctx.set({ flowPage: i });
          },
          onPlay: function (on) {
            ctx.set({ flowPlaying: on });
          },
          onSkip: done(t('gallery.flows.demo.signedIn')),
          onDone: done(t('gallery.flows.demo.signedIn'))
        })
      );
    } else if (what === 'permissions') {
      var answer = function (a) {
        ctx.set({
          flowAsk: false,
          flowToast: a === 'deny' ? t('gallery.flows.demo.denied') : t('gallery.flows.demo.allowed')
        });
        ctx.later(2600, function (s) {
          s.flowToast = null;
        });
      };
      if (app.flows.permissions === 'pre-prompt')
        screen.appendChild(
          app.prePrompt({
            glyph: 'pin',
            title: t('gallery.flows.demo.preTitle'),
            body: t('gallery.flows.demo.preBody'),
            points: [
              t('gallery.flows.demo.prePointBranch'),
              t('gallery.flows.demo.prePointTime'),
              t('gallery.flows.demo.prePointSettings')
            ],
            allow: t('gallery.flows.demo.preAllow'),
            k: 'fp',
            onAllow: function () {
              ctx.set({ flowAsk: true });
            },
            onLater: function () {
              answer('deny');
            }
          })
        );
      else {
        // Asked in context: the branch card asks when its key is pressed.
        var body = app.body(
          [
            app.list(
              [
                {
                  title: t('gallery.flows.demo.inlineTitle'),
                  sub: t('gallery.flows.demo.inlineBody'),
                  icon: 'home',
                  k: 'fp-branch'
                }
              ],
              { k: 'fp-list' }
            ),
            app.button(t('gallery.flows.demo.inlineKey'), {
              kind: 'tonal',
              wide: true,
              k: 'fp-inline',
              run: function () {
                ctx.set({ flowAsk: true });
              }
            })
          ],
          { title: W.app, k: 'fp-body' }
        );
        screen.appendChild(body);
        screen.appendChild(app.header(W.app, {}));
      }
      if (!still && S.flowAsk)
        screen.appendChild(
          app.systemAsk('location', {
            app: W.app,
            reason: t('gallery.flows.demo.reason'),
            k: 'fp-sys',
            onAnswer: answer
          })
        );
    } else if (what === 'biometric') {
      if (S.flowPass != null)
        screen.appendChild(
          app.passcode({
            value: S.flowPass,
            k: 'fb-pass',
            onDigit: function (d) {
              var v = S.flowPass + d;
              if (v.length >= 6) {
                ctx.set({ flowPass: null });
                done(t('gallery.flows.demo.signedIn'))();
              } else ctx.set({ flowPass: v });
            },
            onErase: function () {
              ctx.set({ flowPass: S.flowPass.slice(0, -1) });
            },
            onCancel: function () {
              ctx.set({ flowPass: null });
            }
          })
        );
      else
        screen.appendChild(
          app.bioSignIn({
            name: W.app,
            greeting: t('gallery.flows.demo.hello'),
            k: 'fb',
            onStart: function (m) {
              ctx.set({ flowBio: { method: m, phase: 'scan' } });
              ctx.later(900, function (s) {
                if (s.flowBio) s.flowBio.phase = 'ok';
              });
              ctx.later(1700, function (s) {
                if (!s.flowBio) return;
                s.flowBio = null;
                s.flowToast = t('gallery.flows.demo.signedIn');
              });
            },
            onFallback: function () {
              ctx.set({ flowPass: '', flowBio: null });
            }
          })
        );
      if (!still && S.flowBio)
        screen.appendChild(
          app.biometric({
            method: S.flowBio.method,
            phase: S.flowBio.phase,
            name: W.app,
            k: 'fb-sys',
            onCancel: function () {
              ctx.set({ flowBio: null });
            },
            onFallback: function () {
              ctx.set({ flowBio: null, flowPass: '' });
            }
          })
        );
    } else if (what === 'paywall') {
      screen.appendChild(
        app.paywall({
          title: t('gallery.flows.demo.payTitle'),
          sub: t('gallery.flows.demo.paySub'),
          name: t('gallery.flows.demo.payTitle'),
          plans: W.plans(),
          features: W.features,
          chosen: S.flowPlan || 'year',
          k: 'fy',
          onChoose: function (id) {
            ctx.set({ flowPlan: id });
          },
          onBuy: done(t('gallery.flows.demo.subscribed')),
          onRestore: done(t('gallery.flows.demo.restored')),
          onTerms: function () {},
          onClose: function () {}
        })
      );
    } else if (what === 'rating' || what === 'offline' || what === 'update') {
      // The app behind: a list of saved orders under its bar.
      var rows = [
        [t('gallery.shell.demo.rowCoffee'), t('gallery.shell.demo.rowCoffeeSub'), 'check'],
        [t('gallery.shell.demo.rowRenew'), t('gallery.shell.demo.rowRenewSub'), 'clock'],
        [t('gallery.shell.demo.rowVisit'), t('gallery.shell.demo.rowVisitSub'), 'home']
      ];
      var offlineScreen = what === 'offline' && app.flows.offline === 'screen' && !S.flowOnline;
      if (offlineScreen)
        screen.appendChild(
          app.offline({
            k: 'fo',
            busy: !!S.flowRetry,
            onRetry: function () {
              ctx.set({ flowRetry: true });
              ctx.later(1200, function (s) {
                s.flowRetry = false;
              });
            }
          })
        );
      else {
        screen.appendChild(
          app.body(
            [
              app.list(
                rows.map(function (r, i) {
                  return { title: r[0], sub: r[1], icon: r[2], k: 'fr-row-' + i };
                }),
                { k: 'fr-list', caption: t('gallery.flows.demo.saved') }
              )
            ],
            { title: W.app, k: 'fr-body' }
          )
        );
        screen.appendChild(app.header(W.app, {}));
      }
      if (what === 'offline' && !offlineScreen && !S.flowOnline)
        screen.appendChild(
          app.offline({
            k: 'fo',
            busy: !!S.flowRetry,
            onRetry: function () {
              ctx.set({ flowRetry: true });
              ctx.later(1200, function (s) {
                s.flowRetry = false;
              });
            }
          })
        );
      if (what === 'rating' && !still && S.flowRate !== 'closed')
        screen.appendChild(
          app.ratePrompt({
            stage: S.flowRate || 'ask',
            value: S.flowStars || 0,
            title: t('gallery.flows.demo.rateTitle'),
            text: t('gallery.flows.demo.rateText'),
            textValue: S.flowText || '',
            k: 'fr',
            onRate: function (v) {
              if (app.flows.rating === 'stars') ctx.set({ flowStars: v });
              else ctx.set({ flowStars: v, flowRate: v >= 4 ? 'store' : 'feedback' });
            },
            onStore: function () {
              ctx.set({ flowRate: 'closed', flowToast: t('gallery.flows.demo.storeOpened') });
            },
            onText: function (v) {
              ctx.keep({ flowText: v });
            },
            onSend: function () {
              ctx.set({ flowRate: 'thanks' });
            },
            onLater: function () {
              ctx.set({ flowRate: 'closed' });
            },
            onSubmit: function () {
              ctx.set({ flowRate: (S.flowStars || 0) >= 4 ? 'store' : 'feedback' });
            }
          })
        );
      if (what === 'update' && !still && S.flowUpdate !== 'closed')
        screen.appendChild(
          app.updatePrompt({
            version: '2.4',
            notes: [t('gallery.flows.demo.updNoteFast'), t('gallery.flows.demo.updNoteWidget')],
            k: 'fu',
            onUpdate: function () {
              ctx.set({
                flowUpdate: app.flows.update === 'forced' ? null : 'closed',
                flowToast: t('gallery.flows.demo.updated')
              });
              ctx.later(2600, function (s) {
                s.flowToast = null;
              });
            },
            onLater: function () {
              ctx.set({ flowUpdate: 'closed' });
            }
          })
        );
    }
    if (!still && S.flowToast) toast = app.toast(S.flowToast, { title: W.app });
    if (toast) screen.appendChild(toast);
    return screen;
  }

  function drawFlowsCard(host, identity) {
    var tpl = H.library.find('app-flows', host.getAttribute('data-app-template'));
    var root = host.shadowRoot || host.attachShadow({ mode: 'open' });
    var box = stage(root, identity, 'st-mini st-flow-cards');
    box.setAttribute('inert', '');
    if (!tpl || !H.appKit) return;
    var parts = partsOfTpl('app-flows', tpl);
    ['welcome', 'paywall'].forEach(function (what) {
      var ctx = kitCtx(identity, {}, null);
      var app = kitFor(ctx, identity, { flows: parts });
      box.appendChild(app.frame({ screen: flowScreen(app, ctx, identity, what, true), label: tpl.id }));
    });
  }

  // The live phone: the screen chosen above it, working; what the visitor did stays while the page is open.
  var flowDemo = { state: {}, show: 'welcome' };
  function drawFlowsLive(host, identity) {
    var root = host.shadowRoot || host.attachShadow({ mode: 'open' });
    function redraw() {
      if (!host.isConnected) return;
      var ph = root.querySelector('.st-phone');
      var r = ph && ph.shadowRoot;
      var a = r && r.activeElement;
      var keepK = a && a.getAttribute('data-k');
      paint();
      ph = root.querySelector('.st-phone');
      if (keepK && ph) {
        var n = ph.shadowRoot.querySelector('[data-k="' + keepK + '"]');
        if (n) n.focus({ preventScroll: true });
      }
    }
    function paint() {
      var id = H.state.identity();
      var row = root.querySelector('.st-phones-row');
      if (!row) {
        var style = document.createElement('style');
        var css = ':host{display:block}.st-phones-row{display:flex;justify-content:center}.st-phone{flex:none}';
        style.textContent = css;
        root.appendChild(style);
        row = el('div', 'st-phones-row');
        root.appendChild(row);
        var ph0 = el('div', 'st-phone');
        ph0.attachShadow({ mode: 'open' });
        row.appendChild(ph0);
      }
      var ph = row.firstChild;
      ph.setAttribute('data-flow', flowDemo.show);
      var box = stage(ph.shadowRoot, id, 'st-live');
      var ctx = kitCtx(id, flowDemo.state, redraw);
      var app = kitFor(ctx, id, null);
      box.appendChild(
        app.frame({ screen: flowScreen(app, ctx, id, flowDemo.show, false), label: t('gallery.flows.demo.app') })
      );
    }
    paint();
  }
  // A new screen chosen above the phone starts from its beginning.
  function showFlow(panel, what) {
    flowDemo.show = what;
    flowDemo.state = {};
    Array.prototype.forEach.call(panel.querySelectorAll('[data-flows-show]'), function (b) {
      H.choice.mark(b, b.getAttribute('data-flows-show') === what);
    });
    var host = panel.querySelector('[data-flows-sample]');
    if (host) drawFlowsLive(host, H.state.identity());
  }

  /* ---------- the parts ---------- */

  var shown = {};
  function drawShell(panel, identity) {
    Array.prototype.forEach.call(panel.querySelectorAll('[data-app-template]'), function (host) {
      drawShellCard(host, identity);
    });
    var shell = H.preview.appOf(identity).shell;
    var older = panel.querySelector('[data-app-older]');
    if (older) older.hidden = shell.present;
    mark(panel, SHELL_ROWS, shell);
    var host = panel.querySelector('[data-shell-sample]');
    if (host) drawShellLive(host, identity);
  }
  function drawIcon(panel, identity) {
    Array.prototype.forEach.call(panel.querySelectorAll('[data-app-template]'), function (host) {
      drawIconCard(host, identity);
    });
    var icon = H.preview.appOf(identity).icon;
    var older = panel.querySelector('[data-app-older]');
    if (older) older.hidden = icon.present;
    mark(panel, ICON_ROWS, icon);
    var host = panel.querySelector('[data-icon-sample]');
    if (host) drawIconSample(host, identity);
  }
  function drawFlows(panel, identity) {
    Array.prototype.forEach.call(panel.querySelectorAll('[data-app-template]'), function (host) {
      drawFlowsCard(host, identity);
    });
    var flows = H.preview.appOf(identity).flows;
    var older = panel.querySelector('[data-app-older]');
    if (older) older.hidden = flows.present;
    mark(panel, FLOWS_ROWS, flows);
    Array.prototype.forEach.call(panel.querySelectorAll('[data-flows-show]'), function (b) {
      H.choice.mark(b, b.getAttribute('data-flows-show') === flowDemo.show);
    });
    var host = panel.querySelector('[data-flows-sample]');
    if (host) drawFlowsLive(host, identity);
  }
  function mark(panel, defs, parts) {
    var prefix = defs === SHELL_ROWS ? 'shell' : defs === FLOWS_ROWS ? 'flows' : 'icon';
    defs.forEach(function (row) {
      Array.prototype.forEach.call(panel.querySelectorAll('[data-' + prefix + '-' + row.id + ']'), function (b) {
        H.choice.mark(b, b.getAttribute('data-' + prefix + '-' + row.id) === String(parts[row.id]));
      });
    });
  }
  var DRAW = { 'mobile-shell': drawShell, 'app-icon': drawIcon, 'app-flows': drawFlows };
  document.addEventListener('hawiya:preview', function () {
    if (!H.state) return;
    Object.keys(shown).forEach(function (e) {
      if (shown[e] && shown[e].isConnected) DRAW[e](shown[e], H.state.identity());
    });
  });

  function rows(ctx, element, defs) {
    var box = ctx.el('div', 'i-settings st-settings');
    defs.forEach(function (def) {
      var r = H.gallery.segment(ctx, {
        key: def.key,
        items: def.items,
        attr: 'data-' + PREFIX[element] + '-' + def.id,
        pick: function (v) {
          ctx.change(
            function (c) {
              setPart(c, element, def.id, v, H.state.identity());
            },
            [element]
          );
        }
      });
      r.setAttribute('data-app-part', def.id);
      box.appendChild(r);
    });
    return box;
  }

  function note(ctx, key, attr) {
    var n = ctx.el('p', 'note');
    n.setAttribute('data-i18n', key);
    n.textContent = ctx.t(key);
    if (attr) {
      n.setAttribute(attr, '');
      n.hidden = true;
    }
    return n;
  }

  function result(ctx, key, attr, live) {
    var box = ctx.el('div', 'c-result');
    var title = ctx.el('p', 'c-title');
    title.setAttribute('data-i18n', key);
    title.textContent = ctx.t(key);
    box.appendChild(title);
    var host = ctx.el(live ? 'div' : 'span', 'c-sample st-sample app-sample');
    host.setAttribute(attr, '');
    if (live) {
      // A phone that works: a group named by the title, in the page's Tab order.
      title.id = 'app-' + attr;
      host.setAttribute('role', 'group');
      host.setAttribute('aria-labelledby', title.id);
    } else host.setAttribute('aria-hidden', 'true');
    box.appendChild(host);
    return box;
  }

  // The core screens' sample: which screen the live phone shows (not a choice of the identity's).
  function showRow(ctx) {
    var r = H.gallery.segment(ctx, {
      key: 'gallery.flows.show',
      items: FLOWS_ROWS.map(function (row) {
        return { id: row.id, key: row.key };
      }),
      attr: 'data-flows-show',
      pick: function (v) {
        var panel = r.closest('.g-panel') || document;
        showFlow(panel, v);
      }
    });
    r.setAttribute('data-flows-chooser', '');
    return r;
  }

  function sample(tpl, ctx) {
    var host = ctx.el('span', 'g-sample c-sample app-card');
    host.setAttribute('data-app-template', tpl.id);
    host.setAttribute('aria-hidden', 'true');
    return host;
  }

  function part(element, defs, sampleAttr, live) {
    return {
      setPart: setPart,
      sample: sample,
      // A card sets the template, its adjustments cleared.
      pick: function (c, tpl) {
        c.selections[element] = { template: tpl.id };
      },
      after: function (ctx) {
        var box = ctx.el('div', 'c-custom');
        box.appendChild(note(ctx, NOTES[element].older.key, 'data-app-older'));
        box.appendChild(rows(ctx, element, defs));
        if (element === 'app-flows') box.appendChild(showRow(ctx));
        box.appendChild(result(ctx, NOTES[element].sample.key, sampleAttr, live));
        box.appendChild(note(ctx, NOTES[element].note.key));
        return box;
      },
      update: function (panel, ctx) {
        shown[element] = panel;
        DRAW[element](panel, ctx.identity);
      }
    };
  }

  H.galleryParts['mobile-shell'] = part('mobile-shell', SHELL_ROWS, 'data-shell-sample', true);
  H.galleryParts['app-icon'] = part('app-icon', ICON_ROWS, 'data-icon-sample', false);
  H.galleryParts['app-flows'] = part('app-flows', FLOWS_ROWS, 'data-flows-sample', true);
  // For the tests: the core screens' sample (the screen shown and its state).
  H.galleryParts['app-flows'].demo = flowDemo;
  // For the tests: the sample app's state, which the live phones share.
  H.galleryParts['mobile-shell'].demo = demo;
})();
