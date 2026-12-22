/*
 * Preview scenes «account» and «account-mobile» (add-ons batch 3, account screens): the sign-in, sign-up and account
 * pages of a subscription service, as the identity's account screens say (ctx.account: layout, method, providers,
 * sign-up form). Browser: window.Hawiya.scenes.account (a web page) and window.Hawiya.scenes['account-mobile'] (the
 * same screens in a phone, ctx.app: the app shell's platform, an iPhone with the kit's .ios-* blocks by default). Both
 * draw the same screens with the same builders; only the frame around them differs. In the phone the example follows
 * the identity's app shell (add-ons batch 6, part C): its navigation, header, sheets, swipe (an invoice's actions:
 * download, email it, by a swipe or «⋯»), refresh (the plan pulled down, or its «Refresh» key) and haptics; on Android
 * a Material 3 app (the top app bar, the navigation bar, bottom sheets, snackbars), in the unified look the identity's
 * own shapes in the iPhone.
 *
 * The screens, each reached inside the example:
 *   1 Sign in     the layout's arrangement (a centred card, a brand half and a form half that stack on a phone, a plain
 *                 page, a phone-first card, one question per step with a progress line); the method's field (email
 *                 and password, a phone number for a code, or an email for a sign-in link); errors next to the field;
 *                 show and hide the password; «remember me»; «forgot your password?»; the outside sign-in buttons
 *                 (Google and Apple in their own colours, Nafath with its words and a neutral fingerprint).
 *   2 Sign up     short (name and phone or email) or full (and a password with a strength meter, its confirmation and
 *                 the terms checkbox with a link that opens them).
 *   3 Forgot      an email or phone, then a success alert that never says whether the account exists, and a resend
 *                 key that waits for its countdown.
 *   4 Code        six boxes that move on as digits come, take a pasted code and go back with Backspace; the phone
 *                 masked (ctx.tel); a resend countdown; any code but 123456 is wrong (the danger alert).
 *   5 Profile     the photo (change, remove), name, email, the phone (ctx.tel), the national address (ctx.address),
 *                 the account's language and appearance, and an email switch; «save» says so.
 *   6 Plan        the current plan and its renewal date (ctx.date), a dialog to change it with prices (ctx.money), the
 *                 payment method (a masked mada card or Apple Pay, words only), and the invoices: date, number,
 *                 amount, status and a download key, a table that is a list on a phone.
 *   7 Delete      a danger zone; the dialog says what goes and asks for a word; its key stays off until the word is
 *                 typed; then a goodbye screen.
 * Dialogs hold the focus and close with Esc (the page behind them is inert). The state, start(): signed out, on the
 * sign-in screen, nothing open.
 *
 * Sample content in both preview languages (not the tool's text). Text-only DOM, logical properties, only the
 * identity's CSS variables; the Google and Apple buttons keep the neutral colours their makers ask for (white with a
 * border; black or white), never an invented brand colour.
 */
