/* ---------- P9zzzw: desktop player docks inside the app (top bar + side menu stay) and scrolls on into lyrics, details, up next, more from the artist and similar tracks; the queue drawer gets the same two discovery rows; phones dock the mini player inside the bottom bar ---------- */
const dnpMQ=matchMedia('(min-width:1024px)');
const _dnp={raf:0,target:0,sraf:0,io:null,seen:new Set(),cur:null,li:-1};
const DNP_TABS=[['overview','Overview'],['lyrics','Lyrics'],['details','Details'],['queue','Up Next'],['more','More'],['similar','Similar']];
function dnpEligible(){ return dnpMQ.matches&&state.npOpen&&!state.showLyrics&&!(state.karaoke&&state.karFull)&&!!curSong(); }
function dnpBody(){ return document.querySelector('#np .np9.dnp .np9-body'); }
function dnpReduced(){ return document.documentElement.classList.contains('a11y-reduce-motion')||matchMedia('(prefers-reduced-motion: reduce)').matches; }
function dnpAid(s){ return (s&&s.artistIds&&s.artistIds[0])||null; }
function dnpMoreList(s){ const id=dnpAid(s); return id?artistSongs(id):vis(SONGS.filter(x=>x.artist===s.artist)); }
function dnpMore(s){ return dnpMoreList(s).filter(x=>x.id!==s.id&&!isDisliked(x.id)).slice(0,12); }
function dnpSimilar(s){ const aid=dnpAid(s), g=String(s.genre||'').toLowerCase(), moods=new Set(moodTags(s)), crew=new Set((s.artistIds||[]).slice(1));
  const sc=x=>{ let n=0; if(g&&String(x.genre||'').toLowerCase()===g) n+=3; moodTags(x).forEach(m=>{ if(moods.has(m)) n+=2; }); (x.artistIds||[]).forEach(id=>{ if(id===aid||crew.has(id)) n+=2; }); if(s.producer&&x.producer===s.producer) n+=2; if(s.album&&x.album===s.album) n+=1; return n; };
  return vis(SONGS).filter(x=>x.id!==s.id&&!isDisliked(x.id)&&!(aid&&dnpAid(x)===aid)).map(x=>({x,n:sc(x),p:playCount(x.id)})).sort((a,b)=>(b.n-a.n)||(b.p-a.p)).slice(0,12).map(o=>o.x); }
function dnpCard(x,kind,base,i,pfx){ const on=curSong()&&curSong().id===x.id;
  return `<button type="button" data-act="dnp-play" data-id="${esc(x.id)}" data-kind="${kind}" data-for="${esc(base.id)}" data-testid="${pfx||'dnp'}-${kind}-${esc(x.id)}" class="dnp-card press${on?' is-on':''}" style="--i:${i}" title="${esc(x.title)} \u00b7 ${esc(x.artist)}"><span class="dnp-cv">${img(x.coverArt,'h-full w-full object-cover')}<span class="dnp-pl"><i data-lucide="${on&&state.isPlaying?'pause':'play'}"></i></span></span><b class="clamp-1">${esc(x.title)}</b><small class="clamp-1">${esc(x.artist)}</small></button>`; }
function dnpSecLabel(l,s){ const info=parseSection(l.sec,s); const names=(info&&info.artists||[]).map(a=>esc(a.name)).join(' & '); return [info&&info.role?esc(info.role):'',names].filter(Boolean).join(' \u00b7 ')||'Section'; }
function dnpLyrics(s){ const L=s.lyrics||[]; if(!L.some(l=>l&&l.text)) return `<div class="dnp-empty"><i data-lucide="music-4"></i><p>No lyrics for this track yet.</p><button type="button" data-act="lyrics-find" data-id="${esc(s.id)}" class="dnp-btn is-accent press" data-testid="dnp-find-lyrics"><i data-lucide="text-search"></i>Find lyrics</button></div>`;
  const synced=L.some(l=>l&&+l.t>0);
  return `<div class="dnp-ly${synced?' is-synced':''}" data-testid="dnp-lyrics">${L.map((l,i)=>{ if(!l) return ''; if(l.secOnly) return `<p class="dnp-ly-sec">${dnpSecLabel(l,s)}</p>`; if(!l.text) return '<span class="dnp-ly-gap"></span>';
    return synced&&l.t!=null?`<button type="button" data-act="lyric-seek" data-t="${+l.t}" data-dnp-li="${i}" class="dnp-ly-l">${esc(l.text)}</button>`:`<p class="dnp-ly-l is-static">${esc(l.text)}</p>`; }).join('')}</div>`; }
