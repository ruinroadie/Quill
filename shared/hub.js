/* ================= shared/hub.js : the Social Hub account – used by Quill (paint) and the profile pages (social) =================
   Talks to the same Cloudflare Worker as the games (game-server/hub.js). Guests keep working as before; an account is only
   needed to publish pictures. The login token is kept in this browser (localStorage), never the password. */
const Hub=(()=>{
const QS=new URLSearchParams(location.search),GS=QS.get('gs'),
  BASE=(GS||localStorage.getItem('quill.gs')||'wss://quill-game.eikeoetjen.workers.dev').replace(/\/$/,'').replace(/^ws/,'http'),K='quill.hub';
let S=null;try{S=JSON.parse(localStorage.getItem(K)||'null')}catch(e){}
const L=[],save=()=>{try{S?localStorage.setItem(K,JSON.stringify(S)):localStorage.removeItem(K)}catch(e){}},changed=()=>{save();L.forEach(f=>f(S?.user||null))};
const MSG={name:'User names have 3–20 characters: a–z, 0–9, dot or underscore.',password:'The password needs at least 8 characters.',taken:'This user name is already taken.',
  wrong:'User name or password is wrong.',slow:'Too many tries – please wait a few minutes.',net:'No connection to the Social Hub – try again in a moment.',big:'The picture is too large.',
  many:'That is a lot for one day – you can post again tomorrow.',image:'This picture could not be read.',login:'Please sign in again.',nouser:'There is no artist with this name.',server:'Something went wrong on the server.'};
async function api(m,p,b,form){let r,d=null;
  try{r=await fetch(BASE+p,{method:m,headers:{...(form||!b?{}:{'content-type':'application/json'}),...(S?{authorization:'Bearer '+S.token}:{})},body:form||(b?JSON.stringify(b):undefined)})}catch(e){throw err('net')}
  try{d=await r.json()}catch(e){}
  if(r.status===401&&d?.error==='login'&&S){S=null;changed()}
  if(!r.ok)throw err(d?.error||'net');return d}
const err=code=>Object.assign(new Error(MSG[code]||MSG.server),{code});
const esc=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* pictures: public ones are plain links; your own hidden ones are fetched with your login */
const img=(id,size='thumb')=>`${BASE}/img/${id}/${size}`;
async function imgOwn(id,size='thumb'){const r=await fetch(img(id,size),{headers:S?{authorization:'Bearer '+S.token}:{}});if(!r.ok)throw err('net');return URL.createObjectURL(await r.blob())}
const profileUrl=(name,from='')=>`${from}../social/index.html?u=${encodeURIComponent(name)}${GS?'&gs='+encodeURIComponent(GS):''}`;
const appUrl=(from='')=>`${from}../paint/index.html${GS?'?gs='+encodeURIComponent(GS):''}`;

/* ---------- the sign-in window (brings its own look; uses the page's colours where it has them) ---------- */
const css=`#hubd{width:min(380px,92vw);border:1px solid var(--pbd,#ffffff22);border-radius:18px;background:var(--pill,#1d1d1f);color:var(--tx,#e8e8e8);padding:22px 22px 18px;box-shadow:0 20px 60px #0009;font:14px/1.45 Inter,system-ui,sans-serif}
#hubd::backdrop{background:#0008;backdrop-filter:blur(3px)}#hubd h3{margin:0 0 4px;font-size:18px}#hubd p{margin:0 0 14px;color:var(--mu,#999);font-size:12.5px}
#hubd .tabs{display:flex;gap:4px;padding:3px;border-radius:999px;background:var(--hov,#ffffff12);margin-bottom:16px}#hubd .tabs button{flex:1;border:0;border-radius:999px;padding:7px 0;background:none;color:inherit;font:inherit;cursor:pointer}
#hubd .tabs button.on{background:var(--onbg,#e8853a33);color:var(--onfg,#ff9d55)}#hubd label{display:block;font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:var(--mu,#999);margin:10px 0 4px}
#hubd input{width:100%;box-sizing:border-box;padding:9px 11px;border-radius:10px;border:1px solid var(--pbd,#ffffff22);background:var(--box,#ffffff0d);color:inherit;font:inherit}
#hubd .er{color:#ff7b6b;font-size:12.5px;min-height:18px;margin-top:10px}#hubd .row{display:flex;gap:8px;justify-content:flex-end;margin-top:8px}
#hubd .row button{border:0;border-radius:999px;padding:8px 16px;font:inherit;cursor:pointer;background:var(--hov,#ffffff14);color:inherit}#hubd .row .go{background:#e8762c;color:#fff;font-weight:600}
#hubd small{display:block;color:var(--mu,#999);font-size:11.5px;margin-top:12px}#hubd [hidden]{display:none}`;
let dlg=null;
function signIn(mode='in'){return new Promise(res=>{
  if(!dlg){const st=document.createElement('style');st.textContent=css;document.head.append(st);dlg=document.createElement('dialog');dlg.id='hubd';document.body.append(dlg)}
  dlg.innerHTML=`<h3>Your Quill account</h3><p>Guests can draw and play as before – an account lets you publish pictures on your own profile page.</p>
  <div class="tabs"><button data-m="in">Sign in</button><button data-m="up">Create account</button></div>
  <form><label>User name</label><input name="n" autocomplete="username" maxlength="20" required pattern="[a-zA-Z0-9_.]{3,20}" title="3–20 characters: a–z, 0–9, dot or underscore">
  <div class="up"><label>Name shown on your profile</label><input name="d" maxlength="40" placeholder="optional"></div>
  <label>Password</label><input name="p" type="password" minlength="8" maxlength="200" required>
  <div class="er"></div><div class="row"><button type="button" class="x">Cancel</button><button class="go"></button></div>
  <small class="up">There is no e-mail address yet – keep your password safe, it cannot be reset.</small></form>`;
  const f=dlg.querySelector('form'),er=dlg.querySelector('.er'),set=m=>{mode=m;dlg.querySelectorAll('.tabs button').forEach(b=>b.classList.toggle('on',b.dataset.m===m));dlg.querySelectorAll('.up').forEach(e=>e.hidden=m!=='up');
    f.p.autocomplete=m==='up'?'new-password':'current-password';dlg.querySelector('.go').textContent=m==='up'?'Create account':'Sign in';er.textContent=''};
  set(mode);dlg.querySelectorAll('.tabs button').forEach(b=>b.onclick=()=>set(b.dataset.m));
  let done=false;const fin=u=>{if(done)return;done=true;dlg.close();res(u)};dlg.querySelector('.x').onclick=()=>fin(null);dlg.oncancel=e=>{e.preventDefault();fin(null)};
  f.onsubmit=async e=>{e.preventDefault();er.textContent='';const go=dlg.querySelector('.go');go.disabled=true;
    try{const d=await api('POST',mode==='up'?'/api/signup':'/api/login',{name:f.n.value.trim(),password:f.p.value,display:f.d.value.trim()});S={token:d.token,user:d.user};changed();fin(d.user)}
    catch(x){er.textContent=x.message}go.disabled=false};
  dlg.showModal();f.n.focus()})}
async function signOut(){try{await api('POST','/api/logout')}catch(e){}S=null;changed()}

/* ---------- publishing a picture: a full picture (JPEG, under 1.8 MB) and a small one for the grid ---------- */
const blob=(c,q)=>new Promise(r=>c.toBlob(r,'image/jpeg',q));
function scaled(src,w){const k=Math.min(1,w/src.width),c=document.createElement('canvas');c.width=Math.round(src.width*k);c.height=Math.round(src.height*k);const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.imageSmoothingQuality='high';x.drawImage(src,0,0,c.width,c.height);return c}
async function post(canvas,{title='',caption='',game='',hidden=false}={}){
  let full=scaled(canvas,2400),q=.9,fb=await blob(full,q);while(fb.size>1.8e6&&q>.5){q-=.1;fb=await blob(full,q)}
  if(fb.size>1.8e6){full=scaled(full,1600);fb=await blob(full,.82)}
  const tb=await blob(scaled(canvas,480),.82),fd=new FormData();
  Object.entries({title,caption,game,hidden:hidden?'1':'0',w:full.width,h:full.height}).forEach(([k,v])=>fd.set(k,v));fd.set('full',fb,'full.jpg');fd.set('thumb',tb,'thumb.jpg');
  return api('POST','/api/posts',null,fd)}

return{get user(){return S?.user||null},on:f=>{L.push(f);f(S?.user||null)},api,signIn,signOut,post,img,imgOwn,esc,profileUrl,appUrl,
  me:async()=>{if(!S)return null;try{const d=await api('GET','/api/me');S.user=d.user;changed();return d.user}catch(e){return S?.user||null}},
  setUser:u=>{if(S){S.user=u;changed()}},forget:()=>{S=null;changed()}}})();
