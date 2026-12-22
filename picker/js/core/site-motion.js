/*
 * A website's own motion (phase 9, batch 1, 2026-12-22): what DESIGN.md says to a website or a landing page beyond the
 * motion every project has: the first paint, the sections that come in once, what the pointer does, the header while
 * scrolling, and the code of each in plain CSS and JavaScript (no library). The numbers are the personality's
 * (generate.siteNumbers and generate.momentNumbers), under their names in tokens.css; under reduced motion tokens.css
 * turns them to 0, so the same code then moves nothing.
 * Browser: window.Hawiya.siteMotion (load generate.js first); Node: require.
 *
 *   lines(ext, o)      -> the part under "Motion", for an identity whose motion template has a spring; else [].
 *                         o.pages false: a landing page, which has no other pages to go to
 *   revealText(ext)    -> how the ready sections come into view, in one sentence (the "Ready sections" part)
 *   headerLines(ext)   -> the header while scrolling: [line, …] with its code, for shrink and for a transparent bar
 *   sectionText(ext, block, variant) -> what replaces the text of a ready section that moves by itself, or null
 *   storyOf(ext)       -> the scroll story (batch 2): none | grow | turn | steps; none for an identity without motion
 *   storyText(ext)     -> the story in one sentence (the "Ready sections" part)
 *   storyLines(ext)    -> its rules and its code, for the chosen shape only (the end of lines); [] without one
 *   pageLines(ext, pages) -> from page to page and the moves inside a page (batch 3), with their code (the end of
 *                         lines); [] without motion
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

  /* ---------- the scroll story (batch 2) ---------- */

  function storyOf(ext) {
    var n = numbers(ext);
    var s = ext && ext.site && ext.site.sections;
    if (!n || n.still || !s) return 'none';
    return s.story || 'none';
  }
  var STORY_WORDS = {
    grow: 'a picture of the product starts as a card and **grows** with the scroll until it fills the window; then its text comes up over it',
    turn: 'the product **turns** with the scroll and rests at every feature, whose text passes beside it',
    steps: 'the **steps** pass beside a picture that stays, and it changes with each one'
  };
  function storyText(ext) {
    var kind = storyOf(ext);
    if (kind === 'none') {
      var n = numbers(ext);
      return (
        'none' +
        (n && n.still ? ' (the identity has no motion)' : '') +
        ': no section stays in place or moves with the scroll.'
      );
    }
    return (
      '`' +
      kind +
      '`: ' +
      STORY_WORDS[kind] +
      '. One section of the page, following the visitor\'s own scroll; its rules and its code are under "Motion" ("The scroll story").'
    );
  }

  var SKIP = '  <a class="story-skip" href="#after-story">تخطَّ العرض</a> <!-- in English: Skip the show -->';
  var AFTER = '<section id="after-story" tabindex="-1">…</section> <!-- the next section -->';
  var SKIP_CSS = [
    '.story { position: relative; }',
    '.story-skip { position: absolute; z-index: 2; inset-block-start: var(--space-4); inset-inline-start: var(--space-4); padding: var(--space-3) var(--space-4); border-radius: var(--radius-md); background: var(--color-background); color: var(--color-on-surface); }',
    '.story-skip:not(:focus) { inline-size: 1px; block-size: 1px; padding: 0; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }'
  ];
  var STORY_HTML = {
    grow: [
      '<section class="story" aria-labelledby="story-title">',
      SKIP,
      '  <div class="story-pin">',
      '    <img class="story-picture" src="…" alt="…" width="2400" height="1350" loading="lazy" decoding="async">',
      '  </div>',
      '  <div class="story-text"><h2 id="story-title">…</h2><p>…</p></div>',
      '</section>',
      AFTER
    ],
    turn: [
      '<!-- data-turn: the pictures, {n} from 1 to data-frames; the first is the one the page shows without the turn -->',
      '<section class="story" aria-labelledby="story-title" data-turn="/pictures/turn-{n}.webp" data-frames="FRAMES">',
      SKIP,
      '  <h2 id="story-title">…</h2>',
      '  <div class="story-turn">',
      '    <div class="story-pin">',
      '      <img class="story-picture" src="/pictures/turn-1.webp" alt="…" width="900" height="900" loading="lazy" decoding="async">',
      '      <canvas class="story-frames" aria-hidden="true"></canvas>',
      '    </div>',
      '    <div class="story-texts">',
      '      <!-- one text for each stop, three or four in all; data-picture: the picture it rests on, the first text on 1 -->',
      '      <div class="story-text" data-picture="1"><h3>…</h3><p>…</p></div>',
      '    </div>',
      '  </div>',
      '</section>',
      AFTER
    ],
    steps: [
      '<section class="story" aria-labelledby="story-title">',
      SKIP,
      '  <h2 id="story-title">…</h2>',
      '  <div class="story-steps" style="--n: 3"> <!-- --n: how many steps, three to five; --i: which one, from 0 -->',
      '    <div class="story-step" style="--i: 0">',
      '      <div class="story-text"><h3>…</h3><p>…</p></div>',
      '      <img class="story-picture" src="…" alt="…" width="1000" height="1000" loading="lazy" decoding="async">',
      '    </div>',
      '    <div class="story-step" style="--i: 1">…</div>',
      '    <div class="story-step" style="--i: 2">…</div>',
      '  </div>',
      '</section>',
      AFTER
    ]
  };
  // What is behind a picture without a background of its own, as in the preview (scenes/story.js).
  var STAGE =
    '.story { --stage: radial-gradient(70% 80% at 50% 42%, color-mix(in srgb, var(--color-primary) 26%, var(--color-background)), color-mix(in srgb, var(--color-primary) 9%, var(--color-background))); } /* the stage behind a transparent picture */';
  var STORY_CSS = {
    grow: [
      '.story-picture { display: block; inline-size: 100%; block-size: auto; border-radius: var(--radius-lg); }',
      '.story-text { max-inline-size: 28rem; margin: var(--space-4) var(--space-6); padding: var(--space-6); border-radius: var(--radius-lg); background: var(--color-background); color: var(--color-on-surface); }',
      '',
      '/* The movement. Without it (an older browser, reduced motion, print) the rules above are the whole section. */',
      '@supports (animation-timeline: view()) {',
      '  @media screen and (prefers-reduced-motion: no-preference) {',
      '    .story { --grow: calc(var(--motion-story-length) * 100svh); view-timeline: --story block; }',
      '    section.story { padding-inline: 0; } /* edge to edge, also in a page that pads its sections */',
      '    .story-pin { position: sticky; inset-block-start: 0; block-size: 100lvh; overflow: clip; } /* lvh: to the end of the window, also once a phone folds its address bar */',
      '    .story-picture { /* a little larger than the window, so its round corners end outside it */',
      '      position: absolute; inset: calc(var(--radius-lg) * -1); max-inline-size: none; object-fit: cover;',
      '      inline-size: calc(100% + 2 * var(--radius-lg)); block-size: calc(100% + 2 * var(--radius-lg));',
      '      animation: story-grow linear both; animation-timeline: --story; animation-range: contain 0% contain var(--grow);',
      '    }',
      '    .story-text { position: relative; margin-block: var(--grow) 12svh; } /* it comes up once the picture is full */',
      '  }',
      '  @media screen and (prefers-reduced-motion: no-preference) and (max-width: 44rem) {',
      '    .story { --grow: calc(var(--motion-story-length) * 60svh); } /* shorter on a phone */',
      '  }',
      '}',
      '@keyframes story-grow { from { scale: var(--motion-story-from); } }'
    ],
    turn: [
      STAGE,
      '.story-pin { background: var(--stage); border-radius: var(--radius-lg); }',
      '.story-picture { display: block; inline-size: 100%; block-size: auto; }',
      '.story-frames { display: none; }',
      '.story-text { margin-block: var(--space-6); }',
      '@media (min-width: 60rem) { .story-turn { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr); column-gap: var(--space-8); align-items: center; } .story-texts { grid-area: 1 / 1; } .story-pin { grid-area: 1 / 2; } }',
      '',
      '/* The movement. Without it (no script, reduced motion, a phone on its side, print) the rules above are the whole section. */',
      '@media screen and (scripting: enabled) and (min-height: 28.01rem) and (prefers-reduced-motion: no-preference) {',
      '  .story-turn { --stop: calc(var(--motion-story-length) * 100svh); --edge: calc((100svh - var(--stop)) / 2); display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr); column-gap: var(--space-8); align-items: start; }',
      '  .story-texts { grid-area: 1 / 1; }',
      '  .story-text { display: grid; align-content: center; min-block-size: var(--stop); margin: 0; }',
      '  .story-pin { grid-area: 1 / 2; align-self: start; position: sticky; inset-block-start: var(--edge); block-size: var(--stop); }',
      '  .story-pin > * { display: block; position: absolute; inset: 0; inline-size: 100%; block-size: 100%; object-fit: contain; }',
      '  .story[data-turning] .story-picture { opacity: 0; } /* the canvas shows it now; its words stay for a screen reader */',
      '}',
      '@media screen and (scripting: enabled) and (min-height: 28.01rem) and (prefers-reduced-motion: no-preference) and (max-width: 60rem) {',
      '  /* On a phone the product stays at the top and the texts pass under it. --bar: the height of a header that stays. */',
      '  .story-turn { --bar: 4rem; display: block; }',
      '  .story-pin { z-index: 1; inset-block-start: var(--bar); block-size: 38svh; }',
      '  .story-text { min-block-size: 50svh; }',
      '}'
    ],
    steps: [
      STAGE,
      '.story-step { display: grid; gap: var(--space-4); margin-block-end: var(--space-7); }',
      '.story-picture { display: block; inline-size: 100%; block-size: auto; border-radius: var(--radius-lg); background: var(--stage); }',
      '@media (min-width: 60rem) { .story-step { grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr); gap: var(--space-8); align-items: center; } }',
      '',
      '/* The movement, on a wide window. Without it (a phone, an older browser, reduced motion, print) the rules above are',
      '   the whole section: each step has its own picture. */',
      '@supports (animation-timeline: view()) {',
      '  @media screen and (min-width: 60rem) and (prefers-reduced-motion: no-preference) {',
      '    .story-steps { --stop: calc(var(--motion-story-length) * 100svh); --edge: calc((100svh - var(--stop)) / 2); display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr); column-gap: var(--space-8); padding-block: var(--edge); margin-block-start: calc(var(--space-6) - var(--edge)); view-timeline: --story block; }',
      '    .story-step { display: contents; }',
      '    .story-text { grid-column: 1; grid-row: calc(var(--i) + 1); display: grid; align-content: center; min-block-size: var(--stop); }',
      '    .story-picture { /* all in one place, each over the one before it: hence the background */',
      '      grid-column: 2; grid-row: 1 / span var(--n); align-self: start; position: sticky; inset-block-start: var(--edge); block-size: var(--stop); object-fit: contain;',
      '      animation: story-in linear both; animation-timeline: --story;',
      '      animation-range: contain calc((var(--i) - 0.6) / (var(--n) - 1) * 100%) contain calc((var(--i) - 0.4) / (var(--n) - 1) * 100%);',
      '    }',
      '    .story-step:first-child .story-picture { animation: none; }',
      '  }',
      '}',
      '@keyframes story-in { from { opacity: 0; } }'
    ]
  };
  var TURN_JS = [
    '// The turn: it only reads where the texts are and draws the picture that belongs there. The page scrolls by itself.',
    "const calm = matchMedia('(prefers-reduced-motion: reduce), (max-height: 28rem)'); // as in the CSS: the still form",
    'const turn = (story) => {',
    "  const texts = [...story.querySelectorAll('.story-text')], pin = story.querySelector('.story-pin');",
    "  const first = pin.querySelector('img'), canvas = pin.querySelector('canvas'), pen = canvas.getContext('2d');",
    "  const narrow = matchMedia('(max-width: 60rem)');",
    '  // Every second picture on a phone, and for a visitor who saves data.',
    '  const every = narrow.matches || navigator.connection?.saveData ? 2 : 1;',
    "  const files = Array.from({ length: Number(story.dataset.frames) }, (_, k) => story.dataset.turn.replace('{n}', k + 1)).filter((_, k) => k % every === 0);",
    '  let pictures = [], drawn = 0, asked = false;',
    '  // The picture each text rests on (its data-picture, or spread evenly), from 0.',
    '  const rest = texts.map((t, k) => t.dataset.picture ? t.dataset.picture - 1 : (k * (story.dataset.frames - 1)) / Math.max(1, texts.length - 1));',
    '  // The picture for this place in the scroll; around the middle of each text it does not change.',
    '  const part = () => {',
    '    // Measured from the product, never from innerHeight: that one changes with the address bar of a phone.',
    '    const p = pin.getBoundingClientRect(), middle = narrow.matches ? p.bottom + texts[0].offsetHeight / 2 : (p.top + p.bottom) / 2;',
    '    const at = texts.map((t) => { const b = t.getBoundingClientRect(); return (b.top + b.bottom) / 2 - middle; });',
    '    const next = at.findIndex((y) => y > 0);',
    '    if (next < 1) return rest.at(next); // before the first text, or after the last',
    '    const go = Math.min(1, Math.max(0, (-at[next - 1] / (at[next] - at[next - 1]) - 0.2) / 0.6));',
    '    return rest[next - 1] + (rest[next] - rest[next - 1]) * go * go * (3 - 2 * go);',
    '  };',
    '  const show = () => { pen.clearRect(0, 0, canvas.width, canvas.height); pen.drawImage(pictures[drawn], 0, 0, canvas.width, canvas.height); };',
    '  const draw = () => {',
    '    asked = false;',
    '    const far = Math.min(pictures.length - 1, Math.round(part() / every)) - drawn;',
    '    if (!far) return;',
    '    // After a large step (a mouse, a key) it turns through the pictures between, within a few frames.',
    '    drawn += Math.sign(far) * Math.ceil(Math.abs(far) / 4);',
    '    show();',
    '    follow();',
    '  };',
    '  const follow = () => { if (!asked) { asked = true; requestAnimationFrame(draw); } };',
    '  const load = async () => {',
    "    first.loading = 'eager';",
    '    pictures = await Promise.all(files.map(async (src, k) => {',
    '      const p = k ? Object.assign(new Image(), { src }) : first;',
    '      try { await p.decode(); return p; } catch { return null; }',
    '    }));',
    '    if (!pictures[0]) return;',
    '    pictures.forEach((p, k) => { pictures[k] = p ?? pictures[k - 1]; }); // one that failed: the one before it',
    '    canvas.width = first.naturalWidth; canvas.height = first.naturalHeight;',
    '    show();',
    "    story.setAttribute('data-turning', '');",
    '    // It listens only while the story is in the window.',
    '    new IntersectionObserver(([e]) => {',
    "      (e.isIntersecting ? addEventListener : removeEventListener)('scroll', follow, { passive: true });",
    '      follow();',
    '    }).observe(story);',
    '  };',
    '  // The pictures are asked for when the page has loaded, the visitor has begun to scroll and the story is one window away.',
    "  const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) { near.disconnect(); load(); } }, { rootMargin: '100% 0px' });",
    "  const begin = () => (scrollY > 0 ? near.observe(story) : addEventListener('scroll', () => near.observe(story), { once: true, passive: true }));",
    "  if (document.readyState === 'complete') begin();",
    "  else addEventListener('load', begin);",
    '};',
    "if (!calm.matches) document.querySelectorAll('.story[data-turn]').forEach(turn);"
  ];

  function storyLines(ext) {
    var kind = storyOf(ext);
    if (kind === 'none') return [];
    var n = numbers(ext);
    var quiet = n.storyFrames < 24;
    var out = ['### The scroll story (`' + kind + '`)', ''];
    out.push(
      'One section of the page: ' +
        STORY_WORDS[kind] +
        '. ' +
        (kind === 'turn' ? 'Plain CSS and one small script' : 'Plain CSS, no script') +
        ', no library.',
      ''
    );
    out.push(
      "- **Where:** the first section after the first screen, or the one that shows the product's features, on the page that presents the product (a landing page, a home page, a product's own page). Never the first screen itself, and never on a checkout, a form or an account page. One story on a page; two at most on a long one, with other sections between them." +
        // The screens' layouts (patterns.js) say "the same order of parts" and know nothing of it.
        (ext.blueprint
          ? ' The layouts of the screens ("Reference layouts") do not draw it: put it there as a child of the outermost element, between two of their parts, whose order stays.'
          : ''),
      "- **The scroll is the visitor's.** The movement follows it and goes back with it, at the speed the page always has: no `wheel` or `touchmove` listener, no `preventDefault`, no `scroll-snap`, no smooth-scroll script, no `scrollTo`. The space key, the arrows, a search in the page and a link into the section work as everywhere else, because its texts are ordinary text in the ordinary flow.",
      '- **Before it, a link to skip it** (the first thing in the section, seen when it has the focus) goes to the section after it.'
    );
    if (kind === 'grow')
      out.push(
        '- **Its size:** the picture grows from `--motion-story-from` (' +
          n.storyFrom +
          ' of the window' +
          (quiet ? '; a small movement, as the identity is quiet' : '') +
          ') over `--motion-story-length` (' +
          n.storyLength +
          ') windows of scrolling, 0.6 of that on a phone. The text is a card with its own background, so it reads over any picture.',
        '- **The picture:** one, wide (about 2400px, 16:9), the product near its middle with room around it: a tall window cuts the sides. `loading="lazy"`, with its `width` and `height`.'
      );
    if (kind === 'turn')
      out.push(
        '- **Its size:** ' +
          (quiet
            ? '**12 pictures** of a small turn (about 60 degrees; the identity is quiet)'
            : '**24 pictures** of one turn') +
          ', 1 MB in all at most (about 40 KB each: WebP or AVIF, 900px); a phone and a visitor who saves data get every second one. Each text takes `--motion-story-length` (' +
          n.storyStop +
          ') of a window; the product rests while a text is in the middle and turns between two.',
        '- **The pictures** are one product, one light, one camera, turned by the same angle from each to the next, on a transparent background and all cropped alike, the product filling about four fifths of the width. Each text rests on the picture that shows what it is about (`data-picture`). They are asked for only after the page has loaded, the visitor has begun to scroll and the story is one window away; until then the first picture is there, and one that fails is replaced by the one before it.',
        '- **On a phone** a key that floats over the page (back to top, WhatsApp) is hidden while the story is in the window: it would cover its texts.',
        '- **No such pictures?** Say so to the user, and build the section in its still form (one picture, the texts beside it), or choose the shape `grow` in Hawiya: it needs one picture only. Never turn a flat photo with a CSS rotation.'
      );
    if (kind === 'steps')
      out.push(
        '- **Its size:** three to five steps, two or three short sentences each; each takes `--motion-story-length` (' +
          n.storyStop +
          ') of a window. The next picture fades in over the one before it halfway between two texts.',
        '- **The pictures:** one for each step, all in one size (about 1000px, 1:1), the product filling about four fifths of each; a transparent one shows the stage (`--stage`) behind it.',
        '- **On a phone** nothing stays in place: each step is its text and its picture under it.'
      );
    out.push(
      '- **Arabic:** the texts are on the start side (the right in Arabic), the picture on the other, from the grid itself. The picture is never mirrored' +
        (kind === 'turn' ? ', and it turns the same way in both languages' : '') +
        '.',
      '- **What breaks it:** an ancestor with `overflow: hidden` or `auto` ends the staying in place (use `overflow: clip`, also for a page that must not scroll sideways); so does a parent that is only as tall as the picture. Do not give the section `data-reveal`: it has its own movement. Heights are in `svh`, never `vh` or `dvh`: the address bar of a phone must not make the picture jump.' +
        (kind === 'grow' ? ' Only the picture that fills the window is in `lvh`, which does not change either.' : ''),
      '- **Without movement** (reduced motion, an older browser, print' +
        (kind === 'turn' ? ', no script' : '') +
        ') the section has its natural height, the picture in its final form and the texts with it: no empty screens to scroll through.',
      ''
    );
    out = out.concat(
      code(
        'html',
        STORY_HTML[kind].map(function (l) {
          return l.replace('FRAMES', String(n.storyFrames));
        })
      )
    );
    out = out.concat(code('css', SKIP_CSS.concat(STORY_CSS[kind])));
    return kind === 'turn' ? out.concat(code('js', TURN_JS)) : out;
  }

  /* ---------- from page to page (batch 3) ---------- */
  var PAGE_HTML = [
    '<!-- Pages of HTML, in the <head>: the first paint waits until the page is read as far as #read, so the card or the picture is there to move to -->',
    '<link rel="expect" href="#read" blocking="render">',
    '<!-- In a list (a grid, a rail, «related»): the card, the link in it and its picture. data-id: for the moves inside the page -->',
    '<article class="card card--link card--picture" data-card data-id="oud-oil">',
    '  <a href="/products/oud-oil"><span class="card-picture"><img src="oud-600.webp" alt="…" width="600" height="600" loading="lazy"></span><h3>…</h3></a>',
    '</article>',
    '<!-- At the top of its own page: the same picture, large, over the small one that is already loaded (a transparent picture goes without the background). A badge on it is in the same frame, so it goes with it -->',
    '<div class="card-picture" data-opened><img src="oud-1600.webp" alt="…" width="1600" height="1600" fetchpriority="high" style="background: url(oud-600.webp) center / cover"></div>',
    '<!-- Right after the list, or after the picture on its own page -->',
    '<i id="read" hidden></i>',
    '<!-- The steps of a checkout, each with a path of its own: each says which one it is -->',
    '<main data-step="2">…</main>'
  ];
  function pageCss(stays) {
    return [
      '/* From page to page. Every page of the site has these rules. */',
      '@media (prefers-reduced-motion: no-preference) {',
      '  @view-transition { navigation: auto; } /* pages of HTML; an app calls turnPage instead */',
      '}'
    ].concat(
      stays
        ? [
            '.hw-header { view-transition-name: header; } /* it stays in its place, over the picture */',
            '::view-transition-group(header) { z-index: 1; }'
          ]
        : [],
      [
        '::view-transition { background: var(--color-background); }',
        '::view-transition-group(*), ::view-transition-old(*), ::view-transition-new(*) { animation-duration: var(--motion-page-duration); animation-timing-function: var(--motion-ease-standard); }',
        '',
        '/* The picture that grows. The browser moves its box; the two pictures fill it, whatever their shapes. */',
        '::view-transition-group(opened) { overflow: clip; border-radius: var(--radius-lg); }',
        '::view-transition-group(opened), ::view-transition-old(opened), ::view-transition-new(opened) { animation-duration: var(--motion-open-duration); }',
        '::view-transition-old(opened), ::view-transition-new(opened) { inline-size: 100%; block-size: 100%; object-fit: cover; }',
        '',
        '/* The steps of the checkout. The next one comes from the side the text goes to (--way is above). */',
        'html[data-way="next"] { --side: var(--way); }',
        'html[data-way="back"] { --side: calc(var(--way) * -1); }',
        'html[data-way]::view-transition-old(root) { animation-name: page-out; }',
        'html[data-way]::view-transition-new(root) { animation-name: page-in; }',
        '@keyframes page-out { to { opacity: 0; translate: calc(var(--side) * var(--motion-section-distance) * -1) 0; } }',
        '@keyframes page-in { from { opacity: 0; translate: calc(var(--side) * var(--motion-section-distance)) 0; } }'
      ]
    );
  }
  // What both ways begin with: which picture goes from page to page, and which step comes after which.
  var PAGE_BOTH = [
    '// Both ways begin with this: which picture grows, and whether a step goes forward or back.',
    "const bare = (address) => address.split('#')[0];",
    "const cardLinks = (address) => [...document.links].filter((a) => bare(a.href) === bare(address) && a.closest('[data-card]'));",
    "const underBar = () => Math.max(0, document.querySelector('.hw-header')?.getBoundingClientRect().bottom ?? 0); // behind the header is not seen",
    'const inWindow = (el) => { const b = el.getBoundingClientRect(); return b.bottom > underBar() && b.top < innerHeight && b.right > 0 && b.left < innerWidth; };',
    '// The frame, not the <img> in it: under the pointer the picture is a little larger than its frame.',
    "const cardPicture = (address) => cardLinks(address).map((a) => a.closest('[data-card]')).map((c) => c.querySelector('.card-picture') ?? c.querySelector('img')).find((p) => p && inWindow(p));",
    "const ownPicture = () => [...document.querySelectorAll('[data-opened]')].find(inWindow);",
    "// The card that is opened. On Back the page's own picture goes back into its card, even where a card here shows the page before it.",
    "const opened = (to, back) => (back && document.querySelector('[data-opened]') ? undefined : cardPicture(to));",
    "const step = () => document.querySelector('[data-step]')?.dataset.step;",
    'let held;',
    'const hold = (picture) => { // one picture at a time: two with one name, and the browser drops the whole transition',
    "  if (held) held.style.viewTransitionName = '';",
    '  held = picture;',
    "  if (held) held.style.viewTransitionName = 'opened';",
    '};',
    'const done = () => { hold(null); delete document.documentElement.dataset.way; };',
    'const goingBy = (was) => {',
    '  const by = step() - was;',
    "  if (by) document.documentElement.dataset.way = by > 0 ? 'next' : 'back';",
    '  else delete document.documentElement.dataset.way;',
    '};',
    '// While a page moves, the window shows pictures of it, and a press on them reaches nothing. So a press ends the move',
    '// at once, and goes to what is under it.',
    'let moving, pressed;',
    'const follow = async (view) => {',
    '  moving = view;',
    '  view.ready.catch(() => {}); // a quick second press skips it',
    '  await view.finished.catch(() => {});',
    '  if (moving === view) { moving = undefined; done(); }',
    '};',
    "addEventListener('pointerdown', () => { pressed = moving; moving?.skipTransition(); }, true);",
    "addEventListener('click', async (e) => {",
    '  if (!pressed || e.target !== document.documentElement) return;',
    '  await pressed.finished.catch(() => {});',
    "  document.elementFromPoint(e.clientX, e.clientY)?.closest('a[href], button, input, select, label')?.click();",
    '}, true);'
  ];
  // Without a header that stays at the top, nothing is behind it.
  function bothLines(stays) {
    if (stays) return PAGE_BOTH;
    return PAGE_BOTH.filter(function (l) {
      return l.indexOf('const underBar') !== 0;
    }).map(function (l) {
      return l.replace('underBar()', '0');
    });
  }
  var PAGE_HTML_JS = [
    '// 1. Pages of HTML. In the <head> of every page, as a classic script: not a module, no `defer`, no `async`,',
    '//    or it comes too late for the first paint of the new page.',
    "addEventListener('pageswap', (e) => { // this page leaves",
    '  const to = e.activation?.entry?.url;',
    '  if (!e.viewTransition || !to) return;',
    '  const { from, entry, navigationType } = e.activation;',
    "  const card = opened(to, navigationType === 'traverse' && entry.index < (from?.index ?? Infinity));",
    '  hold(card ?? ownPicture());',
    "  sessionStorage.setItem('left', JSON.stringify({ from: location.href, card: Boolean(card), step: step() }));",
    '  follow(e.viewTransition);',
    '});',
    "addEventListener('pagereveal', (e) => { // this page arrives, by a link or by Back",
    '  if (!e.viewTransition) return;',
    "  const left = JSON.parse(sessionStorage.getItem('left') ?? '{}');",
    '  hold(left.card ? ownPicture() : left.from && cardPicture(left.from));',
    '  goingBy(left.step);',
    '  follow(e.viewTransition);',
    '});'
  ];
  var PAGE_APP_JS = [
    '// 2. An app that draws its pages itself (React and its like). Every change of the address goes through turnPage, Back too,',
    '//    after it has changed. draw() puts the new page in the document and returns when it is there; what the page still has',
    '//    to fetch comes after, in its own place. time() is in the code above, rearrange() below.',
    'const places = new Map(); // how far each step of the history was scrolled',
    'const visit = () => history.state?.key ?? bare(location.href); // React Router and its like give each one a key',
    'let here = location.href, at = visit(); // what is in the document now',
    'let swiped = false, newest = 0;',
    "history.scrollRestoration = 'manual';",
    "addEventListener('popstate', (e) => { swiped = e.hasUAVisualTransition; }, true); // the phone's own swipe has already moved the page",
    'let pointed = false; // by a finger or the mouse, not by a key: Safari would draw the outline of the focus around the title',
    "addEventListener('pointerdown', () => { pointed = true; }, true);",
    "addEventListener('keydown', () => { pointed = false; }, true);",
    'const path = (address) => new URL(address).pathname;',
    '// A lazy picture that is drawn again comes a moment late: no empty frame goes back into its card.',
    'const loaded = (picture) => {',
    "  const img = picture?.querySelector('img');",
    '  if (!img || img.complete) return;',
    "  img.loading = 'eager';",
    '  return Promise.race([img.decode().catch(() => {}), new Promise((r) => setTimeout(r, 80))]);',
    '};',
    'const turnPage = async (draw, { back = false } = {}) => {',
    '  const mine = ++newest, from = here, to = location.href, next = visit(), was = step(), swipe = back && swiped;',
    '  swiped = false;',
    '  places.set(at, scrollY);',
    '  const inside = path(from) === path(to); // the same page with another filter in its address: only its things move',
    '  const card = !inside && opened(to, back);',
    '  const put = async () => {',
    '    if (mine !== newest) return; // another page was asked for since',
    '    hold(null);',
    '    await draw();',
    '    [here, at] = [to, next];',
    "    scrollTo({ top: back ? places.get(next) ?? 0 : 0, behavior: 'instant' });",
    '    const picture = card ? ownPicture() : cardPicture(from);',
    '    if (back) await loaded(picture);',
    '    hold(picture);',
    '    goingBy(was);',
    '    // The focus: the title of the new page (<h1 tabindex="-1">), or on Back the card that was opened.',
    "    const start = (back && cardLinks(from)[0]) || document.querySelector('h1');",
    '    start?.focus({ preventScroll: true, ...(pointed && { focusVisible: false }) });',
    '  };',
    "  if (inside || !document.startViewTransition || !time('--motion-page-duration') || swipe) {",
    '    await null;',
    '    if (!inside) await put();',
    "    else if (mine === newest) rearrange(document.querySelector('main'), () => { draw(); [here, at] = [to, next]; });",
    '    if (mine === newest) done();',
    '    return;',
    '  }',
    '  hold(card || ownPicture());',
    '  await follow(document.startViewTransition(put));',
    '};'
  ];
  var PAGE_REACT = [
    '// React with React Router: the pages are drawn from `shown`, which follows the address through turnPage. A filter is',
    "// a link or navigate('?kind=…', { replace: true }): the same way.",
    'function Pages() {',
    '  const live = useLocation(), kind = useNavigationType();',
    '  const [shown, setShown] = useState(live);',
    '  useLayoutEffect(() => {',
    "    if (live !== shown) turnPage(() => flushSync(() => setShown(live)), { back: kind === 'POP' });",
    '  }, [live]);',
    '  return <Routes location={shown}>…</Routes>;',
    '}'
  ];
  var MOVE_JS = [
    '// Inside a page: `draw` changes the list (a filter, a sort, grid to list), and what stays goes to its new place from',
    '// where it is seen now, also in the middle of the move before. What comes from outside the window fades in: no long flights.',
    '// `main { overflow-x: clip; }`, or a wide thing on its way makes the page scroll sideways. In React: draw = () => flushSync(() => setFilter(…)).',
    'const rearrange = (box, draw) => {',
    "  const side = getComputedStyle(box).direction === 'rtl' ? 'right' : 'left';",
    "  const things = () => [...box.querySelectorAll('[data-id]')].filter((n) => n.getClientRects().length); // not the ones a filter has hidden",
    '  // How a thing is seen: its place, how far it has faded in, and its picture, which has another size in a list than in a grid.',
    '  const look = (n) => {',
    "    const picture = n.querySelector('.card-picture');",
    '    return { n, picture, at: n.getBoundingClientRect(), shown: Number(getComputedStyle(n).opacity), frame: picture?.getBoundingClientRect() };',
    '  };',
    '  const was = new Map(things().map((n) => [n.dataset.id, look(n)]));',
    '  draw();',
    "  const how = { id: 'move', duration: time('--motion-duration-slow'), easing: getComputedStyle(box).getPropertyValue('--motion-ease-standard') };",
    '  if (!how.duration) return;',
    "  for (const a of box.getAnimations({ subtree: true })) if (a.id === 'move') a.cancel();",
    '  for (const b of things().map(look)) {',
    '    const a = was.get(b.n.dataset.id), go = (n, frame) => n.animate([{ ...frame, offset: 0 }], how); // from this to how it is',
    '    was.delete(b.n.dataset.id);',
    '    if (!a || a.at.bottom < 0 || a.at.top > innerHeight) { go(b.n, { opacity: 0 }); continue; } // new here',
    '    if (a.shown < b.shown) go(b.n, { opacity: a.shown });',
    '    if (a.at[side] !== b.at[side] || a.at.top !== b.at.top) go(b.n, { translate: `${a.at[side] - b.at[side]}px ${a.at.top - b.at.top}px` });',
    '    if (!a.frame || !b.frame || Math.abs(a.frame.width - b.frame.width) < 1) continue;',
    '    const x = a.frame[side] - a.at[side] - b.frame[side] + b.at[side], y = a.frame.top - a.at.top - b.frame.top + b.at.top;',
    "    b.picture.animate({ transformOrigin: [`${side} top`, `${side} top`], translate: [`${x}px ${y}px`, '0px 0px'], scale: [a.frame.width / b.frame.width, 1] }, how);",
    '  }',
    '  for (const { n, at, shown } of was.values()) { // what leaves fades where it was, behind the others',
    '    if (at.bottom < 0 || at.top > innerHeight) continue;',
    '    const copy = n.cloneNode(true);',
    "    for (const a of ['id', 'hidden', 'data-id', 'data-card']) copy.removeAttribute(a);",
    '    copy.inert = true;',
    "    copy.setAttribute('aria-hidden', 'true');",
    '    copy.style.cssText += `position: fixed; margin: 0; left: ${at.left}px; top: ${at.top}px; inline-size: ${at.width}px; block-size: ${at.height}px;`;',
    '    box.prepend(copy);',
    "    copy.animate({ opacity: [shown, 0] }, { duration: time('--motion-duration-fast'), fill: 'forwards' }).onfinish = () => copy.remove();",
    '  }',
    '};'
  ];

  // pages: false for a landing page, which has only the moves inside it.
  function pageLines(ext, pages) {
    var n = numbers(ext);
    if (!n || n.still) return [];
    var hd = ext.site && ext.site.header;
    var stays = !!hd && !!hd.sticky && hd.sticky !== 'none';
    var out = [pages ? '### From page to page, and inside a page' : '### Moves inside the page', ''];
    if (pages)
      out.push(
        "The browser's own view transitions: CSS and a short script, no library. A browser without them (about one visitor in ten) opens the page as it always did, and nothing is loaded to make up for it.",
        '',
        '- **A card becomes its page.** The picture of the card that was pressed (a product, an article, a project) grows from its place into the picture at the top of its page, in `--motion-open-duration` (' +
          n.openDuration +
          'ms) with `--motion-ease-standard`, while the rest changes under it. On Back it shrinks into the same card, where that card is in the window. Only the picture grows, with what lies on it in its frame (a badge, a heart): the title and the price change with the page, and one picture at a time. Something else that covers the picture on its page (a sheet or a bar of keys on a phone) takes a `view-transition-name` of its own there, or it is hidden until the picture has arrived.',
        '- **Every other page** changes with a short fade, `--motion-page-duration` (' +
          n.pageDuration +
          'ms)' +
          (stays ? ', and the header stays in its place through it' : '') +
          '. Pages never slide, for a site is not a row of steps; no curtain, no loading screen between them.',
        '- **Steps** (a checkout or a form in steps, where there is one) are the exception: the next one comes in from the side the text goes to (from the left in Arabic, from the right in English) by `--motion-section-distance` (' +
          n.sectionDistance +
          'px), and the one before it from the other side. What is the same on both stays in its place: the line of the steps and the summary beside them take a `view-transition-name` each (`steps`, `summary`). The page that says it is done is no step: it opens with the short fade, and its check draws after it (`animation-delay: var(--motion-page-duration)`).',
        '- **It never makes the visitor wait.** It starts when the new page is ready, and a page that takes long opens plainly. Both pictures have their `width` and `height`, and the large one lies over the small file the card has already loaded, so what grows is never an empty frame.',
        '- **Back brings the same list.** The filters, the order and the view are in the address (`?color=…&sort=…`), so Back, a reload and a sent link show the same things. No `unload` handler and no `Cache-Control: no-store` on these pages: then the browser brings the page back as it was, with its scroll and its focus.',
        '- **Keyboard and screen reader:** every page has its own `<title>` and one `<h1>`. Between pages of HTML the browser does the rest; in an app the code below puts the focus on the title of the new page, and on Back on the card that was opened. Change `document.title` there too: a screen reader says it. An open menu closes before the page changes.',
        '- **In an app** the code of the sections and the numbers above runs again after a page is opened, never on Back: what was already seen is simply there. A list that is drawn again takes its pictures without `loading="lazy"`: they are already loaded.'
      );
    out.push(
      '- **Inside a page** (a filter, a sort, grid to list): what stays moves to its new place in `--motion-duration-slow`, a picture that is larger or smaller there goes to its new size, what is new fades in, and what a filter leaves out fades where it was in `--motion-duration-fast` (a thing the visitor removes leaves as "Moments and states" says). No skeleton and no empty moment while the things are already in the page. The focus stays on the filter that was pressed, and the number of results is said in a `role="status"`, with the name of the filter in it: two filters with the same number would say nothing.',
      '- **Tabs:** the mark moves to the chosen tab (an element with a `data-id` of its own, through `rearrange`, and `pointer-events: none`: on its way it lies over the other tabs), and the panel fades in with `--motion-duration-base`; a panel never slides.',
      '- **Under reduced motion** ' + (pages ? 'pages and lists' : 'lists') + ' change at once.',
      ''
    );
    if (!pages) return out.concat(code('js', MOVE_JS));
    out = out.concat(code('html', PAGE_HTML), code('css', pageCss(stays)), code('js', bothLines(stays)));
    out.push('Then **one** of the two, as the site is built:', '');
    out = out.concat(code('js', PAGE_HTML_JS), code('js', PAGE_APP_JS), code('jsx', PAGE_REACT));
    out.push(
      "(React's own `<ViewTransition>` does it too, with the same names and the same CSS; never both on one page. Try Back with it: a change that comes from the browser's own key may not move there. And on a page in Arabic the whole move is a blank window with it, without this line: `::view-transition { inset-inline: auto; left: 0; inline-size: 100%; }`.)",
      '',
      'And for both, inside a page:',
      ''
    );
    return out.concat(code('js', MOVE_JS));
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

  function lines(ext, o) {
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
              'px; ' +
              (storyOf(ext) === 'none' ? 'the one movement' : 'with the scroll story, the one movement') +
              ' larger than `--motion-distance`)'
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
        "const cameBack = performance.getEntriesByType('navigation')[0]?.type === 'back_forward'; // what was already seen is simply there",
        "if ('IntersectionObserver' in window && time('--motion-section-duration') && !cameBack) {",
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
      "const locale = document.documentElement.lang === 'en' ? 'en-u-nu-latn' : 'ar-u-nu-" + digits + "';",
      'const count = (el, from = 0) => {',
      "  const last = el.textContent, to = Number(el.dataset.count), ms = time('--motion-count'), t0 = performance.now();",
      "  const places = (el.dataset.count.split('.')[1] || '').length; // 1.2 counts as 0.1, 0.2 …",
      '  const say = new Intl.NumberFormat(locale, { minimumFractionDigits: places, maximumFractionDigits: places }).format;',
      '  const step = (t) => {',
      '    const p = ms ? Math.min(1, Math.max(0, (t - t0) / ms)) : 1;',
      '    el.textContent = p < 1 ? say(from + (to - from) * (1 - (1 - p) ** 3)) : last;',
      '    if (p < 1) requestAnimationFrame(step);',
      '  };',
      '  if (ms) requestAnimationFrame(step);',
      '};',
      '// Only the numbers still below the window: one that is already read never jumps back to 0.',
      "if ('IntersectionObserver' in window) {",
      '  const first = new IntersectionObserver((list) => {',
      '    for (const e of list) if (e.isIntersecting) {',
      '      first.unobserve(e.target);',
      '      // Reached by a jump, it is already in the middle of the window, and read: it stays.',
      '      if (e.boundingClientRect.top > innerHeight / 2) count(e.target);',
      '    }',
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
    return out.concat(code('js', js), pageLines(ext, !(o && o.pages === false)), storyLines(ext));
  }

  return {
    lines: lines,
    revealText: revealText,
    headerLines: headerLines,
    sectionText: sectionText,
    revealOf: revealOf,
    storyOf: storyOf,
    storyText: storyText,
    storyLines: storyLines,
    pageLines: pageLines
  };
});