function dnpDetails(s){ const {feat,mood}=metaFields(s); const dur=(curSong()&&curSong().id===s.id&&state.duration)?fmt(state.duration):'';
  const release=[metaRow('Date',s.creationDate),metaRow('Album',s.album),metaRow('Label',s.label)].join('');
  const credits=[metaRow('Artist',s.artist),metaRow('Featured',feat),metaRow('Written by',s.writtenBy),metaRow('Producer',s.producer),metaRow('Mixed by',s.mixer),metaRow('Videographer',s.videographer)].join('');
  const details=[metaRow('Genre',s.genre),metaRow('Mood',mood),metaRow('Duration',dur),s.explicit?metaRow('Rating','Explicit'):'',s.treeshChoice?metaRow('Badge','Treesh\u2019s Pick'):''].join('');
  const about=String(s.desc||s.bio||'').trim(), pc=playCount(s.id);
  const cols=[metaSection('Release',release),metaSection('Credits',credits),metaSection('Details',details)].filter(Boolean);
  return `${about?`<p class="dnp-about" data-testid="dnp-about">${esc(about)}</p>`:''}<div class="dnp-stats" data-testid="dnp-stats"><div><b>${fmtNum(pc)}</b><span>Play${pc!==1?'s':''}</span></div><div><b data-dnp-len>${esc(dur||'\u2013')}</b><span>Length</span></div><div><b>${isFav(s.id)?'Yes':'No'}</b><span>Liked</span></div></div>${cols.length?`<div class="dnp-meta">${cols.join('')}</div>`:''}`; }
function dnpQueue(){ const q=state.queue||[], i=Math.max(0,state.index||0), next=q.slice(i+1,i+13);
  if(!next.length) return `<div class="dnp-empty is-sm"><i data-lucide="list-music"></i><p>Nothing queued after this song.</p></div>`;
  return `<ol class="dnp-q">${next.map((x,k)=>`<li><button type="button" data-act="q-jump" data-id="${esc(x.id)}" data-testid="dnp-queue-${esc(x.id)}" class="dnp-qr press" style="--i:${k}"><span class="dnp-qn">${k+1}</span><span class="dnp-qc">${img(x.coverArt,'h-full w-full object-cover')}</span><span class="min-w-0 flex-1 text-left"><b class="clamp-1">${esc(x.title)}</b><small class="clamp-1">${esc(x.artist)}</small></span><i data-lucide="play" class="dnp-qp"></i></button></li>`).join('')}</ol>`; }
