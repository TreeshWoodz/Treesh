/* What's New: December updates + floating pill (bottom left, above the bottom bar) with a notification-style exit */
(function(){ const D='__TREESH_BUILD_DATE__', add=(k,sub,items,keep)=>{ const W=WHATS_NEW[k]; if(!W) return; W.v=(W.v||0)+1; W.date=D; if(sub) W.sub=sub; W.items=items.concat((W.items||[]).slice(0,keep)); };
  add('library','Home got a glow-up and THE REPLAY is here.',[
    {icon:'sparkles',title:'THE REPLAY',desc:'Your year in review, every December. Your top songs, artists, genres and listening clock, a guessing game, your games, your aura and a shareable card. For accounts at least a month old.'},
    {icon:'layout-template',title:'Welcome, meet What\u2019s New',desc:'Welcome to the Woodz now lives inside What\u2019s New, so the top of Home is cleaner. Shuffle all moved next to the All Music title.'},
    {icon:'monitor',title:'Better New Music and artist slides',desc:'On desktop each slide now shows up to 3 of the artist\u2019s latest tracks you can play right away. Artists who aren\u2019t new say Established.'},
    {icon:'cloud-sun',title:'A much smarter weather widget',desc:'Hourly and 7-day forecasts, rain chance, UV, air quality, wind, sunrise and sunset, moon phase, smart tips and more. Pick what shows with the sliders button.'}],2);
  add('settings','Profiles you can make your own, MySpace style.',[
    {icon:'sticker',title:'Decor & code for your profile',desc:'Place stickers, word art and GIFs anywhere, add tap bursts, custom cursors and trails, custom CSS and a safe code box. Your phone and desktop designs are separate. Visitors can switch views from the top bar.'},
    {icon:'panel-top',title:'Profile buttons in the top bar',desc:'Close, full screen, preview and edit now live in the top bar. On phones it shows your name with a menu for the rest.'},
    {icon:'user-round',title:'Profiles look better',desc:'Bigger names, glowing avatars, cleaner cards and smooth animations, for your profile and everyone else\u2019s.'},
    {icon:'wand-sparkles',title:'PhotoCap Effects',desc:'A new Effects tab with one-tap looks like Disposable, Dreamy and Glitch, plus vignette, grain, glow, light leak, RGB split, pixelate, sharpen, duotone and halftone.'},
    {icon:'sparkles',title:'Daily Starlites in the bar',desc:'Your daily check-in reward now shows in the top or bottom bar like other notifications, a few seconds after the app opens.'},
    {icon:'info',title:'Version 3.69',desc:'You can see the version in System & About.'}],2);
  add('game','New in Things.',[
    {icon:'moon-star',title:'Stars by Treesh',desc:'Your zodiac is now in Things, next to Hoop. See your sign, love, career and mood meters, the moon phase and your lucky picks at a glance, then tap for the full reading.'},
    {icon:'joystick',title:'Games count in THE REPLAY',desc:'Time spent in each game now adds up toward your year in review.'}],3);
  add('player','The player got smoother.',[
    {icon:'captions',title:'Lyrics that flow',desc:'Lyrics slide up line by line, the cover and title glide into place, and the controls stay put. Auto-hide moves the title to the top with artist pills under it.'},
    {icon:'list-music',title:'Queue gestures',desc:'Swipe the queue right to close it. Up Next sits on the right with a back arrow on the left.'},
    {icon:'maximize-2',title:'Full screen on desktop',desc:'The desktop player opens at its normal size. Tap full screen when you want the whole screen.'}],2);
})();
const _wpp9zzzc=wnPagePill; wnPagePill=function(){ const id=state.view; document.querySelectorAll('.wnp-float').forEach(el=>{ if(el.dataset.wnHost!==id&&!el.classList.contains('is-out')) wnFloatOut(el); });
  if(!WN_PAGES[id]||!WHATS_NEW[id]||!wnUnseen(id)||document.querySelector(`.wnp-float[data-wn-host="${id}"]:not(.is-out)`)) return;
  document.body.insertAdjacentHTML('beforeend',wnPillHtml(id,'wnp-float')); icons(); const el=document.querySelector(`.wnp-float[data-wn-host="${id}"]:not(.is-out)`); requestAnimationFrame(()=>requestAnimationFrame(()=>el&&el.classList.add('is-in'))); };
