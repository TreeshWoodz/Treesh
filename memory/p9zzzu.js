/* ---------- P9zzzu: auto-hide in Now Playing: after 6s without input the controls fade away and the cover + song info glide to the centre; a tap brings everything back ---------- */
state.npIdle=LS.get('treesh_np_idle',false);
const NPI={t:0,on:false,lines:[],mo:null,mt:0};
const NPI_MS=6000;
function npiRoot(){ return document.querySelector('#np .np9[data-np-root]'); }
function npiCan(){ if(!state.npIdle||!state.npOpen||state.lyricsEdit||(state.showLyrics&&(state.lyricSelect||state.karaoke))||(state.karaoke&&state.karFull)||state.npsOpen||state.queueOpen||document.hidden) return false;
  const r=npiRoot(); if(!r||!r.querySelector(state.showLyrics?'#np-lyrics':'.np9-stage > .np9-art')) return false;
  const b=r.querySelector('.np9-body'); if(r.classList.contains('dnp')&&b&&b.scrollTop>30) return false;
  const a=document.activeElement; if(a&&a.matches&&a.matches('input:not([type=range]),textarea,select,[contenteditable="true"]')) return false;
  return ![...document.querySelectorAll('[role="dialog"],[aria-modal="true"]')].some(el=>!el.closest('#np')&&el.getClientRects().length); }
function npiParts(r){ const stage=r.querySelector('.np9-stage'), art=stage&&stage.querySelector(':scope > .np9-art'), tx=r.querySelector('.np9-meta > .min-w-0');
  const lines=tx?[...tx.children].filter(e=>e.getClientRects().length):[]; const pk=r.querySelector('.np-peek:not(.is-empty)'); if(pk&&pk.getClientRects().length) lines.push(pk); return {stage,art,lines}; }
/* where the visible text of a line sits (text is left-aligned, so centre the words, not the box) */
function npiTextX(e){ const er=e.getBoundingClientRect(), rg=document.createRange(); rg.selectNodeContents(e); const q=rg.getBoundingClientRect();
  const l=q.width?Math.max(q.left,er.left):er.left, rt=q.width?Math.min(q.right,er.right):er.right; return (l+rt)/2; }
function npiLayout(r,instant){ const {stage,art,lines}=npiParts(r); if(!stage||!art) return; const mv=[stage,...lines];
  mv.forEach(e=>{ e.classList.add('npi-mv'); e.style.transition='none'; e.style.transform=''; }); void r.offsetHeight;
  const R=r.getBoundingClientRect(), A=art.getBoundingClientRect(), S=stage.getBoundingClientRect(), cx=R.left+R.width/2;
  const L=lines.map(e=>{ const b=e.getBoundingClientRect(); return {e,top:b.top,bottom:b.bottom,cx:npiTextX(e)}; });
  const t0=L.length?Math.min(...L.map(x=>x.top)):0, th=L.length?Math.max(...L.map(x=>x.bottom))-t0:0, G=L.length?Math.round(Math.max(18,Math.min(30,R.height*.032))):0;
  const pad=Math.max(36,R.height*.08), k=Math.max(.5,Math.min(1.08,(R.height-pad*2-th-G)/A.height)), H=A.height*k+G+th, top=R.top+(R.height-H)/2;
  stage.style.transformOrigin=`${(A.left-S.left+A.width/2).toFixed(1)}px ${(A.top-S.top+A.height/2).toFixed(1)}px`;
  const put=(e,v)=>{ e.style.transition=instant?'none':''; e.style.transform=v; };
  put(stage,`translate3d(${(cx-A.left-A.width/2).toFixed(1)}px,${(top+A.height*k/2-A.top-A.height/2).toFixed(1)}px,0) scale(${k.toFixed(3)})`);
  NPI.lines=L.map(x=>{ const dx=cx-x.cx, dy=top+A.height*k+G+(x.top-t0)-x.top; put(x.e,`translate3d(${dx.toFixed(1)}px,${dy.toFixed(1)}px,0)`); return {e:x.e,dx,dy}; });
  if(instant){ void r.offsetHeight; mv.forEach(e=>{ e.style.transition=''; }); } }
/* the live lyric under the title changes while idle: keep its words centred */
function npiRecentre(){ const r=npiRoot(); if(!NPI.on||!r) return; const cx=r.getBoundingClientRect().left+r.getBoundingClientRect().width/2;
  NPI.lines.forEach(x=>{ if(!x.e.isConnected||!x.e.classList.contains('np-peek')) return; const base=npiTextX(x.e)-x.dx; x.dx=cx-base; x.e.style.transform=`translate3d(${x.dx.toFixed(1)}px,${x.dy.toFixed(1)}px,0)`; }); }