function dnpSec(id,ic,title,sub,act,inner){ return `<section class="dnp-sec" id="dnp-${id}" data-dnp-sec="${id}" data-testid="dnp-sec-${id}"><header class="dnp-sh"><span class="dnp-si"><i data-lucide="${ic}"></i></span><div class="min-w-0 flex-1"><h2 class="clamp-1">${title}</h2>${sub?`<p class="clamp-1">${sub}</p>`:''}</div>${act||''}</header><div class="dnp-sb">${inner}</div></section>`; }
function dnpSections(s){ const more=dnpMore(s), sim=dnpSimilar(s), aid=dnpAid(s), left=Math.max(0,(state.queue||[]).length-(state.index||0)-1);
  const lyAct=(s.lyrics||[]).some(l=>l&&l.text)?`<button type="button" data-act="toggle-lyrics" data-dnp-skip class="dnp-btn press" data-testid="dnp-lyrics-full"><i data-lucide="maximize-2"></i>Full screen</button>`:'';
  const lyTags=lyAct&&typeof lysmParts==='function'&&lysmParts(s).length?`<button type="button" data-act="lysm-open" data-dnp-skip class="dnp-btn press" data-testid="dnp-lyrics-tags"><i data-lucide="tags"></i>View Song Map</button>`:'';
  return `<div class="dnp-secs" data-testid="dnp-sections">
    ${dnpSec('lyrics','quote','Lyrics',esc(s.title)+' \u00b7 '+esc(s.artist),lyTags+lyAct,dnpLyrics(s))}
    ${dnpSec('details','info','Details','Credits, release and more',`<button type="button" data-act="meta-copy" data-id="${esc(s.id)}" class="dnp-btn press" data-testid="dnp-copy-credits"><i data-lucide="copy"></i>Copy credits</button>`,dnpDetails(s))}
    ${dnpSec('queue','list-music','Up Next',left?left+' song'+(left!==1?'s':'')+' to go':'',`<button type="button" data-act="open-queue" data-dnp-skip class="dnp-btn press" data-testid="dnp-queue-edit"><i data-lucide="list-ordered"></i>Edit queue</button>`,dnpQueue())}
    ${more.length?dnpSec('more','sparkles','More from '+esc(s.artist),more.length+' track'+(more.length!==1?'s':''),aid?`<button type="button" data-act="artist-open" data-id="${esc(aid)}" class="dnp-btn press" data-testid="dnp-more-artist"><i data-lucide="user-round"></i>Icon page</button>`:'',`<div class="dnp-grid">${more.map((x,i)=>dnpCard(x,'more',s,i)).join('')}</div>`):''}
    ${sim.length?dnpSec('similar','radio','Similar tracks','Matched on genre, mood and the crew','',`<div class="dnp-grid">${sim.map((x,i)=>dnpCard(x,'similar',s,i)).join('')}</div>`):''}
    <p class="dnp-end">You\u2019re all caught up</p></div>`; }
function dnpTopHtml(s){ return `<div class="dnp-mini" data-testid="dnp-mini"><span class="dnp-mini-cv">${img(s.coverArt,'h-full w-full object-cover')}</span><span class="dnp-mini-tx"><b class="clamp-1">${esc(s.title)}</b><small class="clamp-1">${esc(s.artist)}</small></span><button type="button" data-act="toggle-play" class="dnp-mini-pp press" data-testid="dnp-mini-play" aria-label="Play or pause"><i data-lucide="${state.isPlaying?'pause':'play'}"></i></button></div>`; }
function dnpTabsHtml(b){ const has=id=>id==='overview'||!!b.querySelector(`[data-dnp-sec="${id}"]`);
  return `<nav class="dnp-tabs" data-testid="dnp-tabs" aria-label="Player sections"><i class="dnp-ink" aria-hidden="true"></i>${DNP_TABS.filter(([id])=>has(id)).map(([id,l])=>`<button type="button" data-act="dnp-go" data-sec="${id}" data-testid="dnp-tab-${id}" class="dnp-tab press">${l}</button>`).join('')}</nav>`; }
/* smooth, weighted scrolling: wheel and section jumps glide to their target */
function dnpScrollTo(y,instant){ const b=dnpBody(); if(!b) return; _dnp.target=Math.max(0,Math.min(b.scrollHeight-b.clientHeight,y));
  if(instant||dnpReduced()){ cancelAnimationFrame(_dnp.raf); _dnp.raf=0; _dnp.t=0; b.scrollTop=_dnp.target; return; } if(!_dnp.raf){ _dnp.t=0; _dnp.raf=requestAnimationFrame(dnpStep); } }
