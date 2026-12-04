/*
 * Browser extensions (add-ons batch 8, part A): the extension look and the extension pages. Browser:
 * window.Hawiya.galleryParts['ext-shell'] and ['ext-pages']. Load scenes/devices.js (H.devices), scenes/ext-kit.js
 * (H.extKit), library.js, state.js, preview.js and the gallery (H.gallery.segment) first.
 *
 * Each card draws a small browser in its preset: for the look, a web page with the extension's key, its badge, its
 * popup open and what it shows in the page; for the pages, the new tab page with the browser's right-click menu and
 * the extension's item in it. A row per part, each an adjustment of the template, dropped when it equals the
 * template's own; then a live browser with a small extension, «Web notes», that works: its key and popup, the
 * extensions menu (pin, options, remove, asked first), the right-click item on the article, what it shows in the
 * page, the switch for the site, the settings (an options page or the side panel), the install with its
 * permissions, the welcome page, the new tab page, the address bar's keyword, an update with what is new, and the
 * goodbye page.
 *
 * Every sample is drawn with the extension kit the examples use (scenes/ext-kit.js), in a shadow root in the
 * identity's variables; on a narrow panel the popup and the menus span the window, as in the preview. An identity
 * made before the elements has nothing of them in its files (resolve.js, Browser extensions): the panel shows what
 * its templates give, says so, and the first choice made here writes the element into the choices. Every word comes
 * from the dictionaries.
 */
