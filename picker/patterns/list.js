/*
 * Pattern «A list with filters» (catalog plan, phase 3, batch 1, 2026-12-07): a screen that shows many things of one
 * kind and lets the user narrow them: a store's products, a menu, the courses, the services, the groups, the moves of
 * a wallet. Four forms: a card grid, rows, sections with a tab strip, big cards. Each form is its markup (a tree that
 * js/core/patterns.js draws in the preview and writes out for the files), its CSS in the identity's variables
 * (tokens.css) and its layout in words. Small screens first; the second layout starts at 768px.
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
  var NAMES = [
    both('اسم العنصر الأول', 'First item'),
    both('اسم العنصر الثاني', 'Second item'),
    both('اسم العنصر الثالث', 'Third item'),
    both('اسم العنصر الرابع', 'Fourth item'),
    both('اسم العنصر الخامس', 'Fifth item'),
    both('اسم العنصر السادس', 'Sixth item')
  ];
  var META = both('سطر وصف قصير', 'A short line about it');
  var PRICES = ['45', '32', '58', '27', '64', '39'];
  function price(i) {
    return both(PRICES[i] + ' ر.س', 'SAR ' + PRICES[i]);
  }
  function rep(n, fn) {
    var out = [];
    for (var i = 0; i < n; i++) out.push(fn(i));
    return out;
  }

  // The head every form shares: the title, the search field, the filter chips and the count.
  function head(cls) {
    return h(
      'header.' + cls + '-head',
      h('h1.' + cls + '-title', both('القائمة', 'The list')),
      h(
        'label.' + cls + '-search',
        h('span.' + cls + '-sr', both('ابحث', 'Search')),
        h('input', { type: 'search', placeholder: both('ابحث بالاسم', 'Search by name') })
      ),
      h(
        'div.' + cls + '-chips',
        { role: 'group', 'aria-label': both('تصفية', 'Filters') },
        h('button.' + cls + '-chip', { type: 'button', 'aria-pressed': 'true' }, both('الكل', 'All')),
        h('button.' + cls + '-chip', { type: 'button', 'aria-pressed': 'false' }, both('الأكثر طلبًا', 'Popular')),
        h('button.' + cls + '-chip', { type: 'button', 'aria-pressed': 'false' }, both('الأقل سعرًا', 'Lowest price')),
        h('button.' + cls + '-chip', { type: 'button', 'aria-pressed': 'false' }, both('الأحدث', 'Newest'))
      ),
      h('p.' + cls + '-count', both('24 نتيجة', '24 results'))
    );
  }
  function headCss(c) {
    return (
      '.' +
      c +
      '-head { display: grid; gap: var(--space-3); }\n' +
      '.' +
      c +
      '-title { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-xl); }\n' +
      '.' +
      c +
      '-search input { inline-size: 100%; box-sizing: border-box; min-block-size: 44px; padding-inline: var(--space-3); border: 1px solid var(--color-control-border); border-radius: var(--input-radius); background: var(--color-surface); color: inherit; font: inherit; }\n' +
      '.' +
      c +
      '-sr { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); }\n' +
      '.' +
      c +
      '-chips { display: flex; gap: var(--space-2); overflow-x: auto; padding-block-end: var(--space-1); }\n' +
      '.' +
      c +
      '-chip { flex: none; min-block-size: 36px; padding-inline: var(--space-3); border: 1px solid var(--color-border); border-radius: var(--radius-full); background: var(--color-surface); color: inherit; font: inherit; font-size: var(--font-size-sm); }\n' +
      '.' +
      c +
      '-chip[aria-pressed="true"] { background: var(--color-primary); border-color: var(--color-primary); color: var(--color-on-primary); }\n' +
      '.' +
      c +
      '-count { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n'
    );
  }
  var SCREEN =
    ' { box-sizing: border-box; min-block-size: 100%; padding: var(--space-4); display: grid; align-content: start; gap: var(--space-4); background: var(--color-background); color: var(--color-on-surface); font-family: var(--font-body); line-height: var(--line-height); }\n';

  return {
    id: 'list',
    forms: [
      {
        id: 'grid',
        name: both('شبكة بطاقات', 'Card grid'),
        fit: both('حين تبيع الصورةُ العنصر', 'When the picture sells the item'),
        layout: both(
          [
            'في الأعلى: العنوان، ثم حقل بحث بعرض الشاشة، ثم شريط تصفية أفقي يتمرر جانبيًا (اختيار واحد مضغوط بلون الأساسي)، ثم عدد النتائج.',
            'تحته شبكة بطاقات: عمودان على الجوال، وأربعة أعمدة من 768px.',
            'كل بطاقة: صورة بنسبة 4:3 في أعلاها، ثم الاسم ثم سطر الوصف، ثم صف فيه السعر في البداية وزر إضافة دائري في النهاية.',
            'البطاقة كلها تفتح صفحة العنصر، وزر الإضافة يضيف دون أن يفتحها.'
          ],
          [
            'At the top: the title, then a full-width search field, then a sideways-scrolling filter strip (one pressed chip in the primary color), then the result count.',
            'Below it a grid of cards: two columns on a phone, four from 768px.',
            'Each card: a 4:3 picture at its top, then the name and a line about it, then a row with the price at the start and a round add key at the end.',
            'The whole card opens the item; the add key adds it without opening it.'
          ]
        ),
        tree: h(
          'main.pt-grid',
          head('pt-grid'),
          h(
            'ul.pt-grid-items',
            rep(6, function (i) {
              return h(
                'li.pt-grid-card',
                h('div.pt-grid-media', { role: 'img', 'aria-label': NAMES[i] }),
                h('h2.pt-grid-name', NAMES[i]),
                h('p.pt-grid-meta', META),
                h(
                  'div.pt-grid-foot',
                  h('span.pt-grid-price', price(i)),
                  h('button.pt-grid-add', { type: 'button', 'aria-label': both('أضف', 'Add') }, '+')
                )
              );
            })
          )
        ),
        css:
          '.pt-grid' +
          SCREEN +
          headCss('pt-grid') +
          '.pt-grid-items { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-3); }\n' +
          '.pt-grid-card { display: grid; gap: var(--space-1); padding-block-end: var(--space-3); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); overflow: hidden; }\n' +
          '.pt-grid-media { aspect-ratio: 4 / 3; background: var(--color-primary-100); }\n' +
          '.pt-grid-name { margin: var(--space-2) var(--space-3) 0; font-size: var(--font-size-base); }\n' +
          '.pt-grid-meta { margin: 0 var(--space-3); font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-grid-foot { display: flex; align-items: center; justify-content: space-between; margin: var(--space-2) var(--space-3) 0; }\n' +
          '.pt-grid-price { font-weight: 700; font-family: var(--font-numerals); }\n' +
          '.pt-grid-add { inline-size: 36px; block-size: 36px; border: 0; border-radius: var(--radius-full); background: var(--color-primary); color: var(--color-on-primary); font-size: 1.25rem; }\n' +
          '@media (min-width: 768px) {\n  .pt-grid { padding: var(--space-6); }\n  .pt-grid-items { grid-template-columns: repeat(4, minmax(0, 1fr)); gap: var(--space-4); }\n}'
      },
      {
        id: 'rows',
        name: both('صفوف بصورة', 'Rows with a picture'),
        fit: both('لقائمة طويلة تُقرأ بسرعة', 'For a long list read quickly'),
        layout: both(
          [
            'الرأس نفسه: العنوان، حقل البحث، شريط التصفية، عدد النتائج.',
            'تحته قائمة صفوف في عمود واحد يفصل بينها خط رفيع؛ على الحاسوب يبقى العمود بعرض أقصاه 760px في الوسط.',
            'كل صف: صورة مربعة صغيرة (64px) في البداية، ثم الاسم وسطر الوصف، ثم السعر في نهاية الصف.',
            'الصف كله يفتح العنصر؛ لا أزرار داخل الصف.'
          ],
          [
            'The same head: the title, the search field, the filter strip, the result count.',
            'Below it one column of rows split by thin lines; on a computer the column stays at most 760px wide, centered.',
            'Each row: a small square picture (64px) at the start, then the name and a line about it, then the price at the end of the row.',
            'The whole row opens the item; no keys inside a row.'
          ]
        ),
        tree: h(
          'main.pt-rows',
          head('pt-rows'),
          h(
            'ul.pt-rows-items',
            rep(6, function (i) {
              return h(
                'li.pt-rows-row',
                h('div.pt-rows-media', { role: 'img', 'aria-label': NAMES[i] }),
                h('div.pt-rows-text', h('h2.pt-rows-name', NAMES[i]), h('p.pt-rows-meta', META)),
                h('span.pt-rows-price', price(i))
              );
            })
          )
        ),
        css:
          '.pt-rows' +
          SCREEN +
          headCss('pt-rows') +
          '.pt-rows-items { list-style: none; margin: 0; padding: 0; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }\n' +
          '.pt-rows-row { display: flex; align-items: center; gap: var(--space-3); padding: var(--space-3); }\n' +
          '.pt-rows-row + .pt-rows-row { border-block-start: 1px solid var(--color-border); }\n' +
          '.pt-rows-media { flex: none; inline-size: 64px; block-size: 64px; border-radius: var(--radius-md); background: var(--color-primary-100); }\n' +
          '.pt-rows-text { flex: 1; min-inline-size: 0; }\n' +
          '.pt-rows-name { margin: 0; font-size: var(--font-size-base); }\n' +
          '.pt-rows-meta { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-rows-price { font-weight: 700; font-family: var(--font-numerals); white-space: nowrap; }\n' +
          '@media (min-width: 768px) {\n  .pt-rows { padding: var(--space-6); justify-content: center; grid-template-columns: minmax(0, 760px); }\n}'
      },
      {
        id: 'sections',
        name: both('أقسام بشريط', 'Sections with a tab strip'),
        fit: both('لقائمة بأقسام كثيرة', 'For a list with many sections'),
        layout: both(
          [
            'في الأعلى: العنوان وحقل البحث، ثم شريط أقسام يبقى ظاهرًا أعلى الشاشة عند التمرير، تحت القسم الحالي خط بلون الأساسي.',
            'المحتوى أقسام متتالية: عنوان القسم، ثم صفوف يقودها النص (الاسم، سطر الوصف، السعر)، وزر إضافة صغير في نهاية كل صف؛ صورة العنصر، إن كانت، صغيرة (48px) في بداية الصف.',
            'الضغط على قسم في الشريط ينزل إليه، والتمرير يحدّث القسم المضغوط.',
            'من 768px يصير شريط الأقسام عمودًا جانبيًا ثابتًا في البداية، والأقسام بجانبه.'
          ],
          [
            'At the top: the title and the search field, then a section strip that stays at the top while scrolling, with a line in the primary color under the current section.',
            "The content is sections one after another: the section title, then rows led by their text (name, a line about it, price) with a small add key at the end of each row; the item's picture, when it has one, is small (48px) at the start of the row.",
            'A section in the strip scrolls to it, and scrolling updates the pressed section.',
            'From 768px the strip becomes a fixed side column at the start, with the sections beside it.'
          ]
        ),
        tree: h(
          'main.pt-sec',
          h(
            'header.pt-sec-head',
            h('h1.pt-sec-title', both('القائمة', 'The list')),
            h(
              'label.pt-sec-search',
              h('span.pt-sec-sr', both('ابحث', 'Search')),
              h('input', { type: 'search', placeholder: both('ابحث بالاسم', 'Search by name') })
            )
          ),
          h(
            'nav.pt-sec-tabs',
            { 'aria-label': both('الأقسام', 'Sections') },
            h('a.pt-sec-tab', { href: '#s1', 'aria-current': 'true' }, both('القسم الأول', 'Section one')),
            h('a.pt-sec-tab', { href: '#s2' }, both('القسم الثاني', 'Section two')),
            h('a.pt-sec-tab', { href: '#s3' }, both('القسم الثالث', 'Section three'))
          ),
          h(
            'div.pt-sec-body',
            rep(2, function (s) {
              return h(
                'section.pt-sec-group',
                { id: 's' + (s + 1) },
                h('h2.pt-sec-name', s ? both('القسم الثاني', 'Section two') : both('القسم الأول', 'Section one')),
                h(
                  'ul.pt-sec-items',
                  rep(3, function (i) {
                    var k = s * 3 + i;
                    return h(
                      'li.pt-sec-row',
                      h(
                        'div.pt-sec-text',
                        h('h3.pt-sec-item', NAMES[k]),
                        h('p.pt-sec-meta', META),
                        h('span.pt-sec-price', price(k))
                      ),
                      h('button.pt-sec-add', { type: 'button', 'aria-label': both('أضف', 'Add') }, '+')
                    );
                  })
                )
              );
            })
          )
        ),
        css:
          '.pt-sec { box-sizing: border-box; min-block-size: 100%; display: grid; align-content: start; background: var(--color-background); color: var(--color-on-surface); font-family: var(--font-body); line-height: var(--line-height); }\n' +
          '.pt-sec-head { display: grid; gap: var(--space-3); padding: var(--space-4) var(--space-4) var(--space-2); }\n' +
          '.pt-sec-title { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-xl); }\n' +
          '.pt-sec-search input { inline-size: 100%; box-sizing: border-box; min-block-size: 44px; padding-inline: var(--space-3); border: 1px solid var(--color-control-border); border-radius: var(--input-radius); background: var(--color-surface); color: inherit; font: inherit; }\n' +
          '.pt-sec-sr { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); }\n' +
          '.pt-sec-tabs { position: sticky; inset-block-start: 0; z-index: 1; display: flex; gap: var(--space-4); overflow-x: auto; padding-inline: var(--space-4); background: var(--color-background); border-block-end: 1px solid var(--color-border); }\n' +
          '.pt-sec-tab { flex: none; padding-block: var(--space-3); color: var(--color-muted-text); text-decoration: none; border-block-end: 3px solid transparent; }\n' +
          '.pt-sec-tab[aria-current="true"] { color: var(--color-on-surface); font-weight: 700; border-block-end-color: var(--color-primary); }\n' +
          '.pt-sec-body { display: grid; gap: var(--space-5); padding: var(--space-4); }\n' +
          '.pt-sec-name { margin: 0 0 var(--space-2); font-family: var(--font-heading); font-size: var(--font-size-lg); }\n' +
          '.pt-sec-items { list-style: none; margin: 0; padding: 0; }\n' +
          '.pt-sec-row { display: flex; align-items: center; gap: var(--space-3); padding-block: var(--space-3); border-block-end: 1px solid var(--color-border); }\n' +
          '.pt-sec-text { flex: 1; min-inline-size: 0; display: grid; }\n' +
          '.pt-sec-item { margin: 0; font-size: var(--font-size-base); }\n' +
          '.pt-sec-meta { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-sec-price { font-weight: 700; font-family: var(--font-numerals); }\n' +
          '.pt-sec-add { flex: none; inline-size: 36px; block-size: 36px; border: 1px solid var(--color-primary); border-radius: var(--radius-md); background: var(--color-surface); color: var(--color-primary); font-size: 1.25rem; }\n' +
          '@media (min-width: 768px) {\n  .pt-sec { grid-template-columns: 220px minmax(0, 1fr); grid-template-rows: auto 1fr; padding: var(--space-6); column-gap: var(--space-6); }\n  .pt-sec-head { grid-column: 1 / -1; padding: 0 0 var(--space-4); }\n  .pt-sec-tabs { flex-direction: column; gap: 0; padding: 0; align-self: start; inset-block-start: var(--space-4); border: 0; }\n  .pt-sec-tab { padding: var(--space-2) var(--space-3); border-block-end: 0; border-inline-start: 3px solid transparent; }\n  .pt-sec-tab[aria-current="true"] { border-inline-start-color: var(--color-primary); }\n  .pt-sec-body { padding: 0; }\n}'
      },
      {
        id: 'cards',
        name: both('بطاقات كبيرة', 'Big cards'),
        fit: both('لعناصر قليلة مميزة', 'For a few standout items'),
        layout: both(
          [
            'الرأس نفسه: العنوان، حقل البحث، شريط التصفية، عدد النتائج.',
            'تحته بطاقات كبيرة: عمود واحد على الجوال، وعمودان من 768px.',
            'كل بطاقة: صورة عريضة بنسبة 16:9 بزوايا الهوية، تحتها الاسم بخط العناوين وسطر الوصف، والسعر في نهاية سطر الاسم.',
            'البطاقة كلها تفتح العنصر.'
          ],
          [
            'The same head: the title, the search field, the filter strip, the result count.',
            'Below it big cards: one column on a phone, two from 768px.',
            "Each card: a wide 16:9 picture with the identity's corners, then the name in the heading font and a line about it, with the price at the end of the name's line.",
            'The whole card opens the item.'
          ]
        ),
        tree: h(
          'main.pt-big',
          head('pt-big'),
          h(
            'ul.pt-big-items',
            rep(4, function (i) {
              return h(
                'li.pt-big-card',
                h('div.pt-big-media', { role: 'img', 'aria-label': NAMES[i] }),
                h('div.pt-big-line', h('h2.pt-big-name', NAMES[i]), h('span.pt-big-price', price(i))),
                h('p.pt-big-meta', META)
              );
            })
          )
        ),
        css:
          '.pt-big' +
          SCREEN +
          headCss('pt-big') +
          '.pt-big-items { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--space-5); }\n' +
          '.pt-big-card { display: grid; gap: var(--space-1); }\n' +
          '.pt-big-media { aspect-ratio: 16 / 9; border-radius: var(--radius-lg); background: var(--color-primary-100); margin-block-end: var(--space-2); }\n' +
          '.pt-big-line { display: flex; align-items: baseline; justify-content: space-between; gap: var(--space-3); }\n' +
          '.pt-big-name { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-lg); }\n' +
          '.pt-big-price { font-weight: 700; font-family: var(--font-numerals); white-space: nowrap; }\n' +
          '.pt-big-meta { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '@media (min-width: 768px) {\n  .pt-big { padding: var(--space-6); }\n  .pt-big-items { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-6); }\n}'
      }
    ]
  };
});
