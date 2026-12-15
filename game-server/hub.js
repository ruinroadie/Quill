/* Quill Social Hub – accounts, profiles and published pictures (step 1).
   One "Hub" Durable Object with its own small SQLite database keeps everything: users, sessions, posts and the pictures.
   Accounts: a user name and a password (stored only as a salted PBKDF2 hash). A login gives a random token;
   only its hash is kept, the app sends the token in the Authorization header.
   API (JSON, CORS open):
     POST   /api/signup  {name,password,display}      → {token,user}
     POST   /api/login   {name,password}              → {token,user}
     POST   /api/logout
     GET    /api/me                                   → {user}
     PATCH  /api/me      {display,bio,avatar}         → {user}           avatar = id of one of your posts, or ''
     DELETE /api/me      {password}                   → {ok}             deletes the account and everything in it
     GET    /api/u/:name                              → {user,posts,own} hidden posts only for their owner
     POST   /api/posts   form: title,caption,w,h,game,full,thumb  → {post}
     PATCH  /api/posts/:id {title,caption,hidden}     → {post}
     DELETE /api/posts/:id                            → {ok}
     GET    /img/:id/full|thumb                       → the picture (hidden posts: owner only, with the token) */
const J = (o, st = 200) => new Response(JSON.stringify(o), { status: st, headers: { 'content-type': 'application/json', ...CORS } });
export const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-methods': 'GET,POST,PATCH,DELETE,OPTIONS', 'access-control-allow-headers': 'authorization,content-type', 'access-control-max-age': '86400' };
const NAME = /^[a-z0-9_.]{3,20}$/, ITER = 100000, DAY = 864e5;
const enc = new TextEncoder(), hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const rnd = n => hex(crypto.getRandomValues(new Uint8Array(n)));
const sha = async s => hex(await crypto.subtle.digest('SHA-256', enc.encode(s)));
async function pwHash(pw, salt) {
  const k = await crypto.subtle.importKey('raw', enc.encode(pw), 'PBKDF2', false, ['deriveBits']);
  return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(salt), iterations: ITER }, k, 256));
}
const same = (a, b) => { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0 };
const txt = (v, n) => String(v ?? '').replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, '').trim().slice(0, n);
/* is it really a JPEG / WebP / PNG? (looks at the first bytes, not at what the browser claims) */
function kind(b) {
  const u = new Uint8Array(b.slice(0, 12));
  if (u[0] === 0xff && u[1] === 0xd8 && u[2] === 0xff) return 'image/jpeg';
  if (u[0] === 0x89 && u[1] === 0x50 && u[2] === 0x4e && u[3] === 0x47) return 'image/png';
  if (String.fromCharCode(...u.slice(0, 4)) === 'RIFF' && String.fromCharCode(...u.slice(8, 12)) === 'WEBP') return 'image/webp';
  return null;
}

