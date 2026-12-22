/*
 * Pattern «Search and results» (catalog plan, phase 3, batch 5, 2026-12-08): where the user asks for something by
 * name and finds it: a news site's search window, a CRM's search over everything, a delivery app's restaurants and
 * dishes, a store's results page, a travel app's flight and hotel search. Three forms: a search window over the page,
 * a results page with filters, a big search form first. Each form is its markup (a tree that js/core/patterns.js draws
 * and writes out), its CSS in the identity's variables and its layout in words. Small screens first; the second layout
 * starts at 768px.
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
  function money(n) {
    return both(n + ' ر.س', 'SAR ' + n);
  }
  function srCss(c) {
    return (
      '.' +
      c +
      '-sr { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }\n'
    );
  }
  var FONT =
    ' color: var(--color-on-surface); font-family: var(--font-body); line-height: var(--line-height); box-sizing: border-box; }\n';

  /* ---------- the window: what the field holds, the groups of results with the word marked ---------- */
  var Q = both('ميزانية', 'budget');
  // A title with the typed word marked: [before, after], the word between them.
  function marked(before, after) {
    return [before, h('mark', Q), after];
  }
  var GROUPS = [
    {
      id: 'articles',
      label: both('المقالات', 'Articles'),
      items: [
        {
          kind: 'article',
          tint: 'primary',
          name: marked(
            both('', 'The 2027 '),
            both(
              ' 2027: إنفاق 1.3 تريليون ريال والأولوية للصحة والتعليم',
              ': SAR 1.3 trillion, with health and education first'
            )
          ),
          meta: both('اقتصاد · قبل ساعتين', 'Economy · 2 hours ago')
        },
        {
          kind: 'article',
          tint: 'secondary',
          name: marked(both('كيف تضع ', 'How to set a family '), both(' لأسرتك في 5 خطوات', ' in 5 steps')),
          meta: both('مال وأعمال · أمس', 'Money · Yesterday')
        },
        {
          kind: 'article',
          tint: 'neutral',
          name: marked(
            both('', 'Club '),
            both(' الأندية: من ينفق أكثر هذا الموسم؟', 's: who spends the most this season?')
          ),
          meta: both('رياضة · 3 ديسمبر', 'Sport · 3 Dec')
        }
      ]
    },
    {
      id: 'writers',
      label: both('الكتّاب', 'Writers'),
      items: [
        {
          kind: 'writer',
          initials: both('س ق', 'SQ'),
          name: both('سارة القحطاني', 'Sara Alqahtani'),
          meta: marked(both('محررة الاقتصاد وال', 'Economy and '), both(' · 214 مقالة', ' editor · 214 articles'))
        },
        {
          kind: 'writer',
          initials: both('خ ع', 'KO'),
          name: both('خالد العتيبي', 'Khalid Alotaibi'),
          meta: marked(both('يكتب عن ', 'Writes on the family '), both(' الأسرة · 86 مقالة', ' · 86 articles'))
        }
      ]
    },
    {
      id: 'topics',
      label: both('المواضيع', 'Topics'),
      items: [
        {
          kind: 'topic',
          name: marked(both('', 'The 2027 '), both(' 2027', '')),
          meta: both('48 مقالة', '48 articles')
        },
        {
          kind: 'topic',
          name: marked(both('', 'Family '), both(' الأسرة', '')),
          meta: both('12 مقالة', '12 articles')
        }
      ]
    }
  ];
  var RECENT = [
    both('أسعار الذهب اليوم', 'Gold prices today'),
    both('موسم الرياض', 'Riyadh Season'),
    both('نتائج الدوري', 'League results')
  ];
  var TRENDING = [
    both('# الأمطار في الرياض', '# Rain in Riyadh'),
    both('# معرض الكتاب', '# Book fair'),
    both('# أسعار الوقود', '# Fuel prices'),
    both('# كأس العالم 2034', '# World Cup 2034'),
    both('# الإجازة المطولة', '# Long weekend')
  ];
  function option(it, i, g) {
    var c = 'pt-sroverlay';
    var lead =
      it.kind === 'article'
        ? h('span.' + c + '-thumb.' + c + '-tint-' + it.tint, { 'aria-hidden': 'true' })
        : it.kind === 'writer'
          ? h('span.' + c + '-avatar', { 'aria-hidden': 'true' }, it.initials)
          : h('span.' + c + '-hash', { 'aria-hidden': 'true' }, '#');
    var active = g === 0 && i === 0;
    return h(
      'div.' + c + '-item' + (active ? '.' + c + '-active' : ''),
      { role: 'option', id: c + '-' + GROUPS[g].id + '-' + i, 'aria-selected': active ? 'true' : 'false' },
      lead,
      h('span.' + c + '-text', h('span.' + c + '-name', it.name), h('span.' + c + '-meta', it.meta)),
      active ? h('kbd.' + c + '-enter', { 'aria-hidden': 'true' }, 'Enter ↵') : null
    );
  }

  /* ---------- the results page: a store's search for wireless headphones ---------- */
  var PRODUCTS = [
    {
      brand: both('سوني', 'Sony'),
      name: both('سماعات رأس لاسلكية بعزل الضوضاء', 'Wireless noise-cancelling headphones'),
      price: '1,099',
      was: '1,399',
      rate: '4.7',
      votes: '2,318',
      tint: 'primary',
      badge: both('خصم 21%', '21% off')
    },
    {
      brand: both('جابرا', 'Jabra'),
      name: both('سماعات أذن لاسلكية رياضية', 'Wireless sport earbuds'),
      price: '349',
      was: '449',
      rate: '4.4',
      votes: '860',
      tint: 'secondary',
      badge: both('خصم 22%', '22% off')
    },
    {
      brand: both('أنكر', 'Anker'),
      name: both('سماعات أذن لاسلكية بشحن سريع', 'Fast-charging wireless earbuds'),
      price: '189',
      rate: '4.5',
      votes: '3,041',
      tint: 'neutral'
    },
    {
      brand: both('شاومي', 'Xiaomi'),
      name: both('سماعات أذن لاسلكية بعلبة شحن', 'Wireless earbuds with a charging case'),
      price: '129',
      rate: '4.2',
      votes: '1,520',
      tint: 'secondary',
      low: both('بقيت 3 قطع', 'Only 3 left')
    },
    {
      brand: both('سوني', 'Sony'),
      name: both('سماعات رأس لاسلكية خفيفة', 'Light wireless headphones'),
      price: '299',
      rate: '4.3',
      votes: '640',
      tint: 'neutral'
    },
    {
      brand: both('أنكر', 'Anker'),
      name: both('سماعات رأس لاسلكية للأطفال', 'Wireless headphones for children'),
      price: '149',
      rate: '4.6',
      votes: '412',
      tint: 'primary'
    }
  ];
  function product(p) {
    var c = 'pt-srresults';
    return h(
      'li.' + c + '-card',
      h(
        'div.' + c + '-media.' + c + '-tint-' + p.tint,
        { role: 'img', 'aria-label': both('صورة ' + p.name.ar, 'Picture of ' + p.name.en) },
        p.badge ? h('span.' + c + '-badge', p.badge) : null
      ),
      h('p.' + c + '-brand', p.brand),
      h('h2.' + c + '-name', h('a', { href: '#' }, p.name)),
      h(
        'p.' + c + '-rate',
        h('span', { 'aria-hidden': 'true' }, '★ '),
        h('span.' + c + '-sr', both('التقييم ', 'Rated ')),
        p.rate,
        h('span.' + c + '-votes', both(' (' + p.votes + ')', ' (' + p.votes + ')')),
        h('span.' + c + '-sr', both(' تقييمًا', ' ratings'))
      ),
      h(
        'p.' + c + '-price',
        h('strong', money(p.price)),
        p.was ? h('s', h('span.' + c + '-sr', both('بدل ', 'was ')), money(p.was)) : null
      ),
      h('p.' + c + '-ship' + (p.low ? '.' + c + '-low' : ''), p.low || both('يصل غدًا', 'Arrives tomorrow')),
      h('button.' + c + '-add', { type: 'button' }, both('أضف إلى السلة', 'Add to cart'))
    );
  }
  function check(c, id, text, n, on) {
    return h(
      'label.' + c + '-check',
      { for: id },
      h('input', on ? { id: id, type: 'checkbox', checked: '' } : { id: id, type: 'checkbox' }),
      h('span', text),
      n ? h('span.' + c + '-n', n) : null
    );
  }

  /* ---------- the search form: flights first, then places and deals ---------- */
  var PLACES = [
    { city: both('جدة', 'Jeddah'), what: both('رحلات من', 'Flights from'), price: '349', tint: 'primary' },
    { city: both('أبها', 'Abha'), what: both('رحلات من', 'Flights from'), price: '299', tint: 'secondary' },
    { city: both('العُلا', 'AlUla'), what: both('رحلات من', 'Flights from'), price: '459', tint: 'neutral' },
    { city: both('القاهرة', 'Cairo'), what: both('رحلات من', 'Flights from'), price: '799', tint: 'primary' }
  ];
  var DEALS = [
    {
      kind: both('طيران', 'Flight'),
      title: both('الرياض ← الدمام', 'Riyadh → Dammam'),
      when: both('الجمعة 18 ديسمبر · مباشرة · 1:05 س', 'Fri 18 Dec · Direct · 1h 05m'),
      price: '199',
      was: '289',
      off: both('−31%', '−31%')
    },
    {
      kind: both('فندق', 'Hotel'),
      title: both('فندق على الكورنيش، جدة', 'A Corniche hotel, Jeddah'),
      when: both('ليلتان · بالغان · فطور', '2 nights · 2 adults · Breakfast'),
      price: '640',
      was: '820',
      off: both('−22%', '−22%')
    },
    {
      kind: both('طيران', 'Flight'),
      title: both('الرياض ← أبها', 'Riyadh → Abha'),
      when: both('السبت 19 ديسمبر · مباشرة · 1:35 س', 'Sat 19 Dec · Direct · 1h 35m'),
      price: '249',
      was: '340',
      off: both('−27%', '−27%')
    }
  ];
  function pick(c, label, value, sub) {
    return h(
      'button.' + c + '-pick',
      { type: 'button', 'aria-haspopup': 'dialog' },
      h('span.' + c + '-label', label),
      h('span.' + c + '-value', value),
      sub ? h('span.' + c + '-sub', sub) : null
    );
  }

  return {
    id: 'search',
    forms: [
      {
        id: 'overlay',
        name: both('نافذة فوق الصفحة', 'A window over the page'),
        fit: both(
          'لبحث سريع يُفتح من أي صفحة: موقع أخبار، تطبيق عمل يبحث في كل شيء، تطبيق توصيل',
          'For a quick search opened from any page: a news site, a work app that searches everything, a delivery app'
        ),
        layout: both(
          [
            'يُفتح البحث من حقل الشريط العلوي (أو Ctrl K أو /) نافذةً فوق الصفحة، والصفحة خلفها تحت ستار داكن شفاف؛ Esc أو الضغط على الستار يغلقها ويعيد التركيز إلى الحقل. على الجوال تملأ النافذة الشاشة.',
            'أعلى النافذة الحقل: أيقونة بحث، النص المكتوب، وزر دائري «مسح»؛ في نهايته على الجوال «إلغاء»، ومن 768px تلميح «Esc» مكانه.',
            'تحت الحقل النتائج أثناء الكتابة في مجموعات بعنوان صغير لكل منها (المقالات، الكتّاب، المواضيع؛ أو الصفقات، الأشخاص، الشركات؛ أو المطاعم ثم الأطباق): صورة صغيرة أو صورة بالأحرف الأولى أو علامة #، ثم الاسم والكلمة المكتوبة مميّزة بخلفية ملوّنة، وسطر وصف رمادي.',
            'النتيجة النشطة بخلفية خفيفة من لون الأساسي وفي نهايتها «Enter ↵»؛ الأسهم تنقل بين النتائج كلها وEnter يفتح النشطة (الأولى في البداية). البحث يتجاهل التشكيل والتطويل وأشكال الألف والتاء المربوطة.',
            'أسفل النتائج شريط: تلميحات المفاتيح «↑ ↓ للتنقل»، «Enter للفتح»، «Esc للإغلاق» (من 768px)، ورابط «عرض كل النتائج» بعددها في النهاية يفتح صفحة النتائج.',
            'حين يكون الحقل فارغًا يحلّ محل النتائج (مرسومًا هنا قسمًا مستقلًا تحتها): «عمليات البحث الأخيرة» صفوفًا لكل منها زر × يحذفها و«مسح الكل»، ثم «الأكثر بحثًا الآن» شارات مستديرة تلتف.',
            'من 768px: النافذة في الوسط قرب أعلى الشاشة بعرض أقصاه 680px وزوايا مستديرة وظل، والصفحة ظاهرة خلفها تحت الستار.'
          ],
          [
            'Search opens from the top bar field (or Ctrl K or /) as a window over the page, the page behind it under a see-through dark veil; Esc or a press on the veil closes it and puts the focus back in the field. On a phone the window fills the screen.',
            'At the top of the window the field: a search icon, the typed text and a round «Clear» key; at its end a «Cancel» key on a phone, and from 768px an «Esc» hint in its place.',
            'Under the field the results while typing, in groups each with a small heading (articles, writers, topics; or deals, people, companies; or restaurants, then dishes): a small picture, an initials avatar or a # mark, then the name with the typed word marked on a coloured background, and a grey line about it.',
            'The active result sits on a light tint of the primary colour with «Enter ↵» at its end; the arrow keys move through all the results and Enter opens the active one (the first at the start). The search ignores short vowels, the elongation stroke, the forms of alef and the taa marbuta.',
            'Under the results a bar: the key hints «↑ ↓ to move», «Enter to open», «Esc to close» (from 768px), and a «See all results» link with their number at the end, which opens the results page.',
            'While the field is empty these take the results’ place (drawn here as a section of its own below them): «Recent searches» as rows, each with an × key that removes it, and «Clear all», then «Trending now» as round chips that wrap.',
            'From 768px: the window sits in the middle near the top of the screen, at most 680px wide, with rounded corners and a shadow, and the page shows behind it under the veil.'
          ]
        ),
        tree: h(
          'div.pt-sroverlay',
          h(
            'div.pt-sroverlay-page',
            { 'aria-hidden': 'true', inert: '' },
            h(
              'div.pt-sroverlay-pagebar',
              h('span.pt-sroverlay-brand', both('مدار', 'Madar')),
              h(
                'span.pt-sroverlay-nav',
                h('span', both('الرئيسية', 'Home')),
                h('span', both('اقتصاد', 'Economy')),
                h('span', both('رياضة', 'Sport')),
                h('span', both('ثقافة', 'Culture'))
              ),
              h('span.pt-sroverlay-fake', both('ابحث…  Ctrl K', 'Search…  Ctrl K'))
            ),
            h(
              'div.pt-sroverlay-lead',
              h('span.pt-sroverlay-cover'),
              h(
                'span.pt-sroverlay-lines',
                h('span.pt-sroverlay-kicker', both('اقتصاد', 'Economy')),
                h(
                  'span.pt-sroverlay-head',
                  both('الميزانية الجديدة: ماذا تعني لك؟', 'The new budget: what it means for you')
                ),
                h('span.pt-sroverlay-line'),
                h('span.pt-sroverlay-line.pt-sroverlay-short')
              )
            ),
            h(
              'div.pt-sroverlay-row',
              h('span.pt-sroverlay-tile'),
              h('span.pt-sroverlay-tile'),
              h('span.pt-sroverlay-tile')
            )
          ),
          h('div.pt-sroverlay-veil', { 'aria-hidden': 'true' }),
          h(
            'section.pt-sroverlay-dialog',
            { role: 'dialog', 'aria-modal': 'true', 'aria-label': both('البحث', 'Search') },
            h(
              'form.pt-sroverlay-bar',
              { role: 'search' },
              h(
                'div.pt-sroverlay-field',
                h('span.pt-sroverlay-icon', { 'aria-hidden': 'true' }, '⌕'),
                h('label.pt-sroverlay-sr', { for: 'pt-sroverlay-q' }, both('ابحث في الموقع', 'Search the site')),
                h('input', {
                  id: 'pt-sroverlay-q',
                  type: 'search',
                  value: Q,
                  role: 'combobox',
                  'aria-expanded': 'true',
                  'aria-controls': 'pt-sroverlay-list',
                  'aria-activedescendant': 'pt-sroverlay-articles-0',
                  autocomplete: 'off'
                }),
                h('button.pt-sroverlay-clear', { type: 'button', 'aria-label': both('مسح', 'Clear') }, '×')
              ),
              h('kbd.pt-sroverlay-esc', 'Esc'),
              h('button.pt-sroverlay-cancel', { type: 'button' }, both('إلغاء', 'Cancel'))
            ),
            h(
              'div.pt-sroverlay-list',
              {
                id: 'pt-sroverlay-list',
                role: 'listbox',
                'aria-label': both('نتائج «ميزانية»', 'Results for «budget»')
              },
              GROUPS.map(function (g, gi) {
                return h(
                  'div.pt-sroverlay-group',
                  { role: 'group', 'aria-labelledby': 'pt-sroverlay-g-' + g.id },
                  h('p.pt-sroverlay-label', { id: 'pt-sroverlay-g-' + g.id }, g.label),
                  g.items.map(function (it, i) {
                    return option(it, i, gi);
                  })
                );
              })
            ),
            h(
              'div.pt-sroverlay-foot',
              h(
                'p.pt-sroverlay-keys',
                h('span', h('kbd', '↑'), h('kbd', '↓'), both(' للتنقل', ' to move')),
                h('span', h('kbd', 'Enter'), both(' للفتح', ' to open')),
                h('span', h('kbd', 'Esc'), both(' للإغلاق', ' to close'))
              ),
              h('a.pt-sroverlay-all', { href: '#' }, both('عرض كل النتائج (128)', 'See all results (128)'))
            ),
            h(
              'section.pt-sroverlay-before',
              { 'aria-labelledby': 'pt-sroverlay-recent' },
              h('p.pt-sroverlay-state', both('حين يكون الحقل فارغًا', 'While the field is empty')),
              h(
                'div.pt-sroverlay-subhead',
                h('h2', { id: 'pt-sroverlay-recent' }, both('عمليات البحث الأخيرة', 'Recent searches')),
                h('button.pt-sroverlay-wipe', { type: 'button' }, both('مسح الكل', 'Clear all'))
              ),
              h(
                'ul.pt-sroverlay-recent',
                RECENT.map(function (r) {
                  return h(
                    'li',
                    h('span.pt-sroverlay-clock', { 'aria-hidden': 'true' }, '↺'),
                    h('a', { href: '#' }, r),
                    h(
                      'button.pt-sroverlay-drop',
                      { type: 'button', 'aria-label': both('احذف «' + r.ar + '»', 'Remove «' + r.en + '»') },
                      '×'
                    )
                  );
                })
              ),
              h('h2.pt-sroverlay-trendhead', both('الأكثر بحثًا الآن', 'Trending now')),
              h(
                'ul.pt-sroverlay-trend',
                TRENDING.map(function (t) {
                  return h('li', h('a.pt-sroverlay-chip', { href: '#' }, t));
                })
              )
            )
          )
        ),
        css:
          '.pt-sroverlay { position: relative; display: grid; grid-template-columns: minmax(0, 1fr); min-block-size: 100%; overflow: hidden; background: var(--color-surface);' +
          FONT +
          srCss('pt-sroverlay') +
          '.pt-sroverlay-page, .pt-sroverlay-veil { display: none; }\n' +
          '.pt-sroverlay-dialog { grid-area: 1 / 1; display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; background: var(--color-surface); }\n' +
          '.pt-sroverlay-bar { position: sticky; inset-block-start: 0; z-index: 2; display: flex; align-items: center; gap: var(--space-2); padding: var(--space-3) var(--space-4); background: var(--color-surface); border-block-end: 1px solid var(--color-border); }\n' +
          '.pt-sroverlay-field { flex: 1; min-inline-size: 0; display: flex; align-items: center; gap: var(--space-2); min-block-size: 44px; padding-inline: var(--space-3) var(--space-1); border: 2px solid var(--color-primary); border-radius: var(--input-radius); background: var(--color-background); }\n' +
          '.pt-sroverlay-icon { flex: none; font-size: var(--font-size-lg); color: var(--color-muted-text); }\n' +
          '.pt-sroverlay-field input { flex: 1; min-inline-size: 0; border: 0; padding: 0; background: none; color: inherit; font: inherit; font-weight: 600; outline: none; }\n' +
          '.pt-sroverlay-field input::-webkit-search-cancel-button { display: none; }\n' +
          '.pt-sroverlay-clear { flex: none; inline-size: 32px; block-size: 32px; border: 0; border-radius: var(--radius-full); background: var(--color-border); color: var(--color-on-surface); font: inherit; font-size: var(--font-size-lg); line-height: 1; }\n' +
          '.pt-sroverlay-cancel { flex: none; min-block-size: 44px; padding-inline: var(--space-2); border: 0; background: none; color: var(--color-accent-text); font: inherit; font-weight: 600; }\n' +
          '.pt-sroverlay-list { display: grid; gap: var(--space-2); padding: var(--space-3) var(--space-2); }\n' +
          '.pt-sroverlay-group { display: grid; gap: 2px; }\n' +
          '.pt-sroverlay-group + .pt-sroverlay-group { padding-block-start: var(--space-2); border-block-start: 1px solid var(--color-border); }\n' +
          '.pt-sroverlay-label { margin: 0; padding: var(--space-1) var(--space-2); font-size: var(--font-size-sm); font-weight: 700; color: var(--color-muted-text); }\n' +
          '.pt-sroverlay-item { display: flex; align-items: center; gap: var(--space-3); min-block-size: 52px; padding: var(--space-2); border-inline-start: 3px solid transparent; border-radius: var(--radius-md); cursor: pointer; }\n' +
          '.pt-sroverlay-active { background: color-mix(in srgb, var(--color-primary) 12%, var(--color-surface)); border-inline-start-color: var(--color-primary); }\n' +
          '.pt-sroverlay-thumb, .pt-sroverlay-avatar, .pt-sroverlay-hash { flex: none; inline-size: 40px; block-size: 40px; display: grid; place-items: center; }\n' +
          '.pt-sroverlay-thumb { border-radius: var(--radius-md); }\n' +
          '.pt-sroverlay-tint-primary { background: var(--color-primary-100); }\n' +
          '.pt-sroverlay-tint-secondary { background: var(--color-secondary-100); }\n' +
          '.pt-sroverlay-tint-neutral { background: var(--color-neutral-200); }\n' +
          '.pt-sroverlay-avatar { border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-secondary) 20%, var(--color-surface)); font-size: var(--font-size-sm); font-weight: 700; }\n' +
          '.pt-sroverlay-hash { border-radius: var(--radius-md); border: 1px solid var(--color-border); color: var(--color-accent-text); font-weight: 700; font-size: var(--font-size-lg); }\n' +
          '.pt-sroverlay-text { flex: 1; min-inline-size: 0; display: grid; }\n' +
          '.pt-sroverlay-name { font-weight: 600; }\n' +
          '.pt-sroverlay-meta { font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-sroverlay mark { padding-inline: 2px; border-radius: var(--radius-sm); background: color-mix(in srgb, var(--color-warning) 35%, var(--color-surface)); color: inherit; }\n' +
          '.pt-sroverlay-keys kbd, .pt-sroverlay-esc, .pt-sroverlay-enter { display: inline-block; min-inline-size: 1.6em; padding: 0 var(--space-1); border: 1px solid var(--color-border); border-block-end-width: 2px; border-radius: var(--radius-sm); background: var(--color-background); font-family: var(--font-body); font-size: var(--font-size-sm); text-align: center; }\n' +
          '.pt-sroverlay-esc, .pt-sroverlay-enter { display: none; }\n' +
          '.pt-sroverlay-foot { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-2) var(--space-4); padding: var(--space-3) var(--space-4); border-block: 1px solid var(--color-border); background: color-mix(in srgb, var(--color-on-surface) 3%, var(--color-surface)); }\n' +
          '.pt-sroverlay-keys { display: none; }\n' +
          '.pt-sroverlay-all { display: inline-flex; align-items: center; min-block-size: 44px; color: var(--color-accent-text); font-weight: 700; }\n' +
          '.pt-sroverlay-before { display: grid; gap: var(--space-2); padding: var(--space-4); }\n' +
          '.pt-sroverlay-state { justify-self: start; margin: 0 0 var(--space-1); padding: 2px var(--space-2); border: 1px dashed var(--color-control-border); border-radius: var(--radius-full); font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-sroverlay-subhead { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); }\n' +
          '.pt-sroverlay-before h2 { margin: 0; font-size: var(--font-size-base); font-family: var(--font-heading); }\n' +
          '.pt-sroverlay-wipe { min-block-size: 36px; border: 0; background: none; color: var(--color-accent-text); font: inherit; font-size: var(--font-size-sm); font-weight: 600; }\n' +
          '.pt-sroverlay-recent, .pt-sroverlay-trend { list-style: none; margin: 0; padding: 0; }\n' +
          '.pt-sroverlay-recent li { display: flex; align-items: center; gap: var(--space-3); min-block-size: 44px; }\n' +
          '.pt-sroverlay-recent li + li { border-block-start: 1px solid var(--color-border); }\n' +
          '.pt-sroverlay-clock { flex: none; color: var(--color-muted-text); }\n' +
          '.pt-sroverlay-recent a { flex: 1; min-inline-size: 0; color: inherit; text-decoration: none; }\n' +
          '.pt-sroverlay-drop { flex: none; inline-size: 36px; block-size: 36px; border: 0; border-radius: var(--radius-full); background: none; color: var(--color-muted-text); font: inherit; font-size: var(--font-size-lg); }\n' +
          '.pt-sroverlay-trendhead { padding-block-start: var(--space-2); }\n' +
          '.pt-sroverlay-trend { display: flex; flex-wrap: wrap; gap: var(--space-2); }\n' +
          '.pt-sroverlay-chip { display: inline-flex; align-items: center; min-block-size: 36px; padding-inline: var(--space-3); border: 1px solid var(--color-border); border-radius: var(--radius-full); background: var(--color-background); color: inherit; font-size: var(--font-size-sm); text-decoration: none; }\n' +
          '@media (min-width: 768px) {\n' +
          '  .pt-sroverlay { background: var(--color-background); }\n' +
          '  .pt-sroverlay-page { grid-area: 1 / 1; display: grid; align-content: start; gap: var(--space-6); padding-block-end: var(--space-8); }\n' +
          '  .pt-sroverlay-pagebar { display: flex; align-items: center; gap: var(--space-6); padding: var(--space-4) var(--space-6); background: var(--color-surface); border-block-end: 1px solid var(--color-border); }\n' +
          '  .pt-sroverlay-brand { font-family: var(--font-heading); font-size: var(--font-size-xl); font-weight: 700; }\n' +
          '  .pt-sroverlay-nav { display: flex; gap: var(--space-4); color: var(--color-muted-text); }\n' +
          '  .pt-sroverlay-fake { margin-inline-start: auto; min-inline-size: 220px; padding: var(--space-2) var(--space-3); border: 1px solid var(--color-border); border-radius: var(--radius-full); color: var(--color-muted-text); font-size: var(--font-size-sm); }\n' +
          '  .pt-sroverlay-lead { display: grid; grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr); gap: var(--space-6); padding-inline: var(--space-6); }\n' +
          '  .pt-sroverlay-cover { block-size: 320px; border-radius: var(--radius-lg); background: var(--color-primary-100); }\n' +
          '  .pt-sroverlay-lines { display: grid; align-content: center; gap: var(--space-3); }\n' +
          '  .pt-sroverlay-kicker { color: var(--color-accent-text); font-weight: 700; }\n' +
          '  .pt-sroverlay-head { font-family: var(--font-heading); font-size: var(--font-size-3xl); font-weight: 700; line-height: 1.3; }\n' +
          '  .pt-sroverlay-line { block-size: 12px; border-radius: var(--radius-sm); background: var(--color-border); }\n' +
          '  .pt-sroverlay-short { inline-size: 60%; }\n' +
          '  .pt-sroverlay-row { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--space-5); padding-inline: var(--space-6); }\n' +
          '  .pt-sroverlay-tile { block-size: 180px; border-radius: var(--radius-lg); background: var(--color-surface); border: 1px solid var(--color-border); }\n' +
          '  .pt-sroverlay-veil { display: block; position: absolute; inset: 0; z-index: 1; background: color-mix(in srgb, var(--color-neutral-950) 50%, transparent); }\n' +
          '  .pt-sroverlay-dialog { position: relative; z-index: 2; justify-self: center; align-self: start; inline-size: min(680px, calc(100% - 2 * var(--space-6))); margin-block: var(--space-8); overflow: hidden; border-radius: var(--radius-lg); box-shadow: var(--shadow-lg); }\n' +
          '  .pt-sroverlay-bar { position: static; padding: var(--space-3); }\n' +
          '  .pt-sroverlay-esc { display: inline-block; flex: none; }\n' +
          '  .pt-sroverlay-cancel { display: none; }\n' +
          '  .pt-sroverlay-enter { display: inline-block; flex: none; }\n' +
          '  .pt-sroverlay-keys { display: flex; flex-wrap: wrap; gap: var(--space-4); margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '  .pt-sroverlay-keys kbd + kbd { margin-inline-start: 2px; }\n' +
          '  .pt-sroverlay-before { padding-inline: var(--space-5); }\n' +
          '}'
      },
      {
        id: 'results',
        name: both('صفحة نتائج بتصفية', 'A results page with filters'),
        fit: both(
          'لمتجر أو دليل تُضيَّق فيه النتائج الكثيرة بالقسم والسعر والتقييم',
          'For a store or a directory where many results are narrowed by department, price and rating'
        ),
        layout: both(
          [
            'في الأعلى حقل البحث وفيه الكلمة المبحوث عنها وزر «مسح»، وزر «ابحث» بلون الأساسي؛ أثناء الكتابة تنفتح تحته قائمة اقتراحات (الأقسام ثم المنتجات) تُتنقّل بالأسهم وEnter.',
            'ثم العنوان «248 نتيجة لـ «سماعات لاسلكية»» بخط كبير، وتحته سطر «هل تقصد: …» برابط للتصحيح المقترح.',
            'ثم شريط: على الجوال زر «التصفية» وعليه عدد المرشحات المطبّقة يفتح ورقة المرشحات؛ والمرشحات المطبّقة شارات لكل منها × و«مسح الكل»، وقائمة «ترتيب حسب» في النهاية.',
            'النتائج بطاقات في شبكة من عمودين على الجوال: صورة بزوايا مستديرة وعليها شارة الخصم، العلامة، الاسم رابطًا، التقييم بنجمة ورقم وعدد المقيّمين، السعر بخط عريض والسعر القديم مشطوبًا، سطر التوصيل (أو «بقيت 3 قطع» بلون التحذير)، وزر «أضف إلى السلة».',
            'تحت النتائج «عرض 6 من 248» وشريط تقدّم رفيع وزر «عرض المزيد» في الوسط.',
            'إن لم توجد نتائج: مكان البطاقات جملة «لا نتائج لـ …» واقتراحان (تحقّق من الإملاء، جرّب كلمة أعمّ) وزر «امسح المرشحات» وصف من الأقسام الرائجة.',
            'من 768px: عمود المرشحات ظاهر في جهة البداية بعرض نحو 260px (القسم بمربعات اختيار وأعدادها، السعر من وإلى، العلامة، التقييم، التوصيل غدًا) وفي أعلاه «مسح الكل»، ويختفي زر «التصفية»؛ والبطاقات في ثلاثة أعمدة.'
          ],
          [
            'At the top the search field holding the searched words and a «Clear» key, and a «Search» key in the primary colour; while typing a suggestion list opens under it (departments, then products), moved through with the arrow keys and Enter.',
            'Then the heading «248 results for «wireless headphones»» in a large font, and under it a «Did you mean: …» line with a link to the suggested spelling.',
            'Then a bar: on a phone a «Filters» key carrying the number of applied filters, which opens the filters sheet; the applied filters as chips, each with an ×, and «Clear all»; and a «Sort by» list at the end.',
            'The results are cards in a two-column grid on a phone: a picture with rounded corners and a discount badge on it, the brand, the name as a link, the rating as a star, a number and how many rated, the price in bold with the old price struck through, a delivery line (or «Only 3 left» in the warning colour), and an «Add to cart» key.',
            'Under the results «Showing 6 of 248», a thin progress bar and a centred «Show more» key.',
            'With no results: in the cards’ place the line «No results for …», two hints (check the spelling, try a broader word), a «Clear the filters» key and a row of popular departments.',
            'From 768px: the filters column shows at the inline start, about 260px wide (department as checkboxes with their counts, price from and to, brand, rating, delivery tomorrow), with «Clear all» at its top, and the «Filters» key goes; the cards sit in three columns.'
          ]
        ),
        tree: h(
          'main.pt-srresults',
          h(
            'form.pt-srresults-search',
            { role: 'search' },
            h(
              'div.pt-srresults-field',
              h('span.pt-srresults-icon', { 'aria-hidden': 'true' }, '⌕'),
              h('label.pt-srresults-sr', { for: 'pt-srresults-q' }, both('ابحث في المتجر', 'Search the store')),
              h('input', {
                id: 'pt-srresults-q',
                type: 'search',
                value: both('سماعات لاسلكية', 'wireless headphones')
              }),
              h('button.pt-srresults-clear', { type: 'button', 'aria-label': both('مسح', 'Clear') }, '×')
            ),
            h('button.pt-srresults-go', { type: 'submit' }, both('ابحث', 'Search'))
          ),
          h(
            'header.pt-srresults-sum',
            h(
              'h1',
              h('span.pt-srresults-num', '248'),
              both(' نتيجة لـ «سماعات لاسلكية»', ' results for «wireless headphones»')
            ),
            h(
              'p.pt-srresults-did',
              both('هل تقصد: ', 'Did you mean: '),
              h('a', { href: '#' }, both('سماعات بلوتوث لاسلكية', 'wireless bluetooth headphones')),
              both('؟', '?')
            )
          ),
          h(
            'div.pt-srresults-tools',
            h(
              'button.pt-srresults-open',
              { type: 'button', 'aria-haspopup': 'dialog' },
              both('التصفية', 'Filters'),
              h('span.pt-srresults-count', { 'aria-label': both('3 مطبّقة', '3 applied') }, '3')
            ),
            h(
              'ul.pt-srresults-chips',
              { 'aria-label': both('المرشحات المطبّقة', 'Applied filters') },
              [
                both('حتى 1,200 ر.س', 'Up to SAR 1,200'),
                both('4 نجوم فأكثر', '4 stars and up'),
                both('يصل غدًا', 'Arrives tomorrow')
              ].map(function (t) {
                return h(
                  'li',
                  h(
                    'button.pt-srresults-chip',
                    { type: 'button', 'aria-label': both('أزل «' + t.ar + '»', 'Remove «' + t.en + '»') },
                    t,
                    h('span', { 'aria-hidden': 'true' }, ' ×')
                  )
                );
              }),
              h('li', h('button.pt-srresults-wipe', { type: 'button' }, both('مسح الكل', 'Clear all')))
            ),
            h(
              'label.pt-srresults-sort',
              h('span', both('ترتيب حسب', 'Sort by')),
              h(
                'select',
                h('option', both('الأكثر صلة', 'Most relevant')),
                h('option', both('الأقل سعرًا', 'Lowest price')),
                h('option', both('الأعلى سعرًا', 'Highest price')),
                h('option', both('الأعلى تقييمًا', 'Top rated')),
                h('option', both('الأحدث', 'Newest'))
              )
            )
          ),
          h(
            'div.pt-srresults-body',
            h(
              'aside.pt-srresults-filters',
              { 'aria-labelledby': 'pt-srresults-fhead' },
              h(
                'div.pt-srresults-fhead',
                h('h2', { id: 'pt-srresults-fhead' }, both('التصفية', 'Filters')),
                h('button.pt-srresults-wipe', { type: 'button' }, both('مسح الكل', 'Clear all'))
              ),
              h(
                'fieldset.pt-srresults-set',
                h('legend', both('القسم', 'Department')),
                check('pt-srresults', 'pt-srresults-d1', both('سماعات رأس', 'Headphones'), '142'),
                check('pt-srresults', 'pt-srresults-d2', both('سماعات أذن', 'Earbuds'), '86'),
                check('pt-srresults', 'pt-srresults-d3', both('سماعات رياضية', 'Sport'), '20')
              ),
              h(
                'fieldset.pt-srresults-set',
                h('legend', both('السعر (ر.س)', 'Price (SAR)')),
                h(
                  'div.pt-srresults-range',
                  h(
                    'label',
                    h('span', both('من', 'From')),
                    h('input', { type: 'number', inputmode: 'numeric', placeholder: '0' })
                  ),
                  h(
                    'label',
                    h('span', both('إلى', 'To')),
                    h('input', { type: 'number', inputmode: 'numeric', value: '1200' })
                  )
                )
              ),
              h(
                'fieldset.pt-srresults-set',
                h('legend', both('العلامة', 'Brand')),
                check('pt-srresults', 'pt-srresults-b1', both('أنكر', 'Anker'), '41'),
                check('pt-srresults', 'pt-srresults-b2', both('سوني', 'Sony'), '38'),
                check('pt-srresults', 'pt-srresults-b3', both('جابرا', 'Jabra'), '24')
              ),
              h(
                'fieldset.pt-srresults-set',
                h('legend', both('التقييم والتوصيل', 'Rating and delivery')),
                check('pt-srresults', 'pt-srresults-r4', both('4 نجوم فأكثر', '4 stars and up'), null, true),
                check('pt-srresults', 'pt-srresults-t1', both('يصل غدًا', 'Arrives tomorrow'), null, true)
              )
            ),
            h(
              'section.pt-srresults-main',
              { 'aria-label': both('النتائج', 'Results') },
              h('ul.pt-srresults-grid', PRODUCTS.map(product)),
              h(
                'div.pt-srresults-more',
                h('p', both('عرض 6 من 248', 'Showing 6 of 248')),
                h('progress', { max: '248', value: '6', 'aria-label': both('ما عُرض من النتائج', 'Results shown') }),
                h('button', { type: 'button' }, both('عرض المزيد', 'Show more'))
              )
            )
          )
        ),
        css:
          '.pt-srresults { display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: var(--space-4); min-block-size: 100%; padding: var(--space-4); background: var(--color-background);' +
          FONT +
          srCss('pt-srresults') +
          '.pt-srresults-search { display: flex; gap: var(--space-2); }\n' +
          '.pt-srresults-field { flex: 1; min-inline-size: 0; display: flex; align-items: center; gap: var(--space-2); min-block-size: 48px; padding-inline: var(--space-3) var(--space-2); border: 1px solid var(--color-control-border); border-radius: var(--input-radius); background: var(--color-surface); }\n' +
          '.pt-srresults-icon { flex: none; color: var(--color-muted-text); font-size: var(--font-size-lg); }\n' +
          '.pt-srresults-field input { flex: 1; min-inline-size: 0; border: 0; padding: 0; background: none; color: inherit; font: inherit; outline: none; }\n' +
          '.pt-srresults-field input::-webkit-search-cancel-button { display: none; }\n' +
          '.pt-srresults-clear { flex: none; inline-size: 32px; block-size: 32px; border: 0; border-radius: var(--radius-full); background: var(--color-border); color: var(--color-on-surface); font: inherit; line-height: 1; }\n' +
          '.pt-srresults-go { flex: none; min-block-size: 48px; padding-inline: var(--space-5); border: 0; border-radius: var(--button-radius); background: var(--color-primary); color: var(--color-on-primary); font: inherit; font-weight: 700; }\n' +
          '.pt-srresults-sum { display: grid; gap: var(--space-1); }\n' +
          '.pt-srresults-sum h1 { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-xl); line-height: 1.35; }\n' +
          '.pt-srresults-num { font-family: var(--font-numerals); }\n' +
          '.pt-srresults-did { margin: 0; color: var(--color-muted-text); }\n' +
          '.pt-srresults-did a { color: var(--color-accent-text); font-weight: 700; }\n' +
          '.pt-srresults-tools { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2) var(--space-3); }\n' +
          '.pt-srresults-open { display: inline-flex; align-items: center; gap: var(--space-2); min-block-size: 40px; padding-inline: var(--space-3); border: 1px solid var(--color-control-border); border-radius: var(--button-radius); background: var(--color-surface); color: inherit; font: inherit; font-weight: 600; }\n' +
          '.pt-srresults-count { display: grid; place-items: center; min-inline-size: 22px; block-size: 22px; border-radius: var(--radius-full); background: var(--color-primary); color: var(--color-on-primary); font-size: var(--font-size-sm); font-family: var(--font-numerals); }\n' +
          '.pt-srresults-sort { display: flex; align-items: center; gap: var(--space-2); margin-inline-start: auto; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-srresults-sort select { min-block-size: 40px; padding-inline: var(--space-2); border: 1px solid var(--color-control-border); border-radius: var(--input-radius); background: var(--color-surface); color: var(--color-on-surface); font: inherit; }\n' +
          '.pt-srresults-chips { order: 3; flex-basis: 100%; list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); }\n' +
          '.pt-srresults-chip { min-block-size: 32px; padding-inline: var(--space-3); border: 1px solid color-mix(in srgb, var(--color-primary) 40%, var(--color-border)); border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-primary) 10%, var(--color-surface)); color: inherit; font: inherit; font-size: var(--font-size-sm); }\n' +
          '.pt-srresults-wipe { min-block-size: 32px; padding-inline: var(--space-1); border: 0; background: none; color: var(--color-accent-text); font: inherit; font-size: var(--font-size-sm); font-weight: 600; }\n' +
          '.pt-srresults-body { display: grid; gap: var(--space-5); }\n' +
          '.pt-srresults-filters { display: none; }\n' +
          '.pt-srresults-main { display: grid; gap: var(--space-5); }\n' +
          '.pt-srresults-grid { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-4) var(--space-3); }\n' +
          '.pt-srresults-card { display: grid; align-content: start; gap: var(--space-1); }\n' +
          '.pt-srresults-media { position: relative; aspect-ratio: 1; margin-block-end: var(--space-2); border-radius: var(--radius-lg); }\n' +
          '.pt-srresults-tint-primary { background: var(--color-primary-100); }\n' +
          '.pt-srresults-tint-secondary { background: var(--color-secondary-100); }\n' +
          '.pt-srresults-tint-neutral { background: var(--color-neutral-200); }\n' +
          '.pt-srresults-badge { position: absolute; inset-block-start: var(--space-2); inset-inline-start: var(--space-2); padding: 2px var(--space-2); border-radius: var(--radius-full); background: var(--color-danger); color: var(--color-surface); font-size: var(--font-size-sm); font-weight: 700; }\n' +
          '.pt-srresults-brand { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-srresults-name { margin: 0; font-size: var(--font-size-base); font-weight: 600; line-height: 1.4; }\n' +
          '.pt-srresults-name a { color: inherit; text-decoration: none; }\n' +
          '.pt-srresults-rate { margin: 0; font-size: var(--font-size-sm); font-family: var(--font-numerals); }\n' +
          '.pt-srresults-rate > span:first-child { color: var(--color-warning); }\n' +
          '.pt-srresults-votes { color: var(--color-muted-text); }\n' +
          '.pt-srresults-price { margin: 0; display: flex; flex-wrap: wrap; align-items: baseline; gap: 0 var(--space-2); font-family: var(--font-numerals); }\n' +
          '.pt-srresults-price strong { font-size: var(--font-size-lg); }\n' +
          '.pt-srresults-price s { font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-srresults-ship { margin: 0; font-size: var(--font-size-sm); color: var(--color-success); font-weight: 600; }\n' +
          '.pt-srresults-low { color: var(--color-warning); }\n' +
          '.pt-srresults-add { margin-block-start: var(--space-2); min-block-size: 40px; border: 1px solid var(--color-primary); border-radius: var(--button-radius); background: var(--color-surface); color: var(--color-accent-text); font: inherit; font-size: var(--font-size-sm); font-weight: 700; }\n' +
          '.pt-srresults-more { display: grid; justify-items: center; gap: var(--space-2); padding-block: var(--space-2); }\n' +
          '.pt-srresults-more p { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); font-family: var(--font-numerals); }\n' +
          '.pt-srresults-more progress { inline-size: 200px; max-inline-size: 100%; block-size: 4px; accent-color: var(--color-primary); }\n' +
          '.pt-srresults-more button { min-block-size: 44px; padding-inline: var(--space-6); border: 1px solid var(--color-control-border); border-radius: var(--button-radius); background: var(--color-surface); color: var(--color-on-surface); font: inherit; font-weight: 700; }\n' +
          '@media (min-width: 768px) {\n' +
          '  .pt-srresults { padding: var(--space-6); gap: var(--space-5); }\n' +
          '  .pt-srresults-search { max-inline-size: 720px; }\n' +
          '  .pt-srresults-sum h1 { font-size: var(--font-size-2xl); }\n' +
          '  .pt-srresults-open { display: none; }\n' +
          '  .pt-srresults-chips { order: 0; flex-basis: auto; flex: 1; }\n' +
          '  .pt-srresults-body { grid-template-columns: 260px minmax(0, 1fr); align-items: start; gap: var(--space-6); }\n' +
          '  .pt-srresults-filters { position: sticky; inset-block-start: var(--space-4); display: grid; gap: var(--space-4); padding: var(--space-4); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }\n' +
          '  .pt-srresults-fhead { display: flex; align-items: center; justify-content: space-between; }\n' +
          '  .pt-srresults-fhead h2 { margin: 0; font-size: var(--font-size-lg); font-family: var(--font-heading); }\n' +
          '  .pt-srresults-set { display: grid; gap: var(--space-1); margin: 0; padding: var(--space-3) 0 0; border: 0; border-block-start: 1px solid var(--color-border); min-inline-size: 0; }\n' +
          '  .pt-srresults-set legend { float: inline-start; inline-size: 100%; margin-block-end: var(--space-1); padding: 0; font-weight: 700; font-size: var(--font-size-sm); }\n' +
          '  .pt-srresults-check { display: flex; align-items: center; gap: var(--space-2); min-block-size: 36px; font-size: var(--font-size-sm); }\n' +
          '  .pt-srresults-check input { inline-size: 18px; block-size: 18px; margin: 0; accent-color: var(--color-primary); }\n' +
          '  .pt-srresults-n { margin-inline-start: auto; color: var(--color-muted-text); font-family: var(--font-numerals); }\n' +
          '  .pt-srresults-range { display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-2); }\n' +
          '  .pt-srresults-range label { display: grid; gap: 2px; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '  .pt-srresults-range input { box-sizing: border-box; inline-size: 100%; min-block-size: 40px; padding-inline: var(--space-2); border: 1px solid var(--color-control-border); border-radius: var(--input-radius); background: var(--color-background); color: var(--color-on-surface); font: inherit; font-family: var(--font-numerals); }\n' +
          '  .pt-srresults-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--space-6) var(--space-5); }\n' +
          '}'
      },
      {
        id: 'form',
        name: both('نموذج بحث كبير أولًا', 'A big search form first'),
        fit: both(
          'لبحث له حقول كثيرة قبل النتائج: رحلات وفنادق، مواعيد، عقارات',
          'For a search with many fields before any results: flights and hotels, appointments, property'
        ),
        layout: both(
          [
            'أعلى الشاشة شريط ملوّن بلون خفيف من الأساسي فيه سؤال كبير («إلى أين وجهتك؟»)، وتحته بطاقة النموذج بلون السطح وظل.',
            'في أعلى البطاقة مبدّل بين نوعين («رحلات طيران» و«فنادق») خطّ بلون الأساسي تحت المختار، ثم خياران «ذهاب وعودة» و«ذهاب فقط».',
            'ثم الحقول بالترتيب: «من» و«إلى» بالاسم أو الرمز (RUH) وبينهما زر دائري يبدّلهما؛ التواريخ في حقل واحد يفتح تقويمًا يختار المدة؛ المسافرون والدرجة في حقل واحد؛ وزر «ابحث» بعرض البطاقة كله بلون الأساسي. للفنادق: المدينة، التواريخ، الضيوف والغرف.',
            'ثم «وجهات رائجة» برابط «عرض الكل»: بطاقات بصورة ملوّنة واسم المدينة بخط كبير و«رحلات من 349 ر.س»، في شبكة من عمودين على الجوال.',
            'ثم «عروض اليوم» وبجانبها مدة بقاء العرض: بطاقات فيها نوع العرض، المسار أو الفندق، التاريخ والتفاصيل، السعر الجديد بخط عريض والقديم مشطوبًا وشارة نسبة الخصم.',
            'من 768px: الحقول كلها في صف واحد على البطاقة فوق الشريط الملوّن (من وإلى بجانب بعض، ثم التواريخ، ثم المسافرون، ثم «ابحث»)، والوجهات في أربعة أعمدة والعروض في ثلاثة.'
          ],
          [
            'The top of the screen is a band in a light tint of the primary colour holding a big question («Where to?»), and under it the form card in the surface colour with a shadow.',
            'At the top of the card a switch between two kinds («Flights» and «Hotels») with a primary line under the chosen one, then two options, «Round trip» and «One way».',
            'Then the fields in order: «From» and «To» by name or code (RUH) with a round key between them that swaps them; the dates in one field that opens a calendar picking the range; travellers and cabin in one field; and a «Search» key across the whole card in the primary colour. For hotels: the city, the dates, the guests and rooms.',
            'Then «Popular destinations» with a «See all» link: cards with a coloured picture, the city in a large font and «Flights from SAR 349», in a two-column grid on a phone.',
            'Then «Today’s deals» with how long they last beside the heading: cards holding the kind of deal, the route or the hotel, the date and details, the new price in bold, the old one struck through and a discount badge.',
            'From 768px: all the fields in one row on the card over the coloured band (from and to side by side, then the dates, then the travellers, then «Search»), the destinations in four columns and the deals in three.'
          ]
        ),
        tree: h(
          'main.pt-srform',
          h(
            'section.pt-srform-band',
            { 'aria-labelledby': 'pt-srform-title' },
            h('h1.pt-srform-title', { id: 'pt-srform-title' }, both('إلى أين وجهتك؟', 'Where to?')),
            h(
              'form.pt-srform-card',
              { role: 'search' },
              h(
                'div.pt-srform-tabs',
                { role: 'tablist', 'aria-label': both('نوع البحث', 'What to search') },
                h(
                  'button.pt-srform-tab',
                  { type: 'button', role: 'tab', 'aria-selected': 'true' },
                  both('رحلات طيران', 'Flights')
                ),
                h(
                  'button.pt-srform-tab',
                  { type: 'button', role: 'tab', 'aria-selected': 'false' },
                  both('فنادق', 'Hotels')
                )
              ),
              h(
                'fieldset.pt-srform-trip',
                h('legend.pt-srform-sr', both('نوع الرحلة', 'Trip type')),
                h(
                  'label',
                  h('input', { type: 'radio', name: 'pt-srform-trip', checked: '' }),
                  both('ذهاب وعودة', 'Round trip')
                ),
                h('label', h('input', { type: 'radio', name: 'pt-srform-trip' }), both('ذهاب فقط', 'One way'))
              ),
              h(
                'div.pt-srform-fields',
                h(
                  'div.pt-srform-route',
                  h(
                    'label.pt-srform-place',
                    h('span.pt-srform-label', both('من', 'From')),
                    h('input', { type: 'text', value: both('الرياض (RUH)', 'Riyadh (RUH)') })
                  ),
                  h(
                    'button.pt-srform-swap',
                    { type: 'button', 'aria-label': both('بدّل «من» و«إلى»', 'Swap «From» and «To»') },
                    '⇅'
                  ),
                  h(
                    'label.pt-srform-place',
                    h('span.pt-srform-label', both('إلى', 'To')),
                    h('input', { type: 'text', value: both('جدة (JED)', 'Jeddah (JED)') })
                  )
                ),
                pick(
                  'pt-srform',
                  both('التواريخ', 'Dates'),
                  both('17 – 20 ديسمبر', '17 – 20 Dec'),
                  both('الخميس – الأحد · 3 ليالٍ', 'Thu – Sun · 3 nights')
                ),
                pick(
                  'pt-srform',
                  both('المسافرون والدرجة', 'Travellers and cabin'),
                  both('بالغان، طفل', '2 adults, 1 child'),
                  both('الاقتصادية', 'Economy')
                ),
                h('button.pt-srform-go', { type: 'submit' }, both('ابحث', 'Search'))
              )
            )
          ),
          h(
            'section.pt-srform-sec',
            { 'aria-labelledby': 'pt-srform-places' },
            h(
              'div.pt-srform-head',
              h('h2', { id: 'pt-srform-places' }, both('وجهات رائجة', 'Popular destinations')),
              h('a', { href: '#' }, both('عرض الكل', 'See all'))
            ),
            h(
              'ul.pt-srform-places',
              PLACES.map(function (p) {
                return h(
                  'li',
                  h(
                    'a.pt-srform-place-card',
                    { href: '#' },
                    h('span.pt-srform-photo.pt-srform-tint-' + p.tint, { 'aria-hidden': 'true' }),
                    h('span.pt-srform-city', p.city),
                    h('span.pt-srform-from', p.what, ' ', h('strong', money(p.price)))
                  )
                );
              })
            )
          ),
          h(
            'section.pt-srform-sec',
            { 'aria-labelledby': 'pt-srform-deals' },
            h(
              'div.pt-srform-head',
              h('h2', { id: 'pt-srform-deals' }, both('عروض اليوم', 'Today’s deals')),
              h('span.pt-srform-ends', both('تنتهي خلال 6 ساعات', 'Ends in 6 hours'))
            ),
            h(
              'ul.pt-srform-deals',
              DEALS.map(function (d) {
                return h(
                  'li.pt-srform-deal',
                  h('span.pt-srform-kind', d.kind),
                  h('h3', h('a', { href: '#' }, d.title)),
                  h('p.pt-srform-when', d.when),
                  h(
                    'p.pt-srform-price',
                    h('strong', money(d.price)),
                    h('s', h('span.pt-srform-sr', both('بدل ', 'was ')), money(d.was)),
                    h('span.pt-srform-off', d.off)
                  )
                );
              })
            )
          )
        ),
        css:
          '.pt-srform { display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: var(--space-6); min-block-size: 100%; padding-block-end: var(--space-6); background: var(--color-background);' +
          FONT +
          srCss('pt-srform') +
          '.pt-srform-band { display: grid; gap: var(--space-4); padding: var(--space-5) var(--space-4) var(--space-2); background: color-mix(in srgb, var(--color-primary) 14%, var(--color-background)); }\n' +
          '.pt-srform-title { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-2xl); line-height: 1.3; }\n' +
          '.pt-srform-card { display: grid; gap: var(--space-3); margin-block-end: calc(-1 * var(--space-6)); padding: var(--space-2) var(--space-4) var(--space-4); background: var(--color-surface); border-radius: var(--radius-lg); box-shadow: var(--shadow-md); }\n' +
          '.pt-srform-tabs { display: grid; grid-template-columns: 1fr 1fr; border-block-end: 1px solid var(--color-border); }\n' +
          '.pt-srform-tab { min-block-size: 44px; border: 0; border-block-end: 3px solid transparent; background: none; color: var(--color-muted-text); font: inherit; }\n' +
          '.pt-srform-tab[aria-selected="true"] { border-block-end-color: var(--color-primary); color: var(--color-on-surface); font-weight: 700; }\n' +
          '.pt-srform-trip { display: flex; flex-wrap: wrap; gap: var(--space-4); margin: 0; padding: 0; border: 0; font-size: var(--font-size-sm); }\n' +
          '.pt-srform-trip label { display: inline-flex; align-items: center; gap: var(--space-1); min-block-size: 32px; }\n' +
          '.pt-srform-trip input { margin: 0; accent-color: var(--color-primary); }\n' +
          '.pt-srform-fields { display: grid; gap: var(--space-2); }\n' +
          '.pt-srform-route { position: relative; display: grid; border: 1px solid var(--color-control-border); border-radius: var(--input-radius); }\n' +
          '.pt-srform-place { display: grid; align-content: start; padding: var(--space-2) var(--space-3); padding-inline-end: calc(var(--space-8) + var(--space-4)); }\n' +
          '.pt-srform-place + .pt-srform-swap + .pt-srform-place, .pt-srform-swap + .pt-srform-place { border-block-start: 1px solid var(--color-border); }\n' +
          '.pt-srform-label { font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-srform-place input { min-inline-size: 0; border: 0; padding: 0; background: none; color: inherit; font: inherit; font-size: var(--font-size-lg); font-weight: 700; outline: none; }\n' +
          '.pt-srform-swap { position: absolute; z-index: 1; inset-block-start: 50%; inset-inline-end: var(--space-3); translate: 0 -50%; inline-size: 44px; block-size: 44px; border: 1px solid var(--color-control-border); border-radius: var(--radius-full); background: var(--color-surface); color: var(--color-accent-text); font: inherit; font-size: var(--font-size-lg); box-shadow: var(--shadow-sm); }\n' +
          '.pt-srform-pick { display: grid; align-content: start; justify-items: start; padding: var(--space-2) var(--space-3); border: 1px solid var(--color-control-border); border-radius: var(--input-radius); background: var(--color-surface); color: inherit; font: inherit; text-align: start; }\n' +
          '.pt-srform-value { font-weight: 700; }\n' +
          '.pt-srform-sub { font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-srform-go { min-block-size: 52px; border: 0; border-radius: var(--button-radius); background: var(--color-primary); color: var(--color-on-primary); font: inherit; font-size: var(--font-size-lg); font-weight: 700; }\n' +
          '.pt-srform-sec { display: grid; gap: var(--space-3); padding-inline: var(--space-4); }\n' +
          '.pt-srform-sec:nth-of-type(2) { padding-block-start: var(--space-6); }\n' +
          '.pt-srform-head { display: flex; align-items: baseline; justify-content: space-between; gap: var(--space-3); }\n' +
          '.pt-srform-head h2 { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-lg); }\n' +
          '.pt-srform-head a { color: var(--color-accent-text); font-weight: 600; font-size: var(--font-size-sm); }\n' +
          '.pt-srform-ends { font-size: var(--font-size-sm); color: var(--color-danger); font-weight: 600; }\n' +
          '.pt-srform-places, .pt-srform-deals { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--space-3); }\n' +
          '.pt-srform-places { grid-template-columns: repeat(2, minmax(0, 1fr)); }\n' +
          '.pt-srform-place-card { display: grid; gap: 2px; color: inherit; text-decoration: none; }\n' +
          '.pt-srform-photo { aspect-ratio: 4 / 3; margin-block-end: var(--space-1); border-radius: var(--radius-lg); }\n' +
          '.pt-srform-tint-primary { background: linear-gradient(160deg, var(--color-primary-200), var(--color-primary-400)); }\n' +
          '.pt-srform-tint-secondary { background: linear-gradient(160deg, var(--color-secondary-200), var(--color-secondary-400)); }\n' +
          '.pt-srform-tint-neutral { background: linear-gradient(160deg, var(--color-neutral-200), var(--color-neutral-400)); }\n' +
          '.pt-srform-city { font-family: var(--font-heading); font-size: var(--font-size-lg); font-weight: 700; }\n' +
          '.pt-srform-from { font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-srform-from strong { color: var(--color-on-surface); font-family: var(--font-numerals); }\n' +
          '.pt-srform-deal { display: grid; gap: 2px; padding: var(--space-3) var(--space-4); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }\n' +
          '.pt-srform-kind { justify-self: start; padding: 0 var(--space-2); border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-secondary) 16%, var(--color-surface)); font-size: var(--font-size-sm); font-weight: 600; }\n' +
          '.pt-srform-deal h3 { margin: var(--space-1) 0 0; font-size: var(--font-size-base); }\n' +
          '.pt-srform-deal h3 a { color: inherit; text-decoration: none; }\n' +
          '.pt-srform-when { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-srform-price { margin: var(--space-1) 0 0; display: flex; flex-wrap: wrap; align-items: baseline; gap: 0 var(--space-2); font-family: var(--font-numerals); }\n' +
          '.pt-srform-price strong { font-size: var(--font-size-lg); color: var(--color-accent-text); }\n' +
          '.pt-srform-price s { font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-srform-off { margin-inline-start: auto; padding: 0 var(--space-2); border-radius: var(--radius-full); background: var(--color-danger); color: var(--color-surface); font-size: var(--font-size-sm); font-weight: 700; }\n' +
          '@media (min-width: 768px) {\n' +
          '  .pt-srform { gap: var(--space-8); }\n' +
          '  .pt-srform-band { justify-items: center; padding: var(--space-8) var(--space-6) 0; }\n' +
          '  .pt-srform-title { font-size: var(--font-size-3xl); }\n' +
          '  .pt-srform-card { box-sizing: border-box; inline-size: 100%; max-inline-size: 1100px; padding: var(--space-3) var(--space-5) var(--space-5); margin-block-end: calc(-1 * var(--space-8)); }\n' +
          '  .pt-srform-tabs { display: flex; gap: var(--space-5); }\n' +
          '  .pt-srform-tab { padding-inline: var(--space-1); }\n' +
          '  .pt-srform-fields { grid-template-columns: minmax(0, 2.2fr) minmax(0, 1.4fr) minmax(0, 1.2fr) auto; align-items: stretch; }\n' +
          '  .pt-srform-route { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }\n' +
          '  .pt-srform-place { padding-inline-end: var(--space-5); }\n' +
          '  .pt-srform-place + .pt-srform-swap + .pt-srform-place, .pt-srform-swap + .pt-srform-place { border-block-start: 0; border-inline-start: 1px solid var(--color-border); padding-inline-start: var(--space-6); }\n' +
          '  .pt-srform-swap { inset-inline-start: 50%; inset-inline-end: auto; translate: none; margin-inline-start: -20px; margin-block-start: -20px; inline-size: 40px; block-size: 40px; }\n' +
          '  .pt-srform-go { padding-inline: var(--space-6); }\n' +
          '  .pt-srform-sec { box-sizing: border-box; inline-size: 100%; max-inline-size: 1100px; justify-self: center; padding-inline: var(--space-6); }\n' +
          '  .pt-srform-sec:nth-of-type(2) { padding-block-start: var(--space-8); }\n' +
          '  .pt-srform-places { grid-template-columns: repeat(4, minmax(0, 1fr)); gap: var(--space-5); }\n' +
          '  .pt-srform-deals { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--space-4); }\n' +
          '}'
      }
    ]
  };
});
