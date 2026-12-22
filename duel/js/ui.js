/* Lava Duel – everything you see and touch. The state S and the rules live in js/rules.js; render() shows S and plays the events EV one after the other.
   Playing: drag a card onto the board, drag an arrow from a figure to its target. Clicking card/figure and then the target does the same */
const $=s=>document.querySelector(s),K='lavaduel.v1',KU='quill.ui';
const ui={sel:null,info:null,hov:null,coachMin:false,ov:null};
const uq=()=>{try{return JSON.parse(localStorage.getItem(KU)||'{}')}catch(e){return{}}},setU=(k,v)=>{try{const q=uq();q[k]=v;q.ui3=1;localStorage.setItem(KU,JSON.stringify(q))}catch(e){}};
const fxOn=()=>uq().amb!==false,day=()=>document.documentElement.dataset.theme==='light';

/* ---------- symbols ---------- */
const SV={ /* factions */
 glut:'<path d="M12.6 2c.6 3.4-1 4.800-2.700 6.700C8.300 10.400 6 12.300 6 15.600A6.300 6.300 0 0 0 12.300 22c3.600 0 6-2.700 6-6.100 0-2.500-1.200-4-2-5.700-.5 1.500-1.300 2.200-2.300 2.600.7-4-.1-8.200-1.400-10.800z"/>',
 kris:'<path d="M12 1.500 18.500 9 12 22.500 5.500 9z"/><path d="M12 1.500V22.500M5.500 9h13" stroke="var(--fc)" stroke-width="1.200" fill="none"/>',
 blute:'<g><circle cx="12" cy="6.500" r="4"/><circle cx="17.300" cy="10.300" r="4"/><circle cx="15.300" cy="16.500" r="4"/><circle cx="8.700" cy="16.500" r="4"/><circle cx="6.700" cy="10.300" r="4"/></g><circle cx="12" cy="12" r="2.600" fill="var(--fc)"/>',
 dampf:'<path d="M6.500 21c-3-3.600 3-5.900 0-9.500S9.500 6 6.500 2.500M12 21c-3-3.600 3-5.900 0-9.500S15 6 12 2.500M17.500 21c-3-3.600 3-5.900 0-9.500s3-5.500 0-9" fill="none" stroke="currentColor" stroke-width="2.300" stroke-linecap="round"/>',
 russ:'<path d="M21 2.500C12 3 5.500 7.500 5.200 15.200L3 21.500l1.700.6 2-5C15 18 20.500 11.500 21 2.500z"/><path d="M7 16.500 15.500 8" stroke="var(--fc)" stroke-width="1.200" fill="none"/>',
 neu:'<path d="M6 2h8.500L19 6.500V22H6z"/><path d="M14.300 2.300v4.500h4.500" stroke="var(--fc)" stroke-width="1.200" fill="none"/>',
 /* card types */
 char:'<circle cx="12" cy="6" r="3.600"/><path d="M4.500 21.500c0-6.500 3-10 7.500-10s7.500 3.500 7.500 10z"/>',spell:'<path d="M12 1.500 14 9l7-3-4.500 6L22 15.500l-7 .3L13.500 22.500 10.500 16l-7 2.500L8 12.700 2 9l7.300.3z"/>',trap:'<path d="M1.500 12C5 6.500 8.500 5 12 5s7 1.500 10.500 7C19 17 15.500 18.500 12 18.500S5 17 1.500 12z"/><circle cx="12" cy="11.800" r="3.400" fill="var(--bg,#111)"/>',
 aura:'<circle cx="12" cy="12" r="3.200"/><ellipse cx="12" cy="12" rx="10" ry="4.600" transform="rotate(-24 12 12)" fill="none" stroke="currentColor" stroke-width="2"/>',field:'<path d="M2 18.500h20M5 14.500h14M7.500 10.500a4.500 4.500 0 0 1 9 0" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/>',tool:'<path d="M3 21.500 6 13l5.500-3L19 2.500 21.500 5 14 12.500 11 18z"/>',weather:'<path d="M7 19a4.700 4.700 0 0 1-.6-9.400 6 6 0 0 1 11.500-.9A5.200 5.200 0 0 1 17.500 19z"/>',
 /* states */
 wache:'<path d="M12 2 20.500 5v6.500c0 5-3.500 8.500-8.500 10.500-5-2-8.500-5.500-8.500-10.500V5z"/>',fern:'<path d="M4 20 19 5M12 4.500h7.500V12M4 14v6h6" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/>',eilig:'<path d="M13.500 1.500 4.500 13.500H11L9.500 22.500 19.500 10H13z"/>',panzer:'<path d="M12 2l9 5v10l-9 5-9-5V7z"/>',schutz:'<circle cx="12" cy="12" r="8.500" fill="none" stroke="currentColor" stroke-width="2.600"/><path d="M7.500 10a5 5 0 0 1 4-3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
 keimen:'<path d="M12 21.500V12" stroke="currentColor" stroke-width="2.200"/><path d="M12 12.500C12 7 7.500 5 2.500 5.500 3 10.500 6.500 13 12 12.500zM12 10c0-4.500 4-6.500 9-6-.5 4.500-3.500 7-9 6z"/>',stein:'<path d="M3 17 6 8l7-4 7 5 1.500 8-6 4H7z"/>',schlaf:'<path d="M20.500 14.500A8.500 8.500 0 1 1 9.500 3.500a7 7 0 0 0 11 11z"/>',uniq:'<path d="m12 2 3 6.500 7 .8-5.200 4.800L18.200 21 12 17.500 5.800 21l1.400-6.900L2 9.300l7-.8z"/>',
 /* interface */
 paper:'<path d="M5 2h10l4.500 4.500V22H5z" fill="#fffdf6" stroke="#2a211b" stroke-width="1.400"/><path d="M8 9h8M8 12.500h8M8 16h5" stroke="#c0472c" stroke-width="1.400"/>',ink:'<path d="M12 2c4 5.500 6.500 8.800 6.500 12.500a6.500 6.500 0 0 1-13 0C5.500 10.800 8 7.500 12 2z"/>',pen:'<path d="M3.500 20.500 5 15 16.500 3.500l4 4L9 19z"/>',menu:'<path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/>',sun:'<circle cx="12" cy="12" r="4.300"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',moon:'<path d="M20 14.500A8 8 0 0 1 9.500 4a8 8 0 1 0 10.500 10.500z"/>',fx:'<path d="M12 2l1.800 6.200L20 10l-6.200 1.800L12 18l-1.800-6.200L4 10l6.200-1.800zM19 15l.9 2.600 2.600.9-2.600.9L19 22l-.9-2.600-2.600-.9 2.600-.9z"/>',board:'<path d="M3 5h18v14H3z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M7 9h3v6H7zM14 9h3v6h-3z"/>',hand:'<path d="M4 6l7-2 4 14-7 2zM13 4h7v14h-3z"/>'};
const ic=n=>`<svg class="ic" viewBox="0 0 24 24" fill="currentColor">${SV[n]||''}</svg>`;