function dnpStep(now){ const b=dnpBody(); if(!b){ _dnp.raf=0; _dnp.t=0; return; } const dt=_dnp.t?Math.min(120,now-_dnp.t):16.7; _dnp.t=now; const c=b.scrollTop, d=_dnp.target-c;
  if(Math.abs(d)<1.5){ b.scrollTop=_dnp.target; _dnp.raf=0; _dnp.t=0; return; }
  b.scrollTop=c+d*(1-Math.pow(0.86,dt/16.7)); if(Math.abs(b.scrollTop-c)<0.05){ _dnp.raf=0; _dnp.t=0; return; } _dnp.raf=requestAnimationFrame(dnpStep); }
function dnpGo(sec){ const b=dnpBody(); if(!b) return; if(sec==='overview'){ dnpScrollTo(0); return; } const el=b.querySelector(`[data-dnp-sec="${sec}"]`); if(!el) return; el.classList.add('is-in'); dnpScrollTo(el.offsetTop-14); }
function dnpOnScroll(){ if(_dnp.sraf) return; _dnp.sraf=requestAnimationFrame(()=>{ _dnp.sraf=0; const b=dnpBody(), r=b&&b.closest('.np9'); if(!b) return; const h=b.clientHeight||1, y=b.scrollTop;
  r.style.setProperty('--dnp-p',Math.min(1,y/(h*.8)).toFixed(3)); r.classList.toggle('dnp-scrolled',y>h*.38); dnpSpy(b); }); }
function dnpSpy(b){ const top=b.getBoundingClientRect().top, secs=[...b.querySelectorAll('[data-dnp-sec]')]; let cur='overview';
  secs.forEach(x=>{ if(x.getBoundingClientRect().top-top<=b.clientHeight*.36) cur=x.dataset.dnpSec; });
  if(secs.length&&b.scrollTop+b.clientHeight>=b.scrollHeight-4) cur=secs[secs.length-1].dataset.dnpSec;
  if(cur===_dnp.cur&&document.querySelector('#np .dnp-tab.is-on')) return; _dnp.cur=cur; document.querySelectorAll('#np .dnp-tab').forEach(t=>t.classList.toggle('is-on',t.dataset.sec===cur)); dnpInk(); }
function dnpInk(){ const on=document.querySelector('#np .dnp-tab.is-on'), ink=document.querySelector('#np .dnp-ink'); if(!on||!ink) return; ink.style.width=on.offsetWidth+'px'; ink.style.transform=`translateX(${on.offsetLeft}px)`; }
function dnpReveal(b,sid){ if(_dnp.io) _dnp.io.disconnect(); const secs=[...b.querySelectorAll('.dnp-sec')];
  if(dnpReduced()||!window.IntersectionObserver){ secs.forEach(x=>x.classList.add('is-in','no-anim')); return; }
  secs.forEach(x=>{ if(_dnp.seen.has(sid+':'+x.dataset.dnpSec)) x.classList.add('is-in','no-anim'); });
  _dnp.io=new IntersectionObserver(es=>es.forEach(e=>{ const t=e.target; if(e.isIntersecting){ t.classList.add('is-in'); _dnp.seen.add(sid+':'+t.dataset.dnpSec); } else if(e.intersectionRatio===0) t.classList.remove('is-in','no-anim'); }),{root:b,threshold:[0,0.06],rootMargin:'0px 0px -6% 0px'});
  secs.forEach(x=>_dnp.io.observe(x)); }
function dnpWire(b){ if(b._dnpW) return; b._dnpW=1; b.addEventListener('scroll',dnpOnScroll,{passive:true});
  b.addEventListener('wheel',e=>{ if(e.ctrlKey||e.metaKey||e.defaultPrevented||dnpReduced()||Math.abs(e.deltaX)>Math.abs(e.deltaY)) return; e.preventDefault();
    const d=e.deltaMode===1?e.deltaY*36:e.deltaMode===2?e.deltaY*b.clientHeight:e.deltaY; if(!_dnp.raf) _dnp.target=b.scrollTop; dnpScrollTo(_dnp.target+d); },{passive:false}); }
