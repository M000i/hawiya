/*
 * The scroll story of a website example (phase 9, batch 2): one section that follows the visitor's scroll, forward and
 * back, in the shape the identity chose (site.sections.story). It loads only with the examples that show one
 * (scene-loader.js: launch and promo), after the website kit. preview.js gives the scenes ctx.story.
 * Browser: window.Hawiya.web.story (load web.js first).
 *
 *   storyOf(ctx)  -> grow | turn | steps, or none: an identity without one, made before it, or without motion
 *   story(ctx, o) -> the section, or null for none:
 *       grow   the picture starts as a card and grows until it fills the window, then its text comes over it
 *       turn   the product turns and rests at each text; it turns the same way in both languages
 *       steps  the picture stays and changes with each text; on a narrow window each step has its own picture
 *     o.id      the section's name; o.after: a selector of the section after it, where «skip» goes
 *     o.words   { label, skip } ; o.head: a node over the turn and the steps (the scene's own heading)
 *     o.title, o.text                    the words over the grown picture
 *     o.items   [[title, text], …]       the texts of the turn and of the steps
 *     o.art     function (i) -> a node   the picture (of step i). In a turn, what turns carries .hw-story-turns
 *               (--tilt: how it leans; --most: the furthest it may turn).
 *
 * The movement is CSS alone, on a timeline of the scroll, as in the pack (core/site-motion.js, whose code this
 * follows): no listener, and the preview window scrolls as it always does. Its sizes are --motion-story-from and
 * --motion-story-length. A visitor who asked for less motion, a browser without scroll timelines and the review page
 * get the same section still, at its natural height.
 */