/* ---------- a card (full: hand, inspector · mini: on the board) ---------- */
const WIN={trap:'M',tool:'O'};
const nameCls=(n,m)=>{const l=Math.max(n.length*(m?1:.62),...n.split(/[ -]/).map(x=>x.length*(m?1:1)));return l>(m?19:15)?'s3':l>(m?14:12)?'s2':l>(m?10:9)?'s1':''};
/* chips of a figure: what is special right now */
function chips(s,u,c){const d=C[c],r=[];const a=(i,n='',k='')=>r.push(`<i class="chp ${k||i}">${ic(i)}${n===''?'':`<b>${n}</b>`}</i>`);
 if(!u){if(d.kw.includes('wache'))a('wache');if(d.kw.includes('fern'))a('fern');if(d.kw.includes('eilig'))a('eilig');if(d.pz)a('panzer',d.pz);if(d.kw.includes('schutz'))a('schutz');if(d.kw.includes('keimen'))a('keimen');return r.join('')}
 if(hasKw(u,'wache'))a('wache');if(hasKw(u,'fern'))a('fern');if(hasKw(u,'eilig')&&u.sick)a('eilig');const p=pz(u);if(p)a('panzer',p);if(u.schutz)a('schutz');if(u.brand)a('glut',u.brand,'brand');if(hasKw(u,'keimen'))a('keimen',u.keim);if(u.tool)a('tool',C[u.tool.c].hb?u.tool.hb:'');if(u.au.length)a('aura',u.au.length>1?u.au.length:'');if(u.stone||u.vers)a('stein');if(u.sick&&!hasKw(u,'eilig'))a('schlaf');return r.join('')}
function stats(c,o){const d=C[c];if(d.t!=='char')return'';let a=d.a,l=d.l,h=l;if(o.u){a=atkV(o.s,o.u);l=maxL(o.s,o.u);h=l-o.u.dmg}return`<b class="at ${a>d.a?'up':a<d.a?'dn':''}">${a}<small>ATK</small></b><b class="lp ${h<l?'hurt':''} ${l>d.l?'up':''}">${h}<small>LP</small></b>`}
const DEMO=[1,2,3,4,5],TXT={};
/* text size of a full card: lg = small type, qs = small quote, xl = no quote. Measured once per card, so a new card text always fits */
function txt(c){if(TXT[c]!=null)return TXT[c];if(!document.fonts.check('600 12px BC'))return C[c].tx.length>92?'lg':'';TXT[c]='';const m=document.createElement('div');m.style.cssText='position:absolute;left:-9999px;--w:400';document.body.append(m);for(const k of['','lg','qs','qs lg','xl','lg xl']){TXT[c]=k;m.innerHTML=cardH(c);const p=m.querySelector('.tb p').getBoundingClientRect(),f=m.querySelector('.ft').getBoundingClientRect(),s=m.querySelector('.st'),lim=Math.min(f.top,s.firstChild?s.getBoundingClientRect().top:1e9);if(p.bottom<=lim+2)break}m.remove();return TXT[c]}
function cardH(c,o={}){const d=C[c],f=FAC[d.f],m=o.mini,tl=TYS[d.t]||'Charakter';
 return`<div class="cd ${m?'mini':'full'} t-${d.t} r-${d.r} ${o.cls||''}" style="--fc:${f[1]}" data-cid="${c}" ${o.at||''}><div class="in"><div class="pic"><img src="art/${c}.webp" alt="" draggable="false" decoding="async"></div><div class="nm ${nameCls(d.n,m)}"><span>${d.n}</span></div>${m?'':`<div class="band">${ic(d.t)}<span>${tl} · ${f[0]}</span></div><div class="tb ${txt(c)}"><q>${d.lore}</q><p>${d.tx.replace(/(Auftritt|Vermächtnis|Falle|Dauer \d|Eilig|Wache|Fernkampf|Einzigartig|Keimen|Schutzfilm|Panzer \d|Brand \d|Haltbarkeit \d|Zugbeginn|Zugende)(?=[:. ,]|$)/g,'<b>$1</b>')}</p></div><div class="ft"><small>EPIL · ${String(d.nr).padStart(3,'0')}/${String(NR.length).padStart(3,'0')}</small><span class="rr">${DEMO.map(k=>`<i class="${k<=RAR[d.r][1]?'on':''}"></i>`).join('')}</span></div>`}</div><img class="fr" src="boards/f-${d.r}.webp" alt="" draggable="false"><i class="fs">${ic(d.f)}</i>${d.token||o.unit?'':`<i class="co">${d.c}</i>`}<div class="st">${stats(c,o)}</div><div class="chs">${m?chips(o.s,o.u,c):''}</div></div>`}
const backH=()=>'<div class="cd mini bk"><img class="fr" src="boards/back.webp" alt="" draggable="false"></div>';

/* ---------- what can be done now ---------- */
function tgs(){const T=new Set();if(!S||S.over||S.cur!==0||S.mull)return T;const P=S.p[0];
 if(S.pend){if(S.pend.s===0){if(S.pend.k==='falter'&&ui.sel&&ui.sel.k==='mv')nbFree(ui.sel.from.s,ui.sel.from.i).forEach(j=>T.add('f'+ui.sel.from.s+'-'+j));else pendOpts().forEach(o=>T.add(o.p?'p'+o.s:'f'+o.s+'-'+o.i))}return T}
 const sel=ui.sel;if(!sel)return T;
 if(sel.k==='hand'){const c=P.hand[sel.h];if(!c)return T;const d=C[c];if(d.c>P.ink)return T;
  if(d.t==='char')P.b.forEach((u,i)=>{if(!u)T.add('f0-'+i)});
  if(d.t==='trap'||d.t==='field')P.sup.forEach((x,k)=>{if(!x)T.add('s0-'+k)});
  if(d.t==='tool'||d.t==='aura')P.b.forEach((u,i)=>{if(u)T.add('f0-'+i)});
  if(d.t==='weather')T.add('sky')}
 if(sel.k==='sk')P.b.forEach((u,i)=>{if(!u)T.add('f0-'+i)});
 if(sel.k==='u'){targets(0,sel.i).forEach(t=>{if(t.p){T.add('p1');T.add('f1-'+sel.i)}else T.add('f1-'+t.j)});if(canMove(0,sel.i))nbFree(0,sel.i).forEach(j=>T.add('f0-'+j))}
 return T}
