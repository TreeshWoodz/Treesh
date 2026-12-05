/* Profile buttons live in the top bar (replaces on mobile, appends on desktop when there's room) */
let _pfb={on:false,mo:null,raf:0,kind:''};
function pfbSrc(){ const sx=document.getElementById('sx-root'); if(sx&&typeof _sxV!=='undefined'&&_sxV&&!sx.classList.contains('is-out')){ const p=sx.querySelector('.sx-panel'); if(p) return {kind:'sx',root:sx,L:[...p.querySelectorAll('.sx-top .sx-top-l > button, .sx-top > button')],R:[...p.querySelectorAll('.sx-top .sx-top-r > button')],title:(p.querySelector('.sx-top-t')||{}).textContent||'Profile'}; }
  const pr=document.getElementById('profile'); if(state.profileOpen&&pr&&pr.querySelector('#profile-panel')){ const q=s=>pr.querySelector(s); return {kind:'own',root:pr,L:[q('.pf-close'),q('.pfx-max.pfx-own')].filter(Boolean),R:[...pr.querySelectorAll('[data-testid="hero-preview-profile"],[data-testid="hero-edit-profile"]')],title:'Your profile'}; }
  return null; }
function pfbBar(){ return document.querySelector('header .topbar-surface'); }
function pfbBtn(o,i,side){ const lbl=o.getAttribute('aria-label')||o.textContent.trim()||'Button', txt=o.textContent.trim(), ic=o.querySelector('svg'); return `<button type="button" class="pfb-b press${txt&&side==='R'?' has-t':''}${o.classList.contains('is-mod')?' is-mod':''}" data-pfb="${side}${i}" aria-label="${esc(lbl)}" title="${esc(lbl)}" data-testid="topbar-profile-${esc((o.dataset.testid||o.dataset.act||'btn').replace(/^(hero-|profile-module-|user-profile-|profile-|uprof-)/,''))}" style="--i:${i+(side==='R'?2:0)}">${ic?ic.outerHTML:''}${txt&&side==='R'?`<span>${esc(txt)}</span>`:''}</button>`; }
function pfbName(S){ if(S.kind==='sx'){ const d=_sxV&&_sxV.d; return d?(d.display_name||'@'+d.username):S.title.trim(); } const p=state.profile||{}; return p.display_name||p.nickname||p.name||'Your profile'; }
function pfbSync(){ cancelAnimationFrame(_pfb.raf); _pfb.raf=requestAnimationFrame(pfbPaint); }
function pfbPaint(){ const S=pfbSrc(), bar=pfbBar(), H=document.documentElement; let el=document.getElementById('pfb');
  if(!S||!bar){ if(el&&!el.classList.contains('is-out')){ el.classList.remove('is-in'); el.classList.add('is-out'); H.classList.remove('pfb-rep'); setTimeout(()=>{ const x=document.getElementById('pfb'); if(x&&x.classList.contains('is-out')){ x.remove(); if(!document.getElementById('pfb')) H.classList.remove('pfb-on','pfb-sxon'); } },380); } _pfb.on=false; if(_pfb.mo){ _pfb.mo.disconnect(); _pfb.mo=null; } return; }
  [...S.L,...S.R].forEach(b=>{ if(!b.classList.contains('pfb-src')) b.classList.add('pfb-src'); }); if(S.kind==='sx'&&!S.root.classList.contains('pfb-sx')) S.root.classList.add('pfb-sx');
  if(!el||el.parentElement!==bar){ if(el) el.remove(); el=document.createElement('div'); el.id='pfb'; el.setAttribute('data-testid','topbar-profile-bar'); bar.prepend(el); requestAnimationFrame(()=>requestAnimationFrame(()=>el.classList.add('is-in'))); }
  if(el.classList.contains('is-out')){ el.classList.remove('is-out'); el.classList.add('is-in'); }
  const r=bar.getBoundingClientRect(), btns=[...bar.querySelectorAll(':scope > button, :scope > div:not(#pfb) > button, :scope > a')].filter(b=>b.offsetWidth), first=btns.length?Math.min(...btns.map(b=>b.getBoundingClientRect().left)):r.right;
  const need=96+S.R.reduce((a,b)=>a+(b.textContent.trim()?118:50),0)+50, room=first-r.left-24, rep=innerWidth<1024||room<need;
  el.classList.toggle('rep',rep); el.dataset.kind=S.kind; el.style.height=rep&&bar.dataset.nnrPin?bar.dataset.nnrPin+'px':'';
  const ttl=esc(pfbName(S)), mi=(b,k)=>{ const lbl=b.textContent.trim()||b.getAttribute('aria-label')||'Option', ic=b.querySelector('svg'); return `<button type="button" role="menuitem" class="pfb-mi press" data-pfb="${k}" data-testid="topbar-profile-menu-${esc((b.dataset.testid||b.dataset.act||'item').replace(/^(hero-|profile-module-|user-profile-|profile-|uprof-)/,''))}">${ic?ic.outerHTML:''}<span>${esc(lbl)}</span></button>`; };
  const html=rep?`<div class="pfb-l">${S.L.slice(0,1).map((b,i)=>pfbBtn(b,i,'L')).join('')}</div><span class="pfb-t clamp-1" data-testid="topbar-profile-name">${ttl}</span><div class="pfb-r"><button type="button" class="pfb-b press" data-act="pfb-menu" aria-label="Profile options" aria-haspopup="menu" data-testid="topbar-profile-menu" style="--i:2"><i data-lucide="ellipsis-vertical"></i></button></div><div class="pfb-menu" role="menu" data-testid="topbar-profile-menu-list">${S.L.slice(1).map((b,i)=>mi(b,'L'+(i+1))).join('')}${S.R.map((b,i)=>mi(b,'R'+i)).join('')}</div>`
    :`<div class="pfb-l">${S.L.map((b,i)=>pfbBtn(b,i,'L')).join('')}</div><span class="pfb-t clamp-1" data-testid="topbar-profile-name">${ttl}</span><div class="pfb-r">${S.R.map((b,i)=>pfbBtn(b,i,'R')).join('')}</div>`;
  if(el._h!==html){ const open=el.classList.contains('menu-open'); el.innerHTML=html; el._h=html; el._dc=''; icons(); el.classList.toggle('menu-open',open&&rep); }
  H.style.setProperty('--pfb-b',r.bottom+'px'); H.classList.add('pfb-on'); H.classList.toggle('pfb-sxon',S.kind==='sx'); H.classList.toggle('pfb-rep',rep);
  if(!_pfb.mo||_pfb.kind!==S.kind){ if(_pfb.mo) _pfb.mo.disconnect(); _pfb.mo=new MutationObserver(pfbSync); _pfb.mo.observe(S.root,{subtree:true,childList:true,attributes:true,attributeFilter:['class','aria-label']}); _pfb.kind=S.kind; }
  _pfb.on=true; }
