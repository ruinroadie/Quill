/* Lava Duel – the rules and the computer opponent. No drawing here: js/ui.js shows what S says */
const expand=l=>Object.entries(l).flatMap(([c,n])=>Array(n).fill(c));
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const rnd=a=>a[Math.random()*a.length|0];

let S=null,SIM=false;

/* ---------- engine ---------- */
function mkP(list,paper){return{paper,max:paper,ink:0,im:0,deck:shuffle(expand(list)),hand:[],ash:[],b:[null,null,null,null,null],sup:[null,null],turns:0,sk:0,moved:0,fat:0}}
function mkU(c){const d=C[c];return{uid:S.uid++,c,a:d.a,l:d.l,dmg:0,ba:0,bl:0,sick:1,atk:0,brand:0,keim:0,schutz:d.kw.includes('schutz')?1:0,tool:null,au:[],vers:0,stone:0,fm:0}}
function lg(s,t){S.log.push([s,t]);if(S.log.length>80)S.log.shift()}
/* what happened, for the animations: the interface (js/ui.js) reads EV after every action. The rules never wait for it */
let EV=[];function ev(t,o){if(!SIM)EV.push({t,...o})}
function fx(k,x){ev('num',{k,x})}
const sky=()=>S.sky?S.sky.c:null;
function hasKw(u,k){const d=C[u.c];return d.kw.includes(k)||!!(u.tool&&C[u.tool.c].tkw===k)||u.au.some(a=>C[a].tkw===k)}
function pz(u){let p=C[u.c].pz||0;if(u.tool)p+=C[u.tool.c].tpz||0;u.au.forEach(a=>p+=C[a].tpz||0);if(sky()==='kaelte')p++;return p}
function hasField(s,c){return S.p[s].sup.some(x=>x&&x.c===c)}
function atkV(s,u){let a=u.a+u.ba;if(u.tool)a+=C[u.tool.c].ta||0;const w=sky();if(w==='hitze'&&C[u.c].f==='glut')a++;if(w==='ascheregen')a--;if(u.c==='hirte'&&w)a+=2;if(u.c==='maske')a+=Math.min(3,Math.floor(S.p[s].ash.filter(c=>C[c].t==='char').length/3));if(u.c==='skizze'&&hasField(s,'boden'))a++;return Math.max(0,a)}
function maxL(s,u){let l=u.l+u.bl;if(u.tool)l+=C[u.tool.c].tl||0;u.au.forEach(a=>l+=C[a].tl||0);if(u.c==='skizze'&&hasField(s,'boden'))l++;return l}
const hp=(s,u)=>maxL(s,u)-u.dmg;
function find(uid){for(const s of [0,1])for(let i=0;i<5;i++){const u=S.p[s].b[i];if(u&&u.uid===uid)return{s,i,u}}return null}
function hurt(s,i,n){const u=S.p[s].b[i];if(!u||n<=0)return 0;if(u.schutz){u.schutz=0;fx('u'+u.uid,'◯');lg(s,`${C[u.c].n}: Schutzfilm fängt den Treffer ab.`);return 0}n=Math.max(0,n-pz(u));if(n<=0){fx('u'+u.uid,'◆0');return 0}u.dmg+=n;fx('u'+u.uid,'−'+n);return n}
function hitP(s,n){S.p[s].paper-=n;fx('p'+s,'−'+n)}
function heal(s,n){const P=S.p[s],o=P.paper;P.paper=Math.min(P.max,P.paper+n);if(P.paper>o)fx('p'+s,'+'+(P.paper-o))}
function draw(s,n=1){const P=S.p[s];for(let k=0;k<n;k++){if(!P.deck.length){P.fat++;hitP(s,P.fat);lg(s,`Deck leer – ${P.fat} Papier verloren.`);continue}const c=P.deck.pop();if(P.hand.length>=10){P.ash.push(c);lg(s,`Hand voll – ${C[c].n} verbrennt.`)}else P.hand.push(c)}}
function trapIdx(s,pred){if(S.cur===s)return -1;let b=-1,bu=1e9;S.p[s].sup.forEach((x,k)=>{if(x&&C[x.c].t==='trap'&&pred(x.c)&&x.uid<bu){bu=x.uid;b=k}});return b}
function spring(s,k){const P=S.p[s],c=P.sup[k].c;P.sup[k]=null;P.ash.push(c);lg(s,`Falle ausgelöst: ${C[c].n}!`);ev('trap',{s,c})}
function reap(brand){let any=1,g=0;while(any&&g++<30){any=0;for(const s of [0,1])for(let i=0;i<5;i++){const u=S.p[s].b[i];if(u&&hp(s,u)<=0){any=1;kill(s,i,brand)}}}}
function kill(s,i,brand){const P=S.p[s],u=P.b[i],d=C[u.c];P.b[i]=null;ev('die',{uid:u.uid});
 if(u.tool)P.ash.push(u.tool.c);u.au.forEach(a=>P.ash.push(a));
 lg(s,`${d.n} wird besiegt.`);
 if(brand)S.p[1-s].b.forEach(v=>{if(v&&v.c==='hund'){v.ba++;v.bl++;lg(1-s,'Kraterhund wächst (+1/+1).')}});
 if(d.token)return;
 const k=trapIdx(s,c=>c==='aschewolke');
 if(k>=0){spring(s,k);const n=mkU(u.c);n.dmg=maxL(s,n)-1;P.b[i]=n;lg(s,`${d.n} kehrt aus der Asche zurück.`);return}
 P.ash.push(u.c);
 if(u.c==='kraehe')draw(s,1);
 if(u.c==='russgeist'&&!P.b[i])P.b[i]=mkU('skizze');
 if(u.c==='geode')heal(s,2);
 if(hasField(s,'ausasche')){const o=P.b.filter(Boolean);if(o.length){const v=rnd(o);v.ba++;v.bl++;lg(s,`Aus der Asche: ${C[v.c].n} +1/+1.`)}}
}
function win(){if(S.over)return;const a=S.p[0].paper<=0,b=S.p[1].paper<=0;if(a||b){S.over=a&&b?'draw':a?'lose':'win';S.pend=null}}
function lava(s){const w=sky();if(w==='kaelte')return 0;const T=S.p[s].turns;let v=T>=5?Math.min(5,T-4):0;if(w==='hitze')v++;return v}
function freeNear(s,i){const P=S.p[s];return [0,1,2,3,4].filter(j=>!P.b[j]).sort((a,b)=>Math.abs(a-i)-Math.abs(b-i))[0]??-1}
function nbFree(s,i){const P=S.p[s];return [i+1,i-1].filter(j=>j>=0&&j<5&&!P.b[j])}
function movers(by){const r=[];for(const s of [0,1])S.p[s].b.forEach((u,i)=>{if(u&&nbFree(s,i).length&&!(s!==by&&u.au.includes('fixativ')))r.push({s,i})});return r}
function emit(s,ev){if(SIM||s!==0||!S||S.tut<0)return;const st=TUT[S.tut];if(st&&st.w===ev){S.tut++;if(TUT[S.tut]&&TUT[S.tut].w==='done'&&false)S.tut=-1}}

