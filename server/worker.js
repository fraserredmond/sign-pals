/* Sign Pals sync service, for a free Cloudflare Worker with a D1 database bound as "DB".
   Each family has one row: a scrambled copy that only their own devices can read. The service never receives the key,
   a name, an email address or a password. Setup steps are in README.md → "Setting up the sync service". */
const MAX_SIZE = 300000;       // characters per family (a full personal sign set is about 120,000)
const NEW_PER_DAY = 300;       // new families a day, so nobody can fill the database
const KEEP_DAYS = 400;         // copies unused for this long are deleted; devices still have their own words

const reply = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json', 'access-control-allow-origin': '*', 'cache-control': 'no-store' } });
const DAY = 864e5;

async function handle(ask, db) {
  const id = String(ask.room || ''), now = Date.now();
  if (!/^[\w-]{22,43}$/.test(id)) return reply({ error: 'That sync code isn’t right.' }, 400);

  if (ask.op === 'get') {
    const r = await db.prepare('SELECT rev, seen, gone FROM families WHERE id = ?').bind(id).first();
    if (!r) return reply({ rev: 0, data: '' });
    if (r.gone) return reply({ gone: true });
    if (now - r.seen > 7 * DAY) await db.prepare('UPDATE families SET seen = ? WHERE id = ?').bind(now, id).run();
    if (ask.rev && ask.rev === r.rev) return reply({ same: true, rev: r.rev });
    const d = await db.prepare('SELECT rev, data FROM families WHERE id = ?').bind(id).first();
    return reply({ rev: d.rev, data: d.data });
  }

  if (ask.op === 'put') {
    const data = ask.data, rev = Number(ask.rev) || 0, next = Math.max(now, rev + 1);
    if (typeof data !== 'string' || !/^SP\d+\.[\w-]+$/.test(data)) return reply({ error: 'That isn’t Sign Pals data.' }, 400);
    if (data.length > MAX_SIZE) return reply({ error: 'There is too much to sync.' }, 413);
    let done;
    if (rev) done = await db.prepare('UPDATE families SET rev = ?, data = ?, seen = ? WHERE id = ? AND rev = ? AND gone = 0').bind(next, data, now, id, rev).run();
    else {
      const today = await db.prepare('SELECT COUNT(*) AS n FROM families WHERE made > ?').bind(now - DAY).first();
      if (today.n >= NEW_PER_DAY) return reply({ error: 'The sync service is busy. Try again tomorrow.' }, 429);
      await db.prepare('DELETE FROM families WHERE seen < ?').bind(now - KEEP_DAYS * DAY).run();
      done = await db.prepare('INSERT INTO families (id, rev, data, made, seen, gone) VALUES (?, ?, ?, ?, ?, 0) ON CONFLICT (id) DO NOTHING').bind(id, next, data, now, now).run();
    }
    if (done.meta.changes) return reply({ ok: true, rev: next });
    const r = await db.prepare('SELECT gone FROM families WHERE id = ?').bind(id).first();
    return reply(r && r.gone ? { gone: true } : { conflict: true });
  }

  /* erase a family's copy, leaving a marker so their other devices know to stop too */
  if (ask.op === 'delete') { await db.prepare("UPDATE families SET data = '', gone = 1, seen = ? WHERE id = ?").bind(now, id).run(); return reply({ ok: true }); }
  return reply({ error: 'Unknown request.' }, 400);
}

const setUp = db => db.batch([
  db.prepare('CREATE TABLE IF NOT EXISTS families (id TEXT PRIMARY KEY, rev INTEGER NOT NULL, data TEXT NOT NULL, made INTEGER NOT NULL, seen INTEGER NOT NULL, gone INTEGER NOT NULL DEFAULT 0)'),
  db.prepare('CREATE INDEX IF NOT EXISTS families_made ON families (made)'),
  db.prepare('CREATE INDEX IF NOT EXISTS families_seen ON families (seen)')]);

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: { 'access-control-allow-origin': '*', 'access-control-allow-methods': 'POST', 'access-control-allow-headers': 'content-type' } });
    if (!env.DB) return request.method === 'POST' ? reply({ error: 'The sync service isn’t finished: its database isn’t connected.' }, 500) : new Response('Almost there: add a D1 database binding with the variable name DB, then reload this page.');
    if (request.method !== 'POST') { await setUp(env.DB); return new Response('Sign Pals sync is working.'); }
    try {
      const text = await request.text(); if (text.length > MAX_SIZE + 1000) return reply({ error: 'There is too much to sync.' }, 413);
      let ask; try { ask = JSON.parse(text); } catch (e) { ask = null; } if (!ask || typeof ask !== 'object') return reply({ error: 'Unknown request.' }, 400);
      try { return await handle(ask, env.DB); }
      catch (e) { if (!/no such table/i.test(String(e))) throw e; await setUp(env.DB); return await handle(ask, env.DB); }
    } catch (e) { console.error(e); return reply({ error: 'The sync service had a problem. It will try again shortly.' }, 500); }
  }
};
