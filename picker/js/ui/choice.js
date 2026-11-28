/*
 * Single choices (design system "Hawiya Design System", section Focus and keyboard; Migration step 8).
 * Browser: window.Hawiya.choice. Load after i18n.js and before the files that build choice sets.
 *
 * A set where exactly one option is chosen (the preview's switches, the scenes, a part's settings, the gallery
 * cards, a guided question's answers, the ready identities) is one radiogroup with one Tab stop:
 *   - the arrow keys move the choice; on a right-to-left page ArrowLeft is next, ArrowUp and ArrowDown follow the
 *     order of the options; Home and End go to the first and the last; hidden and disabled options are skipped;
 *   - the Tab stop is the chosen option, or the first while none is chosen.
 * A set whose choice cannot be taken back by choosing again (a ready identity replaces every choice) is "manual":
 * the arrows move only the focus, and Space or Enter chooses.
 *
 *   choice.group(el, { manual, labelledby })  makes el the radiogroup of the options inside it (once per element)
 *   choice.option(button)                     makes a button an option, not chosen
 *   choice.mark(button, on)                   marks an option chosen or not; the group moves its Tab stop
 */
(function () {
  'use strict';

  var H = (window.Hawiya = window.Hawiya || {});
  var STEP = { ArrowDown: 1, ArrowUp: -1, Home: 'first', End: 'last' };

  function options(group) {
    return Array.prototype.filter.call(group.querySelectorAll('[role="radio"]'), function (o) {
      return o.closest('[role="radiogroup"]') === group;
    });
  }

  function usable(o) {
    return !o.disabled && !o.hidden;
  }

  function sync(group) {
    var all = options(group);
    var open = all.filter(usable);
    var chosen = open.filter(function (o) {
      return o.getAttribute('aria-checked') === 'true';
    })[0];
    var stop = chosen || open[0] || all[0];
    all.forEach(function (o) {
      var want = o === stop ? '0' : '-1';
      if (o.getAttribute('tabindex') !== want) o.setAttribute('tabindex', want);
    });
  }

  function onKey(e) {
    var group = e.currentTarget;
    var from = e.target.closest && e.target.closest('[role="radio"]');
    if (!from || from.closest('[role="radiogroup"]') !== group) return;
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    var step = STEP[e.key];
    var rtl = getComputedStyle(group).direction === 'rtl';
    if (e.key === 'ArrowRight') step = rtl ? -1 : 1;
    if (e.key === 'ArrowLeft') step = rtl ? 1 : -1;
    if (step === undefined) return;
    var open = options(group).filter(usable);
    if (!open.length) return;
    var i = open.indexOf(from);
    var to;
    if (step === 'first') to = open[0];
    else if (step === 'last') to = open[open.length - 1];
    else to = open[(i + step + open.length) % open.length];
    e.preventDefault();
    to.focus();
    if (group.getAttribute('data-choice') !== 'manual' && to.getAttribute('aria-checked') !== 'true') to.click();
  }

  function group(el, opts) {
    opts = opts || {};
    if (el.hasAttribute('data-choice')) return el;
    el.setAttribute('data-choice', opts.manual ? 'manual' : 'follow');
    el.setAttribute('role', 'radiogroup');
    if (opts.labelledby) el.setAttribute('aria-labelledby', opts.labelledby);
    el.addEventListener('keydown', onKey);
    sync(el);
    new MutationObserver(function () {
      sync(el);
    }).observe(el, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['aria-checked', 'disabled', 'hidden']
    });
    return el;
  }

  function option(b) {
    b.setAttribute('role', 'radio');
    b.setAttribute('aria-checked', 'false');
    return b;
  }

  function mark(b, on) {
    b.setAttribute('aria-checked', String(!!on));
  }

  H.choice = { group: group, option: option, mark: mark };
})();
