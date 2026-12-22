/* Quill game server – one "Room" per game (a Cloudflare Durable Object).
   It only passes messages around: lobby, settings, characters, start times, every finished stroke
   and the signatures. Nothing is kept after the game.
   The games:
   - Free roaming: up to 4 players on one shared canvas, each on layers of their own, no time limit.
   - Foldink: up to 4 players, each draws one body part of a figure on folded paper, all at the same time.
   - Sweepcomic: up to 8 players take turns; each draws one comic panel and only sees the panel before.
   - Classic Speedpaint: up to 10 players paint the same theme at the same time; the host picks it, or it is drawn from a hat.
     With power-ups on, traps thrown at others are passed on ("pu") and the hits are counted for the award.
   In the lobby everybody presses "Ready up"; the host can only start when all are ready.
   Every game ends with all players signing; the signatures go to everybody with the "reveal". */
const MAX = { free: 4, fold: 4, sweep: 8, speed: 10 }, SIGN_WAIT = 75000, GRACE = 900, PAUSE = 2500, LEAD = 4600;   // LEAD: the big countdown before a match (mode, 3, 2, 1, Go!)
const FIXED = { FREE: 'free', SPEED: 'speed', FOLD: 'fold', SWEEP: 'sweep' };   // dev phase: one fixed room per mode, the link never changes
const PARTS = {
  2: [['Head & torso', 0, .5], ['Legs & feet', .5, 1]],
  3: [['Head', 0, .26], ['Torso & arms', .26, .62], ['Legs & feet', .62, 1]],
  4: [['Head', 0, .24], ['Torso & arms', .24, .55], ['Legs', .55, .82], ['Feet', .82, 1]]
};
const clamp = (v, a, b, d) => Number.isFinite(+v) ? Math.max(a, Math.min(b, +v)) : d;
const norm = t => String(t || '').trim().toLowerCase();

import { Hub, CORS } from './hub.js';
export { Hub };

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (/^\/(api|img)\//.test(url.pathname)) {                                   // Social Hub: accounts, profiles, pictures (hub.js)
      if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
      return env.HUB.get(env.HUB.idFromName('hub')).fetch(req);
    }
    const m = url.pathname.match(/^\/room\/([A-Za-z0-9]{4,10})$/);
    if (m && req.headers.get('Upgrade') === 'websocket') return env.ROOMS.get(env.ROOMS.idFromName(m[1].toUpperCase())).fetch(req);
    return new Response('EPIL game server is running.', { headers: { 'content-type': 'text/plain', 'access-control-allow-origin': '*' } });
  }
};

export class Room {
  constructor(state) { this.state = state; this.reset(); }
  reset() {
    clearTimeout(this.tm); clearTimeout(this.rz); for (const p of this.players || []) clearTimeout(p.gone);
    Object.assign(this, { players: [], mode: 'fold', phase: 'lobby', set: { dur: 300000, turn: 60000, panels: 8, layout: 0, manga: false, pick: 'host', pu: true }, t0: 0, dur: 0,
      strokes: [], sigs: {}, parts: null, order: [], turn: 0, plot: '', theme: '', themeBy: '', base: [], aborted: '', chat: [] });
  }

  async fetch(req) {
    if (!this.name) this.name = (new URL(req.url).pathname.split('/').pop() || '').toUpperCase();
    const [client, server] = Object.values(new WebSocketPair());
    server.accept();
    server.addEventListener('message', e => { try { this.msg(server, JSON.parse(e.data)) } catch (err) { this.send(server, { t: 'error', code: 'bad' }) } });
    server.addEventListener('close', () => this.gone(server));
    server.addEventListener('error', () => this.gone(server));
    return new Response(null, { status: 101, webSocket: client });
  }

  send(ws, o) { try { ws.send(JSON.stringify(o)) } catch (e) {} }
  sys(p, text, except) { const c = { pid: p.id, name: p.name, c: p.c, text, at: Date.now(), sys: true }; this.chat.push(c); if (this.chat.length > 80) this.chat.shift(); this.all({ t: 'chat', list: [c] }, except) }   // join / leave lines in the chat
  all(o, except) { for (const p of this.players) if (p.ws && p.ws !== except) this.send(p.ws, o) }
  me(ws) { return this.players.find(p => p.ws === ws) }
  view() {
    return { t: 'state', mode: this.mode, phase: this.phase, set: this.set, t0: this.t0, dur: this.dur, now: Date.now(),
      parts: this.parts, order: this.order, turn: this.turn, plot: this.plot, theme: this.theme, themeBy: this.themeBy,
      players: this.players.map(p => ({ id: p.id, name: p.name, host: p.host, online: !!p.ws, part: p.part ?? null, desc: p.desc || '', signed: !!this.sigs[p.id], ready: !!p.ready, rot: p.rot || 0, c: p.c, hits: p.hits || 0 })) };
  }
  push() { const v = this.view(); for (const p of this.players) if (p.ws) this.send(p.ws, { ...v, you: p.id }) }
  taken(text, p) { const n = norm(text); return !!n && this.players.some(q => q !== p && norm(q.desc) === n) }
  /* a player can only be ready with a character (Foldink) or a note for the hat (Speedpaint) */
  canReady(p) { return this.mode === 'fold' || this.mode === 'speed' && this.set.pick === 'hat' ? !!p.desc : this.mode === 'speed' ? !!this.theme : true }
  unready() { for (const q of this.players) q.ready = false }
  active() { return this.order.length ? this.order[this.turn % this.order.length] : null }