function dnpPlace(){ const r=document.querySelector('#np .np9.dnp'); if(!r) return; const a=document.querySelector('#app > aside'), hs=document.querySelector('#app header .topbar-surface');
  const ar=a&&getComputedStyle(a).display!=='none'?a.getBoundingClientRect():null, hr=hs?hs.getBoundingClientRect():null, hh=hs&&hs.dataset.nnrPin?+hs.dataset.nnrPin:(hr?hr.height:0);
  r.style.setProperty('--dnp-l',Math.round(ar&&ar.width?ar.right+14:16)+'px'); r.style.setProperty('--dnp-t',Math.round(hr&&hr.height?hr.top+hh+12:16)+'px'); }
function dnpLyTick(){ const b=dnpBody(), s=curSong(); if(!b||!s) return; const L=s.lyrics||[], ct=(audio.currentTime||0)+0.12; let k=-1;
  for(let i=0;i<L.length;i++){ const l=L[i]; if(l&&l.text&&l.t!=null&&+l.t<=ct) k=i; } if(k===_dnp.li) return; _dnp.li=k;
  b.querySelectorAll('.dnp-ly-l[data-dnp-li]').forEach(el=>{ const i=+el.dataset.dnpLi; el.classList.toggle('is-now',i===k); el.classList.toggle('is-past',i<k); }); }
function dnpPlayIcons(){ const on=!!state.isPlaying; document.querySelectorAll('#np .dnp-mini-pp').forEach(b=>{ b.innerHTML=`<i data-lucide="${on?'pause':'play'}"></i>`; });
  const cur=curSong(); document.querySelectorAll('.dnp-card.is-on .dnp-pl').forEach(p=>{ p.innerHTML=`<i data-lucide="${on?'pause':'play'}"></i>`; }); icons(); }
function dnpMount(prevY,prevTarget){ const de=document.documentElement, r=document.querySelector('#np .np9[data-np-root]');
  if(!r||!dnpEligible()){ de.classList.remove('dnp-on'); if(r) r.classList.remove('dnp'); return; }
  const s=curSong(), body=r.querySelector('.np9-body'), main=r.querySelector('.np9-main'); if(!body||!main) return;
  r.classList.add('dnp'); de.classList.add('dnp-on'); dnpPlace();
  main.insertAdjacentHTML('beforeend',`<button type="button" data-act="dnp-go" data-sec="lyrics" class="dnp-cue press" data-testid="dnp-scroll-cue"><span>Lyrics, credits & more</span><i data-lucide="chevron-down"></i></button>`);
  body.insertAdjacentHTML('beforeend',dnpSections(s));
  const row=r.querySelector('.np9-top > .relative'); if(row&&row.firstElementChild){ row.classList.add('dnp-row'); row.firstElementChild.insertAdjacentHTML('afterend',dnpTopHtml(s)); row.insertAdjacentHTML('beforeend',dnpTabsHtml(body)); }
  icons(); dnpWire(body); dnpReveal(body,s.id);
  if(prevY) body.scrollTop=prevY; _dnp.cur=null; dnpOnScroll(); requestAnimationFrame(dnpInk);
  if(prevTarget!=null){ _dnp.target=prevTarget; if(!_dnp.raf) _dnp.raf=requestAnimationFrame(dnpStep); }
  _dnp.li=-1; dnpLyTick(); }
function dnpPlay(b){ const x=SONG_BY_ID[b.dataset.id]; if(!x) return; if(curSong()&&curSong().id===x.id){ togglePlay(); return; }
  const base=SONG_BY_ID[b.dataset.for]||curSong()||x; let list=b.dataset.kind==='more'?dnpMoreList(base).filter(y=>!isDisliked(y.id)):[x,...dnpSimilar(base).filter(y=>y.id!==x.id)];
  if(!list.some(y=>y.id===x.id)) list=[x,...list]; list=list.filter(y=>y&&!isDisliked(y.id));
  if(!state.npOpen){ playSong(x,list); if(state.queueOpen) renderQueue(); return; }
  state.base=list; let order=list, idx=Math.max(0,list.findIndex(y=>y.id===x.id)); if(state.shuffle){ order=shuffleKeepFirst(list,idx); idx=0; } state.queue=order; loadIndex(idx,order,true); renderMini(); renderNP(); if(state.queueOpen) renderQueue(); }
