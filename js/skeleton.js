/* Sign Pals – shared skeleton, handshapes, poses and body landmarks.
   Used by the browser app and by tools/compile-signs.js (Node). Needs a global THREE. */
(function (G) {
  'use strict';
  const D = Math.PI / 180;

  /* Every character type is built on this one skeleton, so a sign made once works on all of them. */
  const DIM = { hipsY: .95, spine: .08, chest: .52, neck: .06, head: .27, shX: .3, upper: .3, fore: .285, hand: 1.5 };
  const FING_Z = [.031, .0105, -.0105, -.031], FING_L = [.04, .045, .042, .034];

  function buildSkeleton() {
    const root = new THREE.Group(), J = {};
    const add = (par, n, x, y, z, o) => { const g = new THREE.Group(); g.position.set(x, y, z); if (o) g.rotation.order = o; par.add(g); J[n] = g; return g; };
    const hips = add(root, 'hips', 0, DIM.hipsY, 0);
    const sp = add(hips, 'spine', 0, DIM.spine, 0);
    const ch = add(sp, 'chest', 0, DIM.chest, 0);
    const nk = add(ch, 'neck', 0, DIM.neck, 0);
    add(nk, 'head', 0, DIM.head, 0);
    for (const S of ['R', 'L']) {
      const x = S === 'R' ? -1 : 1, pd = -x;
      const sh = add(ch, 'sh' + S, x * DIM.shX, 0, 0, 'XZY');
      const el = add(sh, 'el' + S, 0, -DIM.upper, 0, 'XYZ');
      const wr = add(el, 'wr' + S, 0, -DIM.fore, 0, 'XYZ');
      const hn = add(wr, 'hand' + S, 0, 0, 0); hn.scale.setScalar(DIM.hand);
      for (let i = 0; i < 4; i++) { const f0 = add(hn, `f${S}${i}a`, 0, -.088, FING_Z[i]); add(f0, `f${S}${i}b`, 0, -FING_L[i] * .9, 0); }
      const t0 = add(hn, 't' + S + 'a', pd * .014, -.025, .038, 'XZY'); add(t0, 't' + S + 'b', 0, -.044, 0);
      J['pd' + S] = pd;
    }
    return { root, J };
  }

  /* Handshapes. c = knuckle bend per finger [thumb,index,middle,ring,little], t = tip bend (defaults to c),
     s = spread, tx = thumb out from palm, tc = thumb across palm. */
  const HANDS = {
    relaxed: { c: [.25, .2, .28, .34, .4], s: .1, tx: .2, label: 'Relaxed' },
    flat: { c: [.05, 0, 0, 0, 0], s: 0, tx: 0, label: 'Flat hand' },
    flatT: { c: [0, 0, 0, 0, 0], s: 0, tx: .8, label: 'Flat hand, thumb out' },
    open: { c: [0, 0, 0, 0, 0], s: 1, tx: 1, label: 'Open, fingers spread' },
    claw: { c: [0, .35, .35, .35, .35], t: [.3, .95, .95, .95, .95], s: .8, tx: .8, label: 'Clawed' },
    bent: { c: [.05, .85, .85, .85, .85], t: [.05, 0, 0, 0, 0], s: 0, tx: .1, label: 'Bent flat (fingers bent at knuckles)' },
    cup: { c: [.1, .28, .28, .28, .28], t: [.1, .3, .3, .3, .3], s: .05, tx: .45, label: 'Cupped' },
    fist: { c: [.75, 1, 1, 1, 1], s: 0, tx: 0, label: 'Fist' },
    fistT: { c: [.05, 1, 1, 1, 1], s: 0, tx: .05, label: 'Fist, thumb at side' },
    thumb: { c: [0, 1, 1, 1, 1], s: 0, tx: 1.7, label: 'Thumb up' },
    point: { c: [.85, 0, 1, 1, 1], s: 0, tx: 0, label: 'Pointing finger' },
    mid: { c: [.85, 1, 0, 1, 1], s: 0, tx: 0, label: 'Middle finger out' },
    hook: { c: [.85, .35, 1, 1, 1], t: [.85, .95, 1, 1, 1], s: 0, tx: 0, label: 'Hooked finger' },
    L: { c: [0, 0, 1, 1, 1], s: 0, tx: 1.6, label: 'L shape (thumb and finger)' },
    V: { c: [.9, 0, 0, 1, 1], s: .7, tx: 0, label: 'Two fingers apart (V)' },
    Vb: { c: [.9, .35, .35, 1, 1], t: [.9, .95, .95, 1, 1], s: .6, tx: 0, label: 'Bent two fingers' },
    H: { c: [.9, 0, 0, 1, 1], s: 0, tx: 0, label: 'Two fingers together' },
    W: { c: [.9, 0, 0, 0, 1], s: .55, tx: 0, label: 'Three fingers' },
    M3: { c: [.9, 0, 0, 0, 1], s: 0, tx: 0, label: 'Three fingers together' },
    four: { c: [.9, 0, 0, 0, 0], s: .7, tx: 0, label: 'Four fingers' },
    C: { c: [.2, .42, .42, .42, .42], s: .1, tx: .75, label: 'C / holding a cup' },
    cS: { c: [.2, .42, 1, 1, 1], s: 0, tx: .75, label: 'Small C (finger and thumb)' },
    O: { c: [.6, .62, .62, .62, .62], s: 0, tx: .35, label: 'O shape' },
    flatO: { c: [.55, .5, .5, .5, .5], t: [.5, .15, .15, .15, .15], s: 0, tx: .55, label: 'Fingers bunched' },
    pinch: { c: [.6, .55, 1, 1, 1], t: [.5, .45, 1, 1, 1], s: 0, tx: .45, label: 'Pinch (finger and thumb)' },
    F: { c: [.6, .55, 0, 0, 0], t: [.5, .5, 0, 0, 0], s: .5, tx: .45, label: 'Finger and thumb touching, others up' },
    Y: { c: [0, 1, 1, 1, 0], s: .8, tx: 1.7, label: 'Thumb and little finger' },
    I: { c: [.8, 1, 1, 1, 0], s: 0, tx: 0, label: 'Little finger up' },
    ILY: { c: [0, 0, 1, 1, 0], s: .7, tx: 1.6, label: 'Thumb, first and little finger' },
    six: { c: [.55, 0, 0, 0, .75], t: [.4, 0, 0, 0, .6], s: .4, tx: .3, label: 'Six (thumb meets little finger)' },
    seven: { c: [.55, 0, 0, .75, 0], t: [.4, 0, 0, .6, 0], s: .4, tx: .3, label: 'Seven (thumb meets ring finger)' },
    eight: { c: [.55, 0, .75, 0, 0], t: [.4, 0, .6, 0, 0], s: .4, tx: .3, label: 'Eight (thumb meets middle finger)' },
    nine: { c: [.55, .75, 0, 0, 0], t: [.4, .6, 0, 0, 0], s: .4, tx: .3, label: 'Nine (thumb meets first finger)' },
    open8: { c: [0, 0, .45, 0, 0], t: [0, 0, .2, 0, 0], s: .6, tx: 1, label: 'Open hand, middle finger bent' },
    three: { c: [0, 0, 0, 1, 1], s: .6, tx: 1.5, label: 'Thumb and two fingers' }
  };
  const REST_ARM = { fwd: 6, side: 8, twist: 0, elbow: 12, fore: 0, wb: 0, ws: 0, hand: 'relaxed' };
  const REST = { R: { ...REST_ARM }, L: { ...REST_ARM }, head: { nod: 0, turn: 0, tilt: 0 }, face: { smile: .35, brow: 0, open: 0 }, body: { lean: 0, turn: 0, hop: 0 } };
  const LIM = { fwd: [-40, 180], side: [-40, 170], twist: [-90, 110], elbow: [0, 150], fore: [-130, 130], wb: [-75, 80], ws: [-40, 40], nod: [-30, 30], turn: [-50, 50], tilt: [-25, 25], smile: [-1, 1], brow: [-1, 1], open: [0, 1], lean: [-15, 25], hop: [0, .3] };

  const full = p => { p = p || {}; const o = {}; for (const k in REST) o[k] = { ...REST[k], ...(p[k] || {}) }; return o; };
  const hs = n => { const h = HANDS[n] || HANDS.relaxed; return { c: h.c.slice(), t: (h.t || h.c).slice(), s: h.s, tx: h.tx }; };
  const resolve = p => { const f = full(p); f.R.hand = hs(f.R.hand); f.L.hand = hs(f.L.hand); return f; };
  const mix = (a, b, t) => a + (b - a) * t;
  function lerp(a, b, t) {
    const o = {};
    for (const k in a) {
      o[k] = {};
      for (const f in a[k]) {
        const x = a[k][f], y = b[k][f];
        o[k][f] = f === 'hand' ? { c: x.c.map((v, i) => mix(v, y.c[i], t)), t: x.t.map((v, i) => mix(v, y.t[i], t)), s: mix(x.s, y.s, t), tx: mix(x.tx, y.tx, t) } : mix(x, y, t);
      }
    }
    return o;
  }
  const ease = t => t * t * (3 - 2 * t);
  const frames = s => [{ d: 0, h: 280, p: {} }].concat(s.keys || [], [{ d: 600, h: 300, p: {} }]);
  const total = s => frames(s).reduce((a, k) => a + (+k.d || 0) + (+k.h || 0), 0);
  function sample(s, ms) {
    const fr = frames(s); let t = 0, prev = resolve(fr[0].p);
    for (let i = 0; i < fr.length; i++) {
      const k = fr[i], cur = resolve(k.p), d = +k.d || 0, h = +k.h || 0;
      if (i > 0 && d > 0) { if (ms < t + d) return lerp(prev, cur, ease((ms - t) / d)); t += d; }
      if (ms < t + h) return cur; t += h; prev = cur;
    }
    return prev;
  }

  function applyArm(J, S, a) {
    const pd = J['pd' + S];
    J['sh' + S].rotation.set(-a.fwd * D, pd * a.twist * D, -pd * a.side * D);
    J['el' + S].rotation.set(-a.elbow * D, pd * a.fore * D, 0);
    J['wr' + S].rotation.set(-a.ws * D, 0, pd * a.wb * D);
    const h = a.hand;
    for (let i = 0; i < 4; i++) {
      J[`f${S}${i}a`].rotation.set([-.22, -.07, .07, .22][i] * h.s, 0, pd * h.c[i + 1] * 1.45);
      J[`f${S}${i}b`].rotation.set(0, 0, pd * h.t[i + 1] * 1.65);
    }
    const tc = h.c[0];
    J['t' + S + 'a'].rotation.set(-.2 - h.tx * .8 + tc * 1.0, 0, pd * (.25 + tc * .55));
    J['t' + S + 'b'].rotation.set(0, 0, pd * h.t[0] * .9);
  }
  function applyPose(J, p, t) {
    applyArm(J, 'R', p.R); applyArm(J, 'L', p.L);
    J.head.rotation.set(p.head.nod * D, p.head.turn * D, p.head.tilt * D);
    J.spine.rotation.set(p.body.lean * D, p.body.turn * D, 0);
    J.hips.position.y = DIM.hipsY + (p.body.hop || 0);
    if (J.arc) { const sm = p.face.smile; J.arc.scale.set(1, (sm < 0 ? -1 : 1) * Math.max(.18, Math.abs(sm)), 1); }
    if (J.browR) { const bw = p.face.brow; const y0 = J.browR.userData.y0; J.browR.position.y = J.browL.position.y = y0 + bw * .03; J.browR.rotation.z = Math.min(bw, 0) * .4; J.browL.rotation.z = -Math.min(bw, 0) * .4; }
    if (J.open) { J.open.visible = p.face.open > .03; J.open.scale.set(1, Math.max(.01, p.face.open), 1); }
    if (J.torso && t != null) J.torso.scale.set(1, 1 + .012 * Math.sin(t / 650), 1);
  }

  /* Body landmarks in the character's own space: x = signer's left, y = up, z = towards the viewer.
     Side-specific points are given for the RIGHT side (negative x) and mirrored for the left hand. */
  const LM = {
    top: [0, 2.17, .02, 0], forehead: [0, 2.03, .2, 0], temple: [-.215, 1.96, .1, 1], eye: [-.085, 1.915, .235, 1], eyes: [0, 1.915, .25, 0],
    nose: [0, 1.875, .27, 0], ear: [-.26, 1.88, 0, 1], cheek: [-.155, 1.83, .2, 1], mouth: [0, 1.775, .24, 0], chin: [0, 1.69, .2, 0],
    jaw: [-.12, 1.72, .15, 1], neck: [0, 1.62, .1, 0], shoulder: [-.3, 1.62, .06, 1], chest: [0, 1.47, .21, 0], chestS: [-.14, 1.47, .19, 1],
    heart: [.1, 1.47, .2, 0], tummy: [0, 1.22, .225, 0], waist: [-.22, 1.12, .15, 1], hip: [-.28, .98, .1, 1], thigh: [-.13, .86, .16, 1],
    space: [0, 1.38, .46, 0], spaceHigh: [0, 1.64, .48, 0], spaceLow: [0, 1.12, .42, 0], spaceS: [-.26, 1.38, .42, 1], spaceFar: [0, 1.42, .64, 0],
    faceFront: [0, 1.85, .5, 0], headS: [-.24, 2.0, .05, 1], overhead: [-.08, 2.2, .2, 1], above: [0, 2.12, .32, 0], armpit: [-.25, 1.45, .05, 1],
    upperArm: [-.38, 1.45, .02, 1], elbowS: [-.36, 1.3, .05, 1]
  };
  /* o = [out, up, forward] where "out" is towards the hand's own side. */
  function landmark(name, side, o) {
    const l = LM[name]; if (!l) throw new Error('Unknown landmark ' + name);
    const mir = side === 'L' && l[3] ? -1 : 1, sx = side === 'L' ? 1 : -1;
    const v = new THREE.Vector3(l[0] * mir, l[1], l[2]);
    if (o) { v.x += sx * (o[0] || 0); v.y += o[1] || 0; v.z += o[2] || 0; }
    return v;
  }
  /* Points on the hand, in the hand's local space (before the hand's own scale). */
  function handLocal(J, S, pt) {
    const pd = J['pd' + S];
    switch (pt) {
      case 'palm': return { node: J['hand' + S], v: new THREE.Vector3(pd * .03, -.05, 0) };
      case 'back': return { node: J['hand' + S], v: new THREE.Vector3(-pd * .03, -.05, 0) };
      case 'heel': return { node: J['hand' + S], v: new THREE.Vector3(pd * .015, -.005, 0) };
      case 'side': return { node: J['hand' + S], v: new THREE.Vector3(0, -.06, .05) };
      case 'edge': return { node: J['hand' + S], v: new THREE.Vector3(0, -.06, -.05) };
      case 'knuckles': return { node: J['hand' + S], v: new THREE.Vector3(0, -.095, 0) };
      case 'index': return { node: J[`f${S}0b`], v: new THREE.Vector3(0, -.032, 0) };
      case 'middle': case 'tips': return { node: J[`f${S}1b`], v: new THREE.Vector3(0, -.034, 0) };
      case 'pinky': return { node: J[`f${S}3b`], v: new THREE.Vector3(0, -.028, 0) };
      case 'thumb': return { node: J['t' + S + 'b'], v: new THREE.Vector3(0, -.03, 0) };
      default: return { node: J['hand' + S], v: new THREE.Vector3(0, -.05, 0) };
    }
  }
  function handPoint(J, S, pt, target) { const h = handLocal(J, S, pt); return h.node.localToWorld((target || new THREE.Vector3()).copy(h.v)); }
  /* Direction words: up down fwd back in out (in = towards the middle of the body), combinable with '-'. */
  function dirVec(word, side) {
    if (Array.isArray(word)) return new THREE.Vector3(...word).normalize();
    const v = new THREE.Vector3(), ix = side === 'L' ? -1 : 1;
    for (const w of String(word).split('-')) {
      if (w === 'up') v.y += 1; else if (w === 'down') v.y -= 1; else if (w === 'fwd') v.z += 1; else if (w === 'back') v.z -= 1;
      else if (w === 'in') v.x += ix; else if (w === 'out') v.x -= ix; else if (w === 'left') v.x += 1; else if (w === 'right') v.x -= 1;
    }
    return v.normalize();
  }
  function handAxes(J, S) {
    const hn = J['hand' + S], o = hn.localToWorld(new THREE.Vector3());
    const fing = hn.localToWorld(new THREE.Vector3(0, -1, 0)).sub(o).normalize();
    const palm = hn.localToWorld(new THREE.Vector3(J['pd' + S], 0, 0)).sub(o).normalize();
    return { fing, palm };
  }

  const api = { D, DIM, buildSkeleton, applyArm, HANDS, REST, REST_ARM, LIM, full, hs, resolve, lerp, ease, frames, total, sample, applyPose, LM, landmark, handPoint, dirVec, handAxes };
  G.SK = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : global);
