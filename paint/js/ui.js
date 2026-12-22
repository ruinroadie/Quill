"use strict";
/* ================= ui/ : themeable English interface – rail, panel, color wheel, layers, settings ================= */
const UI=(()=>{const E=Engine,D=E.D,U={tool:'draw'};let dr=0;
const FL=[],KEY='quill.ui',Q={panel:false,rail:true,lefty:false,theme:'dark',grid:true,amb:false,cm:0,secs:{},cmode:'HSB'};
try{Object.assign(Q,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}Q.rail=true;Q.lefty=false;   /* the size & opacity bar is always there; the left-handed layout is gone */
/* the slim floating interface (Dec. 2026): layers start folded away, no glow – once */
if(!Q.ui2){Q.ui2=1;Q.panel=false}
if(!Q.ui3){Q.ui3=1;Q.amb=true}   /* the red lava lamp glows from the start */
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(Q))}catch(e){}};
const _h2r=(h,s,v)=>{s/=100;v/=100;const f=n=>{const k=(n+h/60)%6;return Math.round(255*(v-v*s*Math.max(0,Math.min(k,4-k,1))))};return[f(5),f(3),f(1)]};
const msg=t=>{$('#st').textContent=t;clearTimeout(msg.t);msg.t=setTimeout(()=>$('#st').textContent='',2500)};
/* full: draw the whole picture again; while painting only the area the brush touched (see Engine.renderPart) */
let full=true;const frame=()=>dr||(dr=requestAnimationFrame(()=>{dr=0;if(full){full=false;E.render(dx)}else E.renderPart(dx);Studio.paint();U.ambDirty?.()}));
const dirty=U.dirty=()=>{full=true;frame()};U.dirtyStroke=frame;
/* the pen moved: draw the touched area right away, in the same screen frame – waiting for the next frame would show the line one frame late (iPad/Safari report the pen once per frame) */
U.strokeNow=()=>{if(full)return frame();E.renderPart(dx);Studio.paint()};
function sl(label,min,max,fn,cls=''){const r=document.createElement('div');r.className='row '+cls;r.innerHTML=`<span>${label}</span><input type="range" min="${min}" max="${max}"><output></output>`;const i=r.children[1],o=r.children[2];i.oninput=()=>fn(+i.value);r.inp=i;r.set=v=>{i.value=v;o.textContent=Math.round(v)};return r}
/* horizontal shimmer slider – absolute position, optional curve for finer control at small values, step, double-click resets */
function hslider(el,{label,min,max,curve=1,step=1,def,get,set,fmt}){el.innerHTML=`<h4>${label}</h4><output></output><div class="tr"><div class="fl"></div><div class="th"></div></div>`;
const tr=el.querySelector('.tr'),fl=el.querySelector('.fl'),th=el.querySelector('.th'),out=el.querySelector('output');let drag=false;
const q=v=>+(Math.round(cl(v,min,max)/step)*step).toFixed(3),pos=()=>Math.pow((get()-min)/(max-min),1/curve);
const upd=()=>{const t=pos()*100;fl.style.width=t+'%';th.style.left=t+'%';out.textContent=fmt(get())};
const mv=e=>{const r=tr.getBoundingClientRect(),t=cl((e.clientX-r.left)/r.width,0,1);set(q(min+(max-min)*Math.pow(t,curve)));upd()};
tr.onpointerdown=e=>{drag=true;tr.setPointerCapture(e.pointerId);mv(e)};tr.onpointermove=e=>{if(drag)mv(e)};tr.onpointerup=tr.onpointercancel=()=>drag=false;
if(def!=null)el.ondblclick=()=>{set(def);upd()};
el.addEventListener('wheel',e=>{e.preventDefault();const t=pos()+(e.deltaY<0||e.deltaX>0?.03:-.03);set(q(min+(max-min)*Math.pow(cl(t,0,1),curve)));upd()},{passive:false});
return{upd}}
/* stages: sketch (pencil, the only thing that can be erased) → shade (charcoal) → ink (nib pen). Each stage draws on its own fixed layer. */
const ST=E.STAGES,si=()=>D.layers.indexOf(D.act)-1,bi=()=>ST[si()].bi;
const BS=E.BR.map(b=>({size:b.sz,op:100,flow:Math.round((b.fl||1)*100)})),ES={size:40,op:100,flow:100};
const isEr=()=>U.tool==='erase',cs=()=>isEr()?ES:BS[bi()];
const vsz=hslider($('#vsz'),{label:'Size',min:1,max:300,curve:2.2,get:()=>cs().size,set:v=>{cs().size=v;U.ring?.()},fmt:v=>v+' px'});
const vop=hslider($('#vop'),{label:'Opacity',min:1,max:100,get:()=>cs().op,set:v=>cs().op=v,fmt:v=>v+'%'});
/* viewer strip on top: exposure and gamma, a preview only (like a LUT in Nuke) */
const VA=Studio.adj,vev=hslider($('#vev'),{label:'Exposure',min:-5,max:5,step:.1,def:0,get:()=>VA.v().ev,set:v=>VA.set('ev',v),fmt:v=>(v>0?'+':'')+v.toFixed(1)}),
vga=hslider($('#vga'),{label:'Gamma',min:.2,max:3,step:.01,def:1,get:()=>VA.v().gamma,set:v=>VA.set('gamma',v),fmt:v=>v.toFixed(2)});
$('#lrs').onclick=()=>VA.reset();VA.hook(()=>{vev.upd();vga.upd();$('#lut').classList.toggle('open',VA.open())});
$('#dock').onpointerdown=e=>e.stopPropagation();
const flowS=sl('Flow',1,100,v=>{cs().flow=v;flowS.set(v)});$('#bflow').append(flowS);
const ink=()=>Q.theme==='light'?[45,45,45]:[222,222,222];
function brushUI(){U.ring?.();const c=$('#bprev');E.preview(bi(),c,ink());$('#bname').textContent=isEr()?(si()===1?'Smudge – blends the charcoal':'Eraser – pencil only'):E.BR[bi()].n;c.style.opacity=isEr()?.45:1;flowS.set(cs().flow);vsz.upd();vop.upd();
$('#me').innerHTML=isEr()?ERS:ICON[si()];$('#me').classList.toggle('on',isEr());$('#me').title='Layers – now: '+(isEr()?(si()===1?'smudge':'eraser'):E.BR[bi()].n)+'. Tap to open the layers overview'}
U.size=f=>{const s=cs();s.size=cl(Math.round(s.size*f),1,300);vsz.upd();U.ring?.()};
/* Shift + drag up/down: size · Ctrl/Cmd + drag up/down: opacity */
let dn=null;U.dyn=(e,start,stop)=>{const el=$('#dyn'),b=vw.getBoundingClientRect(),s=cs();
if(start){dn={k:e.shiftKey?'size':'op',y:e.clientY,v:e.shiftKey?s.size:s.op};el.style.left=e.clientX-b.left+'px';el.style.top=e.clientY-b.top+'px';el.hidden=false}
if(stop||!dn){el.hidden=true;dn=null;return}const dy=e.clientY-dn.y;
if(dn.k==='size'){s.size=Math.round(cl(dn.v*Math.exp(-dy*.012),1,300));vsz.upd();const d=Math.max(4,s.size*View.s);Object.assign(el.style,{width:d+'px',height:d+'px',background:'none'});el.firstChild.textContent=s.size+' px'}
else{s.op=Math.round(cl(dn.v-dy*.4,1,100));vop.upd();Object.assign(el.style,{width:'84px',height:'84px',background:`rgba(${E.BR[bi()].rgb},${s.op/100})`});el.firstChild.textContent='Opacity '+s.op+'%'}};
/* brush outline: follows mouse or hovering pen, sized to the tip at full pressure, nib shown as its slanted ellipse */
const bc=$('#bc');let rp=null;
const ring=U.ring=e=>{if(e)rp=e.pointerType==='touch'||e.target.closest?.('#dock,#selbar,#tfbar')?null:{x:e.clientX,y:e.clientY};
const on=rp&&(U.tool==='draw'||U.tool==='erase')&&!vw.classList.contains('pan')&&!vw.classList.contains('rot');vw.classList.toggle('ring',!!on);bc.hidden=!on;if(!on)return;
const r=vw.getBoundingClientRect(),b=E.BR[bi()],d=Math.max(5,cs().size*View.s),nib=!isEr()&&b.asp,h=nib?Math.max(3,d*b.asp):d,mir=View.f*View.fy<0,an=(nib?(mir?-b.nib:b.nib)*180/Math.PI:0)+View.r;
Object.assign(bc.style,{width:d+'px',height:h+'px',transform:`translate(${rp.x-r.left-d/2}px,${rp.y-r.top-h/2}px) rotate(${an}deg)`});bc.classList.toggle('dot',d<14);bc.style.borderRadius=!isEr()&&b.rect?'1px':''};
vw.addEventListener('pointermove',ring);vw.addEventListener('pointerdown',ring);vw.addEventListener('pointerleave',()=>{rp=null;ring()});View.on.push(()=>ring());
U.opts=()=>({erase:isEr(),i:bi(),size:cs().size,op:cs().op/100,flow:cs().flow/100});
const setTool=U.setTool=t=>{if(t==='erase'&&si()>1){msg('Marker and ink are permanent – only the pencil can be erased and the charcoal smudged');t='draw'}
U.tool=t;
swapUI();brushUI()};
/* the eraser hides behind the Sketch button (the smudger behind Shade): tap the active button again, its number or E – they swap */
const SW=[['Sketch','Erase'],['Shade','Smudge']],swapUI=()=>document.querySelectorAll('#steps button').forEach((b,i)=>{if(i>1)return;const e=i===si()&&isEr();b.classList.toggle('er',e);b.querySelector('span').firstChild.textContent=SW[i][e?1:0]});
const swap=U.swap=()=>{if(si()<2)setTool(isEr()?'draw':'erase');else msg('Marker and ink are permanent')};
const leaveTf=()=>{};U.msg=msg;
$('#me').onclick=()=>$('#tp').click();
const ICON=[...document.querySelectorAll('#steps button svg:not(.alt)')].map(x=>x.outerHTML),ERS=document.querySelector('#steps .alt').outerHTML;
/* moving between the steps: forward one step at a time (like on real paper), back any time */
const NEXT=['Next: shade with charcoal','Next: grey tones with the marker','Next: ink with the nib pen'];
const stage=U.stage=i=>{if(i===si())return;if(i>D.reached+1){msg('One step at a time – first '+ST[D.reached+1].verb.toLowerCase());return}
if(i>D.reached&&i===1&&!E.has(D.layers[1])){msg('Sketch something with the pencil first');return}
leaveTf();const first=i>D.reached;E.stage(i);if(first&&i===2&&D.layers[1].op>.6){E.struct(()=>D.layers[1].op=.6);msg('Your sketch was faded a little – draw over it')}else msg(ST[i].verb);if(U.tool==='erase')U.tool='draw';setTool(U.tool==='lasso'?'lasso':'draw');ref()};
document.querySelectorAll('#steps button').forEach((b,i)=>b.onclick=()=>U.step(i));
U.step=i=>i===si()?swap():stage(i);
/* one small mark for each medium: graphite line, charcoal smudge, broad marker, nib */
const GLYPH=['<svg viewBox="0 0 24 24"><path d="M5 19l3.2-.8L18.6 7.8a1.4 1.4 0 0 0 0-2l-.4-.4a1.4 1.4 0 0 0-2 0L5.8 15.8z"/><path d="M14.8 7.2l2 2"/></svg>',
'<svg viewBox="0 0 24 24"><path d="M4 16c3.2-4.5 6 1.8 9-2.2S17.6 9 20 8" stroke-width="5" opacity=".28"/><path d="M4 16c3.2-4.5 6 1.8 9-2.2S17.6 9 20 8"/></svg>',
'<svg viewBox="0 0 24 24"><path d="M6.5 17.5L17.5 6.5" stroke-width="5.5" stroke-linecap="butt"/></svg>',
'<svg viewBox="0 0 24 24"><path d="M12 3.5l4.8 7.3L12 20.5l-4.8-9.7z"/><path d="M12 12.2v8.3"/><circle cx="12" cy="11" r="1.1"/></svg>'];
const EYE='<svg class="i" viewBox="0 0 24 24"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',EYEX='<svg class="i" viewBox="0 0 24 24"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" opacity=".5"/><path d="M4 4l16 16"/></svg>';
let pend=null;
const layers=U.layers=()=>{const cur=si();document.querySelectorAll('#steps button').forEach((b,i)=>{b.classList.toggle('on',i===cur);b.classList.toggle('lock',i>D.reached+1||(i>D.reached&&i===1&&!E.has(D.layers[1])&&false));b.classList.toggle('done',i<cur)});
const box=$('#stl');box.innerHTML='';ST.forEach((t,i)=>{const l=D.layers[i+1],r=document.createElement('div');r.className='stg'+(i===cur?' on':'')+(i>D.reached+1?' lock':'');
const th=document.createElement('span');th.className='ic';th.innerHTML=GLYPH[i];r.title=`${t.name} – ${E.BR[t.bi].n}${i===0?' (can be erased)':i===1?' (the eraser smudges)':' (permanent)'}`;
const v=document.createElement('button');v.className='eye'+(l.vis?'':' off');v.innerHTML=l.vis?EYE:EYEX;v.title=l.vis?'Hide this step':'Show this step';v.onclick=ev=>{ev.stopPropagation();E.struct(()=>l.vis=!l.vis);ref()};
const tx=document.createElement('b');tx.textContent=t.name;
const op=document.createElement('input');op.type='range';op.min=0;op.max=100;op.value=Math.round(l.op*100);op.title=i===0?'Fade the sketch':'Strength of this step';
op.onpointerdown=op.onkeydown=ev=>{ev.stopPropagation();pend=pend||E.snap()};op.oninput=()=>{l.op=op.value/100;dirty()};op.onchange=()=>{if(pend)E.commit(pend);pend=null};op.onclick=ev=>ev.stopPropagation();
r.append(th,tx,v,op);r.onclick=()=>stage(i);box.append(r)});
const nx=$('#snext');if(E.stepsOn()&&cur<3){nx.textContent=NEXT[cur]+' →';nx.onclick=()=>stage(cur+1);nx.className='mini on'}else{nx.textContent='Erase sketch';nx.title='Remove all pencil lines – like on paper after inking';nx.className='mini';nx.onclick=()=>ask('Erase the pencil sketch?','Like on paper after inking: the pencil lines are removed and only charcoal and ink stay. This cannot be undone.','Erase sketch',()=>{E.eraseSketch();U.onWiped?.([1]);ref()})}
};
const ref=()=>{layers();dirty()};
/* nickname: asked every time Quill opens (pre-filled with the last one), shown after the logo with a slow orange shimmer */
/* your name: signed in, it is your account's name; otherwise a guest nickname, asked once when the app opens */
const NK='quill.nick',H=()=>typeof Hub!=='undefined'?Hub:null,acc=()=>H()?.user,showNick=()=>{$('#nk').textContent=U.nick()||'Guest'};U.nick=()=>{const u=acc();return u?(u.display||u.name):localStorage.getItem(NK)||''};
let named=false;const NW=[],nameDone=()=>{if(named)return;named=true;showNick();NW.splice(0).forEach(f=>f())};U.named=f=>named?f():NW.push(f);
const askNick=()=>{if(acc())return;$('#nki').value=localStorage.getItem(NK)||'';$('#nkd').showModal();$('#nki').select()};
$('#nkd').addEventListener('close',()=>{const v=$('#nki').value.trim().slice(0,20);if(v)localStorage.setItem(NK,v);else if(!localStorage.getItem(NK))localStorage.setItem(NK,'Guest');nameDone();showNick()});
$('#nkacc').onclick=async()=>{if(!H())return;const u=await H().signIn();if(u){$('#nki').value=u.display||u.name;$('#nkd').close()}};
$('#nk').onclick=()=>{const u=acc();if(u&&H()?.profileUrl)window.open(H().profileUrl(u.name),'_blank','noopener');else askNick()};
/* the other players of a game, thinner under your name */
U.players=list=>{$('#nkl').replaceChildren(...(list||[]).map(n=>{const e=document.createElement('small');e.textContent=n;return e}))};showNick();
addEventListener('DOMContentLoaded',()=>{if(acc())nameDone();else askNick();H()?.on(showNick)});
const ask=U.ask=(t,txt,ok,fn)=>{$('#askt').textContent=t;$('#askp').textContent=txt;$('#asky').textContent=ok;$('#asky').onclick=()=>{$('#ask').close();fn()};$('#ask').showModal()};$('#askn').onclick=()=>$('#ask').close();
/* layout & settings: collapsible panel/rail, left-handed mirror, theme, centimeter grid */
function layout(){const r=document.documentElement;r.dataset.theme=Q.theme;r.style.setProperty('--cm',Q.cm?Q.cm+'px':'1cm');
$('#main').classList.toggle('lefty',Q.lefty);$('#panel').classList.toggle('closed',!Q.panel);$('#dock').classList.toggle('closed',!Q.rail);
$('#tp').classList.toggle('on',Q.panel);$('#tr').classList.toggle('on',Q.rail);vw.classList.toggle('nogrid',!Q.grid);$('#sgr').checked=Q.grid;vw.classList.toggle('noamb',!Q.amb);$('#samb').checked=Q.amb;
$('#tlh').classList.toggle('on',Q.lefty);$('#bgr').classList.toggle('on',Q.grid);$('#bam').classList.toggle('on',Q.amb);$('#tth').innerHTML=`<i class="${Q.theme==='dark'?'on':''}"><svg class="i" viewBox="0 0 24 24"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg></i><i class="${Q.theme!=='dark'?'on':''}"><svg class="i" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg></i>`;
document.querySelectorAll('.sec').forEach(s=>s.classList.toggle('closed',!!Q.secs[s.dataset.k]));Studio.paint();U.amb?.()}
const setQ=(k,v)=>{Q[k]=v;save();layout();FL.forEach(f=>f())};
$('#tp').onclick=()=>setQ('panel',!Q.panel);
/* the menu and the share menu: open on click, close when you click anywhere else or pick something */
for(const[b,m]of[['#mnu','#menu'],['#ns','#nspop']])$(b).onclick=()=>{const h=$(m).hidden;closeMenus();$(m).hidden=!h;$(b).classList.toggle('on',h)};
const closeMenus=()=>{$('#menu').hidden=$('#shpop').hidden=$('#nspop').hidden=true;$('#mnu').classList.remove('on');$('#ns').classList.remove('on')};
document.addEventListener('pointerdown',e=>{if(!e.target.closest('.mw'))closeMenus()});$('#shpop').addEventListener('click',e=>{if(e.target.closest('.mi'))closeMenus()});
['#cl','#shr','#tp','#scal','#acc'].forEach(s=>$(s).addEventListener('click',closeMenus));$('#tr').onclick=()=>setQ('rail',!Q.rail);
/* floating cards (layers, chat): drag them by the title bar; where you put them is kept. The side switch swaps them back to their sides. */
U.float=(el,h,key)=>{const par=()=>el.offsetParent||el.parentElement;
const put=()=>{const g=Q.fl?.[key];if(!el.isConnected||!par())return;if(!g||el.classList.contains('inl')||getComputedStyle(el).position==='static'){el.style.left=el.style.top=el.style.right=el.style.bottom=el.style.transform='';return}const p=par();
Object.assign(el.style,{left:Math.max(6,Math.min(g.x,p.clientWidth-el.offsetWidth-6))+'px',top:Math.max(6,Math.min(g.y,p.clientHeight-48))+'px',right:'auto',bottom:'auto',transform:'none'})};h.classList.add('dragh');
let st=null;h.addEventListener('pointerdown',e=>{if(e.button||el.classList.contains('inl')||e.target.closest('button,input')||getComputedStyle(el).position==='static')return;const r=el.getBoundingClientRect(),pr=par().getBoundingClientRect();
st={x:e.clientX,y:e.clientY,ox:r.left-pr.left,oy:r.top-pr.top};h.setPointerCapture(e.pointerId);e.preventDefault();e.stopPropagation()});
h.addEventListener('pointermove',e=>{if(!st)return;(Q.fl||(Q.fl={}))[key]={x:st.ox+e.clientX-st.x,y:st.oy+e.clientY-st.y};put()});
h.addEventListener('pointerup',()=>{if(st){st=null;save()}});h.addEventListener('pointercancel',()=>st=null);
addEventListener('resize',put);FL.push(put);put();return put};
U.float($('#panel'),$('#pwt'),'panel');U.float($('#lut'),$('#lutg'),'viewer');$('#pwx').onclick=()=>setQ('panel',false);
$('#tth').onclick=()=>{setQ('theme',Q.theme==='dark'?'light':'dark');brushUI()};$('#tlh').onclick=()=>{Q.fl={};setQ('lefty',!Q.lefty);FL.forEach(f=>f())};
$('#sgr').onchange=()=>setQ('grid',$('#sgr').checked);$('#bgr').onclick=()=>$('#sgr').click();$('#bam').onclick=()=>$('#samb').click();
/* clocks, bottom left: the local time, plus an optional world clock next to it */
/* the wordmark pill is φ times as wide as its neighbour “Modes” – the text sits left, the rest is calm space */
const gold=()=>{const b=$('#lgo');b.style.width='';b.style.width=Math.max(b.scrollWidth+18,innerWidth>1100?126:114)+'px'};addEventListener('resize',gold);requestAnimationFrame(gold);document.fonts?.ready.then(gold);
const ZONES=[['','Off'],['Pacific/Honolulu','Honolulu'],['America/Los_Angeles','Los Angeles'],['America/Denver','Denver'],['America/Chicago','Chicago'],['America/New_York','New York'],['America/Sao_Paulo','São Paulo'],['UTC','UTC'],['Europe/London','London'],['Europe/Berlin','Berlin'],['Africa/Cairo','Cairo'],['Africa/Johannesburg','Johannesburg'],['Europe/Istanbul','Istanbul'],['Asia/Dubai','Dubai'],['Asia/Kolkata','Mumbai'],['Asia/Bangkok','Bangkok'],['Asia/Shanghai','Shanghai'],['Asia/Tokyo','Tokyo'],['Australia/Sydney','Sydney'],['Pacific/Auckland','Auckland']];
const tzs=$('#tzs'),hm={hour:'2-digit',minute:'2-digit'};let tz='';try{tz=localStorage.getItem('quill.tz')||''}catch(e){}
ZONES.forEach(([v,l])=>tzs.add(new Option(l,v)));tzs.value=tz;tz=tzs.value;
const clk=()=>{const t=new Date(),w=$('#clk2');$('#clk').textContent=t.toLocaleTimeString([],hm);$('#clk').dateTime=t.toISOString();w.hidden=!tz;if(!tz)return;
w.querySelector('small').textContent=ZONES.find(z=>z[0]===tz)[1];w.querySelector('time').textContent=t.toLocaleTimeString([],{...hm,timeZone:tz})};clk();setInterval(clk,5000);
$('#clkb').onclick=()=>{$('#clkpop').hidden=!$('#clkpop').hidden};tzs.onchange=()=>{tz=tzs.value;try{localStorage.setItem('quill.tz',tz)}catch(e){}clk();$('#clkpop').hidden=true};
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#clocks'))$('#clkpop').hidden=true});
U.ambDirty=()=>ambDirty();$('#samb').onchange=()=>{setQ('amb',$('#samb').checked);amb()};
/* Ambient light: soft orange blobs behind the canvas that waver slowly (pure CSS); here only their position follows the view */
const amb=U.amb=()=>{},ambDirty=()=>{};
const ambPos=()=>{const{w,h}=E.D,m=View.m(),p=[[0,0],[w,0],[0,h],[w,h]].map(([x,y])=>m.transformPoint({x,y})),xs=p.map(q=>q.x),ys=p.map(q=>q.y),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),st=$('#amb').style;
st.setProperty('--cx',(x0+x1)/2+'px');st.setProperty('--cy',(y0+y1)/2+'px');st.setProperty('--cw',Math.max(160,(x1-x0)*1.05)+'px');st.setProperty('--ch',Math.max(160,(y1-y0)*1.05)+'px')};View.on.push(ambPos);ambPos();
document.querySelectorAll('.sec h3').forEach(h=>h.onclick=()=>{const k=h.parentNode.dataset.k;Q.secs[k]=!Q.secs[k];save();layout()});
const DEFCM=96/2.54,calUp=()=>{const v=Q.cm||DEFCM;$('#calr').value=v;$('#calv').textContent=v.toFixed(1)+' px'};
$('#scal').onclick=()=>{calUp();$('#cal').showModal()};$('#calr').oninput=()=>{Q.cm=+$('#calr').value;save();layout();calUp()};
$('#calx').onclick=()=>{Q.cm=0;save();layout();calUp()};$('#calok').onclick=()=>$('#cal').close();
let ht;U.focus=()=>{const f=document.body.classList.toggle('focus');$('#hint').classList.toggle('show',f);clearTimeout(ht);if(f)ht=setTimeout(()=>$('#hint').classList.remove('show'),1800)};
/* keep the picture centered when panels open/close or the window resizes */
const compact=()=>matchMedia('(max-width:900px),(max-height:520px)').matches;if(compact())Q.panel=false;
new ResizeObserver(()=>document.documentElement.style.setProperty('--barh',$('#bar').getBoundingClientRect().bottom+'px')).observe($('#bar'));
vw.addEventListener('pointerdown',()=>{if(compact()&&Q.panel)setQ('panel',false)},true);
let vb=vw.getBoundingClientRect();new ResizeObserver(()=>{const b=vw.getBoundingClientRect();View.x+=(b.width-vb.width)/2;View.y+=(b.height-vb.height)/2;vb=b;View.apply()}).observe(vw);
/* toolbar */
U.undo=()=>{E.undo();setTool(U.tool);ref()};U.redo=()=>{leaveTf();E.redo();setTool(U.tool);ref()};U.flipState=()=>Studio.sync();
$('#rv').onclick=()=>View.toggle();
const wipe=v=>{leaveTf();const sc=U.onClear?.(v)||v;E.clear(sc);if(sc.startsWith('new')){U.unsaved=false;cvEl.width=D.w;cvEl.height=D.h;View.fit();Studio.sync();setTool('draw');if(!(typeof Game!=='undefined'&&Game.get()))Studio.newCanvas()}else U.onWiped?.(sc==='all'?D.layers.map((l,i)=>i).filter(i=>i):[D.layers.indexOf(D.act)]);ref()};
/* New: 1 keep this one? → 2 sign & save (optional) → 3 fresh sheet, 4:5 small or large – the same shape for everyone */
const sheet=()=>$('#dg').showModal();
/* "Keep this one?" – asked before New and when you go into a game (there the lobby is already open behind it) */
let nwGo=null;const keepAsk=(why,go)=>{const c=picture(false),t=document.createElement('canvas'),k=240/c.width;t.width=240;t.height=Math.round(c.height*k);t.getContext('2d').drawImage(c,0,0,t.width,t.height);$('#nwi').src=t.toDataURL();$('#nwp').textContent=why;nwGo=go;$('#nwd').showModal()};
$('#cl').onclick=()=>{leaveTf();if(!hasArt()||!U.unsaved&&!U.signed)return sheet();keepAsk('You are starting a new sheet.',sheet)};
$('#nwy').onclick=()=>{$('#nwd').close();U.afterSave=nwGo;saveDlg()};$('#nwn').onclick=()=>{$('#nwd').close();nwGo?.()};
$('#dg').querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{$('#dg').close();wipe(b.dataset.v)});$('#dc').onclick=()=>$('#dg').close();
/* Sign & save: signature, a paper laid over the picture, and any mix of PNG, timelapse video and a post on your page */
const SVK='epil.save',SV={paper:'Plain',out:{png:true,tl:false,post:false}};try{Object.assign(SV,JSON.parse(localStorage.getItem(SVK)||'{}'))}catch(e){}
const svSave=()=>{try{localStorage.setItem(SVK,JSON.stringify(SV))}catch(e){}};
const finalPic=()=>Papers.apply(picture(!U.signed),SV.paper);
function svUp(){const c=finalPic(),p=$('#svp'),w=Math.min(250,innerWidth-120);p.width=w*2;p.height=Math.round(w*2*c.height/c.width);p.style.width=w+'px';p.getContext('2d').drawImage(c,0,0,p.width,p.height);
$('#svpp').querySelectorAll('figure').forEach(f=>f.classList.toggle('on',f.dataset.p===SV.paper));
$('#svd').querySelectorAll('[data-o]').forEach(b=>b.classList.toggle('on',!!SV.out[b.dataset.o]));const n=Object.values(SV.out).filter(Boolean).length;$('#svo').disabled=!n;
$('#svh').textContent=n?['png','tl','post'].filter(k=>SV.out[k]).map(k=>({png:'PNG picture',tl:'timelapse video',post:'post on your page'})[k]).join(' + '):'Pick at least one – picture, video or post';$('#svs').hidden=!!U.signed}
let thumbs=null;
function saveDlg(){leaveTf();if(!U.signed&&!sg.strokes.length){U.sigThen=()=>saveDlg();$('#sig').showModal();sigPad();return}
if(!thumbs){thumbs=Papers.LIST.map(n=>{const f=document.createElement('figure'),c=document.createElement('canvas');f.dataset.p=n;c.width=c.height=112;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,112,112);const t=Papers.get(n);if(t){x.fillStyle=x.createPattern(t,'repeat');x.fillRect(0,0,112,112)}
const cap=document.createElement('figcaption');cap.textContent=n;f.append(c,cap);f.onclick=()=>{SV.paper=n;svSave();svUp()};return f});$('#svpp').replaceChildren(...thumbs)}
svUp();if(!$('#svd').open)$('#svd').showModal()}
$('#svd').querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{SV.out[b.dataset.o]=!SV.out[b.dataset.o];svSave();svUp()});
$('#svs').onclick=()=>{$('#svd').close();U.sigThen=()=>saveDlg();$('#sig').showModal();sigPad()};
$('#svx').onclick=()=>{$('#svd').close();U.afterSave=null};$('#svd').addEventListener('cancel',()=>U.afterSave=null);
$('#svo').onclick=async()=>{const o={...SV.out},c=finalPic(),then=U.afterSave;U.afterSave=null;$('#svd').close();
if(o.png)await new Promise(r=>exportPNG(c,r));if(o.tl&&U.timelapse)await U.timelapse();if(o.post&&U.post)await U.post(c);U.unsaved=false;then?.()};
$('#shr').onclick=()=>{U.afterSave=null;saveDlg()};
$('#clL').onclick=()=>ask('Clear this layer?','Everything on the current layer is removed. Undo brings it back.','Clear layer',()=>wipe('layer'));$('#clA').onclick=()=>ask('Clear all layers?','All drawing is removed, the paper stays. Undo brings it back.','Clear all',()=>wipe('all'));
/* export: always signed – signature pad (vector strokes), placed bottom right with a margin; exported as seen (flipped view = flipped PNG) */
const SK='quill.sig',PEN={fine:()=>2.2,ink:p=>1.2+4*p,marker:()=>7};let sg={strokes:[],pen:'ink',col:'#111111'};
try{Object.assign(sg,JSON.parse(localStorage.getItem(SK)||'{}'))}catch(e){}
const sc=$('#sigc'),sx2=sc.getContext('2d');let cur=null;
function sigDraw(x,strokes,k,ox,oy){x.lineCap=x.lineJoin='round';for(const st of strokes){x.strokeStyle=st.c;const P=st.p;if(P.length===1){x.fillStyle=st.c;x.beginPath();x.arc(ox+P[0][0]*k,oy+P[0][1]*k,PEN[st.pen](P[0][2])*k/2,0,7);x.fill();continue}
for(let i=1;i<P.length;i++){x.lineWidth=PEN[st.pen]((P[i-1][2]+P[i][2])/2)*k;x.beginPath();x.moveTo(ox+P[i-1][0]*k,oy+P[i-1][1]*k);x.lineTo(ox+P[i][0]*k,oy+P[i][1]*k);x.stroke()}}}
function sigPad(){const r=sc.getBoundingClientRect(),d=devicePixelRatio||1;sc.width=Math.round(r.width*d);sc.height=Math.round(r.height*d);sx2.setTransform(d,0,0,d,0,0);sx2.clearRect(0,0,r.width,r.height);sigDraw(sx2,sg.strokes,1,0,0);
$('#sigok').disabled=!sg.strokes.length;[...$('#sigp').children].forEach(b=>b.classList.toggle('on',b.dataset.v===sg.pen));$('#sigcol').value=sg.col;
$('#sigk').replaceChildren(...['#111111','#4a4a4a','#ffffff','#7a1f1f'].filter((c,i,a)=>a.indexOf(c)===i).map(c=>{const i=document.createElement('i');i.style.background=c;i.title=c;i.className=c===sg.col?'on':'';i.onclick=()=>{sg.col=c;sigPad()};return i}))}
const sp=e=>{const r=sc.getBoundingClientRect();return[+(e.clientX-r.left).toFixed(1),+(e.clientY-r.top).toFixed(1),e.pointerType==='pen'?(e.pressure||.5):.55]};
sc.onpointerdown=e=>{sc.setPointerCapture(e.pointerId);cur={pen:sg.pen,c:sg.col,p:[sp(e)]};sg.strokes.push(cur);sigPad()};
sc.onpointermove=e=>{if(!cur)return;for(const c of e.getCoalescedEvents?.()||[e])cur.p.push(sp(c));sigPad()};sc.onpointerup=sc.onpointercancel=()=>cur=null;
[...$('#sigp').children].forEach(b=>b.onclick=()=>{sg.pen=b.dataset.v;sigPad()});$('#sigcol').oninput=()=>{sg.col=$('#sigcol').value;sigPad()};
$('#sigclr').onclick=()=>{sg.strokes=[];sigPad()};$('#sigx').onclick=()=>{U.afterSave=null;U.sigThen=null;$('#sig').close()};$('#sig').addEventListener('cancel',()=>{U.afterSave=null;U.sigThen=null});
$('#sv').onclick=()=>{leaveTf();if(U.signed){exportPNG(false);return}$('#sig').showModal();sigPad()};
$('#sig').oncancel=e=>{if(U.onSign)e.preventDefault()};
$('#sigok').onclick=()=>{if(!sg.strokes.length)return;try{localStorage.setItem(SK,JSON.stringify(sg))}catch(e){}$('#sig').close();if(U.sigThen){const f=U.sigThen;U.sigThen=null;f(picture(true));return}if(U.onSign){const f=U.onSign;U.onSign=null;f(sg);return}exportPNG(true)};
/* the finished picture as you see it (mirrored like the view), with your signature in the corner when sig is on */
function picture(sig){const c=E.exportCanvas(View.f,View.fy),x=c.getContext('2d');if(sig){const pts=sg.strokes.flatMap(t=>t.p.map(q=>[q[0],q[1],PEN[t.pen](q[2])/2]));
const x0=Math.min(...pts.map(q=>q[0]-q[2])),y0=Math.min(...pts.map(q=>q[1]-q[2])),x1=Math.max(...pts.map(q=>q[0]+q[2])),y1=Math.max(...pts.map(q=>q[1]+q[2]));
const m=Math.round(Math.min(D.w,D.h)*.035),k=Math.min(D.w*.2/(x1-x0||1),D.h*.1/(y1-y0||1));sigDraw(x,sg.strokes,k,D.w-m-(x1-x0)*k-x0*k,D.h-m-(y1-y0)*k-y0*k)}return c}
function exportPNG(src,done){const c=src instanceof HTMLCanvasElement?src:Papers.apply(picture(src),SV.paper);c.toBlob(blob=>{const a=document.createElement('a'),t=new Date(),z=n=>String(n).padStart(2,'0');a.href=URL.createObjectURL(blob);
a.download=`epil-${U.signed?'game-':''}${String(t.getFullYear()).slice(2)}${z(t.getMonth()+1)}${z(t.getDate())}-${z(t.getHours())}${z(t.getMinutes())}.png`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4e3);msg('Signed PNG saved');U.unsaved=false;if(done)return done();const f=U.afterSave;U.afterSave=null;f?.()},'image/png')}
/* unsaved work: remembered after every change; leaving the picture (a game, closing the tab) offers to save it first */
U.unsaved=false;E.hook(()=>{if(!U.signed)U.unsaved=true});const hasArt=()=>D.layers.some(l=>!l.paper&&E.has(l));
U.leaveCanvas=(go,why)=>{if(!U.unsaved||!hasArt())return go();keepAsk(why||'Your current picture will be replaced.',go)};
/* Hub: the Social Hub opens in this tab – an unsaved picture gets the same "Keep this one?" first */
$('#hub').onclick=()=>{leaveTf();const go=()=>{U.unsaved=false;location.href='../social/hub.html'};U.leaveCanvas(go,'You are going to the hub.')};
addEventListener('beforeunload',e=>{if(U.unsaved&&hasArt()){e.preventDefault();e.returnValue=''}});
Object.assign(U,{sigDraw,PEN,ref,signedPicture:f=>{leaveTf();if(U.signed)return f(picture(false));U.sigThen=f;$('#sig').showModal();sigPad()},fresh:()=>{cvEl.width=D.w;cvEl.height=D.h;View.fit();Studio.sync();setTool('draw');ref()},
signFor(f,title,txt,ok){const h=$('#sig h3'),sm=$('#sig small'),b=$('#sigok'),x=$('#sigx'),old=[h.textContent,sm.textContent,b.textContent];h.textContent=title;sm.textContent=txt;b.textContent=ok;x.hidden=true;
const back=()=>{[h.textContent,sm.textContent,b.textContent]=old;x.hidden=false};U.onSign=v=>{back();f(v)};U.unsign=()=>{if(U.onSign){U.onSign=null;back();$('#sig').close()}};$('#sig').showModal();sigPad()}});
cvEl.width=D.w;cvEl.height=D.h;layers();layout();setTool('draw');U.flipState();dirty();return U})();
View.fit();