function wnFloatOut(el){ el.classList.remove('is-in'); el.classList.add('is-out'); setTimeout(()=>el.remove(),520); }
const _whh9zzzc=wnHideHosts; wnHideHosts=function(id){ document.querySelectorAll(`.wnp-float[data-wn-host="${id}"]`).forEach(wnFloatOut); return _whh9zzzc.apply(this,arguments); };
const _nav9zzzc=navigate; navigate=function(){ const r=_nav9zzzc.apply(this,arguments); setTimeout(()=>{ try{ wnPagePill(); }catch(e){} },380); return r; };
/* tap the version in System & About: every change, organized by area */
const CL_AREAS=[['library','Home','house'],['player','Player','disc-3'],['settings','Profiles & settings','user-round-cog'],['game','Games & Things','gamepad-2'],['artists','Icons','users-round'],['instrum','Instrum','piano'],['lyricstudio','LyricFlow','captions']];
let _clArea='all';
function clHtml(){ const areas=CL_AREAS.filter(([k])=>WHATS_NEW[k]&&(WHATS_NEW[k].items||[]).length), total=areas.reduce((a,[k])=>a+WHATS_NEW[k].items.length,0), show=areas.filter(([k])=>_clArea==='all'||_clArea===k);
  return `<div class="cl" data-testid="changelog-modal"><div class="cl-hero"><span class="cl-orb"><i data-lucide="sparkles"></i></span><div class="min-w-0"><p class="st-eyebrow">Treesh \u00b7 Version 3.69</p><h3 class="pm-title text-2xl">Everything that\u2019s new</h3><p class="pm-desc">${total} updates across ${areas.length} parts of Treesh.</p></div></div>
   <div class="cl-chips no-scrollbar" role="tablist"><button type="button" data-act="cl-area" data-val="all" class="cl-chip press${_clArea==='all'?' on':''}" data-testid="changelog-area-all">All<em>${total}</em></button>${areas.map(([k,l,ic])=>`<button type="button" data-act="cl-area" data-val="${k}" class="cl-chip press${_clArea===k?' on':''}" data-testid="changelog-area-${k}"><i data-lucide="${ic}"></i>${l}<em>${WHATS_NEW[k].items.length}</em></button>`).join('')}</div>
   <div class="cl-list soft-scroll" data-testid="changelog-list">${show.map(([k,l,ic],si)=>{ const w=WHATS_NEW[k]; return `<section class="cl-sec" style="--si:${si}" data-testid="changelog-section-${k}"><header><span class="cl-sic"><i data-lucide="${ic}"></i></span><div class="min-w-0 flex-1"><b>${l}</b>${w.sub?`<small>${esc(w.sub)}</small>`:''}</div>${w.date?`<time>${esc(w.date)}</time>`:''}</header>${w.items.map(it=>`<div class="cl-row"><span class="wn-row-ic"><i data-lucide="${esc(it.icon||'sparkles')}"></i></span><div class="min-w-0"><p class="cl-t">${esc(it.title)}</p><p class="cl-d">${esc(it.desc)}</p></div></div>`).join('')}</section>`; }).join('')}</div>
   <div class="pm-actions"><button type="button" data-act="cl-close" data-testid="changelog-close" class="st-btn lg primary">Done</button></div></div>`; }
function clOpen(){ _clArea='all'; $("#modal").innerHTML=modalWrap(clHtml(),"changelog","lg"); icons(); syncScrollLock(); }
function clPaint(){ const m=document.querySelector('#modal [data-testid="changelog-modal"]'); if(!m) return; const y=(m.querySelector('.cl-chips')||{}).scrollLeft||0; m.outerHTML=clHtml(); icons(); const c=document.querySelector('#modal .cl-chips'); if(c) c.scrollLeft=y; }
document.addEventListener('click',e=>{ const t=e.target&&e.target.closest&&e.target.closest('[data-testid="settings-app-version"], [data-act="cl-area"], [data-act="cl-close"]'); if(!t) return; e.preventDefault(); e.stopImmediatePropagation();
  if(t.dataset.act==='cl-area'){ _clArea=t.dataset.val; clPaint(); return; } if(t.dataset.act==='cl-close'){ closeModal(); return; } clOpen(); },true);
const _rv9zzzc=renderView; renderView=function(){ const r=_rv9zzzc.apply(this,arguments); const v=document.querySelector('[data-testid="settings-app-version"]'); if(v&&!v.dataset.cl){ v.dataset.cl=1; v.setAttribute('role','button'); v.setAttribute('tabindex','0'); v.title='See everything that\u2019s new'; v.classList.add('cl-ver'); } return r; };
