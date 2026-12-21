"use strict";
/* ================= timelapse/ : the whole picture growing, as a small MP4 of 30 seconds at most (WebM only where a browser has neither WebCodecs nor MP4 recording) ================= */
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
/* MP4 in every browser that has WebCodecs (Firefox, Safari, Chrome): each picture is encoded once as H.264 and packed into an MP4 file here –
   no real-time recording, so it is done in seconds. Same timing as record(): pictures spread over up to 28.5 s, the finished one stays 1.5 s.
   Returns false where this browser cannot (then record() makes the video as before). */
const AVC=['avc1.42e028','avc1.4d0028','avc1.640028'];   /* H.264 baseline / main / high, level 4 (enough for 1080 px) */
async function mp4(frames,prog){if(typeof VideoEncoder==='undefined'||typeof VideoFrame==='undefined')return false;
const im0=await createImageBitmap(frames[0]),w=im0.width,h=im0.height;im0.close();let cfg=null;
for(const codec of AVC){const c={codec,width:w,height:h,bitrate:4e6,framerate:FPS,avc:{format:'avc'}};try{if((await VideoEncoder.isConfigSupported(c)).supported){cfg=c;break}}catch(e){}}if(!cfg)return false;
const n=frames.length,body=Math.min(28.5,Math.max(3,n/10))*1e6,TS=90000,at=i=>Math.round((i<n?i*body/n:body+1.5e6)*TS/1e6);   /* start of picture i in 1/90000 s */
const out=[];let desc=null,err=null;const enc=new VideoEncoder({output:(ch,meta)=>{const d=meta?.decoderConfig?.description;if(d&&!desc)desc=new Uint8Array(ArrayBuffer.isView(d)?d.buffer.slice(d.byteOffset,d.byteOffset+d.byteLength):d.slice(0));
const b=new Uint8Array(ch.byteLength);ch.copyTo(b);out.push({b,key:ch.type==='key'})},error:e=>err=e});
try{enc.configure(cfg);for(let i=0;i<n&&!stop&&!err;i++){const bm=await createImageBitmap(frames[i]),t=at(i),d=at(i+1)-t;
const vf=new VideoFrame(bm,{timestamp:Math.round(t*1e6/TS),duration:Math.round(d*1e6/TS)});enc.encode(vf,{keyFrame:i%30===0});vf.close();bm.close();prog(i/n);
while(enc.encodeQueueSize>4)await new Promise(r=>setTimeout(r,5))}if(!stop&&!err)await enc.flush()}catch(e){err=e}finally{if(enc.state!=='closed')enc.close()}
if(stop)return null;if(err||!desc||out.length!==n){console.warn('mp4',err);return false}
return new Blob([mux(w,h,desc,out.map((o,i)=>({...o,d:at(i+1)-at(i)})),TS)],{type:'video/mp4'})}
/* the MP4 file itself: one H.264 track, all pictures in one block, index first so it plays right away */
function mux(w,h,avcC,S,TS){const u32=v=>[v>>>24&255,v>>>16&255,v>>>8&255,v&255],u16=v=>[v>>8&255,v&255],str=t=>[...t].map(c=>c.charCodeAt(0));
const box=(t,...p)=>{const parts=p.map(x=>x instanceof Uint8Array?x:Uint8Array.from(x)),L=8+parts.reduce((a,x)=>a+x.length,0),o=new Uint8Array(L);o.set([...u32(L),...str(t)]);let k=8;for(const x of parts){o.set(x,k);k+=x.length}return o};
const full=(t,v,f,...p)=>box(t,[v,f>>16&255,f>>8&255,f&255],...p),Z=n=>new Array(n).fill(0);
const dur=S.reduce((a,x)=>a+x.d,0),ms=Math.round(dur*1000/TS),M=[...u32(0x10000),...Z(12),...u32(0x10000),...Z(12),...u32(0x40000000)];
const runs=[];for(const x of S){const r=runs[runs.length-1];if(r&&r[1]===x.d)r[0]++;else runs.push([1,x.d])}
const keys=S.map((x,i)=>x.key?i+1:0).filter(Boolean),size=S.reduce((a,x)=>a+x.b.length,0);
const moov=off=>box('moov',full('mvhd',0,0,Z(8),u32(1000),u32(ms),u32(0x10000),u16(0x100),Z(10),M,Z(24),u32(2)),
box('trak',full('tkhd',0,3,Z(8),u32(1),Z(4),u32(ms),Z(8),Z(4),u16(0),Z(2),M,u32(w*65536),u32(h*65536)),
box('mdia',full('mdhd',0,0,Z(8),u32(TS),u32(dur),u16(0x55c4),Z(2)),full('hdlr',0,0,Z(4),str('vide'),Z(12),str('Timelapse'),[0]),
box('minf',full('vmhd',0,1,Z(8)),box('dinf',full('dref',0,0,u32(1),full('url ',0,1))),
box('stbl',full('stsd',0,0,u32(1),box('avc1',Z(6),u16(1),Z(16),u16(w),u16(h),u32(0x480000),u32(0x480000),Z(4),u16(1),Z(32),u16(24),u16(0xffff),box('avcC',avcC))),
full('stts',0,0,u32(runs.length),...runs.map(([c,d])=>[...u32(c),...u32(d)])),full('stss',0,0,u32(keys.length),...keys.map(u32)),
full('stsc',0,0,u32(1),u32(1),u32(S.length),u32(1)),full('stsz',0,0,u32(0),u32(S.length),...S.map(x=>u32(x.b.length))),full('stco',0,0,u32(1),u32(off)))))));
const ftyp=box('ftyp',str('isom'),u32(512),str('isomiso2avc1mp41')),mv=moov(ftyp.length+moov(0).length+8);
const o=new Uint8Array(ftyp.length+mv.length+8+size);o.set(ftyp);o.set(mv,ftyp.length);let k=ftyp.length+mv.length;o.set([...u32(8+size),...str('mdat')],k);k+=8;for(const x of S){o.set(x.b,k);k+=x.b.length}return o}
async function make(){if(busy||E.drawing())return;const d=q('#tld'),P=q('#tlp'),B=q('#tlb'),b=Game.tl();
if(!b&&fr.length<2)return U.msg('Draw something first – the timelapse records your picture as it grows');
if(typeof VideoEncoder==='undefined'&&(typeof MediaRecorder==='undefined'||!HTMLCanvasElement.prototype.captureStream))return U.msg('This browser cannot make videos');
busy=true;stop=false;B.value=0;P.textContent='Getting ready…';d.showModal();
try{let frames=fr.slice();if(b){P.textContent='Drawing every stroke again…';frames=await fromBuild(b,v=>B.value=v*.4);if(stop)return}
const sec=Math.round(Math.min(28.5,Math.max(3,frames.length/10))+1.5);const pg=v=>B.value=(b?.4:0)+v*(b?.6:1);P.textContent=`Making a ${sec} second video…`;let blob=await mp4(frames,pg);
if(blob===false){P.textContent=`Recording a ${sec} second video – keep this tab open…`;blob=await record(frames,pg)}if(!blob)return;
const ext=blob.type.includes('mp4')?'mp4':'webm',a=document.createElement('a'),t=new Date(),z=n=>String(n).padStart(2,'0');a.href=URL.createObjectURL(blob);
a.download=`epil-timelapse-${String(t.getFullYear()).slice(2)}${z(t.getMonth()+1)}${z(t.getDate())}-${z(t.getHours())}${z(t.getMinutes())}.${ext}`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5e3);
U.msg(`Timelapse saved · ${(blob.size/1048576).toFixed(1)} MB`+(ext==='webm'?' · WebM – this browser cannot make MP4':''))}
catch(e){console.error(e);U.msg('The timelapse could not be made')}finally{busy=false;if(d.open)d.close()}}
q('#tl').onclick=make;UI.timelapse=make;   /* used by Sign & save */
q('#tlx').onclick=()=>stop=true;q('#tld').oncancel=e=>{e.preventDefault();stop=true};
return{make,count:()=>fr.length}})();
