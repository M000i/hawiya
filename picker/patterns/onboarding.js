/*
 * Pattern «First run» (catalog plan, phase 3, batch 5, 2026-12-08): what a new user meets before the product's own
 * home: a fitness app's goals and permissions, a SaaS workspace's start checklist, an app's few intro slides. Three
 * forms: one question per screen, a start checklist, intro slides. Each form is its markup (a tree that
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
  var BASE =
    ' { box-sizing: border-box; min-block-size: 100%; background: var(--color-background); color: var(--color-on-surface); font-family: var(--font-body); line-height: var(--line-height); }\n';
  function srCss(c) {
    return (
      '.' +
      c +
      '-sr { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }\n'
    );
  }

  // The steps: the goals question, four big choices (two chosen), and the permission the running goal asks for.
  var GOALS = [
    [
      '◎',
      both('لياقة عامة', 'General fitness'),
      both('قوة وتحمّل وحركة كل يوم', 'Strength, stamina, daily moves'),
      true,
      'primary'
    ],
    [
      '↓',
      both('نزول الوزن', 'Losing weight'),
      both('سعرات وخطوات ووزن أسبوعي', 'Calories, steps, a weekly weigh-in'),
      false,
      'secondary'
    ],
    [
      both('«', '»'),
      both('الجري', 'Running'),
      both('مسافة وسرعة ومسار كل جولة', 'Distance, pace, the route of each run'),
      true,
      'secondary'
    ],
    [
      '◐',
      both('نوم أفضل', 'Better sleep'),
      both('ساعات النوم وموعد ثابت', 'Hours of sleep and a set bedtime'),
      false,
      'primary'
    ]
  ];
  function goal(g) {
    return h(
      'li',
      h(
        'button.pt-obsteps-choice',
        { type: 'button', 'aria-pressed': g[3] ? 'true' : 'false' },
        h('span.pt-obsteps-icon.pt-obsteps-icon-' + g[4], { 'aria-hidden': 'true' }, g[0]),
        h('span.pt-obsteps-name', g[1]),
        h('span.pt-obsteps-line', g[2]),
        h('span.pt-obsteps-tick', { 'aria-hidden': 'true' }, g[3] ? '✓' : '')
      )
    );
  }

  // The checklist: five tasks, two done, the third open with its quick invite field.
  var TASKS = [
    {
      done: true,
      name: both('أكمل ملفك الشخصي', 'Finish your profile'),
      line: both('الاسم والصورة والمسمّى الوظيفي', 'Name, photo and job title')
    },
    {
      done: true,
      name: both('سمِّ مساحة العمل', 'Name your workspace'),
      line: both('«ركن البن للتجارة»', '“Rukn Albunn Trading”')
    },
    {
      open: true,
      name: both('ادعُ زملاءك', 'Invite your teammates'),
      line: both('العمل مع الفريق أسهل من العمل وحدك', 'It works better with the team in it')
    },
    {
      name: both('أضف أول عملائك', 'Add your first customers'),
      line: both(
        'من ملف CSV أو Excel، بمعاينة وربط للأعمدة',
        'From a CSV or Excel file, with a preview and column matching'
      ),
      key: both('استيراد ملف', 'Import a file')
    },
    {
      name: both('اربط أداة تستخدمها', 'Connect a tool you use'),
      line: both('تقويم Google أو Outlook، أو بريد العمل', 'Google or Outlook calendar, or your work email'),
      key: both('ربط', 'Connect')
    }
  ];
  function task(t, i) {
    var cls = t.done
      ? 'li.pt-obcheck-task.pt-obcheck-done'
      : t.open
        ? 'li.pt-obcheck-task.pt-obcheck-open'
        : 'li.pt-obcheck-task';
    var body = [
      h('span.pt-obcheck-mark', { 'aria-hidden': 'true' }, t.done ? '✓' : String(i + 1)),
      h(
        'div.pt-obcheck-text',
        h('h3.pt-obcheck-name', t.name, t.done ? h('span.pt-obcheck-sr', both(' (تمّت)', ' (done)')) : null),
        h('p.pt-obcheck-line', t.line)
      )
    ];
    if (t.done) body.push(h('span.pt-obcheck-state', both('تمّت', 'Done')));
    else if (t.key) body.push(h('button.pt-obcheck-btn', { type: 'button' }, t.key));
    if (t.open)
      body.push(
        h(
          'form.pt-obcheck-invite',
          h(
            'label.pt-obcheck-lab',
            { for: 'pt-obcheck-emails' },
            both('بريد الزملاء، بينها فاصلة', 'Teammates’ emails, split by commas')
          ),
          h(
            'div.pt-obcheck-row',
            h('input', {
              id: 'pt-obcheck-emails',
              type: 'email',
              multiple: '',
              dir: 'ltr',
              placeholder: 'fahad@ruknalbunn.sa, noura@ruknalbunn.sa'
            }),
            h('button.pt-obcheck-send', { type: 'submit' }, both('أرسل الدعوات', 'Send invites'))
          ),
          h('button.pt-obcheck-link', { type: 'button' }, both('أو انسخ رابط دعوة', 'Or copy an invite link'))
        )
      );
    return h(cls, t.open ? { 'aria-current': 'step' } : {}, body);
  }

  // The slides: three, the first shown; the last ends with «Get started» and «I have an account».
  var SLIDES = [
    {
      art: 'ring',
      title: both('تابع حركتك كل يوم', 'Follow your day’s moves'),
      line: both(
        'خطواتك وسعراتك ودقائق تمرينك في حلقة واحدة تكتمل مع يومك.',
        'Your steps, calories and exercise minutes in one ring that fills up with your day.'
      )
    },
    {
      art: 'bars',
      title: both('خطة على قدّك', 'A plan that fits you'),
      line: both(
        'تمارين قصيرة تبدأ من مستواك وتزيد معك أسبوعًا بعد أسبوع.',
        'Short workouts that start at your level and grow with you week by week.'
      )
    },
    {
      art: 'cup',
      title: both('تحدَّ أصحابك', 'Take on your friends'),
      line: both(
        'تحدٍّ أسبوعي مع العائلة أو الزملاء، وكأس لمن يكمل حلقته أكثر.',
        'A weekly challenge with family or colleagues, and a cup for whoever closes the ring most.'
      )
    }
  ];
  function slide(s, i) {
    var attrs = {
      id: 'pt-obslides-' + (i + 1),
      'aria-roledescription': both('شريحة', 'slide'),
      'aria-label': both(i + 1 + ' من 3', i + 1 + ' of 3')
    };
    if (i) attrs.hidden = '';
    return h(
      'section.pt-obslides-slide',
      attrs,
      h(
        'div.pt-obslides-art.pt-obslides-art-' + s.art,
        { 'aria-hidden': 'true' },
        h('span.pt-obslides-shape'),
        h('span.pt-obslides-shape'),
        h('span.pt-obslides-shape')
      ),
      h('h1.pt-obslides-title', s.title),
      h('p.pt-obslides-line', s.line)
    );
  }
  function dots(at) {
    return h(
      'div.pt-obslides-dots',
      { role: 'group', 'aria-label': both('الشرائح', 'Slides') },
      SLIDES.map(function (s, i) {
        var attrs = { type: 'button', 'aria-controls': 'pt-obslides-' + (i + 1) };
        if (i === at) attrs['aria-current'] = 'true';
        return h(
          'button.pt-obslides-dot',
          attrs,
          h(
            'span.pt-obslides-sr',
            i === at
              ? both('الشريحة ' + (i + 1) + ' من 3، المعروضة', 'Slide ' + (i + 1) + ' of 3, shown')
              : both('الشريحة ' + (i + 1) + ' من 3', 'Slide ' + (i + 1) + ' of 3')
          )
        );
      })
    );
  }

  return {
    id: 'onboarding',
    forms: [
      {
        id: 'steps',
        name: both('سؤال في كل شاشة', 'One question a screen'),
        fit: both(
          'لتطبيق جوال يعرف صاحبه أولًا: أهدافه وبياناته وأذوناته',
          'For a phone app that first learns about its user: goals, details and permissions'
        ),
        layout: both(
          [
            'كل خطوة شاشة بسؤال واحد، بالترتيب: ترحيب بسطرين (ما يتابعه التطبيق وأين تُحفظ البيانات)، ثم الأهداف، ثم بيانات الجسم الاختيارية بوحدتها، ثم الأهداف اليومية المقترحة القابلة للتعديل، ثم الأذونات واحدًا واحدًا، ثم ملخّص قبل «ابدأ».',
            'في أعلى الشاشة صف واحد: زر رجوع في البداية، ثم شريط تقدّم رفيع ممتلئ بلون الأساسي بقدر الخطوة وبجانبه «2 من 5» بالأرقام، ورابط «تخطَّ» في النهاية.',
            'ثم سطر صغير باسم الخطوة، فالسؤال بخط كبير، فسطر يقول إن الاختيار يتعدد ويتغير لاحقًا؛ ثم الخيارات بطاقات كبيرة في عمودين، في كل بطاقة رمز ملوّن واسم وسطر، والمختارة بإطار بلون الأساسي وخلفية خفيفة منه وعلامة ✓ في دائرة بزاويتها (aria-pressed)، لا باللون وحده.',
            'تحت الخيارات سطر خافت بأن الحقول الاختيارية تُترك فارغة إن شئت؛ وحين يحتاج هدف إذنًا يظهر بطاقة صغيرة وحدها: رمز، وما نطلبه، وسطر يقول لماذا، وزر «السماح أثناء التمرين» ورابط «ليس الآن».',
            'أسفل الشاشة شريط ثابت بعرضها: زر «متابعة» الأساسي بعرض الشاشة كله، وفوقه سطر صغير بعدد ما اختير؛ والمحتوى يمرّ تحته.',
            'من 768px: بطاقة في وسط الصفحة بعرض نحو 520px بظل خفيف، والزر في آخرها لا مثبّتًا بأسفل الصفحة.'
          ],
          [
            'Each step is a screen with one question, in order: a two-line welcome (what the app follows and where the data is kept), then the goals, then the optional body details with their unit, then the suggested daily goals the user can change, then the permissions one at a time, then a summary before «Start».',
            'At the top one row: a back key at the start, then a thin progress bar filled in the primary colour as far as the step with «2 of 5» in numerals beside it, and a «Skip» link at the end.',
            'Then a small line naming the step, the question in large type, and a line saying more than one may be picked and changed later; then the choices as big cards in two columns, each with a coloured symbol, a name and a line; a chosen card has a primary border, a light primary tint and a ✓ in a circle at its corner (aria-pressed), never the colour alone.',
            'Under the choices a muted line saying the optional fields may stay empty; when a goal needs a permission it shows as a small card of its own: a symbol, what is asked, a line saying why, an «Allow during workouts» key and a «Not now» link.',
            "The screen's foot is a fixed bar across it: the primary «Continue» key across the whole width, with a small line above it counting what is picked; the content scrolls under it.",
            'From 768px: a card in the middle of the page about 520px wide with a light shadow, and the key at its end rather than fixed to the foot of the page.'
          ]
        ),
        icons: ['pt-obsteps-picon'],
        tree: h(
          'main.pt-obsteps',
          h(
            'div.pt-obsteps-card',
            h(
              'header.pt-obsteps-head',
              h('button.pt-obsteps-back', { type: 'button', 'aria-label': both('رجوع', 'Back') }, '‹'),
              h(
                'div.pt-obsteps-bar',
                {
                  role: 'progressbar',
                  'aria-valuemin': '1',
                  'aria-valuemax': '5',
                  'aria-valuenow': '2',
                  'aria-label': both('الخطوة 2 من 5', 'Step 2 of 5')
                },
                h('span')
              ),
              h('span.pt-obsteps-count', { 'aria-hidden': 'true' }, both('2 من 5', '2 of 5')),
              h('a.pt-obsteps-skip', { href: '#' }, both('تخطَّ', 'Skip'))
            ),
            h(
              'form.pt-obsteps-body',
              { id: 'pt-obsteps-form' },
              h('p.pt-obsteps-kicker', both('أهدافك', 'Your goals')),
              h(
                'h1.pt-obsteps-q',
                { id: 'pt-obsteps-q' },
                both('ما الذي تريد أن تتابعه؟', 'What would you like to follow?')
              ),
              h(
                'p.pt-obsteps-lead',
                both(
                  'اختر هدفًا أو أكثر، وتغيّرها متى شئت من ملفك.',
                  'Pick one goal or more; change them any time from your profile.'
                )
              ),
              h('ul.pt-obsteps-choices', { 'aria-labelledby': 'pt-obsteps-q' }, GOALS.map(goal)),
              h(
                'p.pt-obsteps-note',
                both(
                  'الطول والوزن وسنة الميلاد في الخطوة التالية اختيارية، وتبقى على جهازك.',
                  'Height, weight and birth year on the next step are optional, and stay on your phone.'
                )
              ),
              h(
                'section.pt-obsteps-perm',
                { 'aria-labelledby': 'pt-obsteps-perm' },
                h('span.pt-obsteps-picon', { 'aria-hidden': 'true' }, '⌖'),
                h(
                  'div.pt-obsteps-ptext',
                  h(
                    'h2.pt-obsteps-ptitle',
                    { id: 'pt-obsteps-perm' },
                    both('موقعك أثناء الجري', 'Your location while running')
                  ),
                  h(
                    'p.pt-obsteps-why',
                    both(
                      'لنرسم مسار الجولة ونحسب سرعتك. لا نقرأ موقعك خارج التمرين، ولا نشاركه.',
                      'To draw the route and work out your pace. We never read it outside a workout, and never share it.'
                    )
                  ),
                  h(
                    'div.pt-obsteps-pkeys',
                    h(
                      'button.pt-obsteps-allow',
                      { type: 'button' },
                      both('السماح أثناء التمرين', 'Allow during workouts')
                    ),
                    h('button.pt-obsteps-later', { type: 'button' }, both('ليس الآن', 'Not now'))
                  )
                )
              )
            ),
            h(
              'footer.pt-obsteps-foot',
              h('p.pt-obsteps-picked', { 'aria-live': 'polite' }, both('اخترت هدفين', '2 goals picked')),
              h('button.pt-obsteps-next', { type: 'submit', form: 'pt-obsteps-form' }, both('متابعة', 'Continue'))
            )
          )
        ),
        css:
          '.pt-obsteps' +
          BASE +
          '.pt-obsteps { display: grid; }\n' +
          '.pt-obsteps-card { display: grid; grid-template-rows: auto 1fr auto; min-inline-size: 0; }\n' +
          '.pt-obsteps-head { display: flex; align-items: center; gap: var(--space-3); padding: var(--space-3) var(--space-4); }\n' +
          '.pt-obsteps-back { flex: none; display: grid; place-items: center; inline-size: 40px; block-size: 40px; border: 1px solid var(--color-border); border-radius: var(--radius-full); background: var(--color-surface); color: inherit; font: inherit; font-size: var(--font-size-lg); }\n' +
          '.pt-obsteps-bar { flex: 1; block-size: 6px; border-radius: var(--radius-full); background: var(--color-border); overflow: clip; }\n' +
          '.pt-obsteps-bar span { display: block; inline-size: 40%; block-size: 100%; border-radius: var(--radius-full); background: var(--color-primary); }\n' +
          '.pt-obsteps-count { flex: none; font-size: var(--font-size-sm); font-family: var(--font-numerals); color: var(--color-muted-text); }\n' +
          '.pt-obsteps-skip { flex: none; display: inline-flex; align-items: center; min-block-size: 40px; color: var(--color-accent-text); font-size: var(--font-size-sm); font-weight: 600; text-decoration: none; }\n' +
          '.pt-obsteps-body { display: grid; align-content: start; gap: var(--space-3); margin: 0; padding: var(--space-2) var(--space-4) var(--space-5); }\n' +
          '.pt-obsteps-kicker { margin: 0; font-size: var(--font-size-sm); font-weight: 700; color: var(--color-accent-text); }\n' +
          '.pt-obsteps-q { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-2xl); line-height: 1.3; }\n' +
          '.pt-obsteps-lead { margin: 0; color: var(--color-muted-text); }\n' +
          '.pt-obsteps-choices { list-style: none; margin: 0; margin-block-start: var(--space-2); padding: 0; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-3); }\n' +
          '.pt-obsteps-choice { position: relative; box-sizing: border-box; inline-size: 100%; block-size: 100%; display: grid; justify-items: start; align-content: start; gap: var(--space-1); padding: var(--space-4) var(--space-3); border: 1px solid var(--color-border); border-radius: var(--radius-lg); background: var(--color-surface); color: inherit; font: inherit; text-align: start; }\n' +
          '.pt-obsteps-choice[aria-pressed="true"] { border-color: var(--color-primary); box-shadow: inset 0 0 0 1px var(--color-primary); background: color-mix(in srgb, var(--color-primary) 8%, var(--color-surface)); }\n' +
          '.pt-obsteps-icon { display: grid; place-items: center; inline-size: 40px; block-size: 40px; margin-block-end: var(--space-1); border-radius: var(--radius-md); font-size: var(--font-size-lg); font-weight: 700; }\n' +
          '.pt-obsteps-icon-primary { background: color-mix(in srgb, var(--color-primary) 16%, var(--color-surface)); color: var(--color-accent-text); }\n' +
          '.pt-obsteps-icon-secondary { background: color-mix(in srgb, var(--color-secondary) 22%, var(--color-surface)); color: var(--color-on-surface); }\n' +
          '.pt-obsteps-name { font-weight: 700; }\n' +
          '.pt-obsteps-line { font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-obsteps-tick { position: absolute; inset-block-start: var(--space-3); inset-inline-end: var(--space-3); display: grid; place-items: center; inline-size: 24px; block-size: 24px; border: 2px solid var(--color-control-border); border-radius: var(--radius-full); font-size: var(--font-size-sm); font-weight: 700; }\n' +
          '.pt-obsteps-choice[aria-pressed="true"] .pt-obsteps-tick { border-color: var(--color-primary); background: var(--color-primary); color: var(--color-on-primary); }\n' +
          '.pt-obsteps-note { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-obsteps-perm { display: flex; align-items: start; gap: var(--space-3); padding: var(--space-4); border: 1px solid color-mix(in srgb, var(--color-info) 35%, var(--color-border)); border-radius: var(--radius-lg); background: color-mix(in srgb, var(--color-info) 7%, var(--color-surface)); }\n' +
          '.pt-obsteps-picon { flex: none; display: grid; place-items: center; inline-size: 36px; block-size: 36px; border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-info) 18%, var(--color-surface)); color: var(--color-on-surface); font-size: var(--font-size-lg); }\n' +
          '.pt-obsteps-ptext { display: grid; gap: var(--space-1); min-inline-size: 0; }\n' +
          '.pt-obsteps-ptitle { margin: 0; font-size: var(--font-size-base); }\n' +
          '.pt-obsteps-why { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-obsteps-pkeys { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2) var(--space-4); margin-block-start: var(--space-2); }\n' +
          '.pt-obsteps-allow { min-block-size: 40px; padding-inline: var(--space-4); border: 1px solid var(--color-primary); border-radius: var(--button-radius); background: var(--color-surface); color: var(--color-accent-text); font: inherit; font-size: var(--font-size-sm); font-weight: 700; }\n' +
          '.pt-obsteps-later { min-block-size: 40px; padding: 0; border: 0; background: none; color: var(--color-muted-text); font: inherit; font-size: var(--font-size-sm); font-weight: 600; }\n' +
          '.pt-obsteps-foot { position: sticky; inset-block-end: 0; display: grid; gap: var(--space-2); padding: var(--space-3) var(--space-4) var(--space-4); background: var(--color-background); border-block-start: 1px solid var(--color-border); }\n' +
          '.pt-obsteps-picked { margin: 0; text-align: center; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-obsteps-next { min-block-size: 52px; border: 0; border-radius: var(--button-radius); background: var(--color-primary); color: var(--color-on-primary); font: inherit; font-size: var(--font-size-lg); font-weight: 700; }\n' +
          '@media (min-width: 768px) {\n  .pt-obsteps { place-items: center; padding: var(--space-7) var(--space-6); background: color-mix(in srgb, var(--color-primary) 5%, var(--color-background)); }\n  .pt-obsteps-card { inline-size: min(520px, 100%); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); box-shadow: var(--shadow-md); overflow: clip; }\n  .pt-obsteps-head { padding: var(--space-4) var(--space-5); }\n  .pt-obsteps-body { padding-inline: var(--space-5); }\n  .pt-obsteps-foot { position: static; padding: var(--space-4) var(--space-5) var(--space-5); background: var(--color-surface); }\n}'
      },
      {
        id: 'checklist',
        name: both('قائمة البداية', 'Start checklist'),
        fit: both(
          'لتطبيق ويب أو مساحة عمل يصل فيها الفريق الجديد إلى أول نتيجة',
          'For a web app or workspace where a new team gets to its first result'
        ),
        layout: both(
          [
            'في الأعلى ترحيب باسم المستخدم بخط كبير («أهلًا ريم»)، وتحته سطر بأيام التجربة الباقية في شارة («باقي 12 يومًا من التجربة») ورابط «اختر باقة».',
            'ثم بطاقة «ابدأ من هنا»: عنوانها و«2 من 5» بالأرقام في النهاية، وتحتهما شريط تقدّم رفيع بلون الأساسي.',
            'داخل البطاقة 5 مهام صفوفًا مرقّمة: المنجزة بعلامة ✓ في دائرة ممتلئة واسمها مشطوب وكلمة «تمّت»، والباقية برقمها في دائرة فارغة وزرها في النهاية («استيراد ملف» يفتح معاينة الملف وربط الأعمدة، «ربط»).',
            'المهمة الحالية مفتوحة بخلفية خفيفة من لون الأساسي، فيها حقل دعوة سريع: بريد الزملاء دفعة واحدة وزر «أرسل الدعوات»، وتحته «أو انسخ رابط دعوة».',
            'آخر البطاقة زر «إخفاء القائمة» وسطر خافت بأنها تعود من قائمة المساعدة.',
            'بعدها بطاقة «ابدأ ببيانات تجريبية» مع سطر بأنها تُحذف بضغطة، ثم بطاقة مساعدة: مساحة فيديو بزر تشغيل («جولة في 3 دقائق») ورابطا «مركز المساعدة» و«تحدّث معنا».',
            'من 768px: عمودان، القائمة في العمود الرئيسي العريض، وبطاقتا البيانات التجريبية والمساعدة في عمود جانبي بعرض نحو 320px في النهاية؛ والصفحة بعرض أقصاه 1080px.'
          ],
          [
            'At the top a welcome by the user’s name in large type («Welcome, Reem»), with a line under it giving the trial days left in a chip («12 days left in your trial») and a «Choose a plan» link.',
            'Then a «Start here» card: its title with «2 of 5» in numerals at the end, and a thin primary progress bar under them.',
            'Inside the card 5 numbered task rows: a done one has a ✓ in a filled circle, its name struck through and the word «Done»; the others have their number in an empty circle and their key at the end («Import a file» opens the file preview and column matching, «Connect»).',
            'The current task is open on a light primary tint with a quick invite field: teammates’ emails in one go and a «Send invites» key, with «Or copy an invite link» under it.',
            'At the foot of the card a «Hide the checklist» key and a muted line saying it comes back from the help menu.',
            'After it a «Start with sample data» card with a line saying it is removed in one click, then a help card: a video area with a play key («A 3-minute tour») and «Help centre» and «Talk to us» links.',
            'From 768px: two columns, the checklist in the wide main column, and the sample-data and help cards in a side column about 320px wide at the end; the page is at most 1080px wide.'
          ]
        ),
        tree: h(
          'main.pt-obcheck',
          h(
            'header.pt-obcheck-hello',
            h('h1.pt-obcheck-title', both('أهلًا ريم، لنجهّز مساحتك', 'Welcome, Reem. Let’s set up your space')),
            h(
              'p.pt-obcheck-trial',
              h('span.pt-obcheck-days', both('باقي 12 يومًا من التجربة', '12 days left in your trial')),
              h('a.pt-obcheck-plan', { href: '#' }, both('اختر باقة', 'Choose a plan'))
            )
          ),
          h(
            'div.pt-obcheck-grid',
            h(
              'section.pt-obcheck-list',
              { 'aria-labelledby': 'pt-obcheck-start' },
              h(
                'div.pt-obcheck-top',
                h('h2.pt-obcheck-h2', { id: 'pt-obcheck-start' }, both('ابدأ من هنا', 'Start here')),
                h('span.pt-obcheck-count', both('2 من 5', '2 of 5'))
              ),
              h(
                'div.pt-obcheck-bar',
                {
                  role: 'progressbar',
                  'aria-valuemin': '0',
                  'aria-valuemax': '5',
                  'aria-valuenow': '2',
                  'aria-label': both('أنجزت مهمتين من 5', '2 of 5 tasks done')
                },
                h('span')
              ),
              h('ol.pt-obcheck-tasks', TASKS.map(task)),
              h(
                'div.pt-obcheck-hide',
                h('button.pt-obcheck-btn', { type: 'button' }, both('إخفاء القائمة', 'Hide the checklist')),
                h('span.pt-obcheck-back', both('تعود من قائمة المساعدة (؟)', 'It comes back from the help menu (?)'))
              )
            ),
            h(
              'aside.pt-obcheck-side',
              h(
                'section.pt-obcheck-card',
                h('h2.pt-obcheck-h3', both('جرّب قبل أن تضيف بياناتك', 'Try it before adding your data')),
                h(
                  'p.pt-obcheck-sub',
                  both(
                    '20 عميلًا و8 صفقات تجريبية تريك كيف تبدو المساحة. تحذفها كلها بضغطة.',
                    '20 sample customers and 8 deals show how the space looks. Remove them all in one click.'
                  )
                ),
                h(
                  'button.pt-obcheck-sample',
                  { type: 'button' },
                  both('ابدأ ببيانات تجريبية', 'Start with sample data')
                )
              ),
              h(
                'section.pt-obcheck-card',
                h(
                  'div.pt-obcheck-video',
                  h(
                    'button.pt-obcheck-play',
                    { type: 'button', 'aria-label': both('شغّل جولة في 3 دقائق', 'Play a 3-minute tour') },
                    '▶'
                  ),
                  h('span.pt-obcheck-time', '3:05')
                ),
                h('h2.pt-obcheck-h3', both('جولة في 3 دقائق', 'A 3-minute tour')),
                h(
                  'p.pt-obcheck-helps',
                  h('a', { href: '#' }, both('مركز المساعدة', 'Help centre')),
                  h('a', { href: '#' }, both('تحدّث معنا', 'Talk to us'))
                )
              )
            )
          )
        ),
        css:
          '.pt-obcheck' +
          BASE +
          '.pt-obcheck { display: grid; align-content: start; gap: var(--space-5); padding: var(--space-4); }\n' +
          srCss('pt-obcheck') +
          '.pt-obcheck-hello { display: grid; gap: var(--space-2); }\n' +
          '.pt-obcheck-title { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-2xl); line-height: 1.3; }\n' +
          '.pt-obcheck-trial { margin: 0; display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2) var(--space-3); }\n' +
          '.pt-obcheck-days { padding: var(--space-1) var(--space-3); border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-warning) 16%, var(--color-surface)); font-size: var(--font-size-sm); font-weight: 600; font-family: var(--font-numerals); }\n' +
          '.pt-obcheck-plan { color: var(--color-accent-text); font-size: var(--font-size-sm); font-weight: 600; }\n' +
          '.pt-obcheck-grid { display: grid; align-items: start; gap: var(--space-4); min-inline-size: 0; }\n' +
          '.pt-obcheck-list { display: grid; gap: var(--space-3); padding: var(--space-4); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); box-shadow: var(--shadow-sm); min-inline-size: 0; }\n' +
          '.pt-obcheck-top { display: flex; align-items: baseline; justify-content: space-between; gap: var(--space-3); }\n' +
          '.pt-obcheck-h2 { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-lg); }\n' +
          '.pt-obcheck-count { font-size: var(--font-size-sm); font-weight: 700; font-family: var(--font-numerals); color: var(--color-muted-text); }\n' +
          '.pt-obcheck-bar { block-size: 6px; border-radius: var(--radius-full); background: var(--color-border); overflow: clip; }\n' +
          '.pt-obcheck-bar span { display: block; inline-size: 40%; block-size: 100%; border-radius: var(--radius-full); background: var(--color-primary); }\n' +
          '.pt-obcheck-tasks { list-style: none; margin: 0; padding: 0; display: grid; }\n' +
          '.pt-obcheck-task { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; gap: var(--space-2) var(--space-3); padding-block: var(--space-3); }\n' +
          '.pt-obcheck-task + .pt-obcheck-task { border-block-start: 1px solid var(--color-border); }\n' +
          '.pt-obcheck-task > .pt-obcheck-btn, .pt-obcheck-task > .pt-obcheck-state { grid-column: 3; justify-self: end; }\n' +
          '.pt-obcheck-mark { display: grid; place-items: center; inline-size: 28px; block-size: 28px; border: 2px solid var(--color-control-border); border-radius: var(--radius-full); font-size: var(--font-size-sm); font-weight: 700; font-family: var(--font-numerals); color: var(--color-muted-text); }\n' +
          '.pt-obcheck-done .pt-obcheck-mark { border-color: var(--color-success); background: var(--color-success); color: var(--color-surface); }\n' +
          '.pt-obcheck-open .pt-obcheck-mark { border-color: var(--color-primary); color: var(--color-accent-text); }\n' +
          '.pt-obcheck-text { min-inline-size: 0; }\n' +
          '.pt-obcheck-name { margin: 0; font-size: var(--font-size-base); }\n' +
          '.pt-obcheck-done .pt-obcheck-name { text-decoration: line-through; font-weight: 400; color: var(--color-muted-text); }\n' +
          '.pt-obcheck-line { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-obcheck-state { font-size: var(--font-size-sm); font-weight: 600; color: var(--color-muted-text); }\n' +
          '.pt-obcheck-open { margin-inline: calc(var(--space-2) * -1); padding-inline: var(--space-2); border-radius: var(--radius-md); background: color-mix(in srgb, var(--color-primary) 7%, var(--color-surface)); }\n' +
          '.pt-obcheck-task.pt-obcheck-open + .pt-obcheck-task, .pt-obcheck-task + .pt-obcheck-task.pt-obcheck-open { border-block-start-color: transparent; }\n' +
          '.pt-obcheck-btn { display: inline-flex; align-items: center; justify-content: center; min-block-size: 36px; padding-inline: var(--space-3); border: 1px solid var(--color-control-border); border-radius: var(--button-radius); background: var(--color-surface); color: var(--color-on-surface); font: inherit; font-size: var(--font-size-sm); font-weight: 600; white-space: nowrap; }\n' +
          '.pt-obcheck-invite { grid-column: 2 / 4; display: grid; gap: var(--space-2); margin: 0; min-inline-size: 0; }\n' +
          '.pt-obcheck-lab { font-size: var(--font-size-sm); font-weight: 600; }\n' +
          '.pt-obcheck-row { display: flex; flex-wrap: wrap; gap: var(--space-2); }\n' +
          '.pt-obcheck-row input { flex: 1 1 200px; box-sizing: border-box; min-inline-size: 0; min-block-size: 40px; padding-inline: var(--space-3); border: 1px solid var(--color-control-border); border-radius: var(--input-radius); background: var(--color-surface); color: inherit; font: inherit; font-size: var(--font-size-sm); }\n' +
          '.pt-obcheck-send { flex: none; min-block-size: 40px; padding-inline: var(--space-4); border: 0; border-radius: var(--button-radius); background: var(--color-primary); color: var(--color-on-primary); font: inherit; font-size: var(--font-size-sm); font-weight: 700; }\n' +
          '.pt-obcheck-link { justify-self: start; min-block-size: 32px; padding: 0; border: 0; background: none; color: var(--color-accent-text); font: inherit; font-size: var(--font-size-sm); font-weight: 600; }\n' +
          '.pt-obcheck-hide { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2) var(--space-3); padding-block-start: var(--space-3); border-block-start: 1px solid var(--color-border); }\n' +
          '.pt-obcheck-back { font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-obcheck-side { display: grid; gap: var(--space-4); min-inline-size: 0; }\n' +
          '.pt-obcheck-card { display: grid; gap: var(--space-2); padding: var(--space-4); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }\n' +
          '.pt-obcheck-h3 { margin: 0; font-size: var(--font-size-base); }\n' +
          '.pt-obcheck-sub { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-obcheck-sample { justify-self: start; min-block-size: 40px; padding-inline: var(--space-4); border: 1px solid var(--color-primary); border-radius: var(--button-radius); background: color-mix(in srgb, var(--color-primary) 8%, var(--color-surface)); color: var(--color-accent-text); font: inherit; font-size: var(--font-size-sm); font-weight: 700; }\n' +
          '.pt-obcheck-video { position: relative; display: grid; place-items: center; aspect-ratio: 16 / 9; margin-block-end: var(--space-1); border-radius: var(--radius-md); background: linear-gradient(135deg, var(--color-primary-200), var(--color-secondary-200)); }\n' +
          '.pt-obcheck-play { display: grid; place-items: center; inline-size: 52px; block-size: 52px; border: 0; border-radius: var(--radius-full); background: var(--color-surface); color: var(--color-accent-text); box-shadow: var(--shadow-md); font: inherit; font-size: var(--font-size-lg); }\n' +
          '.pt-obcheck-time { position: absolute; inset-block-end: var(--space-2); inset-inline-end: var(--space-2); padding-inline: var(--space-2); border-radius: var(--radius-sm); background: var(--color-surface); font-size: var(--font-size-sm); font-family: var(--font-numerals); }\n' +
          '.pt-obcheck-helps { margin: 0; display: flex; flex-wrap: wrap; gap: var(--space-4); font-size: var(--font-size-sm); font-weight: 600; }\n' +
          '.pt-obcheck-helps a { color: var(--color-accent-text); }\n' +
          '@media (min-width: 768px) {\n  .pt-obcheck { grid-template-columns: minmax(0, 1080px); justify-content: center; padding: var(--space-6); gap: var(--space-6); }\n  .pt-obcheck-grid { grid-template-columns: minmax(0, 1fr) minmax(260px, 320px); gap: var(--space-5); }\n  .pt-obcheck-list { padding: var(--space-5); }\n  .pt-obcheck-task { column-gap: var(--space-4); }\n}'
      },
      {
        id: 'slides',
        name: both('شرائح تعريف', 'Intro slides'),
        fit: both(
          'لتطبيق جوال يعرّف بنفسه في ثلاث شرائح قبل الأسئلة أو الدخول',
          'For a phone app that introduces itself in three slides before the questions or signing in'
        ),
        layout: both(
          [
            'ثلاث شرائح تُقلب جانبيًا، تظهر الأولى؛ في أعلى الشاشة اسم التطبيق في البداية ورابط «تخطَّ» في النهاية (يختفي في الشريحة الأخيرة).',
            'كل شريحة: مساحة صورة كبيرة بزوايا الهوية تملأ نحو نصف الشاشة، ثم عنوان قصير بخط كبير في الوسط، ثم سطر أو سطران خافتان.',
            'تحت النص نقاط بعدد الشرائح، الحالية أعرض وبلون الأساسي، ولكل نقطة كلمة مخفية لقارئ الشاشة («الشريحة 1 من 3، المعروضة»).',
            'أسفل الشاشة زر «التالي» الأساسي بعرضها؛ وفي الشريحة الأخيرة يصير «ابدأ الآن» وتحته رابط «لدي حساب، سجّل دخولي».',
            'بعد الشرائح تأتي خطوات التعريف نفسها (الأهداف والبيانات والأذونات والملخّص) شاشة لكل سؤال.',
            'من 768px: بطاقة في وسط الصفحة بعرض نحو 480px، الصورة بأعلاها والزر في آخرها.'
          ],
          [
            'Three slides that turn sideways, the first shown; at the top of the screen the app’s name at the start and a «Skip» link at the end (gone on the last slide).',
            'Each slide: a large picture area in the identity’s corners filling about half the screen, then a short centred title in large type, then one or two muted lines.',
            'Under the text one dot per slide, the current one wider and in the primary colour, each with a hidden word for screen readers («Slide 1 of 3, shown»).',
            "The screen's foot is the primary «Next» key across it; on the last slide it becomes «Get started», with an «I have an account, sign me in» link under it.",
            'After the slides come the first-run steps themselves (goals, details, permissions and the summary), one screen per question.',
            'From 768px: a card in the middle of the page about 480px wide, the picture at its top and the key at its end.'
          ]
        ),
        tree: h(
          'main.pt-obslides',
          h(
            'div.pt-obslides-card',
            {
              'aria-roledescription': both('عرض شرائح', 'carousel'),
              'aria-label': both('تعرّف على خطوة', 'Meet Khatwa')
            },
            h(
              'header.pt-obslides-head',
              h('span.pt-obslides-brand', both('خطوة', 'Khatwa')),
              h('a.pt-obslides-skip', { href: '#' }, both('تخطَّ', 'Skip'))
            ),
            h('div.pt-obslides-track', SLIDES.map(slide)),
            dots(0),
            h(
              'footer.pt-obslides-foot',
              h('button.pt-obslides-go', { type: 'button' }, both('التالي', 'Next')),
              h(
                'div.pt-obslides-last',
                { hidden: '' },
                h('button.pt-obslides-go', { type: 'button' }, both('ابدأ الآن', 'Get started')),
                h('a.pt-obslides-have', { href: '#' }, both('لدي حساب، سجّل دخولي', 'I have an account, sign me in'))
              )
            )
          )
        ),
        css:
          '.pt-obslides' +
          BASE +
          '.pt-obslides { display: grid; }\n' +
          srCss('pt-obslides') +
          '.pt-obslides-card { display: grid; grid-template-rows: auto 1fr auto auto; padding: var(--space-3) var(--space-4) var(--space-5); min-inline-size: 0; }\n' +
          '.pt-obslides-head { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); }\n' +
          '.pt-obslides-brand { font-family: var(--font-heading); font-size: var(--font-size-lg); font-weight: 700; color: var(--color-accent-text); }\n' +
          '.pt-obslides-skip { display: inline-flex; align-items: center; min-block-size: 44px; padding-inline: var(--space-2); color: var(--color-muted-text); font-weight: 600; text-decoration: none; }\n' +
          '.pt-obslides-track { display: grid; min-inline-size: 0; }\n' +
          '.pt-obslides-slide { display: grid; grid-template-rows: minmax(220px, 1fr) auto auto; gap: var(--space-3); padding-block-start: var(--space-3); text-align: center; }\n' +
          '.pt-obslides-slide[hidden] { display: none; }\n' +
          '.pt-obslides-art { position: relative; display: grid; place-items: center; border-radius: var(--radius-lg); background: color-mix(in srgb, var(--color-primary) 10%, var(--color-surface)); overflow: clip; }\n' +
          '.pt-obslides-shape { grid-area: 1 / 1; border-radius: var(--radius-full); }\n' +
          '.pt-obslides-art-ring .pt-obslides-shape:nth-child(1) { inline-size: 150px; block-size: 150px; border: 16px solid var(--color-primary); border-block-start-color: color-mix(in srgb, var(--color-primary) 25%, var(--color-surface)); box-sizing: border-box; }\n' +
          '.pt-obslides-art-ring .pt-obslides-shape:nth-child(2) { inline-size: 98px; block-size: 98px; border: 14px solid var(--color-secondary); border-inline-start-color: color-mix(in srgb, var(--color-secondary) 25%, var(--color-surface)); box-sizing: border-box; }\n' +
          '.pt-obslides-art-ring .pt-obslides-shape:nth-child(3) { inline-size: 14px; block-size: 14px; background: var(--color-accent-text); }\n' +
          '.pt-obslides-art-bars, .pt-obslides-art-cup { grid-auto-flow: column; align-items: end; justify-content: center; gap: var(--space-3); padding-block-end: var(--space-6); }\n' +
          '.pt-obslides-art-bars .pt-obslides-shape, .pt-obslides-art-cup .pt-obslides-shape { grid-area: auto; inline-size: 36px; border-radius: var(--radius-md); background: var(--color-primary); }\n' +
          '.pt-obslides-art-bars .pt-obslides-shape:nth-child(1) { block-size: 60px; background: var(--color-secondary); }\n' +
          '.pt-obslides-art-bars .pt-obslides-shape:nth-child(2) { block-size: 100px; }\n' +
          '.pt-obslides-art-bars .pt-obslides-shape:nth-child(3) { block-size: 140px; }\n' +
          '.pt-obslides-art-cup .pt-obslides-shape:nth-child(1) { block-size: 80px; background: var(--color-secondary); }\n' +
          '.pt-obslides-art-cup .pt-obslides-shape:nth-child(2) { block-size: 130px; }\n' +
          '.pt-obslides-art-cup .pt-obslides-shape:nth-child(3) { block-size: 56px; background: var(--color-neutral-300); }\n' +
          '.pt-obslides-foot { display: grid; gap: var(--space-2); padding-block-start: var(--space-4); }\n' +
          '.pt-obslides-last { display: grid; gap: var(--space-2); }\n' +
          '.pt-obslides-last[hidden] { display: none; }\n' +
          '.pt-obslides-title { margin: 0; margin-block-start: var(--space-2); font-family: var(--font-heading); font-size: var(--font-size-2xl); line-height: 1.3; }\n' +
          '.pt-obslides-line { margin: 0; margin-inline: auto; max-inline-size: 34ch; color: var(--color-muted-text); }\n' +
          '.pt-obslides-go { min-block-size: 52px; border: 0; border-radius: var(--button-radius); background: var(--color-primary); color: var(--color-on-primary); font: inherit; font-size: var(--font-size-lg); font-weight: 700; }\n' +
          '.pt-obslides-have { justify-self: center; display: inline-flex; align-items: center; min-block-size: 44px; color: var(--color-accent-text); font-weight: 600; }\n' +
          '.pt-obslides-dots { display: flex; justify-content: center; gap: var(--space-2); padding-block-start: var(--space-5); }\n' +
          '.pt-obslides-dot { inline-size: 10px; block-size: 10px; padding: 0; border: 0; border-radius: var(--radius-full); background: var(--color-control-border); }\n' +
          '.pt-obslides-dot[aria-current="true"] { inline-size: 28px; background: var(--color-primary); }\n' +
          '@media (min-width: 768px) {\n  .pt-obslides { place-items: center; padding: var(--space-7) var(--space-6); background: color-mix(in srgb, var(--color-primary) 5%, var(--color-background)); }\n  .pt-obslides-card { inline-size: min(480px, 100%); padding: var(--space-4) var(--space-5) var(--space-6); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); box-shadow: var(--shadow-md); }\n  .pt-obslides-slide { grid-template-rows: 260px auto auto; }\n}'
      }
    ]
  };
});
