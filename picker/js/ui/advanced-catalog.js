/* One group at a time in the All parts catalog. */
(function () {
  'use strict';

  var H = window.Hawiya;
  var legacyGroups = {
    foundation: [
      'identities',
      'colors',
      'modes',
      'fonts',
      'type-scale',
      'radius',
      'shadows',
      'icons',
      'spacing',
      'direction'
    ],
    components: ['buttons', 'cards', 'status', 'motion', 'inputs', 'alerts', 'locale', 'account'],
    sites: ['header', 'footer', 'site-extras', 'hero', 'sections', 'commerce'],
    apps: ['mobile-shell', 'app-icon', 'app-flows', 'web-shell', 'desktop-shell', 'ext-shell', 'ext-pages'],
    data: ['chart-colors', 'charts', 'kpi', 'data-table']
  };
  var groupByElement = new Map();
  var select;

  Object.keys(legacyGroups).forEach(function (group) {
    legacyGroups[group].forEach(function (element) {
      groupByElement.set(element, group);
    });
  });

  function init() {
    select = document.getElementById('catalog-group');
    var core = document.getElementById('catalog-core');
    var details = document.getElementById('design-details');
    var galleries = core.querySelectorAll('[data-element]');
    var sections = details.querySelectorAll('[data-detail-group]');

    function show() {
      var group = select.value;
      var isCore = Object.prototype.hasOwnProperty.call(legacyGroups, group);
      core.hidden = !isCore;
      details.hidden = isCore;
      Array.prototype.forEach.call(galleries, function (gallery) {
        gallery.hidden = groupByElement.get(gallery.dataset.element) !== group;
      });
      Array.prototype.forEach.call(sections, function (section) {
        section.hidden = section.dataset.detailGroup !== group;
        if (section.hidden) {
          Array.prototype.forEach.call(section.querySelectorAll('details[open]'), function (row) {
            row.open = false;
          });
        }
      });
    }

    select.addEventListener('change', show);
    show();
  }

  H.catalog = {
    showElement: function (element) {
      var group = groupByElement.get(element);
      if (select && group && select.value !== group) {
        select.value = group;
        select.dispatchEvent(new Event('change'));
      }
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      H.state.whenReady(init);
    });
  } else {
    H.state.whenReady(init);
  }
})();
