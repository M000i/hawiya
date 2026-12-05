// A local, interactive checkout example. The draft and simulated connection belong to this example only.
(function () {
  'use strict';

  var H = window.Hawiya;
  var t = H.i18n.t;
  var STATUS = {
    ready: 'shippingDemo.ready',
    invalid: 'shippingDemo.invalid',
    saving: 'shippingDemo.saving',
    offline: 'shippingDemo.offline',
    saved: 'shippingDemo.saved'
  };

  function element(tag, className, key) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (key) H.i18n.say(node, key);
    return node;
  }

  function button(key, primary, id) {
    var node = element('button', primary ? 'export-btn' : 'secondary-btn', key);
    node.type = 'button';
    if (id) node.id = id;
    return node;
  }

  function view(id, key) {
    var heading = element('h4', 'shipping-demo-title', key);
    heading.id = 'shipping-demo-heading-' + id;
    heading.tabIndex = -1;
    var section = element('section', 'shipping-demo-view');
    section.dataset.shippingView = id;
    section.setAttribute('aria-labelledby', heading.id);
    section.append(heading);
    return { section: section, heading: heading };
  }

  function field(name, key) {
    var row = element('div', 'shipping-demo-field');
    var label = element('label', null, key);
    var input = element('input');
    input.id = 'shipping-demo-' + name;
    input.type = 'text';
    input.dir = 'auto';
    input.setAttribute('aria-required', 'true');
    input.maxLength = 120;
    input.autocomplete = 'off';
    label.htmlFor = input.id;
    var error = element('p', 'shipping-demo-error', 'shippingDemo.required');
    error.id = input.id + '-error';
    error.hidden = true;
    row.append(label, input, error);
    return { row: row, input: input, error: error };
  }

  function markField(field, invalid) {
    field.error.hidden = !invalid;
    if (invalid) {
      field.input.setAttribute('aria-invalid', 'true');
      field.input.setAttribute('aria-describedby', field.error.id);
    } else {
      field.input.removeAttribute('aria-invalid');
      field.input.removeAttribute('aria-describedby');
    }
  }

  function mount(container, control) {
    var screen;
    var state;
    var pending = null;
    var saved = null;
    var edited = false;

    var root = element('div', 'shipping-demo');
    var toolbar = element('div', 'shipping-demo-toolbar');
    var connection = element('label', 'shipping-demo-connection');
    var offline = element('input');
    offline.type = 'checkbox';
    offline.id = 'shipping-demo-offline';
    connection.append(offline, element('span', null, 'shippingDemo.simulateOffline'));
    var resetButton = button('shippingDemo.reset', false, 'shipping-demo-reset');
    toolbar.append(connection, resetButton);

    var views = {
      cart: view('cart', 'shippingDemo.cart'),
      shipping: view('shipping', 'shippingDemo.shipping'),
      review: view('review', 'shippingDemo.review')
    };
    var goToShipping = button('shippingDemo.continue', true);
    views.cart.section.append(element('p', 'note', 'shippingDemo.cartBody'), goToShipping);

    var city = field('city', 'shippingDemo.city');
    var street = field('street', 'shippingDemo.street');
    var fields = [city, street];
    var save = button('shippingDemo.save', true, 'shipping-demo-save');
    views.shipping.section.append(city.row, street.row, save);

    var values = element('dl', 'shipping-demo-address');
    var reviewCity = element('bdi');
    var reviewStreet = element('bdi');
    var cityValue = element('dd');
    var streetValue = element('dd');
    cityValue.append(reviewCity);
    streetValue.append(reviewStreet);
    values.append(
      element('dt', null, 'shippingDemo.city'),
      cityValue,
      element('dt', null, 'shippingDemo.street'),
      streetValue
    );
    var missing = element('p', 'note', 'shippingDemo.missingAddress');
    var editButton = button('shippingDemo.edit', false);
    views.review.section.append(values, missing, editButton);

    var status = element('p', 'shipping-demo-status');
    status.id = 'shipping-demo-status';
    status.setAttribute('role', 'status');
    status.setAttribute('aria-atomic', 'true');
    root.append(toolbar, views.cart.section, views.shipping.section, views.review.section, status);
    container.append(root);

    function seed() {
      city.input.value = t('shippingDemo.sampleCity');
      street.input.value = t('shippingDemo.sampleStreet');
    }

    function showReview() {
      values.hidden = !saved;
      missing.hidden = !!saved;
      if (saved) {
        setText(reviewCity, saved.city);
        setText(reviewStreet, saved.street);
      }
    }

    function setState(next) {
      if (state === next) return;
      state = next;
      root.dataset.shippingState = next;
      save.setAttribute('aria-disabled', next === 'saving' ? 'true' : 'false');
      fields.forEach(function (field) {
        field.input.readOnly = next === 'saving';
      });
      H.i18n.say(save, next === 'offline' ? 'shippingDemo.retry' : 'shippingDemo.save');
      H.i18n.say(status, STATUS[next]);
      if (control.onState) control.onState(next);
    }

    function setScreen(next, focus) {
      if (!Object.prototype.hasOwnProperty.call(views, next)) return;
      if (screen !== next) {
        screen = next;
        root.dataset.shippingScreen = next;
        status.hidden = next === 'cart' || (next === 'review' && !saved);
        Object.keys(views).forEach(function (id) {
          views[id].section.hidden = id !== next;
        });
        if (control.onScreen) control.onScreen(next);
      }
      if (focus) views[next].heading.focus();
    }

    function cancelSave() {
      if (pending === null) return;
      clearTimeout(pending);
      pending = null;
      setState('ready');
    }

    function submit() {
      if (pending !== null) return;
      var firstInvalid;
      fields.forEach(function (field) {
        var invalid = !field.input.value.trim();
        markField(field, invalid);
        if (invalid && !firstInvalid) firstInvalid = field.input;
      });
      if (firstInvalid) {
        setState('invalid');
        firstInvalid.focus();
        return;
      }

      var startedOffline = offline.checked;
      var choice = control.choice();
      var draft = { city: city.input.value.trim(), street: street.input.value.trim() };
      pending = setTimeout(function () {
        pending = null;
        if (startedOffline || offline.checked) {
          setState('offline');
          return;
        }
        saved = draft;
        showReview();
        setState('saved');
        if (choice === 'shipping-review') setScreen('review', true);
      }, 400);
      setState('saving');
    }

    function reset() {
      cancelSave();
      edited = false;
      saved = null;
      offline.checked = false;
      seed();
      fields.forEach(function (field) {
        markField(field, false);
      });
      showReview();
      setScreen('shipping', false);
      setState('ready');
    }

    function edit() {
      if (state === 'saved') setState('ready');
      setScreen('shipping', true);
    }

    fields.forEach(function (field) {
      field.input.addEventListener('input', function () {
        edited = true;
        if (field.input.value.trim()) markField(field, false);
        if (state === 'saved' || (state === 'invalid' && fields.every(isComplete))) setState('ready');
      });
      field.input.addEventListener('keydown', function (event) {
        if (event.key !== 'Enter' || event.isComposing) return;
        event.preventDefault();
        submit();
      });
    });
    save.addEventListener('click', submit);
    resetButton.addEventListener('click', reset);
    goToShipping.addEventListener('click', edit);
    editButton.addEventListener('click', edit);
    document.addEventListener('hawiya:lang', function () {
      if (!edited && !saved && state === 'ready') seed();
    });

    reset();
    return {
      reset: reset,
      showScreen: function (id) {
        if (id !== screen && Object.prototype.hasOwnProperty.call(views, id)) cancelSave();
        setScreen(id, false);
      }
    };
  }

  function isComplete(field) {
    return !!field.input.value.trim();
  }

  function setText(node, text) {
    node.textContent = text;
  }

  H.shippingDemo = { mount: mount };
})();
