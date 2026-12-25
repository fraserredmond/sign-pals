/* Sign Pals – keeping several devices in step.
   Each device keeps its own full copy. A sync service (js/config.js, server/worker.js) holds one encrypted copy per family that
   the devices read, merge with and write back. If this site has no service, a script in the family's own Google account does the same job. Every item (a tick, a note, a sticker…) has its own time stamp and the
   newest change wins, so two devices can both make changes and nothing is overwritten wholesale.
   The key is made on the first device and only travels inside the sync code, so the service only ever stores scrambled text. */
(function () {
  'use strict';
  const A = window.APP, $ = id => document.getElementById(id), esc = A.esc;
  const LS = 'signpals-sync', TAG = 'SIGNPALS-SYNC-1:', TAG2 = 'SIGNPALS-SYNC-2:', SERVER = window.SIGNPALS_SYNC_SERVER || '', GAS = /^https:\/\/script\.google\.com\/(?:a\/macros\/[\w.-]+|macros)\/s\/[\w-]+\/exec$/;
  const LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  const GROUPS = [
    ['signs', 'Personal sign set and adjusted signs'],
    ['fun', 'Stickers and game counts'],
    ['prefs', 'Sign and game settings (sign language, spellings, hand, speed, rounds, choices)']];
  const PREFS = ['lang', 'words', 'hand', 'speed', 'loop', 'showConf', 'game'];

  /* this device's sync details, kept apart from the main data so they never end up in a backup:
     { url ('' = this site's sync service), key, rev, at (last sync), dirty, off: {group: 1}, t: { item: [time, fingerprint] } } */
  let C = null; const load = () => { try { C = JSON.parse(localStorage.getItem(LS) || 'null'); } catch (e) { C = null; } if (C && !((C.url || SERVER) && C.key && C.t)) C = null; }; load();
  const store = () => { try { if (C) localStorage.setItem(LS, JSON.stringify(C)); else localStorage.removeItem(LS); } catch (e) { } };

  /* ---------- the app's data as a flat list of items ---------- */
  const groupOf = k => { const p = k.slice(0, k.indexOf(':')); return p === 'pers' || p === 'e' ? 'signs' : p === 'st' || p === 'g' || p === 's' ? 'fun' : p === 'x' ? 'prefs' : 'words'; };
  const on = g => g === 'words' || !(C && C.off && C.off[g]);
  function flatten() {
    const D = A.D(), P = D.progress, o = {};
    for (const m of ['k', 'u', 'p']) for (const id in P[m]) if (P[m][id]) o[m + ':' + id] = 1;
    for (const id in P.n) if (P.n[id]) o['n:' + id] = P.n[id];
    for (const id in P.ver) if (P.ver[id]) o['ver:' + id] = P.ver[id];
    for (const c of P.custom) if (c && c.id) o['own:' + c.id] = { cat: c.cat, label: c.label, pic: c.pic || '' };
    if (on('signs')) { if (D.personal) o['pers:'] = D.personal; for (const l in D.edits) for (const id in D.edits[l]) o['e:' + l + ':' + id] = D.edits[l][id]; }
    if (on('fun')) {
      for (const x of D.stickers) o['st:' + x] = (o['st:' + x] || 0) + 1;
      for (const g in D.gamePlays || {}) if (D.gamePlays[g]) o['g:' + g] = D.gamePlays[g];
      for (const id in D.stats) { const s = D.stats[id]; if (s && s.seen) o['s:' + id] = [s.seen, s.ok, s.miss, s.last || 0]; }
    }
    if (on('prefs')) for (const k of PREFS) o['x:' + k] = D.settings[k];
    return o;
  }
  /* put one item from another device into the app's data (null = it was removed there) */
  function apply(key, v) {
    const D = A.D(), P = D.progress, i = key.indexOf(':'), kind = key.slice(0, i), id = key.slice(i + 1), isObj = x => x && typeof x === 'object';
    if (kind === 'k' || kind === 'u' || kind === 'p') { if (v) P[kind][id] = 1; else delete P[kind][id]; }
    else if (kind === 'n' || kind === 'ver') { if (typeof v === 'string' && v) P[kind][id] = v.slice(0, 500); else delete P[kind][id]; }
    else if (kind === 'own') {
      const at = P.custom.findIndex(c => c.id === id);
      if (!isObj(v)) { if (at >= 0) P.custom.splice(at, 1); } else { const c = at >= 0 ? P.custom[at] : (P.custom.push({ id }), P.custom[P.custom.length - 1]); c.cat = String(v.cat); c.label = String(v.label).slice(0, 60); if (v.pic) c.pic = String(v.pic); else delete c.pic; }
    }
    else if (kind === 'pers') { D.personal = isObj(v) && isObj(v.signs) && (v.base === 'uk' || v.base === 'asl') ? v : null; }
    else if (kind === 'e') { const j = id.indexOf(':'), l = id.slice(0, j), w = id.slice(j + 1); if (!D.edits[l]) return; if (isObj(v) && Array.isArray(v.keys)) D.edits[l][w] = v; else delete D.edits[l][w]; }
    else if (kind === 'st') { const want = Math.max(0, Math.min(500, +v || 0)); let have = D.stickers.filter(x => x === id).length; while (have < want) { D.stickers.push(id); have++; } while (have > want) { D.stickers.splice(D.stickers.lastIndexOf(id), 1); have--; } }
    else if (kind === 'g') { D.gamePlays = D.gamePlays || {}; if (+v > 0) D.gamePlays[id] = Math.floor(+v); else delete D.gamePlays[id]; }
    else if (kind === 's') { if (Array.isArray(v)) D.stats[id] = { seen: +v[0] || 0, ok: +v[1] || 0, miss: +v[2] || 0, last: +v[3] || 0 }; else delete D.stats[id]; }
    else if (kind === 'x' && PREFS.includes(id) && v != null && typeof v === typeof D.settings[id]) { if (id === 'game') Object.assign(D.settings.game, v); else D.settings[id] = v; }
  }
  /* short fingerprint of a value, to notice changes without keeping a second copy */
  const memo = new WeakMap();
  function print(v) {
    const big = v && typeof v === 'object' && v.signs; if (big && memo.has(v)) return memo.get(v);
    const s = JSON.stringify(v); let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
    const r = (h >>> 0).toString(36) + '.' + s.length.toString(36); if (big) memo.set(v, r); return r;
  }
  /* stamp everything that has changed since last time; "when" is used for items never seen before */
  function stamp(when) {
    const f = flatten(), now = Date.now(), t = C.t; let n = 0;
    for (const k in f) { const h = print(f[k]); if (!t[k]) { t[k] = [when || now, h]; n++; } else if (t[k][1] !== h) { t[k] = [Math.max(now, t[k][0] + 1), h]; n++; } }
    for (const k in t) if (t[k][1] && !(k in f) && on(groupOf(k))) { t[k] = [Math.max(now, t[k][0] + 1), 0]; n++; }
    return n;
  }
  /* take newer items from the shared copy; returns how many changed here */
  function takeIn(items) {
    const ch = [], t = C.t;
    for (const k in items) { if (!Array.isArray(items[k]) || !on(groupOf(k))) continue; const [ts, v] = items[k], mine = t[k]; if (mine && (mine[0] > ts || (mine[0] === ts && mine[1] === (v == null ? 0 : print(v))))) continue; const same = mine && mine[1] === (v == null ? 0 : print(v)); if (!same) { apply(k, v); ch.push(k); } t[k] = [ts, mine ? mine[1] : 0]; }
    if (ch.length) { const f = flatten(); for (const k of ch) t[k][1] = k in f ? print(f[k]) : 0; }
    return ch.length;
  }
  /* the shared copy plus anything newer here; null if there's nothing to send */
  function putOut(items) {
    const f = flatten(), out = Object.assign({}, items), old = Date.now() - 365 * 864e5; let n = 0;
    for (const k in C.t) { if (!on(groupOf(k))) continue; const [ts, h] = C.t[k], r = out[k]; if (r && r[0] >= ts) continue; if (!h && !r) continue; out[k] = [ts, k in f ? f[k] : null]; n++; }
    if (n) for (const k in out) if (out[k][1] == null && out[k][0] < old) delete out[k]; // forget removals after a year
    return n ? out : null;
  }

  /* ---------- scrambling and squeezing ---------- */
  const b64u = b => { let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode.apply(null, b.subarray(i, i + 8192)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  const unb = t => Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
  const pipe = async (b, S) => new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new S('deflate-raw'))).arrayBuffer());
  const key = k => crypto.subtle.importKey('raw', unb(k), 'AES-GCM', false, ['encrypt', 'decrypt']);
  async function seal(obj, k) { const iv = crypto.getRandomValues(new Uint8Array(12)), ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await key(k), await pipe(new TextEncoder().encode(JSON.stringify(obj)), CompressionStream))), all = new Uint8Array(12 + ct.length); all.set(iv); all.set(ct, 12); return 'SP1.' + b64u(all); }
  async function open(text, k) {
    if (!/^SP1\./.test(text)) throw fail('Update Sign Pals on this device: the shared copy was saved by a newer version.');
    const b = unb(text.slice(4)); let p; try { p = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.subarray(0, 12) }, await key(k), b.subarray(12)); } catch (e) { throw fail('The shared copy was made with a different sync code.', 'key'); }
    return JSON.parse(new TextDecoder().decode(await pipe(p, DecompressionStream)));
  }
  const able = () => !!(window.crypto && crypto.subtle && window.CompressionStream && window.DecompressionStream);
  const fail = (m, code) => Object.assign(new Error(m), { nice: true, code });

  /* ---------- the sync code ---------- */
  const encode = c => { if (!c.url) return TAG2 + c.key; const m = c.url.match(/^https:\/\/script\.google\.com\/macros\/s\/([\w-]+)\/exec$/); return TAG + (m ? m[1] : '~' + b64u(new TextEncoder().encode(c.url))) + '.' + c.key; };
  function decode(text) {
    try { text = decodeURIComponent(String(text || '')); } catch (e) { text = String(text); } text = text.replace(/\s+/g, ''); const h = text.match(new RegExp(TAG2 + '([\\w-]{22})')); if (h) return { url: '', key: h[1] };
    const i = text.indexOf(TAG); if (i < 0) return null;
    const m = text.slice(i + TAG.length).match(/^(~?[\w-]+)\.([\w-]{22})/); if (!m) return null;
    const url = m[1][0] === '~' ? new TextDecoder().decode(unb(m[1].slice(1))) : `https://script.google.com/macros/s/${m[1]}/exec`;
    return okUrl(url) ? { url, key: m[2] } : null;
  }
  const okUrl = u => GAS.test(u) || (LOCAL && /^http:\/\/(localhost|127\.0\.0\.1)[:/]/.test(u));

  /* ---------- talking to the script ---------- */
  /* the service finds a family's copy by a name worked out from the key, which can't be turned back into the key */
  const room = async k => b64u(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('Sign Pals sync ' + k)))).slice(0, 32);
  async function ask(c, q) {
    const url = c.url || SERVER, own = !c.url; if (!url) throw fail('This copy of Sign Pals doesn’t have a sync service.'); if (own) q.room = await room(c.key);
    const ac = new AbortController(), to = setTimeout(() => ac.abort(), 40000); let r, txt;
    try { r = await fetch(url, { method: 'POST', body: JSON.stringify(q), credentials: 'omit', signal: ac.signal }); txt = await r.text(); }
    catch (e) { throw fail(navigator.onLine === false ? 'This device is offline.' : own ? 'Couldn’t reach the sync service. Check the internet connection.' : 'Couldn’t reach the Google script. Check the internet connection, and that “Who has access” is set to Anyone.', 'net'); }
    finally { clearTimeout(to); }
    let j; try { j = JSON.parse(txt); } catch (e) { throw fail(own ? 'The sync service isn’t answering properly just now.' : 'The Google script didn’t answer properly. Check the whole script was pasted in and that “Who has access” is set to Anyone.'); }
    if (j.error) throw fail(j.error); return j;
  }

  /* ---------- syncing ---------- */
  let busy = false, again = false, timer = 0, lastErr = '', wait = 0, stale = false;
  async function sync() {
    if (!C || busy) { again = busy; return false; } busy = true; again = false; clearTimeout(timer); paint();
    let ok = false;
    try { ok = navigator.locks ? await navigator.locks.request(LS, once) : await once(); lastErr = ''; wait = 0; }
    catch (e) { lastErr = e.nice ? e.message : 'Something went wrong while syncing.'; if (!e.nice) console.error(e); wait = Math.min(600, (wait || 15) * 2); if (C) timer = setTimeout(sync, wait * 1000); }
    busy = false; paint(); if (again && !lastErr) soon(2000); return ok;
  }
  async function once() {
    const me = C; let got = 0;
    for (let tries = 0; tries < 5; tries++) {
      if (stamp()) me.dirty = true;
      const r = await ask(me, me.url || me.dirty || !me.rev ? { op: 'get' } : { op: 'get', rev: me.rev }); if (C !== me) return false;
      if (r.gone) return gone(me);
      if (me.joining && !r.data) throw fail('Nothing was found for that code. Check that all of it was copied.');
      if (r.same) { me.at = Date.now(); store(); redraw(); return true; }
      const doc = r.data ? await open(r.data, me.key) : { items: {} }; if (C !== me) return false;
      stamp(); got += takeIn(doc.items || {}); const out = putOut(doc.items || {}); store();
      if (out) {
        const w = await ask(me, { op: 'put', rev: r.rev, data: await seal({ v: 1, items: out }, me.key) }); if (C !== me) return false;
        if (w.gone) return gone(me);
        if (w.conflict) continue; // another device saved in between: read it and merge again
        r.rev = w.rev;
      }
      me.rev = r.rev;
      me.at = Date.now(); me.dirty = Object.keys(me.t).some(k => on(groupOf(k)) && out && out[k] && out[k][0] < me.t[k][0]); store();
      if (got) { A.save(); A.applyAll(); stale = true; } redraw(); return true;
    }
    throw fail('Several devices are saving at once. It will try again shortly.');
  }
  /* syncing was switched off for everyone from another device: this one keeps its words */
  function gone(me) { if (!me.at) throw fail('Syncing with this code has been turned off. Get a new code from another device.'); leave(); view = ''; show(); A.toast('Syncing was turned off from another device. Your words are still here.'); return false; }
  /* show changes that arrived, but never while someone is typing, adjusting a sign, in a popup or playing */
  function redraw() { if (stale && A.idle()) { stale = false; A.refreshView(); } }
  const soon = ms => { if (!C) return; clearTimeout(timer); timer = setTimeout(sync, ms); };
  /* called by the app each time it saves */
  function changed() { if (!C) return; if (stamp()) { C.dirty = true; store(); if (!busy) soon(5000); else again = true; paint(); } }
  document.addEventListener('visibilitychange', () => { if (!C) return; if (document.hidden) { if (C.dirty) sync(); } else if (C.dirty || Date.now() - (C.at || 0) > 60000) sync(); });
  addEventListener('online', () => soon(1000));
  addEventListener('storage', e => { if (e.key === LS) { load(); paint(); } });
  setInterval(() => { redraw(); if (C && !document.hidden && Date.now() - (C.at || 0) > 5 * 60000 && !lastErr) sync(); }, 20000);

  /* ---------- joining and leaving ---------- */
  const newKey = () => b64u(crypto.getRandomValues(new Uint8Array(16)));
  async function join(url, k, how) { // how: 'first' | 'combine' | 'shared'
    const before = A.snap();
    if (how === 'shared') A.clearShared();
    C = { url, key: k, at: 0, dirty: true, off: {}, t: {} }; if (how !== 'first') C.joining = 1; stamp(how === 'first' ? 0 : 1); // things already on a joining device count as old, so the shared copy wins any disagreement
    const keep = C, ok = await sync();
    if (!ok) { const m = lastErr; if (C === keep) { C = null; clearTimeout(timer); store(); } lastErr = ''; if (how === 'shared') A.restore(before); throw fail(m || 'Couldn’t sync.'); }
    delete keep.joining; store(); return before;
  }
  function leave() { C = null; clearTimeout(timer); lastErr = ''; store(); }

  /* ---------- Settings → Grown-ups ---------- */
  const ago = t => { const m = Math.round((Date.now() - t) / 60000); return !t ? 'not yet' : m < 1 ? 'just now' : m < 60 ? `${m} minute${m === 1 ? '' : 's'} ago` : m < 1440 ? `${Math.round(m / 60)} hour${Math.round(m / 60) === 1 ? '' : 's'} ago` : new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' }); };
  let view = ''; // which part is open: '' | 'setup' | 'code' | 'add'
  function status() { return busy ? 'Syncing…' : lastErr ? `Not synced: ${esc(lastErr)}` : `Last synced ${ago(C.at)}${C.dirty ? ' · changes waiting' : ''}.`; }
  function section() { return `<div class="set" id="syncBox">${inner()}</div>`; }
  function inner() {
    const head = '<span class="lbl">Sync between devices</span>';
    if (!able()) return head + '<p class="small mut">This browser is too old for syncing, or the app wasn’t opened from a secure (https) address. Use a backup file instead.</p>';
    if (!C) return head + `<p class="small mut" style="margin:0 0 8px">Keeps words, signs and stickers the same on every device. ${SERVER ? 'There’s no account to make, and everything' : 'It uses a small free script in your own Google account. Everything'} is encrypted, so only your devices can read it.</p>
      <div class="row">${SERVER ? '<button class="b go" data-sync="begin">Start syncing</button>' : `<button class="b soft" data-sync="setup" aria-expanded="${view === 'setup'}">Set up the first device</button>`}<button class="b soft" data-sync="code" aria-expanded="${view === 'code'}">I have a sync code</button></div>
      ${view === 'setup' ? `<ol class="steps" style="margin-top:12px">
        <li>On a computer, open <a href="https://script.new" target="_blank" rel="noopener">script.new</a> and sign in to Google.</li>
        <li>Delete what’s there, then paste this in: <button class="b soft" data-sync="script" style="margin-top:4px">Copy script</button><span id="syncScr"></span></li>
        <li>Press <b>Deploy → New deployment</b>, then the cog → <b>Web app</b>.</li>
        <li>Set <b>Execute as</b> to <b>Me</b> and <b>Who has access</b> to <b>Anyone</b>, then press <b>Deploy</b>.</li>
        <li>Copy the <b>Web app URL</b> and paste it here: <input type="text" id="syncUrl" inputmode="url" autocomplete="off" spellcheck="false" placeholder="https://script.google.com/macros/s/…/exec" aria-label="Web app URL" style="width:100%;margin-top:6px"><button class="b go" data-sync="start" style="margin-top:6px">Start syncing</button></li></ol>`
      : view === 'code' ? `<textarea id="syncCode" rows="3" placeholder="Paste the sync code or link here" aria-label="Sync code" spellcheck="false" style="margin-top:10px"></textarea><div class="row" style="margin-top:6px"><button class="b go" data-sync="join">Continue</button></div>` : ''}<div id="syncOut" role="status"></div>`;
    return head + `<p class="small" id="syncStat" style="margin:0 0 8px;font-weight:700">${status()}</p>
      <div class="row"><button class="b go" data-sync="now">Sync now</button><button class="b soft" data-sync="add" aria-expanded="${view === 'add'}">Add another device</button><button class="b soft dan" data-sync="stop">Stop syncing</button></div>
      ${view === 'add' ? addView() : view === 'stop' ? `<div class="detail" style="margin-top:10px"><p style="margin:0">Every device keeps the words it has now.</p><div class="row" style="margin-top:8px"><button class="b soft dan" data-sync="leave">Stop on this device</button><button class="b soft dan" data-sync="erase">Stop on every device</button></div><p class="small mut" style="margin:6px 0 0">“Every device” also deletes the shared copy.</p></div>` : ''}<div id="syncOut" role="status"></div>
      <p class="small" style="margin:12px 0 0;font-weight:800">What this device shares</p>
      <label class="toggle"><input type="checkbox" checked disabled>Words, ticks, stars and notes</label>
      ${GROUPS.map(([g, t]) => `<label class="toggle"><input type="checkbox" data-syncg="${g}" ${on(g) ? 'checked' : ''}>${t}</label>`).join('')}
      <p class="small mut" style="margin:4px 0 0">Never shared: the PIN, character, looks and sound. It syncs by itself when the app opens and after changes.</p>`;
  }
  const webAddr = () => location.protocol === 'https:' || LOCAL ? location.origin + location.pathname.replace(/index\.html$/, '') + '#sync=' + encode(C) : '';
  function addView() {
    const w = webAddr();
    return `<div class="detail" style="margin-top:10px">${w ? `<div class="qrrow"><div id="syncQr" role="img" aria-label="QR code for adding a device"></div><p style="margin:0">Scan this with the other device’s camera, or copy the link or code to it. Anyone with it can see and change your words, so only share it with family.</p></div>` : '<p style="margin:0">Copy this code to the other device: Settings → Grown-ups → <b>I have a sync code</b>. Anyone with it can see and change your words, so only share it with family.</p>'}
      <div class="row" style="margin-top:10px">${w ? '<button class="b soft" data-sync="link">Copy link</button>' : ''}<button class="b soft" data-sync="copy">Copy code</button></div><div id="syncCp"></div>
      ${w ? '<p class="small mut">If Sign Pals is on an iPhone or iPad Home Screen, use the code: open the app from its icon, then Settings → Grown-ups → <b>I have a sync code</b>.</p>' : ''}</div>`;
  }
  function drawQr() {
    const box = $('syncQr'); if (!box) return;
    const go = () => { try { const q = window.qrcode(0, 'M'); q.addData(webAddr()); q.make(); box.innerHTML = q.createSvgTag({ cellSize: 4, margin: 12, scalable: true }); } catch (e) { box.remove(); } };
    if (window.qrcode) return go(); const s = document.createElement('script'); s.src = 'vendor/qrcode.js'; s.onload = go; s.onerror = () => box.remove(); document.head.appendChild(s);
  }
  function show() { const b = $('syncBox'); if (b) { b.innerHTML = inner(); drawQr(); } }
  function paint() { const s = $('syncStat'); if (s && C) s.innerHTML = status(); const n = document.querySelector('[data-sync="now"]'); if (n) n.disabled = busy; }
  const say = (m, bad) => { const o = $('syncOut'); if (o) o.innerHTML = m ? `<p class="small" style="margin:8px 0 0;font-weight:700${bad ? ';color:var(--no)' : ''}">${m}</p>` : ''; };
  function badUrl(u) {
    if (!u) return 'Paste the Web app URL first.';
    if (/docs\.google\.com\/spreadsheets/.test(u)) return 'That’s a spreadsheet link. An app can read one of those but can’t save to it, so it needs the script from the steps above.';
    if (/\/dev(\?|$)/.test(u)) return 'That’s the test address. Use the one ending in /exec, from Deploy → Manage deployments.';
    if (/script\.google\.com\/.*\/edit/.test(u)) return 'That’s the address of the script editor. Use the Web app URL from the Deploy step, which ends in /exec.';
    return 'That isn’t a Web app URL. It should start with https://script.google.com/ and end with /exec.';
  }
  async function start(fresh) {
    const u = ($('syncUrl').value || '').trim(), c = decode(u); if (c) return confirmJoin(c);
    if (!okUrl(u)) return say(badUrl(u), true); say('Connecting…');
    try {
      const r = await ask({ url: u }, { op: 'get' });
      if (r.data && !fresh) { const o = $('syncOut'); if (o) o.innerHTML = '<div class="detail" style="margin-top:8px"><b>This script already holds a shared copy.</b><p class="small" style="margin:6px 0 0">To join it, use the sync code from a device that’s already syncing. Starting again erases that copy, and those devices will stop syncing.</p><div class="row" style="margin-top:8px"><button class="b soft" data-sync="code">I have a sync code</button><button class="b soft dan" data-sync="fresh">Start again</button></div></div>'; return; }
      if (r.data) await ask({ url: u }, { op: 'clear' });
      await join(u, newKey(), 'first'); view = 'add'; show(); A.toast('Syncing is on');
    } catch (e) { say(esc(e.nice ? e.message : 'Something went wrong.'), true); if (!e.nice) console.error(e); }
  }
  async function begin(b) {
    b.disabled = true; say('Starting…'); try { await join('', newKey(), 'first'); view = 'add'; show(); A.toast('Syncing is on'); }
    catch (e) { say(esc(e.nice ? e.message : 'Something went wrong.'), true); b.disabled = false; if (!e.nice) console.error(e); }
  }
  async function erase(b) {
    b.disabled = true; try { await ask(C, { op: 'delete' }); leave(); view = ''; show(); A.toast('Syncing has stopped and the shared copy is deleted'); } catch (e) { say(esc(e.nice ? e.message : 'Something went wrong.'), true); b.disabled = false; }
  }
  const quit = () => { leave(); view = ''; show(); A.toast('This device has stopped syncing'); };
  /* joining asks what to do with anything already on this device */
  function confirmJoin(c) {
    const P = A.P(), n = Object.keys(P.k).length + Object.keys(P.p).length + P.custom.length + Object.keys(P.n).length;
    A.openModal('Sync this device', `<p style="margin-top:0">${C ? '<b>This device is already syncing.</b> Continuing switches it to the new code. ' : ''}${n ? `This device already has ${Object.keys(P.k).length} known sign${Object.keys(P.k).length === 1 ? '' : 's'}. Which would you like?` : 'It will get the words, signs and stickers from your other devices, and stay in step with them.'}</p>
      <div class="row" style="display:flex;flex-wrap:wrap;gap:8px"><button class="b go" data-j="shared">${n ? 'Use the shared copy' : 'Start syncing'}</button>${n ? '<button class="b soft" data-j="combine">Combine both</button>' : ''}<button class="b soft" data-j="copy">Copy the code</button></div>
      ${n ? '<p class="small mut">“Use the shared copy” replaces the words, signs and stickers here. “Combine both” adds them together on every device.</p>' : ''}
      <p class="small mut">Using Sign Pals from an iPhone or iPad Home Screen icon? Copy the code instead, then open the app from its icon and go to Settings → Grown-ups → I have a sync code.</p><div id="jOut" role="status"></div>`, body => {
      body.onclick = async e => {
        const b = e.target.closest('[data-j]'); if (!b) return; if (b.dataset.j === 'copy') return A.copyText(encode(c), 'jOut');
        body.querySelectorAll('[data-j]').forEach(x => x.disabled = true); $('jOut').innerHTML = '<p class="small" style="font-weight:700">Getting your words…</p>'; const old = C;
        try { const before = await join(c.url, c.key, b.dataset.j); view = ''; A.closeModal(); A.applyAll(); A.refreshView(); A.undoable(before, 'This device is now synced', leave); }
        catch (err) { C = old; store(); if (!err.nice) console.error(err); const o = $('jOut'); if (o) o.innerHTML = `<p class="small" style="font-weight:700;color:var(--no)">${esc(err.nice ? err.message : 'Something went wrong.')}</p>`; body.querySelectorAll('[data-j]').forEach(x => x.disabled = false); }
      };
    });
  }
  /* clicks inside the Settings panel; returns true if it was one of ours */
  function click(b) {
    const a = b.dataset.sync; if (!a) return false;
    if (a === 'begin') begin(b); else if (a === 'erase') erase(b); else if (a === 'leave') quit();
    else if (a === 'setup' || a === 'code' || a === 'add') { view = view === a ? '' : a; show(); }
    else if (a === 'script') A.copyText(SCRIPT, 'syncScr');
    else if (a === 'start') start(false); else if (a === 'fresh') start(true);
    else if (a === 'join') { const c = decode($('syncCode').value); if (c) confirmJoin(c); else say('That isn’t a sync code. On a device that’s already syncing, press Add another device → Copy code.', true); }
    else if (a === 'now') { say(''); sync(); }
    else if (a === 'copy') A.copyText(encode(C), 'syncCp'); else if (a === 'link') A.copyText(webAddr(), 'syncCp');
    else if (a === 'stop' && !C.url) { view = view === 'stop' ? '' : 'stop'; show(); }
    else if (a === 'stop') { if (b.dataset.arm !== '1') { b.dataset.arm = '1'; b.textContent = 'Tap again to stop'; } else quit(); }
    return true;
  }
  function toggle(t) {
    const g = t.dataset.syncg; if (!g || !C) return false;
    for (const k in C.t) if (groupOf(k) === g) delete C.t[k]; // forget the old times, so switching back on takes the shared copy's version
    if (t.checked) { delete C.off[g]; stamp(1); C.dirty = true; } else C.off[g] = 1; store(); if (t.checked) sync(); return true;
  }

  /* a scanned or pasted link: …/#sync=CODE. The code is removed from the address bar straight away. */
  function fromLink() {
    if (!/^#sync=/.test(location.hash)) return; const c = decode(location.hash.slice(6)); history.replaceState(null, '', location.pathname + location.search + '#signs');
    const go = () => { if (!c) { A.toast('That sync link isn’t complete. Copy it again.'); return; } if (!able()) { A.toast('This browser is too old for syncing'); return; } if (A.canEdit()) confirmJoin(c); else A.askUnlock(() => confirmJoin(c)); };
    if (document.readyState === 'complete') { A.route(); go(); } else addEventListener('load', () => setTimeout(go, 300));
  }
  addEventListener('hashchange', fromLink); fromLink();
  if (C && A.blank) { C.t = {}; stamp(1); store(); } // the main data has been lost on this device: fetch it again rather than telling the others to delete theirs
  else if (C) { if (stamp()) C.dirty = true; store(); }
  if (C) soon(1200);

  /* The script that runs in the family's Google account. It needs no permissions: it only uses its own storage. */
  const SCRIPT = `// Sign Pals sync. Keeps one encrypted copy of your family's words and signs.
// Only your devices have the key, so nobody can read what is stored here.
function doGet() {
  return ContentService.createTextOutput('Sign Pals sync is working. Paste this page\\'s address into Sign Pals.');
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    var ask = JSON.parse(e.postData.contents);
    var store = PropertiesService.getScriptProperties();
    var all = store.getProperties();
    var rev = Number(all.rev || 0), parts = Number(all.parts || 0), i;
    if (ask.op === 'clear') {
      store.setProperties({ rev: String(rev + 1), parts: '0' }, true);
      return reply({ ok: true, rev: rev + 1 });
    }
    if (ask.op === 'put') {
      if (Number(ask.rev) !== rev) return reply({ conflict: true, rev: rev });
      var text = String(ask.data);
      if (text.length > 480000) return reply({ error: 'There is too much to sync (Google allows about 480 KB).' });
      var next = { rev: String(rev + 1) }, n = 0;
      for (i = 0; i < text.length; i += 8000) next['p' + n++] = text.substr(i, 8000);
      next.parts = String(n);
      store.setProperties(next, true);
      return reply({ ok: true, rev: rev + 1 });
    }
    var out = '';
    for (i = 0; i < parts; i++) out += all['p' + i];
    return reply({ ok: true, rev: rev, data: out });
  } catch (err) {
    return reply({ error: 'The Google script had a problem: ' + err.message });
  } finally {
    lock.releaseLock();
  }
}

function reply(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
`;
  window.SYNC = { section, click, toggle, changed, sync, leave, on: () => !!C, drawQr, script: SCRIPT, _: () => C };
})();
