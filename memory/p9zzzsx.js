/* ---------- P9zzzsx: phone back gesture closes popups/studios; performer-pill themes ---------- */
const BK_LIST=[
  ['m2',()=>!!document.querySelector('#modal2 > *'),()=>closeModal2()],
  ['vs',()=>!!document.getElementById('vs-root'),()=>{ if(typeof window.vsClose==='function') window.vsClose(); }],
  ['m',()=>!!document.querySelector('#modal > .pm-bd')&&!(typeof ovKind==='function'&&ovKind()),()=>closeModal()],
  ['nps',()=>!!state.npsOpen,()=>npsClose()],
  ['nt',()=>!!state.ntOpen,()=>ntcClose()],
  ['sp',()=>!!document.querySelector('#sp-ed:not(.is-out)'),()=>spEdClose()],
  ['pfe',()=>!!state.settingsEditProfile,()=>{ state.settingsEditProfile=false; try{ pfeSync(); }catch(e){} }],
  ['sx',()=>typeof _sxV!=='undefined'&&!!_sxV,()=>sxClose()],
  ['ls',()=>!!document.querySelector('#ls > *'),()=>closeLS()]];
let _bkN=0, _bkSkip=0, _bkBusy=false, _bkHref='';
function bkOpen(){ return BK_LIST.filter(x=>{ try{ return x[1](); }catch(e){ return false; } }); }
setInterval(()=>{ if(_bkBusy) return; const n=bkOpen().length;
  if(n>_bkN){ for(let i=_bkN;i<n;i++){ try{ history.pushState(Object.assign({},history.state||{},{trBk:i+1}),''); }catch(e){} } _bkN=n; _bkHref=location.href; }
  else if(n<_bkN){ const d=_bkN-n; _bkN=n; if(history.state&&history.state.trBk&&location.href===_bkHref&&history.state.trBk>=d){ _bkSkip+=d; try{ history.go(-d); }catch(e){ _bkSkip=0; } } } },250);
window.__bkPop=function(){ if(_bkSkip>0){ _bkSkip--; return true; } const open=bkOpen(); if(!open.length||!_bkN) return false;
  _bkBusy=true; _bkN=Math.max(0,_bkN-1); try{ open[0][2](); }catch(x){} setTimeout(()=>{ _bkBusy=false; _bkN=Math.min(_bkN,bkOpen().length); },400); return true; };
window.addEventListener('popstate',e=>{ if(e.__bkDone) e.stopImmediatePropagation(); },true);

