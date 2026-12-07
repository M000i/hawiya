/*
 * Preview scene: forms that work (task 2.7, R-028; a working prototype on the owner's request, 2026-11-30: «as if it
 * were a real experience»). Browser: window.Hawiya.scenes.form.
 *
 * Two tabs: «Create an account» and «Sign in».
 *   - Create an account, in four steps with a step bar the user can click back on:
 *       1 account: name, email (format checked), password with a live strength meter and show/hide, confirmation;
 *       2 work: company, a team-size list that opens and closes from the keyboard, a phone number with its country
 *         code list, a start date picked in a small calendar, a description with a live counter and a limit;
 *       3 preferences: interest ticks, plan cards (a radio group), switches, a file upload with its progress (it can
 *         be removed), a field that cannot be changed;
 *       4 review: everything entered, each part with «Edit», and the terms tick; then a short wait and a success
 *         screen with «Start again».
 *     «Next» checks the step: a summary at the top links to each field with a problem (the focus moves there), and
 *     each field says what is wrong under it; a field is checked when the user leaves it too. «Save as draft» shows a
 *     toast. Help keys show a tip under the pointer or the focus.
 *   - Sign in: email, password with show/hide, «remember me», «forgot your password?» (a reset view, then «link
 *     sent»), messages for empty or wrong fields, a wait, then success.
 *
 * The text fields, the lists' keys and the date key are drawn by the identity's form fields template (ctx.input and
 * the recipe's .hw-input class, picker/js/ui/preview.js); the toast by its alerts template (ctx.alert).
 *
 * Sample content in both preview languages (not the tool's interface text). Text-only DOM, logical properties,
 * only the identity's CSS variables. What the user types stays in the scene's state (picker/js/ui/preview.js).
 */
