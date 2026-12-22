/*
 * Pattern «Ratings and reviews» (catalog plan, phase 3, batch 3, 2026-12-08): what customers think, shown and asked
 * for: a product's or a place's reviews with their summary, rating an order after it arrives, a studio's wall of
 * client words. Three forms: the summary and the reviews, write a review, a testimonials wall. Each form is its markup
 * (a tree that js/core/patterns.js draws and writes out), its CSS in the identity's variables and its layout in words.
 * Small screens first; the second layout starts at 768px.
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
  var FIVE = '★★★★★';
  // Stars: five dim ones with the lit part laid over them (its width the share of 5), and the score in words for a
  // screen reader; the score is never the colour alone.
  function stars(c, score) {
    var n = String(score);
    return h(
      'span.' + c + '-stars',
      { role: 'img', 'aria-label': both(n + ' من 5 نجوم', n + ' out of 5 stars') },
      h('span.' + c + '-stars-off', { 'aria-hidden': 'true' }, FIVE),
      h(
        'span.' + c + '-stars-on',
        { 'aria-hidden': 'true', style: 'inline-size: ' + Math.round((score / 5) * 100) + '%' },
        FIVE
      )
    );
  }
  function starsCss(c) {
    return (
      '.' +
      c +
      '-stars { position: relative; display: inline-block; flex: none; justify-self: start; inline-size: fit-content; line-height: 1; letter-spacing: 2px; white-space: nowrap; }\n' +
      '.' +
      c +
      '-stars-off { color: color-mix(in srgb, var(--color-on-surface) 18%, transparent); }\n' +
      '.' +
      c +
      '-stars-on { position: absolute; inset-block-start: 0; inset-inline-start: 0; overflow: hidden; color: var(--color-warning); }\n'
    );
  }
  function srCss(c) {
    return (
      '.' +
      c +
      '-sr { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }\n'
    );
  }
  function avCss(c, size) {
    return (
      '.' +
      c +
      '-av { flex: none; inline-size: ' +
      size +
      'px; block-size: ' +
      size +
      'px; display: grid; place-items: center; border-radius: var(--radius-full); font-size: var(--font-size-sm); font-weight: 700; color: var(--color-on-surface); }\n' +
      '.' +
      c +
      '-ta { background: color-mix(in srgb, var(--color-primary) 20%, var(--color-surface)); }\n' +
      '.' +
      c +
      '-tb { background: color-mix(in srgb, var(--color-secondary) 24%, var(--color-surface)); }\n' +
      '.' +
      c +
      '-tc { background: color-mix(in srgb, var(--color-success) 22%, var(--color-surface)); }\n'
    );
  }
  function av(c, initial, tint) {
    return h('span.' + c + '-av.' + c + '-t' + tint, { 'aria-hidden': 'true' }, initial);
  }
  function chipCss(sel) {
    return (
      sel +
      ' { display: inline-flex; align-items: center; gap: var(--space-1); min-block-size: 40px; padding-inline: var(--space-3); border: 1px solid var(--color-border); border-radius: var(--radius-full); background: var(--color-surface); color: inherit; font: inherit; font-size: var(--font-size-sm); }\n' +
      sel +
      '[aria-pressed="true"] { border-color: var(--color-primary); background: color-mix(in srgb, var(--color-primary) 12%, var(--color-surface)); color: var(--color-accent-text); font-weight: 700; }\n' +
      sel +
      '[aria-pressed="true"]::before { content: "✓"; }\n'
    );
  }
  var BASE =
    ' { box-sizing: border-box; min-block-size: 100%; display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: var(--space-4); padding: var(--space-4); background: var(--color-background); color: var(--color-on-surface); font-family: var(--font-body); line-height: var(--line-height); overflow-wrap: anywhere; }\n';

  // The summary: a speciality coffee's reviews.
  var BARS = [
    [5, 924, 72],
    [4, 231, 18],
    [3, 77, 6],
    [2, 26, 2],
    [1, 26, 2]
  ];
  var TAGS = [
    [both('نكهة متوازنة', 'Balanced taste'), '214'],
    [both('تحميص طازج', 'Freshly roasted'), '167'],
    [both('تغليف محكم', 'Well sealed'), '98'],
    [both('سعر مناسب', 'Fair price'), '61']
  ];
  var REVIEWS = [
    {
      name: both('عبدالرحمن السبيعي', 'Abdulrahman Alsubaie'),
      initial: both('ع', 'A'),
      tint: 'a',
      score: 5,
      date: both('3 ديسمبر 2026', '3 Dec 2026'),
      verified: true,
      text: both(
        'وصلت بعد يومين من التحميص، والرائحة قوية من أول ما فتحت الكيس. نكهة التوت واضحة في V60 ولا تحتاج سكرًا أبدًا.',
        'It arrived two days after roasting, and the smell hit me the moment I opened the bag. The berry notes are clear in a V60, and it needs no sugar at all.'
      ),
      photos: 2,
      useful: 12
    },
    {
      name: both('هيا العنزي', 'Haya Alanazi'),
      initial: both('ه', 'H'),
      tint: 'b',
      score: 4,
      date: both('28 نوفمبر 2026', '28 Nov 2026'),
      verified: true,
      text: both(
        'طعمها ممتاز، لكن كيس 250 غ يخلص بسرعة. أتمنى توفّرون حجم الكيلو.',
        'Lovely taste, but a 250 g bag runs out fast. I wish you sold a one-kilo size.'
      ),
      photos: 0,
      useful: 7,
      mine: true
    },
    {
      name: both('تركي القرني', 'Turki Alqarni'),
      initial: both('ت', 'T'),
      tint: 'c',
      score: 3,
      date: both('20 نوفمبر 2026', '20 Nov 2026'),
      verified: false,
      text: both(
        'جيدة، لكن الحموضة أعلى مما توقعت. تناسب من يحب القهوة الفاتحة.',
        'Good, but more acidic than I expected. It suits people who like a light roast.'
      ),
      photos: 0,
      useful: 3
    }
  ];

  // Writing a review: the stars and their words, the quick tags of a delivery order.
  var WORDS = [
    both('سيئ', 'Poor'),
    both('مقبول', 'Fair'),
    both('جيد', 'Good'),
    both('جيد جدًا', 'Very good'),
    both('ممتاز', 'Excellent')
  ];
  var QUICK = [
    [both('أكل لذيذ', 'Tasty food'), true],
    [both('وصل ساخنًا', 'Arrived hot'), true],
    [both('تغليف مرتب', 'Neat packing'), false],
    [both('مندوب لطيف', 'Kind courier'), false],
    [both('في الوقت', 'On time'), false]
  ];

  // The wall: a studio's clients, in their words.
  var QUOTES = [
    {
      text: both(
        'سلّموا قبل الموعد بأسبوع، وكل ملاحظة كانت تُنفَّذ في اليوم نفسه.',
        'They delivered a week early, and every note we sent was done the same day.'
      ),
      name: both('فيصل الشمري', 'Faisal Alshammari'),
      initial: both('ف', 'F'),
      role: both('المؤسس، نقرة', 'Founder, Naqra'),
      tint: 'a',
      link: true
    },
    {
      text: both(
        'أعادوا تصميم حجز المواعيد في تطبيقنا، فانخفضت المكالمات إلى مركز الاتصال بنحو الثلث خلال شهرين. والأهم أنهم سألوا المرضى قبل أن يرسموا أي شاشة.',
        'They redesigned booking in our app, and calls to our contact centre fell by about a third within two months. Better still, they asked patients before drawing a single screen.'
      ),
      name: both('د. هند العمري', 'Dr Hind Alamri'),
      initial: both('ه', 'H'),
      role: both('مديرة المنتج، عيادات ابتسامة', 'Head of Product, Ibtisama Clinics'),
      tint: 'b',
      link: true
    },
    {
      text: both(
        'الهوية الجديدة جعلت علبنا تُعرف من بعيد على الرف.',
        'The new identity makes our boxes stand out from across the aisle.'
      ),
      name: both('سلطان الرشيد', 'Sultan Alrashid'),
      initial: both('س', 'S'),
      role: both('مدير التسويق، تمور الواحة', 'Marketing Manager, Al Waha Dates'),
      tint: 'c'
    },
    {
      text: both(
        'فهموا السوق المحلي ولهجته، والنصوص العربية في الموقع تُقرأ كأنها كُتبت لنا لا مترجمة.',
        'They understood the local market and how it speaks; the Arabic copy on our site reads as if it was written for us, not translated.'
      ),
      name: both('أمل باوزير', 'Amal Bawazir'),
      initial: both('أ', 'A'),
      role: both('شريكة مؤسسة، سُفرة', 'Co-founder, Sufra'),
      tint: 'b'
    },
    {
      text: both(
        'ملفات التصميم مرتبة ومسمّاة بعناية، وبدأ مطوّرونا البناء من اليوم الأول دون أسئلة كثيرة.',
        'The design files were tidy and carefully named, and our developers started building on day one without many questions.'
      ),
      name: both('ياسر الغامدي', 'Yasser Alghamdi'),
      initial: both('ي', 'Y'),
      role: both('رئيس التقنية، رحّال', 'CTO, Rahhal'),
      tint: 'a',
      link: true
    },
    {
      text: both('أفضل استثمار عملناه في سنتنا الأولى.', 'The best investment we made in our first year.'),
      name: both('نوف الحربي', 'Nouf Alharbi'),
      initial: both('ن', 'N'),
      role: both('صاحبة متجر مِداد', 'Owner, Midad store'),
      tint: 'c'
    }
  ];
  var LOGOS = [
    both('دار الضيافة', 'Dar Aldiyafa'),
    both('نقرة', 'Naqra'),
    both('عيادات ابتسامة', 'Ibtisama'),
    both('تمور الواحة', 'Al Waha'),
    both('سُفرة', 'Sufra'),
    both('رحّال', 'Rahhal'),
    both('مِداد', 'Midad')
  ];

  return {
    id: 'reviews',
    forms: [
      {
        id: 'summary',
        name: both('الملخص والآراء', 'Summary and reviews'),
        fit: both(
          'لتقييمات منتج أو مطعم أو مكان كثيرة يريد الزائر خلاصتها ثم تفاصيلها',
          'For the many reviews of a product, a restaurant or a place, read as a summary first and then in detail'
        ),
        layout: both(
          [
            'في الأعلى العنوان «آراء العملاء» واسم ما يُقيَّم تحته باهتًا.',
            'ثم الملخص: المتوسط برقم كبير وتحته النجوم وعدد التقييمات، وبجانبه خمسة أشرطة من 5 إلى 1 لكل منها عدد النجوم في البداية وعدد التقييمات في النهاية؛ ثم «الأكثر ذكرًا» شرائح بعددها تُصفّي الآراء عند الضغط، ثم زر بإطار «اكتب تقييمك».',
            'ثم أدوات الآراء: شرائح تصفية تلتف ولا تتمرر جانبيًا («الكل»، «بصور»، «5 نجوم»، «شراء موثّق»)، المختارة بإطار بلون الأساسي وعلامة ✓، وقائمة الترتيب في النهاية.',
            'ثم الآراء بطاقات: دائرة بالحرف الأول، الاسم عريضًا، وتحته التاريخ و«✓ شراء موثّق» بكلمته؛ ثم النجوم (يقرؤها قارئ الشاشة «4 من 5 نجوم»)، والنص، وصور مصغّرة مربعة إن وُجدت، وفي الأسفل «هل كان مفيدًا؟» وزر «مفيد (12)» يُضغط مرة، و«إبلاغ» باهتًا.',
            'في النهاية زر «عرض مزيد من الآراء».',
            'من 768px: الملخص عمود جانبي ثابت في جهة البداية بعرض 320px يبقى ظاهرًا عند التمرير، والآراء في العمود الرئيسي بجانبه.'
          ],
          [
            'At the top the title «Customer reviews» with the name of what is rated muted under it.',
            'Then the summary: the average as a large number with the stars and the number of ratings under it, and beside it five bars from 5 to 1, each with its star count at the start and its number of ratings at the end; then «Mentioned most» as chips with their counts that filter the reviews when pressed, then an outlined «Write a review» key.',
            'Then the review tools: filter chips that wrap instead of scrolling sideways («All», «With photos», «5 stars», «Verified purchase»), the chosen one with a primary border and a ✓ mark, and the sort list at the end.',
            'Then the reviews as cards: a circle with the initial, the name in bold, under it the date and «✓ Verified purchase» in words; then the stars (a screen reader reads «4 out of 5 stars»), the text, small square photos if there are any, and at the bottom «Was this helpful?» with a «Helpful (12)» key pressed once, and a muted «Report».',
            'At the end a «Show more reviews» key.',
            'From 768px: the summary is a 320px side column at the start that stays in view while scrolling, and the reviews fill the main column beside it.'
          ]
        ),
        tree: h(
          'main.pt-rsum',
          h(
            'header.pt-rsum-head',
            h('h1', both('آراء العملاء', 'Customer reviews')),
            h(
              'p',
              both(
                'قهوة يرغاتشيف المختصة، 250 غ، من محمصة سُمرة',
                'Yirgacheffe speciality coffee, 250 g, from Sumra Roastery'
              )
            )
          ),
          h(
            'section.pt-rsum-side',
            { 'aria-label': both('ملخص التقييم', 'Rating summary') },
            h(
              'div.pt-rsum-top',
              h(
                'div.pt-rsum-avg',
                h('strong', '4.6'),
                stars('pt-rsum', 4.6),
                h('span', both('1,284 تقييمًا', '1,284 ratings'))
              ),
              h(
                'ol.pt-rsum-bars',
                BARS.map(function (b) {
                  return h(
                    'li',
                    h('span.pt-rsum-k', b[0] + ' ★'),
                    h(
                      'span.pt-rsum-track',
                      { 'aria-hidden': 'true' },
                      h('span', { style: 'inline-size: ' + b[2] + '%' })
                    ),
                    h('span.pt-rsum-v', String(b[1])),
                    h('span.pt-rsum-sr', both(' تقييمًا بـ' + b[0] + ' نجوم', ' ratings of ' + b[0] + ' stars'))
                  );
                })
              )
            ),
            h(
              'div.pt-rsum-tags',
              h('h2', both('الأكثر ذكرًا', 'Mentioned most')),
              h(
                'div.pt-rsum-chips',
                TAGS.map(function (t) {
                  return h(
                    'button.pt-rsum-chip',
                    { type: 'button', 'aria-pressed': 'false' },
                    t[0],
                    h('span.pt-rsum-n', t[1])
                  );
                })
              )
            ),
            h('a.pt-rsum-write', { href: '#' }, both('اكتب تقييمك', 'Write a review'))
          ),
          h(
            'section.pt-rsum-main',
            { 'aria-labelledby': 'pt-rsum-h' },
            h('h2.pt-rsum-sr', { id: 'pt-rsum-h' }, both('الآراء', 'Reviews')),
            h(
              'div.pt-rsum-tools',
              h(
                'div.pt-rsum-chips',
                { role: 'group', 'aria-label': both('تصفية الآراء', 'Filter the reviews') },
                [
                  [both('الكل', 'All'), null],
                  [both('بصور', 'With photos'), '86'],
                  [both('5 نجوم', '5 stars'), '924'],
                  [both('شراء موثّق', 'Verified purchase'), null]
                ].map(function (f, i) {
                  return h(
                    'button.pt-rsum-chip',
                    { type: 'button', 'aria-pressed': i ? 'false' : 'true' },
                    f[0],
                    f[1] ? h('span.pt-rsum-n', f[1]) : null
                  );
                })
              ),
              h(
                'label.pt-rsum-sort',
                h('span', both('الترتيب', 'Sort')),
                h(
                  'select',
                  h('option', both('الأحدث', 'Newest')),
                  h('option', both('الأكثر فائدة', 'Most helpful')),
                  h('option', both('الأعلى تقييمًا', 'Highest rated')),
                  h('option', both('الأقل تقييمًا', 'Lowest rated'))
                )
              )
            ),
            h(
              'ul.pt-rsum-list',
              REVIEWS.map(function (r) {
                var pics = [];
                for (var i = 0; i < r.photos; i++)
                  pics.push(
                    h('span.pt-rsum-pic' + (i ? '.pt-rsum-pic2' : ''), {
                      role: 'img',
                      'aria-label': both(
                        'صورة من ' + r.name.ar + ' ' + (i + 1),
                        'Photo by ' + r.name.en + ' ' + (i + 1)
                      )
                    })
                  );
                return h(
                  'li',
                  h(
                    'article.pt-rsum-card',
                    h(
                      'header.pt-rsum-by',
                      av('pt-rsum', r.initial, r.tint),
                      h(
                        'div',
                        h('h3', r.name),
                        h(
                          'p',
                          h('time', r.date),
                          r.verified ? h('span.pt-rsum-ok', both('✓ شراء موثّق', '✓ Verified purchase')) : null
                        )
                      )
                    ),
                    stars('pt-rsum', r.score),
                    h('p.pt-rsum-text', r.text),
                    pics.length ? h('div.pt-rsum-pics', pics) : null,
                    h(
                      'footer.pt-rsum-foot',
                      h('span', both('هل كان مفيدًا؟', 'Was this helpful?')),
                      h(
                        'button.pt-rsum-useful',
                        { type: 'button', 'aria-pressed': r.mine ? 'true' : 'false' },
                        both('مفيد (' + r.useful + ')', 'Helpful (' + r.useful + ')')
                      ),
                      h('button.pt-rsum-report', { type: 'button' }, both('إبلاغ', 'Report'))
                    )
                  )
                );
              })
            ),
            h('button.pt-rsum-more', { type: 'button' }, both('عرض مزيد من الآراء', 'Show more reviews'))
          )
        ),
        css:
          '.pt-rsum' +
          BASE +
          srCss('pt-rsum') +
          avCss('pt-rsum', 40) +
          starsCss('pt-rsum') +
          '.pt-rsum-head { display: grid; gap: var(--space-1); }\n' +
          '.pt-rsum-head h1 { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-xl); }\n' +
          '.pt-rsum-head p { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-rsum-side { display: grid; gap: var(--space-4); align-content: start; padding: var(--space-4); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }\n' +
          '.pt-rsum-top { display: grid; grid-template-columns: auto minmax(0, 1fr); align-items: center; gap: var(--space-4); }\n' +
          '.pt-rsum-avg { display: grid; justify-items: center; gap: var(--space-1); text-align: center; }\n' +
          '.pt-rsum-avg .pt-rsum-stars { justify-self: center; }\n' +
          '.pt-rsum-avg strong { font-family: var(--font-numerals); font-size: var(--font-size-3xl); line-height: 1; }\n' +
          '.pt-rsum-avg > span:last-child { font-size: var(--font-size-sm); color: var(--color-muted-text); white-space: nowrap; }\n' +
          '.pt-rsum-bars { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--space-1); }\n' +
          '.pt-rsum-bars li { display: grid; grid-template-columns: auto minmax(0, 1fr) 3.5ch; align-items: center; gap: var(--space-2); font-family: var(--font-numerals); font-size: var(--font-size-sm); }\n' +
          '.pt-rsum-k { white-space: nowrap; }\n' +
          '.pt-rsum-track { block-size: 8px; border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-on-surface) 10%, transparent); overflow: hidden; }\n' +
          '.pt-rsum-track span { display: block; block-size: 100%; border-radius: var(--radius-full); background: var(--color-warning); }\n' +
          '.pt-rsum-v { text-align: end; color: var(--color-muted-text); }\n' +
          '.pt-rsum-tags { display: grid; gap: var(--space-2); }\n' +
          '.pt-rsum-tags h2 { margin: 0; font-size: var(--font-size-sm); font-weight: 700; }\n' +
          '.pt-rsum-chips { display: flex; flex-wrap: wrap; gap: var(--space-2); }\n' +
          chipCss('.pt-rsum-chip') +
          '.pt-rsum-n { font-family: var(--font-numerals); color: var(--color-muted-text); font-weight: 400; }\n' +
          '.pt-rsum-write { display: grid; place-items: center; min-block-size: 44px; border: 1px solid var(--color-primary); border-radius: var(--button-radius); color: var(--color-accent-text); font-weight: 700; text-decoration: none; }\n' +
          '.pt-rsum-main { display: grid; gap: var(--space-3); align-content: start; min-inline-size: 0; }\n' +
          '.pt-rsum-tools { display: grid; gap: var(--space-3); }\n' +
          '.pt-rsum-sort { display: flex; align-items: center; gap: var(--space-2); font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-rsum-sort select { min-block-size: 40px; padding-inline: var(--space-3); border: 1px solid var(--color-control-border); border-radius: var(--input-radius); background: var(--color-surface); color: var(--color-on-surface); font: inherit; }\n' +
          '.pt-rsum-list { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--space-3); }\n' +
          '.pt-rsum-card { display: grid; gap: var(--space-2); padding: var(--space-4); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }\n' +
          '.pt-rsum-by { display: flex; align-items: center; gap: var(--space-3); }\n' +
          '.pt-rsum-by > div { min-inline-size: 0; display: grid; }\n' +
          '.pt-rsum-by h3 { margin: 0; font-size: var(--font-size-base); }\n' +
          '.pt-rsum-by p { margin: 0; display: flex; flex-wrap: wrap; gap: var(--space-1) var(--space-3); font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-rsum-by time { font-family: var(--font-numerals); }\n' +
          '.pt-rsum-ok { color: var(--color-on-surface); font-weight: 600; }\n' +
          '.pt-rsum-card > .pt-rsum-stars { font-size: var(--font-size-lg); }\n' +
          '.pt-rsum-text { margin: 0; }\n' +
          '.pt-rsum-pics { display: flex; gap: var(--space-2); }\n' +
          '.pt-rsum-pic { inline-size: 72px; block-size: 72px; border-radius: var(--radius-md); background: linear-gradient(150deg, color-mix(in srgb, var(--color-warning) 35%, var(--color-surface)), color-mix(in srgb, var(--color-secondary) 55%, var(--color-neutral-950))); }\n' +
          '.pt-rsum-pic2 { background: linear-gradient(200deg, color-mix(in srgb, var(--color-primary) 25%, var(--color-surface)), color-mix(in srgb, var(--color-warning) 40%, var(--color-neutral-950))); }\n' +
          '.pt-rsum-foot { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); padding-block-start: var(--space-2); border-block-start: 1px solid var(--color-border); font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          chipCss('.pt-rsum-useful') +
          '.pt-rsum-useful { min-block-size: 36px; font-family: var(--font-numerals); color: var(--color-on-surface); }\n' +
          '.pt-rsum-report { margin-inline-start: auto; min-block-size: 36px; padding-inline: var(--space-2); border: 0; background: none; color: var(--color-muted-text); font: inherit; text-decoration: underline; }\n' +
          '.pt-rsum-more { justify-self: center; min-block-size: 44px; padding-inline: var(--space-5); border: 1px solid var(--color-control-border); border-radius: var(--button-radius); background: var(--color-surface); color: inherit; font: inherit; font-weight: 600; }\n' +
          '@media (min-width: 768px) {\n  .pt-rsum { grid-template-columns: 320px minmax(0, 1fr); align-items: start; column-gap: var(--space-6); row-gap: var(--space-5); padding: var(--space-6); }\n  .pt-rsum-head { grid-column: 1 / -1; }\n  .pt-rsum-head h1 { font-size: var(--font-size-2xl); }\n  .pt-rsum-side { position: sticky; inset-block-start: var(--space-6); }\n  .pt-rsum-top { grid-template-columns: minmax(0, 1fr); }\n  .pt-rsum-tools { grid-template-columns: minmax(0, 1fr) auto; align-items: center; }\n  .pt-rsum-card { padding: var(--space-5); }\n}'
      },
      {
        id: 'write',
        name: both('اكتب تقييمك', 'Write a review'),
        fit: both(
          'لتقييم طلب بعد وصوله أو منتج بعد شرائه بأقل جهد',
          'For rating an order after it arrives, or an item after buying it, with the least effort'
        ),
        layout: both(
          [
            'ورقة بزوايا علوية مدوّرة في أسفل الشاشة على الجوال: مقبض صغير في الوسط، ثم العنوان «كيف كان طلبك؟» وزر إغلاق «×» في النهاية.',
            'ثم ما يُقيَّم في صف: صورة صغيرة مربعة مدوّرة، واسم المطعم أو المنتج عريضًا، وتحته رقم الطلب وعدد الأصناف ووقت الوصول باهتًا.',
            'ثم النجوم من 1 إلى 5 في صف واحد كمجموعة اختيار (تعمل بالأسهم)، تحت كل نجمة كلمتها الصغيرة (سيئ، مقبول، جيد، جيد جدًا، ممتاز)، والمختارة وما قبلها مضاءة بلون التحذير، وتحتها سطر «4 من 5: جيد جدًا».',
            'ثم «ما الذي أعجبك؟» شرائح تُضغط وتلتف (أكل لذيذ، وصل ساخنًا، تغليف مرتب، مندوب لطيف، في الوقت)، والمضغوطة بإطار بلون الأساسي وعلامة ✓.',
            'ثم «ملاحظة (اختيارية)» حقل نص وعدّاد «58 / 300» في نهايته، ثم صف الصور: صورة مضافة بزر إزالة، ومربع منقّط «أضف صورة».',
            'في الأسفل «أرسل التقييم» بعرض الورقة بلون الأساسي (معطّل حتى تُختار النجوم)، وتحته «لاحقًا» زر هادئ، وسطر صغير يقول من يرى التقييم.',
            'من 768px: بطاقة في وسط الشاشة بعرض أقصاه 560px بزوايا مدوّرة كلها، بلا مقبض.'
          ],
          [
            'On a phone a sheet at the bottom of the screen with rounded top corners: a small handle in the middle, then the title «How was your order?» and a «×» close key at the end.',
            'Then what is being rated, in a row: a small rounded square picture, the restaurant or item name in bold, and under it the order number, the number of items and the delivery time, muted.',
            'Then the stars 1 to 5 in one row as a radio group (it works with the arrow keys), each with its small word under it (Poor, Fair, Good, Very good, Excellent), the chosen one and those before it lit in the warning colour, and under them a line «4 of 5: Very good».',
            'Then «What did you like?» as toggle chips that wrap (tasty food, arrived hot, neat packing, kind courier, on time), the pressed ones with a primary border and a ✓ mark.',
            'Then «Note (optional)», a text field with a «58 / 300» counter at its end, then the photo row: an added photo with a remove key, and a dashed «Add a photo» square.',
            'At the bottom «Send rating» the full width of the sheet in the primary colour (off until stars are chosen), under it a quiet «Later» key, and a small line saying who sees the rating.',
            'From 768px: a card in the middle of the screen at most 560px wide with all corners rounded, and no handle.'
          ]
        ),
        tree: h(
          'main.pt-rwrite',
          h(
            'form.pt-rwrite-card',
            { 'aria-labelledby': 'pt-rwrite-h' },
            h('span.pt-rwrite-grip', { 'aria-hidden': 'true' }),
            h(
              'header.pt-rwrite-head',
              h('h1', { id: 'pt-rwrite-h' }, both('كيف كان طلبك؟', 'How was your order?')),
              h('button.pt-rwrite-x', { type: 'button', 'aria-label': both('إغلاق', 'Close') }, '×')
            ),
            h(
              'div.pt-rwrite-item',
              h('span.pt-rwrite-pic', { role: 'img', 'aria-label': both('صورة الطلب', 'Order picture') }),
              h(
                'div',
                h('b', both('مطبخ ورق عنب', 'Waraq Enab Kitchen')),
                h('span', both('طلب #10482 · 3 أصناف · وصل 1:42 م', 'Order #10482 · 3 items · arrived 1:42 PM'))
              )
            ),
            h(
              'fieldset.pt-rwrite-stars',
              h('legend', both('تقييمك بالنجوم', 'Your rating in stars')),
              h(
                'div.pt-rwrite-row',
                WORDS.map(function (w, i) {
                  var input = { type: 'radio', name: 'pt-rwrite-stars', value: String(i + 1) };
                  if (i === 3) input.checked = '';
                  return h(
                    'label.pt-rwrite-star' + (i <= 3 ? '.pt-rwrite-on' : ''),
                    h('input', input),
                    h('span.pt-rwrite-glyph', { 'aria-hidden': 'true' }, '★'),
                    h('span.pt-rwrite-sr', both(i + 1 + ' من 5: ', i + 1 + ' of 5: ')),
                    h('span.pt-rwrite-word', w)
                  );
                })
              ),
              h('p.pt-rwrite-said', { 'aria-live': 'polite' }, both('4 من 5: جيد جدًا', '4 of 5: Very good'))
            ),
            h(
              'fieldset.pt-rwrite-tags',
              h('legend', both('ما الذي أعجبك؟', 'What did you like?')),
              h(
                'div.pt-rwrite-chips',
                QUICK.map(function (q) {
                  return h('button.pt-rwrite-chip', { type: 'button', 'aria-pressed': q[1] ? 'true' : 'false' }, q[0]);
                })
              )
            ),
            h(
              'div.pt-rwrite-note',
              h(
                'label',
                h('span', both('ملاحظة (اختيارية)', 'Note (optional)')),
                h(
                  'textarea',
                  { rows: '3', maxlength: '300', 'aria-describedby': 'pt-rwrite-count' },
                  both(
                    'المندي طازج والكمية ممتازة، وصل قبل الوقت بعشر دقائق.',
                    'The mandi was fresh and generous, and it came ten minutes early.'
                  )
                )
              ),
              h('span.pt-rwrite-count', { id: 'pt-rwrite-count', 'aria-live': 'polite' }, '58 / 300')
            ),
            h(
              'div.pt-rwrite-photos',
              h(
                'span.pt-rwrite-shot',
                { role: 'img', 'aria-label': both('صورتك المضافة', 'Your added photo') },
                h(
                  'button.pt-rwrite-rm',
                  { type: 'button', 'aria-label': both('إزالة الصورة', 'Remove the photo') },
                  '×'
                )
              ),
              h(
                'label.pt-rwrite-add',
                h('input.pt-rwrite-sr', { type: 'file', accept: 'image/*' }),
                h('span', { 'aria-hidden': 'true' }, '+'),
                h('span', both('أضف صورة', 'Add a photo'))
              )
            ),
            h(
              'div.pt-rwrite-keys',
              h('button.pt-rwrite-send', { type: 'submit' }, both('أرسل التقييم', 'Send rating')),
              h('button.pt-rwrite-later', { type: 'button' }, both('لاحقًا', 'Later'))
            ),
            h(
              'p.pt-rwrite-who',
              both(
                'يرى المطعم تقييمك ويُحسب في تقييمه العام.',
                'The restaurant sees your rating, and it counts in its score.'
              )
            )
          )
        ),
        css:
          '.pt-rwrite' +
          BASE +
          '.pt-rwrite { grid-template-rows: 1fr; padding: var(--space-6) 0 0; }\n' +
          srCss('pt-rwrite') +
          '.pt-rwrite-card { align-self: end; display: grid; gap: var(--space-4); padding: var(--space-3) var(--space-4) var(--space-5); background: var(--color-surface); border: 1px solid var(--color-border); border-block-end: 0; border-start-start-radius: var(--radius-lg); border-start-end-radius: var(--radius-lg); box-shadow: var(--shadow-lg); }\n' +
          '.pt-rwrite-grip { justify-self: center; inline-size: 40px; block-size: 4px; border-radius: var(--radius-full); background: var(--color-border); }\n' +
          '.pt-rwrite-head { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); }\n' +
          '.pt-rwrite-head h1 { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-xl); }\n' +
          '.pt-rwrite-x { flex: none; inline-size: 40px; block-size: 40px; border: 0; border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-on-surface) 6%, transparent); color: inherit; font: inherit; font-size: var(--font-size-lg); line-height: 1; }\n' +
          '.pt-rwrite-item { display: flex; align-items: center; gap: var(--space-3); padding: var(--space-3); border-radius: var(--radius-md); background: color-mix(in srgb, var(--color-on-surface) 4%, var(--color-surface)); }\n' +
          '.pt-rwrite-item > div { min-inline-size: 0; display: grid; }\n' +
          '.pt-rwrite-item span { font-size: var(--font-size-sm); color: var(--color-muted-text); font-family: var(--font-numerals); }\n' +
          '.pt-rwrite-pic { flex: none; inline-size: 52px; block-size: 52px; border-radius: var(--radius-md); background: linear-gradient(150deg, color-mix(in srgb, var(--color-warning) 45%, var(--color-surface)), color-mix(in srgb, var(--color-success) 40%, var(--color-neutral-950))); }\n' +
          '.pt-rwrite fieldset { min-inline-size: 0; margin: 0; padding: 0; border: 0; display: grid; gap: var(--space-2); }\n' +
          '.pt-rwrite legend { padding: 0; margin-block-end: var(--space-2); font-weight: 700; }\n' +
          '.pt-rwrite-row { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: var(--space-1); }\n' +
          '.pt-rwrite-star { position: relative; display: grid; justify-items: center; gap: 2px; padding-block: var(--space-1); border-radius: var(--radius-md); text-align: center; }\n' +
          '.pt-rwrite-star input { position: absolute; inset: 0; margin: 0; opacity: 0; }\n' +
          '.pt-rwrite-glyph { font-size: var(--font-size-3xl); line-height: 1; color: color-mix(in srgb, var(--color-on-surface) 18%, transparent); }\n' +
          '.pt-rwrite-on .pt-rwrite-glyph { color: var(--color-warning); }\n' +
          '.pt-rwrite-word { font-size: var(--font-size-sm); color: var(--color-muted-text); line-height: 1.3; }\n' +
          '.pt-rwrite-star:has(input:checked) .pt-rwrite-word { color: var(--color-on-surface); font-weight: 700; }\n' +
          '.pt-rwrite-star:has(input:focus-visible) { outline: 2px solid var(--color-focus-ring); outline-offset: 2px; }\n' +
          '.pt-rwrite-said { margin: 0; text-align: center; font-weight: 600; font-family: var(--font-numerals); }\n' +
          '.pt-rwrite-chips { display: flex; flex-wrap: wrap; gap: var(--space-2); }\n' +
          chipCss('.pt-rwrite-chip') +
          '.pt-rwrite-note { display: grid; gap: var(--space-1); }\n' +
          '.pt-rwrite-note label { display: grid; gap: var(--space-2); font-weight: 700; }\n' +
          '.pt-rwrite-note textarea { box-sizing: border-box; inline-size: 100%; padding: var(--space-2) var(--space-3); border: 1px solid var(--color-control-border); border-radius: var(--input-radius); background: var(--color-background); color: inherit; font: inherit; font-weight: 400; resize: vertical; }\n' +
          '.pt-rwrite-count { justify-self: end; font-family: var(--font-numerals); font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-rwrite-photos { display: flex; flex-wrap: wrap; gap: var(--space-2); }\n' +
          '.pt-rwrite-shot, .pt-rwrite-add { position: relative; inline-size: 72px; block-size: 72px; border-radius: var(--radius-md); }\n' +
          '.pt-rwrite-shot { background: linear-gradient(200deg, color-mix(in srgb, var(--color-warning) 35%, var(--color-surface)), color-mix(in srgb, var(--color-danger) 35%, var(--color-neutral-950))); }\n' +
          '.pt-rwrite-rm { position: absolute; inset-block-start: -8px; inset-inline-end: -8px; inline-size: 28px; block-size: 28px; padding: 0; border: 2px solid var(--color-surface); border-radius: var(--radius-full); background: var(--color-on-surface); color: var(--color-surface); font: inherit; font-size: var(--font-size-sm); line-height: 1; }\n' +
          '.pt-rwrite-add { display: grid; place-content: center; justify-items: center; border: 2px dashed var(--color-control-border); color: var(--color-muted-text); font-size: var(--font-size-sm); text-align: center; line-height: 1.2; }\n' +
          '.pt-rwrite-add span:first-of-type { font-size: var(--font-size-xl); line-height: 1; }\n' +
          '.pt-rwrite-keys { display: grid; gap: var(--space-2); }\n' +
          '.pt-rwrite-send { min-block-size: 48px; border: 0; border-radius: var(--button-radius); background: var(--color-primary); color: var(--color-on-primary); font: inherit; font-weight: 700; }\n' +
          '.pt-rwrite-later { min-block-size: 44px; border: 0; border-radius: var(--button-radius); background: none; color: var(--color-muted-text); font: inherit; font-weight: 600; }\n' +
          '.pt-rwrite-who { margin: 0; text-align: center; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '@media (min-width: 768px) {\n  .pt-rwrite { grid-template-columns: minmax(0, 560px); justify-content: center; padding: var(--space-8) var(--space-6); }\n  .pt-rwrite-card { align-self: center; padding: var(--space-6); border-block-end: 1px solid var(--color-border); border-radius: var(--radius-lg); }\n  .pt-rwrite-grip { display: none; }\n  .pt-rwrite-keys { grid-template-columns: minmax(0, 1fr) auto; }\n  .pt-rwrite-later { padding-inline: var(--space-5); }\n}'
      },
      {
        id: 'wall',
        name: both('جدار الآراء', 'Testimonials wall'),
        fit: both(
          'لصفحة آراء العملاء في معرض أعمال أو موقع شركة، كل رأي مربوط بمشروع',
          'For the testimonials page of a portfolio or a company site, each quote tied to a project'
        ),
        layout: both(
          [
            'في الأعلى سطر صغير بلون الأساسي «آراء العملاء»، ثم عنوان كبير، ثم سطر وصف باهت.',
            'ثم رأي مميّز كبير في بطاقة بخلفية خفيفة من لون الأساسي: علامة اقتباس كبيرة، ثم النص بخط أكبر، ثم الدائرة (صورة أو حرف) والاسم عريضًا والدور والجهة، ورابط «اقرأ دراسة الحالة» إلى المشروع.',
            'ثم شبكة بطاقات الآراء بأطوال مختلفة تتراصّ كالحجارة دون فراغات: النص، ثم الدائرة والاسم والدور والجهة، ورابط «دراسة الحالة» في البطاقات التي لها مشروع.',
            'ثم «عملوا معنا»: شعارات العملاء علامات نصية بخط العناوين وبلون باهت، تلتف على أسطر.',
            'في النهاية سطر صغير في الوسط: «عملت معنا؟ شاركنا تجربتك» رابطًا، مع أنه يُفتح من الرابط الخاص المرسل للعميل.',
            'على الجوال عمود واحد. من 768px: الرأي المميّز بعرض الصفحة والنص بجانب صاحبه، والشبكة ثلاثة أعمدة.'
          ],
          [
            'At the top a small line in the primary colour «Testimonials», then a large heading, then a muted line of description.',
            'Then one large featured quote in a card on a light tint of the primary colour: a large quote mark, then the text in a bigger size, then the circle (a photo or an initial), the name in bold, the role and the company, and a «Read the case study» link to the project.',
            'Then a grid of quote cards of different lengths packed like stones with no gaps: the text, then the circle, name, role and company, and a «Case study» link on the cards that have a project.',
            "Then «They worked with us»: the clients' logos as text marks in the heading font, muted, wrapping onto more lines.",
            'At the end a small centered line: «Worked with us? Share your experience» as a link, noting it opens from the private link sent to the client.',
            'On a phone one column. From 768px: the featured quote the width of the page with the text beside its author, and the grid in three columns.'
          ]
        ),
        // Beside the ready section «Logos» the user chose (js/core/patterns.js, fitted).
        site: [
          { line: 0 },
          { line: 1 },
          { line: 2 },
          {
            part: 'logos',
            name: 'Then «They worked with us», the clients’ logos',
            at: 'pt-rwall-logos',
            like: ['strip'],
            text: 'Then «They worked with us»: the clients’ logos as text marks in the heading font, muted, wrapping onto more lines.'
          },
          { line: 4 },
          { line: 5 }
        ],
        tree: h(
          'main.pt-rwall',
          h(
            'header.pt-rwall-head',
            h('p.pt-rwall-kicker', both('آراء العملاء', 'Testimonials')),
            h('h1', both('ما يقوله من عملنا معهم', 'What our clients say')),
            h(
              'p',
              both(
                'أكثر من 40 مشروعًا لجهات في الرياض وجدة والخبر، وهذه كلماتهم كما كتبوها.',
                'Over 40 projects for teams in Riyadh, Jeddah and Khobar, in their own words.'
              )
            )
          ),
          h(
            'figure.pt-rwall-hero',
            h(
              'blockquote',
              h(
                'p',
                both(
                  'لم نكن نبحث عن شعار جديد فقط، بل عن طريقة نتحدث بها مع ضيوفنا. خرجنا بهوية كاملة ودليل يستخدمه فريقنا كل يوم، وارتفعت حجوزات الموقع 40% في الربع الأول بعد الإطلاق.',
                  'We were not only after a new logo, but a way to speak to our guests. We came away with a full identity and a guide our team uses every day, and website bookings rose 40% in the first quarter after launch.'
                )
              )
            ),
            h(
              'figcaption',
              av('pt-rwall', both('ل', 'L'), 'a'),
              h(
                'div',
                h('b', both('م. لمى الغامدي', 'Lama Alghamdi')),
                h('span', both('مديرة التسويق، دار الضيافة', 'Marketing Director, Dar Aldiyafa'))
              ),
              h('a.pt-rwall-case', { href: '#' }, both('اقرأ دراسة الحالة ←', 'Read the case study →'))
            )
          ),
          h(
            'ul.pt-rwall-grid',
            QUOTES.map(function (q) {
              return h(
                'li',
                h(
                  'figure.pt-rwall-card',
                  h('blockquote', h('p', q.text)),
                  h('figcaption', av('pt-rwall', q.initial, q.tint), h('div', h('b', q.name), h('span', q.role))),
                  q.link ? h('a.pt-rwall-link', { href: '#' }, both('دراسة الحالة', 'Case study')) : null
                )
              );
            })
          ),
          h(
            'section.pt-rwall-logos',
            { 'aria-labelledby': 'pt-rwall-l' },
            h('h2', { id: 'pt-rwall-l' }, both('عملوا معنا', 'They worked with us')),
            h(
              'ul',
              LOGOS.map(function (l) {
                return h('li', l);
              })
            )
          ),
          h(
            'p.pt-rwall-note',
            both('عملت معنا؟ ', 'Worked with us? '),
            h('a', { href: '#' }, both('شاركنا تجربتك', 'Share your experience')),
            both(' من الرابط الخاص الذي أرسلناه إليك.', ' through the private link we sent you.')
          )
        ),
        css:
          '.pt-rwall' +
          BASE +
          '.pt-rwall { gap: var(--space-6); }\n' +
          avCss('pt-rwall', 40) +
          '.pt-rwall-head { display: grid; gap: var(--space-2); }\n' +
          '.pt-rwall-kicker { margin: 0; font-size: var(--font-size-sm); font-weight: 700; color: var(--color-accent-text); }\n' +
          '.pt-rwall-head h1 { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-2xl); line-height: 1.2; }\n' +
          '.pt-rwall-head > p:last-child { margin: 0; color: var(--color-muted-text); }\n' +
          '.pt-rwall blockquote { margin: 0; }\n' +
          '.pt-rwall blockquote p { margin: 0; }\n' +
          '.pt-rwall figure { margin: 0; }\n' +
          '.pt-rwall figcaption { display: flex; align-items: center; gap: var(--space-3); }\n' +
          '.pt-rwall figcaption > div { flex: 1; min-inline-size: 0; display: grid; }\n' +
          '.pt-rwall figcaption span { font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-rwall-hero { display: grid; gap: var(--space-4); padding: var(--space-5); border-radius: var(--radius-lg); background: color-mix(in srgb, var(--color-primary) 10%, var(--color-surface)); border: 1px solid color-mix(in srgb, var(--color-primary) 25%, var(--color-border)); }\n' +
          '.pt-rwall-hero blockquote::before { content: "❝"; display: block; font-family: var(--font-heading); font-size: var(--font-size-3xl); line-height: 1; color: var(--color-primary); }\n' +
          '.pt-rwall-hero blockquote p { font-family: var(--font-heading); font-size: var(--font-size-lg); font-weight: 600; line-height: 1.6; }\n' +
          '.pt-rwall-hero figcaption { flex-wrap: wrap; }\n' +
          '.pt-rwall-hero .pt-rwall-av { inline-size: 52px; block-size: 52px; font-size: var(--font-size-lg); }\n' +
          '.pt-rwall-case { flex: 1 0 100%; display: inline-flex; align-items: center; min-block-size: 44px; font-weight: 700; color: var(--color-accent-text); text-decoration: none; }\n' +
          '.pt-rwall-grid { list-style: none; margin: 0; padding: 0; columns: 1; column-gap: var(--space-4); }\n' +
          '.pt-rwall-grid li { break-inside: avoid; margin-block-end: var(--space-4); }\n' +
          '.pt-rwall-card { display: grid; gap: var(--space-3); padding: var(--space-4); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }\n' +
          '.pt-rwall-link { justify-self: start; font-size: var(--font-size-sm); font-weight: 700; color: var(--color-accent-text); text-decoration: none; }\n' +
          '.pt-rwall-logos { display: grid; gap: var(--space-3); padding-block-start: var(--space-5); border-block-start: 1px solid var(--color-border); }\n' +
          '.pt-rwall-logos h2 { margin: 0; font-size: var(--font-size-sm); font-weight: 700; color: var(--color-muted-text); text-align: center; }\n' +
          '.pt-rwall-logos ul { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; justify-content: center; gap: var(--space-3) var(--space-5); }\n' +
          '.pt-rwall-logos li { font-family: var(--font-heading); font-size: var(--font-size-lg); font-weight: 800; letter-spacing: 0.02em; color: color-mix(in srgb, var(--color-on-surface) 55%, var(--color-background)); }\n' +
          '.pt-rwall-note { margin: 0; text-align: center; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-rwall-note a { color: var(--color-accent-text); font-weight: 700; }\n' +
          '@media (min-width: 768px) {\n  .pt-rwall { grid-template-columns: minmax(0, 1120px); justify-content: center; padding: var(--space-8) var(--space-6); gap: var(--space-8); }\n  .pt-rwall-head { justify-items: center; text-align: center; }\n  .pt-rwall-head h1 { font-size: var(--font-size-3xl); }\n  .pt-rwall-hero { grid-template-columns: minmax(0, 2fr) minmax(0, 1fr); align-items: end; gap: var(--space-6); padding: var(--space-8); }\n  .pt-rwall-hero blockquote p { font-size: var(--font-size-xl); }\n  .pt-rwall-hero figcaption { align-self: end; }\n  .pt-rwall-grid { columns: 3; column-gap: var(--space-5); }\n  .pt-rwall-grid li { margin-block-end: var(--space-5); }\n  .pt-rwall-logos ul { gap: var(--space-4) var(--space-8); }\n}'
      }
    ]
  };
});