/* performer pills: a style per lyric theme, or pick one */
const PPS=[['auto','Match theme','wand-sparkles'],['glass','Glass','circle-dashed'],['solid','Solid','circle'],['outline','Outline','circle-dot'],['neon','Neon','zap'],['chat','Bubble','message-circle'],['term','Terminal','terminal'],['type','Typewriter','type'],['note','Sticky note','sticky-note'],['comic','Comic','book-open'],['pola','Polaroid','camera'],['gradient','Gradient','rainbow'],['gold','Gold','crown'],['aurora','Aurora','sparkles'],['ticker','Ticker','gallery-horizontal'],['vinyl','Vinyl','disc-3'],['minimal','Minimal','minus']];
const PPS_BY_LYT={classic:'glass',chat:'chat',neon:'neon',type:'type',note:'note',term:'term',comic:'comic',pola:'pola',lyt:'gradient'};
function ppsOf(){ const o=perfOpts(); return o.skin||'auto'; }
function ppsEff(){ const k=ppsOf(); if(k!=='auto') return k; const reg=document.getElementById('np-lyric-region'); return PPS_BY_LYT[(reg&&reg.dataset.lyt)||'classic']||'glass'; }
function ppsSet(k){ state.perfOpts=Object.assign({},perfOpts(),{skin:k}); savePerfOpts(); ppsPaint(); try{ npsSync(); }catch(e){} ppsSettingsPaint(); }
function ppsPaint(){ const b=document.getElementById('np-performer'); if(b) b.dataset.pps=ppsEff(); }
{ const _u=updatePerformer; updatePerformer=function(){ const r=_u.apply(this,arguments); ppsPaint(); return r; }; const _la=lytApply; lytApply=function(){ const r=_la.apply(this,arguments); ppsPaint(); return r; }; }
function ppsSample(k){ const o=Object.assign({},perfOpts(),{show:true}); const info={artists:[{name:'Treesh',id:''}],role:'Verse',desc:''}; let h=''; try{ h=buildPerformerHtml(info,o,true); }catch(e){} h=h.replace(/<button\b/g,'<span').replace(/<\/button>/g,'</span>'); return `<span class="pps-prev" data-pps="${k==='auto'?ppsEff():k}">${h}</span>`; }
function ppsTiles(tp){ const cur=ppsOf(); return PPS.map(([k,l,ic])=>`<div role="button" tabindex="0" data-pps-set="${k}" data-testid="${tp}-${k}" aria-pressed="${cur===k}" class="pps-tile press${cur===k?' is-on':''}">${ppsSample(k)}<span class="pps-l"><i data-lucide="${ic}"></i>${l}</span>${cur===k?'<span class="nps-check"><i data-lucide="check"></i></span>':''}</div>`).join(''); }
function ppsSec(){ const o=perfOpts(); return `<div class="nps-pp nps-pps" id="nps-pps-sec" data-testid="np-style-pills"><p class="nps-pp-h"><i data-lucide="users-round"></i>Performer pills</p>${npsSwitch('pps-show','pps-show-toggle',o.show!==false,'eye','Show performer pills','Who\u2019s singing, on every lyric theme')}${o.show!==false?`<div class="pps-grid">${ppsTiles('pps-opt')}</div><p class="nps-pp-h pps-cd-h"><i data-lucide="timer"></i>Part countdown</p>${ppcSeg('nps')}`:''}</div>`; }
{ const _h=npsHtml; npsHtml=function(){ const h=_h.apply(this,arguments), j=h.indexOf('id="nps-lyt-sec"'); if(j<0) return h; const o=h.indexOf('<div class="nps-opts">',j), e=o<0?-1:h.indexOf('</div></div>',o); return e<0?h:h.slice(0,e+12)+ppsSec()+h.slice(e+12); }; }
document.addEventListener('keydown',e=>{ if((e.key==='Enter'||e.key===' ')&&e.target.dataset&&e.target.dataset.ppsSet){ e.preventDefault(); e.target.click(); } });
document.addEventListener('click',e=>{ const t=e.target.closest&&e.target.closest('[data-pps-set],[data-act="pps-show"],[data-pps-opt]'); if(!t) return; e.preventDefault(); e.stopPropagation();
  if(t.dataset.ppsSet) return ppsSet(t.dataset.ppsSet);
  if(t.dataset.act==='pps-show'){ state.perfOpts=Object.assign({},perfOpts(),{show:perfOpts().show===false}); savePerfOpts(); try{ npsSync(); }catch(x){} ppsSettingsPaint(); return; }
  const [k,v]=t.dataset.ppsOpt.split(':'); state.perfOpts=Object.assign({},perfOpts(),{[k]:v}); savePerfOpts(); ppsSettingsPaint(); if(state.npsOpen) try{ npsSync(); }catch(x){} },true);
