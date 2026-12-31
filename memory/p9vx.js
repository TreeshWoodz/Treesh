/* ---------- P9vx: voice stays open while you talk, shrinks only when the app changes, and hears you every time ---------- */
let _vxHold=null, _vxDead=null, _vxSpoke=true, _vxDeadTry=0;
vxSnap=function(){ const kids=id=>{ const e=document.getElementById(id); return e?e.childElementCount:0; };
  const cls=[...document.documentElement.classList].filter(c=>/^(theme-|glt-|gls-|dark$|light$|a11y-)/.test(c)).sort();
  const dlg=[...document.querySelectorAll('[aria-modal="true"]')].filter(e=>!e.closest('#voice-ov')&&e.getClientRects().length).length;
  return JSON.stringify([state.view,state.param,state.theme,state.accent,state.npOpen,state.queueOpen,state.profileOpen,state.searchOpen,state.lsOpen,state.umOpen,state.shopTab,state.settingsTab,state.mkEdit,kids('modal'),kids('modal2'),dlg,cls,getComputedStyle(document.documentElement).getPropertyValue('--treesh-purple').trim()]); };
function vxAudio(t){ try{ if(navigator.audioSession) navigator.audioSession.type=t; }catch(e){} }
vx3Status=(f=>function(){ return _voiceMode==='starting'?'Starting the mic':f.apply(this,arguments); })(vx3Status);
/* a phone only hears a new session once the last one has fully ended */
vxStart=function(){ if(!_voiceActive||_voicePaused||_voiceNoMic||!document.getElementById('voice-ov')) return; clearTimeout(_voiceRestartT); clearTimeout(_vxWd); clearTimeout(_vxDead);
  const old=_vxHold; if(old){ const go=()=>{ if(_vxHold!==old) return; _vxHold=null; vxStart(); }; if(!old._next){ setTimeout(go,900); } old._next=go; listening=false; _voiceMode='starting'; voiceRender(); if(recog===old) vxFresh(); else try{ old.abort(); }catch(e){} return; }
  const R=vxFresh(); if(!R){ _voiceMode='idle'; voiceRender(); return; }
  _vxHold=R; if(R.addEventListener) R.addEventListener('end',()=>{ if(_vxHold!==R) return; if(R._next) R._next(); else _vxHold=null; });
  const ok=R.onaudiostart, st=R.onstart, hasAS='onaudiostart' in SpeechRecognitionProto();
  const live=()=>{ if(recog!==R||R._done) return; listening=true; if(_voiceMode!=='listening'){ _voiceMode='listening'; voiceRender(); } clearTimeout(_vxDead); _vxDead=setTimeout(()=>vxDeaf(R),9000); };
  R.onstart=e=>{ st&&st.call(R,e); if(recog!==R) return; if(hasAS&&!R._ok){ _voiceMode='starting'; voiceRender(); } else live(); };
  R.onaudiostart=e=>{ ok&&ok.call(R,e); live(); };
  const rs=R.onresult; R.onresult=e=>{ clearTimeout(_vxDead); _vxDeadTry=0; if(R._done||recog!==R) return; _vxSpoke=true; return rs.call(R,e); };
  vxAudio('play-and-record'); listening=true; _voiceMode='starting';
  try{ R.start(); }catch(e){ if(_vxHold===R) _vxHold=null; listening=false; _voiceMode='idle'; voiceRender(); vxRetry(); return; }
  voiceRender(); _vxWd=setTimeout(()=>{ if(recog===R&&!R._ok) vxRetry(); },2400); };
function SpeechRecognitionProto(){ return (window.SpeechRecognition||window.webkitSpeechRecognition).prototype; }
/* on but hearing nothing: restart once, then say so instead of pretending to listen */
function vxDeaf(R){ if(recog!==R||R._done||!document.getElementById('voice-ov')) return; listening=false; if(_vxDeadTry++<1){ vxStart(); return; } _vxDeadTry=0; vxFresh(); _voiceMode='idle'; vxAudio('auto'); voiceRender(); }
{ const _k=vxKill; vxKill=function(){ clearTimeout(_vxDead); _vxDeadTry=0; vxAudio('auto'); return _k.apply(this,arguments); }; }
{ const _d=vxDone; vxDone=function(){ clearTimeout(_vxDead); return _d.apply(this,arguments); }; }
{ const _l=vxListenNow; vxListenNow=function(){ _vxSpoke=true; _vxDeadTry=0; _voicePaused=false; return _l.apply(this,arguments); }; }
{ const _s=voiceSubmitTyped; voiceSubmitTyped=function(){ _vxSpoke=false; return _s.apply(this,arguments); }; }
{ const _a=voiceApply; voiceApply=function(){ const R=recog; if(R){ R._done=1; if(_vxHold===R) try{ R.abort(); }catch(e){} } clearTimeout(_vxDead); clearTimeout(_vxSilT); _vxPend=''; listening=false; vxAudio('auto'); return _a.apply(this,arguments); }; }
/* after a reply the mic opens again by itself, unless a song is playing or you typed */
voiceResumeListen=function(){ clearTimeout(_voiceRestartT); if(!document.getElementById('voice-ov')) return;
  if(_voiceActive&&!_voicePaused&&!_voiceNoMic&&_vxSpoke&&audio.paused&&(window.SpeechRecognition||window.webkitSpeechRecognition)){ _voiceMode='starting'; voiceRender(); _voiceRestartT=setTimeout(voiceListen,450); return; }
  _voiceMode=_voicePaused?'paused':_voiceNoMic?'denied':'idle'; voiceRender(); };
let _vxSay=0;
voiceSpeak=function(text,done){ const id=++_vxSay, ov=document.getElementById('voice-ov'); _voiceSpeaking=true; _voiceMode='speaking'; voiceRender(); let t=null, iv=null;
  const finish=()=>{ clearTimeout(t); clearInterval(iv); if(id!==_vxSay||!_voiceSpeaking) return; _voiceSpeaking=false; window._vxU=null; if(ov&&ov.isConnected&&typeof done==='function') done(); };
  if(!_voiceSpeak||!('speechSynthesis' in window)||!text){ t=setTimeout(finish,600); return; }
  try{ const S=window.speechSynthesis; S.cancel(); const u=window._vxU=new SpeechSynthesisUtterance(text), v=voicePickVoice(), k=VM_VOICE[VM.mood]||[1,1]; if(v) u.voice=v; u.rate=k[1]; u.pitch=k[0]; u.lang='en-US'; u.onend=u.onerror=finish; S.speak(u);
    let q=0; iv=setInterval(()=>{ if(S.speaking||S.pending) q=0; else if(++q>3) finish(); },500); t=setTimeout(finish,4000+String(text).length*110); }catch(e){ finish(); } };
{ const _s=showVoice; showVoice=function(){ const r=_s.apply(this,arguments), w=document.querySelector('#voice-ov .vx3-orbwrap'); if(w&&!w.querySelector('.vx-minx')){ w.insertAdjacentHTML('beforeend','<button type="button" data-act="voice-cancel" data-testid="voice-mini-close" aria-label="Close voice assistant" class="vx-minx press"><i data-lucide="x"></i></button>'); icons(); } return r; }; }
{ const _m=vx3Mini; vx3Mini=function(on){ const r=_m.apply(this,arguments); if(!on) setTimeout(()=>{ try{ vxFit(); }catch(e){} },480); return r; }; }
