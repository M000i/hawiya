/*
 * Web apps (add-ons batch 7, part A1): the web app shell and data tables. Browser: window.Hawiya.galleryParts
 * ['web-shell'] and ['data-table']. Load scenes/webapp-kit.js (H.webApp), library.js, state.js, preview.js and the
 * gallery (H.gallery.segment) first.
 *
 * - Web app shell: each card draws a small web app in the preset's shell (its sidebar, top bar and density); a row per
 *   part (sidebar, top bar, density, command palette, shortcuts, notifications, saving, undo, offline), each an
 *   adjustment of the template, dropped when it equals the template's own; then a live app with the chosen shell that
 *   works: the navigation, the palette on Ctrl+K and ⌘K, «?» for the shortcuts, the notifications, a change that saves
 *   (or waits for the Save key), deleting a row (with undo, or a confirmation), going offline, and the checklist with
 *   the spotlight tour.
 * - Data tables: each card draws the template's recipe (three rows, one selected, the bulk bar, the empty state, the
 *   pager); then a live table in the chosen template: sorting, filters and search, selection with bulk actions, pages,
 *   the empty state and the loading skeleton, wide or at a phone's width (cards or a sideways scroll).
 *
 * Every sample is drawn with the web app kit the examples use (scenes/webapp-kit.js), in a shadow root in the
 * identity's variables. An identity made before an element has nothing of it in its files (resolve.js, Web apps): the
 * panel shows what its template gives, says so, and the first choice made here writes the element into the choices.
 * Every word comes from the dictionaries.
 */
