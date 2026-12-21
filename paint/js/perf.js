"use strict";
/* ================= perf/ : add ?perf to the address for a small meter at the bottom left (compare devices; does nothing otherwise) ================= */
/* fps · time to draw the screen per frame (average and worst) · time the brushes need per frame · pen reports per second */
(()=>{if(!/[?&]perf\b/.test(location.search))return;const E=Engine,el=document.createElement('div');
el.style.cssText='position:fixed;left:8px;bottom:8px;z-index:9999;font:11px/1.4 ui-monospace,Menlo,monospace;background:#000d;color:#fff;padding:6px 9px;border-radius:8px;pointer-events:none;white-space:pre';document.body.append(el);
let fr=0,scr=[],br=0,pts=0,evs=0,t0=performance.now();
const time=(k,add)=>{const f=E[k];E[k]=function(...a){const t=performance.now(),r=f.apply(this,a);add(performance.now()-t);return r}};
time('renderPart',d=>scr.push(d));time('render',d=>scr.push(d));time('move',d=>br+=d);
vw.addEventListener('pointermove',e=>{if(!e.buttons)return;evs++;pts+=e.getCoalescedEvents?.().length||1},{passive:true});
const feat=`coalesced ${'getCoalescedEvents' in PointerEvent.prototype?'yes':'no'} · raw ${'onpointerrawupdate' in window?'yes':'no'}`;
const loop=t=>{fr++;const s=(t-t0)/1000;if(s>=1){const n=scr.length,avg=n?scr.reduce((a,b)=>a+b)/n:0,mx=n?Math.max(...scr):0;
el.textContent=`${Math.round(fr/s)} fps · screen ${avg.toFixed(1)} ms (max ${mx.toFixed(1)})\nbrush ${(br/fr).toFixed(1)} ms/frame · pen ${Math.round(pts/s)}/s in ${Math.round(evs/s)} events\n${feat}`;
fr=0;scr=[];br=0;pts=0;evs=0;t0=t}requestAnimationFrame(loop)};requestAnimationFrame(loop)})();
