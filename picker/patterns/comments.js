/*
 * Pattern «Comments and discussion» (catalog plan, phase 3, batch 3, 2026-12-08): what people say under a thing and to
 * each other about it: a community post and its comments, the notes on a document, a design or a task, a long thread
 * under an announcement. Three forms: the post then its discussion, a side discussion anchored to the content, a
 * compact list for long threads. Each form is its markup (a tree that js/core/patterns.js draws and writes out), its
 * CSS in the identity's variables and its layout in words. Small screens first; the second layout starts at 768px.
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
  // The people: name, initial, the tint of their round mark.
  var P = {
    khalid: [both('خالد المطيري', 'Khalid Almutairi'), both('خ', 'K'), 'a'],
    noura: [both('نورة الشهري', 'Noura Alshehri'), both('ن', 'N'), 'b'],
    fahad: [both('فهد العتيبي', 'Fahad Alotaibi'), both('ف', 'F'), 'c'],
    sara: [both('سارة القحطاني', 'Sara Alqahtani'), both('س', 'S'), 'a'],
    reem: [both('ريم الدوسري', 'Reem Aldosari'), both('ر', 'R'), 'b'],
    majed: [both('ماجد الزهراني', 'Majed Alzahrani'), both('م', 'M'), 'c'],
    abdullah: [both('عبدالله الحربي', 'Abdullah Alharbi'), both('ع', 'A'), 'a'],
    me: [both('أنت', 'You'), both('هـ', 'H'), 'b']
  };
  // The reactions: a mark (never an emoji), its word and its count; the pressed one is the member's own.
  var LIKE = both('أعجبني', 'Like');
  function av(c, who, more) {
    var p = P[who];
    return h('span.' + c + '-av.' + c + '-t' + p[2] + (more ? '.' + more : ''), { 'aria-hidden': 'true' }, p[1]);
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
  function react(c, mark, word, n, on) {
    return h(
      'button.' + c + '-react',
      { type: 'button', 'aria-pressed': on ? 'true' : 'false' },
      h('span.' + c + '-mark', { 'aria-hidden': 'true' }, mark),
      h('span.' + c + '-sr', word),
      h('span.' + c + '-n', String(n))
    );
  }
  function reactCss(c) {
    return (
      '.' +
      c +
      '-react { display: inline-flex; align-items: center; gap: var(--space-1); min-block-size: 36px; padding-inline: var(--space-3); border: 1px solid var(--color-border); border-radius: var(--radius-full); background: var(--color-surface); color: inherit; font: inherit; font-size: var(--font-size-sm); }\n' +
      '.' +
      c +
      '-react[aria-pressed="true"] { border-color: var(--color-primary); box-shadow: inset 0 0 0 1px var(--color-primary); background: color-mix(in srgb, var(--color-primary) 12%, var(--color-surface)); color: var(--color-accent-text); font-weight: 700; }\n' +
      '.' +
      c +
      '-mark { font-size: var(--font-size-base); line-height: 1; }\n' +
      '.' +
      c +
      '-n { font-family: var(--font-numerals); }\n'
    );
  }
  function srCss(c) {
    return (
      '.' +
      c +
      '-sr { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }\n'
    );
  }
  function quietCss(sel) {
    return (
      sel +
      ' { min-block-size: 36px; padding-inline: var(--space-2); border: 0; border-radius: var(--radius-md); background: none; color: var(--color-muted-text); font: inherit; font-size: var(--font-size-sm); font-weight: 600; }\n'
    );
  }
  function sendCss(c) {
    return (
      '.' +
      c +
      '-send { flex: none; min-block-size: 44px; padding-inline: var(--space-4); border: 0; border-radius: var(--button-radius); background: var(--color-primary); color: var(--color-on-primary); font: inherit; font-weight: 700; }\n'
    );
  }
  var BASE =
    ' { box-sizing: border-box; min-block-size: 100%; display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: var(--space-4); padding: var(--space-4); background: var(--color-background); color: var(--color-on-surface); font-family: var(--font-body); line-height: var(--line-height); overflow-wrap: anywhere; }\n';
  var DOTS = both('خيارات التعليق', 'Comment options');

  // The thread under a photographer's post: oldest first, a reply one level under its comment.
  var THREAD = [
    {
      who: 'noura',
      time: both('منذ ساعتين', '2 hours ago'),
      text: both(
        'اللقطة رائعة والألوان طبيعية جدًا. كم كانت سرعة الغالق؟',
        'Stunning shot, and the colours look so natural. What shutter speed did you use?'
      ),
      n: 6,
      replies: [
        {
          who: 'khalid',
          author: true,
          time: both('منذ ساعة', '1 hour ago'),
          at: both('@نورة', '@Noura'),
          text: both(' سرعة 1/250 وفتحة f/8، ومن غير أي فلتر.', ' 1/250 at f/8, and no filter at all.'),
          n: 2
        }
      ]
    },
    {
      who: 'fahad',
      time: both('منذ ساعة', '1 hour ago'),
      text: both(
        'هل الطريق إلى الموقع مناسب لسيارة عادية؟ ناوي أروح الأسبوع الجاي.',
        'Is the road up there fine for a normal car? I am planning to go next week.'
      ),
      n: 1,
      replies: [
        {
          who: 'reem',
          time: both('منذ 40 دقيقة', '40 minutes ago'),
          text: both(
            'نعم، آخر 3 كم ترابية لكنها سهلة. خذ ماء كافيًا.',
            'Yes, the last 3 km are gravel but easy. Take plenty of water.'
          ),
          n: 3
        }
      ]
    },
    {
      who: 'sara',
      time: both('منذ 20 دقيقة', '20 minutes ago'),
      text: both(
        'نخطط لرحلة تصوير جماعية يوم الجمعة 18 ديسمبر، من يحب ينضم؟',
        'We are planning a group photo trip on Friday 18 December. Who wants to join?'
      ),
      n: 4,
      on: true,
      replies: []
    }
  ];
  function cmt(x) {
    return h(
      'article.pt-cmt-c',
      av('pt-cmt', x.who),
      h(
        'div.pt-cmt-body',
        h(
          'p.pt-cmt-who',
          h('b', P[x.who][0]),
          x.author ? h('span.pt-cmt-badge', both('الكاتب', 'Author')) : null,
          h('time.pt-cmt-time', x.time)
        ),
        h('p.pt-cmt-text', x.at ? h('a.pt-cmt-at', { href: '#' }, x.at) : null, x.text),
        h(
          'div.pt-cmt-acts',
          h('button.pt-cmt-reply', { type: 'button' }, both('رد', 'Reply')),
          react('pt-cmt', '♥', LIKE, x.n, x.on),
          h('button.pt-cmt-dots', { type: 'button', 'aria-label': DOTS }, '⋯')
        )
      )
    );
  }

  // The side discussion: a launch plan, and the notes on its parts.
  var PARAS = [
    [
      both('الهدف', 'Goal'),
      both(
        'نطلق المتجر الإلكتروني لمقهى بُن في 15 يناير 2027، ونبيع فيه القهوة المختصة وأدوات التحضير مع توصيل داخل الرياض أولًا.',
        'We launch the Bun Café online store on 15 January 2027, selling speciality coffee and brewing tools, delivering within Riyadh first.'
      ),
      0
    ],
    [
      both('الشحن', 'Shipping'),
      both(
        'التوصيل مجاني للطلبات فوق 150 ﷼، وما دونها برسوم 19 ﷼، ويصل الطلب خلال يومي عمل.',
        'Delivery is free on orders over SAR 150; below that it costs SAR 19, and an order arrives within two working days.'
      ),
      2
    ],
    [
      both('الدفع', 'Payment'),
      both(
        'مدى وApple Pay والبطاقات الائتمانية، والدفع عند الاستلام داخل الرياض فقط.',
        'Mada, Apple Pay and credit cards, and cash on delivery within Riyadh only.'
      ),
      1
    ],
    [
      both('المسؤوليات', 'Who does what'),
      both(
        'سارة للمحتوى والصور، وفهد للتقنية والربط، ونورة لخدمة العملاء بعد الإطلاق.',
        'Sara on content and photos, Fahad on the tech and integrations, Noura on customer service after launch.'
      ),
      0
    ]
  ];
  var NOTES = [
    {
      on: both('على: الفقرة 2، الشحن', 'On: paragraph 2, Shipping'),
      quote: both('«مجاني للطلبات فوق 150 ﷼»', '“free on orders over SAR 150”'),
      who: 'noura',
      time: both('10:12 ص', '10:12 AM'),
      text: both(
        'هل نبدأ بحد 200 ﷼؟ متوسط الطلب عندنا قرابة 170.',
        'Should we start the threshold at SAR 200? Our average order is about 170.'
      ),
      reply: [
        'fahad',
        both('10:31 ص', '10:31 AM'),
        both(
          '200 أفضل للربح لكنه يخسرنا الطلبات الصغيرة. نجرب 150 شهرًا ونقيس.',
          '200 is better for margin but loses small orders. Let us try 150 for a month and measure.'
        )
      ],
      now: true
    },
    {
      on: both('على: الفقرة 3، الدفع', 'On: paragraph 3, Payment'),
      quote: both('«الدفع عند الاستلام»', '“cash on delivery”'),
      who: 'sara',
      time: both('أمس، 4:05 م', 'Yesterday, 4:05 PM'),
      text: both(
        'يحتاج موافقة شركة التوصيل أولًا، أتابعها هذا الأسبوع.',
        'This needs the courier company to agree first; I am following it up this week.'
      )
    },
    {
      on: both('على: المستند كله', 'On: the whole document'),
      who: 'abdullah',
      time: both('أمس، 11:40 ص', 'Yesterday, 11:40 AM'),
      text: both(
        'نضيف جدولًا زمنيًا للأسابيع الأربعة قبل الإطلاق؟',
        'Could we add a timeline for the four weeks before launch?'
      )
    }
  ];

  // The compact list: a long thread under an announcement, the most engaging first.
  var ROWS = [
    {
      who: 'majed',
      time: both('منذ 3 ساعات', '3 hours ago'),
      text: both(
        'فكرة ممتازة. أقترح أن يكون اللقاء في مكان ثابت مثل مكتبة الملك فهد أو أحد مقاهي حي الملقا، وأن نخصص أول ربع ساعة للتعارف، ثم عرضًا قصيرًا من أحد الأعضاء القدامى عن تجربته في المجموعة وكيف استفاد منها، ثم نختم بأسئلة مفتوحة.',
        'Great idea. I suggest a fixed place such as the King Fahd Library or a café in Al Malqa, with the first quarter of an hour for introductions, then a short talk by one of the older members about their time in the group and what they got from it, and open questions to close.'
      ),
      long: true,
      n: 41,
      on: true,
      replies: 4
    },
    {
      who: 'reem',
      time: both('منذ ساعتين', '2 hours ago'),
      text: both('أؤيد، والأنسب مساء الخميس بعد العمل.', 'Agreed, and Thursday evening after work suits most.'),
      n: 18,
      replies: 2
    },
    {
      who: 'fahad',
      time: both('منذ ساعتين', '2 hours ago'),
      text: both(
        'هل يكون هناك حضور عن بُعد لمن هم خارج الرياض؟',
        'Will there be a way to join online for those outside Riyadh?'
      ),
      n: 12,
      replies: 6
    },
    {
      who: 'sara',
      time: both('منذ ساعة', '1 hour ago'),
      text: both(
        'أتطوع بتنظيم اللقاء الأول وتجهيز بطاقات الأسماء.',
        'I volunteer to organise the first meet-up and make the name badges.'
      ),
      n: 9,
      replies: 1
    },
    {
      who: 'abdullah',
      time: both('منذ 45 دقيقة', '45 minutes ago'),
      text: both('ممكن نصوّت على الموعد في منشور مستقل؟', 'Could we vote on the date in a separate post?'),
      n: 5,
      replies: 0
    },
    {
      who: 'noura',
      time: both('منذ 10 دقائق', '10 minutes ago'),
      text: both('سجّلوني، وأحضر معي صديقتين.', 'Count me in, and I will bring two friends.'),
      n: 2,
      replies: 0
    }
  ];
  function repliesWord(n) {
    var ar = n === 1 ? 'عرض رد واحد' : n === 2 ? 'عرض ردّين' : n <= 10 ? 'عرض ' + n + ' ردود' : 'عرض ' + n + ' ردًا';
    return both(ar, n === 1 ? 'Show 1 reply' : 'Show ' + n + ' replies');
  }

  return {
    id: 'comments',
    forms: [
      {
        id: 'thread',
        name: both('المنشور ثم النقاش', 'Post then discussion'),
        fit: both(
          'لمنشور في مجتمع تُقرأ تعليقاته بالترتيب، ولمقالة أو مهمة تحتها نقاش',
          'For a community post whose comments are read in order, and an article or task with a discussion under it'
        ),
        layout: both(
          [
            'في الأعلى المنشور في بطاقة: دائرة الكاتب بحرفه الأول، ثم اسمه عريضًا، وتحته سطر باهت: المجموعة رابطًا، والوقت، و«مُعدَّل» إن عُدّل؛ وزر «⋯» في نهاية السطر.',
            'ثم نص المنشور، ثم صورته بعرض البطاقة بزوايا مدوّرة (أو معاينة الرابط أو التصويت في المكان نفسه)، ثم صف التفاعلات: أزرار بعلامة وعدد (♥ ✦ ↗)، وتفاعل العضو نفسه بإطار مزدوج بلون الأساسي وخط عريض.',
            'ثم شريط النقاش: «التعليقات» وعددها في البداية، وقائمة الترتيب («الأقدم أولًا» أو «الأحدث أولًا») في النهاية.',
            'ثم التعليقات بالأقدم أولًا: الدائرة ثم الاسم والوقت، والنص، وتحته «رد» والتفاعل بعدده و«⋯»؛ والرد تحت تعليقه بمسافة بداية وخط رفيع، بمستوى واحد فقط، وردّ الكاتب بشارة «الكاتب».',
            'في الأسفل حقل التعليق ثابت عند التمرير: دائرة العضو، ثم الحقل وتحته تلميح «اكتب @ لتشير إلى عضو»، ثم زر «أرسل» بلون الأساسي.',
            'من 768px: كل ذلك في عمود واحد في الوسط بعرض أقصاه 720px.'
          ],
          [
            "At the top the post in a card: the author's circle with their initial, then their name in bold, and under it a muted line: the group as a link, the time, and «edited» if it was; a «⋯» key at the end of the line.",
            "Then the post's text, then its picture the width of the card with rounded corners (or a link preview or a poll in the same place), then the reactions row: keys with a mark and a count (♥ ✦ ↗), the member's own reaction with a double border in the primary colour and bold text.",
            'Then the discussion bar: «Comments» and their count at the start, and the sort list («Oldest first» or «Newest first») at the end.',
            'Then the comments, oldest first: the circle, then the name and time, the text, and under it «Reply», the reaction with its count and «⋯»; a reply sits under its comment, set in from the start with a thin line, one level only, and the author’s reply carries an «Author» badge.',
            "At the bottom the comment field stays in view while scrolling: the member's circle, then the field with a hint under it «Type @ to mention a member», then a «Send» key in the primary colour.",
            'From 768px: all of it in one centered column at most 720px wide.'
          ]
        ),
        tree: h(
          'main.pt-cmt',
          h(
            'article.pt-cmt-post',
            h(
              'h1.pt-cmt-sr',
              both('منشور خالد المطيري في مصوّرو الرياض', 'Post by Khalid Almutairi in Riyadh Photographers')
            ),
            h(
              'header.pt-cmt-by',
              av('pt-cmt', 'khalid', 'pt-cmt-big'),
              h(
                'div',
                h('b', P.khalid[0]),
                h(
                  'p.pt-cmt-meta',
                  h('a', { href: '#' }, both('مصوّرو الرياض', 'Riyadh Photographers')),
                  h('span', both(' · منذ 3 ساعات · ', ' · 3 hours ago · ')),
                  h('span.pt-cmt-edited', both('مُعدَّل', 'Edited'))
                )
              ),
              h('button.pt-cmt-dots', { type: 'button', 'aria-label': both('خيارات المنشور', 'Post options') }, '⋯')
            ),
            h(
              'p.pt-cmt-say',
              both(
                'غروب الأمس من حافة العالم، بعد انتظار ساعتين حتى صفت السماء. صوّرتها بعدسة 24–70 من غير تعديل على الألوان. أنصح بالوصول قبل الغروب بساعة لأن الموقف يمتلئ بسرعة.',
                'Yesterday’s sunset from the Edge of the World, after two hours of waiting for the sky to clear. Shot at 24–70mm with no colour edits. Get there an hour before sunset; the car park fills up fast.'
              )
            ),
            h('div.pt-cmt-pic', {
              role: 'img',
              'aria-label': both('صورة: غروب الشمس فوق جرف طويق', 'Picture: the sunset over the Tuwaiq cliffs')
            }),
            h(
              'div.pt-cmt-reacts',
              { role: 'group', 'aria-label': both('التفاعلات', 'Reactions') },
              react('pt-cmt', '♥', LIKE, 24, true),
              react('pt-cmt', '✦', both('ملهم', 'Inspiring'), 9),
              react('pt-cmt', '↗', both('مفيد', 'Helpful'), 5)
            )
          ),
          h(
            'section.pt-cmt-talk',
            { 'aria-labelledby': 'pt-cmt-h' },
            h(
              'div.pt-cmt-bar',
              h('h2', { id: 'pt-cmt-h' }, both('التعليقات ', 'Comments '), h('span.pt-cmt-count', '14')),
              h(
                'label.pt-cmt-sort',
                h('span.pt-cmt-sr', both('ترتيب التعليقات', 'Sort the comments')),
                h(
                  'select',
                  h('option', both('الأقدم أولًا', 'Oldest first')),
                  h('option', both('الأحدث أولًا', 'Newest first'))
                )
              )
            ),
            h(
              'ol.pt-cmt-list',
              THREAD.map(function (x) {
                return h(
                  'li',
                  cmt(x),
                  x.replies.length
                    ? h(
                        'ol.pt-cmt-replies',
                        x.replies.map(function (r) {
                          return h('li', cmt(r));
                        })
                      )
                    : null
                );
              })
            ),
            h('a.pt-cmt-older', { href: '#' }, both('عرض 11 تعليقًا أحدث', 'Show 11 newer comments'))
          ),
          h(
            'form.pt-cmt-box',
            av('pt-cmt', 'me'),
            h(
              'label.pt-cmt-field',
              h('span.pt-cmt-sr', both('اكتب تعليقًا', 'Write a comment')),
              h('textarea', { rows: '1', placeholder: both('اكتب تعليقًا…', 'Write a comment…') }),
              h('span.pt-cmt-hint', both('اكتب @ لتشير إلى عضو', 'Type @ to mention a member'))
            ),
            h('button.pt-cmt-send', { type: 'submit' }, both('أرسل', 'Send'))
          )
        ),
        css:
          '.pt-cmt' +
          BASE +
          srCss('pt-cmt') +
          avCss('pt-cmt', 36) +
          '.pt-cmt-big { inline-size: 44px; block-size: 44px; font-size: var(--font-size-base); }\n' +
          '.pt-cmt-post { display: grid; gap: var(--space-3); padding: var(--space-4); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }\n' +
          '.pt-cmt-by { display: flex; align-items: center; gap: var(--space-3); }\n' +
          '.pt-cmt-by > div { flex: 1; min-inline-size: 0; display: grid; }\n' +
          '.pt-cmt-meta { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-cmt-meta a { color: var(--color-accent-text); font-weight: 600; text-decoration: none; }\n' +
          '.pt-cmt-edited { color: var(--color-muted-text); }\n' +
          '.pt-cmt-dots { flex: none; inline-size: 36px; block-size: 36px; border: 0; border-radius: var(--radius-full); background: none; color: var(--color-muted-text); font: inherit; font-size: var(--font-size-lg); line-height: 1; }\n' +
          '.pt-cmt-say { margin: 0; }\n' +
          '.pt-cmt-pic { aspect-ratio: 16 / 9; border-radius: var(--radius-md); background: linear-gradient(180deg, color-mix(in srgb, var(--color-warning) 45%, var(--color-surface)) 0%, color-mix(in srgb, var(--color-danger) 30%, var(--color-surface)) 55%, color-mix(in srgb, var(--color-primary) 55%, var(--color-neutral-950)) 100%); }\n' +
          '.pt-cmt-reacts { display: flex; flex-wrap: wrap; gap: var(--space-2); }\n' +
          reactCss('pt-cmt') +
          '.pt-cmt-talk { display: grid; gap: var(--space-3); }\n' +
          '.pt-cmt-bar { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); }\n' +
          '.pt-cmt-bar h2 { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-lg); }\n' +
          '.pt-cmt-count { font-family: var(--font-numerals); color: var(--color-muted-text); font-weight: 400; }\n' +
          '.pt-cmt-sort select { min-block-size: 40px; padding-inline: var(--space-3); border: 1px solid var(--color-control-border); border-radius: var(--input-radius); background: var(--color-surface); color: inherit; font: inherit; font-size: var(--font-size-sm); }\n' +
          '.pt-cmt-list, .pt-cmt-replies { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--space-4); }\n' +
          '.pt-cmt-replies { margin-block-start: var(--space-3); margin-inline-start: 17px; padding-inline-start: var(--space-4); border-inline-start: 2px solid var(--color-border); }\n' +
          '.pt-cmt-c { display: flex; align-items: flex-start; gap: var(--space-3); }\n' +
          '.pt-cmt-body { flex: 1; min-inline-size: 0; display: grid; gap: var(--space-1); }\n' +
          '.pt-cmt-who { margin: 0; display: flex; flex-wrap: wrap; align-items: baseline; gap: var(--space-1) var(--space-2); }\n' +
          '.pt-cmt-badge { padding-inline: var(--space-2); border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-primary) 14%, var(--color-surface)); color: var(--color-accent-text); font-size: var(--font-size-sm); font-weight: 600; }\n' +
          '.pt-cmt-time { font-family: var(--font-numerals); font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-cmt-text { margin: 0; }\n' +
          '.pt-cmt-at { color: var(--color-accent-text); font-weight: 600; text-decoration: none; }\n' +
          '.pt-cmt-acts { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-1); margin-inline-start: calc(var(--space-2) * -1); }\n' +
          quietCss('.pt-cmt-reply') +
          '.pt-cmt-acts .pt-cmt-react { min-block-size: 32px; padding-inline: var(--space-2); border-color: transparent; background: none; }\n' +
          '.pt-cmt-acts .pt-cmt-react[aria-pressed="true"] { border-color: var(--color-primary); background: color-mix(in srgb, var(--color-primary) 12%, var(--color-surface)); }\n' +
          '.pt-cmt-acts .pt-cmt-dots { inline-size: 32px; block-size: 32px; }\n' +
          '.pt-cmt-older { justify-self: start; color: var(--color-accent-text); font-weight: 600; text-decoration: none; }\n' +
          '.pt-cmt-box { position: sticky; inset-block-end: 0; z-index: 2; display: flex; align-items: flex-start; gap: var(--space-2); margin-inline: calc(var(--space-4) * -1); margin-block-end: calc(var(--space-4) * -1); padding: var(--space-3) var(--space-4); background: var(--color-surface); border-block-start: 1px solid var(--color-border); }\n' +
          '.pt-cmt-box .pt-cmt-av { margin-block-start: var(--space-1); }\n' +
          '.pt-cmt-field { flex: 1; min-inline-size: 0; display: grid; gap: var(--space-1); }\n' +
          '.pt-cmt-field textarea { box-sizing: border-box; inline-size: 100%; min-block-size: 44px; padding: var(--space-2) var(--space-3); border: 1px solid var(--color-control-border); border-radius: var(--input-radius); background: var(--color-background); color: inherit; font: inherit; resize: none; }\n' +
          '.pt-cmt-hint { font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          sendCss('pt-cmt') +
          '@media (min-width: 768px) {\n  .pt-cmt { grid-template-columns: minmax(0, 720px); justify-content: center; gap: var(--space-5); padding: var(--space-6) var(--space-6) 0; }\n  .pt-cmt-post { padding: var(--space-5); }\n  .pt-cmt-pic { aspect-ratio: 2 / 1; }\n  .pt-cmt-box { margin: 0; padding-inline: var(--space-4); border: 1px solid var(--color-border); border-block-end: 0; border-start-start-radius: var(--radius-lg); border-start-end-radius: var(--radius-lg); }\n}'
      },
      {
        id: 'side',
        name: both('نقاش جانبي', 'Side discussion'),
        fit: both(
          'لملاحظات على مستند أو تصميم أو مهمة، كل ملاحظة مربوطة بجزء منه',
          'For notes on a document, a design or a task, each tied to a part of it'
        ),
        layout: both(
          [
            'المحتوى أولًا: سطر مسار صغير باهت، ثم العنوان، ثم سطر الحالة («مسودة» بشارة) ومن عدّل آخر مرة ومتى.',
            'ثم المحتوى فقرات مرقّمة بعناوين صغيرة؛ الفقرة التي عليها ملاحظات تُظلَّل بلون خفيف وخط في جهة البداية، وفي آخرها رابط بعدد ملاحظاتها («تعليقان»)، والفقرة المختارة الآن بخط أعرض.',
            'ثم النقاش بعنوان «النقاش» وعدده، وتحته تبويبان «مفتوحة 3» و«محلولة 2»، المختار بخط تحته وبلون الأساسي.',
            'كل ملاحظة بطاقة: سطر صغير باهت «على: الفقرة 2، الشحن» ومقتطف من النص المقصود، ثم الدائرة والاسم والوقت، والنص، والرد تحتها بمسافة، ثم «رد» و«تم الحل ✓»؛ الملاحظة المختارة بإطار بلون الأساسي.',
            'في آخر النقاش حقل «تعليق على الفقرة 2» وزر «أرسل».',
            'على الجوال يأتي النقاش بعد المحتوى. من 768px: المحتوى في العمود الرئيسي والنقاش لوحة بعرض 340px في جهة النهاية، ثابتة أعلى الشاشة عند التمرير.'
          ],
          [
            'The content first: a small muted path line, then the title, then a status line («Draft» as a badge) with who edited it last and when.',
            'Then the content as numbered paragraphs with small headings; a paragraph with notes on it is shaded lightly with a line at the start, and ends with a link giving its count of notes («2 comments»); the paragraph chosen now has a heavier line.',
            'Then the discussion under a «Discussion» heading with its count, and under it two tabs, «Open 3» and «Resolved 2», the chosen one underlined and in the primary colour.',
            'Each note is a card: a small muted line «On: paragraph 2, Shipping» and a quote of the text it points to, then the circle, name and time, the text, its reply set in under it, then «Reply» and «Resolve ✓»; the chosen note has a border in the primary colour.',
            'At the end of the discussion a «Comment on paragraph 2» field and a «Send» key.',
            'On a phone the discussion comes after the content. From 768px: the content in the main column and the discussion a 340px panel at the end side that stays at the top of the screen while scrolling.'
          ]
        ),
        tree: h(
          'main.pt-cside',
          h(
            'article.pt-cside-doc',
            h(
              'header.pt-cside-head',
              h(
                'nav.pt-cside-path',
                { 'aria-label': both('المسار', 'Path') },
                h('a', { href: '#' }, both('المشاريع', 'Projects')),
                h('span', { 'aria-hidden': 'true' }, ' / '),
                h('a', { href: '#' }, both('متجر بُن', 'Bun store'))
              ),
              h('h1', both('خطة الإطلاق', 'Launch plan')),
              h(
                'p.pt-cside-meta',
                h('span.pt-cside-draft', both('مسودة 3', 'Draft 3')),
                h('span', both('عدّلتها سارة القحطاني قبل 20 دقيقة', 'Edited by Sara Alqahtani 20 minutes ago'))
              )
            ),
            PARAS.map(function (p, i) {
              var cls = 'section.pt-cside-p' + (p[2] ? '.pt-cside-has' : '') + (i === 1 ? '.pt-cside-now' : '');
              return h(
                cls,
                h('h2', h('span.pt-cside-num', String(i + 1) + '.'), ' ', p[0]),
                h('p', p[1]),
                p[2]
                  ? h(
                      'a.pt-cside-mark',
                      { href: '#' },
                      p[2] === 2 ? both('تعليقان', '2 comments') : both('تعليق واحد', '1 comment')
                    )
                  : null
              );
            })
          ),
          h(
            'aside.pt-cside-panel',
            { 'aria-labelledby': 'pt-cside-h' },
            h('h2', { id: 'pt-cside-h' }, both('النقاش ', 'Discussion '), h('span.pt-cside-count', '(5)')),
            h(
              'div.pt-cside-tabs',
              { role: 'tablist', 'aria-label': both('حالة الملاحظات', 'Note status') },
              h(
                'button.pt-cside-tab',
                { type: 'button', role: 'tab', 'aria-selected': 'true' },
                both('مفتوحة ', 'Open '),
                h('span.pt-cside-n', '3')
              ),
              h(
                'button.pt-cside-tab',
                { type: 'button', role: 'tab', 'aria-selected': 'false', tabindex: '-1' },
                both('محلولة ', 'Resolved '),
                h('span.pt-cside-n', '2')
              )
            ),
            h(
              'ol.pt-cside-notes',
              { role: 'tabpanel' },
              NOTES.map(function (x) {
                return h(
                  x.now ? 'li.pt-cside-note.pt-cside-picked' : 'li.pt-cside-note',
                  h('p.pt-cside-on', x.on, x.quote ? h('q', x.quote) : null),
                  h(
                    'div.pt-cside-c',
                    av('pt-cside', x.who),
                    h('div', h('p.pt-cside-who', h('b', P[x.who][0]), h('time', x.time)), h('p.pt-cside-text', x.text))
                  ),
                  x.reply
                    ? h(
                        'div.pt-cside-c.pt-cside-reply',
                        av('pt-cside', x.reply[0]),
                        h(
                          'div',
                          h('p.pt-cside-who', h('b', P[x.reply[0]][0]), h('time', x.reply[1])),
                          h('p.pt-cside-text', x.reply[2])
                        )
                      )
                    : null,
                  h(
                    'div.pt-cside-acts',
                    h('button.pt-cside-act', { type: 'button' }, both('رد', 'Reply')),
                    h('button.pt-cside-act.pt-cside-done', { type: 'button' }, both('تم الحل ✓', 'Resolve ✓'))
                  )
                );
              })
            ),
            h(
              'form.pt-cside-box',
              h(
                'label',
                h('span', both('تعليق على الفقرة 2', 'Comment on paragraph 2')),
                h('textarea', { rows: '2', placeholder: both('اكتب ملاحظتك…', 'Write your note…') })
              ),
              h('button.pt-cside-send', { type: 'submit' }, both('أرسل', 'Send'))
            )
          )
        ),
        css:
          '.pt-cside' +
          BASE +
          avCss('pt-cside', 32) +
          '.pt-cside-doc { display: grid; gap: var(--space-4); }\n' +
          '.pt-cside-head { display: grid; gap: var(--space-2); }\n' +
          '.pt-cside-path { font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-cside-path a { color: inherit; text-decoration: none; }\n' +
          '.pt-cside-head h1 { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-2xl); line-height: 1.2; }\n' +
          '.pt-cside-meta { margin: 0; display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-cside-draft { padding: 0 var(--space-2); border: 1px solid var(--color-warning); border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-warning) 14%, var(--color-surface)); color: var(--color-on-surface); font-weight: 600; }\n' +
          '.pt-cside-p { display: grid; gap: var(--space-1); padding: var(--space-3); border-inline-start: 3px solid transparent; border-radius: var(--radius-md); }\n' +
          '.pt-cside-p h2 { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-lg); }\n' +
          '.pt-cside-num { font-family: var(--font-numerals); color: var(--color-muted-text); }\n' +
          '.pt-cside-p p { margin: 0; }\n' +
          '.pt-cside-has { border-inline-start-color: color-mix(in srgb, var(--color-warning) 70%, var(--color-surface)); background: color-mix(in srgb, var(--color-warning) 10%, var(--color-background)); }\n' +
          '.pt-cside-now { border-inline-start-width: 6px; border-inline-start-color: var(--color-warning); }\n' +
          '.pt-cside-mark { justify-self: start; display: inline-flex; align-items: center; gap: var(--space-1); min-block-size: 32px; font-size: var(--font-size-sm); font-weight: 700; color: var(--color-accent-text); text-decoration: none; }\n' +
          '.pt-cside-mark::before { content: "❝"; font-size: var(--font-size-base); }\n' +
          '.pt-cside-panel { display: grid; gap: var(--space-3); align-content: start; padding-block-start: var(--space-4); border-block-start: 1px solid var(--color-border); }\n' +
          '.pt-cside-panel > h2 { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-lg); }\n' +
          '.pt-cside-count { font-family: var(--font-numerals); color: var(--color-muted-text); font-weight: 400; }\n' +
          '.pt-cside-tabs { display: flex; gap: var(--space-4); border-block-end: 1px solid var(--color-border); }\n' +
          '.pt-cside-tab { min-block-size: 44px; padding-inline: var(--space-1); border: 0; border-block-end: 3px solid transparent; background: none; color: var(--color-muted-text); font: inherit; font-weight: 600; }\n' +
          '.pt-cside-tab[aria-selected="true"] { border-block-end-color: var(--color-primary); color: var(--color-accent-text); }\n' +
          '.pt-cside-n { font-family: var(--font-numerals); }\n' +
          '.pt-cside-notes { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--space-3); }\n' +
          '.pt-cside-note { display: grid; gap: var(--space-3); padding: var(--space-3); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }\n' +
          '.pt-cside-picked { border-color: var(--color-primary); box-shadow: inset 0 0 0 1px var(--color-primary); }\n' +
          '.pt-cside-on { margin: 0; display: grid; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-cside-on q { quotes: none; padding-inline-start: var(--space-2); border-inline-start: 2px solid var(--color-warning); color: var(--color-on-surface); }\n' +
          '.pt-cside-c { display: flex; align-items: flex-start; gap: var(--space-2); }\n' +
          '.pt-cside-c > div { flex: 1; min-inline-size: 0; display: grid; }\n' +
          '.pt-cside-reply { margin-inline-start: var(--space-6); }\n' +
          '.pt-cside-who { margin: 0; display: flex; flex-wrap: wrap; align-items: baseline; gap: var(--space-2); font-size: var(--font-size-sm); }\n' +
          '.pt-cside-who time { font-family: var(--font-numerals); color: var(--color-muted-text); }\n' +
          '.pt-cside-text { margin: 0; }\n' +
          '.pt-cside-acts { display: flex; flex-wrap: wrap; gap: var(--space-2); }\n' +
          '.pt-cside-act { min-block-size: 36px; padding-inline: var(--space-3); border: 1px solid var(--color-border); border-radius: var(--radius-full); background: none; color: inherit; font: inherit; font-size: var(--font-size-sm); font-weight: 600; }\n' +
          '.pt-cside-done { color: var(--color-accent-text); }\n' +
          '.pt-cside-box { display: grid; gap: var(--space-2); }\n' +
          '.pt-cside-box label { display: grid; gap: var(--space-1); font-size: var(--font-size-sm); font-weight: 600; }\n' +
          '.pt-cside-box textarea { box-sizing: border-box; inline-size: 100%; min-block-size: 72px; padding: var(--space-2) var(--space-3); border: 1px solid var(--color-control-border); border-radius: var(--input-radius); background: var(--color-surface); color: inherit; font: inherit; font-weight: 400; resize: vertical; }\n' +
          '.pt-cside-send { justify-self: end; min-block-size: 44px; padding-inline: var(--space-5); border: 0; border-radius: var(--button-radius); background: var(--color-primary); color: var(--color-on-primary); font: inherit; font-weight: 700; }\n' +
          '@media (min-width: 768px) {\n  .pt-cside { grid-template-columns: minmax(0, 1fr) 340px; align-items: start; gap: var(--space-6); padding: var(--space-6); }\n  .pt-cside-doc { padding: var(--space-6); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }\n  .pt-cside-head h1 { font-size: var(--font-size-3xl); }\n  .pt-cside-has { background: color-mix(in srgb, var(--color-warning) 10%, var(--color-surface)); }\n  .pt-cside-panel { position: sticky; inset-block-start: var(--space-6); padding: var(--space-4); background: color-mix(in srgb, var(--color-on-surface) 3%, var(--color-background)); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }\n}'
      },
      {
        id: 'flat',
        name: both('قائمة مضغوطة', 'Compact list'),
        fit: both(
          'لنقاش طويل بمئات التعليقات تحت إعلان أو اقتراح',
          'For a long discussion of hundreds of comments under an announcement or a proposal'
        ),
        layout: both(
          [
            'في الأعلى العنوان «النقاش» وسطر باهت «عن:» ورابط المنشور الذي يدور حوله؛ وفي شاشة تعرض المنشور نفسه يأتي المنشور قبله بطاقةً مختصرة، ثم هذا النقاش.',
            'ثم شريط ثابت أعلى الشاشة عند التمرير: العدد («248 تعليقًا») في البداية، وأزرار الترتيب «الأقدم» و«الأحدث» و«الأكثر تفاعلًا» في النهاية، المختار بلون الأساسي.',
            'ثم التعليقات صفوفًا مضغوطة في بطاقة واحدة يفصل بينها خط رفيع: دائرة صغيرة، ثم الاسم عريضًا والوقت باهتًا في سطر، ثم النص مقصوصًا عند سطرين وبعده «المزيد» لما طال.',
            'تحت النص صف صغير: «رد» والتفاعل بعدده و«⋯»، ثم الردود مطويّة في زر «عرض 4 ردود» بلون الأساسي.',
            'في الأسفل حقل تعليق في سطر واحد ثابت عند التمرير وزر «أرسل».',
            'من 768px: عمود في الوسط بعرض أقصاه 880px، وصف الأزرار ينتقل إلى نهاية كل صف بجانب الاسم.'
          ],
          [
            'At the top the title «Discussion» and a muted line «About:» with a link to the post it is about; on a screen that shows the post itself, the post comes first as a compact card, then this discussion.',
            'Then a bar that stays at the top while scrolling: the count («248 comments») at the start, and the sort keys «Oldest», «Newest» and «Most active» at the end, the chosen one in the primary colour.',
            'Then the comments as compact rows in one card split by thin lines: a small circle, then the name in bold and the time muted on one line, then the text cut at two lines with «More» after it when it is long.',
            'Under the text a small row: «Reply», the reaction with its count and «⋯», then the replies folded into a «Show 4 replies» key in the primary colour.',
            'At the bottom a one-line comment field that stays in view while scrolling, and a «Send» key.',
            'From 768px: a centered column at most 880px wide, and the row of keys moves to the end of each row beside the name.'
          ]
        ),
        tree: h(
          'main.pt-cflat',
          h(
            'header.pt-cflat-head',
            h('h1', both('النقاش', 'Discussion')),
            h(
              'p',
              both('عن: ', 'About: '),
              h(
                'a',
                { href: '#' },
                both('اقتراح: لقاء شهري للأعضاء الجدد', 'Proposal: a monthly meet-up for new members')
              )
            )
          ),
          h(
            'div.pt-cflat-bar',
            h('p.pt-cflat-total', h('b', '248'), both(' تعليقًا', ' comments')),
            h(
              'div.pt-cflat-sort',
              { role: 'group', 'aria-label': both('الترتيب', 'Sort') },
              [both('الأقدم', 'Oldest'), both('الأحدث', 'Newest'), both('الأكثر تفاعلًا', 'Most active')].map(
                function (s, i) {
                  return h('button.pt-cflat-key', { type: 'button', 'aria-pressed': i === 2 ? 'true' : 'false' }, s);
                }
              )
            )
          ),
          h(
            'ul.pt-cflat-list',
            ROWS.map(function (x) {
              return h(
                'li.pt-cflat-row',
                av('pt-cflat', x.who),
                h(
                  'div.pt-cflat-main',
                  h('p.pt-cflat-who', h('b', P[x.who][0]), h('time', x.time)),
                  h(x.long ? 'p.pt-cflat-text.pt-cflat-clamp' : 'p.pt-cflat-text', x.text),
                  x.long
                    ? h('button.pt-cflat-more', { type: 'button', 'aria-expanded': 'false' }, both('المزيد', 'More'))
                    : null
                ),
                h(
                  'div.pt-cflat-acts',
                  h('button.pt-cflat-act', { type: 'button' }, both('رد', 'Reply')),
                  react('pt-cflat', '♥', LIKE, x.n, x.on),
                  h('button.pt-cflat-act', { type: 'button', 'aria-label': DOTS }, '⋯')
                ),
                x.replies
                  ? h('button.pt-cflat-replies', { type: 'button', 'aria-expanded': 'false' }, repliesWord(x.replies))
                  : null
              );
            })
          ),
          h(
            'form.pt-cflat-box',
            h(
              'label',
              h('span.pt-cflat-sr', both('أضف تعليقًا', 'Add a comment')),
              h('input', {
                type: 'text',
                placeholder: both('أضف تعليقًا، واكتب @ للإشارة', 'Add a comment; type @ to mention')
              })
            ),
            h('button.pt-cflat-send', { type: 'submit' }, both('أرسل', 'Send'))
          )
        ),
        css:
          '.pt-cflat' +
          BASE +
          srCss('pt-cflat') +
          avCss('pt-cflat', 32) +
          '.pt-cflat-head { display: grid; gap: var(--space-1); }\n' +
          '.pt-cflat-head h1 { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-xl); }\n' +
          '.pt-cflat-head p { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-cflat-head a { color: var(--color-accent-text); font-weight: 600; text-decoration: none; }\n' +
          '.pt-cflat-bar { position: sticky; inset-block-start: 0; z-index: 2; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-2); margin-inline: calc(var(--space-4) * -1); padding: var(--space-2) var(--space-4); background: var(--color-background); border-block-end: 1px solid var(--color-border); }\n' +
          '.pt-cflat-total { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-cflat-total b { font-family: var(--font-numerals); color: var(--color-on-surface); }\n' +
          '.pt-cflat-sort { display: flex; flex-wrap: wrap; gap: var(--space-1); }\n' +
          '.pt-cflat-key { min-block-size: 36px; padding-inline: var(--space-3); border: 1px solid transparent; border-radius: var(--radius-full); background: none; color: var(--color-muted-text); font: inherit; font-size: var(--font-size-sm); font-weight: 600; }\n' +
          '.pt-cflat-key[aria-pressed="true"] { border-color: var(--color-primary); background: var(--color-primary); color: var(--color-on-primary); }\n' +
          '.pt-cflat-list { list-style: none; margin: 0; padding: 0; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }\n' +
          '.pt-cflat-row { display: grid; grid-template-columns: 32px minmax(0, 1fr); column-gap: var(--space-3); row-gap: var(--space-1); padding: var(--space-3) var(--space-4); }\n' +
          '.pt-cflat-row + .pt-cflat-row { border-block-start: 1px solid var(--color-border); }\n' +
          '.pt-cflat-row > .pt-cflat-av { grid-row: span 3; }\n' +
          '.pt-cflat-main, .pt-cflat-acts, .pt-cflat-replies { grid-column: 2; }\n' +
          '.pt-cflat-main { display: grid; gap: 2px; min-inline-size: 0; }\n' +
          '.pt-cflat-who { margin: 0; display: flex; flex-wrap: wrap; align-items: baseline; gap: var(--space-2); font-size: var(--font-size-sm); }\n' +
          '.pt-cflat-who time { font-family: var(--font-numerals); color: var(--color-muted-text); }\n' +
          '.pt-cflat-text { margin: 0; }\n' +
          '.pt-cflat-clamp { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; line-clamp: 2; overflow: hidden; }\n' +
          '.pt-cflat-more { justify-self: start; padding: 0; border: 0; background: none; color: var(--color-accent-text); font: inherit; font-size: var(--font-size-sm); font-weight: 700; }\n' +
          '.pt-cflat-acts { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-1); margin-inline-start: calc(var(--space-2) * -1); }\n' +
          quietCss('.pt-cflat-act') +
          reactCss('pt-cflat') +
          '.pt-cflat-acts .pt-cflat-act { min-block-size: 32px; }\n' +
          '.pt-cflat-acts .pt-cflat-react { min-block-size: 32px; padding-inline: var(--space-2); border-color: transparent; background: none; color: var(--color-muted-text); }\n' +
          '.pt-cflat-acts .pt-cflat-react[aria-pressed="true"] { border-color: var(--color-primary); background: color-mix(in srgb, var(--color-primary) 12%, var(--color-surface)); color: var(--color-accent-text); }\n' +
          '.pt-cflat-replies { justify-self: start; display: inline-flex; align-items: center; gap: var(--space-2); min-block-size: 32px; padding: 0; border: 0; background: none; color: var(--color-accent-text); font: inherit; font-size: var(--font-size-sm); font-weight: 700; }\n' +
          '.pt-cflat-replies::before { content: ""; inline-size: 24px; block-size: 1px; background: var(--color-border); }\n' +
          '.pt-cflat-box { position: sticky; inset-block-end: 0; z-index: 2; display: flex; gap: var(--space-2); margin-inline: calc(var(--space-4) * -1); margin-block-end: calc(var(--space-4) * -1); padding: var(--space-3) var(--space-4); background: var(--color-surface); border-block-start: 1px solid var(--color-border); }\n' +
          '.pt-cflat-box label { flex: 1; min-inline-size: 0; }\n' +
          '.pt-cflat-box input { box-sizing: border-box; inline-size: 100%; min-block-size: 44px; padding-inline: var(--space-4); border: 1px solid var(--color-control-border); border-radius: var(--input-radius); background: var(--color-background); color: inherit; font: inherit; }\n' +
          sendCss('pt-cflat') +
          '@media (min-width: 768px) {\n  .pt-cflat { grid-template-columns: minmax(0, 880px); justify-content: center; padding: var(--space-6) var(--space-6) 0; }\n  .pt-cflat-head h1 { font-size: var(--font-size-2xl); }\n  .pt-cflat-bar { margin-inline: 0; padding-inline: 0; }\n  .pt-cflat-row { grid-template-columns: 36px minmax(0, 1fr) auto; padding: var(--space-3) var(--space-5); }\n  .pt-cflat-row > .pt-cflat-av { grid-row: span 2; inline-size: 36px; block-size: 36px; }\n  .pt-cflat-acts { grid-column: 3; grid-row: 1; align-self: start; margin-inline-start: 0; }\n  .pt-cflat-replies { grid-column: 2; }\n  .pt-cflat-box { margin: 0; padding-inline: var(--space-4); border: 1px solid var(--color-border); border-block-end: 0; border-start-start-radius: var(--radius-lg); border-start-end-radius: var(--radius-lg); }\n}'
      }
    ]
  };
});
