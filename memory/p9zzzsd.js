/* ---------- P9zzzsd: rate & filter games/things, Top songs, Icons filters, Top tracks by week / month / year ---------- */
/* games & things: like / dislike + filter */
state.gmRate=LS.get('treesh_game_rate',{})||{}; state.gmF=state.gmF||'all';
const gmrGet=k=>state.gmRate[k]||0;
function gmrSet(k,v){ if(gmrGet(k)===v) delete state.gmRate[k]; else state.gmRate[k]=v; LS.set('treesh_game_rate',state.gmRate); }
function gmrBtns(k,name){ const v=gmrGet(k); return `<span class="gmr" data-testid="game-rate-${k}"><button type="button" data-act="gmr" data-k="${k}" data-v="1" aria-pressed="${v===1}" aria-label="Like ${esc(name)}" data-testid="game-like-${k}" class="gmr-b press${v===1?' on-up':''}"><i data-lucide="heart"></i></button><button type="button" data-act="gmr" data-k="${k}" data-v="-1" aria-pressed="${v===-1}" aria-label="Dislike ${esc(name)}" data-testid="game-dislike-${k}" class="gmr-b press${v===-1?' on-dn':''}"><i data-lucide="thumbs-down"></i></button></span>`; }
function gmrPass(k){ const f=state.gmF, v=gmrGet(k); return f==='all'||(f==='liked'&&v===1)||(f==='disliked'&&v===-1)||(f==='new'&&v===0); }
function gmrBar(list,scope){ const n=v=>list.filter(g=>gmrGet(g.key)===v).length; const c=(k,l,ic,cnt)=>`<button type="button" data-act="gmr-f" data-val="${k}" aria-pressed="${state.gmF===k}" data-testid="${scope}-filter-${k}" class="gmr-chip press${state.gmF===k?' on':''}"><i data-lucide="${ic}"></i>${l}${cnt!=null?`<em>${cnt}</em>`:''}</button>`;
  return `<div class="gmr-bar no-scrollbar" data-testid="${scope}-filters">${c('all','All','layout-grid',list.length)}${c('liked','Liked','heart',n(1))}${c('disliked','Disliked','thumbs-down',n(-1))}${c('new','Not rated','circle-dashed',n(0))}</div>`; }
function gmrEmpty(){ return `<div class="gmr-empty" data-testid="game-filter-empty"><i data-lucide="${state.gmF==='liked'?'heart':state.gmF==='disliked'?'thumbs-down':'circle-dashed'}"></i><p>${state.gmF==='liked'?'Tap the heart on anything you love and it lands here.':state.gmF==='disliked'?'Nothing disliked. Nice.':'You\u2019ve rated everything.'}</p></div>`; }
gamesArcadeHtml=function(){ const live=GAMES.filter(g=>!g.soon).length; const list=GAMES.filter(g=>gmrPass(g.key)).sort((a,b)=>gmrGet(b.key)-gmrGet(a.key));
  return `<section class="gm3-arc" data-testid="games-arcade"><div class="gm3-arc-h"><span class="st3-k" style="--ac:#f5c451;--ac2:#ffe08a"><i data-lucide="joystick" style="width:14px;height:14px"></i>Treesh Arcade</span><span class="gm3-count" data-testid="games-arcade-count">${live} live${GAMES.length>live?` \u00b7 ${GAMES.length-live} on the way`:''}</span></div>
    ${gmrBar(GAMES,'games')}${list.length?`<div class="gm3-grid">${list.map((g,i)=>`<div class="gmr-cell" data-gmr="${gmrGet(g.key)}">${gm3Tile(g,i)}${gmrBtns(g.key,g.name)}</div>`).join('')}</div>`:gmrEmpty()}</section>`; };
const _gthSd=gameThingsHtml; gameThingsHtml=function(){ let h=_gthSd.apply(this,arguments); let shown=0;
  THINGS.forEach(g=>{ const tag=`<div data-testid="thing-spotlight-${g.key}">`, pass=gmrPass(g.key); if(pass) shown++; h=h.replace(tag,`<div data-testid="thing-spotlight-${g.key}" class="gmr-cell${pass?'':' gmr-hide'}" data-gmr="${gmrGet(g.key)}">${gmrBtns(g.key,g.name)}`); });
  const i=h.indexOf('</div>', h.indexOf('class="th-count"')); if(i>0){ const j=i+6; h=h.slice(0,j)+gmrBar(THINGS,'things')+(shown?'':gmrEmpty())+h.slice(j); }
  return h; };
document.addEventListener('click',e=>{ const b=e.target&&e.target.closest&&e.target.closest('[data-act="gmr"],[data-act="gmr-f"]'); if(!b) return; e.preventDefault(); e.stopImmediatePropagation();
  if(b.dataset.act==='gmr'){ const v=+b.dataset.v, k=b.dataset.k; gmrSet(k,v); const now=gmrGet(k); toast(now===1?'Liked':now===-1?'Disliked':'Rating cleared',now===1?'Find it under Liked':''); }
  else state.gmF=b.dataset.val; renderView(); },true);

