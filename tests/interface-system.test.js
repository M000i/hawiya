'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const build = require('../tools/build.js');
const bundle = require('../picker/js/core/bundle.js');
const describe = require('../picker/js/core/describe.js');
const generate = require('../picker/js/core/generate.js');
const resolve = require('../picker/js/core/resolve.js');
const system = require('../picker/js/core/interface-system.js');
const storage = require('../picker/js/ui/storage.js');
const dictionaries = { ar: require('../picker/i18n/ar.js'), en: require('../picker/i18n/en.js') };

const data = build.select(build.load(path.join(__dirname, '../library'))).data;
const ready = data.identities.find((identity) => identity.id === 'calm-corporate');
const initial = {
  name: ready.name.ar,
  selections: Object.fromEntries(resolve.ELEMENTS.map((element) => [element, { template: ready.templates[element] }]))
};
const choices = ['shipping-review', 'shipping-stay'];

test('an approved interface flow keeps its choice and the complete contract in the export', () => {
  for (const choice of choices) {
    const identity = resolve.resolve({ ...initial, interfaceFlow: choice }, data);
    const exportBundle = bundle.build(identity);
    const files = exportBundle.files;
    const savedChoice = storage.choicesOf(JSON.parse(files['identity.json']));
    assert.equal(savedChoice.interfaceFlow, choice);
    assert.equal(JSON.parse(files['tokens.json']).$extensions.hawiya.extensions.interfaceFlow, choice);
    assert.deepEqual(bundle.build(resolve.resolve(savedChoice, data)), exportBundle);
    assert.deepEqual(bundle.verify(exportBundle), []);

    const contract = system.contract(choice, 'en');
    const arContract = system.contract(choice, 'ar');
    assert.match(files['DESIGN.md'], /^## Interface system$/m);
    for (const text of [
      contract.summary,
      ...contract.screens.map((screen) => screen.rule),
      ...contract.states.map((state) => state.rule),
      ...contract.acceptance
    ]) {
      assert.ok(files['DESIGN.md'].includes(text), text);
    }
    assert.match(files['style-guide.html'], /data-section="interface-system"/);
    const guideContract = identity.project.language === 'en' ? contract : arContract;
    assert.ok(files['style-guide.html'].includes(guideContract.title));
    assert.ok(files['style-guide.html'].includes(guideContract.labels.acceptance));

    for (const [lang, dict] of Object.entries(dictionaries)) {
      const localized = system.contract(choice, lang);
      const text = describe.text(identity, dict, null, { lang });
      assert.ok(text.includes(localized.title));
      for (const item of [...localized.screens, ...localized.states]) {
        assert.ok(text.includes(item.rule), item.id);
      }
      for (const criterion of localized.acceptance) assert.ok(text.includes(criterion), criterion);
    }
  }
});

test('an interface flow is opt-in and only accepts configured policies', () => {
  const identity = resolve.resolve(initial, data);
  assert.equal(identity.extensions.interfaceFlow, undefined);
  assert.equal(storage.choicesOf(identity).interfaceFlow, undefined);
  assert.doesNotMatch(generate.designMd(identity), /^## Interface system$/m);
  assert.doesNotMatch(generate.styleGuide(identity), /data-section="interface-system"/);
  for (const invalid of ['unknown', {}, null]) {
    assert.throws(() => resolve.resolve({ ...initial, interfaceFlow: invalid }, data), /interfaceFlow/);
  }
});

test('the plain browser generator exports the same approved flow as Node', () => {
  const identity = resolve.resolve({ ...initial, interfaceFlow: 'shipping-stay' }, data);
  const picker = path.join(__dirname, '../picker');
  const sandbox = { self: {}, identityText: JSON.stringify(identity) };
  const scripts = [
    'data/font-faces.js',
    'js/core/schemas.js',
    'js/core/validate.js',
    'js/core/contrast.js',
    'js/core/locale.js',
    'js/core/recipe.js',
    'js/core/interface-system.js',
    'js/core/generate.js',
    'js/core/moments.js',
    'js/core/site-motion.js',
    'js/core/bundle.js'
  ];
  for (const script of scripts) {
    vm.runInNewContext(fs.readFileSync(path.join(picker, script), 'utf8'), sandbox, { filename: script });
  }
  const browserBundle = vm.runInNewContext(
    'JSON.stringify(self.Hawiya.bundle.build(JSON.parse(identityText)))',
    sandbox
  );
  assert.equal(browserBundle, JSON.stringify(bundle.build(identity)));
});
