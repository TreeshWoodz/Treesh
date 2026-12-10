/* ---------- P9zzztd: Song Map part replay (loop one part or several picked parts) ---------- */
const LYL={on:false,segs:[],ks:[],i:0,id:null,iv:0,label:''}, LYP={on:false,sel:new Set()};
function lylStop(quiet){ clearInterval(LYL.iv); const was=LYL.on; LYL.on=false; LYL.segs=[]; LYL.ks=[]; const c=document.getElementById('lyl-chip'); if(c){ c.classList.add('is-out'); setTimeout(()=>c.remove(),300); } if(was&&!quiet) toast('Replay off'); lylDeco(); }
function lylStart(ks){ const s=curSong(); if(!s) return; const P=lysmParts(s), dur=state.duration||(audio&&audio.duration)||0;
  ks=[...new Set(ks)].filter(k=>P[k]&&P[k].t!=null).sort((a,b)=>a-b); if(!ks.length) return;
  const segs=[]; ks.forEach(k=>{ const a=P[k].t, b=P[k].end||dur||a+30, l=segs[segs.length-1]; if(l&&a<=l[1]+.3) l[1]=Math.max(l[1],b); else segs.push([a,b]); });
  Object.assign(LYL,{on:true,segs,ks,i:0,id:s.id,label:P[ks[0]].role+(ks.length>1?` +${ks.length-1}`:'')});
  seekTo(Math.max(0,segs[0][0]-.05)); if(audio.paused) togglePlay(); clearInterval(LYL.iv); LYL.iv=setInterval(lylTick,80); lylChip(); lylDeco(); }
function lylTick(){ if(!LYL.on) return; const s=curSong(); if(!s||s.id!==LYL.id){ lylStop(true); return; }
  const t=audio.currentTime, G=LYL.segs, g=G[LYL.i];
  if(t>=g[1]-.2&&t<g[1]+.8){ LYL.i=(LYL.i+1)%G.length; seekTo(Math.max(0,G[LYL.i][0]-.05)); if(audio.paused) togglePlay(); return; }
  if(t<g[0]-1.2||t>=g[1]+.8){ const j=G.findIndex(x=>t>=x[0]-1.2&&t<x[1]); if(j>=0) LYL.i=j; else lylStop(); } }
function lylChip(){ let c=document.getElementById('lyl-chip'); if(!c){ c=document.createElement('div'); c.id='lyl-chip'; c.setAttribute('data-testid','lyl-chip'); document.body.appendChild(c); }
  c.classList.remove('is-out'); c.innerHTML=`<i data-lucide="repeat-1"></i><span class="clamp-1">Replaying <b>${esc(LYL.label)}</b></span><button type="button" data-act="lyl-stop" data-testid="lyl-stop" class="press" aria-label="Stop replay"><i data-lucide="x"></i></button>`; icons(); }