export class Hub {
  constructor(state) {
    this.sql = state.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY, name TEXT UNIQUE, display TEXT, bio TEXT DEFAULT '', avatar TEXT DEFAULT '', salt TEXT, hash TEXT, created INTEGER);
      CREATE TABLE IF NOT EXISTS sessions(tok TEXT PRIMARY KEY, uid INTEGER, created INTEGER, seen INTEGER);
      CREATE TABLE IF NOT EXISTS posts(id TEXT PRIMARY KEY, uid INTEGER, title TEXT, caption TEXT, hidden INTEGER DEFAULT 0, created INTEGER, edited INTEGER, w INTEGER, h INTEGER, game TEXT DEFAULT '');
      CREATE INDEX IF NOT EXISTS posts_uid ON posts(uid, created);
      CREATE TABLE IF NOT EXISTS images(post TEXT, size TEXT, mime TEXT, data BLOB, PRIMARY KEY(post, size));
      CREATE TABLE IF NOT EXISTS tries(k TEXT PRIMARY KEY, n INTEGER, until INTEGER);`);
  }
  q(s, ...a) { return this.sql.exec(s, ...a).toArray() }
  one(s, ...a) { return this.q(s, ...a)[0] || null }
  pub(u) { return u && { name: u.name, display: u.display || u.name, bio: u.bio || '', avatar: u.avatar || '', created: u.created } }
  post(p) { return { id: p.id, title: p.title, caption: p.caption, hidden: !!p.hidden, created: p.created, edited: p.edited, w: p.w, h: p.h, game: p.game || '' } }
  async who(req) {
    const t = (req.headers.get('authorization') || '').replace(/^Bearer /, '');
    if (!/^[0-9a-f]{64}$/.test(t)) return null;
    const s = this.one('SELECT * FROM sessions WHERE tok=?', await sha(t));
    if (!s) return null;
    const now = Date.now(); if (now - s.seen > 60e3) this.sql.exec('UPDATE sessions SET seen=? WHERE tok=?', now, s.tok);
    return this.one('SELECT * FROM users WHERE id=?', s.uid);
  }
  async login(u) { const t = rnd(32), now = Date.now(); this.sql.exec('INSERT INTO sessions VALUES(?,?,?,?)', await sha(t), u.id, now, now); return J({ token: t, user: this.pub(u) }) }
  /* slows down password guessing: after 5 wrong tries for a name (or 30 from one address) wait a few minutes */
  blocked(k, max = 5) { const r = this.one('SELECT * FROM tries WHERE k=?', k); return r && r.n >= max && r.until > Date.now() }
  miss(k) { const r = this.one('SELECT * FROM tries WHERE k=?', k), n = r && r.until > Date.now() ? r.n + 1 : 1; this.sql.exec('INSERT OR REPLACE INTO tries VALUES(?,?,?)', k, n, Date.now() + 5 * 60e3) }

  async fetch(req) {
    try { return await this.route(req, new URL(req.url)) } catch (e) { return J({ error: 'server', msg: String(e.message || e).slice(0, 200) }, 500) }
  }
  async route(req, url) {
    const M = req.method, p = url.pathname, body = async () => { try { return await req.json() } catch (e) { return {} } };
    const ip = req.headers.get('cf-connecting-ip') || 'local';
    if (M === 'POST' && p === '/api/signup') {
      const b = await body(), name = txt(b.name, 30).toLowerCase(), pw = String(b.password || '');
      if (!NAME.test(name)) return J({ error: 'name' }, 400);
      if (pw.length < 8 || pw.length > 200) return J({ error: 'password' }, 400);
      if (this.one('SELECT id FROM users WHERE name=?', name)) return J({ error: 'taken' }, 409);
      if (this.blocked('signup:' + ip, 20)) return J({ error: 'slow' }, 429);
      this.miss('signup:' + ip);   // at most 20 new accounts per address every few minutes (a whole class can sign up)
      const salt = rnd(16), hash = await pwHash(pw, salt);
      this.sql.exec('INSERT INTO users(name,display,salt,hash,created) VALUES(?,?,?,?,?)', name, txt(b.display, 40) || name, salt, hash, Date.now());
      return this.login(this.one('SELECT * FROM users WHERE name=?', name));
    }
    if (M === 'POST' && p === '/api/login') {
      const b = await body(), name = txt(b.name, 30).toLowerCase(), pw = String(b.password || '');
      if (this.blocked('login:' + name) || this.blocked('ip:' + ip, 30)) return J({ error: 'slow' }, 429);
      const u = this.one('SELECT * FROM users WHERE name=?', name);
      if (!u || !same(await pwHash(pw, u.salt), u.hash)) { this.miss('login:' + name); this.miss('ip:' + ip); return J({ error: 'wrong' }, 401) }
      this.sql.exec('DELETE FROM tries WHERE k=?', 'login:' + name);
      return this.login(u);
    }
    const m = p.match(/^\/img\/([0-9a-f]{16})\/(full|thumb)$/);
    if (M === 'GET' && m) {
      const po = this.one('SELECT * FROM posts WHERE id=?', m[1]);
      if (!po) return new Response('not found', { status: 404, headers: CORS });
      if (po.hidden && !this.one('SELECT id FROM users WHERE avatar=?', po.id)) { const u = await this.who(req); if (!u || u.id !== po.uid) return new Response('not found', { status: 404, headers: CORS }) }
      const im = this.one('SELECT mime,data FROM images WHERE post=? AND size=?', m[1], m[2]);
      if (!im) return new Response('not found', { status: 404, headers: CORS });
      return new Response(im.data, { headers: { 'content-type': im.mime, 'cache-control': po.hidden ? 'private, no-store' : 'public, max-age=300', ...CORS } });
    }
    const um = p.match(/^\/api\/u\/([a-z0-9_.]{3,20})$/);
    if (M === 'GET' && um) {
      const u = this.one('SELECT * FROM users WHERE name=?', um[1]);
      if (!u) return J({ error: 'nouser' }, 404);
      const me = await this.who(req), own = !!me && me.id === u.id;
      const posts = this.q(`SELECT * FROM posts WHERE uid=? ${own ? '' : 'AND hidden=0'} ORDER BY created DESC`, u.id).map(x => this.post(x));
      return J({ user: this.pub(u), posts, own });
    }
    /* everything below needs a login */
    const me = await this.who(req);
    if (!me) return J({ error: 'login' }, 401);
    if (p === '/api/logout' && M === 'POST') { this.sql.exec('DELETE FROM sessions WHERE tok=?', await sha((req.headers.get('authorization') || '').slice(7))); return J({ ok: true }) }
    if (p === '/api/me') {
      if (M === 'GET') return J({ user: this.pub(me) });
      if (M === 'PATCH') {
        const b = await body(), u = { ...me };
        if ('display' in b) u.display = txt(b.display, 40) || me.name;
        if ('bio' in b) u.bio = txt(b.bio, 300);
        if ('avatar' in b) { const a = String(b.avatar || ''); u.avatar = a && this.one('SELECT id FROM posts WHERE id=? AND uid=?', a, me.id) ? a : '' }
        this.sql.exec('UPDATE users SET display=?,bio=?,avatar=? WHERE id=?', u.display, u.bio, u.avatar, me.id);
        return J({ user: this.pub(u) });
      }
      if (M === 'DELETE') {   // the right to be forgotten: account, sessions, posts and pictures – all gone
        const b = await body();
        if (!same(await pwHash(String(b.password || ''), me.salt), me.hash)) return J({ error: 'wrong' }, 401);
        for (const x of this.q('SELECT id FROM posts WHERE uid=?', me.id)) this.sql.exec('DELETE FROM images WHERE post=?', x.id);
        this.sql.exec('DELETE FROM posts WHERE uid=?', me.id); this.sql.exec('DELETE FROM sessions WHERE uid=?', me.id); this.sql.exec('DELETE FROM users WHERE id=?', me.id);
        return J({ ok: true });
      }
    }
    if (M === 'POST' && p === '/api/posts') {
      const today = this.one('SELECT COUNT(*) AS n FROM posts WHERE uid=? AND created>?', me.id, Date.now() - DAY).n;
      if (today >= 40) return J({ error: 'many' }, 429);
      let f; try { f = await req.formData() } catch (e) { return J({ error: 'form' }, 400) }
      const full = f.get('full'), thumb = f.get('thumb');
      if (!full || !thumb || typeof full === 'string' || typeof thumb === 'string') return J({ error: 'image' }, 400);
      const fb = await full.arrayBuffer(), tb = await thumb.arrayBuffer(), fm = kind(fb), tm = kind(tb);
      if (!fm || !tm) return J({ error: 'image' }, 400);
      if (fb.byteLength > 1900000 || tb.byteLength > 400000) return J({ error: 'big' }, 413);
      const id = rnd(8), now = Date.now(), w = Math.round(clamp(f.get('w'), 1, 10000)), h = Math.round(clamp(f.get('h'), 1, 10000));
      this.sql.exec('INSERT INTO posts(id,uid,title,caption,hidden,created,edited,w,h,game) VALUES(?,?,?,?,?,?,?,?,?,?)', id, me.id, txt(f.get('title'), 80), txt(f.get('caption'), 1000), f.get('hidden') === '1' ? 1 : 0, now, now, w, h, txt(f.get('game'), 20));
      this.sql.exec('INSERT INTO images VALUES(?,?,?,?)', id, 'full', fm, fb);
      this.sql.exec('INSERT INTO images VALUES(?,?,?,?)', id, 'thumb', tm, tb);
      return J({ post: this.post(this.one('SELECT * FROM posts WHERE id=?', id)), user: this.pub(me) });
    }
    const pm = p.match(/^\/api\/posts\/([0-9a-f]{16})$/);
    if (pm) {
      const po = this.one('SELECT * FROM posts WHERE id=? AND uid=?', pm[1], me.id);
      if (!po) return J({ error: 'nopost' }, 404);
      if (M === 'PATCH') {
        const b = await body(), n = { ...po };
        if ('title' in b) n.title = txt(b.title, 80);
        if ('caption' in b) n.caption = txt(b.caption, 1000);
        if ('hidden' in b) n.hidden = b.hidden ? 1 : 0;
        n.edited = Date.now();
        this.sql.exec('UPDATE posts SET title=?,caption=?,hidden=?,edited=? WHERE id=?', n.title, n.caption, n.hidden, n.edited, po.id);
        return J({ post: this.post(n) });
      }
      if (M === 'DELETE') {
        this.sql.exec('DELETE FROM images WHERE post=?', po.id); this.sql.exec('DELETE FROM posts WHERE id=?', po.id);
        if (me.avatar === po.id) this.sql.exec("UPDATE users SET avatar='' WHERE id=?", me.id);
        return J({ ok: true });
      }
    }
    return J({ error: 'notfound' }, 404);
  }
}
const clamp = (v, a, b) => Number.isFinite(+v) ? Math.max(a, Math.min(b, +v)) : a;
