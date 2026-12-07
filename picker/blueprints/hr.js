/*
 * Human resources (catalog plan, phase 2, batch 2, 2026-12-07): a web app and dashboard for a Saudi company's people:
 * the employees and their files, leave requests and their approvals, attendance, payroll, documents and contracts,
 * and self-service for every employee. Its users, screens, features, data, navigation and ready texts;
 * js/core/blueprints.js holds its name and project types and loads this file when it is chosen.
 * Browser: registers on window.Hawiya.blueprints; Node: require.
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
    id: 'hr',
    summary: both(
      'نظام موارد بشرية لشركة سعودية: ملفات الموظفين، طلبات الإجازة وموافقاتها، الحضور، الرواتب مع التأمينات الاجتماعية وملف حماية الأجور، المستندات والعقود، وخدمة ذاتية لكل موظف. كل دور يرى ما يخصه فقط.',
      'A human resources system for a Saudi company: employee files, leave requests and their approvals, attendance, payroll with GOSI and the wage protection file, documents and contracts, and self-service for every employee. Each role sees only what is its own.'
    ),
    users: [
      [
        'employee',
        both('موظف', 'Employee'),
        both(
          'يرى ملفه ورصيد إجازاته وقسائم راتبه، ويطلب الإجازة والخطابات ويسجّل حضوره.',
          'Sees their own file, leave balance and payslips; asks for leave and letters, and checks in.'
        )
      ],
      [
        'manager',
        both('مدير مباشر', 'Line manager'),
        both(
          'يوافق على طلبات فريقه أو يرفضها، ويرى حضورهم وإجازاتهم، ولا يرى رواتبهم.',
          'Approves or rejects their team’s requests and sees its attendance and leave, but not its pay.'
        )
      ],
      [
        'hr',
        both('موظف الموارد البشرية', 'HR officer'),
        both(
          'يدير ملفات الموظفين والعقود والمستندات، وهو الخطوة الأخيرة في الموافقات.',
          'Manages employee files, contracts and documents, and is the last step of the approvals.'
        )
      ],
      [
        'payroll',
        both('مسؤول الرواتب', 'Payroll officer'),
        both(
          'يجهّز مسير الرواتب الشهري وملفاته، ويرى الرواتب والآيبان دون غيره من الموظفين.',
          'Prepares the monthly payroll run and its files; the only one besides HR who sees salaries and IBANs.'
        )
      ],
      [
        'admin',
        both('مدير النظام', 'System admin'),
        both(
          'يضبط الأدوار والصلاحيات وسلاسل الموافقة وسياسة الإجازات وأيام العمل والعطل.',
          'Sets the roles and permissions, approval chains, leave policy, work week and holidays.'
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
          'يدخل الموظف بحساب الشركة، ويفتح النظام على ما يخص دوره.',
          'The employee signs in with the company account, and the system opens on what their role needs.'
        ),
        sections: both(
          [
            'الدخول بالطريقة التي في الهوية: البريد الوظيفي وكلمة المرور، أو رمز إلى الجوال 05',
            'الدخول بحساب الشركة (Microsoft أو Google) إن اختير',
            'نسيت كلمة المرور',
            'خطوة ثانية برمز من ستة أرقام لأدوار الموارد البشرية والرواتب ومدير النظام'
          ],
          [
            'Sign in the identity’s way: work email and password, or a code to the 05 mobile',
            'Sign in with the company account (Microsoft or Google) when chosen',
            'Forgot password',
            'A second step, a six-digit code, for the HR, payroll and admin roles'
          ]
        ),
        states: both(
          [
            ['خطأ', 'رسالة واحدة لا تكشف أيهما الخطأ: الحساب أم كلمة المرور.'],
            ['مقفل مؤقتًا', 'بعد خمس محاولات خاطئة يُقفل الدخول 15 دقيقة، والرسالة تقول متى يعود.'],
            ['انتهت الجلسة', 'بعد 30 دقيقة دون استعمال يُطلب الدخول، ثم يعود إلى الصفحة نفسها وما كُتب محفوظ.']
          ],
          [
            ['Error', 'One message that does not say which was wrong: the account or the password.'],
            [
              'Locked for now',
              'After five wrong tries sign-in locks for 15 minutes, and the message says when it opens.'
            ],
            [
              'Session ended',
              'After 30 idle minutes sign-in is asked again, then the same page returns with what was typed.'
            ]
          ]
        ),
        acceptance: both(
          [
            'بعد الدخول يرى كل دور صفحاته فقط: الموظف الذي يكتب عنوان صفحة الرواتب يرى «لا صلاحية» لا الصفحة.',
            'لا يدخل دور الموارد البشرية أو الرواتب أو مدير النظام دون الخطوة الثانية.'
          ],
          [
            'After sign-in each role sees its own pages only: an employee who types the payroll address sees «No access», not the page.',
            'The HR, payroll and admin roles never get in without the second step.'
          ]
        )
      }),
      screen('home', {
        required: true,
        name: both('الرئيسية', 'Home'),
        purpose: both(
          'تُري كل شخص ما ينتظره اليوم حسب دوره، دون أن يبحث عنه.',
          'Shows each person what is waiting for them today, by role, without searching for it.'
        ),
        sections: both(
          [
            'تحية وتاريخ اليوم (بالهجري بجانب الميلادي إن كان مفعّلًا) وزر تسجيل الحضور أو الانصراف',
            'رصيدي من الإجازات: السنوية والمرضية، مع «طلب إجازة»',
            'بانتظارك (للمدير والموارد البشرية): عدد الطلبات بأنواعها، والأقدم أولًا',
            'الغائبون اليوم وهذا الأسبوع في فريقي',
            'أرقام الموارد البشرية: عدد الموظفين، المنضمون والمغادرون هذا الشهر، فترات تجربة تنتهي خلال 30 يومًا، مستندات قاربت الانتهاء',
            'آخر قسيمة راتب لي وطلباتي المفتوحة'
          ],
          [
            'A greeting and today’s date (Hijri beside Gregorian when on), with the check-in or check-out key',
            'My leave balance: annual and sick, with «Request leave»',
            'Waiting for you (managers and HR): the requests by type, oldest first',
            'Who is off today and this week in my team',
            'HR’s numbers: headcount, joiners and leavers this month, probations ending within 30 days, documents near expiry',
            'My latest payslip and my open requests'
          ]
        ),
        states: both(
          [
            ['تحميل', 'هياكل رمادية بمقاس البطاقات، لا قفز في الصفحة.'],
            [
              'أول تشغيل',
              'لا موظفين بعد: يرى مدير النظام ثلاث خطوات (بيانات الشركة، سياسة الإجازات، إضافة الموظفين أو استيرادهم).'
            ]
          ],
          [
            ['Loading', 'Grey skeletons the size of the cards; the page does not jump.'],
            [
              'First run',
              'No employees yet: the admin sees three steps (company details, leave policy, add or import employees).'
            ]
          ]
        ),
        acceptance: both(
          [
            'الموظف لا يرى أرقام الفريق أو الشركة، والمدير يرى فريقه المباشر فقط.',
            'كل رقم في الرئيسية يفتح القائمة التي يعدّها بالتصفية نفسها، والعدد فيها مطابق.'
          ],
          [
            'An employee never sees team or company numbers, and a manager sees their own team only.',
            'Every number on home opens the list it counts, with the same filter and the same count.'
          ]
        )
      }),
      screen('employees', {
        required: true,
        name: both('الموظفون', 'Employees'),
        purpose: both(
          'يجد فيها فريق الموارد البشرية أي موظف بسرعة، ويعدّل مجموعة منهم مرة واحدة.',
          'Where HR finds any employee fast, and changes a group of them at once.'
        ),
        sections: both(
          [
            'البحث بالاسم (عربي أو إنجليزي) أو الرقم الوظيفي أو الجوال',
            'التصفية: الإدارة، الفرع، المدير، الحالة (على رأس العمل، في فترة التجربة، في فترة الإشعار، غادر)، سعودي أو غير سعودي؛ وحفظ التصفية كعرض باسم',
            'الجدول: الصورة، الاسم، الرقم الوظيفي، المسمى، الإدارة، المدير، تاريخ المباشرة، الحالة؛ أعمدة تُختار وتُرتّب',
            'تحديد صفوف: تغيير المدير أو الإدارة أو الفرع لمجموعة، مع «تراجع»',
            '«إضافة موظف» و«استيراد من Excel» بقالب جاهز وفحص كل صف',
            'تصدير الصفوف المعروضة إلى CSV أو Excel',
            '50 صفًا في الصفحة مع العدد الكلي'
          ],
          [
            'Search by name (Arabic or English), employee number or mobile',
            'Filters: department, branch, manager, status (active, on probation, serving notice, left), Saudi or non-Saudi; a filter saves as a named view',
            'The table: photo, name, employee number, title, department, manager, start date, status; columns can be chosen and sorted',
            'Select rows: change the manager, department or branch of a group, with «Undo»',
            '«Add employee» and «Import from Excel» with a ready template and a check of each row',
            'Export the rows shown to CSV or Excel',
            '50 rows a page, with the total'
          ]
        ),
        states: both(
          [
            ['أول تشغيل', 'رسالة «لا موظفين بعد» مع «إضافة موظف» و«استيراد من Excel».'],
            ['لا نتائج', 'رسالة الفراغ مع «مسح التصفية».'],
            ['أخطاء الاستيراد', 'تُستورد الصفوف السليمة، وتُعرض الأخرى برقم الصف والعمود والسبب، وتُنزّل في ملف لتصحيحها.']
          ],
          [
            ['First run', 'A «No employees yet» message with «Add employee» and «Import from Excel».'],
            ['No results', 'The empty message with «Clear filters».'],
            [
              'Import errors',
              'The good rows import; the others are listed by row, column and reason, and download as a file to fix.'
            ]
          ]
        ),
        acceptance: both(
          [
            'تغيير التصفية يحدّث الجدول والعدد دون إعادة تحميل الصفحة، والعرض المحفوظ يعيد التصفية والأعمدة نفسها.',
            'التصدير يأخذ الصفوف والأعمدة المعروضة فقط، ولا تخرج أعمدة الراتب ورقم الهوية إلا لمن يحق له رؤيتها.'
          ],
          [
            'Changing a filter updates the table and the count without reloading, and a saved view brings back the same filters and columns.',
            'The export takes only the rows and columns shown, and salary and ID columns leave only for roles allowed to see them.'
          ]
        )
      }),
      screen('employeeProfile', {
        required: true,
        name: both('ملف الموظف', 'Employee file'),
        purpose: both(
          'يجمع كل ما يخص الموظف في مكان واحد، ويحفظ كل تغيير فيه بتاريخه وسببه.',
          'Holds everything about an employee in one place, and keeps every change with its date and reason.'
        ),
        sections: both(
          [
            'الرأس: الصورة، الاسم بالعربية والإنجليزية، الرقم الوظيفي، المسمى، الإدارة، المدير، الحالة، مدة الخدمة',
            'البيانات الشخصية: رقم الهوية أو الإقامة (مخفي جزئيًا)، الجنسية، تاريخ الميلاد، الجوال، العنوان الوطني، شخص للطوارئ',
            'الوظيفة والعقد: تاريخ المباشرة، نوع العقد (محدد المدة أو غير محدد)، نهايته، نهاية فترة التجربة (90 يومًا تُمدّ إلى 180 بالكتابة)، مكان العمل',
            'الراتب (للموارد البشرية والرواتب وللموظف نفسه): الأساسي، السكن، النقل، البدلات الأخرى، الآيبان مخفيًا جزئيًا، رقم التسجيل في التأمينات',
            'تبويبات: الإجازات وأرصدتها، الحضور، المستندات، سجل التغييرات',
            'إجراءات: تعديل، تغيير المسمى أو الراتب بتاريخ سريان، إنهاء الخدمة مع حساب مكافأة نهاية الخدمة'
          ],
          [
            'The header: photo, name in Arabic and English, employee number, title, department, manager, status, length of service',
            'Personal details: national ID or iqama number (partly hidden), nationality, date of birth, mobile, national address, an emergency contact',
            'Job and contract: start date, contract type (fixed term or open-ended), its end, the end of probation (90 days, up to 180 in writing), place of work',
            'Pay (for HR, payroll and the employee themself): basic, housing, transport, other allowances, IBAN partly hidden, GOSI registration number',
            'Tabs: leave and balances, attendance, documents, history of changes',
            'Actions: edit, change the title or salary from an effective date, end the service with the end-of-service award worked out'
          ]
        ),
        states: both(
          [
            ['حقل محمي', 'رقم الهوية والآيبان مخفيان، و«إظهار» متاح لمن يحق له ويُسجَّل في السجل.'],
            ['حفظ', 'رسالة نجاح قصيرة، أو خطأ عند الحقل وما كُتب باقٍ.'],
            ['موظف سابق', 'الملف للقراءة فقط، مع شريط بتاريخ المغادرة وسببها.']
          ],
          [
            ['Protected field', 'The ID and IBAN are hidden; «Show» is there for those allowed, and it is logged.'],
            ['Saving', 'A short success message, or an error at the field with what was typed kept.'],
            ['Former employee', 'The file is read only, with a bar showing the leaving date and reason.']
          ]
        ),
        acceptance: both(
          [
            'تغيير الراتب يطلب تاريخ سريان وسببًا، ويظهر في سجل التغييرات بالقيمة قبل وبعد ومن غيّرها.',
            'الموظف يرى راتبه في ملفه، ولا يفتح ملف موظف آخر؛ والمدير يرى ملف فريقه دون قسم الراتب.'
          ],
          [
            'A salary change asks for an effective date and a reason, and shows in the history with the value before and after and who changed it.',
            'An employee sees their own pay and cannot open another employee’s file; a manager sees their team’s files without the pay section.'
          ]
        )
      }),
      screen('leave', {
        required: true,
        name: both('إجازاتي', 'My leave'),
        purpose: both(
          'يعرف الموظف رصيده ويطلب إجازة في أقل من دقيقة، ويعرف كم يومًا ستأخذ قبل أن يرسل.',
          'The employee knows their balance and asks for leave in under a minute, knowing how many days it takes before sending.'
        ),
        sections: both(
          [
            'بطاقات الرصيد لكل نوع: المستحق، المستخدم، المعلّق، المتبقي (السنوية 21 يومًا، و30 بعد خمس سنوات خدمة)',
            '«طلب إجازة»: النوع، من، إلى، أيام العمل المحسوبة (لا تُحسب الجمعة والسبت والعطل الرسمية)، الرصيد بعد الطلب، الزميل البديل، ملاحظة',
            'مرفق حين يحتاجه النوع: التقرير الطبي (أو رقم الإجازة من منصة صحة) للمرضية، وثيقة للزواج أو المولود',
            'مسار الموافقة قبل الإرسال: المدير المباشر ثم الموارد البشرية',
            'الأنواع من السياسة: سنوية، مرضية، زواج (5 أيام)، مولود (3 أيام)، وفاة قريب (5 أيام)، حج (مرة بعد سنتين من الخدمة)، اختبارات، أمومة، بلا راتب',
            'طلباتي: التاريخ، النوع، الأيام، الحالة والخطوة التي وصل إليها، و«إلغاء» ما دام معلّقًا'
          ],
          [
            'Balance cards per type: entitled, used, pending, left (annual 21 days, 30 after five years of service)',
            '«Request leave»: type, from, to, working days counted (Friday, Saturday and official holidays are not), balance after, a covering colleague, a note',
            'An attachment when the type needs one: the sick note (or its Seha leave number) for sick leave, a document for marriage or a birth',
            'The approval path before sending: line manager, then HR',
            'Types from the policy: annual, sick, marriage (5 days), birth of a child (3 days), death of a relative (5 days), Hajj (once, after two years of service), exams, maternity, unpaid',
            'My requests: date, type, days, status and the step it is at, with «Cancel» while it is pending'
          ]
        ),
        states: both(
          [
            ['الرصيد لا يكفي', 'سطر يقول الرصيد وأيام الطلب، و«إرسال» معطّل إلا إن سمحت السياسة بالباقي دون راتب.'],
            ['تداخل', 'خطأ عند التاريخ يذكر الطلب الآخر في الأيام نفسها.'],
            ['أُرسل', 'رسالة تذكر من سيوافق، ويظهر الطلب في «طلباتي» معلّقًا.']
          ],
          [
            [
              'Not enough balance',
              'A line gives the balance and the days asked; «Send» is off unless the policy allows the rest unpaid.'
            ],
            ['Overlap', 'An error at the dates naming the other request on the same days.'],
            ['Sent', 'A message naming who will approve; the request shows in «My requests» as pending.']
          ]
        ),
        acceptance: both(
          [
            'إجازة من الخميس إلى الأحد تُحسب يومي عمل، لأن الجمعة والسبت عطلة.',
            'الضغط مرتين على «إرسال» يرسل طلبًا واحدًا، ولا يُرسل طلب ينتهي قبل أن يبدأ.'
          ],
          [
            'Leave from Thursday to Sunday counts two working days, because Friday and Saturday are the weekend.',
            'Pressing «Send» twice sends one request, and a request that ends before it starts is never sent.'
          ]
        )
      }),
      screen('approvals', {
        required: true,
        name: both('الموافقات', 'Approvals'),
        purpose: both(
          'يقرر فيها المدير والموارد البشرية في الطلبات بسرعة، وأمامهم ما يلزم للقرار.',
          'Where managers and HR decide on requests fast, with what they need to decide in front of them.'
        ),
        sections: both(
          [
            'صندوق الطلبات بانتظاري: الموظف، النوع، الأيام أو المبلغ، منذ كم يوم ينتظر؛ الأقدم أولًا',
            'التصفية بالنوع: إجازة، تصحيح حضور، خطاب، مستند؛ وعلامة على ما وصلني بالتفويض',
            'تفاصيل الطلب في لوحة جانبية: الطلب، الرصيد بعده، من الفريق غائب في الأيام نفسها، المرفق، المسار وما سبق من خطوات',
            '«موافقة»، «رفض» (السبب مطلوب)، «إعادة للتعديل»',
            'تحديد عدة طلبات والموافقة عليها معًا، مع «تراجع» لعشر ثوانٍ قبل أن تُرسل',
            'لوحة المفاتيح: J وK للتنقل، A للموافقة، R للرفض مع نقل التركيز إلى حقل السبب'
          ],
          [
            'The inbox of requests waiting for me: employee, type, days or amount, how long it has waited; oldest first',
            'Filter by type: leave, attendance correction, letter, document; a mark on those that reached me by delegation',
            'The request’s details in a side panel: the request, the balance after it, who in the team is off the same days, the attachment, the path and the steps before',
            '«Approve», «Reject» (a reason is required), «Return for changes»',
            'Select several requests and approve them together, with «Undo» for ten seconds before they are sent',
            'The keyboard: J and K to move, A to approve, R to reject with the focus moved to the reason'
          ]
        ),
        states: both(
          [
            ['لا شيء بانتظارك', 'رسالة الفراغ، مع رابط «الطلبات التي قررت فيها».'],
            ['قرّر غيرك', 'إن وافق المفوَّض أو ألغى الموظف، يخرج الطلب من القائمة برسالة تقول ذلك.'],
            ['تراجع', 'بعد الموافقة الجماعية رسالة بالعدد مع «تراجع»، ولا يُرسل شيء قبل انتهاء الثواني العشر.']
          ],
          [
            ['Nothing waiting', 'The empty message, with a «Requests I decided» link.'],
            [
              'Decided elsewhere',
              'If a delegate approved or the employee cancelled, the request leaves the list with a message saying so.'
            ],
            [
              'Undo',
              'After a group approval a message gives the count with «Undo»; nothing is sent before the ten seconds end.'
            ]
          ]
        ),
        acceptance: both(
          [
            'لا يُرسل رفض دون سبب، ويصل السبب إلى الموظف كما كُتب.',
            'الموافقة تنقل الطلب إلى الخطوة التالية وتبلغ الموظف، والخطوة الأخيرة تخصم من الرصيد مرة واحدة.'
          ],
          [
            'A rejection is never sent without a reason, and the reason reaches the employee as written.',
            'Approving moves the request to the next step and tells the employee; the last step takes it off the balance once.'
          ]
        )
      }),
      screen('leaveCalendar', {
        preview: 'calendar',
        name: both('تقويم إجازات الفريق', 'Team leave calendar'),
        purpose: both(
          'يرى المدير والموارد البشرية من غائب ومتى قبل الموافقة، فلا يبقى فريق بلا أحد.',
          'Managers and HR see who is off and when before approving, so no team is left empty.'
        ),
        sections: both(
          [
            'عرض الشهر والأسبوع، مع ‹ اليوم ›',
            'كل إجازة شريط على أيامها باسم الموظف، ولونها حسب النوع',
            'تقاويم لكل نوع تُظهر وتُخفى: سنوية، مرضية، أخرى، بانتظار الموافقة',
            'الطلبات المعلّقة بلون وكلمة غير المعتمدة',
            'التصفية بالإدارة والفريق؛ الجمعة والسبت والعطل الرسمية مظلّلة',
            'النقر على إجازة: الموظف، النوع، التاريخ، الحالة، ورابط إلى الطلب'
          ],
          [
            'Month and week views, with ‹ Today ›',
            'Each leave is a bar across its days with the employee’s name, coloured by type',
            'A calendar per type that shows or hides: annual, sick, other, awaiting approval',
            'Pending requests in another colour and word than approved ones',
            'Filter by department and team; Friday, Saturday and official holidays shaded',
            'Clicking a leave: the employee, type, dates, status, and a link to the request'
          ]
        ),
        states: both(
          [
            ['لا إجازات', 'رسالة «لا أحد في إجازة هذا الشهر» والتقويم ظاهر.'],
            ['يوم مزدحم', 'ثلاث إجازات في اليوم ثم «+N غيرها» في قائمة منبثقة.']
          ],
          [
            ['No leave', 'A «Nobody is off this month» message, with the calendar still shown.'],
            ['A busy day', 'Three leaves a day, then «+N more» in a popover.']
          ]
        ),
        acceptance: both(
          [
            'الزملاء يرون الإجازة المرضية «غائب» فقط، ولا يرى نوعها إلا المدير والموارد البشرية.',
            'اليوم الذي يغيب فيه أكثر من النسبة المحددة من الفريق يُعلَّم للمدير عند الموافقة.'
          ],
          [
            'Colleagues see a sick leave as «Off» only; only the manager and HR see its type.',
            'A day on which more than the set share of the team is off is flagged to the manager when approving.'
          ]
        )
      }),
      screen('attendance', {
        name: both('الحضور والانصراف', 'Attendance'),
        purpose: both(
          'يسجّل الموظف حضوره وانصرافه ويصحّح ما فاته، ويعرف المدير من تأخر أو غاب.',
          'The employee checks in and out and fixes what was missed; the manager knows who is late or absent.'
        ),
        sections: both(
          [
            'اليوم: زر «تسجيل الحضور» ثم «تسجيل الانصراف» مع الوقت، من الموقع أو جهاز البصمة',
            'شهري: اليوم، الحضور، الانصراف، الساعات، التأخير، الخروج المبكر، الغياب؛ الجمعة والسبت مظلّلان',
            'ساعات رمضان: ست ساعات في اليوم للعاملين المسلمين، بتواريخ تُضبط في الإعدادات',
            'طلب تصحيح بصمة ناقصة: الوقت والسبب، ويذهب إلى المدير',
            'عرض الفريق للمدير: من لم يسجّل حضوره، ومن تأخر اليوم',
            'تصدير الشهر إلى Excel'
          ],
          [
            'Today: a «Check in» key, then «Check out», with the time, from the web or the fingerprint device',
            'My month: day, in, out, hours, late, early leave, absent; Friday and Saturday shaded',
            'Ramadan hours: six hours a day for Muslim workers, on dates set in the settings',
            'A correction request for a missing punch: the time and reason, sent to the manager',
            'The team view for managers: who has not checked in, who is late today',
            'Export the month to Excel'
          ]
        ),
        states: both(
          [
            ['بصمة ناقصة', 'يوم فيه حضور بلا انصراف يظهر «بصمة ناقصة» مع «طلب تصحيح».'],
            ['إجازة أو عطلة', 'يوم الإجازة المعتمدة أو العطلة يظهر باسمه لا غيابًا.'],
            ['انقطع الاتصال', 'لا يُسجّل حضور دون اتصال، ورسالة تقول ذلك مع «أعد المحاولة».']
          ],
          [
            [
              'Missing punch',
              'A day with a check-in and no check-out shows «Missing punch» with «Request correction».'
            ],
            ['Leave or holiday', 'A day of approved leave or a holiday shows by its name, not as absent.'],
            ['Offline', 'No check-in is recorded offline; a message says so, with «Try again».']
          ]
        ),
        acceptance: both(
          [
            'التأخير يُحسب من بداية الوردية بعد دقائق السماح التي في الإعدادات، لا قبلها.',
            'الضغط مرتين على «تسجيل الحضور» يسجّل حضورًا واحدًا بوقت الضغطة الأولى.'
          ],
          [
            'Lateness counts from the start of the shift after the grace minutes in the settings, not before.',
            'Pressing «Check in» twice records one check-in, at the time of the first press.'
          ]
        )
      }),
      screen('payroll', {
        name: both('الرواتب', 'Payroll'),
        purpose: both(
          'يجهّز مسؤول الرواتب رواتب الشهر ويراجعها، ويُخرج ملف البنك وملف حماية الأجور لمُدد.',
          'The payroll officer prepares and checks the month’s salaries, and makes the bank file and the wage protection file for Mudad.'
        ),
        sections: both(
          [
            'مسيرات الأشهر: الشهر، عدد الموظفين، صافي المجموع بالريال، الحالة (مسودة، قيد المراجعة، معتمد، مدفوع)',
            'جدول المسير: الموظف، الأساسي، السكن، النقل، البدلات، العمل الإضافي، الحسومات (غياب، سلفة)، حصة الموظف في التأمينات، الصافي',
            'ما تغيّر عن الشهر الماضي مميَّز: منضمون، مغادرون، تغيير راتب، إجازة بلا راتب',
            'التأمينات الاجتماعية: حصتا الموظف وصاحب العمل للسعوديين، والأخطار المهنية فقط لغير السعوديين؛ الأجر الخاضع هو الأساسي والسكن، والنسب من الإعدادات',
            'الاعتماد والقفل بشخص ثانٍ؛ بعد القفل لا يتغير شيء والتصحيح في الشهر التالي',
            'الملفات: ملف حماية الأجور لمُدد، ملف البنك، وقسائم الرواتب تصل إلى الموظفين'
          ],
          [
            'The monthly runs: month, employees, total net in SAR, status (draft, in review, approved, paid)',
            'The run table: employee, basic, housing, transport, allowances, overtime, deductions (absence, loan), the employee’s GOSI share, net',
            'What changed since last month is marked: joiners, leavers, salary changes, unpaid leave',
            'GOSI: the employee’s and employer’s shares for Saudis, occupational hazards only for non-Saudis; the contributory wage is basic plus housing, the rates come from the settings',
            'Approve and lock by a second person; once locked nothing changes, and corrections go to the next month',
            'The files: the wage protection (WPS) file for Mudad, the bank file, and payslips sent to the employees'
          ]
        ),
        states: both(
          [
            [
              'أخطاء قبل الاعتماد',
              'قائمة بما يمنع الاعتماد (آيبان ناقص، راتب صفر، موظف بلا رقم تأمينات) وكل سطر يفتح الموظف.'
            ],
            ['مقفل', 'المسير للقراءة فقط مع شريط «معتمد ومقفل» ومن اعتمده ومتى.']
          ],
          [
            [
              'Errors before approval',
              'A list of what blocks approval (missing IBAN, zero salary, an employee with no GOSI number); each line opens the employee.'
            ],
            ['Locked', 'The run is read only, with an «Approved and locked» bar naming who approved it and when.']
          ]
        ),
        acceptance: both(
          [
            'لا يعتمد المسير من جهّزه؛ زر الاعتماد يظهر لشخص ثانٍ له دور الرواتب.',
            'مجموع ملف حماية الأجور يساوي صافي المسير، وكل موظف فيه مرة واحدة برقم هويته وآيبانه.'
          ],
          [
            'A run is never approved by the person who prepared it; the approve key shows to a second payroll person.',
            'The WPS file total equals the run’s net total, with each employee in it once, with their ID number and IBAN.'
          ]
        )
      }),
      screen('documents', {
        name: both('المستندات والعقود والخطابات', 'Documents, contracts and letters'),
        purpose: both(
          'تحفظ العقود والوثائق الرسمية وتنبّه قبل انتهائها، وتعطي الموظف خطاباته دون أن يراجع أحدًا.',
          'Keeps contracts and official papers, warns before they expire, and gives employees their letters without a visit to anyone.'
        ),
        sections: both(
          [
            'قائمة الشركة: الموظف، النوع (عقد، إقامة، جواز، رخصة عمل، شهادة)، الرقم مخفيًا جزئيًا، تاريخ الانتهاء بالميلادي والهجري، الأيام الباقية',
            'التصفية بالانتهاء: منتهٍ، خلال 30 يومًا، 60، 90',
            'العقد: النوع، البداية، النهاية، حالة توثيقه في قوى (إن كانت الميزة مفعّلة)، والملف الموقّع',
            'رفع مستند: النوع، الرقم، تاريخ الإصدار والانتهاء، ملف PDF أو صورة حتى 10 ميجابايت',
            'خطابات الموظف: تعريف بالراتب، تعريف بلا راتب، شهادة خبرة؛ يطلبها الموظف وتصدر PDF برقم مرجعي',
            'من يرى كل نوع من المستندات'
          ],
          [
            'The company list: employee, type (contract, iqama, passport, work permit, certificate), number partly hidden, expiry in Gregorian and Hijri, days left',
            'Filter by expiry: expired, within 30 days, 60, 90',
            'The contract: type, start, end, its Qiwa authentication status (when the feature is on), and the signed file',
            'Upload a document: type, number, issue and expiry dates, a PDF or picture up to 10 MB',
            'Employee letters: salary certificate, employment letter without salary, experience certificate; the employee asks and it is issued as a PDF with a reference number',
            'Who can see each type of document'
          ]
        ),
        states: both(
          [
            ['لا مستندات', 'رسالة الفراغ مع «رفع مستند».'],
            ['منتهٍ', 'حالة حمراء بكلمة «منتهٍ» لا بلون وحده، وفي أعلى القائمة.'],
            ['تعذّر الرفع', 'خطأ يذكر السبب (الحجم أو النوع) والبيانات المكتوبة باقية.']
          ],
          [
            ['No documents', 'The empty message with «Upload a document».'],
            ['Expired', 'A red status with the word «Expired», never color alone, at the top of the list.'],
            ['Upload failed', 'An error naming the reason (size or type), keeping what was typed.']
          ]
        ),
        acceptance: both(
          [
            'المستند الذي بقي على انتهائه 30 يومًا أو أقل يظهر في رئيسية الموارد البشرية بعدد أيامه.',
            'خطاب التعريف بالراتب لا يذكر الراتب إلا إن طلبه الموظف كذلك، وله رقم مرجعي يمكن التحقق منه.'
          ],
          [
            'A document 30 days or less from expiry shows on HR’s home with its days left.',
            'A salary certificate states the salary only when the employee asks for it so, and has a reference number that can be checked.'
          ]
        )
      }),
      screen('settings', {
        name: both('السياسات والصلاحيات', 'Policies and permissions'),
        purpose: both(
          'يضبط مدير النظام القواعد مرة واحدة: الأدوار، سلاسل الموافقة، سياسة الإجازات، أيام العمل والعطل.',
          'The admin sets the rules once: roles, approval chains, leave policy, the work week and holidays.'
        ),
        sections: both(
          [
            'الأدوار والصلاحيات: موظف، مدير، موارد بشرية، رواتب، مدير النظام؛ ومن يرى الرواتب وأرقام الهوية',
            'سلاسل الموافقة لكل نوع طلب: الخطوات، من يوافق، والتصعيد بعد عدد من أيام العمل',
            'سياسة الإجازات: الأنواع، الأيام في السنة، الاستحقاق الشهري، المرحَّل، وما يحتاج مرفقًا',
            'أسبوع العمل والورديات: الأحد إلى الخميس، العطلة الجمعة والسبت، بداية الدوام ودقائق السماح، ساعات رمضان',
            'العطل الرسمية: يوم التأسيس 22 فبراير، اليوم الوطني 23 سبتمبر، عيدا الفطر والأضحى بالتقويم الهجري وتُضبط تواريخهما كل سنة',
            'بيانات الشركة: الاسم، السجل التجاري، رقم المنشأة في التأمينات، البنك',
            'سجل التدقيق: من غيّر ماذا ومتى، بالتصفية والتصدير'
          ],
          [
            'Roles and permissions: employee, manager, HR, payroll, admin; and who sees salaries and ID numbers',
            'Approval chains per request type: the steps, who approves, and escalation after a number of working days',
            'Leave policy: the types, days a year, monthly accrual, carry-over, and what needs an attachment',
            'Work week and shifts: Sunday to Thursday, the weekend Friday and Saturday, the start time and grace minutes, Ramadan hours',
            'Official holidays: Founding Day 22 February, National Day 23 September, Eid al-Fitr and Eid al-Adha by the Hijri calendar, their dates set each year',
            'Company details: name, commercial registration, GOSI establishment number, bank',
            'The audit log: who changed what and when, with filters and export'
          ]
        ),
        states: both(
          [
            ['تغيير يمسّ القائم', 'تغيير السياسة يسأل من أي تاريخ يسري، ويقول كم موظفًا يمسّ.'],
            ['حفظ', 'رسالة نجاح قصيرة، أو خطأ عند الحقل.']
          ],
          [
            [
              'A change that reaches existing data',
              'A policy change asks from which date it applies, and says how many employees it touches.'
            ],
            ['Saving', 'A short success message, or an error at the field.']
          ]
        ),
        acceptance: both(
          [
            'تغيير السياسة لا يغيّر طلبًا معتمدًا قبل تاريخ سريانها.',
            'لا يفتح هذه الشاشة إلا مدير النظام، وكل تغيير فيها يظهر في سجل التدقيق.'
          ],
          [
            'A policy change never alters a request approved before the date it applies from.',
            'Only the admin opens this screen, and every change made here shows in the audit log.'
          ]
        )
      })
    ],
    features: [
      [
        'approvalChain',
        true,
        both('سلسلة الموافقات', 'Approval chain'),
        both(
          'كل طلب يمر بخطواته (المدير ثم الموارد البشرية)، ويُصعَّد إلى المستوى التالي إن انتظر أكثر من يومي عمل.',
          'Each request goes through its steps (manager, then HR), and moves up a level if it waits more than two working days.'
        )
      ],
      [
        'delegation',
        true,
        both('التفويض أثناء الغياب', 'Delegation while away'),
        both(
          'المدير في إجازة يفوّض موافقاته لزميل بتاريخ بداية ونهاية، ويُذكر في الطلب أن القرار بالتفويض.',
          'A manager on leave hands their approvals to a colleague between two dates; the request records that it was decided by delegation.'
        )
      ],
      [
        'documentExpiry',
        true,
        both('التنبيه بانتهاء المستندات', 'Document expiry alerts'),
        both(
          'تنبيه للموظف والموارد البشرية قبل انتهاء الإقامة أو الجواز أو رخصة العمل أو العقد بـ 60 و30 و7 أيام، مرة لكل موعد.',
          'An alert to the employee and HR 60, 30 and 7 days before an iqama, passport, work permit or contract expires, once each.'
        )
      ],
      [
        'hijriDates',
        true,
        both('التاريخ الهجري', 'Hijri dates'),
        both(
          'التاريخ الهجري بجانب الميلادي في تواريخ انتهاء المستندات والخطابات الرسمية فقط، والحساب كله بالميلادي.',
          'The Hijri date beside the Gregorian one on document expiry dates and official letters only; every calculation stays Gregorian.'
        )
      ],
      [
        'auditLog',
        true,
        both('سجل التدقيق', 'Audit log'),
        both(
          'كل تغيير في الراتب أو الدور أو الرصيد أو المستند، وكل «إظهار» لرقم هوية أو آيبان، يُحفظ بمن وماذا ومتى والقيمة قبل وبعد، ولا يُعدّل ولا يُحذف.',
          'Every change to a salary, role, balance or document, and every «Show» of an ID or IBAN, is kept with who, what, when and the value before and after; it cannot be edited or deleted.'
        )
      ],
      [
        'exports',
        true,
        both('التصدير إلى Excel وCSV', 'Export to Excel and CSV'),
        both(
          'تصدير أي جدول بتصفيته الحالية، بالأعمدة التي يحق للدور رؤيتها فقط، وكل تصدير يُسجَّل.',
          'Any table exports with its current filters, with only the columns the role may see, and every export is logged.'
        )
      ],
      [
        'gosiWps',
        true,
        both('التأمينات الاجتماعية وحماية الأجور', 'GOSI and wage protection'),
        both(
          'حساب حصص التأمينات من الأجر الخاضع، وملف حماية الأجور الشهري لرفعه في مُدد.',
          'GOSI shares worked out from the contributory wage, and the monthly WPS file to upload to Mudad.'
        )
      ],
      [
        'endOfService',
        true,
        both('مكافأة نهاية الخدمة', 'End-of-service award'),
        both(
          'نصف أجر شهر عن كل سنة من الخمس الأولى وأجر شهر عن كل سنة بعدها، بآخر أجر؛ وعند الاستقالة الثلث بعد سنتين، والثلثان بعد خمس، وكاملة بعد عشر.',
          'Half a month’s wage for each of the first five years and a month’s wage for each year after, on the last wage; on resignation a third after two years, two thirds after five, all of it after ten.'
        )
      ],
      [
        'qiwaContracts',
        false,
        both('حالة العقود في قوى', 'Contract status on Qiwa'),
        both(
          'يُظهر في العقد حالة توثيقه في منصة قوى (موثّق، بانتظار الموظف، غير موثّق) مع رابط إليه.',
          'The contract shows its authentication status on Qiwa (authenticated, waiting for the employee, not authenticated) with a link to it.'
        )
      ],
      [
        'geoCheckIn',
        false,
        both('الحضور بالموقع', 'Check-in by location'),
        both(
          'تسجيل الحضور من الجوال داخل نطاق الفرع فقط، بإذن الموقع لحظة التسجيل، ولا يُتتبّع الموقع بعدها.',
          'Check in from the phone only within the branch’s area, with location permission at that moment; the location is not followed afterwards.'
        )
      ]
    ],
    data: [
      [
        'employees',
        null,
        both('الموظفون', 'Employees'),
        both(
          'الرقم الوظيفي، الاسم بالعربية والإنجليزية، رقم الهوية أو الإقامة (مشفّر)، الجنسية، تاريخ الميلاد، الجوال 05، البريد الوظيفي، العنوان الوطني، الإدارة، الفرع، المسمى، المدير، تاريخ المباشرة، نوع العقد ونهايته، نهاية التجربة، الحالة (على رأس العمل، تجربة، إشعار، غادر)، تاريخ المغادرة وسببها',
          'Employee number, name in Arabic and English, national ID or iqama number (encrypted), nationality, date of birth, 05 mobile, work email, national address, department, branch, title, manager, start date, contract type and end, end of probation, status (active, probation, notice, left), leaving date and reason'
        )
      ],
      [
        'pay',
        null,
        both('الرواتب', 'Pay'),
        both(
          'الموظف، الأساسي، السكن، النقل، البدلات الأخرى، الآيبان (مشفّر)، رقم التأمينات، تاريخ السريان؛ ومسير كل شهر: الحسومات والإضافي وحصص التأمينات والصافي والحالة (مسودة، مراجعة، معتمد، مدفوع) ومن جهّز ومن اعتمد',
          'Employee, basic, housing, transport, other allowances, IBAN (encrypted), GOSI number, effective date; and each month’s run: deductions, overtime, GOSI shares, net, status (draft, review, approved, paid), who prepared and who approved'
        )
      ],
      [
        'leaveRequests',
        null,
        both('طلبات الإجازة والأرصدة', 'Leave requests and balances'),
        both(
          'الطلب: الموظف، النوع، من، إلى، أيام العمل، البديل، الملاحظة، المرفق، الحالة (معلّق، معتمد، مرفوض، معاد، ملغى)، الخطوات (من قرّر، القرار، السبب، الوقت، بالتفويض أم لا)؛ الرصيد: الموظف، النوع، السنة، المستحق، المستخدم، المعلّق، المرحَّل',
          'The request: employee, type, from, to, working days, cover, note, attachment, status (pending, approved, rejected, returned, cancelled), steps (who decided, decision, reason, time, by delegation or not); the balance: employee, type, year, entitled, used, pending, carried over'
        )
      ],
      [
        'attendance',
        null,
        both('الحضور', 'Attendance'),
        both(
          'الموظف، اليوم، وقت الحضور والانصراف، المصدر (الموقع، جهاز البصمة، الجوال)، دقائق التأخير، طلب التصحيح وحالته',
          'Employee, day, check-in and check-out times, source (web, fingerprint device, phone), minutes late, the correction request and its status'
        )
      ],
      [
        'documents',
        null,
        both('المستندات والخطابات', 'Documents and letters'),
        both(
          'الموظف، النوع، الرقم، تاريخ الإصدار والانتهاء، الملف، من يراه، حالة التوثيق في قوى للعقود؛ والخطابات: النوع، الرقم المرجعي، تاريخ الإصدار، بالراتب أم بدونه',
          'Employee, type, number, issue and expiry dates, file, who may see it, Qiwa authentication status for contracts; and letters: type, reference number, issue date, with or without salary'
        )
      ],
      [
        'policies',
        null,
        both('السياسات', 'Policies'),
        both(
          'أنواع الإجازات وأيامها، سلاسل الموافقة، أسبوع العمل والورديات ودقائق السماح، تواريخ رمضان، العطل الرسمية، نسب التأمينات، الأدوار وصلاحياتها',
          'Leave types and days, approval chains, work week, shifts and grace minutes, Ramadan dates, official holidays, GOSI rates, roles and their permissions'
        )
      ],
      [
        'auditLog',
        'auditLog',
        both('سجل التدقيق', 'Audit log'),
        both(
          'من، الدور، الإجراء، السجل، الحقل، القيمة قبل وبعد، الوقت؛ يُضاف إليه فقط',
          'Who, role, action, record, field, value before and after, time; append only'
        )
      ]
    ],
    nav: both(
      [
        'قائمة جانبية حسب الدور: الرئيسية، إجازاتي، الحضور، الموافقات (للمدير والموارد البشرية)، الموظفون، تقويم الإجازات، الرواتب (للرواتب)، المستندات، السياسات (لمدير النظام).',
        'مسار الموظف: الرئيسية ← إجازاتي ← طلب إجازة ← طلباتي؛ ومسار المدير: الرئيسية ← الموافقات ← الطلب ← موافقة.',
        'ملف الموظف يُفتح من الجدول والتقويم والموافقات والبحث، والتبويب المفتوح في العنوان فيُشارك رابطه.',
        'الصفحة التي لا يحق للدور فتحها لا تظهر في قائمته، وعنوانها يُظهر «لا صلاحية».',
        'البيانات الشخصية تُخفى جزئيًا في كل مكان، وتُحفظ مشفّرة، ويُسجّل من أظهرها، حمايةً لها بنظام حماية البيانات الشخصية.'
      ],
      [
        'A side menu by role: Home, My leave, Attendance, Approvals (managers and HR), Employees, Leave calendar, Payroll (payroll), Documents, Policies (admin).',
        'The employee’s path: home → my leave → request leave → my requests; the manager’s: home → approvals → the request → approve.',
        'An employee file opens from the table, the calendar, approvals and search, with the open tab in the address so its link can be shared.',
        'A page a role may not open is not in its menu, and its address shows «No access».',
        'Personal data is partly hidden everywhere, stored encrypted, and who showed it is logged, to protect it under the Personal Data Protection Law (PDPL).'
      ]
    ),
    copy: [
      [
        'emptyEmployees',
        null,
        both(
          'لا موظفين بعد. أضف أول موظف أو استورد ملف Excel.',
          'No employees yet. Add the first one or import an Excel file.'
        )
      ],
      [
        'emptySearch',
        null,
        both(
          'لا نتائج لـ «{q}». جرّب الاسم أو الرقم الوظيفي.',
          'No results for «{q}». Try the name or the employee number.'
        )
      ],
      ['emptyApprovals', null, both('لا طلبات بانتظارك.', 'Nothing is waiting for you.')],
      [
        'lowBalance',
        null,
        both('رصيدك {n} يوم، والطلب {m} يوم.', 'Your balance is {n} days and the request is {m} days.')
      ],
      ['overlap', null, both('لديك طلب آخر في هذه الأيام ({d}).', 'You already have a request on these days ({d}).')],
      ['requestSent', null, both('أُرسل طلبك إلى {name} للموافقة.', 'Your request went to {name} for approval.')],
      ['approved', null, both('وافقت على طلب {name}.', 'You approved {name}’s request.')],
      ['bulkApproved', null, both('وافقت على {n} طلبات.', 'You approved {n} requests.')],
      ['undo', null, both('تراجع', 'Undo')],
      [
        'rejectReason',
        null,
        both('اكتب سبب الرفض ليعرفه الموظف.', 'Write the reason for rejecting so the employee knows it.')
      ],
      ['noAccess', null, both('ليست لديك صلاحية لهذه الصفحة.', 'You do not have access to this page.')],
      [
        'payrollLocked',
        null,
        both(
          'مسير {month} معتمد ومقفل. التصحيح يكون في الشهر التالي.',
          'The {month} run is approved and locked. Corrections go into next month.'
        )
      ],
      [
        'sessionEnded',
        null,
        both(
          'انتهت الجلسة. ادخل مرة أخرى، وما كتبته محفوظ.',
          'Your session ended. Sign in again; what you typed is kept.'
        )
      ],
      [
        'offline',
        null,
        both('انقطع الاتصال. ما كتبته محفوظ، أعد المحاولة.', 'You are offline. What you typed is kept; try again.')
      ],
      ['exportReady', 'exports', both('الملف جاهز: {n} صف.', 'The file is ready: {n} rows.')],
      [
        'docExpiring',
        'documentExpiry',
        both('{doc} الخاص بـ {name} ينتهي بعد {n} يوم.', '{name}’s {doc} expires in {n} days.')
      ],
      ['delegated', 'delegation', both('تصلك طلبات {name} حتى {date}.', 'You receive {name}’s requests until {date}.')]
    ]
  };
});
