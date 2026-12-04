/* The design detail pickers and their interactive examples in All parts. */
(function () {
  'use strict';

  var H = window.Hawiya;
  var groups = H.designDetails.groups;
  var rows = [];
  var expandedRow;
  var dialog;
  var dialogTitle;
  var dialogContent;
  var dockedExample;

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function t(labels, key) {
    return labels ? labels[H.i18n.lang()] : key ? H.i18n.t(key) : '';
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

  function expandExample(detail, host, button) {
    if (dialog.open) return;
    dockedExample = { host: host, parent: host.parentNode, opener: button };
    dialogTitle.textContent = t(detail.label);
    dialogContent.append(host);
    dialog.showModal();
  }

  function restoreExample() {
    if (!dockedExample) return;
    dockedExample.parent.append(dockedExample.host);
    if (dockedExample.opener.getClientRects().length) dockedExample.opener.focus({ preventScroll: true });
    dockedExample = null;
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
    var expand = translated(el('button', 'secondary-btn detail-expand'), 'details.expandExample');
    expand.type = 'button';
    expand.setAttribute('data-expand-example', '');
    expand.setAttribute('aria-haspopup', 'dialog');
    var host = el('div', 'detail-example');
    expand.addEventListener('click', function () {
      expandExample(detail, host, expand);
    });
    box.append(expand, controls, status, guidance, host);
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
      current.textContent = t(active && active.label);
      current.hidden = !active;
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
      if (row.open) {
        if (expandedRow && expandedRow !== row) {
          expandedRow.open = false;
          summary.scrollIntoView({ block: 'nearest' });
        }
        expandedRow = row;
      } else if (expandedRow === row) {
        expandedRow = null;
      }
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

  function init() {
    var panel = document.getElementById('design-details');
    dialog = document.getElementById('detail-preview-dialog');
    dialogTitle = document.getElementById('detail-preview-title');
    dialogContent = document.getElementById('detail-preview-content');
    document.getElementById('detail-preview-close').addEventListener('click', function () {
      dialog.close();
    });
    dialog.addEventListener('close', restoreExample);
    Object.keys(groups).forEach(function (group) {
      var section = el('div', 'detail-group');
      section.dataset.detailGroup = group;
      section.hidden = true;
      groups[group].forEach(function (detail) {
        section.append(makeRow(group, detail));
      });
      panel.append(section);
    });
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