/* paper the lava will take if this player ends the turn now */
function lavaLoss(s){return Math.min(S.p[s].b.filter(x=>!x).length,lava(s))}

function startTurn(s){
 S.cur=s;S.rnd++;ev('turn',{s});const P=S.p[s];P.turns++;P.im=Math.min(10,P.im+1);P.ink=P.im;P.sk=0;P.moved=0;
 if(S.sky&&S.sky.o===s){S.sky.d--;if(S.sky.d<=0){lg(s,`${C[S.sky.c].n} zieht ab.`);P.ash.push(S.sky.c);S.sky=null}}
 P.b.forEach(u=>{if(!u)return;u.atk=0;u.sick=0;u.fm=0;u.stone=u.vers;u.vers=0});
 P.b.forEach((u,i)=>{if(u&&u.brand>0){const n=u.brand;u.brand--;lg(s,`${C[u.c].n} brennt.`);hurt(s,i,n)}});
 reap(true);
 P.b.forEach(u=>{if(u&&hasKw(u,'keimen')&&u.keim<3){u.keim++;u.ba++;u.bl++}});
 P.b.forEach(u=>{if(u&&u.c==='lavablume')P.ink++});
 if(sky()==='fruehling')heal(s,1);
 draw(s,1);
 reap();win();
 emit(s,'myturn');
}
function endTurn(){if(!S||S.over||S.pend)return false;const s=S.cur,P=S.p[s];
 const lv=lava(s);if(lv>0){const e=P.b.filter(x=>!x).length,n=Math.min(e,lv);if(n>0){ev('lava',{s,n});hitP(s,n);lg(s,`Die Lava frisst ${n} Papier.`)}}
 if(hasField(s,'boden'))P.b.forEach(u=>{if(u)u.dmg=Math.max(0,u.dmg-1)});
 P.b.forEach(u=>{if(u)u.stone=0});
 emit(s,'end');
 win();if(S.over)return true;
 startTurn(1-s);return true}

