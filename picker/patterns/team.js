/*
 * Pattern «Team and roles» (catalog plan, phase 3, batch 4, 2026-12-08): who works in an account and what each may
 * do: a SaaS workspace's team and seats, an AI assistant's team admin, a project's members, a shop's staff and their
 * permissions. Three forms: a members table with a seat counter and an invite row, an invite card first with simple
 * member rows, the members beside a roles-by-abilities matrix. Each form is its markup (a tree that js/core/patterns.js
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
    ' { box-sizing: border-box; min-block-size: 100%; display: grid; align-content: start; gap: var(--space-4); padding: var(--space-4); background: var(--color-background); color: var(--color-on-surface); font-family: var(--font-body); line-height: var(--line-height); }\n';

  // What every form shares: hidden words for screen readers, keys, fields, round pictures and the chips.
  function kitCss(c) {
    return (
      '.' +
      c +
      '-sr { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }\n' +
      '.' +
      c +
      '-title { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-xl); }\n' +
      '.' +
      c +
      '-sub { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
      '.' +
      c +
      '-h2 { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-lg); }\n' +
      '.' +
      c +
      '-btn { display: inline-flex; align-items: center; justify-content: center; gap: var(--space-1); min-block-size: 36px; padding-inline: var(--space-3); border: 1px solid var(--color-control-border); border-radius: var(--button-radius); background: var(--color-surface); color: var(--color-on-surface); font: inherit; font-size: var(--font-size-sm); font-weight: 600; white-space: nowrap; }\n' +
      '.' +
      c +
      '-add { display: inline-flex; align-items: center; justify-content: center; gap: var(--space-1); min-block-size: 44px; padding-inline: var(--space-4); border: 0; border-radius: var(--button-radius); background: var(--color-primary); color: var(--color-on-primary); font: inherit; font-weight: 700; white-space: nowrap; }\n' +
      '.' +
      c +
      '-danger { color: var(--color-danger); border-color: color-mix(in srgb, var(--color-danger) 45%, var(--color-border)); }\n' +
      '.' +
      c +
      '-link { display: inline-flex; align-items: center; min-block-size: 36px; padding: 0; border: 0; background: none; color: var(--color-accent-text); font: inherit; font-size: var(--font-size-sm); font-weight: 600; text-decoration: none; }\n' +
      '.' +
      c +
      '-field { display: grid; gap: var(--space-1); min-inline-size: 0; }\n' +
      '.' +
      c +
      '-lab { font-size: var(--font-size-sm); font-weight: 600; }\n' +
      '.' +
      c +
      '-field input, .' +
      c +
      '-field select, .' +
      c +
      '-field textarea, .' +
      c +
      '-pick { box-sizing: border-box; inline-size: 100%; min-block-size: 40px; padding-inline: var(--space-3); border: 1px solid var(--color-control-border); border-radius: var(--input-radius); background: var(--color-surface); color: inherit; font: inherit; font-size: var(--font-size-sm); }\n' +
      '.' +
      c +
      '-av { flex: none; display: inline-grid; place-items: center; inline-size: 36px; block-size: 36px; border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-primary) 16%, var(--color-surface)); color: var(--color-accent-text); font-size: var(--font-size-sm); font-weight: 700; }\n' +
      '.' +
      c +
      '-av-2 { background: color-mix(in srgb, var(--color-secondary) 20%, var(--color-surface)); color: var(--color-on-surface); }\n' +
      '.' +
      c +
      '-av-3 { background: color-mix(in srgb, var(--color-on-surface) 10%, var(--color-surface)); color: var(--color-on-surface); }\n' +
      '.' +
      c +
      '-av-wait { background: none; border: 1px dashed var(--color-control-border); color: var(--color-muted-text); }\n' +
      '.' +
      c +
      '-you { display: inline-block; margin-inline-start: var(--space-2); padding-inline: var(--space-2); border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-on-surface) 8%, var(--color-surface)); font-size: var(--font-size-sm); font-weight: 600; color: var(--color-muted-text); }\n'
    );
  }
  // A status is a word and a colour, never the colour alone: the dot carries the colour, the word stays readable.
  function chipCss(c, kinds) {
    var out =
      '.' +
      c +
      '-chip { display: inline-flex; align-items: center; gap: var(--space-1); padding: var(--space-1) var(--space-2); border-radius: var(--radius-full); font-size: var(--font-size-sm); font-weight: 600; line-height: 1.2; white-space: nowrap; }\n' +
      '.' +
      c +
      '-chip::before { content: ""; flex: none; inline-size: 8px; block-size: 8px; border-radius: var(--radius-full); background: currentColor; }\n';
    Object.keys(kinds).forEach(function (k) {
      var v = kinds[k] === 'muted' ? 'var(--color-muted-text)' : 'var(--color-' + kinds[k] + ')';
      out +=
        '.' +
        c +
        '-is-' +
        k +
        ' { background: color-mix(in srgb, ' +
        v +
        ' 14%, var(--color-surface)); color: var(--color-on-surface); }\n' +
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
  function chip(c, kind, word) {
    return h('span.' + c + '-chip.' + c + '-is-' + kind, word);
  }
  function av(c, letter, n) {
    var cls = n === 'wait' ? '.' + c + '-av-wait' : n > 1 ? '.' + c + '-av-' + n : '';
    return h('span.' + c + '-av' + cls, { 'aria-hidden': 'true' }, letter);
  }
  function roleSelect(c, roles, at, label) {
    return h(
      'select.' + c + '-pick',
      { 'aria-label': label },
      roles.map(function (r, i) {
        return h('option', i === at ? { selected: '' } : {}, r);
      })
    );
  }

  // The table: a SaaS workspace, 5 members and 2 invites in 7 of 10 seats.
  var SAAS_ROLES = [both('المالك', 'Owner'), both('مشرف', 'Admin'), both('عضو', 'Member'), both('مشاهد', 'Viewer')];
  var MEMBERS = [
    {
      n: both('محمد الغامدي', 'Mohammed Al-Ghamdi'),
      i: both('م', 'M'),
      e: 'mohammed@nakhla.sa',
      role: 0,
      last: both('الآن', 'Now'),
      you: true
    },
    {
      n: both('سارة القحطاني', 'Sara Al-Qahtani'),
      i: both('س', 'S'),
      e: 'sara@nakhla.sa',
      role: 1,
      last: both('قبل 12 دقيقة', '12 min ago')
    },
    {
      n: both('فهد العتيبي', 'Fahad Al-Otaibi'),
      i: both('ف', 'F'),
      e: 'fahad@nakhla.sa',
      role: 2,
      last: both('أمس، 4:30 م', 'Yesterday, 4:30 PM'),
      on: true
    },
    {
      n: both('ريم الدوسري', 'Reem Al-Dosari'),
      i: both('ر', 'R'),
      e: 'reem@nakhla.sa',
      role: 3,
      last: both('قبل 3 أيام', '3 days ago'),
      on: true
    },
    {
      n: both('نواف الشهري', 'Nawaf Al-Shehri'),
      i: both('ن', 'N'),
      e: 'nawaf@nakhla.sa',
      role: 2,
      last: both('2 ديسمبر', '2 Dec')
    },
    { e: 'abdullah.harbi@nakhla.sa', role: 2, sent: both('أُرسلت 6 ديسمبر', 'Sent 6 Dec') },
    { e: 'lama@nakhla.sa', role: 3, sent: both('أُرسلت 7 ديسمبر', 'Sent 7 Dec') }
  ];
  var SAAS_LINES = [
    [
      both('المالك', 'Owner'),
      both('كل شيء، ومنه الفوترة وحذف المساحة', 'Everything, billing and deleting the workspace too')
    ],
    [
      both('مشرف', 'Admin'),
      both('يدعو الأعضاء ويغيّر أدوارهم ويدير الإعدادات', 'Invites members, changes their roles, runs the settings')
    ],
    [both('عضو', 'Member'), both('يعمل في المساحة ولا يرى الفوترة', 'Works in the workspace, does not see billing')],
    [both('مشاهد', 'Viewer'), both('يقرأ ويعلّق فقط', 'Reads and comments only')]
  ];

  // The invite: a project's members, owner, member and guest.
  var PROJECT_ROLES = [both('مالك', 'Owner'), both('عضو', 'Member'), both('ضيف', 'Guest')];
  var ROLE_LINES = [
    both('يدير المشروع وأعضاءه وإعداداته', 'Runs the project, its members and its settings'),
    both('ينشئ المهام ويعدّلها ويعلّق عليها', 'Creates and edits tasks and comments on them'),
    both('يرى ما شورك معه ويعلّق فقط', 'Sees what is shared with them and comments only')
  ];
  var PEOPLE = [
    [
      both('لمى الزهراني', 'Lama Al-Zahrani'),
      both('ل', 'L'),
      'lama@rawasi.sa',
      0,
      both('نشطة الآن', 'Active now'),
      true
    ],
    [
      both('فهد العتيبي', 'Fahad Al-Otaibi'),
      both('ف', 'F'),
      'fahad@rawasi.sa',
      1,
      both('نشط قبل 5 دقائق', 'Active 5 min ago')
    ],
    [both('ريم الدوسري', 'Reem Al-Dosari'), both('ر', 'R'), 'reem@rawasi.sa', 1, both('نشطة أمس', 'Active yesterday')],
    [
      both('ياسر الشمري', 'Yasser Al-Shammari'),
      both('ي', 'Y'),
      'yasser@rawasi.sa',
      1,
      both('نشط 3 ديسمبر', 'Active 3 Dec')
    ],
    [
      both('خالد السبيعي', 'Khalid Al-Subaie'),
      both('خ', 'K'),
      'khalid@sahm.sa',
      2,
      both('نشط 28 نوفمبر', 'Active 28 Nov')
    ]
  ];

  // The roles: a shop's staff and what each role may do.
  var SHOP_ROLES = [
    both('المالك', 'Owner'),
    both('مدير الفرع', 'Branch manager'),
    both('الكاشير', 'Cashier'),
    both('أمين المخزون', 'Stock keeper')
  ];
  var SHOWN = 1;
  var STAFF = [
    {
      n: both('خالد السبيعي', 'Khalid Al-Subaie'),
      i: both('خ', 'K'),
      m: '0501234567',
      role: 0,
      br: both('كل الفروع', 'All branches'),
      st: 'on',
      last: both('الآن', 'Now'),
      you: true
    },
    {
      n: both('منيرة الزهراني', 'Munira Al-Zahrani'),
      i: both('م', 'M'),
      m: '0559876543',
      role: 1,
      br: both('فرع العليا', 'Olaya branch'),
      st: 'on',
      last: both('قبل 20 دقيقة', '20 min ago')
    },
    {
      n: both('ياسر المطيري', 'Yasser Al-Mutairi'),
      i: both('ي', 'Y'),
      m: '0534567812',
      role: 2,
      br: both('فرع العليا · صندوق 1', 'Olaya · register 1'),
      st: 'on',
      last: both('اليوم، 9:15 ص', 'Today, 9:15 AM'),
      pin: true
    },
    {
      n: both('هيا العنزي', 'Haya Al-Anazi'),
      i: both('ه', 'H'),
      m: '0567812345',
      role: 2,
      br: both('فرع النرجس', 'Al-Narjis branch'),
      st: 'off',
      last: both('22 نوفمبر', '22 Nov')
    },
    {
      n: both('تركي الحربي', 'Turki Al-Harbi'),
      i: both('ت', 'T'),
      m: '0541239876',
      role: 3,
      br: both('المستودع', 'Warehouse'),
      st: 'wait',
      last: both('لم يدخل بعد', 'Not signed in yet')
    }
  ];
  var STAFF_ST = {
    on: [both('نشط', 'Active'), 'success'],
    off: [both('موقوف', 'Deactivated'), 'muted'],
    wait: [both('الدعوة معلّقة', 'Invite pending'), 'warning']
  };
  var ABILITIES = [
    [both('الاسترداد', 'Refunds'), [1, 1, 0, 0]],
    [both('خصم فوق الحد', 'A discount over the limit'), [1, 1, 0, 0]],
    [both('إلغاء سطر من الفاتورة', 'Voiding a line'), [1, 1, 1, 0]],
    [both('فتح الدرج دون بيع', 'Opening the drawer without a sale'), [1, 1, 0, 0]],
    [both('تعديل الأسعار', 'Editing prices'), [1, 0, 0, 0]],
    [both('رؤية التكلفة والربح', 'Seeing cost and profit'), [1, 0, 0, 1]],
    [both('اعتماد الجرد', 'Approving counts'), [1, 1, 0, 0]]
  ];

  return {
    id: 'team',
    forms: [
      {
        id: 'table',
        name: both('جدول الأعضاء والمقاعد', 'Members table and seats'),
        fit: both(
          'لمساحة عمل بمقاعد مدفوعة وأدوار: فريق برنامج اشتراك، إدارة فريق مساعد ذكي',
          'For a workspace with paid seats and roles: a subscription app’s team, an AI assistant’s team admin'
        ),
        layout: both(
          [
            'في الأعلى العنوان واسم المساحة، ثم بطاقة المقاعد: «7 من 10 مقاعد» بخط كبير وشريط تقدّم بلون الأساسي تحته وسطر «3 مقاعد متاحة»، وزر «إضافة مقاعد» بإطار في نهايتها.',
            'ثم صف الدعوة: حقل البريد (عنوان واحد أو عدة عناوين بينها فاصلة)، وقائمة الدور، والزر الأساسي «إرسال الدعوة»؛ تحته سطر يشرح ذلك.',
            'ثم بحث بالاسم أو البريد وتصفية بالدور، وحين يُختار أعضاء يظهر شريط التحديد: «عضوان مختاران» و«تغيير الدور» و«إزالة» بلون الخطر و«إلغاء التحديد».',
            'جدول الأعضاء: مربع تحديد، ثم العضو (صورة مستديرة والاسم والبريد تحته، و«أنت» بجانب اسمك)، ثم الدور قائمة تُغيَّر في مكانها (دور المالك كلمة ثابتة)، ثم آخر نشاط، ثم الحالة شارة بنقطة وكلمة («نشط»، «الدعوة معلّقة»)، وفي النهاية «إزالة»، أو «إعادة الإرسال» و«إلغاء الدعوة» للدعوة المعلّقة.',
            'تحت الجدول لوحة مطوية «ما يستطيعه كل دور» تفتح سطرًا لكل دور؛ وما للشاشة من أجزاء أخرى (السياسات، الاستخدام لكل عضو، سجل التغييرات) يأتي بعدها بطاقات مستقلة.',
            'على الجوال: يصير كل عضو صفًّا مكدّسًا: مربع التحديد والعضو والحالة في السطر الأول، ثم قائمة الدور بعرض الصف، ثم آخر نشاط والإجراءات؛ وصف الدعوة يتكدّس (البريد، ثم الدور والزر). من 768px: الجدول بعناوينه، وصف الدعوة في سطر واحد.'
          ],
          [
            'At the top the title and the workspace name, then the seats card: «7 of 10 seats» in large type with a progress bar in the primary colour under it and a «3 seats free» line, and an outlined «Add seats» key at its end.',
            'Then the invite row: the email field (one address or several separated by commas), the role list, and the primary «Send invite» key; a line under it explains this.',
            'Then a search by name or email and a filter by role, and when members are picked the selection bar shows: «2 members selected», «Change role», «Remove» in the danger colour and «Clear selection».',
            'The members table: a tick box, then the member (a round picture, the name and the email under it, and «You» beside your own name), then the role as a list changed in place (the owner’s role is a fixed word), then last active, then the status as a chip with a dot and a word («Active», «Invite pending»), and at the end «Remove», or «Resend» and «Revoke» for a pending invite.',
            'Under the table a folded «What each role can do» panel opens a line per role; the screen’s other parts (policies, usage per member, the change log) come after it as cards of their own.',
            'On a phone: each member becomes a stacked row: the tick box, the member and the status on the first line, then the role list across the row, then last active and the actions; the invite row stacks (the email, then the role and the key). From 768px: the table with its heads, and the invite row on one line.'
          ]
        ),
        tree: h(
          'main.pt-tmtable',
          h(
            'header.pt-tmtable-head',
            h('h1.pt-tmtable-title', both('الفريق والصلاحيات', 'Team and roles')),
            h(
              'p.pt-tmtable-sub',
              both('مساحة شركة نخلة · 5 أعضاء ودعوتان', 'Nakhla workspace · 5 members and 2 invites')
            )
          ),
          h(
            'section.pt-tmtable-seats',
            { 'aria-labelledby': 'pt-tmtable-seatn' },
            h(
              'div.pt-tmtable-seatinfo',
              h('h2.pt-tmtable-seatn', { id: 'pt-tmtable-seatn' }, h('b', '7'), both(' من 10 مقاعد', ' of 10 seats')),
              h(
                'div.pt-tmtable-bar',
                {
                  role: 'progressbar',
                  'aria-valuemin': '0',
                  'aria-valuemax': '10',
                  'aria-valuenow': '7',
                  'aria-label': both('المقاعد المستخدمة', 'Seats used')
                },
                h('span', { style: 'inline-size: 70%' })
              ),
              h(
                'p.pt-tmtable-sub',
                both('3 مقاعد متاحة · الدعوة المعلّقة تشغل مقعدًا', '3 seats free · a pending invite takes a seat')
              )
            ),
            h('button.pt-tmtable-btn', { type: 'button' }, both('+ إضافة مقاعد', '+ Add seats'))
          ),
          h(
            'form.pt-tmtable-invite',
            h(
              'label.pt-tmtable-field.pt-tmtable-emails',
              h('span.pt-tmtable-lab', both('ادعُ بالبريد الإلكتروني', 'Invite by email')),
              h('input', {
                type: 'text',
                inputmode: 'email',
                dir: 'auto',
                placeholder: 'hind@nakhla.sa, omar@nakhla.sa'
              })
            ),
            h(
              'label.pt-tmtable-field.pt-tmtable-role',
              h('span.pt-tmtable-lab', both('الدور', 'Role')),
              h(
                'select',
                SAAS_ROLES.slice(1).map(function (r, i) {
                  return h('option', i === 1 ? { selected: '' } : {}, r);
                })
              )
            ),
            h('button.pt-tmtable-add', { type: 'submit' }, both('إرسال الدعوة', 'Send invite')),
            h(
              'p.pt-tmtable-hint',
              both(
                'عنوان واحد أو عدة عناوين بينها فاصلة؛ تبقى الدعوة سارية 7 أيام.',
                'One address or several separated by commas; an invite stays open for 7 days.'
              )
            )
          ),
          h(
            'div.pt-tmtable-tools',
            h(
              'label.pt-tmtable-field.pt-tmtable-search',
              h('span.pt-tmtable-sr', both('ابحث عن عضو', 'Search members')),
              h('input', { type: 'search', placeholder: both('ابحث بالاسم أو البريد', 'Search name or email') })
            ),
            h(
              'label.pt-tmtable-field',
              h('span.pt-tmtable-sr', both('تصفية بالدور', 'Filter by role')),
              h(
                'select',
                h('option', { selected: '' }, both('كل الأدوار', 'All roles')),
                SAAS_ROLES.map(function (r) {
                  return h('option', r);
                })
              )
            )
          ),
          h(
            'div.pt-tmtable-sel',
            { role: 'region', 'aria-label': both('الأعضاء المختارون', 'Selected members') },
            h('p.pt-tmtable-seln', { 'aria-live': 'polite' }, both('عضوان مختاران', '2 members selected')),
            h('button.pt-tmtable-btn', { type: 'button' }, both('تغيير الدور', 'Change role')),
            h('button.pt-tmtable-btn.pt-tmtable-danger', { type: 'button' }, both('إزالة', 'Remove')),
            h('button.pt-tmtable-link.pt-tmtable-clear', { type: 'button' }, both('إلغاء التحديد', 'Clear selection'))
          ),
          h(
            'table.pt-tmtable-table',
            h('caption.pt-tmtable-sr', both('أعضاء المساحة والدعوات', 'Workspace members and invites')),
            h(
              'thead',
              h(
                'tr',
                h(
                  'td.pt-tmtable-tickc',
                  h('input.pt-tmtable-tick', {
                    type: 'checkbox',
                    'aria-label': both('تحديد كل الأعضاء', 'Select all members')
                  })
                ),
                h('th', { scope: 'col' }, both('العضو', 'Member')),
                h('th', { scope: 'col' }, both('الدور', 'Role')),
                h('th', { scope: 'col' }, both('آخر نشاط', 'Last active')),
                h('th', { scope: 'col' }, both('الحالة', 'Status')),
                h('th', { scope: 'col' }, h('span.pt-tmtable-sr', both('الإجراءات', 'Actions')))
              )
            ),
            h(
              'tbody',
              MEMBERS.map(function (m, i) {
                var who = m.n || both(m.e, m.e);
                var tickA = { type: 'checkbox', 'aria-label': both('تحديد ' + who.ar, 'Select ' + who.en) };
                if (m.on) tickA.checked = '';
                if (m.you) tickA.disabled = '';
                return h(
                  m.on ? 'tr.pt-tmtable-on' : m.n ? 'tr' : 'tr.pt-tmtable-wait',
                  h('td.pt-tmtable-tickc', h('input.pt-tmtable-tick', tickA)),
                  h(
                    'th.pt-tmtable-who',
                    { scope: 'row' },
                    m.n ? av('pt-tmtable', m.i, (i % 3) + 1) : av('pt-tmtable', '@', 'wait'),
                    h(
                      'span.pt-tmtable-id',
                      m.n
                        ? h('span.pt-tmtable-name', m.n, m.you ? h('span.pt-tmtable-you', both('أنت', 'You')) : null)
                        : h('span.pt-tmtable-name', h('bdi', m.e)),
                      h('span.pt-tmtable-mail', m.n ? m.e : m.sent)
                    )
                  ),
                  h(
                    'td.pt-tmtable-rolec',
                    m.role === 0
                      ? h('span.pt-tmtable-fixed', SAAS_ROLES[0])
                      : roleSelect('pt-tmtable', SAAS_ROLES, m.role, both('دور ' + who.ar, 'Role of ' + who.en))
                  ),
                  h('td.pt-tmtable-last', { 'data-label': both('آخر نشاط', 'Last active') }, m.n ? m.last : '—'),
                  h(
                    'td.pt-tmtable-state',
                    m.n
                      ? chip('pt-tmtable', 'on', both('نشط', 'Active'))
                      : chip('pt-tmtable', 'wait', both('الدعوة معلّقة', 'Invite pending'))
                  ),
                  h(
                    'td.pt-tmtable-acts',
                    m.you
                      ? null
                      : m.n
                        ? h(
                            'button.pt-tmtable-link.pt-tmtable-remove',
                            { type: 'button', 'aria-label': both('إزالة ' + who.ar, 'Remove ' + who.en) },
                            both('إزالة', 'Remove')
                          )
                        : [
                            h('button.pt-tmtable-link', { type: 'button' }, both('إعادة الإرسال', 'Resend')),
                            h(
                              'button.pt-tmtable-link.pt-tmtable-remove',
                              { type: 'button' },
                              both('إلغاء الدعوة', 'Revoke')
                            )
                          ]
                  )
                );
              })
            )
          ),
          h(
            'details.pt-tmtable-perms',
            h('summary', both('ما يستطيعه كل دور', 'What each role can do')),
            h(
              'ul',
              SAAS_LINES.map(function (l) {
                return h('li', h('b', l[0]), h('span', l[1]));
              })
            )
          )
        ),
        css:
          '.pt-tmtable' +
          BASE +
          kitCss('pt-tmtable') +
          chipCss('pt-tmtable', { on: 'success', wait: 'warning' }) +
          '.pt-tmtable-head { display: grid; gap: var(--space-1); }\n' +
          '.pt-tmtable-seats { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-3); padding: var(--space-4); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }\n' +
          '.pt-tmtable-seatinfo { flex: 1 1 220px; display: grid; gap: var(--space-2); }\n' +
          '.pt-tmtable-seatn { margin: 0; font-size: var(--font-size-base); font-weight: 600; color: var(--color-muted-text); font-family: var(--font-numerals); }\n' +
          '.pt-tmtable-seatn b { font-size: var(--font-size-2xl); color: var(--color-on-surface); }\n' +
          '.pt-tmtable-bar { block-size: 8px; border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-on-surface) 10%, transparent); overflow: clip; }\n' +
          '.pt-tmtable-bar span { display: block; block-size: 100%; border-radius: var(--radius-full); background: var(--color-primary); }\n' +
          '.pt-tmtable-invite { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: end; gap: var(--space-2) var(--space-3); padding: var(--space-4); border: 1px solid color-mix(in srgb, var(--color-primary) 30%, var(--color-border)); border-radius: var(--radius-lg); background: color-mix(in srgb, var(--color-primary) 6%, var(--color-surface)); }\n' +
          '.pt-tmtable-emails { grid-column: 1 / -1; }\n' +
          '.pt-tmtable-emails input { min-block-size: 44px; }\n' +
          '.pt-tmtable-role select { min-block-size: 44px; }\n' +
          '.pt-tmtable-hint { grid-column: 1 / -1; margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-tmtable-tools { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 140px); gap: var(--space-2); }\n' +
          '.pt-tmtable-search input { border-radius: var(--input-radius); }\n' +
          '.pt-tmtable-sel { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); padding: var(--space-3); border: 1px solid color-mix(in srgb, var(--color-primary) 35%, var(--color-border)); border-radius: var(--radius-lg); background: color-mix(in srgb, var(--color-primary) 8%, var(--color-surface)); }\n' +
          '.pt-tmtable-seln { flex: 1 1 100%; margin: 0; font-weight: 700; }\n' +
          '.pt-tmtable-clear { margin-inline-start: auto; text-decoration: underline; }\n' +
          '.pt-tmtable-tick { inline-size: 18px; block-size: 18px; margin: 0; accent-color: var(--color-primary); }\n' +
          '.pt-tmtable-table { display: block; border-collapse: collapse; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); overflow: clip; }\n' +
          '.pt-tmtable-table caption { position: absolute; }\n' +
          '.pt-tmtable-table thead { display: none; }\n' +
          '.pt-tmtable-table tbody { display: block; }\n' +
          '.pt-tmtable-table tbody tr { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; column-gap: var(--space-3); row-gap: var(--space-2); padding: var(--space-3) var(--space-4); }\n' +
          '.pt-tmtable-table tbody tr + tr { border-block-start: 1px solid var(--color-border); }\n' +
          '.pt-tmtable-table tbody tr.pt-tmtable-on { background: color-mix(in srgb, var(--color-primary) 7%, var(--color-surface)); }\n' +
          '.pt-tmtable-table th, .pt-tmtable-table td { padding: 0; text-align: start; font-weight: 400; }\n' +
          '.pt-tmtable-tickc { grid-column: 1; grid-row: 1; display: flex; }\n' +
          '.pt-tmtable-who { grid-column: 2; grid-row: 1; display: flex; align-items: center; gap: var(--space-3); min-inline-size: 0; }\n' +
          '.pt-tmtable-state { grid-column: 3; grid-row: 1; justify-self: end; }\n' +
          '.pt-tmtable-rolec { grid-column: 2 / -1; grid-row: 2; }\n' +
          '.pt-tmtable-last { grid-column: 2; grid-row: 3; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-tmtable-last::before { content: attr(data-label) ": "; }\n' +
          '.pt-tmtable-acts { grid-column: 3; grid-row: 3; display: flex; justify-content: end; gap: var(--space-3); }\n' +
          '.pt-tmtable-id { display: grid; min-inline-size: 0; }\n' +
          '.pt-tmtable-name { font-weight: 700; overflow-wrap: anywhere; }\n' +
          '.pt-tmtable-wait .pt-tmtable-name { font-weight: 600; font-family: var(--font-numerals); }\n' +
          '.pt-tmtable-mail { font-size: var(--font-size-sm); color: var(--color-muted-text); overflow-wrap: anywhere; }\n' +
          '.pt-tmtable-fixed { display: inline-flex; align-items: center; min-block-size: 40px; font-size: var(--font-size-sm); font-weight: 600; }\n' +
          '.pt-tmtable-remove { color: var(--color-danger); }\n' +
          '.pt-tmtable-perms { padding: var(--space-3) var(--space-4); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }\n' +
          '.pt-tmtable-perms summary { min-block-size: 32px; display: flex; align-items: center; color: var(--color-accent-text); font-weight: 600; cursor: pointer; }\n' +
          '.pt-tmtable-perms ul { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--space-2); padding-block-start: var(--space-2); }\n' +
          '.pt-tmtable-perms li { display: flex; flex-wrap: wrap; gap: var(--space-2); font-size: var(--font-size-sm); }\n' +
          '.pt-tmtable-perms li span { color: var(--color-muted-text); }\n' +
          '@media (min-width: 768px) {\n' +
          '  .pt-tmtable { grid-template-columns: minmax(0, 1040px); justify-content: center; padding: var(--space-6); }\n' +
          '  .pt-tmtable-invite { grid-template-columns: minmax(0, 1fr) minmax(0, 180px) auto; }\n' +
          '  .pt-tmtable-emails { grid-column: auto; }\n' +
          '  .pt-tmtable-tools { grid-template-columns: minmax(0, 320px) minmax(0, 180px); }\n' +
          '  .pt-tmtable-seln { flex: none; margin-inline-end: var(--space-2); }\n' +
          '  .pt-tmtable-table { display: table; inline-size: 100%; border-collapse: separate; border-spacing: 0; }\n' +
          '  .pt-tmtable-table thead { display: table-header-group; }\n' +
          '  .pt-tmtable-table tbody { display: table-row-group; }\n' +
          '  .pt-tmtable-table tr, .pt-tmtable-table tbody tr { display: table-row; padding: 0; }\n' +
          '  .pt-tmtable-table th, .pt-tmtable-table td { display: table-cell; padding: var(--space-3); border-block-end: 1px solid var(--color-border); vertical-align: middle; }\n' +
          '  .pt-tmtable-table tbody tr:last-child > * { border-block-end: 0; }\n' +
          '  .pt-tmtable-table thead th, .pt-tmtable-table thead td { font-size: var(--font-size-sm); font-weight: 600; color: var(--color-muted-text); background: color-mix(in srgb, var(--color-on-surface) 4%, var(--color-surface)); }\n' +
          '  .pt-tmtable-table .pt-tmtable-tickc { inline-size: 1%; padding-inline-start: var(--space-4); }\n' +
          '  .pt-tmtable-who > * { vertical-align: middle; }\n' +
          '  .pt-tmtable-who .pt-tmtable-av { margin-inline-end: var(--space-3); }\n' +
          '  .pt-tmtable-id { display: inline-grid; }\n' +
          '  .pt-tmtable-rolec { inline-size: 150px; }\n' +
          '  .pt-tmtable-last { font-size: var(--font-size-base); color: var(--color-on-surface); }\n' +
          '  .pt-tmtable-last::before { content: none; }\n' +
          '  .pt-tmtable-table .pt-tmtable-acts { text-align: end; white-space: nowrap; }\n' +
          '  .pt-tmtable-acts > * + * { margin-inline-start: var(--space-3); }\n' +
          '}'
      },
      {
        id: 'invite',
        name: both('الدعوة أولًا', 'Invite first'),
        fit: both(
          'لمشروع أو مساحة صغيرة تكثر فيها الدعوات: أعضاء المشروع وأدوارهم',
          'For a project or a small space where inviting comes first: a project’s members and roles'
        ),
        layout: both(
          [
            'في الأعلى العنوان واسم المشروع، ثم بطاقة الدعوة بارزة بخلفية خفيفة من لون الأساسي: حقل نص لعدة عناوين بريد بينها فاصلة، ثم اختيار الدور بطاقاتٍ صغيرة لكلٍّ منها اسم الدور وسطر يشرحه (مالك، عضو، ضيف)، ثم الزر الأساسي «إرسال الدعوات».',
            'ثم «الأعضاء» وعددهم: صفوف بسيطة في بطاقة واحدة، في كل صف صورة مستديرة والاسم والبريد وآخر نشاط، ثم قائمة الدور تُغيَّر في مكانها، وزر «إزالة» بلون الخطر في النهاية؛ صف المالك فيه «أنت» ودوره كلمة ثابتة.',
            'ثم «بانتظار القبول» مجموعة مستقلة: لكل دعوة البريد وتاريخ الإرسال والدور، و«إعادة الإرسال» و«إلغاء الدعوة».',
            'الإزالة لا تتم إلا بعد تأكيد: نافذة حوار مغلقة حتى يُضغط «إزالة»، فيها السؤال بالاسم وما يحدث للمهام، و«تراجع» و«إزالة» بلون الخطر.',
            'على الجوال: اختيارات الدور تحت بعضها، وفي كل صف عضو الصورة والاسم و«إزالة» في السطر الأول، ثم آخر نشاط وقائمة الدور في الثاني.',
            'من 768px: عمود واحد في الوسط بعرض أقصاه 760px، اختيارات الدور الثلاثة في صف، وكل عضو في سطر واحد.'
          ],
          [
            'At the top the title and the project name, then the invite card, prominent on a light tint of the primary colour: a text box for several email addresses separated by commas, then the role choice as small cards, each with the role’s name and a line that explains it (owner, member, guest), then the primary «Send invites» key.',
            'Then «Members» and their count: simple rows in one card, each with a round picture, the name, the email and last active, then the role list changed in place, and a «Remove» key in the danger colour at the end; the owner’s row shows «You» and the role as a fixed word.',
            'Then «Waiting to accept» as a group of its own: each invite with its email, the date sent and the role, and «Resend» and «Revoke».',
            'Removing happens only after a confirmation: a dialog, closed until «Remove» is pressed, asks by name and says what happens to the tasks, with «Cancel» and «Remove» in the danger colour.',
            'On a phone: the role choices stack, and each member row has the picture, the name and «Remove» on its first line, then last active and the role list on the second.',
            'From 768px: one centred column at most 760px wide, the three role choices in a row, and each member on one line.'
          ]
        ),
        tree: h(
          'main.pt-tminvite',
          h(
            'header.pt-tminvite-head',
            h('h1.pt-tminvite-title', both('أعضاء المشروع', 'Project members')),
            h('p.pt-tminvite-sub', both('إطلاق تطبيق المتجر · 5 أعضاء', 'Store app launch · 5 members'))
          ),
          h(
            'form.pt-tminvite-card',
            { 'aria-labelledby': 'pt-tminvite-h' },
            h(
              'h2.pt-tminvite-h2',
              { id: 'pt-tminvite-h' },
              both('ادعُ أشخاصًا إلى المشروع', 'Invite people to the project')
            ),
            h(
              'label.pt-tminvite-field',
              h('span.pt-tminvite-lab', both('عناوين البريد', 'Email addresses')),
              h('textarea', { rows: '2', dir: 'auto', placeholder: 'hind@rawasi.sa, omar@rawasi.sa' }),
              h(
                'span.pt-tminvite-hint',
                both('عنوان واحد أو أكثر، افصل بينها بفاصلة', 'One address or more, separated by commas')
              )
            ),
            h(
              'fieldset.pt-tminvite-roles',
              h('legend.pt-tminvite-lab', both('الدور', 'Role')),
              PROJECT_ROLES.map(function (r, i) {
                var a = { type: 'radio', name: 'pt-tminvite-role', value: String(i) };
                if (i === 1) a.checked = '';
                return h(
                  'label.pt-tminvite-opt',
                  h('input', a),
                  h('span.pt-tminvite-optname', r),
                  h('span.pt-tminvite-optline', ROLE_LINES[i])
                );
              })
            ),
            h('button.pt-tminvite-add', { type: 'submit' }, both('إرسال الدعوات', 'Send invites'))
          ),
          h(
            'section.pt-tminvite-group',
            { 'aria-labelledby': 'pt-tminvite-m' },
            h('h2.pt-tminvite-h2', { id: 'pt-tminvite-m' }, both('الأعضاء', 'Members'), h('span.pt-tminvite-n', '5')),
            h(
              'ul.pt-tminvite-rows',
              PEOPLE.map(function (p, i) {
                return h(
                  'li.pt-tminvite-row',
                  av('pt-tminvite', p[1], (i % 3) + 1),
                  h(
                    'div.pt-tminvite-who',
                    h('span.pt-tminvite-name', p[0], p[5] ? h('span.pt-tminvite-you', both('أنت', 'You')) : null),
                    h('span.pt-tminvite-mail', p[2])
                  ),
                  h('span.pt-tminvite-last', p[4]),
                  p[3] === 0
                    ? h('span.pt-tminvite-fixed', PROJECT_ROLES[0])
                    : roleSelect('pt-tminvite', PROJECT_ROLES, p[3], both('دور ' + p[0].ar, 'Role of ' + p[0].en)),
                  p[5]
                    ? h('span.pt-tminvite-keep')
                    : h(
                        'button.pt-tminvite-remove',
                        {
                          type: 'button',
                          'aria-haspopup': 'dialog',
                          'aria-controls': 'pt-tminvite-confirm',
                          'aria-label': both('إزالة ' + p[0].ar, 'Remove ' + p[0].en)
                        },
                        both('إزالة', 'Remove')
                      )
                );
              })
            )
          ),
          h(
            'section.pt-tminvite-group',
            { 'aria-labelledby': 'pt-tminvite-w' },
            h(
              'h2.pt-tminvite-h2',
              { id: 'pt-tminvite-w' },
              both('بانتظار القبول', 'Waiting to accept'),
              h('span.pt-tminvite-n', '2')
            ),
            h(
              'ul.pt-tminvite-rows',
              [
                ['hind@rawasi.sa', both('أُرسلت 5 ديسمبر · عضو', 'Sent 5 Dec · Member')],
                ['omar.alqahtani@sahm.sa', both('أُرسلت 7 ديسمبر · ضيف', 'Sent 7 Dec · Guest')]
              ].map(function (w) {
                return h(
                  'li.pt-tminvite-row.pt-tminvite-wait',
                  av('pt-tminvite', '@', 'wait'),
                  h(
                    'div.pt-tminvite-who',
                    h('span.pt-tminvite-name', h('bdi', w[0])),
                    h('span.pt-tminvite-mail', w[1])
                  ),
                  h(
                    'div.pt-tminvite-keys',
                    h('button.pt-tminvite-link', { type: 'button' }, both('إعادة الإرسال', 'Resend')),
                    h('button.pt-tminvite-link.pt-tminvite-revoke', { type: 'button' }, both('إلغاء الدعوة', 'Revoke'))
                  )
                );
              })
            )
          ),
          h(
            'dialog.pt-tminvite-confirm',
            { id: 'pt-tminvite-confirm', 'aria-labelledby': 'pt-tminvite-q' },
            h(
              'form',
              { method: 'dialog' },
              h(
                'h2.pt-tminvite-h2',
                { id: 'pt-tminvite-q' },
                both('إزالة فهد العتيبي من المشروع؟', 'Remove Fahad Al-Otaibi from the project?')
              ),
              h(
                'p.pt-tminvite-sub',
                both(
                  'يفقد الوصول إلى المشروع فورًا، وتبقى مهامه مسندة إليه حتى تنقلها لغيره.',
                  'He loses access to the project at once; his tasks stay assigned to him until you move them.'
                )
              ),
              h(
                'div.pt-tminvite-dkeys',
                h('button.pt-tminvite-btn', { value: 'cancel' }, both('تراجع', 'Cancel')),
                h('button.pt-tminvite-btn.pt-tminvite-danger', { value: 'remove' }, both('إزالة', 'Remove'))
              )
            )
          )
        ),
        css:
          '.pt-tminvite' +
          BASE +
          kitCss('pt-tminvite') +
          '.pt-tminvite-head { display: grid; gap: var(--space-1); }\n' +
          '.pt-tminvite-card { display: grid; gap: var(--space-4); padding: var(--space-5); border: 1px solid color-mix(in srgb, var(--color-primary) 35%, var(--color-border)); border-radius: var(--radius-lg); background: color-mix(in srgb, var(--color-primary) 7%, var(--color-surface)); box-shadow: var(--shadow-sm); }\n' +
          '.pt-tminvite-field textarea { min-block-size: 72px; padding-block: var(--space-2); resize: vertical; }\n' +
          '.pt-tminvite-hint { font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-tminvite-roles { display: grid; gap: var(--space-2); margin: 0; padding: 0; border: 0; min-inline-size: 0; }\n' +
          '.pt-tminvite-roles legend { padding: 0; margin-block-end: var(--space-2); }\n' +
          '.pt-tminvite-opt { display: grid; grid-template-columns: auto minmax(0, 1fr); column-gap: var(--space-3); align-items: start; padding: var(--space-3); border: 1px solid var(--color-border); border-radius: var(--radius-md); background: var(--color-surface); cursor: pointer; }\n' +
          '.pt-tminvite-opt:has(input:checked) { border-color: var(--color-primary); box-shadow: inset 0 0 0 1px var(--color-primary); }\n' +
          '.pt-tminvite-opt input { grid-row: 1 / 3; margin: 0; margin-block-start: 3px; inline-size: 18px; block-size: 18px; accent-color: var(--color-primary); }\n' +
          '.pt-tminvite-optname { font-weight: 700; }\n' +
          '.pt-tminvite-optline { font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-tminvite-add { justify-self: start; }\n' +
          '.pt-tminvite-group { display: grid; gap: var(--space-2); }\n' +
          '.pt-tminvite-group .pt-tminvite-h2 { display: flex; align-items: center; gap: var(--space-2); font-size: var(--font-size-base); }\n' +
          '.pt-tminvite-n { padding-inline: var(--space-2); border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-on-surface) 8%, var(--color-surface)); font-size: var(--font-size-sm); font-family: var(--font-numerals); color: var(--color-muted-text); }\n' +
          '.pt-tminvite-rows { list-style: none; margin: 0; padding: 0; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }\n' +
          '.pt-tminvite-row { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; column-gap: var(--space-3); row-gap: var(--space-2); padding: var(--space-3) var(--space-4); }\n' +
          '.pt-tminvite-row + .pt-tminvite-row { border-block-start: 1px solid var(--color-border); }\n' +
          '.pt-tminvite-av { grid-row: 1; }\n' +
          '.pt-tminvite-who { grid-column: 2; grid-row: 1; display: grid; min-inline-size: 0; }\n' +
          '.pt-tminvite-name { font-weight: 700; overflow-wrap: anywhere; }\n' +
          '.pt-tminvite-wait .pt-tminvite-name { font-weight: 600; }\n' +
          '.pt-tminvite-mail { font-size: var(--font-size-sm); color: var(--color-muted-text); overflow-wrap: anywhere; }\n' +
          '.pt-tminvite-remove, .pt-tminvite-keep { grid-column: 3; grid-row: 1; }\n' +
          '.pt-tminvite-remove { justify-self: end; min-block-size: 36px; padding-inline: var(--space-2); border: 0; background: none; color: var(--color-danger); font: inherit; font-size: var(--font-size-sm); font-weight: 600; }\n' +
          '.pt-tminvite-last { grid-column: 2; grid-row: 2; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-tminvite-pick, .pt-tminvite-fixed { grid-column: 3; grid-row: 2; inline-size: auto; min-inline-size: 104px; }\n' +
          '.pt-tminvite-fixed { display: inline-flex; align-items: center; justify-content: center; min-block-size: 40px; font-size: var(--font-size-sm); font-weight: 600; color: var(--color-muted-text); }\n' +
          '.pt-tminvite-keys { grid-column: 2 / -1; grid-row: 2; display: flex; flex-wrap: wrap; gap: var(--space-4); }\n' +
          '.pt-tminvite-revoke { color: var(--color-danger); }\n' +
          '.pt-tminvite-confirm { max-inline-size: min(420px, 90%); padding: var(--space-5); border: 1px solid var(--color-border); border-radius: var(--radius-lg); background: var(--color-surface); color: var(--color-on-surface); box-shadow: var(--shadow-lg); }\n' +
          '.pt-tminvite-confirm form { display: grid; gap: var(--space-3); }\n' +
          '.pt-tminvite-dkeys { display: flex; justify-content: end; gap: var(--space-2); }\n' +
          '@media (min-width: 768px) {\n' +
          '  .pt-tminvite { grid-template-columns: minmax(0, 760px); justify-content: center; padding: var(--space-6); gap: var(--space-5); }\n' +
          '  .pt-tminvite-roles { grid-template-columns: repeat(3, minmax(0, 1fr)); }\n' +
          '  .pt-tminvite-roles legend { margin-block-end: var(--space-2); }\n' +
          '  .pt-tminvite-row { grid-template-columns: auto minmax(0, 1fr) minmax(0, 150px) 130px 64px; }\n' +
          '  .pt-tminvite-who { grid-column: 2; }\n' +
          '  .pt-tminvite-last { grid-column: 3; grid-row: 1; }\n' +
          '  .pt-tminvite-pick, .pt-tminvite-fixed { grid-column: 4; grid-row: 1; inline-size: 100%; }\n' +
          '  .pt-tminvite-remove, .pt-tminvite-keep { grid-column: 5; justify-self: end; }\n' +
          '  .pt-tminvite-keys { grid-column: 3 / -1; grid-row: 1; justify-content: end; }\n' +
          '}'
      },
      {
        id: 'roles',
        name: both('الموظفون وجدول الصلاحيات', 'Staff and a permissions matrix'),
        fit: both(
          'لأدوار ثابتة بصلاحيات مفصّلة: موظفو المتجر والفروع وما يسمح به كل دور',
          'For fixed roles with detailed permissions: a shop’s staff and branches and what each role allows'
        ),
        layout: both(
          [
            'في الأعلى العنوان وعدد الموظفين والفروع في البداية، وفي النهاية رابط «سجل التدقيق» والزر الأساسي «+ دعوة موظف» (بالجوال أو البريد).',
            'ثم قائمة الموظفين في بطاقة: لكل موظف صورة مستديرة والاسم والجوال بالأرقام، والدور شارة، والفروع، والحالة شارة بنقطة وكلمة («نشط»، «موقوف»، «الدعوة معلّقة»)، وآخر نشاط، والإجراءات: «إعادة تعيين الرمز» للكاشير، و«إيقاف» أو «تفعيل»؛ تحتها سطر «الإيقاف بدل الحذف: يبقى الاسم في السجلات».',
            'ثم «صلاحيات الأدوار»: جدول الأدوار فيه أعمدة (المالك، مدير الفرع، الكاشير، أمين المخزون) والصلاحيات صفوف (الاسترداد، خصم فوق الحد، إلغاء سطر، فتح الدرج دون بيع، تعديل الأسعار، رؤية التكلفة والربح، اعتماد الجرد).',
            'كل خانة ✓ بلون النجاح أو شرطة باهتة، ولكلٍّ كلمة لقارئ الشاشة («مسموح»، «غير مسموح»)؛ وزر «تعديل الصلاحيات» بإطار في رأس القسم.',
            'على الجوال: يعرض الجدول دورًا واحدًا مختارًا بمبدّل مقسّم فوقه (الأدوار الأربعة)، فيصير عمودين: الصلاحية وخانة الدور، ولا تمرير جانبي؛ وكل موظف صف مكدّس: الصورة والاسم والجوال والحالة في النهاية، ثم الدور والفروع، ثم آخر نشاط، ثم الإجراءات.',
            'من 768px: الموظفون صفوف بأعمدة متحاذية بعرض الصفحة، وتحتها الجدول كاملًا بأعمدة الأدوار الأربعة بعرض الصفحة، ويختفي المبدّل.'
          ],
          [
            'At the top the title and the number of staff and branches at the start, and at the end an «Audit log» link and the primary «+ Invite staff» key (by mobile or email).',
            'Then the staff list in a card: for each person a round picture, the name and the mobile in numerals, the role as a tag, the branches, the status as a chip with a dot and a word («Active», «Deactivated», «Invite pending»), last active, and the actions: «Reset PIN» for a cashier, and «Deactivate» or «Activate»; under it a line «Deactivate instead of delete: the name stays in the records».',
            'Then «Role permissions»: a matrix with the roles as columns (owner, branch manager, cashier, stock keeper) and the abilities as rows (refunds, a discount over the limit, voiding a line, opening the drawer without a sale, editing prices, seeing cost and profit, approving counts).',
            'Each cell is a ✓ in the success colour or a faint dash, each with words for a screen reader («Allowed», «Not allowed»); an outlined «Edit permissions» key in the section’s head.',
            'On a phone: the matrix shows one chosen role with a segmented switch above it (the four roles), so it becomes two columns, the ability and the role’s cell, with no sideways scrolling; each person is a stacked row: picture, name and mobile with the status at the end, then the role and branches, then last active, then the actions.',
            'From 768px: the staff as rows with aligned columns across the page, and under them the full matrix with all four role columns across the page; the switch is gone.'
          ]
        ),
        tree: h(
          'main.pt-tmroles',
          h(
            'header.pt-tmroles-head',
            h(
              'div.pt-tmroles-heading',
              h('h1.pt-tmroles-title', both('الموظفون والصلاحيات', 'Staff and permissions')),
              h('p.pt-tmroles-sub', both('5 موظفين في 3 فروع', '5 staff in 3 branches'))
            ),
            h(
              'div.pt-tmroles-acts',
              h('a.pt-tmroles-link', { href: '#' }, both('سجل التدقيق', 'Audit log')),
              h('button.pt-tmroles-add', { type: 'button' }, both('+ دعوة موظف', '+ Invite staff'))
            )
          ),
          h(
            'section.pt-tmroles-staff',
            { 'aria-labelledby': 'pt-tmroles-s' },
            h('h2.pt-tmroles-h2.pt-tmroles-sr', { id: 'pt-tmroles-s' }, both('الموظفون', 'Staff')),
            h(
              'ul.pt-tmroles-rows',
              STAFF.map(function (s, i) {
                var acts = [];
                if (s.pin)
                  acts.push(h('button.pt-tmroles-btn', { type: 'button' }, both('إعادة تعيين الرمز', 'Reset PIN')));
                if (s.st === 'on' && !s.you)
                  acts.push(h('button.pt-tmroles-btn', { type: 'button' }, both('إيقاف', 'Deactivate')));
                if (s.st === 'off')
                  acts.push(h('button.pt-tmroles-btn', { type: 'button' }, both('تفعيل', 'Activate')));
                if (s.st === 'wait')
                  acts.push(h('button.pt-tmroles-btn', { type: 'button' }, both('إعادة الإرسال', 'Resend')));
                return h(
                  s.st === 'off' ? 'li.pt-tmroles-row.pt-tmroles-off' : 'li.pt-tmroles-row',
                  h(
                    'div.pt-tmroles-who',
                    av('pt-tmroles', s.i, (i % 3) + 1),
                    h(
                      'span.pt-tmroles-id',
                      h('span.pt-tmroles-name', s.n, s.you ? h('span.pt-tmroles-you', both('أنت', 'You')) : null),
                      h('span.pt-tmroles-mob', { dir: 'ltr' }, s.m)
                    )
                  ),
                  h(
                    'div.pt-tmroles-where',
                    h('span.pt-tmroles-tag', SHOP_ROLES[s.role]),
                    h('span.pt-tmroles-br', s.br)
                  ),
                  h('div.pt-tmroles-state', chip('pt-tmroles', s.st, STAFF_ST[s.st][0])),
                  h('p.pt-tmroles-last', h('span.pt-tmroles-sr', both('آخر نشاط: ', 'Last active: ')), s.last),
                  h('div.pt-tmroles-keys', acts)
                );
              })
            ),
            h(
              'p.pt-tmroles-note',
              both(
                'الإيقاف بدل الحذف: يبقى اسم الموظف في الفواتير والسجلات.',
                'Deactivate instead of delete: the person’s name stays on receipts and in the records.'
              )
            )
          ),
          h(
            'section.pt-tmroles-perms',
            { 'aria-labelledby': 'pt-tmroles-p' },
            h(
              'div.pt-tmroles-phead',
              h(
                'div.pt-tmroles-heading',
                h('h2.pt-tmroles-h2', { id: 'pt-tmroles-p' }, both('صلاحيات الأدوار', 'Role permissions')),
                h('p.pt-tmroles-sub', both('ما يسمح به كل دور في كل الفروع', 'What each role allows in every branch'))
              ),
              h('button.pt-tmroles-btn', { type: 'button' }, both('تعديل الصلاحيات', 'Edit permissions'))
            ),
            h(
              'fieldset.pt-tmroles-switch',
              h('legend.pt-tmroles-sr', both('اعرض صلاحيات دور', 'Show the permissions of a role')),
              SHOP_ROLES.map(function (r, i) {
                var a = { type: 'radio', name: 'pt-tmroles-role', value: String(i) };
                if (i === SHOWN) a.checked = '';
                return h('label.pt-tmroles-seg', h('input.pt-tmroles-sr', a), h('span', r));
              })
            ),
            h(
              'table.pt-tmroles-grid',
              h('caption.pt-tmroles-sr', both('الصلاحيات لكل دور', 'Permissions by role')),
              h(
                'thead',
                h(
                  'tr',
                  h('th', { scope: 'col' }, both('الصلاحية', 'Ability')),
                  SHOP_ROLES.map(function (r, i) {
                    return h(
                      i === SHOWN ? 'th.pt-tmroles-col.pt-tmroles-shown' : 'th.pt-tmroles-col',
                      { scope: 'col' },
                      r
                    );
                  })
                )
              ),
              h(
                'tbody',
                ABILITIES.map(function (a) {
                  return h(
                    'tr',
                    h('th', { scope: 'row' }, a[0]),
                    a[1].map(function (v, i) {
                      return h(
                        i === SHOWN ? 'td.pt-tmroles-col.pt-tmroles-shown' : 'td.pt-tmroles-col',
                        v
                          ? [
                              h('span.pt-tmroles-yes', { 'aria-hidden': 'true' }, '✓'),
                              h('span.pt-tmroles-sr', both('مسموح', 'Allowed'))
                            ]
                          : [
                              h('span.pt-tmroles-no', { 'aria-hidden': 'true' }, '—'),
                              h('span.pt-tmroles-sr', both('غير مسموح', 'Not allowed'))
                            ]
                      );
                    })
                  );
                })
              )
            )
          )
        ),
        css:
          '.pt-tmroles' +
          BASE +
          kitCss('pt-tmroles') +
          chipCss('pt-tmroles', { on: 'success', off: 'muted', wait: 'warning' }) +
          '.pt-tmroles-head, .pt-tmroles-phead { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-3); }\n' +
          '.pt-tmroles-heading { display: grid; gap: var(--space-1); }\n' +
          '.pt-tmroles-acts { display: flex; align-items: center; gap: var(--space-4); }\n' +
          '.pt-tmroles-staff { display: grid; gap: var(--space-2); }\n' +
          '.pt-tmroles-rows { list-style: none; margin: 0; padding: 0; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }\n' +
          '.pt-tmroles-row { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: var(--space-2) var(--space-3); padding: var(--space-3) var(--space-4); }\n' +
          '.pt-tmroles-row + .pt-tmroles-row { border-block-start: 1px solid var(--color-border); }\n' +
          '.pt-tmroles-off .pt-tmroles-who, .pt-tmroles-off .pt-tmroles-where { opacity: 0.6; }\n' +
          '.pt-tmroles-who { display: flex; align-items: center; gap: var(--space-3); min-inline-size: 0; }\n' +
          '.pt-tmroles-id { display: grid; min-inline-size: 0; }\n' +
          '.pt-tmroles-name { font-weight: 700; }\n' +
          '.pt-tmroles-mob { justify-self: start; font-size: var(--font-size-sm); color: var(--color-muted-text); font-family: var(--font-numerals); }\n' +
          '.pt-tmroles-who { grid-column: 1; grid-row: 1; }\n' +
          '.pt-tmroles-state { grid-column: 2; grid-row: 1; justify-self: end; }\n' +
          '.pt-tmroles-where { grid-column: 1 / -1; grid-row: 2; display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); padding-inline-start: 48px; }\n' +
          '.pt-tmroles-tag { padding: 2px var(--space-2); border-radius: var(--radius-sm); background: color-mix(in srgb, var(--color-secondary) 16%, var(--color-surface)); font-size: var(--font-size-sm); font-weight: 600; }\n' +
          '.pt-tmroles-br { font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-tmroles-last { grid-column: 1 / -1; grid-row: 3; margin: 0; padding-inline-start: 48px; font-size: var(--font-size-sm); color: var(--color-muted-text); font-family: var(--font-numerals); }\n' +
          '.pt-tmroles-keys { grid-column: 1 / -1; grid-row: 4; display: flex; flex-wrap: wrap; justify-content: start; padding-inline-start: 48px; gap: var(--space-2); }\n' +
          '.pt-tmroles-keys:empty { display: none; }\n' +
          '.pt-tmroles-note { margin: 0; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-tmroles-perms { display: grid; gap: var(--space-3); padding: var(--space-4); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }\n' +
          '.pt-tmroles-switch { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 2px; margin: 0; padding: 3px; border: 0; border-radius: var(--radius-md); background: color-mix(in srgb, var(--color-on-surface) 7%, var(--color-surface)); min-inline-size: 0; }\n' +
          '.pt-tmroles-seg { display: grid; place-items: center; min-block-size: 44px; padding-inline: var(--space-1); border-radius: var(--radius-sm); font-size: var(--font-size-sm); font-weight: 600; text-align: center; line-height: 1.25; color: var(--color-muted-text); cursor: pointer; }\n' +
          '.pt-tmroles-seg:has(input:checked) { background: var(--color-surface); color: var(--color-on-surface); box-shadow: var(--shadow-sm); }\n' +
          '.pt-tmroles-seg:has(input:focus-visible) { outline: 2px solid var(--color-focus-ring); }\n' +
          '.pt-tmroles-grid { inline-size: 100%; border-collapse: collapse; }\n' +
          '.pt-tmroles-grid th, .pt-tmroles-grid td { padding: var(--space-3) var(--space-2); border-block-end: 1px solid var(--color-border); text-align: start; font-weight: 400; }\n' +
          '.pt-tmroles-grid tbody tr:last-child > * { border-block-end: 0; }\n' +
          '.pt-tmroles-grid thead th { font-size: var(--font-size-sm); font-weight: 600; color: var(--color-muted-text); }\n' +
          '.pt-tmroles-grid .pt-tmroles-col { inline-size: 30%; text-align: center; }\n' +
          '.pt-tmroles-col:not(.pt-tmroles-shown) { display: none; }\n' +
          '.pt-tmroles-yes { color: var(--color-success); font-weight: 700; font-size: var(--font-size-lg); }\n' +
          '.pt-tmroles-no { color: var(--color-muted-text); opacity: 0.55; }\n' +
          '@media (min-width: 768px) {\n' +
          '  .pt-tmroles { padding: var(--space-6); gap: var(--space-5); }\n' +
          '  .pt-tmroles-row { grid-template-columns: minmax(0, 2fr) minmax(0, 2fr) minmax(0, 1.2fr) minmax(0, 1.3fr) minmax(0, 1.6fr); }\n' +
          '  .pt-tmroles-row > * { grid-column: auto; grid-row: auto; }\n' +
          '  .pt-tmroles-where { padding-inline-start: 0; }\n' +
          '  .pt-tmroles-state { justify-self: start; }\n' +
          '  .pt-tmroles-last { padding-inline-start: 0; }\n' +
          '  .pt-tmroles-keys { justify-content: end; padding-inline-start: 0; }\n' +
          '  .pt-tmroles-perms { padding: var(--space-5); }\n' +
          '  .pt-tmroles-switch { display: none; }\n' +
          '  .pt-tmroles-col:not(.pt-tmroles-shown) { display: table-cell; }\n' +
          '  .pt-tmroles-grid .pt-tmroles-col { inline-size: 15%; }\n' +
          '  .pt-tmroles-grid th, .pt-tmroles-grid td { padding-inline: var(--space-3); }\n' +
          '}'
      }
    ]
  };
});
