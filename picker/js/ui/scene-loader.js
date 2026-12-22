/*
 * The examples load when they are opened (catalog plan, phase 1, 2026-12-07). The page used to load all 38 example
 * files at the start (about 7 MB of the 10.5 MB of scripts) while it shows one at a time: on a slow phone network it
 * took 16 seconds to be ready. Each example's own file loads the first time it is shown, or as soon as the pointer or
 * the keyboard reaches its key. Since phase 6, batch 3, the kits an example draws with (the device frames, the app,
 * web app, desktop and extension kits, the website pieces: loader.js) load with it, before it; only the identity
 * layouts still load with the page.
 * Browser only: loads after loader.js, before preview.js and project-type.js.
 *
 *   H.sceneLoader.known(name)   -> true for an example that is loaded or can be loaded
 *   H.sceneLoader.ready(name)   -> true when its file is loaded (H.scenes[name] is there)
 *   H.sceneLoader.ensure(name)  -> a promise of H.scenes[name], loading its kits and its file once (a failed load can
 *                                 be tried again)
 *   H.sceneLoader.needs(name)   -> the kits it draws with (H.load.GROUPS names)
 *   H.sceneLoader.names()       -> every example that loads this way
 *   H.sceneLoader.ensureAll()   -> a promise that every one of them is loaded (the tests that draw them all)
 */
(function () {
  'use strict';

  var H = (window.Hawiya = window.Hawiya || {});
  H.scenes = H.scenes || {};
  var hasOwn = Function.prototype.call.bind(Object.prototype.hasOwnProperty);

  // Each example and its file in scenes/ (one file can hold two examples: the account screens on the web and in the
  // phone).
  var FILES = {};
  [
    'landing',
    'site',
    'dashboard',
    'app',
    'form',
    'mobile',
    'desktop',
    'extension',
    'store',
    'blog',
    'promo',
    'course',
    'event',
    'launch',
    'chat',
    'mail',
    'analytics',
    'finance',
    'sales',
    'servers',
    'wallet',
    'delivery',
    'fitness',
    'travel',
    'calendar',
    'music',
    'files',
    'photos',
    'passwords',
    'translate',
    'blocker',
    'tabs',
    'pricewatch',
    'account',
    'operations',
    'app-flows',
    'workspace',
    'pattern',
    'tablet-notes',
    'tablet-mail',
    'tablet-lessons',
    'tablet-clinic',
    'tablet-sales',
    'pos-cafe',
    'pos-retail',
    'pos-tables',
    'kiosk-order',
    'kiosk-checkin',
    'email-welcome',
    'email-order',
    'email-invoice',
    'email-reset',
    'email-newsletter'
  ].forEach(function (name) {
    FILES[name] = name;
  });
  FILES['account-mobile'] = 'account';
  // A screen pattern's form, in a phone or as a page (the «Screens» panel, catalog plan phase 3).
  FILES['pattern-phone'] = 'pattern';

  // The kits each example's file draws with (loader.js groups). tests/scene-loader.test.js reads every file and
  // checks this list against what it calls (ctx.app, ctx.phone, ctx.header…); an example not listed needs none.
  var NEEDS = {
    landing: ['web'],
    site: ['web', 'pages'],
    store: ['web', 'pages'],
    blog: ['web', 'pages'],
    course: ['web'],
    event: ['web'],
    launch: ['web', 'story'],
    promo: ['web', 'story', 'devices'],
    app: ['webapp'],
    chat: ['webapp'],
    mail: ['webapp'],
    workspace: ['webapp'],
    account: ['app'],
    'app-flows': ['app'],
    mobile: ['app'],
    delivery: ['app'],
    fitness: ['app'],
    travel: ['app'],
    wallet: ['app'],
    'tablet-notes': ['tablet'],
    'tablet-mail': ['tablet'],
    'tablet-lessons': ['tablet'],
    'tablet-clinic': ['tablet'],
    'tablet-sales': ['tablet'],
    'pos-cafe': ['pos'],
    'pos-retail': ['pos'],
    'pos-tables': ['pos'],
    'kiosk-order': ['pos'],
    'kiosk-checkin': ['pos'],
    'email-welcome': ['email'],
    'email-order': ['email'],
    'email-invoice': ['email'],
    'email-reset': ['email'],
    'email-newsletter': ['email'],
    desktop: ['desk'],
    calendar: ['desk'],
    music: ['desk'],
    files: ['desk'],
    photos: ['desk'],
    extension: ['ext'],
    blocker: ['ext'],
    tabs: ['ext'],
    pricewatch: ['ext'],
    passwords: ['ext'],
    translate: ['ext'],
    pattern: ['devices']
  };
  function needs(name) {
    var file = FILES[name];
    return hasOwn(NEEDS, file) ? NEEDS[file].slice() : [];
  }

  function ready(name) {
    return hasOwn(H.scenes, name) && !!H.scenes[name];
  }
  function known(name) {
    return ready(name) || hasOwn(FILES, name);
  }

  function ensure(name) {
    if (ready(name)) return Promise.resolve(H.scenes[name]);
    if (!hasOwn(FILES, name)) return Promise.reject(new Error('Hawiya.sceneLoader: no example ' + name));
    var src = 'scenes/' + FILES[name] + '.js';
    // Its kits and its file download together; the kits run first (loader.js).
    return H.load.files(needs(name).concat([src])).then(function () {
      if (!ready(name)) throw new Error('Hawiya.sceneLoader: ' + src + ' has no example ' + name);
      return H.scenes[name];
    });
  }

  // The pointer or the keyboard on an example's key: its file starts loading before the press.
  function early(e) {
    var key = e.target && e.target.closest ? e.target.closest('[data-preview-scene]') : null;
    var name = key && key.getAttribute('data-preview-scene');
    if (name && !ready(name) && hasOwn(FILES, name)) ensure(name).catch(function () {});
  }
  document.addEventListener('pointerover', early, { passive: true });
  document.addEventListener('focusin', early);

  function names() {
    return Object.keys(FILES);
  }
  function ensureAll() {
    return Promise.all(names().map(ensure));
  }

  H.sceneLoader = { known: known, ready: ready, ensure: ensure, needs: needs, names: names, ensureAll: ensureAll };
})();
