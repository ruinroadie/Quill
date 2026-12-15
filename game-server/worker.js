/* Quill game server – one "Room" per game (a Cloudflare Durable Object).
   It only passes messages around: lobby, settings, characters, start times, every finished stroke
   and the signatures. Nothing is kept after the game.
   Two games:
   - Foldink: up to 4 players, each draws one body part of a figure on folded paper, all at the same time.
   - Sweepcomic: up to 8 players take turns; each draws one comic panel and only sees the panel before. */
const MAX = { fold: 4, sweep: 8 }, SIGN_WAIT = 75000, GRACE = 900, PAUSE = 2500;
const PARTS = {
  2: [['Head & torso', 0, .5], ['Legs & feet', .5, 1]],
  3: [['Head', 0, .26], ['Torso & arms', .26, .62], ['Legs & feet', .62, 1]],
  4: [['Head', 0, .24], ['Torso & arms', .24, .55], ['Legs', .55, .82], ['Feet', .82, 1]]
};
const clamp = (v, a, b, d) => Number.isFinite(+v) ? Math.max(a, Math.min(b, +v)) : d;
const norm = t => String(t || '').trim().toLowerCase();

export default {
  async fetch(req, env) {
    const url = new URL(req.url), m = url.pathname.match(/^\/room\/([A-Za-z0-9]{4,10})$/);
    if (m && req.headers.get('Upgrade') === 'websocket') return env.ROOMS.get(env.ROOMS.idFromName(m[1].toUpperCase())).fetch(req);
    return new Response('Quill game server is running.', { headers: { 'content-type': 'text/plain', 'access-control-allow-origin': '*' } });
  }
};

export class Room {
  constructor(state) { this.state = state; this.reset(); }
  reset() {
    clearTimeout(this.tm);
    Object.assign(this, { players: [], mode: 'fold', phase: 'lobby', set: { dur: 300000, turn: 60000, panels: 8 }, t0: 0, dur: 0,
      strokes: [], sigs: {}, parts: null, order: [], turn: 0, plot: '' });
  }

  async fetch() {
    const [client, server] = Object.values(new WebSocketPair());
    server.accept();
    server.addEventListener('message', e => { try { this.msg(server, JSON.parse(e.data)) } catch (err) { this.send(server, { t: 'error', code: 'bad' }) } });
    server.addEventListener('close', () => this.gone(server));
    server.addEventListener('error', () => this.gone(server));
    return new Response(null, { status: 101, webSocket: client });
  }

  send(ws, o) { try { ws.send(JSON.stringify(o)) } catch (e) {} }
  all(o, except) { for (const p of this.players) if (p.ws && p.ws !== except) this.send(p.ws, o) }
  me(ws) { return this.players.find(p => p.ws === ws) }
  view() {
    return { t: 'state', mode: this.mode, phase: this.phase, set: this.set, t0: this.t0, dur: this.dur, now: Date.now(),
      parts: this.parts, order: this.order, turn: this.turn, plot: this.plot,
      players: this.players.map(p => ({ id: p.id, name: p.name, host: p.host, online: !!p.ws, part: p.part ?? null, desc: p.desc || '', signed: !!this.sigs[p.id] })) };
  }
  push() { const v = this.view(); for (const p of this.players) if (p.ws) this.send(p.ws, { ...v, you: p.id }) }
  taken(text, p) { const n = norm(text); return !!n && this.players.some(q => q !== p && norm(q.desc) === n) }
  active() { return this.order.length ? this.order[this.turn % this.order.length] : null }

