/*
 * Preview scene: a form (task 2.7, R-028; made complete on the owner's request, 2026-11-30: «the example of each
 * project type shows as much as possible of what the user may use»). Browser: window.Hawiya.scenes.form.
 *
 * A sign-up in steps: the step bar; a note; then three groups of fields: text with a hint, an email with its error,
 * a phone number with its country code, a password with its strength; a company and a list to choose from, a date,
 * a longer text with its counter, boxes to tick and plans to choose; switches, a file upload with its progress and
 * a field that cannot be changed; the terms, the keys (back, save for later, go on) and the autosave line.
 *
 * Sample content in both preview languages (not the tool's interface text). Text-only DOM, logical properties,
 * only the identity's CSS variables. Fields cannot be typed into and take no focus: they show the style, not a
 * working form.
 */
(function (root) {
  'use strict';

  var H = (root.Hawiya = root.Hawiya || {});
  H.scenes = H.scenes || {};

  var TEXT = {
    ar: {
      steps: ['الحساب', 'بيانات العمل', 'الدفع', 'التأكيد'],
      stepOf: 'الخطوة 2 من 4',
      title: 'أنشئ حسابك',
      lead: 'نحتاج بعض المعلومات لإعداد مساحتك. تقدر تعدّلها لاحقًا من الإعدادات.',
      note: 'بياناتك محفوظة لدينا، ولا نشاركها مع أحد.',
      groups: ['معلوماتك', 'عملك', 'التفضيلات'],
      name: ['الاسم الكامل', 'سارة أحمد', 'كما تريد أن يظهر في الفواتير.'],
      email: ['البريد الإلكتروني', 'sara@example', 'اكتب بريدًا صحيحًا، مثل name@example.com'],
      phone: ['رقم الجوال', '+966', '55 123 4567'],
      password: ['كلمة المرور', 'Hawiya-2026!', 'قوية', 'إظهار'],
      company: ['اسم الشركة', 'شركة مدار'],
      size: ['حجم الفريق', 'من 11 إلى 50 شخصًا'],
      start: ['تاريخ البدء', 'ديسمبر'],
      uses: ['ماذا ستستخدمه له؟', 'متابعة مشاريع العملاء، وتقارير الفريق الأسبوعية.', 200],
      interests: ['ما الذي يهمك؟', ['المهام', 'التقارير', 'الفواتير', 'المحادثات']],
      plan: 'الباقة',
      plans: [
        ['الأساسية', 'مجانًا للأفراد'],
        ['المتقدمة', '49 ريال شهريًا'],
        ['المؤسسات', 'حسب الطلب']
      ],
      toggles: [
        ['ملخص أسبوعي', 'رسالة كل أحد بما أُنجز وما تأخر.', true],
        ['تنبيهات على الجوال', 'عند كل تعليق أو موعد قريب.', false]
      ],
      upload: ['شعار الشركة', 'اسحب الملف هنا أو اختر من جهازك', 'PNG أو SVG، حتى 2 ميجابايت'],
      files: [
        ['logo.svg', '24 كيلوبايت', 1, 'تم الرفع'],
        ['banner.png', '1.2 ميجابايت', 0.6, 'يُرفع الآن']
      ],
      locked: ['رقم الحساب', 'يُنشأ تلقائيًا بعد التسجيل'],
      agree: 'أوافق على الشروط وسياسة الخصوصية',
      back: 'السابق',
      later: 'أكمل لاحقًا',
      submit: 'التالي: الدفع',
      saved: 'حُفظت المسودة تلقائيًا قبل لحظات',
      alt: 'لدي حساب بالفعل'
    },
    en: {
      steps: ['Account', 'Work details', 'Payment', 'Confirm'],
      stepOf: 'Step 2 of 4',
      title: 'Create your account',
      lead: 'We need a few details to set up your space. You can change them later in the settings.',
      note: 'Your details are kept safe, and we share them with no one.',
      groups: ['About you', 'Your work', 'Preferences'],
      name: ['Full name', 'Sara Ahmed', 'As you want it to show on invoices.'],
      email: ['Email', 'sara@example', 'Type a valid email, like name@example.com'],
      phone: ['Mobile number', '+966', '55 123 4567'],
      password: ['Password', 'Hawiya-2026!', 'Strong', 'Show'],
      company: ['Company name', 'Madar Co.'],
      size: ['Team size', '11 to 50 people'],
      start: ['Start date', 'December'],
      uses: ['What will you use it for?', 'Following client projects, and weekly team reports.', 200],
      interests: ['What matters to you?', ['Tasks', 'Reports', 'Invoices', 'Chat']],
      plan: 'Plan',
      plans: [
        ['Basic', 'Free for one person'],
        ['Advanced', '49 SAR a month'],
        ['Enterprise', 'On request']
      ],
      toggles: [
        ['Weekly summary', 'An email every Sunday with what got done and what is late.', true],
        ['Phone alerts', 'For every comment or close date.', false]
      ],
      upload: ['Company logo', 'Drop the file here or pick one from your device', 'PNG or SVG, up to 2 MB'],
      files: [
        ['logo.svg', '24 KB', 1, 'Uploaded'],
        ['banner.png', '1.2 MB', 0.6, 'Uploading']
      ],
      locked: ['Account number', 'Made for you after sign-up'],
      agree: 'I agree to the terms and the privacy policy',
      back: 'Back',
      later: 'Finish later',
      submit: 'Next: payment',
      saved: 'Draft saved a moment ago',
      alt: 'I already have an account'
    }
  };

  var CSS = [
    '.sc-form-page { display: grid; justify-items: center; padding: var(--space-6) var(--space-4); background: var(--color-surface); }',
    '.sc-form-wrap { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-4); inline-size: 100%; max-inline-size: 44rem; }',
    // The step bar.
    '.sc-steps { display: flex; gap: var(--space-2); margin: 0; padding: 0; list-style: none; font-size: var(--sc-small); }',
    '.sc-steps li { flex: 1; display: grid; gap: var(--space-1); min-inline-size: 0; color: var(--color-muted-text); }',
    '.sc-steps li::before { content: ""; block-size: 4px; border-radius: var(--radius-full); background: var(--color-border); }',
    '.sc-steps li[data-state="done"]::before, .sc-steps li[data-state="now"]::before { background: var(--color-primary); }',
    '.sc-steps li[data-state="now"] { color: var(--color-on-surface); font-weight: 700; }',
    '.sc-steps span { display: inline-flex; align-items: center; gap: var(--space-1); overflow-wrap: anywhere; }',
    '.sc-steps .hw-icon { color: var(--color-success); }',
    '.sc-form { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--space-5); padding: var(--space-5); background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius-lg); box-shadow: var(--shadow-md); }',
    '.sc-form-head { display: grid; gap: var(--space-1); }',
    '.sc-form-head small { color: var(--color-accent-text); font-size: var(--sc-small); font-weight: 700; }',
    '.sc-form h2 { margin: 0; font-family: var(--font-heading); font-size: var(--sc-h2); }',
    '.sc-form p { margin: 0; color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.sc-note { display: flex; align-items: start; gap: var(--space-2); padding-block: var(--space-2); padding-inline: var(--space-3); font-size: var(--sc-small); background: color-mix(in srgb, var(--color-info) 9%, var(--color-background)); border: 1px solid color-mix(in srgb, var(--color-info) 35%, var(--color-background)); border-radius: var(--radius-md); }',
    '.sc-note .hw-icon { color: var(--color-info); }',
    // Groups and fields.
    '.sc-group { display: grid; gap: var(--space-4); margin: 0; padding: 0; border: 0; min-inline-size: 0; }',
    '.sc-group + .sc-group { padding-block-start: var(--space-5); border-block-start: 1px solid var(--color-border); }',
    '.sc-group legend { padding: 0; margin-block-end: var(--space-4); font-family: var(--font-heading); font-weight: 700; font-size: var(--sc-h3); }',
    '.sc-row { display: grid; gap: var(--space-4); grid-template-columns: repeat(auto-fit, minmax(min(13rem, 100%), 1fr)); }',
    '.sc-field { display: grid; gap: var(--space-1); align-content: start; min-inline-size: 0; }',
    '.sc-field label, .sc-legend { font-weight: 700; font-size: var(--sc-small); }',
    '.sc-hint { color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.sc-input { inline-size: 100%; min-inline-size: 0; padding-block: var(--space-2); padding-inline: var(--space-3); font: inherit; color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-control-border); border-radius: var(--radius-md); }',
    '.sc-input[aria-invalid="true"] { border-color: var(--color-danger); box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-danger) 15%, transparent); }',
    '.sc-input:disabled { color: var(--color-muted-text); background: var(--color-surface); border-style: dashed; }',
    'textarea.sc-input { resize: none; min-block-size: 5em; }',
    '.sc-error { display: inline-flex; align-items: start; gap: var(--space-1); color: var(--color-danger); font-size: var(--sc-small); }',
    '.sc-affix { display: flex; min-inline-size: 0; }',
    '.sc-affix > span { display: grid; place-items: center; padding-inline: var(--space-3); color: var(--color-muted-text); background: var(--color-surface); border: 1px solid var(--color-control-border); border-inline-end: 0; border-start-start-radius: var(--radius-md); border-end-start-radius: var(--radius-md); font-variant-numeric: tabular-nums; }',
    '.sc-affix .sc-input { border-start-start-radius: 0; border-end-start-radius: 0; }',
    '.sc-pass { position: relative; display: grid; }',
    '.sc-pass .sc-input { padding-inline-end: 4.5em; }',
    '.sc-pass b { position: absolute; inset-block: 0; inset-inline-end: var(--space-3); display: grid; place-items: center; color: var(--color-accent-text); font-size: var(--sc-small); }',
    '.sc-strength { display: flex; align-items: center; gap: var(--space-2); font-size: var(--sc-small); color: var(--color-success); font-weight: 700; }',
    '.sc-strength span:not(:last-child) { flex: 1; block-size: 4px; border-radius: var(--radius-full); background: var(--color-border); }',
    '.sc-strength span[data-on="true"] { background: var(--color-success); }',
    '.sc-select { display: flex; align-items: center; justify-content: space-between; gap: var(--space-2); }',
    '.sc-select .hw-icon { color: var(--color-muted-text); transform: rotate(90deg); }',
    '.scene[dir="rtl"] .sc-select .hw-icon[data-mirror="true"] { transform: rotate(-90deg); }',
    '.sc-date { display: flex; align-items: center; gap: var(--space-2); }',
    '.sc-date .hw-icon { color: var(--color-muted-text); }',
    '.sc-counter { justify-self: end; color: var(--color-muted-text); font-size: var(--sc-small); font-variant-numeric: tabular-nums; }',
    // Ticks, plans and switches.
    '.sc-ticks { display: flex; flex-wrap: wrap; gap: var(--space-2) var(--space-4); }',
    '.sc-check { display: inline-flex; align-items: center; gap: var(--space-2); font-size: var(--sc-small); }',
    '.sc-box { display: inline-grid; place-items: center; flex: none; inline-size: 1.15em; block-size: 1.15em; border: 1.5px solid var(--color-control-border); border-radius: var(--radius-sm); background: var(--color-background); }',
    '.sc-box[data-on="true"] { color: var(--color-on-primary); background: var(--color-primary); border-color: var(--color-primary); }',
    '.sc-box .hw-icon { inline-size: 0.85em; block-size: 0.85em; padding: 0; background: none; border: 0; border-radius: 0; }',
    '.sc-plans { display: grid; gap: var(--space-2); grid-template-columns: repeat(auto-fit, minmax(min(10rem, 100%), 1fr)); }',
    '.sc-plan { display: grid; grid-template-columns: auto minmax(0, 1fr); align-items: start; gap: var(--space-1) var(--space-2); padding: var(--space-3); border: 1px solid var(--color-control-border); border-radius: var(--radius-md); font-size: var(--sc-small); }',
    '.sc-plan[aria-checked="true"] { border: 2px solid var(--color-primary); background: color-mix(in srgb, var(--color-primary) 6%, var(--color-background)); }',
    '.sc-plan strong { color: var(--color-on-surface); }',
    '.sc-plan small { grid-column: 2; color: var(--color-muted-text); }',
    '.sc-radio { display: inline-block; flex: none; margin-block-start: 0.2em; inline-size: 1.1em; block-size: 1.1em; border-radius: 50%; border: 1.5px solid var(--color-control-border); background: var(--color-background); }',
    '.sc-plan[aria-checked="true"] .sc-radio { border: 0.35em solid var(--color-primary); }',
    '.sc-switch-row { display: flex; align-items: center; justify-content: space-between; gap: var(--space-4); }',
    '.sc-switch-row > span:first-child { display: grid; gap: 2px; font-size: var(--sc-small); }',
    '.sc-switch-row small { color: var(--color-muted-text); }',
    '.sc-switch { position: relative; flex: none; inline-size: 2.6em; block-size: 1.5em; border-radius: var(--radius-full); background: var(--color-control-border); }',
    '.sc-switch::after { content: ""; position: absolute; inset-block-start: 0.2em; inset-inline-start: 0.2em; inline-size: 1.1em; block-size: 1.1em; border-radius: 50%; background: var(--color-background); box-shadow: var(--shadow-sm); }',
    '.sc-switch[data-on="true"] { background: var(--color-primary); }',
    '.sc-switch[data-on="true"]::after { inset-inline-start: calc(100% - 1.3em); }',
    // The upload.
    '.sc-drop { display: grid; justify-items: center; gap: var(--space-1); padding: var(--space-4); text-align: center; color: var(--color-muted-text); font-size: var(--sc-small); border: 1.5px dashed var(--color-control-border); border-radius: var(--radius-md); background: var(--color-surface); }',
    '.sc-drop strong { color: var(--color-on-surface); }',
    '.sc-drop .hw-icon { color: var(--color-accent-text); }',
    '.sc-file { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; gap: var(--space-1) var(--space-3); padding: var(--space-2) var(--space-3); border: 1px solid var(--color-border); border-radius: var(--radius-md); font-size: var(--sc-small); }',
    '.sc-file-name { display: grid; min-inline-size: 0; }',
    '.sc-file-name span { overflow-wrap: anywhere; }',
    '.sc-file small { color: var(--color-muted-text); }',
    '.sc-file > .hw-icon:first-child { color: var(--color-accent-text); }',
    '.sc-file[data-done="true"] > .hw-icon:first-child { color: var(--color-success); }',
    '.sc-file > .hw-icon:last-child { color: var(--color-muted-text); }',
    '.sc-meter { grid-column: 1 / -1; display: block; block-size: 4px; overflow: hidden; border-radius: var(--radius-full); background: var(--color-border); }',
    '.sc-meter span { display: block; block-size: 100%; background: var(--color-primary); }',
    '.sc-file[data-done="true"] .sc-meter span { background: var(--color-success); }',
    // The end of the form.
    '.sc-agree { display: flex; align-items: center; gap: var(--space-2); font-size: var(--sc-small); }',
    '.sc-form-actions { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-3); padding-block-start: var(--space-4); border-block-start: 1px solid var(--color-border); }',
    '.sc-alt { display: inline-flex; align-items: center; gap: var(--space-1); padding-block: var(--space-2); padding-inline: var(--space-4); color: var(--color-on-surface); background: var(--color-background); border: 1px solid var(--color-control-border); border-radius: var(--radius-md); font-weight: 700; line-height: 1.3; }',
    '.sc-alt .hw-icon { transform: rotate(180deg); }',
    '.sc-spacer { flex: 1; }',
    '.sc-link { color: var(--color-accent-text); text-decoration: underline; text-underline-offset: 3px; font-size: var(--sc-small); font-weight: 700; }',
    '.sc-saved { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-2); color: var(--color-muted-text); font-size: var(--sc-small); }',
    '.sc-saved > span { display: inline-flex; align-items: center; gap: var(--space-1); }',
    '.sc-saved .hw-icon { color: var(--color-success); }',
    // Phone width (task 5.5, B-076): a large spacing of the identity does not squeeze the form below its button.
    '@container (max-width: 34rem) {',
    '  .sc-form-page { padding: var(--space-4) var(--space-2); }',
    '  .sc-form { padding: var(--space-4); }',
    '  .sc-steps li:not([data-state="now"]) span { display: none; }',
    '  .sc-spacer { display: none; }',
    '}'
  ].join('\n');

  function render(ctx) {
    var T = TEXT[ctx.lang] || TEXT.ar;
    var el = ctx.el;
    var page = el('div', 'sc-form-page');
    var wrap = el('div', 'sc-form-wrap');
    var count = 0;

    function quiet(node) {
      node.readOnly = true;
      node.tabIndex = -1;
      return node;
    }
    // A label and its field; the field gets an id of its own in this scene.
    function field(label, control) {
      var f = el('div', 'sc-field');
      var id = 'sc-f' + count++;
      var l = el('label', null, label);
      l.setAttribute('for', id);
      f.appendChild(l);
      control.id = id;
      return { root: f, control: control };
    }
    function input(type, value, ltr) {
      var i = quiet(el('input', 'sc-input'));
      i.type = type;
      i.value = value;
      if (ltr) i.setAttribute('dir', 'ltr'); // addresses and numbers are always left to right
      return i;
    }
    // A field that is not an input (a list, a date): it shows its value and is named by its label.
    function look(cls, value, meaning) {
      var box = el('div', 'sc-input ' + cls);
      box.setAttribute('role', 'textbox');
      box.setAttribute('aria-readonly', 'true');
      if (meaning === 'clock') box.appendChild(ctx.icon('clock'));
      box.appendChild(el('span', null, value));
      if (meaning === 'chevron') box.appendChild(ctx.icon('chevron'));
      return box;
    }
    // A labelled field that is not an input (a list, a date), named by its label.
    function lookField(label, cls, value, meaning) {
      var f = el('div', 'sc-field');
      var l = el('span', 'sc-legend', label);
      l.id = 'sc-f' + count++;
      f.appendChild(l);
      var b = look(cls, value, meaning);
      b.setAttribute('aria-labelledby', l.id);
      f.appendChild(b);
      return f;
    }
    function box(on) {
      var b = el('span', 'sc-box');
      if (on) {
        b.setAttribute('data-on', 'true');
        b.appendChild(ctx.icon('check'));
      }
      return b;
    }

    var steps = el('ol', 'sc-steps');
    T.steps.forEach(function (s, i) {
      var li = el('li');
      li.setAttribute('data-state', i === 0 ? 'done' : i === 1 ? 'now' : 'next');
      var label = el('span');
      if (i === 0) label.appendChild(ctx.icon('check'));
      label.appendChild(el('span', null, ctx.num(i + 1) + '. ' + s));
      li.appendChild(label);
      steps.appendChild(li);
    });
    wrap.appendChild(steps);

    var form = el('div', 'sc-form');
    var head = el('div', 'sc-form-head');
    head.appendChild(el('small', null, T.stepOf));
    head.appendChild(el('h2', null, T.title));
    head.appendChild(el('p', null, T.lead));
    form.appendChild(head);
    var note = el('div', 'sc-note');
    note.appendChild(ctx.icon('bell'));
    note.appendChild(el('span', null, T.note));
    form.appendChild(note);

    // About you.
    var g1 = el('fieldset', 'sc-group');
    g1.appendChild(el('legend', null, T.groups[0]));
    var row1 = el('div', 'sc-row');
    var name = field(T.name[0], input('text', T.name[1]));
    name.root.appendChild(name.control);
    name.root.appendChild(el('span', 'sc-hint', T.name[2]));
    row1.appendChild(name.root);
    var email = field(T.email[0], input('email', T.email[1], true));
    email.control.setAttribute('aria-invalid', 'true');
    email.root.appendChild(email.control);
    var err = el('span', 'sc-error');
    err.appendChild(ctx.icon('close'));
    err.appendChild(el('span', null, T.email[2]));
    email.root.appendChild(err);
    row1.appendChild(email.root);
    g1.appendChild(row1);
    var row2 = el('div', 'sc-row');
    var phone = field(T.phone[0], input('tel', T.phone[2], true));
    var affix = el('div', 'sc-affix');
    affix.setAttribute('dir', 'ltr');
    affix.appendChild(el('span', null, T.phone[1]));
    affix.appendChild(phone.control);
    phone.root.appendChild(affix);
    row2.appendChild(phone.root);
    var pass = field(T.password[0], input('password', T.password[1]));
    var pw = el('div', 'sc-pass');
    pw.appendChild(pass.control);
    pw.appendChild(el('b', null, T.password[3]));
    pass.root.appendChild(pw);
    var strength = el('div', 'sc-strength');
    for (var i = 0; i < 4; i++) {
      var seg = el('span');
      if (i < 3) seg.setAttribute('data-on', 'true');
      strength.appendChild(seg);
    }
    strength.appendChild(el('span', null, T.password[2]));
    pass.root.appendChild(strength);
    row2.appendChild(pass.root);
    g1.appendChild(row2);
    form.appendChild(g1);

    // Your work.
    var g2 = el('fieldset', 'sc-group');
    g2.appendChild(el('legend', null, T.groups[1]));
    var row3 = el('div', 'sc-row');
    var company = field(T.company[0], input('text', T.company[1]));
    company.root.appendChild(company.control);
    row3.appendChild(company.root);
    row3.appendChild(lookField(T.size[0], 'sc-select', T.size[1], 'chevron'));
    var date = ctx.num(1) + ' ' + T.start[1] + ' ' + ctx.num(2026, { useGrouping: false });
    row3.appendChild(lookField(T.start[0], 'sc-date', date, 'clock'));
    g2.appendChild(row3);
    var uses = field(T.uses[0], quiet(el('textarea', 'sc-input')));
    uses.control.value = T.uses[1];
    uses.root.appendChild(uses.control);
    uses.root.appendChild(el('span', 'sc-counter', ctx.num(T.uses[1].length) + ' / ' + ctx.num(T.uses[2])));
    g2.appendChild(uses.root);
    var interests = el('div', 'sc-field');
    interests.appendChild(el('span', 'sc-legend', T.interests[0]));
    var ticks = el('div', 'sc-ticks');
    T.interests[1].forEach(function (x, n) {
      var c = el('span', 'sc-check');
      c.appendChild(box(n < 2));
      c.appendChild(el('span', null, x));
      ticks.appendChild(c);
    });
    interests.appendChild(ticks);
    g2.appendChild(interests);
    var plan = el('div', 'sc-field');
    plan.appendChild(el('span', 'sc-legend', T.plan));
    var plans = el('div', 'sc-plans');
    T.plans.forEach(function (p, n) {
      var c = el('div', 'sc-plan');
      c.setAttribute('role', 'radio');
      c.setAttribute('aria-checked', String(n === 1));
      c.appendChild(el('span', 'sc-radio'));
      c.appendChild(el('strong', null, p[0]));
      c.appendChild(el('small', null, p[1]));
      plans.appendChild(c);
    });
    plan.appendChild(plans);
    g2.appendChild(plan);
    form.appendChild(g2);

    // Preferences.
    var g3 = el('fieldset', 'sc-group');
    g3.appendChild(el('legend', null, T.groups[2]));
    T.toggles.forEach(function (tg) {
      var r = el('div', 'sc-switch-row');
      var tx = el('span');
      tx.appendChild(el('strong', null, tg[0]));
      tx.appendChild(el('small', null, tg[1]));
      r.appendChild(tx);
      var sw = el('span', 'sc-switch');
      sw.setAttribute('data-on', String(tg[2]));
      r.appendChild(sw);
      g3.appendChild(r);
    });
    var upload = el('div', 'sc-field');
    upload.appendChild(el('span', 'sc-legend', T.upload[0]));
    var drop = el('div', 'sc-drop');
    drop.appendChild(ctx.icon('plus'));
    drop.appendChild(el('strong', null, T.upload[1]));
    drop.appendChild(el('span', null, T.upload[2]));
    upload.appendChild(drop);
    T.files.forEach(function (f) {
      var file = el('div', 'sc-file');
      if (f[2] === 1) file.setAttribute('data-done', 'true');
      file.appendChild(ctx.icon(f[2] === 1 ? 'check' : 'clock'));
      var fname = el('span', 'sc-file-name');
      var n = el('span');
      n.appendChild(el('bdi', null, f[0])); // a file name keeps its own direction, in the line's place
      fname.appendChild(n);
      fname.appendChild(el('small', null, f[1] + ' · ' + f[3]));
      file.appendChild(fname);
      file.appendChild(ctx.icon('close'));
      var m = el('span', 'sc-meter');
      var fill = el('span');
      fill.style.inlineSize = Math.round(f[2] * 100) + '%';
      m.appendChild(fill);
      file.appendChild(m);
      upload.appendChild(file);
    });
    g3.appendChild(upload);
    var locked = field(T.locked[0], input('text', T.locked[1]));
    locked.control.disabled = true;
    locked.root.appendChild(locked.control);
    g3.appendChild(locked.root);
    form.appendChild(g3);

    var agree = el('div', 'sc-agree');
    agree.appendChild(box(true));
    agree.appendChild(el('span', null, T.agree));
    form.appendChild(agree);

    var actions = el('div', 'sc-form-actions');
    var back = el('span', 'sc-alt');
    back.appendChild(ctx.icon('arrow'));
    back.appendChild(el('span', null, T.back));
    actions.appendChild(back);
    actions.appendChild(el('span', 'sc-spacer'));
    actions.appendChild(el('span', 'sc-link', T.later));
    actions.appendChild(ctx.button(T.submit));
    form.appendChild(actions);
    wrap.appendChild(form);

    var saved = el('div', 'sc-saved');
    var ok = el('span');
    ok.appendChild(ctx.icon('check'));
    ok.appendChild(el('span', null, T.saved));
    saved.appendChild(ok);
    saved.appendChild(el('span', 'sc-link', T.alt));
    wrap.appendChild(saved);

    page.appendChild(wrap);
    return page;
  }

  H.scenes.form = { css: CSS, render: render, text: TEXT };
})(typeof self !== 'undefined' ? self : this);