const _rnp9zzzw=renderNP; renderNP=function(){ const ob=dnpBody(), y=ob?ob.scrollTop:0, tg=_dnp.raf?_dnp.target:null; if(_dnp.raf){ cancelAnimationFrame(_dnp.raf); _dnp.raf=0; _dnp.t=0; }
  const r=_rnp9zzzw.apply(this,arguments); try{ dnpMount(y,tg); }catch(e){ console.warn('dnp',e); } return r; };
const _cnp9zzzw=closeNP; closeNP=function(){ document.documentElement.classList.remove('dnp-on'); if(_dnp.io){ _dnp.io.disconnect(); _dnp.io=null; } return _cnp9zzzw.apply(this,arguments); };
const _nav9zzzw=navigate; navigate=function(){ if(state.npOpen&&document.documentElement.classList.contains('dnp-on')) closeNP(); return _nav9zzzw.apply(this,arguments); };
window.addEventListener('click',e=>{ const b=e.target&&e.target.closest&&e.target.closest('[data-act]'); if(!b) return; const act=b.dataset.act;
  if(act==='dnp-play'){ e.preventDefault(); e.stopImmediatePropagation(); dnpPlay(b); return; }
  if(!document.documentElement.classList.contains('dnp-on')||!b.closest('#np')) return;
  if(act==='dnp-go'){ e.preventDefault(); e.stopImmediatePropagation(); dnpGo(b.dataset.sec); return; }
  if(b.hasAttribute('data-dnp-skip')) return;
  const sec={'toggle-lyrics':'lyrics','np-meta':'details'}[act]; if(!sec) return; e.preventDefault(); e.stopImmediatePropagation(); dnpGo(sec); },true);
audio.addEventListener('timeupdate',()=>{ if(document.documentElement.classList.contains('dnp-on')) dnpLyTick(); });
audio.addEventListener('durationchange',()=>{ const d=state.duration||audio.duration; if(d&&isFinite(d)) document.querySelectorAll('#np [data-dnp-len]').forEach(b=>{ b.textContent=fmt(d); }); });
['play','pause'].forEach(ev=>audio.addEventListener(ev,()=>{ if(document.documentElement.classList.contains('dnp-on')) dnpPlayIcons(); }));
dnpMQ.addEventListener&&dnpMQ.addEventListener('change',()=>{ if(state.npOpen) renderNP(); });
let _dnpRz=0; window.addEventListener('resize',()=>{ if(_dnpRz) return; _dnpRz=requestAnimationFrame(()=>{ _dnpRz=0; dnpPlace(); dnpInk(); mdkSync(); }); },{passive:true});

/* queue drawer: more from the artist + similar tracks under Up Next */
function qxMount(){ if(!state.queueOpen) return; const list=document.querySelector('#queue .queue-panel [data-reorder="queue"]'), s=curSong(); if(!list||!s||list.querySelector('.qx-more')) return;
  const more=dnpMore(s).slice(0,6), sim=dnpSimilar(s).slice(0,6); if(!more.length&&!sim.length) return;
  const sec=(id,ic,title,items,kind)=>items.length?`<section class="qx-sec" data-testid="queue-sec-${id}"><h4><i data-lucide="${ic}"></i><span class="clamp-1">${title}</span></h4><div class="qx-grid">${items.map((x,i)=>dnpCard(x,kind,s,i,'queue')).join('')}</div></section>`:'';
  list.insertAdjacentHTML('beforeend',`<div class="qx-more" data-testid="queue-discover">${sec('more','sparkles','More from '+esc(s.artist),more,'more')}${sec('similar','radio','Similar tracks',sim,'similar')}</div>`); icons(); }
