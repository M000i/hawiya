/*
 * Desktop apps (add-ons batch 7, part B1): the desktop app shell. Browser: window.Hawiya.galleryParts
 * ['desktop-shell']. Load scenes/devices.js (H.devices), scenes/desktop-kit.js (H.deskKit), library.js, state.js,
 * preview.js and the gallery (H.gallery.segment) first.
 *
 * Each card draws a small notebook app on its preset's computer (a Mac, Windows 11 or the identity's neutral window);
 * a row per part (platform, window frame, side column, toolbar, status bar, tabs, density, a quick window from the
 * system bar, a count on the app icon, notifications), each an adjustment of the template, dropped when it equals the
 * template's own; then a live desktop with the chosen shell that works: the tabs (the arrow keys move between them),
 * the side column, the toolbar, the status bar, a right-click menu on each note (or Shift+F10), a second window and
 * the focus moving between windows, the settings (⌘, or Ctrl+,), «About», the update (offered, downloaded, restart),
 * the quick window, the badge and a notification.
 *
 * Every sample is drawn with the desktop app kit the examples use (scenes/desktop-kit.js), in a shadow root in the
 * identity's variables; on a narrow panel the frame goes, as in the preview. An identity made before the element has
 * nothing of it in its files (resolve.js, Desktop apps): the panel shows what its template gives, says so, and the
 * first choice made here writes the element into the choices. Every word comes from the dictionaries.
 */