/* library: Top songs, ranked by your plays, likes, picks and how new it is */
function topScore(s){ let w=0; try{ w+=playCount(s.id)*3; }catch(e){} try{ if(isFav(s.id)) w+=6; }catch(e){} try{ if(isDisliked(s.id)) w-=50; }catch(e){} if(s.featured||s.pick||s.hot) w+=4; const d=dateMs(s.creationDate); if(d) w+=Math.max(0,4-(Date.now()-d)/(30*864e5)); try{ w+=apfSongW(s)*3; }catch(e){} return w; }
const _fbSd=filterBar; filterBar=function(scope){ let h=_fbSd.apply(this,arguments); if(scope!=='lib') return h; const on=state.libSort==='top';
  const pill=`<button data-act="filter-sort" data-scope="lib" data-mode="top" data-testid="lib-sort-top" aria-pressed="${on}" class="press inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${on?'border-[color:var(--treesh-gold)]/60 bg-[color:var(--treesh-gold)]/15 text-[color:var(--treesh-gold)]':'border-white/12 bg-white/5 text-white/70 hover:bg-white/10'}"><i data-lucide="crown" style="width:13px;height:13px"></i>Top songs</button>`;
  const k=h.indexOf('<button data-act="filter-sort"'); return k>0?h.slice(0,k)+pill+h.slice(k):h; };
const _vlSd=viewLibrary; viewLibrary=function(){ if(state.libSort!=='top') return _vlSd.apply(this,arguments); const o=SONGS; SONGS=o.slice().sort((a,b)=>topScore(b)-topScore(a)); try{ return _vlSd.apply(this,arguments); } finally{ SONGS=o; } };

/* icons: filters & sorting for artists and models */
state.icF=state.icF||{s:'az',r:'all'};
function icChip(k,v,l,ic,on){ return `<button type="button" data-act="icf" data-k="${k}" data-val="${esc(v)}" aria-pressed="${on}" data-testid="icons-filter-${k}-${pmSlug(v)}" class="gmr-chip press${on?' on':''}">${ic?`<i data-lucide="${ic}"></i>`:''}${l}</button>`; }
function icLatest(a){ let m=0; artistSongs(a.id).forEach(s=>{ const d=dateMs(s.creationDate); if(d>m) m=d; }); return m; }
function icBar(kind,list){ const F=state.icF, pre=kind==='a'?'a:':'m:';
  const sorts=kind==='a'?[['az','A\u2013Z','arrow-down-a-z'],['za','Z\u2013A','arrow-down-z-a'],['tracks','Most tracks','disc-3'],['new','Newest music','sparkles'],['played','You play most','flame']]:[['az','A\u2013Z','arrow-down-a-z'],['za','Z\u2013A','arrow-down-z-a']];
  const rates=[['all','Everyone','users'],['liked','Liked','heart'],['disliked','Disliked','thumbs-down']];
  const roles=kind==='a'?[...new Set(list.map(a=>a.role||'Music Artist'))]:[];
  return `<div class="icf" data-testid="icons-filters-${kind}"><div class="gmr-bar no-scrollbar"><span class="icf-l"><i data-lucide="arrow-up-down"></i>Sort</span>${sorts.map(([v,l,ic])=>icChip('s',v,l,ic,F.s===v)).join('')}</div>
    <div class="gmr-bar no-scrollbar"><span class="icf-l"><i data-lucide="sliders-horizontal"></i>Show</span>${rates.map(([v,l,ic])=>icChip('r',v,l+(v==='all'?'':` <em>${list.filter(x=>apfGet(pre+x.id)===(v==='liked'?1:-1)).length}</em>`),ic,F.r===v)).join('')}${kind==='a'&&roles.length>1?roles.map(r=>icChip('role',r,esc(r),'',F.role===r)).join(''):''}${kind==='a'?icChip('fresh','1','New this month','zap',!!F.fresh):''}</div></div>`; }
function icApply(list,kind){ const F=state.icF, pre=kind==='a'?'a:':'m:', nm=x=>String(kind==='a'?x.name:(x.display||'')).toLowerCase(); let L=list.slice();
  if(F.r==='liked') L=L.filter(x=>apfGet(pre+x.id)===1); else if(F.r==='disliked') L=L.filter(x=>apfGet(pre+x.id)===-1);
  if(kind==='a'&&F.role) L=L.filter(a=>(a.role||'Music Artist')===F.role);
  if(kind==='a'&&F.fresh) L=L.filter(a=>Date.now()-icLatest(a)<31*864e5);
  const s=F.s; L.sort((a,b)=>nm(a).localeCompare(nm(b))); if(s==='za') L.reverse();
  if(kind==='a'&&s==='tracks') L.sort((a,b)=>artistSongs(b.id).length-artistSongs(a.id).length);
  if(kind==='a'&&s==='new') L.sort((a,b)=>icLatest(b)-icLatest(a));
  if(kind==='a'&&s==='played') L.sort((a,b)=>artistSongs(b.id).reduce((t,x)=>t+playCount(x.id),0)-artistSongs(a.id).reduce((t,x)=>t+playCount(x.id),0));
  return L; }
