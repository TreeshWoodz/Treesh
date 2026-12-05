/* ---------- P9zzzs4: Equalizer 2.0. Opens inside the player like the queue, with an EQ curve, playback speed and sound effects ---------- */
state.eqx=Object.assign({speed:1,pitch:true,reverb:0,echo:0,pan8d:0,lofi:0,bass:0},LS.get('treesh_eqx',{})||{});
const eqxSave=()=>LS.set('treesh_eqx',state.eqx);
const EQX_SPEEDS=[[.75,'Slowed'],[.85,'Chill'],[1,'Normal'],[1.15,'Sped up'],[1.3,'Nightcore']];
const EQX_FX=[['reverb','Reverb','waves','Room and hall space'],['echo','Echo','repeat-2','Repeats that trail off'],['pan8d','8D audio','orbit','Sound circles your head'],['lofi','Lo-fi','radio','Warm, muffled tape tone'],['bass','Bass boost','speaker','Extra low end']];
/* audio: speed works on its own; effects live after the EQ bands in the shared Web Audio graph */
function eqxSpeedApply(){ try{ const v=Math.max(.5,Math.min(2,+state.eqx.speed||1)); audio.defaultPlaybackRate=v; audio.playbackRate=v; const p=state.eqx.pitch!==false; audio.preservesPitch=p; audio.mozPreservesPitch=p; audio.webkitPreservesPitch=p; }catch(e){} }
let _eqx=null;
function eqxImpulse(ac,sec){ const n=Math.floor(ac.sampleRate*sec), b=ac.createBuffer(2,n,ac.sampleRate); for(let c=0;c<2;c++){ const d=b.getChannelData(c); for(let i=0;i<n;i++) d[i]=(Math.random()*2-1)*Math.pow(1-i/n,2.6); } return b; }
function eqxBuild(){ if(_eqx||!_vizAC||!_eqBands||!_eqBands.length||!_vizAnalyser) return !!_eqx; try{ const ac=_vizAC, last=_eqBands[_eqBands.length-1];
    const inp=ac.createGain(), bass=ac.createBiquadFilter(), lp=ac.createBiquadFilter(), dry=ac.createGain(), conv=ac.createConvolver(), wet=ac.createGain(), dl=ac.createDelay(1.5), fb=ac.createGain(), ew=ac.createGain(), pan=ac.createStereoPanner(), out=ac.createGain();
    bass.type='lowshelf'; bass.frequency.value=120; lp.type='lowpass'; lp.frequency.value=20000; lp.Q.value=.7; conv.buffer=eqxImpulse(ac,2.8); dl.delayTime.value=.32;
    last.disconnect(); last.connect(inp); inp.connect(bass); bass.connect(lp); lp.connect(dry); dry.connect(pan); lp.connect(conv); conv.connect(wet); wet.connect(pan); lp.connect(dl); dl.connect(fb); fb.connect(dl); dl.connect(ew); ew.connect(pan); pan.connect(out); out.connect(_vizAnalyser);
    _eqx={ac,bass,lp,wet,fb,ew,pan,dry,t0:ac.currentTime}; eqxFxApply(); return true; }catch(e){ console.warn('eqx',e); return false; } }
function eqxFxApply(){ if(!_eqx) return; const x=state.eqx, on=!!state.eq.enabled, k=n=>on?(+x[n]||0)/100:0, t=_eqx.ac.currentTime;
  _eqx.wet.gain.setTargetAtTime(k('reverb')*1.1,t,.05); _eqx.dry.gain.setTargetAtTime(1-k('reverb')*.35,t,.05);
  _eqx.ew.gain.setTargetAtTime(k('echo')*.6,t,.05); _eqx.fb.gain.setTargetAtTime(k('echo')*.55,t,.05);
  _eqx.lp.frequency.setTargetAtTime(k('lofi')?Math.max(900,20000*Math.pow(1-k('lofi'),2.2)):20000,t,.05);
  _eqx.bass.gain.setTargetAtTime(k('bass')*12,t,.05); }
