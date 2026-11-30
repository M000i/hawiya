/*
 * «Project type» (owner's request, 2026-11-30): what the user builds (a website, a web app, a mobile app, a desktop
 * app, a browser extension, ...). The choice is the identity's project type (choices.project.type); «Not decided
 * yet» leaves it unset (the identity then names its default, web-app, but nothing says the user chose it).
 * The preview shows only the examples of the chosen type: the other scene keys are hidden. Opening the page and
 * choosing a type (here or in the welcome question) show its first example; other changes (a ready identity) move the
 * scene on screen to that first example only when the scene is not one of its examples. Not decided: every example,
 * as before.
 * One compact list (a native select) at the top, so the ready identities stay on the first screen.
 * Browser only: loads after state.js, preview.js and app.js (the scene keys are wired there).
 */
(function () {
  'use strict';

  var H = window.Hawiya;
  var t = H.i18n.t;

  var OPTIONS = [
    { value: '', key: 'projectType.any' },
    { value: 'website', key: 'projectType.website' },
    { value: 'landing', key: 'projectType.landing' },
    { value: 'web-app', key: 'projectType.webApp' },
    { value: 'dashboard', key: 'projectType.dashboard' },
    { value: 'mobile-app', key: 'projectType.mobileApp' },
    { value: 'desktop-app', key: 'projectType.desktopApp' },
    { value: 'browser-extension', key: 'projectType.browserExtension' }
  ];
  // The preview examples of each type (scene names, the first is shown when the type is chosen).
  var SCENES = {
    website: ['site', 'landing', 'form'],
    landing: ['landing'],
    'web-app': ['app', 'dashboard', 'form'],
    dashboard: ['dashboard'],
    'html-page': ['landing'],
    'mobile-app': ['mobile'],
    'desktop-app': ['desktop'],
    'browser-extension': ['extension']
  };

  var select = null;

  // The chosen type, or '' while the user has not chosen one.
  function chosen() {
    var c = H.state.choices();
    return c.project && typeof c.project.type === 'string' ? c.project.type : '';
  }

  function pick(value) {
    H.state.change(function (c) {
      c.project = c.project || {};
      if (value) c.project.type = value;
      else delete c.project.type;
    }, 'auto');
    openFirst(value);
  }

  // The type's own example first (owner, 2026-11-30: «Website» opened on the landing page, not on the site).
  function openFirst(type) {
    var list = scenesFor(type);
    if (list && H.preview.scene() !== list[0]) H.preview.setScene(list[0]);
  }

  function scenesFor(type) {
    return type && Object.prototype.hasOwnProperty.call(SCENES, type) ? SCENES[type] : null;
  }

  function sync() {
    var type = chosen();
    // A stored type the list does not offer (html-page) shows as «not decided»; its examples still apply.
    select.value = OPTIONS.some(function (o) {
      return o.value === type;
    })
      ? type
      : '';
    var allowed = scenesFor(type);
    Array.prototype.forEach.call(document.querySelectorAll('[data-preview-scene]'), function (b) {
      b.hidden = !!allowed && allowed.indexOf(b.getAttribute('data-preview-scene')) === -1;
    });
    if (allowed && allowed.indexOf(H.preview.scene()) === -1) H.preview.setScene(allowed[0]);
  }

  function init() {
    select = document.getElementById('project-type');
    if (!select) return;
    OPTIONS.forEach(function (o) {
      var option = document.createElement('option');
      option.value = o.value;
      option.setAttribute('data-i18n', o.key);
      option.textContent = t(o.key);
      select.appendChild(option);
    });
    select.addEventListener('change', function () {
      if (select.value !== chosen()) pick(select.value);
    });
    document.addEventListener('hawiya:state', sync);
    sync();
    openFirst(chosen());
  }

  // welcome.js asks the same question on the first visit, with these options and this choice.
  H.projectType = { options: OPTIONS, pick: pick, chosen: chosen };

  function boot() {
    H.state.whenReady(init);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
