/* Sign Pals – fifteen character types, each with five variants, all built on the one shared skeleton. */
(function (G) {
  'use strict';
  const SK = G.SK;
  const TONES = ['#f7dcc4', '#efc4a0', '#d9a273', '#b57a4e', '#8a5636', '#5c3a26'];
  const OUTFITS = ['#ffc23a', '#ff6f61', '#ff7eb6', '#9b6bff', '#3d7dff', '#1fb5a6', '#47b84a', '#ff9a2e', '#e63946', '#4a4a5a', '#f4f1ea'];

  /* ---------- textures and materials ---------- */
  let TEX = null;
  function textures() {
    if (TEX) return TEX;
    const mk = (draw, rep) => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); draw(g); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); return t; };
    let r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
    TEX = {
      clay: mk(g => { g.fillStyle = '#808080'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 300; i++) { g.strokeStyle = rnd() < .5 ? 'rgba(255,255,255,.4)' : 'rgba(0,0,0,.35)'; g.lineWidth = 1 + rnd() * 2.5; g.beginPath(); const a = rnd() * 6.28; g.arc(rnd() * 256, rnd() * 256, 4 + rnd() * 16, a, a + .6 + rnd() * 1.8); g.stroke(); } }, [3, 2]),
      felt: mk(g => { g.fillStyle = '#808080'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 9000; i++) { const v = 90 + rnd() * 90 | 0; g.fillStyle = `rgb(${v},${v},${v})`; const x = rnd() * 256, y = rnd() * 256, a = rnd() * 6.28; g.fillRect(x, y, 1 + Math.cos(a) * 3, 1 + Math.sin(a) * 3); } }, [4, 4]),
      wood: mk(g => { const gr = g.createLinearGradient(0, 0, 256, 0); gr.addColorStop(0, '#fff'); gr.addColorStop(1, '#eee'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 70; i++) { g.strokeStyle = `rgba(120,80,40,${.05 + rnd() * .12})`; g.lineWidth = 1 + rnd() * 3; g.beginPath(); const y = rnd() * 256; g.moveTo(0, y); for (let x = 0; x <= 256; x += 16) g.lineTo(x, y + Math.sin(x / 30 + i) * 4); g.stroke(); } }, [1, 2]),
      knit: mk(g => { g.fillStyle = '#808080'; g.fillRect(0, 0, 256, 256); g.lineWidth = 3; for (let y = 0; y < 256; y += 16) for (let x = 0; x < 256; x += 16) { g.strokeStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.moveTo(x + 1, y + 2); g.quadraticCurveTo(x + 4, y + 13, x + 8, y + 14); g.quadraticCurveTo(x + 12, y + 13, x + 15, y + 2); g.stroke(); g.strokeStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.moveTo(x + 8, y + 2); g.lineTo(x + 8, y + 14); g.stroke(); } }, [6, 6]),
      brushed: mk(g => { g.fillStyle = '#888'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 400; i++) { const v = 110 + rnd() * 60 | 0; g.strokeStyle = `rgb(${v},${v},${v})`; g.beginPath(); const y = rnd() * 256; g.moveTo(0, y); g.lineTo(256, y + rnd() * 2); g.stroke(); } }, [2, 2])
    };
    return TEX;
  }
  function makeMats() {
    const T = textures(), cache = {};
    return (kind, col, extra) => {
      const key = kind + col + (extra ? JSON.stringify(extra) : '');
      if (cache[key]) return cache[key];
      let m;
      if (kind === 'clay') m = new THREE.MeshStandardMaterial({ color: col, roughness: .8, metalness: 0, bumpMap: T.clay, bumpScale: .012 });
      else if (kind === 'felt') m = new THREE.MeshStandardMaterial({ color: col, roughness: 1, metalness: 0, bumpMap: T.felt, bumpScale: .02 });
      else if (kind === 'metal') m = new THREE.MeshStandardMaterial({ color: col, roughness: .35, metalness: .25, bumpMap: T.brushed, bumpScale: .002 });
      else if (kind === 'wood') m = new THREE.MeshStandardMaterial({ color: col, roughness: .38, metalness: 0, map: T.wood });
      else if (kind === 'paint') m = new THREE.MeshStandardMaterial({ color: col, roughness: .3, metalness: 0 });
      else if (kind === 'glow') m = new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: .9, roughness: .4 });
      else if (kind === 'knit') m = new THREE.MeshStandardMaterial({ color: col, roughness: 1, metalness: 0, bumpMap: T.knit, bumpScale: .03 });
      else if (kind === 'vinyl') m = new THREE.MeshStandardMaterial({ color: col, roughness: .42, metalness: 0 });
      else if (kind === 'fur') m = new THREE.MeshStandardMaterial({ color: col, roughness: 1, metalness: 0, bumpMap: T.felt, bumpScale: .05 });
      else if (kind === 'gloss') m = new THREE.MeshStandardMaterial({ color: col, roughness: .15, metalness: .1 });
      else m = new THREE.MeshStandardMaterial({ color: col, roughness: .6 });
      if (extra) Object.assign(m, extra);
      return (cache[key] = m);
    };
  }

  /* ---------- shapes ---------- */
  const lump = (x, y, z, s) => Math.sin(x * 5.1 + s) * Math.sin(y * 4.3 + s * 1.7) * Math.sin(z * 4.7 + s * 2.3) + .5 * Math.sin(x * 9.7 + y * 8.1 + s) * Math.sin(z * 10.3 - s);
  function weld(g) {
    const p = g.attributes.position, n = g.attributes.normal, m = {};
    for (let i = 0; i < p.count; i++) { const k = p.getX(i).toFixed(4) + ',' + p.getY(i).toFixed(4) + ',' + p.getZ(i).toFixed(4); (m[k] = m[k] || []).push(i); }
    for (const k in m) { const a = m[k]; if (a.length < 2) continue; let x = 0, y = 0, z = 0; a.forEach(i => { x += n.getX(i); y += n.getY(i); z += n.getZ(i); }); const l = Math.hypot(x, y, z) || 1; a.forEach(i => n.setXYZ(i, x / l, y / l, z / l)); }
  }
  /* Lumpy (clay) or smooth ellipsoid; box > 0 squares it off towards a rounded box. */
  function shape(r, mat, o) {
    o = o || {};
    const seg = o.seg || 28, g = new THREE.SphereGeometry(1, seg, Math.round(seg * .7)), p = g.attributes.position, amt = o.lump == null ? .035 : o.lump, seed = o.seed || 1, box = o.box || 0, egg = o.egg || 0;
    for (let i = 0; i < p.count; i++) {
      let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      if (box) { const mx = Math.max(Math.abs(x), Math.abs(y), Math.abs(z)) || 1; x = x + (x / mx - x) * box; y = y + (y / mx - y) * box; z = z + (z / mx - z) * box; }
      if (egg) { const k = 1 - egg * y; x *= k; z *= k; }
      const k = 1 + amt * lump(x, y, z, seed);
      p.setXYZ(i, x * k * r[0], y * k * r[1], z * k * r[2]);
    }
    g.computeVertexNormals(); weld(g);
    const m = new THREE.Mesh(g, mat); m.castShadow = true; m.receiveShadow = true; return m;
  }
  function cyl(rt, rb, h, mat, seg) { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg || 20), mat); m.castShadow = m.receiveShadow = true; return m; }
  /* A patch that hugs the surface of `base` (any mesh): rays are cast at the base's own geometry so
     stripes, bellies and aprons sit exactly on the body instead of sinking into it.
     o.band: {y, h} wraps all the way round; otherwise a front oval {cx, cy, rx, ry}. */
  const _rc = new THREE.Raycaster();
  function decal(base, mat, o) {
    const probe = new THREE.Mesh(base.geometry, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })); probe.updateMatrixWorld(true);
    const pos = [], idx = [], lift = o.lift || .006, rows = o.band ? 3 : 9, cols = o.band ? 48 : 28;
    const hit = (org, dir) => { _rc.set(org, dir); const h = _rc.intersectObject(probe, false)[0]; if (!h) return null; const n = h.face.normal.clone(); if (n.dot(dir) > 0) n.negate(); return h.point.add(n.multiplyScalar(lift)); };
    const grid = [];
    for (let i = 0; i <= rows; i++) { const row = []; for (let j = 0; j <= cols; j++) {
      let org, dir;
      if (o.band) { const a = j / cols * Math.PI * 2, y = o.y - o.h / 2 + o.h * i / rows; org = new THREE.Vector3(Math.cos(a) * 5, y, Math.sin(a) * 5); dir = new THREE.Vector3(-Math.cos(a), 0, -Math.sin(a)); }
      else { const r = i / rows, a = j / cols * Math.PI * 2; const zs = o.back ? -1 : 1; org = new THREE.Vector3((o.cx || 0) + Math.cos(a) * r * o.rx, o.cy + Math.sin(a) * r * o.ry, 5 * zs); dir = new THREE.Vector3(0, 0, -zs); }
      const p = hit(org, dir); row.push(p ? pos.push(p.x, p.y, p.z) / 3 - 1 : -1);
    } grid.push(row); }
    for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) {
      const a = grid[i][j], b = grid[i + 1][j], c = grid[i + 1][j + 1], d = grid[i][j + 1];
      if (a < 0 || b < 0 || c < 0 || d < 0) continue;
      if (o.back) idx.push(a, d, b, b, d, c); else idx.push(a, b, d, b, c, d);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, mat); m.receiveShadow = true; base.add(m); return m;
  }
  function torus(R, r, arc, mat) { const m = new THREE.Mesh(new THREE.TorusGeometry(R, r, 8, 28, arc || Math.PI * 2), mat); m.castShadow = true; return m; }
  const put = (par, m, x, y, z, rx, ry, rz) => { m.position.set(x, y, z); if (rx || ry || rz) m.rotation.set(rx || 0, ry || 0, rz || 0); par.add(m); return m; };

  function shade(hex, f) { const c = new THREE.Color(hex), h = {}; c.getHSL(h); c.setHSL(h.h, h.s, Math.max(0, Math.min(1, h.l * f))); return '#' + c.getHexString(); }

  /* ---------- common parts ---------- */
  function addHands(J, o) {
    // o: { mat(kind,col), skin, kind, lump, sleeve, cuff, armKind, fingerScale, robot }
    let sd = 40;
    const M = o.M;
    for (const S of ['R', 'L']) {
      const sh = J['sh' + S], el = J['el' + S], hn = J['hand' + S];
      const sk = o.armKind || o.kind;
      if (o.robot) {
        put(sh, shape([.085, .085, .085], M('metal', o.joint), { lump: 0 }), 0, 0, 0);
        put(sh, cyl(.055, .05, .24, M('metal', o.sleeve)), 0, -.15, 0);
        put(el, shape([.06, .06, .06], M('metal', o.joint), { lump: 0 }), 0, 0, 0);
        put(el, cyl(.05, .045, .22, M('metal', o.sleeve)), 0, -.13, 0);
        put(el, cyl(.058, .058, .03, M('glow', o.accent)), 0, -.255, 0);
      } else {
        put(sh, shape([.095, .095, .095], M(sk, o.sleeve), { lump: o.lump, seed: sd++ }), 0, 0, 0);
        put(sh, shape([.078, .17, .078], M(sk, o.sleeve), { lump: o.lump, seed: sd++ }), 0, -.15, 0);
        put(el, shape([.07, .07, .07], M(sk, o.sleeve), { lump: o.lump, seed: sd++ }), 0, 0, 0);
        put(el, shape([.068, .15, .068], M(sk, o.sleeve), { lump: o.lump, seed: sd++ }), 0, -.13, 0);
        if (o.cuff) put(el, shape([.074, .032, .074], M(sk, o.cuff), { lump: o.lump, seed: sd++ }), 0, -.255, 0);
      }
      const hk = o.handKind || o.kind, hc = o.hand || o.skin, lp = o.robot ? 0 : Math.min(o.lump, .02);
      put(hn, shape([.026, .056, .048], M(hk, hc), { lump: lp, seed: sd++, box: o.robot ? .5 : 0 }), 0, -.046, 0);
      const L = [.04, .045, .042, .034], fs = o.fingerScale || 1;
      for (let i = 0; i < 4; i++) {
        put(J[`f${S}${i}a`], shape([.0128 * fs, L[i] * .55, .0128 * fs], M(hk, hc), { lump: lp, seed: sd++, seg: 14 }), 0, -L[i] * .45, 0);
        put(J[`f${S}${i}b`], shape([.0118 * fs, L[i] * .5, .0118 * fs], M(hk, hc), { lump: lp, seed: sd++, seg: 14 }), 0, -L[i] * .38, 0);
        if (o.robot) put(J[`f${S}${i}a`], shape([.014, .014, .014], M('metal', o.joint), { lump: 0, seg: 10 }), 0, 0, 0);
      }
      put(J['t' + S + 'a'], shape([.015 * fs, .026, .015 * fs], M(hk, hc), { lump: lp, seed: sd++, seg: 14 }), 0, -.022, 0);
      put(J['t' + S + 'b'], shape([.0135 * fs, .02, .0135 * fs], M(hk, hc), { lump: lp, seed: sd++, seg: 14 }), 0, -.016, 0);
    }
  }
  function addFace(J, o) {
    // o: { M, hz (head depth), eye, brow, mouth, cheek, kind, eyeY, eyeX, glow, mouthY, browY, eyeSize }
    const hd = J.head, M = o.M, hz = o.hz, ey = o.eyeY == null ? .035 : o.eyeY, ex = o.eyeX || .085, es = o.eyeSize || 1;
    for (const s of (o.oneEye ? [0] : [-1, 1])) {
      if (o.glow) {
        put(hd, shape([.03 * es, .045 * es, .012], M('glow', o.eye), { lump: 0, seg: 16 }), s * ex, ey, hz * .99);
      } else {
        const e = put(hd, shape([.032 * es, .04 * es, .02], M(o.eyeKind || 'gloss', o.eye || '#1d1a22'), { lump: 0, seg: 16 }), s * ex, ey, hz * .9);
        put(e, shape([.009 * es, .009 * es, .006], M('paint', '#ffffff'), { lump: 0, seg: 8 }), .01 * es, .014 * es, .017);
      }
      const by = o.browY == null ? .112 : o.browY;
      if (o.oneEye) { const b1 = put(hd, shape([.09, .016, .016], M(o.browKind || o.kind, o.brow), { lump: .04, seg: 12 }), 0, by + .03, hz * .95); b1.userData.y0 = by + .03; const b2 = new THREE.Group(); b2.userData.y0 = by + .03; hd.add(b2); J.browR = b1; J.browL = b2; continue; }
      const br = put(hd, shape([.05, .014, .016], M(o.glow ? 'glow' : (o.browKind || o.kind), o.brow), { lump: o.glow ? 0 : .04, seg: 12 }), s * (ex + .003), by, hz * .92);
      br.userData.y0 = by; J['brow' + (s < 0 ? 'R' : 'L')] = br;
      if (o.cheek) put(hd, shape([.042, .03, .014], M(o.cheekKind || o.kind, o.cheek), { lump: .02, seg: 12 }), s * .145, -.05, hz * .8);
    }
    const mo = new THREE.Group(); mo.position.set(0, o.mouthY == null ? -.1 : o.mouthY, hz * (o.mouthZ || .9)); mo.rotation.x = -.25; hd.add(mo);
    const arc = torus(o.mouthW || .05, .011, Math.PI, M(o.glow ? 'glow' : 'paint', o.mouth || '#7a2a2a')); arc.rotation.z = Math.PI;
    const ah = new THREE.Group(); ah.add(arc); mo.add(ah); J.arc = ah;
    const op = shape([.038, .032, .014], M('paint', o.glow ? '#0a0a12' : '#5a1d24'), { lump: 0, seg: 12 }); op.position.set(0, -.02, 0); mo.add(op); J.open = op;
  }
  function addLegs(J, o) {
    const hips = J.hips, M = o.M; let sd = 80;
    if (o.legs !== false) for (const s of [-1, 1]) put(hips, o.legMesh ? o.legMesh() : shape([.118, .44, .128], M(o.kind, o.trousers), { lump: o.lump, seed: sd++ }), s * .12, -.44, 0);
    for (const s of [-1, 1]) put(hips, shape(o.foot || [.12, .075, .18], M(o.shoeKind || o.kind, o.shoes), { lump: o.lump, seed: sd++, box: o.footBox || 0 }), s * .125, -.87, .05);
    if (o.pelvis !== false) put(hips, shape([.3, .15, .21], M(o.kind, o.trousers), { lump: o.lump, seed: sd++ }), 0, 0, 0);
  }

  /* ---------- type 1: clay folk ---------- */
  function clayFolk(v, opt, M) {
    const { root, J } = SK.buildSkeleton();
    const skin = opt.skin, top = opt.outfit, k = 'clay', L = .035; let sd = 1;
    const b = (r, c, o) => shape(r, M(k, c), Object.assign({ lump: L, seed: (sd++) * 1.37 }, o || {}));
    addLegs(J, { M, kind: k, lump: L, trousers: v.trousers, shoes: v.shoes, legs: v.dress ? false : true });
    if (v.dress) { for (const s of [-1, 1]) put(J.hips, b([.07, .4, .075], v.tights), s * .11, -.46, 0); put(J.hips, shape([.36, .26, .27], M(k, top), { lump: L, egg: .45, seed: 9 }), 0, -.1, 0); }
    J.torso = put(J.spine, b(v.torso || [.31, .34, .22], top), 0, .27, 0);
    if (v.collar) put(J.spine, b([.17, .045, .13], v.collar), 0, .5, .02);
    if (v.stripes) { decal(J.torso, M(k, v.stripes), { band: true, y: .03, h: .045 }); decal(J.torso, M(k, v.stripes), { band: true, y: -.12, h: .04 }); }
    if (v.buttons) for (let i = 0; i < 3; i++) put(J.spine, b([.022, .022, .012], v.buttons, { lump: .02 }), 0, .4 - i * .11, .222 - i * .003);
    if (v.badge) put(J.spine, b([.06, .06, .02], v.badge, { lump: .06 }), .13, .33, .205);
    put(J.neck, b([.075, .08, .075], skin), 0, .05, 0);
    const hdim = v.head || [.265, .25, .245];
    put(J.head, b(hdim, skin, { lump: .02 }), 0, 0, 0);
    put(J.head, b([.042, .036, .035], shade(skin, .9), { lump: .02 }), 0, -.005, hdim[2] * .99);
    addFace(J, { M, kind: k, hz: hdim[2], brow: v.hair, cheek: mixPink(skin) });
    v.hairFn && v.hairFn(J.head, b, M, opt);
    addHands(J, { M, kind: k, lump: L, skin, sleeve: v.sleeve || top, cuff: v.cuff || top });
    return { root, J };
  }
  function mixPink(skin) { const c = new THREE.Color(skin).lerp(new THREE.Color('#ff6f7a'), .45); return '#' + c.getHexString(); }

  /* ---------- type 2: pebble pals (second clay style: one egg-shaped body) ---------- */
  function pebble(v, opt, M) {
    const { root, J } = SK.buildSkeleton();
    const k = 'clay', body = v.body, L = .04; let sd = 200;
    const b = (r, c, o) => shape(r, M(k, c), Object.assign({ lump: L, seed: (sd++) * 1.37 }, o || {}));
    for (const s of [-1, 1]) { put(J.hips, b([.09, .2, .095], shade(body, .85)), s * .14, -.62, 0); put(J.hips, b([.11, .07, .16], v.shoes), s * .14, -.87, .05); }
    const egg = b(v.egg || [.37, .76, .26], body, { egg: v.eggTaper == null ? .12 : v.eggTaper, seg: 36 });
    J.torso = put(J.spine, egg, 0, .39, -.04);
    J.head.userData.pebble = true;
    addFace(J, { M, kind: k, hz: .245, brow: shade(body, .55), cheek: mixPink(body), eyeSize: 1.15, mouthW: .06 });
    v.extra && v.extra(J, b, M, opt);
    addHands(J, { M, kind: k, lump: L, skin: body, sleeve: body, cuff: null });
    return { root, J };
  }

  /* ---------- type 3: animal friends (felt) ---------- */
  function animal(v, opt, M) {
    const { root, J } = SK.buildSkeleton();
    const k = 'felt', fur = opt.skin, top = opt.outfit, L = .02; let sd = 300;
    const b = (r, c, o) => shape(r, M(k, c), Object.assign({ lump: L, seed: (sd++) * 1.37 }, o || {}));
    addLegs(J, { M, kind: k, lump: L, trousers: fur, shoes: shade(fur, .75), pelvis: true });
    J.torso = put(J.spine, b([.31, .35, .23], top), 0, .27, 0);
    decal(J.torso, M(k, v.belly || shade(fur, 1.25)), { cy: -.08, rx: .17, ry: .2 });
    put(J.neck, b([.08, .08, .08], fur), 0, .05, 0);
    const hdim = v.head || [.265, .25, .245];
    put(J.head, b(hdim, fur), 0, 0, 0);
    v.headFn(J.head, b, M, fur, opt);
    addFace(J, { M, kind: k, hz: hdim[2], brow: shade(fur, .55), cheek: v.cheek === false ? null : mixPink(fur), eyeY: v.eyeY, eyeX: v.eyeX, mouthY: v.mouthY, mouthZ: v.mouthZ, eyeSize: v.eyeSize || 1.1, mouth: v.mouth });
    addHands(J, { M, kind: k, lump: L, skin: fur, sleeve: top, cuff: shade(top, .8), hand: v.paw || fur });
    return { root, J };
  }

  /* ---------- type 4: robots ---------- */
  function robot(v, opt, M) {
    const { root, J } = SK.buildSkeleton();
    const plate = v.plate, acc = opt.outfit, dark = '#2b2f3a'; let sd = 400;
    for (const s of [-1, 1]) { put(J.hips, cyl(.07, .07, .62, M('metal', '#9aa3b2')), s * .12, -.5, 0); put(J.hips, shape([.12, .07, .17], M('metal', plate), { lump: 0, box: .6 }), s * .125, -.87, .05); }
    put(J.hips, shape([.27, .13, .2], M('metal', plate), { lump: 0, box: .55 }), 0, 0, 0);
    J.torso = put(J.spine, shape(v.torso || [.31, .34, .22], M('metal', plate), { lump: 0, box: v.box == null ? .55 : v.box, seg: 32 }), 0, .27, 0);
    put(J.spine, shape([.16, .12, .03], M('paint', dark), { lump: 0, box: .6 }), 0, .3, .2);
    put(J.spine, shape([.035, .035, .02], M('glow', acc), { lump: 0 }), -.06, .32, .225);
    put(J.spine, shape([.035, .035, .02], M('glow', '#7dffb0'), { lump: 0 }), .06, .32, .225);
    put(J.neck, cyl(.06, .07, .12, M('metal', '#9aa3b2')), 0, .05, 0);
    const hdim = v.head || [.26, .25, .24];
    put(J.head, shape(hdim, M('metal', plate), { lump: 0, box: v.headBox == null ? .6 : v.headBox, seg: 32 }), 0, 0, 0);
    put(J.head, shape([hdim[0] * .78, hdim[1] * .62, .03], M('gloss', '#12141c'), { lump: 0, box: .55 }), 0, -.0, hdim[2] * .93);
    for (const s of [-1, 1]) put(J.head, cyl(.05, .05, .05, M('metal', acc)), s * hdim[0] * 1.0, 0, 0, 0, 0, Math.PI / 2);
    const ants = v.antennas || 1;
    for (let i = 0; i < ants; i++) { const x = ants === 1 ? 0 : (i ? .08 : -.08); put(J.head, cyl(.008, .008, .14, M('metal', '#c9d0dc')), x, hdim[1] + .06, 0); put(J.head, shape([.03, .03, .03], M('glow', acc), { lump: 0 }), x, hdim[1] + .14, 0); }
    addFace(J, { M, kind: 'metal', glow: true, mouthZ: 1.0, hz: hdim[2] * 1.06, eye: v.eye || '#7df9ff', brow: v.eye || '#7df9ff', mouth: v.eye || '#7df9ff', eyeSize: v.eyeSize || 1, browY: .1 });
    addHands(J, { M, robot: true, kind: 'metal', lump: 0, skin: '#c9d0dc', hand: '#c9d0dc', sleeve: plate, joint: '#9aa3b2', accent: acc, handKind: 'metal', fingerScale: 1.05 });
    return { root, J };
  }

  /* ---------- type 5: wooden toys (painted peg dolls) ---------- */
  function wooden(v, opt, M) {
    const { root, J } = SK.buildSkeleton();
    const skin = opt.skin, paint = opt.outfit; let sd = 500;
    const W = (c) => M('wood', c), P = (c) => M('paint', c);
    const sm = (r, m, o) => shape(r, m, Object.assign({ lump: 0, seed: sd++ }, o || {}));
    for (const s of [-1, 1]) { put(J.hips, cyl(.09, .1, .78, W(v.trousers)), s * .12, -.45, 0); put(J.hips, sm([.12, .07, .17], P(v.shoes)), s * .125, -.87, .05); }
    put(J.hips, sm([.29, .16, .21], W(v.trousers)), 0, 0, 0);
    const prof = [[0, -.36], [.3, -.34], [.33, -.15], [.31, .1], [.26, .3], [.14, .38], [0, .4]].map(p => new THREE.Vector2(p[0], p[1]));
    const lathe = new THREE.Mesh(new THREE.LatheGeometry(prof, 32).rotateY(Math.PI), W(paint)); lathe.castShadow = lathe.receiveShadow = true; lathe.scale.set(1, 1, .72);
    J.torso = put(J.spine, lathe, 0, .27, 0);
    if (v.apron) decal(J.torso, P(v.apron), { cy: -.12, rx: .19, ry: .17 });
    if (v.belt) put(J.spine, cyl(.315, .315, .05, P(v.belt), 32), 0, .05, 0).scale.set(1, 1, .72);
    put(J.neck, cyl(.06, .07, .12, W(skin)), 0, .05, 0);
    put(J.head, sm([.255, .255, .245], W(skin)), 0, 0, 0);
    addFace(J, { M, kind: 'paint', eyeKind: 'paint', browKind: 'paint', hz: .245, brow: v.hair, cheek: mixPink(skin), cheekKind: 'paint', mouth: '#9c2b2b' });
    v.hairFn && v.hairFn(J.head, sm, P, W, opt);
    addHands(J, { M, kind: 'wood', lump: 0, skin, sleeve: paint, cuff: null, handKind: 'wood' });
    return { root, J };
  }


  /* ---------- type 6: knitted dolls ---------- */
  function knitted(v, opt, M) {
    const { root, J } = SK.buildSkeleton();
    const k = 'knit', skin = opt.skin, top = opt.outfit, L = .025; let sd = 600;
    const b = (r, c, o) => shape(r, M(k, c), Object.assign({ lump: L, seed: (sd++) * 1.37 }, o || {}));
    addLegs(J, { M, kind: k, lump: L, trousers: v.trousers, shoes: v.shoes });
    J.torso = put(J.spine, b([.31, .34, .22], top), 0, .27, 0);
    for (let i = 0; i < 4; i++) decal(J.torso, M(k, v.stripe || shade(top, 1.25)), { band: true, y: -.17 + i * .1, h: .03 });
    put(J.neck, b([.075, .08, .075], skin), 0, .05, 0);
    put(J.head, b([.26, .25, .245], skin), 0, 0, 0);
    put(J.head, shape([.03, .03, .03], M('knit', shade(skin, .85)), { lump: 0 }), 0, -.01, .245);
    addFace(J, { M, kind: k, hz: .245, brow: v.hair, eye: '#22201f', eyeSize: 1.15, cheek: '#ff8fa3', cheekKind: 'knit' });
    v.hairFn && v.hairFn(J.head, b, M, opt);
    addHands(J, { M, kind: k, lump: L, skin, sleeve: top, cuff: shade(top, .8) });
    return { root, J };
  }
  /* ---------- type 7: friendly monsters ---------- */
  function monster(v, opt, M) {
    const { root, J } = SK.buildSkeleton();
    const k = 'fur', body = v.body, L = .05; let sd = 700;
    const b = (r, c, o) => shape(r, M(k, c), Object.assign({ lump: L, seed: (sd++) * 1.37 }, o || {}));
    for (const s of [-1, 1]) { put(J.hips, b([.1, .22, .1], shade(body, .85)), s * .14, -.6, 0); put(J.hips, b([.13, .07, .18], shade(body, .7)), s * .14, -.87, .06); }
    J.torso = put(J.spine, b(v.egg || [.37, .76, .27], body, { egg: .1, seg: 36 }), 0, .39, -.04);
    (v.spots || []).forEach(([x, y, z, r]) => decal(J.torso, M('fur', v.spot), { cx: x, cy: y - .39, rx: r, ry: r }));
    decal(J.torso, M('fur', shade(body, 1.3)), { cy: -.2, rx: .15, ry: .19 });
    addFace(J, { M, kind: k, hz: .25, brow: shade(body, .5), cheek: null, eyeSize: v.oneEye ? 2 : 1.3, oneEye: v.oneEye, eyeY: v.oneEye ? .03 : .04, mouthW: .075 });
    if (v.teeth) for (const s of [-1, 1]) { const t = put(J.head, new THREE.Mesh(new THREE.ConeGeometry(.018, .04, 8), M('paint', '#ffffff')), s * .03, -.085, .25); t.rotation.x = Math.PI; }
    if (v.horns) for (const s of [-1, 1]) { const h = put(J.head, new THREE.Mesh(new THREE.ConeGeometry(.04, .13, 12), M('vinyl', v.horns)), s * .14, .24, 0); h.rotation.z = s * -.4; h.castShadow = true; }
    if (v.ant) for (const s of [-1, 1]) { put(J.head, cyl(.008, .008, .16, M('vinyl', shade(body, .6))), s * .08, .3, 0); put(J.head, shape([.035, .035, .035], M('vinyl', v.ant), { lump: 0 }), s * .08, .39, 0); }
    if (v.tuft) for (let i = 0; i < 5; i++) put(J.head, b([.03, .09, .03], v.tuft), (i - 2) * .04, .3, -.02).rotation.z = (i - 2) * .25;
    put(J.spine, b([.09, .06, .05], opt.outfit), 0, .66, .17); for (const s of [-1, 1]) put(J.spine, b([.08, .07, .04], opt.outfit), s * .08, .66, .16);
    addHands(J, { M, kind: k, lump: .03, skin: shade(body, .9), sleeve: body, cuff: null });
    return { root, J };
  }
  /* ---------- type 8: superheroes ---------- */
  function hero(v, opt, M) {
    const { root, J } = SK.buildSkeleton();
    const suit = opt.outfit, skin = opt.skin, cape = v.cape; let sd = 800;
    const b = (r, c, o, kind) => shape(r, M(kind || 'vinyl', c), Object.assign({ lump: .01, seed: (sd++) * 1.37 }, o || {}));
    addLegs(J, { M, kind: 'vinyl', lump: .01, trousers: suit, shoes: v.boots, shoeKind: 'gloss' });
    J.torso = put(J.spine, b(v.torso || [.31, .35, .22], suit), 0, .27, 0);
    decal(J.torso, M('gloss', v.belt), { band: true, y: -.23, h: .045 });
    const star = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? .035 : .085, a = i / 10 * Math.PI * 2 + Math.PI / 2; star[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
    const em = new THREE.Mesh(new THREE.ExtrudeGeometry(star, { depth: .015, bevelEnabled: false }), M('gloss', v.emblem)); em.position.set(0, .36, .205); J.spine.add(em);
    const cp = shape([.34, .5, .05], M('vinyl', cape), { lump: .02 }); cp.position.set(0, .12, -.22); cp.rotation.x = .12; J.spine.add(cp);
    put(J.spine, b([.3, .06, .2], cape), 0, .5, -.05);
    put(J.neck, b([.075, .08, .075], skin, null, 'clay'), 0, .05, 0);
    put(J.head, shape([.265, .25, .245], M('clay', skin), { lump: .015 }), 0, 0, 0);
    put(J.head, shape([.2, .055, .05], M('gloss', v.mask), { lump: 0 }), 0, .04, .2);
    addFace(J, { M, kind: 'clay', hz: .25, brow: v.hair, cheek: mixPink(skin) });
    v.hairFn && v.hairFn(J.head, (r, c, o) => shape(r, M('clay', c), Object.assign({ lump: .04, seed: (sd++) * 1.37 }, o || {})), M, opt);
    addHands(J, { M, kind: 'vinyl', lump: 0, skin: v.gloves, hand: v.gloves, handKind: 'vinyl', sleeve: suit, cuff: v.gloves });
    return { root, J };
  }
  /* ---------- type 9: festive friends ---------- */
  function festive(v, opt, M) {
    const { root, J } = SK.buildSkeleton();
    let sd = 900; const kind = v.kind || 'clay', ck = v.clothKind || kind;
    const b = (r, c, o, k) => shape(r, M(k || kind, c), Object.assign({ lump: ck === 'metal' ? .01 : .03, seed: (sd++) * 1.37 }, o || {}));
    const body = opt.skin || v.body, top = v.outfitTop ? opt.outfit : (v.top || body), legs = v.outfitLegs ? opt.outfit : (v.legs || (v.outfitTop ? top : body));
    addLegs(J, { M, kind: ck, lump: ck === 'metal' ? .01 : .03, trousers: legs, shoes: v.shoes, shoeKind: v.shoeKind, legs: v.skirt ? false : true });
    if (v.skirt) { const sc = v.skirtCol || top; for (const s of [-1, 1]) put(J.hips, b([.07, .4, .075], v.tights || body, null, ck), s * .11, -.46, 0); put(J.hips, b(v.skirt, sc, { egg: v.skirtEgg == null ? .45 : v.skirtEgg }, ck), 0, v.skirtY == null ? -.1 : v.skirtY, 0); }
    J.torso = put(J.spine, b(v.torso || [.32, .36, .23], top, null, ck), 0, .27, 0);
    put(J.neck, b([.075, .08, .075], body), 0, .05, 0);
    J.headMesh = put(J.head, b(v.head || [.26, .25, .245], body, { lump: .02 }), 0, 0, 0);
    addFace(J, { M, kind, hz: (v.head || [0, 0, .245])[2], brow: v.brow || '#3a2a1a', cheek: v.cheek === false ? null : (v.cheekCol || '#ff8fa3'), eye: v.eye, eyeY: v.eyeY, eyeSize: v.eyeSize });
    v.hairFn && v.hairFn(J.head, b, M, opt);
    v.extra && v.extra(J, b, M, opt, top);
    addHands(J, { M, kind, armKind: ck, handKind: v.handKind || kind, lump: .03, skin: v.hands || body, hand: v.hands || body, sleeve: v.outfitSleeve === false ? body : (v.sleeve || top), cuff: v.cuff || null });
    return { root, J };
  }
  function fruit(v, opt, M) { return pebble(Object.assign({}, v, { shoes: opt.outfit }), opt, M); }
  /* little helpers for the extra types */
  const cone = (r, h, mat, seg) => { const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, seg || 14), mat); m.castShadow = true; return m; };
  function antennae(h, M, col, tip) { for (const s of [-1, 1]) { const a = put(h, cyl(.01, .01, .2, M('vinyl', col)), s * .08, .3, 0); a.rotation.z = s * -.35; put(a, shape([.035, .035, .035], M('gloss', tip || col), { lump: 0 }), 0, .11, 0); } }
  function wingsOn(J, M, col, o) {
    o = o || {}; const m = M('gloss', col);
    for (const s of [-1, 1]) for (const [y, sz, rz] of (o.big ? [[.5, [.26, .2, .02], .5], [.22, [.18, .15, .02], -.35]] : [[.48, [.16, .1, .015], .35], [.36, [.12, .08, .015], -.2]])) {
      const w = put(J.spine, shape(sz, m, { lump: 0 }), s * (sz[0] * .75 + .06), y, -.24); w.rotation.z = s * rz; w.rotation.y = s * -.35;
      if (o.spot) put(w, shape([sz[0] * .3, sz[1] * .35, .005], M('gloss', o.spot), { lump: 0 }), s * sz[0] * .3, 0, .016);
    }
  }
  function sailorHat(h, M, col) { put(h, cyl(.17, .2, .09, M('paint', '#ffffff')), 0, .27, 0, -.15); put(h, cyl(.205, .205, .025, M('paint', col)), 0, .235, .005, -.15); }
  function domeHat(h, M, col, kind, o) {
    o = o || {}; const m = M(kind || 'gloss', col);
    put(h, shape(o.r || [.28, .19, .28], m, { lump: 0 }), 0, o.y == null ? .1 : o.y, o.z == null ? -.01 : o.z);
    if (o.brim !== false) put(h, cyl(.31, .31, .025, m, 28), 0, (o.y == null ? .1 : o.y) - .015, (o.z == null ? -.01 : o.z) + .02, -.12);
  }

  /* ---------- type 10: toy dinosaurs ---------- */
  function dino(v, opt, M) {
    const { root, J } = SK.buildSkeleton();
    const k = 'vinyl', skin = v.skin, acc = opt.outfit; let sd = 1000;
    const b = (r, c, o) => shape(r, M(k, c), Object.assign({ lump: .015, seed: (sd++) * 1.37 }, o || {}));
    addLegs(J, { M, kind: k, lump: .015, trousers: skin, shoes: shade(skin, .75), foot: [.13, .08, .19] });
    J.torso = put(J.spine, b([.32, .36, .23], skin), 0, .27, 0);
    decal(J.torso, M(k, v.belly), { cy: -.06, rx: .17, ry: .23 });
    const tail = put(J.hips, b([.12, .12, .36], skin, { egg: -.1 }), 0, -.05, -.38); tail.rotation.x = .35;
    put(J.neck, b([.08, .08, .08], skin), 0, .05, 0);
    put(J.head, b([.25, .23, .24], skin), 0, .02, -.02);
    put(J.head, b([.17, .12, .14], skin), 0, -.07, .15);
    for (const s of [-1, 1]) put(J.head, shape([.012, .008, .008], M('paint', '#2a2a2a'), { lump: 0 }), s * .04, -.03, .285);
    addFace(J, { M, kind: k, hz: .24, brow: shade(skin, .55), cheek: null, eyeY: .09, eyeX: .1, eyeSize: 1.15, mouthY: -.12, mouthZ: 1.12, mouthW: .07 });
    if (v.teeth) for (let i = -2; i <= 2; i++) { const t = put(J.head, new THREE.Mesh(new THREE.ConeGeometry(.012, .03, 6), M('paint', '#ffffff')), i * .03, -.1, .25); t.rotation.x = Math.PI; }
    if (v.frill) { const f = put(J.head, shape([.33, .25, .03], M(k, acc), { lump: 0 }), 0, .1, -.16); f.rotation.x = -.3; for (const [x, y] of [[-.1, .2], [.1, .2], [0, -.02]]) { const h = put(J.head, new THREE.Mesh(new THREE.ConeGeometry(.03, .14, 10), M('vinyl', '#f4ead2')), x, y, .12 + (y < 0 ? .16 : 0)); h.rotation.x = y < 0 ? 1.2 : .5; } }
    if (v.plates) for (let i = 0; i < 5; i++) { const pl = put(J.spine, new THREE.Mesh(new THREE.ConeGeometry(.07, .14, 4), M(k, acc)), 0, .1 + i * .11, -.22 - Math.sin(i / 4 * Math.PI) * .03); pl.rotation.x = -.5; pl.scale.z = .3; pl.castShadow = true; }
    if (v.crest) { const c = put(J.head, new THREE.Mesh(new THREE.ConeGeometry(.06, .3, 4), M(k, acc)), 0, .12, -.26); c.rotation.x = -1.3; c.scale.x = .3; }
    if (v.spots) for (const [x, y, r] of [[-.15, .12, .04], [.1, .16, .05], [-.05, -.02, .045], [.17, -.06, .035], [-.18, -.15, .04], [.04, -.2, .05], [.24, .1, .03], [-.25, .02, .03]]) decal(J.torso, M(k, acc), { back: true, cx: x, cy: y, rx: r, ry: r });
    if (v.spots) for (const [x, y, r] of [[-.2, .14, .03], [.21, .1, .035], [-.24, -.12, .03], [.23, -.16, .03]]) decal(J.torso, M(k, acc), { cx: x, cy: y, rx: r, ry: r });
    if (v.wings) for (const S of ['R', 'L']) { const w = put(J['sh' + S], shape([.03, .3, .14], M(k, acc), { lump: 0 }), 0, -.25, -.1); }
    addHands(J, { M, kind: k, lump: 0, skin, sleeve: skin, cuff: null });
    return { root, J };
  }

  /* ---------- hair and accessories ---------- */
  const H = {
    tuft: (h, b, M) => { const c = '#c9622a'; put(h, b([.08, .06, .08], c), 0, .235, .04); put(h, b([.06, .05, .06], c), -.075, .215, 0); put(h, b([.055, .05, .055], c), .07, .22, -.02); put(h, b([.035, .06, .035], c), .015, .29, .06).rotation.z = -.6; },
    bunches: (h, b, M, o, col) => { col = col || '#4a2b1a'; put(h, b([.27, .17, .26], col), 0, .1, -.02); for (const s of [-1, 1]) { put(h, b([.08, .1, .08], col), s * .27, .02, -.04); put(h, b([.035, .035, .035], o.outfit), s * .23, .08, -.02); } put(h, b([.18, .06, .1], col), 0, .2, .13); },
    beanie: (h, b, M, o) => { put(h, b([.28, .16, .27], o.outfit, { egg: -.2 }), 0, .13, -.01); put(h, b([.285, .045, .275], shade(o.outfit, .8)), 0, .07, 0); put(h, b([.06, .06, .06], '#ffffff'), 0, .3, 0); },
    bushy: (h, b, M) => { const pts = [[0, .24, .05], [-.11, .21, .04], [.11, .21, .04], [-.17, .13, -.03], [.17, .13, -.03], [0, .22, -.1], [-.1, .18, -.14], [.1, .18, -.14], [0, .1, -.2], [-.06, .25, -.02], [.06, .25, -.02]]; pts.forEach(([x, y, z]) => put(h, b([.085, .075, .085], '#2a1c13', { lump: .08 }), x, y, z)); glasses(h, M); },
    bun: (h, b, M) => { const c = '#d9d6d0'; put(h, b([.27, .15, .265], c), 0, .12, -.02); put(h, b([.1, .09, .1], c), 0, .2, -.16); glasses(h, M); }
  };
  function glasses(h, M) { const g = M('gloss', '#2a2a33'); for (const s of [-1, 1]) put(h, torus(.052, .008, 0, g), s * .085, .035, .236); put(h, cyl(.006, .006, .06, g, 6), 0, .045, .245, 0, 0, Math.PI / 2); }

  /* ---------- catalogue ---------- */
  const TYPES = [
    { id: 'clay', name: 'Clay folk', blurb: 'Squishy plasticine people with fingerprints in the clay.', skinOpt: true, outfitLabel: 'Jumper colour', build: clayFolk, variants: [
      { id: 'pip', name: 'Pip', role: 'Boy', tone: 1, outfit: '#ffc23a', trousers: '#3d6fd6', shoes: '#e3473b', hair: '#c9622a', collar: '#ffffff', badge: '#e3473b', cuff: '#ffffff', hairFn: (h, b, M) => H.tuft(h, b, M) },
      { id: 'rosie', name: 'Rosie', role: 'Girl', tone: 3, outfit: '#ff7eb6', dress: true, tights: '#ffffff', trousers: '#ff7eb6', shoes: '#7b3fbf', hair: '#4a2b1a', cuff: '#ffffff', hairFn: (h, b, M, o) => H.bunches(h, b, M, o) },
      { id: 'sky', name: 'Sky', role: 'Kid', tone: 4, outfit: '#9b6bff', trousers: '#2e8b7a', shoes: '#ffcf3a', hair: '#2b1d14', stripes: '#ffffff', hairFn: (h, b, M, o) => H.beanie(h, b, M, o) },
      { id: 'bramble', name: 'Bramble', role: 'Grown-up', tone: 5, outfit: '#1e9c88', trousers: '#4b3c6e', shoes: '#f4efe6', hair: '#2a1c13', stripes: '#f4ead2', cuff: '#f4ead2', torso: [.33, .37, .23], head: [.25, .27, .24], hairFn: (h, b, M) => H.bushy(h, b, M) },
      { id: 'gran', name: 'Gran', role: 'Grandparent', tone: 0, outfit: '#c55a7a', trousers: '#5a5f73', shoes: '#3b2e2a', hair: '#bdb8b0', buttons: '#f4ead2', cuff: '#a8486a', hairFn: (h, b, M) => H.bun(h, b, M) }
    ] },
    { id: 'pebble', name: 'Pebble pals', blurb: 'Round clay pebbles with stubby legs and big eyes.', skinOpt: false, outfitLabel: 'Scarf / hat colour', build: pebble, variants: [
      { id: 'bean', name: 'Bean', role: 'Boy', body: '#7ccf5b', shoes: '#3d6fd6', outfit: '#ff9a2e', extra: (J, b, M, o) => { put(J.head, b([.03, .09, .03], '#4a8c33'), 0, .3, -.02); put(J.head, b([.08, .02, .05], '#4a8c33'), .06, .37, -.02).rotation.z = .5; scarf(J, b, o.outfit, M); } },
      { id: 'plum', name: 'Plum', role: 'Girl', body: '#a46fd6', shoes: '#ff7eb6', outfit: '#ff7eb6', extra: (J, b, M, o) => { for (const s of [-1, 1]) put(J.head, b([.07, .05, .04], o.outfit), s * .07, .27, .05).rotation.z = s * .4; put(J.head, b([.035, .035, .035], shade(o.outfit, .8)), 0, .27, .06); } },
      { id: 'pebble', name: 'Pebble', role: 'Kid', body: '#9fb3c8', shoes: '#ffcf3a', outfit: '#1fb5a6', extra: (J, b, M, o) => { put(J.head, b([.2, .09, .18], o.outfit, { egg: -.3 }), 0, .27, -.03); put(J.head, b([.17, .02, .1], shade(o.outfit, .8)), 0, .22, .14); } },
      { id: 'mossy', name: 'Mossy', role: 'Grown-up', body: '#8b9a52', shoes: '#5a3b2a', outfit: '#8a5636', egg: [.39, .8, .27], extra: (J, b, M, o) => { for (const s of [-1, 1]) put(J.head, b([.07, .025, .03], '#3b2e1e'), s * .05, -.06, .262).rotation.z = s * -.3; put(J.head, b([.22, .05, .2], o.outfit), 0, .28, -.02); put(J.head, b([.2, .02, .14], o.outfit), 0, .26, .1); } },
      { id: 'dumpling', name: 'Dumpling', role: 'Grandparent', body: '#f2d7b6', shoes: '#7a5a8a', outfit: '#3d7dff', eggTaper: .02, egg: [.4, .74, .27], extra: (J, b, M, o) => { glasses(J.head, M); scarf(J, b, o.outfit, M); for (let i = 0; i < 5; i++) put(J.head, b([.04, .03, .04], '#ffffff'), (i - 2) * .06, .25 - Math.abs(i - 2) * .02, .02); } }
    ] },
    { id: 'animal', name: 'Animal friends', blurb: 'Soft felt animals in little T-shirts.', skinOpt: 'fur', outfitLabel: 'T-shirt colour', build: animal, variants: [
      { id: 'bear', name: 'Bear', role: 'Bear cub', fur: '#9a6a43', outfit: '#3d7dff', headFn: (h, b, M, f) => { for (const s of [-1, 1]) { put(h, b([.08, .08, .05], f), s * .19, .19, -.02); put(h, b([.05, .05, .03], shade(f, 1.35)), s * .19, .19, .02); } put(h, b([.11, .08, .07], shade(f, 1.35)), 0, -.07, .2); put(h, b([.04, .03, .03], '#2a1c13'), 0, -.04, .27); }, mouthY: -.12, mouthZ: 1.15 },
      { id: 'bunny', name: 'Bunny', role: 'Rabbit', fur: '#e9e4df', outfit: '#ff7eb6', headFn: (h, b, M, f) => { for (const s of [-1, 1]) { const e = put(h, b([.055, .19, .04], f), s * .09, .36, -.02); e.rotation.z = s * -.15; put(e, b([.03, .14, .02], '#f6b6c8'), 0, 0, .025); } put(h, b([.03, .022, .02], '#f28aa5'), 0, -.03, .245); put(h, b([.07, .05, .05], '#ffffff'), 0, -.07, .21); } },
      { id: 'cat', name: 'Kit', role: 'Cat', fur: '#f0a24a', outfit: '#47b84a', headFn: (h, b, M, f) => { for (const s of [-1, 1]) { const e = put(h, new THREE.Mesh(new THREE.ConeGeometry(.08, .14, 4), M('felt', f)), s * .16, .24, 0); e.rotation.z = s * -.35; e.castShadow = true; for (let i = 0; i < 2; i++) put(h, cyl(.003, .003, .14, M('paint', '#3a2a1a'), 4), s * .16, -.06 + i * .03, .2, 0, 0, Math.PI / 2 + s * (i ? .15 : -.05)); } for (let i = 0; i < 3; i++) put(h, b([.06, .012, .02], shade(f, .7)), (i - 1) * .06, .2, .14 - Math.abs(i - 1) * .02); put(h, b([.025, .02, .02], '#e06a7a'), 0, -.03, .245); } },
      { id: 'dog', name: 'Pup', role: 'Dog', fur: '#e2c39a', outfit: '#e63946', headFn: (h, b, M, f) => { for (const s of [-1, 1]) { const e = put(h, b([.06, .15, .04], shade(f, .6)), s * .24, .02, 0); e.rotation.z = s * .2; } put(h, b([.1, .075, .08], shade(f, 1.15)), 0, -.07, .2); put(h, b([.045, .035, .03], '#2a1c13'), 0, -.035, .28); }, mouthY: -.13, mouthZ: 1.12 },
      { id: 'frog', name: 'Hop', role: 'Frog', fur: '#5bbf4a', outfit: '#ffc23a', head: [.28, .22, .24], eyeY: .15, eyeX: .11, eyeSize: 1.2, cheek: false, mouthY: -.07, headFn: (h, b, M, f) => { for (const s of [-1, 1]) put(h, b([.08, .08, .07], f), s * .11, .15, .14); }, belly: '#d9f0a3' }
    ] },
    { id: 'robot', name: 'Robots', blurb: 'Shiny tin robots with glowing screen faces.', skinOpt: false, outfitLabel: 'Light colour', build: robot, variants: [
      { id: 'bolt', name: 'Bolt', role: 'Boy', plate: '#4f8fe8', outfit: '#ffcf3a' },
      { id: 'dot', name: 'Dot', role: 'Girl', plate: '#f08ab8', outfit: '#ffffff', headBox: .2, head: [.27, .26, .25], eye: '#ffe36e' },
      { id: 'chip', name: 'Chip', role: 'Kid', plate: '#e8ecf2', outfit: '#3d7dff', eyeSize: 1.35, eye: '#86f7a8' },
      { id: 'gizmo', name: 'Gizmo', role: 'Grown-up', plate: '#5fae6e', outfit: '#ff6f61', antennas: 2, torso: [.33, .37, .23] },
      { id: 'cog', name: 'Cog', role: 'Grandparent', plate: '#c98a3a', outfit: '#7df9ff', box: .3, eye: '#ffb36b' }
    ] },
    { id: 'wood', name: 'Wooden toys', blurb: 'Smooth painted peg dolls, like old-fashioned toys.', skinOpt: true, outfitLabel: 'Paint colour', build: wooden, variants: [
      { id: 'tom', name: 'Tom', role: 'Boy', tone: 1, outfit: '#3d7dff', trousers: '#4a4a5a', shoes: '#2b2b2b', hair: '#6b3e1f', belt: '#ffcf3a', hairFn: (h, sm, P) => put(h, sm([.262, .17, .255], P('#6b3e1f')), 0, .1, -.015) },
      { id: 'tilly', name: 'Tilly', role: 'Girl', tone: 2, outfit: '#e63946', trousers: '#f4f1ea', shoes: '#2b2b2b', hair: '#e0a832', apron: '#f4f1ea', hairFn: (h, sm, P) => { put(h, sm([.262, .17, .255], P('#e0a832')), 0, .1, -.015); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) put(h, sm([.04, .04, .04], P('#e0a832')), s * .22, -.05 - i * .07, -.06); } },
      { id: 'jo', name: 'Jo', role: 'Kid', tone: 4, outfit: '#1fb5a6', trousers: '#ffcf3a', shoes: '#e63946', hair: '#1d140e', hairFn: (h, sm, P, W, o) => { put(h, sm([.262, .15, .255], P('#1d140e')), 0, .11, -.015); put(h, sm([.27, .09, .27], P(o.outfit)), 0, .2, 0); put(h, sm([.16, .02, .1], P(o.outfit)), 0, .17, .2); } },
      { id: 'mum', name: 'Mum', role: 'Parent', tone: 3, outfit: '#9b6bff', trousers: '#9b6bff', shoes: '#4a2b1a', hair: '#2b1a10', apron: '#ffffff', hairFn: (h, sm, P) => { put(h, sm([.27, .2, .265], P('#2b1a10')), 0, .06, -.03); put(h, sm([.22, .25, .1], P('#2b1a10')), 0, -.12, -.16); } },
      { id: 'dad', name: 'Dad', role: 'Parent', tone: 5, outfit: '#47b84a', trousers: '#3b3b48', shoes: '#2b2b2b', hair: '#1d140e', belt: '#5a3b2a', hairFn: (h, sm, P) => { put(h, sm([.262, .14, .255], P('#1d140e')), 0, .12, -.015); put(h, sm([.17, .1, .08], P('#1d140e')), 0, -.16, .17); } }
    ] }
  ,
{ id: 'knit', name: 'Knitted dolls', blurb: 'Cosy woollen dolls with stitched jumpers and yarn hair.', skinOpt: true, outfitLabel: 'Jumper colour', build: knitted, variants: [
      { id: 'bo', name: 'Bo', role: 'Boy', tone: 2, outfit: '#3d7dff', trousers: '#4a4a5a', shoes: '#8a5636', hair: '#5a3a22', hairFn: (h, b) => { for (let i = 0; i < 9; i++) { const a = -1.2 + i * .3; put(h, b([.05, .03, .05], '#5a3a22'), Math.sin(a) * .2, .17 + Math.cos(a) * .06, -.02 + Math.cos(a) * .04); } } },
      { id: 'wren', name: 'Wren', role: 'Girl', tone: 1, outfit: '#ff7eb6', trousers: '#9b6bff', shoes: '#e63946', hair: '#e0a832', hairFn: (h, b) => { put(h, b([.27, .14, .26], '#e0a832'), 0, .12, -.02); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) put(h, b([.035, .04, .035], '#e0a832'), s * .23, -.02 - i * .07, -.06); } },
      { id: 'pat', name: 'Pat', role: 'Kid', tone: 4, outfit: '#47b84a', trousers: '#3d6fd6', shoes: '#ffcf3a', hair: '#1d140e', hairFn: (h, b, M, o) => { put(h, b([.28, .15, .27], o.outfit, { egg: -.2 }), 0, .14, -.01); put(h, b([.07, .07, .07], '#ffffff'), 0, .32, 0); } },
      { id: 'nell', name: 'Nell', role: 'Grown-up', tone: 3, outfit: '#ff9a2e', trousers: '#4b3c6e', shoes: '#3b2e2a', hair: '#2b1a10', hairFn: (h, b) => { put(h, b([.27, .17, .265], '#2b1a10'), 0, .1, -.02); put(h, b([.11, .1, .11], '#2b1a10'), 0, .22, -.14); } },
      { id: 'gramps', name: 'Gramps', role: 'Grandparent', tone: 0, outfit: '#c55a7a', trousers: '#5a5f73', shoes: '#3b2e2a', hair: '#d9d6d0', hairFn: (h, b) => { for (const s of [-1, 1]) put(h, b([.06, .1, .08], '#d9d6d0'), s * .22, .04, -.04); put(h, b([.15, .1, .07], '#d9d6d0'), 0, -.15, .17); } }
    ] },
    { id: 'monster', name: 'Friendly monsters', blurb: 'Fluffy, silly monsters with horns, spots and big grins.', skinOpt: false, outfitLabel: 'Bow tie colour', build: monster, variants: [
      { id: 'blip', name: 'Blip', role: 'One eye', body: '#5bc0eb', outfit: '#ffcf3a', oneEye: true, ant: '#ff6f91', spot: '#3a9bc8', spots: [[.2, .1, .15, .04], [-.18, .3, .17, .035], [.15, .5, .12, .03]] },
      { id: 'fizz', name: 'Fizz', role: 'Spotty', body: '#ff8fb1', outfit: '#3d7dff', horns: '#fff3c4', spot: '#ffd84d', spots: [[.2, .15, .16, .05], [-.2, .05, .15, .04], [-.12, .45, .17, .035], [.14, .4, .17, .03]] },
      { id: 'grumble', name: 'Grumble', role: 'Toothy', body: '#7be08a', outfit: '#e63946', teeth: true, tuft: '#3a8c48' },
      { id: 'zuzu', name: 'Zuzu', role: 'Antennae', body: '#b48cff', outfit: '#47b84a', ant: '#ffcf3a', teeth: true },
      { id: 'mo', name: 'Mo', role: 'Big and fluffy', body: '#ff9a2e', outfit: '#9b6bff', horns: '#ffffff', tuft: '#d9751a', egg: [.4, .8, .28] }
    ] },
    { id: 'hero', name: 'Superheroes', blurb: 'Kind caped heroes with masks, stars and shiny boots.', skinOpt: true, outfitLabel: 'Suit colour', build: hero, variants: [
      { id: 'captain', name: 'Captain Kind', role: 'Boy', tone: 2, outfit: '#3d7dff', cape: '#e63946', boots: '#e63946', gloves: '#e63946', belt: '#ffcf3a', emblem: '#ffcf3a', mask: '#1e2a5a', hair: '#3a2416', hairFn: (h, b) => put(h, b([.265, .14, .26], '#3a2416'), 0, .13, -.02) },
      { id: 'starlight', name: 'Starlight', role: 'Girl', tone: 4, outfit: '#9b6bff', cape: '#ffcf3a', boots: '#ffcf3a', gloves: '#ffffff', belt: '#ffffff', emblem: '#ffffff', mask: '#3a1e6a', hair: '#1d140e', hairFn: (h, b) => { put(h, b([.27, .17, .27], '#1d140e'), 0, .1, -.03); put(h, b([.12, .2, .1], '#1d140e'), 0, -.05, -.2); } },
      { id: 'zoom', name: 'Zoom', role: 'Kid', tone: 1, outfit: '#1fb5a6', cape: '#ff9a2e', boots: '#ff9a2e', gloves: '#ff9a2e', belt: '#2b2b2b', emblem: '#ffffff', mask: '#0b3d38', hair: '#c9622a', hairFn: (h, b) => { for (let i = 0; i < 4; i++) put(h, b([.05, .08, .05], '#c9622a'), (i - 1.5) * .07, .24, .02).rotation.z = (i - 1.5) * -.3; } },
      { id: 'mighty', name: 'Mighty Mum', role: 'Parent', tone: 3, outfit: '#e63946', cape: '#3d7dff', boots: '#3d7dff', gloves: '#3d7dff', belt: '#ffcf3a', emblem: '#ffcf3a', mask: '#5a1220', hair: '#5a3a22', hairFn: (h, b) => { put(h, b([.27, .18, .27], '#5a3a22'), 0, .08, -.03); for (const s of [-1, 1]) put(h, b([.08, .2, .08], '#5a3a22'), s * .2, -.1, -.08); } },
      { id: 'supergran', name: 'Super Gran', role: 'Grandparent', tone: 0, outfit: '#47b84a', cape: '#9b6bff', boots: '#9b6bff', gloves: '#ffffff', belt: '#ffffff', emblem: '#ffcf3a', mask: '#1e4a26', hair: '#d9d6d0', hairFn: (h, b) => { put(h, b([.27, .15, .265], '#d9d6d0'), 0, .12, -.02); put(h, b([.1, .09, .1], '#d9d6d0'), 0, .22, -.15); } }
    ] },
    { id: 'festive', name: 'Festive friends', blurb: 'A snowman, a gingerbread friend, an elf, a reindeer and a penguin.', skinOpt: false, outfitLabel: 'Scarf / hat colour', build: festive, variants: [
      { id: 'snowy', name: 'Snowy', role: 'Snowman', body: '#f7f9fc', shoes: '#2b2b2b', eye: '#1d1a22', brow: '#2b2b2b', outfit: '#e63946', torso: [.36, .37, .26], extra: (J, b, M, o) => { const n = put(J.head, new THREE.Mesh(new THREE.ConeGeometry(.035, .16, 10), M('clay', '#ff8a1f')), 0, -.01, .3); n.rotation.x = Math.PI / 2; for (let i = 0; i < 3; i++) put(J.spine, b([.03, .03, .02], '#2b2b2b'), 0, .45 - i * .13, .235 - i * .01); scarf(J, b, o.outfit, M); put(J.head, cyl(.17, .17, .2, M('gloss', '#2b2b2b')), 0, .3, 0); put(J.head, cyl(.26, .26, .025, M('gloss', '#2b2b2b')), 0, .2, 0); put(J.head, cyl(.172, .172, .04, M('paint', o.outfit)), 0, .23, 0); }, hands: '#7a5236', sleeve: '#f7f9fc' },
      { id: 'ginger', name: 'Ginger', role: 'Gingerbread', body: '#c98a4b', shoes: '#c98a4b', outfit: '#47b84a', brow: '#ffffff', eye: '#2b1a10', extra: (J, b, M, o) => { const ice = M('paint', '#ffffff'); for (let i = 0; i < 3; i++) put(J.spine, shape([.03, .03, .02], M('gloss', [o.outfit, '#e63946', '#ffcf3a'][i]), { lump: 0 }), 0, .45 - i * .12, .225 - i * .005); for (const S of ['R', 'L']) { const t = torus(.07, .008, Math.PI, ice); t.position.set(0, -.22, 0); t.rotation.y = Math.PI / 2; J['el' + S].add(t); } const sm = torus(.06, .008, Math.PI, ice); sm.rotation.z = Math.PI; sm.position.set(0, -.12, .22); J.head.add(sm); } },
      { id: 'elf', name: 'Jingle', role: 'Elf', body: '#efc4a0', shoes: '#e63946', outfit: '#e63946', top: '#2e9e4f', legs: '#e63946', sleeve: '#2e9e4f', cuff: '#ffffff', brow: '#8a4b20', extra: (J, b, M, o) => { const hat = put(J.head, new THREE.Mesh(new THREE.ConeGeometry(.24, .5, 20), M('felt', '#2e9e4f')), 0, .36, -.05); hat.rotation.x = -.3; hat.castShadow = true; put(J.head, cyl(.25, .25, .05, M('felt', o.outfit)), 0, .14, -.01); put(J.head, shape([.04, .04, .04], M('gloss', '#ffcf3a'), { lump: 0 }), 0, .56, -.22); for (const s of [-1, 1]) { const e = put(J.head, new THREE.Mesh(new THREE.ConeGeometry(.04, .14, 10), M('clay', '#efc4a0')), s * .27, .04, -.02); e.rotation.z = s * -1.3; } decal(J.torso, M('gloss', '#2b2b2b'), { band: true, y: -.22, h: .05 }); } },
      { id: 'rudy', name: 'Rudy', role: 'Reindeer', kind: 'felt', body: '#8a5a3a', shoes: '#3a2416', outfit: '#e63946', cheek: false, extra: (J, b, M, o) => { put(J.head, b([.11, .08, .07], '#c9a27e'), 0, -.07, .2); put(J.head, shape([.045, .045, .045], M('gloss', '#e8282b'), { lump: 0 }), 0, -.03, .28); const ant = M('vinyl', '#d9b98a'); for (const s of [-1, 1]) { const a = put(J.head, cyl(.015, .02, .26, ant), s * .14, .3, -.04); a.rotation.z = s * -.4; for (const y of [.02, .08]) { const t = cyl(.01, .012, .1, ant); t.position.set(s * .04, y, 0); t.rotation.z = s * -.9; a.add(t); } } scarf(J, b, o.outfit, M); } },
      { id: 'penguin', name: 'Waddles', role: 'Penguin', body: '#2b2f3a', shoes: '#ff9a2e', outfit: '#e63946', brow: '#000000', cheek: false, top: '#2b2f3a', eye: '#000000', extra: (J, b, M, o) => { decal(J.torso, M('clay', '#ffffff'), { cy: -.03, rx: .2, ry: .28 }); decal(J.headMesh, M('clay', '#ffffff'), { cy: -.03, rx: .17, ry: .15 }); const bk = put(J.head, new THREE.Mesh(new THREE.ConeGeometry(.04, .1, 10), M('gloss', '#ff9a2e')), 0, -.05, .29); bk.rotation.x = Math.PI / 2; const hat = put(J.head, new THREE.Mesh(new THREE.ConeGeometry(.2, .36, 20), M('felt', o.outfit)), .04, .3, -.03); hat.rotation.z = -.35; put(J.head, cyl(.21, .21, .05, M('felt', '#ffffff')), 0, .15, 0); put(J.head, shape([.05, .05, .05], M('felt', '#ffffff'), { lump: 0 }), .14, .44, -.03); } }
    ] },
    { id: 'dino', name: 'Toy dinosaurs', blurb: 'Shiny toy dinosaurs: a T-rex, a triceratops, a stegosaurus and friends.', skinOpt: false, outfitLabel: 'Plates / frill colour', build: dino, variants: [
      { id: 'rex', name: 'Rex', role: 'T-rex', skin: '#5fae4a', belly: '#d9e8a3', outfit: '#ff9a2e', teeth: true, spots: true },
      { id: 'tri', name: 'Trixie', role: 'Triceratops', skin: '#ff9a6b', belly: '#ffe0c4', outfit: '#9b6bff', frill: true },
      { id: 'steg', name: 'Steggy', role: 'Stegosaurus', skin: '#4fa3d9', belly: '#cfeaff', outfit: '#ffcf3a', plates: true },
      { id: 'bron', name: 'Bronty', role: 'Brontosaurus', skin: '#b48cff', belly: '#efe3ff', outfit: '#ff7eb6', spots: true },
      { id: 'ptera', name: 'Swoop', role: 'Pterodactyl', skin: '#e6b84a', belly: '#fff0c4', outfit: '#e63946', crest: true, wings: true }
    ] }
  ,{ id: 'helpers', name: 'People who help us', skinOpt: true, outfitLabel: 'Uniform colour', build: festive, variants: [
      { id: 'firefighter', name: 'Sam', role: 'Firefighter', tone: 2, outfit: '#2b3550', outfitTop: true, shoes: '#1e1e22', shoeKind: 'gloss', brow: '#3a2416', cuff: '#ffd23a',
        hairFn: (h, b) => put(h, b([.265, .13, .26], '#3a2416'), 0, .14, -.03),
        extra: (J, b, M, o) => { domeHat(J.head, M, '#f4f1ea', 'gloss', { r: [.285, .2, .29], y: .1 }); put(J.head, shape([.06, .05, .02], M('gloss', '#e63946'), { lump: 0 }), 0, .2, .26); for (const y of [-.2, -.05]) decal(J.torso, M('gloss', '#ffd23a'), { band: true, y, h: .04 }); decal(J.torso, M('gloss', '#d9e0e6'), { band: true, y: -.125, h: .02 }); } },
      { id: 'doctor', name: 'Ali', role: 'Doctor', tone: 3, outfit: '#5aa9e6', outfitTop: true, shoes: '#f4f1ea', brow: '#1d140e',
        hairFn: (h, b) => { put(h, b([.27, .17, .265], '#1d140e'), 0, .1, -.03); put(h, b([.1, .1, .1], '#1d140e'), 0, .18, -.17); },
        extra: (J, b, M) => { const g = M('gloss', '#3a3f4a'); const t = put(J.spine, torus(.15, .012, 0, g), 0, .56, .02); t.rotation.x = Math.PI / 2 - .25; for (const s of [-1, 1]) { const l = put(J.spine, cyl(.01, .01, .2, g), s * .07, .44, .2); l.rotation.z = s * .1; } put(J.spine, cyl(.035, .035, .02, M('metal', '#c9d0dc')), 0, .33, .235, Math.PI / 2); decal(J.torso, M('gloss', '#ffffff'), { cx: .15, cy: .1, rx: .05, ry: .035 }); } },
      { id: 'chef', name: 'Rosa', role: 'Chef', tone: 1, outfit: '#ffffff', outfitTop: true, legs: '#2b2b2b', shoes: '#2b2b2b', brow: '#8a4b20',
        hairFn: (h, b) => { for (const s of [-1, 1]) put(h, b([.07, .12, .1], '#8a4b20'), s * .22, .03, -.05); },
        extra: (J, b, M, o) => { const w = M('felt', '#ffffff'); put(J.head, cyl(.22, .2, .2, w), 0, .3, -.02); put(J.head, shape([.27, .13, .27], w, { lump: .05 }), 0, .43, -.02); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) decal(J.torso, M('gloss', '#c9c4bb'), { cx: s * .07, cy: .15 - i * .1, rx: .02, ry: .02 }); decal(J.torso, M('felt', '#e63946'), { band: true, y: .3, h: .05 }); decal(J.torso, M('felt', '#f2ede4'), { cy: -.18, rx: .2, ry: .14 }); } },
      { id: 'builder', name: 'Kit', role: 'Builder', tone: 4, outfit: '#ff8a1f', outfitTop: true, legs: '#3d5a8a', shoes: '#7a4a24', brow: '#1d140e', outfitSleeve: true,
        extra: (J, b, M) => { domeHat(J.head, M, '#ffd23a', 'gloss', { r: [.28, .17, .28], y: .12 }); put(J.head, shape([.03, .17, .2], M('gloss', '#ffd23a'), { lump: 0 }), 0, .2, -.02); for (const y of [-.12, .05]) decal(J.torso, M('gloss', '#d9e0e6'), { band: true, y, h: .035 }); } },
      { id: 'police', name: 'Lee', role: 'Police officer', tone: 0, outfit: '#1e2a44', outfitTop: true, shoes: '#111111', shoeKind: 'gloss', brow: '#6b4a2a',
        hairFn: (h, b) => put(h, b([.265, .12, .26], '#6b4a2a'), 0, .14, -.04),
        extra: (J, b, M) => { const n = M('felt', '#1e2a44'); put(J.head, cyl(.25, .23, .1, n), 0, .2, -.01, -.1); put(J.head, cyl(.255, .255, .045, M('paint', '#ffffff')), 0, .17, -.01, -.1); put(J.head, shape([.16, .02, .1], M('gloss', '#111111'), { lump: 0 }), 0, .14, .2); put(J.head, shape([.03, .035, .01], M('metal', '#e6c34a'), { lump: 0 }), 0, .22, .25); for (const x of [-.13, .13]) decal(J.torso, M('gloss', '#d7f22a'), { cx: x, cy: -.02, rx: .1, ry: .27 }); for (const x of [-.13, .13]) decal(J.torso, M('gloss', '#d9e0e6'), { cx: x, cy: -.12, rx: .1, ry: .02, lift: .01 }); } }
    ] },
    { id: 'tales', name: 'Fairy tales', skinOpt: true, outfitLabel: 'Outfit colour', build: festive, variants: [
      { id: 'knight', name: 'Percy', role: 'Knight', tone: 1, outfit: '#3d7dff', clothKind: 'metal', top: '#c9d0dc', legs: '#c9d0dc', shoes: '#8a929e', shoeKind: 'metal', brow: '#5a3a22', hands: '#9aa3b2', handKind: 'metal',
        extra: (J, b, M, o) => { const st = M('metal', '#c9d0dc'); put(J.head, shape([.285, .2, .285], st, { lump: 0 }), 0, .1, -.015); put(J.head, cyl(.29, .29, .03, st, 28), 0, .05, -.01); const pl = put(J.head, cone(.05, .2, M('felt', o.outfit)), 0, .34, -.05); pl.rotation.x = -.4; decal(J.torso, M('felt', o.outfit), { cy: -.04, rx: .2, ry: .3 }); decal(J.torso, M('gloss', '#ffd23a'), { cy: 0, rx: .03, ry: .14 }); decal(J.torso, M('gloss', '#ffd23a'), { cy: .05, rx: .1, ry: .03 }); } },
      { id: 'royal', name: 'Isla', role: 'Princess', tone: 3, outfit: '#ff7eb6', outfitTop: true, skirt: [.38, .3, .3], shoes: '#ffd23a', shoeKind: 'gloss', tights: '#ffffff', brow: '#2b1a10',
        hairFn: (h, b) => { put(h, b([.275, .18, .27], '#2b1a10'), 0, .1, -.03); put(h, b([.22, .3, .1], '#2b1a10'), 0, -.12, -.17); },
        extra: (J, b, M) => { const g = M('gloss', '#ffd23a'); put(J.head, cyl(.17, .17, .05, g, 24), 0, .27, -.01); for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; put(J.head, cone(.025, .07, g, 8), Math.sin(a) * .16, .33, Math.cos(a) * .16 - .01); } put(J.head, shape([.025, .025, .015], M('gloss', '#e63946'), { lump: 0 }), 0, .28, .17); } },
      { id: 'wizard', name: 'Merlo', role: 'Wizard', tone: 0, outfit: '#4b3c9e', outfitTop: true, skirt: [.33, .48, .27], skirtY: -.38, skirtEgg: .2, shoes: '#3a2a1a', brow: '#e8e4dc',
        extra: (J, b, M, o) => { const hm = M('felt', o.outfit); const hat = put(J.head, cone(.27, .55, hm, 24), 0, .42, -.03); hat.rotation.x = -.12; put(J.head, cyl(.36, .36, .03, hm, 28), 0, .17, -.01, -.1); for (const [x, y, z] of [[.1, .38, .17], [-.08, .5, .11], [.03, .6, .06]]) put(J.head, shape([.025, .025, .01], M('gloss', '#ffd23a'), { lump: 0 }), x, y, z); const w = '#eeeae2'; put(J.head, b([.16, .14, .08], w), 0, -.17, .16); put(J.spine, b([.12, .15, .06], w), 0, .52, .2); for (const s of [-1, 1]) put(J.head, b([.06, .1, .07], w), s * .22, .0, -.05); } },
      { id: 'fairy', name: 'Fern', role: 'Fairy', tone: 2, outfit: '#7be08a', outfitTop: true, skirt: [.4, .14, .32], skirtY: -.02, skirtEgg: .1, shoes: '#ff7eb6', tights: '#ffffff', brow: '#e0a832',
        hairFn: (h, b) => { put(h, b([.27, .16, .265], '#e0a832'), 0, .11, -.02); put(h, b([.11, .1, .11], '#e0a832'), 0, .25, -.08); },
        extra: (J, b, M) => { wingsOn(J, M, '#cdeeff'); for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; put(J.head, shape([.03, .03, .015], M('felt', '#ff7eb6'), { lump: 0 }), .16 + Math.cos(a) * .03, .22 + Math.sin(a) * .03, .12); } put(J.head, shape([.02, .02, .02], M('gloss', '#ffd23a'), { lump: 0 }), .16, .22, .13); } },
      { id: 'pirate', name: 'Captain Rae', role: 'Pirate', tone: 5, outfit: '#e63946', legs: '#3a3f4a', top: '#f4f1ea', shoes: '#2b1a10', shoeKind: 'gloss', brow: '#1d140e', sleeve: '#f4f1ea',
        extra: (J, b, M, o) => { const bl = M('felt', '#1e1b2e'); const hat = put(J.head, shape([.36, .12, .2], bl, { lump: .02 }), 0, .22, -.02); hat.rotation.x = -.1; put(J.head, shape([.25, .1, .24], bl, { lump: .02 }), 0, .28, -.03); put(J.head, shape([.05, .04, .015], M('paint', '#ffffff'), { lump: 0 }), 0, .27, .19); put(J.head, b([.28, .06, .27], o.outfit, null, 'felt'), 0, .14, 0); for (let i = 0; i < 3; i++) decal(J.torso, M('felt', o.outfit), { band: true, y: -.18 + i * .12, h: .05 }); put(J.spine, cyl(.33, .33, .05, M('felt', '#2b1a10')), 0, .03, 0).scale.z = .72; put(J.spine, shape([.04, .04, .02], M('gloss', '#ffd23a'), { lump: 0 }), 0, .03, .245); } }
    ] },
    { id: 'fruit', name: 'Fruit and veg', skinOpt: false, outfitLabel: 'Shoe colour', build: fruit, variants: [
      { id: 'apple', name: 'Crunch', role: 'Apple', body: '#e8323c', outfit: '#47b84a', egg: [.42, .72, .32], eggTaper: .02, extra: (J, b, M) => { put(J.head, b([.025, .08, .025], '#6b4423'), 0, .32, -.02); const l = put(J.head, b([.08, .02, .045], '#47b84a'), .07, .36, -.02); l.rotation.z = .5; } },
      { id: 'banana', name: 'Nana', role: 'Banana', body: '#ffd84d', outfit: '#3d7dff', egg: [.3, .84, .25], eggTaper: .18, extra: (J, b, M) => { put(J.head, b([.04, .07, .04], '#6b4423'), 0, .33, -.02); for (const y of [-.3, -.05]) decal(J.torso, M('clay', '#e8bf2c'), { band: true, y, h: .02 }); } },
      { id: 'carrot', name: 'Carrie', role: 'Carrot', body: '#ff8a1f', outfit: '#7b3fbf', egg: [.36, .8, .27], eggTaper: -.28, extra: (J, b, M) => { for (let i = -2; i <= 2; i++) { const f = put(J.head, b([.025, .13, .03], '#47b84a'), i * .045, .38, -.02); f.rotation.z = i * -.3; } for (const y of [-.45, -.25, -.05, .12]) decal(J.torso, M('clay', '#e07114'), { band: true, y, h: .012 }); } },
      { id: 'berry', name: 'Berry', role: 'Strawberry', body: '#e8283c', outfit: '#ffcf3a', egg: [.4, .74, .3], eggTaper: -.18, extra: (J, b, M) => { for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; const l = put(J.head, b([.09, .02, .04], '#3fa34d'), Math.cos(a) * .1, .3, Math.sin(a) * .1 - .02); l.rotation.y = -a; } put(J.head, b([.02, .06, .02], '#3fa34d'), 0, .35, -.02); for (const [x, y] of [[-.2, -.2], [.2, -.22], [-.12, -.38], [.1, -.4], [0, -.52], [-.24, -.05], [.25, -.04], [.15, .05], [-.15, .06], [0, -.27]]) decal(J.torso, M('gloss', '#ffe46e'), { cx: x, cy: y, rx: .012, ry: .02 }); } },
      { id: 'broccoli', name: 'Brock', role: 'Broccoli', body: '#9bd36a', outfit: '#e63946', egg: [.32, .72, .25], eggTaper: .05, extra: (J, b, M) => { for (const [x, y, z, r] of [[0, .3, 0, .14], [-.15, .24, .02, .11], [.15, .24, .02, .11], [-.08, .36, -.06, .1], [.09, .35, -.07, .1], [0, .24, -.14, .12], [-.2, .15, -.06, .09], [.2, .15, -.06, .09]]) put(J.head, b([r, r * .9, r], '#3c8c3a', { lump: .12 }), x, y, z); } }
    ] },
    { id: 'bugs', name: 'Garden bugs', skinOpt: false, outfitLabel: 'Wings / shell colour', build: festive, variants: [
      { id: 'bee', name: 'Bumble', role: 'Bee', body: '#ffcf3a', outfit: '#d6f0ff', legs: '#2b2b2b', shoes: '#2b2b2b', sleeve: '#2b2b2b', brow: '#2b2b2b', extra: (J, b, M, o) => { for (const y of [-.2, -.04, .12]) decal(J.torso, M('clay', '#2b2b2b'), { band: true, y, h: .06 }); wingsOn(J, M, o.outfit); antennae(J.head, M, '#2b2b2b'); } },
      { id: 'ladybird', name: 'Dotty', role: 'Ladybird', body: '#e63946', outfit: '#e63946', legs: '#2b2b2b', shoes: '#2b2b2b', sleeve: '#2b2b2b', brow: '#2b2b2b', cheekCol: '#ffb3c1', extra: (J, b, M, o) => { decal(J.torso, M('gloss', o.outfit), { back: true, cy: 0, rx: .3, ry: .34, lift: .01 }); decal(J.torso, M('gloss', '#1e1b2e'), { back: true, cy: 0, rx: .012, ry: .34, lift: .014 }); for (const [x, y, r] of [[-.15, .15, .05], [.15, .15, .05], [-.18, -.08, .055], [.18, -.08, .055], [-.08, -.25, .04], [.08, -.25, .04]]) decal(J.torso, M('gloss', '#1e1b2e'), { back: true, cx: x, cy: y, rx: r, ry: r, lift: .016 }); for (const [x, y] of [[-.22, .1], [.22, .1], [-.2, -.15], [.2, -.15]]) decal(J.torso, M('clay', '#1e1b2e'), { cx: x, cy: y, rx: .04, ry: .04 }); put(J.head, shape([.27, .12, .26], M('clay', '#1e1b2e'), { lump: .02 }), 0, .14, -.03); antennae(J.head, M, '#1e1b2e'); } },
      { id: 'caterpillar', name: 'Munch', role: 'Caterpillar', body: '#7bd45a', outfit: '#ff9a2e', legs: '#7bd45a', shoes: '#4e9e3a', extra: (J, b, M, o) => { for (let i = 0; i < 6; i++) decal(J.torso, M('clay', '#5ab83e'), { band: true, y: -.3 + i * .11, h: .025 }); for (const [x, y] of [[-.22, .12], [.22, .12], [-.24, -.1], [.24, -.1]]) decal(J.torso, M('gloss', o.outfit), { cx: x, cy: y, rx: .03, ry: .03 }); antennae(J.head, M, '#4e9e3a', o.outfit); } },
      { id: 'butterfly', name: 'Flutter', role: 'Butterfly', body: '#9b6bff', outfit: '#ff7eb6', legs: '#5a3fa0', shoes: '#3a2a6a', brow: '#3a2a6a', extra: (J, b, M, o) => { wingsOn(J, M, o.outfit, { big: true, spot: '#ffd84d' }); antennae(J.head, M, '#3a2a6a', '#ffd84d'); } },
      { id: 'snail', name: 'Shelly', role: 'Snail', body: '#d9b98a', outfit: '#b0703c', legs: '#d9b98a', shoes: '#c4a374', brow: '#8a6a44', extra: (J, b, M, o) => { const sh = put(J.spine, shape([.3, .32, .2], M('clay', o.outfit), { lump: .03 }), 0, .32, -.32); for (const r of [.22, .14, .07]) { const t = torus(r, .025, 0, M('clay', shade(o.outfit, .75))); t.position.set(0, 0, -.19 + r * .25); sh.add(t); } for (const s of [-1, 1]) { const st = put(J.head, cyl(.02, .02, .16, M('clay', '#d9b98a')), s * .07, .3, 0); st.rotation.z = s * -.25; put(st, shape([.035, .035, .035], M('clay', '#d9b98a'), { lump: 0 }), 0, .09, 0); } } }
    ] },
    { id: 'sea', name: 'Sea friends', skinOpt: false, outfitLabel: 'Hat colour', build: festive, variants: [
      { id: 'octopus', name: 'Inky', role: 'Octopus', body: '#b06ad9', outfit: '#3d7dff', legs: '#b06ad9', shoes: '#9a52c4', brow: '#6a3a8a', head: [.29, .28, .26], extra: (J, b, M, o) => { for (let i = 0; i < 4; i++) { const a = (i / 4 - .375) * Math.PI * 1.2; const t = put(J.hips, b([.06, .3, .06], '#b06ad9', { egg: .5 }), Math.sin(a) * .22, -.35, -.12 + Math.cos(a) * .02); t.rotation.z = Math.sin(a) * .5; t.rotation.x = .25; } for (const [x, y] of [[-.1, -.1], [.1, -.1], [-.1, -.22], [.1, -.22], [0, -.16]]) decal(J.torso, M('clay', '#e7c3f5'), { cx: x, cy: y, rx: .03, ry: .03 }); sailorHat(J.head, M, o.outfit); } },
      { id: 'shark', name: 'Finn', role: 'Shark', body: '#7f9bb3', outfit: '#e63946', legs: '#7f9bb3', shoes: '#5f7b93', brow: '#4a6075', cheek: false, extra: (J, b, M, o) => { decal(J.torso, M('clay', '#eef3f7'), { cy: -.06, rx: .2, ry: .27 }); decal(J.headMesh, M('clay', '#eef3f7'), { cy: -.12, rx: .16, ry: .08 }); const f = put(J.spine, cone(.1, .26, M('clay', '#7f9bb3'), 4), 0, .5, -.22); f.rotation.x = -.6; f.scale.x = .3; for (let i = -2; i <= 2; i++) { const t = put(J.head, cone(.012, .03, M('paint', '#ffffff'), 6), i * .028, -.085, .24); t.rotation.x = Math.PI; } for (const s of [-1, 1]) for (let i = 0; i < 3; i++) put(J.head, shape([.006, .035, .006], M('clay', '#4a6075'), { lump: 0 }), s * (.22 + i * .02), -.03, .06 - i * .02); sailorHat(J.head, M, o.outfit); } },
      { id: 'whale', name: 'Splash', role: 'Whale', body: '#3d7dd6', outfit: '#ffcf3a', legs: '#3d7dd6', shoes: '#2d5fa8', brow: '#1e3f73', torso: [.34, .37, .25], extra: (J, b, M, o) => { decal(J.torso, M('clay', '#cfe4ff'), { cy: -.08, rx: .22, ry: .26 }); for (let i = -1; i <= 1; i++) decal(J.torso, M('clay', '#a9cbf5'), { cx: i * .07, cy: -.08, rx: .012, ry: .22, lift: .009 }); for (const [x, r] of [[0, 0], [-.05, .5], [.05, -.5]]) { const sp = put(J.head, cone(.025, .16, M('gloss', '#a6e3ff')), x, .35, -.04); sp.rotation.z = r; } } },
      { id: 'crab', name: 'Pinch', role: 'Crab', body: '#e8553c', outfit: '#1fb5a6', legs: '#e8553c', shoes: '#c9412b', brow: '#8a2a1a', extra: (J, b, M, o) => { for (const s of [-1, 1]) { for (let i = 0; i < 3; i++) { const l = put(J.hips, cyl(.022, .018, .22, M('clay', '#e8553c')), s * .3, .02 - i * .05, .05 - i * .08); l.rotation.z = s * 1.1; } const st = put(J.head, cyl(.018, .018, .1, M('clay', '#e8553c')), s * .1, .27, .05); put(st, shape([.035, .035, .035], M('clay', '#e8553c'), { lump: 0 }), 0, .06, 0); } decal(J.torso, M('clay', '#ffc2a6'), { cy: -.08, rx: .18, ry: .2 }); sailorHat(J.head, M, o.outfit); } },
      { id: 'turtle', name: 'Myrtle', role: 'Turtle', body: '#7cc96a', outfit: '#ff7eb6', legs: '#7cc96a', shoes: '#5aa84a', brow: '#3e7a32', extra: (J, b, M, o) => { const sh = put(J.spine, shape([.36, .4, .16], M('clay', '#5b8a3c'), { lump: .02 }), 0, .27, -.2); for (const [x, y] of [[0, .12], [0, -.12], [-.16, 0], [.16, 0], [-.13, .22], [.13, .22], [-.13, -.22], [.13, -.22], [0, 0]]) { const p = shape([.07, .07, .02], M('clay', '#86b35a'), { lump: 0 }); p.position.set(x, y, -.15); p.scale.z = -1; sh.add(p); } decal(J.torso, M('clay', '#f0dc8a'), { cy: -.04, rx: .2, ry: .28 }); for (const y of [-.15, 0, .15]) decal(J.torso, M('clay', '#d4bd66'), { cy: y, rx: .2, ry: .006, lift: .009 }); sailorHat(J.head, M, o.outfit); } }
    ] }
  ];
  function scarf(J, b, col, M) {
    if (J.head.userData.pebble) { const m = M('clay', col); decal(J.torso, m, { band: true, y: .19, h: .07, lift: .012 }); decal(J.torso, m, { cx: .11, cy: .05, rx: .045, ry: .1, lift: .014 }); return; }
    const s = put(J.spine, b([.16, .06, .14], col, { lump: .03 }), 0, .6, 0); const t = put(J.spine, b([.05, .14, .03], col, { lump: .03 }), .09, .46, .2); t.rotation.z = .2; return s; }

  /* Build a character. sel = {type, variant, tone (0-5 or null for default), outfit (hex or null)} */
  function build(sel) {
    const T = TYPES.find(t => t.id === sel.type) || TYPES[0];
    const v = T.variants.find(x => x.id === sel.variant) || T.variants[0];
    const M = makeMats();
    let skin;
    if (T.skinOpt === true) skin = TONES[sel.tone != null ? sel.tone : v.tone];
    else if (T.skinOpt === 'fur') skin = sel.tone != null ? shade(v.fur, [1.35, 1.2, 1.05, .9, .75, .6][sel.tone]) : v.fur;
    const opt = { skin, outfit: sel.outfit || v.outfit };
    const r = T.build(v, opt, M);
    r.type = T; r.variant = v;
    return r;
  }
  const api = { TYPES, TONES, OUTFITS, build, shade, textures };
  G.CHARS = api;
})(typeof window !== 'undefined' ? window : global);