function eqx8d(){ if(_eqx){ const a=(+state.eqx.pan8d||0)/100*(state.eq.enabled?1:0); try{ _eqx.pan.pan.setTargetAtTime(a?Math.sin(performance.now()/1000*Math.PI*2/(9-a*5))*a:0,_eqx.ac.currentTime,.08); }catch(e){} } }
setInterval(eqx8d,80);
const _eqApply9zzzs4=eqApply; eqApply=function(){ const r=_eqApply9zzzs4.apply(this,arguments); try{ if(state.eq.enabled) eqxBuild(); eqxFxApply(); }catch(e){} return r; };
const _osc9zzzs4=onSongChange; onSongChange=function(){ const r=_osc9zzzs4.apply(this,arguments); eqxSpeedApply(); return r; };
audio.addEventListener('loadedmetadata',eqxSpeedApply); audio.addEventListener('play',eqxSpeedApply); eqxSpeedApply();
eqHighlightPreset=function(){ const cur=state.eq.preset||'custom'; document.querySelectorAll('[data-eq-preset]').forEach(b=>{ const on=b.getAttribute('data-eq-preset')===cur; b.classList.toggle('is-on',on); b.classList.toggle('border-[color:var(--treesh-purple)]',on); b.classList.toggle('bg-[color:var(--treesh-purple)]/20',on); b.classList.toggle('text-white',on); b.classList.toggle('border-white/12',!on); b.classList.toggle('bg-white/5',!on); b.classList.toggle('text-white/60',!on); }); eqxCurve(); };
/* UI */
function eqxCurvePath(){ const b=(state.eq.bands||[]).slice(0,10), W=300, H=80, pts=EQ_FREQS.map((f,i)=>[i/(EQ_FREQS.length-1)*W, H/2-(Math.max(-12,Math.min(12,b[i]||0))/12)*(H/2-6)]);
  let d=`M${pts[0][0]},${pts[0][1]}`; for(let i=1;i<pts.length;i++){ const p=pts[i-1], q=pts[i], cx=(p[0]+q[0])/2; d+=` C${cx},${p[1]} ${cx},${q[1]} ${q[0]},${q[1]}`; } return {d,fill:d+` L${W},${H} L0,${H} Z`,pts}; }