function play(s,k,tg){const P=S.p[s],c=P.hand[k];if(!c||S.over||S.cur!==s||S.pend)return false;const d=C[c];if(d.c>P.ink)return false;
 if(d.t==='char'){if(tg==null||tg<0||tg>4||P.b[tg])return false}
 else if(d.t==='trap'||d.t==='field'){if(tg==null||tg<0||tg>1||P.sup[tg])tg=P.sup.findIndex(x=>!x);if(tg<0)return false}
 else if(d.t==='tool'||d.t==='aura'){if(tg==null||!P.b[tg])return false}
 P.ink-=d.c;P.hand.splice(k,1);ev('play',{s,c,tg});
 const o=1-s;
 if(d.t==='char'){const u=mkU(c);P.b[tg]=u;lg(s,`spielt ${d.n}.`);
  const t=trapIdx(o,x=>x==='druck'||(x==='radier'&&d.c<=3));
  if(t>=0){const tc=S.p[o].sup[t].c;spring(o,t);
   if(tc==='radier'){u.dmg=999;reap()}
   else{P.b[tg]=null;if(P.hand.length<10)P.hand.push(c);else P.ash.push(c);lg(s,`${d.n} geht auf die Hand zurück.`)}
  }else auftritt(s,tg,u);
 }else if(d.t==='trap'){P.sup[tg]={uid:S.uid++,c};lg(s,s===0?`legt ${d.n} verdeckt.`:'legt eine verdeckte Falle.')}
 else if(d.t==='field'){P.sup[tg]={uid:S.uid++,c};lg(s,`spielt ${d.n}.`)}
 else if(d.t==='tool'){const u=P.b[tg];if(u.tool)P.ash.push(u.tool.c);u.tool={c,hb:d.hb||0};lg(s,`rüstet ${C[u.c].n} mit ${d.n} aus.`)}
 else if(d.t==='aura'){const u=P.b[tg];u.au.push(c);if(d.schutz)u.schutz=1;lg(s,`verzaubert ${C[u.c].n} mit ${d.n}.`)}
 else if(d.t==='weather'){if(S.sky)S.p[S.sky.o].ash.push(S.sky.c);S.sky={c,o:s,d:d.dur};lg(s,`ruft ${d.n}.`);
  if(c==='klar')draw(s,1);
  P.b.forEach(v=>{if(v&&v.c==='kessel')draw(s,1)});
  for(const t of [0,1])S.p[t].b.forEach(v=>{if(v&&v.c==='sturm'){const es=S.p[1-t].b.map((x,j)=>x?j:-1).filter(j=>j>=0);if(es.length){const j=rnd(es);lg(t,'Der Sturmmaler schlägt zu.');hurt(1-t,j,2)}}});
 }else if(d.t==='spell'){P.ink+=1;lg(s,'nutzt einen Funken (+1 Tinte).')}
 reap();win();emit(s,'play:'+c);return true}