const _rq9zzzw=renderQueue; renderQueue=function(){ const r=_rq9zzzw.apply(this,arguments); try{ qxMount(); }catch(e){ console.warn('qx',e); } return r; };

/* phones: the mini player lives inside the bottom bar (Settings can float it above instead) */
state.miniFloat=LS.get('treesh_mini_float',false);
function mdkOn(){ return !dnpMQ.matches&&!state.miniFloat&&mpCfg().pos==='bottom'&&!!NB.bottom.q()&&!!(document.querySelector('#mini [data-mini-root]')||{}).offsetHeight; }
function mdkSync(){ const de=document.documentElement, on=mdkOn(), nav=document.getElementById('mobile-nav'), m=document.querySelector('#mini [data-mini-root]');
  de.classList.toggle('mdk',on); if(!on){ if(nav) nav.style.removeProperty('--mdk-h'); return; }
  const card=m.querySelector('.gl-mini'), inner=nav.querySelector(':scope > div:not(.nnr)'); if(!card||!inner) return;
  mdkAlign(m,card,nav); nav.style.setProperty('--mdk-h',card.offsetHeight+'px');
  /* layout values, not on-screen boxes: the bar may still be sliding in when this runs */
  const ncs=getComputedStyle(nav), nr=nav.getBoundingClientRect(), px=(v,f)=>{ const n=parseFloat(v); return isNaN(n)?f:n; };
  de.style.setProperty('--mdk-b',Math.round(px(ncs.bottom,0)+nav.offsetHeight-px(ncs.borderTopWidth,0)-inner.offsetTop)+'px');
  de.style.setProperty('--mdk-l',Math.round(px(ncs.left,nr.left))+'px'); de.style.setProperty('--mdk-r',Math.round(px(ncs.right,innerWidth-nr.right))+'px');
  if(!NB.bottom.cur) requestAnimationFrame(()=>{ try{ syncNavHeight(); }catch(e){} de.style.setProperty('--mini-h','0px'); }); }
/* line the cover art up with the first tab and the last mini control with the last tab */
function mdkOffX(el,stop){ let x=0; while(el&&el!==stop){ x+=el.offsetLeft||0; el=el.offsetParent; } return x; }
function mdkAlign(m,card,nav){ const row=card.querySelector(':scope > div:first-child'), items=nav.querySelectorAll('.gl-bnav-item'); if(!row||!items.length) return;
  row.style.removeProperty('padding-left'); row.style.removeProperty('padding-right');
  const cov=row.querySelector('[data-act="mini-open"] > div:first-child'), ctl=row.querySelector(':scope > div:last-child'), last=ctl&&ctl.lastElementChild; const cs=getComputedStyle(row);
  const a=items[0], z=items[items.length-1], ax=mdkOffX(a,nav)+a.offsetWidth/2, zx=mdkOffX(z,nav)+z.offsetWidth/2;
  if(cov){ const cx=mdkOffX(cov,m)+cov.offsetWidth/2; row.style.setProperty('padding-left',Math.max(2,parseFloat(cs.paddingLeft)+(ax-cx))+'px','important'); }
  if(last){ const lx=mdkOffX(last,m)+last.offsetWidth/2; row.style.setProperty('padding-right',Math.max(2,parseFloat(cs.paddingRight)+(lx-zx))+'px','important'); } }
const _rmn9zzzw=renderMini; renderMini=function(){ const r=_rmn9zzzw.apply(this,arguments); try{ mdkSync(); setTimeout(mdkSync,520); }catch(e){} return r; };
const _rsh9zzzw=renderShell; renderShell=function(){ const r=_rsh9zzzw.apply(this,arguments); try{ mdkSync(); }catch(e){} return r; };
const _smh9zzzw=syncMiniH; syncMiniH=function(){ if(document.documentElement.classList.contains('mdk')){ document.documentElement.style.setProperty('--mini-h','0px'); return; } return _smh9zzzw.apply(this,arguments); };

