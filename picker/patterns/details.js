/*
 * Pattern «A details page» (catalog plan, phase 3, batch 1, 2026-12-07): one thing in full, with what it takes to act
 * on it: a product, a dish and its options, a course, a property, a service, a project to give to. Three forms: a big
 * picture with a sheet over it, a sheet over the list, a picture with tabs. Each form is its markup (a tree that
 * js/core/patterns.js draws and writes out), its CSS in the identity's variables and its layout in words. Small
 * screens first; the second layout starts at 768px.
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
  var NAME = both('اسم العنصر', 'Item name');
  var PRICE = both('45 ر.س', 'SAR 45');
  var ABOUT = both(
    'وصف من سطرين يقول ما هو، ولمن يناسب، وما الذي يميّزه عن غيره.',
    'Two lines that say what it is, who it suits and what sets it apart.'
  );
  var OPTIONS = [
    both('الخيار الأول', 'First option'),
    both('الخيار الثاني', 'Second option'),
    both('الخيار الثالث', 'Third option')
  ];
  function options(c) {
    return h(
      'fieldset.' + c + '-options',
      h('legend', both('اختر واحدًا', 'Pick one')),
      OPTIONS.map(function (o, i) {
        return h(
          'label.' + c + '-option',
          h('input', i ? { type: 'radio', name: c + '-o' } : { type: 'radio', name: c + '-o', checked: '' }),
          h('span', o)
        );
      })
    );
  }
  function optionsCss(c) {
    return (
      '.' +
      c +
      '-options { margin: 0; padding: 0; border: 0; display: grid; gap: var(--space-2); }\n' +
      '.' +
      c +
      '-options legend { padding: 0; margin-block-end: var(--space-2); font-weight: 700; }\n' +
      '.' +
      c +
      '-option { display: flex; align-items: center; gap: var(--space-3); min-block-size: 48px; padding-inline: var(--space-3); border: 1px solid var(--color-border); border-radius: var(--radius-md); background: var(--color-surface); }\n' +
      '.' +
      c +
      '-option input { accent-color: var(--color-primary); }\n'
    );
  }
  var BASE =
    ' { box-sizing: border-box; min-block-size: 100%; background: var(--color-background); color: var(--color-on-surface); font-family: var(--font-body); line-height: var(--line-height); }\n';

  return {
    id: 'details',
    forms: [
      {
        id: 'hero',
        name: both('صورة كاملة وورقة فوقها', 'Full picture with a sheet'),
        fit: both('حين تبيع الصورةُ العنصر', 'When the picture sells it'),
        layout: both(
          [
            'على الجوال: صورة بعرض الشاشة كلها في الأعلى (نحو 40% من الارتفاع)، وزر رجوع دائري فوق زاويتها.',
            'تحتها ورقة بلون السطح تصعد فوق طرف الصورة بزوايا علوية مستديرة: الاسم بخط العناوين، ثم السعر، ثم الوصف، ثم الخيارات صفوفًا يُختار منها واحد.',
            'شريط ثابت أسفل الشاشة: المجموع في البداية والزر الأساسي «أضف» يملأ الباقي.',
            'من 768px: عمودان، الصورة في الأول وتبقى ظاهرة عند التمرير، والتفاصيل في الثاني، والشريط السفلي يصير أسفل عمود التفاصيل.'
          ],
          [
            'On a phone: a picture the full width of the screen at the top (about 40% of the height), with a round back key over its corner.',
            "Below it a sheet in the surface color that rises over the picture's edge with rounded top corners: the name in the heading font, then the price, the description, then the options as rows to pick one from.",
            'A bar fixed at the bottom of the screen: the total at the start and the primary «Add» key filling the rest.',
            'From 768px: two columns, the picture in the first, staying in view while scrolling, the details in the second, and the bottom bar at the foot of the details column.'
          ]
        ),
        tree: h(
          'main.pt-hero',
          h(
            'div.pt-hero-media',
            { role: 'img', 'aria-label': NAME },
            h('button.pt-hero-back', { type: 'button', 'aria-label': both('رجوع', 'Back') }, both('›', '‹'))
          ),
          h(
            'section.pt-hero-sheet',
            h('h1.pt-hero-name', NAME),
            h('p.pt-hero-price', PRICE),
            h('p.pt-hero-about', ABOUT),
            options('pt-hero'),
            h(
              'div.pt-hero-bar',
              h('span.pt-hero-total', PRICE),
              h('button.pt-hero-add', { type: 'button' }, both('أضف', 'Add'))
            )
          )
        ),
        css:
          '.pt-hero' +
          BASE +
          '.pt-hero { display: grid; align-content: start; }\n' +
          '.pt-hero-media { position: relative; block-size: 40vh; min-block-size: 220px; background: var(--color-primary-100); }\n' +
          '.pt-hero-back { position: absolute; inset-block-start: var(--space-4); inset-inline-start: var(--space-4); inline-size: 40px; block-size: 40px; border: 0; border-radius: var(--radius-full); background: var(--color-surface); color: var(--color-on-surface); font-size: 1.25rem; box-shadow: var(--shadow-sm); }\n' +
          '.pt-hero-sheet { position: relative; margin-block-start: calc(-1 * var(--space-5)); display: grid; gap: var(--space-3); padding: var(--space-5) var(--space-4) var(--space-4); background: var(--color-surface); border-start-start-radius: var(--radius-lg); border-start-end-radius: var(--radius-lg); }\n' +
          '.pt-hero-name { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-xl); }\n' +
          '.pt-hero-price { margin: 0; font-weight: 700; font-family: var(--font-numerals); color: var(--color-accent-text); }\n' +
          '.pt-hero-about { margin: 0; color: var(--color-muted-text); }\n' +
          optionsCss('pt-hero') +
          '.pt-hero-bar { position: sticky; inset-block-end: 0; display: flex; align-items: center; gap: var(--space-3); padding-block: var(--space-3); background: var(--color-surface); border-block-start: 1px solid var(--color-border); }\n' +
          '.pt-hero-total { font-weight: 700; font-family: var(--font-numerals); }\n' +
          '.pt-hero-add { flex: 1; min-block-size: 48px; border: 0; border-radius: var(--radius-full); background: var(--color-primary); color: var(--color-on-primary); font: inherit; font-weight: 700; }\n' +
          '@media (min-width: 768px) {\n  .pt-hero { grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr); gap: var(--space-6); padding: var(--space-6); }\n  .pt-hero-media { position: sticky; inset-block-start: var(--space-6); block-size: auto; aspect-ratio: 1; border-radius: var(--radius-lg); }\n  .pt-hero-sheet { margin: 0; padding: 0; background: none; }\n}'
      },
      {
        id: 'sheet',
        name: both('ورقة فوق القائمة', 'A sheet over the list'),
        fit: both('لإضافة سريعة دون مغادرة القائمة', 'To add quickly without leaving the list'),
        layout: both(
          [
            'لا تفتح صفحة جديدة: القائمة تبقى خلف ستار داكن شفاف، وتصعد ورقة من أسفل الشاشة تغطي نحو 60% منها.',
            'أعلى الورقة مقبض صغير للسحب، ثم صف فيه صورة صغيرة مربعة في البداية والاسم والسعر بجانبها، ثم الخيارات صفوفًا.',
            'أسفل الورقة الزر الأساسي «أضف» بعرضها كله؛ السحب للأسفل أو الضغط على الستار أو Esc يغلقها والتركيز يعود إلى العنصر في القائمة.',
            'من 768px تصير نافذة في وسط الشاشة بعرض أقصاه 560px بدل الورقة.'
          ],
          [
            'It does not open a new page: the list stays behind a see-through dark veil, and a sheet rises from the bottom of the screen covering about 60% of it.',
            "At the sheet's top a small drag handle, then a row with a small square picture at the start and the name and price beside it, then the options as rows.",
            "At the sheet's foot the primary «Add» key across its full width; dragging down, the veil or Esc closes it, and the focus returns to the item in the list.",
            'From 768px it becomes a dialog in the middle of the screen, at most 560px wide, instead of the sheet.'
          ]
        ),
        tree: h(
          'div.pt-sheet',
          h(
            'ul.pt-sheet-list',
            { 'aria-hidden': 'true' },
            [0, 1, 2, 3, 4].map(function () {
              return h('li.pt-sheet-row', h('span.pt-sheet-thumb'), h('span.pt-sheet-line'));
            })
          ),
          h('div.pt-sheet-veil'),
          h(
            'section.pt-sheet-panel',
            { role: 'dialog', 'aria-modal': 'true', 'aria-label': NAME },
            h('span.pt-sheet-handle'),
            h(
              'div.pt-sheet-top',
              h('div.pt-sheet-media', { role: 'img', 'aria-label': NAME }),
              h('div', h('h1.pt-sheet-name', NAME), h('p.pt-sheet-price', PRICE))
            ),
            options('pt-sheet'),
            h('button.pt-sheet-add', { type: 'button' }, both('أضف — 45 ر.س', 'Add — SAR 45'))
          )
        ),
        css:
          '.pt-sheet' +
          BASE +
          '.pt-sheet { position: relative; overflow: hidden; }\n' +
          '.pt-sheet-list { list-style: none; margin: 0; padding: var(--space-4); display: grid; gap: var(--space-3); }\n' +
          '.pt-sheet-row { display: flex; align-items: center; gap: var(--space-3); }\n' +
          '.pt-sheet-thumb { inline-size: 56px; block-size: 56px; border-radius: var(--radius-md); background: var(--color-primary-100); }\n' +
          '.pt-sheet-line { flex: 1; block-size: 12px; border-radius: var(--radius-sm); background: var(--color-border); }\n' +
          '.pt-sheet-veil { position: absolute; inset: 0; background: color-mix(in srgb, var(--color-neutral-950) 45%, transparent); }\n' +
          '.pt-sheet-panel { position: absolute; inset-inline: 0; inset-block-end: 0; display: grid; gap: var(--space-4); padding: var(--space-3) var(--space-4) var(--space-4); background: var(--color-surface); border-start-start-radius: var(--radius-lg); border-start-end-radius: var(--radius-lg); box-shadow: var(--shadow-lg); }\n' +
          '.pt-sheet-handle { justify-self: center; inline-size: 40px; block-size: 5px; border-radius: var(--radius-full); background: var(--color-border); }\n' +
          '.pt-sheet-top { display: flex; align-items: center; gap: var(--space-3); }\n' +
          '.pt-sheet-media { flex: none; inline-size: 72px; block-size: 72px; border-radius: var(--radius-md); background: var(--color-primary-100); }\n' +
          '.pt-sheet-name { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-lg); }\n' +
          '.pt-sheet-price { margin: 0; font-weight: 700; font-family: var(--font-numerals); }\n' +
          optionsCss('pt-sheet') +
          '.pt-sheet-add { min-block-size: 48px; border: 0; border-radius: var(--radius-full); background: var(--color-primary); color: var(--color-on-primary); font: inherit; font-weight: 700; }\n' +
          '@media (min-width: 768px) {\n  .pt-sheet-list { grid-template-columns: repeat(3, minmax(0, 1fr)); padding: var(--space-6); }\n  .pt-sheet-panel { inset: 0; margin: auto; inline-size: min(560px, 90%); block-size: fit-content; border-radius: var(--radius-lg); }\n  .pt-sheet-handle { display: none; }\n}'
      },
      {
        id: 'tabs',
        name: both('صورة وتبويبات', 'Picture and tabs'),
        fit: both('لعنصر بتفاصيل كثيرة', 'For an item with a lot to say'),
        layout: both(
          [
            'في الأعلى صورة كبيرة بزوايا الهوية داخل هامش الشاشة، وتحتها صف صور مصغّرة يُختار منها.',
            'ثم الاسم والسعر، ثم مفتاح تبويبات من ثلاثة: «الوصف»، «التفاصيل»، «التقييمات»؛ يظهر محتوى تبويب واحد تحته.',
            'أسفل الشاشة صف ثابت فيه زر ثانوي «احفظ» وزر أساسي «أضف» أعرض منه.',
            'من 768px: عمودان، الصور في الأول والاسم والتبويبات والأزرار في الثاني.'
          ],
          [
            "At the top a big picture with the identity's corners inside the screen's margin, with a row of small pictures below it to pick from.",
            "Then the name and the price, then a three-tab switch: «About», «Details», «Reviews»; one tab's content shows under it.",
            'At the bottom of the screen a fixed row with a secondary «Save» key and a wider primary «Add» key.',
            'From 768px: two columns, the pictures in the first, the name, tabs and keys in the second.'
          ]
        ),
        tree: h(
          'main.pt-tabs',
          h(
            'div.pt-tabs-gallery',
            h('div.pt-tabs-media', { role: 'img', 'aria-label': NAME }),
            h(
              'div.pt-tabs-thumbs',
              [0, 1, 2, 3].map(function (i) {
                return h('button.pt-tabs-thumb', {
                  type: 'button',
                  'aria-label': both('صورة ' + (i + 1), 'Picture ' + (i + 1)),
                  'aria-pressed': i ? 'false' : 'true'
                });
              })
            )
          ),
          h(
            'section.pt-tabs-info',
            h('h1.pt-tabs-name', NAME),
            h('p.pt-tabs-price', PRICE),
            h(
              'div.pt-tabs-switch',
              { role: 'tablist' },
              h('button.pt-tabs-tab', { type: 'button', role: 'tab', 'aria-selected': 'true' }, both('الوصف', 'About')),
              h(
                'button.pt-tabs-tab',
                { type: 'button', role: 'tab', 'aria-selected': 'false' },
                both('التفاصيل', 'Details')
              ),
              h(
                'button.pt-tabs-tab',
                { type: 'button', role: 'tab', 'aria-selected': 'false' },
                both('التقييمات', 'Reviews')
              )
            ),
            h('div.pt-tabs-panel', { role: 'tabpanel' }, h('p', ABOUT), h('p', ABOUT)),
            h(
              'div.pt-tabs-bar',
              h('button.pt-tabs-save', { type: 'button' }, both('احفظ', 'Save')),
              h('button.pt-tabs-add', { type: 'button' }, both('أضف', 'Add'))
            )
          )
        ),
        css:
          '.pt-tabs' +
          BASE +
          '.pt-tabs { display: grid; align-content: start; gap: var(--space-4); padding: var(--space-4); }\n' +
          '.pt-tabs-gallery { display: grid; gap: var(--space-2); }\n' +
          '.pt-tabs-media { aspect-ratio: 4 / 3; border-radius: var(--radius-lg); background: var(--color-primary-100); }\n' +
          '.pt-tabs-thumbs { display: flex; gap: var(--space-2); }\n' +
          '.pt-tabs-thumb { inline-size: 56px; block-size: 56px; border: 1px solid var(--color-border); border-radius: var(--radius-md); background: var(--color-primary-50); }\n' +
          '.pt-tabs-thumb[aria-pressed="true"] { border: 2px solid var(--color-primary); }\n' +
          '.pt-tabs-info { display: grid; gap: var(--space-3); }\n' +
          '.pt-tabs-name { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-xl); }\n' +
          '.pt-tabs-price { margin: 0; font-weight: 700; font-family: var(--font-numerals); }\n' +
          '.pt-tabs-switch { display: flex; padding: var(--space-1); border-radius: var(--radius-full); background: var(--color-surface); border: 1px solid var(--color-border); }\n' +
          '.pt-tabs-tab { flex: 1; min-block-size: 40px; border: 0; border-radius: var(--radius-full); background: none; color: inherit; font: inherit; }\n' +
          '.pt-tabs-tab[aria-selected="true"] { background: var(--color-primary); color: var(--color-on-primary); font-weight: 700; }\n' +
          '.pt-tabs-panel p { margin: 0 0 var(--space-2); color: var(--color-muted-text); }\n' +
          '.pt-tabs-bar { position: sticky; inset-block-end: 0; display: grid; grid-template-columns: 1fr 2fr; gap: var(--space-2); padding-block: var(--space-3); background: var(--color-background); }\n' +
          '.pt-tabs-save, .pt-tabs-add { min-block-size: 48px; border-radius: var(--radius-full); font: inherit; font-weight: 700; }\n' +
          '.pt-tabs-save { border: 1px solid var(--color-control-border); background: var(--color-surface); color: var(--color-on-surface); }\n' +
          '.pt-tabs-add { border: 0; background: var(--color-primary); color: var(--color-on-primary); }\n' +
          '@media (min-width: 768px) {\n  .pt-tabs { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: var(--space-6); padding: var(--space-6); }\n}'
      }
    ]
  };
});
