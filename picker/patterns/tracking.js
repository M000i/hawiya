/*
 * Pattern «Tracking by steps» (catalog plan, phase 3, batch 2, 2026-12-08): where an order is now and when it arrives:
 * a delivery order on its way, a restaurant's pickup or delivery, a shipped parcel. Three forms: a vertical stepper,
 * a map with a sheet, a progress bar. Each form is its markup (a tree that js/core/patterns.js draws and writes out),
 * its CSS in the identity's variables and its layout in words. Small screens first; the second layout starts at 768px.
 * Browser: registers on window.Hawiya.patterns; Node: require.
 */
(function (root, factory) {
  if (typeof module === 'object' && module && module.exports)
    module.exports = factory(require('../js/core/patterns.js'));
  else root.Hawiya.patterns.register(factory(root.Hawiya.patterns));
})(typeof self !== 'undefined' ? self : this, function (pt) {
  'use strict';

  var both = pt.both;
  var h = pt.tag;
  var ORDER = both('طلب #10482', 'Order #10482');
  // The arrival time: the minutes in numerals.
  function eta(c) {
    return h(
      'h1.' + c + '-eta',
      both('يصل خلال ', 'Arrives in '),
      h('span.' + c + '-min', '12'),
      both(' دقيقة', ' min')
    );
  }
  // The four steps, their times, and which one is now (the third).
  var STEPS = [
    [both('استلمنا الطلب', 'Order received'), both('1:20 م', '1:20 PM')],
    [both('قيد التحضير', 'Being prepared'), both('1:24 م', '1:24 PM')],
    [both('في الطريق', 'On the way'), both('1:41 م', '1:41 PM')],
    [both('تم التسليم', 'Delivered'), both('متوقع 1:53 م', 'Expected 1:53 PM')]
  ];
  var SHORT = [
    both('استُلم', 'Received'),
    both('يُحضَّر', 'Preparing'),
    both('في الطريق', 'On the way'),
    both('وصل', 'Delivered')
  ];
  var NOW = 2;
  var ITEMS = [
    [1, both('دجاج مشوي مع أرز', 'Grilled chicken and rice'), 58],
    [2, both('سلطة يونانية', 'Greek salad'), 52],
    [1, both('عصير برتقال طازج', 'Fresh orange juice'), 18]
  ];
  function money(n) {
    return both(n + ' ر.س', 'SAR ' + n);
  }
  function stepClass(i) {
    return i < NOW ? '-done' : i === NOW ? '-now' : '-next';
  }
  // The courier: an initials avatar, the name and the vehicle, and two icon keys.
  function courier(c) {
    return h(
      'div.' + c + '-courier',
      h('span.' + c + '-avatar', { 'aria-hidden': 'true' }, both('فع', 'FA')),
      h(
        'div.' + c + '-who',
        h('strong', both('فهد العتيبي', 'Fahad Alotaibi')),
        h('span', both('كامري بيضاء · أ ب ج 4821', 'White Camry · ABJ 4821'))
      ),
      h('button.' + c + '-icon', { type: 'button', 'aria-label': both('اتصل بالمندوب', 'Call the courier') }, '☎︎'),
      h('button.' + c + '-icon', { type: 'button', 'aria-label': both('راسل المندوب', 'Message the courier') }, '✉︎')
    );
  }
  function courierCss(c) {
    return (
      '.' +
      c +
      '-courier { display: flex; align-items: center; gap: var(--space-3); }\n' +
      '.' +
      c +
      '-avatar { flex: none; display: grid; place-items: center; inline-size: 48px; block-size: 48px; border-radius: var(--radius-full); background: var(--color-primary-100); color: var(--color-primary-900); font-weight: 700; }\n' +
      '.' +
      c +
      '-who { flex: 1; min-inline-size: 0; display: grid; }\n' +
      '.' +
      c +
      '-who span { font-size: var(--font-size-sm); color: var(--color-muted-text); font-family: var(--font-numerals); }\n' +
      '.' +
      c +
      '-icon { flex: none; display: grid; place-items: center; inline-size: 44px; block-size: 44px; border: 1px solid var(--color-control-border); border-radius: var(--radius-full); background: var(--color-surface); color: var(--color-accent-text); font-size: var(--font-size-lg); line-height: 1; }\n'
    );
  }
  function itemRows(c) {
    return h(
      'ul.' + c + '-items',
      ITEMS.map(function (it) {
        return h(
          'li',
          h('span.' + c + '-qty', '×' + it[0]),
          h('span.' + c + '-item', it[1]),
          h('span.' + c + '-price', money(it[2]))
        );
      })
    );
  }
  function itemRowsCss(c) {
    return (
      '.' +
      c +
      '-items { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--space-2); }\n' +
      '.' +
      c +
      '-items li { display: flex; align-items: baseline; gap: var(--space-2); }\n' +
      '.' +
      c +
      '-qty { flex: none; min-inline-size: 2em; color: var(--color-muted-text); font-family: var(--font-numerals); }\n' +
      '.' +
      c +
      '-item { flex: 1; min-inline-size: 0; }\n' +
      '.' +
      c +
      '-price { flex: none; font-family: var(--font-numerals); }\n'
    );
  }
  function total(c) {
    return h(
      'dl.' + c + '-sum',
      h('div', h('dt', both('التوصيل', 'Delivery')), h('dd', money(10))),
      h('div.' + c + '-total', h('dt', both('الإجمالي شامل الضريبة', 'Total with VAT')), h('dd', money(138)))
    );
  }
  function totalCss(c) {
    return (
      '.' +
      c +
      '-sum { margin: 0; display: grid; gap: var(--space-2); padding-block-start: var(--space-3); border-block-start: 1px solid var(--color-border); }\n' +
      '.' +
      c +
      '-sum div { display: flex; justify-content: space-between; gap: var(--space-3); }\n' +
      '.' +
      c +
      '-sum dt { color: var(--color-muted-text); }\n' +
      '.' +
      c +
      '-sum dd { margin: 0; font-family: var(--font-numerals); }\n' +
      '.' +
      c +
      '-total { font-weight: 700; }\n' +
      '.' +
      c +
      '-total dt { color: inherit; }\n'
    );
  }
  var BASE =
    ' { box-sizing: border-box; min-block-size: 100%; background: var(--color-background); color: var(--color-on-surface); font-family: var(--font-body); line-height: var(--line-height); }\n';
  var CARD =
    ' { padding: var(--space-4); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }\n';

  return {
    id: 'tracking',
    forms: [
      {
        id: 'steps',
        name: both('مراحل عمودية', 'Vertical steps'),
        fit: both('حين تهمّ أوقات كل مرحلة', 'When the time of each step matters'),
        layout: both(
          [
            'في الأعلى وقت الوصول بخط كبير («يصل خلال 12 دقيقة» والرقم بالأرقام)، وتحته رقم الطلب وسطر قصير عن المرحلة الحالية.',
            'ثم المراحل عموديًا في بطاقة: استلمنا الطلب، قيد التحضير، في الطريق، تم التسليم؛ لكل مرحلة علامة دائرية في البداية وخط يصلها بالتالية، واسمها ووقتها بجانبها. المكتملة علامتها بلون الأساسي وفيها ✓، والحالية دائرة ممتلئة بلون الأساسي بلا وميض واسمها بخط عريض، والقادمة باهتة.',
            'ثم بطاقة المندوب: صورة بالأحرف الأولى، الاسم والمركبة ولوحتها، وزرّا أيقونة دائريان «اتصال» و«رسالة» في نهاية الصف.',
            'ثم «تفاصيل الطلب» مطويّة: سطر فيه عدد المنتجات والإجمالي، يفتح على المنتجات والإجمالي ورابط الفاتورة.',
            'من 768px: عمودان، المراحل في الأول، والمندوب والتفاصيل في الثاني؛ وقت الوصول فوقهما بعرض الصفحة.'
          ],
          [
            'At the top the arrival time in a big font («Arrives in 12 min», the number in numerals), with the order number and a short line about the current step under it.',
            'Then the steps, vertically, in a card: received, being prepared, on the way, delivered; each step has a round mark at the start joined to the next by a line, with its name and time beside it. A done step has a mark in the primary colour with a ✓, the current one a solid primary circle with no pulsing and its name in bold, the next ones muted.',
            'Then the courier card: an initials avatar, the name, the vehicle and its plate, and two round icon keys, «Call» and «Message», at the end of the row.',
            'Then «Order details», collapsed: a line with the item count and the total that opens to the items, the total and an invoice link.',
            'From 768px: two columns, the steps in the first, the courier and the details in the second; the arrival time above both, across the page.'
          ]
        ),
        tree: h(
          'main.pt-track',
          h(
            'header.pt-track-head',
            h('p.pt-track-kicker', ORDER),
            eta('pt-track'),
            h('p.pt-track-lead', both('المندوب في طريقه إليك الآن', 'The courier is on the way to you now'))
          ),
          h(
            'section.pt-track-card',
            h('h2.pt-track-sub', both('مراحل الطلب', 'Order steps')),
            h(
              'ol.pt-track-steps',
              STEPS.map(function (s, i) {
                return h(
                  'li.pt-track' + stepClass(i),
                  i === NOW ? { 'aria-current': 'step' } : {},
                  h('span.pt-track-mark', { 'aria-hidden': 'true' }, i < NOW ? '✓' : ''),
                  h('span.pt-track-label', s[0]),
                  h('span.pt-track-time', s[1])
                );
              })
            )
          ),
          h(
            'div.pt-track-side',
            h('section.pt-track-card', h('h2.pt-track-sub', both('المندوب', 'Your courier')), courier('pt-track')),
            h(
              'details.pt-track-card.pt-track-details',
              h(
                'summary',
                h('span', both('تفاصيل الطلب', 'Order details')),
                h('span.pt-track-count', both('4 منتجات · 138 ر.س', '4 items · SAR 138'))
              ),
              h(
                'div.pt-track-more',
                itemRows('pt-track'),
                total('pt-track'),
                h('a.pt-track-link', { href: '#' }, both('عرض الفاتورة', 'View the invoice'))
              )
            )
          )
        ),
        css:
          '.pt-track' +
          BASE +
          '.pt-track { display: grid; align-content: start; gap: var(--space-4); padding: var(--space-4); }\n' +
          '.pt-track-head { display: grid; gap: var(--space-1); padding-block: var(--space-2); }\n' +
          '.pt-track-kicker { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); font-family: var(--font-numerals); }\n' +
          '.pt-track-eta { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-2xl); line-height: 1.25; }\n' +
          '.pt-track-min { font-family: var(--font-numerals); color: var(--color-accent-text); }\n' +
          '.pt-track-lead { margin: 0; color: var(--color-muted-text); }\n' +
          '.pt-track-card' +
          CARD +
          '.pt-track-sub { margin: 0 0 var(--space-3); font-size: var(--font-size-base); }\n' +
          '.pt-track-steps { list-style: none; margin: 0; padding: 0; display: grid; }\n' +
          '.pt-track-steps li { position: relative; display: grid; grid-template-columns: 28px minmax(0, 1fr); column-gap: var(--space-3); padding-block-end: var(--space-5); }\n' +
          '.pt-track-steps li:last-child { padding-block-end: 0; }\n' +
          '.pt-track-steps li:not(:last-child)::after { content: ""; position: absolute; inset-inline-start: 13px; inset-block: 30px 2px; inline-size: 2px; border-radius: var(--radius-full); background: var(--color-border); }\n' +
          '.pt-track-steps li.pt-track-done:not(:last-child)::after { background: var(--color-primary); }\n' +
          '.pt-track-mark { grid-row: 1 / span 2; display: grid; place-items: center; inline-size: 28px; block-size: 28px; box-sizing: border-box; border-radius: var(--radius-full); border: 2px solid var(--color-border); background: var(--color-surface); font-size: var(--font-size-sm); font-weight: 700; }\n' +
          '.pt-track-done .pt-track-mark { border-color: var(--color-primary); background: var(--color-primary); color: var(--color-on-primary); }\n' +
          '.pt-track-now .pt-track-mark { border: 6px solid var(--color-primary); box-shadow: 0 0 0 4px color-mix(in srgb, var(--color-primary) 18%, transparent); }\n' +
          '.pt-track-label { padding-block-start: 2px; }\n' +
          '.pt-track-now .pt-track-label { font-weight: 700; }\n' +
          '.pt-track-time { font-size: var(--font-size-sm); color: var(--color-muted-text); font-family: var(--font-numerals); }\n' +
          '.pt-track-next .pt-track-label { color: var(--color-muted-text); }\n' +
          '.pt-track-side { display: grid; align-content: start; gap: var(--space-4); }\n' +
          courierCss('pt-track') +
          '.pt-track-card.pt-track-details { padding-block: var(--space-2); }\n' +
          '.pt-track-details summary { display: flex; align-items: center; gap: var(--space-3); min-block-size: 44px; cursor: pointer; font-weight: 700; list-style: none; }\n' +
          '.pt-track-details summary::-webkit-details-marker { display: none; }\n' +
          '.pt-track-details summary::after { content: ""; flex: none; inline-size: 8px; block-size: 8px; margin-block-end: 4px; border-inline-end: 2px solid currentColor; border-block-end: 2px solid currentColor; transform: rotate(45deg); }\n' +
          '.pt-track-details[open] summary::after { margin-block: 4px 0; transform: rotate(-135deg); }\n' +
          '.pt-track-count { margin-inline-start: auto; font-size: var(--font-size-sm); font-weight: 400; color: var(--color-muted-text); font-family: var(--font-numerals); }\n' +
          '.pt-track-more { display: grid; gap: var(--space-3); padding-block: var(--space-2) var(--space-3); }\n' +
          itemRowsCss('pt-track') +
          totalCss('pt-track') +
          '.pt-track-link { color: var(--color-accent-text); font-weight: 600; }\n' +
          '@media (min-width: 768px) {\n  .pt-track { grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr); align-items: start; gap: var(--space-5); padding: var(--space-6); }\n  .pt-track-head { grid-column: 1 / -1; }\n  .pt-track-eta { font-size: var(--font-size-3xl); }\n}'
      },
      {
        id: 'map',
        name: both('خريطة وورقة', 'Map and a sheet'),
        fit: both('حين يُرى المندوب على الطريق', 'When the courier can be seen on the road'),
        layout: both(
          [
            'الخريطة تملأ أعلى الشاشة (نحو 55% من الارتفاع): الطريق بخط عريض بلون الأساسي، ودبوسان بعنوانيهما «المطعم» و«المنزل»، ونقطة المندوب على الطريق؛ زر رجوع دائري يطفو فوق زاويتها.',
            'تحتها ورقة بلون السطح تصعد فوق طرف الخريطة بزوايا علوية مستديرة ومقبض سحب صغير: وقت الوصول بخط كبير، ثم رقم الطلب والمرحلة بالكلمات.',
            'ثم تقدّم أفقي مضغوط من أربع نقاط يصلها خط، المكتملة بلون الأساسي والحالية بحلقة حولها، واسم قصير تحت كل نقطة.',
            'ثم صف المندوب: صورة بالأحرف الأولى، الاسم والمركبة، وزرّا أيقونة «اتصال» و«رسالة».',
            'من 768px: الخريطة في جهة النهاية تأخذ الجزء الأكبر بكامل الارتفاع، والورقة لوحة جانبية في جهة البداية بعرض نحو 380px بكامل الارتفاع.'
          ],
          [
            'The map fills the top of the screen (about 55% of the height): the route as a thick line in the primary colour, two pins with their names, «Restaurant» and «Home», and the courier as a dot on the route; a round back key floats over its corner.',
            "Below it a sheet in the surface colour rises over the map's edge with rounded top corners and a small drag handle: the arrival time in a big font, then the order number and the step in words.",
            'Then a compact horizontal progress of four dots joined by a line, the done ones in the primary colour and the current one with a ring around it, a short name under each dot.',
            'Then the courier row: an initials avatar, the name and the vehicle, and two icon keys, «Call» and «Message».',
            'From 768px: the map on the inline end takes the larger part at full height, and the sheet becomes a side panel on the inline start about 380px wide, at full height.'
          ]
        ),
        tree: h(
          'main.pt-tmap',
          h(
            'div.pt-tmap-map',
            {
              role: 'img',
              'aria-label': both(
                'خريطة الطريق من المطعم إلى المنزل، والمندوب في منتصفه',
                'Map of the route from the restaurant to home, with the courier halfway'
              )
            },
            h('span.pt-tmap-park', { 'aria-hidden': 'true' }),
            h('span.pt-tmap-route', { 'aria-hidden': 'true' }),
            h('span.pt-tmap-pin.pt-tmap-from', { 'aria-hidden': 'true' }, both('المطعم', 'Restaurant')),
            h('span.pt-tmap-pin.pt-tmap-to', { 'aria-hidden': 'true' }, both('المنزل', 'Home')),
            h('span.pt-tmap-rider', { 'aria-hidden': 'true' })
          ),
          h('button.pt-tmap-back', { type: 'button', 'aria-label': both('رجوع', 'Back') }, both('›', '‹')),
          h(
            'section.pt-tmap-sheet',
            h('span.pt-tmap-handle', { 'aria-hidden': 'true' }),
            eta('pt-tmap'),
            h('p.pt-tmap-sub', both('طلب #10482 · في الطريق إليك', 'Order #10482 · on the way to you')),
            h(
              'ol.pt-tmap-dots',
              { 'aria-label': both('مراحل الطلب', 'Order steps') },
              SHORT.map(function (s, i) {
                return h('li.pt-tmap' + stepClass(i), i === NOW ? { 'aria-current': 'step' } : {}, s);
              })
            ),
            courier('pt-tmap')
          )
        ),
        css:
          '.pt-tmap' +
          BASE +
          '.pt-tmap { position: relative; display: grid; grid-template-rows: auto 1fr; }\n' +
          '.pt-tmap-map { position: relative; overflow: hidden; block-size: 55vh; min-block-size: 260px; background-color: color-mix(in srgb, var(--color-on-surface) 7%, var(--color-background)); background-image: repeating-linear-gradient(0deg, transparent 0 58px, var(--color-surface) 58px 66px), repeating-linear-gradient(90deg, transparent 0 84px, var(--color-surface) 84px 92px), linear-gradient(32deg, transparent 0 46%, var(--color-surface) 46% 49%, transparent 49%); }\n' +
          '.pt-tmap-park { position: absolute; inset-block-start: 8%; inset-inline-end: 8%; inline-size: 26%; block-size: 22%; border-radius: var(--radius-lg); background: color-mix(in srgb, var(--color-success) 22%, var(--color-background)); }\n' +
          '.pt-tmap-route { position: absolute; inset-block-start: 26%; inset-inline-start: 20%; inline-size: 52%; block-size: 44%; box-sizing: border-box; border: 5px solid var(--color-primary); border-block-start: 0; border-inline-end: 0; border-end-start-radius: var(--radius-lg); }\n' +
          '.pt-tmap-pin { position: absolute; transform: translate(0, -100%); padding: var(--space-1) var(--space-2); border-radius: var(--radius-md); background: var(--color-surface); box-shadow: var(--shadow-md); font-size: var(--font-size-sm); font-weight: 700; white-space: nowrap; }\n' +
          '.pt-tmap-pin::after { content: ""; position: absolute; inset-block-start: 100%; inset-inline-start: var(--space-2); inline-size: 14px; block-size: 14px; border-radius: var(--radius-full); border: 3px solid var(--color-surface); box-sizing: border-box; background: var(--color-on-surface); }\n' +
          '.pt-tmap-from { inset-block-start: calc(26% - 7px); inset-inline-start: calc(20% - var(--space-2) - 5px); }\n' +
          '.pt-tmap-to { inset-block-start: calc(70% - 10px); inset-inline-start: calc(72% - var(--space-2) - 7px); }\n' +
          '.pt-tmap-to::after { background: var(--color-primary); }\n' +
          '.pt-tmap-rider { position: absolute; inset-block-start: calc(70% - 13px); inset-inline-start: calc(40% - 11px); inline-size: 22px; block-size: 22px; box-sizing: border-box; border-radius: var(--radius-full); border: 4px solid var(--color-surface); background: var(--color-primary); box-shadow: 0 0 0 6px color-mix(in srgb, var(--color-primary) 25%, transparent); }\n' +
          '.pt-tmap-back { position: absolute; z-index: 2; inset-block-start: var(--space-4); inset-inline-start: var(--space-4); inline-size: 44px; block-size: 44px; border: 0; border-radius: var(--radius-full); background: var(--color-surface); color: var(--color-on-surface); font-size: 1.25rem; box-shadow: var(--shadow-md); }\n' +
          '.pt-tmap-sheet { position: relative; margin-block-start: calc(-1 * var(--space-5)); display: grid; align-content: start; gap: var(--space-3); padding: var(--space-3) var(--space-4) var(--space-5); background: var(--color-surface); border-start-start-radius: var(--radius-lg); border-start-end-radius: var(--radius-lg); box-shadow: var(--shadow-lg); }\n' +
          '.pt-tmap-handle { justify-self: center; inline-size: 40px; block-size: 5px; border-radius: var(--radius-full); background: var(--color-border); }\n' +
          '.pt-tmap-eta { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-2xl); line-height: 1.25; }\n' +
          '.pt-tmap-min { font-family: var(--font-numerals); color: var(--color-accent-text); }\n' +
          '.pt-tmap-sub { margin: calc(-1 * var(--space-2)) 0 0; color: var(--color-muted-text); font-family: var(--font-numerals); }\n' +
          '.pt-tmap-dots { list-style: none; margin: 0; padding: var(--space-2) 0 var(--space-3); display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); font-size: var(--font-size-sm); color: var(--color-muted-text); text-align: center; border-block-end: 1px solid var(--color-border); }\n' +
          '.pt-tmap-dots li { position: relative; display: grid; justify-items: center; gap: var(--space-1); }\n' +
          '.pt-tmap-dots li::before { content: ""; position: relative; z-index: 1; inline-size: 12px; block-size: 12px; box-sizing: border-box; border-radius: var(--radius-full); border: 2px solid var(--color-border); background: var(--color-surface); }\n' +
          '.pt-tmap-dots li:not(:last-child)::after { content: ""; position: absolute; inset-block-start: 5px; inset-inline-start: 50%; inline-size: 100%; block-size: 2px; background: var(--color-border); }\n' +
          '.pt-tmap-dots .pt-tmap-done::before { border-color: var(--color-primary); background: var(--color-primary); }\n' +
          '.pt-tmap-dots li.pt-tmap-done:not(:last-child)::after { background: var(--color-primary); }\n' +
          '.pt-tmap-dots .pt-tmap-now { color: var(--color-on-surface); font-weight: 700; }\n' +
          '.pt-tmap-dots .pt-tmap-now::before { border-color: var(--color-primary); background: var(--color-primary); box-shadow: 0 0 0 4px color-mix(in srgb, var(--color-primary) 22%, transparent); }\n' +
          courierCss('pt-tmap') +
          '@media (min-width: 768px) {\n  .pt-tmap { grid-template-columns: minmax(0, 380px) minmax(0, 1fr); grid-template-rows: none; min-block-size: 100vh; }\n  .pt-tmap-map { grid-column: 2; grid-row: 1; block-size: auto; }\n  .pt-tmap-sheet { grid-column: 1; grid-row: 1; margin: 0; padding: calc(var(--space-8) + var(--space-4)) var(--space-5) var(--space-5); border-radius: 0; box-shadow: none; border-inline-end: 1px solid var(--color-border); }\n  .pt-tmap-handle { display: none; }\n}'
      },
      {
        id: 'bar',
        name: both('شريط وحالة', 'Bar and status'),
        fit: both('لطلب يُتابع بنظرة دون خريطة', 'For an order followed at a glance, no map'),
        layout: both(
          [
            'في الأعلى رقم الطلب صغيرًا، ثم جملة الحالة بخط كبير («طلبك في الطريق»)، ثم سطر يقول ما حدث آخرًا ومتى.',
            'تحتها شريط تقدّم أفقي بأربع مراحل بعرض الشاشة: دائرة لكل مرحلة يصلها خط، المكتملة بلون الأساسي وفيها ✓، والحالية بحلقة، واسم المرحلة ووقتها تحت دائرتها (تلتف الأسماء على الجوال).',
            'ثم بطاقة الوصول: «الوصول المتوقع» والوقت بخط كبير بالأرقام، وشارة «خلال 12 دقيقة» في النهاية.',
            'ثم بطاقة «التوصيل إلى» بالعنوان، ثم بطاقة المنتجات سطرًا لكل منتج (الكمية، الاسم، السعر) والإجمالي تحتها، وأخيرًا صف «تحتاج مساعدة؟» يفتح الدعم وبنهايته سهم.',
            'من 768px: عمود واحد في الوسط بعرض أقصاه 720px.'
          ],
          [
            'At the top the order number, small, then the status sentence in a big font («Your order is on the way»), then a line saying what happened last and when.',
            'Under it a four-step horizontal progress bar across the screen: a circle per step joined by a line, the done ones in the primary colour with a ✓, the current one with a ring, and the step name and time under its circle (the names wrap on a phone).',
            'Then the arrival card: «Expected arrival» and the time in a big font in numerals, with an «In 12 min» chip at the end.',
            'Then a «Deliver to» card with the address, then the items card, a line per item (quantity, name, price) with the total under them, and last a «Need help?» row that opens support, with a chevron at its end.',
            'From 768px: one centred column at most 720px wide.'
          ]
        ),
        tree: h(
          'main.pt-tbar',
          h(
            'header.pt-tbar-head',
            h('p.pt-tbar-kicker', ORDER),
            h('h1.pt-tbar-title', both('طلبك في الطريق', 'Your order is on the way')),
            h(
              'p.pt-tbar-last',
              both('سلّمه المطعم للمندوب الساعة 1:41 م', 'The restaurant handed it to the courier at 1:41 PM')
            )
          ),
          h(
            'ol.pt-tbar-bar',
            { 'aria-label': both('مراحل الطلب', 'Order steps') },
            STEPS.map(function (s, i) {
              return h(
                'li.pt-tbar' + stepClass(i),
                i === NOW ? { 'aria-current': 'step' } : {},
                h('span.pt-tbar-mark', { 'aria-hidden': 'true' }, i < NOW ? '✓' : ''),
                h('span.pt-tbar-label', s[0]),
                h('span.pt-tbar-time', s[1])
              );
            })
          ),
          h(
            'section.pt-tbar-eta',
            h(
              'div',
              h('h2.pt-tbar-sub', both('الوصول المتوقع', 'Expected arrival')),
              h('p.pt-tbar-time-big', both('1:53 م', '1:53 PM'))
            ),
            h('span.pt-tbar-in', both('خلال 12 دقيقة', 'In 12 min'))
          ),
          h(
            'section.pt-tbar-card',
            h('h2.pt-tbar-sub', both('التوصيل إلى', 'Deliver to')),
            h(
              'p.pt-tbar-addr',
              both(
                'المنزل — شارع الأمير سعود بن محمد، حي الياسمين، الرياض',
                'Home — Prince Saud bin Mohammed St, Al Yasmin, Riyadh'
              )
            )
          ),
          h(
            'section.pt-tbar-card',
            h('h2.pt-tbar-sub', both('الطلب (4 منتجات)', 'The order (4 items)')),
            itemRows('pt-tbar'),
            total('pt-tbar')
          ),
          h(
            'a.pt-tbar-help',
            { href: '#' },
            h(
              'span',
              h('strong', both('تحتاج مساعدة؟', 'Need help?')),
              h('span', both('تواصل مع الدعم بخصوص هذا الطلب', 'Contact support about this order'))
            ),
            h('span.pt-tbar-chev', { 'aria-hidden': 'true' }, both('‹', '›'))
          )
        ),
        css:
          '.pt-tbar' +
          BASE +
          '.pt-tbar { display: grid; align-content: start; gap: var(--space-4); padding: var(--space-4); }\n' +
          '.pt-tbar-head { display: grid; gap: var(--space-1); }\n' +
          '.pt-tbar-kicker { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); font-family: var(--font-numerals); }\n' +
          '.pt-tbar-title { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-2xl); line-height: 1.25; }\n' +
          '.pt-tbar-last { margin: 0; color: var(--color-muted-text); }\n' +
          '.pt-tbar-bar { list-style: none; margin: 0; padding: var(--space-2) 0; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); text-align: center; }\n' +
          '.pt-tbar-bar li { position: relative; display: grid; justify-items: center; align-content: start; gap: var(--space-1); padding-inline: var(--space-1); }\n' +
          '.pt-tbar-bar li:not(:last-child)::after { content: ""; position: absolute; inset-block-start: 13px; inset-inline-start: calc(50% + 14px); inline-size: calc(100% - 28px); block-size: 3px; border-radius: var(--radius-full); background: var(--color-border); }\n' +
          '.pt-tbar-bar li.pt-tbar-done:not(:last-child)::after { background: var(--color-primary); }\n' +
          '.pt-tbar-mark { display: grid; place-items: center; inline-size: 28px; block-size: 28px; box-sizing: border-box; border-radius: var(--radius-full); border: 2px solid var(--color-border); background: var(--color-surface); font-size: var(--font-size-sm); font-weight: 700; margin-block-end: var(--space-1); }\n' +
          '.pt-tbar-done .pt-tbar-mark { border-color: var(--color-primary); background: var(--color-primary); color: var(--color-on-primary); }\n' +
          '.pt-tbar-now .pt-tbar-mark { border: 6px solid var(--color-primary); box-shadow: 0 0 0 4px color-mix(in srgb, var(--color-primary) 18%, transparent); }\n' +
          '.pt-tbar-label { font-size: var(--font-size-sm); line-height: 1.3; overflow-wrap: anywhere; }\n' +
          '.pt-tbar-now .pt-tbar-label { font-weight: 700; }\n' +
          '.pt-tbar-next .pt-tbar-label { color: var(--color-muted-text); }\n' +
          '.pt-tbar-time { font-size: var(--font-size-sm); color: var(--color-muted-text); font-family: var(--font-numerals); line-height: 1.3; }\n' +
          '.pt-tbar-eta { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); padding: var(--space-4); border-radius: var(--radius-lg); background: color-mix(in srgb, var(--color-primary) 10%, var(--color-surface)); border: 1px solid color-mix(in srgb, var(--color-primary) 30%, var(--color-border)); }\n' +
          '.pt-tbar-sub { margin: 0; font-size: var(--font-size-sm); font-weight: 600; color: var(--color-muted-text); }\n' +
          '.pt-tbar-time-big { margin: 0; font-family: var(--font-numerals); font-size: var(--font-size-2xl); font-weight: 700; line-height: 1.25; }\n' +
          '.pt-tbar-in { flex: none; padding: var(--space-1) var(--space-3); border-radius: var(--radius-full); background: var(--color-surface); font-size: var(--font-size-sm); font-weight: 700; font-family: var(--font-numerals); }\n' +
          '.pt-tbar-card' +
          CARD +
          '.pt-tbar-card { display: grid; gap: var(--space-3); }\n' +
          '.pt-tbar-addr { margin: 0; }\n' +
          itemRowsCss('pt-tbar') +
          totalCss('pt-tbar') +
          '.pt-tbar-help { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); min-block-size: 56px; padding: var(--space-3) var(--space-4); border: 1px solid var(--color-border); border-radius: var(--radius-lg); background: var(--color-surface); color: inherit; text-decoration: none; }\n' +
          '.pt-tbar-help > span:first-child { display: grid; }\n' +
          '.pt-tbar-help > span:first-child span { font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-tbar-chev { font-size: var(--font-size-lg); color: var(--color-muted-text); }\n' +
          '@media (min-width: 768px) {\n  .pt-tbar { grid-template-columns: minmax(0, 720px); justify-content: center; padding: var(--space-6); gap: var(--space-5); }\n  .pt-tbar-title { font-size: var(--font-size-3xl); }\n  .pt-tbar-label { font-size: var(--font-size-base); }\n}'
      }
    ]
  };
});
