/*
 * Government services (catalog plan, phase 2 batch 3, 2026-12-07): the e-services of «the agency», a generic public
 * body (no real agency or platform is named or imitated), on a website and a phone app. The beneficiary signs in
 * with Nafath, finds a service in the catalogue, applies in steps with documents, pays the fees, follows the request
 * by its number, books an appointment, keeps the documents the agency issues and reads its notifications. Its users,
 * screens, features, data, navigation and ready texts; js/core/blueprints.js holds its name and project types and
 * loads this file when it is chosen. The form example (scenes/form.js) draws the multi-step application; its visit()
 * opens the review step. Browser: registers on window.Hawiya.blueprints; Node: require.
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
    id: 'government',
    summary: both(
      'الخدمات الإلكترونية لجهة حكومية («الجهة»): يدخل المستفيد بنفاذ، ويجد الخدمة في الدليل، ويقدّم طلبه بخطوات ومرفقات، ويدفع الرسوم، ويتابع الطلب برقمه، ويحجز موعدًا، ويحفظ وثائقه الرقمية.',
      'The e-services of a public body («the agency»): the beneficiary signs in with Nafath, finds the service in the catalogue, applies in steps with documents, pays the fees, follows the request by its number, books an appointment and keeps their digital documents.'
    ),
    users: [
      [
        'visitor',
        both('زائر', 'Visitor'),
        both(
          'يتصفّح دليل الخدمات وشروطها ورسومها، ويتابع طلبًا برقمه ورقم هويته، دون دخول.',
          'Browses the service catalogue, its conditions and fees, and follows a request by its number and their ID number, without signing in.'
        )
      ],
      [
        'beneficiary',
        both('مستفيد', 'Beneficiary'),
        both(
          'مواطن أو مقيم يدخل بنفاذ برقم الهوية أو الإقامة، ويقدّم الطلبات ويدفع رسومها ويحجز المواعيد ويحفظ وثائقه.',
          'A citizen or resident who signs in with Nafath by national ID or iqama number, applies, pays the fees, books appointments and keeps their documents.'
        )
      ],
      [
        'employee',
        both('موظف الجهة', 'Agency employee'),
        both(
          'يدرس الطلبات في نظام داخلي ليس من هذه الشاشات: يقبل أو يرفض بسبب مكتوب أو يعيد الطلب للاستكمال، ويظهر قراره للمستفيد في «طلباتي».',
          'Reviews requests in an internal system that is not one of these screens: approves, rejects with a written reason or returns the request for more information, and the decision shows to the beneficiary in «My requests».'
        )
      ]
    ],
    screens: [
      screen('home', {
        required: true,
        name: both('الرئيسية', 'Home'),
        purpose: both(
          'توصل المستفيد إلى خدمته أو طلبه القائم في نقرتين، وتقول له بوضوح ما يحتاج إلى دخول وما لا يحتاج.',
          'Gets the beneficiary to their service or open request in two taps, and says clearly what needs signing in and what does not.'
        ),
        sections: both(
          [
            'الرأس: شعار الجهة، الخدمات، تابع طلبًا، المساعدة، اللغة، «الدخول عبر نفاذ»',
            'بحث كبير في الخدمات بالاسم أو الكلمة',
            'الخدمات الأكثر استخدامًا (6 بطاقات)',
            'فئات المستفيدين: مواطن، مقيم، منشأة',
            'بعد الدخول: «طلباتك القائمة» بحالة كل طلب و«مواعيدك القادمة»',
            'إعلانات الجهة بتاريخها الهجري والميلادي',
            'التذييل: أوقات الدعم، رقم التواصل، سياسة الخصوصية، إمكانية الوصول'
          ],
          [
            'Header: the agency’s logo, services, follow a request, help, language, «Sign in with Nafath»',
            'A large search in the services, by name or word',
            'The most used services (6 cards)',
            'Beneficiary groups: citizen, resident, business',
            'After sign-in: «Your open requests» with each status, and «Your next appointments»',
            'The agency’s announcements with Hijri and Gregorian dates',
            'Footer: support hours, contact number, privacy policy, accessibility'
          ]
        ),
        states: both(
          [
            ['تحميل', 'هياكل رمادية بمقاس البطاقات، لا قفز في الصفحة.'],
            ['زائر', 'بدل «طلباتك القائمة» بطاقة «تابع طلبًا برقمه» وزر الدخول.'],
            ['صيانة', 'شريط أعلى الصفحة بموعد الصيانة والخدمات المتأثرة، والبقية تعمل.']
          ],
          [
            ['Loading', 'Grey skeletons the size of the cards; the page does not jump.'],
            [
              'Visitor',
              'Instead of «Your open requests», a «Follow a request by its number» card and the sign-in key.'
            ],
            [
              'Maintenance',
              'A bar at the top with the maintenance time and the services it touches; the rest keeps working.'
            ]
          ]
        ),
        acceptance: both(
          [
            'من الرئيسية يصل المستفيد إلى بطاقة خدمة أو إلى طلب قائم في نقرتين.',
            'على جوال بعرض 375 لا تمرير أفقي، والبحث ظاهر دون تمرير.'
          ],
          [
            'From home the beneficiary reaches a service card or an open request in two taps.',
            'On a 375 px phone nothing scrolls sideways, and the search shows without scrolling.'
          ]
        )
      }),
      screen('signin', {
        required: true,
        preview: 'account',
        variants: { element: 'account', part: 'layout', values: ACCOUNT },
        name: both('الدخول عبر نفاذ', 'Sign in with Nafath'),
        purpose: both(
          'يثبت المستفيد هويته بنفاذ قبل أي خدمة تخصه، دون كلمة مرور جديدة.',
          'The beneficiary proves who they are with Nafath before any service of their own, with no new password.'
        ),
        sections: both(
          [
            'حقل رقم الهوية الوطنية أو الإقامة: 10 أرقام، يبدأ بـ 1 للمواطن و2 للمقيم',
            'بعد «متابعة»: رقم كبير يختاره المستفيد في تطبيق نفاذ، مع عدّاد للمهلة',
            'الشاشة تنتظر الموافقة وتنتقل وحدها عند وصولها',
            'البيانات من نفاذ للعرض فقط: الاسم وتاريخ الميلاد ورقم الجوال المسجل',
            'إقرار مختصر بالشروط وسياسة الخصوصية برابط يفتحها'
          ],
          [
            'The national ID or iqama number field: 10 digits, starting with 1 for a citizen and 2 for a resident',
            'After «Continue»: a large number the beneficiary picks in the Nafath app, with a countdown',
            'The screen waits for the approval and moves on its own when it comes',
            'Details from Nafath, to view only: name, date of birth and the registered mobile number',
            'A short agreement to the terms and the privacy policy, with a link that opens them'
          ]
        ),
        states: both(
          [
            ['رقم غير صحيح', 'خطأ عند الحقل إن لم يكن 10 أرقام تبدأ بـ 1 أو 2، وما كُتب باقٍ.'],
            ['انتظار نفاذ', 'العدّاد يعمل، ثم «انتهت المهلة» مع «اطلب رقمًا جديدًا».'],
            ['انتهت الجلسة', 'بعد مدة دون نشاط يُطلب الدخول من جديد، وما كُتب في الطلب محفوظ.']
          ],
          [
            [
              'Wrong number',
              'An error at the field unless it is 10 digits starting with 1 or 2; what was typed stays.'
            ],
            ['Waiting for Nafath', 'The countdown runs, then «Timed out» with «Get a new number».'],
            [
              'Session ended',
              'After a while with no activity, sign-in is asked again, and what was typed in the application is kept.'
            ]
          ]
        ),
        acceptance: both(
          [
            'لا تظهر أي بيانات شخصية ولا طلبات قبل نجاح التحقق بنفاذ.',
            'بعد الدخول يعود المستفيد إلى الخدمة التي بدأها، لا إلى الرئيسية.'
          ],
          [
            'No personal details and no requests show before the Nafath check succeeds.',
            'After signing in the beneficiary returns to the service they started, not to home.'
          ]
        )
      }),
      screen('services', {
        required: true,
        name: both('دليل الخدمات', 'Service catalogue'),
        purpose: both(
          'يجد فيه المستفيد الخدمة الصحيحة بالبحث أو الفئة، ويعرف قبل أن يبدأ هل تحتاج دخولًا ورسومًا.',
          'Where the beneficiary finds the right service by search or category, and knows before starting whether it needs sign-in and fees.'
        ),
        sections: both(
          [
            'البحث مع اقتراحات أثناء الكتابة',
            'الفئات: الهوية والأحوال، التراخيص، الشهادات، المواعيد، الاعتراضات',
            'التصفية: نوع المستفيد (مواطن، مقيم، منشأة)، بلا رسوم، فورية',
            'بطاقة الخدمة: الاسم، وصف بسطر واحد، المدة المتوقعة، الرسوم، شارة «تحتاج دخولًا»',
            'عدد الخدمات الظاهرة و«مسح التصفية»'
          ],
          [
            'Search with suggestions while typing',
            'Categories: identity and civil records, licences, certificates, appointments, objections',
            'Filters: beneficiary type (citizen, resident, business), no fee, instant',
            'The service card: name, a one-line description, expected time, fee, a «Needs sign-in» badge',
            'The number of services shown and «Clear filters»'
          ]
        ),
        states: both(
          [
            ['لا نتائج', 'رسالة الفراغ مع الخدمات الأكثر استخدامًا.'],
            ['خدمة متوقفة', 'البطاقة ظاهرة بشارة «متوقفة مؤقتًا» وسبب قصير، وزرها معطّل.']
          ],
          [
            ['No results', 'The empty message with the most used services.'],
            ['Service paused', 'The card shows with a «Paused for now» badge and a short reason; its key is disabled.']
          ]
        ),
        acceptance: both(
          [
            'البحث لا يفرّق بين الهمزات (أ، إ، ا) ولا بين التاء المربوطة والهاء.',
            'تغيير أي تصفية يحدّث القائمة والعدد فورًا دون إعادة تحميل الصفحة.'
          ],
          [
            'Search ignores the hamza forms (أ، إ، ا) and taa marbuta versus haa.',
            'Changing any filter updates the list and the count at once, without reloading the page.'
          ]
        )
      }),
      screen('service', {
        required: true,
        name: both('بطاقة الخدمة', 'Service card'),
        purpose: both(
          'تقول للمستفيد كل ما يلزمه قبل أن يبدأ: الشروط والمستندات والرسوم والمدة، فلا يُرفض طلبه لنقص يعرفه مسبقًا.',
          'Tells the beneficiary all they need before starting: conditions, documents, fees and time, so no request is rejected for something they could have known.'
        ),
        sections: both(
          [
            'اسم الخدمة ووصفها والمستفيدون منها',
            'الشروط في قائمة مرقّمة',
            'المستندات المطلوبة: نوع كل ملف وحجمه الأقصى',
            'الرسوم بالريال وطريقة دفعها، أو «بلا رسوم»',
            'المدة المتوقعة وخطوات الخدمة من التقديم إلى إصدار الوثيقة',
            '«ابدأ الخدمة» (يطلب الدخول إن لم يكن المستفيد داخلًا)',
            'الأسئلة الشائعة عن الخدمة، و«هل كانت هذه الصفحة مفيدة؟»'
          ],
          [
            'The service’s name, description and who it is for',
            'The conditions in a numbered list',
            'The documents needed: each file’s type and largest size',
            'The fee in SAR and how it is paid, or «No fee»',
            'The expected time and the steps from applying to the document being issued',
            '«Start the service» (asks to sign in if the beneficiary is not)',
            'The service’s common questions, and «Was this page useful?»'
          ]
        ),
        states: both(
          [
            ['طلب قائم', 'إن كان للمستفيد طلب مفتوح للخدمة نفسها: «لديك طلب قائم» برابطه بدل «ابدأ الخدمة».'],
            ['لا يستحق', 'إن لم تنطبق الشروط (مثل مقيم في خدمة للمواطنين): السبب بوضوح، والزر معطّل.']
          ],
          [
            [
              'Open request',
              'If the beneficiary has an open request for the same service: «You have an open request» with its link instead of «Start the service».'
            ],
            [
              'Not eligible',
              'If the conditions do not apply (such as a resident on a citizens’ service): the reason, plainly, and the key is disabled.'
            ]
          ]
        ),
        acceptance: both(
          ['كل مستند مطلوب في النموذج مذكور في بطاقة الخدمة بنوعه وحجمه.', 'الرسوم في البطاقة هي نفسها في صفحة الدفع.'],
          [
            'Every document the form asks for is named on the service card with its type and size.',
            'The fee on the card is the same as on the payment page.'
          ]
        )
      }),
      screen('apply', {
        required: true,
        preview: 'form',
        name: both('تقديم الطلب', 'The application'),
        purpose: both(
          'يقدّم المستفيد طلبه بخطوات قصيرة، ببيانات جاهزة من نفاذ، ومرفقات، ومراجعة قبل الإرسال.',
          'The beneficiary applies in short steps, with details ready from Nafath, attachments, and a review before sending.'
        ),
        sections: both(
          [
            'شريط الخطوات: بيانات المستفيد، تفاصيل الطلب، المستندات، المراجعة والإقرار',
            'بيانات المستفيد من نفاذ للعرض فقط (الاسم، رقم الهوية، تاريخ الميلاد)، والجوال والعنوان الوطني قابلان للتعديل',
            'تفاصيل الطلب: حقول الخدمة نفسها، والتواريخ بالهجري والميلادي',
            'المستندات: رفع بالسحب أو الاختيار أو التصوير بالجوال، مع التقدّم والحذف',
            'ملخص أعلى الخطوة بكل خطأ، يوصل كل سطر منه إلى حقله',
            'المراجعة: كل قسم مع «تعديل»، ثم إقرار بصحة البيانات',
            '«حفظ كمسودة» و«إرسال الطلب»',
            'بعد الإرسال: رقم الطلب يُنسخ بنقرة، والخطوة التالية (دفع الرسوم أو الانتظار)'
          ],
          [
            'The step bar: beneficiary details, request details, documents, review and declaration',
            'Beneficiary details from Nafath, to view only (name, ID number, date of birth); the mobile and national address can be changed',
            'Request details: the service’s own fields, with dates in Hijri and Gregorian',
            'Documents: upload by dragging, choosing or the phone camera, with progress and remove',
            'A summary at the top of the step with each error, each line leading to its field',
            'Review: each part with «Edit», then a declaration that the details are true',
            '«Save as draft» and «Send the request»',
            'After sending: the request number, copied with one tap, and the next step (pay the fee or wait)'
          ]
        ),
        states: both(
          [
            ['حقول ناقصة', '«التالي» لا ينقل، ويظهر الملخص وينتقل التركيز إليه.'],
            ['ملف مرفوض', 'خطأ عند المستند بالسبب (النوع أو الحجم)، والملفات الأخرى باقية.'],
            ['جارٍ الإرسال', 'الزر مشغول، ولا يُرسل الطلب مرتين.']
          ],
          [
            ['Missing fields', '«Next» does not move on; the summary shows and the focus goes to it.'],
            ['File refused', 'An error at the document with the reason (type or size); the other files stay.'],
            ['Sending', 'The key is busy, and the request is never sent twice.']
          ]
        ),
        acceptance: both(
          [
            'الضغط مرتين على «إرسال الطلب» ينشئ طلبًا واحدًا برقم واحد.',
            'المسودة تحفظ الحقول والمرفقات، وتفتح من «طلباتي» في الخطوة التي توقف عندها المستفيد.'
          ],
          [
            'Pressing «Send the request» twice makes one request with one number.',
            'A draft keeps the fields and the attachments, and opens from «My requests» at the step where the beneficiary stopped.'
          ]
        )
      }),
      screen('payment', {
        name: both('دفع الرسوم', 'Paying the fee'),
        purpose: both(
          'يدفع المستفيد رسوم طلبه بالبطاقة أو عبر سداد، ويأخذ إيصالًا يُثبت الدفع.',
          'The beneficiary pays their request’s fee by card or by SADAD, and gets a receipt that proves it.'
        ),
        sections: both(
          [
            'تفصيل الرسوم: اسم الخدمة، رقم الطلب، كل بند ومبلغه بالريال، والإجمالي',
            'الدفع هنا: مدى، Apple Pay، STC Pay، فيزا وماستركارد',
            'أو الدفع عبر سداد من تطبيق البنك: رمز المفوتر ورقم الفاتورة، يُنسخ كل منهما بنقرة',
            'آخر موعد للسداد بالهجري والميلادي، وما يحدث للطلب بعده',
            'الإيصال: رقم العملية، المبلغ، التاريخ والوقت، رقم الطلب، تنزيل PDF'
          ],
          [
            'The fee breakdown: the service’s name, the request number, each item and its amount in SAR, and the total',
            'Pay here: mada, Apple Pay, STC Pay, Visa and Mastercard',
            'Or pay by SADAD from the bank app: the biller code and the bill number, each copied with one tap',
            'The last day to pay, in Hijri and Gregorian, and what happens to the request after it',
            'The receipt: transaction number, amount, date and time, request number, download as PDF'
          ]
        ),
        states: both(
          [
            ['جارٍ الدفع', 'الزر مشغول ولا يُرسل الدفع مرتين.'],
            ['رُفض الدفع', 'رسالة واضحة، والطلب باقٍ بانتظار الدفع، وطريقة سداد ظاهرة بديلًا.'],
            ['دُفع عبر سداد', 'حين يصل السداد تتغيّر حالة الطلب إلى «مدفوع» ويصل إشعار.']
          ],
          [
            ['Paying', 'The key is busy and the payment is never sent twice.'],
            [
              'Payment declined',
              'A clear message; the request stays waiting for payment, and the SADAD way shows as the other choice.'
            ],
            ['Paid by SADAD', 'When the SADAD payment arrives the request turns to «Paid» and a notification comes.']
          ]
        ),
        acceptance: both(
          [
            'المبلغ في صفحة الدفع وفي الإيصال هو الرسم المذكور في بطاقة الخدمة.',
            'طلب دُفعت رسومه لا يعرض زر الدفع مرة ثانية.'
          ],
          [
            'The amount on the payment page and on the receipt is the fee named on the service card.',
            'A request whose fee is paid never shows the pay key again.'
          ]
        )
      }),
      screen('requests', {
        required: true,
        name: both('طلباتي ومتابعة طلب', 'My requests and following a request'),
        purpose: both(
          'يعرف المستفيد أين وصل طلبه وما المطلوب منه، دون أن يتصل بالجهة.',
          'The beneficiary knows where their request is and what is asked of them, without calling the agency.'
        ),
        sections: both(
          [
            'قائمة الطلبات: رقم الطلب، الخدمة، تاريخ التقديم، الحالة، والمسودات في تبويب خاص',
            'متابعة دون دخول: رقم الطلب ورقم الهوية معًا',
            'مراحل الطلب: أُرسل، قيد الدراسة، يحتاج استكمالًا، مقبول أو مرفوض، صدرت الوثيقة',
            'سجل الطلب بتاريخ ووقت كل تغيير',
            '«يحتاج استكمالًا»: ما المطلوب بالضبط، وزر «استكمل الطلب» بمهلته',
            'الرفض: السبب مكتوبًا، و«قدّم اعتراضًا» إن كانت الخدمة تسمح',
            'إلغاء طلب لم تبدأ دراسته، بعد تأكيد'
          ],
          [
            'The requests list: request number, service, date sent, status; drafts in a tab of their own',
            'Follow without signing in: the request number and the ID number together',
            'Request steps: sent, under review, needs more information, approved or rejected, document issued',
            'The request’s history, with the date and time of each change',
            '«Needs more information»: exactly what is asked, and a «Complete the request» key with its deadline',
            'Rejection: the reason in writing, and «File an objection» if the service allows it',
            'Cancel a request whose review has not started, after a confirmation'
          ]
        ),
        states: both(
          [
            ['لا طلبات', 'رسالة الفراغ مع «تصفّح الخدمات».'],
            ['لا تطابق', 'خطأ واحد لا يكشف أيهما الخطأ: رقم الطلب أم رقم الهوية، وما كُتب باقٍ.'],
            ['بلا اتصال', 'آخر حالة محفوظة مع وقت آخر تحديث، وشريط «لا اتصال».']
          ],
          [
            ['No requests', 'The empty message with «Browse services».'],
            [
              'No match',
              'One error that does not say which was wrong, the request number or the ID number; what was typed stays.'
            ],
            ['Offline', 'The last saved status with the time of the last update, and an «Offline» bar.']
          ]
        ),
        acceptance: both(
          [
            'كل حالة لها لون حالة من الهوية ونص، لا لون وحده.',
            'المتابعة دون دخول لا تعرض إلا الخدمة والحالة وتاريخها، لا اسمًا ولا بيانات شخصية.'
          ],
          [
            'Each status has a status color from the identity and a word, never color alone.',
            'Following without signing in shows only the service, the status and its date: no name and no personal details.'
          ]
        )
      }),
      screen('appointments', {
        name: both('المواعيد', 'Appointments'),
        purpose: both(
          'يحجز المستفيد موعدًا في أحد فروع الجهة للخدمات التي تحتاج حضورًا، ويغيّره أو يلغيه.',
          'The beneficiary books a visit at one of the agency’s branches for services that need one, and moves or cancels it.'
        ),
        sections: both(
          [
            'الخدمة ثم الفرع: المدينة، قائمة الفروع مع المسافة وساعات العمل، وفتح الموقع في الخرائط',
            'التقويم: الأيام المتاحة فقط، بالهجري والميلادي',
            'الأوقات المتاحة في اليوم بفترات ثابتة',
            'تأكيد الموعد: الخدمة والفرع واليوم والوقت والمستندات التي يُحضرها',
            'مواعيدي القادمة والسابقة، مع رمز QR للحضور و«أضف إلى التقويم»',
            'تغيير الموعد أو إلغاؤه حتى مهلة قبل موعده'
          ],
          [
            'The service, then the branch: city, the branch list with distance and opening hours, and the place in maps',
            'The calendar: open days only, in Hijri and Gregorian',
            'The free times in the day, in fixed slots',
            'Confirming: service, branch, day, time and the documents to bring',
            'My next and past appointments, with a QR code for arrival and «Add to calendar»',
            'Move or cancel an appointment up to a set time before it'
          ]
        ),
        states: both(
          [
            ['لا أوقات', '«لا أوقات متاحة في هذا اليوم» مع أقرب يوم متاح بزر.'],
            ['أُخذ الوقت', 'إن حجزه غيرك قبل التأكيد: رسالة واضحة والأوقات تتحدث، والفرع واليوم باقيان.']
          ],
          [
            ['No times', '«No free times on this day», with the nearest open day as a key.'],
            [
              'Time taken',
              'If someone else booked it before the confirmation: a clear message and the times refresh; the branch and day stay.'
            ]
          ]
        ),
        acceptance: both(
          [
            'لا يُحجز وقت واحد في فرع واحد لمستفيدين اثنين.',
            'للمستفيد موعد قائم واحد لكل خدمة، ويُعرض عليه تغييره بدل حجز ثانٍ.'
          ],
          [
            'One time at one branch is never booked for two beneficiaries.',
            'A beneficiary has one open appointment per service, and is offered to move it instead of booking a second.'
          ]
        )
      }),
      screen('documents', {
        name: both('وثائقي الرقمية', 'My digital documents'),
        purpose: both(
          'يحمل المستفيد الوثائق التي تصدرها الجهة له، ويعرضها أو يشاركها، ويتحقق منها أي طرف برمزها.',
          'The beneficiary carries the documents the agency issues them, shows or shares them, and anyone can check one by its code.'
        ),
        sections: both(
          [
            'بطاقات الوثائق: النوع، الرقم، تاريخ الإصدار والانتهاء بالهجري والميلادي، الحالة (سارية، تنتهي قريبًا، منتهية)',
            'صفحة الوثيقة: صورتها كاملة، رمز QR للتحقق، و«تنزيل PDF»',
            'مشاركة رابط تحقق مؤقت تنتهي صلاحيته بعد مدة يختارها المستفيد',
            '«جدّد» على الوثيقة التي تنتهي قريبًا، يفتح خدمة التجديد',
            'صفحة تحقق عامة: من يمسح الرمز يرى صحة الوثيقة وحالتها فقط'
          ],
          [
            'Document cards: type, number, issue and expiry dates in Hijri and Gregorian, status (valid, ending soon, expired)',
            'The document page: the full document, a QR code to check it, and «Download PDF»',
            'Share a temporary check link that ends after a time the beneficiary picks',
            '«Renew» on a document ending soon, opening the renewal service',
            'A public check page: whoever scans the code sees only whether the document is genuine and its status'
          ]
        ),
        states: both(
          [
            ['لا وثائق', 'رسالة الفراغ تشرح أن الوثائق تظهر هنا حين تصدر.'],
            ['بلا اتصال', 'الوثائق المنزّلة تُعرض من الجهاز بشارة «آخر تحديث»، والمشاركة معطّلة.']
          ],
          [
            ['No documents', 'The empty message explains that documents show here once issued.'],
            ['Offline', 'Downloaded documents show from the device with a «Last updated» badge; sharing is disabled.']
          ]
        ),
        acceptance: both(
          [
            'صفحة التحقق العامة لا تعرض رقم الهوية ولا العنوان ولا أي بيانات لم تُطبع على الوثيقة.',
            'رابط المشاركة المنتهي يقول «انتهت صلاحية الرابط» ولا يعرض الوثيقة.'
          ],
          [
            'The public check page never shows the ID number, the address or anything not printed on the document.',
            'An ended share link says «This link has ended» and does not show the document.'
          ]
        )
      }),
      screen('notifications', {
        name: both('الإشعارات', 'Notifications'),
        purpose: both(
          'يعرف المستفيد ما تغيّر وما المطلوب منه في الوقت المناسب، دون أن يفتّش في كل طلب.',
          'The beneficiary learns what changed and what is asked of them in time, without searching every request.'
        ),
        sections: both(
          [
            'قائمة الإشعارات بالأحدث: تغيّر حالة طلب، طلب استكمال، رسوم مستحقة، تذكير بموعد، وثيقة تنتهي قريبًا',
            'كل إشعار يفتح ما يخصه مباشرة (الطلب، الدفع، الموعد، الوثيقة)',
            'غير المقروء بعلامة ونص، و«تعليم الكل كمقروء»',
            'الإعدادات: الرسائل النصية إلى الجوال المسجل، وإشعارات التطبيق، لكل نوع'
          ],
          [
            'The notifications list, newest first: a request status change, a request for more information, a fee due, an appointment reminder, a document ending soon',
            'Each notification opens what it is about directly (the request, the payment, the appointment, the document)',
            'Unread marked with a dot and a word, and «Mark all as read»',
            'Settings: SMS to the registered mobile, and app notifications, for each type'
          ]
        ),
        states: both(
          [
            ['لا إشعارات', 'رسالة الفراغ: «لا جديد. نخبرك هنا حين يتغيّر شيء في طلباتك.»'],
            ['إشعار عاجل', 'طلب الاستكمال والرسوم المستحقة أعلى القائمة بمهلتهما حتى يُنجزا.']
          ],
          [
            [
              'No notifications',
              'The empty message: «Nothing new. We tell you here when something changes in your requests.»'
            ],
            [
              'Urgent',
              'A request for more information and a fee due stay at the top with their deadlines until they are done.'
            ]
          ]
        ),
        acceptance: both(
          [
            'كل تغيّر في حالة طلب يصل إشعارًا خلال دقيقة، ويظهر في «طلباتي» بالحالة نفسها.',
            'الرسالة النصية لا تحمل بيانات شخصية: نوع الإشعار ورقم الطلب فقط.'
          ],
          [
            'Every change in a request’s status arrives as a notification within a minute, and shows the same status in «My requests».',
            'The SMS carries no personal details: the kind of notification and the request number only.'
          ]
        )
      })
    ],
    features: [
      [
        'nafath',
        true,
        both('الدخول عبر نفاذ', 'Sign in with Nafath'),
        both(
          'الدخول برقم الهوية أو الإقامة وموافقة في تطبيق نفاذ، والبيانات الأساسية تأتي منه للعرض فقط.',
          'Sign in with the ID or iqama number and an approval in the Nafath app; the basic details come from it, to view only.'
        )
      ],
      [
        'draft',
        true,
        both('حفظ الطلب كمسودة', 'Save the application as a draft'),
        both(
          'المسودة تحفظ الحقول والمرفقات 30 يومًا، وتظهر في «طلباتي» بتاريخ حذفها.',
          'A draft keeps the fields and attachments for 30 days, and shows in «My requests» with the day it will be removed.'
        )
      ],
      [
        'fees',
        true,
        both('دفع الرسوم', 'Paying fees'),
        both(
          'بالبطاقة (مدى، Apple Pay، STC Pay، فيزا، ماستركارد) أو عبر سداد برقم الفاتورة، وإيصال لكل دفعة.',
          'By card (mada, Apple Pay, STC Pay, Visa, Mastercard) or by SADAD with the bill number, and a receipt for each payment.'
        )
      ],
      [
        'trackByNumber',
        true,
        both('متابعة الطلب برقمه', 'Follow a request by its number'),
        both(
          'دون دخول، برقم الطلب ورقم الهوية معًا، ولا يُعرض إلا الحالة وتاريخها.',
          'Without signing in, with the request number and the ID number together; only the status and its date show.'
        )
      ],
      [
        'appointments',
        true,
        both('حجز المواعيد', 'Booking appointments'),
        both(
          'موعد في فرع للخدمات التي تحتاج حضورًا، بتذكير قبله بيوم، وتغييره أو إلغاؤه حتى مهلة.',
          'A branch visit for services that need one, with a reminder a day before, moved or cancelled up to a set time.'
        )
      ],
      [
        'digitalDocs',
        true,
        both('الوثائق الرقمية', 'Digital documents'),
        both(
          'الوثائق الصادرة برمز QR للتحقق، وتنزيل PDF، ومشاركة برابط مؤقت.',
          'Issued documents with a QR code to check them, PDF download, and sharing by a temporary link.'
        )
      ],
      [
        'notifications',
        true,
        both('الإشعارات والرسائل النصية', 'Notifications and SMS'),
        both(
          'إشعار في التطبيق أو الموقع ورسالة نصية إلى الجوال المسجل عند كل تغيّر في الطلب أو موعد قريب.',
          'A notification in the app or site and an SMS to the registered mobile on every request change or near appointment.'
        )
      ],
      [
        'hijri',
        true,
        both('التاريخ الهجري والميلادي', 'Hijri and Gregorian dates'),
        both(
          'كل تاريخ يُعرض بالتقويمين، وحقول التاريخ تقبل الاختيار بأي منهما.',
          'Every date shows in both calendars, and date fields can be picked in either.'
        )
      ],
      [
        'dependents',
        false,
        both('التقديم عن أحد التابعين', 'Applying for a dependant'),
        both(
          'يختار المستفيد في أول الطلب: لنفسه أو لأحد التابعين المسجلين له، ويظهر اسم صاحب الطلب في كل خطوة.',
          'At the start the beneficiary chooses: for themselves or for a dependant registered to them; the applicant’s name shows on every step.'
        )
      ],
      [
        'rating',
        false,
        both('تقييم الخدمة', 'Rating the service'),
        both(
          'بعد إغلاق الطلب: سؤال واحد من 1 إلى 5 وتعليق اختياري، مرة واحدة لكل طلب.',
          'After the request closes: one question from 1 to 5 and an optional comment, once per request.'
        )
      ]
    ],
    data: [
      [
        'services',
        null,
        both('الخدمات', 'Services'),
        both(
          'الاسم بالعربية والإنجليزية، الوصف، الفئة، المستفيدون (مواطن، مقيم، منشأة)، الشروط، المستندات المطلوبة (النوع، الحجم الأقصى)، الرسوم، المدة المتوقعة، تحتاج دخولًا، تحتاج حضورًا، الحالة (متاحة، متوقفة مؤقتًا)',
          'Name in Arabic and English, description, category, who it is for (citizen, resident, business), conditions, documents needed (type, largest size), fee, expected time, needs sign-in, needs a visit, status (open, paused)'
        )
      ],
      [
        'beneficiaries',
        null,
        both('المستفيدون', 'Beneficiaries'),
        both(
          'رقم الهوية أو الإقامة، الاسم وتاريخ الميلاد (من نفاذ)، الجوال المسجل، البريد (اختياري)، العنوان الوطني، اللغة، تفضيلات الإشعارات',
          'ID or iqama number, name and date of birth (from Nafath), registered mobile, email (optional), national address, language, notification choices'
        )
      ],
      [
        'requests',
        null,
        both('الطلبات', 'Requests'),
        both(
          'رقم الطلب، المستفيد، الخدمة، قيم الحقول، المرفقات (الاسم، النوع، الحجم)، الحالة (مسودة، أُرسل، قيد الدراسة، يحتاج استكمالًا، مقبول، مرفوض، ملغى)، سبب الرفض أو المطلوب للاستكمال ومهلته، سجل التغييرات بالتاريخ والوقت',
          'Request number, beneficiary, service, field values, attachments (name, type, size), status (draft, sent, under review, needs more information, approved, rejected, cancelled), the rejection reason or what is asked and its deadline, a history of changes with date and time'
        )
      ],
      [
        'payments',
        'fees',
        both('المدفوعات', 'Payments'),
        both(
          'رقم الطلب، البنود ومبالغها، الإجمالي بالريال، الطريقة (بطاقة، سداد)، رقم فاتورة سداد، آخر موعد، الحالة (بانتظار الدفع، مدفوع، منتهٍ)، رقم العملية، وقت الدفع',
          'Request number, items and amounts, total in SAR, method (card, SADAD), SADAD bill number, last day, status (waiting, paid, lapsed), transaction number, time paid'
        )
      ],
      [
        'appointments',
        'appointments',
        both('المواعيد', 'Appointments'),
        both(
          'المستفيد، الخدمة، الفرع، اليوم والوقت، الحالة (قائم، حضر، لم يحضر، ملغى)، رمز الحضور',
          'Beneficiary, service, branch, day and time, status (booked, attended, missed, cancelled), arrival code'
        )
      ],
      [
        'documents',
        'digitalDocs',
        both('الوثائق الصادرة', 'Issued documents'),
        both(
          'النوع، الرقم، المستفيد، تاريخ الإصدار والانتهاء، الحالة (سارية، منتهية، ملغاة)، رمز التحقق، روابط المشاركة ووقت انتهاء كل منها',
          'Type, number, beneficiary, issue and expiry dates, status (valid, expired, revoked), check code, share links and when each ends'
        )
      ],
      [
        'notifications',
        'notifications',
        both('الإشعارات', 'Notifications'),
        both(
          'المستفيد، النوع، النص، ما يفتحه (طلب، دفعة، موعد، وثيقة)، أُرسلت رسالة نصية، مقروء، التاريخ',
          'Beneficiary, type, text, what it opens (request, payment, appointment, document), SMS sent, read, date'
        )
      ]
    ],
    nav: both(
      [
        'في الموقع، الرأس في كل الصفحات: شعار الجهة (إلى الرئيسية)، الخدمات، تابع طلبًا، المساعدة، اللغة، الدخول أو حساب المستفيد.',
        'في التطبيق، شريط سفلي: الرئيسية، الخدمات، طلباتي، وثائقي، حسابي؛ والإشعارات بجرس أعلى الشاشة.',
        'المسار الرئيسي: الرئيسية ← دليل الخدمات ← بطاقة الخدمة ← الدخول عبر نفاذ ← تقديم الطلب ← دفع الرسوم ← طلباتي.',
        'الدخول يُطلب عند «ابدأ الخدمة» وعند فتح طلباتي ووثائقي ومواعيدي، لا عند التصفّح أو متابعة طلب برقمه.'
      ],
      [
        'On the website, the header on every page: the agency’s logo (to home), services, follow a request, help, language, sign in or the beneficiary’s account.',
        'In the app, a bottom bar: home, services, my requests, my documents, account; notifications behind a bell at the top.',
        'The main path: home → service catalogue → service card → sign in with Nafath → application → pay the fee → my requests.',
        'Sign-in is asked at «Start the service» and when opening my requests, documents and appointments, never for browsing or following a request by its number.'
      ]
    ),
    copy: [
      [
        'emptySearch',
        null,
        both(
          'لا خدمة باسم «{q}». جرّب كلمة أقصر أو تصفّح الفئات.',
          'No service called «{q}». Try a shorter word or browse the categories.'
        )
      ],
      [
        'emptyRequests',
        null,
        both('لا طلبات بعد. ابدأ خدمة من دليل الخدمات.', 'No requests yet. Start a service from the service catalogue.')
      ],
      [
        'idNumber',
        null,
        both(
          'اكتب رقم الهوية أو الإقامة: 10 أرقام تبدأ بـ 1 أو 2.',
          'Enter the ID or iqama number: 10 digits starting with 1 or 2.'
        )
      ],
      ['required', null, both('هذا الحقل مطلوب.', 'This field is required.')],
      [
        'fileRefused',
        null,
        both(
          'لم يُرفع الملف: المقبول PDF أو JPG أو PNG حتى {size}.',
          'The file was not uploaded: PDF, JPG or PNG up to {size} only.'
        )
      ],
      [
        'submitted',
        null,
        both(
          'أُرسل طلبك. رقم الطلب {n}، احتفظ به لمتابعته.',
          'Your request is sent. Its number is {n}; keep it to follow the request.'
        )
      ],
      [
        'needsInfo',
        null,
        both(
          'طلبك {n} يحتاج استكمالًا: {reason}. المهلة حتى {date}.',
          'Your request {n} needs more information: {reason}. The deadline is {date}.'
        )
      ],
      [
        'cancelAsk',
        null,
        both(
          'إلغاء الطلب {n}؟ لا يمكن التراجع، وتحتاج طلبًا جديدًا لاحقًا.',
          'Cancel request {n}? This cannot be undone, and you will need a new request later.'
        )
      ],
      [
        'sessionEnded',
        null,
        both(
          'انتهت الجلسة لحمايتك. ادخل من جديد وتجد ما كتبته محفوظًا.',
          'Your session ended to keep you safe. Sign in again; what you typed is kept.'
        )
      ],
      [
        'offline',
        null,
        both(
          'انقطع الاتصال. ما كتبته محفوظ على هذا الجهاز، أعد المحاولة.',
          'You are offline. What you typed is kept on this device; try again.'
        )
      ],
      [
        'nafathWait',
        'nafath',
        both(
          'افتح تطبيق نفاذ واختر الرقم {n} لتأكيد الدخول.',
          'Open the Nafath app and pick the number {n} to confirm the sign-in.'
        )
      ],
      [
        'nafathTimeout',
        'nafath',
        both('انتهت المهلة قبل التأكيد. اطلب رقمًا جديدًا.', 'The time ran out before the approval. Get a new number.')
      ],
      [
        'draftSaved',
        'draft',
        both('حُفظت المسودة. تكملها من «طلباتي» حتى {date}.', 'Draft saved. Finish it from «My requests» until {date}.')
      ],
      [
        'paid',
        'fees',
        both('تم سداد {amount}. الإيصال في صفحة الطلب.', '{amount} paid. The receipt is on the request’s page.')
      ],
      [
        'payDeclined',
        'fees',
        both(
          'لم يتم الدفع. تأكد من بيانات البطاقة، أو ادفع برقم الفاتورة عبر سداد.',
          'The payment did not go through. Check the card details, or pay by SADAD with the bill number.'
        )
      ],
      [
        'booked',
        'appointments',
        both(
          'حُجز موعدك يوم {date} الساعة {time} في {branch}. نذكّرك قبله بيوم.',
          'Your appointment is booked for {date} at {time} in {branch}. We remind you a day before.'
        )
      ],
      [
        'emptyDocuments',
        'digitalDocs',
        both(
          'لا وثائق بعد. تظهر هنا الوثائق التي تصدرها الجهة لك.',
          'No documents yet. The documents the agency issues you show here.'
        )
      ]
    ],
    // What the files say when a screen is not wanted (js/core/blueprints.js, fitTo).
    fit: {
      left: {
        'appointments+documents': [['nav 3', 'my requests, documents and appointments', 'my requests']],
        payment: [
          ['nav 2', ' → pay the fee', ''],
          ['service a1'],
          ['apply s7', ' (pay the fee or wait)', ''],
          ['notifications s0', ', a fee due', ''],
          ['notifications s1', ', the payment', ''],
          ['copy paid'],
          ['copy payDeclined']
        ],
        appointments: [
          ['nav 3', 'my requests, documents and appointments', 'my requests and documents'],
          ['home s4', ', and «Your next appointments»', ''],
          ['notifications s0', ', an appointment reminder', ''],
          ['notifications s1', ', the appointment', ''],
          ['copy booked']
        ],
        documents: [
          ['nav 1', ', my documents', ''],
          ['nav 3', 'my requests, documents and appointments', 'my requests and appointments'],
          ['notifications s0', ', a document ending soon', ''],
          ['notifications s1', ', the document', ''],
          ['copy emptyDocuments']
        ],
        notifications: [
          ['nav 1', '; notifications behind a bell at the top', ''],
          ['payment t2', ' and a notification comes', '']
        ]
      }
    }
  };
});
