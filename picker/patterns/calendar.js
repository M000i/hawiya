/*
 * Pattern «Calendar» (catalog plan, phase 3, batch 3, 2026-12-08): time laid out to be seen at a glance: a team's due
 * dates on the days of a month, who is off and when, a staff member's appointments in the hours of a week, an event's
 * sessions day by day. Three forms: a month, a week by the hour, an agenda by day. Each form is its markup (a tree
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
    return both(w.ar + ' ' + d + ' ديسمبر', w.en + ' ' + d + ' December');
  }
  function srCss(c) {
    return (
      '.' +
      c +
      '-sr { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }\n'
    );
  }
  // The month's previous and next keys: in Arabic the previous month is on the right and points that way.
  function stepKeys(c, what) {
    return [
      h('button.' + c + '-step', { type: 'button', 'aria-label': what[0] }, both('›', '‹')),
      h('h2', what[2]),
      h('button.' + c + '-step', { type: 'button', 'aria-label': what[1] }, both('‹', '›'))
    ];
  }
  function navCss(c) {
    return (
      '.' +
      c +
      '-nav { display: flex; align-items: center; gap: var(--space-2); }\n' +
      '.' +
      c +
      '-nav h2 { margin: 0; min-inline-size: 0; flex: 1; font-size: var(--font-size-lg); text-align: center; }\n' +
      '.' +
      c +
      '-step { flex: none; inline-size: 44px; block-size: 44px; border: 1px solid var(--color-border); border-radius: var(--radius-full); background: var(--color-surface); color: inherit; font: inherit; font-size: var(--font-size-lg); }\n' +
      '.' +
      c +
      '-today { flex: none; min-block-size: 44px; padding-inline: var(--space-4); border: 1px solid var(--color-control-border); border-radius: var(--radius-full); background: var(--color-surface); color: inherit; font: inherit; font-weight: 600; }\n'
    );
  }
  // A two-key switch (month or week, day or week): the pressed one is filled, not the colour alone.
  function views(c, keys, on) {
    return h(
      'div.' + c + '-views',
      { role: 'group', 'aria-label': both('طريقة العرض', 'View') },
      keys.map(function (k, i) {
        return h('button', { type: 'button', 'aria-pressed': i === on ? 'true' : 'false' }, k);
      })
    );
  }
  function viewsCss(c) {
    return (
      '.' +
      c +
      '-views { display: inline-flex; padding: 2px; border: 1px solid var(--color-border); border-radius: var(--radius-full); background: var(--color-surface); }\n' +
      '.' +
      c +
      '-views button { min-block-size: 40px; padding-inline: var(--space-4); border: 0; border-radius: var(--radius-full); background: none; color: var(--color-muted-text); font: inherit; font-size: var(--font-size-sm); font-weight: 600; }\n' +
      '.' +
      c +
      '-views button[aria-pressed="true"] { background: var(--color-on-surface); color: var(--color-background); }\n'
    );
  }
  var BASE =
    ' { box-sizing: border-box; min-block-size: 100%; display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: var(--space-4); padding: var(--space-4); background: var(--color-background); color: var(--color-on-surface); font-family: var(--font-body); line-height: var(--line-height); overflow-wrap: anywhere; }\n';

  /* ---------- the month: a team's due dates, coloured by project ---------- */
  var PROJ = {
    bun: [both('موقع مقهى بُن', 'Bun Café site'), 'primary', '9'],
    rihla: [both('تطبيق رِحلة', 'Rihla app'), 'secondary', '7'],
    misk: [both('هوية عطور مسك', 'Misk perfumes identity'), 'success', '8']
  };
  var DUE = {
    3: [[both('مسودة الصفحة الرئيسية', 'Home page draft'), 'bun']],
    7: [[both('جلسة تصوير المنتجات', 'Product photo shoot'), 'misk']],
    9: [[both('اختبار المستخدمين', 'User testing'), 'rihla']],
    10: [[both('تسليم الشعار', 'Logo handover'), 'misk']],
    14: [
      [both('مراجعة الأسعار', 'Pricing review'), 'bun'],
      [both('قائمة الشاشات', 'Screen list'), 'rihla']
    ],
    16: [
      [both('إطلاق النسخة التجريبية', 'Beta launch'), 'rihla', both('فهد العتيبي', 'Fahad Alotaibi')],
      [both('مراجعة المحتوى', 'Content review'), 'bun', both('سارة القحطاني', 'Sara Alqahtani')],
      [both('ألوان العبوة', 'Packaging colours'), 'misk', both('نورة الشهري', 'Noura Alshehri')],
      [both('تقرير الأداء', 'Performance report'), 'bun', both('ريم الدوسري', 'Reem Aldosari')],
      [both('اجتماع العميل', 'Client meeting'), 'misk', both('عبدالله الحربي', 'Abdullah Alharbi')]
    ],
    21: [[both('دليل الهوية', 'Brand guide'), 'misk']],
    23: [[both('ربط الدفع', 'Payment hookup'), 'rihla']],
    24: [[both('نشر الموقع', 'Site goes live'), 'bun']],
    29: [[both('طباعة العبوات', 'Packaging print'), 'misk']],
    30: [[both('مراجعة الربع', 'Quarter review'), 'rihla']]
  };
  var LOOSE = [
    [both('كتابة نصوص الصفحات', 'Page copy'), 'bun'],
    [both('أيقونات التطبيق', 'App icons'), 'rihla'],
    [both('بطاقات العمل', 'Business cards'), 'misk']
  ];
  function chipOf(it) {
    return h(
      'li.pt-cmonth-chip.pt-cmonth-c-' + it[1],
      it[0],
      h('span.pt-cmonth-sr', both('، ' + PROJ[it[1]][0].ar, ', ' + PROJ[it[1]][0].en))
    );
  }
  function cell(d, out) {
    if (out) return h('li.pt-cmonth-cell', h('span.pt-cmonth-out', String(d)));
    var items = DUE[d] || [];
    var n = items.length;
    var count = n
      ? both('، ' + (n === 1 ? 'مهمة واحدة' : n + ' مهام'), ', ' + n + (n === 1 ? ' task' : ' tasks'))
      : null;
    var label = count ? both(dateOf(d).ar + count.ar, dateOf(d).en + count.en) : dateOf(d);
    var attrs = { type: 'button', 'aria-label': label, 'aria-pressed': d === 16 ? 'true' : 'false' };
    if (d === 8) attrs['aria-current'] = 'date';
    var shown = items.slice(0, n > 3 ? 3 : n).map(chipOf);
    if (n > 3)
      shown.push(
        h('li', h('button.pt-cmonth-more', { type: 'button' }, both('+' + (n - 3) + ' أخرى', '+' + (n - 3) + ' more')))
      );
    return h(
      d === 8 ? 'li.pt-cmonth-cell.pt-cmonth-now' : 'li.pt-cmonth-cell',
      h('button.pt-cmonth-date', attrs, String(d), d === 8 ? h('span.pt-cmonth-sr', both(' اليوم', ' today')) : null),
      n ? h('ul.pt-cmonth-items', shown) : null
    );
  }
  // Each project's colour, written out per project (the identity defines no variable of its own for it).
  function colourCss(c, wide) {
    var out = '';
    Object.keys(PROJ).forEach(function (k) {
      var v = 'var(--color-' + PROJ[k][1] + ')';
      var p = '.' + c + '-c-' + k;
      out += wide
        ? '  .' +
          c +
          '-chip' +
          p +
          ' { border-inline-start-color: ' +
          v +
          '; background: color-mix(in srgb, ' +
          v +
          ' 14%, var(--color-surface)); }\n'
        : '.' +
          c +
          '-chip' +
          p +
          ' { background: ' +
          v +
          '; }\n' +
          '.' +
          c +
          '-day li' +
          p +
          ' { border-inline-start-color: ' +
          v +
          '; background: color-mix(in srgb, ' +
          v +
          ' 10%, var(--color-surface)); }\n' +
          p +
          ' .' +
          c +
          '-swatch { background: ' +
          v +
          '; }\n' +
          '.' +
          c +
          '-loose li' +
          p +
          ' { border-inline-start-color: ' +
          v +
          '; }\n';
    });
    return out;
  }

  /* ---------- the week: a staff member's appointments, in quarter hours from 2 PM to 9 PM ---------- */
  var STATUS = {
    done: [both('حضر', 'Arrived'), 'success'],
    ok: [both('مؤكد', 'Confirmed'), 'info'],
    wait: [both('بانتظار التأكيد', 'Unconfirmed'), 'warning'],
    miss: [both('لم يحضر', 'No-show'), 'danger']
  };
  // [first quarter-hour row, rows, customer, service, status]
  var APPTS = [
    [
      [1, 3, both('هند الشهري', 'Hind Alshehri'), both('قص أطراف', 'Trim'), 'done'],
      [9, 4, both('منيرة الدوسري', 'Munira Aldosari'), both('صبغة جذور', 'Root colour'), 'done'],
      [22, 4, both('أمل الرشيد', 'Amal Alrasheed'), both('تسريحة', 'Styling'), 'miss']
    ],
    [
      [1, 4, both('العنود الحربي', 'Alanoud Alharbi'), both('علاج كيراتين', 'Keratin'), 'done'],
      [11, 3, both('شهد المالكي', 'Shahad Almalki'), both('قص وتصفيف', 'Cut and style'), 'done'],
      [23, 3, both('وعد العمري', 'Waad Alomari'), both('تسريحة', 'Styling'), 'done']
    ],
    [
      [1, 3, both('نوف السبيعي', 'Nouf Alsubaie'), both('قص وتصفيف', 'Cut and style'), 'done'],
      [7, 4, both('لمى العمري', 'Lama Alomari'), both('صبغة كاملة', 'Full colour'), 'done'],
      [11, 3, both('جود القرني', 'Joud Alqarni'), both('تسريحة مناسبة', 'Event styling'), 'wait'],
      [17, 3, both('ريما الشمري', 'Rima Alshammari'), both('قص أطراف', 'Trim'), 'ok'],
      [23, 4, both('دانة الغامدي', 'Dana Alghamdi'), both('علاج كيراتين', 'Keratin'), 'ok']
    ],
    [
      [7, 3, both('رزان القحطاني', 'Razan Alqahtani'), both('قص وتصفيف', 'Cut and style'), 'ok'],
      [16, 4, both('سلمى البقمي', 'Salma Albuqami'), both('صبغة جذور', 'Root colour'), 'wait'],
      [24, 3, both('أروى الزهراني', 'Arwa Alzahrani'), both('تسريحة', 'Styling'), 'ok']
    ],
    [
      [1, 3, both('مها العتيبي', 'Maha Alotaibi'), both('قص أطراف', 'Trim'), 'ok'],
      [10, 4, both('جواهر السهلي', 'Jawaher Alsahli'), both('صبغة كاملة', 'Full colour'), 'ok'],
      [22, 3, both('ليان الشهري', 'Layan Alshehri'), both('تسريحة مناسبة', 'Event styling'), 'ok']
    ],
    null,
    [
      [7, 4, both('غادة الحربي', 'Ghada Alharbi'), both('علاج كيراتين', 'Keratin'), 'ok'],
      [25, 4, both('تالا العنزي', 'Tala Alanazi'), both('صبغة كاملة', 'Full colour'), 'wait']
    ]
  ];
  var PRAYERS = [
    [5, both('صلاة العصر', 'Asr prayer')],
    [14, both('صلاة المغرب', 'Maghrib prayer')],
    [20, both('صلاة العشاء', 'Isha prayer')]
  ];
  var HOURS = ['2', '3', '4', '5', '6', '7', '8'];
  function rowAt(start, span) {
    return 'grid-row: ' + start + ' / span ' + span;
  }
  function weekCol(i) {
    var d = 6 + i;
    var label = dateOf(d);
    var kids = [];
    if (!APPTS[i])
      kids.push(
        h(
          'div.pt-cweek-shut',
          { style: rowAt(1, 28) },
          h('b', both('مغلق', 'Closed')),
          h('span', both('الجمعة إجازة الفرع', 'Fridays the branch is closed'))
        )
      );
    else {
      PRAYERS.forEach(function (p) {
        kids.push(h('div.pt-cweek-block', { style: rowAt(p[0], 2) }, p[1]));
      });
      APPTS[i].forEach(function (a) {
        kids.push(
          h(
            'button.pt-cweek-appt.pt-cweek-is-' + a[4],
            { type: 'button', style: rowAt(a[0], a[1]) },
            h('b', a[2]),
            h('span', a[3]),
            h('span.pt-cweek-status', STATUS[a[4]][0])
          )
        );
      });
      if (d === 8)
        kids.push(
          h('div.pt-cweek-line', { style: 'grid-row: 9' }, h('span.pt-cweek-sr', both('الآن 4:10 م', 'Now 4:10 PM')))
        );
    }
    return h(
      d === 8 ? 'div.pt-cweek-col.pt-cweek-on' : 'div.pt-cweek-col',
      { role: 'group', 'aria-label': label },
      kids
    );
  }
  function weekStatusCss(c) {
    var out = '';
    Object.keys(STATUS).forEach(function (k) {
      var v = 'var(--color-' + STATUS[k][1] + ')';
      out +=
        '.' +
        c +
        '-appt.' +
        c +
        '-is-' +
        k +
        ' { border-inline-start-color: ' +
        v +
        '; background: color-mix(in srgb, ' +
        v +
        ' 14%, var(--color-surface)); }\n';
    });
    return out;
  }

  /* ---------- the agenda: a conference's sessions on day one ---------- */
  var KIND = {
    keynote: both('كلمة رئيسية', 'Keynote'),
    talk: both('محاضرة', 'Talk'),
    workshop: both('ورشة', 'Workshop'),
    panel: both('حوار', 'Panel')
  };
  var TRACK = {
    design: both('التصميم', 'Design'),
    eng: both('الهندسة', 'Engineering'),
    product: both('المنتج', 'Product')
  };
  function mins(n) {
    return both(n + ' دقيقة', n + ' min');
  }
  // A session: time, length, kind, track, title, room, speaker, starred, clash, abstract.
  var SESSIONS = [
    {
      at: both('9:00 ص', '9:00 AM'),
      len: 30,
      kind: 'keynote',
      track: 'design',
      title: both('التصميم يبدأ من الكلمة', 'Design starts with the words'),
      room: both('القاعة الكبرى', 'Main hall'),
      who: both('د. هيفاء المطيري', 'Dr Haifa Almutairi'),
      star: true
    },
    {
      at: both('9:45 ص', '9:45 AM'),
      len: 45,
      kind: 'talk',
      track: 'eng',
      title: both('أنظمة تصميم تُقرأ في الاتجاهين', 'Design systems that read both ways'),
      room: both('القاعة ب', 'Hall B'),
      who: both('م. عمر الزهراني', 'Omar Alzahrani'),
      about: both(
        'كيف تبني مكتبة مكونات واحدة تعمل بالعربية والإنجليزية دون نسختين، بالخصائص المنطقية وأمثلة من مشاريع حقيقية.',
        'How to build one component library that works in Arabic and English without two copies, with logical properties and examples from real projects.'
      )
    },
    { pause: both('استراحة قهوة', 'Coffee break'), at: both('10:30 ص', '10:30 AM'), len: 30 },
    {
      at: both('11:00 ص', '11:00 AM'),
      len: 50,
      kind: 'workshop',
      track: 'product',
      title: both('كتابة واجهات عربية واضحة', 'Writing clear Arabic interfaces'),
      room: both('قاعة الورش 2', 'Workshop room 2'),
      who: both('نورة السديري', 'Noura Alsudairi'),
      star: true,
      clash: true
    },
    {
      at: both('11:00 ص', '11:00 AM'),
      len: 45,
      kind: 'panel',
      track: 'product',
      title: both('من الفكرة إلى أول ألف عميل', 'From the idea to the first thousand customers'),
      room: both('القاعة ب', 'Hall B'),
      who: both('فهد القحطاني وسارة العتيبي', 'Fahad Alqahtani and Sara Alotaibi'),
      star: true,
      clash: true
    },
    { pause: both('صلاة الظهر والغداء', 'Noon prayer and lunch'), at: both('11:50 ص', '11:50 AM'), len: 70 },
    {
      at: both('1:00 م', '1:00 PM'),
      len: 45,
      kind: 'talk',
      track: 'design',
      title: both('قياس سهولة الاستخدام دون مختبر', 'Measuring usability without a lab'),
      room: both('القاعة الكبرى', 'Main hall'),
      who: both('ريم الحربي', 'Reem Alharbi'),
      star: true
    }
  ];
  function session(s) {
    if (s.pause)
      return h(
        'li.pt-cagenda-pause',
        h('div.pt-cagenda-when', h('time', s.at), h('span', mins(s.len))),
        h('p', s.pause)
      );
    return h(
      s.star ? 'li.pt-cagenda-item.pt-cagenda-mine' : 'li.pt-cagenda-item',
      h('div.pt-cagenda-when', h('time', s.at), h('span', mins(s.len))),
      h(
        'div.pt-cagenda-body',
        h(
          'p.pt-cagenda-tags',
          h('span.pt-cagenda-kind.pt-cagenda-k-' + s.kind, KIND[s.kind]),
          h('span.pt-cagenda-track', TRACK[s.track])
        ),
        h('h3', s.title),
        h('p.pt-cagenda-meta', h('span', s.room), h('span', s.who)),
        s.about
          ? h(
              'details.pt-cagenda-about',
              { open: '' },
              h('summary', both('نبذة الجلسة', 'About the session')),
              h('p', s.about)
            )
          : null,
        s.clash
          ? h(
              'p.pt-cagenda-clash',
              h('span', { 'aria-hidden': 'true' }, '!'),
              both('تتعارض مع جلسة أخرى في جدولك', 'Clashes with another session in your agenda')
            )
          : null
      ),
      h(
        'button.pt-cagenda-star',
        {
          type: 'button',
          'aria-pressed': s.star ? 'true' : 'false',
          'aria-label': s.star
            ? both('أزل من جدولي', 'Remove from my agenda')
            : both('أضف إلى جدولي', 'Add to my agenda')
        },
        s.star ? '★' : '☆'
      )
    );
  }

  return {
    id: 'calendar',
    forms: [
      {
        id: 'month',
        name: both('شهر', 'Month'),
        fit: both('لمواعيد التسليم والإجازات على أيام الشهر', 'For due dates and leave on the days of a month'),
        layout: both(
          [
            'في الأعلى: العنوان في البداية ومفتاح «شهر | أسبوع» في النهاية، ثم سطر التنقل: زرّا الشهر السابق والتالي على الطرفين والشهر والسنة عريضين بينهما، وزر «اليوم» في نهاية السطر.',
            'ثم الشهر في بطاقة: أسماء الأيام من الأحد، ثم شبكة سبعة أعمدة بخطوط رفيعة؛ عمودا الجمعة والسبت مظلّلان عطلةً، وأيام الشهرين المجاورين أرقام باهتة، واليوم الحالي بإطار بلون الأساسي ونص مخفي «اليوم»، واليوم المختار رقمه في دائرة ممتلئة.',
            'على الجوال: الخلايا صغيرة، تحت كل رقم نقاط ملوّنة بلون مشروع كل عنصر (ثلاث على الأكثر)؛ وتحت الشهر قائمة اليوم المختار: عنوانه بالتاريخ وعدد العناصر، ثم صفوف لكل منها شريط بلون مشروعه واسمه عريضًا واسم المشروع والمسؤول باهتين.',
            'ثم القائمة الجانبية: «المشاريع» (أو أنواع الإجازة) خانات اختيار تُظهر وتُخفي، لكل منها مربع بلونه وعدد عناصره، وسطر يشرح أن المظلّل عطلة؛ ثم «بلا موعد» عناصر تُسحب إلى يوم، لكل منها مقبض سحب.',
            'من 768px: الخلايا أطول، وفي كل خلية الرقم في أعلاها ثم العناصر شرائح بلون خفيف من لون المشروع وخط بلونه في البداية والاسم مختصرًا بنقاط إن طال؛ اليوم المزدحم يعرض ثلاثًا ثم «+2 أخرى»؛ قائمة اليوم المختار تختفي، والقائمة الجانبية عمود بعرض 260px في النهاية.'
          ],
          [
            'At the top: the title at the start and a «Month | Week» switch at the end, then the navigation line: the previous and next month keys at the two ends with the month and year in bold between them, and a «Today» key at the end of the line.',
            'Then the month in a card: the day names from Sunday, then a seven-column grid with thin lines; the Friday and Saturday columns are shaded as the weekend, days of the next and last months are muted numbers, today has a frame in the primary colour and a hidden «Today», and the picked day has its number in a filled circle.',
            'On a phone: the cells are small, with coloured dots under each number, one per item in its project’s colour (three at most); under the month the picked day’s list: a heading with the date and the number of items, then rows, each with a bar in its project’s colour, its name in bold and the project and the person in charge muted.',
            'Then the side list: «Projects» (or leave types) as checkboxes that show and hide, each with a square in its colour and its number of items, and a line saying the shaded days are the weekend; then «No date», items that are dragged onto a day, each with a drag handle.',
            'From 768px: taller cells, each with its number at the top and the items as chips on a light tint of the project colour with a line in that colour at the start and the name cut short with dots when long; a busy day shows three, then «+2 more»; the picked day’s list hides, and the side list is a 260px column at the end.'
          ]
        ),
        tree: h(
          'main.pt-cmonth',
          h(
            'header.pt-cmonth-head',
            h('h1', both('التقويم', 'Calendar')),
            views('pt-cmonth', [both('شهر', 'Month'), both('أسبوع', 'Week')], 0)
          ),
          h(
            'div.pt-cmonth-nav',
            stepKeys('pt-cmonth', [
              both('الشهر السابق', 'Previous month'),
              both('الشهر التالي', 'Next month'),
              both('ديسمبر 2026', 'December 2026')
            ]),
            h('button.pt-cmonth-today', { type: 'button' }, both('اليوم', 'Today'))
          ),
          h(
            'section.pt-cmonth-cal',
            { 'aria-label': both('ديسمبر 2026', 'December 2026') },
            h(
              'ol.pt-cmonth-names',
              { 'aria-hidden': 'true' },
              SHORT.map(function (s) {
                return h('li', s);
              })
            ),
            h(
              'ol.pt-cmonth-grid',
              cell(29, true),
              cell(30, true),
              (function () {
                var out = [];
                for (var d = 1; d <= 31; d++) out.push(cell(d));
                return out;
              })(),
              cell(1, true),
              cell(2, true)
            )
          ),
          h(
            'section.pt-cmonth-day',
            h('h2', dateOf(16), h('span', both('5 مهام', '5 tasks'))),
            h(
              'ul',
              DUE[16].map(function (it) {
                return h('li.pt-cmonth-c-' + it[1], h('b', it[0]), h('span', PROJ[it[1]][0], ' · ', it[2]));
              })
            )
          ),
          h(
            'aside.pt-cmonth-side',
            h(
              'section.pt-cmonth-box',
              h('h2', both('المشاريع', 'Projects')),
              h(
                'ul.pt-cmonth-projects',
                Object.keys(PROJ).map(function (k) {
                  return h(
                    'li',
                    h(
                      'label.pt-cmonth-c-' + k,
                      h('input', { type: 'checkbox', checked: '' }),
                      h('span.pt-cmonth-swatch', { 'aria-hidden': 'true' }),
                      h('span', PROJ[k][0]),
                      h('small', PROJ[k][2])
                    )
                  );
                })
              ),
              h('p.pt-cmonth-weekend', both('المظلّل: الجمعة والسبت عطلة', 'Shaded: Friday and Saturday, the weekend'))
            ),
            h(
              'section.pt-cmonth-box',
              h('h2', both('بلا موعد', 'No date')),
              h('p', both('اسحب مهمة إلى يوم لتحدّد موعدها', 'Drag a task onto a day to give it a date')),
              h(
                'ul.pt-cmonth-loose',
                LOOSE.map(function (it) {
                  return h(
                    'li.pt-cmonth-c-' + it[1],
                    { draggable: 'true' },
                    h('span.pt-cmonth-grip', { 'aria-hidden': 'true' }, '⋮⋮'),
                    h('b', it[0]),
                    h('span', PROJ[it[1]][0])
                  );
                })
              )
            )
          )
        ),
        css:
          '.pt-cmonth' +
          BASE +
          '.pt-cmonth-head { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); }\n' +
          '.pt-cmonth-head h1 { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-xl); }\n' +
          viewsCss('pt-cmonth') +
          navCss('pt-cmonth') +
          srCss('pt-cmonth') +
          colourCss('pt-cmonth', false) +
          '.pt-cmonth-cal { display: grid; gap: var(--space-1); }\n' +
          '.pt-cmonth-names, .pt-cmonth-grid { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); }\n' +
          '.pt-cmonth-names { font-size: var(--font-size-sm); color: var(--color-muted-text); text-align: center; }\n' +
          '.pt-cmonth-grid { gap: 1px; background: var(--color-border); border: 1px solid var(--color-border); border-radius: var(--radius-lg); overflow: clip; }\n' +
          '.pt-cmonth-cell { min-inline-size: 0; min-block-size: 52px; display: grid; align-content: start; justify-items: center; gap: var(--space-1); padding: var(--space-1); background: var(--color-surface); }\n' +
          '.pt-cmonth-cell:nth-child(7n + 6), .pt-cmonth-cell:nth-child(7n) { background: color-mix(in srgb, var(--color-on-surface) 6%, var(--color-surface)); }\n' +
          '.pt-cmonth-date, .pt-cmonth-out { inline-size: 32px; block-size: 32px; display: grid; place-items: center; padding: 0; border: 2px solid transparent; border-radius: var(--radius-full); background: none; color: inherit; font: inherit; font-family: var(--font-numerals); font-size: var(--font-size-sm); font-weight: 600; }\n' +
          '.pt-cmonth-out { color: var(--color-muted-text); font-weight: 400; opacity: 0.6; }\n' +
          '.pt-cmonth-date[aria-current="date"] { color: var(--color-accent-text); font-weight: 700; }\n' +
          '.pt-cmonth-date[aria-pressed="true"] { background: var(--color-primary); border-color: var(--color-primary); color: var(--color-on-primary); }\n' +
          '.pt-cmonth-now { box-shadow: inset 0 0 0 2px var(--color-primary); }\n' +
          '.pt-cmonth-items { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; justify-content: center; gap: 3px; min-inline-size: 0; }\n' +
          '.pt-cmonth-chip { inline-size: 6px; block-size: 6px; overflow: hidden; border-radius: var(--radius-full); background: var(--color-muted-text); color: transparent; font-size: 0; }\n' +
          '.pt-cmonth-items li:has(.pt-cmonth-more) { display: none; }\n' +
          '.pt-cmonth-more { min-block-size: 24px; padding: 0 var(--space-1); border: 0; background: none; color: var(--color-accent-text); font: inherit; font-size: var(--font-size-sm); font-weight: 600; }\n' +
          '.pt-cmonth-day { display: grid; gap: var(--space-2); }\n' +
          '.pt-cmonth-day h2 { margin: 0; display: flex; justify-content: space-between; gap: var(--space-3); font-size: var(--font-size-lg); }\n' +
          '.pt-cmonth-day h2 span { font-size: var(--font-size-sm); font-weight: 400; color: var(--color-muted-text); }\n' +
          '.pt-cmonth-day ul { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--space-2); }\n' +
          '.pt-cmonth-day li { display: grid; gap: 0; padding: var(--space-2) var(--space-3); border-inline-start: 4px solid var(--color-border); border-radius: var(--radius-sm); background: var(--color-surface); }\n' +
          '.pt-cmonth-day li span { font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-cmonth-side { display: grid; gap: var(--space-4); align-content: start; }\n' +
          '.pt-cmonth-box { display: grid; gap: var(--space-2); padding: var(--space-4); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }\n' +
          '.pt-cmonth-box h2 { margin: 0; font-size: var(--font-size-base); }\n' +
          '.pt-cmonth-box p { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-cmonth-projects, .pt-cmonth-loose { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--space-1); }\n' +
          '.pt-cmonth-projects label { display: flex; align-items: center; gap: var(--space-2); min-block-size: 40px; }\n' +
          '.pt-cmonth-projects input { inline-size: 18px; block-size: 18px; margin: 0; accent-color: var(--color-primary); }\n' +
          '.pt-cmonth-swatch { flex: none; inline-size: 12px; block-size: 12px; border-radius: var(--radius-sm); background: var(--color-muted-text); }\n' +
          '.pt-cmonth-projects small { margin-inline-start: auto; font-family: var(--font-numerals); color: var(--color-muted-text); }\n' +
          '.pt-cmonth-weekend { display: flex; align-items: center; gap: var(--space-2); }\n' +
          '.pt-cmonth-weekend::before { content: ""; flex: none; inline-size: 12px; block-size: 12px; border: 1px solid var(--color-border); border-radius: var(--radius-sm); background: color-mix(in srgb, var(--color-on-surface) 6%, var(--color-surface)); }\n' +
          '.pt-cmonth-loose li { display: grid; grid-template-columns: auto minmax(0, 1fr); column-gap: var(--space-2); align-items: center; padding: var(--space-2) var(--space-3); border: 1px dashed var(--color-control-border); border-inline-start: 4px solid var(--color-border); border-radius: var(--radius-md); background: var(--color-background); cursor: grab; }\n' +
          '.pt-cmonth-grip { grid-row: span 2; color: var(--color-muted-text); letter-spacing: -2px; }\n' +
          '.pt-cmonth-loose span:last-child { font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '@media (min-width: 768px) {\n  .pt-cmonth { grid-template-columns: minmax(0, 1fr) 260px; column-gap: var(--space-5); padding: var(--space-6); }\n  .pt-cmonth-head, .pt-cmonth-nav { grid-column: 1 / -1; }\n  .pt-cmonth-head h1 { font-size: var(--font-size-2xl); }\n  .pt-cmonth-nav h2 { flex: none; min-inline-size: 10em; }\n  .pt-cmonth-today { margin-inline-start: auto; }\n  .pt-cmonth-cal { grid-column: 1; }\n  .pt-cmonth-side { grid-column: 2; grid-row: 3; }\n  .pt-cmonth-day { display: none; }\n  .pt-cmonth-cell { min-block-size: 104px; justify-items: stretch; align-content: start; padding: var(--space-1); }\n  .pt-cmonth-date, .pt-cmonth-out { inline-size: 28px; block-size: 28px; }\n  .pt-cmonth-items { display: grid; justify-content: stretch; gap: 2px; }\n  .pt-cmonth-chip { inline-size: auto; block-size: auto; padding: 1px var(--space-1); border-inline-start: 3px solid var(--color-border); border-radius: var(--radius-sm); background: var(--color-surface); color: var(--color-on-surface); font-size: var(--font-size-sm); white-space: nowrap; text-overflow: ellipsis; }\n  .pt-cmonth-items li:has(.pt-cmonth-more) { display: block; }\n' +
          colourCss('pt-cmonth', true) +
          '}'
      },
      {
        id: 'week',
        name: both('أسبوع بالساعات', 'Week by the hour'),
        fit: both(
          'لجدول مختص أو استقبال: مواعيد بطول مدتها وأوقات لا تُحجز',
          'For a staff or front-desk schedule: appointments as long as they last, and times that cannot be booked'
        ),
        layout: both(
          [
            'في الأعلى: العنوان، ثم صف أدوات يلتف: قائمة المختص (أو الفرع)، ومفتاح «يوم | أسبوع»، وزر «+ موعد بلا حجز» بلون الأساسي؛ ثم سطر التنقل: السابق والتالي على الطرفين ومدى الأسبوع بينهما وزر «اليوم».',
            'ثم الجدول في بطاقة: شريط الأيام السبعة من الأحد، في كل زر اسم اليوم المختصر والتاريخ؛ اليوم الحالي ممتلئ بلون الأساسي، والجمعة تحتها كلمة «مغلق».',
            'تحته عمود الساعات في البداية (2 م إلى 8 م، كل ساعة خط رفيع)، ثم عمود اليوم: كل موعد مستطيل بطول مدته، بخلفية خفيفة من لون حالته وخط بلونها في البداية، فيه اسم العميل عريضًا ثم الخدمة ثم الحالة كلمة («حضر»، «مؤكد»، «بانتظار التأكيد»، «لم يحضر»)؛ خط أحمر رفيع يعلّم الآن.',
            'أوقات الصلاة والاستراحة مستطيلات مخطّطة باهتة فيها اسمها ولا تُحجز، واليوم المغلق كله مخطّط وفيه «مغلق».',
            'على الجوال يظهر يوم واحد، ويتنقّل المستخدم بشريط الأيام، ومفتاح «يوم | أسبوع» لا يظهر؛ وتحت الجدول سطر باهت: «اسحب موعدًا إلى وقت فارغ لتغييره».',
            'من 768px: سبعة أعمدة متجاورة بعرض متساوٍ، وشريط الأيام يصير رؤوس الأعمدة فوقها تمامًا، وعمود اليوم الحالي بخلفية خفيفة.'
          ],
          [
            'At the top: the title, then a wrapping row of tools: the staff (or branch) drop-down, a «Day | Week» switch, and a «+ Walk-in» key in the primary colour; then the navigation line: previous and next at the two ends, the week’s range between them, and a «Today» key.',
            'Then the schedule in a card: a strip of the seven days from Sunday, each key with the short day name and the date; today is filled in the primary colour, and Friday has the word «Closed» under it.',
            'Under it the hours column at the start (2 PM to 8 PM, a thin line each hour), then the day column: each appointment is a box as long as it lasts, on a light tint of its status colour with a line in that colour at the start, holding the customer’s name in bold, then the service, then the status as a word («Arrived», «Confirmed», «Unconfirmed», «No-show»); a thin red line marks now.',
            'Prayer and rest times are muted striped boxes with their name, never bookable, and a closed day is striped all the way down with «Closed».',
            'On a phone one day shows and the day strip moves between days; the «Day | Week» switch does not show; under the schedule a muted line: «Drag an appointment to a free time to move it».',
            'From 768px: seven equal columns side by side, the day strip becomes their headings exactly above them, and today’s column has a light tint.'
          ]
        ),
        tree: h(
          'main.pt-cweek',
          h(
            'header.pt-cweek-head',
            h('h1', both('جدول المواعيد', 'Appointments')),
            h(
              'div.pt-cweek-tools',
              h(
                'label.pt-cweek-who',
                h('span.pt-cweek-sr', both('المختصة', 'Staff member')),
                h(
                  'select',
                  h('option', both('هيا العنزي', 'Haya Alanazi')),
                  h('option', both('نوف الحربي', 'Nouf Alharbi')),
                  h('option', both('كل الفريق', 'Whole team'))
                )
              ),
              views('pt-cweek', [both('يوم', 'Day'), both('أسبوع', 'Week')], 1),
              h('button.pt-cweek-add', { type: 'button' }, both('+ موعد بلا حجز', '+ Walk-in'))
            )
          ),
          h(
            'div.pt-cweek-nav',
            stepKeys('pt-cweek', [
              both('الأسبوع السابق', 'Previous week'),
              both('الأسبوع التالي', 'Next week'),
              both('6 – 12 ديسمبر 2026', '6 – 12 December 2026')
            ]),
            h('button.pt-cweek-today', { type: 'button' }, both('اليوم', 'Today'))
          ),
          h(
            'section.pt-cweek-cal',
            { 'aria-label': both('مواعيد الأسبوع', 'The week’s appointments') },
            h(
              'ol.pt-cweek-strip',
              [0, 1, 2, 3, 4, 5, 6].map(function (i) {
                var d = 6 + i;
                return h(
                  'li',
                  h(
                    'button.pt-cweek-day',
                    {
                      type: 'button',
                      'aria-label': dateOf(d),
                      'aria-pressed': d === 8 ? 'true' : 'false'
                    },
                    h('span', SHORT[i]),
                    h('b', String(d)),
                    i === 5 ? h('small', both('مغلق', 'Closed')) : d === 8 ? h('small', both('اليوم', 'Today')) : null
                  )
                );
              })
            ),
            h(
              'div.pt-cweek-body',
              h(
                'div.pt-cweek-hours',
                { 'aria-hidden': 'true' },
                HOURS.map(function (t, i) {
                  return h('span', { style: rowAt(i * 4 + 1, 4) }, both(t + ' م', t + ' PM'));
                })
              ),
              [0, 1, 2, 3, 4, 5, 6].map(weekCol)
            )
          ),
          h(
            'p.pt-cweek-tip',
            both(
              'اسحب موعدًا إلى وقت فارغ لتغييره، ونُبلغ العميل بعد تأكيدك. الأوقات المخطّطة لا تُحجز.',
              'Drag an appointment to a free time to move it; the customer is told once you confirm. Striped times cannot be booked.'
            )
          )
        ),
        css:
          '.pt-cweek' +
          BASE +
          '.pt-cweek-head { display: grid; gap: var(--space-3); }\n' +
          '.pt-cweek-head h1 { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-xl); }\n' +
          '.pt-cweek-tools { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); }\n' +
          '.pt-cweek-who { flex: 1 1 140px; min-inline-size: 0; }\n' +
          '.pt-cweek-who select { box-sizing: border-box; inline-size: 100%; min-block-size: 44px; padding-inline: var(--space-3); border: 1px solid var(--color-control-border); border-radius: var(--radius-full); background: var(--color-surface); color: inherit; font: inherit; }\n' +
          viewsCss('pt-cweek') +
          '.pt-cweek-views { display: none; }\n' +
          '.pt-cweek-add { min-block-size: 44px; padding-inline: var(--space-4); border: 0; border-radius: var(--radius-full); background: var(--color-primary); color: var(--color-on-primary); font: inherit; font-weight: 700; }\n' +
          navCss('pt-cweek') +
          srCss('pt-cweek') +
          weekStatusCss('pt-cweek') +
          '.pt-cweek-cal { display: grid; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); overflow: clip; }\n' +
          '.pt-cweek-strip { list-style: none; margin: 0; padding: var(--space-2); display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: var(--space-1); border-block-end: 1px solid var(--color-border); }\n' +
          '.pt-cweek-day { box-sizing: border-box; inline-size: 100%; min-block-size: 60px; display: grid; justify-items: center; align-content: center; padding: var(--space-1) 0; border: 0; border-radius: var(--radius-md); background: none; color: inherit; font: inherit; line-height: 1.3; }\n' +
          '.pt-cweek-day span, .pt-cweek-day small { font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-cweek-day b { font-family: var(--font-numerals); font-size: var(--font-size-lg); }\n' +
          '.pt-cweek-day[aria-pressed="true"] { background: var(--color-primary); color: var(--color-on-primary); }\n' +
          '.pt-cweek-day[aria-pressed="true"] span, .pt-cweek-day[aria-pressed="true"] small { color: inherit; }\n' +
          '.pt-cweek-body { display: grid; grid-template-columns: 48px minmax(0, 1fr); padding-block: var(--space-2) var(--space-3); }\n' +
          '.pt-cweek-hours, .pt-cweek-col { display: grid; grid-template-rows: repeat(28, 16px); }\n' +
          '.pt-cweek-hours span { padding-inline: var(--space-1); font-family: var(--font-numerals); font-size: var(--font-size-sm); line-height: 1; color: var(--color-muted-text); }\n' +
          '.pt-cweek-col { position: relative; min-inline-size: 0; border-inline-start: 1px solid var(--color-border); background-image: repeating-linear-gradient(to bottom, var(--color-border) 0 1px, transparent 1px 64px); }\n' +
          '.pt-cweek-col:not(.pt-cweek-on) { display: none; }\n' +
          '.pt-cweek-col > * { grid-column: 1; min-inline-size: 0; margin: 1px 3px; }\n' +
          '.pt-cweek-appt { position: relative; z-index: 1; display: grid; align-content: start; overflow: hidden; padding: 2px var(--space-2); border: 0; border-inline-start: 3px solid var(--color-border); border-radius: var(--radius-sm); background: var(--color-surface); color: var(--color-on-surface); font: inherit; font-size: var(--font-size-sm); line-height: 1.35; text-align: start; }\n' +
          '.pt-cweek-appt b, .pt-cweek-appt span { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }\n' +
          '.pt-cweek-appt span { color: var(--color-muted-text); }\n' +
          '.pt-cweek-appt .pt-cweek-status { color: var(--color-on-surface); font-weight: 600; }\n' +
          '.pt-cweek-is-wait { border-inline-start-style: dashed; }\n' +
          '.pt-cweek-is-miss b { text-decoration: line-through; }\n' +
          '.pt-cweek-block, .pt-cweek-shut { display: flex; align-items: center; justify-content: center; gap: var(--space-1); border-radius: var(--radius-sm); background: repeating-linear-gradient(135deg, color-mix(in srgb, var(--color-on-surface) 8%, transparent) 0 6px, transparent 6px 12px); color: var(--color-muted-text); font-size: var(--font-size-sm); line-height: 1.2; text-align: center; overflow: hidden; }\n' +
          '.pt-cweek-shut { flex-direction: column; }\n' +
          '.pt-cweek-shut span { font-size: var(--font-size-sm); }\n' +
          '.pt-cweek-line { position: relative; z-index: 2; align-self: start; block-size: 2px; margin: 10px 0 0; background: var(--color-danger); }\n' +
          '.pt-cweek-line::before { content: ""; position: absolute; inset-inline-start: -5px; inset-block-start: -4px; inline-size: 10px; block-size: 10px; border-radius: var(--radius-full); background: var(--color-danger); }\n' +
          '.pt-cweek-tip { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '@media (min-width: 768px) {\n  .pt-cweek { padding: var(--space-6); }\n  .pt-cweek-head { grid-template-columns: auto minmax(0, 1fr); align-items: center; }\n  .pt-cweek-head h1 { font-size: var(--font-size-2xl); }\n  .pt-cweek-tools { justify-content: end; }\n  .pt-cweek-who { flex: 0 1 200px; }\n  .pt-cweek-views { display: inline-flex; }\n  .pt-cweek-nav h2 { flex: none; min-inline-size: 12em; }\n  .pt-cweek-today { margin-inline-start: auto; }\n  .pt-cweek-strip { padding: var(--space-2) 0; padding-inline-start: 56px; gap: 0; }\n  .pt-cweek-day { min-block-size: 56px; margin-inline: 2px; }\n  .pt-cweek-body { grid-template-columns: 56px repeat(7, minmax(0, 1fr)); }\n  .pt-cweek-col:not(.pt-cweek-on) { display: grid; }\n  .pt-cweek-on { background-color: color-mix(in srgb, var(--color-primary) 5%, transparent); }\n}'
      },
      {
        id: 'agenda',
        name: both('برنامج بالأيام', 'Agenda by day'),
        fit: both(
          'لبرنامج فعالية أو مؤتمر يبني منه الزائر جدوله',
          'For an event or conference programme visitors build their own agenda from'
        ),
        layout: both(
          [
            'في الأعلى: العنوان واسم الفعالية ومكانها سطرًا باهتًا، ثم تبويبات الأيام بعرض الشاشة (في كل تبويب اسم اليوم وتاريخه)، وآخرها «جدولي» بعدد الجلسات المختارة في شارة؛ تبقى التبويبات ظاهرة أعلى الشاشة عند التمرير، وتحت المختار خط بلون الأساسي.',
            'ثم التصفية: شرائح المسارات (الكل، التصميم، الهندسة، المنتج) بعدد كل منها تلتف ولا تتمرر جانبيًا، والمختارة ممتلئة؛ وتحتها قائمة «النوع» (كلمة رئيسية، محاضرة، ورشة، حوار).',
            'ثم الجلسات على خط زمني بالترتيب: لكل جلسة بطاقة فيها الوقت عريضًا والمدة باهتة، ثم شارة النوع ملوّنة بكلمتها والمسار، ثم العنوان، ثم القاعة والمتحدث باهتين، وزر نجمة في نهاية البطاقة (ممتلئة إن كانت في «جدولي»)؛ «نبذة الجلسة» تنفتح تحت العنوان.',
            'جلستان مختارتان في الوقت نفسه تحمل كل منهما سطر تنبيه بلون التحذير وعلامة «!» وكلمة «تتعارض مع جلسة أخرى»؛ الاستراحات والصلاة أسطر مخطّطة باهتة على الخط نفسه بوقتها ومدتها.',
            'من 768px: التصفية عمود جانبي في البداية بعرض 220px يبقى ظاهرًا (الشرائح أسطر بعددها في نهايتها)، والجلسات بجانبه؛ والوقت والمدة في عمود خاص في بداية كل بطاقة، والنجمة في نهايتها.'
          ],
          [
            'At the top: the title, with the event’s name and place as a muted line, then the day tabs across the screen (each with the day’s name and date), the last one «My agenda» with the number of chosen sessions in a badge; the tabs stay at the top of the screen while scrolling, with a line in the primary colour under the chosen one.',
            'Then the filters: track chips (all, design, engineering, product) with a count on each, wrapping instead of scrolling sideways, the chosen one filled; under them a «Kind» drop-down (keynote, talk, workshop, panel).',
            'Then the sessions on a timeline in order: each a card with the time in bold and the length muted, then the kind as a coloured badge with its word and the track, then the title, then the room and the speaker muted, and a star key at the end of the card (filled when it is in «My agenda»); «About the session» opens under the title.',
            'Two chosen sessions at the same time each carry a warning line in the warning colour with a «!» and the words «Clashes with another session»; breaks and prayer are muted striped lines on the same timeline with their time and length.',
            'From 768px: the filters are a 220px side column at the start that stays in view (the chips as lines with their count at the end), the sessions beside it; the time and length sit in a column of their own at the start of each card, and the star at its end.'
          ]
        ),
        tree: h(
          'main.pt-cagenda',
          h(
            'header.pt-cagenda-head',
            h('h1', both('البرنامج', 'Agenda')),
            h(
              'p',
              both(
                'ملتقى التصميم الرقمي 2026 · مركز الرياض الدولي للمؤتمرات والمعارض',
                'Digital Design Forum 2026 · Riyadh International Convention and Exhibition Center'
              )
            )
          ),
          h(
            'div.pt-cagenda-tabs',
            { role: 'tablist', 'aria-label': both('أيام الملتقى', 'Forum days') },
            [
              [both('اليوم الأول', 'Day one'), both('الاثنين 14 ديسمبر', 'Mon 14 Dec'), true],
              [both('اليوم الثاني', 'Day two'), both('الثلاثاء 15 ديسمبر', 'Tue 15 Dec'), false],
              [both('جدولي', 'My agenda'), both('4 جلسات', '4 sessions'), false]
            ].map(function (t) {
              return h(
                'button.pt-cagenda-tab',
                { type: 'button', role: 'tab', 'aria-selected': t[2] ? 'true' : 'false' },
                h('b', t[0]),
                h('span', t[1])
              );
            })
          ),
          h(
            'aside.pt-cagenda-filters',
            h(
              'div.pt-cagenda-tracks',
              { role: 'group', 'aria-label': both('المسار', 'Track') },
              [
                [both('كل المسارات', 'All tracks'), '12'],
                [TRACK.design, '5'],
                [TRACK.eng, '4'],
                [TRACK.product, '3']
              ].map(function (f, i) {
                return h(
                  'button.pt-cagenda-chip',
                  { type: 'button', 'aria-pressed': i ? 'false' : 'true' },
                  h('span', f[0]),
                  h('small', f[1])
                );
              })
            ),
            h(
              'label.pt-cagenda-kindpick',
              h('span', both('النوع', 'Kind')),
              h(
                'select',
                h('option', both('كل الأنواع', 'All kinds')),
                h('option', KIND.keynote),
                h('option', KIND.talk),
                h('option', KIND.workshop),
                h('option', KIND.panel)
              )
            )
          ),
          h('ol.pt-cagenda-list', { role: 'tabpanel' }, SESSIONS.map(session))
        ),
        css:
          '.pt-cagenda' +
          BASE +
          '.pt-cagenda-head { display: grid; gap: var(--space-1); }\n' +
          '.pt-cagenda-head h1 { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-xl); }\n' +
          '.pt-cagenda-head p { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-cagenda-tabs { position: sticky; inset-block-start: 0; z-index: 2; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); margin-inline: calc(-1 * var(--space-4)); padding-inline: var(--space-4); background: var(--color-background); border-block-end: 1px solid var(--color-border); }\n' +
          '.pt-cagenda-tab { min-inline-size: 0; min-block-size: 56px; display: grid; align-content: center; justify-items: center; gap: 0; padding: var(--space-2) var(--space-1); border: 0; border-block-end: 3px solid transparent; background: none; color: var(--color-muted-text); font: inherit; line-height: 1.35; }\n' +
          '.pt-cagenda-tab b { color: var(--color-on-surface); }\n' +
          '.pt-cagenda-tab span { font-size: var(--font-size-sm); }\n' +
          '.pt-cagenda-tab[aria-selected="true"] { border-block-end-color: var(--color-primary); color: var(--color-accent-text); }\n' +
          '.pt-cagenda-tab[aria-selected="true"] b { color: var(--color-accent-text); }\n' +
          '.pt-cagenda-tab:last-child span { padding: 0 var(--space-2); border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-primary) 12%, var(--color-surface)); color: var(--color-on-surface); font-weight: 600; }\n' +
          '.pt-cagenda-filters { display: grid; gap: var(--space-3); align-content: start; }\n' +
          '.pt-cagenda-tracks { display: flex; flex-wrap: wrap; gap: var(--space-2); }\n' +
          '.pt-cagenda-chip { display: inline-flex; align-items: center; gap: var(--space-2); min-block-size: 40px; padding-inline: var(--space-3); border: 1px solid var(--color-border); border-radius: var(--radius-full); background: var(--color-surface); color: inherit; font: inherit; font-size: var(--font-size-sm); }\n' +
          '.pt-cagenda-chip small { font-family: var(--font-numerals); font-size: var(--font-size-sm); opacity: 0.75; }\n' +
          '.pt-cagenda-chip[aria-pressed="true"] { background: var(--color-primary); border-color: var(--color-primary); color: var(--color-on-primary); font-weight: 600; }\n' +
          '.pt-cagenda-kindpick { display: flex; align-items: center; gap: var(--space-2); font-size: var(--font-size-sm); font-weight: 600; }\n' +
          '.pt-cagenda-kindpick select { flex: 1; min-inline-size: 0; min-block-size: 44px; padding-inline: var(--space-3); border: 1px solid var(--color-control-border); border-radius: var(--radius-md); background: var(--color-surface); color: inherit; font: inherit; font-weight: 400; }\n' +
          '.pt-cagenda-list { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--space-3); }\n' +
          '.pt-cagenda-item { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: var(--space-2) var(--space-3); padding: var(--space-3) var(--space-4); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }\n' +
          '.pt-cagenda-mine { border-inline-start: 4px solid var(--color-primary); }\n' +
          '.pt-cagenda-when { display: flex; flex-wrap: wrap; align-items: baseline; gap: var(--space-2); }\n' +
          '.pt-cagenda-when time { font-family: var(--font-numerals); font-weight: 700; }\n' +
          '.pt-cagenda-when span { font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-cagenda-body { grid-column: 1 / -1; display: grid; gap: var(--space-1); min-inline-size: 0; }\n' +
          '.pt-cagenda-body h3 { margin: 0; font-size: var(--font-size-base); }\n' +
          '.pt-cagenda-tags, .pt-cagenda-meta { margin: 0; display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-1) var(--space-3); font-size: var(--font-size-sm); }\n' +
          '.pt-cagenda-kind { padding: 0 var(--space-2); border-radius: var(--radius-sm); font-weight: 600; background: color-mix(in srgb, var(--color-neutral-500) 14%, var(--color-surface)); }\n' +
          '.pt-cagenda-k-keynote { background: color-mix(in srgb, var(--color-primary) 16%, var(--color-surface)); }\n' +
          '.pt-cagenda-k-workshop { background: color-mix(in srgb, var(--color-secondary) 16%, var(--color-surface)); }\n' +
          '.pt-cagenda-k-panel { background: color-mix(in srgb, var(--color-info) 16%, var(--color-surface)); }\n' +
          '.pt-cagenda-track { color: var(--color-muted-text); }\n' +
          '.pt-cagenda-meta { color: var(--color-muted-text); }\n' +
          '.pt-cagenda-meta span + span::before { content: "·"; margin-inline-end: var(--space-3); }\n' +
          '.pt-cagenda-about { font-size: var(--font-size-sm); }\n' +
          '.pt-cagenda-about summary { color: var(--color-accent-text); font-weight: 600; cursor: pointer; }\n' +
          '.pt-cagenda-about p { margin: var(--space-1) 0 0; color: var(--color-muted-text); }\n' +
          '.pt-cagenda-clash { margin: var(--space-1) 0 0; display: flex; align-items: center; gap: var(--space-2); padding: var(--space-1) var(--space-2); border-radius: var(--radius-sm); background: color-mix(in srgb, var(--color-warning) 14%, var(--color-surface)); font-size: var(--font-size-sm); font-weight: 600; }\n' +
          '.pt-cagenda-clash span { flex: none; inline-size: 18px; block-size: 18px; display: grid; place-items: center; border-radius: var(--radius-full); background: var(--color-warning); color: var(--color-background); font-weight: 700; line-height: 1; }\n' +
          '.pt-cagenda-star { grid-column: 2; grid-row: 1; inline-size: 44px; block-size: 44px; margin: calc(-1 * var(--space-2)); border: 0; border-radius: var(--radius-full); background: none; color: var(--color-muted-text); font: inherit; font-size: var(--font-size-xl); line-height: 1; }\n' +
          '.pt-cagenda-star[aria-pressed="true"] { color: var(--color-warning); }\n' +
          '.pt-cagenda-pause { display: flex; flex-wrap: wrap; align-items: baseline; gap: var(--space-1) var(--space-3); padding: var(--space-2) var(--space-4); border-radius: var(--radius-md); background: repeating-linear-gradient(135deg, color-mix(in srgb, var(--color-on-surface) 6%, transparent) 0 6px, transparent 6px 12px); color: var(--color-muted-text); }\n' +
          '.pt-cagenda-pause p { margin: 0; font-weight: 600; }\n' +
          '@media (min-width: 768px) {\n  .pt-cagenda { grid-template-columns: 220px minmax(0, 1fr); column-gap: var(--space-6); row-gap: var(--space-5); padding: var(--space-6); }\n  .pt-cagenda-head, .pt-cagenda-tabs { grid-column: 1 / -1; }\n  .pt-cagenda-head h1 { font-size: var(--font-size-2xl); }\n  .pt-cagenda-tabs { margin-inline: 0; padding-inline: 0; grid-template-columns: repeat(3, minmax(0, 200px)); }\n  .pt-cagenda-filters { position: sticky; inset-block-start: 80px; align-self: start; }\n  .pt-cagenda-tracks { flex-direction: column; gap: var(--space-1); }\n  .pt-cagenda-chip { justify-content: space-between; min-block-size: 44px; border-color: transparent; border-radius: var(--radius-md); background: none; }\n  .pt-cagenda-chip[aria-pressed="true"] { background: color-mix(in srgb, var(--color-primary) 12%, transparent); border-color: transparent; color: var(--color-accent-text); }\n  .pt-cagenda-kindpick { display: grid; }\n  .pt-cagenda-item { grid-template-columns: 96px minmax(0, 1fr) auto; column-gap: var(--space-4); padding: var(--space-4); }\n  .pt-cagenda-when { display: grid; align-content: start; gap: 0; }\n  .pt-cagenda-when time { font-size: var(--font-size-lg); }\n  .pt-cagenda-body { grid-column: 2; grid-row: 1; }\n  .pt-cagenda-star { grid-column: 3; margin: 0; }\n  .pt-cagenda-pause { display: grid; grid-template-columns: 96px minmax(0, 1fr); column-gap: var(--space-4); }\n}'
      }
    ]
  };
});
