/* ---------- P9zzztb: THE REPLAY rewards. Finishing it unlocks a banner, a badge and an avatar decor you can show on your profile and/or the bottom bar / sidebar ---------- */
SB_LOCAL.push('treesh_rp_awards');
state.rpw=LS.get('treesh_rp_awards',{})||{};
const rpwHas=y=>!!(state.rpw.got&&state.rpw.got[String(y||rpYear())]);
const rpwAny=()=>!!(state.rpw.got&&Object.keys(state.rpw.got).length);
const rpwY=()=>state.rpw.y||rpYear();
function rpwSave(){ LS.set('treesh_rp_awards',state.rpw); try{ sxPublishSoon(); }catch(e){} }
function rpwAward(){ const y=String(rpYear()); state.rpw.got=state.rpw.got||{}; if(state.rpw.got[y]) return false; state.rpw.got[y]=Date.now(); state.rpw.y=+y; rpwSave(); try{ navigator.vibrate&&navigator.vibrate([12,40,12]); }catch(e){} return true; }
for(let y=2025;y<=new Date().getFullYear()+1;y++) PF_BADGES.push({id:'replay'+y,ic:'disc-3',label:'THE REPLAY '+y,desc:'Watched your '+y+' Replay',ok:()=>rpwHas(y)});
function rpwDecorHtml(big){ return `<span class="rpd${big?' is-big':''}" aria-hidden="true"><i class="rpd-ring"></i><i class="rpd-glow"></i><i class="rpd-sp s1"></i><i class="rpd-sp s2"></i><i class="rpd-sp s3"></i>${big?`<b class="rpd-tag">REPLAY \u2019${String(rpwY()).slice(2)}</b>`:''}</span>`; }
function rpwGiftHtml(){ const y=rpYear(), d=state.rpw;
  return `<p class="rp-in rp-kick" style="--d:0">One more thing</p><h2 class="rp-in rp-title" style="--d:1">You unlocked ${y} rewards</h2><p class="rp-in rp-sub" style="--d:2">Only for people who watched their Replay.</p>
  <div class="rpw-grid"><div class="rpw-it rp-in" style="--d:3" data-testid="replay-reward-banner"><span class="rpw-ban" style="background-image:url('${rpwBannerUrl()}')"></span><b>Replay banner</b><button type="button" data-act="rpw-ban" class="rpw-btn press" data-testid="replay-use-banner"><i data-lucide="image"></i>Use as banner</button></div>
  <div class="rpw-it rp-in" style="--d:4" data-testid="replay-reward-badge"><span class="rpw-badge"><i data-lucide="disc-3"></i></span><b>THE REPLAY ${y} badge</b><small><i data-lucide="badge-check"></i>Added to your badges</small></div>
  <div class="rpw-it rp-in" style="--d:5" data-testid="replay-reward-decor"><span class="rpw-dec"><span class="rpw-av">${pftMe().img?img(pftMe().img,'h-full w-full object-cover'):`<b>${esc((pftMe().n||'T').charAt(0))}</b>`}</span>${rpwDecorHtml(true)}</span><b>Avatar decor</b>
    <div class="rpw-tg">${rpwTg('pf','Profile pic',d.pf)}${rpwTg('nav',pfzDesk()?'Sidebar':'Bottom bar',d.nav)}</div></div></div>`; }
function rpwTg(k,l,on){ return `<button type="button" data-act="rpw-dec" data-k="${k}" role="switch" aria-checked="${!!on}" class="rpw-chip press${on?' on':''}" data-testid="replay-decor-${k}"><i data-lucide="${on?'check':'plus'}"></i>${l}</button>`; }
let _rpwBan='';
function rpwBannerUrl(){ if(_rpwBan) return _rpwBan; const W=1500,H=500,c=document.createElement('canvas'); c.width=W; c.height=H; const g=c.getContext('2d'); const ac=getComputedStyle(document.documentElement).getPropertyValue('--treesh-purple').trim()||'#9328ff';
  g.fillStyle='#0c0816'; g.fillRect(0,0,W,H); [[220,120,520,ac],[1180,380,560,'#ff5fa2'],[820,40,420,'#22d3ee'],[1350,60,300,'#ffd36b']].forEach(([x,y,r,col])=>{ const rg=g.createRadialGradient(x,y,0,x,y,r); rg.addColorStop(0,col); rg.addColorStop(1,'transparent'); g.globalAlpha=.75; g.fillStyle=rg; g.fillRect(0,0,W,H); }); g.globalAlpha=1;
  g.strokeStyle='rgba(255,255,255,.08)'; g.lineWidth=2; for(let i=0;i<9;i++){ g.beginPath(); g.arc(W/2,H/2,60+i*34,0,Math.PI*2); g.stroke(); }
  g.fillStyle='rgba(255,255,255,.92)'; g.textBaseline='middle'; g.textAlign='center'; g.font='900 92px "Special Gothic Expanded One", system-ui, sans-serif'; g.fillText('THE REPLAY',W/2,H/2-24); g.font='800 54px system-ui, sans-serif'; g.fillStyle='rgba(255,255,255,.7)'; g.fillText(String(rpYear())+' \u00b7 TREESH',W/2,H/2+62);
  for(let i=0;i<40;i++){ g.fillStyle=`rgba(255,255,255,${Math.random()*.6})`; g.beginPath(); g.arc(Math.random()*W,Math.random()*H,Math.random()*2.2,0,7); g.fill(); }
  try{ _rpwBan=c.toDataURL('image/jpeg',.88); }catch(e){} return _rpwBan; }
{ const _sl=rpSlides; rpSlides=function(S){ const L=_sl.apply(this,arguments); L.push({k:'gift',bg:'z',h:''}); return L; }; }
{ const _go=rpGo; rpGo=function(i){ if(RP.L){ const j=Math.max(0,Math.min(RP.L.length-1,i)), sl=RP.L[j]; if(sl&&sl.k==='gift'){ const fresh=rpwAward(); sl.h=rpwGiftHtml(); if(fresh) setTimeout(()=>toast('Replay rewards unlocked','Banner, badge and avatar decor are yours'),600); } } const r=_go.apply(this,arguments); if(RP.L&&RP.L[RP.i]&&RP.L[RP.i].k==='gift') RP.paused=true; return r; }; }
document.addEventListener('click',e=>{ const b=e.target.closest&&e.target.closest('[data-act="rpw-ban"],[data-act="rpw-dec"]'); if(!b) return; e.preventDefault(); e.stopImmediatePropagation();
  if(b.dataset.act==='rpw-ban'){ const u=rpwBannerUrl(); if(!u) return; pfBannerApply(u); b.innerHTML='<i data-lucide="check"></i>Banner set'; b.classList.add('on'); icons(); return; }
  const k=b.dataset.k; state.rpw[k]=!state.rpw[k]; rpwSave(); rpwPaint(); const on=state.rpw[k]; b.classList.toggle('on',on); b.setAttribute('aria-checked',on); b.querySelector('svg,i')&&(b.innerHTML=`<i data-lucide="${on?'check':'plus'}"></i>${b.textContent}`); icons(); },true);