/* desktop: icon buttons show their names whenever the row has room for them (falls back to icons when it doesn't) */
const DL_SETS=[
  ['header .topbar-surface',':scope > button',{'topbar-markup-button':b=>b.getAttribute('aria-pressed')==='true'?'Finish Markup':'Magic Markup','open-search-overlay-button':'Search','voice-mic-button':'Voice','header-notifications-bell-btn':'Notifications','open-settings-button':'Settings'}],
  ['#np .np9-acts',':scope > button',{'now-playing-lyrics-tab':'Lyrics','now-playing-queue-button':'Queue','np-add-button':'Add','now-playing-info-button':'Details','now-playing-eq-button':'EQ'}],
  ['#np .np9-top .relative > div.flex.items-center.gap-2',':scope > button',{'np-style-btn':'Style'}],
  ['#game-frame .gf-shell:not(.gf-min) .gf-head',':scope > a, :scope > button',{'game-frame-newtab':'New tab','game-frame-music':'Music','game-frame-reload':'Refresh','game-frame-min':'Shrink','game-frame-fs':'Fullscreen','game-frame-close':'Exit'}]
];
function dlApply(){ const desk=dnpMQ.matches;
  DL_SETS.forEach(([cs,bs,map])=>document.querySelectorAll(cs).forEach(c=>{
    c.querySelectorAll(bs).forEach(b=>{ const f=map[b.dataset.testid]; let l=b.querySelector(':scope > .dl-l');
      if(!f){ if(l) l.remove(); b.classList.remove('dl-b'); return; } const txt=typeof f==='function'?f(b):f;
      if(!l){ l=document.createElement('span'); l.className='dl-l'; b.appendChild(l); } if(l.textContent!==txt) l.textContent=txt; b.classList.add('dl-b'); });
    c.classList.add('dl-c'); c.classList.remove('dl-off'); if(!c._dlMO&&window.MutationObserver){ c._dlMO=new MutationObserver(()=>{ clearTimeout(c._dlT); c._dlT=setTimeout(dlApply,30); }); c._dlMO.observe(c,{childList:true}); } if(!desk) return;
    const over=c.scrollWidth>c.clientWidth+1||[...c.querySelectorAll('.dl-l')].some(l=>l.scrollWidth>l.clientWidth+1);
    const z=c.querySelector('#nav-notif'); if(over||(z&&z.getBoundingClientRect().width<100&&!z.firstElementChild)) c.classList.add('dl-off'); })); }
function dlSoon(){ requestAnimationFrame(()=>{ try{ dlApply(); }catch(e){} }); }
[['renderShell'],['renderNP'],['renderGameFrame'],['gameFrameToggleMin']].forEach(([n])=>{ const f=window[n]; if(typeof f!=='function') return; window[n]=function(){ const r=f.apply(this,arguments); dlSoon(); return r; }; });
window.addEventListener('resize',()=>{ clearTimeout(window._dlRz); window._dlRz=setTimeout(dlApply,120); },{passive:true});
document.addEventListener('click',e=>{ if(e.target.closest&&e.target.closest('[data-act="mk-toggle"],[data-act="game-frame-min"]')) setTimeout(dlApply,60); });

/* resume: a song comes back where it stopped, unless Treesh was closed for more than 5 minutes; then it starts from the top */
const RES_GAP=5*60*1000;
function resMarkClosed(){ try{ localStorage.setItem('treesh_resume_closed',String(Date.now())); }catch(e){} }
window.addEventListener('pagehide',resMarkClosed); document.addEventListener('visibilitychange',()=>{ if(document.visibilityState==='hidden') resMarkClosed(); });
const _resR9zzzw=resRestore; resRestore=function(){ try{ const r=_resPending||LS.get(P9_RES,null);
    if(r&&+r.t>0){ const closed=Math.max(+(localStorage.getItem('treesh_resume_closed')||0)||0,+r.at||0); if(closed&&Date.now()-closed>RES_GAP){ r.t=0; if(_resPending) _resPending=r; else LS.set(P9_RES,r); } } }catch(e){}
  return _resR9zzzw.apply(this,arguments); };