(function (root) {
  'use strict';

  var H = (root.Hawiya = root.Hawiya || {});
  H.scenes = H.scenes || {};

  // The user's address (the national address; names in both languages) and phone, as ctx.address and ctx.tel take them.
  var ADDRESS = {
    short: 'RRRD2929',
    building: '2929',
    street: { ar: 'طريق الملك فهد', en: 'King Fahd Road' },
    district: { ar: 'حي العليا', en: 'Al Olaya' },
    city: { ar: 'الرياض', en: 'Riyadh' },
    postal: '12214',
    extra: '7788'
  };
  var PHONE = '0551234567';
  var CODE = '123456'; // the demo's right code
  var WAIT = 30; // seconds before a code or a link can be sent again
  var EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/;
  var PLANS = [29, 79, 199]; // a month, before VAT
  var RENEWS = Date.UTC(2026, 11, 28);
  var INVOICES = [
    { at: Date.UTC(2026, 10, 28), no: 'INV-2026-0112', amount: 90.85, status: 'paid' },
    { at: Date.UTC(2026, 9, 28), no: 'INV-2026-0098', amount: 90.85, status: 'paid' },
    { at: Date.UTC(2026, 8, 28), no: 'INV-2026-0085', amount: 90.85, status: 'failed' },
    { at: Date.UTC(2026, 7, 28), no: 'INV-2026-0071', amount: 33.35, status: 'paid' }
  ];

  var TEXT = {
    ar: {
      app: 'منصة الاشتراكات',
      user: { name: 'سارة العتيبي', email: 'sara@example.com' },
      top: { signin: 'تسجيل الدخول', signup: 'إنشاء حساب', signout: 'تسجيل الخروج', menu: 'أقسام الحساب' },
      sections: ['الملف الشخصي', 'الاشتراك والفواتير', 'حذف الحساب'],
      brand: {
        title: 'كل اشتراكاتك في مكان واحد',
        points: ['فواتير واضحة بالريال', 'إلغاء في أي وقت', 'دعم بالعربية على مدار الساعة']
      },
      signin: {
        title: 'مرحبًا بعودتك',
        lead: 'سجّل الدخول لتتابع اشتراكك وفواتيرك.',
        leadPhone: 'أدخل رقم جوالك ونرسل لك رمز تحقق.',
        leadLink: 'أدخل بريدك ونرسل لك رابط دخول، بلا كلمة مرور.',
        email: 'البريد الإلكتروني',
        phone: 'رقم الجوال',
        password: 'كلمة المرور',
        show: 'إظهار',
        hide: 'إخفاء',
        showLabel: 'إظهار كلمة المرور',
        hideLabel: 'إخفاء كلمة المرور',
        remember: 'تذكرني',
        forgot: 'نسيت كلمة المرور؟',
        submit: 'تسجيل الدخول',
        sendCode: 'أرسل رمز التحقق',
        sendLink: 'أرسل رابط الدخول',
        busy: 'لحظة…',
        or: 'أو',
        noAccount: 'ليس لديك حساب؟',
        create: 'أنشئ حسابًا',
        linkTitle: 'تحقق من بريدك',
        linkBody: 'إن كان البريد مسجّلًا لدينا فسيصله رابط دخول صالح لمدة 15 دقيقة.',
        openLink: 'فتحت الرابط من البريد',
        other: 'استخدم بريدًا آخر'
      },
      errors: {
        email: 'اكتب بريدًا صحيحًا، مثل name@example.com',
        phone: 'اكتب رقم جوال سعوديًا يبدأ بـ 05 ومن 10 أرقام.',
        password: 'اكتب كلمة المرور، 8 أحرف على الأقل.',
        name: 'اكتب اسمك.',
        pass2: 'كلمتا المرور غير متطابقتين.',
        terms: 'وافق على الشروط لتكمل.',
        id: 'اكتب بريدًا صحيحًا أو رقم جوال يبدأ بـ 05.'
      },
      providers: {
        google: 'المتابعة باستخدام Google',
        apple: 'المتابعة باستخدام Apple',
        nafath: 'الدخول عبر نفاذ'
      },
      via: { google: 'Google', apple: 'Apple', nafath: 'نفاذ' },
      nafath: {
        title: 'الدخول عبر نفاذ',
        body: 'افتح تطبيق نفاذ واختر هذا الرقم لتأكيد الدخول:',
        number: 'الرقم',
        ends: 'ينتهي الطلب بعد {s} ثانية.',
        confirm: 'أكّدتُ في تطبيق نفاذ',
        cancel: 'إلغاء'
      },
      signedVia: 'دخلت عبر {p}.',
      signup: {
        title: 'أنشئ حسابك',
        lead: 'دقيقة واحدة ويصير لك حساب.',
        name: 'الاسم الكامل',
        pass2: 'تأكيد كلمة المرور',
        hint: '8 أحرف على الأقل، فيها رقم وحرف.',
        strength: ['ضعيفة', 'مقبولة', 'جيدة', 'قوية'],
        strengthLabel: 'قوة كلمة المرور:',
        agree: 'أوافق على {terms}',
        terms: 'الشروط وسياسة الخصوصية',
        submit: 'إنشاء الحساب',
        have: 'لديك حساب؟',
        signin: 'سجّل الدخول',
        welcome: 'أهلًا {name}، حسابك جاهز.'
      },
      terms: {
        title: 'الشروط وسياسة الخصوصية',
        points: [
          'نحفظ بياناتك داخل المملكة ولا نبيعها لأحد.',
          'تقدر تلغي اشتراكك في أي وقت، ويبقى فعّالًا حتى نهاية مدته.',
          'تصلك الفاتورة على بريدك بعد كل دفعة.'
        ],
        close: 'إغلاق'
      },
      steps: {
        of: 'الخطوة {n} من {total}',
        next: 'التالي',
        back: 'رجوع',
        ask: {
          email: 'ما بريدك الإلكتروني؟',
          phone: 'ما رقم جوالك؟',
          password: 'اكتب كلمة المرور',
          name: 'ما اسمك؟',
          newPassword: 'اختر كلمة مرور',
          terms: 'آخر خطوة'
        }
      },
      forgot: {
        title: 'نسيت كلمة المرور؟',
        lead: 'اكتب بريدك أو رقم جوالك، ونرسل لك رابطًا لتعيين كلمة مرور جديدة.',
        field: 'البريد الإلكتروني أو رقم الجوال',
        submit: 'أرسل الرابط',
        sentTitle: 'أرسلنا رابطًا',
        sentBody: 'إن كان الحساب مسجّلًا لدينا فسيصلك رابط خلال دقائق. تحقق من الرسائل غير المرغوبة أيضًا.',
        back: 'العودة لتسجيل الدخول'
      },
      resendIn: 'إعادة الإرسال بعد {s} ثانية',
      resend: 'أعد الإرسال',
      resent: 'أرسلناه مرة أخرى.',
      otp: {
        title: 'رمز التحقق',
        lead: 'أدخل الرمز المكوّن من 6 أرقام الذي أرسلناه إلى',
        group: 'رمز التحقق',
        digit: 'الرقم {n} من 6',
        submit: 'تحقق',
        wrong: ['الرمز غير صحيح', 'تحقق من الرمز وحاول مرة أخرى.'],
        incomplete: 'أكمل الأرقام الستة.',
        demo: 'للتجربة: الرمز 123456',
        change: 'تغيير الرقم'
      },
      profile: {
        title: 'الملف الشخصي',
        lead: 'هذه البيانات تظهر في فواتيرك ورسائلنا إليك.',
        photo: 'الصورة الشخصية',
        change: 'تغيير الصورة',
        remove: 'إزالة',
        name: 'الاسم',
        email: 'البريد الإلكتروني',
        phone: 'رقم الجوال',
        verified: 'موثّق',
        address: 'العنوان الوطني',
        lang: 'لغة الحساب',
        langs: ['العربية', 'الإنجليزية'],
        theme: 'المظهر',
        themes: ['تلقائي', 'فاتح', 'داكن'],
        notify: 'رسائل التحديثات على البريد',
        save: 'حفظ التغييرات',
        saved: 'حُفظت التغييرات.',
        photoChanged: 'تغيّرت الصورة.',
        photoRemoved: 'أُزيلت الصورة.'
      },
      billing: {
        title: 'الاشتراك والفواتير',
        lead: 'باقتك وطريقة الدفع وكل فواتيرك.',
        current: 'باقتك الحالية',
        perMonth: 'شهريًا قبل الضريبة',
        renews: 'تتجدد في {date}',
        change: 'تغيير الباقة',
        plans: [
          ['الأساسية', 'مستخدم واحد وتقارير شهرية'],
          ['الاحترافية', 'حتى 5 مستخدمين وتقارير أسبوعية'],
          ['الأعمال', 'مستخدمون بلا حد ودعم مخصص']
        ],
        dialogTitle: 'اختر باقتك',
        dialogLead: 'يبدأ الفرق في السعر من الفاتورة القادمة.',
        currentTag: 'باقتك الآن',
        confirm: 'تأكيد الباقة',
        cancel: 'إلغاء',
        changed: 'صارت باقتك: {plan}.',
        payment: 'طريقة الدفع',
        methods: ['بطاقة مدى', 'Apple Pay'],
        card: 'تنتهي 08/28',
        wallet: 'من جهازك عند الدفع',
        makeDefault: 'اجعلها الافتراضية',
        isDefault: 'الافتراضية',
        invoices: 'الفواتير',
        cols: ['التاريخ', 'رقم الفاتورة', 'المبلغ', 'الحالة', 'تنزيل'],
        status: { paid: 'مدفوعة', failed: 'لم يتم الدفع' },
        download: 'تنزيل',
        downloadLabel: 'تنزيل الفاتورة {no}',
        downloading: 'بدأ تنزيل الفاتورة {no}.',
        swipe: 'أرسلها',
        emailed: 'أرسلنا الفاتورة {no} إلى بريدك.',
        synced: 'اشتراكك وفواتيرك محدّثة.'
      },
      delete: {
        title: 'حذف الحساب',
        zone: 'منطقة الخطر',
        lead: 'حذف الحساب نهائي ولا يمكن التراجع عنه.',
        open: 'حذف حسابي',
        dialogTitle: 'حذف حسابك نهائيًا؟',
        lose: 'سيُحذف معه:',
        losses: ['ملفك الشخصي وكل بياناتك', 'اشتراكك الحالي، بلا استرداد لما تبقى من مدته', 'فواتيرك وسجل مدفوعاتك'],
        type: 'للتأكيد اكتب «{word}» في الحقل:',
        word: 'حذف',
        field: 'كلمة التأكيد',
        confirm: 'احذف الحساب نهائيًا',
        cancel: 'تراجع',
        byeTitle: 'حُذف حسابك',
        byeBody: 'نأسف لرحيلك. أرسلنا تأكيد الحذف إلى بريدك.',
        again: 'العودة للبداية'
      },
      close: 'إغلاق'
    },
    en: {
      app: 'Subscriptions',
      user: { name: 'Sara Alotaibi', email: 'sara@example.com' },
      top: { signin: 'Sign in', signup: 'Create account', signout: 'Sign out', menu: 'Account sections' },
      sections: ['Profile', 'Subscription and invoices', 'Delete account'],
      brand: {
        title: 'All your subscriptions in one place',
        points: ['Clear invoices in riyals', 'Cancel at any time', 'Support around the clock']
      },
      signin: {
        title: 'Welcome back',
        lead: 'Sign in to follow your subscription and invoices.',
        leadPhone: 'Enter your phone number and we will send you a code.',
        leadLink: 'Enter your email and we will send you a sign-in link, no password needed.',
        email: 'Email',
        phone: 'Phone number',
        password: 'Password',
        show: 'Show',
        hide: 'Hide',
        showLabel: 'Show password',
        hideLabel: 'Hide password',
        remember: 'Remember me',
        forgot: 'Forgot your password?',
        submit: 'Sign in',
        sendCode: 'Send the code',
        sendLink: 'Send a sign-in link',
        busy: 'One moment…',
        or: 'or',
        noAccount: 'No account yet?',
        create: 'Create one',
        linkTitle: 'Check your email',
        linkBody: 'If this email has an account, a sign-in link valid for 15 minutes is on its way.',
        openLink: 'I opened the link in the email',
        other: 'Use another email'
      },
      errors: {
        email: 'Enter a valid email, like name@example.com',
        phone: 'Enter a Saudi mobile number: 10 digits starting with 05.',
        password: 'Enter your password, 8 characters or more.',
        name: 'Enter your name.',
        pass2: 'The two passwords do not match.',
        terms: 'Accept the terms to go on.',
        id: 'Enter a valid email or a phone number starting with 05.'
      },
      providers: {
        google: 'Continue with Google',
        apple: 'Continue with Apple',
        nafath: 'Sign in with Nafath'
      },
      via: { google: 'Google', apple: 'Apple', nafath: 'Nafath' },
      nafath: {
        title: 'Sign in with Nafath',
        body: 'Open the Nafath app and pick this number to confirm:',
        number: 'Number',
        ends: 'The request ends in {s} seconds.',
        confirm: 'I confirmed in the Nafath app',
        cancel: 'Cancel'
      },
      signedVia: 'Signed in with {p}.',
      signup: {
        title: 'Create your account',
        lead: 'One minute and your account is ready.',
        name: 'Full name',
        pass2: 'Confirm the password',
        hint: '8 characters or more, with a digit and a letter.',
        strength: ['Weak', 'Fair', 'Good', 'Strong'],
        strengthLabel: 'Password strength:',
        agree: 'I accept {terms}',
        terms: 'the terms and privacy policy',
        submit: 'Create account',
        have: 'Already have an account?',
        signin: 'Sign in',
        welcome: 'Welcome, {name}. Your account is ready.'
      },
      terms: {
        title: 'Terms and privacy policy',
        points: [
          'Your data stays in the Kingdom and is never sold.',
          'Cancel at any time; the subscription runs to the end of its term.',
          'An invoice reaches your email after every payment.'
        ],
        close: 'Close'
      },
      steps: {
        of: 'Step {n} of {total}',
        next: 'Next',
        back: 'Back',
        ask: {
          email: 'What is your email?',
          phone: 'What is your phone number?',
          password: 'Enter your password',
          name: 'What is your name?',
          newPassword: 'Choose a password',
          terms: 'Last step'
        }
      },
      forgot: {
        title: 'Forgot your password?',
        lead: 'Enter your email or phone number and we will send you a link to set a new password.',
        field: 'Email or phone number',
        submit: 'Send the link',
        sentTitle: 'We sent a link',
        sentBody: 'If this account exists, a link is on its way. Check your spam folder too.',
        back: 'Back to sign in'
      },
      resendIn: 'Send again in {s} seconds',
      resend: 'Send again',
      resent: 'Sent again.',
      otp: {
        title: 'Verification code',
        lead: 'Enter the 6-digit code we sent to',
        group: 'Verification code',
        digit: 'Digit {n} of 6',
        submit: 'Verify',
        wrong: ['Wrong code', 'Check the code and try again.'],
        incomplete: 'Fill in all six digits.',
        demo: 'For this demo the code is 123456',
        change: 'Change the number'
      },
      profile: {
        title: 'Profile',
        lead: 'This shows on your invoices and in our messages to you.',
        photo: 'Profile photo',
        change: 'Change photo',
        remove: 'Remove',
        name: 'Name',
        email: 'Email',
        phone: 'Phone number',
        verified: 'Verified',
        address: 'National address',
        lang: 'Account language',
        langs: ['Arabic', 'English'],
        theme: 'Appearance',
        themes: ['Automatic', 'Light', 'Dark'],
        notify: 'Update emails',
        save: 'Save changes',
        saved: 'Changes saved.',
        photoChanged: 'Photo changed.',
        photoRemoved: 'Photo removed.'
      },
      billing: {
        title: 'Subscription and invoices',
        lead: 'Your plan, how you pay and every invoice.',
        current: 'Your plan',
        perMonth: 'a month before VAT',
        renews: 'Renews on {date}',
        change: 'Change plan',
        plans: [
          ['Basic', 'One user and monthly reports'],
          ['Pro', 'Up to 5 users and weekly reports'],
          ['Business', 'Unlimited users and dedicated support']
        ],
        dialogTitle: 'Choose your plan',
        dialogLead: 'The new price starts with the next invoice.',
        currentTag: 'Your plan now',
        confirm: 'Confirm plan',
        cancel: 'Cancel',
        changed: 'Your plan is now {plan}.',
        payment: 'Payment method',
        methods: ['mada card', 'Apple Pay'],
        card: 'Expires 08/28',
        wallet: 'From your device at checkout',
        makeDefault: 'Make default',
        isDefault: 'Default',
        invoices: 'Invoices',
        cols: ['Date', 'Invoice number', 'Amount', 'Status', 'Download'],
        status: { paid: 'Paid', failed: 'Not paid' },
        download: 'Download',
        downloadLabel: 'Download invoice {no}',
        downloading: 'Downloading invoice {no}.',
        swipe: 'Email',
        emailed: 'Invoice {no} is on its way to your email.',
        synced: 'Your plan and invoices are up to date.'
      },
      delete: {
        title: 'Delete account',
        zone: 'Danger zone',
        lead: 'Deleting the account is final and cannot be undone.',
        open: 'Delete my account',
        dialogTitle: 'Delete your account for good?',
        lose: 'It takes with it:',
        losses: [
          'Your profile and all your data',
          'Your current plan, with no refund for its remaining days',
          'Your invoices and payment history'
        ],
        type: 'To confirm, type “{word}” in the field:',
        word: 'DELETE',
        field: 'Confirmation word',
        confirm: 'Delete the account for good',
        cancel: 'Keep my account',
        byeTitle: 'Your account is deleted',
        byeBody: 'We are sorry to see you go. A confirmation is in your email.',
        again: 'Back to the start'
      },
      close: 'Close'
    }
  };

  function start() {
    return {
      screen: 'signin', // signin | signup | forgot | otp | link | account | bye
      section: 0, // in the account: 0 profile, 1 plan and invoices, 2 delete
      step: 0, // the steps layout: the question on screen
      busy: false,
      refusals: 0, // how many times «Send» was refused: the fields in error shake then
      si: { id: '', pass: '', show: false, remember: true, tried: false },
      su: { name: '', id: '', pass: '', pass2: '', show: false, terms: false, tried: false },
      fp: { id: '', tried: false, sent: false },
      otp: { digits: ['', '', '', '', '', ''], wrong: false, incomplete: false, from: 'signin', phone: PHONE },
      wait: 0, // the resend countdown, in seconds
      waitGen: 0,
      me: { name: null, email: null, photo: 0, lang: 0, theme: 0, notify: true, plan: 1, pay: 0 },
      dialog: null, // null | { kind: 'plan' | 'delete' | 'terms' | 'nafath', choice, word, from, n }
      toast: null,
      toastGen: 0,
      fx: null
    };
  }

  var CSS = [
    // --- shared
    '.ac-root { color: var(--color-on-surface); }',
    '.ac-root :where(button) { font: inherit; cursor: pointer; }',
    '.ac-root :where(h1, h2, h3, p, ul, ol, dl) { margin: 0; }',
    '.ac-root h1, .ac-root h2 { font-family: var(--font-heading); line-height: 1.3; }',
    '.ac-root h1 { font-size: var(--sc-h2); }',
    '.ac-root h2 { font-size: var(--sc-h3); }',
    '.ac-muted { color: var(--color-muted-text); }',
    '.ac-small { font-size: var(--sc-small); }',
    '.ac-stack { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-4); }',
    '.ac-head { display: grid; gap: var(--space-1); }',
    '.ac-head h1:focus, .ac-head h2:focus { outline: none; }',
    '.ac-field { display: grid; gap: var(--space-1); min-inline-size: 0; }',
    '.ac-field > .hw-field { min-inline-size: 0; }',
    '.ac-field .hw-input { inline-size: 100%; min-inline-size: 0; }',
    '.ac-row { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-2) var(--space-3); }',
    '.ac-error { display: flex; align-items: center; gap: var(--space-1); color: var(--color-danger); font-size: var(--sc-small); font-weight: 600; }',
    '.ac-error > .hw-icon { inline-size: 1em; block-size: 1em; }',
    '.ac-link { padding: 0; border: 0; background: none; color: var(--color-accent-text); font-weight: 600; text-decoration: underline; text-underline-offset: 0.2em; }',
    '.ac-quiet { display: inline-flex; align-items: center; justify-content: center; gap: var(--space-2); min-block-size: 2.5rem; padding: var(--space-1) var(--space-3); border: 1px solid var(--color-border); border-radius: var(--radius-md); background: var(--color-background); color: var(--color-on-surface); font-weight: 600; }',
    '.ac-quiet:disabled { color: var(--color-muted-text); cursor: default; }',
    '.ac-danger { display: inline-flex; align-items: center; justify-content: center; gap: var(--space-2); min-block-size: 2.75rem; padding: var(--space-2) var(--space-4); border: 1px solid var(--color-danger); border-radius: var(--radius-md); background: var(--color-background); color: var(--color-danger); font-weight: 700; }',
    '.ac-danger[data-solid="true"]:enabled { background: var(--color-danger); color: var(--color-background); }',
    '.ac-danger:disabled { border-color: var(--color-border); color: var(--color-muted-text); cursor: not-allowed; }',
    '.ac-root .hw-btn { inline-size: 100%; justify-content: center; }',
    '.ac-root .hw-btn[aria-busy="true"] { opacity: 0.75; cursor: progress; }',
    '.ac-pass { position: relative; display: grid; }',
    '.ac-pass .hw-input { padding-inline-end: 4.75rem; }',
    '.ac-reveal { position: absolute; inset-block: 0; inset-inline-end: var(--space-1); margin-block: auto; block-size: 2rem; padding-inline: var(--space-2); border: 0; border-radius: var(--radius-sm); background: none; color: var(--color-accent-text); font-size: var(--sc-small); font-weight: 700; }',
    '.ac-meter { display: grid; gap: var(--space-1); font-size: var(--sc-small); }',
    '.ac-bars { display: grid; grid-template-columns: repeat(4, 1fr); gap: 4px; }',
    '.ac-bars > span { block-size: 6px; border-radius: var(--radius-full); background: var(--color-border); }',
    '.ac-meter[data-level="1"] .ac-bars > span:nth-child(-n+1) { background: var(--color-danger); }',
    '.ac-meter[data-level="2"] .ac-bars > span:nth-child(-n+2) { background: var(--color-warning); }',
    '.ac-meter[data-level="3"] .ac-bars > span:nth-child(-n+3) { background: var(--color-info); }',
    '.ac-meter[data-level="4"] .ac-bars > span { background: var(--color-success); }',
    '.ac-or { display: flex; align-items: center; gap: var(--space-3); color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.ac-or::before, .ac-or::after { content: ""; flex: 1; border-block-start: 1px solid var(--color-border); }',
    '.ac-providers { display: grid; gap: var(--space-2); }',
    // Google: white with a border; Apple: black (white in the dark): the neutral faces their guidelines ask for.
    '.ac-provider { display: flex; align-items: center; justify-content: center; gap: var(--space-2); min-block-size: 2.75rem; padding-inline: var(--space-3); border: 1px solid var(--color-control-border); border-radius: var(--radius-md); background: var(--color-background); color: var(--color-on-surface); font-weight: 600; text-align: center; }',
    '.ac-provider .hw-icon { inline-size: 1.25em; block-size: 1.25em; }',
    '.ac-provider[data-provider="google"] { background: #fff; color: #1f1f1f; border-color: #747775; }',
    '.ac-provider[data-provider="apple"] { background: #000; color: #fff; border-color: #000; }',
    '.scene[data-mode="dark"] .ac-provider[data-provider="apple"] { background: #fff; color: #000; border-color: #fff; }',
    '.ac-switch-line { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: var(--space-1); font-size: var(--sc-small); }',
    '.ac-root .hw-alert { margin: 0; }',
    // The steps layout: where the user is.
    '.ac-progress { display: grid; gap: var(--space-1); font-size: var(--sc-small); color: var(--color-muted-text); }',
    '.ac-track { block-size: 6px; border-radius: var(--radius-full); background: var(--color-border); overflow: hidden; }',
    '.ac-track > span { display: block; block-size: 100%; border-radius: inherit; background: var(--color-primary); transition: inline-size 0.3s; }',
    '.ac-pair { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: var(--space-2); }',
    '.ac-pair .hw-btn { inline-size: auto; }',
    // The six code boxes, left to right in both languages.
    '.ac-code { display: grid; grid-template-columns: repeat(6, minmax(0, 3rem)); justify-content: center; gap: var(--space-2); }',
    '.ac-code .hw-input { inline-size: 100%; min-inline-size: 0; padding-inline: 0; text-align: center; font-family: var(--font-numerals); font-size: var(--sc-h3); font-weight: 700; }',
    '.ac-code .hw-input[aria-invalid="true"] { border-color: var(--color-danger); }',
    '.ac-tel { font-weight: 700; }',
    '.ac-center { text-align: center; }',
    // Profile
    '.ac-avatar-row { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-3); }',
    '.ac-avatar { display: grid; place-items: center; flex: none; inline-size: 4.5rem; block-size: 4.5rem; border-radius: 50%; background: var(--color-primary-100); color: var(--color-primary-800); font-family: var(--font-heading); font-size: var(--sc-h3); font-weight: 700; }',
    '.ac-avatar[data-photo="1"] { background: linear-gradient(135deg, var(--color-primary-400), var(--color-secondary-600)); color: var(--color-on-primary); }',
    '.ac-avatar[data-photo="2"] { background: radial-gradient(circle at 30% 30%, var(--color-secondary-300), var(--color-primary-700)); color: var(--color-on-primary); }',
    '.scene[data-mode="dark"] .ac-avatar:not([data-photo]) { background: var(--color-primary-800); color: var(--color-primary-100); }',
    '.ac-keys { display: flex; flex-wrap: wrap; gap: var(--space-2); }',
    '.ac-read { display: grid; gap: var(--space-1); padding: var(--space-3); border: 1px solid var(--color-border); border-radius: var(--radius-md); }',
    '.ac-read > span:first-child { font-size: var(--sc-small); color: var(--color-muted-text); }',
    '.ac-read > span { overflow-wrap: anywhere; }',
    '.ac-badge { display: inline-flex; align-items: center; gap: 2px; padding: 0 var(--space-2); border: 1px solid currentColor; border-radius: var(--radius-full); font-size: var(--sc-small); font-weight: 700; }',
    '.ac-badge > .hw-icon { inline-size: 1em; block-size: 1em; }',
    '.ac-badge[data-tone="success"] { color: var(--color-success); }',
    '.ac-badge[data-tone="danger"] { color: var(--color-danger); }',
    '.ac-seg { display: inline-flex; flex-wrap: wrap; gap: 2px; padding: 2px; border: 1px solid var(--color-border); border-radius: var(--radius-md); }',
    '.ac-seg > button { min-block-size: 2.25rem; padding: var(--space-1) var(--space-3); border: 0; border-radius: calc(var(--radius-md) - 2px); background: none; color: var(--color-on-surface); font-weight: 600; }',
    '.ac-seg > button[aria-checked="true"] { background: var(--color-primary); color: var(--color-on-primary); }',
    '.ac-setting { display: grid; gap: var(--space-2); }',
    '.ac-setting > p { font-weight: 600; }',
    // Plan and invoices
    '.ac-box { display: grid; gap: var(--space-3); padding: var(--space-4); border: 1px solid var(--color-border); border-radius: var(--radius-lg); background: var(--color-background); }',
    '.ac-plan-name { font-family: var(--font-heading); font-size: var(--sc-h3); font-weight: 700; }',
    '.ac-price { display: flex; flex-wrap: wrap; align-items: baseline; gap: var(--space-1) var(--space-2); }',
    '.ac-price .hw-money { font-size: var(--sc-h2); font-weight: 700; }',
    '.ac-root .ac-box .hw-btn, .ac-root .ac-row .hw-btn { inline-size: auto; }',
    '.ac-pay { display: grid; gap: var(--space-2); margin: 0; padding: 0; list-style: none; }',
    '.ac-pay > li { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2) var(--space-3); padding: var(--space-3); border: 1px solid var(--color-border); border-radius: var(--radius-md); }',
    '.ac-pay > li[data-default="true"] { border-color: var(--color-primary); }',
    '.ac-pay-main { display: grid; flex: 1; min-inline-size: 8rem; }',
    '.ac-mask { font-family: var(--font-numerals); letter-spacing: 0.06em; }',
    '.ac-table { inline-size: 100%; border-collapse: collapse; font-size: var(--sc-small); }',
    '.ac-table th { padding: var(--space-2); text-align: start; color: var(--color-muted-text); font-weight: 600; border-block-end: 1px solid var(--color-border); }',
    '.ac-table td { padding: var(--space-2); border-block-end: 1px solid var(--color-border); vertical-align: middle; }',
    '.ac-table td[data-col="no"] { font-family: var(--font-numerals); }',
    '.ac-dl { display: inline-flex; align-items: center; gap: var(--space-1); padding: var(--space-1) var(--space-2); border: 1px solid var(--color-border); border-radius: var(--radius-sm); background: var(--color-background); color: var(--color-accent-text); font-weight: 600; }',
    '.ac-dl > svg { flex: none; inline-size: 1em; block-size: 1em; }',
    // On a phone the table is a list: each invoice a block, each cell with its column's name.
    '@container scene (max-width: 34rem) { .ac-table thead { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); } .ac-table, .ac-table tbody, .ac-table tr, .ac-table td { display: block; } .ac-table tr { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: var(--space-1) var(--space-3); padding-block: var(--space-3); border-block-end: 1px solid var(--color-border); } .ac-table td { padding: 0; border: 0; } .ac-table td[data-col="download"] { grid-row: 1 / span 2; grid-column: 2; align-self: center; } .ac-table td::before { content: attr(data-label) " "; color: var(--color-muted-text); } .ac-table td[data-col="download"]::before { content: none; } }',
    '.ac-list-invoices .ac-table thead { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); }',
    '.ac-list-invoices .ac-table, .ac-list-invoices .ac-table tbody, .ac-list-invoices .ac-table td { display: block; }',
    '.ac-list-invoices .ac-table tr { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: var(--space-1) var(--space-3); padding-block: var(--space-3); border-block-end: 1px solid var(--color-border); }',
    '.ac-list-invoices .ac-table td { padding: 0; border: 0; }',
    '.ac-list-invoices .ac-table td[data-col="download"] { grid-row: 1 / span 2; grid-column: 2; align-self: center; }',
    '.ac-list-invoices .ac-table td::before { content: attr(data-label) " "; color: var(--color-muted-text); }',
    '.ac-list-invoices .ac-table td[data-col="download"]::before { content: none; }',
    // Delete
    '.ac-zone { display: grid; gap: var(--space-3); padding: var(--space-4); border: 1px solid var(--color-danger); border-radius: var(--radius-lg); }',
    '.ac-zone h2 { color: var(--color-danger); }',
    '.ac-losses { display: grid; gap: var(--space-1); padding-inline-start: 1.2em; }',
    '.ac-bye { display: grid; justify-items: center; gap: var(--space-3); padding: var(--space-6) var(--space-4); text-align: center; }',
    '.ac-bye .hw-btn { inline-size: auto; }',
    '.ac-mark { display: grid; place-items: center; inline-size: 3.5rem; block-size: 3.5rem; border-radius: 50%; background: var(--color-surface); color: var(--color-muted-text); }',
    '.ac-mark > .hw-icon { inline-size: 1.75rem; block-size: 1.75rem; }',
    // Dialogs
    '.ac-veil { display: grid; place-items: center; padding: var(--space-3); background: color-mix(in srgb, var(--color-neutral-950) 45%, transparent); }',
    '.ac-veil[data-enter] { animation: ac-fade 0.18s ease-out; }',
    '.ac-dialog { display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: var(--space-4); inline-size: min(28rem, 100%); max-block-size: 100%; overflow-y: auto; padding: var(--space-5); border: 1px solid var(--color-border); border-radius: var(--radius-lg); background: var(--color-background); color: var(--color-on-surface); box-shadow: var(--shadow-lg); }',
    '.ac-veil[data-enter] > .ac-dialog { animation: ac-pop 0.2s ease-out; }',
    '.ac-dialog h2:focus { outline: none; }',
    '.ac-actions { display: flex; flex-wrap: wrap; justify-content: end; gap: var(--space-2); }',
    '.ac-root .ac-actions .hw-btn { inline-size: auto; }',
    '.ac-plans { display: grid; gap: var(--space-2); }',
    '.ac-plan { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: var(--space-1) var(--space-3); padding: var(--space-3); border: 1px solid var(--color-border); border-radius: var(--radius-md); background: var(--color-background); color: var(--color-on-surface); text-align: start; }',
    '.ac-plan[aria-checked="true"] { border-color: var(--color-primary); box-shadow: inset 0 0 0 1px var(--color-primary); }',
    '.ac-plan > span { display: grid; min-inline-size: 0; }',
    '.ac-plan .hw-money { font-weight: 700; }',
    '.ac-number { justify-self: center; padding: var(--space-2) var(--space-5); border: 2px solid var(--color-primary); border-radius: var(--radius-md); font-family: var(--font-numerals); font-size: var(--sc-h1); font-weight: 700; }',
    '.ac-toast-box { pointer-events: none; display: flex; align-items: end; justify-content: center; padding: var(--space-4); }',
    '.ac-toast-box > * { pointer-events: auto; max-inline-size: 100%; }',
    '@keyframes ac-fade { from { opacity: 0; } }',
    '@keyframes ac-pop { from { transform: scale(0.96); opacity: 0; } }',

    // --- the web page
    '.ac-page { display: flex; flex-direction: column; min-block-size: var(--sc-view); background: var(--color-background); }',
    '.ac-top { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-2) var(--space-4); padding: var(--space-3) var(--space-5); border-block-end: 1px solid var(--color-border); }',
    '.ac-logo { display: inline-flex; align-items: center; gap: var(--space-2); font-family: var(--font-heading); font-weight: 700; overflow-wrap: anywhere; }',
    '.ac-logo > i { flex: none; inline-size: 1.5rem; block-size: 1.5rem; border-radius: var(--radius-sm); background: var(--color-primary); }',
    '.ac-top-keys { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2) var(--space-3); }',
    '.ac-who { display: inline-flex; align-items: center; gap: var(--space-2); font-weight: 600; }',
    '.ac-who .ac-avatar { inline-size: 2rem; block-size: 2rem; font-size: var(--sc-small); }',
    '.ac-page-body { flex: 1; display: flex; flex-direction: column; }',
    '.ac-main { flex: 1; display: grid; }',
    // The layouts of the sign-in and sign-up screens.
    '.ac-auth { display: grid; place-items: center; padding: var(--space-6) var(--space-4); }',
    '.ac-auth[data-layout="card"], .ac-auth[data-layout="phone"], .ac-auth[data-layout="steps"] { background: var(--color-surface); }',
    '.ac-card { inline-size: min(26rem, 100%); padding: var(--space-5); border: 1px solid var(--color-border); border-radius: var(--radius-lg); background: var(--color-background); box-shadow: var(--shadow-md); }',
    '.ac-auth[data-layout="phone"] .ac-card { inline-size: min(23rem, 100%); }',
    '.ac-auth[data-layout="plain"] { place-items: start center; padding-block: var(--space-8); }',
    '.ac-auth[data-layout="plain"] .ac-card { inline-size: min(24rem, 100%); padding: 0; border: 0; background: none; box-shadow: none; }',
    '.ac-auth[data-layout="split"] { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); place-items: stretch; padding: 0; }',
    '.ac-auth[data-layout="split"] .ac-card { align-self: center; justify-self: center; inline-size: min(24rem, 100%); margin: var(--space-6) var(--space-4); padding: 0; border: 0; box-shadow: none; }',
    '.ac-brandside { display: grid; align-content: center; gap: var(--space-4); padding: var(--space-6) var(--space-5); background: var(--color-primary); color: var(--color-on-primary); }',
    '.ac-brandside h2 { font-size: var(--sc-h2); }',
    '.ac-brandside ul { display: grid; gap: var(--space-2); padding: 0; list-style: none; }',
    '.ac-brandside li { display: flex; align-items: center; gap: var(--space-2); }',
    '.ac-brandside li .hw-icon { flex: none; padding: 0; border: 0; background: none; color: inherit; }',
    '.ac-phone-mark { display: grid; place-items: center; justify-self: center; inline-size: 3.5rem; block-size: 3.5rem; border-radius: var(--radius-lg); background: var(--color-primary-100); color: var(--color-primary-800); }',
    '.scene[data-mode="dark"] .ac-phone-mark { background: var(--color-primary-800); color: var(--color-primary-100); }',
    '.ac-phone-mark .hw-icon { inline-size: 1.75rem; block-size: 1.75rem; padding: 0; border: 0; background: none; color: inherit; }',
    // The account: its sections beside the content, above it on a phone.
    '.ac-shell { display: grid; grid-template-columns: 13rem minmax(0, 1fr); align-items: start; gap: var(--space-6); inline-size: min(64rem, 100%); margin-inline: auto; padding: var(--space-6) var(--space-5); }',
    '.ac-nav { display: grid; gap: var(--space-1); }',
    '.ac-nav > button { display: flex; align-items: center; gap: var(--space-2); padding: var(--space-2) var(--space-3); border: 0; border-radius: var(--radius-md); background: none; color: var(--color-on-surface); font-weight: 600; text-align: start; }',
    '.ac-nav > button[aria-current="page"] { background: var(--color-surface); color: var(--color-accent-text); }',
    '.ac-nav > button[data-tone="danger"] { color: var(--color-danger); }',
    '.ac-nav .hw-icon { flex: none; inline-size: 1.1em; block-size: 1.1em; padding: 0; border: 0; background: none; }',
    '.ac-grid2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-4); }',
    '@container scene (max-width: 44rem) { .ac-shell { grid-template-columns: minmax(0, 1fr); gap: var(--space-4); padding: var(--space-4); } .ac-nav { display: flex; flex-wrap: wrap; } }',
    '@container scene (max-width: 34rem) { .ac-top { padding: var(--space-3) var(--space-4); } .ac-auth { padding: var(--space-4) var(--space-3); } .ac-card { padding: var(--space-4); } .ac-auth[data-layout="split"] { grid-template-columns: minmax(0, 1fr); } .ac-auth[data-layout="split"] .ac-card { margin: var(--space-4) var(--space-3); } .ac-brandside { padding: var(--space-4); } .ac-brandside h2 { font-size: var(--sc-h3); } .ac-grid2 { grid-template-columns: minmax(0, 1fr); } .ac-code { gap: var(--space-1); } }',

    // --- in the iPhone (the kit's .ios-* blocks)
    '.ac-screen .ios-scroll { padding-inline: 16px; }',
    '.ac-screen .ac-root { font-size: 16px; }',
    '.ac-screen .ac-stack, .ac-screen .ac-grid2 { gap: 14px; }',
    '.ac-screen [data-section] > .ac-head h2 { font-size: 30px; }',
    '.ac-screen .ios-btn, .ac-screen .ios-tab { font-weight: 600; }',
    '.hw-btn > .ac-face { display: contents; }',
    '.ac-screen .ac-providers .ac-provider { min-block-size: 50px; border-radius: 999px; }',
    '.ac-screen .ac-mcard { padding: 20px 16px; border-radius: 26px; background: var(--color-background); }',
    '.scene[data-mode="dark"] .ac-screen .ac-mcard { background: var(--color-surface); }',
    '.ac-screen .ac-mbrand { display: grid; gap: 6px; margin: 0 -16px 18px; padding: 18px 20px 22px; background: var(--color-primary); color: var(--color-on-primary); }',
    '.ac-screen .ac-mbrand h2 { font-size: 22px; }',
    '.ac-screen .ios-tabbar { inset-inline: 32px; }',
    '.ac-screen .ac-toast-box { position: absolute; z-index: 70; inset-inline: 12px; inset-block-end: calc(var(--dv-bottom) + 76px); padding: 0; }',
    '.ac-screen .ios-sheet .ac-stack { padding: 0 16px; }',
    '.ac-screen .ios-sheet-head h2 { flex: 1; margin: 0; text-align: center; font-size: 17px; font-weight: 600; }',
    '.ac-screen .ac-grid2 { grid-template-columns: minmax(0, 1fr); }',
    '.ac-screen .ac-sheet-actions { display: grid; justify-content: stretch; gap: 8px; padding: 6px 0 4px; }',
    '.ac-screen .ac-sheet-actions > :last-child { order: -1; }',
    '.ac-screen .ac-sheet-actions > * { inline-size: 100%; min-block-size: 50px; border-radius: 999px; }',
    '.ac-screen .ac-code { grid-template-columns: repeat(6, minmax(0, 1fr)); }',
    // The phone's invoices: a list of rows, each with its swipe actions (the app shell's)
    '.ac-invoices { margin: 0; padding: 0; list-style: none; font-size: var(--sc-small); --app-row-bg: var(--color-background); }',
    '.ac-invoices > li { border-block-end: 1px solid var(--color-border); }',
    '.ac-inv { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: var(--space-1) var(--space-3); padding-block: var(--space-3); }',
    '.ac-inv > span { display: block; }',
    '.ac-inv > [data-col="no"] { font-family: var(--font-numerals); }',
    '.ac-inv bdi { white-space: nowrap; }',
    '.ac-invoices .app-row-more { inline-size: 36px; margin-inline: 2px -10px; }',
    '.ac-inv > [data-col="download"] { grid-row: 1 / span 2; grid-column: 2; align-self: center; }',
    '.ac-inv > span::before { content: attr(data-label) " "; color: var(--color-muted-text); }',
    '.ac-inv > [data-col="download"]::before { content: none; }',
    '.ac-screen .app-body--notabs { padding-block-end: calc(var(--dv-bottom) + 24px); }',
    // On Android and in the unified look (Material's blocks): the page's sides, the sheets' sides, the snackbar
    '.ac-screen .md-scroll { padding-inline: 16px; }',
    '.ac-screen .md-sheet .ac-stack { padding: 0 16px; }',
    '.ac-screen .md-sheet-head h2 { flex: 1; margin: 0; }',
    '.ac-screen.md-screen .ac-mcard { border-radius: 16px; background: var(--md-s1); }',
    '.ac-screen.un-screen .ac-mcard { border-radius: var(--radius-lg); background: var(--color-background); box-shadow: inset 0 0 0 1px var(--color-border); }'
  ].join('\n');

  /* ---------- helpers that need no drawing context ---------- */

  function fill(s, values) {
    return String(s).replace(/\{([a-z]+)\}/g, function (all, k) {
      return Object.prototype.hasOwnProperty.call(values, k) ? values[k] : '';
    });
  }
  // Digits typed in Arabic-Indic (or Persian) form read as Latin digits.
  function digits(s) {
    return String(s).replace(/[٠-٩۰-۹]/g, function (d) {
      var c = d.charCodeAt(0);
      return String(c >= 0x06f0 ? c - 0x06f0 : c - 0x0660);
    });
  }
  // A Saudi mobile number (05…, 9665…, +9665…, 5…) as its ten local digits, or null.
  function saudiPhone(s) {
    var d = digits(s).replace(/[\s\-().]/g, '');
    if (/^\+?9665\d{8}$/.test(d)) return '0' + d.slice(d.indexOf('5'));
    if (/^05\d{8}$/.test(d)) return d;
    if (/^5\d{8}$/.test(d)) return '0' + d;
    return null;
  }
  function strength(p) {
    if (!p) return 0;
    var score = 1;
    if (p.length >= 8) score++;
    if (/\d/.test(p) && /[A-Za-z؀-ۿ]/.test(p)) score++;
    if (/[^A-Za-z0-9؀-ۿ]/.test(p) && p.length >= 10) score++;
    return Math.min(score, 4);
  }
  var NS = 'http://www.w3.org/2000/svg';
  // A download mark (an arrow down into a tray): the icon sets' fourteen meanings have none.
  function downloadGlyph() {
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    ['M12 4v11', 'M7 10l5 5 5-5', 'M5 20h14'].forEach(function (d) {
      var p = document.createElementNS(NS, 'path');
      p.setAttribute('d', d);
      p.setAttribute('fill', 'none');
      p.setAttribute('stroke', 'currentColor');
      p.setAttribute('stroke-width', '2');
      p.setAttribute('stroke-linecap', 'round');
      p.setAttribute('stroke-linejoin', 'round');
      svg.appendChild(p);
    });
    return svg;
  }
  function initials(name) {
    return String(name)
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map(function (w) {
        return w.charAt(0);
      })
      .join(' ');
  }

  /* ---------- the screens, for both frames ---------- */

  function draw(ctx, mobile) {
    var T = TEXT[ctx.lang] || TEXT.ar;
    var S = ctx.state;
    var el = ctx.el;
    var A = ctx.account || { layout: 'card', method: 'password', providers: ['google', 'apple'], signup: 'short' };
    var fx = S.fx || {};
    S.fx = null;
    var rootNode = null; // the example's root (a shadow root) once drawn: where a key is found after a redraw
    // In the phone, the app kit (scenes/app-kit.js): the identity's app shell decides the platform (iOS, Android, the
    // unified look), the navigation, the header, the sheets, swipe, refresh and haptics. The web page does not use it.
    var kit = mobile ? ctx.app : null;
    var CL = kit ? kit.cls : null;
    var md = !!(kit && kit.md);
    var shell = kit ? kit.shell : null;

    function key(node, k) {
      if (k) node.setAttribute('data-k', k);
      return node;
    }
    function button(cls, text, k) {
      var b = el('button', cls, text);
      b.type = 'button';
      return key(b, k);
    }
    // The identity's button. In the phone the kit gives keys the text's colour and font (.ios-screen button), which
    // outranks the recipe's own rule: a face inside with the recipe's class brings them back.
    function primary(label, k) {
      var b = key(ctx.button(label), k);
      if (b.tagName === 'BUTTON') b.type = 'button';
      if (mobile && b.classList && b.classList.contains('hw-btn')) {
        var face = el('span', 'hw-btn ac-face');
        while (b.firstChild) face.appendChild(b.firstChild);
        b.appendChild(face);
      }
      return b;
    }
    function setLabel(b, text) {
      var target = b.querySelector('.ac-face') || b;
      target.textContent = text;
    }
    function rootOf(node) {
      return node && node.isConnected ? node.getRootNode() : rootNode;
    }
    // Moves the focus to the key with that data-k in the example as it is now.
    function focusKey(from, k) {
      var r = rootOf(from);
      var n = r && r.querySelector && r.querySelector('[data-k="' + k + '"]');
      if (n) n.focus();
    }
    // Changes the state, then puts the focus on a key of the new drawing.
    function go(from, patch, k) {
      var r = rootOf(from);
      ctx.set(patch);
      if (k && r) {
        var n = r.querySelector('[data-k="' + k + '"]');
        if (n) n.focus();
      }
    }
    // «Send» was just refused: the fields in error shake, in the phone.
    var refused = !!(kit && kit.changed('refusals', S.refusals));
    function errorLine(id, text) {
      var e = el('p', 'ac-error');
      e.id = id;
      e.appendChild(ctx.icon('close'));
      e.appendChild(el('span', null, text));
      return e;
    }
    function heading(tag, text, k) {
      var h = key(el(tag, null, text), k || 'heading');
      h.tabIndex = -1;
      return h;
    }
    // A labelled text field (the identity's form fields template), its error next to it.
    function field(o) {
      var box = el('div', 'ac-field');
      box.setAttribute('data-field', o.k);
      var f = ctx.input('text', { label: o.label, type: o.type || 'text', value: o.value, placeholder: o.placeholder });
      var input = key(f.querySelector('input'), 'f-' + o.k);
      input.id = 'ac-' + o.k;
      if (o.autocomplete) input.setAttribute('autocomplete', o.autocomplete);
      if (o.inputmode) input.setAttribute('inputmode', o.inputmode);
      if (o.ltr) input.setAttribute('dir', 'ltr');
      input.addEventListener('input', function () {
        o.change(input.value);
      });
      input.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && o.enter) {
          e.preventDefault();
          o.enter(input);
        }
      });
      if (o.wrap) {
        var holder = el('div', 'ac-pass');
        f.insertBefore(holder, input);
        holder.appendChild(input);
        holder.appendChild(o.wrap);
      }
      box.appendChild(f);
      var ids = [];
      if (o.hint) {
        var h = el('p', 'ac-small ac-muted', o.hint);
        h.id = 'ac-' + o.k + '-hint';
        ids.push(h.id);
        box.appendChild(h);
      }
      if (o.error) {
        box.appendChild(errorLine('ac-' + o.k + '-err', o.error));
        ids.push('ac-' + o.k + '-err');
        input.setAttribute('aria-invalid', 'true');
        if (refused) kit.shake(box);
      }
      if (ids.length) input.setAttribute('aria-describedby', ids.join(' '));
      return box;
    }
    // A password field with its show / hide key.
    function passwordField(o, shown, toggle) {
      var b = button('ac-reveal', shown ? T.signin.hide : T.signin.show, 'show-' + o.k);
      b.setAttribute('aria-label', shown ? T.signin.hideLabel : T.signin.showLabel);
      b.setAttribute('aria-pressed', String(shown));
      b.addEventListener('click', toggle);
      // The field keeps the page's direction, so its room for the key is on the key's side.
      o.type = shown ? 'text' : 'password';
      o.wrap = b;
      return field(o);
    }
    function tick(label, checked, k, onChange) {
      var t = ctx.input('check', { label: label, checked: checked });
      var input = key(t.querySelector('input'), k);
      input.addEventListener('change', function () {
        onChange(input.checked);
      });
      return t;
    }
    function toast(text) {
      ctx.set(function (s) {
        s.toast = text;
        s.toastGen++;
      });
      var gen = S.toastGen;
      ctx.later(2800, function (s) {
        if (s.toastGen === gen) s.toast = null;
      });
    }
    // The resend countdown: one second at a time, while nothing newer started another.
    function countdown(s) {
      s.wait = WAIT;
      s.waitGen++;
      var gen = s.waitGen;
      function next() {
        ctx.later(1000, function (st) {
          if (st.waitGen !== gen || st.wait <= 0) return;
          st.wait--;
          if (st.wait > 0) next();
        });
      }
      next();
    }
    function resendLine(k, onResend, then) {
      var line = el('div', 'ac-switch-line');
      if (S.wait > 0) {
        var w = el('p', 'ac-muted', fill(T.resendIn, { s: ctx.num(S.wait) }));
        w.setAttribute('data-wait', String(S.wait));
        line.appendChild(w);
      } else {
        var b = button('ac-link', T.resend, k);
        b.addEventListener('click', function () {
          var r = rootOf(b);
          ctx.set(function (s) {
            onResend(s);
            countdown(s);
          });
          toast(T.resent);
          var n = r && r.querySelector('[data-k="' + then + '"]');
          if (n) n.focus();
        });
        line.appendChild(b);
      }
      return line;
    }
    // A short wait on a key (the request going out), then what it does.
    // The key stays where it is (and keeps the focus), says it is busy, and takes no second press.
    function submitting(then) {
      ctx.set({ busy: true });
      ctx.later(600, function (s) {
        s.busy = false;
        then(s);
      });
    }
    function busyKey(b) {
      if (!S.busy) return b;
      b.setAttribute('aria-busy', 'true');
      b.setAttribute('aria-disabled', 'true');
      setLabel(b, T.signin.busy);
      return b;
    }
    function signedIn(s, section) {
      s.screen = 'account';
      s.section = section || 0;
      s.step = 0;
      s.si = start().si;
      s.su.tried = false;
      s.otp = start().otp;
      s.wait = 0;
      s.waitGen++;
      s.dialog = null;
    }
    function goScreen(from, screen, k) {
      go(
        from,
        function (s) {
          s.screen = screen;
          s.step = 0;
          s.busy = false;
          s.dialog = null;
        },
        k || 'heading'
      );
    }
    function name() {
      return S.me.name === null ? T.user.name : S.me.name;
    }
    function email() {
      return S.me.email === null ? T.user.email : S.me.email;
    }
    function steps() {
      return A.layout === 'steps';
    }
    // The field the method asks for: a phone for a code, else an email.
    function idKind() {
      return A.method === 'otp' ? 'phone' : 'email';
    }
    // The sign-up's questions, in order (the steps layout shows one at a time; a phone then gets its code).
    function signupParts() {
      return ['name', 'id'].concat(A.signup === 'full' ? ['password', 'terms'] : []);
    }
    function idProblem(v, kind) {
      return kind === 'phone' ? !saudiPhone(v) : !EMAIL.test(String(v).trim());
    }
    function progress(n, total) {
      var p = el('div', 'ac-progress');
      p.setAttribute('data-step', String(n));
      p.appendChild(el('span', null, fill(T.steps.of, { n: ctx.num(n), total: ctx.num(total) })));
      var track = el('span', 'ac-track');
      track.setAttribute('role', 'progressbar');
      track.setAttribute('aria-valuemin', '1');
      track.setAttribute('aria-valuemax', String(total));
      track.setAttribute('aria-valuenow', String(n));
      track.setAttribute('aria-label', fill(T.steps.of, { n: ctx.num(n), total: ctx.num(total) }));
      var bar = el('span');
      bar.style.inlineSize = Math.round((n / total) * 100) + '%';
      track.appendChild(bar);
      p.appendChild(track);
      return p;
    }
    function head(title, lead, k) {
      var h = el('div', 'ac-head');
      h.appendChild(heading(mobile ? 'h2' : 'h1', title, k));
      if (lead) h.appendChild(el('p', 'ac-muted', lead));
      return h;
    }

    /* ---------- outside sign-in ---------- */

    function providers(box) {
      if (!A.providers || !A.providers.length) return;
      box.appendChild(el('p', 'ac-or', T.signin.or));
      var list = el('div', 'ac-providers');
      A.providers.forEach(function (p) {
        var b = button('ac-provider', null, 'via-' + p);
        b.setAttribute('data-provider', p);
        b.appendChild(ctx.provider ? ctx.provider(p) : ctx.icon('user'));
        b.appendChild(el('span', null, T.providers[p]));
        b.addEventListener('click', function () {
          if (p === 'nafath') {
            var r = rootOf(b);
            ctx.set(function (s) {
              s.dialog = { kind: 'nafath', from: 'via-nafath', n: 42 };
              s.fx = { dialog: true };
              countdown(s);
            });
            var n = r && r.querySelector('[data-k="nafath-confirm"]');
            if (n) n.focus();
            return;
          }
          go(
            b,
            function (s) {
              signedIn(s, 0);
            },
            'heading'
          );
          toast(fill(T.signedVia, { p: T.via[p] }));
        });
        list.appendChild(b);
      });
      box.appendChild(list);
    }

    /* ---------- 1 sign in ---------- */

    function signIn(card) {
      var I = T.signin;
      var L = S.si;
      var kind = idKind();
      var lead = A.method === 'otp' ? I.leadPhone : A.method === 'link' ? I.leadLink : I.lead;
      var askPassword = A.method === 'password';
      // The steps layout: the email or phone, then the password, the code or the email's link.
      if (steps()) card.appendChild(progress(S.step + 1, 2));
      if (A.layout === 'phone') {
        var mark = el('span', 'ac-phone-mark');
        mark.setAttribute('aria-hidden', 'true');
        mark.appendChild(ctx.icon(kind === 'phone' ? 'bell' : 'user'));
        card.appendChild(mark);
      }
      var onPassword = steps() && S.step === 1;
      card.appendChild(
        head(onPassword ? T.steps.ask.password : steps() ? T.steps.ask[kind] : I.title, onPassword ? '' : lead)
      );
      var idBad = L.tried && idProblem(L.id, kind);
      var passBad = L.tried && askPassword && L.pass.length < 8;
      var form = el('div', 'ac-stack');
      function send(from) {
        if (S.busy) return;
        var bad = idProblem(L.id, kind);
        if (steps() && askPassword && S.step === 0) {
          if (bad) {
            go(from, function (s) {
              s.si.tried = true;
              s.refusals++;
            });
            return focusKey(from, 'f-si-id');
          }
          return go(
            from,
            function (s) {
              s.step = 1;
              s.si.tried = false;
            },
            'f-si-pass'
          );
        }
        if (bad || (askPassword && L.pass.length < 8)) {
          var r = rootOf(from);
          ctx.set(function (s) {
            s.refusals++;
            s.si.tried = true;
          });
          var n = r && r.querySelector('[data-k="' + (bad ? 'f-si-id' : 'f-si-pass') + '"]');
          if (n) n.focus();
          return;
        }
        submitting(function (s) {
          if (A.method === 'otp') {
            s.screen = 'otp';
            s.otp = start().otp;
            s.otp.from = 'signin';
            s.otp.phone = saudiPhone(L.id) || PHONE;
            countdown(s);
            s.fx = { focus: 'otp-0' };
          } else if (A.method === 'link') {
            s.screen = 'link';
            countdown(s);
            s.fx = { focus: 'heading' };
          } else {
            signedIn(s, 0);
            s.fx = { focus: 'heading' };
          }
        });
      }
      if (!onPassword) {
        form.appendChild(
          field({
            k: 'si-id',
            label: kind === 'phone' ? I.phone : I.email,
            type: kind === 'phone' ? 'tel' : 'email',
            value: L.id,
            placeholder: kind === 'phone' ? '05xxxxxxxx' : 'name@example.com',
            autocomplete: kind === 'phone' ? 'tel' : 'email',
            inputmode: kind === 'phone' ? 'tel' : 'email',
            ltr: true,
            error: idBad ? T.errors[kind] : '',
            change: function (v) {
              if (idBad && !idProblem(v, kind))
                ctx.set(function (s) {
                  s.si.id = v;
                });
              else
                ctx.keep(function (s) {
                  s.si.id = v;
                });
            },
            enter: send
          })
        );
      }
      if (askPassword && (!steps() || onPassword)) {
        form.appendChild(
          passwordField(
            {
              k: 'si-pass',
              label: I.password,
              value: L.pass,
              autocomplete: 'current-password',
              error: passBad ? T.errors.password : '',
              change: function (v) {
                if (passBad && v.length >= 8)
                  ctx.set(function (s) {
                    s.si.pass = v;
                  });
                else
                  ctx.keep(function (s) {
                    s.si.pass = v;
                  });
              },
              enter: send
            },
            L.show,
            function () {
              ctx.set(function (s) {
                s.si.show = !s.si.show;
              });
            }
          )
        );
        var row = el('div', 'ac-row');
        row.appendChild(
          tick(I.remember, L.remember, 'si-remember', function (on) {
            ctx.keep(function (s) {
              s.si.remember = on;
            });
          })
        );
        var forgot = button('ac-link', I.forgot, 'si-forgot');
        forgot.addEventListener('click', function () {
          go(
            forgot,
            function (s) {
              s.screen = 'forgot';
              s.fp = start().fp;
              s.fp.id = s.si.id;
              s.step = 0;
            },
            'f-fp-id'
          );
        });
        row.appendChild(forgot);
        form.appendChild(row);
      }
      var submitText =
        steps() && askPassword && S.step === 0
          ? T.steps.next
          : A.method === 'otp'
            ? I.sendCode
            : A.method === 'link'
              ? I.sendLink
              : I.submit;
      var submit = busyKey(primary(submitText, 'si-submit'));
      submit.addEventListener('click', function () {
        send(submit);
      });
      if (onPassword) {
        var pair = el('div', 'ac-pair');
        var back = button('ac-quiet', T.steps.back, 'si-back');
        back.addEventListener('click', function () {
          go(back, { step: 0 }, 'f-si-id');
        });
        pair.appendChild(back);
        pair.appendChild(submit);
        form.appendChild(pair);
      } else form.appendChild(submit);
      card.appendChild(form);
      if (!onPassword) providers(card);
      var line = el('p', 'ac-switch-line');
      line.appendChild(el('span', 'ac-muted', I.noAccount));
      var create = button('ac-link', I.create, 'to-signup');
      create.addEventListener('click', function () {
        goScreen(create, 'signup', 'f-su-name');
      });
      line.appendChild(create);
      card.appendChild(line);
    }

    // The link was sent (the email-link method): what to do now.
    function linkSent(card) {
      var I = T.signin;
      if (steps()) card.appendChild(progress(2, 2));
      card.appendChild(head(I.linkTitle, ''));
      var who = el('p', 'ac-center');
      who.appendChild(el('bdi', 'ac-tel', S.si.id || T.user.email));
      card.appendChild(who);
      card.appendChild(ctx.alert('success', '', I.linkBody));
      card.appendChild(
        resendLine(
          'link-resend',
          function () {
            return null;
          },
          'link-open'
        )
      );
      var open = primary(I.openLink, 'link-open');
      open.addEventListener('click', function () {
        go(
          open,
          function (s) {
            signedIn(s, 0);
          },
          'heading'
        );
      });
      card.appendChild(open);
      var other = button('ac-link', I.other, 'link-other');
      other.addEventListener('click', function () {
        goScreen(other, 'signin', 'f-si-id');
      });
      var o = el('p', 'ac-switch-line');
      o.appendChild(other);
      card.appendChild(o);
    }

    /* ---------- 2 sign up ---------- */

    function signUp(card) {
      var U = T.signup;
      var F = S.su;
      var full = A.signup === 'full';
      var kind = idKind();
      // The questions, in order; the steps layout shows one at a time.
      var parts = signupParts();
      var at = steps() ? Math.min(S.step, parts.length - 1) : -1;
      function shown(p) {
        return at === -1 || parts[at] === p;
      }
      function problem(p) {
        if (p === 'name') return F.name.trim().length < 2;
        if (p === 'id') return idProblem(F.id, kind);
        if (p === 'password') return F.pass.length < 8 || F.pass2 !== F.pass;
        if (p === 'terms') return !F.terms;
        return false;
      }
      var bad = function (p) {
        return F.tried && shown(p) && problem(p);
      };
      if (steps()) card.appendChild(progress(at + 1, parts.length + (kind === 'phone' ? 1 : 0)));
      var asks = { name: T.steps.ask.name, id: T.steps.ask[kind], password: T.steps.ask.newPassword };
      asks.terms = T.steps.ask.terms;
      card.appendChild(head(steps() ? asks[parts[at]] : U.title, steps() && at > 0 ? '' : U.lead));
      var form = el('div', 'ac-stack');
      function keep(k, v, redraw) {
        var f = function (s) {
          s.su[k] = v;
        };
        if (redraw) ctx.set(f);
        else ctx.keep(f);
      }
      function firstBad() {
        var list = at === -1 ? parts : [parts[at]];
        for (var i = 0; i < list.length; i++) if (problem(list[i])) return list[i];
        return null;
      }
      var FOCUS = { name: 'f-su-name', id: 'f-su-id', password: 'f-su-pass', terms: 'su-terms' };
      function send(from) {
        if (S.busy) return;
        var wrong = firstBad();
        if (wrong) {
          var r = rootOf(from);
          ctx.set(function (s) {
            s.refusals++;
            s.su.tried = true;
          });
          var n =
            r &&
            r.querySelector(
              '[data-k="' + (wrong === 'password' && F.pass.length >= 8 ? 'f-su-pass2' : FOCUS[wrong]) + '"]'
            );
          if (n) n.focus();
          return;
        }
        if (at !== -1 && at < parts.length - 1) {
          return go(
            from,
            function (s) {
              s.step = at + 1;
              s.su.tried = false;
            },
            FOCUS[parts[at + 1]]
          );
        }
        submitting(function (s) {
          s.me.name = s.su.name.trim();
          if (kind === 'email') s.me.email = s.su.id.trim();
          if (kind === 'phone') {
            s.screen = 'otp';
            s.otp = start().otp;
            s.otp.from = 'signup';
            s.otp.phone = saudiPhone(s.su.id) || PHONE;
            countdown(s);
            s.fx = { focus: 'otp-0' };
          } else {
            signedIn(s, 0);
            s.fx = { focus: 'heading' };
          }
        });
        if (kind === 'email') toast(fill(U.welcome, { name: F.name.trim() }));
      }
      if (shown('name'))
        form.appendChild(
          field({
            k: 'su-name',
            label: U.name,
            value: F.name,
            autocomplete: 'name',
            error: bad('name') ? T.errors.name : '',
            change: function (v) {
              keep('name', v, bad('name') && v.trim().length >= 2);
            },
            enter: send
          })
        );
      if (shown('id'))
        form.appendChild(
          field({
            k: 'su-id',
            label: kind === 'phone' ? T.signin.phone : T.signin.email,
            type: kind === 'phone' ? 'tel' : 'email',
            value: F.id,
            placeholder: kind === 'phone' ? '05xxxxxxxx' : 'name@example.com',
            autocomplete: kind === 'phone' ? 'tel' : 'email',
            inputmode: kind === 'phone' ? 'tel' : 'email',
            ltr: true,
            error: bad('id') ? T.errors[kind] : '',
            change: function (v) {
              keep('id', v, bad('id') && !idProblem(v, kind));
            },
            enter: send
          })
        );
      if (full && shown('password')) {
        var level = strength(F.pass);
        form.appendChild(
          passwordField(
            {
              k: 'su-pass',
              label: T.signin.password,
              value: F.pass,
              autocomplete: 'new-password',
              hint: U.hint,
              error: F.tried && F.pass.length < 8 ? T.errors.password : '',
              change: function (v) {
                keep('pass', v, true); // the meter follows every key
              },
              enter: send
            },
            F.show,
            function () {
              ctx.set(function (s) {
                s.su.show = !s.su.show;
              });
            }
          )
        );
        var meter = el('div', 'ac-meter');
        meter.setAttribute('data-level', String(level));
        var bars = el('span', 'ac-bars');
        bars.setAttribute('aria-hidden', 'true');
        for (var i = 0; i < 4; i++) bars.appendChild(el('span'));
        meter.appendChild(bars);
        var says = el('span', 'ac-muted');
        says.setAttribute('aria-live', 'polite');
        says.textContent = U.strengthLabel + ' ' + (level ? U.strength[level - 1] : '—');
        meter.appendChild(says);
        form.appendChild(meter);
        form.appendChild(
          field({
            k: 'su-pass2',
            label: U.pass2,
            type: F.show ? 'text' : 'password',
            value: F.pass2,
            autocomplete: 'new-password',
            error: F.tried && F.pass.length >= 8 && F.pass2 !== F.pass ? T.errors.pass2 : '',
            change: function (v) {
              keep('pass2', v, F.tried);
            },
            enter: send
          })
        );
      }
      if (full && shown('terms')) {
        var tbox = el('div', 'ac-field');
        var t = ctx.input('check', { checked: F.terms });
        var input = key(t.querySelector('input'), 'su-terms');
        input.id = 'ac-su-terms';
        var words = el('span');
        var link = button('ac-link', U.terms, 'su-terms-link');
        link.setAttribute('aria-haspopup', 'dialog');
        link.addEventListener('click', function (e) {
          e.preventDefault();
          var r = rootOf(link);
          ctx.set(function (s) {
            s.dialog = { kind: 'terms', from: 'su-terms-link' };
            s.fx = { dialog: true };
          });
          var n = r && r.querySelector('[data-k="terms-close"]');
          if (n) n.focus();
        });
        var bits = String(U.agree).split('{terms}');
        words.appendChild(document.createTextNode(bits[0]));
        words.appendChild(link);
        if (bits[1]) words.appendChild(document.createTextNode(bits[1]));
        t.appendChild(words);
        input.addEventListener('change', function () {
          var on = input.checked;
          ctx.set(function (s) {
            s.su.terms = on;
          });
        });
        tbox.appendChild(t);
        if (bad('terms')) {
          tbox.appendChild(errorLine('ac-su-terms-err', T.errors.terms));
          input.setAttribute('aria-invalid', 'true');
          input.setAttribute('aria-describedby', 'ac-su-terms-err');
        }
        form.appendChild(tbox);
      }
      var last = at === -1 || at === parts.length - 1;
      var submit = busyKey(primary(last ? U.submit : T.steps.next, 'su-submit'));
      submit.addEventListener('click', function () {
        send(submit);
      });
      if (at > 0) {
        var pair = el('div', 'ac-pair');
        var back = button('ac-quiet', T.steps.back, 'su-back');
        back.addEventListener('click', function () {
          go(back, { step: at - 1 }, FOCUS[parts[at - 1]]);
        });
        pair.appendChild(back);
        pair.appendChild(submit);
        form.appendChild(pair);
      } else form.appendChild(submit);
      card.appendChild(form);
      if (at <= 0) providers(card);
      var line = el('p', 'ac-switch-line');
      line.appendChild(el('span', 'ac-muted', U.have));
      var to = button('ac-link', U.signin, 'to-signin');
      to.addEventListener('click', function () {
        goScreen(to, 'signin', 'f-si-id');
      });
      line.appendChild(to);
      card.appendChild(line);
    }

    /* ---------- 3 forgot the password ---------- */

    function forgot(card) {
      var P = T.forgot;
      var F = S.fp;
      if (F.sent) {
        card.appendChild(head(P.sentTitle, ''));
        card.appendChild(ctx.alert('success', '', P.sentBody));
        card.appendChild(
          resendLine(
            'fp-resend',
            function () {
              return null;
            },
            'fp-back'
          )
        );
      } else {
        card.appendChild(head(P.title, P.lead));
        var bad = F.tried && idProblem(F.id, 'email') && idProblem(F.id, 'phone');
        var send = function (from) {
          if (S.busy) return;
          if (idProblem(F.id, 'email') && idProblem(F.id, 'phone')) {
            var r = rootOf(from);
            ctx.set(function (s) {
              s.refusals++;
              s.fp.tried = true;
            });
            var n = r && r.querySelector('[data-k="f-fp-id"]');
            if (n) n.focus();
            return;
          }
          submitting(function (s) {
            s.fp.sent = true;
            countdown(s);
            s.fx = { focus: 'heading' };
          });
        };
        var form = el('div', 'ac-stack');
        form.appendChild(
          field({
            k: 'fp-id',
            label: P.field,
            type: 'text',
            value: F.id,
            autocomplete: 'username',
            ltr: true,
            error: bad ? T.errors.id : '',
            change: function (v) {
              ctx.keep(function (s) {
                s.fp.id = v;
              });
            },
            enter: send
          })
        );
        var submit = busyKey(primary(P.submit, 'fp-submit'));
        submit.addEventListener('click', function () {
          send(submit);
        });
        form.appendChild(submit);
        card.appendChild(form);
      }
      var back = button('ac-link', P.back, 'fp-back');
      back.addEventListener('click', function () {
        goScreen(back, 'signin', 'f-si-id');
      });
      var line = el('p', 'ac-switch-line');
      line.appendChild(back);
      card.appendChild(line);
    }

    /* ---------- 4 the code ---------- */

    function otp(card) {
      var O = T.otp;
      var D = S.otp.digits;
      if (steps()) {
        var n = S.otp.from === 'signup' ? signupParts().length + 1 : 2;
        card.appendChild(progress(n, n));
      }
      card.appendChild(head(O.title, ''));
      var lead = el('p', 'ac-muted');
      lead.appendChild(document.createTextNode(O.lead + ' '));
      // The phone, written as the identity writes it, with its middle digits hidden.
      var tel = ctx.tel(S.otp.phone);
      tel.classList.add('ac-tel');
      tel.setAttribute('data-masked', 'true');
      var groups = tel.textContent.split(' ');
      if (groups.length > 2) {
        var g = groups.length - 2;
        groups[g] = groups[g].replace(/[0-9٠-٩]/g, '•');
        tel.textContent = groups.join(' ');
      }
      lead.appendChild(tel);
      card.appendChild(lead);
      var form = el('div', 'ac-stack');
      if (S.otp.wrong) form.appendChild(ctx.alert('danger', O.wrong[0], O.wrong[1]));
      var box = el('div', 'ac-code');
      if (refused && (S.otp.wrong || S.otp.incomplete)) kit.shake(box);
      box.setAttribute('role', 'group');
      box.setAttribute('aria-label', O.group);
      box.setAttribute('dir', 'ltr'); // a code reads left to right in Arabic too
      if (S.otp.incomplete) box.setAttribute('aria-describedby', 'ac-otp-err');
      function verify(from) {
        if (S.busy) return;
        var code = S.otp.digits.join('');
        if (code.length < 6) {
          return go(
            from,
            function (s) {
              s.refusals++;
              s.otp.incomplete = true;
              s.otp.wrong = false;
            },
            'otp-' + Math.max(0, S.otp.digits.indexOf(''))
          );
        }
        submitting(function (s) {
          if (code === CODE) {
            var welcome = s.otp.from === 'signup';
            signedIn(s, 0);
            s.fx = { focus: 'heading' };
            if (welcome) {
              s.toast = fill(T.signup.welcome, { name: s.me.name || T.user.name });
              s.toastGen++;
            }
          } else {
            s.refusals++;
            s.otp.wrong = true;
            s.otp.incomplete = false;
            s.otp.digits = ['', '', '', '', '', ''];
            s.fx = { focus: 'otp-0' };
          }
        });
      }
      // Digits put in from box i on (typed, pasted, or a whole code the phone fills in), then the focus moves on.
      function put(from, i, text) {
        var got = digits(text).replace(/\D/g, '').split('');
        if (!got.length) return;
        var r = rootOf(from);
        var end = i;
        ctx.set(function (s) {
          for (var j = 0; j < got.length && i + j < 6; j++) {
            s.otp.digits[i + j] = got[j];
            end = i + j;
          }
          s.otp.wrong = false;
          s.otp.incomplete = false;
        });
        var full = S.otp.digits.join('').length === 6;
        var n = r && r.querySelector('[data-k="otp-' + Math.min(5, full ? 5 : end + 1) + '"]');
        if (n) n.focus();
        if (full) verify(n || from);
      }
      for (var i = 0; i < 6; i++)
        (function (i) {
          var input = key(ctx.input('text', { bare: true, value: D[i] }), 'otp-' + i);
          input.type = 'text';
          input.setAttribute('inputmode', 'numeric');
          input.setAttribute('autocomplete', i === 0 ? 'one-time-code' : 'off');
          input.setAttribute('aria-label', fill(O.digit, { n: ctx.num(i + 1) }));
          input.setAttribute('maxlength', i === 0 ? '6' : '1');
          if (S.otp.wrong) input.setAttribute('aria-invalid', 'true');
          input.addEventListener('input', function () {
            var v = input.value;
            if (!v) {
              ctx.set(function (s) {
                s.otp.digits[i] = '';
              });
              return;
            }
            put(input, i, v);
          });
          // A box that holds a digit is replaced by the next one typed.
          input.addEventListener('focus', function () {
            input.select();
          });
          input.addEventListener('paste', function (e) {
            var text = e.clipboardData ? e.clipboardData.getData('text') : '';
            e.preventDefault();
            put(input, i, text);
          });
          input.addEventListener('keydown', function (e) {
            if (e.key === 'Backspace' && !input.value && i > 0) {
              e.preventDefault();
              go(
                input,
                function (s) {
                  s.otp.digits[i - 1] = '';
                },
                'otp-' + (i - 1)
              );
            } else if (e.key === 'ArrowLeft' && i > 0) {
              e.preventDefault();
              focusKey(input, 'otp-' + (i - 1));
            } else if (e.key === 'ArrowRight' && i < 5) {
              e.preventDefault();
              focusKey(input, 'otp-' + (i + 1));
            } else if (e.key === 'Enter') {
              e.preventDefault();
              verify(input);
            }
          });
          box.appendChild(input);
        })(i);
      form.appendChild(box);
      if (S.otp.incomplete) form.appendChild(errorLine('ac-otp-err', O.incomplete));
      form.appendChild(el('p', 'ac-small ac-muted ac-center', O.demo));
      var submit = busyKey(primary(O.submit, 'otp-submit'));
      submit.addEventListener('click', function () {
        verify(submit);
      });
      form.appendChild(submit);
      form.appendChild(
        resendLine(
          'otp-resend',
          function (s) {
            s.otp.digits = ['', '', '', '', '', ''];
            s.otp.wrong = false;
          },
          'otp-0'
        )
      );
      card.appendChild(form);
      var change = button('ac-link', O.change, 'otp-change');
      change.addEventListener('click', function () {
        goScreen(
          change,
          S.otp.from === 'signup' ? 'signup' : 'signin',
          S.otp.from === 'signup' ? 'f-su-id' : 'f-si-id'
        );
      });
      var line = el('p', 'ac-switch-line');
      line.appendChild(change);
      card.appendChild(line);
    }

    /* ---------- 5 profile ---------- */

    function profile(box) {
      var P = T.profile;
      var M = S.me;
      box.appendChild(head(P.title, P.lead));
      var row = el('div', 'ac-avatar-row');
      var av = el('span', 'ac-avatar', initials(name()));
      av.setAttribute('role', 'img');
      av.setAttribute('aria-label', P.photo);
      if (M.photo) av.setAttribute('data-photo', String(M.photo));
      row.appendChild(av);
      var keys = el('div', 'ac-keys');
      var change = button('ac-quiet', P.change, 'photo-change');
      change.addEventListener('click', function () {
        ctx.set(function (s) {
          s.me.photo = s.me.photo === 1 ? 2 : 1;
        });
        toast(P.photoChanged);
      });
      keys.appendChild(change);
      var remove = button('ac-quiet', P.remove, 'photo-remove');
      remove.disabled = !M.photo;
      remove.addEventListener('click', function () {
        go(
          remove,
          function (s) {
            s.me.photo = 0;
          },
          'photo-change'
        );
        toast(P.photoRemoved);
      });
      keys.appendChild(remove);
      row.appendChild(keys);
      box.appendChild(row);

      var grid = el('div', 'ac-grid2');
      // What is typed stays (a redraw for another key keeps it) until «save» takes it.
      grid.appendChild(
        field({
          k: 'pf-name',
          label: P.name,
          value: typeof M.draftName === 'string' ? M.draftName : name(),
          autocomplete: 'name',
          change: function (v) {
            ctx.keep(function (s) {
              s.me.draftName = v;
            });
          }
        })
      );
      grid.appendChild(
        field({
          k: 'pf-email',
          label: P.email,
          type: 'email',
          value: typeof M.draftEmail === 'string' ? M.draftEmail : email(),
          autocomplete: 'email',
          ltr: true,
          change: function (v) {
            ctx.keep(function (s) {
              s.me.draftEmail = v;
            });
          }
        })
      );
      var phone = el('div', 'ac-read');
      phone.setAttribute('data-read', 'phone');
      phone.appendChild(el('span', null, P.phone));
      var pv = el('span', 'ac-row');
      pv.appendChild(ctx.tel(PHONE));
      var ok = el('span', 'ac-badge');
      ok.setAttribute('data-tone', 'success');
      ok.appendChild(ctx.icon('check'));
      ok.appendChild(el('span', null, P.verified));
      pv.appendChild(ok);
      phone.appendChild(pv);
      grid.appendChild(phone);
      var addr = el('div', 'ac-read');
      addr.setAttribute('data-read', 'address');
      addr.appendChild(el('span', null, P.address));
      var av2 = el('span');
      av2.appendChild(ctx.address(ADDRESS));
      addr.appendChild(av2);
      grid.appendChild(addr);
      box.appendChild(grid);

      function seg(title, options, chosen, k, pick) {
        var s = el('div', 'ac-setting');
        var t = el('p', null, title);
        t.id = 'ac-' + k + '-label';
        s.appendChild(t);
        var g = el('div', 'ac-seg');
        g.setAttribute('role', 'radiogroup');
        g.setAttribute('aria-labelledby', t.id);
        options.forEach(function (label, i) {
          var b = button(null, label, k + '-' + i);
          b.setAttribute('role', 'radio');
          b.setAttribute('aria-checked', String(i === chosen));
          b.tabIndex = i === chosen ? 0 : -1;
          b.addEventListener('click', function () {
            ctx.set(function (st) {
              pick(st, i);
            });
          });
          b.addEventListener('keydown', function (e) {
            var step = {
              ArrowDown: 1,
              ArrowUp: -1,
              ArrowRight: ctx.lang === 'ar' ? -1 : 1,
              ArrowLeft: ctx.lang === 'ar' ? 1 : -1
            }[e.key];
            if (!step) return;
            e.preventDefault();
            var j = (i + step + options.length) % options.length;
            go(
              b,
              function (st) {
                pick(st, j);
              },
              k + '-' + j
            );
          });
          g.appendChild(b);
        });
        s.appendChild(g);
        return s;
      }
      var prefs = el('div', 'ac-grid2');
      prefs.appendChild(
        seg(P.lang, P.langs, M.lang, 'pf-lang', function (s, i) {
          s.me.lang = i;
        })
      );
      prefs.appendChild(
        seg(P.theme, P.themes, M.theme, 'pf-theme', function (s, i) {
          s.me.theme = i;
        })
      );
      box.appendChild(prefs);
      var sw = ctx.input('switch', { label: P.notify, checked: M.notify });
      var swi = key(sw.querySelector('input'), 'pf-notify');
      swi.addEventListener('change', function () {
        var on = swi.checked;
        ctx.set(function (s) {
          s.me.notify = on;
        });
      });
      box.appendChild(sw);
      var save = primary(P.save, 'pf-save');
      save.addEventListener('click', function () {
        ctx.set(function (s) {
          if (typeof s.me.draftName === 'string' && s.me.draftName.trim()) s.me.name = s.me.draftName.trim();
          if (typeof s.me.draftEmail === 'string' && EMAIL.test(s.me.draftEmail.trim()))
            s.me.email = s.me.draftEmail.trim();
          delete s.me.draftName;
          delete s.me.draftEmail;
        });
        toast(P.saved);
      });
      var end = el('div', 'ac-row');
      end.appendChild(save);
      box.appendChild(end);
    }

    /* ---------- 6 plan and invoices ---------- */

    function billing(box) {
      var B = T.billing;
      var M = S.me;
      box.appendChild(head(B.title, B.lead));
      var plan = el('section', 'ac-box');
      plan.setAttribute('data-plan', String(M.plan));
      plan.setAttribute('aria-labelledby', 'ac-plan-title');
      var top = el('div', 'ac-row');
      var named = el('div', 'ac-head');
      var cap = el('p', 'ac-small ac-muted', B.current);
      cap.id = 'ac-plan-title';
      named.appendChild(cap);
      named.appendChild(el('p', 'ac-plan-name', B.plans[M.plan][0]));
      top.appendChild(named);
      var price = el('p', 'ac-price');
      price.appendChild(ctx.money(PLANS[M.plan]));
      price.appendChild(el('span', 'ac-muted ac-small', B.perMonth));
      top.appendChild(price);
      plan.appendChild(top);
      plan.appendChild(el('p', 'ac-muted', B.plans[M.plan][1]));
      var renew = el('p', 'ac-small');
      renew.setAttribute('data-renews', '');
      renew.textContent = fill(B.renews, { date: ctx.date(new Date(RENEWS), { dateStyle: 'long', timeZone: 'UTC' }) });
      plan.appendChild(renew);
      var change = primary(B.change, 'plan-change');
      change.setAttribute('aria-haspopup', 'dialog');
      change.addEventListener('click', function () {
        var r = rootOf(change);
        ctx.set(function (s) {
          s.dialog = { kind: 'plan', choice: s.me.plan, from: 'plan-change' };
          s.fx = { dialog: true };
        });
        var n = r && r.querySelector('[data-k="plan-opt-' + S.me.plan + '"]');
        if (n) n.focus();
      });
      var keys = el('div', 'ac-row');
      keys.appendChild(change);
      plan.appendChild(keys);
      box.appendChild(plan);

      var pay = el('section', 'ac-box');
      pay.setAttribute('aria-labelledby', 'ac-pay-title');
      var ph = el('h2', null, B.payment);
      ph.id = 'ac-pay-title';
      pay.appendChild(ph);
      var list = el('ul', 'ac-pay');
      B.methods.forEach(function (label, i) {
        var li = el('li');
        li.setAttribute('data-method', i === 0 ? 'mada' : 'applepay');
        li.setAttribute('data-default', String(M.pay === i));
        var main = el('span', 'ac-pay-main');
        var t = el('strong');
        t.appendChild(el('span', null, label));
        if (i === 0) {
          t.appendChild(document.createTextNode(' '));
          var m = el('bdi', 'ac-mask', '•••• 4821');
          m.setAttribute('dir', 'ltr');
          t.appendChild(m);
        }
        main.appendChild(t);
        main.appendChild(el('span', 'ac-small ac-muted', i === 0 ? B.card : B.wallet));
        li.appendChild(main);
        if (M.pay === i) {
          var d = el('span', 'ac-badge', B.isDefault);
          d.setAttribute('data-tone', 'success');
          li.appendChild(d);
        } else {
          var mk = button('ac-quiet', B.makeDefault, 'pay-' + i);
          mk.setAttribute('aria-label', B.makeDefault + ': ' + label);
          mk.addEventListener('click', function () {
            go(
              mk,
              function (s) {
                s.me.pay = i;
              },
              'pay-' + (1 - i)
            );
          });
          li.appendChild(mk);
        }
        list.appendChild(li);
      });
      pay.appendChild(list);
      box.appendChild(pay);

      var inv = el('section', 'ac-box' + (mobile ? ' ac-list-invoices' : ''));
      inv.setAttribute('aria-labelledby', 'ac-inv-title');
      var ih = el('h2', null, B.invoices);
      ih.id = 'ac-inv-title';
      inv.appendChild(ih);
      // In the phone: a list, each invoice a row with swipe actions (download, email it) when the shell's swipe is on.
      if (mobile) {
        inv.appendChild(invoiceList(B));
        box.appendChild(inv);
        return;
      }
      var table = el('table', 'ac-table');
      table.setAttribute('aria-labelledby', 'ac-inv-title');
      var thead = el('thead');
      var hr = el('tr');
      B.cols.forEach(function (c) {
        var th = el('th', null, c);
        th.setAttribute('scope', 'col');
        hr.appendChild(th);
      });
      thead.appendChild(hr);
      table.appendChild(thead);
      var tbody = el('tbody');
      INVOICES.forEach(function (x, i) {
        var tr = el('tr');
        tr.setAttribute('data-invoice', x.no);
        function cell(col, node) {
          var td = el('td');
          td.setAttribute('data-col', col);
          td.setAttribute('data-label', B.cols[['date', 'no', 'amount', 'status', 'download'].indexOf(col)]);
          if (typeof node === 'string') td.textContent = node;
          else td.appendChild(node);
          tr.appendChild(td);
        }
        cell('date', ctx.date(new Date(x.at), { dateStyle: 'medium', timeZone: 'UTC' }));
        var no = el('bdi', null, x.no);
        cell('no', no);
        cell('amount', ctx.money(x.amount, { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
        var badge = el('span', 'ac-badge');
        badge.setAttribute('data-tone', x.status === 'paid' ? 'success' : 'danger');
        badge.appendChild(ctx.icon(x.status === 'paid' ? 'check' : 'close'));
        badge.appendChild(el('span', null, B.status[x.status]));
        cell('status', badge);
        var dl = button('ac-dl', null, 'dl-' + i);
        dl.setAttribute('aria-label', fill(B.downloadLabel, { no: x.no }));
        dl.appendChild(downloadGlyph());
        dl.appendChild(el('span', null, B.download));
        dl.addEventListener('click', function () {
          toast(fill(B.downloading, { no: x.no }));
        });
        cell('download', dl);
        tbody.appendChild(tr);
      });
      table.appendChild(tbody);
      inv.appendChild(table);
      box.appendChild(inv);
    }

    // The phone's invoices: a list of rows (date, number, amount, status, the download key), each with its actions by
    // a swipe or its «⋯» key (inv-<i>-more, inv-<i>-act-N).
    function invoiceList(B) {
      var ul = el('ul', 'ac-invoices');
      ul.setAttribute('aria-labelledby', 'ac-inv-title');
      INVOICES.forEach(function (x, i) {
        var row = el('div', 'ac-inv');
        row.setAttribute('data-invoice', x.no);
        function cell(col, node) {
          var c = el('span');
          c.setAttribute('data-col', col);
          c.setAttribute('data-label', B.cols[['date', 'no', 'amount', 'status', 'download'].indexOf(col)]);
          if (typeof node === 'string') c.textContent = node;
          else c.appendChild(node);
          row.appendChild(c);
        }
        cell('date', ctx.date(new Date(x.at), { dateStyle: 'medium', timeZone: 'UTC' }));
        cell('no', el('bdi', null, x.no));
        cell('amount', ctx.money(x.amount, { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
        var badge = el('span', 'ac-badge');
        badge.setAttribute('data-tone', x.status === 'paid' ? 'success' : 'danger');
        badge.appendChild(ctx.icon(x.status === 'paid' ? 'check' : 'close'));
        badge.appendChild(el('span', null, B.status[x.status]));
        cell('status', badge);
        var dl = button('ac-dl', null, 'dl-' + i);
        dl.setAttribute('aria-label', fill(B.downloadLabel, { no: x.no }));
        dl.appendChild(downloadGlyph());
        dl.appendChild(el('span', null, B.download));
        dl.addEventListener('click', function () {
          toast(fill(B.downloading, { no: x.no }));
        });
        cell('download', dl);
        var more = 'inv-' + i + '-more';
        ul.appendChild(
          kit.swipeRow(row, {
            k: 'inv-' + i,
            title: x.no,
            actions: [
              {
                label: B.download,
                icon: downloadGlyph(),
                tone: 'primary',
                run: function () {
                  toast(fill(B.downloading, { no: x.no }));
                  go(null, {}, more);
                }
              },
              {
                label: B.swipe,
                icon: H.devices ? H.devices.glyph('mail') : null,
                run: function () {
                  toast(fill(B.emailed, { no: x.no }));
                  go(null, {}, more);
                }
              }
            ]
          })
        );
      });
      return ul;
    }
    // Pulling the plan down (or its «Refresh» key) brings the subscription and the invoices up to date.
    function synced(s) {
      s.toast = T.billing.synced;
      s.toastGen++;
      var gen = s.toastGen;
      ctx.later(2800, function (st) {
        if (st.toastGen === gen) st.toast = null;
      });
    }

    /* ---------- 7 delete ---------- */

    function removal(box) {
      var D = T.delete;
      box.appendChild(head(D.title, ''));
      var zone = el('section', 'ac-zone');
      zone.setAttribute('aria-labelledby', 'ac-zone-title');
      var zh = el('h2', null, D.zone);
      zh.id = 'ac-zone-title';
      zone.appendChild(zh);
      zone.appendChild(el('p', null, D.lead));
      var list = el('ul', 'ac-losses');
      D.losses.forEach(function (x) {
        list.appendChild(el('li', null, x));
      });
      zone.appendChild(list);
      var open = button('ac-danger', D.open, 'del-open');
      open.setAttribute('aria-haspopup', 'dialog');
      open.addEventListener('click', function () {
        var r = rootOf(open);
        ctx.set(function (s) {
          s.dialog = { kind: 'delete', word: '', from: 'del-open' };
          s.fx = { dialog: true };
        });
        var n = r && r.querySelector('[data-k="f-del-word"]');
        if (n) n.focus();
      });
      var keys = el('div', 'ac-row');
      keys.appendChild(open);
      zone.appendChild(keys);
      box.appendChild(zone);
    }

    function goodbye(box) {
      var D = T.delete;
      var b = el('div', 'ac-bye');
      b.setAttribute('role', 'status');
      var mark = el('span', 'ac-mark');
      mark.setAttribute('aria-hidden', 'true');
      mark.appendChild(ctx.icon('check'));
      b.appendChild(mark);
      b.appendChild(heading(mobile ? 'h2' : 'h1', D.byeTitle));
      b.appendChild(el('p', 'ac-muted', D.byeBody));
      var again = primary(D.again, 'bye-again');
      again.addEventListener('click', function () {
        var r = rootOf(again);
        var fresh = start();
        ctx.set(function (s) {
          Object.keys(fresh).forEach(function (k) {
            s[k] = fresh[k];
          });
        });
        ctx.reveal(0);
        var n = r && r.querySelector('[data-k="f-si-id"]');
        if (n) n.focus();
      });
      b.appendChild(again);
      box.appendChild(b);
    }

    /* ---------- dialogs (they hold the focus; Esc closes them) ---------- */

    function closeDialog(from) {
      var back = S.dialog && S.dialog.from;
      go(
        from,
        function (s) {
          s.dialog = null;
          s.waitGen++;
          s.wait = 0;
        },
        back
      );
    }
    function holdFocus(box) {
      box.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
          closeDialog(box);
          return;
        }
        if (e.key !== 'Tab') return;
        var all = Array.prototype.filter.call(
          box.querySelectorAll('a[href], button, input, select, textarea, [tabindex]'),
          function (n) {
            return !n.disabled && n.tabIndex >= 0 && n.getClientRects().length;
          }
        );
        if (!all.length) return;
        var at = box.getRootNode().activeElement;
        var first = all[0];
        var last = all[all.length - 1];
        if (e.shiftKey && (at === first || !box.contains(at))) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && (at === last || !box.contains(at))) {
          e.preventDefault();
          first.focus();
        }
      });
    }
    // A dialog: on the web a centred box; in the phone a sheet in the shell's kind (iOS's, or Material's bottom sheet).
    function dialogShell(title, k) {
      var d = el(
        'div',
        !mobile
          ? 'ac-dialog'
          : md
            ? 'md-sheet'
            : 'ios-sheet' +
              (shell.sheet === 'full' ? ' ios-sheet--full' : shell.sheet === 'card' ? ' app-sheet--card' : '')
      );
      if (md) d.setAttribute('data-kind', shell.sheet);
      d.setAttribute('role', k === 'delete' ? 'alertdialog' : 'dialog');
      d.setAttribute('aria-modal', 'true');
      d.setAttribute('aria-labelledby', 'ac-dialog-title');
      d.setAttribute('data-dialog', k);
      if (mobile) {
        if (fx.dialog) d.setAttribute('data-enter', 'true');
        else d.classList.add('dv-still');
        var grab = el('div', md ? 'md-handle' : 'ios-grabber');
        grab.setAttribute('aria-hidden', 'true');
        d.appendChild(grab);
        var hd = el('div', md ? 'md-sheet-head' : 'ios-sheet-head');
        var h = el('h2', null, title);
        h.id = 'ac-dialog-title';
        hd.appendChild(h);
        d.appendChild(hd);
        var body = el('div', md ? 'md-sheet-body' : 'ios-sheet-body');
        body.setAttribute('data-scroll', 'ac-sheet');
        var stack = el('div', 'ac-root ac-stack');
        body.appendChild(stack);
        d.appendChild(body);
        return { node: d, body: stack };
      }
      var h2 = el('h2', null, title);
      h2.id = 'ac-dialog-title';
      d.appendChild(h2);
      return { node: d, body: d };
    }
    function actions(box, list) {
      var a = el('div', mobile ? 'ac-actions ac-sheet-actions' : 'ac-actions');
      list.forEach(function (n) {
        a.appendChild(n);
      });
      box.appendChild(a);
    }

    function dialogNode() {
      var d = S.dialog;
      if (!d) return null;
      var shell;
      if (d.kind === 'terms') {
        var Tm = T.terms;
        shell = dialogShell(Tm.title, 'terms');
        var ul = el('ul', 'ac-losses');
        Tm.points.forEach(function (p) {
          ul.appendChild(el('li', null, p));
        });
        shell.body.appendChild(ul);
        var close = primary(Tm.close, 'terms-close');
        close.addEventListener('click', function () {
          closeDialog(close);
        });
        actions(shell.body, [close]);
      } else if (d.kind === 'nafath') {
        var N = T.nafath;
        shell = dialogShell(N.title, 'nafath');
        shell.body.appendChild(el('p', null, N.body));
        var num = el('p', 'ac-number', ctx.num(d.n));
        num.setAttribute('aria-label', N.number + ' ' + ctx.num(d.n));
        shell.body.appendChild(num);
        if (S.wait > 0)
          shell.body.appendChild(el('p', 'ac-small ac-muted ac-center', fill(N.ends, { s: ctx.num(S.wait) })));
        var cancel = button('ac-quiet', N.cancel, 'nafath-cancel');
        cancel.addEventListener('click', function () {
          closeDialog(cancel);
        });
        var ok = primary(N.confirm, 'nafath-confirm');
        ok.addEventListener('click', function () {
          go(
            ok,
            function (s) {
              signedIn(s, 0);
            },
            'heading'
          );
          toast(fill(T.signedVia, { p: T.via.nafath }));
        });
        actions(shell.body, [cancel, ok]);
      } else if (d.kind === 'plan') {
        var B = T.billing;
        shell = dialogShell(B.dialogTitle, 'plan');
        shell.body.appendChild(el('p', 'ac-muted', B.dialogLead));
        var g = el('div', 'ac-plans');
        g.setAttribute('role', 'radiogroup');
        g.setAttribute('aria-labelledby', 'ac-dialog-title');
        B.plans.forEach(function (p, i) {
          var b = button('ac-plan', null, 'plan-opt-' + i);
          b.setAttribute('role', 'radio');
          b.setAttribute('aria-checked', String(d.choice === i));
          b.tabIndex = d.choice === i ? 0 : -1;
          var words = el('span');
          words.appendChild(el('strong', null, p[0]));
          words.appendChild(el('span', 'ac-small ac-muted', p[1]));
          if (i === S.me.plan) words.appendChild(el('span', 'ac-small ac-muted', B.currentTag));
          b.appendChild(words);
          var price = el('span');
          price.appendChild(ctx.money(PLANS[i]));
          b.appendChild(price);
          b.addEventListener('click', function () {
            ctx.set(function (s) {
              s.dialog.choice = i;
            });
          });
          b.addEventListener('keydown', function (e) {
            var step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
            if (!step) return;
            e.preventDefault();
            var j = (i + step + PLANS.length) % PLANS.length;
            go(
              b,
              function (s) {
                s.dialog.choice = j;
              },
              'plan-opt-' + j
            );
          });
          g.appendChild(b);
        });
        shell.body.appendChild(g);
        var no = button('ac-quiet', B.cancel, 'plan-cancel');
        no.addEventListener('click', function () {
          closeDialog(no);
        });
        var yes = primary(B.confirm, 'plan-confirm');
        yes.addEventListener('click', function () {
          var choice = S.dialog.choice;
          go(
            yes,
            function (s) {
              s.me.plan = choice;
              s.dialog = null;
            },
            'plan-change'
          );
          toast(fill(B.changed, { plan: B.plans[choice][0] }));
        });
        actions(shell.body, [no, yes]);
      } else if (d.kind === 'delete') {
        var D = T.delete;
        shell = dialogShell(D.dialogTitle, 'delete');
        shell.node.setAttribute('aria-describedby', 'ac-del-lose');
        var lose = el('div', 'ac-head');
        lose.id = 'ac-del-lose';
        lose.appendChild(el('p', null, D.lose));
        var ul2 = el('ul', 'ac-losses');
        D.losses.forEach(function (x) {
          ul2.appendChild(el('li', null, x));
        });
        lose.appendChild(ul2);
        shell.body.appendChild(lose);
        var matches = d.word.trim() === D.word;
        shell.body.appendChild(
          field({
            k: 'del-word',
            label: fill(D.type, { word: D.word }),
            value: d.word,
            autocomplete: 'off',
            change: function (v) {
              var was = S.dialog.word.trim() === D.word;
              if ((v.trim() === D.word) !== was)
                ctx.set(function (s) {
                  s.dialog.word = v;
                });
              else
                ctx.keep(function (s) {
                  s.dialog.word = v;
                });
            }
          })
        );
        var keepIt = button('ac-quiet', D.cancel, 'del-cancel');
        keepIt.addEventListener('click', function () {
          closeDialog(keepIt);
        });
        var final = button('ac-danger', D.confirm, 'del-confirm');
        final.setAttribute('data-solid', 'true');
        final.disabled = !matches;
        final.addEventListener('click', function () {
          if (S.dialog.word.trim() !== D.word) return;
          go(
            final,
            function (s) {
              s.dialog = null;
              s.screen = 'bye';
            },
            'heading'
          );
        });
        actions(shell.body, [keepIt, final]);
      }
      if (!shell) return null;
      holdFocus(shell.node);
      return shell.node;
    }

    /* ---------- the auth screens' arrangement (the layout) ---------- */

    function authCard() {
      var card = el('div', 'ac-card ac-stack' + (mobile ? ' ac-mcard' : ''));
      if (S.screen === 'signup') signUp(card);
      else if (S.screen === 'forgot') forgot(card);
      else if (S.screen === 'otp') otp(card);
      else if (S.screen === 'link') linkSent(card);
      else signIn(card);
      return card;
    }
    function brandSide(cls) {
      var side = el('section', cls);
      side.setAttribute('aria-label', T.app);
      side.appendChild(el('h2', null, T.brand.title));
      if (!mobile) {
        var ul = el('ul');
        T.brand.points.forEach(function (p) {
          var li = el('li');
          li.appendChild(ctx.icon('check'));
          li.appendChild(el('span', null, p));
          ul.appendChild(li);
        });
        side.appendChild(ul);
      }
      return side;
    }
    function section() {
      var box = el('div', 'ac-stack');
      box.setAttribute('data-section', ['profile', 'billing', 'delete'][S.section]);
      [profile, billing, removal][S.section](box);
      return box;
    }
    function toastNode() {
      if (!S.toast) return null;
      // In the phone on Material: a snackbar.
      if (md) return kit.toast(S.toast);
      var wrap = el('div', 'ac-root ac-toast-box');
      wrap.appendChild(ctx.alert('toast', S.toast));
      return wrap;
    }
    var SECTION_ICONS = ['user', 'settings', 'close'];

    var dialog = dialogNode();

    /* ---------- the web page ---------- */

    function webPage() {
      var rootBox = el('div', 'ac-root ac-page');
      rootBox.setAttribute('data-layout', A.layout);
      rootBox.setAttribute('data-method', A.method);
      rootBox.setAttribute('data-screen', S.screen);
      var page = el('div', 'ac-page-body');
      var top = el('header', 'ac-top');
      var logo = el('span', 'ac-logo');
      var dot = el('i');
      dot.setAttribute('aria-hidden', 'true');
      logo.appendChild(dot);
      logo.appendChild(el('span', null, ctx.brand));
      top.appendChild(logo);
      var tk = el('div', 'ac-top-keys');
      if (S.screen === 'account') {
        var who = el('span', 'ac-who');
        var av = el('span', 'ac-avatar', initials(name()));
        av.setAttribute('aria-hidden', 'true');
        if (S.me.photo) av.setAttribute('data-photo', String(S.me.photo));
        who.appendChild(av);
        who.appendChild(el('span', null, name()));
        tk.appendChild(who);
        var leave = button('ac-quiet', T.top.signout, 'signout');
        leave.addEventListener('click', function () {
          goScreen(leave, 'signin', 'f-si-id');
        });
        tk.appendChild(leave);
      } else if (S.screen !== 'bye') {
        var other = S.screen === 'signup' ? 'signin' : 'signup';
        var sw = button('ac-quiet', T.top[other], 'top-' + other);
        sw.addEventListener('click', function () {
          goScreen(sw, other, other === 'signup' ? 'f-su-name' : 'f-si-id');
        });
        tk.appendChild(sw);
      }
      top.appendChild(tk);
      page.appendChild(top);
      var main = el('main', 'ac-main');
      if (S.screen === 'account') {
        var shell = el('div', 'ac-shell');
        var nav = el('nav', 'ac-nav');
        nav.setAttribute('aria-label', T.top.menu);
        T.sections.forEach(function (label, i) {
          var b = button(null, null, 'sec-' + i);
          b.appendChild(ctx.icon(SECTION_ICONS[i]));
          b.appendChild(el('span', null, label));
          if (i === 2) b.setAttribute('data-tone', 'danger');
          if (i === S.section) b.setAttribute('aria-current', 'page');
          b.addEventListener('click', function () {
            go(b, { section: i }, 'heading');
          });
          nav.appendChild(b);
        });
        shell.appendChild(nav);
        shell.appendChild(section());
        main.appendChild(shell);
      } else if (S.screen === 'bye') {
        goodbye(main);
      } else {
        var auth = el('div', 'ac-auth');
        auth.setAttribute('data-layout', A.layout);
        if (A.layout === 'split') auth.appendChild(brandSide('ac-brandside'));
        auth.appendChild(authCard());
        main.appendChild(auth);
      }
      page.appendChild(main);
      rootBox.appendChild(page);
      if (dialog) {
        page.setAttribute('inert', '');
        var veil = el('div', 'ac-root ac-veil');
        if (fx.dialog) veil.setAttribute('data-enter', 'true');
        veil.addEventListener('click', function (e) {
          if (e.target === veil) closeDialog(veil);
        });
        veil.appendChild(dialog);
        ctx.layer.appendChild(veil);
      }
      var t = toastNode();
      if (t) ctx.layer.appendChild(t);
      return rootBox;
    }

    /* ---------- the iPhone ---------- */

    function phoneScreen() {
      var inside = S.screen === 'account';
      // The account, and a sign-in card, stand on the grouped grey; a plain or split screen is the page itself.
      var grey = inside || (S.screen !== 'bye' && ['card', 'phone', 'steps'].indexOf(A.layout) !== -1);
      var screen = kit.screen({ grouped: grey, className: 'ac-screen' });
      screen.setAttribute('data-layout', A.layout);
      screen.setAttribute('data-method', A.method);
      screen.setAttribute('data-screen', S.screen);
      // The account's header: none on iOS's tab bar (each section's heading is its large title); Material's top app
      // bar with the app's name; the bar that holds the drawer's menu key or stands over the tabs.
      var bar =
        inside && (md || shell.nav === 'drawer' || shell.nav === 'top-tabs')
          ? kit.header(T.app, { size: shell.header === 'large' ? 'inline' : shell.header })
          : null;
      var page = kit.body(null, {
        k: 'ac-' + S.screen,
        bare: !bar,
        notabs: !inside,
        onRefresh: inside && S.section === 1 ? synced : null
      });
      if (!md && !bar) page.classList.add('ios-scroll--bare');
      if (!md && !inside) page.classList.add('ios-scroll--notabs');
      var rootBox = el('div', 'ac-root ac-stack');
      if (inside) {
        rootBox.appendChild(section());
        if (S.section === 0) {
          var leave = button(CL.btn + ' ' + CL.tonal, T.top.signout, 'signout');
          leave.addEventListener('click', function () {
            goScreen(leave, 'signin', 'f-si-id');
          });
          rootBox.appendChild(leave);
        }
      } else if (S.screen === 'bye') {
        goodbye(rootBox);
      } else {
        if (A.layout === 'split') rootBox.appendChild(brandSide('ac-mbrand'));
        var card = authCard();
        if (A.layout === 'plain') card.classList.remove('ac-mcard');
        rootBox.appendChild(card);
      }
      page.appendChild(rootBox);
      if (bar) screen.appendChild(bar);
      screen.appendChild(page);
      // The shell's navigation: iOS's floating tab bar, Material's navigation bar, a drawer, or tabs under the header.
      if (inside) {
        var nav = kit.nav(
          T.sections.map(function (label, i) {
            return { label: label, icon: ctx.icon(SECTION_ICONS[i]), k: 'sec-' + i };
          }),
          S.section,
          function (i) {
            go(null, { section: i }, 'heading');
          },
          { label: T.top.menu, title: T.app }
        );
        // iOS's tab bar keeps this example's look: the icons stand alone in the key.
        Array.prototype.forEach.call(nav.querySelectorAll('.ios-tab > .app-tab-icon'), function (ic) {
          while (ic.firstChild) ic.parentNode.insertBefore(ic.firstChild, ic);
          ic.parentNode.removeChild(ic);
        });
        screen.appendChild(nav);
      }
      if (dialog) {
        page.setAttribute('inert', '');
        Array.prototype.forEach.call(screen.querySelectorAll('.app-nav, .app-header'), function (n) {
          n.setAttribute('inert', '');
        });
        var dim = el('div', CL.scrim);
        dim.setAttribute('aria-hidden', 'true');
        if (!fx.dialog) dim.classList.add('dv-still');
        dim.addEventListener('click', function () {
          closeDialog(dim);
        });
        screen.appendChild(dim);
        screen.appendChild(dialog);
      }
      var t = toastNode();
      if (t) screen.appendChild(t);
      return kit.frame({ screen: screen, label: T.app });
    }

    var out = mobile ? phoneScreen() : webPage();
    if (ctx.live)
      Promise.resolve().then(function () {
        if (!out.isConnected) return;
        rootNode = out.getRootNode();
        if (fx.focus) {
          var n = rootNode.querySelector('[data-k="' + fx.focus + '"]');
          if (n) n.focus({ preventScroll: true });
        }
      });
    return out;
  }

  H.scenes.account = {
    css: CSS,
    render: function (ctx) {
      return draw(ctx, false);
    },
    text: TEXT,
    start: start
  };
  H.scenes['account-mobile'] = {
    css: CSS,
    render: function (ctx) {
      return draw(ctx, true);
    },
    text: TEXT,
    start: start,
    device: 'phone'
  };
})(typeof self !== 'undefined' ? self : this);
