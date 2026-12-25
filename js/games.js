/* Sign Pals – games: 19 short games (plus Random) that use the shared stage and word pool. */
(function () {
  'use strict';
  const A = window.APP, $ = id => document.getElementById(id), esc = A.esc;
  const STICKERS = ['🐶', '🐱', '🐰', '🦊', '🐻', '🐼', '🐨', '🐯', '🦁', '🐮', '🐷', '🐸', '🐵', '🦄', '🐝', '🦋', '🐢', '🐙', '🦖', '🐳', '🦉', '🐧', '🐞', '🌈', '⭐', '🍓', '🍩', '🎈', '🚀', '🌻', '🦔', '🐬'];
  const TITLES = { show: 'Show me!', guess: 'What’s my sign?', balloons: 'Balloon pop', copy: 'Copy cat', match: 'Sign match', bingo: 'Sign bingo', monster: 'Feed the monster', wheel: 'Spin the wheel', yesno: 'Yes or no?', train: 'Sign train', rocket: 'Rocket launch', fish: 'Go fishing', pics: 'Picture pick', spot: 'Sign spotter', race: 'Tortoise race', moles: 'Pop-up pals', sort: 'Sort it!', clock: 'Beat the clock', frog: 'Frog hop' };
  const PRAISE = ['Brilliant!', 'Amazing!', 'Super signing!', 'Yes! Well done!', 'Fantastic!', 'You did it!', 'Great job!', 'Wow!'];
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[a[i], a[j]] = [a[j], a[i]]; } return a; };
  let G = null, timers = [], raf = 0;
  const later = (fn, ms) => { const t = setTimeout(fn, ms); timers.push(t); return t; };
  function clearAll() { timers.forEach(clearTimeout); timers = []; cancelAnimationFrame(raf); raf = 0; }

  function pool() {
    const S = A.S(), P = A.P(), W = A.allWords().filter(w => A.hasSign(w.id));
    const known = W.filter(w => P.k[w.id]), starred = W.filter(w => P.p[w.id] && !P.k[w.id]);
    let list = S.game.pool === 'known' ? known : S.game.pool === 'starred' ? starred : S.game.pool === 'all' ? W : known.concat(starred);
    if (list.length < 4) { const extra = W.filter(w => !list.includes(w) && ['1', '2'].includes(w.lv)); list = list.concat(extra.slice(0, 8 - list.length)); }
    return list;
  }
  function stat(id, ok) { const D = A.D(); const s = D.stats[id] || (D.stats[id] = { seen: 0, ok: 0, miss: 0 }); s.seen++; if (ok) s.ok++; else s.miss++; s.last = Date.now(); A.save(); }
  /* choose round words, favouring ones that get missed or hasn't seen much */
  function rounds(n) {
    const P = pool(), D = A.D(); if (!P.length) return [];
    const weighted = shuffle(P).sort((a, b) => { const sa = D.stats[a.id] || { seen: 0, miss: 0 }, sb = D.stats[b.id] || { seen: 0, miss: 0 }; return (sa.seen - sa.miss * 2) - (sb.seen - sb.miss * 2) + (Math.random() - .5) * 3; });
    const out = []; for (let i = 0; i < n; i++) out.push(weighted[i % weighted.length]);
    for (let i = 1; i < out.length; i++) if (out[i] === out[i - 1] && weighted.length > 1) out[i] = weighted[(i + 1) % weighted.length];
    return out;
  }
  /* wrong answers: never the same label or the same sign as the word, or as each other */
  const clash = (a, b) => a.id === b.id || A.label(a) === A.label(b) || A.sameSign(a.id, b.id);
  function pickFrom(src, n, taken) { const out = []; for (const w of src) { if (out.length >= n) break; if (!taken.concat(out).some(o => clash(o, w))) out.push(w); } return out; }
  function distractors(word, n) {
    const out = pickFrom(shuffle(pool()), n, [word]);
    return out.length >= n ? out : out.concat(pickFrom(shuffle(A.allWords().filter(w => A.hasSign(w.id))), n - out.length, [word].concat(out)));
  }
  const pic = w => A.S().pics && w.pic ? `<span class="pic" aria-hidden="true">${w.pic}</span>` : '';

  function shell(id) {
    $('main').innerHTML = `<div class="game g-${id}"><div class="ghead"><button class="b" id="gQuit">✕ Stop</button><h1>${TITLES[id]}</h1><div class="stars" role="img"></div></div>
      <div class="gstage"><div id="gslot"></div><div class="ctl" id="gctl"></div></div><div id="gpanel"></div></div>`;
    A.mountStage($('gslot')); if (A.stage()) A.stage().set({ view: 'front' }); starBar();
    $('gQuit').onclick = () => { clearAll(); location.hash = 'games'; };
  }
  function starBar() { const el = document.querySelector('.ghead .stars'); if (!el) return; const n = G.list.length; el.setAttribute('aria-label', `${G.stars} of ${n} stars`); el.innerHTML = `<b class="cnt">⭐ ${G.stars}/${n}</b>` + Array.from({ length: n }, (_, i) => `<span class="${i < G.stars ? '' : 'off'}">⭐</span>`).join(''); }
  function celebrate(x, y) { const st = A.stage(); A.sfx('ok'); A.confetti(110, x, y); if (st) st.cheer(); }
  function next() { G.i++; if (G.i >= G.list.length) return finish(); G.round(); }
  function finish() {
    clearAll(); const D = A.D(), st = A.stage();
    const owned = new Set(D.stickers), fresh = STICKERS.filter(s => !owned.has(s)), sticker = pick(fresh.length ? fresh : STICKERS);
    D.stickers.push(sticker); A.save();
    $('gpanel').innerHTML = `<div class="result"><h2>${G.stars >= G.list.length - 1 ? 'Superstar!' : 'Well done!'}</h2><p class="bigstars">${'⭐'.repeat(G.stars) || '🌟'}</p><p style="font-weight:800">You earned a sticker:</p><p class="won">${sticker}</p>${fresh.length ? `<p class="small mut" style="font-weight:700;margin:4px 0 0">${STICKERS.length - fresh.length + 1} of ${STICKERS.length} collected</p>` : ''}
      <div class="parent"><button class="b go big" id="again">Play again</button><a class="b big" href="#games">More games</a></div></div>`;
    $('gctl').innerHTML = '';
    $('again').onclick = () => start(G.rnd ? 'random' : G.id);
    A.sfx('win'); A.confetti(220); if (st) { st.cheer(() => st.cheer()); }
    A.speak('Well done!');
  }

  /* ---------- Show me! ---------- */
  function showMe() {
    const w = G.list[G.i], st = A.stage(); G.hint = false;
    if (st) { st.stop(); st.pose({ face: { smile: .6, brow: .5, open: 0 } }); }
    $('stageCap').textContent = '';
    $('gctl').innerHTML = `<button class="b" id="hint">${A.ICON.play}Show the sign</button><button class="b" id="say">${A.ICON.speak}Say it</button>`;
    $('gpanel').innerHTML = `<div class="prompt">${pic(w)}<span class="word">${esc(A.label(w))}</span><span class="mut small" style="font-weight:700">Can you sign it?</span></div>
      <p class="small mut" style="text-align:center;margin:10px 0 0;font-weight:700">Grown-up: tap when it’s been signed</p>
      <div class="parent"><button class="b ok" id="yes">✓ Did it!</button><button class="b" id="notyet">Not yet – show me</button><button class="b soft" id="skip">Skip</button></div>`;
    A.speak(A.label(w));
    $('hint').onclick = () => { G.hint = true; A.playSign(w.id, { loop: false }); };
    $('say').onclick = () => { const o = A.S().speak; A.S().speak = true; A.speak(A.label(w)); A.S().speak = o; };
    $('yes').onclick = e => { const r = e.target.getBoundingClientRect(); stat(w.id, true); G.stars++; starBar(); A.toast(pick(PRAISE)); celebrate(r.left + r.width / 2, r.top); $('gpanel').querySelectorAll('button').forEach(b => b.disabled = true); later(next, 1700); };
    $('notyet').onclick = () => { stat(w.id, false); A.playSign(w.id, { loop: false, onEnd: () => later(() => A.playSign(w.id, { loop: false, silent: true }), 300) }); $('notyet').textContent = 'Watch, then try again'; };
    $('skip').onclick = () => next();
  }

  /* ---------- What's my sign? ---------- */
  function guess() {
    const w = G.list[G.i], n = Math.max(2, A.S().game.choices), opts = shuffle([w].concat(distractors(w, n - 1))); G.tries = 0;
    $('stageCap').textContent = '';
    $('gctl').innerHTML = `<button class="b go" id="replay">${A.ICON.play}Watch again</button><button class="b" id="slow">Slowly</button>`;
    $('gpanel').innerHTML = `<div class="prompt" style="min-height:0;padding:12px"><span style="font:600 26px Fredoka,sans-serif">What am I signing?</span></div><div class="choices n${opts.length}">${opts.map(o => `<button class="choice" data-id="${esc(o.id)}">${pic(o)}<span>${esc(A.label(o))}</span></button>`).join('')}</div>`;
    const play = sp => A.playSign(w.id, { loop: false, silent: true, noCaption: true, speed: sp });
    later(() => play(), 500);
    $('replay').onclick = () => play(); $('slow').onclick = () => play(.5);
    $('gpanel').onclick = e => {
      const b = e.target.closest('.choice'); if (!b || b.disabled) return; G.tries++;
      if (b.dataset.id === w.id) {
        b.classList.add('right'); $('gpanel').querySelectorAll('.choice').forEach(c => c.disabled = true);
        const r = b.getBoundingClientRect(); stat(w.id, G.tries === 1); if (G.tries === 1) { G.stars++; starBar(); }
        $('stageCap').textContent = A.label(w); A.speak(A.label(w)); A.toast(pick(PRAISE)); celebrate(r.left + r.width / 2, r.top); later(next, 1900);
      } else {
        b.classList.add('wrong'); b.disabled = true; A.sfx('no'); const st = A.stage();
        if (st) st.oops(() => later(() => play(), 200));
      }
    };
  }

  /* ---------- Balloon pop ---------- */
  const COLS = ['#ff6f91', '#ffd84d', '#6fd3ff', '#9b6bff', '#7be08a', '#ff9a2e'];
  function balloons() {
    const w = G.list[G.i], n = Math.max(3, A.S().game.choices), opts = shuffle([w].concat(distractors(w, n - 1)));
    $('stageCap').textContent = '';
    $('gctl').innerHTML = `<button class="b go" id="replay">${A.ICON.play}Watch again</button><button class="b" id="slow">Slowly</button>`;
    $('gpanel').innerHTML = `<div class="sky" id="sky" aria-label="Balloons">${opts.map((o, i) => `<button class="balloon" data-id="${esc(o.id)}" style="--c:${COLS[(i + G.i) % COLS.length]}"><span class="bb"></span><span class="t">${pic(o)}${esc(A.label(o))}</span><span class="str"></span></button>`).join('')}</div>`;
    const sky = $('sky'), H = () => sky.clientHeight, Wd = () => sky.clientWidth;
    const bs = [...sky.querySelectorAll('.balloon')].map((el, i) => ({ el, x: (i + .5) / opts.length, y: H() * .55 + i * 80, v: .35 + Math.random() * .2, ph: Math.random() * 6, done: false }));
    const play = sp => A.playSign(w.id, { loop: false, silent: true, noCaption: true, speed: sp });
    later(() => play(), 400);
    $('replay').onclick = () => play(); $('slow').onclick = () => play(.5);
    let last = performance.now(), paused = false;
    const tick = now => {
      const dt = Math.min(50, now - last); last = now;
      if (!paused) bs.forEach(b => { if (b.done) return; b.y -= b.v * dt * .06 * (A.S().reduce ? .6 : 1); b.ph += dt * .002; if (b.y < -200) b.y = H() + 30; const wob = Math.sin(b.ph) * 10; b.el.style.left = (b.x * Wd() + wob) + 'px'; b.el.style.top = b.y + 'px'; });
      raf = requestAnimationFrame(tick);
    };
    tick(last); G.tries = 0;
    sky.onclick = e => {
      const el = e.target.closest('.balloon'); if (!el || el.disabled) return; G.tries++;
      const r = el.getBoundingClientRect();
      if (el.dataset.id === w.id) {
        paused = true; el.classList.add('pop'); A.sfx('pop'); sky.querySelectorAll('.balloon').forEach(b => b.disabled = true);
        stat(w.id, G.tries === 1); if (G.tries === 1) { G.stars++; starBar(); }
        $('stageCap').textContent = A.label(w); A.speak(A.label(w)); A.toast(pick(PRAISE)); later(() => celebrate(r.left + r.width / 2, r.top + r.height / 3), 120);
        later(() => { cancelAnimationFrame(raf); next(); }, 2000);
      } else { el.classList.remove('nope'); void el.offsetWidth; el.classList.add('nope'); A.sfx('no'); const st = A.stage(); if (st) st.oops(() => later(() => play(), 200)); }
    };
  }

  /* ---------- Copy cat ---------- */
  function copyCat() {
    const w = G.list[G.i];
    $('gctl').innerHTML = `<button class="b go" id="replay">${A.ICON.play}Watch again</button><button class="b" id="slow">Slowly</button>`;
    $('gpanel').innerHTML = `<div class="prompt">${pic(w)}<span class="word">${esc(A.label(w))}</span><span class="mut small" style="font-weight:700" id="cstate">Watch me…</span></div>
      <div class="parent"><button class="b ok" id="yes">✓ Copied it!</button><button class="b soft" id="skip">Next word</button></div>`;
    const play = sp => A.playSign(w.id, { loop: false, speed: sp, onEnd: () => { const c = $('cstate'); if (c) c.textContent = 'Your turn! Copy me.'; } });
    later(() => play(), 300);
    $('replay').onclick = () => play(); $('slow').onclick = () => play(.5);
    $('yes').onclick = e => { const r = e.target.getBoundingClientRect(); stat(w.id, true); G.stars++; starBar(); A.toast(pick(PRAISE)); celebrate(r.left + r.width / 2, r.top); $('gpanel').querySelectorAll('button').forEach(b => b.disabled = true); later(next, 1700); };
    $('skip').onclick = () => { stat(w.id, false); next(); };
  }

  /* ---------- Sign match (memory pairs: a sign card and its word card) ---------- */
  function match() {
    const n = G.list.length, cards = shuffle(G.list.flatMap(w => [{ w, t: 'sign' }, { w, t: 'word' }]));
    let open = [], busy = false, found = 0, moves = 0;
    $('stageCap').textContent = '';
    $('gctl').innerHTML = '';
    $('gpanel').innerHTML = `<p class="small mut" style="font-weight:700;margin:0 0 8px">Turn over two cards. A 🎬 card makes me sign; find the word that goes with it!</p><div class="memo" id="memo">${cards.map((c, i) => `<button class="mc" data-i="${i}" aria-label="Card ${i + 1}"><span class="back" aria-hidden="true">★</span><span class="front">${c.t === 'sign' ? '<span class="pic">🎬</span><span>Watch!</span>' : `${pic(c.w)}<span>${esc(A.label(c.w))}</span>`}</span></button>`).join('')}</div>`;
    $('memo').onclick = e => {
      const b = e.target.closest('.mc'); if (!b || busy || b.classList.contains('up')) return;
      const c = cards[+b.dataset.i]; b.classList.add('up'); open.push({ b, c }); A.sfx('tap');
      if (c.t === 'sign') A.playSign(c.w.id, { loop: false, silent: true, noCaption: true }); else A.speak(A.label(c.w));
      if (open.length < 2) return;
      moves++; const [x, y] = open; open = [];
      if (x.c.w.id === y.c.w.id && x.c.t !== y.c.t) {
        found++; G.stars = found; starBar(); stat(x.c.w.id, true);
        later(() => { x.b.classList.add('got'); y.b.classList.add('got'); const r = y.b.getBoundingClientRect(); $('stageCap').textContent = A.label(x.c.w); A.toast(pick(PRAISE)); celebrate(r.left + r.width / 2, r.top); }, 350);
        if (found === n) later(finish, 2400);
      } else { busy = true; later(() => { x.b.classList.remove('up'); y.b.classList.remove('up'); busy = false; }, 1400); }
    };
  }


  /* ---------- Sign bingo: a 3×3 card; mark the word that's signed; a line wins ---------- */
  const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  function bingo() {
    const grid = G.list, calls = shuffle(grid.map((w, i) => i)); let ci = 0, marked = new Set(), tries = 0, done = false;
    $('stageCap').textContent = '';
    $('gctl').innerHTML = `<button class="b go" id="replay">${A.ICON.play}Watch again</button><button class="b" id="slow">Slowly</button>`;
    $('gpanel').innerHTML = `<div class="prompt" style="min-height:0;padding:10px"><span style="font:600 24px Fredoka,sans-serif">Find my sign on your card!</span></div><div class="bingo" id="bcard">${grid.map((w, i) => `<button class="bc" data-i="${i}">${pic(w)}<span>${esc(A.label(w))}</span></button>`).join('')}</div>`;
    const play = sp => A.playSign(grid[calls[ci]].id, { loop: false, silent: true, noCaption: true, speed: sp });
    later(() => play(), 500);
    $('replay').onclick = () => play(); $('slow').onclick = () => play(.5);
    $('bcard').onclick = e => {
      const b = e.target.closest('.bc'); if (!b || done || b.classList.contains('on')) return; const i = +b.dataset.i; tries++;
      if (i === calls[ci]) {
        b.classList.add('on'); marked.add(i); stat(grid[i].id, tries === 1); G.stars++; starBar(); tries = 0; A.sfx('ok');
        $('stageCap').textContent = A.label(grid[i]); A.speak(A.label(grid[i]));
        const line = LINES.find(l => l.every(x => marked.has(x)));
        if (line) { done = true; line.forEach(x => $('bcard').children[x].classList.add('win')); const r = b.getBoundingClientRect(); A.toast('BINGO!'); celebrate(r.left + r.width / 2, r.top); later(() => A.confetti(160), 500); later(finish, 2600); return; }
        ci++; later(() => { $('stageCap').textContent = ''; play(); }, 1300);
      } else { b.classList.remove('nope'); void b.offsetWidth; b.classList.add('nope'); A.sfx('no'); const st = A.stage(); if (st) st.oops(() => later(() => play(), 200)); }
    };
  }

  /* ---------- Feed the monster: tap the food that was signed ---------- */
  function monster() {
    const w = G.list[G.i], foods = G.extra, opts = shuffle([w].concat(pickFrom(shuffle(foods), Math.max(2, A.S().game.choices) - 1, [w])));
    $('stageCap').textContent = ''; G.tries = 0;
    $('gctl').innerHTML = `<button class="b go" id="replay">${A.ICON.play}Watch again</button><button class="b" id="slow">Slowly</button>`;
    $('gpanel').innerHTML = `<div class="mwrap"><div class="monster" id="mon" role="img" aria-label="A hungry monster"><i class="eye l"></i><i class="eye r"></i><b class="mouth"></b><span class="tooth a"></span><span class="tooth b"></span></div><p class="mtalk" id="mtalk">I’m hungry! Feed me what the sign says!</p></div>
      <div class="foods n${opts.length}" id="foods">${opts.map(o => `<button class="food" data-id="${esc(o.id)}"><span class="pic">${o.pic || '🍽️'}</span><span>${esc(A.label(o))}</span></button>`).join('')}</div>`;
    const play = sp => A.playSign(w.id, { loop: false, silent: true, noCaption: true, speed: sp });
    later(() => play(), 450);
    $('replay').onclick = () => play(); $('slow').onclick = () => play(.5);
    $('foods').onclick = e => {
      const b = e.target.closest('.food'); if (!b || b.disabled) return; G.tries++; const mon = $('mon');
      if (b.dataset.id === w.id) {
        $('foods').querySelectorAll('.food').forEach(x => x.disabled = true);
        const r1 = b.getBoundingClientRect(), r2 = mon.getBoundingClientRect();
        b.style.transform = `translate(${r2.left + r2.width / 2 - (r1.left + r1.width / 2)}px,${r2.top + r2.height * .62 - (r1.top + r1.height / 2)}px) scale(.4)`; b.classList.add('eaten');
        later(() => { mon.classList.add('chomp'); A.sfx('pop'); $('mtalk').textContent = pick(['Yum yum!', 'Delicious!', 'Mmm, thank you!', 'Munch munch!']); }, 450);
        stat(w.id, G.tries === 1); if (G.tries === 1) { G.stars++; starBar(); }
        later(() => { $('stageCap').textContent = A.label(w); A.speak(A.label(w)); celebrate(r2.left + r2.width / 2, r2.top); }, 700);
        later(next, 2300);
      } else { mon.classList.remove('yuck'); void mon.offsetWidth; mon.classList.add('yuck'); $('mtalk').textContent = pick(['Yuck! Not that one!', 'Hmm, not that!', 'Watch my sign again!']); A.sfx('no'); b.disabled = true; b.style.opacity = .4; const st = A.stage(); if (st) st.oops(() => later(() => play(), 200)); }
    };
  }

  /* ---------- Spin the wheel: spin, then sign the word it lands on ---------- */
  const WCOL = ['#ff6f91', '#ffd84d', '#6fd3ff', '#9b6bff', '#7be08a', '#ff9a2e', '#ff8fd0', '#5fd1c4'];
  function wheel() {
    const w = G.list[G.i], segs = shuffle([w].concat(shuffle(pool().filter(x => x.id !== w.id)).slice(0, 5))), n = segs.length, step = 360 / n, ti = segs.indexOf(w);
    G.rot = (G.rot || 0); $('stageCap').textContent = '';
    if (A.stage()) { A.stage().stop(); A.stage().pose({ face: { smile: .7, brow: .5, open: .2 } }); }
    $('gctl').innerHTML = '';
    $('gpanel').innerHTML = `<div class="wheelwrap"><div class="pointer" aria-hidden="true"></div><div class="wheel" id="wh" style="transform:rotate(${G.rot}deg);background:conic-gradient(${segs.map((s, i) => `${WCOL[i % WCOL.length]} ${i * step}deg ${(i + 1) * step}deg`).join(',')})">${segs.map((s, i) => `<span class="wl" style="transform:rotate(${i * step + step / 2}deg)"><span>${pic(s)}${esc(A.label(s))}</span></span>`).join('')}</div><button class="b go big spin" id="spin">Spin!</button></div><div id="wres"></div>`;
    $('spin').onclick = () => {
      $('spin').disabled = true; A.sfx('tap');
      const target = 360 - (ti * step + step / 2); G.rot = G.rot - (G.rot % 360) + 360 * 4 + target;
      $('wh').style.transform = `rotate(${G.rot}deg)`;
      later(() => {
        A.sfx('ok'); A.speak(A.label(w)); $('spin').hidden = true; $('wh').parentElement.classList.add('done');
        $('wres').innerHTML = `<div class="prompt" style="margin-top:12px">${pic(w)}<span class="word">${esc(A.label(w))}</span><span class="mut small" style="font-weight:700">Can you sign it?</span></div>
          <div class="parent"><button class="b ok" id="yes">✓ Did it!</button><button class="b" id="show">${A.ICON.play}Show me</button><button class="b soft" id="skip">Skip</button></div>`;
        $('show').onclick = () => A.playSign(w.id, { loop: false });
        $('yes').onclick = e => { const r = e.target.getBoundingClientRect(); stat(w.id, true); G.stars++; starBar(); A.toast(pick(PRAISE)); celebrate(r.left + r.width / 2, r.top); $('wres').querySelectorAll('button').forEach(b => b.disabled = true); later(next, 1700); };
        $('skip').onclick = () => { stat(w.id, false); next(); };
        $('wres').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, A.S().reduce ? 300 : 3300);
    };
  }

  /* ---------- Yes or no? Is the word the same as the sign? ---------- */
  function yesno() {
    const w = G.list[G.i], match = Math.random() < .5, shown = match ? w : (distractors(w, 1)[0] || w), truth = shown.id === w.id; let done = false;
    $('stageCap').textContent = '';
    $('gctl').innerHTML = `<button class="b go" id="replay">${A.ICON.play}Watch again</button><button class="b" id="slow">Slowly</button>`;
    $('gpanel').innerHTML = `<div class="prompt" style="min-height:0;padding:14px"><span class="mut small" style="font-weight:800">Is my sign…</span>${pic(shown)}<span class="word">${esc(A.label(shown))}?</span></div>
      <div class="yn"><button class="ynb yes" data-a="1" aria-label="Yes">👍<span>Yes</span></button><button class="ynb no" data-a="0" aria-label="No">👎<span>No</span></button></div><div id="ynres"></div>`;
    const play = sp => A.playSign(w.id, { loop: false, silent: true, noCaption: true, speed: sp });
    later(() => { play(); A.speak('Is it ' + A.label(shown) + '?'); }, 450);
    $('replay').onclick = () => play(); $('slow').onclick = () => play(.5);
    G.tries = 0;
    $('gpanel').querySelector('.yn').onclick = e => {
      const b = e.target.closest('.ynb'); if (!b || done) return; G.tries++;
      if ((b.dataset.a === '1') === truth) {
        done = true; b.classList.add('right'); stat(w.id, G.tries === 1); if (G.tries === 1) { G.stars++; starBar(); }
        const r = b.getBoundingClientRect(); $('stageCap').textContent = A.label(w);
        $('ynres').innerHTML = `<p class="ynsay">${truth ? 'Yes! It’s' : 'No – it’s'} <b>${esc(A.label(w))}</b> ${pic(w)}</p>`;
        A.speak((truth ? 'Yes! ' : 'That’s right, it’s ') + A.label(w)); celebrate(r.left + r.width / 2, r.top); later(next, 2200);
      } else { b.classList.remove('nope'); void b.offsetWidth; b.classList.add('nope'); A.sfx('no'); const st = A.stage(); if (st) st.oops(() => later(() => play(), 200)); }
    };
  }

  /* ---------- Sign train: watch 2 or 3 signs, tap the carriages in the same order ---------- */
  const TCOL = ['#ff6f91', '#ffd84d', '#6fd3ff', '#9b6bff', '#7be08a'];
  function train() {
    const w = G.list[G.i], len = G.i < 3 ? 2 : 3, seq = shuffle([w].concat(distractors(w, len - 1))), opts = shuffle(seq.concat(distractors(w, len + 1).filter(d => !seq.includes(d)).slice(0, 1)));
    let at = 0, mistakes = 0, busy = true;
    $('stageCap').textContent = '';
    $('gctl').innerHTML = `<button class="b go" id="replay">${A.ICON.play}Watch again</button><button class="b" id="slow">Slowly</button>`;
    $('gpanel').innerHTML = `<div class="prompt" style="min-height:0;padding:10px"><span style="font:600 22px Fredoka,sans-serif">Watch ${len} signs, then tap them in order!</span></div>
      <div class="track"><div class="tr" id="tr"><span class="eng" aria-hidden="true">🚂</span>${seq.map((_, i) => `<span class="slotc" data-n="${i}">${i + 1}</span>`).join('')}</div></div>
      <div class="cars" id="cars">${opts.map((o, i) => `<button class="car" data-id="${esc(o.id)}" style="--c:${TCOL[i % TCOL.length]}">${pic(o)}<span>${esc(A.label(o))}</span><i></i><i></i></button>`).join('')}</div>`;
    const play = sp => { busy = true; let k = 0; const one = () => { if (k >= seq.length) { busy = false; $('stageCap').textContent = 'Your turn!'; return; } $('stageCap').textContent = (k + 1) + ' of ' + seq.length; A.playSign(seq[k].id, { loop: false, silent: true, noCaption: true, speed: sp, onEnd: () => { k++; later(one, 450); } }); }; one(); };
    later(() => play(), 500);
    const again = sp => { if (at >= seq.length) return; at = 0; $('tr').querySelectorAll('.slotc').forEach((s, i) => { s.textContent = i + 1; s.classList.remove('on'); }); $('cars').querySelectorAll('.car').forEach(c => c.disabled = false); play(sp); };
    $('replay').onclick = () => again(); $('slow').onclick = () => again(.5);
    $('cars').onclick = e => {
      const b = e.target.closest('.car'); if (!b || b.disabled || busy) return;
      if (b.dataset.id === seq[at].id) {
        const sl = $('tr').querySelectorAll('.slotc')[at]; sl.innerHTML = b.innerHTML; sl.style.setProperty('--c', b.style.getPropertyValue('--c')); sl.classList.add('on'); b.disabled = true; A.sfx('pop'); A.speak(A.label(seq[at])); at++;
        if (at === seq.length) {
          busy = true; seq.forEach(x => stat(x.id, mistakes === 0)); if (mistakes === 0) { G.stars++; starBar(); }
          const r = $('tr').getBoundingClientRect(); A.toast(pick(['Choo choo!', 'All aboard!', ...PRAISE])); A.sfx('ok');
          later(() => { $('tr').classList.add('go'); celebrate(r.left + r.width / 2, r.top); }, 400); later(next, 2600);
        }
      } else { mistakes++; b.classList.remove('nope'); void b.offsetWidth; b.classList.add('nope'); A.sfx('no'); }
    };
  }

  /* ---------- Rocket launch: every right answer adds a piece; blast off at the end ---------- */
  function rocket() {
    const w = G.list[G.i], n = Math.max(2, A.S().game.choices), opts = shuffle([w].concat(distractors(w, n - 1))), total = G.list.length; G.tries = 0;
    if (G.i === 0) G.built = 0;
    $('stageCap').textContent = '';
    $('gctl').innerHTML = `<button class="b go" id="replay">${A.ICON.play}Watch again</button><button class="b" id="slow">Slowly</button>`;
    const parts = Array.from({ length: total }, (_, i) => `<span class="rp${i === total - 1 ? ' nose' : i === 0 ? ' fins' : ''}${i < G.built ? ' on' : ''}" style="--c:${TCOL[i % TCOL.length]}">${i === Math.floor(total / 2) ? '<b class="win"></b>' : ''}</span>`).reverse().join('');
    $('gpanel').innerHTML = `<div class="launch"><div class="rocket" id="rk" style="--n:${total}">${parts}<i class="flame" aria-hidden="true">🔥</i></div><div class="lside"><span style="font:600 22px Fredoka,sans-serif">Build the rocket!</span><span class="small mut" style="font-weight:700" id="rkn">${G.built} of ${total} pieces</span></div>
      <div class="choices n${opts.length}">${opts.map(o => `<button class="choice" data-id="${esc(o.id)}">${pic(o)}<span>${esc(A.label(o))}</span></button>`).join('')}</div></div>`;
    const play = sp => A.playSign(w.id, { loop: false, silent: true, noCaption: true, speed: sp });
    later(() => play(), 500);
    $('replay').onclick = () => play(); $('slow').onclick = () => play(.5);
    $('gpanel').onclick = e => {
      const b = e.target.closest('.choice'); if (!b || b.disabled) return; G.tries++;
      if (b.dataset.id === w.id) {
        b.classList.add('right'); $('gpanel').querySelectorAll('.choice').forEach(c => c.disabled = true);
        stat(w.id, G.tries === 1); if (G.tries === 1) { G.stars++; starBar(); }
        const piece = $('rk').querySelectorAll('.rp')[total - 1 - G.built]; G.built++; if (piece) piece.classList.add('on', 'new'); $('rkn').textContent = G.built + ' of ' + total + ' pieces';
        const r = b.getBoundingClientRect(); $('stageCap').textContent = A.label(w); A.speak(A.label(w)); celebrate(r.left + r.width / 2, r.top);
        if (G.i === total - 1) {
          later(() => { A.speak('3, 2, 1, blast off!'); A.toast('3… 2… 1… Blast off! 🚀'); }, 1200);
          later(() => { $('rk').classList.add('blast'); A.sfx('win'); A.confetti(200); }, 2400);
          later(next, 4400);
        } else later(next, 1900);
      } else { b.classList.add('wrong'); b.disabled = true; A.sfx('no'); const st = A.stage(); if (st) st.oops(() => later(() => play(), 200)); }
    };
  }

  /* ---------- Go fishing: catch the fish with the word that was signed ---------- */
  const FISH = ['🐟', '🐠', '🐡', '🦈', '🐙', '🦀'];
  function fish() {
    const w = G.list[G.i], n = Math.max(3, A.S().game.choices), opts = shuffle([w].concat(distractors(w, n - 1)));
    $('stageCap').textContent = ''; G.tries = 0; G.caught = G.caught || [];
    if (G.i === 0) G.caught = [];
    $('gctl').innerHTML = `<button class="b go" id="replay">${A.ICON.play}Watch again</button><button class="b" id="slow">Slowly</button>`;
    $('gpanel').innerHTML = `<div class="pond" id="pond" aria-label="Fish pond"><span class="bucket" aria-label="Fish caught">🪣<b>${G.caught.length}</b></span>${opts.map((o, i) => `<button class="fish" data-id="${esc(o.id)}"><span class="f" aria-hidden="true">${FISH[(i + G.i) % FISH.length]}</span><span class="t">${pic(o)}${esc(A.label(o))}</span></button>`).join('')}</div>`;
    const pond = $('pond'), H = () => pond.clientHeight, Wd = () => pond.clientWidth;
    const fs = [...pond.querySelectorAll('.fish')].map((el, i) => ({ el, y: (i + .7) / (opts.length + .4), x: Math.random() * Wd(), dir: i % 2 ? -1 : 1, v: .3 + Math.random() * .2, ph: Math.random() * 6, done: false }));
    const play = sp => A.playSign(w.id, { loop: false, silent: true, noCaption: true, speed: sp });
    later(() => play(), 400);
    $('replay').onclick = () => play(); $('slow').onclick = () => play(.5);
    let last = performance.now(), paused = false;
    const tick = now => {
      const dt = Math.min(50, now - last); last = now;
      if (!paused) fs.forEach(f => { if (f.done) return; f.x += f.dir * f.v * dt * .06 * (A.S().reduce ? .5 : 1); f.ph += dt * .003; if (f.x > Wd() + 80) f.x = -80; if (f.x < -80) f.x = Wd() + 80; f.el.style.left = f.x + 'px'; f.el.style.top = (f.y * H() + Math.sin(f.ph) * 6) + 'px'; f.el.classList.toggle('flip', f.dir < 0); });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    pond.onclick = e => {
      const el = e.target.closest('.fish'); if (!el || el.disabled) return; G.tries++;
      if (el.dataset.id === w.id) {
        paused = true; el.classList.add('caught'); A.sfx('pop'); pond.querySelectorAll('.fish').forEach(b => b.disabled = true);
        stat(w.id, G.tries === 1); if (G.tries === 1) { G.stars++; starBar(); } G.caught.push(w.id);
        const r = el.getBoundingClientRect(); $('stageCap').textContent = A.label(w); A.speak(A.label(w)); A.toast(pick(['What a catch!', 'Got it!', ...PRAISE]));
        later(() => { celebrate(r.left + r.width / 2, r.top); const bk = pond.querySelector('.bucket b'); if (bk) bk.textContent = G.caught.length; }, 400);
        later(() => { cancelAnimationFrame(raf); next(); }, 2100);
      } else { el.classList.remove('nope'); void el.offsetWidth; el.classList.add('nope'); A.sfx('no'); const st = A.stage(); if (st) st.oops(() => later(() => play(), 200)); }
    };
  }

  /* ---------- Picture pick: watch the sign, tap the picture (no words to read) ---------- */
  function picsRound() {
    const w = G.list[G.i], n = Math.max(2, A.S().game.choices); G.tries = 0;
    const others = shuffle(G.extra.filter(o => o.id !== w.id && o.pic !== w.pic)), opts = [w];
    for (const o of others) { if (opts.length >= n) break; if (!opts.some(x => x.pic === o.pic || clash(x, o))) opts.push(o); }
    $('stageCap').textContent = '';
    $('gctl').innerHTML = `<button class="b go" id="replay">${A.ICON.play}Watch again</button><button class="b" id="slow">Slowly</button>`;
    $('gpanel').innerHTML = `<div class="prompt" style="min-height:0;padding:12px"><span style="font:600 26px Fredoka,sans-serif">Which picture is it?</span></div><div class="choices picks n${opts.length}">${shuffle(opts).map(o => `<button class="choice" data-id="${esc(o.id)}" aria-label="${esc(A.label(o))}"><span class="bigpic" aria-hidden="true">${o.pic}</span><span class="reveal">${esc(A.label(o))}</span></button>`).join('')}</div>`;
    const play = sp => A.playSign(w.id, { loop: false, silent: true, noCaption: true, speed: sp });
    later(() => play(), 500);
    $('replay').onclick = () => play(); $('slow').onclick = () => play(.5);
    $('gpanel').onclick = e => {
      const b = e.target.closest('.choice'); if (!b || b.disabled) return; G.tries++;
      if (b.dataset.id === w.id) {
        b.classList.add('right', 'show'); $('gpanel').querySelectorAll('.choice').forEach(c => c.disabled = true);
        const r = b.getBoundingClientRect(); stat(w.id, G.tries === 1); if (G.tries === 1) { G.stars++; starBar(); }
        $('stageCap').textContent = A.label(w); A.speak(A.label(w)); A.toast(pick(PRAISE)); celebrate(r.left + r.width / 2, r.top); later(next, 2000);
      } else { b.classList.add('wrong', 'show'); b.disabled = true; A.sfx('no'); const st = A.stage(); if (st) st.oops(() => later(() => play(), 200)); }
    };
  }

  /* ---------- Sign spotter: signs play one after another; tap when you see the one on the card ---------- */
  function spot() {
    const w = G.list[G.i], tok = (G.tok = (G.tok || 0) + 1), others = distractors(w, 2 + Math.floor(Math.random() * 2));
    const seq = others.slice(); seq.splice(1 + Math.floor(Math.random() * seq.length), 0, w);
    G.tries = 0; let at = -1, live = false, done = false, lap = 0;
    $('stageCap').textContent = '';
    $('gctl').innerHTML = '';
    $('gpanel').innerHTML = `<div class="prompt" style="padding:14px"><span class="small mut" style="font-weight:800">Watch for…</span>${pic(w)}<span class="word">${esc(A.label(w))}</span></div>
      <div class="spotdots" id="sdots">${seq.map(() => '<i></i>').join('')}</div>
      <button class="b go big spotbtn" id="spotGo">👀 That’s it!</button>`;
    A.speak(A.label(w));
    const dots = () => $('sdots').querySelectorAll('i').forEach((d, i) => { d.className = i < at ? 'past' : i === at ? 'now' : ''; });
    const step = () => {
      if (G.tok !== tok || done) return;
      at++; if (at >= seq.length) { // missed it: watch the whole line again
        lap++; G.tries++; A.toast('Let’s watch again – look for “' + A.label(w) + '”'); at = -1; dots(); later(step, 1400); return;
      }
      live = seq[at] === w; dots();
      A.playSign(seq[at].id, { loop: false, silent: true, noCaption: true, speed: lap ? .75 : undefined, onEnd: () => { if (G.tok !== tok || done) return; later(() => { live = false; step(); }, 700); } });
    };
    later(step, 900);
    $('spotGo').onclick = e => {
      if (done || at < 0) return;
      if (live) {
        done = true; stat(w.id, G.tries === 0); if (G.tries === 0) { G.stars++; starBar(); }
        const r = e.target.getBoundingClientRect(); $('stageCap').textContent = A.label(w); A.speak(A.label(w)); A.toast(pick(['Spotted it!', ...PRAISE])); celebrate(r.left + r.width / 2, r.top);
        e.target.disabled = true; later(next, 2000);
      } else { G.tries++; A.sfx('no'); A.toast('Not that one – keep watching!'); e.target.classList.remove('nope'); void e.target.offsetWidth; e.target.classList.add('nope'); }
    };
  }

  /* ---------- Tortoise race: right answers move your car; the tortoise plods on every round ---------- */
  function race() {
    const w = G.list[G.i], n = Math.max(2, A.S().game.choices), opts = shuffle([w].concat(distractors(w, n - 1))), total = G.list.length; G.tries = 0;
    if (G.i === 0) { G.me = 0; G.tort = 0; }
    const pos = v => Math.min(100, v / total * 100);
    $('stageCap').textContent = '';
    $('gctl').innerHTML = `<button class="b go" id="replay">${A.ICON.play}Watch again</button><button class="b" id="slow">Slowly</button>`;
    $('gpanel').innerHTML = `<div class="rtrack" role="img" aria-label="Race track"><div class="lane"><span class="racer" id="rMe" style="left:${pos(G.me)}%">🏎️</span></div><div class="lane"><span class="racer flip" id="rT" style="left:${pos(G.tort)}%">🐢</span></div><i class="flag" aria-hidden="true">🏁</i></div>
      <div class="choices n${opts.length}">${opts.map(o => `<button class="choice" data-id="${esc(o.id)}">${pic(o)}<span>${esc(A.label(o))}</span></button>`).join('')}</div>`;
    const play = sp => A.playSign(w.id, { loop: false, silent: true, noCaption: true, speed: sp });
    later(() => play(), 500);
    $('replay').onclick = () => play(); $('slow').onclick = () => play(.5);
    $('gpanel').onclick = e => {
      const b = e.target.closest('.choice'); if (!b || b.disabled) return; G.tries++;
      if (b.dataset.id === w.id) {
        b.classList.add('right'); $('gpanel').querySelectorAll('.choice').forEach(c => c.disabled = true);
        stat(w.id, G.tries === 1); if (G.tries === 1) { G.stars++; starBar(); }
        G.me += G.tries === 1 ? 1 : .5; G.tort += .6;
        const r = b.getBoundingClientRect(); $('stageCap').textContent = A.label(w); A.speak(A.label(w)); celebrate(r.left + r.width / 2, r.top);
        later(() => { $('rMe').style.left = pos(G.me) + '%'; }, 250); later(() => { $('rT').style.left = pos(G.tort) + '%'; }, 650);
        if (G.i === total - 1) {
          const won = G.me >= G.tort;
          later(() => { A.toast(won ? 'You won the race! 🏆' : 'The tortoise just won – race again?'); A.speak(won ? 'You won the race!' : 'So close!'); }, 1300);
          later(next, 3200);
        } else { A.toast(pick(PRAISE)); later(next, 1900); }
      } else { b.classList.add('wrong'); b.disabled = true; A.sfx('no'); const st = A.stage(); if (st) st.oops(() => later(() => play(), 200)); }
    };
  }

  /* ---------- Pop-up pals: pals pop out of holes holding words; tap the right one ---------- */
  const PALS = ['🐹', '🐰', '🦔', '🐻', '🐼', '🦊', '🐸', '🐨'];
  function moles() {
    const w = G.list[G.i], n = Math.max(3, A.S().game.choices), opts = shuffle([w].concat(distractors(w, n - 1))), tok = (G.tok = (G.tok || 0) + 1);
    G.tries = 0; let done = false, turn = 0;
    $('stageCap').textContent = '';
    $('gctl').innerHTML = `<button class="b go" id="replay">${A.ICON.play}Watch again</button><button class="b" id="slow">Slowly</button>`;
    $('gpanel').innerHTML = `<div class="prompt" style="min-height:0;padding:10px"><span style="font:600 24px Fredoka,sans-serif">Tap the pal with the right word!</span></div><div class="holes" id="holes">${Array.from({ length: 6 }, (_, i) => `<div class="hole"><button class="pal" data-h="${i}" tabindex="-1" aria-label="Empty hole"><span class="who" aria-hidden="true"></span><span class="t"></span></button></div>`).join('')}</div>`;
    const holes = [...$('holes').querySelectorAll('.pal')], speed = A.S().reduce ? 1.4 : 1;
    const play = sp => A.playSign(w.id, { loop: false, silent: true, noCaption: true, speed: sp });
    later(() => play(), 400);
    $('replay').onclick = () => play(); $('slow').onclick = () => play(.5);
    const up = () => {
      if (G.tok !== tok || done) return;
      const free = holes.filter(h => !h.classList.contains('up'));
      if (free.length) {
        const h = pick(free), showing = holes.filter(x => x.classList.contains('up')).map(x => x.dataset.id);
        // make sure the right word comes up at least every third pal
        const pool = opts.filter(o => !showing.includes(o.id)), o = (turn % 3 === 2 && !showing.includes(w.id)) ? w : pick(pool.length ? pool : opts); turn++;
        h.dataset.id = o.id; h.disabled = false; h.tabIndex = 0; h.querySelector('.who').textContent = PALS[(turn + G.i) % PALS.length]; h.querySelector('.t').textContent = A.label(o); h.setAttribute('aria-label', A.label(o));
        h.classList.remove('bonk'); h.classList.add('up');
        later(() => { if (G.tok !== tok || done || h.classList.contains('got')) return; h.classList.remove('up'); h.tabIndex = -1; }, 2600 * speed);
      }
      later(up, 950 * speed);
    };
    later(up, 900);
    $('holes').onclick = e => {
      const h = e.target.closest('.pal'); if (!h || done || !h.classList.contains('up') || h.disabled) return; G.tries++;
      if (h.dataset.id === w.id) {
        done = true; h.classList.add('got'); holes.forEach(x => { x.disabled = true; if (x !== h) x.classList.remove('up'); });
        stat(w.id, G.tries === 1); if (G.tries === 1) { G.stars++; starBar(); }
        const r = h.getBoundingClientRect(); $('stageCap').textContent = A.label(w); A.speak(A.label(w)); A.toast(pick(['Got you!', ...PRAISE])); celebrate(r.left + r.width / 2, r.top);
        later(next, 2000);
      } else { h.disabled = true; h.classList.add('bonk'); A.sfx('no'); later(() => h.classList.remove('up'), 350); const st = A.stage(); if (st) st.oops(() => later(() => play(), 200)); }
    };
  }

  /* ---------- Sort it!: watch the sign, put it in the right basket (food, animals, people…) ---------- */
  const CATPIC = { fam: '👪', talk: '👋', need: '🙋', feel: '😊', act: '🏃', food: '🍎', ani: '🐾', home: '🏠', out: '🚗', time: '🌦️', desc: '🎨', num: '🔢' };
  function sortIt() {
    const w = G.list[G.i], cats = G.extra; G.tries = 0;
    $('stageCap').textContent = '';
    $('gctl').innerHTML = `<button class="b go" id="replay">${A.ICON.play}Watch again</button><button class="b" id="slow">Slowly</button>`;
    $('gpanel').innerHTML = `<div class="prompt" style="min-height:0;padding:12px"><span style="font:600 24px Fredoka,sans-serif">Which basket does it go in?</span></div><div class="baskets n${cats.length}">${cats.map(c => `<button class="basket" data-c="${c.id}"><span class="bp" aria-hidden="true">${CATPIC[c.id] || '🧺'}</span><span>${esc(c.name)}</span><span class="bin" aria-hidden="true">🧺<b>${G.sorted[c.id] || ''}</b></span></button>`).join('')}</div>`;
    const play = sp => A.playSign(w.id, { loop: false, silent: true, noCaption: true, speed: sp });
    later(() => play(), 500);
    $('replay').onclick = () => play(); $('slow').onclick = () => play(.5);
    $('gpanel').onclick = e => {
      const b = e.target.closest('.basket'); if (!b || b.disabled) return; G.tries++;
      if (b.dataset.c === w.cat) {
        b.classList.add('right'); $('gpanel').querySelectorAll('.basket').forEach(c => c.disabled = true);
        stat(w.id, G.tries === 1); if (G.tries === 1) { G.stars++; starBar(); }
        G.sorted[w.cat] = (G.sorted[w.cat] || 0) + 1; b.querySelector('.bin b').textContent = G.sorted[w.cat];
        const r = b.getBoundingClientRect(); $('stageCap').textContent = A.label(w); A.speak(A.label(w)); A.toast((w.pic ? w.pic + ' ' : '') + A.label(w) + ' – ' + pick(PRAISE)); celebrate(r.left + r.width / 2, r.top); later(next, 2000);
      } else { b.classList.add('wrong'); b.disabled = true; A.sfx('no'); const st = A.stage(); if (st) st.oops(() => later(() => play(), 200)); }
    };
  }

  /* ---------- Beat the clock: as many right answers as you can before the time runs out ---------- */
  function clock() {
    const tok = (G.tok = (G.tok || 0) + 1);
    if (G.i === 0 && !G.limit) { G.limit = G.left = (A.S().reduce ? 120 : 75) * 1000; }
    let was = performance.now();
    const w = G.list[G.i], n = Math.max(2, A.S().game.choices), opts = shuffle([w].concat(distractors(w, n - 1))); G.tries = 0;
    $('stageCap').textContent = '';
    $('gctl').innerHTML = `<button class="b go" id="replay">${A.ICON.play}Watch again</button><button class="b" id="slow">Slowly</button>`;
    $('gpanel').innerHTML = `<div class="timer"><span aria-hidden="true">⏱️</span><div class="tbar"><i id="tfill"></i></div><b id="tleft"></b></div><div class="choices n${opts.length}">${opts.map(o => `<button class="choice" data-id="${esc(o.id)}">${pic(o)}<span>${esc(A.label(o))}</span></button>`).join('')}</div>`;
    const play = sp => A.playSign(w.id, { loop: false, silent: true, noCaption: true, speed: sp });
    later(() => play(), 250);
    $('replay').onclick = () => play(); $('slow').onclick = () => play(.5);
    const tick = () => {
      if (G.tok !== tok) return;
      const now = performance.now(); if (!document.hidden && $('modal').hidden) G.left = Math.max(0, G.left - Math.min(now - was, 1000)); was = now; // stops while the app is in the background or a popup is open
      const left = G.left, f = $('tfill');
      if (f) { f.style.width = (left / G.limit * 100) + '%'; f.classList.toggle('low', left < 15000); $('tleft').textContent = Math.ceil(left / 1000) + 's'; }
      if (left <= 0) { G.tok++; A.toast('Time’s up! ⏰'); $('gpanel').querySelectorAll('.choice').forEach(c => c.disabled = true); later(finish, 900); return; }
      later(tick, 200);
    };
    tick();
    $('gpanel').onclick = e => {
      const b = e.target.closest('.choice'); if (!b || b.disabled) return; G.tries++;
      if (b.dataset.id === w.id) {
        b.classList.add('right'); $('gpanel').querySelectorAll('.choice').forEach(c => c.disabled = true);
        stat(w.id, G.tries === 1); G.stars++; starBar(); A.sfx('ok'); $('stageCap').textContent = A.label(w);
        const r = b.getBoundingClientRect(); A.confetti(40, r.left + r.width / 2, r.top);
        if (G.i === G.list.length - 1) { G.tok++; A.toast('All done before the clock! 🏆'); }
        later(next, 700);
      } else { b.classList.add('wrong'); b.disabled = true; A.sfx('no'); }
    };
  }

  /* ---------- Frog hop: hop across the pond on the lily pad with the right word ---------- */
  function frog() {
    const w = G.list[G.i], n = Math.max(2, Math.min(4, A.S().game.choices)), opts = shuffle([w].concat(distractors(w, n - 1))), total = G.list.length; G.tries = 0;
    $('stageCap').textContent = '';
    $('gctl').innerHTML = `<button class="b go" id="replay">${A.ICON.play}Watch again</button><button class="b" id="slow">Slowly</button>`;
    $('gpanel').innerHTML = `<div class="river"><div class="rpath" role="img" aria-label="${G.i} of ${total} hops">${Array.from({ length: total }, (_, i) => `<i class="${i < G.i ? 'done' : i === G.i ? 'now' : ''}"></i>`).join('')}<span aria-hidden="true">🏡</span></div>
      <div class="pads n${opts.length}">${opts.map(o => `<button class="lpad" data-id="${esc(o.id)}"><span class="lily" aria-hidden="true"></span><span class="t">${pic(o)}${esc(A.label(o))}</span></button>`).join('')}</div>
      <div class="bank"><span class="frog" id="frog" aria-hidden="true">🐸</span></div></div>`;
    const play = sp => A.playSign(w.id, { loop: false, silent: true, noCaption: true, speed: sp });
    later(() => play(), 500);
    $('replay').onclick = () => play(); $('slow').onclick = () => play(.5);
    $('gpanel').onclick = e => {
      const b = e.target.closest('.lpad'); if (!b || b.disabled) return; G.tries++;
      if (b.dataset.id === w.id) {
        $('gpanel').querySelectorAll('.lpad').forEach(c => c.disabled = true); b.classList.add('right');
        stat(w.id, G.tries === 1); if (G.tries === 1) { G.stars++; starBar(); }
        const fr = $('frog'), a = fr.getBoundingClientRect(), t = b.getBoundingClientRect();
        fr.style.transform = `translate(${t.left + t.width / 2 - a.left - a.width / 2}px,${t.top + t.height * .35 - a.top - a.height / 2}px)`; fr.classList.add('hop');
        A.sfx('pop'); $('stageCap').textContent = A.label(w); A.speak(A.label(w));
        later(() => { A.toast(G.i === total - 1 ? 'Home at last! 🏡' : pick(['Ribbit!', ...PRAISE])); celebrate(t.left + t.width / 2, t.top); }, 450);
        later(next, 2000);
      } else { b.classList.add('sink'); b.disabled = true; A.sfx('no'); A.toast('Splash! Try another pad'); const st = A.stage(); if (st) st.oops(() => later(() => play(), 200)); }
    };
  }

  function start(id) {
    clearAll();
    let rnd = false;
    if (id === 'random') { rnd = true; const ids = Object.keys(TITLES).filter(x => !G || x !== G.id); id = pick(ids); }
    if (!TITLES[id]) { location.hash = 'games'; return; }
    { const D = A.D(); D.gamePlays = D.gamePlays || {}; D.gamePlays[id] = (D.gamePlays[id] || 0) + 1; A.save(); }
    const allSigned = () => A.allWords().filter(w => A.hasSign(w.id) && w.cat !== 'abc');
    let list, extra = null;
    const distinct = (src, n) => pickFrom(src, n, []); // no two words that share a sign
    if (id === 'match') list = distinct(shuffle(pool()), 6);
    else if (id === 'bingo') { list = distinct(shuffle(pool()), 9); if (list.length < 9) list = list.concat(pickFrom(shuffle(allSigned()), 9 - list.length, list)); }
    else if (id === 'monster') { const foods = allSigned().filter(w => w.cat === 'food'), pf = pool().filter(w => w.cat === 'food'); extra = foods; const from = shuffle(pf.length >= 3 ? pf : foods); list = Array.from({ length: Math.min(A.S().game.rounds || 8, from.length * 3) }, (_, i) => from[i % from.length]); }
    else if (id === 'pics') {
      const clear = w => w.pic && w.cat !== 'q' && !(w.own && w.pic === '⭐'), withPic = allSigned().filter(clear), pp = pool().filter(clear), N = A.S().game.rounds || 8;
      extra = withPic; list = pp.length >= 3 ? rounds(N * 3).filter(clear).slice(0, N) : shuffle(withPic).slice(0, N);
      while (list.length && list.length < N) list.push(list[list.length % Math.max(1, pp.length || list.length)]);
    }
    else if (id === 'sort') {
      const N = A.S().game.rounds || 8, ok = c => c !== 'abc' && c !== 'q' && CATPIC[c], pl = pool().filter(w => ok(w.cat)), src = pl.length >= 4 ? pl : allSigned().filter(w => ok(w.cat));
      const by = {}; src.forEach(w => (by[w.cat] = by[w.cat] || []).push(w));
      let cs = shuffle(Object.keys(by)).sort((a, b) => by[b].length - by[a].length).slice(0, 3);
      if (cs.length < 2) { const more = shuffle(WORDS.CATS.map(c => c.id).filter(c => ok(c) && !cs.includes(c) && allSigned().some(w => w.cat === c))).slice(0, 3 - cs.length); cs = cs.concat(more); more.forEach(c => by[c] = allSigned().filter(w => w.cat === c)); }
      cs = shuffle(cs); extra = WORDS.CATS.filter(c => cs.includes(c.id)).sort((a, b) => cs.indexOf(a.id) - cs.indexOf(b.id));
      let words = shuffle(cs.flatMap(c => by[c])); const other = WORDS.WORDS.filter(w => cs.includes(w.cat) && A.hasSign(w.id));
      { const ok2 = words.filter(w => !other.some(o => o.cat !== w.cat && A.sameSign(o.id, w.id))); if (ok2.length >= 2) words = ok2; } // skip signs that also belong in another basket
      list = []; for (let i = 0; i < N && words.length; i++) list.push(words[i % words.length]);
    }
    else if (id === 'clock') list = rounds(Math.max(10, (A.S().game.rounds || 8) + 4));
    else list = rounds(A.S().game.rounds || 8);
    G = { id, rnd, list, extra, i: 0, stars: 0, round: { show: showMe, guess, balloons, copy: copyCat, match, bingo, monster, wheel, yesno, train, rocket, fish, pics: picsRound, spot, race, moles, sort: sortIt, clock, frog }[id] };
    if (id === 'sort') G.sorted = {};
    if (list.length < (id === 'match' ? 2 : 1)) { $('main').innerHTML = `<p class="empty">There are no signs to play with yet. Tick some known signs in “Our words”, or choose “All signs” on the Games page.</p><a class="b" href="#games" style="margin-top:10px">Back to games</a>`; return; }
    shell(id); G.round();
  }
  window.addEventListener('hashchange', () => { if (!location.hash.startsWith('#game-')) clearAll(); });
  window.GAMES = { start, pool, STICKERS };
})();
