/* Workflow choices and their interactive, self-contained gallery examples. */
(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else (root.Hawiya = root.Hawiya || {}).designDetailFlows = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function words(ar, en) {
    return { ar: ar, en: en };
  }

  function button(ctx, label, secondary) {
    var b = ctx.el('button', secondary ? 'hdf-button hdf-secondary' : 'hdf-button', ctx.t(label));
    b.type = 'button';
    return b;
  }

  function field(ctx, name, label, type, hint) {
    var row = ctx.el('div', 'hdf-field');
    var text = ctx.el('label', '', ctx.t(label));
    text.htmlFor = name;
    var input = ctx.el('input', 'hdf-input');
    input.type = type;
    input.id = name;
    input.required = true;
    var detail = ctx.el('small', 'hdf-muted', ctx.t(hint));
    detail.id = name + '-hint';
    var error = ctx.el('small', 'hdf-error');
    error.id = name + '-error';
    error.hidden = true;
    input.setAttribute('aria-describedby', detail.id);
    row.append(text, input, detail, error);
    return { row: row, input: input, hint: detail, error: error };
  }

  function renderValidation(ctx, preset) {
    var form = ctx.el('form', 'hdf-stack hdf-validation');
    form.noValidate = true;
    var summary = ctx.el('div', 'hdf-summary');
    summary.hidden = true;
    summary.tabIndex = -1;
    summary.setAttribute('role', 'group');
    summary.setAttribute('aria-labelledby', 'hdf-summary-title');
    var summaryTitle = ctx.el('h4', '', ctx.t(words('راجع الحقول التالية', 'Review these fields')));
    summaryTitle.id = 'hdf-summary-title';
    var problems = ctx.el('ul', 'hdf-error-links');
    summary.append(summaryTitle, problems);

    var name = field(ctx, 'hdf-name', words('الاسم الكامل', 'Full name'), 'text', words('حقل مطلوب.', 'Required.'));
    var email = field(
      ctx,
      'hdf-email',
      words('البريد الإلكتروني', 'Email address'),
      'email',
      words('اكتب عنوانًا مثل name@example.com.', 'Enter an address such as name@example.com.')
    );
    email.input.dir = 'ltr';
    var fields = [name, email];
    var submitted = false;
    var status = ctx.el('p', 'hdf-message');
    status.setAttribute('role', 'status');
    var submit = button(ctx, words('تحقّق من البيانات', 'Check details'));
    submit.type = 'submit';
    form.append(summary, name.row, email.row, submit, status);

    function errorText(item) {
      if (!item.input.value.trim()) {
        return ctx.t(
          item === name
            ? words('أدخل اسمك الكامل.', 'Enter your full name.')
            : words('أدخل بريدك الإلكتروني.', 'Enter your email address.')
        );
      }
      if (item.input.validity.typeMismatch) {
        return ctx.t(words('أدخل بريدًا صحيحًا مثل name@example.com.', 'Enter a valid email such as name@example.com.'));
      }
      return '';
    }

    function validate(item) {
      var message = errorText(item);
      item.error.textContent = message;
      item.error.hidden = !message;
      if (message) item.input.setAttribute('aria-invalid', 'true');
      else item.input.removeAttribute('aria-invalid');
      item.input.setAttribute('aria-describedby', item.hint.id + (message ? ' ' + item.error.id : ''));
      return Boolean(message);
    }

    function updateSummary(invalid) {
      summary.hidden = preset !== 'summary' || !invalid.length;
      problems.replaceChildren();
      if (summary.hidden) return;
      invalid.forEach(function (item) {
        var li = ctx.el('li');
        var a = ctx.el('a', '', item.error.textContent);
        a.href = '#' + item.input.id;
        a.addEventListener('click', function (event) {
          event.preventDefault();
          item.input.focus();
        });
        li.append(a);
        problems.append(li);
      });
    }

    fields.forEach(function (item) {
      if (preset === 'progressive') {
        item.input.addEventListener('blur', function () {
          validate(item);
        });
      }
      item.input.addEventListener('input', function () {
        status.textContent = '';
        if (submitted || !item.error.hidden) validate(item);
        if (submitted)
          updateSummary(
            fields.filter(function (f) {
              return !f.error.hidden;
            })
          );
      });
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      submitted = true;
      var invalid = fields.filter(validate);
      updateSummary(invalid);
      status.textContent = invalid.length
        ? ''
        : ctx.t(words('البيانات صحيحة وجاهزة للمتابعة.', 'Your details are valid and ready to continue.'));
      if (invalid.length) {
        if (!summary.hidden) summary.focus();
        else invalid[0].input.focus();
      }
    });
    return form;
  }

  var CATEGORIES = [
    { id: 'guide', label: words('أدلة', 'Guides') },
    { id: 'template', label: words('قوالب', 'Templates') },
    { id: 'example', label: words('أمثلة', 'Examples') }
  ];

  var RESULTS = [
    { category: 'guide', title: words('دليل تصميم المتجر', 'Store design guide') },
    { category: 'guide', title: words('دليل كتابة المحتوى', 'Content writing guide') },
    { category: 'template', title: words('قالب صفحة هبوط', 'Landing page template') },
    { category: 'template', title: words('قالب لوحة بيانات', 'Dashboard template') },
    { category: 'example', title: words('مثال واجهة المتجر', 'Store interface example') }
  ];

  function renderSearch(ctx, preset) {
    var root = ctx.el('div', 'hdf-stack hdf-search');
    root.dataset.pattern = preset;
    var bar = ctx.el('div', 'hdf-field hdf-search-bar');
    var label = ctx.el('label', '', ctx.t(words('ابحث في مكتبة التصميم', 'Search the design library')));
    label.htmlFor = 'hdf-query';
    var input = ctx.el('input', 'hdf-input');
    input.id = 'hdf-query';
    input.type = 'search';
    input.autocomplete = 'off';
    input.setAttribute('list', 'hdf-suggestions');
    input.placeholder = ctx.t(words('مثال: متجر', 'For example: store'));
    var suggestions = ctx.el('datalist');
    suggestions.id = 'hdf-suggestions';
    RESULTS.forEach(function (item) {
      var option = ctx.el('option');
      option.value = ctx.t(item.title);
      suggestions.append(option);
    });
    bar.append(label, input, suggestions);

    var group = ctx.el(preset === 'inline' ? 'div' : 'fieldset', 'hdf-filters');
    var groupTitle = words('نوع المورد', 'Resource type');
    if (preset === 'inline') {
      group.setAttribute('role', 'group');
      group.setAttribute('aria-label', ctx.t(groupTitle));
    } else {
      group.append(ctx.el('legend', '', ctx.t(groupTitle)));
    }
    var filters = group;
    if (preset === 'disclosure') {
      filters = ctx.el('details', 'hdf-disclosure');
      filters.append(ctx.el('summary', '', ctx.t(words('الفلاتر', 'Filters'))), group);
    }
    var selected = new Set();
    var controls = new Map();
    CATEGORIES.forEach(function (category) {
      if (preset === 'inline') {
        var chip = button(ctx, category.label, true);
        chip.setAttribute('aria-pressed', 'false');
        chip.addEventListener('click', function () {
          choose(category.id, !selected.has(category.id));
        });
        group.append(chip);
        controls.set(category.id, chip);
      } else {
        var label = ctx.el('label', 'hdf-check');
        var box = ctx.el('input');
        box.type = 'checkbox';
        box.addEventListener('change', function () {
          choose(category.id, box.checked);
        });
        label.append(box, ctx.el('span', '', ctx.t(category.label)));
        group.append(label);
        controls.set(category.id, box);
      }
    });

    var results = ctx.el('div', 'hdf-stack hdf-results');
    var toolbar = ctx.el('div', 'hdf-row hdf-result-tools');
    var count = ctx.el('span');
    count.setAttribute('role', 'status');
    var clear = button(ctx, words('مسح البحث والفلاتر', 'Clear search and filters'), true);
    toolbar.append(count, clear);
    var list = ctx.el('ul', 'hdf-result-list');
    var empty = ctx.el(
      'p',
      'hdf-summary',
      ctx.t(
        words(
          'ما لقينا نتائج مطابقة. غيّر البحث أو أزل أحد الفلاتر.',
          'No matching results. Change your search or remove a filter.'
        )
      )
    );
    results.append(toolbar, list, empty);
    var content = ctx.el('div', 'hdf-search-content');
    content.append(filters, results);
    root.append(bar, content);

    function choose(id, on) {
      if (on) selected.add(id);
      else selected.delete(id);
      renderResults();
    }

    function renderResults() {
      var query = input.value.trim().toLocaleLowerCase();
      var visible = RESULTS.filter(function (item) {
        return (!selected.size || selected.has(item.category)) && ctx.t(item.title).toLocaleLowerCase().includes(query);
      });
      controls.forEach(function (control, id) {
        if (preset === 'inline') control.setAttribute('aria-pressed', String(selected.has(id)));
        else control.checked = selected.has(id);
      });
      var total = new Intl.NumberFormat(ctx.t(words('ar', 'en'))).format(visible.length);
      count.textContent = ctx.t(words('النتائج: ', 'Results: ')) + total;
      clear.hidden = !selected.size && !input.value;
      list.replaceChildren();
      visible.forEach(function (item) {
        var entry = ctx.el('li', 'hdf-result');
        entry.append(
          ctx.el('strong', '', ctx.t(item.title)),
          ctx.el(
            'small',
            'hdf-muted',
            ctx.t(
              CATEGORIES.find(function (category) {
                return category.id === item.category;
              }).label
            )
          )
        );
        list.append(entry);
      });
      empty.hidden = Boolean(visible.length);
    }

    input.addEventListener('input', renderResults);
    clear.addEventListener('click', function () {
      input.value = '';
      selected.clear();
      input.focus();
      renderResults();
    });
    renderResults();
    return root;
  }

  var STEPS = [
    {
      title: words('طريقة الاستلام', 'Fulfilment'),
      options: [words('توصيل إلى العنوان', 'Delivery'), words('استلام من الفرع', 'Pickup')]
    },
    {
      title: words('طريقة التواصل', 'Contact method'),
      options: [words('البريد الإلكتروني', 'Email'), words('رسالة نصية', 'Text message')]
    },
    { title: words('مراجعة الطلب', 'Review order') }
  ];

  function renderWorkflow(ctx, preset) {
    var root = ctx.el('div', 'hdf-workflow hdf-stack');
    root.dataset.pattern = preset;
    var answers = [0, 0];
    var number = new Intl.NumberFormat(ctx.t(words('ar', 'en')));
    var current = 0;
    var reviewing = false;

    function advance(index) {
      current = index;
      paint().focus();
    }

    function heading(title) {
      var titleEl = ctx.el('h4', 'hdf-step-title', ctx.t(title));
      titleEl.tabIndex = -1;
      return titleEl;
    }

    function progress() {
      if (preset === 'compact') {
        var line = ctx.el('div', 'hdf-stack hdf-compact-progress');
        var description =
          ctx.t(words('الخطوة ', 'Step ')) +
          number.format(current + 1) +
          ctx.t(words(' من ', ' of ')) +
          number.format(STEPS.length);
        var bar = ctx.el('progress');
        bar.max = STEPS.length;
        bar.value = current + 1;
        bar.setAttribute('aria-label', description);
        line.append(ctx.el('span', '', description), bar);
        return line;
      }
      var marks = ctx.el('ol', 'hdf-steps');
      marks.setAttribute('aria-label', ctx.t(words('خطوات الطلب', 'Order steps')));
      STEPS.forEach(function (step, i) {
        var li = ctx.el('li', 'hdf-step');
        if (i === current) li.setAttribute('aria-current', 'step');
        var badge = ctx.el('span', 'hdf-step-number', i < current ? '✓' : number.format(i + 1));
        badge.setAttribute('aria-hidden', 'true');
        var title = ctx.t(step.title);
        if (i < current) title += ctx.t(words(' (مكتملة)', ' (complete)'));
        li.append(badge, ctx.el('span', '', title));
        marks.append(li);
      });
      return marks;
    }

    function options(step) {
      var set = ctx.el('fieldset', 'hdf-options');
      set.append(ctx.el('legend', 'hdf-muted', ctx.t(words('اختر أحد الخيارات', 'Select one option'))));
      step.options.forEach(function (choice, i) {
        var label = ctx.el('label', 'hdf-check hdf-option');
        var radio = ctx.el('input');
        radio.type = 'radio';
        radio.name = 'hdf-step-' + current;
        radio.checked = answers[current] === i;
        radio.addEventListener('change', function () {
          if (radio.checked) answers[current] = i;
        });
        label.append(radio, ctx.el('span', '', ctx.t(choice)));
        set.append(label);
      });
      return set;
    }

    function review() {
      var list = ctx.el('dl', 'hdf-review');
      STEPS.slice(0, 2).forEach(function (step, i) {
        var row = ctx.el('div', 'hdf-review-item');
        var dt = ctx.el('dt', '', ctx.t(step.title));
        var dd = ctx.el('dd', '', ctx.t(step.options[answers[i]]));
        var edit = button(ctx, words('تعديل', 'Edit'), true);
        edit.setAttribute('aria-label', ctx.t(words('تعديل ', 'Edit ')) + ctx.t(step.title));
        edit.addEventListener('click', function () {
          reviewing = true;
          advance(i);
        });
        dd.append(edit);
        row.append(dt, dd);
        list.append(row);
      });
      return list;
    }

    function complete() {
      var done = heading(words('اكتملت مراجعة الطلب', 'Order review complete'));
      var message = ctx.el(
        'p',
        'hdf-muted',
        ctx.t(
          words('هذه معاينة للخطوات. لم يُرسل طلب حقيقي.', 'This is a workflow preview. No actual order was submitted.')
        )
      );
      var restart = button(ctx, words('ابدأ من جديد', 'Start again'), true);
      restart.addEventListener('click', function () {
        answers = [0, 0];
        advance(0);
      });
      root.replaceChildren(done, message, restart);
      done.focus();
    }

    function paint() {
      var step = STEPS[current];
      var body = ctx.el('div', 'hdf-stack hdf-step-content');
      var activeTitle = heading(step.title);
      body.append(activeTitle, step.options ? options(step) : review());
      var actions = ctx.el('div', 'hdf-row');
      if (current > 0 && !reviewing) {
        var back = button(ctx, words('رجوع', 'Back'), true);
        back.addEventListener('click', function () {
          advance(current - 1);
        });
        actions.append(back);
      }
      var text = reviewing
        ? words('احفظ وارجع للمراجعة', 'Save and return to review')
        : step.options
          ? words('التالي', 'Next')
          : words('تأكيد المراجعة', 'Confirm review');
      var next = button(ctx, text);
      next.addEventListener('click', function () {
        if (reviewing) {
          reviewing = false;
          advance(2);
        } else if (step.options) advance(current + 1);
        else complete();
      });
      actions.append(next);
      body.append(actions);
      root.replaceChildren(progress(), body);
      return activeTitle;
    }

    paint();
    return root;
  }

  return [
    {
      id: 'form-validation',
      label: words('أخطاء النماذج', 'Form validation'),
      options: [
        {
          id: 'summary',
          label: words('ملخص ورسائل الحقول', 'Summary and field errors'),
          guidance: words(
            'عند الإرسال اعرض ملخصًا فوق النموذج يربط كل خطأ بحقله، مع رسالة واضحة تحت الحقل نفسه.',
            'On submit, place an error summary above the form, link each error to its field, and show a clear inline message.'
          )
        },
        {
          id: 'inline',
          label: words('رسائل بجانب الحقول', 'Inline field errors'),
          guidance: words(
            'اعرض الرسائل عند الإرسال تحت الحقول مباشرة، وانقل التركيز إلى أول حقل يحتاج إلى تصحيح.',
            'On submit, show messages next to their fields and focus the first field that needs attention.'
          )
        },
        {
          id: 'progressive',
          label: words('تحقّق أثناء التعبئة', 'Progressive validation'),
          guidance: words(
            'تحقّق بعد مغادرة الحقل وامسح الرسالة عند التصحيح. تحقّق من كل الحقول مجددًا عند الإرسال.',
            'Check on leaving a field, clear the message when corrected, and recheck all fields on submit.'
          )
        }
      ],
      render: renderValidation
    },
    {
      id: 'search-filters',
      label: words('البحث وتصفية النتائج', 'Search and filters'),
      options: [
        {
          id: 'inline',
          label: words('فلاتر سريعة', 'Quick filters'),
          guidance: words(
            'ضع خيارات النوع بجانب النتائج كأزرار تحديد متعددة، واعرض العدد وخيار المسح عند وجود بحث أو فلتر.',
            'Put type filters beside results as multi-select buttons. Show a count and offer clearing when search or a filter is active.'
          )
        },
        {
          id: 'facets',
          label: words('فلاتر جانبية', 'Sidebar facets'),
          guidance: words(
            'اجمع مربعات الاختيار في عمود بمحاذاة النتائج في المساحة العريضة، واتركها فوق النتائج في المساحة الضيقة.',
            'Place grouped checkboxes beside results at wide widths and above results in tight spaces. Always show the result count.'
          )
        },
        {
          id: 'disclosure',
          label: words('فلاتر قابلة للطي', 'Collapsible filters'),
          guidance: words(
            'اختصر الفلاتر بزر واضح يفتح مجموعة خيارات، وأبقِ عدد النتائج والمسح متاحين وهي مطوية.',
            'Use a clear disclosure to reveal grouped filters. Keep the count and clear action available while collapsed.'
          )
        }
      ],
      render: renderSearch
    },
    {
      id: 'workflow-steps',
      label: words('خطوات التسجيل والطلبات', 'Registration and order steps'),
      options: [
        {
          id: 'horizontal',
          label: words('مؤشر أفقي', 'Horizontal stepper'),
          guidance: words(
            'رتّب الخطوات في صف يميّز الحالية والمكتملة، وضع شاشة مراجعة بروابط تعديل قبل الإرسال.',
            'Arrange steps in a row, distinguish the current and completed steps, and offer a review page with edit links before submission.'
          )
        },
        {
          id: 'vertical',
          label: words('مؤشر عمودي', 'Vertical stepper'),
          guidance: words(
            'اعرض الخطوات في عمود عندما تحتاج العناوين إلى مساحة، مع رجوع يحفظ الإجابات ومراجعة قبل الإرسال.',
            'Stack the step labels when they need space. Preserve earlier answers on back navigation and offer review before submission.'
          )
        },
        {
          id: 'compact',
          label: words('تقدّم مختصر', 'Compact progress'),
          guidance: words(
            'اعرض رقم الخطوة الحالية من الإجمالي مع مؤشر تقدّم، واعرض كل الإجابات في مراجعة يمكن الرجوع منها للتعديل.',
            'Show the current step and total with a progress indicator. Provide an editable summary of all answers for review.'
          )
        }
      ],
      render: renderWorkflow
    }
  ];
});