function auftritt(s,i,u){const P=S.p[s];
 switch(u.c){
 case 'kartografin':draw(s,1);break;
 case 'spucker':S.pend={k:'spucker',s,uid:u.uid};break;
 case 'malerin':S.p[1-s].b.forEach(v=>{if(v)v.brand+=2});break;
 case 'kohle':if(P.b.some(v=>v&&v!==u))S.pend={k:'kohle',s,uid:u.uid};break;
 case 'koenig':{const ch=P.ash.filter(c=>C[c].t==='char').sort((a,b)=>C[b].c-C[a].c);const f=freeNear(s,i);if(ch.length&&f>=0){P.ash.splice(P.ash.indexOf(ch[0]),1);P.b[f]=mkU(ch[0]);lg(s,`Der Aschekönig holt ${C[ch[0]].n} zurück.`)}break}
 case 'mutter':P.b.forEach(v=>{if(v)v.bl+=2});break;
 case 'falter':if(movers(s).length)S.pend={k:'falter',s,uid:u.uid};break;
 case 'moos':heal(s,3);break;
 case 'gaertnerin':P.b.forEach(v=>{if(v&&v.c==='skizze'){v.a=3;v.l=3}});break;
 }}
function pendOpts(){const p=S.pend;if(!p)return[];const r=[];
 if(p.k==='spucker'){for(const s of [0,1]){S.p[s].b.forEach((u,i)=>{if(u)r.push({s,i})});r.push({s,p:1})}}
 if(p.k==='kohle')S.p[p.s].b.forEach((u,i)=>{if(u&&u.uid!==p.uid)r.push({s:p.s,i})});
 if(p.k==='falter')return movers(p.s);
 return r}
function resolve(ch){const p=S.pend;if(!p)return false;
 if(ch){const ok=pendOpts().some(o=>o.s===ch.s&&(ch.p?o.p:o.i===ch.i));if(!ok)return false}
 else if(p.k==='spucker')return false;
 S.pend=null;
 if(p.k==='spucker'){if(ch.p){hitP(ch.s,2);lg(p.s,`Lavaspucker trifft Papier (−2).`)}else{const v=S.p[ch.s].b[ch.i];lg(p.s,`Lavaspucker trifft ${C[v.c].n}.`);const r=hurt(ch.s,ch.i,2);const f=find(p.uid);if(v.c==='spiegel'&&r>0&&hp(ch.s,v)>0&&f&&f.s!==ch.s)hurt(f.s,f.i,2)}}
 if(p.k==='kohle'&&ch){const v=S.p[ch.s].b[ch.i];lg(p.s,`opfert ${C[v.c].n}.`);v.dmg=999;reap();draw(p.s,2)}
 if(p.k==='falter'&&ch){const nb=nbFree(ch.s,ch.i);const j=ch.to!=null&&nb.includes(ch.to)?ch.to:nb[0];const B=S.p[ch.s].b;B[j]=B[ch.i];B[ch.i]=null;lg(p.s,`Nebelfalter verschiebt ${C[B[j].c].n}.`)}
 reap();win();emit(p.s,'resolve');return true}

function canAtk(s,i){const u=S.p[s].b[i];return !!u&&S.cur===s&&!S.over&&!S.pend&&!u.atk&&(!u.sick||hasKw(u,'eilig'))&&!u.stone&&atkV(s,u)>0}
function targets(s,i){if(!canAtk(s,i))return[];const E=S.p[1-s],u=S.p[s].b[i],fern=hasKw(u,'fern');const cand=[];for(let j=0;j<5;j++)if(E.b[j]&&(fern||Math.abs(j-i)<=1))cand.push(j);
 const w=cand.filter(j=>hasKw(E.b[j],'wache'));if(w.length)return w.map(j=>({j}));
 const r=cand.map(j=>({j}));if(!E.b[i]&&!(sky()==='nebel'&&!fern))r.push({p:1});return r}