(function () {
  'use strict';

  var H = (window.Hawiya = window.Hawiya || {});
  H.galleryParts = H.galleryParts || {};

  // The parts and their values, with the dictionaries' keys (each written in full, so the dictionaries' check finds it).
  var SHELL_ROWS = [
    {
      id: 'popup',
      key: 'gallery.extShell.popup.label',
      items: [
        { id: 'standard', key: 'gallery.extShell.popup.standard' },
        { id: 'compact', key: 'gallery.extShell.popup.compact' },
        { id: 'wide', key: 'gallery.extShell.popup.wide' }
      ]
    },
    {
      id: 'layout',
      key: 'gallery.extShell.layout.label',
      items: [
        { id: 'tabs', key: 'gallery.extShell.layout.tabs' },
        { id: 'single', key: 'gallery.extShell.layout.single' },
        { id: 'list', key: 'gallery.extShell.layout.list' }
      ]
    },
    {
      id: 'icon',
      key: 'gallery.extShell.icon.label',
      items: [
        { id: 'glyph', key: 'gallery.extShell.icon.glyph' },
        { id: 'glyph-on-color', key: 'gallery.extShell.icon.glyphOnColor' },
        { id: 'letter', key: 'gallery.extShell.icon.letter' },
        { id: 'outline', key: 'gallery.extShell.icon.outline' }
      ]
    },
    {
      id: 'badge',
      key: 'gallery.extShell.badge.label',
      items: [
        { id: 'count', key: 'gallery.extShell.badge.count' },
        { id: 'dot', key: 'gallery.extShell.badge.dot' },
        { id: 'none', key: 'gallery.extShell.badge.none' }
      ]
    },
    {
      id: 'badgeColor',
      key: 'gallery.extShell.badgeColor.label',
      items: [
        { id: 'primary', key: 'gallery.extShell.badgeColor.primary' },
        { id: 'danger', key: 'gallery.extShell.badgeColor.danger' },
        { id: 'neutral', key: 'gallery.extShell.badgeColor.neutral' }
      ]
    },
    {
      id: 'settings',
      key: 'gallery.extShell.settings.label',
      items: [
        { id: 'options', key: 'gallery.extShell.settings.options' },
        { id: 'side-panel', key: 'gallery.extShell.settings.sidePanel' },
        { id: 'both', key: 'gallery.extShell.settings.both' }
      ]
    },
    {
      id: 'inpage',
      key: 'gallery.extShell.inpage.label',
      items: [
        { id: 'float', key: 'gallery.extShell.inpage.float' },
        { id: 'card', key: 'gallery.extShell.inpage.card' },
        { id: 'inline', key: 'gallery.extShell.inpage.inline' },
        { id: 'none', key: 'gallery.extShell.inpage.none' }
      ]
    },
    {
      id: 'browser',
      key: 'gallery.extShell.browser.label',
      items: [
        { id: 'chromium', key: 'gallery.extShell.browser.chromium' },
        { id: 'safari', key: 'gallery.extShell.browser.safari' }
      ]
    }
  ];
  var PAGES_ROWS = [
    {
      id: 'welcome',
      key: 'gallery.extPages.welcome.label',
      items: [
        { id: 'steps', key: 'gallery.extPages.welcome.steps' },
        { id: 'single', key: 'gallery.extPages.welcome.single' },
        { id: 'none', key: 'gallery.extPages.welcome.none' }
      ]
    },
    {
      id: 'permissions',
      key: 'gallery.extPages.permissions.label',
      items: [
        { id: 'explain', key: 'gallery.extPages.permissions.explain' },
        { id: 'dialog-only', key: 'gallery.extPages.permissions.dialogOnly' }
      ]
    },
    {
      id: 'contextMenu',
      key: 'gallery.extPages.contextMenu.label',
      items: [
        { id: 'single', key: 'gallery.extPages.contextMenu.single' },
        { id: 'submenu', key: 'gallery.extPages.contextMenu.submenu' }
      ]
    },
    {
      id: 'omnibox',
      key: 'gallery.extPages.omnibox.label',
      items: [
        { id: 'on', key: 'gallery.extPages.omnibox.on' },
        { id: 'off', key: 'gallery.extPages.omnibox.off' }
      ]
    },
    {
      id: 'newtab',
      key: 'gallery.extPages.newtab.label',
      items: [
        { id: 'none', key: 'gallery.extPages.newtab.none' },
        { id: 'minimal', key: 'gallery.extPages.newtab.minimal' },
        { id: 'dashboard', key: 'gallery.extPages.newtab.dashboard' }
      ]
    },
    {
      id: 'siteToggle',
      key: 'gallery.extPages.siteToggle.label',
      items: [
        { id: 'popup', key: 'gallery.extPages.siteToggle.popup' },
        { id: 'options', key: 'gallery.extPages.siteToggle.options' },
        { id: 'both', key: 'gallery.extPages.siteToggle.both' }
      ]
    },
    {
      id: 'whatsNew',
      key: 'gallery.extPages.whatsNew.label',
      items: [
        { id: 'page', key: 'gallery.extPages.whatsNew.page' },
        { id: 'badge-dot', key: 'gallery.extPages.whatsNew.badgeDot' },
        { id: 'none', key: 'gallery.extPages.whatsNew.none' }
      ]
    },
    {
      id: 'uninstall',
      key: 'gallery.extPages.uninstall.label',
      items: [
        { id: 'survey', key: 'gallery.extPages.uninstall.survey' },
        { id: 'simple', key: 'gallery.extPages.uninstall.simple' },
        { id: 'none', key: 'gallery.extPages.uninstall.none' }
      ]
    }
  ];

  function t(key, values) {
    return H.i18n.t(key, values);
  }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function key(cls, text, k) {
    var b = el('button', cls, text);
    b.type = 'button';
    if (k) b.setAttribute('data-k', k);
    return b;
  }
  function uiLang() {
    return H.i18n && H.i18n.lang ? H.i18n.lang() : 'ar';
  }
  function previewMode() {
    return H.preview && H.preview.mode ? H.preview.mode() : 'light';
  }

  /* ---------- the stage: a shadow root in the identity's variables, with the frames' and the kit's styles ---------- */

  var STAGE =
    ':host{display:block;inline-size:100%}' +
    // A container named like the preview's, so the popup and the menus span a narrow panel as they do there.
    '.xe-stage{position:relative;box-sizing:border-box;container:scene/inline-size;inline-size:100%;' +
    'color:var(--color-on-surface);background:var(--color-background);font-family:var(--font-body);' +
    'line-height:var(--line-height);font-size:16px;text-align:start;border-radius:inherit;overflow:hidden;' +
    '--sc-small:0.875rem;--sc-body:1rem;--sc-h3:1.125rem;--sc-h2:1.375rem}' +
    '.xe-stage *,.xe-stage *::before,.xe-stage *::after{box-sizing:border-box}' +
    '.hw-icon{display:inline-flex;align-items:center;justify-content:center;flex:none;inline-size:1.25em;' +
    'block-size:1.25em}.hw-icon svg{inline-size:100%;block-size:100%}' +
    '[dir="rtl"] .hw-icon[data-mirror="true"] svg{transform:scaleX(-1)}' +
    '[dir="rtl"] .dv-glyph[data-mirror="true"] svg{transform:scaleX(-1)}' +
    '.xe-stage :focus-visible{outline:3px solid var(--color-focus-ring);outline-offset:2px}' +
    // A card's small browser: drawn wide, then made small.
    '.xe-mini{container:scene/inline-size;inline-size:880px;block-size:560px;zoom:.22;pointer-events:none}' +
    '.xe-mini > .dv-window, .xe-live > .dv-window{block-size:100%;border-radius:0;animation:none}' +
    '.xe-live{block-size:480px}' +
    // The sample extension's article and its pieces.
    '.xe-page{display:grid;align-content:start;gap:12px;max-inline-size:40rem;margin-inline:auto;padding:20px 22px}' +
    '.xe-page h2{margin:0;font-family:var(--font-heading);font-size:1.3rem;line-height:1.3}' +
    '.xe-page p{margin:0}' +
    '.xe-site{display:flex;align-items:center;gap:8px;font-weight:700;font-family:var(--font-heading)}' +
    '.xe-site > span:first-child{display:grid;place-items:center;inline-size:1.7em;block-size:1.7em;' +
    'border-radius:var(--radius-md);color:var(--color-on-primary);background:var(--color-primary)}' +
    '.xe-try{display:flex;flex-wrap:wrap;align-items:center;gap:6px;padding:10px 12px;' +
    'border:1px dashed var(--color-border);border-radius:var(--radius-md);font-size:.875rem}' +
    '.xe-try > span{color:var(--color-muted-text)}' +
    '.xe-note{display:grid;gap:8px}' +
    '.xe-notes{display:grid;gap:6px;margin:0;padding:0;list-style:none}' +
    '.xe-notes li{padding:6px 10px;border-radius:var(--radius-md);background:var(--color-surface)}' +
    '.xe-add{display:flex;gap:6px}' +
    '.xe-add input{flex:1;min-inline-size:0;block-size:34px;padding-inline:10px;color:inherit;font:inherit;' +
    'border:1px solid var(--color-control-border);border-radius:var(--radius-md);background:var(--color-background)}' +
    '@media (prefers-reduced-motion: reduce){.xe-stage *{transition:none!important;animation:none!important}}';

  function stage(root, identity, cls) {
    root.textContent = '';
    var mode = previewMode();
    var L = uiLang();
    var style = document.createElement('style');
    var css = [STAGE, H.devices ? H.devices.css : '', H.extKit ? H.extKit.css : ''].join('\n');
    style.textContent = css;
    var box = document.createElement('div');
    // The frames' rules read the direction and the mode from a .scene ancestor.
    box.className = 'xe-stage scene ' + (cls || '');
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

  /* A small ctx for the kit: the panel's language, the identity's icons and digits; state, set and keep redraw the
     drawing they belong to (redraw), when there is one. */
  function kitCtx(identity, state, redraw) {
    var L = uiLang();
    var ext = identity.extensions;
    var iconsTpl = H.library.find('icons', identity.selections.icons && identity.selections.icons.template);
    var numerals = ext.numerals === 'arab' ? 'arab' : 'latn';
    var ctx = {
      lang: L,
      mode: previewMode(),
      el: el,
      live: !!redraw,
      state: state || {},
      glyph: function (m) {
        return iconsTpl && H.icons
          ? H.icons.render(iconsTpl, m, { fill: ext.icons.fill, container: 'none', mirror: ext.rtl.mirror })
          : null;
      },
      num: function (n, opts) {
        try {
          return new Intl.NumberFormat(L === 'ar' ? 'ar-u-nu-' + numerals : 'en-u-nu-latn', opts).format(n);
        } catch (e) {
          return String(n);
        }
      },
      set: function (patch) {
        merge(patch);
        if (redraw) redraw();
      },
      keep: merge
    };
    function merge(patch) {
      if (typeof patch === 'function') patch(ctx.state);
      else if (patch)
        Object.keys(patch).forEach(function (k) {
          ctx.state[k] = patch[k];
        });
    }
    return ctx;
  }

  /* Draws into a root again and again (a live sample): the focus (by data-k) and the inner scrolls are kept. */
  function liveRoot(host, paint) {
    var root = host.shadowRoot || host.attachShadow({ mode: 'open' });
    function redraw() {
      if (!host.isConnected) return;
      var a = root.activeElement;
      var keepK = a && a.getAttribute ? a.getAttribute('data-k') : null;
      var scrolls = {};
      Array.prototype.forEach.call(root.querySelectorAll('[data-scroll]'), function (n) {
        scrolls[n.getAttribute('data-scroll')] = n.scrollTop;
      });
      paint(root, redraw);
      Object.keys(scrolls).forEach(function (k) {
        var n = root.querySelector('[data-scroll="' + k + '"]');
        if (n) n.scrollTop = scrolls[k];
      });
      if (keepK) {
        var n = root.querySelector('[data-k="' + keepK + '"]');
        if (n) n.focus({ preventScroll: true });
      }
    }
    paint(root, redraw);
  }

  /* ---------- the sample extension: «Web notes» ---------- */

  // The sample's words (each key written in full, so the dictionaries' check finds it).
  function words() {
    return {
      name: t('gallery.extShell.demo.name'),
      letter: t('gallery.extShell.demo.letter'),
      keyword: t('gallery.extShell.demo.keyword'),
      browser: t('gallery.extShell.demo.browser'),
      site: t('gallery.extShell.demo.site'),
      host: 'blog.example',
      title: t('gallery.extShell.demo.title'),
      body: t('gallery.extShell.demo.body'),
      quote: t('gallery.extShell.demo.quote'),
      saveIt: t('gallery.extShell.demo.saveIt'),
      notes: t('gallery.extShell.demo.notes'),
      add: t('gallery.extShell.demo.add'),
      sync: t('gallery.extShell.demo.sync'),
      field: t('gallery.extShell.demo.field'),
      addKey: t('gallery.extShell.demo.addKey'),
      syncOn: t('gallery.extShell.demo.syncOn'),
      syncSub: t('gallery.extShell.demo.syncSub'),
      first: t('gallery.extShell.demo.first'),
      second: t('gallery.extShell.demo.second'),
      count: function (n) {
        return t('gallery.extShell.demo.count', { n: n });
      },
      ctxSave: t('gallery.extShell.demo.ctxSave'),
      ctxCopy: t('gallery.extShell.demo.ctxCopy'),
      permRead: t('gallery.extShell.demo.permRead'),
      permReadWhy: t('gallery.extShell.demo.permReadWhy'),
      permStore: t('gallery.extShell.demo.permStore'),
      permStoreWhy: t('gallery.extShell.demo.permStoreWhy'),
      welcome: t('gallery.extShell.demo.welcome'),
      welcomeLead: t('gallery.extShell.demo.welcomeLead'),
      stepPin: t('gallery.extShell.demo.stepPin'),
      stepPinBody: t('gallery.extShell.demo.stepPinBody'),
      stepPinKey: t('gallery.extShell.demo.stepPinKey'),
      stepSites: t('gallery.extShell.demo.stepSites'),
      stepSitesBody: t('gallery.extShell.demo.stepSitesBody'),
      stepSitesKey: t('gallery.extShell.demo.stepSitesKey'),
      stepTry: t('gallery.extShell.demo.stepTry'),
      stepTryBody: t('gallery.extShell.demo.stepTryBody'),
      stepTryKey: t('gallery.extShell.demo.stepTryKey'),
      greeting: t('gallery.extShell.demo.greeting'),
      recent: t('gallery.extShell.demo.recent'),
      news: [t('gallery.extShell.demo.newsSearch'), t('gallery.extShell.demo.newsTags')],
      reasons: [t('gallery.extShell.demo.reasonNeed'), t('gallery.extShell.demo.reasonOther')],
      tryLabel: t('gallery.extShell.demo.tryLabel'),
      tryWelcome: t('gallery.extShell.demo.tryWelcome'),
      tryUpdate: t('gallery.extShell.demo.tryUpdate'),
      tryInstall: t('gallery.extShell.demo.tryInstall'),
      optionsLead: t('gallery.extShell.demo.optionsLead'),
      tabWelcome: t('gallery.extShell.demo.tabWelcome'),
      tabNew: t('gallery.extShell.demo.tabNew'),
      tabNews: t('gallery.extShell.demo.tabNews'),
      tabBye: t('gallery.extShell.demo.tabBye'),
      tabOptions: t('gallery.extShell.demo.tabOptions')
    };
  }
  function fresh() {
    return { page: 'article', notes: 2, installed: true, version: '1.0', sync: true, typed: '', ntOff: false };
  }

  // The sample in its browser, as the look and the pages say (o.mini: a still drawing for a card, o.show: what it
  // shows: 'popup' or 'newtab').
  function demo(ctx, ext, o) {
    o = o || {};
    var w = words();
    var S = ctx.state;
    if (!S.demo) S.demo = fresh();
    var D = S.demo;
    function change(fn) {
      ctx.set(function (s) {
        fn(s.demo);
      });
    }
    function go(page) {
      change(function (d) {
        d.page = page;
      });
      ext.focus('xe-page');
    }
    function saveNote() {
      change(function (d) {
        d.notes += 1;
      });
    }
    var installed = D.installed;
    ext.use({
      name: w.name,
      icon: 'check',
      letter: w.letter,
      version: D.version,
      installed: installed,
      badge: D.notes,
      badgeLabel: w.count(ctx.num(D.notes)),
      news: { version: '1.1', notes: w.news },
      onOptions:
        ext.shell.settings === 'side-panel'
          ? null
          : function () {
              go('options');
            },
      onRemove: function () {
        change(function (d) {
          d.installed = false;
          d.page = ext.pages.uninstall === 'none' ? 'article' : 'bye';
        });
      }
    });

    function notesList() {
      var ul = el('ul', 'xe-notes');
      for (var i = 0; i < D.notes; i++) ul.appendChild(el('li', null, i % 2 ? w.second : w.first));
      return ul;
    }
    function syncRow(where) {
      return ext.switchRow(
        'xe-' + where + '-sync',
        w.syncOn,
        D.sync,
        function () {
          change(function (d) {
            d.sync = !d.sync;
          });
        },
        w.syncSub
      );
    }

    function article() {
      var page = el('article', 'xe-page');
      var site = el('div', 'xe-site');
      site.appendChild(el('span', null, w.site.charAt(0)));
      site.appendChild(el('span', null, w.site));
      page.appendChild(site);
      page.appendChild(el('h2', null, w.title));
      var quote = el('p', null, w.quote);
      quote.tabIndex = o.mini ? -1 : 0;
      ext.contextMenu(quote, {
        k: 'xe-quote',
        host: w.host,
        items: [
          { id: 'save', label: w.ctxSave, run: saveNote },
          { id: 'copy', label: w.ctxCopy }
        ]
      });
      page.appendChild(
        ext.inPage(quote, {
          k: 'xe-in',
          host: w.host,
          title: w.saveIt,
          lines: [w.body],
          actions: [{ id: 'save', label: w.addKey, primary: true, run: saveNote }]
        })
      );
      page.appendChild(el('p', null, w.body));
      if (!o.mini) {
        var tryRow = el('div', 'xe-try');
        tryRow.appendChild(el('span', null, w.tryLabel));
        if (installed) {
          if (ext.pages.welcome !== 'none') {
            var wk = key('xt-btn xt-btn--quiet', w.tryWelcome, 'xe-try-welcome');
            wk.addEventListener('click', function () {
              go('welcome');
            });
            tryRow.appendChild(wk);
          }
          var uk = key('xt-btn xt-btn--quiet', w.tryUpdate, 'xe-try-update');
          uk.addEventListener('click', function () {
            change(function (d) {
              d.version = '1.1';
            });
            if (ext.updated() === 'page') go('news');
          });
          tryRow.appendChild(uk);
        } else {
          var ik = key('xt-btn', w.tryInstall, 'xe-try-install');
          ik.addEventListener('click', ext.askInstall);
          tryRow.appendChild(ik);
        }
        page.appendChild(tryRow);
      }
      return page;
    }

    function pageFor(p) {
      var node = null;
      if (p === 'welcome')
        node = ext.welcome({
          title: w.welcome,
          lead: w.welcomeLead,
          steps: [
            {
              id: 'pin',
              title: w.stepPin,
              body: w.stepPinBody,
              done: ext.isPinned(),
              action: { label: w.stepPinKey, run: ext.pin }
            },
            {
              id: 'sites',
              title: w.stepSites,
              body: w.stepSitesBody,
              action: { label: w.stepSitesKey, run: ext.openSettings }
            },
            {
              id: 'try',
              title: w.stepTry,
              body: w.stepTryBody,
              action: {
                label: w.stepTryKey,
                run: function () {
                  go('article');
                }
              }
            }
          ]
        });
      else if (p === 'options')
        node = ext.optionsPage(
          [
            { id: 'notes', title: w.notes, body: notesList() },
            { id: 'sync', title: w.sync, body: syncRow('opt') },
            ext.siteList({ hosts: [w.host] })
              ? { id: 'sites', title: ext.text.site.list, body: ext.siteList({ hosts: [w.host] }) }
              : null
          ],
          { lead: w.optionsLead }
        );
      else if (p === 'news')
        node = ext.whatsNew({
          onDone: function () {
            go('article');
          }
        });
      else if (p === 'bye')
        node = ext.uninstall({
          reasons: w.reasons,
          onReinstall: function () {
            go('article');
          }
        });
      else if (p === 'newtab') {
        if (installed && !D.ntOff)
          node = ext.newTab({
            greeting: w.greeting,
            widgets: [
              { id: 'recent', title: w.recent, body: notesList() },
              { id: 'sync', title: w.sync, body: syncRow('nt') }
            ],
            onRestore: function () {
              change(function (d) {
                d.ntOff = true;
              });
            }
          });
        if (!node) node = ext.browserNewTab({ sites: [{ label: w.site, run: go.bind(null, 'article') }] });
      }
      return node || article();
    }

    var page = o.show === 'newtab' ? 'newtab' : D.page;
    var view = el('div', 'xe-view');
    view.setAttribute('data-k', 'xe-page');
    view.tabIndex = -1;
    view.appendChild(pageFor(page));
    var titles = {
      article: w.title,
      welcome: w.tabWelcome,
      newtab: w.tabNew,
      news: w.tabNews,
      bye: w.tabBye,
      options: w.tabOptions
    };
    var urls = {
      article: w.host + '/colors',
      welcome: 'extension://notes/welcome',
      options: 'extension://notes/options',
      news: 'extension://notes/news',
      bye: 'notes.example/bye',
      newtab: ''
    };
    return ext.browser({
      label: w.browser,
      tabs: [{ id: 1, title: titles[page] || w.title, letter: (titles[page] || w.title).charAt(0) }],
      active: 1,
      onTab: function () {},
      onNew: function () {
        go('newtab');
      },
      url: urls[page] || '',
      onGo: function () {
        go('article');
      },
      secure: page !== 'newtab',
      canBack: page !== 'article',
      onBack: function () {
        go('article');
      },
      me: w.letter,
      page: view,
      k: 'xe-' + page,
      popup: function () {
        return ext.popup(
          [
            {
              id: 'notes',
              label: w.notes,
              icon: 'menu',
              summary: w.count(ctx.num(D.notes)),
              body: notesList
            },
            {
              id: 'add',
              label: w.add,
              icon: 'plus',
              body: function () {
                var form = el('form', 'xe-add');
                var field = el('input');
                field.type = 'text';
                field.placeholder = w.field;
                field.setAttribute('aria-label', w.field);
                field.setAttribute('data-k', 'xe-field');
                form.appendChild(field);
                var b = el('button', 'xt-btn', w.addKey);
                b.type = 'submit';
                b.setAttribute('data-k', 'xe-add');
                form.appendChild(b);
                form.addEventListener('submit', function (e) {
                  e.preventDefault();
                  saveNote();
                });
                return form;
              }
            },
            {
              id: 'sync',
              label: w.sync,
              icon: 'settings',
              body: function () {
                return syncRow('pop');
              }
            }
          ],
          { host: page === 'article' ? w.host : null, foot: el('span', null, w.count(ctx.num(D.notes))) }
        );
      },
      side: function () {
        var box = el('div', 'xe-note');
        box.appendChild(notesList());
        box.appendChild(syncRow('side'));
        var sites = ext.siteList({ hosts: [w.host] });
        if (sites) box.appendChild(sites);
        return box;
      },
      omnibox: {
        keyword: w.keyword,
        suggest: function (q) {
          var words2 = [w.first, w.second].filter(function (x) {
            return !q || x.indexOf(q) !== -1;
          });
          return words2.map(function (x) {
            return {
              label: x,
              run: function () {
                go('article');
              }
            };
          });
        }
      },
      install: {
        perms: [
          { label: w.permRead, why: w.permReadWhy },
          { label: w.permStore, why: w.permStoreWhy }
        ],
        k: 'xe-try-install',
        onAdd: function () {
          change(function (d) {
            d.installed = true;
            d.notes = 0;
            d.page = ext.pages.welcome === 'none' ? 'article' : 'welcome';
          });
        }
      }
    });
  }

  /* ---------- one element's panel: the look or the pages ---------- */

  function register(ELEMENT, cfg) {
    var A = cfg.attr; // data-xshell / data-xpages
    // A template's own value for one part.
    function own(tpl, part) {
      var g = tpl && tpl.tokens && tpl.tokens[cfg.group];
      return g && g[part] ? g[part].$value : undefined;
    }
    // The element in the choices: an identity made before it takes the template it is built with.
    function materialize(c, identity) {
      if (!c.selections[ELEMENT]) {
        var built = identity && identity.selections && identity.selections[ELEMENT];
        c.selections[ELEMENT] = built ? JSON.parse(JSON.stringify(built)) : { template: H.resolve.DEFAULTS[ELEMENT] };
      }
      return c.selections[ELEMENT];
    }
    // One part set on the choices: an adjustment of the template, dropped when it is the template's own value.
    function setPart(c, part, value, identity) {
      var s = materialize(c, identity);
      var tpl = H.library.find(ELEMENT, s.template);
      var ov = s.overrides || {};
      var name = H.resolve.adjustment(part);
      if (own(tpl, part) === value) delete ov[name];
      else ov[name] = value;
      if (Object.keys(ov).length) s.overrides = ov;
      else delete s.overrides;
    }

    function drawCard(host, identity) {
      var tpl = H.library.find(ELEMENT, host.getAttribute('data-xe-template'));
      var root = host.shadowRoot || host.attachShadow({ mode: 'open' });
      var box = stage(root, identity, '');
      box.setAttribute('inert', '');
      if (!tpl || !H.extKit || !H.devices) return;
      var mini = el('div', 'xe-mini');
      var parts = H.resolve.partsOf(ELEMENT, tpl).parts;
      var own2 = H.preview.extOf(identity);
      var given = cfg.group === 'extShell' ? { shell: parts, pages: own2.pages } : { shell: own2.shell, pages: parts };
      // A still state: the look shows its popup open; the pages show the new tab with the right-click menu open.
      var state =
        cfg.group === 'extShell'
          ? { xtPop: true, xtOpened: true, xtView: '' }
          : { xtCtx: { k: 'xe-quote', x: 380, y: 230, flip: false, sub: true } };
      var ctx = kitCtx(identity, state, null);
      var ext = H.extKit.make(ctx, given);
      if (cfg.group === 'extPages') {
        // The menu belongs to the article's quote: drawn over the new tab page all the same.
        var w = words();
        ext.contextMenu(el('p'), {
          k: 'xe-quote',
          host: w.host,
          items: [
            { id: 'save', label: w.ctxSave },
            { id: 'copy', label: w.ctxCopy }
          ]
        });
      }
      mini.appendChild(demo(ctx, ext, { mini: true, show: cfg.group === 'extPages' ? 'newtab' : '' }));
      box.appendChild(mini);
    }

    // The live browser: what the visitor did in it stays while the page is open.
    var live = { state: {} };
    function drawLive(host) {
      liveRoot(host, function (root, redraw) {
        var id = H.state.identity();
        var box = stage(root, id, 'xe-live-stage');
        if (!H.extKit || !H.devices) return;
        var ctx = kitCtx(id, live.state, redraw);
        var ext = H.extKit.make(ctx, H.preview.extOf(id));
        var wrap = el('div', 'xe-live');
        wrap.appendChild(demo(ctx, ext, {}));
        box.appendChild(wrap);
      });
    }

    var shown = null;
    function draw(panel, identity) {
      Array.prototype.forEach.call(panel.querySelectorAll('[data-xe-template]'), function (host) {
        drawCard(host, identity);
      });
      var mine = H.preview.extOf(identity)[cfg.which];
      var older = panel.querySelector('[data-xe-older]');
      if (older) older.hidden = mine.present;
      cfg.rows.forEach(function (r) {
        Array.prototype.forEach.call(panel.querySelectorAll('[' + A + '-' + r.id + ']'), function (b) {
          H.choice.mark(b, b.getAttribute(A + '-' + r.id) === String(mine[r.id]));
        });
      });
      var host = panel.querySelector('[' + A + '-sample]');
      if (host) drawLive(host);
    }
    document.addEventListener('hawiya:preview', function () {
      if (H.state && shown && shown.isConnected) draw(shown, H.state.identity());
    });

    function note(ctx, k, attr) {
      var n = ctx.el('p', 'note');
      n.setAttribute('data-i18n', k);
      n.textContent = ctx.t(k);
      if (attr) {
        n.setAttribute(attr, '');
        n.hidden = true;
      }
      return n;
    }

    H.galleryParts[ELEMENT] = {
      setPart: function (c, part, value, identity) {
        setPart(c, part, value, identity);
      },
      sample: function (tpl, ctx) {
        var host = ctx.el('span', 'g-sample c-sample xe-card');
        host.setAttribute('data-xe-template', tpl.id);
        host.setAttribute('aria-hidden', 'true');
        return host;
      },
      // A card sets the template, its adjustments cleared.
      pick: function (c, tpl) {
        c.selections[ELEMENT] = { template: tpl.id };
      },
      after: function (ctx) {
        var box = ctx.el('div', 'c-custom');
        box.appendChild(note(ctx, cfg.notes.older.key, 'data-xe-older'));
        var rows = ctx.el('div', 'i-settings xe-settings');
        cfg.rows.forEach(function (def) {
          var r = H.gallery.segment(ctx, {
            key: def.key,
            items: def.items,
            attr: A + '-' + def.id,
            pick: function (v) {
              ctx.change(
                function (c) {
                  setPart(c, def.id, v, H.state.identity());
                },
                [ELEMENT]
              );
            }
          });
          r.setAttribute('data-xe-part', def.id);
          rows.appendChild(r);
        });
        box.appendChild(rows);
        var result = ctx.el('div', 'c-result');
        var title = ctx.el('p', 'c-title');
        title.setAttribute('data-i18n', cfg.notes.sample.key);
        title.textContent = ctx.t(cfg.notes.sample.key);
        title.id = 'xe-sample-title-' + ELEMENT;
        result.appendChild(title);
        // A browser that works: a group named by the title, in the page's Tab order.
        var host = ctx.el('div', 'c-sample xe-sample');
        host.setAttribute(A + '-sample', '');
        host.setAttribute('role', 'group');
        host.setAttribute('aria-labelledby', title.id);
        result.appendChild(host);
        box.appendChild(result);
        box.appendChild(note(ctx, cfg.notes.note.key));
        return box;
      },
      update: function (panel, ctx) {
        shown = panel;
        draw(panel, ctx.identity);
      },
      // For the tests: the live browser's state.
      demo: live
    };
  }

  register('ext-shell', {
    group: 'extShell',
    which: 'shell',
    attr: 'data-xshell',
    rows: SHELL_ROWS,
    notes: {
      older: { key: 'gallery.extShell.older' },
      sample: { key: 'gallery.extShell.sample' },
      note: { key: 'gallery.extShell.note' }
    }
  });
  register('ext-pages', {
    group: 'extPages',
    which: 'pages',
    attr: 'data-xpages',
    rows: PAGES_ROWS,
    notes: {
      older: { key: 'gallery.extPages.older' },
      sample: { key: 'gallery.extPages.sample' },
      note: { key: 'gallery.extPages.note' }
    }
  });
})();
