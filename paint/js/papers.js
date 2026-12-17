/* ================= papers/ : paper and canvas textures, chosen when saving =================
   The canvas itself is plain white. When you save, one of these textures can be laid over the finished picture (multiply),
   like printing it on a real sheet. Each texture is one seamless 512 px tile made from seeded noise, so it looks the same every time. */
const Papers=(()=>{const N=512,cache={};
const rnd=s=>()=>(s=(s*16807)%2147483647)/2147483647;
/* smooth value noise, seamless over the tile */
const field=(seed,oct)=>{const r=rnd(seed),h=new Float32Array(N*N);for(const[cell,amp]of oct){const g=N/cell,G=Array.from({length:g*g},r),sm=t=>t*t*(3-2*t);
for(let y=0;y<N;y++){const gy=y/cell,y0=Math.floor(gy),fy=sm(gy-y0),r0=(y0%g)*g,r1=((y0+1)%g)*g;for(let x=0;x<N;x++){const gx=x/cell,x0=Math.floor(gx),fx=sm(gx-x0),a=G[r0+x0%g],b=G[r0+(x0+1)%g],c=G[r1+x0%g],d=G[r1+(x0+1)%g];
h[y*N+x]+=amp*((a+(b-a)*fx)*(1-fy)+(c+(d-c)*fx)*fy)}}}let mn=1e9,mx=-1e9;for(const v of h){if(v<mn)mn=v;if(v>mx)mx=v}for(let i=0;i<h.length;i++)h[i]=(h[i]-mn)/(mx-mn);return h};
const tile=(fn)=>{const c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d'),im=x.createImageData(N,N);fn(im.data);x.putImageData(im,0,0);return c};
const put=(d,i,r,g,b)=>{d[i*4]=r;d[i*4+1]=g;d[i*4+2]=b;d[i*4+3]=255};
const fibres=(c,seed,n,col,len)=>{const x=c.getContext('2d'),r=rnd(seed);x.lineCap='round';for(let i=0;i<n;i++){const a=r()*N,b=r()*N,an=r()*Math.PI,L=len*(.4+r());x.strokeStyle=col(r());x.lineWidth=.6+r()*.8;
for(const[ox,oy]of[[0,0],[N,0],[-N,0],[0,N],[0,-N]]){x.beginPath();x.moveTo(a+ox,b+oy);x.quadraticCurveTo(a+ox+Math.cos(an)*L/2+(r()-.5)*4,b+oy+Math.sin(an)*L/2+(r()-.5)*4,a+ox+Math.cos(an)*L,b+oy+Math.sin(an)*L);x.stroke()}}return c};
const MAKE={
 /* Silk – smooth hot-pressed paper: a very fine, even grain */
 Silk:()=>{const h=field(11,[[8,.4],[4,.6],[2,.8]]);return tile(d=>{for(let i=0;i<N*N;i++){const v=249-h[i]*16;put(d,i,v,v-1,v-4)}})},
 /* Torchon – rough watercolour paper: soft hills and valleys */
 Torchon:()=>{const h=field(23,[[64,.5],[32,.7],[16,.8],[8,.5],[4,.35],[2,.25]]);return tile(d=>{for(let i=0;i<N*N;i++){const v=252-Math.pow(h[i],1.6)*42;put(d,i,v,v-2,v-6)}})},
 /* Linen – a woven canvas: threads over and under */
 Linen:()=>{const h=field(37,[[16,.3],[4,.5],[2,.5]]),s=8;return tile(d=>{for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x,u=(x%s)/s,v=(y%s)/s,over=((x/s|0)+(y/s|0))&1,
 a=Math.sin(u*Math.PI),b=Math.sin(v*Math.PI),t=over?a*.75+b*.25:b*.75+a*.25,k=246-(1-t)*34-h[i]*14;put(d,i,k,k-4,k-12)}})},
 /* Kraft – brown wrapping paper with long fibres */
 Kraft:()=>{const h=field(51,[[32,.4],[8,.5],[2,.6]]);return fibres(tile(d=>{for(let i=0;i<N*N;i++){const v=h[i]*22;put(d,i,222-v,192-v,150-v)}}),53,900,q=>`rgba(${q<.5?110:240},${q<.5?78:220},${q<.5?40:180},${.12+q*.15})`,26)}};
const LIST=['Plain','Silk','Torchon','Linen','Kraft'];
const get=n=>MAKE[n]?(cache[n]||(cache[n]=MAKE[n]())):null;
/* lay the paper over a picture (in place) and return it */
function apply(c,n){const t=get(n);if(!t)return c;const x=c.getContext('2d');x.save();x.globalCompositeOperation='multiply';x.fillStyle=x.createPattern(t,'repeat');x.fillRect(0,0,c.width,c.height);x.restore();return c}
return{LIST,apply,get}})();