function npiWatch(r){ if(NPI.mo) NPI.mo.disconnect(); const pk=r.querySelector('.np-peek'); if(!pk||!window.MutationObserver) return;
  NPI.mo=new MutationObserver(()=>{ clearTimeout(NPI.mt); NPI.mt=setTimeout(npiRecentre,40); }); NPI.mo.observe(pk,{childList:true,subtree:true,characterData:true}); }
function npiChrome(r){ if(!r.querySelector('.npi-shield')) r.insertAdjacentHTML('beforeend','<div class="npi-shield" data-testid="np-idle-shield" aria-hidden="true"></div>');
  const n=+LS.get('treesh_np_idle_hint',0)||0; if(n<3&&!r.querySelector('.npi-hint')){ LS.set('treesh_np_idle_hint',n+1); r.insertAdjacentHTML('beforeend',`<p class="npi-hint" data-testid="np-idle-hint">${dnpMQ.matches?'Move the mouse or click to bring the controls back':'Tap anywhere to bring the controls back'}</p>`); } }
function npiSleep(){ NPI.t=0; if(NPI.on) return; if(!npiCan()){ npiArm(); return; } const r=npiRoot();
  NPI.on=true;
  /* lyrics view: the controls step away and the lyrics grow into their space; the cover, title and artist stay */
  if(state.showLyrics){ npiVT(()=>{ if(!NPI.on) return; r.classList.add('np-idle','npi-ly'); document.documentElement.classList.add('npi-on'); npiChrome(r); npiLyFit(); }); return; }
  r.classList.add('np-idle'); document.documentElement.classList.add('npi-on'); npiChrome(r); npiWatch(r);
  /* desktop: the docked player becomes a screen in the middle of a dark (or accent) room, then the song settles into its centre */
  if(r.classList.contains('dnp')){ npiTvBg(); document.documentElement.classList.add('npi-tv'); npiAfterTv(r,()=>{ if(NPI.on) npiLayout(r,false); }); } else npiLayout(r,false); }
function npiTvBg(){ document.documentElement.classList.toggle('npi-tv-accent',LS.get('treesh_np_tv','black')==='accent'); if(!document.getElementById('npi-tvbg')) document.body.insertAdjacentHTML('beforeend','<div id="npi-tvbg" aria-hidden="true" data-testid="np-idle-backdrop"><i class="npi-led"></i></div>'); }
function npiAfterTv(r,fn){ let done=false; const te=e=>{ if(e.target===r&&(e.propertyName==='top'||e.propertyName==='left')) go(); }; const go=()=>{ if(done) return; done=true; r.removeEventListener('transitionend',te); fn(); };
  r.addEventListener('transitionend',te); setTimeout(go,1400); }
function npiTvHtml(pfx){ const v=LS.get('treesh_np_tv','black'), b=(id,l)=>`<button type="button" data-act="npi-tv" data-val="${id}" data-testid="${pfx}-tv-${id}" aria-pressed="${v===id}" class="npi-tvb press${v===id?' is-on':''}"><span class="npi-tvd is-${id}"></span>${l}</button>`;
  return `<div class="npi-tvopt" data-testid="${pfx}-tv-backdrop"><span class="min-w-0"><b>Desktop screen backdrop</b><small>While hidden, the player becomes a screen in the middle</small></span><div>${b('black','Black')}${b('accent','Accent')}</div></div>`; }
function npiWake(fromTap,instant){ const r=npiRoot(); NPI.on=false; NPI.lines=[]; if(NPI.mo){ NPI.mo.disconnect(); NPI.mo=null; } const ly=!!(r&&r.classList.contains('npi-ly'));
  const undo=()=>{ if(NPI.on) return; document.documentElement.classList.remove('npi-on','npi-tv'); if(!r) return; r.classList.remove('np-idle','npi-ly'); r.querySelectorAll('.npi-mv').forEach(e=>{ e.style.transition=''; e.style.transform=''; }); r.querySelectorAll('.npi-hint').forEach(h=>h.remove()); if(ly) npiLyFit(); };
  if(ly&&!instant) npiVT(undo); else undo(); if(!r) return;
  /* the tap that wakes the player only wakes it: the shield takes that click, then steps aside */
  const sh=r.querySelector('.npi-shield'); if(sh){ sh.classList.add('is-eat'); setTimeout(()=>{ if(!NPI.on||!sh.closest('.np-idle')) sh.remove(); },fromTap?700:350); } }
