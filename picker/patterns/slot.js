/*
 * Pattern «Picking a time» (catalog plan, phase 3, batch 3, 2026-12-08): where someone picks a day and a time that is
 * really free: a salon or clinic booking, a table at a restaurant, a visit to a government branch, an intro call.
 * Three forms: a strip of days with grouped times, a month calendar with the day's times, the earliest times first.
 * Each form is its markup (a tree that js/core/patterns.js draws and writes out), its CSS in the identity's variables
 * and its layout in words. Small screens first; the second layout starts at 768px.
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
  // Day names, Sunday first (index 0); the short ones fit a seventh of a phone.
  var DAY = [
    both('الأحد', 'Sunday'),
    both('الاثنين', 'Monday'),
    both('الثلاثاء', 'Tuesday'),
    both('الأربعاء', 'Wednesday'),
    both('الخميس', 'Thursday'),
    both('الجمعة', 'Friday'),
    both('السبت', 'Saturday')
  ];
  var SHORT = [
    both('أحد', 'Sun'),
    both('اثنين', 'Mon'),
    both('ثلاثاء', 'Tue'),
    both('أربعاء', 'Wed'),
    both('خميس', 'Thu'),
    both('جمعة', 'Fri'),
    both('سبت', 'Sat')
  ];
  // 1 December 2026 is a Tuesday; today is Tuesday 8 December.
  function dow(d) {
    return (d + 1) % 7;
  }
  function dateOf(d) {
    var w = DAY[dow(d)];
    return both(w.ar + ' ' + d + ' ديسمبر', w.en + ' ' + d + ' Dec');
  }
  function titleCss(c) {
    return (
      '.' +
      c +
      '-head h1 { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-xl); }\n' +
      '.' +
      c +
      '-head p { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n'
    );
  }
  // A time key: a chip that is pressed when picked; the picked one carries a tick, not the colour alone.
  function chip(c, t, on) {
    return h(
      'button.' + c + '-time',
      { type: 'button', 'aria-pressed': on ? 'true' : 'false' },
      on ? h('span.' + c + '-tick', { 'aria-hidden': 'true' }, '✓') : null,
      t
    );
  }
  function chipCss(c) {
    return (
      '.' +
      c +
      '-time { min-block-size: 44px; display: inline-flex; align-items: center; justify-content: center; gap: var(--space-1); padding-inline: var(--space-2); border: 1px solid var(--color-control-border); border-radius: var(--radius-md); background: var(--color-surface); color: inherit; font: inherit; font-family: var(--font-numerals); font-weight: 600; white-space: nowrap; }\n' +
      '.' +
      c +
      '-time[aria-pressed="true"] { background: var(--color-primary); border-color: var(--color-primary); color: var(--color-on-primary); }\n'
    );
  }
  var BASE =
    ' { box-sizing: border-box; min-block-size: 100%; display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: var(--space-4); padding: var(--space-4); background: var(--color-background); color: var(--color-on-surface); font-family: var(--font-body); line-height: var(--line-height); overflow-wrap: anywhere; }\n';

  // The strip: two weeks from today; Fridays closed, two days full, Wednesday 9 picked.
  var STRIP = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21];
  var STRIP_STATE = { 8: 'today', 9: 'on', 11: 'off', 12: 'full', 17: 'full', 18: 'off' };
  var STRIP_WORD = {
    today: both('اليوم', 'Today'),
    off: both('مغلق', 'Closed'),
    full: both('ممتلئ', 'Full')
  };
  var GROUPS = [
    [both('صباحًا', 'Morning'), ['9:00', '9:45', '10:30'], 'am', null],
    [
      both('ظهرًا', 'Noon'),
      ['12:45', '1:30', '2:15'],
      'pm',
      both('فاصل صلاة الظهر 11:50 ص – 12:30 م بلا مواعيد', 'Noon prayer break 11:50 AM – 12:30 PM, no times')
    ],
    [both('مساءً', 'Evening'), ['6:15', '7:00', '7:45', '8:30', '9:15', '10:00'], 'pm', null]
  ];
  function clock(t, ap) {
    return both(t + (ap === 'am' ? ' ص' : ' م'), t + (ap === 'am' ? ' AM' : ' PM'));
  }

  // The month: available days, the closed weekend, full days and the past.
  var OPEN = [9, 13, 14, 15, 16, 17, 20, 21, 23, 24, 27, 28, 29, 30, 31];
  var FULL = [10, 22];
  var SLOTS = [
    ['8:00', 'am'],
    ['8:20', 'am'],
    ['9:00', 'am'],
    ['9:40', 'am'],
    ['10:20', 'am'],
    ['11:00', 'am'],
    ['11:20', 'am'],
    ['12:40', 'pm'],
    ['1:00', 'pm']
  ];
  function monthDay(d) {
    var w = dow(d);
    var weekend = w === 5 || w === 6;
    var open = OPEN.indexOf(d) !== -1;
    var word =
      d === 8
        ? both('، اليوم، لا أوقات', ', today, no times')
        : open
          ? both('، متاح', ', open')
          : weekend
            ? both('، عطلة', ', closed')
            : FULL.indexOf(d) !== -1
              ? both('، ممتلئ', ', full')
              : both('، لا أوقات', ', no times');
    var label = both(dateOf(d).ar + word.ar, dateOf(d).en + word.en);
    var cls = 'button.pt-smonth-day' + (open ? '.pt-smonth-open' : '') + (d === 8 ? '.pt-smonth-today' : '');
    var attrs = { type: 'button', 'aria-label': label };
    if (open) attrs['aria-pressed'] = d === 16 ? 'true' : 'false';
    else attrs.disabled = '';
    if (d === 8) attrs['aria-current'] = 'date';
    return h('li', h(cls, attrs, String(d)));
  }

  // The earliest times, by day: time, who, where and how.
  var NEXT = [
    [
      both('اليوم', 'Today'),
      dateOf(8),
      both('وقتان', '2 times'),
      [
        [clock('7:30', 'pm'), 'lama', 'yas', 'in', true],
        [clock('8:15', 'pm'), 'khalid', 'rawdah', 'in']
      ]
    ],
    [
      both('غدًا', 'Tomorrow'),
      dateOf(9),
      both('4 أوقات', '4 times'),
      [
        [clock('9:00', 'am'), 'lama', 'yas', 'in'],
        [clock('10:30', 'am'), 'khalid', 'rawdah', 'in'],
        [clock('4:00', 'pm'), 'lama', 'yas', 'video'],
        [clock('6:30', 'pm'), 'khalid', 'rawdah', 'in']
      ]
    ],
    [
      DAY[4],
      both('10 ديسمبر', '10 Dec'),
      both('3 أوقات', '3 times'),
      [
        [clock('11:15', 'am'), 'khalid', 'rawdah', 'in'],
        [clock('5:00', 'pm'), 'lama', 'yas', 'in'],
        [clock('7:45', 'pm'), 'lama', 'yas', 'video']
      ]
    ],
    [
      DAY[6],
      both('12 ديسمبر', '12 Dec'),
      both('وقتان', '2 times'),
      [
        [clock('9:30', 'am'), 'khalid', 'rawdah', 'in'],
        [clock('1:00', 'pm'), 'lama', 'yas', 'in']
      ]
    ]
  ];
  var WHO = {
    lama: both('د. لمى الزهراني', 'Dr Lama Alzahrani'),
    khalid: both('د. خالد السبيعي', 'Dr Khalid Alsubaie')
  };
  var WHERE = { yas: both('فرع الياسمين', 'Al Yasmin branch'), rawdah: both('فرع الروضة', 'Al Rawdah branch') };
  var HOW = { in: both('حضوري', 'In person'), video: both('عن بُعد بالفيديو', 'Video call') };

  return {
    id: 'slot',
    forms: [
      {
        id: 'days',
        name: both('شريط الأيام', 'Day strip'),
        fit: both(
          'لحجز خدمة لها مدة عند مختص في فرع: صالون، عيادة، طاولة',
          'For booking a timed service with someone at a branch: a salon, a clinic, a table'
        ),
        layout: both(
          [
            'في الأعلى: العنوان وسطر باهت بالخطوة («الخطوة 2 من 3»)، ثم ملخص صغير في بطاقة: الخدمة بخط عريض وسعرها في النهاية، ثم الفرع والمختص والمدة كلمات صغيرة باهتة تلتف، ورابط «تغيير»؛ ما تطلبه الشاشة قبل الوقت (الفرع، عدد الأشخاص، الجلسة) يُكتب في هذا الملخص.',
            'ثم شريط الأيام لأسبوعين: شهره فوقه، وأيامه في صفّين من سبعة أزرار متساوية لا تتمرر جانبيًا، في كل زر اسم اليوم المختصر والتاريخ بأرقام عريضة؛ اليوم الحالي تحته كلمة «اليوم»، والمختار ممتلئ بلون الأساسي، والأيام بلا أوقات معطّلة باهتة وتحتها كلمة («مغلق»، «ممتلئ»).',
            'ثم أوقات اليوم المختار بعنوان فيه اليوم والتاريخ و«بتوقيت الرياض»، مجمّعة تحت عناوين صغيرة: صباحًا، ظهرًا، مساءً؛ كل وقت زر بأرقام 12 ساعة (ص/م) في شبكة تلتف، والمختار ممتلئ بلون الأساسي وفيه علامة ✓؛ فواصل الصلاة سطر باهت بين الأوقات لا زر.',
            'في الأسفل شريط ثابت أسفل الشاشة: اليوم والوقت المختاران في البداية، وزر «التالي» بلون الأساسي في النهاية يبقى معطّلًا حتى يُختار وقت؛ البيانات والملاحظات في الخطوة التالية.',
            'من 768px: عمودان، الأيام والأوقات في العمود الرئيسي في البداية، والملخص في عمود جانبي بعرض 300px في النهاية وتحته بطاقة الموعد المختار و«التالي» بدل الشريط الثابت؛ الأوقات ستة في كل صف.'
          ],
          [
            'At the top: the title and a muted step line («Step 2 of 3»), then a small summary card: the service in bold with its price at the end, then the branch, the staff member and the length as small muted words that wrap, and a «Change» link; whatever the screen asks before the time (branch, party size, seating) is written in this summary.',
            'Then a two-week day strip: its month above it, and the days in two rows of seven equal keys that never scroll sideways, each with the short day name and the date in bold numerals; today has the word «Today» under it, the picked day is filled in the primary colour, and days with no times are disabled, muted, with a word under them («Closed», «Full»).',
            'Then the picked day’s times under a heading with the day, the date and «Riyadh time», grouped under small headings: morning, noon, evening; each time is a key in 12-hour numerals (AM/PM) in a wrapping grid, the picked one filled in the primary colour with a ✓; prayer breaks are a muted line between the times, never a key.',
            'At the bottom a bar fixed to the foot of the screen: the picked day and time at the start, and a «Next» key in the primary colour at the end that stays disabled until a time is picked; the details and notes come in the next step.',
            'From 768px: two columns, the days and times in the main column at the start, and the summary in a 300px side column at the end with the picked time and «Next» in a card under it instead of the fixed bar; the times six to a row.'
          ]
        ),
        tree: h(
          'main.pt-sdays',
          h(
            'header.pt-sdays-head',
            h('h1', both('اختر اليوم والوقت', 'Pick a day and time')),
            h('p', both('الخطوة 2 من 3', 'Step 2 of 3'))
          ),
          h(
            'section.pt-sdays-sum',
            { 'aria-label': both('ملخص الحجز', 'Booking summary') },
            h(
              'div.pt-sdays-what',
              h('h2', both('قص وتصفيف الشعر', 'Haircut and styling')),
              h('strong.pt-sdays-price', both('120 ر.س', 'SAR 120'))
            ),
            h(
              'ul.pt-sdays-meta',
              h('li', both('فرع النخيل، الرياض', 'Al Nakheel branch, Riyadh')),
              h('li', both('المختصة: هيا العنزي', 'With Haya Alanazi')),
              h('li', both('45 دقيقة', '45 minutes'))
            ),
            h('a.pt-sdays-change', { href: '#' }, both('تغيير', 'Change'))
          ),
          h(
            'div.pt-sdays-pick',
            h(
              'section.pt-sdays-days',
              h(
                'div.pt-sdays-row',
                h('h2', both('اليوم', 'Day')),
                h('span.pt-sdays-month', both('ديسمبر 2026', 'December 2026'))
              ),
              h(
                'ol.pt-sdays-strip',
                STRIP.map(function (d) {
                  var s = STRIP_STATE[d] || null;
                  var attrs = { type: 'button', 'aria-label': dateOf(d) };
                  if (s === 'off' || s === 'full') attrs.disabled = '';
                  else attrs['aria-pressed'] = s === 'on' ? 'true' : 'false';
                  if (s === 'today') attrs['aria-current'] = 'date';
                  return h(
                    'li',
                    h(
                      'button.pt-sdays-day',
                      attrs,
                      h('span.pt-sdays-dname', SHORT[dow(d)]),
                      h('b', String(d)),
                      h('span.pt-sdays-word', s && STRIP_WORD[s] ? STRIP_WORD[s] : '')
                    )
                  );
                })
              )
            ),
            h(
              'section.pt-sdays-times',
              h(
                'div.pt-sdays-row',
                h('h2', both('الأوقات، الأربعاء 9 ديسمبر', 'Times, Wednesday 9 Dec')),
                h('span.pt-sdays-month', both('بتوقيت الرياض', 'Riyadh time'))
              ),
              GROUPS.map(function (g) {
                return h(
                  'div.pt-sdays-group',
                  { role: 'group', 'aria-label': g[0] },
                  h('h3', g[0]),
                  h(
                    'div.pt-sdays-grid',
                    g[1].map(function (t) {
                      return chip('pt-sdays', clock(t, g[2]), t === '10:30');
                    })
                  ),
                  g[3] ? h('p.pt-sdays-break', g[3]) : null
                );
              })
            )
          ),
          h(
            'div.pt-sdays-bar',
            h(
              'p',
              h('span', both('موعدك', 'Your time')),
              h('b', both('الأربعاء 9 ديسمبر، 10:30 ص', 'Wed 9 Dec, 10:30 AM'))
            ),
            h('button.pt-sdays-next', { type: 'button' }, both('التالي', 'Next'))
          )
        ),
        css:
          '.pt-sdays' +
          BASE +
          '.pt-sdays-head { display: grid; gap: var(--space-1); }\n' +
          titleCss('pt-sdays') +
          '.pt-sdays-sum { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: var(--space-1) var(--space-3); padding: var(--space-3) var(--space-4); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }\n' +
          '.pt-sdays-what { grid-column: 1 / -1; display: flex; align-items: baseline; justify-content: space-between; gap: var(--space-3); }\n' +
          '.pt-sdays-what h2 { margin: 0; font-size: var(--font-size-base); }\n' +
          '.pt-sdays-price { font-family: var(--font-numerals); white-space: nowrap; }\n' +
          '.pt-sdays-meta { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; gap: var(--space-1) var(--space-3); font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-sdays-change { align-self: end; color: var(--color-accent-text); font-size: var(--font-size-sm); font-weight: 600; }\n' +
          '.pt-sdays-pick { display: grid; gap: var(--space-5); align-content: start; }\n' +
          '.pt-sdays-days, .pt-sdays-times { display: grid; gap: var(--space-3); }\n' +
          '.pt-sdays-row { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: var(--space-1) var(--space-3); }\n' +
          '.pt-sdays-row h2 { margin: 0; font-size: var(--font-size-lg); }\n' +
          '.pt-sdays-month { font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-sdays-strip { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: var(--space-1); }\n' +
          '.pt-sdays-day { box-sizing: border-box; inline-size: 100%; min-block-size: 64px; display: grid; justify-items: center; align-content: center; gap: 0; padding: var(--space-1) 0; border: 1px solid var(--color-border); border-radius: var(--radius-md); background: var(--color-surface); color: inherit; font: inherit; line-height: 1.3; }\n' +
          '.pt-sdays-dname, .pt-sdays-word { font-size: var(--font-size-sm); }\n' +
          '.pt-sdays-dname { color: var(--color-muted-text); }\n' +
          '.pt-sdays-day b { font-family: var(--font-numerals); font-size: var(--font-size-lg); }\n' +
          '.pt-sdays-word { min-block-size: 1.3em; font-weight: 600; }\n' +
          '.pt-sdays-day[aria-current="date"] { border-color: var(--color-primary); }\n' +
          '.pt-sdays-day[aria-current="date"] .pt-sdays-word { color: var(--color-accent-text); }\n' +
          '.pt-sdays-day[aria-pressed="true"] { background: var(--color-primary); border-color: var(--color-primary); color: var(--color-on-primary); }\n' +
          '.pt-sdays-day[aria-pressed="true"] .pt-sdays-dname { color: inherit; }\n' +
          '.pt-sdays-day:disabled { background: transparent; border-style: dashed; color: var(--color-muted-text); }\n' +
          '.pt-sdays-day:disabled b { font-weight: 400; text-decoration: line-through; }\n' +
          '.pt-sdays-group { display: grid; gap: var(--space-2); }\n' +
          '.pt-sdays-group h3 { margin: 0; font-size: var(--font-size-sm); font-weight: 600; color: var(--color-muted-text); }\n' +
          '.pt-sdays-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--space-2); }\n' +
          chipCss('pt-sdays') +
          '.pt-sdays-break { margin: 0; padding-block: var(--space-1); padding-inline-start: var(--space-3); border-inline-start: 3px solid var(--color-border); font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-sdays-bar { position: sticky; inset-block-end: 0; z-index: 2; display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); margin: 0 calc(-1 * var(--space-4)) calc(-1 * var(--space-4)); padding: var(--space-3) var(--space-4); background: var(--color-surface); border-block-start: 1px solid var(--color-border); box-shadow: var(--shadow-md); }\n' +
          '.pt-sdays-bar p { margin: 0; display: grid; min-inline-size: 0; }\n' +
          '.pt-sdays-bar span { font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-sdays-bar b { font-family: var(--font-numerals); }\n' +
          '.pt-sdays-next { flex: none; min-block-size: 48px; padding-inline: var(--space-6); border: 0; border-radius: var(--radius-full); background: var(--color-primary); color: var(--color-on-primary); font: inherit; font-weight: 700; }\n' +
          '@media (min-width: 768px) {\n  .pt-sdays { grid-template-columns: minmax(0, 1fr) 300px; grid-template-rows: auto auto auto 1fr; column-gap: var(--space-6); row-gap: var(--space-4); padding: var(--space-6); }\n  .pt-sdays-head { grid-column: 1 / -1; }\n  .pt-sdays-head h1 { font-size: var(--font-size-2xl); }\n  .pt-sdays-pick { grid-column: 1; grid-row: 2 / 5; }\n  .pt-sdays-sum { grid-column: 2; grid-row: 2; grid-template-columns: minmax(0, 1fr); gap: var(--space-3); padding: var(--space-4); }\n  .pt-sdays-what { flex-direction: column; align-items: start; gap: var(--space-1); }\n  .pt-sdays-meta { flex-direction: column; }\n  .pt-sdays-change { justify-self: start; }\n  .pt-sdays-bar { grid-column: 2; grid-row: 3; position: static; flex-direction: column; align-items: stretch; margin: 0; padding: var(--space-4); border: 1px solid var(--color-border); border-radius: var(--radius-lg); box-shadow: none; }\n  .pt-sdays-strip { gap: var(--space-2); }\n  .pt-sdays-day { min-block-size: 72px; }\n  .pt-sdays-grid { grid-template-columns: repeat(6, minmax(0, 1fr)); }\n}'
      },
      {
        id: 'month',
        name: both('شهر وأوقات', 'Month and times'),
        fit: both(
          'لموعد يُحجز قبل أسابيع، بالهجري والميلادي: جهة حكومية، مكالمة تعارف',
          'For a visit booked weeks ahead, in Hijri and Gregorian: a government branch, an intro call'
        ),
        layout: both(
          [
            'في الأعلى: العنوان وسطر الخطوة، ثم شريط صغير بالخدمة والفرع المختارين ورابط «تغيير»؛ ما يُختار قبل اليوم (الخدمة، الفرع، نوع المكالمة) يُكتب فيه.',
            'ثم التقويم في بطاقة: في رأسها زرّا الشهر السابق والتالي على الطرفين، وبينهما الشهر الميلادي عريضًا وتحته الشهران الهجريان باهتين؛ ثم أسماء الأيام من الأحد، ثم شبكة سبعة أعمدة: الأيام المتاحة أزرار بأرقام عريضة وتحتها نقطة، والماضي والعطلة والأيام الممتلئة باهتة معطّلة، واليوم الحالي بإطار، والمختار دائرة ممتلئة بلون الأساسي؛ وتحت الشبكة مفتاح بالكلمات: «متاح»، «اليوم»، «لا مواعيد».',
            'ثم أوقات اليوم المختار: عنوان باليوم والتاريخ الميلادي وتحته الهجري، وسطر باهت بمنطقة الوقت ومدة الموعد، ثم الأوقات أزرارًا بفترات ثابتة في شبكة من ثلاثة أعمدة، والمختار ممتلئ وفيه ✓.',
            'ثم بطاقة «تفاصيل الموعد»: الخدمة والفرع واليوم بالتقويمين والوقت صفوفًا (العنوان باهت في البداية والقيمة في النهاية)، ثم «أحضر معك» قائمة بالمستندات، ثم زر «أكّد الموعد» بلون الأساسي بعرض البطاقة وتحته سطر باهت بمهلة التغيير والإلغاء.',
            'من 768px: التقويم والأوقات جنبًا إلى جنب (التقويم في البداية أعرض قليلًا)، وبطاقة التفاصيل تحتهما بعرض الصفحة، صفوفها في عمود والمستندات والزر في عمود بجانبه.'
          ],
          [
            'At the top: the title and the step line, then a small strip with the chosen service and branch and a «Change» link; whatever is picked before the day (service, branch, kind of call) is written there.',
            'Then the calendar in a card: its head has the previous and next month keys at the two ends, with the Gregorian month in bold between them and the two Hijri months muted under it; then the day names from Sunday, then a seven-column grid: open days are keys in bold numerals with a dot under them, past days, the weekend and full days are muted and disabled, today has a frame, and the picked day is a filled circle in the primary colour; under the grid a key in words: «Open», «Today», «No times».',
            'Then the picked day’s times: a heading with the day and the Gregorian date and the Hijri date under it, a muted line with the time zone and the length of a visit, then the times as keys in fixed slots in a three-column grid, the picked one filled with a ✓.',
            'Then an «Appointment details» card: the service, the branch, the day in both calendars and the time as rows (the label muted at the start, the value at the end), then «Bring with you» as a list of documents, then a full-width «Confirm the appointment» key in the primary colour with a muted line under it on how long it can still be moved or cancelled.',
            'From 768px: the calendar and the times side by side (the calendar at the start, a little wider), and the details card under both across the page, its rows in one column and the documents and the key in a column beside them.'
          ]
        ),
        tree: h(
          'main.pt-smonth',
          h(
            'header.pt-smonth-head',
            h('h1', both('حجز موعد', 'Book an appointment')),
            h('p', both('الخطوة 2 من 3: اختر اليوم والوقت', 'Step 2 of 3: pick a day and time'))
          ),
          h(
            'div.pt-smonth-chosen',
            h(
              'p',
              h('b', both('تجديد جواز السفر', 'Passport renewal')),
              h('span', both('مكتب الجوازات، حي الملز، الرياض', 'Passports office, Al Malaz, Riyadh'))
            ),
            h('a', { href: '#' }, both('تغيير', 'Change'))
          ),
          h(
            'section.pt-smonth-cal',
            { 'aria-label': both('التقويم', 'Calendar') },
            h(
              'div.pt-smonth-nav',
              h(
                'button.pt-smonth-step',
                { type: 'button', 'aria-label': both('الشهر السابق', 'Previous month'), disabled: '' },
                both('›', '‹')
              ),
              h(
                'div.pt-smonth-title',
                h('h2', both('ديسمبر 2026', 'December 2026')),
                h('p', both('جمادى الآخرة – رجب 1448 هـ', 'Jumada II – Rajab 1448 AH'))
              ),
              h(
                'button.pt-smonth-step',
                { type: 'button', 'aria-label': both('الشهر التالي', 'Next month') },
                both('‹', '›')
              )
            ),
            h(
              'ol.pt-smonth-names',
              { 'aria-hidden': 'true' },
              SHORT.map(function (s) {
                return h('li', s);
              })
            ),
            h(
              'ol.pt-smonth-grid',
              h('li.pt-smonth-blank', { 'aria-hidden': 'true' }),
              h('li.pt-smonth-blank', { 'aria-hidden': 'true' }),
              (function () {
                var out = [];
                for (var d = 1; d <= 31; d++) out.push(monthDay(d));
                return out;
              })()
            ),
            h(
              'ul.pt-smonth-key',
              h('li.pt-smonth-k-open', both('متاح', 'Open')),
              h('li.pt-smonth-k-today', both('اليوم', 'Today')),
              h('li.pt-smonth-k-none', both('لا مواعيد', 'No times'))
            )
          ),
          h(
            'section.pt-smonth-times',
            h(
              'div.pt-smonth-when',
              h('h2', both('الأربعاء 16 ديسمبر 2026', 'Wednesday 16 December 2026')),
              h('p.pt-smonth-hijri', both('7 رجب 1448 هـ', '7 Rajab 1448 AH')),
              h('p.pt-smonth-tz', both('بتوقيت الرياض · كل موعد 20 دقيقة', 'Riyadh time · each visit takes 20 minutes'))
            ),
            h(
              'div.pt-smonth-slots',
              { role: 'group', 'aria-label': both('الأوقات المتاحة', 'Open times') },
              SLOTS.map(function (s) {
                return chip('pt-smonth', clock(s[0], s[1]), s[0] === '11:20');
              })
            )
          ),
          h(
            'section.pt-smonth-details',
            h('h2', both('تفاصيل الموعد', 'Appointment details')),
            h(
              'dl.pt-smonth-dl',
              [
                [both('الخدمة', 'Service'), both('تجديد جواز السفر', 'Passport renewal')],
                [both('الفرع', 'Branch'), both('مكتب الجوازات، حي الملز', 'Passports office, Al Malaz')],
                [
                  both('اليوم', 'Day'),
                  both('الأربعاء 16 ديسمبر 2026، 7 رجب 1448 هـ', 'Wed 16 Dec 2026, 7 Rajab 1448 AH')
                ],
                [both('الوقت', 'Time'), clock('11:20', 'am')]
              ].map(function (r) {
                return h('div', h('dt', r[0]), h('dd', r[1]));
              })
            ),
            h(
              'div.pt-smonth-bring',
              h('h3', both('أحضر معك', 'Bring with you')),
              h(
                'ul',
                h('li', both('الهوية الوطنية سارية', 'A valid national ID')),
                h('li', both('جواز السفر الحالي', 'Your current passport')),
                h('li', both('صورة شخصية حديثة بخلفية بيضاء', 'A recent photo on a white background'))
              ),
              h('button.pt-smonth-confirm', { type: 'button' }, both('أكّد الموعد', 'Confirm the appointment')),
              h(
                'p.pt-smonth-note',
                both('يمكنك تغيير الموعد أو إلغاؤه حتى 24 ساعة قبله', 'You can move or cancel it up to 24 hours before')
              )
            )
          )
        ),
        css:
          '.pt-smonth' +
          BASE +
          '.pt-smonth-head { display: grid; gap: var(--space-1); }\n' +
          titleCss('pt-smonth') +
          '.pt-smonth-chosen { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); padding: var(--space-3) var(--space-4); background: color-mix(in srgb, var(--color-primary) 8%, var(--color-surface)); border-radius: var(--radius-md); }\n' +
          '.pt-smonth-chosen p { margin: 0; display: grid; min-inline-size: 0; }\n' +
          '.pt-smonth-chosen span { font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-smonth-chosen a { flex: none; color: var(--color-accent-text); font-size: var(--font-size-sm); font-weight: 600; }\n' +
          '.pt-smonth-cal { display: grid; gap: var(--space-2); padding: var(--space-3); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }\n' +
          '.pt-smonth-nav { display: grid; grid-template-columns: 44px minmax(0, 1fr) 44px; align-items: center; gap: var(--space-2); }\n' +
          '.pt-smonth-step { inline-size: 44px; block-size: 44px; border: 1px solid var(--color-border); border-radius: var(--radius-full); background: var(--color-background); color: inherit; font: inherit; font-size: var(--font-size-lg); }\n' +
          '.pt-smonth-step:disabled { opacity: 0.4; }\n' +
          '.pt-smonth-title { text-align: center; }\n' +
          '.pt-smonth-title h2 { margin: 0; font-size: var(--font-size-lg); }\n' +
          '.pt-smonth-title p { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-smonth-names, .pt-smonth-grid { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: var(--space-1); text-align: center; }\n' +
          '.pt-smonth-names { font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-smonth-names li:nth-child(n + 6) { font-weight: 600; }\n' +
          '.pt-smonth-grid li { display: grid; justify-items: center; }\n' +
          '.pt-smonth-day { box-sizing: border-box; inline-size: 100%; max-inline-size: 48px; aspect-ratio: 1; display: grid; place-items: center; padding: 0; border: 2px solid transparent; border-radius: var(--radius-full); background: none; color: var(--color-muted-text); font: inherit; font-family: var(--font-numerals); }\n' +
          '.pt-smonth-day:disabled { opacity: 0.55; }\n' +
          '.pt-smonth-open { position: relative; color: var(--color-on-surface); font-weight: 700; }\n' +
          '.pt-smonth-open::after { content: ""; position: absolute; inset-block-end: 6px; inline-size: 4px; block-size: 4px; border-radius: var(--radius-full); background: var(--color-primary); }\n' +
          '.pt-smonth-today { border-color: var(--color-control-border); opacity: 1; }\n' +
          '.pt-smonth-today:disabled { opacity: 1; }\n' +
          '.pt-smonth-day[aria-pressed="true"] { background: var(--color-primary); color: var(--color-on-primary); }\n' +
          '.pt-smonth-day[aria-pressed="true"]::after { background: var(--color-on-primary); }\n' +
          '.pt-smonth-key { list-style: none; margin: 0; padding: var(--space-2) 0 0; display: flex; flex-wrap: wrap; justify-content: center; gap: var(--space-1) var(--space-4); border-block-start: 1px solid var(--color-border); font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-smonth-key li { display: inline-flex; align-items: center; gap: var(--space-1); }\n' +
          '.pt-smonth-key li::before { content: ""; inline-size: 10px; block-size: 10px; border-radius: var(--radius-full); }\n' +
          '.pt-smonth-k-open::before { background: var(--color-primary); }\n' +
          '.pt-smonth-k-today::before { box-sizing: border-box; border: 2px solid var(--color-control-border); }\n' +
          '.pt-smonth-k-none::before { background: var(--color-border); }\n' +
          '.pt-smonth-times { display: grid; gap: var(--space-3); align-content: start; }\n' +
          '.pt-smonth-when h2 { margin: 0; font-size: var(--font-size-lg); }\n' +
          '.pt-smonth-when p { margin: 0; }\n' +
          '.pt-smonth-hijri { font-weight: 600; color: var(--color-accent-text); }\n' +
          '.pt-smonth-tz { font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-smonth-slots { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--space-2); }\n' +
          chipCss('pt-smonth') +
          '.pt-smonth-details { display: grid; gap: var(--space-3); padding: var(--space-4); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }\n' +
          '.pt-smonth-details h2 { margin: 0; font-size: var(--font-size-lg); }\n' +
          '.pt-smonth-dl { margin: 0; display: grid; }\n' +
          '.pt-smonth-dl div { display: flex; justify-content: space-between; gap: var(--space-3); padding-block: var(--space-2); border-block-end: 1px solid var(--color-border); }\n' +
          '.pt-smonth-dl dt { flex: none; color: var(--color-muted-text); }\n' +
          '.pt-smonth-dl dd { margin: 0; min-inline-size: 0; font-weight: 600; text-align: end; }\n' +
          '.pt-smonth-bring { display: grid; gap: var(--space-2); }\n' +
          '.pt-smonth-bring h3 { margin: 0; font-size: var(--font-size-base); }\n' +
          '.pt-smonth-bring ul { margin: 0; padding-inline-start: var(--space-5); display: grid; gap: var(--space-1); }\n' +
          '.pt-smonth-confirm { min-block-size: 48px; margin-block-start: var(--space-2); border: 0; border-radius: var(--radius-full); background: var(--color-primary); color: var(--color-on-primary); font: inherit; font-weight: 700; }\n' +
          '.pt-smonth-note { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); text-align: center; }\n' +
          '@media (min-width: 768px) {\n  .pt-smonth { grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr); column-gap: var(--space-6); row-gap: var(--space-5); padding: var(--space-6); }\n  .pt-smonth-head, .pt-smonth-chosen, .pt-smonth-details { grid-column: 1 / -1; }\n  .pt-smonth-head h1 { font-size: var(--font-size-2xl); }\n  .pt-smonth-cal { padding: var(--space-4); }\n  .pt-smonth-details { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); column-gap: var(--space-6); align-items: start; }\n  .pt-smonth-details h2 { grid-column: 1 / -1; }\n}'
      },
      {
        id: 'next',
        name: both('أقرب الأوقات', 'Earliest times'),
        fit: both(
          'لمن يريد أقرب موعد عند أي مختص أو في أي فرع',
          'For someone who wants the soonest time with anyone, at any branch'
        ),
        layout: both(
          [
            'في الأعلى: العنوان، وتحته الخدمة ومدتها وسعرها سطرًا باهتًا ورابط «تغيير الخدمة».',
            'ثم صف تصفية من ثلاث قوائم منسدلة لها عناوين: الفرع، المختص (أو عدد الأشخاص)، نوع الجلسة (حضوري، عن بُعد، أو مكان الجلوس)؛ كلها في صف واحد تتقاسمه بالتساوي، وتحته سطر باهت «بتوقيت الرياض، الأقرب أولًا».',
            'ثم الأوقات مجمّعة بالأيام، الأقرب أولًا: لكل يوم عنوان فيه «اليوم» أو «غدًا» أو اسم اليوم بخط عريض والتاريخ باهتًا وعدد الأوقات في النهاية، ثم الأوقات صفوفًا في بطاقة واحدة يفصلها خط رفيع.',
            'كل صف رابط كامل يأخذ إلى الخطوة التالية: الوقت بأرقام كبيرة عريضة في البداية، ثم اسم المختص وتحته الفرع ونوع الجلسة باهتين، ثم «احجز ‹» بلون الرابط في النهاية؛ أول وقت عليه شارة «الأقرب».',
            'في النهاية رابط «عرض أيام أكثر» في الوسط.',
            'من 768px: العنوان وصف التصفية في سطر واحد، والأيام في عمودين متجاورين (الأقرب في البداية).'
          ],
          [
            'At the top: the title, with the service, its length and its price as a muted line under it and a «Change service» link.',
            'Then a filter row of three labelled drop-downs: branch, staff member (or party size), kind of session (in person, video, or seating); all three share one row equally, with a muted «Riyadh time, soonest first» line under it.',
            'Then the times grouped by day, soonest first: each day has a heading with «Today», «Tomorrow» or the day name in bold, the date muted and the number of times at the end, then the times as rows in one card split by thin lines.',
            'Each row is a whole link to the next step: the time in large bold numerals at the start, then the staff member’s name with the branch and the kind of session muted under it, then «Book ›» in the link colour at the end; the first time carries a «Soonest» badge.',
            'At the end a centred «Show more days» link.',
            'From 768px: the title and the filter row on one line, and the days in two columns side by side (the soonest at the start).'
          ]
        ),
        tree: h(
          'main.pt-snext',
          h(
            'header.pt-snext-head',
            h(
              'div.pt-snext-title',
              h('h1', both('أقرب المواعيد', 'Earliest times')),
              h(
                'p',
                both('تنظيف وتلميع الأسنان · 30 دقيقة · 180 ر.س', 'Teeth cleaning and polish · 30 min · SAR 180'),
                ' ',
                h('a', { href: '#' }, both('تغيير الخدمة', 'Change service'))
              )
            ),
            h(
              'div.pt-snext-filters',
              { role: 'group', 'aria-label': both('تضييق الأوقات', 'Narrow the times') },
              h(
                'label',
                h('span', both('الفرع', 'Branch')),
                h(
                  'select',
                  h('option', both('كل الفروع', 'All branches')),
                  h('option', WHERE.yas),
                  h('option', WHERE.rawdah)
                )
              ),
              h(
                'label',
                h('span', both('الطبيب', 'Dentist')),
                h('select', h('option', both('أي طبيب', 'Anyone')), h('option', WHO.lama), h('option', WHO.khalid))
              ),
              h(
                'label',
                h('span', both('نوع الجلسة', 'Session')),
                h('select', h('option', both('الكل', 'Any')), h('option', HOW.in), h('option', HOW.video))
              )
            ),
            h('p.pt-snext-tz', both('بتوقيت الرياض، الأقرب أولًا', 'Riyadh time, soonest first'))
          ),
          h(
            'div.pt-snext-days',
            NEXT.map(function (day) {
              return h(
                'section.pt-snext-day',
                h('h2', h('b', day[0]), h('span', day[1]), h('small', day[2])),
                h(
                  'ul',
                  day[3].map(function (s) {
                    return h(
                      'li',
                      h(
                        'a.pt-snext-slot',
                        { href: '#' },
                        h('time', s[0]),
                        h(
                          'span.pt-snext-who',
                          h('b', WHO[s[1]], s[4] ? h('em', both('الأقرب', 'Soonest')) : null),
                          h('span', WHERE[s[2]], ' · ', HOW[s[3]])
                        ),
                        h('span.pt-snext-go', both('احجز ‹', 'Book ›'))
                      )
                    );
                  })
                )
              );
            })
          ),
          h('a.pt-snext-more', { href: '#' }, both('عرض أيام أكثر', 'Show more days'))
        ),
        css:
          '.pt-snext' +
          BASE +
          '.pt-snext-head { display: grid; gap: var(--space-3); }\n' +
          '.pt-snext-title { display: grid; gap: var(--space-1); }\n' +
          '.pt-snext-title h1 { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-xl); }\n' +
          '.pt-snext-title p { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-snext-title a { color: var(--color-accent-text); font-weight: 600; white-space: nowrap; }\n' +
          '.pt-snext-filters { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--space-2); }\n' +
          '.pt-snext-filters label { min-inline-size: 0; display: grid; gap: var(--space-1); font-size: var(--font-size-sm); font-weight: 600; }\n' +
          '.pt-snext-filters select { box-sizing: border-box; inline-size: 100%; min-inline-size: 0; min-block-size: 44px; padding-inline: var(--space-2); border: 1px solid var(--color-control-border); border-radius: var(--radius-md); background: var(--color-surface); color: inherit; font: inherit; font-weight: 400; }\n' +
          '.pt-snext-tz { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-snext-days { display: grid; gap: var(--space-5); align-items: start; }\n' +
          '.pt-snext-day { display: grid; gap: var(--space-2); }\n' +
          '.pt-snext-day h2 { margin: 0; display: flex; flex-wrap: wrap; align-items: baseline; gap: var(--space-2); font-size: var(--font-size-base); font-weight: 400; }\n' +
          '.pt-snext-day h2 span { color: var(--color-muted-text); font-size: var(--font-size-sm); }\n' +
          '.pt-snext-day h2 small { margin-inline-start: auto; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-snext-day ul { list-style: none; margin: 0; padding: 0; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }\n' +
          '.pt-snext-day li + li { border-block-start: 1px solid var(--color-border); }\n' +
          '.pt-snext-slot { display: grid; grid-template-columns: 5.5em minmax(0, 1fr) auto; align-items: center; gap: var(--space-3); min-block-size: 56px; padding: var(--space-2) var(--space-4); color: inherit; text-decoration: none; }\n' +
          '.pt-snext-slot time { font-family: var(--font-numerals); font-size: var(--font-size-lg); font-weight: 700; white-space: nowrap; }\n' +
          '.pt-snext-who { display: grid; min-inline-size: 0; }\n' +
          '.pt-snext-who b { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); font-weight: 600; }\n' +
          '.pt-snext-who em { padding: 0 var(--space-2); border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-success) 16%, var(--color-surface)); color: var(--color-on-surface); font-size: var(--font-size-sm); font-style: normal; font-weight: 600; }\n' +
          '.pt-snext-who > span { font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-snext-go { color: var(--color-accent-text); font-size: var(--font-size-sm); font-weight: 700; white-space: nowrap; }\n' +
          '.pt-snext-more { justify-self: center; min-block-size: 44px; display: inline-flex; align-items: center; padding-inline: var(--space-5); border: 1px solid var(--color-control-border); border-radius: var(--radius-full); color: inherit; font-weight: 600; text-decoration: none; }\n' +
          '@media (min-width: 768px) {\n  .pt-snext { padding: var(--space-6); gap: var(--space-5); }\n  .pt-snext-head { grid-template-columns: minmax(0, 1fr) minmax(0, 1.4fr); align-items: end; column-gap: var(--space-6); }\n  .pt-snext-title h1 { font-size: var(--font-size-2xl); }\n  .pt-snext-tz { grid-column: 1 / -1; }\n  .pt-snext-days { grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: var(--space-6); }\n}'
      }
    ]
  };
});
