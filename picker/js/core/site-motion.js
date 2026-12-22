/*
 * A website's own motion (phase 9, batch 1, 2026-12-22): what DESIGN.md says to a website or a landing page beyond the
 * motion every project has: the first paint, the sections that come in once, what the pointer does, the header while
 * scrolling, and the code of each in plain CSS and JavaScript (no library). The numbers are the personality's
 * (generate.siteNumbers and generate.momentNumbers), under their names in tokens.css; under reduced motion tokens.css
 * turns them to 0, so the same code then moves nothing.
 * Browser: window.Hawiya.siteMotion (load generate.js first); Node: require.
 *
 *   lines(ext)         -> the part under "Motion", for an identity whose motion template has a spring; else []
 *   revealText(ext)    -> how the ready sections come into view, in one sentence (the "Ready sections" part)
 *   headerLines(ext)   -> the header while scrolling: [line, …] with its code, for shrink and for a transparent bar
 *   sectionText(ext, block, variant) -> what replaces the text of a ready section that moves by itself, or null
 * ext is the identity's extensions. The words are English only: they go into DESIGN.md, which is written in English.
 */
(function (root, factory) {
  if (typeof module === 'object' && module && module.exports) module.exports = factory(require('./generate.js'));
  else {
    root.Hawiya = root.Hawiya || {};
    root.Hawiya.siteMotion = factory(root.Hawiya.generate);
  }
})(typeof self !== 'undefined' ? self : this, function (generate) {
  'use strict';

  function numbers(ext) {
    return generate.siteNumbers(ext && ext.motionSpec);
  }
  // How the sections come in: none, fade or rise. Never anything but none for an identity without motion.
  function revealOf(ext) {
    var n = numbers(ext);
    var s = ext && ext.site && ext.site.sections;
    if (!s || (n && n.still)) return 'none';
    return s.reveal || 'none';
  }

  function revealText(ext) {
    var n = numbers(ext);
    var mode = revealOf(ext);
    if (mode === 'none')
      return 'sections are simply there (no reveal)' + (n && n.still ? ': the identity has no motion' : '') + '.';
    return (
      'each section below the first screen ' +
      (mode === 'rise'
        ? 'fades in and rises by `--motion-section-distance` (' + n.sectionDistance + 'px)'
        : 'fades in') +
      ' once, the first time it comes into view, in `--motion-section-duration` (' +
      n.sectionDuration +
      'ms) with `--motion-ease-enter`; the rules and the code are under "Motion" ("The website\'s own motion").'
    );
  }

  // The ready sections that move by themselves: the strip of names, and both of them for an identity without motion.
  function sectionText(ext, block, variant) {
    var n = numbers(ext);
    if (!n) return null;
    if (block === 'logos' && variant === 'marquee' && !n.still)
      return 'a strip that passes its names slowly in a loop, about 30px a second at an even speed, the next name coming in from the side the text ends on (the left in Arabic), with a pause key; it stops under the pointer and the focus. The names are one list in the HTML and the script adds the second copy (hidden from a screen reader) and the movement, so without a script and under reduced motion they stand still and wrap. It is the one thing on the page that moves by itself';
    if (!n.still) return null;
    if (block === 'stats' && variant === 'counters')
      return 'big numbers, at their value from the start (the identity has no motion: they do not count up)';
    if (block === 'logos' && variant === 'marquee')
      return 'a still row of names that wraps (the identity has no motion: the strip does not move)';
    return null;
  }

  function code(lang, text) {
    return ['```' + lang].concat(text, ['```', '']);
  }

  var MARK = [
    '<body>',
    '  <div class="hw-top" aria-hidden="true"></div> <!-- the top of the page: when it leaves the window, the page has moved -->',
    '  <header class="hw-header">…</header>'
  ];
  var MARK_CSS = '.hw-top { position: absolute; inset-block-start: 0; block-size: 8px; inline-size: 1px; }';
  var MARK_JS = [
    "const bar = document.querySelector('.hw-header');",
    "new IntersectionObserver(([top]) => bar.toggleAttribute('data-scrolled', !top.isIntersecting))",
    "  .observe(document.querySelector('.hw-top'));"
  ];

  function headerLines(ext) {
    var hd = ext && ext.site && ext.site.header;
    var tpl = ext && ext.components && ext.components.header;
    if (!hd || !hd.sticky || !numbers(ext)) return [];
    var clear = tpl === 'header-transparent' && hd.sticky !== 'none';
    var shrink = hd.sticky === 'shrink';
    var floating = tpl === 'header-floating';
    var out = [];
    if (clear)
      out.push(
        '- **Its background:** at the top of the page the bar has none (the page shows through it). Once the page has moved about 8px it takes `--color-background`, a line under it in `--color-border` and `--shadow-md`, within `--motion-duration-base`; back at the top it is clear again. Its height does not change with it, so nothing under it moves.'
      );
    if (hd.sticky !== 'none')
      out.push(
        "- **Nothing hides under it:** `html { scroll-padding-block-start: … }` with the bar's height plus `--space-4`, so a link to a section and a key that takes the focus never end up behind the bar. The bar lies over the page (`z-index: 5`), and a dialog over the bar."
      );
    if (!clear && !shrink) return out;
    out.push('- **The code** (one mark at the top of the page, no scroll handler):', '');
    out = out.concat(code('html', MARK));
    var css = [MARK_CSS];
    if (shrink && floating)
      css = css.concat([
        '/* The whole bar gets smaller by a transform: its place in the page stays as it is. The open phone menu is a <dialog>',
        '   (showModal), or sits outside the bar: inside it, it would be cut to the bar. */',
        '.hw-header {',
        '  position: sticky; inset-block-start: var(--space-2); z-index: 5; transform-origin: 50% 0;',
        '  transition: scale var(--motion-duration-base) var(--motion-ease-standard);',
        '}',
        '.hw-header[data-scrolled] { scale: 0.94; }'
      ]);
    else if (shrink) {
      // A bar with little padding slides out less; one whose links carry the line under it keeps them on that line.
      var line = tpl === 'header-underline';
      var by = line ? 'calc(var(--space-3) / 2)' : tpl === 'header-search' ? 'var(--space-2)' : 'var(--space-3)';
      var moves = '.hw-header > :not(' + (line ? '.hw-nav, ' : '') + '.hw-drawer)';
      css = css.concat([
        '/* The bar keeps its full height in the page, so nothing under it moves: its top edge slides out by --shrink,',
        '   then it stays, and what is in it goes back to the middle of what still shows' +
          (line ? ' (the links stay on the line under them). */' : '. */'),
        '.hw-header {',
        '  --shrink: ' + by + "; /* at most the bar's own block padding */",
        '  position: sticky; inset-block-start: calc(var(--shrink) * -1); z-index: 5;',
        '}'
      ]);
      css.push(
        moves + ' { transition: translate var(--motion-duration-base) var(--motion-ease-standard); }',
        moves.replace('.hw-header', '.hw-header[data-scrolled]') + ' { translate: 0 calc(var(--shrink) / 2); }'
      );
      css.push(
        '.hw-brand { transform-origin: ' +
          (tpl === 'header-centered' ? '50%' : '0') +
          ' 50%; transition: ' +
          'translate var(--motion-duration-base) var(--motion-ease-standard), ' +
          'scale var(--motion-duration-base) var(--motion-ease-standard); }'
      );
      if (tpl !== 'header-centered') css.push('[dir="rtl"] .hw-brand { transform-origin: 100% 50%; }');
      css.push('.hw-header[data-scrolled] .hw-brand { scale: 0.9; }');
    }
    if (clear)
      css = css.concat([
        (shrink ? '.hw-header { ' : '.hw-header { position: sticky; inset-block-start: 0; z-index: 5; ') +
          'background: transparent; border-block-end: 1px solid transparent; transition: background-color var(--motion-duration-base) var(--motion-ease-standard), border-color var(--motion-duration-base) var(--motion-ease-standard), box-shadow var(--motion-duration-base) var(--motion-ease-standard); }',
        '.hw-header[data-scrolled] { background: var(--color-background); border-color: var(--color-border); box-shadow: var(--shadow-md); }',
        '/* Without a script nothing tells the bar that the page has moved: it is solid from the start. */',
        '@media (scripting: none) { .hw-header { background: var(--color-background); border-color: var(--color-border); } }'
      ]);
    return out.concat(code('css', css), code('js', MARK_JS));
  }

  function lines(ext) {
    var n = numbers(ext);
    if (!n) return [];
    var mode = revealOf(ext);
    // An identity made before the parts' code has only their names.
    var inCode = generate.chosenParts(ext) ? ' ("The chosen parts in code")' : '';
    var out = ["### The website's own motion", ''];
    out.push(
      'Plain CSS and a few lines of JavaScript: no animation library, and no script that changes how the page scrolls. ' +
        (n.still
          ? 'This identity has no motion: nothing moves, and what changes (a color under the pointer, a menu that opens) changes at once.'
          : 'Only `transform`, `translate`, `scale` and `opacity` move, with colors and shadows under the pointer; never a width, a height, a margin or a `top` (an answer that opens is simply there and fades in; the knob of a switch is the one exception, it moves alone). All the numbers are in `tokens.css`, and are 0 under reduced motion.'),
      ''
    );
    out.push(
      '- **The first screen is there at once.** Its heading, its text, its keys and its picture are in the HTML and show from the first paint: no entrance from `opacity: 0`, no waiting for a script, no splash screen. Every picture has its `width` and `height` (or an `aspect-ratio`), so no text jumps when it loads. The first screen\'s picture takes `fetchpriority="high"`; every picture below it takes `loading="lazy"`.'
    );
    if (mode === 'none')
      out.push('- **Sections are simply there** as the visitor scrolls; nothing fades or slides in.');
    else
      out.push(
        '- **Sections come in once.** A section below the first screen ' +
          (mode === 'rise'
            ? 'fades in and rises by `--motion-section-distance` (' +
              n.sectionDistance +
              'px; the one movement larger than `--motion-distance`)'
            : 'fades in, without moving,') +
          ' the first time it comes into view, in `--motion-section-duration` (' +
          n.sectionDuration +
          'ms), as one piece: its cards do not follow one by one. Never again on the way back up. The script hides it, never the HTML or the CSS alone, so without a script, or with one that failed, the whole page can be read. The focus, a search in the page and a link to it show it at once.'
      );
    out.push(
      '- **The pointer** answers only where there is one, `@media (hover: hover) and (pointer: fine)`: a finger must not leave a card raised behind it, so a `:hover` rule of the chosen parts goes inside it too. What the pointer shows, the keyboard focus shows: every `:hover` rule has its `:focus-visible` twin, the small ones too (a question, a link in the footer, a round key). Nothing is said by the pointer alone: a price, a name or a key that only appears under it is always there on touch.',
      '',
      '| Under the pointer, or in focus | What changes |',
      '| --- | --- |'
    );
    if (n.still)
      out.push(
        '| A card that opens something | Its border takes `--color-control-border`, at once. A chosen card with a hover look of its own keeps its colors and shadow, without the movement. |',
        '| A picture | Nothing. |',
        '| A link in a text | Its underline gets thicker. |',
        '| A key | Its own hover colors' + inCode + '. |'
      );
    else
      out.push(
        '| A card that opens something | It rises by `--motion-lift` (' +
          n.lift +
          'px) and its shadow grows one step, in `--motion-duration-fast`. A chosen card with a hover look of its own keeps that look instead. A card that opens nothing does not move. |',
        '| A card with a picture | The picture grows to `--motion-zoom` (' +
          n.zoom +
          ') inside its frame, in `--motion-duration-slow`, and the card itself stays: one thing moves, never both. |',
        '| A link with an arrow | The arrow moves by `--motion-nudge` (' +
          n.nudge +
          'px) the way the text reads: to the left in Arabic, to the right in English. |',
        '| A link in a text | Its underline gets thicker; the text never moves or turns bold. |',
        '| A key | Its own hover colors' + inCode + '; it moves only when pressed. |'
      );
    out.push('');
    out.push(
      '- **Sideways** things (a menu, the cart, the next picture) come from the side they live on, by logical properties, so Arabic and English mirror each other.',
      '- **Not here:** no picture, light or color that loops behind text that is read, no pointer of your own, no page that scrolls by itself or holds the visitor in a section.',
      ''
    );
    if (n.still) return out;

    out.push(
      'The code. Change the class names as the project needs; keep the variables, the conditions and the order.',
      ''
    );
    var css = [];
    if (mode !== 'none')
      css = css.concat([
        '/* Sections: data-wait is written by the script only. */',
        '[data-wait] { opacity: 0;' + (mode === 'rise' ? ' translate: 0 var(--motion-section-distance);' : '') + ' }',
        '[data-reveal]:not([data-wait]) { transition: opacity var(--motion-section-duration) var(--motion-ease-enter)' +
          (mode === 'rise' ? ', translate var(--motion-section-duration) var(--motion-ease-enter)' : '') +
          '; }'
      ]);
    // A link lands on where the section will be: the browser counts the distance it still waits at.
    if (mode === 'rise')
      css.push(
        '[data-wait], [data-wait] [id] { scroll-margin-block-start: var(--motion-section-distance); } /* a link to it lands where it will be, not where it waits */'
      );
    if (mode !== 'none') css.push('@media print { [data-wait] { opacity: 1; translate: none; } }', '');
    css = css.concat([
      '/* The pointer and the focus. --way: the way the text reads. */',
      ':root { --way: 1; }',
      '[dir="rtl"] { --way: -1; }',
      '.card { transition: translate var(--motion-duration-fast) var(--motion-ease-standard), box-shadow var(--motion-duration-fast) var(--motion-ease-standard); }',
      '.card-picture { overflow: hidden; }',
      '.card-picture img { transition: scale var(--motion-duration-slow) var(--motion-ease-standard); }',
      '.arrow { transition: translate var(--motion-duration-fast) var(--motion-ease-standard); }',
      '@media (hover: hover) and (pointer: fine) {',
      '  .card--link:not(.card--picture):hover { translate: 0 calc(var(--motion-lift) * -1); box-shadow: var(--shadow-md); }',
      '  .card--picture:hover .card-picture img { scale: var(--motion-zoom); }',
      '  a:hover > .arrow { translate: calc(var(--motion-nudge) * var(--way)); }',
      '}',
      '.card--link:not(.card--picture):is(:focus-visible, :has(:focus-visible)) { translate: 0 calc(var(--motion-lift) * -1); box-shadow: var(--shadow-md); }',
      '.card--picture:is(:focus-visible, :has(:focus-visible)) .card-picture img { scale: var(--motion-zoom); }',
      'a:focus-visible > .arrow { translate: calc(var(--motion-nudge) * var(--way)); }',
      '',
      '/* Loading: bars in the place and size of what is coming (under aria-busy, hidden from a screen reader). */',
      '.skeleton { border-radius: var(--radius-sm); background: color-mix(in srgb, var(--color-muted-text) 18%, transparent); animation: breathe calc(var(--motion-skeleton-pulse) / 2) ease-in-out infinite alternate; }',
      '@keyframes breathe { to { opacity: 0.5; } }',
      '',
      '/* Done: a check that draws itself. <path class="check" pathLength="1" d="…"> */',
      '.check { stroke-dasharray: 1; animation: draw var(--motion-duration-slow) var(--motion-ease-enter) backwards; }',
      '@keyframes draw { from { stroke-dashoffset: 1; } }'
    ]);
    out = out.concat(code('css', css));

    // The digits of the identity in Arabic text ("Numbers & Calendar").
    var digits = ext.numerals === 'arab' ? 'arab' : 'latn';
    var js = [
      '// A time from tokens.css, in milliseconds (a build tool may write 400ms as .4s).',
      'const time = (name) => {',
      '  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();',
      "  return parseFloat(v) * (v.endsWith('ms') ? 1 : 1000) || 0;",
      '};',
      ''
    ];
    if (mode !== 'none')
      js = js.concat([
        '// Sections: <section data-reveal>. Hidden here, and only the ones still below the window.',
        "if ('IntersectionObserver' in window && time('--motion-section-duration')) {",
        "  const show = (s) => { s.removeAttribute('data-wait'); seen.unobserve(s); };",
        '  const seen = new IntersectionObserver((list) => {',
        '    for (const e of list) if (e.isIntersecting || e.boundingClientRect.top < 0) show(e.target);',
        "  }, { rootMargin: '0px 0px -8% 0px' });",
        "  for (const s of document.querySelectorAll('[data-reveal]')) {",
        '    if (s.getBoundingClientRect().top < innerHeight) continue;',
        "    s.setAttribute('data-wait', '');",
        '    seen.observe(s);',
        '  }',
        "  addEventListener('focusin', (e) => { const s = e.target.closest('[data-wait]'); if (s) show(s); });",
        '}',
        ''
      ]);
    js = js.concat([
      '// A number that counts, the first time it is seen. The page holds its real value, twice:',
      '// <span class="sr-only">1,250</span><span aria-hidden="true" data-count="1250">1,250</span>',
      "const format = new Intl.NumberFormat(document.documentElement.lang === 'en' ? 'en-u-nu-latn' : 'ar-u-nu-" +
        digits +
        "').format;",
      'const count = (el, from = 0) => {',
      "  const last = el.textContent, to = Number(el.dataset.count), ms = time('--motion-count'), t0 = performance.now();",
      '  const step = (t) => {',
      '    const p = ms ? Math.min(1, Math.max(0, (t - t0) / ms)) : 1;',
      '    el.textContent = p < 1 ? format(Math.round(from + (to - from) * (1 - (1 - p) ** 3))) : last;',
      '    if (p < 1) requestAnimationFrame(step);',
      '  };',
      '  if (ms) requestAnimationFrame(step);',
      '};',
      '// Only the numbers still below the window: one that is already read never jumps back to 0.',
      "if ('IntersectionObserver' in window) {",
      '  const first = new IntersectionObserver((list) => {',
      '    for (const e of list) if (e.isIntersecting) { first.unobserve(e.target); count(e.target); }',
      '  });',
      "  for (const el of document.querySelectorAll('[data-count]'))",
      '    if (el.getBoundingClientRect().top >= innerHeight) first.observe(el);',
      '}',
      '',
      '// A refused field, on sending or on leaving it. Its message and its danger border come with it.',
      "const back = 'calc(var(--motion-shake) * -1)', forth = 'var(--motion-shake)';",
      'const shake = (field) => field.animate(',
      "  { translate: ['0', back, forth, back, forth, '0'] },",
      "  { duration: time('--motion-shake-duration') }",
      ');',
      '',
      '// Loading: the skeleton only when the answer is slow, and then long enough to be seen.',
      'const load = async (box, answer) => {',
      '  let shown = 0;',
      "  const wait = setTimeout(() => { shown = performance.now(); box.setAttribute('aria-busy', 'true'); }, time('--motion-skeleton-after'));",
      '  try { return await answer; } finally {',
      '    clearTimeout(wait);',
      "    const left = shown ? time('--motion-skeleton-stay') - (performance.now() - shown) : 0;",
      '    if (left > 0) await new Promise((r) => setTimeout(r, left));',
      "    box.removeAttribute('aria-busy');",
      '  }',
      '};'
    ]);
    return out.concat(code('js', js));
  }

  return {
    lines: lines,
    revealText: revealText,
    headerLines: headerLines,
    sectionText: sectionText,
    revealOf: revealOf
  };
});
