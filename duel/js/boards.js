/* Lava Duel – the table: one geometry, six materials, the living lava and the air above it.
   GEO are the places on the board in board pixels. The pictures in boards/ are rendered with the same numbers (tools/boards.py) – change both or none */
const five=(x,y,w,h,p)=>[0,1,2,3,4].map(i=>[x+i*p,y,w,h]);
const GEO={
 l:{W:1160,H:590,row:[five(224,377,128,179,146),five(224,34,128,179,146)],sup:[[[30,407,84,118],[122,407,84,118]],[[30,64,84,118],[122,64,84,118]]],sky:[76,236,84,118],pile:[[[954,407,84,118],[1046,407,84,118]],[[954,64,84,118],[1046,64,84,118]]],seg:five(224,257,128,76,146),r:15,msg:[966,253,164,84]},
 p:{W:400,H:430,row:[five(13,254,70,98,76),five(13,78,70,98,76)],sup:[[[13,361,40,56],[59,361,40,56]],[[13,13,40,56],[59,13,40,56]]],sky:[180,13,40,56],pile:[[[301,361,40,56],[347,361,40,56]],[[301,13,40,56],[347,13,40,56]]],seg:five(13,194,70,42,76),r:8,msg:null}};
/* id: name, the faction whose home it is, what floats in the air */
const BOARDS={atelier:['Atelier','neu','dust'],krater:['Vulkankrater','glut','ember'],kristall:['Kristallhöhle','kris','spark'],garten:['Alter Garten','blute','petal'],dampf:['Dampfwerkstatt','dampf','steam'],asche:['Aschefeld','russ','ash']};
const BK='lavaduel.board';
const Table={
 id:'atelier',o:'l',
 load(){try{const b=localStorage.getItem(BK);if(BOARDS[b])this.id=b}catch(e){}this.apply()},
 apply(){document.documentElement.dataset.board=this.id;this.air=BOARDS[this.id][2]},
 /* a new board burns its way in from the middle; nothing on it moves */
 set(id){if(!BOARDS[id]||id===this.id)return;const pl=document.querySelector('#plane .wood'),old=pl&&pl.cloneNode();this.id=id;try{localStorage.setItem(BK,id)}catch(e){}
  const src=`boards/${id}-${this.o}.webp`,im=new Image();const go=()=>{if(this.id!==id)return;this.apply();if(pl){pl.src=src;old.classList.add('old');pl.after(old);pl.classList.remove('burn');void pl.offsetWidth;pl.classList.add('burn');setTimeout(()=>{old.remove();pl.classList.remove('burn')},900)}Air.clear()};im.onload=go;im.onerror=go;im.src=src},
 next(){const k=Object.keys(BOARDS);this.set(k[(k.indexOf(this.id)+1)%k.length])}
};
/* the lava: two layers of noise sliding over each other, coloured by heat. Every segment has its own heat (0 cold … 1 glowing) */
const Lava=(()=>{const N=128,T=new Float32Array(N*N);let cv,cx,im,G,want=[0,0,0,0,0],now=[0,0,0,0,0],cold=0,hot=0,segs=[];
 {const add=(c,a)=>{const g=N/c,v=Array.from({length:g*g},Math.random),s=t=>t*t*(3-2*t);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const X=x/c,Y=y/c,x0=X|0,y0=Y|0,u=s(X-x0),w=s(Y-y0),q=(i,j)=>v[(j%g)*g+i%g];T[y*N+x]+=a*((q(x0,y0)*(1-u)+q(x0+1,y0)*u)*(1-w)+(q(x0,y0+1)*(1-u)+q(x0+1,y0+1)*u)*w)}};add(32,.5);add(16,.3);add(8,.2)}
 const lut=st=>{const o=new Uint8Array(1024);for(let i=0;i<256;i++){const t=i/255;let k=0;while(k<st.length-2&&t>st[k+1][0])k++;const[a,b]=[st[k],st[k+1]],f=Math.min(1,Math.max(0,(t-a[0])/(b[0]-a[0])));for(let c=0;c<4;c++)o[i*4+c]=a[1][c]+(b[1][c]-a[1][c])*f}return o};
 const FIRE=lut([[0,[10,5,4,150]],[.22,[38,10,6,215]],[.4,[130,24,8,255]],[.58,[226,66,12,255]],[.76,[255,142,28,255]],[.92,[255,214,96,255]],[1,[255,246,196,255]]]),ICE=lut([[0,[4,8,14,150]],[.3,[14,36,60,230]],[.55,[44,110,160,255]],[.8,[140,214,246,255]],[1,[240,252,255,255]]]);
 return{mount(c,g){cv=c;G=g;const x0=g.seg[0][0],y0=g.seg[0][1],w=g.seg[4][0]+g.seg[4][2]-x0,h=g.seg[0][3],q=g.W>500?2.6:1.7;cv.width=Math.round(w/q);cv.height=Math.round(h/q);cv.style.cssText=`left:${x0}px;top:${y0}px;width:${w}px;height:${h}px`;
   const r=g.r,i=2;cv.style.clipPath=`path('${g.seg.map(s=>{const x=s[0]-x0+i,a=s[2]-2*i,b=h-2*i;return`M${x+r} ${i}h${a-2*r}a${r} ${r} 0 0 1 ${r} ${r}v${b-2*r}a${r} ${r} 0 0 1 -${r} ${r}h-${a-2*r}a${r} ${r} 0 0 1 -${r} -${r}v-${b-2*r}a${r} ${r} 0 0 1 ${r} -${r}z`}).join('')}')`;
   cx=cv.getContext('2d');im=cx.createImageData(cv.width,cv.height);segs=Array.from({length:cv.width},(_,x)=>Math.min(4,Math.max(0,((x*q+x0-g.seg[0][0])/(g.seg[1][0]-x0))|0)));this.draw(0)},
  level(n,frozen){want=[0,1,2,3,4].map(i=>n>i?1:0);hot=n>5?1:0;cold=frozen?1:0},
  heat:()=>now,
  draw(t){if(!cx)return;for(let i=0;i<5;i++)now[i]+=(want[i]-now[i])*.07;const W=cv.width,H=cv.height,d=im.data,L=cold?ICE:FIRE,a=t*7,b=t*4.4;for(let y=0;y<H;y++)for(let x=0;x<W;x++){const h=now[segs[x]],x1=(x*1.1+a)&127,y1=(y*1.5+b)&127,x2=(x*.8-a*.7+400)&127,y2=(y*1.3+a*.4+60)&127;const n1=T[(y1|0)*N+(x1|0)],n2=T[(y2|0)*N+(x2|0)],seam=1-Math.min(1,Math.abs(n1-n2)*5.2);let v=h*(.3+hot*.1+seam*.5+n1*.24)+(1-h)*(.02+seam*seam*(cold?.5:.2)*(.65+.35*Math.sin(t*1.3+x*.05)));const i=(y*W+x)*4,c=Math.min(255,Math.max(0,v*255|0))*4;d[i]=L[c];d[i+1]=L[c+1];d[i+2]=L[c+2];d[i+3]=L[c+3]}cx.putImageData(im,0,0)}}})();
