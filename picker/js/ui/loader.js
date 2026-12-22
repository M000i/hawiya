/*
 * Load only what's needed (catalog plan, phase 6, batch 3). The page used to load every kit the examples draw with
 * (the phone, computer and extension frames, the app, web app, desktop and extension kits, the website pieces), the
 * panels of every project type and the tools that make the pack, while a visitor sees one example of one type and
 * may never open the pack. Those files now load the first time they are needed:
 *   - an example's kits with the example (scene-loader.js knows which example needs which);
 *   - a type's panel (the app shell, the web app shell and tables, the desktop shell, the extension's look and
 *     pages, the charts) when the panel is opened (gallery.js);
 *   - the pack's tools when the Pack step is reached, or as soon as the pointer or the keyboard is on its key
 *     (dock.js).
 * Files load in parallel and run in the order given; a file loads once, and one that failed can be tried again.
 * Browser only: loads before scene-loader.js, gallery.js and dock.js.
 *
 *   H.load.files(list)  -> a promise that every file is loaded; list holds group names (GROUPS) and file paths
 *   H.load.group(name)  -> the same for one group
 *   H.load.part(id)     -> the same for an element's panel and what it draws with (PARTS); at once if it has none
 *   H.load.loaded(src)  -> true once that file is loaded
 *   H.load.GROUPS, H.load.PARTS  the lists, for the tests
 */
(function () {
  'use strict';

  var H = (window.Hawiya = window.Hawiya || {});
  var hasOwn = Function.prototype.call.bind(Object.prototype.hasOwnProperty);

  var GROUPS = {
    // The device frames (an iPhone, an Android phone, a computer and its windows, a browser), and the kits drawn in
    // them.
    devices: ['scenes/devices.js'],
    app: ['js/core/moments.js', 'scenes/devices.js', 'scenes/app-kit.js'],
    tablet: ['js/core/moments.js', 'scenes/devices.js', 'scenes/app-kit.js', 'scenes/tablet-kit.js'],
    pos: ['scenes/devices.js', 'scenes/pos-kit.js'],
    desk: ['scenes/devices.js', 'scenes/desktop-kit.js'],
    ext: ['scenes/devices.js', 'scenes/ext-kit.js'],
    email: ['scenes/devices.js', 'scenes/email-kit.js'],
    webapp: ['scenes/webapp-kit.js'],
    // The website kit: header, footer and extras, the ready sections, the store and payment pieces (with the brands
    // of the payment and delivery companies).
    web: ['js/core/brands.js', 'scenes/web.js', 'scenes/blocks.js', 'scenes/shop.js'],
    // The scroll story, only with the examples that show one (phase 9).
    story: ['scenes/story.js'],
    // From page to page, only with the examples that have pages of their own (phase 9).
    pages: ['scenes/pages.js'],
    // What makes the pack and the description: the files for each platform, the pack, the zip, the text.
    pack: [
      'js/core/moments.js',
      'js/core/site-motion.js',
      'js/core/native.js',
      'js/core/email.js',
      'js/core/bundle.js',
      'js/core/zip.js',
      'js/core/export-format.js',
      'js/core/describe.js',
      'js/core/scope.js',
      'js/ui/export.js',
      'js/ui/describe-ui.js'
    ]
  };

  // An element's panel (gallery.js) and what its samples draw with.
  var APP = ['app', 'js/ui/elements/app.js'];
  var WEBAPP = ['webapp', 'js/ui/elements/webapp.js'];
  var EXT = ['ext', 'js/ui/elements/extension.js'];
  var CHARTS = ['js/ui/elements/charts.js'];
  var PARTS = {
    'mobile-shell': APP,
    'app-icon': APP,
    'app-flows': APP,
    'web-shell': WEBAPP,
    'data-table': WEBAPP,
    'desktop-shell': ['desk', 'js/ui/elements/desktop.js'],
    'ext-shell': EXT,
    'ext-pages': EXT,
    'chart-colors': CHARTS,
    charts: CHARTS,
    kpi: CHARTS
  };

  var loading = {}; // src -> promise
  var done = {}; // src -> true

  function script(src) {
    if (!loading[src])
      loading[src] = new Promise(function (resolve, reject) {
        var s = document.createElement('script');
        s.src = src;
        s.async = false; // downloads at once, runs in the order added: a kit before what draws with it
        s.onload = function () {
          done[src] = true;
          resolve();
        };
        s.onerror = function () {
          delete loading[src];
          s.remove();
          reject(new Error('Hawiya.load: could not load ' + src));
        };
        document.head.appendChild(s);
      });
    return loading[src];
  }

  function expand(list, out) {
    (list || []).forEach(function (item) {
      if (hasOwn(GROUPS, item)) expand(GROUPS[item], out);
      else if (out.indexOf(item) < 0) out.push(item);
    });
    return out;
  }

  function files(list) {
    var all = expand(list, []).filter(function (src) {
      return !done[src];
    });
    if (!all.length) return Promise.resolve();
    return Promise.all(all.map(script)).then(function () {});
  }

  H.load = {
    files: files,
    group: function (name) {
      if (!hasOwn(GROUPS, name)) return Promise.reject(new Error('Hawiya.load: no group ' + name));
      return files([name]);
    },
    part: function (id) {
      return files(hasOwn(PARTS, id) ? PARTS[id] : []);
    },
    loaded: function (src) {
      return !!done[src];
    },
    GROUPS: GROUPS,
    PARTS: PARTS
  };
})();
