/* Visual choices, original examples and export guidance for the design details. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    var H = (root.Hawiya = root.Hawiya || {});
    H.designDetailVisual = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function text(ar, en) {
    return { ar: ar, en: en };
  }

  function option(id, ar, en, arGuidance, enGuidance, values) {
    var result = { id: id, label: text(ar, en), guidance: text(arGuidance, enGuidance) };
    if (values) result.values = values;
    return result;
  }

  function define(id, label, options, draw) {
    return {
      id: id,
      label: label,
      options: options,
      render: function (ctx, optionId) {
        var selected =
          options.find(function (item) {
            return item.id === optionId;
          }) || options[0];
        var sample = ctx.el('div', 'dv-sample');
        sample.dataset.variant = selected.id;
        Object.keys(selected.values || {}).forEach(function (key) {
          sample.style.setProperty('--dv-' + key, selected.values[key]);
        });
        draw(ctx, sample, selected);
        return sample;
      }
    };
  }

  function label(ctx, parent, ar, en) {
    parent.appendChild(ctx.el('span', 'dv-label', ctx.t(text(ar, en))));
  }

  function layoutValues(max, columns, tablet, gutter) {
    return { 'content-max': max, columns: columns, 'tablet-columns': tablet, 'mobile-columns': '4', gutter: gutter };
  }

  function grid(ctx, sample, selected) {
    var widths = [
      { id: 'mobile', title: text('جوال', 'Phone'), columns: selected.values['mobile-columns'] },
      { id: 'tablet', title: text('لوحي', 'Tablet'), columns: selected.values['tablet-columns'] },
      { id: 'desktop', title: text('كمبيوتر', 'Desktop'), columns: selected.values.columns }
    ];
    var controls = ctx.el('div', 'dv-controls');
    controls.setAttribute('role', 'group');
    controls.setAttribute('aria-label', ctx.t(text('عرض المثال', 'Example width')));
    var frame = ctx.el('div', 'dv-grid-frame');
    var rails = ctx.el('div', 'dv-grid-rails');
    rails.setAttribute('aria-hidden', 'true');
    var contents = ctx.el('div', 'dv-grid-content');
    [text('نظرة عامة', 'Overview'), text('أحدث الأعمال', 'Recent work'), text('الاكتشاف', 'Explore')].forEach(
      function (entry) {
        contents.appendChild(ctx.el('div', 'dv-grid-card', ctx.t(entry)));
      }
    );
    frame.append(rails, contents);
    var buttons = [];
    function show(width) {
      frame.dataset.width = width.id;
      frame.style.setProperty('--dv-preview-columns', width.columns);
      rails.replaceChildren();
      for (var column = 0; column < Number(width.columns); column++) {
        rails.appendChild(ctx.el('i'));
      }
      buttons.forEach(function (button) {
        button.setAttribute('aria-pressed', String(button.dataset.width === width.id));
      });
    }

    widths.forEach(function (width) {
      var button = ctx.el('button', 'dv-control', ctx.t(width.title));
      button.type = 'button';
      button.dataset.width = width.id;
      button.addEventListener('click', function () {
        show(width);
      });
      buttons.push(button);
      controls.appendChild(button);
    });
    sample.append(controls, frame);
    show(widths[2]);
  }

  function surfaces(ctx, sample) {
    var page = ctx.el('div', 'dv-surface-page');
    var inset = ctx.el('div', 'dv-surface-inset');
    var card = ctx.el('div', 'dv-surface-card');
    var overlay = ctx.el('div', 'dv-surface-overlay');
    label(ctx, page, 'الصفحة', 'Page');
    label(ctx, inset, 'شريط داخلي', 'Inset area');
    label(ctx, card, 'بطاقة محتوى', 'Content card');
    label(ctx, overlay, 'قائمة عائمة', 'Floating menu');
    overlay.appendChild(ctx.el('span', 'dv-surface-item', ctx.t(text('عرض التفاصيل', 'View details'))));
    page.append(inset, card, overlay);
    sample.appendChild(page);
  }

  function media(ctx, sample) {
    var stage = ctx.el('div', 'dv-image-stage');
    var picture = ctx.el('canvas', 'dv-image-art');
    picture.width = 640;
    picture.height = 400;
    picture.setAttribute('role', 'img');
    picture.setAttribute(
      'aria-label',
      ctx.t(text('عبوة عاجية على منصة بجانب نبات', 'Ivory package on a block beside a plant'))
    );
    var brush = picture.getContext('2d');
    if (brush) {
      var gradient = brush.createLinearGradient(0, 0, 640, 400);
      gradient.addColorStop(0, '#e7c8a2');
      gradient.addColorStop(1, '#9f6b53');
      brush.fillStyle = gradient;
      brush.fillRect(0, 0, 640, 400);
      brush.fillStyle = '#f3dfbe';
      brush.beginPath();
      brush.arc(220, 135, 130, 0, Math.PI * 2);
      brush.fill();
      brush.fillStyle = '#bc8767';
      brush.fillRect(0, 307, 640, 93);
      brush.fillStyle = '#8f7159';
      brush.fillRect(274, 315, 237, 85);
      brush.fillStyle = '#ccab82';
      brush.fillRect(247, 290, 237, 87);
      brush.fillStyle = '#f9ead0';
      brush.fillRect(347, 117, 98, 183);
      brush.fillStyle = '#e6c89e';
      brush.fillRect(423, 117, 22, 183);
      brush.fillStyle = '#74674b';
      brush.fillRect(369, 104, 54, 13);
      brush.fillRect(366, 173, 39, 3);
      brush.fillRect(366, 185, 49, 2);
      brush.fillRect(366, 193, 31, 2);
      brush.fillStyle = '#426051';
      brush.beginPath();
      brush.ellipse(190, 251, 42, 15, -0.6, 0, Math.PI * 2);
      brush.ellipse(189, 226, 40, 11, 0.8, 0, Math.PI * 2);
      brush.fill();
      brush.fillRect(187, 227, 3, 75);
      brush.fillStyle = '#6b5a48';
      brush.fillRect(165, 280, 43, 29);
    }
    stage.appendChild(picture);
    sample.appendChild(stage);
  }

  function borders(ctx, sample) {
    var demo = ctx.el('div', 'dv-border-list');
    [
      { title: text('عناصر العرض', 'Display items'), selected: false },
      { title: text('العنصر المحدد', 'Selected item'), selected: true },
      { title: text('عناصر الأرشيف', 'Archived items'), selected: false }
    ].forEach(function (entry) {
      var row = ctx.el('div', 'dv-border-row', ctx.t(entry.title));
      if (entry.selected) row.dataset.selected = 'true';
      demo.appendChild(row);
    });
    sample.appendChild(demo);
  }

  function background(ctx, sample) {
    var section = ctx.el('div', 'dv-background-section');
    section.appendChild(ctx.el('span', 'dv-background-heading', ctx.t(text('مساحة للأفكار', 'Space for ideas'))));
    section.appendChild(
      ctx.el('span', 'dv-background-copy', ctx.t(text('واجهة تبرز المحتوى', 'A surface that highlights content')))
    );
    sample.appendChild(section);
  }

  function illustrations(ctx, sample) {
    var row = ctx.el('div', 'dv-illustrations');
    [
      { id: 'start', name: text('ابدأ مشروعًا', 'Start a project') },
      { id: 'done', name: text('تم الحفظ', 'Saved') }
    ].forEach(function (example) {
      var card = ctx.el('div', 'dv-illustration-card');
      var art = ctx.el('div', 'dv-illustration-art');
      art.dataset.subject = example.id;
      art.setAttribute('aria-hidden', 'true');
      art.append(ctx.el('i'), ctx.el('i'), ctx.el('i'));
      card.append(art, ctx.el('span', 'dv-label', ctx.t(example.name)));
      row.appendChild(card);
    });
    sample.appendChild(row);
  }

  function logos(ctx, sample, selected) {
    var row = ctx.el('div', 'dv-logo-grid');
    [
      { size: 'wide', mode: 'light', name: text('رأس الصفحة', 'Page header') },
      { size: 'compact', mode: 'dark', name: text('مساحة ضيقة', 'Narrow space') }
    ].forEach(function (example) {
      var tile = ctx.el('div', 'dv-logo-tile');
      tile.dataset.mode = example.mode;
      var frame = ctx.el('div', 'dv-logo-frame');
      var hasSymbol = selected.id !== 'wordmark';
      var hasName = selected.id === 'wordmark' || (selected.id === 'adaptive' && example.size === 'wide');
      if (hasSymbol) {
        var symbol = ctx.el('span', 'dv-logo-symbol', ctx.t(text('م', 'M')));
        if (hasName) symbol.setAttribute('aria-hidden', 'true');
        else {
          symbol.setAttribute('role', 'img');
          symbol.setAttribute('aria-label', ctx.t(text('مرسى', 'Marsa')));
        }
        frame.appendChild(symbol);
      }
      if (hasName) frame.appendChild(ctx.el('span', 'dv-logo-name', ctx.t(text('مرسى', 'Marsa'))));
      tile.append(frame, ctx.el('span', 'dv-logo-context', ctx.t(example.name)));
      row.appendChild(tile);
    });
    sample.appendChild(row);
  }

  return [
    define(
      'layout-grid',
      text('شبكة التخطيط المتجاوبة', 'Responsive layout grid'),
      [
        option(
          'balanced',
          'شبكة متوازنة',
          'Balanced grid',
          'استخدم 4 أعمدة للجوال و8 للوحيات و12 للكمبيوتر، بحاوية قصوى 70rem وفاصل 1.5rem. اجعل البطاقات صفًا واحدًا على الجوال.',
          'Use 4 columns on phones, 8 on tablets and 12 on desktops with a 70rem maximum container and a 1.5rem gutter. Stack cards on phones.',
          layoutValues('70rem', '12', '8', '1.5rem')
        ),
        option(
          'editorial',
          'شبكة تحريرية',
          'Editorial grid',
          'اجعل الحاوية القصوى 58rem. استخدم 4/6/8 أعمدة، واترك مساحة أكبر للمحتوى الرئيسي من المحتوى المساند.',
          'Cap the container at 58rem and use 4/6/8 columns. Give the main story more room than supporting content.',
          layoutValues('58rem', '8', '6', '1rem')
        ),
        option(
          'wide',
          'شبكة واسعة',
          'Wide grid',
          'استخدم حاوية قصوى 90rem مع 4/8/12 عمودًا وفاصل 1.125rem للكتالوجات وصفحات البيانات.',
          'Use a 90rem maximum container, 4/8/12 columns and a 1.125rem gutter for catalogs and data views.',
          layoutValues('90rem', '12', '8', '1.125rem')
        )
      ],
      grid
    ),
    define(
      'surface-layers',
      text('طبقات الأسطح', 'Surface layers'),
      [
        option(
          'flat',
          'أسطح مسطّحة',
          'Flat surfaces',
          'استخدم حدودًا رفيعة للبطاقات بدل ظلها، واحفظ الظل المتوسط للوحات العائمة.',
          'Separate cards with a thin border and reserve a medium shadow for floating surfaces.',
          {
            'card-shadow': 'none',
            'card-border': 'var(--color-border)',
            'inset-fill': 'var(--color-background)',
            'overlay-shadow': 'var(--shadow-md)'
          }
        ),
        option(
          'raised',
          'بطاقات مرتفعة',
          'Raised cards',
          'ارفع البطاقات بظل متوسط واللوحات العائمة بظل كبير. أبقِ التمييز في الوضع الداكن ظاهرًا بحدود السطح.',
          'Raise cards with a medium shadow and floating surfaces with a large shadow. Retain visible surface edges in dark mode.',
          {
            'card-shadow': 'var(--shadow-md)',
            'card-border': 'var(--color-border)',
            'inset-fill': 'var(--color-background)',
            'overlay-shadow': 'var(--shadow-lg)'
          }
        ),
        option(
          'inset',
          'أسطح غائرة',
          'Inset surfaces',
          'ميّز مساحات التصفية والأشرطة الداخلية بتعبئة سطح غائرة، واستخدم ظلًا خفيفًا على البطاقات.',
          'Use a recessed fill for filter bars and inset areas and a light shadow on cards.',
          {
            'card-shadow': 'var(--shadow-sm)',
            'card-border': 'var(--color-border)',
            'inset-fill': 'color-mix(in srgb, var(--color-on-surface) 9%, var(--color-background))',
            'overlay-shadow': 'var(--shadow-lg)'
          }
        )
      ],
      surfaces
    ),
    define(
      'image-treatment',
      text('طريقة عرض الصور', 'Image treatment'),
      [
        option(
          'editorial',
          'اقتصاص تحريري',
          'Editorial crop',
          'اجعل الغلاف بنسبة 16:9. املأ المساحة مع نقطة تركيز 58% أفقيًا و48% رأسيًا، وحدّث موضع التركيز لأي أصل يحتاج إلى ذلك.',
          'Use 16:9 covers with a fill crop focused at 58% horizontally and 48% vertically. Adjust the focal point for a particular asset when needed.',
          { 'aspect-ratio': '16 / 9', 'object-fit': 'cover', 'object-position': '58% 48%' }
        ),
        option(
          'catalog',
          'صورة منتج كاملة',
          'Full product image',
          'استخدم إطارًا مربعًا للمنتجات، واحتوِ الصورة كاملة في المنتصف فوق خلفية هادئة.',
          'Use a square product frame and contain the entire centered image over a quiet backdrop.',
          { 'aspect-ratio': '1 / 1', 'object-fit': 'contain', 'object-position': 'center' }
        ),
        option(
          'portrait',
          'اقتصاص عمودي',
          'Portrait crop',
          'استخدم إطار 4:5 وبؤرة إلى جهة العنصر الرئيسي. راجع ظهور الجزء المهم على الجوال.',
          'Use a 4:5 frame and place the focal point toward the subject. Check that the important content remains visible on phones.',
          { 'aspect-ratio': '4 / 5', 'object-fit': 'cover', 'object-position': '70% center' }
        )
      ],
      media
    ),
    define(
      'borders-dividers',
      text('الحدود والفواصل', 'Borders and dividers'),
      [
        option(
          'fine',
          'خطوط رفيعة',
          'Fine lines',
          'اجعل الحدود والفواصل بخط متصل بعرض 1px، وامنح العنصر المحدد حدًا أكثر وضوحًا.',
          'Use solid 1px borders and dividers, with stronger emphasis around the selected item.',
          { width: '1px', style: 'solid', 'divider-width': '1px', 'divider-style': 'solid' }
        ),
        option(
          'strong',
          'خطوط واضحة',
          'Strong lines',
          'استخدم 2px للحدود والفواصل التي تنظّم الواجهة. حافظ على تمييز مستقل للتحديد والتركيز.',
          'Use 2px borders and dividers for major boundaries. Keep separate indications for selection and keyboard focus.',
          { width: '2px', style: 'solid', 'divider-width': '2px', 'divider-style': 'solid' }
        ),
        option(
          'dashed',
          'فواصل متقطعة',
          'Dashed dividers',
          'أبقِ حدود العناصر التفاعلية متصلة. استخدم خطًا متقطعًا للفصل البصري بين مجموعات المحتوى.',
          'Keep interactive outlines solid. Use a dashed line to separate content groups.',
          { width: '1px', style: 'solid', 'divider-width': '1px', 'divider-style': 'dashed' }
        )
      ],
      borders
    ),
    define(
      'section-backgrounds',
      text('خلفيات الأقسام وزخارفها', 'Section backgrounds'),
      [
        option(
          'plain',
          'خلفية سادة',
          'Plain backdrop',
          'استخدم لون السطح وحده في أقسام المحتوى والنماذج.',
          'Use the plain surface color behind content sections and forms.',
          { image: 'none', size: 'auto' }
        ),
        option(
          'gradient',
          'تدرّج ناعم',
          'Soft gradient',
          'استخدم تدرّجًا خفيفًا من الأساسي إلى السطح في المقدمة والأقسام الترويجية، مع بقاء النص واضحًا فوق الطرفين.',
          'Use a subtle primary-to-surface gradient on introductory and promotional sections. Keep text legible at both ends.',
          {
            image:
              'linear-gradient(135deg, color-mix(in srgb, var(--color-primary) 16%, var(--color-surface)), var(--color-surface))',
            size: 'cover'
          }
        ),
        option(
          'geometric',
          'نسيج نقطي',
          'Dotted texture',
          'استخدم نسيجًا نقطيًا خافتًا في المناطق التعبيرية، وضع النص الطويل في مساحة سطح سادة.',
          'Use a quiet dotted texture in expressive sections. Place longer copy on a solid surface.',
          {
            image:
              'radial-gradient(circle at 1px 1px, color-mix(in srgb, var(--color-on-surface) 19%, transparent) 1px, transparent 1px)',
            size: '14px 14px'
          }
        )
      ],
      background
    ),
    define(
      'illustrations',
      text('أسلوب الرسوم التوضيحية', 'Illustration style'),
      [
        option(
          'outline',
          'رسوم خطية',
          'Outline illustrations',
          'استخدم خطوطًا بسيطة ونهايات متناسقة ورسمة واحدة قريبة من رسالة الحالة.',
          'Use simple consistent strokes and one illustration beside the relevant state message.'
        ),
        option(
          'filled',
          'أشكال ممتلئة',
          'Filled illustrations',
          'استخدم كتلًا واضحة بلون العلامة مع تفصيل محايد، وتأكّد أن النص يشرح معنى الرسم.',
          'Use clear filled shapes with a brand accent and a neutral detail. Keep the meaning in nearby text.'
        ),
        option(
          'geometric',
          'تركيب هندسي',
          'Geometric illustrations',
          'ابنِ الرسوم من أشكال هندسية قليلة تتكرر في البدء والحفظ والحالات الفارغة.',
          'Build illustrations from a small family of geometric shapes repeated in onboarding, save and empty states.'
        )
      ],
      illustrations
    ),
    define(
      'brand-logo',
      text('عرض شعار العلامة', 'Brand logo presentation'),
      [
        option(
          'wordmark',
          'اسم العلامة',
          'Wordmark',
          'اعرض اسم العلامة كاملًا عند توفر مساحة للقراءة. اترك حوله نصف ارتفاع النص واختر نسخة ملائمة للخلفية.',
          'Show the full brand name when space permits. Leave at least half a text-height around it and choose a version for the background.',
          { 'clear-space': '0.5em' }
        ),
        option(
          'adaptive',
          'شعار متكيّف',
          'Responsive lockup',
          'اعرض الاسم والرمز معًا في رأس الصفحة، واستخدم الرمز وحده في المساحة الضيقة مع اسم واضح لقارئ الشاشة.',
          'Show wordmark and symbol together in headers. Use the symbol with an accessible name when space is tight.',
          { 'clear-space': '0.75em', 'min-symbol-size': '1.5rem' }
        ),
        option(
          'symbol',
          'رمز مختصر',
          'Compact symbol',
          'استخدم الرمز وحده في الشريط المصغّر. خصّص مساحة أمان حوله ونسختين عكسيتين للفاتح والداكن.',
          'Use the symbol alone in compact navigation. Reserve clear space and provide contrasting light and dark versions.',
          { 'clear-space': '1em', 'min-symbol-size': '2rem' }
        )
      ],
      logos
    )
  ];
});
