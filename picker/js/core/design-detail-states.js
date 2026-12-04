/* Interaction and feedback patterns for the design details gallery. */
(function (root, factory) {
  'use strict';
  var definitions = factory();
  if (typeof module === 'object' && module.exports) module.exports = definitions;
  else (root.Hawiya = root.Hawiya || {}).designDetailStates = definitions;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function pair(ar, en) {
    return { ar: ar, en: en };
  }

  function option(id, label, guidance, values) {
    var settings = { id: id, label: label, guidance: guidance };
    if (values) settings.values = values;
    return settings;
  }

  function button(ctx, text, kind) {
    var el = ctx.el('button', 'hd-state-button' + (kind ? ' hd-state-' + kind : ''), ctx.t(text));
    el.type = 'button';
    return el;
  }

  function stage(ctx, variant) {
    var el = ctx.el('div', 'hd-state-stage');
    el.setAttribute('data-hd-state-variant', variant);
    return el;
  }

  function status(ctx) {
    var el = ctx.el('p', 'hd-state-status');
    el.setAttribute('role', 'status');
    return el;
  }

  function interaction(ctx, variant) {
    var view = stage(ctx, variant);
    var title = pair('طريقة عرض الملفات', 'File view');
    var group = ctx.el('div', 'hd-state-actions');
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', ctx.t(title));
    var cards = button(ctx, pair('بطاقات', 'Cards'));
    var list = button(ctx, pair('قائمة', 'List'));
    var map = button(ctx, pair('خريطة', 'Map'));
    var feedback = status(ctx);

    function select(selected, mode) {
      cards.setAttribute('aria-pressed', String(selected === cards));
      list.setAttribute('aria-pressed', String(selected === list));
      feedback.textContent = ctx.t(mode);
    }

    var cardsMode = pair('ملفات المشروع معروضة كبطاقات', 'Project files appear as cards');
    var listMode = pair('ملفات المشروع معروضة في قائمة', 'Project files appear in a list');
    select(cards, cardsMode);
    cards.addEventListener('click', function () {
      select(cards, cardsMode);
    });
    list.addEventListener('click', function () {
      select(list, listMode);
    });
    map.disabled = true;
    group.append(cards, list, map);
    view.append(
      ctx.el('p', 'hd-state-heading', ctx.t(title)),
      group,
      feedback,
      ctx.el(
        'p',
        'hd-state-hint',
        ctx.t(
          pair(
            'تنقّل بزر Tab لرؤية مؤشر التركيز، أو اختر طريقة عرض.',
            'Use Tab to see keyboard focus, or select a view.'
          )
        )
      )
    );
    return view;
  }

  var emptyCases = [
    {
      name: pair('السلة', 'Cart'),
      title: pair('سلتك فارغة', 'Your cart is empty'),
      body: pair('ابدأ بإضافة منتج إلى السلة.', 'Add a product to start your order.'),
      action: pair('أضف منتجًا تجريبيًا', 'Add a sample product'),
      done: pair('أُضيف دفتر الملاحظات إلى السلة.', 'The notebook is in your cart.')
    },
    {
      name: pair('نتائج البحث', 'Search results'),
      title: pair('ما لقينا نتائج مطابقة', 'No matching results'),
      body: pair('امسح التصفية لعرض المنتجات المتاحة.', 'Clear your filters to see available products.'),
      action: pair('امسح التصفية', 'Clear filters'),
      done: pair('تظهر الآن ٣ نتائج.', 'Now showing 3 results.')
    },
    {
      name: pair('مساحة العمل', 'Workspace'),
      title: pair('ابدأ مشروعك الأول', 'Start your first project'),
      body: pair('أنشئ مشروعًا لتنظيم ملفاتك ومهامك.', 'Create a project to organize files and tasks.'),
      action: pair('أنشئ مشروعًا تجريبيًا', 'Create a sample project'),
      done: pair('أُنشئ مشروع «الاستوديو».', 'The Studio project is ready.')
    }
  ];

  function empty(ctx, variant) {
    var view = stage(ctx, variant);
    var picker = ctx.el('select', 'hd-state-select');
    var label = ctx.el('label', 'hd-state-field', ctx.t(pair('الحالة المعروضة', 'Example state')));
    var content = ctx.el('div', 'hd-state-empty');
    var symbol = ctx.el('span', 'hd-state-spot');
    var heading = ctx.el('p', 'hd-state-heading');
    var description = ctx.el('p', 'hd-state-hint');
    var action = button(ctx, emptyCases[0].action, 'primary');
    var feedback = status(ctx);
    var active = emptyCases[0];

    emptyCases.forEach(function (sample, index) {
      var item = ctx.el('option', '', ctx.t(sample.name));
      item.value = String(index);
      picker.append(item);
    });
    symbol.setAttribute('aria-hidden', 'true');
    label.append(picker);
    content.append(symbol, heading, description, action, feedback);

    function draw() {
      active = emptyCases[Number(picker.value)];
      content.removeAttribute('data-complete');
      heading.textContent = ctx.t(active.title);
      description.textContent = ctx.t(active.body);
      action.textContent = ctx.t(active.action);
      feedback.textContent = '';
    }

    picker.addEventListener('change', draw);
    action.addEventListener('click', function () {
      if (content.hasAttribute('data-complete')) {
        draw();
        return;
      }
      content.setAttribute('data-complete', '');
      feedback.textContent = ctx.t(active.done);
      action.textContent = ctx.t(pair('أعد التجربة', 'Reset example'));
    });
    draw();
    view.append(label, content);
    return view;
  }

  var dialogCopy = {
    center: {
      launch: pair('افتح تأكيد الطلب', 'Open order confirmation'),
      heading: pair('تأكيد الطلب', 'Confirm order'),
      body: pair(
        'يتضمن الطلب دفتر ملاحظات واحد. تقدر تراجعه قبل التأكيد.',
        'This order contains one notebook. Review it before confirming.'
      ),
      confirm: pair('أكّد الطلب التجريبي', 'Confirm sample order'),
      done: pair('تأكّد الطلب التجريبي.', 'Sample order confirmed.')
    },
    side: {
      launch: pair('افتح تفاصيل المنتج', 'Open product details'),
      heading: pair('تفاصيل المنتج', 'Product details'),
      body: pair(
        'دفتر ملاحظات بغلاف ورقي. أضفه إلى قائمتك لمراجعته لاحقًا.',
        'A notebook with a paper cover. Save it to your list to review later.'
      ),
      confirm: pair('احفظ المنتج', 'Save product'),
      done: pair('حُفظ المنتج في القائمة التجريبية.', 'Product saved to the sample list.')
    },
    bottom: {
      launch: pair('افتح خيارات التوصيل', 'Open delivery options'),
      heading: pair('موعد التوصيل', 'Delivery time'),
      body: pair('التوصيل غدًا، بين الرابعة والسادسة مساءً.', 'Delivery tomorrow, between 4 and 6 p.m.'),
      confirm: pair('اختر هذا الموعد', 'Choose this time'),
      done: pair('اختير موعد التوصيل للمثال.', 'Delivery time selected for the example.')
    }
  };

  function dialogPanel(ctx, variant) {
    var sample = dialogCopy[variant];
    var view = stage(ctx, variant);
    var launch = button(ctx, sample.launch, 'primary');
    var panel = ctx.el('dialog', 'hd-state-dialog');
    var heading = ctx.el('h2', 'hd-state-heading', ctx.t(sample.heading));
    var actions = ctx.el('div', 'hd-state-actions');
    var confirm = button(ctx, sample.confirm, 'primary');
    var cancel = button(ctx, pair('إغلاق', 'Close'));
    var feedback = status(ctx);
    panel.setAttribute('data-hd-state-variant', variant);
    panel.setAttribute('aria-label', ctx.t(sample.heading));
    cancel.setAttribute('autofocus', '');
    actions.append(confirm, cancel);
    panel.append(heading, ctx.el('p', 'hd-state-hint', ctx.t(sample.body)), actions);
    launch.addEventListener('click', function () {
      feedback.textContent = '';
      panel.showModal();
    });
    cancel.addEventListener('click', function () {
      panel.close();
    });
    confirm.addEventListener('click', function () {
      panel.close();
      feedback.textContent = ctx.t(sample.done);
    });
    panel.addEventListener('close', function () {
      if (launch.isConnected) launch.focus();
    });
    view.append(launch, feedback, panel);
    return view;
  }

  function loading(ctx, variant) {
    var view = stage(ctx, variant);
    var start = button(ctx, pair('جرّب التحميل', 'Play loading example'), 'primary');
    var feedback = status(ctx);
    var indicator = ctx.el('div', 'hd-state-loading-target');
    var waiting = false;
    var progress = ctx.el('progress', 'hd-state-progress');
    var value = 0;
    progress.max = 100;
    progress.value = 0;
    progress.setAttribute('aria-label', ctx.t(pair('تقدّم التحميل', 'Loading progress')));
    progress.hidden = true;

    var result = ctx.el('div', 'hd-state-loaded');
    result.append(
      ctx.el('strong', '', ctx.t(pair('كتالوج المنتجات', 'Product catalog'))),
      ctx.el('span', '', ctx.t(pair('٣ منتجات جاهزة للعرض', '3 products ready to show')))
    );
    if (variant === 'skeleton') {
      var skeleton = ctx.el('div', 'hd-state-skeleton');
      skeleton.setAttribute('aria-hidden', 'true');
      skeleton.hidden = true;
      skeleton.append(ctx.el('i'), ctx.el('i'), ctx.el('i'));
      indicator.append(skeleton);
    } else if (variant === 'progress') {
      indicator.append(progress);
    }
    indicator.append(result);

    function complete() {
      waiting = false;
      indicator.removeAttribute('aria-busy');
      start.removeAttribute('aria-disabled');
      start.textContent = ctx.t(pair('جرّب التحميل', 'Play loading example'));
      progress.hidden = true;
      if (skeleton) skeleton.hidden = true;
      result.hidden = false;
      feedback.textContent = ctx.t(pair('اكتمل تحميل الكتالوج.', 'Catalog loaded.'));
    }

    function tick() {
      if (!view.isConnected) return;
      value += 20;
      progress.value = value;
      if (value < 100) setTimeout(tick, 250);
      else complete();
    }

    start.addEventListener('click', function () {
      if (waiting) return;
      waiting = true;
      indicator.setAttribute('aria-busy', 'true');
      start.setAttribute('aria-disabled', 'true');
      start.textContent = ctx.t(pair('جارٍ التحميل…', 'Loading…'));
      feedback.textContent = ctx.t(pair('نعمل على تحميل الكتالوج.', 'The catalog is loading.'));
      if (skeleton) {
        result.hidden = true;
        skeleton.hidden = false;
      }
      if (variant === 'progress') {
        result.hidden = true;
        value = 0;
        progress.value = 0;
        progress.hidden = false;
        setTimeout(tick, 250);
      } else {
        setTimeout(function () {
          if (view.isConnected) complete();
        }, 1250);
      }
    });
    view.append(start, indicator, feedback);
    return view;
  }

  var recoveryCopy = {
    inline: pair('تعذّر تحميل أسعار الشحن', 'Shipping prices could not load'),
    panel: pair('تعذّر تحميل قائمة الشحنات', 'The shipment list could not load'),
    page: pair('خدمة تتبّع الشحنات غير متاحة', 'Shipment tracking is unavailable')
  };

  function recovery(ctx, variant) {
    var view = stage(ctx, variant);
    var frame = ctx.el('div', 'hd-state-recovery');
    var title = ctx.el('p', 'hd-state-heading', ctx.t(recoveryCopy[variant]));
    var body = ctx.el('p', 'hd-state-hint');
    var retry = button(ctx, pair('أعد المحاولة', 'Try again'), 'primary');
    var feedback = status(ctx);
    var waiting = false;
    var recovered = false;
    var failureBody = pair(
      'جرّب استرجاع البيانات. تظل اختياراتك محفوظة.',
      'Try loading the data again. Your choices are saved.'
    );
    body.textContent = ctx.t(failureBody);

    function reset() {
      recovered = false;
      frame.removeAttribute('data-complete');
      title.textContent = ctx.t(recoveryCopy[variant]);
      body.textContent = ctx.t(failureBody);
      retry.textContent = ctx.t(pair('أعد المحاولة', 'Try again'));
      feedback.textContent = '';
    }

    retry.addEventListener('click', function () {
      if (waiting) return;
      if (recovered) {
        reset();
        return;
      }
      waiting = true;
      retry.setAttribute('aria-disabled', 'true');
      feedback.textContent = ctx.t(pair('نعيد الاتصال بالخدمة…', 'Reconnecting to the service…'));
      setTimeout(function () {
        if (!view.isConnected) return;
        waiting = false;
        recovered = true;
        frame.setAttribute('data-complete', '');
        title.textContent = ctx.t(pair('عادت الخدمة', 'Service restored'));
        body.textContent = ctx.t(pair('الشحنة رقم ١٢٤٨ في الطريق إليك.', 'Shipment 1248 is on its way.'));
        retry.removeAttribute('aria-disabled');
        retry.textContent = ctx.t(pair('حاكِ التعذّر من جديد', 'Simulate the failure again'));
        feedback.textContent = ctx.t(pair('استُرجعت البيانات.', 'Data recovered.'));
      }, 650);
    });
    frame.append(title, body, retry, feedback);
    view.append(frame);
    return view;
  }

  return [
    {
      id: 'interaction-states',
      label: pair('حالات التفاعل والتركيز', 'Interaction and focus states'),
      options: [
        option(
          'outline',
          pair('إطار بارز', 'Bold outline'),
          pair(
            'ميّز الاختيار بإطار، وأظهر مؤشر تركيز منفصلًا بعرض ٢ بكسل.',
            'Use a border for selection and a separate 2px ring for keyboard focus.'
          ),
          { 'focus-width': '2px', 'focus-offset': '3px' }
        ),
        option(
          'fill',
          pair('سطح ممتلئ', 'Filled selection'),
          pair(
            'استخدم سطح اللون الأساسي للعنصر المحدد ومؤشر تركيز أعرض.',
            'Fill the selected control with the primary color and give keyboard focus a wider ring.'
          ),
          { 'focus-width': '3px', 'focus-offset': '2px' }
        ),
        option(
          'underline',
          pair('خط سفلي', 'Selection underline'),
          pair(
            'ميّز الاختيار بخط أسفل النص مع إبقاء مؤشر التركيز حول العنصر.',
            'Underline the active control and keep a full ring around keyboard focus.'
          ),
          { 'focus-width': '2px', 'focus-offset': '2px' }
        )
      ],
      render: interaction
    },
    {
      id: 'empty-states',
      label: pair('الحالات الفارغة', 'Empty states'),
      options: [
        option(
          'illustrated',
          pair('رسم وإجراء', 'Illustrated prompt'),
          pair(
            'اجمع رسمًا صغيرًا وعنوانًا وخطوة بداية في منتصف المساحة.',
            'Center a small illustration, heading, and next step in the empty area.'
          )
        ),
        option(
          'compact',
          pair('بطاقة مختصرة', 'Compact card'),
          pair(
            'استخدم بطاقة محدودة المساحة بعنوان ووصف وإجراء واضح.',
            'Use a compact surface with a heading, description, and clear action.'
          )
        ),
        option(
          'inline',
          pair('رسالة في القائمة', 'Inline message'),
          pair(
            'ضع الرسالة والإجراء داخل موضع القائمة التي لا تعرض نتائج.',
            'Put the message and action in the location of the empty list.'
          )
        )
      ],
      render: empty
    },
    {
      id: 'dialogs-panels',
      label: pair('النوافذ واللوحات الجانبية', 'Dialogs and panels'),
      options: [
        option(
          'center',
          pair('نافذة تأكيد', 'Centered confirmation'),
          pair(
            'افتح التأكيد في الوسط مع خلفية معتمة وإجراء واضح، وأعد التركيز إلى الزر عند الإغلاق.',
            'Center confirmations over a scrim, provide a clear action, and return focus to the opener on close.'
          ),
          { 'inline-size': '28rem', 'backdrop-opacity': '0.48' }
        ),
        option(
          'side',
          pair('لوحة جانبية', 'Side panel'),
          pair(
            'اعرض التفاصيل عند نهاية اتجاه القراءة، مع إغلاق واضح ومساحة لتمرير المحتوى.',
            'Place details at the inline end with a clear close control and a scrollable body.'
          ),
          { 'inline-size': '32rem', 'backdrop-opacity': '0.36' }
        ),
        option(
          'bottom',
          pair('لوحة سفلية', 'Bottom sheet'),
          pair(
            'أظهر الخيارات من أسفل المساحة مع مساحة تمرير عند زيادة المحتوى.',
            'Present options along the bottom with overflow scrolling for longer content.'
          ),
          { 'inline-size': '36rem', 'backdrop-opacity': '0.42' }
        )
      ],
      render: dialogPanel
    },
    {
      id: 'loading-progress',
      label: pair('التحميل والتقدّم', 'Loading and progress'),
      options: [
        option(
          'skeleton',
          pair('هيكل مؤقت', 'Skeleton layout'),
          pair(
            'احجز حجم المحتوى بهياكل تشبهه، ثم استبدلها عند اكتمال التحميل.',
            'Reserve the content’s space with placeholders and replace them when loading completes.'
          )
        ),
        option(
          'inline',
          pair('حالة داخل الزر', 'Inline button state'),
          pair(
            'أظهر حالة المعالجة في زر الإجراء وأوقف إعادة النقر حتى ينتهي.',
            'Show the processing state in the action button and prevent repeated activation.'
          )
        ),
        option(
          'progress',
          pair('شريط التقدّم', 'Determinate progress'),
          pair(
            'اعرض نسبة التقدّم عندما يكون مقدار العمل الكلي معروفًا.',
            'Use a determinate progress bar when the total amount of work is known.'
          )
        )
      ],
      render: loading
    },
    {
      id: 'recovery-states',
      label: pair('التعافي عند التعذّر', 'Failure recovery'),
      options: [
        option(
          'inline',
          pair('إعادة المحاولة بجانب المحتوى', 'Inline retry'),
          pair(
            'ضع إعادة المحاولة بجانب الجزء الذي أخفق، واترك بقية الشاشة قابلة للاستخدام.',
            'Offer retry beside the failed section and keep the rest of the screen available.'
          )
        ),
        option(
          'panel',
          pair('بطاقة استرجاع', 'Recovery card'),
          pair(
            'ضع سبب التعذّر والإجراء داخل مساحة البيانات التي يمكن استرجاعها.',
            'Keep the explanation and retry action inside the region where data can be recovered.'
          )
        ),
        option(
          'page',
          pair('صفحة توقف الخدمة', 'Unavailable service page'),
          pair(
            'اعرض صفحة حالة كاملة عند توقف الخدمة مع شرح قصير وخطوة متابعة.',
            'Use a full status page for an unavailable service with a brief explanation and next step.'
          )
        )
      ],
      render: recovery
    }
  ];
});
