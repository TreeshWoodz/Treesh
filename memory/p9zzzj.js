/* Home: Welcome to the Woodz merged into What's New + desktop NEW MUSIC / NEW ARTIST slides */
const _mfm9zzzj=mkFromMarkers; mkFromMarkers=function(page,html){ if(page==='library'&&typeof html==='string'&&html.includes('<!--mk:whatsnew--><section')) html=html.replace(/<!--mk:hero-->[\s\S]*?(?=<!--mk:whatsnew-->)/,''); html=html.replace(/(<h2 class="text-lg font-bold capitalize">All Music<\/h2>)/,'<div class="wnh-am">$1<button data-act="shuffle-all" data-testid="all-music-shuffle" class="wnh-amb press"><i data-lucide="shuffle"></i>Shuffle all</button></div>'); arguments[1]=html; return _mfm9zzzj.apply(this,arguments); };
const _wns9zzzj=whatsNewSection; whatsNewSection=function(){ let h=_wns9zzzj.apply(this,arguments); if(!h) return h; const n=vis(SONGS).filter(s=>!s._user).length;
  h=h.replace('<section class="space-y-3" data-testid="whats-new">','<section class="wnh space-y-4" data-testid="whats-new">').replace('<div class="flex items-center justify-between">','<div class="wnh-top">')
   .replace(/<h2 class="flex items-center gap-2 text-lg font-bold">[\s\S]*?<\/h2>/,`<div class="wnh-head min-w-0" data-testid="home-welcome"><p class="wnh-k"><span></span>What\u2019s New on Treesh</p><h1 class="wnh-t">Welcome to the <span class="shimmer">Woodz</span></h1><p class="wnh-s">Sing, write, make beats, design and play. ${n} tracks from the Icons, ready when you are.</p></div>`)
   .replace(/<div id="wn-dots" class="([^"]*)">([\s\S]*?)<\/div>\s*<\/section>\s*$/,(m,c,d)=>`<div class="wnh-foot"><div id="wn-dots" class="wnh-dots ${c}">${d}</div></div></section>`);
  return h; };
function wnjIsNew(a){ const t=artistSongs(a.id).map(s=>dateMs(s.creationDate)).filter(Boolean); return !!t.length&&Date.now()-Math.min(...t)<=60*864e5; }
function wnjLatest(list,skip){ return [...list].filter(s=>s.id!==skip).sort((a,b)=>dateMs(b.creationDate)-dateMs(a.creationDate)).slice(0,3); }
function wnjRow(s,i){ return `<button data-act="wn-play-song" data-id="${esc(s.id)}" data-testid="wn-track-${esc(s.id)}" class="wnj-row press" style="--i:${i}"><span class="wnj-cov">${img(s.coverArt,'h-full w-full object-cover')}<i data-lucide="play" class="fill-current"></i></span><span class="min-w-0 flex-1"><b class="clamp-1">${esc(s.title)}</b><em class="clamp-1">${esc(s.artist)} \u00b7 ${relDate(s.creationDate)}</em></span></button>`; }
const _wsl9zzzj=wnSlide; wnSlide=function(item){ let h=_wsl9zzzj.apply(this,arguments); if(!item||!['song','artist','rediscover'].includes(item.kind)) return h;
  const est=item.kind==='artist'&&!wnjIsNew(item.artist); if(est) h=h.split('</i>New Artist</span>').join('</i>Established</span>').split('Fresh on Treesh').join('New release');
  const k=h.indexOf('<div class="relative hidden h-full flex-col justify-end p-8 lg:flex">'); if(k<0) return h;
  let src,cat,ic,title,sub,meta,act,id,side,sideH,extra='';
  if(item.kind==='song'){ const s=item.song, aid=(s.artistIds||[])[0]; src=s.coverArt; cat='New Music'; ic='sparkles'; title=s.title; sub=s.artist+(s.featuring?` \u00b7 feat. ${s.featuring}`:''); act='wn-play-song'; id=s.id;
    meta=`${s.genre?`<span class="wnj-pill">${esc(s.genre)}</span>`:''}<span class="wnj-dim">${relDate(s.creationDate)}</span>`;
    side=aid?wnjLatest(artistSongs(aid),s.id):[]; sideH=side.length?`More from ${s.artist}`:'Also new on Treesh'; if(!side.length) side=wnjLatest(vis(SONGS.filter(x=>!x._user)),s.id);
    if(aid) extra=`<button data-act="artist-open" data-id="${esc(aid)}" data-testid="wn-artist-${esc(s.id)}" class="wnj-ghost press"><i data-lucide="user-round"></i>Artist</button>`;
  } else { const a=item.artist, list=artistSongs(a.id); src=a.image||a.background; cat=item.kind==='rediscover'?'Rediscover':est?'Established':'New Artist'; ic=item.kind==='rediscover'?'gem':est?'award':'badge-check'; title=a.name; sub=a.role||'Music Artist'; act='wn-play-artist'; id=a.id;
    meta=`<span class="wnj-pill">${list.length} track${list.length===1?'':'s'}</span><span class="wnj-dim">${item.kind==='rediscover'?'From the vault':est?'New release':'Fresh on Treesh'}</span>`;
    side=wnjLatest(list); sideH='Latest tracks'; extra=`<button data-act="artist-open" data-id="${esc(a.id)}" data-testid="wn-artist-${esc(a.id)}" class="wnj-ghost press"><i data-lucide="user-round"></i>View profile</button>`; }
  const round=item.kind!=='song'?' wnj-round':'';
  const desk=`<div class="wnj relative hidden h-full items-center gap-8 px-9 py-7 lg:flex" data-testid="wn-desk-${esc(id)}">
    <div class="wnj-art${round}">${img(src,'h-full w-full object-cover')}</div>
    <div class="wnj-main min-w-0 flex-1"><span class="tr-label inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] backdrop-blur" data-testid="wn-cat-${esc(id)}"><i data-lucide="${ic}" style="width:12px;height:12px"></i>${cat}</span>
      <h3 class="wnj-t font-display">${esc(title)}</h3><p class="wnj-s clamp-1">${esc(sub)}</p><div class="wnj-meta">${meta}</div>
      <div class="wnj-btns"><button data-act="${act}" data-id="${esc(id)}" data-testid="whats-new-play-desktop-${esc(id)}" class="wnj-play press"><i data-lucide="play" class="fill-current"></i>Play</button>${extra}</div></div>
    ${side.length?`<div class="wnj-side" data-testid="wn-side-${esc(id)}"><p class="wnj-h">${esc(sideH)}</p>${side.map(wnjRow).join('')}</div>`:''}
  </div>`;
  return h.slice(0,k)+desk+'\n  </div></div>'; };
