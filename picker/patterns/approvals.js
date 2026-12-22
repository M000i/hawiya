/*
 * Pattern «Approvals queue» (catalog plan, phase 3, batch 4, 2026-12-08): where someone decides on what others asked
 * for or reported, one by one or several at once: a manager's leave and letter requests, a community's reported
 * posts. Three forms: an inbox with a side panel, full cards with their actions, compact rows decided in a batch. Each
 * form is its markup (a tree that js/core/patterns.js draws and writes out), its CSS in the identity's variables and
 * its layout in words. Small screens first; the second layout starts at 768px.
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
    ' { box-sizing: border-box; min-block-size: 100%; display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: var(--space-4); padding: var(--space-4); background: var(--color-background); color: var(--color-on-surface); font-family: var(--font-body); line-height: var(--line-height); overflow-wrap: anywhere; }\n';
  function srCss(c) {
    return (
      '.' +
      c +
      '-sr { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }\n'
    );
  }
  var P = {
    noura: [both('نورة القحطاني', 'Noura Alqahtani'), both('ن', 'N'), 'primary'],
    fahad: [both('فهد العتيبي', 'Fahad Alotaibi'), both('ف', 'F'), 'secondary'],
    sara: [both('سارة الغامدي', 'Sara Alghamdi'), both('س', 'S'), 'neutral'],
    majed: [both('ماجد الزهراني', 'Majed Alzahrani'), both('م', 'M'), 'secondary'],
    reem: [both('ريم الشهري', 'Reem Alshehri'), both('ر', 'R'), 'primary'],
    turki: [both('تركي العنزي', 'Turki Alanazi'), both('ت', 'T'), 'neutral'],
    sultan: [both('سلطان الدوسري', 'Sultan Aldosari'), both('س', 'S'), 'secondary'],
    deals: [both('عروض المملكة', 'Kingdom Deals'), both('ع', 'K'), 'neutral'],
    hind: [both('هند العمري', 'Hind Alamri'), both('ه', 'H'), 'primary']
  };
  function face(c, who) {
    var p = P[who];
    return h('span.' + c + '-face.' + c + '-tint-' + p[2], { role: 'img', 'aria-label': p[0] }, p[1]);
  }
  function faceCss(c, size) {
    return (
      '.' +
      c +
      '-face { flex: none; display: inline-grid; place-items: center; inline-size: ' +
      size +
      'px; block-size: ' +
      size +
      'px; border-radius: var(--radius-full); font-weight: 700; line-height: 1; }\n' +
      '.' +
      c +
      '-tint-primary { background: var(--color-primary-100); color: var(--color-primary-900); }\n' +
      '.' +
      c +
      '-tint-secondary { background: var(--color-secondary-100); color: var(--color-secondary-900); }\n' +
      '.' +
      c +
      '-tint-neutral { background: var(--color-neutral-200); color: var(--color-neutral-900); }\n'
    );
  }
  function chipCss(c) {
    return (
      '.' +
      c +
      '-chips { display: flex; flex-wrap: wrap; gap: var(--space-2); }\n' +
      '.' +
      c +
      '-chip { display: inline-flex; align-items: center; gap: var(--space-1); min-block-size: 36px; padding-inline: var(--space-3); border: 1px solid var(--color-border); border-radius: var(--radius-full); background: var(--color-surface); color: var(--color-on-surface); font: inherit; font-size: var(--font-size-sm); }\n' +
      '.' +
      c +
      '-chip b { font-family: var(--font-numerals); font-weight: 600; color: var(--color-muted-text); }\n' +
      '.' +
      c +
      '-chip[aria-pressed="true"] { border-color: var(--color-primary); background: var(--color-primary); color: var(--color-on-primary); font-weight: 700; }\n' +
      '.' +
      c +
      '-chip[aria-pressed="true"] b { color: inherit; }\n'
    );
  }

  /* ---------- the inbox with a side panel: a manager's requests ---------- */
  var REQS = [
    {
      who: 'noura',
      type: both('إجازة سنوية', 'Annual leave'),
      what: both('5 أيام · 14–18 ديسمبر', '5 days · 14–18 Dec'),
      waited: both('ينتظر 4 أيام', 'Waiting 4 days'),
      old: true,
      on: true
    },
    {
      who: 'fahad',
      type: both('تصحيح حضور', 'Attendance correction'),
      what: both('بصمة خروج 3 ديسمبر', 'Missing check-out, 3 Dec'),
      waited: both('ينتظر 3 أيام', 'Waiting 3 days'),
      old: true,
      by: both('بالتفويض من عبدالله المطيري', 'Delegated by Abdullah Almutairi')
    },
    {
      who: 'sara',
      type: both('إجازة مرضية', 'Sick leave'),
      what: both('يومان · 6–7 ديسمبر', '2 days · 6–7 Dec'),
      waited: both('ينتظر يومين', 'Waiting 2 days')
    },
    {
      who: 'majed',
      type: both('خطاب', 'Letter'),
      what: both('تعريف بالراتب موجّه إلى البنك', 'Salary letter to a bank'),
      waited: both('ينتظر يومًا', 'Waiting 1 day')
    },
    {
      who: 'reem',
      type: both('مستند', 'Document'),
      what: both('تحديث صورة الهوية الوطنية', 'National ID copy update'),
      waited: both('منذ 3 ساعات', '3 hours ago'),
      by: both('بالتفويض من عبدالله المطيري', 'Delegated by Abdullah Almutairi')
    }
  ];
  var TYPES = [
    [both('الكل', 'All'), 5],
    [both('إجازة', 'Leave'), 2],
    [both('تصحيح حضور', 'Attendance'), 1],
    [both('خطاب', 'Letter'), 1],
    [both('مستند', 'Document'), 1]
  ];
  function apsplitItem(r) {
    return h(
      'li',
      h(
        r.on ? 'a.pt-apsplit-item.pt-apsplit-on' : 'a.pt-apsplit-item',
        r.on ? { href: '#', 'aria-current': 'true' } : { href: '#' },
        face('pt-apsplit', r.who),
        h(
          'span.pt-apsplit-text',
          h('span.pt-apsplit-name', P[r.who][0]),
          h('span.pt-apsplit-what', h('b', r.type), ' · ', r.what),
          r.by ? h('span.pt-apsplit-by', r.by) : null
        ),
        h(r.old ? 'span.pt-apsplit-wait.pt-apsplit-old' : 'span.pt-apsplit-wait', r.waited)
      )
    );
  }

  /* ---------- full cards: a community's reported posts ---------- */
  var REPORTS = [
    {
      who: 'sultan',
      handle: '@sultan_lens',
      text: both(
        'صورك ما تصلح حتى للواتساب، اترك التصوير لأهله وارتاح.',
        'Your photos are not fit even for a group chat. Leave photography to people who can do it.'
      ),
      on: both('تعليق على «غروب في حافة العالم»', 'A comment on «Sunset at the Edge of the World»'),
      reason: both('إساءة أو تنمّر', 'Abuse or bullying'),
      count: both('أبلغ عنه 7 أعضاء', 'Reported by 7 members'),
      when: both('أول بلاغ قبل ساعتين', 'First report 2 hours ago'),
      hot: true
    },
    {
      who: 'deals',
      handle: '@deals_ksa',
      text: both(
        'خصم 70% على عدسات كانون ونيكون! الكمية محدودة، راسلنا على الخاص الآن.',
        '70% off Canon and Nikon lenses! Limited stock, message us privately now.'
      ),
      on: both('منشور في المجموعة مع صورة', 'A post in the group with a picture'),
      pic: true,
      reason: both('إعلان مزعج', 'Spam'),
      count: both('أبلغ عنه 12 عضوًا', 'Reported by 12 members'),
      when: both('قبل 5 ساعات', '5 hours ago')
    },
    {
      who: 'hind',
      handle: '@hind.photos',
      text: both(
        'التصوير داخل محمية الملك سلمان لا يحتاج أي تصريح، ادخلوا متى شئتم.',
        'Shooting inside the King Salman reserve needs no permit at all, go in whenever you like.'
      ),
      on: both('منشور في المجموعة', 'A post in the group'),
      reason: both('معلومة مضللة', 'Misleading information'),
      count: both('أبلغ عنه عضو واحد', 'Reported by 1 member'),
      when: both('أمس 9:40 م', 'Yesterday 9:40 PM')
    }
  ];
  function apcardsCard(r, i) {
    var id = 'pt-apcards-mute-' + (i + 1);
    return h(
      r.hot ? 'li.pt-apcards-card.pt-apcards-hot' : 'li.pt-apcards-card',
      h(
        'header.pt-apcards-top',
        face('pt-apcards', r.who),
        h('div.pt-apcards-author', h('h2', P[r.who][0]), h('p', h('span', { dir: 'ltr' }, r.handle), ' · ', r.on)),
        h('span.pt-apcards-reason', r.reason)
      ),
      h(
        'blockquote.pt-apcards-post',
        h('p', r.text),
        r.pic
          ? h('span.pt-apcards-pic', {
              role: 'img',
              'aria-label': both('صورة المنشور: عدسات معروضة للبيع', 'The post’s picture: lenses for sale')
            })
          : null
      ),
      h(
        'p.pt-apcards-meta',
        r.hot ? h('span.pt-apcards-urgent', both('أولوية عالية', 'High priority')) : null,
        h('b', r.count),
        h('span', r.when)
      ),
      h(
        'div.pt-apcards-keys',
        { role: 'group', 'aria-label': both('الإجراء', 'Action') },
        h('button.pt-apcards-keep', { type: 'button' }, both('إبقاء', 'Keep')),
        h('button.pt-apcards-key', { type: 'button' }, both('إخفاء', 'Hide')),
        h('button.pt-apcards-key.pt-apcards-del', { type: 'button' }, both('حذف', 'Delete')),
        h('button.pt-apcards-key', { type: 'button' }, both('تحذير الكاتب', 'Warn the author')),
        h(
          'span.pt-apcards-mute',
          h('label.pt-apcards-sr', { for: id }, both('مدة الكتم', 'Mute for')),
          h(
            'select',
            { id: id },
            h('option', both('كتم 24 ساعة', 'Mute 24 hours')),
            h('option', both('كتم 3 أيام', 'Mute 3 days')),
            h('option', both('كتم 7 أيام', 'Mute 7 days'))
          ),
          h('button.pt-apcards-key', { type: 'button' }, both('كتم', 'Mute'))
        ),
        h('button.pt-apcards-out', { type: 'button' }, both('إزالة من المجموعة', 'Remove from the group'))
      )
    );
  }
  var RULES = [
    both('احترم الأعضاء وانتقد الصورة لا صاحبها', 'Respect members: critique the photo, not the person'),
    both('لا إعلانات ولا بيع إلا في موضوع السوق الأسبوعي', 'No ads or selling outside the weekly market thread'),
    both('انسب الصورة لمصوّرها واذكر المكان', 'Credit the photographer and name the place'),
    both('لا تنشر معلومات عن أماكن محمية دون مصدر', 'No claims about protected sites without a source')
  ];
  var LOG = [
    [both('أخفى تركي العنزي منشورًا', 'Turki Alanazi hid a post'), both('إعلان مزعج · قبل ساعة', 'Spam · 1 hour ago')],
    [
      both('حذّرت ريم الشهري كاتبًا', 'Reem Alshehri warned an author'),
      both('إساءة · قبل 3 ساعات', 'Abuse · 3 hours ago')
    ],
    [both('أبقى تركي العنزي تعليقًا', 'Turki Alanazi kept a comment'), both('لا مخالفة · أمس', 'No breach · Yesterday')]
  ];

  /* ---------- compact rows decided in a batch ---------- */
  var ROWS = [
    {
      who: 'noura',
      type: both('إجازة سنوية', 'Annual leave'),
      what: both('5 أيام', '5 days'),
      waited: both('4 أيام', '4 days'),
      tick: true,
      open: true,
      more: [
        [both('الفترة', 'Dates'), both('14–18 ديسمبر، الأحد إلى الخميس', '14–18 Dec, Sunday to Thursday')],
        [both('الرصيد بعده', 'Balance after'), both('16 يومًا من 21', '16 days of 21')],
        [
          both('غائب في الفترة نفسها', 'Off the same days'),
          both('خالد الحربي، 15–16 ديسمبر', 'Khalid Alharbi, 15–16 Dec')
        ]
      ]
    },
    {
      who: 'fahad',
      type: both('تصحيح حضور', 'Attendance correction'),
      what: both('بصمة خروج', 'Check-out'),
      waited: both('3 أيام', '3 days'),
      tick: true
    },
    {
      who: 'sara',
      type: both('إجازة مرضية', 'Sick leave'),
      what: both('يومان', '2 days'),
      waited: both('يومان', '2 days'),
      tick: true
    },
    {
      who: 'turki',
      type: both('إجازة سنوية', 'Annual leave'),
      what: both('3 أيام', '3 days'),
      waited: both('يومان', '2 days'),
      tick: true
    },
    {
      who: 'majed',
      type: both('خطاب', 'Letter'),
      what: both('تعريف بالراتب', 'Salary letter'),
      waited: both('يوم', '1 day')
    },
    {
      who: 'reem',
      type: both('مستند', 'Document'),
      what: both('صورة الهوية', 'ID copy'),
      waited: both('3 ساعات', '3 hours')
    }
  ];
  function apbatchRow(r, i) {
    var id = 'pt-apbatch-r' + (i + 1);
    var name = P[r.who][0];
    var summary = h(
      'summary.pt-apbatch-sum',
      h('span.pt-apbatch-name', name),
      h('span.pt-apbatch-type', r.type, ' · ', r.what),
      h('span.pt-apbatch-wait', h('span.pt-apbatch-sr', both('ينتظر ', 'Waiting ')), r.waited)
    );
    var body = r.more
      ? h(
          'div.pt-apbatch-more',
          h(
            'dl',
            r.more.map(function (m) {
              return h('div', h('dt', m[0]), h('dd', m[1]));
            })
          ),
          h('a', { href: '#' }, both('حجز-الطيران.pdf', 'flight-booking.pdf'))
        )
      : h(
          'div.pt-apbatch-more',
          h(
            'p',
            both(
              'لا مرفقات · المسار: المدير المباشر ثم الموارد البشرية',
              'No attachments · Path: line manager, then HR'
            )
          )
        );
    return h(
      r.tick ? 'li.pt-apbatch-row.pt-apbatch-ticked' : 'li.pt-apbatch-row',
      h(
        'label.pt-apbatch-tick',
        h('input', r.tick ? { type: 'checkbox', id: id, checked: '' } : { type: 'checkbox', id: id }),
        h('span.pt-apbatch-sr', both('تحديد طلب ', 'Select the request from '), name)
      ),
      h('details', r.open ? { open: '' } : {}, summary, body)
    );
  }

  return {
    id: 'approvals',
    forms: [
      {
        id: 'split',
        name: both('صندوق ولوحة جانبية', 'Inbox and side panel'),
        fit: both(
          'لطلبات موظفين يُقرأ كل منها بتفاصيله قبل القرار',
          'For staff requests where each is read in full before the decision'
        ),
        layout: both(
          [
            'في الأعلى العنوان وعدد الطلبات المنتظرة، ثم رقائق التصفية بالنوع (الكل، إجازة، تصحيح حضور، خطاب، مستند) بعددها، والمختارة بلون الأساسي؛ ومن 768px تحتها سطر خفيف لاختصارات لوحة المفاتيح: J وK للتنقل، A للموافقة، R للرفض مع نقل التركيز إلى حقل السبب.',
            'ثم قائمة الطلبات في بطاقة واحدة، الأقدم أولًا: في كل صف وجه الموظف واسمه، ثم النوع بخط عريض والأيام أو المبلغ أو الموضوع، ثم شارة «بالتفويض من …» لما وصل بالتفويض، ومدة الانتظار في النهاية (ما زاد على يومين بلون التنبيه).',
            'الطلب المفتوح في القائمة بخلفية خفيفة وخط بلون الأساسي في بدايته.',
            'لوحة التفاصيل: الموظف ونوع الطلب، ثم قائمة تعريف (الفترة، الرصيد الآن وبعد الطلب، من في الفريق غائب في الأيام نفسها)، ثم المرفق رابطًا، ثم مسار الطلب خطوات مرقّمة (المكتملة بعلامة، الحالية «أنت»)، ثم حقل «سبب الرفض» وتحته أزرار «موافقة» بلون الأساسي و«رفض» بإطار الخطر و«إعادة للتعديل».',
            'على الجوال: القائمة وحدها؛ لمس طلب يفتح تفاصيله شاشةً مستقلة بدلها، في أعلاها رابط «كل الطلبات» للعودة (الصنف pt-apsplit-open على الجذر).',
            'من 768px: عمودان، القائمة ثم لوحة التفاصيل بعرض 380px في النهاية، ثابتة في مكانها أثناء التمرير.'
          ],
          [
            'At the top the title and the count waiting, then the type filter chips (All, Leave, Attendance, Letter, Document) with their counts, the chosen one in the primary colour; from 768px a faint keyboard line under them: J and K to move, A to approve, R to reject with the focus moved to the reason field.',
            'Then the request list in one card, oldest first: each row has the employee’s face and name, then the type in bold and the days, amount or subject, then a «Delegated by …» chip for those that came by delegation, and the waiting time at the end (over two days in the warning colour).',
            'The open request in the list has a light tint and a line in the primary colour at its start.',
            'The details panel: the employee and the request type, then a description list (the dates, the balance now and after the request, who in the team is off the same days), then the attachment as a link, then the request’s path as numbered steps (the done ones with a mark, the current one «You»), then a «Reason for rejecting» field and under it the keys «Approve» in the primary colour, «Reject» with a danger border, and «Return for changes».',
            'On a phone: the list alone; touching a request opens its details as a screen of their own in its place, with an «All requests» link at the top to go back (the pt-apsplit-open class on the root).',
            'From 768px: two columns, the list then the details panel 380px wide at the end, held in place while the list scrolls.'
          ]
        ),
        tree: h(
          'main.pt-apsplit',
          h(
            'header.pt-apsplit-head',
            h('h1', both('الموافقات', 'Approvals')),
            h('p', both('5 طلبات تنتظرك', '5 requests waiting for you'))
          ),
          h(
            'div.pt-apsplit-chips',
            { role: 'group', 'aria-label': both('نوع الطلب', 'Request type') },
            TYPES.map(function (t, i) {
              return h(
                'button.pt-apsplit-chip',
                { type: 'button', 'aria-pressed': i ? 'false' : 'true' },
                t[0],
                h('b', String(t[1]))
              );
            })
          ),
          h(
            'p.pt-apsplit-keys',
            h('kbd', 'J'),
            ' / ',
            h('kbd', 'K'),
            both(' للتنقل · ', ' to move · '),
            h('kbd', 'A'),
            both(' موافقة · ', ' approve · '),
            h('kbd', 'R'),
            both(' رفض', ' reject')
          ),
          h(
            'div.pt-apsplit-main',
            h(
              'ul.pt-apsplit-list',
              { 'aria-label': both('الطلبات، الأقدم أولًا', 'Requests, oldest first') },
              REQS.map(apsplitItem)
            ),
            h(
              'aside.pt-apsplit-panel',
              { 'aria-label': both('تفاصيل الطلب', 'Request details') },
              h('a.pt-apsplit-back', { href: '#' }, both('› كل الطلبات', '‹ All requests')),
              h(
                'header.pt-apsplit-who',
                face('pt-apsplit', 'noura'),
                h('div', h('h2', P.noura[0]), h('p', both('مصممة واجهات · فريق المنتج', 'UI designer · Product team'))),
                h('span.pt-apsplit-type', both('إجازة سنوية', 'Annual leave'))
              ),
              h(
                'dl.pt-apsplit-facts',
                h(
                  'div',
                  h('dt', both('الفترة', 'Dates')),
                  h('dd', both('14–18 ديسمبر · 5 أيام عمل', '14–18 Dec · 5 working days'))
                ),
                h(
                  'div',
                  h('dt', both('الرصيد', 'Balance')),
                  h('dd', both('21 يومًا الآن ← ', '21 days now → '), h('b', both('16 يومًا بعده', '16 days after')))
                ),
                h(
                  'div',
                  h('dt', both('غائبون في الأيام نفسها', 'Off the same days')),
                  h(
                    'dd',
                    both(
                      'خالد الحربي (15–16 ديسمبر)، أمل السبيعي (17 ديسمبر)',
                      'Khalid Alharbi (15–16 Dec), Amal Alsubaie (17 Dec)'
                    )
                  )
                )
              ),
              h(
                'a.pt-apsplit-file',
                { href: '#' },
                h('span', both('حجز-الطيران.pdf', 'flight-booking.pdf')),
                h('small', both('240 ك.ب', '240 KB'))
              ),
              h(
                'ol.pt-apsplit-path',
                { 'aria-label': both('مسار الطلب', 'The request’s path') },
                h(
                  'li.pt-apsplit-done',
                  h('b', both('قدّمته نورة', 'Sent by Noura')),
                  h('span', both('4 ديسمبر، 9:10 ص', '4 Dec, 9:10 AM'))
                ),
                h(
                  'li.pt-apsplit-now',
                  { 'aria-current': 'step' },
                  h('b', both('المدير المباشر (أنت)', 'Line manager (you)')),
                  h('span', both('ينتظر قرارك', 'Waiting for you'))
                ),
                h(
                  'li',
                  h('b', both('الموارد البشرية', 'Human resources')),
                  h('span', both('بعد موافقتك', 'After your approval'))
                )
              ),
              h(
                'label.pt-apsplit-reason',
                h('span', both('سبب الرفض (مطلوب عند الرفض)', 'Reason for rejecting (required to reject)')),
                h('textarea', { rows: '2' })
              ),
              h(
                'div.pt-apsplit-acts',
                h('button.pt-apsplit-ok', { type: 'button' }, both('موافقة', 'Approve')),
                h('button.pt-apsplit-no', { type: 'button' }, both('رفض', 'Reject')),
                h('button.pt-apsplit-back2', { type: 'button' }, both('إعادة للتعديل', 'Return for changes'))
              )
            )
          )
        ),
        css:
          '.pt-apsplit' +
          BASE +
          faceCss('pt-apsplit', 40) +
          chipCss('pt-apsplit') +
          '.pt-apsplit-head { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: var(--space-2) var(--space-3); }\n' +
          '.pt-apsplit-head h1 { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-xl); }\n' +
          '.pt-apsplit-head p { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); font-family: var(--font-numerals); }\n' +
          '.pt-apsplit-keys { display: none; margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-apsplit-keys kbd { display: inline-grid; place-items: center; min-inline-size: 22px; block-size: 22px; padding-inline: var(--space-1); border: 1px solid var(--color-border); border-block-end-width: 2px; border-radius: var(--radius-sm); background: var(--color-surface); color: var(--color-on-surface); font-family: var(--font-numerals); font-size: var(--font-size-sm); }\n' +
          '.pt-apsplit-main { display: grid; gap: var(--space-4); min-inline-size: 0; }\n' +
          '.pt-apsplit-list { list-style: none; margin: 0; padding: 0; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); overflow: hidden; }\n' +
          '.pt-apsplit-list li + li { border-block-start: 1px solid var(--color-border); }\n' +
          '.pt-apsplit-item { display: flex; align-items: flex-start; gap: var(--space-3); padding: var(--space-3) var(--space-4); color: inherit; text-decoration: none; border-inline-start: 3px solid transparent; }\n' +
          '.pt-apsplit-on { border-inline-start-color: var(--color-primary); background: color-mix(in srgb, var(--color-primary) 8%, var(--color-surface)); }\n' +
          '.pt-apsplit-text { flex: 1; min-inline-size: 0; display: grid; gap: 2px; }\n' +
          '.pt-apsplit-name { font-weight: 700; }\n' +
          '.pt-apsplit-what { font-size: var(--font-size-sm); color: var(--color-muted-text); font-family: var(--font-numerals); }\n' +
          '.pt-apsplit-what b { font-family: var(--font-body); color: var(--color-on-surface); font-weight: 600; }\n' +
          '.pt-apsplit-by { justify-self: start; margin-block-start: 2px; padding: 0 var(--space-2); border: 1px dashed var(--color-control-border); border-radius: var(--radius-full); font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-apsplit-wait { flex: none; font-size: var(--font-size-sm); color: var(--color-muted-text); font-family: var(--font-numerals); white-space: nowrap; }\n' +
          '.pt-apsplit-old { padding: 0 var(--space-2); border-radius: var(--radius-sm); background: color-mix(in srgb, var(--color-warning) 18%, var(--color-surface)); color: var(--color-on-surface); font-weight: 600; }\n' +
          '.pt-apsplit-panel { display: none; align-content: start; gap: var(--space-4); padding: var(--space-4); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }\n' +
          '.pt-apsplit-open .pt-apsplit-panel { display: grid; }\n' +
          '.pt-apsplit-open .pt-apsplit-list, .pt-apsplit-open .pt-apsplit-chips { display: none; }\n' +
          '.pt-apsplit-back { justify-self: start; font-size: var(--font-size-sm); font-weight: 600; color: var(--color-accent-text); }\n' +
          '.pt-apsplit-who { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-3); padding-block-end: var(--space-3); border-block-end: 1px solid var(--color-border); }\n' +
          '.pt-apsplit-who div { flex: 1; min-inline-size: 0; }\n' +
          '.pt-apsplit-who h2 { margin: 0; font-size: var(--font-size-lg); }\n' +
          '.pt-apsplit-who p { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-apsplit-type { padding: 2px var(--space-2); border-radius: var(--radius-sm); background: var(--color-primary-100); color: var(--color-primary-900); font-size: var(--font-size-sm); font-weight: 700; }\n' +
          '.pt-apsplit-facts { margin: 0; display: grid; gap: var(--space-3); }\n' +
          '.pt-apsplit-facts dt { font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-apsplit-facts dd { margin: 0; font-family: var(--font-numerals); }\n' +
          '.pt-apsplit-file { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); padding: var(--space-3); border: 1px solid var(--color-border); border-radius: var(--radius-md); color: var(--color-accent-text); font-weight: 600; }\n' +
          '.pt-apsplit-file small { color: var(--color-muted-text); font-weight: 400; font-family: var(--font-numerals); }\n' +
          '.pt-apsplit-path { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--space-3); counter-reset: pt-apsplit; }\n' +
          '.pt-apsplit-path li { position: relative; display: grid; padding-inline-start: var(--space-7); counter-increment: pt-apsplit; font-size: var(--font-size-sm); }\n' +
          '.pt-apsplit-path li::before { content: counter(pt-apsplit); position: absolute; inset-inline-start: 0; inset-block-start: 0; display: grid; place-items: center; inline-size: 24px; block-size: 24px; border-radius: var(--radius-full); border: 1px solid var(--color-control-border); background: var(--color-surface); font-family: var(--font-numerals); }\n' +
          '.pt-apsplit-path .pt-apsplit-done::before { content: "✓"; border-color: var(--color-success); background: var(--color-success); color: var(--color-surface); }\n' +
          '.pt-apsplit-path .pt-apsplit-now::before { border-color: var(--color-primary); background: var(--color-primary); color: var(--color-on-primary); }\n' +
          '.pt-apsplit-path span { color: var(--color-muted-text); font-family: var(--font-numerals); }\n' +
          '.pt-apsplit-reason { display: grid; gap: var(--space-1); font-size: var(--font-size-sm); font-weight: 600; }\n' +
          '.pt-apsplit-reason textarea { box-sizing: border-box; inline-size: 100%; padding: var(--space-2) var(--space-3); border: 1px solid var(--color-control-border); border-radius: var(--input-radius); background: var(--color-background); color: inherit; font: inherit; resize: vertical; }\n' +
          '.pt-apsplit-acts { display: flex; flex-wrap: wrap; gap: var(--space-2); }\n' +
          '.pt-apsplit-acts button { min-block-size: 44px; padding-inline: var(--space-4); border-radius: var(--button-radius); font: inherit; font-weight: 700; }\n' +
          '.pt-apsplit-ok { flex: 1 1 100%; border: 0; background: var(--color-primary); color: var(--color-on-primary); }\n' +
          '.pt-apsplit-no { flex: 1; border: 1px solid var(--color-danger); background: var(--color-surface); color: var(--color-on-surface); }\n' +
          '.pt-apsplit-back2 { flex: 1; border: 1px solid var(--color-control-border); background: var(--color-surface); color: var(--color-on-surface); }\n' +
          '@media (min-width: 768px) {\n  .pt-apsplit { padding: var(--space-6); }\n  .pt-apsplit-head h1 { font-size: var(--font-size-2xl); }\n  .pt-apsplit-keys { display: block; }\n  .pt-apsplit-main { grid-template-columns: minmax(0, 1fr) 380px; align-items: start; gap: var(--space-5); }\n  .pt-apsplit-panel { display: grid; position: sticky; inset-block-start: var(--space-6); }\n  .pt-apsplit-back { display: none; }\n}'
      },
      {
        id: 'cards',
        name: both('بطاقات بإجراءاتها', 'Cards with their actions'),
        fit: both(
          'لبلاغات عن منشورات يُرى نصها قبل الحكم عليها',
          'For reported posts whose text is seen before judging them'
        ),
        layout: both(
          [
            'في الأعلى العنوان واسم المجموعة وعدد البلاغات المفتوحة، ورابط «سجل الإشراف» في النهاية.',
            'كل بلاغ بطاقة كاملة: في رأسها وجه الكاتب واسمه وحسابه وأين نُشر، وشارة السبب في النهاية؛ ثم المحتوى المبلَّغ عنه اقتباسًا بإطار جانبي (ومعه صورته إن كانت له)، ثم سطر «أبلغ عنه 7 أعضاء» بخط عريض ووقت أول بلاغ.',
            'البلاغ ذو الأولوية العالية (إساءة لعضو) بإطار بلون الخطر وكلمة «أولوية عالية» في أول سطر البلاغات.',
            'آخر البطاقة صف أزرار يلتف: «إبقاء» بلون الأساسي، «إخفاء»، «حذف» بإطار الخطر، «تحذير الكاتب»، ثم قائمة مدة الكتم (24 ساعة، 3 أيام، 7 أيام) وزر «كتم»، ثم «إزالة من المجموعة» رابطًا بلون الخطر.',
            'ثم قسم جانبي: «قواعد المجموعة» قائمة مرقّمة ورابط «تعديل القواعد»، ثم «آخر الإجراءات» من سجل الإشراف: من فعل ماذا ولماذا ومتى، ورابط السجل كاملًا. على الجوال يأتي بعد البطاقات.',
            'من 768px: عمودان، البطاقات ثم القسم الجانبي بعرض 300px في النهاية ثابتًا أثناء التمرير.'
          ],
          [
            'At the top the title, the group name and the count of open reports, with a «Moderation log» link at the end.',
            'Each report is a full card: in its head the author’s face, name, handle and where it was posted, with the reason chip at the end; then the reported content as a quote with a side rule (and its picture when it has one), then a «Reported by 7 members» line in bold and the time of the first report.',
            'A high-priority report (abuse of a member) has a border in the danger colour and the words «High priority» at the start of the reports line.',
            'The card’s foot is a wrapping row of keys: «Keep» in the primary colour, «Hide», «Delete» with a danger border, «Warn the author», then a mute length list (24 hours, 3 days, 7 days) and a «Mute» key, then «Remove from the group» as a link in the danger colour.',
            'Then a side section: «Group rules» as a numbered list with an «Edit the rules» link, then «Latest actions» from the moderation log: who did what, why and when, with a link to the whole log. On a phone it comes after the cards.',
            'From 768px: two columns, the cards then the side section 300px wide at the end, held in place while scrolling.'
          ]
        ),
        tree: h(
          'main.pt-apcards',
          h(
            'header.pt-apcards-head',
            h(
              'div',
              h('h1', both('البلاغات', 'Reports')),
              h(
                'p',
                both('مجموعة هواة التصوير في الرياض · 3 بلاغات مفتوحة', 'Riyadh Photography Club · 3 open reports')
              )
            ),
            h('a', { href: '#' }, both('سجل الإشراف', 'Moderation log'))
          ),
          h(
            'div.pt-apcards-main',
            h('ul.pt-apcards-list', REPORTS.map(apcardsCard)),
            h(
              'aside.pt-apcards-side',
              h(
                'section',
                { 'aria-labelledby': 'pt-apcards-rules' },
                h('h2', { id: 'pt-apcards-rules' }, both('قواعد المجموعة', 'Group rules')),
                h(
                  'ol.pt-apcards-rules',
                  RULES.map(function (r) {
                    return h('li', r);
                  })
                ),
                h('a', { href: '#' }, both('تعديل القواعد', 'Edit the rules'))
              ),
              h(
                'section',
                { 'aria-labelledby': 'pt-apcards-log' },
                h('h2', { id: 'pt-apcards-log' }, both('آخر الإجراءات', 'Latest actions')),
                h(
                  'ul.pt-apcards-log',
                  LOG.map(function (l) {
                    return h('li', h('b', l[0]), h('span', l[1]));
                  })
                ),
                h('a', { href: '#' }, both('السجل كاملًا', 'The whole log'))
              )
            )
          )
        ),
        css:
          '.pt-apcards' +
          BASE +
          srCss('pt-apcards') +
          faceCss('pt-apcards', 40) +
          '.pt-apcards-head { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: var(--space-2) var(--space-3); }\n' +
          '.pt-apcards-head h1 { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-xl); }\n' +
          '.pt-apcards-head p { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); font-family: var(--font-numerals); }\n' +
          '.pt-apcards-head a, .pt-apcards-side a { font-size: var(--font-size-sm); font-weight: 600; color: var(--color-accent-text); }\n' +
          '.pt-apcards-main { display: grid; gap: var(--space-5); min-inline-size: 0; }\n' +
          '.pt-apcards-list { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--space-4); }\n' +
          '.pt-apcards-card { display: grid; gap: var(--space-3); padding: var(--space-4); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }\n' +
          '.pt-apcards-hot { border-color: var(--color-danger); box-shadow: inset 0 0 0 1px var(--color-danger); }\n' +
          '.pt-apcards-urgent { padding: 0 var(--space-2); border-radius: var(--radius-sm); background: var(--color-danger); color: var(--color-surface); font-family: var(--font-body); font-weight: 700; }\n' +
          '.pt-apcards-top { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-3); }\n' +
          '.pt-apcards-author { flex: 1; min-inline-size: 0; }\n' +
          '.pt-apcards-author h2 { margin: 0; font-size: var(--font-size-base); }\n' +
          '.pt-apcards-author p { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-apcards-reason { padding: 2px var(--space-2); border-radius: var(--radius-sm); background: color-mix(in srgb, var(--color-danger) 14%, var(--color-surface)); font-size: var(--font-size-sm); font-weight: 700; }\n' +
          '.pt-apcards-post { margin: 0; display: grid; gap: var(--space-2); padding: var(--space-3) var(--space-4); border-inline-start: 3px solid var(--color-border); border-radius: var(--radius-sm); background: color-mix(in srgb, var(--color-on-surface) 4%, var(--color-surface)); }\n' +
          '.pt-apcards-post p { margin: 0; }\n' +
          '.pt-apcards-pic { display: block; inline-size: 100%; max-inline-size: 280px; aspect-ratio: 16 / 9; border-radius: var(--radius-md); background: linear-gradient(135deg, var(--color-secondary-200), var(--color-primary-200)); }\n' +
          '.pt-apcards-meta { margin: 0; display: flex; flex-wrap: wrap; gap: var(--space-1) var(--space-3); font-size: var(--font-size-sm); color: var(--color-muted-text); font-family: var(--font-numerals); }\n' +
          '.pt-apcards-meta b { color: var(--color-on-surface); font-family: var(--font-body); }\n' +
          '.pt-apcards-keys { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); padding-block-start: var(--space-3); border-block-start: 1px solid var(--color-border); }\n' +
          '.pt-apcards-keep, .pt-apcards-key { min-block-size: 40px; padding-inline: var(--space-3); border-radius: var(--button-radius); font: inherit; font-size: var(--font-size-sm); font-weight: 600; }\n' +
          '.pt-apcards-keep { border: 0; background: var(--color-primary); color: var(--color-on-primary); }\n' +
          '.pt-apcards-key { border: 1px solid var(--color-control-border); background: var(--color-surface); color: var(--color-on-surface); }\n' +
          '.pt-apcards-del { border-color: var(--color-danger); }\n' +
          '.pt-apcards-mute { display: inline-flex; gap: var(--space-1); }\n' +
          '.pt-apcards-mute select { min-block-size: 40px; padding-inline: var(--space-2); border: 1px solid var(--color-control-border); border-radius: var(--input-radius); background: var(--color-surface); color: var(--color-on-surface); font: inherit; font-size: var(--font-size-sm); }\n' +
          '.pt-apcards-out { min-block-size: 40px; padding-inline: var(--space-1); border: 0; background: none; color: var(--color-danger); font: inherit; font-size: var(--font-size-sm); font-weight: 600; text-decoration: underline; }\n' +
          '.pt-apcards-side { display: grid; align-content: start; gap: var(--space-4); }\n' +
          '.pt-apcards-side section { display: grid; gap: var(--space-2); padding: var(--space-4); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }\n' +
          '.pt-apcards-side h2 { margin: 0; font-size: var(--font-size-base); }\n' +
          '.pt-apcards-side section > a { justify-self: start; }\n' +
          '.pt-apcards-rules { margin: 0; padding-inline-start: var(--space-5); display: grid; gap: var(--space-2); font-size: var(--font-size-sm); }\n' +
          '.pt-apcards-log { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--space-3); }\n' +
          '.pt-apcards-log li { display: grid; padding-inline-start: var(--space-3); border-inline-start: 2px solid var(--color-border); font-size: var(--font-size-sm); }\n' +
          '.pt-apcards-log b { font-weight: 600; }\n' +
          '.pt-apcards-log span { color: var(--color-muted-text); font-family: var(--font-numerals); }\n' +
          '@media (min-width: 768px) {\n  .pt-apcards { padding: var(--space-6); }\n  .pt-apcards-head h1 { font-size: var(--font-size-2xl); }\n  .pt-apcards-main { grid-template-columns: minmax(0, 1fr) 300px; align-items: start; }\n  .pt-apcards-side { position: sticky; inset-block-start: var(--space-6); }\n}'
      },
      {
        id: 'batch',
        name: both('صفوف تُقرَّر معًا', 'Rows decided together'),
        fit: both(
          'لطلبات كثيرة متشابهة يُبتّ في عدد منها مرة واحدة',
          'For many similar requests, several decided at once'
        ),
        layout: both(
          [
            'في الأعلى العنوان وعدد الطلبات، ثم صف «تحديد الكل» بمربع اختيار في البداية.',
            'شريط التحديد ثابت في أعلى الشاشة عند التمرير ما دام هناك تحديد: «4 محددة» في البداية، ثم زر «موافقة» بلون الأساسي وزر «رفض» بإطار، و«إلغاء التحديد» رابطًا في النهاية.',
            'ثم الطلبات صفوفًا مضغوطة في بطاقة واحدة: مربع اختيار في البداية، ثم اسم الموظف ونوع الطلب وأيامه، ومدة الانتظار في النهاية وسهم صغير؛ الصف المحدد بخلفية خفيفة بلون الأساسي.',
            'لمس الصف يفتح تفاصيله تحته في مكانه (قائمة تعريف: الفترة، الرصيد بعده، من يغيب في الأيام نفسها، والمرفق)، ولمسه ثانية يغلقها.',
            'بعد القرار تظهر رسالة صغيرة ثابتة في أسفل الشاشة: «تمت الموافقة على 3 طلبات · تُرسل خلال 10 ث» وزر «تراجع» وخط عدّ تنازلي يقصر حتى الإرسال.',
            'من 768px: عمود واحد في الوسط بعرض أقصاه 880px، والصف في سطر واحد بأعمدة ثابتة للاسم والنوع والانتظار.'
          ],
          [
            'At the top the title and the request count, then a «Select all» row with a checkbox at the start.',
            'The selection bar sticks to the top of the screen while scrolling as long as something is selected: «4 selected» at the start, then an «Approve» key in the primary colour and an outlined «Reject» key, and «Clear the selection» as a link at the end.',
            'Then the requests as compact rows in one card: a checkbox at the start, then the employee’s name, the request type and its days, and the waiting time at the end with a small chevron; a selected row has a light tint of the primary colour.',
            'Touching a row opens its details under it in place (a description list: the dates, the balance after, who is off the same days, and the attachment), and touching it again closes them.',
            'After a decision a small message sticks to the foot of the screen: «3 requests approved · sending in 10 s» with an «Undo» key and a countdown line that shortens until they are sent.',
            'From 768px: one centred column at most 880px wide, and each row on one line with fixed columns for the name, the type and the wait.'
          ]
        ),
        tree: h(
          'main.pt-apbatch',
          h(
            'header.pt-apbatch-head',
            h('h1', both('طلبات بانتظارك', 'Requests waiting for you')),
            h('p', both('6 طلبات · الأقدم أولًا', '6 requests · oldest first'))
          ),
          h(
            'div.pt-apbatch-bar',
            { role: 'region', 'aria-label': both('المحدد', 'Selection') },
            h('p', { 'aria-live': 'polite' }, h('b', '4'), both(' محددة', ' selected')),
            h('button.pt-apbatch-ok', { type: 'button' }, both('موافقة', 'Approve')),
            h('button.pt-apbatch-no', { type: 'button' }, both('رفض', 'Reject')),
            h('button.pt-apbatch-clear', { type: 'button' }, both('إلغاء التحديد', 'Clear the selection'))
          ),
          h(
            'div.pt-apbatch-card',
            h(
              'label.pt-apbatch-all',
              h('input', { type: 'checkbox' }),
              h('span', both('تحديد الكل (6)', 'Select all (6)'))
            ),
            h('ul.pt-apbatch-rows', ROWS.map(apbatchRow))
          ),
          h(
            'div.pt-apbatch-toast',
            { role: 'status' },
            h('p', both('تمت الموافقة على 3 طلبات · تُرسل خلال 10 ث', '3 requests approved · sending in 10 s')),
            h('button', { type: 'button' }, both('تراجع', 'Undo')),
            h('span.pt-apbatch-count', { 'aria-hidden': 'true' }, h('span'))
          )
        ),
        css:
          '.pt-apbatch' +
          BASE +
          srCss('pt-apbatch') +
          '.pt-apbatch-head { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: var(--space-2) var(--space-3); }\n' +
          '.pt-apbatch-head h1 { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-xl); }\n' +
          '.pt-apbatch-head p { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); font-family: var(--font-numerals); }\n' +
          '.pt-apbatch-bar { position: sticky; inset-block-start: 0; z-index: 2; display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); padding: var(--space-2) var(--space-3); background: var(--color-surface); border: 1px solid var(--color-primary); border-radius: var(--radius-lg); box-shadow: var(--shadow-md); }\n' +
          '.pt-apbatch-bar p { margin: 0; flex: 1 1 auto; font-weight: 600; }\n' +
          '.pt-apbatch-bar b { font-family: var(--font-numerals); }\n' +
          '.pt-apbatch-ok, .pt-apbatch-no { min-block-size: 40px; padding-inline: var(--space-4); border-radius: var(--button-radius); font: inherit; font-size: var(--font-size-sm); font-weight: 700; }\n' +
          '.pt-apbatch-ok { border: 0; background: var(--color-primary); color: var(--color-on-primary); }\n' +
          '.pt-apbatch-no { border: 1px solid var(--color-danger); background: var(--color-surface); color: var(--color-on-surface); }\n' +
          '.pt-apbatch-clear { min-block-size: 40px; padding-inline: var(--space-1); border: 0; background: none; color: var(--color-accent-text); font: inherit; font-size: var(--font-size-sm); text-decoration: underline; }\n' +
          '.pt-apbatch-card { background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); overflow: hidden; }\n' +
          '.pt-apbatch input[type="checkbox"] { inline-size: 20px; block-size: 20px; margin: 0; accent-color: var(--color-primary); }\n' +
          '.pt-apbatch-all { display: flex; align-items: center; gap: var(--space-3); min-block-size: 44px; padding-inline: var(--space-4); border-block-end: 1px solid var(--color-border); background: color-mix(in srgb, var(--color-on-surface) 4%, var(--color-surface)); font-size: var(--font-size-sm); font-weight: 600; }\n' +
          '.pt-apbatch-rows { list-style: none; margin: 0; padding: 0; }\n' +
          '.pt-apbatch-row { display: grid; grid-template-columns: auto minmax(0, 1fr); align-items: start; column-gap: var(--space-3); padding-inline-start: var(--space-4); }\n' +
          '.pt-apbatch-row + .pt-apbatch-row { border-block-start: 1px solid var(--color-border); }\n' +
          '.pt-apbatch-ticked { background: color-mix(in srgb, var(--color-primary) 7%, var(--color-surface)); }\n' +
          '.pt-apbatch-tick { display: flex; align-items: center; min-block-size: 56px; }\n' +
          '.pt-apbatch-sum { display: grid; grid-template-columns: minmax(0, 1fr) auto; grid-template-areas: "name wait" "type wait"; align-items: center; column-gap: var(--space-3); min-block-size: 56px; padding-block: var(--space-2); padding-inline-end: var(--space-4); list-style: none; cursor: pointer; }\n' +
          '.pt-apbatch-sum::-webkit-details-marker { display: none; }\n' +
          '.pt-apbatch-name { grid-area: name; font-weight: 700; }\n' +
          '.pt-apbatch-type { grid-area: type; font-size: var(--font-size-sm); color: var(--color-muted-text); font-family: var(--font-numerals); }\n' +
          '.pt-apbatch-wait { grid-area: wait; display: inline-flex; align-items: center; gap: var(--space-2); font-size: var(--font-size-sm); color: var(--color-muted-text); font-family: var(--font-numerals); white-space: nowrap; }\n' +
          '.pt-apbatch-wait::after { content: "▾"; font-size: var(--font-size-sm); }\n' +
          '.pt-apbatch-row details[open] .pt-apbatch-wait::after { content: "▴"; }\n' +
          '.pt-apbatch-more { display: grid; gap: var(--space-2); margin-block-end: var(--space-3); margin-inline-end: var(--space-4); padding: var(--space-3); border-radius: var(--radius-md); background: var(--color-surface); border: 1px solid var(--color-border); font-size: var(--font-size-sm); }\n' +
          '.pt-apbatch-more dl { margin: 0; display: grid; gap: var(--space-2); }\n' +
          '.pt-apbatch-more dt { color: var(--color-muted-text); }\n' +
          '.pt-apbatch-more dd { margin: 0; font-family: var(--font-numerals); }\n' +
          '.pt-apbatch-more p { margin: 0; color: var(--color-muted-text); }\n' +
          '.pt-apbatch-more a { justify-self: start; color: var(--color-accent-text); font-weight: 600; }\n' +
          '.pt-apbatch-toast { position: sticky; inset-block-end: var(--space-3); z-index: 2; display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: var(--space-2) var(--space-3); padding: var(--space-3) var(--space-4); border-radius: var(--radius-lg); background: var(--color-on-surface); color: var(--color-surface); box-shadow: var(--shadow-lg); }\n' +
          '.pt-apbatch-toast p { margin: 0; font-size: var(--font-size-sm); font-family: var(--font-numerals); }\n' +
          '.pt-apbatch-toast button { min-block-size: 40px; padding-inline: var(--space-4); border: 1px solid currentColor; border-radius: var(--button-radius); background: none; color: inherit; font: inherit; font-size: var(--font-size-sm); font-weight: 700; }\n' +
          '.pt-apbatch-count { grid-column: 1 / -1; display: block; block-size: 3px; border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-surface) 25%, transparent); }\n' +
          '.pt-apbatch-count span { display: block; inline-size: 70%; block-size: 100%; border-radius: inherit; background: var(--color-surface); }\n' +
          '@media (min-width: 768px) {\n  .pt-apbatch { grid-template-columns: minmax(0, 880px); justify-content: center; padding: var(--space-6); }\n  .pt-apbatch-head h1 { font-size: var(--font-size-2xl); }\n  .pt-apbatch-bar { padding-inline: var(--space-4); }\n  .pt-apbatch-sum { grid-template-columns: 200px minmax(0, 1fr) auto; grid-template-areas: "name type wait"; }\n  .pt-apbatch-more { grid-template-columns: minmax(0, 1fr) auto; align-items: end; }\n  .pt-apbatch-more dl { grid-template-columns: repeat(3, minmax(0, 1fr)); }\n  .pt-apbatch-toast { justify-self: center; inline-size: min(100%, 520px); }\n}'
      }
    ]
  };
});