function hitBrand(u){return !!(C[u.c].brn||(u.tool&&C[u.tool.c].brn))}
function wear(s,u){if(u.tool&&C[u.tool.c].hb){u.tool.hb--;if(u.tool.hb<=0){S.p[s].ash.push(u.tool.c);lg(s,`${C[u.tool.c].n} ist verbraucht.`);u.tool=null}}}
function attack(s,i,t){if(!canAtk(s,i))return false;if(!targets(s,i).some(x=>t.p?x.p:x.j===t.j))return false;
 const o=1-s,P=S.p[s],E=S.p[o],u=P.b[i],na=C[u.c].n;u.atk=1;ev('atk',{uid:u.uid,s,i,j:t.p?-1:t.j});
 const k=trapIdx(o,c=>c==='feuerfalle'||(c==='dorn'&&!t.p)||(c==='spiegelbruch'&&!!t.p));
 if(k>=0){const tc=E.sup[k].c;spring(o,k);
  if(tc==='feuerfalle'){hurt(s,i,3);reap();if(P.b[i]!==u){win();emit(s,'attack');return true}}
  else if(tc==='dorn'){hurt(s,i,2);u.vers=1;reap();if(P.b[i]!==u){win();emit(s,'attack');return true}}
  else{lg(o,`${na} trifft sich selbst.`);hurt(s,i,atkV(s,u));wear(s,u);reap();win();emit(s,'attack');return true}}
 const a=atkV(s,u);
 if(t.p){hitP(o,a);lg(s,`${na} trifft das Papier (−${a}).`);wear(s,u);if(u.c==='geysir')u.fm=1;win();emit(s,'attack');return true}
 const v=E.b[t.j],va=atkV(o,v);lg(s,`${na} greift ${C[v.c].n} an.`);
 const r1=hurt(o,t.j,a),r2=hurt(s,i,va);
 if(r1>0&&hitBrand(u)&&hp(o,v)>0)v.brand+=1;
 if(v.c==='spiegel'&&r1>0&&hp(o,v)>0&&hp(s,u)>0){hurt(s,i,2);lg(o,'Spiegelritter wirft 2 Schaden zurück.')}
 if(u.c==='spiegel'&&r2>0&&hp(s,u)>0&&hp(o,v)>0){hurt(o,t.j,2);lg(s,'Spiegelritter wirft 2 Schaden zurück.')}
 wear(s,u);if(u.c==='geysir')u.fm=1;
 reap();win();emit(s,'attack');return true}
function canMove(s,i){const P=S.p[s],u=P.b[i];return !!u&&S.cur===s&&!S.pend&&!S.over&&((u.c==='geysir'&&u.fm)||(!P.moved&&P.ink>=1))&&nbFree(s,i).length>0}
function move(s,i,j){if(!canMove(s,i)||!nbFree(s,i).includes(j))return false;const P=S.p[s],u=P.b[i];if(u.c==='geysir'&&u.fm)u.fm=0;else{P.ink--;P.moved=1}P.b[j]=u;P.b[i]=null;lg(s,`verschiebt ${C[u.c].n}.`);emit(s,'move');return true}
function sketch(s,j){const P=S.p[s];if(S.cur!==s||S.over||S.pend||P.sk||P.ink<1||j==null||j<0||j>4||P.b[j])return false;P.ink--;P.sk=1;P.b[j]=mkU('skizze');lg(s,'skizziert eine Figur.');emit(s,'sketch');return true}

