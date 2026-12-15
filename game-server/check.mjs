// Quick live check: two players join one room, the host starts, both get their parts.
const url = (process.argv[2] || 'wss://quill-game.eikeoetjen.workers.dev') + '/room/CHK' + Math.random().toString(36).slice(2, 6).toUpperCase();
const open = (id, name, create) => new Promise((ok, no) => { const ws = new WebSocket(url); const log = [];
  ws.onopen = () => ws.send(JSON.stringify({ t: 'hello', id, name, create, desc: 'Test penguin ' + name }));
  ws.onmessage = e => log.push(JSON.parse(e.data)); ws.onerror = () => no(new Error('connection failed')); setTimeout(() => ok({ ws, log }), 1500) });
const wait = ms => new Promise(r => setTimeout(r, ms));
const a = await open('a1', 'Host', true), b = await open('b1', 'Guest', false);
for (const p of [a, b]) p.ws.send(JSON.stringify({ t: 'ready', on: true })); await wait(800);
a.ws.send(JSON.stringify({ t: 'start', dur: 20000 })); await wait(1500);
const sa = a.log.filter(m => m.t === 'state').pop(), sb = b.log.filter(m => m.t === 'state').pop();
console.log('players:', sa.players.map(p => p.name + '=' + sa.parts[p.part][0]).join(', '), '| phase:', sa.phase, sb.phase, '| desc:', sb.desc);
b.ws.send(JSON.stringify({ t: 'stroke', s: { l: 1, pts: [[1, 2, .5, 0, 0]] } })); await wait(800);
const got = a.log.some(m => m.t === 'stroke');
console.log('stroke relayed:', got); a.ws.close(); b.ws.close();
if (sa.phase !== 'draw' || sb.phase !== 'draw' || !got) process.exit(1);