const noTarget=c=>['weather','spell','trap','field'].includes(C[c].t);
function playable(c){const P=S.p[0],d=C[c];if(!S||S.cur!==0||S.pend||S.over||S.mull||d.c>P.ink)return false;return d.t==='char'?P.b.some(x=>!x):d.t==='tool'||d.t==='aura'?P.b.some(Boolean):d.t==='trap'||d.t==='field'?P.sup.some(x=>!x):true}
const canSketch=()=>{const P=S.p[0];return S.cur===0&&!S.pend&&!S.over&&!S.mull&&!P.sk&&P.ink>=1&&P.b.some(x=>!x)};
function nothingLeft(){const P=S.p[0];return S.cur===0&&!S.pend&&!S.over&&!S.mull&&!P.hand.some(playable)&&![0,1,2,3,4].some(i=>targets(0,i).length)&&!canSketch()}
/* what a hit would do: shown on the target while you aim */
function forecast(i,k){const u=S.p[0].b[i],m=/^f1-(\d)$/.exec(k);if(!u)return'';const a=atkV(0,u);if(k==='p1'||(m&&!S.p[1].b[+m[1]]))return`−${a} Papier`;if(!m)return k.startsWith('f0')?'Verschieben':'';const v=S.p[1].b[+m[1]],d=v.schutz?0:Math.max(0,a-pz(v)),b=u.schutz?0:Math.max(0,atkV(1,v)-pz(u));return`−${d}${d>=hp(1,v)?' besiegt':''}<small>du ${b?'−'+b:'0'}${b>=hp(0,u)&&b?' besiegt':''}</small>`}
function hint(){if(!S||S.over||S.mull)return'';const P=S.p[0];
 if(S.pend&&S.pend.s===0){const k=S.pend.k,sk=' <button data-act="skip">Überspringen</button>';if(k==='spucker')return'<b>Lavaspucker</b> Wähle ein Ziel für 2 Schaden';if(k==='kohle')return'<b>Kohlenhändler</b> Opfere eine eigene Figur, dann ziehst du 2'+sk;if(k==='falter')return(ui.sel&&ui.sel.k==='mv'?'<b>Nebelfalter</b> Wohin? Wähle ein freies Nachbarfeld':'<b>Nebelfalter</b> Welche Figur soll ein Feld weiter?')+sk}
 if(S.cur!==0)return'';const sel=ui.sel;
 if(sel&&sel.k==='hand'){const c=P.hand[sel.h];if(!c)return'';const d=C[c];if(d.c>P.ink)return`<b>${d.n}</b> kostet ${d.c} Tinte, du hast ${P.ink}`;
  if(d.t==='char')return P.b.some(x=>!x)?'Leg die Karte auf ein freies Feld':'Alle deine Felder sind voll';
  if(d.t==='tool'||d.t==='aura')return P.b.some(Boolean)?'Leg die Karte auf eine eigene Figur':'Du brauchst zuerst eine Figur';
  if(d.t==='trap'||d.t==='field')return P.sup.some(x=>!x)?'Leg die Karte auf einen Hilfsplatz links':'Beide Hilfsplätze sind belegt';
  return 'Zieh die Karte aufs Brett <button data-act="playsel">Ausspielen</button>'}
 if(sel&&sel.k==='sk')return'Wohin mit der Skizze? Wähle ein freies Feld';
 if(sel&&sel.k==='u'){const t=targets(0,sel.i).length,m=canMove(0,sel.i);return(t?'Wähle ein rotes Ziel':'')+(t&&m?' · ':'')+(m?'freies Nachbarfeld = verschieben ('+(P.b[sel.i].c==='geysir'&&P.b[sel.i].fm?'gratis':'1 Tinte')+')':'')}
 return''}

/* ---------- places and cards on the plane ---------- */
const G=()=>GEO[Table.o];let CE=new Map();
function place(k){const g=G();let m;if(k==='sky')return g.sky;if((m=/^f(\d)-(\d)$/.exec(k)))return g.row[m[1]][m[2]];m=/^s(\d)-(\d)$/.exec(k);return g.sup[m[1]][m[2]]}
const at=(p,z=0,x='')=>`translate3d(${p[0]}px,${p[1]}px,${z}px)${x}`;
const rectOf=k=>{const e=k[0]==='p'?$(k==='p1'?'#ep':'#mp'):document.querySelector(`#places [data-k="${k}"]`);return e?e.getBoundingClientRect():null};
const mid=r=>[r.left+r.width/2,r.top+r.height/2];
function buildPlaces(){const g=G(),box=(p,c,k,x='')=>`<div class="pl ${c}" ${k?`data-k="${k}"`:''} style="left:${p[0]}px;top:${p[1]}px;width:${p[2]}px;height:${p[3]}px">${x}</div>`;let h='';
 for(const s of[1,0]){g.row[s].forEach((p,i)=>h+=box(p,'fld '+(s?'en':'me'),`f${s}-${i}`));g.sup[s].forEach((p,k)=>h+=box(p,'sup',`s${s}-${k}`,ic('trap')));h+=box(g.pile[s][0],'pile dk','',`<div class="stk" id="dk${s}"></div>`)+box(g.pile[s][1],'pile as','',`<div class="stk" id="as${s}"></div>`)}
 h+=box(g.sky,'sky','sky',ic('weather'));if(g.msg)h+=box(g.msg,'msg','','<span id="msg"></span>');
 g.seg.forEach((p,i)=>h+=box(p,'seg','',''));h+=`<div id="lava" class="pl" style="left:${g.seg[0][0]}px;top:${g.seg[0][1]}px;width:${g.seg[4][0]+g.seg[4][2]-g.seg[0][0]}px;height:${g.seg[0][3]}px"><span></span></div>`;
 $('#places').innerHTML=h;const pl=$('#plane');pl.style.width=g.W+'px';pl.style.height=g.H+'px';$('#plane .wood').src=`boards/${Table.id}-${Table.o}.webp`;Lava.mount($('#lavac'),g);$('#cards').innerHTML='';CE=new Map()}
function wanted(){const r=[];for(const s of[0,1]){S.p[s].b.forEach((u,i)=>{if(u)r.push({k:'u'+u.uid,p:`f${s}-${i}`,c:u.c,u,s,unit:1})});S.p[s].sup.forEach((x,k)=>{if(x)r.push({k:'x'+x.uid,p:`s${s}-${k}`,c:x.c,s,hid:s===1&&C[x.c].t==='trap'})})}if(S.sky)r.push({k:'w'+S.sky.c+S.sky.o,p:'sky',c:S.sky.c,s:S.sky.o,dur:S.sky.d});return r}
/* cards stay the same element as long as they lie on the table, so they can slide, strike and burn */
function syncCards(E,T){const box=$('#cards'),die=new Set(E.filter(e=>e.t==='die').map(e=>'u'+e.uid)),keep=new Set();
 for(const w of wanted()){keep.add(w.k);let e=CE.get(w.k);const p=place(w.p),neu=!e;
  if(neu){e=document.createElement('div');e.className='c3';e.innerHTML=w.hid?backH():cardH(w.c,{mini:1,unit:w.unit,u:w.u,s:w.s});e.style.setProperty('--w',p[2]);box.append(e);CE.set(w.k,e)}
  const z=ui.sel&&ui.sel.k==='u'&&w.s===0&&w.unit&&w.p==='f0-'+ui.sel.i?34:0,tr=at(p,z);if(e.dataset.tr!==tr){e.style.transform=tr;e.dataset.tr=tr}e.dataset.k=w.p;
  const u=w.u;e.className='c3 '+[w.s?'en':'me',w.unit?'unit':'',T.has(w.p)?(w.s?'tg':'tk'):'',z?'sel':'',w.unit&&w.s===0&&targets(0,+w.p[3]).length?'can':'',u&&u.sick&&!hasKw(u,'eilig')?'sick':'',u&&u.atk&&S.cur===w.s?'done':'',u&&u.stone?'stone':'',u&&u.brand?'burning':'',u&&hasKw(u,'wache')?'guard':'',C[w.c].kw.includes('uniq')&&!w.hid?'legend':''].join(' ');
  if(!w.hid){const s=stats(w.c,w),c=w.dur?`<i class="chp dur"><b>${w.dur}</b></i>`:chips(w.s,u,w.c),q=e._s||(e._s={});if(q.s!==s){e.querySelector('.st').innerHTML=s;q.s=s}if(q.c!==c){e.querySelector('.chs').innerHTML=w.unit||w.dur?c:'';q.c=c}}
  if(neu&&render.live){const mine=w.s===0;e.animate([{transform:at([p[0],p[1]+(mine?110:-110)],190,` rotateX(${mine?-26:20}deg) scale(1.24)`),opacity:0},{opacity:1,offset:.35},{transform:at(p,0)}],{duration:380,easing:'cubic-bezier(.5,0,.3,1)'}).finished.then(()=>{const r=e.getBoundingClientRect();Air.burst(...mid(r),w.unit?'ink':'spark',w.unit?22:12);e.animate([{filter:'brightness(1.5)'},{filter:'none'}],{duration:260});if(C[w.c].c>=6&&w.unit)shake(9)}).catch(()=>{})}}
 for(const[k,e]of CE)if(!keep.has(k)){CE.delete(k);if(!render.live){e.remove();continue}delete e.dataset.k;e.removeAttribute('data-k');e.classList.remove('can','tg','sel','tk');if(die.has(k)){e.classList.add('die');const r=e.getBoundingClientRect();setTimeout(()=>Air.burst(...mid(r),'ash',34),180);setTimeout(()=>e.remove(),950)}else{e.animate([{opacity:1},{opacity:0,transform:(e.dataset.tr||'')+' translateY(-30px) scale(.8)'}],{duration:300,fill:'forwards'});setTimeout(()=>e.remove(),310)}}}