function eqxCurve(){ const s=document.getElementById('eqx-curve'); if(!s) return; const c=eqxCurvePath(); s.querySelector('.eqx-cl').setAttribute('d',c.d); s.querySelector('.eqx-cf').setAttribute('d',c.fill); s.querySelectorAll('.eqx-dot').forEach((e,i)=>{ e.setAttribute('cx',c.pts[i][0]); e.setAttribute('cy',c.pts[i][1]); }); }
function eqxHtml(){ const on=!!state.eq.enabled, x=state.eqx, c=eqxCurvePath(), sp=+x.speed||1, pf=v=>((v+12)/24*100);
  const sw=`<button type="button" id="eq-toggle" role="switch" aria-checked="${on}" data-testid="eq-enable-toggle" class="eqx-sw press relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors ${on?'bg-[color:var(--treesh-purple)]':'bg-white/15'}"><span class="inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${on?'translate-x-6':'translate-x-1'}"></span></button>`;
  return `<div class="eqx" data-testid="eqx-root">
  <section class="eqx-card eqx-hero" style="--i:0"><div class="eqx-row"><span class="eqx-ic"><i data-lucide="sliders-vertical"></i></span><div class="min-w-0 flex-1"><h4>Equalizer</h4><small>${on?'Shaping your sound':'Off. Turn on to shape the sound'}</small></div>${sw}</div>
    <div class="eqx-viz"><canvas id="eq-viz-canvas" class="h-full w-full"></canvas><svg id="eqx-curve" class="eqx-curve" viewBox="0 0 300 80" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="eqxg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="var(--treesh-purple)" stop-opacity=".45"/><stop offset="1" stop-color="var(--treesh-purple)" stop-opacity="0"/></linearGradient></defs><line x1="0" x2="300" y1="40" y2="40" class="eqx-mid"/><path class="eqx-cf" d="${c.fill}" fill="url(#eqxg)"/><path class="eqx-cl" d="${c.d}"/>${c.pts.map(p=>`<circle class="eqx-dot" cx="${p[0]}" cy="${p[1]}" r="2.6"/>`).join('')}</svg></div></section>
  <section class="eqx-card" style="--i:1" data-testid="eqx-speed"><p class="eqx-k"><i data-lucide="gauge"></i>Playback speed <b id="eqx-speed-val" class="font-doto">${sp.toFixed(2)}\u00d7</b></p>
    <div class="eqx-chips no-scrollbar">${EQX_SPEEDS.map(([v,l])=>`<button type="button" data-eqx-speed="${v}" data-testid="eqx-speed-${String(v).replace('.','-')}" class="eqx-chip press${Math.abs(sp-v)<.001?' is-on':''}">${l}<small>${v}\u00d7</small></button>`).join('')}</div>
    <input type="range" id="eqx-speed" min="0.5" max="2" step="0.05" value="${sp}" class="tr w-full" style="--fill:${(sp-.5)/1.5*100}%" data-testid="eqx-speed-slider" aria-label="Playback speed">
    <label class="eqx-tg"><input type="checkbox" id="eqx-pitch" data-testid="eqx-keep-pitch" ${x.pitch!==false?'checked':''}><span></span>Keep the pitch <small>Turn off for that slowed + deep, or chipmunk sped-up sound</small></label></section>
  <div id="eq-body" class="eqx-body ${on?'':'opacity-45 pointer-events-none'}">
  <section class="eqx-card" style="--i:2"><p class="eqx-k"><i data-lucide="sparkles"></i>Presets</p><div id="eq-preset-row" class="eqx-chips no-scrollbar" data-testid="eq-presets">${eqChipsHtml()}</div></section>
  <section class="eqx-card" style="--i:3"><p class="eqx-k"><i data-lucide="audio-lines"></i>Bands<button type="button" id="eq-reset" data-testid="eq-reset" class="eqx-mini press"><i data-lucide="rotate-ccw"></i>Flat</button></p>
    <div class="eqx-pre"><span>Preamp</span><input id="eq-preamp" type="range" min="-12" max="12" step="1" value="${state.eq.preamp||0}" class="tr flex-1" style="--fill:${pf(state.eq.preamp||0)}%" data-testid="eq-preamp" aria-label="Preamp"><b id="eq-preamp-val" class="font-doto">${state.eq.preamp>0?'+':''}${state.eq.preamp||0} dB</b></div>
    <div class="eqx-bands" data-testid="eq-bands">${EQ_FREQS.map((f,i)=>eqBandSlider(i)).join('')}</div></section>
  <section class="eqx-card" style="--i:4" data-testid="eqx-effects"><p class="eqx-k"><i data-lucide="wand-sparkles"></i>Sound effects</p>
    <div class="eqx-fx">${EQX_FX.map(([k,l,ic,d])=>{ const v=+x[k]||0; return `<div class="eqx-f${v?' is-on':''}" data-testid="eqx-fx-${k}"><span class="eqx-fi"><i data-lucide="${ic}"></i></span><div class="min-w-0 flex-1"><p><b>${l}</b><em id="eqx-v-${k}">${v?v+'%':'Off'}</em></p><small>${d}</small><input type="range" min="0" max="100" step="1" value="${v}" data-eqx-fx="${k}" class="tr w-full" style="--fill:${v}%" data-testid="eqx-fx-${k}-slider" aria-label="${l} amount"></div></div>`; }).join('')}</div></section>
  </div>
  <p class="eqx-note"><i data-lucide="info"></i>Effects and bands work while the equalizer is on. Speed always works.</p></div>`; }
function eqxWire(root){ eqWire(); eqMountSpectrum();
  root.querySelectorAll('[data-band]').forEach(el=>el.addEventListener('input',eqxCurve));
  const tg=root.querySelector('#eq-toggle'); if(tg) tg.addEventListener('click',()=>setTimeout(()=>{ const h=root.querySelector('.eqx-hero small'); if(h) h.textContent=state.eq.enabled?'Shaping your sound':'Off. Turn on to shape the sound'; root.classList.toggle('is-off',!state.eq.enabled); eqApply(); },0));
  const rs=root.querySelector('#eq-reset'); if(rs) rs.addEventListener('click',()=>setTimeout(eqxCurve,0));
  const sl=root.querySelector('#eqx-speed'); if(sl) sl.addEventListener('input',()=>eqxSetSpeed(+sl.value,true));
  root.querySelectorAll('[data-eqx-speed]').forEach(b=>b.addEventListener('click',()=>eqxSetSpeed(+b.dataset.eqxSpeed)));
  const pt=root.querySelector('#eqx-pitch'); if(pt) pt.addEventListener('change',()=>{ state.eqx.pitch=pt.checked; eqxSave(); eqxSpeedApply(); });
  root.querySelectorAll('[data-eqx-fx]').forEach(el=>el.addEventListener('input',()=>{ const k=el.dataset.eqxFx, v=+el.value; state.eqx[k]=v; el.style.setProperty('--fill',v+'%'); const l=root.querySelector('#eqx-v-'+k); if(l) l.textContent=v?v+'%':'Off'; el.closest('.eqx-f').classList.toggle('is-on',v>0); if(state.eq.enabled) eqEnsure(); eqxBuild(); eqxFxApply(); eqxSave(); })); }