/* Settings: one panel that drives the same themes */
function ppsSettingsHtml(){ const o=perfOpts(), seg=(k,opts)=>`<div class="pps-seg" role="radiogroup">${opts.map(([v,l])=>`<button type="button" data-pps-opt="${k}:${v}" data-testid="pps-${k}-${v}" aria-pressed="${(o[k]||'')===v}" class="press${(o[k]||'')===v?' on':''}">${l}</button>`).join('')}</div>`;
  return `<div class="pps-set" data-testid="settings-perf-panel"><div class="pps-set-h"><span class="pps-set-ic"><i data-lucide="users-round"></i></span><div class="min-w-0 flex-1"><b>Performer pills</b><small>Who\u2019s singing each part, shown on every lyric theme</small></div>${`<button type="button" data-act="pps-show" role="switch" aria-checked="${o.show!==false}" data-testid="settings-pps-show" class="nps-tg pps-tg${o.show!==false?' is-on':''}"><i></i></button>`}</div>
  ${o.show!==false?`<div class="pps-stage">${ppsSample(ppsOf())}</div><p class="pps-lab">Style</p><div class="pps-grid">${ppsTiles('settings-pps-opt')}</div>
  <p class="pps-lab">Part countdown</p>${ppcSeg('settings')}<p class="pps-lab pps-cd-note">Counts down to the end of the current part, like a verse or hook</p><p class="pps-lab">Size</p>${seg('size',[['sm','Small'],['md','Medium'],['lg','Large']])}<p class="pps-lab">Layout</p>${seg('layout',[['pill','Avatar pills'],['text','Names only']])}<p class="pps-lab">Position</p>${seg('pos',[['top','Top'],['bottom','Bottom']])}`:''}</div>`; }
function ppsSettingsPaint(){ const n=document.querySelector('[data-testid="settings-perf"]'); if(!n) return; n.innerHTML=ppsSettingsHtml(); icons(); }
{ const _rv=renderView; renderView=function(){ const r=_rv.apply(this,arguments); if(state.view==='settings') try{ ppsSettingsPaint(); }catch(e){} return r; }; }

/* part countdown: time left in the current verse / hook on the pills */
const PPC=[['off','Off'],['soon','Last 10s'],['on','Always']];
function ppcMode(){ return perfOpts().cd||'off'; }
function ppcSeg(tp){ const m=ppcMode(); return `<div class="pps-seg" role="radiogroup">${PPC.map(([v,l])=>`<button type="button" data-pps-opt="cd:${v}" data-testid="${tp}-pps-cd-${v}" aria-pressed="${m===v}" class="press${m===v?' on':''}">${l}</button>`).join('')}</div>`; }
let _ppcC={id:null,d:0,P:[]};
function ppcParts(){ const s=curSong(); if(!s) return []; const d=state.duration||(audio&&audio.duration)||0; if(_ppcC.id!==s.id||_ppcC.d!==d){ _ppcC={id:s.id,d,P:lysmParts(s)}; } return _ppcC.P; }
function ppcTick(){ const box=document.getElementById('np-performer'); if(!box) return; const pill=box.querySelector('.perf-swap'); const m=ppcMode();
  let el=box.querySelector('.ppc'); if(m==='off'||!pill||!audio){ if(el) el.remove(); return; }
  const P=ppcParts(), k=lysmCur(P), p=P[k]; const t=audio.currentTime||0; const left=p&&p.end!=null&&p.t!=null?p.end-t:null;
  const show=left!=null&&left>0.05&&(m==='on'||left<=10.05);
  if(!el||el.parentNode!==pill){ if(el) el.remove(); el=document.createElement('span'); el.className='ppc'; el.setAttribute('data-testid','perf-countdown'); el.setAttribute('aria-live','off'); el.innerHTML='<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8"/><circle class="ppc-arc" cx="10" cy="10" r="8" pathLength="100"/></svg><b></b>'; pill.appendChild(el); }
  el.classList.toggle('is-on',show); if(!show) return;
  const sec=Math.ceil(left), tot=Math.max(.5,p.end-p.t); el.querySelector('b').textContent=sec>=60?Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0'):sec+'s';
  el.style.setProperty('--ppc',(Math.max(0,Math.min(1,left/tot))*100).toFixed(1)); el.classList.toggle('is-soon',left<=5);
  el.setAttribute('aria-label',`${p.role||'Part'} ends in ${sec} second${sec!==1?'s':''}`); el.title=`${p.role||'Part'} ends in ${sec}s`; }
setInterval(()=>{ if(!document.hidden) try{ ppcTick(); }catch(e){} },250);
