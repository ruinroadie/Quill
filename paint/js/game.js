"use strict";
/* the games bring their own pieces of interface: lobby and mode dialogs, the HUD, the player list, the */
document.querySelector('#ov').insertAdjacentHTML('afterend','<svg id="gov"></svg><div id="gcurs"></div>');
document.querySelector('#dock').insertAdjacentHTML('beforebegin','<div id="ghud" hidden><div class="gtc" id="gtb"><small id="gtl">Time remaining</small><span id="gtm"></span></div><i class="gsep"></i><div class="gtc gmd"><small id="gpt"></small><b id="gdn"></b></div><button id="gdone" hidden title="Lock your work and hand it in now">Hand in</button><button id="gship" hidden>You want to ship this?</button><button id="gview" hidden>All paintings</button></div><div id="gpls" hidden></div>');
document.querySelector('#ask').insertAdjacentHTML('beforebegin','<dialog id="gmd"><h3 id="gmt">Foldink</h3><small id="gex"></small>\n<div class="gs"><b id="glb">Invite</b><div class="row"><input type="text" id="glink" readonly><button id="gcopy">Copy</button></div></div>\n<div class="gs"><b>Players</b><ol id="gpl"></ol></div>\n<div class="gs" id="gch"><b id="gchb">Your character</b><small id="gchs"></small><div id="gdesc"></div><div class="row" id="gchr"><button id="groll" title="Roll a new random character">New idea</button><input type="text" id="gown" maxlength="60" placeholder="…or write your own"></div></div>\n<div class="gs"><b>Settings</b><div id="gsets"></div></div>\n<div class="row end" style="margin-top:14px"><small id="gwait">Waiting for the host to start…</small><span style="flex:1"></span><button id="gleave">Leave</button><button id="gready" class="on">Ready up</button><button id="gstart" class="on">Start</button></div></dialog>\n<dialog id="gmc"><h3>Pick a game.</h3><small>You host – send the link to your friends.</small>\n<button class="gm" data-m="free"><em class="gi"><svg viewBox="0 0 24 24"><path d="M4 18c3-6 6-9 9-9s4 3 7 1"/><path d="M4 9c2-3 4-4 6-4"/><circle cx="17" cy="6" r="2"/></svg></em><b>Free roaming</b><span>One shared canvas, everybody at once – no clock.</span><i>2–4 players</i></button>\n<button class="gm" data-m="speed"><em class="gi"><svg viewBox="0 0 24 24"><circle cx="12" cy="13" r="8"/><path d="M12 13V8.5M12 5V3M9.5 3h5"/></svg></em><b>Classic Speedpaint</b><span>Same theme, against the clock – then side by side.</span><i>2–10 players</i></button>\n<button class="gm" data-m="fold"><em class="gi"><svg viewBox="0 0 24 24"><path d="M5 4h14v5H5zM5 9l14 5M5 14h14v6H5z"/></svg></em><b>Foldink Character</b><span>Folded paper: each draws one body part, blind.</span><i>2–4 players</i></button>\n<button class="gm" data-m="sweep"><em class="gi"><svg viewBox="0 0 24 24"><rect x="3" y="4" width="8" height="7" rx="1"/><rect x="13" y="4" width="8" height="7" rx="1"/><rect x="3" y="13" width="18" height="7" rx="1"/></svg></em><b>Sweepcomic</b><span>Comic panels in turns – you only see the one before.</span><i>2–8 players</i></button>\n<div class="gm dl"><em class="gi"><svg viewBox="0 0 24 24"><rect x="3" y="5" width="9.5" height="13.5" rx="2"/><path d="M14.5 6.2l5.6 1.5-3.1 11.4-4-1.1"/><path d="M7.7 8.8c-1.8 2.2-1.4 4.4 0 5 1.4-.6 1.8-2.8 0-5z"/></svg></em><div class="dlt"><b>Lava Duel</b><span>The card game – you against the computer. Learn it step by step, or jump into a free match.</span><i>1 player · vs. computer</i></div><div class="dlb"><button data-duel="tut">Tutorial</button><button data-duel="free" class="on">vs. Computer</button></div></div>\n<div class="row end" style="margin-top:12px"><button id="gmcx">Cancel</button></div></dialog>\n<dialog id="gpd"><h3>You start the comic!</h3><small>Here is an idea for the first panel – keep it, roll a new one or write your own. Everybody gets to see it.</small><textarea id="gpi" rows="3" maxlength="200"></textarea><div class="row end" style="margin-top:12px"><button id="gpr">New idea</button><span style="flex:1"></span><button id="gps" class="on">Start sweep</button></div></dialog>\n<dialog id="ghat"><h3>Drawing the theme from the hat…</h3><div id="ghatt"></div><small id="ghatb"></small><div id="ghatl"></div></dialog>\n');
/* ================= game/ : Free roaming, Classic Speedpaint, Foldink Character and Sweepcomic – multiplayer through a tiny Cloudflare game server ================= */
const Game=(()=>{const E=Engine,D=E.D,U=UI,q=s=>document.querySelector(s);
const QS=new URLSearchParams(location.search),GS=(QS.get('gs')||localStorage.getItem('quill.gs')||'wss://quill-game.eikeoetjen.workers.dev').replace(/\/$/,'');
const A=['Space','Viking','Ninja','Pirate','Zombie','Robot','Royal','Steampunk','Samurai','Cyberpunk','Ghost','Wizard','Desert','Arctic','Jungle','Disco','Medieval','Underwater','Punk','Cowboy','Knight','Astronaut','Detective','Chef','Vampire','Superhero','Rockstar','Sumo','Gladiator','Aztec','Greek','Norse','Lumberjack','Ballet','Wrestler','Hippie','Goth','Grandpa','Baby','Fairy','Clockwork','Crystal','Lava','Cloud','Mushroom','Swamp','Thunder','Circus','Kung Fu','Mafia'];
const B=['Cowboy','Octopus','Unicorn','Grandma','Dragon','Penguin','Minotaur','Mermaid','Gorilla','Chef','Knight','Witch','Cyclops','Sloth','Yeti','Centaur','Owl','Medusa','Boxer','Werewolf','Astronaut','Ballerina','Frog','Goblin','Troll','Elf','Sphinx','Griffin','Kraken','Phoenix','Hamster','Giraffe','Crocodile','Flamingo','Bulldog','Cat','Shark','Bear','Kangaroo','Rooster','Snail','Beetle','Moose','Pharaoh','Viking','Monk','Clown','Mummy','Satyr','Golem'];
const roll=()=>{let a,b;do{a=A[Math.random()*A.length|0];b=B[Math.random()*B.length|0]}while(a===b);return a+' '+b};
const ACT=['finds a mysterious map','loses their favourite hat','wakes up with superpowers','opens a tiny café','gets stuck in an elevator','discovers a secret door','adopts a very strange pet','enters a dance competition','receives a letter from the future','tries to fix a broken robot','is chased by a swarm of bees','wins the lottery','meets their evil twin','plants a magic seed','starts a rock band','has to babysit a dragon egg','is late for the most important meeting ever','gets a mysterious phone call'];
const PLC=['in a busy train station','on the moon','at grandma’s birthday party','in a haunted library','at the bottom of the ocean','in a supermarket at midnight','on a pirate ship','in a sleepy desert town','at a royal wedding','on a snowy mountain top','inside a giant whale','in a crowded laundromat','at a dinosaur museum','on a floating island','in a tiny apartment in Tokyo'];
const pick=a=>a[Math.random()*a.length|0],plotIdea=()=>{const c=roll().toLowerCase();return`${/^[aeiou]/.test(c)?'An':'A'} ${c} ${pick(ACT)} ${pick(PLC)}.`};
const ADJ=['Grumpy','Sleepy','Haunted','Tiny','Giant','Melting','Ancient','Electric','Lonely','Fluffy','Rusty','Invisible','Frozen','Golden','Hungry','Upside-down','Broken','Dancing','Secret','Noisy','Shy','Royal','Wild','Clockwork','Overgrown','Floating','Burning','Glass','Paper','Velvet','Sneaky','Tired','Brave','Forgotten','Stormy'];
const NOUN=['lighthouse','teapot','volcano','octopus','bicycle','castle','robot','garden','whale','umbrella','dragon','bakery','submarine','forest','cactus','train station','moon','knight','greenhouse','jellyfish','sneaker','library','snowman','windmill','owl','treehouse','accordion','lobster','cathedral','balloon','grandfather clock','swamp','circus tent','bathtub','mailbox'];
const themeIdea=()=>pick(ADJ)+' '+pick(NOUN),rid=()=>Math.random().toString(36).slice(2,10);
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const gid=sessionStorage.getItem('quill.gid')||(()=>{const v=Math.random().toString(36).slice(2,12);sessionStorage.setItem('quill.gid',v);return v})();
/* dev phase: every game has one fixed room, so the links never change – set DEV to false for random codes again */
const DEV=true,FIXED={free:'FREE',speed:'SPEED',fold:'FOLD',sweep:'SWEEP'},FMODE=Object.fromEntries(Object.entries(FIXED).map(([m,c])=>[c,m]));
const newCode=m=>DEV&&FIXED[m]?FIXED[m]:Array.from({length:5},()=>'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[Math.random()*31|0]).join('');
const link=r=>location.href.split(/[?#]/)[0]+'?game='+r+(QS.get('gs')?'&gs='+encodeURIComponent(QS.get('gs')):'');
const setUrl=r=>{const u=new URL(location.href);if(r)u.searchParams.set('game',r);else u.searchParams.delete('game');history.replaceState(null,'',u)};
const NAME={free:'Free roaming',fold:'Foldink Character',sweep:'Sweepcomic',speed:'Classic Speedpaint'},MAX={free:4,fold:4,sweep:8,speed:10},PAUSE=2500;
const EXP={free:'Up to 4 players draw on one shared canvas at the same time. Everybody has layers of their own – you see the others drawing live, but nobody can paint over or erase them. No time limit: when you are done, hand in and sign.',
fold:'Up to 4 players draw one figure. Everyone gets a different body part and their own character, and only sees their own strip – like folded paper. When the time is up, everybody signs and the paper is unfolded.',
sweep:'Up to 8 players draw a comic together, one panel after the other in a random order. You only see the panel right before yours. The first player gets a story idea to start with.',
speed:'Up to 10 players paint the same theme at the same time, against the clock. Nobody sees the others while painting – when the time is up, everybody signs and all paintings are shown side by side.'};
let G=null,tk=0;const send=o=>{if(G?.ws?.readyState===1)G.ws.send(JSON.stringify(o))};
const dlg=q('#gmd'),gov=q('#gov'),hud=q('#ghud'),pls=q('#gpls');View.on.push(()=>gov.style.transform=cvEl.style.transform);
const fmt=ms=>{const t=Math.max(0,Math.ceil(ms/1000));return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')};
/* every player has a colour of their own (by the order they joined) */
const PCOL=['#ff8a3d','#42a5f5','#66bb6a','#ec407a','#ab47bc','#d4b106','#26a69a','#ef5350','#7e57c2','#a1887f'],pcol=id=>PCOL[(G.players.find(p=>p.id===id)?.c??G.cols?.[id]??0)%PCOL.length],pn=p=>`<b style="color:${pcol(p.id)}">${esc(p.name)}</b>`,
dot=p=>`<i class="dot${p.online?' on':''}" title="${p.online?'online':'away'}"></i>`,pd=p=>dot(p)+pn(p);
const now=()=>Date.now()+(G?.off||0),pname=id=>G.players.find(p=>p.id===id)?.name||G.names?.[id]||'?',rect=(x,y,w,h)=>{const p=new Path2D();p.rect(x,y,w,h);return p};
/* ---------- connection ---------- */
function join(room,create,mode,keep){if(G)leave(true);G={room,create,keep:!!keep,mode:mode||'fold',phase:'lobby',players:[],queue:[],strokes:[],log:[],seen:new Set(),off:0,tries:0,set:{},order:[],turn:0,desc:roll(),theme:themeIdea()};setUrl(room);ui();dlg.showModal();connect()}
function connect(){const g=G;let ws;try{ws=new WebSocket(GS+'/room/'+g.room)}catch(e){return fail('Could not reach the game server')}g.ws=ws;
ws.onopen=()=>{g.tries=0;ws.send(JSON.stringify({t:'hello',id:gid,name:U.nick()||'Guest',create:g.create,mode:g.mode,desc:g.desc,theme:g.theme}))};
ws.onmessage=e=>{if(G!==g)return;let m;try{m=JSON.parse(e.data)}catch(x){return}on(m)};
ws.onclose=e=>{if(G!==g||g.left)return;if(e.code===4001){g.left=true;return U.msg('A new round has started in this room – open the link again to join')}if(++g.tries>6)return fail('Lost the connection to the game');setTimeout(()=>{if(G===g)connect()},700*g.tries)}}
function fail(t){leave(true);U.ask('Hub',t,'OK',()=>{})}
/* other parts (power-ups) listen to every message after it was handled */
const bus=[];function on(m){on0(m);for(const f of bus)f(m)}
function on0(m){const g=G;
if(m.t==='error'){const t={notfound:'This game does not exist (anymore). Ask for a new link.',started:'This game has already started.',full:'This game is full.',alone:'Wait for at least one more player.',dup:'Another player already has this character – pick a different one.',notready:'Not everybody is ready yet.'}[m.code]||'Something went wrong.';
if(m.code==='dup'){const me=g.players.find(p=>p.id===g.me);if(me)g.desc=me.desc;ui()}if(m.code==='alone'||m.code==='dup'||m.code==='notready')return U.msg(t);return fail(t)}
if(m.t==='reroll'){g.desc=g.mode==='speed'?themeIdea():roll();send({t:'desc',text:g.desc});ui();return}
if(m.t==='state'){g.cols=g.cols||{};g.names=g.names||{};for(const p of m.players){g.cols[p.id]=p.c;g.names[p.id]=p.name}Object.assign(g,{me:m.you,players:m.players,mode:m.mode,set:m.set,parts:m.parts,order:m.order||[],turn:m.turn,plot:m.plot,theme:m.theme,themeBy:m.themeBy,dur:m.dur,t0:m.t0,off:m.now-Date.now(),host:!!m.players.find(p=>p.id===m.you)?.host});U.players?.(m.players.filter(p=>p.id!==m.you&&!p.gone).map(p=>p.name));
const mine=m.players.find(p=>p.id===m.you);if(mine?.desc)g.desc=mine.desc;if(g.keep&&g.host&&!g.baseSent)sendBase();if(mine?.signed)g.signed=true;
if(g.mode==='free'){{const go=m.phase!=='lobby'&&!g.began;g.phase=m.phase;if(go)freeStart(m)}}else if(g.mode==='fold'){{const go=m.phase!=='lobby'&&!g.began;g.phase=m.phase;if(go)foldStart(m)}}else if(g.mode==='speed'){{const go=m.phase!=='lobby'&&!g.began;g.phase=m.phase;if(go)speedStart(m)}}else{g.phase=m.phase;sweep()}
if(g.began&&m.phase==='sign'&&!g.signed&&!g.signing)timeUp();if(g.began&&g.set.lava&&m.phase!=='done'&&!g.revealed)Lava.lock();ui();list();return}
if(m.t==='chat'){chatAdd(m.list);return}
if(m.t==='cur'){CUR[m.pid]={...m,at:Date.now()};drawCur();return}
if(m.t==='base'){onBase(m);return}
if(m.t==='note'){U.msg(m.text);list();return}
if(m.t==='abort'){g.revealed=true;Lava.unlock();abortGame(m.name);return}
if(m.t==='stroke'){if(m.s?.id){if(g.seen.has(m.s.id))return;g.seen.add(m.s.id)}   /* after a reconnect the server sends everything again */
if(g.mode==='free'){g.log.push(m);(g.pend||(g.pend=[])).push(m);flush();return}
if(g.mode==='sweep'){g.strokes.push(m);if(m.pid===g.me&&g.view==='turn'&&m.s.panel===g.turn&&!E.drawing())slotReplay(m.s,g.own);return}
g.log.push(m);if(g.mode==='speed'){if(g.view){clearTimeout(g.rg);g.rg=setTimeout(()=>G===g&&speedShow(g.view),400)}else if(m.pid===g.me&&!E.drawing())E.replay(m.s,null);return}
if(m.pid===g.me&&!E.drawing())apply(m);else g.queue.push(m);return}
if(m.t==='reveal'){g.sigs=m.sigs||[];g.revealed=true;Lava.unlock();if(g.mode==='free')freeReveal(g.sigs);else if(g.mode==='fold')reveal(g.sigs);else if(g.mode==='sweep')compose();else speedShow('all')}}
E.onStroke(st=>{const g=G;if(!g?.began||g.phase!=='draw')return;st.id=rid();if(g.mode==='sweep'){if(g.view==='turn')sendPanel(st);return}g.seen.add(st.id);g.log.push({pid:g.me,s:st});send({t:'stroke',s:st});if(g.mode==='free')setTimeout(flush)});
/* the finished picture of a game is rebuilt from its strokes: {page, ops:[[stroke,clip,placement]], top: draws titles, frames and signatures}.
   The same recipe makes the timelapse – every stroke of every player in the order it was drawn */
async function show(b){const g=G;g.build=b;E.lock(true);E.clear(b.page);U.fresh();D.gclip=null;for(const[o,c,t,k]of b.ops)E.replay(o,c,t,k);await b.top(D.top.getContext('2d'));if(G!==g)return;U.signed=true;U.ref();U.dirty()}
/* ---------- Foldink: folded paper ---------- */
const strip=i=>{const[,a,b]=G.parts[i];return rect(-50,a*D.h,D.w+100,(b-a)*D.h)};
const apply=m=>{const p=G.players.find(x=>x.id===m.pid);E.replay(m.s,p&&p.part!=null?strip(p.part):null)};
function foldStart(m){const g=G;g.began=true;dlg.close();E.clear('new1600x2000');D.reached=3;U.fresh();const me=m.players.find(p=>p.id===m.you);g.part=me?.part??0;D.gclip=strip(g.part);cover();hud.hidden=false;pls.hidden=false;U.ref();
clearInterval(tk);tk=setInterval(tick,250);tick();if(m.phase==='draw')U.msg('Your part: '+g.parts[g.part][0]+' of a '+g.desc)}
function svgSize(){gov.classList.remove('open');gov.setAttribute('width',D.w);gov.setAttribute('height',D.h);gov.setAttribute('viewBox',`0 0 ${D.w} ${D.h}`);gov.style.transform=cvEl.style.transform}
function cover(){const g=G,W=D.w,H=D.h;svgSize();
let o=`<defs><pattern id="gfp" width="26" height="26" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width="26" height="26" fill="#e4ddcf"/><path d="M0 0V26" stroke="#d8cfbf" stroke-width="9"/></pattern><linearGradient id="gsd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".22"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient><linearGradient id="gsu" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".22"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient></defs>`;
const P=g.parts,[myN,ma,mb]=P[g.part],who=i=>g.players.find(p=>p.part===i)?.name||'';
P.forEach(([nm,a,b],i)=>{if(i===g.part)return;const y0=a*H,y1=b*H;o+=`<g class="cov"><rect x="0" y="${y0}" width="${W}" height="${y1-y0}" fill="url(#gfp)"/><text x="${W/2}" y="${(y0+y1)/2}" text-anchor="middle" dominant-baseline="middle" font-size="58" fill="#0005" font-family="system-ui,sans-serif">${esc(nm)} · ${esc(who(i))}</text></g>`});
/* where the parts meet: a dashed fold line and orange ticks that show where the neighbour's lines will arrive (neck, hips or ankles) */
const ticks=(up,lo)=>/^Head$/.test(up)?[-120,120]:/^Feet/.test(lo)?[-290,-170,170,290]:[-260,260];
const seam=(y,up,lo,top)=>{let s=`<g class="seam"><rect x="0" y="${top?y:y-40}" width="${W}" height="40" fill="url(#${top?'gsd':'gsu'})"/><path d="M0 ${y}H${W}" stroke="#b9524c" stroke-width="3" stroke-dasharray="18 14" opacity=".8"/>`;
for(const dx of ticks(up,lo))s+=`<path d="M${W/2+dx} ${y-48}V${y+48}" stroke="#b9524c" stroke-width="8" stroke-linecap="round"/>`;
return s+`<text x="40" y="${top?y+44:y-22}" font-size="28" fill="#a63f39" font-family="system-ui,sans-serif">${top?'↑ '+esc(up):'↓ '+esc(lo)} connects here</text></g>`};
if(ma>0)o+=seam(ma*H,P[g.part-1][0],myN,true);if(mb<1)o+=seam(mb*H,myN,P[g.part+1][0],false);gov.innerHTML=o}
/* every game ends with a signature – when the time is up, after the last panel, or earlier with “Hand in” */
const SIGN={free:['Sign your part','Your signature is placed small in the bottom right corner, next to the other players’ signatures.'],fold:['Time is up – sign your part','Your signature is placed small in the bottom right corner, next to the other players’ signatures.'],
sweep:['The comic is finished – sign it!','All signatures are placed side by side under the comic.'],speed:['Time is up – sign your painting','Your signature is placed small in the bottom right corner of your painting.']};
function timeUp(early){const g=G;g.signing=true;E.lock(true);if(E.drawing()){E.end();U.dirty()}const[t1,t2]=SIGN[g.mode];
U.signFor(sg=>{g.signing=false;g.signed=true;send({t:'sig',png:sigPNG(sg),rot:g.mode==='speed'?viewTurn():0});tick();list()},early?'Hand in – sign your work':t1,t2,'Sign')}
function sigPNG(sg){const pts=sg.strokes.flatMap(t=>t.p.map(p=>[p[0],p[1],U.PEN[t.pen](p[2])/2])),x0=Math.min(...pts.map(p=>p[0]-p[2])),y0=Math.min(...pts.map(p=>p[1]-p[2])),x1=Math.max(...pts.map(p=>p[0]+p[2])),y1=Math.max(...pts.map(p=>p[1]+p[2]));
const k=Math.min(140/Math.max(1,y1-y0),700/Math.max(1,x1-x0)),c=document.createElement('canvas');c.width=Math.ceil((x1-x0)*k)+6;c.height=Math.ceil((y1-y0)*k)+6;U.sigDraw(c.getContext('2d'),sg.strokes,k,3-x0*k,3-y0*k);return c.toDataURL('image/png')}
function reveal(sigs){const g=G;if(g.revealed)return;g.revealed=true;g.phase='done';U.unsign?.();for(const m of g.queue)apply(m);g.queue=[];D.gclip=null;
const ord=g.players.filter(p=>p.part!=null).sort((a,b)=>a.part-b.part).map(p=>p.id);sigs.sort((a,b)=>ord.indexOf(a.id)-ord.indexOf(b.id));bake(sigs);
const stripOf=pid=>{const p=g.players.find(x=>x.id===pid);return p?.part!=null?strip(p.part):null},W=D.w,H=D.h;g.build={page:`new${W}x${H}`,ops:g.log.map(m=>[m.s,stripOf(m.pid),null,null,m.pid]),top:t=>foldSigs(t,sigs,W,H)};
gov.classList.add('open');setTimeout(()=>{if(G===g)gov.innerHTML=''},1600);U.signed=true;U.ref();tick();list();U.msg('Unfolded! Drawn by '+g.players.map(p=>p.name).join(', '))}
/* signatures: small, side by side, bottom right, never overlapping, with room to the edges */
const loadSigs=sigs=>Promise.all(sigs.map(s=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=s.png}))).then(a=>a.filter(Boolean));
/* a row of signatures, right-aligned, ending at (rx, by): h0 = height of one signature, maxW = the most room the row may take */
async function sigRow(t,sigs,rx,by,h0,maxW){const ims=await loadSigs(sigs);if(!ims.length)return;const gap=h0*.5,ws=ims.map(i=>Math.min(maxW*.34,i.width*h0/i.height)),tot=ws.reduce((a,b)=>a+b,0)+gap*(ims.length-1),k=Math.min(1,maxW/tot);
let x=rx;for(let j=ims.length-1;j>=0;j--){const w=ws[j]*k,h=w*ims[j].height/ims[j].width;x-=w;t.drawImage(ims[j],x,by-h,w,h);x-=gap*k}}
const foldSigs=(t,sigs,W,H)=>{const m=Math.round(W*.04);return sigRow(t,sigs,W-m,H-m,H*.045,W*.6)};
function bake(sigs){const t=D.top.getContext('2d');t.clearRect(0,0,D.w,D.h);foldSigs(t,sigs,D.w,D.h).then(()=>U.dirty())}
/* ---------- Sweepcomic: one panel after the other, on a real comic page ---------- */
/* the page: rows of one to three panels of different sizes, some borders slanted – the same for everybody (seeded with the room code).
   A panel is drawn big (its own "turn size") and shrunk into its place on the page; strokes are kept in turn-size units */
const PAGE='new1600x2500',CW=1600;
/* five page styles the host can choose from, after real comic pages:
   Nine Grid – the classic American 3×3 grid, every beat the same size · Shonen – manga action: slanted borders, panels bleeding off the page, wide gaps between rows
   Splash – superhero pages: a huge picture edge to edge, then three slim ones · Yonkoma – four equal panels downwards under a title box, strip after strip
   Boardstory – a storyboard sheet: 16:9 frames with lines for notes */
const LAYOUTS=[{n:'Nine Grid'},{n:'Shonen'},{n:'Splash'},{n:'Yonkoma'},{n:'Boardstory'}];
function comicLayout(N,seed,style=0,manga=false){let a=7;for(const c of String(seed))a=Math.imul(a,31)+c.charCodeAt(0)|0;const R=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},rn=(x,y)=>x+R()*(y-x);
const M=50,TOP=190,W=CW-2*M,P=[],deco=[];let y=TOP;   /* deco: title boxes and note lines, printed on the page but nobody's to draw in */
const add=poly=>{const xs=poly.map(p=>p[0]),yy=poly.map(p=>p[1]),x=Math.min(...xs),py=Math.min(...yy),w=Math.max(...xs)-x,h=Math.max(...yy)-py;P.push({poly,x,y:py,w,h,ts:Math.min(1400/w,1250/h)})},box=(x,y,w,h)=>add([[x,y],[x+w,y],[x+w,y+h],[x,y+h]]);
/* a row of n equal panels between x0 and x1 */
const row=(n,h,gap,x0=M,x1=CW-M)=>{const w=(x1-x0-gap*(n-1))/n;for(let j=0;j<n;j++)box(x0+j*(w+gap),y,w,h)};
if(style===1){   /* Shonen */
const hor=y=>[[M,y],[CW-M,y]],rows=[];for(let left=N,i=0;left>0;i++){const c=Math.min(left,[2,3,1,2,3][i%5]);rows.push(c);left-=c}
const slant=(p,m)=>R()<p?(R()<.5?-1:1)*rn(m*.5,m):0,lines=[hor(TOP)],ys=[TOP];
rows.forEach((c,i)=>{y+=c===1?rn(480,580):c===2?rn(500,640):rn(420,500);ys.push(y);if(i<rows.length-1){const d=slant(.65,80);lines.push([[M,y+d],[CW-M,y-d]])}else lines.push(hor(y))});
const X=(l1,l2)=>{const[[x1,y1],[x2,y2]]=l1,[[x3,y3],[x4,y4]]=l2,d=(x1-x2)*(y3-y4)-(y1-y2)*(x3-x4),t=((x1-x3)*(y3-y4)-(y1-y3)*(x3-x4))/d;return[x1+t*(x2-x1),y1+t*(y2-y1)]};
const off=(l,c,g)=>{if(!g)return l;const[[x1,y1],[x2,y2]]=l,L=Math.hypot(x2-x1,y2-y1);let nx=-(y2-y1)/L,ny=(x2-x1)/L;if((c[0]-x1)*nx+(c[1]-y1)*ny<0){nx=-nx;ny=-ny}return[[x1+nx*g,y1+ny*g],[x2+nx*g,y2+ny*g]]};
const GC=18,GR=56;rows.forEach((c,r)=>{const T=lines[r],B=lines[r+1],y0=ys[r],y1=ys[r+1],cuts=c===2?[rn(.34,.66)]:c===3?(f=>[f,Math.min(.74,f+rn(.3,.4))])(rn(.27,.38)):[];
const bl=R()<.35?0:M,br=R()<.35?CW:CW-M,div=[[[bl,y0],[bl,y1]],...cuts.map(f=>{const x=M+f*W,t=slant(.8,100);return[[x+t,y0],[x-t,y1]]}),[[br,y0],[br,y1]]];
for(let j=0;j<c;j++){const Lf=div[j],Rt=div[j+1],q=[X(T,Lf),X(T,Rt),X(B,Rt),X(B,Lf)],ct=[(q[0][0]+q[1][0]+q[2][0]+q[3][0])/4,(q[0][1]+q[1][1]+q[2][1]+q[3][1])/4];
const e=[off(T,ct,r?GR/2:0),off(Rt,ct,j<c-1?GC/2:0),off(B,ct,r<rows.length-1?GR/2:0),off(Lf,ct,j?GC/2:0)];add([X(e[3],e[0]),X(e[0],e[1]),X(e[1],e[2]),X(e[2],e[3])])}})}
else if(style===2){   /* Splash */
for(let left=N,i=0;left>0;i++){const big=i%2===0,c=big?1:Math.min(left,3),h=big?860:700;if(big)box(0,y,CW,h);else row(c,h,22);left-=c;y+=h+(left>0?44:0)}}
else if(style===3){   /* Yonkoma: two strips side by side, read downwards; more panels start a new band */
const GS=80,w=(W-GS)/2,h=500,G=38,HD=74;for(let i=0;i<N;i++){const st=i>>2,k=i%4,x=M+(st%2)*(w+GS),y0=TOP+(st>>1)*(HD+4*(h+G)+50);if(!k)deco.push({t:'title',x,y:y0,w,h:HD-18,no:st+1});box(x,y0+HD+k*(h+G),w,h);y=Math.max(y,y0+HD+k*(h+G)+h)}}
else if(style===4){   /* Boardstory */
const gap=60,w=(W-gap)/2,h=w*9/16;for(let i=0;i<N;i++){const x=M+(i%2)*(w+gap),y0=TOP+(i>>1)*(h+150);box(x,y0,w,h);for(const d of[68,108])deco.push({t:'line',x,y:y0+h+d,w});y=y0+h+120}}
else{   /* Nine Grid */
for(let left=N;left>0;){const c=Math.min(left,3),h=660;row(c,h,30);left-=c;y+=h+(left>0?38:0)}}
/* manga: the page mirrored, so it reads from right to left (corners stay top-left, top-right, bottom-right, bottom-left) */
if(manga){for(const p of P){const m=p.poly.map(([x,y])=>[CW-x,y]);p.poly=[m[1],m[0],m[3],m[2]];p.x=CW-p.x-p.w}for(const d of deco)d.x=CW-d.x-d.w}
return{P,deco,H:Math.round(y+150),TOP,M}}
const LAY=()=>{const g=G,{panels:n,layout:st=0,manga:mg=false}=g.set,key=n+'/'+st+'/'+mg;return g.L&&g.L.key===key?g.L:(g.L={...comicLayout(n,g.room,st,mg),key})};
/* small picture of a page style for the lobby */
const thumb=(i,n,mg)=>{const L=comicLayout(Math.min(n,8),'x',i,mg);return`<svg viewBox="0 140 1600 ${L.H-260}" preserveAspectRatio="xMidYMin meet">${L.P.map(p=>`<polygon points="${p.poly.join(' ')}"/>`).join('')}${L.deco.map(d=>`<rect x="${d.x}" y="${d.y-(d.t==='line'?7:0)}" width="${d.w}" height="${d.t==='line'?14:d.h}" opacity=".5"/>`).join('')}</svg>`};
const poly2D=pts=>{const p=new Path2D();pts.forEach(([x,y],i)=>i?p.lineTo(x,y):p.moveTo(x,y));p.closePath();return p};
/* a slot: where a panel sits on the turn page – origin, scale of its stroke units, its outline */
const slotOf=(i,x,y,s)=>{const c=LAY().P[i],poly=c.poly.map(([px,py])=>[x+(px-c.x)*s,y+(py-c.y)*s]);return{x,y,k:s/c.ts,poly,clip:poly2D(poly),w:c.w*s,h:c.h*s}};
const active=()=>G.order.length?G.order[G.turn%G.order.length]:null;
const slotReplay=(st,s)=>E.replay(st,s.clip,{ox:s.x,oy:s.y,k:s.k});
function sendPanel(st){const g=G,s=g.own;st.id=st.id||rid();g.seen.add(st.id);const o=st.k==='wipe'?{...st}:{...st,pts:st.pts.map(p=>[+(p[0]-s.x).toFixed(2),+(p[1]-s.y).toFixed(2),p[2],p[3],p[4]])};o.panel=g.turn;g.strokes.push({pid:g.me,s:o});send({t:'stroke',s:o})}
const wrap=(t,n)=>{const w=String(t).split(/\s+/),L=[];let l='';for(const x of w){if((l+' '+x).trim().length>n){if(l)L.push(l);l=x}else l=(l+' '+x).trim()}if(l)L.push(l);return L};
function sweep(){const g=G,ph=g.phase;if(ph==='lobby')return;
if(!g.began){g.began=true;dlg.close();hud.hidden=false;pls.hidden=false;clearInterval(tk);tk=setInterval(tick,250)}
if(ph==='plot'){waitPage();if(g.order[0]===g.me&&!g.plotAsked){g.plotAsked=true;q('#gpi').value=plotIdea();q('#gpd').showModal()}}
else if(ph==='draw'){q('#gpd').open&&q('#gpd').close();if(active()===g.me){if(g.view!=='turn'||g.setupFor!==g.turn)turnPage()}else waitPage()}
else if(ph==='sign'){q('#gpd').open&&q('#gpd').close();waitPage('All panels are drawn – everybody signs the comic.')}tick()}
function waitPage(txt='Wait for your turn – the panel before yours will appear here.'){const g=G;if(g.view!=='wait'){g.view='wait';g.setupFor=null;E.lock(true);E.clear(PAGE);U.fresh();D.gclip=null;svgSize();U.ref()}
gov.innerHTML=`<text x="800" y="1150" text-anchor="middle" font-size="64" fill="#0006" font-family="system-ui,sans-serif">Sweepcomic</text><text x="800" y="1240" text-anchor="middle" font-size="36" fill="#0005" font-family="system-ui,sans-serif">${esc(txt)}</text>`}
/* your turn: the panel before yours on top (read only), your own panel below – both in their real shape */
function turnPage(){const g=G,k=g.turn,L=LAY(),c=L.P[k],pv=k?L.P[k-1]:null,sv=pv?Math.min(1400/pv.w,760/pv.h):0,top=150,ph=pv?pv.h*sv:560;
const a=pv?slotOf(k-1,(CW-pv.w*sv)/2,top,sv):{x:100,y:top,w:1400,h:ph,poly:[[100,top],[1500,top],[1500,top+ph],[100,top+ph]]},oy=top+ph+150,b=slotOf(k,(CW-c.w*c.ts)/2,oy,c.ts),H=Math.round(oy+b.h+90);
g.view='turn';g.setupFor=k;g.own=b;E.lock(true);E.clear('new'+CW+'x'+H);D.reached=3;U.fresh();
if(pv)for(const m of g.strokes.filter(m=>m.s.panel===k-1))slotReplay(m.s,a);for(const m of g.strokes.filter(m=>m.s.panel===k&&m.pid===g.me))slotReplay(m.s,b);
g.act=Date.now();D.gclip=b.clip;svgSize();const lab=(s,t,col)=>`<text x="${Math.max(40,s.x)}" y="${s.y-34}" font-size="40" fill="${col}" font-family="system-ui,sans-serif">${esc(t)}</text>`,pts=s=>s.poly.map(p=>p.map(v=>v.toFixed(1)).join(',')).join(' ');
let o=`<polygon points="${pts(a)}" fill="${k?'none':'#f3eee4'}" stroke="#111" stroke-width="12" stroke-linejoin="round"/><polygon points="${pts(b)}" fill="none" stroke="#111" stroke-width="12" stroke-linejoin="round"/>`;
o+=k?lab(a,`Panel ${k} · by ${pname(g.order[(k-1)%g.order.length])} · read only – continue the story below`,'#555'):lab(a,'The story starts like this:','#555')+wrap(g.plot||'…',44).slice(0,6).map((l,i)=>`<text x="${a.x+70}" y="${a.y+130+i*72}" font-size="52" fill="#333" font-family="system-ui,sans-serif">${esc(l)}</text>`).join('');
o+=lab(b,`Panel ${k+1} of ${g.set.panels} · your turn`,'#a63f39');gov.innerHTML=o;U.ref();U.msg('Your turn! Draw panel '+(k+1))}
function comicBuild(){const g=G,N=g.set.panels,L=LAY(),sigs=g.sigs||[],m=L.M;
const ops=g.strokes.filter(z=>z.s.panel<N).map(z=>{const c=L.P[z.s.panel];return[z.s,poly2D(c.poly),{ox:c.x,oy:c.y,k:1/c.ts},null,z.pid]});
return{page:'new'+CW+'x'+L.H,ops,top:async t=>{t.fillStyle='#222';t.font='600 44px system-ui,sans-serif';wrap(g.plot||'Sweepcomic',58).slice(0,2).forEach((l,i)=>t.fillText(l,m,70+i*54));
t.font='22px system-ui,sans-serif';t.fillStyle='#777';t.fillText('Sweepcomic by '+g.order.map(pname).join(', '),m,L.TOP-34);t.lineJoin='round';
for(const d of L.deco){t.strokeStyle=d.t==='line'?'#bbb':'#111';t.lineWidth=d.t==='line'?2:5;if(d.t==='line'){t.beginPath();t.moveTo(d.x,d.y);t.lineTo(d.x+d.w,d.y);t.stroke()}else{t.strokeRect(d.x,d.y,d.w,d.h);t.fillStyle='#777';t.font='22px system-ui,sans-serif';t.fillText('No. '+d.no,d.x+14,d.y+d.h/2+8)}}
for(let i=0;i<N;i++){const c=L.P[i],bl=c.poly[3];t.lineWidth=7;t.strokeStyle='#111';t.stroke(poly2D(c.poly));t.fillStyle='#777';t.font='18px system-ui,sans-serif';t.fillText(`${i+1} · ${pname(g.order[i%g.order.length])}`,Math.max(8,bl[0]+2),bl[1]+28)}
await sigRow(t,g.order.map(id=>sigs.find(s=>s.id===id)).filter(Boolean),CW-m,L.H-m,64,1100)}}}
function compose(){const g=G;g.view='done';gov.innerHTML='';show(comicBuild()).then(()=>{if(G===g){tick();U.msg('The comic is finished – save it with “Save PNG” or “Timelapse”')}})}
/* ---------- Free roaming: one shared canvas, everybody on layers of their own, no time limit ---------- */
function freeStart(m){const g=G;g.began=true;dlg.close();if(!(g.keep&&g.host))E.clear(`new${g.base?.w||1600}x${g.base?.h||2000}`);D.reached=3;U.fresh();D.gclip=null;svgSize();gov.innerHTML='';hud.hidden=false;pls.hidden=false;U.ref();
clearInterval(tk);tk=setInterval(tick,250);g.act=Date.now();if(m.phase==='draw')U.msg('Draw together – nobody can paint over the others');baseApply();tick()}
function sendBase(){const g=G;g.baseSent=true;const b=g.base={w:D.w,h:D.h,owner:g.me,img:{},done:true,applied:true},C=400000;
for(const[i,l]of D.layers.entries()){if(l.paper||!E.has(l))continue;b.img[i]=E.copy(l);const d=l.c.toDataURL('image/png'),n=Math.ceil(d.length/C);for(let k=0;k<n;k++)send({t:'base',w:D.w,h:D.h,l:i,i:k,n,d:d.slice(k*C,(k+1)*C)})}send({t:'base',w:D.w,h:D.h,end:1})}
function onBase(m){const g=G,b=g.base||(g.base={w:m.w,h:m.h,owner:m.owner,parts:{},img:{}});b.owner=m.owner;if(m.end){b.done=true;return baseApply()}
const P=b.parts[m.l]||(b.parts[m.l]=[]);P[m.i]=m.d;if(P.filter(x=>x!=null).length===m.n){const im=new Image();im.onload=()=>{b.img[m.l]=im;baseApply()};im.src=P.join('')}}
function baseApply(){const g=G,b=g.base;if(!b?.done||!g.began||b.applied||Object.keys(b.parts||{}).length!==Object.keys(b.img).length)return;b.applied=true;baseDraw(b);U.dirty()}
const baseDraw=b=>{const L=b.owner===G.me?D.layers:E.group(b.owner);for(const[l,im]of Object.entries(b.img))L[l].x.drawImage(im,0,0)};
/* the others' strokes land in their own layers as soon as you are not in the middle of a stroke yourself */
function flush(){const g=G;if(!g?.pend?.length||E.drawing())return;for(const m of g.pend)E.replay(m.s,null,null,m.pid===g.me?null:m.pid);g.pend=[];U.dirtyStroke()}   /* only the touched area is drawn again */
function freeReveal(sigs){const g=G;if(g.revealed)return;g.revealed=true;flush();U.unsign?.();bake(sigs);const W=D.w,H=D.h;
g.build={page:`new${W}x${H}`,pre:()=>g.base&&baseDraw(g.base),ops:g.log.map(z=>[z.s,null,null,z.pid===g.me?null:z.pid,z.pid]),top:t=>foldSigs(t,sigs,W,H)};U.signed=true;U.ref();tick();list();U.msg('Finished! Drawn by '+g.players.map(p=>p.name).join(', '))}
/* ---------- the other players' brushes: their tip outline in their colour, with a small name tag – in every game but Speedpaint (there everybody paints alone) ---------- */
const curs=q('#gcurs'),CUR={};let lastCur=0,meCur=null;
function sendCur(e,hide){const g=G;if(!g?.began||g.phase==='lobby'||g.phase==='done')return;if(hide){meCur=null;return send({t:'cur',h:1})}
if(g.mode==='sweep'&&g.view!=='turn')return;const t=performance.now();if(t-lastCur<60)return;lastCur=t;
const[x,y]=View.toDoc(e.clientX,e.clientY),o=U.opts();meCur={x,y,s:o.size,i:o.i,e:o.erase,at:Date.now()};if(g.mode==='speed')return;send({t:'cur',x:Math.round(x),y:Math.round(y),s:Math.round(o.size),i:o.i,e:o.erase,d:e.buttons>0})}
vw.addEventListener('pointermove',e=>sendCur(e));vw.addEventListener('pointerleave',()=>sendCur(null,true));
function drawCur(){const g=G;if(!g||g.phase==='done'||g.mode==='speed'){curs.innerHTML='';return}const M=View.m(),t=Date.now(),mir=View.f*View.fy<0;let h='';
for(const[pid,c]of Object.entries(CUR)){if(c.h||t-c.at>4000||!g.players.some(p=>p.id===pid))continue;const p=M.transformPoint({x:c.x,y:c.y}),b=E.BR[c.i]||E.BR[0],d=Math.max(8,c.s*View.s),nib=!c.e&&b.asp,hh=nib?Math.max(4,d*b.asp):d,
an=(nib?(mir?-b.nib:b.nib)*180/Math.PI:0)+View.r,col=pcol(pid),fade=t-c.at>2500?.35:1;
h+=`<div class="gc" style="transform:translate(${p.x}px,${p.y}px);opacity:${fade}"><i style="width:${d}px;height:${hh}px;margin:${-hh/2}px 0 0 ${-d/2}px;border-color:${col};border-radius:${!c.e&&b.rect?'2px':'50%'};transform:rotate(${an}deg)${c.d?`;background:${col}33`:''}"></i><span style="background:${col};left:${d/2+4}px;top:${Math.min(hh/2,24)}px">${esc(pname(pid))}</span></div>`}
curs.innerHTML=h}
View.on.push(()=>{if(G)drawCur()});
/* ---------- Classic Speedpaint: everybody paints the same theme at the same time ---------- */
function speedStart(m){const g=G;g.began=true;dlg.close();E.clear('new1600x2000');D.reached=3;U.fresh();D.gclip=null;svgSize();gov.innerHTML='';hud.hidden=false;pls.hidden=false;U.ref();
clearInterval(tk);tk=setInterval(tick,250);if(m.phase==='draw'){if(g.set.pick==='hat'&&g.t0-now()>2500)hat();else U.msg('Theme: '+g.theme)}tick()}
/* the hat: all themes spin past, slow down and stop on the one the server drew – everybody sees the same */
function hat(){const g=G,d=q('#ghat'),el=q('#ghatt'),by=q('#ghatb'),notes=g.players.filter(p=>p.desc);if(!notes.length)return;
q('#ghatl').innerHTML='In the hat: '+notes.map(p=>`<b style="color:${pcol(p.id)}">${esc(p.desc)}</b> <small>(${esc(p.name)})</small>`).join(' · ');by.textContent='';d.showModal();let i=0,dl=55;
const spin=()=>{if(G!==g)return d.open&&d.close();if(dl>430){el.textContent=g.theme;by.textContent=g.themeBy?'from '+g.themeBy:'';setTimeout(()=>d.open&&d.close(),1900);return}el.textContent=notes[i++%notes.length].desc;dl*=1.13;setTimeout(spin,dl)};spin()}
q('#ghat').oncancel=e=>e.preventDefault();
/* a player who turned the view by a quarter turn (to paint a wide picture) gets the painting shown and saved that way round */
function viewTurn(){const r=((View.r%360)+360)%360,q=Math.round(r/90)%4,d=Math.abs(((r-q*90)%360+540)%360-180);return d<20?q:0}
function speedBuild(all){const g=G,ps=g.players,sigs=g.sigs||[],rotOf=id=>g.players.find(p=>p.id===id)?.rot||0;
if(!all){const r=rotOf(g.me),W=r%2?2000:1600,H=r%2?1600:2000;return{page:`new${W}x${H}`,ops:g.log.filter(z=>z.pid===g.me).map(z=>[z.s,null,{ox:0,oy:0,k:1,r,W:1600,H:2000},null,z.pid]),top:t=>foldSigs(t,sigs.filter(x=>x.id===g.me),W,H)}}
const n=ps.length,cols=n<=4?2:n<=9?3:4,W=2400,m=60,top=230,lab=56,pw=(W-(cols+1)*m)/cols,ph=pw*1.25,rows=Math.ceil(n/cols),H=Math.round(top+rows*(ph+lab+m)+m/2),k=pw/1600,idx={};ps.forEach((p,i)=>idx[p.id]=i);
const at=i=>{const x=m+(i%cols)*(pw+m),y=top+lab+Math.floor(i/cols)*(ph+lab+m),r=rotOf(ps[i].id);return r%2?{x,y:y+(ph-pw*.8)/2,w:pw,h:pw*.8,k:pw/2000,r}:{x,y,w:pw,h:ph,k,r}};
const ops=g.log.filter(z=>idx[z.pid]!=null).map(z=>{const c=at(idx[z.pid]);return[z.s,rect(c.x,c.y,c.w,c.h),{ox:c.x,oy:c.y,k:c.k,r:c.r,W:1600,H:2000},null,z.pid]});
return{page:`new${W}x${H}`,ops,top:async t=>{t.fillStyle='#222';t.font='600 64px system-ui,sans-serif';t.fillText(g.theme||'Speedpaint',m,110);
t.font='28px system-ui,sans-serif';t.fillStyle='#777';t.fillText(`Classic Speedpaint · ${fmt(g.dur)} · ${n} painters`+(g.themeBy?` · theme from ${g.themeBy}`:''),m,top-50);
for(let i=0;i<n;i++){const{x,y,w,h}=at(i);t.lineWidth=3;t.strokeStyle='#0004';t.strokeRect(x,y,w,h);t.fillStyle=pcol(ps[i].id);t.beginPath();t.arc(x+12,y-28,12,0,7);t.fill();t.fillStyle='#222';t.font='600 36px system-ui,sans-serif';t.fillText(ps[i].name,x+34,y-16);const bd=Game.badge?.(ps[i].id);if(bd){const nw=t.measureText(ps[i].name).width;t.font='600 24px system-ui,sans-serif';t.fillStyle='#c85a12';t.fillText(bd,x+34+nw+18,y-19)}
await sigRow(t,sigs.filter(s=>s.id===ps[i].id),x+w-pw*.04,y+h-pw*.04,ph*.045,w*.6)}}}}
function speedShow(v){const g=G;g.view=v;gov.innerHTML='';show(speedBuild(v==='all')).then(()=>{if(G!==g)return;tick();list();if(v==='all')U.msg('All paintings – save them with “Save PNG” or “Timelapse”')})}
q('#gview').onclick=()=>{const g=G;if(g?.mode==='speed'&&g.phase==='done')speedShow(g.view==='all'?'mine':'all')};
q('#gpr').onclick=()=>q('#gpi').value=plotIdea();q('#gps').onclick=()=>{const v=q('#gpi').value.trim()||plotIdea();q('#gpd').close();send({t:'plot',text:v})};q('#gpd').oncancel=e=>e.preventDefault();
/* ---------- timers and the player list ---------- */
/* the big countdown before a match – over the whole screen, in every game: mode, 3, 2, 1, Go! */
const CDN={free:'Free roaming',speed:'Classic Speedpaint',fold:'Foldink',sweep:'Sweepcomic'},cdEl=document.createElement('div');cdEl.id='gcd';cdEl.hidden=true;document.body.append(cdEl);
setInterval(()=>{const g=G;let t='';if(g?.began&&g.phase==='draw'&&g.t0&&(g.mode!=='sweep'||g.turn===0)&&!q('#ghat').open){const l=g.t0-now();if(l>3000&&l<5500)t=CDN[g.mode]||'';else if(l>0&&l<=3000)t=String(Math.ceil(l/1000));else if(l<=0&&l>-900&&g.cdSeen)t='Go!';if(l>0)g.cdSeen=true}
if(cdEl._t!==t){cdEl._t=t;cdEl.innerHTML=t?`<b class="${t.length>3?'w':''}">${esc(t)}</b>`:'';cdEl.hidden=!t}},80);
/* the timer card: a label over the clock tells what the big digits mean */
function tick(){tick0();const T=q('#gtm'),t=T.textContent,num=/^\d+:\d\d$/.test(t);q('#gtl').textContent=num?'Time remaining':/^(Get ready|starts)/.test(t)?'Starting':t?'Status':'';q('#gtb').hidden=!t;hud.classList.toggle('word',!!t&&!num)}
function tick0(){const g=G;if(!g?.began)return;drawCur();const n=now(),T=q('#gtm'),dn=q('#gdn'),pt=q('#gpt');hud.classList.remove('hurry');
const hd=q('#gdone'),sh=q('#gship'),gv=q('#gview');sh.hidden=true;hd.hidden=true;gv.hidden=true;const idle=()=>{if(!g.act)g.act=Date.now();sh.hidden=!(!g.dur&&Date.now()-g.act>30000)};if(g.mode==='fold'){const left=g.dur?g.t0+g.dur-n:Infinity;dn.textContent=g.desc;pt.textContent=g.phase==='done'?'':'Your part: '+g.parts[g.part][0];
hd.hidden=true;if(g.phase==='done'){T.textContent='';return}if(n<g.t0){E.lock(true);T.textContent='Get ready… '+Math.ceil((g.t0-n)/1000);return}
if(g.signed||g.signing){E.lock(true);T.textContent=g.signed?'Handed in – waiting for the others…':'Sign your part…';return}
if(left>0&&g.phase==='draw'){E.lock(false);T.textContent=g.dur?fmt(left):'Open end';hud.classList.toggle('hurry',left<30000);hd.hidden=false;idle();return}
T.textContent='Time is up!';if(!g.signed&&!g.signing)timeUp();return}
if(g.mode==='free'){flush();dn.textContent='Free roaming';pt.textContent=g.phase==='done'?'Finished':'No time limit';
if(g.phase==='done'){T.textContent='';return}if(n<g.t0){E.lock(true);T.textContent='Get ready… '+Math.ceil((g.t0-n)/1000);return}
if(g.signed||g.signing){E.lock(true);T.textContent=g.signed?'Handed in – waiting for the others…':'Sign your part…';return}E.lock(false);T.textContent='';hd.hidden=false;idle();return}
if(g.mode==='speed'){pt.textContent='Classic Speedpaint';dn.textContent=q('#ghat').open?'?':g.theme||'…';
if(g.phase==='done'){T.textContent='';gv.hidden=!g.view;gv.textContent=g.view==='all'?'My painting':'All paintings';return}
if(n<g.t0){E.lock(true);T.textContent='Get ready… '+Math.ceil((g.t0-n)/1000);return}
if(g.signed||g.signing){E.lock(true);T.textContent=g.signed?'Handed in – waiting for the others…':'Sign your painting…';return}
const left=g.t0+g.dur-n;if(left>0&&g.phase==='draw'){E.lock(false);T.textContent=fmt(left);hud.classList.toggle('hurry',left<30000);hd.hidden=false;return}
T.textContent='Time is up!';if(!g.signed&&!g.signing)timeUp();return}
dn.textContent='Sweepcomic';const N=g.set.panels,act=active(),mine=act===g.me;
if(g.phase==='plot'){pt.textContent=g.order[0]===g.me?'You start – pick the story':pname(g.order[0])+' is choosing the story…';T.textContent='';list();return}
if(g.phase==='done'){pt.textContent=N+' panels';T.textContent='';E.lock(true);list();return}
if(g.phase==='sign'){pt.textContent='The comic is finished';T.textContent=g.signed?'Signed – waiting for the others…':'Sign the comic';E.lock(true);list();return}
hd.hidden=true;const left=g.dur?g.t0+g.dur-n:Infinity;pt.textContent=`Panel ${g.turn+1}/${N} · `+(mine?'your turn!':pname(act)+' is drawing');
if(n<g.t0){E.lock(true);T.textContent='starts in '+Math.ceil((g.t0-n)/1000)}else if(left>0){const h=g.handed===g.turn;E.lock(!mine||g.view!=='turn'||h);T.textContent=g.dur?fmt(left):'Open end';hud.classList.toggle('hurry',mine&&left<20000);hd.hidden=!(mine&&g.view==='turn'&&!h);if(!hd.hidden)idle()}
else{T.textContent='0:00';if(mine&&!E.isLocked()){E.lock(true);if(E.drawing()){E.end();U.dirty()}}}list()}
function list(){const g=G;if(!g?.began){pls.hidden=true;return}pls.hidden=false;const n=now();let h='';
if(g.mode==='fold'){const ps=g.players.filter(p=>p.part!=null).sort((a,b)=>a.part-b.part);
h=ps.map(p=>`<div class="${p.id===g.me?'me':''}">${dot(p)}${esc(g.parts[p.part][0])}: ${pn(p)}${g.phase==='done'?` <small>– ${esc(p.desc)}</small>`:''}${p.online?'':' <small>· away</small>'}${g.phase==='sign'&&p.signed?' ✓':''}</div>`).join('')}
else if(g.mode==='speed'||g.mode==='free')h=(g.mode==='free'&&g.phase!=='done'?`<small>${g.players.filter(p=>p.online).length} of 4 · open – friends can join with the link</small>`:'')+g.players.map(p=>`<div class="${p.id===g.me?'me':''}">${pd(p)} <small>${g.phase==='done'?(Game.badge?.(p.id)||''):p.signed?'handed in ✓':'painting'}${p.online?'':' · away'}</small></div>`).join('');
else{const L=g.order.length,N=g.set.panels,cur=g.turn;h=g.order.map((id,i)=>{const p=g.players.find(x=>x.id===id),pan=[];for(let j=i;j<N;j+=L)pan.push(j+1);let st='';
if(g.phase==='plot')st=i===0?'choosing the story':'waits';else if(g.phase==='sign')st=p?.signed?'signed ✓':'signing…';else if(g.phase==='done')st='done';else{const nx=pan.map(x=>x-1).find(j=>j>=cur);
if(nx==null)st='done';else if(nx===cur)st=n<g.t0?'next':'drawing'+(g.dur?' '+fmt(g.t0+g.dur-n):'');else st=g.dur?'in '+fmt(g.t0+g.dur-n+(nx-cur-1)*(g.dur+PAUSE)+PAUSE):'waits'}
return`<div class="${id===g.me?'me ':''}${g.phase==='draw'&&id===active()?'a':''}">${p?dot(p):''}${i+1}. ${p?pn(p):'<b>?</b>'} <small>panel ${pan.join(', ')} · ${st}${p&&!p.online?' · away':''}</small></div>`}).join('')}
pls.innerHTML=h}
/* ---------- a player left a running game (not Free roaming): it stops, and what is there so far can be saved ---------- */
function abortGame(name){const g=G;if(!g||g.aborted)return;g.aborted=name;g.phase='done';U.unsign?.();for(const d of['#gpd','#ghat'])q(d).open&&q(d).close();
if(g.began){if(g.mode==='fold')reveal([]);else if(g.mode==='sweep')compose();else if(g.mode==='speed')speedShow('all')}
U.ask('Game stopped',`${name} left the game, so it was stopped. Everything drawn so far is on your canvas – save it with “Save PNG”.`,'OK',()=>{});tick();list()}
/* ---------- share your canvas: the round knob next to your name opens it as a Free roaming session – nothing is saved or cleared, you just keep drawing ---------- */
q('#nk').insertAdjacentHTML('afterend','<button id="gshare" class="knob" title="Open this canvas for friends – your drawing stays, up to 3 friends join with a link and draw on layers of their own"><svg viewBox="0 0 24 24"><circle cx="8" cy="9" r="2.6"/><circle cx="16.5" cy="9.5" r="2.1"/><path d="M3.5 18.5c.6-3 2.4-4.5 4.5-4.5s3.9 1.5 4.5 4.5M14 14.3c2.3-.4 4.3.9 5 4.2"/></svg></button>');
q('#gshare').onclick=()=>{if(!G)join(newCode('free'),true,'free',true)};
/* ---------- leaving ---------- */
function leave(silent){const g=G;if(!g)return;U.players?.([]);g.left=true;send({t:'leave'});try{g.ws?.close()}catch(e){}G=null;Lava.unlock();chatOff();for(const k in CUR)delete CUR[k];curs.innerHTML='';meCur=null;clearInterval(tk);hud.hidden=true;pls.hidden=true;gov.innerHTML='';D.gclip=null;E.lock(false);U.signed=false;U.unsign?.();
for(const d of['#gmd','#gpd','#ghat'])if(q(d).open)q(d).close();setUrl(null);ui();if(!silent)U.msg('You left the game')}
/* ---------- lobby ---------- */
const DUR=[[0,'Open end – everyone hands in'],[60,'1 min'],[120,'2 min'],[180,'3 min'],[300,'5 min'],[480,'8 min'],[600,'10 min']],TURN=[[0,'Open end – hand in when done'],[30,'30 s'],[45,'45 s'],[60,'1 min'],[90,'1.5 min'],[120,'2 min'],[180,'3 min'],[300,'5 min']];
const sel=(id,opts,val,lab,fn)=>{const o=opts.some(x=>x[0]===val)?opts:[...opts,[val,lab(val)]];return`<div class="row"><span>${id}</span><select data-k="${fn}">${o.map(([v,l])=>`<option value="${v}"${v===val?' selected':''}>${l}</option>`).join('')}</select></div>`};
const layPick=s=>`<div class="lays" role="radiogroup" aria-label="Page layout">${LAYOUTS.map((l,i)=>`<button type="button" role="radio" aria-checked="${(s.layout||0)===i}" data-lay="${i}" class="${(s.layout||0)===i?'on':''}">${thumb(i,s.panels||8,!!s.manga)}<span>${l.n}</span></button>`).join('')}</div><label class="manga"><input type="checkbox" id="gmanga"${s.manga?' checked':''}><span>Manga mode – read from right to left</span></label>`;
const tl=v=>v===0?'Open end':fmt(v??300000),SDUR=[...DUR.slice(1),[900,'15 min'],[1800,'30 min'],[2700,'45 min'],[3600,'60 min']],PICK=[['host','The host picks it'],['hat','Draw it from the hat – everybody adds one']],PUO=[[1,'On – earn ink, buy traps'],[0,'Off']];
function ui(){const g=G;q('#play').classList.toggle('on',!!g);U.players?.(g?(g.players||[]).filter(p=>p.id!==g.me&&!p.gone).map(p=>p.name):[]);q('#gshare').hidden=!!g;if(!g)return;const sw=g.mode==='sweep',sp=g.mode==='speed',s=g.set||{},hatM=sp&&s.pick==='hat',hostT=sp&&!hatM;
q('#gmt').textContent=NAME[g.mode];q('#gex').textContent=EXP[g.mode];q('#glink').value=link(g.room);q('#glb').textContent=g.host?'Invite – send this link to your friends':'Invite link – you can share it too';
const pl=g.players.map(p=>`<li>${pn(p)}<small>${[p.host?'host':'',p.id===g.me?'you':'',p.online?'':'away'].filter(Boolean).join(' · ')}</small>${p.ready?'<i class="ok">ready ✓</i>':''}${g.mode==='fold'?`<em style="color:${pcol(p.id)}">${esc(p.desc||'…')}</em>`:hatM?`<em style="color:${pcol(p.id)}">“${esc(p.desc||'…')}”</em>`:''}</li>`);while(pl.length<MAX[g.mode])pl.push('<li class="open">open seat</li>');q('#gpl').innerHTML=pl.join('');
q('#gch').hidden=sw||g.mode==='free';q('#gdesc').textContent=(hostT?g.theme:g.desc)||'…';q('#gchb').textContent=hatM?'Your theme for the hat':hostT?'Theme':'Your character';q('#gchr').hidden=hostT&&!g.host;
q('#gchs').textContent=hatM?'Everybody puts one theme into the hat. When the game starts, one is drawn – everybody sees which.':hostT&&!g.host?'The host picks the theme.':'';
const sec=x=>Math.round(x/1000);q('#gsets').innerHTML=g.mode==='free'?'<div>No time limit – everybody hands in when they are done.</div>':g.host?(sp?sel('Time',SDUR,sec(s.dur||300000),v=>fmt(v*1000),'dur')+sel('Theme',PICK,s.pick||'host',String,'pick')+sel('Power-ups',PUO,s.pu===false?0:1,String,'pu'):sw?sel('Time per panel',TURN,sec(s.turn??60000),v=>v+' s','turn')+sel('Panels',Array.from({length:13},(_,i)=>[4+i,String(4+i)]),s.panels||8,String,'panels')+layPick(s):sel('Time',DUR,sec(s.dur??300000),v=>v+' s','dur')):
`<div>${sp?`Time: <b>${tl(s.dur||300000)}</b> · Theme: <b>${hatM?'drawn from the hat':'picked by the host'}</b> · Power-ups: <b>${s.pu===false?'off':'on'}</b>`:sw?`Time per panel: <b>${tl(s.turn)}</b> · Panels: <b>${s.panels||8}</b> · Layout: <b>${LAYOUTS[s.layout||0].n}</b>${s.manga?' · <b>Manga</b> (right to left)':''}`:`Time: <b>${tl(s.dur)}</b>`}</div><small>Only the host can change this.</small>`;
/* Lava Mode for the round: the host has to find it first (Konami code in the lobby); once on there is no way back */
if(s.lava)q('#gsets').insertAdjacentHTML('beforeend','<div class="lavaon">Lava Mode is on for this round – no way back</div>');
else if(g.host&&g.lavaFound){q('#gsets').insertAdjacentHTML('beforeend','<button type="button" id="glavab">Lava Mode</button>');
q('#glavab').onclick=()=>U.ask('Are you sure?','Lava Mode for everybody in this round: no flipping, no guides, no viewer, no blur, and the tools run out for good. It cannot be switched off again for this lobby.','Enter Lava Mode',()=>{if(G===g)send({t:'set',lava:true})})}
q('#gsets').querySelectorAll('[data-lay]').forEach(b=>b.onclick=()=>send({t:'set',layout:+b.dataset.lay}));const mg=q('#gmanga');if(mg)mg.onchange=()=>send({t:'set',manga:mg.checked});
q('#gsets').querySelectorAll('select').forEach(x=>x.onchange=()=>{const k=x.dataset.k,v=k==='pick'?x.value:+x.value;send({t:'set',[k]:k==='pu'?!!v:k==='panels'||k==='pick'?v:v*1000})});
/* ready up: only with a character / a theme for the hat; the host can start when everybody is ready */
const me=g.players.find(p=>p.id===g.me),rd=q('#gready'),need=g.mode==='fold'||hatM?!!g.desc:hostT?!!g.theme:true;
rd.disabled=!me||!need||!!g.typing;rd.textContent=me?.ready?'Ready ✓':'Ready up';rd.classList.toggle('on',!me?.ready);
rd.title=me?.ready?'Click to take it back':'Press when you are happy with '+(g.mode==='fold'?'your character':hatM?'your theme':hostT?'the theme':'the settings');
const on=g.players.filter(p=>p.online),notR=on.filter(p=>!p.ready),st=q('#gstart');st.hidden=!g.host;st.disabled=on.length<2||notR.length>0;st.textContent=sw||g.mode==='free'?'Start':'Start · '+tl(sp?s.dur||300000:s.dur);
q('#gwait').hidden=false;q('#gwait').textContent=on.length<2?'Waiting for more players…':notR.length?'Waiting for: '+notR.map(p=>p.name).join(', '):g.host?'Everybody is ready!':'Everybody is ready – the host can start.';st.title=q('#gwait').textContent}
q('#play').onclick=()=>{if(!G)return q('#gmc').showModal();if(G.phase==='lobby')return dlg.showModal();if(G.phase==='done')return U.ask('Leave the game?','The finished picture stays on your canvas. You can still show or hide steps and save it.','Leave',()=>leave());
U.ask('Leave the game?','The game is still running. If you leave now, you cannot come back into it.','Leave',()=>leave())};
document.querySelectorAll('#gmc [data-duel]').forEach(b=>b.onclick=()=>{q('#gmc').close();const go=()=>{U.unsaved=false;location.href='../duel/index.html?mode='+b.dataset.duel};U.leaveCanvas(go,'You are going to Lava Duel.')});
document.querySelectorAll('#gmc .gm[data-m]').forEach(b=>b.onclick=()=>{q('#gmc').close();
join(newCode(b.dataset.m),true,b.dataset.m);U.leaveCanvas(()=>{U.unsaved=false},'You are joining a game.')});   /* the lobby opens first, then: keep your picture? */q('#gmcx').onclick=()=>q('#gmc').close();
q('#gcopy').onclick=()=>{const v=q('#glink').value;(navigator.share&&matchMedia('(pointer:coarse)').matches?navigator.share({title:'empty paper is lava – play together',url:v}):navigator.clipboard.writeText(v)).then(()=>U.msg('Link copied – send it to your friends'),()=>{q('#glink').select()})};
/* your character (Foldink), the theme (Speedpaint, host picks) or your theme for the hat */
const topic=v=>{const g=G;if(g.mode==='speed'&&g.set.pick!=='hat'){g.theme=v||themeIdea();send({t:'theme',text:g.theme})}else{g.desc=v||(g.mode==='speed'?themeIdea():roll());send({t:'desc',text:g.desc})}};
q('#groll').onclick=()=>{q('#gown').value='';topic();ui()};
let dt=0;q('#gown').oninput=()=>{G.typing=true;ui();clearTimeout(dt);dt=setTimeout(()=>{if(!G)return;const v=q('#gown').value.trim().slice(0,60);G.typing=false;if(v)topic(v);ui()},500)};
q('#gready').onclick=()=>{const me=G?.players.find(p=>p.id===G.me);send({t:'ready',on:!me?.ready})};
q('#gstart').onclick=()=>send({t:'start'});
/* hand in early – in Foldink you sign right away, in Sweepcomic the panel goes to the next player */
q('#gdone').onclick=()=>{const g=G;if(!g)return;if(g.mode==='fold')U.ask('Hand in your part?','Your part is locked and you sign it now. When everybody has handed in, the paper is unfolded.','Hand in',()=>{if(G===g&&!g.signed&&!g.signing)timeUp(true)});
else if(g.mode==='free')U.ask('Hand in your part?','Your layers are locked and you sign now. When everybody has handed in, the picture is finished.','Hand in',()=>{if(G===g&&!g.signed&&!g.signing)timeUp(true)});
else if(g.mode==='speed')U.ask('Hand in your painting?','Your painting is locked and you sign it now. When everybody has handed in, all paintings are shown.','Hand in',()=>{if(G===g&&!g.signed&&!g.signing)timeUp(true)});
else U.ask('Hand in your panel?','Your panel is locked and passed on to the next player.','Hand in',()=>{if(G!==g)return;g.handed=g.turn;E.lock(true);if(E.drawing()){E.end();U.dirty()}send({t:'done'});tick()})};
/* open end: after 30 s without drawing a small red reminder asks whether the work is finished */
hud.onpointerdown=e=>e.stopPropagation();
U.float(hud,hud,'hud');U.float(pls,pls,'players');
const touch=()=>{if(G)G.act=Date.now()};vw.addEventListener('pointerdown',touch);vw.addEventListener('pointermove',e=>{if(e.buttons)touch()});q('#gship').onclick=()=>{touch();q('#gdone').click()};
/* clearing the canvas after a game brings back the normal Quill */
U.onClear=sc=>{if(G&&(G.phase==='done'||G.view==='done')){leave(true);D.top.getContext('2d').clearRect(0,0,D.w,D.h);return}
if(G?.began&&sc.startsWith('new')){U.msg('During a game only your own drawing is cleared');return 'all'}};
U.onWiped=ls=>{const g=G;for(const f of bus)f({t:'local',k:'wipe'});if(!g?.began||g.phase!=='draw'||g.signed||g.signing)return;const st={k:'wipe',ls,id:rid()};if(g.mode==='sweep'){if(g.view==='turn')sendPanel(st);return}
g.seen.add(st.id);g.log.push({pid:g.me,s:st});send({t:'stroke',s:st})};q('#gleave').onclick=()=>leave();
const r=QS.get('game');if(r){const R=r.toUpperCase(),go=()=>join(R,!!FMODE[R],FMODE[R]);setTimeout(()=>U.named(go))}   /* only once this whole file has loaded (the chat below must exist first) */
/* ---------- the chat box: in every game – inside the lobby window, and as a small card on the canvas while you play ---------- */
const gc=document.createElement('div');gc.id='gchat';gc.hidden=true;gc.innerHTML='<div class="wt" id="gcth">Match chat <span>// Multiplayer</span><i id="gcn" hidden></i><button class="x" id="gcfold" title="Fold the chat away or open it">–</button></div><div id="gcl"></div><form id="gcf"><input id="gci" maxlength="200" placeholder="Say something…" autocomplete="off"><button class="snd">Send</button></form>';
const gcl=gc.querySelector('#gcl'),gcn=gc.querySelector('#gcn');let unread=0;
const chatTo=inLobby=>{if(inLobby)dlg.lastElementChild.before(gc);else document.getElementById('vw').append(gc);gc.classList.toggle('inl',inLobby);gc.hidden=!G;chatPut();if(inLobby)chatRead()};
const chatRead=()=>{unread=0;gcn.hidden=true};
/* wide screens: in the lobby the chat stands beside the window, exactly as tall (css reads these) */
const chatSide=()=>{if(!dlg.open)return;const r=dlg.getBoundingClientRect();gc.style.setProperty('--cx',r.right+12+'px');gc.style.setProperty('--cy',r.top+'px');gc.style.setProperty('--ch',r.height+'px');gcl.scrollTop=gcl.scrollHeight};
new ResizeObserver(chatSide).observe(dlg);addEventListener('resize',chatSide);
const sm=dlg.showModal.bind(dlg);dlg.showModal=()=>{chatTo(true);sm()};dlg.addEventListener('close',()=>chatTo(false));
/* one line per message: a round badge in the player's colour, the name as a coloured label, the time on the right, the text below */
const hm=t=>{const d=new Date(t||Date.now());return d.getHours()+':'+String(d.getMinutes()).padStart(2,'0')};
function chatAdd(L){const g=G;if(!g)return;for(const c of L){const d=document.createElement('div'),mine=c.pid===g.me,col=c.c!=null?PCOL[c.c%PCOL.length]:pcol(c.pid);d.style.setProperty('--pc',col);
if(c.sys){d.className='sys';d.innerHTML=`<i></i>${esc(c.name)} ${esc(c.text)}<time>${hm(c.at)}</time>`}
else{d.className='msg'+(mine?' me':'');d.innerHTML=`<span class="av">${esc((c.name||'?').trim().charAt(0).toUpperCase()||'?')}</span><div><p><b>${esc(c.name)}${mine?' <small>(you)</small>':''}</b><time>${hm(c.at)}</time></p><q>${esc(c.text)}</q></div>`}gcl.append(d);
if(!mine&&!c.sys&&(gc.classList.contains('shut')||gc.hidden)){unread++;gcn.textContent=unread;gcn.hidden=false}}
while(gcl.children.length>80)gcl.firstChild.remove();gcl.scrollTop=gcl.scrollHeight}
gc.querySelector('#gcf').onsubmit=e=>{e.preventDefault();const i=gc.querySelector('#gci'),t=i.value.trim();if(t&&G)send({t:'chat',text:t});i.value=''};
gc.querySelector('#gcfold').onclick=()=>{gc.classList.toggle('shut');gc.querySelector('#gcfold').textContent=gc.classList.contains('shut')?'+':'–';if(!gc.classList.contains('shut')){chatRead();gcl.scrollTop=gcl.scrollHeight}};
const chatPut=U.float(gc,gc.querySelector('#gcth'),'chat');
gc.addEventListener('keydown',e=>{if(e.key==='Escape')gc.querySelector('#gci').blur();e.stopPropagation()});
const chatOff=()=>{gc.hidden=true;gcl.innerHTML='';chatRead()};
return{lavaEgg(){const g=G;if(!g?.host||g.phase!=='lobby'||g.lavaFound||g.set.lava)return;g.lavaFound=true;ui();q('#glavab').scrollIntoView({block:'nearest'})},get:()=>G,listen:f=>bus.push(f),send,now,col:id=>pcol(id),name:id=>pname(id),badge:null,tl:()=>G?.phase==='done'&&G.build?{...G.build,who:pid=>({name:pname(pid),col:pcol(pid)})}:null,
/* for the timelapse: where everybody's brush is right now */
marks:()=>{const g=G;if(!g?.began||g.phase==='done')return[];const t=Date.now(),L=[];for(const[pid,c]of Object.entries(g.mode==='speed'?{}:CUR))if(!c.h&&t-c.at<1500)L.push({x:c.x,y:c.y,s:c.s,i:c.i,e:c.e,name:pname(pid),col:pcol(pid)});
if(meCur&&t-meCur.at<1500)L.push({...meCur,name:pname(g.me),col:pcol(g.me)});return L}}})();
