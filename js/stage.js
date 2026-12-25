/* Sign Pals – the 3D stage: renderer, backgrounds, camera views and sign playback. */
(function (G) {
  'use strict';
  const SK = G.SK, D = Math.PI / 180;
  const BGS = [
    { id: 'studio', name: 'Sky studio', css: 'radial-gradient(120% 90% at 50% 20%,#dff1ff,#9fd2ff)', base: '#e2a56b', light: 1 },
    { id: 'meadow', name: 'Meadow', css: 'linear-gradient(#bfe6ff 0%,#e6f7ff 55%,#9ed67a 56%,#6fbf57 100%)', base: '#7cc46b', light: 1 },
    { id: 'seaside', name: 'Seaside', css: 'linear-gradient(#9fdcff 0%,#d8f2ff 45%,#4fb3d9 46%,#3aa0cc 60%,#f3dc9f 61%,#e9c97f 100%)', base: '#f1d08b', light: 1.05 },
    { id: 'sunset', name: 'Sunset', css: 'linear-gradient(#ffb36b 0%,#ff8a8a 45%,#b77bd9 100%)', base: '#d98c6b', light: .95 },
    { id: 'night', name: 'Starry night', css: 'radial-gradient(1.5px 1.5px at 20% 30%,#fff 50%,transparent 51%),radial-gradient(1.5px 1.5px at 70% 18%,#fff 50%,transparent 51%),radial-gradient(2px 2px at 85% 45%,#fff 50%,transparent 51%),radial-gradient(1.5px 1.5px at 40% 12%,#fff 50%,transparent 51%),radial-gradient(1.5px 1.5px at 10% 60%,#fff 50%,transparent 51%),radial-gradient(60px 60px at 82% 20%,#fff6c9 40%,transparent 42%),linear-gradient(#141a3a,#2b2f63)', base: '#4a4f86', light: .8 },
    { id: 'classroom', name: 'Classroom', css: 'linear-gradient(#fff3cf 0%,#ffe9b0 62%,#c89a6a 63%,#b5875a 100%)', base: '#c89a6a', light: 1 },
    { id: 'candy', name: 'Candy stripes', css: 'repeating-linear-gradient(135deg,#ffd6e8 0 26px,#fff0f7 26px 52px)', base: '#ff9cc7', light: 1 },
    { id: 'plain', name: 'Plain light', css: '#f3f1ec', base: '#d9d4ca', light: 1 },
    { id: 'plaindark', name: 'Plain dark', css: '#22252f', base: '#3a3f52', light: .85 }
  ];
  const CHEER = { keys: [
    { d: 300, h: 60, p: { R: { fwd: 160, side: 40, twist: 0, elbow: 10, fore: 0, wb: 0, ws: 0, hand: 'open' }, L: { fwd: 160, side: 40, twist: 0, elbow: 10, fore: 0, wb: 0, ws: 0, hand: 'open' }, face: { smile: 1, brow: .8, open: .6 }, body: { hop: .14 } } },
    { d: 220, h: 40, p: { R: { fwd: 150, side: 50, twist: 0, elbow: 25, fore: 0, wb: 0, ws: 15, hand: 'open' }, L: { fwd: 150, side: 50, twist: 0, elbow: 25, fore: 0, wb: 0, ws: 15, hand: 'open' }, face: { smile: 1, brow: .8, open: .3 }, body: { hop: 0 } } },
    { d: 220, h: 60, p: { R: { fwd: 160, side: 40, twist: 0, elbow: 10, fore: 0, wb: 0, ws: -10, hand: 'open' }, L: { fwd: 160, side: 40, twist: 0, elbow: 10, fore: 0, wb: 0, ws: -10, hand: 'open' }, face: { smile: 1, brow: .8, open: .6 }, body: { hop: .14 } } },
    { d: 250, h: 200, p: { R: { fwd: 150, side: 50, twist: 0, elbow: 25, fore: 0, wb: 0, ws: 0, hand: 'open' }, L: { fwd: 150, side: 50, twist: 0, elbow: 25, fore: 0, wb: 0, ws: 0, hand: 'open' }, face: { smile: 1, brow: .6, open: .2 }, body: { hop: 0 } } }
  ] };
  const OOPS = { keys: [
    { d: 350, h: 500, p: { R: { fwd: 20, side: 30, twist: -30, elbow: 80, fore: 70, wb: -10, ws: 0, hand: 'flatT' }, L: { fwd: 20, side: 30, twist: -30, elbow: 80, fore: 70, wb: -10, ws: 0, hand: 'flatT' }, head: { nod: 0, turn: 0, tilt: 14 }, face: { smile: -.3, brow: 1, open: .2 } } }
  ] };

  function create(canvas, host) {
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(G.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 1, .1, 50);
    const hemi = new THREE.HemisphereLight('#fff3e2', '#7f8fb8', .62); scene.add(hemi);
    const key = new THREE.DirectionalLight('#fff8f0', .8); key.position.set(2.2, 4, 3.6); key.castShadow = true; key.shadow.mapSize.set(1024, 1024);
    const sc = key.shadow.camera; sc.left = sc.bottom = -2.2; sc.right = sc.top = 2.2; sc.near = 1; sc.far = 12; key.shadow.radius = 4; key.shadow.bias = -.0008; scene.add(key);
    const rim = new THREE.DirectionalLight('#d7e8ff', .4); rim.position.set(-3, 2.5, -2.5); scene.add(rim);
    const world = new THREE.Group(); scene.add(world);
    const baseMat = new THREE.MeshStandardMaterial({ color: '#e2a56b', roughness: .85 });
    const base = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.7, .1, 48), baseMat); base.position.y = -.05; base.receiveShadow = true; base.scale.z = .72; world.add(base);
    const S = { clay: false, mirror: false, view: 'front', yaw: 0, speed: 1, loop: false, gap: 700, extraYaw: 0 };
    let rig = null, current = null, pStart = 0, still = null, needs = true, stepIdx = -1, running = true, onEnd = null, onKeyIdx = null, seed = 1;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

    function dispose(obj) { obj.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) { const m = Array.isArray(o.material) ? o.material : [o.material]; m.forEach(x => x.dispose && x.dispose()); } }); }
    function setCharacter(sel) { if (rig) { world.remove(rig.root); dispose(rig.root); } rig = G.CHARS.build(sel); world.add(rig.root); needs = true; return rig; }
    function setBackground(id) { const b = BGS.find(x => x.id === id) || BGS[0]; host.style.background = b.css; baseMat.color.set(b.base); hemi.intensity = .62 * b.light; key.intensity = .8 * b.light; needs = true; return b; }
    function layout() {
      const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return;
      renderer.setSize(w, h, false); camera.aspect = w / h;
      const whole = S.view === 'whole', t = Math.tan(15 * D);
      const hw = whole ? .75 : .74, hh = whole ? 1.18 : .74, ty = whole ? 1.05 : 1.5;
      const d = Math.max(hh / t, hw / (t * camera.aspect)) + .6;
      camera.position.set(0, ty + (whole ? .15 : .1), d); camera.lookAt(0, ty, 0); camera.updateProjectionMatrix(); needs = true;
    }
    const ro = new ResizeObserver(layout); ro.observe(host);
    function viewYaw(v) { return { front: 0, angle: -35, side: -75, whole: 0 }[v] || 0; }
    function set(o) { Object.assign(S, o); if ('view' in o) { S.yaw = viewYaw(S.view); layout(); } needs = true; }
    function play(sign, opts) {
      opts = opts || {}; current = sign; still = null; onEnd = opts.onEnd || null; onKeyIdx = opts.onKey || null;
      if (opts.loop != null) S.loop = opts.loop; pStart = performance.now(); needs = true;
    }
    function stop() { current = null; onEnd = null; needs = true; }
    function pose(p) { still = p ? SK.resolve(p) : null; current = null; needs = true; }
    const playing = () => !!current;
    function cheer(cb) { play(CHEER, { loop: false, onEnd: cb }); }
    function oops(cb) { play(OOPS, { loop: false, onEnd: cb }); }

    let drag = null;
    canvas.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: S.yaw }; });
    G.addEventListener('pointermove', e => { if (!drag) return; S.yaw = Math.max(-170, Math.min(170, drag.y + (e.clientX - drag.x) * .5)); needs = true; });
    ['pointerup', 'pointercancel'].forEach(ev => G.addEventListener(ev, () => { drag = null; }));
    canvas.addEventListener('webglcontextrestored', () => { needs = true; }); // phones can drop the 3D view while the app is in the background

    function frame(now) {
      requestAnimationFrame(frame);
      if (!running || !rig || !host.isConnected || !host.clientWidth) return;
      const fps = S.clay ? 12 : 60, step = Math.floor(now / (1000 / fps));
      if (step === stepIdx && !needs) return;
      if (!S.clay && !current && !needs && !drag && Math.floor(now / 100) === Math.floor(stepIdx * (1000 / 60) / 100)) return;
      stepIdx = step; needs = false;
      const t = S.clay ? step * (1000 / 12) : now;
      let p;
      if (current) {
        let ms = (t - pStart) * S.speed; const T = SK.total(current);
        if (ms >= T) {
          if (S.loop && current !== CHEER && current !== OOPS) { if (ms >= T + S.gap * S.speed) { pStart = t; ms = 0; } p = SK.resolve({}); }
          else { const cb = onEnd; current = null; onEnd = null; p = still || SK.resolve({}); if (cb) setTimeout(cb, 0); }
        }
        if (current && !p) p = SK.sample(current, ms);
      } else p = still || SK.resolve({});
      SK.applyPose(rig.J, p, t);
      world.scale.x = S.mirror ? -1 : 1;
      rig.root.rotation.y = (S.yaw + S.extraYaw) * D * (S.mirror ? -1 : 1);
      seed = (S.clay ? step : 1) % 2147483646 + 1;
      rig.root.rotation.z = S.clay ? (rnd() - .5) * .006 : 0; rig.root.position.z = S.clay ? (rnd() - .5) * .004 : 0;
      renderer.render(scene, camera);
    }
    requestAnimationFrame(frame);
    document.addEventListener('visibilitychange', () => { running = !document.hidden; needs = true; });
    return { set, S, setCharacter, setBackground, play, stop, pose, playing, cheer, oops, layout, renderer, scene, camera, get rig() { return rig; }, refresh: () => { needs = true; } };
  }

  /* Small offscreen renderer for character thumbnails. */
  let thumbR = null;
  function thumbnail(sel, size) {
    size = size || 150;
    if (!thumbR) { thumbR = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); }
    thumbR.setSize(size, size, false); thumbR.setPixelRatio(1);
    const scene = new THREE.Scene(); scene.add(new THREE.HemisphereLight('#fff3e2', '#7f8fb8', .7)); const k = new THREE.DirectionalLight('#fff', .8); k.position.set(2, 4, 4); scene.add(k);
    const r = G.CHARS.build(sel); scene.add(r.root); SK.applyPose(r.J, SK.resolve({ R: { fwd: 35, side: 30, twist: 0, elbow: 120, fore: -60, wb: 0, ws: 0, hand: 'open' } }));
    const cam = new THREE.PerspectiveCamera(30, 1, .1, 20); cam.position.set(0, 1.75, 2.6); cam.lookAt(0, 1.62, 0);
    thumbR.render(scene, cam); const url = thumbR.domElement.toDataURL('image/png');
    r.root.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose && o.material.dispose(); });
    return url;
  }
  G.STAGE = { create, BGS, thumbnail, CHEER, OOPS };
})(window);
