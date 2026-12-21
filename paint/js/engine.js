"use strict";
const $=s=>document.querySelector(s),cl=(v,a,b)=>Math.min(b,Math.max(a,v));
/* ================= engine/ : layers, brushes, strokes, blend modes, history, PNG export (no UI code) ================= */
const Engine=(()=>{
const LIM=60;
/* the three media – each one draws on its own fixed layer: sketch (pencil) → shade (charcoal) → ink (nib pen) */
/* how each medium behaves: graphite gets lighter when you hurry and broader when the pen is tilted; charcoal is powdery and drops dust;
   the nib spreads with pressure, thins with speed, pools when you linger, runs dry on long strokes and splatters when you rush */
/* cv: pressure curve (higher = you have to press harder for a dark line) · tp: light pressure only catches the paper's peaks, firm pressure fills its valleys */
/* wr / wa: how much width and darkness breathe along a stroke (a real point never lays down a perfectly even line) */
const BR=[{n:'Pencil',kind:'pencil',wr:.07,wa:.16,follow:1,flat:.82,h:.95,sp:.08,grain:1.15,ps:.8,po:.88,cv:1.75,sz:7,fl:.85,tooth:.78,tp:.5,rgb:[62,62,70]},
{n:'Charcoal',kind:'coal',wr:.06,wa:.22,h:.4,sp:.1,grain:2,ps:.55,po:.82,cv:1.25,sz:30,fl:.6,tooth:.88,tp:.35,rgb:[30,28,28]},
{n:'Nib Pen',kind:'ink',wr:.09,wa:.06,h:1,sp:.04,asp:.38,nib:-.6,ps:.92,po:.1,sz:12,fl:1,rgb:[14,14,20]},
/* broad felt marker with a square chisel tip in 75 % grey; its layer is multiplied onto the picture, so the charcoal shows through.
   Strokes inside the marker layer do not stack: where two strokes overlap it stays at 75 % (no doubled shapes). Fast strokes run a little dry and streaky */
{n:'Felt Marker',kind:'marker',wr:.03,wa:.12,h:1,sp:.04,asp:.32,nib:-.78,rect:1,ps:.12,po:.1,sz:46,fl:1,dry:.3,rgb:[64,64,64]}];
const MUL=l=>l.key==='mark';   /* the marker layer's blend mode: multiply */
const STAGES=[{k:'sketch',name:'Sketch',verb:'Sketch with the pencil',bi:0},{k:'shade',name:'Shade',verb:'Shade with charcoal',bi:1},{k:'mark',name:'Marker',verb:'Lay grey tones with the felt marker – overlaps stay even',bi:3},{k:'ink',name:'Ink',verb:'Ink with the nib pen',bi:2}];
/* paper: one seamless 512 px tile, made once from seeded noise – color for the base layer, "tooth" for pencil and charcoal */
const PAPER=(()=>{const N=512,c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d'),h=new Float32Array(N*N);let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
for(const[cell,amp]of[[128,.35],[64,.3],[32,.45],[16,.6],[8,.75],[4,.6],[2,.45]]){const g=N/cell,G=Array.from({length:g*g},rnd),sm=t=>t*t*(3-2*t);
for(let y=0;y<N;y++){const gy=y/cell,y0=Math.floor(gy),fy=sm(gy-y0),r0=(y0%g)*g,r1=((y0+1)%g)*g;for(let X=0;X<N;X++){const gx=X/cell,x0=Math.floor(gx),fx=sm(gx-x0),a=G[r0+x0%g],b=G[r0+(x0+1)%g],c2=G[r1+x0%g],d=G[r1+(x0+1)%g];h[y*N+X]+=amp*((a+(b-a)*fx)*(1-fy)+(c2+(d-c2)*fx)*fy)}}}
for(let i=0;i<260;i++){const x0=rnd()*N,y0=rnd()*N,an=rnd()*Math.PI,L=6+rnd()*26,k=(rnd()-.5)*.9;for(let t=0;t<L;t++){const px=Math.floor(x0+Math.cos(an)*t+N)%N,py=Math.floor(y0+Math.sin(an)*t+N)%N;h[py*N+px]+=k}}
let mn=1e9,mx=-1e9;for(const v of h){mn=Math.min(mn,v);mx=Math.max(mx,v)}for(let i=0;i<h.length;i++)h[i]=(h[i]-mn)/(mx-mn);
const im=x.createImageData(N,N);for(let i=0;i<h.length;i++){const v=.955+.045*(h[i]-.5)*2;im.data[i*4]=Math.min(255,247*v);im.data[i*4+1]=Math.min(255,242*v);im.data[i*4+2]=Math.min(255,231*v);im.data[i*4+3]=255}x.putImageData(im,0,0);
const T={};return{color:c,tooth(s){if(T[s])return T[s];const t=document.createElement('canvas');t.width=t.height=N;const tx=t.getContext('2d'),ti=tx.createImageData(N,N);for(let i=0;i<h.length;i++){ti.data[i*4+3]=Math.round(255*(1-s*Math.pow(1-h[i],1.6)))}tx.putImageData(ti,0,0);return T[s]=t}}})();
/* the area the brush touched since the screen was last drawn – only that part is drawn again while you paint (no lag on big pictures) */
const FR=[1e9,1e9,-1e9,-1e9],grow=(a,b,c,d)=>{const q=S.bb;if(a<q[0])q[0]=a;if(b<q[1])q[1]=b;if(c>q[2])q[2]=c;if(d>q[3])q[3]=d;if(a<FR[0])FR[0]=a;if(b<FR[1])FR[1]=b;if(c>FR[2])FR[2]=c;if(d>FR[3])FR[3]=d};
const D={w:1600,h:2000,layers:[],act:null,sel:null,reached:0},cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
/* strokes are recorded and use seeded randomness, so another player's screen can redraw them exactly (multiplayer) */
let rr=Math.random;const seeded=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};let onStroke=null,lock=false;
const dcv=cv(8,8),dcx=dcv.getContext('2d'),TP={},TM=new DOMMatrix();const buf=cv(1,1),scr=cv(1,1);let bx,sx,H=[],hi=0,S=null;const hooks=[],onCommit=()=>hooks.forEach(f=>f());
/* steps: one medium after the other (kept for a future mode) – off: all four media are free from the start */
let stepMode=false;
const paper=l=>{l.x.fillStyle='#fff';l.x.fillRect(0,0,D.w,D.h)};   /* plain white sheet – a paper texture can be chosen when saving */
const mk=(name,key)=>{const c=cv(D.w,D.h);return{c,x:c.getContext('2d'),name,key,vis:true,op:1}};
function reset(w,h){D.w=w;D.h=h;buf.width=scr.width=w;buf.height=scr.height=h;bx=buf.getContext('2d');sx=scr.getContext('2d');D.sel=null;D.reached=stepMode?0:3;D.gclip=null;D.top=cv(w,h);D.groups=[];
const pa=mk('Paper','paper');pa.paper=true;paper(pa);D.layers=[pa,...STAGES.map(t=>mk(t.name,t.k))];D.act=D.layers[1];H=[];hi=0}
const crop=(c,x,y,w,h)=>{const o=cv(w,h);o.getContext('2d').drawImage(c,x,y,w,h,0,0,w,h);return o};
const push=o=>{H.length=hi;H.push(o);if(H.length>LIM)H.shift();hi=H.length};
const snap=()=>({a:D.act,r:D.reached,l:D.layers.map(l=>({l,v:l.vis,o:l.op}))});
const restore=s=>{s.l.forEach(e=>Object.assign(e.l,{vis:e.v,op:e.o}));D.act=s.a;D.reached=s.r};
const run=(o,f)=>{const s=f?o.a:o.b;if(o.k==='s')return restore(s);o.l.x.clearRect(o.x,o.y,o.w,o.h);if(s)o.l.x.drawImage(s,o.x,o.y)};
const commit=b=>push([{k:'s',b,a:snap()}]),struct=fn=>{const b=snap();fn();commit(b)};
const full=l=>({k:'p',l,x:0,y:0,w:D.w,h:D.h,b:crop(l.c,0,0,D.w,D.h),a:null});
function dab(x,y,p,ang){if(S.sm)return smudge(x,y,p);if(S.rub)return rub(x,y,p);const b=S.b,v=S.v||0,tl=S.tilt||0,q=S.bb;if(!S.ex&&b.cv)p=Math.pow(cl(p,0,1),b.cv);let r=Math.max(b.kind==='pencil'?.35:.6,S.sz*(1-b.ps+b.ps*p)/2),a=cl(S.fl*(1-b.po+b.po*p),.02,1);
if(!S.ex){if(b.kind==='pencil'){a*=(1-tl*.45)/(1+v*.55);r*=1+tl*1.6}else if(b.kind==='coal'){a*=1/(1+v*.35);r*=1+tl*.8}
else if(b.kind==='marker'){a*=1/(1+v*.2)}
else if(b.kind==='ink'){r=Math.max(.5,r*(1+Math.max(0,.25-v)*.9)/(1+v*.45)*(.8+.2*S.load));a*=.8+.2*S.load}}
if(!S.ex){const d=S.dd||0,o=S.org;if(o&&b.wr){const n1=Math.sin(d/o[0]+o[1]),n2=Math.sin(d/o[2]+o[3]);r*=1+b.wr*(n1*.6+n2*.4);a*=1+b.wa*(n2*.6-n1*.4)}
if(S.lift){const t=Math.min(1,d/Math.max(4,S.sz*1.3));r*=.35+.65*t;a*=.55+.45*t}a=cl(a,.01,1)}   /* mouse and finger: the line starts soft, like a point touching down */
const R=b.kind==='coal'&&!S.ex?r*1.8:b.rect?r*1.42:r;grow(x-R,y-R,x+R,y+R);
const col=`rgb(${S.rgb})`,tt=!S.ex&&b.tooth&&Math.round(cl(b.tooth+(b.tp||0)*(.5-p),.05,.97)*10)/10;if(b.dry)S.vs=(S.vs||0)+v,S.vn=(S.vn||0)+1;let c=bx,ox=0,oy=0,d=0;if(tt){d=Math.ceil(2*R)+4;if(dcv.width<d)dcv.width=dcv.height=d;c=dcx;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,d,d);ox=Math.floor(x-d/2);oy=Math.floor(y-d/2);c.save();c.translate(x-ox,y-oy)}else{c.save();if(S.clip)c.clip(S.clip);c.translate(x,y)}if(b.follow)c.rotate(ang);if(b.nib||S.rot)c.rotate((b.nib||0)+(S.rot||0));if(b.asp)c.scale(1,b.asp);if(b.flat&&!S.ex)c.scale(1,b.flat);   /* a worn graphite point is a little flat in the direction it moves */
if(b.grain&&!S.ex){c.fillStyle=col;for(let i=Math.round(cl(r*b.grain*2,3,90));i--;){const t=rr()*6.283,u=Math.sqrt(rr())*r;c.globalAlpha=a*(.25+rr()*.75);c.beginPath();c.arc(Math.cos(t)*u,Math.sin(t)*u,.6+rr()*r*.07,0,7);c.fill()}
if(b.kind==='coal')for(let i=rr()*3|0;i--;){const t=rr()*6.283,u=r*(1.05+rr()*.7);c.globalAlpha=a*(.15+rr()*.35);c.beginPath();c.arc(Math.cos(t)*u,Math.sin(t)*u,.5+rr()*1.2,0,7);c.fill()}}
else{c.globalAlpha=a;if(b.h>=1)c.fillStyle=col;else{const g=c.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,col);g.addColorStop(b.h,col);g.addColorStop(1,`rgba(${S.rgb},0)`);c.fillStyle=g}if(b.rect)c.fillRect(-r,-r,2*r,2*r);else{c.beginPath();c.arc(0,0,r,0,7);c.fill()}}
c.restore();if(tt){const pt=TP[tt]||(TP[tt]=dcx.createPattern(PAPER.tooth(tt),'repeat'));TM.e=-ox;TM.f=-oy;pt.setTransform(TM);c.globalCompositeOperation='destination-in';c.fillStyle=pt;c.fillRect(0,0,d,d);c.globalCompositeOperation='source-over';if(S.clip){bx.save();bx.clip(S.clip);bx.drawImage(dcv,0,0,d,d,ox,oy,d,d);bx.restore()}else bx.drawImage(dcv,0,0,d,d,ox,oy,d,d)}}
/* smudge: the eraser on charcoal works like a finger or a paper stump – it picks up pigment, carries it along and blends it into what is underneath */
const smk=cv(8,8),smx=smk.getContext('2d'),smt=cv(8,8),stx=smt.getContext('2d');
function smudge(x,y,p=.5){const l=S.l,r=Math.max(2,S.sz/2),d=Math.ceil(2*r)+2,ox=Math.round(x-d/2),oy=Math.round(y-d/2),q=S.bb;
grow(ox,oy,ox+d,oy+d);
if(smk.width!==d){smk.width=smk.height=smt.width=smt.height=d;S.carry=false}
if(!S.carry){smx.clearRect(0,0,d,d);smx.drawImage(l.c,ox,oy,d,d,0,0,d,d);S.carry=true}
const g=stx.createRadialGradient(d/2,d/2,0,d/2,d/2,r);g.addColorStop(0,'#000');g.addColorStop(.45,'rgba(0,0,0,.75)');g.addColorStop(1,'rgba(0,0,0,0)');
stx.globalCompositeOperation='copy';stx.drawImage(smk,0,0);stx.globalCompositeOperation='destination-in';stx.fillStyle=g;stx.fillRect(0,0,d,d);stx.globalCompositeOperation='source-over';
const c=l.x,k=.5*S.o*(.45+.75*Math.pow(cl(p,0,1),1.2));c.save();if(S.clip)c.clip(S.clip);c.translate(ox,oy);c.globalCompositeOperation='destination-out';c.globalAlpha=k;c.fillStyle=g;c.fillRect(0,0,d,d);
c.globalCompositeOperation='source-over';c.globalAlpha=k*1.05;c.drawImage(smt,0,0);c.restore();
smx.globalAlpha=.35;smx.drawImage(l.c,ox,oy,d,d,0,0,d,d);smx.globalCompositeOperation='destination-out';smx.globalAlpha=.08;smx.fillRect(0,0,d,d);smx.globalCompositeOperation='source-over';smx.globalAlpha=1}
/* the eraser on the pencil works like a real rubber: one pass lifts only part of the graphite (more when you press harder),
   the paper's valleys hold some back – so some places need a second or third pass – and a faint trace is dragged along */
