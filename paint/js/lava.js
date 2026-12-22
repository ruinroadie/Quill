"use strict";
/* ================= lava/ : Lava mode – no flip, no guides, and every tool runs out. Lasts until a new canvas.
   Hangs only on Engine.begin/move/clear and UI.fresh; redraws of strokes (replay) never cost anything. ================= */
const Lava=(()=>{const E=Engine,D=E.D,U=UI,q=s=>document.querySelector(s);
/* reserve of each tool, in canvas widths of line drawn at the tool's usual size – tune the game here */
const T=[{k:'sketch',n:'Pencil',b:60,gone:'Your pencil is worn down to the stub'},{k:'shade',n:'Charcoal',b:30,gone:'The charcoal has crumbled away'},{k:'mark',n:'Marker',b:35,gone:'The marker has run dry'},
{k:'ink',n:'Nib ink',b:40,gone:'The inkwell is empty'},{k:'rub',n:'Eraser',b:12.5,gone:'The eraser is used up'}];
let on=false,left={},cur=null,raf=0,locked=false;   /* locked: a game round in Lava Mode – new pages of the game do not end it */
const bar=document.createElement('button');bar.id='lavamode';bar.title='Lava Mode – no flipping, no guides, and your tools run out';bar.setAttribute('aria-pressed','false');
bar.innerHTML='<svg class="i" viewBox="0 0 24 24"><path d="M12 3c1 4 6 5.500 6 11a6 6 0 0 1-12 0c0-2.500 1.200-4 2.500-5 .2 1.700 1 2.600 2 3C10 9 10.500 5.500 12 3z"/></svg><span>Lava Mode</span>';
bar.hidden=true;q('#pc').append(bar);   /* stays secret until the Konami code */   /* hangs centred under the tool bar (css) */
const panel=document.createElement('div');panel.id='lavaui';panel.hidden=true;panel.setAttribute('aria-label','What is left of your tools');
panel.innerHTML='<h4>Lava Mode</h4>'+T.map(t=>`<div class="st" data-k="${t.k}"><svg viewBox="0 0 120 120" role="img"><circle class="bg" cx="60" cy="60" r="52"/><circle class="fg" cx="60" cy="60" r="52" pathLength="100" transform="rotate(-90 60 60)"/><text x="60" y="61"></text></svg><b>${t.n}</b></div>`).join('');
document.body.append(panel);U.float(panel,panel,'lava');
const paint=()=>{raf=0;for(const t of T){const el=panel.querySelector(`[data-k="${t.k}"]`),f=Math.max(0,left[t.k]);const pc=f>0?Math.max(1,Math.round(f*100))+'%':'gone';el.style.setProperty('--f',f.toFixed(4));el.querySelector('text').textContent=pc;el.querySelector('svg').setAttribute('aria-label',t.n+' '+pc);el.classList.toggle('mid',f<=.5&&f>.2);el.classList.toggle('low',f<=.2);el.classList.toggle('gone',f<=0);el.classList.toggle('use',t.k===cur?.k)}};
const redraw=()=>{raf||(raf=requestAnimationFrame(paint))};
function set(v){on=v;document.body.classList.toggle('lavamode',v);bar.classList.toggle('on',v);bar.setAttribute('aria-pressed',v);panel.hidden=!v;cur=null;
if(v){T.forEach(t=>left[t.k]=1);document.querySelectorAll('#pr .pop,#guidew').forEach(p=>p.hidden=true);View.f=View.fy=1;View.apply();paint()}U.flipState()}
bar.onclick=()=>{if(on)return U.msg('No way back – Lava mode lasts until you start a new sheet');
if(typeof Game!=='undefined'&&Game.get())return U.msg('Lava mode is for your own canvas, not for a game');
U.ask('Are you sure?','Lava mode lasts for the rest of this canvas: no flipping, no guides, no viewer, no blur, and pencil, charcoal, marker, ink and eraser run out for good. Undo does not refill them. Only a new sheet ends it.','Enter Lava Mode',()=>set(true))};
const spend=(px)=>{const k=cur.k;left[k]-=px*cur.f;if(left[k]<=0){left[k]=0;U.msg(cur.gone)}redraw()};
const begin=E.begin,move=E.move,clear=E.clear,fresh=U.fresh;
E.begin=(x,y,p,o)=>{cur=null;if(!on||o.replay)return begin(x,y,p,o);const key=o.erase?(D.act.key==='sketch'?'rub':null):D.act.key,t=T.find(t=>t.k===key);
if(t&&left[t.k]<=0){U.msg(t.gone);return false}
if(!begin(x,y,p,o))return false;
if(t){const usual=o.erase?40:E.BR[o.i].sz;cur={k:t.k,gone:t.gone,x,y,f:Math.min(6,Math.max(.35,o.size/usual))/(t.b*D.w)};spend(12)}return true};
E.move=(x,y,p,...r)=>{if(!on||!cur)return move(x,y,p,...r);if(left[cur.k]<=0)return;move(x,y,p,...r);const d=Math.hypot(x-cur.x,y-cur.y);cur.x=x;cur.y=y;spend(d)};
E.clear=s=>{if(on&&!locked&&String(s).startsWith('new'))set(false);return clear(s)};
U.fresh=()=>{if(on&&!locked)set(false);return fresh()};
/* easter egg: the Konami code on the arrow keys brings out the button – until then there is no Lava Mode */
const KONAMI=['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight'];let typed=[];
addEventListener('keydown',e=>{if(e.repeat)return;const d=document.querySelector('dialog[open]:not(#gmd)'),lob=document.querySelector('#gmd[open]');
if(d||(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)&&!e.target.readOnly)){typed=[];return}   /* in a game lobby the host can type the code too */
typed=[...typed,e.key].slice(-KONAMI.length);if(KONAMI.every((k,i)=>typed[i]===k)){typed=[];if(lob)return Game.lavaEgg();if(bar.hidden){bar.hidden=false;View.fit();U.msg('You found the Lava Mode')}}});
return{get on(){return on},lock(){if(!locked){locked=true;set(true)}},unlock(){if(locked){locked=false;set(false)}},left:()=>({...left}),deny(what){U.msg('Lava mode: no '+what+' on this canvas')}}})();
