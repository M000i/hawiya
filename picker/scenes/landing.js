/*
 * Preview scene: a landing page (task 2.6, R-028; made complete and working on the owner's request, 2026-11-30:
 * «as if it were a real experience, with most of what such a page has»). Browser: window.Hawiya.scenes.landing.
 *
 * One long page that works: an announcement bar that can be closed; a header that stays at the top, whose links
 * scroll the window to their sections and mark the one chosen (a menu key opens them in a side drawer on a narrow
 * preview); the hero with social proof and a product picture; «See how it works» opens a video dialog with a player;
 * the header key, the hero key and the plan keys open a sign-up dialog (the plan chosen from the key pressed,
 * validation, a short «creating» state, then a welcome); customer logos, feature cards, numbers, steps; customer
 * quotes in a slider; prices whose monthly / yearly switch changes them; questions that open and close; the closing
 * email field that checks the address; the footer; and a cookie bar (accept, decline, or choose) that rises once the
 * visitor scrolls a little, so it never hides the page when the example opens (owner, 2026-11-30: on a phone's small
 * window it covered almost all of it).
 *
 * The text below is sample content of the product being designed, in both preview languages; it is not the tool's
 * own interface text (that lives in picker/i18n/). The scene builds its DOM with createElement and textContent only;
 * buttons and cards come from the chosen library recipes through ctx.button / ctx.card (the hero's key is the first
 * key in the hero, the feature cards are the first cards). What the user did lives in ctx.state (preview.js keeps
 * it through new identities, languages and modes). Styles use only the identity's CSS variables and logical
 * properties. Transitions take the identity's motion (--motion-duration-fast / -base, --motion-ease-standard), with
 * the earlier timings as the fallback.
 */