/* ---------- AI ---------- */
function aiTarget(s,c){const d=C[c],P=S.p[s],E=S.p[1-s],us=P.b.map((u,i)=>u?i:-1).filter(i=>i>=0);
 switch(d.t){
 case 'char':{const fr=[0,1,2,3,4].filter(i=>!P.b[i]);if(!fr.length)return false;if(c==='kohle'&&!P.b.some(u=>u&&(u.c==='skizze'||C[u.c].c<=1))&&fr.length<2)return false;
  if(d.kw.includes('wache')){let b=fr[0],bv=-1;fr.forEach(i=>{let v=0;for(let j=i-1;j<=i+1;j++){const e=E.b[j];if(e)v+=atkV(1-s,e)+(j===i?2:0)}if(v>bv){bv=v;b=i}});return b}
  const open=fr.filter(i=>!E.b[i]);return open.length?rnd(open):rnd(fr)}
 case 'trap':case 'field':{if(d.t==='field'&&hasField(s,c))return false;const k=P.sup.findIndex(x=>!x);return k<0?false:k}
 case 'tool':{let c2=us.filter(i=>!P.b[i].tool&&P.b[i].c!=='skizze');if(!c2.length)return false;
  if(d.ta)c2=c2.filter(i=>atkV(s,P.b[i])>0);if(c==='kanne')c2=c2.filter(i=>!hasKw(P.b[i],'keimen'));if(d.tkw==='fern')c2=c2.filter(i=>!hasKw(P.b[i],'fern'));if(!c2.length)return false;
  return c2.sort((a,b)=>(c==='prisma'?(hasKw(P.b[b],'wache')-hasKw(P.b[a],'wache'))*5+maxL(s,P.b[b])-maxL(s,P.b[a]):atkV(s,P.b[b])-atkV(s,P.b[a])))[0]}
 case 'aura':{const c2=us.filter(i=>!P.b[i].au.includes(c)&&P.b[i].c!=='skizze');if(!c2.length)return false;return c2.sort((a,b)=>C[P.b[b].c].c-C[P.b[a].c].c)[0]}
 case 'weather':{if(S.sky&&S.sky.o===s)return false;if(c==='kaelte'&&lava(s)===0)return false;if(c==='ascheregen'){const my=P.b.reduce((t,u)=>t+(u?1:0),0),en=E.b.reduce((t,u)=>t+(u?1:0),0);if(my>en)return false}if(c==='nebel'&&P.b.filter(Boolean).length>E.b.filter(Boolean).length)return false;return 0}
 }return false}
function aiResolve(){const p=S.pend,s=p.s,o=1-s,E=S.p[o],P=S.p[s];
 if(p.k==='spucker'){let best=null;E.b.forEach((v,j)=>{if(!v)return;const kill=!v.schutz&&2-pz(v)>=hp(o,v);if(kill){const val=C[v.c].c+atkV(o,v);if(!best||val>best.v)best={v:val,j}}});return resolve(best?{s:o,i:best.j}:{s:o,p:1})}
 if(p.k==='kohle'){const j=P.b.findIndex(v=>v&&v.uid!==p.uid&&(v.c==='skizze'||C[v.c].c<=1));return resolve(j>=0?{s,i:j}:null)}
 if(p.k==='falter'){const m=movers(s).filter(x=>x.s===o&&S.p[s].b[x.i]);return resolve(m[0]||null)}
 return resolve(null)}
function score(s,i,t){const P=S.p[s],E=S.p[1-s],u=P.b[i],a=atkV(s,u);
 if(t.p)return E.paper<=a?1000:3+a*1.2;
 const v=E.b[t.j],va=atkV(1-s,v),dt=v.schutz?0:Math.max(0,a-pz(v)),kill=dt>=hp(1-s,v),bk=u.schutz?0:Math.max(0,va-pz(u)),die=bk>=hp(s,u);
 let sc=kill?6+C[v.c].c*2+va:dt*.8+(v.schutz?1.5:0);if(die)sc-=4+C[u.c].c*2+(u.c==='skizze'?-3:0);
 if(v.c==='spiegel'&&!kill&&dt>0)sc-=3;return sc}
