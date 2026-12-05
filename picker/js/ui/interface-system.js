/* The screen flow and the existing design catalog share one editor panel. */
(function () {
  'use strict';

  var H = window.Hawiya;
  var els = {};
  var demo;
  var included = null;
  var model;
  var screen = 'shipping';
  var state = 'ready';
  var mapButtons = new Map();

  function node(tag, text) {
    var el = document.createElement(tag);
    el.textContent = text;
    return el;
  }

  function contract() {
    return H.interfaceSystem.contract(els.outcome.value, H.i18n.lang());
  }

  function show(view) {
    var workflow = view === 'workflow';
    els.workflow.hidden = !workflow;
    els.catalog.hidden = workflow;
    els.workflowTab.setAttribute('aria-pressed', String(workflow));
    els.catalogTab.setAttribute('aria-pressed', String(!workflow));
  }

  function markScreen(id) {
    screen = id;
    mapButtons.forEach(function (button, name) {
      if (name === id) button.setAttribute('aria-current', 'step');
      else button.removeAttribute('aria-current');
    });
    var step = model.screens.find(function (entry) {
      return entry.id === id;
    });
    var text = step ? step.rule : '';
    els.rule.textContent = text;
  }

  function markState(id) {
    state = id;
    Array.prototype.forEach.call(els.states.children, function (row) {
      row.classList.toggle('system-state-current', row.dataset.systemState === id);
    });
  }

  function draw() {
    model = contract();
    var text = model.title;
    els.flowTitle.textContent = text;
    text = model.summary;
    els.flowSummary.textContent = text;
    model.screens.forEach(function (entry) {
      var button = mapButtons.get(entry.id);
      if (!button) {
        button = node('button', entry.name);
        button.type = 'button';
        button.dataset.systemScreen = entry.id;
        button.setAttribute('aria-controls', 'system-demo');
        button.addEventListener('click', function () {
          demo.showScreen(entry.id);
        });
        var item = document.createElement('li');
        item.appendChild(button);
        els.map.appendChild(item);
        mapButtons.set(entry.id, button);
      }
      var text = entry.name;
      button.textContent = text;
    });
    els.states.replaceChildren.apply(
      els.states,
      model.states.map(function (entry) {
        var row = document.createElement('div');
        row.dataset.systemState = entry.id;
        row.append(node('dt', entry.name), node('dd', entry.rule));
        return row;
      })
    );
    els.acceptance.replaceChildren.apply(
      els.acceptance,
      model.acceptance.map(function (rule) {
        return node('li', rule);
      })
    );
    markScreen(screen);
    markState(state);
  }

  function syncChoice() {
    var value = H.state.choices().interfaceFlow || null;
    if (value === included) return;
    included = value;
    if (value) els.outcome.value = value;
    els.apply.hidden = Boolean(value);
    els.remove.hidden = !value;
    H.i18n.say(els.notice, value ? 'system.included' : null);
    draw();
  }

  function setChoice(value) {
    var ok = H.state.change(function (choices) {
      if (value) choices.interfaceFlow = value;
      else delete choices.interfaceFlow;
    });
    if (!ok) {
      if (included) els.outcome.value = included;
      H.i18n.say(els.notice, 'system.refused');
    }
    return ok;
  }

  function init() {
    els.workflow = document.getElementById('system-workflow-view');
    els.catalog = document.getElementById('system-catalog-view');
    els.workflowTab = document.getElementById('system-workflow-tab');
    els.catalogTab = document.getElementById('system-catalog-tab');
    els.flowTitle = document.getElementById('system-flow-title');
    els.flowSummary = document.getElementById('system-flow-summary');
    els.map = document.getElementById('system-screens');
    els.rule = document.getElementById('system-screen-rule');
    els.outcome = document.getElementById('system-outcome');
    els.states = document.getElementById('system-state-list');
    els.acceptance = document.getElementById('system-acceptance');
    els.apply = document.getElementById('system-apply');
    els.remove = document.getElementById('system-remove');
    els.notice = document.getElementById('system-export-status');
    els.workflowTab.addEventListener('click', function () {
      show('workflow');
    });
    els.catalogTab.addEventListener('click', function () {
      show('catalog');
    });
    els.outcome.addEventListener('change', function () {
      if (!included || !setChoice(els.outcome.value)) draw();
    });
    els.apply.addEventListener('click', function () {
      if (setChoice(els.outcome.value)) els.remove.focus({ preventScroll: true });
    });
    els.remove.addEventListener('click', function () {
      if (!setChoice(null)) return;
      H.i18n.say(els.notice, 'system.removed');
      els.apply.focus({ preventScroll: true });
    });
    document.getElementById('system-test').addEventListener('click', function () {
      H.dock.sheet(false, true);
      H.dock.show('system');
      var title = document.getElementById('system-demo-title');
      title.scrollIntoView({ block: 'nearest' });
      title.focus({ preventScroll: true });
    });
    syncChoice();
    if (!model) draw();
    demo = H.shippingDemo.mount(document.getElementById('system-demo'), {
      choice: function () {
        return els.outcome.value;
      },
      onState: markState,
      onScreen: markScreen
    });
    document.addEventListener('hawiya:state', syncChoice);
    document.addEventListener('hawiya:lang', draw);
  }

  H.interfaceSystemView = { show: show };
  document.addEventListener('DOMContentLoaded', function () {
    H.state.whenReady(init);
  });
})();
