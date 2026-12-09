/*
 * «Project type» (owner's request, 2026-11-30): what the user builds (a website, a web app, a mobile app, a desktop
 * app, a browser extension, ...). The choice is the identity's project type (choices.project.type); «Not decided
 * yet» leaves it unset (the identity then names its default, web-app, but nothing says the user chose it).
 * The preview shows the examples of the chosen type (five or more each) and the identity layout when available.
 * «Not decided» shows one regular example of each kind. Opening the page or choosing a type shows its first example.
 * An identity change keeps the current example. If a type change makes it unavailable, use a regular example.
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
    { value: 'tablet-app', key: 'projectType.tabletApp' },
    { value: 'pos-kiosk', key: 'projectType.posKiosk' },
    { value: 'desktop-app', key: 'projectType.desktopApp' },
    { value: 'browser-extension', key: 'projectType.browserExtension' },
    { value: 'email', key: 'projectType.email' }
  ];
  // The preview examples of each type, five or more (owner, 2026-11-30: «every project type at least 5 examples»);
  // the first is shown when the type is chosen. The account screens (add-ons batch 3) come sixth: on the web for
  // websites and web apps, in the iPhone for mobile apps; the operations centre (add-ons batch 4) is the sixth
  // dashboard; the core app screens (add-ons batch 6) are the seventh mobile app; the team's workspace (add-ons batch 7)
  // is the seventh web app; the price tracker (add-ons batch 8) is the sixth browser extension. A type's own examples
  // are named by what they are (Tasks, Wallet); a shared one keeps its general name (Landing page, Form). The tablet
  // apps (catalog plan, phase 7) are five of their own, in an iPad or an Android tablet; so are the points of sale and
  // kiosks (three on the counter's screen, two in a kiosk).
  var SCENES = {
    website: ['site', 'store', 'blog', 'landing', 'form', 'account'],
    landing: ['landing', 'promo', 'course', 'event', 'launch'],
    'web-app': ['app', 'chat', 'mail', 'dashboard', 'form', 'account', 'workspace'],
    dashboard: ['dashboard', 'analytics', 'finance', 'sales', 'servers', 'operations'],
    'html-page': ['landing', 'promo', 'course', 'event', 'launch'],
    'mobile-app': ['mobile', 'wallet', 'delivery', 'fitness', 'travel', 'account-mobile', 'app-flows'],
    'tablet-app': ['tablet-notes', 'tablet-mail', 'tablet-lessons', 'tablet-clinic', 'tablet-sales'],
    'pos-kiosk': ['pos-cafe', 'pos-retail', 'pos-tables', 'kiosk-order', 'kiosk-checkin'],
    'desktop-app': ['desktop', 'calendar', 'music', 'files', 'photos'],
    'browser-extension': ['extension', 'passwords', 'translate', 'blocker', 'tabs', 'pricewatch'],
    // Emails (catalog plan, phase 7): five of their own, in a mail app on a computer or a phone.
    email: ['email-welcome', 'email-order', 'email-invoice', 'email-reset', 'email-newsletter']
  };
  // Shown while no type is chosen: one example of each kind, as before.
  var LEAD = [
    'site',
    'landing',
    'app',
    'dashboard',
    'form',
    'mobile',
    'tablet-notes',
    'pos-cafe',
    'desktop',
    'extension',
    'email-welcome'
  ];
  // The general names of the lead examples, and their own names among their type's examples.
  var NAMES = [
    { scene: 'site', key: 'preview.scene.site' },
    { scene: 'landing', key: 'preview.scene.landing' },
    { scene: 'app', key: 'preview.scene.app' },
    { scene: 'dashboard', key: 'preview.scene.dashboard' },
    { scene: 'form', key: 'preview.scene.form' },
    { scene: 'mobile', key: 'preview.scene.mobile' },
    { scene: 'tablet-notes', key: 'preview.scene.tablet' },
    { scene: 'pos-cafe', key: 'preview.scene.pos' },
    { scene: 'desktop', key: 'preview.scene.desktop' },
    { scene: 'extension', key: 'preview.scene.extension' },
    { scene: 'email-welcome', key: 'preview.scene.email' },
    // The account screens, the operations centre, the core app screens and the workspace are never a lead example:
    // their name is the same wherever they show.
    { scene: 'account', key: 'preview.example.account' },
    { scene: 'account-mobile', key: 'preview.example.accountMobile' },
    { scene: 'operations', key: 'preview.example.operations' },
    { scene: 'app-flows', key: 'preview.example.appFlows' },
    { scene: 'workspace', key: 'preview.example.workspace' },
    { scene: 'pricewatch', key: 'preview.example.pricewatch' }
  ];
  var OWN = [
    { scene: 'site', key: 'preview.example.site' },
    { scene: 'landing', key: 'preview.example.landing' },
    { scene: 'app', key: 'preview.example.app' },
    { scene: 'dashboard', key: 'preview.example.dashboard' },
    { scene: 'mobile', key: 'preview.example.mobile' },
    { scene: 'tablet-notes', key: 'preview.example.tabletNotes' },
    { scene: 'tablet-mail', key: 'preview.example.tabletMail' },
    { scene: 'tablet-lessons', key: 'preview.example.tabletLessons' },
    { scene: 'tablet-clinic', key: 'preview.example.tabletClinic' },
    { scene: 'tablet-sales', key: 'preview.example.tabletSales' },
    { scene: 'pos-cafe', key: 'preview.example.posCafe' },
    { scene: 'pos-retail', key: 'preview.example.posRetail' },
    { scene: 'pos-tables', key: 'preview.example.posTables' },
    { scene: 'kiosk-order', key: 'preview.example.kioskOrder' },
    { scene: 'kiosk-checkin', key: 'preview.example.kioskCheckin' },
    { scene: 'email-welcome', key: 'preview.example.emailWelcome' },
    { scene: 'email-order', key: 'preview.example.emailOrder' },
    { scene: 'email-invoice', key: 'preview.example.emailInvoice' },
    { scene: 'email-reset', key: 'preview.example.emailReset' },
    { scene: 'email-newsletter', key: 'preview.example.emailNewsletter' },
    { scene: 'desktop', key: 'preview.example.desktop' },
    { scene: 'extension', key: 'preview.example.extension' },
    { scene: 'account', key: 'preview.example.account' },
    { scene: 'account-mobile', key: 'preview.example.accountMobile' },
    { scene: 'operations', key: 'preview.example.operations' },
    { scene: 'app-flows', key: 'preview.example.appFlows' },
    { scene: 'workspace', key: 'preview.example.workspace' },
    { scene: 'pricewatch', key: 'preview.example.pricewatch' }
  ];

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

  // The name a lead example's key shows: its own name first among its type's examples, else its general name.
  function nameOf(scene, type) {
    function find(list) {
      return list.filter(function (x) {
        return x.scene === scene;
      })[0];
    }
    var general = find(NAMES);
    if (!general) return null;
    var own = type && SCENES[type] && SCENES[type][0] === scene ? find(OWN) : null;
    return (own || general).key;
  }

  function sync() {
    var type = chosen();
    // A stored type the list does not offer (html-page) shows as «not decided»; its examples still apply.
    select.value = OPTIONS.some(function (o) {
      return o.value === type;
    })
      ? type
      : '';
    var examples = scenesFor(type) || LEAD;
    var shown = examples;
    var layout = H.state.choices().layout;
    var layoutScene = H.scenes && H.scenes['identity-layout'];
    if (layout && layoutScene && layoutScene.has(layout.id)) shown = ['identity-layout'].concat(shown);
    var bar = document.querySelector('.seg-scenes');
    Array.prototype.forEach.call(document.querySelectorAll('[data-preview-scene]'), function (b) {
      var name = b.getAttribute('data-preview-scene');
      // An example that is not loaded (yet) has no key.
      b.hidden =
        shown.indexOf(name) === -1 ||
        !(H.sceneLoader ? H.sceneLoader.known(name) : H.scenes && Object.prototype.hasOwnProperty.call(H.scenes, name));
      var k = nameOf(name, type);
      if (k && b.getAttribute('data-i18n') !== k) {
        b.setAttribute('data-i18n', k);
        b.textContent = t(k);
      }
    });
    // The keys stand in the type's order.
    if (bar)
      shown.forEach(function (name) {
        var b = bar.querySelector('[data-preview-scene="' + name + '"]');
        if (b) bar.appendChild(b);
      });
    if (shown.indexOf(H.preview.scene()) === -1) H.preview.setScene(examples[0]);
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
  H.projectType = { options: OPTIONS, pick: pick, chosen: chosen, scenes: scenesFor };

  function boot() {
    H.state.whenReady(init);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
