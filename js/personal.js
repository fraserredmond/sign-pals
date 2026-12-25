/* Sign Pals – personal sign sets.
   A personal set starts from the UK or US signs and replaces some of them. Families can:
   1. download a set as an "instructions" file (plain JSON that explains its own format),
   2. ask an AI (or edit by hand) to change the signs to match the signing they use,
   3. upload the result. Changed signs are turned into animations on this device.
   The set is kept in this browser and in backups, never in the app's files. */
(function (G) {
  'use strict';
  const SRC_FILES = ['js/signs-src.js', 'js/signs-uk.js', 'js/signs-uk-review.js', 'js/signs-asl.js', 'js/signs-asl-review.js'];
  const POINTS = ['palm', 'back', 'heel', 'side', 'edge', 'knuckles', 'index', 'middle', 'tips', 'pinky', 'thumb'];
  const DIRWORDS = ['up', 'down', 'fwd', 'back', 'in', 'out'];
  const WIG = ['fore', 'wb', 'ws'];
  const ADJ = ['dws', 'dfore', 'dwb', 'delbow', 'dfwd', 'dside', 'dtwist'].concat(WIG);
  const FACE = { smile: [-1, 1], brow: [-1, 1], open: [0, 1] }, HEAD = { nod: [-30, 30], turn: [-50, 50], tilt: [-25, 25] }, BODY = { lean: [-15, 25], turn: [-50, 50], hop: [0, .3] };
  const LMTEXT = {
    top: 'top of the head', forehead: 'forehead', temple: 'side of the forehead (temple), signing hand’s side', eye: 'just under the eye, signing hand’s side', eyes: 'between the eyes',
    nose: 'nose', ear: 'ear, signing hand’s side', cheek: 'cheek, signing hand’s side', mouth: 'mouth / lips', chin: 'chin', jaw: 'jaw, signing hand’s side', neck: 'throat',
    shoulder: 'shoulder, signing hand’s side', chest: 'middle of the chest', chestS: 'chest, signing hand’s side', heart: 'chest over the heart (signer’s left)', tummy: 'tummy', waist: 'waist, signing hand’s side',
    hip: 'hip, signing hand’s side', thigh: 'top of the thigh', space: 'neutral signing space in front of the chest', spaceHigh: 'signing space in front of the face', spaceLow: 'signing space in front of the tummy',
    spaceS: 'signing space to the signing hand’s side', spaceFar: 'further out in front, arm more stretched', faceFront: 'in front of the face, a little away', headS: 'beside the head',
    overhead: 'above the head, to the side', above: 'above the head, in front', armpit: 'armpit', upperArm: 'outside of the upper arm (on the hand’s own side)', elbowS: 'beside the elbow'
  };
  let srcState = 0, srcWait = [];
  /* load the readable sign descriptions (only needed for download/upload) */
  function loadSource(cb) {
    if (srcState === 2) return cb(null);
    srcWait.push(cb); if (srcState === 1) return; srcState = 1;
    let i = 0;
    const next = () => {
      if (i >= SRC_FILES.length) { srcState = 2; const w = srcWait; srcWait = []; w.forEach(f => f(null)); return; }
      const s = document.createElement('script'); s.src = SRC_FILES[i++]; s.onload = next;
      s.onerror = () => { srcState = 0; const w = srcWait; srcWait = []; w.forEach(f => f(new Error('Could not load the sign descriptions (' + s.src + '). Check your connection and try again.'))); };
      document.head.appendChild(s);
    };
    next();
  }
  const round = o => JSON.parse(JSON.stringify(o, (k, v) => typeof v === 'number' ? Math.round(v * 1000) / 1000 : v));
  const baseSrc = base => ((G.SIGNSRC || {}).sets || {})[base] || {};

  /* ---------- download ---------- */
  function instructions(o) {
    // o: { base:'uk'|'asl', personal (set or null), ids (array or null), words: [{id,label,topic}], name }
    const src = baseSrc(o.base), pers = o.personal, list = [];
    for (const w of o.words) {
      for (const id of [w.id].concat(Object.keys(src).filter(k => k.startsWith(w.id + '@')))) {
        const p = pers && pers.signs && pers.signs[id], s = (p && p.src) ? p : src[id];
        if (!s || !s.keys) continue;
        const e = { id, word: w.label + (id.includes('@') ? ' (another version)' : ''), topic: w.topic, checked: false, howSure: s.conf || 3, description: s.desc || '', note: s.note || '', keys: round(s.keys) };
        if (src[id] && src[id].vlabel) e.versionLabel = src[id].vlabel;
        if (p && !p.src) e.note = (e.note ? e.note + ' ' : '') + '(Adjusted by hand in the app; these keys are the earlier version.)';
        list.push(e);
      }
    }
    const HS = {}; for (const k in SK.HANDS) HS[k] = SK.HANDS[k].label;
    return {
      app: 'sign-pals', kind: 'personal-sign-set', version: 1,
      basedOn: o.base,
      READ_ME_FIRST: [
        'This file describes signs for the Sign Pals app, where a 3D character signs each word. You can change it by hand or ask an AI assistant to help.',
        'TASK FOR AN AI: Update the signs in "signs" so they match the signing system or local versions described by the person asking (for example a school’s key-word signing, or a family’s own versions). Use only sign descriptions you are confident about or that the person gives you.',
        'Reply with ONE JSON object in exactly this file’s format: keep "app", "kind", "version" and "basedOn"; put the changed signs in "signs". You may leave out "READ_ME_FIRST", "format" and any sign you did not change – the app keeps the original for anything left out.',
        'Keep each sign’s "id" exactly as it is. Do not invent new ids. Words without a sign can be added by using their id from this file’s "wordsWithoutSigns" list.',
        'For each changed sign: rewrite "keys" (the movement), update "description" in plain English, set "howSure" from 1 (a guess) to 5 (very sure), and use "note" for anything a grown-up should check.',
        'Every sign starts with "checked": false. For EVERY sign you compare with the source (for example a drawing), set "checked" to true and include it in your reply – both the ones you change and the ones that already match (keep their keys exactly as they are). Leave out signs you did not compare. Never include a sign you did not compare.',
        'Check every value against "format" below. Values not listed there will be rejected when the file is uploaded.',
        'Copyright: some signing systems’ pictures, videos and descriptions are copyright. Only use material you have the right to use. A personal set stays on the device it is uploaded to; only share it if you are allowed to.'
      ],
      format: {
        overview: 'A sign is a list of key poses ("keys"). The character moves smoothly from one key to the next. Each key says where the right hand (R) and left hand (L) are, what shape they make and which way they face. Signs are written for a right-handed signer; the app mirrors them for left-handers.',
        checked: 'false in this template. Set to true for each sign you compare with the source (drawing, video or description), whether or not it needed changing.',
        key: {
          R: 'Right (dominant) hand: a hand object, or "hold" (stay as in the previous key), or "rest" (hand down by the side).',
          L: 'Left hand: a hand object, "sym" (mirror the right hand exactly – for two-handed symmetrical signs), "hold", "rest", or leave it out (rest).',
          d: 'Milliseconds to move into this key (typical 150–600; first key about 450).',
          h: 'Milliseconds to hold this key before moving on (0–800).',
          face: 'Optional facial expression: {"smile": -1..1, "brow": -1 (frown/question) .. 1 (raised), "open": 0..1 (mouth open)}.',
          head: 'Optional head movement in degrees: {"nod": -30..30 (positive = down), "turn": -50..50, "tilt": -25..25}.',
          body: 'Optional: {"lean": -15..25, "turn": -50..50, "hop": 0..0.3}.'
        },
        hand: {
          hs: 'Handshape – one of the names in "handshapes".',
          at: 'Where the hand goes – one of the names in "places", or "nh" to put it on the other hand (then use "on").',
          on: 'Only with "at":"nh": which part of the other hand to touch – one of "handPoints".',
          pt: 'Optional: which part of this hand is placed at the spot (default: middle of the palm area) – one of "handPoints". For example "tips" to touch with the fingertips, "index" for the index fingertip.',
          palm: 'Which way the palm faces – direction words joined with "-", e.g. "down", "fwd", "in", "down-in", "back-up".',
          fing: 'Which way the fingers point (the direction from wrist to fingertips) – direction words like "up", "fwd", "fwd-out".',
          o: 'Optional nudge from the spot, in metres: [out, up, forward]. "out" is towards the hand’s own side. Typical values -0.15..0.15, never beyond -0.8..0.8; e.g. [0, 0.05, 0] is 5 cm higher.',
          wristMovement: 'Optional small wrist movement, in degrees either side of the pose: "fore" twists the forearm (like turning a key), "wb" nods the hand at the wrist, "ws" tilts it side to side (like a wave). For a shake, twist or nod, repeat the same key with the value going +15, -15, +15, -15 (d about 150–220).',
          adjust: 'Optional fine-tuning in degrees after positioning: ' + ADJ.filter(a => !WIG.includes(a)).join(', ') + ' (wrist side-to-side, forearm twist, wrist bend, elbow, shoulder forward, shoulder out, upper-arm twist). Rarely needed.'
        },
        directionWords: { up: 'up', down: 'down', fwd: 'away from the signer’s body (towards the viewer)', back: 'towards the signer’s body', in: 'across towards the middle of the body', out: 'towards the hand’s own side' },
        handPoints: POINTS,
        handshapes: HS,
        places: LMTEXT,
        movementTips: [
          'Taps: repeat the touching key, with an in-between key lifted about 0.05 up (o) and short d/h such as d 170, h 30.',
          'Circles: 4 keys going round (e.g. o changes by 0.04 in two directions), d about 160 each.',
          'Back and forth: alternate two keys 2–3 times with d about 220.',
          'Shake, twist or nod: keep the key the same and alternate "fore", "wb" or "ws" (see hand.wristMovement).',
          'Two-handed mirror signs: write R and set "L":"sym".'
        ],
        example: { id: 'need-drink', word: 'Drink', howSure: 5, description: 'C hand tips towards the mouth like drinking from a cup.', note: '', keys: [{ R: { hs: 'C', at: 'chin', palm: 'in', fing: 'up', o: [0, -.04, .06] }, d: 450, h: 50 }, { R: { hs: 'C', at: 'mouth', palm: 'in', fing: 'up-back', o: [0, -.02, .04] }, d: 350, h: 300, head: { nod: -8 } }] }
      },
      signs: list,
      wordsWithoutSigns: o.words.filter(w => !src[w.id] && !(pers && pers.signs && pers.signs[w.id])).map(w => ({ id: w.id, word: w.label }))
    };
  }

  /* ---------- upload ---------- */
  function parseText(text) {
    text = String(text || '').replace(/^﻿/, '');
    let obj = null;
    try { obj = JSON.parse(text); } catch (e) {
      const fence = text.match(/```(?:json)?\s*([\s\S]*?)```/); // AI replies often wrap JSON in a code block
      const body = fence ? fence[1] : text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1);
      try { obj = JSON.parse(body); } catch (e2) { throw new Error('This file isn’t valid JSON. Ask the AI to reply with only the JSON, then try again.'); }
    }
    if (Array.isArray(obj)) obj = { signs: obj };
    if (!obj || typeof obj !== 'object') throw new Error('This file isn’t a sign set.');
    let signs = obj.signs;
    if (signs && !Array.isArray(signs) && typeof signs === 'object') signs = Object.keys(signs).map(id => Object.assign({ id }, signs[id]));
    if (!Array.isArray(signs)) signs = [];
    const checked = Array.isArray(obj.checked) ? obj.checked.filter(x => typeof x === 'string') : [];
    if (!signs.length && !checked.length) throw new Error('No signs found in this file.');
    return { base: obj.basedOn === 'asl' ? 'asl' : 'uk', signs, checked };
  }
  const isNum = (v, lo, hi) => typeof v === 'number' && isFinite(v) && v >= lo && v <= hi;
  function dirOk(v) { if (Array.isArray(v)) return v.length === 3 && v.every(x => isNum(x, -1, 1)) && v.some(x => x); return typeof v === 'string' && v.split('-').every(w => DIRWORDS.includes(w)); }
  function checkHand(h, side, errs, i) {
    const at = `key ${i + 1} ${side}`;
    if (h == null || h === 'rest' || h === 'hold' || (side === 'L' && h === 'sym')) return h == null ? 'rest' : h;
    if (typeof h !== 'object') { errs.push(`${at}: should be a hand or "hold"/"rest"${side === 'L' ? '/"sym"' : ''}`); return null; }
    const o = {};
    if (!SK.HANDS[h.hs]) errs.push(`${at}: unknown handshape "${h.hs}"`); o.hs = h.hs;
    if (h.at === 'nh') { o.at = 'nh'; o.on = h.on || 'palm'; if (!POINTS.includes(o.on)) errs.push(`${at}: unknown hand point "${h.on}"`); }
    else if (!SK.LM[h.at]) errs.push(`${at}: unknown place "${h.at}"`); else o.at = h.at;
    if (!dirOk(h.palm)) errs.push(`${at}: palm direction "${h.palm}" not understood`); else o.palm = h.palm;
    if (!dirOk(h.fing)) errs.push(`${at}: finger direction "${h.fing}" not understood`); else o.fing = h.fing;
    if (h.pt != null) { if (!POINTS.includes(h.pt)) errs.push(`${at}: unknown hand point "${h.pt}"`); else o.pt = h.pt; }
    if (h.o != null) { if (Array.isArray(h.o)) h.o = h.o.map(x => x == null ? 0 : x); if (!Array.isArray(h.o) || h.o.length > 3 || !h.o.every(x => isNum(x, -.8, .8))) errs.push(`${at}: "o" should be up to 3 numbers between -0.8 and 0.8`); else o.o = h.o; }
    for (const a of ADJ) if (h[a] != null) { if (!isNum(h[a], -90, 90)) errs.push(`${at}: ${a} should be -90..90`); else o[a] = h[a]; }
    return o;
  }
  function checkPart(v, spec, name, errs, i) { if (v == null) return undefined; if (typeof v !== 'object') { errs.push(`key ${i + 1}: ${name} should be an object`); return undefined; } const o = {}; for (const k in v) { if (!spec[k]) { errs.push(`key ${i + 1}: unknown ${name} field "${k}"`); continue; } if (!isNum(v[k], spec[k][0], spec[k][1])) errs.push(`key ${i + 1}: ${name}.${k} should be ${spec[k][0]}..${spec[k][1]}`); else o[k] = v[k]; } return o; }
  const canon = v => JSON.stringify(round(v), function (k, x) { return x && typeof x === 'object' && !Array.isArray(x) ? Object.keys(x).sort().reduce((o, key) => (o[key] = x[key], o), {}) : x; });
  /* run the original keys through the same clean-up as uploaded ones, so unchanged signs compare equal */
  function normKeys(keys) {
    const errs = [];
    return keys.map((k, i) => { const n = { R: checkHand(k.R, 'R', errs, i), L: checkHand(k.L, 'L', errs, i) }; if (k.d != null) n.d = k.d; if (k.h != null) n.h = k.h; const f = checkPart(k.face, FACE, 'face', errs, i), hd = checkPart(k.head, HEAD, 'head', errs, i), b = checkPart(k.body, BODY, 'body', errs, i); if (f) n.face = f; if (hd) n.head = hd; if (b) n.body = b; return n; });
  }
  /* returns { ok:[{id, src}] (changed), bad:[{id, errs}], same:n, sameIds, checkedSame:[ids compared and unchanged], unknown:[ids] } */
  function check(parsed, knownIds) {
    const base = baseSrc(parsed.base), out = { ok: [], bad: [], same: 0, sameIds: [], checkedSame: [], unknown: [] };
    for (const id of parsed.checked || []) if (knownIds.has(id.split('@')[0])) out.checkedSame.push(id);
    for (const s of parsed.signs) {
      const id = String((s && s.id) || '');
      if (!id || !knownIds.has(id.split('@')[0])) { out.unknown.push(id || '(no id)'); continue; }
      const errs = [], keys = [];
      if (!Array.isArray(s.keys) || !s.keys.length) errs.push('no keys');
      else if (s.keys.length > 40) errs.push('too many keys (40 at most)');
      else s.keys.forEach((k, i) => {
        if (!k || typeof k !== 'object') { errs.push(`key ${i + 1} is empty`); return; }
        const n = { R: checkHand(k.R, 'R', errs, i), L: checkHand(k.L, 'L', errs, i) };
        if (n.R === 'sym') errs.push(`key ${i + 1}: R can’t be "sym"`);
        if (n.L === 'sym' && n.R && n.R.at === 'nh') errs.push(`key ${i + 1}: "sym" can’t be used when the right hand is on the left hand`);
        if (n.R && n.R.at === 'nh' && n.L && n.L.at === 'nh') errs.push(`key ${i + 1}: both hands can’t be on each other`);
        if (k.d != null) { if (!isNum(k.d, 0, 3000)) errs.push(`key ${i + 1}: d should be 0..3000`); else n.d = k.d; }
        if (k.h != null) { if (!isNum(k.h, 0, 3000)) errs.push(`key ${i + 1}: h should be 0..3000`); else n.h = k.h; }
        const f = checkPart(k.face, FACE, 'face', errs, i), hd = checkPart(k.head, HEAD, 'head', errs, i), b = checkPart(k.body, BODY, 'body', errs, i);
        if (f) n.face = f; if (hd) n.head = hd; if (b) n.body = b;
        keys.push(n);
      });
      if (errs.length) { out.bad.push({ id, word: s.word || id, errs: errs.slice(0, 4) }); continue; }
      const src = { keys, conf: isNum(s.howSure != null ? s.howSure : s.conf, 1, 5) ? Math.round(s.howSure != null ? s.howSure : s.conf) : 3, desc: String(s.description || s.desc || '').slice(0, 400), note: String(s.note || '').slice(0, 400) };
      const b0 = base[id];
      if (b0 && canon(normKeys(b0.keys)) === canon(keys)) {
        if (s.checked === true) { out.sameIds.push(id); out.checkedSame.push(id); continue; } // compared and the movement matches: only mark it checked
        if (src.desc === (b0.desc || '') && src.note === (b0.note || '') && src.conf === b0.conf) { out.sameIds.push(id); if (s.checked === true) out.checkedSame.push(id); else out.same++; continue; }
      }
      if (s.checked === false) src.unchecked = true; // changed, but the file says it was never compared with the source
      if (s.versionLabel) src.vlabel = String(s.versionLabel).slice(0, 40);
      out.ok.push({ id, src });
    }
    out.checkedSame = [...new Set(out.checkedSame)];
    return out;
  }
  /* turn sign descriptions into animation keys, a few at a time so the page stays responsive */
  function compile(items, onProgress, done) {
    let skel; try { skel = SK.buildSkeleton(); } catch (e) { done(e); return; }
    const res = {}, fails = []; let i = 0;
    const step = () => {
      const t0 = performance.now();
      while (i < items.length && performance.now() - t0 < 40) {
        const it = items[i++];
        try { const r = SOLVER.compileSign(skel, it.src); res[it.id] = { keys: r.keys, conf: it.src.conf, desc: it.src.desc, note: it.src.note, vlabel: it.src.vlabel || '', src: round(it.src) }; if (it.src.unchecked) res[it.id].unchecked = true; }
        catch (e) { fails.push({ id: it.id, errs: [e.message] }); }
      }
      onProgress(i, items.length);
      if (i < items.length) setTimeout(step, 0); else done(null, res, fails);
    };
    setTimeout(step, 30);
  }
  G.PERSONAL = { loadSource, instructions, parseText, check, compile };
})(window);
