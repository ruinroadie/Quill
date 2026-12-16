"use strict";
/* ================= powerups/ : Classic Speedpaint with ink, a small shop and traps for the others =================
   You earn ink by drawing: the ink meter fills with every line, long clean lines are bold strokes, using all four media
   and a minute without erasing pay extra, and at half-time everybody gets one free card. Ink buys cards in the shop;
   a hand holds three. Traps go to another player and only change how they draw or see for a few seconds –
   nobody's painting is touched. Fixative blocks the next trap, the star bounces traps back. Whoever is hit most
   gets the "Toughest artist" award in the gallery. Talks to the game only through Game.listen/send and Input.mod. */
const PowerUps=(()=>{const E=Engine,U=UI,q=s=>document.querySelector(s),esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const I=p=>`<svg viewBox="0 0 24 24">${p}</svg>`;
const CARDS={
wobble:{n:'Wobbly paper',d:'Their paper sways and turns slowly',p:4,i:I('<path d="M4 7c3-2 5 2 8 0s5-2 8 0M4 12c3-2 5 2 8 0s5-2 8 0M4 17c3-2 5 2 8 0s5-2 8 0"/>')},
zoom:{n:'Zoom chaos',d:'Their view jumps in close – they only see a small piece',p:7,i:I('<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5M8 10.5h5M10.5 8v5"/>')},
fat:{n:'Fat brush',d:'Their brush gets three times as big',p:4,i:I('<circle cx="12" cy="12" r="7" class="f"/>')},
hair:{n:'Hairline',d:'Their brush shrinks to a hair',p:4,i:I('<path d="M5 19C9 13 14 9 19 5" stroke-width=".8"/>')},
blind:{n:'Colour blind',d:'They see their painting in wrong colours',p:5,i:I('<circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 0 16z" class="f"/>')},
torch:{n:'Flashlight',d:'All dark except a small circle around their brush',p:7,i:I('<path d="M9 3h6l-1 6h-4zM10 9h4v12h-4zM5 5l2 2M19 5l-2 2M12 1v0"/>')},
rain:{n:'Rain',d:'Their fresh lines run down the paper',p:5,i:I('<path d="M8 4c-2 3-3 5-3 6.5a3 3 0 0 0 6 0C11 9 10 7 8 4zM16 10c-1.5 2.2-2.2 3.6-2.2 4.8a2.2 2.2 0 0 0 4.4 0c0-1.2-.7-2.6-2.2-4.8z"/>')},
sticky:{n:'Sticky paper',d:'Every line drags a little tail behind it',p:5,i:I('<path d="M3 15c4 0 5-7 10-7 3 0 5 2 5 4.5S16 17 14 17"/><circle cx="19.5" cy="18.5" r="1.2" class="f"/>')},
fly:{n:'Fly',d:'A fly sits down on their painting – they have to swat it',p:6,i:I('<ellipse cx="12" cy="14" rx="3" ry="5"/><ellipse cx="8" cy="8.5" rx="3.2" ry="2.2"/><ellipse cx="16" cy="8.5" rx="3.2" ry="2.2"/>')},
breath:{n:'Short breath',d:'Their lines break off after a short way',p:5,i:I('<path d="M3 12h4M10 12h4M17 12h4"/>')},
metro:{n:'Metronome',d:'They can only draw on the beat',p:6,i:I('<path d="M8 21h8L13.5 3h-3zM12 16l5-9"/>')},
spray:{n:'Fixative',d:'Blocks the next trap thrown at you',p:6,def:1,i:I('<rect x="8" y="9" width="8" height="12" rx="1.5"/><path d="M10 9V6h4v3M17 4l2.5-1M17 6h3M17 8l2.5 1"/>')},
star:{n:'Star',d:'For 15 seconds every trap bounces back to whoever threw it',p:12,def:1,i:I('<path d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6-5.4-2.9-5.4 2.9 1.1-6-4.5-4.2 6.1-.8z"/>')}};
const YOU={wobble:'Your paper sways and turns',zoom:'Your view jumps in close',fat:'Your brush is 3× bigger',hair:'Your brush shrank to a hair',blind:'You see wrong colours',torch:'Only a small circle around your brush is lit',rain:'Your fresh lines run down',sticky:'Your lines drag a tail',fly:'A fly! Tap it three times to swat it',breath:'Your lines break off after a short way',metro:'Draw only while it says DRAW'};
const TRAPS=Object.keys(CARDS).filter(k=>!CARDS[k].def),DUR={fly:25000,metro:15000},dur=k=>DUR[k]||12000;
const METER=3000,BOLD=500,CLEAN=60000,HAND=3,BEAT=900;
/* ---------- state of this game (a new game starts from nothing) ---------- */
let S=null;const st=()=>{const g=Game.get();if(!g||g.mode!=='speed'||g.set?.pu===false)return null;if(S?.g!==g)S={g,ink:0,bar:0,used:new Set(),clean:0,drew:false,hand:[],half:false,fx:{},by:{},out:[],spray:0,star:0};return S};
const live=()=>{const s=st(),g=s?.g;return s&&g.began&&g.phase==='draw'&&!g.signed&&!g.signing&&Game.now()>=g.t0?s:null};
const on=k=>{const s=live();return!!s&&s.fx[k]>Date.now()},beat=()=>Date.now()%BEAT<BEAT/2;
/* ---------- interface: one card (bottom right) with the ink, how to earn it, your cards and every effect – plus a red strip under the timer for traps on you ---------- */
const DROP='<svg viewBox="0 0 24 24" class="drop"><path d="M12 3c-3.5 5-6 8.4-6 11.2a6 6 0 0 0 12 0C18 11.4 15.5 8 12 3z"/></svg>';
q('#vw').insertAdjacentHTML('beforeend',`<div id="pu" hidden><div class="ph"><small>Ink</small><b id="puink">0</b>${DROP}<button id="pushop">Shop</button></div>
<h5>Earn ink</h5><div id="puearn"></div><h5>Your cards <small>tap one to play it</small></h5><div id="puhand"></div><div id="pufx"></div></div>
<div id="pupop" hidden></div><div id="puon"></div><div id="putoast"></div><div id="pudark" hidden></div><div id="pufly" hidden><i></i></div><div id="pubeat" hidden></div>`);
const box=q('#pu'),pop=q('#pupop');box.onpointerdown=e=>e.stopPropagation();pop.onpointerdown=e=>e.stopPropagation();
const TOOLS=['Pencil','Charcoal','Nib pen','Felt marker'];
function float(t,cls=''){const el=document.createElement('div');el.className='pf '+cls;el.innerHTML=t;q('#putoast').appendChild(el);setTimeout(()=>el.remove(),cls?3600:2200)}
/* every bit of ink you earn pops up at the ink count and in the middle */
function earn(n,why){const s=st();if(!s)return;s.ink+=n;s.last={why,at:Date.now()};float(`${DROP}<b>+${n} ink</b> ${esc(why)}`);const el=q('#puink');el.classList.remove('up');void el.offsetWidth;el.classList.add('up');draw()}
/* only rebuilt when something changed – a click must never land on a card that is being replaced */
const set=(sel,h)=>{const el=q(sel);if(el._h===h)return false;el._h=h;el.innerHTML=h;return true};
const secs=ms=>Math.max(0,Math.ceil(ms/1000))+'s',mmss=ms=>{const t=Math.max(0,Math.ceil(ms/1000));return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')};
const RES={sent:'on its way…',hit:'hit',block:'blocked by fixative',bounce:'bounced back by a star',miss:'already handed in'};
function draw(){const s=st(),g=s?.g;box.hidden=!s||!g.began||g.phase==='done'||g.phase==='lobby';if(box.hidden){pop.hidden=true;set('#puon','');return}
q('#puink').textContent=s.ink;const t=Date.now(),fl=w=>s.last&&s.last.why===w&&t-s.last.at<2500?' got':'';
const cl=s.clean?Math.min(1,(t-s.clean)/CLEAN):0,left=g.t0+g.dur/2-Game.now();
set('#puearn',`<div class="er${fl('Ink meter full')}"><span>Keep drawing – fill the meter</span><em>+3</em><div class="pm"><i style="width:${Math.min(100,s.bar/METER*100).toFixed(0)}%"></i></div></div>
<div class="er${fl('Bold stroke')}"><span>One long, clean line</span><em>+2</em></div>
<div class="er${s.all?' done':''}${fl('All four media')}"><span>Use all four media <span class="dots">${[0,1,3,2].map(i=>`<i class="${s.used.has(i)?'on':''}" title="${TOOLS[i]}"></i>`).join('')}</span></span><em>${s.all?'✓':'+6'}</em></div>
<div class="er${fl('A minute without erasing')}"><span>A minute without erasing <svg viewBox="0 0 20 20" class="ring"><circle cx="10" cy="10" r="7.5" class="bg"/><circle cx="10" cy="10" r="7.5" class="fg" style="stroke-dashoffset:${(47.1*(1-cl)).toFixed(0)}"/></svg></span><em>+3</em></div>
<div class="er${s.half?' done':''}"><span>${s.half?'Half-time card received':left>0?'Free card at half-time · '+mmss(left):'Half-time'}</span><em>${s.half?'✓':'card'}</em></div>`);
const hand=s.hand.map((k,i)=>`<button class="card${CARDS[k].def?' def':''}" data-i="${i}" title="${esc(CARDS[k].n)} – ${esc(CARDS[k].d)}">${CARDS[k].i}<small>${esc(CARDS[k].n)}</small></button>`);while(hand.length<HAND)hand.push('<span class="card none">empty</span>');if(set('#puhand',hand.join('')))q('#puhand').querySelectorAll('button').forEach(b=>b.onclick=()=>use(+b.dataset.i));
/* effects: on you (red), your protection (green), what you threw (orange) */
const on=Object.entries(s.fx).filter(([,v])=>v>t),fx=[];
for(const[k,v]of on)fx.push(`<div class="fx hit">${CARDS[k].i}<span><b>${esc(CARDS[k].n)}</b><small>${s.by[k]?'from '+esc(Game.name(s.by[k])):'on you'}</small></span><em>${secs(v-t)}</em><i style="width:${((v-t)/dur(k)*100).toFixed(0)}%"></i></div>`);
if(s.star>t)fx.push(`<div class="fx good">${CARDS.star.i}<span><b>Star</b><small>traps bounce back</small></span><em>${secs(s.star-t)}</em><i style="width:${((s.star-t)/15000*100).toFixed(0)}%"></i></div>`);
if(s.spray)fx.push(`<div class="fx good">${CARDS.spray.i}<span><b>Fixative</b><small>blocks the next trap</small></span><em>×${s.spray}</em></div>`);
s.out=s.out.filter(o=>t<o.at+(o.res==='hit'?dur(o.k):0)+5000);
for(const o of s.out)fx.push(`<div class="fx cast">${CARDS[o.k].i}<span><b>${esc(CARDS[o.k].n)} → ${esc(Game.name(o.to))}</b><small>${RES[o.res]}</small></span><em>${o.res==='hit'?secs(o.at+dur(o.k)-t):''}</em></div>`);
set('#pufx',fx.length?`<h5>Effects</h5>${fx.join('')}`:'');
set('#puon',on.map(([k,v])=>`<div class="chip">${CARDS[k].i}<b>${esc(CARDS[k].n)}</b><span>${esc(YOU[k]||'')}</span><em>${secs(v-t)}</em></div>`).join(''))}
function shop(){const s=live();if(!s)return;const row=k=>{const c=CARDS[k],can=s.ink>=c.p&&s.hand.length<HAND;return`<button class="it${c.def?' def':''}" data-k="${k}"${can?'':' disabled'} title="${esc(c.d)}"><span class="ic">${c.i}</span><b>${esc(c.n)}</b><em>${c.p} ink</em><small>${esc(c.d)}</small>${!can&&s.ink<c.p?`<u>${c.p-s.ink} more ink</u>`:''}</button>`};
pop.innerHTML=`<div class="sh"><b>Shop</b><span>// Perks &amp; traps</span><em>${DROP}${s.ink} ink</em><button class="x" id="pushx" title="Close">×</button></div>
<h4>Traps <small>– thrown at another player</small></h4><div class="grid">${TRAPS.map(row).join('')}</div><h4>Protection <small>– for you</small></h4><div class="grid">${['spray','star'].map(row).join('')}</div>
${s.hand.length>=HAND?'<small class="full">Your hand is full – play a card first.</small>':''}`;pop.dataset.m='shop';pop.hidden=false;
pop.querySelector('#pushx').onclick=()=>pop.hidden=true;
pop.querySelectorAll('.it').forEach(b=>b.onclick=()=>{const k=b.dataset.k,c=CARDS[k];if(s.ink<c.p||s.hand.length>=HAND)return;s.ink-=c.p;s.hand.push(k);float(`${c.i} Bought <b>${esc(c.n)}</b> – it is in your cards`,'me');draw();shop()})}
q('#pushop').onclick=()=>pop.hidden||pop.dataset.m!=='shop'?shop():pop.hidden=true;
/* playing a card: protection works at once, a trap needs somebody to throw it at */
function use(i){const s=live();if(!s)return;const k=s.hand[i],c=CARDS[k];
if(c.def){s.hand.splice(i,1);if(k==='spray')s.spray++;else s.star=Date.now()+15000;float(`${c.i} ${esc(c.n)} is on`,'me');draw();return}
const g=s.g,others=g.players.filter(p=>p.id!==g.me&&p.online&&!p.signed);if(!others.length)return U.msg('Nobody left to throw it at');
if(others.length===1)return fire(i,others[0].id);
pop.innerHTML=`<div class="sh"><b>${esc(c.n)}</b><span>// throw it at whom?</span><button class="x" id="pushx" title="Close">×</button></div><small class="wd">${esc(c.d)}</small>${others.map(p=>`<button class="who" data-id="${esc(p.id)}"><i style="background:${Game.col(p.id)}"></i>${esc(p.name)}</button>`).join('')}<button class="who rnd" data-id="">Somebody random</button>`;
pop.dataset.m='who';pop.hidden=false;pop.querySelector('#pushx').onclick=()=>pop.hidden=true;pop.querySelectorAll('.who').forEach(b=>b.onclick=()=>{pop.hidden=true;fire(i,b.dataset.id||others[Math.random()*others.length|0].id)})}
function fire(i,to){const s=live();if(!s||!s.hand[i])return;const k=s.hand.splice(i,1)[0];Game.send({t:'pu',k:'trap',kind:k,to});s.out.push({k,to,at:Date.now(),res:'sent'});float(`${CARDS[k].i} ${esc(CARDS[k].n)} → ${esc(Game.name(to))}`,'me');draw()}
/* ---------- what comes in ---------- */
Game.listen(m=>{if(m.t==='state'||m.t==='reveal'||m.t==='abort'){if(!live())stopAll();draw();return}if(m.t==='local'&&m.k==='wipe'){const s=live();if(s){s.clean=Date.now();s.drew=false}return}
if(m.t!=='pu')return;const s=st();if(!s)return;const me=s.g.me,c=CARDS[m.kind];if(!c)return;const who=esc(Game.name(m.from));
const mark=(k,to,res)=>{const o=[...s.out].reverse().find(o=>o.k===k&&o.to===to&&o.res==='sent');if(o){o.res=res;o.at=Date.now()}draw()};
if(m.k==='trap'&&m.to===me&&m.b)mark(m.kind,m.from,'bounce');
if(m.k==='trap'&&m.to===me){if(!live())return Game.send({t:'pu',k:'miss',kind:m.kind,to:m.from});
if(s.star>Date.now()&&!m.b){Game.send({t:'pu',k:'trap',kind:m.kind,to:m.from,b:1});float(`${CARDS.star.i} Your star bounced ${esc(c.n)} back to ${who}`,'me');return}
if(s.spray){s.spray--;Game.send({t:'pu',k:'block',kind:m.kind,to:m.from});float(`${CARDS.spray.i} Fixative blocked ${who}’s ${esc(c.n)}`,'me');draw();return}
hit(m.kind,m.from);Game.send({t:'pu',k:'hit',kind:m.kind,by:m.from});float(`${c.i} ${m.b?`${who}’s star bounced your ${esc(c.n)} back!`:`${who} threw <b>${esc(c.n)}</b> at you!`}`,'bad');return}
if(m.k==='hit'&&m.by===me)mark(m.kind,m.from,'hit');if(m.k==='block'&&m.to===me)mark(m.kind,m.from,'block');if(m.k==='miss'&&m.to===me)mark(m.kind,m.from,'miss');
if(m.k==='hit'&&m.by===me&&!m.b)float(`${c.i} Hit! ${who} got your ${esc(c.n)}`,'me');
else if(m.k==='block'&&m.to===me)float(`${CARDS.spray.i} ${who} was protected by fixative`,'me');
else if(m.k==='miss'&&m.to===me)float(`${who} has already handed in`,'me')});
/* ---------- traps on you ---------- */
const dark=q('#pudark'),flyEl=q('#pufly'),beatEl=q('#pubeat'),vw=q('#vw');let raf=0,lastPt=null,fly=null;
function hit(k,by){const s=st();s.fx[k]=Date.now()+dur(k);s.by[k]=by;if(k==='fly')fly={x:E.D.w*(.3+Math.random()*.4),y:E.D.h*(.3+Math.random()*.4),a:Math.random()*6.3,n:3,at:0};if(!raf)raf=requestAnimationFrame(frame);draw()}
vw.addEventListener('pointermove',e=>{const b=vw.getBoundingClientRect();lastPt=[e.clientX-b.left,e.clientY-b.top]});
function frame(){raf=0;const s=live();if(!s){stopAll();return}const t=Date.now(),b=vw.getBoundingClientRect(),cx=b.width/2,cy=b.height/2;let J=null;
if(on('zoom')){const fx=cx+b.width*.28*Math.sin(t/2300),fy=cy+b.height*.28*Math.sin(t/1700);J=new DOMMatrix().translate(cx,cy).scale(3).translate(-fx,-fy)}
if(on('wobble')){const w=new DOMMatrix().translate(cx,cy).rotate(7*Math.sin(t/650)).translate(-cx+18*Math.sin(t/900),-cy+10*Math.sin(t/1100));J=J?w.multiply(J):w}
if(J||View.j){View.j=J;View.apply()}
const bl=on('blind')?'invert(1) hue-rotate(140deg) saturate(4)':'';if(Studio.fx!==bl){Studio.fx=bl;Studio.sync()}
dark.hidden=!on('torch');if(!dark.hidden){const[x,y]=lastPt||[cx,cy];dark.style.background=`radial-gradient(circle at ${x}px ${y}px,transparent 0,transparent 70px,#000e 120px)`}
beatEl.hidden=!on('metro');if(!beatEl.hidden){const bt=beat();beatEl.classList.toggle('on',bt);beatEl.textContent=bt?'draw':'wait';const ph=t%BEAT;if(bt&&ph<40&&!frame.ck){frame.ck=1;tick()}if(ph>=40)frame.ck=0}
if(fly&&on('fly')){const dt=fly.at?Math.min(50,t-fly.at):0;fly.at=t;fly.a+=(Math.random()-.5)*.5;const sp=fly.fast>t?.9:.06;fly.x=Math.max(120,Math.min(E.D.w-120,fly.x+Math.cos(fly.a)*sp*dt));fly.y=Math.max(120,Math.min(E.D.h-120,fly.y+Math.sin(fly.a)*sp*dt));
const p=View.m().transformPoint({x:fly.x,y:fly.y}),sz=Math.max(110,300*View.s);flyEl.hidden=false;flyEl.style.transform=`translate(${p.x-sz/2}px,${p.y-sz/2}px) rotate(${fly.a*57.3+90}deg)`;flyEl.style.width=flyEl.style.height=sz+'px'}else{flyEl.hidden=true;if(fly&&!on('fly'))fly=null}
if(Object.values(s.fx).some(v=>v>t)||s.star>t){raf=requestAnimationFrame(frame)}else{stopAll();draw()}}
/* swatting the fly: three hits, it darts away after each */
flyEl.onpointerdown=e=>{e.stopPropagation();e.preventDefault();if(!fly)return;fly.n--;fly.a+=Math.PI*(.6+Math.random()*.8);fly.fast=Date.now()+500;if(fly.n<=0){const s=st();if(s)s.fx.fly=0;fly=null;flyEl.hidden=true;float('Got it! The fly is gone','me');draw()}};
let ac=null;function tick(){try{ac=ac||new AudioContext();const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=1500;g.gain.setValueAtTime(.15,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+.05);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+.06)}catch(e){}}
function stopAll(){if(raf)cancelAnimationFrame(raf);raf=0;if(View.j){View.j=null;View.apply()}if(Studio.fx){Studio.fx='';Studio.sync()}dark.hidden=true;flyEl.hidden=true;beatEl.hidden=true;fly=null;if(S)for(const k in S.fx)if(!live())S.fx[k]=0}
/* ---------- the pen: traps change how you draw, and every line you draw earns ink ---------- */
let cur=null;
Input.mod={begin(o,x,y,p){cur=null;const s=live();if(!s)return o;o={...o};if(on('fat'))o.size*=3;if(on('hair'))o.size=Math.max(1,o.size*.15);
cur={o,len:0,seg:0,last:[x,y,p],prev:null,pts:[[x,y,p]],bb:[x,y,x,y]};if(on('metro')&&!beat()){if(E.isLocked())return null;return{...o,defer:true}}return o},
point(x,y,p){const c=cur;if(!c)return[x,y,p];const d=Math.hypot(x-c.last[0],y-c.last[1]);c.len+=d;c.seg+=d;c.prev=c.last;c.last=[x,y,p];if(c.len-(c.pl||0)>25){c.pl=c.len;c.pts.push([x,y,p])}
c.bb=[Math.min(c.bb[0],x),Math.min(c.bb[1],y),Math.max(c.bb[2],x),Math.max(c.bb[3],y)];
if(on('metro')){if(!beat()){if(E.drawing()){E.end();U.dirty()}return null}if(!E.drawing()){if(E.begin(x,y,p,c.o)){c.seg=0;c.broke=false}return null}}
if(on('breath')){if(c.broke)return null;if(c.seg>150){E.end();c.broke=true;return null}}return[x,y,p]},
/* sticky paper: the line drags on a little past where you lifted the pen */
end(){const c=cur;if(!c||!on('sticky')||!E.drawing()||!c.prev)return;const[x,y,p]=c.last,a=Math.atan2(y-c.prev[1],x-c.prev[0]);let px=x,py=y,an=a;
for(let i=1;i<=14;i++){an+=Math.sin(i*.7)*.12;px+=Math.cos(an)*9;py+=Math.sin(an)*9;E.move(px,py,Math.max(.05,p*(1-i/14)),.4,0)}},
after(cancel){const c=cur;cur=null;const s=live();if(!c||!s||cancel)return;
/* rain: drops run down from the fresh line */
if(on('rain')&&!c.o.erase){const P=c.pts.slice().sort(()=>Math.random()-.5).slice(0,Math.min(3,1+c.pts.length/6|0));for(const[x,y,p]of P){const L=60+Math.random()*110;if(!E.begin(x,y,Math.max(.4,p),{...c.o,size:c.o.size*.7}))break;for(let j=1;j<=L/6;j++)E.move(x+Math.sin(j*.9)*1.5,y+j*6,Math.max(.1,p*(1-j*6/L*.7)),.2,0);E.end()}U.dirty()}
if(c.o.erase){s.clean=Date.now();s.drew=false;return}if(c.len<3)return;s.drew=true;s.used.add(c.o.i);
s.bar+=c.len;while(s.bar>=METER){s.bar-=METER;earn(3,'Ink meter full')}
if(c.len>=BOLD&&c.len<Math.hypot(c.bb[2]-c.bb[0],c.bb[3]-c.bb[1])*2.6)earn(2,'Bold stroke');
if(!s.all&&s.used.size>=4){s.all=true;earn(6,'All four media')}draw()}};
/* the clock: half-time card, the minute without erasing */
setInterval(()=>{const s=live();if(!s){if(S&&!box.hidden)draw();return}const g=s.g,t=Date.now();if(!s.clean)s.clean=t;
if(t-s.clean>=CLEAN){s.clean=t;if(s.drew)earn(3,'A minute without erasing');s.drew=false}
if(!s.half&&Game.now()>=g.t0+g.dur/2){s.half=true;const k=[...TRAPS,'spray'][Math.random()*(TRAPS.length+1)|0];if(s.hand.length<HAND){s.hand.push(k);float(`${CARDS[k].i} Half-time! A free card: <b>${esc(CARDS[k].n)}</b>`,'me')}else earn(5,'Half-time (hand full)')}draw()},500);
/* the award: whoever was hit most often */
Game.badge=id=>{const g=Game.get();if(!g||g.mode!=='speed'||g.phase!=='done'||g.set?.pu===false)return'';const top=Math.max(0,...g.players.map(p=>p.hits||0)),p=g.players.find(x=>x.id===id);return top>0&&p?.hits===top?`Toughest artist · hit ${top}×`:''};
return{CARDS,state:()=>S,hit}})();