function shake(n){if(!fxOn())return;$('#tilt').animate([{translate:'0 0'},{translate:`${n}px ${-n*.6}px`},{translate:`${-n*.7}px ${n*.5}px`},{translate:`${n*.4}px 0`},{translate:'0 0'}],{duration:300})}
function pop(k,x,d=0){const r=k[0]==='u'?CE.get(k)?.getBoundingClientRect()||pop.last?.[k]:rectOf(k);if(!r)return;setTimeout(()=>{const g=$('#game').getBoundingClientRect(),e=document.createElement('i'),t=/^−/.test(x)?'':/^\+/.test(x)?'g':'b';e.className='pop '+t;e.innerHTML=x==='◯'?ic('schutz'):x==='◆0'?ic('panzer'):x;e.style.left=mid(r)[0]-g.left+'px';e.style.top=mid(r)[1]-g.top+'px';$('#pops').append(e);if(!t&&k[0]==='u')Air.burst(...mid(r),'spark',14);setTimeout(()=>e.remove(),1200)},d)}

/* ---------- hand ---------- */
let HK=[],hkN=1,HE=new Map();
function syncHand(my){const H=S.p[0].hand,old=HK.slice(),nk=[];H.forEach(c=>{const i=old.findIndex(o=>o&&o.c===c);if(i>=0){nk.push(old[i]);old[i]=null}else nk.push({c,k:hkN++})});HK=nk;const box=$('#hand'),n=H.length,wide=Table.o==='l',cw=wide?172:104,av=(wide?box.offsetWidth:box.offsetWidth-14)-cw-(wide?44:0),gap=n>1?Math.min(wide?124:64,av/(n-1)):0,ang=Math.min(wide?4.6:5,26/Math.max(n,1));
 for(const[k,e]of HE)if(!nk.some(o=>o.k===k)){HE.delete(k);e.remove()}
 nk.forEach((o,i)=>{let e=HE.get(o.k);const m=i-(n-1)/2,neu=!e;if(neu){e=document.createElement('div');e.className='hc';e.innerHTML=cardH(o.c);HE.set(o.k,e)}if(box.children[i]!==e)box.insertBefore(e,box.children[i]||null);
  e.style.cssText=`--w:${cw};--x:${(m*gap).toFixed(1)}px;--y:${(m*m*(wide?3.4:2.2)*Math.min(1,gap/100+.2)).toFixed(1)}px;--r:${(m*ang).toFixed(2)}deg;z-index:${i+1}`;e.dataset.h=i;e.dataset.cid=o.c;const sel=ui.sel&&ui.sel.k==='hand'&&ui.sel.h===i;e.className='hc '+[sel?'sel':'',playable(o.c)?'ok':'no',my?'':'wait',drag&&drag.on&&drag.h===i?'gone':''].join(' ');
  if(neu&&render.live)e.animate([{transform:`translate(${wide?520:200}px,-260px) rotate(24deg) scale(.5)`,opacity:0},{}],{duration:420,delay:(syncHand.d=(syncHand.d||0)+70)-70,fill:'backwards',easing:'cubic-bezier(.2,.8,.3,1)'})});syncHand.d=0}

/* ---------- inspector ---------- */
function infoH(I){if(!S)return'<p class="ph">Starte ein Spiel im Menü.</p>';if(!I)return`<div class="big empty">${backH()}</div><p class="ph">Halte die Maus auf eine Karte, um sie hier groß zu sehen.</p>`;
 if(I.hid)return`<div class="big">${backH()}</div><p class="ph">Eine verdeckte Falle. Sie löst aus, wenn du etwas Passendes tust.</p>`;
 let c,u=null,s=0;if(I.u){const f=find(I.u);if(!f)return infoH(null);u=f.u;s=f.s;c=u.c}else c=I.c;const d=C[c],r=[],a=(i,t,x='')=>r.push(`<li class="${x}">${ic(i)}<span>${t}</span></li>`);
 if(u){if(hp(s,u)<maxL(s,u))a('char',`<b>${hp(s,u)} von ${maxL(s,u)}</b> Ausdauer übrig`);if(u.brand)a('glut',`<b>Brand ${u.brand}</b> – so viel Schaden zu Zugbeginn, dann 1 weniger`,'hot');if(u.tool)a('tool',`<b>${C[u.tool.c].n}</b> ${C[u.tool.c].tx}${C[u.tool.c].hb?` Noch ${u.tool.hb}×.`:''}`);u.au.forEach(x=>a('aura',`<b>${C[x].n}</b> ${C[x].tx}`));if(u.stone||u.vers)a('stein','<b>Versteinert</b> – setzt einen Angriff aus');if(u.sick&&!hasKw(u,'eilig'))a('schlaf','<b>Neu</b> – greift ab der nächsten Runde an');else if(u.atk)a('schlaf','Hat schon angegriffen')}
 for(const k of['wache','eilig','fern','schutz','keimen','uniq'])if(u&&k!=='uniq'&&k!=='schutz'?hasKw(u,k):k==='schutz'&&u?u.schutz:d.kw.includes(k)){const[n,t]=KW[k].split(': ');a(k,`<b>${n}</b> – ${t}`)}
 const p=u?pz(u):d.pz;if(p)a('panzer',`<b>Panzer ${p}</b> – jeder Treffer macht ${p} weniger Schaden`);
 return`<div class="big">${cardH(c,{u,s})}</div>${r.length?`<ul>${r.join('')}</ul>`:''}<p class="rn">${RAR[d.r][0]} · Rahmen und Bild ändern nichts am Spiel</p>`}
let infoS='';function showInfo(){const h=infoH(ui.hov||ui.info);if(h!==infoS){$('#info').innerHTML=h;infoS=h}}
function infoFor(k){let m=/^f(\d)-(\d)$/.exec(k);if(m){const u=S.p[+m[1]].b[+m[2]];return u?{u:u.uid}:null}m=/^s(\d)-(\d)$/.exec(k);if(m){const x=S.p[+m[1]].sup[+m[2]];return x?(C[x.c].t==='trap'&&m[1]==='1'?{hid:1}:{c:x.c}):null}return k==='sky'&&S.sky?{c:S.sky.c}:null}

/* ---------- render: play the events, then show the new state ---------- */
let busy=false,again=false,aiT=null,aiN=0;const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function render(){if(busy){again=true;return}busy=true;try{do{again=false;await step()}while(again||EV.length)}catch(e){console.error(e)}busy=false;
 if(S&&S.cur===1&&!S.over&&!S.mull&&!ui.ov&&!aiT)aiT=setTimeout(aiTick,S.pend?450:EV.length?0:620);
 if(S&&S.over&&!ui.ov&&!render.end){render.end=1;setTimeout(()=>{if(S&&S.over){ui.ov='end';drawOv()}},900)}}
