/* ================= social/profile.js : a profile page – the artist, and the pictures they published =================
   ?u=name shows that artist; without it you see your own profile (or are asked to sign in).
   On your own profile you can edit your name and bio, open a picture to change its title and text,
   hide it, make it your profile picture, download or delete it – and delete your whole account. */
(()=>{const $=s=>document.querySelector(s),esc=Hub.esc,page=$('#page'),QS=new URLSearchParams(location.search);
let want=(QS.get('u')||'').toLowerCase(),P=null;   // P = {user,posts,own}
$('#home').href=Hub.appUrl();
const toast=t=>{document.querySelectorAll('.toast').forEach(x=>x.remove());const e=document.createElement('div');e.className='toast';e.textContent=t;document.body.append(e);setTimeout(()=>e.remove(),2600)};
const date=t=>new Date(t).toLocaleDateString(undefined,{day:'numeric',month:'long',year:'numeric'});
/* the account corner: signed in as … / sign in */
Hub.on(u=>{$('#acct').innerHTML=u?`<a class="me" href="${Hub.profileUrl(u.name)}">@${esc(u.name)}</a><button id="out">Sign out</button>`:'<button class="go" id="in">Sign in</button>';
  $('#out')?.addEventListener('click',async()=>{await Hub.signOut();load()});$('#in')?.addEventListener('click',async()=>{if(await Hub.signIn())load()})});
async function src(p,size){return p.hidden?Hub.imgOwn(p.id,size):Hub.img(p.id,size)}

async function load(){
  if(!want&&!Hub.user){page.innerHTML=`<div class="note"><h2>Your profile</h2><p>Sign in or create an account to publish your pictures on your own page. Guests can keep drawing and playing as before.</p><button class="btn go" id="si">Sign in or create an account</button></div>`;
    $('#si').onclick=async()=>{if(await Hub.signIn())load()};return}
  const name=want||Hub.user.name;
  try{P=await Hub.api('GET','/api/u/'+encodeURIComponent(name))}catch(e){page.innerHTML=`<div class="note"><h2>${e.code==='nouser'?'Not found':'Oops'}</h2><p>${esc(e.message)}</p></div>`;return}
  if(!want){const q=new URLSearchParams(location.search);q.set('u',name);history.replaceState(null,'','?'+q)}
  document.title=`${P.user.display} (@${P.user.name}) · empty paper is lava`;render()}

function render(){const u=P.user,own=P.own,n=P.posts.filter(p=>!p.hidden).length,hid=P.posts.length-n;
  page.innerHTML=`<section class="head"><div class="av" id="av">${esc((u.display||u.name)[0].toUpperCase())}</div><div class="who">
  <h1>${esc(u.display)}</h1><div class="at">@${esc(u.name)}</div>${u.bio?`<p class="bio">${esc(u.bio)}</p>`:own?'<p class="bio" style="color:var(--mu)">No bio yet – tell people what you like to draw.</p>':''}
  <div class="stats"><span><b>${n}</b> ${n===1?'picture':'pictures'}</span>${own&&hid?`<span><b>${hid}</b> hidden</span>`:''}<span>since ${date(u.created)}</span>
  ${own?'<button class="btn" id="ed">Edit profile</button>':''}<button class="btn" id="cp">Copy link</button></div></div></section>
  <section class="grid" id="grid"></section>`;
  if(u.avatar){const im=new Image();im.alt='';im.onload=()=>{$('#av').textContent='';$('#av').append(im)};im.src=Hub.img(u.avatar,'thumb')}
  $('#cp').onclick=()=>{navigator.clipboard?.writeText(location.href.replace(/&gs=[^&]*/,''));toast('Link copied')};
  if(own)$('#ed').onclick=editProfile;
  const g=$('#grid');
  if(!P.posts.length){g.innerHTML=`<div class="empty">${own?'Nothing published yet.<br>Open the app, draw something and choose <b>Share → Post to your profile</b>.':'No pictures yet.'}</div>`;return}
  P.posts.forEach((p,i)=>{const b=document.createElement('button');b.className='tile'+(p.hidden?' hid':'');b.innerHTML=`<img alt="${esc(p.title||'Picture')}" loading="lazy">${p.hidden?'<span class="badge">hidden</span>':''}${p.title?`<span class="tt">${esc(p.title)}</span>`:''}`;
    src(p,'thumb').then(s=>b.querySelector('img').src=s).catch(()=>{});b.onclick=()=>view(i);g.append(b)})}

/* one picture, big – with its title, text and (for the owner) what can be done with it */
async function view(i){const p=P.posts[i],d=$('#view'),own=P.own;
  d.innerHTML=`<div class="in"><div class="pic"><img alt=""></div><div class="side">
  <h2>${esc(p.title)||'<span style="color:var(--mu)">Untitled</span>'}</h2>${p.caption?`<p class="cap">${esc(p.caption)}</p>`:''}
  <div class="meta">by <b>${esc(P.user.display)}</b> · ${date(p.created)}${p.hidden?' · hidden – only you can see it':''}</div>
  <div class="acts">${own?`<button class="btn" data-a="edit">Edit</button><button class="btn" data-a="hide">${p.hidden?'Show on profile':'Hide'}</button><button class="btn" data-a="av">${P.user.avatar===p.id?'Is your profile picture':'Make profile picture'}</button>`:''}
  <button class="btn" data-a="dl">Download</button>${own?'<button class="btn warn" data-a="del">Delete</button>':''}</div></div></div><button class="x" title="Close">×</button>`;
  src(p,'full').then(s=>d.querySelector('.pic img').src=s).catch(()=>{});
  d.querySelector('.x').onclick=()=>d.close();d.onclick=e=>{if(e.target===d)d.close()};
  d.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>act(b.dataset.a,i));if(!d.open)d.showModal()}
async function act(a,i){const p=P.posts[i],d=$('#view');
  try{
    if(a==='dl'){const r=await fetch(await src(p,'full')),bl=await r.blob(),l=document.createElement('a');l.href=URL.createObjectURL(bl);l.download=`quill-${P.user.name}-${(p.title||p.id).replace(/[^\w-]+/g,'-').slice(0,40)}.jpg`;l.click();setTimeout(()=>URL.revokeObjectURL(l.href),5e3);return}
    if(a==='hide'){const r=await Hub.api('PATCH','/api/posts/'+p.id,{hidden:!p.hidden});P.posts[i]=r.post;render();view(i);toast(r.post.hidden?'Hidden – only you can see it':'Visible on your profile again');return}
    if(a==='av'){const r=await Hub.api('PATCH','/api/me',{avatar:P.user.avatar===p.id?'':p.id});P.user=r.user;Hub.setUser(r.user);render();view(i);return}
    if(a==='del'){if(!confirm('Delete this picture for good? This cannot be undone.'))return;await Hub.api('DELETE','/api/posts/'+p.id);P.posts.splice(i,1);if(P.user.avatar===p.id)P.user.avatar='';d.close();render();toast('Deleted');return}
    if(a==='edit'){const s=d.querySelector('.side');s.innerHTML=`<h2>Edit</h2><label>Title</label><input id="et" maxlength="80" value="${esc(p.title)}"><label>Text</label><textarea id="ec" rows="6" maxlength="1000">${esc(p.caption)}</textarea>
      <div class="er"></div><div class="acts"><button class="btn" data-b="no">Cancel</button><button class="btn go" data-b="ok">Save</button></div>`;
      s.querySelector('[data-b=no]').onclick=()=>view(i);s.querySelector('[data-b=ok]').onclick=async()=>{try{const r=await Hub.api('PATCH','/api/posts/'+p.id,{title:$('#et').value,caption:$('#ec').value});P.posts[i]=r.post;render();view(i);toast('Saved')}catch(e){s.querySelector('.er').textContent=e.message}}}
  }catch(e){toast(e.message)}}

/* your name and bio – and deleting the whole account */
function editProfile(){const d=$('#edit'),u=P.user;
  d.innerHTML=`<h3>Edit profile</h3><label>Name shown on your profile</label><input id="pd" maxlength="40" value="${esc(u.display)}"><label>About you</label><textarea id="pb" rows="4" maxlength="300" placeholder="What do you like to draw?">${esc(u.bio)}</textarea>
  <div class="er" id="pe"></div><div class="row"><button class="btn" id="pn">Cancel</button><button class="btn go" id="po">Save</button></div>
  <div class="danger"><b>Delete account</b><p>Deletes your account, your profile and every picture you published – for good. Enter your password to confirm.</p><input id="pw" type="password" placeholder="Password" autocomplete="current-password"><div class="row"><button class="btn warn" id="px">Delete my account</button></div></div>`;
  $('#pn').onclick=()=>d.close();
  $('#po').onclick=async()=>{try{const r=await Hub.api('PATCH','/api/me',{display:$('#pd').value,bio:$('#pb').value});P.user=r.user;Hub.setUser(r.user);d.close();render();toast('Saved')}catch(e){$('#pe').textContent=e.message}};
  $('#px').onclick=async()=>{if(!$('#pw').value)return $('#pe').textContent='Enter your password to delete the account.';if(!confirm('Really delete your account and all your pictures?'))return;
    try{await Hub.api('DELETE','/api/me',{password:$('#pw').value});Hub.forget();d.close();want='';page.innerHTML='<div class="note"><h2>Account deleted</h2><p>Your account and all your pictures are gone.</p></div>'}catch(e){$('#pe').textContent=e.message}};
  d.showModal()}
load()})();