/* paint the decor onto avatars */
function rpwPut(av,big){ if(!av||!av.parentElement) return; const host=av.parentElement; let d=host.querySelector(':scope > .rpd'); if(!d){ host.classList.add('rpd-host'); host.insertAdjacentHTML('beforeend',rpwDecorHtml(big)); d=host.querySelector(':scope > .rpd'); }
  const pad=big?Math.max(6,av.offsetWidth*.09):Math.max(3,av.offsetWidth*.12); Object.assign(d.style,{left:(av.offsetLeft-pad)+'px',top:(av.offsetTop-pad)+'px',width:(av.offsetWidth+pad*2)+'px',height:(av.offsetHeight+pad*2)+'px'}); }
function rpwOff(sel){ document.querySelectorAll(sel).forEach(d=>d.remove()); }
function rpwPaint(){ const ok=rpwAny();
  if(ok&&state.rpw.pf) rpwPut(document.querySelector('#profile-panel .pf-avatar'),true); else rpwOff('#profile-panel .rpd');
  if(ok&&state.rpw.nav){ rpwPut(document.querySelector('[data-testid="nav-profile-avatar"]'),false); const s=document.querySelector('[data-testid="sidebar-profile-button"]'); rpwPut(s&&s.firstElementChild,false); } else rpwOff('#mobile-nav .rpd, [data-testid="sidebar-profile-button"] .rpd, .nav-pf .rpd');
  const sx=document.querySelector('#sx-root .sx-hero .sx-av.is-big'), D=_sxV&&_sxV.d&&_sxV.d.data; if(sx&&D&&D.rpd&&D.rpd.pf&&!sx.parentElement.querySelector(':scope > .rpd')) rpwPut(sx,true); }
{ const _snap=sxSnapshot; sxSnapshot=function(){ const o=_snap.apply(this,arguments); if(rpwAny()) o.rpd={y:rpwY(),pf:!!state.rpw.pf}; return o; }; }
{ let q=0; const kick=()=>{ if(!q) q=requestAnimationFrame(()=>{ q=0; try{ rpwPaint(); }catch(e){} }); }; new MutationObserver(kick).observe(document.body,{childList:true,subtree:true}); addEventListener('resize',kick,{passive:true}); }
/* Settings: change it any time once unlocked */
function rpwSetHtml(){ const d=state.rpw; return `<div class="pps-set rpw-set" data-testid="settings-replay-rewards"><div class="pps-set-h"><span class="pps-set-ic"><i data-lucide="disc-3"></i></span><div class="min-w-0 flex-1"><b>Replay rewards</b><small>From THE REPLAY ${rpwY()}. Show your avatar decor where you like.</small></div></div><div class="rpw-tg">${rpwTg('pf','Profile pic',d.pf)}${rpwTg('nav',pfzDesk()?'Sidebar':'Bottom bar',d.nav)}<button type="button" data-act="rpw-ban" class="rpw-chip press" data-testid="settings-replay-banner"><i data-lucide="image"></i>Use Replay banner</button></div></div>`; }
{ const _rv=renderView; renderView=function(){ const r=_rv.apply(this,arguments); if(state.view==='settings'&&rpwAny()) try{ const p=document.querySelector('[data-testid="settings-perf"]'); if(p&&!document.querySelector('[data-testid="settings-replay-rewards"]')){ p.insertAdjacentHTML('afterend',rpwSetHtml()); icons(); } }catch(e){} return r; }; }
