/* Original, bilingual preview samples for the first set of catalog identities. */
(function (window) {
  'use strict';

  var H = window.Hawiya;
  H.layoutSamples = H.layoutSamples || {};

  function ar(ctx, arabic, english) {
    return ctx.lang === 'ar' ? arabic : english;
  }

  function node(ctx, tag, name, text, children) {
    var className = name
      ? name
          .split(' ')
          .map(function (part) {
            return 'hla-' + part;
          })
          .join(' ')
      : '';
    var el = ctx.el(tag, className, text);
    if (children) el.append.apply(el, children);
    return el;
  }

  function box(ctx, name, children) {
    return node(ctx, 'div', name, undefined, children);
  }

  function headline(ctx, title, subtitle) {
    var children = [node(ctx, 'h3', 'heading', title)];
    if (subtitle) children.push(node(ctx, 'p', 'muted', subtitle));
    return box(ctx, 'headline', children);
  }

  function textList(ctx, name, values) {
    return box(
      ctx,
      name,
      values.map(function (text) {
        return node(ctx, 'span', '', text);
      })
    );
  }

  function decorate(el) {
    el.setAttribute('aria-hidden', 'true');
    return el;
  }

  function button(ctx, name, text) {
    var b = node(ctx, 'button', name, text);
    b.type = 'button';
    return b;
  }

  var css = `
.hla-shell { box-sizing: border-box; min-inline-size: 0; color: var(--color-on-surface); font-family: var(--font-body, inherit); }
.hla-shell *, .hla-shell *::before, .hla-shell *::after { box-sizing: border-box; }
.hla-shell h3, .hla-shell p { margin: 0; }
.hla-heading { font-family: var(--font-heading, inherit); font-size: clamp(1.15rem, 1rem + 1.3vw, 1.8rem); line-height: 1.2; }
.hla-muted { color: var(--color-muted-text, var(--color-on-surface)); margin-block-start: .32rem !important; font-size: .78rem; }
.hla-shell button { font: inherit; cursor: pointer; }
.hla-shell button:focus-visible, .hla-shell input:focus-visible { outline: 3px solid var(--color-primary); outline-offset: 3px; }
.hla-plain-action { background: var(--color-surface); color: var(--color-on-surface); border: 1px solid var(--color-border); padding: .35rem .65rem; border-radius: .4rem; }
.hla-accent { background: var(--color-primary); color: var(--color-on-primary); border: 0; padding: .44rem .7rem; border-radius: var(--radius-md, .5rem); }
.hla-paper { padding: .85rem; background: var(--color-surface); border: 1px solid var(--color-border); }
.hla-glass { overflow: hidden; border-radius: var(--radius-lg, 1rem); border: 1px solid var(--color-border); }
.hla-landscape { position: relative; min-block-size: 8.8rem; isolation: isolate; display: grid; align-items: end; overflow: hidden; padding: .8rem; background: linear-gradient(165deg,#b0d7ee 0%, #6e9ac4 48%, #486983 100%); }
.hla-landscape::before, .hla-landscape::after { content: ''; position: absolute; inset: 28% -5% -45%; z-index: -1; }
.hla-landscape::before { background: #697e87; clip-path: polygon(0 68%,23% 16%,41% 48%,62% 0,82% 35%,100% 17%,100% 100%,0 100%); }
.hla-landscape::after { background: #284652; clip-path: polygon(0 60%,18% 42%,35% 67%,65% 33%,78% 41%,100% 28%,100% 100%,0 100%); }
.hla-glassbar { position: absolute; inset: .52rem .6rem auto; display: flex; gap: .9rem; justify-content: space-between; padding: .48rem .68rem; border: 1px solid #ffffff91; background: #ffffffe3; color: #183249; border-radius: 2rem; font-weight: 650; font-size: .72rem; flex-wrap: wrap; }
@supports (backdrop-filter: blur(10px)) { .hla-glassbar { background: #ffffff9c; backdrop-filter: blur(10px) saturate(145%); } }
.hla-landscape .hla-headline { color: #fff; }
.hla-landscape .hla-muted { color: #fff; }
.hla-glass-copy { padding: .7rem .85rem; background: var(--color-surface); font-size: .82rem; }
.hla-adaptive { padding: .75rem; background: color-mix(in srgb,var(--color-primary) 12%,var(--color-surface)); border-radius: 1.3rem; }
.hla-tone-label { padding: .3rem 0 .55rem; font-size: .78rem; color: var(--color-on-surface); }
.hla-shapes { display: grid; grid-template-columns: 1.65fr 1fr; gap: .42rem; align-items: stretch; }
.hla-shapes > div { padding: .65rem .7rem; min-block-size: 3.1rem; font-weight: 680; font-size: .78rem; }
.hla-shape-lead { grid-row: span 2; display: grid; align-items: end; border-radius: 1.85rem .48rem .48rem 1.85rem; background: var(--color-primary); color: var(--color-on-primary); font-size: 1.15rem !important; }
.hla-shape-top { border-radius: 2rem; background: color-mix(in srgb,var(--color-primary) 21%,var(--color-surface)); }
.hla-shape-bottom { border-radius: .42rem 1.25rem 1.25rem .42rem; background: var(--color-surface); }
.hla-swatches { display: flex; flex-wrap: wrap; gap: .35rem; margin-block-start: .58rem; }
.hla-swatches .hla-plain-action[aria-pressed="true"] { border-color: var(--color-primary); box-shadow: inset 0 -2px var(--color-primary); }
.hla-adaptive[data-tone='evening'] .hla-shape-lead { border-radius: .58rem 1.65rem 1.65rem .58rem; background: var(--color-secondary); color: var(--color-on-secondary); }
.hla-adaptive[data-tone='evening'] .hla-shape-top { border-radius: .65rem; background: color-mix(in srgb,var(--color-secondary) 20%,var(--color-surface)); }
.hla-adaptive[data-tone='evening'] .hla-shape-bottom { border-radius: 2rem; }
.hla-bento { display: grid; grid-template-columns: minmax(0,2fr) minmax(0,1fr); gap: .48rem; }
.hla-bento > div { padding: .72rem; min-inline-size: 0; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: .8rem; }
.hla-bento .hla-bento-lead { grid-row: span 2; min-block-size: 8.1rem; display: grid; align-content: end; background: var(--color-primary); color: var(--color-on-primary); border-color: transparent; }
.hla-bento-lead .hla-muted { color: inherit; }
.hla-bento-number { display: block; font-family: var(--font-heading, inherit); font-size: clamp(1.1rem, 1rem + 1vw, 1.62rem); }
.hla-dotcase { background: #141414; color: #fafafa; padding: .8rem; border-radius: .6rem; }
.hla-dotcase .hla-muted { color: #eee; }
.hla-dotline { display: flex; direction: ltr; gap: .42rem; margin: .62rem 0; align-items: center; }
.hla-digit { display: grid; grid-template-columns: repeat(3, .28rem); gap: .135rem; }
.hla-pixel { inline-size: .28rem; block-size: .28rem; background: #383838; border-radius: 50%; }
.hla-pixel-on { background: #f1f1f1; }
.hla-dotcolon { display: grid; gap: .37rem; }
.hla-dotstatus { padding-block-start: .4rem; border-block-start: 1px solid #656565; font-size: .72rem; }
.hla-dotstatus::before { content: ''; display: inline-block; inline-size: .42rem; block-size: .42rem; border-radius: 50%; background: #ff5a64; margin-inline-end: .35rem; }
.hla-riso { position: relative; isolation: isolate; display: grid; grid-template-columns: minmax(0,1.2fr) minmax(0,1fr); min-block-size: 9.8rem; padding: .82rem; overflow: hidden; border: 2px solid #2a1646; color: #2a1646; background: #faf1de; }
.hla-riso .hla-headline { align-self: end; }
.hla-riso .hla-heading { font-size: clamp(1.3rem, 1rem + 2.25vw, 2.35rem); }
.hla-riso .hla-muted { color: #3a2258; }
.hla-riso-art { position: relative; min-height: 6rem; }
.hla-riso-art::before, .hla-riso-art::after { position: absolute; content: ''; inset: 4% 0 8%; mix-blend-mode: multiply; }
.hla-riso-art::before { background: radial-gradient(circle,#3a205a 32%,transparent 48%) 0 0 / 5px 5px, #bb77df; clip-path: polygon(26% 0,92% 15%,100% 76%,46% 100%,0 65%,2% 25%); }
.hla-riso-art::after { inset: 20% 0 0 12%; background: radial-gradient(circle,#1b5566 24%,transparent 41%) 0 0 / 5px 5px, #79dbde; clip-path: polygon(21% 0,95% 21%,90% 79%,27% 100%,0 56%); }
.hla-parallel { display: grid; grid-template-columns: minmax(0,1fr) minmax(0,1fr); direction: ltr; border-block: 2px solid var(--color-on-surface); }
.hla-parallel > section { padding: .66rem .7rem; }
.hla-parallel > section + section { border-left: 1px solid var(--color-border); }
.hla-parallel > section h3 { font: 700 clamp(1rem, .9rem + .65vw, 1.35rem) / 1.3 var(--font-heading, inherit); }
.hla-parallel > section p { margin-block-start: .55rem; font-size: .78rem; line-height: 1.6; }
.hla-sadu { overflow: hidden; background: #f8eddf; color: #3b1c19; }
.hla-sadu-band { display: flex; align-items: center; justify-content: space-around; gap: .18rem; overflow: hidden; padding: .28rem .2rem; border-block: 2px solid #491921; background: #6c1c2e; }
.hla-sadu-band > span { flex: 0 0 .9rem; block-size: .9rem; background: #eab291; transform: rotate(45deg) scale(.75); box-shadow: inset 0 0 0 .14rem #6c1c2e, inset 0 0 0 .23rem #f6d2b3; }
.hla-sadu-band > span:nth-child(2n) { inline-size: .63rem; flex-basis: .63rem; block-size: .63rem; background: #cd7355; }
.hla-sadu .hla-headline { padding: .72rem .9rem; }
.hla-sadu .hla-muted { color: #633734; }
.hla-epaper { border: 1px solid #c5beae; color: #292720; background: repeating-linear-gradient(0deg,transparent 0 21px,#d6d0c2 22px 23px), #f6f1e4; padding: .7rem .75rem; }
.hla-epaper .hla-muted { color: #4c473b; }
.hla-epaper-entry { margin-block: .55rem 0 !important; font-size: .85rem; line-height: 23px; }
.hla-mark { background: #f2dda0; color: #302411; padding: .07em .14em; }
.hla-contrast { border: 3px solid #181818; background: #fff; color: #161616; padding: .68rem; }
.hla-contrast .hla-heading { font-size: clamp(1.25rem,1rem + 1.35vw,1.8rem); }
.hla-contrast .hla-field { display: grid; gap: .32rem; margin-block-start: .7rem; font-weight: 730; font-size: .83rem; }
.hla-contrast .hla-field input { min-inline-size: 0; padding: .42rem .55rem; border: 2px solid #161616; color: #161616; background: #fff; font: inherit; }
.hla-contrast .hla-field input:focus-visible, .hla-contrast button:focus-visible { outline-color: #131313; }
.hla-contrast-action { margin-block-start: .55rem; padding: .34rem .65rem; color: #141414; background: #ffe450; border: 2px solid #171717; font-weight: 760 !important; }
.hla-contrast-status { margin-block-start: .45rem !important; font-size: .74rem; }
.hla-poster { position: relative; isolation: isolate; padding: .9rem; background: #faf0cb; color: #451032; overflow: hidden; }
.hla-poster-ink { position: absolute; z-index: -1; inset: -18% -15% -21% 38%; border-radius: 45% 64% 52% 60%; transform: rotate(-17deg); border: .65rem dashed #94245f; background: repeating-linear-gradient(22deg,#ffd35e 0 18px,#f6a94b 19px 27px,#ffd35e 27px 32px); opacity: .58; }
.hla-poster .hla-heading { font-size: clamp(1.65rem, 1.2rem + 2.85vw, 2.8rem); text-wrap: balance; max-inline-size: 18rem; }
.hla-poster .hla-muted { color: #4f1539; }
.hla-poster-ticket { display: inline-block; padding: .33rem .5rem; margin-block-start: .5rem; background: #581540; color: #fff4d9; border: 1px dashed #fff4d9; font-size: .76rem; font-weight: 700; }
.hla-command { padding: .7rem; border: 1px solid var(--color-border); background: var(--color-background); }
.hla-command-card { padding: .3rem; margin: 0 auto; max-inline-size: 29rem; border: 1px solid var(--color-border); border-radius: .65rem; background: var(--color-surface); box-shadow: 0 .45rem .8rem #0002; }
.hla-command-input { inline-size: 100%; min-inline-size: 0; border: 1px solid var(--color-border); border-radius: .3rem; background: var(--color-background); color: var(--color-on-surface); padding: .46rem .55rem; font: inherit; }
.hla-command-list { display: grid; gap: .1rem; margin-block-start: .28rem; }
.hla-command-row { display: flex; align-items: center; justify-content: space-between; gap: .35rem; font-size: .77rem; padding: .35rem .47rem; }
.hla-command-row[hidden] { display: none; }
.hla-command-row:nth-child(odd) { background: color-mix(in srgb,var(--color-primary) 9%,var(--color-surface)); }
.hla-command-row kbd { direction: ltr; flex: none; border: 1px solid var(--color-border); border-radius: .2rem; padding: .09rem .23rem; background: var(--color-background); font-size: .67rem; }
.hla-flow { padding: .7rem; background: radial-gradient(circle,var(--color-border) 1px,transparent 1px) 0 0 / 9px 9px, var(--color-background); border: 1px solid var(--color-border); }
.hla-flowplot { display: grid; grid-template-columns: minmax(0,1fr) .75rem minmax(0,1fr) .75rem minmax(0,1fr); align-items: center; direction: ltr; margin-block-start: .55rem; }
.hla-flow-node { padding: .48rem .22rem; border: 1px solid var(--color-border); border-radius: .32rem; color: var(--color-on-surface); background: var(--color-surface); text-align: center; font-size: .72rem; }
.hla-flow-node strong { display: block; font-size: .85rem; margin-block-end: .2rem; }
.hla-flow-node:last-child { border-style: dashed; border-color: var(--color-primary); }
.hla-flow-edge { block-size: 2px; background: var(--color-primary); }
.hla-editor { display: grid; grid-template-columns: minmax(0,1fr) minmax(0,2.3fr) minmax(0,1fr); min-block-size: 8.8rem; border: 1px solid var(--color-border); background: var(--color-background); overflow: hidden; }
.hla-editor-panel { font-size: .68rem; padding: .48rem .25rem; background: var(--color-surface); overflow-wrap: anywhere; }
.hla-editor-panel span { display: block; padding: .18rem .1rem; border-block-end: 1px solid var(--color-border); }
.hla-editor-panel span:first-child { font-weight: 725; }
.hla-editor-center { display: grid; justify-items: center; align-content: center; gap: .3rem; padding: .3rem; }
.hla-editor-artboard { position: relative; display: grid; place-items: center; inline-size: min(80%,8rem); block-size: 4.25rem; background: var(--color-surface); border: 1px solid var(--color-primary); }
.hla-editor-artboard::after { content: ''; inline-size: 48%; block-size: 45%; border-radius: 35% 65% 47% 53%; background: var(--color-secondary); }
.hla-editor-tools { display: flex; align-items: center; justify-content: center; gap: .35rem; flex-wrap: wrap; padding: .18rem .38rem; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: 2rem; box-shadow: 0 .25rem .45rem #0002; font-size: .63rem; }
.hla-research { display: grid; grid-template-columns: minmax(0,2fr) minmax(0,1fr); gap: .33rem; background: var(--color-background); padding: .43rem; }
.hla-research-doc { background: #fff; color: #252522; padding: .53rem; box-shadow: 0 .1rem .36rem #0002; font-size: .75rem; line-height: 1.6; }
.hla-research-doc .hla-heading { font-size: 1rem; }
.hla-research-doc p { margin-block-start: .5rem; }
.hla-note { padding: .42rem; background: var(--color-surface); color: var(--color-on-surface); border-inline-start: 3px solid var(--color-primary); font-size: .68rem; align-self: start; margin-block-start: 1.7rem; }
@media (max-width: 390px) {
  .hla-glassbar { gap: .45rem; }
  .hla-parallel > section { padding-inline: .42rem; }
  .hla-bento > div { padding-inline: .48rem; }
  .hla-flow-node { font-size: .65rem; }
}
`;

  function glassNavigation(ctx) {
    return box(ctx, 'shell glass', [
      box(ctx, 'landscape', [
        textList(ctx, 'glassbar', [
          ar(ctx, 'دروب', 'Trails'),
          ar(ctx, 'الوجهات', 'Destinations'),
          ar(ctx, 'دليل الرحلة', 'Trip guide')
        ]),
        headline(ctx, ar(ctx, 'على حافة المضيق', 'Along the inlet'))
      ]),
      node(ctx, 'p', 'glass-copy', ar(ctx, 'ثلاث وقفات للمشي قرب الماء.', 'Three walking stops close to the water.'))
    ]);
  }

  function adaptiveTones(ctx) {
    var day = button(ctx, 'plain-action', ar(ctx, 'صباحي', 'Morning'));
    var dusk = button(ctx, 'plain-action', ar(ctx, 'مسائي', 'Evening'));
    var shell = box(ctx, 'shell adaptive', [
      headline(ctx, ar(ctx, 'روتين اليوم', 'Today’s routine')),
      node(ctx, 'p', 'tone-label', ar(ctx, 'اضبط نبرة الألوان', 'Set your color tone')),
      box(ctx, 'shapes', [
        box(ctx, 'shape-lead', [node(ctx, 'span', '', ar(ctx, 'تمارين تمدد', 'Stretch break'))]),
        box(ctx, 'shape-top', [node(ctx, 'span', '', ar(ctx, 'اشرب ماء', 'Drink water'))]),
        box(ctx, 'shape-bottom', [node(ctx, 'span', '', ar(ctx, 'مشي قصير', 'Short walk'))])
      ]),
      box(ctx, 'swatches', [day, dusk])
    ]);

    function select(tone) {
      shell.dataset.tone = tone;
      day.setAttribute('aria-pressed', String(tone === 'morning'));
      dusk.setAttribute('aria-pressed', String(tone === 'evening'));
    }

    day.addEventListener('click', function () {
      select('morning');
    });
    dusk.addEventListener('click', function () {
      select('evening');
    });
    select('morning');
    return shell;
  }

  function weightedBento(ctx) {
    return box(ctx, 'shell bento', [
      box(ctx, 'bento-lead', [
        headline(
          ctx,
          ar(ctx, 'رتّب مشروعك', 'Organize your project'),
          ar(ctx, 'الملفات والمهام في مساحة واحدة', 'Files and tasks in one space')
        )
      ]),
      box(ctx, '', [
        node(ctx, 'strong', 'bento-number', ctx.num(24)),
        node(ctx, 'p', 'muted', ar(ctx, 'ملفًا منظّمًا', 'Organized files'))
      ]),
      box(ctx, '', [
        node(ctx, 'strong', 'bento-number', ctx.num(3)),
        node(ctx, 'p', 'muted', ar(ctx, 'مراجعات مفتوحة', 'Open reviews'))
      ])
    ]);
  }

  var digitPatterns = { 1: '010110010010111', 2: '111001111100111', 4: '101101111001001', 8: '111101111101111' };

  function dotMatrix(ctx) {
    var colon = box(ctx, 'dotcolon', [node(ctx, 'span', 'pixel pixel-on'), node(ctx, 'span', 'pixel pixel-on')]);
    var figures = '1248'.split('').map(function (digit) {
      return box(
        ctx,
        'digit',
        digitPatterns[digit].split('').map(function (pixel) {
          return node(ctx, 'span', pixel === '1' ? 'pixel pixel-on' : 'pixel');
        })
      );
    });
    figures.splice(2, 0, colon);
    var line = box(ctx, 'dotline', figures);
    line.setAttribute('role', 'img');
    line.setAttribute('aria-label', ar(ctx, 'الساعة اثنتا عشرة وثمان وأربعون دقيقة', '12:48'));
    return box(ctx, 'shell dotcase', [
      headline(ctx, ar(ctx, 'ساعة المكتب', 'Desk clock')),
      line,
      node(ctx, 'p', 'dotstatus', ar(ctx, 'التنبيه مفعّل', 'Alarm set'))
    ]);
  }

  function risograph(ctx) {
    return box(ctx, 'shell riso', [
      headline(ctx, ar(ctx, 'أثر الحبر', 'Ink traces'), ar(ctx, 'معرض مطبوعات مستقلّة', 'Independent print exhibition')),
      decorate(box(ctx, 'riso-art', []))
    ]);
  }

  function parallel(ctx) {
    var english = node(ctx, 'section', '', undefined, [
      node(ctx, 'h3', '', 'Along the shore'),
      node(ctx, 'p', '', 'The path follows the water to the old fishing harbor.')
    ]);
    var arabic = node(ctx, 'section', '', undefined, [
      node(ctx, 'h3', '', 'على امتداد الساحل'),
      node(ctx, 'p', '', 'يتبع الممر حافة الماء حتى ميناء الصيد القديم.')
    ]);
    english.dir = 'ltr';
    english.lang = 'en';
    arabic.dir = 'rtl';
    arabic.lang = 'ar';
    return box(ctx, 'shell parallel', [english, arabic]);
  }

  function geometricSadu(ctx) {
    function band() {
      return decorate(
        box(
          ctx,
          'sadu-band',
          Array.from({ length: 12 }, function () {
            return node(ctx, 'span', '');
          })
        )
      );
    }
    return box(ctx, 'shell sadu', [
      band(),
      headline(
        ctx,
        ar(ctx, 'بيت النسيج', 'The weaving house'),
        ar(ctx, 'مختارات من أعمال النسّاجات', 'Selected work from local weavers')
      ),
      band()
    ]);
  }

  function electronicPaper(ctx) {
    return box(ctx, 'shell epaper', [
      headline(
        ctx,
        ar(ctx, 'دفتر الميدان', 'Field notebook'),
        ar(ctx, 'الثلاثاء · مسار الوادي', 'Tuesday · Valley trail')
      ),
      node(
        ctx,
        'p',
        'epaper-entry',
        ar(ctx, 'مساءً يطول ظل الصخور عند المنعطف.', 'At dusk the rock shadows grow longer at the bend.')
      ),
      node(ctx, 'p', 'epaper-entry', undefined, [
        node(ctx, 'mark', 'mark', ar(ctx, 'راجِع خريطة المسار', 'Check the route map'))
      ])
    ]);
  }

  function clearContrast(ctx) {
    var input = node(ctx, 'input', '');
    input.type = 'email';
    input.value = 'reader@example.com';
    var label = node(ctx, 'label', 'field', undefined, [
      node(ctx, 'span', '', ar(ctx, 'البريد الإلكتروني', 'Email address')),
      input
    ]);
    var action = button(ctx, 'contrast-action', ar(ctx, 'حفظ البريد', 'Save email'));
    var status = node(ctx, 'p', 'contrast-status', '');
    status.setAttribute('aria-live', 'polite');
    action.addEventListener('click', function () {
      status.textContent =
        input.validity.valid && input.value
          ? ar(ctx, '✓ تم حفظ البريد في المعاينة.', '✓ Email saved in this preview.')
          : ar(ctx, 'أدخل بريدًا صالحًا.', 'Enter a valid email.');
    });
    return box(ctx, 'shell contrast', [
      headline(ctx, ar(ctx, 'بيانات التواصل', 'Contact details')),
      label,
      action,
      status
    ]);
  }

  function handDrawnPoster(ctx) {
    return box(ctx, 'shell poster', [
      decorate(box(ctx, 'poster-ink', [])),
      headline(ctx, ar(ctx, 'ليلة الإيقاع', 'Rhythm after dark'), ar(ctx, 'الجمعة · ٢٦ يونيو', 'Friday · 26 June')),
      node(ctx, 'span', 'poster-ticket', ar(ctx, 'تذاكر العرض', 'Show tickets'))
    ]);
  }

  function keyboardCommands(ctx) {
    var commands = [
      [ar(ctx, 'فتح ملاحظات الاجتماع', 'Open meeting notes'), 'Ctrl 1'],
      [ar(ctx, 'البحث في الملفات', 'Search files'), 'Ctrl 2'],
      [ar(ctx, 'عرض تقويم الفريق', 'Show team calendar'), 'Ctrl 3']
    ];
    var search = node(ctx, 'input', 'command-input');
    search.type = 'search';
    search.placeholder = ar(ctx, 'ابحث عن أمر', 'Find a command');
    search.setAttribute('aria-label', search.placeholder);
    var rows = commands.map(function (command) {
      return box(ctx, 'command-row', [node(ctx, 'span', '', command[0]), node(ctx, 'kbd', '', command[1])]);
    });
    search.addEventListener('input', function () {
      var term = search.value.trim().toLowerCase();
      rows.forEach(function (row, i) {
        row.hidden = !commands[i][0].toLowerCase().includes(term);
      });
    });
    return box(ctx, 'shell command', [box(ctx, 'command-card', [search, box(ctx, 'command-list', rows)])]);
  }

  function connectedWorkflow(ctx) {
    var steps = [
      [ar(ctx, 'نموذج', 'Form'), ar(ctx, 'وصل طلب', 'Received')],
      [ar(ctx, 'مراجعة', 'Review'), ar(ctx, 'تم التحقق', 'Verified')],
      [ar(ctx, 'إشعار', 'Notice'), ar(ctx, 'قيد الانتظار', 'Queued')]
    ];
    var nodes = steps.map(function (step) {
      var value = box(ctx, 'flow-node', [node(ctx, 'strong', '', step[0]), node(ctx, 'span', '', step[1])]);
      value.dir = ctx.lang === 'ar' ? 'rtl' : 'ltr';
      return value;
    });
    var plot = box(ctx, 'flowplot', [
      nodes[0],
      decorate(box(ctx, 'flow-edge', [])),
      nodes[1],
      decorate(box(ctx, 'flow-edge', [])),
      nodes[2]
    ]);
    if (ctx.lang === 'ar') plot.style.direction = 'rtl';
    return box(ctx, 'shell flow', [headline(ctx, ar(ctx, 'معالجة طلب جديد', 'Process a new request')), plot]);
  }

  function floatingEditor(ctx) {
    return box(ctx, 'shell editor', [
      textList(ctx, 'editor-panel', [
        ar(ctx, 'الطبقات', 'Layers'),
        ar(ctx, 'الخلفية', 'Background'),
        ar(ctx, 'الشكل', 'Shape')
      ]),
      box(ctx, 'editor-center', [
        decorate(box(ctx, 'editor-artboard', [])),
        textList(ctx, 'editor-tools', [ar(ctx, 'تحديد', 'Select'), ar(ctx, 'رسم', 'Draw'), ar(ctx, 'تكبير', 'Zoom')])
      ]),
      textList(ctx, 'editor-panel', [
        ar(ctx, 'التفاصيل', 'Details'),
        ar(ctx, 'اللون', 'Color'),
        ar(ctx, 'الحجم', 'Size')
      ])
    ]);
  }

  function researchReader(ctx) {
    var title = headline(ctx, ar(ctx, 'الظل في الساحات العامة', 'Shade in public squares'));
    var paragraph = node(ctx, 'p', '', undefined, [
      node(
        ctx,
        'span',
        '',
        ar(ctx, 'قارن الفريق درجات الحرارة وقت الظهيرة في ', 'The team compared midday temperatures in ')
      ),
      node(ctx, 'mark', 'mark', ar(ctx, 'ثلاث ساحات مظللة', 'three shaded squares')),
      node(ctx, 'span', '', ar(ctx, ' عبر أسبوع واحد.', ' over one week.'))
    ]);
    return box(ctx, 'shell research', [
      node(ctx, 'article', 'research-doc', undefined, [title, paragraph]),
      node(
        ctx,
        'aside',
        'note',
        ar(ctx, 'ملاحظة · راجِع طريقة اختيار المواقع.', 'Note · Check how the sites were selected.')
      )
    ]);
  }

  H.layoutSamples.a = {
    css: css,
    drawings: {
      'glass-navigation': glassNavigation,
      'adaptive-tones-shapes': adaptiveTones,
      'weighted-bento': weightedBento,
      'dot-matrix-display': dotMatrix,
      'risograph-print': risograph,
      'parallel-bilingual': parallel,
      'geometric-sadu': geometricSadu,
      'electronic-paper': electronicPaper,
      'clear-contrast': clearContrast,
      'hand-drawn-poster': handDrawnPoster,
      'keyboard-commands': keyboardCommands,
      'connected-workflow': connectedWorkflow,
      'floating-editor-panel': floatingEditor,
      'research-reader': researchReader
    }
  };
})(window);
