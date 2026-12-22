/*
 * Pattern «Map with a list» (catalog plan, phase 3, batch 5, 2026-12-08): where places are found on a map and in a
 * list at once: property for sale or rent, a restaurant's branches, a delivery address picked with a pin. Three
 * forms: a list and a map side by side, a map with a sheet, a pin and a form. The map is drawn in CSS only (a tinted
 * area, street lines from gradients, parks and pins as positioned elements in the identity's colours), never an image
 * or an outside service; a real project puts its map there. Each form is its markup (a tree that js/core/patterns.js
 * draws and writes out), its CSS in the identity's variables and its layout in words. Small screens first; the second
 * layout starts at 768px.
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
  function srCss(c) {
    return (
      '.' +
      c +
      '-sr { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }\n'
    );
  }
  var FONT =
    ' color: var(--color-on-surface); font-family: var(--font-body); line-height: var(--line-height); box-sizing: border-box; }\n';

  /* ---------- the drawn map: streets from gradients, two parks, a wadi, the names of districts ---------- */
  function drawing(c, label, names) {
    return h(
      'div.' + c + '-draw',
      { role: 'img', 'aria-label': label },
      h('span.' + c + '-park.' + c + '-park-a'),
      h('span.' + c + '-park.' + c + '-park-b'),
      h('span.' + c + '-wadi'),
      names.map(function (n, i) {
        return h('span.' + c + '-area.' + c + '-area-' + (i + 1), n);
      })
    );
  }
  // names: [[block-start %, inline-start %], ...] for the districts' names.
  function drawingCss(c, names) {
    var out =
      '.' +
      c +
      '-draw { position: absolute; inset: 0; overflow: hidden; background-color: color-mix(in srgb, var(--color-on-surface) 6%, var(--color-background)); background-image: linear-gradient(118deg, transparent 0 46%, color-mix(in srgb, var(--color-warning) 32%, var(--color-surface)) 46% 48.5%, transparent 48.5%), linear-gradient(24deg, transparent 0 63%, var(--color-surface) 63% 64.6%, transparent 64.6%), repeating-linear-gradient(0deg, transparent 0 62px, var(--color-surface) 62px 67px), repeating-linear-gradient(90deg, transparent 0 86px, var(--color-surface) 86px 91px); }\n' +
      '.' +
      c +
      '-park { position: absolute; border-radius: var(--radius-lg); background: color-mix(in srgb, var(--color-success) 22%, var(--color-background)); }\n' +
      '.' +
      c +
      '-park-a { inset-block-start: 8%; inset-inline-start: 6%; inline-size: 22%; block-size: 18%; }\n' +
      '.' +
      c +
      '-park-b { inset-block-end: 10%; inset-inline-end: 10%; inline-size: 16%; block-size: 20%; border-radius: var(--radius-full); }\n' +
      '.' +
      c +
      '-wadi { position: absolute; inset-block-start: 0; inset-inline-end: 0; inline-size: 38%; block-size: 58%; box-sizing: border-box; border: 0 solid color-mix(in srgb, var(--color-info) 24%, var(--color-background)); border-block-end-width: 10px; border-inline-start-width: 10px; border-end-start-radius: 100%; }\n' +
      '.' +
      c +
      '-area { position: absolute; font-size: var(--font-size-sm); font-weight: 700; color: color-mix(in srgb, var(--color-on-surface) 45%, transparent); letter-spacing: 0.02em; white-space: nowrap; }\n';
    names.forEach(function (p, i) {
      out +=
        '.' + c + '-area-' + (i + 1) + ' { inset-block-start: ' + p[0] + '%; inset-inline-start: ' + p[1] + '%; }\n';
    });
    return out;
  }
  // A pin: a bubble with a small point under it, centred on its spot ([block-start %, inline-start %]).
  function pinCss(c, spots) {
    var out =
      '.' +
      c +
      '-pin { position: absolute; z-index: 1; translate: -50% -100%; display: inline-flex; align-items: center; min-block-size: 30px; padding-inline: var(--space-2); border: 1px solid var(--color-border); border-radius: var(--radius-full); background: var(--color-surface); color: var(--color-on-surface); font: inherit; font-size: var(--font-size-sm); font-weight: 700; font-family: var(--font-numerals); white-space: nowrap; box-shadow: var(--shadow-md); }\n' +
      '[dir="rtl"] .' +
      c +
      '-pin, .' +
      c +
      ':dir(rtl) .' +
      c +
      '-pin { translate: 50% -100%; }\n' +
      '.' +
      c +
      '-pin::after { content: ""; position: absolute; inset-block-start: 100%; inset-inline-start: calc(50% - 5px); border: 5px solid transparent; border-block-start-color: var(--color-surface); }\n' +
      '.' +
      c +
      '-pin[aria-pressed="true"] { z-index: 2; border-color: var(--color-primary); background: var(--color-primary); color: var(--color-on-primary); }\n' +
      '.' +
      c +
      '-pin[aria-pressed="true"]::after { border-block-start-color: var(--color-primary); }\n';
    spots.forEach(function (p, i) {
      out += '.' + c + '-at-' + (i + 1) + ' { inset-block-start: ' + p[0] + '%; inset-inline-start: ' + p[1] + '%; }\n';
    });
    return out;
  }

  /* ---------- the list and the map: homes for rent in north Riyadh ---------- */
  var HOMES = [
    {
      type: both('شقة للإيجار في الملقا', 'Apartment for rent in Al Malqa'),
      price: '55,000',
      pay: both('دفعتان', '2 payments'),
      specs: [both('3 غرف', '3 beds'), both('دورتا مياه', '2 baths'), both('160 م²', '160 m²')],
      where: both('حي الملقا، شمال الرياض', 'Al Malqa, north Riyadh'),
      ago: both('قبل 3 أيام', '3 days ago'),
      pics: '12',
      tint: 'primary',
      on: true
    },
    {
      type: both('دور للإيجار في النرجس', 'Floor for rent in Al Narjis'),
      price: '75,000',
      pay: both('4 دفعات', '4 payments'),
      specs: [both('4 غرف', '4 beds'), both('3 دورات مياه', '3 baths'), both('240 م²', '240 m²')],
      where: both('حي النرجس، شمال الرياض', 'Al Narjis, north Riyadh'),
      ago: both('قبل يوم', '1 day ago'),
      pics: '9',
      tint: 'secondary'
    },
    {
      type: both('شقة للإيجار في الياسمين', 'Apartment for rent in Al Yasmin'),
      price: '42,000',
      pay: both('دفعتان', '2 payments'),
      specs: [both('غرفتان', '2 beds'), both('دورتا مياه', '2 baths'), both('120 م²', '120 m²')],
      where: both('حي الياسمين، شمال الرياض', 'Al Yasmin, north Riyadh'),
      ago: both('قبل أسبوع', '1 week ago'),
      pics: '7',
      tint: 'neutral',
      saved: true
    },
    {
      type: both('فيلا للإيجار في حطين', 'Villa for rent in Hittin'),
      price: '120,000',
      pay: both('دفعة واحدة', '1 payment'),
      specs: [both('5 غرف', '5 beds'), both('5 دورات مياه', '5 baths'), both('380 م²', '380 m²')],
      where: both('حي حطين، شمال الرياض', 'Hittin, north Riyadh'),
      ago: both('قبل ساعتين', '2 hours ago'),
      pics: '18',
      tint: 'secondary'
    }
  ];
  function home(o) {
    var c = 'pt-mpsplit';
    return h(
      'li.' + c + '-card' + (o.on ? '.' + c + '-on' : ''),
      h(
        'div.' + c + '-photo.' + c + '-tint-' + o.tint,
        { role: 'img', 'aria-label': both('صور العقار: ' + o.pics + ' صورة', 'Photos of the home: ' + o.pics) },
        h('span.' + c + '-pics', '1 / ' + o.pics),
        o.on ? h('span.' + c + '-onmap', both('محدد على الخريطة', 'Selected on the map')) : null
      ),
      h(
        'button.' + c + '-save',
        {
          type: 'button',
          'aria-pressed': o.saved ? 'true' : 'false',
          'aria-label': both('احفظ العقار', 'Save this home')
        },
        o.saved ? '♥' : '♡'
      ),
      h(
        'div.' + c + '-info',
        h(
          'p.' + c + '-price',
          h('strong', both(o.price + ' ر.س', 'SAR ' + o.price)),
          h('span', both(' / سنويًا', ' / year')),
          h('span.' + c + '-pay', o.pay)
        ),
        h('h3.' + c + '-type', h('a', { href: '#' }, o.type)),
        h(
          'ul.' + c + '-specs',
          o.specs.map(function (s) {
            return h('li', s);
          })
        ),
        h('p.' + c + '-where', o.where, h('span', ' · '), h('span', o.ago))
      )
    );
  }
  var SPLIT_NAMES = [
    both('الملقا', 'AL MALQA'),
    both('حطين', 'HITTIN'),
    both('الياسمين', 'AL YASMIN'),
    both('النرجس', 'AL NARJIS')
  ];
  var SPLIT_NAME_AT = [
    [62, 40],
    [30, 80],
    [86, 30],
    [33, 6]
  ];
  var SPLIT_PINS = [
    {
      at: [42, 48],
      label: both('55 ألف', '55K'),
      name: both('شقة في الملقا، 55,000 ر.س', 'Apartment in Al Malqa, SAR 55,000'),
      on: true
    },
    {
      at: [22, 30],
      label: both('75 ألف', '75K'),
      name: both('دور في النرجس، 75,000 ر.س', 'Floor in Al Narjis, SAR 75,000')
    },
    {
      at: [70, 22],
      label: both('42 ألف', '42K'),
      name: both('شقة في الياسمين، 42,000 ر.س', 'Apartment in Al Yasmin, SAR 42,000')
    },
    {
      at: [28, 70],
      label: both('120 ألف', '120K'),
      name: both('فيلا في حطين، 120,000 ر.س', 'Villa in Hittin, SAR 120,000')
    },
    {
      at: [80, 64],
      label: both('68 ألف', '68K'),
      name: both('شقة في الياسمين، 68,000 ر.س', 'Apartment in Al Yasmin, SAR 68,000')
    }
  ];
  var SPLIT_GROUPS = [
    { at: [58, 84], n: '12' },
    { at: [14, 58], n: '8' }
  ];

  /* ---------- the sheet: a restaurant's branches in Riyadh ---------- */
  var BRANCHES = [
    {
      name: both('فرع الملقا', 'Al Malqa branch'),
      far: both('1.4 كم', '1.4 km'),
      addr: both('طريق أنس بن مالك، حي الملقا', 'Anas Bin Malik Rd, Al Malqa'),
      state: 'open',
      word: both('مفتوح الآن', 'Open now'),
      hours: both('اليوم 12:00 م – 1:00 ص', 'Today 12:00 PM – 1:00 AM'),
      services: [
        both('جلسات داخلية', 'Indoor seating'),
        both('قسم للعائلات', 'Family section'),
        both('استلام من السيارة', 'Car pickup'),
        both('توصيل', 'Delivery')
      ],
      on: true
    },
    {
      name: both('فرع النخيل', 'Al Nakheel branch'),
      far: both('3.8 كم', '3.8 km'),
      addr: both('شارع عبدالله السهمي، حي النخيل', 'Abdullah Al Sahmi St, Al Nakheel'),
      state: 'soon',
      word: both('يغلق قريبًا', 'Closing soon'),
      hours: both('اليوم حتى 11:30 م', 'Today until 11:30 PM'),
      services: [both('جلسات داخلية', 'Indoor seating'), both('توصيل', 'Delivery')]
    },
    {
      name: both('فرع العليا', 'Al Olaya branch'),
      far: both('7.2 كم', '7.2 km'),
      addr: both('شارع التحلية، حي العليا', 'Tahlia St, Al Olaya'),
      state: 'shut',
      word: both('مغلق الآن', 'Closed now'),
      hours: both('يفتح اليوم 4:00 م', 'Opens today at 4:00 PM'),
      services: [both('استلام من السيارة', 'Car pickup'), both('توصيل', 'Delivery')]
    }
  ];
  var STATE_COLOUR = { open: 'success', soon: 'warning', shut: 'danger' };
  function branch(b, i) {
    var c = 'pt-mpsheet';
    var id = c + '-b' + (i + 1);
    return h(
      'li.' + c + '-branch' + (b.on ? '.' + c + '-on' : ''),
      h(
        'article',
        { 'aria-labelledby': id },
        h('div.' + c + '-top', h('h2', { id: id }, b.name), h('span.' + c + '-far', b.far)),
        h('p.' + c + '-addr', b.addr),
        h('p.' + c + '-when', h('span.' + c + '-state.' + c + '-is-' + b.state, b.word), h('span', b.hours)),
        h(
          'ul.' + c + '-services',
          { 'aria-label': both('الخدمات', 'Services') },
          b.services.map(function (s) {
            return h('li', s);
          })
        ),
        h(
          'div.' + c + '-keys',
          h(
            'button.' + c + '-order',
            { type: 'button' },
            b.state === 'shut' ? both('اطلب لوقت لاحق', 'Order for later') : both('اطلب من هنا', 'Order from here')
          ),
          h('button.' + c + '-book', { type: 'button' }, both('احجز هنا', 'Book here')),
          h('a.' + c + '-link', { href: '#' }, both('الاتجاهات', 'Directions')),
          h('a.' + c + '-link', { href: 'tel:+966114000000' }, both('اتصال', 'Call'))
        )
      )
    );
  }
  var SHEET_NAMES = [
    both('الربيع', 'AL RABIE'),
    both('الغدير', 'AL GHADIR'),
    both('المروج', 'AL MUROOJ'),
    both('الياسمين', 'AL YASMIN')
  ];
  var SHEET_NAME_AT = [
    [20, 30],
    [78, 8],
    [70, 52],
    [56, 70]
  ];
  var SHEET_PINS = [
    { at: [42, 40], label: both('الملقا', 'Al Malqa'), on: true },
    { at: [64, 24], label: both('النخيل', 'Al Nakheel') },
    { at: [88, 70], label: both('العليا', 'Al Olaya') },
    { at: [30, 80], label: both('الصحافة', 'Al Sahafa') }
  ];

  /* ---------- the pin: a delivery address ---------- */
  var SAVED = [
    {
      kind: both('المنزل', 'Home'),
      mark: both('م', 'H'),
      line: both(
        'الياسمين، شارع الأمير محمد بن سعد، مبنى 4127',
        'Al Yasmin, Prince Mohammed Bin Saad St, building 4127'
      ),
      on: true
    },
    {
      kind: both('العمل', 'Work'),
      mark: both('ع', 'W'),
      line: both('العليا، طريق الملك فهد، الدور 14', 'Al Olaya, King Fahd Rd, floor 14')
    }
  ];
  function field(c, id, label, attrs, extra) {
    var a = { id: id, type: 'text' };
    Object.keys(attrs || {}).forEach(function (k) {
      a[k] = attrs[k];
    });
    return h('div.' + c + '-field', h('label', { for: id }, label), h('input', a), extra || null);
  }

  return {
    id: 'map',
    forms: [
      {
        id: 'split',
        name: both('قائمة وخريطة جنبًا إلى جنب', 'A list and a map side by side'),
        fit: both(
          'لنتائج بحث عن أماكن تُقارن بموقعها: عقارات للبيع والإيجار، فنادق، محلات',
          'For search results about places compared by where they are: homes to buy or rent, hotels, shops'
        ),
        layout: both(
          [
            'في الأعلى شريط البحث: حقل المكان، ثم مبدّل «شراء» و«إيجار»، ثم مبدّل «قائمة» و«خريطة» (على الجوال فقط).',
            'تحته صف المرشحات: زر «التصفية» عليه عدد المطبّق منها (يفتح لوحة النوع والسعر من وإلى بالريال والغرف والحمامات والمساحة والتأثيث وعوائل أو عزاب والعمر، وعددُ النتائج يتغيّر قبل «تطبيق»)، ثم المرشحات المطبّقة شارات لكل منها ×، و«مسح الكل».',
            'ثم سطر عدد النتائج، وقائمة «الترتيب» (الأحدث، الأقل سعرًا، الأعلى سعرًا، الأكبر مساحة)، وزر «احفظ البحث» مع تنبيهات.',
            'كل عقار بطاقة: صورة عريضة عليها عدّاد الصور وزر حفظ بشكل قلب (ممتلئ إذا حُفظ)، ثم السعر بخط عريض «/ سنويًا» وعدد الدفعات، ثم النوع والحي رابطًا، ثم الغرف والحمامات والمساحة، ثم الحي ومنذ متى نُشر. البطاقة المحددة على الخريطة بإطار بلون الأساسي وشارة «محدد على الخريطة». تحت القائمة «عرض 4 من 126» وزر «المزيد».',
            'الخريطة: دبابيس أسعار مستديرة («55 ألف»)، ودائرة فيها عدد لعقارات متجمعة، والدبوس المحدد بلون الأساسي وتحته بطاقته الصغيرة (صورة، سعر، غرف ومساحة)؛ زر «ابحث في هذه المنطقة» في أعلى وسطها بعد تحريكها، وزرّا التكبير والتصغير في زاويتها.',
            'على الجوال تظهر القائمة وحدها، ومبدّل «خريطة» يعرض الخريطة بعرض الشاشة كلها مكانها وبطاقة الدبوس المحدد أسفلها.',
            'من 768px: القائمة في جهة البداية بعرض نحو 420px والخريطة بجانبها تملأ الباقي وتبقى ثابتة (sticky) أثناء تمرير القائمة، ويختفي مبدّل «قائمة/خريطة».'
          ],
          [
            'At the top the search bar: the place field, then a «Buy» / «Rent» switch, then a «List» / «Map» switch (on a phone only).',
            'Under it the filters row: a «Filters» key carrying how many are applied (it opens the panel of type, price from and to in SAR, bedrooms, bathrooms, area, furnished, families or singles and age, where the result count changes before «Apply»), then the applied filters as chips, each with an ×, and «Clear all».',
            'Then a line with the number of results, a «Sort» list (newest, lowest price, highest price, largest area) and a «Save this search» key with alerts.',
            'Each home is a card: a wide photo with a photo counter and a heart-shaped save key (filled when saved), then the price in bold with «/ year» and the number of payments, then the type and district as a link, then the beds, baths and area, then the district and how long ago it was posted. The card selected on the map has a primary border and a «Selected on the map» badge. Under the list «Showing 4 of 126» and a «More» key.',
            'The map: round price pins («55K»), a circle with a number for homes grouped together, and the selected pin in the primary colour with its small card under it (photo, price, beds and area); a «Search this area» key at its top centre after it has been moved, and zoom in and out keys in its corner.',
            'On a phone the list shows alone, and the «Map» switch shows the map across the whole screen in its place, with the selected pin’s card at its foot.',
            'From 768px: the list at the inline start, about 420px wide, and the map beside it filling the rest, staying in place (sticky) while the list scrolls; the «List» / «Map» switch goes.'
          ]
        ),
        tree: h(
          'main.pt-mpsplit',
          h(
            'header.pt-mpsplit-bar',
            h(
              'form.pt-mpsplit-find',
              { role: 'search' },
              h(
                'div.pt-mpsplit-field',
                h('span.pt-mpsplit-icon', { 'aria-hidden': 'true' }, '⌕'),
                h('label.pt-mpsplit-sr', { for: 'pt-mpsplit-q' }, both('المكان', 'Place')),
                h('input', { id: 'pt-mpsplit-q', type: 'search', value: both('الملقا، الرياض', 'Al Malqa, Riyadh') })
              ),
              h(
                'div.pt-mpsplit-seg',
                { role: 'group', 'aria-label': both('شراء أو إيجار', 'Buy or rent') },
                h('button', { type: 'button', 'aria-pressed': 'false' }, both('شراء', 'Buy')),
                h('button', { type: 'button', 'aria-pressed': 'true' }, both('إيجار', 'Rent'))
              )
            ),
            h(
              'div.pt-mpsplit-seg.pt-mpsplit-view',
              { role: 'group', 'aria-label': both('طريقة العرض', 'View') },
              h('button', { type: 'button', 'aria-pressed': 'true' }, both('قائمة', 'List')),
              h('button', { type: 'button', 'aria-pressed': 'false' }, both('خريطة', 'Map'))
            )
          ),
          h(
            'div.pt-mpsplit-chips',
            h(
              'button.pt-mpsplit-filters',
              { type: 'button', 'aria-haspopup': 'dialog' },
              both('التصفية', 'Filters'),
              h('span.pt-mpsplit-count', { 'aria-label': both('3 مطبّقة', '3 applied') }, '3')
            ),
            h(
              'ul',
              { 'aria-label': both('المرشحات المطبّقة', 'Applied filters') },
              [both('40–120 ألف ر.س', 'SAR 40K–120K'), both('غرفتان فأكثر', '2+ beds'), both('عوائل', 'Families')].map(
                function (t) {
                  return h(
                    'li',
                    h(
                      'button.pt-mpsplit-chip',
                      { type: 'button', 'aria-label': both('أزل «' + t.ar + '»', 'Remove «' + t.en + '»') },
                      t,
                      h('span', { 'aria-hidden': 'true' }, ' ×')
                    )
                  );
                }
              )
            ),
            h('button.pt-mpsplit-wipe', { type: 'button' }, both('مسح الكل', 'Clear all'))
          ),
          h(
            'div.pt-mpsplit-tools',
            h('p.pt-mpsplit-total', h('strong', '126'), both(' عقارًا للإيجار', ' homes for rent')),
            h(
              'label.pt-mpsplit-sort',
              h('span.pt-mpsplit-sr', both('الترتيب', 'Sort')),
              h(
                'select',
                h('option', both('الأحدث', 'Newest')),
                h('option', both('الأقل سعرًا', 'Lowest price')),
                h('option', both('الأعلى سعرًا', 'Highest price')),
                h('option', both('الأكبر مساحة', 'Largest area'))
              )
            ),
            h('button.pt-mpsplit-alert', { type: 'button' }, both('احفظ البحث', 'Save search'))
          ),
          h(
            'div.pt-mpsplit-body',
            h(
              'section.pt-mpsplit-list',
              { 'aria-label': both('النتائج', 'Results') },
              h('ul.pt-mpsplit-cards', HOMES.map(home)),
              h(
                'div.pt-mpsplit-more',
                h('p', both('عرض 4 من 126', 'Showing 4 of 126')),
                h('button', { type: 'button' }, both('المزيد', 'More'))
              )
            ),
            h(
              'section.pt-mpsplit-map',
              { 'aria-label': both('الخريطة', 'Map') },
              drawing(
                'pt-mpsplit',
                both(
                  'خريطة شمال الرياض: الملقا وحطين والياسمين والنرجس، وعليها أسعار العقارات',
                  'Map of north Riyadh: Al Malqa, Hittin, Al Yasmin and Al Narjis, with the homes’ prices'
                ),
                SPLIT_NAMES
              ),
              h('button.pt-mpsplit-area-key', { type: 'button' }, both('ابحث في هذه المنطقة', 'Search this area')),
              SPLIT_PINS.map(function (p, i) {
                return h(
                  'button.pt-mpsplit-pin.pt-mpsplit-at-' + (i + 1),
                  { type: 'button', 'aria-pressed': p.on ? 'true' : 'false', 'aria-label': p.name },
                  p.label
                );
              }),
              SPLIT_GROUPS.map(function (g, i) {
                return h(
                  'button.pt-mpsplit-group.pt-mpsplit-at-' + (SPLIT_PINS.length + i + 1),
                  {
                    type: 'button',
                    'aria-label': both(g.n + ' عقارًا هنا، كبّر لرؤيتها', g.n + ' homes here, zoom in to see them')
                  },
                  g.n
                );
              }),
              h(
                'a.pt-mpsplit-pop',
                { href: '#' },
                h('span.pt-mpsplit-popimg.pt-mpsplit-tint-primary', { 'aria-hidden': 'true' }),
                h(
                  'span.pt-mpsplit-poptext',
                  h('strong', both('55,000 ر.س / سنويًا', 'SAR 55,000 / year')),
                  h('span', both('شقة · 3 غرف · 160 م²', 'Apartment · 3 beds · 160 m²')),
                  h('span', both('حي الملقا', 'Al Malqa'))
                )
              ),
              h(
                'div.pt-mpsplit-zoom',
                h('button', { type: 'button', 'aria-label': both('تكبير', 'Zoom in') }, '+'),
                h('button', { type: 'button', 'aria-label': both('تصغير', 'Zoom out') }, '−')
              )
            )
          )
        ),
        css:
          '.pt-mpsplit { display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: var(--space-3); min-block-size: 100%; padding: var(--space-4); background: var(--color-background);' +
          FONT +
          srCss('pt-mpsplit') +
          '.pt-mpsplit-bar { display: grid; gap: var(--space-2); }\n' +
          '.pt-mpsplit-find { display: flex; flex-wrap: wrap; gap: var(--space-2); }\n' +
          '.pt-mpsplit-field { flex: 1 1 200px; min-inline-size: 0; display: flex; align-items: center; gap: var(--space-2); min-block-size: 44px; padding-inline: var(--space-3); border: 1px solid var(--color-control-border); border-radius: var(--input-radius); background: var(--color-surface); }\n' +
          '.pt-mpsplit-icon { color: var(--color-muted-text); font-size: var(--font-size-lg); }\n' +
          '.pt-mpsplit-field input { flex: 1; min-inline-size: 0; border: 0; padding: 0; background: none; color: inherit; font: inherit; font-weight: 600; outline: none; }\n' +
          '.pt-mpsplit-seg { flex: none; display: inline-flex; padding: 3px; border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-on-surface) 7%, var(--color-background)); }\n' +
          '.pt-mpsplit-seg button { min-block-size: 38px; padding-inline: var(--space-4); border: 0; border-radius: var(--radius-full); background: none; color: var(--color-muted-text); font: inherit; font-weight: 600; }\n' +
          '.pt-mpsplit-seg button[aria-pressed="true"] { background: var(--color-surface); color: var(--color-on-surface); box-shadow: var(--shadow-sm); }\n' +
          '.pt-mpsplit-view { display: grid; grid-template-columns: 1fr 1fr; }\n' +
          '.pt-mpsplit-chips { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); }\n' +
          '.pt-mpsplit-chips ul { display: contents; list-style: none; }\n' +
          '.pt-mpsplit-filters { display: inline-flex; align-items: center; gap: var(--space-2); min-block-size: 36px; padding-inline: var(--space-3); border: 1px solid var(--color-control-border); border-radius: var(--button-radius); background: var(--color-surface); color: inherit; font: inherit; font-size: var(--font-size-sm); font-weight: 700; }\n' +
          '.pt-mpsplit-count { display: grid; place-items: center; min-inline-size: 20px; block-size: 20px; border-radius: var(--radius-full); background: var(--color-primary); color: var(--color-on-primary); font-family: var(--font-numerals); }\n' +
          '.pt-mpsplit-chip { min-block-size: 36px; padding-inline: var(--space-3); border: 1px solid color-mix(in srgb, var(--color-primary) 40%, var(--color-border)); border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-primary) 10%, var(--color-surface)); color: inherit; font: inherit; font-size: var(--font-size-sm); }\n' +
          '.pt-mpsplit-wipe { min-block-size: 36px; border: 0; background: none; color: var(--color-accent-text); font: inherit; font-size: var(--font-size-sm); font-weight: 600; }\n' +
          '.pt-mpsplit-tools { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2) var(--space-3); padding-block: var(--space-1); border-block-end: 1px solid var(--color-border); }\n' +
          '.pt-mpsplit-total { margin: 0; margin-inline-end: auto; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-mpsplit-total strong { color: var(--color-on-surface); font-family: var(--font-numerals); }\n' +
          '.pt-mpsplit-sort select { min-block-size: 36px; padding-inline: var(--space-2); border: 1px solid var(--color-control-border); border-radius: var(--input-radius); background: var(--color-surface); color: var(--color-on-surface); font: inherit; font-size: var(--font-size-sm); }\n' +
          '.pt-mpsplit-alert { min-block-size: 36px; padding-inline: var(--space-3); border: 0; border-radius: var(--button-radius); background: color-mix(in srgb, var(--color-primary) 12%, var(--color-surface)); color: var(--color-accent-text); font: inherit; font-size: var(--font-size-sm); font-weight: 700; }\n' +
          '.pt-mpsplit-body { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-4); }\n' +
          '.pt-mpsplit-cards { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--space-4); }\n' +
          '.pt-mpsplit-card { position: relative; overflow: hidden; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }\n' +
          '.pt-mpsplit-on { border-color: var(--color-primary); box-shadow: 0 0 0 1px var(--color-primary), var(--shadow-md); }\n' +
          '.pt-mpsplit-photo { position: relative; aspect-ratio: 16 / 9; }\n' +
          '.pt-mpsplit-tint-primary { background: linear-gradient(150deg, var(--color-primary-100), var(--color-primary-300)); }\n' +
          '.pt-mpsplit-tint-secondary { background: linear-gradient(150deg, var(--color-secondary-100), var(--color-secondary-300)); }\n' +
          '.pt-mpsplit-tint-neutral { background: linear-gradient(150deg, var(--color-neutral-100), var(--color-neutral-300)); }\n' +
          '.pt-mpsplit-pics { position: absolute; inset-block-end: var(--space-2); inset-inline-end: var(--space-2); padding: 2px var(--space-2); border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-neutral-950) 60%, transparent); color: var(--color-neutral-50); font-size: var(--font-size-sm); font-family: var(--font-numerals); direction: ltr; }\n' +
          '.pt-mpsplit-onmap { position: absolute; inset-block-start: var(--space-2); inset-inline-start: var(--space-2); padding: 2px var(--space-2); border-radius: var(--radius-full); background: var(--color-primary); color: var(--color-on-primary); font-size: var(--font-size-sm); font-weight: 700; }\n' +
          '.pt-mpsplit-save { position: absolute; inset-block-start: var(--space-2); inset-inline-end: var(--space-2); inline-size: 40px; block-size: 40px; border: 0; border-radius: var(--radius-full); background: var(--color-surface); color: var(--color-on-surface); font-size: var(--font-size-lg); line-height: 1; box-shadow: var(--shadow-sm); }\n' +
          '.pt-mpsplit-save[aria-pressed="true"] { color: var(--color-danger); }\n' +
          '.pt-mpsplit-info { display: grid; gap: var(--space-1); padding: var(--space-3) var(--space-4) var(--space-4); }\n' +
          '.pt-mpsplit-price { margin: 0; display: flex; flex-wrap: wrap; align-items: baseline; gap: 0 var(--space-1); font-family: var(--font-numerals); }\n' +
          '.pt-mpsplit-price strong { font-size: var(--font-size-xl); }\n' +
          '.pt-mpsplit-price > span { font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-mpsplit-price .pt-mpsplit-pay { margin-inline-start: auto; padding: 0 var(--space-2); border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-secondary) 14%, var(--color-surface)); color: var(--color-on-surface); }\n' +
          '.pt-mpsplit-type { margin: 0; font-size: var(--font-size-base); }\n' +
          '.pt-mpsplit-type a { color: inherit; text-decoration: none; }\n' +
          '.pt-mpsplit-specs { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; gap: var(--space-1) var(--space-3); font-size: var(--font-size-sm); font-family: var(--font-numerals); }\n' +
          '.pt-mpsplit-specs li + li::before { content: "·"; margin-inline-end: var(--space-3); color: var(--color-muted-text); }\n' +
          '.pt-mpsplit-where { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-mpsplit-more { display: grid; justify-items: center; gap: var(--space-2); padding-block: var(--space-4); }\n' +
          '.pt-mpsplit-more p { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); font-family: var(--font-numerals); }\n' +
          '.pt-mpsplit-more button { min-block-size: 44px; padding-inline: var(--space-6); border: 1px solid var(--color-control-border); border-radius: var(--button-radius); background: var(--color-surface); color: var(--color-on-surface); font: inherit; font-weight: 700; }\n' +
          '.pt-mpsplit-map { display: none; position: relative; overflow: hidden; border-radius: var(--radius-lg); border: 1px solid var(--color-border); }\n' +
          drawingCss('pt-mpsplit', SPLIT_NAME_AT) +
          pinCss(
            'pt-mpsplit',
            SPLIT_PINS.map(function (p) {
              return p.at;
            }).concat(
              SPLIT_GROUPS.map(function (g) {
                return g.at;
              })
            )
          ) +
          '.pt-mpsplit-group { position: absolute; z-index: 1; translate: -50% -50%; inline-size: 44px; block-size: 44px; border: 4px solid color-mix(in srgb, var(--color-secondary) 35%, var(--color-surface)); border-radius: var(--radius-full); background: var(--color-secondary); color: var(--color-on-secondary); font: inherit; font-weight: 700; font-family: var(--font-numerals); box-shadow: var(--shadow-md); }\n' +
          '[dir="rtl"] .pt-mpsplit-group, .pt-mpsplit:dir(rtl) .pt-mpsplit-group { translate: 50% -50%; }\n' +
          '.pt-mpsplit-area-key { position: absolute; z-index: 3; inset-block-start: var(--space-3); inset-inline: 0; margin-inline: auto; inline-size: max-content; min-block-size: 40px; padding-inline: var(--space-4); border: 0; border-radius: var(--button-radius); background: var(--color-on-surface); color: var(--color-surface); font: inherit; font-size: var(--font-size-sm); font-weight: 700; box-shadow: var(--shadow-md); }\n' +
          '.pt-mpsplit-pop { position: absolute; z-index: 3; inset-block-start: calc(42% + var(--space-3)); inset-inline-start: calc(48% - 145px); inline-size: 290px; display: flex; gap: var(--space-3); padding: var(--space-2); border-radius: var(--radius-lg); background: var(--color-surface); color: inherit; text-decoration: none; box-shadow: var(--shadow-lg); }\n' +
          '.pt-mpsplit-popimg { flex: none; inline-size: 72px; block-size: 64px; border-radius: var(--radius-md); }\n' +
          '.pt-mpsplit-poptext { display: grid; align-content: center; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-mpsplit-poptext strong { color: var(--color-on-surface); font-size: var(--font-size-base); font-family: var(--font-numerals); }\n' +
          '.pt-mpsplit-zoom { position: absolute; z-index: 3; inset-block-end: var(--space-3); inset-inline-end: var(--space-3); display: grid; overflow: hidden; border-radius: var(--radius-md); background: var(--color-surface); box-shadow: var(--shadow-md); }\n' +
          '.pt-mpsplit-zoom button { inline-size: 40px; block-size: 40px; border: 0; background: none; color: var(--color-on-surface); font: inherit; font-size: var(--font-size-lg); }\n' +
          '.pt-mpsplit-zoom button + button { border-block-start: 1px solid var(--color-border); }\n' +
          '@media (min-width: 768px) {\n' +
          '  .pt-mpsplit { padding: var(--space-4) var(--space-5); }\n' +
          '  .pt-mpsplit-bar { grid-template-columns: minmax(0, 640px); }\n' +
          '  .pt-mpsplit-view { display: none; }\n' +
          '  .pt-mpsplit-body { grid-template-columns: 420px minmax(0, 1fr); align-items: start; gap: var(--space-5); }\n' +
          '  .pt-mpsplit-map { display: block; position: sticky; inset-block-start: var(--space-4); block-size: 640px; }\n' +
          '}'
      },
      {
        id: 'sheet',
        name: both('خريطة وورقة بالقائمة', 'A map with a sheet'),
        fit: both(
          'لأماكن قليلة تُختار بقربها: فروع مطعم أو متجر، مراكز خدمة، صرافات',
          'For a few places chosen by how near they are: a restaurant’s or a shop’s branches, service centres, cash machines'
        ),
        layout: both(
          [
            'الخريطة تملأ الشاشة، وفوقها في الأعلى حقل «ابحث عن حي أو فرع»، وزر «موقعي» الدائري في زاويتها السفلى؛ على الخريطة دبوس باسم كل فرع، والمحدد بلون الأساسي، ونقطة زرقاء محاطة بحلقة لموقعك.',
            'من أسفل الشاشة تصعد ورقة بلون السطح بزوايا علوية مستديرة ومقبض سحب تغطي نحو نصف الشاشة، تُسحب لأعلى لتملأها: فيها العنوان وعدد الفروع، ومبدّل «الأقرب» و«حسب الحي».',
            'الفروع بالترتيب الأقرب أولًا حين يُسمح بالموقع، وحسب الحي بعناوين الأحياء حين لا يُسمح؛ الفرع المحدد على الخريطة بإطار بلون الأساسي.',
            'كل فرع: الاسم بخط عريض والمسافة في نهاية السطر، ثم الشارع والحي، ثم الحالة بنقطة ملوّنة وكلمة («مفتوح الآن»، «يغلق قريبًا»، «مغلق الآن») وساعات اليوم، ثم الخدمات شارات صغيرة (جلسات داخلية، قسم للعائلات، استلام من السيارة، توصيل).',
            'آخر الفرع صفان من الأزرار: «اطلب من هنا» بلون الأساسي (أو «اطلب لوقت لاحق» للمغلق) و«احجز هنا» بإطار، ثم «الاتجاهات» (يفتح تطبيق الخرائط) و«اتصال».',
            'من 768px: الورقة لوحة جانبية في جهة البداية بعرض نحو 400px بكامل الارتفاع دون مقبض، والخريطة تملأ الباقي.'
          ],
          [
            'The map fills the screen, with an «Search for a district or a branch» field over its top and a round «My location» key in its lower corner; on the map a pin named for each branch, the selected one in the primary colour, and a blue dot with a ring for where you are.',
            'From the foot of the screen a sheet in the surface colour rises with rounded top corners and a drag handle, covering about half the screen and dragged up to fill it: it holds the heading and the number of branches, and a «Nearest» / «By district» switch.',
            'The branches come nearest first when location is allowed, and by district under district headings when it is not; the branch selected on the map has a primary border.',
            'Each branch: the name in bold and the distance at the end of its line, then the street and district, then the state as a coloured dot and a word («Open now», «Closing soon», «Closed now») with today’s hours, then the services as small chips (indoor seating, family section, car pickup, delivery).',
            'The foot of a branch is two rows of keys: «Order from here» in the primary colour (or «Order for later» when closed) and an outlined «Book here», then «Directions» (it opens the maps app) and «Call».',
            'From 768px: the sheet becomes a side panel at the inline start, about 400px wide, at full height and without a handle, and the map fills the rest.'
          ]
        ),
        tree: h(
          'main.pt-mpsheet',
          h(
            'section.pt-mpsheet-map',
            { 'aria-label': both('خريطة الفروع', 'Branches map') },
            drawing(
              'pt-mpsheet',
              both(
                'خريطة الرياض وعليها الفروع: الملقا والنخيل والعليا والصحافة، وموقعك قرب فرع الملقا',
                'Map of Riyadh with the branches: Al Malqa, Al Nakheel, Al Olaya and Al Sahafa, and you near Al Malqa'
              ),
              SHEET_NAMES
            ),
            h(
              'form.pt-mpsheet-find',
              { role: 'search' },
              h(
                'label.pt-mpsheet-sr',
                { for: 'pt-mpsheet-q' },
                both('ابحث عن حي أو فرع', 'Search for a district or a branch')
              ),
              h('span.pt-mpsheet-icon', { 'aria-hidden': 'true' }, '⌕'),
              h('input', {
                id: 'pt-mpsheet-q',
                type: 'search',
                placeholder: both('ابحث عن حي أو فرع', 'Search for a district or a branch')
              })
            ),
            h('span.pt-mpsheet-me', { 'aria-hidden': 'true' }),
            SHEET_PINS.map(function (p, i) {
              return h(
                'button.pt-mpsheet-pin.pt-mpsheet-at-' + (i + 1),
                { type: 'button', 'aria-pressed': p.on ? 'true' : 'false' },
                p.label
              );
            }),
            h(
              'button.pt-mpsheet-locate',
              { type: 'button', 'aria-label': both('اذهب إلى موقعي', 'Go to my location') },
              '◎'
            )
          ),
          h(
            'section.pt-mpsheet-sheet',
            { 'aria-labelledby': 'pt-mpsheet-title' },
            h('span.pt-mpsheet-handle', { 'aria-hidden': 'true' }),
            h(
              'header.pt-mpsheet-head',
              h(
                'div',
                h('h1', { id: 'pt-mpsheet-title' }, both('فروعنا في الرياض', 'Our branches in Riyadh')),
                h('p', both('7 فروع · الأقرب إليك أولًا', '7 branches · nearest to you first'))
              ),
              h(
                'div.pt-mpsheet-seg',
                { role: 'group', 'aria-label': both('ترتيب الفروع', 'Order of branches') },
                h('button', { type: 'button', 'aria-pressed': 'true' }, both('الأقرب', 'Nearest')),
                h('button', { type: 'button', 'aria-pressed': 'false' }, both('حسب الحي', 'By district'))
              )
            ),
            h('ul.pt-mpsheet-list', BRANCHES.map(branch))
          )
        ),
        css:
          '.pt-mpsheet { position: relative; display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; min-block-size: 100%; background: var(--color-background);' +
          FONT +
          srCss('pt-mpsheet') +
          '.pt-mpsheet-map { position: relative; block-size: 360px; overflow: hidden; }\n' +
          drawingCss('pt-mpsheet', SHEET_NAME_AT) +
          pinCss(
            'pt-mpsheet',
            SHEET_PINS.map(function (p) {
              return p.at;
            })
          ) +
          '.pt-mpsheet-pin { font-family: var(--font-body); }\n' +
          '.pt-mpsheet-find { position: absolute; z-index: 3; inset-block-start: var(--space-3); inset-inline: var(--space-4); display: flex; align-items: center; gap: var(--space-2); min-block-size: 44px; padding-inline: var(--space-3); border-radius: var(--radius-full); background: var(--color-surface); box-shadow: var(--shadow-md); }\n' +
          '.pt-mpsheet-icon { color: var(--color-muted-text); font-size: var(--font-size-lg); }\n' +
          '.pt-mpsheet-find input { flex: 1; min-inline-size: 0; border: 0; padding: 0; background: none; color: inherit; font: inherit; outline: none; }\n' +
          '.pt-mpsheet-me { position: absolute; z-index: 1; inset-block-start: 52%; inset-inline-start: 50%; inline-size: 16px; block-size: 16px; margin: -8px; box-sizing: border-box; border: 3px solid var(--color-surface); border-radius: var(--radius-full); background: var(--color-info); box-shadow: 0 0 0 8px color-mix(in srgb, var(--color-info) 22%, transparent); }\n' +
          '.pt-mpsheet-locate { position: absolute; z-index: 3; inset-block-end: var(--space-8); inset-inline-end: var(--space-4); inline-size: 44px; block-size: 44px; border: 0; border-radius: var(--radius-full); background: var(--color-surface); color: var(--color-accent-text); font: inherit; font-size: var(--font-size-lg); box-shadow: var(--shadow-md); }\n' +
          '.pt-mpsheet-sheet { position: relative; z-index: 4; margin-block-start: calc(-1 * var(--space-5)); display: grid; align-content: start; gap: var(--space-3); padding: var(--space-2) var(--space-4) var(--space-5); background: var(--color-surface); border-start-start-radius: var(--radius-lg); border-start-end-radius: var(--radius-lg); box-shadow: var(--shadow-lg); }\n' +
          '.pt-mpsheet-handle { justify-self: center; inline-size: 40px; block-size: 5px; border-radius: var(--radius-full); background: var(--color-border); }\n' +
          '.pt-mpsheet-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-2) var(--space-3); }\n' +
          '.pt-mpsheet-head h1 { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-lg); }\n' +
          '.pt-mpsheet-head p { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-mpsheet-seg { display: inline-flex; padding: 3px; border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-on-surface) 7%, var(--color-surface)); }\n' +
          '.pt-mpsheet-seg button { min-block-size: 34px; padding-inline: var(--space-3); border: 0; border-radius: var(--radius-full); background: none; color: var(--color-muted-text); font: inherit; font-size: var(--font-size-sm); font-weight: 600; }\n' +
          '.pt-mpsheet-seg button[aria-pressed="true"] { background: var(--color-surface); color: var(--color-on-surface); box-shadow: var(--shadow-sm); }\n' +
          '.pt-mpsheet-list { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--space-3); }\n' +
          '.pt-mpsheet-branch article { display: grid; gap: var(--space-2); padding: var(--space-4); border: 1px solid var(--color-border); border-radius: var(--radius-lg); background: var(--color-surface); }\n' +
          '.pt-mpsheet-on article { border-color: var(--color-primary); box-shadow: 0 0 0 1px var(--color-primary); }\n' +
          '.pt-mpsheet-top { display: flex; align-items: baseline; justify-content: space-between; gap: var(--space-3); }\n' +
          '.pt-mpsheet-top h2 { margin: 0; font-size: var(--font-size-lg); font-family: var(--font-heading); }\n' +
          '.pt-mpsheet-far { flex: none; font-size: var(--font-size-sm); font-weight: 700; font-family: var(--font-numerals); color: var(--color-muted-text); }\n' +
          '.pt-mpsheet-addr { margin: calc(-1 * var(--space-1)) 0 0; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-mpsheet-when { margin: 0; display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-1) var(--space-2); font-size: var(--font-size-sm); font-family: var(--font-numerals); }\n' +
          '.pt-mpsheet-state { display: inline-flex; align-items: center; gap: var(--space-1); font-weight: 700; font-family: var(--font-body); }\n' +
          '.pt-mpsheet-state::before { content: ""; inline-size: 8px; block-size: 8px; border-radius: var(--radius-full); background: currentColor; }\n' +
          Object.keys(STATE_COLOUR)
            .map(function (k) {
              return '.pt-mpsheet-is-' + k + ' { color: var(--color-' + STATE_COLOUR[k] + '); }\n';
            })
            .join('') +
          '.pt-mpsheet-services { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; gap: var(--space-1); }\n' +
          '.pt-mpsheet-services li { padding: 2px var(--space-2); border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-on-surface) 6%, var(--color-surface)); font-size: var(--font-size-sm); }\n' +
          '.pt-mpsheet-keys { display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-2); margin-block-start: var(--space-1); }\n' +
          '.pt-mpsheet-order, .pt-mpsheet-book { min-block-size: 44px; border-radius: var(--button-radius); font: inherit; font-weight: 700; }\n' +
          '.pt-mpsheet-order { border: 0; background: var(--color-primary); color: var(--color-on-primary); }\n' +
          '.pt-mpsheet-book { border: 1px solid var(--color-control-border); background: var(--color-surface); color: var(--color-on-surface); }\n' +
          '.pt-mpsheet-link { display: inline-flex; align-items: center; justify-content: center; min-block-size: 40px; border-radius: var(--button-radius); background: color-mix(in srgb, var(--color-primary) 8%, var(--color-surface)); color: var(--color-accent-text); font-size: var(--font-size-sm); font-weight: 700; text-decoration: none; }\n' +
          '@media (min-width: 768px) {\n' +
          '  .pt-mpsheet { grid-template-columns: 400px minmax(0, 1fr); }\n' +
          '  .pt-mpsheet-map { grid-column: 2; grid-row: 1; block-size: auto; min-block-size: 640px; }\n' +
          '  .pt-mpsheet-sheet { grid-column: 1; grid-row: 1; margin: 0; padding: var(--space-5); border-radius: 0; box-shadow: none; border-inline-end: 1px solid var(--color-border); }\n' +
          '  .pt-mpsheet-handle { display: none; }\n' +
          '  .pt-mpsheet-find { inset-inline: var(--space-5) auto; inline-size: 360px; }\n' +
          '  .pt-mpsheet-locate { inset-block-end: var(--space-5); inset-inline-end: var(--space-5); }\n' +
          '}'
      },
      {
        id: 'pin',
        name: both('دبوس ونموذج', 'A pin and a form'),
        fit: both(
          'لاختيار مكان واحد بدقة: عنوان توصيل، موقع زيارة، مكان استلام',
          'For choosing one place precisely: a delivery address, a visit location, a pickup spot'
        ),
        layout: both(
          [
            'في الأعلى زر رجوع والعنوان، ثم «عناويني المحفوظة»: صفوف اختيار (المنزل، العمل، أخرى) لكل منها حرف في مربع والاسم والعنوان في سطر، والمختار بإطار بلون الأساسي وشارة «✓ التوصيل إليه»؛ تحتها زر «+ أضف عنوانًا» يفتح ما يليه.',
            'ثم الخريطة بعرض الشاشة وبارتفاع نحو 260px: دبوس ثابت في وسطها فوقه فقاعة «التوصيل هنا» وتتحرك الخريطة تحته، وسطر إرشاد في أعلاها «حرّك الخريطة ليقع الدبوس على مدخل المبنى»، وزر «استخدم موقعي» في زاويتها السفلى.',
            'تحت الخريطة الحي والمدينة والرمز البريدي كما قرأها الدبوس، ثم النموذج: نوع العنوان (المنزل، العمل، أخرى) أزرارًا مستديرة، ثم الحي والشارع، ثم رقم المبنى والدور أو الشقة متجاورين، ثم «ملاحظة للمندوب»، ثم «العنوان الوطني المختصر» حين تكون الخدمة مفعّلة (4 أحرف ثم 4 أرقام).',
            'الحقل الناقص بإطار بلون الخطر وتحته رسالة تبدأ بعلامة ! تقول ما المطلوب؛ «احفظ» يفحص الحقول قبل الحفظ وينقل التركيز إلى أول حقل ناقص.',
            'في الأسفل مربع «اجعله عنوان التوصيل الافتراضي» ثم زر «احفظ العنوان» بعرض الشاشة ثابتًا في أسفلها على الجوال.',
            'من 768px: العناوين المحفوظة في صف بعرض الصفحة، وتحتها الخريطة في جهة البداية (ثابتة أثناء التمرير، بارتفاع نحو 460px) والنموذج بجانبها بعرض نحو 440px.'
          ],
          [
            'At the top a back key and the heading, then «My saved addresses»: choice rows (home, work, other), each with a letter in a square and the name and address on a line, the chosen one with a primary border and a «✓ Delivering here» badge; under them an «+ Add an address» key that opens what follows.',
            'Then the map across the screen, about 260px tall: a fixed pin in its centre with a «Deliver here» bubble over it while the map moves beneath it, a guide line at its top, «Move the map so the pin sits on the building’s door», and a «Use my location» key in its lower corner.',
            'Under the map the district, city and postcode as the pin read them, then the form: the address kind (home, work, other) as round keys, then district and street, then the building number and the floor or flat side by side, then «A note for the courier», then «Short national address» when the service is on (4 letters, then 4 digits).',
            'A missing field has a border in the danger colour and under it a message starting with a ! mark that says what is needed; «Save» checks the fields before saving and moves the focus to the first missing one.',
            'At the foot a «Make it my default delivery address» box, then a «Save address» key across the screen, fixed to its foot on a phone.',
            'From 768px: the saved addresses in a row across the page, and under them the map at the inline start (staying in place while scrolling, about 460px tall) with the form beside it, about 440px wide.'
          ]
        ),
        tree: h(
          'main.pt-mppin',
          h(
            'header.pt-mppin-head',
            h('button.pt-mppin-back', { type: 'button', 'aria-label': both('رجوع', 'Back') }, '‹'),
            h('h1', both('عناوين التوصيل', 'Delivery addresses'))
          ),
          h(
            'section.pt-mppin-saved',
            { 'aria-labelledby': 'pt-mppin-savedhead' },
            h('h2', { id: 'pt-mppin-savedhead' }, both('عناويني المحفوظة', 'My saved addresses')),
            h(
              'div.pt-mppin-addrs',
              { role: 'radiogroup', 'aria-labelledby': 'pt-mppin-savedhead' },
              SAVED.map(function (a, i) {
                return h(
                  'label.pt-mppin-addr',
                  h(
                    'input',
                    a.on
                      ? { type: 'radio', name: 'pt-mppin-addr', checked: '' }
                      : { type: 'radio', name: 'pt-mppin-addr' }
                  ),
                  h('span.pt-mppin-mark', { 'aria-hidden': 'true' }, a.mark),
                  h('span.pt-mppin-text', h('strong', a.kind), h('span', a.line)),
                  a.on ? h('span.pt-mppin-chosen', both('✓ التوصيل إليه', '✓ Delivering here')) : null
                );
              })
            ),
            h(
              'button.pt-mppin-add',
              { type: 'button', 'aria-expanded': 'true', 'aria-controls': 'pt-mppin-new' },
              both('+ أضف عنوانًا', '+ Add an address')
            )
          ),
          h(
            'section.pt-mppin-new',
            { id: 'pt-mppin-new', 'aria-labelledby': 'pt-mppin-newhead' },
            h('h2', { id: 'pt-mppin-newhead' }, both('عنوان جديد', 'A new address')),
            h(
              'div.pt-mppin-where',
              h(
                'div.pt-mppin-map',
                drawing(
                  'pt-mppin',
                  both(
                    'خريطة حي النرجس في الرياض، والدبوس في وسطها على مكان التوصيل',
                    'Map of Al Narjis in Riyadh, with the pin in its centre on the delivery spot'
                  ),
                  [both('النرجس', 'AL NARJIS'), both('الياسمين', 'AL YASMIN')]
                ),
                h(
                  'p.pt-mppin-hint',
                  both('حرّك الخريطة ليقع الدبوس على مدخل المبنى', 'Move the map so the pin sits on the building’s door')
                ),
                h(
                  'span.pt-mppin-pin',
                  { 'aria-hidden': 'true' },
                  h('span.pt-mppin-bubble', h('span', both('التوصيل هنا', 'Deliver here'))),
                  h('span.pt-mppin-drop')
                ),
                h(
                  'button.pt-mppin-locate',
                  { type: 'button' },
                  h('span', { 'aria-hidden': 'true' }, '◎ '),
                  both('استخدم موقعي', 'Use my location')
                )
              ),
              h(
                'p.pt-mppin-place',
                h('strong', both('حي النرجس، الرياض 13327', 'Al Narjis, Riyadh 13327')),
                h('span', both('دقة الموقع: 5 م', 'Accuracy: 5 m'))
              )
            ),
            h(
              'form.pt-mppin-form',
              { novalidate: '' },
              h(
                'fieldset.pt-mppin-kind',
                h('legend', both('نوع العنوان', 'Address kind')),
                h('label', h('input', { type: 'radio', name: 'pt-mppin-kind' }), h('span', both('المنزل', 'Home'))),
                h('label', h('input', { type: 'radio', name: 'pt-mppin-kind' }), h('span', both('العمل', 'Work'))),
                h(
                  'label',
                  h('input', { type: 'radio', name: 'pt-mppin-kind', checked: '' }),
                  h('span', both('أخرى', 'Other'))
                )
              ),
              h(
                'div.pt-mppin-pair',
                field('pt-mppin', 'pt-mppin-district', both('الحي', 'District'), {
                  value: both('النرجس', 'Al Narjis')
                }),
                field('pt-mppin', 'pt-mppin-street', both('الشارع', 'Street'), {
                  value: both('شارع عثمان بن عفان', 'Othman Bin Affan St')
                })
              ),
              h(
                'div.pt-mppin-pair',
                field(
                  'pt-mppin',
                  'pt-mppin-building',
                  both('رقم المبنى', 'Building number'),
                  { inputmode: 'numeric', 'aria-invalid': 'true', 'aria-describedby': 'pt-mppin-building-err' },
                  h(
                    'p.pt-mppin-error',
                    { id: 'pt-mppin-building-err' },
                    both('اكتب رقم المبنى، 4 أرقام', 'Enter the building number, 4 digits')
                  )
                ),
                field('pt-mppin', 'pt-mppin-flat', both('الدور أو الشقة', 'Floor or flat'), {
                  value: both('الدور 2، شقة 6', 'Floor 2, flat 6')
                })
              ),
              h(
                'div.pt-mppin-field',
                h(
                  'label',
                  { for: 'pt-mppin-note' },
                  both('ملاحظة للمندوب (اختياري)', 'A note for the courier (optional)')
                ),
                h(
                  'textarea',
                  { id: 'pt-mppin-note', rows: '2' },
                  both('البوابة الجانبية، اتصل عند الوصول', 'The side gate; call when you arrive')
                )
              ),
              field(
                'pt-mppin',
                'pt-mppin-national',
                both('العنوان الوطني المختصر (اختياري)', 'Short national address (optional)'),
                {
                  placeholder: both('مثل RRRD2929', 'e.g. RRRD2929'),
                  dir: 'ltr',
                  'aria-describedby': 'pt-mppin-national-hint'
                },
                h(
                  'p.pt-mppin-help',
                  { id: 'pt-mppin-national-hint' },
                  both('4 أحرف ثم 4 أرقام', '4 letters, then 4 digits')
                )
              ),
              h(
                'label.pt-mppin-default',
                h('input', { type: 'checkbox' }),
                h('span', both('اجعله عنوان التوصيل الافتراضي', 'Make it my default delivery address'))
              ),
              h(
                'div.pt-mppin-foot',
                h('button.pt-mppin-save', { type: 'submit' }, both('احفظ العنوان', 'Save address'))
              )
            )
          )
        ),
        css:
          '.pt-mppin { display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: var(--space-4); min-block-size: 100%; padding: var(--space-4) var(--space-4) 0; background: var(--color-background);' +
          FONT +
          '.pt-mppin-head { display: flex; align-items: center; gap: var(--space-2); }\n' +
          '.pt-mppin-head h1 { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-xl); }\n' +
          '.pt-mppin-back { flex: none; inline-size: 40px; block-size: 40px; border: 0; border-radius: var(--radius-full); background: var(--color-surface); color: var(--color-on-surface); font: inherit; font-size: var(--font-size-xl); line-height: 1; box-shadow: var(--shadow-sm); }\n' +
          '.pt-mppin h2 { margin: 0; font-size: var(--font-size-base); font-family: var(--font-heading); }\n' +
          '.pt-mppin-saved { display: grid; gap: var(--space-2); }\n' +
          '.pt-mppin-addrs { display: grid; gap: var(--space-2); }\n' +
          '.pt-mppin-addr { position: relative; display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2) var(--space-3); padding: var(--space-3); border: 1px solid var(--color-border); border-radius: var(--radius-lg); background: var(--color-surface); cursor: pointer; }\n' +
          '.pt-mppin-addr:has(input:checked) { border-color: var(--color-primary); box-shadow: 0 0 0 1px var(--color-primary); }\n' +
          '.pt-mppin-addr input { margin: 0; inline-size: 18px; block-size: 18px; accent-color: var(--color-primary); }\n' +
          '.pt-mppin-mark { flex: none; inline-size: 36px; block-size: 36px; display: grid; place-items: center; border-radius: var(--radius-md); background: color-mix(in srgb, var(--color-primary) 12%, var(--color-surface)); color: var(--color-accent-text); font-weight: 700; }\n' +
          '.pt-mppin-text { flex: 1 1 160px; min-inline-size: 0; display: grid; }\n' +
          '.pt-mppin-text span { font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-mppin-chosen { padding: 2px var(--space-2); border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-success) 16%, var(--color-surface)); font-size: var(--font-size-sm); font-weight: 700; }\n' +
          '.pt-mppin-add { justify-self: start; min-block-size: 40px; padding-inline: var(--space-1); border: 0; background: none; color: var(--color-accent-text); font: inherit; font-weight: 700; }\n' +
          '.pt-mppin-new { display: grid; gap: var(--space-3); padding-block-start: var(--space-3); border-block-start: 1px solid var(--color-border); }\n' +
          '.pt-mppin-where { display: grid; gap: var(--space-2); }\n' +
          '.pt-mppin-map { position: relative; block-size: 260px; overflow: hidden; border-radius: var(--radius-lg); border: 1px solid var(--color-border); }\n' +
          drawingCss('pt-mppin', [
            [62, 18],
            [14, 58]
          ]) +
          '.pt-mppin-hint { position: absolute; z-index: 2; inset-block-start: var(--space-2); inset-inline: var(--space-2); margin: 0; padding: var(--space-1) var(--space-3); border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-neutral-950) 70%, transparent); color: var(--color-neutral-50); font-size: var(--font-size-sm); text-align: center; }\n' +
          '.pt-mppin-pin { position: absolute; z-index: 2; inset-block-start: 50%; inset-inline-start: 50%; inline-size: 28px; block-size: 40px; margin-block-start: -40px; margin-inline-start: -14px; }\n' +
          '.pt-mppin-drop { position: absolute; inset-block-start: 0; inset-inline-start: 0; inline-size: 28px; block-size: 28px; border-radius: 50% 50% 50% 0; rotate: -45deg; background: var(--color-primary); box-shadow: var(--shadow-md); }\n' +
          '.pt-mppin-drop::before { content: ""; position: absolute; inset: 8px; border-radius: var(--radius-full); background: var(--color-surface); }\n' +
          '.pt-mppin-pin::after { content: ""; position: absolute; inset-block-end: -3px; inset-inline-start: 9px; inline-size: 10px; block-size: 5px; border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-neutral-950) 30%, transparent); }\n' +
          '.pt-mppin-bubble { position: absolute; inset-block-end: calc(100% + var(--space-1)); inset-inline: -80px; text-align: center; }\n' +
          '.pt-mppin-bubble span { display: inline-block; padding: var(--space-1) var(--space-3); border-radius: var(--radius-full); background: var(--color-on-surface); color: var(--color-surface); font-size: var(--font-size-sm); font-weight: 700; white-space: nowrap; box-shadow: var(--shadow-md); }\n' +
          '.pt-mppin-locate { position: absolute; z-index: 2; inset-block-end: var(--space-3); inset-inline-end: var(--space-3); min-block-size: 40px; padding-inline: var(--space-3); border: 0; border-radius: var(--button-radius); background: var(--color-surface); color: var(--color-accent-text); font: inherit; font-size: var(--font-size-sm); font-weight: 700; box-shadow: var(--shadow-md); }\n' +
          '.pt-mppin-place { margin: 0; display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 0 var(--space-3); font-family: var(--font-numerals); }\n' +
          '.pt-mppin-place span { font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-mppin-form { display: grid; gap: var(--space-3); }\n' +
          '.pt-mppin-kind { display: flex; flex-wrap: wrap; gap: var(--space-2); margin: 0; padding: 0; border: 0; }\n' +
          '.pt-mppin-kind legend { margin-block-end: var(--space-2); padding: 0; font-size: var(--font-size-sm); font-weight: 600; }\n' +
          '.pt-mppin-kind label { position: relative; }\n' +
          '.pt-mppin-kind input { position: absolute; opacity: 0; inset: 0; margin: 0; }\n' +
          '.pt-mppin-kind span { display: inline-flex; align-items: center; min-block-size: 40px; padding-inline: var(--space-4); border: 1px solid var(--color-control-border); border-radius: var(--radius-full); background: var(--color-surface); font-size: var(--font-size-sm); }\n' +
          '.pt-mppin-kind input:checked + span { border-color: var(--color-primary); background: var(--color-primary); color: var(--color-on-primary); font-weight: 700; }\n' +
          '.pt-mppin-kind input:checked + span::before { content: "✓ "; white-space: pre; }\n' +
          '.pt-mppin-pair { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-3); align-items: start; }\n' +
          '.pt-mppin-field { display: grid; gap: var(--space-1); min-inline-size: 0; }\n' +
          '.pt-mppin-field label { font-size: var(--font-size-sm); font-weight: 600; }\n' +
          '.pt-mppin-field input, .pt-mppin-field textarea { box-sizing: border-box; inline-size: 100%; min-block-size: 44px; padding: var(--space-2) var(--space-3); border: 1px solid var(--color-control-border); border-radius: var(--input-radius); background: var(--color-surface); color: var(--color-on-surface); font: inherit; resize: vertical; }\n' +
          '.pt-mppin-field input[dir="ltr"] { text-align: start; font-family: var(--font-numerals); letter-spacing: 0.08em; }\n' +
          '.pt-mppin-field input[aria-invalid="true"] { border: 2px solid var(--color-danger); }\n' +
          '.pt-mppin-error { margin: 0; font-size: var(--font-size-sm); color: var(--color-danger); font-weight: 600; }\n' +
          '.pt-mppin-error::before { content: "! "; font-weight: 700; }\n' +
          '.pt-mppin-help { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-mppin-default { display: flex; align-items: center; gap: var(--space-2); min-block-size: 40px; font-size: var(--font-size-sm); }\n' +
          '.pt-mppin-default input { margin: 0; inline-size: 18px; block-size: 18px; accent-color: var(--color-primary); }\n' +
          '.pt-mppin-foot { position: sticky; inset-block-end: 0; z-index: 3; margin-inline: calc(-1 * var(--space-4)); padding: var(--space-3) var(--space-4); background: var(--color-surface); border-block-start: 1px solid var(--color-border); }\n' +
          '.pt-mppin-save { inline-size: 100%; min-block-size: 50px; border: 0; border-radius: var(--button-radius); background: var(--color-primary); color: var(--color-on-primary); font: inherit; font-size: var(--font-size-lg); font-weight: 700; }\n' +
          '@media (min-width: 768px) {\n' +
          '  .pt-mppin { padding: var(--space-6); gap: var(--space-5); }\n' +
          '  .pt-mppin-head h1 { font-size: var(--font-size-2xl); }\n' +
          '  .pt-mppin-addrs { grid-template-columns: repeat(2, minmax(0, 1fr)); }\n' +
          '  .pt-mppin-new { grid-template-columns: minmax(0, 1fr) 440px; align-items: start; column-gap: var(--space-6); }\n' +
          '  .pt-mppin-new h2 { grid-column: 1 / -1; }\n' +
          '  .pt-mppin-where { position: sticky; inset-block-start: var(--space-4); }\n' +
          '  .pt-mppin-map { block-size: 460px; }\n' +
          '  .pt-mppin-foot { position: static; margin: 0; padding: 0; background: none; border: 0; }\n' +
          '}'
      }
    ]
  };
});
