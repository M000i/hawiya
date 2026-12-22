/*
 * Appointment booking (catalog plan, phase 2, 2026-12-07): a clinic, a salon or any service that books time with a
 * staff member at a branch. Its users, screens, features, data, navigation and ready texts; js/core/blueprints.js
 * holds its name and project types and loads this file when it is chosen. Browser: registers on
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
    id: 'booking',
    summary: both(
      'حجز مواعيد لعيادة أو صالون أو أي خدمة: يختار العميل الخدمة والفرع والمختص والوقت ويحجز في دقيقة، ويرى الموظف جدوله، ويدير المدير الخدمات وساعات العمل.',
      'Appointment booking for a clinic, a salon or any service: the customer picks the service, branch, staff member and time and books in a minute; staff see their schedule; the admin runs the services and working hours.'
    ),
    users: [
      [
        'visitor',
        both('زائر', 'Visitor'),
        both(
          'يتصفّح الخدمات والفروع والأوقات المتاحة دون حساب.',
          'Browses the services, branches and free times without an account.'
        )
      ],
      [
        'customer',
        both('عميل', 'Customer'),
        both(
          'يحجز برقم جواله، ويتابع مواعيده ويغيّر وقتها أو يلغيها.',
          'Books with a mobile number, and follows, moves or cancels their appointments.'
        )
      ],
      [
        'staff',
        both('مختص', 'Staff member'),
        both(
          'يرى جدول مواعيده في فرعه، ويسجّل الحضور أو الغياب.',
          'Sees their own schedule at their branch, and marks who came and who did not.'
        )
      ],
      [
        'admin',
        both('مدير', 'Admin'),
        both(
          'يدير الخدمات والفروع والمختصين وساعات العمل والإجازات وكل المواعيد.',
          'Manages services, branches, staff, working hours, days off and every appointment.'
        )
      ]
    ],
    screens: [
      screen('home', {
        required: true,
        name: both('الرئيسية: الخدمات والفروع', 'Home: services and branches'),
        purpose: both(
          'توصل العميل إلى خدمة يحجزها في نقرة، وتقول له أين الفروع ومتى تفتح.',
          'Gets the customer to a service to book in one tap, and says where the branches are and when they open.'
        ),
        sections: both(
          [
            'الرأس: الشعار، الخدمات، الفروع، «مواعيدي»، الحساب',
            '«احجز موعدًا» واضح في أعلى الصفحة',
            'أقسام الخدمات (مثل: أسنان، جلدية؛ أو: شعر، أظافر) وبطاقة لكل خدمة: الاسم، المدة، السعر من',
            'الفروع: الاسم، الحي، ساعات اليوم، «مفتوح الآن» أو «مغلق»، الاتجاهات على الخريطة',
            'أقرب موعد متاح اليوم في الفرع المختار',
            'التذييل: الهاتف، واتساب، سياسة الإلغاء، اللغة'
          ],
          [
            'Header: logo, services, branches, «My appointments», account',
            'A clear «Book an appointment» key at the top',
            'Service groups (e.g. dental, skin; or hair, nails), and a card per service: name, length, price from',
            'Branches: name, district, today’s hours, «Open now» or «Closed», directions on the map',
            'The next free time today at the chosen branch',
            'Footer: phone, WhatsApp, cancellation policy, language'
          ]
        ),
        states: both(
          [
            ['تحميل', 'هياكل رمادية بمقاس البطاقات، لا قفز في الصفحة.'],
            ['كل الفروع مغلقة', 'سطر «نفتح غدًا الساعة …» والحجز لما بعده يبقى متاحًا.']
          ],
          [
            ['Loading', 'Grey skeletons the size of the cards; the page does not jump.'],
            ['All branches closed', 'A «We open tomorrow at …» line; booking a later time still works.']
          ]
        ),
        acceptance: both(
          [
            'من الرئيسية يصل العميل إلى اختيار الوقت لخدمة ما في نقرتين.',
            'حالة «مفتوح الآن» تُحسب بتوقيت الفرع (الرياض) لا بتوقيت جهاز العميل.'
          ],
          [
            'From home the customer reaches the time picker for a service in two taps.',
            '«Open now» is worked out in the branch’s time zone (Riyadh), not the device’s.'
          ]
        )
      }),
      screen('service', {
        name: both('تفاصيل الخدمة', 'Service details'),
        purpose: both(
          'تقول بوضوح ما الخدمة، كم تستغرق، كم تكلّف، وأين تُقدَّم، قبل أن يحجز العميل.',
          'Says plainly what the service is, how long it takes, what it costs and where it is offered, before booking.'
        ),
        sections: both(
          [
            'الاسم والصورة والوصف القصير',
            'المدة بالدقائق والسعر بالريال (شامل الضريبة)',
            'الفروع التي تقدّمها والمختصون الذين يقدّمونها',
            'تعليمات قبل الموعد (مثل: الصيام، الحضور قبل 10 دقائق)',
            '«احجز هذه الخدمة»'
          ],
          [
            'Name, picture and a short description',
            'Length in minutes and price in SAR (VAT included)',
            'The branches that offer it and the staff who give it',
            'What to do before the visit (e.g. fasting, come 10 minutes early)',
            '«Book this service»'
          ]
        ),
        states: both(
          [
            ['غير متاحة في الفرع', 'الفرع المختار لا يقدّمها: سطر يقترح أقرب فرع يقدّمها.'],
            ['موقوفة مؤقتًا', 'زر الحجز معطّل ونص «غير متاحة حاليًا».']
          ],
          [
            ['Not at this branch', 'The chosen branch does not offer it: a line suggests the nearest one that does.'],
            ['Paused', 'The book key is disabled, with «Not available right now».']
          ]
        ),
        acceptance: both(
          [
            'المدة والسعر يظهران قبل أي خطوة حجز.',
            'زر الحجز ينقل الخدمة المختارة إلى الخطوة التالية دون اختيارها مرة أخرى.'
          ],
          [
            'The length and price show before any booking step.',
            'The book key carries the chosen service to the next step; it is not picked again.'
          ]
        )
      }),
      screen('provider', {
        name: both('اختيار المختص', 'Choose a staff member'),
        purpose: both(
          'يختار العميل مختصًا بعينه، أو «أي مختص متاح» ليرى أوقاتًا أكثر.',
          'The customer picks a staff member, or «Any available» to see more times.'
        ),
        sections: both(
          [
            'بطاقة «أي مختص متاح» أولًا',
            'بطاقة لكل مختص: الصورة، الاسم، التخصص، اللغات، أقرب وقت متاح',
            'تصفية: الفرع، وتفضيل مختص أو مختصة إن أراد العميل',
            'نبذة المختص وتقييمه إن كانت التقييمات مفعّلة'
          ],
          [
            'An «Any available» card first',
            'A card per staff member: photo, name, speciality, languages, next free time',
            'Filters: branch, and a male or female staff member if the customer prefers',
            'The staff member’s bio and rating, when ratings are on'
          ]
        ),
        states: both(
          [
            ['لا أحد متاح', 'لا مختص يقدّم الخدمة في هذا الفرع: اقتراح فرع آخر.'],
            ['إجازة', 'المختص في إجازة: تظهر بطاقته بنص «يعود يوم …» وأقرب وقت بعده.']
          ],
          [
            ['Nobody available', 'No staff member gives this service at this branch: another branch is suggested.'],
            ['On leave', 'The staff member is away: the card says «Back on …» with the first time after.']
          ]
        ),
        acceptance: both(
          [
            'لا يظهر إلا من يقدّم الخدمة المختارة في الفرع المختار.',
            '«أي مختص متاح» يعرض اتحاد أوقات كل المختصين، ويُسند الموعد لأحدهم عند الحجز.'
          ],
          [
            'Only staff who give the chosen service at the chosen branch are listed.',
            '«Any available» shows every staff member’s free times together, and gives the booking to one of them.'
          ]
        )
      }),
      screen('pickTime', {
        required: true,
        name: both('اختيار اليوم والوقت', 'Pick a day and time'),
        purpose: both(
          'يرى العميل الأيام والأوقات المتاحة فعلًا ويختار واحدًا دون تخمين.',
          'The customer sees the days and times that are really free and picks one without guessing.'
        ),
        sections: both(
          [
            'ملخص صغير: الخدمة، الفرع، المختص، المدة',
            'شريط الأيام لأسبوعين: اسم اليوم والتاريخ، والأيام بلا أوقات معطّلة',
            'الأوقات مجمّعة: صباحًا، ظهرًا، مساءً، بنظام 12 ساعة (ص/م)',
            'فواصل أوقات الصلاة وإجازة الفرع لا تظهر كأوقات',
            '«التالي» يُفعَّل بعد اختيار وقت'
          ],
          [
            'A small summary: service, branch, staff member, length',
            'A two-week day strip: day name and date; days with no times are disabled',
            'Times grouped: morning, noon, evening, in 12-hour time (am/pm)',
            'Prayer breaks and branch days off never show as times',
            '«Next» turns on once a time is picked'
          ]
        ),
        states: both(
          [
            ['تحميل', 'هياكل بمقاس أزرار الأوقات.'],
            [
              'يوم ممتلئ',
              'نص «لا أوقات في هذا اليوم» مع «أقرب يوم متاح» و«أبلغني إن فرغ وقت» إن كانت قائمة الانتظار مفعّلة.'
            ],
            ['حُجز الوقت', 'إن أخذه غيره قبل التأكيد: رسالة، وتتحدّث الأوقات، ويبقى اليوم مختارًا.']
          ],
          [
            ['Loading', 'Skeletons the size of the time keys.'],
            [
              'Full day',
              '«No times this day» with «Next free day», and «Tell me if a time frees up» when the waitlist is on.'
            ],
            [
              'Time taken',
              'If someone else took it before confirming: a message, the times refresh, the day stays picked.'
            ]
          ]
        ),
        acceptance: both(
          [
            'وقت مضى اليوم، أو أقرب من مهلة الحجز (مثل ساعتين)، لا يظهر.',
            'الوقت المختار يُحجز مؤقتًا 5 دقائق أثناء إدخال البيانات، ولا يأخذه غيره فيها.'
          ],
          [
            'A time already past today, or closer than the booking notice (e.g. two hours), never shows.',
            'The picked time is held for 5 minutes while the details are filled in, and nobody else can take it then.'
          ]
        )
      }),
      screen('details', {
        required: true,
        name: both('بيانات الحجز', 'Booking details'),
        purpose: both(
          'يأخذ ما يلزم للموعد فقط، بأقل حقول وأوضح أخطاء.',
          'Takes only what the appointment needs, with the fewest fields and the clearest errors.'
        ),
        sections: both(
          [
            'ملخص الموعد: الخدمة، المختص، الفرع، اليوم والوقت، السعر، مع «تغيير»',
            'الاسم الكامل',
            'رقم الجوال 05xxxxxxxx ورمز تحقق إن لم يكن العميل مسجّلًا',
            'ملاحظات اختيارية للمختص (حد 300 حرف مع عدّاد)',
            'العربون بمدى أو Apple Pay أو STC Pay إن كان مفعّلًا',
            'الموافقة على سياسة الإلغاء و«تأكيد الحجز»'
          ],
          [
            'Appointment summary: service, staff member, branch, day and time, price, with «Change»',
            'Full name',
            'Mobile 05xxxxxxxx, and a code when the customer is not signed in',
            'Optional notes for the staff member (300 characters, with a counter)',
            'The deposit by mada, Apple Pay or STC Pay, when it is on',
            'Agreeing to the cancellation policy, and «Confirm booking»'
          ]
        ),
        states: both(
          [
            ['حقول ناقصة', 'خطأ عند كل حقل وينتقل التركيز إلى أول خطأ.'],
            ['انتهى الحجز المؤقت', 'مرّت 5 دقائق: رسالة وعودة إلى الأوقات، وما كُتب باقٍ.'],
            ['جارٍ الحجز', 'الزر مشغول ولا يُرسل الحجز مرتين.']
          ],
          [
            ['Missing fields', 'An error at each field, and the focus moves to the first one.'],
            ['Hold ended', 'The 5 minutes passed: a message and back to the times, keeping what was typed.'],
            ['Booking', 'The key is busy and the booking is never sent twice.']
          ]
        ),
        acceptance: both(
          ['رقم الجوال يُقبل بصيغة 05xxxxxxxx أو +9665xxxxxxxx.', 'الضغط مرتين على «تأكيد الحجز» ينشئ موعدًا واحدًا.'],
          [
            'The mobile number is accepted as 05xxxxxxxx or +9665xxxxxxxx.',
            'Pressing «Confirm booking» twice makes one appointment.'
          ]
        )
      }),
      screen('confirmation', {
        required: true,
        name: both('تأكيد الموعد', 'Appointment confirmed'),
        purpose: both(
          'يطمئن العميل أن موعده ثابت، ويعطيه كل ما يحتاجه ليصل في وقته.',
          'Reassures the customer the appointment is set, and gives everything needed to arrive on time.'
        ),
        sections: both(
          [
            'علامة نجاح ورقم الحجز',
            'اليوم والتاريخ والوقت، الخدمة، المختص',
            'الفرع: العنوان، «الاتجاهات» على الخريطة، الهاتف',
            '«أضف إلى التقويم» (ملف .ics أو Google)',
            'متى يصل التذكير وبأي طريقة (رسالة نصية أو واتساب)',
            'الفاتورة الضريبية المبسطة برمز QR إن دُفع عربون',
            '«تغيير الموعد» و«مواعيدي»'
          ],
          [
            'A success mark and the booking number',
            'Day, date and time, service, staff member',
            'The branch: address, «Directions» on the map, phone',
            '«Add to calendar» (an .ics file or Google)',
            'When the reminder comes and how (SMS or WhatsApp)',
            'The simplified tax invoice with a QR mark, when a deposit was paid',
            '«Reschedule» and «My appointments»'
          ]
        ),
        states: both(
          [
            ['أُرسل التأكيد', 'سطر «أرسلنا التفاصيل إلى 05xx xxx x12» برقم مخفي جزئيًا.'],
            ['تعذّر إرسال الرسالة', 'الموعد ثابت، وسطر يقول ذلك مع «أعد الإرسال».']
          ],
          [
            ['Confirmation sent', 'A «We sent the details to 05xx xxx x12» line, the number partly hidden.'],
            ['Message failed', 'The appointment stands; a line says so, with «Send again».']
          ]
        ),
        acceptance: both(
          [
            'ملف التقويم يحمل الوقت بتوقيت الرياض والعنوان واسم الخدمة، ويفتح في تقويم الجوال والحاسب.',
            'إعادة تحميل الصفحة تعرض الموعد نفسه ولا تنشئ موعدًا آخر.'
          ],
          [
            'The calendar file carries the time in Riyadh time, the address and the service, and opens in phone and computer calendars.',
            'Reloading the page shows the same appointment and never makes another.'
          ]
        )
      }),
      screen('myAppointments', {
        name: both('مواعيدي', 'My appointments'),
        purpose: both(
          'يرى العميل مواعيده القادمة والسابقة، ويغيّر وقتها أو يلغيها دون اتصال.',
          'The customer sees upcoming and past appointments, and moves or cancels them without calling.'
        ),
        sections: both(
          [
            'تبويبان: القادمة والسابقة',
            'بطاقة لكل موعد: اليوم والوقت، الخدمة، المختص، الفرع، الحالة',
            '«تغيير الموعد» يفتح الأوقات المتاحة للخدمة والمختص نفسيهما',
            '«إلغاء» بنافذة تأكيد تذكر سياسة الإلغاء وما يُسترد من العربون',
            '«احجز مرة أخرى» في المواعيد السابقة'
          ],
          [
            'Two tabs: upcoming and past',
            'A card per appointment: day and time, service, staff member, branch, status',
            '«Reschedule» opens the free times for the same service and staff member',
            '«Cancel» with a confirm dialog that states the policy and what is refunded of the deposit',
            '«Book again» on past appointments'
          ]
        ),
        states: both(
          [
            ['لا مواعيد', 'رسالة الفراغ مع «احجز موعدًا».'],
            ['فات وقت التغيير', 'داخل مهلة الإلغاء (مثل 12 ساعة): الزران معطّلان ونص «اتصل بالفرع» مع رقمه.'],
            ['أُلغي', 'رسالة «أُلغي الموعد» مع «تراجع» لبضع ثوانٍ قبل أن يُفرغ الوقت.']
          ],
          [
            ['No appointments', 'The empty message with «Book an appointment».'],
            [
              'Too late to change',
              'Inside the cutoff (e.g. 12 hours): both keys are disabled, with «Call the branch» and its number.'
            ],
            ['Cancelled', 'A «Appointment cancelled» message with «Undo» for a few seconds before the time is freed.']
          ]
        ),
        acceptance: both(
          [
            'تغيير الموعد لا يُفرغ الوقت القديم إلا بعد تثبيت الجديد.',
            'كل حالة (مؤكد، حضر، لم يحضر، ملغى) لها لون حالة من الهوية ونص، لا لون وحده.'
          ],
          [
            'Rescheduling frees the old time only once the new one is set.',
            'Each status (confirmed, attended, no-show, cancelled) has a status color from the identity and a word, never color alone.'
          ]
        )
      }),
      screen('signin', {
        preview: 'account',
        variants: { element: 'account', part: 'layout', values: ACCOUNT },
        name: both('الدخول بالجوال', 'Sign in with a mobile number'),
        purpose: both(
          'يدخل العميل برقم جواله ليرى مواعيده، دون أن يضيع حجز بدأه.',
          'The customer signs in with a mobile number to see their appointments, without losing a booking in progress.'
        ),
        sections: both(
          [
            'رقم الجوال 05xxxxxxxx',
            'رمز التحقق برسالة نصية',
            'الاسم عند أول دخول فقط',
            'دخول الموظفين والمدير بالطريقة التي في الهوية'
          ],
          [
            'Mobile number 05xxxxxxxx',
            'A code by SMS',
            'The name, on the first sign-in only',
            'Staff and admin sign in the identity’s way'
          ]
        ),
        states: both(
          [
            ['رمز التحقق', 'ستة مربعات، ولصق الرمز يملؤها، وإعادة الإرسال بعد عدّاد 60 ثانية.'],
            ['رمز خاطئ', 'رسالة عند المربعات، وبعد 5 محاولات انتظار قبل رمز جديد.']
          ],
          [
            ['Code', 'Six boxes; pasting fills them; resend after a 60-second countdown.'],
            ['Wrong code', 'A message at the boxes; after 5 tries a wait before a new code.']
          ]
        ),
        acceptance: both(
          [
            'بعد الدخول يعود العميل إلى الخطوة التي كان فيها، والوقت المختار ما زال محجوزًا له.',
            'الموظف لا يرى إلا جدوله، والمدير وحده يرى لوحة الإدارة.'
          ],
          [
            'After signing in the customer returns to the step they were on, the picked time still held.',
            'A staff member sees only their own schedule; only the admin sees the admin dashboard.'
          ]
        )
      }),
      screen('schedule', {
        preview: 'calendar',
        name: both('جدول المختص', 'Staff schedule'),
        purpose: both(
          'يرى المختص أو الاستقبال مواعيد اليوم والأسبوع، ويسجّل الحضور، ويضيف موعدًا لمن حضر دون حجز.',
          'Staff or the front desk see the day’s and week’s appointments, mark attendance, and add a walk-in.'
        ),
        sections: both(
          [
            'عرض يوم وأسبوع، و«اليوم» للعودة',
            'المواعيد في الساعات بطول مدتها: اسم العميل، الخدمة، الحالة',
            'فواصل الصلاة والاستراحة والإجازات مظلّلة لا يُحجز فيها',
            'تفاصيل الموعد: الجوال، الملاحظات، «حضر» و«لم يحضر»، «تغيير الوقت»',
            'سحب موعد إلى وقت فارغ لتغييره، مع تأكيد يُبلغ العميل',
            '«موعد بلا حجز» لمن حضر إلى الفرع',
            'التصفية بالفرع والمختص (للاستقبال والمدير)'
          ],
          [
            'Day and week views, and «Today» to come back',
            'Appointments in the hours, as long as they last: customer name, service, status',
            'Prayer, rest and days-off blocks shaded, never bookable',
            'Appointment details: mobile, notes, «Attended» and «No-show», «Move»',
            'Drag an appointment to a free time to move it, with a confirm that tells the customer',
            '«Walk-in» for someone who came to the branch',
            'Filter by branch and staff member (front desk and admin)'
          ]
        ),
        states: both(
          [
            ['يوم بلا مواعيد', 'الساعات فارغة ونص «لا مواعيد اليوم».'],
            ['تعارض', 'نقل موعد إلى وقت مشغول يُرفض ويعود الموعد إلى مكانه برسالة.'],
            ['دون اتصال', 'آخر جدول محفوظ يظهر بشريط «غير متصل»، والتعديل معطّل.']
          ],
          [
            ['Empty day', 'The hours are empty with «No appointments today».'],
            ['Clash', 'Moving into a busy time is refused; the appointment snaps back with a message.'],
            ['Offline', 'The last saved schedule shows under an «Offline» bar; changes are disabled.']
          ]
        ),
        acceptance: both(
          [
            'موعد جديد من الموقع يظهر في الجدول دون إعادة تحميل خلال دقيقة.',
            'لا يمكن وضع موعدين لمختص واحد في الوقت نفسه، ولا موعد داخل فاصل صلاة.'
          ],
          [
            'A new booking from the site shows in the schedule within a minute, without a reload.',
            'Two appointments can never overlap for one staff member, and none can sit in a prayer break.'
          ]
        )
      }),
      screen('admin', {
        name: both('لوحة المدير', 'Admin dashboard'),
        purpose: both(
          'يضبط المدير ما يُحجز ومتى، من مكان واحد بعيدًا عن واجهة العميل.',
          'The admin sets what can be booked and when, from one place apart from the customer’s pages.'
        ),
        sections: both(
          [
            'أرقام اليوم: المواعيد، الحضور، الغياب، الإلغاء',
            'الخدمات: الاسم، المدة، السعر، وقت التجهيز بين موعدين، الفروع',
            'المختصون: الخدمات التي يقدّمونها، ساعات العمل لكل يوم، الإجازات',
            'الفروع: العنوان، ساعات العمل (الجمعة بعد الصلاة مثلًا)، أيام الإغلاق والأعياد',
            'قواعد الحجز: أقل مهلة للحجز، مهلة الإلغاء، أبعد يوم يُحجز',
            'نص التذكير ووقته، والعربون إن كان مفعّلًا'
          ],
          [
            'Today’s numbers: appointments, attended, no-shows, cancelled',
            'Services: name, length, price, set-up time between appointments, branches',
            'Staff: the services they give, working hours per day, days off',
            'Branches: address, working hours (e.g. Friday after prayer), closed days and Eid holidays',
            'Booking rules: shortest notice, cancellation cutoff, furthest day bookable',
            'The reminder’s text and timing, and the deposit when it is on'
          ]
        ),
        states: both(
          [
            ['لا صلاحية', 'من ليس مديرًا لا يرى اللوحة ولا رابطها.'],
            ['إجازة فوق مواعيد', 'إضافة إجازة فوق مواعيد قائمة تعرض عددها وتطلب نقلها أو إلغاءها مع إبلاغ العملاء.']
          ],
          [
            ['No access', 'Anyone who is not an admin sees neither the dashboard nor its link.'],
            [
              'Leave over bookings',
              'A day off over existing appointments lists how many, and asks to move or cancel them with a message to each customer.'
            ]
          ]
        ),
        acceptance: both(
          [
            'تغيير ساعات مختص يغيّر الأوقات المتاحة للعملاء فورًا، ولا يمسّ المواعيد المحجوزة.',
            'مدة الخدمة ووقت التجهيز يحدّدان طول الموعد في الجدول.'
          ],
          [
            'Changing a staff member’s hours changes the free times at once, and leaves booked appointments alone.',
            'A service’s length and set-up time decide the appointment’s length in the schedule.'
          ]
        )
      })
    ],
    features: [
      [
        'anyProvider',
        true,
        both('أي مختص متاح', 'Any available staff member'),
        both(
          'خيار يجمع أوقات كل المختصين، ويُسند الموعد للأقل انشغالًا في ذلك اليوم.',
          'A choice that pools every staff member’s times and gives the booking to the least busy one that day.'
        )
      ],
      [
        'guestBooking',
        true,
        both('الحجز دون حساب', 'Booking without an account'),
        both(
          'يحجز العميل بالاسم والجوال ورمز تحقق، ويصير له حساب بهذا الرقم تلقائيًا.',
          'The customer books with a name, a mobile number and a code, and gets an account on that number.'
        )
      ],
      [
        'reminders',
        true,
        both('التذكير بالرسائل', 'Reminders by message'),
        both(
          'رسالة نصية أو واتساب قبل الموعد بيوم وبساعتين، فيها «تأكيد» و«تغيير».',
          'An SMS or WhatsApp a day and two hours before, with «Confirm» and «Reschedule».'
        )
      ],
      [
        'reschedule',
        true,
        both('تغيير الموعد وإلغاؤه', 'Reschedule and cancel'),
        both(
          'من «مواعيدي» أو رابط الرسالة، حتى مهلة الإلغاء التي يضبطها المدير.',
          'From «My appointments» or the message link, up to the cutoff the admin sets.'
        )
      ],
      [
        'addToCalendar',
        true,
        both('الإضافة إلى التقويم', 'Add to calendar'),
        both(
          'ملف .ics ورابط Google في التأكيد والرسالة، بالوقت والعنوان.',
          'An .ics file and a Google link in the confirmation and the message, with the time and address.'
        )
      ],
      [
        'prayerBreaks',
        true,
        both('فواصل أوقات الصلاة', 'Prayer-time breaks'),
        both(
          'تُحسب أوقات الصلاة لمدينة كل فرع يوميًا، ولا يُحجز فيها، ويضبط المدير مدة الفاصل.',
          'Prayer times are worked out daily for each branch’s city; no booking falls in them; the admin sets the break length.'
        )
      ],
      [
        'branches',
        true,
        both('عدة فروع', 'Several branches'),
        both(
          'اختيار الفرع أولًا بالأقرب أو بالمدينة، ولكل فرع ساعاته ومختصوه.',
          'Pick the branch first, nearest or by city; each branch has its own hours and staff.'
        )
      ],
      [
        'waitlist',
        false,
        both('قائمة الانتظار', 'Waitlist'),
        both(
          'في اليوم الممتلئ يترك العميل رقمه، وأول من في القائمة تصله رسالة حين يفرغ وقت، ويُحجز له 15 دقيقة.',
          'On a full day the customer leaves their number; when a time frees up the first in line gets a message and a 15-minute hold.'
        )
      ],
      [
        'deposit',
        false,
        both('العربون', 'Deposit'),
        both(
          'مبلغ يحدّده المدير يُدفع بمدى أو Apple Pay أو STC Pay، بفاتورة ضريبية مبسطة (15%) برمز QR، ويُسترد إن أُلغي قبل المهلة.',
          'An amount the admin sets, paid by mada, Apple Pay or STC Pay, with a simplified tax invoice (15% VAT) and QR mark; refunded if cancelled before the cutoff.'
        )
      ]
    ],
    data: [
      [
        'services',
        null,
        both('الخدمات', 'Services'),
        both(
          'الاسم بالعربية والإنجليزية، القسم، الوصف، المدة بالدقائق، وقت التجهيز، السعر، تعليمات قبل الموعد، الفروع، ظاهرة أو موقوفة',
          'Name in Arabic and English, group, description, length in minutes, set-up time, price, before-visit notes, branches, shown or paused'
        )
      ],
      [
        'branches',
        null,
        both('الفروع', 'Branches'),
        both(
          'الاسم، المدينة، الحي، الموقع على الخريطة، الهاتف، ساعات العمل لكل يوم، أيام الإغلاق',
          'Name, city, district, map location, phone, working hours per day, closed days'
        )
      ],
      [
        'staff',
        null,
        both('المختصون', 'Staff'),
        both(
          'الاسم، الصورة، التخصص، اللغات، الفرع، الخدمات، ساعات العمل لكل يوم، الإجازات (من، إلى)',
          'Name, photo, speciality, languages, branch, services, working hours per day, leave (from, to)'
        )
      ],
      [
        'customers',
        null,
        both('العملاء', 'Customers'),
        both(
          'الاسم، الجوال، طريقة التذكير المفضّلة (رسالة نصية أو واتساب)، عدد مرات الغياب',
          'Name, mobile, preferred reminder (SMS or WhatsApp), number of no-shows'
        )
      ],
      [
        'appointments',
        null,
        both('المواعيد', 'Appointments'),
        both(
          'رقم الحجز، العميل، الخدمة، المختص، الفرع، البداية والنهاية (بتوقيت الرياض)، الملاحظات، الحالة (مؤكد، حضر، لم يحضر، ملغى)، المصدر (الموقع، التطبيق، الاستقبال)، التواريخ',
          'Booking number, customer, service, staff member, branch, start and end (Riyadh time), notes, status (confirmed, attended, no-show, cancelled), source (site, app, front desk), dates'
        )
      ],
      [
        'deposits',
        'deposit',
        both('العربون والفواتير', 'Deposits and invoices'),
        both(
          'الموعد، المبلغ، الضريبة، طريقة الدفع، رقم الفاتورة ورمز QR، الحالة (مدفوع، مسترد)',
          'Appointment, amount, VAT, payment method, invoice number and QR, status (paid, refunded)'
        )
      ],
      [
        'waitlist',
        'waitlist',
        both('قائمة الانتظار', 'Waitlist'),
        both(
          'العميل، الخدمة، الفرع، المختص أو أي مختص، اليوم، الترتيب، أُبلغ أم لا',
          'Customer, service, branch, staff member or any, day, place in line, told or not'
        )
      ]
    ],
    nav: both(
      [
        'الرأس في صفحات العميل: الشعار (إلى الرئيسية)، الخدمات، الفروع، «مواعيدي»، الحساب؛ وفي التطبيق شريط سفلي بها.',
        'مسار الحجز: الخدمة ← الفرع ← المختص ← اليوم والوقت ← البيانات ← التأكيد، مع شريط خطوات يعود إلى أي خطوة سابقة دون مسح الاختيارات.',
        'الدخول يُطلب عند «مواعيدي» أو عند الحجز إن لم يكن الحجز دون حساب مفعّلًا.',
        'جدول المختص ولوحة المدير منفصلان عن صفحات العميل، ولا يظهر كل منهما إلا لصاحب دوره.'
      ],
      [
        'The header on customer pages: logo (to home), services, branches, «My appointments», account; in the app, a bottom bar with the same.',
        'The booking path: service → branch → staff member → day and time → details → confirmation, with a step bar that goes back to any earlier step keeping the choices.',
        'Sign-in is asked at «My appointments», or when booking unless booking without an account is on.',
        'The staff schedule and the admin dashboard are apart from the customer pages, each shown only to its role.'
      ]
    ),
    copy: [
      [
        'noSlots',
        null,
        both('لا أوقات متاحة في هذا اليوم. جرّب أقرب يوم متاح.', 'No free times on this day. Try the next free day.')
      ],
      [
        'slotTaken',
        null,
        both(
          'حُجز هذا الوقت للتو. اختر وقتًا آخر، وبقية اختياراتك كما هي.',
          'This time was just booked. Pick another one; your other choices are kept.'
        )
      ],
      [
        'holdEnded',
        null,
        both(
          'انتهت مدة حجز الوقت المؤقت. اختر الوقت من جديد.',
          'The hold on your time has ended. Please pick the time again.'
        )
      ],
      [
        'booked',
        null,
        both(
          'تم الحجز يا {name}: {service} يوم {day} الساعة {time} في {branch}.',
          'You are booked, {name}: {service} on {day} at {time} at {branch}.'
        )
      ],
      ['required', null, both('هذا الحقل مطلوب.', 'This field is required.')],
      ['phone', null, both('اكتب رقم الجوال بصيغة 05xxxxxxxx.', 'Enter the mobile number as 05xxxxxxxx.')],
      [
        'badCode',
        null,
        both('الرمز غير صحيح. تأكد منه أو اطلب رمزًا جديدًا.', 'That code is not right. Check it or ask for a new one.')
      ],
      ['cancelled', 'reschedule', both('أُلغي الموعد.', 'Appointment cancelled.')],
      ['undo', 'reschedule', both('تراجع', 'Undo')],
      [
        'rescheduled',
        'reschedule',
        both('تغيّر موعدك إلى {day} الساعة {time}.', 'Your appointment moved to {day} at {time}.')
      ],
      [
        'tooLate',
        'reschedule',
        both(
          'لا يمكن التغيير قبل الموعد بأقل من {hours} ساعة. اتصل بالفرع على {phone}.',
          'Changes are closed less than {hours} hours before. Call the branch on {phone}.'
        )
      ],
      [
        'emptyAppointments',
        null,
        both('لا مواعيد قادمة. احجز موعدك في دقيقة.', 'No upcoming appointments. Book one in a minute.')
      ],
      [
        'reminder',
        'reminders',
        both(
          'تذكير: موعدك {service} غدًا الساعة {time} في {branch}. للتأكيد أو التغيير: {link}',
          'Reminder: your {service} is tomorrow at {time} at {branch}. To confirm or change: {link}'
        )
      ],
      ['prayerBreak', 'prayerBreaks', both('استراحة صلاة {prayer}', '{prayer} prayer break')],
      [
        'waitlistJoined',
        'waitlist',
        both(
          'أضفناك إلى قائمة الانتظار. نرسل لك رسالة إن فرغ وقت في هذا اليوم.',
          'You are on the waitlist. We will message you if a time frees up that day.'
        )
      ],
      [
        'depositPaid',
        'deposit',
        both(
          'دُفع العربون {amount} ريال. يُسترد إن ألغيت قبل الموعد بـ {hours} ساعة أو أكثر.',
          'Deposit of SAR {amount} paid. It is refunded if you cancel {hours} hours or more before.'
        )
      ],
      [
        'offline',
        null,
        both('انقطع الاتصال. ما كتبته محفوظ، أعد المحاولة.', 'You are offline. What you typed is kept; try again.')
      ]
    ],
    // What the files say when a screen is not wanted (js/core/blueprints.js, fitTo).
    fit: {
      left: {
        'schedule+admin': [['nav 3']],
        provider: [['nav 1', ' → staff member', '']],
        signin: [['nav 2'], ['details s2', ', and a code when the customer is not signed in', '']],
        'signin+myAppointments': [
          ['nav 0', ', account', ''],
          ['home s0', ', account', '']
        ],
        myAppointments: [
          ['nav 0', ', «My appointments»', ''],
          ['home s0', ', «My appointments»', ''],
          ['nav 2', 'at «My appointments», or when booking unless', 'when booking, unless'],
          ['confirmation s6', ' and «My appointments»', ''],
          ['copy emptyAppointments']
        ],
        schedule: [
          [
            'nav 3',
            'The staff schedule and the admin dashboard are apart from the customer pages, each shown only to its role',
            'The admin dashboard is apart from the customer pages, shown only to its role'
          ]
        ],
        admin: [
          [
            'nav 3',
            'The staff schedule and the admin dashboard are apart from the customer pages, each shown only to its role',
            'The staff schedule is apart from the customer pages, shown only to its role'
          ]
        ]
      }
    }
  };
});