const TPR={};
function rub(x,y,p){const l=S.l,pp=Math.pow(cl(p,0,1),1.3),r=Math.max(2,S.sz/2),d=Math.ceil(2*r)+2,ox=Math.round(x-d/2),oy=Math.round(y-d/2),q=S.bb;
grow(ox,oy,ox+d,oy+d);
if(smk.width!==d){smk.width=smk.height=smt.width=smt.height=d;S.carry=false}
if(!S.carry){smx.clearRect(0,0,d,d);smx.drawImage(l.c,ox,oy,d,d,0,0,d,d);S.carry=true}
const K=cl((.28+.5*pp)*S.o,.04,.92),n=Math.max(1,2*r/Math.max(1,S.sz*.12)),k=1-Math.pow(1-K,2.6/n);
const g=stx.createRadialGradient(d/2,d/2,0,d/2,d/2,r);g.addColorStop(0,'#000');g.addColorStop(.6,'rgba(0,0,0,.85)');g.addColorStop(1,'rgba(0,0,0,0)');
const pt=TPR.p||(TPR.p=stx.createPattern(PAPER.tooth(.6),'repeat'));pt.setTransform(new DOMMatrix().translate(-ox,-oy));
stx.globalCompositeOperation='copy';stx.fillStyle=g;stx.fillRect(0,0,d,d);stx.globalCompositeOperation='destination-in';stx.fillStyle=pt;stx.fillRect(0,0,d,d);
const c=l.x;c.save();if(S.clip)c.clip(S.clip);c.translate(ox,oy);c.globalCompositeOperation='destination-out';c.globalAlpha=k;c.drawImage(smt,0,0);
stx.globalCompositeOperation='copy';stx.drawImage(smk,0,0);stx.globalCompositeOperation='destination-in';stx.fillStyle=g;stx.fillRect(0,0,d,d);stx.globalCompositeOperation='source-over';
c.globalCompositeOperation='source-over';c.globalAlpha=k*.16;c.drawImage(smt,0,0);c.restore();
smx.globalAlpha=.3;smx.drawImage(l.c,ox,oy,d,d,0,0,d,d);smx.globalCompositeOperation='destination-out';smx.globalAlpha=.14;smx.fillRect(0,0,d,d);smx.globalCompositeOperation='source-over';smx.globalAlpha=1}
/* ink splatter: droplets thrown ahead of a nib that is flicked really fast (from about 4 px/ms hand speed on screen) */
function splat(x,y,ang,v){const q=S.bb,n=1+Math.floor(rr()*Math.min(5,v*1.4));bx.save();if(S.clip)bx.clip(S.clip);bx.fillStyle=`rgb(${S.rgb})`;
for(let i=0;i<n;i++){const an=ang+(rr()-.5)*.9,ds=S.sz*(.8+rr()*3.5)*Math.min(3,v*.6),px=x+Math.cos(an)*ds,py=y+Math.sin(an)*ds,sz=Math.max(.5,S.sz*(.04+rr()*rr()*.32));
bx.globalAlpha=.75+rr()*.25;bx.beginPath();bx.ellipse(px,py,sz*(1+rr()*1.2),sz,an,0,7);bx.fill();grow(px-3*sz,py-3*sz,px+3*sz,py+3*sz)}bx.restore()}
/* the pen's points are joined by a smooth curve (Catmull-Rom), cut into pieces of about one pixel – long sweeping lines stay round, without corners.
   The curve needs the next point to know where the line goes, so each piece is drawn one pen sample later; lifting the pen draws the last piece. */