/* the air: a few specks for the board, more for the weather, short bursts for hits. One small canvas, 30 pictures a second at most, off with the "Effekte" switch */
const Air=(()=>{let cv,cx,P=[],B=[],w=0,h=0,on=true,last=0,t0=performance.now(),dpr=1;const calm=matchMedia('(prefers-reduced-motion:reduce)');const r=(a,b)=>a+Math.random()*(b-a);
 const K={ /* n, new speck, colour */
  dust:[16,()=>({x:r(0,w),y:r(0,h),vx:r(-6,6),vy:r(-7,-2),s:r(.7,1.8),a:r(.15,.5),c:'255,236,196',tw:1})],
  ember:[34,()=>({x:r(0,w),y:h+8,vx:r(-9,9),vy:r(-58,-20),s:r(.8,2.6),a:r(.5,1),c:Math.random()<.5?'255,150,50':'255,96,30',tw:1,sw:12})],
  spark:[26,()=>({x:r(0,w),y:r(0,h),vx:r(-3,3),vy:r(-5,3),s:r(.7,2),a:r(.2,.85),c:'180,232,255',tw:1})],
  petal:[16,()=>({x:r(-60,w),y:-12,vx:r(8,30),vy:r(16,34),s:r(3,5.5),a:r(.6,.95),c:Math.random()<.5?'250,190,202':'255,246,232',k:'p',sw:16,q:r(0,6),vq:r(-2,2)})],
  steam:[9,()=>({x:r(0,w),y:h*r(.3,1.05),vx:r(-5,8),vy:r(-24,-10),s:r(34,80),a:r(.03,.075),c:'226,218,210',k:'f',life:r(4,8)})],
  ash:[30,()=>({x:r(-20,w),y:-8,vx:r(-9,14),vy:r(12,34),s:r(1,2.8),a:r(.25,.7),c:'196,186,206',sw:10})],
  ascheregen:[70,()=>({x:r(-40,w),y:-8,vx:r(4,26),vy:r(40,96),s:r(1.2,4),a:r(.4,.9),c:Math.random()<.3?'40,34,40':'188,180,190',sw:14})],
  fruehling:[80,()=>({x:r(-80,w),y:-20,vx:70,vy:r(480,640),s:1.2,a:r(.25,.6),c:'176,214,255',k:'r'})],
  kaelte:[70,()=>({x:r(-20,w),y:-8,vx:r(-14,14),vy:r(20,60),s:r(1.2,3.6),a:r(.5,1),c:'236,248,255',sw:18})],
  hitze:[60,()=>({x:r(0,w),y:h+8,vx:r(-12,12),vy:r(-130,-50),s:r(1,3.4),a:r(.5,1),c:'255,140,40',tw:1,sw:16})],
  nebel:[15,()=>({x:-160,y:r(h*.12,h*.75),vx:r(14,42),vy:0,s:r(110,210),a:r(.09,.17),c:'222,226,232',k:'f'})],
  klar:[24,()=>({x:r(0,w),y:r(0,h*.7),vx:r(-4,4),vy:r(-6,2),s:r(1,2.6),a:r(.4,1),c:'255,240,180',tw:1})]};
 function fill(k){const d=K[k];if(!d)return;const n=Math.round(d[0]*(w<600?.55:1)),m=P.filter(p=>p.t===k).length;for(let i=m;i<n;i++){const p=d[1]();p.t=k;p.f=Math.random()*9;p.age=0;if(!p.seen&&fill.first){p.x=r(0,w);p.y=r(0,h)}P.push(p)}}
 function tick(now){requestAnimationFrame(tick);if(!cx||now-last<32||document.hidden)return;const dt=Math.min(.06,(now-last)/1000),t=(now-t0)/1000;last=now;if(on&&!calm.matches)Lava.draw(t);cx.setTransform(dpr,0,0,dpr,0,0);cx.clearRect(0,0,w,h);if(!on&&!B.length)return;
  if(on&&!calm.matches){fill.first=!P.length;fill(Table.air);const s=typeof S!=='undefined'&&S&&S.sky?S.sky.c:null;if(s)fill(s);
   P=P.filter(p=>{p.age+=dt;p.x+=(p.vx+(p.sw?Math.sin(t*1.7+p.f)*p.sw:0))*dt;p.y+=p.vy*dt;const live=p.t===Table.air||p.t===s;if(p.y>h+220||p.y<-220||p.x>w+230||p.x<-230||(p.life&&p.age>p.life)||!live&&(p.fade=(p.fade??1)-dt*1.6)<=0)return false;let a=p.a*(p.tw?.55+.45*Math.sin(t*3+p.f*5):1)*Math.min(1,p.age*1.5)*(live?1:p.fade);if(p.life)a*=Math.sin(Math.PI*Math.min(1,p.age/p.life));one(p,a);return true})}
  B=B.filter(p=>{p.age+=dt;const k=p.age/p.life;if(k>=1)return false;p.vy+=p.g*dt;p.vx*=.97;p.x+=p.vx*dt;p.y+=p.vy*dt;one(p,p.a*(1-k)*(1+k*.2),1-k*.5);return true})}
 function one(p,a,z=1){if(p.k==='f'){const g=cx.createRadialGradient(p.x,p.y,0,p.x,p.y,p.s);g.addColorStop(0,`rgba(${p.c},${a})`);g.addColorStop(1,`rgba(${p.c},0)`);cx.fillStyle=g;cx.fillRect(p.x-p.s,p.y-p.s,p.s*2,p.s*2);return}
  cx.fillStyle=`rgba(${p.c},${Math.max(0,Math.min(1,a))})`;if(p.k==='r'){cx.fillRect(p.x,p.y,1.3,16);return}cx.beginPath();if(p.k==='p'){p.q+=p.vq*.03;cx.ellipse(p.x,p.y,p.s,p.s*.5*Math.abs(Math.cos(p.q*1.3))+.6,p.q,0,7)}else cx.arc(p.x,p.y,p.s*z,0,7);cx.fill()}
 return{mount(c){cv=c;cx=c.getContext('2d');this.size();requestAnimationFrame(tick)},
  size(){if(!cv)return;const b=cv.parentElement.getBoundingClientRect();w=b.width;h=b.height;dpr=Math.min(1.5,devicePixelRatio||1);cv.width=w*dpr;cv.height=h*dpr;P=[]},
  clear(){P=P.filter(p=>p.k!=='f')},enable(v){on=v;if(!v)P=[]},
  /* sparks of a hit, ink of a played card, ash of a burnt one (x, y in screen pixels) */
  burst(x,y,kind,n=18){if(calm.matches||!on||!cv)return;const b=cv.getBoundingClientRect();x-=b.left;y-=b.top;for(let i=0;i<n;i++){const a=r(0,6.28),v=r(40,260);B.push(kind==='ink'?{x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.7,g:260,s:r(1,4.5),a:.9,c:'18,14,14',life:r(.3,.7),age:0}:kind==='ash'?{x:x+r(-34,34),y:y+r(-46,46),vx:r(-24,24),vy:r(-90,-20),g:-20,s:r(1,3),a:.95,c:Math.random()<.45?'255,140,40':'70,60,58',life:r(.6,1.4),age:0}:{x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:340,s:r(1,3.4),a:1,c:Math.random()<.5?'255,214,110':'255,120,40',life:r(.3,.75),age:0})}}}})();
