/*
 * Personal finance and wallet (catalog plan, phase 2, 2026-12-07): a phone app that holds a balance and cards, sends
 * and receives money, pays bills and keeps an eye on spending. Its users, screens, features, data, navigation and
 * ready texts; js/core/blueprints.js holds its name and project types and loads this file when the wallet is chosen.
 * The example that draws it is scenes/wallet.js (its visit() moves the phone to a screen). Browser: registers on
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
    id: 'wallet',
    summary: both(
      'تطبيق جوال لمحفظة رقمية: رصيد وبطاقات، تحويل وطلب مبالغ، دفع فواتير سداد، ومتابعة المصروف والميزانية، مع حماية واضحة في كل خطوة تنقل المال.',
      'A phone app for a digital wallet: a balance and cards, sending and requesting money, paying SADAD bills and following spending and the budget, with clear protection at every step that moves money.'
    ),
    users: [
      [
        'newcomer',
        both('مستخدم جديد', 'Newcomer'),
        both(
          'يفتح حسابًا بجواله ويتحقق من هويته بنفاذ، ولا ينقل مالًا قبل اكتمال التحقق.',
          'Opens an account with a mobile number and checks their identity with Nafath; moves no money before the check is done.'
        )
      ],
      [
        'holder',
        both('صاحب الحساب', 'Account holder'),
        both(
          'يرى رصيده وعملياته، يحوّل ويدفع ويتحكم في بطاقاته، ويؤكد كل ما ينقل المال بالوجه أو رمز الدخول.',
          'Sees the balance and moves, sends, pays and controls the cards, and confirms everything that moves money with the face or the passcode.'
        )
      ],
      [
        'support',
        both('فريق الدعم', 'Support team'),
        both(
          'يتابع البلاغات والاعتراضات على العمليات، ولا يرى رقم البطاقة كاملًا ولا الرقم السري ولا رمز الدخول.',
          'Follows reports and disputes on moves, and never sees a full card number, the PIN or the passcode.'
        )
      ]
    ],
    screens: [
      screen('signin', {
        required: true,
        preview: 'account-mobile',
        variants: { element: 'account', part: 'layout', values: ACCOUNT },
        name: both('فتح الحساب والدخول', 'Open an account and sign in'),
        purpose: both(
          'يفتح المستخدم الجديد حسابًا موثّقًا، ويدخل صاحب الحساب من جهاز جديد بأمان.',
          'The newcomer opens a verified account, and the holder signs in safely from a new device.'
        ),
        sections: both(
          [
            'رقم الجوال بصيغة 05xxxxxxxx',
            'رمز التحقق برسالة نصية: ستة مربعات وإعادة الإرسال بعد عدّاد',
            'التحقق من الهوية بنفاذ: يظهر رقم يختاره المستخدم في تطبيق نفاذ، والشاشة تنتظر الموافقة',
            'البيانات من نفاذ للعرض فقط: الاسم وتاريخ الميلاد، والعنوان الوطني',
            'إنشاء رمز دخول من ستة أرقام وتأكيده',
            'تفعيل الدخول بالتعرّف على الوجه (اختياري)',
            'الموافقة على الشروط وسياسة الخصوصية برابط يفتحها'
          ],
          [
            'Mobile number as 05xxxxxxxx',
            'An SMS code: six boxes, resend after a countdown',
            'Identity check with Nafath: a number shows that the user picks in the Nafath app, and the screen waits for the approval',
            'Details from Nafath, to view only: name and date of birth, and the national address',
            'Create a six-digit passcode and confirm it',
            'Turn on sign-in with the face (optional)',
            'Agree to the terms and the privacy policy, with a link that opens them'
          ]
        ),
        states: both(
          [
            ['رمز خاطئ', 'خطأ تحت المربعات وتُمسح، والتركيز يعود إلى أولها.'],
            ['انتظار نفاذ', 'عدّاد دقيقتين، ثم «انتهت المهلة» مع «أعد المحاولة».'],
            ['رمز دخول ضعيف', 'يُرفض 123456 و111111 وتاريخ الميلاد، مع سبب الرفض.']
          ],
          [
            ['Wrong code', 'An error under the boxes; they clear and the focus returns to the first.'],
            ['Waiting for Nafath', 'A two-minute countdown, then «Timed out» with «Try again».'],
            ['Weak passcode', '123456, 111111 and the date of birth are refused, with the reason.']
          ]
        ),
        acceptance: both(
          [
            'لا يظهر الرصيد ولا يُنقل أي مبلغ قبل نجاح التحقق بنفاذ.',
            'الدخول من جهاز جديد يرسل تنبيهًا إلى الجهاز السابق ويطلب رمز الرسالة.'
          ],
          [
            'No balance shows and no money moves before the Nafath check succeeds.',
            'Signing in from a new device alerts the previous device and asks for the SMS code.'
          ]
        )
      }),
      screen('unlock', {
        required: true,
        preview: 'wallet',
        name: both('فتح القفل والجلسة', 'Unlock and session'),
        purpose: both(
          'يحمي الحساب حين يُفتح التطبيق أو يعود إليه المستخدم بعد غياب.',
          'Protects the account when the app opens or the user comes back after a while.'
        ),
        sections: both(
          [
            'تحية بالاسم الأول فقط، بلا رصيد ولا عمليات',
            'الدخول بالتعرّف على الوجه',
            'لوحة رمز الدخول من ستة أرقام بديلًا دائمًا',
            '«نسيت رمز الدخول؟» يعيد التحقق بنفاذ',
            '«الدخول بحساب آخر»'
          ],
          [
            'A greeting by the first name only, with no balance and no moves',
            'Sign in with the face',
            'A six-digit passcode pad, always there as the fallback',
            '«Forgot the passcode?» checks the identity with Nafath again',
            '«Use another account»'
          ]
        ),
        states: both(
          [
            ['قُفل تلقائيًا', 'بعد 5 دقائق في الخلفية يفتح التطبيق على هذه الشاشة.'],
            ['رمز خاطئ', 'اهتزاز قصير ونص «بقيت {n} محاولات».'],
            ['محاولات كثيرة', 'بعد 5 محاولات خاطئة يتوقف الدخول 5 دقائق، ثم يُطلب نفاذ.']
          ],
          [
            ['Locked by itself', 'After 5 minutes in the background the app opens on this screen.'],
            ['Wrong passcode', 'A short shake and «{n} tries left».'],
            ['Too many tries', 'After 5 wrong tries sign-in stops for 5 minutes, then Nafath is asked.']
          ]
        ),
        acceptance: both(
          [
            'في قائمة التطبيقات المفتوحة تظهر صورة التطبيق مغطاة، لا رصيد ولا عمليات.',
            'إلغاء التعرّف على الوجه يعرض لوحة رمز الدخول ولا يُغلق التطبيق.'
          ],
          [
            'In the open-apps switcher the app’s snapshot is covered: no balance, no moves.',
            'Cancelling the face scan shows the passcode pad and does not close the app.'
          ]
        )
      }),
      screen('home', {
        required: true,
        preview: 'wallet',
        name: both('الرئيسية', 'Home'),
        purpose: both(
          'يرى فيها صاحب الحساب رصيده وبطاقاته وآخر عملياته، ويبدأ أي عملية بنقرة.',
          'Where the holder sees the balance, the cards and the latest moves, and starts anything in one tap.'
        ),
        sections: both(
          [
            'الرأس: التحية، مفتاح الحساب، الجرس وعليه نقطة للإشعارات الجديدة',
            'الرصيد المتاح بالريال، وعين تخفيه وتظهره، ورقم الحساب بآخر أربعة أرقام',
            'البطاقات متتابعة بالسحب، كل بطاقة بآخر أربعة أرقام فقط',
            'أزرار سريعة: تحويل، طلب مبلغ، شحن، الفواتير',
            'آخر العمليات مجمّعة باليوم مع «عرض الكل»',
            'مصروف الشهر في حلقة مقابل الميزانية، مع «اعرض مصروفاتك»',
            'السحب للأسفل يحدّث الرصيد والعمليات'
          ],
          [
            'Header: the greeting, the profile key, the bell with a dot for new notifications',
            'The available balance in SAR, an eye that hides and shows it, and the account by its last four digits',
            'The cards in a deck moved by a swipe, each by its last four digits only',
            'Quick keys: send, request, top up, bills',
            'The latest moves grouped by day, with «See all»',
            'The month’s spending in a ring against the budget, with «See your spending»',
            'Pulling down refreshes the balance and the moves'
          ]
        ),
        states: both(
          [
            ['تحميل', 'هياكل رمادية مكان الرصيد والعمليات، ولا يظهر رصيد صفر مؤقتًا.'],
            ['الرصيد مخفي', '«••••••» مكان الأرقام، وقارئ الشاشة يقول «الرصيد مخفي».'],
            ['بلا اتصال', 'آخر رصيد معروف مع وقت تحديثه، وأزرار نقل المال معطّلة مع السبب.']
          ],
          [
            ['Loading', 'Grey skeletons for the balance and the moves; a zero balance never shows for a moment.'],
            ['Balance hidden', '«••••••» in place of the figures, and the screen reader says «Balance hidden».'],
            [
              'Offline',
              'The last known balance with its update time; the keys that move money are off, with the reason.'
            ]
          ]
        ),
        acceptance: both(
          [
            'حين يكون «إخفاء الرصيد» مفعّلًا لا يظهر أي مبلغ في الرئيسية حتى يضغط المستخدم العين.',
            'لا يظهر رقم بطاقة كامل في الرئيسية أبدًا، بل آخر أربعة أرقام.'
          ],
          [
            'With «Hide balance» on, no amount shows on Home until the user taps the eye.',
            'No full card number ever shows on Home, only the last four digits.'
          ]
        )
      }),
      screen('transfer', {
        required: true,
        preview: 'wallet',
        name: both('التحويل', 'Send money'),
        purpose: both(
          'يرسل المال إلى الشخص الصحيح بالمبلغ الصحيح، ولا يخرج شيء دون مراجعة وتأكيد.',
          'Sends money to the right person for the right amount; nothing leaves without a review and a confirmation.'
        ),
        sections: both(
          [
            'المستفيد: بحث بالاسم، من حوّلت لهم مؤخرًا، وإضافة مستفيد برقم الآيبان (SA و22 رقمًا) أو الجوال',
            'اسم البنك يظهر من الآيبان، واسم صاحب الحساب قبل المتابعة',
            'المبلغ على لوحة أرقام التطبيق: المتاح، الحد الأعلى للتحويل الواحد، أقل مبلغ، خانتان بعد الفاصلة',
            'الغرض من التحويل (مطلوب) وملاحظة اختيارية',
            'المراجعة: من، إلى، الغرض، الملاحظة، الرسوم، موعد الوصول',
            'التأكيد بالتعرّف على الوجه أو رمز الدخول',
            '«تم التحويل» مع الإيصال ومشاركته'
          ],
          [
            'The beneficiary: search by name, the recent ones, and adding one by IBAN (SA and 22 digits) or mobile',
            'The bank’s name shows from the IBAN, and the account holder’s name before going on',
            'The amount on the app’s own number pad: available, the most per transfer, the least, two decimals',
            'The transfer’s purpose (required) and an optional note',
            'The review: from, to, purpose, note, fees, arrival',
            'Confirm with the face or the passcode',
            '«Sent» with the receipt and sharing it'
          ]
        ),
        states: both(
          [
            ['مبلغ غير مقبول', 'خطأ تحت المبلغ (أكبر من الرصيد أو الحد) و«التالي» معطّل.'],
            ['جارٍ التحويل', 'الزر مشغول، ولا يُرسل التحويل مرتين.'],
            ['فشل التحويل', 'رسالة تقول إن شيئًا لم يُخصم، مع «أعد المحاولة».']
          ],
          [
            ['Amount not accepted', 'An error under the amount (over the balance or the limit) and «Next» is off.'],
            ['Sending', 'The key is busy, and the transfer is never sent twice.'],
            ['Transfer failed', 'A message that nothing was taken, with «Try again».']
          ]
        ),
        acceptance: both(
          [
            'لا يخرج أي تحويل دون شاشة المراجعة وتأكيد بالوجه أو رمز الدخول، والضغط مرتين يرسل تحويلًا واحدًا.',
            'الآيبان الخاطئ (ليس SA و22 رقمًا أو رقم التحقق فيه خاطئ) يُرفض عند الحقل قبل أي خطوة تالية.'
          ],
          [
            'No transfer leaves without the review screen and a face or passcode confirmation, and pressing twice sends one transfer.',
            'A wrong IBAN (not SA and 22 digits, or a bad check number) is refused at the field before any next step.'
          ]
        )
      }),
      screen('cards', {
        preview: 'wallet',
        name: both('البطاقات والتحكم بها', 'Cards and their controls'),
        purpose: both(
          'يتحكم صاحب الحساب في كل بطاقة بنفسه: يجمّدها ويحدد أين تعمل وكم.',
          'The holder controls each card alone: freezes it and sets where it works and how much.'
        ),
        sections: both(
          [
            'البطاقة بحجم كبير واختيار البطاقة (خصم مباشر، ائتمانية، افتراضية)',
            'تجميد البطاقة بمفتاح وزر سريع',
            'مفاتيح: المشتريات عبر الإنترنت، الدفع بالتقريب، الاستخدام خارج المملكة',
            'الحدود اليومية للمشتريات والسحب بمؤشرات',
            'تفاصيل البطاقة والرقم السري بعد تأكيد الوجه',
            'إضافة البطاقة إلى محفظة الجوال (Apple Pay)',
            'الإبلاغ عن بطاقة مفقودة أو مسروقة'
          ],
          [
            'The card in large, and picking the card (debit, credit, virtual)',
            'Freeze the card with a switch and a quick key',
            'Switches: online purchases, tap to pay, use outside the Kingdom',
            'Daily limits for purchases and cash on sliders',
            'Card details and the PIN after a face check',
            'Add the card to the phone’s wallet (Apple Pay)',
            'Report a lost or stolen card'
          ]
        ),
        states: both(
          [
            ['مجمّدة', 'غطاء صقيع على البطاقة ونص «لن تمر أي عملية حتى تلغي التجميد».'],
            ['الرقم ظاهر', 'عدّاد تنازلي، ويختفي الرقم وحده بعد 10 ثوانٍ.'],
            ['حفظ الحدود', 'رسالة قصيرة بعد الحفظ، والقيمة السابقة تعود إن فشل.']
          ],
          [
            ['Frozen', 'Frost over the card and «No payment passes until you unfreeze it».'],
            ['Number showing', 'A countdown; the number hides by itself after 10 seconds.'],
            ['Saving limits', 'A short message once saved; the old value returns if it fails.']
          ]
        ),
        acceptance: both(
          [
            'رقم البطاقة كاملًا ورمز التحقق والرقم السري لا تظهر إلا بعد الوجه أو رمز الدخول، وتختفي بعد 10 ثوانٍ أو عند مغادرة الشاشة.',
            'التجميد يسري فورًا، ويُلغى بالمفتاح نفسه دون الاتصال بأحد.'
          ],
          [
            'The full card number, the security code and the PIN show only after the face or the passcode, and hide after 10 seconds or on leaving the screen.',
            'Freezing takes effect at once, and is undone with the same switch without calling anyone.'
          ]
        )
      }),
      screen('activity', {
        required: true,
        preview: 'wallet',
        name: both('العمليات', 'Activity'),
        purpose: both(
          'يجد فيها صاحب الحساب أي عملية بسرعة، ويعرف ما دخل وما خرج هذا الشهر.',
          'Where the holder finds any move quickly, and knows what came in and went out this month.'
        ),
        sections: both(
          [
            'بحث بالاسم أو المبلغ',
            'شرائح: الكل، الوارد، المصروفات، التحويلات',
            'مجموع الوارد والصادر للشهر',
            'العمليات مجمّعة باليوم: الجهة، الفئة، الوقت، المبلغ بإشارة + أو −',
            'السحب على العملية: الإيصال، تقسيم، إبلاغ',
            'كشف الحساب الشهري PDF'
          ],
          [
            'Search by name or amount',
            'Chips: all, income, spending, transfers',
            'The month’s totals in and out',
            'Moves grouped by day: who, category, time, amount with a + or − sign',
            'A swipe on a move: receipt, split, report',
            'The monthly statement as a PDF'
          ]
        ),
        states: both(
          [
            ['لا نتائج', 'رسالة الفراغ مع «امسح البحث».'],
            ['تحميل المزيد', 'هياكل أسفل القائمة، والعمليات الظاهرة باقية.'],
            ['بلا اتصال', 'آخر قائمة محفوظة مع وقت تحديثها.']
          ],
          [
            ['No results', 'The empty message with «Clear search».'],
            ['Loading more', 'Skeletons under the list; the moves shown stay.'],
            ['Offline', 'The last saved list with its update time.']
          ]
        ),
        acceptance: both(
          [
            'الوارد والصادر يُعرفان بالإشارة والنص، لا باللون وحده.',
            'مجموع الشهر يساوي مجموع العمليات الظاهرة في الشريحة نفسها.'
          ],
          [
            'Income and spending are told apart by the sign and words, never by color alone.',
            'The month’s total equals the sum of the moves shown under the same chip.'
          ]
        )
      }),
      screen('txDetail', {
        preview: 'wallet',
        name: both('تفاصيل العملية', 'Move details'),
        purpose: both(
          'تشرح العملية كاملة وتعطي صاحب الحساب ما يحتاجه لإيصال أو اعتراض.',
          'Explains a move in full and gives the holder what is needed for a receipt or a dispute.'
        ),
        sections: both(
          [
            'المبلغ والجهة والحالة (معلّقة، مكتملة، مستردة)',
            'المكان على خريطة صغيرة للدفع في متجر',
            'الفئة (قابلة للتغيير)، البطاقة بآخر أربعة أرقام، طريقة الدفع، رقم العملية مع نسخ',
            'الإيصال للتحويلات ومشاركته',
            'تقسيم المبلغ مع الأصدقاء',
            'الإبلاغ عن مشكلة: لا أعرفها، خُصمت مرتين، مبلغ خاطئ، لم أستلم ما دفعت ثمنه'
          ],
          [
            'Amount, who, and the status (pending, completed, refunded)',
            'The place on a small map for a payment in a shop',
            'Category (can be changed), the card by its last four digits, the payment method, the reference with copy',
            'The receipt for transfers, and sharing it',
            'Split the amount with friends',
            'Report a problem: I do not know it, charged twice, wrong amount, did not get what I paid for'
          ]
        ),
        states: both(
          [
            ['معلّقة', 'نص «المبلغ محجوز وقد يتغيّر» بلون التنبيه وكلمة.'],
            ['مُبلّغ عنها', 'رقم البلاغ وحالته أعلى الشاشة، ولا يُفتح بلاغ ثانٍ للعملية نفسها.']
          ],
          [
            ['Pending', '«The amount is held and may change», in the warning color and a word.'],
            ['Reported', 'The case number and its status at the top; a second report on the same move is not opened.']
          ]
        ),
        acceptance: both(
          ['رقم العملية يُنسخ بنقرة ويقول ذلك.', 'إرسال البلاغ يعطي رقم بلاغ ظاهرًا ويصل إشعار حين تتغيّر حالته.'],
          [
            'The reference copies with one tap and says so.',
            'Sending a report gives a visible case number, and a notification arrives when its status changes.'
          ]
        )
      }),
      screen('bills', {
        preview: 'wallet',
        name: both('الفواتير (سداد)', 'Bills (SADAD)'),
        purpose: both(
          'يدفع صاحب الحساب فواتيره المستحقة معًا، ويعرف ما دُفع وما بقي.',
          'The holder pays the bills due together, and knows what is paid and what is left.'
        ),
        sections: both(
          [
            'الفواتير المستحقة: الجهة، المبلغ، تاريخ الاستحقاق',
            'اختيار فاتورة أو أكثر والمجموع يتحدّث',
            'إضافة مفوتر برقمه في سداد ورقم الاشتراك',
            '«ادفع» مع المبلغ، والتأكيد بالوجه أو رمز الدخول',
            'الإيصال برقم سداد المرجعي'
          ],
          [
            'Bills due: biller, amount, due date',
            'Pick one bill or more; the total updates',
            'Add a biller by its SADAD number and the subscription number',
            '«Pay» with the amount, confirmed with the face or the passcode',
            'The receipt with the SADAD reference'
          ]
        ),
        states: both(
          [
            ['لا فواتير', 'رسالة «لا فواتير مستحقة» وأننا سننبّهك بالجديدة.'],
            ['جارٍ الدفع', 'الزر مشغول ولا تُدفع فاتورة مرتين.'],
            ['دفع جزئي', 'تُذكر الفاتورة التي لم تُدفع وسببها، والمدفوعة تظهر «مدفوعة».']
          ],
          [
            ['No bills', '«No bills due», and that new ones will be announced.'],
            ['Paying', 'The key is busy and no bill is paid twice.'],
            ['Partly paid', 'The bill not paid is named with the reason; the paid ones show «Paid».']
          ]
        ),
        acceptance: both(
          [
            'المجموع يساوي مجموع الفواتير المختارة، و«ادفع» معطّل حين لا يُختار شيء.',
            'الفاتورة المدفوعة تخرج من المستحقة وتظهر في العمليات بفئة «فواتير».'
          ],
          [
            'The total equals the sum of the picked bills, and «Pay» is off when nothing is picked.',
            'A paid bill leaves the due list and shows in Activity under «Bills».'
          ]
        )
      }),
      screen('topUp', {
        preview: 'wallet',
        name: both('الشحن وطلب مبلغ', 'Top up and request money'),
        purpose: both(
          'يضيف صاحب الحساب مالًا إلى المحفظة، أو يطلب مبلغًا من شخص بضغطة.',
          'The holder adds money to the wallet, or asks someone for an amount in one tap.'
        ),
        sections: both(
          [
            'الشحن: مبالغ جاهزة (100، 250، 500، 1000) أو مبلغ آخر',
            'المصدر: بطاقة مدى محفوظة بآخر أربعة أرقام، أو Apple Pay',
            'الشحن بتحويل بنكي: آيبان المحفظة مع نسخ ومشاركة',
            'طلب مبلغ: ممّن، المبلغ بالريال، ملاحظة، «أرسل الطلب»'
          ],
          [
            'Top up: ready amounts (100, 250, 500, 1000) or another amount',
            'The source: a saved mada card by its last four digits, or Apple Pay',
            'Top up by bank transfer: the wallet’s IBAN with copy and share',
            'Request money: from whom, the amount in SAR, a note, «Send request»'
          ]
        ),
        states: both(
          [
            ['رُفضت البطاقة', 'رسالة واضحة، والمبلغ المختار باقٍ لتجربة مصدر آخر.'],
            ['تحقق البنك', 'صفحة البنك للتحقق (3-D Secure) داخل التطبيق، ثم العودة إلى الشحن.'],
            ['طلب ناقص', 'خطأ عند الشخص أو المبلغ، والطلب لا يُرسل.']
          ],
          [
            ['Card declined', 'A clear message; the chosen amount stays to try another source.'],
            ['Bank check', 'The bank’s check page (3-D Secure) inside the app, then back to the top-up.'],
            ['Incomplete request', 'An error at the person or the amount, and the request is not sent.']
          ]
        ),
        acceptance: both(
          [
            'الرصيد يتحدّث بعد الشحن مباشرة، والعملية تظهر في أعلى العمليات.',
            'آيبان المحفظة يُنسخ بنقرة كاملًا، ويظهر مقسّمًا كل أربعة أرقام.'
          ],
          [
            'The balance updates right after the top-up, and the move tops Activity.',
            'The wallet’s IBAN copies in full with one tap, and shows split into groups of four.'
          ]
        )
      }),
      screen('budget', {
        name: both('الميزانية والمصروف', 'Budget and spending'),
        purpose: both(
          'يعرف صاحب الحساب أين يذهب ماله كل شهر، ويُنبَّه قبل أن يتجاوز ما حدّده.',
          'The holder knows where the money goes each month, and is alerted before going over the set amount.'
        ),
        sections: both(
          [
            'اختيار الشهر',
            'المصروف مقابل الميزانية في حلقة، والمتبقي بالريال',
            'الفئات: المبلغ والنسبة وشريط لكل فئة',
            'ميزانية لكل فئة قابلة للتعديل',
            'تنبيه عند 80% وعند 100%',
            'مقارنة بالشهر الماضي',
            'أهداف الادخار إن كانت مفعّلة'
          ],
          [
            'Pick the month',
            'Spending against the budget in a ring, and what is left in SAR',
            'Categories: amount, share and a bar for each',
            'A budget per category that can be changed',
            'An alert at 80% and at 100%',
            'A comparison with last month',
            'Savings goals, when the feature is on'
          ]
        ),
        states: both(
          [
            ['بلا ميزانية', 'رسالة الفراغ مع «حدّد ميزانيتك» والمصروف الفعلي ظاهر.'],
            ['تجاوز', 'الفئة بلون الخطر وكلمة «تجاوزت» والمبلغ الزائد.']
          ],
          [
            ['No budget', 'The empty message with «Set your budget»; the actual spending still shows.'],
            ['Over', 'The category in the danger color, the word «Over» and the amount over.']
          ]
        ),
        acceptance: both(
          ['مجموع الفئات يساوي مصروف الشهر في الحلقة.', 'تغيير فئة عملية في تفاصيلها ينقلها في الميزانية فورًا.'],
          [
            'The categories add up to the month’s spending in the ring.',
            'Changing a move’s category in its details moves it in the budget at once.'
          ]
        )
      }),
      screen('profile', {
        preview: 'wallet',
        name: both('حسابي والأمان', 'Profile and security'),
        purpose: both(
          'يضبط فيه صاحب الحساب بياناته وإشعاراته وأمانه، ويخرج بأمان.',
          'Where the holder sets their details, notifications and security, and signs out safely.'
        ),
        sections: both(
          [
            'الاسم وشارة «حساب موثّق» والجوال بأرقام وسطى مخفية والعنوان الوطني',
            'الإشعارات: كل عملية، تنبيهات المصروف، العروض',
            'اللغة والمظهر (تلقائي، فاتح، داكن)',
            'الأمان: الدخول بالوجه، إخفاء الرصيد في الرئيسية، تنبيه كل دخول، مدة القفل التلقائي',
            'تغيير رمز الدخول والأجهزة المسجّلة مع «خروج من هذا الجهاز»',
            'المساعدة والتواصل مع الدعم',
            'تسجيل الخروج بعد تنبيه'
          ],
          [
            'Name, a «Verified account» badge, the mobile with its middle digits hidden, and the national address',
            'Notifications: every move, spending alerts, offers',
            'Language and appearance (automatic, light, dark)',
            'Security: sign in with the face, hide the balance on Home, an alert on every sign-in, the auto-lock time',
            'Change the passcode, and the signed-in devices with «Sign this device out»',
            'Help and contacting support',
            'Sign out after an alert'
          ]
        ),
        states: both(
          [
            ['تغيير حساس', 'إيقاف الوجه أو تغيير الرمز يطلب رمز الدخول الحالي أولًا.'],
            ['تسجيل الخروج', 'تنبيه يشرح ما سيحدث، ثم شاشة القفل.']
          ],
          [
            ['Sensitive change', 'Turning off the face or changing the passcode asks for the current passcode first.'],
            ['Signing out', 'An alert that says what will happen, then the locked screen.']
          ]
        ),
        acceptance: both(
          ['كل مفتاح أمان يحفظ فورًا ويبقى بعد إغلاق التطبيق.', 'إخراج جهاز من «الأجهزة المسجّلة» يُنهي جلسته في الحال.'],
          [
            'Every security switch saves at once and stays after the app is closed.',
            'Signing a device out from «Signed-in devices» ends its session at once.'
          ]
        )
      })
    ],
    features: [
      [
        'hideBalance',
        true,
        both('إخفاء الرصيد', 'Hide the balance'),
        both(
          'عين بجانب الرصيد تخفيه وتظهره، وخيار في «حسابي» ليبدأ التطبيق والرصيد مخفي.',
          'An eye beside the balance hides and shows it, and a «Profile» option starts the app with it hidden.'
        )
      ],
      [
        'biometric',
        true,
        both('الدخول والتأكيد بالوجه', 'Face sign-in and confirmation'),
        both(
          'التعرّف على الوجه للدخول وتأكيد التحويل والدفع، ورمز الدخول بديل دائم.',
          'The face to sign in and to confirm transfers and payments, with the passcode always there as the fallback.'
        )
      ],
      [
        'autoLock',
        true,
        both('القفل التلقائي', 'Auto-lock'),
        both(
          'يُقفل التطبيق بعد 5 دقائق في الخلفية (قابلة للتغيير إلى أقل)، وتُغطّى صورته في قائمة التطبيقات.',
          'The app locks after 5 minutes in the background (can be made shorter), and its snapshot is covered in the app switcher.'
        )
      ],
      [
        'cardControls',
        true,
        both('التحكم بالبطاقات', 'Card controls'),
        both(
          'تجميد البطاقة، ومفاتيح الإنترنت والتقريب والخارج، والحدود اليومية، وإضافتها إلى محفظة الجوال.',
          'Freezing the card, switches for online, tap and abroad, daily limits, and adding it to the phone’s wallet.'
        )
      ],
      [
        'sadad',
        true,
        both('دفع الفواتير بسداد', 'SADAD bill payment'),
        both(
          'الفواتير المستحقة من المفوترين المضافين، ودفع أكثر من فاتورة معًا بتأكيد واحد.',
          'Bills due from the added billers, and paying more than one together with one confirmation.'
        )
      ],
      [
        'notifications',
        true,
        both('الإشعارات والتنبيهات', 'Notifications and alerts'),
        both(
          'إشعار بكل عملية خلال ثوانٍ، وتنبيه عند كل دخول من جهاز جديد مع «لست أنا».',
          'A notification for every move within seconds, and an alert on each sign-in from a new device with «Not me».'
        )
      ],
      [
        'requestMoney',
        true,
        both('طلب مبلغ', 'Request money'),
        both(
          'طلب مبلغ من شخص يصله إشعار ويدفعه بضغطة، ويُلغى قبل أن يُدفع.',
          'A request that reaches the person as a notification and is paid in one tap; it can be cancelled before it is paid.'
        )
      ],
      [
        'split',
        true,
        both('تقسيم المبلغ', 'Split a payment'),
        both(
          'من تفاصيل عملية: اختيار الأشخاص، والنصيب يُحسب بالتساوي، وتُرسل لهم طلبات.',
          'From a move’s details: pick the people, the share is worked out evenly, and requests are sent to them.'
        )
      ],
      [
        'budget',
        true,
        both('الميزانية الشهرية', 'Monthly budget'),
        both(
          'ميزانية للشهر ولكل فئة، وتنبيه عند 80% و100%.',
          'A budget for the month and for each category, with an alert at 80% and 100%.'
        )
      ],
      [
        'goals',
        false,
        both('أهداف الادخار', 'Savings goals'),
        both(
          'هدف باسم ومبلغ وتاريخ، يُنقل إليه مال من الرصيد يدويًا أو بتقريب كل عملية، ويُسحب منه بتأكيد.',
          'A goal with a name, an amount and a date; money moves into it from the balance by hand or by rounding up each move, and leaves it with a confirmation.'
        )
      ]
    ],
    data: [
      [
        'account',
        null,
        both('الحساب', 'Account'),
        both(
          'الاسم من نفاذ، رقم الهوية (مشفّر، يظهر بآخر أربعة أرقام)، الجوال، العنوان الوطني، آيبان المحفظة، الرصيد، حدود التحويل، رمز الدخول مجزّأ (لا يُحفظ كما هو)، الأجهزة المسجّلة، التفضيلات',
          'Name from Nafath, national ID (encrypted, shown by its last four digits), mobile, national address, the wallet’s IBAN, balance, transfer limits, the passcode as a hash (never as typed), signed-in devices, preferences'
        )
      ],
      [
        'cards',
        null,
        both('البطاقات', 'Cards'),
        both(
          'النوع (خصم، ائتمانية، افتراضية)، آخر أربعة أرقام، تاريخ الانتهاء، الحالة (فعّالة، مجمّدة، موقوفة)، الإنترنت، التقريب، الخارج، الحدود اليومية؛ الرقم الكامل ورمز التحقق والرقم السري عند مُصدر البطاقة فقط',
          'Kind (debit, credit, virtual), last four digits, expiry, status (active, frozen, stopped), online, tap, abroad, daily limits; the full number, security code and PIN stay with the card issuer only'
        )
      ],
      [
        'transactions',
        null,
        both('العمليات', 'Moves'),
        both(
          'الرقم المرجعي، التاريخ والوقت، المبلغ بالريال وإشارته، الفئة، الجهة أو الشخص، البطاقة أو الحساب، طريقة الدفع، الحالة (معلّقة، مكتملة، مستردة)، الغرض، الملاحظة، المكان، البلاغ إن وُجد',
          'Reference, date and time, amount in SAR and its sign, category, the place or person, card or account, payment method, status (pending, completed, refunded), purpose, note, place, the report if any'
        )
      ],
      [
        'beneficiaries',
        null,
        both('المستفيدون', 'Beneficiaries'),
        both(
          'الاسم، البنك، الآيبان (يظهر بآخر أربعة أرقام)، الجوال، تاريخ الإضافة، متى يصبح فعّالًا، مفضّل',
          'Name, bank, IBAN (shown by its last four digits), mobile, date added, when it becomes active, favourite'
        )
      ],
      [
        'bills',
        'sadad',
        both('الفواتير', 'Bills'),
        both(
          'المفوتر ورقمه في سداد، رقم الاشتراك، المبلغ، تاريخ الاستحقاق، الحالة، تاريخ الدفع، الرقم المرجعي',
          'The biller and its SADAD number, subscription number, amount, due date, status, date paid, reference'
        )
      ],
      [
        'budgets',
        'budget',
        both('الميزانيات', 'Budgets'),
        both(
          'الشهر، ميزانية الشهر، ميزانية كل فئة، نسب التنبيه',
          'Month, the month’s budget, each category’s budget, alert thresholds'
        )
      ],
      [
        'goals',
        'goals',
        both('أهداف الادخار', 'Savings goals'),
        both(
          'الاسم، المبلغ المستهدف، المدّخر، التاريخ، طريقة الادخار (يدوي أو تقريب)',
          'Name, target amount, saved so far, date, how it saves (by hand or round-up)'
        )
      ]
    ],
    nav: both(
      [
        'شريط تبويبات ثابت بأربعة أقسام: الرئيسية، البطاقات، العمليات، حسابي.',
        'كل فتح للتطبيق، وكل عودة بعد مدة القفل، يبدأ من شاشة فتح القفل.',
        'المسار الرئيسي: الرئيسية ← تحويل ← المستفيد ← المبلغ ← الغرض والملاحظة ← المراجعة ← التأكيد ← تم ← الإيصال.',
        'شاشات التحويل تُدفع فوق الرئيسية بزر رجوع وبلا شريط تبويبات؛ الشحن وطلب مبلغ والفواتير والإيصال أوراق تُسحب للأسفل لتُغلق.',
        'فتح الحساب: الجوال ← رمز الرسالة ← نفاذ ← رمز الدخول ← الوجه ← الرئيسية.'
      ],
      [
        'A fixed tab bar with four sections: Home, Cards, Activity, Profile.',
        'Every time the app opens, and every return after the lock time, starts at the unlock screen.',
        'The main path: Home → Send → beneficiary → amount → purpose and note → review → confirm → sent → receipt.',
        'The transfer screens push over Home with a back key and no tab bar; top up, request, bills and the receipt are sheets pulled down to close.',
        'Opening an account: mobile → SMS code → Nafath → passcode → face → Home.'
      ]
    ),
    copy: [
      [
        'balanceHidden',
        'hideBalance',
        both('الرصيد مخفي. اضغط العين لإظهاره.', 'Balance hidden. Tap the eye to show it.')
      ],
      [
        'emptyActivity',
        null,
        both(
          'لا عمليات بعد. ستظهر هنا كل عملية على حسابك وبطاقاتك.',
          'No moves yet. Every move on your account and cards will show here.'
        )
      ],
      [
        'emptySearch',
        null,
        both('لا عمليات لـ «{q}». غيّر البحث أو التصفية.', 'No moves for «{q}». Change the search or the filter.')
      ],
      ['overBalance', null, both('المبلغ أكبر من رصيدك المتاح.', 'The amount is more than your available balance.')],
      ['overLimit', null, both('الحد الأعلى للتحويل الواحد {money}.', 'The most for one transfer is {money}.')],
      [
        'badIban',
        null,
        both('رقم الآيبان يبدأ بـ SA ويتبعه 22 رقمًا.', 'The IBAN starts with SA followed by 22 digits.')
      ],
      ['confirmSend', null, both('أكّد تحويل {money} إلى {name}.', 'Confirm sending {money} to {name}.')],
      ['sent', null, both('حوّلت {money} إلى {name}.', 'You sent {money} to {name}.')],
      [
        'sendFailed',
        null,
        both(
          'لم يتم التحويل ولم يُخصم شيء من رصيدك. حاول مرة أخرى.',
          'The transfer did not go through and nothing was taken from your balance. Try again.'
        )
      ],
      [
        'locked',
        'autoLock',
        both(
          'قُفل التطبيق لحماية حسابك. ادخل بالوجه أو برمز الدخول.',
          'The app locked to protect your account. Sign in with your face or the passcode.'
        )
      ],
      ['wrongPasscode', null, both('رمز الدخول غير صحيح. بقيت {n} محاولات.', 'Wrong passcode. {n} tries left.')],
      [
        'tooManyTries',
        null,
        both(
          'أوقفنا الدخول {m} دقائق بعد محاولات خاطئة كثيرة.',
          'Sign-in is paused for {m} minutes after too many wrong tries.'
        )
      ],
      [
        'frozen',
        'cardControls',
        both('جمّدت {card}، فلن تمر أي عملية بها.', 'You froze {card}; no payment will pass with it.')
      ],
      [
        'offline',
        null,
        both(
          'لا اتصال. تعرض آخر تحديث {time}، والتحويل متوقف حتى يعود الاتصال.',
          'You are offline. This is the update from {time}; sending is paused until you are back online.'
        )
      ],
      [
        'noBills',
        'sadad',
        both(
          'لا فواتير مستحقة. سننبّهك حين تصدر فاتورة جديدة.',
          'No bills due. We will tell you when a new one arrives.'
        )
      ],
      [
        'newDevice',
        'notifications',
        both(
          'دخول جديد إلى حسابك من {device}. لست أنت؟ جمّد حسابك الآن.',
          'A new sign-in to your account from {device}. Not you? Freeze your account now.'
        )
      ],
      [
        'overBudget',
        'budget',
        both('تجاوزت ميزانية {cat} لهذا الشهر بـ {money}.', 'You went over this month’s {cat} budget by {money}.')
      ]
    ]
  };
});
