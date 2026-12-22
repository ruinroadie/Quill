"use strict";
/* ================= input/ : pointer, stylus pressure, Space pan, Ctrl/Cmd+F flip, touch gestures, wheel ================= */
const vw=$('#vw'),cvEl=$('#cv'),dx=cvEl.getContext('2d');
const View={x:0,y:0,s:1,r:0,f:1,fy:1,on:[],
/* j: an extra screen-space move on top of the view (a game effect shakes or zooms it) – drawing follows it */
m(){const{w,h}=Engine.D,M=new DOMMatrix().translate(this.x,this.y).rotate(this.r).scale(this.s).translate(w/2,h/2).scale(this.f,this.fy).translate(-w/2,-h/2);return this.j?this.j.multiply(M):M},
apply(){cvEl.style.transform=this.m().toString();const zl=$('#zl');if(!zl.firstChild?.tagName)zl.innerHTML='<b></b><i></i>';zl.firstChild.textContent=Math.round(this.s*100)+'%';zl.lastChild.textContent=(r=>(r>0?'+':'')+r)(Math.round((((this.r+180)%360)+360)%360-180))+'°';this.on.forEach(f=>f())},
toDoc(cx,cy){const b=vw.getBoundingClientRect(),p=this.m().inverse().transformPoint({x:cx-b.left,y:cy-b.top});return[p.x,p.y]},
set(ch,ax,ay,bx=ax,by=ay){const b=vw.getBoundingClientRect(),[px,py]=this.toDoc(ax,ay);Object.assign(this,ch);const q=this.m().transformPoint({x:px,y:py});this.x+=bx-b.left-q.x;this.y+=by-b.top-q.y;this.apply()},
/* F / 0: a switch between your zoom and rotation and the whole picture. Zoom or turn inside the whole view and that becomes your new spot */
back:null,whole:null,
toggle(){const at=this.whole&&Math.abs(this.s/this.whole.s-1)<.005&&Math.abs(((this.r-this.whole.r)%360+540)%360-180)<.5;
if(at&&this.back){const b=this.back;Object.assign(this,{x:b.x,y:b.y,s:b.s,r:b.r});this.back=this.whole=null;return this.apply()}
const was={x:this.x,y:this.y,s:this.s,r:this.r};this.fit();this.whole={s:this.s,r:this.r};this.back=was},
fit(){this.back=this.whole=null;const b=vw.getBoundingClientRect(),{w,h}=Engine.D,hh=id=>{const e=document.getElementById(id);return e&&e.offsetParent?e.offsetHeight+16:8},tb=document.getElementById('bar'),t=tb&&getComputedStyle(tb).position==='fixed'?Math.max(8,tb.getBoundingClientRect().bottom-b.top+10,(lm=>lm&&lm.offsetParent?lm.getBoundingClientRect().bottom-b.top+10:0)(document.getElementById('lavamode'))):8,u=hh('dock')+(tb?14:0),H=Math.max(60,b.height-t-u);Object.assign(this,{s:Math.min(b.width*.94/w,H*.96/h),r:0,x:0,y:0});const q=this.m().transformPoint({x:w/2,y:h/2});this.x=b.width/2-q.x;this.y=t+H/2-q.y;this.apply()}};
const Input=(()=>{const P=new Map();let mode=null,pid=0,space=false,rot=false,rc,ra,st,g;
/* pressure (simulated from speed for mouse/finger), hand speed on screen in px/ms, pen tilt 0..1 */
const pr=(e,x,y,t)=>{const v=Math.hypot(x-st.x,y-st.y)/Math.max(1,t-st.t);st.v+=(Math.min(v,8)-st.v)*.3;st.x=x;st.y=y;st.t=t;if(e.pointerType==='pen')return e.pressure||.5;st.p+=(cl(1.15-st.v*.4,.35,1)-st.p)*.25;return st.p},tilt=e=>e.pointerType==='pen'?Math.min(1,Math.hypot(e.tiltX||0,e.tiltY||0)/60):0;
/* while the pen paints, decorative animations (lava lamp, shimmering name) hold still, so the tablet spends its power on the line */
const dw=v=>document.documentElement.classList.toggle('drawing',v);
const tch=()=>[...P.values()].filter(q=>q.t==='touch'),gs=T=>{const[a,b]=T;return{cx:(a.x+b.x)/2,cy:(a.y+b.y)/2,d:Math.hypot(a.x-b.x,a.y-b.y)||1,a:Math.atan2(b.y-a.y,b.x-a.x)}};
const flip=(ax='f')=>{if(typeof Lava!=='undefined'&&Lava.on)return Lava.deny('flipping');const b=vw.getBoundingClientRect();View.set({[ax]:-View[ax]},b.left+b.width/2,b.top+b.height/2);UI.flipState()};
vw.onpointerdown=e=>{if(e.target.closest('#gchat,#pu,#pupop,#ghud,#gpls,#panel,#dock,.win,input,textarea,select,button'))return;   /* cards floating on the canvas (chat, shop …) keep their clicks and typing */
e.preventDefault();vw.setPointerCapture(e.pointerId);P.set(e.pointerId,{x:e.clientX,y:e.clientY,t:e.pointerType});const T=tch();
if(e.pointerType==='touch'&&T.length>=2){if(mode==='draw')Engine.cancel(),UI.dirty(),dw(false);if(mode!=='gest')tap={t:performance.now(),g0:gs(T),n:T.length,mv:0};else if(tap)tap.n=Math.max(tap.n,T.length);mode='gest';g=gs(T);return}
if(mode)return;pid=e.pointerId;if(space||e.button===1){mode='pan';return}if(rot){mode='rot';const b=vw.getBoundingClientRect();rc=[b.left+b.width/2,b.top+b.height/2];ra=Math.atan2(e.clientY-rc[1],e.clientX-rc[0]);return}if(e.button>0)return;
if(e.shiftKey||e.ctrlKey||e.metaKey){mode='dyn';UI.dyn(e,1);return}
st={x:e.clientX,y:e.clientY,t:e.timeStamp,p:.45,v:0};const[x,y]=View.toDoc(e.clientX,e.clientY);
/* Input.mod (games): may change the brush, hold a stroke back, bend or drop points, and add to a stroke when it ends */
const p0=pr(e,e.clientX,e.clientY,e.timeStamp),md=Input.mod;let o={...UI.opts(),tilt:tilt(e),lift:e.pointerType!=='pen'};if(md){o=md.begin(o,x,y,p0);if(!o)return;if(o.defer){mode='draw';dw(true);return}}
if(Engine.begin(x,y,p0,o))mode='draw',dw(true);UI.dirtyStroke()};
vw.onpointermove=e=>{const q=P.get(e.pointerId);if(!q)return;
if(mode==='gest'){q.x=e.clientX;q.y=e.clientY;const T=tch();if(T.length>=2){const n=gs(T);if(tap)tap.mv=Math.max(tap.mv,Math.hypot(n.cx-tap.g0.cx,n.cy-tap.g0.cy),Math.abs(n.d-tap.g0.d));View.set({s:cl(View.s*n.d/g.d,.05,16),r:View.r+(n.a-g.a)*180/Math.PI},g.cx,g.cy,n.cx,n.cy);g=n}return}
if(e.pointerId===pid){if(mode==='pan'){View.x+=e.clientX-q.x;View.y+=e.clientY-q.y;View.apply()}else if(mode==='rot'){const a=Math.atan2(e.clientY-rc[1],e.clientX-rc[0]);View.set({r:View.r+(a-ra)*180/Math.PI},rc[0],rc[1]);ra=a}else if(mode==='dyn')UI.dyn(e);
else if(mode==='draw'&&!RAW)drawMove(e,1)}
q.x=e.clientX;q.y=e.clientY};
/* a quick tap with two fingers (touch screens): Sketch → eraser, Shade → smudge, and back */
let tap=null;
const up=e=>{P.delete(e.pointerId);if(mode==='gest'){if(!P.size){mode=null;if(tap&&tap.n===2&&tap.mv<12&&performance.now()-tap.t<320)UI.swap?.();tap=null}return}if(e.pointerId!==pid)return;
if(mode==='draw'){const md=Input.mod;if(e.type==='pointerup'){md?.end();Engine.end();md?.after()}else{Engine.cancel();md?.after(true)}UI.dirtyStroke();UI.layers();dw(false)}if(mode==='dyn')UI.dyn(e,0,1);mode=null};
/* the pen's points: every in-between point the device reported (coalesced). Where the browser offers it, points arrive
   the moment the pen moves (pointerrawupdate) instead of once per screen frame – less delay between hand and line */
const drawMove=(e,now)=>{const ce=e.getCoalescedEvents?.()||[];const md=Input.mod,B=vw.getBoundingClientRect(),M=View.m().inverse();for(const c of ce.length?ce:[e]){const t=M.transformPoint({x:c.clientX-B.left,y:c.clientY-B.top});let x=t.x,y=t.y,p=pr(c,c.clientX,c.clientY,c.timeStamp);if(md){const r=md.point(x,y,p);if(!r)continue;[x,y,p]=r}if(Engine.drawing())Engine.move(x,y,p,st.v,tilt(c))}now?UI.strokeNow():UI.dirtyStroke()};
const RAW='onpointerrawupdate' in window;if(RAW)vw.addEventListener('pointerrawupdate',e=>{if(mode==='draw'&&e.pointerId===pid)drawMove(e)});
vw.onpointerup=vw.onpointercancel=up;vw.oncontextmenu=e=>e.preventDefault();
vw.addEventListener('wheel',e=>{e.preventDefault();if(e.altKey)View.set({r:View.r+e.deltaY*.2},e.clientX,e.clientY);else View.set({s:cl(View.s*Math.exp(-e.deltaY*(e.ctrlKey?.01:.0015)),.05,16)},e.clientX,e.clientY)},{passive:false});
['gesturestart','gesturechange'].forEach(n=>document.addEventListener(n,e=>e.preventDefault()));
const typing=e=>/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)&&e.target.type!=='range'&&e.target.type!=='checkbox'||e.target.isContentEditable;
addEventListener('keydown',e=>{const k=e.key.toLowerCase(),mod=e.ctrlKey||e.metaKey;
if(mod&&k==='f'){e.preventDefault();flip();return}if(typing(e))return;if(k==='tab'||k==='h'&&!mod){e.preventDefault();UI.focus();return}
if(e.code==='Space'){e.preventDefault();space=true;vw.classList.add('pan');return}if(mod)return;
if(k==='r'){if(!e.repeat){rot=true;vw.classList.add('rot')}return}if(k==='e'){if(!e.repeat)UI.swap();return}if(k>='1'&&k<='4'){if(!e.repeat)UI.step(+k-1);return}if(Studio.key(k,true,e))return;if(k==='b')UI.setTool('draw');else if(k==='f'||k==='0'){if(!e.repeat)View.toggle()}else if(k==='['||k===']')UI.size(k==='['?.85:1.18)});
addEventListener('keyup',e=>{if(e.key.toLowerCase()==='r'){rot=false;vw.classList.remove('rot')}if(e.code==='Space'){e.preventDefault();space=false;vw.classList.remove('pan')}Studio.key(e.key.toLowerCase(),false,e)});
addEventListener('blur',()=>{space=false;rot=false;vw.classList.remove('rot');vw.classList.remove('pan');Studio.release()});return{flip,mod:null}})();
