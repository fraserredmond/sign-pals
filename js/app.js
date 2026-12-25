/* Sign Pals – the app: storage, settings, sign browser, word tracker, editor, character picker. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const clone = o => JSON.parse(JSON.stringify(o));
  const ICON = {
    tick: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    star: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8 6.6 19.7l1.1-6.1-4.5-4.2 6.1-.8z"/></svg>',
    pen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15l13-7.5z"/></svg>',
    lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="5" y="11" width="14" height="10" rx="2" fill="currentColor" fill-opacity=".15"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
    unlock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 7.5-2"/></svg>',
    speak: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>'
  };

  /* ================= storage ================= */
  const LS = 'signpals-v1';
  const DEF = {
    lang: 'uk', words: 'auto', theme: 'auto', bg: 'studio', char: { type: 'clay', variant: 'pip', tone: null, outfit: null },
    hand: 'right', speed: 1, loop: false, speak: true, voice: '', pics: true, big: false, sfx: true, showConf: true, reduce: false, view: 'front', listStyle: 'cards',
    game: { rounds: 8, choices: 3, pool: 'learning' }, pin: ''
  };
  function fresh() { const s = {}; return { v: 1, settings: clone(DEF), progress: { k: s.k || {}, u: s.u || {}, p: s.p || {}, n: s.n || {}, ver: s.ver || {}, custom: s.custom || [] }, edits: { uk: {}, asl: {}, personal: {} }, reviews: {}, stats: {}, stickers: [], favs: [], personal: null, updated: Date.now() }; }
  const okSet = p => !!(p && typeof p === 'object' && p.signs && typeof p.signs === 'object' && (p.base === 'uk' || p.base === 'asl'));
  function merge(d) {
    const f = fresh(); d = d && typeof d === 'object' ? d : {};
    const out = { v: 1, settings: Object.assign(clone(DEF), d.settings || {}), progress: Object.assign(f.progress, d.progress || {}), edits: Object.assign({ uk: {}, asl: {}, personal: {} }, d.edits || {}), personal: okSet(d.personal) ? (delete d.personal.name, d.personal) : null, reviews: d.reviews && typeof d.reviews === 'object' ? d.reviews : {}, stats: d.stats || {}, stickers: Array.isArray(d.stickers) ? d.stickers : [], favs: Array.isArray(d.favs) ? d.favs.filter(f => f && f.type && f.variant).slice(0, 4) : [], updated: d.updated || Date.now() };
    out.gamePlays = {}; if (d.gamePlays && typeof d.gamePlays === 'object') for (const [k, v] of Object.entries(d.gamePlays)) if (typeof v === 'number' && v > 0) out.gamePlays[k] = Math.floor(v);
    out.settings.char = Object.assign(clone(DEF.char), (d.settings || {}).char || {}); out.settings.game = Object.assign(clone(DEF.game), (d.settings || {}).game || {});
    for (const k of ['k', 'u', 'p', 'n', 'ver']) if (!out.progress[k] || typeof out.progress[k] !== 'object') out.progress[k] = {};
    if (!Array.isArray(out.progress.custom)) out.progress.custom = [];
    return out;
  }
  let D, blank = false; try { const t = localStorage.getItem(LS); blank = !t; D = merge(JSON.parse(t || 'null') || fresh()); } catch (e) { D = fresh(); blank = true; }
  let saveT = 0;
  function flush() { clearTimeout(saveT); saveT = 0; try { localStorage.setItem(LS, JSON.stringify(D)); } catch (e) { toast('Couldn’t save on this device – download a backup from Settings'); } if (window.SYNC) SYNC.changed(); }
  function save() { D.updated = Date.now(); clearTimeout(saveT); saveT = setTimeout(flush, 250); }
  /* save straight away when the app is closed or put in the background (only if something is waiting, so an old tab never overwrites newer data) */
  addEventListener('pagehide', () => { if (saveT) flush(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && saveT) flush(); });
  /* open in two tabs: pick up changes made in the other one */
  addEventListener('storage', e => { if (e.key !== LS || !e.newValue || saveT) return; try { D = merge(JSON.parse(e.newValue)); } catch (x) { return; } applyAll(); if ($('modal').hidden) refreshView(); });
  /* undo for anything that wipes a lot at once: const before = snap(); …change…; undoable(before, 'Stickers removed') */
  const snap = () => JSON.stringify(D);
  function undoable(before, msg, first) {
    toast(msg, () => { if (first) first(); const inSet = !$('modal').hidden && $('modalTitle').textContent === 'Settings'; D = merge(JSON.parse(before)); save(); if (inSet) closeModal(); applyAll(); refreshView(); if (inSet) openSettings(); toast('Undone'); });
  }
  const S = () => D.settings, P = () => D.progress;

  /* ================= words and signs ================= */
  const LEVEL = { '1': 'Level 1', '2': 'Level 2', '3': 'Level 3', '4': 'Level 4', '5': 'Level 5', '6': 'Level 6', '7': 'Level 7', '8': 'Level 8', 'A': 'Extra A', 'X': 'Extra B', 'O': 'Our own' };
  const LEVEL_SHORT = { '1': 'L1', '2': 'L2', '3': 'L3', '4': 'L4', '5': 'L5', '6': 'L6', '7': 'L7', '8': 'L8', 'A': 'A', 'X': 'B', 'O': 'Own' };
  const LORDER = ['1', '2', '3', '4', '5', '6', '7', '8', 'A', 'X', 'O'];
  const RANK = { '1': 1, '2': 2, 'A': 2.5, '3': 3, '4': 4, '5': 5, 'X': 5, '6': 6, '7': 7, '8': 8, 'O': 9 };
  const CAT = WORDS.CAT;
  function allWords() { return WORDS.WORDS.concat(P().custom.filter(c => c && c.id && CAT[c.cat]).map(c => ({ id: c.id, cat: c.cat, gb: c.label, us: c.label, pic: c.pic || '⭐', lv: 'O', need: false, own: true }))); }
  const byId = id => allWords().find(w => w.id === id);
  /* personal set: imported on this device (kept in this browser and in backups) */
  const PERS = () => D.personal;
  const LANG = () => S().lang === 'personal' && !PERS() ? 'uk' : S().lang;          // the set in use
  const BASE = () => LANG() === 'personal' ? PERS().base : LANG();                     // uk or asl underneath
  let mergedKey = null, merged = null;
  const usWords = () => S().words === 'us' || (S().words === 'auto' && BASE() === 'asl');
  const label = w => w ? (usWords() ? w.us : w.gb) : '';
  const nice = w => w && w.own ? label(w).replace(/\s*\([A-Za-z]\)\s*$/, '') : label(w); // "Sam (S)" shows as "Sam" on the stage and in games
  /* has this sign been checked for the personal set? 'changed' | 'same' | 'todo' (changed, but never compared with the source) | '' */
  let pcKey = null, pcMap = null;
  function pCheck(id) {
    const p = LANG() === 'personal' && PERS(); if (!p) return '';
    if (pcKey !== p) { pcKey = p; pcMap = new Map((p.checked || []).map(x => [x, 'same'])); for (const k in p.signs) { const b = k.split('@')[0], v = p.signs[k].unchecked ? 'todo' : 'changed'; if (pcMap.get(b) !== 'changed') pcMap.set(b, v); } }
    return pcMap.get(id) || '';
  }
  const pDone = id => { const c = pCheck(id); return c === 'changed' || c === 'same'; };
  function SET() {
    const C = window.SIGNS_COMPILED || {};
    if (LANG() !== 'personal') return C[LANG()] || {};
    const p = PERS(); if (mergedKey !== p) { mergedKey = p; merged = Object.assign({}, C[p.base] || {}, p.signs); }
    return merged;
  }
  /* other versions of a sign are stored as "id@2" etc. */
  function versionsOf(id) { const set = SET(), out = []; for (const k in set) if (k.startsWith(id + '@')) out.push({ v: k.slice(id.length), label: set[k].vlabel || 'Version ' + k.slice(id.length + 1) }); return out.length ? [{ v: '', label: 'Version 1' }].concat(out) : []; }
  /* a name word such as "Sam (S)" uses the fingerspelt letter */
  function letterFor(id) { const w = byId(id); if (!w || !w.own) return null; const m = w.gb.match(/\(([A-Za-z])\)\s*$/) || w.gb.match(/^\s*([A-Za-z])\s*$/); return m ? 'abc-' + m[1].toLowerCase() : null; }
  function signFor(id) {
    const lang = LANG(), ed = (D.edits[lang] || {})[id], set = SET(), v = P().ver[id];
    let base = (v && set[id + v]) || set[id];
    if (!base) { const l = letterFor(id); if (l) base = set[l]; }
    if (ed) return { keys: ed.keys, conf: base ? base.conf : 0, desc: ed.desc || (base ? base.desc : ''), note: base ? base.note : '', edited: true, custom: !base };
    if (base) return { keys: base.keys, conf: base.conf, desc: base.desc, note: base.note, edited: false };
    return null;
  }
  const hasSign = id => !!signFor(id);
  const CONFTXT = { 5: 'Very sure', 4: 'Fairly sure', 3: 'Probably right – details may differ', 2: 'Unsure – please check', 1: 'A guess – please check' };

  /* ================= helpers: toast, speech, sound, confetti ================= */
  let toastT = 0;
  function toast(t, undo) {
    const el = $('toast'); el.textContent = t; el.classList.toggle('act', !!undo);
    if (undo) { const b = document.createElement('button'); b.textContent = 'Undo'; b.onclick = () => { el.classList.remove('show'); undo(); }; el.appendChild(b); }
    el.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), undo ? 9000 : 2400);
  }
  function speak(text) {
    if (!S().speak || !('speechSynthesis' in window) || !text) return;
    try { speechSynthesis.cancel(); text = String(text).replace(/\s*\([^)]*\)\s*/g, ' ').replace(/\s*\/\s*/g, ' or ').trim(); const u = new SpeechSynthesisUtterance(text); u.lang = usWords() ? 'en-US' : 'en-GB'; u.rate = .9; const v = speechSynthesis.getVoices().find(v => v.name === S().voice) || speechSynthesis.getVoices().find(v => v.lang === u.lang); if (v) u.voice = v; speechSynthesis.speak(u); } catch (e) { }
  }
  let actx = null;
  function sfx(kind) {
    if (!S().sfx) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const t = actx.currentTime, notes = { ok: [660, 880, 1320], no: [300, 220], pop: [900], win: [523, 659, 784, 1047, 1319], tap: [520] }[kind] || [440];
      notes.forEach((f, i) => { const o = actx.createOscillator(), g = actx.createGain(); o.type = kind === 'no' ? 'triangle' : 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0, t + i * .09); g.gain.linearRampToValueAtTime(kind === 'pop' ? .25 : .18, t + i * .09 + .015); g.gain.exponentialRampToValueAtTime(.001, t + i * .09 + (kind === 'pop' ? .12 : .3)); o.connect(g).connect(actx.destination); o.start(t + i * .09); o.stop(t + i * .09 + .35); });
    } catch (e) { }
  }
  const conf = { parts: [], raf: 0 };
  function confetti(n, x, y) {
    if (S().reduce || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const cv = $('confetti'), W = cv.width = innerWidth, H = cv.height = innerHeight, ctx = cv.getContext('2d');
    const cols = ['#ffd84d', '#5b3df5', '#ff6f91', '#1fb5a6', '#ff9a2e', '#3d7dff', '#47b84a'];
    x = x == null ? W / 2 : x; y = y == null ? H / 3 : y;
    for (let i = 0; i < (n || 120); i++) conf.parts.push({ x, y, vx: (Math.random() - .5) * 14, vy: -Math.random() * 13 - 3, r: 4 + Math.random() * 6, c: cols[i % cols.length], a: Math.random() * 6, s: Math.random() < .3 ? '★' : '' });
    if (conf.raf) return;
    let last = 0;
    const step = now => {
      const f = last ? Math.min(3, (now - last) / 16.7) : 1; last = now; // same speed on 60 and 120 Hz screens
      ctx.clearRect(0, 0, W, H);
      conf.parts.forEach(p => { p.vy += .35 * f; p.x += p.vx * f; p.y += p.vy * f; p.a += .1 * f; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.fillStyle = p.c; if (p.s) { ctx.font = (p.r * 3) + 'px sans-serif'; ctx.fillText('★', -p.r, p.r); } else ctx.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); ctx.restore(); });
      conf.parts = conf.parts.filter(p => p.y < H + 40);
      if (conf.parts.length) conf.raf = requestAnimationFrame(step); else { conf.raf = 0; ctx.clearRect(0, 0, W, H); }
    };
    conf.raf = requestAnimationFrame(step);
  }

  /* ================= stage ================= */
  const HOST = $('stageHost'), PARK = $('park');
  let stage = null;
  try { stage = STAGE.create($('stageCanvas'), HOST); }
  catch (e) { console.error(e); $('stageErr').hidden = false; $('stageErr').textContent = 'The 3D character couldn’t start in this browser (WebGL is turned off or not supported). Everything else still works.'; }
  function applyStage() {
    if (!stage) return;
    stage.set({ clay: false, mirror: S().hand === 'left', speed: S().speed, loop: S().loop });
    stage.setBackground(S().bg);
  }
  let charKey = '';
  function applyChar() { if (!stage) return; const k = JSON.stringify(S().char); if (k === charKey) return; charKey = k; stage.setCharacter(S().char); updateCharThumb(); }
  function updateCharThumb() { try { $('charThumb').src = STAGE.thumbnail(S().char, 96); } catch (e) { } }
  function mountStage(slot) { if (!slot) return; slot.appendChild(HOST); if (stage) stage.layout(); }
  /* favourites: a character counts as "used" once it has signed 2 different words */
  let useKey = '', useIds = new Set();
  function noteUse(id) {
    const k = JSON.stringify(S().char); if (k !== useKey) { useKey = k; useIds = new Set(); }
    useIds.add(id); if (useIds.size !== 2) return;
    D.favs = [clone(S().char)].concat((D.favs || []).filter(f => JSON.stringify(f) !== k)).slice(0, 4); save();
  }
  function playSign(id, opts) {
    opts = opts || {}; const s = signFor(id), w = byId(id);
    if (s && !opts.noFav) noteUse(id);
    $('stageCap').textContent = opts.noCaption ? '' : nice(w);
    if (!opts.silent) speak(nice(w));
    if (!stage) { if (opts.onEnd) setTimeout(opts.onEnd, 600); return; }
    if (!s) { stage.stop(); stage.pose({}); if (opts.onEnd) setTimeout(opts.onEnd, 300); return; }
    stage.set({ speed: opts.speed || (sv.slow && current === 'signs' ? Math.min(.5, S().speed * .6) : S().speed) });
    stage.play(s, { loop: opts.loop != null ? opts.loop : S().loop, onEnd: opts.onEnd });
  }

  /* Do two words use the same sign (such as Eat and Food)? Games never offer both as answers. */
  const sigs = new WeakMap(); let sigSk = null;
  function sigOf(id) {
    const s = signFor(id); if (!s) return null; let g = s.edited ? null : sigs.get(s.keys); if (g) return g;
    sigSk = sigSk || SK.buildSkeleton(); const T = SK.total(s), pts = [], seq = { R: [], L: [] };
    for (let i = 0; i < 10; i++) { SK.applyPose(sigSk.J, SK.sample(s, T * (i + .5) / 10)); sigSk.root.updateMatrixWorld(true); for (const h of ['R', 'L']) for (const pt of ['center', 'tips']) pts.push(SK.handPoint(sigSk.J, h, pt, new THREE.Vector3())); }
    s.keys.forEach(k => { for (const h of ['R', 'L']) { const x = (k.p && k.p[h] && k.p[h].hand) || ''; if (seq[h][seq[h].length - 1] !== x) seq[h].push(x); } });
    g = { pts, hs: seq.R.join() + '|' + seq.L.join() }; if (!s.edited) sigs.set(s.keys, g); return g;
  }
  function sameSign(a, b) { if (a === b) return true; const x = sigOf(a), y = sigOf(b); if (!x || !y || x.hs !== y.hs) return false; let d = 0; for (let i = 0; i < x.pts.length; i++) d += x.pts[i].distanceTo(y.pts[i]); return d / x.pts.length < .02; }

  /* ================= theme ================= */
  function applyTheme() {
    const r = document.documentElement;
    if (S().theme === 'auto') r.removeAttribute('data-theme'); else r.setAttribute('data-theme', S().theme);
    if (S().big) r.setAttribute('data-big', ''); else r.removeAttribute('data-big');
    if (S().reduce) r.setAttribute('data-reduce', ''); else r.removeAttribute('data-reduce');
    r.lang = usWords() ? 'en-US' : 'en-GB';
    const tc = document.querySelector('meta[name=theme-color]'); if (tc) tc.content = getComputedStyle(document.querySelector('.bar')).backgroundColor;
  }

  /* ================= router ================= */
  const views = {};
  let current = '';
  function route() {
    let h = location.hash.slice(1) || 'signs';
    if (!views[h.split('-')[0]] && !h.startsWith('game-')) h = 'signs';
    current = h;
    document.querySelectorAll('.nav a').forEach(a => a.setAttribute('aria-current', h.startsWith(a.dataset.view) || (h.startsWith('game-') && a.dataset.view === 'games') ? 'page' : 'false'));
    if (stage) { stage.stop(); stage.pose(null); stage.S.extraYaw = 0; }
    $('stageCap').textContent = ''; PARK.appendChild(HOST);
    if (h.startsWith('game-')) { if (window.GAMES) GAMES.start(h.slice(5)); else location.hash = 'games'; }
    else views[h]();
    window.scrollTo(0, 0);
  }
  addEventListener('hashchange', route);
  /* redraw the page in place (after settings, locking, undo…). A game in progress is left alone. */
  function refreshView() {
    if (current.startsWith('game-') || !views[current]) return;
    const y = scrollY; if (HOST.closest('main')) PARK.appendChild(HOST); views[current](); scrollTo(0, y);
  }

  /* ================= SIGNS view ================= */
  const sv = { q: '', cat: 'all', filter: 'all', sel: null, edit: false, ki: 0, tab: 'R' };
  views.signs = function () {
    const m = $('main');
    m.innerHTML = `<h1 class="vh">Signs</h1><div class="split"><div class="stagecol"><div id="slot"></div>
      <div class="ctl"><button class="b go" id="playBtn">${ICON.play}Play</button><button class="b" id="slowBtn" aria-pressed="${!!sv.slow}">Slow</button><button class="b" id="loopBtn" aria-pressed="${S().loop}">Repeat</button><button class="b" id="sayBtn" aria-label="Say the word">${ICON.speak}</button>
      <div class="seg" id="viewSeg" role="group" aria-label="View">${[['front', 'Front'], ['angle', 'Angle'], ['side', 'Side'], ['whole', 'Whole']].map(([v, t]) => `<button data-v="${v}" aria-pressed="${S().view === v}">${t}</button>`).join('')}</div></div>
      <div id="detail"></div></div>
      <div><div class="findrow"><input type="search" id="q" placeholder="Find a sign" aria-label="Find a sign" value="${esc(sv.q)}">
      ${filterSelect('filt', 'All signs')}<div class="seg ico" id="lsSeg" role="group" aria-label="Word list style">${LSTYLES.map(([v, t, svg]) => `<button data-v="${v}" aria-pressed="${(S().listStyle || 'cards') === v}" aria-label="${t}" title="${t}">${svg}</button>`).join('')}</div></div>
      <div class="chipwrap" id="catsW"><button class="arr l" data-dir="-1" tabindex="-1" aria-hidden="true">‹</button><div class="chips" id="cats" role="group" aria-label="Topics"></div><button class="arr r" data-dir="1" tabindex="-1" aria-hidden="true">›</button></div><div class="grid" id="grid"></div>
      <div class="legend"><span><i style="background:var(--her)"></i>Can sign it</span><span><i style="background:var(--us)"></i>We can read the sign</span><span><i style="background:var(--pin);border-radius:2px"></i>Learn next</span></div></div></div>`;
    mountStage($('slot'));
    $('filt').value = sv.filter; if ($('filt').value !== sv.filter) { sv.filter = 'all'; $('filt').value = 'all'; }
    $('q').oninput = e => { sv.q = e.target.value; renderGrid(); };
    $('filt').onchange = e => { sv.filter = e.target.value; renderGrid(); };
    $('lsSeg').onclick = e => { const b = e.target.closest('button'); if (!b) return; S().listStyle = b.dataset.v; save(); $('lsSeg').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); renderGrid(); };
    $('playBtn').onclick = () => { if (sv.sel) { sv.edit = false; renderDetail(); playSign(sv.sel); } };
    $('slowBtn').onclick = () => { sv.slow = !sv.slow; $('slowBtn').setAttribute('aria-pressed', sv.slow); if (sv.sel) playSign(sv.sel, { silent: true }); };
    $('loopBtn').onclick = () => { S().loop = !S().loop; save(); applyStage(); $('loopBtn').setAttribute('aria-pressed', S().loop); if (sv.sel) playSign(sv.sel, { silent: true }); };
    $('sayBtn').onclick = () => { const o = S().speak; S().speak = true; speak(nice(byId(sv.sel))); S().speak = o; };
    $('viewSeg').onclick = e => { const b = e.target.closest('button'); if (!b) return; S().view = b.dataset.v; save(); if (stage) stage.set({ view: S().view }); $('viewSeg').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x.dataset.v === S().view)); };
    if (stage) stage.set({ view: S().view });
    renderCats(); renderGrid();
    if (!sv.sel) { const first = allWords().find(w => P().k[w.id] && hasSign(w.id)) || allWords().find(w => hasSign(w.id)); sv.sel = first && first.id; }
    renderDetail(); if (sv.sel) playSign(sv.sel, { silent: true });
  };
  const svgI = d => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true">${d}</svg>`;
  const LSTYLES = [
    ['cards', 'Cards', svgI('<rect x="3" y="3" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="2"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2"/>')],
    ['list', 'List with pictures', svgI('<circle cx="5" cy="6" r="2"/><circle cx="5" cy="12" r="2"/><circle cx="5" cy="18" r="2"/><path d="M10 6h11M10 12h11M10 18h11"/>')],
    ['words', 'Words only', svgI('<path d="M4 6h16M4 12h16M4 18h16"/>')]];
  function renderCats() {
    $('cats').innerHTML = [['all', 'All']].concat(WORDS.CATS.map(c => [c.id, c.name])).map(([id, n]) => `<button class="chip" data-c="${id}" aria-pressed="${sv.cat === id}">${esc(n)}</button>`).join('');
    const el = $('cats'), wrap = $('catsW'), edge = () => { wrap.classList.toggle('more', el.scrollLeft + el.clientWidth < el.scrollWidth - 4); wrap.classList.toggle('less', el.scrollLeft > 4); };
    wrap.querySelectorAll('.arr').forEach(a => a.onclick = () => el.scrollBy({ left: a.dataset.dir * el.clientWidth * .7, behavior: 'smooth' }));
    const show = b => { if (b) el.scrollTo({ left: b.offsetLeft - el.offsetLeft - (el.clientWidth - b.offsetWidth) / 2, behavior: 'smooth' }); };
    el.onclick = e => { const b = e.target.closest('.chip'); if (!b) return; sv.cat = b.dataset.c; el.querySelectorAll('.chip').forEach(x => x.setAttribute('aria-pressed', x === b)); show(b); renderGrid(); };
    el.onscroll = edge;
    edge(); if (sv.cat !== 'all') show(el.querySelector('[aria-pressed=true]'));
  }
  /* the "Show" filter, shared by the Signs page and Our words */
  function filterSelect(id, allLabel) {
    return `<select id="${id}" aria-label="Show"><option value="all">${allLabel}</option><option value="her">Signs known</option><option value="not">Not learnt yet</option><option value="pin">Starred to learn</option><option value="gap">Signed, but we can’t read it</option><option value="note">With a note</option>${canEdit() ? '<option value="low">Signs the app is unsure about</option>' : ''}${canEdit() && LANG() === 'personal' ? '<option value="chk">Checked for our set</option><option value="nochk">Not checked yet</option>' : ''}<option value="next">Learn next (top 20)</option>${LORDER.filter(l => l !== 'O').map(l => `<option value="lv${l}">${LEVEL[l]}</option>`).join('')}</select>`;
  }
  function filterMatch(f, w) {
    const p = P(), s = f === 'low' ? signFor(w.id) : null;
    return f === 'all' || (f === 'her' && p.k[w.id]) || (f === 'not' && !p.k[w.id]) || (f === 'pin' && p.p[w.id]) || (f === 'gap' && p.k[w.id] && !p.u[w.id]) || (f === 'note' && p.n[w.id]) || (f === 'low' && s && s.conf && s.conf <= 2) || (f === 'chk' && pDone(w.id)) || (f === 'nochk' && !pDone(w.id)) || (f === 'next' && nextSet().has(w.id)) || (f.startsWith('lv') && w.lv === f.slice(2));
  }
  function matchWord(w) {
    const q = sv.q.trim().toLowerCase();
    if (q && !(w.gb.toLowerCase().includes(q) || w.us.toLowerCase().includes(q))) return false;
    if (sv.cat !== 'all' && w.cat !== sv.cat) return false;
    return filterMatch(sv.filter, w);
  }
  let nextCache = null; function nextSet() { if (!nextCache) { nextCache = new Set(ranked().slice(0, 20).map(x => x.w.id)); setTimeout(() => { nextCache = null; }, 0); } return nextCache; }
  function renderGrid() {
    const list = allWords().filter(matchWord), p = P();
    $('grid').className = 'grid ' + (S().listStyle || 'cards');
    $('grid').innerHTML = list.length ? list.map(w => `<button class="card${hasSign(w.id) ? '' : ' nosign'}" data-id="${esc(w.id)}" aria-pressed="${w.id === sv.sel}">${S().pics && w.pic && S().listStyle !== 'words' ? `<span class="pic" aria-hidden="true">${w.pic}</span>` : ''}<span>${esc(label(w))}</span><span class="dots">${canEdit() && pDone(w.id) ? '<b class="pchk" title="Checked">✓</b>' : ''}${p.k[w.id] ? '<i class="h"></i>' : ''}${p.u[w.id] ? '<i class="u"></i>' : ''}${p.p[w.id] ? '<i class="p"></i>' : ''}</span></button>`).join('') : '<p class="empty" style="grid-column:1/-1">No signs match. <button class="b soft" id="clearFind">Show all signs</button></p>';
    $('grid').onclick = e => {
      if (e.target.id === 'clearFind') { sv.q = ''; sv.cat = 'all'; sv.filter = 'all'; $('q').value = ''; $('filt').value = 'all'; renderCats(); renderGrid(); return; }
      const b = e.target.closest('.card'); if (!b) return; sv.sel = b.dataset.id; sv.edit = false; sv.ki = 0; $('grid').querySelectorAll('.card').forEach(c => c.setAttribute('aria-pressed', c.dataset.id === sv.sel)); renderDetail();
      playSign(sv.sel); if (canEdit() && innerWidth <= 900 && getComputedStyle($('slot')).position === 'sticky') $('detail').scrollIntoView({ behavior: 'smooth', block: 'start' }); // on phones the stage stays in view; grown-ups also need the ticks
    };
  }
  /* links to check a sign elsewhere (grown-up mode) */
  function extLinks(w) {
    if (letterFor(w.id)) return '';
    const word = (w.own ? w.gb.replace(/\s*\([^)]*\)\s*$/, '') : label(w)).split('/')[0].replace(/\s*\([^)]*\)/g, '').trim(), q = encodeURIComponent(word), sl = encodeURIComponent(word.toLowerCase().replace(/\s+/g, '-'));
    const L = BASE() === 'asl'
      ? [['SignASL video dictionary', 'https://www.signasl.org/sign/' + sl], ['Lifeprint (search)', 'https://www.google.com/search?q=' + encodeURIComponent('site:lifeprint.com ' + word)], ['Video search', 'https://www.youtube.com/results?search_query=' + encodeURIComponent('ASL sign ' + word)]]
      : [['SignBSL video dictionary', 'https://www.signbsl.com/sign/' + sl], ['BSL SignBank (UCL)', 'https://bslsignbank.ucl.ac.uk/dictionary/search/?query=' + q], ['Video search', 'https://www.youtube.com/results?search_query=' + encodeURIComponent('makaton sign ' + word)]];
    return `<div class="links"><span class="small" style="font-weight:800">Check it elsewhere:</span>${L.map(([t, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)} ↗</a>`).join('')}</div>`;
  }
  function confMeter(c) { return `<span class="meter c${c}" role="img" aria-label="${c} out of 5">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= c ? 'on' : ''}"></i>`).join('')}</span>`; }
  function renderDetail() {
    const el = $('detail'); if (!el) return; const id = sv.sel, w = byId(id);
    if (!w) { el.innerHTML = ''; return; }
    const s = signFor(id), p = P();
    if (sv.edit && !canEdit()) sv.edit = false;
    if (sv.edit) { renderEditor(el); return; }
    const vers = versionsOf(id), cur = p.ver[id] || '', ed = canEdit();
    const badge = (on, cls, t) => on ? `<span class="chk ${cls} on">${ICON.tick}${t}</span>` : '';
    const pc = pCheck(id), baseN = PERS() && PERS().base === 'asl' ? 'US' : 'UK';
    const bits = s ? [S().showConf && s.conf ? confMeter(s.conf) + `<span>${esc(CONFTXT[s.conf])}</span>` : '', s.edited ? '<span>Edited by you</span>' : '',
      LANG() !== 'personal' ? '' : pc === 'changed' ? '<span class="pck">✓ Checked (changed)</span>' : pc === 'same' ? `<span class="pck">✓ Checked (same as ${baseN})</span>` : pc === 'todo' ? '<span>Changed, not checked yet</span>' : '<span>Not checked yet</span>'].filter(Boolean) : [];
    el.innerHTML = `<div class="detail"><h2>${S().pics && w.pic ? `<span class="pic" aria-hidden="true">${w.pic}</span>` : ''}${esc(label(w))}</h2>
      ${vers.length && ed ? `<div class="seg" role="group" aria-label="Which version" style="margin-top:8px">${vers.map(x => `<button data-ver="${esc(x.v)}" aria-pressed="${x.v === cur}">${esc(x.label)}</button>`).join('')}</div><p class="small mut" style="margin:4px 0 0">Pick the version used at home; games and the word list will use it.</p>` : ''}
      ${!ed ? (s ? '' : '<p class="how mut">No sign for this word yet.</p>') : s ? `<p class="how">${esc(s.desc || 'Your own sign.')}</p>${bits.length ? `<div class="conf">${bits.join('')}</div>` : ''}${s.note ? `<p class="note">${esc(s.note)}</p>` : ''}`
        : `<p class="how mut">There’s no sign for this word in ${LANG() === 'asl' ? 'the US set' : LANG() === 'personal' ? 'your personal set' : 'this app'} yet. You can make one with “Make a sign”.</p>`}
      ${ed ? `<div class="marks"><button class="chk her" data-a="k" aria-pressed="${!!p.k[id]}">${ICON.tick}Can sign it</button><button class="chk us" data-a="u" aria-pressed="${!!p.u[id]}">${ICON.tick}We can read it</button><button class="chk pin" data-a="p" aria-pressed="${!!p.p[id]}">${ICON.star}Learn next</button>
      <button class="b soft" data-a="edit">${ICON.pen}${s ? 'Adjust sign' : 'Make a sign'}</button></div>
      <label class="ownnote">How it’s signed at home (so everyone can read it)<textarea id="ownNote" rows="2" maxlength="400" placeholder="e.g. taps the chin with a flat hand">${esc(p.n[id] || '')}</textarea></label>${extLinks(w)}`
        : p.k[id] || p.u[id] || p.p[id] ? `<div class="marks">${badge(p.k[id], 'her', 'Can sign it')}${badge(p.u[id], 'us', 'We can read it')}${p.p[id] ? `<span class="chk pin on">${ICON.star}Learn next</span>` : ''}</div>` : ''}</div>`;
    el.onclick = e => {
      const vb = e.target.closest('[data-ver]'); if (vb && canEdit()) { if (vb.dataset.ver) p.ver[id] = vb.dataset.ver; else delete p.ver[id]; save(); renderDetail(); playSign(id, { silent: true }); return; }
      const b = e.target.closest('[data-a]'); if (!b || !canEdit()) return; const a = b.dataset.a;
      if (a === 'edit') { sv.edit = true; sv.ki = 0; if (!signFor(id)) { D.edits[LANG()][id] = { keys: [{ d: 500, h: 400, p: SK.full({}) }] }; save(); } renderDetail(); showKey(); return; }
      const map = p[a]; if (map[id]) delete map[id]; else map[id] = 1; save(); b.setAttribute('aria-pressed', !!map[id]);
      if (a === 'k' && map[id]) { sfx('ok'); confetti(60); } renderGrid();
    };
    if ($('ownNote')) $('ownNote').oninput = e => { const v = e.target.value.trim(); if (v) p.n[id] = e.target.value; else delete p.n[id]; save(); };
  }

  /* ================= editor ================= */
  const ARMS = [['fwd', 'Lift arm forward'], ['side', 'Lift arm out to the side'], ['twist', 'Swing forearm in or out'], ['elbow', 'Bend elbow'], ['fore', 'Turn palm'], ['wb', 'Bend wrist'], ['ws', 'Tilt wrist']];
  const HEADS = [['head', 'nod', 'Nod head (down is +)', 1], ['head', 'turn', 'Turn head', 1], ['head', 'tilt', 'Tilt head', 1], ['face', 'smile', 'Frown or smile', .05], ['face', 'brow', 'Eyebrows down or up', .05], ['face', 'open', 'Open mouth', .05], ['body', 'lean', 'Lean forward', 1], ['body', 'turn', 'Turn body', 1]];
  function editable() {
    const lang = LANG(), id = sv.sel;
    if (!D.edits[lang][id]) { const s = signFor(id); D.edits[lang][id] = { keys: clone(s ? s.keys : [{ d: 500, h: 400, p: {} }]) }; }
    const e = D.edits[lang][id]; e.keys.forEach(k => { k.p = SK.full(k.p); }); return e;
  }
  function showKey() { if (!stage) return; const s = signFor(sv.sel); const k = s && s.keys[sv.ki]; stage.stop(); stage.pose(k ? k.p : {}); }
  const fmt = (v, st) => st < 1 ? (+v).toFixed(2) : Math.round(v) + '°';
  function renderEditor(el) {
    const s = signFor(sv.sel); if (!s) { sv.edit = false; return renderDetail(); }
    sv.ki = Math.max(0, Math.min(sv.ki, s.keys.length - 1)); const k = s.keys[sv.ki], p = SK.full(k.p), w = byId(sv.sel);
    const sl = (g, f, lab, st) => { const l = SK.LIM[f === 'turn' && g === 'body' ? 'turn' : f]; const v = p[g][f]; return `<div class="sl"><label for="e-${g}-${f}">${lab}</label><input type="range" id="e-${g}-${f}" data-g="${g}" data-f="${f}" min="${l[0]}" max="${l[1]}" step="${st || 1}" value="${v}"><output id="o-${g}-${f}">${fmt(v, st || 1)}</output></div>`; };
    let body = '';
    if (sv.tab === 'F') body = HEADS.map(([g, f, l, st]) => sl(g, f, l, st)).join('');
    else body = `<div class="row" style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:6px 0"><label class="small" for="hs" style="font-weight:800">Handshape</label><select id="hs">${Object.entries(SK.HANDS).map(([n, x]) => `<option value="${n}"${p[sv.tab].hand === n ? ' selected' : ''}>${esc(x.label)}</option>`).join('')}</select></div>
      <div style="display:flex;flex-wrap:wrap;gap:4px 16px;align-items:center"><div class="pad" role="group" aria-label="Move the hand">${[['up', 'Up'], ['near', 'Closer'], ['far', 'Away'], ['left', 'Left'], ['down', 'Down'], ['right', 'Right']].map(([d, t]) => `<button data-mv="${d}">${t}</button>`).join('')}</div><p class="small mut" style="flex:1 1 150px;margin:0">Moves the hand as seen on screen; the arm follows. Fine-tune with the sliders.</p></div>` + ARMS.map(([f, l]) => sl(sv.tab, f, l)).join('');
    el.innerHTML = `<div class="editor"><div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap"><h3 style="flex:1">Adjusting “${esc(label(w))}”</h3><button class="b go" data-a="done">Done</button></div>
      <p class="small mut" style="margin:6px 0 0">A sign is a few poses played in order. Pick a pose, then move the hand or use the sliders. Changes are kept on this device and in your backups.</p>
      <div class="keys"><span class="small" style="font-weight:800">Poses</span>${s.keys.map((_, i) => `<button class="key" data-ki="${i}" aria-pressed="${i === sv.ki}">${i + 1}</button>`).join('')}<button class="b soft" data-a="addkey">+ Copy pose</button>${s.keys.length > 1 ? '<button class="b soft" data-a="delkey">Remove pose</button>' : ''}<button class="b soft" data-a="play">${ICON.play}Play</button></div>
      <div class="sl"><label for="t-d">Time to move into this pose</label><input type="range" id="t-d" data-t="d" min="80" max="1500" step="10" value="${k.d}"><output id="o-t-d">${(k.d / 1000).toFixed(2)}s</output></div>
      <div class="sl"><label for="t-h">Hold this pose</label><input type="range" id="t-h" data-t="h" min="0" max="1500" step="10" value="${k.h}"><output id="o-t-h">${(k.h / 1000).toFixed(2)}s</output></div>
      <div class="seg" role="group" aria-label="Body part" style="margin:10px 0 4px">${[['R', 'Right hand'], ['L', 'Left hand'], ['F', 'Face & body']].map(([v, t]) => `<button data-tab="${v}" aria-pressed="${sv.tab === v}">${t}</button>`).join('')}</div>
      ${body}
      <label class="ownnote">How to do it (shown to everyone)<textarea id="edDesc" rows="2" maxlength="300">${esc(s.desc || '')}</textarea></label>
      <div class="marks">${s.edited && !s.custom ? '<button class="b soft dan" data-a="reset">Go back to the original sign</button>' : ''}${s.custom ? '<button class="b soft dan" data-a="delsign">Delete this sign</button>' : ''}</div></div>`;
    el.oninput = e => {
      const t = e.target;
      if (t.id === 'edDesc') { editable().desc = t.value; save(); return; }
      if (t.dataset.t) { const ed = editable(); ed.keys[sv.ki][t.dataset.t] = +t.value; $('o-t-' + t.dataset.t).textContent = (t.value / 1000).toFixed(2) + 's'; save(); return; }
      if (t.dataset.g) { const ed = editable(); ed.keys[sv.ki].p[t.dataset.g][t.dataset.f] = +t.value; $(`o-${t.dataset.g}-${t.dataset.f}`).textContent = fmt(t.value, +t.step); save(); showKey(); }
    };
    el.onchange = e => { if (e.target.id === 'hs') { const ed = editable(); ed.keys[sv.ki].p[sv.tab].hand = e.target.value; save(); showKey(); } };
    el.onclick = e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.ki != null) { sv.ki = +b.dataset.ki; renderEditor(el); showKey(); return; }
      if (b.dataset.tab) { sv.tab = b.dataset.tab; renderEditor(el); return; }
      if (b.dataset.mv) { moveHand(sv.tab, b.dataset.mv); renderEditor(el); showKey(); return; }
      const a = b.dataset.a, lang = LANG();
      if (a === 'done') { sv.edit = false; renderDetail(); playSign(sv.sel, { silent: true }); renderGrid(); return; }
      if (a === 'play') { playSign(sv.sel, { silent: true, loop: false }); return; }
      if (a === 'addkey') { const ed = editable(); ed.keys.splice(sv.ki + 1, 0, clone(ed.keys[sv.ki])); sv.ki++; save(); }
      if (a === 'delkey') { const ed = editable(); ed.keys.splice(sv.ki, 1); sv.ki = Math.max(0, sv.ki - 1); save(); }
      if (a === 'reset' || a === 'delsign') { if (b.dataset.arm !== '1') { b.dataset.arm = '1'; b.textContent = 'Tap again to confirm'; return; } delete D.edits[lang][sv.sel]; save(); sv.edit = false; renderDetail(); renderGrid(); playSign(sv.sel, { silent: true }); return; }
      renderEditor(el); showKey();
    };
  }
  function moveHand(Sd, dir) {
    if (!stage || !stage.rig) return; const ed = editable(), k = ed.keys[sv.ki], a = k.p[Sd], rig = stage.rig, cam = stage.camera;
    const pose = () => SK.resolve(k.p);
    const pt = () => { SK.applyPose(rig.J, pose()); rig.root.updateMatrixWorld(true); return SK.handPoint(rig.J, Sd, 'center', new THREE.Vector3()); };
    cam.updateMatrixWorld(); const right = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0), back = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 2), up = new THREE.Vector3(0, 1, 0);
    const v = { up, down: up.clone().negate(), left: right.clone().negate(), right, near: back, far: back.clone().negate() }[dir];
    const target = pt().addScaledVector(v, .04); let best = pt().distanceTo(target);
    for (let it = 0; it < 40; it++) {
      const st = it < 12 ? 4 : it < 26 ? 2 : 1; let imp = false;
      for (const f of ['fwd', 'side', 'twist', 'elbow']) for (const sg of [1, -1]) { const o = a[f]; a[f] = Math.max(SK.LIM[f][0], Math.min(SK.LIM[f][1], o + sg * st)); const e = pt().distanceTo(target); if (e < best - 1e-6) { best = e; imp = true; } else a[f] = o; }
      if (!imp && st === 1) break;
    }
    ['fwd', 'side', 'twist', 'elbow'].forEach(f => a[f] = Math.round(a[f])); save();
  }

  /* ================= WORDS view (tracker) ================= */
  const wv = { tab: 'list', open: { fam: true }, filter: 'all', q: '', n: 10, notes: {} };
  views.words = function () {
    const W = allWords(), p = P();
    const k = W.filter(w => p.k[w.id]).length, uk = W.filter(w => p.k[w.id] && p.u[w.id]).length, st = W.filter(w => p.p[w.id] && !p.k[w.id]).length, left = W.filter(w => !p.k[w.id] && w.cat !== 'abc').length;
    const meters = WORDS.CATS.map(c => { const ws = W.filter(w => w.cat === c.id); if (!ws.length) return ''; const n = ws.filter(w => p.k[w.id]).length; return `<div class="m"><div><span>${esc(c.name)}</span><span>${n}/${ws.length}</span></div><i><b style="width:${Math.round(n / ws.length * 100)}%"></b></i></div>`; }).join('');
    const lmeters = LORDER.map(l => { const ws = W.filter(w => w.lv === l); if (!ws.length) return ''; const n = ws.filter(w => p.k[w.id]).length; return `<div class="m"><div><span>${esc(LEVEL[l])}</span><span>${n}/${ws.length}</span></div><i><b style="width:${Math.round(n / ws.length * 100)}%"></b></i></div>`; }).join('');
    $('main').innerHTML = `<section class="band"><h1>Our words</h1>
      <div class="big3"><div><span>Signs known</span><b>${k}</b></div><div><span>Of those we can all read</span><b>${uk}</b></div><div><span>Starred to learn next</span><b>${st}</b></div><div><span>Still to learn</span><b>${left}</b></div></div><details class="mets"${innerWidth > 700 || wv.mets ? ' open' : ''}><summary>Progress by topic and level</summary><h2 class="mh">By topic</h2><div class="meters">${meters}</div><h2 class="mh">By level</h2><div class="meters">${lmeters}</div></details></section>
      <div class="subtabs"><button class="chip" data-t="list" aria-pressed="${wv.tab === 'list'}">Word list</button><button class="chip" data-t="next" aria-pressed="${wv.tab === 'next'}">Learn next</button>${wv.tab === 'list' ? '<span class="sp"></span><button class="b soft" data-x="expand">Expand all</button><button class="b soft" data-x="collapse">Collapse all</button>' : ''}</div><div id="wbody"></div>`;
    document.querySelector('.mets').ontoggle = e => { wv.mets = e.target.open; };
    document.querySelector('.subtabs').onclick = e => {
      const x = e.target.closest('[data-x]'); if (x) { WORDS.CATS.forEach(c => wv.open[c.id] = x.dataset.x === 'expand'); refreshTracker(); return; }
      const b = e.target.closest('[data-t]'); if (!b) return; wv.tab = b.dataset.t; views.words(); };
    if (wv.tab === 'next') renderNext(); else renderTracker();
  };
  function wrow(w) {
    const p = P(), k = !!p.k[w.id], u = !!p.u[w.id], pn = !!p.p[w.id], open = !!wv.notes[w.id];
    if (!canEdit()) return `<div class="w ro${k ? ' on' : ''}"><div class="wl">${S().pics && w.pic ? `<span class="pic" aria-hidden="true">${w.pic}</span>` : ''}<span class="lab">${esc(label(w))}</span>${hasSign(w.id) ? '' : '<span class="lv">no sign yet</span>'}</div><div class="wb">${k ? `<span class="chk her on">${ICON.tick}Can sign</span>` : ''}${u ? `<span class="chk us on">${ICON.tick}We know</span>` : ''}${pn ? `<span class="ic pin on" role="img" aria-label="Learn next">${ICON.star}</span>` : ''}<button class="ic" data-a="show" data-id="${esc(w.id)}" aria-label="Show the sign">${ICON.play}</button></div>${p.n[w.id] ? `<p class="small mut" style="flex-basis:100%;margin:0">How it’s signed at home: ${esc(p.n[w.id])}</p>` : ''}</div>`;
    const lab = w.own ? `<input type="text" class="own" data-own="${esc(w.id)}" value="${esc(w.gb)}" aria-label="Word or name" style="max-width:240px">` : `<span class="lab">${esc(label(w))}</span>`;
    const picBox = w.own ? `<input type="text" class="ownpic" data-ownpic="${esc(w.id)}" value="${esc(w.pic)}" aria-label="Picture for ${esc(w.gb)} (an emoji)" title="Picture – type or paste an emoji">` : S().pics && w.pic ? `<span class="pic" aria-hidden="true">${w.pic}</span>` : '';
    return `<div class="w${k ? ' on' : ''}"><div class="wl">${picBox}${lab}${hasSign(w.id) ? '' : '<span class="lv">no sign yet</span>'}${p.n[w.id] && !open ? '<span class="small" style="color:var(--us);font-weight:700">has a note</span>' : ''}</div>
      <div class="wb"><button class="chk her" data-a="k" data-id="${esc(w.id)}" aria-pressed="${k}">${ICON.tick}Can sign</button><button class="chk us" data-a="u" data-id="${esc(w.id)}" aria-pressed="${u}">${ICON.tick}We know</button><button class="ic pin" data-a="p" data-id="${esc(w.id)}" aria-pressed="${pn}" aria-label="Learn next">${ICON.star}</button><button class="ic" data-a="note" data-id="${esc(w.id)}" aria-expanded="${open}" aria-label="Note on how it’s signed at home">${ICON.pen}</button><button class="ic" data-a="show" data-id="${esc(w.id)}" aria-label="Show the sign">${ICON.play}</button>${w.own ? `<button class="ic" data-a="del" data-id="${esc(w.id)}" aria-label="Remove this word">${ICON.x}</button>` : ''}</div>
      ${open ? `<label class="ownnote" style="flex-basis:100%">How it’s signed at home<textarea data-note="${esc(w.id)}" rows="2" maxlength="400">${esc(p.n[w.id] || '')}</textarea></label>` : ''}</div>`;
  }
  function trackMatch(w) { const q = wv.q.trim().toLowerCase(); if (q && !(w.gb.toLowerCase().includes(q) || w.us.toLowerCase().includes(q))) return false; return filterMatch(wv.filter, w); }
  function trackerList() {
    const W = allWords(), filtering = wv.q || wv.filter !== 'all', p = P();
    const cats = WORDS.CATS.map(c => {
      const ws = W.filter(w => w.cat === c.id), vis = ws.filter(trackMatch); if (filtering && !vis.length) return '';
      const n = ws.filter(w => p.k[w.id]).length, open = filtering || wv.open[c.id];
      return `<section class="cat"><div class="cath"><button class="catt" data-a="open" data-id="${c.id}" aria-expanded="${!!open}"><span class="catn">${esc(c.name)}</span><span class="catc">${n} / ${ws.length}</span><span class="catbar"><i style="width:${Math.round(n / ws.length * 100)}%"></i></span></button>${open && canEdit() && vis.length ? `<div style="display:flex;gap:6px"><button class="b soft" data-a="allk" data-id="${c.id}" aria-pressed="${vis.every(w => p.k[w.id])}">Can sign all</button><button class="b soft" data-a="allu" data-id="${c.id}" aria-pressed="${vis.every(w => p.u[w.id])}">We know all</button></div>` : ''}</div>
        ${open ? vis.map(wrow).join('') + (filtering || !canEdit() ? '' : `<form class="add" data-add="${c.id}"><input type="text" name="w" maxlength="40" placeholder="Add a word or a name sign" aria-label="Add a word to ${esc(c.name)}"><button class="b soft">Add</button></form>`) : ''}</section>`;
    }).join('');
    return cats || '<p class="empty">No words match. <button class="b soft" data-a="clear">Show all words</button></p>';
  }
  function renderTracker() {
    $('wbody').innerHTML = `<div class="findrow"><input type="search" id="wq" placeholder="Find a word" value="${esc(wv.q)}" aria-label="Find a word">${filterSelect('wf', 'All words')}</div>
      ${canEdit() ? '' : '<p class="small mut">Grown-ups: tap the lock at the top to change ticks and notes.</p>'}<div id="catlist"></div>`;
    $('wf').value = wv.filter; if ($('wf').value !== wv.filter) { wv.filter = 'all'; $('wf').value = 'all'; }
    const list = () => { $('catlist').innerHTML = trackerList(); }; list();
    $('wq').oninput = e => { wv.q = e.target.value; list(); };
    $('wf').onchange = e => { wv.filter = e.target.value; list(); };
    const body = $('wbody');
    body.onclick = e => {
      const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a, id = b.dataset.id, p = P();
      if (a === 'clear') { wv.q = ''; wv.filter = 'all'; refreshTracker(); return; }
      if (!canEdit() && !['show', 'open'].includes(a)) return;
      if (a === 'k' || a === 'u' || a === 'p') { const m = p[a]; if (m[id]) delete m[id]; else { m[id] = 1; if (a === 'k') sfx('ok'); } save(); refreshTracker(); return; }
      if (a === 'note') { wv.notes[id] = !wv.notes[id]; refreshTracker(); return; }
      if (a === 'show') { sv.sel = id; sv.edit = false; location.hash = 'signs'; return; }
      if (a === 'del') { const before = snap(), w = byId(id); p.custom = p.custom.filter(c => c.id !== id); ['k', 'u', 'p', 'n', 'ver'].forEach(x => delete p[x][id]); for (const l in D.edits) delete D.edits[l][id]; delete D.stats[id]; if (sv.sel === id) sv.sel = null; save(); refreshTracker(); undoable(before, `“${w ? w.gb : 'Word'}” removed`); return; }
      if (a === 'open') { wv.open[id] = !wv.open[id]; refreshTracker(); return; }
      if (a === 'allk' || a === 'allu') { const m = p[a.slice(3)], ws = allWords().filter(w => w.cat === id && trackMatch(w)), on = !ws.every(w => m[w.id]), before = snap(), n = ws.filter(w => !!m[w.id] !== on).length; ws.forEach(w => { if (on) m[w.id] = 1; else delete m[w.id]; }); if (on) sfx('ok'); save(); refreshTracker(); undoable(before, `${n} word${n === 1 ? '' : 's'} ${on ? 'ticked' : 'unticked'}`); }
    };
    body.oninput = e => { const t = e.target; if (t.dataset.note) { if (t.value.trim()) P().n[t.dataset.note] = t.value; else delete P().n[t.dataset.note]; save(); } if (t.dataset.own) { const c = P().custom.find(c => c.id === t.dataset.own); if (c) { c.label = t.value.slice(0, 40) || 'Untitled'; save(); } } if (t.dataset.ownpic) { const c = P().custom.find(c => c.id === t.dataset.ownpic); if (c) { c.pic = firstChar(t.value); save(); } } };
    body.onchange = e => { const t = e.target; if (t.dataset.ownpic) t.value = firstChar(t.value) || '⭐'; };
    body.onsubmit = e => { e.preventDefault(); const f = e.target, v = f.w.value.trim(); if (!v) return; P().custom.push({ id: 'own-' + Date.now().toString(36), cat: f.dataset.add, label: v.slice(0, 40) }); save(); refreshTracker(); };
  }
  /* first visible character, so a picture box keeps one whole emoji */
  function firstChar(t) { t = String(t || '').trim(); if (!t) return ''; if (window.Intl && Intl.Segmenter) { for (const g of new Intl.Segmenter().segment(t)) return g.segment; } return Array.from(t)[0]; }
  function refreshTracker() {
    const y = scrollY, a = document.activeElement, d = a && a.dataset && a.closest('#wbody') ? a.dataset : null;
    views.words(); scrollTo(0, y);
    if (d && d.a && d.id) { const n = document.querySelector(`#wbody [data-a="${d.a}"][data-id="${CSS.escape(d.id)}"]`); if (n) n.focus({ preventScroll: true }); } // keep the place for keyboard users
  }
  function ranked() {
    const W = allWords(), p = P(), c = {};
    W.forEach(w => { const x = c[w.cat] || (c[w.cat] = { t: 0, k: 0 }); x.t++; if (p.k[w.id]) x.k++; });
    return W.filter(w => !p.k[w.id] && w.cat !== 'abc').map((w, i) => {
      let s = (10 - RANK[w.lv]) * 10; const why = [];
      if (p.p[w.id]) { s += 300; why.push('You starred it'); }
      if (w.need) { s += 35; why.push('Everyday need'); }
      if (RANK[w.lv] <= 2.5) why.push('Early word');
      const x = c[w.cat]; if (x.k >= 3 && x.k / x.t >= .2) { s += Math.round(x.k / x.t * 40); why.push(`${x.k} known in ${CAT[w.cat].toLowerCase()}`); }
      const sg = signFor(w.id); if (!sg) s -= 60; else if (sg.conf >= 4) { s += 8; } else if (sg.conf <= 2) why.push('Check the sign first');
      if (!why.length) why.push(RANK[w.lv] <= 4 ? 'Earlier word' : 'Later word');
      return { w, s, why, i };
    }).sort((a, b) => b.s - a.s || a.i - b.i);
  }
  function renderNext() {
    const L = ranked().slice(0, wv.n), W = allWords(), p = P(), gap = W.filter(w => p.k[w.id] && !p.u[w.id]);
    $('wbody').innerHTML = `<div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center"><h2 style="flex:1 1 240px">Next signs to learn</h2><div class="seg" role="group" aria-label="How many">${[5, 10, 20].map(n => `<button data-n="${n}" aria-pressed="${wv.n === n}">${n}</button>`).join('')}</div><button class="b soft" id="copyNext">Copy list</button></div>
      <p class="small mut">Ranked by: words you’ve starred, everyday needs and feelings first, then first-words before later ones (using a level 1–8 list from a common UK core vocabulary), with a boost for topics that are already going well.</p>
      ${L.length ? `<ol class="nextcards">${L.map(({ w, why }) => `<li class="nc"><h3>${S().pics && w.pic ? `<span aria-hidden="true">${w.pic}</span> ` : ''}${esc(label(w))}</h3>${canEdit() ? `<button class="ic pin" data-a="p" data-id="${esc(w.id)}" aria-pressed="${!!p.p[w.id]}" aria-label="Star ${esc(label(w))} to learn next">${ICON.star}</button>` : p.p[w.id] ? `<span class="ic pin on" role="img" aria-label="Starred">${ICON.star}</span>` : ''}<div class="small mut">${esc(CAT[w.cat])}</div><div class="why">${why.map(y => `<span>${esc(y)}</span>`).join('')}</div><div class="wb" style="margin-top:auto"><button class="b soft" data-a="show" data-id="${esc(w.id)}">${ICON.play}Watch</button>${canEdit() ? `<button class="chk her" data-a="k" data-id="${esc(w.id)}" aria-pressed="false">${ICON.tick}Can sign it</button>` : ''}</div></li>`).join('')}</ol>` : '<p class="empty">Every word is ticked. Add new ones in the word list.</p>'}
      <div id="copyOut"></div><h2 style="margin-top:22px">Signs in use that the rest of us should learn</h2>
      ${gap.length ? `<div class="cat">${gap.map(w => `<div class="w"><div class="wl"><span class="lab">${esc(label(w))}</span><span class="small mut">${p.n[w.id] ? esc(p.n[w.id]) : 'No note yet – add one in the word list.'}</span></div><div class="wb"><button class="b soft" data-a="show" data-id="${esc(w.id)}">${ICON.play}Watch</button>${canEdit() ? `<button class="chk us" data-a="u" data-id="${esc(w.id)}" aria-pressed="false">${ICON.tick}We know it</button>` : ''}</div></div>`).join('')}</div>` : '<p class="empty">None. Everyone can read every sign that’s ticked.</p>'}`;
    $('wbody').onclick = e => {
      const n = e.target.closest('[data-n]'); if (n) { wv.n = +n.dataset.n; renderNext(); return; }
      if (e.target.closest('#copyNext')) { const t = 'Next signs to learn:\n' + L.map((x, i) => `${i + 1}. ${label(x.w)}`).join('\n') + (gap.length ? '\n\nSigns in use that we should all learn:\n' + gap.map(w => '- ' + label(w) + (p.n[w.id] ? ': ' + p.n[w.id] : '')).join('\n') : ''); copyText(t, 'copyOut'); return; }
      const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a, id = b.dataset.id;
      if (a === 'show') { sv.sel = id; sv.edit = false; location.hash = 'signs'; return; }
      if (!canEdit()) return;
      const m = p[a]; if (m[id]) delete m[id]; else m[id] = 1; save(); if (a === 'k') { sfx('ok'); confetti(60); } const y = scrollY; views.words(); scrollTo(0, y);
    };
  }
  function copyText(text, boxId) {
    const show = () => { const el = $(boxId); if (el) { el.innerHTML = '<textarea rows="6" aria-label="Copy this text"></textarea>'; el.firstChild.value = text; el.firstChild.select(); } };
    try { navigator.clipboard.writeText(text).then(() => toast('Copied'), show); } catch (e) { show(); }
  }


  /* ================= REVIEW view (admin only: needs js/admin.js, which is kept out of git) ================= */
  const ADMIN = !!window.SIGNPALS_ADMIN;
  const rv = { filter: 'todo', cat: 'all', i: 0, auto: false, ki: -1 };
  const VERD = { ok: '✓ Looks right', bad: '✗ Wrong', maybe: '? Not sure' };
  function reviewList() {
    const set = SET(), R = (D.reviews[LANG()] = D.reviews[LANG()] || {});
    return Object.keys(set).filter(id => {
      const base = id.split('@')[0], w = byId(base); if (!w && !base.startsWith('own-')) return false;
      if (rv.cat !== 'all' && (w ? w.cat : '') !== rv.cat) return false;
      const c = set[id].conf, mine = R[id] && R[id].v, f = rv.filter;
      return f === 'all' || (f === 'todo' && !mine) || (f === 'bad' && mine === 'bad') || (f === 'maybe' && mine === 'maybe') || (f === 'ok' && mine === 'ok') || (f === 'low' && c <= 2) || (f === 'mid' && c === 3) || (f === 'changed' && set[id].review === 'change') || (f === 'new' && !set[id].review) || (f === 'edited' && D.edits[LANG()][base]);
    });
  }
  views.review = function () {
    if (!ADMIN) { location.hash = 'signs'; return; }
    if (!canEdit()) { $('main').innerHTML = '<p class="empty">Review mode is for grown-ups. Tap the lock at the top first.</p>'; askUnlock(); return; }
    $('main').innerHTML = `<div class="split"><div class="stagecol"><div id="slot"></div>
      <div class="ctl"><button class="b" id="rvPrev">← Prev</button><button class="b go" id="rvPlay">${ICON.play}Play</button><button class="b" id="rvSlow">Slow</button><button class="b" id="rvNext">Next →</button><button class="b" id="rvAuto" aria-pressed="${rv.auto}">Auto-advance</button></div>
      <div class="ctl"><div class="seg" id="rvView" role="group" aria-label="View">${[['front', 'Front'], ['angle', 'Angle'], ['side', 'Side'], ['whole', 'Whole']].map(([v, t]) => `<button data-v="${v}" aria-pressed="${S().view === v}">${t}</button>`).join('')}</div><span id="rvKeys"></span></div></div>
      <div><h1>Review signs</h1><p class="small mut" style="margin:4px 0 10px">Step through the signs, compare with the links, and mark each one. Keys: ← → to move, space to play, 1 right, 2 wrong, 3 not sure. Export your notes and send them to Claude to fix.</p>
      <div class="findrow"><select id="rvF" aria-label="Which signs">${[['todo', 'Not reviewed yet'], ['all', 'All signs'], ['bad', 'Marked wrong'], ['maybe', 'Marked not sure'], ['ok', 'Marked right'], ['low', 'App unsure (1–2)'], ['mid', 'App “probably” (3)'], ['changed', 'Changed by the second check'], ['new', 'Not second-checked yet'], ['edited', 'Edited by you']].map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select>
      <select id="rvC" aria-label="Topic"><option value="all">All topics</option>${WORDS.CATS.map(c => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select></div>
      <div id="rvBody"></div>
      <div class="marks"><button class="b soft" id="rvCopy">Copy my review notes</button><button class="b soft" id="rvDl">Download notes</button></div><div id="rvOut"></div></div></div>`;
    mountStage($('slot')); if (stage) stage.set({ view: S().view });
    $('rvF').value = rv.filter; $('rvC').value = rv.cat;
    $('rvF').onchange = e => { rv.filter = e.target.value; rv.i = 0; rvShow(true); };
    $('rvC').onchange = e => { rv.cat = e.target.value; rv.i = 0; rvShow(true); };
    $('rvPrev').onclick = () => rvMove(-1); $('rvNext').onclick = () => rvMove(1);
    $('rvPlay').onclick = () => rvPlay(); $('rvSlow').onclick = () => rvPlay(.5);
    $('rvAuto').onclick = () => { rv.auto = !rv.auto; $('rvAuto').setAttribute('aria-pressed', rv.auto); if (rv.auto) rvPlay(); };
    $('rvView').onclick = e => { const b = e.target.closest('button'); if (!b) return; S().view = b.dataset.v; save(); if (stage) stage.set({ view: S().view }); $('rvView').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x.dataset.v === S().view)); };
    $('rvCopy').onclick = () => copyText(reviewNotes(), 'rvOut');
    $('rvDl').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([reviewNotes()], { type: 'text/markdown' })); a.download = 'sign-review-' + new Date().toISOString().slice(0, 10) + '.md'; document.body.appendChild(a); a.click(); a.remove(); };
    rvShow(true);
  };
  let rvList = [];
  function rvMove(d) { if (!rvList.length) return; rv.i = (rv.i + d + rvList.length) % rvList.length; rvShow(true); }
  function rvPlay(sp) {
    const id = rvList[rv.i]; if (!id || !stage) return; const set = SET(), base = id.split('@')[0], ed = D.edits[LANG()][base], sg = (ed && !id.includes('@')) ? ed : set[id];
    rv.ki = -1; $('stageCap').textContent = label(byId(base)) + (id.includes('@') ? ' (v' + id.split('@')[1] + ')' : '');
    stage.set({ speed: sp || S().speed }); stage.play(sg, { loop: false, onEnd: () => { if (rv.auto && location.hash === '#review') setTimeout(() => { if (rv.auto && location.hash === '#review') rvMove(1); }, 700); } });
  }
  function rvShow(play) {
    rvList = reviewList(); const body = $('rvBody'); if (!body) return;
    if (!rvList.length) { body.innerHTML = '<p class="empty">Nothing to review with this filter.</p>'; $('rvKeys').innerHTML = ''; return; }
    rv.i = Math.min(rv.i, rvList.length - 1);
    const id = rvList[rv.i], base = id.split('@')[0], w = byId(base), set = SET(), sg = set[id], R = D.reviews[LANG()], mine = R[id] || {};
    const done = Object.keys(R).filter(k => R[k] && R[k].v && set[k]).length;
    body.innerHTML = `<div class="detail"><div class="small mut" style="font-weight:800">${rv.i + 1} of ${rvList.length} in this list · ${done} of ${Object.keys(set).length} reviewed · <code>${esc(id)}</code></div>
      <h2 style="margin-top:6px">${w && w.pic ? `<span class="pic">${w.pic}</span>` : ''}${esc(w ? label(w) : id)}${id.includes('@') ? ` <span class="small mut">${esc(sg.vlabel || 'version ' + id.split('@')[1])}</span>` : ''}</h2>
      <p class="how">${esc(sg.desc)}</p><div class="conf">${confMeter(sg.conf)}<span>${esc(CONFTXT[sg.conf])}</span><span>· second check: ${esc(sg.review === 'change' ? 'changed' : sg.review || 'not yet')}</span></div>${sg.note ? `<p class="note">${esc(sg.note)}</p>` : ''}
      ${w ? extLinks(w) : ''}
      <div class="marks">${Object.entries(VERD).map(([v, t], i) => `<button class="b${mine.v === v ? ' go' : ' soft'}" data-v="${v}">${t}</button>`).join('')}</div>
      <label class="ownnote">What’s different? (handshape, place, movement…)<textarea id="rvNote" rows="3" maxlength="600">${esc(mine.c || '')}</textarea></label>
      <div class="marks"><button class="b soft" data-a="adjust">${ICON.pen}Adjust this sign</button></div></div>`;
    $('rvKeys').innerHTML = `<span class="small" style="font-weight:800;margin-right:4px">Poses:</span>` + sg.keys.map((_, i) => `<button class="key" data-k="${i}">${i + 1}</button>`).join(' ');
    $('rvKeys').onclick = e => { const b = e.target.closest('[data-k]'); if (!b || !stage) return; stage.stop(); stage.pose(sg.keys[+b.dataset.k].p); $('rvKeys').querySelectorAll('.key').forEach(k => k.setAttribute('aria-pressed', k === b)); };
    body.onclick = e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.v) { R[id] = Object.assign(R[id] || {}, { v: b.dataset.v, t: Date.now() }); save(); if (b.dataset.v === 'ok' && !rv.auto) { rvMove(rv.filter === 'todo' ? 0 : 1); } else rvShow(false); return; }
      if (b.dataset.a === 'adjust') { sv.sel = base; sv.edit = true; sv.ki = 0; location.hash = 'signs'; }
    };
    $('rvNote').oninput = e => { R[id] = Object.assign(R[id] || {}, { c: e.target.value, t: Date.now() }); save(); };
    if (play) rvPlay();
  }
  function reviewNotes() {
    const set = SET(), R = D.reviews[LANG()] || {}, lines = ['# Sign review notes (' + (LANG() === 'asl' ? 'US' : LANG() === 'personal' ? 'Personal' : 'UK') + ' signs) – ' + new Date().toISOString().slice(0, 10), ''];
    for (const [v, t] of [['bad', 'Wrong'], ['maybe', 'Not sure'], ['ok', 'Looks right']]) {
      const ids = Object.keys(R).filter(k => R[k] && R[k].v === v && set[k]); if (!ids.length) continue;
      lines.push('## ' + t + ' (' + ids.length + ')', '');
      ids.forEach(k => { const w = byId(k.split('@')[0]); lines.push(`- **${w ? label(w) : k}** (\`${k}\`)${R[k].c ? ': ' + R[k].c.replace(/\n+/g, ' ') : ''}`); });
      lines.push('');
    }
    const unmarked = Object.keys(R).filter(k => R[k] && !R[k].v && R[k].c && set[k]);
    if (unmarked.length) { lines.push('## Comments without a mark', ''); unmarked.forEach(k => lines.push(`- \`${k}\`: ${R[k].c}`)); }
    return lines.join('\n');
  }
  addEventListener('keydown', e => {
    if (location.hash !== '#review' || !$('modal').hidden || /INPUT|TEXTAREA|SELECT/.test((e.target.tagName || ''))) return;
    if (e.key === 'ArrowRight') rvMove(1); else if (e.key === 'ArrowLeft') rvMove(-1); else if (e.key === ' ') { e.preventDefault(); rvPlay(); }
    else if (['1', '2', '3'].includes(e.key)) { const b = document.querySelector(`#rvBody [data-v="${['ok', 'bad', 'maybe'][+e.key - 1]}"]`); if (b) b.click(); }
  });

  /* ================= GAMES view (menu) – games themselves are in games.js ================= */
  /* id, colour class, title, description, picture */
  const GAMECARDS = [
    ['show', 'g1', 'Show me!', 'A word appears and your child signs it. A grown-up taps when it’s right.', '🙌'],
    ['guess', 'g2', 'What’s my sign?', 'Your character signs a word. Pick the right word from the choices.', '🤔'],
    ['balloons', 'g3', 'Balloon pop', 'Watch the sign, then pop the balloon with the right word before it floats away.', '🎈'],
    ['match', 'g5', 'Sign match', 'A memory game: turn over a card to see a sign, then find the word that matches.', '🃏'],
    ['bingo', 'g6', 'Sign bingo', 'Watch each sign and find it on your bingo card. Get a line to win!', '🎯'],
    ['monster', 'g7', 'Feed the monster', 'A hungry monster wants food. Watch the sign and feed it the right thing!', '👾'],
    ['wheel', 'g8', 'Spin the wheel', 'Spin the big wheel, then sign the word it lands on. A grown-up taps when it’s right.', '🎡'],
    ['yesno', 'g9', 'Yes or no?', 'Watch the sign. Is it the word on the screen? Thumbs up or thumbs down!', '👍'],
    ['train', 'g10', 'Sign train', 'Watch 2 or 3 signs in a row, then tap the carriages in the same order.', '🚂'],
    ['rocket', 'g11', 'Rocket launch', 'Every right answer adds a piece to the rocket. Finish it for blast off!', '🚀'],
    ['fish', 'g12', 'Go fishing', 'Watch the sign, then catch the fish with the right word.', '🎣'],
    ['pics', 'g13', 'Picture pick', 'Watch the sign, then tap the right picture. No reading needed!', '🖼️'],
    ['spot', 'g14', 'Sign spotter', 'Signs play one after another. Tap “That’s it!” when you see the one on the card.', '👀'],
    ['race', 'g15', 'Tortoise race', 'Every right answer zooms your car along. Can you beat the tortoise to the flag?', '🐢'],
    ['moles', 'g17', 'Pop-up pals', 'Watch the sign, then tap the pal holding the right word before it pops back down.', '🐹'],
    ['sort', 'g18', 'Sort it!', 'Watch the sign, then pop it in the right basket: food, animals, people…', '🧺'],
    ['clock', 'g19', 'Beat the clock', 'How many signs can you get right before the time runs out?', '⏱️'],
    ['frog', 'g20', 'Frog hop', 'Hop across the pond on the lily pad with the right word.', '🐸'],
    ['copy', 'g4', 'Copy cat', 'Your character signs; your child copies it. Great for learning brand-new signs.', '🐱']];
  /* Random first, then games played more than 5 times (most played first), then the rest */
  function gameCards() {
    const n = D.gamePlays || {}, idx = id => GAMECARDS.findIndex(g => g[0] === id);
    const list = GAMECARDS.slice().sort((a, b) => { const fa = (n[a[0]] || 0) > 5, fb = (n[b[0]] || 0) > 5; if (fa !== fb) return fa ? -1 : 1; if (fa) return (n[b[0]] - n[a[0]]) || idx(a[0]) - idx(b[0]); return idx(a[0]) - idx(b[0]); });
    const card = ([id, cls, t, d, art]) => `<button class="gc ${cls}" data-g="${id}"><span class="gt">${t}</span><span class="gd">${d}</span><span class="art" aria-hidden="true">${art}</span></button>`;
    return card(['random', 'g16 rnd', 'Random', 'Can’t choose? Play a surprise game!', '🎲']) + list.map(card).join('');
  }
  function stickerBook(st) {
    if (!st.length) return '<div class="stickerbook"><span class="none">No stickers yet – finish a game to earn one!</span></div>';
    const n = new Map(); st.forEach(x => n.set(x, (n.get(x) || 0) + 1)); const all = window.GAMES ? GAMES.STICKERS : [], left = all.filter(x => !n.has(x)).length;
    return `<p class="small mut" style="margin:4px 0 0;font-weight:700">${left ? `${n.size} of ${n.size + left} collected` : 'You’ve collected them all! 🏆'}</p><div class="stickerbook">${[...n].map(([x, c]) => `<span>${x}${c > 1 ? `<sup>×${c}</sup>` : ''}</span>`).join('')}${'<i aria-hidden="true">?</i>'.repeat(left)}</div>`;
  }
  views.games = function () {
    const st = D.stickers;
    $('main').innerHTML = `<h1>Games</h1><p class="mut" style="font-weight:700;margin:6px 0 0">Short, happy rounds. Each finished game earns a sticker for the sticker book.</p>
      <div class="gamecards">${gameCards()}</div>
      ${canEdit() ? '' : '<div hidden>'}<h2 style="margin-top:22px">Which words?</h2>
      <div class="chips" id="poolChips" style="margin-top:8px">${[['learning', 'Known + starred'], ['known', 'Known signs'], ['starred', 'Starred to learn'], ['all', 'All signs']].map(([v, t]) => `<button class="chip" data-p="${v}" aria-pressed="${S().game.pool === v}">${t}</button>`).join('')}</div>
      <p class="small mut" id="poolInfo"></p>${canEdit() ? '' : '</div>'}
      <h2 style="margin-top:18px">Sticker book</h2>${stickerBook(st)}`;
    const info = () => { const n = window.GAMES ? GAMES.pool().length : 0; $('poolInfo').textContent = `${n} word${n === 1 ? '' : 's'} in play. Change rounds and choices in Settings → Games.`; };
    $('poolChips').onclick = e => { const b = e.target.closest('[data-p]'); if (!b) return; if (!canEdit()) { askUnlock(); return; } S().game.pool = b.dataset.p; save(); $('poolChips').querySelectorAll('.chip').forEach(c => c.setAttribute('aria-pressed', c.dataset.p === S().game.pool)); info(); };
    document.querySelector('.gamecards').onclick = e => { const b = e.target.closest('[data-g]'); if (b) location.hash = 'game-' + b.dataset.g; };
    info();
  };

  /* ================= grown-up lock ================= */
  let unlocked = false, lastUse = Date.now();
  function canEdit() { return unlocked; }
  ['pointerdown', 'keydown'].forEach(ev => addEventListener(ev, () => { lastUse = Date.now(); }, true));
  setInterval(() => { if (unlocked && Date.now() - lastUse > 15 * 60 * 1000) { unlocked = false; updateLock(); if (!$('modal').hidden) closeModal(); refreshView(); } }, 30000);
  function updateLock() { const b = $('lockBtn'); if (!b) return; b.innerHTML = unlocked ? ICON.unlock : ICON.lock; b.setAttribute('aria-label', unlocked ? 'Grown-up mode is on – tap to lock' : 'Locked – grown-ups tap to unlock'); b.title = unlocked ? 'Lock' : 'Unlock (grown-ups)'; b.classList.toggle('open', unlocked); document.documentElement.toggleAttribute('data-unlocked', !!unlocked); if (stage && current === 'signs') setTimeout(() => stage.layout(), 0); }
  function askUnlock(then) {
    const pin = S().pin; const a = 3 + Math.floor(Math.random() * 7), b = 3 + Math.floor(Math.random() * 7);
    openModal('Grown-ups only', `<p style="margin-top:0;font-weight:700">${pin ? 'Enter the PIN to unlock.' : `To unlock, what is <span style="font-size:24px">${a} × ${b}</span>?`}</p>
      <form id="ulForm" class="row" style="display:flex;gap:8px;flex-wrap:wrap"><input type="${pin ? 'password' : 'text'}" id="ulIn" inputmode="numeric" autocomplete="off" aria-label="${pin ? 'PIN' : 'Answer'}" style="width:160px;font-size:22px"><button class="b go">Unlock</button></form><p id="ulMsg" class="small" style="color:var(--no);font-weight:700;min-height:1.5em"></p>
      <p class="small mut">Unlocking lets you tick words, write notes, adjust signs and change settings. It locks again after 15 minutes without use.</p>`, body => {
      const inp = $('ulIn'); setTimeout(() => inp.focus(), 50);
      $('ulForm').onsubmit = e => { e.preventDefault(); const v = inp.value.trim(); if (pin ? v === pin : +v === a * b) { unlocked = true; lastUse = Date.now(); updateLock(); closeModal(); refreshView(); toast('Unlocked for grown-ups'); if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => { }); if (then) then(); } else { $('ulMsg').textContent = 'Not quite – try again.'; inp.value = ''; inp.focus(); } };
    });
  }
  function toggleLock() { if (unlocked) { unlocked = false; sv.edit = false; updateLock(); refreshView(); toast('Locked'); } else askUnlock(); }

  /* ================= modal ================= */
  let onModalClose = null, modalFrom = null;
  function openModal(title, html, bind, onClose, cls) {
    if ($('modal').hidden) modalFrom = document.activeElement;
    document.documentElement.classList.add('modal-open'); document.querySelector('.bar').inert = $('main').inert = true;
    $('modalTitle').textContent = title; $('modal').querySelector('.sheet').className = 'sheet ' + (cls || '');
    $('modalBody').innerHTML = html; $('modal').hidden = false; $('modalBody').scrollTop = 0; onModalClose = onClose || null; if (bind) bind($('modalBody')); $('modalClose').focus();
  }
  function closeModal() {
    document.documentElement.classList.remove('modal-open'); document.querySelector('.bar').inert = $('main').inert = false;
    const cb = onModalClose; onModalClose = null; if (cb) cb();
    $('modal').hidden = true; $('modalBody').innerHTML = '';
    if (modalFrom && modalFrom.isConnected) modalFrom.focus({ preventScroll: true }); modalFrom = null;
  }
  $('modalClose').onclick = closeModal;
  $('modal').addEventListener('click', e => { if (e.target === $('modal')) closeModal(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !$('modal').hidden) closeModal(); });

  /* ================= character picker ================= */
  const thumbs = {};
  function thumbFor(sel) { const k = JSON.stringify(sel); if (!thumbs[k]) { try { thumbs[k] = STAGE.thumbnail(sel, 150); } catch (e) { thumbs[k] = ''; } } return thumbs[k]; }
  function openChar() {
    const homeSlot = HOST.parentElement;
    const same = (a, b) => a && b && a.type === b.type && a.variant === b.variant && (a.tone ?? null) === (b.tone ?? null) && (a.outfit || null) === (b.outfit || null);
    let tab = (D.favs || []).some(f => same(f, S().char)) ? 'fav' : S().char.type, run = 0;
    const list = () => {
      const c = S().char, favs = D.favs || [], T = CHARS.TYPES.find(t => t.id === (tab === 'fav' ? c.type : tab)) || CHARS.TYPES[0];
      $('cvars').innerHTML = tab === 'fav'
        ? (favs.length ? `<div class="vars">${favs.map((f, i) => { const FT = CHARS.TYPES.find(t => t.id === f.type), FV = FT && FT.variants.find(v => v.id === f.variant); return FV ? `<button class="var" data-fav="${i}" aria-pressed="${same(f, c)}"><img alt="" data-sel='${esc(JSON.stringify(f))}'><span>${esc(FV.name)}</span></button>` : ''; }).join('')}</div>`
          : '<p class="small mut" style="margin:10px 0 0">Characters you use for a few signs will appear here, so they’re quick to find again.</p>')
        : `<div class="vars">${T.variants.map(v => `<button class="var" data-v="${v.id}" aria-pressed="${c.type === T.id && c.variant === v.id}"><img alt="" data-sel='${esc(JSON.stringify({ type: T.id, variant: v.id }))}'><span>${esc(v.name)}</span></button>`).join('')}</div>`;
      // thumbnails rendered one by one so the dialog opens instantly
      const imgs = [...$('cvars').querySelectorAll('img[data-sel]')], me = ++run; let i = 0;
      const next = () => { if (me !== run || i >= imgs.length || !imgs[i].isConnected) return; imgs[i].src = thumbFor(JSON.parse(imgs[i].dataset.sel)); i++; setTimeout(next, 10); }; next();
    };
    const opts = () => {
      const c = S().char, T = CHARS.TYPES.find(t => t.id === c.type) || CHARS.TYPES[0];
      $('copts').innerHTML = `${T.skinOpt ? `<div class="set"><span class="lbl">${T.skinOpt === 'fur' ? 'Fur shade' : 'Skin tone'}</span><div class="row"><button class="b soft" data-tone="" aria-pressed="${c.tone == null}">Default</button>${CHARS.TONES.map((t, i) => `<button class="sw" data-tone="${i}" aria-pressed="${c.tone === i}" aria-label="Shade ${i + 1}" style="background:${T.skinOpt === 'fur' ? CHARS.shade(T.variants.find(v => v.id === c.variant).fur, [1.35, 1.2, 1.05, .9, .75, .6][i]) : t}"></button>`).join('')}</div></div>` : ''}
        <div class="set"><span class="lbl">${esc(T.outfitLabel)}</span><div class="row"><button class="b soft" data-out="" aria-pressed="${!c.outfit}">Default</button>${CHARS.OUTFITS.map((o, i) => `<button class="sw" data-out="${o}" aria-pressed="${c.outfit === o}" aria-label="Colour ${i + 1}" style="background:${o}"></button>`).join('')}</div></div>
        <div class="set"><span class="lbl">Background</span><div class="row">${STAGE.BGS.map(b => `<button class="bgsw" data-bg="${b.id}" aria-pressed="${S().bg === b.id}" aria-label="${esc(b.name)}" title="${esc(b.name)}" style="background:${b.css}"></button>`).join('')}</div></div>`;
    };
    openModal('Choose a character', `<div class="cpick"><div class="cprev"><div id="cslot"></div></div><div class="types" id="ctypes" role="group" aria-label="Kinds of character">${[['fav', '★ Favourites']].concat(CHARS.TYPES.map(t => [t.id, t.name])).map(([id, n]) => `<button class="chip" data-t="${id}" aria-pressed="${id === tab}">${esc(n)}</button>`).join('')}</div><div id="cvars"></div><div id="copts"></div></div>`, body => {
      mountStage($('cslot')); if (stage) stage.set({ view: 'front' }); list(); opts();
      const on = body.querySelector('#ctypes [aria-pressed=true]'); if (on) $('ctypes').scrollLeft = on.offsetLeft - $('ctypes').offsetLeft - 20;
      body.onclick = e => {
        const b = e.target.closest('button'); if (!b) return; const c = S().char;
        if (b.dataset.t) { tab = b.dataset.t; $('ctypes').querySelectorAll('.chip').forEach(x => x.setAttribute('aria-pressed', x === b)); list(); return; }
        if (b.dataset.bg) { S().bg = b.dataset.bg; save(); applyStage(); body.querySelectorAll('[data-bg]').forEach(x => x.setAttribute('aria-pressed', x === b)); return; }
        if (b.dataset.fav != null) { S().char = clone(D.favs[+b.dataset.fav]); }
        else if (b.dataset.v) { S().char = { type: tab, variant: b.dataset.v, tone: c.type === tab ? c.tone : null, outfit: null }; }
        else if (b.dataset.tone != null) c.tone = b.dataset.tone === '' ? null : +b.dataset.tone;
        else if (b.dataset.out != null) c.outfit = b.dataset.out || null;
        else return;
        save(); applyChar(); if (stage) { stage.stop(); stage.cheer(); }
        body.querySelectorAll('.var').forEach(x => x.setAttribute('aria-pressed', b.classList.contains('var') ? x === b : x.dataset.fav != null ? same(D.favs[+x.dataset.fav], S().char) : x.getAttribute('aria-pressed') === 'true'));
        const f = b.dataset.tone != null ? `[data-tone="${b.dataset.tone}"]` : b.dataset.out != null ? `[data-out="${b.dataset.out}"]` : ''; opts(); if (f) { const n = $('copts').querySelector(f); if (n) n.focus(); }
      };
    }, () => { if (homeSlot && homeSlot.isConnected) { mountStage(homeSlot); if (stage) stage.set({ view: current === 'signs' || current === 'review' ? S().view : 'front' }); } else route(); }, 'wide');
  }
  $('charBtn').onclick = openChar;

  /* ================= settings ================= */
  const REQ_EMAIL = 'sign-pals@f.redmond.email';
  const STABS = [['signs', 'Signs'], ['looks', 'Looks'], ['sound', 'Sound'], ['games', 'Games'], ['grown', 'Grown-ups'], ['about', 'About']];
  let setTab = 'signs';
  function openSettings() {
    if (!canEdit()) { askUnlock(openSettings); return; }
    const s = S();
    const seg = (key, opts, sub) => `<div class="seg" role="group">${opts.map(([v, t]) => `<button data-k="${key}" data-v="${v}" aria-pressed="${String(sub ? s[sub][key] : s[key]) === String(v)}"${sub ? ` data-sub="${sub}"` : ''}>${t}</button>`).join('')}</div>`;
    const il = (lbl, body) => `<div class="set il"><span class="lbl">${lbl}</span>${body}</div>`;
    const tog = (key, t) => `<label class="toggle"><input type="checkbox" data-tog="${key}" ${s[key] ? 'checked' : ''}>${t}</label>`;
    const voices = ('speechSynthesis' in window) ? speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang)) : [];
    openModal('Settings', `
      <div class="stabs" role="tablist" aria-label="Settings">${STABS.map(([k, t]) => `<button role="tab" id="st-${k}" aria-controls="sp-${k}" data-stab="${k}" aria-selected="${setTab === k}" tabindex="${setTab === k ? 0 : -1}">${t}</button>`).join('')}</div>
      <div class="stab" role="tabpanel" id="sp-signs" aria-labelledby="st-signs" data-tab="signs"${setTab === 'signs' ? '' : ' hidden'}>
      ${il('Spellings and speech', seg('words', [['auto', 'Match sign language'], ['gb', 'UK English'], ['us', 'US English']]))}
      ${il('Signing hand', seg('hand', [['right', 'Right-handed'], ['left', 'Left-handed (mirror)']]))}
      ${il('Signing speed', seg('speed', [[.5, 'Slow'], [.75, 'Steady'], [1, 'Normal'], [1.25, 'Quick']]))}
      <div class="set togs">${tog('loop', 'Repeat each sign')}${tog('showConf', 'Show how sure each sign is')}</div>
      <div class="set il"><span class="lbl">Sign language</span><div class="row"><div class="seg" role="group">${[['uk', 'UK'], ['asl', 'US']].map(([v, t]) => `<button data-k="lang" data-v="${v}" aria-pressed="${s.lang === v}">${t}</button>`).join('')}<button id="langOther" aria-pressed="false">Other</button><button data-k="lang" data-v="personal" aria-pressed="${s.lang === 'personal'}">Personal</button></div></div>
        <div id="reqMsg" style="flex-basis:100%"></div>
        <p class="small mut" style="flex-basis:100%;margin:0">Looking for Makaton? The Makaton Charity’s licence doesn’t allow me to distribute their signs. However, you can use the signs for personal or family use. Choose Personal above for instructions on downloading from their library and having AI build the import file.</p></div>
      <div id="persWrap"${s.lang === 'personal' ? '' : ' hidden'}>${personalSection()}</div>
      </div><div class="stab" role="tabpanel" id="sp-looks" aria-labelledby="st-looks" data-tab="looks"${setTab === 'looks' ? '' : ' hidden'}>
      ${il('Theme', seg('theme', [['auto', 'Auto'], ['light', 'Light'], ['dark', 'Dark']]))}
      <div class="set togs">${tog('pics', 'Show pictures with words')}${tog('big', 'Bigger text')}${tog('reduce', 'Less movement (no confetti)')}</div>
      </div><div class="stab" role="tabpanel" id="sp-sound" aria-labelledby="st-sound" data-tab="sound"${setTab === 'sound' ? '' : ' hidden'}>
      <div class="set togs">${tog('speak', 'Say the word out loud when signing')}${tog('sfx', 'Game sounds')}</div>
      ${voices.length ? il('<label for="voice">Voice</label>', `<select id="voice"><option value="">Best match</option>${voices.map(v => `<option${v.name === s.voice ? ' selected' : ''}>${esc(v.name)}</option>`).join('')}</select>`) : ''}
      </div><div class="stab" role="tabpanel" id="sp-games" aria-labelledby="st-games" data-tab="games"${setTab === 'games' ? '' : ' hidden'}>
      ${il('Rounds', seg('rounds', [[5, '5'], [8, '8'], [12, '12']], 'game'))}
      ${il('Choices', seg('choices', [[2, '2'], [3, '3'], [4, '4']], 'game'))}
      <div class="set" id="stkWrap">${stickerEdit()}</div>
      </div><div class="stab" role="tabpanel" id="sp-grown" aria-labelledby="st-grown" data-tab="grown"${setTab === 'grown' ? '' : ' hidden'}>
      <div class="set il"><span class="lbl">Lock PIN</span>
        <div class="row"><input type="text" id="pinIn" inputmode="numeric" maxlength="8" placeholder="${s.pin ? 'PIN set – type a new one' : 'Optional PIN (4–8 numbers)'}" aria-label="PIN" style="width:250px"><button class="b soft" id="pinSave">${s.pin ? 'Delete PIN' : 'Save PIN'}</button></div></div>
      ${window.SYNC ? SYNC.section() : ''}
      <div class="set"><span class="lbl">Back up and move</span>
        <div class="row"><span class="small" style="font-weight:800;min-width:56px">File:</span><button class="b soft" id="expFile">Download backup</button><label class="b soft" style="cursor:pointer">Restore from file<input type="file" id="impFile" accept=".json,application/json" hidden></label></div>
        <p class="small mut" style="margin:4px 0 0">Everything: words, notes, settings, sign changes, stickers, game counts and your personal set. Restoring replaces what’s on this device.</p>
        <div class="row" style="margin-top:12px"><span class="small" style="font-weight:800;min-width:56px">Words:</span><button class="b soft" id="progCopy">Copy our-words code</button></div>
        <textarea id="progText" rows="2" placeholder="Paste an our-words code here" style="margin-top:8px"></textarea><div class="row" style="margin-top:6px"><button class="b soft" id="progMerge">Add to this device</button><button class="b soft" id="progReplace">Replace this device’s words</button></div>
        <div id="progOut"></div><div id="expOut"></div>
        <div class="row" style="margin-top:12px"><button class="b soft dan" id="resetAll">Reset everything</button></div>${window.SYNC && SYNC.on() ? '<p class="small mut" style="margin:4px 0 0">Resetting also stops syncing on this device. Your other devices keep their words.</p>' : ''}</div>
      </div><div class="stab" role="tabpanel" id="sp-about" aria-labelledby="st-about" data-tab="about"${setTab === 'about' ? '' : ' hidden'}>
      <div class="set"><p style="margin-top:0">The animations were made from written descriptions and are not official. Each sign shows how sure the app is. If your child’s school or therapist signs something differently, use theirs and adjust the sign here.</p><div class="row" style="margin-top:12px"><button class="b soft" id="aboutBtn">Licences and sources</button></div></div></div>`, body => {
      body.onclick = e => {
        const b = e.target.closest('button'); if (!b) return;
        if (b.dataset.k) { const v = isNaN(+b.dataset.v) ? b.dataset.v : +b.dataset.v; if (b.dataset.sub) s[b.dataset.sub][b.dataset.k] = v; else s[b.dataset.k] = v; b.parentElement.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); if (b.dataset.k === 'lang') { $('persWrap').hidden = v !== 'personal'; $('reqMsg').innerHTML = ''; } save(); applyAll(); return; }
        if (b.dataset.stab) { setTab = b.dataset.stab; body.querySelectorAll('[data-stab]').forEach(x => { x.setAttribute('aria-selected', x === b); x.tabIndex = x === b ? 0 : -1; }); body.querySelectorAll('.stab').forEach(x => x.hidden = x.dataset.tab !== setTab); body.scrollTop = 0; return; }
        if (personalClick(b, body)) return;
        if (window.SYNC && SYNC.click(b)) return;
        if (b.dataset.stk != null) { const before = snap(); D.stickers.splice(+b.dataset.stk, 1); save(); $('stkWrap').innerHTML = stickerEdit(); undoable(before, 'Sticker removed'); return; }
        if (b.id === 'stkClear') { if (b.dataset.arm !== '1') { b.dataset.arm = '1'; b.textContent = 'Tap again to remove them all'; return; } const before = snap(); D.stickers = []; save(); $('stkWrap').innerHTML = stickerEdit(); undoable(before, 'Stickers removed'); return; }
        if (b.id === 'progCopy') { encodeProgress().then(code => copyText(code, 'progOut')); return; }
        if (b.id === 'progMerge' || b.id === 'progReplace') { pasteProgress($('progText').value, b.id === 'progReplace'); return; }
        if (b.id === 'langOther') { const m = $('reqMsg'), open = !m.innerHTML; const subj = encodeURIComponent('Sign Pals: please add another sign language'); m.innerHTML = open ? `<div class="detail" style="margin-top:8px"><b>Other sign languages aren’t in Sign Pals yet.</b><p style="margin:6px 0 0">To ask for one, email <a href="mailto:${REQ_EMAIL}?subject=${subj}">${REQ_EMAIL}</a></p></div>` : ''; return; }
        if (b.id === 'pinSave') { const v = ($('pinIn').value || '').trim(); if (v && !/^\d{4,8}$/.test(v)) { toast('Use 4 to 8 numbers'); return; } s.pin = v; save(); $('pinIn').value = ''; $('pinIn').placeholder = v ? 'PIN set – type a new one' : 'Optional PIN (4–8 numbers)'; b.textContent = v ? 'Delete PIN' : 'Save PIN'; toast(v ? 'PIN saved' : 'PIN deleted – a sum is used instead'); return; }
        if (b.id === 'aboutBtn') { closeModal(); openAbout(); return; }
        if (b.id === 'expFile') { const blob = new Blob([JSON.stringify(exportData(), null, 1)], { type: 'application/json' }); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'sign-pals-backup-' + new Date().toISOString().slice(0, 10) + '.json'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); toast('Backup downloaded'); return; }
        if (b.id === 'resetAll') { if (b.dataset.arm !== '1') { b.dataset.arm = '1'; b.textContent = 'Tap again to erase everything'; return; } const before = snap(); if (window.SYNC) SYNC.leave(); D = fresh(); sv.sel = null; save(); closeModal(); applyAll(); route(); undoable(before, 'Everything reset'); return; }
        if (b.id === 'impGo' && pendingImport) { const before = snap(), d = pendingImport; pendingImport = null; D = merge(Object.assign({}, D, d, { settings: Object.assign({}, D.settings, d.settings || {}) })); sv.sel = null; save(); closeModal(); applyAll(); route(); undoable(before, 'Backup restored'); return; }
        if (b.id === 'impNo') { pendingImport = null; $('expOut').innerHTML = ''; }
      };
      body.onkeydown = e => { const t = e.target.closest('[data-stab]'); if (!t || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return; const all = [...body.querySelectorAll('[data-stab]')], n = all[(all.indexOf(t) + (e.key === 'ArrowRight' ? 1 : -1) + all.length) % all.length]; n.click(); n.focus(); };
      body.oninput = e => { if (e.target.id === 'pinIn') $('pinSave').textContent = !e.target.value.trim() && s.pin ? 'Delete PIN' : 'Save PIN'; };
      body.onchange = e => {
        const t = e.target;
        if (t.dataset.syncg && window.SYNC) { SYNC.toggle(t); return; }
        if (t.dataset.tog) { s[t.dataset.tog] = t.checked; save(); applyAll(); }
        if (t.id === 'persFile' && t.files[0]) { const r = new FileReader(); r.onload = () => personalUpload(r.result); r.readAsText(t.files[0]); t.value = ''; }
        if (t.id === 'voice') { s.voice = t.value; save(); speak('Hello'); }
        if (t.id === 'impFile' && t.files[0]) { const r = new FileReader(); r.onload = () => importText(r.result); r.readAsText(t.files[0]); t.value = ''; }
      };
      if (window.SYNC) SYNC.drawQr();
    }, refreshView, 'narrow');
  }
  function stickerEdit() {
    const st = D.stickers;
    return `<span class="lbl">Sticker book</span>${st.length ? `<p class="small mut" style="margin:0 0 6px">Tap a sticker to remove it (for example after testing a game).</p><div class="stkedit">${st.map((x, i) => `<button data-stk="${i}" aria-label="Remove this sticker">${x}</button>`).join('')}</div><div class="row" style="margin-top:6px"><button class="b soft dan" id="stkClear">Remove all ${st.length}</button></div>` : '<p class="small mut" style="margin:0">No stickers yet.</p>'}`;
  }
  /* ================= personal sign sets ================= */
  function personalSection() {
    const p = PERS(), n = p ? Object.keys(p.signs).length : 0, un = p ? Object.values(p.signs).filter(x => x.unchecked).length : 0;
    return `<div class="set"><span class="lbl">Personal sign set</span>
      ${p ? `<p class="small" style="font-weight:700;margin:0 0 8px">${n} sign${n === 1 ? '' : 's'} changed and ${(p.checked || []).length} checked as the same as the ${p.base === 'asl' ? 'US' : 'UK'} signs.${un ? ` ${un} of the changed signs ${un === 1 ? 'hasn’t' : 'haven’t'} been checked yet.` : ''}</p>` : `<p class="small mut" style="margin:0 0 8px">No personal set on this device yet, so the UK signs are used.</p>`}
      <ol class="steps">
        <li><button class="b soft" id="dlGo">Download template</button> <span class="small mut">based on ${p && p.base === 'asl' ? 'US' : 'UK'}</span></li>
        <li>For Makaton: join as a <b>Premium</b> member at <a href="https://makaton.org" target="_blank" rel="noopener">makaton.org</a>.</li>
        <li>Makaton Library → Browse → Core Vocabulary → each Stage → Type of Asset: <b>2) Signs</b>.</li>
        <li>Tick the box to select all → Download → Web → Medium (800 × 800). Each download takes several minutes to generate. Limit of 150 files per calendar month, so download over 3 months.</li>
        <li>Give an AI that can read pictures (e.g. Claude) the template and one stage’s drawings (one zip) at a time, with this instruction: <button class="b soft" id="mkCopy" style="margin-top:4px">Copy instruction</button><span id="mkCopyOut"></span></li>
        <li>Save the AI’s reply as a file, upload it and choose <b>Add to your set</b>. Repeat steps 5–6 for each stage: <label class="b soft" style="cursor:pointer;margin-top:4px">Upload set<input type="file" id="persFile" accept=".json,.txt,.md,application/json,text/plain" hidden></label> or paste it: <textarea id="persPasteText" rows="2" placeholder="Paste the reply here" style="margin-top:6px"></textarea><button class="b soft" id="persPasteGo" style="margin-top:6px">Use pasted set</button></li>
        <li>To use the set on another device: Grown-ups → <b>Download backup</b> here, then <b>Restore from file</b> there. (This copies everything, including Our words.)</li>
        <li>Review every sign for accuracy: play each one and compare it with its drawing, as AI makes mistakes. The filter on the Signs page can show just the signs <b>Checked for our set</b> or <b>Not checked yet</b>. Fix any that are wrong with <b>Adjust sign</b>.</li>
      </ol>
      <div id="persOut"></div>
      </div>`;
  }
  const download = (name, text, type) => { const blob = new Blob([text], { type: type || 'application/json' }); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); };
  function personalClick(b, body) {
    const out = $('persOut');
    if (b.id === 'dlGo') {
      const p = PERS(), base = p ? p.base : 'uk';
      out.innerHTML = '<p class="small mut">Getting the sign descriptions…</p>';
      PERSONAL.loadSource(err => {
        if (err) { out.innerHTML = `<p class="small">${esc(err.message)}</p>`; return; }
        const words = allWords().map(w => ({ id: w.id, label: label(w), topic: CAT[w.cat] || w.cat }));
        const doc = PERSONAL.instructions({ base, personal: null, words });
        download('sign-pals-template-' + base + '.json', JSON.stringify(doc, null, 1));
        out.innerHTML = `<p class="small">Downloaded ${doc.signs.length} signs. Give the file to an AI assistant with what you want changed, save its reply as a file, then upload it here.</p>`;
      });
      return true;
    }
    if (b.id === 'mkCopy') { copyText(AI_PROMPT, 'mkCopyOut'); return true; }
    if (b.id === 'persPasteGo') { const t = ($('persPasteText').value || '').trim(); if (t) personalUpload(t); return true; }
    if (b.dataset.pmode) { personalApply(b.dataset.pmode); return true; }
    return false;
  }
  let pending = null;
  function personalUpload(text) {
    const out = $('persOut'); if (!out) return;
    out.innerHTML = '<p class="small mut">Reading the file…</p>';
    PERSONAL.loadSource(err => {
      if (err) { out.innerHTML = `<p class="small">${esc(err.message)}</p>`; return; }
      let parsed; try { parsed = PERSONAL.parseText(text); } catch (e) { out.innerHTML = `<div class="detail" style="margin-top:8px"><b>That didn’t work.</b><p class="small" style="margin:6px 0 0">${esc(e.message)}</p></div>`; return; }
      const known = new Set(allWords().map(w => w.id)), r = PERSONAL.check(parsed, known), p = PERS();
      pending = { parsed, r };
      const nameOf = id => { const w = byId(id.split('@')[0]); return w ? label(w) + (id.includes('@') ? ' (version ' + id.split('@')[1] + ')' : '') : id; };
      const canAdd = p && p.base === parsed.base;
      const already = canAdd ? r.ok.filter(x => p.signs[x.id] && (p.signs[x.id].desc || '') === (x.src.desc || '')).length : 0;
      const prevChk = canAdd ? new Set([...(p.checked || []), ...Object.keys(p.signs)]) : new Set();
      const fresh = r.ok.filter(x => !prevChk.has(x.id)).length + r.checkedSame.filter(id => !prevChk.has(id)).length;
      const loose = r.ok.filter(x => x.src.unchecked).length;
      const warn = !r.ok.length && !r.checkedSame.length ? `<p class="small" style="margin:6px 0 0;font-weight:700">Nothing in this file is changed or checked. To start your set again from the ${parsed.base === 'asl' ? 'US' : 'UK'} signs, choose Replace.</p>`
        : canAdd && !fresh && !loose ? `<p class="small" style="margin:6px 0 0;font-weight:700">Nothing new here – every sign in this file is already in your set. The AI may not have compared the new drawings. Try one stage (one zip) at a time.</p>` : '';
      out.innerHTML = `<div class="detail" style="margin-top:8px"><b>This file</b> (based on the ${parsed.base === 'asl' ? 'US' : 'UK'} signs)
        <p class="small" style="margin:6px 0 0">${r.ok.length} changed sign${r.ok.length === 1 ? '' : 's'} ready${already ? ` (${already} already in your set)` : ''}${r.checkedSame.length ? ` · ${r.checkedSame.length} checked and unchanged` : ''}${r.same ? ` · ${r.same} the same as before` : ''}${r.unknown.length ? ` · ${r.unknown.length} not recognised` : ''}${r.bad.length ? ` · ${r.bad.length} with problems (left out)` : ''}.</p>
        ${loose ? `<p class="small" style="margin:6px 0 0">${loose} of the changed signs ${loose === 1 ? 'is' : 'are'} marked in the file as <b>not</b> compared with a drawing, so ${loose === 1 ? 'it' : 'they'} won’t get a tick.</p>` : ''}
        ${warn}${canAdd ? '<p class="small mut" style="margin:4px 0 0">“Add” keeps what’s already checked. “Replace” starts the set again from this file.</p>' : ''}
        ${r.ok.length ? `<p class="small mut" style="margin:4px 0 0">${r.ok.slice(0, 30).map(x => esc(nameOf(x.id))).join(', ')}${r.ok.length > 30 ? '…' : ''}</p>` : ''}
        ${r.bad.length ? `<details style="margin-top:6px"><summary class="small">Problems</summary><ul class="small">${r.bad.slice(0, 40).map(x => `<li><b>${esc(nameOf(x.id))}</b>: ${esc(x.errs.join('; '))}</li>`).join('')}</ul><p class="small mut">You can paste these problems back to the AI and ask it to fix them.</p></details>` : ''}
        ${r.unknown.length ? `<p class="small mut">Not recognised: ${esc(r.unknown.slice(0, 12).join(', '))}</p>` : ''}
        <div class="row" style="margin-top:8px">${r.ok.length || r.checkedSame.length || (canAdd && r.sameIds.length) ? (canAdd ? `<button class="b go" data-pmode="add">Add to your set</button><button class="b soft" data-pmode="replace">Replace it</button>` : `<button class="b go" data-pmode="replace">Use these signs</button>`) : ''}</div><div id="persProg"></div></div>`;
    });
  }
  function personalApply(mode, fromGuide) {
    if (!pending) return; const { parsed, r } = pending, prog = $('persProg');
    $('persOut').querySelectorAll('[data-pmode]').forEach(x => x.disabled = true);
    PERSONAL.compile(r.ok, (i, n) => { if (prog) prog.innerHTML = `<div class="small" style="margin-top:8px">Animating signs: ${i} of ${n}</div><div class="pbar"><i style="width:${n ? Math.round(i / n * 100) : 100}%"></i></div>`; }, (err, res, fails) => {
      if (err) { prog.innerHTML = `<p class="small">${esc(err.message)}</p>`; return; }
      const old = PERS(), signs = mode === 'add' && old ? Object.assign({}, old.signs) : {};
      if (mode === 'add') r.sameIds.forEach(id => delete signs[id]);
      Object.assign(signs, res);
      const chk = new Set(mode === 'add' && old ? (old.checked || []) : []); r.checkedSame.forEach(id => chk.add(id)); Object.keys(signs).forEach(id => chk.delete(id));
      D.personal = { base: parsed.base, made: Date.now(), signs, checked: [...chk] };
      for (const id in res) delete D.edits.personal[id];
      S().lang = 'personal'; pending = null; save(); applyAll();
      { const n = Object.keys(res).length + r.checkedSame.length; toast(n ? `${n} sign${n === 1 ? '' : 's'} ${mode === 'add' ? 'added' : 'in your set'}` : 'Your set now starts from the ' + (parsed.base === 'asl' ? 'US' : 'UK') + ' signs'); }
      closeModal(); openSettings();
      if (fails.length) setTimeout(() => { const o = $('persOut'); if (o) o.innerHTML = `<p class="small">${fails.length} sign(s) couldn’t be animated and were left out: ${esc(fails.map(f => f.id).join(', '))}</p>`; }, 50);
    });
  }
  /* ================= our-words code (copy between devices) ================= */
  const PROG_TAG = 'SIGNPALS-WORDS-1:';
  const b64u = bytes => { let s = ''; bytes.forEach(c => s += String.fromCharCode(c)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  const unb64u = t => { t = t.replace(/-/g, '+').replace(/_/g, '/'); while (t.length % 4) t += '='; const s = atob(t); return Uint8Array.from(s, c => c.charCodeAt(0)); };
  async function squeeze(bytes, dir) { const S = dir ? CompressionStream : DecompressionStream; const st = new Blob([bytes]).stream().pipeThrough(new S('deflate-raw')); return new Uint8Array(await new Response(st).arrayBuffer()); }
  async function encodeProgress() {
    const P0 = P(), keys = o => Object.keys(o || {}).filter(k => o[k]);
    const data = { k: keys(P0.k), u: keys(P0.u), p: keys(P0.p), n: P0.n || {}, ver: P0.ver || {}, custom: P0.custom || [] };
    const raw = new TextEncoder().encode(JSON.stringify(data));
    if (window.CompressionStream) { try { return PROG_TAG + 'z' + b64u(await squeeze(raw, true)); } catch (e) {} }
    return PROG_TAG + 'j' + b64u(raw);
  }
  async function decodeProgress(text) {
    text = String(text || '').replace(/\s+/g, '');
    const i = text.indexOf(PROG_TAG); if (i < 0) throw new Error('That isn’t an our-words code. It should start with ' + PROG_TAG);
    const body = text.slice(i + PROG_TAG.length), kind = body[0];
    let bytes = unb64u(body.slice(1));
    if (kind === 'z') { if (!window.DecompressionStream) throw new Error('This browser is too old to read the code. Use a backup file instead.'); bytes = await squeeze(bytes, false); }
    const d = JSON.parse(new TextDecoder().decode(bytes));
    const arr = v => Array.isArray(v) ? v.filter(x => typeof x === 'string') : [];
    return { k: arr(d.k), u: arr(d.u), p: arr(d.p), n: d.n && typeof d.n === 'object' ? d.n : {}, ver: d.ver && typeof d.ver === 'object' ? d.ver : {}, custom: Array.isArray(d.custom) ? d.custom.filter(c => c && c.id && c.label && c.cat).map(c => ({ id: String(c.id), cat: String(c.cat), label: String(c.label).slice(0, 60), pic: c.pic })) : [] };
  }
  async function pasteProgress(text, replace) {
    const out = $('progOut');
    let d; try { d = await decodeProgress(text); } catch (e) { out.innerHTML = `<p class="small">${esc(e.message || 'That code couldn’t be read. Copy it again and paste the whole thing.')}</p>`; return; }
    const P0 = P(), before = snap();
    if (replace) { P0.k = {}; P0.u = {}; P0.p = {}; P0.n = {}; P0.ver = {}; P0.custom = []; }
    const mine = new Map((P0.custom || []).map(c => [c.id, c])); d.custom.forEach(c => mine.set(c.id, Object.assign({}, mine.get(c.id) || {}, c))); P0.custom = [...mine.values()];
    d.k.forEach(id => P0.k[id] = 1); d.u.forEach(id => P0.u[id] = 1); d.p.forEach(id => P0.p[id] = 1);
    for (const id in d.n) if (d.n[id]) P0.n[id] = String(d.n[id]).slice(0, 500);
    for (const id in d.ver) P0.ver[id] = d.ver[id];
    save(); applyAll(); undoable(before, replace ? 'Words replaced' : 'Words added');
    out.innerHTML = `<p class="small">Done: ${d.k.length} known signs, ${d.u.length} we can read, ${d.p.length} starred${d.custom.length ? `, ${d.custom.length} of your own words` : ''} ${replace ? 'now on this device' : 'added to this device'}.</p>`;
    $('progText').value = '';
  }

  /* ================= request for the AI (personal sets) ================= */
  const AI_PROMPT = 'I am attaching (1) the template file from the Sign Pals app (JSON, from “Download template”) and (2) line drawings of signs (for example from the Makaton Library; each file name is the word). Go through EVERY drawing. For each one, find the sign in the JSON with the same word and compare the drawing with that sign’s "description" and "keys". If it is the same sign, set "checked" to true and change nothing else (keep the keys exactly as they are). If it is different (a different handshape, place, palm direction, movement, or number of hands), rewrite that sign’s "keys" and "description" to match the drawing, following the "format" section of the file exactly, set "howSure" from 1 to 5 for how clearly the drawing shows it, use "note" for anything unclear, and set "checked" to true. Your reply must include every sign you compared – the matching ones as well as the changed ones – and no others. Drawings for words that are not in the JSON can be ignored. Keep "basedOn" as it is. Reply with only the JSON, in the same format as the file (you can leave out READ_ME_FIRST and format). At the end of the JSON add "drawingsNotMatched": a list of drawing names you could not match to a word.';
  function exportData() { return { app: 'sign-pals', version: 1, exported: new Date().toISOString(), settings: D.settings, progress: D.progress, edits: D.edits, reviews: D.reviews, stats: D.stats, stickers: D.stickers, gamePlays: D.gamePlays, favs: D.favs, personal: D.personal }; }
  let pendingImport = null;
  /* read a backup and show what's in it; nothing changes until "Restore" is pressed */
  function importText(text) {
    const out = $('expOut'), no = m => { out.innerHTML = `<p class="small" style="font-weight:700">${m}</p>`; }; pendingImport = null;
    let d; try { d = JSON.parse(text); } catch (e) { no('That file isn’t a Sign Pals backup.'); return; }
    if (!d || typeof d !== 'object') { no('That file isn’t a Sign Pals backup.'); return; }
    if (d.kind === 'personal-sign-set') { no('That’s a personal sign set, not a backup. Upload it in the Signs tab: choose Personal, then step 6.'); return; }
    // also accept the old tracker's data
    if ((d.app && /tracker/.test(d.app)) || (d.k && !d.progress)) d = { progress: { k: d.k, u: d.u, p: d.p, n: d.n, custom: d.custom } };
    if (!d.progress && !d.settings) { no('That file isn’t a Sign Pals backup.'); return; }
    pendingImport = d;
    const cnt = o => Object.keys(o || {}).length, n = cnt((d.progress || {}).k), when = d.exported && !isNaN(new Date(d.exported)) ? ' from ' + new Date(d.exported).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
    const has = [`${n} known sign${n === 1 ? '' : 's'}`, okSet(d.personal) ? `a personal set (${cnt(d.personal.signs)} changed)` : '', (d.stickers || []).length ? `${d.stickers.length} stickers` : ''].filter(Boolean);
    out.innerHTML = `<div class="detail" style="margin-top:8px"><b>Backup${when}</b><p class="small" style="margin:6px 0 0">It has ${esc(has.join(', '))}. This device has ${cnt(P().k)} known signs, which will be replaced.${window.SYNC && SYNC.on() ? ' <b>Your other synced devices will change to match.</b>' : ''}</p><div class="row" style="margin-top:8px"><button class="b go" id="impGo">Restore</button><button class="b soft" id="impNo">Cancel</button></div></div>`;
    out.scrollIntoView({ block: 'nearest' }); $('impGo').focus();
  }
  function openAbout() {
    openModal('Licences and sources', `<div class="lic">
      <p>Sign Pals is a personal family app. The 3D characters, animations and descriptions were made for it and are not copied from any dictionary, video or drawing.</p>
      <h3>UK signs</h3><p>The UK set follows common British Sign Language (BSL) based key signs. BSL is a language, so the signs themselves are free to use. Published sign dictionaries, drawings, symbols and videos are protected, so none are reproduced here. Branded signing programmes also own their names, symbols and line drawings; this app doesn’t use any of them.</p>
      <p>Good places to check a sign: BSL SignBank (University College London) and your child’s school or speech and language therapist.</p>
      <h3>US signs</h3><p>Where US signs are included they were checked against the phonology coding in ASL-LEX 2.0 (Sehyr, Caselli, Cohen-Goldberg &amp; Emmorey, 2021), licensed CC BY-NC 4.0. Non-commercial use only.</p>
      <h3>Software</h3><p>3D drawing uses three.js (MIT licence). Fonts are Fredoka and Nunito (SIL Open Font Licence). Everything is included with the app, so it doesn’t load anything from other websites.</p>
      <h3>Accuracy</h3><p>Each sign is marked from “very sure” to “a guess”. Treat anything below “fairly sure” as a starting point to check, and use the editor to match the version your child is taught.</p></div>`);
  }
  $('setBtn').onclick = openSettings;
  $('lockBtn').onclick = toggleLock;

  function applyAll() { applyTheme(); applyStage(); applyChar(); if (current === 'signs' && $('grid')) renderGrid(); }

  /* ================= start ================= */
  /* used by sync.js */
  const restore = json => { D = merge(JSON.parse(json)); save(); applyAll(); };
  const clearShared = () => { const f = fresh(); D.progress = f.progress; D.edits = f.edits; D.personal = null; D.stickers = []; D.gamePlays = {}; D.stats = {}; sv.sel = null; };
  const idle = () => $('modal').hidden && !sv.edit && !current.startsWith('game-') && !/INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || '');
  window.APP = { blank, snap, undoable, restore, clearShared, idle, refreshView, applyAll, openModal, closeModal, copyText, canEdit: () => unlocked, askUnlock, D: () => D, S, P, save, allWords, byId, label: nice, sameSign, signFor, hasSign, playSign, mountStage, stage: () => stage, speak, sfx, confetti, toast, esc, ICON, CAT, route, applyStage };
  if (ADMIN) { const a = document.createElement('a'); a.href = '#review'; a.dataset.view = 'review'; a.textContent = 'Review'; document.querySelector('.nav').appendChild(a); }
  applyAll(); updateLock();
  if ('speechSynthesis' in window) speechSynthesis.getVoices(); // wakes up the voice list, which browsers load in the background
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', route); else setTimeout(route, 0);
})();