async function step(){const E=EV.splice(0);drawOv();Air.enable(fxOn());if(!S){paint([]);render.live=0;return}
 const live=render.live,A=E.find(e=>e.t==='atk'),tr=E.filter(e=>e.t==='trap'),pl=E.find(e=>e.t==='play'&&e.s===1&&!['char','trap'].includes(C[e.c].t));let el=null,to=null;
 if(live&&A&&(el=CE.get('u'+A.uid))){const a=place(`f${A.s}-${A.i}`),b=A.j<0?[a[0],A.s?a[1]+a[3]*.9:a[1]-a[3]*.9]:place(`f${1-A.s}-${A.j}`),far=A.j<0?1:.62;to=at([a[0]+(b[0]-a[0])*far,a[1]+(b[1]-a[1])*far],46,` rotate(${(b[0]-a[0])*.03}deg)`);el.classList.add('hit');aim();await el.animate([{transform:el.dataset.tr},{transform:at([a[0],a[1]+(A.s?-26:26)],60),offset:.38,easing:'cubic-bezier(.7,0,1,.6)'},{transform:to}],{duration:360,fill:'forwards'}).finished}
 if(live&&pl)await reveal(pl.c,'Computer spielt',760);
 if(live)for(const t of tr)await reveal(t.c,t.s?'Falle des Computers!':'Deine Falle!',980);
 pop.last={};CE.forEach((e,k)=>pop.last[k]=e.getBoundingClientRect());
 render.live=1;paint(E);
 if(el){const e=el;e.classList.remove('hit');e.getAnimations().forEach(x=>{if(x.playState==='finished'||x.effect.getTiming().fill==='forwards')x.cancel()});if(!e.classList.contains('die'))e.animate([{transform:to},{transform:e.dataset.tr}],{duration:300,easing:'cubic-bezier(.2,.8,.3,1)'});shake(A.j<0?8:5)}
 if(live){const seen={};E.filter(e=>e.t==='num').forEach(e=>{seen[e.k]=(seen[e.k]||0)+1;pop(e.k,e.x,(seen[e.k]-1)*260);if(e.k==='p0'&&/^−/.test(e.x)){$('#game').classList.remove('ouch');void $('#game').offsetWidth;$('#game').classList.add('ouch')}});if(E.some(e=>e.t==='lava')){$('#lavac').animate([{filter:'brightness(1)'},{filter:'brightness(2)'},{filter:'brightness(1)'}],{duration:700});shake(5)}
  const tn=E.filter(e=>e.t==='turn').pop();if(tn&&!S.over){const b=$('#banner');b.className='';void b.offsetWidth;b.innerHTML=tn.s?'Computer':'Dein Zug';b.className=tn.s?'on pc':'on'}
  if(A)await wait(300)}}
async function reveal(c,t,ms){const r=$('#reveal');r.innerHTML=`<small>${t}</small>${cardH(c)}`;r.className='on';await wait(ms);r.className=''}
function pips(P){let h='';const n=Math.max(P.im,P.ink);for(let k=0;k<n;k++)h+=`<i class="${k<P.ink?(k>=P.im?'x':'on'):''}"></i>`;return h}
const set=(q,h)=>{const e=typeof q==='string'?$(q):q;if(e&&e._h!==h){e.innerHTML=h;e._h=h}};
function look(compact){const b=Object.entries(BOARDS),t=`<button class="rnd" data-act="day" title="Tag / Nacht" aria-label="Tag oder Nacht">${ic(day()?'moon':'sun')}</button>`;
 if(compact)return`<button class="rnd bsw one" data-act="board" title="Spielbrett wechseln (B): ${BOARDS[Table.id][0]}" aria-label="Spielbrett wechseln" style="--fc:${FAC[BOARDS[Table.id][1]][1]}">${ic(BOARDS[Table.id][1])}</button>${t}<button class="rnd" data-act="menu" aria-label="Menü">${ic('menu')}</button>`;
 return`<div class="lk"><span>Spielbrett <b>${BOARDS[Table.id][0]}</b></span><div class="bsw">${b.map(([k,v])=>`<button data-board="${k}" class="${k===Table.id?'on':''}" style="--fc:${FAC[v[1]][1]}" title="${v[0]}" aria-label="Spielbrett ${v[0]}">${ic(v[1])}</button>`).join('')}</div></div><div class="tw">${t}<button class="rnd ${fxOn()?'on':''}" data-act="fx" title="Effekte ${fxOn()?'aus':'an'}" aria-label="Effekte">${ic('fx')}</button></div>`}
function paint(E){document.documentElement.classList.toggle('nofx',!fxOn());set('#look',look());set('#ctl',look(1));$('#app').classList.toggle('idle',!S);
 if(!S){for(const q of['#ebar','#ehand','#turn','#mbar','#btns','#hint','#log'])set(q,'');$('#hand').innerHTML='';$('#cards').innerHTML='';CE.clear();HE.clear();HK=[];Lava.level(2);showInfo();coach();return}
 const T=tgs(),P=S.p[0],O=S.p[1],my=S.cur===0&&!S.over&&!S.mull,wide=Table.o==='l';syncCards(E,T);
 document.querySelectorAll('#places [data-k]').forEach(e=>{const k=e.dataset.k,m=/^f(\d)-(\d)$/.exec(k);e.classList.toggle('tg',T.has(k));e.classList.toggle('red',!!(ui.sel&&ui.sel.k==='u'&&k[1]==='1'));e.classList.toggle('lv',!!m&&+m[1]===S.cur&&!S.p[m[1]].b[m[2]]&&lava(S.cur)>0&&!S.over&&!S.mull)});
 const lv=lava(S.cur),fz=sky()==='kaelte';Lava.level(lv,fz);set('#lava span',lv?`Lava ${lv}`:fz?'Lava ruht':S.p[S.cur].turns<5&&!S.mull?`Lava ab Zug 5`:'');
 for(const s of[0,1]){const Q=S.p[s],n=Q.deck.length,h=Math.min(9,Math.ceil(n/4));set('#dk'+s,Array.from({length:h},(_,i)=>`<img src="boards/back.webp" alt="" style="transform:translate3d(0,${-i*(wide?1.6:.8)}px,${i*2}px)">`).join('')+`<b>${n}</b>`);const a=Q.ash[Q.ash.length-1];set('#as'+s,(a?`<div class="ashc" style="--w:${G().pile[0][0][2]}">${cardH(a,{mini:1})}</div>`:ic('glut'))+`<b>${Q.ash.length||''}</b>`)}
 const pp=s=>`<button class="pp ${T.has('p'+s)?'tg':''}" id="${s?'ep':'mp'}" data-k="p${s}" title="Papier"><svg class="ring" viewBox="0 0 64 64"><circle cx="32" cy="32" r="29"/><circle cx="32" cy="32" r="29" pathLength="100" style="stroke-dasharray:${Math.max(0,S.p[s].paper/S.p[s].max*100)} 100"/></svg>${ic('paper')}<b>${Math.max(0,S.p[s].paper)}</b></button>`;
 set('#ebar',`${pp(1)}<div class="wh"><b>Computer</b><span class="inkl">${ic('ink')}${O.ink}/${O.im}</span></div>`);
 set('#ehand',O.hand.slice(0,10).map((_,i,a)=>{const m=i-(a.length-1)/2;return`<img src="boards/back.webp" alt="" style="transform:translate(${m*(wide?30:13)}px,${-m*m*.7}px) rotate(${-m*4}deg)">`}).join('')+(wide?'':`<small>${O.hand.length}</small>`));
 set('#turn',`<b>${S.over?'Spielende':my?'Dein Zug':S.mull?'Start':'Computer'}</b><small>Runde ${Math.max(1,Math.ceil(S.rnd/2))}</small>`);
 set('#mbar',`${pp(0)}<div class="wh" id="myink"><b>Tinte ${P.ink}</b><div class="pips">${pips(P)}</div></div>`);
 const loss=my&&!S.pend?lavaLoss(0):0,nl=nothingLeft();set('#btns',`<button id="sk" class="${ui.sel&&ui.sel.k==='sk'?'on':''}" data-act="sk" ${canSketch()?'':'disabled'} title="1× pro Zug: eine 0/1-Skizze in ein leeres Feld">${ic('pen')}<span>Skizze</span><em>1</em></button><button id="endt" class="${nl?'go':''}" data-act="end" ${my&&!S.pend?'':'disabled'}><span>Zug <br>beenden</span>${loss?`<small title="Leere Felder kosten Papier">Lava −${loss}</small>`:''}</button>`);
 const last=S.log[S.log.length-1],lt=last?(last[0]===1?'<b>Computer</b> ':last[0]===0?'<b>Du</b> ':'')+last[1]:'';set('#msg',lt);let ht=hint();if(!ht&&!wide){const I=ui.info,c=I&&!I.hid?(I.u?find(I.u)?.u.c:I.c):null;ht=c&&S.cur===0?`<b>${C[c].n}</b> ${C[c].tx}`:lt;$('#hint').classList.add('soft')}else $('#hint').classList.remove('soft');set('#hint',ht?`<span>${ht}</span>`:'');
 syncHand(my);showInfo();set('#log',S.log.slice(-40).reverse().map(([s,t])=>`<div class="s${s}">${s===1?'<b>Computer</b> ':s===0?'<b>Du</b> ':''}${t}</div>`).join(''));
 coach();aim();save()}
