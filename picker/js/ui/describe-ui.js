/*
 * «Describe your choices» (owner's request, 2026-11-30): the last part of the page shows a text that describes the
 * identity on screen, in the page's language, and a button that copies it. The text follows every choice and every
 * language switch; nothing has to be pressed first. Browser only: loads after state.js, library.js and describe.js.
 * If copying fails, the text is selected for copying by hand (it is always on screen).
 */
(function () {
  'use strict';

  var H = window.Hawiya;
  var els = {};

  function templateName(lang) {
    return function (element, id) {
      var tpl = H.library.find(element, id);
      return tpl && tpl.name && typeof tpl.name[lang] === 'string' ? tpl.name[lang] : null;
    };
  }

  function build() {
    var lang = H.i18n.lang();
    try {
      var project = H.state.choices().project || {};
      var chosen = typeof project.type === 'string'; // «Not decided yet»: the default type is not said
      // A chosen type keeps only its own parts (scope.js); «Not decided yet» describes every part.
      var identity = H.scope ? H.scope.forType(H.state.identity(), chosen) : H.state.identity();
      return H.describe.text(identity, H.i18nData[lang], templateName(lang), { lang: lang, typeChosen: chosen });
    } catch (e) {
      return null;
    }
  }

  // The message under the button stays in the page and follows a language switch (i18n.say).
  function render() {
    var value = build();
    var lang = H.i18n.lang();
    els.text.value = value === null ? '' : value;
    els.text.setAttribute('lang', lang);
    els.text.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
    els.copy.disabled = value === null;
    return value;
  }

  // A new choice makes an earlier «copied» untrue: the message goes with it.
  function onState() {
    H.i18n.say(els.status, render() === null ? 'describe.failed' : null);
  }

  function copyByHand() {
    els.text.focus();
    els.text.select();
    H.i18n.say(els.status, 'describe.copyManual');
  }

  function onCopy() {
    var value = els.text.value;
    if (!value) return;
    H.i18n.say(els.status, null);
    var clip = navigator.clipboard;
    var copied;
    try {
      copied = clip && typeof clip.writeText === 'function' ? clip.writeText(value) : null;
    } catch (e) {
      copied = null;
    }
    if (!copied || typeof copied.then !== 'function') return copyByHand();
    copied.then(
      function () {
        H.i18n.say(els.status, 'describe.copied');
      },
      function () {
        copyByHand();
      }
    );
  }

  function init() {
    els.text = document.getElementById('describe-text');
    els.copy = document.getElementById('describe-copy');
    els.status = document.getElementById('describe-status');
    if (!els.text || !els.copy || !els.status || !H.describe) return;
    els.copy.addEventListener('click', onCopy);
    document.addEventListener('hawiya:state', onState);
    document.addEventListener('hawiya:lang', render);
    onState();
  }

  function boot() {
    H.state.whenReady(init);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
