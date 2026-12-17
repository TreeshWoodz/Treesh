/* ---------- P9zzztl: LyricFlow auto-transcribe (free, runs on the device with Whisper) ---------- */
const LTX={busy:false,pipe:null,model:'Xenova/whisper-base.en'};
function ltxBtn(){ return `<button type="button" data-ltx data-testid="ls-transcribe" class="ltx-btn press"><i data-lucide="audio-waveform"></i><span>Transcribe with AI</span><small>Free \u00b7 on your device</small></button><p class="ltx-st" data-ltx-st data-testid="ls-transcribe-status" hidden></p>`; }
function ltxStatus(t,p){ document.querySelectorAll('[data-ltx-st]').forEach(e=>{ e.hidden=!t; e.innerHTML=t?`<i class="ltx-spin"></i><span>${esc(t)}</span>${p!=null?`<b class="ltx-bar"><i style="transform:scaleX(${Math.max(0,Math.min(1,p))})"></i></b>`:''}`:''; }); }
function ltxInject(){ const b=document.querySelector('[data-testid="ls-lrc-load"]'); if(!b||document.querySelector('[data-ltx]')) return; const box=b.closest('.mt-2'); if(box) box.insertAdjacentHTML('afterend',`<div class="ltx">${ltxBtn()}</div>`); icons(); }
setInterval(ltxInject,700);
function ltxTs(t){ const m=Math.floor(t/60), s=t-m*60; return `[${String(m).padStart(2,'0')}:${s.toFixed(2).padStart(5,'0')}]`; }
async function ltxAudio(url){ const r=await fetch(url,{mode:'cors'}); if(!r.ok) throw new Error('audio'); const buf=await r.arrayBuffer(); const AC=window.OfflineAudioContext||window.webkitOfflineAudioContext, tmp=new (window.AudioContext||window.webkitAudioContext)(); const dec=await tmp.decodeAudioData(buf); try{ tmp.close(); }catch(e){}
  const len=Math.ceil(dec.duration*16000), off=new AC(1,len,16000), src=off.createBufferSource(); src.buffer=dec; src.connect(off.destination); src.start(); const out=await off.startRendering(); return out.getChannelData(0); }
async function ltxRun(){ if(LTX.busy) return; const s=SONG_BY_ID[state.ls&&state.ls.songId]||curSong(); if(!s||!s.audioUrl){ toast('Pick a song first'); return; }
  const ta=document.getElementById('ls-lrc-input'); if(ta&&ta.value.trim()&&!confirm('Replace what\u2019s in the box with the AI transcript?')) return;
  LTX.busy=true; try{
    ltxStatus('Loading the free AI model (first time takes a minute)\u2026',0);
    if(!LTX.pipe){ const T=await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.1.2'); const files={};
      LTX.pipe=await T.pipeline('automatic-speech-recognition',LTX.model,{dtype:'q8',device:navigator.gpu?'webgpu':'wasm',progress_callback:p=>{ if(p&&p.status==='progress'&&p.file){ files[p.file]=[p.loaded||0,p.total||0]; const v=Object.values(files), l=v.reduce((a,x)=>a+x[0],0), t=v.reduce((a,x)=>a+x[1],0); ltxStatus('Downloading the AI model\u2026',t?l/t:0); } }}).catch(async e=>{ if(navigator.gpu) return T.pipeline('automatic-speech-recognition',LTX.model,{dtype:'q8',device:'wasm'}); throw e; }); }
    ltxStatus('Reading the song\u2026',null); const pcm=await ltxAudio(s.audioUrl);
    ltxStatus('Listening and writing lyrics\u2026 this can take a few minutes',null);
    const r=await LTX.pipe(pcm,{return_timestamps:true,chunk_length_s:30,stride_length_s:5});
    const ch=(r&&r.chunks||[]).filter(c=>c&&c.text&&c.text.trim()&&!/^\s*[\[(].*[\])]\s*$/.test(c.text)); if(!ch.length){ ltxStatus(''); toast('No words found','The vocals may be too quiet under the music'); return; }
    const lrc=ch.map(c=>ltxTs(+(c.timestamp&&c.timestamp[0])||0)+c.text.trim()).join('\n');
    const box=document.getElementById('ls-lrc-input'); if(box){ box.value=lrc; box.dispatchEvent(new Event('input',{bubbles:true})); }
    ltxStatus(''); lsLoadLRC(); toast('Lyrics written and timed',`${ch.length} lines \u00b7 check them over and fix any words`);
  }catch(e){ console.warn('transcribe',e); ltxStatus(''); toast('Couldn\u2019t transcribe this song',/audio/.test(String(e&&e.message))?'The song file couldn\u2019t be read':'Try again on Wi-Fi or in Chrome'); }
  finally{ LTX.busy=false; } }
document.addEventListener('click',e=>{ const b=e.target.closest&&e.target.closest('[data-ltx]'); if(!b) return; e.preventDefault(); e.stopImmediatePropagation(); ltxRun(); },true);