function coach(){document.querySelectorAll('.hl').forEach(e=>e.classList.remove('hl'));const co=$('#coach'),st=S&&S.tut>=0?TUT[S.tut]:null;if(!st||S.over||ui.ov){co.className='';return}co.className='on'+(ui.coachMin?' min':'')+(/#ep|#cards|#lava/.test(st.hi||'')?' low':'');const btn=st.w==='next'?'<button class="btn pri" data-act="tnext">Weiter</button>':st.w==='done'?'<button class="btn pri" data-act="tdone">Los geht’s</button>':'';
 set(co,`<div class="h"><span>Tutorial ${S.tut+1}/${TUT.length}</span><button data-act="tmin" aria-label="Einklappen">${ui.coachMin?'▸':'▾'}</button></div><div class="bd"><div>${st.t}</div><div class="bt">${st.w!=='done'&&st.w!=='myturn'&&st.w!=='next'?'<button class="btn" data-act="tskip">Überspringen</button>':''}${btn}</div><div class="prog"><i style="width:${(S.tut+1)/TUT.length*100}%"></i></div></div>`);
 if(st.hi&&!ui.coachMin)st.hi.split(',').forEach(q=>document.querySelectorAll(q).forEach(e=>e.classList.add('hl')))}
function aiTick(){aiT=null;if(!S||S.over||S.cur!==1||S.mull||ui.ov)return;aiN++;if(aiN>60||!aiStep(1)){aiN=0;endTurn()}render()}
function save(){try{if(S&&!S.over)localStorage.setItem(K,JSON.stringify(S));else localStorage.removeItem(K)}catch(e){}}

/* ---------- the arrow of burning ink ---------- */
function aim(px,py,k){const a=$('#aim');let from=null;if(S&&!S.over){if(drag&&drag.on&&drag.u!=null)from='f0-'+drag.u;else if(ui.sel&&ui.sel.k==='u'&&k)from='f0-'+ui.sel.i}if(!from||px==null){a.innerHTML='';return}
 const r=rectOf(from);if(!r)return;const g=$('#game').getBoundingClientRect(),t=k&&rectOf(k);let[x1,y1]=mid(r),[x2,y2]=t?mid(t):[px,py];x1-=g.left;x2-=g.left;y1-=g.top+r.height*.2;y2-=g.top;const dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy)||1;if(L<20){a.innerHTML='';return}const cx=(x1+x2)/2-dy*.16,cy=(y1+y2)/2-Math.abs(dx)*.12-26,N=22,w=t?17:13,l=[],q=[];let lx=x1,ly=y1;
 for(let i=0;i<=N;i++){const s=i/N,e=s*.93,X=(1-e)*(1-e)*x1+2*(1-e)*e*cx+e*e*x2,Y=(1-e)*(1-e)*y1+2*(1-e)*e*cy+e*e*y2,n=Math.atan2(2*(1-e)*(cy-y1)+2*e*(y2-cy),2*(1-e)*(cx-x1)+2*e*(x2-cx))+Math.PI/2,b=w*(.18+.42*s)*(1+.14*Math.sin(i*2.1));l.push([X+Math.cos(n)*b,Y+Math.sin(n)*b]);q.unshift([X-Math.cos(n)*b,Y-Math.sin(n)*b]);lx=X;ly=Y}
 const an=Math.atan2(y2-cy,x2-cx),h=(d,z)=>`${(lx+Math.cos(an+d)*z).toFixed(1)} ${(ly+Math.sin(an+d)*z).toFixed(1)}`,P=[...l,...q].map(p=>p.map(v=>v.toFixed(1)).join(' ')).join('L'),mv=k&&k.startsWith('f0');
 a.innerHTML=`<defs><linearGradient id="bi" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="#17110f"/><stop offset=".45" stop-color="#2b130c"/><stop offset=".8" stop-color="${mv?'#3f8fd0':'#e2531b'}"/><stop offset="1" stop-color="${mv?'#a9dcff':'#ffc456'}"/></linearGradient></defs><g class="${mv?'mv':''}"><path class="gl" d="M${P}Z"/><path d="M${P}Z M${h(0,w*2)}L${h(2.3,w*1.75)}L${h(Math.PI,w*.35)}L${h(-2.3,w*1.75)}Z" fill="url(#bi)"/></g>`;
 const f=k&&from.startsWith('f0')?forecast(+from[3],k):'';if(f){const d=document.createElementNS('http://www.w3.org/2000/svg','foreignObject');d.setAttribute('x',Math.max(4,Math.min(g.width-164,x2-80)));d.setAttribute('y',Math.max(4,y2-(t?t.height*.5:0)-50));d.setAttribute('width',160);d.setAttribute('height',56);d.innerHTML=`<div class="fc ${mv?'mv':''}"><span>${f}</span></div>`;a.append(d)}}

/* ---------- playing ---------- */
function onKey(k){if(!S||S.over||S.mull)return;const T=tgs(),P=S.p[0];
 if(S.pend&&S.pend.s===0&&S.cur===0){
  if(S.pend.k==='falter'&&ui.sel&&ui.sel.k==='mv'){const m=/^f(\d)-(\d)$/.exec(k),f=ui.sel.from;ui.sel=null;if(m&&T.has(k))resolve({s:f.s,i:f.i,to:+m[2]});return}
  if(T.has(k)){if(k[0]==='p')resolve({s:+k[1],p:1});else{const m=/^f(\d)-(\d)$/.exec(k),ch={s:+m[1],i:+m[2]};if(S.pend.k==='falter'&&nbFree(ch.s,ch.i).length>1){ui.sel={k:'mv',from:ch};return}resolve(ch)}ui.sel=null;return}
  ui.info=infoFor(k)||ui.info;return}
 if(T.has(k)&&S.cur===0){const sel=ui.sel,m=/^([fs])(\d)-(\d)$/.exec(k);
  if(sel.k==='hand'){play(0,sel.h,m?+m[3]:null);ui.sel=null;const nu=m&&m[1]==='f'?P.b[+m[3]]:null;ui.info=nu?{u:nu.uid}:null;return}
  if(sel.k==='sk'){sketch(0,+m[3]);ui.sel=null;return}
  if(sel.k==='u'){if(k==='p1'||(m[2]==='1'&&!S.p[1].b[+m[3]]))attack(0,sel.i,{p:1});else if(m[2]==='1')attack(0,sel.i,{j:+m[3]});else move(0,sel.i,+m[3]);ui.sel=null;return}}
 const m=/^f0-(\d)$/.exec(k);
 if(m&&P.b[+m[1]]&&S.cur===0){const i=+m[1];ui.info={u:P.b[i].uid};if(ui.sel&&ui.sel.k==='u'&&ui.sel.i===i){ui.sel=null;return}ui.sel=targets(0,i).length||canMove(0,i)?{k:'u',i}:null;return}
 ui.sel=null;ui.info=infoFor(k)}
