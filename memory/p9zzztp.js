/* ---------- P9zzztp: notification taps go to the right place; Spinxi launcher (the app itself is chunks/spinxi.js) ---------- */
/* ===== what a notification is about: {song|artist|album|playlist|game|view} ===== */
let _ntTap={id:'',t:0};
document.addEventListener('click',e=>{ const b=e.target.closest&&e.target.closest('[data-id]'); if(b&&SONG_BY_ID[b.dataset.id]) _ntTap={id:b.dataset.id,t:Date.now()}; },true);
const ntTxt=s=>String(s||'').toLowerCase().replace(/[\u201c\u201d\u2018\u2019"']/g,'').trim();
function ntHas(hay,name){ const n=ntTxt(name); if(n.length<2) return false; if(hay===n) return true; if(n.length<4) return false; const i=hay.indexOf(n); return i>=0&&!/[a-z0-9]/.test(hay[i-1]||' ')&&!/[a-z0-9]/.test(hay[i+n.length]||' '); }
function ntTarget(title,body,tap){ const P=[ntTxt(body),ntTxt(title)].filter(Boolean), best=(L,nm)=>{ let r=null; for(const h of P){ L.forEach(x=>{ if(ntHas(h,nm(x))&&(!r||nm(x).length>nm(r).length)) r=x; }); if(r) return r; } return null; };
  if(tap&&SONG_BY_ID[tap]&&P.some(h=>ntHas(h,SONG_BY_ID[tap].title))) return {song:tap};
  const cur=curSong(); if(cur&&P.some(h=>ntHas(h,cur.title))) return {song:cur.id};
  const s=best(SONGS,x=>x.title||''); if(s) return {song:s.id};
  const a=best(Object.values(ARTIST_BY_ID),x=>x.name||''); if(a) return {artist:a.id};
  const al=best(albAll(),x=>x.name||x.title||''); if(al) return {album:al.key};
  const pl=best(state.playlists||[],x=>x.name||''); if(pl) return {playlist:pl.id};
  const g=best(Object.values(GAME_BY_KEY).filter(x=>!x.doc),x=>x.name||''); if(g) return {game:g.key};
  return null; }
{ const _l=ntLogApp; ntLogApp=function(msg,sub){ const r=_l.apply(this,arguments); try{ const it=ntAll()[0]; if(it&&it.src==='app'&&!it.go&&it.kind!=='star'){ const g=ntTarget(msg,sub,Date.now()-_ntTap.t<2500?_ntTap.id:''); if(g){ it.go=g; ntSave(); } } }catch(e){} return r; }; }
function ntReady(fn){ let n=0; const go=()=>{ if(++n<60&&(document.getElementById('app-splash')||!SONGS.length||!document.querySelector('#view > *'))) return setTimeout(go,200); fn(); }; go(); }
function ntTo(g){ if(g.song){ const s=SONG_BY_ID[g.song]; if(!s){ toast('That song isn\u2019t available'); return; } if(!curSong()||curSong().id!==s.id) playSong(s,vis(SONGS)); state.npOpen=true; renderNP(); try{ if(audio.paused&&typeof dlSongLanded==='function') dlSongLanded(s.id); }catch(e){} return; }
  try{ if(state.npOpen) closeNP(); if(state.profileOpen) closeProfile(true); closeModal(); }catch(e){}
  if(g.artist) navigate('artist',g.artist); else if(g.album) albOpen(g.album); else if(g.playlist) navigate('playlist',g.playlist); else if(g.game) openGameInfo(g.game); else if(g.view) navigate(g.view,g.param); }
/* links: ?song= ?artist= ?album= ?playlist= ?game= ?view= ?studio= and #/view/param */
ntRoute=function(u){ const q=u.searchParams, m=(u.hash||'').match(/^#\/([a-z-]+)(?:\/([^?#]+))?/i), h=m?m[1]:'', p=m&&m[2]?decodeURIComponent(m[2]):''; let g=null;
  for(const k of ['song','artist','album','playlist','game']){ const v=q.get(k)||(h===k||(k==='game'&&h==='gamepage')?p:''); if(v){ g={[k]:v}; break; } }
  if(g&&g.game&&(!GAME_BY_KEY[g.game]||GAME_BY_KEY[g.game].doc)) g={view:'game'};
  const st=q.get('studio')||(u.pathname.match(/\/studio\/(photocap|instrum|spinxi|covershot)\.html$/)||[])[1];
  if(!g&&st) g={studio:st}; if(!g&&h) g={view:h,param:p||undefined}; if(!g&&q.get('view')) g={view:q.get('view')};
  if(!g) return false; const w=state.ntOpen?240:0; if(state.ntOpen) ntcClose();
  setTimeout(()=>ntReady(()=>{ if(g.studio) stOpenStudio(g.studio); else ntTo(g); }),w); return true; };
{ const _g=ntGo; ntGo=function(id){ const it=ntFind(id); if(!it) return false; const go=fn=>{ ntMarkRead([id],true); ntbDismiss(id); const w=state.ntOpen?230:0; if(state.ntOpen) ntcClose(); setTimeout(fn,w); return true; };
  if(it.url&&!(it.actor&&it.actor.u)){ let u=null; try{ u=new URL(it.url,location.href); }catch(e){} if(u&&ntSame(u)&&(u.search||u.hash||u.pathname.length>1)) return go(()=>puOpen(u.href)); }
  if(it.src==='app'&&it.kind!=='star'&&it.kind!=='sync'&&it.kind!=='update'){ const g=it.go||ntTarget(it.title,it.body,''); if(g) return go(()=>ntTo(g)); }
  return _g.apply(this,arguments); }; }
/* a push for one notification opens what it is about, not just the list */
{ const _p=puOpen; puOpen=function(url){ let u; try{ u=new URL(url,location.href); }catch(e){ return; } const nt=ntSame(u)&&u.searchParams.get('nt'); if(!nt||!/^[on]\d+$/.test(nt)) return _p.apply(this,arguments);
  const go=()=>ntReady(()=>{ if(!ntFind(nt)){ ntcOpen(null); return; } if(!ntGo(nt)) ntcOpen(nt); }); Promise.resolve(nt[0]==='n'?newsFetch(true):sbUser()?ntFetch():null).then(go,go); }; }
/* phones can drop the worker's message while waking up, so the tapped link is also left in a small cache */
let _puLast=''; async function puPending(){ try{ if(!('caches' in window)) return; const c=await caches.open('treesh-tap'), r=await c.match('tap'); if(!r) return; const d=await r.json(); await c.delete('tap'); if(d.id===_puLast||Date.now()-d.t>120000) return; _puLast=d.id; puOpen(d.url); }catch(e){} }
if('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message',e=>{ const d=e.data||{}; if(d.type!=='treesh-push-open'||!d.id) return; if(d.id===_puLast){ e.stopImmediatePropagation(); return; } _puLast=d.id; try{ caches.open('treesh-tap').then(c=>c.delete('tap')); }catch(x){} });
document.addEventListener('visibilitychange',()=>{ if(!document.hidden) setTimeout(puPending,500); }); setTimeout(puPending,3000);

/* ===== Spinxi: only downloaded when someone opens it ===== */
ST3.splice(1,0,{id:'spinxi',mk:'studio-spinxi',act:'spinxi-open',view:'',testid:'studios-open-spinxi',ic:'disc-3',ac:'#ff7a2f',ac2:'#ff9a4a',kicker:'DJ mixer',title:'Spinxi',desc:'Two decks, a real mixer and vinyl you can scratch. Blend Treesh songs with your own music and record the set.',chips:['Beat sync','Scratch & loops','Effects','Record your mix'],cta:'Open Spinxi'});
MK_LABELS['studio-spinxi']='Spinxi';
let _spxBusy=false;
function spinxiLaunch(){ if(_spxBusy||document.getElementById('spx')) return; _spxBusy=true; const slow=setTimeout(()=>toast('Opening Spinxi\u2026'),500); __lzLoad('spinxi').then(()=>openSpinxi()).catch(e=>{ console.error(e); toast('Couldn\u2019t open Spinxi','Check your connection and try again'); }).finally(()=>{ clearTimeout(slow); _spxBusy=false; }); }
function stOpenStudio(k){ if(k==='photocap') openImageStudioFree(); else if(k==='spinxi') spinxiLaunch(); else if(k==='covershot') cvsLaunch(); else navigate('instrum'); }
document.addEventListener('click',e=>{ const b=e.target.closest&&e.target.closest('[data-act="spinxi-open"]'); if(b&&!state.mkEdit) spinxiLaunch(); });
BK_LIST.unshift(['spx',()=>!!document.getElementById('spx'),()=>window.spxClose()]);
{ const _o=overlaysOpen; overlaysOpen=function(){ return !!document.getElementById('spx')||_o.apply(this,arguments); }; }