function move(x,y,p,v=0,tilt=0){x=Math.round(x*100)/100;y=Math.round(y*100)/100;p=Math.round(p*1e3)/1e3;v=Math.round(v*1e3)/1e3;tilt=Math.round(tilt*1e3)/1e3;S.rec?.push([x,y,p,v,tilt]);S.v=v;S.tilt=tilt;
const q=S.q||(S.q=[]),Z=q[q.length-1];if(!Z){q.push({x,y,p});S.last={x,y,p};dab(x,y,p,0);return}const dx=x-Z.x,dy=y-Z.y,d=Math.hypot(dx,dy);if(!d)return;
if(S.b.kind==='ink'&&!S.ex){S.load=Math.max(.4,S.load-d/5000);if(v>4&&rr()<Math.min(.3,(v-4)*.1))splat(x,y,Math.atan2(dy,dx),v)}
q.push({x,y,p});if(q.length>4)q.shift();if(q.length>=3)curve(q[q.length-4]||q[0],q[q.length-3],q[q.length-2],q[q.length-1])}
function curve(a,b,c,e){const L=Math.hypot(c.x-b.x,c.y-b.y),n=Math.max(1,Math.min(96,Math.ceil(L/1.2)));
for(let i=1;i<=n;i++){const t=i/n,t2=t*t,t3=t2*t,k0=-.5*t3+t2-.5*t,k1=1.5*t3-2.5*t2+1,k2=-1.5*t3+2*t2+.5*t,k3=.5*t3-.5*t2;
seg(k0*a.x+k1*b.x+k2*c.x+k3*e.x,k0*a.y+k1*b.y+k2*c.y+k3*e.y,cl(b.p+(c.p-b.p)*t,0,1))}}
const flush=()=>{const q=S.q;if(q&&q.length>=2){const n=q.length;curve(q[n-3]||q[n-2],q[n-2],q[n-1],q[n-1])}S.q=null};
function seg(x,y,p){const L=S.last,dx=x-L.x,dy=y-L.y,d=Math.hypot(dx,dy);if(!d)return;
const ang=Math.atan2(dy,dx),step=Math.max(1,S.sz*(S.sm||S.rub?.12:S.b.sp));S.ang=ang;let pos=step-S.rem;while(pos<=d){const k=pos/d;S.dd=(S.dist||0)+pos;dab(L.x+dx*k,L.y+dy*k,L.p+(p-L.p)*k,ang);pos+=step}S.rem=d-(pos-step);S.dist=(S.dist||0)+d;S.last={x,y,p}}
/* lifting off (mouse and finger): the line thins out in a short, soft flick in the direction it was going – a real pen does this itself through its pressure.
   Not recorded: every screen adds the same flick when it redraws the stroke */
