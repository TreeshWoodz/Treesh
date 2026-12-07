/* ---------- P9zzzsq: Treesh Connect. Chromecast / Google TV via the Cast Web Sender SDK, AirPlay via WebKit, other devices via the Remote Playback API ---------- */
const TC={cast:'off',castState:'',air:null,airSup:!!window.WebKitPlaybackTargetAvailabilityEvent,airOn:false,rp:null,rpState:'disconnected',mode:'local',device:'',err:'',scan:false,px:false,contentId:'',rTime:0,rDur:0,rPaused:true,rVol:1,loading:false,lastPS:''};
const TC_AP=HTMLMediaElement.prototype;
const TC_UA=navigator.userAgent||'';
const TC_IOS=/iPad|iPhone|iPod/.test(TC_UA)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const TC_ANDROID=/Android/i.test(TC_UA);
const TC_MAC=!TC_IOS&&/Macintosh/.test(TC_UA);
function tcCastable(){ return !!window.chrome&&!TC_IOS&&/Chrome|Chromium|Edg\//.test(TC_UA)&&window.isSecureContext; }
function tcAbs(u){ try{ return new URL(u,location.href).href; }catch(e){ return u||''; } }
function tcMime(u){ const x=(u.split('?')[0].split('.').pop()||'').toLowerCase(); return {mp3:'audio/mpeg',m4a:'audio/mp4',aac:'audio/aac',mp4:'audio/mp4',ogg:'audio/ogg',oga:'audio/ogg',opus:'audio/ogg',wav:'audio/wav',flac:'audio/flac',webm:'audio/webm'}[x]||'audio/mpeg'; }
function tcArt(s){ const a=tcAbs(s&&s.coverArt||''), out=[]; if(/^https:\/\//.test(a)) out.push(a); out.push(tcAbs('apple-touch-icon.png')); return out.filter(u=>/^https?:/.test(u)); }
function tcImgType(u){ const x=(u.split('?')[0].split('.').pop()||'').toLowerCase(); return x==='jpg'||x==='jpeg'?'image/jpeg':x==='webp'?'image/webp':x==='gif'?'image/gif':'image/png'; }
function tcEmit(n){ try{ audio.dispatchEvent(new Event(n)); }catch(e){} }
function tcCtx(){ return window.cast&&cast.framework?cast.framework.CastContext.getInstance():null; }
function tcSes(){ const c=tcCtx(); return c&&c.getCurrentSession(); }

/* Cast SDK */
function tcLoadCast(){ if(!tcCastable()){ TC.cast='unsupported'; return; } if(window.cast&&window.cast.framework){ tcCastInit(); return; }
  TC.cast='loading'; window.__onGCastApiAvailable=ok=>{ if(ok) tcCastInit(); else { TC.cast='unsupported'; tcPaint(); } };
  const s=document.createElement('script'); s.src='https://www.gstatic.com/cv/js/sender/v1/cast_sender.js?loadCastFramework=1'; s.async=true; s.onerror=()=>{ TC.cast='unsupported'; tcPaint(); }; document.head.appendChild(s);
  setTimeout(()=>{ if(TC.cast==='loading'){ TC.cast='unsupported'; tcPaint(); } },10000); }
function tcCastInit(){ try{ const ctx=tcCtx(); ctx.setOptions({receiverApplicationId:chrome.cast.media.DEFAULT_MEDIA_RECEIVER_APP_ID,autoJoinPolicy:chrome.cast.AutoJoinPolicy.ORIGIN_SCOPED});
  const F=cast.framework; TC.player=new F.RemotePlayer(); TC.ctl=new F.RemotePlayerController(TC.player);
  ctx.addEventListener(F.CastContextEventType.CAST_STATE_CHANGED,e=>{ TC.castState=e.castState; tcPaint(); });
  ctx.addEventListener(F.CastContextEventType.SESSION_STATE_CHANGED,e=>{ const S=F.SessionState;
    if(e.sessionState===S.SESSION_STARTED||e.sessionState===S.SESSION_RESUMED) tcCastStarted(e.session,e.sessionState===S.SESSION_RESUMED);
    else if(e.sessionState===S.SESSION_ENDED) tcCastEnded();
    else if(e.sessionState===S.SESSION_START_FAILED){ TC.err="Couldn\u2019t connect. Please try again."; tcPaint(); } });
  const E=F.RemotePlayerEventType, P=TC.player;
  TC.ctl.addEventListener(E.CURRENT_TIME_CHANGED,()=>{ if(TC.mode!=='cast') return; TC.rTime=P.currentTime||0; tcEmit('timeupdate'); });
  TC.ctl.addEventListener(E.DURATION_CHANGED,()=>{ if(TC.mode!=='cast'||!(P.duration>0)) return; TC.rDur=P.duration; tcEmit('loadedmetadata'); });
  TC.ctl.addEventListener(E.IS_PAUSED_CHANGED,()=>{ if(TC.mode!=='cast'||!P.isMediaLoaded) return; TC.rPaused=!!P.isPaused; tcEmit(TC.rPaused?'pause':'play'); });
  TC.ctl.addEventListener(E.VOLUME_LEVEL_CHANGED,()=>{ if(TC.mode!=='cast') return; TC.rVol=P.volumeLevel; state.volume=P.volumeLevel; const v=document.getElementById('np-vol'); if(v&&!v.matches(':active')) v.value=Math.round(P.volumeLevel*100); });
  TC.ctl.addEventListener(E.PLAYER_STATE_CHANGED,tcCastPS);
  if(E.MEDIA_INFO_CHANGED) TC.ctl.addEventListener(E.MEDIA_INFO_CHANGED,()=>{ if(TC.mode!=='cast') return; const mi=P.mediaInfo, cid=mi&&mi.contentId; if(!cid||cid===TC.contentId) return; const q=state.queue||[], i=q.findIndex(x=>x&&tcAbs(x.audioUrl)===cid); if(i<0) return; TC.contentId=cid; TC.rTime=0; TC.noSeek=true; try{ loadIndex(i,q,true); }finally{ TC.noSeek=false; } });
  TC.cast='ready'; TC.castState=ctx.getCastState(); tcPaint();
 }catch(e){ console.warn('cast init',e); TC.cast='unsupported'; tcPaint(); } }
function tcCastPS(){ if(TC.mode!=='cast') return; const ps=TC.player.playerState, prev=TC.lastPS; TC.lastPS=ps; TC.loading=ps==='BUFFERING';
  if(ps==='PLAYING'&&TC.rPaused){ TC.rPaused=false; tcEmit('play'); }
  if(ps==='IDLE'&&(prev==='PLAYING'||prev==='BUFFERING'||prev==='PAUSED')){ const ses=tcSes(), m=ses&&ses.getMediaSession(); const why=m&&m.idleReason;
    if(why===chrome.cast.media.IdleReason.FINISHED){ TC.rPaused=true; TC.contentId=''; tcEmit('ended'); }
    else if(why===chrome.cast.media.IdleReason.ERROR){ TC.rPaused=true; tcEmit('pause'); toast("Couldn\u2019t play on "+TC.device,"Try another song"); } }
  tcPaint(); }
function tcCastConnect(){ const c=tcCtx(); if(!c) return; TC.err=''; tcPaint();
  c.requestSession().catch(err=>{ if(err!=='cancel'&&err!==chrome.cast.ErrorCode.CANCEL){ TC.err="Couldn\u2019t connect. Please try again."; tcPaint(); } }); }
function tcCastStarted(ses,resumed){ const s=curSong(), t=TC.px?TC.rTime:(audio.currentTime||0), wasPlaying=TC.px?!TC.rPaused:!audio.paused;
  TC.mode='cast'; TC.err=''; try{ TC.device=ses.getCastDevice().friendlyName||'your TV'; }catch(e){ TC.device='your TV'; }
  tcProxyOn(); TC.rTime=t; TC.rPaused=!wasPlaying; TC.rVol=state.volume;
  const m=ses.getMediaSession&&ses.getMediaSession(); const same=m&&m.media&&s&&m.media.contentId===tcAbs(s.audioUrl);
  if(resumed&&same){ TC.contentId=m.media.contentId; TC.rPaused=m.playerState==='PAUSED'; }
  else { try{ ses.setVolume(state.volume); }catch(e){} if(s) tcLoad(s,t,wasPlaying); }
  tcEmit(TC.rPaused?'pause':'play'); toast('Playing on '+TC.device,'Treesh Connect'); tcPaint(); }
function tcCastEnded(){ if(TC.mode!=='cast') return; const t=TC.rTime, play=!TC.rPaused; TC.mode='local'; TC.contentId=''; TC.lastPS=''; tcProxyOff(t,play); toast('Back on this device','Treesh Connect'); tcPaint(); }
function tcMI(s){ const url=tcAbs(s.audioUrl); if(!/^https?:/.test(url)) return null; const mi=new chrome.cast.media.MediaInfo(url,tcMime(url)); mi.streamType=chrome.cast.media.StreamType.BUFFERED; const md=new chrome.cast.media.MusicTrackMediaMetadata(); md.title=s.title||''; md.songName=s.title||''; md.artist=s.artist||''; md.albumName=s.album||'Treesh'; try{ md.metadataType=chrome.cast.media.MetadataType.MUSIC_TRACK; }catch(e){} md.subtitle=s.artist||''; md.images=tcArt(s).map(u=>{ const im=new chrome.cast.Image(u); im.width=1024; im.height=1024; return im; }); mi.metadata=md; return mi; }
function tcUpNext(){ const q=state.queue||[], out=[]; for(let i=state.index+1;i<q.length&&out.length<5;i++){ const m=q[i]&&tcMI(q[i]); if(m) out.push(m); } return out; }
function tcLoad(s,start,autoplay){ const ses=tcSes(); if(!ses) return; const url=tcAbs(s.audioUrl);
  if(!/^https?:/.test(url)){ TC.rPaused=true; tcEmit('pause'); toast("This song can\u2019t be cast","It\u2019s saved only on this device"); return; }
  const mi=new chrome.cast.media.MediaInfo(url,tcMime(url)); mi.streamType=chrome.cast.media.StreamType.BUFFERED;
  const md=new chrome.cast.media.MusicTrackMediaMetadata(); md.title=s.title||''; md.songName=s.title||''; md.artist=s.artist||''; md.albumName=s.album||'Treesh';
  try{ md.metadataType=chrome.cast.media.MetadataType.MUSIC_TRACK; }catch(e){} md.subtitle=s.artist||''; md.images=tcArt(s).map(u=>{ const im=new chrome.cast.Image(u); im.width=1024; im.height=1024; return im; }); mi.metadata=md;
  const rq=new chrome.cast.media.LoadRequest(mi); rq.currentTime=start||0; rq.autoplay=autoplay!==false;
  const so=ses.getSessionObj&&ses.getSessionObj(); if(so&&so.queueLoad&&chrome.cast.media.QueueLoadRequest&&autoplay!==false){ const items=[mi,...tcUpNext()].map((m,i)=>{ const it=new chrome.cast.media.QueueItem(m); it.autoplay=true; it.preloadTime=12; if(i===0) it.startTime=start||0; return it; });
    if(items.length>1){ const qr=new chrome.cast.media.QueueLoadRequest(items); qr.startIndex=0; qr.repeatMode=chrome.cast.media.RepeatMode.OFF; TC.contentId=url; TC.rTime=start||0; TC.rPaused=false; TC.loading=true; tcPaint();
      so.queueLoad(qr,()=>{ TC.loading=false; tcPaint(); },()=>{ TC.loading=false; tcPaint(); ses.loadMedia(rq).catch(()=>{}); }); return; } }
  TC.contentId=url; TC.rTime=start||0; TC.rPaused=autoplay===false; TC.loading=true; tcPaint();
  ses.loadMedia(rq).then(()=>{ TC.loading=false; tcPaint(); },()=>{ TC.loading=false; TC.contentId=''; TC.rPaused=true; tcEmit('pause'); toast("Couldn\u2019t play on "+TC.device,"Try another song"); tcPaint(); }); }

/* While casting, the local <audio> becomes a remote control: every play/pause/seek/volume call anywhere in Treesh goes to the TV, and the local element stays silent */
function tcProxyOn(){ if(TC.px) return; TC.px=true; try{ TC_AP.pause.call(audio); }catch(e){}
  audio.play=function(){ tcRPlay(); return Promise.resolve(); }; audio.pause=function(){ tcRPause(); };
  Object.defineProperty(audio,'paused',{configurable:true,get:()=>TC.rPaused});
  Object.defineProperty(audio,'currentTime',{configurable:true,get:()=>TC.rTime,set:v=>tcRSeek(v)});
  Object.defineProperty(audio,'duration',{configurable:true,get:()=>TC.rDur||(TC.player&&TC.player.duration)||NaN});
  Object.defineProperty(audio,'volume',{configurable:true,get:()=>TC.rVol,set:v=>tcRVol(v)}); }
function tcProxyOff(t,play){ if(!TC.px) return; TC.px=false; delete audio.play; delete audio.pause; ['paused','currentTime','duration','volume'].forEach(k=>{ delete audio[k]; });
  try{ audio.volume=state.volume; }catch(e){}
  const go=()=>{ try{ if(t>0&&Math.abs(audio.currentTime-t)>1) audio.currentTime=t; }catch(e){} if(play){ const p=audio.play(); if(p&&p.catch) p.catch(()=>{}); } else { updatePlayIcons(); } updateProgress(); };
  const s=curSong(); if(s&&audio.src!==s.audioUrl) audio.src=s.audioUrl;
  if(audio.readyState>=1) go(); else audio.addEventListener('loadedmetadata',go,{once:true}); }
function tcRPlay(){ const s=curSong(); if(!s||!TC.player) return; const url=tcAbs(s.audioUrl), P=TC.player;
  if(url!==TC.contentId||!P.isMediaLoaded||P.playerState==='IDLE'){ tcLoad(s,url===TC.contentId?TC.rTime:0,true); return; }
  if(P.isPaused) TC.ctl.playOrPause(); }
function tcRPause(){ const P=TC.player; if(P&&P.isMediaLoaded&&!P.isPaused) TC.ctl.playOrPause(); }
function tcRSeek(v){ if(TC.noSeek) return; v=+v||0; TC.rTime=v; const P=TC.player; if(P&&P.isMediaLoaded&&TC.contentId){ P.currentTime=v; TC.ctl.seek(); } }
function tcRVol(v){ v=Math.max(0,Math.min(1,+v||0)); TC.rVol=v; const P=TC.player; if(P){ P.volumeLevel=v; TC.ctl.setVolumeLevel(); } }
if(typeof xfBegin==='function'){ const _xfB=xfBegin; xfBegin=function(){ if(TC.px||TC.airOn||TC.rpState==='connected') return false; return _xfB.apply(this,arguments); }; }

/* AirPlay (Safari) */
function tcAirInit(){ if(!TC.airSup) return;
  audio.addEventListener('webkitplaybacktargetavailabilitychanged',e=>{ TC.air=e.availability==='available'; tcPaint(); });
  audio.addEventListener('webkitcurrentplaybacktargetiswirelesschanged',()=>{ const on=!!audio.webkitCurrentPlaybackTargetIsWireless; if(on===TC.airOn) return; TC.airOn=on; TC.mode=on?'airplay':(TC.mode==='airplay'?'local':TC.mode); toast(on?'Playing over AirPlay':'Back on this device','Treesh Connect'); tcPaint(); }); }
function tcAirPick(){ if(!curSong()){ toast('Play a song first','Then pick an AirPlay device'); return; } try{ audio.webkitShowPlaybackTargetPicker(); }catch(e){ TC.err="Couldn\u2019t open AirPlay. Please try again."; tcPaint(); } }

/* Remote Playback API (Chrome on Android and others) when the Cast SDK isn't available */
function tcRPInit(){ const r=audio.remote; if(!r||TC_IOS) return; TC.rp=false;
  try{ r.watchAvailability(a=>{ TC.rp=!!a; tcPaint(); }).catch(()=>{ TC.rp='unknown'; tcPaint(); }); }catch(e){ TC.rp='unknown'; }
  ['connecting','connect','disconnect'].forEach(ev=>r.addEventListener(ev,()=>{ TC.rpState=r.state; if(r.state==='connected'){ TC.mode='remote'; toast('Playing on a nearby device','Treesh Connect'); } else if(TC.mode==='remote'&&r.state==='disconnected'){ TC.mode='local'; toast('Back on this device','Treesh Connect'); } tcPaint(); })); }
function tcRPPick(){ if(!curSong()){ toast('Play a song first','Then pick a device'); return; } TC.err=''; audio.remote.prompt().catch(e=>{ if(e&&e.name!=='NotAllowedError'&&e.name!=='AbortError'){ TC.err="Couldn\u2019t connect. Please try again."; tcPaint(); } }); }

/* UI */
function tcIcon(){ return TC.mode==='airplay'?'airplay':'cast'; }
function tcDest(){ return TC.mode==='cast'?TC.device:TC.mode==='airplay'?'AirPlay':TC.mode==='remote'?'a nearby device':''; }
function tcRow(o){ return `<div class="tc-dev${o.on?' on':''}" data-testid="tc-dev-${o.id}"><span class="tc-di">${o.ic}</span><div class="tc-dm"><b>${o.name}</b><small>${o.type}</small><span class="tc-st ${o.cls||''}" data-testid="tc-status-${o.id}">${o.spin?'<i class="tc-spin"></i>':'<i class="tc-dot"></i>'}${o.status}</span></div>${o.btn||''}</div>`; }
function tcBody(){ const s=curSong(), rem=TC.mode!=='local', rows=[];
  const now=`<div class="tc-now${rem?' rem':''}" data-testid="tc-now"><div class="tc-art">${s?`<img src="${esc(s.coverArt||FALLBACK)}" alt="">`:'<i data-lucide="music-2"></i>'}<span class="tc-pulse"></span></div><div class="min-w-0 flex-1"><p class="tc-k">${rem?'Now playing on':'Now playing'}</p><b class="tc-dest clamp-1" data-testid="tc-destination">${rem?esc(tcDest()):'Listen on this device'}</b><small class="clamp-1">${s?esc(s.title)+' \u00b7 '+esc(s.artist||''):'Nothing playing yet'}${TC.loading&&rem?' \u00b7 loading\u2026':''}</small></div>${rem&&TC.mode!=='airplay'?`<button type="button" data-tc="disconnect" data-testid="tc-disconnect" class="tc-b danger press">Disconnect</button>`:''}</div>`;
  const err=TC.err?`<div class="tc-err" role="alert" data-testid="tc-error"><i data-lucide="wifi-off"></i><span>${esc(TC.err)}</span><button type="button" data-tc="retry" class="tc-b press" data-testid="tc-retry">Try again</button></div>`:'';
  rows.push(tcRow({id:'local',ic:'<i data-lucide="'+(TC_IOS||TC_ANDROID?'smartphone':'laptop')+'"></i>',name:'This device',type:'Treesh web player',on:!rem,status:rem?'Available':'Playing here',cls:rem?'':'ok',btn:rem?`<button type="button" data-tc="${TC.mode==='airplay'?'air':'disconnect'}" data-testid="tc-local-switch" class="tc-b press">Switch here</button>`:''}));
  if(TC.cast==='loading'||TC.cast==='ready'){ const cs=TC.castState, on=TC.mode==='cast', look=TC.cast==='loading'||TC.scan;
    const st=on?(TC.loading?'Loading on '+esc(TC.device)+'\u2026':'Playing on '+esc(TC.device)):cs==='CONNECTING'?'Connecting\u2026':look?'Looking for devices...':cs==='NO_DEVICES_AVAILABLE'?'No Cast devices on this Wi-Fi':'Devices available';
    rows.push(tcRow({id:'cast',ic:'<i data-lucide="tv"></i>',name:on?esc(TC.device):'Chromecast & Google TV',type:'Chromecast \u00b7 Google TV \u00b7 Cast speakers & smart TVs',on,spin:look&&!on||cs==='CONNECTING',status:st,cls:on?'ok':cs==='NOT_CONNECTED'?'ok':'',btn:on?`<button type="button" data-tc="disconnect" data-testid="tc-cast-disconnect" class="tc-b press">Disconnect</button>`:TC.cast==='ready'?`<button type="button" data-tc="cast" data-testid="tc-cast-connect" class="tc-b pri press"${cs==='CONNECTING'?' disabled':''}>Connect</button><google-cast-launcher class="tc-gcl" aria-hidden="true"></google-cast-launcher>`:''})); }
  if(TC.airSup){ const on=TC.airOn; rows.push(tcRow({id:'airplay',ic:'<i data-lucide="airplay"></i>',name:'AirPlay',type:'Apple TV \u00b7 HomePod \u00b7 AirPlay speakers & smart TVs',on,spin:TC.air===null&&!on,status:on?'Playing over AirPlay':TC.air?'Devices available':TC.air===null?'Looking for devices...':'No AirPlay devices nearby',cls:on||TC.air?'ok':'',btn:`<button type="button" data-tc="air" data-testid="tc-airplay-pick" class="tc-b ${on?'':'pri '}press">${on?'Change':'Choose device'}</button>`})); }
  if(TC.rp!==null&&TC.cast!=='ready'&&TC.cast!=='loading'){ const on=TC.rpState==='connected'; rows.push(tcRow({id:'remote',ic:'<i data-lucide="speaker"></i>',name:'Nearby devices',type:'Cast-enabled TVs and speakers your browser can reach',on,spin:TC.rpState==='connecting'||TC.scan&&!on,status:on?'Playing on a nearby device':TC.rpState==='connecting'?'Connecting\u2026':TC.scan?'Looking for devices...':TC.rp===true?'Devices available':TC.rp==='unknown'?'Tap to search':'No devices found',cls:on||TC.rp===true?'ok':'',btn:`<button type="button" data-tc="rp" data-testid="tc-remote-pick" class="tc-b ${on?'':'pri '}press">${on?'Manage':'Connect'}</button>`})); }
  const any=TC.cast==='ready'||TC.cast==='loading'||TC.airSup||TC.rp!==null;
  const none=any&&!rem&&!TC.scan&&TC.cast!=='loading'&&TC.castState!=='NOT_CONNECTED'&&(!TC.airSup||TC.air===false)&&TC.rp!==true&&TC.rp!=='unknown'&&!(TC.cast==='ready'&&TC.castState==='');
  const empty=none?`<div class="tc-empty" data-testid="tc-empty"><span class="tc-ei"><i data-lucide="radar"></i></span><b>No devices found</b><p>Make sure your TV or speaker is turned on and connected to the same Wi-Fi as this device. VPNs and guest networks can hide devices.</p><button type="button" data-tc="scan" class="tc-b press" data-testid="tc-scan-again"><i data-lucide="refresh-cw"></i>Search again</button></div>`:'';
  return now+err+`<p class="tc-sl">Devices</p><div class="tc-list" data-testid="tc-device-list">${rows.join('')}</div>`+empty+(any?'':tcUnsupported())+`<p class="tc-foot"><i data-lucide="shield-check"></i>Device lists come from your browser\u2019s own Cast and AirPlay menus. Treesh never scans your network.</p>`; }
function tcUnsupported(){ const st=TC_IOS?['Open Control Center','Tap Screen Mirroring and pick your TV']:TC_ANDROID?['Swipe down to Quick Settings','Tap Cast, Smart View or Screen cast']:TC_MAC?['Open Control Center in the menu bar','Click Screen Mirroring and pick your TV']:['Press Windows + K','Pick a wireless display'];
  const why=TC_IOS&&!TC.airSup?'Open Treesh in Safari to use AirPlay right from the player.':!window.isSecureContext?'Casting needs a secure (https) connection.':'This browser doesn\u2019t support casting from websites. Chrome supports Chromecast and Safari supports AirPlay.';
  return `<div class="tc-uns" data-testid="tc-unsupported"><b><i data-lucide="info"></i>Casting isn\u2019t available in this browser</b><p>${why}</p><p class="tc-k">Mirror your screen instead</p><ol>${st.map(x=>`<li>${x}</li>`).join('')}</ol><small>Screen mirroring is a feature of your device\u2019s system, so Treesh can\u2019t control it from here.</small></div>`; }
function tcOpen(){ TC.scan=true; TC.err='';
  if(typeof npxCan==='function'&&npxCan()){ npxOpen('tc',null,`<div class="tc tc-in-np" data-testid="tc-sheet"><div id="tc-body">${tcBody()}</div></div>`,'Connect to a device',tcIcon()); setTimeout(()=>{ TC.scan=false; tcPaint(); },1600); return; }
  const m=$("#modal"); if(!m) return;
  m.innerHTML=modalWrap(`<div class="tc" data-testid="tc-sheet"><div class="tc-head"><span class="tc-hi"><i data-lucide="${tcIcon()}"></i></span><div class="min-w-0 flex-1"><p class="tc-k">Treesh Connect</p><h3 class="tc-t">Connect to a device</h3></div><button data-act="modal-close" aria-label="Close" data-testid="tc-close" class="tc-x press"><i data-lucide="x"></i></button></div><div id="tc-body">${tcBody()}</div></div>`,'tc-modal','md'); icons();
  setTimeout(()=>{ TC.scan=false; tcPaint(); },1600); }
function tcPaint(){ const b=document.getElementById('tc-body'); if(b){ b.innerHTML=tcBody(); icons(); }
  document.querySelectorAll('[data-tc="open"]').forEach(x=>{ x.classList.toggle('is-on',TC.mode!=='local'); x.setAttribute('aria-label',TC.mode!=='local'?'Playing on '+tcDest():'Connect to a device'); const i=x.querySelector('[data-lucide],svg'); if(i&&i.getAttribute('data-lucide')!==tcIcon()){ x.innerHTML=`<i data-lucide="${tcIcon()}"></i>`; icons(); } });
  document.documentElement.classList.toggle('tc-remote',TC.mode!=='local'); tcBanner(); }
function tcBanner(){ document.querySelectorAll('.np9-dock').forEach(d=>{ let b=d.querySelector('.tc-npb'); if(TC.mode==='local'){ if(b) b.remove(); return; } if(!b){ d.insertAdjacentHTML('afterbegin','<button type="button" data-tc="open" class="tc-npb press" data-testid="tc-np-banner"></button>'); b=d.firstElementChild; } const h=`<i data-lucide="${tcIcon()}"></i><span>Playing on <b>${esc(tcDest())}</b></span>`; if(b.dataset.h!==h){ b.dataset.h=h; b.innerHTML=h; icons(); } }); }
function tcInject(){ const a=document.querySelector('.np9-acts'); if(a&&!a.querySelector('[data-tc="open"]')){ a.insertAdjacentHTML('afterbegin',`<button type="button" data-tc="open" data-testid="np-connect-button" aria-label="Connect to a device" title="Treesh Connect" class="np9-ib press tc-btn${TC.mode!=='local'?' is-on':''}"><i data-lucide="${tcIcon()}"></i></button>`); icons(); }
  const mp=document.getElementById('mini-pp'); const g=mp&&mp.parentElement; if(g&&!g.querySelector('[data-tc="open"]')){ g.insertAdjacentHTML('afterbegin',`<button type="button" data-tc="open" data-testid="mini-connect-button" aria-label="Connect to a device" class="tc-mini press${TC.mode!=='local'?' is-on':''}"><i data-lucide="${tcIcon()}"></i></button>`); icons(); }
  tcBanner(); }
{ const _r=renderNP; renderNP=function(){ const x=_r.apply(this,arguments); try{ tcInject(); }catch(e){} return x; }; const _m=renderMini; renderMini=function(){ const x=_m.apply(this,arguments); try{ tcInject(); }catch(e){} return x; }; }
document.addEventListener('click',e=>{ const b=e.target&&e.target.closest&&e.target.closest('[data-tc]'); if(!b) return; e.preventDefault(); e.stopPropagation(); const a=b.dataset.tc;
  if(a==='open') tcOpen();
  else if(a==='cast') tcCastConnect();
  else if(a==='air') tcAirPick();
  else if(a==='rp') tcRPPick();
  else if(a==='scan'){ TC.scan=true; tcPaint(); setTimeout(()=>{ TC.scan=false; tcPaint(); },1800); }
  else if(a==='retry'){ TC.err=''; if(TC.cast==='ready') tcCastConnect(); else if(TC.airSup) tcAirPick(); else if(TC.rp!==null) tcRPPick(); else tcPaint(); }
  else if(a==='disconnect'){ if(TC.mode==='cast'){ const c=tcCtx(); if(c) c.endCurrentSession(true); } else if(TC.mode==='remote') tcRPPick(); else if(TC.mode==='airplay') tcAirPick(); } },true);
tcAirInit(); tcRPInit(); tcLoadCast(); setTimeout(tcInject,600);

/* lock-screen / AirPlay receiver metadata: absolute artwork URLs with the right types so Apple TV and car/lock screens show cover, title and artist */
{ const _osc=onSongChange; onSongChange=function(){ const r=_osc.apply(this,arguments); try{ const s=curSong(); if(s&&'mediaSession' in navigator&&window.MediaMetadata){ const arts=tcArt(s); navigator.mediaSession.metadata=new MediaMetadata({title:s.title||'Untitled',artist:s.artist||'Treesh',album:s.album||'Treesh',artwork:arts.flatMap(u=>['256x256','512x512','1024x1024'].map(sz=>({src:u,sizes:sz,type:tcImgType(u)})))}); } }catch(e){} return r; }; }