  msg(ws, m) {
    const p = this.me(ws);
    if (m.t === 'hello') {
      const name = String(m.name || 'Guest').slice(0, 20), id = String(m.id || '').slice(0, 40);
      clearTimeout(this.rz);
      if (!this.players.length && this.phase !== 'lobby') this.reset();          // an old, abandoned game
      if (!this.players.length) delete this.set.lava;                            // an empty lobby starts without Lava Mode
      const fixed = FIXED[this.name];
      if (fixed && this.phase !== 'lobby' && !this.players.some(q => q.id === id) && (this.phase === 'done' || !this.players.some(q => q.ws))) {   // nobody left in the old round: start fresh   // a fixed room after a finished round: the next one starts fresh
        for (const q of this.players) if (q.ws) try { q.ws.close(4001, 'new round') } catch (e) {}
        this.reset(); this.mode = fixed;
      }
      const old = this.players.find(q => q.id === id);let rr = false;
      const late = this.mode === 'free' && this.phase === 'draw';                 // Free roaming is an open document: friends can come and go
      if (old) { clearTimeout(old.gone); const back = !old.ws; if (old.ws && old.ws !== ws) try { old.ws.close(1000, 'replaced') } catch (e) {} old.ws = ws; old.name = name; if (back) this.sys(old, 'is back', ws); }
      else {
        if (!this.players.length) { if (!m.create && !fixed) return this.send(ws, { t: 'error', code: 'notfound' }); this.mode = fixed || (MAX[m.mode] ? m.mode : 'fold'); if (this.mode === 'speed') this.theme = String(m.theme || '').slice(0, 60); }
        if (this.phase !== 'lobby' && !late) return this.send(ws, { t: 'error', code: 'started' });
        if ((late ? this.players.filter(q => q.ws).length : this.players.length) >= MAX[this.mode]) return this.send(ws, { t: 'error', code: 'full' });
        const used = new Set(this.players.map(q => q.c)); let c = 0; while (used.has(c)) c++;   // a colour that stays with the player
        const np = { id, name, ws, host: !this.players.length, desc: '', c };
        this.players.push(np); if (late) this.all({ t: 'note', text: name + ' joined' }, ws); this.sys(np, 'joined', ws);
        if (this.mode === 'fold') { const d = String(m.desc || '').slice(0, 80); if (d && !this.taken(d, np)) np.desc = d; else rr = true; }
        if (this.mode === 'speed') rr = true;                                       // the client rolls a theme for the hat
      }
      for (const b of this.base) this.send(ws, b);                             // the host's picture (Free roaming with a picture)
      this.push(); if (rr) this.send(ws, { t: 'reroll' });
      if (this.chat.length) this.send(ws, { t: 'chat', list: this.chat });     // the chat so far
      if ((old || late) && this.phase !== 'lobby') for (const s of this.strokes) this.send(ws, { t: 'stroke', pid: s.pid, s: s.s });
      if (old && this.phase === 'done') this.send(ws, this.aborted ? { t: 'abort', name: this.aborted } : { t: 'reveal', sigs: this.sigList() });
      return;
    }
    if (!p) return;
    const lobby = this.phase === 'lobby';
    if (m.t === 'desc' && lobby && this.mode !== 'sweep') {
      const d = String(m.text || '').slice(0, 80);
      if (this.mode === 'fold' && this.taken(d, p)) return this.send(ws, { t: 'error', code: 'dup' });
      if (d !== p.desc) p.ready = false; p.desc = d; this.push();
    }
    else if (m.t === 'theme' && lobby && p.host && this.mode === 'speed') { const d = String(m.text || '').slice(0, 60); if (d !== this.theme) this.unready(); this.theme = d; this.push(); }
    else if (m.t === 'ready' && lobby) { p.ready = !!m.on && this.canReady(p); this.push(); }
    else if (m.t === 'set' && p.host && lobby) {
      const s = this.set;
      if ('dur' in m) s.dur = +m.dur === 0 && this.mode !== 'speed' ? 0 : clamp(m.dur, 20000, this.mode === 'speed' ? 3600000 : 900000, s.dur);  // 0 = open end (not in Speedpaint)
      if ('turn' in m) s.turn = +m.turn === 0 ? 0 : clamp(m.turn, 15000, 600000, s.turn);
      if ('panels' in m) s.panels = Math.round(clamp(m.panels, 4, 16, s.panels));
      if ('layout' in m) s.layout = Math.round(clamp(m.layout, 0, 4, s.layout));      // Sweepcomic: page style
      if ('manga' in m) s.manga = !!m.manga;                                         // Sweepcomic: read from right to left
      if ('pick' in m) s.pick = m.pick === 'hat' ? 'hat' : 'host';
      if (m.lava) s.lava = true;                                                     // Lava Mode: once on, it stays for this lobby
      if ('pu' in m) s.pu = !!m.pu;                                                  // Speedpaint power-ups on or off
      this.unready(); this.push();                                                   // new rules: everybody confirms again
    }
    else if (m.t === 'start' && p.host && lobby) {
      const on = this.players.filter(q => q.ws);
      if (on.length < 2) return this.send(ws, { t: 'error', code: 'alone' });
      if (on.some(q => !q.ready)) return this.send(ws, { t: 'error', code: 'notready' });
      this.players = on;
      const order = on.map(q => q.id).sort(() => Math.random() - .5);
      if (this.mode === 'fold') {
        this.parts = PARTS[on.length]; order.forEach((id, i) => on.find(q => q.id === id).part = i);
        this.phase = 'draw'; this.dur = this.set.dur; this.t0 = Date.now() + LEAD;
        this.push(); if (this.dur) this.later(() => this.timeUp(), this.t0 + this.dur - Date.now() + GRACE);
      } else if (this.mode === 'free') { this.phase = 'draw'; this.dur = 0; this.t0 = Date.now() + LEAD; this.push(); }   // no time limit: everybody hands in
      else if (this.mode === 'speed') {
        const hat = this.set.pick === 'hat';
        if (hat) { const c = on.filter(q => q.desc), w = c[Math.random() * c.length | 0]; this.theme = w ? w.desc : 'Anything you like'; this.themeBy = w ? w.name : ''; }
        else this.themeBy = p.name;
        this.phase = 'draw'; this.dur = this.set.dur || 300000; this.t0 = Date.now() + (hat ? 5500 + LEAD : LEAD);
        this.push(); this.later(() => this.timeUp(), this.t0 + this.dur - Date.now() + GRACE);
      } else { this.order = order; this.turn = 0; this.phase = 'plot'; this.dur = this.set.turn; this.push(); }
    }
    else if (m.t === 'plot' && this.phase === 'plot' && p.id === this.order[0]) {
      this.plot = String(m.text || '').slice(0, 200); this.phase = 'draw'; this.turn = 0; this.t0 = Date.now() + LEAD;
      this.push(); if (this.dur) this.later(() => this.nextTurn(), this.t0 + this.dur - Date.now() + GRACE);
    }
    else if (m.t === 'stroke' && this.phase === 'draw') {
      if (this.mode === 'sweep' && (p.id !== this.active() || !m.s || m.s.panel !== this.turn)) return;
      if (this.mode !== 'sweep' && this.sigs[p.id]) return;                       // handed in
      const s = { pid: p.id, s: m.s }; this.strokes.push(s); this.all({ t: 'stroke', pid: p.id, s: m.s }, ws);
    }
    else if (m.t === 'sig' && (this.phase === 'sign' || this.phase === 'draw' && this.mode !== 'sweep')) {
      this.sigs[p.id] = String(m.png || '').slice(0, 200000); p.rot = [0, 1, 2, 3].includes(m.rot) ? m.rot : 0; this.push();   // rot: painted sideways
      if (this.players.every(q => this.sigs[q.id] || !q.ws)) this.reveal();               // everybody handed in early or signed
    }
    else if (m.t === 'done' && this.mode === 'sweep' && this.phase === 'draw' && p.id === this.active() && Date.now() >= this.t0) this.nextTurn(); // handed in early
    else if (m.t === 'base' && p.host && lobby && this.mode === 'free' && this.base.length < 200) {   // in pieces of at most 400 kB
      const b = { t: 'base', owner: p.id, w: m.w | 0, h: m.h | 0, l: m.l | 0, i: m.i | 0, n: m.n | 0, end: !!m.end, d: String(m.d || '').slice(0, 400000) };
      this.base.push(b); this.all(b, ws);
    }
    else if (m.t === 'cur' && this.phase !== 'lobby' && this.phase !== 'done')                     // where the others' brushes are – passed on, never kept
      this.all({ t: 'cur', pid: p.id, x: +m.x || 0, y: +m.y || 0, s: +m.s || 0, i: m.i | 0, e: !!m.e, d: !!m.d, h: !!m.h }, ws);
    else if (m.t === 'pu' && this.phase === 'draw' && this.mode === 'speed' && this.set.pu !== false) {   // power-ups: traps thrown at others, and what came of them
      const o = { t: 'pu', k: String(m.k || '').slice(0, 8), kind: String(m.kind || '').slice(0, 10), from: p.id, to: String(m.to || '').slice(0, 40), by: String(m.by || '').slice(0, 40), b: !!m.b };
      if (o.k === 'hit') { p.hits = (p.hits || 0) + 1; this.push(); }                 // for the "Toughest artist" award
      this.all(o, ws);
    }
    else if (m.t === 'chat') {                                                     // the chat box: in every game, in every phase
      const text = String(m.text || '').replace(/\s+/g, ' ').trim().slice(0, 200), now = Date.now();
      if (!text || now - (p.chatAt || 0) < 400) return; p.chatAt = now;
      const c = { pid: p.id, name: p.name, c: p.c, text, at: now }; this.chat.push(c); if (this.chat.length > 80) this.chat.shift();
      this.all({ t: 'chat', list: [c] });
    }
    else if (m.t === 'leave') { this.drop(p, true); try { ws.close(1000, 'left') } catch (e) {} }
  }
  later(f, ms) { clearTimeout(this.tm); this.tm = setTimeout(f, Math.max(0, ms)) }
  /* time is up (Foldink, Speedpaint) or the last panel is done (Sweepcomic): everybody signs */
  timeUp() { if (this.phase !== 'draw') return; this.phase = 'sign'; this.push(); this.later(() => this.reveal(), SIGN_WAIT);
    if (this.players.every(q => this.sigs[q.id] || !q.ws)) this.reveal(); }
  sigList() { return this.players.filter(q => this.sigs[q.id]).map(q => ({ id: q.id, name: q.name, png: this.sigs[q.id] })) }
  reveal() { if (this.phase === 'done') return; clearTimeout(this.tm); this.phase = 'done'; this.push(); this.all({ t: 'reveal', sigs: this.sigList() }); }
  /* Sweepcomic: the panel passes on to the next player in the order */
  nextTurn() {
    if (this.phase !== 'draw') return;
    if (this.turn + 1 >= this.set.panels) return this.timeUp();
    this.turn++; this.t0 = Date.now() + PAUSE; this.push();
    if (this.dur) this.later(() => this.nextTurn(), this.t0 + this.dur - Date.now() + GRACE);
  }
  /* a player left a running game: Free roaming goes on, every other game stops (what was drawn stays with everybody) */
  abort(name) { clearTimeout(this.tm); this.phase = 'done'; this.aborted = name; this.push(); this.all({ t: 'abort', name }); }
  drop(p, left) {
    const running = this.phase === 'draw' || this.phase === 'plot';
    this.sys(p, left ? 'left' : 'lost the connection');
    const out = () => { this.players = this.players.filter(q => q !== p); if (p.host && this.players[0]) this.players[0].host = true };
    if (left && (this.phase === 'lobby' || this.phase === 'done' || this.mode === 'free')) out();
    else { p.ws = null; if (this.phase === 'lobby') { clearTimeout(p.gone); p.gone = setTimeout(() => { if (!p.ws && this.phase === 'lobby' && this.players.includes(p)) { out(); this.push() } }, 30000) } }   // a reload keeps your seat
    if (!this.players.some(q => q.ws)) { clearTimeout(this.rz); if (!this.players.length) this.reset(); else this.rz = setTimeout(() => { if (!this.players.some(q => q.ws)) this.reset() }, 30000); return }
    if (running && this.mode === 'free') this.all({ t: 'note', text: p.name + (left ? ' left' : ' lost the connection') });
    else if (running) {
      if (left) return this.abort(p.name);
      clearTimeout(p.gone); p.gone = setTimeout(() => { if (!p.ws && this.players.includes(p) && (this.phase === 'draw' || this.phase === 'plot')) this.abort(p.name) }, 20000);  // a short drop-out may come back
    }
    if ((this.phase === 'sign' || this.phase === 'draw' && this.mode !== 'sweep') && this.players.every(q => this.sigs[q.id] || !q.ws)) return this.reveal();
    this.push();
  }
  gone(ws) { const p = this.me(ws); if (p) this.drop(p, false) }
}
