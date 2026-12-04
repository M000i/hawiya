'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const build = require('../tools/build.js');
const details = require('../picker/js/core/design-details.js');
const resolve = require('../picker/js/core/resolve.js');
const generate = require('../picker/js/core/generate.js');
const describe = require('../picker/js/core/describe.js');
const storage = require('../picker/js/ui/storage.js');
const schema = require('../schema/identity.schema.json');
const arabic = require('../picker/i18n/ar.js');
const english = require('../picker/i18n/en.js');

const data = build.select(build.load(path.join(__dirname, '../library'))).data;
const ready = data.identities.find((identity) => identity.id === 'calm-corporate');
const baseline = {
  name: ready.name.ar,
  selections: Object.fromEntries(resolve.ELEMENTS.map((element) => [element, { template: ready.templates[element] }]))
};

test('all 30 design details match the export schema and wave two follows the approved order', () => {
  const definitions = Object.values(details.groups).flat();
  assert.equal(definitions.length, 30);
  assert.equal(new Set(details.order).size, 30);
  assert.deepEqual(details.secondWave, [
    'badges-tags',
    'long-form-content',
    'content-tabs',
    'selection-controls',
    'date-time-picker',
    'file-attachments',
    'contextual-help',
    'collapsible-sections',
    'result-pagination',
    'activity-timeline',
    'avatars-team',
    'breadcrumbs',
    'drag-reorder',
    'item-actions',
    'interface-tone'
  ]);
  const properties = schema.properties.extensions.properties.details.properties;
  assert.deepEqual(Object.keys(properties), details.order);
  for (const definition of definitions) {
    assert.equal(typeof definition.render, 'function');
    assert.equal(definition.options.length, 3);
    assert.deepEqual(
      properties[definition.id].enum,
      definition.options.map((option) => option.id)
    );
    for (const option of definition.options) {
      assert.match(option.label.ar, /[\u0600-\u06ff]/);
      assert.match(option.label.en, /[A-Za-z]/);
      assert.match(option.guidance.ar, /[\u0600-\u06ff]/);
      assert.match(option.guidance.en, /[A-Za-z]/);
      for (const [property, value] of Object.entries(option.values || {})) {
        assert.match(property, /^[a-z]+(?:-[a-z]+)*$/);
        assert.equal(typeof value, 'string');
        assert.doesNotMatch(value, /[;{}\n\r]|url\(/i);
      }
    }
  }
});

test('explicit details survive storing and export in identity, tokens, guide and copied description', () => {
  const selections = Object.fromEntries(
    Object.values(details.groups)
      .flat()
      .map((definition) => [definition.id, definition.options[1].id])
  );
  const id = resolve.resolve({ ...baseline, details: selections }, data);
  const files = generate.valueFiles(id);
  const roundTrip = storage.choicesOf(JSON.parse(files['identity.json']));
  assert.deepEqual(roundTrip.details, selections);
  assert.deepEqual(generate.valueFiles(resolve.resolve(roundTrip, data)), files);
  const design = generate.designMd(id);
  const styleGuide = generate.styleGuide(id);
  const copies = {
    ar: describe.text(id, arabic, null, { lang: 'ar' }),
    en: describe.text(id, english, null, { lang: 'en' })
  };

  for (const { detail, option } of details.selected(selections)) {
    assert.ok(design.includes(option.guidance.en), detail.id);
    assert.ok(styleGuide.includes(detail.label.ar), detail.id);
    assert.ok(copies.ar.includes(option.guidance.ar), detail.id);
    assert.ok(copies.en.includes(option.guidance.en), detail.id);
  }
  const pairs = details.variables(selections);
  const exported = JSON.parse(files['tokens.json']).$extensions.hawiya;
  assert.deepEqual(exported.extensions.details, selections);
  assert.deepEqual(exported.detailVariables, Object.fromEntries(pairs));
  for (const [name, value] of pairs) {
    assert.ok(files['tokens.css'].includes(name + ': ' + value));
    assert.ok(files['theme.css'].includes(name + ': ' + value));
  }
});

test('legacy identities keep their output shape and the resolver rejects invalid detail values', () => {
  const id = resolve.resolve(baseline, data);
  assert.equal(id.extensions.details, undefined);
  assert.doesNotMatch(generate.designMd(id), /## Design details/);
  assert.doesNotMatch(generate.valueFiles(id)['tokens.css'], /--detail-/);
  for (const value of [{ 'layout-grid': 'missing' }, { 'missing-setting': 'wide' }, [], {}]) {
    assert.throws(() => resolve.resolve({ ...baseline, details: value }, data), /details/);
  }
});
