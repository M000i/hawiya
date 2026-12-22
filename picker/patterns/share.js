/*
 * Pattern «Sharing and inviting» (catalog plan, phase 3, batch 5, 2026-12-08): handing something to other people: an
 * AI assistant's conversation shared by a read-only link, a project, a document or a board shared with named people
 * and a level of access, and the page a shared link opens. Three forms: a share-by-link dialog, an invite panel with
 * the people who have access, the shared read-only page. Each form is its markup (a tree that js/core/patterns.js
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
  var BASE =
    ' { box-sizing: border-box; min-block-size: 100%; background: var(--color-background); color: var(--color-on-surface); font-family: var(--font-body); line-height: var(--line-height); }\n';
  function srCss(c) {
    return (
      '.' +
      c +
      '-sr { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }\n'
    );
  }
  var CHAT = both('خطة رحلة العلا لأربعة أيام', 'A four-day AlUla trip plan');
  var LINK = 'https://raed.chat/s/k7m2-9qx4';

  // The invite panel: the people with access; the owner's level is fixed, the others' a select.
  var LEVELS = [both('يمكنه العرض', 'Can view'), both('يمكنه التعديل', 'Can edit')];
  var PEOPLE = [
    {
      name: both('نورة الشهري', 'Noura Alshehri'),
      mark: both('ن', 'N'),
      mail: 'noura@sadeem.sa',
      owner: true,
      tint: 1
    },
    { name: both('فهد العتيبي', 'Fahad Alotaibi'), mark: both('ف', 'F'), mail: 'fahad@sadeem.sa', level: 1, tint: 2 },
    { name: both('ريم الدوسري', 'Reem Aldosari'), mark: both('ر', 'R'), mail: 'reem@sadeem.sa', level: 0, tint: 3 },
    { name: null, mark: '@', mail: 'majed@gmail.com', level: 0, wait: true }
  ];
  function person(p) {
    var mark = h(
      'span.pt-sxinvite-av' + (p.wait ? '.pt-sxinvite-av-wait' : p.tint > 1 ? '.pt-sxinvite-av-' + p.tint : ''),
      { 'aria-hidden': 'true' },
      p.mark
    );
    var who = h(
      'div.pt-sxinvite-who',
      p.wait
        ? h('span.pt-sxinvite-name.pt-sxinvite-pending', h('bdi', p.mail))
        : h('span.pt-sxinvite-name', p.name, p.owner ? h('span.pt-sxinvite-you', both('أنت', 'you')) : null),
      p.wait
        ? h('span.pt-sxinvite-mail', both('دُعيت أمس، بانتظار القبول', 'Invited yesterday, not yet accepted'))
        : h('span.pt-sxinvite-mail', h('bdi', p.mail))
    );
    var level = p.owner
      ? h('span.pt-sxinvite-owner', both('المالك', 'Owner'))
      : h(
          'select.pt-sxinvite-pick',
          {
            'aria-label': p.wait
              ? both('مستوى وصول ' + p.mail, 'Access level for ' + p.mail)
              : both('مستوى وصول ' + p.name.ar, 'Access level for ' + p.name.en)
          },
          LEVELS.map(function (l, k) {
            return h('option', k === p.level ? { selected: '' } : {}, l);
          }),
          h('option', both('إزالة الوصول', 'Remove access'))
        );
    return h('li.pt-sxinvite-row', mark, who, level);
  }

  // The reader's page: a short conversation, read only.
  var MESSAGES = [
    {
      me: true,
      text: both(
        'أبغى خطة 4 أيام في العلا لعائلة فيها طفلين، نوصل الخميس الصبح.',
        'I want a 4-day plan in AlUla for a family with two children; we land Thursday morning.'
      )
    },
    {
      text: both(
        'هذه خطة هادئة تناسب الأطفال، والمشي فيها قليل:',
        'Here is a calm plan that suits children, with little walking:'
      ),
      list: [
        both(
          'الخميس: البلدة القديمة وسوقها عصرًا، والعشاء في الجديدة.',
          'Thursday: the Old Town and its market in the afternoon, dinner at AlJadidah.'
        ),
        both(
          'الجمعة: الحِجر صباحًا قبل الحر، ثم راحة في الفندق.',
          'Friday: Hegra in the morning before the heat, then a rest at the hotel.'
        ),
        both('السبت: جبل الفيل وقت الغروب.', 'Saturday: Elephant Rock at sunset.'),
        both('الأحد: جولة دراجات في الواحة، ثم العودة.', 'Sunday: a bike ride in the oasis, then home.')
      ]
    },
    { me: true, text: both('كم تكلفة تذاكر الحِجر تقريبًا؟', 'Roughly how much are the Hegra tickets?') },
    {
      text: both(
        'تبدأ جولة الحافلة من نحو 95 ر.س للبالغ، والأطفال دون 6 سنوات مجانًا. احجز قبلها بيومين، فالمواعيد الصباحية تمتلئ بسرعة.',
        'The bus tour starts at about SAR 95 an adult, and children under 6 go free. Book two days ahead: the morning times fill up fast.'
      )
    }
  ];
  function message(m) {
    if (m.me)
      return h(
        'li.pt-sxreader-msg.pt-sxreader-me',
        h('span.pt-sxreader-sr', both('سارة: ', 'Sara: ')),
        h('p.pt-sxreader-bubble', m.text)
      );
    return h(
      'li.pt-sxreader-msg.pt-sxreader-ai',
      h('span.pt-sxreader-av', { 'aria-hidden': 'true' }, both('ر', 'R')),
      h(
        'div.pt-sxreader-answer',
        h('span.pt-sxreader-sr', both('رائد: ', 'Raed: ')),
        h('p', m.text),
        m.list
          ? h(
              'ul',
              m.list.map(function (x) {
                return h('li', x);
              })
            )
          : null
      )
    );
  }

  return {
    id: 'share',
    forms: [
      {
        id: 'link',
        name: both('رابط للقراءة', 'A read-only link'),
        fit: both(
          'لمشاركة محادثة أو مستند برابط يفتحه أي أحد للقراءة',
          'For sharing a conversation or a document by a link anyone can open to read'
        ),
        layout: both(
          [
            'نافذة مشاركة فوق الصفحة، والصفحة خلفها تحت ستار داكن شفاف؛ على الجوال تصعد ورقة من أسفل الشاشة بزوايا علوية مستديرة، ومن 768px نافذة في الوسط بعرض أقصاه 520px.',
            'في رأسها العنوان «مشاركة المحادثة» وزر إغلاق ✕ في النهاية، ثم سطر بأن من يملك الرابط يقرأ ولا يكتب.',
            'ثم معاينة ما سيظهر: بطاقة مصغّرة فيها عنوان المحادثة وعدد رسائلها وتاريخها وأول رسالتين؛ وتحتها ملاحظة برمز ⓘ أن الملفات المرفقة وما يُكتب بعد إنشاء الرابط لا يُشارَك.',
            'ثم صف «إظهار اسمي» بسطر يشرح أين يظهر الاسم، ومفتاح تشغيل في النهاية (role="switch").',
            'قبل وجود الرابط يكون في الأسفل زر «إنشاء الرابط» الأساسي بعرض النافذة؛ بعد إنشائه يحلّ محله حقل الرابط للقراءة فقط (من اليسار إلى اليمين) وبجانبه «نسخ الرابط» الذي يصير «تم النسخ ✓» بخلفية خفيفة من لون النجاح، مع إعلان لقارئ الشاشة.',
            'آخر النافذة سطر فيه «إيقاف المشاركة» بلون الخطر في البداية، ورابط «الروابط المشتركة (3)» في النهاية يفتح قائمة الروابط في الإعدادات (كل رابط بتاريخه وحذفه).'
          ],
          [
            'A share dialog over the page, the page behind it under a see-through dark veil; on a phone a sheet rises from the bottom with rounded top corners, and from 768px it is a dialog in the middle at most 520px wide.',
            'Its head holds the title «Share the conversation» and a close ✕ key at the end, then a line saying whoever has the link can read but not write.',
            'Then a preview of what will show: a small card with the conversation’s title, its message count and date and its first two messages; under it a note with an ⓘ saying attached files and anything written after the link is made are not shared.',
            'Then a «Show my name» row with a line saying where the name appears, and an on/off switch at the end (role="switch").',
            'Before a link exists the foot holds a primary «Create link» key across the dialog; once made, it gives way to the link in a read-only field (left to right) with «Copy link» beside it, which turns into «Copied ✓» on a light success tint, announced to screen readers.',
            'The last line of the dialog holds «Stop sharing» in the danger colour at the start and a «Shared links (3)» link at the end that opens the list of links in settings (each with its date and delete).'
          ]
        ),
        tree: h(
          'div.pt-sxlink',
          h(
            'div.pt-sxlink-page',
            { 'aria-hidden': 'true' },
            h('span.pt-sxlink-ghost.pt-sxlink-ghost-top'),
            h('span.pt-sxlink-ghost.pt-sxlink-ghost-me'),
            h('span.pt-sxlink-ghost'),
            h('span.pt-sxlink-ghost'),
            h('span.pt-sxlink-ghost.pt-sxlink-ghost-me')
          ),
          h('div.pt-sxlink-veil'),
          h(
            'section.pt-sxlink-box',
            { role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'pt-sxlink-title' },
            h(
              'header.pt-sxlink-head',
              h('h2.pt-sxlink-title', { id: 'pt-sxlink-title' }, both('مشاركة المحادثة', 'Share the conversation')),
              h('button.pt-sxlink-close', { type: 'button', 'aria-label': both('إغلاق', 'Close') }, '✕')
            ),
            h(
              'p.pt-sxlink-sub',
              both(
                'من يملك الرابط يقرأ المحادثة حتى هذه الرسالة، ولا يكتب فيها.',
                'Whoever has the link can read the conversation up to this message, but cannot write in it.'
              )
            ),
            h(
              'figure.pt-sxlink-preview',
              h('figcaption.pt-sxlink-cap', both('ما سيظهر', 'What will show')),
              h(
                'div.pt-sxlink-card',
                h('p.pt-sxlink-name', CHAT),
                h('p.pt-sxlink-meta', both('4 رسائل · 3 ديسمبر 2026', '4 messages · 3 Dec 2026')),
                h(
                  'p.pt-sxlink-q',
                  both(
                    'أبغى خطة 4 أيام في العلا لعائلة فيها طفلين…',
                    'I want a 4-day plan in AlUla for a family with two children…'
                  )
                ),
                h(
                  'p.pt-sxlink-a',
                  both('هذه خطة هادئة تناسب الأطفال، والمشي فيها قليل…', 'Here is a calm plan that suits children…')
                )
              )
            ),
            h(
              'p.pt-sxlink-note',
              h('span.pt-sxlink-i', { 'aria-hidden': 'true' }, 'i'),
              h(
                'span',
                both(
                  'لا يُشارَك الملفان المرفقان، ولا ما تكتبه بعد إنشاء الرابط.',
                  'The two attached files are not shared, nor anything you write after the link is made.'
                )
              )
            ),
            h(
              'div.pt-sxlink-opt',
              h(
                'div.pt-sxlink-optext',
                h('span.pt-sxlink-optname', { id: 'pt-sxlink-name' }, both('إظهار اسمي', 'Show my name')),
                h(
                  'span.pt-sxlink-opthelp',
                  both('يظهر «شاركها سارة العنزي» أعلى الصفحة', '“Shared by Sara Alenazi” shows at the top of the page')
                )
              ),
              h('button.pt-sxlink-switch', {
                type: 'button',
                role: 'switch',
                'aria-checked': 'true',
                'aria-labelledby': 'pt-sxlink-name'
              })
            ),
            h('button.pt-sxlink-create', { type: 'button', hidden: '' }, both('إنشاء الرابط', 'Create link')),
            h(
              'div.pt-sxlink-made',
              h('label.pt-sxlink-lab', { for: 'pt-sxlink-url' }, both('رابط المشاركة', 'Share link')),
              h(
                'div.pt-sxlink-row',
                h('input', { id: 'pt-sxlink-url', type: 'url', readonly: '', dir: 'ltr', value: LINK }),
                h('button.pt-sxlink-copy.pt-sxlink-copied', { type: 'button' }, both('تم النسخ ✓', 'Copied ✓'))
              ),
              h('span.pt-sxlink-sr', { role: 'status' }, both('نُسخ الرابط', 'Link copied'))
            ),
            h(
              'footer.pt-sxlink-foot',
              h('button.pt-sxlink-stop', { type: 'button' }, both('إيقاف المشاركة', 'Stop sharing')),
              h('a.pt-sxlink-all', { href: '#' }, both('الروابط المشتركة (3)', 'Shared links (3)'))
            )
          )
        ),
        css:
          '.pt-sxlink' +
          BASE +
          '.pt-sxlink { position: relative; display: grid; align-content: end; padding-block-start: var(--space-8); overflow: clip; }\n' +
          srCss('pt-sxlink') +
          '.pt-sxlink-page { position: absolute; inset: 0; display: grid; align-content: start; gap: var(--space-4); padding: var(--space-4); }\n' +
          '.pt-sxlink-ghost { inline-size: 70%; block-size: 56px; border-radius: var(--radius-lg); background: var(--color-surface); border: 1px solid var(--color-border); }\n' +
          '.pt-sxlink-ghost-top { inline-size: 100%; block-size: 40px; }\n' +
          '.pt-sxlink-ghost-me { justify-self: end; inline-size: 55%; background: color-mix(in srgb, var(--color-primary) 18%, var(--color-surface)); }\n' +
          '.pt-sxlink-veil { position: absolute; inset: 0; background: color-mix(in srgb, var(--color-neutral-950) 45%, transparent); }\n' +
          '.pt-sxlink-box { position: relative; display: grid; gap: var(--space-4); padding: var(--space-5) var(--space-4); background: var(--color-surface); border-start-start-radius: var(--radius-lg); border-start-end-radius: var(--radius-lg); box-shadow: var(--shadow-lg); min-inline-size: 0; }\n' +
          '.pt-sxlink-head { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); }\n' +
          '.pt-sxlink-title { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-xl); }\n' +
          '.pt-sxlink-close { flex: none; display: grid; place-items: center; inline-size: 40px; block-size: 40px; border: 0; border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-on-surface) 7%, var(--color-surface)); color: inherit; font: inherit; }\n' +
          '.pt-sxlink-sub { margin: 0; margin-block-start: calc(var(--space-2) * -1); font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-sxlink-preview { margin: 0; display: grid; gap: var(--space-2); }\n' +
          '.pt-sxlink-cap { font-size: var(--font-size-sm); font-weight: 600; color: var(--color-muted-text); }\n' +
          '.pt-sxlink-card { display: grid; gap: var(--space-1); padding: var(--space-3) var(--space-4); border: 1px solid var(--color-border); border-radius: var(--radius-md); background: var(--color-background); }\n' +
          '.pt-sxlink-card p { margin: 0; }\n' +
          '.pt-sxlink-name { font-weight: 700; }\n' +
          '.pt-sxlink-meta { font-size: var(--font-size-sm); font-family: var(--font-numerals); color: var(--color-muted-text); }\n' +
          '.pt-sxlink-q, .pt-sxlink-a { font-size: var(--font-size-sm); padding: var(--space-2) var(--space-3); border-radius: var(--radius-md); }\n' +
          '.pt-sxlink-card .pt-sxlink-q { justify-self: end; max-inline-size: 85%; margin-block-start: var(--space-2); background: color-mix(in srgb, var(--color-primary) 14%, var(--color-surface)); }\n' +
          '.pt-sxlink-a { justify-self: start; max-inline-size: 85%; background: var(--color-surface); border: 1px solid var(--color-border); color: var(--color-muted-text); }\n' +
          '.pt-sxlink-note { margin: 0; display: flex; align-items: start; gap: var(--space-2); font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-sxlink-i { flex: none; display: grid; place-items: center; inline-size: 20px; block-size: 20px; border: 1.5px solid currentColor; border-radius: var(--radius-full); font-size: var(--font-size-sm); font-weight: 700; font-style: italic; line-height: 1; }\n' +
          '.pt-sxlink-opt { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); padding-block: var(--space-3); border-block: 1px solid var(--color-border); }\n' +
          '.pt-sxlink-optext { display: grid; min-inline-size: 0; }\n' +
          '.pt-sxlink-optname { font-weight: 600; }\n' +
          '.pt-sxlink-opthelp { font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-sxlink-switch { flex: none; position: relative; inline-size: 48px; block-size: 28px; border: 0; border-radius: var(--radius-full); background: var(--color-border); }\n' +
          '.pt-sxlink-switch::after { content: ""; position: absolute; inset-block-start: 3px; inset-inline-start: 3px; inline-size: 22px; block-size: 22px; border-radius: var(--radius-full); background: var(--color-surface); box-shadow: var(--shadow-sm); }\n' +
          '.pt-sxlink-switch[aria-checked="true"] { background: var(--color-primary); }\n' +
          '.pt-sxlink-switch[aria-checked="true"]::after { inset-inline-start: auto; inset-inline-end: 3px; }\n' +
          '.pt-sxlink-create { min-block-size: 48px; border: 0; border-radius: var(--button-radius); background: var(--color-primary); color: var(--color-on-primary); font: inherit; font-weight: 700; }\n' +
          '.pt-sxlink-create[hidden] { display: none; }\n' +
          '.pt-sxlink-made { display: grid; gap: var(--space-2); }\n' +
          '.pt-sxlink-lab { font-size: var(--font-size-sm); font-weight: 600; }\n' +
          '.pt-sxlink-row { display: flex; gap: var(--space-2); }\n' +
          '.pt-sxlink-row input { flex: 1; box-sizing: border-box; min-inline-size: 0; min-block-size: 44px; padding-inline: var(--space-3); border: 1px solid var(--color-control-border); border-radius: var(--input-radius); background: var(--color-background); color: inherit; font: inherit; font-size: var(--font-size-sm); text-align: start; }\n' +
          '.pt-sxlink-copy { flex: none; min-block-size: 44px; padding-inline: var(--space-4); border: 0; border-radius: var(--button-radius); background: var(--color-primary); color: var(--color-on-primary); font: inherit; font-size: var(--font-size-sm); font-weight: 700; white-space: nowrap; }\n' +
          '.pt-sxlink-copied { background: color-mix(in srgb, var(--color-success) 16%, var(--color-surface)); color: var(--color-on-surface); box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--color-success) 50%, var(--color-border)); }\n' +
          '.pt-sxlink-foot { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-2) var(--space-4); }\n' +
          '.pt-sxlink-stop { min-block-size: 40px; padding: 0; border: 0; background: none; color: var(--color-danger); font: inherit; font-size: var(--font-size-sm); font-weight: 700; }\n' +
          '.pt-sxlink-all { color: var(--color-accent-text); font-size: var(--font-size-sm); font-weight: 600; }\n' +
          '@media (min-width: 768px) {\n  .pt-sxlink { align-content: center; justify-content: center; grid-template-columns: minmax(0, 520px); padding: var(--space-7) var(--space-6); }\n  .pt-sxlink-page { grid-template-columns: minmax(0, 720px); justify-content: center; padding: var(--space-6); }\n  .pt-sxlink-box { padding: var(--space-6); border-radius: var(--radius-lg); }\n}'
      },
      {
        id: 'invite',
        name: both('دعوة بالأسماء', 'Invite by name'),
        fit: both(
          'لمشاركة مشروع أو مستند أو لوحة مع أشخاص بأعينهم ومستوى وصول لكلٍّ منهم',
          'For sharing a project, a document or a board with named people, each with a level of access'
        ),
        layout: both(
          [
            'لوحة مشاركة: على الجوال تملأ الشاشة، ومن 768px بطاقة في وسط الصفحة بعرض أقصاه 560px بظل؛ في رأسها «مشاركة» واسم ما يُشارَك وزر إغلاق ✕ في النهاية.',
            'ثم «أضف أشخاصًا بالبريد»: حقل يقبل أكثر من بريد بعرض اللوحة، وتحته في صف قائمة مستوى الوصول («يمكنه العرض»، «يمكنه التعديل») وزر «دعوة» الأساسي، وخانة «أرسل إشعارًا بالبريد»؛ من 768px الثلاثة في صف واحد.',
            'ثم «من لديه وصول» وعددهم، وصفوف في بطاقة يفصلها خط رفيع: صورة دائرية بالحرف الأول، والاسم وتحته البريد، وفي النهاية قائمة المستوى (وفيها «إزالة الوصول»)؛ المالك بكلمة «المالك» ثابتة لا تتغير، وصاحب الحساب بشارة «أنت».',
            'الدعوة التي لم تُقبل صفّ بدائرة منقّطة وبريدها مكان الاسم وسطر «بانتظار القبول».',
            'ثم «الوصول العام»: رمز في دائرة (قفل للمدعوين فقط، كرة أرضية لمن لديه الرابط) وقائمة الاختيار بينهما، وتحتها سطر بالكلمات عمّا يعنيه الاختيار؛ لا يُكتفى بالرمز.',
            'آخر اللوحة: «نسخ الرابط» بإطار في البداية و«تم» الأساسي في النهاية.'
          ],
          [
            'A share panel: on a phone it fills the screen, from 768px a card in the middle of the page at most 560px wide with a shadow; its head holds «Share» and the name of what is shared, with a close ✕ key at the end.',
            'Then «Add people by email»: a field across the panel that takes several emails, with a row under it holding the access level select («Can view», «Can edit») and the primary «Invite» key, and a «Send an email» tick box; from 768px the three in one row.',
            'Then «People with access» and how many, as rows in one card split by thin lines: a round picture with the first letter, the name with the email under it, and the level select at the end (which also holds «Remove access»); the owner has the fixed word «Owner», and the account holder a «you» chip.',
            'An invite not yet accepted is a row with a dotted circle, its email in place of the name and a «not yet accepted» line.',
            'Then «General access»: a symbol in a circle (a lock for invited only, a globe for anyone with the link) and the select between them, with a line under it saying in words what the choice means; the symbol never stands alone.',
            'The foot of the panel: an outlined «Copy link» at the start and the primary «Done» at the end.'
          ]
        ),
        boxed: {
          ar: ['رمز في دائرة', 'رمز في حاويته'],
          en: ['a symbol in a circle (', 'a symbol in its container (Iconography; ']
        },
        icons: ['pt-sxinvite-gicon'],
        tree: h(
          'main.pt-sxinvite',
          h(
            'section.pt-sxinvite-panel',
            { 'aria-labelledby': 'pt-sxinvite-title' },
            h(
              'header.pt-sxinvite-head',
              h(
                'div.pt-sxinvite-heading',
                h('p.pt-sxinvite-kicker', both('مشاركة', 'Share')),
                h(
                  'h1.pt-sxinvite-title',
                  { id: 'pt-sxinvite-title' },
                  both('خطة إطلاق متجر الربيع', 'Spring store launch plan')
                )
              ),
              h('button.pt-sxinvite-close', { type: 'button', 'aria-label': both('إغلاق', 'Close') }, '✕')
            ),
            h(
              'form.pt-sxinvite-add',
              h(
                'label.pt-sxinvite-lab',
                { for: 'pt-sxinvite-mails' },
                both('أضف أشخاصًا بالبريد', 'Add people by email')
              ),
              h('input.pt-sxinvite-mails', {
                id: 'pt-sxinvite-mails',
                type: 'email',
                multiple: '',
                dir: 'ltr',
                placeholder: 'name@sadeem.sa'
              }),
              h(
                'select.pt-sxinvite-pick.pt-sxinvite-level',
                { 'aria-label': both('مستوى الوصول للمدعوين', 'Access level for the invited') },
                LEVELS.map(function (l, k) {
                  return h('option', k === 1 ? { selected: '' } : {}, l);
                })
              ),
              h('button.pt-sxinvite-go', { type: 'submit' }, both('دعوة', 'Invite')),
              h(
                'label.pt-sxinvite-tick',
                h('input', { type: 'checkbox', checked: '' }),
                h('span', both('أرسل إشعارًا بالبريد', 'Send an email'))
              )
            ),
            h(
              'section.pt-sxinvite-part',
              { 'aria-labelledby': 'pt-sxinvite-have' },
              h(
                'h2.pt-sxinvite-h2',
                { id: 'pt-sxinvite-have' },
                both('من لديه وصول ', 'People with access '),
                h('span.pt-sxinvite-n', '4')
              ),
              h('ul.pt-sxinvite-rows', PEOPLE.map(person))
            ),
            h(
              'section.pt-sxinvite-part',
              { 'aria-labelledby': 'pt-sxinvite-general' },
              h('h2.pt-sxinvite-h2', { id: 'pt-sxinvite-general' }, both('الوصول العام', 'General access')),
              h(
                'div.pt-sxinvite-general',
                h('span.pt-sxinvite-gicon', { 'aria-hidden': 'true' }, h('span.pt-sxinvite-lock')),
                h(
                  'div.pt-sxinvite-gtext',
                  h(
                    'select.pt-sxinvite-gpick',
                    { 'aria-labelledby': 'pt-sxinvite-general' },
                    h('option', { selected: '' }, both('المدعوون فقط', 'Only people invited')),
                    h('option', both('أي شخص لديه الرابط', 'Anyone with the link'))
                  ),
                  h(
                    'p.pt-sxinvite-gline',
                    both(
                      'لا يفتحها إلا من أضفتهم أعلاه بعد دخولهم.',
                      'Only the people added above can open it, once signed in.'
                    )
                  )
                )
              )
            ),
            h(
              'footer.pt-sxinvite-foot',
              h('button.pt-sxinvite-copy', { type: 'button' }, both('نسخ الرابط', 'Copy link')),
              h('button.pt-sxinvite-done', { type: 'button' }, both('تم', 'Done'))
            )
          )
        ),
        css:
          '.pt-sxinvite' +
          BASE +
          '.pt-sxinvite { display: grid; }\n' +
          '.pt-sxinvite-panel { display: grid; align-content: start; gap: var(--space-5); padding: var(--space-4); background: var(--color-surface); min-inline-size: 0; }\n' +
          '.pt-sxinvite-head { display: flex; align-items: start; justify-content: space-between; gap: var(--space-3); }\n' +
          '.pt-sxinvite-heading { min-inline-size: 0; }\n' +
          '.pt-sxinvite-kicker { margin: 0; font-size: var(--font-size-sm); font-weight: 600; color: var(--color-muted-text); }\n' +
          '.pt-sxinvite-title { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-xl); line-height: 1.3; }\n' +
          '.pt-sxinvite-close { flex: none; display: grid; place-items: center; inline-size: 40px; block-size: 40px; border: 0; border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-on-surface) 7%, var(--color-surface)); color: inherit; font: inherit; }\n' +
          '.pt-sxinvite-add { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: var(--space-2); margin: 0; }\n' +
          '.pt-sxinvite-lab { grid-column: 1 / -1; font-size: var(--font-size-sm); font-weight: 600; }\n' +
          '.pt-sxinvite-mails { grid-column: 1 / -1; box-sizing: border-box; inline-size: 100%; min-block-size: 44px; padding-inline: var(--space-3); border: 1px solid var(--color-control-border); border-radius: var(--radius-md); background: var(--color-background); color: inherit; font: inherit; text-align: start; }\n' +
          '.pt-sxinvite-pick, .pt-sxinvite-gpick { box-sizing: border-box; min-inline-size: 0; min-block-size: 40px; padding-inline: var(--space-2); border: 1px solid var(--color-control-border); border-radius: var(--radius-md); background: var(--color-surface); color: inherit; font: inherit; font-size: var(--font-size-sm); }\n' +
          '.pt-sxinvite-level { min-block-size: 44px; }\n' +
          '.pt-sxinvite-go { min-block-size: 44px; padding-inline: var(--space-5); border: 0; border-radius: var(--button-radius); background: var(--color-primary); color: var(--color-on-primary); font: inherit; font-weight: 700; }\n' +
          '.pt-sxinvite-tick { grid-column: 1 / -1; display: inline-flex; align-items: center; gap: var(--space-2); font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-sxinvite-tick input { inline-size: 18px; block-size: 18px; margin: 0; accent-color: var(--color-primary); }\n' +
          '.pt-sxinvite-part { display: grid; gap: var(--space-2); }\n' +
          '.pt-sxinvite-h2 { margin: 0; font-size: var(--font-size-base); }\n' +
          '.pt-sxinvite-n { display: inline-block; padding-inline: var(--space-2); border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-on-surface) 8%, var(--color-surface)); font-size: var(--font-size-sm); font-family: var(--font-numerals); color: var(--color-muted-text); }\n' +
          '.pt-sxinvite-rows { list-style: none; margin: 0; padding: 0; border: 1px solid var(--color-border); border-radius: var(--radius-lg); }\n' +
          '.pt-sxinvite-row { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; gap: var(--space-3); padding: var(--space-3); }\n' +
          '.pt-sxinvite-row + .pt-sxinvite-row { border-block-start: 1px solid var(--color-border); }\n' +
          '.pt-sxinvite-av { display: grid; place-items: center; inline-size: 36px; block-size: 36px; border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-primary) 16%, var(--color-surface)); color: var(--color-accent-text); font-size: var(--font-size-sm); font-weight: 700; }\n' +
          '.pt-sxinvite-av-2 { background: color-mix(in srgb, var(--color-secondary) 20%, var(--color-surface)); color: var(--color-on-surface); }\n' +
          '.pt-sxinvite-av-3 { background: color-mix(in srgb, var(--color-on-surface) 10%, var(--color-surface)); color: var(--color-on-surface); }\n' +
          '.pt-sxinvite-av-wait { background: none; border: 1px dashed var(--color-control-border); color: var(--color-muted-text); }\n' +
          '.pt-sxinvite-who { display: grid; min-inline-size: 0; }\n' +
          '.pt-sxinvite-name { font-weight: 600; overflow-wrap: anywhere; }\n' +
          '.pt-sxinvite-pending { font-size: var(--font-size-sm); }\n' +
          '.pt-sxinvite-you { display: inline-block; margin-inline-start: var(--space-2); padding-inline: var(--space-2); border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-on-surface) 8%, var(--color-surface)); font-size: var(--font-size-sm); font-weight: 600; color: var(--color-muted-text); }\n' +
          '.pt-sxinvite-mail { font-size: var(--font-size-sm); color: var(--color-muted-text); overflow-wrap: anywhere; }\n' +
          '.pt-sxinvite-owner { padding-inline: var(--space-2); font-size: var(--font-size-sm); font-weight: 600; color: var(--color-muted-text); }\n' +
          '.pt-sxinvite-general { display: flex; align-items: start; gap: var(--space-3); padding: var(--space-3); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }\n' +
          '.pt-sxinvite-gicon { flex: none; display: grid; place-items: center; inline-size: 40px; block-size: 40px; border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-on-surface) 8%, var(--color-surface)); color: var(--color-on-surface); }\n' +
          '.pt-sxinvite-lock { position: relative; inline-size: 16px; block-size: 12px; margin-block-start: 6px; border-radius: 3px; background: currentColor; }\n' +
          '.pt-sxinvite-lock::before { content: ""; position: absolute; inset-block-end: 100%; inset-inline-start: 3px; inline-size: 10px; block-size: 7px; box-sizing: border-box; border: 2px solid currentColor; border-block-end: 0; border-start-start-radius: 6px; border-start-end-radius: 6px; }\n' +
          '.pt-sxinvite-gtext { display: grid; gap: var(--space-1); min-inline-size: 0; }\n' +
          '.pt-sxinvite-gpick { justify-self: start; max-inline-size: 100%; font-weight: 600; }\n' +
          '.pt-sxinvite-gline { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-sxinvite-foot { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-3); padding-block-start: var(--space-4); border-block-start: 1px solid var(--color-border); }\n' +
          '.pt-sxinvite-copy { min-block-size: 44px; padding-inline: var(--space-4); border: 1px solid var(--color-control-border); border-radius: var(--button-radius); background: var(--color-surface); color: var(--color-accent-text); font: inherit; font-weight: 700; }\n' +
          '.pt-sxinvite-done { min-block-size: 44px; padding-inline: var(--space-6); border: 0; border-radius: var(--button-radius); background: var(--color-primary); color: var(--color-on-primary); font: inherit; font-weight: 700; }\n' +
          '@media (min-width: 768px) {\n  .pt-sxinvite { place-items: start center; padding: var(--space-7) var(--space-6); background: color-mix(in srgb, var(--color-on-surface) 6%, var(--color-background)); }\n  .pt-sxinvite-panel { inline-size: min(560px, 100%); padding: var(--space-6); border: 1px solid var(--color-border); border-radius: var(--radius-lg); box-shadow: var(--shadow-lg); }\n  .pt-sxinvite-add { grid-template-columns: minmax(0, 1fr) auto auto; }\n  .pt-sxinvite-mails { grid-column: auto; }\n}'
      },
      {
        id: 'reader',
        name: both('صفحة القارئ', 'The reader’s page'),
        fit: both(
          'للصفحة التي يفتحها رابط مشترك: نسخة للقراءة فقط بلا حقل كتابة',
          'For the page a shared link opens: a read-only copy with no writing field'
        ),
        layout: both(
          [
            'في الأعلى شريط رفيع بعرض الصفحة بخلفية خفيفة: اسم الخدمة في البداية، ثم شارة «للقراءة فقط» وسطر «نسخة مشتركة · شاركتها سارة العنزي في 3 ديسمبر 2026» (أو بلا اسم إن أُخفي).',
            'ثم عنوان المحادثة بخط كبير، وتحته عدد الرسائل واسم المساعد بخط خافت.',
            'ثم المحادثة للقراءة: رسائل السائل فقاعات في النهاية بلون خفيف من الأساسي، وأجوبة المساعد نصًا كاملًا في البداية بصورة دائرية صغيرة، فيها قوائم وفقرات كما كُتبت؛ لا أزرار تعديل ولا إعادة توليد.',
            'آخر المحادثة سطر خافت بين خطين: «نهاية المحادثة المشتركة»، وأن المرفقات وما كُتب بعد المشاركة لا يظهر.',
            'أسفل الشاشة شريط ثابت فيه سطر «لديك سؤال مثله؟» وزر «ابدأ محادثتك» الأساسي؛ لا حقل كتابة في الصفحة.',
            'من 768px: المحادثة في عمود بعرض أقصاه 720px في الوسط، والشريط السفلي بطاقة عائمة بالعرض نفسه.'
          ],
          [
            'At the top a slim bar across the page on a light tint: the service’s name at the start, then a «Read only» chip and a line «Shared copy · shared by Sara Alenazi on 3 Dec 2026» (or with no name if it was hidden).',
            'Then the conversation’s title in large type, with the message count and the assistant’s name muted under it.',
            'Then the conversation to read: the asker’s messages as bubbles at the end on a light primary tint, the assistant’s answers as full text at the start with a small round picture, with lists and paragraphs as written; no edit or regenerate keys.',
            'The end of the conversation is a muted line between two rules: «End of the shared conversation», and that attachments and anything written after sharing do not show.',
            'The screen’s foot is a fixed bar with the line «Have a question like this?» and the primary «Start your own chat» key; there is no writing field on the page.',
            'From 768px: the conversation in a centred column at most 720px wide, and the foot bar a floating card of the same width.'
          ]
        ),
        tree: h(
          'main.pt-sxreader',
          h(
            'header.pt-sxreader-bar',
            h('a.pt-sxreader-brand', { href: '#' }, both('رائد', 'Raed')),
            h(
              'p.pt-sxreader-shared',
              h('span.pt-sxreader-badge', both('للقراءة فقط', 'Read only')),
              h(
                'span.pt-sxreader-who',
                both(
                  'نسخة مشتركة · شاركتها سارة العنزي في 3 ديسمبر 2026',
                  'Shared copy · shared by Sara Alenazi on 3 Dec 2026'
                )
              )
            )
          ),
          h(
            'article.pt-sxreader-doc',
            h(
              'header.pt-sxreader-head',
              h('h1.pt-sxreader-title', CHAT),
              h('p.pt-sxreader-meta', both('4 رسائل · مع المساعد رائد', '4 messages · with the Raed assistant'))
            ),
            h('ol.pt-sxreader-msgs', MESSAGES.map(message)),
            h(
              'p.pt-sxreader-end',
              both(
                'نهاية المحادثة المشتركة. المرفقات وما كُتب بعد المشاركة لا يظهر هنا.',
                'End of the shared conversation. Attachments and anything written after sharing do not show here.'
              )
            )
          ),
          h(
            'footer.pt-sxreader-cta',
            h('p.pt-sxreader-ask', both('لديك سؤال مثله؟', 'Have a question like this?')),
            h('a.pt-sxreader-start', { href: '#' }, both('ابدأ محادثتك', 'Start your own chat'))
          )
        ),
        css:
          '.pt-sxreader' +
          BASE +
          '.pt-sxreader { display: grid; grid-template-rows: auto 1fr auto; }\n' +
          srCss('pt-sxreader') +
          '.pt-sxreader-bar { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-1) var(--space-3); padding: var(--space-3) var(--space-4); background: color-mix(in srgb, var(--color-primary) 7%, var(--color-surface)); border-block-end: 1px solid var(--color-border); }\n' +
          '.pt-sxreader-brand { font-family: var(--font-heading); font-weight: 700; color: var(--color-accent-text); text-decoration: none; }\n' +
          '.pt-sxreader-shared { display: contents; }\n' +
          '.pt-sxreader-who { flex-basis: 100%; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-sxreader-badge { font-size: var(--font-size-sm); padding-inline: var(--space-2); border: 1px solid var(--color-control-border); border-radius: var(--radius-full); background: var(--color-surface); color: var(--color-on-surface); font-weight: 600; }\n' +
          '.pt-sxreader-doc { display: grid; align-content: start; gap: var(--space-5); padding: var(--space-5) var(--space-4); min-inline-size: 0; }\n' +
          '.pt-sxreader-head { display: grid; gap: var(--space-1); }\n' +
          '.pt-sxreader-title { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-2xl); line-height: 1.3; }\n' +
          '.pt-sxreader-meta { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); font-family: var(--font-numerals); }\n' +
          '.pt-sxreader-msgs { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--space-5); }\n' +
          '.pt-sxreader-me { justify-self: end; max-inline-size: 85%; }\n' +
          '.pt-sxreader-bubble { margin: 0; padding: var(--space-3) var(--space-4); border-radius: var(--radius-lg); border-end-end-radius: var(--radius-sm); background: color-mix(in srgb, var(--color-primary) 14%, var(--color-surface)); }\n' +
          '.pt-sxreader-ai { display: flex; align-items: start; gap: var(--space-3); }\n' +
          '.pt-sxreader-av { flex: none; display: grid; place-items: center; inline-size: 32px; block-size: 32px; border-radius: var(--radius-full); background: var(--color-primary); color: var(--color-on-primary); font-size: var(--font-size-sm); font-weight: 700; }\n' +
          '.pt-sxreader-answer { display: grid; gap: var(--space-2); min-inline-size: 0; }\n' +
          '.pt-sxreader-answer p { margin: 0; }\n' +
          '.pt-sxreader-answer ul { margin: 0; padding-inline-start: var(--space-5); display: grid; gap: var(--space-1); }\n' +
          '.pt-sxreader-end { display: flex; align-items: center; gap: var(--space-3); margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); text-align: center; }\n' +
          '.pt-sxreader-end::before, .pt-sxreader-end::after { content: ""; flex: 1 0 var(--space-5); block-size: 1px; background: var(--color-border); }\n' +
          '.pt-sxreader-cta { position: sticky; inset-block-end: 0; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-2) var(--space-3); padding: var(--space-3) var(--space-4) var(--space-4); background: var(--color-surface); border-block-start: 1px solid var(--color-border); box-shadow: var(--shadow-md); }\n' +
          '.pt-sxreader-ask { margin: 0; font-weight: 600; }\n' +
          '.pt-sxreader-start { display: inline-flex; align-items: center; justify-content: center; min-block-size: 48px; padding-inline: var(--space-5); border-radius: var(--button-radius); background: var(--color-primary); color: var(--color-on-primary); font-weight: 700; text-decoration: none; }\n' +
          '@media (min-width: 768px) {\n  .pt-sxreader-bar { padding-inline: var(--space-6); }\n  .pt-sxreader-who { flex-basis: auto; }\n  .pt-sxreader-doc { grid-template-columns: minmax(0, 720px); justify-content: center; padding: var(--space-7) var(--space-6); }\n  .pt-sxreader-cta { inline-size: min(720px, 100% - var(--space-6) * 2); box-sizing: border-box; justify-self: center; margin-block-end: var(--space-5); padding-block: var(--space-3); padding-inline: var(--space-5) var(--space-3); border: 1px solid var(--color-border); border-radius: var(--radius-full); box-shadow: var(--shadow-lg); }\n}'
      }
    ]
  };
});
