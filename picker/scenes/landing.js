/*
 * Preview scene: a landing page (task 2.6, R-028; made complete on the owner's request, 2026-11-30: «the example of
 * each project type shows as much as possible of what the user may use»). Browser: window.Hawiya.scenes.landing.
 *
 * From top to bottom: an announcement bar, the navigation, the hero with a product picture and social proof, the
 * logos of customers, the feature cards, the numbers, three steps, a testimonial, the prices with a period switch,
 * the questions, the closing call with an email field, and the footer.
 *
 * The text below is sample content of the product being designed, in both preview languages; it is not the
 * tool's own interface text (that lives in picker/i18n/). The scene builds its DOM with createElement and
 * textContent only; buttons and cards come from the chosen library recipes through ctx.button / ctx.card (the hero's
 * button is the first in the hero, the feature cards are the first cards). Styles use only the identity's CSS
 * variables and logical properties. Nothing here takes the keyboard focus but the hero's button.
 */
(function (root) {
  'use strict';

  var H = (root.Hawiya = root.Hawiya || {});
  H.scenes = H.scenes || {};

  var TEXT = {
    ar: {
      announce: ['عرض الإطلاق', 'خصم 20% على الباقة السنوية حتى نهاية الشهر', 'اعرف أكثر'],
      nav: ['المزايا', 'الأسعار', 'آراء العملاء', 'الأسئلة'],
      login: 'دخول',
      cta: 'جرّبه مجانًا',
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
      quote: {
        text: '«وفّرنا ساعات كل أسبوع، وصار الفريق يعرف أولوياته من أول يوم.»',
        name: 'ريم الحربي',
        role: 'مديرة منتج، شركة مدار',
        initial: 'ر'
      },
      pricing: {
        kicker: 'الأسعار',
        title: 'أسعار واضحة، بلا مفاجآت',
        periods: ['شهري', 'سنوي'],
        save: 'وفّر 20%',
        unit: 'ريال / شهريًا',
        popular: 'الأكثر اختيارًا',
        plans: [
          ['الأساسية', 0, 'للأفراد والتجربة', ['3 مشاريع', 'حتى 5 أعضاء', 'تقارير أساسية'], 'ابدأ مجانًا', false],
          ['المتقدمة', 49, 'للفرق النامية', ['مشاريع بلا حد', 'حتى 50 عضوًا', 'تقارير متقدمة'], 'جرّب 14 يومًا', true],
          ['المؤسسات', 99, 'للشركات الكبيرة', ['كل ما في المتقدمة', 'دخول موحّد', 'مدير حساب خاص'], 'تواصل معنا', false]
        ]
      },
      faqTitle: 'أسئلة شائعة',
      faq: [
        ['هل أحتاج بطاقة دفع للتجربة؟', 'لا، تبدأ مجانًا ولا نطلب أي بيانات دفع حتى تقرر.'],
        ['هل يدعم العربية بالكامل؟', ''],
        ['هل أستطيع إلغاء الاشتراك متى شئت؟', '']
      ],
      final: {
        title: 'جاهز تبدأ؟',
        lead: 'انضم إلى آلاف الفرق اليوم، والتجربة مجانية.',
        email: 'name@example.com',
        button: 'أنشئ حسابك',
        note: 'لن نرسل لك رسائل مزعجة، ويمكنك إلغاء الاشتراك بضغطة.'
      },
      about: 'منصة عربية لإدارة العمل الجماعي.',
      columns: [
        ['المنتج', ['المزايا', 'الأسعار', 'التحديثات']],
        ['الشركة', ['من نحن', 'الوظائف', 'تواصل معنا']],
        ['المساعدة', ['مركز المساعدة', 'الخصوصية', 'الشروط']]
      ],
      footer: 'جميع الحقوق محفوظة 2026',
      language: 'العربية'
    },
    en: {
      announce: ['Launch offer', '20% off the yearly plan until the end of the month', 'Learn more'],
      nav: ['Features', 'Pricing', 'Customers', 'FAQ'],
      login: 'Log in',
      cta: 'Try it free',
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
      quote: {
        text: '“We save hours every week, and the team knows its priorities from day one.”',
        name: 'Reem Alharbi',
        role: 'Product manager, Madar',
        initial: 'R'
      },
      pricing: {
        kicker: 'Pricing',
        title: 'Clear prices, no surprises',
        periods: ['Monthly', 'Yearly'],
        save: 'Save 20%',
        unit: 'SAR / month',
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
            'Contact us',
            false
          ]
        ]
      },
      faqTitle: 'Common questions',
      faq: [
        ['Do I need a card to try it?', 'No. You start for free, and we ask for no payment details until you decide.'],
        ['Does it fully support Arabic?', ''],
        ['Can I cancel at any time?', '']
      ],
      final: {
        title: 'Ready to start?',
        lead: 'Join thousands of teams today. The trial is free.',
        email: 'name@example.com',
        button: 'Create your account',
        note: 'No spam, and you can unsubscribe in one click.'
      },
      about: 'A teamwork platform made for Arabic.',
      columns: [
        ['Product', ['Features', 'Pricing', 'Updates']],
        ['Company', ['About us', 'Careers', 'Contact']],
        ['Help', ['Help center', 'Privacy', 'Terms']]
      ],
      footer: 'All rights reserved 2026',
      language: 'English'
    }
  };

  var CSS = [
    '.sc-landing { display: grid; }',
    // The announcement bar.
    '.sc-announce { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: var(--space-1) var(--space-2); padding-block: var(--space-2); padding-inline: var(--space-4); color: var(--color-on-primary); background: var(--color-primary); font-size: var(--sc-small); text-align: center; }',
    '.sc-announce b { padding-inline: var(--space-2); border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-on-primary) 20%, transparent); }',
    '.sc-announce u { font-weight: 700; text-underline-offset: 3px; }',
    '.sc-page { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-7); padding-block: var(--space-4) var(--space-5); padding-inline: var(--space-5); }',
    // The navigation.
    '.sc-nav { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-3) var(--space-5); padding-block-end: var(--space-3); border-block-end: 1px solid var(--color-border); }',
    '.sc-brand { display: inline-flex; align-items: center; gap: var(--space-2); min-inline-size: 0; }',
    '.sc-logo { font-family: var(--font-heading); font-weight: 700; font-size: var(--sc-h3); color: var(--color-on-surface); overflow-wrap: anywhere; }',
    '.sc-mark { flex: none; inline-size: 1.3rem; block-size: 1.3rem; border-radius: var(--radius-sm); background: linear-gradient(135deg, var(--color-primary), var(--color-secondary)); }',
    '.sc-links { display: flex; flex-wrap: wrap; gap: var(--space-4); }',
    '.sc-links a { color: var(--color-muted-text); text-decoration: none; font-size: var(--sc-small); }',
    '.sc-links a[data-on="true"] { color: var(--color-on-surface); font-weight: 700; }',
    '.sc-nav-end { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-3); margin-inline-start: auto; }',
    '.sc-login { color: var(--color-on-surface); font-weight: 700; font-size: var(--sc-small); }',
    '.sc-menu { display: none; }',
    // The hero and its picture.
    '.sc-hero-wrap { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-6); align-items: center; }',
    '.sc-hero { display: grid; gap: var(--space-3); max-inline-size: 40rem; }',
    '.sc-badge { justify-self: start; display: inline-flex; align-items: center; gap: var(--space-2); padding-block: 2px; padding-inline: var(--space-1) var(--space-3); font-size: var(--sc-small); color: var(--color-accent-text); border: 1px solid var(--color-control-border); border-radius: var(--radius-full); }',
    '.sc-badge b { padding-inline: var(--space-2); color: var(--color-on-primary); background: var(--color-primary); border-radius: var(--radius-full); }',
    '.sc-hero h1 { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h1); line-height: 1.25; color: var(--color-on-surface); }',
    '.sc-lead { margin: 0; font-size: var(--sc-body); color: var(--color-muted-text); }',
    '.sc-actions { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-3); margin-block-start: var(--space-2); }',
    '.sc-link { display: inline-flex; align-items: center; gap: var(--space-1); color: var(--color-accent-text); font-weight: 700; text-decoration: underline; text-underline-offset: 3px; }',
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
    '.sc-task-row span:last-child { color: var(--color-muted-text); font-family: var(--font-numerals); font-variant-numeric: tabular-nums; }',
    '.sc-bar { display: block; block-size: 0.45em; overflow: hidden; border-radius: var(--radius-full); background: color-mix(in srgb, var(--color-on-surface) 10%, transparent); }',
    '.sc-bar span { display: block; block-size: 100%; border-radius: inherit; background: var(--color-primary); }',
    '.sc-mock-foot { display: flex; align-items: center; gap: var(--space-2); color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.sc-tag { display: inline-flex; align-items: center; gap: var(--space-1); padding-block: 1px; padding-inline: var(--space-2); border-radius: var(--radius-full); font-size: var(--sc-small); font-weight: 700; }',
    '.sc-tag[data-tone="success"] { color: var(--color-success); background: color-mix(in srgb, var(--color-success) 12%, var(--color-background)); }',
    '.sc-tag[data-tone="accent"] { color: var(--color-accent-text); background: color-mix(in srgb, var(--color-primary) 12%, var(--color-background)); }',
    // Logos, section heads, cards, numbers, steps.
    '.sc-logos { display: grid; gap: var(--space-3); justify-items: center; text-align: center; color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.sc-logos div { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--space-2) var(--space-6); }',
    '.sc-logos span { font-family: var(--font-heading); font-weight: 700; font-size: var(--sc-h3); }',
    '.sc-section { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-5); }',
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
    // The testimonial.
    '.sc-quote { display: grid; gap: var(--space-4); justify-items: center; max-inline-size: 42rem; margin: 0; margin-inline: auto; padding-block: var(--space-6); padding-inline: var(--space-5); text-align: center; background: color-mix(in srgb, var(--color-primary) 7%, var(--color-background)); border-radius: var(--radius-lg); }',
    '.sc-quote blockquote { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h3); line-height: 1.6; }',
    '.sc-person { display: flex; align-items: center; gap: var(--space-3); text-align: start; font-size: var(--sc-small); }',
    '.sc-person span { display: grid; }',
    '.sc-person small { color: var(--color-muted-text); }',
    // The prices.
    '.sc-period { display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: var(--space-2) var(--space-3); }',
    '.sc-seg { display: inline-flex; gap: 2px; padding: 3px; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-md); }',
    '.sc-seg span { padding-block: var(--space-1); padding-inline: var(--space-4); border-radius: var(--radius-sm); color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.sc-seg span[data-on="true"] { color: var(--color-on-surface); background: var(--color-background); font-weight: 700; box-shadow: var(--shadow-sm); }',
    '.sc-plans { display: grid; gap: var(--space-4); grid-template-columns: repeat(auto-fit, minmax(min(13rem, 100%), 1fr)); align-items: start; }',
    '.sc-plan { position: relative; display: grid; gap: var(--space-3); padding: var(--space-5); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-lg); }',
    '.sc-plan[data-featured="true"] { border: 2px solid var(--color-primary); box-shadow: var(--shadow-md); }',
    '.sc-plan h3 { margin: 0; font-size: var(--sc-h3); }',
    '.sc-plan p { margin: 0; color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.sc-plan .sc-tag { justify-self: start; }',
    '.sc-price { display: flex; flex-wrap: wrap; align-items: baseline; gap: var(--space-1); }',
    '.sc-price strong { font-family: var(--font-numerals); font-size: var(--sc-h1); line-height: 1.1; font-variant-numeric: tabular-nums; }',
    '.sc-price span { color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.sc-plan ul { display: grid; gap: var(--space-2); margin: 0; padding: 0; list-style: none; font-size: var(--sc-small); }',
    '.sc-plan li { display: flex; align-items: center; gap: var(--space-2); }',
    '.sc-plan li .hw-icon { color: var(--color-success); }',
    '.sc-plan .hw-btn, .sc-plan .sc-alt { inline-size: 100%; }',
    '.sc-alt { display: inline-flex; align-items: center; justify-content: center; gap: var(--space-1); padding-block: var(--space-2); padding-inline: var(--space-4); color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-control-border); border-radius: var(--radius-md); font-weight: 700; line-height: 1.3; text-align: center; }',
    // The questions.
    '.sc-faq { display: grid; gap: var(--space-2); inline-size: 100%; max-inline-size: 44rem; margin-inline: auto; }',
    '.sc-q { display: grid; gap: var(--space-2); padding-block: var(--space-3); padding-inline: var(--space-4); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-md); }',
    '.sc-q[data-on="true"] { background: var(--color-surface); }',
    '.sc-q-head { display: flex; align-items: center; justify-content: space-between; gap: var(--space-3); font-weight: 700; }',
    '.sc-q-head .hw-icon { color: var(--color-accent-text); }',
    '.sc-q p { margin: 0; color: var(--color-muted-text); font-size: var(--sc-small); }',
    // The closing call.
    '.sc-final { display: grid; gap: var(--space-3); justify-items: center; padding-block: var(--space-6); padding-inline: var(--space-5); text-align: center; background: color-mix(in srgb, var(--color-primary) 10%, var(--color-background)); border: 1px solid color-mix(in srgb, var(--color-primary) 25%, var(--color-background)); border-radius: var(--radius-lg); }',
    '.sc-final p { margin: 0; color: var(--color-muted-text); }',
    '.sc-subscribe { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--space-2); inline-size: 100%; max-inline-size: 30rem; }',
    '.sc-input { flex: 1 1 12rem; min-inline-size: 0; padding-block: var(--space-2); padding-inline: var(--space-3); color: var(--color-muted-text); background: var(--color-background); border: 1px solid var(--color-control-border); border-radius: var(--radius-md); text-align: start; }',
    '.sc-final small { color: var(--color-muted-text); font-size: var(--sc-small); }',
    // The footer.
    '.sc-foot { display: grid; gap: var(--space-5); grid-template-columns: repeat(auto-fit, minmax(min(9rem, 100%), 1fr)); padding-block-start: var(--space-5); border-block-start: 1px solid var(--color-border); font-size: var(--sc-small); }',
    '.sc-foot p { margin: 0; color: var(--color-muted-text); }',
    '.sc-foot ul { display: grid; gap: var(--space-1); margin: 0; padding: 0; list-style: none; color: var(--color-muted-text); }',
    '.sc-foot strong { display: block; margin-block-end: var(--space-2); }',
    '.sc-footer { display: flex; flex-wrap: wrap; justify-content: space-between; gap: var(--space-2); padding-block-start: var(--space-3); border-block-start: 1px solid var(--color-border); font-size: var(--sc-small); color: var(--color-muted-text); }',
    '.sc-lang { display: inline-flex; align-items: center; gap: var(--space-1); }',
    '@container (min-width: 48rem) { .sc-hero-wrap { grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr); } }',
    // A narrow preview: the links fold into the menu key, as a phone page does.
    '@container (max-width: 34rem) {',
    '  .sc-page { padding-inline: var(--space-3); gap: var(--space-6); }',
    '  .sc-links, .sc-login { display: none; }',
    '  .sc-menu { display: inline-flex; }',
    '  .sc-nav .hw-btn { display: none; }',
    '  .sc-plan, .sc-quote, .sc-final, .sc-stats { padding-inline: var(--space-3); }',
    '  .sc-stats { grid-template-columns: minmax(0, 1fr); }',
    '  .sc-stats strong, .sc-price strong { font-size: var(--sc-h2); }',
    '}'
  ].join('\n');

  function render(ctx) {
    var T = TEXT[ctx.lang] || TEXT.ar;
    var el = ctx.el;
    var root = el('div', 'sc-landing');

    function quiet(node) {
      // Every key but the hero's stays out of the keyboard's way: the scene is a picture of a page.
      if (node.tagName === 'BUTTON') node.tabIndex = -1;
      return node;
    }
    function avatar(letter) {
      return el('span', 'sc-avatar', letter);
    }
    // The product's mark and its name (the identity name, as text only).
    function brand() {
      var b = el('span', 'sc-brand');
      b.appendChild(el('span', 'sc-mark'));
      b.appendChild(el('span', 'sc-logo', ctx.brand));
      return b;
    }
    function bar(share) {
      var b = el('span', 'sc-bar');
      var fill = el('span');
      fill.style.inlineSize = Math.round(share * 100) + '%';
      b.appendChild(fill);
      return b;
    }
    function head(kicker, title) {
      var h = el('div', 'sc-head');
      if (kicker) h.appendChild(el('span', 'sc-kicker', kicker));
      h.appendChild(el('h2', null, title));
      return h;
    }

    var announce = el('div', 'sc-announce');
    announce.appendChild(el('b', null, T.announce[0]));
    announce.appendChild(el('span', null, T.announce[1]));
    announce.appendChild(el('u', null, T.announce[2]));
    root.appendChild(announce);

    var page = el('div', 'sc-page');

    var nav = el('header', 'sc-nav');
    nav.appendChild(brand());
    var links = el('nav', 'sc-links');
    T.nav.forEach(function (label, i) {
      var a = el('a', null, label);
      a.setAttribute('href', '#');
      a.setAttribute('tabindex', '-1');
      if (i === 0) a.setAttribute('data-on', 'true');
      links.appendChild(a);
    });
    nav.appendChild(links);
    var end = el('div', 'sc-nav-end');
    end.appendChild(el('span', 'sc-login', T.login));
    end.appendChild(quiet(ctx.button(T.cta)));
    var menu = el('span', 'sc-menu');
    menu.appendChild(ctx.icon('menu'));
    end.appendChild(menu);
    nav.appendChild(end);
    page.appendChild(nav);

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
    actions.appendChild(ctx.button(T.primary));
    var link = el('span', 'sc-link');
    link.setAttribute('data-next', 'true');
    link.appendChild(el('span', null, T.secondary));
    link.appendChild(ctx.icon('arrow'));
    actions.appendChild(link);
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
    var on = el('span', 'sc-tag', T.mock.tag);
    on.setAttribute('data-tone', 'success');
    mh.appendChild(on);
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

    var features = el('section', 'sc-section');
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

    var quote = el('figure', 'sc-quote');
    quote.appendChild(el('blockquote', null, T.quote.text));
    var person = el('figcaption', 'sc-person');
    person.appendChild(avatar(T.quote.initial));
    var who = el('span');
    who.appendChild(el('strong', null, T.quote.name));
    who.appendChild(el('small', null, T.quote.role));
    person.appendChild(who);
    quote.appendChild(person);
    page.appendChild(quote);

    var P = T.pricing;
    var pricing = el('section', 'sc-section');
    pricing.appendChild(head(P.kicker, P.title));
    var period = el('div', 'sc-period');
    var seg = el('span', 'sc-seg');
    P.periods.forEach(function (p, i) {
      var s = el('span', null, p);
      if (i === 1) s.setAttribute('data-on', 'true');
      seg.appendChild(s);
    });
    period.appendChild(seg);
    var save = el('span', 'sc-tag', P.save);
    save.setAttribute('data-tone', 'success');
    period.appendChild(save);
    pricing.appendChild(period);
    var plans = el('div', 'sc-plans');
    P.plans.forEach(function (p) {
      var plan = el('div', 'sc-plan');
      if (p[5]) {
        plan.setAttribute('data-featured', 'true');
        var pop = el('span', 'sc-tag', P.popular);
        pop.setAttribute('data-tone', 'accent');
        plan.appendChild(pop);
      }
      plan.appendChild(el('h3', null, p[0]));
      plan.appendChild(el('p', null, p[2]));
      var price = el('div', 'sc-price');
      price.appendChild(el('strong', null, ctx.num(p[1])));
      price.appendChild(el('span', null, P.unit));
      plan.appendChild(price);
      var ul = el('ul');
      p[3].forEach(function (f) {
        var li = el('li');
        li.appendChild(ctx.icon('check'));
        li.appendChild(el('span', null, f));
        ul.appendChild(li);
      });
      plan.appendChild(ul);
      plan.appendChild(p[5] ? quiet(ctx.button(p[4])) : el('span', 'sc-alt', p[4]));
      plans.appendChild(plan);
    });
    pricing.appendChild(plans);
    page.appendChild(pricing);

    var faq = el('section', 'sc-section');
    faq.appendChild(head('', T.faqTitle));
    var qs = el('div', 'sc-faq');
    T.faq.forEach(function (q) {
      var item = el('div', 'sc-q');
      var qh = el('div', 'sc-q-head');
      qh.appendChild(el('span', null, q[0]));
      qh.appendChild(ctx.icon(q[1] ? 'close' : 'plus'));
      item.appendChild(qh);
      if (q[1]) {
        item.setAttribute('data-on', 'true');
        item.appendChild(el('p', null, q[1]));
      }
      qs.appendChild(item);
    });
    faq.appendChild(qs);
    page.appendChild(faq);

    var F = T.final;
    var final = el('section', 'sc-final');
    final.appendChild(el('h2', null, F.title));
    final.appendChild(el('p', null, F.lead));
    var sub = el('div', 'sc-subscribe');
    var email = el('span', 'sc-input', F.email);
    email.setAttribute('dir', 'ltr'); // addresses are always left to right
    sub.appendChild(email);
    sub.appendChild(quiet(ctx.button(F.button)));
    final.appendChild(sub);
    final.appendChild(el('small', null, F.note));
    page.appendChild(final);

    var foot = el('div', 'sc-foot');
    var about = el('div');
    about.appendChild(brand());
    about.appendChild(el('p', null, T.about));
    foot.appendChild(about);
    T.columns.forEach(function (c) {
      var col = el('div');
      col.appendChild(el('strong', null, c[0]));
      var ul = el('ul');
      c[1].forEach(function (x) {
        ul.appendChild(el('li', null, x));
      });
      col.appendChild(ul);
      foot.appendChild(col);
    });
    page.appendChild(foot);

    var footer = el('footer', 'sc-footer');
    footer.appendChild(el('span', null, T.footer));
    var lang = el('span', 'sc-lang');
    lang.appendChild(el('span', null, T.language));
    lang.appendChild(ctx.icon('chevron'));
    footer.appendChild(lang);
    page.appendChild(footer);

    root.appendChild(page);
    return root;
  }

  H.scenes.landing = { css: CSS, render: render, text: TEXT };
})(typeof self !== 'undefined' ? self : this);
