/* ---------- P9pfz: a profile always opens on top; layers already open wait behind it ---------- */
const PFZ_SKIP='#app,#profile,#sx-root,#app-splash,#sp-veil,#lock,#toast,#mobile-nav,#pfb,#voice-ov,#fx-layer,#stars,script,style,link';
const pfzOpen=()=>!!(state.profileOpen||_sxV);
function pfzLift(me){ const own=document.getElementById(me); if(own) own.classList.remove('pfz-under'); const W=innerWidth*innerHeight*.5;
  [...document.body.children].forEach(r=>{ if(r===own||r.classList.contains('pfz-under')||(r.matches(PFZ_SKIP)&&r.id!=='sx-root')) return;
    const big=[r,...r.children].some(e=>{ const c=getComputedStyle(e), b=e.getBoundingClientRect(); return c.position==='fixed'&&+c.zIndex>84&&c.visibility!=='hidden'&&c.pointerEvents!=='none'&&b.width*b.height>=W; }); if(!big) return;
    r.classList.add('pfz-under'); if(/^modal2?$/.test(r.id)){ const id=()=>(r.firstElementChild&&r.firstElementChild.dataset.testid)||'', k=id(), o=new MutationObserver(()=>{ if(k&&id()===k) return; r.classList.remove('pfz-under'); o.disconnect(); }); o.observe(r,{childList:true}); } }); }
function pfzDrop(){ setTimeout(()=>{ if(!pfzOpen()) document.querySelectorAll('.pfz-under').forEach(e=>e.classList.remove('pfz-under')); },300); }
{ const _r=renderProfile; renderProfile=function(){ const now=!!state.profileOpen, p=document.getElementById('profile-panel'), fresh=now&&(!p||p.classList.contains('profile-out')); const r=_r.apply(this,arguments); if(fresh) pfzLift('profile'); else if(!now) pfzDrop(); return r; }; }
{ const _r=sxRender; sxRender=function(){ const o=document.getElementById('sx-root'), fresh=!o||o.classList.contains('is-out')||o.classList.contains('pfz-under'); const r=_r.apply(this,arguments); if(fresh) pfzLift('sx-root'); return r; }; const _c=sxClose; sxClose=function(){ const r=_c.apply(this,arguments); pfzDrop(); return r; }; }
{ const _c=closeProfile; closeProfile=function(){ const r=_c.apply(this,arguments); pfzDrop(); return r; }; }
