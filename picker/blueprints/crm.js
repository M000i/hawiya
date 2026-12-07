/*
 * Customer relationships, CRM (catalog plan, phase 2, 2026-12-07): a work tool for a B2B sales team: companies and
 * the people in them, deals that move through stages to won or lost, the activity and tasks around them, and the
 * numbers a manager follows. Its users, screens, features, data, navigation and ready texts; js/core/blueprints.js
 * holds its name and project types (web app and dashboard) and loads this file when the CRM is chosen. The example
 * that draws it is scenes/sales.js (its visit() moves the example to a screen). Browser: registers on
 * window.Hawiya.blueprints; Node: require.
 */
(function (root, factory) {
  if (typeof module === 'object' && module && module.exports)
    module.exports = factory(require('../js/core/blueprints.js'));
  else root.Hawiya.blueprints.register(factory(root.Hawiya.blueprints));
})(typeof self !== 'undefined' ? self : this, function (bp) {
  'use strict';

  var both = bp.both;
  var screen = bp.screen;
  var ACCOUNT = bp.parts.ACCOUNT;

  return {
    id: 'crm',
    summary: both(
      'نظام لإدارة علاقات العملاء لفريق مبيعات يبيع للشركات: الشركات والأشخاص فيها، والصفقات تنتقل بين المراحل حتى الربح أو الخسارة، والأنشطة والمهام حولها، ولوحة أرقام يتابعها المدير.',
      'A customer relationship tool for a team that sells to companies: the companies and the people in them, deals that move through stages to won or lost, the activities and tasks around them, and a board of numbers the manager follows.'
    ),
    users: [
      [
        'admin',
        both('مدير النظام', 'Admin'),
        both(
          'يدعو المستخدمين ويحدد أدوارهم، ويضبط المراحل والحقول، ويرى سجل التعديلات كاملًا، وهو وحده يحذف البيانات نهائيًا.',
          'Invites the users and sets their roles, sets the stages and fields, sees the full change log, and is the only one who deletes data for good.'
        )
      ],
      [
        'manager',
        both('مدير المبيعات', 'Sales manager'),
        both(
          'يرى صفقات فريقه كلها وأرقامه، ويوزّع الصفقات والعملاء على المندوبين، ويحدد أهداف كل ربع، ويصدّر التقارير.',
          'Sees all of the team’s deals and numbers, assigns deals and customers to reps, sets each quarter’s quotas, and exports the reports.'
        )
      ],
      [
        'rep',
        both('مندوب المبيعات', 'Sales rep'),
        both(
          'يعمل على صفقاته وعملائه: ينقل الصفقات بين المراحل ويسجّل المكالمات والملاحظات ويُنجز مهامه، ولا يرى صفقات غيره إلا إن سمح دوره.',
          'Works on their own deals and customers: moves deals between stages, logs calls and notes and gets tasks done, and sees others’ deals only when the role allows it.'
        )
      ]
    ],
    screens: [
      screen('signin', {
        required: true,
        preview: 'account',
        variants: { element: 'account', part: 'layout', values: ACCOUNT },
        name: both('الدخول', 'Sign in'),
        purpose: both(
          'يدخل موظف الشركة إلى حسابه بأمان، ولا يدخل أحد من خارجها دون دعوة.',
          'A company employee signs in safely, and no one from outside gets in without an invitation.'
        ),
        sections: both(
          [
            'البريد الإلكتروني للعمل وكلمة المرور',
            'الدخول بحساب الشركة (Microsoft أو Google) إن فعّله مدير النظام',
            'التحقق بخطوتين: رمز من تطبيق المصادقة أو رسالة إلى جوال يبدأ بـ 05',
            '«تذكّر هذا الجهاز 30 يومًا»',
            '«نسيت كلمة المرور؟» برابط يصل إلى البريد',
            'قبول الدعوة: يفتح الرابط صفحة لاختيار كلمة المرور، والبريد مكتوب ولا يتغيّر'
          ],
          [
            'Work email and password',
            'Sign in with the company account (Microsoft or Google) when the admin turned it on',
            'Two-step check: a code from an authenticator app or a text to a mobile starting with 05',
            '«Remember this device for 30 days»',
            '«Forgot the password?» with a link sent to the email',
            'Accepting an invitation: the link opens a page to choose a password, with the email filled in and fixed'
          ]
        ),
        states: both(
          [
            ['بيانات خاطئة', 'رسالة واحدة «البريد أو كلمة المرور غير صحيحة» لا تكشف أيهما الخطأ.'],
            ['حساب مقفل', 'بعد 5 محاولات خاطئة يُقفل الدخول 15 دقيقة ويصل بريد بذلك.'],
            ['دعوة منتهية', 'الرابط بعد 7 أيام يعرض «انتهت الدعوة، اطلب دعوة جديدة من مدير النظام».']
          ],
          [
            ['Wrong details', 'One message, «The email or password is wrong», that does not say which.'],
            ['Account locked', 'After 5 wrong tries sign-in locks for 15 minutes and an email says so.'],
            ['Invitation expired', 'After 7 days the link shows «The invitation expired; ask the admin for a new one».']
          ]
        ),
        acceptance: both(
          [
            'لا يوجد تسجيل ذاتي: لا يدخل إلا من دعاه مدير النظام، ورسالة الخطأ لا تكشف إن كان البريد مسجّلًا.',
            'المستخدم الموقوف لا يدخل، وتنتهي جلساته المفتوحة خلال دقيقة من إيقافه.'
          ],
          [
            'There is no self sign-up: only people the admin invited get in, and the error never tells whether an email is registered.',
            'A suspended user cannot sign in, and their open sessions end within a minute of the suspension.'
          ]
        )
      }),
      screen('overview', {
        required: true,
        preview: 'sales',
        name: both('نظرة عامة', 'Overview'),
        purpose: both(
          'يعرف المدير في نظرة واحدة أين يقف الفريق من هدف الربع، وأين تتعثر الصفقات.',
          'The manager sees at a glance where the team stands against the quarter’s quota, and where deals get stuck.'
        ),
        sections: both(
          [
            'تبويبات الفرق (كل الفرق، الرياض، جدة، الدمام) تصفّي الصفحة كلها',
            'خمسة أرقام: قيمة الصفقات المفتوحة (والمرجّحة بالاحتمال)، المربوح هذا الربع، نسبة الربح، متوسط الصفقة، مدة البيع، ولكل رقم تغيّره عن الربع الماضي',
            'هدف الربع في قوس: المربوح، الهدف، المتوقع حتى اليوم، والمطلوب كل أسبوع',
            'الإيراد بالشهر مقابل الهدف الشهري',
            'مصادر العملاء المحتملين، والتحويل بين المراحل',
            'ترتيب المندوبين بالمربوح مقابل أهدافهم، واسم المندوب يفتح صفقاته',
            '«صدّر التقرير» بملف Excel أو PDF بالتصفية الظاهرة'
          ],
          [
            'Team tabs (all teams, Riyadh, Jeddah, Dammam) filter the whole page',
            'Five numbers: open pipeline value (and weighted by likelihood), won this quarter, win rate, average deal, sales cycle, each with its change from last quarter',
            'The quarter’s quota as an arc: won, quota, expected by today, and what is needed each week',
            'Revenue by month against the monthly target',
            'Where leads come from, and conversion between stages',
            'The reps’ leaderboard by won against quota; a rep’s name opens their deals',
            '«Export the report» as an Excel or PDF file with the filter shown'
          ]
        ),
        states: both(
          [
            ['تحميل', 'هياكل رمادية مكان الأرقام والرسوم عند تغيير الفريق، ولا يظهر صفر مؤقت.'],
            ['البداية', 'قبل أول صفقة: رسالة مع «أضف صفقة» و«استورد من ملف» بدل رسوم فارغة.'],
            ['تعذّر التحميل', 'رسالة مكان اللوحة المتعثرة وحدها مع «أعد المحاولة»، والبقية ظاهرة.']
          ],
          [
            [
              'Loading',
              'Grey skeletons in place of the numbers and charts when the team changes; no zero shows for a moment.'
            ],
            [
              'First run',
              'Before the first deal: a message with «Add a deal» and «Import from a file» instead of empty charts.'
            ],
            ['Could not load', 'A message in place of the failing panel only, with «Try again»; the rest stays.']
          ]
        ),
        acceptance: both(
          [
            'القيمة المرجّحة تساوي مجموع قيمة كل صفقة مفتوحة في التصفية مضروبة في احتمال مرحلتها.',
            'المندوب الذي يقتصر دوره على صفقاته يرى أرقامه وحده، والمدير يرى فريقه، ومدير النظام يرى الكل.'
          ],
          [
            'The weighted value equals the sum of each open deal in the filter times its stage’s likelihood.',
            'A rep limited to their own deals sees only their numbers, a manager sees the team, and the admin sees everyone.'
          ]
        )
      }),
      screen('pipeline', {
        required: true,
        preview: 'sales',
        name: both('لوحة الصفقات', 'Deal pipeline'),
        purpose: both(
          'يرى الفريق كل صفقة في مرحلتها وينقلها خطوة للأمام، ويعرف ما يحتاج إلى متابعة.',
          'The team sees every deal at its stage and moves it a step forward, and knows what needs a follow-up.'
        ),
        sections: both(
          [
            'أعمدة المراحل: جديدة، مؤهلة، عرض سعر، تفاوض، ربح، خسارة، ولكل عمود العدد ومجموع القيمة بالريال',
            'بطاقة الصفقة: الشركة، اسم الصفقة، القيمة، صورة المسؤول، موعد الإغلاق المتوقع، وعلامة حين تتأخر الخطوة التالية',
            'السحب إلى مرحلة أخرى بالمؤشر، وقائمة «انقل إلى» للوحة المفاتيح واللمس',
            'الربح يحتفل باحتفال قصير، والخسارة تطلب السبب',
            'عرض لوحة أو قائمة: القائمة أعمدة قابلة للترتيب ومربعات اختيار للعمل الجماعي',
            'تصفية بالمسؤول والقيمة وموعد الإغلاق، وبحث، و«امسح التصفية»',
            'عروض محفوظة: «صفقاتي»، «تُغلق هذا الشهر»، وعرض يحفظه المستخدم باسمه',
            '«صفقة جديدة» أعلى الصفحة وفي رأس كل عمود'
          ],
          [
            'Stage columns: new, qualified, proposal, negotiation, won, lost, each with its count and total value in SAR',
            'The deal card: company, deal name, value, the owner’s picture, expected close, and a mark when the next step is late',
            'Dragging to another stage with the pointer, and a «Move to» menu for the keyboard and touch',
            'Winning shows a short celebration; losing asks for the reason',
            'Board or list view: the list has sortable columns and checkboxes for bulk actions',
            'Filters by owner, value and close date, a search, and «Clear the filters»',
            'Saved views: «My deals», «Closing this month», and a view the user saves under a name',
            '«New deal» at the top of the page and at the head of each column'
          ]
        ),
        states: both(
          [
            ['لا مطابقة', 'رسالة «لا صفقات تطابق التصفية» مع «امسح التصفية»، والأعمدة باقية.'],
            ['صفقات كثيرة', 'يعرض العمود أول 50 بطاقة ثم «اعرض المزيد»، والعدد والمجموع يحسبان الكل.'],
            ['فشل النقل', 'تعود البطاقة إلى مكانها السابق مع رسالة، ولا تبقى في مرحلة لم تُحفظ.']
          ],
          [
            ['No match', '«No deals match the filters» with «Clear the filters»; the columns stay.'],
            ['Many deals', 'A column shows its first 50 cards then «Show more»; the count and total cover them all.'],
            [
              'Move failed',
              'The card goes back to its old place with a message; it never stays in a stage that was not saved.'
            ]
          ]
        ),
        acceptance: both(
          [
            'كل نقل بين المراحل يظهر معه «تراجع» 10 ثوانٍ يعيد الصفقة إلى مكانها، والنقل إلى «خسارة» لا يتم دون سبب.',
            'كل ما يُفعل بالسحب يُفعل بلوحة المفاتيح من قائمة «انقل إلى»، ويُعلَن لقارئ الشاشة.'
          ],
          [
            'Every move between stages shows «Undo» for 10 seconds that puts the deal back, and a move to «Lost» never happens without a reason.',
            'Everything done by dragging can be done with the keyboard from the «Move to» menu, and is announced to the screen reader.'
          ]
        )
      }),
      screen('deal', {
        required: true,
        preview: 'sales',
        name: both('تفاصيل الصفقة', 'Deal details'),
        purpose: both(
          'يجمع كل ما يخص الصفقة في لوحة جانبية: أين وصلت، وما الخطوة التالية، ومن نكلّم، وماذا حدث.',
          'Gathers everything about a deal in a side panel: where it stands, the next step, whom to talk to, and what happened.'
        ),
        sections: both(
          [
            'الرأس: الشركة واسم الصفقة، والقيمة والمسؤول وموعد الإغلاق المتوقع واحتمال الربح، وكلها قابلة للتعديل',
            'شريط المراحل: الضغط على مرحلة ينقل الصفقة إليها',
            'الخطوة التالية بتاريخها، وتحذير حين لا توجد خطوة تالية',
            'جهات الاتصال في الشركة: «اتصل» و«راسل» يفتحان الجوال أو البريد ويسجّلان نشاطًا',
            'ملاحظة جديدة',
            'سجل النشاط: مكالمات، رسائل، اجتماعات، ملاحظات، وتغيّر المراحل، مع تصفية بالنوع',
            'عروض الأسعار المرتبطة بالصفقة',
            '«تم الربح» و«خسرنا» (مع السبب)، و«أعد فتح الصفقة» بعدهما'
          ],
          [
            'Header: company and deal name, the value, owner, expected close and likelihood, all editable',
            'The stage bar: pressing a stage moves the deal to it',
            'The next step with its date, and a warning when there is none',
            'Contacts at the company: «Call» and «Email» open the phone or the mail and log an activity',
            'A new note',
            'The activity log: calls, emails, meetings, notes and stage changes, with a filter by kind',
            'The price quotes linked to the deal',
            '«Mark as won» and «Mark as lost» (with the reason), and «Reopen the deal» after them'
          ]
        ),
        states: both(
          [
            ['بلا خطوة تالية', 'شريط تنبيه «لا خطوة تالية» مع «حدّد الخطوة التالية».'],
            ['مغلقة', 'بعد الربح أو الخسارة تصبح الحقول للعرض، ويبقى «أعد فتح الصفقة» وإضافة ملاحظة.'],
            ['تعديل متزامن', 'إن عدّل غيرك الصفقة قبلك: تظهر القيمة الأحدث واسم من عدّلها، ولا يُكتب فوقها دون تأكيد.']
          ],
          [
            ['No next step', 'A warning bar, «No next step», with «Set the next step».'],
            ['Closed', 'After won or lost the fields become read-only; «Reopen the deal» and adding a note stay.'],
            [
              'Edited at once',
              'If someone else saved first: the newer value shows with who changed it, and nothing is overwritten without a confirmation.'
            ]
          ]
        ),
        acceptance: both(
          [
            'كل تغيير مرحلة وربح وخسارة وملاحظة يُضاف إلى السجل باسم من فعله ووقته.',
            'للوحة عنوان خاص يمكن مشاركته، وزر Esc يغلقها ويعيد التركيز إلى البطاقة أو الصف الذي فتحها.'
          ],
          [
            'Every stage change, win, loss and note is added to the log with who did it and when.',
            'The panel has its own address that can be shared, and Esc closes it and puts the focus back on the card or row that opened it.'
          ]
        )
      }),
      screen('newDeal', {
        preview: 'sales',
        name: both('صفقة جديدة', 'New deal'),
        purpose: both(
          'يضيف المندوب صفقة في ثوانٍ دون أن يترك الصفحة التي يعمل فيها.',
          'A rep adds a deal in seconds without leaving the page they are working on.'
        ),
        sections: both(
          [
            'الشركة: بحث في الشركات المسجّلة، أو إنشاء شركة جديدة بالاسم',
            'اسم الصفقة',
            'القيمة بالريال (أكبر من صفر)',
            'المرحلة (من العمود الذي فُتحت منه) والمسؤول (أنا افتراضيًا)',
            'موعد الإغلاق المتوقع (اختياري)',
            '«أضف الصفقة» و«إلغاء»'
          ],
          [
            'Company: search the saved companies, or create a new one by name',
            'Deal name',
            'Value in SAR (above zero)',
            'Stage (from the column it was opened from) and owner (me by default)',
            'Expected close (optional)',
            '«Add the deal» and «Cancel»'
          ]
        ),
        states: both(
          [
            ['حقول ناقصة', 'خطأ تحت كل حقل ناقص، والتركيز ينتقل إلى أولها.'],
            ['تكرار محتمل', 'صفقة مفتوحة بالاسم نفسه للشركة نفسها: تنبيه مع «افتحها» أو «أضف على أي حال».'],
            ['جارٍ الحفظ', 'الزر مشغول، والضغط مرتين يضيف صفقة واحدة.']
          ],
          [
            ['Missing fields', 'An error under each missing field, and the focus moves to the first.'],
            [
              'Possible duplicate',
              'An open deal with the same name at the same company: a warning with «Open it» or «Add anyway».'
            ],
            ['Saving', 'The key is busy, and pressing twice adds one deal.']
          ]
        ),
        acceptance: both(
          [
            'الشركة واسم الصفقة والقيمة مطلوبة، والقيمة تقبل الأرقام العربية والإنجليزية وتُحفظ رقمًا واحدًا.',
            'الصفقة المضافة تظهر أعلى مرحلتها فورًا مع رسالة قصيرة، و«إلغاء» أو Esc يغلق النافذة دون حفظ.'
          ],
          [
            'Company, deal name and value are required; the value accepts Arabic and Western digits and is stored as one number.',
            'The new deal shows at the top of its stage at once with a short message, and «Cancel» or Esc closes the dialog without saving.'
          ]
        )
      }),
      screen('contacts', {
        required: true,
        preview: 'sales',
        name: both('جهات الاتصال والشركات', 'Contacts and companies'),
        purpose: both(
          'قائمة واحدة مرتبة بكل من نبيع لهم، يُبحث فيها ويُعمل عليها دفعة واحدة.',
          'One tidy list of everyone we sell to, to search and to work on in bulk.'
        ),
        sections: both(
          [
            'تبويبان: الأشخاص والشركات',
            'جدول الأشخاص: الاسم، الشركة، البريد، الجوال، المسؤول، آخر تواصل',
            'جدول الشركات: الاسم، المدينة، عدد الأشخاص، الصفقات المفتوحة وقيمتها، المسؤول',
            'بحث بالاسم والشركة والبريد والجوال، وتصفية بالمسؤول والمدينة وآخر تواصل',
            'اختيار صفوف: تغيير المسؤول، إضافة وسم، تصدير، حذف',
            'استيراد ملف CSV أو Excel: مطابقة الأعمدة، معاينة، وقاعدة التكرار (البريد، الجوال، السجل التجاري)',
            'ترقيم 50 صفًا في الصفحة مع العدد الكلي'
          ],
          [
            'Two tabs: people and companies',
            'The people table: name, company, email, mobile, owner, last contact',
            'The companies table: name, city, number of people, open deals and their value, owner',
            'Search by name, company, email and mobile, and filters by owner, city and last contact',
            'Selecting rows: change the owner, add a tag, export, delete',
            'Importing a CSV or Excel file: matching the columns, a preview, and the duplicate rule (email, mobile, commercial registration)',
            'Pages of 50 rows with the full count'
          ]
        ),
        states: both(
          [
            ['البداية', 'قبل أول جهة اتصال: «استورد من ملف» و«أضف شخصًا» مع رابط لنموذج ملف جاهز.'],
            ['لا نتائج', 'رسالة «لا نتائج تطابق البحث» مع «امسح البحث».'],
            ['استيراد بأخطاء', 'ملخص: كم صفًا أُضيف وكم تُخطّي مكررًا وكم رُفض، وتقرير الصفوف المرفوضة للتنزيل.']
          ],
          [
            [
              'First run',
              'Before the first contact: «Import from a file» and «Add a person», with a link to a ready sample file.'
            ],
            ['No results', '«No results match the search» with «Clear the search».'],
            [
              'Import with errors',
              'A summary: how many rows were added, skipped as duplicates and refused, and a report of the refused rows to download.'
            ]
          ]
        ),
        acceptance: both(
          [
            'الجوال يُحفظ بصيغة واحدة (+9665xxxxxxxx) أيًّا كانت كتابته (05… أو 9665… أو بالأرقام العربية).',
            'حذف مجموعة صفوف يُظهر «تراجع» 10 ثوانٍ يعيدها كلها بروابطها وصفقاتها.'
          ],
          [
            'A mobile is stored in one form (+9665xxxxxxxx) however it was typed (05…, 9665… or in Arabic digits).',
            'Deleting a group of rows shows «Undo» for 10 seconds that brings them all back with their links and deals.'
          ]
        )
      }),
      screen('profile', {
        preview: 'sales',
        name: both('ملف الشركة أو الشخص', 'Company or person profile'),
        purpose: both(
          'يعرف المندوب كل شيء عن العميل قبل أن يتصل به: من هو، وما صفقاته، ومتى كان آخر تواصل.',
          'The rep knows everything about a customer before calling: who they are, their deals, and the last contact.'
        ),
        sections: both(
          [
            'الشركة: الاسم، القطاع، المدينة، الموقع، عدد الموظفين، السجل التجاري، الرقم الضريبي، العنوان الوطني، المسؤول',
            'الأشخاص في الشركة، وكل اسم يفتح ملفه',
            'الشخص: المسمى، الشركة، البريد، الجوال، المسؤول، آخر تواصل، و«اتصل» و«راسل» و«أضف مهمة متابعة»',
            'الصفقات المفتوحة والمغلقة بقيمها، و«صفقة جديدة لهذه الشركة»',
            'سجل النشاط مع كل الصفقات',
            'البيانات الشخصية: مصدر الموافقة وتاريخها، و«صدّر بيانات هذا الشخص» و«احذف بياناته» لمدير النظام'
          ],
          [
            'The company: name, industry, city, website, employees, commercial registration, VAT number, national address, owner',
            'The people at the company; each name opens their profile',
            'The person: title, company, email, mobile, owner, last contact, and «Call», «Email» and «Add a follow-up task»',
            'Open and closed deals with their values, and «New deal for this company»',
            'The activity log across all the deals',
            'Personal data: where the consent came from and when, and «Export this person’s data» and «Delete their data» for the admin'
          ]
        ),
        states: both(
          [
            ['بيانات ناقصة', 'الحقل الفارغ يقول «أضف…» بدل شرطة، ولا يُخفى.'],
            ['سجل مكرر', 'شخص آخر بالبريد نفسه: تنبيه مع «ادمج السجلين» يعرض الحقول المختلفة لاختيار الصحيح.']
          ],
          [
            ['Missing details', 'An empty field says «Add…» instead of a dash, and is not hidden.'],
            [
              'Duplicate record',
              'Another person with the same email: a warning with «Merge the two» that shows the differing fields to pick the right one.'
            ]
          ]
        ),
        acceptance: both(
          [
            'الرقم الضريبي يُقبل 15 رقمًا يبدأ بـ 3 وينتهي بـ 3، والسجل التجاري 10 أرقام، وغير ذلك يُرفض عند الحقل.',
            'حذف بيانات شخص بطلبه يمسح اسمه وبريده وجواله، وتبقى صفقاته باسم «جهة اتصال محذوفة»، ويُسجَّل الحذف في سجل التعديلات.'
          ],
          [
            'A VAT number is accepted as 15 digits starting and ending with 3, and a commercial registration as 10 digits; anything else is refused at the field.',
            'Deleting a person’s data at their request erases the name, email and mobile; their deals stay under «Deleted contact», and the deletion is written to the change log.'
          ]
        )
      }),
      screen('tasks', {
        preview: 'sales',
        name: both('المهام والمتابعات', 'Tasks and follow-ups'),
        purpose: both(
          'يبدأ المندوب يومه بقائمة ما عليه: من يكلّم ولمن يرسل ومتى، ولا تضيع متابعة.',
          'A rep starts the day with what is due: whom to call, whom to write to and when, and no follow-up gets lost.'
        ),
        sections: both(
          [
            'تبويبات: اليوم، القادمة، المنجزة',
            'تقدّم اليوم: «أنجزت 3 من 7»',
            'إضافة سريعة لمهمة اليوم بسطر واحد',
            'المهمة: النوع (مكالمة، بريد، اجتماع، متابعة)، النص، الصفقة أو الشخص، الوقت',
            'مربع الإنجاز، و«تراجع» في الرسالة القصيرة',
            'المتأخرة أولًا بكلمة «متأخرة» ولون التنبيه',
            'شارة في الشريط العلوي بعدد ما يستحق اليوم'
          ],
          [
            'Tabs: today, upcoming, done',
            'Today’s progress: «3 of 7 done»',
            'A quick one-line add for a task today',
            'A task: kind (call, email, meeting, follow-up), text, the deal or person, the time',
            'The done box, and «Undo» in the short message',
            'Overdue first, with the word «Overdue» and the warning color',
            'A badge in the top bar with the count due today'
          ]
        ),
        states: both(
          [
            ['لا مهام', '«لا مهام هنا. أحسنت، لا شيء ينتظرك.»'],
            ['نص فارغ', 'إضافة مهمة بلا نص تعرض خطأ تحت الحقل ولا تُضاف.'],
            ['يوم عطلة', 'تاريخ استحقاق يقع يوم جمعة أو سبت يقترح الأحد التالي.']
          ],
          [
            ['No tasks', '«No tasks here. Well done, nothing is waiting for you.»'],
            ['Empty text', 'Adding a task with no text shows an error under the field and adds nothing.'],
            ['Weekend', 'A due date on a Friday or Saturday suggests the next Sunday.']
          ]
        ),
        acceptance: both(
          [
            'رقم الشارة يساوي عدد المهام غير المنجزة المستحقة اليوم أو المتأخرة، ويتغيّر فور الإنجاز.',
            'إنجاز مهمة مرتبطة بصفقة يُسجَّل في سجل نشاط الصفقة.'
          ],
          [
            'The badge equals the number of tasks not done that are due today or overdue, and changes as soon as one is done.',
            'Finishing a task linked to a deal is written to the deal’s activity log.'
          ]
        )
      }),
      screen('search', {
        preview: 'sales',
        name: both('البحث الشامل', 'Search everything'),
        purpose: both(
          'يصل المستخدم إلى أي صفقة أو شخص أو شركة من أي صفحة بكلمة واحدة.',
          'The user reaches any deal, person or company from any page with one word.'
        ),
        sections: both(
          [
            'حقل البحث في الشريط العلوي، يُفتح بـ Ctrl K أو /',
            'النتائج مجمّعة تحت الحقل: الصفقات، الأشخاص، الشركات',
            'الأسهم للتنقل بين النتائج وEnter لفتحها',
            'البحث يتجاهل التشكيل والتطويل وأشكال الألف والتاء المربوطة',
            '«اعرض كل النتائج» لصفحة نتائج كاملة',
            'آخر عمليات البحث حين يكون الحقل فارغًا'
          ],
          [
            'The search field in the top bar, opened with Ctrl K or /',
            'Results grouped under the field: deals, people, companies',
            'Arrow keys move through the results and Enter opens one',
            'The search ignores Arabic short vowels, the elongation stroke, the forms of alef and the taa marbuta',
            '«See all results» for a full results page',
            'Recent searches when the field is empty'
          ]
        ),
        states: both(
          [
            ['لا نتائج', 'رسالة «لا نتائج» تذكر الكلمة المبحوث عنها، مع اقتراح التحقق من الكتابة.'],
            ['جارٍ البحث', 'مؤشر صغير في الحقل، والنتائج السابقة باقية حتى تصل الجديدة.']
          ],
          [
            [
              'No results',
              'A «No results» message that names the word searched for, with a hint to check the spelling.'
            ],
            ['Searching', 'A small indicator in the field; the earlier results stay until the new ones arrive.']
          ]
        ),
        acceptance: both(
          [
            'البحث عن «احمد» يجد «أحمد»، وعن «مدرسه» يجد «مدرسة».',
            'باللوحة وحدها: Ctrl K، ثم الأسهم وEnter يفتح النتيجة، وEsc يغلقها ويعيد التركيز إلى حقل البحث.'
          ],
          [
            'Searching «احمد» finds «أحمد», and «مدرسه» finds «مدرسة».',
            'Keyboard only: Ctrl K, then the arrows and Enter open a result, and Esc closes it and puts the focus back in the search field.'
          ]
        )
      }),
      screen('quotes', {
        name: both('عروض الأسعار', 'Price quotes'),
        purpose: both(
          'يرسل المندوب عرض سعر صحيحًا بضريبته من داخل الصفقة، ويعرف متى قُبل.',
          'A rep sends a correct price quote with its tax from inside the deal, and knows when it is accepted.'
        ),
        sections: both(
          [
            'العميل: الشركة، الرقم الضريبي، السجل التجاري، العنوان الوطني',
            'البنود: المنتج أو الخدمة، الكمية، سعر الوحدة، الخصم',
            'المجموع قبل الضريبة، ضريبة القيمة المضافة 15%، والإجمالي بالريال',
            'صلاحية العرض بتاريخ، والشروط وطريقة الدفع',
            'ملف PDF بالعربية والإنجليزية، وإرساله بالبريد من الصفقة',
            'الحالة: مسودة، مُرسل، مقبول، مرفوض، منتهي',
            'العرض المقبول يقترح «تم الربح»، والفاتورة الضريبية تصدر من نظام الفوترة المربوط بهيئة الزكاة والضريبة والجمارك، ويظهر رقمها وحالتها هنا'
          ],
          [
            'The customer: company, VAT number, commercial registration, national address',
            'Lines: product or service, quantity, unit price, discount',
            'Subtotal before tax, VAT 15%, and the total in SAR',
            'The quote’s validity date, and the terms and payment method',
            'A PDF in Arabic and English, sent by email from the deal',
            'Status: draft, sent, accepted, rejected, expired',
            'An accepted quote suggests «Mark as won»; the tax invoice is issued by the invoicing system linked to ZATCA, and its number and status show here'
          ]
        ),
        states: both(
          [
            ['منتهي', 'بعد تاريخ الصلاحية تصبح الحالة «منتهي» مع «انسخه بعرض جديد».'],
            ['خصم كبير', 'خصم فوق الحد المسموح للدور يحتاج موافقة مدير المبيعات قبل الإرسال.']
          ],
          [
            ['Expired', 'After the validity date the status becomes «Expired» with «Copy to a new quote».'],
            ['Large discount', 'A discount above the role’s limit needs the sales manager’s approval before sending.']
          ]
        ),
        acceptance: both(
          [
            'الضريبة 15% من المجموع بعد الخصم مقرّبة إلى هللتين، والمجاميع في الشاشة تطابق ملف PDF.',
            'العرض المُرسل لا يُعدّل؛ أي تغيير يصنع نسخة جديدة برقم مثل Q-1024-2، والنسخ السابقة باقية.'
          ],
          [
            'The VAT is 15% of the subtotal after discount, rounded to two halalas, and the totals on screen match the PDF.',
            'A sent quote is not edited; any change makes a new version numbered like Q-1024-2, and the earlier ones stay.'
          ]
        )
      }),
      screen('settings', {
        name: both('الفريق والأدوار والإعدادات', 'Team, roles and settings'),
        purpose: both(
          'يضبط مدير النظام من يرى ماذا، وشكل مراحل البيع، ويراجع كل تعديل حدث.',
          'The admin sets who sees what and the shape of the sales stages, and reviews every change that happened.'
        ),
        sections: both(
          [
            'المستخدمون: دعوة بالبريد، الدور (مدير نظام، مدير مبيعات، مندوب)، الفريق، الحالة (مدعو، فعّال، موقوف)',
            'الصلاحيات لكل دور: رؤية الصفقات (صفقاته، فريقه، الكل)، التصدير، الحذف، حد الخصم',
            'المراحل واحتمال كل مرحلة، وأسباب الخسارة',
            'الحقول الإضافية للصفقات والشركات والأشخاص',
            'أهداف كل مندوب لكل ربع بالريال',
            'سجل التعديلات: من، متى، أي سجل، القيمة قبل وبعد، مع تصفية وتصدير',
            'مدة الاحتفاظ بالبيانات الشخصية وطلبات أصحابها'
          ],
          [
            'Users: invite by email, role (admin, sales manager, rep), team, status (invited, active, suspended)',
            'Permissions per role: which deals they see (own, team, all), export, delete, the discount limit',
            'The stages and each stage’s likelihood, and the lost reasons',
            'Extra fields for deals, companies and people',
            'Each rep’s quota for each quarter in SAR',
            'The change log: who, when, which record, the value before and after, with a filter and export',
            'How long personal data is kept, and the requests from the people it is about'
          ]
        ),
        states: both(
          [
            ['إيقاف مستخدم', 'لا يُوقف قبل نقل صفقاته وعملائه إلى مستخدم آخر من النافذة نفسها.'],
            ['آخر مدير نظام', 'لا يُوقف ولا يُغيّر دوره، مع سبب ظاهر.'],
            ['حذف مرحلة', 'مرحلة فيها صفقات تطلب مرحلة تنتقل إليها الصفقات قبل الحذف.']
          ],
          [
            [
              'Suspending a user',
              'Not allowed before their deals and customers move to another user, in the same dialog.'
            ],
            ['The last admin', 'Cannot be suspended or change role, with the reason shown.'],
            ['Deleting a stage', 'A stage with deals asks for a stage to move them to before it is deleted.']
          ]
        ),
        acceptance: both(
          [
            'المندوب الذي يرى صفقاته فقط لا يفتح صفقة غيره ولو بعنوانها المباشر، ويرى صفحة «لا تملك صلاحية».',
            'كل تغيير في الإعدادات والصلاحيات يظهر في سجل التعديلات بالقيمة قبل وبعد، ولا يستطيع أحد تعديل السجل أو حذفه.'
          ],
          [
            'A rep who sees only their own deals cannot open someone else’s, even by its direct address, and gets a «No access» page.',
            'Every change to the settings and permissions shows in the change log with the value before and after, and no one can edit or delete the log.'
          ]
        )
      })
    ],
    features: [
      [
        'savedViews',
        true,
        both('التصفية والعروض المحفوظة', 'Filters and saved views'),
        both(
          'تصفية القوائم واللوحة وحفظها عرضًا باسم، خاصًا بالمستخدم أو مشتركًا مع الفريق، ويبقى العرض في عنوان الصفحة.',
          'Filtering the lists and the board and saving it as a named view, personal or shared with the team; the view stays in the page address.'
        )
      ],
      [
        'bulkActions',
        true,
        both('العمل الجماعي مع التراجع', 'Bulk actions with undo'),
        both(
          'اختيار صفوف كثيرة لتغيير المسؤول أو المرحلة أو الوسم أو الحذف، مع «تراجع» 10 ثوانٍ؛ وفوق 500 صف يعمل في الخلفية ويصل إشعار حين ينتهي.',
          'Selecting many rows to change the owner, stage or tag, or to delete, with «Undo» for 10 seconds; above 500 rows it runs in the background and a notification says when it is done.'
        )
      ],
      [
        'importExport',
        true,
        both('الاستيراد والتصدير', 'Import and export'),
        both(
          'استيراد CSV وExcel بمطابقة الأعمدة وكشف التكرار، وتصدير بالتصفية الظاهرة وفي حدود صلاحية المستخدم، بترميز يفتح العربية في Excel سليمة.',
          'CSV and Excel import with column matching and duplicate checks, and export of what the filter shows within the user’s permissions, encoded so Arabic opens correctly in Excel.'
        )
      ],
      [
        'roles',
        true,
        both('الأدوار والصلاحيات', 'Roles and permissions'),
        both(
          'ثلاثة أدوار جاهزة (مدير نظام، مدير مبيعات، مندوب) تحدد ما يُرى ويُعدّل ويُصدّر ويُحذف، ويُفحص ذلك في الخادم لا في الواجهة وحدها.',
          'Three ready roles (admin, sales manager, rep) set what can be seen, edited, exported and deleted, checked on the server and not only in the interface.'
        )
      ],
      [
        'auditLog',
        true,
        both('سجل التعديلات', 'Change log'),
        both(
          'كل إنشاء وتعديل وحذف وتصدير يُسجَّل بمن ومتى والقيمة قبل وبعد، والسجل لا يُعدّل ولا يُحذف.',
          'Every create, edit, delete and export is logged with who, when and the value before and after; the log cannot be edited or deleted.'
        )
      ],
      [
        'reminders',
        true,
        both('التذكير والتنبيهات', 'Reminders and alerts'),
        both(
          'تنبيه بالمهام المستحقة، وبالصفقة التي لا نشاط عليها منذ 14 يومًا، وبموعد إغلاق متوقع مضى؛ في التطبيق وبالبريد، ولا تُحسب الجمعة والسبت.',
          'Alerts for tasks due, for a deal with no activity for 14 days, and for an expected close date that passed; in the app and by email, with Friday and Saturday not counted.'
        )
      ],
      [
        'keyboard',
        true,
        both('العمل بلوحة المفاتيح', 'Keyboard use'),
        both(
          'Ctrl K أو / للبحث، والأسهم وEnter في القوائم، وEsc يغلق ما فوق، وقائمة الاختصارات في قائمة الحساب.',
          'Ctrl K or / to search, arrows and Enter in lists, Esc closes what is on top, and the shortcuts list in the account menu.'
        )
      ],
      [
        'quotes',
        true,
        both('عروض الأسعار بالضريبة', 'Price quotes with VAT'),
        both(
          'عرض سعر من الصفقة ببنود وخصم وضريبة 15% وملف PDF بلغتين، ونسخ مرقّمة، وحد خصم لكل دور.',
          'A quote from the deal with lines, a discount, VAT 15% and a two-language PDF, numbered versions, and a discount limit per role.'
        )
      ],
      [
        'forecast',
        false,
        both('توقعات المبيعات', 'Sales forecast'),
        both(
          'يصنّف المندوب صفقاته (مؤكدة، محتملة، ضمن القائمة) لكل شهر وربع، ويعدّل المدير الرقم مع سبب، ويُقارن بالهدف.',
          'Reps sort their deals (commit, best case, pipeline) for each month and quarter, the manager adjusts the figure with a reason, and it is compared with the quota.'
        )
      ],
      [
        'whatsapp',
        false,
        both('رسائل واتساب للأعمال', 'WhatsApp Business messages'),
        both(
          'إرسال رسائل بقوالب معتمدة من ملف الشخص، وتسجيل المحادثة في سجل النشاط؛ يحتاج حساب WhatsApp Business API مدفوعًا.',
          'Sending approved template messages from a person’s profile, with the conversation logged in the activity log; needs a paid WhatsApp Business API account.'
        )
      ]
    ],
    data: [
      [
        'companies',
        null,
        both('الشركات', 'Companies'),
        both(
          'الاسم، السجل التجاري، الرقم الضريبي، القطاع، المدينة، العنوان الوطني، الموقع، عدد الموظفين، المسؤول، الوسوم، الحقول الإضافية، تاريخ الإنشاء',
          'Name, commercial registration, VAT number, industry, city, national address, website, employees, owner, tags, extra fields, date created'
        )
      ],
      [
        'contacts',
        null,
        both('جهات الاتصال', 'Contacts'),
        both(
          'الاسم، المسمى، الشركة، البريد، الجوال (+9665xxxxxxxx)، المسؤول، آخر تواصل، المصدر، الموافقة (مصدرها وتاريخها)، الوسوم، حالة الحذف بطلب صاحبها',
          'Name, title, company, email, mobile (+9665xxxxxxxx), owner, last contact, source, consent (where and when), tags, erased-on-request flag'
        )
      ],
      [
        'deals',
        null,
        both('الصفقات', 'Deals'),
        both(
          'الاسم، الشركة، جهة الاتصال، القيمة بالريال، المرحلة، الاحتمال، المسؤول، الفريق، موعد الإغلاق المتوقع، الخطوة التالية وتاريخها، سبب الخسارة، تاريخ الربح أو الخسارة، المصدر، تاريخ دخول كل مرحلة',
          'Name, company, contact, value in SAR, stage, likelihood, owner, team, expected close, next step and its date, lost reason, date won or lost, source, the date it entered each stage'
        )
      ],
      [
        'activities',
        null,
        both('الأنشطة والمهام', 'Activities and tasks'),
        both(
          'النوع (مكالمة، بريد، اجتماع، ملاحظة، مهمة)، النص، الصفقة أو الشخص أو الشركة، من سجّلها، الوقت، تاريخ الاستحقاق، منجزة أم لا',
          'Kind (call, email, meeting, note, task), text, the deal, person or company, who logged it, time, due date, done or not'
        )
      ],
      [
        'users',
        null,
        both('المستخدمون والفرق', 'Users and teams'),
        both(
          'الاسم، بريد العمل، الدور، الفريق، الحالة، هدف كل ربع، العروض المحفوظة، تفضيلات التنبيه، آخر دخول؛ كلمة المرور مجزّأة ولا تُحفظ كما هي',
          'Name, work email, role, team, status, each quarter’s quota, saved views, alert preferences, last sign-in; the password as a hash, never as typed'
        )
      ],
      [
        'quotes',
        'quotes',
        both('عروض الأسعار', 'Price quotes'),
        both(
          'الرقم والنسخة، الصفقة، الشركة، البنود (الوصف، الكمية، سعر الوحدة، الخصم)، المجموع، الضريبة 15%، الإجمالي، الصلاحية، الحالة، رقم الفاتورة الضريبية من نظام الفوترة',
          'Number and version, deal, company, lines (description, quantity, unit price, discount), subtotal, VAT 15%, total, validity, status, the tax invoice number from the invoicing system'
        )
      ],
      [
        'audit',
        'auditLog',
        both('سجل التعديلات', 'Change log'),
        both(
          'من، متى، الجهاز، نوع السجل ورقمه، العملية (إنشاء، تعديل، حذف، تصدير)، الحقل، القيمة قبل وبعد',
          'Who, when, the device, record type and id, the action (create, edit, delete, export), the field, the value before and after'
        )
      ]
    ],
    nav: both(
      [
        'شريط جانبي ثابت: نظرة عامة، الصفقات، جهات الاتصال، المهام، وفي أسفله الإعدادات لمدير النظام؛ وفي الشاشة الضيقة يُطوى في قائمة.',
        'شريط علوي في كل صفحة: البحث الشامل (Ctrl K)، شارة مهام اليوم، التنبيهات، وقائمة الحساب (الملف، الاختصارات، الخروج).',
        'الصفقة والشركة والشخص تُفتح في لوحة جانبية فوق القائمة بعنوان خاص، وEsc يغلقها ويعود إلى الصف نفسه؛ الصفقة الجديدة وسبب الخسارة نوافذ صغيرة.',
        'المسار الرئيسي: الدخول ← نظرة عامة ← الصفقات ← البطاقة ← تفاصيل الصفقة ← الخطوة التالية أو نقل المرحلة ← تم الربح.',
        'أسبوع العمل من الأحد إلى الخميس: المواعيد و«بعد كذا يوم عمل» تتخطى الجمعة والسبت.'
      ],
      [
        'A fixed side rail: Overview, Deals, Contacts, Tasks, with Settings at its foot for the admin; on a narrow screen it folds into a menu.',
        'A top bar on every page: search everything (Ctrl K), today’s tasks badge, notifications, and the account menu (profile, shortcuts, sign out).',
        'A deal, a company and a person open in a side panel over the list with an address of their own, and Esc closes it and returns to the same row; a new deal and the lost reason are small dialogs.',
        'The main path: sign in → Overview → Deals → card → deal details → next step or stage move → won.',
        'The work week is Sunday to Thursday: due dates and «in so many working days» skip Friday and Saturday.'
      ]
    ),
    copy: [
      [
        'emptyPipeline',
        null,
        both(
          'لا صفقات بعد. أضف أول صفقة، أو استورد صفقاتك من ملف.',
          'No deals yet. Add your first deal, or import your deals from a file.'
        )
      ],
      [
        'emptyContacts',
        'importExport',
        both(
          'لا جهات اتصال بعد. استورد ملف CSV أو Excel، أو أضف شخصًا.',
          'No contacts yet. Import a CSV or Excel file, or add a person.'
        )
      ],
      [
        'noResults',
        null,
        both(
          'لا نتائج لـ «{q}». جرّب كلمة أخرى أو امسح البحث.',
          'No results for «{q}». Try another word or clear the search.'
        )
      ],
      [
        'noMatch',
        null,
        both(
          'لا صفقات تطابق التصفية. امسح التصفية لترى الكل.',
          'No deals match the filters. Clear the filters to see them all.'
        )
      ],
      ['moved', null, both('نُقلت {name} إلى {stage}. تراجع', '{name} moved to {stage}. Undo')],
      ['lostReason', null, both('اختر سبب خسارة الصفقة.', 'Choose why the deal was lost.')],
      ['taskDone', null, both('أُنجزت المهمة. تراجع', 'The task is done. Undo')],
      ['bulkDeleted', 'bulkActions', both('حُذف {n} من جهات الاتصال. تراجع', '{n} contacts deleted. Undo')],
      [
        'importDone',
        'importExport',
        both(
          'أُضيف {ok} صفًا، وتُخطّي {dup} مكررًا، ورُفض {bad}. نزّل تقرير الصفوف المرفوضة.',
          '{ok} rows added, {dup} skipped as duplicates, {bad} refused. Download the report of refused rows.'
        )
      ],
      [
        'exportReady',
        'importExport',
        both('الملف جاهز في التنزيلات: {file}.', 'The file is ready in your downloads: {file}.')
      ],
      [
        'noAccess',
        'roles',
        both(
          'هذه الصفقة لفريق آخر. اطلب الوصول من مدير المبيعات.',
          'This deal belongs to another team. Ask the sales manager for access.'
        )
      ],
      [
        'conflict',
        null,
        both(
          'عدّل {name} هذه الصفقة قبل لحظات. راجع التعديل الأحدث قبل أن تحفظ.',
          '{name} changed this deal a moment ago. Review the newer change before you save.'
        )
      ],
      [
        'staleDeal',
        'reminders',
        both(
          'لا نشاط على صفقة {deal} منذ {n} يومًا. حدّد الخطوة التالية.',
          'No activity on the {deal} deal for {n} days. Set the next step.'
        )
      ],
      [
        'badMobile',
        null,
        both('رقم الجوال يبدأ بـ 05 ويتكوّن من 10 أرقام.', 'The mobile number starts with 05 and has 10 digits.')
      ],
      [
        'badVat',
        null,
        both(
          'الرقم الضريبي 15 رقمًا، يبدأ بـ 3 وينتهي بـ 3.',
          'The VAT number is 15 digits, starting and ending with 3.'
        )
      ],
      [
        'duplicate',
        null,
        both(
          'يوجد {name} بالبريد نفسه. افتحه أو ادمج السجلين.',
          '{name} already has this email. Open it or merge the two records.'
        )
      ],
      [
        'offline',
        null,
        both(
          'انقطع الاتصال. لن يُحفظ أي تعديل حتى يعود، وما كتبته باقٍ في مكانه.',
          'You are offline. Nothing is saved until the connection is back, and what you typed stays where it is.'
        )
      ]
    ]
  };
});
