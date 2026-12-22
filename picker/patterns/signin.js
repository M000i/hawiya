/*
 * Pattern «Sign in and sign up» (catalog plan, phase 3, batch 1, 2026-12-07): the sign-in screen of every domain. Its
 * five forms are the account screens' layouts (add-ons batch 3: extensions.account.layout), so the id of each form is
 * that layout's value: picking a form here is picking the layout there, and the files stay one story. A card, two
 * halves, a plain page, the phone first, step by step. Each form is its markup, its CSS in the identity's variables
 * and its layout in words. Small screens first; the second layout starts at 768px.
 * Browser: registers on window.Hawiya.patterns; Node: require.
 */
(function (root, factory) {
  if (typeof module === 'object' && module && module.exports)
    module.exports = factory(require('../js/core/patterns.js'));
  else root.Hawiya.patterns.register(factory(root.Hawiya.patterns));
})(typeof self !== 'undefined' ? self : this, function (pt) {
  'use strict';

  var both = pt.both;
  var h = pt.tag;
  var TITLE = both('أهلًا بعودتك', 'Welcome back');
  var LEAD = both('سجّل الدخول لتكمل من حيث توقفت', 'Sign in to pick up where you left off');

  function field(c, label, type, auto) {
    return h('label.' + c + '-field', h('span', label), h('input', { type: type, autocomplete: auto }));
  }
  function email(c) {
    return field(c, both('البريد الإلكتروني', 'Email'), 'email', 'email');
  }
  function password(c) {
    return field(c, both('كلمة المرور', 'Password'), 'password', 'current-password');
  }
  function submit(c, text) {
    return h('button.' + c + '-submit', { type: 'submit' }, text || both('دخول', 'Sign in'));
  }
  function foot(c) {
    return h(
      'p.' + c + '-foot',
      both('ليس لديك حساب؟ ', 'No account yet? '),
      h('a', { href: '#' }, both('أنشئ حسابًا', 'Create one'))
    );
  }
  function formCss(c) {
    return (
      '.' +
      c +
      '-form { display: grid; gap: var(--space-4); }\n' +
      '.' +
      c +
      '-field { display: grid; gap: var(--space-1); font-size: var(--font-size-sm); font-weight: 600; }\n' +
      '.' +
      c +
      '-field input { min-block-size: 48px; padding-inline: var(--space-3); border: 1px solid var(--color-control-border); border-radius: var(--input-radius); background: var(--color-surface); color: inherit; font: inherit; font-weight: 400; }\n' +
      '.' +
      c +
      '-submit { min-block-size: 48px; border: 0; border-radius: var(--button-radius); background: var(--color-primary); color: var(--color-on-primary); font: inherit; font-weight: 700; }\n' +
      '.' +
      c +
      '-foot { margin: 0; text-align: center; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
      '.' +
      c +
      '-foot a { color: var(--color-accent-text); font-weight: 600; }\n' +
      '.' +
      c +
      ' h1 { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-2xl); }\n' +
      '.' +
      c +
      '-lead { margin: 0; color: var(--color-muted-text); }\n'
    );
  }
  var BASE =
    ' { box-sizing: border-box; min-block-size: 100%; background: var(--color-background); color: var(--color-on-surface); font-family: var(--font-body); line-height: var(--line-height); }\n';

  return {
    id: 'signin',
    forms: [
      {
        id: 'card',
        name: both('بطاقة في المنتصف', 'A card in the middle'),
        fit: both('الأوضح لأغلب المشاريع', 'The clearest for most projects'),
        layout: both(
          [
            'خلفية هادئة بلون الخلفية، وفي منتصفها بطاقة بلون السطح بعرض أقصاه 400px وحافة وزوايا الهوية.',
            'داخل البطاقة من الأعلى: الشعار، ثم العنوان وسطر تحته، ثم البريد ثم كلمة المرور (كل حقل بعنوانه فوقه)، ثم رابط «نسيت كلمة المرور» في نهاية السطر، ثم زر الدخول بعرض البطاقة.',
            'تحت البطاقة: «ليس لديك حساب؟ أنشئ حسابًا».',
            'على الجوال: البطاقة بعرض الشاشة ناقص الهامش.'
          ],
          [
            "A calm page in the background color, with a card in the surface color in the middle, at most 400px wide, with the identity's border and corners.",
            'Inside the card, from the top: the logo, then the title and a line under it, then the email and the password (each field with its label above), then a «Forgot password» link at the end of the line, then the sign-in key across the card.',
            'Under the card: «No account yet? Create one».',
            "On a phone: the card is the screen's width less the margin."
          ]
        ),
        tree: h(
          'main.pt-card',
          h(
            'form.pt-card-form',
            h('span.pt-card-logo', { role: 'img', 'aria-label': both('الشعار', 'Logo') }),
            h('h1', TITLE),
            h('p.pt-card-lead', LEAD),
            email('pt-card'),
            password('pt-card'),
            h('a.pt-card-forgot', { href: '#' }, both('نسيت كلمة المرور؟', 'Forgot password?')),
            submit('pt-card')
          ),
          foot('pt-card')
        ),
        css:
          '.pt-card' +
          BASE.replace(' {', ' { display: grid; place-content: center; gap: var(--space-4); padding: var(--space-4);') +
          formCss('pt-card') +
          '.pt-card-form { inline-size: min(400px, 100%); padding: var(--space-6); border: 1px solid var(--color-border); border-radius: var(--radius-lg); background: var(--color-surface); box-shadow: var(--shadow-md); }\n' +
          '.pt-card-logo { inline-size: 40px; block-size: 40px; border-radius: var(--radius-md); background: var(--color-primary); }\n' +
          '.pt-card-forgot { justify-self: end; font-size: var(--font-size-sm); color: var(--color-accent-text); }\n' +
          '@media (min-width: 768px) {\n  .pt-card-form { padding: var(--space-8); }\n}'
      },
      {
        id: 'split',
        name: both('نصفان', 'Two halves'),
        fit: both('حين تريد للهوية حضورًا', 'When the brand should be felt'),
        layout: both(
          [
            'على الجوال: لوحة الهوية في الأعلى بارتفاع نحو 30% من الشاشة (لون الأساسي، الشعار وجملة قصيرة)، والنموذج تحتها.',
            'من 768px: نصفان جنبًا إلى جنب بارتفاع الشاشة: لوحة الهوية في جهة البداية والنموذج في الجهة الأخرى في عمود أقصاه 400px في منتصف نصفه.',
            'النموذج: العنوان وسطر تحته، البريد، كلمة المرور، زر الدخول بعرض النموذج، ثم «ليس لديك حساب؟».'
          ],
          [
            'On a phone: the brand panel at the top, about 30% of the screen high (the primary color, the logo and a short line), the form under it.',
            "From 768px: two halves side by side at the screen's height: the brand panel at the start and the form on the other side, in a column at most 400px wide centered in its half.",
            'The form: the title and a line under it, the email, the password, the sign-in key across the form, then «No account yet?».'
          ]
        ),
        tree: h(
          'main.pt-split',
          h(
            'aside.pt-split-brand',
            h('span.pt-split-logo', { role: 'img', 'aria-label': both('الشعار', 'Logo') }),
            h('p', both('كل ما تحتاجه في مكان واحد', 'Everything you need in one place'))
          ),
          h(
            'form.pt-split-form',
            h('h1', TITLE),
            h('p.pt-split-lead', LEAD),
            email('pt-split'),
            password('pt-split'),
            submit('pt-split'),
            foot('pt-split')
          )
        ),
        css:
          '.pt-split' +
          BASE.replace(' {', ' { display: grid; grid-template-rows: auto 1fr;') +
          formCss('pt-split') +
          '.pt-split-brand { display: grid; align-content: end; gap: var(--space-3); min-block-size: 30vh; padding: var(--space-6); background: var(--color-primary); color: var(--color-on-primary); }\n' +
          '.pt-split-brand p { margin: 0; font-family: var(--font-heading); font-size: var(--font-size-xl); font-weight: 700; }\n' +
          '.pt-split-logo { inline-size: 44px; block-size: 44px; border-radius: var(--radius-md); background: var(--color-on-primary); opacity: .9; }\n' +
          '.pt-split-form { align-content: start; padding: var(--space-6) var(--space-4); }\n' +
          '@media (min-width: 768px) {\n  .pt-split { grid-template-columns: 1fr 1fr; grid-template-rows: none; min-block-size: 100vh; }\n  .pt-split-brand { padding: var(--space-8); }\n  .pt-split-form { align-content: center; inline-size: min(400px, 100%); justify-self: center; }\n}'
      },
      {
        id: 'plain',
        name: both('صفحة بسيطة', 'A plain page'),
        fit: both('للهوية الهادئة البسيطة', 'For a quiet, simple identity'),
        layout: both(
          [
            'لا بطاقة ولا لوحة: النموذج مباشرة على لون الخلفية في عمود أقصاه 360px، بمسافات واسعة بين أجزائه.',
            'من الأعلى: الشعار صغيرًا، ثم عنوان كبير، ثم البريد وكلمة المرور، ثم زر الدخول، ثم «ليس لديك حساب؟».',
            'العمود في منتصف الصفحة أفقيًا، ويبدأ على بعد نحو 15% من أعلاها.'
          ],
          [
            'No card and no panel: the form sits right on the background color in a column at most 360px wide, with wide spacing between its parts.',
            'From the top: a small logo, then a big title, then the email and the password, then the sign-in key, then «No account yet?».',
            'The column is centered across the page and starts about 15% down from its top.'
          ]
        ),
        tree: h(
          'main.pt-plain',
          h(
            'form.pt-plain-form',
            h('span.pt-plain-logo', { role: 'img', 'aria-label': both('الشعار', 'Logo') }),
            h('h1', TITLE),
            email('pt-plain'),
            password('pt-plain'),
            submit('pt-plain'),
            foot('pt-plain')
          )
        ),
        css:
          '.pt-plain' +
          BASE.replace(' {', ' { display: grid; justify-items: center; padding: 15vh var(--space-4) var(--space-6);') +
          formCss('pt-plain') +
          '.pt-plain-form { inline-size: min(360px, 100%); gap: var(--space-6); }\n' +
          '.pt-plain-logo { inline-size: 28px; block-size: 28px; border-radius: var(--radius-sm); background: var(--color-primary); }\n' +
          '.pt-plain h1 { font-size: var(--font-size-3xl); }\n' +
          '@media (min-width: 768px) {\n  .pt-plain-form { gap: var(--space-8); }\n}'
      },
      {
        id: 'phone',
        name: both('الجوال أولًا', 'Phone first'),
        fit: both('لتطبيق جوال سعودي يدخل برقم الجوال', 'For a phone app that signs in with a mobile number'),
        layout: both(
          [
            'الخطوة الأولى: عنوان «أدخل رقم جوالك»، وحقل واحد كبير فيه رمز الدولة +966 ثابتًا في بدايته والرقم بعده (من اليسار لليمين حتى في العربية)، وزر «أرسل الرمز» بعرض الشاشة.',
            'الخطوة الثانية: «أدخل الرمز المرسل إلى 05xxxxxxxx» مع رابط لتغيير الرقم، ثم أربع خانات للرمز في صف واحد، ثم عدّ تنازلي لإعادة الإرسال، ثم زر «تحقّق».',
            'على الجوال الزر ملتصق بأسفل الشاشة فوق لوحة المفاتيح؛ من 768px يصير النموذج عمودًا أقصاه 400px في المنتصف.'
          ],
          [
            'Step one: the title «Enter your mobile number», one big field with the country code +966 fixed at its start and the number after it (left to right even in Arabic), and a «Send the code» key across the screen.',
            'Step two: «Enter the code sent to 05xxxxxxxx» with a link to change the number, then four boxes for the code in one row, then a resend countdown, then a «Verify» key.',
            'On a phone the key sits at the bottom of the screen above the keyboard; from 768px the form is a column at most 400px wide in the middle.'
          ]
        ),
        tree: h(
          'main.pt-phone',
          h(
            'form.pt-phone-form',
            h('h1', both('أدخل رقم جوالك', 'Enter your mobile number')),
            h('p.pt-phone-lead', both('نرسل لك رمزًا من أربعة أرقام', 'We will send you a four-digit code')),
            h(
              'label.pt-phone-num',
              h('span.pt-phone-sr', both('رقم الجوال', 'Mobile number')),
              h('span.pt-phone-cc', { dir: 'ltr' }, '+966'),
              h('input', { type: 'tel', inputmode: 'tel', autocomplete: 'tel', dir: 'ltr' })
            ),
            h(
              'fieldset.pt-phone-code',
              h('legend', both('الرمز', 'The code')),
              h('input', {
                inputmode: 'numeric',
                autocomplete: 'one-time-code',
                maxlength: '1',
                'aria-label': both('الرقم 1', 'Digit 1')
              }),
              h('input', { inputmode: 'numeric', maxlength: '1', 'aria-label': both('الرقم 2', 'Digit 2') }),
              h('input', { inputmode: 'numeric', maxlength: '1', 'aria-label': both('الرقم 3', 'Digit 3') }),
              h('input', { inputmode: 'numeric', maxlength: '1', 'aria-label': both('الرقم 4', 'Digit 4') })
            ),
            h('p.pt-phone-timer', both('إعادة الإرسال بعد 0:45', 'Resend in 0:45')),
            submit('pt-phone', both('أرسل الرمز', 'Send the code'))
          )
        ),
        css:
          '.pt-phone' +
          BASE.replace(' {', ' { display: grid; padding: var(--space-6) var(--space-4);') +
          formCss('pt-phone') +
          '.pt-phone-form { grid-template-rows: auto auto auto auto auto 1fr; min-block-size: 100%; }\n' +
          '.pt-phone-sr { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); }\n' +
          '.pt-phone-num { display: flex; align-items: center; direction: ltr; min-block-size: 56px; border: 2px solid var(--color-primary); border-radius: var(--input-radius); background: var(--color-surface); overflow: hidden; }\n' +
          '.pt-phone-cc { padding-inline: var(--space-3); font-family: var(--font-numerals); font-weight: 700; border-inline-end: 1px solid var(--color-border); }\n' +
          '.pt-phone-num input { flex: 1; min-inline-size: 0; border: 0; padding-inline: var(--space-3); background: none; color: inherit; font: inherit; font-family: var(--font-numerals); font-size: var(--font-size-lg); letter-spacing: .05em; }\n' +
          '.pt-phone-code { display: flex; gap: var(--space-2); justify-content: center; direction: ltr; margin: 0; padding: 0; border: 0; }\n' +
          '.pt-phone-code legend { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); }\n' +
          '.pt-phone-code input { inline-size: 56px; block-size: 64px; text-align: center; border: 1px solid var(--color-control-border); border-radius: var(--input-radius); background: var(--color-surface); color: inherit; font-family: var(--font-numerals); font-size: var(--font-size-2xl); }\n' +
          '.pt-phone-timer { margin: 0; text-align: center; font-size: var(--font-size-sm); color: var(--color-muted-text); }\n' +
          '.pt-phone-submit { align-self: end; }\n' +
          '@media (min-width: 768px) {\n  .pt-phone { justify-items: center; align-content: center; }\n  .pt-phone-form { inline-size: min(400px, 100%); grid-template-rows: none; min-block-size: 0; }\n}'
      },
      {
        id: 'steps',
        name: both('خطوة بخطوة', 'Step by step'),
        fit: both('للتسجيل الطويل: سؤال واحد كل مرة', 'For a long sign-up: one question at a time'),
        layout: both(
          [
            'في الأعلى: زر رجوع في البداية، وشريط تقدّم رفيع بعرض الشاشة تحته يقول «الخطوة 1 من 3».',
            'في المنتصف: سؤال واحد بعنوان كبير وسطر شرح، وحقل واحد تحته.',
            'في الأسفل: زر «التالي» بعرض الشاشة ملتصق بأسفلها؛ آخر خطوة يصير زرها «إنشاء الحساب».',
            'من 768px: كل ذلك في عمود أقصاه 480px في منتصف الصفحة.'
          ],
          [
            'At the top: a back key at the start, and a thin progress bar across the screen under it saying «Step 1 of 3».',
            'In the middle: one question as a big title with a line of help, and one field under it.',
            'At the bottom: a «Next» key across the screen, stuck to its bottom; on the last step the key says «Create account».',
            'From 768px: all of it in a column at most 480px wide in the middle of the page.'
          ]
        ),
        tree: h(
          'main.pt-step',
          h(
            'header.pt-step-head',
            h('button.pt-step-back', { type: 'button', 'aria-label': both('رجوع', 'Back') }, '‹'),
            h(
              'div.pt-step-bar',
              {
                role: 'progressbar',
                'aria-valuemin': '1',
                'aria-valuemax': '3',
                'aria-valuenow': '1',
                'aria-label': both('الخطوة 1 من 3', 'Step 1 of 3')
              },
              h('span')
            )
          ),
          h(
            'form.pt-step-form',
            h('p.pt-step-count', both('الخطوة 1 من 3', 'Step 1 of 3')),
            h('h1', both('ما اسمك؟', 'What is your name?')),
            h('p.pt-step-lead', both('يظهر لمن تتعامل معهم', 'Shown to the people you deal with')),
            field('pt-step', both('الاسم', 'Name'), 'text', 'name'),
            submit('pt-step', both('التالي', 'Next'))
          )
        ),
        css:
          '.pt-step' +
          BASE.replace(
            ' {',
            ' { display: grid; grid-template-rows: auto 1fr; gap: var(--space-6); padding: var(--space-4);'
          ) +
          formCss('pt-step') +
          '.pt-step-head { display: grid; gap: var(--space-3); }\n' +
          '.pt-step-back { inline-size: 44px; block-size: 44px; border: 0; border-radius: var(--radius-full); background: var(--color-surface); color: inherit; font-size: var(--font-size-xl); }\n' +
          '.pt-step-bar { block-size: 4px; border-radius: var(--radius-full); background: var(--color-border); overflow: hidden; }\n' +
          '.pt-step-bar span { display: block; inline-size: 33%; block-size: 100%; background: var(--color-primary); }\n' +
          '.pt-step-form { grid-template-rows: auto auto auto auto 1fr; }\n' +
          '.pt-step-count { margin: 0; font-size: var(--font-size-sm); color: var(--color-accent-text); font-weight: 600; }\n' +
          '.pt-step-submit { align-self: end; }\n' +
          '@media (min-width: 768px) {\n  .pt-step { justify-items: center; }\n  .pt-step-head, .pt-step-form { inline-size: min(480px, 100%); }\n  .pt-step-form { grid-template-rows: none; align-content: start; padding-block-start: 10vh; }\n}'
      }
    ]
  };
});
