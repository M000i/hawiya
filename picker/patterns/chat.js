/*
 * Pattern «Chat» (catalog plan, phase 3, batch 3, 2026-12-08): people talking to each other inside a product: a
 * community's direct messages and small groups, a marketplace's buyer and seller asking before and after a sale.
 * Three forms: the list beside the open conversation, one conversation with its context (the listing or the order),
 * a filtered inbox. Each form is its markup (a tree that js/core/patterns.js draws and writes out), its CSS in the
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
  var TITLE = both('الرسائل', 'Messages');
  // The people: name, initial, the tint of their round mark.
  var P = {
    reem: [both('ريم الدوسري', 'Reem Aldosari'), both('ر', 'R'), 'a'],
    khalid: [both('خالد المطيري', 'Khalid Almutairi'), both('خ', 'K'), 'b'],
    noura: [both('نورة الشهري', 'Noura Alshehri'), both('ن', 'N'), 'c'],
    fahad: [both('فهد العتيبي', 'Fahad Alotaibi'), both('ف', 'F'), 'b'],
    group: [both('مصوّرو جدة', 'Jeddah photographers'), both('م', 'J'), 'a'],
    abdulrahman: [both('عبدالرحمن الغامدي', 'Abdulrahman Alghamdi'), both('ع', 'A'), 'c']
  };
  // A message's state is a mark and a word, never the colour alone.
  var READ = both('✓✓ قُرئت', '✓✓ Read');
  var SENT = both('✓ أُرسلت', '✓ Sent');
  var SENDING = both('◷ تُرسل', '◷ Sending');
  var TYPING = both('يكتب الآن…', 'typing…');

  function av(c, who) {
    return h('span.' + c + '-av.' + c + '-' + P[who][2], { 'aria-hidden': 'true' }, P[who][1]);
  }
  function avCss(c, size) {
    return (
      '.' +
      c +
      '-av { flex: none; inline-size: ' +
      size +
      'px; block-size: ' +
      size +
      'px; display: grid; place-items: center; border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-primary) 18%, var(--color-surface)); font-weight: 700; }\n' +
      '.' +
      c +
      '-b { background: color-mix(in srgb, var(--color-secondary) 22%, var(--color-surface)); }\n' +
      '.' +
      c +
      '-c { background: color-mix(in srgb, var(--color-success) 20%, var(--color-surface)); }\n'
    );
  }
  function srCss(c) {
    return (
      '.' +
      c +
      '-sr { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }\n'
    );
  }
  // A run of one person's messages: the bubbles, then the time (and, for one's own, the state) once under them.
  function run(c, mine, texts, meta) {
    return h(
      mine ? 'li.' + c + '-out' : 'li.' + c + '-in',
      h('span.' + c + '-sr', mine ? both('أنت:', 'You:') : both('الطرف الآخر:', 'Them:')),
      texts.map(function (t) {
        return Array.isArray(t) ? t : h('p.' + c + '-bubble', t);
      }),
      h('span.' + c + '-meta', meta)
    );
  }
  function day(c, d) {
    return h('li.' + c + '-day', h('span', d));
  }
  // The bubbles, the day separators and the meta line under a run; consecutive bubbles of one person close up.
  function msgCss(c) {
    var s = '.' + c;
    return (
      s +
      '-msgs { list-style: none; margin: 0; padding: var(--space-4); display: flex; flex-direction: column; justify-content: flex-end; gap: var(--space-3); min-inline-size: 0; }\n' +
      s +
      '-day { align-self: center; }\n' +
      s +
      '-day span { display: inline-block; padding: var(--space-1) var(--space-3); border-radius: var(--radius-full); background: var(--color-surface); border: 1px solid var(--color-border); font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
      s +
      '-in, ' +
      s +
      '-out { display: flex; flex-direction: column; gap: 2px; max-inline-size: 82%; min-inline-size: 0; }\n' +
      s +
      '-in { align-self: flex-start; align-items: flex-start; }\n' +
      s +
      '-out { align-self: flex-end; align-items: flex-end; }\n' +
      s +
      '-bubble { margin: 0; padding: var(--space-2) var(--space-3); border-radius: var(--radius-lg); background: var(--color-surface); border: 1px solid var(--color-border); }\n' +
      s +
      '-out ' +
      s +
      '-bubble { background: var(--color-primary); border-color: var(--color-primary); color: var(--color-on-primary); }\n' +
      s +
      '-in ' +
      s +
      '-bubble:not(:last-of-type) { border-end-start-radius: var(--radius-sm); }\n' +
      s +
      '-in ' +
      s +
      '-bubble + ' +
      s +
      '-bubble { border-start-start-radius: var(--radius-sm); }\n' +
      s +
      '-out ' +
      s +
      '-bubble:not(:last-of-type) { border-end-end-radius: var(--radius-sm); }\n' +
      s +
      '-out ' +
      s +
      '-bubble + ' +
      s +
      '-bubble { border-start-end-radius: var(--radius-sm); }\n' +
      s +
      '-meta { padding-inline: var(--space-1); font-family: var(--font-numerals); font-size: var(--font-size-sm); color: var(--color-muted-text); }\n'
    );
  }
  // The composer: attach, a field that grows (Enter sends, Shift+Enter breaks the line), send.
  function composer(c, place) {
    return h(
      'form.' + c + '-compose',
      h(
        'button.' + c + '-attach',
        { type: 'button', 'aria-label': both('إرفاق صورة أو ملف', 'Attach a picture or a file') },
        '+'
      ),
      h(
        'label.' + c + '-field',
        h('span.' + c + '-sr', both('اكتب رسالة', 'Write a message')),
        h('textarea', { rows: '1', placeholder: place })
      ),
      h('button.' + c + '-send', { type: 'submit' }, both('إرسال', 'Send'))
    );
  }
  function composeCss(c) {
    var s = '.' + c;
    return (
      s +
      '-compose { position: sticky; inset-block-end: 0; z-index: 2; display: flex; align-items: flex-end; gap: var(--space-2); padding: var(--space-3) var(--space-4); background: var(--color-surface); border-block-start: 1px solid var(--color-border); box-shadow: 0 var(--space-8) 0 var(--color-surface); }\n' +
      s +
      '-attach { flex: none; inline-size: 44px; block-size: 44px; border: 1px solid var(--color-control-border); border-radius: var(--radius-full); background: var(--color-surface); color: inherit; font: inherit; font-size: var(--font-size-xl); line-height: 1; }\n' +
      s +
      '-field { flex: 1; min-inline-size: 0; display: block; }\n' +
      s +
      '-field textarea { box-sizing: border-box; display: block; inline-size: 100%; min-block-size: 44px; padding: var(--space-2) var(--space-4); border: 1px solid var(--color-control-border); border-radius: var(--input-radius); background: var(--color-background); color: inherit; font: inherit; resize: none; }\n' +
      s +
      '-send { flex: none; min-block-size: 44px; padding-inline: var(--space-4); border: 0; border-radius: var(--button-radius); background: var(--color-primary); color: var(--color-on-primary); font: inherit; font-weight: 700; }\n'
    );
  }
  function headCss(c) {
    var s = '.' + c;
    return (
      s +
      '-head { position: sticky; inset-block-start: 0; z-index: 3; display: flex; align-items: center; gap: var(--space-3); padding: var(--space-2) var(--space-3); background: var(--color-surface); border-block-end: 1px solid var(--color-border); }\n' +
      s +
      '-back, ' +
      s +
      '-menu { flex: none; inline-size: 44px; block-size: 44px; display: grid; place-items: center; border: 0; border-radius: var(--radius-full); background: none; color: inherit; font: inherit; font-size: var(--font-size-xl); text-decoration: none; }\n' +
      s +
      '-who { flex: 1; min-inline-size: 0; display: grid; }\n' +
      s +
      '-who h1, ' +
      s +
      '-who h2 { margin: 0; font-size: var(--font-size-base); font-weight: 700; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\n' +
      s +
      '-who p { margin: 0; display: flex; align-items: center; gap: var(--space-1); font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
      s +
      '-online::before { content: ""; flex: none; inline-size: 8px; block-size: 8px; border-radius: var(--radius-full); background: var(--color-success); }\n'
    );
  }
  var BACK = both('→', '←');
  var ROOT =
    ' { box-sizing: border-box; min-block-size: 100%; display: grid; grid-template-columns: minmax(0, 1fr); background: var(--color-background); color: var(--color-on-surface); font-family: var(--font-body); line-height: var(--line-height); overflow-wrap: anywhere; }\n';

  // The list beside the conversation: who, the last line, when, how many unread.
  var LIST = [
    [
      'reem',
      both('تمام، أشوفك السبت عند الواجهة البحرية', 'Great, see you Saturday at the Corniche'),
      both('9:41 م', '9:41 PM'),
      0,
      true
    ],
    ['group', both('فهد: أرسلت صور جلسة الغروب', 'Fahad: I sent the sunset shots'), both('8:15 م', '8:15 PM'), 4],
    ['khalid', both('هل السعر قابل للتفاوض؟', 'Is the price negotiable?'), both('أمس', 'Yesterday'), 1],
    ['noura', both('شكرًا على الدعوة 🌿', 'Thanks for the invite 🌿'), both('الإثنين', 'Monday'), 0],
    ['abdulrahman', both('أنت: الملف مرفق', 'You: the file is attached'), both('2 ديسمبر', '2 Dec'), 0]
  ];

  return {
    id: 'chat',
    forms: [
      {
        id: 'split',
        name: both('القائمة والمحادثة', 'List and conversation'),
        fit: both(
          'لرسائل مجتمع أو سوق يتنقّل فيها المستخدم بين محادثات كثيرة',
          'For community or marketplace messages where people move between many conversations'
        ),
        layout: both(
          [
            'على الجوال تظهر المحادثة المفتوحة وحدها: رأس ثابت أعلى الشاشة فيه مفتاح الرجوع إلى القائمة، ثم دائرة الشخص بحرفه الأول واسمه وتحته «متصل الآن» بنقطة خضراء أو «يكتب الآن…»، ثم مفتاح «⋯» في النهاية.',
            'تحت الرأس الرسائل من الأسفل إلى الأعلى بفواصل أيام في الوسط («أمس»، «اليوم»)؛ رسائل الطرف الآخر فقاعات فاتحة في جهة البداية، ورسائلك بلون الأساسي في جهة النهاية، والرسائل المتتابعة للشخص نفسه متلاصقة بزوايا أصغر بينها.',
            'تحت كل مجموعة سطر صغير باهت فيه الوقت، ولرسائلك حالتها بعلامة وكلمة: «✓ أُرسلت»، «✓✓ قُرئت»، «◷ تُرسل».',
            'حقل الكتابة ثابت أسفل الشاشة: مفتاح الإرفاق في البداية، ثم الحقل (Enter يرسل وShift+Enter سطر جديد)، ثم «إرسال» بلون الأساسي.',
            'من 768px: قائمة المحادثات عمود في جهة البداية بعرض 320px: العنوان ومفتاح «محادثة جديدة»، حقل بحث، ثم الصفوف (الصورة، الاسم، آخر رسالة في سطر واحد، الوقت، وعدد غير المقروء في دائرة بلون الأساسي)، والمفتوحة بخلفية فاتحة وخط في جهة البداية.',
            'من 768px يختفي مفتاح الرجوع، وتبقى المحادثة بجانب القائمة بالعرض الباقي.'
          ],
          [
            'On a phone the open conversation shows alone: a header that stays at the top with a back key to the list, then the person’s round mark with their initial, their name and under it «Online» with a green dot or «typing…», then a «⋯» key at the end.',
            'Under the header the messages, bottom up, with day separators in the middle («Yesterday», «Today»); the other side’s messages are light bubbles at the start, yours are in the primary colour at the end, and one person’s consecutive messages sit close together with smaller corners between them.',
            'Under each run a small muted line with the time, and for your messages their state as a mark and a word: «✓ Sent», «✓✓ Read», «◷ Sending».',
            'The composer stays at the bottom of the screen: the attach key at the start, then the field (Enter sends, Shift+Enter breaks the line), then «Send» in the primary colour.',
            'From 768px: the conversation list is a column at the start, 320px wide: the title and a «New conversation» key, a search field, then the rows (photo, name, last message on one line, time, and the unread count in a primary-coloured circle), the open one on a light tint with a line at its start.',
            'From 768px the back key goes, and the conversation sits beside the list in the remaining width.'
          ]
        ),
        tree: h(
          'main.pt-csplit',
          h(
            'aside.pt-csplit-list',
            { 'aria-label': both('المحادثات', 'Conversations') },
            h(
              'div.pt-csplit-lhead',
              h('h1', TITLE),
              h('button.pt-csplit-new', { type: 'button' }, both('محادثة جديدة', 'New conversation'))
            ),
            h(
              'label.pt-csplit-search',
              h('span.pt-csplit-sr', both('ابحث في المحادثات', 'Search conversations')),
              h('input', { type: 'search', placeholder: both('ابحث باسم أو رسالة', 'Search by name or message') })
            ),
            h(
              'ul.pt-csplit-rows',
              LIST.map(function (r) {
                return h(
                  'li',
                  h(
                    r[3] ? 'a.pt-csplit-row.pt-csplit-unseen' : 'a.pt-csplit-row',
                    r[4] ? { href: '#', 'aria-current': 'true' } : { href: '#' },
                    av('pt-csplit', r[0]),
                    h('span.pt-csplit-mid', h('b', P[r[0]][0]), h('span', r[1])),
                    h(
                      'span.pt-csplit-end',
                      h('time', r[2]),
                      r[3]
                        ? h(
                            'span.pt-csplit-count',
                            String(r[3]),
                            h('span.pt-csplit-sr', both(' غير مقروءة', ' unread'))
                          )
                        : null
                    )
                  )
                );
              })
            )
          ),
          h(
            'section.pt-csplit-conv',
            { 'aria-label': both('المحادثة مع ريم الدوسري', 'Conversation with Reem Aldosari') },
            h(
              'header.pt-csplit-head',
              h(
                'a.pt-csplit-back',
                { href: '#', 'aria-label': both('رجوع إلى المحادثات', 'Back to conversations') },
                BACK
              ),
              av('pt-csplit', 'reem'),
              h('div.pt-csplit-who', h('h2', P.reem[0]), h('p.pt-csplit-online', both('متصل الآن', 'Online'))),
              h(
                'button.pt-csplit-menu',
                { type: 'button', 'aria-label': both('خيارات المحادثة', 'Conversation options') },
                '⋯'
              )
            ),
            h(
              'ol.pt-csplit-msgs',
              day('pt-csplit', both('أمس', 'Yesterday')),
              run(
                'pt-csplit',
                false,
                [
                  both(
                    'مساء الخير! شفت صورك من جلسة الكورنيش، روعة 👏',
                    'Evening! I saw your Corniche shots, lovely 👏'
                  ),
                  both('تحب نطلع نصوّر مع بعض نهاية الأسبوع؟', 'Fancy a photo walk together this weekend?')
                ],
                both('8:02 م', '8:02 PM')
              ),
              run(
                'pt-csplit',
                true,
                [both('أكيد! السبت يناسبني بعد العصر', 'Sure! Saturday after 4 works for me')],
                [both('8:10 م', '8:10 PM'), both(' · ', ' · '), READ]
              ),
              day('pt-csplit', both('اليوم', 'Today')),
              run(
                'pt-csplit',
                false,
                [
                  both('نلتقي عند الواجهة البحرية الساعة 4:30؟', 'Meet at the waterfront at 4:30?'),
                  both('بجيب العدسة الجديدة 📷', 'I’ll bring the new lens 📷')
                ],
                both('9:38 م', '9:38 PM')
              ),
              run(
                'pt-csplit',
                true,
                [both('تمام، أشوفك السبت عند الواجهة البحرية', 'Great, see you Saturday at the Corniche')],
                [both('9:41 م', '9:41 PM'), both(' · ', ' · '), SENT]
              )
            ),
            composer('pt-csplit', both('اكتب رسالة…', 'Write a message…'))
          )
        ),
        css:
          '.pt-csplit' +
          ROOT +
          srCss('pt-csplit') +
          avCss('pt-csplit', 40) +
          '.pt-csplit-list { display: none; }\n' +
          '.pt-csplit-conv { display: grid; grid-template-rows: auto minmax(0, 1fr) auto; min-inline-size: 0; }\n' +
          headCss('pt-csplit') +
          msgCss('pt-csplit') +
          composeCss('pt-csplit') +
          '@media (min-width: 768px) {\n  .pt-csplit { grid-template-columns: 320px minmax(0, 1fr); }\n  .pt-csplit-list { display: grid; grid-template-rows: auto auto minmax(0, 1fr); align-content: start; gap: var(--space-3); padding-block-start: var(--space-4); background: var(--color-surface); border-inline-end: 1px solid var(--color-border); min-inline-size: 0; }\n  .pt-csplit-lhead { display: flex; align-items: center; justify-content: space-between; gap: var(--space-2); padding-inline: var(--space-4); }\n  .pt-csplit-lhead h1 { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-xl); }\n  .pt-csplit-new { min-block-size: 44px; padding-inline: var(--space-3); border: 1px solid var(--color-control-border); border-radius: var(--button-radius); background: var(--color-surface); color: inherit; font: inherit; font-size: var(--font-size-sm); font-weight: 600; }\n  .pt-csplit-search { padding-inline: var(--space-4); }\n  .pt-csplit-search input { box-sizing: border-box; inline-size: 100%; min-block-size: 44px; padding-inline: var(--space-4); border: 1px solid var(--color-control-border); border-radius: var(--input-radius); background: var(--color-background); color: inherit; font: inherit; }\n  .pt-csplit-rows { list-style: none; margin: 0; padding: 0; }\n  .pt-csplit-row { display: flex; align-items: center; gap: var(--space-3); padding: var(--space-3) var(--space-4); border-inline-start: 3px solid transparent; color: inherit; text-decoration: none; }\n  .pt-csplit-row[aria-current="true"] { background: color-mix(in srgb, var(--color-primary) 10%, var(--color-surface)); border-inline-start-color: var(--color-primary); }\n  .pt-csplit-mid { flex: 1; min-inline-size: 0; display: grid; }\n  .pt-csplit-mid b, .pt-csplit-mid span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\n  .pt-csplit-mid b { font-weight: 600; }\n  .pt-csplit-mid span { font-size: var(--font-size-sm); color: var(--color-muted-text); }\n  .pt-csplit-unseen .pt-csplit-mid b { font-weight: 800; }\n  .pt-csplit-unseen .pt-csplit-mid span { color: var(--color-on-surface); }\n  .pt-csplit-end { flex: none; display: grid; justify-items: end; gap: var(--space-1); }\n  .pt-csplit-end time { font-family: var(--font-numerals); font-size: var(--font-size-sm); color: var(--color-muted-text); }\n  .pt-csplit-count { min-inline-size: 22px; block-size: 22px; padding-inline: var(--space-1); box-sizing: border-box; display: grid; place-items: center; border-radius: var(--radius-full); background: var(--color-primary); color: var(--color-on-primary); font-family: var(--font-numerals); font-size: var(--font-size-sm); font-weight: 700; line-height: 1; }\n  .pt-csplit-back { display: none; }\n  .pt-csplit-head { padding-inline: var(--space-5); }\n  .pt-csplit-msgs { padding: var(--space-5); }\n  .pt-csplit-in, .pt-csplit-out { max-inline-size: 70%; }\n  .pt-csplit-compose { padding-inline: var(--space-5); }\n}'
      },
      {
        id: 'thread',
        name: both('محادثة مع سياقها', 'Conversation with its context'),
        fit: both(
          'لمحادثة بائع ومشترٍ حول عرض أو طلب، تبقى دليلًا عند النزاع',
          'For a buyer and seller talking about a listing or an order, kept as evidence in a dispute'
        ),
        layout: both(
          [
            'رأس ثابت أعلى الشاشة: مفتاح الرجوع، دائرة الطرف الآخر واسمه وتحته دوره وسرعة ردّه، ثم مفتاح «⋯» فيه «حظر» و«إبلاغ».',
            'تحته بطاقة السياق مثبّتة لا تتمرر: صورة العرض مربعة صغيرة، اسمه وسعره بأرقام عريضة وحالته بكلمة («متوفر»)، ورابط «عرض الإعلان» في النهاية؛ وفي محادثة طلب: رقم الطلب وحالته مكانها.',
            'ثم الرسائل بفواصل الأيام والرسائل المتتابعة مجمّعة؛ الصورة المرسلة فقاعة فيها الصورة ووصفها؛ وتحت رسائلك حالتها بعلامة وكلمة («✓ أُرسلت»، «✓✓ قُرئت»، «◷ تُرسل» والرسالة باهتة حتى تصل).',
            'فوق حقل الكتابة سطر تنبيه أمان هادئ بلون التحذير وعلامة «!»: الدفع خارج المنصة لا تشمله حماية المشتري؛ ثم شرائح ردود سريعة للبائع تلتفّ على أكثر من سطر.',
            'حقل الكتابة ثابت أسفل الشاشة: الإرفاق، الحقل، «إرسال».',
            'من 768px: كل ذلك عمود واحد في الوسط بعرض أقصاه 760px بإطار جانبي رفيع، والفقاعات أضيق (70% من العمود).'
          ],
          [
            'A header that stays at the top: the back key, the other side’s round mark and name with their role and reply speed under it, then a «⋯» key holding «Block» and «Report».',
            'Under it the context card, pinned so it does not scroll away: a small square picture of the listing, its name, its price in bold numerals and its state as a word («Available»), and a «View listing» link at the end; in an order conversation, the order number and its status take its place.',
            'Then the messages under day separators, one person’s run grouped; a sent picture is a bubble holding the picture and its caption; under your messages their state as a mark and a word («✓ Sent», «✓✓ Read», «◷ Sending» with the message faded until it arrives).',
            'Above the composer a calm safety line in the warning colour with a «!» mark: paying outside the platform is not covered by buyer protection; then quick-reply chips for the seller that wrap onto more lines.',
            'The composer stays at the bottom of the screen: attach, the field, «Send».',
            'From 768px: all of it is one centred column at most 760px wide with thin side borders, and the bubbles narrower (70% of the column).'
          ]
        ),
        tree: h(
          'main.pt-cthread',
          h(
            'div.pt-cthread-col',
            h(
              'div.pt-cthread-pin',
              h(
                'header.pt-cthread-head',
                h('a.pt-cthread-back', { href: '#', 'aria-label': both('رجوع إلى الرسائل', 'Back to messages') }, BACK),
                av('pt-cthread', 'khalid'),
                h(
                  'div.pt-cthread-who',
                  h('h1', P.khalid[0]),
                  h('p', both('مشترٍ · يرد عادة خلال ساعة', 'Buyer · usually replies within an hour'))
                ),
                h(
                  'button.pt-cthread-menu',
                  { type: 'button', 'aria-label': both('المزيد: حظر أو إبلاغ', 'More: block or report') },
                  '⋯'
                )
              ),
              h(
                'aside.pt-cthread-ctx',
                { 'aria-label': both('العرض الذي تدور حوله المحادثة', 'The listing this conversation is about') },
                h('span.pt-cthread-pic', { role: 'img', 'aria-label': both('صورة العرض', 'Listing picture') }),
                h(
                  'div.pt-cthread-item',
                  h('b', both('آيفون 15 برو، 256GB، تيتانيوم أزرق', 'iPhone 15 Pro, 256GB, Blue Titanium')),
                  h(
                    'span',
                    h('strong.pt-cthread-price', both('3,450 ر.س', 'SAR 3,450')),
                    h('span.pt-cthread-avail', both('متوفر', 'Available'))
                  )
                ),
                h('a.pt-cthread-view', { href: '#' }, both('عرض الإعلان', 'View listing'))
              )
            ),
            h(
              'ol.pt-cthread-msgs',
              day('pt-cthread', both('أمس', 'Yesterday')),
              run(
                'pt-cthread',
                false,
                [
                  both('السلام عليكم، الجهاز ما زال متوفرًا؟', 'Hello, is the phone still available?'),
                  both('وكم صحة البطارية؟', 'And what’s the battery health?')
                ],
                both('9:12 م', '9:12 PM')
              ),
              run(
                'pt-cthread',
                true,
                [
                  both('وعليكم السلام، نعم متوفر 👍', 'Hi, yes it’s available 👍'),
                  h(
                    'figure.pt-cthread-photo',
                    h('span.pt-cthread-shot', {
                      role: 'img',
                      'aria-label': both('لقطة شاشة صحة البطارية', 'Battery health screenshot')
                    }),
                    h('figcaption', both('صحة البطارية 96%', 'Battery health 96%'))
                  )
                ],
                [both('9:20 م', '9:20 PM'), both(' · ', ' · '), READ]
              ),
              day('pt-cthread', both('اليوم', 'Today')),
              run(
                'pt-cthread',
                false,
                [both('ممتاز. أقدر أستلمه اليوم من حي الروضة؟', 'Great. Can I pick it up today in Al Rawdah?')],
                both('10:05 ص', '10:05 AM')
              ),
              h(
                'li.pt-cthread-out.pt-cthread-pending',
                h('span.pt-cthread-sr', both('أنت:', 'You:')),
                h('p.pt-cthread-bubble', both('أكيد، بعد المغرب يناسبك؟', 'Sure, does after sunset suit you?')),
                h('span.pt-cthread-meta', both('10:07 ص', '10:07 AM'), both(' · ', ' · '), SENDING)
              )
            ),
            h(
              'div.pt-cthread-foot',
              h(
                'p.pt-cthread-safety',
                { role: 'note' },
                h('span.pt-cthread-warn', { 'aria-hidden': 'true' }, '!'),
                h(
                  'span',
                  both(
                    'ادفع داخل المنصة؛ الدفع خارجها أو بتحويل لرقم جوال لا تشمله حماية المشتري.',
                    'Pay inside the platform; payment outside it or by transfer to a mobile number is not covered by buyer protection.'
                  )
                )
              ),
              h(
                'div.pt-cthread-quick',
                { role: 'group', 'aria-label': both('ردود سريعة', 'Quick replies') },
                [
                  both('نعم، متوفر', 'Yes, available'),
                  both('يُشحن غدًا', 'Ships tomorrow'),
                  both('السعر نهائي', 'The price is final'),
                  both('متى يناسبك الاستلام؟', 'When suits you to collect?')
                ].map(function (q) {
                  return h('button.pt-cthread-chip', { type: 'button' }, q);
                })
              )
            ),
            composer('pt-cthread', both('اكتب ردّك…', 'Write your reply…'))
          )
        ),
        css:
          '.pt-cthread' +
          ROOT +
          srCss('pt-cthread') +
          avCss('pt-cthread', 40) +
          '.pt-cthread-col { display: grid; grid-template-rows: auto minmax(0, 1fr) auto auto; min-inline-size: 0; background: var(--color-background); }\n' +
          '.pt-cthread-pin { position: sticky; inset-block-start: 0; z-index: 3; }\n' +
          headCss('pt-cthread') +
          '.pt-cthread-head { position: static; }\n' +
          '.pt-cthread-ctx { display: flex; align-items: center; gap: var(--space-3); padding: var(--space-2) var(--space-4); background: color-mix(in srgb, var(--color-primary) 6%, var(--color-surface)); border-block-end: 1px solid var(--color-border); }\n' +
          '.pt-cthread-pic { flex: none; inline-size: 48px; block-size: 48px; border-radius: var(--radius-md); background: linear-gradient(135deg, var(--color-primary-200), var(--color-secondary-200)); }\n' +
          '.pt-cthread-item { flex: 1; min-inline-size: 0; display: grid; gap: 2px; }\n' +
          '.pt-cthread-item b { font-size: var(--font-size-sm); font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\n' +
          '.pt-cthread-item > span { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); }\n' +
          '.pt-cthread-price { font-family: var(--font-numerals); font-weight: 800; }\n' +
          '.pt-cthread-avail { display: inline-flex; align-items: center; gap: var(--space-1); font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-cthread-avail::before { content: ""; inline-size: 8px; block-size: 8px; border-radius: var(--radius-full); background: var(--color-success); }\n' +
          '.pt-cthread-view { flex: none; font-size: var(--font-size-sm); font-weight: 600; color: var(--color-accent-text); }\n' +
          msgCss('pt-cthread') +
          '.pt-cthread-photo { margin: 0; display: grid; gap: var(--space-1); padding: var(--space-1); border-radius: var(--radius-lg); background: var(--color-primary); color: var(--color-on-primary); font-size: var(--font-size-sm); }\n' +
          '.pt-cthread-shot { display: block; inline-size: 150px; max-inline-size: 100%; aspect-ratio: 4 / 3; border-radius: var(--radius-md); background: linear-gradient(160deg, var(--color-neutral-100), var(--color-neutral-300)); }\n' +
          '.pt-cthread-photo figcaption { padding: 0 var(--space-2) var(--space-1); }\n' +
          '.pt-cthread-pending .pt-cthread-bubble { opacity: 0.6; }\n' +
          '.pt-cthread-foot { display: grid; gap: var(--space-2); padding-block-end: var(--space-3); }\n' +
          '.pt-cthread-safety { display: flex; align-items: flex-start; gap: var(--space-2); margin: 0 var(--space-4); padding: var(--space-2) var(--space-3); border-radius: var(--radius-md); background: color-mix(in srgb, var(--color-warning) 14%, var(--color-surface)); font-size: var(--font-size-sm); }\n' +
          '.pt-cthread-warn { flex: none; inline-size: 20px; block-size: 20px; display: grid; place-items: center; border-radius: var(--radius-full); background: var(--color-warning); color: var(--color-on-surface); font-weight: 800; line-height: 1; }\n' +
          '.pt-cthread-quick { display: flex; flex-wrap: wrap; gap: var(--space-2); padding-inline: var(--space-4); }\n' +
          '.pt-cthread-chip { min-block-size: 36px; padding-inline: var(--space-3); border: 1px solid var(--color-control-border); border-radius: var(--radius-full); background: var(--color-surface); color: var(--color-accent-text); font: inherit; font-size: var(--font-size-sm); font-weight: 600; }\n' +
          composeCss('pt-cthread') +
          '@media (min-width: 768px) {\n  .pt-cthread { grid-template-columns: minmax(0, 760px); justify-content: center; background: color-mix(in srgb, var(--color-on-surface) 3%, var(--color-background)); }\n  .pt-cthread-col { border-inline: 1px solid var(--color-border); }\n  .pt-cthread-head, .pt-cthread-ctx { padding-inline: var(--space-5); }\n  .pt-cthread-msgs { padding: var(--space-5); }\n  .pt-cthread-in, .pt-cthread-out { max-inline-size: 70%; }\n  .pt-cthread-safety { margin-inline: var(--space-5); }\n  .pt-cthread-quick, .pt-cthread-compose { padding-inline: var(--space-5); }\n}'
      },
      {
        id: 'inbox',
        name: both('صندوق بتصفية', 'Filtered inbox'),
        fit: both(
          'لمن تصله رسائل كثيرة من مشترين وبائعين أو مجموعات ويحتاج أن يفرزها',
          'For someone who gets many messages from buyers and sellers or groups and needs to sort them'
        ),
        layout: both(
          [
            'في الأعلى: العنوان ومفتاح «محادثة جديدة» في النهاية، ثم حقل بحث بعرض الشاشة.',
            'ثم شرائح التصفية (الكل، غير المقروءة، المشترون، البائعون، الطلبات؛ وفي مجتمع: المجموعات) وعدد بجانب بعضها، تلتفّ على أكثر من سطر، والمختارة بلون الأساسي.',
            'ثم «المثبّتة» أولًا ثم «كل المحادثات»، لكل منهما عنوان صغير باهت؛ الصفوف في بطاقة واحدة يفصلها خط رفيع: الصورة بنقطة خضراء لمن هو متصل، الاسم، آخر رسالة في سطر واحد أو «يكتب الآن…» بلون مميز وخط أعرض، الوقت، وعدد غير المقروء في دائرة.',
            'المحادثة المكتومة عليها كلمة «مكتومة» صغيرة باهتة، والمثبّتة شارة صغيرة «مثبّتة» بجانب الاسم؛ غير المقروءة اسمها أعرض.',
            '«الطلبات» قائمة منفصلة لرسائل من لا تتابعهم، يقبلها المستخدم أو يرفضها.',
            'من 768px: الصفوف في عمود والمحادثة المختارة (بخلفية فاتحة) تظهر في عمود جانبي بعرض 360px في جهة النهاية: اسمها، آخر رسائلها، ومفتاح «فتح المحادثة».'
          ],
          [
            'At the top: the title and a «New conversation» key at the end, then a full-width search field.',
            'Then the filter chips (All, Unread, Buyers, Sellers, Requests; in a community: Groups) with a count beside some, wrapping onto more lines, the chosen one in the primary colour.',
            'Then «Pinned» first and «All conversations» after it, each with a small muted heading; the rows in one card split by thin lines: the photo with a green dot for someone online, the name, the last message on one line or «typing…» in an accent colour and a heavier weight, the time, and the unread count in a circle.',
            'A muted conversation carries a small muted word «Muted», a pinned one a small «Pinned» badge beside the name; unread ones have a bolder name.',
            '«Requests» is a list of its own for messages from people you do not follow, to accept or decline.',
            'From 768px: the rows in one column and the selected conversation (on a light tint) shows in a 360px side column at the end: its name, its latest messages and an «Open conversation» key.'
          ]
        ),
        tree: h(
          'main.pt-cinbox',
          h(
            'header.pt-cinbox-head',
            h('h1', TITLE),
            h('button.pt-cinbox-new', { type: 'button' }, both('محادثة جديدة', 'New conversation'))
          ),
          h(
            'label.pt-cinbox-search',
            h('span.pt-cinbox-sr', both('ابحث في الرسائل', 'Search messages')),
            h('input', {
              type: 'search',
              placeholder: both('ابحث باسم أو عرض أو رسالة', 'Search by name, listing or message')
            })
          ),
          h(
            'div.pt-cinbox-filters',
            { role: 'group', 'aria-label': both('تصفية المحادثات', 'Filter conversations') },
            [
              [both('الكل', 'All'), '24'],
              [both('غير المقروءة', 'Unread'), '3'],
              [both('المشترون', 'Buyers'), null],
              [both('البائعون', 'Sellers'), null],
              [both('الطلبات', 'Requests'), '2']
            ].map(function (f, i) {
              return h(
                'button.pt-cinbox-filter',
                { type: 'button', 'aria-pressed': i ? 'false' : 'true' },
                h('span', f[0]),
                f[1] ? h('span.pt-cinbox-n', f[1]) : null
              );
            })
          ),
          h(
            'div.pt-cinbox-main',
            h(
              'div.pt-cinbox-lists',
              [
                [
                  both('المثبّتة', 'Pinned'),
                  [
                    [
                      'khalid',
                      both('هل السعر قابل للتفاوض؟', 'Is the price negotiable?'),
                      both('10:05 ص', '10:05 AM'),
                      2,
                      { pin: 1, on: 1, cur: 1 }
                    ],
                    ['group', TYPING, both('9:58 ص', '9:58 AM'), 0, { pin: 1, typing: 1 }]
                  ]
                ],
                [
                  both('كل المحادثات', 'All conversations'),
                  [
                    [
                      'reem',
                      both('أرسلت لك رابط العرض', 'I sent you the listing link'),
                      both('أمس', 'Yesterday'),
                      1,
                      { on: 1 }
                    ],
                    [
                      'fahad',
                      both('أنت: تم الشحن مع سمسا', 'You: shipped with SMSA'),
                      both('الإثنين', 'Monday'),
                      0,
                      {}
                    ],
                    [
                      'noura',
                      both('شكرًا، وصلت الطلبية سليمة', 'Thanks, the order arrived safely'),
                      both('3 ديسمبر', '3 Dec'),
                      0,
                      { mute: 1 }
                    ],
                    [
                      'abdulrahman',
                      both('هل يوجد مقاس أكبر؟', 'Is there a larger size?'),
                      both('1 ديسمبر', '1 Dec'),
                      0,
                      {}
                    ]
                  ]
                ]
              ].map(function (g) {
                return h(
                  'section.pt-cinbox-group',
                  h('h2', g[0]),
                  h(
                    'ul.pt-cinbox-rows',
                    g[1].map(function (r) {
                      var o = r[4];
                      var cls = 'a.pt-cinbox-row' + (r[3] ? '.pt-cinbox-unseen' : '');
                      return h(
                        'li',
                        h(
                          cls,
                          o.cur ? { href: '#', 'aria-current': 'true' } : { href: '#' },
                          h(
                            'span.pt-cinbox-pic',
                            av('pt-cinbox', r[0]),
                            o.on ? h('span.pt-cinbox-on', { role: 'img', 'aria-label': both('متصل', 'Online') }) : null
                          ),
                          h(
                            'span.pt-cinbox-mid',
                            h(
                              'span.pt-cinbox-name',
                              h('b', P[r[0]][0]),
                              o.pin ? h('span.pt-cinbox-pin', both('مثبّتة', 'Pinned')) : null
                            ),
                            h(o.typing ? 'span.pt-cinbox-last.pt-cinbox-typing' : 'span.pt-cinbox-last', r[1])
                          ),
                          h(
                            'span.pt-cinbox-end',
                            h('time', r[2]),
                            r[3]
                              ? h(
                                  'span.pt-cinbox-count',
                                  String(r[3]),
                                  h('span.pt-cinbox-sr', both(' غير مقروءة', ' unread'))
                                )
                              : o.mute
                                ? h('span.pt-cinbox-mute', both('مكتومة', 'Muted'))
                                : null
                          )
                        )
                      );
                    })
                  )
                );
              })
            ),
            h(
              'aside.pt-cinbox-peek',
              { 'aria-label': both('معاينة المحادثة المختارة', 'Preview of the selected conversation') },
              h(
                'div.pt-cinbox-phead',
                av('pt-cinbox', 'khalid'),
                h('div', h('h2', P.khalid[0]), h('p', both('آيفون 15 برو · 3,450 ر.س', 'iPhone 15 Pro · SAR 3,450')))
              ),
              h(
                'ol.pt-cinbox-msgs',
                run(
                  'pt-cinbox',
                  false,
                  [both('السلام عليكم، الجهاز ما زال متوفرًا؟', 'Hello, is the phone still available?')],
                  both('9:12 م', '9:12 PM')
                ),
                run(
                  'pt-cinbox',
                  true,
                  [both('نعم متوفر 👍', 'Yes, it’s available 👍')],
                  [both('9:20 م', '9:20 PM'), both(' · ', ' · '), READ]
                ),
                run(
                  'pt-cinbox',
                  false,
                  [
                    both('هل السعر قابل للتفاوض؟', 'Is the price negotiable?'),
                    both('أقدر أستلمه اليوم', 'I can collect it today')
                  ],
                  both('10:05 ص', '10:05 AM')
                )
              ),
              h('a.pt-cinbox-open', { href: '#' }, both('فتح المحادثة', 'Open conversation'))
            )
          )
        ),
        css:
          '.pt-cinbox' +
          ROOT +
          '.pt-cinbox { align-content: start; gap: var(--space-4); padding: var(--space-4); }\n' +
          srCss('pt-cinbox') +
          avCss('pt-cinbox', 44) +
          '.pt-cinbox-head { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); }\n' +
          '.pt-cinbox-head h1 { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-xl); }\n' +
          '.pt-cinbox-new { flex: none; min-block-size: 44px; padding-inline: var(--space-4); border: 0; border-radius: var(--button-radius); background: var(--color-primary); color: var(--color-on-primary); font: inherit; font-size: var(--font-size-sm); font-weight: 700; }\n' +
          '.pt-cinbox-search input { box-sizing: border-box; inline-size: 100%; min-block-size: 44px; padding-inline: var(--space-4); border: 1px solid var(--color-control-border); border-radius: var(--input-radius); background: var(--color-surface); color: inherit; font: inherit; }\n' +
          '.pt-cinbox-filters { display: flex; flex-wrap: wrap; gap: var(--space-2); }\n' +
          '.pt-cinbox-filter { flex: none; display: inline-flex; align-items: center; gap: var(--space-2); min-block-size: 40px; padding-inline: var(--space-3); border: 1px solid var(--color-border); border-radius: var(--radius-full); background: var(--color-surface); color: inherit; font: inherit; font-size: var(--font-size-sm); }\n' +
          '.pt-cinbox-filter[aria-pressed="true"] { background: var(--color-primary); border-color: var(--color-primary); color: var(--color-on-primary); font-weight: 600; }\n' +
          '.pt-cinbox-n { font-family: var(--font-numerals); opacity: 0.75; }\n' +
          '.pt-cinbox-main { display: grid; gap: var(--space-4); min-inline-size: 0; }\n' +
          '.pt-cinbox-lists { display: grid; gap: var(--space-4); align-content: start; min-inline-size: 0; }\n' +
          '.pt-cinbox-group { display: grid; gap: var(--space-2); }\n' +
          '.pt-cinbox-group h2 { margin: 0; font-size: var(--font-size-sm); font-weight: 600; color: var(--color-muted-text); }\n' +
          '.pt-cinbox-rows { list-style: none; margin: 0; padding: 0; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); overflow: hidden; }\n' +
          '.pt-cinbox-rows li + li { border-block-start: 1px solid var(--color-border); }\n' +
          '.pt-cinbox-row { display: flex; align-items: center; gap: var(--space-3); padding: var(--space-3) var(--space-4); color: inherit; text-decoration: none; }\n' +
          '.pt-cinbox-row[aria-current="true"] { background: color-mix(in srgb, var(--color-primary) 10%, var(--color-surface)); }\n' +
          '.pt-cinbox-pic { position: relative; flex: none; }\n' +
          '.pt-cinbox-on { position: absolute; inset-block-end: 0; inset-inline-end: 0; inline-size: 12px; block-size: 12px; border-radius: var(--radius-full); background: var(--color-success); border: 2px solid var(--color-surface); }\n' +
          '.pt-cinbox-mid { flex: 1; min-inline-size: 0; display: grid; }\n' +
          '.pt-cinbox-name { display: flex; align-items: center; gap: var(--space-1); min-inline-size: 0; }\n' +
          '.pt-cinbox-name b, .pt-cinbox-last { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\n' +
          '.pt-cinbox-name b { font-weight: 600; }\n' +
          '.pt-cinbox-pin { flex: none; padding-inline: var(--space-2); border-radius: var(--radius-full); border: 1px solid var(--color-border); color: var(--color-muted-text); font-size: var(--font-size-sm); font-weight: 400; }\n' +
          '.pt-cinbox-last { font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-cinbox-typing { color: var(--color-accent-text); font-weight: 600; }\n' +
          '.pt-cinbox-unseen .pt-cinbox-name b { font-weight: 800; }\n' +
          '.pt-cinbox-unseen .pt-cinbox-last { color: var(--color-on-surface); }\n' +
          '.pt-cinbox-end { flex: none; display: grid; justify-items: end; gap: var(--space-1); }\n' +
          '.pt-cinbox-end time { font-family: var(--font-numerals); font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-cinbox-count { min-inline-size: 22px; block-size: 22px; padding-inline: var(--space-1); box-sizing: border-box; display: grid; place-items: center; border-radius: var(--radius-full); background: var(--color-primary); color: var(--color-on-primary); font-family: var(--font-numerals); font-size: var(--font-size-sm); font-weight: 700; line-height: 1; }\n' +
          '.pt-cinbox-mute { font-size: var(--font-size-sm); color: var(--color-muted-text); white-space: nowrap; }\n' +
          '.pt-cinbox-peek { display: none; }\n' +
          '@media (min-width: 768px) {\n  .pt-cinbox { padding: var(--space-6); }\n  .pt-cinbox-head h1 { font-size: var(--font-size-2xl); }\n  .pt-cinbox-main { grid-template-columns: minmax(0, 1fr) 360px; gap: var(--space-5); align-items: start; }\n  .pt-cinbox-peek { position: sticky; inset-block-start: var(--space-6); display: grid; gap: var(--space-3); padding: var(--space-4); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }\n  .pt-cinbox-phead { display: flex; align-items: center; gap: var(--space-3); padding-block-end: var(--space-3); border-block-end: 1px solid var(--color-border); }\n  .pt-cinbox-phead div { min-inline-size: 0; }\n  .pt-cinbox-phead h2 { margin: 0; font-size: var(--font-size-base); }\n  .pt-cinbox-phead p { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); font-family: var(--font-numerals); }\n  .pt-cinbox-msgs { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: var(--space-3); }\n  .pt-cinbox-in, .pt-cinbox-out { display: flex; flex-direction: column; gap: 2px; max-inline-size: 85%; }\n  .pt-cinbox-in { align-self: flex-start; align-items: flex-start; }\n  .pt-cinbox-out { align-self: flex-end; align-items: flex-end; }\n  .pt-cinbox-bubble { margin: 0; padding: var(--space-2) var(--space-3); border-radius: var(--radius-lg); background: var(--color-background); border: 1px solid var(--color-border); font-size: var(--font-size-sm); }\n  .pt-cinbox-out .pt-cinbox-bubble { background: var(--color-primary); border-color: var(--color-primary); color: var(--color-on-primary); }\n  .pt-cinbox-meta { font-family: var(--font-numerals); font-size: var(--font-size-sm); color: var(--color-muted-text); }\n  .pt-cinbox-open { display: grid; place-items: center; min-block-size: 44px; border-radius: var(--button-radius); background: var(--color-primary); color: var(--color-on-primary); font-weight: 700; text-decoration: none; }\n}'
      }
    ]
  };
});