const icNone=()=>`<div class="gmr-empty" data-testid="icons-filter-empty"><i data-lucide="search-x"></i><p>No one matches these filters.</p><button type="button" data-act="icf" data-k="reset" data-val="1" class="gmr-chip press on" data-testid="icons-filter-reset">Clear filters</button></div>`;
iconsArtistsHtml=function(){ const list=icApply(ARTISTS,'a');
  return `<div class="space-y-6">${mdFeatureBanner()}${icBar('a',ARTISTS)}${list.length?`<div class="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 xl:grid-cols-5" data-testid="icons-artist-grid">${list.map((a,i)=>artistCard(a,i)).join('')}</div>`:icNone()}</div>`; };
const _imSd=iconsModelsHtml; iconsModelsHtml=function(){ if(!MODELS.length) return _imSd.apply(this,arguments); const o=MODELS, L=icApply(o,'m'); MODELS=L.length?L:o; let h; try{ h=_imSd.apply(this,arguments); } finally{ MODELS=o; } h=icBar('m',o)+h; return L.length?h:icBar('m',o)+icNone(); };
document.addEventListener('click',e=>{ const b=e.target&&e.target.closest&&e.target.closest('[data-act="icf"]'); if(!b) return; e.preventDefault(); e.stopImmediatePropagation(); const F=state.icF, k=b.dataset.k, v=b.dataset.val;
  if(k==='reset') state.icF={s:'az',r:'all'}; else if(k==='role') F.role=F.role===v?null:v; else if(k==='fresh') F.fresh=!F.fresh; else F[k]=v; renderView(); },true);

/* Home: your top tracks this week / month / year */
state.wkRange=LS.get('treesh_wk_range','week')||'week';
const WK_R={week:['This week','Last 7 days'],month:['This month','Since the 1st'],year:['This year','Since January 1']};
function wkSince(r){ const n=new Date(); return r==='month'?new Date(n.getFullYear(),n.getMonth(),1).getTime():r==='year'?new Date(n.getFullYear(),0,1).getTime():Date.now()-7*864e5; }
weeklyTop=function(limit){ limit=limit||8; const since=wkSince(state.wkRange), counts={}; (state.playLog||[]).forEach(e=>{ if(e&&e.ts>=since&&SONG_BY_ID[e.id]&&!isDisliked(e.id)) counts[e.id]=(counts[e.id]||0)+1; }); return Object.keys(counts).sort((a,b)=>counts[b]-counts[a]).slice(0,limit).map(id=>({song:SONG_BY_ID[id],plays:counts[id]})); };
const _wtsSd=weeklyTopSection; weeklyTopSection=function(){ const r=state.wkRange; let h=_wtsSd.apply(this,arguments);
  const dd=`<div class="wkr" data-testid="weekly-top-range"><button type="button" data-act="wkr-open" aria-haspopup="menu" aria-expanded="${!!state._wkrOpen}" data-testid="weekly-top-range-button" class="wkr-btn press"><i data-lucide="calendar-range"></i><span>${WK_R[r][0]}</span><i data-lucide="chevron-down" class="wkr-car"></i></button>${state._wkrOpen?`<div class="wkr-menu" role="menu" data-testid="weekly-top-range-menu">${Object.keys(WK_R).map(k=>`<button type="button" role="menuitemradio" aria-checked="${k===r}" data-act="wkr" data-val="${k}" data-testid="weekly-top-range-${k}" class="wkr-it press${k===r?' on':''}"><b>${WK_R[k][0]}</b><small>${WK_R[k][1]}</small>${k===r?'<i data-lucide="check"></i>':''}</button>`).join('')}</div>`:''}</div>`;
  const title=`<span class="h-4 w-1 rounded-full" style="background:var(--treesh-gold)"></span>Your Top Tracks ${WK_R[r][0].replace(/\b\w/g,c=>c.toUpperCase())}`;
  if(!h){ if(!(state.playLog||[]).length) return h; return `<section class="space-y-3" data-testid="weekly-top-section"><div class="flex items-center justify-between gap-3"><h2 class="flex items-center gap-2 text-lg font-bold">${title}</h2>${dd}</div><p class="wkr-none" data-testid="weekly-top-empty">Nothing played ${WK_R[r][0].toLowerCase()} yet.</p></section>`; }
  return h.replace(/<span class="h-4 w-1 rounded-full" style="background:var\(--treesh-gold\)"><\/span>Your Top Tracks This Week/,title).replace(/<span class="hidden items-center gap-1\.5 rounded-full[^>]*>[\s\S]*?Last 7 days<\/span>/,dd); };
document.addEventListener('click',e=>{ const b=e.target&&e.target.closest&&e.target.closest('[data-act="wkr-open"],[data-act="wkr"]'); if(!b){ if(state._wkrOpen&&!(e.target.closest&&e.target.closest('.wkr'))){ state._wkrOpen=false; renderView(); } return; } e.preventDefault(); e.stopImmediatePropagation();
  if(b.dataset.act==='wkr-open') state._wkrOpen=!state._wkrOpen; else { state.wkRange=b.dataset.val; LS.set('treesh_wk_range',state.wkRange); state._wkrOpen=false; } renderView(); },true);