(function () {
  'use strict';

  var H = (window.Hawiya = window.Hawiya || {});
  H.galleryParts = H.galleryParts || {};

  // The parts and their values, with the dictionaries' keys.
  var SHELL_ROWS = [
    {
      id: 'sidebar',
      key: 'gallery.webShell.sidebar.label',
      items: [
        { id: 'full', key: 'gallery.webShell.sidebar.full' },
        { id: 'rail', key: 'gallery.webShell.sidebar.rail' },
        { id: 'collapsible', key: 'gallery.webShell.sidebar.collapsible' },
        { id: 'top', key: 'gallery.webShell.sidebar.top' }
      ]
    },
    {
      id: 'topbar',
      key: 'gallery.webShell.topbar.label',
      items: [
        { id: 'search', key: 'gallery.webShell.topbar.search' },
        { id: 'breadcrumbs', key: 'gallery.webShell.topbar.breadcrumbs' },
        { id: 'minimal', key: 'gallery.webShell.topbar.minimal' }
      ]
    },
    {
      id: 'density',
      key: 'gallery.webShell.density.label',
      items: [
        { id: 'comfortable', key: 'gallery.webShell.density.comfortable' },
        { id: 'compact', key: 'gallery.webShell.density.compact' }
      ]
    },
    {
      id: 'palette',
      key: 'gallery.webShell.palette.label',
      items: [
        { id: 'on', key: 'gallery.webShell.palette.on' },
        { id: 'off', key: 'gallery.webShell.palette.off' }
      ]
    },
    {
      id: 'shortcuts',
      key: 'gallery.webShell.shortcuts.label',
      items: [
        { id: 'on', key: 'gallery.webShell.shortcuts.on' },
        { id: 'off', key: 'gallery.webShell.shortcuts.off' }
      ]
    },
    {
      id: 'notifications',
      key: 'gallery.webShell.notifications.label',
      items: [
        { id: 'panel', key: 'gallery.webShell.notifications.panel' },
        { id: 'page', key: 'gallery.webShell.notifications.page' }
      ]
    },
    {
      id: 'save',
      key: 'gallery.webShell.save.label',
      items: [
        { id: 'auto', key: 'gallery.webShell.save.auto' },
        { id: 'manual', key: 'gallery.webShell.save.manual' }
      ]
    },
    {
      id: 'undo',
      key: 'gallery.webShell.undo.label',
      items: [
        { id: 'toast', key: 'gallery.webShell.undo.toast' },
        { id: 'none', key: 'gallery.webShell.undo.none' }
      ]
    },
    {
      id: 'offline',
      key: 'gallery.webShell.offline.label',
      items: [
        { id: 'banner', key: 'gallery.webShell.offline.banner' },
        { id: 'none', key: 'gallery.webShell.offline.none' }
      ]
    }
  ];
  // Each panel's notes: the older-identity note, the sample's title, the note under it.
  var NOTES = {
    'web-shell': {
      older: { key: 'gallery.webShell.older' },
      sample: { key: 'gallery.webShell.sample' },
      note: { key: 'gallery.webShell.note' }
    },
    'data-table': {
      older: { key: 'gallery.table.older' },
      sample: { key: 'gallery.table.sample' },
      note: { key: 'gallery.table.note' }
    }
  };
  // What the live table shows, and how wide it is (not choices of the identity's).
  var TABLE_SHOW = [
    { id: 'rows', key: 'gallery.table.show.rows' },
    { id: 'empty', key: 'gallery.table.show.empty' },
    { id: 'loading', key: 'gallery.table.show.loading' }
  ];
  var TABLE_WIDTH = [
    { id: 'wide', key: 'gallery.table.width.wide' },
    { id: 'phone', key: 'gallery.table.width.phone' }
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
  function uiLang() {
    return H.i18n && H.i18n.lang ? H.i18n.lang() : 'ar';
  }
  function previewMode() {
    return H.preview && H.preview.mode ? H.preview.mode() : 'light';
  }

  // A template's own value for one part (tokens.webShell).
  function own(tpl, part) {
    var g = tpl && tpl.tokens && tpl.tokens.webShell;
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
    var name = H.resolve.adjustment(part);
    if (own(tpl, part) === value) delete ov[name];
    else ov[name] = value;
    if (Object.keys(ov).length) s.overrides = ov;
    else delete s.overrides;
  }

  /* ---------- the stage: a shadow root in the identity's variables, with the kit's styles ---------- */

  var STAGE =
    ':host{display:block;inline-size:100%}' +
    '.ws-stage{position:relative;box-sizing:border-box;container-type:inline-size;inline-size:100%;' +
    'color:var(--color-on-surface);background:var(--color-background);font-family:var(--font-body);' +
    'line-height:var(--line-height);font-size:16px;text-align:start;border-radius:inherit;overflow:hidden}' +
    '.ws-stage *,.ws-stage *::before,.ws-stage *::after{box-sizing:border-box}' +
    '.hw-icon{display:inline-flex;align-items:center;justify-content:center;flex:none;inline-size:1.25em;' +
    'block-size:1.25em}.hw-icon svg{inline-size:100%;block-size:100%}' +
    '[dir="rtl"] .hw-icon[data-mirror="true"] svg{transform:scaleX(-1)}' +
    '.hw-sr{position:absolute;inline-size:1px;block-size:1px;margin:-1px;padding:0;overflow:hidden;' +
    'clip-path:inset(50%);white-space:nowrap;border:0}' +
    '.ws-stage :focus-visible{outline:3px solid var(--color-focus-ring);outline-offset:2px}' +
    // The layer for the app's dialogs, the palette and the messages: over the whole stage.
    '.ws-layer{position:absolute;inset:0;z-index:30;pointer-events:none}' +
    '.ws-layer>*{position:absolute;inset:0;pointer-events:auto}' +
    '.ws-layer>.wa-toasts{pointer-events:none}' +
    // A card's small app: drawn wide, then made small.
    '.ws-mini{container-type:inline-size;inline-size:880px;zoom:.24;pointer-events:none}' +
    '.ws-mini .wa-app{min-block-size:0}' +
    '.ws-live .wa-app{min-block-size:30rem}' +
    '.ws-table{padding:12px}' +
    '.ws-table[data-width="phone"]{inline-size:min(100%,360px);margin-inline:auto}' +
    '.ws-recipe{padding:10px;font-size:.8rem}' +
    '.ws-page-title{margin:0;font-family:var(--font-heading);font-size:1.4rem;line-height:1.3}' +
    '.ws-row{display:flex;flex-wrap:wrap;gap:8px}' +
    '.ws-empty{margin:0;color:var(--color-muted-text)}' +
    '@media (prefers-reduced-motion: reduce){.ws-stage *{transition:none!important;animation:none!important}}';

  function recipeCss(element, id) {
    var tpl = H.library.find(element, id) || H.library.find(element, H.resolve.DEFAULTS[element]);
    return tpl && tpl.recipe && H.recipe && !H.recipe.check(tpl.recipe).length ? tpl.recipe.css : '';
  }
  function chosenOf(identity, element, key) {
    var comp = identity.extensions.components || {};
    return comp[key] || (identity.selections[element] && identity.selections[element].template);
  }

  function stage(root, identity, cls, extraCss) {
    root.textContent = '';
    var mode = previewMode();
    var L = uiLang();
    var style = document.createElement('style');
    var css = [
      STAGE,
      H.webApp ? H.webApp.css : '',
      recipeCss('buttons', identity.extensions.components.button),
      recipeCss('alerts', chosenOf(identity, 'alerts', 'alert')),
      extraCss || ''
    ].join('\n');
    style.textContent = css;
    var box = document.createElement('div');
    // The kit's rules read the direction and the mode from here (no .scene in a panel).
    box.className = 'ws-stage ' + (cls || '');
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

  /* A small ctx for the kit: the panel's language, the identity's icons, buttons, toasts, money and dates; state, set
     and later redraw the drawing they belong to (redraw), when there is one. */
  function kitCtx(identity, state, redraw, layer) {
    var L = uiLang();
    var ext = identity.extensions;
    var iconsTpl = H.library.find('icons', identity.selections.icons && identity.selections.icons.template);
    var lp = H.galleryParts.locale && H.galleryParts.locale.current ? H.galleryParts.locale.current(identity) : null;
    var numerals = (lp && lp.numerals) || (ext.numerals === 'arab' ? 'arab' : 'latn');
    var currency = (lp && lp.currency) || 'symbol';
    var calendar = (lp && lp.calendar) || ext.calendar || 'gregory';
    var button = H.library.find('buttons', ext.components.button);
    var draw = function (meaning, container) {
      var node =
        iconsTpl && H.icons
          ? H.icons.render(iconsTpl, meaning, { fill: ext.icons.fill, container: container, mirror: ext.rtl.mirror })
          : null;
      return node || el('span', 'hw-icon');
    };
    var ctx = {
      lang: L,
      mode: previewMode(),
      el: el,
      brand: identity.name,
      live: !!redraw,
      state: state || {},
      layer: layer || null,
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
      money: function (n, opts) {
        return H.locale ? H.locale.moneyNode(document, n, L, numerals, currency, opts) : el('span', null, String(n));
      },
      moneyText: function (n, opts) {
        return H.locale ? H.locale.money(n, L, numerals, currency, opts).text : String(n);
      },
      date: function (d, opts) {
        return H.locale ? H.locale.date(d, L, numerals, calendar, opts) : '';
      },
      button: function (label) {
        return button ? H.preview.fromRecipe(button.recipe, { label: label }) : el('button', null, label);
      },
      alert: function (kind, title, body, o) {
        return H.preview.alert(identity, kind, title, body, o);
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
      var caret = null;
      try {
        if (a && typeof a.selectionStart === 'number') caret = [a.selectionStart, a.selectionEnd];
      } catch (e) {
        caret = null;
      }
      var scroll = {};
      Array.prototype.forEach.call(root.querySelectorAll('[data-scroll]'), function (n) {
        scroll[n.getAttribute('data-scroll')] = n.scrollTop;
      });
      paint(root, redraw);
      Array.prototype.forEach.call(root.querySelectorAll('[data-scroll]'), function (n) {
        var v = scroll[n.getAttribute('data-scroll')];
        if (v) n.scrollTop = v;
      });
      if (keepK) {
        var n = root.querySelector('[data-k="' + keepK + '"]');
        if (n) {
          n.focus({ preventScroll: true });
          if (caret)
            try {
              n.setSelectionRange(caret[0], caret[1]);
            } catch (e) {
              /* not a text field */
            }
        }
      }
    }
    paint(root, redraw);
  }

  /* ---------- the web app shell ---------- */

  // The panel's sample app (the dictionaries' words): a team's tasks.
  var TASKS = [
    { id: 'brief', owner: 0, status: 'doing', due: 4 },
    { id: 'pay', owner: 1, status: 'todo', due: 8 },
    { id: 'copy', owner: 2, status: 'done', due: 2 },
    { id: 'fix', owner: 3, status: 'doing', due: 3 }
  ];
  var NAV = [
    { id: 'home', icon: 'home' },
    { id: 'tasks', icon: 'check' },
    { id: 'reports', icon: 'clock' },
    { id: 'team', icon: 'user' }
  ];
  // The sample app's words (each key written in full, so the dictionaries' check finds it).
  function shellWords() {
    return {
      app: t('gallery.webShell.demo.app'),
      group: t('gallery.webShell.demo.group'),
      page: {
        home: t('gallery.webShell.demo.pageHome'),
        tasks: t('gallery.webShell.demo.pageTasks'),
        reports: t('gallery.webShell.demo.pageReports'),
        team: t('gallery.webShell.demo.pageTeam'),
        notifications: t('gallery.webShell.demo.pageNotifications')
      },
      note: {
        comment: t('gallery.webShell.demo.noteComment'),
        commentTime: t('gallery.webShell.demo.noteCommentTime'),
        due: t('gallery.webShell.demo.noteDue'),
        dueTime: t('gallery.webShell.demo.noteDueTime')
      },
      cmdGroup: t('gallery.webShell.demo.cmdGroup'),
      cmdNew: t('gallery.webShell.demo.cmdNew'),
      cmdReports: t('gallery.webShell.demo.cmdReports'),
      cmdTour: t('gallery.webShell.demo.cmdTour'),
      task: {
        brief: t('gallery.webShell.demo.taskBrief'),
        pay: t('gallery.webShell.demo.taskPay'),
        copy: t('gallery.webShell.demo.taskCopy'),
        fix: t('gallery.webShell.demo.taskFix'),
        extra: t('gallery.webShell.demo.taskExtra')
      },
      person: [
        t('gallery.webShell.demo.personSara'),
        t('gallery.webShell.demo.personKhalid'),
        t('gallery.webShell.demo.personMona'),
        t('gallery.webShell.demo.personFahd')
      ],
      status: {
        todo: t('gallery.webShell.demo.statusTodo'),
        doing: t('gallery.webShell.demo.statusDoing'),
        done: t('gallery.webShell.demo.statusDone')
      },
      colTask: t('gallery.webShell.demo.colTask'),
      colOwner: t('gallery.webShell.demo.colOwner'),
      colStatus: t('gallery.webShell.demo.colStatus'),
      colActions: t('gallery.webShell.demo.colActions'),
      remove: t('gallery.webShell.demo.remove'),
      removeName: function (name) {
        return t('gallery.webShell.demo.removeName', { name: name });
      },
      confirmTitle: t('gallery.webShell.demo.confirmTitle'),
      confirmBody: function (name) {
        return t('gallery.webShell.demo.confirmBody', { name: name });
      },
      removed: function (name) {
        return t('gallery.webShell.demo.removed', { name: name });
      },
      edit: t('gallery.webShell.demo.edit'),
      goOffline: t('gallery.webShell.demo.goOffline'),
      goOnline: t('gallery.webShell.demo.goOnline'),
      stepTask: t('gallery.webShell.demo.stepTask'),
      stepPalette: t('gallery.webShell.demo.stepPalette'),
      stepTour: t('gallery.webShell.demo.stepTour'),
      checkTitle: t('gallery.webShell.demo.checkTitle'),
      tourStart: t('gallery.webShell.demo.tourStart'),
      soon: t('gallery.webShell.demo.soon'),
      tour: [
        [t('gallery.webShell.demo.tourNavTitle'), t('gallery.webShell.demo.tourNavBody')],
        [t('gallery.webShell.demo.tourSearchTitle'), t('gallery.webShell.demo.tourSearchBody')],
        [t('gallery.webShell.demo.tourBellTitle'), t('gallery.webShell.demo.tourBellBody')],
        [t('gallery.webShell.demo.tourTableTitle'), t('gallery.webShell.demo.tourTableBody')]
      ]
    };
  }
  function freshDemo() {
    return {
      page: 'tasks',
      rows: TASKS.map(function (x) {
        return x.id;
      }),
      read: [],
      steps: { task: false, palette: false, tour: false }
    };
  }

  // The sample app: the shell's frame around a page of tasks (mini: a still drawing for a card).
  function shellApp(ctx, shell, mini) {
    var w = shellWords();
    var S = ctx.state;
    if (!S.demo) S.demo = freshDemo();
    var D = S.demo;
    var rows = TASKS.filter(function (x) {
      return D.rows.indexOf(x.id) !== -1;
    });
    var notes = ['comment', 'due'].map(function (id) {
      return { id: id, title: w.note[id], time: w.note[id + 'Time'], unread: D.read.indexOf(id) === -1 };
    });
    var go = function (page) {
      ctx.set(function (s) {
        s.demo.page = page;
      });
    };
    var commands = [
      {
        id: 'new',
        label: w.cmdNew,
        icon: 'plus',
        group: w.cmdGroup,
        run: function () {
          addTask();
        }
      },
      {
        id: 'reports',
        label: w.cmdReports,
        icon: 'clock',
        group: w.cmdGroup,
        run: function () {
          go('reports');
        }
      },
      {
        id: 'tour',
        label: w.cmdTour,
        icon: 'play',
        group: w.cmdGroup,
        run: function () {
          shell.startTour();
        }
      }
    ];
    function addTask() {
      ctx.set(function (s) {
        s.demo.steps.task = true;
        if (s.demo.rows.indexOf('extra') === -1) s.demo.rows.push('extra');
      });
      shell.changed();
    }
    function title(id) {
      return w.task[id];
    }
    var all = TASKS.concat([{ id: 'extra', owner: 0, status: 'todo', due: 10 }]).filter(function (x) {
      return D.rows.indexOf(x.id) !== -1;
    });
    var main = [];
    var head = el('div', 'ws-page-head');
    var h = el('h2', 'ws-page-title', w.page[D.page]);
    head.appendChild(h);
    main.push(head);
    if (D.page === 'tasks' || D.page === 'home') {
      if (!mini && !D.hideCheck)
        main.push(
          shell.checklist(
            [
              { id: 'task', label: w.stepTask, done: D.steps.task, run: addTask },
              {
                id: 'palette',
                label: w.stepPalette,
                done: D.steps.palette,
                run: function () {
                  ctx.set(function (s) {
                    s.demo.steps.palette = true;
                  });
                  shell.openPalette('wa-check-palette');
                }
              },
              { id: 'tour', label: w.stepTour, done: D.steps.tour }
            ],
            {
              title: w.checkTitle,
              tour: {
                label: w.tourStart,
                run: function () {
                  ctx.keep(function (s) {
                    s.demo.steps.tour = true;
                  });
                }
              },
              onDismiss: function () {
                ctx.set(function (s) {
                  s.demo.hideCheck = true;
                });
              }
            }
          )
        );
      var tools = el('div', 'ws-row');
      var edit = el('button', 'wa-btn', w.edit);
      edit.type = 'button';
      edit.setAttribute('data-k', 'demo-edit');
      edit.addEventListener('click', function () {
        shell.changed();
      });
      tools.appendChild(edit);
      var offline = el('button', 'wa-btn', shell.isOffline() ? w.goOnline : w.goOffline);
      offline.type = 'button';
      offline.setAttribute('data-k', 'demo-offline');
      offline.setAttribute('aria-pressed', String(shell.isOffline()));
      offline.addEventListener('click', function () {
        shell.setOffline(!shell.isOffline());
      });
      tools.appendChild(offline);
      main.push(tools);
      main.push(
        ctx.table
          ? ctx.table({
              k: 'demo',
              caption: w.page.tasks,
              columns: [
                {
                  id: 'title',
                  label: w.colTask,
                  value: function (r) {
                    return title(r.id);
                  },
                  sortable: true
                },
                {
                  id: 'owner',
                  label: w.colOwner,
                  value: function (r) {
                    return w.person[r.owner];
                  }
                },
                {
                  id: 'status',
                  label: w.colStatus,
                  value: function (r) {
                    return w.status[r.status];
                  }
                },
                {
                  id: 'remove',
                  label: w.colActions,
                  value: function () {
                    return '';
                  },
                  cell: function (r) {
                    var b = el('button', 'wa-link', w.remove);
                    b.type = 'button';
                    b.setAttribute('data-k', 'demo-remove-' + r.id);
                    b.setAttribute('aria-label', w.removeName(title(r.id)));
                    b.addEventListener('click', function () {
                      var at = D.rows.indexOf(r.id);
                      shell.remove({
                        title: w.confirmTitle,
                        body: w.confirmBody(title(r.id)),
                        confirm: w.remove,
                        label: w.removed(title(r.id)),
                        opener: 'demo-remove-' + r.id,
                        run: function () {
                          ctx.set(function (s) {
                            s.demo.rows = s.demo.rows.filter(function (x) {
                              return x !== r.id;
                            });
                          });
                        },
                        restore: function () {
                          ctx.set(function (s) {
                            if (s.demo.rows.indexOf(r.id) === -1) s.demo.rows.splice(at, 0, r.id);
                          });
                        }
                      });
                    });
                    return b;
                  }
                }
              ],
              rows: all
            })
          : el('div')
      );
    } else if (D.page === 'notifications') {
      main.push(
        shell.notificationsPage(notes, {
          onOpen: function (n) {
            ctx.set(function (s) {
              if (s.demo.read.indexOf(n.id) === -1) s.demo.read.push(n.id);
            });
          }
        })
      );
    } else {
      main.push(el('p', 'ws-empty', w.soon));
    }
    var tourSteps = [
      { k: ['wa-nav-tasks', 'wa-t-tasks', 'wa-menu'], title: w.tour[0][0], body: w.tour[0][1] },
      { k: 'wa-search', title: w.tour[1][0], body: w.tour[1][1] },
      { k: 'wa-bell', title: w.tour[2][0], body: w.tour[2][1] },
      { k: 'demo-table', title: w.tour[3][0], body: w.tour[3][1] }
    ];
    var frame = shell.frame({
      label: w.app,
      brand: { name: w.app },
      groups: [
        {
          title: w.group,
          items: NAV.map(function (n) {
            return {
              id: n.id,
              label: w.page[n.id],
              icon: n.icon,
              badge: n.id === 'tasks' ? rows.length : null
            };
          })
        }
      ],
      active: D.page,
      onNav: go,
      title: w.page[D.page],
      crumbs: [
        {
          label: w.app,
          run: function () {
            go('home');
          }
        },
        { label: w.page[D.page] }
      ],
      save: true,
      notifications: {
        items: notes,
        current: D.page === 'notifications',
        onOpen: function (n) {
          ctx.set(function (s) {
            if (s.demo.read.indexOf(n.id) === -1) s.demo.read.push(n.id);
          });
        },
        onReadAll: function () {
          ctx.set(function (s) {
            s.demo.read = ['comment', 'due'];
          });
        },
        onPage: function () {
          go('notifications');
        }
      },
      commands: commands,
      shortcuts: [{ keys: ['N'], label: w.cmdNew }],
      onKey: function (e) {
        if ((e.key === 'n' || e.key === 'N') && !e.ctrlKey && !e.metaKey && !e.altKey) {
          var tag = e.target && e.target.tagName;
          if (tag === 'INPUT' || tag === 'TEXTAREA') return false;
          e.preventDefault();
          addTask();
          return true;
        }
        return false;
      },
      main: main
    });
    if (!mini) shell.tour(tourSteps);
    return frame;
  }

  function tableCtx(ctx, identity, tpl) {
    ctx.table = function (o) {
      return H.webApp.table(ctx, o, tpl);
    };
    return ctx;
  }

  function drawShellCard(host, identity) {
    var tpl = H.library.find('web-shell', host.getAttribute('data-ws-template'));
    var root = host.shadowRoot || host.attachShadow({ mode: 'open' });
    var tableTpl = H.library.find('data-table', chosenOf(identity, 'data-table', 'table'));
    var box = stage(root, identity, '', tableTpl && tableTpl.recipe ? recipeCss('data-table', tableTpl.id) : '');
    box.setAttribute('inert', '');
    if (!tpl || !H.webApp) return;
    var mini = el('div', 'ws-mini');
    var ctx = tableCtx(kitCtx(identity, {}, null, null), identity, tableTpl);
    var shell = H.webApp.make(ctx, H.resolve.partsOf('web-shell', tpl).parts);
    mini.appendChild(shellApp(ctx, shell, true));
    box.appendChild(mini);
  }

  // The live app: what the visitor did in it stays while the page is open.
  var demo = { state: {} };
  function drawShellLive(host, identity) {
    liveRoot(host, function (root, redraw) {
      var id = H.state.identity();
      var tableTpl = H.library.find('data-table', chosenOf(id, 'data-table', 'table'));
      var box = stage(root, id, 'ws-live', tableTpl && tableTpl.recipe ? recipeCss('data-table', tableTpl.id) : '');
      var layer = el('div', 'ws-layer sc-layer');
      var ctx = tableCtx(kitCtx(id, demo.state, redraw, layer), id, tableTpl);
      var shell = H.webApp.make(ctx, H.preview.webAppOf(id).shell);
      box.appendChild(shellApp(ctx, shell, false));
      box.appendChild(layer);
    });
  }

  /* ---------- data tables ---------- */

  var ROWS = [
    { id: 'a', who: 0, status: 'paid', amount: 1250, day: 2 },
    { id: 'b', who: 1, status: 'pending', amount: 480, day: 5 },
    { id: 'c', who: 2, status: 'paid', amount: 990, day: 1 },
    { id: 'd', who: 3, status: 'late', amount: 2300, day: 9 },
    { id: 'e', who: 4, status: 'paid', amount: 175, day: 12 },
    { id: 'f', who: 5, status: 'pending', amount: 640, day: 7 },
    { id: 'g', who: 6, status: 'paid', amount: 3150, day: 15 }
  ];
  // The sample table's words.
  function tableWords() {
    return {
      caption: t('gallery.table.demo.caption'),
      bulk: t('gallery.table.demo.bulk'),
      selected: function (n) {
        return t('gallery.table.demo.selected', { n: n });
      },
      archive: t('gallery.table.demo.archive'),
      restore: t('gallery.table.demo.restore'),
      colWho: t('gallery.table.demo.colWho'),
      colStatus: t('gallery.table.demo.colStatus'),
      colDate: t('gallery.table.demo.colDate'),
      colAmount: t('gallery.table.demo.colAmount'),
      who: [
        t('gallery.table.demo.whoSara'),
        t('gallery.table.demo.whoKhalid'),
        t('gallery.table.demo.whoMona'),
        t('gallery.table.demo.whoFahd'),
        t('gallery.table.demo.whoNoura'),
        t('gallery.table.demo.whoOmar'),
        t('gallery.table.demo.whoLama')
      ],
      status: {
        paid: t('gallery.table.demo.statusPaid'),
        pending: t('gallery.table.demo.statusPending'),
        late: t('gallery.table.demo.statusLate')
      },
      filters: t('gallery.table.demo.filters'),
      search: t('gallery.table.demo.search'),
      emptyTitle: t('gallery.table.demo.emptyTitle'),
      emptyBody: t('gallery.table.demo.emptyBody'),
      pages: t('gallery.table.demo.pages')
    };
  }

  // A card: the template's recipe, filled with sample words.
  function drawTableCard(host, identity) {
    var tpl = H.library.find('data-table', host.getAttribute('data-table-template'));
    var root = host.shadowRoot || host.attachShadow({ mode: 'open' });
    var box = stage(root, identity, 'ws-recipe', tpl && tpl.recipe ? recipeCss('data-table', tpl.id) : '');
    box.setAttribute('inert', '');
    if (!tpl || !tpl.recipe) return;
    var tw = tableWords();
    var ctx = kitCtx(identity, {}, null, null);
    var money = ctx.moneyText;
    box.appendChild(
      H.preview.fromRecipe(tpl.recipe, {
        bulk: tw.bulk,
        selected: tw.selected(ctx.num(1)),
        action: tw.archive,
        name: tw.colWho,
        status: tw.colStatus,
        amount: tw.colAmount,
        aname: tw.who[0],
        astatus: tw.status.paid,
        aamount: money(1250),
        bname: tw.who[1],
        bstatus: tw.status.pending,
        bamount: money(480),
        cname: tw.who[2],
        cstatus: tw.status.paid,
        camount: money(990),
        emptyTitle: tw.emptyTitle,
        emptyBody: tw.emptyBody,
        pages: tw.pages,
        pone: ctx.num(1),
        ptwo: ctx.num(2),
        pthree: ctx.num(3)
      })
    );
  }

  var tableDemo = { state: {}, show: 'rows', width: 'wide' };
  function drawTableLive(host, identity) {
    liveRoot(host, function (root, redraw) {
      var id = H.state.identity();
      var chosen = chosenOf(id, 'data-table', 'table');
      var tpl = H.library.find('data-table', chosen) || H.library.find('data-table', H.resolve.DEFAULTS['data-table']);
      var tw = tableWords();
      var box = stage(root, id, 'ws-table', recipeCss('data-table', chosen));
      box.setAttribute('data-width', tableDemo.width);
      var ctx = kitCtx(id, tableDemo.state, redraw, null);
      var S = tableDemo.state;
      if (!S.gone) S.gone = [];
      var base = new Date(2026, 11, 1);
      var rows = ROWS.filter(function (r) {
        return S.gone.indexOf(r.id) === -1;
      });
      box.appendChild(
        H.webApp.table(
          ctx,
          {
            k: 'tdemo',
            caption: tw.caption,
            columns: [
              {
                id: 'who',
                label: tw.colWho,
                sortable: true,
                value: function (r) {
                  return tw.who[r.who];
                }
              },
              {
                id: 'status',
                label: tw.colStatus,
                value: function (r) {
                  return tw.status[r.status];
                }
              },
              {
                id: 'day',
                label: tw.colDate,
                type: 'date',
                sortable: true,
                value: function (r) {
                  return new Date(base.getFullYear(), base.getMonth(), r.day);
                }
              },
              { id: 'amount', label: tw.colAmount, type: 'money', sortable: true, align: 'end' }
            ],
            rows: tableDemo.show === 'empty' ? [] : rows,
            sort: { col: 'day', dir: 'desc' },
            filters: [
              {
                id: 'paid',
                label: tw.status.paid,
                test: function (r) {
                  return r.status === 'paid';
                }
              },
              {
                id: 'pending',
                label: tw.status.pending,
                test: function (r) {
                  return r.status !== 'paid';
                }
              }
            ],
            filterLabel: tw.filters,
            search: {
              label: tw.search,
              text: function (r) {
                return tw.who[r.who] + ' ' + tw.status[r.status];
              }
            },
            select: true,
            bulk: [
              {
                id: 'archive',
                label: tw.archive,
                run: function (ids) {
                  ctx.set(function (s) {
                    s.gone = s.gone.concat(ids);
                  });
                }
              }
            ],
            pageSize: 5,
            loading: tableDemo.show === 'loading',
            empty: {
              title: tw.emptyTitle,
              body: tw.emptyBody,
              action: (function () {
                var b = el('button', 'wa-btn', tw.restore);
                b.type = 'button';
                b.setAttribute('data-k', 'tdemo-restore');
                b.addEventListener('click', function () {
                  tableDemo.show = 'rows';
                  ctx.set(function (s) {
                    s.gone = [];
                    s['table-tdemo'] = {};
                  });
                  var panel = host.closest('.g-panel');
                  if (panel) markTable(panel);
                });
                return b;
              })()
            }
          },
          tpl
        )
      );
    });
  }

  /* ---------- the parts ---------- */

  var shown = {};
  function drawShell(panel, identity) {
    Array.prototype.forEach.call(panel.querySelectorAll('[data-ws-template]'), function (host) {
      drawShellCard(host, identity);
    });
    var shell = H.preview.webAppOf(identity).shell;
    var older = panel.querySelector('[data-ws-older]');
    if (older) older.hidden = shell.present;
    SHELL_ROWS.forEach(function (r) {
      Array.prototype.forEach.call(panel.querySelectorAll('[data-wshell-' + r.id + ']'), function (b) {
        H.choice.mark(b, b.getAttribute('data-wshell-' + r.id) === String(shell[r.id]));
      });
    });
    var host = panel.querySelector('[data-wshell-sample]');
    if (host) drawShellLive(host, identity);
  }
  function markTable(panel) {
    Array.prototype.forEach.call(panel.querySelectorAll('[data-table-show]'), function (b) {
      H.choice.mark(b, b.getAttribute('data-table-show') === tableDemo.show);
    });
    Array.prototype.forEach.call(panel.querySelectorAll('[data-table-width]'), function (b) {
      H.choice.mark(b, b.getAttribute('data-table-width') === tableDemo.width);
    });
  }
  function drawTable(panel, identity) {
    Array.prototype.forEach.call(panel.querySelectorAll('[data-table-template]'), function (host) {
      drawTableCard(host, identity);
    });
    var older = panel.querySelector('[data-table-older]');
    if (older) older.hidden = !!(identity.extensions.components || {}).table;
    markTable(panel);
    var host = panel.querySelector('[data-table-sample]');
    if (host) drawTableLive(host, identity);
  }
  var DRAW = { 'web-shell': drawShell, 'data-table': drawTable };
  document.addEventListener('hawiya:preview', function () {
    if (!H.state) return;
    Object.keys(shown).forEach(function (e) {
      if (shown[e] && shown[e].isConnected) DRAW[e](shown[e], H.state.identity());
    });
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
  function result(ctx, key, attr) {
    var box = ctx.el('div', 'c-result');
    var title = ctx.el('p', 'c-title');
    title.setAttribute('data-i18n', key);
    title.textContent = ctx.t(key);
    title.id = 'ws-' + attr;
    box.appendChild(title);
    // A sample that works: a group named by the title, in the page's Tab order.
    var host = ctx.el('div', 'c-sample ws-sample');
    host.setAttribute(attr, '');
    host.setAttribute('role', 'group');
    host.setAttribute('aria-labelledby', title.id);
    box.appendChild(host);
    return box;
  }
  function sample(attr) {
    return function (tpl, ctx) {
      var host = ctx.el('span', 'g-sample c-sample ws-card');
      host.setAttribute(attr, tpl.id);
      host.setAttribute('aria-hidden', 'true');
      return host;
    };
  }

  H.galleryParts['web-shell'] = {
    setPart: setPart,
    sample: sample('data-ws-template'),
    // A card sets the template, its adjustments cleared.
    pick: function (c, tpl) {
      c.selections['web-shell'] = { template: tpl.id };
    },
    after: function (ctx) {
      var box = ctx.el('div', 'c-custom');
      box.appendChild(note(ctx, NOTES['web-shell'].older.key, 'data-ws-older'));
      var rows = ctx.el('div', 'i-settings ws-settings');
      SHELL_ROWS.forEach(function (def) {
        var r = H.gallery.segment(ctx, {
          key: def.key,
          items: def.items,
          attr: 'data-wshell-' + def.id,
          pick: function (v) {
            ctx.change(
              function (c) {
                setPart(c, 'web-shell', def.id, v, H.state.identity());
              },
              ['web-shell']
            );
          }
        });
        r.setAttribute('data-ws-part', def.id);
        rows.appendChild(r);
      });
      box.appendChild(rows);
      box.appendChild(result(ctx, NOTES['web-shell'].sample.key, 'data-wshell-sample'));
      box.appendChild(note(ctx, NOTES['web-shell'].note.key));
      return box;
    },
    update: function (panel, ctx) {
      shown['web-shell'] = panel;
      drawShell(panel, ctx.identity);
    },
    // For the tests: the live app's state.
    demo: demo
  };

  H.galleryParts['data-table'] = {
    sample: sample('data-table-template'),
    after: function (ctx) {
      var box = ctx.el('div', 'c-custom');
      box.appendChild(note(ctx, NOTES['data-table'].older.key, 'data-table-older'));
      var rows = ctx.el('div', 'i-settings ws-settings');
      [
        { key: 'gallery.table.show', items: TABLE_SHOW, attr: 'data-table-show', part: 'show' },
        { key: 'gallery.table.width', items: TABLE_WIDTH, attr: 'data-table-width', part: 'width' }
      ].forEach(function (d) {
        var r = H.gallery.segment(ctx, {
          key: d.key,
          items: d.items,
          attr: d.attr,
          pick: function (v) {
            tableDemo[d.part] = v;
            var panel = r.closest('.g-panel') || document;
            markTable(panel);
            var host = panel.querySelector('[data-table-sample]');
            if (host) drawTableLive(host, H.state.identity());
          }
        });
        rows.appendChild(r);
      });
      box.appendChild(rows);
      box.appendChild(result(ctx, NOTES['data-table'].sample.key, 'data-table-sample'));
      box.appendChild(note(ctx, NOTES['data-table'].note.key));
      return box;
    },
    update: function (panel, ctx) {
      shown['data-table'] = panel;
      drawTable(panel, ctx.identity);
    },
    // For the tests: the live table's state.
    demo: tableDemo
  };
})();
