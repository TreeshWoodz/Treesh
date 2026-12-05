/* ---------- P9zzzs5: admins can change the join date on any profile, their own too ---------- */
function jdxAdmin(){ try{ return stRole()==='admin'; }catch(e){ return false; } }
function jdxBtn(who){ return jdxAdmin()?`<button type="button" data-act="jdx-open" data-who="${who}" data-testid="${who==='me'?'settings-profile-joined-edit':'uprof-joined-edit'}" class="jdx-btn press" aria-label="Change join date" title="Change join date"><i data-lucide="pencil"></i></button>`:''; }
function jdxPaintBtns(){ if(!jdxAdmin()) return; let add=0; document.querySelectorAll('[data-testid="uprof-joined"], [data-testid="settings-profile-joined"]').forEach(el=>{ const who=el.dataset.testid==='uprof-joined'?'them':'me'; if(el.nextElementSibling&&el.nextElementSibling.matches('.jdx-btn')) return; if(el.querySelector('.jdx-btn')) return; el.insertAdjacentHTML(el.tagName==='SPAN'?'afterend':'beforeend',jdxBtn(who)); add=1; }); if(add) icons(); }
new MutationObserver(()=>{ clearTimeout(jdxPaintBtns._t); jdxPaintBtns._t=setTimeout(jdxPaintBtns,120); }).observe(document.body,{childList:true,subtree:true});
function jdxCur(who){ if(who==='me') return pfJoined(state.profile); const d=_sxV&&_sxV.d, D=(d&&d.data)||{}; return +D.joined||Date.parse(d&&d.created_at||'')||Date.now(); }
function jdxOpen(who){ const d=who==='them'?(_sxV&&_sxV.d):null; if(who==='them'&&!d) return; const cur=new Date(jdxCur(who)), iso=new Date(cur.getTime()-cur.getTimezoneOffset()*6e4).toISOString().slice(0,10), max=new Date().toISOString().slice(0,10);
  const nm=who==='me'?'your profile':'@'+(d.username||'');
  let h=document.getElementById('jdx'); if(!h){ h=document.createElement('div'); h.id='jdx'; document.body.appendChild(h); }
  h.className='jdx'; h.innerHTML=`<div class="jdx-bd" data-act="jdx-close"></div><div class="jdx-card" role="dialog" aria-label="Change join date" data-testid="jdx-modal"><span class="jdx-ic"><i data-lucide="calendar-cog"></i></span><h3>Change join date</h3><p>For ${esc(nm)}. Everyone sees the new date on the profile.</p>
    <label class="jdx-f"><span>Joined on</span><input type="date" id="jdx-date" data-testid="jdx-date" value="${iso}" min="2000-01-01" max="${max}"></label><p class="jdx-err" id="jdx-err" data-testid="jdx-error"></p>
    <div class="jdx-row"><button type="button" data-act="jdx-close" data-testid="jdx-cancel" class="jdx-b press">Cancel</button><button type="button" data-act="jdx-save" data-who="${who}" data-testid="jdx-save" class="jdx-b is-pri press">Save date</button></div></div>`;
  icons(); requestAnimationFrame(()=>h.classList.add('is-in')); }
function jdxClose(){ const h=document.getElementById('jdx'); if(!h) return; h.classList.remove('is-in'); setTimeout(()=>{ if(!h.classList.contains('is-in')) h.remove(); },250); }
async function jdxSave(who,btn){ const v=(document.getElementById('jdx-date')||{}).value, err=document.getElementById('jdx-err'); const ms=v?new Date(v+'T12:00:00').getTime():NaN;
  if(!ms||ms>Date.now()+864e5||ms<Date.parse('2000-01-01')){ if(err) err.textContent='Pick a date between 2000 and today.'; return; }
  btn.disabled=true; btn.textContent='Saving\u2026';
  const target=who==='me'?(typeof sbUser==='function'&&sbUser()&&sbUser().id)||(state._sxMe&&(state._sxMe.id||state._sxMe.user_id))||null:(_sxV&&_sxV.d&&_sxV.d.id);
  if(who==='me'){ const p=Object.assign({},state.profile||{}); p.joined=ms; state.profile=p; LS.set('treesh_profile',p); }
  try{ if(target) await sxRpc('staff_set_joined',{target,joined_ms:ms}); }
  catch(x){ const m=String(x&&x.message||x); if(who!=='me'){ btn.disabled=false; btn.textContent='Save date'; if(err) err.textContent=/staff_set_joined|Could not find/i.test(m)?'Run supabase_update_p9zzzs5.sql in Supabase first.':sxErr(x); return; } }
  jdxClose(); toast('Join date updated',new Date(ms).toLocaleDateString(undefined,{month:'long',day:'numeric',year:'numeric'}));
  if(who==='me'){ try{ sbQueuePush(true); }catch(e){} try{ pfRepaint(); if(state.view==='settings') renderView(); }catch(e){} }
  else { try{ const D=(_sxV.d.data=_sxV.d.data||{}); D.joined=ms; const c=document.querySelector('[data-testid="uprof-joined"]'); if(c){ const t=[...c.childNodes].pop(); if(t&&t.nodeType===3) t.textContent='Joined '+new Date(ms).toLocaleDateString(undefined,{month:'long',year:'numeric'}); } }catch(e){} } }
document.addEventListener('click',e=>{ const b=e.target&&e.target.closest&&e.target.closest('[data-act^="jdx-"]'); if(!b) return; e.preventDefault(); e.stopImmediatePropagation(); const a=b.dataset.act;
  if(a==='jdx-open') jdxOpen(b.dataset.who); else if(a==='jdx-close') jdxClose(); else if(a==='jdx-save') jdxSave(b.dataset.who,b); },true);
document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&document.getElementById('jdx')){ e.stopImmediatePropagation(); jdxClose(); } },true);
/* the person's own device takes the new date so it doesn't get published back over */
const _sta9zzzs5=stApply; stApply=async function(d){ try{ const rev=+d.mod_rev||0, seen=+(localStorage.getItem('sbx_mod_rev')||0), E=d&&d.mod_edits; if(rev>seen&&E&&+E.joined){ const p=Object.assign({},state.profile||{}); if(+p.joined!==+E.joined){ p.joined=+E.joined; state.profile=p; LS.set('treesh_profile',p); setTimeout(()=>{ try{ pfRepaint(); sbQueuePush(true); }catch(e){} },50); } } }catch(e){} return _sta9zzzs5.apply(this,arguments); };
