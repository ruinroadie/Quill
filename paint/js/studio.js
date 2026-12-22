"use strict";
/* ================= studio/ : view-only painter checks – flip, guides, blur, navigator (never change the artwork) ================= */
const Studio=(()=>{const E=Engine,ov=$('#ov'),nav=$('#navw'),nc=nav.querySelector('canvas'),nx=nc.getContext('2d'),KEY='quill.studio';
const T={blur:false};let P={valMode:'gray',guides:false,set:{thirds:true},gridOp:70,gridCol:'auto',spiral:0,blurAmt:6,nav:false,nw:null,ref:false,rw:null,adj:{ev:0,gamma:1,sat:1},adjOn:true,gx:{r:0,s:100,x:0,y:0},navFlip:true};
try{Object.assign(P,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(P))}catch(e){}};
const IC={val:'<circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor"/>',flip:'<path d="M12 3v18M9 7 4 17h5zM15 7l5 10h-5z"/>',
guides:'<path d="M1.5 5.5h21v13h-21z" stroke-opacity=".35"/><path d="M1.5 18.5A13 13 0 0 1 14.5 5.5A8 8 0 0 1 22.5 13.5A5 5 0 0 1 17.5 18.5A3 3 0 0 1 14.5 15.5A2 2 0 0 1 16.5 13.5"/>',blur:'<circle cx="12" cy="12" r="8" stroke-dasharray="2.2 2.6"/><circle cx="12" cy="12" r="3.5"/>',
nav:'<rect x="3" y="5" width="18" height="14" rx="1.5"/><rect x="11" y="10" width="6.5" height="5.5"/>',adj:'<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>',ref:'<rect x="3" y="4" width="18" height="16" rx="1.5"/><circle cx="9" cy="10" r="2"/><path d="m3 18 6-5 4 3 3-2 5 4"/>'};
const GD=[['thirds','Rule of thirds'],['phi','Golden ratio'],['spiral','Golden spiral'],['diag','Diagonals'],['center','Center'],['grid','Notebook grid']];
const el=(t,a={},...c)=>{const e=document.createElement(t);for(const k in a)k.startsWith('on')?e[k]=a[k]:e.setAttribute(k,a[k]);e.append(...c);return e};
const seg=(opts,get,set,multi)=>{const w=el('div',{class:'seg'}),bs=opts.map(([v,l])=>el('button',{onclick:()=>{set(v);up()}},l));const up=()=>bs.forEach((b,i)=>b.classList.toggle('on',get(opts[i][0])));up();w.append(...bs);w.up=up;return w};
const range=(lab,min,max,get,set)=>{const i=el('input',{type:'range',min,max}),o=el('output');i.value=get();o.textContent=get();i.oninput=()=>{set(+i.value);o.textContent=i.value};return el('div',{class:'row'},el('span',{},lab),i,o)};
/* hold-to-peek: tap toggles, holding longer than 350 ms shows it only while held */
const H={};const press=(k,down)=>{const h=H[k]||(H[k]={});if(down){if(h.t)return;h.t=performance.now();h.was=T[k];T[k]=!T[k]}else{if(!h.t)return;if(performance.now()-h.t>350)T[k]=h.was;h.t=0}sync()};
const B={},pops=[];
function tool(id,label,key,tip,popFn,{hold}={}){const b=el('button',{title:tip,'aria-label':label});b.innerHTML=`<svg viewBox="0 0 24 24">${IC[id]}</svg><span>${label}</span>`;
if(hold){b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);press(id,true)};b.onpointerup=b.onpointercancel=()=>press(id,false)}else b.onclick=()=>act(id);
const sb=el('div',{class:'sb'},b),g=el('div',{class:'sg'},sb);B[id]=b;
if(popFn){const p=el('div',{class:'pop',hidden:''},...popFn());const m=el('button',{class:'more',title:label+' options','aria-label':label+' options',onclick:()=>{const h=p.hidden;pops.forEach(q=>q.hidden=true);p.hidden=!h;guides()}});sb.append(m);g.append(p);pops.push(p)}
($('#st-'+id)||document.body).append(g)}
const act=id=>{if(id==='flip')Input.flip('f');else if(id==='guides'){P.guides=!P.guides;if(P.guides&&!GD.some(([k])=>P.set[k]))P.set.thirds=true;save();sync()}else if(id==='nav'){P.nav=!P.nav;save();sync()}else if(id==='ref'){P.ref=!P.ref;save();sync()}else if(id==='adj'){P.lutOpen=!P.lutOpen;save();sync()}};
let flipSeg;tool('flip','Flip H','M','Flip – mirror the view to spot drawing mistakes with fresh eyes. Your painting is not changed.',
()=>[el('h4',{},'Mirror'),flipSeg=seg([['f','Horizontal'],['fy','Vertical']],a=>View[a]<0,a=>Input.flip(a),1)]);
let gSeg,colSeg,gxRows=[],adjHook=null;
/* fine slider bound to an object key; double-click resets it */
const DEF={r:0,s:100,x:0,y:0,ev:0,gamma:1,sat:1};
const rf=(lab,min,max,step,o,k,fmt,after,endless)=>{const i=el('input',{type:'range',min,max,step}),out=el('output',{style:'width:42px'});const mid=()=>{const h=(max-min)/2;i.min=o[k]-h;i.max=+o[k]+h};
const up=()=>{if(endless&&!i.matches(':active')&&(o[k]<+i.min+1||o[k]>+i.max-1))mid();i.value=o[k];out.textContent=fmt(+o[k])};if(endless)i.onchange=()=>{mid();up()};
i.oninput=()=>{o[k]=+i.value;if(after)after();save();up();sync()};i.ondblclick=()=>{o[k]=DEF[k];save();up();sync()};up();const r=el('div',{class:'row',title:'Double-click to reset'},el('span',{},lab),i,out);r.up=up;return r};
/* guide size in doublings: the slider re-centres after every drag, so it zooms in and out without an end */
const zoomRow=()=>{const i=el('input',{type:'range',step:.02}),out=el('output',{style:'width:52px'}),oct=()=>Math.log2(P.gx.s/100);
const mid=()=>{const v=oct();i.min=v-2;i.max=v+2;i.value=v};const up=()=>{out.textContent=Math.round(P.gx.s)+'%';if(!i.matches(':active'))mid()};
i.oninput=()=>{P.gx.s=Math.min(1e5,Math.max(2,100*2**+i.value));save();up();sync()};i.onchange=mid;i.ondblclick=()=>{P.gx.s=100;save();mid();up();sync()};
const r=el('div',{class:'row',title:'Double-click to reset'},el('span',{},'Scale'),i,out);r.up=up;up();return r};
tool('guides','Guide','O','Guides – composition overlays like the rule of thirds and golden ratio. Only shown on screen, never painted or exported.',
()=>[el('button',{class:'letter',title:'Turn on the notebook grid and write someone a letter',onclick:()=>{GD.forEach(([q])=>P.set[q]=q==='grid');P.guides=true;save();sync();UI.msg?.('Notebook grid on – write a letter to someone ✉')}},'✉ Write a letter'),el('h4',{},'Show'),gSeg=seg(GD,k=>!!P.set[k],k=>{P.set[k]=!P.set[k];P.guides=GD.some(([q])=>P.set[q]);save();sync()}),
el('button',{title:'Turn the golden spiral to start in another corner',onclick:()=>{P.spiral=(P.spiral+1)%4;P.set.spiral=P.guides=true;save();sync()}},'↻ Spiral corner'),el('h4',{},'Own composition'),...(gxRows=[rf('Rotate',-180,180,1,P.gx,'r',v=>Math.round(v)+'°'),zoomRow(),rf('Move X',-50,50,.5,P.gx,'x',v=>Math.round(v)+'%',0,1),rf('Move Y',-50,50,.5,P.gx,'y',v=>Math.round(v)+'%',0,1)]),el('button',{onclick:()=>{Object.assign(P.gx,{r:0,s:100,x:0,y:0});save();sync()}},'Reset position'),el('small',{},'Move as far as you like – keep sliding, the slider follows. Reset brings it back.'),
range('Opacity',10,100,()=>P.gridOp,v=>{P.gridOp=v;save();sync()}),el('h4',{},'Line color'),colSeg=seg([['auto','Auto'],['light','Light'],['dark','Dark'],['accent','Accent']],v=>P.gridCol===v,v=>{P.gridCol=v;save();sync()})]);
tool('blur','Blur','Q','Blur check – like squinting at your painting: shows whether the big shapes still read. Tap to toggle, hold to peek.',
()=>[range('Strength',2,20,()=>P.blurAmt,v=>{P.blurAmt=v;T.blur=true;sync()}),el('small',{},'Details disappear – what remains is your composition.')],{hold:1});
tool('adj','Viewer','V','Viewer – slides in a strip below the toolbar with exposure and gamma, like Nuke’s viewer. A preview only: your drawing and the export never change.');
tool('nav','Navigator','N','Navigator – opens a small window with the whole canvas. Click or drag in it to move the view; drag its title to move it, its corner to resize it.');
tool('ref','Reference','P','Reference – a window for reference pictures: load, paste or drop images, mirror them or check their values.');
document.addEventListener('pointerdown',e=>{if(!e.target.closest('.sg')&&pops.some(p=>!p.hidden)){pops.forEach(p=>p.hidden=true);guides()}});
/* golden spiral: true quarter circles in a golden rectangle of long side φ and short side 1 – never stretched to the canvas.
   Turning a quarter and shrinking by φ around the pole maps the spiral onto itself, so it runs on inwards and outwards. */
