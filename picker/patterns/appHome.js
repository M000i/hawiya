/*
 * Pattern «An app's home» (catalog plan, phase 3, batch 1, 2026-12-07): the first screen of a phone app the user
 * opens every day: delivery, a wallet, a fitness app, a restaurant's app, a government services app. Three forms: a
 * greeting with a lead card, search first, offers in a strip. Each form is its markup (a tree that js/core/patterns.js
 * draws and writes out), its CSS in the identity's variables and its layout in words. Small screens first; the second
 * layout starts at 768px (a tablet, or the same app on the web).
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
  var QUICK = [both('اطلب', 'Order'), both('احجز', 'Book'), both('العروض', 'Offers'), both('المزيد', 'More')];
  var ITEMS = [
    both('العنصر الأول', 'First item'),
    both('العنصر الثاني', 'Second item'),
    both('العنصر الثالث', 'Third item'),
    both('العنصر الرابع', 'Fourth item')
  ];
  var CATS = [
    both('القسم الأول', 'Section one'),
    both('القسم الثاني', 'Section two'),
    both('القسم الثالث', 'Section three'),
    both('القسم الرابع', 'Section four'),
    both('القسم الخامس', 'Section five'),
    both('القسم السادس', 'Section six')
  ];
  var BASE =
    ' { box-sizing: border-box; min-block-size: 100%; display: grid; align-content: start; gap: var(--space-5); padding: var(--space-4); background: var(--color-background); color: var(--color-on-surface); font-family: var(--font-body); line-height: var(--line-height); }\n';
  function sectionHead(c, title) {
    return h('div.' + c + '-sechead', h('h2', title), h('a', { href: '#' }, both('الكل', 'See all')));
  }
  function sectionHeadCss(c) {
    return (
      '.' +
      c +
      '-sechead { display: flex; align-items: baseline; justify-content: space-between; }\n' +
      '.' +
      c +
      '-sechead h2 { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-lg); }\n' +
      '.' +
      c +
      '-sechead a { font-size: var(--font-size-sm); color: var(--color-accent-text); font-weight: 600; }\n'
    );
  }

  return {
    id: 'appHome',
    forms: [
      {
        id: 'greet',
        name: both('ترحيب وبطاقة', 'Greeting and a lead card'),
        fit: both('لتطبيق يعود إليه المستخدم كل يوم', 'For an app opened every day'),
        layout: both(
          [
            'في الأعلى: تحية باسم المستخدم بخط العناوين وتحتها سطر حالة قصير، وصورة الحساب الدائرية في نهاية السطر.',
            'ثم بطاقة رئيسية بلون الأساسي بعرض الشاشة: أهم شيء الآن (رصيد، طلب جارٍ، تقدّم اليوم) وزر واحد بلون السطح فيها.',
            'ثم صف من أربعة اختصارات دائرية بعناوين تحتها.',
            'ثم قسم «الأخير» بعنوانه ورابط «الكل»، وتحته صفوف في بطاقة واحدة.',
            'من 768px: البطاقة الرئيسية والاختصارات في صف واحد، والقسم تحتها بعرض الشاشة.'
          ],
          [
            "At the top: a greeting with the user's name in the heading font and a short status line under it, with the round account picture at the end of the line.",
            "Then a lead card in the primary color across the screen: the most important thing now (a balance, an order on its way, today's progress) with one key in the surface color.",
            'Then a row of four round shortcuts with their names under them.',
            'Then a «Recent» section with its title and a «See all» link, and rows in one card under it.',
            'From 768px: the lead card and the shortcuts in one row, the section below at full width.'
          ]
        ),
        tree: h(
          'main.pt-greet',
          h(
            'header.pt-greet-head',
            h(
              'div',
              h('h1', both('صباح الخير، سارة', 'Good morning, Sara')),
              h('p', both('لديك طلب في الطريق', 'You have an order on its way'))
            ),
            h('span.pt-greet-avatar', { role: 'img', 'aria-label': both('حسابك', 'Your account') })
          ),
          h(
            'section.pt-greet-lead',
            h('p.pt-greet-label', both('الأهم الآن', 'Right now')),
            h('p.pt-greet-big', both('يصل خلال 12 دقيقة', 'Arrives in 12 minutes')),
            h('button', { type: 'button' }, both('تابع', 'Follow'))
          ),
          h(
            'nav.pt-greet-quick',
            { 'aria-label': both('اختصارات', 'Shortcuts') },
            QUICK.map(function (q) {
              return h('a', { href: '#' }, h('span.pt-greet-dot'), h('span', q));
            })
          ),
          h(
            'section.pt-greet-recent',
            sectionHead('pt-greet', both('الأخير', 'Recent')),
            h(
              'ul',
              ITEMS.slice(0, 3).map(function (x) {
                return h(
                  'li',
                  h('span.pt-greet-thumb'),
                  h('span', x),
                  h('span.pt-greet-num', both('45 ر.س', 'SAR 45'))
                );
              })
            )
          )
        ),
        css:
          '.pt-greet' +
          BASE +
          '.pt-greet-head { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); }\n' +
          '.pt-greet-head h1 { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-xl); }\n' +
          '.pt-greet-head p { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-greet-avatar { inline-size: 44px; block-size: 44px; border-radius: var(--radius-full); background: var(--color-primary-100); }\n' +
          '.pt-greet-lead { display: grid; gap: var(--space-2); justify-items: start; padding: var(--space-5); border-radius: var(--radius-lg); background: var(--color-primary); color: var(--color-on-primary); }\n' +
          '.pt-greet-label, .pt-greet-big { margin: 0; }\n' +
          '.pt-greet-big { font-family: var(--font-heading); font-size: var(--font-size-2xl); font-weight: 700; }\n' +
          '.pt-greet-lead button { min-block-size: 40px; padding-inline: var(--space-4); border: 0; border-radius: var(--button-radius); background: var(--color-surface); color: var(--color-on-surface); font: inherit; font-weight: 700; }\n' +
          '.pt-greet-quick { display: grid; grid-template-columns: repeat(4, 1fr); gap: var(--space-2); }\n' +
          '.pt-greet-quick a { display: grid; justify-items: center; gap: var(--space-1); color: inherit; text-decoration: none; font-size: var(--font-size-sm); }\n' +
          '.pt-greet-dot { inline-size: 52px; block-size: 52px; border-radius: var(--radius-full); background: var(--color-primary-100); }\n' +
          sectionHeadCss('pt-greet') +
          '.pt-greet-recent { display: grid; gap: var(--space-3); }\n' +
          '.pt-greet-recent ul { list-style: none; margin: 0; padding: 0; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }\n' +
          '.pt-greet-recent li { display: flex; align-items: center; gap: var(--space-3); padding: var(--space-3); }\n' +
          '.pt-greet-recent li + li { border-block-start: 1px solid var(--color-border); }\n' +
          '.pt-greet-recent li > span:nth-child(2) { flex: 1; }\n' +
          '.pt-greet-thumb { inline-size: 40px; block-size: 40px; border-radius: var(--radius-md); background: var(--color-primary-50); }\n' +
          '.pt-greet-num { font-family: var(--font-numerals); font-weight: 700; }\n' +
          '@media (min-width: 768px) {\n  .pt-greet { grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr); padding: var(--space-6); }\n  .pt-greet-head, .pt-greet-recent { grid-column: 1 / -1; }\n  .pt-greet-quick { grid-template-columns: repeat(2, 1fr); align-content: center; }\n}'
      },
      {
        id: 'search',
        name: both('البحث أولًا', 'Search first'),
        fit: both('حين يعرف المستخدم ما يريد', 'When the user knows what they want'),
        layout: both(
          [
            'في الأعلى: عنوان قصير، ثم حقل بحث كبير بارز بعرض الشاشة هو أول ما تقع عليه العين.',
            'تحته صف رقائق لعمليات البحث الأخيرة أو الشائعة.',
            'ثم شبكة أقسام: ثلاثة أعمدة على الجوال، كل قسم مربع بلون فاتح من الأساسي واسمه تحته؛ ستة أعمدة من 768px.',
            'البحث والأقسام أولًا: ترحيب أو عروض، إن كانت في الشاشة، تأتي بعد الأقسام صفًّا صغيرًا، لا فوق البحث أبدًا.'
          ],
          [
            'At the top: a short title, then a big, prominent search field across the screen, the first thing the eye lands on.',
            'Below it a row of chips for recent or popular searches.',
            'Then a grid of sections: three columns on a phone, each section a square in a light tint of the primary color with its name under it; six columns from 768px.',
            'Search and sections first: a greeting or offers, when the screen has them, come after the sections as a small row, never above the search.'
          ]
        ),
        tree: h(
          'main.pt-find',
          h('h1.pt-find-title', both('عمّ تبحث؟', 'What are you looking for?')),
          h(
            'label.pt-find-box',
            h('span.pt-find-sr', both('ابحث', 'Search')),
            h('input', { type: 'search', placeholder: both('ابحث في كل شيء', 'Search everything') })
          ),
          h(
            'div.pt-find-chips',
            [both('الأقرب', 'Nearest'), both('الأعلى تقييمًا', 'Top rated'), both('جديد', 'New')].map(function (c) {
              return h('button', { type: 'button' }, c);
            })
          ),
          h(
            'section.pt-find-cats',
            h('h2', both('الأقسام', 'Sections')),
            h(
              'ul',
              CATS.map(function (c) {
                return h('li', h('a', { href: '#' }, h('span.pt-find-tile'), h('span', c)));
              })
            )
          )
        ),
        css:
          '.pt-find' +
          BASE +
          '.pt-find-title { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-2xl); }\n' +
          '.pt-find-box input { inline-size: 100%; box-sizing: border-box; min-block-size: 56px; padding-inline: var(--space-4); border: 2px solid var(--color-primary); border-radius: var(--input-radius); background: var(--color-surface); color: inherit; font: inherit; font-size: var(--font-size-lg); box-shadow: var(--shadow-md); }\n' +
          '.pt-find-sr { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); }\n' +
          '.pt-find-chips { display: flex; gap: var(--space-2); flex-wrap: wrap; }\n' +
          '.pt-find-chips button { min-block-size: 36px; padding-inline: var(--space-3); border: 1px solid var(--color-border); border-radius: var(--radius-full); background: var(--color-surface); color: inherit; font: inherit; font-size: var(--font-size-sm); }\n' +
          '.pt-find-cats { display: grid; gap: var(--space-3); }\n' +
          '.pt-find-cats h2 { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-lg); }\n' +
          '.pt-find-cats ul { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--space-3); }\n' +
          '.pt-find-cats a { display: grid; gap: var(--space-1); justify-items: center; color: inherit; text-decoration: none; font-size: var(--font-size-sm); }\n' +
          '.pt-find-tile { inline-size: 100%; aspect-ratio: 1; border-radius: var(--radius-lg); background: var(--color-primary-100); }\n' +
          '@media (min-width: 768px) {\n  .pt-find { padding: var(--space-6); }\n  .pt-find-cats ul { grid-template-columns: repeat(6, minmax(0, 1fr)); }\n}'
      },
      {
        id: 'offers',
        name: both('عروض بشريط', 'Offers in a strip'),
        fit: both('حين تكون العروض هي ما يجذب', 'When the offers are the draw'),
        layout: both(
          [
            'في الأعلى: العنوان، ثم شريط عروض أفقي يتمرر جانبيًا: بطاقة عرض عريضة تملأ نحو 85% من العرض ويظهر طرف التالية، وتحته نقاط تقول أي عرض ظاهر.',
            'ثم قسم «الأكثر طلبًا» بعنوانه ورابط «الكل»، وتحته صف أفقي من بطاقات صغيرة (صورة، اسم، سعر) يتمرر جانبيًا.',
            'ثم قسم ثانٍ بالشكل نفسه.',
            'من 768px: بطاقة العرض بنصف العرض وتظهر بطاقتان، والصفوف الأفقية تصير شبكة من أربعة أعمدة.'
          ],
          [
            'At the top: the title, then a sideways-scrolling offers strip: a wide offer card filling about 85% of the width with the edge of the next showing, and dots under it saying which offer is shown.',
            'Then a «Popular» section with its title and a «See all» link, and a sideways row of small cards (picture, name, price) under it.',
            'Then a second section of the same shape.',
            'From 768px: the offer card is half the width so two show, and the sideways rows become a four-column grid.'
          ]
        ),
        tree: h(
          'main.pt-offers',
          h('h1.pt-offers-title', both('اكتشف', 'Discover')),
          h(
            'section.pt-offers-strip',
            { 'aria-label': both('العروض', 'Offers') },
            h(
              'ul',
              [0, 1, 2].map(function () {
                return h(
                  'li.pt-offers-card',
                  h('p', both('خصم 20% على طلبك الأول', '20% off your first order')),
                  h('a', { href: '#' }, both('اطلب الآن', 'Order now'))
                );
              })
            ),
            h('div.pt-offers-dots', { 'aria-hidden': 'true' }, h('span.pt-offers-on'), h('span'), h('span'))
          ),
          [both('الأكثر طلبًا', 'Popular'), both('جديد', 'New')].map(function (title) {
            return h(
              'section.pt-offers-row',
              sectionHead('pt-offers', title),
              h(
                'ul',
                ITEMS.map(function (x) {
                  return h('li', h('span.pt-offers-media'), h('span', x), h('b', both('45 ر.س', 'SAR 45')));
                })
              )
            );
          })
        ),
        css:
          '.pt-offers' +
          BASE +
          '.pt-offers-title { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-xl); }\n' +
          '.pt-offers-strip { display: grid; gap: var(--space-2); }\n' +
          '.pt-offers-strip ul { list-style: none; margin: 0; padding: 0; display: grid; grid-auto-flow: column; grid-auto-columns: 85%; gap: var(--space-3); overflow-x: auto; scroll-snap-type: inline mandatory; }\n' +
          '.pt-offers-card { scroll-snap-align: start; display: grid; align-content: end; gap: var(--space-2); min-block-size: 150px; padding: var(--space-4); border-radius: var(--radius-lg); background: var(--color-primary); color: var(--color-on-primary); }\n' +
          '.pt-offers-card p { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-lg); font-weight: 700; }\n' +
          '.pt-offers-card a { color: inherit; font-weight: 600; }\n' +
          '.pt-offers-dots { display: flex; justify-content: center; gap: var(--space-1); }\n' +
          '.pt-offers-dots span { inline-size: 8px; block-size: 8px; border-radius: var(--radius-full); background: var(--color-border); }\n' +
          '.pt-offers-dots .pt-offers-on { inline-size: 20px; background: var(--color-primary); }\n' +
          sectionHeadCss('pt-offers') +
          '.pt-offers-row { display: grid; gap: var(--space-3); }\n' +
          '.pt-offers-row ul { list-style: none; margin: 0; padding: 0; display: grid; grid-auto-flow: column; grid-auto-columns: 40%; gap: var(--space-3); overflow-x: auto; }\n' +
          '.pt-offers-row li { display: grid; gap: var(--space-1); font-size: var(--font-size-sm); }\n' +
          '.pt-offers-row b { font-family: var(--font-numerals); }\n' +
          '.pt-offers-media { aspect-ratio: 1; border-radius: var(--radius-md); background: var(--color-primary-100); }\n' +
          '@media (min-width: 768px) {\n  .pt-offers { padding: var(--space-6); }\n  .pt-offers-strip ul { grid-auto-columns: calc(50% - var(--space-2)); }\n  .pt-offers-row ul { grid-auto-flow: row; grid-template-columns: repeat(4, minmax(0, 1fr)); }\n}'
      }
    ]
  };
});
