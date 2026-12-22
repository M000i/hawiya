/*
 * Pattern «Notifications» (catalog plan, phase 3, batch 3, 2026-12-08): what concerns the user, newest first, each
 * one a step away from what it is about: a community's replies and mentions, a project's mentions and assignments, a
 * government's requests, fees and reminders. Three forms: grouped by day, filtered with inline actions, with the
 * settings beside it. Each form is its markup (a tree that js/core/patterns.js draws and writes out), its CSS in the
 * identity's variables and its layout in words. Small screens first; the second layout starts at 768px.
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
  var TITLE = both('الإشعارات', 'Notifications');
  var MARK_ALL = both('تعليم الكل كمقروء', 'Mark all as read');
  var UNREAD = both('غير مقروء', 'Unread');
  // The people: name, initial, the tint of their round mark.
  var P = {
    noura: [both('نورة الشهري', 'Noura Alshehri'), both('ن', 'N'), 'a'],
    fahad: [both('فهد العتيبي', 'Fahad Alotaibi'), both('ف', 'F'), 'b'],
    sara: [both('سارة القحطاني', 'Sara Alqahtani'), both('س', 'S'), 'c'],
    reem: [both('ريم الدوسري', 'Reem Aldosari'), both('ر', 'R'), 'a'],
    abdullah: [both('عبدالله الحربي', 'Abdullah Alharbi'), both('ع', 'A'), 'b']
  };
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
      '-av { position: relative; flex: none; inline-size: ' +
      size +
      'px; block-size: ' +
      size +
      'px; display: grid; place-items: center; border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-primary) 18%, var(--color-surface)); font-weight: 700; }\n' +
      '.' +
      c +
      '-tint-b { background: color-mix(in srgb, var(--color-secondary) 22%, var(--color-surface)); }\n' +
      '.' +
      c +
      '-tint-c { background: color-mix(in srgb, var(--color-success) 20%, var(--color-surface)); }\n'
    );
  }
  // The unread mark: a dot with a hidden word, so the state is never colour alone.
  function dot(c) {
    return h('span.' + c + '-dot', h('span.' + c + '-sr', UNREAD));
  }
  function dotCss(c) {
    return (
      '.' +
      c +
      '-dot { flex: none; inline-size: 10px; block-size: 10px; border-radius: var(--radius-full); background: var(--color-primary); }\n'
    );
  }
  function markCss(c) {
    return (
      '.' +
      c +
      '-mark { flex: none; min-block-size: 44px; padding-inline: var(--space-4); border: 1px solid var(--color-control-border); border-radius: var(--button-radius); background: var(--color-surface); color: inherit; font: inherit; font-size: var(--font-size-sm); font-weight: 600; }\n'
    );
  }
  var BASE =
    ' { box-sizing: border-box; min-block-size: 100%; display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: var(--space-4); padding: var(--space-4); background: var(--color-background); color: var(--color-on-surface); font-family: var(--font-body); line-height: var(--line-height); overflow-wrap: anywhere; }\n';
  function headCss(c) {
    return (
      '.' +
      c +
      '-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-3); }\n' +
      '.' +
      c +
      '-head > div { display: grid; gap: var(--space-1); min-inline-size: 0; }\n' +
      '.' +
      c +
      '-head h1 { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-xl); }\n' +
      '.' +
      c +
      '-head p { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); font-family: var(--font-numerals); }\n'
    );
  }

  /* ---------- list: a community's notifications by day ---------- */
  // An item: who (a person, a crowd of faces or an event), the sentence, the item, a quote, the time, unread, kind.
  var KIND = {
    reply: '↩',
    mention: '@',
    like: '♥',
    follow: '+',
    event: '◷'
  };
  var DAYS = [
    [
      both('اليوم', 'Today'),
      [
        {
          who: 'noura',
          say: both(' ردّت على تعليقك في ', ' replied to your comment on '),
          item: both('«أفضل مقاهي الخبر»', '“Best cafés in Khobar”'),
          quote: both('جرّبت «حبّة بُن» أمس، وكلامك في محلّه!', 'I tried Bean Hub yesterday, and you were right!'),
          time: both('قبل 5 دقائق', '5 min ago'),
          kind: 'reply',
          unread: true
        },
        {
          crowd: ['fahad', 'sara'],
          lead: both('أعجب 5 أعضاء', '5 members liked'),
          say: both(' بمنشورك ', ' your post '),
          item: both('«رحلة العلا في الشتاء»', '“AlUla in winter”'),
          time: both('قبل ساعة', '1 hr ago'),
          kind: 'like',
          unread: true
        },
        {
          who: 'sara',
          say: both(' أشارت إليك في ', ' mentioned you in '),
          item: both('«لقاء مصوّري الرياض»', '“Riyadh photographers meetup”'),
          time: both('10:20 ص', '10:20 AM'),
          kind: 'mention',
          unread: true
        }
      ]
    ],
    [
      both('أمس', 'Yesterday'),
      [
        {
          event: true,
          lead: both('تبدأ غدًا ', 'Starts tomorrow: '),
          item: both('«أمسية القهوة المختصة»', '“Specialty coffee evening”'),
          say: both(' الساعة 7:00 م، وأنت من الحاضرين', ' at 7:00 PM, and you are going'),
          time: both('أمس 6:00 م', 'Yesterday 6:00 PM'),
          kind: 'event',
          unread: true
        },
        {
          who: 'reem',
          say: both(' بدأت متابعتك', ' started following you'),
          time: both('أمس 2:15 م', 'Yesterday 2:15 PM'),
          kind: 'follow'
        }
      ]
    ],
    [
      both('هذا الأسبوع', 'This week'),
      [
        {
          who: 'abdullah',
          say: both(' ردّ على منشورك ', ' replied to your post '),
          item: both('«كتب عن الخط العربي»', '“Books on Arabic calligraphy”'),
          time: both('الأحد', 'Sunday'),
          kind: 'reply'
        },
        {
          crowd: ['noura', 'abdullah'],
          lead: both('أعجب 12 عضوًا', '12 members liked'),
          say: both(' بصورتك في ', ' your photo in '),
          item: both('«معرض الخط العربي»', '“Arabic calligraphy show”'),
          time: both('السبت', 'Saturday'),
          kind: 'like'
        }
      ]
    ]
  ];
  function nlistItem(n) {
    var face = n.event
      ? h('span.pt-nlist-tile', { 'aria-hidden': 'true' }, KIND.event)
      : n.crowd
        ? h(
            'span.pt-nlist-crowd',
            { 'aria-hidden': 'true' },
            n.crowd.map(function (k) {
              return h('span.pt-nlist-av.pt-nlist-tint-' + P[k][2], P[k][1]);
            }),
            h('span.pt-nlist-kind', KIND[n.kind])
          )
        : h(
            'span.pt-nlist-av.pt-nlist-tint-' + P[n.who][2],
            { 'aria-hidden': 'true' },
            P[n.who][1],
            h('span.pt-nlist-kind', KIND[n.kind])
          );
    return h(
      n.unread ? 'li.pt-nlist-item.pt-nlist-new' : 'li.pt-nlist-item',
      h(
        'a.pt-nlist-link',
        { href: '#' },
        face,
        h(
          'span.pt-nlist-text',
          n.event
            ? h('span.pt-nlist-say', h('b', n.lead), h('span.pt-nlist-obj', n.item), n.say)
            : h(
                'span.pt-nlist-say',
                h('b', n.who ? P[n.who][0] : n.lead),
                n.say,
                n.item ? h('span.pt-nlist-obj', n.item) : null
              ),
          n.quote ? h('span.pt-nlist-quote', n.quote) : null,
          h('span.pt-nlist-time', n.time)
        ),
        n.unread ? dot('pt-nlist') : null
      )
    );
  }

  /* ---------- tabs: a government's notifications, with what to do about each ---------- */
  var TONE = {
    ask: ['!', both('طلب استكمال', 'More information needed'), 'warning'],
    fee: [both('﷼', 'SAR'), both('رسوم مستحقة', 'Fee due'), 'danger'],
    done: ['✓', both('تغيّر حالة طلب', 'Request status'), 'success'],
    date: ['◷', both('تذكير بموعد', 'Appointment reminder'), 'info'],
    doc: ['▤', both('وثيقة تنتهي قريبًا', 'Document ending soon'), 'warning']
  };
  var GOV = [
    [
      both('يحتاج إجراء منك', 'Needs your action'),
      [
        {
          kind: 'ask',
          title: both('أرفق عقد الإيجار الموثّق', 'Attach the certified lease'),
          about: both('رخصة بلدية لمحل تجاري، الطلب 4471209', 'Shop municipal licence, request 4471209'),
          due: both('المهلة 3 أيام، حتى الجمعة 11 ديسمبر', '3 days left, until Fri 11 Dec'),
          time: both('اليوم 9:12 ص', 'Today 9:12 AM'),
          action: both('استكمل الطلب', 'Complete the request'),
          unread: true
        },
        {
          kind: 'fee',
          title: both('رسوم تجديد رخصة القيادة: 300 ﷼', 'Driving licence renewal fee: SAR 300'),
          about: [both('فاتورة سداد ', 'SADAD bill '), h('bdi', { dir: 'ltr' }, '0019 4821 7730')],
          due: both('ادفع قبل الثلاثاء 15 ديسمبر', 'Pay before Tue 15 Dec'),
          time: both('اليوم 8:30 ص', 'Today 8:30 AM'),
          action: both('ادفع 300 ﷼', 'Pay SAR 300'),
          unread: true
        }
      ]
    ],
    [
      both('الأحدث', 'Latest'),
      [
        {
          kind: 'done',
          title: both('قُبل طلب إصدار السجل التجاري', 'Your commercial registration was approved'),
          about: both('الطلب 4469870', 'Request 4469870'),
          time: both('أمس 4:40 م', 'Yesterday 4:40 PM'),
          action: both('عرض الطلب', 'Open the request'),
          quiet: true,
          unread: true
        },
        {
          kind: 'date',
          title: both('موعدك في الأحوال المدنية، فرع الملز', 'Your civil affairs appointment, Al Malaz branch'),
          about: both('الأحد 13 ديسمبر، 9:30 ص', 'Sun 13 Dec, 9:30 AM'),
          time: both('أمس 10:05 ص', 'Yesterday 10:05 AM'),
          action: both('عرض الموعد', 'View the appointment'),
          quiet: true
        },
        {
          kind: 'doc',
          title: both('تنتهي هويتك الوطنية بعد 30 يومًا', 'Your national ID ends in 30 days'),
          about: both('تاريخ الانتهاء 7 يناير 2027', 'Ends on 7 Jan 2027'),
          time: both('6 ديسمبر', '6 Dec'),
          action: both('جدّد الآن', 'Renew now'),
          quiet: true
        }
      ]
    ]
  ];
  function ntabsItem(n) {
    var t = TONE[n.kind];
    return h(
      n.unread ? 'li.pt-ntabs-item.pt-ntabs-new' : 'li.pt-ntabs-item',
      h('span.pt-ntabs-tile.pt-ntabs-' + t[2], { 'aria-hidden': 'true' }, t[0]),
      h(
        'div.pt-ntabs-body',
        h('p.pt-ntabs-kind', t[1], h('span.pt-ntabs-time', n.time)),
        h('h3.pt-ntabs-title', h('a', { href: '#' }, n.title)),
        h('p.pt-ntabs-about', n.about),
        n.due ? h('p.pt-ntabs-due', n.due) : null,
        h(n.quiet ? 'button.pt-ntabs-act.pt-ntabs-quiet' : 'button.pt-ntabs-act', { type: 'button' }, n.action)
      ),
      n.unread ? dot('pt-ntabs') : null
    );
  }

  /* ---------- center: a project's notifications, with the settings beside them ---------- */
  var INBOX = [
    {
      who: 'sara',
      say: both(' أشارت إليك في ', ' mentioned you in '),
      item: both('«صفحة الأسعار»', '“Pricing page”'),
      where: both('هوية مقهى بُن', 'Bun Café identity'),
      time: both('قبل 10 دقائق', '10 min ago'),
      unread: true
    },
    {
      who: 'fahad',
      say: both(' أسند إليك ', ' assigned you '),
      item: both('«تصوير المنتجات»', '“Product photos”'),
      where: both('هوية مقهى بُن', 'Bun Café identity'),
      time: both('قبل ساعة', '1 hr ago'),
      unread: true
    },
    {
      due: true,
      lead: both('يحين غدًا ', 'Due tomorrow: '),
      item: both('«مراجعة الألوان»', '“Colour review”'),
      where: both('متجر عطور ورد', 'Ward perfumes store'),
      time: both('9:00 ص', '9:00 AM'),
      unread: true
    },
    {
      who: 'noura',
      say: both(' علّقت على ', ' commented on '),
      item: both('«تصميم الشعار»', '“Logo design”'),
      where: both('هوية مقهى بُن', 'Bun Café identity'),
      time: both('أمس', 'Yesterday')
    },
    {
      who: 'abdullah',
      say: both(' نقل ', ' moved '),
      item: both('«صفحة الأسعار»', '“Pricing page”'),
      tail: both(' إلى «تم»', ' to “Done”'),
      where: both('متجر عطور ورد', 'Ward perfumes store'),
      time: both('الأحد', 'Sunday')
    }
  ];
  var TYPES = [
    [both('الإشارات إليّ', 'Mentions of me'), true],
    [both('المهام المسندة إليّ', 'Tasks assigned to me'), true],
    [both('اقتراب موعد التسليم', 'Due dates coming up'), true],
    [both('التعليقات على مهامي', 'Comments on my tasks'), false],
    [both('تغيّر حالة مهامي', 'Status changes on my tasks'), false]
  ];
  var CHANNELS = [
    [both('داخل التطبيق', 'In the app'), both('دائمًا، مع العدد على الجرس', 'Always, with the count on the bell'), true],
    [both('رسالة نصية', 'Text message'), both('للعاجل فقط', 'Urgent ones only'), false],
    [both('البريد الإلكتروني', 'Email'), both('ملخص يومي الساعة 8:00 ص', 'A daily digest at 8:00 AM'), true]
  ];
  function sw(c, label, on, hint) {
    var attrs = { type: 'checkbox', role: 'switch' };
    if (on) attrs.checked = '';
    return h(
      'label.' + c + '-switch',
      h('span.' + c + '-swtext', h('span', label), hint ? h('small', hint) : null),
      h('input', attrs)
    );
  }

  return {
    id: 'notifications',
    forms: [
      {
        id: 'list',
        name: both('بالأيام', 'By day'),
        fit: both(
          'لمجتمع أو مشروع تصل فيه ردود وإشارات وتفاعلات كثيرة كل يوم',
          'For a community or a project that gets many replies, mentions and reactions a day'
        ),
        layout: both(
          [
            'في الأعلى: العنوان وعدد غير المقروء في البداية، وفي النهاية زر بإطار «تعليم الكل كمقروء» ورابط «الإعدادات» بأيقونة الترس.',
            'ثم الإشعارات مجمّعة: «اليوم»، «أمس»، «هذا الأسبوع»، لكل مجموعة عنوان صغير باهت وتحته بطاقة واحدة صفوفها يفصلها خط رفيع.',
            'كل صف رابط واحد يفتح ما يخصه: في البداية صورة الشخص المستديرة (أو حرفه الأول) وعليها شارة صغيرة بنوع الإشعار (رد، إشارة، إعجاب، متابعة)، أو مربع بأيقونة لما ليس من شخص (فعالية قريبة، موعد)؛ ثم الجملة: الفاعل عريضًا، ثم ما فعل، ثم العنصر بلون الرابط؛ وتحتها مقتطف باهت للرد إن وُجد، ثم الوقت بأرقام باهتة.',
            'التفاعلات المتكررة تُجمع في صف واحد: وجوه متراكبة لثلاثة أعضاء وجملة «أعجب 5 أعضاء بمنشورك».',
            'غير المقروء بخلفية فاتحة من الأساسي ونقطة بلونه في نهاية الصف ونص مخفي «غير مقروء»؛ والمقروء بخلفية البطاقة العادية.',
            'من 768px: عمود واحد في الوسط بعرض أقصاه 720px، ورابط الإعدادات في سطر العنوان.'
          ],
          [
            'At the top: the title and the unread count at the start, and at the end an outlined «Mark all as read» key and a «Settings» link with a gear icon.',
            'Then the notifications grouped: «Today», «Yesterday», «This week», each group with a small muted heading and one card under it, its rows split by thin lines.',
            "Each row is one link that opens what it is about: at the start the person's round picture (or first letter) with a small badge for the kind (reply, mention, like, follow), or a square with an icon for what does not come from a person (an event soon, an appointment); then the sentence: the actor in bold, then what they did, then the item in the link colour; under it a muted excerpt of the reply if there is one, then the time in muted numerals.",
            'Repeated reactions are grouped in one row: three overlapping faces and the sentence «5 members liked your post».',
            'Unread rows have a light tint of the primary colour, a dot in that colour at the end of the row and a hidden «Unread» word; read rows have the plain card background.',
            'From 768px: one centred column at most 720px wide, with the settings link on the title line.'
          ]
        ),
        boxed: {
          ar: ['مربع بأيقونة', 'أيقونة في حاويتها'],
          en: ['a square with an icon', 'an icon in its container (Iconography)']
        },
        icons: ['pt-nlist-tile'],
        tree: h(
          'main.pt-nlist',
          h(
            'header.pt-nlist-head',
            h('div', h('h1', TITLE), h('p', both('4 غير مقروءة', '4 unread'))),
            h(
              'div.pt-nlist-tools',
              h('button.pt-nlist-mark', { type: 'button' }, MARK_ALL),
              h(
                'a.pt-nlist-set',
                { href: '#' },
                h('span', { 'aria-hidden': 'true' }, '⚙'),
                both('الإعدادات', 'Settings')
              )
            )
          ),
          DAYS.map(function (d) {
            return h('section.pt-nlist-day', h('h2', d[0]), h('ul.pt-nlist-list', d[1].map(nlistItem)));
          })
        ),
        css:
          '.pt-nlist' +
          BASE +
          headCss('pt-nlist') +
          '.pt-nlist-head .pt-nlist-tools { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); }\n' +
          markCss('pt-nlist') +
          '.pt-nlist-set { display: inline-flex; align-items: center; gap: var(--space-1); min-block-size: 44px; padding-inline: var(--space-2); color: var(--color-accent-text); font-size: var(--font-size-sm); font-weight: 600; text-decoration: none; }\n' +
          '.pt-nlist-set span { font-size: var(--font-size-lg); }\n' +
          srCss('pt-nlist') +
          '.pt-nlist-day { display: grid; gap: var(--space-2); }\n' +
          '.pt-nlist-day h2 { margin: 0; font-size: var(--font-size-sm); font-weight: 600; color: var(--color-muted-text); }\n' +
          '.pt-nlist-list { list-style: none; margin: 0; padding: 0; overflow: hidden; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }\n' +
          '.pt-nlist-item + .pt-nlist-item { border-block-start: 1px solid var(--color-border); }\n' +
          '.pt-nlist-new { background: color-mix(in srgb, var(--color-primary) 7%, var(--color-surface)); }\n' +
          '.pt-nlist-link { display: flex; align-items: flex-start; gap: var(--space-3); padding: var(--space-3) var(--space-4); color: inherit; text-decoration: none; }\n' +
          avCss('pt-nlist', 44) +
          '.pt-nlist-kind { position: absolute; inset-block-end: -4px; inset-inline-end: -4px; inline-size: 20px; block-size: 20px; display: grid; place-items: center; border: 2px solid var(--color-surface); border-radius: var(--radius-full); background: var(--color-primary); color: var(--color-on-primary); font-size: 11px; line-height: 1; }\n' +
          '.pt-nlist-tile { flex: none; inline-size: 44px; block-size: 44px; display: grid; place-items: center; border-radius: var(--radius-md); background: color-mix(in srgb, var(--color-info) 16%, var(--color-surface)); color: color-mix(in srgb, var(--color-info) 70%, var(--color-on-surface)); font-size: var(--font-size-lg); font-weight: 700; }\n' +
          '.pt-nlist-crowd { flex: none; inline-size: 44px; block-size: 44px; position: relative; }\n' +
          '.pt-nlist-crowd .pt-nlist-av { position: absolute; inline-size: 30px; block-size: 30px; border: 2px solid var(--color-surface); font-size: var(--font-size-sm); }\n' +
          '.pt-nlist-crowd .pt-nlist-av:nth-child(1) { inset-block-start: 0; inset-inline-start: 0; }\n' +
          '.pt-nlist-crowd .pt-nlist-av:nth-child(2) { inset-block-end: 0; inset-inline-end: 0; }\n' +
          '.pt-nlist-crowd .pt-nlist-kind { inset-block-end: -4px; inset-inline-start: -4px; inset-inline-end: auto; }\n' +
          '.pt-nlist-text { flex: 1; min-inline-size: 0; display: grid; gap: var(--space-1); }\n' +
          '.pt-nlist-say b { font-weight: 700; }\n' +
          '.pt-nlist-obj { color: var(--color-accent-text); font-weight: 600; }\n' +
          '.pt-nlist-new .pt-nlist-say { font-weight: 600; }\n' +
          '.pt-nlist-quote { padding-inline-start: var(--space-3); border-inline-start: 3px solid var(--color-border); font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-nlist-time { font-family: var(--font-numerals); font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          dotCss('pt-nlist') +
          '.pt-nlist-dot { margin-block-start: var(--space-2); }\n' +
          '@media (min-width: 768px) {\n  .pt-nlist { grid-template-columns: minmax(0, 720px); justify-content: center; gap: var(--space-5); padding: var(--space-6); }\n  .pt-nlist-head h1 { font-size: var(--font-size-2xl); }\n  .pt-nlist-link { padding: var(--space-4) var(--space-5); }\n}'
      },
      {
        id: 'tabs',
        name: both('بتصفية', 'Filtered'),
        fit: both(
          'لجهة يُطلب فيها من المستخدم شيء: استكمال طلب، دفع رسوم، حضور موعد، قبول مهمة',
          'For a service that asks the user for something: completing a request, paying a fee, attending an appointment, accepting a task'
        ),
        layout: both(
          [
            'في الأعلى: العنوان في البداية وزر بإطار «تعليم الكل كمقروء» في النهاية، ثم مفتاح تصفية مقسّم بعرض الشاشة (الكل، الطلبات، الرسوم، التذكيرات؛ أو الكل، الإشارات، المسند إليّ في أداة عمل) وبجانب كل قسم عدد غير المقروء فيه، والمختار بخلفية السطح وظل خفيف.',
            'ثم «يحتاج إجراء منك» أولًا: ما له مهلة (طلب استكمال، رسوم مستحقة) يبقى في الأعلى حتى يُنجز، ثم «الأحدث».',
            'كل إشعار بطاقة: في البداية مربع مدوّر برمز النوع على لون فاتح من لون حالته؛ ثم نوعه صغيرًا والوقت في نهاية السطر، ثم العنوان رابطًا يفتح ما يخصه، ثم سطر باهت بالرقم أو التاريخ، ثم المهلة بلون التحذير مع أيقونة.',
            'وفي البطاقة إجراء مباشر حيث يكون له معنى: «استكمل الطلب» و«ادفع 300 ﷼» زرّين أساسيين، و«عرض الطلب» و«جدّد الآن» زرّين بإطار.',
            'غير المقروء بنقطة بلون الأساسي في الزاوية ونص مخفي «غير مقروء»، وإطار البطاقة بلون الأساسي.',
            'من 768px: القائمة في العمود الرئيسي، وفي جهة النهاية عمود ملخص بعرض 260px يبقى ظاهرًا: عدد كل نوع (طلبات تحتاج إجراء، رسوم مستحقة ومجموعها، مواعيد قادمة، وثائق تنتهي) ورابط الإعدادات؛ وعلى الجوال لا يظهر الملخص.'
          ],
          [
            'At the top: the title at the start and an outlined «Mark all as read» key at the end, then a full-width segmented filter (all, requests, fees, reminders; or all, mentions, assigned to me in a work tool) with the unread count beside each segment, the chosen one on the surface colour with a soft shadow.',
            'Then «Needs your action» first: what has a deadline (more information needed, a fee due) stays at the top until it is done, then «Latest».',
            'Each notification is a card: at the start a rounded square with the kind’s symbol on a light tint of its status colour; then its kind small with the time at the end of the line, then the title as a link that opens what it is about, then a muted line with the number or the date, then the deadline in the warning colour with an icon.',
            'And the card carries a direct action where it makes sense: «Complete the request» and «Pay SAR 300» as primary keys, «Open the request» and «Renew now» as outlined keys.',
            'Unread cards have a dot in the primary colour in the corner and a hidden «Unread» word, and a border in the primary colour.',
            'From 768px: the list takes the main column, and at the end a 260px summary column stays in view: the count of each kind (requests needing action, fees due and their total, appointments coming, documents ending) and the settings link; on a phone the summary does not show.'
          ]
        ),
        boxed: {
          ar: ['مربع مدوّر برمز النوع', 'رمز النوع في حاويته'],
          en: ['a rounded square with the kind’s symbol', 'the kind’s symbol in its container (Iconography)']
        },
        icons: ['pt-ntabs-tile'],
        tree: h(
          'main.pt-ntabs',
          h(
            'header.pt-ntabs-head',
            h('div', h('h1', TITLE), h('p', both('3 غير مقروءة', '3 unread'))),
            h('button.pt-ntabs-mark', { type: 'button' }, MARK_ALL)
          ),
          h(
            'div.pt-ntabs-main',
            h(
              'div.pt-ntabs-seg',
              { role: 'group', 'aria-label': both('تصفية الإشعارات', 'Filter notifications') },
              [
                [both('الكل', 'All'), '3'],
                [both('الطلبات', 'Requests'), '2'],
                [both('الرسوم', 'Fees'), '1'],
                [both('التذكيرات', 'Reminders'), null]
              ].map(function (s, i) {
                return h(
                  'button.pt-ntabs-segkey',
                  { type: 'button', 'aria-pressed': i ? 'false' : 'true' },
                  h('span', s[0]),
                  s[1]
                    ? h('span.pt-ntabs-count', h('span', s[1]), h('span.pt-ntabs-sr', both(' غير مقروءة', ' unread')))
                    : null
                );
              })
            ),
            GOV.map(function (g) {
              return h('section.pt-ntabs-group', h('h2', g[0]), h('ul.pt-ntabs-list', g[1].map(ntabsItem)));
            })
          ),
          h(
            'aside.pt-ntabs-side',
            { 'aria-labelledby': 'pt-ntabs-sum' },
            h('h2', { id: 'pt-ntabs-sum' }, both('ملخص', 'Summary')),
            h(
              'dl',
              h('div', h('dt', both('طلبات تحتاج إجراء', 'Requests needing action')), h('dd', '1')),
              h(
                'div',
                h('dt', both('رسوم مستحقة', 'Fees due')),
                h('dd', h('span', '1'), h('small', both('300 ﷼', 'SAR 300')))
              ),
              h('div', h('dt', both('مواعيد قادمة', 'Appointments coming')), h('dd', '1')),
              h('div', h('dt', both('وثائق تنتهي قريبًا', 'Documents ending soon')), h('dd', '1'))
            ),
            h('a', { href: '#' }, both('إعدادات الإشعارات', 'Notification settings'))
          )
        ),
        css:
          '.pt-ntabs' +
          BASE +
          headCss('pt-ntabs') +
          markCss('pt-ntabs') +
          srCss('pt-ntabs') +
          '.pt-ntabs-main { min-inline-size: 0; display: grid; align-content: start; gap: var(--space-4); }\n' +
          '.pt-ntabs-seg { display: flex; gap: var(--space-1); padding: var(--space-1); border-radius: var(--radius-lg); background: color-mix(in srgb, var(--color-on-surface) 7%, var(--color-background)); }\n' +
          '.pt-ntabs-segkey { flex: 1 1 auto; min-inline-size: 0; min-block-size: 44px; display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: var(--space-1); padding: var(--space-1); border: 0; border-radius: var(--radius-md); background: none; color: var(--color-muted-text); font: inherit; font-size: var(--font-size-sm); font-weight: 600; }\n' +
          '.pt-ntabs-segkey[aria-pressed="true"] { background: var(--color-surface); color: var(--color-on-surface); box-shadow: var(--shadow-sm); }\n' +
          '.pt-ntabs-count { min-inline-size: 20px; padding-inline: var(--space-1); border-radius: var(--radius-full); background: var(--color-primary); color: var(--color-on-primary); font-family: var(--font-numerals); font-size: 12px; line-height: 20px; text-align: center; }\n' +
          '.pt-ntabs-group { display: grid; gap: var(--space-2); }\n' +
          '.pt-ntabs-group h2 { margin: 0; font-size: var(--font-size-sm); font-weight: 600; color: var(--color-muted-text); }\n' +
          '.pt-ntabs-list { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--space-2); }\n' +
          '.pt-ntabs-item { position: relative; display: flex; align-items: flex-start; gap: var(--space-3); padding: var(--space-4); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }\n' +
          '.pt-ntabs-new { border-color: color-mix(in srgb, var(--color-primary) 55%, var(--color-border)); }\n' +
          '.pt-ntabs-tile { flex: none; inline-size: 40px; block-size: 40px; display: grid; place-items: center; border-radius: var(--radius-md); font-weight: 700; }\n' +
          '.pt-ntabs-warning { background: color-mix(in srgb, var(--color-warning) 20%, var(--color-surface)); color: color-mix(in srgb, var(--color-warning) 60%, var(--color-on-surface)); }\n' +
          '.pt-ntabs-danger { background: color-mix(in srgb, var(--color-danger) 14%, var(--color-surface)); color: color-mix(in srgb, var(--color-danger) 70%, var(--color-on-surface)); font-size: var(--font-size-sm); }\n' +
          '.pt-ntabs-success { background: color-mix(in srgb, var(--color-success) 16%, var(--color-surface)); color: color-mix(in srgb, var(--color-success) 70%, var(--color-on-surface)); }\n' +
          '.pt-ntabs-info { background: color-mix(in srgb, var(--color-info) 16%, var(--color-surface)); color: color-mix(in srgb, var(--color-info) 70%, var(--color-on-surface)); }\n' +
          '.pt-ntabs-body { flex: 1; min-inline-size: 0; display: grid; gap: var(--space-1); }\n' +
          '.pt-ntabs-body p { margin: 0; }\n' +
          '.pt-ntabs-kind { display: flex; flex-wrap: wrap; justify-content: space-between; gap: var(--space-1) var(--space-3); padding-inline-end: var(--space-4); font-size: var(--font-size-sm); font-weight: 600; color: var(--color-muted-text); }\n' +
          '.pt-ntabs-time { font-family: var(--font-numerals); font-weight: 400; }\n' +
          '.pt-ntabs-title { margin: 0; font-size: var(--font-size-base); }\n' +
          '.pt-ntabs-title a { color: var(--color-on-surface); text-decoration: none; }\n' +
          '.pt-ntabs-about { font-size: var(--font-size-sm); color: var(--color-muted-text); font-family: var(--font-numerals); }\n' +
          '.pt-ntabs-due { display: flex; align-items: center; gap: var(--space-1); font-size: var(--font-size-sm); font-weight: 600; color: color-mix(in srgb, var(--color-warning) 55%, var(--color-on-surface)); }\n' +
          '.pt-ntabs-due::before { content: "⏱"; }\n' +
          '.pt-ntabs-act { justify-self: start; margin-block-start: var(--space-2); min-block-size: 44px; padding-inline: var(--space-4); border: 0; border-radius: var(--button-radius); background: var(--color-primary); color: var(--color-on-primary); font: inherit; font-weight: 700; }\n' +
          '.pt-ntabs-quiet { border: 1px solid var(--color-control-border); background: var(--color-surface); color: var(--color-on-surface); font-weight: 600; }\n' +
          dotCss('pt-ntabs') +
          '.pt-ntabs-dot { position: absolute; inset-block-start: var(--space-4); inset-inline-end: var(--space-4); margin-block-start: 6px; }\n' +
          '.pt-ntabs-side { display: none; }\n' +
          '@media (min-width: 768px) {\n  .pt-ntabs { grid-template-columns: minmax(0, 1fr) 260px; column-gap: var(--space-6); row-gap: var(--space-5); padding: var(--space-6); }\n  .pt-ntabs-head { grid-column: 1 / -1; }\n  .pt-ntabs-head h1 { font-size: var(--font-size-2xl); }\n  .pt-ntabs-seg { max-inline-size: 520px; }\n  .pt-ntabs-side { position: sticky; inset-block-start: var(--space-6); align-self: start; display: grid; gap: var(--space-3); padding: var(--space-4); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }\n  .pt-ntabs-side h2 { margin: 0; font-size: var(--font-size-base); }\n  .pt-ntabs-side dl { margin: 0; display: grid; }\n  .pt-ntabs-side dl div { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); padding-block: var(--space-2); }\n  .pt-ntabs-side dl div + div { border-block-start: 1px solid var(--color-border); }\n  .pt-ntabs-side dt { font-size: var(--font-size-sm); color: var(--color-muted-text); }\n  .pt-ntabs-side dd { margin: 0; display: grid; justify-items: end; font-family: var(--font-numerals); font-weight: 700; }\n  .pt-ntabs-side small { font-size: var(--font-size-sm); font-weight: 400; color: var(--color-muted-text); }\n  .pt-ntabs-side a { color: var(--color-accent-text); font-size: var(--font-size-sm); font-weight: 600; }\n}'
      },
      {
        id: 'center',
        name: both('مع الإعدادات', 'With settings'),
        fit: both(
          'لأداة عمل أو جهة يضبط فيها المستخدم ما يصله وأين: الأنواع والقنوات وساعات الهدوء',
          'For a work tool or a service where people set what reaches them and where: kinds, channels and quiet hours'
        ),
        layout: both(
          [
            'في الأعلى: العنوان وشارة «3 جديدة» في البداية وزر بإطار «تعليم الكل كمقروء» في النهاية.',
            'ثم القائمة في بطاقة واحدة صفوفها يفصلها خط رفيع: الحرف الأول للشخص في دائرة (أو مربع بأيقونة الساعة لموعد يقترب)، ثم الجملة: الفاعل عريضًا والمهمة بلون الرابط، ثم المشروع والوقت في سطر باهت؛ وغير المقروء بخلفية فاتحة من الأساسي ونقطة ونص مخفي «غير مقروء»؛ والصف كله يفتح المهمة.',
            'ثم «الإعدادات» عنوانًا بعد القائمة على الجوال، في بطاقة من ثلاثة أقسام بعناوين: «ما يصلني» مفاتيح تشغيل وإيقاف لكل نوع، اسم النوع في البداية والمفتاح في النهاية (المفتاح المشغّل بلون الأساسي ودائرته في جهة النهاية).',
            '«القنوات»: داخل التطبيق، رسالة نصية، البريد الإلكتروني، لكل منها مفتاح وسطر باهت يشرحها (مثل «للعاجل فقط»).',
            '«ساعات الهدوء»: مفتاح، ثم حقلا وقت «من» و«إلى» جنبًا إلى جنب، وسطر باهت «تُحفظ التغييرات تلقائيًا».',
            'من 768px: القائمة في العمود الرئيسي، والإعدادات عمود جانبي بعرض 320px في جهة النهاية يبقى ظاهرًا عند التمرير.'
          ],
          [
            'At the top: the title and a «3 new» badge at the start and an outlined «Mark all as read» key at the end.',
            "Then the list in one card, its rows split by thin lines: the person's first letter in a circle (or a square with a clock icon for a due date coming up), then the sentence: the actor in bold and the task in the link colour, then the project and the time on a muted line; unread rows have a light tint of the primary colour, a dot and a hidden «Unread» word; the whole row opens the task.",
            'Then «Settings» as a heading after the list on a phone, in a card with three titled parts: «What reaches me», an on/off switch per kind, the kind’s name at the start and the switch at the end (a switch that is on is in the primary colour with its knob at the end).',
            '«Channels»: in the app, text message, email, each with a switch and a muted line explaining it (e.g. «Urgent ones only»).',
            '«Quiet hours»: a switch, then «From» and «To» time fields side by side, and a muted «Changes save on their own» line.',
            'From 768px: the list takes the main column, and the settings are a 320px side column at the end that stays in view while scrolling.'
          ]
        ),
        boxed: {
          ar: ['مربع بأيقونة الساعة', 'أيقونة الساعة في حاويتها'],
          en: ['square with a clock icon', 'clock icon in its container, Iconography,']
        },
        icons: ['pt-nset-tile'],
        tree: h(
          'main.pt-nset',
          h(
            'header.pt-nset-head',
            h('div', h('h1', TITLE), h('p.pt-nset-badge', both('3 جديدة', '3 new'))),
            h('button.pt-nset-mark', { type: 'button' }, MARK_ALL)
          ),
          h(
            'ul.pt-nset-list',
            { 'aria-label': TITLE },
            INBOX.map(function (n) {
              return h(
                n.unread ? 'li.pt-nset-item.pt-nset-new' : 'li.pt-nset-item',
                h(
                  'a.pt-nset-link',
                  { href: '#' },
                  n.due
                    ? h('span.pt-nset-tile', { 'aria-hidden': 'true' }, '◷')
                    : h('span.pt-nset-av.pt-nset-tint-' + P[n.who][2], { 'aria-hidden': 'true' }, P[n.who][1]),
                  h(
                    'span.pt-nset-text',
                    h(
                      'span.pt-nset-say',
                      h('b', n.due ? n.lead : P[n.who][0]),
                      n.say || null,
                      h('span.pt-nset-obj', n.item),
                      n.tail || null
                    ),
                    h('span.pt-nset-meta', n.where, both(' · ', ' · '), n.time)
                  ),
                  n.unread ? dot('pt-nset') : null
                )
              );
            })
          ),
          h(
            'section.pt-nset-settings',
            { 'aria-labelledby': 'pt-nset-title' },
            h('h2', { id: 'pt-nset-title' }, both('الإعدادات', 'Settings')),
            h(
              'fieldset.pt-nset-group',
              h('legend', both('ما يصلني', 'What reaches me')),
              TYPES.map(function (t) {
                return sw('pt-nset', t[0], t[1]);
              })
            ),
            h(
              'fieldset.pt-nset-group',
              h('legend', both('القنوات', 'Channels')),
              CHANNELS.map(function (c) {
                return sw('pt-nset', c[0], c[2], c[1]);
              })
            ),
            h(
              'fieldset.pt-nset-group',
              h('legend', both('ساعات الهدوء', 'Quiet hours')),
              sw(
                'pt-nset',
                both('أوقف التنبيهات ليلًا', 'Pause notifications at night'),
                true,
                both('تصلك الإشارات العاجلة فقط', 'Only urgent mentions come through')
              ),
              h(
                'div.pt-nset-hours',
                h('label', h('span', both('من', 'From')), h('input', { type: 'time', value: '22:00' })),
                h('label', h('span', both('إلى', 'To')), h('input', { type: 'time', value: '07:00' }))
              )
            ),
            h('p.pt-nset-saved', both('تُحفظ التغييرات تلقائيًا', 'Changes save on their own'))
          )
        ),
        css:
          '.pt-nset' +
          BASE +
          headCss('pt-nset') +
          '.pt-nset-head > div { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); }\n' +
          '.pt-nset-head .pt-nset-badge { padding: 2px var(--space-2); border-radius: var(--radius-full); background: var(--color-primary); color: var(--color-on-primary); font-weight: 700; }\n' +
          markCss('pt-nset') +
          srCss('pt-nset') +
          '.pt-nset-list { list-style: none; margin: 0; padding: 0; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); align-self: start; }\n' +
          '.pt-nset-item + .pt-nset-item { border-block-start: 1px solid var(--color-border); }\n' +
          '.pt-nset-item:first-child { border-start-start-radius: inherit; border-start-end-radius: inherit; }\n' +
          '.pt-nset-item:last-child { border-end-start-radius: inherit; border-end-end-radius: inherit; }\n' +
          '.pt-nset-new { background: color-mix(in srgb, var(--color-primary) 7%, var(--color-surface)); }\n' +
          '.pt-nset-link { display: flex; align-items: flex-start; gap: var(--space-3); padding: var(--space-3) var(--space-4); color: inherit; text-decoration: none; }\n' +
          avCss('pt-nset', 40) +
          '.pt-nset-tile { flex: none; inline-size: 40px; block-size: 40px; display: grid; place-items: center; border-radius: var(--radius-md); background: color-mix(in srgb, var(--color-warning) 20%, var(--color-surface)); color: color-mix(in srgb, var(--color-warning) 60%, var(--color-on-surface)); font-size: var(--font-size-lg); font-weight: 700; }\n' +
          '.pt-nset-text { flex: 1; min-inline-size: 0; display: grid; gap: var(--space-1); }\n' +
          '.pt-nset-new .pt-nset-say { font-weight: 600; }\n' +
          '.pt-nset-say b { font-weight: 700; }\n' +
          '.pt-nset-obj { color: var(--color-accent-text); font-weight: 600; }\n' +
          '.pt-nset-meta { font-size: var(--font-size-sm); color: var(--color-muted-text); font-family: var(--font-numerals); }\n' +
          dotCss('pt-nset') +
          '.pt-nset-dot { margin-block-start: var(--space-2); }\n' +
          '.pt-nset-settings { display: grid; gap: var(--space-4); align-content: start; padding: var(--space-4); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }\n' +
          '.pt-nset-settings h2 { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-lg); }\n' +
          '.pt-nset-group { min-inline-size: 0; margin: 0; padding: 0; border: 0; display: grid; gap: var(--space-1); }\n' +
          '.pt-nset-group + .pt-nset-group { padding-block-start: var(--space-4); border-block-start: 1px solid var(--color-border); }\n' +
          '.pt-nset-group legend { float: inline-start; inline-size: 100%; padding: 0; margin-block-end: var(--space-2); font-size: var(--font-size-sm); font-weight: 700; color: var(--color-muted-text); }\n' +
          '.pt-nset-switch { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); min-block-size: 44px; }\n' +
          '.pt-nset-swtext { min-inline-size: 0; display: grid; }\n' +
          '.pt-nset-swtext small { font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-nset-switch input { appearance: none; position: relative; flex: none; margin: 0; inline-size: 44px; block-size: 26px; border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-control-border) 55%, var(--color-surface)); cursor: pointer; }\n' +
          '.pt-nset-switch input::before { content: ""; position: absolute; inset-block-start: 3px; inset-inline-start: 3px; inline-size: 20px; block-size: 20px; border-radius: var(--radius-full); background: var(--color-surface); box-shadow: var(--shadow-sm); transition: inset-inline-start 0.15s; }\n' +
          '.pt-nset-switch input:checked { background: var(--color-primary); }\n' +
          '.pt-nset-switch input:checked::before { inset-inline-start: 21px; background: var(--color-on-primary); }\n' +
          '.pt-nset-switch input:focus-visible { outline: 2px solid var(--color-focus-ring); outline-offset: 2px; }\n' +
          '.pt-nset-hours { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-3); margin-block-start: var(--space-1); }\n' +
          '.pt-nset-hours label { min-inline-size: 0; display: grid; gap: var(--space-1); font-size: var(--font-size-sm); font-weight: 600; }\n' +
          '.pt-nset-hours input { box-sizing: border-box; inline-size: 100%; min-inline-size: 0; min-block-size: 44px; padding-inline: var(--space-2); border: 1px solid var(--color-control-border); border-radius: var(--input-radius); background: var(--color-background); color: inherit; font: inherit; font-family: var(--font-numerals); font-weight: 400; }\n' +
          '.pt-nset-saved { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '@media (min-width: 768px) {\n  .pt-nset { grid-template-columns: minmax(0, 1fr) 320px; column-gap: var(--space-6); row-gap: var(--space-5); padding: var(--space-6); }\n  .pt-nset-head { grid-column: 1 / -1; }\n  .pt-nset-head h1 { font-size: var(--font-size-2xl); }\n  .pt-nset-list { grid-column: 1; grid-row: 2; }\n  .pt-nset-link { padding: var(--space-4) var(--space-5); }\n  .pt-nset-settings { grid-column: 2; grid-row: 2; align-self: start; position: sticky; inset-block-start: var(--space-6); }\n}'
      }
    ]
  };
});
