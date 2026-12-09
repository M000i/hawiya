/*
 * «What are you building?» (owner's request, 2026-11-30): the first time the page opens it asks for the project
 * type before anything else, and opens the page on that type's examples. The answer is the bar's «Project type»
 * choice (project-type.js), which stays where it is to change it later; «Not decided yet» opens every example.
 *
 * It asks once. Any answer (a type, «Not decided yet», Esc) leaves a mark in the browser (hawiya.welcome), and a
 * page whose draft already holds a chosen type never asks. Without browser storage it asks on every visit.
 * A modal <dialog>: the page behind is inert and the focus stays inside; the heading takes the focus first, so a
 * screen reader reads the question. When it closes, the bar's list is brought to the eye (and takes the focus),
 * so the user sees where the choice lives.
 * Each type has a small drawing of what it looks like, in the current identity's color.
 * Browser only: loads after project-type.js (H.projectType) and dock.js.
 */
(function () {
  'use strict';

  var H = window.Hawiya;
  var t = H.i18n.t;
  var say = H.i18n.say;
  var MARK = 'hawiya.welcome';
  var SVG = 'http://www.w3.org/2000/svg';

  // The line under each name (the names are the bar list's, projectType.*), in the order the cards show.
  var NOTES = [
    { value: 'website', key: 'welcome.note.website' },
    { value: 'landing', key: 'welcome.note.landing' },
    { value: 'web-app', key: 'welcome.note.webApp' },
    { value: 'dashboard', key: 'welcome.note.dashboard' },
    { value: 'mobile-app', key: 'welcome.note.mobileApp' },
    { value: 'tablet-app', key: 'welcome.note.tabletApp' },
    { value: 'pos-kiosk', key: 'welcome.note.posKiosk' },
    { value: 'desktop-app', key: 'welcome.note.desktopApp' },
    { value: 'browser-extension', key: 'welcome.note.browserExtension' },
    { value: 'email', key: 'welcome.note.email' },
    { value: '', key: 'welcome.note.any' }
  ];

  /* A small drawing of each type on a 120 × 80 grid, drawn from the reading start (it turns around in right-to-left
     text): ['r', part, x, y, width, height, corner] or ['c', part, x, y, radius]. The parts are colored by the page's
     tokens (picker.css .wf-*); "accent" is the identity's primary color. */
  var DRAWINGS = {
    website: [
      ['r', 'frame', 6, 6, 108, 68, 5],
      ['r', 'ink', 14, 14, 16, 4, 2],
      ['r', 'soft', 58, 15, 8, 2, 1],
      ['r', 'soft', 70, 15, 8, 2, 1],
      ['r', 'soft', 82, 15, 8, 2, 1],
      ['r', 'accent', 94, 13, 12, 6, 3],
      ['r', 'ink', 14, 27, 50, 5, 2],
      ['r', 'soft', 14, 36, 40, 3, 1.5],
      ['r', 'soft', 14, 42, 32, 3, 1.5],
      ['r', 'accent', 14, 50, 20, 6, 3],
      ['r', 'tint', 72, 26, 34, 30, 3],
      ['r', 'side', 14, 62, 28, 6, 2],
      ['r', 'side', 46, 62, 28, 6, 2],
      ['r', 'side', 78, 62, 28, 6, 2]
    ],
    landing: [
      ['r', 'frame', 6, 6, 108, 68, 5],
      ['r', 'ink', 14, 13, 12, 3, 1.5],
      ['r', 'accent', 92, 12, 14, 5, 2.5],
      ['r', 'tint', 50, 20, 20, 4, 2],
      ['r', 'ink', 24, 28, 72, 6, 2],
      ['r', 'soft', 34, 38, 52, 3, 1.5],
      ['r', 'soft', 40, 44, 40, 3, 1.5],
      ['r', 'accent', 44, 52, 32, 8, 4],
      ['r', 'side', 22, 66, 18, 3, 1.5],
      ['r', 'side', 51, 66, 18, 3, 1.5],
      ['r', 'side', 80, 66, 18, 3, 1.5]
    ],
    'web-app': [
      ['r', 'frame', 6, 6, 108, 68, 5],
      ['r', 'side', 7, 7, 26, 66, 4],
      ['r', 'ink', 12, 13, 14, 3, 1.5],
      ['r', 'tint', 11, 22, 18, 6, 2],
      ['r', 'soft', 12, 32, 14, 3, 1.5],
      ['r', 'soft', 12, 39, 16, 3, 1.5],
      ['r', 'soft', 12, 46, 12, 3, 1.5],
      ['r', 'ink', 40, 13, 30, 4, 2],
      ['r', 'accent', 92, 12, 16, 6, 3],
      ['r', 'field', 40, 24, 68, 8, 2],
      ['r', 'field', 40, 36, 68, 8, 2],
      ['r', 'field', 40, 48, 32, 8, 2],
      ['r', 'field', 76, 48, 32, 8, 2],
      ['r', 'accent', 40, 61, 22, 6, 3],
      ['r', 'soft', 66, 63, 14, 2.5, 1.25]
    ],
    dashboard: [
      ['r', 'frame', 6, 6, 108, 68, 5],
      ['r', 'side', 7, 7, 22, 66, 4],
      ['r', 'soft', 11, 14, 13, 3, 1.5],
      ['r', 'tint', 10, 21, 16, 5, 2],
      ['r', 'soft', 11, 30, 12, 3, 1.5],
      ['r', 'soft', 11, 37, 14, 3, 1.5],
      ['r', 'field', 34, 12, 23, 13, 2],
      ['r', 'field', 60, 12, 23, 13, 2],
      ['r', 'field', 86, 12, 22, 13, 2],
      ['r', 'soft', 37, 15, 9, 2, 1],
      ['r', 'ink', 37, 19, 13, 3.5, 1.5],
      ['r', 'soft', 63, 15, 9, 2, 1],
      ['r', 'ink', 63, 19, 11, 3.5, 1.5],
      ['r', 'soft', 89, 15, 9, 2, 1],
      ['r', 'ink', 89, 19, 14, 3.5, 1.5],
      ['r', 'field', 34, 29, 74, 39, 2],
      ['r', 'soft', 40, 54, 5, 10, 1],
      ['r', 'soft', 48, 48, 5, 16, 1],
      ['r', 'soft', 56, 52, 5, 12, 1],
      ['r', 'soft', 64, 44, 5, 20, 1],
      ['r', 'soft', 72, 49, 5, 15, 1],
      ['r', 'soft', 80, 40, 5, 24, 1],
      ['r', 'soft', 88, 45, 5, 19, 1],
      ['r', 'accent', 96, 35, 5, 29, 1]
    ],
    'mobile-app': [
      ['r', 'phone', 39, 4, 42, 72, 8],
      ['r', 'ink', 53, 8, 14, 2.5, 1.25],
      ['r', 'ink', 44, 15, 18, 4, 2],
      ['c', 'tint', 75, 17, 3],
      ['r', 'field', 44, 24, 32, 13, 3],
      ['r', 'ink', 47, 27, 15, 2.5, 1.25],
      ['r', 'side', 47, 32, 26, 2, 1],
      ['r', 'accent', 47, 32, 17, 2, 1],
      ['c', 'accent', 47.5, 43.5, 1.8],
      ['r', 'soft', 51, 42.5, 20, 2, 1],
      ['c', 'soft', 47.5, 50.5, 1.8],
      ['r', 'soft', 51, 49.5, 16, 2, 1],
      ['c', 'soft', 47.5, 57.5, 1.8],
      ['r', 'soft', 51, 56.5, 18, 2, 1],
      ['r', 'side', 41, 64, 38, 1, 0.5],
      ['c', 'accent', 50, 69.5, 2],
      ['c', 'soft', 60, 69.5, 2],
      ['c', 'soft', 70, 69.5, 2]
    ],
    // A tablet on its side: the sidebar, the list and the open item (split view).
    'tablet-app': [
      ['r', 'phone', 7, 9, 106, 62, 6],
      ['r', 'side', 11, 13, 25, 54, 3],
      ['r', 'ink', 14, 17, 13, 2.5, 1.25],
      ['r', 'accent', 14, 24, 18, 3.5, 1.75],
      ['r', 'soft', 14, 31, 15, 2, 1],
      ['r', 'soft', 14, 36, 13, 2, 1],
      ['r', 'soft', 14, 41, 16, 2, 1],
      ['r', 'field', 39, 13, 30, 54, 3],
      ['r', 'ink', 42, 17, 15, 2.5, 1.25],
      ['c', 'accent', 44, 26, 2],
      ['r', 'soft', 48, 25, 17, 2, 1],
      ['c', 'soft', 44, 33, 2],
      ['r', 'soft', 48, 32, 15, 2, 1],
      ['c', 'soft', 44, 40, 2],
      ['r', 'soft', 48, 39, 16, 2, 1],
      ['r', 'ink', 73, 17, 22, 3, 1.5],
      ['r', 'soft', 73, 24, 34, 2, 1],
      ['r', 'soft', 73, 29, 30, 2, 1],
      ['r', 'tint', 73, 36, 34, 20, 3],
      ['r', 'accent', 95, 60, 12, 4, 2]
    ],
    // The cashier's screen on its stand: the product tiles, the order beside them, and the card reader.
    'pos-kiosk': [
      ['r', 'phone', 12, 5, 90, 52, 4],
      ['r', 'tint', 16, 10, 12, 12, 2],
      ['r', 'tint', 30, 10, 12, 12, 2],
      ['r', 'accent', 44, 10, 12, 12, 2],
      ['r', 'tint', 16, 25, 12, 12, 2],
      ['r', 'tint', 30, 25, 12, 12, 2],
      ['r', 'tint', 44, 25, 12, 12, 2],
      ['r', 'tint', 16, 40, 12, 12, 2],
      ['r', 'tint', 30, 40, 12, 12, 2],
      ['r', 'side', 61, 9, 37, 44, 2],
      ['r', 'ink', 65, 13, 16, 2.5, 1.25],
      ['r', 'soft', 65, 20, 28, 2, 1],
      ['r', 'soft', 65, 26, 24, 2, 1],
      ['r', 'soft', 65, 32, 26, 2, 1],
      ['r', 'ink', 65, 40, 29, 3, 1.5],
      ['r', 'accent', 65, 46, 29, 4.5, 2.25],
      ['r', 'frame', 50, 57, 14, 9, 0],
      ['r', 'frame', 38, 66, 38, 4, 2],
      ['r', 'frame', 98, 50, 11, 18, 2.5],
      ['r', 'field', 100, 52.5, 7, 5, 1]
    ],
    'desktop-app': [
      ['r', 'frame', 6, 8, 108, 64, 4],
      ['r', 'side', 7, 9, 106, 9, 3],
      ['c', 'muted', 13, 13.5, 1.8],
      ['c', 'muted', 19, 13.5, 1.8],
      ['c', 'muted', 25, 13.5, 1.8],
      ['r', 'ink', 52, 12.5, 16, 2.5, 1.25],
      ['r', 'side', 7, 19, 24, 52, 0],
      ['r', 'tint', 10, 23, 18, 5, 2],
      ['r', 'soft', 11, 32, 14, 2.5, 1.25],
      ['r', 'soft', 11, 38, 12, 2.5, 1.25],
      ['r', 'soft', 11, 44, 15, 2.5, 1.25],
      ['r', 'accent', 32, 22, 1.5, 11, 0.75],
      ['r', 'ink', 36, 24, 17, 2.5, 1.25],
      ['r', 'soft', 36, 29, 12, 2, 1],
      ['r', 'muted', 36, 38, 15, 2.5, 1.25],
      ['r', 'soft', 36, 43, 10, 2, 1],
      ['r', 'muted', 36, 52, 17, 2.5, 1.25],
      ['r', 'soft', 36, 57, 12, 2, 1],
      ['r', 'side', 58, 19, 1, 52, 0],
      ['r', 'ink', 64, 24, 30, 4, 2],
      ['r', 'soft', 64, 32, 42, 2.5, 1.25],
      ['r', 'soft', 64, 37, 38, 2.5, 1.25],
      ['r', 'soft', 64, 42, 40, 2.5, 1.25],
      ['r', 'tint', 64, 50, 42, 13, 2],
      ['r', 'accent', 68, 54, 16, 2.5, 1.25],
      ['r', 'soft', 68, 58, 28, 2, 1]
    ],
    'browser-extension': [
      ['r', 'frame', 6, 6, 108, 68, 5],
      ['r', 'side', 7, 7, 106, 11, 4],
      ['c', 'muted', 13, 12.5, 2],
      ['r', 'field', 19, 9.5, 62, 6, 3],
      ['c', 'soft', 89, 12.5, 2],
      ['r', 'accent', 96, 9.5, 10, 6, 2],
      ['r', 'soft', 14, 26, 38, 4, 2],
      ['r', 'side', 14, 34, 42, 2.5, 1.25],
      ['r', 'side', 14, 39, 38, 2.5, 1.25],
      ['r', 'side', 14, 44, 44, 2.5, 1.25],
      ['r', 'side', 14, 49, 34, 2.5, 1.25],
      ['r', 'side', 14, 56, 40, 2.5, 1.25],
      ['r', 'popup', 62, 20, 46, 50, 4],
      ['r', 'ink', 66, 25, 18, 3, 1.5],
      ['c', 'soft', 103, 26.5, 1.6],
      ['r', 'tint', 66, 31, 38, 9, 2],
      ['r', 'soft', 69, 34.5, 22, 2, 1],
      ['r', 'accent', 66, 43, 38, 6, 3],
      ['r', 'soft', 66, 53, 30, 2, 1],
      ['r', 'soft', 66, 58, 26, 2, 1],
      ['r', 'soft', 66, 63, 32, 2, 1]
    ],
    // A mail app: the inbox at the start, the open email with its brand, heading, box and key.
    email: [
      ['r', 'frame', 6, 6, 108, 68, 5],
      ['r', 'side', 7, 7, 34, 66, 4],
      ['c', 'accent', 14, 17, 3],
      ['r', 'ink', 20, 15, 16, 2, 1],
      ['r', 'soft', 20, 19, 13, 2, 1],
      ['c', 'soft', 14, 30, 3],
      ['r', 'soft', 20, 28, 16, 2, 1],
      ['r', 'soft', 20, 32, 11, 2, 1],
      ['c', 'soft', 14, 43, 3],
      ['r', 'soft', 20, 41, 15, 2, 1],
      ['r', 'soft', 20, 45, 12, 2, 1],
      ['r', 'field', 48, 12, 58, 56, 3],
      ['r', 'accent', 54, 17, 14, 2.5, 1.25],
      ['r', 'ink', 54, 24, 34, 4, 2],
      ['r', 'soft', 54, 32, 44, 2, 1],
      ['r', 'soft', 54, 37, 38, 2, 1],
      ['r', 'tint', 54, 43, 46, 10, 2],
      ['r', 'accent', 54, 57, 24, 6, 3]
    ],
    // Not decided yet: a little of each.
    '': [
      ['r', 'frame', 8, 8, 49, 30, 4],
      ['r', 'ink', 14, 14, 20, 3, 1.5],
      ['r', 'soft', 14, 20, 30, 2, 1],
      ['r', 'accent', 14, 27, 13, 5, 2.5],
      ['r', 'frame', 63, 8, 49, 30, 4],
      ['r', 'soft', 69, 26, 4, 7, 1],
      ['r', 'soft', 76, 21, 4, 12, 1],
      ['r', 'soft', 83, 24, 4, 9, 1],
      ['r', 'soft', 90, 17, 4, 16, 1],
      ['r', 'accent', 97, 13, 4, 20, 1],
      ['r', 'frame', 8, 42, 49, 30, 4],
      ['r', 'side', 9, 43, 12, 28, 3],
      ['r', 'tint', 11, 47, 8, 3, 1.5],
      ['r', 'field', 25, 47, 27, 5, 1.5],
      ['r', 'field', 25, 55, 27, 5, 1.5],
      ['r', 'accent', 25, 63, 12, 4, 2],
      ['r', 'frame', 63, 42, 49, 30, 4],
      ['r', 'phone', 79, 45, 17, 24, 3.5],
      ['r', 'accent', 82, 50, 11, 2, 1],
      ['r', 'soft', 82, 55, 9, 2, 1],
      ['r', 'soft', 82, 60, 10, 2, 1]
    ]
  };

  function answered() {
    try {
      return !!window.localStorage.getItem(MARK);
    } catch (e) {
      return false;
    }
  }

  function remember() {
    try {
      window.localStorage.setItem(MARK, 'answered');
    } catch (e) {
      /* no storage: it asks again next time */
    }
  }

  function node(tag, cls) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    return n;
  }

  function drawing(kind) {
    var svg = document.createElementNS(SVG, 'svg');
    svg.setAttribute('viewBox', '0 0 120 80');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    (DRAWINGS[kind] || []).forEach(function (s) {
      var n;
      if (s[0] === 'c') {
        n = document.createElementNS(SVG, 'circle');
        n.setAttribute('cx', s[2]);
        n.setAttribute('cy', s[3]);
        n.setAttribute('r', s[4]);
      } else {
        n = document.createElementNS(SVG, 'rect');
        n.setAttribute('x', s[2]);
        n.setAttribute('y', s[3]);
        n.setAttribute('width', s[4]);
        n.setAttribute('height', s[5]);
        n.setAttribute('rx', s[6] || 0);
      }
      n.setAttribute('class', 'wf-' + s[1]);
      svg.appendChild(n);
    });
    return svg;
  }

  // The drawings take the identity's primary color, its light and its dark value (the page follows the device).
  function paint(dialog) {
    var c = H.state.identity().tokens.color;
    dialog.style.setProperty(
      '--pk-color-welcome-accent',
      'light-dark(' + c.light.primary + ', ' + c.dark.primary + ')'
    );
  }

  function nameOf(value) {
    var found = null;
    H.projectType.options.forEach(function (o) {
      if (o.value === value) found = o;
    });
    return found;
  }

  function otherLang() {
    return H.i18n.lang() === 'ar' ? 'en' : 'ar';
  }

  /* After the welcome: the bar's list shows itself for a moment and takes the focus, so the next Tab goes on from
     the top of the page and the eye sees where the choice can be changed. */
  function pointToList() {
    var select = document.getElementById('project-type');
    if (!select) return;
    select.focus({ preventScroll: true });
    select.classList.remove('is-noted');
    void select.offsetWidth; // restart the animation
    select.classList.add('is-noted');
    select.addEventListener('animationend', function off() {
      select.classList.remove('is-noted');
      select.removeEventListener('animationend', off);
    });
  }

  function answer(dialog, value) {
    if (dialog.classList.contains('is-leaving')) return;
    remember();
    if (value) H.projectType.pick(value);
    dialog.classList.add('is-leaving');
    var finished = false;
    function done() {
      if (finished) return;
      finished = true;
      if (dialog.open) dialog.close();
      dialog.remove();
      pointToList();
    }
    var running = dialog.getAnimations ? dialog.getAnimations() : [];
    if (!running.length) return done();
    Promise.all(
      running.map(function (a) {
        return a.finished;
      })
    ).then(done, done);
    setTimeout(done, 700); // a page in the background may hold its animations
  }

  function build() {
    var dialog = node('dialog', 'welcome');
    dialog.id = 'welcome';
    dialog.setAttribute('aria-labelledby', 'welcome-title');
    dialog.setAttribute('aria-describedby', 'welcome-lead');
    paint(dialog);

    var inner = node('div', 'welcome-inner');
    var head = node('div', 'welcome-head');
    var brand = node('span', 'welcome-brand');
    say(brand, 'app.name');
    head.appendChild(brand);
    var lang = node('button', 'lang-toggle');
    lang.type = 'button';
    lang.id = 'welcome-lang';
    say(lang, 'lang.switchTo');
    lang.setAttribute('lang', otherLang());
    lang.addEventListener('click', function () {
      H.i18n.setLang(otherLang());
    });
    head.appendChild(lang);
    inner.appendChild(head);

    var intro = node('div', 'welcome-intro');
    var kicker = node('p', 'welcome-kicker');
    say(kicker, 'welcome.kicker');
    intro.appendChild(kicker);
    var title = node('h2', 'welcome-title');
    title.id = 'welcome-title';
    title.tabIndex = -1;
    say(title, 'welcome.title');
    intro.appendChild(title);
    var lead = node('p', 'welcome-lead');
    lead.id = 'welcome-lead';
    say(lead, 'welcome.lead');
    intro.appendChild(lead);
    inner.appendChild(intro);

    var list = node('div', 'welcome-options');
    NOTES.forEach(function (n, i) {
      var o = nameOf(n.value);
      if (!o) return;
      var b = node('button', 'welcome-option');
      b.type = 'button';
      b.setAttribute('data-type', n.value);
      b.style.animationDelay = 80 + i * 40 + 'ms';
      var thumb = node('span', 'welcome-thumb');
      thumb.appendChild(drawing(n.value));
      b.appendChild(thumb);
      var name = node('span', 'welcome-name');
      name.setAttribute('data-i18n', o.key);
      name.textContent = t(o.key);
      b.appendChild(name);
      var note = node('span', 'welcome-note');
      note.setAttribute('data-i18n', n.key);
      note.textContent = t(n.key);
      b.appendChild(note);
      b.addEventListener('click', function () {
        answer(dialog, n.value);
      });
      list.appendChild(b);
    });
    inner.appendChild(list);
    dialog.appendChild(inner);

    // Esc is an answer too: not decided yet.
    dialog.addEventListener('cancel', function (e) {
      e.preventDefault();
      answer(dialog, '');
    });
    document.addEventListener('hawiya:lang', function () {
      lang.setAttribute('lang', otherLang());
    });
    document.addEventListener('hawiya:state', function () {
      if (dialog.isConnected) paint(dialog);
    });
    return { dialog: dialog, title: title };
  }

  function open() {
    if (document.getElementById('welcome')) return;
    var w = build();
    document.body.appendChild(w.dialog);
    if (typeof w.dialog.showModal === 'function') w.dialog.showModal();
    else w.dialog.setAttribute('open', '');
    w.title.focus({ preventScroll: true });
  }

  function init() {
    if (H.projectType && !H.projectType.chosen() && !answered() && document.body) open();
  }

  // welcome.show() asks again now, whatever was answered before.
  H.welcome = { show: open };

  function boot() {
    H.state.whenReady(init);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
