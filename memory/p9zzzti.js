/* ---------- P9zzzti: PhotoCap popups as phone sheets; Song Map replay docked to the player; game pages ---------- */
/* replay controls sit on the player: above the mini player / bottom bar on phones, over the player bar on desktop */
function lylDock(){ const c=document.getElementById('lyl-chip'); if(!c||!LYL.on) return; const mini=document.querySelector('[data-testid="mini-player"]'), nav=document.getElementById('mobile-nav'), npo=state.npOpen;
  let host=null; if(!npo&&mini&&mini.offsetWidth&&getComputedStyle(mini).visibility!=='hidden'){ const r=mini.getBoundingClientRect(); if(r.top>0&&r.top<innerHeight) host=r; } if(!host&&!npo&&nav&&nav.offsetWidth){ const r=nav.getBoundingClientRect(); if(r.top>0&&r.top<innerHeight) host=r; }
  c.classList.toggle('is-dock',!!host); if(host){ c.style.top='auto'; c.style.bottom=Math.round(innerHeight-host.top+8)+'px'; c.style.left=Math.round(host.left+host.width/2)+'px'; c.style.maxWidth=Math.round(Math.min(host.width,560))+'px'; } else { c.style.top=''; c.style.bottom=''; c.style.left=''; c.style.maxWidth=''; }
  document.documentElement.classList.toggle('lyl-on',true); }
{ const _c=lylChip; lylChip=function(){ _c.apply(this,arguments); lylDock(); }; }
{ const _s=lylStop; lylStop=function(){ document.documentElement.classList.remove('lyl-on'); return _s.apply(this,arguments); }; }
setInterval(()=>{ if(LYL.on) lylDock(); },600); addEventListener('resize',()=>{ if(LYL.on) lylDock(); });

/* game pages: a real page for every game, on phone and desktop */
function gmpHtml(g){ const grad=`linear-gradient(135deg,${g.a||'#9328ff'},${g.b||'#4d128f'})`, thing=isThingKey(g.key), cover=g.banner||g.logo, more=Object.values(GAME_BY_KEY).filter(x=>x&&x.key!==g.key&&!x.soon&&!x.doc).slice(0,8);
  const badge=g.logo?`<img src="${esc(g.logo)}" alt="">`:`<span>${esc(g.mono||(g.name||'?').charAt(0))}</span>`;
  return `<button data-act="modal-close" aria-label="Close" data-testid="game-info-close" class="gmp-x press"><i data-lucide="x"></i></button>
  <div class="gmp-hero" style="--g:${grad}"><div class="gmp-ban">${cover?`<img src="${esc(cover)}" alt="${esc(g.name)} banner" data-testid="game-banner">`:`<i class="gmp-ban-g"></i>`}</div><div class="gmp-fade"></div>
    <div class="gmp-id"><span class="gmp-logo" style="background:${grad}">${badge}</span><div class="min-w-0"><p class="gmp-k">${esc(g.label||'Treesh Arcade')}</p><h2 class="font-display gmp-t" data-testid="game-title">${esc(g.name)}</h2></div></div></div>
  <div class="gmp-body"><div class="gmp-cta"><button data-act="game-play" data-key="${g.key}" data-testid="game-info-play-${g.key}" class="gmp-play press"><i data-lucide="${thing?'external-link':'play'}"></i>${thing?'Visit':'Play now'}</button></div>
    <div class="gmp-stats"><div><small>${/[A-Za-z]/.test(g.age||'')?'Rated':'Age'}</small><b>${esc(g.age||'All')}</b></div><div><small>Updated</small><b>${esc(g.updated||'Recently')}</b></div><div><small>Type</small><b>${thing?'Website':'Game'}</b></div></div>
    ${g.desc?`<section class="gmp-sec"><h3>About</h3><p data-testid="game-desc">${esc(g.desc)}</p></section>`:''}
    ${more.length?`<section class="gmp-sec"><h3>More to play</h3><div class="gmp-more no-scrollbar">${more.map((x,i)=>`<button type="button" data-gmp="${x.key}" data-testid="game-more-${x.key}" class="gmp-m press" style="--i:${i}"><span style="background:linear-gradient(135deg,${x.a||'#9328ff'},${x.b||'#4d128f'})">${x.banner||x.logo?`<img src="${esc(x.banner||x.logo)}" alt="">`:esc(x.mono||'?')}</span><b class="clamp-1">${esc(x.name)}</b></button>`).join('')}</div></section>`:''}</div>`; }
{ const _o=openGameInfo; openGameInfo=function(key){ const r=_o.apply(this,arguments), g=GAME_BY_KEY[key]; if(!g||g.soon) return r; const m=document.getElementById('modal'), p=m&&m.querySelector('.pm-panel, [data-act="modal-stop"]'); if(!p) return r;
  p.classList.add('gmp','te-sheet'); p.closest('.pm-bd').classList.add('gmp-bd'); p.innerHTML=gmpHtml(g); p.scrollTop=0; icons(); return r; }; }
document.addEventListener('click',e=>{ const b=e.target.closest&&e.target.closest('[data-gmp]'); if(!b) return; e.preventDefault(); e.stopImmediatePropagation(); openGameInfo(b.dataset.gmp); },true);
