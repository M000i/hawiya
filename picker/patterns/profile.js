/*
 * Pattern «Profile» (catalog plan, phase 3, batch 4, 2026-12-08): a person's public page: a community member with
 * their posts, a news writer with their articles. Three forms: a cover with the photo over it, a centred column, a
 * profile card at the side. Each form is its markup (a tree that js/core/patterns.js draws and writes out), its CSS
 * in the identity's variables and its layout in words. Small screens first; the second layout starts at 768px.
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

  // A post: the text, a picture's caption (or null), when, likes, replies, pinned.
  var LAMA = [
    [
      both(
        'درب الطويل في السودة: 7 كم وساعتان ونصف تقريبًا. أفضل وقت قبل الشروق، والجو بارد حتى في ديسمبر، خذوا جاكيت.',
        'The Al Tawil trail in Al Soudah: 7 km, about two and a half hours. Go before sunrise; it is cold even in December, so bring a jacket.'
      ),
      both('صورة: الضباب فوق جبال السودة', 'Photo: fog over the Al Soudah mountains'),
      both('منذ ساعتين', '2 hours ago'),
      '128',
      '14',
      true
    ],
    [
      both(
        'مشّاية الجمعة الجاية في وادي حنيفة الساعة 6:30 ص، التجمع عند ممشى الوادي من جهة الدرعية. سجّلوا في الفعالية عشان نعرف العدد.',
        'Next Friday’s walk is in Wadi Hanifah at 6:30 AM, meeting at the valley walkway on the Diriyah side. Sign up for the event so we know the numbers.'
      ),
      null,
      both('أمس', 'Yesterday'),
      '86',
      '23',
      false
    ],
    [
      both(
        'سؤال للي جربوا جبل القهر: هل الطريق مناسب للمبتدئين؟',
        'A question for those who have done Jabal Al Qahar: is the route fine for beginners?'
      ),
      null,
      both('3 ديسمبر', '3 Dec'),
      '41',
      '37',
      false
    ]
  ];
  var KHALID = [
    [
      both(
        'وصلت شحنة جديدة من بن جازان، محصول الدائر هذا الموسم. تحميص فاتح، فيه نكهة مشمش وعسل. أول دفعة الخميس.',
        'A new lot of Jazan coffee is in, this season’s Al Dayer harvest. A light roast with apricot and honey notes. First batch on Thursday.'
      ),
      both('صورة: حبوب بن جازان بعد التحميص', 'Photo: Jazan beans after roasting'),
      both('منذ 40 دقيقة', '40 minutes ago'),
      '214',
      '31',
      false
    ],
    [
      both(
        'نصيحة لأصحاب الـV60 في البيت: خلّوا الماء 92 درجة، ونسبة 1 إلى 16، والطحنة متوسطة مثل السكر.',
        'A tip for V60 brewers at home: water at 92 degrees, a ratio of 1 to 16, and a medium grind like sugar.'
      ),
      null,
      both('أمس', 'Yesterday'),
      '167',
      '19',
      false
    ],
    [
      both(
        'شكرًا لكل اللي زارونا في معرض القهوة بالظهران، 3 أيام ما وقفنا فيها عن الصب.',
        'Thank you to everyone who visited us at the coffee show in Dhahran: three days of pouring without a break.'
      ),
      null,
      both('2 ديسمبر', '2 Dec'),
      '302',
      '44',
      false
    ]
  ];
  function post(c, who, p, tint) {
    return h(
      'li',
      h(
        'article.' + c + '-post',
        p[5] ? h('p.' + c + '-pin', both('مثبّت', 'Pinned')) : null,
        h(
          'header.' + c + '-by',
          h('span.' + c + '-mini.' + c + '-' + tint, { 'aria-hidden': 'true' }, who[1]),
          h('b', who[0]),
          h('span', h('bdi', who[2]), ' · ', h('time', p[2]))
        ),
        h('p.' + c + '-text', p[0]),
        p[1] ? h('figure.' + c + '-pic', { role: 'img', 'aria-label': p[1] }, h('figcaption', p[1])) : null,
        h(
          'footer.' + c + '-react',
          h(
            'button',
            { type: 'button', 'aria-pressed': 'false', 'aria-label': both('إعجاب، ' + p[3], 'Like, ' + p[3]) },
            '♡ ',
            h('span', p[3])
          ),
          h(
            'button',
            { type: 'button', 'aria-label': both('الردود، ' + p[4], 'Replies, ' + p[4]) },
            '↩ ',
            h('span', p[4])
          ),
          h('button', { type: 'button' }, both('مشاركة', 'Share'))
        )
      )
    );
  }
  function postCss(c) {
    var s = '.' + c;
    return (
      s +
      '-posts { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-3); }\n' +
      s +
      '-post { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-2); padding: var(--space-4); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }\n' +
      s +
      '-pin { margin: 0; font-size: var(--font-size-sm); font-weight: 600; color: var(--color-accent-text); }\n' +
      s +
      '-by { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-1) var(--space-2); }\n' +
      s +
      '-by > span:last-child { font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
      s +
      '-by time { font-family: var(--font-numerals); }\n' +
      s +
      '-mini { inline-size: 32px; block-size: 32px; display: grid; place-items: center; border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-primary) 20%, var(--color-surface)); font-size: var(--font-size-sm); font-weight: 700; }\n' +
      s +
      '-b { background: color-mix(in srgb, var(--color-secondary) 26%, var(--color-surface)); }\n' +
      s +
      '-text { margin: 0; }\n' +
      s +
      '-pic { margin: 0; aspect-ratio: 2 / 1; display: grid; align-content: end; padding: var(--space-3); border-radius: var(--radius-md); background: linear-gradient(160deg, color-mix(in srgb, var(--color-secondary) 45%, var(--color-surface)), color-mix(in srgb, var(--color-primary) 55%, var(--color-surface))); }\n' +
      s +
      '-pic figcaption { justify-self: start; padding: var(--space-1) var(--space-2); border-radius: var(--radius-sm); background: color-mix(in srgb, var(--color-surface) 85%, transparent); font-size: var(--font-size-sm); }\n' +
      s +
      '-react { display: flex; flex-wrap: wrap; gap: var(--space-1) var(--space-4); }\n' +
      s +
      '-react button { min-block-size: 40px; padding-inline: var(--space-1); border: 0; background: none; color: var(--color-muted-text); font: inherit; font-size: var(--font-size-sm); font-weight: 600; }\n' +
      s +
      '-react span { font-family: var(--font-numerals); }\n'
    );
  }
  // The more menu: mute, block, report (opened by the «⋯» key).
  function more(c, name) {
    return [
      h(
        'button.' + c + '-dots',
        {
          type: 'button',
          'aria-haspopup': 'menu',
          'aria-expanded': 'false',
          'aria-label': both('خيارات أخرى عن ' + name.ar, 'More options for ' + name.en)
        },
        '⋯'
      ),
      h(
        'ul.' + c + '-menu',
        { role: 'menu', hidden: '' },
        h('li', { role: 'menuitem' }, both('كتم', 'Mute')),
        h('li', { role: 'menuitem' }, both('حظر', 'Block')),
        h('li', { role: 'menuitem' }, both('إبلاغ', 'Report'))
      )
    ];
  }
  // The numbers: a figure and its word.
  function stats(c, list) {
    return h(
      'ul.' + c + '-stats',
      list.map(function (s) {
        return h('li', h('b', s[0]), ' ', h('span', s[1]));
      })
    );
  }
  var BASE =
    ' { box-sizing: border-box; min-block-size: 100%; display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: var(--space-4); padding: var(--space-4); background: var(--color-background); color: var(--color-on-surface); font-family: var(--font-body); line-height: var(--line-height); overflow-wrap: anywhere; }\n';
  var FOLLOW =
    ' { min-block-size: 44px; padding-inline: var(--space-5); border: 1px solid var(--color-primary); border-radius: var(--button-radius); background: var(--color-primary); color: var(--color-on-primary); font: inherit; font-weight: 700; }\n';
  var QUIET =
    ' { min-block-size: 44px; padding-inline: var(--space-4); border: 1px solid var(--color-control-border); border-radius: var(--button-radius); background: var(--color-surface); color: inherit; font: inherit; font-weight: 600; }\n';
  function followCss(c) {
    return (
      '.' +
      c +
      '-follow' +
      FOLLOW +
      '.' +
      c +
      '-follow[aria-pressed="true"] { background: var(--color-surface); border-color: var(--color-control-border); color: inherit; }\n' +
      '.' +
      c +
      '-dots' +
      QUIET.replace('padding-inline: var(--space-4)', 'inline-size: 44px; padding: 0') +
      '.' +
      c +
      '-menu[hidden] { display: none; }\n'
    );
  }

  var LAMA_WHO = [both('لمى الحربي', 'Lama Alharbi'), both('ل', 'L'), '@lama.trails'];
  var KHALID_WHO = [both('خالد العنزي', 'Khalid Alanazi'), both('خ', 'K'), '@khalid.roasts'];

  return {
    id: 'profile',
    forms: [
      {
        id: 'cover',
        name: both('غلاف وصورة', 'Cover and photo'),
        fit: both(
          'لملف عضو في مجتمع أو تطبيق تواصل، يُتابَع وتُقرأ منشوراته',
          'For a member of a community or social app who is followed and whose posts are read'
        ),
        layout: both(
          [
            'في الأعلى شريط غلاف بعرض الشاشة بتدرّج من لوني الهوية (أو صورة الغلاف)، والصورة الشخصية دائرة كبيرة بإطار بلون الخلفية تتداخل مع أسفل الغلاف في جهة البداية.',
            'في سطر الصورة، في جهة النهاية: زر «متابعة» الأساسي (يصير «تتابعها ✓» بإطار هادئ بعد الضغط، ويعود بضغطة)، وزر «رسالة» هادئ، وزر «⋯» يفتح قائمة: كتم، حظر، إبلاغ.',
            'تحتها: الاسم عنوانًا عريضًا، ثم @المعرّف باهتًا، ثم نبذة قصيرة، ثم سطر باهت بالمدينة وتاريخ الانضمام، ثم الأرقام في سطر واحد (المنشورات، المتابعون، يتابع) بالرقم عريضًا والكلمة باهتة بعده.',
            'ثم تبويبات بعرض الشاشة (المنشورات، الردود، الوسائط) بأدوار tab وخط تحت المختار؛ ثم المنشورات بطاقات الأحدث أولًا (المثبّت أولها بكلمة «مثبّت»): الاسم والمعرّف والوقت، النص، صورة إن وُجدت بعرض البطاقة، ثم الإعجاب والردود بعددها و«مشاركة».',
            'في ملفك أنت: زرا «متابعة» و«رسالة» يصيران «تعديل الملف»، ويظهر تحته رابط «الخصوصية» (من يراسلني، ومن يرى متابعيّ).',
            'من 768px: عمود واحد في الوسط بعرض أقصاه 720px، والغلاف أعلى بزوايا مدوّرة، والصورة أكبر.'
          ],
          [
            'At the top a full-width cover band in a gradient of the identity’s two colours (or the cover photo), and the profile photo as a large circle framed in the background colour, overlapping the bottom of the cover at the start.',
            'On the photo’s line, at the end: the primary «Follow» key (it becomes «Following ✓» with a quiet frame once pressed, and back with another press), a quiet «Message» key, and a «⋯» key that opens a menu: mute, block, report.',
            'Under it: the name as a bold title, then the @handle muted, then a short bio, then a muted line with the city and the date they joined, then the numbers on one line (posts, followers, following), the figure bold and the word muted after it.',
            'Then full-width tabs (posts, replies, media) with tab roles and a line under the chosen one; then the posts as cards, newest first (the pinned one first, marked «Pinned»): the name, handle and time, the text, a picture across the card when there is one, then likes and replies with their counts and «Share».',
            'On your own profile: the «Follow» and «Message» keys become «Edit profile», with a «Privacy» link under it (who can message me, who sees my followers).',
            'From 768px: one centred column at most 720px wide, a taller cover with rounded corners, and a larger photo.'
          ]
        ),
        tree: h(
          'main.pt-pfcover',
          h(
            'header.pt-pfcover-head',
            h('div.pt-pfcover-band', { role: 'img', 'aria-label': both('صورة الغلاف', 'Cover photo') }),
            h(
              'div.pt-pfcover-top',
              h(
                'span.pt-pfcover-photo',
                { role: 'img', 'aria-label': both('صورة لمى الحربي', 'Photo of Lama Alharbi') },
                both('ل', 'L')
              ),
              h(
                'div.pt-pfcover-keys',
                h('button.pt-pfcover-follow', { type: 'button', 'aria-pressed': 'false' }, both('متابعة', 'Follow')),
                h('button.pt-pfcover-msg', { type: 'button' }, both('رسالة', 'Message')),
                more('pt-pfcover', LAMA_WHO[0])
              )
            ),
            h(
              'div.pt-pfcover-about',
              h('h1', LAMA_WHO[0]),
              h('p.pt-pfcover-handle', h('bdi', LAMA_WHO[2])),
              h(
                'p.pt-pfcover-bio',
                both(
                  'أمشي في جبال السودة وأوثّقها بالصور. أنظّم «مشّاية الرياض» كل جمعة.',
                  'I hike the Al Soudah mountains and photograph them. I run “Riyadh Walkers” every Friday.'
                )
              ),
              h('p.pt-pfcover-meta', both('أبها، انضمت في مارس 2024', 'Abha, joined March 2024')),
              stats('pt-pfcover', [
                ['248', both('منشورًا', 'posts')],
                [both('3.2 ألف', '3.2K'), both('متابع', 'followers')],
                ['186', both('تتابعهم', 'following')]
              ])
            )
          ),
          h(
            'div.pt-pfcover-tabs',
            { role: 'tablist', 'aria-label': both('محتوى لمى', 'Lama’s content') },
            h(
              'button.pt-pfcover-tab',
              {
                type: 'button',
                role: 'tab',
                id: 'pt-pfcover-t1',
                'aria-selected': 'true',
                'aria-controls': 'pt-pfcover-p1'
              },
              both('المنشورات', 'Posts')
            ),
            h(
              'button.pt-pfcover-tab',
              { type: 'button', role: 'tab', 'aria-selected': 'false', tabindex: '-1' },
              both('الردود', 'Replies')
            ),
            h(
              'button.pt-pfcover-tab',
              { type: 'button', role: 'tab', 'aria-selected': 'false', tabindex: '-1' },
              both('الوسائط', 'Media')
            )
          ),
          h(
            'ol.pt-pfcover-posts',
            { id: 'pt-pfcover-p1', role: 'tabpanel', 'aria-labelledby': 'pt-pfcover-t1' },
            LAMA.map(function (p) {
              return post('pt-pfcover', LAMA_WHO, p, 'a');
            })
          )
        ),
        css:
          '.pt-pfcover' +
          BASE.replace('padding: var(--space-4);', 'padding: 0 0 var(--space-4);') +
          '.pt-pfcover-head { display: grid; }\n' +
          '.pt-pfcover-band { block-size: 128px; background: linear-gradient(135deg, color-mix(in srgb, var(--color-primary) 75%, var(--color-surface)), color-mix(in srgb, var(--color-secondary) 60%, var(--color-surface))); }\n' +
          '.pt-pfcover-top { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: var(--space-2) var(--space-3); margin-block-start: -44px; padding-inline: var(--space-4); }\n' +
          '.pt-pfcover-photo { box-sizing: border-box; flex: none; inline-size: 88px; block-size: 88px; display: grid; place-items: center; border: 4px solid var(--color-background); border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-primary) 22%, var(--color-surface)); color: var(--color-accent-text); font-family: var(--font-heading); font-size: var(--font-size-2xl); font-weight: 700; }\n' +
          '.pt-pfcover-keys { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); }\n' +
          followCss('pt-pfcover') +
          '.pt-pfcover-msg' +
          QUIET +
          '.pt-pfcover-about { display: grid; gap: var(--space-1); padding: var(--space-3) var(--space-4) 0; }\n' +
          '.pt-pfcover-about h1 { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-xl); line-height: 1.3; }\n' +
          '.pt-pfcover-about p { margin: 0; }\n' +
          '.pt-pfcover-handle, .pt-pfcover-meta { font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-pfcover-bio { padding-block: var(--space-1); }\n' +
          '.pt-pfcover-stats { list-style: none; margin: 0; padding: 0; padding-block-start: var(--space-2); display: flex; flex-wrap: wrap; gap: var(--space-1) var(--space-5); }\n' +
          '.pt-pfcover-stats b { font-family: var(--font-numerals); font-weight: 700; }\n' +
          '.pt-pfcover-stats span { color: var(--color-muted-text); }\n' +
          '.pt-pfcover-tabs { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); border-block-end: 1px solid var(--color-border); }\n' +
          '.pt-pfcover-tab { min-block-size: 48px; border: 0; border-block-end: 3px solid transparent; background: none; color: var(--color-muted-text); font: inherit; font-weight: 600; }\n' +
          '.pt-pfcover-tab[aria-selected="true"] { border-block-end-color: var(--color-primary); color: var(--color-on-surface); font-weight: 700; }\n' +
          postCss('pt-pfcover') +
          '.pt-pfcover-tabs, .pt-pfcover-posts { margin-inline: var(--space-4); }\n' +
          '@media (min-width: 768px) {\n  .pt-pfcover { grid-template-columns: minmax(0, 720px); justify-content: center; gap: var(--space-5); padding: var(--space-6); }\n  .pt-pfcover-tabs, .pt-pfcover-posts { margin-inline: 0; }\n  .pt-pfcover-head { overflow: hidden; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); padding-block-end: var(--space-5); }\n  .pt-pfcover-band { block-size: 200px; }\n  .pt-pfcover-top { margin-block-start: -60px; padding-inline: var(--space-5); }\n  .pt-pfcover-photo { inline-size: 120px; block-size: 120px; border-color: var(--color-surface); font-size: var(--font-size-3xl); }\n  .pt-pfcover-about { padding-inline: var(--space-5); }\n  .pt-pfcover-about h1 { font-size: var(--font-size-2xl); }\n}'
      },
      {
        id: 'centered',
        name: both('عمود في الوسط', 'Centred column'),
        fit: both(
          'لصفحة كاتب في موقع أخبار أو مدونة: من هو ثم ما كتب',
          'For a writer’s page on a news site or a blog: who they are, then what they wrote'
        ),
        layout: both(
          [
            'عمود واحد في الوسط، والرأس في وسطه: صورة دائرية كبيرة أو الحرف الأول على لون فاتح، ثم الاسم عنوانًا، ثم الدور بلون التمييز، ثم نبذة قصيرة بعرض محدود.',
            'ثم الأرقام في سطر واحد تفصل بينها نقاط (المقالات، المتابعون، القراءات)، ثم زر «متابعة» الأساسي في الوسط يصير «تتابعه ✓» بإطار هادئ بعد الضغط.',
            'ثم «مقالات الكاتب» بعنوان صغير وسطر «الأحدث أولًا»: كل مقالة صف يفصل بينه وبين التالي خط رفيع: القسم بخط صغير بلون التمييز، ثم العنوان رابطًا عريضًا، ثم التاريخ ومدة القراءة باهتين؛ وفي النهاية زر هادئ «مقالات أقدم».',
            'ثم «كتّاب آخرون»: صف صغير من الأشخاص يلتف على أكثر من سطر، لكل منهم دائرة بحرفه واسمه وقسمه، كلٌّ رابط لصفحته.',
            'من 768px: العمود بعرض أقصاه 720px، والصورة أكبر، وفي صف المقالة يصير التاريخ ومدة القراءة في عمود خاص في نهاية الصف، والكتّاب الآخرون أربعة في سطر.'
          ],
          [
            'One centred column, with the header centred in it: a large round photo or the first letter on a light tint, then the name as the title, then the role in the accent colour, then a short bio at a limited width.',
            'Then the numbers on one line split by dots (articles, followers, reads), then the primary «Follow» key in the middle, which becomes «Following ✓» with a quiet frame once pressed.',
            'Then «Articles by the writer» with a small heading and a «Newest first» line: each article a row split from the next by a thin line: the section in small accent-coloured text, then the title as a bold link, then the date and reading time muted; at the end a quiet «Older articles» key.',
            'Then «Other writers»: a small row of people that wraps onto more lines, each with a circle with their initial, their name and their section, each a link to their page.',
            'From 768px: the column at most 720px wide, a larger photo, the date and reading time in a column of their own at the end of each article row, and the other writers four to a line.'
          ]
        ),
        tree: h(
          'main.pt-pfcenter',
          h(
            'header.pt-pfcenter-head',
            h(
              'span.pt-pfcenter-photo',
              { role: 'img', 'aria-label': both('صورة عبدالعزيز الشمري', 'Photo of Abdulaziz Alshammari') },
              both('ع', 'A')
            ),
            h('h1', both('عبدالعزيز الشمري', 'Abdulaziz Alshammari')),
            h('p.pt-pfcenter-role', both('كاتب ومحرر قسم الاقتصاد', 'Writer and economy editor')),
            h(
              'p.pt-pfcenter-bio',
              both(
                'يكتب عن سوق العمل والعقار والادخار في المملكة منذ 2014، ويشرح الأرقام بلغة يفهمها الجميع.',
                'He has written about jobs, property and saving in Saudi Arabia since 2014, explaining the numbers in plain words.'
              )
            ),
            stats('pt-pfcenter', [
              ['312', both('مقالة', 'articles')],
              [both('18.4 ألف', '18.4K'), both('متابع', 'followers')],
              [both('2.1 مليون', '2.1M'), both('قراءة', 'reads')]
            ]),
            h('button.pt-pfcenter-follow', { type: 'button', 'aria-pressed': 'false' }, both('متابعة', 'Follow'))
          ),
          h(
            'section.pt-pfcenter-sec',
            h(
              'div.pt-pfcenter-sechead',
              h('h2', both('مقالات عبدالعزيز', 'Articles by Abdulaziz')),
              h('span', both('الأحدث أولًا', 'Newest first'))
            ),
            h(
              'ol.pt-pfcenter-list',
              [
                [
                  both('اقتصاد', 'Economy'),
                  both(
                    'ماذا يعني رفع نسب التوطين في التجزئة لأصحاب المحلات الصغيرة؟',
                    'What higher Saudization rates in retail mean for small shop owners'
                  ),
                  both('7 ديسمبر 2026', '7 Dec 2026'),
                  both('6 دقائق قراءة', '6 min read')
                ],
                [
                  both('عقار', 'Property'),
                  both(
                    'إيجارات الرياض: لماذا تتباطأ الزيادة في الأحياء الشمالية؟',
                    'Riyadh rents: why the rises are slowing in the northern districts'
                  ),
                  both('2 ديسمبر 2026', '2 Dec 2026'),
                  both('8 دقائق قراءة', '8 min read')
                ],
                [
                  both('مال', 'Money'),
                  both('دليل مبسّط لصكوك الادخار الحكومية «صح»', 'A plain guide to the “Sah” government savings sukuk'),
                  both('26 نوفمبر 2026', '26 Nov 2026'),
                  both('5 دقائق قراءة', '5 min read')
                ],
                [
                  both('اقتصاد', 'Economy'),
                  both(
                    'كيف غيّر موسم الرياض إنفاق الأسر في الشتاء',
                    'How Riyadh Season changed family spending in winter'
                  ),
                  both('19 نوفمبر 2026', '19 Nov 2026'),
                  both('7 دقائق قراءة', '7 min read')
                ],
                [
                  both('مال', 'Money'),
                  both('خمسة أسئلة قبل أن تشتري سهمك الأول', 'Five questions before you buy your first share'),
                  both('12 نوفمبر 2026', '12 Nov 2026'),
                  both('4 دقائق قراءة', '4 min read')
                ]
              ].map(function (a) {
                return h(
                  'li',
                  h(
                    'article.pt-pfcenter-row',
                    h('div', h('p.pt-pfcenter-kicker', a[0]), h('h3', h('a', { href: '#' }, a[1]))),
                    h('p.pt-pfcenter-when', h('time', a[2]), h('span', a[3]))
                  )
                );
              })
            ),
            h('button.pt-pfcenter-older', { type: 'button' }, both('مقالات أقدم', 'Older articles'))
          ),
          h(
            'section.pt-pfcenter-sec',
            h('h2', both('كتّاب آخرون', 'Other writers')),
            h(
              'ul.pt-pfcenter-people',
              [
                [both('م', 'M'), both('منيرة السديري', 'Munira Alsudairi'), both('الصحة', 'Health'), 'a'],
                [both('ت', 'T'), both('تركي القحطاني', 'Turki Alqahtani'), both('الرياضة', 'Sport'), 'b'],
                [both('ه', 'H'), both('هيا العنزي', 'Haya Alanazi'), both('التقنية', 'Tech'), 'c'],
                [both('م', 'M'), both('ماجد البقمي', 'Majed Albuqami'), both('الثقافة', 'Culture'), 'a']
              ].map(function (w) {
                return h(
                  'li',
                  h(
                    'a',
                    { href: '#' },
                    h('span.pt-pfcenter-av.pt-pfcenter-' + w[3], { 'aria-hidden': 'true' }, w[0]),
                    h('span', h('b', w[1]), h('small', w[2]))
                  )
                );
              })
            )
          )
        ),
        css:
          '.pt-pfcenter' +
          BASE +
          '.pt-pfcenter-head { display: grid; justify-items: center; gap: var(--space-2); padding-block: var(--space-4); text-align: center; }\n' +
          '.pt-pfcenter-photo { inline-size: 96px; block-size: 96px; display: grid; place-items: center; border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-primary) 20%, var(--color-surface)); color: var(--color-accent-text); font-family: var(--font-heading); font-size: var(--font-size-3xl); font-weight: 700; }\n' +
          '.pt-pfcenter-head h1 { margin: 0; margin-block-start: var(--space-2); font-family: var(--font-heading); font-size: var(--font-size-2xl); line-height: 1.25; }\n' +
          '.pt-pfcenter-head p { margin: 0; }\n' +
          '.pt-pfcenter-role { font-weight: 600; color: var(--color-accent-text); }\n' +
          '.pt-pfcenter-bio { max-inline-size: 52ch; color: var(--color-muted-text); }\n' +
          '.pt-pfcenter-stats { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; justify-content: center; gap: var(--space-1) var(--space-2); font-size: var(--font-size-sm); }\n' +
          '.pt-pfcenter-stats li + li::before { content: "·" / ""; margin-inline-end: var(--space-2); color: var(--color-muted-text); }\n' +
          '.pt-pfcenter-stats b { font-family: var(--font-numerals); font-weight: 700; }\n' +
          '.pt-pfcenter-stats span { color: var(--color-muted-text); }\n' +
          '.pt-pfcenter-follow' +
          FOLLOW.replace(' {', ' { margin-block-start: var(--space-2); min-inline-size: 160px;') +
          '.pt-pfcenter-follow[aria-pressed="true"] { background: var(--color-surface); border-color: var(--color-control-border); color: inherit; }\n' +
          '.pt-pfcenter-sec { display: grid; gap: var(--space-3); padding-block-start: var(--space-4); border-block-start: 1px solid var(--color-border); }\n' +
          '.pt-pfcenter-sec h2 { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-lg); }\n' +
          '.pt-pfcenter-sechead { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: var(--space-2); }\n' +
          '.pt-pfcenter-sechead span { font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-pfcenter-list { list-style: none; margin: 0; padding: 0; display: grid; }\n' +
          '.pt-pfcenter-list li + li { border-block-start: 1px solid var(--color-border); }\n' +
          '.pt-pfcenter-row { display: grid; gap: var(--space-1); padding-block: var(--space-3); }\n' +
          '.pt-pfcenter-row > div { min-inline-size: 0; display: grid; gap: var(--space-1); }\n' +
          '.pt-pfcenter-kicker { margin: 0; font-size: var(--font-size-sm); font-weight: 700; color: var(--color-accent-text); }\n' +
          '.pt-pfcenter-row h3 { margin: 0; font-size: var(--font-size-lg); line-height: 1.4; }\n' +
          '.pt-pfcenter-row h3 a { color: inherit; text-decoration: none; }\n' +
          '.pt-pfcenter-when { margin: 0; display: flex; flex-wrap: wrap; gap: var(--space-1) var(--space-3); font-family: var(--font-numerals); font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-pfcenter-older' +
          QUIET.replace(' {', ' { justify-self: center;') +
          '.pt-pfcenter-people { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-2); }\n' +
          '.pt-pfcenter-people a { display: flex; align-items: center; gap: var(--space-2); padding: var(--space-2) var(--space-3); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); color: inherit; text-decoration: none; }\n' +
          '.pt-pfcenter-people a > span:last-child { min-inline-size: 0; display: grid; }\n' +
          '.pt-pfcenter-people b { font-size: var(--font-size-sm); font-weight: 700; }\n' +
          '.pt-pfcenter-people small { font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-pfcenter-av { flex: none; inline-size: 40px; block-size: 40px; display: grid; place-items: center; border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-primary) 18%, var(--color-surface)); font-weight: 700; }\n' +
          '.pt-pfcenter-b { background: color-mix(in srgb, var(--color-secondary) 24%, var(--color-surface)); }\n' +
          '.pt-pfcenter-c { background: color-mix(in srgb, var(--color-success) 20%, var(--color-surface)); }\n' +
          '@media (min-width: 768px) {\n  .pt-pfcenter { grid-template-columns: minmax(0, 720px); justify-content: center; gap: var(--space-6); padding: var(--space-6); }\n  .pt-pfcenter-photo { inline-size: 120px; block-size: 120px; }\n  .pt-pfcenter-head h1 { font-size: var(--font-size-3xl); }\n  .pt-pfcenter-stats { font-size: var(--font-size-base); }\n  .pt-pfcenter-row { grid-template-columns: minmax(0, 1fr) 150px; align-items: center; column-gap: var(--space-5); }\n  .pt-pfcenter-when { flex-direction: column; align-items: flex-end; gap: 0; text-align: end; }\n  .pt-pfcenter-people { grid-template-columns: repeat(4, minmax(0, 1fr)); }\n}'
      },
      {
        id: 'side',
        name: both('بطاقة جانبية', 'Side card'),
        fit: both(
          'لملف تُقرأ منشوراته طويلًا وتبقى هوية صاحبه ظاهرة بجانبها',
          'For a profile whose posts are read at length while who they are stays in view beside them'
        ),
        layout: both(
          [
            'في الجوال: بطاقة الملف أولًا ومختصرة: الصورة دائرة متوسطة وبجانبها الاسم و@المعرّف، ثم نبذة قصيرة وسطر باهت بالمدينة وتاريخ الانضمام، ثم الأرقام في ثلاث خانات متساوية (الرقم عريضًا فوق كلمته)، ثم صف الأزرار: «متابعة» الأساسي يأخذ أكبر مساحة، ثم «رسالة» و«⋯» (كتم، حظر، إبلاغ).',
            '«متابعة» يصير «تتابعه ✓» بإطار هادئ بعد الضغط؛ وفي ملفك أنت يصير زر «متابعة» «تعديل الملف»، ويُضاف تحته رابط «الخصوصية».',
            'تحت البطاقة: عنوان «المنشورات» وسطر «الأحدث أولًا»، ثم المنشورات بطاقات: الاسم والمعرّف والوقت، النص، صورة بعرض البطاقة إن وُجدت، ثم الإعجاب والردود بعددها و«مشاركة».',
            'من 768px: عمودان بعرض أقصاه 1040px في الوسط: البطاقة عمود في جهة البداية بعرض 300px تبقى ظاهرة عند التمرير، الصورة فيها كبيرة فوق الاسم والأزرار بعرض البطاقة؛ والمنشورات في العمود الرئيسي بجانبها.'
          ],
          [
            'On a phone: the profile card first, compact: a medium round photo with the name and @handle beside it, then a short bio and a muted line with the city and the date they joined, then the numbers in three equal cells (the figure bold over its word), then the row of keys: the primary «Follow» taking the most room, then «Message» and «⋯» (mute, block, report).',
            '«Follow» becomes «Following ✓» with a quiet frame once pressed; on your own profile the «Follow» key becomes «Edit profile», with a «Privacy» link added under it.',
            'Under the card: a «Posts» heading with a «Newest first» line, then the posts as cards: the name, handle and time, the text, a picture across the card when there is one, then likes and replies with their counts and «Share».',
            'From 768px: two columns, at most 1040px wide and centred: the card a column at the start, 300px wide, that stays in view while scrolling, with a large photo above the name and the keys across the card; the posts in the main column beside it.'
          ]
        ),
        tree: h(
          'main.pt-pfside',
          h(
            'aside.pt-pfside-card',
            { 'aria-label': both('ملف خالد العنزي', 'Khalid Alanazi’s profile') },
            h(
              'div.pt-pfside-id',
              h(
                'span.pt-pfside-photo',
                { role: 'img', 'aria-label': both('صورة خالد العنزي', 'Photo of Khalid Alanazi') },
                KHALID_WHO[1]
              ),
              h('div', h('h1', KHALID_WHO[0]), h('p.pt-pfside-handle', h('bdi', KHALID_WHO[2])))
            ),
            h(
              'p.pt-pfside-bio',
              both(
                'محمّص قهوة مختصة في الخبر. أكتب عن المحاصيل السعودية وطرق التحضير في البيت.',
                'A specialty coffee roaster in Al Khobar. I write about Saudi harvests and brewing at home.'
              )
            ),
            h('p.pt-pfside-meta', both('الخبر، انضم في يونيو 2023', 'Al Khobar, joined June 2023')),
            h(
              'ul.pt-pfside-stats',
              [
                ['412', both('منشورًا', 'posts')],
                [both('5.8 ألف', '5.8K'), both('متابع', 'followers')],
                ['240', both('يتابعهم', 'following')]
              ].map(function (s) {
                return h('li', h('b', s[0]), h('span', s[1]));
              })
            ),
            h(
              'div.pt-pfside-keys',
              h('button.pt-pfside-follow', { type: 'button', 'aria-pressed': 'false' }, both('متابعة', 'Follow')),
              h('button.pt-pfside-msg', { type: 'button' }, both('رسالة', 'Message')),
              more('pt-pfside', KHALID_WHO[0])
            )
          ),
          h(
            'section.pt-pfside-main',
            { 'aria-labelledby': 'pt-pfside-h' },
            h(
              'div.pt-pfside-head',
              h('h2', { id: 'pt-pfside-h' }, both('المنشورات', 'Posts')),
              h('span', both('الأحدث أولًا', 'Newest first'))
            ),
            h(
              'ol.pt-pfside-posts',
              KHALID.map(function (p) {
                return post('pt-pfside', KHALID_WHO, p, 'b');
              })
            )
          )
        ),
        css:
          '.pt-pfside' +
          BASE +
          '.pt-pfside-card { display: grid; gap: var(--space-3); padding: var(--space-4); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }\n' +
          '.pt-pfside-id { display: flex; align-items: center; gap: var(--space-3); }\n' +
          '.pt-pfside-id > div { min-inline-size: 0; display: grid; }\n' +
          '.pt-pfside-photo { flex: none; inline-size: 64px; block-size: 64px; display: grid; place-items: center; border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-secondary) 30%, var(--color-surface)); font-family: var(--font-heading); font-size: var(--font-size-xl); font-weight: 700; }\n' +
          '.pt-pfside-card h1 { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-xl); line-height: 1.3; }\n' +
          '.pt-pfside-card p { margin: 0; }\n' +
          '.pt-pfside-handle, .pt-pfside-meta { font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-pfside-stats { list-style: none; margin: 0; padding: var(--space-2) 0; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); border-block: 1px solid var(--color-border); text-align: center; }\n' +
          '.pt-pfside-stats li { display: grid; }\n' +
          '.pt-pfside-stats li + li { border-inline-start: 1px solid var(--color-border); }\n' +
          '.pt-pfside-stats b { font-family: var(--font-numerals); font-size: var(--font-size-lg); font-weight: 700; }\n' +
          '.pt-pfside-stats span { font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-pfside-keys { display: flex; gap: var(--space-2); }\n' +
          followCss('pt-pfside') +
          '.pt-pfside-follow { flex: 1; }\n' +
          '.pt-pfside-msg' +
          QUIET +
          '.pt-pfside-main { min-inline-size: 0; display: grid; gap: var(--space-3); align-content: start; }\n' +
          '.pt-pfside-head { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: var(--space-2); }\n' +
          '.pt-pfside-head h2 { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-lg); }\n' +
          '.pt-pfside-head span { font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          postCss('pt-pfside') +
          '@media (min-width: 768px) {\n  .pt-pfside { grid-template-columns: 300px minmax(0, 740px); justify-content: center; column-gap: var(--space-6); padding: var(--space-6); }\n  .pt-pfside-card { position: sticky; inset-block-start: var(--space-6); align-self: start; padding: var(--space-5); }\n  .pt-pfside-id { flex-direction: column; align-items: flex-start; }\n  .pt-pfside-photo { inline-size: 104px; block-size: 104px; font-size: var(--font-size-3xl); }\n  .pt-pfside-keys { flex-wrap: wrap; }\n  .pt-pfside-follow { flex: 1 1 100%; }\n  .pt-pfside-msg { flex: 1; }\n}'
      }
    ]
  };
});
