/*
 * The pack for the chosen project type (catalog plan, phase 1, 2026-12-07). Builds from today's pack showed that a
 * store's description and DESIGN.md also carried the mobile app, desktop app and browser extension parts, which the
 * builder then had to ignore. Once the user chooses a type, the pack keeps only the parts that type uses.
 * Browser: window.Hawiya.scope; Node: require.
 *
 *   forType(identity, chosen) -> the identity itself when chosen is not true (no type chosen: every part, as before),
 *                                else a copy without the parts the identity's project type does not use: their
 *                                extensions, their components, their selections and their autoFilled and leaveToAI
 *                                entries. The colors, fonts, sizes and the rest of the look are never dropped.
 *   uses(type, group)         -> whether a project type uses a group of parts (GROUPS below).
 *
 * The result is still a valid identity: every part dropped here is optional, as identities made before it had none.
 */
(function (root, factory) {
  if (typeof module === 'object' && module && module.exports) module.exports = factory();
  else {
    root.Hawiya = root.Hawiya || {};
    root.Hawiya.scope = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var hasOwn = Function.prototype.call.bind(Object.prototype.hasOwnProperty);

  function blueprints() {
    if (typeof module === 'object' && module && module.exports) return require('./blueprints.js');
    var H = (typeof self !== 'undefined' ? self : this).Hawiya;
    return H && H.blueprints;
  }

  // Each group: its elements (selections, autoFilled, leaveToAI), its extensions and its components.
  var GROUPS = {
    site: {
      elements: ['header', 'footer', 'site-extras', 'hero', 'sections', 'commerce'],
      extensions: ['site'],
      components: ['header', 'footer']
    },
    app: { elements: ['mobile-shell', 'app-icon', 'app-flows'], extensions: ['app'], components: [] },
    webApp: { elements: ['web-shell', 'data-table'], extensions: ['webApp'], components: ['table'] },
    desktopApp: { elements: ['desktop-shell'], extensions: ['desktopApp'], components: [] },
    browserExt: { elements: ['ext-shell', 'ext-pages'], extensions: ['browserExt'], components: [] },
    chart: { elements: ['chart-colors', 'charts', 'kpi'], extensions: ['chart'], components: ['kpi'] },
    account: { elements: ['account'], extensions: ['account'], components: [] },
    // The screens and features of a kind of project (blueprints.js): websites, web apps, dashboards and mobile apps have
    // domains.
    // A domain chosen for another type (the type changed after) is left out too.
    blueprint: { elements: [], extensions: ['blueprint'], components: [] }
  };

  // The groups each project type uses. A website or a landing page has no charts and no app shell; a landing page
  // and a single HTML page have no account screens; an app of any kind has its own shell and no website header.
  var USES = {
    website: ['site', 'account', 'blueprint'],
    landing: ['site'],
    'html-page': ['site'],
    'web-app': ['webApp', 'chart', 'account', 'blueprint'],
    dashboard: ['webApp', 'chart', 'account', 'blueprint'],
    'mobile-app': ['app', 'chart', 'account', 'blueprint'],
    // A tablet app is drawn with the phone app's kit, wide (catalog plan, phase 7).
    'tablet-app': ['app', 'chart', 'account', 'blueprint'],
    // A point of sale or a kiosk runs one app full screen on a touch screen: no phone or web app shell (catalog plan,
    // phase 7).
    'pos-kiosk': ['chart', 'account', 'blueprint'],
    'desktop-app': ['desktopApp', 'chart', 'account'],
    'browser-extension': ['browserExt'],
    // An email has no shell, no charts, no account screens and no domains: its pack keeps the look and adds the five
    // ready emails (catalog plan, phase 7).
    email: []
  };

  function uses(type, group) {
    if (!hasOwn(USES, type)) return true; // a type this file does not know keeps everything
    return USES[type].indexOf(group) !== -1;
  }

  function forType(identity, chosen) {
    if (chosen !== true || !identity || typeof identity !== 'object') return identity;
    var type = identity.project && identity.project.type;
    if (!hasOwn(USES, type)) return identity;
    var out = JSON.parse(JSON.stringify(identity));
    var ext = out.extensions || {};
    var drop = {};
    Object.keys(GROUPS).forEach(function (name) {
      if (uses(type, name)) return;
      var g = GROUPS[name];
      g.extensions.forEach(function (k) {
        delete ext[k];
      });
      g.components.forEach(function (k) {
        if (ext.components) delete ext.components[k];
      });
      g.elements.forEach(function (e) {
        drop[e] = true;
        if (out.selections) delete out.selections[e];
      });
    });
    // A domain this type is not offered (the user changed the type after choosing it).
    var bp = ext.blueprint && blueprints();
    var domain = bp && bp.info(ext.blueprint.domain);
    if (ext.blueprint && domain && domain.types.indexOf(type) === -1) delete ext.blueprint;
    ['autoFilled', 'leaveToAI'].forEach(function (k) {
      if (Array.isArray(out[k]))
        out[k] = out[k].filter(function (e) {
          return !hasOwn(drop, e);
        });
    });
    return out;
  }

  return { GROUPS: GROUPS, USES: USES, uses: uses, forType: forType };
});