(function (root) {
  'use strict';

  var H = (root.Hawiya = root.Hawiya || {});
  H.scenes = H.scenes || {};

  var TEXT = {
    ar: {
      announce: ['عرض الإطلاق', 'خصم 20% على الباقة السنوية حتى نهاية الشهر', 'اعرف أكثر', 'إخفاء الإعلان'],
      nav: ['المزايا', 'الأسعار', 'آراء العملاء', 'الأسئلة'],
      login: 'دخول',
      cta: 'جرّبه مجانًا',
      menu: ['القائمة', 'إغلاق القائمة'],
      badge: 'جديد',
      badgeText: 'تقارير أسبوعية تصلك كل أحد',
      title: 'أدِر فريقك من مكان واحد',
      lead: 'خطط مهامك، وتابع التقدم، وشارك النتائج مع فريقك في دقائق، بالعربي ومن اليمين لليسار.',
      primary: 'ابدأ مجانًا',
      secondary: 'شاهد كيف يعمل',
      points: ['جاهز في دقيقة', 'بلا بطاقة دفع'],
      proof: {
        people: ['س', 'خ', 'م', 'ن'],
        teams: 2000,
        text: 'فريق يعمل به كل يوم',
        rating: 4.9,
        of: 'تقييم المستخدمين'
      },
      mock: {
        title: 'مهام هذا الأسبوع',
        tag: 'في الموعد',
        items: [
          ['تصميم الصفحة الرئيسية', 0.8],
          ['كتابة المحتوى', 0.45],
          ['اختبار الدفع', 0.2]
        ],
        foot: 'آخر تحديث قبل دقيقتين'
      },
      logosTitle: 'تثق بنا فرق في',
      logos: ['نخلة', 'مدار', 'سحاب', 'رواق', 'أفق'],
      featuresKicker: 'لماذا نحن',
      featuresTitle: 'كل ما يحتاجه فريقك، بلا تعقيد',
      cards: [
        ['تخطيط واضح', 'قسّم العمل إلى مهام صغيرة وحدّد لكل مهمة موعدًا ومسؤولًا.'],
        ['تقارير فورية', 'أرقام التقدم تتحدث مع كل تغيير، بلا جداول يدوية.'],
        ['تعاون بلا فوضى', 'التعليقات والملفات في مكانها، والجميع يرى آخر نسخة.']
      ],
      stats: [
        [0.98, 'percent', 'رضا العملاء'],
        [2000, 'count', 'فريق نشط'],
        [4.9, 'decimal', 'متوسط التقييم']
      ],
      stepsTitle: 'ابدأ في ثلاث خطوات',
      steps: [
        ['أنشئ مساحتك', 'سمِّ فريقك وادعُ زملاءك برابط واحد.'],
        ['أضف مهامك', 'استوردها من جدول، أو ابدأ من قالب جاهز.'],
        ['تابع التقدم', 'تقارير تتحدث وحدها، وتنبيهات قبل كل موعد.']
      ],
      quotesKicker: 'آراء العملاء',
      quotesTitle: 'فرق تعمل بهدوء أكثر',
      quotes: [
        ['«وفّرنا ساعات كل أسبوع، وصار الفريق يعرف أولوياته من أول يوم.»', 'ريم الحربي', 'مديرة منتج، شركة مدار', 'ر'],
        [
          '«أخيرًا أداة تفهم العربية. التقارير الأسبوعية وحدها تستحق الاشتراك.»',
          'فيصل القحطاني',
          'مدير عمليات، سحاب',
          'ف'
        ],
        ['«انتقلنا من الجداول خلال يومين، وتبنّى الفريق كله الأداة بلا تدريب.»', 'هند الشمري', 'مؤسِّسة، رواق', 'ه']
      ],
      slider: ['الرأي السابق', 'الرأي التالي', 'الرأي {n} من {total}'],
      pricing: {
        kicker: 'الأسعار',
        title: 'أسعار واضحة، بلا مفاجآت',
        periods: ['شهري', 'سنوي'],
        save: 'وفّر 20%',
        unit: '/ شهريًا',
        monthly: 'تُدفع شهريًا',
        yearly: 'تُدفع سنويًا',
        popular: 'الأكثر اختيارًا',
        plans: [
          ['الأساسية', 0, 'للأفراد والتجربة', ['3 مشاريع', 'حتى 5 أعضاء', 'تقارير أساسية'], 'ابدأ مجانًا', false],
          ['المتقدمة', 49, 'للفرق النامية', ['مشاريع بلا حد', 'حتى 50 عضوًا', 'تقارير متقدمة'], 'جرّب 14 يومًا', true],
          ['المؤسسات', 99, 'للشركات الكبيرة', ['كل ما في المتقدمة', 'دخول موحّد', 'مدير حساب خاص'], 'اشترك الآن', false]
        ]
      },
      faqTitle: 'أسئلة شائعة',
      faq: [
        ['هل أحتاج بطاقة دفع للتجربة؟', 'لا، تبدأ مجانًا ولا نطلب أي بيانات دفع حتى تقرر.'],
        ['هل يدعم العربية بالكامل؟', 'نعم. الواجهة والتقارير والإشعارات كلها بالعربية، ومن اليمين لليسار.'],
        [
          'هل أستطيع إلغاء الاشتراك متى شئت؟',
          'نعم، تلغيه من الإعدادات بضغطة، وتبقى بياناتك متاحة للتصدير ثلاثين يومًا.'
        ],
        ['هل يمكنني دعوة فريق كامل؟', 'نعم، أرسل رابط الدعوة، أو أضف الأعضاء ببريدهم دفعة واحدة.']
      ],
      final: {
        title: 'جاهز تبدأ؟',
        lead: 'انضم إلى آلاف الفرق اليوم، والتجربة مجانية.',
        label: 'بريدك الإلكتروني',
        placeholder: 'name@example.com',
        button: 'أنشئ حسابك',
        note: 'لن نرسل لك رسائل مزعجة، ويمكنك إلغاء الاشتراك بضغطة.',
        empty: 'اكتب بريدك أولًا.',
        invalid: 'هذا البريد غير صحيح، اكتبه مثل name@example.com',
        done: 'تم! أرسلنا رابط البدء إلى بريدك.'
      },
      about: 'منصة عربية لإدارة العمل الجماعي.',
      columns: [
        ['المنتج', ['المزايا', 'الأسعار', 'التحديثات']],
        ['الشركة', ['من نحن', 'الوظائف', 'تواصل معنا']],
        ['المساعدة', ['مركز المساعدة', 'الخصوصية', 'الشروط']]
      ],
      footer: 'جميع الحقوق محفوظة 2026',
      language: 'العربية',
      top: 'إلى الأعلى',
      video: {
        title: 'كيف يعمل، في دقيقة ونصف',
        play: 'تشغيل',
        pause: 'إيقاف مؤقت',
        length: 90,
        chapters: ['أنشئ مساحتك', 'أضف مهامك', 'تابع التقدم'],
        close: 'إغلاق'
      },
      signup: {
        title: 'أنشئ حسابك',
        lead: 'دقيقة واحدة وتبدأ. يمكنك تغيير الباقة لاحقًا.',
        name: 'الاسم',
        email: 'البريد الإلكتروني',
        password: 'كلمة المرور',
        hint: '8 أحرف على الأقل.',
        plan: 'الباقة',
        submit: 'أنشئ الحساب',
        sending: 'جارٍ الإنشاء…',
        errors: ['اكتب اسمك.', 'اكتب بريدًا صحيحًا، مثل name@example.com', 'كلمة المرور أقصر من 8 أحرف.'],
        terms: 'بالمتابعة توافق على الشروط وسياسة الخصوصية.',
        doneTitle: 'أهلًا بك يا {name}!',
        doneText: 'أنشأنا حسابك على باقة {plan}، وأرسلنا رابط التفعيل إلى {email}.',
        doneAction: 'ابدأ الجولة',
        close: 'إغلاق'
      },
      cookie: {
        label: 'ملفات تعريف الارتباط',
        text: 'نستخدم ملفات تعريف الارتباط لتحسين تجربتك. ما الذي توافق عليه؟',
        accept: 'قبول الكل',
        decline: 'الضرورية فقط',
        custom: 'تخصيص',
        save: 'احفظ اختياري',
        kinds: [
          ['الضرورية', 'لتسجيل الدخول وحفظ الإعدادات. لا يمكن إيقافها.', true],
          ['الإحصاءات', 'لنعرف الأقسام الأكثر استخدامًا.', false],
          ['التسويق', 'لعروض تناسب اهتمامك.', false]
        ],
        saved: 'حفظنا اختيارك.'
      }
    },
    en: {
      announce: [
        'Launch offer',
        '20% off the yearly plan until the end of the month',
        'Learn more',
        'Hide the announcement'
      ],
      nav: ['Features', 'Pricing', 'Customers', 'FAQ'],
      login: 'Log in',
      cta: 'Try it free',
      menu: ['Menu', 'Close the menu'],
      badge: 'New',
      badgeText: 'Weekly reports, every Sunday',
      title: 'Run your team from one place',
      lead: 'Plan tasks, follow progress and share results with your team in minutes.',
      primary: 'Start for free',
      secondary: 'See how it works',
      points: ['Ready in a minute', 'No card needed'],
      proof: {
        people: ['S', 'K', 'M', 'N'],
        teams: 2000,
        text: 'teams use it every day',
        rating: 4.9,
        of: 'user rating'
      },
      mock: {
        title: 'Tasks this week',
        tag: 'On track',
        items: [
          ['Home page design', 0.8],
          ['Writing the copy', 0.45],
          ['Payment testing', 0.2]
        ],
        foot: 'Updated two minutes ago'
      },
      logosTitle: 'Trusted by teams at',
      logos: ['Nakhla', 'Madar', 'Sahab', 'Rewaq', 'Ofoq'],
      featuresKicker: 'Why us',
      featuresTitle: 'Everything your team needs, nothing it does not',
      cards: [
        ['Clear planning', 'Split work into small tasks, each with a date and an owner.'],
        ['Live reports', 'Progress numbers update with every change, no manual sheets.'],
        ['Calm teamwork', 'Comments and files stay in place, and everyone sees the latest version.']
      ],
      stats: [
        [0.98, 'percent', 'Customer satisfaction'],
        [2000, 'count', 'Active teams'],
        [4.9, 'decimal', 'Average rating']
      ],
      stepsTitle: 'Start in three steps',
      steps: [
        ['Create your space', 'Name your team and invite people with one link.'],
        ['Add your tasks', 'Import them from a sheet, or start from a template.'],
        ['Follow progress', 'Reports that update themselves, and a reminder before every date.']
      ],
      quotesKicker: 'Customers',
      quotesTitle: 'Teams that work more calmly',
      quotes: [
        [
          '“We save hours every week, and the team knows its priorities from day one.”',
          'Reem Alharbi',
          'Product manager, Madar',
          'R'
        ],
        [
          '“A tool that finally understands Arabic. The weekly reports alone are worth it.”',
          'Faisal Alqahtani',
          'Head of operations, Sahab',
          'F'
        ],
        [
          '“We left our sheets in two days, and the whole team took to it with no training.”',
          'Hind Alshammari',
          'Founder, Rewaq',
          'H'
        ]
      ],
      slider: ['Previous quote', 'Next quote', 'Quote {n} of {total}'],
      pricing: {
        kicker: 'Pricing',
        title: 'Clear prices, no surprises',
        periods: ['Monthly', 'Yearly'],
        save: 'Save 20%',
        unit: '/ month',
        monthly: 'Billed monthly',
        yearly: 'Billed yearly',
        popular: 'Most chosen',
        plans: [
          [
            'Basic',
            0,
            'For one person, and for trying',
            ['3 projects', 'Up to 5 members', 'Basic reports'],
            'Start free',
            false
          ],
          [
            'Advanced',
            49,
            'For growing teams',
            ['Unlimited projects', 'Up to 50 members', 'Advanced reports'],
            'Try 14 days',
            true
          ],
          [
            'Enterprise',
            99,
            'For large companies',
            ['All of Advanced', 'Single sign-on', 'Your own account manager'],
            'Subscribe',
            false
          ]
        ]
      },
      faqTitle: 'Common questions',
      faq: [
        ['Do I need a card to try it?', 'No. You start for free, and we ask for no payment details until you decide.'],
        [
          'Does it fully support Arabic?',
          'Yes. The interface, the reports and the notifications are all in Arabic, right to left.'
        ],
        [
          'Can I cancel at any time?',
          'Yes, in one click from the settings, and your data stays ready to export for thirty days.'
        ],
        ['Can I invite a whole team?', 'Yes. Send the invitation link, or add everyone by email at once.']
      ],
      final: {
        title: 'Ready to start?',
        lead: 'Join thousands of teams today. The trial is free.',
        label: 'Your email',
        placeholder: 'name@example.com',
        button: 'Create your account',
        note: 'No spam, and you can unsubscribe in one click.',
        empty: 'Type your email first.',
        invalid: 'This email does not look right; write it like name@example.com',
        done: 'Done! We sent the link to start to your inbox.'
      },
      about: 'A teamwork platform made for Arabic.',
      columns: [
        ['Product', ['Features', 'Pricing', 'Updates']],
        ['Company', ['About us', 'Careers', 'Contact']],
        ['Help', ['Help center', 'Privacy', 'Terms']]
      ],
      footer: 'All rights reserved 2026',
      language: 'English',
      top: 'Back to top',
      video: {
        title: 'How it works, in a minute and a half',
        play: 'Play',
        pause: 'Pause',
        length: 90,
        chapters: ['Create your space', 'Add your tasks', 'Follow progress'],
        close: 'Close'
      },
      signup: {
        title: 'Create your account',
        lead: 'One minute and you are in. You can change the plan later.',
        name: 'Name',
        email: 'Email',
        password: 'Password',
        hint: 'At least 8 characters.',
        plan: 'Plan',
        submit: 'Create account',
        sending: 'Creating…',
        errors: [
          'Type your name.',
          'Type a valid email, like name@example.com',
          'The password is shorter than 8 characters.'
        ],
        terms: 'By going on you agree to the terms and the privacy policy.',
        doneTitle: 'Welcome, {name}!',
        doneText: 'Your account is on the {plan} plan, and the activation link is on its way to {email}.',
        doneAction: 'Start the tour',
        close: 'Close'
      },
      cookie: {
        label: 'Cookies',
        text: 'We use cookies to make your visit better. What do you agree to?',
        accept: 'Accept all',
        decline: 'Necessary only',
        custom: 'Choose',
        save: 'Save my choice',
        kinds: [
          ['Necessary', 'For signing in and keeping your settings. Always on.', true],
          ['Statistics', 'So we know which parts are used most.', false],
          ['Marketing', 'For offers that match your interests.', false]
        ],
        saved: 'Your choice is saved.'
      }
    }
  };

  var SECTIONS = ['features', 'pricing', 'customers', 'faq'];
  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function freshSignup(plan) {
    return { name: '', email: '', password: '', plan: plan || 0, errors: [false, false, false], phase: 'form' };
  }

  function start() {
    return {
      announce: true,
      nav: -1,
      drawer: false,
      dialog: null, // 'video' | 'signup'
      opener: null,
      playing: false,
      at: 0,
      tick: 0,
      su: freshSignup(0),
      yearly: true,
      faq: [true, false, false, false],
      quote: 0,
      sub: { email: '', status: null },
      cookie: 'wait', // 'wait' (until the visitor scrolls a little) | 'ask' | 'custom' | 'done'
      cookieKinds: [true, false, false],
      toast: null,
      toastId: 0
    };
  }

  var CSS = [
    // Keys drawn by the scene start from nothing; each class says how it looks.
    ':where(.sc-b) { appearance: none; margin: 0; padding: 0; font: inherit; color: inherit; text-align: inherit; background: none; border: 0; cursor: pointer; }',
    ':where(.sc-b):disabled { cursor: default; }',
    '@keyframes sc-fade { from { opacity: 0; } }',
    '@keyframes sc-rise { from { opacity: 0; transform: translateY(0.75rem) scale(0.98); } }',
    '@keyframes sc-in-rtl { from { transform: translateX(100%); } }',
    '@keyframes sc-in-ltr { from { transform: translateX(-100%); } }',
    '@keyframes sc-spin { to { transform: rotate(360deg); } }',
    '.sc-landing { position: relative; display: grid; grid-template-columns: minmax(0, 1fr); }',
    // A mark a little more than one window down: when it comes into view the visitor has scrolled, and the cookie bar rises.
    '.sc-watch { position: absolute; inset-inline-start: 0; inset-block-start: calc(var(--sc-view) + 4rem); inline-size: 1px; block-size: 1px; pointer-events: none; }',
    // The announcement bar.
    '.sc-announce { position: relative; display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: var(--space-1) var(--space-2); padding-block: var(--space-2); padding-inline: var(--space-4) var(--space-7); color: var(--color-on-primary); background: var(--color-primary); font-size: var(--sc-small); text-align: center; }',
    '.sc-announce b { padding-inline: var(--space-2); border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-on-primary) 20%, transparent); }',
    '.sc-announce .sc-more { font-weight: 700; text-decoration: underline; text-underline-offset: 3px; }',
    '.sc-announce .sc-x { position: absolute; inset-inline-end: var(--space-2); inset-block-start: 50%; transform: translateY(-50%); display: grid; place-items: center; inline-size: 1.8rem; block-size: 1.8rem; border-radius: var(--radius-full); }',
    '.sc-announce .sc-x:hover { background: color-mix(in srgb, var(--color-on-primary) 18%, transparent); }',
    // The header that stays at the top of the window.
    '.sc-top { position: sticky; inset-block-start: 0; z-index: 10; padding-block: var(--space-3); padding-inline: var(--space-5); background: color-mix(in srgb, var(--color-background) 90%, transparent); backdrop-filter: blur(10px); border-block-end: 1px solid var(--color-border); }',
    '.sc-nav { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-3) var(--space-5); }',
    '.sc-brand { display: inline-flex; align-items: center; gap: var(--space-2); min-inline-size: 0; }',
    '.sc-logo { font-family: var(--font-heading); font-weight: 700; font-size: var(--sc-h3); color: var(--color-on-surface); overflow-wrap: anywhere; }',
    '.sc-mark { flex: none; inline-size: 1.3rem; block-size: 1.3rem; border-radius: var(--radius-sm); background: linear-gradient(135deg, var(--color-primary), var(--color-secondary)); }',
    '.sc-links { display: flex; flex-wrap: wrap; gap: var(--space-1) var(--space-2); }',
    '.sc-link-key { padding-block: var(--space-1); padding-inline: var(--space-2); border-radius: var(--radius-sm); color: var(--color-muted-text); font-size: var(--sc-small); transition: color var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease), background-color var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease); }',
    '.sc-link-key:hover { color: var(--color-on-surface); background: var(--color-surface); }',
    '.sc-link-key[aria-current="true"] { color: var(--color-accent-text); font-weight: 700; background: color-mix(in srgb, var(--color-primary) 10%, transparent); }',
    '.sc-nav-end { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-3); margin-inline-start: auto; }',
    '.sc-login { color: var(--color-on-surface); font-weight: 700; font-size: var(--sc-small); }',
    '.sc-login:hover { color: var(--color-accent-text); }',
    '.sc-menu { display: none; place-items: center; inline-size: 2.4rem; block-size: 2.4rem; border: 1px solid var(--color-border); border-radius: var(--radius-md); }',
    '.sc-menu:hover { background: var(--color-surface); }',
    '.sc-page { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-7); padding-block: var(--space-6) var(--space-5); padding-inline: var(--space-5); }',
    '.sc-section { position: relative; display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-5); }',
    // Where a link scrolls to: a little above the section, so the header does not cover its title.
    '.sc-anchor { position: absolute; inset-block-start: -5rem; }',
    // The hero and its picture.
    '.sc-hero-wrap { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-6); align-items: center; }',
    '.sc-hero { display: grid; gap: var(--space-3); max-inline-size: 40rem; }',
    '.sc-badge { justify-self: start; display: inline-flex; align-items: center; gap: var(--space-2); padding-block: 2px; padding-inline: var(--space-1) var(--space-3); font-size: var(--sc-small); color: var(--color-accent-text); border: 1px solid var(--color-control-border); border-radius: var(--radius-full); }',
    '.sc-badge b { padding-inline: var(--space-2); color: var(--color-on-primary); background: var(--color-primary); border-radius: var(--radius-full); }',
    '.sc-hero h1 { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h1); line-height: 1.25; color: var(--color-on-surface); }',
    '.sc-lead { margin: 0; font-size: var(--sc-body); color: var(--color-muted-text); }',
    '.sc-actions { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-3); margin-block-start: var(--space-2); }',
    '.sc-link { display: inline-flex; align-items: center; gap: var(--space-1); color: var(--color-accent-text); font-weight: 700; text-decoration: underline; text-underline-offset: 3px; }',
    '.sc-link:hover { text-decoration-thickness: 2px; }',
    '.sc-points { display: flex; flex-wrap: wrap; gap: var(--space-2) var(--space-4); margin: 0; padding: 0; list-style: none; font-size: var(--sc-small); color: var(--color-muted-text); }',
    '.sc-points li { display: inline-flex; align-items: center; gap: var(--space-1); }',
    '.sc-points .hw-icon { color: var(--color-success); }',
    '.sc-proof { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2) var(--space-4); margin-block-start: var(--space-2); font-size: var(--sc-small); color: var(--color-muted-text); }',
    '.sc-people { display: flex; }',
    '.sc-people .sc-avatar { border: 2px solid var(--color-background); }',
    '.sc-people .sc-avatar + .sc-avatar { margin-inline-start: -0.6em; }',
    '.sc-proof strong { color: var(--color-on-surface); font-family: var(--font-numerals); font-variant-numeric: tabular-nums; }',
    '.sc-avatar { display: inline-grid; place-items: center; flex: none; inline-size: 2.1em; block-size: 2.1em; border-radius: var(--radius-full); font-size: var(--sc-small); font-weight: 700; color: var(--color-accent-text); background: color-mix(in srgb, var(--color-primary) 16%, var(--color-background)); }',
    '.sc-mock { display: grid; gap: var(--space-3); padding: var(--space-4); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); box-shadow: var(--shadow-lg); }',
    '.sc-mock-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-2); }',
    '.sc-mock-head strong { font-family: var(--font-heading); }',
    '.sc-task { display: grid; gap: var(--space-1); padding: var(--space-3); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-md); font-size: var(--sc-small); }',
    '.sc-task-row { display: flex; justify-content: space-between; gap: var(--space-2); }',
    '.sc-task-row > span:last-child { color: var(--color-muted-text); font-family: var(--font-numerals); font-variant-numeric: tabular-nums; }',
    '.sc-bar { display: block; block-size: 0.45em; overflow: hidden; border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-on-surface) 10%, transparent); }',
    '.sc-bar > span { display: block; block-size: 100%; border-radius: inherit; background: var(--color-primary); }',
    '.sc-mock-foot { display: flex; align-items: center; gap: var(--space-2); color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.sc-tag { display: inline-flex; align-items: center; gap: var(--space-1); padding-block: 1px; padding-inline: var(--space-2); border-radius: var(--radius-full); font-size: var(--sc-small); font-weight: 700; }',
    '.sc-tag[data-tone="success"] { color: var(--color-success); background: color-mix(in srgb, var(--color-success) 12%, var(--color-background)); }',
    '.sc-tag[data-tone="accent"] { color: var(--color-accent-text); background: color-mix(in srgb, var(--color-primary) 12%, var(--color-background)); }',
    // Logos, section heads, cards, numbers, steps.
    '.sc-logos { display: grid; gap: var(--space-3); justify-items: center; text-align: center; color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.sc-logos > div { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--space-2) var(--space-6); }',
    '.sc-logos > div > span { font-family: var(--font-heading); font-weight: 700; font-size: var(--sc-h3); }',
    '.sc-head { display: grid; gap: var(--space-2); justify-items: center; max-inline-size: 36rem; margin-inline: auto; text-align: center; }',
    '.sc-kicker { color: var(--color-accent-text); font-weight: 700; font-size: var(--sc-small); }',
    '.sc-head h2, .sc-final h2 { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h2); line-height: 1.3; }',
    '.sc-cards { display: grid; gap: var(--space-4); grid-template-columns: repeat(auto-fit, minmax(min(12rem, 100%), 1fr)); }',
    '.sc-stats { display: grid; gap: var(--space-4); grid-template-columns: repeat(auto-fit, minmax(min(9rem, 100%), 1fr)); padding: var(--space-5); background: var(--color-surface); border-radius: var(--radius-lg); text-align: center; }',
    '.sc-stats strong { display: block; font-family: var(--font-numerals); font-size: var(--sc-h1); line-height: 1.2; color: var(--color-accent-text); font-variant-numeric: tabular-nums; overflow-wrap: anywhere; }',
    '.sc-stats span { color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.sc-steps { display: grid; gap: var(--space-5); grid-template-columns: repeat(auto-fit, minmax(min(12rem, 100%), 1fr)); margin: 0; padding: 0; list-style: none; }',
    '.sc-steps li { display: grid; gap: var(--space-2); align-content: start; }',
    '.sc-steps strong { font-family: var(--font-heading); font-size: var(--sc-h3); }',
    '.sc-steps p { margin: 0; color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.sc-num { display: grid; place-items: center; inline-size: 2.2em; block-size: 2.2em; border-radius: var(--radius-full); color: var(--color-on-primary); background: var(--color-primary); font-weight: 700; font-family: var(--font-numerals); }',
    // The quotes slider.
    '.sc-quote { display: grid; gap: var(--space-4); justify-items: center; inline-size: 100%; max-inline-size: 42rem; margin: 0; margin-inline: auto; padding-block: var(--space-6); padding-inline: var(--space-5); text-align: center; background: color-mix(in srgb, var(--color-primary) 7%, var(--color-background)); border-radius: var(--radius-lg); }',
    '.sc-quote blockquote { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h3); line-height: 1.6; animation: sc-fade 0.35s ease-out; }',
    '.sc-person { display: flex; align-items: center; gap: var(--space-3); text-align: start; font-size: var(--sc-small); }',
    '.sc-person > span:last-child { display: grid; }',
    '.sc-person small { color: var(--color-muted-text); }',
    '.sc-slider { display: flex; align-items: center; justify-content: center; gap: var(--space-3); }',
    '.sc-round { display: grid; place-items: center; flex: none; inline-size: 2.4rem; block-size: 2.4rem; border: 1px solid var(--color-control-border); border-radius: var(--radius-full); background: var(--color-background); transition: background-color var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease); }',
    '.sc-round:hover { background: var(--color-surface); }',
    '.sc-back .hw-icon { transform: rotate(180deg); }',
    '.sc-dots { display: flex; gap: var(--space-2); }',
    '.sc-dot { inline-size: 0.6rem; block-size: 0.6rem; border-radius: var(--radius-full); background: var(--color-border); transition: inline-size var(--motion-duration-base, 0.2s) var(--motion-ease-standard, ease), background-color var(--motion-duration-base, 0.2s) var(--motion-ease-standard, ease); }',
    '.sc-dot[aria-current="true"] { inline-size: 1.6rem; background: var(--color-primary); }',
    // The prices.
    '.sc-period { display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: var(--space-2) var(--space-3); }',
    '.sc-seg { display: inline-flex; gap: 2px; padding: 3px; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-md); }',
    '.sc-seg > button { padding-block: var(--space-1); padding-inline: var(--space-4); border-radius: var(--radius-sm); color: var(--color-muted-text); font-size: var(--sc-small); transition: background-color var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease), color var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease); }',
    '.sc-seg > button[aria-pressed="true"] { color: var(--color-on-surface); background: var(--color-background); font-weight: 700; box-shadow: var(--shadow-sm); }',
    '.sc-plans { display: grid; gap: var(--space-4); grid-template-columns: repeat(auto-fit, minmax(min(13rem, 100%), 1fr)); align-items: start; }',
    '.sc-plan { position: relative; display: grid; gap: var(--space-3); padding: var(--space-5); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-lg); transition: box-shadow var(--motion-duration-base, 0.2s) var(--motion-ease-standard, ease), transform var(--motion-duration-base, 0.2s) var(--motion-ease-standard, ease); }',
    '.sc-plan:hover { box-shadow: var(--shadow-md); transform: translateY(-2px); }',
    '.sc-plan[data-featured="true"] { border: 2px solid var(--color-primary); box-shadow: var(--shadow-md); }',
    '.sc-plan h3 { margin: 0; font-size: var(--sc-h3); }',
    '.sc-plan p { margin: 0; color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.sc-plan .sc-tag { justify-self: start; }',
    '.sc-price { display: flex; flex-wrap: wrap; align-items: baseline; gap: var(--space-1) var(--space-2); }',
    '.sc-price strong { font-family: var(--font-numerals); font-size: var(--sc-h1); line-height: 1.1; font-variant-numeric: tabular-nums; }',
    '.sc-price > span, .sc-billed { color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.sc-price .sc-old { text-decoration: line-through; font-variant-numeric: tabular-nums; }',
    '.sc-plan ul { display: grid; gap: var(--space-2); margin: 0; padding: 0; list-style: none; font-size: var(--sc-small); }',
    '.sc-plan li { display: flex; align-items: center; gap: var(--space-2); }',
    '.sc-plan li .hw-icon { color: var(--color-success); }',
    '.sc-plan .hw-btn, .sc-plan .sc-alt { inline-size: 100%; }',
    '.sc-alt { display: inline-flex; align-items: center; justify-content: center; gap: var(--space-1); padding-block: var(--space-2); padding-inline: var(--space-4); color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-control-border); border-radius: var(--radius-md); font-weight: 700; line-height: 1.3; text-align: center; transition: background-color var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease); }',
    '.sc-alt:hover { background: var(--color-surface); }',
    // The questions.
    '.sc-faq { display: grid; gap: var(--space-2); inline-size: 100%; max-inline-size: 44rem; margin-inline: auto; }',
    '.sc-q { display: grid; background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-md); transition: background-color var(--motion-duration-base, 0.2s) var(--motion-ease-standard, ease); }',
    '.sc-q[data-open="true"] { background: var(--color-surface); }',
    '.sc-q h3 { margin: 0; font-size: inherit; }',
    '.sc-q-head { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); inline-size: 100%; padding-block: var(--space-3); padding-inline: var(--space-4); font-weight: 700; text-align: start; border-radius: inherit; }',
    '.sc-q-head:hover { color: var(--color-accent-text); }',
    '.sc-q-head .hw-icon { color: var(--color-accent-text); }',
    '.sc-q p { margin: 0; padding-inline: var(--space-4); padding-block-end: var(--space-3); color: var(--color-muted-text); font-size: var(--sc-small); animation: sc-fade 0.2s ease-out; }',
    // The closing call.
    '.sc-final { display: grid; gap: var(--space-3); justify-items: center; padding-block: var(--space-6); padding-inline: var(--space-5); text-align: center; background: color-mix(in srgb, var(--color-primary) 10%, var(--color-background)); border: 1px solid color-mix(in srgb, var(--color-primary) 25%, var(--color-background)); border-radius: var(--radius-lg); }',
    '.sc-final p { margin: 0; color: var(--color-muted-text); }',
    '.sc-subscribe { display: flex; flex-wrap: wrap; justify-content: center; align-items: start; gap: var(--space-2); inline-size: 100%; max-inline-size: 30rem; }',
    '.sc-subscribe .sc-input { flex: 1 1 12rem; }',
    '.sc-final small { color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.sc-msg { display: inline-flex; align-items: center; gap: var(--space-1); font-size: var(--sc-small); font-weight: 700; }',
    '.sc-msg[data-tone="danger"] { color: var(--color-danger); }',
    '.sc-msg[data-tone="success"] { color: var(--color-success); }',
    '.sc-hide { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); }',
    // Fields (here and in the dialogs).
    '.sc-field { display: grid; gap: var(--space-1); text-align: start; }',
    '.sc-field label, .sc-field .sc-label { font-weight: 700; font-size: var(--sc-small); }',
    '.sc-input { inline-size: 100%; min-inline-size: 0; padding-block: var(--space-2); padding-inline: var(--space-3); font: inherit; color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-control-border); border-radius: var(--radius-md); transition: border-color var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease), box-shadow var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease); }',
    '.sc-input::placeholder { color: var(--color-muted-text); }',
    '.sc-input:focus { outline: none; border-color: var(--color-focus-ring); box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-focus-ring) 25%, transparent); }',
    '.sc-input[aria-invalid="true"] { border-color: var(--color-danger); }',
    '.sc-hint { color: var(--color-muted-text); font-size: var(--sc-small); }',
    // The footer.
    '.sc-foot { display: grid; gap: var(--space-5); grid-template-columns: repeat(auto-fit, minmax(min(9rem, 100%), 1fr)); padding-block-start: var(--space-5); border-block-start: 1px solid var(--color-border); font-size: var(--sc-small); }',
    '.sc-foot p { margin: 0; color: var(--color-muted-text); }',
    '.sc-foot ul { display: grid; gap: var(--space-1); margin: 0; padding: 0; list-style: none; color: var(--color-muted-text); }',
    '.sc-foot ul button:hover { color: var(--color-accent-text); text-decoration: underline; }',
    '.sc-foot strong { display: block; margin-block-end: var(--space-2); }',
    '.sc-footer { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: var(--space-2); padding-block-start: var(--space-3); border-block-start: 1px solid var(--color-border); font-size: var(--sc-small); color: var(--color-muted-text); }',
    '.sc-footer > div { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); }',
    '.sc-lang, .sc-up { display: inline-flex; align-items: center; gap: var(--space-1); padding-block: 2px; padding-inline: var(--space-2); border: 1px solid var(--color-border); border-radius: var(--radius-full); }',
    '.sc-lang:hover, .sc-up:hover { color: var(--color-on-surface); background: var(--color-surface); }',
    '.sc-up .hw-icon { transform: rotate(-90deg); }',
    '.scene[dir="rtl"] .sc-up .hw-icon[data-mirror="true"] { transform: rotate(90deg); }',
    // The layer: dialogs, the drawer, the cookie bar and the toast stay in the window.
    '.sc-overlay { display: grid; place-items: center; padding: var(--space-4); background: color-mix(in srgb, var(--color-neutral-950) 55%, transparent); animation: sc-fade 0.2s ease-out; }',
    '.sc-dialog { display: grid; grid-template-rows: auto minmax(0, 1fr); inline-size: min(28rem, 100%); max-block-size: 100%; overflow: hidden; color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-lg); box-shadow: var(--shadow-lg); animation: sc-rise 0.25s ease-out; }',
    '.sc-dialog[data-wide="true"] { inline-size: min(40rem, 100%); }',
    '.sc-dialog-head { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); padding-block: var(--space-3); padding-inline: var(--space-4); border-block-end: 1px solid var(--color-border); }',
    '.sc-dialog-head h2 { margin: 0; min-inline-size: 0; font-family: var(--font-heading); font-size: var(--sc-h3); overflow-wrap: anywhere; }',
    '.sc-close { display: grid; place-items: center; flex: none; inline-size: 2.2rem; block-size: 2.2rem; border-radius: var(--radius-full); color: var(--color-muted-text); }',
    '.sc-close:hover { color: var(--color-on-surface); background: var(--color-surface); }',
    '.sc-dialog-body { display: grid; grid-template-columns: minmax(0, 1fr); grid-auto-rows: max-content; align-content: start; gap: var(--space-4); padding: var(--space-4); overflow-y: auto; }',
    '.sc-dialog-body > p { margin: 0; color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.sc-dialog-body .hw-btn { inline-size: 100%; }',
    '.sc-choose { display: flex; flex-wrap: wrap; gap: var(--space-2); }',
    '.sc-choose > button { padding-block: var(--space-1); padding-inline: var(--space-3); border: 1px solid var(--color-control-border); border-radius: var(--radius-full); font-size: var(--sc-small); transition: background-color var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease); }',
    '.sc-choose > button:hover { background: var(--color-surface); }',
    '.sc-choose > button[aria-pressed="true"] { color: var(--color-on-primary); background: var(--color-primary); border-color: var(--color-primary); font-weight: 700; }',
    '.sc-sending { display: inline-flex; align-items: center; justify-content: center; gap: var(--space-2); padding-block: var(--space-2); color: var(--color-muted-text); font-weight: 700; }',
    '.sc-spinner { inline-size: 1.1em; block-size: 1.1em; border: 2px solid var(--color-border); border-block-start-color: var(--color-primary); border-radius: 50%; animation: sc-spin 0.8s linear infinite; }',
    '.sc-done { display: grid; justify-items: center; gap: var(--space-3); padding-block: var(--space-3); text-align: center; animation: sc-rise 0.3s ease-out; }',
    '.sc-done > .hw-icon { inline-size: 3rem; block-size: 3rem; padding: 0.6rem; color: var(--color-on-primary); background: var(--color-success); border-radius: var(--radius-full); }',
    '.sc-done h3 { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h3); overflow-wrap: anywhere; }',
    '.sc-done p { margin: 0; color: var(--color-muted-text); font-size: var(--sc-small); overflow-wrap: anywhere; }',
    // The video player.
    '.sc-player { position: relative; display: grid; place-items: center; aspect-ratio: 16 / 9; overflow: hidden; border-radius: var(--radius-md); background: linear-gradient(135deg, var(--color-primary), var(--color-secondary)); color: var(--color-on-primary); }',
    '.sc-big { display: grid; place-items: center; inline-size: 3.6rem; block-size: 3.6rem; border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-on-primary) 25%, transparent); transition: transform var(--motion-duration-fast, 0.15s) var(--motion-ease-standard, ease); }',
    '.sc-big:hover { transform: scale(1.06); }',
    '.sc-big .hw-icon { inline-size: 1.6rem; block-size: 1.6rem; }',
    '.sc-player p { position: absolute; inset-block-end: var(--space-2); inset-inline-start: var(--space-3); margin: 0; font-weight: 700; font-size: var(--sc-small); }',
    '.sc-controls { display: flex; align-items: center; gap: var(--space-3); }',
    '.sc-controls .sc-bar { flex: 1; block-size: 0.4rem; }',
    '.sc-time { font-family: var(--font-numerals); font-size: var(--sc-small); color: var(--color-muted-text); font-variant-numeric: tabular-nums; }',
    '.sc-pause { display: inline-flex; gap: 3px; }',
    '.sc-pause > span { inline-size: 4px; block-size: 0.9em; border-radius: 1px; background: currentColor; }',
    '.sc-chapters { display: flex; flex-wrap: wrap; gap: var(--space-2); margin: 0; padding: 0; list-style: none; font-size: var(--sc-small); }',
    '.sc-chapters > li { padding-block: 2px; padding-inline: var(--space-2); border-radius: var(--radius-sm); background: var(--color-surface); color: var(--color-muted-text); }',
    '.sc-chapters > li[data-on="true"] { color: var(--color-accent-text); font-weight: 700; }',
    // The drawer.
    '.sc-overlay[data-kind="drawer"] { place-items: stretch start; padding: 0; }',
    '.sc-drawer { display: grid; grid-auto-rows: max-content; align-content: start; gap: var(--space-1); inline-size: min(18rem, 86%); block-size: 100%; padding: var(--space-3); overflow-y: auto; background: var(--color-background); box-shadow: var(--shadow-lg); animation: sc-in-ltr 0.25s ease-out; }',
    '.scene[dir="rtl"] .sc-drawer { animation-name: sc-in-rtl; }',
    '.sc-drawer .sc-dialog-head { padding-inline: var(--space-1); margin-block-end: var(--space-2); border: 0; }',
    '.sc-drawer > button:not(.hw-btn) { padding-block: var(--space-2); padding-inline: var(--space-3); border-radius: var(--radius-md); font-weight: 700; text-align: start; }',
    '.sc-drawer > button:not(.hw-btn):hover, .sc-drawer > button[aria-current="true"] { background: var(--color-surface); }',
    '.sc-drawer .hw-btn { margin-block-start: var(--space-3); }',
    // The cookie bar and the toast.
    '.sc-bottom { display: grid; align-content: end; justify-items: center; gap: var(--space-2); padding: var(--space-3); pointer-events: none; }',
    '.sc-bottom > * { pointer-events: auto; }',
    '.sc-cookie { display: grid; grid-auto-rows: max-content; gap: var(--space-3); inline-size: min(40rem, 100%); max-block-size: calc(var(--sc-view) - 2 * var(--space-3)); overflow-y: auto; padding: var(--space-4); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-lg); box-shadow: var(--shadow-lg); font-size: var(--sc-small); animation: sc-rise 0.3s ease-out; }',
    '.sc-cookie p { margin: 0; }',
    '.sc-cookie-keys { display: flex; flex-wrap: wrap; gap: var(--space-2); }',
    '.sc-kind { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); padding-block: var(--space-2); border-block-start: 1px solid var(--color-border); }',
    '.sc-kind > span { display: grid; }',
    '.sc-kind small { color: var(--color-muted-text); }',
    '.sc-switch { position: relative; flex: none; inline-size: 2.6em; block-size: 1.5em; border-radius: var(--radius-full); background: var(--color-control-border); transition: background-color var(--motion-duration-base, 0.2s) var(--motion-ease-standard, ease); }',
    '.sc-switch::after { content: ""; position: absolute; inset-block-start: 0.2em; inset-inline-start: 0.2em; inline-size: 1.1em; block-size: 1.1em; border-radius: 50%; background: var(--color-background); box-shadow: var(--shadow-sm); transition: inset-inline-start var(--motion-duration-base, 0.2s) var(--motion-ease-standard, ease); }',
    '.sc-switch[aria-checked="true"] { background: var(--color-primary); }',
    '.sc-switch[aria-checked="true"]::after { inset-inline-start: calc(100% - 1.3em); }',
    '.sc-switch:disabled { opacity: 0.6; }',
    '.sc-toast { display: flex; align-items: center; gap: var(--space-2); max-inline-size: 100%; padding-block: var(--space-2); padding-inline: var(--space-3); color: var(--color-background); background: var(--color-on-surface); border-radius: var(--radius-md); box-shadow: var(--shadow-lg); font-size: var(--sc-small); animation: sc-rise 0.25s ease-out; }',
    '@container (min-width: 48rem) { .sc-hero-wrap { grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr); } }',
    // A narrow preview: the links fold into the menu key, as a phone page does.
    '@container (max-width: 44rem) {',
    '  .sc-links, .sc-login { display: none; }',
    '  .sc-menu { display: inline-grid; }',
    '}',
    '@container (max-width: 34rem) {',
    '  .sc-top { padding-inline: var(--space-3); }',
    '  .sc-page { padding-inline: var(--space-3); gap: var(--space-6); }',
    '  .sc-nav-end .hw-btn { display: none; }',
    '  .sc-plan, .sc-quote, .sc-final, .sc-stats { padding-inline: var(--space-3); }',
    '  .sc-stats { grid-template-columns: minmax(0, 1fr); }',
    '  .sc-stats strong, .sc-price strong { font-size: var(--sc-h2); }',
    '  .sc-announce { padding-inline-end: var(--space-6); }',
    '  .sc-overlay { padding: var(--space-2); }',
    '  .sc-dialog-body { padding: var(--space-3); }',
    '}'
  ].join('\n');

  // The watch for the first scroll of the example on screen (one at a time: each drawing starts a new one).
  var watcher = null;

  function render(ctx) {
    var T = TEXT[ctx.lang] || TEXT.ar;
    var S = ctx.state;
    var el = ctx.el;
    var P = T.pricing;
    var root = el('div', 'sc-landing');

    function fill(text, values) {
      return text.replace(/\{([a-z]+)\}/g, function (all, k) {
        return Object.prototype.hasOwnProperty.call(values, k) ? values[k] : all;
      });
    }
    function key(node, k) {
      node.setAttribute('data-k', k);
      return node;
    }
    function b(cls, label, k, onClick) {
      var n = el('button', 'sc-b' + (cls ? ' ' + cls : ''), label);
      n.type = 'button';
      if (k) key(n, k);
      if (onClick) n.addEventListener('click', onClick);
      return n;
    }
    function iconKey(cls, meaning, label, k, onClick) {
      var n = b(cls, null, k, onClick);
      n.setAttribute('aria-label', label);
      n.appendChild(ctx.icon(meaning));
      return n;
    }
    function recipe(label, k, onClick) {
      var n = ctx.button(label);
      if (k) key(n, k);
      if (onClick) n.addEventListener('click', onClick);
      return n;
    }
    function avatar(letter) {
      return el('span', 'sc-avatar', letter);
    }
    function bar(share) {
      var n = el('span', 'sc-bar');
      var f = el('span');
      f.style.inlineSize = Math.round(share * 100) + '%';
      n.appendChild(f);
      return n;
    }
    function brand() {
      var n = el('span', 'sc-brand');
      n.appendChild(el('span', 'sc-mark'));
      n.appendChild(el('span', 'sc-logo', ctx.brand));
      return n;
    }
    function head(kicker, title) {
      var h = el('div', 'sc-head');
      if (kicker) h.appendChild(el('span', 'sc-kicker', kicker));
      h.appendChild(el('h2', null, title));
      return h;
    }
    function section(name) {
      var s = el('section', 'sc-section');
      s.setAttribute('data-section', name);
      var a = el('span', 'sc-anchor');
      a.setAttribute('data-anchor', name);
      s.appendChild(a);
      return s;
    }
    function rootOf(ev) {
      return ev && ev.currentTarget && ev.currentTarget.getRootNode ? ev.currentTarget.getRootNode() : null;
    }
    function focusKey(shadow, k) {
      var n = k && shadow && shadow.querySelector ? shadow.querySelector('[data-k="' + k + '"]') : null;
      if (n) n.focus({ preventScroll: true });
    }
    function toast(text) {
      ctx.set(function (s) {
        s.toast = text;
        s.toastId += 1;
      });
      var id = S.toastId;
      ctx.later(2600, function (s) {
        if (s.toastId === id) s.toast = null;
      });
    }
    function price(n) {
      return S.yearly ? Math.round(n * 0.8) : n;
    }

    // Opening and closing the dialogs and the drawer: the focus goes in, and back to the key that opened them.
    function opening(ev, patch) {
      var shadow = rootOf(ev);
      var opener = ev.currentTarget.getAttribute('data-k');
      ctx.set(function (s) {
        patch(s);
        s.opener = opener;
      });
      var first = shadow && shadow.querySelector ? shadow.querySelector('.sc-layer [data-first]') : null;
      if (first) first.focus({ preventScroll: true });
    }
    function closing(shadow, patch) {
      var opener = S.opener;
      ctx.set(function (s) {
        s.dialog = null;
        s.drawer = false;
        s.playing = false;
        if (patch) patch(s);
      });
      focusKey(shadow, opener);
    }
    function goTo(i, ev) {
      var shadow = rootOf(ev);
      var fromDrawer = S.drawer;
      ctx.set({ nav: i, drawer: false });
      ctx.reveal('[data-anchor="' + SECTIONS[i] + '"]');
      if (fromDrawer) focusKey(shadow, 'menu');
    }
    function signup(plan) {
      return function (ev) {
        opening(ev, function (s) {
          if (s.su.phase === 'done') s.su = freshSignup(plan);
          s.dialog = 'signup';
          s.drawer = false;
          s.su.plan = plan;
          s.su.phase = 'form';
          s.su.errors = [false, false, false];
        });
      };
    }
    function send(ev) {
      var su = S.su;
      var errors = [!su.name.trim(), !EMAIL.test(su.email.trim()), su.password.length < 8];
      var shadow = rootOf(ev);
      if (errors.indexOf(true) !== -1) {
        ctx.set(function (s) {
          s.su.errors = errors;
        });
        focusKey(shadow, 'su-' + ['name', 'email', 'password'][errors.indexOf(true)]);
        return;
      }
      ctx.set(function (s) {
        s.su.errors = [false, false, false];
        s.su.phase = 'sending';
      });
      ctx.later(900, function (s) {
        if (s.su.phase === 'sending') s.su.phase = 'done';
      });
    }
    function playTick(token) {
      ctx.later(450, function (s) {
        if (s.dialog !== 'video' || !s.playing || s.tick !== token) return;
        s.at = Math.min(1, s.at + 0.03);
        if (s.at >= 1) s.playing = false;
        else playTick(token);
      });
    }
    function togglePlay() {
      ctx.set(function (s) {
        s.playing = !s.playing;
        if (s.playing && s.at >= 1) s.at = 0;
        s.tick += 1;
      });
      if (S.playing) playTick(S.tick);
    }

    // The announcement bar.
    if (S.announce) {
      var announce = el('div', 'sc-announce');
      announce.appendChild(el('b', null, T.announce[0]));
      announce.appendChild(el('span', null, T.announce[1]));
      announce.appendChild(
        b('sc-more', T.announce[2], 'more', function (ev) {
          goTo(1, ev);
        })
      );
      announce.appendChild(
        iconKey('sc-x', 'close', T.announce[3], 'announce-x', function (ev) {
          var shadow = rootOf(ev);
          ctx.set({ announce: false });
          focusKey(shadow, 'nav-0');
        })
      );
      root.appendChild(announce);
    }

    // The header.
    var top = el('div', 'sc-top');
    var nav = el('header', 'sc-nav');
    nav.appendChild(brand());
    var links = el('nav', 'sc-links');
    T.nav.forEach(function (label, i) {
      var a = b('sc-link-key', label, 'nav-' + i, function (ev) {
        goTo(i, ev);
      });
      if (S.nav === i) a.setAttribute('aria-current', 'true');
      links.appendChild(a);
    });
    nav.appendChild(links);
    var end = el('div', 'sc-nav-end');
    end.appendChild(b('sc-login', T.login, 'login', signup(0)));
    end.appendChild(recipe(T.cta, 'cta', signup(1)));
    var menu = iconKey('sc-menu', 'menu', T.menu[0], 'menu', function (ev) {
      opening(ev, function (s) {
        s.drawer = true;
      });
    });
    menu.setAttribute('aria-expanded', String(S.drawer));
    end.appendChild(menu);
    nav.appendChild(end);
    top.appendChild(nav);
    root.appendChild(top);

    var page = el('div', 'sc-page');

    // The hero.
    var heroWrap = el('div', 'sc-hero-wrap');
    var hero = el('section', 'sc-hero');
    var badge = el('span', 'sc-badge');
    badge.appendChild(el('b', null, T.badge));
    badge.appendChild(el('span', null, T.badgeText));
    hero.appendChild(badge);
    hero.appendChild(el('h1', null, T.title));
    hero.appendChild(el('p', 'sc-lead', T.lead));
    var points = el('ul', 'sc-points');
    T.points.forEach(function (p) {
      var li = el('li');
      li.appendChild(ctx.icon('check'));
      li.appendChild(el('span', null, p));
      points.appendChild(li);
    });
    hero.appendChild(points);
    var actions = el('div', 'sc-actions');
    actions.appendChild(recipe(T.primary, 'hero', signup(0)));
    var watch = b('sc-link', null, 'watch', function (ev) {
      opening(ev, function (s) {
        s.dialog = 'video';
      });
    });
    watch.setAttribute('data-next', 'true');
    watch.appendChild(el('span', null, T.secondary));
    watch.appendChild(ctx.icon('arrow'));
    actions.appendChild(watch);
    hero.appendChild(actions);
    var proof = el('div', 'sc-proof');
    var people = el('span', 'sc-people');
    T.proof.people.forEach(function (p) {
      people.appendChild(avatar(p));
    });
    proof.appendChild(people);
    var teams = el('span');
    teams.appendChild(el('strong', null, '+' + ctx.num(T.proof.teams)));
    teams.appendChild(document.createTextNode(' ' + T.proof.text));
    proof.appendChild(teams);
    var rating = el('span');
    rating.appendChild(el('strong', null, ctx.num(T.proof.rating, { minimumFractionDigits: 1 })));
    rating.appendChild(document.createTextNode(' ' + T.proof.of));
    proof.appendChild(rating);
    hero.appendChild(proof);
    heroWrap.appendChild(hero);

    var mock = el('div', 'sc-mock');
    var mh = el('div', 'sc-mock-head');
    mh.appendChild(el('strong', null, T.mock.title));
    var onTime = el('span', 'sc-tag', T.mock.tag);
    onTime.setAttribute('data-tone', 'success');
    mh.appendChild(onTime);
    mock.appendChild(mh);
    T.mock.items.forEach(function (it) {
      var task = el('div', 'sc-task');
      var row = el('div', 'sc-task-row');
      row.appendChild(el('span', null, it[0]));
      row.appendChild(el('span', null, ctx.num(it[1], { style: 'percent' })));
      task.appendChild(row);
      task.appendChild(bar(it[1]));
      mock.appendChild(task);
    });
    var mf = el('div', 'sc-mock-foot');
    var few = el('span', 'sc-people');
    T.proof.people.slice(0, 3).forEach(function (p) {
      few.appendChild(avatar(p));
    });
    mf.appendChild(few);
    mf.appendChild(el('span', null, T.mock.foot));
    mock.appendChild(mf);
    heroWrap.appendChild(mock);
    page.appendChild(heroWrap);

    var logos = el('div', 'sc-logos');
    logos.appendChild(el('span', null, T.logosTitle));
    var names = el('div');
    T.logos.forEach(function (n) {
      names.appendChild(el('span', null, n));
    });
    logos.appendChild(names);
    page.appendChild(logos);

    // Features.
    var features = section('features');
    features.appendChild(head(T.featuresKicker, T.featuresTitle));
    var cards = el('div', 'sc-cards');
    T.cards.forEach(function (c) {
      cards.appendChild(ctx.card(c[0], c[1]));
    });
    features.appendChild(cards);
    page.appendChild(features);

    var stats = el('div', 'sc-stats');
    T.stats.forEach(function (s) {
      var box = el('div');
      var value =
        s[1] === 'percent'
          ? ctx.num(s[0], { style: 'percent' })
          : s[1] === 'count'
            ? '+' + ctx.num(s[0])
            : ctx.num(s[0], { minimumFractionDigits: 1 });
      box.appendChild(el('strong', null, value));
      box.appendChild(el('span', null, s[2]));
      stats.appendChild(box);
    });
    page.appendChild(stats);

    var steps = el('section', 'sc-section');
    steps.appendChild(head('', T.stepsTitle));
    var list = el('ol', 'sc-steps');
    T.steps.forEach(function (s, i) {
      var li = el('li');
      li.appendChild(el('span', 'sc-num', ctx.num(i + 1)));
      li.appendChild(el('strong', null, s[0]));
      li.appendChild(el('p', null, s[1]));
      list.appendChild(li);
    });
    steps.appendChild(list);
    page.appendChild(steps);

    // The quotes slider.
    var customers = section('customers');
    customers.appendChild(head(T.quotesKicker, T.quotesTitle));
    var count = T.quotes.length;
    var q = T.quotes[S.quote] || T.quotes[0];
    var quote = el('figure', 'sc-quote');
    quote.setAttribute('aria-live', 'polite');
    quote.setAttribute('aria-label', fill(T.slider[2], { n: ctx.num(S.quote + 1), total: ctx.num(count) }));
    quote.appendChild(el('blockquote', null, q[0]));
    var person = el('figcaption', 'sc-person');
    person.appendChild(avatar(q[3]));
    var who = el('span');
    who.appendChild(el('strong', null, q[1]));
    who.appendChild(el('small', null, q[2]));
    person.appendChild(who);
    quote.appendChild(person);
    customers.appendChild(quote);
    var slider = el('div', 'sc-slider');
    function moveQuote(d) {
      ctx.set(function (s) {
        s.quote = (s.quote + d + count) % count;
      });
    }
    slider.appendChild(
      iconKey('sc-round sc-back', 'arrow', T.slider[0], 'quote-prev', function () {
        moveQuote(-1);
      })
    );
    var dots = el('div', 'sc-dots');
    T.quotes.forEach(function (x, i) {
      var d = b('sc-dot', null, 'quote-' + i, function () {
        ctx.set({ quote: i });
      });
      d.setAttribute('aria-label', fill(T.slider[2], { n: ctx.num(i + 1), total: ctx.num(count) }));
      if (i === S.quote) d.setAttribute('aria-current', 'true');
      dots.appendChild(d);
    });
    slider.appendChild(dots);
    slider.appendChild(
      iconKey('sc-round', 'arrow', T.slider[1], 'quote-next', function () {
        moveQuote(1);
      })
    );
    customers.appendChild(slider);
    page.appendChild(customers);

    // The prices.
    var pricing = section('pricing');
    pricing.appendChild(head(P.kicker, P.title));
    var period = el('div', 'sc-period');
    var seg = el('div', 'sc-seg');
    seg.setAttribute('role', 'group');
    seg.setAttribute('aria-label', P.kicker);
    P.periods.forEach(function (p, i) {
      var s = b(null, p, 'period-' + i, function () {
        ctx.set({ yearly: i === 1 });
      });
      s.setAttribute('aria-pressed', String(S.yearly === (i === 1)));
      seg.appendChild(s);
    });
    period.appendChild(seg);
    var save = el('span', 'sc-tag', P.save);
    save.setAttribute('data-tone', 'success');
    period.appendChild(save);
    pricing.appendChild(period);
    var plans = el('div', 'sc-plans');
    P.plans.forEach(function (p, n) {
      var plan = el('div', 'sc-plan');
      plan.setAttribute('data-plan', String(n));
      if (p[5]) {
        plan.setAttribute('data-featured', 'true');
        var pop = el('span', 'sc-tag', P.popular);
        pop.setAttribute('data-tone', 'accent');
        plan.appendChild(pop);
      }
      plan.appendChild(el('h3', null, p[0]));
      plan.appendChild(el('p', null, p[2]));
      var pr = el('div', 'sc-price');
      var now = el('strong');
      now.appendChild(ctx.money(price(p[1])));
      pr.appendChild(now);
      if (S.yearly && p[1]) {
        var old = el('span', 'sc-old');
        old.appendChild(ctx.money(p[1]));
        pr.appendChild(old);
      }
      pr.appendChild(el('span', null, P.unit));
      plan.appendChild(pr);
      if (p[1]) plan.appendChild(el('span', 'sc-billed', S.yearly ? P.yearly : P.monthly));
      var ul = el('ul');
      p[3].forEach(function (f) {
        var li = el('li');
        li.appendChild(ctx.icon('check'));
        li.appendChild(el('span', null, f));
        ul.appendChild(li);
      });
      plan.appendChild(ul);
      plan.appendChild(p[5] ? recipe(p[4], 'plan-' + n, signup(n)) : b('sc-alt', p[4], 'plan-' + n, signup(n)));
      plans.appendChild(plan);
    });
    pricing.appendChild(plans);
    page.appendChild(pricing);

    // The questions.
    var faq = section('faq');
    faq.appendChild(head('', T.faqTitle));
    var qs = el('div', 'sc-faq');
    T.faq.forEach(function (item, i) {
      var open = !!S.faq[i];
      var box = el('div', 'sc-q');
      box.setAttribute('data-open', String(open));
      var h = el('h3');
      var k = b('sc-q-head', null, 'faq-' + i, function () {
        ctx.set(function (s) {
          s.faq = s.faq.slice();
          s.faq[i] = !s.faq[i];
        });
      });
      k.setAttribute('aria-expanded', String(open));
      k.setAttribute('aria-controls', 'sc-faq-' + i);
      k.appendChild(el('span', null, item[0]));
      k.appendChild(ctx.icon(open ? 'close' : 'plus'));
      h.appendChild(k);
      box.appendChild(h);
      var a = el('p', null, item[1]);
      a.id = 'sc-faq-' + i;
      a.hidden = !open;
      box.appendChild(a);
      qs.appendChild(box);
    });
    faq.appendChild(qs);
    page.appendChild(faq);

    // The closing call.
    var F = T.final;
    var final = el('section', 'sc-final');
    final.appendChild(el('h2', null, F.title));
    final.appendChild(el('p', null, F.lead));
    var sub = el('div', 'sc-subscribe');
    var label = el('label', 'sc-hide', F.label);
    label.setAttribute('for', 'sc-sub-email');
    sub.appendChild(label);
    var email = el('input', 'sc-input');
    email.id = 'sc-sub-email';
    email.type = 'email';
    email.dir = 'ltr';
    email.placeholder = F.placeholder;
    email.setAttribute('autocomplete', 'email');
    email.value = S.sub.email;
    key(email, 'sub-email');
    if (S.sub.status === 'empty' || S.sub.status === 'invalid') {
      email.setAttribute('aria-invalid', 'true');
      email.setAttribute('aria-describedby', 'sc-sub-msg');
    }
    function submitSub() {
      var v = email.value.trim();
      ctx.set(function (s) {
        s.sub = { email: v, status: !v ? 'empty' : EMAIL.test(v) ? 'done' : 'invalid' };
      });
    }
    email.addEventListener('input', function () {
      ctx.keep(function (s) {
        s.sub.email = email.value;
      });
    });
    email.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') submitSub();
    });
    sub.appendChild(email);
    sub.appendChild(recipe(F.button, 'sub-send', submitSub));
    final.appendChild(sub);
    if (S.sub.status) {
      var msg = el('span', 'sc-msg');
      msg.id = 'sc-sub-msg';
      msg.setAttribute('role', S.sub.status === 'done' ? 'status' : 'alert');
      msg.setAttribute('data-tone', S.sub.status === 'done' ? 'success' : 'danger');
      msg.appendChild(ctx.icon(S.sub.status === 'done' ? 'check' : 'close'));
      msg.appendChild(el('span', null, F[S.sub.status]));
      final.appendChild(msg);
    }
    final.appendChild(el('small', null, F.note));
    page.appendChild(final);

    // The footer.
    var foot = el('div', 'sc-foot');
    var about = el('div');
    about.appendChild(brand());
    about.appendChild(el('p', null, T.about));
    foot.appendChild(about);
    T.columns.forEach(function (c, ci) {
      var col = el('div');
      col.appendChild(el('strong', null, c[0]));
      var ul = el('ul');
      c[1].forEach(function (x, xi) {
        var li = el('li');
        // The product links go to their sections; the others are sample links.
        li.appendChild(
          b(null, x, 'foot-' + ci + '-' + xi, function (ev) {
            if (ci === 0 && xi < 2) goTo(xi, ev);
          })
        );
        ul.appendChild(li);
      });
      col.appendChild(ul);
      foot.appendChild(col);
    });
    page.appendChild(foot);

    var footer = el('footer', 'sc-footer');
    footer.appendChild(el('span', null, T.footer));
    var tools = el('div');
    var lang = b('sc-lang', null, 'lang', null);
    lang.appendChild(el('span', null, T.language));
    lang.appendChild(ctx.icon('chevron'));
    tools.appendChild(lang);
    var up = b('sc-up', null, 'up', function () {
      ctx.set({ nav: -1 });
      ctx.reveal(0);
    });
    up.appendChild(el('span', null, T.top));
    up.appendChild(ctx.icon('arrow'));
    tools.appendChild(up);
    footer.appendChild(tools);
    page.appendChild(footer);

    root.appendChild(page);

    // ---------- The layer: the drawer, the dialogs, the cookie bar, the toast ----------

    function overlay(kind) {
      var o = el('div', 'sc-overlay');
      o.setAttribute('data-kind', kind);
      o.addEventListener('click', function (e) {
        if (e.target === o) closing(o.getRootNode());
      });
      return o;
    }
    function dialogBox(cls, title, name, closeLabel) {
      var d = el('div', cls);
      d.setAttribute('role', 'dialog');
      d.setAttribute('aria-modal', 'true');
      d.setAttribute('aria-labelledby', 'sc-dlg-' + name);
      var hd = el('div', 'sc-dialog-head');
      var h = el('h2', null, title);
      h.id = 'sc-dlg-' + name;
      hd.appendChild(h);
      hd.appendChild(
        iconKey('sc-close', 'close', closeLabel, 'close-' + name, function (ev) {
          closing(rootOf(ev));
        })
      );
      d.appendChild(hd);
      return d;
    }

    if (S.drawer) {
      var dw = overlay('drawer');
      var drawer = dialogBox('sc-drawer', ctx.brand, 'drawer', T.menu[1]);
      T.nav.forEach(function (label, i) {
        var k = b(null, label, 'drawer-' + i, function (ev) {
          goTo(i, ev);
        });
        if (i === 0) k.setAttribute('data-first', 'true');
        if (S.nav === i) k.setAttribute('aria-current', 'true');
        drawer.appendChild(k);
      });
      drawer.appendChild(b(null, T.login, 'drawer-login', signup(0)));
      drawer.appendChild(recipe(T.cta, 'drawer-cta', signup(1)));
      dw.appendChild(drawer);
      ctx.layer.appendChild(dw);
    }

    if (S.dialog === 'video') {
      var V = T.video;
      var chapter = Math.min(V.chapters.length - 1, Math.floor(S.at * V.chapters.length));
      var vo = overlay('dialog');
      var vd = dialogBox('sc-dialog', V.title, 'video', V.close);
      vd.setAttribute('data-wide', 'true');
      var vb = el('div', 'sc-dialog-body');
      vb.setAttribute('data-scroll', 'video');
      var player = el('div', 'sc-player');
      var big = b('sc-big', null, 'video-big', togglePlay);
      big.setAttribute('aria-label', S.playing ? V.pause : V.play);
      big.setAttribute('data-first', 'true');
      if (S.playing) {
        var pz = el('span', 'sc-pause');
        pz.appendChild(el('span'));
        pz.appendChild(el('span'));
        big.appendChild(pz);
      } else big.appendChild(ctx.icon('play'));
      player.appendChild(big);
      player.appendChild(el('p', null, V.chapters[chapter]));
      vb.appendChild(player);
      var controls = el('div', 'sc-controls');
      var pp = b('sc-round', null, 'video-play', togglePlay);
      pp.setAttribute('aria-label', S.playing ? V.pause : V.play);
      pp.setAttribute('aria-pressed', String(S.playing));
      if (S.playing) {
        var pz2 = el('span', 'sc-pause');
        pz2.appendChild(el('span'));
        pz2.appendChild(el('span'));
        pp.appendChild(pz2);
      } else pp.appendChild(ctx.icon('play'));
      controls.appendChild(pp);
      var progress = bar(S.at);
      progress.setAttribute('role', 'progressbar');
      progress.setAttribute('aria-valuemin', '0');
      progress.setAttribute('aria-valuemax', '100');
      progress.setAttribute('aria-valuenow', String(Math.round(S.at * 100)));
      progress.setAttribute('aria-label', V.title);
      controls.appendChild(progress);
      var clock = function (n) {
        return ctx.num(Math.floor(n / 60)) + ':' + ctx.num(n % 60, { minimumIntegerDigits: 2 });
      };
      var time = el('span', 'sc-time', clock(Math.round(S.at * V.length)) + ' / ' + clock(V.length));
      time.dir = 'ltr';
      controls.appendChild(time);
      vb.appendChild(controls);
      var chapters = el('ol', 'sc-chapters');
      V.chapters.forEach(function (c, i) {
        var li = el('li', null, ctx.num(i + 1) + '. ' + c);
        if (i === chapter) li.setAttribute('data-on', 'true');
        chapters.appendChild(li);
      });
      vb.appendChild(chapters);
      vd.appendChild(vb);
      vo.appendChild(vd);
      ctx.layer.appendChild(vo);
    }

    if (S.dialog === 'signup') {
      var U = T.signup;
      var su = S.su;
      var so = overlay('dialog');
      var sd = dialogBox('sc-dialog', U.title, 'signup', U.close);
      var sb = el('div', 'sc-dialog-body');
      sb.setAttribute('data-scroll', 'signup');
      if (su.phase === 'done') {
        var done = el('div', 'sc-done');
        done.setAttribute('role', 'status');
        done.appendChild(ctx.icon('check'));
        done.appendChild(el('h3', null, fill(U.doneTitle, { name: su.name.trim() })));
        var dp = el('p');
        var parts = fill(U.doneText, { plan: P.plans[su.plan][0] }).split('{email}');
        dp.appendChild(document.createTextNode(parts[0]));
        dp.appendChild(el('bdi', null, su.email.trim()));
        dp.appendChild(document.createTextNode(parts[1] || ''));
        done.appendChild(dp);
        var go = recipe(U.doneAction, 'su-done', function (ev) {
          closing(rootOf(ev));
        });
        go.setAttribute('data-first', 'true');
        done.appendChild(go);
        sb.appendChild(done);
      } else {
        var busy = su.phase === 'sending';
        sb.appendChild(el('p', null, U.lead));
        [
          ['name', U.name, 'text', 'name'],
          ['email', U.email, 'email', 'email'],
          ['password', U.password, 'password', 'new-password']
        ].forEach(function (f, i) {
          var box = el('div', 'sc-field');
          var l = el('label', null, f[1]);
          l.setAttribute('for', 'sc-su-' + f[0]);
          box.appendChild(l);
          var inp = el('input', 'sc-input');
          inp.id = 'sc-su-' + f[0];
          inp.type = f[2];
          inp.setAttribute('autocomplete', f[3]);
          if (f[0] === 'email') inp.dir = 'ltr';
          inp.value = su[f[0]];
          inp.disabled = busy;
          key(inp, 'su-' + f[0]);
          if (i === 0) inp.setAttribute('data-first', 'true');
          inp.addEventListener('input', function () {
            ctx.keep(function (s) {
              s.su[f[0]] = inp.value;
            });
          });
          inp.addEventListener('keydown', function (e) {
            if (e.key === 'Enter') send(e);
          });
          box.appendChild(inp);
          if (su.errors[i]) {
            inp.setAttribute('aria-invalid', 'true');
            inp.setAttribute('aria-describedby', 'sc-su-err-' + i);
            var err = el('span', 'sc-msg', U.errors[i]);
            err.id = 'sc-su-err-' + i;
            err.setAttribute('data-tone', 'danger');
            box.appendChild(err);
          } else if (f[0] === 'password') {
            box.appendChild(el('span', 'sc-hint', U.hint));
          }
          sb.appendChild(box);
        });
        var planBox = el('div', 'sc-field');
        var pl = el('span', 'sc-label', U.plan);
        pl.id = 'sc-su-plan';
        planBox.appendChild(pl);
        var choose = el('div', 'sc-choose');
        choose.setAttribute('role', 'group');
        choose.setAttribute('aria-labelledby', 'sc-su-plan');
        P.plans.forEach(function (p, n) {
          var c = b(null, p[0], 'su-plan-' + n, function () {
            ctx.set(function (s) {
              s.su.plan = n;
            });
          });
          c.setAttribute('aria-pressed', String(su.plan === n));
          c.disabled = busy;
          choose.appendChild(c);
        });
        planBox.appendChild(choose);
        sb.appendChild(planBox);
        if (busy) {
          var wait = el('div', 'sc-sending');
          wait.setAttribute('role', 'status');
          wait.appendChild(el('span', 'sc-spinner'));
          wait.appendChild(el('span', null, U.sending));
          sb.appendChild(wait);
        } else {
          sb.appendChild(recipe(U.submit, 'su-send', send));
        }
        sb.appendChild(el('p', null, U.terms));
      }
      sd.appendChild(sb);
      so.appendChild(sd);
      ctx.layer.appendChild(so);
    }

    // The cookie bar (only where the example can be used: not on the library review page) and the toast.
    // It waits until the visitor scrolls a little (a browser without IntersectionObserver shows it at once).
    if (watcher) watcher.disconnect();
    watcher = null;
    var waiting = S.cookie === 'wait' && typeof IntersectionObserver === 'function';
    if (ctx.live && waiting) {
      var mark = el('span', 'sc-watch');
      mark.setAttribute('aria-hidden', 'true');
      root.appendChild(mark);
      var seen = new IntersectionObserver(function (entries) {
        if (
          !mark.isConnected ||
          !entries.some(function (e) {
            return e.isIntersecting;
          })
        )
          return;
        seen.disconnect();
        ctx.set(function (s) {
          if (s.cookie === 'wait') s.cookie = 'ask';
        });
      });
      seen.observe(mark);
      watcher = seen;
    }
    var bottom = el('div', 'sc-bottom');
    // It waits under an open dialog or drawer, as on a real site.
    if (ctx.live && !waiting && S.cookie !== 'done' && !S.dialog && !S.drawer) {
      var C = T.cookie;
      var cb = el('div', 'sc-cookie');
      cb.setAttribute('role', 'region');
      cb.setAttribute('aria-label', C.label);
      cb.setAttribute('data-scroll', 'cookie');
      cb.appendChild(el('p', null, C.text));
      var answer = function (kinds, ev) {
        var shadow = rootOf(ev);
        ctx.set({ cookie: 'done', cookieKinds: kinds });
        toast(C.saved);
        focusKey(shadow, 'nav-0');
      };
      if (S.cookie === 'custom') {
        C.kinds.forEach(function (k, i) {
          var row = el('div', 'sc-kind');
          var tx = el('span');
          var nm = el('strong', null, k[0]);
          nm.id = 'sc-kind-' + i;
          tx.appendChild(nm);
          tx.appendChild(el('small', null, k[1]));
          row.appendChild(tx);
          var sw = b('sc-switch', null, 'kind-' + i, function () {
            ctx.set(function (s) {
              s.cookieKinds = s.cookieKinds.slice();
              s.cookieKinds[i] = !s.cookieKinds[i];
            });
          });
          sw.setAttribute('role', 'switch');
          sw.setAttribute('aria-checked', String(!!S.cookieKinds[i]));
          sw.setAttribute('aria-labelledby', 'sc-kind-' + i);
          sw.disabled = k[2];
          row.appendChild(sw);
          cb.appendChild(row);
        });
      }
      var ck = el('div', 'sc-cookie-keys');
      ck.appendChild(
        recipe(C.accept, 'cookie-accept', function (ev) {
          answer([true, true, true], ev);
        })
      );
      if (S.cookie === 'custom') {
        ck.appendChild(
          b('sc-alt', C.save, 'cookie-save', function (ev) {
            answer(S.cookieKinds.slice(), ev);
          })
        );
      } else {
        ck.appendChild(
          b('sc-alt', C.decline, 'cookie-decline', function (ev) {
            answer([true, false, false], ev);
          })
        );
        ck.appendChild(
          b('sc-alt', C.custom, 'cookie-custom', function () {
            ctx.set({ cookie: 'custom' });
          })
        );
      }
      cb.appendChild(ck);
      bottom.appendChild(cb);
    }
    if (S.toast) {
      var tt = el('div', 'sc-toast');
      tt.setAttribute('role', 'status');
      tt.appendChild(ctx.icon('check'));
      tt.appendChild(el('span', null, S.toast));
      bottom.appendChild(tt);
    }
    if (bottom.firstChild) ctx.layer.appendChild(bottom);

    // Esc closes what is open on top (and tells the engine it was used); Tab stays inside an open dialog.
    function keys(e) {
      if (e.key === 'Escape' && (S.drawer || S.dialog)) {
        e.preventDefault();
        closing(e.currentTarget.getRootNode());
        return;
      }
      if (e.key !== 'Tab') return;
      var boxes = e.currentTarget.querySelectorAll('[role="dialog"]');
      var box = boxes[boxes.length - 1];
      if (!box) return;
      var list = Array.prototype.filter.call(box.querySelectorAll('button, input, select, textarea'), function (n) {
        return !n.disabled;
      });
      if (!list.length) return;
      var active = e.currentTarget.getRootNode().activeElement;
      if (e.shiftKey && active === list[0]) {
        e.preventDefault();
        list[list.length - 1].focus();
      } else if (!e.shiftKey && active === list[list.length - 1]) {
        e.preventDefault();
        list[0].focus();
      }
    }
    ctx.layer.addEventListener('keydown', keys);

    return root;
  }

  H.scenes.landing = { css: CSS, render: render, text: TEXT, start: start };
})(typeof self !== 'undefined' ? self : this);
