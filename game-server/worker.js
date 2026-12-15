/* Quill game server – one "Room" per game (a Cloudflare Durable Object).
   It only passes messages around: who is in the lobby, the character, the start time,
   every finished stroke and the signatures. Nothing is saved after the game. */
const MAX = 4, SIGN_WAIT = 75000;
const PARTS = {
  2: [['Head & torso', 0, .5], ['Legs & feet', .5, 1]],
  3: [['Head', 0, .26], ['Torso & arms', .26, .62], ['Legs & feet', .62, 1]],
  4: [['Head', 0, .24], ['Torso & arms', .24, .55], ['Legs', .55, .82], ['Feet', .82, 1]]
};

export default {
  async fetch(req, env) {
    const url = new URL(req.url), m = url.pathname.match(/^\/room\/([A-Za-z0-9]{4,10})$/);
    if (m && req.headers.get('Upgrade') === 'websocket') return env.ROOMS.get(env.ROOMS.idFromName(m[1].toUpperCase())).fetch(req);
    return new Response('Quill game server is running.', { headers: { 'content-type': 'text/plain', 'access-control-allow-origin': '*' } });
  }
};

export class Room {
  constructor(state) { this.state = state; this.reset(); }
  reset() { this.players = []; this.phase = 'lobby'; this.desc = ''; this.t0 = 0; this.dur = 0; this.strokes = []; this.sigs = {}; clearTimeout(this.tm); }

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
  state_() {
    return { t: 'state', phase: this.phase, desc: this.desc, t0: this.t0, dur: this.dur, now: Date.now(),
      players: this.players.map(p => ({ id: p.id, name: p.name, host: p.host, online: !!p.ws, part: p.part ?? null, signed: !!this.sigs[p.id] })),
      parts: this.parts || null };
  }
  push() { for (const p of this.players) if (p.ws) this.send(p.ws, { ...this.state_(), you: p.id }) }

  msg(ws, m) {
    const p = this.me(ws);
    if (m.t === 'hello') {
      const name = String(m.name || 'Guest').slice(0, 20), id = String(m.id || '').slice(0, 40);
      if (!this.players.length && this.phase !== 'lobby') this.reset();           // an old, abandoned game
      const old = this.players.find(q => q.id === id);
      if (old) { if (old.ws && old.ws !== ws) try { old.ws.close(1000, 'replaced') } catch (e) {} old.ws = ws; old.name = name; }
      else {
        if (!this.players.length && !m.create) return this.send(ws, { t: 'error', code: 'notfound' });
        if (this.phase !== 'lobby') return this.send(ws, { t: 'error', code: 'started' });
        if (this.players.length >= MAX) return this.send(ws, { t: 'error', code: 'full' });
        this.players.push({ id, name, ws, host: !this.players.length });
        if (m.desc && !this.desc) this.desc = String(m.desc).slice(0, 80);
      }
      this.push();
      if (old && this.phase !== 'lobby') for (const s of this.strokes) this.send(ws, { t: 'stroke', pid: s.pid, s: s.s });
      if (old && this.phase === 'done') this.send(ws, { t: 'reveal', sigs: this.sigList() });
      return;
    }
    if (!p) return;
    if (m.t === 'desc' && p.host && this.phase === 'lobby') { this.desc = String(m.text || '').slice(0, 80); this.push(); }
    else if (m.t === 'start' && p.host && this.phase === 'lobby') {
      const on = this.players.filter(q => q.ws);
      if (on.length < 2) return this.send(ws, { t: 'error', code: 'alone' });
      this.players = on;
      const parts = PARTS[on.length], order = on.map((q, i) => i).sort(() => Math.random() - .5);
      order.forEach((k, i) => on[k].part = i);
      this.parts = parts; this.phase = 'draw'; this.dur = Math.max(20000, Math.min(600000, +m.dur || 300000)); this.t0 = Date.now() + 3500;
      this.push();
      this.tm = setTimeout(() => this.timeUp(), this.t0 + this.dur - Date.now() + 800);
    }
    else if (m.t === 'stroke' && this.phase === 'draw') {
      const s = { pid: p.id, s: m.s }; this.strokes.push(s); this.all({ t: 'stroke', pid: p.id, s: m.s }, ws);
    }
    else if (m.t === 'sig' && (this.phase === 'sign' || this.phase === 'draw')) {
      this.sigs[p.id] = String(m.png || '').slice(0, 200000); this.push();
      if (this.phase === 'sign' && this.players.every(q => this.sigs[q.id] || !q.ws)) this.reveal();
    }
    else if (m.t === 'leave') { this.drop(p, true); try { ws.close(1000, 'left') } catch (e) {} }
  }
  timeUp() { if (this.phase !== 'draw') return; this.phase = 'sign'; this.push(); this.tm = setTimeout(() => this.reveal(), SIGN_WAIT);
    if (this.players.every(q => this.sigs[q.id] || !q.ws)) this.reveal(); }
  sigList() { return this.players.filter(q => this.sigs[q.id]).map(q => ({ id: q.id, name: q.name, png: this.sigs[q.id] })) }
  reveal() { if (this.phase === 'done') return; clearTimeout(this.tm); this.phase = 'done'; this.push(); this.all({ t: 'reveal', sigs: this.sigList() }); }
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