function aiStep(s){const P=S.p[s],weak=S.mode==='tut';if(S.over||S.cur!==s)return false;
 if(S.pend&&S.pend.s===s){aiResolve();return true}
 const fk=P.hand.indexOf('funke');
 if(fk>=0&&P.hand.some(c=>c!=='funke'&&C[c].c===P.ink+1&&aiTarget(s,c)!==false)){play(s,fk);return true}
 const opts=P.hand.map((c,k)=>({c,k})).filter(o=>o.c!=='funke'&&C[o.c].c<=P.ink&&!(weak&&C[o.c].t==='trap')).sort((x,y)=>C[y.c].c-C[x.c].c||((C[y.c].t==='char')-(C[x.c].t==='char'))||(C[y.c].kw.includes('wache')-C[x.c].kw.includes('wache'))||x.k-y.k);
 for(const o of opts){const t=aiTarget(s,o.c);if(t!==false&&play(s,o.k,t))return true}
 let best=null;for(let i=0;i<5;i++){if(!canAtk(s,i))continue;for(const t of targets(s,i)){const v=score(s,i,t)-(weak?1.5:0);if(!best||v>best.v)best={i,t,v}}}
 if(best&&best.v>0&&attack(s,best.i,best.t))return true;
 const em=[0,1,2,3,4].filter(j=>!P.b[j]);
 if(em.length&&!P.sk&&P.ink>=1&&(P.turns>=4||lava(s)>0)&&sketch(s,em[0]))return true;
 return false}

/* ---------- setup ---------- */
function newGame(mode,dk){
 const tut=mode==='tut';
 const aiDk=tut?null:rnd(Object.keys(DECKS).filter(k=>k!==dk));
 S={mode,uid:1,cur:0,rnd:0,sky:null,log:[],over:null,pend:null,tut:tut?0:-1,mull:0,dk:tut?'gd':dk,aidk:aiDk,first:0};
 S.p=[mkP(DECKS[S.dk].l,20),mkP(tut?TUTAI:DECKS[aiDk].l,tut?12:20)];
 EV=[];
 if(tut){const P=S.p[0];const take=c=>{const k=P.deck.indexOf(c);if(k>=0)P.deck.splice(k,1)};
  const hand=['kobold','wanderer','feuerfalle','klinge'],seq=['kartografin','reiter','spucker','hitze','kraterw'];
  [...hand,...seq].forEach(take);P.hand=hand;P.deck.push(...seq.slice().reverse());
  const A=S.p[1];const ah=['splitter','keim','kranich','wanderer','moos'];ah.forEach(c=>{const k=A.deck.indexOf(c);if(k>=0)A.deck.splice(k,1)});A.hand=ah;
  lg(2,'Tutorial gestartet. Du beginnst.');startTurn(0);
 }else{S.first=Math.random()<.5?0:1;draw(S.first,4);draw(1-S.first,5);S.p[1-S.first].hand.push('funke');S.mull=1;
  lg(2,S.first===0?'Münzwurf: Du beginnst.':'Münzwurf: Der Computer beginnt. Du bekommst einen Funken.')}
}
function keepHand(redraw){if(!S||!S.mull)return;if(redraw){const P=S.p[0];const f=P.hand.includes('funke');const n=P.hand.filter(c=>c!=='funke').length;P.deck.push(...P.hand.filter(c=>c!=='funke'));P.hand=[];shuffle(P.deck);draw(0,n);if(f)P.hand.push('funke');lg(0,'zieht eine neue Starthand.')}S.mull=0;startTurn(S.first)}

/* plays n games computer against computer (test) */
function simulate(n){SIM=true;const keep=S,out={games:0,w0:0,w1:0,d:0,rounds:0,maxR:0,err:null},ks=Object.keys(DECKS);
 try{for(let g=0;g<n;g++){newGame('free',ks[g%3]);S.mull=0;startTurn(S.first);let guard=0,acts=0;
  while(!S.over&&guard++<3000){if(acts>60||!aiStep(S.cur)){acts=0;endTurn()}else acts++}
  out.games++;if(S.over==='win')out.w0++;else if(S.over==='lose')out.w1++;else out.d++;const r=Math.ceil(S.rnd/2);out.rounds+=r;out.maxR=Math.max(out.maxR,r);if(!S.over)out.stuck=(out.stuck||0)+1}}
 catch(e){out.err=String(e&&e.stack||e)}SIM=false;S=keep;return out}