(function (root) {
  'use strict';

  var H = (root.Hawiya = root.Hawiya || {});
  var W0 = (H.web = H.web || {});
  var TURN = 58; // degrees to each side for a full turn of a drawn product, whose back is not drawn
  var QUIET = 26;

  // The window's height is the preview's (--sc-view), not the page's.
  var LENGTH = 'calc(var(--motion-story-length, 0) * var(--sc-view))';
  var CSS = [
    '.hw-story { position: relative; inline-size: 100cqi; margin-inline: calc(50% - 50cqi); }',
    '.hw-story-skip { position: absolute; z-index: 3; inset-block-start: var(--space-4); inset-inline-start: var(--space-4); padding: var(--space-3) var(--space-4); font: inherit; font-weight: 600; color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-control-border); border-radius: var(--radius-md); }',
    '.hw-story-skip:not(:focus) { inline-size: 1px; block-size: 1px; padding: 0; overflow: hidden; clip-path: inset(50%); white-space: nowrap; border: 0; }',
    '.hw-story-art { position: relative; display: grid; place-items: center; overflow: hidden; block-size: min(26rem, calc(var(--sc-view) * 0.7)); color: var(--color-on-surface); background: radial-gradient(70% 80% at 50% 42%, color-mix(in srgb, var(--color-primary) 26%, var(--color-background)), color-mix(in srgb, var(--color-primary) 9%, var(--color-background))); border-radius: var(--radius-lg); }',
    '.hw-story-text h3, .hw-story-text h2 { margin: 0 0 var(--space-2); font-family: var(--font-heading); font-size: calc(var(--sc-h2) * 1.05); line-height: 1.3; overflow-wrap: anywhere; }',
    '.hw-story-text p { margin: 0; max-inline-size: 32rem; color: var(--color-muted-text); }',
    '.hw-story-head { margin-block-end: var(--space-5); padding-inline: var(--space-5); }',

    // Still: the picture in its final form with its text under it, or beside it on a wide window.
    '.hw-story[data-story="grow"] .hw-story-pin { padding-inline: var(--space-5); }',
    '.hw-story[data-story="grow"] .hw-story-text { box-sizing: border-box; max-inline-size: 26rem; margin: var(--space-4) var(--space-5) 0; padding: var(--space-5); color: var(--color-on-surface); background: var(--color-background); border-radius: var(--radius-lg); }',
    '.hw-story-turn, .hw-story-steps { box-sizing: border-box; max-inline-size: 76rem; margin-inline: auto; padding-inline: var(--space-5); }',
    '.hw-story-turn, .hw-story-step { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-4); }',
    '.hw-story-texts { display: grid; gap: var(--space-5); }',
    '.hw-story-step + .hw-story-step { margin-block-start: var(--space-7); }',
    '@container scene (min-width: 46rem) {',
    '  .hw-story-turn, .hw-story-step { grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr); column-gap: var(--space-7); align-items: center; }',
    '  .hw-story-turn > .hw-story-pin { grid-area: 1 / 2; }',
    '}',

    '@supports (animation-timeline: view()) {',
    // The picture that grows. It is a little larger than the window, so its round corners end outside it.
    '  .hw-story[data-moves][data-story="grow"] { --grow: ' + LENGTH + '; view-timeline: --hw-story block; }',
    '  .hw-story[data-moves][data-story="grow"] .hw-story-pin { position: sticky; inset-block-start: 0; block-size: var(--sc-view); padding: 0; overflow: clip; }',
    '  .hw-story[data-moves][data-story="grow"] .hw-story-art { position: absolute; inset: calc(var(--radius-lg) * -1); block-size: auto; animation: hw-story-grow linear both; animation-timeline: --hw-story; animation-range: contain 0% contain var(--grow); }',
    '  .hw-story[data-moves][data-story="grow"] .hw-story-text { position: relative; margin-block: var(--grow) calc(var(--sc-view) * 0.12); box-shadow: var(--shadow-md); }',
    // The product that turns: it stays while its texts pass.
    '  .scene:not([data-short]) .hw-story[data-moves] .hw-story-turn { --stop: ' +
      LENGTH +
      '; --edge: calc((var(--sc-view) - var(--stop)) / 2); padding-block: var(--edge); view-timeline: --hw-story block; }',
    '  .scene:not([data-short]) .hw-story[data-moves] .hw-story-turn > .hw-story-pin { position: sticky; inset-block-start: var(--edge); align-self: start; }',
    '  .scene:not([data-short]) .hw-story[data-moves] .hw-story-turn .hw-story-art { block-size: var(--stop); }',
    '  .scene:not([data-short]) .hw-story[data-moves] .hw-story-texts { gap: 0; }',
    '  .scene:not([data-short]) .hw-story[data-moves] .hw-story-turn .hw-story-text { display: grid; align-content: center; min-block-size: var(--stop); }',
    '  .scene:not([data-short]) .hw-story[data-moves] .hw-story-turns { transition: none; animation: hw-story-turn linear both; animation-timeline: --hw-story; animation-range: contain 0% contain 100%; }',
    '  @container scene (max-width: 45.99rem) {',
    '    .hw-story[data-moves][data-story="grow"] { --grow: calc(var(--motion-story-length, 0) * var(--sc-view) * 0.6); }',
    // On a narrow window it stays at the top, under the header, and the texts pass under it. A window too short for
    // both (the preview on a phone, before its full screen) shows the turn still: preview.js marks it data-short.
    '    .scene:not([data-short]) .hw-story[data-moves] .hw-story-turn { --pin: calc(var(--sc-view) * 0.46); display: block; padding-block: 0; }',
    '    .scene:not([data-short]) .hw-story[data-moves] .hw-story-turn > .hw-story-pin { z-index: 1; inset-block-start: 0; block-size: var(--pin); margin-inline: calc(var(--space-5) * -1); background: var(--color-background); }',
    '    .scene:not([data-short]) .hw-story[data-moves] .hw-story-turn .hw-story-art { block-size: 100%; padding-block-start: 3.5rem; box-sizing: border-box; border-radius: 0; }',
    '    .scene:not([data-short]) .hw-story[data-moves] .hw-story-turn .hw-story-text { min-block-size: calc(var(--sc-view) - var(--pin)); }',
    '  }',
    // The steps, on a wide window: all their pictures in one place, each over the one before it.
    '  @container scene (min-width: 46rem) {',
    '    .hw-story[data-moves] .hw-story-steps { --stop: ' +
      LENGTH +
      '; --edge: calc((var(--sc-view) - var(--stop)) / 2); display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr); column-gap: var(--space-7); padding-block: var(--edge); view-timeline: --hw-story block; }',
    '    .hw-story[data-moves] .hw-story-step { display: contents; }',
    '    .hw-story[data-moves] .hw-story-step .hw-story-text { grid-column: 1; grid-row: calc(var(--i) + 1); display: grid; align-content: center; min-block-size: var(--stop); }',
    '    .hw-story[data-moves] .hw-story-step .hw-story-art { grid-column: 2; grid-row: 1 / span var(--n); align-self: start; position: sticky; inset-block-start: var(--edge); block-size: var(--stop); }',
    '    .hw-story[data-moves] .hw-story-step + .hw-story-step .hw-story-art { animation: hw-story-in linear both; animation-timeline: --hw-story; animation-range: contain calc((var(--i) - 0.6) / (var(--n) - 1) * 100%) contain calc((var(--i) - 0.4) / (var(--n) - 1) * 100%); }',
    '  }',
    '}',
    '@keyframes hw-story-grow { from { scale: var(--motion-story-from, 1); } }',
    '@keyframes hw-story-in { from { opacity: 0; } }',
    // Three texts: it rests around each one and turns between them.
    '@keyframes hw-story-turn {',
    '  0%, 12% { transform: rotateX(var(--tilt, -10deg)) rotateY(calc(min(var(--turn), var(--most, 90deg)) * -1)); animation-timing-function: ease-in-out; }',
    '  38%, 62% { transform: rotateX(var(--tilt, -10deg)) rotateY(0deg); animation-timing-function: ease-in-out; }',
    '  88%, 100% { transform: rotateX(var(--tilt, -10deg)) rotateY(min(var(--turn), var(--most, 90deg))); }',
    '}'
  ].join('\n');

  function numbers(ctx) {
    return H.generate && H.generate.siteNumbers ? H.generate.siteNumbers(ctx && ctx.motion) : null;
  }
  function storyOf(ctx) {
    var n = numbers(ctx);
    var s = ctx && ctx.site && ctx.site.sections;
    if (!n || n.still || !s || !s.present) return 'none';
    return s.story || 'none';
  }

  function story(ctx, o) {
    var kind = storyOf(ctx);
    if (kind === 'none') return null;
    var el = ctx.el;
    var moves = !!ctx.live && !W0.still(ctx);
    var s = el('section', 'hw-story');
    s.setAttribute('data-story', kind);
    s.setAttribute('data-section-story', o.id || 'story');
    s.setAttribute('aria-label', o.words.label);
    if (moves) s.setAttribute('data-moves', '');

    var skip = el('button', 'hw-story-skip', o.words.skip);
    skip.type = 'button';
    skip.setAttribute('data-k', 'story-skip');
    skip.addEventListener('click', function (ev) {
      var shadow = ev.currentTarget.getRootNode();
      var next = shadow && shadow.querySelector ? shadow.querySelector(o.after) : null;
      ctx.reveal(o.after);
      if (!next) return;
      next.tabIndex = -1;
      next.focus({ preventScroll: true });
    });
    s.appendChild(skip);

    function art(i) {
      var box = el('div', 'hw-story-art');
      box.appendChild(o.art(i));
      return box;
    }
    function text(tag, title, words) {
      var box = el('div', 'hw-story-text');
      var inner = el('div');
      inner.appendChild(el(tag, null, title));
      inner.appendChild(el('p', null, words));
      box.appendChild(inner);
      return box;
    }
    function pin() {
      var p = el('div', 'hw-story-pin');
      p.appendChild(art(0));
      return p;
    }
    if (kind === 'grow') {
      s.appendChild(pin());
      s.appendChild(text('h2', o.title, o.text));
      return s;
    }
    if (o.head) {
      var head = el('div', 'hw-story-head');
      head.appendChild(o.head);
      s.appendChild(head);
    }
    if (kind === 'turn') {
      var turn = el('div', 'hw-story-turn');
      turn.style.setProperty('--turn', (numbers(ctx).storyFrames < 24 ? QUIET : TURN) + 'deg');
      turn.appendChild(pin());
      var texts = el('div', 'hw-story-texts');
      o.items.forEach(function (x) {
        texts.appendChild(text('h3', x[0], x[1]));
      });
      turn.appendChild(texts);
      s.appendChild(turn);
      return s;
    }
    var steps = el('div', 'hw-story-steps');
    steps.style.setProperty('--n', String(o.items.length));
    o.items.forEach(function (x, i) {
      var step = el('div', 'hw-story-step');
      step.style.setProperty('--i', String(i));
      step.appendChild(text('h3', x[0], x[1]));
      step.appendChild(art(i));
      steps.appendChild(step);
    });
    s.appendChild(steps);
    return s;
  }

  W0.story = story;
  W0.storyOf = storyOf;
  W0.css = (W0.css ? W0.css + '\n' : '') + CSS;
  W0.storyCss = CSS;
})(typeof self !== 'undefined' ? self : this);