(function (root) {
  'use strict';

  var H = (root.Hawiya = root.Hawiya || {});
  H.scenes = H.scenes || {};
  var live = { root: null }; // the example's root while it is on screen (see focusKey)

  var TEXT = {
    ar: {
      tabs: ['إنشاء حساب', 'تسجيل الدخول'],
      steps: ['الحساب', 'بيانات العمل', 'التفضيلات', 'المراجعة'],
      stepOf: ['الخطوة', 'من'],
      titles: ['أنشئ حسابك', 'عن عملك', 'كيف تحب أن تعمل؟', 'راجع بياناتك'],
      leads: [
        'خطوات قليلة وتبدأ. لا نطلب بطاقة دفع.',
        'نجهّز مساحتك على قدر فريقك.',
        'تقدر تغيّر هذه الاختيارات لاحقًا من الإعدادات.',
        'تأكد أن كل شيء صحيح قبل إنشاء الحساب.'
      ],
      note: 'بياناتك محفوظة لدينا، ولا نشاركها مع أحد.',
      sample: { name: 'سارة أحمد', email: 'sara@example', company: 'شركة مدار' },
      fields: {
        name: ['الاسم الكامل', 'كما تريد أن يظهر في الفواتير.'],
        email: ['البريد الإلكتروني', 'نرسل إليه رابط التأكيد.'],
        pass: ['كلمة المرور', '8 أحرف على الأقل، فيها رقم وحرف كبير.'],
        pass2: ['تأكيد كلمة المرور', ''],
        company: ['اسم الشركة', ''],
        size: ['حجم الفريق', 'اختر حجم الفريق'],
        phone: ['رقم الجوال', ''],
        date: ['تاريخ البدء', 'اختر يومًا'],
        about: ['ماذا ستستخدمه له؟', 'اختياري.'],
        interests: ['ما الذي يهمك؟', 'اختر واحدًا أو أكثر.'],
        plan: ['الباقة', ''],
        file: ['شعار الشركة', 'PNG أو SVG، حتى 2 ميجابايت'],
        locked: ['رقم الحساب', 'يُنشأ تلقائيًا بعد التسجيل']
      },
      errors: {
        name: 'اكتب اسمك الكامل.',
        email: 'اكتب بريدًا صحيحًا، مثل name@example.com',
        pass: 'كلمة المرور قصيرة: 8 أحرف على الأقل.',
        pass2: 'كلمتا المرور غير متطابقتين.',
        company: 'اكتب اسم الشركة.',
        size: 'اختر حجم الفريق.',
        phone: 'اكتب رقم جوال صحيحًا من 8 أرقام أو أكثر.',
        date: 'اختر تاريخ البدء.',
        interests: 'اختر اهتمامًا واحدًا على الأقل.',
        terms: 'وافق على الشروط لتكمل.'
      },
      summary: 'صحّح ما يلي لتكمل:',
      show: ['إظهار', 'إخفاء'],
      showLabel: ['أظهر كلمة المرور', 'أخفِ كلمة المرور'],
      strength: ['ضعيفة', 'مقبولة', 'جيدة', 'قوية'],
      strengthLabel: 'قوة كلمة المرور',
      match: 'متطابقتان',
      sizes: ['من 1 إلى 10 أشخاص', 'من 11 إلى 50 شخصًا', 'من 51 إلى 200 شخص', 'أكثر من 200 شخص'],
      codes: [
        ['+966', 'السعودية'],
        ['+971', 'الإمارات'],
        ['+965', 'الكويت'],
        ['+20', 'مصر']
      ],
      codeLabel: 'رمز الدولة',
      months: ['نوفمبر', 'ديسمبر', 'يناير'],
      days: ['أحد', 'إثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'],
      daysShort: ['ح', 'ن', 'ث', 'ر', 'خ', 'ج', 'س'],
      calendar: ['اختر التاريخ', 'الشهر السابق', 'الشهر التالي'],
      left: 'المتبقي',
      interests: ['المهام', 'التقارير', 'الفواتير', 'المحادثات'],
      plans: [
        ['الأساسية', 'مجانًا للأفراد'],
        ['المتقدمة', '{money} شهريًا'],
        ['المؤسسات', 'حسب الطلب']
      ],
      switches: [
        ['ملخص أسبوعي', 'رسالة كل أحد بما أُنجز وما تأخر.'],
        ['تنبيهات على الجوال', 'عند كل تعليق أو موعد قريب.']
      ],
      upload: ['اسحب الملف هنا أو اختر من جهازك', 'logo.svg', '24 كيلوبايت', 'تم الرفع', 'يُرفع الآن', 'احذف الملف'],
      lockedNote: 'لا يمكن تغييره',
      help: ['مساعدة', 'استخدم عبارة يسهل عليك تذكرها ويصعب تخمينها.', 'يساعدنا هذا على اقتراح الباقة المناسبة.'],
      review: { groups: ['الحساب', 'العمل', 'التفضيلات'], edit: 'تعديل', none: 'لم يُحدَّد', noFile: 'بلا ملف' },
      on: ['مفعّل', 'متوقف'],
      terms: 'أوافق على الشروط وسياسة الخصوصية',
      back: 'السابق',
      next: 'التالي',
      draft: 'احفظ كمسودة',
      submit: 'أنشئ الحساب',
      sending: 'جارٍ إنشاء الحساب…',
      toast: 'حُفظت المسودة، وتقدر تكمل لاحقًا.',
      close: 'إغلاق',
      done: ['تم إنشاء حسابك', 'أرسلنا رابط التأكيد إلى', 'ادخل إلى حسابك', 'ابدأ من جديد'],
      signin: {
        title: 'أهلًا بعودتك',
        lead: 'سجّل الدخول لتكمل عملك من حيث توقفت.',
        remember: 'تذكّرني على هذا الجهاز',
        forgot: 'نسيت كلمة المرور؟',
        submit: 'تسجيل الدخول',
        sending: 'جارٍ التحقق…',
        wrong: 'البريد أو كلمة المرور غير صحيحة. جرّب مرة أخرى.',
        emailError: 'اكتب بريدك الإلكتروني بصيغة صحيحة.',
        passError: 'اكتب كلمة المرور.',
        noAccount: 'ليس لديك حساب؟',
        create: 'أنشئ حسابًا',
        ok: ['دخلت بنجاح', 'مرحبًا بك من جديد في مساحتك.', 'تسجيل الخروج'],
        reset: ['استعادة كلمة المرور', 'اكتب بريدك، ونرسل لك رابطًا لتعيين كلمة جديدة.', 'أرسل الرابط', 'جارٍ الإرسال…'],
        sent: ['أُرسل الرابط', 'افتح بريدك واتبع الرابط المرسل إلى', 'العودة لتسجيل الدخول']
      }
    },
    en: {
      tabs: ['Create an account', 'Sign in'],
      steps: ['Account', 'Work', 'Preferences', 'Review'],
      stepOf: ['Step', 'of'],
      titles: ['Create your account', 'About your work', 'How do you like to work?', 'Check your details'],
      leads: [
        'A few steps and you are in. No card needed.',
        'We set up your space for the size of your team.',
        'You can change these choices later in the settings.',
        'Make sure everything is right before we create the account.'
      ],
      note: 'Your details are kept safe, and we share them with no one.',
      sample: { name: 'Sara Ahmed', email: 'sara@example', company: 'Madar Co.' },
      fields: {
        name: ['Full name', 'As you want it to show on invoices.'],
        email: ['Email', 'We send the confirmation link to it.'],
        pass: ['Password', 'At least 8 characters, with a number and a capital letter.'],
        pass2: ['Confirm the password', ''],
        company: ['Company name', ''],
        size: ['Team size', 'Choose the team size'],
        phone: ['Mobile number', ''],
        date: ['Start date', 'Pick a day'],
        about: ['What will you use it for?', 'Optional.'],
        interests: ['What matters to you?', 'Choose one or more.'],
        plan: ['Plan', ''],
        file: ['Company logo', 'PNG or SVG, up to 2 MB'],
        locked: ['Account number', 'Made for you after sign-up']
      },
      errors: {
        name: 'Type your full name.',
        email: 'Type a valid email, like name@example.com',
        pass: 'The password is too short: at least 8 characters.',
        pass2: 'The two passwords do not match.',
        company: 'Type the company name.',
        size: 'Choose the team size.',
        phone: 'Type a valid mobile number of 8 digits or more.',
        date: 'Pick the start date.',
        interests: 'Choose at least one.',
        terms: 'Agree to the terms to go on.'
      },
      summary: 'Fix these to go on:',
      show: ['Show', 'Hide'],
      showLabel: ['Show the password', 'Hide the password'],
      strength: ['Weak', 'Fair', 'Good', 'Strong'],
      strengthLabel: 'Password strength',
      match: 'They match',
      sizes: ['1 to 10 people', '11 to 50 people', '51 to 200 people', 'More than 200 people'],
      codes: [
        ['+966', 'Saudi Arabia'],
        ['+971', 'Emirates'],
        ['+965', 'Kuwait'],
        ['+20', 'Egypt']
      ],
      codeLabel: 'Country code',
      months: ['November', 'December', 'January'],
      days: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      daysShort: ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'],
      calendar: ['Pick the date', 'Previous month', 'Next month'],
      left: 'Left',
      interests: ['Tasks', 'Reports', 'Invoices', 'Chat'],
      plans: [
        ['Basic', 'Free for one person'],
        ['Advanced', '{money} a month'],
        ['Enterprise', 'On request']
      ],
      switches: [
        ['Weekly summary', 'An email every Sunday with what got done and what is late.'],
        ['Phone alerts', 'For every comment or close date.']
      ],
      upload: [
        'Drop the file here or pick one from your device',
        'logo.svg',
        '24 KB',
        'Uploaded',
        'Uploading',
        'Remove the file'
      ],
      lockedNote: 'Cannot be changed',
      help: [
        'Help',
        'Use a phrase that is easy for you to remember and hard to guess.',
        'It helps us suggest the right plan.'
      ],
      review: { groups: ['Account', 'Work', 'Preferences'], edit: 'Edit', none: 'Not set', noFile: 'No file' },
      on: ['On', 'Off'],
      terms: 'I agree to the terms and the privacy policy',
      back: 'Back',
      next: 'Next',
      draft: 'Save as draft',
      submit: 'Create the account',
      sending: 'Creating the account…',
      toast: 'Draft saved. You can finish later.',
      close: 'Close',
      done: ['Your account is ready', 'We sent the confirmation link to', 'Go to your account', 'Start again'],
      signin: {
        title: 'Welcome back',
        lead: 'Sign in to carry on where you stopped.',
        remember: 'Remember me on this device',
        forgot: 'Forgot your password?',
        submit: 'Sign in',
        sending: 'Checking…',
        wrong: 'The email or the password is wrong. Try again.',
        emailError: 'Type your email in a valid form.',
        passError: 'Type your password.',
        noAccount: 'No account yet?',
        create: 'Create one',
        ok: ['You are signed in', 'Welcome back to your space.', 'Sign out'],
        reset: [
          'Reset your password',
          'Type your email and we send you a link to set a new one.',
          'Send the link',
          'Sending…'
        ],
        sent: ['Link sent', 'Open your email and follow the link sent to', 'Back to sign in']
      }
    }
  };

  // The calendar's months: [year, month] (JavaScript months, January = 0), named in TEXT.months.
  var MONTHS = [
    [2026, 10],
    [2026, 11],
    [2027, 0]
  ];
  var EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/;
  var LIMIT = 200;
  var ORDER = [['name', 'email', 'pass', 'pass2'], ['company', 'size', 'phone', 'date'], ['interests'], ['terms']];

  function start() {
    return {
      tab: 0,
      step: 0,
      seen: 0,
      done: false,
      sending: false,
      toast: 0,
      f: {
        name: null,
        email: null,
        pass: '',
        pass2: '',
        company: null,
        size: -1,
        code: 0,
        phone: '',
        date: null,
        about: '',
        interests: [true, false, false, false],
        plan: 1,
        sw: [true, false],
        file: null,
        terms: false
      },
      touched: { email: true },
      tried: [false, false, false, false],
      show: false,
      open: null,
      active: 0,
      cal: 1,
      login: { view: 0, email: '', pass: '', show: false, remember: true, tried: false, wrong: false, sending: false },
      reset: { email: '', tried: false, sending: false }
    };
  }

  var CSS = [
    '.sc-form-page { display: grid; justify-items: center; padding: var(--space-6) var(--space-4); background: var(--color-surface); }',
    '.sc-form-wrap { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-4); inline-size: 100%; max-inline-size: 44rem; }',
    '.sc-card { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-5); padding: var(--space-5); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-lg); box-shadow: var(--shadow-md); }',
    // Plain keys take the form's font; :where() keeps this below the identity's button recipe.
    ':where(.sc-card button) { font: inherit; }',
    // A field's focus is its form fields template's own (the .hw-input recipe).
    '.sc-card :focus-visible:not(.hw-input) { outline: 3px solid var(--color-focus-ring); outline-offset: 2px; }',
    // The two tabs.
    '.sc-tabs { display: flex; gap: 2px; padding: 3px; background: var(--color-surface); border-radius: var(--radius-md); }',
    '.sc-tabs > button { flex: 1; padding-block: var(--space-2); padding-inline: var(--space-3); color: var(--color-muted-text); background: none; border: 0; border-radius: var(--radius-sm); cursor: pointer; transition: background-color 0.15s, color 0.15s; }',
    '.sc-tabs > button[aria-selected="true"] { color: var(--color-on-surface); background: var(--color-background); font-weight: 700; box-shadow: var(--shadow-sm); }',
    '.sc-panel { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-5); }',
    // The step bar.
    '.sc-steps { display: flex; gap: var(--space-2); margin: 0; padding: 0; list-style: none; font-size: var(--sc-small); }',
    '.sc-steps > li { flex: 1; display: grid; gap: var(--space-1); min-inline-size: 0; }',
    '.sc-steps > li::before { content: ""; block-size: 4px; border-radius: var(--radius-full); background: var(--color-border); transition: background-color 0.3s; }',
    '.sc-steps > li[data-state="done"]::before, .sc-steps > li[data-state="now"]::before { background: var(--color-primary); }',
    '.sc-step { display: inline-flex; align-items: center; gap: var(--space-1); padding: 0; color: var(--color-muted-text); background: none; border: 0; text-align: start; overflow-wrap: anywhere; }',
    'button.sc-step { cursor: pointer; }',
    'button.sc-step:hover { color: var(--color-accent-text); text-decoration: underline; }',
    '.sc-steps > li[data-state="now"] .sc-step { color: var(--color-on-surface); font-weight: 700; }',
    '.sc-step .hw-icon { color: var(--color-success); }',
    '.sc-head { display: grid; gap: var(--space-1); }',
    '.sc-head small { color: var(--color-accent-text); font-size: var(--sc-small); font-weight: 700; }',
    '.sc-head h2 { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h2); line-height: 1.3; }',
    '.sc-head p, .sc-muted { margin: 0; color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.sc-note, .sc-summary, .sc-wrong { display: flex; align-items: start; gap: var(--space-2); padding-block: var(--space-2); padding-inline: var(--space-3); font-size: var(--sc-small); border-radius: var(--radius-md); }',
    '.sc-note { background: color-mix(in srgb, var(--color-info) 9%, var(--color-background)); border: 1px solid color-mix(in srgb, var(--color-info) 35%, var(--color-background)); }',
    '.sc-note > .hw-icon { color: var(--color-info); }',
    '.sc-summary, .sc-wrong { background: color-mix(in srgb, var(--color-danger) 8%, var(--color-background)); border: 1px solid color-mix(in srgb, var(--color-danger) 45%, var(--color-background)); }',
    '.sc-summary > .hw-icon, .sc-wrong > .hw-icon { color: var(--color-danger); }',
    '.sc-summary > div { display: grid; gap: var(--space-1); min-inline-size: 0; }',
    '.sc-summary ul { display: grid; gap: 2px; margin: 0; padding-inline-start: var(--space-4); }',
    '.sc-jump { padding: 0; color: var(--color-danger); background: none; border: 0; text-align: start; text-decoration: underline; text-underline-offset: 3px; cursor: pointer; }',
    // Groups and fields.
    '.sc-row { display: grid; gap: var(--space-4); grid-template-columns: repeat(auto-fit, minmax(min(13rem, 100%), 1fr)); }',
    '.sc-field { position: relative; display: grid; gap: var(--space-1); align-content: start; min-inline-size: 0; }',
    '.sc-field[data-open="true"] { z-index: 5; }',
    '.sc-label-row { position: relative; display: flex; align-items: center; gap: var(--space-2); }',
    '.sc-field label, .sc-legend { font-weight: 700; font-size: var(--sc-small); }',
    '.sc-hint { color: var(--color-muted-text); font-size: var(--sc-small); }',
    // The look of a field (border, fill, corners, focus, a wrong or locked value) is the form fields template's.
    '.sc-input { inline-size: 100%; min-inline-size: 0; }',
    'textarea.sc-input { resize: vertical; min-block-size: 5.5em; }',
    '.sc-error { display: inline-flex; align-items: start; gap: var(--space-1); color: var(--color-danger); font-size: var(--sc-small); }',
    '.sc-ok { display: inline-flex; align-items: center; gap: var(--space-1); color: var(--color-success); font-size: var(--sc-small); font-weight: 700; }',
    '.sc-pass { position: relative; display: grid; }',
    '.sc-pass .sc-input { padding-inline-end: 4.8em; }',
    '.sc-reveal { position: absolute; inset-block: 4px; inset-inline-end: 4px; padding-inline: var(--space-2); color: var(--color-accent-text); background: none; border: 0; border-radius: var(--radius-sm); font-weight: 700; font-size: var(--sc-small); cursor: pointer; }',
    '.sc-reveal:hover { background: color-mix(in srgb, var(--color-primary) 10%, transparent); }',
    '.sc-strength { display: flex; align-items: center; gap: var(--space-2); font-size: var(--sc-small); font-weight: 700; }',
    '.sc-strength > span:not(:last-child) { flex: 1; block-size: 4px; border-radius: var(--radius-full); background: var(--color-border); transition: background-color 0.2s; }',
    '.sc-strength[data-level="1"] { color: var(--color-danger); } .sc-strength[data-level="1"] > span[data-on="true"] { background: var(--color-danger); }',
    '.sc-strength[data-level="2"] { color: var(--color-warning); } .sc-strength[data-level="2"] > span[data-on="true"] { background: var(--color-warning); }',
    '.sc-strength[data-level="3"], .sc-strength[data-level="4"] { color: var(--color-success); }',
    '.sc-strength[data-level="3"] > span[data-on="true"], .sc-strength[data-level="4"] > span[data-on="true"] { background: var(--color-success); }',
    // Lists that open: the team size and the country code; the calendar.
    '.sc-select { display: flex; align-items: center; justify-content: space-between; gap: var(--space-2); text-align: start; cursor: pointer; }',
    '.sc-select[data-empty="true"] > span:first-child { color: var(--color-muted-text); }',
    '.sc-select > .hw-icon { color: var(--color-muted-text); transform: rotate(90deg); transition: transform 0.2s; }',
    '.scene[dir="rtl"] .sc-select > .hw-icon[data-mirror="true"] { transform: rotate(-90deg); }',
    '.sc-select[aria-expanded="true"] > .hw-icon { transform: rotate(-90deg); }',
    '.scene[dir="rtl"] .sc-select[aria-expanded="true"] > .hw-icon[data-mirror="true"] { transform: rotate(90deg); }',
    '.sc-list { position: absolute; z-index: 6; inset-block-start: calc(100% + 4px); inset-inline: 0; display: grid; margin: 0; padding: var(--space-1); list-style: none; background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-md); box-shadow: var(--shadow-lg); animation: sc-drop 0.15s ease-out; }',
    '.sc-list > li { display: flex; align-items: center; justify-content: space-between; gap: var(--space-2); padding-block: var(--space-2); padding-inline: var(--space-3); border-radius: var(--radius-sm); cursor: pointer; }',
    '.sc-list > li:hover, .sc-list > li[data-active="true"] { background: color-mix(in srgb, var(--color-primary) 10%, transparent); }',
    '.sc-list > li[aria-selected="true"] { color: var(--color-accent-text); font-weight: 700; }',
    '.sc-list > li:focus { outline: 2px solid var(--color-focus-ring); outline-offset: -2px; }',
    '.sc-list small { color: var(--color-muted-text); }',
    '@keyframes sc-drop { from { opacity: 0; transform: translateY(-4px); } }',
    '.sc-holder { position: relative; display: grid; grid-template-columns: minmax(0, 1fr); }',
    '.sc-phone { position: relative; display: flex; min-inline-size: 0; }',
    '.sc-phone > .sc-code { flex: none; inline-size: auto; border-start-end-radius: 0; border-end-end-radius: 0; border-inline-end: 0; }',
    '.sc-phone > .sc-input:not(.sc-code) { flex: 1; border-start-start-radius: 0; border-end-start-radius: 0; font-variant-numeric: tabular-nums; }',
    '.sc-phone .sc-list { inset-inline-end: auto; min-inline-size: min(14rem, 100%); }',
    '.sc-dates { position: relative; display: grid; grid-template-columns: minmax(0, 1fr); }',
    '.sc-date { display: flex; align-items: center; gap: var(--space-2); text-align: start; cursor: pointer; }',
    '.sc-date[data-empty="true"] > span { color: var(--color-muted-text); }',
    '.sc-date > .hw-icon { color: var(--color-muted-text); }',
    '.sc-cal { position: absolute; z-index: 6; inset-block-start: calc(100% + 4px); inset-inline-start: 0; display: grid; gap: var(--space-2); inline-size: min(19rem, 100%); padding: var(--space-3); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-md); box-shadow: var(--shadow-lg); animation: sc-drop 0.15s ease-out; }',
    '.sc-cal-head { display: flex; align-items: center; justify-content: space-between; gap: var(--space-2); font-weight: 700; }',
    '.sc-cal-head > button { display: grid; place-items: center; inline-size: 2rem; block-size: 2rem; padding: 0; color: var(--color-on-surface); background: none; border: 1px solid var(--color-border); border-radius: var(--radius-sm); cursor: pointer; }',
    '.sc-cal-head > button:disabled { opacity: 0.4; cursor: default; }',
    '.sc-cal-head > button:first-child .hw-icon { transform: rotate(180deg); }',
    '.sc-cal-grid { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 2px; text-align: center; font-size: var(--sc-small); }',
    '.sc-cal-grid > abbr { color: var(--color-muted-text); text-decoration: none; font-weight: 700; padding-block: var(--space-1); }',
    '.sc-cal-grid > button { aspect-ratio: 1; min-inline-size: 0; padding: 0; color: var(--color-on-surface); background: none; border: 0; border-radius: var(--radius-sm); font-variant-numeric: tabular-nums; cursor: pointer; }',
    '.sc-cal-grid > button:hover { background: color-mix(in srgb, var(--color-primary) 10%, transparent); }',
    '.sc-cal-grid > button[aria-pressed="true"] { color: var(--color-on-primary); background: var(--color-primary); font-weight: 700; }',
    '.sc-counter { justify-self: end; color: var(--color-muted-text); font-size: var(--sc-small); font-variant-numeric: tabular-nums; }',
    '.sc-counter[data-low="true"] { color: var(--color-warning); font-weight: 700; }',
    // Ticks, plans, switches, help.
    '.sc-ticks { display: flex; flex-wrap: wrap; gap: var(--space-2); }',
    '.sc-tick { display: inline-flex; align-items: center; gap: var(--space-2); padding-block: var(--space-1); padding-inline: var(--space-2) var(--space-3); color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-full); font-size: var(--sc-small); cursor: pointer; transition: border-color 0.15s, background-color 0.15s; }',
    '.sc-tick[aria-checked="true"] { border-color: var(--color-primary); background: color-mix(in srgb, var(--color-primary) 8%, var(--color-background)); }',
    '.sc-tick.sc-plain { padding: 0; border: 0; background: none; border-radius: var(--radius-sm); text-align: start; }',
    '.sc-box { display: inline-grid; place-items: center; flex: none; inline-size: 1.15em; block-size: 1.15em; border: 1.5px solid var(--color-control-border); border-radius: var(--radius-sm); background: var(--color-background); transition: background-color 0.15s, border-color 0.15s; }',
    '[aria-checked="true"] > .sc-box { color: var(--color-on-primary); background: var(--color-primary); border-color: var(--color-primary); }',
    '.sc-box .hw-icon { inline-size: 0.85em; block-size: 0.85em; padding: 0; background: none; border: 0; border-radius: 0; }',
    '.sc-plans { display: grid; gap: var(--space-2); grid-template-columns: repeat(auto-fit, minmax(min(10rem, 100%), 1fr)); }',
    '.sc-plan { display: grid; grid-template-columns: auto minmax(0, 1fr); align-items: start; gap: var(--space-1) var(--space-2); padding: var(--space-3); color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-control-border); border-radius: var(--radius-md); font-size: var(--sc-small); text-align: start; cursor: pointer; transition: border-color 0.15s, background-color 0.15s; }',
    '.sc-plan:hover { border-color: var(--color-on-surface); }',
    '.sc-plan[aria-checked="true"] { border: 2px solid var(--color-primary); background: color-mix(in srgb, var(--color-primary) 6%, var(--color-background)); }',
    '.sc-plan small { grid-column: 2; color: var(--color-muted-text); }',
    '.sc-radio { display: inline-block; flex: none; margin-block-start: 0.2em; inline-size: 1.1em; block-size: 1.1em; border-radius: 50%; border: 1.5px solid var(--color-control-border); background: var(--color-background); transition: border-width 0.15s; }',
    '.sc-plan[aria-checked="true"] .sc-radio { border: 0.35em solid var(--color-primary); }',
    '.sc-switch-row { display: flex; align-items: center; justify-content: space-between; gap: var(--space-4); inline-size: 100%; padding: 0; color: var(--color-on-surface); background: none; border: 0; text-align: start; cursor: pointer; }',
    '.sc-switch-row > span:first-child { display: grid; gap: 2px; font-size: var(--sc-small); }',
    '.sc-switch-row small { color: var(--color-muted-text); }',
    '.sc-switch { position: relative; flex: none; inline-size: 2.6em; block-size: 1.5em; border-radius: var(--radius-full); background: var(--color-control-border); transition: background-color 0.2s; }',
    '.sc-switch::after { content: ""; position: absolute; inset-block-start: 0.2em; inset-inline-start: 0.2em; inline-size: 1.1em; block-size: 1.1em; border-radius: 50%; background: var(--color-background); box-shadow: var(--shadow-sm); transition: inset-inline-start 0.2s; }',
    '[aria-checked="true"] > .sc-switch { background: var(--color-primary); }',
    '[aria-checked="true"] > .sc-switch::after { inset-inline-start: calc(100% - 1.3em); }',
    '.sc-help { display: inline-grid; place-items: center; inline-size: 1.4em; block-size: 1.4em; padding: 0; color: var(--color-muted-text); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: 50%; font-size: var(--sc-small); font-weight: 700; cursor: help; }',
    '.sc-tip { position: absolute; z-index: 7; inset-block-start: calc(100% + 4px); inset-inline: 0; display: none; padding: var(--space-2) var(--space-3); color: var(--color-background); background: var(--color-on-surface); border-radius: var(--radius-sm); box-shadow: var(--shadow-md); font-size: var(--sc-small); font-weight: 400; }',
    '.sc-help:hover + .sc-tip, .sc-help:focus-visible + .sc-tip { display: block; }',
    // The upload.
    '.sc-drop { display: grid; justify-items: center; gap: var(--space-1); inline-size: 100%; padding: var(--space-4); text-align: center; color: var(--color-muted-text); font-size: var(--sc-small); border: 1.5px dashed var(--color-control-border); border-radius: var(--radius-md); background: var(--color-surface); cursor: pointer; transition: border-color 0.15s, background-color 0.15s; }',
    '.sc-drop:hover { border-color: var(--color-primary); background: color-mix(in srgb, var(--color-primary) 6%, var(--color-surface)); }',
    '.sc-drop strong { color: var(--color-on-surface); }',
    '.sc-drop > .hw-icon { color: var(--color-accent-text); }',
    '.sc-file { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; gap: var(--space-1) var(--space-3); padding: var(--space-2) var(--space-3); border: 1px solid var(--color-border); border-radius: var(--radius-md); font-size: var(--sc-small); }',
    '.sc-file-name { display: grid; min-inline-size: 0; }',
    '.sc-file-name > span { overflow-wrap: anywhere; }',
    '.sc-file small { color: var(--color-muted-text); }',
    '.sc-file > .hw-icon:first-child { color: var(--color-accent-text); }',
    '.sc-file[data-done="true"] > .hw-icon:first-child { color: var(--color-success); }',
    '.sc-icon-key { display: grid; place-items: center; inline-size: 2rem; block-size: 2rem; padding: 0; color: var(--color-muted-text); background: none; border: 0; border-radius: var(--radius-sm); cursor: pointer; }',
    '.sc-icon-key:hover { color: var(--color-danger); background: color-mix(in srgb, var(--color-danger) 10%, transparent); }',
    '.sc-meter { grid-column: 1 / -1; display: block; block-size: 4px; overflow: hidden; border-radius: var(--radius-full); background: var(--color-border); }',
    '.sc-meter > span { display: block; block-size: 100%; background: var(--color-primary); transition: inline-size 0.25s; }',
    '.sc-file[data-done="true"] .sc-meter > span { background: var(--color-success); }',
    // The review.
    '.sc-review { display: grid; gap: var(--space-3); }',
    '.sc-review > section { display: grid; gap: var(--space-2); padding: var(--space-3) var(--space-4); border: 1px solid var(--color-border); border-radius: var(--radius-md); }',
    '.sc-review-head { display: flex; align-items: center; justify-content: space-between; gap: var(--space-2); }',
    '.sc-review h3 { margin: 0; font-size: var(--sc-body); }',
    '.sc-review dl { display: grid; grid-template-columns: minmax(0, 10rem) minmax(0, 1fr); gap: var(--space-1) var(--space-3); margin: 0; font-size: var(--sc-small); }',
    '.sc-review dt { color: var(--color-muted-text); }',
    '.sc-review dd { margin: 0; overflow-wrap: anywhere; }',
    // Keys.
    '.sc-actions { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-3); padding-block-start: var(--space-4); border-block-start: 1px solid var(--color-border); }',
    '.sc-alt { display: inline-flex; align-items: center; gap: var(--space-1); padding-block: var(--space-2); padding-inline: var(--space-4); color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-control-border); border-radius: var(--radius-md); font-weight: 700; line-height: 1.3; cursor: pointer; transition: background-color 0.15s; }',
    '.sc-alt:hover { background: var(--color-surface); }',
    '.sc-alt[data-back="true"] .hw-icon { transform: rotate(180deg); }',
    '.sc-spacer { flex: 1; }',
    '.sc-link { padding: 0; color: var(--color-accent-text); background: none; border: 0; text-decoration: underline; text-underline-offset: 3px; font-size: var(--sc-small); font-weight: 700; cursor: pointer; }',
    '.sc-spinner { display: inline-block; inline-size: 1em; block-size: 1em; margin-inline-end: var(--space-2); vertical-align: -0.15em; border: 2px solid currentColor; border-inline-end-color: transparent; border-radius: 50%; animation: sc-spin 0.7s linear infinite; }',
    '@keyframes sc-spin { to { transform: rotate(1turn); } }',
    '.hw-btn[aria-busy="true"] { opacity: 0.8; cursor: progress; }',
    // Success and sign in.
    '.sc-success { display: grid; justify-items: center; gap: var(--space-3); padding-block: var(--space-5); text-align: center; animation: sc-rise 0.3s ease-out; }',
    '.sc-success h2 { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h2); }',
    '.sc-success p { margin: 0; color: var(--color-muted-text); }',
    '.sc-success-mark { display: grid; place-items: center; inline-size: 3.5rem; block-size: 3.5rem; border-radius: 50%; color: var(--color-success); background: color-mix(in srgb, var(--color-success) 14%, var(--color-background)); }',
    '.sc-success-mark .hw-icon { inline-size: 1.75rem; block-size: 1.75rem; padding: 0; background: none; border: 0; }',
    '.sc-success > div { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--space-2); }',
    '@keyframes sc-rise { from { opacity: 0; transform: translateY(6px); } }',
    '.sc-between { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-2); }',
    '.sc-foot-line { margin: 0; color: var(--color-muted-text); font-size: var(--sc-small); text-align: center; }',
    '.sc-panel > .hw-btn { justify-self: start; }',
    '.sc-panel > .sc-link { justify-self: start; }',
    // The toast, in the layer at the bottom of the stage's window.
    '.sc-toasts { display: grid; align-items: end; justify-items: center; padding: var(--space-4); pointer-events: none; }',
    // Its look is the alerts template's toast (.hw-toast); the close key at its end needs less room after it.
    '.sc-toast { max-inline-size: 100%; padding-inline-end: var(--space-2); pointer-events: auto; animation: sc-rise 0.2s ease-out; }',
    '.sc-toast > button { display: grid; place-items: center; flex: none; inline-size: 1.8rem; block-size: 1.8rem; padding: 0; color: inherit; background: none; border: 0; border-radius: var(--radius-sm); cursor: pointer; }',
    // Phone width (task 5.5, B-076): a large spacing of the identity does not squeeze the form below its keys.
    '@container (max-width: 34rem) {',
    '  .sc-form-page { padding: var(--space-4) var(--space-2); }',
    '  .sc-card { padding: var(--space-4); }',
    '  .sc-steps > li:not([data-state="now"]) .sc-step > span:last-child { display: none; }',
    '  .sc-spacer { display: none; }',
    '  .sc-review dl { grid-template-columns: minmax(0, 1fr); }',
    '  .sc-review dd { margin-block-end: var(--space-1); }',
    '}'
  ].join('\n');

  function render(ctx) {
    var T = TEXT[ctx.lang] || TEXT.ar;
    var S = ctx.state;
    var F = S.f;
    var el = ctx.el;
    var rtl = ctx.lang === 'ar';
    var page = el('div', 'sc-form-page');
    ['pointerdown', 'keydown', 'click', 'input', 'focusin'].forEach(function (type) {
      page.addEventListener(
        type,
        function (e) {
          live.root = e.currentTarget.getRootNode();
        },
        true
      );
    });
    var wrap = el('div', 'sc-form-wrap');

    /* ---------- values and checks ---------- */

    function value(k) {
      return F[k] === null || F[k] === undefined ? (T.sample[k] === undefined ? '' : T.sample[k]) : F[k];
    }
    function strength(p) {
      if (!p) return 0;
      var score = 1;
      if (p.length >= 8) score++;
      if (/\d/.test(p) && /[A-Z]/.test(p) && /[a-z]/.test(p)) score++;
      if (/[^A-Za-z0-9]/.test(p) && p.length >= 10) score++;
      return Math.min(score, 4);
    }
    function problem(k) {
      if (k === 'name') return value('name').trim().length < 3;
      if (k === 'email') return !EMAIL.test(value('email').trim());
      if (k === 'pass') return F.pass.length < 8;
      if (k === 'pass2') return !F.pass2 || F.pass2 !== F.pass;
      if (k === 'company') return !value('company').trim();
      if (k === 'size') return F.size < 0;
      if (k === 'phone') return F.phone.replace(/\D/g, '').length < 8;
      if (k === 'date') return !F.date;
      if (k === 'interests') return F.interests.indexOf(true) === -1;
      if (k === 'terms') return !F.terms;
      return false;
    }
    function problems(step) {
      return ORDER[step].filter(problem);
    }
    function shown(k, step) {
      return !!((S.touched[k] || S.tried[step]) && problem(k));
    }
    // The element that takes the focus for a field (for the summary's links).
    var FOCUS = { interests: 'interest-0' };
    // Moves the focus to the element with that data-k in the example as it is now (a redraw replaces the
    // element the event came from, so its own root is no longer the example's).
    function focusKey(from, k) {
      var r = from.isConnected ? from.getRootNode() : live.root;
      var n = r && r.querySelector('[data-k="' + k + '"]');
      if (n) n.focus();
    }
    // A field is checked when the user leaves it (after the click that moved the focus has done its work).
    function leave(k, node) {
      node.addEventListener('blur', function () {
        if (!node.isConnected || S.touched[k]) return;
        ctx.later(0, function (s) {
          s.touched[k] = true;
        });
      });
    }
    function key(node, k) {
      node.setAttribute('data-k', k);
      return node;
    }
    function button(cls, text, k) {
      var b = el('button', cls, text);
      b.type = 'button';
      if (k) key(b, k);
      return b;
    }
    function recipe(label, k) {
      var b = ctx.button(label);
      key(b, k);
      return b;
    }
    function errorLine(id, text) {
      var e = el('span', 'sc-error');
      e.id = id;
      e.appendChild(ctx.icon('close'));
      e.appendChild(el('span', null, text));
      return e;
    }
    function busy(b, text) {
      b.disabled = true;
      b.setAttribute('aria-busy', 'true');
      b.textContent = '';
      b.appendChild(el('span', 'sc-spinner'));
      b.appendChild(el('span', null, text));
    }
    function heading(text) {
      var h = key(el('h2', null, text), 'heading');
      h.tabIndex = -1;
      return h;
    }

    /* ---------- building blocks ---------- */

    // A labelled field: label (with an optional help key), the control, a hint and its error. control is the
    // element that carries id "sc-<k>"; box (optional) is what is placed in the field instead of it.
    function field(k, label, control, hint, step, help, box) {
      var f = el('div', 'sc-field');
      f.setAttribute('data-field', k);
      if (S.open === k || (k === 'phone' && S.open === 'code')) f.setAttribute('data-open', 'true');
      var row = el('div', 'sc-label-row');
      var l = el('label', null, label);
      l.id = 'sc-' + k + '-label';
      l.setAttribute('for', 'sc-' + k);
      row.appendChild(l);
      if (help) {
        var hk = button('sc-help', rtl ? '؟' : '?', 'help-' + k);
        hk.setAttribute('aria-label', T.help[0]);
        hk.setAttribute('aria-describedby', 'sc-' + k + '-tip');
        row.appendChild(hk);
        var tip = el('span', 'sc-tip', help);
        tip.id = 'sc-' + k + '-tip';
        tip.setAttribute('role', 'tooltip');
        row.appendChild(tip);
      }
      f.appendChild(row);
      f.appendChild(box || control);
      var ids = [];
      if (hint) {
        var h = el('span', 'sc-hint', hint);
        h.id = 'sc-' + k + '-hint';
        ids.push(h.id);
        f.appendChild(h);
      }
      if (shown(k, step)) {
        f.appendChild(errorLine('sc-' + k + '-err', T.errors[k]));
        ids.push('sc-' + k + '-err');
        if (control.tagName === 'INPUT' || control.tagName === 'TEXTAREA') control.setAttribute('aria-invalid', 'true');
      }
      if (ids.length) control.setAttribute('aria-describedby', ids.join(' '));
      return f;
    }
    function textInput(k, type, ltr) {
      var i = key(ctx.input('text', { bare: true }), 'f-' + k);
      i.classList.add('sc-input');
      i.id = 'sc-' + k;
      i.type = type;
      i.value = value(k);
      i.autocomplete = 'off';
      if (ltr) i.setAttribute('dir', 'ltr');
      i.addEventListener('input', function () {
        var v = i.value;
        ctx.set(function (s) {
          s.f[k] = v;
        });
      });
      i.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          next(i);
        }
      });
      leave(k, i);
      return i;
    }
    function password(k, withShow) {
      var box = el('div', 'sc-pass');
      var i = textInput(k, S.show ? 'text' : 'password', true);
      box.appendChild(i);
      if (withShow) {
        var s = button('sc-reveal', T.show[S.show ? 1 : 0], 'show-' + k);
        s.setAttribute('aria-label', T.showLabel[S.show ? 1 : 0]);
        s.setAttribute('aria-pressed', String(S.show));
        s.addEventListener('click', function () {
          ctx.set({ show: !S.show });
        });
        box.appendChild(s);
      }
      return { box: box, input: i };
    }
    // A list that opens (the team size, the country code): a key, then options moved through with the arrows.
    function dropdown(k, options, chosen, placeholder, choose, cls, labelId) {
      var open = S.open === k;
      var trigger = button('sc-input hw-input sc-select' + (cls ? ' ' + cls : ''), null, 'f-' + k);
      trigger.id = 'sc-' + k;
      trigger.setAttribute('aria-haspopup', 'listbox');
      trigger.setAttribute('aria-expanded', String(open));
      if (open) trigger.setAttribute('aria-controls', 'sc-' + k + '-list');
      if (chosen < 0) trigger.setAttribute('data-empty', 'true');
      trigger.appendChild(el('span', null, chosen < 0 ? placeholder : options[chosen][0]));
      trigger.appendChild(ctx.icon('chevron'));
      function openAt(i) {
        ctx.set({ open: k, active: i });
        focusKey(trigger, k + '-' + i);
      }
      trigger.addEventListener('click', function () {
        if (open) ctx.set({ open: null });
        else openAt(Math.max(chosen, 0));
      });
      trigger.addEventListener('keydown', function (e) {
        if (open || ['ArrowDown', 'ArrowUp', 'Enter', ' '].indexOf(e.key) === -1) return;
        e.preventDefault();
        openAt(Math.max(chosen, 0));
      });
      var parts = [trigger];
      if (open) {
        var list = el('ul', 'sc-list');
        list.id = 'sc-' + k + '-list';
        list.setAttribute('role', 'listbox');
        if (labelId) list.setAttribute('aria-labelledby', labelId);
        options.forEach(function (o, i) {
          var li = key(el('li'), k + '-' + i);
          li.setAttribute('role', 'option');
          li.tabIndex = -1;
          li.setAttribute('aria-selected', String(i === chosen));
          if (i === S.active) li.setAttribute('data-active', 'true');
          li.appendChild(el('span', null, o[0]));
          if (o[1]) li.appendChild(el('small', null, o[1]));
          li.addEventListener('click', function () {
            ctx.set(function (s) {
              choose(s, i);
              s.open = null;
            });
            focusKey(li, 'f-' + k);
          });
          li.addEventListener('keydown', function (e) {
            var to = null;
            if (e.key === 'ArrowDown') to = (i + 1) % options.length;
            else if (e.key === 'ArrowUp') to = (i - 1 + options.length) % options.length;
            else if (e.key === 'Home') to = 0;
            else if (e.key === 'End') to = options.length - 1;
            if (to !== null) {
              e.preventDefault();
              ctx.set({ active: to });
              focusKey(li, k + '-' + to);
            } else if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              li.click();
            } else if (e.key === 'Escape') {
              e.preventDefault();
              ctx.set({ open: null });
              focusKey(li, 'f-' + k);
            } else if (e.key === 'Tab') {
              ctx.set({ open: null });
            }
          });
          list.appendChild(li);
        });
        parts.push(list);
      }
      return parts;
    }
    // The start date: a key that opens a month, and the days moved through with the arrows.
    function datePicker() {
      var box = el('div', 'sc-dates');
      var open = S.open === 'date';
      var trigger = button('sc-input hw-input sc-date', null, 'f-date');
      trigger.id = 'sc-date';
      trigger.setAttribute('aria-haspopup', 'dialog');
      trigger.setAttribute('aria-expanded', String(open));
      trigger.appendChild(ctx.icon('clock'));
      if (F.date) {
        var m = MONTHS[F.date[0]];
        trigger.appendChild(
          el('span', null, ctx.num(F.date[1]) + ' ' + T.months[F.date[0]] + ' ' + ctx.num(m[0], { useGrouping: false }))
        );
      } else {
        trigger.setAttribute('data-empty', 'true');
        trigger.appendChild(el('span', null, T.fields.date[1]));
      }
      trigger.addEventListener('click', function () {
        if (open) return ctx.set({ open: null });
        var month = F.date ? F.date[0] : S.cal;
        var day = F.date ? F.date[1] : 1;
        ctx.set({ open: 'date', cal: month, active: day });
        focusKey(trigger, 'day-' + day);
      });
      box.appendChild(trigger);
      if (!open) return { box: box, control: trigger };
      var cal = el('div', 'sc-cal');
      cal.setAttribute('role', 'dialog');
      cal.setAttribute('aria-label', T.calendar[0]);
      var head = el('div', 'sc-cal-head');
      var prev = button('', null, 'cal-prev');
      prev.setAttribute('aria-label', T.calendar[1]);
      prev.appendChild(ctx.icon('arrow'));
      prev.disabled = S.cal === 0;
      var after = button('', null, 'cal-next');
      after.setAttribute('aria-label', T.calendar[2]);
      after.appendChild(ctx.icon('arrow'));
      after.disabled = S.cal === MONTHS.length - 1;
      var my = MONTHS[S.cal];
      var title = el('span', null, T.months[S.cal] + ' ' + ctx.num(my[0], { useGrouping: false }));
      title.setAttribute('aria-live', 'polite');
      // At either end the key turns off: the focus goes to the month's first day instead of being lost.
      prev.addEventListener('click', function () {
        ctx.set({ cal: S.cal - 1, active: 1 });
        if (S.cal === 0) focusKey(prev, 'day-1');
      });
      after.addEventListener('click', function () {
        ctx.set({ cal: S.cal + 1, active: 1 });
        if (S.cal === MONTHS.length - 1) focusKey(after, 'day-1');
      });
      head.appendChild(prev);
      head.appendChild(title);
      head.appendChild(after);
      cal.appendChild(head);
      var grid = el('div', 'sc-cal-grid');
      T.daysShort.forEach(function (d, i) {
        var a = el('abbr', null, d);
        a.setAttribute('title', T.days[i]);
        grid.appendChild(a);
      });
      var first = new Date(my[0], my[1], 1).getDay();
      var count = new Date(my[0], my[1] + 1, 0).getDate();
      for (var b = 0; b < first; b++) grid.appendChild(el('span'));
      for (var d = 1; d <= count; d++) {
        (function (day) {
          var dk = button('', ctx.num(day), 'day-' + day);
          dk.tabIndex = day === S.active ? 0 : -1;
          dk.setAttribute('aria-label', ctx.num(day) + ' ' + T.months[S.cal]);
          dk.setAttribute('aria-pressed', String(!!F.date && F.date[0] === S.cal && F.date[1] === day));
          dk.addEventListener('click', function () {
            ctx.set(function (s) {
              s.f.date = [s.cal, day];
              s.open = null;
              s.touched.date = true;
            });
            focusKey(dk, 'f-date');
          });
          dk.addEventListener('keydown', function (e) {
            var by = { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1, ArrowDown: 7, ArrowUp: -7 }[e.key];
            if (by) {
              e.preventDefault();
              var to = Math.min(count, Math.max(1, day + by));
              ctx.set({ active: to });
              focusKey(dk, 'day-' + to);
            } else if (e.key === 'Escape') {
              e.preventDefault();
              ctx.set({ open: null });
              focusKey(dk, 'f-date');
            }
          });
          grid.appendChild(dk);
        })(d);
      }
      cal.appendChild(grid);
      box.appendChild(cal);
      return { box: box, control: trigger };
    }
    function tick(on, label, k, onClick, plain) {
      var t = button('sc-tick' + (plain ? ' sc-plain' : ''), null, k);
      t.setAttribute('role', 'checkbox');
      t.setAttribute('aria-checked', String(on));
      var b = el('span', 'sc-box');
      if (on) b.appendChild(ctx.icon('check'));
      t.appendChild(b);
      t.appendChild(el('span', null, label));
      t.addEventListener('click', onClick);
      return t;
    }
    function switchRow(on, title, desc, k, onClick) {
      var r = button('sc-switch-row', null, k);
      r.setAttribute('role', 'switch');
      r.setAttribute('aria-checked', String(on));
      var tx = el('span');
      tx.appendChild(el('strong', null, title));
      if (desc) tx.appendChild(el('small', null, desc));
      r.appendChild(tx);
      r.appendChild(el('span', 'sc-switch'));
      r.addEventListener('click', onClick);
      return r;
    }

    /* ---------- moving between steps ---------- */

    function next(from) {
      if (S.sending) return;
      if (problems(S.step).length) {
        ctx.set(function (s) {
          s.tried[s.step] = true;
          s.open = null;
        });
        focusKey(from, 'summary');
        return;
      }
      if (S.step === 3) {
        ctx.set({ sending: true });
        ctx.later(1100, function (s) {
          s.sending = false;
          s.done = true;
        });
        return;
      }
      ctx.set(function (s) {
        s.step++;
        s.seen = Math.max(s.seen, s.step);
        s.open = null;
      });
      ctx.reveal(0);
      focusKey(from, 'heading');
    }
    function goTo(step, from) {
      ctx.set({ step: step, open: null });
      ctx.reveal(0);
      focusKey(from, 'heading');
    }
    function toast() {
      var n = S.toast + 1;
      ctx.set({ toast: n });
      ctx.later(3200, function (s) {
        if (s.toast === n) s.toast = 0;
      });
    }
    function upload() {
      ctx.set(function (s) {
        s.f.file = { p: 0 };
      });
      (function step() {
        ctx.later(350, function (s) {
          if (!s.f.file || s.f.file.p >= 1) return;
          s.f.file.p = Math.min(1, s.f.file.p + 0.25);
          if (s.f.file.p < 1) step();
        });
      })();
    }

    /* ---------- the card ---------- */

    var card = el('div', 'sc-card');
    var tabs = el('div', 'sc-tabs');
    tabs.setAttribute('role', 'tablist');
    T.tabs.forEach(function (label, i) {
      var t = button('', label, 'tab-' + i);
      t.id = 'sc-tab-' + i;
      t.setAttribute('role', 'tab');
      t.setAttribute('aria-selected', String(S.tab === i));
      t.setAttribute('aria-controls', 'sc-tabpanel');
      t.tabIndex = S.tab === i ? 0 : -1;
      t.addEventListener('click', function () {
        ctx.set({ tab: i, open: null });
      });
      t.addEventListener('keydown', function (e) {
        if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].indexOf(e.key) === -1) return;
        e.preventDefault();
        var to = e.key === 'Home' ? 0 : e.key === 'End' ? 1 : 1 - i;
        ctx.set({ tab: to, open: null });
        focusKey(t, 'tab-' + to);
      });
      tabs.appendChild(t);
    });
    card.appendChild(tabs);
    var panel = el('div', 'sc-panel');
    panel.id = 'sc-tabpanel';
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', 'sc-tab-' + S.tab);
    card.appendChild(panel);

    if (S.tab === 1) signIn(panel);
    else if (S.done) success(panel);
    else signUp(panel);

    // Esc closes an open list or the calendar from anywhere in it, and gives the focus back to its key.
    card.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape' || e.defaultPrevented || !S.open) return;
      e.preventDefault();
      var opener = 'f-' + S.open;
      ctx.set({ open: null });
      focusKey(card, opener);
    });
    // A click elsewhere closes an open list or the calendar (a click in its own field leaves it to the field).
    card.addEventListener('click', function (e) {
      if (!S.open) return;
      var f = e.target.closest('[data-field]');
      var name = f && f.getAttribute('data-field');
      if (name === S.open || (S.open === 'code' && name === 'phone')) return;
      ctx.set({ open: null });
    });

    wrap.appendChild(card);
    page.appendChild(wrap);

    if (S.toast) {
      var layer = el('div', 'sc-toasts');
      var t = ctx.alert('toast', T.toast);
      t.classList.add('sc-toast');
      var x = button('', null, 'toast-close');
      x.setAttribute('aria-label', T.close);
      x.appendChild(ctx.icon('close'));
      x.addEventListener('click', function () {
        ctx.set({ toast: 0 });
      });
      t.appendChild(x);
      layer.appendChild(t);
      ctx.layer.appendChild(layer);
    }
    return page;

    /* ---------- create an account ---------- */

    function signUp(box) {
      var steps = el('ol', 'sc-steps');
      steps.setAttribute('aria-label', T.tabs[0]);
      T.steps.forEach(function (label, i) {
        var li = el('li');
        li.setAttribute('data-state', i < S.step ? 'done' : i === S.step ? 'now' : 'next');
        var inner;
        if (i !== S.step && i <= S.seen) {
          inner = button('sc-step', null, 'step-' + i);
          inner.addEventListener('click', function () {
            goTo(i, inner);
          });
        } else inner = el('span', 'sc-step');
        if (i === S.step) inner.setAttribute('aria-current', 'step');
        if (i < S.step) inner.appendChild(ctx.icon('check'));
        inner.appendChild(el('span', null, ctx.num(i + 1) + '. ' + label));
        li.appendChild(inner);
        steps.appendChild(li);
      });
      box.appendChild(steps);

      var head = el('div', 'sc-head');
      head.appendChild(
        el('small', null, T.stepOf[0] + ' ' + ctx.num(S.step + 1) + ' ' + T.stepOf[1] + ' ' + ctx.num(T.steps.length))
      );
      head.appendChild(heading(T.titles[S.step]));
      head.appendChild(el('p', null, T.leads[S.step]));
      box.appendChild(head);

      var bad = S.tried[S.step] ? problems(S.step) : [];
      if (bad.length) {
        var sum = key(el('div', 'sc-summary'), 'summary');
        sum.tabIndex = -1;
        sum.setAttribute('role', 'alert');
        sum.appendChild(ctx.icon('bell'));
        var inner = el('div');
        inner.appendChild(el('strong', null, T.summary));
        var ul = el('ul');
        bad.forEach(function (k) {
          var li = el('li');
          var j = button('sc-jump', T.errors[k], 'jump-' + k);
          j.addEventListener('click', function () {
            focusKey(j, FOCUS[k] || 'f-' + k);
          });
          li.appendChild(j);
          ul.appendChild(li);
        });
        inner.appendChild(ul);
        sum.appendChild(inner);
        box.appendChild(sum);
      } else if (S.step === 0) {
        var note = el('div', 'sc-note');
        note.appendChild(ctx.icon('bell'));
        note.appendChild(el('span', null, T.note));
        box.appendChild(note);
      }

      [stepAccount, stepWork, stepPrefs, stepReview][S.step](box);

      var actions = el('div', 'sc-actions');
      if (S.step > 0) {
        var back = button('sc-alt', null, 'back');
        back.setAttribute('data-back', 'true');
        back.appendChild(ctx.icon('arrow'));
        back.appendChild(el('span', null, T.back));
        back.addEventListener('click', function () {
          goTo(S.step - 1, back);
        });
        actions.appendChild(back);
      }
      actions.appendChild(el('span', 'sc-spacer'));
      var draft = button('sc-link', T.draft, 'draft');
      draft.addEventListener('click', toast);
      actions.appendChild(draft);
      var go = recipe(S.step === 3 ? T.submit : T.next, 'next');
      if (S.sending) busy(go, T.sending);
      go.addEventListener('click', function () {
        next(go);
      });
      actions.appendChild(go);
      box.appendChild(actions);
    }

    function stepAccount(box) {
      var row1 = el('div', 'sc-row');
      var name = textInput('name', 'text');
      row1.appendChild(field('name', T.fields.name[0], name, T.fields.name[1], 0));
      var email = textInput('email', 'email', true);
      row1.appendChild(field('email', T.fields.email[0], email, T.fields.email[1], 0));
      box.appendChild(row1);
      var row2 = el('div', 'sc-row');
      var p1 = password('pass', true);
      var pass = field('pass', T.fields.pass[0], p1.input, T.fields.pass[1], 0, T.help[1], p1.box);
      var level = strength(F.pass);
      var meter = el('div', 'sc-strength');
      meter.setAttribute('data-level', String(level));
      meter.setAttribute('role', 'meter');
      meter.setAttribute('aria-label', T.strengthLabel);
      meter.setAttribute('aria-valuemin', '0');
      meter.setAttribute('aria-valuemax', '4');
      meter.setAttribute('aria-valuenow', String(level));
      if (level) meter.setAttribute('aria-valuetext', T.strength[level - 1]);
      for (var i = 0; i < 4; i++) {
        var seg = el('span');
        if (i < level) seg.setAttribute('data-on', 'true');
        meter.appendChild(seg);
      }
      meter.appendChild(el('span', null, level ? T.strength[level - 1] : ''));
      pass.appendChild(meter);
      row2.appendChild(pass);
      var p2 = password('pass2', false);
      var pass2 = field('pass2', T.fields.pass2[0], p2.input, '', 0, null, p2.box);
      if (F.pass2 && F.pass2 === F.pass) {
        var ok = el('span', 'sc-ok');
        ok.appendChild(ctx.icon('check'));
        ok.appendChild(el('span', null, T.match));
        pass2.appendChild(ok);
      }
      row2.appendChild(pass2);
      box.appendChild(row2);
    }

    function stepWork(box) {
      var row1 = el('div', 'sc-row');
      row1.appendChild(field('company', T.fields.company[0], textInput('company', 'text'), '', 1));
      var sizes = T.sizes.map(function (s) {
        return [s];
      });
      var dd = dropdown(
        'size',
        sizes,
        F.size,
        T.fields.size[1],
        function (s, i) {
          s.f.size = i;
          s.touched.size = true;
        },
        '',
        'sc-size-label'
      );
      var holder = el('div', 'sc-holder');
      dd.forEach(function (n) {
        holder.appendChild(n);
      });
      row1.appendChild(field('size', T.fields.size[0], dd[0], '', 1, T.help[2], holder));
      box.appendChild(row1);

      var row2 = el('div', 'sc-row');
      var phone = el('div', 'sc-phone');
      phone.setAttribute('dir', 'ltr');
      var codes = T.codes.map(function (c) {
        return [c[0], c[1]];
      });
      dropdown(
        'code',
        codes,
        F.code,
        '',
        function (s, i) {
          s.f.code = i;
        },
        'sc-code',
        ''
      ).forEach(function (n, idx) {
        if (idx === 0) {
          n.removeAttribute('id');
          n.setAttribute('aria-label', T.codeLabel);
        } else n.setAttribute('aria-label', T.codeLabel);
        phone.appendChild(n);
      });
      var num = textInput('phone', 'tel', true);
      num.setAttribute('inputmode', 'tel');
      // A Saudi sample as the identity writes it, without the country code (the list beside it holds that).
      if (F.code === 0) num.placeholder = ctx.telText('0501234567').replace(/^\+\S+\s/, '');
      phone.appendChild(num);
      row2.appendChild(field('phone', T.fields.phone[0], num, '', 1, null, phone));
      var date = datePicker();
      row2.appendChild(field('date', T.fields.date[0], date.control, '', 1, null, date.box));
      box.appendChild(row2);

      var about = key(ctx.input('textarea', { bare: true }), 'f-about');
      about.classList.add('sc-input');
      about.id = 'sc-about';
      about.maxLength = LIMIT;
      about.value = F.about;
      about.addEventListener('input', function () {
        var v = about.value;
        ctx.set(function (s) {
          s.f.about = v;
        });
      });
      var aboutField = field('about', T.fields.about[0], about, T.fields.about[1], 1);
      var leftCount = LIMIT - F.about.length;
      var counter = el('span', 'sc-counter', T.left + ': ' + ctx.num(leftCount));
      counter.setAttribute('aria-live', 'polite');
      if (leftCount < 20) counter.setAttribute('data-low', 'true');
      aboutField.appendChild(counter);
      box.appendChild(aboutField);
    }

    function stepPrefs(box) {
      var interests = el('div', 'sc-field');
      interests.setAttribute('data-field', 'interests');
      var legend = el('span', 'sc-legend', T.fields.interests[0]);
      legend.id = 'sc-interests-label';
      interests.appendChild(legend);
      var ticks = el('div', 'sc-ticks');
      ticks.setAttribute('role', 'group');
      ticks.setAttribute('aria-labelledby', 'sc-interests-label');
      T.interests.forEach(function (x, n) {
        ticks.appendChild(
          tick(F.interests[n], x, 'interest-' + n, function () {
            ctx.set(function (s) {
              s.f.interests[n] = !s.f.interests[n];
              s.touched.interests = true;
            });
          })
        );
      });
      interests.appendChild(ticks);
      interests.appendChild(el('span', 'sc-hint', T.fields.interests[1]));
      if (shown('interests', 2)) interests.appendChild(errorLine('sc-interests-err', T.errors.interests));
      box.appendChild(interests);

      var plan = el('div', 'sc-field');
      var pl = el('span', 'sc-legend', T.fields.plan[0]);
      pl.id = 'sc-plan-label';
      plan.appendChild(pl);
      var plans = el('div', 'sc-plans');
      plans.setAttribute('role', 'radiogroup');
      plans.setAttribute('aria-labelledby', 'sc-plan-label');
      T.plans.forEach(function (p, n) {
        var c = button('sc-plan', null, 'plan-' + n);
        c.setAttribute('role', 'radio');
        c.setAttribute('aria-checked', String(F.plan === n));
        c.tabIndex = F.plan === n ? 0 : -1;
        c.appendChild(el('span', 'sc-radio'));
        c.appendChild(el('strong', null, p[0]));
        var price = el('small');
        price.appendChild(ctx.rich(p[1], { money: ctx.money(49) }));
        c.appendChild(price);
        c.addEventListener('click', function () {
          ctx.set(function (s) {
            s.f.plan = n;
          });
        });
        c.addEventListener('keydown', function (e) {
          var by = { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1, ArrowDown: 1, ArrowUp: -1 }[e.key];
          if (!by) return;
          e.preventDefault();
          var to = (n + by + T.plans.length) % T.plans.length;
          ctx.set(function (s) {
            s.f.plan = to;
          });
          focusKey(c, 'plan-' + to);
        });
        plans.appendChild(c);
      });
      plan.appendChild(plans);
      box.appendChild(plan);

      T.switches.forEach(function (sw, n) {
        box.appendChild(
          switchRow(F.sw[n], sw[0], sw[1], 'sw-' + n, function () {
            ctx.set(function (s) {
              s.f.sw[n] = !s.f.sw[n];
            });
          })
        );
      });

      var up = el('div', 'sc-field');
      up.appendChild(el('span', 'sc-legend', T.fields.file[0]));
      if (!F.file) {
        var drop = button('sc-drop', null, 'file-pick');
        drop.appendChild(ctx.icon('plus'));
        drop.appendChild(el('strong', null, T.upload[0]));
        drop.appendChild(el('span', null, T.fields.file[1]));
        drop.addEventListener('click', function () {
          upload();
          focusKey(drop, 'file-remove');
        });
        up.appendChild(drop);
      } else {
        var finished = F.file.p >= 1;
        var file = el('div', 'sc-file');
        if (finished) file.setAttribute('data-done', 'true');
        file.appendChild(ctx.icon(finished ? 'check' : 'clock'));
        var fname = el('span', 'sc-file-name');
        var n = el('span');
        n.appendChild(el('bdi', null, T.upload[1]));
        fname.appendChild(n);
        fname.appendChild(
          el(
            'small',
            null,
            T.upload[2] + ' · ' + (finished ? T.upload[3] : T.upload[4] + ' ' + ctx.num(F.file.p, { style: 'percent' }))
          )
        );
        file.appendChild(fname);
        var rm = button('sc-icon-key', null, 'file-remove');
        rm.setAttribute('aria-label', T.upload[5]);
        rm.appendChild(ctx.icon('close'));
        rm.addEventListener('click', function () {
          ctx.set(function (s) {
            s.f.file = null;
          });
          focusKey(rm, 'file-pick');
        });
        file.appendChild(rm);
        var m = el('span', 'sc-meter');
        m.setAttribute('role', 'progressbar');
        m.setAttribute('aria-valuemin', '0');
        m.setAttribute('aria-valuemax', '100');
        m.setAttribute('aria-valuenow', String(Math.round(F.file.p * 100)));
        m.setAttribute('aria-label', T.fields.file[0]);
        var fill = el('span');
        fill.style.inlineSize = Math.round(F.file.p * 100) + '%';
        m.appendChild(fill);
        file.appendChild(m);
        up.appendChild(file);
      }
      box.appendChild(up);

      var locked = ctx.input('text', { bare: true });
      locked.classList.add('sc-input');
      locked.id = 'sc-locked';
      locked.value = T.fields.locked[1];
      locked.disabled = true;
      box.appendChild(field('locked', T.fields.locked[0], locked, T.lockedNote, 2));
    }

    function stepReview(box) {
      var list = el('div', 'sc-review');
      var none = T.review.none;
      var date = F.date
        ? ctx.num(F.date[1]) + ' ' + T.months[F.date[0]] + ' ' + ctx.num(MONTHS[F.date[0]][0], { useGrouping: false })
        : none;
      var picked = T.interests.filter(function (x, i) {
        return F.interests[i];
      });
      // A Saudi number as the identity writes it; any other is shown as typed, after its country code.
      function phoneShown() {
        if (!F.phone) return none;
        var bare = F.phone.replace(/[\s\-().]/g, '');
        if (F.code === 0 && /^(0\d{9}|\d{9})$/.test(bare)) return ctx.tel(bare);
        return T.codes[F.code][0] + ' ' + F.phone;
      }
      var groups = [
        [
          [T.fields.name[0], value('name') || none],
          [T.fields.email[0], value('email') || none, true]
        ],
        [
          [T.fields.company[0], value('company') || none],
          [T.fields.size[0], F.size < 0 ? none : T.sizes[F.size]],
          [T.fields.phone[0], phoneShown(), !!F.phone],
          [T.fields.date[0], date]
        ],
        [
          [T.fields.interests[0], picked.length ? picked.join(rtl ? '، ' : ', ') : none],
          [T.fields.plan[0], T.plans[F.plan][0]],
          [T.switches[0][0], T.on[F.sw[0] ? 0 : 1]],
          [T.switches[1][0], T.on[F.sw[1] ? 0 : 1]],
          [T.fields.file[0], F.file ? T.upload[1] : T.review.noFile, !!F.file]
        ]
      ];
      groups.forEach(function (g, i) {
        var sec = el('section');
        var head = el('div', 'sc-review-head');
        var h3 = el('h3', null, T.review.groups[i]);
        h3.id = 'sc-review-' + i;
        head.appendChild(h3);
        var edit = button('sc-link', T.review.edit, 'edit-' + i);
        edit.setAttribute('aria-describedby', h3.id);
        edit.addEventListener('click', function () {
          goTo(i, edit);
        });
        head.appendChild(edit);
        sec.appendChild(head);
        var dl = el('dl');
        g.forEach(function (row) {
          dl.appendChild(el('dt', null, row[0]));
          var dd = el('dd');
          if (row[1] && row[1].nodeType) dd.appendChild(row[1]);
          else if (row[2]) dd.appendChild(el('bdi', null, row[1]));
          else dd.textContent = row[1];
          dl.appendChild(dd);
        });
        sec.appendChild(dl);
        list.appendChild(sec);
      });
      box.appendChild(list);
      var terms = el('div', 'sc-field');
      var tk = tick(
        F.terms,
        T.terms,
        'f-terms',
        function () {
          ctx.set(function (s) {
            s.f.terms = !s.f.terms;
            s.touched.terms = true;
          });
        },
        true
      );
      terms.appendChild(tk);
      if (shown('terms', 3)) {
        terms.appendChild(errorLine('sc-terms-err', T.errors.terms));
        tk.setAttribute('aria-describedby', 'sc-terms-err');
        tk.setAttribute('aria-invalid', 'true');
      }
      box.appendChild(terms);
    }

    function success(box) {
      var s = el('div', 'sc-success');
      s.setAttribute('role', 'status');
      var mark = el('span', 'sc-success-mark');
      mark.appendChild(ctx.icon('check'));
      s.appendChild(mark);
      s.appendChild(heading(T.done[0]));
      var p = el('p', null, T.done[1] + ' ');
      p.appendChild(el('bdi', null, value('email')));
      s.appendChild(p);
      var keys = el('div');
      keys.appendChild(recipe(T.done[2], 'done-enter'));
      var again = button('sc-alt', T.done[3], 'done-again');
      again.addEventListener('click', function () {
        var fresh = start();
        ctx.set(function (st) {
          Object.keys(fresh).forEach(function (k) {
            st[k] = fresh[k];
          });
        });
        ctx.reveal(0);
        focusKey(again, 'f-name');
      });
      keys.appendChild(again);
      s.appendChild(keys);
      box.appendChild(s);
    }

    /* ---------- sign in ---------- */

    function signIn(box) {
      var L = S.login;
      var R = S.reset;
      var I = T.signin;
      function done(title, text, extra, keyText, k, after) {
        var ok = el('div', 'sc-success');
        ok.setAttribute('role', 'status');
        var mark = el('span', 'sc-success-mark');
        mark.appendChild(ctx.icon('check'));
        ok.appendChild(mark);
        ok.appendChild(heading(title));
        var p = el('p', null, text + (extra ? ' ' : ''));
        if (extra) p.appendChild(el('bdi', null, extra));
        ok.appendChild(p);
        var b = button('sc-alt', keyText, k);
        b.addEventListener('click', function () {
          ctx.set(after);
          focusKey(b, 'in-email');
        });
        ok.appendChild(b);
        box.appendChild(ok);
      }
      if (L.view === 3) {
        return done(I.ok[0], I.ok[1], '', I.ok[2], 'ok-out', function (s) {
          s.login.view = 0;
          s.login.pass = '';
          s.login.tried = false;
        });
      }
      if (L.view === 2) {
        return done(I.sent[0], I.sent[1], R.email, I.sent[2], 'sent-back', function (s) {
          s.login.view = 0;
        });
      }
      var resetting = L.view === 1;
      var head = el('div', 'sc-head');
      head.appendChild(heading(resetting ? I.reset[0] : I.title));
      head.appendChild(el('p', null, resetting ? I.reset[1] : I.lead));
      box.appendChild(head);
      if (!resetting && L.wrong) {
        var wrong = el('div', 'sc-wrong');
        wrong.setAttribute('role', 'alert');
        wrong.appendChild(ctx.icon('close'));
        wrong.appendChild(el('span', null, I.wrong));
        box.appendChild(wrong);
      }
      // A sign-in field bound to one key of the given object.
      function loginField(k, label, type, obj, prop, tried, msg) {
        var f = el('div', 'sc-field');
        var l = el('label', null, label);
        l.setAttribute('for', 'sc-' + k);
        f.appendChild(l);
        var i = key(ctx.input('text', { bare: true }), k);
        i.classList.add('sc-input');
        i.id = 'sc-' + k;
        i.type = type === 'password' && L.show ? 'text' : type;
        i.value = obj[prop];
        i.setAttribute('dir', 'ltr');
        i.autocomplete = 'off';
        i.addEventListener('input', function () {
          var v = i.value;
          ctx.set(function () {
            obj[prop] = v;
          });
        });
        i.addEventListener('keydown', function (e) {
          if (e.key === 'Enter') {
            e.preventDefault();
            submit(i);
          }
        });
        var bad = tried && msg;
        if (bad) {
          i.setAttribute('aria-invalid', 'true');
          i.setAttribute('aria-describedby', 'sc-' + k + '-err');
        }
        if (type === 'password') {
          var holder = el('div', 'sc-pass');
          holder.appendChild(i);
          var s = button('sc-reveal', T.show[L.show ? 1 : 0], 'in-show');
          s.setAttribute('aria-label', T.showLabel[L.show ? 1 : 0]);
          s.setAttribute('aria-pressed', String(L.show));
          s.addEventListener('click', function () {
            ctx.set(function (st) {
              st.login.show = !st.login.show;
            });
          });
          holder.appendChild(s);
          f.appendChild(holder);
        } else f.appendChild(i);
        if (bad) f.appendChild(errorLine('sc-' + k + '-err', msg));
        return f;
      }
      function submit(from) {
        if (resetting) {
          if (R.sending) return;
          if (!EMAIL.test(R.email.trim())) {
            ctx.set(function (s) {
              s.reset.tried = true;
            });
            focusKey(from, 'reset-email');
            return;
          }
          ctx.set(function (s) {
            s.reset.sending = true;
          });
          ctx.later(900, function (s) {
            s.reset.sending = false;
            s.login.view = 2;
          });
          return;
        }
        if (L.sending) return;
        var badEmail = !EMAIL.test(L.email.trim());
        if (badEmail || !L.pass) {
          ctx.set(function (s) {
            s.login.tried = true;
            s.login.wrong = false;
          });
          focusKey(from, badEmail ? 'in-email' : 'in-pass');
          return;
        }
        ctx.set(function (s) {
          s.login.sending = true;
          s.login.wrong = false;
        });
        ctx.later(900, function (s) {
          s.login.sending = false;
          if (s.login.pass.length >= 8) s.login.view = 3;
          else s.login.wrong = true;
        });
      }
      if (resetting) {
        box.appendChild(
          loginField(
            'reset-email',
            T.fields.email[0],
            'email',
            R,
            'email',
            R.tried,
            EMAIL.test(R.email.trim()) ? '' : I.emailError
          )
        );
        var send = recipe(I.reset[2], 'reset-submit');
        if (R.sending) busy(send, I.reset[3]);
        send.addEventListener('click', function () {
          submit(send);
        });
        box.appendChild(send);
        var backKey = button('sc-link', I.sent[2], 'reset-back');
        backKey.addEventListener('click', function () {
          ctx.set(function (s) {
            s.login.view = 0;
          });
          focusKey(backKey, 'in-email');
        });
        box.appendChild(backKey);
        return;
      }
      box.appendChild(
        loginField(
          'in-email',
          T.fields.email[0],
          'email',
          L,
          'email',
          L.tried,
          EMAIL.test(L.email.trim()) ? '' : I.emailError
        )
      );
      box.appendChild(
        loginField('in-pass', T.fields.pass[0], 'password', L, 'pass', L.tried, L.pass ? '' : I.passError)
      );
      var row = el('div', 'sc-between');
      row.appendChild(
        tick(
          L.remember,
          I.remember,
          'in-remember',
          function () {
            ctx.set(function (s) {
              s.login.remember = !s.login.remember;
            });
          },
          true
        )
      );
      var forgot = button('sc-link', I.forgot, 'in-forgot');
      forgot.addEventListener('click', function () {
        ctx.set(function (s) {
          s.login.view = 1;
          if (!s.reset.email) s.reset.email = s.login.email;
        });
        focusKey(forgot, 'reset-email');
      });
      row.appendChild(forgot);
      box.appendChild(row);
      var go = recipe(I.submit, 'in-submit');
      if (L.sending) busy(go, I.sending);
      go.addEventListener('click', function () {
        submit(go);
      });
      box.appendChild(go);
      var foot = el('p', 'sc-foot-line', I.noAccount + ' ');
      var create = button('sc-link', I.create, 'in-create');
      create.addEventListener('click', function () {
        ctx.set({ tab: 0 });
        focusKey(create, 'tab-0');
      });
      foot.appendChild(create);
      box.appendChild(foot);
    }
  }

  // Opens the example on one screen of a blueprint (the «Screens» panel): «signup» is the create-account tab at its
  // first step; «apply» (a multi-step application with documents, the government services) is its review step, with
  // the steps before it done: the fields still empty get sample values and the file is uploaded, so the review, its
  // «Edit» keys and the declaration show something. An account already created (or being created) starts again, as
  // its «Start again» key does; a form still being filled keeps what was typed. Open lists, the calendar and the
  // toast close.
  var SCREENS = ['signup', 'apply'];
  function visit(s, screen) {
    if (SCREENS.indexOf(screen) === -1) return false;
    if (s.done || s.sending) {
      var fresh = start();
      Object.keys(fresh).forEach(function (k) {
        s[k] = fresh[k];
      });
    }
    s.tab = 0;
    s.step = 0;
    if (screen === 'apply') {
      var f = s.f;
      if (!f.pass) f.pass = f.pass2 = 'Sample-2026';
      if (f.size < 0) f.size = 0;
      if (!f.phone) f.phone = '0551234567';
      if (!f.date) f.date = [1, 14];
      if (f.interests.indexOf(true) === -1) f.interests[0] = true;
      if (!f.file || f.file.p < 1) f.file = { p: 1 };
      s.step = 3;
      s.seen = 3;
    }
    s.open = null;
    s.toast = 0;
    return true;
  }

  H.scenes.form = { css: CSS, render: render, text: TEXT, start: start, visit: visit };
})(typeof self !== 'undefined' ? self : this);
