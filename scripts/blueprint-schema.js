'use strict';

/*
 * Writes the blueprint lists in schema/identity.schema.json from the domain files (catalog plan, phase 2): the domain
 * ids, every domain's screen and feature ids once each (picker/js/core/blueprints.js allScreenIds/allFeatureIds), and
 * the ids of the patterns' forms (picker/js/core/patterns.js allFormIds) a screen can be given.
 * Run it after adding or changing a domain in picker/blueprints/, then `node scripts/build-schemas.js`.
 * tests/blueprints.test.js fails when the schema is out of date.
 *
 *   node scripts/blueprint-schema.js           write the lists
 *   node scripts/blueprint-schema.js --check   exit 1 if they are out of date
 */

const fs = require('node:fs');
const path = require('node:path');
const bp = require('../picker/js/core/blueprints.js');
const pt = require('../picker/js/core/patterns.js');

const FILE = path.join(__dirname, '..', 'schema', 'identity.schema.json');

function list(ids) {
  return '[' + ids.map((id) => JSON.stringify(id)).join(', ') + ']';
}

function render(text) {
  const start = text.indexOf('"blueprint": {');
  const end = text.indexOf('"interfaceFlow": {', start);
  if (start === -1 || end === -1) throw new Error('blueprint-schema: no blueprint block in ' + FILE);
  let block = text.slice(start, end);
  const swap = (re, ids) => {
    if (!re.test(block)) throw new Error('blueprint-schema: no match for ' + re);
    block = block.replace(re, (_, head) => head + list(ids));
  };
  swap(/("domain": \{ "enum": )\[[^\]]*\]/, bp.list().map((d) => d.id));
  swap(/("screens": \{[^{]*"items": \{ "enum": )\[[^\]]*\]/, bp.allScreenIds());
  swap(/("features": \{[^{]*"items": \{ "enum": )\[[^\]]*\]/, bp.allFeatureIds());
  swap(/("forms": \{[^{]*"propertyNames": \{ "enum": )\[[^\]]*\]/, bp.allScreenIds());
  swap(/("forms": \{[^{]*\{[^}]*\},\s*"additionalProperties": \{ "enum": )\[[^\]]*\]/, pt.allFormIds());
  return text.slice(0, start) + block + text.slice(end);
}

const before = fs.readFileSync(FILE, 'utf8');
const after = render(before);
if (process.argv.includes('--check')) {
  if (before !== after) {
    console.error('schema/identity.schema.json: the blueprint lists are out of date; run node scripts/blueprint-schema.js');
    process.exit(1);
  }
  console.log('schema/identity.schema.json: the blueprint lists are up to date');
} else {
  fs.writeFileSync(FILE, after);
  console.log('schema/identity.schema.json: ' + (before === after ? 'already up to date' : 'blueprint lists written'));
}