document.addEventListener('click',e=>{ const el=document.getElementById('pfb'), m=e.target&&e.target.closest&&e.target.closest('#pfb [data-act="pfb-menu"]'); if(m){ e.preventDefault(); e.stopPropagation(); el.classList.toggle('menu-open'); return; } if(el&&el.classList.contains('menu-open')&&!(e.target.closest&&e.target.closest('#pfb .pfb-menu'))){ el.classList.remove('menu-open'); } if(el&&e.target.closest&&e.target.closest('#pfb .pfb-menu [data-pfb], #pfb .pfb-menu [data-act]')) setTimeout(()=>el.classList.remove('menu-open'),10); },true);
document.addEventListener('click',e=>{ const b=e.target&&e.target.closest&&e.target.closest('#pfb [data-pfb]'); if(!b) return; e.preventDefault(); e.stopPropagation(); const S=pfbSrc(); if(!S) return; const k=b.dataset.pfb, o=(k[0]==='L'?S.L:S.R)[+k.slice(1)]; if(o) o.click(); },true);
const pfbKick=()=>{ pfbSync(); setTimeout(pfbSync,60); setTimeout(pfbSync,450); };
const _op9zzzh=openProfile; openProfile=function(){ const r=_op9zzzh.apply(this,arguments); pfbKick(); return r; };
const _cp9zzzh=closeProfile; closeProfile=function(){ const r=_cp9zzzh.apply(this,arguments); pfbKick(); return r; };
const _sr9zzzh=sxRender; sxRender=function(){ const r=_sr9zzzh.apply(this,arguments); pfbKick(); return r; };
const _sc9zzzh=sxClose; sxClose=function(){ const r=_sc9zzzh.apply(this,arguments); pfbKick(); return r; };
window.addEventListener('resize',pfbSync);
const _ssl9zzzh=syncScrollLock; syncScrollLock=function(){ const r=_ssl9zzzh.apply(this,arguments); document.documentElement.style.setProperty('--lock-y',(_locked?_scrollLockY:0)+'px'); return r; };
/* daily Starlites: shown in the top/bottom bar like other notifications, 15s after the app loads */
const _cds9zzzh=checkDailyStars; let _cdsT=0;
checkDailyStars=function(){ const wait=15000-performance.now(); if(wait>0){ clearTimeout(_cdsT); _cdsT=setTimeout(()=>checkDailyStars(),wait+50); return; }
  const k=state.notifInNav; state.notifInNav=true; try{ return _cds9zzzh.apply(this,arguments); } finally{ state.notifInNav=k; } };
