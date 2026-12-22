/*
 * Charity and donations (catalog plan, phase 2, 2026-12-07): a licensed charity's website or phone app that shows its
 * projects and campaigns with their progress, takes donations once or monthly, works out zakat, sends a donation as a
 * gift, keeps the donor's receipts, signs up volunteers and publishes its transparency reports. Its users, screens,
 * features, data, navigation and ready texts; js/core/blueprints.js holds its name and project types and loads this
 * file when the charity is chosen. No example in the page draws a charity, so only the sign-in screen has a preview
 * (the account example). Browser: registers on window.Hawiya.blueprints; Node: require.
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
    id: 'charity',
    summary: both(
      'جمعية خيرية مرخّصة تعرض مشاريعها وحملاتها بتقدّمها: يتبرّع الزائر مرة أو شهريًا، ويحسب زكاته، ويهدي تبرعًا، ويحفظ المتبرع إيصالاته، ويسجّل المتطوع، وتنشر الجمعية تقارير الشفافية.',
      'A licensed charity that shows its projects and campaigns with their progress: visitors give once or monthly, work out their zakat and gift a donation, donors keep their receipts, volunteers sign up, and the charity publishes its transparency reports.'
    ),
    users: [
      [
        'visitor',
        both('زائر', 'Visitor'),
        both(
          'يتصفّح المشاريع ويتبرّع برقم جواله فقط، دون حساب.',
          'Browses the projects and gives with a mobile number only, without an account.'
        )
      ],
      [
        'donor',
        both('متبرع', 'Donor'),
        both(
          'له حساب برقم الجوال: يرى تبرعاته وإيصالاته، ويدير تبرعه الشهري، ويتابع تحديثات المشاريع التي دعمها.',
          'Has an account by mobile number: sees their donations and receipts, manages the monthly donation and follows the updates of the projects they backed.'
        )
      ],
      [
        'volunteer',
        both('متطوع', 'Volunteer'),
        both(
          'يسجّل في فرص التطوع ويتابع حالة طلبه وساعاته المعتمدة.',
          'Applies for volunteering opportunities and follows the application’s status and the approved hours.'
        )
      ],
      [
        'staff',
        both('موظف الجمعية', 'Charity staff'),
        both(
          'ينشر المشاريع وتحديثاتها والتقارير، ويراجع طلبات التطوع، من لوحة خاصة خارج هذه الشاشات، ولا يرى بيانات البطاقات.',
          'Publishes the projects, their updates and the reports, and reviews volunteer applications, from a dashboard of its own outside these screens; never sees card details.'
        )
      ]
    ],
    screens: [
      screen('home', {
        required: true,
        name: both('الرئيسية', 'Home'),
        purpose: both(
          'تعرّف بالجمعية وتوصل الزائر إلى التبرع لمشروع في نقرتين.',
          'Introduces the charity and gets the visitor to giving to a project in two taps.'
        ),
        sections: both(
          [
            'الرأس: الشعار، المشاريع، الزكاة، التطوع، التقارير، الحساب، و«تبرّع» بارز (على الجوال: شريط سفلي)',
            'تبرّع سريع: مبالغ جاهزة (50، 100، 500 ريال) ومبلغ آخر، ومرة واحدة أو شهريًا',
            'المشاريع العاجلة: بطاقات بشريط التقدّم والمتبقي من الهدف و«تبرّع»',
            'الأقسام: التعليم، الصحة، السقيا، كفالة الأيتام، الإطعام',
            'أثرنا بالأرقام: المستفيدون، المشاريع المنجزة، المتبرعون',
            'مدخل إلى حاسبة الزكاة وإهداء التبرع',
            'التذييل: رقم الترخيص من المركز الوطني لتنمية القطاع غير الربحي، الحسابات البنكية الرسمية، التواصل، طرق الدفع'
          ],
          [
            'Header: logo, projects, zakat, volunteering, reports, account, and a prominent «Donate» (on a phone: a bottom bar)',
            'Quick giving: set amounts (SAR 50, 100, 500) and another amount, once or monthly',
            'Urgent projects: cards with a progress bar, what is left of the goal, and «Donate»',
            'Causes: education, health, water, orphan sponsorship, food',
            'Our impact in numbers: people helped, projects completed, donors',
            'A way into the zakat calculator and gifting a donation',
            'Footer: the licence number from the National Center for the Non-Profit Sector, the official bank accounts, contact, ways to pay'
          ]
        ),
        states: both(
          [
            ['تحميل', 'هياكل رمادية بمقاس البطاقات، لا قفز في الصفحة.'],
            ['لا مشاريع عاجلة', 'يختفي هذا الصف وتبدأ الصفحة بالأقسام.']
          ],
          [
            ['Loading', 'Grey skeletons the size of the cards; the page does not jump.'],
            ['No urgent projects', 'That row is left out and the page starts with the causes.']
          ]
        ),
        acceptance: both(
          [
            'من الرئيسية يصل الزائر إلى صفحة الدفع لمشروع في نقرتين.',
            'رقم الترخيص ظاهر في تذييل كل صفحة، ورابطه يفتح سجل الجمعية لدى المركز الوطني.'
          ],
          [
            'From home a visitor reaches the payment for a project in two taps.',
            'The licence number shows in the footer of every page, and its link opens the charity’s record at the national center.'
          ]
        )
      }),
      screen('projects', {
        name: both('المشاريع والحملات', 'Projects and campaigns'),
        purpose: both(
          'يجد فيها المتبرع المشروع الذي يريده بالقسم والمنطقة ونوع التبرع.',
          'Where the donor finds the project they want by cause, region and kind of giving.'
        ),
        sections: both(
          [
            'التصفية: القسم، المنطقة، «يقبل الزكاة»، «قارب على الاكتمال»',
            'الترتيب: الأكثر إلحاحًا، الأقرب إلى الهدف، الأحدث',
            'بطاقة المشروع: الصورة، الاسم، شريط التقدّم بنسبته، المجموع من الهدف، الأيام الباقية، «تبرّع»',
            'المشاريع المكتملة بعلامة «مكتمل» في آخر القائمة',
            '«عرض المزيد» بدل ترقيم الصفحات'
          ],
          [
            'Filters: cause, region, «Takes zakat», «Nearly funded»',
            'Sort: most urgent, closest to the goal, newest',
            'Project card: picture, name, progress bar with its percent, raised of the goal, days left, «Donate»',
            'Funded projects, marked «Funded», at the end of the list',
            '«Load more» instead of page numbers'
          ]
        ),
        states: both(
          [
            ['لا نتائج', 'رسالة الفراغ مع زر «مسح التصفية».'],
            ['تحميل المزيد', 'هياكل أسفل القائمة والمشاريع الحالية باقية.']
          ],
          [
            ['No results', 'The empty message with a «Clear filters» key.'],
            ['Loading more', 'Skeletons under the list; the projects shown stay.']
          ]
        ),
        acceptance: both(
          [
            'تصفية «يقبل الزكاة» لا تعرض إلا المشاريع المعلَّمة مصرفًا للزكاة.',
            'كل شريط تقدّم معه النسبة والمبلغ مكتوبين، لا الشريط وحده.'
          ],
          [
            'The «Takes zakat» filter shows only the projects marked as eligible for zakat.',
            'Every progress bar comes with the percent and the amount written out, never the bar alone.'
          ]
        )
      }),
      screen('project', {
        required: true,
        name: both('صفحة المشروع', 'Project page'),
        purpose: both(
          'تشرح المشروع وأثره، وتجعل التبرع له واضحًا وموثوقًا.',
          'Explains the project and its impact, and makes giving to it clear and trustworthy.'
        ),
        sections: both(
          [
            'صور أو فيديو قصير',
            'الاسم والقسم والمنطقة، وعلامة «يقبل الزكاة» إن كان مصرفًا لها',
            'التقدّم: المجموع من الهدف، النسبة، عدد المتبرعين، الأيام الباقية',
            'صندوق التبرع: مبالغ جاهزة ومبلغ آخر، مرة أو شهريًا، «تبرّع الآن»؛ ثابت أسفل الشاشة على الجوال',
            'التفاصيل: الاحتياج، وما يغطيه كل مبلغ (100 ريال = سلة غذائية لأسرة)',
            'التحديثات: صور التنفيذ وأخباره بالتاريخ',
            'مشاركة المشروع برابط أو واتساب',
            '«أهدِ هذا التبرع» إن كان الإهداء مفعّلًا'
          ],
          [
            'Pictures or a short video',
            'Name, cause and region, and a «Takes zakat» mark when it is eligible',
            'Progress: raised of the goal, percent, number of donors, days left',
            'The donation box: set amounts and another amount, once or monthly, «Donate now»; pinned at the bottom on a phone',
            'Details: the need, and what each amount covers (SAR 100 = a food basket for a family)',
            'Updates: pictures and news of the work, by date',
            'Share the project by link or WhatsApp',
            '«Gift this donation» when gifting is on'
          ]
        ),
        states: both(
          [
            ['مكتمل', 'يُغلق صندوق التبرع بنص «اكتمل المشروع، شكرًا لكم» ويُقترح مشروع مشابه.'],
            ['مبلغ غير صالح', 'خطأ عند الحقل إن قلّ المبلغ عن الحد الأدنى أو زاد على المتبقي.']
          ],
          [
            [
              'Funded',
              'The donation box closes with «This project is funded, thank you» and a similar project is offered.'
            ],
            ['Invalid amount', 'An error at the field when the amount is under the minimum or over what is left.']
          ]
        ),
        acceptance: both(
          [
            'المبلغ المختار ونوعه (مرة أو شهريًا) ينتقلان إلى صفحة الدفع كما هما.',
            'المشروع المكتمل لا يقبل تبرعًا جديدًا، والمبلغ لا يتجاوز المتبقي من الهدف.'
          ],
          [
            'The chosen amount and its kind (once or monthly) carry to the payment page as they are.',
            'A funded project takes no new donation, and an amount never goes over what is left of the goal.'
          ]
        )
      }),
      screen('donate', {
        required: true,
        name: both('التبرع والدفع', 'Donation and payment'),
        purpose: both(
          'يأخذ التبرع بأقل خطوات، ويوضح نوعه ولمن هو قبل الدفع.',
          'Takes the donation in the fewest steps, and makes its kind and who it is for clear before paying.'
        ),
        sections: both(
          [
            'الملخص: المشروع والمبلغ، ويُغيَّر المبلغ دون الرجوع',
            'مرة واحدة أو شهريًا؛ وللشهري يوم الخصم من الشهر',
            'نوع التبرع: صدقة أو زكاة (الزكاة للمشاريع المعلَّمة مصرفًا لها فقط)',
            'بيانات المتبرع: الاسم (اختياري) والجوال لإرسال الإيصال، و«أخفِ اسمي»',
            '«عن غيري»: اسم من يُتبرَّع عنه ليظهر في الإيصال',
            'الدفع: مدى، Apple Pay، STC Pay، فيزا وماستركارد',
            'زر «تبرّع بـ {المبلغ}» والمبلغ مكتوب عليه'
          ],
          [
            'Summary: the project and the amount; the amount changes without going back',
            'Once or monthly; for monthly, the day of the month it is charged',
            'Kind of giving: sadaqah or zakat (zakat only for projects marked as eligible)',
            'Donor details: name (optional) and mobile for the receipt, and «Hide my name»',
            '«On someone’s behalf»: the name to show on the receipt',
            'Payment: mada, Apple Pay, STC Pay, Visa and Mastercard',
            'A «Give {amount}» key with the amount written on it'
          ]
        ),
        states: both(
          [
            ['جارٍ الدفع', 'الزر مشغول، ولا يُرسل التبرع مرتين.'],
            ['رُفض الدفع', 'رسالة واضحة، وما كُتب باقٍ لإعادة المحاولة.'],
            ['شهري', 'تظهر طرق الدفع التي تقبل الخصم المتكرر فقط، مع سطر يقول ذلك.']
          ],
          [
            ['Paying', 'The key is busy, and the donation is never sent twice.'],
            ['Payment declined', 'A clear message; what was typed stays for another try.'],
            ['Monthly', 'Only the ways to pay that allow a repeating charge show, with a line that says so.']
          ]
        ),
        acceptance: both(
          [
            'الضغط مرتين على زر التبرع يخصم مرة واحدة.',
            'التبرع الشهري يذكر قبل الدفع المبلغ ويوم الخصم وطريقة الإيقاف.'
          ],
          [
            'Pressing the donate key twice charges once.',
            'A monthly donation states the amount, the charge day and how to stop it before paying.'
          ]
        )
      }),
      screen('receipt', {
        required: true,
        name: both('الشكر وإيصال التبرع', 'Thank you and donation receipt'),
        purpose: both(
          'يطمئن المتبرع أن تبرعه وصل، ويعطيه إيصالًا يحفظه.',
          'Reassures the donor that the donation arrived, and gives a receipt to keep.'
        ),
        sections: both(
          [
            'شكر باسم المتبرع',
            'الإيصال: رقمه، التاريخ بالهجري والميلادي، المشروع، المبلغ، النوع (صدقة أو زكاة)، المتبرَّع عنه، طريقة الدفع، اسم الجمعية ورقم ترخيصها',
            'تنزيل الإيصال PDF وإرساله برسالة نصية إلى الجوال',
            'مشاركة المشروع لدعوة غيرك',
            'اقتراح جعله تبرعًا شهريًا، أو إنشاء حساب لحفظ الإيصالات'
          ],
          [
            'Thanks by the donor’s name',
            'The receipt: its number, the date in Hijri and Gregorian, the project, the amount, the kind (sadaqah or zakat), on whose behalf, the way of paying, the charity’s name and licence number',
            'Download the receipt as PDF, and send it by text message to the mobile',
            'Share the project to invite others',
            'An offer to make it monthly, or to create an account to keep the receipts'
          ]
        ),
        states: both(
          [
            ['الإيصال', 'يُفتح ويُطبع، ويبقى في «تبرعاتي».'],
            ['لم يتأكد الدفع بعد', 'نص «نتأكد من الدفع» وتحديث تلقائي، ولا إيصال قبل التأكيد.']
          ],
          [
            ['Receipt', 'Opens and prints, and stays in «My donations».'],
            [
              'Payment not confirmed yet',
              '«Checking the payment» with an automatic refresh; no receipt before it is confirmed.'
            ]
          ]
        ),
        acceptance: both(
          [
            'رقم الإيصال يظهر ويُنسخ بنقرة، ويصل الإيصال برسالة إلى الجوال.',
            'الإيصال إيصال تبرع لا فاتورة ضريبية: بلا ضريبة قيمة مضافة، ويذكر رقم ترخيص الجمعية.'
          ],
          [
            'The receipt number shows and copies with one tap, and the receipt reaches the mobile by text.',
            'The receipt is a donation receipt, not a tax invoice: no VAT, and it names the charity’s licence number.'
          ]
        )
      }),
      screen('zakat', {
        name: both('حاسبة الزكاة', 'Zakat calculator'),
        purpose: both(
          'يعرف المزكّي زكاته الواجبة بخطوات بسيطة، ويدفعها في المكان نفسه.',
          'Lets a person work out the zakat they owe in simple steps, and pay it in the same place.'
        ),
        sections: both(
          [
            'الأموال: النقد في الحسابات والبيت، الذهب والفضة بالجرام، الأسهم والاستثمارات، عروض التجارة، الديون المرجوّة لك',
            'ما يُخصم: الديون الحالّة عليك',
            'النصاب: قيمة 85 جرامًا من الذهب بسعر اليوم، مع تاريخ السعر',
            'النتيجة: المجموع، وهل بلغ النصاب، والزكاة بنسبة 2.5%',
            '«ادفع زكاتك» ينقل المبلغ إلى التبرع بنوع زكاة',
            'تنبيه: الحساب تقديري بعد مرور حول هجري كامل، والحالات الخاصة يُسأل عنها أهل العلم'
          ],
          [
            'Assets: cash in accounts and at home, gold and silver in grams, shares and investments, trade goods, money owed to you that you expect back',
            'Deducted: debts you owe that are due now',
            'The nisab: the value of 85 g of gold at today’s price, with the price’s date',
            'The result: the total, whether it reaches the nisab, and the zakat at 2.5%',
            '«Pay your zakat» carries the amount to the donation as zakat',
            'A note: the result is an estimate once a full Hijri year has passed; special cases go to a scholar'
          ]
        ),
        states: both(
          [
            ['دون النصاب', 'نص «لم يبلغ مالك النصاب، فلا زكاة عليك» مع اقتراح الصدقة.'],
            ['سعر الذهب غير متاح', 'آخر سعر محفوظ وتاريخه، أو حقل يكتب فيه المستخدم السعر.']
          ],
          [
            ['Below the nisab', '«Your wealth is under the nisab, so no zakat is due», with sadaqah offered.'],
            ['Gold price unavailable', 'The last saved price and its date, or a field to type the price.']
          ]
        ),
        acceptance: both(
          [
            '100,000 ريال نقدًا دون ديون تعطي زكاة 2,500 ريال.',
            'المبالغ تُقبل بالأرقام العربية والهندية، والنتيجة تتحدّث أثناء الكتابة.'
          ],
          [
            'SAR 100,000 in cash with no debts gives SAR 2,500 of zakat.',
            'Amounts are accepted in Western and Arabic-Indic digits, and the result updates while typing.'
          ]
        )
      }),
      screen('gift', {
        name: both('إهداء تبرع', 'Gift a donation'),
        purpose: both(
          'يتبرّع المستخدم باسم شخص عزيز، فتصله بطاقة إهداء.',
          'The user gives in the name of someone dear, who then receives a gift card.'
        ),
        sections: both(
          [
            'المشروع والمبلغ',
            'المُهدى إليه: الاسم والجوال',
            'المناسبة وتصميم البطاقة: عيد، شفاء، نجاح، ذكرى',
            'رسالة قصيرة (حتى 150 حرفًا) واسم المُهدي، و«أظهر المبلغ» (مطفأ في البداية)',
            'معاينة البطاقة كما تصل',
            'وقت الإرسال: الآن أو تاريخ لاحق',
            'الدفع ثم تأكيد الإرسال'
          ],
          [
            'The project and the amount',
            'The recipient: name and mobile',
            'The occasion and the card design: Eid, recovery, success, in memory',
            'A short message (up to 150 characters) and the giver’s name, and «Show the amount» (off at first)',
            'A preview of the card as it arrives',
            'When to send: now or a later date',
            'Payment, then the sending confirmed'
          ]
        ),
        states: both(
          [
            ['جوال غير صحيح', 'خطأ عند الحقل بصيغة 05xxxxxxxx، وما كُتب باقٍ.'],
            ['مجدولة', 'نص «تصل البطاقة يوم {التاريخ}» ويمكن تعديلها قبل ذلك.']
          ],
          [
            ['Wrong mobile', 'An error at the field asking for 05xxxxxxxx; what was typed stays.'],
            ['Scheduled', '«The card arrives on {date}», and it can be changed before then.']
          ]
        ),
        acceptance: both(
          [
            'المُهدى إليه لا يرى المبلغ إلا إن اختار المُهدي إظهاره.',
            'الإيصال يذهب إلى المُهدي باسمه، والبطاقة تصل المُهدى إليه برسالة نصية فيها رابطها.'
          ],
          [
            'The recipient never sees the amount unless the giver chose to show it.',
            'The receipt goes to the giver in their name, and the card reaches the recipient as a text with its link.'
          ]
        )
      }),
      screen('signin', {
        preview: 'account',
        variants: { element: 'account', part: 'layout', values: ACCOUNT },
        name: both('الدخول والتسجيل', 'Sign in and sign up'),
        purpose: both(
          'يدخل المتبرع ليرى تبرعاته وإيصالاته، دون أن يضيع تبرع بدأه.',
          'The donor signs in to see their donations and receipts, without losing a donation they started.'
        ),
        sections: both(
          [
            'الدخول بالطريقة التي في الهوية، والأنسب هنا رمز إلى الجوال',
            'إنشاء حساب بالاسم والجوال',
            'ربط التبرعات السابقة التي تمت برقم الجوال نفسه'
          ],
          [
            'Sign in the identity’s way; a code to the mobile suits best here',
            'Sign up with a name and a mobile',
            'Linking earlier donations made with the same mobile number'
          ]
        ),
        states: both(
          [
            ['رمز التحقق', 'ستة مربعات، ولصق الرمز يملؤها، وإعادة الإرسال بعد عدّاد.'],
            ['خطأ', 'رسالة واحدة لا تكشف هل الرقم مسجّل أم لا.']
          ],
          [
            ['Code', 'Six boxes; pasting fills them; resend after a countdown.'],
            ['Error', 'One message that does not reveal whether the number is registered.']
          ]
        ),
        acceptance: both(
          [
            'بعد الدخول تظهر في «تبرعاتي» كل التبرعات السابقة بالجوال نفسه، ولو تمت دون حساب.',
            'بعد الدخول يعود المتبرع إلى الصفحة التي كان فيها، والمبلغ المختار كما هو.'
          ],
          [
            'After signing in, «My donations» shows every earlier donation made with the same mobile, even those made without an account.',
            'After signing in the donor returns to the page they were on, with the chosen amount as it was.'
          ]
        )
      }),
      screen('myDonations', {
        name: both('تبرعاتي وإيصالاتي', 'My donations and receipts'),
        purpose: both(
          'يرى المتبرع ما قدّمه، وينزّل إيصالاته، ويدير تبرعه الشهري.',
          'The donor sees what they gave, downloads the receipts and manages the monthly donation.'
        ),
        sections: both(
          [
            'مجموع تبرعاتي هذا العام وعدد المشاريع',
            'قائمة التبرعات: التاريخ، المشروع، المبلغ، النوع، الحالة، الإيصال',
            'التبرعات الشهرية: المبلغ، يوم الخصم، البطاقة، إيقاف مؤقت، تغيير المبلغ، إلغاء',
            'كشف سنوي بكل التبرعات في ملف واحد',
            'تحديثات المشاريع التي تبرّعت لها',
            'الإهداءات المرسلة وحالتها'
          ],
          [
            'My total this year, and the number of projects',
            'The donations list: date, project, amount, kind, status, receipt',
            'Monthly donations: amount, charge day, card, pause, change the amount, cancel',
            'A yearly statement of all donations in one file',
            'Updates from the projects you gave to',
            'Gifts sent and their status'
          ]
        ),
        states: both(
          [
            ['لا تبرعات', 'رسالة الفراغ مع «تصفّح المشاريع».'],
            ['فشل الخصم الشهري', 'تنبيه بالسبب و«حدّث البطاقة»، دون إلغاء التبرع.']
          ],
          [
            ['No donations', 'The empty message with «Browse projects».'],
            ['Monthly charge failed', 'A notice with the reason and «Update card», without cancelling the donation.']
          ]
        ),
        acceptance: both(
          [
            'إلغاء التبرع الشهري بنقرتين مع تأكيد، وتصل رسالة تؤكده، ولا خصم بعده.',
            'كل إيصال سابق يُنزَّل PDF في أي وقت.'
          ],
          [
            'Cancelling a monthly donation takes two taps with a confirmation, a text confirms it, and nothing is charged after.',
            'Every past receipt downloads as PDF at any time.'
          ]
        )
      }),
      screen('volunteer', {
        name: both('التطوع', 'Volunteering'),
        purpose: both(
          'يجد المتطوع فرصة تناسبه ويسجّل فيها، ويتابع ساعاته.',
          'The volunteer finds an opportunity that suits them, applies for it and follows their hours.'
        ),
        sections: both(
          [
            'الفرص: الاسم، المدينة أو عن بُعد، التاريخ، المقاعد المتبقية، المهارات المطلوبة',
            'التصفية: المدينة، المجال، عن بُعد',
            'صفحة الفرصة: المهام، المدة، الشروط، «سجّل»',
            'نموذج التسجيل: الاسم، الجوال، العمر، المدينة، المهارات، الأوقات المتاحة',
            'طلباتي: قيد المراجعة، مقبول، معتذر عنه، مع الساعات المعتمدة وشهادة التطوع'
          ],
          [
            'Opportunities: name, city or remote, date, seats left, skills wanted',
            'Filters: city, field, remote',
            'The opportunity page: tasks, duration, conditions, «Apply»',
            'The application form: name, mobile, age, city, skills, available times',
            'My applications: under review, accepted, declined, with the approved hours and a volunteering certificate'
          ]
        ),
        states: both(
          [
            ['اكتمل العدد', 'الزر معطّل بنص «اكتمل العدد» مع «نبّهني بفرص مشابهة».'],
            ['أُرسل الطلب', 'رسالة «وصل طلبك، نرد خلال 3 أيام عمل».']
          ],
          [
            ['Full', 'The key is disabled with «No seats left» and «Tell me about similar ones».'],
            ['Application sent', '«Your application arrived; we reply within 3 working days».']
          ]
        ),
        acceptance: both(
          ['لا يسجّل المتطوع مرتين في الفرصة نفسها.', 'الساعات تظهر بعد اعتماد الجمعية لها فقط، والشهادة تُنزَّل PDF.'],
          [
            'A volunteer cannot apply twice for the same opportunity.',
            'Hours show only once the charity approves them, and the certificate downloads as PDF.'
          ]
        )
      }),
      screen('reports', {
        name: both('الشفافية والتقارير', 'Transparency and reports'),
        purpose: both(
          'يثق المتبرع بالجمعية حين يرى أين ذهبت التبرعات.',
          'The donor trusts the charity when they see where the donations went.'
        ),
        sections: both(
          [
            'الترخيص: رقمه من المركز الوطني لتنمية القطاع غير الربحي، وتاريخه، ورابط التحقق',
            'أين تذهب تبرعاتك: نصيب المشاريع ونصيب التشغيل، بمخطط وبالأرقام',
            'التقارير السنوية والقوائم المالية المدققة PDF لكل سنة',
            'الأثر: المستفيدون والمشاريع المنجزة حسب المنطقة',
            'الحوكمة: مجلس الإدارة والسياسات (تعارض المصالح، الخصوصية، جمع التبرعات)',
            'الحسابات البنكية الرسمية باسم الجمعية فقط'
          ],
          [
            'The licence: its number from the National Center for the Non-Profit Sector, its date, and a link to check it',
            'Where your donations go: the share for projects and the share for running costs, in a chart and in numbers',
            'Annual reports and audited financial statements as PDF, for each year',
            'Impact: people helped and projects completed, by region',
            'Governance: the board and the policies (conflict of interest, privacy, fundraising)',
            'The official bank accounts, in the charity’s name only'
          ]
        ),
        states: both(
          [
            ['تحميل', 'هياكل بمقاس الأقسام.'],
            ['تقرير لم يُنشر', 'سطر «لم يُنشر تقرير هذه السنة بعد» بدل رابط لا يعمل.']
          ],
          [
            ['Loading', 'Skeletons the size of the sections.'],
            ['Report not out yet', 'A line «This year’s report is not published yet» instead of a broken link.']
          ]
        ),
        acceptance: both(
          [
            'كل تقرير يذكر سنته وحجمه قبل التنزيل، ويُفتح دون حساب.',
            'المخطط معه جدول أو نص بالأرقام نفسها، فلا يُعتمد على اللون وحده.'
          ],
          [
            'Every report states its year and size before downloading, and opens without an account.',
            'The chart comes with a table or a text holding the same numbers, so nothing relies on color alone.'
          ]
        )
      })
    ],
    features: [
      [
        'monthly',
        true,
        both('التبرع الشهري', 'Monthly giving'),
        both(
          'خصم شهري في يوم يختاره المتبرع، يوقفه أو يغيّره أو يلغيه من «تبرعاتي»، ورسالة قبل كل خصم بيوم.',
          'A monthly charge on a day the donor picks, paused, changed or cancelled from «My donations», with a text the day before each charge.'
        )
      ],
      [
        'zakat',
        true,
        both('الزكاة وحاسبتها', 'Zakat and its calculator'),
        both(
          'حاسبة الزكاة، ونوع «زكاة» عند الدفع لا يُقبل إلا للمشاريع المعلَّمة مصرفًا لها، وتُصرف الزكاة في مصارفها وحدها.',
          'The zakat calculator, and a «Zakat» kind at payment that is accepted only for projects marked as eligible; zakat is spent on its eligible uses alone.'
        )
      ],
      [
        'quickGive',
        true,
        both('التبرع دون حساب', 'Giving without an account'),
        both(
          'يتبرّع الزائر بالجوال فقط من الرئيسية أو المشروع، ويُعرض عليه إنشاء حساب بعد التبرع.',
          'A visitor gives with a mobile number only, from home or a project, and is offered an account after giving.'
        )
      ],
      [
        'gift',
        true,
        both('إهداء التبرع', 'Gifting a donation'),
        both(
          'تبرّع باسم شخص تصله بطاقة إهداء برسالة نصية، الآن أو في تاريخ يختاره المُهدي.',
          'A donation in someone’s name, who receives a gift card by text, now or on a date the giver picks.'
        )
      ],
      [
        'onBehalf',
        true,
        both('التبرع عن الغير', 'Giving on someone’s behalf'),
        both(
          'اسم من يُتبرَّع عنه (حيًّا أو متوفى) يظهر في الإيصال.',
          'The name of the person given for (living or passed away) shows on the receipt.'
        )
      ],
      [
        'updates',
        true,
        both('تحديثات المشاريع', 'Project updates'),
        both(
          'تنشر الجمعية صور التنفيذ وأخباره في صفحة المشروع، ويصل المتبرعين له إشعار بكل تحديث.',
          'The charity posts pictures and news of the work on the project page, and the project’s donors are notified of each update.'
        )
      ],
      [
        'donorList',
        true,
        both('آخر المتبرعين', 'Recent donors'),
        both(
          'قائمة بآخر التبرعات في صفحة المشروع بالاسم الأول والمبلغ والوقت، ومن أخفى اسمه يظهر «فاعل خير».',
          'A list of the latest donations on the project page with first name, amount and time; anyone who hid their name shows as «A well-wisher».'
        )
      ],
      [
        'volunteering',
        true,
        both('التطوع', 'Volunteering'),
        both(
          'فرص تطوع بمقاعد محدودة، وطلب تراجعه الجمعية، وساعات معتمدة وشهادة.',
          'Volunteering opportunities with limited seats, applications the charity reviews, approved hours and a certificate.'
        )
      ],
      [
        'basket',
        false,
        both('سلة التبرعات', 'Donation basket'),
        both(
          'يضيف المتبرع عدة مشاريع إلى سلة ويدفع مرة واحدة، مع إيصال لكل مشروع.',
          'The donor adds several projects to a basket and pays once, with a receipt for each project.'
        )
      ],
      [
        'fundraise',
        false,
        both('حملة باسمك', 'Your own fundraiser'),
        both(
          'ينشئ المتبرع صفحة يجمع فيها لمشروع من معارفه، بهدف ورابط مشاركة، والمال يذهب إلى المشروع مباشرة.',
          'A donor makes a page to collect for a project from people they know, with a goal and a share link; the money goes straight to the project.'
        )
      ]
    ],
    data: [
      [
        'projects',
        null,
        both('المشاريع والحملات', 'Projects and campaigns'),
        both(
          'الاسم والوصف بالعربية والإنجليزية، القسم، المنطقة، الصور، الهدف، المجموع، عدد المتبرعين، تاريخ الانتهاء، يقبل الزكاة، الحالة (مفتوح، مكتمل، مغلق)، التحديثات (التاريخ، النص، الصور)',
          'Name and description in Arabic and English, cause, region, pictures, goal, raised, number of donors, end date, takes zakat, status (open, funded, closed), updates (date, text, pictures)'
        )
      ],
      [
        'donations',
        null,
        both('التبرعات', 'Donations'),
        both(
          'رقم الإيصال، المتبرع أو جواله، المشروع، المبلغ، النوع (صدقة أو زكاة)، مرة أو شهري، المتبرَّع عنه، إخفاء الاسم، طريقة الدفع، مرجع بوابة الدفع، الحالة (ناجح، مرفوض، مسترد)، التاريخ بالهجري والميلادي',
          'Receipt number, donor or their mobile, project, amount, kind (sadaqah or zakat), once or monthly, on whose behalf, name hidden, way of paying, payment gateway reference, status (succeeded, declined, refunded), date in Hijri and Gregorian'
        )
      ],
      [
        'donors',
        null,
        both('المتبرعون', 'Donors'),
        both(
          'الاسم، الجوال، البريد (اختياري)، اللغة، الموافقة على الرسائل',
          'Name, mobile, email (optional), language, consent to messages'
        )
      ],
      [
        'subscriptions',
        'monthly',
        both('التبرعات الشهرية', 'Monthly donations'),
        both(
          'المتبرع، المشروع أو «حيث الحاجة»، المبلغ، يوم الخصم، رمز البطاقة لدى بوابة الدفع (لا رقمها)، الحالة (فعّال، موقوف، ملغى)، آخر خصم والخصم التالي',
          'Donor, project or «Where most needed», amount, charge day, the card’s token at the payment gateway (never its number), status (active, paused, cancelled), last charge and next charge'
        )
      ],
      [
        'gifts',
        'gift',
        both('الإهداءات', 'Gifts'),
        both(
          'التبرع، اسم المُهدى إليه وجواله، المناسبة، الرسالة، إظهار المبلغ، وقت الإرسال، حالة الإرسال',
          'The donation, recipient’s name and mobile, occasion, message, show the amount, send time, sending status'
        )
      ],
      [
        'volunteering',
        'volunteering',
        both('فرص التطوع وطلباتها', 'Volunteering opportunities and applications'),
        both(
          'الفرصة (الاسم، المدينة أو عن بُعد، التاريخ، المقاعد، المهارات)، والطلب (المتطوع، الحالة، الساعات المعتمدة)',
          'The opportunity (name, city or remote, date, seats, skills), and the application (volunteer, status, approved hours)'
        )
      ],
      [
        'reports',
        null,
        both('التقارير', 'Reports'),
        both(
          'السنة، النوع (سنوي، قوائم مالية مدققة)، الملف، الحجم، تاريخ النشر',
          'Year, type (annual, audited financial statements), file, size, publish date'
        )
      ]
    ],
    nav: both(
      [
        'الرأس في كل الصفحات: الشعار، المشاريع، الزكاة، التطوع، التقارير، الحساب، و«تبرّع» بارز؛ وعلى الجوال شريط سفلي: الرئيسية، المشاريع، الزكاة، تبرعاتي، حسابي.',
        'المسار الرئيسي: الرئيسية ← المشروع ← التبرع والدفع ← الشكر والإيصال ← تبرعاتي.',
        'حاسبة الزكاة تنتهي بـ«ادفع زكاتك» إلى التبرع بنوع زكاة، والإهداء يبدأ من المشروع أو من الرئيسية.',
        'الدخول لا يُطلب للتبرع؛ يُطلب لـ«تبرعاتي» وإدارة التبرع الشهري وطلبات التطوع.'
      ],
      [
        'The header on every page: logo, projects, zakat, volunteering, reports, account, and a prominent «Donate»; on a phone a bottom bar: home, projects, zakat, my donations, account.',
        'The main path: home → project → donation and payment → thank you and receipt → my donations.',
        'The zakat calculator ends with «Pay your zakat» into a donation of the zakat kind; gifting starts from a project or from home.',
        'Signing in is not needed to give; it is asked for «My donations», managing the monthly donation and volunteer applications.'
      ]
    ),
    copy: [
      [
        'emptyProjects',
        null,
        both(
          'لا مشاريع بهذه التصفية. امسح التصفية لترى الكل.',
          'No projects match these filters. Clear them to see everything.'
        )
      ],
      ['minAmount', null, both('أقل مبلغ للتبرع {min}.', 'The smallest donation is {min}.')],
      [
        'funded',
        null,
        both(
          'اكتمل هذا المشروع، شكرًا لكم. تبرّع لمشروع مشابه.',
          'This project is funded, thank you. Give to a similar one.'
        )
      ],
      [
        'thanks',
        null,
        both('جزاك الله خيرًا يا {name}، وصل تبرعك رقم {n}.', 'Thank you, {name}. Your donation {n} has arrived.')
      ],
      ['receiptSent', null, both('أرسلنا الإيصال إلى {phone}.', 'We sent the receipt to {phone}.')],
      [
        'payDeclined',
        null,
        both(
          'لم يتم الدفع. تأكد من بيانات البطاقة أو جرّب طريقة أخرى.',
          'The payment did not go through. Check the card details or try another way.'
        )
      ],
      ['phone', null, both('اكتب رقم الجوال بصيغة 05xxxxxxxx.', 'Enter the mobile number as 05xxxxxxxx.')],
      [
        'offline',
        null,
        both('انقطع الاتصال. ما كتبته محفوظ، أعد المحاولة.', 'You are offline. What you typed is kept; try again.')
      ],
      [
        'emptyDonations',
        null,
        both(
          'لم تتبرّع بعد. كل تبرّع يظهر هنا مع إيصاله.',
          'No donations yet. Every donation shows here with its receipt.'
        )
      ],
      [
        'monthlyOn',
        'monthly',
        both(
          'تبرعك الشهري {amount} يُخصم يوم {day} من كل شهر، وتوقفه متى شئت من «تبرعاتي».',
          'Your monthly donation of {amount} is charged on day {day} of each month; stop it any time from «My donations».'
        )
      ],
      [
        'monthlyCancelled',
        'monthly',
        both(
          'أُلغي تبرعك الشهري، ولن يُخصم شيء بعد اليوم.',
          'Your monthly donation is cancelled; nothing more will be charged.'
        )
      ],
      [
        'monthlyFailed',
        'monthly',
        both(
          'لم ينجح خصم هذا الشهر. حدّث بطاقتك ليستمر تبرعك.',
          'This month’s charge did not go through. Update your card to keep your donation going.'
        )
      ],
      [
        'belowNisab',
        'zakat',
        both(
          'مالك دون النصاب ({nisab})، فلا زكاة عليك. ويمكنك التصدّق بما شئت.',
          'Your wealth is under the nisab ({nisab}), so no zakat is due. You can still give sadaqah.'
        )
      ],
      [
        'zakatNotHere',
        'zakat',
        both(
          'هذا المشروع لا يقبل الزكاة. اختر «صدقة» أو مشروعًا يقبل الزكاة.',
          'This project does not take zakat. Choose «Sadaqah» or a project that takes zakat.'
        )
      ],
      ['giftSent', 'gift', both('أُرسلت بطاقة الإهداء إلى {name}.', 'The gift card was sent to {name}.')],
      [
        'applied',
        'volunteering',
        both(
          'وصل طلب تطوعك. نرد عليك خلال 3 أيام عمل.',
          'Your volunteering application arrived. We reply within 3 working days.'
        )
      ]
    ],
    // What the files say when a screen is not wanted (js/core/blueprints.js, fitTo).
    fit: {
      left: {
        'zakat+gift': [['nav 2'], ['home s5']],
        'myDonations+volunteer': [
          [
            'nav 3',
            '«My donations», managing the monthly donation and volunteer applications',
            'managing the monthly donation'
          ]
        ],
        'signin+myDonations': [
          ['nav 0', ', account', ''],
          ['home s0', ', account', '']
        ],
        projects: [['nav 0', ', projects', ''], ['home s0', ', projects', ''], ['copy emptyProjects']],
        zakat: [
          ['nav 0', ', zakat', ''],
          ['home s0', ', zakat', ''],
          [
            'nav 2',
            'The zakat calculator ends with «Pay your zakat» into a donation of the zakat kind; gifting',
            'Gifting'
          ],
          ['home s5', 'the zakat calculator and gifting', 'gifting'],
          ['copy belowNisab']
        ],
        gift: [
          ['nav 2', '; gifting starts from a project or from home', ''],
          ['home s5', ' and gifting a donation', ''],
          ['project s7'],
          ['myDonations s5'],
          ['copy giftSent']
        ],
        volunteer: [
          ['nav 0', ', volunteering', ''],
          ['home s0', ', volunteering', ''],
          ['nav 3', ', managing the monthly donation and volunteer applications', ' and managing the monthly donation'],
          ['copy applied']
        ],
        reports: [
          ['nav 0', ', reports', ''],
          ['home s0', ', reports', '']
        ],
        myDonations: [
          ['nav 0', ', my donations', ''],
          ['nav 1', ' → my donations', ''],
          ['nav 3', '«My donations», managing', 'managing'],
          ['receipt t0', ', and stays in «My donations»', ''],
          ['signin a0'],
          ['copy emptyDonations']
        ],
        signin: [['nav 3']]
      }
    }
  };
});
