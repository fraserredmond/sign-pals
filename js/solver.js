/* Sign Pals – turns a sign description (handshape, place, palm and finger direction) into joint angles.
   Runs in Node (tools/compile-signs.js) and in the browser. Needs global THREE and SK. */
(function (G) {
  'use strict';
  const SK = G.SK;
  const KEYS = ['fwd', 'side', 'twist', 'elbow', 'fore', 'wb', 'ws'];
  const SEEDS = [
    { fwd: 40, side: 10, twist: 20, elbow: 95, fore: 0, wb: 0, ws: 0 },
    { fwd: 80, side: 30, twist: 30, elbow: 110, fore: 30, wb: 0, ws: 0 },
    { fwd: 25, side: -15, twist: 40, elbow: 100, fore: -40, wb: 0, ws: 0 },
    { fwd: 110, side: 40, twist: 30, elbow: 90, fore: 30, wb: 0, ws: 0 },
    { fwd: 55, side: 0, twist: 0, elbow: 60, fore: -60, wb: 0, ws: 0 },
    { fwd: 30, side: 25, twist: -20, elbow: 120, fore: 60, wb: 0, ws: 0 },
    { fwd: 60, side: 5, twist: 45, elbow: 135, fore: -20, wb: 0, ws: 0 },
    { fwd: 150, side: 30, twist: 10, elbow: 40, fore: 20, wb: 0, ws: 0 }
  ];
  const SHY = 1.57; const TORSO = { c: [0, 1.3, 0], r: [.33, .37, .24] }, HEAD = { c: [0, 1.88, 0], r: .255 };
  const clamp = (k, v) => Math.max(SK.LIM[k][0], Math.min(SK.LIM[k][1], v));
  let rngS = 12345; const rnd = () => (rngS = (rngS * 16807) % 2147483647) / 2147483647;

  function inside(p) {
    let pen = 0;
    const dx = (p.x - TORSO.c[0]) / TORSO.r[0], dy = (p.y - TORSO.c[1]) / TORSO.r[1], dz = (p.z - TORSO.c[2]) / TORSO.r[2];
    const q = dx * dx + dy * dy + dz * dz; if (q < 1) pen += (1 - q);
    const hx = p.x, hy = p.y - HEAD.c[1], hz = p.z, d = Math.sqrt(hx * hx + hy * hy + hz * hz);
    if (d < HEAD.r) pen += (HEAD.r - d) / HEAD.r;
    return pen;
  }

  /* Solve one arm. spec: {hs, target:Vector3, pt, palm, fing, w}. prev: previous angles for continuity. */
  function solveArm(J, S, spec, prev, opt) {
    opt = opt || {};
    const hand = SK.hs(spec.hs);
    const tp = spec.target, tn = spec.palm ? SK.dirVec(spec.palm, S) : null, tf = spec.fing ? SK.dirVec(spec.fing, S) : null;
    const w = Object.assign({ pos: 100, palm: .7, fing: .7 }, spec.w || {});
    const pt = spec.pt || 'center';
    const tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3(), e1 = new THREE.Vector3();
    const sh = J['sh' + S];
    function cost(a) {
      a.hand = hand; SK.applyArm(J, S, a); sh.updateMatrixWorld(true);
      let c = 0;
      if (tp) { SK.handPoint(J, S, pt, tmp); c += tmp.distanceToSquared(tp) * w.pos; }
      if (tn || tf) { const ax = SK.handAxes(J, S); if (tn) c += (1 - ax.palm.dot(tn)) * w.palm; if (tf) c += (1 - ax.fing.dot(tf)) * w.fing; }
      J['el' + S].getWorldPosition(e1); c += inside(e1) * 4; { const lift = e1.y - (SHY - .12); if (lift > 0) c += lift * lift * (opt.elbowW == null ? 6 : opt.elbowW); const wide = Math.abs(e1.x) - .42; if (wide > 0) c += wide * wide * 8; }
      J['wr' + S].getWorldPosition(e1); c += inside(e1) * 4;
      SK.handPoint(J, S, 'center', tmp2); c += inside(tmp2) * 3;
      SK.handPoint(J, S, 'tips', tmp2); c += inside(tmp2) * 2;
      SK.handPoint(J, S, 'thumb', tmp2); c += inside(tmp2) * 1;
      c += (a.twist / 110) ** 2 * .02 + (a.fore / 120) ** 2 * .03 + (a.wb / 70) ** 2 * .04 + (a.ws / 40) ** 2 * .04 + (a.side < -15 ? ((a.side + 15) / 40) ** 2 * .05 : 0);
      if (prev) { let s = 0; for (const k of KEYS) s += ((a[k] - prev[k]) / 90) ** 2; c += s * (opt.cont == null ? .015 : opt.cont); }
      return c;
    }
    function descend(a) {
      let e = cost(a);
      for (const st of [12, 6, 3, 1.5, .5]) {
        for (let it = 0; it < 40; it++) {
          let imp = false;
          for (const k of KEYS) for (const sg of [1, -1]) {
            const o = a[k]; a[k] = clamp(k, o + sg * st); const ne = cost(a);
            if (ne < e - 1e-9) { e = ne; imp = true; } else a[k] = o;
          }
          if (!imp) break;
        }
      }
      return e;
    }
    const starts = [];
    if (prev) starts.push({ ...prev });
    for (const s of SEEDS) starts.push({ ...s });
    for (let i = 0; i < (opt.random == null ? 3 : opt.random); i++) { const a = {}; for (const k of KEYS) { const l = SK.LIM[k]; a[k] = l[0] + rnd() * (l[1] - l[0]); } a.wb *= .3; a.ws *= .3; starts.push(a); }
    let best = null, be = Infinity;
    for (const a of starts) { const e = descend(a); if (e < be) { be = e; best = { ...a }; } }
    const out = {}; for (const k of KEYS) out[k] = Math.round(best[k]); out.hand = spec.hs;
    // report quality
    best.hand = hand; SK.applyArm(J, S, best); sh.updateMatrixWorld(true);
    let dist = 0; if (tp) { SK.handPoint(J, S, pt, tmp); dist = tmp.distanceTo(tp); }
    const ax = SK.handAxes(J, S);
    return { a: out, err: be, dist, palmDot: tn ? ax.palm.dot(tn) : 1, fingDot: tf ? ax.fing.dot(tf) : 1 };
  }

  const ADJ = { dws: 'ws', dfore: 'fore', dwb: 'wb', delbow: 'elbow', dfwd: 'fwd', dside: 'side', dtwist: 'twist' };
  /* wrist movements on a key (degrees either side of the solved pose): fore = twist the forearm, wb = nod the wrist, ws = tilt it side to side */
  const WIG = ['fore', 'wb', 'ws'];
  /* Compile a whole sign description into keyframes. */
  function compileSign(skel, sign) {
    const J = skel.J, root = skel.root, keys = [], report = [];
    let prev = { R: null, L: null }, prevPose = { R: { ...SK.REST_ARM }, L: { ...SK.REST_ARM } };
    for (const k of sign.keys) {
      const pose = { head: { ...SK.REST.head, ...(k.head || {}) }, face: { ...SK.REST.face, ...(k.face || {}) }, body: { ...SK.REST.body, ...(k.body || {}) } };
      const base = SK.resolve({ head: pose.head, face: pose.face, body: pose.body, R: prevPose.R, L: prevPose.L });
      SK.applyPose(J, base); root.updateMatrixWorld(true);
      let specs = { R: k.R, L: k.L === 'sym' ? k.R : k.L };
      if (k.L === 'sym' && specs.R && typeof specs.R === 'object' && specs.R.at === 'nh') throw new Error('sym with nh');
      const order = (specs.R && specs.R.at === 'nh') ? ['L', 'R'] : (specs.L && specs.L.at === 'nh') ? ['R', 'L'] : ['L', 'R'];
      for (const S of order) {
        const s = specs[S];
        if (!s || s === 'rest') { pose[S] = { ...SK.REST_ARM }; prev[S] = null; }
        else if (s === 'hold') { pose[S] = { ...prevPose[S] }; }
        else {
          let target = null;
          if (s.at === 'nh') {
            const O = S === 'R' ? 'L' : 'R';
            target = SK.handPoint(J, O, s.on || 'palm', new THREE.Vector3());
            const ax = SK.handAxes(J, O);
            if (s.on === 'palm' || !s.on) target.addScaledVector(ax.palm, .02);
            if (s.on === 'back') target.addScaledVector(ax.palm, -.02);
            const o = s.o || [0, 0, 0], sx = S === 'L' ? 1 : -1; target.x += sx * (o[0] || 0); target.y += o[1] || 0; target.z += o[2] || 0;
          } else if (s.at) target = SK.landmark(s.at, S, s.o);
          const r = solveArm(J, S, { hs: s.hs || 'flat', target, pt: s.pt, palm: s.palm, fing: s.fing, w: s.w }, prev[S] || prevPose[S]);
          const a = r.a;
          for (const dk in ADJ) if (s[dk]) a[ADJ[dk]] = Math.round(clamp(ADJ[dk], a[ADJ[dk]] + s[dk]));
          prev[S] = a; // the next key is solved from the pose without the wrist movement, so it swings evenly either side
          pose[S] = WIG.some(f => s[f]) ? { ...a } : a;
          for (const f of WIG) if (s[f]) pose[S][f] = Math.round(clamp(f, a[f] + s[f]));
          report.push({ side: S, dist: +r.dist.toFixed(3), palm: +r.palmDot.toFixed(2), fing: +r.fingDot.toFixed(2) });
        }
        SK.applyArm(J, S, { ...pose[S], hand: SK.hs(pose[S].hand) }); J['sh' + S].updateMatrixWorld(true);
      }
      prevPose = { R: pose.R, L: pose.L };
      const out = { d: k.d == null ? 450 : k.d, h: k.h == null ? 150 : k.h, p: { R: pose.R, L: pose.L } };
      if (k.head) out.p.head = pose.head; if (k.face) out.p.face = pose.face; if (k.body) out.p.body = pose.body;
      keys.push(out);
    }
    return { keys, report };
  }

  const api = { solveArm, compileSign, KEYS };
  G.SOLVER = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : global);
