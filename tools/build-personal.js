#!/usr/bin/env node
/* Builds private/<name>.json (a personal sign set to import in the app on each device) from private/personal-src.js.
   Everything in private/ is git-ignored. private/personal-src.js uses the same notation as js/signs-uk.js, but calls P(...) for each changed sign.
   Usage: THREE_PATH=... node tools/build-personal.js */
global.THREE = require(process.env.THREE_PATH || 'three');
require('../js/skeleton.js'); require('../js/solver.js'); require('../js/words.js'); require('../js/signs-src.js'); require('../js/signs-uk.js'); require('../js/signs-uk-review.js');
const fs = require('fs'), path = require('path');
SIGNSRC.sets.personal = {};
SIGNSRC.P = (id, conf, desc, keys, note) => SIGNSRC.S('personal', id, conf, desc, keys, note);
const meta = require('../private/personal-src.js');
const skel = SK.buildSkeleton(), signs = {}, warn = [];
const round = o => JSON.parse(JSON.stringify(o, (k, v) => typeof v === 'number' ? Math.round(v * 1000) / 1000 : v));
for (const [id, src] of Object.entries(SIGNSRC.sets.personal)) {
  if (!WORDS.WORDS.some(w => w.id === id.split('@')[0])) { warn.push(id + ': unknown word id'); continue; }
  try {
    const r = SOLVER.compileSign(skel, src);
    const bad = r.report.filter(x => x.dist > .035 || x.palm < .6 || x.fing < .6);
    if (bad.length) warn.push(`${id}: ` + bad.map(b => `${b.side} d=${b.dist} p=${b.palm} f=${b.fing}`).join('; '));
    signs[id] = { keys: r.keys, conf: src.conf, desc: src.desc || '', note: src.note || '', vlabel: src.vlabel || '', src: round({ keys: src.keys, conf: src.conf, desc: src.desc, note: src.note }) };
  } catch (e) { warn.push(`${id}: ERROR ${e.message}`); }
}
const set = { base: meta.base || 'uk', made: Date.now(), signs };
/* 1. the file to import in the app (Settings → Personal sign set → Upload), once on each device */
const label = id => { const w = WORDS.WORDS.find(x => x.id === id.split('@')[0]); return w ? w.gb : id; };
const doc = { app: 'sign-pals', kind: 'personal-sign-set', version: 1, basedOn: set.base,
  signs: Object.entries(SIGNSRC.sets.personal).filter(([id]) => signs[id]).map(([id, src]) => ({ id, word: label(id), checked: true, howSure: src.conf, description: src.desc || '', note: src.note || '', keys: round(src.keys) })) };
doc.checked = [...new Set(meta.checked || [])].filter(id => !signs[id] && WORDS.WORDS.some(w => w.id === id));
set.checked = doc.checked;
const outJson = path.join(__dirname, '../private/' + (meta.file || 'personal-set') + '.json');
fs.writeFileSync(outJson, JSON.stringify(doc, null, 1));
/* 2. a preview copy for tools/preview-sheet.html?lang=personal (never loaded by the app) */
fs.writeFileSync(path.join(__dirname, '../private/signs-personal-preview.js'), 'window.SIGNPALS_PERSONAL = ' + JSON.stringify(set) + ';\n');
console.log('built', Object.keys(signs).length, 'changed +', doc.checked.length, 'checked-same signs ->', path.relative(process.cwd(), outJson));
if (warn.length) console.log(warn.join('\n'));
