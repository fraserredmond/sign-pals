/* Sign Pals – sign descriptions. Each sign is written as a few key poses:
   handshape, where the hand is (a body landmark or the other hand), which way the palm faces and which way the fingers point.
   tools/compile-signs.js turns these into joint angles.
   conf = my confidence that the sign matches common UK (BSL-based) practice: 5 = very sure … 1 = a guess.
   Signs are shown for a right-handed signer; the app mirrors them for left-handers. */
(function (G) {
  'use strict';
  const sets = { uk: {}, asl: {} };
  const clone = o => JSON.parse(JSON.stringify(o));
  /* hand spec: handshape, landmark, palm direction, finger direction, extras {o:[out,up,fwd], pt, on} */
  const h = (hs, at, palm, fing, x) => Object.assign({ hs, at, palm, fing }, x || {});
  const nh = (hs, on, palm, fing, x) => Object.assign({ hs, at: 'nh', on, palm, fing }, x || {});
  const k = (R, L, x) => Object.assign({ R, L }, x || {});
  const DIRS = { up: [0, 1, 0], down: [0, -1, 0], fwd: [0, 0, 1], back: [0, 0, -1], out: [1, 0, 0], in: [-1, 0, 0] };
  function dv(dir, dist) { const v = [0, 0, 0]; for (const w of dir.split('-')) { const d = DIRS[w]; if (d) for (let i = 0; i < 3; i++) v[i] += d[i]; } const l = Math.hypot(...v) || 1; return v.map(x => x / l * dist); }
  function shift(spec, dir, dist) { if (!spec || typeof spec !== 'object') return spec; const s = clone(spec), d = dv(dir, dist), o = s.o || [0, 0, 0]; s.o = [o[0] + d[0], (o[1] || 0) + d[1], (o[2] || 0) + d[2]]; return s; }
  /* move: copy a key, shifting the right hand (and the left if both:true) */
  function mv(key, dir, dist, x) { const n = clone(key); n.R = shift(n.R, dir, dist); if (x && x.both && n.L && n.L !== 'sym') n.L = shift(n.L, x.ldir || dir, dist); if (x) { const y = { ...x }; delete y.both; delete y.ldir; if (y.R) { n.R = Object.assign(n.R, y.R); delete y.R; } if (y.L) { n.L = typeof n.L === 'object' ? Object.assign(n.L, y.L) : y.L; delete y.L; } Object.assign(n, y); } return n; }
  /* tap: contact, lift, contact, lift (n times) */
  function tap(key, n, dir, dist, x) { const out = []; n = n || 2; for (let i = 0; i < n; i++) { const a = clone(key), b = mv(key, dir || 'up', dist || .05); a.d = i ? 170 : (key.d || 450); a.h = 50; b.d = 170; b.h = i === n - 1 ? 150 : 30; if (x && x.both) b.L = shift(b.L, x.ldir || dir || 'up', dist || .05); out.push(a, b); } return out; }
  /* back and forth between two keys */
  function alt(a, b, n, dur) { const out = []; for (let i = 0; i < n; i++) { const x = clone(a), y = clone(b); x.d = i ? (dur || 220) : (a.d || 450); x.h = 30; y.d = dur || 220; y.h = 30; out.push(x, y); } return out; }
  /* wiggle a joint (ws / fore / wb) around a key */
  function wig(key, field, amp, n, dur) { const out = []; for (let i = 0; i < n; i++) { const a = clone(key), b = clone(key); a.R[field] = amp; b.R[field] = -amp; a.d = i ? (dur || 200) : (key.d || 450); a.h = 20; b.d = dur || 200; b.h = 20; if (key.L === 'sym') { a.L = 'sym'; b.L = 'sym'; } out.push(a, b); } return out; }
  /* small circle traced by the right hand (plane: front = out/up, flat = out/fwd, side = up/fwd) */
  function circ(key, r, plane, n, both) { const out = [], ax = { front: ['out', 'up'], flat: ['out', 'fwd'], side: ['up', 'fwd'] }[plane || 'front']; n = n || 1; for (let j = 0; j < n; j++) for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; let s = mv(key, ax[0], r * Math.cos(a)); s = mv(s, ax[1], r * Math.sin(a), both ? { both: true } : undefined); s.d = (j + i) ? 160 : (key.d || 450); s.h = 0; out.push(s); } return out; }
  function S(lang, id, conf, desc, keys, note) { sets[lang][id] = { conf, desc, keys: keys.flat(), note: note || '' }; }
  const U = (id, conf, desc, keys, note) => S('uk', id, conf, desc, keys, note);
  const A = (id, conf, desc, keys, note) => S('asl', id, conf, desc, keys, note);

  /* frequently used pieces */
  const BASEPALM = h('flat', 'space', 'up', 'fwd-out', { o: [.04, -.04, -.02] });      // left hand flat, palm up
  const BASEDOWN = h('flat', 'space', 'down', 'fwd-in', { o: [.06, -.02, -.02] });     // left hand flat, palm down
  const BASESIDE = h('flat', 'space', 'in', 'fwd', { o: [.05, -.02, -.02] });          // left hand flat, palm facing right
  const BASEFIST = h('fist', 'space', 'down', 'fwd-in', { o: [.06, -.03, -.02] });
  const BASEPOINTUP = h('point', 'space', 'in', 'up', { o: [.05, 0, 0], pt: 'knuckles' });
  const Q = { face: { smile: 0, brow: -.6, open: 0 } };       // wh-question face
  const QY = { face: { smile: .1, brow: .7, open: 0 } };      // yes/no question face
  const HAPPY = { face: { smile: 1, brow: .4, open: .1 } };
  const SADF = { face: { smile: -.8, brow: -.3, open: 0 } };

  G.SIGNSRC = { sets, h, nh, k, mv, tap, alt, wig, circ, S, U, A, shift, clone, BASEPALM, BASEDOWN, BASESIDE, BASEFIST, BASEPOINTUP, Q, QY, HAPPY, SADF };
  if (typeof module !== 'undefined') module.exports = G.SIGNSRC;
})(typeof window !== 'undefined' ? window : global);
