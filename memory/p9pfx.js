/* ---------- P9pfx: tidy profiles (empty sections become one compact grid) ---------- */
const PFX_LBL={'profile-meet-add':'Who to meet'};
function pfxTidy(){ const main=document.querySelector('#profile-panel .pf-main'); if(!main) return; const L=[...main.querySelectorAll('.sp-secs > .sp-ph')]; if(L.length<2) return;
  const box=document.createElement('section'); box.className='sp-card pfx-todo'; box.setAttribute('data-testid','profile-setup'); box.innerHTML='<h3 class="sp-h"><i data-lucide="sparkles"></i>Make it yours</h3><p class="pfx-sub">Pick what to add. Only you can see this.</p><div class="pfx-grid"></div>';
  const g=box.lastElementChild, host=L[0].parentElement; L.forEach(b=>{ const t=b.querySelector('b'); if(t){ const full=t.textContent; b.setAttribute('aria-label',full); const s=PFX_LBL[b.dataset.testid]||full.replace(/^(Add|Write|Pick) (an? |your )?/,''); t.textContent=s.charAt(0).toUpperCase()+s.slice(1); } g.appendChild(b); });
  host.appendChild(box); main.querySelectorAll('.sp-secs').forEach(s=>{ if(!s.children.length) s.remove(); }); icons(); }
{ const _r=renderProfile; renderProfile=function(){ const r=_r.apply(this,arguments); try{ pfxTidy(); }catch(e){ console.warn('profile tidy',e); } return r; }; }
MSH_NAMES['shop-box-sheet']=['Starlites Shop','shopping-bag'];
MSH_NAMES['shop-item-sheet']=['Starlites Shop','shopping-bag'];
MSH_NAMES['shop-order-sheet']=['Starlites Shop','shopping-bag'];
MSH_NAMES['shop-pay-sheet']=['Get Starlites','sparkles'];
MSH_NAMES['shop-won-sheet']=['Starlites Shop','shopping-bag'];