function npiArm(){ clearTimeout(NPI.t); NPI.t=0; if(state.npIdle&&state.npOpen) NPI.t=setTimeout(npiSleep,NPI_MS); }
function npiPoke(e){ if(!state.npIdle||!state.npOpen) return; if(NPI.on) npiWake(e.type==='pointerdown'); npiArm(); }
/* only a real mouse move counts: browsers send a still pointer a move event whenever the page moves under it */
['pointerdown','pointermove','keydown','wheel'].forEach(ev=>document.addEventListener(ev,e=>{ if(ev==='pointermove'){ if(e.pointerType!=='mouse') return; const moved=NPI.mx!=null&&Math.abs(e.clientX-NPI.mx)+Math.abs(e.clientY-NPI.my)>=3; NPI.mx=e.clientX; NPI.my=e.clientY; if(!moved) return; } npiPoke(e); },{capture:true,passive:true}));
function npiVT(fn){ if(document.startViewTransition&&!document.hidden&&!(typeof npmReduced==='function'&&npmReduced())){ try{ document.startViewTransition(fn); return; }catch(e){} } fn(); }
function npiLyFit(){ setTimeout(()=>{ try{ if(state.showLyrics) updateLyricHighlight(true); }catch(e){} },60); }
document.addEventListener('click',e=>{ const sh=e.target&&e.target.closest&&e.target.closest('.npi-shield'); if(!sh) return; e.preventDefault(); e.stopImmediatePropagation(); if(!NPI.on) sh.remove(); },true);
document.addEventListener('visibilitychange',()=>{ if(!document.hidden) npiArm(); });
window.addEventListener('resize',()=>{ if(!NPI.on) return; clearTimeout(NPI.rz); NPI.rz=setTimeout(()=>{ const r=npiRoot(); if(r&&NPI.on){ if(state.showLyrics) npiLyFit(); else npiLayout(r,true); } },120); },{passive:true});
const _rnp9zzzu=renderNP; renderNP=function(){ const r=_rnp9zzzu.apply(this,arguments); try{ const root=npiRoot(); if(!root) return r; root.classList.toggle('npi-arm',!!state.npIdle); document.documentElement.classList.toggle('npi-arm-on',!!state.npIdle);
    if(NPI.on){ if(npiCan()){ root.classList.add('np-idle'); root.classList.toggle('npi-ly',!!state.showLyrics); npiChrome(root); root.querySelectorAll('.npi-hint').forEach(h=>h.remove()); if(state.showLyrics) npiLyFit(); else { requestAnimationFrame(()=>{ if(NPI.on) npiLayout(root,true); }); npiWatch(root); } } else { npiWake(false,true); npiArm(); } }
    else if(!NPI.t) npiArm(); }catch(e){ console.warn('npi',e); } return r; };
const _cnp9zzzu=closeNP; closeNP=function(){ clearTimeout(NPI.t); NPI.t=0; if(NPI.on) npiWake(false,true); return _cnp9zzzu.apply(this,arguments); };
function npiToggle(){ state.npIdle=!state.npIdle; LS.set('treesh_np_idle',state.npIdle); if(!state.npIdle){ clearTimeout(NPI.t); NPI.t=0; if(NPI.on) npiWake(false); }
  const r=npiRoot(); if(r) r.classList.toggle('npi-arm',state.npIdle); document.documentElement.classList.toggle('npi-arm-on',!!state.npIdle); npiArm(); npsSync(); if(state.view==='settings') renderView();
  toast(state.npIdle?'Auto-hide on':'Auto-hide off',state.npIdle?'After 6 seconds without a touch, the song takes centre stage':'Controls stay on screen'); }
window.addEventListener('click',e=>{ const b=e.target&&e.target.closest&&e.target.closest('[data-act="np-idle"],[data-act="npi-tv"]'); if(!b) return; e.preventDefault(); e.stopImmediatePropagation();
  if(b.dataset.act==='np-idle'){ npiToggle(); return; } LS.set('treesh_np_tv',b.dataset.val==='accent'?'accent':'black'); document.documentElement.classList.toggle('npi-tv-accent',b.dataset.val==='accent'); npsSync(); if(state.view==='settings') renderView(); },true);
const NPI_SW=()=>npsSwitch('np-idle','np-style-idle-toggle',!!state.npIdle,'eye-off','Auto-hide controls','After 6 seconds idle only the cover and song info stay, centred');
const _npsH9zzzu=npsHtml; npsHtml=function(){ const h=_npsH9zzzu.apply(this,arguments), i=h.indexOf('<div class="nps-opts">'); return i<0?h:h.slice(0,i+22)+NPI_SW()+(state.npIdle?npiTvHtml('np-style'):'')+h.slice(i+22); };
const _npSet9zzzu=npSettingsHtml; npSettingsHtml=function(tab){ const h=_npSet9zzzu.apply(this,arguments), i=h.indexOf('</div></section>');
  return i<0?h:h.slice(0,i)+toggleCard('np-idle','settings-np-idle',!!state.npIdle,'eye-off','Auto-hide controls','After 6 seconds without a touch, the controls fade and the cover and song info move to the centre. Tap to bring them back')+(state.npIdle?npiTvHtml('settings'):'')+h.slice(i); };
