/* ================= publish/ : Quill and the Social Hub – your account in the Menu, "Post to your profile" in Share =================
   Uses shared/hub.js. Posting asks for your signature (like the PNG export), then for a title and a text, and uploads the picture. */
(()=>{const $=s=>document.querySelector(s),U=UI,d=$('#pstd');let pic=null;
/* Menu: sign in – or, when signed in, open your profile (a second tap on the small arrow signs you out) */
Hub.on(u=>{$('#acc span').innerHTML=u?`Your profile <small style="color:var(--mu)">@${Hub.esc(u.name)}</small>`:'Sign in / create account';$('#acc').title=u?'Open your profile page (Shift-click: sign out)':'Your account in the Social Hub'});
$('#acc').onclick=async e=>{const u=Hub.user;if(!u){if(await Hub.signIn())U.msg('Signed in – welcome, '+Hub.user.display);return}
  if(e.shiftKey){await Hub.signOut();U.msg('Signed out');return}window.open(Hub.profileUrl(u.name),'_blank','noopener')};
Hub.me();   // refresh the name shown, and notice a login that has run out
/* Share → Post to your profile */
/* Sign & save → post: opens the title/text dialog for a finished picture; resolves when the dialog closes */
U.post=async c=>{if(!Hub.user&&!await Hub.signIn())return;show(c);await new Promise(r=>d.addEventListener('close',r,{once:true}))};
$('#pst').onclick=async()=>{if(!U.signedPicture)return U.msg('The app was just updated – please reload the page');if(!Hub.user&&!await Hub.signIn())return;
  U.signedPicture(show)};
function show(c){pic=c;$('#psti').src=c.toDataURL('image/jpeg',.6);$('#pste').textContent='';$('#psto').disabled=false;$('#psto').textContent='Publish';
    $('#pstu').innerHTML=`Appears on <b>@${Hub.esc(Hub.user.name)}</b>’s profile. You can edit, hide or delete it there any time.`;d.showModal();$('#pstt').focus()}
$('#pstx').onclick=()=>d.close();
$('#psto').onclick=async()=>{if(!pic)return;const b=$('#psto');b.disabled=true;b.textContent='Publishing…';$('#pste').textContent='';
  try{const g=Game.get(),r=await Hub.post(pic,{title:$('#pstt').value.trim(),caption:$('#pstc').value.trim(),hidden:$('#psth').checked,game:g?.mode||''});
    d.close();$('#pstt').value=$('#pstc').value='';$('#psth').checked=false;pic=null;U.unsaved=false;
    U.msg(r.post.hidden?'Posted – hidden for now, only you can see it':'Posted to your profile');
    const t=document.createElement('a');t.className='psttoast';t.href=Hub.profileUrl(r.user.name);t.target='_blank';t.rel='noopener';t.textContent='Posted ✓ · open your profile';document.body.append(t);setTimeout(()=>t.remove(),6000)}
  catch(e){$('#pste').textContent=e.message;b.disabled=false;b.textContent='Publish'}};
})();