const free=()=>S&&!S.over&&!S.mull&&!busy&&!ui.ov;
/* pressing on a card starts a drag once the pointer has moved a little; a short press stays a click, a long press on touch shows the card big */
let drag=null,noClick=0;
const under=(x,y)=>{const T=tgs();for(const e of document.elementsFromPoint(x,y)){const k=e.closest&&e.closest('[data-k]')?.dataset.k;if(k&&T.has(k))return k}let b=null,bd=Table.o==='l'?95:56;T.forEach(k=>{const r=rectOf(k);if(!r)return;const[mx,my]=mid(r),d=Math.hypot(mx-x,(my-y)*.8);if(d<bd){bd=d;b=k}});return b};
document.addEventListener('pointerdown',e=>{if(e.button)return;const h=e.target.closest('.hc'),c=e.target.closest('.c3');$('#peek').className='';if(!S||ui.ov||(!h&&!c))return;const I=h?{c:HK[+h.dataset.h]?.c}:infoFor(c.dataset.k||'');
 const lp=e.pointerType!=='mouse'&&I&&setTimeout(()=>{if(drag&&!drag.on){drag=null;noClick=performance.now()+4e3;const p=$('#peek');p.innerHTML=I.hid?backH():cardH(I.u?find(I.u).u.c:I.c,I.u?{u:find(I.u).u,s:find(I.u).s}:{})+`<ul>${/<ul>(.*)<\/ul>/s.exec(infoH(I))?.[1]||''}</ul>`;p.className='on'}},380);
 drag={x:e.clientX,y:e.clientY,id:e.pointerId,lp,el:h||c,h:h?+h.dataset.h:null,u:c&&/^f0-/.test(c.dataset.k||'')?+c.dataset.k[3]:null,touch:e.pointerType!=='mouse'}});
document.addEventListener('pointermove',e=>{const d=drag;if(!d){if(ui.sel&&ui.sel.k==='u'&&free()){const k=under(e.clientX,e.clientY);aim(e.clientX,e.clientY,k)}return}
 if(!d.on){if(Math.hypot(e.clientX-d.x,e.clientY-d.y)<9)return;clearTimeout(d.lp);if(!free()||S.cur!==0||S.pend){drag=null;return}
  if(d.h!=null){const c=S.p[0].hand[d.h];if(!c||!playable(c)){d.el.animate([{translate:'0'},{translate:'-7px'},{translate:'7px'},{translate:'0'}],{duration:200});drag=null;ui.sel={k:'hand',h:d.h};ui.info={c};noClick=performance.now()+400;render();return}ui.sel={k:'hand',h:d.h};ui.info={c};const g=document.createElement('div');g.className='ghost';g.innerHTML=cardH(c);document.body.append(g);d.g=g;d.rx=0}
  else if(d.u!=null&&(targets(0,d.u).length||canMove(0,d.u))){ui.sel={k:'u',i:d.u};ui.info={u:S.p[0].b[d.u].uid}}else{drag=null;return}
  d.on=1;document.body.classList.add('dragging');paint([])}
 const k=under(e.clientX,e.clientY);if(d.g){const vx=e.clientX-(d.px??e.clientX);d.rx=d.rx*.8+Math.max(-26,Math.min(26,vx*2.2))*.2;d.g.style.transform=`translate(${e.clientX}px,${e.clientY-(d.touch?40:0)}px) perspective(600px) rotateY(${d.rx.toFixed(1)}deg) rotateX(12deg) scale(${k?.82:1})`}d.px=e.clientX;
 if(d.k!==k){document.querySelectorAll('.over').forEach(x=>x.classList.remove('over'));if(k){document.querySelectorAll(`[data-k="${k}"]`).forEach(x=>x.classList.add('over'))}d.k=k}if(d.u!=null)aim(e.clientX,e.clientY,k)});
function drop(e,cancel){const d=drag;if(!d)return;clearTimeout(d.lp);drag=null;if(!d.on)return;noClick=performance.now()+350;document.body.classList.remove('dragging');document.querySelectorAll('.over').forEach(x=>x.classList.remove('over'));d.g?.remove();aim();if(cancel){ui.sel=null;render();return}
 let k=under(e.clientX,e.clientY);if(d.h!=null){const c=S.p[0].hand[d.h],hr=$('#hand').getBoundingClientRect();if(!k&&c&&noTarget(c)&&e.clientY<hr.top+hr.height*.25){play(0,d.h,null);ui.sel=null;ui.info=null}else if(k)onKey(k);else ui.sel=null}else if(k)onKey(k);else ui.sel=null;render()}
document.addEventListener('pointerup',e=>drop(e));document.addEventListener('pointercancel',e=>drop(e,1));
document.addEventListener('pointerover',e=>{if(e.pointerType!=='mouse'||!S||drag)return;const h=e.target.closest('.hc'),c=e.target.closest('.c3,[data-k]');const I=h?{c:HK[+h.dataset.h]?.c}:c&&c.dataset.k?infoFor(c.dataset.k):null;if(I||ui.hov){ui.hov=I;showInfo()}});
function endMine(){if(free()&&S.cur===0&&!S.pend){ui.sel=null;ui.info=null;endTurn()}}
function setBoard(b){b?Table.set(b):Table.next();setTimeout(()=>paint([]),60)}
document.addEventListener('click',e=>{if(performance.now()<noClick){noClick=0;return}const a=e.target.closest('[data-act],[data-deck],[data-board],[data-h],[data-k]');if(!a){if(ui.sel&&e.target.closest('#game')){ui.sel=null;render()}return}
 if(a.dataset.board){setBoard(a.dataset.board);return}
 if(a.dataset.deck){start1('free',a.dataset.deck);return}
 const act=a.dataset.act;
 if(act){switch(act){
  case 'menu':ui.ov='menu';break;case 'rules':ui.back=ui.ov;ui.ov='rules';break;case 'close':ui.ov=null;break;
  case 'tut':start1('tut');return;case 'free':ui.ov='decks';break;case 'again':start1('free',S.dk);return;
  case 'keep':ui.ov=null;keepHand(false);break;case 'redraw':ui.ov=null;keepHand(true);break;
  case 'fx':setU('amb',!fxOn());break;
  case 'day':{const v=day()?'dark':'light';setU('theme',v);document.documentElement.dataset.theme=v;break}
  case 'board':setBoard();return;
  case 'end':endMine();break;
  case 'sk':if(!free())return;ui.sel=ui.sel&&ui.sel.k==='sk'?null:{k:'sk'};break;
  case 'skip':if(!free())return;if(S.pend&&S.pend.s===0)resolve(null);ui.sel=null;break;
  case 'playsel':if(free()&&ui.sel&&ui.sel.k==='hand'){play(0,ui.sel.h,null);ui.sel=null;ui.info=null}break;
  case 'tnext':case 'tskip':if(S.tut>=0)S.tut++;if(S.tut>=TUT.length)S.tut=-1;break;
  case 'tdone':S.tut=-1;break;case 'tmin':ui.coachMin=!ui.coachMin;break}
  render();return}
 if(!free())return;
 if(a.dataset.h!=null){const k=+a.dataset.h,c=S.p[0].hand[k];ui.info={c};if(!S.pend)ui.sel=ui.sel&&ui.sel.k==='hand'&&ui.sel.h===k?null:{k:'hand',h:k};render();return}
 onKey(a.dataset.k);render()});