(function () {
  'use strict';

  var H = (window.Hawiya = window.Hawiya || {});
  H.galleryParts = H.galleryParts || {};

  var ELEMENT = 'desktop-shell';
  // The parts and their values, with the dictionaries' keys (each written in full, so the dictionaries' check finds it).
  var ROWS = [
    {
      id: 'platform',
      key: 'gallery.deskShell.platform.label',
      items: [
        { id: 'macos', key: 'gallery.deskShell.platform.macos' },
        { id: 'windows', key: 'gallery.deskShell.platform.windows' },
        { id: 'neutral', key: 'gallery.deskShell.platform.neutral' }
      ]
    },
    {
      id: 'window',
      key: 'gallery.deskShell.window.label',
      items: [
        { id: 'unified', key: 'gallery.deskShell.window.unified' },
        { id: 'titled', key: 'gallery.deskShell.window.titled' },
        { id: 'frameless', key: 'gallery.deskShell.window.frameless' }
      ]
    },
    {
      id: 'sidebar',
      key: 'gallery.deskShell.sidebar.label',
      items: [
        { id: 'translucent', key: 'gallery.deskShell.sidebar.translucent' },
        { id: 'solid', key: 'gallery.deskShell.sidebar.solid' },
        { id: 'none', key: 'gallery.deskShell.sidebar.none' }
      ]
    },
    {
      id: 'toolbar',
      key: 'gallery.deskShell.toolbar.label',
      items: [
        { id: 'icons', key: 'gallery.deskShell.toolbar.icons' },
        { id: 'labels', key: 'gallery.deskShell.toolbar.labels' }
      ]
    },
    {
      id: 'statusbar',
      key: 'gallery.deskShell.statusbar.label',
      items: [
        { id: 'on', key: 'gallery.deskShell.statusbar.on' },
        { id: 'off', key: 'gallery.deskShell.statusbar.off' }
      ]
    },
    {
      id: 'tabs',
      key: 'gallery.deskShell.tabs.label',
      items: [
        { id: 'on', key: 'gallery.deskShell.tabs.on' },
        { id: 'off', key: 'gallery.deskShell.tabs.off' }
      ]
    },
    {
      id: 'density',
      key: 'gallery.deskShell.density.label',
      items: [
        { id: 'comfortable', key: 'gallery.deskShell.density.comfortable' },
        { id: 'compact', key: 'gallery.deskShell.density.compact' }
      ]
    },
    {
      id: 'tray',
      key: 'gallery.deskShell.tray.label',
      items: [
        { id: 'none', key: 'gallery.deskShell.tray.none' },
        { id: 'menubar', key: 'gallery.deskShell.tray.menubar' }
      ]
    },
    {
      id: 'badge',
      key: 'gallery.deskShell.badge.label',
      items: [
        { id: 'on', key: 'gallery.deskShell.badge.on' },
        { id: 'off', key: 'gallery.deskShell.badge.off' }
      ]
    },
    {
      id: 'notify',
      key: 'gallery.deskShell.notify.label',
      items: [
        { id: 'banner', key: 'gallery.deskShell.notify.banner' },
        { id: 'none', key: 'gallery.deskShell.notify.none' }
      ]
    }
  ];

  // The panel's notes: the older-identity note, the sample's title, the note under it.
  var NOTES = {
    older: { key: 'gallery.deskShell.older' },
    sample: { key: 'gallery.deskShell.sample' },
    note: { key: 'gallery.deskShell.note' }
  };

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

  // A template's own value for one part (tokens.desktopShell).
  function own(tpl, part) {
    var g = tpl && tpl.tokens && tpl.tokens.desktopShell;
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

  /* ---------- the stage: a shadow root in the identity's variables, with the frames' and the kit's styles ---------- */

  var STAGE =
    ':host{display:block;inline-size:100%}' +
    // A container named like the preview's, so the frame goes on a narrow panel as it does there.
    '.dd-stage{position:relative;box-sizing:border-box;container:scene/inline-size;inline-size:100%;' +
    'color:var(--color-on-surface);background:var(--color-background);font-family:var(--font-body);' +
    'line-height:var(--line-height);font-size:16px;text-align:start;border-radius:inherit;overflow:hidden}' +
    '.dd-stage *,.dd-stage *::before,.dd-stage *::after{box-sizing:border-box}' +
    '.hw-icon{display:inline-flex;align-items:center;justify-content:center;flex:none;inline-size:1.25em;' +
    'block-size:1.25em}.hw-icon svg{inline-size:100%;block-size:100%}' +
    '[dir="rtl"] .hw-icon[data-mirror="true"] svg{transform:scaleX(-1)}' +
    '[dir="rtl"] .dv-glyph[data-mirror="true"] svg{transform:scaleX(-1)}' +
    '.dd-stage :focus-visible{outline:3px solid var(--color-focus-ring);outline-offset:2px}' +
    // A card's small computer: drawn wide, then made small.
    '.dd-mini{container:scene/inline-size;inline-size:880px;zoom:.22;pointer-events:none}' +
    // The sample app's page: a list of notes beside the open one.
    '.dd-page{display:grid;grid-template-columns:minmax(150px,36%) minmax(0,1fr);block-size:100%;min-block-size:0}' +
    '.dd-list{margin:0;padding:6px;list-style:none;display:grid;align-content:start;gap:2px;' +
    'border-inline-end:1px solid color-mix(in srgb,var(--color-on-surface) 10%,transparent);overflow:auto}' +
    '.dd-item{display:grid;gap:2px;inline-size:100%;padding:8px 10px;border:0;border-radius:8px;background:none;' +
    'text-align:start;cursor:default}' +
    '.dd-item[aria-current="true"]{background:color-mix(in srgb,var(--color-primary) 14%,transparent)}' +
    '.dd-item strong{font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '.dd-item span{font-size:12px;color:var(--color-muted-text);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '.dd-note{display:grid;align-content:start;gap:10px;padding:18px 22px;overflow:auto}' +
    '.dd-note h2{margin:0;font-family:var(--font-heading);font-size:1.25rem;line-height:1.3}' +
    '.dd-note p{margin:0}' +
    '.dd-check{display:flex;align-items:center;gap:8px}' +
    '.dd-check input{inline-size:16px;block-size:16px;margin:0;accent-color:var(--color-primary)}' +
    '.dd-tray{display:flex;gap:8px}' +
    '.dd-tray input{flex:1;min-inline-size:0;block-size:32px;padding-inline:10px;' +
    'border:1px solid var(--color-control-border);border-radius:8px;background:var(--color-background)}' +
    '.dd-doc{display:grid;gap:8px;padding:16px}' +
    '.dd-doc h2{margin:0;font-family:var(--font-heading);font-size:1.1rem}' +
    '.dd-doc p{margin:0}' +
    '@container scene (max-width: 34rem){.dd-page{grid-template-columns:minmax(0,1fr)}.dd-list{display:none}}' +
    '@media (prefers-reduced-motion: reduce){.dd-stage *{transition:none!important;animation:none!important}}';

  function stage(root, identity, cls, view) {
    root.textContent = '';
    var mode = previewMode();
    var L = uiLang();
    var style = document.createElement('style');
    var css = [STAGE, H.devices ? H.devices.css : '', H.deskKit ? H.deskKit.css : ''].join('\n');
    style.textContent = css;
    var box = document.createElement('div');
    // The frames' rules read the direction and the mode from a .scene ancestor.
    box.className = 'dd-stage scene ' + (cls || '');
    box.setAttribute('data-mode', mode);
    box.setAttribute('dir', L === 'en' ? 'ltr' : 'rtl');
    box.setAttribute('lang', L);
    box.style.colorScheme = mode;
    H.generate.cssVariables(identity, mode).forEach(function (p) {
      box.style.setProperty(p[0], p[1]);
    });
    box.style.setProperty('--line-height', String(identity.tokens.font.lineHeight[L === 'en' ? 'en' : 'ar']));
    box.style.setProperty('--sc-view', view + 'px');
    box.style.setProperty('--sc-view-n', String(view));
    root.appendChild(style);
    root.appendChild(box);
    return box;
  }

  /* A small ctx for the kit: the panel's language, the identity's icons, digits and dates; state, set and later
     redraw the drawing they belong to (redraw), when there is one. */
  function kitCtx(identity, state, redraw, view) {
    var L = uiLang();
    var ext = identity.extensions;
    var iconsTpl = H.library.find('icons', identity.selections.icons && identity.selections.icons.template);
    var numerals = ext.numerals === 'arab' ? 'arab' : 'latn';
    var calendar = ext.calendar || 'gregory';
    var ctx = {
      lang: L,
      mode: previewMode(),
      el: el,
      brand: identity.name,
      live: !!redraw,
      view: view,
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
      date: function (d, opts) {
        return H.locale ? H.locale.date(d, L, numerals, calendar, opts) : '';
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
    return ctx;
  }

  /* Draws into a root again and again (a live sample): the focus (by data-k) and the inner scrolls are kept. */
  function liveRoot(host, paint) {
    var root = host.shadowRoot || host.attachShadow({ mode: 'open' });
    function redraw() {
      if (!host.isConnected) return;
      var a = root.activeElement;
      var keepK = a && a.getAttribute ? a.getAttribute('data-k') : null;
      paint(root, redraw);
      if (keepK) {
        var n = root.querySelector('[data-k="' + keepK + '"]');
        if (n) n.focus({ preventScroll: true });
      }
    }
    paint(root, redraw);
  }

  /* ---------- the sample app: a notebook ---------- */

  var NOTE_IDS = ['ideas', 'plan', 'books'];
  // The sample app's words (each key written in full, so the dictionaries' check finds it).
  function words() {
    return {
      app: t('gallery.deskShell.demo.app'),
      group: t('gallery.deskShell.demo.group'),
      folder: {
        all: t('gallery.deskShell.demo.folderAll'),
        star: t('gallery.deskShell.demo.folderStar'),
        trash: t('gallery.deskShell.demo.folderTrash')
      },
      title: {
        ideas: t('gallery.deskShell.demo.noteIdeas'),
        plan: t('gallery.deskShell.demo.notePlan'),
        books: t('gallery.deskShell.demo.noteBooks'),
        fresh: t('gallery.deskShell.demo.noteNew')
      },
      body: {
        ideas: t('gallery.deskShell.demo.bodyIdeas'),
        plan: t('gallery.deskShell.demo.bodyPlan'),
        books: t('gallery.deskShell.demo.bodyBooks'),
        fresh: t('gallery.deskShell.demo.bodyNew')
      },
      toolNew: t('gallery.deskShell.demo.toolNew'),
      toolFind: t('gallery.deskShell.demo.toolFind'),
      toolRemind: t('gallery.deskShell.demo.toolRemind'),
      toolSettings: t('gallery.deskShell.demo.toolSettings'),
      words: function (n) {
        return t('gallery.deskShell.demo.words', { n: n });
      },
      saved: t('gallery.deskShell.demo.saved'),
      menuFile: t('gallery.deskShell.demo.menuFile'),
      menuEdit: t('gallery.deskShell.demo.menuEdit'),
      undo: t('gallery.deskShell.demo.undo'),
      copy: t('gallery.deskShell.demo.copy'),
      paste: t('gallery.deskShell.demo.paste'),
      ctxLabel: function (name) {
        return t('gallery.deskShell.demo.ctxLabel', { name: name });
      },
      ctxOpen: t('gallery.deskShell.demo.ctxOpen'),
      ctxStar: t('gallery.deskShell.demo.ctxStar'),
      ctxDelete: t('gallery.deskShell.demo.ctxDelete'),
      prefsAuto: t('gallery.deskShell.demo.prefsAuto'),
      prefsCount: t('gallery.deskShell.demo.prefsCount'),
      trayLabel: t('gallery.deskShell.demo.trayLabel'),
      trayField: t('gallery.deskShell.demo.trayField'),
      trayAdd: t('gallery.deskShell.demo.trayAdd'),
      remindTitle: t('gallery.deskShell.demo.remindTitle'),
      remindBody: t('gallery.deskShell.demo.remindBody'),
      news: [t('gallery.deskShell.demo.newsSearch'), t('gallery.deskShell.demo.newsDark')]
    };
  }
  function fresh() {
    return {
      folder: 'all',
      notes: NOTE_IDS.slice(),
      tabs: ['ideas', 'plan'],
      tab: 'ideas',
      star: [],
      auto: true,
      count: true,
      n: 0
    };
  }
  function titleOf(w, id) {
    return w.title[id] || w.title.fresh;
  }
  function bodyOf(w, id) {
    return w.body[id] || w.body.fresh;
  }

  // The notebook on its computer, as the shell says (mini: a still drawing for a card).
  function deskApp(ctx, desk, mini) {
    var w = words();
    var S = ctx.state;
    if (!S.demo) S.demo = fresh();
    var D = S.demo;
    function change(fn) {
      ctx.set(function (s) {
        fn(s.demo);
      });
    }
    function addNote() {
      change(function (d) {
        d.n += 1;
        var id = 'fresh' + d.n;
        d.notes.push(id);
        d.tabs.push(id);
        d.tab = id;
      });
    }
    var shown = D.notes.filter(function (id) {
      return D.folder === 'star' ? D.star.indexOf(id) !== -1 : D.folder === 'all';
    });
    var open = D.notes.indexOf(D.tab) !== -1 ? D.tab : D.notes[0];

    var list = el('ul', 'dd-list');
    shown.forEach(function (id) {
      var li = el('li');
      var b = el('button', 'dd-item');
      b.type = 'button';
      b.setAttribute('data-k', 'dd-note-' + id);
      b.setAttribute('aria-current', id === open ? 'true' : 'false');
      b.appendChild(el('strong', null, titleOf(w, id)));
      b.appendChild(el('span', null, bodyOf(w, id)));
      b.addEventListener('click', function () {
        change(function (d) {
          if (d.tabs.indexOf(id) === -1) d.tabs.push(id);
          d.tab = id;
        });
      });
      if (!mini)
        desk.contextMenu(b, {
          k: 'dd-note-' + id,
          label: w.ctxLabel(titleOf(w, id)),
          items: [
            {
              label: w.ctxOpen,
              run: function () {
                desk.open('note-' + id);
              }
            },
            {
              label: w.ctxStar,
              run: function () {
                change(function (d) {
                  if (d.star.indexOf(id) === -1) d.star.push(id);
                });
              }
            },
            '-',
            {
              label: w.ctxDelete,
              keys: desk.platform === 'windows' ? 'Del' : '⌘⌫',
              run: function () {
                change(function (d) {
                  d.notes = d.notes.filter(function (x) {
                    return x !== id;
                  });
                  d.tabs = d.tabs.filter(function (x) {
                    return x !== id;
                  });
                  if (d.tab === id) d.tab = d.tabs[0] || d.notes[0];
                });
              }
            }
          ]
        });
      li.appendChild(b);
      list.appendChild(li);
    });

    var note = el('article', 'dd-note');
    if (open) {
      note.appendChild(el('h2', null, titleOf(w, open)));
      note.appendChild(el('p', null, bodyOf(w, open)));
    }
    var page = el('div', 'dd-page');
    page.appendChild(list);
    page.appendChild(note);

    var count = open ? bodyOf(w, open).split(/\s+/).filter(Boolean).length : 0;
    var win = desk.window({
      title: w.app,
      glyph: 'notes',
      toolbar: desk.toolbar([
        { id: 'new', label: w.toolNew, icon: 'plus', run: addNote },
        { id: 'find', label: w.toolFind, icon: 'search' },
        {
          id: 'remind',
          label: w.toolRemind,
          icon: 'bell',
          run: function () {
            desk.notify({ title: w.remindTitle, body: w.remindBody });
          }
        },
        { id: 'settings', label: w.toolSettings, icon: 'settings', run: desk.prefs, end: true }
      ]),
      tabs: desk.tabs({
        items: D.tabs.map(function (id) {
          return { id: id, label: titleOf(w, id) };
        }),
        active: open,
        onPick: function (id) {
          change(function (d) {
            d.tab = id;
          });
        },
        onNew: addNote
      }),
      sidebar: desk.sidebar({
        groups: [
          {
            title: w.group,
            items: [
              { id: 'all', label: w.folder.all, glyph: 'notes', count: D.notes.length },
              { id: 'star', label: w.folder.star, glyph: 'star', count: D.star.length },
              { id: 'trash', label: w.folder.trash, glyph: 'trash' }
            ]
          }
        ],
        active: D.folder,
        onPick: function (id) {
          change(function (d) {
            d.folder = id;
          });
        }
      }),
      body: page,
      statusbar: desk.statusbar([D.count ? w.words(ctx.num(count)) : '', D.auto ? w.saved : ''])
    });

    function check(k, label, on, flip) {
      var row = el('label', 'dd-check');
      var box = el('input');
      box.type = 'checkbox';
      box.checked = on;
      box.setAttribute('data-k', k);
      box.addEventListener('change', flip);
      row.appendChild(box);
      row.appendChild(el('span', null, label));
      return row;
    }

    return desk.frame({
      app: w.app,
      glyph: 'notes',
      version: '1.0',
      window: win,
      badge: 3,
      menus: [
        {
          label: w.menuFile,
          items: [{ label: w.toolNew, keys: desk.keys('N'), run: addNote }]
        },
        {
          label: w.menuEdit,
          items: [
            { label: w.undo, keys: desk.keys('Z') },
            '-',
            { label: w.copy, keys: desk.keys('C') },
            { label: w.paste, keys: desk.keys('V') }
          ]
        }
      ],
      prefs: {
        body: function () {
          var box = el('div', 'dd-doc');
          box.appendChild(
            check('dd-pref-auto', w.prefsAuto, D.auto, function () {
              change(function (d) {
                d.auto = !d.auto;
              });
            })
          );
          box.appendChild(
            check('dd-pref-count', w.prefsCount, D.count, function () {
              change(function (d) {
                d.count = !d.count;
              });
            })
          );
          return box;
        }
      },
      update: { version: '1.1', notes: w.news },
      tray: {
        label: w.trayLabel,
        glyph: 'notes',
        body: function () {
          var form = el('form', 'dd-tray');
          var field = el('input');
          field.type = 'text';
          field.setAttribute('aria-label', w.trayField);
          field.placeholder = w.trayField;
          field.setAttribute('data-k', 'dd-tray-q');
          form.appendChild(field);
          var add = el('button', 'dk-btn dk-btn--primary', w.trayAdd);
          add.type = 'submit';
          add.setAttribute('data-k', 'dd-tray-add');
          form.appendChild(add);
          form.addEventListener('submit', function (e) {
            e.preventDefault();
            addNote();
          });
          return form;
        }
      },
      windows: D.notes.map(function (id) {
        return {
          id: 'note-' + id,
          title: titleOf(w, id),
          body: function () {
            var doc = el('div', 'dd-doc');
            doc.appendChild(el('h2', null, titleOf(w, id)));
            doc.appendChild(el('p', null, bodyOf(w, id)));
            return doc;
          }
        };
      })
    });
  }

  function drawCard(host, identity) {
    var tpl = H.library.find(ELEMENT, host.getAttribute('data-dd-template'));
    var root = host.shadowRoot || host.attachShadow({ mode: 'open' });
    var box = stage(root, identity, '', 560);
    box.setAttribute('inert', '');
    if (!tpl || !H.deskKit || !H.devices) return;
    var mini = el('div', 'dd-mini');
    var ctx = kitCtx(identity, {}, null, 560);
    var desk = H.deskKit.make(ctx, H.resolve.partsOf(ELEMENT, tpl).parts);
    mini.appendChild(deskApp(ctx, desk, true));
    box.appendChild(mini);
  }

  // The live desktop: what the visitor did in it stays while the page is open.
  var demo = { state: {} };
  function drawLive(host) {
    liveRoot(host, function (root, redraw) {
      var id = H.state.identity();
      var box = stage(root, id, 'dd-live', 520);
      if (!H.deskKit || !H.devices) return;
      var ctx = kitCtx(id, demo.state, redraw, 520);
      var desk = H.deskKit.make(ctx, H.preview.desktopOf(id));
      box.appendChild(deskApp(ctx, desk, false));
    });
  }

  var shown = null;
  function draw(panel, identity) {
    Array.prototype.forEach.call(panel.querySelectorAll('[data-dd-template]'), function (host) {
      drawCard(host, identity);
    });
    var shell = H.preview.desktopOf(identity);
    var older = panel.querySelector('[data-dd-older]');
    if (older) older.hidden = shell.present;
    ROWS.forEach(function (r) {
      Array.prototype.forEach.call(panel.querySelectorAll('[data-dshell-' + r.id + ']'), function (b) {
        H.choice.mark(b, b.getAttribute('data-dshell-' + r.id) === String(shell[r.id]));
      });
    });
    var host = panel.querySelector('[data-dshell-sample]');
    if (host) drawLive(host);
  }
  document.addEventListener('hawiya:preview', function () {
    if (H.state && shown && shown.isConnected) draw(shown, H.state.identity());
  });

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

  H.galleryParts[ELEMENT] = {
    setPart: function (c, part, value, identity) {
      setPart(c, part, value, identity);
    },
    sample: function (tpl, ctx) {
      var host = ctx.el('span', 'g-sample c-sample dd-card');
      host.setAttribute('data-dd-template', tpl.id);
      host.setAttribute('aria-hidden', 'true');
      return host;
    },
    // A card sets the template, its adjustments cleared.
    pick: function (c, tpl) {
      c.selections[ELEMENT] = { template: tpl.id };
    },
    after: function (ctx) {
      var box = ctx.el('div', 'c-custom');
      box.appendChild(note(ctx, NOTES.older.key, 'data-dd-older'));
      var rows = ctx.el('div', 'i-settings dd-settings');
      ROWS.forEach(function (def) {
        var r = H.gallery.segment(ctx, {
          key: def.key,
          items: def.items,
          attr: 'data-dshell-' + def.id,
          pick: function (v) {
            ctx.change(
              function (c) {
                setPart(c, def.id, v, H.state.identity());
              },
              [ELEMENT]
            );
          }
        });
        r.setAttribute('data-dd-part', def.id);
        rows.appendChild(r);
      });
      box.appendChild(rows);
      var result = ctx.el('div', 'c-result');
      var title = ctx.el('p', 'c-title');
      title.setAttribute('data-i18n', NOTES.sample.key);
      title.textContent = ctx.t(NOTES.sample.key);
      title.id = 'dd-sample-title';
      result.appendChild(title);
      // A desktop that works: a group named by the title, in the page's Tab order.
      var host = ctx.el('div', 'c-sample dd-sample');
      host.setAttribute('data-dshell-sample', '');
      host.setAttribute('role', 'group');
      host.setAttribute('aria-labelledby', title.id);
      result.appendChild(host);
      box.appendChild(result);
      box.appendChild(note(ctx, NOTES.note.key));
      return box;
    },
    update: function (panel, ctx) {
      shown = panel;
      draw(panel, ctx.identity);
    },
    // For the tests: the live desktop's state.
    demo: demo
  };
})();
