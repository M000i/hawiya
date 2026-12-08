/*
 * Pattern «Orders and their history» (catalog plan, phase 3, batch 2, 2026-12-08): where the user finds what they
 * asked for and where it stands: a store's or a delivery app's orders, a marketplace's orders per seller, a
 * government's requests, viewing requests for a property, donations, event tickets. Three forms: order cards, current
 * and past in tabs, dense rows. Each form is its markup (a tree that js/core/patterns.js draws and writes out), its
 * CSS in the identity's variables and its layout in words. Small screens first; the second layout starts at 768px.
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
  var TITLE = both('طلباتي', 'My orders');
  // A status is a word and a colour, never the colour alone: the dot carries the colour, the word stays readable.
  var STATUS = {
    way: [both('قيد التوصيل', 'On its way'), 'info'],
    prep: [both('قيد التجهيز', 'Being prepared'), 'warning'],
    done: [both('تم التسليم', 'Delivered'), 'success'],
    off: [both('ملغي', 'Cancelled'), 'danger']
  };
  function money(n) {
    return both(n + ' ر.س', 'SAR ' + n);
  }
  function count(n) {
    var ar = n === 1 ? 'منتج واحد' : n === 2 ? 'منتجان' : n + ' منتجات';
    return both(ar, n === 1 ? '1 item' : n + ' items');
  }
  function status(c, kind) {
    return h('span.' + c + '-status.' + c + '-is-' + kind, STATUS[kind][0]);
  }
  function statusCss(c) {
    var out =
      '.' +
      c +
      '-status { display: inline-flex; align-items: center; gap: var(--space-1); flex: none; padding: var(--space-1) var(--space-2); border-radius: var(--radius-full); font-size: var(--font-size-sm); font-weight: 600; white-space: nowrap; }\n' +
      '.' +
      c +
      '-status::before { content: ""; inline-size: 8px; block-size: 8px; border-radius: var(--radius-full); background: currentColor; }\n';
    ['way', 'prep', 'done', 'off'].forEach(function (k) {
      var v = 'var(--color-' + STATUS[k][1] + ')';
      out +=
        '.' +
        c +
        '-is-' +
        k +
        ' { background: color-mix(in srgb, ' +
        v +
        ' 14%, var(--color-surface)); color: var(--color-on-surface); }\n' +
        '.' +
        c +
        '-is-' +
        k +
        '::before { background: ' +
        v +
        '; }\n';
    });
    return out;
  }
  function srCss(c) {
    return (
      '.' +
      c +
      '-sr { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }\n'
    );
  }
  function no(c, n) {
    return h('span.' + c + '-no', '#' + n);
  }
  var BASE =
    ' { box-sizing: border-box; min-block-size: 100%; display: grid; align-content: start; gap: var(--space-4); padding: var(--space-4); background: var(--color-background); color: var(--color-on-surface); font-family: var(--font-body); line-height: var(--line-height); }\n';
  function titleCss(c) {
    return '.' + c + '-title { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-xl); }\n';
  }

  // The cards: an order on its way, two delivered, one cancelled.
  var CARDS = [
    { n: '10482', kind: 'way', date: both('اليوم، 1:20 م', 'Today, 1:20 PM'), total: 148, pics: 3, more: 2 },
    { n: '10457', kind: 'done', date: both('12 نوفمبر', '12 Nov'), total: 86, pics: 2, more: 0 },
    { n: '10418', kind: 'done', date: both('7 نوفمبر', '7 Nov'), total: 175, pics: 3, more: 1 },
    { n: '10391', kind: 'off', date: both('3 نوفمبر', '3 Nov'), total: 64, pics: 1, more: 0 }
  ];
  var TINTS = ['primary', 'secondary', 'neutral'];
  function card(o) {
    var keys =
      o.kind === 'way'
        ? h('button.pt-ocards-track', { type: 'button' }, both('تتبّع الطلب', 'Track the order'))
        : o.kind === 'done'
          ? h('button.pt-ocards-again', { type: 'button' }, both('اطلب مجددًا', 'Order again'))
          : h('a.pt-ocards-link', { href: '#' }, both('التفاصيل', 'Details'));
    var pics = [];
    for (var i = 0; i < o.pics; i++)
      pics.push(
        h('span.pt-ocards-pic.pt-ocards-pic-' + TINTS[i], {
          role: 'img',
          'aria-label': both('صورة المنتج ' + (i + 1), 'Item picture ' + (i + 1))
        })
      );
    if (o.more)
      pics.push(
        h(
          'span.pt-ocards-more',
          { dir: 'ltr', role: 'img', 'aria-label': both(o.more + ' منتجات أخرى', o.more + ' more items') },
          '+' + o.more
        )
      );
    return h(
      o.kind === 'way' ? 'li.pt-ocards-card.pt-ocards-live' : 'li.pt-ocards-card',
      h(
        'div.pt-ocards-top',
        h('h2.pt-ocards-name', h('span', both('طلب ', 'Order ')), no('pt-ocards', o.n)),
        status('pt-ocards', o.kind)
      ),
      h(
        'div.pt-ocards-mid',
        h('div.pt-ocards-pics', pics),
        h('p.pt-ocards-meta', h('span', o.date), h('strong.pt-ocards-total', money(o.total)))
      ),
      h(
        'div.pt-ocards-keys',
        keys,
        o.kind === 'off'
          ? h('span.pt-ocards-note', both('أُعيد المبلغ', 'Refunded'))
          : h('a.pt-ocards-link', { href: '#' }, both('الفاتورة', 'Invoice'))
      )
    );
  }

  // The tabs: the current orders with a thin four-step line; the past ones, compact rows in the second tab.
  var STEPS = [
    both('استلمنا الطلب', 'Received'),
    both('قيد التجهيز', 'Being prepared'),
    both('في الطريق', 'On the way'),
    both('تم التسليم', 'Delivered')
  ];
  function live(n, kind, at, eta, info) {
    return h(
      'article.pt-otabs-live',
      h(
        'div.pt-otabs-top',
        h('h3.pt-otabs-name', h('span', both('طلب ', 'Order ')), no('pt-otabs', n)),
        status('pt-otabs', kind)
      ),
      h('p.pt-otabs-eta', eta),
      h(
        'ol.pt-otabs-line',
        { 'aria-label': both('مراحل الطلب', 'Order steps') },
        STEPS.map(function (s, i) {
          var cls = i < at ? 'li.pt-otabs-done' : i === at ? 'li.pt-otabs-now' : 'li';
          return h(cls, i === at ? { 'aria-current': 'step' } : {}, h('span.pt-otabs-sr', s));
        })
      ),
      h('div.pt-otabs-foot', h('span.pt-otabs-info', info), h('a.pt-otabs-go', { href: '#' }, both('تتبّع', 'Track')))
    );
  }
  function past(n, kind, date, total) {
    return h(
      'li.pt-otabs-row',
      h('a', { href: '#' }, h('span.pt-otabs-rowno', no('pt-otabs', n)), h('span.pt-otabs-date', date)),
      h('span.pt-otabs-amount', money(total)),
      status('pt-otabs', kind)
    );
  }

  // The rows: many orders, a table from 768px.
  var ROWS = [
    ['10482', both('اليوم، 1:20 م', 'Today, 1:20 PM'), 3, 148, 'way'],
    ['10476', both('أمس', 'Yesterday'), 2, 86, 'prep'],
    ['10457', both('12 نوفمبر', '12 Nov'), 5, 212, 'done'],
    ['10391', both('3 نوفمبر', '3 Nov'), 1, 64, 'off'],
    ['10350', both('28 أكتوبر', '28 Oct'), 4, 175, 'done'],
    ['10318', both('19 أكتوبر', '19 Oct'), 6, 330, 'done']
  ];
  var CHIPS = [
    both('الكل', 'All'),
    both('قيد التنفيذ', 'In progress'),
    both('تم التسليم', 'Delivered'),
    both('ملغي', 'Cancelled')
  ];

  return {
    id: 'orders',
    forms: [
      {
        id: 'cards',
        name: both('بطاقات الطلبات', 'Order cards'),
        fit: both('لطلبات قليلة تُعرف بصور ما فيها', 'For a few orders known by what is in them'),
        layout: both(
          [
            'في الأعلى العنوان وعدد الطلبات، ثم بطاقات الطلبات في عمود واحد، الأحدث أولًا؛ بطاقة الطلب الجاري بإطار بلون الأساسي.',
            'كل بطاقة: في سطرها الأول رقم الطلب بالأرقام في البداية وشارة الحالة (نقطة بلون الحالة وكلمتها: «قيد التوصيل»، «تم التسليم»، «ملغي») في النهاية؛ ثم صف من صور مصغّرة مربعة لثلاثة منتجات على الأكثر وبعدها «+2» لما بقي، والتاريخ والإجمالي في نهاية الصف.',
            'آخر البطاقة صف أزرار: «تتبّع الطلب» بخلفية خفيفة من لون الأساسي للطلب الجاري، «اطلب مجددًا» بإطار للطلب المُسلَّم، ورابط «الفاتورة» في النهاية؛ الطلب الملغي يكتفي برابط «التفاصيل» وسطر «أُعيد المبلغ».',
            'من 768px: البطاقات في شبكة من عمودين.'
          ],
          [
            'At the top the title and the number of orders, then the order cards in one column, newest first; the card of an order on its way has a border in the primary colour.',
            'Each card: its first line holds the order number in numerals at the start and the status chip (a dot in the status colour and its word: «On its way», «Delivered», «Cancelled») at the end; then a row of small square pictures of at most three items followed by «+2» for the rest, with the date and the total at the end of the row.',
            'The foot of the card is a row of keys: «Track the order» on a light tint of the primary colour for an order on its way, an outlined «Order again» for a delivered one, and an «Invoice» link at the end; a cancelled order has only a «Details» link and a «Refunded» line.',
            'From 768px: the cards in a two-column grid.'
          ]
        ),
        tree: h(
          'main.pt-ocards',
          h(
            'header.pt-ocards-head',
            h('h1.pt-ocards-title', TITLE),
            h('p.pt-ocards-count', both('4 طلبات', '4 orders'))
          ),
          h('ul.pt-ocards-list', CARDS.map(card))
        ),
        css:
          '.pt-ocards' +
          BASE +
          '.pt-ocards-head { display: flex; align-items: baseline; justify-content: space-between; gap: var(--space-3); }\n' +
          titleCss('pt-ocards') +
          '.pt-ocards-count { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); font-family: var(--font-numerals); }\n' +
          '.pt-ocards-list { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--space-3); }\n' +
          '.pt-ocards-card { display: grid; gap: var(--space-3); padding: var(--space-4); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }\n' +
          '.pt-ocards-live { border-color: var(--color-primary); box-shadow: var(--shadow-sm); }\n' +
          '.pt-ocards-top { display: flex; align-items: center; justify-content: space-between; gap: var(--space-2); }\n' +
          '.pt-ocards-name { margin: 0; font-size: var(--font-size-base); font-weight: 700; }\n' +
          '.pt-ocards-name > span:first-child { font-weight: 400; color: var(--color-muted-text); }\n' +
          '.pt-ocards-no { font-family: var(--font-numerals); }\n' +
          statusCss('pt-ocards') +
          '.pt-ocards-mid { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); }\n' +
          '.pt-ocards-pics { display: flex; gap: var(--space-1); }\n' +
          '.pt-ocards-pic, .pt-ocards-more { inline-size: 44px; block-size: 44px; border-radius: var(--radius-md); }\n' +
          '.pt-ocards-pic-primary { background: var(--color-primary-100); }\n' +
          '.pt-ocards-pic-secondary { background: var(--color-secondary-100); }\n' +
          '.pt-ocards-pic-neutral { background: var(--color-neutral-100); }\n' +
          '.pt-ocards-more { display: grid; place-items: center; border: 1px solid var(--color-border); color: var(--color-muted-text); font-size: var(--font-size-sm); font-family: var(--font-numerals); }\n' +
          '.pt-ocards-meta { margin: 0; display: grid; justify-items: end; font-size: var(--font-size-sm); color: var(--color-muted-text); text-align: end; }\n' +
          '.pt-ocards-total { font-size: var(--font-size-base); color: var(--color-on-surface); font-family: var(--font-numerals); }\n' +
          '.pt-ocards-keys { display: flex; align-items: center; gap: var(--space-3); padding-block-start: var(--space-3); border-block-start: 1px solid var(--color-border); }\n' +
          '.pt-ocards-track, .pt-ocards-again { min-block-size: 44px; padding-inline: var(--space-4); border-radius: var(--radius-full); font: inherit; font-weight: 700; }\n' +
          '.pt-ocards-track { border: 0; background: color-mix(in srgb, var(--color-primary) 12%, var(--color-surface)); color: var(--color-accent-text); }\n' +
          '.pt-ocards-again { border: 1px solid var(--color-control-border); background: var(--color-surface); color: var(--color-on-surface); }\n' +
          '.pt-ocards-link { margin-inline-start: auto; color: var(--color-accent-text); font-weight: 600; font-size: var(--font-size-sm); }\n' +
          '.pt-ocards-keys > .pt-ocards-link:first-child { margin-inline-start: 0; }\n' +
          '.pt-ocards-note { margin-inline-start: auto; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '@media (min-width: 768px) {\n  .pt-ocards { padding: var(--space-6); gap: var(--space-5); }\n  .pt-ocards-list { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-4); }\n}'
      },
      {
        id: 'tabs',
        name: both('الحالية والسابقة', 'Current and past'),
        fit: both('حين يهمّ ما زال في الطريق', 'When what is still on its way matters most'),
        layout: both(
          [
            'في الأعلى العنوان، ثم مربع «تتبّع طلبًا برقمه»: حقل رقم الطلب وزر «تتبّع» في صف واحد، لمن لم يسجّل الدخول.',
            'ثم تبويبان «الحالية» و«السابقة» بعرض الشاشة، تحت المختار منهما خط بلون الأساسي.',
            'تبويب «الحالية»: بطاقة لكل طلب جارٍ فيها الرقم وشارة الحالة، ثم وقت الوصول المتوقع بخط عريض، ثم خط تقدّم رفيع من أربع مراحل (المكتملة بلون الأساسي)، ثم المرحلة بالكلمات ورابط «تتبّع» في النهاية.',
            'تبويب «السابقة»: صفوف مضغوطة في بطاقة واحدة، في كل صف الرقم والتاريخ في البداية ثم المبلغ وشارة الحالة في النهاية، والصف كله يفتح الطلب.',
            'من 768px: عمود واحد في الوسط بعرض أقصاه 720px.'
          ],
          [
            'At the top the title, then a «Track an order by its number» box: the order number field and a «Track» key in one row, for someone who has not signed in.',
            'Then two tabs, «Current» and «Past», across the screen, with a line in the primary colour under the chosen one.',
            'The «Current» tab: a card for each order on its way with the number and the status chip, then the expected arrival in bold, then a thin four-step progress line (the done steps in the primary colour), then the step in words and a «Track» link at the end.',
            'The «Past» tab: compact rows in one card, each with the number and the date at the start and the amount and the status chip at the end; the whole row opens the order.',
            'From 768px: one centred column at most 720px wide.'
          ]
        ),
        tree: h(
          'main.pt-otabs',
          h('h1.pt-otabs-title', TITLE),
          h(
            'form.pt-otabs-find',
            { role: 'search' },
            h(
              'label.pt-otabs-label',
              { for: 'pt-otabs-number' },
              both('تتبّع طلبًا برقمه دون تسجيل الدخول', 'Track an order by its number without signing in')
            ),
            h(
              'div.pt-otabs-field',
              h('input', {
                id: 'pt-otabs-number',
                type: 'text',
                inputmode: 'numeric',
                placeholder: both('مثل 10482', 'e.g. 10482')
              }),
              h('button.pt-otabs-check', { type: 'button' }, both('تتبّع', 'Track'))
            )
          ),
          h(
            'div.pt-otabs-tabs',
            { role: 'tablist', 'aria-label': both('الطلبات', 'Orders') },
            h(
              'button.pt-otabs-tab',
              { type: 'button', role: 'tab', 'aria-selected': 'true', 'aria-controls': 'pt-otabs-now' },
              both('الحالية (2)', 'Current (2)')
            ),
            h(
              'button.pt-otabs-tab',
              { type: 'button', role: 'tab', 'aria-selected': 'false', 'aria-controls': 'pt-otabs-past' },
              both('السابقة', 'Past')
            )
          ),
          h(
            'section.pt-otabs-panel',
            { id: 'pt-otabs-now', role: 'tabpanel' },
            live(
              '10482',
              'way',
              2,
              both('يصل خلال 12 دقيقة', 'Arrives in 12 min'),
              both('في الطريق · المرحلة 3 من 4', 'On the way · step 3 of 4')
            ),
            live(
              '10476',
              'prep',
              1,
              both('يصل الخميس 10 ديسمبر', 'Arrives Thu 10 Dec'),
              both('قيد التجهيز · المرحلة 2 من 4', 'Being prepared · step 2 of 4')
            )
          ),
          h(
            'section.pt-otabs-panel',
            { id: 'pt-otabs-past', role: 'tabpanel', hidden: '' },
            h(
              'ul.pt-otabs-rows',
              past('10457', 'done', both('12 نوفمبر', '12 Nov'), 212),
              past('10391', 'off', both('3 نوفمبر', '3 Nov'), 64),
              past('10350', 'done', both('28 أكتوبر', '28 Oct'), 175)
            )
          )
        ),
        css:
          '.pt-otabs' +
          BASE +
          titleCss('pt-otabs') +
          srCss('pt-otabs') +
          '.pt-otabs-find { display: grid; gap: var(--space-2); padding: var(--space-4); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }\n' +
          '.pt-otabs-label { font-size: var(--font-size-sm); font-weight: 600; }\n' +
          '.pt-otabs-field { display: flex; gap: var(--space-2); }\n' +
          '.pt-otabs-field input { flex: 1; min-inline-size: 0; min-block-size: 44px; padding-inline: var(--space-3); border: 1px solid var(--color-control-border); border-radius: var(--radius-md); background: var(--color-background); color: inherit; font: inherit; font-family: var(--font-numerals); }\n' +
          '.pt-otabs-check { flex: none; min-block-size: 44px; padding-inline: var(--space-4); border: 0; border-radius: var(--radius-full); background: var(--color-primary); color: var(--color-on-primary); font: inherit; font-weight: 700; }\n' +
          '.pt-otabs-tabs { display: grid; grid-template-columns: 1fr 1fr; border-block-end: 1px solid var(--color-border); }\n' +
          '.pt-otabs-tab { min-block-size: 44px; border: 0; border-block-end: 3px solid transparent; background: none; color: var(--color-muted-text); font: inherit; }\n' +
          '.pt-otabs-tab[aria-selected="true"] { border-block-end-color: var(--color-primary); color: var(--color-on-surface); font-weight: 700; }\n' +
          '.pt-otabs-panel { display: grid; gap: var(--space-3); }\n' +
          '.pt-otabs-panel[hidden] { display: none; }\n' +
          '.pt-otabs-live { display: grid; gap: var(--space-2); padding: var(--space-4); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }\n' +
          '.pt-otabs-top { display: flex; align-items: center; justify-content: space-between; gap: var(--space-2); }\n' +
          '.pt-otabs-name { margin: 0; font-size: var(--font-size-base); }\n' +
          '.pt-otabs-name > span:first-child { font-weight: 400; color: var(--color-muted-text); }\n' +
          '.pt-otabs-no, .pt-otabs-amount { font-family: var(--font-numerals); }\n' +
          statusCss('pt-otabs') +
          '.pt-otabs-eta { margin: 0; font-size: var(--font-size-lg); font-weight: 700; font-family: var(--font-numerals); }\n' +
          '.pt-otabs-line { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(4, 1fr); gap: var(--space-1); }\n' +
          '.pt-otabs-line li { block-size: 6px; border-radius: var(--radius-full); background: var(--color-border); }\n' +
          '.pt-otabs-line .pt-otabs-done { background: var(--color-primary); }\n' +
          '.pt-otabs-line .pt-otabs-now { background: color-mix(in srgb, var(--color-primary) 45%, var(--color-border)); }\n' +
          '.pt-otabs-foot { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); }\n' +
          '.pt-otabs-info { font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-otabs-go { display: inline-flex; align-items: center; min-block-size: 44px; color: var(--color-accent-text); font-weight: 700; }\n' +
          '.pt-otabs-rows { list-style: none; margin: 0; padding: 0; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }\n' +
          '.pt-otabs-row { display: flex; align-items: center; gap: var(--space-3); min-block-size: 56px; padding-inline: var(--space-4); }\n' +
          '.pt-otabs-row + .pt-otabs-row { border-block-start: 1px solid var(--color-border); }\n' +
          '.pt-otabs-row a { flex: 1; display: grid; color: inherit; text-decoration: none; }\n' +
          '.pt-otabs-date { font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '@media (min-width: 768px) {\n  .pt-otabs { grid-template-columns: minmax(0, 720px); justify-content: center; padding: var(--space-6); gap: var(--space-5); }\n}'
      },
      {
        id: 'rows',
        name: both('صفوف كثيفة', 'Dense rows'),
        fit: both('لطلبات كثيرة يُبحث فيها', 'For many orders that get searched'),
        layout: both(
          [
            'في الأعلى العنوان وعدد الطلبات، ثم حقل بحث برقم الطلب بعرض الشاشة، ثم شريط تصفية بالحالة («الكل»، «قيد التنفيذ»، «تم التسليم»، «ملغي») يتمرر جانبيًا والمختار بلون الأساسي.',
            'على الجوال: صفوف متراصة في بطاقة واحدة يفصلها خط رفيع؛ في كل صف سطران: الرقم بخط عريض في البداية والمبلغ في النهاية، ثم التاريخ وعدد المنتجات في البداية وشارة الحالة في النهاية، وسهم صغير في نهاية الصف.',
            'الصف كله يفتح الطلب، ورقم الطلب هو الرابط؛ لا شيء يتجاوز عرض الشاشة.',
            'من 768px: جدول حقيقي بعناوين أعمدة (رقم الطلب، التاريخ، المنتجات، المبلغ، الحالة) والأرقام محاذاة إلى النهاية، تحته زر «عرض المزيد»؛ الصفحة بعرض أقصاه 960px في الوسط.'
          ],
          [
            'At the top the title and the number of orders, then a search-by-order-number field across the screen, then a sideways-scrolling status filter strip («All», «In progress», «Delivered», «Cancelled») with the chosen one in the primary colour.',
            'On a phone: tight rows in one card split by thin lines; each row has two lines: the number in bold at the start and the amount at the end, then the date and the item count at the start and the status chip at the end, with a small chevron at the end of the row.',
            'The whole row opens the order, and the order number is the link; nothing is wider than the screen.',
            'From 768px: a real table with column headers (order number, date, items, amount, status) and the numbers aligned to the end, with a «Show more» key under it; the page is at most 960px wide, centred.'
          ]
        ),
        tree: h(
          'main.pt-orows',
          h(
            'header.pt-orows-head',
            h('h1.pt-orows-title', both('الطلبات', 'Orders')),
            h('p.pt-orows-count', both('128 طلبًا', '128 orders'))
          ),
          h(
            'div.pt-orows-tools',
            h(
              'label.pt-orows-search',
              h('span.pt-orows-sr', both('ابحث برقم الطلب', 'Search by order number')),
              h('input', { type: 'search', inputmode: 'numeric', placeholder: both('ابحث برقم الطلب', 'Order number') })
            ),
            h(
              'div.pt-orows-chips',
              { role: 'group', 'aria-label': both('الحالة', 'Status') },
              CHIPS.map(function (c, i) {
                return h('button.pt-orows-chip', { type: 'button', 'aria-pressed': i ? 'false' : 'true' }, c);
              })
            )
          ),
          h(
            'table.pt-orows-table',
            h('caption.pt-orows-sr', both('الطلبات، الأحدث أولًا', 'Orders, newest first')),
            h(
              'thead',
              h(
                'tr',
                h('th', { scope: 'col' }, both('رقم الطلب', 'Order')),
                h('th', { scope: 'col' }, both('التاريخ', 'Date')),
                h('th', { scope: 'col' }, both('المنتجات', 'Items')),
                h('th.pt-orows-num', { scope: 'col' }, both('المبلغ', 'Amount')),
                h('th', { scope: 'col' }, both('الحالة', 'Status')),
                h('th', { scope: 'col' }, h('span.pt-orows-sr', both('فتح', 'Open')))
              )
            ),
            h(
              'tbody',
              ROWS.map(function (r) {
                return h(
                  'tr',
                  h('th.pt-orows-no', { scope: 'row' }, h('a', { href: '#' }, '#' + r[0])),
                  h('td.pt-orows-date', r[1]),
                  h('td.pt-orows-items', count(r[2])),
                  h('td.pt-orows-num', money(r[3])),
                  h('td.pt-orows-state', status('pt-orows', r[4])),
                  h('td.pt-orows-go', { 'aria-hidden': 'true' }, both('‹', '›'))
                );
              })
            )
          ),
          h('button.pt-orows-more', { type: 'button' }, both('عرض المزيد', 'Show more'))
        ),
        css:
          '.pt-orows' +
          BASE +
          '.pt-orows-head { display: flex; align-items: baseline; justify-content: space-between; gap: var(--space-3); }\n' +
          titleCss('pt-orows') +
          '.pt-orows-count { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); font-family: var(--font-numerals); }\n' +
          srCss('pt-orows') +
          '.pt-orows-tools { display: grid; gap: var(--space-3); min-inline-size: 0; }\n' +
          '.pt-orows-search input { inline-size: 100%; box-sizing: border-box; min-block-size: 44px; padding-inline: var(--space-3); border: 1px solid var(--color-control-border); border-radius: var(--radius-full); background: var(--color-surface); color: inherit; font: inherit; }\n' +
          '.pt-orows-chips { display: flex; gap: var(--space-2); overflow-x: auto; padding-block-end: var(--space-1); }\n' +
          '.pt-orows-chip { flex: none; min-block-size: 36px; padding-inline: var(--space-3); border: 1px solid var(--color-border); border-radius: var(--radius-full); background: var(--color-surface); color: inherit; font: inherit; font-size: var(--font-size-sm); }\n' +
          '.pt-orows-chip[aria-pressed="true"] { background: var(--color-primary); border-color: var(--color-primary); color: var(--color-on-primary); }\n' +
          '.pt-orows-table { display: block; border-collapse: collapse; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }\n' +
          '.pt-orows-table thead { display: none; }\n' +
          '.pt-orows-table tbody { display: block; }\n' +
          '.pt-orows-table tr { position: relative; display: grid; grid-template-columns: auto minmax(0, 1fr) auto auto; grid-template-areas: "no no num go" "date items state go"; align-items: center; column-gap: var(--space-2); row-gap: var(--space-1); padding: var(--space-3) var(--space-4); }\n' +
          '.pt-orows-table tbody tr + tr { border-block-start: 1px solid var(--color-border); }\n' +
          '.pt-orows-table th, .pt-orows-table td { padding: 0; text-align: start; font-weight: 400; }\n' +
          '.pt-orows-no { grid-area: no; }\n' +
          '.pt-orows-no a { color: inherit; font-weight: 700; font-family: var(--font-numerals); text-decoration: none; }\n' +
          '.pt-orows-no a::after { content: ""; position: absolute; inset: 0; }\n' +
          '.pt-orows-date { grid-area: date; font-size: var(--font-size-sm); color: var(--color-muted-text); white-space: nowrap; }\n' +
          '.pt-orows-items { grid-area: items; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-orows-items::before { content: "· "; }\n' +
          '.pt-orows-table .pt-orows-num { grid-area: num; text-align: end; font-weight: 700; font-family: var(--font-numerals); white-space: nowrap; }\n' +
          '.pt-orows-state { grid-area: state; justify-self: end; }\n' +
          '.pt-orows-go { grid-area: go; color: var(--color-muted-text); font-size: var(--font-size-lg); }\n' +
          statusCss('pt-orows') +
          '.pt-orows-more { justify-self: center; min-block-size: 44px; padding-inline: var(--space-5); border: 1px solid var(--color-control-border); border-radius: var(--radius-full); background: var(--color-surface); color: var(--color-on-surface); font: inherit; font-weight: 600; }\n' +
          '@media (min-width: 768px) {\n  .pt-orows { grid-template-columns: minmax(0, 960px); justify-content: center; padding: var(--space-6); }\n  .pt-orows-tools { grid-template-columns: minmax(0, 320px) minmax(0, 1fr); align-items: center; }\n  .pt-orows-table { display: table; inline-size: 100%; border-collapse: separate; border-spacing: 0; overflow: hidden; }\n  .pt-orows-table thead { display: table-header-group; }\n  .pt-orows-table tbody { display: table-row-group; }\n  .pt-orows-table tr { display: table-row; }\n  .pt-orows-table th, .pt-orows-table td { padding: var(--space-3) var(--space-4); border-block-end: 1px solid var(--color-border); vertical-align: middle; }\n  .pt-orows-table tbody tr:last-child > * { border-block-end: 0; }\n  .pt-orows-table thead th { font-size: var(--font-size-sm); font-weight: 600; color: var(--color-muted-text); background: color-mix(in srgb, var(--color-on-surface) 4%, var(--color-surface)); }\n  .pt-orows-items::before { content: none; }\n  .pt-orows-items, .pt-orows-date { font-size: var(--font-size-base); color: var(--color-on-surface); }\n  .pt-orows-table .pt-orows-num { text-align: end; }\n  .pt-orows-go { inline-size: 1%; }\n}'
      }
    ]
  };
});
