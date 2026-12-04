/* The design detail pickers and their interactive examples in All parts. */
(function () {
  'use strict';

  var H = window.Hawiya;
  var groups = H.designDetails.groups;
  var rows = [];
  var firstHeadings = [
    { id: 'visual', key: 'details.visual' },
    { id: 'states', key: 'details.states' },
    { id: 'flows', key: 'details.flows' }
  ];
  var secondHeadings = [
    { id: 'content', key: 'details.content' },
    { id: 'navigation', key: 'details.navigation' },
    { id: 'product', key: 'details.product' }
  ];

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function t(labels, key) {
    return labels ? labels[H.i18n.lang()] : H.i18n.t(key);
  }

  function translated(node, key) {
    node.setAttribute('data-i18n', key);
    node.textContent = H.i18n.t(key);
    return node;
  }

  function select(id, preset, status) {
    var ok = H.state.change(function (choices) {
      var details = choices.details || {};
      if (preset) details[id] = preset;
      else delete details[id];
      if (Object.keys(details).length) choices.details = details;
      else delete choices.details;
    });
    H.i18n.say(status, ok ? null : 'details.refused');
  }

  function makeRow(group, detail) {
    var row = el('details', 'detail-entry');
    row.setAttribute('data-design-detail', detail.id);
    var summary = el('summary', 'detail-summary');
    var label = el('span');
    label.id = 'detail-label-' + detail.id;
    var current = el('small');
    summary.append(label, current);
    var box = el('div', 'detail-body');
    var controls = H.choice.group(el('div', 'detail-options'), { labelledby: label.id });
    var status = el('p', 'detail-option-status');
    status.setAttribute('role', 'status');
    var buttons = [null].concat(detail.options).map(function (option) {
      var button = H.choice.option(el('button', 'secondary-btn'));
      button.type = 'button';
      button.setAttribute('data-detail-preset', option ? option.id : '');
      button.addEventListener('click', function () {
        select(detail.id, option && option.id, status);
      });
      controls.append(button);
      return button;
    });
    var guidance = el('p', 'note detail-guidance');
    var sampleLabel = translated(el('p', 'detail-sample-label'), 'details.sample');
    var host = el('div', 'detail-example');
    box.append(controls, status, guidance, sampleLabel, host);
    row.append(summary, box);

    var sample;
    var content;
    var rendered;
    function mount() {
      if (sample) return;
      var shadow = host.attachShadow({ mode: 'open' });
      ['detail-demo', 'detail-' + group].forEach(function (file) {
        var stylesheet = el('link');
        stylesheet.rel = 'stylesheet';
        stylesheet.href = 'scenes/details/' + file + '.css';
        shadow.append(stylesheet);
      });
      sample = el('div', 'hd-demo');
      sample.dataset.detail = detail.id;
      content = el('div');
      sample.append(content);
      shadow.append(sample);
    }

    function update(identity, mode) {
      var settings = identity.extensions.details;
      var value = settings && settings[detail.id];
      var active = detail.options.find(function (option) {
        return option.id === value;
      });
      label.textContent = t(detail.label);
      current.textContent = t(active && active.label, 'details.base');
      buttons.forEach(function (button, index) {
        button.textContent = t(index && detail.options[index - 1].label, 'details.base');
        H.choice.mark(button, button.dataset.detailPreset === (value || ''));
      });
      guidance.textContent = t(active && active.guidance, 'details.suggested');
      if (!row.open) return;
      mount();
      var lang = H.i18n.lang();
      sample.dir = lang === 'ar' ? 'rtl' : 'ltr';
      sample.lang = lang;
      sample.dataset.mode = mode;
      sample.style.cssText = '';
      sample.style.colorScheme = mode;
      H.generate.cssVariables(identity, mode).forEach(function (pair) {
        sample.style.setProperty(pair[0], pair[1]);
      });
      var option = active || detail.options[0];
      var key = lang + ':' + option.id;
      if (rendered !== key) {
        sample.dataset.variant = option.id;
        content.replaceChildren(detail.render({ el: el, t: t }, option.id));
        rendered = key;
      }
    }

    row.addEventListener('toggle', function () {
      update(H.state.identity(), H.preview.mode());
    });
    rows.push(update);
    return row;
  }

  function refresh() {
    var identity = H.state.identity();
    var mode = H.preview.mode();
    rows.forEach(function (update) {
      update(identity, mode);
    });
  }

  function groupList(headings) {
    var list = el('div', 'detail-groups');
    headings.forEach(function (group) {
      var section = el('section', 'detail-group');
      section.append(translated(el('h4'), group.key));
      groups[group.id].forEach(function (detail) {
        section.append(makeRow(group.id, detail));
      });
      list.append(section);
    });
    return list;
  }

  function init() {
    var panel = document.getElementById('design-details');
    var title = translated(el('h3'), 'details.title');
    var header = el('div', 'detail-heading');
    var jump = translated(el('button', 'secondary-btn'), 'details.jumpSecond');
    jump.type = 'button';

    var phase = el('section', 'detail-phase');
    phase.id = 'design-details-second-wave';
    phase.setAttribute('aria-labelledby', 'design-details-second-title');
    var phaseTitle = translated(el('h3'), 'details.secondTitle');
    phaseTitle.id = 'design-details-second-title';
    phaseTitle.tabIndex = -1;
    jump.addEventListener('click', function () {
      phaseTitle.scrollIntoView({ block: 'start' });
      phaseTitle.focus({ preventScroll: true });
    });
    header.append(title, jump);
    panel.append(header, groupList(firstHeadings), phase);
    phase.append(phaseTitle, groupList(secondHeadings));
    document.addEventListener('hawiya:state', refresh);
    document.addEventListener('hawiya:lang', refresh);
    document.addEventListener('hawiya:preview', function (event) {
      // Most preview updates come from interactions inside a scene that leave the mode and details intact.
      if (mode !== event.detail.mode) {
        mode = event.detail.mode;
        refresh();
      }
    });
    var mode = H.preview.mode();
    refresh();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      H.state.whenReady(init);
    });
  } else {
    H.state.whenReady(init);
  }
})();
