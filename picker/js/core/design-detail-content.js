/* Content, selection, and date patterns with local, interactive examples. */
(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else (root.Hawiya = root.Hawiya || {}).designDetailContent = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function words(ar, en) {
    return { ar: ar, en: en };
  }

  function preset(id, label, guidance, values) {
    return values
      ? { id: id, label: label, guidance: guidance, values: values }
      : { id: id, label: label, guidance: guidance };
  }

  function button(ctx, label, className) {
    var control = ctx.el('button', className || 'hdc-button', ctx.t(label));
    control.type = 'button';
    return control;
  }

  function status(ctx) {
    var node = ctx.el('p', 'hdc-status');
    node.setAttribute('role', 'status');
    return node;
  }

  function named(ctx, label, control) {
    var row = ctx.el('label', 'hdc-field');
    row.append(ctx.el('span', null, ctx.t(label)), control);
    return row;
  }

  var TAGS = [
    words('من الإصدارات الجديدة', 'New arrivals'),
    words('صُنع محليًا', 'Locally made'),
    words('شحن مجاني', 'Free shipping')
  ];

  function badges(ctx) {
    var root = ctx.el('div', 'hdc-stack');
    var available = true;
    var narrow = false;
    var remaining = TAGS.slice();
    var head = ctx.el('div', 'hdc-badge-head');
    var flag = ctx.el('span', 'hdc-badge');
    var tags = ctx.el('ul', 'hdc-tag-list');
    var actions = ctx.el('div', 'hdc-actions');
    var stock = button(ctx, words('بدّل التوفّر', 'Change availability'));
    var resize = button(ctx, words('عرض ضيّق', 'Narrow view'));
    var reset = button(ctx, words('أعد الوسوم', 'Reset tags'));
    var live = status(ctx);
    tags.setAttribute('role', 'list');
    tags.setAttribute('aria-label', ctx.t(words('وسوم المنتج', 'Product tags')));
    resize.setAttribute('aria-pressed', 'false');

    function drawBadge() {
      flag.setAttribute('data-stock', available ? 'new' : 'sold-out');
      flag.textContent = ctx.t(available ? words('جديد', 'New') : words('نفد', 'Sold out'));
    }

    function drawTags() {
      tags.replaceChildren();
      remaining.forEach(function (tag, index) {
        var item = ctx.el('li', 'hdc-tag');
        var remove = button(ctx, words('×', '×'), 'hdc-tag-remove');
        remove.setAttribute('aria-label', ctx.t(words('أزل الوسم', 'Remove tag')) + ' ' + ctx.t(tag));
        remove.addEventListener('click', function () {
          remaining.splice(index, 1);
          drawTags();
          live.textContent = ctx.t(words('أُزيل الوسم', 'Tag removed')) + ' ' + ctx.t(tag);
          var next = tags.querySelectorAll('button');
          (next[Math.min(index, next.length - 1)] || reset).focus();
        });
        item.append(ctx.el('span', null, ctx.t(tag)), remove);
        tags.append(item);
      });
      tags.hidden = !remaining.length;
    }

    stock.addEventListener('click', function () {
      available = !available;
      drawBadge();
      live.textContent = flag.textContent;
    });
    resize.addEventListener('click', function () {
      narrow = !narrow;
      resize.setAttribute('aria-pressed', String(narrow));
      tags.dataset.narrow = String(narrow);
    });
    reset.addEventListener('click', function () {
      remaining = TAGS.slice();
      drawTags();
      live.textContent = ctx.t(words('استُعيدت الوسوم', 'Tags restored'));
    });

    head.append(ctx.el('h4', null, ctx.t(words('حقيبة سفر خفيفة', 'Lightweight travel bag'))), flag);
    actions.append(stock, resize, reset);
    root.append(head, tags, actions, live);
    drawBadge();
    drawTags();
    return root;
  }

  function article(ctx) {
    var root = ctx.el('div', 'hdc-stack');
    var narrow = button(ctx, words('عمود ضيّق', 'Narrow column'));
    var reading = ctx.el('article', 'hdc-reading');
    var title = ctx.el('h4', null, ctx.t(words('على خطى المدينة', 'Walking the city')));
    var note = ctx.el(
      'p',
      'hdc-note',
      ctx.t(words('اختر وقتًا هادئًا وابدأ بمسار قريب من محطة نقل.', 'Pick a quiet time and start near a transit stop.'))
    );
    var link = ctx.el('a', 'hdc-link', ctx.t(words('اقرأ ملاحظة المسار', 'Read the route note')));
    var figure = ctx.el('figure', 'hdc-figure');
    var artwork = ctx.el('div', 'hdc-scene');
    var caption = ctx.el(
      'figcaption',
      null,
      ctx.t(words('ضوء الصباح على واجهات الحي القديم.', 'Morning light on the old quarter.'))
    );
    narrow.setAttribute('aria-pressed', 'false');
    narrow.addEventListener('click', function () {
      var active = narrow.getAttribute('aria-pressed') === 'false';
      narrow.setAttribute('aria-pressed', String(active));
      reading.dataset.narrow = String(active);
    });

    artwork.setAttribute('aria-hidden', 'true');
    figure.append(artwork, caption);
    note.id = 'hdc-route-note';
    note.tabIndex = -1;
    note.hidden = true;
    link.href = '#' + note.id;
    link.setAttribute('aria-controls', note.id);
    link.addEventListener('click', function (event) {
      event.preventDefault();
      note.hidden = false;
      note.focus();
    });

    reading.append(
      title,
      ctx.el(
        'p',
        null,
        ctx.t(
          words(
            'تتغيّر تفاصيل الشارع عندما نراه سيرًا على الأقدام. تصير النوافذ والأشجار ومداخل المتاجر علامات تساعدنا على تذكّر الطريق.',
            'The street changes when you see it on foot. Windows, trees, and shop doors become landmarks that help you remember the way.'
          )
        )
      ),
      ctx.el(
        'blockquote',
        'hdc-quote',
        ctx.t(words('مسافة قصيرة تكفي لتغيير نظرتنا إلى المكان.', 'A short walk can change how you see a place.'))
      ),
      figure,
      ctx.el(
        'p',
        null,
        ctx.t(
          words(
            'رتّب الجولة بحيث تترك وقتًا للملاحظة. راقب اتجاه الضوء، ثم جرّب العودة في وقت آخر من اليوم.',
            'Leave enough time to observe. Notice the direction of the light, then return at another time of day.'
          )
        )
      ),
      link,
      note
    );
    root.append(narrow, reading);
    return root;
  }

  var TAB_CONTENT = [
    {
      name: words('الموجز', 'Overview'),
      body: words('مصباح قابل للشحن للقراءة والعمل.', 'A rechargeable lamp for reading and work.')
    },
    {
      name: words('المواصفات', 'Specs'),
      body: words('ثلاث درجات إضاءة وبطارية تدوم ست ساعات.', 'Three brightness levels and six hours of battery life.')
    },
    {
      name: words('الدعم', 'Support'),
      body: words('يتوفر دليل ضبط الإضاءة والعناية بالبطارية.', 'A guide covers light settings and battery care.')
    }
  ];

  function tabs(ctx, variant) {
    var root = ctx.el('div', 'hdc-stack hdc-tabset');
    var bar = ctx.el('div', 'hdc-tab-bar');
    var choose = ctx.el('select', 'hdc-select');
    var alternate = named(ctx, words('قسم المحتوى', 'Content section'), choose);
    alternate.classList.add('hdc-tab-select');
    var controller = [];
    var panels = [];
    var current = 0;
    var rtl = ctx.t(words('rtl', 'ltr')) === 'rtl';
    bar.setAttribute('role', 'tablist');
    bar.setAttribute('aria-label', ctx.t(words('معلومات المصباح', 'Lamp information')));

    function activate(index, focus) {
      current = index;
      choose.value = String(index);
      controller.forEach(function (control, i) {
        control.setAttribute('aria-selected', String(i === index));
        control.tabIndex = i === index ? 0 : -1;
        panels[i].hidden = i !== index;
      });
      if (focus) controller[index].focus();
    }

    TAB_CONTENT.forEach(function (item, i) {
      var tab = button(ctx, item.name, 'hdc-tab');
      var panel = ctx.el('div', 'hdc-tab-panel');
      var option = ctx.el('option', null, ctx.t(item.name));
      option.value = String(i);
      panel.id = 'hdc-tab-panel-' + i;
      panel.setAttribute('role', 'tabpanel');
      panel.tabIndex = 0;
      panel.setAttribute('aria-labelledby', 'hdc-tab-' + i);
      tab.id = 'hdc-tab-' + i;
      tab.setAttribute('role', 'tab');
      tab.setAttribute('aria-controls', panel.id);
      tab.addEventListener('click', function () {
        activate(i, false);
      });
      panel.append(ctx.el('h4', null, ctx.t(item.name)), ctx.el('p', null, ctx.t(item.body)));
      bar.append(tab);
      controller.push(tab);
      panels.push(panel);
      choose.append(option);
    });

    bar.addEventListener('keydown', function (event) {
      var last = controller.length - 1;
      var next = current;
      if (event.key === 'ArrowRight') next += rtl ? -1 : 1;
      else if (event.key === 'ArrowLeft') next += rtl ? 1 : -1;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = last;
      else return;
      event.preventDefault();
      activate((next + controller.length) % controller.length, true);
    });
    choose.addEventListener('change', function () {
      activate(Number(choose.value), false);
    });

    root.append(bar);
    if (variant === 'adaptive') root.append(alternate);
    root.append.apply(root, panels);
    activate(0, false);
    return root;
  }

  function optionField(ctx, label, type, name) {
    var control = ctx.el('input');
    control.type = type;
    if (name) control.name = name;
    var line = ctx.el('label', 'hdc-choice');
    line.append(control, ctx.el('span', null, ctx.t(label)));
    return { line: line, control: control };
  }

  function selection(ctx) {
    function group(label) {
      var set = ctx.el('fieldset', 'hdc-fieldset');
      set.append(ctx.el('legend', null, ctx.t(label)));
      return set;
    }

    var root = ctx.el('div', 'hdc-stack');
    var options = group(words('الإضافات', 'Extras'));
    var distance = group(words('التوصيل', 'Delivery'));
    var all = optionField(ctx, words('اختر الكل', 'Select all'), 'checkbox');
    var gift = optionField(ctx, words('تغليف هدية', 'Gift wrap'), 'checkbox');
    var receipt = optionField(ctx, words('إيصال مطبوع', 'Printed receipt'), 'checkbox');
    var home = optionField(ctx, words('إلى المنزل', 'To your door'), 'radio', 'hdc-delivery');
    var pickup = optionField(ctx, words('استلام من الفرع', 'Store pickup'), 'radio', 'hdc-delivery');
    var express = optionField(
      ctx,
      words('توصيل سريع · غير متاح', 'Express delivery · unavailable'),
      'radio',
      'hdc-delivery'
    );
    var alerts = optionField(ctx, words('نبّهني عند الشحن', 'Notify me on dispatch'), 'checkbox');
    var live = status(ctx);

    gift.control.checked = true;
    home.control.checked = true;
    express.control.disabled = true;
    alerts.control.setAttribute('role', 'switch');
    alerts.line.classList.add('hdc-switch');

    function sync(announce) {
      var count = Number(gift.control.checked) + Number(receipt.control.checked);
      all.control.checked = count === 2;
      all.control.indeterminate = count === 1;
      if (announce) {
        var countText = ctx.t(
          [words('لا إضافات', 'No extras'), words('إضافة واحدة', 'One extra'), words('إضافتان', 'Two extras')][count]
        );
        var delivery = ctx.t(
          pickup.control.checked ? words('استلام من الفرع', 'Store pickup') : words('إلى المنزل', 'To your door')
        );
        var notifications = ctx.t(
          alerts.control.checked
            ? words('التنبيهات مفعّلة', 'Notifications on')
            : words('التنبيهات متوقفة', 'Notifications off')
        );
        live.textContent = countText + ' · ' + delivery + ' · ' + notifications;
      }
    }

    all.control.addEventListener('change', function () {
      gift.control.checked = all.control.checked;
      receipt.control.checked = all.control.checked;
      sync(true);
    });
    [gift, receipt, home, pickup, alerts].forEach(function (item) {
      item.control.addEventListener('change', function () {
        sync(true);
      });
    });

    options.append(all.line, gift.line, receipt.line);
    distance.append(home.line, pickup.line, express.line);
    root.append(options, distance, alerts.line, live);
    sync(false);
    return root;
  }

  var UTC_DAY = 86400000;

  function datePicker(ctx, variant) {
    var root = ctx.el('div', 'hdc-stack hdc-calendar');
    var locale = ctx.t(words('ar-u-ca-gregory', 'en-GB'));
    var isRtl = ctx.t(words('rtl', 'ltr')) === 'rtl';
    var month = 0;
    var start = null;
    var end = null;
    var monthName = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric', timeZone: 'UTC' });
    var dayName = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
    var dayLabel = new Intl.DateTimeFormat(locale, {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC'
    });
    var weekName = new Intl.DateTimeFormat(locale, { weekday: isRtl ? 'narrow' : 'short', timeZone: 'UTC' });
    var dayNumber = new Intl.NumberFormat(locale);
    var toolbar = ctx.el('div', 'hdc-calendar-head');
    var title = ctx.el('h4', 'hdc-month');
    var previous = button(ctx, words('›', '‹'), 'hdc-month-button');
    var next = button(ctx, words('‹', '›'), 'hdc-month-button');
    var week = ctx.el('div', 'hdc-week');
    var days = ctx.el('div', 'hdc-days');
    var result = status(ctx);
    var time = ctx.el('select', 'hdc-select');
    var timeField = named(ctx, words('وقت الموعد', 'Appointment time'), time);
    var clear = button(ctx, words('امسح الاختيار', 'Clear selection'));
    var guidance = ctx.el(
      'p',
      'hdc-muted',
      ctx.t(
        variant === 'range'
          ? words(
              'اختر بداية الفترة ونهايتها. أيام الجمعة غير متاحة للبدء أو الانتهاء.',
              'Choose the start and end. Fridays are unavailable as endpoints.'
            )
          : words('اختر يومًا متاحًا. أيام الجمعة غير متاحة.', 'Choose an available day. Fridays are unavailable.')
      )
    );

    previous.dir = 'ltr';
    next.dir = 'ltr';
    previous.setAttribute('aria-label', ctx.t(words('الشهر السابق', 'Previous month')));
    next.setAttribute('aria-label', ctx.t(words('الشهر التالي', 'Next month')));
    week.setAttribute('aria-hidden', 'true');
    days.setAttribute('role', 'group');
    days.setAttribute('aria-labelledby', 'hdc-month-title');
    title.id = 'hdc-month-title';
    time.disabled = true;
    time.dir = 'ltr';
    toolbar.append(previous, title, next);

    for (var weekday = 0; weekday < 7; weekday++) {
      week.append(ctx.el('span', null, weekName.format(Date.UTC(2026, 10, 29 + weekday))));
    }
    ['09:00', '10:30', '12:00'].forEach(function (value) {
      var option = ctx.el('option', null, value);
      option.value = value;
      if (value === '10:30') option.disabled = true;
      time.append(option);
    });

    function report() {
      time.disabled = start === null;
      clear.disabled = start === null;
      if (start === null) result.textContent = '';
      else if (variant === 'range') {
        result.textContent =
          end === null
            ? ctx.t(words('البداية', 'Start')) + ' · ' + dayName.format(start)
            : dayName.format(start) + ' — ' + dayName.format(end);
      } else {
        result.textContent = dayName.format(start) + (variant === 'appointment' ? ' · ' + time.value : '');
      }
    }

    function draw(focusDate) {
      var first = new Date(Date.UTC(2026, 11 + month, 1));
      var year = first.getUTCFullYear();
      var monthIndex = first.getUTCMonth();
      var count = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
      var stop = null;
      title.textContent = monthName.format(first);
      days.replaceChildren();
      for (var blank = 0; blank < first.getUTCDay(); blank++) {
        var placeholder = ctx.el('span');
        placeholder.setAttribute('aria-hidden', 'true');
        days.append(placeholder);
      }
      for (var day = 1; day <= count; day++) {
        var date = Date.UTC(year, monthIndex, day);
        var key = button(ctx, words(dayNumber.format(day), dayNumber.format(day)), 'hdc-day');
        key.setAttribute('aria-label', dayLabel.format(date));
        key.setAttribute('data-date', String(date));
        key.setAttribute('aria-pressed', String(date === start || date === end));
        key.disabled = new Date(date).getUTCDay() === 5;
        key.tabIndex = -1;
        if (end !== null && date > start && date < end) key.classList.add('hdc-in-range');
        if (!key.disabled && (!stop || date === focusDate || (focusDate === undefined && date === start))) stop = key;
        days.append(key);
      }
      stop.tabIndex = 0;
      if (focusDate !== undefined) stop.focus();
      report();
    }

    days.addEventListener('click', function (event) {
      var key = event.target.closest('button[data-date]');
      if (!key || key.disabled) return;
      var date = Number(key.dataset.date);
      if (variant !== 'range' || start === null || end !== null) {
        start = date;
        end = null;
      } else {
        end = Math.max(start, date);
        start = Math.min(start, date);
      }
      draw(date);
    });

    days.addEventListener('keydown', function (event) {
      var current = event.target.closest('button[data-date]');
      if (!current) return;
      var moves = {
        ArrowLeft: isRtl ? 1 : -1,
        ArrowRight: isRtl ? -1 : 1,
        ArrowUp: -7,
        ArrowDown: 7
      };
      var step = moves[event.key];
      if (!step) return;
      event.preventDefault();
      var date = Number(current.dataset.date) + step * UTC_DAY;
      var target = days.querySelector('[data-date="' + date + '"]');
      while (target && target.disabled) {
        date += Math.sign(step) * UTC_DAY;
        target = days.querySelector('[data-date="' + date + '"]');
      }
      if (!target) return;
      current.tabIndex = -1;
      target.tabIndex = 0;
      target.focus();
    });

    function monthButton(control, delta) {
      control.addEventListener('click', function () {
        month += delta;
        draw();
      });
    }
    monthButton(previous, -1);
    monthButton(next, 1);
    clear.addEventListener('click', function () {
      start = null;
      end = null;
      draw();
      days.querySelector('[tabindex="0"]').focus();
    });
    time.addEventListener('change', report);
    root.append(toolbar, guidance, week, days);
    if (variant === 'appointment') root.append(timeField);
    root.append(clear, result);
    draw();
    return root;
  }

  return [
    {
      id: 'badges-tags',
      label: words('الوسوم والشارات', 'Badges and tags'),
      options: [
        preset(
          'soft',
          words('وسوم ناعمة', 'Soft labels'),
          words(
            'استخدم تعبئة خفيفة للوسوم، مع شارة نصية لحالة التوفر.',
            'Use a subtle fill for tags and a text badge for availability.'
          ),
          { gap: '0.375rem', radius: '999px' }
        ),
        preset(
          'outlined',
          words('حدود واضحة', 'Outlined labels'),
          words(
            'ضع حدًا حول الشارة والوسوم، ودع القائمة تلتف عند ضيق المساحة.',
            'Outline badges and tags and let the list wrap in tight spaces.'
          ),
          { gap: '0.5rem', radius: '0.375rem' }
        ),
        preset(
          'solid',
          words('شارات بارزة', 'Solid badges'),
          words(
            'استخدم شارة عالية التباين للتوفر، مع زر حذف واضح للوسوم القابلة للتعديل.',
            'Use a high-contrast availability badge and a distinct remove button for editable tags.'
          ),
          { gap: '0.375rem', radius: '0.625rem' }
        )
      ],
      render: badges
    },
    {
      id: 'long-form-content',
      label: words('تنسيق المقالات والنصوص الطويلة', 'Long-form content'),
      options: [
        preset(
          'editorial',
          words('تحريري', 'Editorial'),
          words(
            'اجعل السطر حتى 64 محرفًا، وميّز الاقتباسات بخط عمودي، وارتباطات المقال بتسطير واضح.',
            'Use a 64-character measure, mark quotes with a vertical rule, and underline article links.'
          ),
          { measure: '64ch', 'paragraph-gap': '1rem', 'quote-border': '3px' }
        ),
        preset(
          'compact',
          words('مضغوط', 'Compact'),
          words(
            'اختر سطرًا أقصر ومسافات أصغر بين الفقرات، مع إبراز الروابط وتعليقات الصور.',
            'Use a shorter measure and less space between paragraphs while keeping captions and links distinct.'
          ),
          { measure: '52ch', 'paragraph-gap': '0.625rem', 'quote-border': '1px' }
        ),
        preset(
          'relaxed',
          words('مريح للقراءة', 'Relaxed reading'),
          words(
            'اترك مساحة أوسع بين الفقرات، وقدّم الاقتباس في مساحة ذات خلفية هادئة.',
            'Leave more room between paragraphs and place quotes on a subdued surface.'
          ),
          { measure: '68ch', 'paragraph-gap': '1.375rem', 'quote-border': '2px' }
        )
      ],
      render: article
    },
    {
      id: 'content-tabs',
      label: words('تبويبات المحتوى', 'Content tabs'),
      options: [
        preset(
          'underline',
          words('خط سفلي', 'Underline'),
          words(
            'ميّز التبويب النشط بخط سفلي، ودعم الانتقال بالأسهم.',
            'Mark the active tab with an underline and support arrow-key navigation.'
          )
        ),
        preset(
          'segmented',
          words('تبويبات متّصلة', 'Segmented'),
          words(
            'اجمع التبويبات في شريط متّصل مع تعبئة التبويب النشط.',
            'Group the tabs in a connected strip with a filled active tab.'
          )
        ),
        preset(
          'adaptive',
          words('اختيار متجاوب', 'Adaptive picker'),
          words(
            'اعرض التبويبات عندما تتسع المساحة، وحوّلها إلى قائمة اختيار في العمود الضيق.',
            'Show tabs when space allows and switch to a select field in narrow columns.'
          )
        )
      ],
      render: tabs
    },
    {
      id: 'selection-controls',
      label: words('أدوات الاختيار', 'Selection controls'),
      options: [
        preset(
          'standard',
          words('حقول اعتيادية', 'Standard fields'),
          words(
            'استخدم مربعًا للاختيارات المتعددة ودائرة لخيار واحد ومفتاحًا للتفعيل الفوري.',
            'Use checkboxes for multiple choices, radio buttons for one choice, and a switch for an immediate toggle.'
          )
        ),
        preset(
          'cards',
          words('خيارات ببطاقات', 'Option cards'),
          words(
            'وسّع مساحة النقر بإطار حول الخيار، وأبقِ علامات الاختيار واضحة.',
            'Use bordered cards with larger hit areas and retain visible selection markers.'
          )
        ),
        preset(
          'compact',
          words('خيارات متراصّة', 'Compact choices'),
          words(
            'قرّب تسميات الخيارات في قائمة متراصة مع إبقاء العناصر المعطلة مميزة.',
            'Group options into a compact list with clearly differentiated disabled choices.'
          )
        )
      ],
      render: selection
    },
    {
      id: 'date-time-picker',
      label: words('منتقي التاريخ والوقت', 'Date and time picker'),
      options: [
        preset(
          'single',
          words('يوم واحد', 'Single date'),
          words(
            'اختر تاريخًا واحدًا واعرض الأيام غير المتاحة قبل اختيار اليوم.',
            'Select one date and visibly disable unavailable days before selection.'
          )
        ),
        preset(
          'range',
          words('فترة من تاريخين', 'Date range'),
          words(
            'اختر بداية ونهاية وأبرز الأيام الواقعة بين التاريخين.',
            'Select a start and end date and highlight the days in between.'
          )
        ),
        preset(
          'appointment',
          words('موعد بوقت', 'Timed appointment'),
          words(
            'اختر اليوم أولًا ثم الوقت المتاح، واعرضهما معًا قبل المتابعة.',
            'Choose the day before the time and summarize both before continuing.'
          )
        )
      ],
      render: datePicker
    }
  ];
});
