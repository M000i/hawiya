/*
 * Pattern «AI chat» (catalog plan, phase 3, batch 3, 2026-12-08): talking to an assistant: a new chat that starts
 * with a field in the middle and a few suggestions, and the conversation where an answer is read, copied, rated,
 * regenerated or stopped. Three forms: the start in the middle, the conversation, the conversation with its history.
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
  var NOTE = both(
    'قد يخطئ المساعد. تحقّق من المعلومات المهمة.',
    'The assistant can make mistakes. Check important facts.'
  );
  var MODELS = [both('سريع', 'Fast'), both('متقدّم', 'Advanced'), both('تفكير عميق', 'Deep thinking')];
  var MONO = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';

  function srCss(c) {
    return (
      '.' +
      c +
      '-sr { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }\n'
    );
  }
  var ROOT =
    ' { box-sizing: border-box; min-block-size: 100%; display: grid; grid-template-columns: minmax(0, 1fr); background: var(--color-background); color: var(--color-on-surface); font-family: var(--font-body); line-height: var(--line-height); overflow-wrap: anywhere; }\n';

  // The model picker: a labelled drop-down, the chosen model second.
  function model(c) {
    return h(
      'label.' + c + '-model',
      h('span.' + c + '-sr', both('النموذج', 'Model')),
      h(
        'select',
        MODELS.map(function (m, i) {
          return h('option', i === 1 ? { selected: '' } : {}, m);
        })
      )
    );
  }
  function modelCss(c) {
    return (
      '.' +
      c +
      '-model select { min-block-size: 36px; max-inline-size: 100%; padding-inline: var(--space-2); border: 1px solid var(--color-border); border-radius: var(--input-radius); background: var(--color-surface); color: inherit; font: inherit; font-size: var(--font-size-sm); font-weight: 600; }\n'
    );
  }

  // The composer at the bottom of a conversation: a box with the field over a row of keys, the note under it. The
  // last key is «Send», or «Stop» while an answer is being written.
  function composer(c, opts) {
    return h(
      'form.' + c + '-compose',
      h(
        'div.' + c + '-box',
        h(
          'label.' + c + '-field',
          h('span.' + c + '-sr', both('اكتب رسالتك', 'Write your message')),
          h('textarea', { rows: '1', placeholder: both('اكتب رسالتك…', 'Write your message…') })
        ),
        h(
          'div.' + c + '-tools',
          h('button.' + c + '-attach', { type: 'button', 'aria-label': both('إرفاق ملف', 'Attach a file') }, '+'),
          opts.quota ? h('span.' + c + '-quota', opts.quota) : null,
          opts.stop
            ? h(
                'button.' + c + '-stop',
                { type: 'button' },
                h('span', { 'aria-hidden': 'true' }, '■'),
                both(' إيقاف', ' Stop')
              )
            : h('button.' + c + '-send', { type: 'submit', 'aria-label': both('إرسال', 'Send') }, '↑')
        )
      ),
      h('p.' + c + '-note', NOTE)
    );
  }
  function composeCss(c) {
    var s = '.' + c;
    return (
      s +
      '-compose { position: sticky; inset-block-end: 0; z-index: 2; display: grid; gap: var(--space-1); padding: var(--space-2) var(--space-4) var(--space-3); background: var(--color-background); box-shadow: 0 var(--space-8) 0 var(--color-background); }\n' +
      s +
      '-box { display: grid; gap: var(--space-1); padding: var(--space-2); background: var(--color-surface); border: 1px solid var(--color-control-border); border-radius: var(--radius-lg); box-shadow: var(--shadow-sm); }\n' +
      s +
      '-field textarea { box-sizing: border-box; display: block; inline-size: 100%; min-block-size: 44px; padding: var(--space-2); border: 0; background: none; color: inherit; font: inherit; resize: none; }\n' +
      s +
      '-tools { display: flex; align-items: center; gap: var(--space-2); }\n' +
      s +
      '-attach { flex: none; inline-size: 36px; block-size: 36px; border: 1px solid var(--color-border); border-radius: var(--radius-full); background: none; color: inherit; font: inherit; font-size: var(--font-size-lg); line-height: 1; }\n' +
      s +
      '-quota { flex: 1; min-inline-size: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
      s +
      '-send, ' +
      s +
      '-stop { flex: none; margin-inline-start: auto; min-inline-size: 36px; block-size: 36px; border: 0; border-radius: var(--button-radius); background: var(--color-primary); color: var(--color-on-primary); font: inherit; font-weight: 700; }\n' +
      s +
      '-stop { padding-inline: var(--space-3); background: var(--color-on-surface); color: var(--color-background); font-size: var(--font-size-sm); }\n' +
      s +
      '-note { margin: 0; text-align: center; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n'
    );
  }

  // The user's question: a bubble at the end side, with a quiet «Edit» under it.
  function question(c, text) {
    return h(
      'li.' + c + '-q',
      h('h2.' + c + '-sr', both('أنت قلت:', 'You said:')),
      h('p', text),
      h('button.' + c + '-edit', { type: 'button' }, both('✎ تعديل', '✎ Edit'))
    );
  }
  function questionCss(c) {
    var s = '.' + c;
    return (
      s +
      '-q { display: grid; justify-items: end; gap: var(--space-1); }\n' +
      s +
      '-q p { margin: 0; max-inline-size: 85%; padding: var(--space-2) var(--space-4); border-radius: var(--radius-lg); background: color-mix(in srgb, var(--color-primary) 12%, var(--color-surface)); }\n' +
      s +
      '-edit { min-block-size: 32px; padding-inline: var(--space-2); border: 0; border-radius: var(--radius-md); background: none; color: var(--color-muted-text); font: inherit; font-size: var(--font-size-sm); }\n'
    );
  }
  // Under an answer: copy, regenerate, like and dislike (each with its word), and the answer's versions.
  function actions(c, versions) {
    return h(
      'div.' + c + '-acts',
      { role: 'group', 'aria-label': both('إجراءات الإجابة', 'Answer actions') },
      h('button', { type: 'button' }, both('⧉ نسخ', '⧉ Copy')),
      h('button', { type: 'button' }, both('↻ إعادة التوليد', '↻ Regenerate')),
      h('button', { type: 'button', 'aria-pressed': 'true' }, both('أعجبني', 'Good')),
      h('button', { type: 'button', 'aria-pressed': 'false' }, both('لم يعجبني', 'Bad')),
      versions
        ? h(
            'span.' + c + '-ver',
            h('button', { type: 'button', 'aria-label': both('النسخة السابقة', 'Previous version') }, both('→', '←')),
            h('span', '2/2'),
            h(
              'button',
              { type: 'button', 'aria-label': both('النسخة التالية', 'Next version'), disabled: '' },
              both('←', '→')
            )
          )
        : null
    );
  }
  function actionsCss(c) {
    var s = '.' + c;
    return (
      s +
      '-acts { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-1); }\n' +
      s +
      '-acts button { min-block-size: 36px; padding-inline: var(--space-2); border: 0; border-radius: var(--radius-md); background: none; color: var(--color-muted-text); font: inherit; font-size: var(--font-size-sm); }\n' +
      s +
      '-acts button[aria-pressed="true"] { background: color-mix(in srgb, var(--color-primary) 12%, transparent); color: var(--color-accent-text); font-weight: 600; }\n' +
      s +
      '-acts button:disabled { opacity: 0.4; }\n' +
      s +
      '-ver { display: inline-flex; align-items: center; margin-inline-start: auto; font-family: var(--font-numerals); font-size: var(--font-size-sm); color: var(--color-muted-text); }\n'
    );
  }
  // The answer's text: headings, paragraphs, lists.
  function answerCss(c) {
    var s = '.' + c;
    return (
      s +
      '-a { display: grid; gap: var(--space-2); }\n' +
      s +
      '-text { display: grid; gap: var(--space-3); }\n' +
      s +
      '-text h3 { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-lg); }\n' +
      s +
      '-text h4 { margin: 0; font-size: var(--font-size-base); }\n' +
      s +
      '-text p { margin: 0; }\n' +
      s +
      '-text ul, ' +
      s +
      '-text ol { margin: 0; padding-inline-start: var(--space-5); display: grid; gap: var(--space-1); }\n' +
      s +
      '-text b { font-weight: 700; }\n'
    );
  }

  // The history: pinned first, then today, yesterday, the last seven days.
  var HISTORY = [
    [both('المثبّتة', 'Pinned'), [both('خطة تسويق مقهى بُن', 'Bun Café marketing plan')]],
    [
      both('اليوم', 'Today'),
      [both('خطة مذاكرة الرياضيات', 'Maths study plan'), both('ترجمة عقد الإيجار', 'Translating the lease')]
    ],
    [
      both('الأمس', 'Yesterday'),
      [
        both('أسماء لمتجر عطور', 'Names for a perfume shop'),
        both('تصحيح دالة جافاسكربت', 'Fixing a JavaScript function')
      ]
    ],
    [
      both('آخر 7 أيام', 'Last 7 days'),
      [
        both('رسالة اعتذار لعميل', 'An apology to a customer'),
        both('ملخص تقرير الربع الثالث', 'Q3 report summary'),
        both('وصفة كبسة دجاج', 'Chicken kabsa recipe')
      ]
    ]
  ];
  var CURRENT = 'خطة مذاكرة الرياضيات';

  var SQL =
    'SELECT p.name, SUM(i.qty) AS sold\n' +
    'FROM order_items i\n' +
    'JOIN products p ON p.id = i.product_id\n' +
    "WHERE i.created_at >= '2026-12-01'\n" +
    'GROUP BY p.name\n' +
    'ORDER BY sold DESC\n' +
    'LIMIT 5;';

  return {
    id: 'aiChat',
    forms: [
      {
        id: 'start',
        name: both('البداية في المنتصف', 'Start in the middle'),
        fit: both(
          'لشاشة محادثة جديدة يبدأ منها السؤال فورًا أو من اقتراح',
          'For a new chat screen where the question starts at once or from a suggestion'
        ),
        layout: both(
          [
            'سطر علوي رفيع: اسم المساعد في البداية، ومفتاح «محادثة مؤقتة» في النهاية (لا تُحفظ في السجل).',
            'في منتصف الشاشة عموديًا: تحية كبيرة باسم المستخدم («مساء الخير، سارة») وتحتها سؤال باهت «بماذا أساعدك اليوم؟».',
            'ثم حقل الكتابة صندوقًا مدوّرًا بظل خفيف: الحقل بعدة أسطر، وتحته صف فيه مفتاح الإرفاق «+» واختيار النموذج في البداية، ومفتاح الإرسال الدائري «↑» بلون الأساسي في النهاية.',
            'تحت الحقل مباشرة سطر صغير باهت في الوسط: «قد يخطئ المساعد. تحقّق من المعلومات المهمة.»',
            'ثم أربع بطاقات اقتراحات في شبكة 2×2 (لخّص ملفًا، اكتب رسالة رسمية، اشرح كودًا، خطّط لأسبوع)، لكل منها رمز وعنوان عريض وسطر مثال باهت؛ الضغط يضع النص في الحقل ولا يرسله.',
            'من 768px: كل ذلك عمود في الوسط بعرض أقصاه 720px، والتحية أكبر.'
          ],
          [
            'A thin top line: the assistant’s name at the start, and a «Temporary chat» key at the end (not kept in the history).',
            'In the vertical middle of the screen: a large greeting with the user’s name («Good evening, Sara») and a muted question under it, «How can I help today?».',
            'Then the composer as a rounded box with a soft shadow: a several-line field, and under it a row with the «+» attach key and the model picker at the start, and the round «↑» send key in the primary colour at the end.',
            'Right under the field a small muted centred line: «The assistant can make mistakes. Check important facts.»',
            'Then four suggestion cards in a 2×2 grid (summarise a file, write a formal letter, explain code, plan a week), each with a symbol, a bold title and a muted example line; tapping one puts its text in the field and does not send it.',
            'From 768px: all of it is one centred column at most 720px wide, with a larger greeting.'
          ]
        ),
        icons: ['pt-aistart-icon'],
        tree: h(
          'main.pt-aistart',
          h(
            'header.pt-aistart-top',
            h('span.pt-aistart-brand', both('المساعد', 'Assistant')),
            h(
              'button.pt-aistart-temp',
              { type: 'button', 'aria-pressed': 'false' },
              h('span', { 'aria-hidden': 'true' }, '◌'),
              both(' محادثة مؤقتة', ' Temporary chat')
            )
          ),
          h(
            'div.pt-aistart-center',
            h(
              'div.pt-aistart-hello',
              h('h1', both('مساء الخير، سارة', 'Good evening, Sara')),
              h('p', both('بماذا أساعدك اليوم؟', 'How can I help today?'))
            ),
            h(
              'form.pt-aistart-box',
              h(
                'label.pt-aistart-field',
                h('span.pt-aistart-sr', both('اكتب سؤالك', 'Write your question')),
                h('textarea', {
                  rows: '3',
                  placeholder: both('اسأل أي شيء، أو أرفق ملفًا…', 'Ask anything, or attach a file…')
                })
              ),
              h(
                'div.pt-aistart-tools',
                h(
                  'button.pt-aistart-attach',
                  { type: 'button', 'aria-label': both('إرفاق ملف', 'Attach a file') },
                  '+'
                ),
                model('pt-aistart'),
                h('button.pt-aistart-send', { type: 'submit', 'aria-label': both('إرسال', 'Send') }, '↑')
              )
            ),
            h('p.pt-aistart-note', NOTE),
            h(
              'ul.pt-aistart-ideas',
              { 'aria-label': both('اقتراحات', 'Suggestions') },
              [
                [
                  '¶',
                  both('لخّص ملفًا', 'Summarise a file'),
                  both('أهم نقاط تقرير من 30 صفحة', 'The key points of a 30-page report')
                ],
                [
                  '✉',
                  both('اكتب رسالة رسمية', 'Write a formal letter'),
                  both('طلب إجازة إلى مديري', 'A leave request to my manager')
                ],
                [
                  '{ }',
                  both('اشرح كودًا', 'Explain code'),
                  both('ماذا تفعل هذه الدالة؟', 'What does this function do?')
                ],
                [
                  '▦',
                  both('خطّط لأسبوع', 'Plan a week'),
                  both('جدول مذاكرة قبل الاختبارات', 'A study timetable before exams')
                ]
              ].map(function (s) {
                return h(
                  'li',
                  h(
                    'button.pt-aistart-idea',
                    { type: 'button' },
                    h('span.pt-aistart-icon', { 'aria-hidden': 'true' }, s[0]),
                    h('b', s[1]),
                    h('span', s[2])
                  )
                );
              })
            )
          )
        ),
        css:
          '.pt-aistart' +
          ROOT +
          '.pt-aistart { grid-template-rows: auto minmax(0, 1fr); }\n' +
          srCss('pt-aistart') +
          '.pt-aistart-top { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); padding: var(--space-2) var(--space-4); }\n' +
          '.pt-aistart-brand { font-family: var(--font-heading); font-weight: 700; }\n' +
          '.pt-aistart-temp { min-block-size: 40px; padding-inline: var(--space-3); border: 1px solid var(--color-border); border-radius: var(--button-radius); background: none; color: inherit; font: inherit; font-size: var(--font-size-sm); }\n' +
          '.pt-aistart-center { display: grid; align-content: center; gap: var(--space-4); padding: var(--space-4); min-inline-size: 0; }\n' +
          '.pt-aistart-hello { display: grid; gap: var(--space-1); text-align: center; }\n' +
          '.pt-aistart-hello h1 { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-2xl); }\n' +
          '.pt-aistart-hello p { margin: 0; font-size: var(--font-size-lg); color: var(--color-muted-text); }\n' +
          '.pt-aistart-box { display: grid; gap: var(--space-2); padding: var(--space-3); background: var(--color-surface); border: 1px solid var(--color-control-border); border-radius: var(--radius-lg); box-shadow: var(--shadow-md); }\n' +
          '.pt-aistart-field textarea { box-sizing: border-box; display: block; inline-size: 100%; padding: var(--space-1); border: 0; background: none; color: inherit; font: inherit; resize: none; }\n' +
          '.pt-aistart-tools { display: flex; align-items: center; gap: var(--space-2); }\n' +
          '.pt-aistart-attach { flex: none; inline-size: 36px; block-size: 36px; border: 1px solid var(--color-border); border-radius: var(--radius-full); background: none; color: inherit; font: inherit; font-size: var(--font-size-lg); line-height: 1; }\n' +
          '.pt-aistart-model { min-inline-size: 0; }\n' +
          modelCss('pt-aistart') +
          '.pt-aistart-send { flex: none; margin-inline-start: auto; inline-size: 40px; block-size: 40px; border: 0; border-radius: var(--radius-full); background: var(--color-primary); color: var(--color-on-primary); font: inherit; font-size: var(--font-size-lg); font-weight: 700; line-height: 1; }\n' +
          '.pt-aistart-note { margin: 0; text-align: center; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-aistart-ideas { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-2); }\n' +
          '.pt-aistart-ideas li { display: grid; }\n' +
          '.pt-aistart-idea { display: grid; align-content: start; gap: var(--space-1); padding: var(--space-3); border: 1px solid var(--color-border); border-radius: var(--radius-lg); background: var(--color-surface); color: inherit; font: inherit; text-align: start; }\n' +
          '.pt-aistart-icon { inline-size: 32px; block-size: 32px; display: grid; place-items: center; border-radius: var(--radius-md); background: color-mix(in srgb, var(--color-primary) 12%, var(--color-surface)); color: var(--color-accent-text); font-size: var(--font-size-sm); font-weight: 700; }\n' +
          '.pt-aistart-idea b { font-size: var(--font-size-sm); font-weight: 700; }\n' +
          '.pt-aistart-idea span:last-child { font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '@media (min-width: 768px) {\n  .pt-aistart-top { padding-inline: var(--space-6); }\n  .pt-aistart-center { grid-template-columns: minmax(0, 720px); justify-content: center; gap: var(--space-5); padding: var(--space-6); }\n  .pt-aistart-hello h1 { font-size: var(--font-size-3xl); }\n  .pt-aistart-idea { padding: var(--space-4); }\n}'
      },
      {
        id: 'thread',
        name: both('المحادثة', 'Conversation'),
        fit: both(
          'لشاشة المحادثة التي تُقرأ فيها الإجابة وتُنسخ وتُقيَّم وتُوقف',
          'For the conversation screen where an answer is read, copied, rated and stopped'
        ),
        layout: both(
          [
            'رأس ثابت أعلى الشاشة: عنوان المحادثة يُعدَّل بنقرة (علامة ✎ بجانبه) واختيار النموذج تحته بخط صغير، ثم «مشاركة» ومفتاح «⋯» (تثبيت، أرشفة، حذف) في النهاية.',
            'سؤال المستخدم فقاعة بلون فاتح من الأساسي في جهة النهاية وتحتها «✎ تعديل»؛ والإجابة بعرض العمود كله بلا فقاعة: عنوان، فقرات، قوائم، وجداول واسعة تتمرر داخل نفسها.',
            'كتلة الكود: شريط علوي فيه اسم اللغة ومفتاح «نسخ»، والكود بخط ثابت العرض من اليسار دائمًا (حتى في العربية)، والسطر الطويل يتمرر داخل الكتلة.',
            'تحت الإجابة صف مفاتيح هادئة بكلماتها: «نسخ»، «إعادة التوليد»، «أعجبني»، «لم يعجبني» (المختار بخلفية فاتحة)، وفي النهاية التنقل بين نسخ الإجابة «2/2» بسهمين.',
            'الإجابة التي تُكتب الآن يظهر فوقها «يكتب الإجابة…» ونصها يتدفق وفي آخره مؤشر كتابة.',
            'حقل الكتابة ثابت أسفل الشاشة: صندوق فيه الحقل، وتحته الإرفاق وعدّاد ما بقي من الرسائل حين يقترب الحد، ومفتاح الإرسال الذي يصير «■ إيقاف» أثناء الكتابة؛ وتحته سطر «قد يخطئ المساعد…».',
            'من 768px: الرسائل والحقل عمود في الوسط بعرض أقصاه 760px، والرأس بعرض الشاشة.'
          ],
          [
            'A header that stays at the top: the conversation title, edited with a click (a ✎ mark beside it), with the model picker under it in small type, then «Share» and a «⋯» key (pin, archive, delete) at the end.',
            'The user’s question is a bubble in a light tint of the primary colour at the end side, with «✎ Edit» under it; the answer runs the full width of the column with no bubble: a heading, paragraphs, lists, and wide tables that scroll inside themselves.',
            'A code block: a top bar with the language name and a «Copy» key, and the code in a fixed-width font, always left to right (even in Arabic), with a long line scrolling inside the block.',
            'Under the answer a row of quiet keys with their words: «Copy», «Regenerate», «Good», «Bad» (the chosen one on a light tint), and at the end the answer’s versions, «2/2», with two arrows.',
            'An answer being written now has «Writing the answer…» above it and its text flows with a caret at its end.',
            'The composer stays at the bottom of the screen: a box with the field, and under it attach, a count of messages left when the limit is near, and the send key that becomes «■ Stop» while it writes; under it the line «The assistant can make mistakes…».',
            'From 768px: the messages and the composer are one centred column at most 760px wide, and the header spans the screen.'
          ]
        ),
        tree: h(
          'main.pt-aithread',
          h(
            'header.pt-aithread-head',
            h(
              'div.pt-aithread-titles',
              h(
                'h1',
                h(
                  'button.pt-aithread-title',
                  { type: 'button' },
                  h('span', both('أكثر المنتجات مبيعًا', 'Best-selling products')),
                  h('span.pt-aithread-pen', { 'aria-hidden': 'true' }, '✎'),
                  h('span.pt-aithread-sr', both(' (تعديل العنوان)', ' (edit the title)'))
                )
              ),
              model('pt-aithread')
            ),
            h('button.pt-aithread-share', { type: 'button' }, both('مشاركة', 'Share')),
            h(
              'button.pt-aithread-more',
              { type: 'button', 'aria-label': both('المزيد: تثبيت، أرشفة، حذف', 'More: pin, archive, delete') },
              '⋯'
            )
          ),
          h(
            'ol.pt-aithread-msgs',
            question(
              'pt-aithread',
              both(
                'اكتب لي استعلام SQL يجلب أكثر 5 منتجات مبيعًا هذا الشهر في متجري',
                'Write me an SQL query for the 5 best-selling products in my shop this month'
              )
            ),
            h(
              'li.pt-aithread-a',
              h('h2.pt-aithread-sr', both('المساعد قال:', 'The assistant said:')),
              h(
                'div.pt-aithread-text',
                h('h3', both('أكثر 5 منتجات مبيعًا هذا الشهر', 'The 5 best sellers this month')),
                h(
                  'p',
                  both(
                    'هذا الاستعلام يجمع الكميات المباعة لكل منتج منذ أول ديسمبر ثم يرتّبها من الأكثر:',
                    'This query adds up the quantity sold of each product since 1 December, then sorts them from the most:'
                  )
                ),
                h(
                  'div.pt-aithread-code',
                  h(
                    'div.pt-aithread-bar',
                    h('span', 'SQL'),
                    h('button', { type: 'button' }, both('⧉ نسخ الكود', '⧉ Copy code'))
                  ),
                  h('pre', { dir: 'ltr' }, SQL)
                ),
                h('h4', both('كيف يعمل', 'How it works')),
                h(
                  'ul',
                  h(
                    'li',
                    both(
                      'يربط بنود الطلبات بالمنتجات ليأخذ اسم كل منتج.',
                      'It joins the order items to the products to get each name.'
                    )
                  ),
                  h(
                    'li',
                    both(
                      'يجمع الكمية لكل منتج ويسمّي الناتج sold.',
                      'It sums the quantity per product and names it sold.'
                    )
                  ),
                  h('li', both('يرتّب تنازليًا ويكتفي بأول خمسة.', 'It sorts from the top and keeps the first five.'))
                ),
                h(
                  'p',
                  both(
                    'إن كان متجرك يحفظ الطلبات الملغاة، أضف شرطًا يستبعدها.',
                    'If your shop keeps cancelled orders, add a condition to leave them out.'
                  )
                )
              ),
              actions('pt-aithread', true)
            ),
            question(
              'pt-aithread',
              both('وكيف أعرض النتيجة في لوحة شهرية؟', 'And how do I show the result on a monthly dashboard?')
            ),
            h(
              'li.pt-aithread-a',
              { 'aria-busy': 'true' },
              h('h2.pt-aithread-sr', both('المساعد يكتب:', 'The assistant is writing:')),
              h('p.pt-aithread-live', both('يكتب الإجابة…', 'Writing the answer…')),
              h(
                'div.pt-aithread-text',
                h(
                  'p',
                  both(
                    'تقدر تعرضها في ثلاث خطوات: أولًا احفظ الاستعلام كعرض باسم ',
                    'You can show it in three steps: first, save the query as a view named '
                  ),
                  h('b', 'top_sellers'),
                  both('، ثم', ', then'),
                  h('span.pt-aithread-caret', { 'aria-hidden': 'true' })
                )
              )
            )
          ),
          composer('pt-aithread', {
            stop: true,
            quota: both('بقيت 12 رسالة حتى 4:00 م', '12 messages left until 4:00 PM')
          })
        ),
        css:
          '.pt-aithread' +
          ROOT +
          '.pt-aithread { grid-template-rows: auto minmax(0, 1fr) auto; }\n' +
          srCss('pt-aithread') +
          '.pt-aithread-head { position: sticky; inset-block-start: 0; z-index: 3; display: flex; align-items: center; gap: var(--space-2); padding: var(--space-2) var(--space-4); background: var(--color-surface); border-block-end: 1px solid var(--color-border); }\n' +
          '.pt-aithread-titles { flex: 1; min-inline-size: 0; display: grid; justify-items: start; gap: 2px; }\n' +
          '.pt-aithread-titles h1 { margin: 0; max-inline-size: 100%; font-size: var(--font-size-base); }\n' +
          '.pt-aithread-title { display: flex; align-items: center; gap: var(--space-1); max-inline-size: 100%; min-block-size: 32px; padding: 0; border: 0; background: none; color: inherit; font: inherit; font-weight: 700; }\n' +
          '.pt-aithread-title > span:first-child { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\n' +
          '.pt-aithread-pen { flex: none; color: var(--color-muted-text); font-weight: 400; }\n' +
          modelCss('pt-aithread') +
          '.pt-aithread-model select { min-block-size: 28px; border-color: transparent; background: color-mix(in srgb, var(--color-on-surface) 6%, var(--color-surface)); }\n' +
          '.pt-aithread-share { flex: none; min-block-size: 40px; padding-inline: var(--space-3); border: 1px solid var(--color-control-border); border-radius: var(--button-radius); background: var(--color-surface); color: inherit; font: inherit; font-size: var(--font-size-sm); font-weight: 600; }\n' +
          '.pt-aithread-more { flex: none; inline-size: 40px; block-size: 40px; border: 0; border-radius: var(--radius-full); background: none; color: inherit; font: inherit; font-size: var(--font-size-xl); line-height: 1; }\n' +
          '.pt-aithread-msgs { list-style: none; margin: 0; padding: var(--space-4); display: grid; align-content: start; gap: var(--space-5); min-inline-size: 0; }\n' +
          questionCss('pt-aithread') +
          answerCss('pt-aithread') +
          '.pt-aithread-code { min-inline-size: 0; border: 1px solid var(--color-border); border-radius: var(--radius-md); background: color-mix(in srgb, var(--color-on-surface) 5%, var(--color-surface)); overflow: hidden; }\n' +
          '.pt-aithread-bar { display: flex; align-items: center; justify-content: space-between; gap: var(--space-2); padding-block: var(--space-1); padding-inline: var(--space-3) var(--space-1); border-block-end: 1px solid var(--color-border); font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-aithread-bar button { min-block-size: 32px; padding-inline: var(--space-2); border: 0; border-radius: var(--radius-sm); background: none; color: inherit; font: inherit; font-weight: 600; }\n' +
          '.pt-aithread-code pre { margin: 0; padding: var(--space-3); overflow-x: auto; font-family: ' +
          MONO +
          '; font-size: var(--font-size-sm); line-height: 1.6; text-align: start; white-space: pre; overflow-wrap: normal; }\n' +
          actionsCss('pt-aithread') +
          '.pt-aithread-live { margin: 0; display: inline-flex; align-items: center; gap: var(--space-2); font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-aithread-live::before { content: ""; inline-size: 8px; block-size: 8px; border-radius: var(--radius-full); background: var(--color-primary); }\n' +
          '.pt-aithread-caret { display: inline-block; inline-size: 2px; block-size: 1.1em; margin-inline-start: 2px; vertical-align: text-bottom; background: var(--color-on-surface); }\n' +
          composeCss('pt-aithread') +
          '@media (min-width: 768px) {\n  .pt-aithread-head { padding-inline: var(--space-6); }\n  .pt-aithread-msgs, .pt-aithread-compose { box-sizing: border-box; inline-size: 100%; max-inline-size: 760px; justify-self: center; }\n  .pt-aithread-msgs { padding: var(--space-6) var(--space-5); gap: var(--space-6); }\n  .pt-aithread-q p { max-inline-size: 75%; }\n  .pt-aithread-compose { padding-inline: var(--space-5); }\n}'
      },
      {
        id: 'side',
        name: both('مع السجل', 'With history'),
        fit: both(
          'لمساعد يعود إليه المستخدم كثيرًا ويريد محادثاته السابقة في متناوله',
          'For an assistant people come back to often, with their past chats within reach'
        ),
        layout: both(
          [
            'على الجوال: رأس ثابت أعلى الشاشة فيه مفتاح القائمة «☰» في البداية يفتح السجل، ثم عنوان المحادثة، ثم «مشاركة» في النهاية؛ والسجل مخفي حتى يُفتح.',
            'السجل: مفتاح «+ محادثة جديدة» بعرضه في الأعلى، ثم حقل بحث، ثم المحادثات بعناوين صغيرة باهتة: «المثبّتة» أولًا، ثم «اليوم»، «الأمس»، «آخر 7 أيام»؛ كل محادثة سطر واحد، والمفتوحة بخلفية فاتحة وخط عريض.',
            'أسفل السجل: دائرة المستخدم واسمه وخطته.',
            'المحادثة: سؤال المستخدم فقاعة في جهة النهاية، والإجابة بعرض العمود (عنوان، فقرة، قائمة مرقّمة)، وتحتها «نسخ»، «إعادة التوليد»، «أعجبني»، «لم يعجبني» بكلماتها.',
            'حقل الكتابة ثابت أسفل الشاشة: صندوق فيه الحقل، والإرفاق، ومفتاح الإرسال الدائري؛ وتحته سطر «قد يخطئ المساعد…».',
            'من 768px: السجل عمود جانبي في جهة البداية بعرض 280px يبقى ظاهرًا بطول الشاشة، ويختفي مفتاح القائمة، والمحادثة بجانبه في عمود وسطي أقصاه 760px.'
          ],
          [
            'On a phone: a header that stays at the top with a «☰» menu key at the start that opens the history, then the conversation title, then «Share» at the end; the history is hidden until opened.',
            'The history: a full-width «+ New chat» key at the top, then a search field, then the chats under small muted headings: «Pinned» first, then «Today», «Yesterday», «Last 7 days»; each chat is one line, the open one on a light tint in bold.',
            'At the foot of the history: the user’s round mark, name and plan.',
            'The conversation: the user’s question a bubble at the end side, the answer the full width of the column (a heading, a paragraph, a numbered list), and under it «Copy», «Regenerate», «Good», «Bad» with their words.',
            'The composer stays at the bottom of the screen: a box with the field, attach and the round send key; under it the line «The assistant can make mistakes…».',
            'From 768px: the history is a side column at the start, 280px wide, that stays in view the full height of the screen, the menu key goes, and the conversation sits beside it in a centred column at most 760px wide.'
          ]
        ),
        tree: h(
          'main.pt-aiside',
          h(
            'aside.pt-aiside-hist',
            { id: 'pt-aiside-hist', 'aria-label': both('سجل المحادثات', 'Chat history') },
            h('button.pt-aiside-new', { type: 'button' }, both('+ محادثة جديدة', '+ New chat')),
            h(
              'label.pt-aiside-search',
              h('span.pt-aiside-sr', both('ابحث في المحادثات', 'Search chats')),
              h('input', { type: 'search', placeholder: both('ابحث في المحادثات', 'Search chats') })
            ),
            h(
              'nav.pt-aiside-nav',
              { 'aria-label': both('المحادثات السابقة', 'Past chats') },
              HISTORY.map(function (g) {
                return h(
                  'section',
                  h('h2', g[0]),
                  h(
                    'ul',
                    g[1].map(function (t) {
                      var cur = t.ar === CURRENT;
                      return h('li', h('a', cur ? { href: '#', 'aria-current': 'page' } : { href: '#' }, t));
                    })
                  )
                );
              })
            ),
            h(
              'div.pt-aiside-me',
              h('span.pt-aiside-av', { 'aria-hidden': 'true' }, both('س', 'S')),
              h('div', h('b', both('سارة القحطاني', 'Sara Alqahtani')), h('span', both('الخطة الاحترافية', 'Pro plan')))
            )
          ),
          h(
            'section.pt-aiside-main',
            { 'aria-label': both('المحادثة', 'Conversation') },
            h(
              'header.pt-aiside-head',
              h(
                'button.pt-aiside-menu',
                {
                  type: 'button',
                  'aria-label': both('سجل المحادثات', 'Chat history'),
                  'aria-expanded': 'false',
                  'aria-controls': 'pt-aiside-hist'
                },
                '☰'
              ),
              h('h1', both('خطة مذاكرة الرياضيات', 'Maths study plan')),
              h('button.pt-aiside-share', { type: 'button' }, both('مشاركة', 'Share'))
            ),
            h(
              'ol.pt-aiside-msgs',
              question(
                'pt-aiside',
                both(
                  'خطّط لي أسبوع مذاكرة قبل اختبار الرياضيات يوم الخميس',
                  'Plan me a week of study before my maths exam on Thursday'
                )
              ),
              h(
                'li.pt-aiside-a',
                h('h2.pt-aiside-sr', both('المساعد قال:', 'The assistant said:')),
                h(
                  'div.pt-aiside-text',
                  h('h3', both('خطة مذاكرة لأربعة أيام', 'A four-day study plan')),
                  h(
                    'p',
                    both(
                      'وزّعت المنهج على الأيام الباقية، ساعتين كل مساء مع استراحة قصيرة:',
                      'I spread the syllabus over the days left, two hours each evening with a short break:'
                    )
                  ),
                  h(
                    'ol',
                    h(
                      'li',
                      h('b', both('الأحد: ', 'Sunday: ')),
                      both('الاشتقاق وقواعده.', 'Derivatives and their rules.')
                    ),
                    h(
                      'li',
                      h('b', both('الإثنين: ', 'Monday: ')),
                      both('تطبيقات الاشتقاق و20 مسألة.', 'Applications and 20 problems.')
                    ),
                    h(
                      'li',
                      h('b', both('الثلاثاء: ', 'Tuesday: ')),
                      both('التكامل غير المحدود.', 'Indefinite integrals.')
                    ),
                    h(
                      'li',
                      h('b', both('الأربعاء: ', 'Wednesday: ')),
                      both('اختبار تجريبي ثم مراجعة الأخطاء.', 'A mock exam, then go over the mistakes.')
                    )
                  ),
                  h(
                    'p',
                    both(
                      'نم مبكرًا ليلة الاختبار؛ المراجعة المتأخرة تضرّ أكثر مما تنفع.',
                      'Sleep early the night before; late cramming does more harm than good.'
                    )
                  )
                ),
                actions('pt-aiside', false)
              )
            ),
            composer('pt-aiside', {})
          )
        ),
        css:
          '.pt-aiside' +
          ROOT +
          srCss('pt-aiside') +
          '.pt-aiside-hist { display: none; }\n' +
          '.pt-aiside-main { display: grid; grid-template-rows: auto minmax(0, 1fr) auto; min-inline-size: 0; }\n' +
          '.pt-aiside-head { position: sticky; inset-block-start: 0; z-index: 3; display: flex; align-items: center; gap: var(--space-2); padding: var(--space-2) var(--space-3); background: var(--color-surface); border-block-end: 1px solid var(--color-border); }\n' +
          '.pt-aiside-menu { flex: none; inline-size: 44px; block-size: 44px; border: 0; border-radius: var(--radius-full); background: none; color: inherit; font: inherit; font-size: var(--font-size-xl); line-height: 1; }\n' +
          '.pt-aiside-head h1 { flex: 1; min-inline-size: 0; margin: 0; font-size: var(--font-size-base); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\n' +
          '.pt-aiside-share { flex: none; min-block-size: 40px; padding-inline: var(--space-3); border: 1px solid var(--color-control-border); border-radius: var(--button-radius); background: var(--color-surface); color: inherit; font: inherit; font-size: var(--font-size-sm); font-weight: 600; }\n' +
          '.pt-aiside-msgs { list-style: none; margin: 0; padding: var(--space-4); display: grid; align-content: start; gap: var(--space-5); min-inline-size: 0; }\n' +
          questionCss('pt-aiside') +
          answerCss('pt-aiside') +
          actionsCss('pt-aiside') +
          composeCss('pt-aiside') +
          '@media (min-width: 768px) {\n  .pt-aiside { grid-template-columns: 280px minmax(0, 1fr); }\n  .pt-aiside-hist { position: sticky; inset-block-start: 0; align-self: start; box-sizing: border-box; block-size: 100%; display: flex; flex-direction: column; gap: var(--space-3); padding: var(--space-3); background: var(--color-surface); border-inline-end: 1px solid var(--color-border); }\n  .pt-aiside-new { min-block-size: 44px; border: 1px solid var(--color-control-border); border-radius: var(--button-radius); background: var(--color-background); color: inherit; font: inherit; font-weight: 700; }\n  .pt-aiside-search input { box-sizing: border-box; inline-size: 100%; min-block-size: 40px; padding-inline: var(--space-3); border: 1px solid var(--color-border); border-radius: var(--input-radius); background: var(--color-background); color: inherit; font: inherit; font-size: var(--font-size-sm); }\n  .pt-aiside-nav { flex: 1; display: grid; align-content: start; gap: var(--space-4); }\n  .pt-aiside-nav h2 { margin: 0 0 var(--space-1); padding-inline: var(--space-2); font-size: var(--font-size-sm); font-weight: 600; color: var(--color-muted-text); }\n  .pt-aiside-nav ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 2px; }\n  .pt-aiside-nav a { display: block; padding: var(--space-2); border-radius: var(--radius-md); color: inherit; font-size: var(--font-size-sm); text-decoration: none; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\n  .pt-aiside-nav a[aria-current="page"] { background: color-mix(in srgb, var(--color-primary) 12%, var(--color-surface)); font-weight: 700; }\n  .pt-aiside-me { display: flex; align-items: center; gap: var(--space-2); padding-block-start: var(--space-3); border-block-start: 1px solid var(--color-border); }\n  .pt-aiside-me div { display: grid; min-inline-size: 0; }\n  .pt-aiside-me b { font-size: var(--font-size-sm); }\n  .pt-aiside-me div span { font-size: var(--font-size-sm); color: var(--color-muted-text); }\n  .pt-aiside-av { flex: none; inline-size: 36px; block-size: 36px; display: grid; place-items: center; border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-primary) 18%, var(--color-surface)); font-weight: 700; }\n  .pt-aiside-menu { display: none; }\n  .pt-aiside-head { padding-inline: var(--space-5); }\n  .pt-aiside-msgs, .pt-aiside-compose { box-sizing: border-box; inline-size: 100%; max-inline-size: 760px; justify-self: center; }\n  .pt-aiside-msgs { padding: var(--space-6) var(--space-5); }\n  .pt-aiside-compose { padding-inline: var(--space-5); }\n}'
      }
    ]
  };
});
