/*
 * Subscription software, SaaS (catalog plan, phase 2, batch 2, 2026-12-07): the marketing pages that sell it and the
 * account side of the signed-in product (sign-up and trial, the first run, plans and billing, invoices, the team and
 * its roles, settings). Its users, screens, features, data, navigation and ready texts; js/core/blueprints.js holds
 * its name and project types and loads this file when it is chosen. Browser: registers on window.Hawiya.blueprints;
 * Node: require.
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
    id: 'saas',
    summary: both(
      'برنامج يُباع باشتراك شهري أو سنوي: صفحات تسويق تعرّف به وبأسعاره، وداخل الحساب يبدأ الفريق تجربته ويدير باقته ودفعه وفواتيره وأعضاءه وإعداداته.',
      'Software sold by a monthly or yearly subscription: marketing pages that present it and its prices, and inside the account the team starts a trial and manages its plan, payments, invoices, members and settings.'
    ),
    users: [
      [
        'visitor',
        both('زائر', 'Visitor'),
        both(
          'يقرأ عن المنتج ويقارن الباقات ويبدأ تجربة دون بطاقة.',
          'Reads about the product, compares plans and starts a trial without a card.'
        )
      ],
      [
        'owner',
        both('مالك المساحة', 'Workspace owner'),
        both(
          'أنشأ المساحة؛ وحده يغيّر الباقة ويلغي الاشتراك ويحذف المساحة أو ينقل ملكيتها.',
          'Created the workspace; only they change the plan, cancel, delete the workspace or hand it over.'
        )
      ],
      [
        'admin',
        both('مدير', 'Admin'),
        both(
          'يدعو الأعضاء ويغيّر أدوارهم ويضبط إعدادات المساحة، ويرى الفوترة إن مُنح صلاحيتها.',
          'Invites members, changes their roles and sets the workspace settings; sees billing when given that permission.'
        )
      ],
      [
        'member',
        both('عضو', 'Member'),
        both(
          'يستخدم المنتج ويعدّل ملفه وأمانه فقط، ولا يرى الفوترة.',
          'Uses the product and edits only their own profile and security; never sees billing.'
        )
      ]
    ],
    screens: [
      screen('home', {
        required: true,
        preview: 'landing',
        name: both('الصفحة الرئيسية', 'Marketing home'),
        purpose: both(
          'تشرح ما يفعله المنتج ولمن، وتوصل الزائر إلى التجربة المجانية بنقرة.',
          'Explains what the product does and for whom, and gets the visitor to the free trial in one click.'
        ),
        sections: both(
          [
            'الرأس: الشعار، المزايا، الأسعار، آراء العملاء، الأسئلة، «دخول» و«جرّبه مجانًا»',
            'الواجهة الأولى: ما يفعله المنتج في جملة، وزر التجربة، وصورة من داخل المنتج',
            'شعارات العملاء والتقييم وعدد الفرق',
            'المزايا في بطاقات، كل ميزة بفائدتها',
            '«كيف يعمل» في ثلاث خطوات',
            'آراء العملاء بأسمائهم وأدوارهم',
            'دعوة ختامية بحقل بريد',
            'التذييل: الروابط، الشروط والخصوصية، اللغة'
          ],
          [
            'Header: logo, features, pricing, customers, questions, «Sign in» and «Try it free»',
            'The first screen: what the product does in one sentence, the trial key, and a picture from inside the product',
            'Customer logos, a rating and the number of teams',
            'Features in cards, each with its benefit',
            '«How it works» in three steps',
            'Customer quotes with names and roles',
            'A closing call with an email field',
            'Footer: links, terms and privacy, language'
          ]
        ),
        states: both(
          [
            ['تحميل', 'النص والأزرار تظهر أولًا، والصور تتأخر دون أن تقفز الصفحة.'],
            ['موافقة الكوكيز', 'شريط يظهر بعد أول تمرير بثلاثة خيارات: قبول، رفض، اختيار؛ ولا يغطي زر التجربة.']
          ],
          [
            ['Loading', 'Text and keys show first; pictures come later without the page jumping.'],
            [
              'Cookie consent',
              'A bar that rises after the first scroll with three choices: accept, decline, choose; it never covers the trial key.'
            ]
          ]
        ),
        acceptance: both(
          [
            'زر «جرّبه مجانًا» ظاهر في الواجهة الأولى على جوال بعرض 375 دون تمرير.',
            'روابط الرأس تمرّر إلى أقسامها وتعلّم القسم المقروء.'
          ],
          [
            'The «Try it free» key shows on the first screen of a 375 px phone without scrolling.',
            'Header links scroll to their sections and mark the one being read.'
          ]
        )
      }),
      screen('pricing', {
        required: true,
        preview: 'landing',
        name: both('الأسعار والباقات', 'Pricing and plans'),
        purpose: both(
          'يقارن فيها الزائر الباقات ويعرف ما سيدفعه بالضبط قبل أن يبدأ.',
          'Where the visitor compares plans and knows exactly what they will pay before starting.'
        ),
        sections: both(
          [
            'مبدّل شهري / سنوي يبيّن التوفير في السنوي',
            'بطاقات الباقات: الاسم، السعر بالريال لكل مستخدم أو للمساحة، لمن هي، أهم ما فيها، زرها',
            'الباقة الأكثر اختيارًا مميزة',
            'سطر الضريبة: «الأسعار لا تشمل ضريبة القيمة المضافة 15%» أو «شاملة الضريبة»',
            'جدول مقارنة المزايا بين الباقات',
            'أسئلة الفوترة: التجربة، الإلغاء، تغيير الباقة، الفاتورة الضريبية',
            '«تواصل مع المبيعات» لباقة المؤسسات'
          ],
          [
            'A monthly / yearly switch that shows the yearly saving',
            'Plan cards: name, price in SAR per user or per workspace, who it is for, what it includes, its key',
            'The most chosen plan marked',
            'The VAT line: «Prices exclude 15% VAT» or «VAT included»',
            'A feature comparison table across plans',
            'Billing questions: trial, cancelling, changing plans, the tax invoice',
            '«Talk to sales» for the enterprise plan'
          ]
        ),
        states: both(
          [
            ['سنوي', 'كل الأسعار تتغير معًا، ويظهر السعر الشهري المكافئ والمبلغ الذي يُدفع مرة في السنة.'],
            ['داخل الحساب', 'تظهر باقة المساحة الحالية بعلامة «باقتك»، وزر الباقة الأعلى «رقِّ» والأدنى «انتقل».']
          ],
          [
            ['Yearly', 'All prices change together, showing the monthly equivalent and the amount paid once a year.'],
            [
              'Signed in',
              'The workspace’s current plan shows «Your plan»; a higher plan’s key says «Upgrade», a lower one «Switch».'
            ]
          ]
        ),
        acceptance: both(
          [
            'مبدّل شهري/سنوي يغيّر كل الأسعار دون إعادة تحميل، والسعر السنوي = الشهري × 12 ناقص الخصم المعلن.',
            'كل سعر يذكر الريال وهل الضريبة مشمولة.'
          ],
          [
            'The monthly/yearly switch changes every price without a reload, and the yearly price is monthly × 12 less the stated discount.',
            'Every price names SAR and whether VAT is included.'
          ]
        )
      }),
      screen('signup', {
        required: true,
        preview: 'form',
        name: both('إنشاء حساب وبدء التجربة', 'Sign up and start the trial'),
        purpose: both(
          'ينشئ الزائر حسابه ومساحة فريقه ويبدأ التجربة في أقل من دقيقتين، دون بطاقة.',
          'The visitor creates an account and a team workspace and starts the trial in under two minutes, without a card.'
        ),
        sections: both(
          [
            'شريط خطوات يمكن الرجوع فيه: الحساب، العمل، التفضيلات، المراجعة',
            'الحساب: الاسم، بريد العمل، كلمة مرور بمقياس قوة، أو التسجيل بحساب Google أو Microsoft',
            'العمل: اسم الشركة (يصبح اسم المساحة)، حجم الفريق، الجوال 05xxxxxxxx (اختياري)',
            'التفضيلات: ما يهمه من المنتج، والباقة التي يجرّبها (المتقدمة مختارة)',
            'المراجعة مع «تعديل» لكل جزء، والموافقة على الشروط والخصوصية',
            'النجاح: «أرسلنا رابط التأكيد» وزر الدخول إلى المساحة'
          ],
          [
            'A step bar you can go back on: account, work, preferences, review',
            'Account: name, work email, a password with a strength meter, or sign up with Google or Microsoft',
            'Work: company name (it becomes the workspace name), team size, mobile 05xxxxxxxx (optional)',
            'Preferences: what matters to them, and the plan to try (Advanced picked)',
            'Review with «Edit» for each part, and agreeing to the terms and privacy',
            'Success: «We sent the confirmation link» and a key into the workspace'
          ]
        ),
        states: both(
          [
            ['أخطاء', 'ملخص في أعلى الخطوة يربط بكل حقل فيه خطأ، والخطأ تحت الحقل.'],
            ['بريد مستخدم', '«لهذا البريد حساب» مع رابط الدخول، دون مسح ما كُتب.'],
            ['جارٍ الإنشاء', 'الزر مشغول، ولا تُنشأ مساحتان بضغطتين.']
          ],
          [
            [
              'Errors',
              'A summary at the top of the step links to each field with a problem; the error sits under the field.'
            ],
            ['Email taken', '«This email already has an account» with a sign-in link, keeping what was typed.'],
            ['Creating', 'The key is busy, and two presses never make two workspaces.']
          ]
        ),
        acceptance: both(
          ['لا يُطلب رقم بطاقة لبدء التجربة.', 'ما كُتب يبقى عند الرجوع خطوة أو إعادة تحميل الصفحة، عدا كلمة المرور.'],
          [
            'No card number is asked to start the trial.',
            'What was typed stays when going back a step or reloading the page, except the password.'
          ]
        )
      }),
      screen('signin', {
        required: true,
        preview: 'account',
        variants: { element: 'account', part: 'layout', values: ACCOUNT },
        name: both('الدخول', 'Sign in'),
        purpose: both(
          'يعيد المستخدم إلى مساحته بأمان، ويستعيد كلمة المرور دون التواصل مع الدعم.',
          'Gets the user back into their workspace safely, and resets a password without contacting support.'
        ),
        sections: both(
          [
            'الدخول بالطريقة التي في الهوية (كلمة مرور، رمز للجوال، أو رابط بالبريد)',
            'الدخول بحساب Google أو Microsoft، والدخول الموحّد للمؤسسات إن كان مفعّلًا',
            'نسيت كلمة المرور',
            'التحقق بخطوتين لمن فعّله',
            'اختيار المساحة لمن ينتمي إلى أكثر من مساحة'
          ],
          [
            'Sign in the identity’s way (password, a code to the phone, or an email link)',
            'Sign in with Google or Microsoft, and single sign-on for enterprise when on',
            'Forgot password',
            'Two-step verification for those who turned it on',
            'Choosing a workspace for someone in more than one'
          ]
        ),
        states: both(
          [
            ['خطأ', 'رسالة واحدة لا تكشف أيهما الخطأ، وبعد 5 محاولات انتظار قصير بعدّاد.'],
            ['رمز التحقق', 'ستة مربعات، ولصق الرمز يملؤها، و«استخدم رمزًا احتياطيًا».']
          ],
          [
            ['Error', 'One message that does not say which was wrong; after 5 tries a short wait with a countdown.'],
            ['Code', 'Six boxes; pasting fills them; «Use a backup code».']
          ]
        ),
        acceptance: both(
          [
            'بعد الدخول يصل المستخدم إلى الرابط الذي طلبه قبل الدخول.',
            'رابط استعادة كلمة المرور يعمل مرة واحدة وينتهي بعد ساعة.'
          ],
          [
            'After signing in, the user lands on the link they asked for before signing in.',
            'The password reset link works once and ends after an hour.'
          ]
        )
      }),
      screen('onboarding', {
        name: both('البداية في المساحة', 'First run in the workspace'),
        purpose: both(
          'توصل الفريق الجديد إلى أول نتيجة حقيقية في المنتج، بدل صفحة فارغة.',
          'Gets a new team to its first real result in the product, instead of an empty page.'
        ),
        sections: both(
          [
            'ترحيب باسم المستخدم، وما بقي من أيام التجربة',
            'قائمة بداية من 3 إلى 5 مهام بعلامة إنجاز: أكمل ملفك، ادعُ زميلًا، أضف أول عنصر، اربط أداة',
            'دعوة الزملاء بالبريد دفعة واحدة أو برابط',
            'استيراد من ملف CSV أو Excel بمعاينة وربط الأعمدة',
            '«ابدأ ببيانات تجريبية» تُحذف بضغطة',
            'إخفاء القائمة، وتعود من قائمة المساعدة'
          ],
          [
            'A welcome by the user’s name, and the trial days left',
            'A start checklist of 3 to 5 tasks with ticks: finish your profile, invite a teammate, add the first item, connect a tool',
            'Invite teammates by email in one go, or with a link',
            'Import from a CSV or Excel file, with a preview and column matching',
            '«Start with sample data», removable in one click',
            'Hide the checklist; it comes back from the help menu'
          ]
        ),
        states: both(
          [
            ['فارغ', 'كل قائمة فارغة تشرح ما يُوضع فيها، ومعها زر الإضافة الأول.'],
            ['استيراد فيه أخطاء', 'الصفوف السليمة تُستورد، والخاطئة تعود في ملف يُنزَّل مع سبب كل صف.']
          ],
          [
            ['Empty', 'Every empty list explains what goes in it, with its first add key.'],
            ['Import with errors', 'Good rows go in; bad rows come back in a downloadable file with each row’s reason.']
          ]
        ),
        acceptance: both(
          [
            'كل مهمة في القائمة تُعلَّم منجزة وحدها حين يتمّها المستخدم في أي مكان.',
            'البيانات التجريبية تحمل علامة «تجريبي» وتُحذف كلها بضغطة دون أن تمس بيانات المستخدم.'
          ],
          [
            'Each checklist task ticks itself when the user does it anywhere.',
            'Sample data carries a «Sample» tag and goes in one click without touching the user’s own data.'
          ]
        )
      }),
      screen('appShell', {
        name: both('إطار التطبيق', 'The app frame'),
        purpose: both(
          'الإطار الثابت حول المنتج بعد الدخول: التنقل، والمساحة، والتنبيهات، وحالة الاشتراك.',
          'The frame around the product after sign-in: navigation, workspace, alerts and the subscription’s state.'
        ),
        sections: both(
          [
            'قائمة جانبية تُطوى: أقسام المنتج، ثم الإعدادات',
            'مبدّل المساحات لمن له أكثر من مساحة',
            'شريط حالة الاشتراك عند الحاجة: أيام التجربة الباقية، أو تعثّر الدفع',
            'بحث وأوامر بـ Ctrl/⌘ + K',
            'التنبيهات وقائمة الحساب: الملف، الإعدادات، المساعدة، الخروج'
          ],
          [
            'A side menu that folds: the product’s sections, then settings',
            'A workspace switcher for someone with more than one',
            'A subscription bar when needed: trial days left, or a failed payment',
            'Search and commands with Ctrl/⌘ + K',
            'Alerts and the account menu: profile, settings, help, sign out'
          ]
        ),
        states: both(
          [
            ['انتهت التجربة', 'المنتج للقراءة فقط مع زر «اختر باقة»، ولا يُحذف شيء.'],
            ['غير متصل', 'شريط «انقطع الاتصال»، والتعديلات تنتظر ثم تُرسل حين يعود.']
          ],
          [
            ['Trial ended', 'The product is read-only with a «Choose a plan» key; nothing is deleted.'],
            ['Offline', 'An «Offline» bar; edits wait and go out when it returns.']
          ]
        ),
        acceptance: both(
          [
            'شريط تعثّر الدفع يظهر للمالك ومن له صلاحية الفوترة، وبقية الأعضاء يرون «تواصل مع مالك المساحة».',
            'كل عناصر القائمة تُبلغ بلوحة المفاتيح، والقسم الحالي معلَّم.'
          ],
          [
            'The failed-payment bar shows to the owner and billing admins; other members see «Contact the workspace owner».',
            'Every menu item is reachable by keyboard, and the current section is marked.'
          ]
        )
      }),
      screen('checkout', {
        required: true,
        name: both('تغيير الباقة والدفع', 'Change plan and pay'),
        purpose: both(
          'يرقّي العميل أو يغيّر باقته ويعرف ما سيُخصم اليوم وفي كل تجديد قبل أن يضغط.',
          'The customer upgrades or changes plan and sees what is charged today and at each renewal before pressing.'
        ),
        sections: both(
          [
            'الباقة والفترة (شهري/سنوي) وعدد المقاعد بزرّي + و −',
            'بيانات الفوترة: اسم المنشأة، الرقم الضريبي (15 رقمًا، اختياري للأفراد)، العنوان الوطني',
            'الدفع: بطاقة (مدى، فيزا، ماستركارد) أو Apple Pay، تُحفظ لدى بوابة الدفع للتجديد',
            'الملخص: سعر الباقة، رصيد الأيام الباقية (التناسب)، الضريبة 15%، المستحق اليوم، والتجديد القادم بتاريخه ومبلغه',
            'حقل كود الخصم إن كان مفعّلًا',
            '«ادفع واشترك» أو «أكّد التغيير»'
          ],
          [
            'Plan, period (monthly/yearly) and the number of seats with + and − keys',
            'Billing details: business name, VAT number (15 digits, optional for individuals), national address',
            'Payment: card (mada, Visa, Mastercard) or Apple Pay, kept at the payment gateway for renewals',
            'Summary: plan price, the credit for days left (proration), 15% VAT, due today, and the next renewal with its date and amount',
            'The promo code field when on',
            '«Pay and subscribe» or «Confirm the change»'
          ]
        ),
        states: both(
          [
            ['ترقية', 'تُطبَّق فورًا، ويُخصم الفرق عن الأيام الباقية فقط.'],
            ['تخفيض', 'يُطبَّق في نهاية الفترة المدفوعة، ويظهر «تنتقل إلى {plan} في {date}» مع «تراجع».'],
            ['جارٍ الدفع', 'الزر مشغول، وتحقق البنك (3-D Secure) في نافذة، ولا يُخصم المبلغ مرتين.']
          ],
          [
            ['Upgrade', 'Applies at once; only the difference for the days left is charged.'],
            ['Downgrade', 'Applies at the end of the paid period, showing «You move to {plan} on {date}» with «Undo».'],
            ['Paying', 'The key is busy, the bank check (3-D Secure) opens in a window, and nothing is charged twice.']
          ]
        ),
        acceptance: both(
          [
            'المستحق اليوم في الملخص يساوي ما يُخصم فعلًا، بالهللة.',
            'لا يقل عدد المقاعد عن عدد الأعضاء الحاليين، ويظهر «أزل أعضاء أولًا».'
          ],
          [
            'The «due today» amount in the summary equals what is actually charged, to the halala.',
            'Seats cannot go below the current member count; it says «Remove members first».'
          ]
        )
      }),
      screen('billing', {
        required: true,
        preview: 'dashboard',
        name: both('الفوترة والاشتراك', 'Billing and subscription'),
        purpose: both(
          'يرى المالك باقته وتجديدها وطريقة دفعه وفواتيره، ويغيّرها أو يلغي من مكان واحد.',
          'The owner sees the plan, its renewal, the payment method and the invoices, and changes or cancels from one place.'
        ),
        sections: both(
          [
            'الباقة الحالية: الاسم، السعر، الفترة، تاريخ التجديد، «غيّر الباقة»',
            'الاستخدام: المقاعد المستخدمة من المدفوعة، وحدود الباقة بأشرطة',
            'طريقة الدفع: نوع البطاقة وآخر 4 أرقام وتاريخ الانتهاء، «حدّث البطاقة»',
            'بيانات الفوترة: اسم المنشأة، الرقم الضريبي، العنوان، البريد الذي تصله الفواتير',
            'جدول الفواتير: الرقم، التاريخ، المبلغ، الحالة (مدفوعة، مستحقة، فشلت)، تنزيل PDF',
            '«إلغاء الاشتراك» بسؤال عن السبب وعرض بديل'
          ],
          [
            'Current plan: name, price, period, renewal date, «Change plan»',
            'Usage: seats used of those paid for, and the plan’s limits as bars',
            'Payment method: card brand, last 4 digits and expiry, «Update card»',
            'Billing details: business name, VAT number, address, the email invoices go to',
            'Invoices table: number, date, amount, status (paid, due, failed), PDF download',
            '«Cancel subscription» with a reason question and an alternative offer'
          ]
        ),
        states: both(
          [
            [
              'تعثّر الدفع',
              'شريط أحمر: «لم ننجح في تحصيل {amount}، نعيد المحاولة في {date}»، وزر تحديث البطاقة، ومهلة 7 أيام قبل التجميد.'
            ],
            ['ملغى', '«ينتهي الاشتراك في {date}» مع «أعد التفعيل»، والمنتج يعمل حتى ذلك اليوم.'],
            ['لا صلاحية', 'العضو بلا صلاحية فوترة لا يرى الصفحة ولا رابطها.']
          ],
          [
            [
              'Payment failed',
              'A red bar: «We could not collect {amount}; we try again on {date}», an update-card key, and 7 days of grace before the account freezes.'
            ],
            ['Cancelled', '«Your subscription ends on {date}» with «Reactivate»; the product works until that day.'],
            ['No access', 'A member without the billing permission sees neither the page nor its link.']
          ]
        ),
        acceptance: both(
          [
            'الإلغاء لا يحذف البيانات: تبقى للتصدير 30 يومًا بعد نهاية الفترة.',
            'تحديث البطاقة أثناء التعثّر يعيد محاولة التحصيل فورًا، ويختفي الشريط عند النجاح.'
          ],
          [
            'Cancelling deletes no data: it stays exportable for 30 days after the period ends.',
            'Updating the card during a failure retries the charge at once, and the bar goes on success.'
          ]
        )
      }),
      screen('invoice', {
        name: both('الفاتورة الضريبية', 'Tax invoice'),
        purpose: both(
          'فاتورة كل تحصيل كما تطلبها الفوترة الإلكترونية (فاتورة)، يحفظها العميل ويرسلها لمحاسبه.',
          'The invoice for each charge as e-invoicing (FATOORA) requires, for the customer to keep and send to their accountant.'
        ),
        sections: both(
          [
            'العنوان: «فاتورة ضريبية» للمنشأة التي لها رقم ضريبي، و«فاتورة ضريبية مبسطة» لغيرها',
            'البائع: الاسم والرقم الضريبي والعنوان؛ والمشتري: الاسم والرقم الضريبي والعنوان الوطني إن وُجد',
            'الرقم التسلسلي وتاريخ الإصدار ووقته',
            'البنود: الباقة والفترة وعدد المقاعد وسعر الوحدة، وبند التناسب إن وُجد',
            'المجموع قبل الضريبة، الضريبة 15%، الإجمالي بالريال',
            'رمز QR بالبيانات المطلوبة، و«نزّل PDF» و«أرسل بالبريد»'
          ],
          [
            'Title: «Tax invoice» for a business with a VAT number, «Simplified tax invoice» for others',
            'Seller: name, VAT number and address; buyer: name, VAT number and national address when given',
            'Serial number, and issue date and time',
            'Lines: plan, period, seats and unit price, and a proration line when there is one',
            'Total before VAT, 15% VAT, total in SAR',
            'A QR code with the required data, and «Download PDF» and «Email it»'
          ]
        ),
        states: both(
          [
            ['إشعار دائن', 'الاسترداد أو الخصم يُصدر إشعارًا دائنًا يشير إلى رقم الفاتورة الأصلية، ولا تُعدَّل الفاتورة.'],
            ['مستحقة', 'تظهر «غير مدفوعة» وزر «ادفع الآن».']
          ],
          [
            [
              'Credit note',
              'A refund or a credit issues a credit note that points to the original invoice; the invoice itself is never edited.'
            ],
            ['Due', 'Shows «Unpaid» and a «Pay now» key.']
          ]
        ),
        acceptance: both(
          [
            'الضريبة 15% من المجموع قبل الضريبة مقرّبة إلى أقرب هللة، والإجمالي = المجموع + الضريبة.',
            'تغيير بيانات الفوترة لاحقًا لا يغيّر الفواتير الصادرة قبله.'
          ],
          [
            'VAT is 15% of the total before VAT rounded to the halala, and the total = subtotal + VAT.',
            'Changing the billing details later does not change invoices already issued.'
          ]
        )
      }),
      screen('team', {
        preview: 'dashboard',
        name: both('الفريق والأدوار', 'Team and roles'),
        purpose: both(
          'يدعو المدير الزملاء ويحدد ما يستطيع كل واحد فعله، ويعرف كم مقعدًا بقي.',
          'The admin invites teammates, sets what each one can do, and knows how many seats are left.'
        ),
        sections: both(
          [
            'عدّاد المقاعد: «{used} من {seats} مقعد» و«أضف مقاعد»',
            'جدول الأعضاء: الاسم، البريد، الدور، آخر نشاط، الحالة (نشط، بانتظار القبول)',
            'الدعوة: بريد واحد أو عدة عناوين مفصولة بفواصل، والدور',
            'تغيير الدور من قائمة: مالك، مدير، عضو، مشاهد',
            'إعادة إرسال الدعوة أو إلغاؤها، وإزالة عضو',
            'جدول الصلاحيات: ماذا يستطيع كل دور',
            'البحث والتصفية بالدور، وتحديد عدة أعضاء لتغيير الدور أو الإزالة'
          ],
          [
            'Seat counter: «{used} of {seats} seats» and «Add seats»',
            'Members table: name, email, role, last active, status (active, invite pending)',
            'Invite: one email or several separated by commas, and the role',
            'Changing the role from a list: owner, admin, member, viewer',
            'Resend or revoke an invite, and remove a member',
            'A permissions table: what each role can do',
            'Search, filter by role, and pick several members to change the role or remove'
          ]
        ),
        states: both(
          [
            ['لا مقاعد', 'الدعوة تعرض «أضف مقعدًا بـ {price} لبقية الفترة» قبل الإرسال.'],
            ['أنت وحدك', 'رسالة الفراغ مع «ادعُ أول زميل».'],
            ['أُزيل', '«أُزيل {name}» مع «تراجع» لبضع ثوانٍ، ومقعده يبقى مدفوعًا حتى نهاية الفترة.']
          ],
          [
            ['No seats left', 'Inviting shows «Add a seat for {price} for the rest of the period» before sending.'],
            ['Just you', 'The empty message with «Invite your first teammate».'],
            ['Removed', '«{name} removed» with «Undo» for a few seconds; the seat stays paid until the period ends.']
          ]
        ),
        acceptance: both(
          [
            'لا تخلو المساحة من مالك: المالك الوحيد لا يُزال ولا يُخفَّض دوره قبل نقل الملكية.',
            'الدعوة تنتهي بعد 7 أيام، ويُرفض قبولها ببريد غير البريد المدعو.'
          ],
          [
            'A workspace is never left without an owner: the only owner cannot be removed or lowered before ownership is handed over.',
            'An invite ends after 7 days, and accepting it with an email other than the invited one is refused.'
          ]
        )
      }),
      screen('settings', {
        name: both('الإعدادات والأمان', 'Settings and security'),
        purpose: both(
          'يضبط المستخدم ملفه وأمان حسابه، ويضبط المالك المساحة وبياناتها.',
          'The user sets their profile and account security; the owner sets the workspace and its data.'
        ),
        sections: both(
          [
            'الملف: الاسم، الصورة، اللغة، المنطقة الزمنية (الرياض افتراضيًا)',
            'الأمان: تغيير كلمة المرور، التحقق بخطوتين، الأجهزة المتصلة مع «اخرج من كل الأجهزة»',
            'الإشعارات: بالبريد وداخل التطبيق لكل نوع',
            'المساحة: الاسم، الشعار، الرابط الفرعي، أول أيام الأسبوع (الأحد)',
            'سجل النشاط: من فعل ماذا ومتى، بالتصفية والتصدير إلى CSV',
            'البيانات: تصدير كل بيانات المساحة، ونقل الملكية، وحذف المساحة بكتابة اسمها'
          ],
          [
            'Profile: name, picture, language, time zone (Riyadh by default)',
            'Security: change password, two-step verification, signed-in devices with «Sign out everywhere»',
            'Notifications: by email and in the app, for each kind',
            'Workspace: name, logo, subdomain, first day of the week (Sunday)',
            'Activity log: who did what and when, with filters and CSV export',
            'Data: export all workspace data, hand over ownership, and delete the workspace by typing its name'
          ]
        ),
        states: both(
          [
            ['حفظ', 'رسالة نجاح قصيرة، أو خطأ عند الحقل وما كُتب باقٍ.'],
            ['حذف المساحة', 'يُطلب اسم المساحة وكلمة المرور، وتبقى قابلة للاستعادة 30 يومًا ثم تُحذف نهائيًا.']
          ],
          [
            ['Saving', 'A short success message, or an error at the field keeping what was typed.'],
            [
              'Deleting the workspace',
              'Asks for the workspace’s name and the password; it stays restorable for 30 days, then goes for good.'
            ]
          ]
        ),
        acceptance: both(
          [
            'تفعيل التحقق بخطوتين يعطي 10 رموز احتياطية تُنزَّل أو تُنسخ قبل الإنهاء.',
            'يصل رابط التصدير بالبريد خلال دقائق، وفيه ملف CSV لكل نوع من البيانات.'
          ],
          [
            'Turning on two-step verification gives 10 backup codes to download or copy before finishing.',
            'The export link arrives by email within minutes, with a CSV file for each kind of data.'
          ]
        )
      })
    ],
    features: [
      [
        'trial',
        true,
        both('تجربة مجانية', 'Free trial'),
        both(
          '14 يومًا على الباقة المتقدمة دون بطاقة، وتذكير بالبريد قبل نهايتها بثلاثة أيام وبيوم، وعند نهايتها تنتقل المساحة إلى الباقة المجانية أو تصبح للقراءة فقط، دون أي خصم تلقائي.',
          '14 days on the Advanced plan without a card; an email reminder 3 days and 1 day before the end; at the end the workspace drops to the free plan or becomes read-only, and nothing is charged by itself.'
        )
      ],
      [
        'yearly',
        true,
        both('الدفع السنوي', 'Yearly billing'),
        both(
          'مبدّل شهري/سنوي في الأسعار والدفع، والسنوي بخصم 20% يُدفع مرة واحدة.',
          'A monthly/yearly switch on pricing and checkout; yearly is 20% off, paid once.'
        )
      ],
      [
        'seats',
        true,
        both('التسعير بالمقاعد', 'Per-seat pricing'),
        both(
          'السعر لكل عضو؛ إضافة عضو تضيف مقعدًا يُحسب بالتناسب لبقية الفترة، والإزالة تخفّض المقاعد في التجديد التالي.',
          'The price is per member; adding one adds a seat charged pro rata for the rest of the period, and removing one lowers the seats at the next renewal.'
        )
      ],
      [
        'dunning',
        true,
        both('متابعة الدفع المتعثّر', 'Failed payment recovery'),
        both(
          'إعادة محاولة التحصيل بعد 1 و3 و7 أيام مع بريد في كل مرة، ومهلة 7 أيام بشريط تنبيه، ثم تصبح المساحة للقراءة فقط دون حذف شيء.',
          'The charge is retried after 1, 3 and 7 days with an email each time; 7 days of grace with a warning bar, then the workspace becomes read-only, with nothing deleted.'
        )
      ],
      [
        'taxInvoice',
        true,
        both('الفاتورة الضريبية وضريبة 15%', 'Tax invoices and 15% VAT'),
        both(
          'الضريبة 15% سطر في الدفع والفاتورة، وفواتير إلكترونية متوافقة مع هيئة الزكاة والضريبة والجمارك: فاتورة ضريبية للمنشأة ذات الرقم الضريبي، ومبسطة برمز QR لغيرها.',
          '15% VAT as a line in checkout and on the invoice, and e-invoices that meet ZATCA rules: a tax invoice for a business with a VAT number, a simplified one with a QR code for others.'
        )
      ],
      [
        'roles',
        true,
        both('الأدوار والصلاحيات', 'Roles and permissions'),
        both(
          'أربعة أدوار: مالك، مدير، عضو، مشاهد، وصلاحية فوترة تُمنح لمدير؛ ما لا يملكه الدور يُخفى من الواجهة ويرفضه الخادم أيضًا.',
          'Four roles: owner, admin, member, viewer, and a billing permission given to an admin; what a role may not do is hidden in the interface and refused by the server too.'
        )
      ],
      [
        'twoFactor',
        true,
        both('التحقق بخطوتين', 'Two-step verification'),
        both(
          'رمز من تطبيق مصادقة أو رسالة إلى الجوال، ورموز احتياطية، ويستطيع المالك فرضه على كل الأعضاء.',
          'A code from an authenticator app or a text to the phone, backup codes, and the owner can require it for all members.'
        )
      ],
      [
        'auditLog',
        true,
        both('سجل النشاط', 'Activity log'),
        both(
          'كل تغيير في الأعضاء والأدوار والباقة والدفع والإعدادات يُسجَّل بمن وماذا ومتى ومن أي عنوان، ولا يُعدَّل ولا يُحذف.',
          'Every change to members, roles, plan, payment and settings is logged with who, what, when and from which address; it is never edited or deleted.'
        )
      ],
      [
        'promoCode',
        false,
        both('أكواد الخصم', 'Promo codes'),
        both(
          'حقل كود في الدفع، كود واحد لكل اشتراك، يحدد نسبة الخصم وعدد الأشهر التي يسري فيها.',
          'A code field at checkout, one code per subscription, setting the percent off and how many months it lasts.'
        )
      ],
      [
        'sso',
        false,
        both('الدخول الموحّد للمؤسسات', 'Enterprise single sign-on'),
        both(
          'الدخول عبر مزوّد هوية الشركة (SAML أو Google Workspace أو Microsoft Entra) في باقة المؤسسات، وينشأ العضو تلقائيًا عند أول دخول.',
          'Sign-in through the company’s identity provider (SAML, Google Workspace or Microsoft Entra) on the enterprise plan, creating the member on first sign-in.'
        )
      ]
    ],
    data: [
      [
        'workspaces',
        null,
        both('المساحات', 'Workspaces'),
        both(
          'الاسم، الشعار، الرابط الفرعي، المالك، المنطقة الزمنية، اللغة، تاريخ الإنشاء، الحالة (تجربة، نشطة، متعثرة، للقراءة فقط، ملغاة، بانتظار الحذف)',
          'Name, logo, subdomain, owner, time zone, language, created date, status (trial, active, past due, read-only, cancelled, pending deletion)'
        )
      ],
      [
        'members',
        null,
        both('الأعضاء والدعوات', 'Members and invites'),
        both(
          'الاسم، البريد، الجوال (اختياري)، الدور، صلاحية الفوترة، آخر نشاط، الحالة؛ والدعوة: البريد، الدور، من دعا، تاريخ الانتهاء. بيانات شخصية تُحفظ وفق نظام حماية البيانات الشخصية، وتُصدَّر أو تُحذف بطلب صاحبها',
          'Name, email, mobile (optional), role, billing permission, last active, status; an invite: email, role, who invited, end date. Personal data kept under the PDPL, exported or deleted when its owner asks'
        )
      ],
      [
        'plans',
        null,
        both('الباقات', 'Plans'),
        both(
          'الاسم بالعربية والإنجليزية، السعر الشهري والسنوي بالريال، لكل مقعد أو ثابت، الحدود (المقاعد، المشاريع، التخزين)، المزايا، ظاهرة أو مخفية',
          'Name in Arabic and English, monthly and yearly price in SAR, per seat or flat, limits (seats, projects, storage), features, shown or hidden'
        )
      ],
      [
        'subscriptions',
        null,
        both('الاشتراكات', 'Subscriptions'),
        both(
          'المساحة، الباقة، الفترة، المقاعد، بداية الفترة ونهايتها، نهاية التجربة، تغيير مجدول (الباقة والتاريخ)، رمز طريقة الدفع لدى البوابة (لا رقم البطاقة)، الحالة، محاولات التحصيل، كود الخصم',
          'Workspace, plan, period, seats, period start and end, trial end, a scheduled change (plan and date), the payment method’s token at the gateway (never the card number), status, charge attempts, promo code'
        )
      ],
      [
        'invoices',
        null,
        both('الفواتير والإشعارات الدائنة', 'Invoices and credit notes'),
        both(
          'الرقم التسلسلي، النوع (ضريبية، مبسطة، إشعار دائن)، المساحة، بيانات المشتري (الاسم، الرقم الضريبي، العنوان الوطني)، البنود، المجموع قبل الضريبة، الضريبة، الإجمالي، الحالة، تاريخ الإصدار، رمز QR، والفاتورة الأصلية للإشعار الدائن',
          'Serial number, type (tax, simplified, credit note), workspace, buyer details (name, VAT number, national address), lines, subtotal, VAT, total, status, issue date, QR code, and the original invoice of a credit note'
        )
      ],
      [
        'auditEvents',
        'auditLog',
        both('سجل النشاط', 'Activity log'),
        both(
          'من (العضو)، ماذا (نوع الحدث)، على ماذا، القيمة قبل وبعد، الوقت، عنوان IP والجهاز',
          'Who (member), what (event type), on what, the value before and after, time, IP address and device'
        )
      ]
    ],
    nav: both(
      [
        'صفحات التسويق برأس واحد: الشعار، المزايا، الأسعار، آراء العملاء، الأسئلة، «دخول» و«جرّبه مجانًا».',
        'المسار الرئيسي: الرئيسية ← الأسعار ← إنشاء حساب ← البداية في المساحة ← المنتج؛ ثم الفوترة ← تغيير الباقة والدفع.',
        'داخل الحساب: قائمة جانبية للمنتج، والإعدادات في آخرها بأقسامها: الملف، الأمان، المساحة، الفريق، الفوترة، سجل النشاط.',
        'الفوترة لا تظهر إلا للمالك ومن له صلاحيتها، وتعديل الفريق للمالك والمدير؛ والرابط المباشر يعرض «لا صلاحية لك».'
      ],
      [
        'The marketing pages share one header: logo, features, pricing, customers, questions, «Sign in» and «Try it free».',
        'The main path: home → pricing → sign up → first run → the product; then billing → change plan and pay.',
        'Signed in: a side menu for the product, with settings at its end and its parts: profile, security, workspace, team, billing, activity log.',
        'Billing shows only to the owner and those with the billing permission, and changing the team only to owners and admins; a direct link shows «You do not have access».'
      ]
    ),
    copy: [
      [
        'trialLeft',
        'trial',
        both(
          'باقي على تجربتك {n} يوم. اختر باقة لتستمر دون انقطاع.',
          '{n} days left in your trial. Choose a plan to carry on without a break.'
        )
      ],
      [
        'trialEnded',
        'trial',
        both(
          'انتهت تجربتك. بياناتك محفوظة، اختر باقة لتكمل.',
          'Your trial has ended. Your data is safe; choose a plan to carry on.'
        )
      ],
      [
        'emailTaken',
        null,
        both('لهذا البريد حساب. سجّل الدخول بدلًا من ذلك.', 'This email already has an account. Sign in instead.')
      ],
      ['phone', null, both('اكتب رقم الجوال بصيغة 05xxxxxxxx.', 'Enter the mobile number as 05xxxxxxxx.')],
      [
        'vatNumber',
        'taxInvoice',
        both('الرقم الضريبي 15 رقمًا يبدأ بـ 3 وينتهي بـ 3.', 'The VAT number is 15 digits, starting and ending with 3.')
      ],
      [
        'upgraded',
        null,
        both(
          'رُقّيت باقتك إلى {plan}، وخُصم {amount} عن الأيام الباقية.',
          'Your plan is now {plan}; {amount} was charged for the days left.'
        )
      ],
      [
        'downgradeScheduled',
        null,
        both(
          'تنتقل إلى {plan} في {date}، وحتى ذلك اليوم تبقى مزايا باقتك الحالية.',
          'You move to {plan} on {date}; until then you keep your current plan’s features.'
        )
      ],
      [
        'payFailed',
        'dunning',
        both(
          'لم ننجح في تحصيل {amount}. حدّث بطاقتك قبل {date} كي لا تتوقف المساحة.',
          'We could not collect {amount}. Update your card before {date} so the workspace does not pause.'
        )
      ],
      [
        'readOnly',
        'dunning',
        both(
          'المساحة للقراءة فقط حتى يتم الدفع. لم يُحذف شيء.',
          'The workspace is read-only until payment. Nothing has been deleted.'
        )
      ],
      [
        'cancelConfirm',
        null,
        both(
          'إلغاء الاشتراك؟ تبقى باقتك حتى {date}، وبياناتك متاحة للتصدير 30 يومًا بعدها.',
          'Cancel the subscription? Your plan stays until {date}, and your data stays exportable for 30 days after.'
        )
      ],
      [
        'cancelled',
        null,
        both(
          'أُلغي الاشتراك. ينتهي في {date}، وتستطيع إعادة تفعيله قبل ذلك.',
          'Subscription cancelled. It ends on {date}, and you can reactivate it before then.'
        )
      ],
      ['inviteSent', null, both('أُرسلت الدعوة إلى {email}.', 'Invite sent to {email}.')],
      [
        'noSeats',
        'seats',
        both(
          'لا مقاعد متاحة. أضف مقعدًا بـ {price} لبقية الفترة؟',
          'No seats left. Add a seat for {price} for the rest of the period?'
        )
      ],
      ['memberRemoved', null, both('أُزيل {name} من المساحة.', '{name} removed from the workspace.')],
      ['undo', null, both('تراجع', 'Undo')],
      [
        'noAccess',
        null,
        both(
          'لا صلاحية لك على هذه الصفحة. تواصل مع مالك المساحة.',
          'You do not have access to this page. Contact the workspace owner.'
        )
      ],
      [
        'offline',
        null,
        both(
          'انقطع الاتصال. تعديلاتك محفوظة وتُرسل حين يعود.',
          'You are offline. Your edits are kept and go out when it is back.'
        )
      ]
    ],
    // What the files say when a screen is not wanted (js/core/blueprints.js, fitTo).
    fit: {
      left: {
        onboarding: [['nav 1', ' → first run', '']],
        appShell: [['nav 2']],
        settings: [
          [
            'nav 2',
            ', with settings at its end and its parts: profile, security, workspace, team, billing, activity log',
            ''
          ],
          ['appShell s0', ', then settings', ''],
          ['appShell s4', ', settings', '']
        ],
        team: [
          ['nav 2', ', team', ''],
          ['nav 3', ', and changing the team only to owners and admins', ''],
          ['copy inviteSent'],
          ['copy noSeats'],
          ['copy memberRemoved']
        ]
      }
    }
  };
});