const PHI=1.6180339887,SP=(()=>{const P0=[1.1708204,.7236068],turnk=(p,k)=>{let x=p[0]-P0[0],y=p[1]-P0[1];for(let n=((k%4)+4)%4;n;n--)[x,y]=[-y,x];const s=PHI**-k;return[P0[0]+x*s,P0[1]+y*s]},f=p=>+p[0].toFixed(7)+' '+ +p[1].toFixed(7);
let d='',l='';for(let k=-16;k<30;k++){const a=turnk([0,1],k),e=turnk([0,1],k+1),r=PHI**-k;d+=(d?'':'M'+f(a))+`A${r} ${r} 0 0 1 ${f(e)}`;l+=`M${f(e)}L${f(turnk([1,1],k))}`}return[d,l]})();
function guides(){const{w,h}=E.D;ov.setAttribute('width',w);ov.setAttribute('height',h);ov.setAttribute('viewBox',`0 0 ${w} ${h}`);
const gp=B.guides?.closest('.sg')?.querySelector('.pop'),open=gp&&!gp.hidden;ov.style.display=P.guides||open?'':'none';if(!P.guides&&!open)return;const on=P.guides;
ov.classList.toggle('auto',P.gridCol==='auto');ov.style.color=P.gridCol==='accent'?'var(--ac)':P.gridCol==='dark'?'#000':'#fff';ov.style.opacity=P.gridOp/100;
const gt=P.gx,vb=vw.getBoundingClientRect(),far=Math.max(...[[0,0],[1,0],[0,1],[1,1]].map(([i,j])=>{const[x,y]=View.toDoc(vb.left+i*vb.width,vb.top+j*vb.height);return Math.hypot(x-w/2,y-h/2)})),L=(Math.abs(gt.x)/100*w+Math.abs(gt.y)/100*h+w+h+far)*100/gt.s,v=x=>`M${x} ${-L}V${h+L}`,hz=y=>`M${-L} ${y}H${w+L}`,g=.381966;let o='';
if(on&&P.set.grid){let c=Math.max(4,Math.min(w,h)/36);while((Math.max(w,h)/2+L)/c>250)c*=2;const x0=w/2-Math.ceil((w/2+L)/c)*c,y0=h/2-Math.ceil((h/2+L)/c)*c;let d='';for(let x=x0;x<=w+L;x+=c)d+=v(+x.toFixed(2));for(let y=y0;y<=h+L;y+=c)d+=hz(+y.toFixed(2));o+=`<path class="grid" d="${d}"/>`}
if(on&&P.set.thirds)o+=`<path d="${v(w/3)+v(2*w/3)+hz(h/3)+hz(2*h/3)}"/>`;
if(on&&P.set.phi)o+=`<path d="${v(w*g)+v(w*(1-g))+hz(h*g)+hz(h*(1-g))}"/>`;
if(on&&P.set.diag){const t=L/Math.min(w,h)+1;o+=`<path d="M${-t*w} ${-t*h}L${(1+t)*w} ${(1+t)*h}M${(1+t)*w} ${-t*h}L${-t*w} ${(1+t)*h}"/>`}
if(on&&P.set.center)o+=`<path d="${v(w/2)+hz(h/2)}"/>`;
const cx=w/2+gt.x/100*w,cy=h/2+gt.y/100*h,inner=o;o='';
if(on&&P.set.spiral){const fx=P.spiral&1?-1:1,fy=P.spiral&2?-1:1,pt=h>w,u=pt?Math.min(w,h/PHI):Math.min(h,w/PHI),rw=u*(pt?1:PHI),rh=u*(pt?PHI:1);
o+=`<g transform="translate(${w/2} ${h/2}) scale(${fx} ${fy}) translate(${-rw/2} ${-rh/2}) matrix(${pt?`0 ${u} ${u} 0`:`${u} 0 0 ${u}`} 0 0)"><path d="${SP[0]}"/><path class="thin" d="${SP[1]}"/></g>`}
o=`<g transform="translate(${cx} ${cy}) rotate(${gt.r}) scale(${gt.s/100}) translate(${-w/2} ${-h/2})">${inner+o}</g>`;
/* while the guide options are open: the anchor the guides turn and scale around – red dot and crosshair, turned with the guides */
const k=1/(View.s||1),anc=open?`<g class="anc" style="--k:${1.3*k}" transform="translate(${cx} ${cy}) rotate(${gt.r})"><path d="M${-4*(w+h)} 0H${4*(w+h)}M0 ${-4*(w+h)}V${4*(w+h)}"/><circle r="${7*k}" fill="#d3473f" stroke="#fff" stroke-width="${2*k}"/></g>`:'';
ov.innerHTML=(P.gridCol==='auto'?`<g class="halo">${o}</g>${o}`:o)+anc}
/* filters on the displayed canvas only */
const adjOn=()=>(P.adj.ev!==0||P.adj.gamma!==1||P.adj.sat!==1);
function lut(){const k=2**P.adj.ev,q=P.adj.sat,L=[.2126,.7152,.0722],m=[];for(let r=0;r<3;r++){for(let c=0;c<3;c++)m.push(k*(L[c]*(1-q)+(r===c?q:0)));m.push(0,0)}m.push(0,0,0,1,0);
$('#vadjm').setAttribute('values',m.map(v=>+v.toFixed(5)).join(' '));$('#vadjg').querySelectorAll('*').forEach(f=>f.setAttribute('exponent',(1/P.adj.gamma).toFixed(4)))}
function filters(){const f=[];if(adjOn()){lut();f.push('url(#vadj)')}const nf=f.join(' ');
if(T.blur)f.push(`blur(${(P.blurAmt/View.s).toFixed(2)}px)`);if(typeof Studio!=='undefined'&&Studio.fx)f.push(Studio.fx);cvEl.style.filter=f.join(' ');nc.style.filter=nf}
/* navigator – floating window: drag the title to move, the corner to resize */
let nt=0;const wb=nav.querySelector('.wb');
function paint(){if(!P.nav||nt)return;nt=setTimeout(()=>{nt=0;const{w,h}=E.D,aw=wb.clientWidth-12,ah=wb.clientHeight-12;if(aw<10||ah<10)return;
const s=Math.min(aw/w,ah/h),r=devicePixelRatio||1,W=Math.max(1,Math.round(w*s)),Hh=Math.max(1,Math.round(h*s));nc.style.width=W+'px';nc.style.height=Hh+'px';
if(nc.width!==Math.round(W*r)||nc.height!==Math.round(Hh*r)){nc.width=Math.round(W*r);nc.height=Math.round(Hh*r)}
const k=nc.width/w;nx.fillStyle='#fff';nx.fillRect(0,0,nc.width,nc.height);nx.drawImage(cvEl,0,0,nc.width,nc.height);
const b=vw.getBoundingClientRect(),q=[[0,0],[b.width,0],[b.width,b.height],[0,b.height]].map(([x,y])=>View.toDoc(b.left+x,b.top+y));
nx.beginPath();q.forEach(([x,y],i)=>nx[i?'lineTo':'moveTo'](x*k,y*k));nx.closePath();nx.lineWidth=3*r;nx.strokeStyle='#0009';nx.stroke();nx.lineWidth=1.5*r;nx.strokeStyle=getComputedStyle(document.documentElement).getPropertyValue('--ac');nx.stroke();
nc.style.transform=`scale(${P.navFlip?View.f:1},${View.fy})`},E.drawing()?300:40)}
const goNav=e=>{const r=nc.getBoundingClientRect(),{w,h}=E.D;let u=(e.clientX-r.left)/r.width*w,v=(e.clientY-r.top)/r.height*h;if(P.navFlip&&View.f<0)u=w-u;if(View.fy<0)v=h-v;
const b=vw.getBoundingClientRect(),p=View.m().transformPoint({x:u,y:v});View.x+=b.width/2-p.x;View.y+=b.height/2-p.y;View.apply()};
$('#nfl').onclick=()=>{P.navFlip=!P.navFlip;save();sync()};
let nd=false;wb.onpointerdown=e=>{nd=true;wb.setPointerCapture(e.pointerId);goNav(e)};wb.onpointermove=e=>{if(nd)goNav(e)};wb.onpointerup=wb.onpointercancel=()=>nd=false;
let zTop=15;
function win(el,key,def,onMove){const G=()=>P[key]||(P[key]=def());
const place=()=>{const g=G();g.w=cl(g.w,170,innerWidth-16);g.h=cl(g.h,140,innerHeight-16);g.x=cl(g.x,8,innerWidth-g.w-8);g.y=cl(g.y,8,innerHeight-g.h-8);Object.assign(el.style,{left:g.x+'px',top:g.y+'px',width:g.w+'px',height:g.h+'px'})};
const drag=(h,fn)=>{let st=null;h.onpointerdown=e=>{if(e.target.closest('button'))return;e.preventDefault();h.setPointerCapture(e.pointerId);st={x:e.clientX,y:e.clientY,g:{...G()}}};
h.onpointermove=e=>{if(!st)return;fn(G(),st.g,e.clientX-st.x,e.clientY-st.y);place();onMove()};h.onpointerup=h.onpointercancel=()=>{if(st){st=null;save()}}};
drag(el.querySelector('.wt'),(g,g0,mx,my)=>{g.x=g0.x+mx;g.y=g0.y+my});drag(el.querySelector('.wr'),(g,g0,mx,my)=>{g.w=g0.w+mx;g.h=g0.h+my});
el.addEventListener('pointerdown',()=>el.style.zIndex=++zTop,true);addEventListener('resize',()=>{if(!el.hidden)place()});return place}
const placeNav=win(nav,'nw',()=>({w:280,h:230,x:innerWidth-310,y:innerHeight-320}),paint);
nav.querySelector('.x').onclick=()=>act('nav');new ResizeObserver(()=>paint()).observe(wb);
/* reference window – load, paste or drop pictures; mirror and value check per picture */
const rw=$('#refw'),rb=rw.querySelector('.wb'),rcv=rb.querySelector('canvas'),rx=rcv.getContext('2d'),RF=[],kn={};let ri=0;
rw.querySelectorAll('.knob').forEach(b=>kn[b.dataset.k]=b);
const placeRef=win(rw,'rw',()=>({w:340,h:300,x:Math.max(8,innerWidth-680),y:90}),()=>drawRef());
rw.querySelector('.x').onclick=()=>act('ref');
function addImg(f){if(!f||!/^image\//.test(f.type))return;const im=new Image();im.onload=()=>{RF.push({im,fx:1,val:false,v:null});ri=RF.length-1;if(!P.ref){P.ref=true;save();sync()}else refUI()};im.src=URL.createObjectURL(f)}
const fitRef=r=>{const W=rb.clientWidth,H=rb.clientHeight,iw=r.im.naturalWidth,ih=r.im.naturalHeight,k=Math.min(W/iw,H/ih)*.94;r.v={s:k,x:(W-iw*k)/2,y:(H-ih*k)/2}};
function drawRef(){const d=devicePixelRatio||1,W=rb.clientWidth,H=rb.clientHeight;if(!W||!H)return;if(rcv.width!==Math.round(W*d)||rcv.height!==Math.round(H*d)){rcv.width=Math.round(W*d);rcv.height=Math.round(H*d)}
rx.setTransform(d,0,0,d,0,0);rx.clearRect(0,0,W,H);const r=RF[ri];if(!r)return;if(!r.v)fitRef(r);const{s:k,x,y}=r.v,iw=r.im.naturalWidth*k,ih=r.im.naturalHeight*k;rx.imageSmoothingQuality='high';
if(r.fx<0){rx.translate(x+iw,y);rx.scale(-1,1);rx.drawImage(r.im,0,0,iw,ih)}else rx.drawImage(r.im,x,y,iw,ih);rcv.style.filter=r.val?'grayscale(1)':''}
function refUI(){const r=RF[ri],n=RF.length;$('#rempty').hidden=!!n;kn.flip.hidden=kn.val.hidden=kn.del.hidden=!n;kn.prev.hidden=kn.next.hidden=n<2;
if(r){kn.flip.classList.toggle('on',r.fx<0);kn.val.classList.toggle('on',r.val)}$('#rcount').textContent=n>1?`${ri+1} / ${n}`:'';drawRef()}
kn.add.onclick=()=>$('#rfile').click();$('#rfile').onchange=e=>{[...e.target.files].forEach(addImg);e.target.value=''};
kn.flip.onclick=()=>{RF[ri].fx*=-1;refUI()};kn.val.onclick=()=>{RF[ri].val=!RF[ri].val;refUI()};
kn.prev.onclick=()=>{ri=(ri-1+RF.length)%RF.length;refUI()};kn.next.onclick=()=>{ri=(ri+1)%RF.length;refUI()};
kn.del.onclick=()=>{RF.splice(ri,1);ri=Math.max(0,Math.min(ri,RF.length-1));refUI()};
const rloc=e=>{const b=rb.getBoundingClientRect();return[e.clientX-b.left,e.clientY-b.top]};
let rd=null;rb.onpointerdown=e=>{if(e.target.closest('.knobs')||!RF[ri])return;rb.setPointerCapture(e.pointerId);rd={x:e.clientX,y:e.clientY}};
rb.onpointermove=e=>{if(!rd)return;const v=RF[ri].v;v.x+=e.clientX-rd.x;v.y+=e.clientY-rd.y;rd.x=e.clientX;rd.y=e.clientY;drawRef()};
rb.onpointerup=rb.onpointercancel=()=>{rd=null};
rb.addEventListener('wheel',e=>{e.preventDefault();const r=RF[ri];if(!r)return;const[lx,ly]=rloc(e),v=r.v,ns=cl(v.s*Math.exp(-e.deltaY*.0015),.02,40);v.x=lx-(lx-v.x)*ns/v.s;v.y=ly-(ly-v.y)*ns/v.s;v.s=ns;drawRef()},{passive:false});
rb.ondblclick=e=>{if(RF[ri]&&!e.target.closest('.knobs')){fitRef(RF[ri]);drawRef()}};new ResizeObserver(()=>drawRef()).observe(rb);
addEventListener('resize',()=>{if(P.guides)guides()});
addEventListener('dragover',e=>{e.preventDefault();rw.classList.add('drop')});addEventListener('dragleave',e=>{if(!e.relatedTarget)rw.classList.remove('drop')});
addEventListener('drop',e=>{e.preventDefault();rw.classList.remove('drop');[...(e.dataTransfer?.files||[])].forEach(addImg)});
addEventListener('paste',e=>{const it=[...(e.clipboardData?.items||[])].filter(i=>i.type.startsWith('image/'));if(it.length){e.preventDefault();it.forEach(i=>addImg(i.getAsFile()))}});
function sync(){B.blur.classList.toggle('on',T.blur);B.flip.classList.toggle('on',View.f<0||View.fy<0);B.guides.classList.toggle('on',P.guides);B.nav.classList.toggle('on',P.nav);B.ref.classList.toggle('on',P.ref);gxRows.forEach(r=>r.up());B.adj.classList.toggle('on',!!P.lutOpen);B.adj.classList.toggle('dot',!P.lutOpen&&adjOn());adjHook?.();
flipSeg?.up();$('#nfl').classList.toggle('on',P.navFlip);gSeg?.up();colSeg?.up();nav.hidden=!P.nav;if(P.nav)placeNav();rw.hidden=!P.ref;if(P.ref){placeRef();refUI()}filters();guides();paint()}
View.on.push(()=>{ov.style.transform=cvEl.style.transform;if(P.guides||B.guides?.closest('.sg')?.querySelector('.pop:not([hidden])'))guides();filters();paint()});
const KEYS={q:'blur'};
return{fx:'',sync,paint,adj:{v:()=>P.adj,open:()=>!!P.lutOpen,live:()=>adjOn(),set(k,v){P.adj[k]=v;P.adjOn=true;save();sync()},toggle(){act('adj')},reset(){Object.assign(P.adj,{ev:0,gamma:1,sat:1});P.adjOn=true;save();sync()},hook(f){adjHook=f;f()}},release(){Object.keys(H).forEach(k=>press(k,false))},
key(k,down,e){if(KEYS[k]){if(!(down&&e.repeat))press(KEYS[k],down);return true}if(!down)return false;
if(k==='m'){Input.flip('f');return true}if(k==='o'){act('guides');return true}if(k==='p'){act('ref');return true}if(k==='v'){act('adj');return true}if(k==='n'){act('nav');return true}return false}}})();
