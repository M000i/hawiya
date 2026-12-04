/* Selectable design details shared by the picker, preview and export. */
(function (root, factory) {
  'use strict';

  if (typeof module === 'object' && module.exports) {
    module.exports = factory(
      require('./design-detail-visual.js'),
      require('./design-detail-states.js'),
      require('./design-detail-flows.js'),
      require('./design-detail-content.js'),
      require('./design-detail-navigation.js'),
      require('./design-detail-product.js')
    );
  } else {
    var H = root.Hawiya;
    H.designDetails = factory(
      H.designDetailVisual,
      H.designDetailStates,
      H.designDetailFlows,
      H.designDetailContent,
      H.designDetailNavigation,
      H.designDetailProduct
    );
  }
})(typeof self !== 'undefined' ? self : this, function (visual, states, flows, content, navigation, product) {
  'use strict';

  var groups = {
    visual: visual,
    states: states,
    flows: flows,
    content: content,
    navigation: navigation,
    product: product
  };
  var secondWave = content.concat(navigation, product).map(function (detail) {
    return detail.id;
  });
  var order = [
    'layout-grid',
    'surface-layers',
    'image-treatment',
    'interaction-states',
    'borders-dividers',
    'empty-states',
    'dialogs-panels',
    'loading-progress',
    'form-validation',
    'section-backgrounds',
    'search-filters',
    'illustrations',
    'workflow-steps',
    'recovery-states',
    'brand-logo'
  ].concat(secondWave);
  var byId = Object.create(null);

  Object.keys(groups).forEach(function (group) {
    groups[group].forEach(function (detail) {
      byId[detail.id] = detail;
    });
  });

  function selected(choices) {
    return order.reduce(function (out, id) {
      var detail = byId[id];
      var option = detail.options.find(function (candidate) {
        return choices && candidate.id === choices[id];
      });
      if (option) out.push({ detail: detail, option: option });
      return out;
    }, []);
  }

  function variables(choices) {
    var pairs = [];
    selected(choices).forEach(function (entry) {
      var values = entry.option.values || {};
      Object.keys(values).forEach(function (name) {
        pairs.push(['--detail-' + entry.detail.id + '-' + name, values[name]]);
      });
    });
    return pairs;
  }

  return { groups: groups, order: order, secondWave: secondWave, selected: selected, variables: variables };
});