function eqxSetSpeed(v,fromSlider){ v=Math.round(Math.max(.5,Math.min(2,v))*100)/100; state.eqx.speed=v; eqxSave(); eqxSpeedApply(); const r=document.querySelector('.eqx'); if(!r) return; const s=r.querySelector('#eqx-speed'); if(s){ if(!fromSlider) s.value=v; s.style.setProperty('--fill',((v-.5)/1.5*100)+'%'); } const l=r.querySelector('#eqx-speed-val'); if(l) l.textContent=v.toFixed(2)+'\u00d7'; r.querySelectorAll('[data-eqx-speed]').forEach(b=>b.classList.toggle('is-on',Math.abs(+b.dataset.eqxSpeed-v)<.001)); }
openEqualizer=function(){ const s=curSong();
  if(npxCan()&&s){ npxOpen('eq',s.id,eqxHtml(),'Equalizer','sliders-vertical'); const root=document.querySelector('#npx .eqx'); if(root){ root.classList.toggle('is-off',!state.eq.enabled); eqxWire(root); } return; }
  $("#modal").innerHTML=modalWrap(`<div class="relative flex max-h-[84vh] flex-col"><div class="mb-2 flex items-center justify-between"><h2 class="text-lg font-bold">Equalizer</h2><button type="button" data-act="modal-close" aria-label="Close" data-testid="eq-close" class="press grid h-9 w-9 place-items-center rounded-full border border-white/12 bg-white/5"><i data-lucide="x" style="width:17px;height:17px"></i></button></div><div class="min-h-0 flex-1 overflow-y-auto no-scrollbar">${eqxHtml()}</div></div>`,"equalizer-modal","lg");
  icons(); syncScrollLock(); const root=document.querySelector('#modal .eqx'); if(root){ root.classList.toggle('is-off',!state.eq.enabled); eqxWire(root); } };
/* Instrum: presets tucked into the toolbar behind a Presets button */
function ixprSync(){ const tp=document.querySelector('[data-testid="ix-transport"]'), pr=document.querySelector('[data-testid="instrum-presets"]'); if(!tp||!pr) return; const blk=pr.closest('.mx-3')||pr.parentElement; const S=state.instrum||{};
  let tray=tp.querySelector('.ixpr-tray'); if(!tray){ tray=document.createElement('div'); tray.className='ixpr-tray'; tray.setAttribute('data-testid','ix-presets-tray'); tp.appendChild(tray); }
  if(blk.parentElement!==tray){ tray.innerHTML=''; tray.appendChild(blk); }
  const main=tp.querySelector('.ix-tp-main')||tp.firstElementChild; let b=tp.querySelector('[data-testid=ix-presets-toggle]');
  if(!b&&main){ main.insertAdjacentHTML('beforeend',`<button type="button" data-act="ixpr-toggle" data-testid="ix-presets-toggle" class="ixpr-btn press" aria-expanded="false"><i data-lucide="wand-sparkles"></i><span>Presets</span><i data-lucide="chevron-down" class="ixpr-chev"></i></button>`); icons(); b=tp.querySelector('[data-testid=ix-presets-toggle]'); }
  const on=!!S._prOpen; tp.classList.toggle('ixpr-open',on); if(b){ b.setAttribute('aria-expanded',String(on)); b.classList.toggle('is-on',on); } }
const _ri9zzzs4=renderInstrum; renderInstrum=function(){ const r=_ri9zzzs4.apply(this,arguments); try{ ixprSync(); }catch(e){ console.warn('ixpr',e); } return r; };
const _irps9zzzs4=iRenderPresetStrip; iRenderPresetStrip=function(){ const r=_irps9zzzs4.apply(this,arguments); try{ ixprSync(); }catch(e){} return r; };
document.addEventListener('click',e=>{ const b=e.target&&e.target.closest&&e.target.closest('[data-act="ixpr-toggle"]'); if(!b) return; e.preventDefault(); e.stopImmediatePropagation(); const S=state.instrum; if(!S) return; S._prOpen=!S._prOpen; ixprSync(); },true);