  msg(ws, m) {
    const p = this.me(ws);
    if (m.t === 'hello') {
      const name = String(m.name || 'Guest').slice(0, 20), id = String(m.id || '').slice(0, 40);
      if (!this.players.length && this.phase !== 'lobby') this.reset();          // an old, abandoned game
      const old = this.players.find(q => q.id === id);
      if (old) { if (old.ws && old.ws !== ws) try { old.ws.close(1000, 'replaced') } catch (e) {} old.ws = ws; old.name = name; }
      else {
        if (!this.players.length) { if (!m.create) return this.send(ws, { t: 'error', code: 'notfound' }); this.mode = m.mode === 'sweep' ? 'sweep' : 'fold'; }
        if (this.phase !== 'lobby') return this.send(ws, { t: 'error', code: 'started' });
        if (this.players.length >= MAX[this.mode]) return this.send(ws, { t: 'error', code: 'full' });
        const np = { id, name, ws, host: !this.players.length, desc: '' };
        this.players.push(np);
        if (this.mode === 'fold') { const d = String(m.desc || '').slice(0, 80); if (d && !this.taken(d, np)) np.desc = d; else this.send(ws, { t: 'reroll' }); }
      }
      this.push();
      if (old && this.phase !== 'lobby') for (const s of this.strokes) this.send(ws, { t: 'stroke', pid: s.pid, s: s.s });
      if (old && this.phase === 'done' && this.mode === 'fold') this.send(ws, { t: 'reveal', sigs: this.sigList() });
      return;
    }
    if (!p) return;
    const lobby = this.phase === 'lobby';
    if (m.t === 'desc' && lobby && this.mode === 'fold') {
      const d = String(m.text || '').slice(0, 80);
      if (this.taken(d, p)) return this.send(ws, { t: 'error', code: 'dup' });
      p.desc = d; this.push();
    }
    else if (m.t === 'set' && p.host && lobby) {
      const s = this.set;
      if ('dur' in m) s.dur = +m.dur === 0 ? 0 : clamp(m.dur, 20000, 900000, s.dur);        // 0 = open end: players hand in themselves
      if ('turn' in m) s.turn = +m.turn === 0 ? 0 : clamp(m.turn, 15000, 600000, s.turn);
      if ('panels' in m) s.panels = Math.round(clamp(m.panels, 8, 16, s.panels));
      this.push();
    }
    else if (m.t === 'start' && p.host && lobby) {
      const on = this.players.filter(q => q.ws);
      if (on.length < 2) return this.send(ws, { t: 'error', code: 'alone' });
      this.players = on;
      const order = on.map(q => q.id).sort(() => Math.random() - .5);
      if (this.mode === 'fold') {
        this.parts = PARTS[on.length]; order.forEach((id, i) => on.find(q => q.id === id).part = i);
        this.phase = 'draw'; this.dur = this.set.dur; this.t0 = Date.now() + 3500;
        this.push(); if (this.dur) this.later(() => this.timeUp(), this.t0 + this.dur - Date.now() + GRACE);
      } else { this.order = order; this.turn = 0; this.phase = 'plot'; this.dur = this.set.turn; this.push(); }
    }
    else if (m.t === 'plot' && this.phase === 'plot' && p.id === this.order[0]) {
      this.plot = String(m.text || '').slice(0, 200); this.phase = 'draw'; this.turn = 0; this.t0 = Date.now() + 1500;
      this.push(); if (this.dur) this.later(() => this.nextTurn(), this.t0 + this.dur - Date.now() + GRACE);
    }
    else if (m.t === 'stroke' && this.phase === 'draw') {
      if (this.mode === 'sweep' && (p.id !== this.active() || !m.s || m.s.panel !== this.turn)) return;
      const s = { pid: p.id, s: m.s }; this.strokes.push(s); this.all({ t: 'stroke', pid: p.id, s: m.s }, ws);
    }
    else if (m.t === 'sig' && this.mode === 'fold' && (this.phase === 'sign' || this.phase === 'draw')) {
      this.sigs[p.id] = String(m.png || '').slice(0, 200000); this.push();
      if (this.players.every(q => this.sigs[q.id] || !q.ws)) this.reveal();               // everybody handed in early or signed
    }
    else if (m.t === 'done' && this.mode === 'sweep' && this.phase === 'draw' && p.id === this.active() && Date.now() >= this.t0) this.nextTurn(); // handed in early
    else if (m.t === 'leave') { this.drop(p, true); try { ws.close(1000, 'left') } catch (e) {} }
  }
  later(f, ms) { clearTimeout(this.tm); this.tm = setTimeout(f, Math.max(0, ms)) }
  /* Foldink */
  timeUp() { if (this.phase !== 'draw') return; this.phase = 'sign'; this.push(); this.later(() => this.reveal(), SIGN_WAIT);
    if (this.players.every(q => this.sigs[q.id] || !q.ws)) this.reveal(); }
  sigList() { return this.players.filter(q => this.sigs[q.id]).map(q => ({ id: q.id, name: q.name, png: this.sigs[q.id] })) }
  reveal() { if (this.phase === 'done') return; clearTimeout(this.tm); this.phase = 'done'; this.push(); this.all({ t: 'reveal', sigs: this.sigList() }); }
  /* Sweepcomic: the panel passes on to the next player in the order */
  nextTurn() {
    if (this.phase !== 'draw') return;
    if (this.turn + 1 >= this.set.panels) { this.phase = 'done'; this.push(); return; }
    this.turn++; this.t0 = Date.now() + PAUSE; this.push();
    if (this.dur) this.later(() => this.nextTurn(), this.t0 + this.dur - Date.now() + GRACE);
  }
  drop(p, left) {
    if (this.phase === 'lobby' || left && this.phase === 'done') {
      this.players = this.players.filter(q => q !== p);
      if (p.host && this.players[0]) this.players[0].host = true;
    } else p.ws = null;
    if (!this.players.some(q => q.ws)) { this.reset(); return }
    if (this.phase === 'sign' && this.players.every(q => this.sigs[q.id] || !q.ws)) return this.reveal();
    this.push();
  }
  gone(ws) { const p = this.me(ws); if (p) this.drop(p, false) }
}
