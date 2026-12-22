/*
 * Pattern «Appointments and bookings» (catalog plan, phase 3, batch 3, 2026-12-08): what the user has booked and
 * when: a clinic's or a salon's appointments, a traveller's trips, a community's events. Three forms: upcoming and
 * past cards in tabs, the next one first with a countdown, compact rows by date. Each form is its markup (a tree
 * that js/core/patterns.js draws and writes out), its CSS in the identity's variables and its layout in words. Small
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
  var TITLE = both('مواعيدي', 'My appointments');
  var BOOK = both('احجز موعدًا', 'Book an appointment');
  // A status is a word and a colour, never the colour alone: the dot carries the colour, the word stays readable.
  var STATUS = {
    ok: [both('مؤكد', 'Confirmed'), 'var(--color-info)'],
    wait: [both('بانتظار التأكيد', 'Awaiting confirmation'), 'var(--color-warning)'],
    came: [both('حضرت', 'Attended'), 'var(--color-success)'],
    miss: [both('لم تحضر', 'No-show'), 'var(--color-danger)'],
    off: [both('ملغى', 'Cancelled'), 'var(--color-muted-text)']
  };
  function status(c, kind) {
    return h('span.' + c + '-status.' + c + '-is-' + kind, STATUS[kind][0]);
  }
  function statusCss(c) {
    var out =
      '.' +
      c +
      '-status { display: inline-flex; align-items: center; gap: var(--space-1); flex: none; padding: var(--space-1) var(--space-2); border-radius: var(--radius-full); font-size: var(--font-size-sm); font-weight: 600; line-height: 1.3; white-space: nowrap; color: var(--color-on-surface); }\n' +
      '.' +
      c +
      '-status::before { content: ""; flex: none; inline-size: 8px; block-size: 8px; border-radius: var(--radius-full); background: currentColor; }\n';
    Object.keys(STATUS).forEach(function (k) {
      var v = STATUS[k][1];
      out +=
        '.' +
        c +
        '-is-' +
        k +
        ' { background: color-mix(in srgb, ' +
        v +
        ' 14%, var(--color-surface)); }\n' +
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
  function titleCss(c) {
    return '.' + c + '-title { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-xl); }\n';
  }
  // The «book» key at the top; outlined where the screen's one primary key is further down (next up first).
  function newCss(c, outlined) {
    return (
      '.' +
      c +
      '-new { flex: none; min-block-size: 44px; padding-inline: var(--space-4); border-radius: var(--button-radius); font: inherit; font-weight: 700; ' +
      (outlined
        ? 'border: 1px solid var(--color-control-border); background: var(--color-surface); color: var(--color-on-surface); }\n'
        : 'border: 0; background: var(--color-primary); color: var(--color-on-primary); }\n')
    );
  }
  var BASE =
    ' { box-sizing: border-box; min-block-size: 100%; display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: var(--space-4); padding: var(--space-4); background: var(--color-background); color: var(--color-on-surface); font-family: var(--font-body); line-height: var(--line-height); overflow-wrap: anywhere; }\n';

  // The people and places.
  var HIND = both('د. هند الزهراني', 'Dr. Hind Alzahrani');
  var KHALID = both('أ. خالد المطيري', 'Khalid Almutairi');
  var SALMA = both('د. سلمى العمري', 'Dr. Salma Alamri');
  var MAJED = both('د. ماجد الشمري', 'Dr. Majed Alshammari');
  var BASMA = both('عيادات بسمة، فرع الملقا', 'Basma Clinics, Al Malqa');
  var HARAKA = both('مركز حركة، فرع النخيل', 'Haraka Centre, An Nakheel');
  var NOOR = both('بصريات النور، فرع العليا', 'Al Noor Optics, Olaya');
  var DENTAL = both('فحص أسنان وتنظيف', 'Dental check-up and cleaning');
  var PHYSIO = both('جلسة علاج طبيعي', 'Physiotherapy session');
  var SKIN = both('استشارة جلدية', 'Dermatology consultation');
  var EYES = both('فحص نظر', 'Eye test');
  var BLOOD = both('تحليل دم صائم', 'Fasting blood test');
  var DEC = both('ديسمبر', 'Dec');
  var NOV = both('نوفمبر', 'Nov');

  /* ---------- cards ---------- */
  // A booking: its date, weekday, month, what, who, where, time, status; late: inside the cutoff (no change online).
  var UPCOMING = [
    {
      iso: '2026-12-08',
      d: '8',
      wd: both('اليوم', 'Today'),
      mon: DEC,
      what: DENTAL,
      who: HIND,
      where: BASMA,
      time: both('7:30 م – 8:15 م', '7:30 – 8:15 PM'),
      st: 'ok',
      late: true
    },
    {
      iso: '2026-12-10',
      d: '10',
      wd: both('الخميس', 'Thu'),
      mon: DEC,
      what: PHYSIO,
      who: KHALID,
      where: HARAKA,
      time: both('4:30 م – 5:15 م', '4:30 – 5:15 PM'),
      st: 'wait'
    },
    {
      iso: '2026-12-22',
      d: '22',
      wd: both('الثلاثاء', 'Tue'),
      mon: DEC,
      what: SKIN,
      who: SALMA,
      where: BASMA,
      time: both('10:00 ص – 10:30 ص', '10:00 – 10:30 AM'),
      st: 'ok'
    }
  ];
  var PAST = [
    {
      iso: '2026-11-24',
      d: '24',
      wd: both('الثلاثاء', 'Tue'),
      mon: NOV,
      what: EYES,
      who: MAJED,
      where: NOOR,
      time: both('6:00 م – 6:30 م', '6:00 – 6:30 PM'),
      st: 'came'
    },
    {
      iso: '2026-11-15',
      d: '15',
      wd: both('الأحد', 'Sun'),
      mon: NOV,
      what: PHYSIO,
      who: KHALID,
      where: HARAKA,
      time: both('11:00 ص – 11:45 ص', '11:00 – 11:45 AM'),
      st: 'miss'
    }
  ];
  function bcard(b, past) {
    var keys = past
      ? [
          h('button.pt-bcards-again', { type: 'button' }, both('احجز مرة أخرى', 'Book again')),
          h('a.pt-bcards-link', { href: '#' }, both('الإيصال', 'Receipt'))
        ]
      : [
          h(
            'button.pt-bcards-change',
            b.late ? { type: 'button', disabled: '' } : { type: 'button' },
            both('تغيير الموعد', 'Reschedule')
          ),
          h(
            'button.pt-bcards-cancel',
            b.late ? { type: 'button', disabled: '' } : { type: 'button' },
            both('إلغاء', 'Cancel')
          ),
          b.late
            ? h(
                'p.pt-bcards-late',
                both(
                  'أقل من 12 ساعة على الموعد؛ للتغيير اتصل بالفرع ',
                  'Less than 12 hours to go; to change it call the branch '
                ),
                h('a', { href: 'tel:+966114567890' }, h('bdi', { dir: 'ltr' }, '011 456 7890'))
              )
            : null
        ];
    return h(
      b.late ? 'li.pt-bcards-card.pt-bcards-today' : 'li.pt-bcards-card',
      h(
        'time.pt-bcards-date',
        { datetime: b.iso },
        h('span.pt-bcards-wd', b.wd),
        h('span.pt-bcards-day', b.d),
        h('span.pt-bcards-mon', b.mon)
      ),
      h(
        'div.pt-bcards-body',
        h('div.pt-bcards-top', h('span.pt-bcards-time', b.time), status('pt-bcards', b.st)),
        h('h3.pt-bcards-what', b.what),
        h('p.pt-bcards-meta', h('span.pt-bcards-sr', both('مع ', 'With ')), b.who),
        h('p.pt-bcards-meta', h('span.pt-bcards-sr', both('في ', 'At ')), b.where)
      ),
      h('div.pt-bcards-keys', keys)
    );
  }

  /* ---------- next ---------- */
  // The rest, grouped by date: the day, then its bookings (time, what, who, where, status).
  var LATER = [
    [
      both('الأحد 13 ديسمبر', 'Sunday 13 December'),
      [
        [both('8:00 ص', '8:00 AM'), BLOOD, both('مختبرات دلتا', 'Delta Labs'), both('فرع الملقا', 'Al Malqa'), 'ok'],
        [both('10:00 ص', '10:00 AM'), PHYSIO, KHALID, HARAKA, 'wait']
      ]
    ],
    [both('الثلاثاء 22 ديسمبر', 'Tuesday 22 December'), [[both('10:00 ص', '10:00 AM'), SKIN, SALMA, BASMA, 'ok']]],
    [
      both('الخميس 7 يناير 2027', 'Thursday 7 January 2027'),
      [[both('5:00 م', '5:00 PM'), both('متابعة علاج طبيعي', 'Physiotherapy follow-up'), KHALID, HARAKA, 'ok']]
    ]
  ];

  /* ---------- rows ---------- */
  // A month, then its bookings: day, weekday, what, who, where, time, status.
  var MONTHS = [
    [
      both('ديسمبر 2026', 'December 2026'),
      [
        ['22', both('الثلاثاء', 'Tue'), SKIN, SALMA, BASMA, both('10:00 ص', '10:00 AM'), 'ok'],
        ['13', both('الأحد', 'Sun'), PHYSIO, KHALID, HARAKA, both('10:00 ص', '10:00 AM'), 'wait'],
        ['10', both('الخميس', 'Thu'), DENTAL, HIND, BASMA, both('4:30 م', '4:30 PM'), 'ok'],
        [
          '2',
          both('الأربعاء', 'Wed'),
          BLOOD,
          both('مختبرات دلتا', 'Delta Labs'),
          BASMA,
          both('8:00 ص', '8:00 AM'),
          'came'
        ]
      ]
    ],
    [
      both('نوفمبر 2026', 'November 2026'),
      [
        ['24', both('الثلاثاء', 'Tue'), EYES, MAJED, NOOR, both('6:00 م', '6:00 PM'), 'came'],
        ['15', both('الأحد', 'Sun'), PHYSIO, KHALID, HARAKA, both('11:00 ص', '11:00 AM'), 'miss'],
        ['3', both('الثلاثاء', 'Tue'), SKIN, SALMA, BASMA, both('1:30 م', '1:30 PM'), 'off']
      ]
    ]
  ];

  return {
    id: 'bookings',
    forms: [
      {
        id: 'cards',
        name: both('القادمة والسابقة', 'Upcoming and past'),
        fit: both(
          'لمواعيد العيادة والصالون ولرحلات المسافر: بطاقة لكل حجز وأزراره عليه',
          "For a clinic's or a salon's appointments and a traveller's trips: a card per booking with its keys on it"
        ),
        layout: both(
          [
            'في الأعلى: العنوان في البداية وزر أساسي «احجز موعدًا» في النهاية، ثم تبويبان بعرض الشاشة «القادمة» و«السابقة» وعدد كل منهما في شارة صغيرة، وتحت المختار خط بلون الأساسي.',
            'ثم بطاقة لكل حجز في عمود واحد، الأقرب أولًا: في البداية مربع التاريخ على لون فاتح من الأساسي (اسم اليوم صغيرًا، رقم اليوم كبيرًا بالأرقام، الشهر)؛ وبجانبه الوقت بخط عريض وشارة الحالة (نقطة ملوّنة وكلمتها: «مؤكد»، «بانتظار التأكيد») في سطر، ثم ما حُجز عنوانًا، ثم المختص أو المنظّم، ثم الفرع أو المكان.',
            'حجز اليوم بإطار بلون الأساسي ويُكتب «اليوم» مكان اسم اليوم؛ ولمعلومات تخص الشاشة (المسار والمقاعد في رحلة، الحضور عن بُعد في فعالية) سطر باهت آخر تحت المكان.',
            'أسفل البطاقة بعد خط رفيع صف أزرار: «تغيير الموعد» بإطار و«إلغاء» بنص بلون الخطر؛ داخل مهلة الإلغاء يُعطّل الزران وتحتهما سطر «اتصل بالفرع» برقمه رابطًا.',
            'تبويب «السابقة» بالبطاقات نفسها، وحالتها «حضرت» أو «لم تحضر» أو «ملغى»، وزرّها «احجز مرة أخرى» مع رابط «الإيصال».',
            'من 768px: البطاقات في شبكة من عمودين، والتبويبان بعرض أقصاه 420px في البداية.'
          ],
          [
            'At the top: the title at the start and a primary «Book an appointment» key at the end, then two tabs across the screen, «Upcoming» and «Past», each with its count in a small badge, with a line in the primary colour under the chosen one.',
            'Then a card per booking in one column, soonest first: at the start a date block on a light tint of the primary colour (the weekday small, the day number large in numerals, the month); beside it the time in bold and the status chip (a coloured dot and its word: «Confirmed», «Awaiting confirmation») on one line, then what is booked as a heading, then the staff member or organiser, then the branch or place.',
            "Today's booking has a border in the primary colour and says «Today» in place of the weekday; facts a screen needs (a trip's route and seats, an event being online) take another muted line under the place.",
            'At the foot of the card, after a thin line, a row of keys: an outlined «Reschedule» and «Cancel» as text in the danger colour; inside the cancellation cutoff both are disabled with a «call the branch» line under them and its number as a link.',
            'The «Past» tab has the same cards, with the status «Attended», «No-show» or «Cancelled», and a «Book again» key with a «Receipt» link.',
            'From 768px: the cards in a two-column grid, and the tabs at most 420px wide at the start.'
          ]
        ),
        tree: h(
          'main.pt-bcards',
          h(
            'header.pt-bcards-head',
            h('h1.pt-bcards-title', TITLE),
            h('button.pt-bcards-new', { type: 'button' }, BOOK)
          ),
          h(
            'div.pt-bcards-tabs',
            { role: 'tablist', 'aria-label': TITLE },
            h(
              'button.pt-bcards-tab',
              { type: 'button', role: 'tab', 'aria-selected': 'true', 'aria-controls': 'pt-bcards-up' },
              both('القادمة', 'Upcoming'),
              h('span.pt-bcards-count', '3')
            ),
            h(
              'button.pt-bcards-tab',
              { type: 'button', role: 'tab', 'aria-selected': 'false', 'aria-controls': 'pt-bcards-past' },
              both('السابقة', 'Past'),
              h('span.pt-bcards-count', '12')
            )
          ),
          h(
            'section.pt-bcards-panel',
            { id: 'pt-bcards-up', role: 'tabpanel' },
            h(
              'ul.pt-bcards-list',
              UPCOMING.map(function (b) {
                return bcard(b, false);
              })
            )
          ),
          h(
            'section.pt-bcards-panel',
            { id: 'pt-bcards-past', role: 'tabpanel', hidden: '' },
            h(
              'ul.pt-bcards-list',
              PAST.map(function (b) {
                return bcard(b, true);
              })
            )
          )
        ),
        css:
          '.pt-bcards' +
          BASE +
          '.pt-bcards-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-3); }\n' +
          titleCss('pt-bcards') +
          newCss('pt-bcards') +
          srCss('pt-bcards') +
          '.pt-bcards-tabs { display: grid; grid-template-columns: 1fr 1fr; border-block-end: 1px solid var(--color-border); }\n' +
          '.pt-bcards-tab { display: inline-flex; align-items: center; justify-content: center; gap: var(--space-2); min-block-size: 48px; border: 0; border-block-end: 3px solid transparent; background: none; color: var(--color-muted-text); font: inherit; }\n' +
          '.pt-bcards-tab[aria-selected="true"] { border-block-end-color: var(--color-primary); color: var(--color-on-surface); font-weight: 700; }\n' +
          '.pt-bcards-count { min-inline-size: 24px; padding-inline: var(--space-2); border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-on-surface) 8%, transparent); font-family: var(--font-numerals); font-size: var(--font-size-sm); font-weight: 600; }\n' +
          '.pt-bcards-tab[aria-selected="true"] .pt-bcards-count { background: color-mix(in srgb, var(--color-primary) 16%, transparent); color: var(--color-accent-text); }\n' +
          '.pt-bcards-panel[hidden] { display: none; }\n' +
          '.pt-bcards-list { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--space-3); }\n' +
          '.pt-bcards-card { display: grid; grid-template-columns: 64px minmax(0, 1fr); gap: var(--space-3) var(--space-4); padding: var(--space-4); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }\n' +
          '.pt-bcards-today { border-color: var(--color-primary); box-shadow: var(--shadow-sm); }\n' +
          '.pt-bcards-date { align-self: start; display: grid; justify-items: center; padding-block: var(--space-2); border-radius: var(--radius-md); background: color-mix(in srgb, var(--color-primary) 10%, var(--color-surface)); text-align: center; line-height: 1.25; }\n' +
          '.pt-bcards-today .pt-bcards-date { background: var(--color-primary); color: var(--color-on-primary); }\n' +
          '.pt-bcards-wd, .pt-bcards-mon { font-size: var(--font-size-sm); }\n' +
          '.pt-bcards-wd { opacity: 0.8; }\n' +
          '.pt-bcards-mon { font-weight: 600; }\n' +
          '.pt-bcards-day { font-family: var(--font-numerals); font-size: var(--font-size-2xl); font-weight: 700; }\n' +
          '.pt-bcards-body { min-inline-size: 0; display: grid; align-content: start; gap: var(--space-1); }\n' +
          '.pt-bcards-top { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-2); }\n' +
          '.pt-bcards-time { font-family: var(--font-numerals); font-size: var(--font-size-sm); font-weight: 700; color: var(--color-accent-text); }\n' +
          statusCss('pt-bcards') +
          '.pt-bcards-what { margin: 0; font-size: var(--font-size-base); font-weight: 700; }\n' +
          '.pt-bcards-meta { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-bcards-keys { grid-column: 1 / -1; display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); padding-block-start: var(--space-3); border-block-start: 1px solid var(--color-border); }\n' +
          '.pt-bcards-keys button { min-block-size: 44px; padding-inline: var(--space-4); border-radius: var(--button-radius); font: inherit; font-weight: 600; }\n' +
          '.pt-bcards-change, .pt-bcards-again { border: 1px solid var(--color-control-border); background: var(--color-surface); color: var(--color-on-surface); }\n' +
          '.pt-bcards-cancel { border: 0; background: none; color: var(--color-danger); }\n' +
          '.pt-bcards-keys button:disabled { opacity: 0.5; cursor: not-allowed; }\n' +
          '.pt-bcards-late { flex-basis: 100%; margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-bcards-late a, .pt-bcards-link { color: var(--color-accent-text); font-weight: 600; }\n' +
          '.pt-bcards-late bdi { font-family: var(--font-numerals); white-space: nowrap; }\n' +
          '.pt-bcards-link { margin-inline-start: auto; font-size: var(--font-size-sm); }\n' +
          '@media (min-width: 768px) {\n  .pt-bcards { padding: var(--space-6); gap: var(--space-5); }\n  .pt-bcards-title { font-size: var(--font-size-2xl); }\n  .pt-bcards-tabs { max-inline-size: 420px; }\n  .pt-bcards-list { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-4); }\n}'
      },
      {
        id: 'next',
        name: both('القادم أولًا', 'Next up first'),
        fit: both(
          'حين يهمّ الحجز القادم وحده أكثر من غيره: موعد بعد يومين، رحلة تقلع قريبًا، فعالية الأسبوع',
          'When the next booking matters more than the rest: an appointment in two days, a flight soon, this week’s event'
        ),
        layout: both(
          [
            'في الأعلى: العنوان وعدد الحجوزات القادمة في البداية، وزر بإطار «احجز موعدًا» في النهاية (الزر الأساسي الوحيد في الشاشة هو الذي في بطاقة القادم).',
            'ثم بطاقة كبيرة للحجز القادم على لون فاتح من الأساسي: «موعدك القادم» صغيرًا، ثم العدّ التنازلي بأرقام كبيرة عريضة («بعد يومين و3 ساعات»)، ثم ما حُجز عنوانًا، ثم قائمة تفاصيل بعناوين باهتة (الموعد، مع، المكان، الحالة بنقطة وكلمة).',
            'في البطاقة الإجراء الرئيسي زرًّا أساسيًا بعرضها (الاتجاهات، أو تسجيل الوصول لرحلة، أو «سأحضر» لفعالية) وتحته زر بإطار «أضف إلى التقويم»، ثم رابطا «تغيير الموعد» و«إلغاء» في سطر، وسطر باهت يقول متى يُفتح تسجيل الوصول.',
            'تحتها «بعدها»: الحجوزات الباقية مجمّعة باليوم، لكل يوم عنوان صغير باهت، ثم صفوف صغيرة في بطاقة واحدة يفصلها خط رفيع: الوقت بالأرقام في البداية، ثم ما حُجز ومع من وأين، وشارة الحالة في النهاية، والصف كله يفتح الحجز.',
            'في النهاية رابط «المواعيد السابقة».',
            'من 768px: البطاقة الكبيرة في عمود جانبي بعرض 340px في جهة النهاية تبقى ظاهرة عند التمرير، والقائمة في العمود الرئيسي.'
          ],
          [
            'At the top: the title and the number of upcoming bookings at the start, and an outlined «Book an appointment» key at the end (the screen’s one primary key is the one in the next-up card).',
            'Then a large card for the next booking on a light tint of the primary colour: «Your next appointment» small, then the countdown in large bold numerals («In 2 days and 3 hours»), then what is booked as a heading, then a list of details with muted labels (when, with, where, the status with a dot and a word).',
            'In the card the main action is a full-width primary key (directions, or check-in for a flight, or «Going» for an event) with an outlined «Add to calendar» key under it, then «Reschedule» and «Cancel» links on one line, and a muted line saying when check-in opens.',
            'Under it «After that»: the remaining bookings grouped by day, each day with a small muted heading, then small rows in one card split by thin lines: the time in numerals at the start, then what is booked, with whom and where, and the status chip at the end; the whole row opens the booking.',
            'At the end a «Past appointments» link.',
            'From 768px: the large card is a side column 340px wide at the end that stays in view while scrolling, and the list takes the main column.'
          ]
        ),
        tree: h(
          'main.pt-bnext',
          h(
            'header.pt-bnext-head',
            h(
              'div',
              h('h1.pt-bnext-title', TITLE),
              h('p.pt-bnext-sub', both('5 مواعيد قادمة', '5 upcoming appointments'))
            ),
            h('button.pt-bnext-new', { type: 'button' }, BOOK)
          ),
          h(
            'section.pt-bnext-hero',
            { 'aria-labelledby': 'pt-bnext-what' },
            h('p.pt-bnext-label', both('موعدك القادم', 'Your next appointment')),
            h(
              'p.pt-bnext-in',
              h('time', { datetime: '2026-12-10T16:30' }, both('بعد يومين و3 ساعات', 'In 2 days and 3 hours'))
            ),
            h('h2.pt-bnext-what', { id: 'pt-bnext-what' }, DENTAL),
            h(
              'dl.pt-bnext-facts',
              h(
                'div',
                h('dt', both('الموعد', 'When')),
                h('dd', both('الخميس 10 ديسمبر، 4:30 م', 'Thu 10 Dec, 4:30 PM'))
              ),
              h('div', h('dt', both('مع', 'With')), h('dd', HIND)),
              h('div', h('dt', both('المكان', 'Where')), h('dd', BASMA)),
              h('div', h('dt', both('الحالة', 'Status')), h('dd', status('pt-bnext', 'ok')))
            ),
            h(
              'div.pt-bnext-go',
              h('a.pt-bnext-main', { href: '#' }, both('الاتجاهات إلى العيادة', 'Directions to the clinic')),
              h('button.pt-bnext-cal', { type: 'button' }, both('أضف إلى التقويم', 'Add to calendar'))
            ),
            h(
              'div.pt-bnext-edit',
              h('button.pt-bnext-text', { type: 'button' }, both('تغيير الموعد', 'Reschedule')),
              h('button.pt-bnext-text.pt-bnext-cancel', { type: 'button' }, both('إلغاء', 'Cancel'))
            ),
            h(
              'p.pt-bnext-note',
              both('يُفتح تسجيل الوصول قبل الموعد بـ 30 دقيقة', 'Check-in opens 30 minutes before the appointment')
            )
          ),
          h(
            'section.pt-bnext-rest',
            { 'aria-labelledby': 'pt-bnext-later' },
            h('h2.pt-bnext-heading', { id: 'pt-bnext-later' }, both('بعدها', 'After that')),
            LATER.map(function (day) {
              return h(
                'div.pt-bnext-day',
                h('h3', day[0]),
                h(
                  'ul.pt-bnext-rows',
                  day[1].map(function (r) {
                    return h(
                      'li',
                      h(
                        'a.pt-bnext-row',
                        { href: '#' },
                        h('span.pt-bnext-at', r[0]),
                        h('span.pt-bnext-info', h('strong', r[1]), h('span', r[2], both('، ', ', '), r[3])),
                        status('pt-bnext', r[4])
                      )
                    );
                  })
                )
              );
            }),
            h('a.pt-bnext-past', { href: '#' }, both('المواعيد السابقة', 'Past appointments'))
          )
        ),
        css:
          '.pt-bnext' +
          BASE +
          '.pt-bnext-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-3); }\n' +
          '.pt-bnext-head > div { display: grid; gap: var(--space-1); min-inline-size: 0; }\n' +
          titleCss('pt-bnext') +
          '.pt-bnext-sub { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); font-family: var(--font-numerals); }\n' +
          newCss('pt-bnext', true) +
          '.pt-bnext-hero { display: grid; gap: var(--space-3); padding: var(--space-5); background: color-mix(in srgb, var(--color-primary) 9%, var(--color-surface)); border: 1px solid color-mix(in srgb, var(--color-primary) 30%, var(--color-border)); border-radius: var(--radius-lg); box-shadow: var(--shadow-sm); }\n' +
          '.pt-bnext-label { margin: 0; font-size: var(--font-size-sm); font-weight: 600; color: var(--color-accent-text); }\n' +
          '.pt-bnext-in { margin: 0; font-family: var(--font-numerals); font-size: var(--font-size-2xl); font-weight: 700; line-height: 1.2; }\n' +
          '.pt-bnext-what { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-lg); }\n' +
          '.pt-bnext-facts { margin: 0; display: grid; gap: var(--space-2); padding-block: var(--space-3); border-block: 1px solid color-mix(in srgb, var(--color-primary) 20%, var(--color-border)); }\n' +
          '.pt-bnext-facts div { display: grid; grid-template-columns: 72px minmax(0, 1fr); align-items: center; gap: var(--space-3); }\n' +
          '.pt-bnext-facts dt { font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-bnext-facts dd { margin: 0; font-weight: 600; }\n' +
          '.pt-bnext-facts dd .pt-bnext-status { justify-self: start; }\n' +
          statusCss('pt-bnext') +
          '.pt-bnext-facts .pt-bnext-status { inline-size: max-content; }\n' +
          '.pt-bnext-go { display: grid; gap: var(--space-2); }\n' +
          '.pt-bnext-main, .pt-bnext-cal { display: flex; align-items: center; justify-content: center; min-block-size: 48px; padding-inline: var(--space-4); border-radius: var(--button-radius); font: inherit; font-weight: 700; text-decoration: none; text-align: center; }\n' +
          '.pt-bnext-main { background: var(--color-primary); color: var(--color-on-primary); }\n' +
          '.pt-bnext-cal { border: 1px solid var(--color-control-border); background: var(--color-surface); color: var(--color-on-surface); }\n' +
          '.pt-bnext-edit { display: flex; justify-content: center; gap: var(--space-4); }\n' +
          '.pt-bnext-text { min-block-size: 44px; padding-inline: var(--space-2); border: 0; background: none; color: var(--color-accent-text); font: inherit; font-weight: 600; }\n' +
          '.pt-bnext-cancel { color: var(--color-danger); }\n' +
          '.pt-bnext-note { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); text-align: center; }\n' +
          '.pt-bnext-rest { display: grid; align-content: start; gap: var(--space-3); }\n' +
          '.pt-bnext-heading { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-lg); }\n' +
          '.pt-bnext-day { display: grid; gap: var(--space-2); }\n' +
          '.pt-bnext-day h3 { margin: 0; font-size: var(--font-size-sm); font-weight: 600; color: var(--color-muted-text); }\n' +
          '.pt-bnext-rows { list-style: none; margin: 0; padding: 0; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }\n' +
          '.pt-bnext-rows li + li { border-block-start: 1px solid var(--color-border); }\n' +
          '.pt-bnext-row { display: grid; grid-template-columns: 72px minmax(0, 1fr); align-items: center; gap: var(--space-1) var(--space-3); min-block-size: 64px; padding: var(--space-3) var(--space-4); color: inherit; text-decoration: none; }\n' +
          '.pt-bnext-at { grid-row: span 2; align-self: start; font-family: var(--font-numerals); font-weight: 700; }\n' +
          '.pt-bnext-info { min-inline-size: 0; display: grid; }\n' +
          '.pt-bnext-info span { font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-bnext-row .pt-bnext-status { justify-self: start; }\n' +
          '.pt-bnext-past { justify-self: center; display: inline-flex; align-items: center; min-block-size: 44px; color: var(--color-accent-text); font-weight: 600; }\n' +
          '@media (min-width: 768px) {\n  .pt-bnext { grid-template-columns: minmax(0, 1fr) 340px; column-gap: var(--space-6); row-gap: var(--space-5); padding: var(--space-6); }\n  .pt-bnext-head { grid-column: 1 / -1; }\n  .pt-bnext-title { font-size: var(--font-size-2xl); }\n  .pt-bnext-hero { grid-column: 2; grid-row: 2; align-self: start; position: sticky; inset-block-start: var(--space-6); }\n  .pt-bnext-rest { grid-column: 1; grid-row: 2; }\n  .pt-bnext-row { grid-template-columns: 80px minmax(0, 1fr) auto; }\n  .pt-bnext-at { grid-row: auto; align-self: center; }\n}'
      },
      {
        id: 'rows',
        name: both('صفوف بالتاريخ', 'Rows by date'),
        fit: both(
          'لحجوزات كثيرة يُبحث فيها ويُصفّى بالحالة: مواعيد مراجع دائم، فعاليات مجتمع على مدى أشهر',
          'For many bookings that get searched and filtered by status: a regular patient’s visits, a community’s events over months'
        ),
        layout: both(
          [
            'في الأعلى: العنوان والعدد في البداية وزر أساسي «احجز موعدًا» في النهاية؛ ثم حقل بحث بعرض الشاشة وتحته قائمة منسدلة بعنوان «الحالة».',
            'ثم الحجوزات مجمّعة بالشهر، الأحدث أولًا: لكل شهر عنوان صغير باهت يبقى ظاهرًا أعلى الشاشة عند التمرير، وتحته صفوف في بطاقة واحدة يفصلها خط رفيع.',
            'على الجوال كل صف: في البداية رقم اليوم كبيرًا واسم اليوم تحته، ثم ما حُجز رابطًا عريضًا ومع من، ثم المكان باهتًا، ثم الوقت بالأرقام وشارة الحالة (نقطة وكلمة) في النهاية؛ وزر «⋯» في نهاية الصف يفتح التغيير والإلغاء وإعادة الحجز.',
            'لا تمرير جانبي: الأسطر الطويلة تلتف، ولكل صف ما يخص الشاشة (رقم الحجز، المقاعد، المجموعة) في سطر المكان.',
            'من 768px: الصفوف شبكة أعمدة كالجدول (التاريخ، الموعد ومع من، المكان، الوقت، الحالة، «⋯») فوقها سطر عناوين الأعمدة باهتًا، والبحث والحالة في سطر واحد؛ وتبقى قائمة لا جدولًا.'
          ],
          [
            'At the top: the title and the count at the start and a primary «Book an appointment» key at the end; then a full-width search field with a «Status» drop-down under it.',
            'Then the bookings grouped by month, newest first: each month has a small muted heading that stays at the top of the screen while scrolling, with its rows under it in one card split by thin lines.',
            'On a phone each row: at the start the day number large with the weekday under it, then what is booked as a bold link and with whom, then the place muted, then the time in numerals and the status chip (a dot and a word) at the end; a «⋯» key at the end of the row opens reschedule, cancel and book again.',
            'No sideways scrolling: long lines wrap, and what a screen needs per row (a booking number, the seats, the group) goes on the place line.',
            'From 768px: the rows become a grid of columns like a table (date, appointment and with whom, place, time, status, «⋯») under a muted line of column titles, with the search and the status on one line; it stays a list, not a table.'
          ]
        ),
        tree: h(
          'main.pt-brows',
          h(
            'header.pt-brows-head',
            h(
              'div',
              h('h1.pt-brows-title', both('المواعيد', 'Appointments')),
              h('p.pt-brows-sub', both('24 موعدًا', '24 appointments'))
            ),
            h('button.pt-brows-new', { type: 'button' }, BOOK)
          ),
          h(
            'div.pt-brows-tools',
            { role: 'search' },
            h(
              'label.pt-brows-search',
              h('span.pt-brows-sr', both('ابحث في المواعيد', 'Search appointments')),
              h('input', { type: 'search', placeholder: both('ابحث بالخدمة أو المختص', 'Search by service or person') })
            ),
            h(
              'label.pt-brows-filter',
              h('span', both('الحالة', 'Status')),
              h(
                'select',
                h('option', both('كل الحالات', 'All statuses')),
                Object.keys(STATUS).map(function (k) {
                  return h('option', STATUS[k][0]);
                })
              )
            )
          ),
          h(
            'div.pt-brows-cols',
            { 'aria-hidden': 'true' },
            h('span', both('التاريخ', 'Date')),
            h('span', both('الموعد', 'Appointment')),
            h('span', both('المكان', 'Place')),
            h('span', both('الوقت', 'Time')),
            h('span', both('الحالة', 'Status')),
            h('span')
          ),
          MONTHS.map(function (m) {
            return h(
              'section.pt-brows-month',
              h('h2', m[0]),
              h(
                'ul.pt-brows-list',
                m[1].map(function (r) {
                  return h(
                    'li.pt-brows-row',
                    h('span.pt-brows-date', h('b', r[0]), h('span', r[1])),
                    h(
                      'div.pt-brows-main',
                      h('a', { href: '#' }, r[2]),
                      h('span', h('span.pt-brows-sr', both('مع ', 'With ')), r[3])
                    ),
                    h('span.pt-brows-place', r[4]),
                    h('span.pt-brows-at', r[5]),
                    status('pt-brows', r[6]),
                    h(
                      'button.pt-brows-menu',
                      {
                        type: 'button',
                        'aria-haspopup': 'menu',
                        'aria-expanded': 'false',
                        'aria-label': both('خيارات الموعد', 'Appointment options')
                      },
                      '⋯'
                    )
                  );
                })
              )
            );
          })
        ),
        css:
          '.pt-brows' +
          BASE +
          '.pt-brows-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-3); }\n' +
          '.pt-brows-head > div { display: grid; gap: var(--space-1); min-inline-size: 0; }\n' +
          titleCss('pt-brows') +
          '.pt-brows-sub { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); font-family: var(--font-numerals); }\n' +
          newCss('pt-brows') +
          srCss('pt-brows') +
          '.pt-brows-tools { display: grid; gap: var(--space-3); }\n' +
          '.pt-brows-tools input, .pt-brows-tools select { box-sizing: border-box; inline-size: 100%; min-inline-size: 0; min-block-size: 44px; padding-inline: var(--space-3); border: 1px solid var(--color-control-border); border-radius: var(--input-radius); background: var(--color-surface); color: inherit; font: inherit; }\n' +
          '.pt-brows-filter { display: grid; grid-template-columns: auto minmax(0, 1fr); align-items: center; gap: var(--space-3); font-size: var(--font-size-sm); font-weight: 600; }\n' +
          '.pt-brows-filter select { font-weight: 400; }\n' +
          '.pt-brows-cols { display: none; }\n' +
          '.pt-brows-month { display: grid; gap: var(--space-2); }\n' +
          '.pt-brows-month h2 { position: sticky; inset-block-start: 0; z-index: 1; margin: 0; padding-block: var(--space-2); background: var(--color-background); font-size: var(--font-size-sm); font-weight: 600; color: var(--color-muted-text); }\n' +
          '.pt-brows-list { list-style: none; margin: 0; padding: 0; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }\n' +
          '.pt-brows-row { display: grid; grid-template-columns: 48px minmax(0, 1fr) auto; align-items: center; gap: var(--space-1) var(--space-3); padding: var(--space-3) var(--space-4); }\n' +
          '.pt-brows-row + .pt-brows-row { border-block-start: 1px solid var(--color-border); }\n' +
          '.pt-brows-date { grid-row: 1 / span 3; grid-column: 1; align-self: start; display: grid; justify-items: center; padding-block: var(--space-1); border-radius: var(--radius-md); background: color-mix(in srgb, var(--color-on-surface) 5%, transparent); line-height: 1.25; }\n' +
          '.pt-brows-date b { font-family: var(--font-numerals); font-size: var(--font-size-lg); }\n' +
          '.pt-brows-date span { font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-brows-main { grid-row: 1; grid-column: 2; min-inline-size: 0; display: grid; }\n' +
          '.pt-brows-main a { color: var(--color-on-surface); font-weight: 700; text-decoration: none; }\n' +
          '.pt-brows-main > span, .pt-brows-place { font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-brows-place { grid-row: 2; grid-column: 2 / -1; min-inline-size: 0; }\n' +
          '.pt-brows-at { grid-row: 3; grid-column: 2; font-family: var(--font-numerals); font-size: var(--font-size-sm); font-weight: 600; }\n' +
          statusCss('pt-brows') +
          '.pt-brows-row .pt-brows-status { grid-row: 3; grid-column: 3; justify-self: end; }\n' +
          '.pt-brows-menu { grid-row: 1; grid-column: 3; justify-self: end; inline-size: 44px; block-size: 44px; border: 0; border-radius: var(--radius-full); background: none; color: var(--color-muted-text); font: inherit; font-size: var(--font-size-lg); font-weight: 700; }\n' +
          '@media (min-width: 768px) {\n  .pt-brows { padding: var(--space-6); gap: var(--space-5); }\n  .pt-brows-title { font-size: var(--font-size-2xl); }\n  .pt-brows-tools { grid-template-columns: minmax(0, 1fr) 280px; }\n  .pt-brows-cols, .pt-brows-row { grid-template-columns: 64px minmax(0, 2fr) minmax(0, 1.4fr) 96px 180px 44px; column-gap: var(--space-4); }\n  .pt-brows-cols { display: grid; margin-block-end: calc(var(--space-3) * -1); padding-inline: var(--space-4); font-size: var(--font-size-sm); font-weight: 600; color: var(--color-muted-text); }\n  .pt-brows-row > * { grid-row: 1; }\n  .pt-brows-date { grid-row: 1; grid-column: 1; align-self: center; }\n  .pt-brows-main { grid-column: 2; }\n  .pt-brows-place { grid-column: 3; }\n  .pt-brows-at { grid-column: 4; }\n  .pt-brows-row .pt-brows-status { grid-row: 1; grid-column: 5; justify-self: start; }\n  .pt-brows-menu { grid-column: 6; }\n}'
      }
    ]
  };
});
