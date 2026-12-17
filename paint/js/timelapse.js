"use strict";
/* ================= timelapse/ : the whole picture growing, as a small MP4 of 30 seconds at most ================= */
const Timelapse=(()=>{const E=Engine,D=E.D,U=UI,q=s=>document.querySelector(s),MAXF=300,FPS=30;let fr=[],own=null,tm=0,busy=false,stop=false;
const fit=(w,h)=>{const k=Math.min(1,1080/Math.max(w,h));return{w:Math.round(w*k/2)*2,h:Math.round(h*k/2)*2,k}};
/* the players' brushes are baked in: tip outline in their colour with a small name tag */
function marks(x,k,L){for(const m of L||[]){const b=E.BR[m.i]||E.BR[0],r=Math.max(7/k,m.s/2),nib=!m.e&&b.asp,ry=nib?Math.max(3/k,r*b.asp):r;x.save();x.translate(m.x,m.y);
x.save();if(nib)x.rotate(b.nib);x.strokeStyle=m.col;x.lineWidth=2.5/k;x.beginPath();if(!m.e&&b.rect)x.rect(-r,-ry,2*r,2*ry);else x.ellipse(0,0,r,ry,0,0,7);x.stroke();x.restore();
x.font=`600 ${12/k}px system-ui,sans-serif`;const tw=x.measureText(m.name).width,lx=r+4/k,ly=Math.min(ry,24/k);x.fillStyle=m.col;x.globalAlpha=.92;x.fillRect(lx,ly,tw+12/k,17/k);x.globalAlpha=1;x.fillStyle='#fff';x.fillText(m.name,lx+6/k,ly+12.5/k);x.restore()}}
function shot(paperOnly,mk){const{w,h,k}=fit(D.w,D.h),c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.setTransform(k,0,0,k,0,0);
if(paperOnly)x.drawImage(D.layers[0].c,0,0);else{E.render(x);marks(x,k,mk)}return new Promise(r=>c.toBlob(b=>r(b),'image/jpeg',.82))}
/* while you draw: a small picture after every change (at most every 0.6 s). A new canvas starts a new timelapse; very long sessions keep every second picture */
function note(){if(busy)return;clearTimeout(tm);tm=setTimeout(async()=>{if(busy)return;if(E.drawing())return note();
if(D.layers[0]!==own){own=D.layers[0];fr=[await shot(true)]}const o=own,b=await shot(false,typeof Game!=='undefined'?Game.marks():[]);if(o!==own||!b||busy)return;fr.push(b);if(fr.length>MAXF)fr=fr.filter((_,i)=>i%2===0||i===fr.length-1)},600)}
E.hook(note);
/* a finished game: every stroke of every player is drawn again, in the order it was made */
async function fromBuild(b,prog){const sv=E.save(),out=[];try{E.clear(b.page);b.pre?.();const N=b.ops.length,n=Math.min(N,360)+1;let k=0;
const at={},who=b.who||(()=>({name:'',col:'#888'}));   /* where each player's brush was last, in page coordinates */
for(let i=0;i<n&&!stop;i++){const to=n>1?Math.round(i*N/(n-1)):N;while(k<to){const[o,c,t,key,pid]=b.ops[k++];E.replay(o,c,t,key);
if(pid!=null){const q=o.pts?.[o.pts.length-1];if(q){const[a,bb]=t?E.turn(t,q[0],q[1]):q,kk=t?.k||1;at[pid]={x:t?t.ox+a*kk:a,y:t?t.oy+bb*kk:bb,s:(o.o?.size||o.size||10)*kk,i:o.o?.i??0,e:!!o.o?.erase,f:i}}}}
const last=i===n-1;if(last)await b.top(D.top.getContext('2d'));out.push(await shot(false,last?[]:Object.entries(at).filter(([,m])=>i-m.f<10).map(([pid,m])=>({...m,...who(pid)}))));prog(i/n);if(i%3===2)await new Promise(r=>setTimeout(r))}}
finally{E.load(sv);U.dirty()}return out}
/* the pictures are played into a video: spread over up to 28.5 s, then the finished picture stays for 1.5 s */
async function record(frames,prog){const im0=await createImageBitmap(frames[0]),w=im0.width,h=im0.height,c=document.createElement('canvas');c.width=w;c.height=h;c.style.cssText='position:fixed;left:-99999px;top:0';document.body.append(c);
const x=c.getContext('2d');x.drawImage(im0,0,0);
const type=['video/mp4;codecs=avc1.42E01E','video/mp4;codecs=avc1','video/mp4','video/webm;codecs=vp9','video/webm'].find(t=>MediaRecorder.isTypeSupported(t));if(!type){c.remove();throw new Error('no video')}
const st=c.captureStream(FPS),rec=new MediaRecorder(st,{mimeType:type,videoBitsPerSecond:2e6}),ch=[];rec.ondataavailable=e=>e.data.size&&ch.push(e.data);const fin=new Promise(r=>rec.onstop=r);rec.start(500);
const n=frames.length,body=Math.min(28.5,Math.max(3,n/10))*1000,end=body+1500,t0=performance.now(),wait=t=>new Promise(r=>setTimeout(r,Math.max(0,t-performance.now())));let last=im0;
for(let i=1;i<n&&!stop;i++){const bm=await createImageBitmap(frames[i]);await wait(t0+i*body/n);x.drawImage(bm,0,0);last?.close();last=bm;prog(i/n)}
while(!stop&&performance.now()-t0<end){await wait(performance.now()+1000/FPS);if(last)x.drawImage(last,0,0);prog(Math.min(1,(performance.now()-t0)/end))}
last?.close();rec.stop();await fin;st.getTracks().forEach(t=>t.stop());c.remove();return stop?null:new Blob(ch,{type:type.split(';')[0]})}
async function make(){if(busy||E.drawing())return;const d=q('#tld'),P=q('#tlp'),B=q('#tlb'),b=Game.tl();
if(!b&&fr.length<2)return U.msg('Draw something first – the timelapse records your picture as it grows');
if(typeof MediaRecorder==='undefined'||!HTMLCanvasElement.prototype.captureStream)return U.msg('This browser cannot make videos');
busy=true;stop=false;B.value=0;P.textContent='Getting ready…';d.showModal();
try{let frames=fr.slice();if(b){P.textContent='Drawing every stroke again…';frames=await fromBuild(b,v=>B.value=v*.4);if(stop)return}
const sec=Math.round(Math.min(28.5,Math.max(3,frames.length/10))+1.5);P.textContent=`Recording a ${sec} second video – keep this tab open…`;
const blob=await record(frames,v=>B.value=(b?.4:0)+v*(b?.6:1));if(!blob)return;
const ext=blob.type.includes('mp4')?'mp4':'webm',a=document.createElement('a'),t=new Date(),z=n=>String(n).padStart(2,'0');a.href=URL.createObjectURL(blob);
a.download=`epil-timelapse-${String(t.getFullYear()).slice(2)}${z(t.getMonth()+1)}${z(t.getDate())}-${z(t.getHours())}${z(t.getMinutes())}.${ext}`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5e3);
U.msg(`Timelapse saved · ${(blob.size/1048576).toFixed(1)} MB`+(ext==='webm'?' · WebM – this browser cannot make MP4':''))}
catch(e){console.error(e);U.msg('The timelapse could not be made')}finally{busy=false;if(d.open)d.close()}}
q('#tl').onclick=make;UI.timelapse=make;   /* used by Sign & save */
q('#tlx').onclick=()=>stop=true;q('#tld').oncancel=e=>{e.preventDefault();stop=true};
return{make,count:()=>fr.length}})();