document.addEventListener('contextmenu',e=>{if(e.target.closest('#game')){e.preventDefault();if(ui.sel){ui.sel=null;render()}}});
document.addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||e.repeat)return;const k=e.key.toLowerCase();if(k==='escape'){if(ui.ov&&S&&!S.mull&&!S.over)ui.ov=null;else ui.sel=null;render()}else if(k==='b')setBoard();else if(k==='e'){endMine();render()}else if(k==='s'&&free()&&canSketch()){ui.sel={k:'sk'};render()}});
addEventListener('storage',e=>{if(e.key===KU){document.documentElement.dataset.theme=uq().theme==='light'?'light':'dark';render()}});

/* ---------- menus ---------- */
function start1(mode,dk){clearTimeout(aiT);aiT=null;aiN=0;render.end=0;render.live=0;ui.sel=ui.info=ui.hov=null;ui.coachMin=false;newGame(mode,dk);EV=[];ui.ov=mode==='tut'?null:'mull';render()}
let ovS='';
function drawOv(){const o=$('#ov'),m=ui.ov;let h='';const pan=(x,c='')=>`<div class="pan ${c}">${x}</div>`,tile=(act,art,t,s,x='')=>`<button class="tile ${x}" data-act="${act}"><img src="art/${art}.webp" alt=""><span><b>${t}</b><small>${s}</small></span></button>`;
 if(m==='menu'){const on=S&&!S.over&&!S.mull;h=pan(`<h2>Lava <em>Duel</em></h2><p class="sub">Leeres Papier ist Lava. Halte deine Felder voll und verbrenne das Papier des Gegners.</p><div class="tiles">${on?tile('close','kranich','Weiterspielen',`${S.mode==='tut'?'Tutorial':'Gegen den Computer'} · Runde ${Math.max(1,Math.ceil(S.rnd/2))}`,'pri'):''}${tile('tut','wanderer','Tutorial','Lerne das Spiel Schritt für Schritt',on?'':'pri')}${tile('free','kraterw','Gegen den Computer','Wähle ein Deck und leg los')}${tile('rules','kartografin','Kurzregeln','Alles Wichtige auf einer Seite')}</div><div class="row2"><a class="btn" href="../paint/index.html">← Paint</a><a class="btn" href="../social/hub.html">Hub</a></div>`,'wide')}
 else if(m==='decks'){const top={gd:['kobold','malerin','sturm'],kb:['splitter','mutter','gaertnerin'],rn:['kraehe','koenig','kraterw']};h=pan(`<h2>Wähle dein Deck</h2><p class="sub">Je 40 Karten. Der Computer bekommt eins der anderen Decks.</p><div class="decks">${Object.entries(DECKS).map(([k,d])=>`<button class="dk" data-deck="${k}"><div class="fan">${top[k].map(c=>cardH(c)).join('')}</div><b>${d.f.map(f=>`<i style="--fc:${FAC[f][1]}">${ic(f)}</i>`).join('')}${d.n}</b><small>${d.d}</small></button>`).join('')}</div><div class="row2"><button class="btn" data-act="menu">Zurück</button></div>`,'wide')}
 else if(m==='rules')h=pan(`<h2>Kurzregeln</h2>${RULES}<div class="row2"><button class="btn pri" data-act="${S&&!S.over&&!S.mull?'close':'menu'}">${S&&!S.over&&!S.mull?'Zurück zum Spiel':'Zurück'}</button></div>`);
 else if(m==='mull'&&S)h=pan(`<h2>Deine Starthand</h2><p class="sub">${S.first===0?'Du beginnst.':'Der Computer beginnt. Dafür hast du eine Karte mehr und einen <b>Funken</b>.'} Dein Gegner spielt <b>${DECKS[S.aidk].n}</b>.</p><div class="mrow">${S.p[0].hand.map(c=>cardH(c)).join('')}</div><div class="row2"><button class="btn pri" data-act="keep">Behalten</button><button class="btn" data-act="redraw">Neu ziehen (1×)</button></div>`,'wide cen');
 else if(m==='end'&&S){const r=S.over,tut=S.mode==='tut';h=pan(`<div class="fin ${r}">${ic(r==='win'?'uniq':r==='lose'?'glut':'neu')}</div><h2>${r==='win'?'Gewonnen!':r==='lose'?'Verbrannt':'Unentschieden'}</h2><p class="sub">${r==='win'?(tut?'Tutorial geschafft. Bereit für ein echtes Spiel?':'Das Papier des Computers ist verbrannt.'):r==='lose'?'Dein Papier ist aufgebraucht. Nochmal?':'Beide Papiere sind gleichzeitig verbrannt.'} ${Math.max(1,Math.ceil(S.rnd/2))} Runden.</p><div class="row2">${tut?'<button class="btn pri" data-act="free">Gegen den Computer</button><button class="btn" data-act="tut">Tutorial nochmal</button>':'<button class="btn pri" data-act="again">Nochmal</button><button class="btn" data-act="free">Anderes Deck</button>'}<button class="btn" data-act="close">Brett ansehen</button></div>`,'cen')}
 if(h===ovS)return;ovS=h;o.innerHTML=h;o.className=h?'on':''}

/* ---------- size: the whole table scales as one, so no board ever changes a distance ---------- */
function fit(){const g=$('#game').getBoundingClientRect(),port=g.width<g.height*.86,W=port?404:1236,H=port?664:880,k=Math.min(g.width/W,g.height/H),st=$('#stage'),o=port?'p':'l';st.dataset.o=o;document.documentElement.dataset.o=o;st.style.width=g.width/k+'px';st.style.height=g.height/k+'px';st.style.transform=`scale(${k})`;st.style.setProperty('--ex',Math.max(0,g.height/k-H)+'px');
 if(Table.o!==o||!$('#places').children.length){Table.o=o;buildPlaces();render.live=0}Air.size();if(S)paint([]);render.live=S?1:0}

window.__duel={get S(){return S},C,DECKS,newGame,keepHand,play,attack,endTurn,aiStep,resolve,sketch,move,targets,render,ui,sim:simulate,get busy(){return busy}};
Table.load();try{const x=JSON.parse(localStorage.getItem(K)||'null');if(x&&x.p&&!x.over)S=x}catch(e){}
{const m=new URLSearchParams(location.search).get('mode');ui.ov=S&&S.mull?'mull':'menu';if(m)history.replaceState(null,'',location.pathname);Air.mount($('#airc'));fit();if(m==='tut')start1('tut');else if(m==='free'){ui.ov=S&&!S.over&&S.mode==='free'?(S.mull?'mull':null):'decks';render()}else render()}
document.fonts.load('600 12px BC').then(()=>document.fonts.ready).then(()=>{for(const k in TXT)delete TXT[k];HE.forEach(e=>e.remove());HE.clear();HK=[];infoS='';ovS='';const l=render.live;render.live=0;if(S)paint([]);render.live=l;drawOv();showInfo()});
addEventListener('resize',()=>{clearTimeout(fit.t);fit.t=setTimeout(fit,60)});