function lylDeco(){ const h=document.getElementById('lyt'); if(!h) return; const s=curSong(), P=s?lysmParts(s):[], synced=P.some(p=>p.t!=null), pn=h.querySelector('.lyt-panel'); if(!pn) return;
  pn.classList.toggle('lyp-on',LYP.on);
  h.querySelectorAll('.lyt-it').forEach(it=>{ const k=+it.dataset.lytGo; let row=it.parentElement; if(!row.classList.contains('lyl-row')){ row=document.createElement('div'); row.className='lyl-row'; it.replaceWith(row); row.appendChild(it); }
    it.classList.toggle('lyp-sel',LYP.on&&LYP.sel.has(k)); it.setAttribute('aria-pressed',LYP.on?String(LYP.sel.has(k)):'false');
    if(!it.querySelector('.lyp-ck')) it.insertAdjacentHTML('afterbegin','<span class="lyp-ck" aria-hidden="true"><i data-lucide="check"></i></span>');
    let b=row.querySelector('.lyl-btn'); if(!b&&!it.classList.contains('is-off')){ row.insertAdjacentHTML('beforeend',`<button type="button" class="lyl-btn press" data-lyl="${k}" data-testid="lyt-loop-${k}" aria-label="Replay this part on a loop" title="Replay this part"><i data-lucide="repeat-1"></i></button>`); b=row.querySelector('.lyl-btn'); }
    if(b) b.classList.toggle('on',LYL.on&&LYL.ks.includes(k)); });
  const x=pn.querySelector('.lyt-hd .lyt-x'); if(synced&&x&&!pn.querySelector('.lyp-tg')) x.insertAdjacentHTML('beforebegin','<button type="button" class="lyp-tg press" data-lyp-tg data-testid="lyt-select-toggle" aria-label="Pick parts to replay together" title="Pick parts to replay together"><i data-lucide="list-checks"></i></button>');
  const tg=pn.querySelector('.lyp-tg'); if(tg){ tg.classList.toggle('on',LYP.on); tg.setAttribute('aria-pressed',String(LYP.on)); }
  let ft=pn.querySelector('.lyp-ft'); if(LYP.on){ if(!ft){ pn.insertAdjacentHTML('beforeend','<div class="lyp-ft" data-testid="lyt-select-bar"><span class="lyp-n" data-testid="lyt-select-count"></span><button type="button" class="lyp-cancel press" data-lyp-cancel data-testid="lyt-select-cancel">Cancel</button><button type="button" class="lyp-go press" data-lyp-go data-testid="lyt-loop-selected"><i data-lucide="repeat"></i>Replay together</button></div>'); ft=pn.querySelector('.lyp-ft'); }
    const n=LYP.sel.size; ft.querySelector('.lyp-n').textContent=n?`${n} part${n!==1?'s':''} picked`:'Tap parts to pick them'; ft.querySelector('.lyp-go').disabled=n<1; } else if(ft) ft.remove();
  if(LYL.on&&!pn.querySelector('.lyl-now')){ const hd=pn.querySelector('.lyt-hd'); hd&&hd.insertAdjacentHTML('afterend',`<div class="lyl-now" data-testid="lyt-replay-now"><i data-lucide="repeat-1"></i><span class="clamp-1">Replaying ${esc(LYL.label)}</span><button type="button" data-act="lyl-stop" class="press" data-testid="lyt-replay-stop">Stop</button></div>`); } else if(!LYL.on){ const nw=pn.querySelector('.lyl-now'); if(nw) nw.remove(); }
  icons(); }
const _lysmOpenL=lysmOpen; lysmOpen=function(){ LYP.on=false; LYP.sel.clear(); const r=_lysmOpenL.apply(this,arguments); try{ lylDeco(); }catch(e){} return r; };
const _lysmPaintL=lysmPaint; lysmPaint=function(){ const r=_lysmPaintL.apply(this,arguments); try{ lylDeco(); }catch(e){} return r; };
window.addEventListener('click',e=>{ const t=e.target; if(!t||!t.closest) return;
  if(t.closest('[data-act="lyl-stop"]')){ e.preventDefault(); e.stopImmediatePropagation(); lylStop(); return; }
  if(!t.closest('#lyt')) return; const stop=()=>{ e.preventDefault(); e.stopImmediatePropagation(); };
  const lb=t.closest('[data-lyl]'); if(lb){ stop(); const k=+lb.dataset.lyl; if(LYL.on&&LYL.ks.length===1&&LYL.ks[0]===k){ lylStop(); return; } lylStart([k]); toast('Replaying '+(LYL.label||'this part'),'It starts over when the part ends'); setTimeout(lysmClose,320); return; }
  if(t.closest('[data-lyp-tg]')){ stop(); LYP.on=!LYP.on; if(!LYP.on) LYP.sel.clear(); else if(LYL.on) LYL.ks.forEach(k=>LYP.sel.add(k)); lylDeco(); return; }
  if(t.closest('[data-lyp-cancel]')){ stop(); LYP.on=false; LYP.sel.clear(); lylDeco(); return; }
  if(t.closest('[data-lyp-go]')){ stop(); if(!LYP.sel.size) return; const ks=[...LYP.sel]; LYP.on=false; LYP.sel.clear(); lylStart(ks); toast('Replaying '+ks.length+' part'+(ks.length!==1?'s':'')+' together'); setTimeout(lysmClose,320); return; }
  if(LYP.on){ const it=t.closest('.lyt-it[data-lyt-go]'); if(it){ stop(); if(it.classList.contains('is-off')) return; const k=+it.dataset.lytGo; LYP.sel.has(k)?LYP.sel.delete(k):LYP.sel.add(k); lylDeco(); } }
},true);