function tail(s){const L=s.last,a=s.ang||0,len=Math.min(s.sz*1.6,4+s.sz*.6)*(.5+Math.min(1,s.v||0)*.7),rec=s.rec,n=6;s.rec=null;
for(let i=1;i<=n;i++){const k=i/n;move(L.x+Math.cos(a)*len*k,L.y+Math.sin(a)*len*k,Math.max(.02,L.p*(1-k)),s.v,s.tilt)}s.rec=rec}
function begin(x,y,p,o){const l=D.act;if(!l||!l.vis||l.paper||lock&&!o.replay)return false;const seed=o.seed??(Math.random()*2147483647|0);rr=seeded(seed);const rec=[],opts={i:o.i,size:o.size,op:o.op,flow:o.flow,erase:!!o.erase,lift:!!o.lift};const sm=!!o.erase&&l.key==='shade',rb=!!o.erase&&l.key==='sketch';if(o.erase&&!sm&&!rb)return false;
if(sm||rb){S={l,b:BR[sm?1:0],sz:o.size,o:o.op,sm,rub:rb,er:false,ex:true,clip:D.sel?.p||D.gclip,last:null,rem:0,bb:[x,y,x,y],before:crop(l.c,0,0,D.w,D.h),carry:false,rec,seed,opts,rp:!!o.replay,rot:o.rot||0};move(x,y,p);return true}
S={l,b:BR[o.i],sz:o.size,o:o.op,fl:o.flow,rgb:BR[o.i].rgb,er:!!o.erase,ex:!!o.erase,lift:!!o.lift,org:[o.size*.9+rr()*o.size*2+8,rr()*6.28,o.size*.35+rr()*o.size+3,rr()*6.28],clip:D.sel?.p||D.gclip,last:null,rem:0,bb:[x,y,x,y],load:1,v:0,tilt:0,rec,seed,opts,rp:!!o.replay,rot:o.rot||0};move(x,y,p,0,o.tilt||0);return true}
function end(){const s=S;if(!s)return;flush();if(s.lift&&!s.ex&&s.last&&(s.dist||0)>2)tail(s);S=null;rr=Math.random;if(onStroke&&!s.rp&&s.rec)onStroke({l:D.layers.indexOf(s.l),o:s.opts,seed:s.seed,pts:s.rec});const q=s.bb,x=cl(Math.floor(q[0])-2,0,D.w),y=cl(Math.floor(q[1])-2,0,D.h),w=cl(Math.ceil(q[2])+2,0,D.w)-x,h=cl(Math.ceil(q[3])+2,0,D.h)-y;if(w<=0||h<=0)return;
if(s.sm||s.rub){FR[0]=Math.min(FR[0],x);FR[1]=Math.min(FR[1],y);FR[2]=Math.max(FR[2],x+w);FR[3]=Math.max(FR[3],y+h);push([{k:'p',l:s.l,x,y,w,h,b:crop(s.before,x,y,w,h),a:crop(s.l.c,x,y,w,h)}]);onCommit();return}
if(s.b.dry&&!s.er){const lv=Math.round(cl(s.b.dry+Math.min(.35,(s.vs||0)/(s.vn||1)*.15),0,.9)*10)/10,pt=TP['m'+lv]||(TP['m'+lv]=bx.createPattern(PAPER.tooth(lv),'repeat'));   /* felt on paper: the grain shows through, more when the marker runs fast and dry */
pt.setTransform(new DOMMatrix());bx.save();bx.globalCompositeOperation='destination-in';bx.fillStyle=pt;bx.fillRect(x,y,w,h);bx.restore()}
const c=s.l.x,bf=crop(s.l.c,x,y,w,h);FR[0]=Math.min(FR[0],x);FR[1]=Math.min(FR[1],y);FR[2]=Math.max(FR[2],x+w);FR[3]=Math.max(FR[3],y+h);c.save();c.globalAlpha=s.o;c.globalCompositeOperation=s.er?'destination-out':'source-over';c.drawImage(buf,x,y,w,h,x,y,w,h);c.restore();bx.clearRect(x,y,w,h);
push([{k:'p',l:s.l,x,y,w,h,b:bf,a:crop(s.l.c,x,y,w,h)}]);onCommit()}
function cancel(){if(!S)return;markAll();rr=Math.random;if(S.sm||S.rub){S.l.x.clearRect(0,0,D.w,D.h);S.l.x.drawImage(S.before,0,0)}bx.clearRect(0,0,D.w,D.h);S=null}
function render(ctx){FR[0]=FR[1]=1e9;FR[2]=FR[3]=-1e9;ctx.clearRect(0,0,D.w,D.h);D.layers.forEach((l,i)=>{if(!l.vis)return;let src=l.c;
if(S&&S.l===l){sx.globalCompositeOperation='copy';sx.drawImage(l.c,0,0);sx.globalCompositeOperation=S.er?'destination-out':'source-over';sx.globalAlpha=S.o;sx.drawImage(buf,0,0);sx.globalAlpha=1;sx.globalCompositeOperation='source-over';src=scr}
ctx.globalAlpha=l.op;ctx.globalCompositeOperation=MUL(l)?'multiply':'source-over';ctx.drawImage(src,0,0);if(!l.paper)for(const g of D.groups)ctx.drawImage(g.layers[i].c,0,0)});ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';if(D.top)ctx.drawImage(D.top,0,0)}
/* while painting: draw again only the small area the brush touched since the last frame */
function renderPart(ctx){if(FR[2]<FR[0])return;const x=Math.max(0,Math.floor(FR[0])-2),y=Math.max(0,Math.floor(FR[1])-2),w=Math.min(D.w,Math.ceil(FR[2])+2)-x,h=Math.min(D.h,Math.ceil(FR[3])+2)-y;FR[0]=FR[1]=1e9;FR[2]=FR[3]=-1e9;if(w<=0||h<=0)return;
ctx.clearRect(x,y,w,h);D.layers.forEach((l,i)=>{if(!l.vis)return;let src=l.c;
if(S&&S.l===l){sx.clearRect(x,y,w,h);sx.drawImage(l.c,x,y,w,h,x,y,w,h);sx.globalCompositeOperation=S.er?'destination-out':'source-over';sx.globalAlpha=S.o;sx.drawImage(buf,x,y,w,h,x,y,w,h);sx.globalAlpha=1;sx.globalCompositeOperation='source-over';src=scr}
ctx.globalAlpha=l.op;ctx.globalCompositeOperation=MUL(l)?'multiply':'source-over';ctx.drawImage(src,x,y,w,h,x,y,w,h);if(!l.paper)for(const g of D.groups)ctx.drawImage(g.layers[i].c,x,y,w,h,x,y,w,h)});
ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';if(D.top)ctx.drawImage(D.top,x,y,w,h,x,y,w,h)}
const markAll=()=>{FR[0]=0;FR[1]=0;FR[2]=D.w;FR[3]=D.h};
/* small stroke preview of a medium */
function preview(i,c,rgb){const W=c.width,H=c.height,sv=[bx,S],k=cv(W,H);bx=k.getContext('2d');const b=BR[i];
S={l:null,b,sz:cl(b.sz*.55,H*.14,H*.5),o:1,fl:b.fl||1,rgb,last:null,rem:0,bb:[0,0,0,0],load:1,v:.3,tilt:0};
for(let j=0;j<=80;j++){const u=j/80;move(W*.06+u*W*.88,H/2+Math.sin(u*Math.PI*2)*H*.24,.25+.75*Math.sin(u*Math.PI),.3)}
const x=c.getContext('2d');x.clearRect(0,0,W,H);x.drawImage(k,0,0);[bx,S]=sv}
const has=l=>{const t=cv(200,250),x=t.getContext("2d");x.drawImage(l.c,0,0,200,250);const d=x.getImageData(0,0,200,250).data;for(let i=3;i<d.length;i+=4)if(d[i]>1)return true;return false};   /* fine enough that a single thin pencil line counts */
reset(1600,2000);
/* multiplayer: redraw another player's stroke exactly, inside that player's strip */
/* tf = {ox,oy,k}: place a panel somewhere else on the page and scale it (Sweepcomic) */
/* Free roaming: every other player gets a set of layers of their own – only their strokes land there, nobody can paint over or erase another */
const wipe=(l,clip)=>{l.x.save();if(clip)l.x.clip(clip);l.x.clearRect(0,0,D.w,D.h);l.x.restore()};
function group(key){let g=D.groups.find(x=>x.key===key);if(!g){g={key,layers:D.layers.map(l=>l.paper?l:mk(l.name,l.key))};D.groups.push(g)}return g.layers}
/* tf.r = quarter turns clockwise of a W×H source (a painting made sideways is shown upright) */
const turn=(tf,x,y)=>tf.r===1?[tf.H-y,x]:tf.r===2?[tf.W-x,tf.H-y]:tf.r===3?[y,tf.W-x]:[x,y];
function replay(st,clip,tf,key){if(S||!st)return false;
/* a player cleared some of their own layers (Free roaming) */
if(st.k==='wipe'){const L=key==null?D.layers:group(key);for(const i of st.ls||[])if(L[i]&&!L[i].paper)wipe(L[i],clip);markAll();onCommit();return true}if(!st.pts?.length)return false;const l=(key==null?D.layers:group(key))[st.l];if(!l||l.paper)return false;const a=D.act,sel=D.sel,gc=D.gclip,v=l.vis;D.act=l;D.sel=null;D.gclip=clip;l.vis=true;
const pts=tf?st.pts.map(p=>{const[a,b]=turn(tf,p[0],p[1]);return[tf.ox+a*tf.k,tf.oy+b*tf.k,p[2],p[3],p[4]]}):st.pts,o=tf?{...st.o,size:st.o.size*tf.k,rot:(tf.r||0)*Math.PI/2}:st.o;
const[x,y,p,,t]=pts[0];if(begin(x,y,p,{...o,tilt:t,seed:st.seed,replay:true})){for(let i=1;i<pts.length;i++)move(...pts[i]);end()}D.act=a;D.sel=sel;D.gclip=gc;l.vis=v;return true}
return{D,BR,STAGES,preview,renderPart,has,replay,isLocked:()=>lock,onStroke:f=>onStroke=f,lock:v=>lock=v,drawing:()=>!!S,copy:l=>crop(l.c,0,0,D.w,D.h),snap,commit,struct,begin,move,end,cancel,render,hook:f=>hooks.push(f),steps:v=>stepMode=!!v,stepsOn:()=>stepMode,group,
/* park the whole picture while something else is drawn for a moment (timelapse of a game), then bring it back */
save:()=>({w:D.w,h:D.h,layers:D.layers,groups:D.groups,top:D.top,act:D.act,reached:D.reached,sel:D.sel,gclip:D.gclip,H,hi}),
load(o){reset(o.w,o.h);Object.assign(D,{layers:o.layers,groups:o.groups,top:o.top,act:o.act,reached:o.reached,sel:o.sel,gclip:o.gclip});H=o.H;hi=o.hi},turn,
stage(i){const l=D.layers[i+1];if(D.act!==l||i>D.reached)struct(()=>{D.act=l;D.reached=Math.max(D.reached,i)})},
/* selection: list of closed polygons (same winding = union), Path2D for clipping */
setSel(polys){if(!polys||!polys.length){D.sel=null;return}polys=polys.map(q=>{let a=0;for(let i=0;i<q.length;i++){const[x0,y0]=q[i],[x1,y1]=q[(i+1)%q.length];a+=x0*y1-x1*y0}return a<0?q.slice().reverse():q});
const p=new Path2D();for(const q of polys){p.moveTo(...q[0]);for(let i=1;i<q.length;i++)p.lineTo(...q[i]);p.closePath()}D.sel={polys,p}},
selMask(){const c=cv(D.w,D.h),x=c.getContext('2d');x.fillStyle='#fff';x.fill(D.sel.p);return c},
target(){return D.act},
fullMany(list){push(list.map(([l,b])=>({k:'p',l,x:0,y:0,w:D.w,h:D.h,b,a:crop(l.c,0,0,D.w,D.h)})))},
delSel(){if(!D.sel||D.act.key!=='sketch')return false;const l=D.act,b=crop(l.c,0,0,D.w,D.h);l.x.save();l.x.clip(D.sel.p);l.x.clearRect(0,0,D.w,D.h);l.x.restore();push([{k:'p',l,x:0,y:0,w:D.w,h:D.h,b,a:crop(l.c,0,0,D.w,D.h)}]);onCommit();return true},
eraseSketch(){const l=D.layers[1],o=full(l);wipe(l,D.gclip);push([o])},
clear(sc){if(sc.startsWith('new')){const[w,h]=sc.slice(3).split('x');reset(+w,+h);return}
push((sc==='all'?D.layers.filter(l=>!l.paper):[D.act]).map(l=>{const o=full(l);wipe(l,D.gclip);return o}))},
undo(){if(hi>0)H[--hi].slice().reverse().forEach(o=>run(o,0))},redo(){if(hi<H.length)H[hi++].forEach(o=>run(o,1))},
exportCanvas(fx=1,fy=1){const c=cv(D.w,D.h),x=c.getContext('2d');x.translate(fx<0?D.w:0,fy<0?D.h:0);x.scale(fx,fy);render(x);x.setTransform(1,0,0,1,0,0);return c}}})();
