/* ---------- P9zzzte: player backgrounds, Lyric Show (live + save as video), smooth karaoke fill ---------- */
const NPBX_K='treesh_np_bg', NPBX_SW=['#2a1650','#0f2a3d','#3b0d24','#0d2b1d','#33240b','#111114','#4b1fa0','#a0123f'];
state.npbx=Object.assign({m:'',c:'#2a1650'},LS.get(NPBX_K,{})||{});
const NPBX_M=[['','Original','image'],['grad','Moving gradient','blend'],['blur','Blurred art','aperture'],['wave','Music waves','audio-lines'],['solid','Solid colour','palette']];
function npbxSave(){ LS.set(NPBX_K,state.npbx); }
function lshCols(){ const p=state.palette; return [rgb(p&&p[0],1),p&&p[1]?rgb(p[1],1):'rgba(34,211,238,1)',p&&p[2]?rgb(p[2],1):'rgba(255,45,120,1)']; }

/* music levels: the real analyser when it's running, a soft pulse otherwise */
let _lshBytes=null;
function lshLv(){ let a=0,b=0,c=0;
  try{ if(typeof ensureVizAudio==='function'&&audio&&!audio.paused) ensureVizAudio(); if(typeof _vizAnalyser!=='undefined'&&_vizAnalyser){ const n=_vizAnalyser.frequencyBinCount; if(!_lshBytes||_lshBytes.length!==n) _lshBytes=new Uint8Array(n); _vizAnalyser.getByteFrequencyData(_lshBytes); const d=_lshBytes, avg=(s,e)=>{ let t=0; for(let i=s;i<e;i++) t+=d[i]; return t/Math.max(1,e-s)/255; }; a=avg(1,Math.max(2,n*.06|0)); b=avg(n*.06|0,n*.25|0); c=avg(n*.25|0,n*.6|0); } }catch(e){}
  if(a+b+c<.01&&audio&&!audio.paused){ const t=performance.now()/1000; a=.45+.3*Math.abs(Math.sin(t*3.1)); b=.35+.25*Math.abs(Math.sin(t*2.3+1)); c=.25+.2*Math.abs(Math.sin(t*4.7+2)); } return [a,b,c]; }
function lshWaves(x,W,H,t,cols,lv){ x.fillStyle='#07060b'; x.fillRect(0,0,W,H);
  for(let k=0;k<3;k++){ const amp=H*.07*(.35+lv[k]*1.6), base=H*(.52+k*.12), f=(1.4+k*.6)/W*Math.PI*2, ph=t*(.9+k*.45)+k*1.7;
    const g=x.createLinearGradient(0,base-amp,0,H); g.addColorStop(0,cols[k]); g.addColorStop(1,'rgba(0,0,0,0)'); x.globalAlpha=.5; x.fillStyle=g; x.beginPath(); x.moveTo(0,H);
    for(let px=0;px<=W;px+=Math.max(4,W/120)) x.lineTo(px,base+Math.sin(px*f+ph)*amp+Math.sin(px*f*2.3-ph*1.3)*amp*.35); x.lineTo(W,H); x.closePath(); x.fill(); }
  x.globalAlpha=1; }

/* player background layer */
let _npbxRaf=0;
function npbxWaveStop(){ cancelAnimationFrame(_npbxRaf); _npbxRaf=0; }
function npbxWaveStart(cv){ if(_npbxRaf||!cv) return; const x=cv.getContext('2d');
  const f=()=>{ if(!cv.isConnected){ _npbxRaf=0; return; } _npbxRaf=requestAnimationFrame(f); const d=Math.min(1.5,devicePixelRatio||1), W=cv.clientWidth*d|0, H=cv.clientHeight*d|0; if(!W||!H) return; if(cv.width!==W||cv.height!==H){ cv.width=W; cv.height=H; } lshWaves(x,W,H,performance.now()/1000,lshCols(),lshLv()); };
  _npbxRaf=requestAnimationFrame(f); }
function npbxApply(){ const r=document.querySelector('[data-np-root]'); if(!r) return; const bg=r.querySelector('.np-bg'), m=state.npbx.m; let L=r.querySelector('.npbx');
  if(!m||!bg){ if(L) L.remove(); r.classList.remove('npbx-on'); npbxWaveStop(); return; }
  if(!L||L.parentElement!==bg){ if(L) L.remove(); L=document.createElement('div'); L.className='npbx'; L.setAttribute('data-testid','np-bg-layer'); L.setAttribute('aria-hidden','true'); bg.appendChild(L); }
  const s=curSong(); L.dataset.m=m; L.style.setProperty('--npbx-c',state.npbx.c); L.style.setProperty('--npbx-img',s&&s.coverArt?`url("${String(s.coverArt).replace(/"/g,'%22')}")`:'none');
  if(L._m!==m){ L._m=m; L.innerHTML=m==='blur'?'<i class="npbx-art"></i><i class="npbx-grain"></i>':m==='grad'?'<i class="npbx-g1"></i><i class="npbx-g2"></i><i class="npbx-g3"></i><i class="npbx-grain"></i>':m==='wave'?'<canvas class="npbx-cv"></canvas>':'<i class="npbx-grain"></i>'; }
  r.classList.add('npbx-on'); if(m==='wave') npbxWaveStart(L.querySelector('canvas')); else npbxWaveStop(); }
{ const _r=renderNP; renderNP=function(){ const o=_r.apply(this,arguments); try{ npbxApply(); }catch(e){} return o; }; }

/* Player style sheet: Background section + Lyric Show entry */
function npbxSecHtml(){ const s=curSong(), m=state.npbx.m, im=s&&s.coverArt?`url(&quot;${esc(s.coverArt)}&quot;)`:'none';
  return `<div class="nps-pp" data-testid="np-style-background" style="--npbx-c:${esc(state.npbx.c)};--npbx-img:${im}"><p class="nps-pp-h"><i data-lucide="image"></i>Background</p><div class="npbx-tiles no-scrollbar">${NPBX_M.map(([k,l])=>`<button type="button" data-npbx="${k}" data-testid="np-bg-${k||'original'}" aria-pressed="${m===k}" class="npbx-tile press${m===k?' on':''}"><span class="npbx-pv" data-m="${k}"><i></i><i></i></span><b>${l}</b></button>`).join('')}</div>
  ${m==='solid'?`<div class="npbx-cols" data-testid="np-bg-colors">${NPBX_SW.map(c=>`<button type="button" data-npbx-c="${c}" class="npbx-sw press${state.npbx.c===c?' on':''}" style="--c:${c}" aria-label="Colour ${c}" data-testid="np-bg-swatch-${c.slice(1)}"></button>`).join('')}<label class="npbx-pick press" title="Any colour"><input type="color" value="${esc(state.npbx.c)}" data-npbx-in data-testid="np-bg-color" aria-label="Pick any colour"><i data-lucide="pipette"></i></label></div>`:''}</div>`; }
function lshEntryHtml(tid){ tid=tid||'nps'; return `<div class="lsh-anim" data-testid="${tid}-animated"><p class="lsh-anim-h"><span>Animated</span><small>Lyric Show \u00b7 full screen, save as video</small></p><div class="lsh-anim-row no-scrollbar">${LSH_ST.map(([k,l,ic,d])=>`<button type="button" data-act="lsh-open" data-lsh-theme="${k}" data-testid="${tid}-lyric-show-${k}" title="${esc(d)}" class="lsh-at press${LSH.style===k?' on':''}"><span class="lsh-at-pv" data-k="${k}"><i></i><i></i><i></i></span><b>${l}</b></button>`).join('')}</div><button type="button" data-act="lsh-open" data-testid="${tid==='nps'?'nps-lyric-show':tid+'-lyric-show'}" class="lsh-entry press"><span class="lsh-entry-ic"><i data-lucide="clapperboard"></i></span><span class="min-w-0 flex-1 text-left"><b>Start Lyric Show</b><small>${esc((LSH_ST.find(x=>x[0]===LSH.style)||LSH_ST[0])[1])} \u00b7 tap a look above to switch</small></span><i data-lucide="chevron-right"></i></button></div>`; }
{ const _h=npsHtml; npsHtml=function(){ let h=_h.apply(this,arguments); const k='<div class="nps-pp nps-lyt" id="nps-lyt-sec"', j=h.indexOf(k);
  if(j>=0){ const p=h.indexOf('</p>',j); h=h.slice(0,j)+npbxSecHtml()+h.slice(j,p+4)+lshEntryHtml('nps')+h.slice(p+4); }
  else { const i=h.lastIndexOf('</div></div>'); if(i>=0) h=h.slice(0,i)+npbxSecHtml()+(curSong()?`<div class="nps-pp" data-testid="np-style-lyrics-show"><p class="nps-pp-h"><i data-lucide="mic-vocal"></i>Lyrics</p>${lshEntryHtml('nps')}</div>`:'')+h.slice(i); }
  return h; }; }
document.addEventListener('click',e=>{ const t=e.target.closest&&e.target.closest('[data-npbx],[data-npbx-c]'); if(!t) return; e.preventDefault(); e.stopImmediatePropagation();
  if(t.dataset.npbxC){ state.npbx.c=t.dataset.npbxC; } else state.npbx.m=t.dataset.npbx; npbxSave(); npbxApply(); try{ npsSync(); }catch(x){} },true);
document.addEventListener('input',e=>{ const i=e.target.closest&&e.target.closest('[data-npbx-in]'); if(!i) return; state.npbx.c=i.value; npbxSave(); npbxApply(); const sec=i.closest('[data-testid="np-style-background"]'); if(sec) sec.style.setProperty('--npbx-c',i.value); sec&&sec.querySelectorAll('.npbx-sw').forEach(b=>b.classList.remove('on')); },true);
document.addEventListener('change',e=>{ if(e.target.closest&&e.target.closest('[data-npbx-in]')) try{ npsSync(); }catch(x){} },true);

/* ---------- Lyric Show: animated full-screen lyrics built around the artists' photos ---------- */
const LSH_K='treesh_lsh', LSH_ST=[['spotlight','Spotlight','spotlight','The singer\u2019s photo fills the screen, words rise in as they\u2019re sung'],['poster','Poster','type','Giant words slam in, the hottest word is filled with the artist\u2019s photo'],['orbit','Orbit','orbit','The lyric circles the artist\u2019s photo, which pulses with the beat'],['tunnel','Warp','rocket','Lines fly at you out of a star tunnel'],['kinetic','Kinetic','zap','Each word pops in on the beat'],['glitch','Glitch','scan-line','RGB-split lyrics that glitch on every word over a duotone photo']], LSH_BG=[['grad','Gradient'],['blur','Blurred art'],['wave','Waves'],['solid','Solid']];
const LSH=Object.assign({on:false,style:'spotlight',bg:'grad',c:'#2a1650'},LS.get(LSH_K,{})||{}); if(!LSH_ST.some(x=>x[0]===LSH.style)) LSH.style='spotlight';
function lshSave(){ LS.set(LSH_K,{style:LSH.style,bg:LSH.bg,c:LSH.c}); }
let _lshFF='';
function lshFont(px,w){ if(!_lshFF){ const e=document.querySelector('.font-display'); _lshFF=e?getComputedStyle(e).fontFamily:'system-ui, sans-serif'; } return `${w||800} ${Math.max(1,Math.round(px))}px ${_lshFF}`; }
const lshE=k=>1-Math.pow(1-Math.max(0,Math.min(1,k)),3), lshC=k=>Math.max(0,Math.min(1,k)), lshBack=k=>{ k=lshC(k); const c=1.7; return 1+(c+1)*Math.pow(k-1,3)+c*Math.pow(k-1,2); };
function lshLines(s){ let L=((s&&s.lyrics)||[]).filter(l=>!l.secOnly&&l.text&&String(l.text).trim());
  if(L.length&&!L.some(l=>typeof l.t==='number'&&l.t>0)){ const d=state.duration||(audio&&audio.duration)||180; L=L.map((l,i)=>Object.assign({},l,{t:i*d/L.length,words:null})); } return L; }
function lshIdx(L,t){ let i=-1; for(let k=0;k<L.length;k++){ if((L[k].t||0)<=t+.05) i=k; else break; } return i; }
function lshCT(L,i){ const key=LSH.sid+':'+i; if(LSH._ctk===key) return LSH._ct; LSH._ctk=key; LSH._ct=_karComputeCharTimes(L,i,[...(L[i].text||'')].length); return LSH._ct; }
function lshWords(L,i){ const cur=L[i], ct=lshCT(L,i), out=[]; let idx=0; String(cur.text).split(/(\s+)/).forEach(tok=>{ if(tok&&!/^\s+$/.test(tok)) out.push({w:tok,t:ct[idx]!=null?ct[idx]:cur.t}); idx+=[...tok].length; }); return out; }
function lshWrap(x,txt,max){ const W=String(txt).split(/\s+/).filter(Boolean), R=[]; let cur=''; W.forEach(w=>{ const n=cur?cur+' '+w:w; if(cur&&x.measureText(n).width>max){ R.push(cur); cur=w; } else cur=n; }); if(cur) R.push(cur); return R; }
function lshLite(c){ const m=String(c).match(/[\d.]+/g)||[147,40,255]; const f=v=>Math.round(+v+(255-v)*.55); return `rgb(${f(m[0])},${f(m[1])},${f(m[2])})`; }
function lshA(c,a){ const m=String(c).match(/[\d.]+/g)||[147,40,255]; return `rgba(${m[0]},${m[1]},${m[2]},${a})`; }
function lshGrain(){ if(LSH._gr) return LSH._gr; const c=document.createElement('canvas'); c.width=c.height=128; const x=c.getContext('2d'), d=x.createImageData(128,128); for(let i=0;i<d.data.length;i+=4){ const v=Math.random()*255|0; d.data[i]=d.data[i+1]=d.data[i+2]=v; d.data[i+3]=40; } x.putImageData(d,0,0); LSH._gr=c; return c; }
/* images (cover + artist photos), loaded CORS-clean when the host allows it so they can go into a saved video */
const LSH_IMG={};
function lshImg(url,size){ if(!url) return null; const k=url+'|'+(size||720); const o=LSH_IMG[k]; if(o) return o.c?o:null; LSH_IMG[k]={c:null};
  const go=cors=>{ const im=new Image(); if(cors) im.crossOrigin='anonymous'; im.onload=()=>{ const S=size||720, r=Math.min(1,S/Math.max(im.naturalWidth,im.naturalHeight)), c=document.createElement('canvas'); c.width=Math.max(1,im.naturalWidth*r|0); c.height=Math.max(1,im.naturalHeight*r|0); c.getContext('2d').drawImage(im,0,0,c.width,c.height); LSH_IMG[k]={c,tainted:!cors}; }; im.onerror=()=>{ if(cors) go(false); }; im.src=url; }; go(true); return null; }
function lshOk(o,rec){ return !!(o&&o.c&&!(rec&&o.tainted)); }
function lshCover(x,c,X,Y,W,H,z,px,py){ const r=Math.max(W/c.width,H/c.height)*(z||1), w=c.width*r, h=c.height*r; x.drawImage(c,X+(W-w)/2+(px||0)*W,Y+(H-h)/2+(py||0)*H,w,h); }
function lshPhotos(s){ if(LSH._ps===s.id) return LSH._pl; LSH._ps=s.id; let A=[]; try{ A=lyhNames(s).filter(a=>a.image); }catch(e){} LSH._pl=A; return A; }
function lshSinger(s,L,i){ const A=lshPhotos(s); if(!A.length) return {name:s.artist,url:s.coverArt};
  let nm=''; try{ const sec=L[i]&&L[i].sec, inf=sec?parseSection(sec,s):null; nm=inf&&inf.artists&&inf.artists[0]&&inf.artists[0].name||''; }catch(e){}
  const k=nm&&typeof lyNk==='function'?lyNk(nm):String(nm).toLowerCase(); const a=A.find(a=>(typeof lyNk==='function'?lyNk(a.name):a.name.toLowerCase())===k)||A[0]; return {name:a.name,url:a.image}; }
function lshPhotoBg(x,W,H,t,s,L,i,rec,tint){ const sg=lshSinger(s,L,i), o=lshImg(sg.url,900)||null, cv=lshImg(s.coverArt,900);
  const im=lshOk(o,rec)?o.c:lshOk(cv,rec)?cv.c:null; if(LSH._pi!==im){ LSH._pp=LSH._pi; LSH._pi=im; LSH._pt=t; } const k=lshE((t-(LSH._pt||0))/.9), z=1.08+.06*Math.sin(t*.09);
  x.fillStyle='#050408'; x.fillRect(0,0,W,H);
  if(LSH._pp&&k<1){ x.globalAlpha=1-k; lshCover(x,LSH._pp,0,0,W,H,z,Math.sin(t*.05)*.03,0); }
  if(im){ x.globalAlpha=k; lshCover(x,im,0,0,W,H,z+.04*k,Math.sin(t*.05)*.03,Math.cos(t*.04)*.02); }
  x.globalAlpha=1; if(tint){ x.globalCompositeOperation='color'; x.fillStyle=lshA(LSH.cols[0],.55); x.fillRect(0,0,W,H); x.globalCompositeOperation='source-over'; }
  return sg; }
function lshBg(x,W,H,t,rec){ const m=LSH.bg, cols=LSH.cols;
  if(m==='wave'){ lshWaves(x,W,H,t,cols,LSH.lv||[0,0,0]); }
  else if(m==='solid'){ x.fillStyle=LSH.c; x.fillRect(0,0,W,H); const g=x.createRadialGradient(W/2,H*.4,0,W/2,H/2,Math.max(W,H)*.75); g.addColorStop(0,'rgba(255,255,255,.08)'); g.addColorStop(1,'rgba(0,0,0,.45)'); x.fillStyle=g; x.fillRect(0,0,W,H); }
  else if(m==='blur'&&lshOk(LSH.art,rec)){ x.fillStyle='#000'; x.fillRect(0,0,W,H); x.imageSmoothingEnabled=true; const S=Math.max(W,H)*(1.25+.06*Math.sin(t*.25)); x.globalAlpha=.9; x.drawImage(LSH.art.c,(W-S)/2+Math.sin(t*.13)*W*.04,(H-S)/2+Math.cos(t*.11)*H*.04,S,S); x.globalAlpha=1; x.fillStyle='rgba(0,0,0,.42)'; x.fillRect(0,0,W,H); }
  else { x.fillStyle='#08070c'; x.fillRect(0,0,W,H); x.globalCompositeOperation='lighter'; const R=Math.max(W,H)*.62;
    cols.forEach((c,i)=>{ const cx=W*(.5+.34*Math.sin(t*.17+i*2.1)), cy=H*(.5+.32*Math.cos(t*.13+i*1.7)), g=x.createRadialGradient(cx,cy,0,cx,cy,R); g.addColorStop(0,lshA(c,.55)); g.addColorStop(1,'rgba(0,0,0,0)'); x.fillStyle=g; x.fillRect(0,0,W,H); }); x.globalCompositeOperation='source-over'; } }
function lshGrainOver(x,W,H,a){ x.globalAlpha=a||.07; x.fillStyle=x.createPattern(lshGrain(),'repeat'); x.save(); x.translate(Math.random()*128|0,Math.random()*128|0); x.fillRect(-128,-128,W+256,H+256); x.restore(); x.globalAlpha=1; }
function lshFitRow(x,txt,max,w){ x.font=lshFont(100,w); const m=x.measureText(txt).width||1; return Math.min(100*max/m, 1e4); }
const LSH_DRAW={
  spotlight(x,W,H,t,L,i,s,rec){ const sg=lshPhotoBg(x,W,H,t,s,L,i,rec,true); const g=x.createLinearGradient(0,H*.25,0,H); g.addColorStop(0,'rgba(0,0,0,0)'); g.addColorStop(1,'rgba(0,0,0,.88)'); x.fillStyle=g; x.fillRect(0,0,W,H); const g2=x.createLinearGradient(0,0,W*.7,0); g2.addColorStop(0,'rgba(0,0,0,.55)'); g2.addColorStop(1,'rgba(0,0,0,0)'); x.fillStyle=g2; x.fillRect(0,0,W,H);
    lshGrainOver(x,W,H,.06); const cur=L[i]; if(!cur) return; const fs=Math.min(W*.085,H*.075), X=W*.07, ws=lshWords(L,i); x.font=lshFont(fs,900); x.textBaseline='alphabetic'; x.textAlign='left';
    const sp=x.measureText(' ').width, rows=[[]]; let rw=0; ws.forEach(o=>{ o.wd=x.measureText(o.w).width; if(rw&&rw+sp+o.wd>W*.84){ rows.push([]); rw=0; } rows[rows.length-1].push(o); rw+=(rw?sp:0)+o.wd; });
    const lh=fs*1.05, yb=H*.8-(rows.length-1)*lh; const lk=lshE((t-cur.t)/.6);
    x.globalAlpha=lk; x.font=lshFont(fs*.26,800); x.fillStyle=lshLite(LSH.cols[1]); x.fillText(('ON THE MIC \u00b7 '+sg.name).toUpperCase(),X,yb-fs*1.15); x.fillRect(X,yb-fs*1.05,fs*1.4*lk,Math.max(2,fs*.05)); x.globalAlpha=1; x.font=lshFont(fs,900);
    rows.forEach((r,j)=>{ let px=X; r.forEach(o=>{ const k=lshE((t-o.t+.05)/.42); if(k<=0){ px+=o.wd+sp; return; } x.save(); x.beginPath(); x.rect(px-fs*.1,yb+j*lh-fs*1.1,o.wd+fs*.2,fs*1.4); x.clip(); x.globalAlpha=.25+.75*k; x.fillStyle=k>0?'#fff':'rgba(255,255,255,.25)'; x.fillText(o.w,px,yb+j*lh+(1-k)*fs*.9); x.restore(); px+=o.wd+sp; }); });
    const nx=L[i+1]; if(nx){ x.globalAlpha=.45; x.font=lshFont(fs*.34,700); x.fillStyle='#fff'; x.fillText(lshWrap(x,nx.text,W*.84)[0]||'',X,H*.8+fs*.75); x.globalAlpha=1; } },
  poster(x,W,H,t,L,i,s,rec){ lshBg(x,W,H,t,rec); lshGrainOver(x,W,H); const cur=L[i]; if(!cur) return; const ws=lshWords(L,i), on=ws.filter(o=>t>=o.t-.02); if(!on.length) return;
    const sg=lshSinger(s,L,i), o=lshImg(sg.url,900), ph=lshOk(o,rec)?o.c:null, rows=[]; on.forEach(o=>{ const l=rows[rows.length-1]; if(l&&l.w.length+o.w.length<=9&&l.n<2){ l.w+=' '+o.w; l.n++; l.t=o.t; } else rows.push({w:o.w,n:1,t:o.t,t0:o.t}); });
    const vis=rows.slice(-5), sizes=vis.map(r=>Math.min(lshFitRow(x,r.w.toUpperCase(),W*.88,900),H*.24)), tot=sizes.reduce((a,b)=>a+b*.86,0), sc=Math.min(1,H*.7/tot); let y=(H*.9-tot*sc)/2;
    vis.forEach((r,j)=>{ const fs=sizes[j]*sc, k=lshBack((t-r.t0)/.38), dir=(rows.length-vis.length+j)%2?1:-1, last=j===vis.length-1; y+=fs*.86; x.save(); x.font=lshFont(fs,900); x.textAlign='center'; x.textBaseline='alphabetic'; x.translate(W/2+(1-k)*dir*W*.6,y); x.rotate((1-k)*dir*-.08);
      if(last&&ph){ const pt=x.createPattern(ph,'no-repeat'); if(pt&&pt.setTransform){ const tw=x.measureText(r.w.toUpperCase()).width, r2=Math.max(tw/ph.width,fs/ph.height)*1.15; pt.setTransform(new DOMMatrix([r2,0,0,r2,-ph.width*r2/2,-fs*.9-(ph.height*r2-fs)/2])); x.fillStyle=pt; } else x.fillStyle='#fff'; x.fillText(r.w.toUpperCase(),0,0); x.lineWidth=Math.max(1,fs*.02); x.strokeStyle='rgba(255,255,255,.85)'; x.strokeText(r.w.toUpperCase(),0,0); }
      else if(j%2){ x.lineWidth=Math.max(1.5,fs*.035); x.strokeStyle=lshLite(LSH.cols[j%3]); x.strokeText(r.w.toUpperCase(),0,0); }
      else { x.fillStyle=last?lshLite(LSH.cols[1]):'#fff'; x.fillText(r.w.toUpperCase(),0,0); } x.restore(); }); },
  orbit(x,W,H,t,L,i,s,rec){ lshBg(x,W,H,t,rec); lshGrainOver(x,W,H); const lv=LSH.lv||lshLv(), M=Math.min(W,H), R0=M*.2*(1+lv[0]*.12), cx=W/2, cy=H*.46, sg=lshSinger(s,L,i), o=lshImg(sg.url,600), ph=lshOk(o,rec)?o.c:(lshOk(LSH.art,rec)?LSH.art.c:null);
    for(let k=3;k>=1;k--){ x.beginPath(); x.arc(cx,cy,R0*(1+k*.16+lv[1]*.1*k),0,Math.PI*2); x.strokeStyle=lshA(LSH.cols[k%3],.16+.1*lv[k-1]); x.lineWidth=M*.004; x.stroke(); }
    x.save(); x.shadowColor=LSH.cols[0]; x.shadowBlur=M*.06*(.5+lv[0]); x.beginPath(); x.arc(cx,cy,R0,0,Math.PI*2); x.fillStyle='#111'; x.fill(); x.restore(); if(ph){ x.save(); x.beginPath(); x.arc(cx,cy,R0,0,Math.PI*2); x.clip(); lshCover(x,ph,cx-R0,cy-R0,R0*2,R0*2,1.05); x.restore(); }
    const cur=L[i]; if(cur){ const ct=lshCT(L,i), ch=[...cur.text], rr=R0*1.42, fs=Math.min(M*.055,(2*Math.PI*rr*.92)/Math.max(8,ch.length)*1.6); x.font=lshFont(fs,800); x.textAlign='center'; x.textBaseline='middle';
      const tw=ch.reduce((a,c)=>a+x.measureText(c).width,0), span=Math.min(Math.PI*1.9,tw/rr); let a=-Math.PI/2-span/2+t*.12; const ap=lshE((t-cur.t)/.5);
      ch.forEach((c,n)=>{ const cw=x.measureText(c).width, an=a+cw/2/rr, lit=t>=ct[n]; x.save(); x.translate(cx+Math.cos(an)*rr,cy+Math.sin(an)*rr); x.rotate(an+Math.PI/2); x.globalAlpha=ap*(lit?1:.32); if(lit){ x.shadowColor=LSH.cols[1]; x.shadowBlur=fs*.5; } x.fillStyle='#fff'; x.fillText(c,0,0); x.restore(); a+=cw/rr; });
      x.globalAlpha=1; x.font=lshFont(M*.026,800); x.textAlign='center'; x.shadowColor='rgba(0,0,0,.8)'; x.shadowBlur=M*.02; x.fillStyle='#fff'; x.fillText(sg.name.toUpperCase(),cx,cy+R0*.78); x.shadowBlur=0; } },
  tunnel(x,W,H,t,L,i,s,rec){ if(LSH.bg==='photo') lshBg(x,W,H,t,rec); else { x.fillStyle='#030207'; x.fillRect(0,0,W,H); } const cx=W/2, cy=H/2, M=Math.max(W,H), lv=LSH.lv||lshLv();
    if(!LSH._st){ LSH._st=[...Array(220)].map(()=>({a:Math.random()*Math.PI*2,z:Math.random(),s:.4+Math.random()})); } const sp=.004+lv[0]*.012;
    LSH._st.forEach(p=>{ p.z-=sp*p.s; if(p.z<=.02){ p.z=1; p.a=Math.random()*Math.PI*2; } const r=(1-p.z)*(1-p.z)*M*.75, r2=Math.max(0,(1-p.z-sp*6)*(1-p.z-sp*6))*M*.75; x.strokeStyle=`rgba(255,255,255,${(1-p.z)*.8})`; x.lineWidth=Math.max(1,(1-p.z)*3); x.beginPath(); x.moveTo(cx+Math.cos(p.a)*r2,cy+Math.sin(p.a)*r2); x.lineTo(cx+Math.cos(p.a)*r,cy+Math.sin(p.a)*r); x.stroke(); });
    const g=x.createRadialGradient(cx,cy,0,cx,cy,M*.35); g.addColorStop(0,lshA(LSH.cols[0],.45+lv[1]*.3)); g.addColorStop(1,'rgba(0,0,0,0)'); x.fillStyle=g; x.fillRect(0,0,W,H);
    const fs=Math.min(W*.08,H*.08); x.textAlign='center'; x.textBaseline='middle';
    for(let k=Math.max(0,i-1);k<Math.min(L.length,i+4);k++){ const l=L[k], nt=L[k+1]?L[k+1].t:l.t+4; let z; if(k>i) z=lshC((l.t-t)/5); else if(k===i) z=0; else z=-lshC((t-nt)/.7);
      const sc=z>=0?1/(1+z*6):1+(-z)*4, al=z>=0?(k===i?1:.55*(1-z)):1+z; if(al<=.01) continue; const tw=k===i?lshE((t-l.t)/.45):1, scale=k===i?(1/(1+(1-tw)*1.2)):sc;
      x.save(); x.globalAlpha=Math.max(0,Math.min(1,al)); x.translate(cx,cy); x.scale(scale,scale); x.font=lshFont(fs,900); const R=lshWrap(x,l.text,W*.8), lh=fs*1.12; R.forEach((r,j)=>{ if(k===i){ x.shadowColor=LSH.cols[1]; x.shadowBlur=fs*.6; } x.fillStyle=k===i?'#fff':lshLite(LSH.cols[2]); x.fillText(r,0,(j-(R.length-1)/2)*lh); x.shadowBlur=0; }); x.restore(); } },
  kinetic(x,W,H,t,L,i,s,rec){ lshBg(x,W,H,t,rec); lshGrainOver(x,W,H); const cur=L[i]; if(!cur) return; const fs=Math.min(W*.1,H*.1), words=lshWords(L,i);
    x.font=lshFont(fs,900); x.textBaseline='middle'; x.textAlign='left'; const sp=x.measureText(' ').width, rows=[[]]; let rw=0; words.forEach(o=>{ o.wd=x.measureText(o.w).width; if(rw&&rw+sp+o.wd>W*.86){ rows.push([]); rw=0; } rows[rows.length-1].push(o); rw+=(rw?sp:0)+o.wd; });
    const lh=fs*1.12, y0=H*.47-(rows.length-1)*lh/2, big=words.reduce((a,o)=>o.w.length>a.w.length?o:a,words[0]||{w:''});
    rows.forEach((r,j)=>{ const tw=r.reduce((a,o)=>a+o.wd,0)+sp*(r.length-1); let px=(W-tw)/2; r.forEach((o,n)=>{ const k=lshE((t-o.t)/.28); if(k>0){ x.save(); x.globalAlpha=k; const cx=px+o.wd/2, cy=y0+j*lh+(1-k)*fs*.5; x.translate(cx,cy); x.rotate((1-k)*((n%2)?.12:-.12)); x.scale(1.5-.5*k,1.5-.5*k); x.shadowColor=LSH.cols[(j+n)%3]; x.shadowBlur=fs*.4; x.fillStyle=o===big?lshLite(LSH.cols[1]):'#fff'; x.fillText(o.w,-o.wd/2,0); x.restore(); } px+=o.wd+sp; }); }); },
  glitch(x,W,H,t,L,i,s,rec){ lshPhotoBg(x,W,H,t,s,L,i,rec,true); x.fillStyle='rgba(4,2,10,.62)'; x.fillRect(0,0,W,H); x.fillStyle='rgba(255,255,255,.035)'; for(let y=(t*40%4)|0;y<H;y+=4) x.fillRect(0,y,W,1);
    const cur=L[i]; if(!cur) return; const ws=lshWords(L,i); let last=-1; ws.forEach((o,n)=>{ if(t>=o.t) last=n; }); if(LSH._gw!==i+':'+last){ LSH._gw=i+':'+last; LSH._gt=t; } const g=Math.max(0,1-(t-(LSH._gt||0))/.35), fs=Math.min(W*.085,H*.085);
    x.font=lshFont(fs,900); x.textAlign='center'; x.textBaseline='middle'; const txt=ws.slice(0,last+1).map(o=>o.w).join(' ')||'', R=lshWrap(x,txt.toUpperCase(),W*.86), lh=fs*1.1, y0=H*.47-(R.length-1)*lh/2;
    R.forEach((r,j)=>{ const y=y0+j*lh, off=fs*.08*g+fs*.012, jit=g>0?(Math.random()-.5)*fs*.25*g:0; x.globalCompositeOperation='lighter'; x.fillStyle='rgba(255,0,80,.85)'; x.fillText(r,W/2-off+jit,y); x.fillStyle='rgba(0,220,255,.85)'; x.fillText(r,W/2+off-jit,y); x.globalCompositeOperation='source-over'; x.fillStyle='#fff'; x.fillText(r,W/2,y);
      if(g>.2){ const sy=y-fs*.5+Math.random()*fs, sh=fs*(.08+Math.random()*.15); x.save(); x.beginPath(); x.rect(0,sy,W,sh); x.clip(); x.fillStyle='#0a0612'; x.fillRect(0,sy,W,sh); x.fillStyle='#fff'; x.fillText(r,W/2+(Math.random()-.5)*fs*.8*g,y); x.restore(); } });
    lshGrainOver(x,W,H,.08); }
};
function lshDraw(x,W,H,t,rec){ const s=curSong(), L=LSH.L||[], i=lshIdx(L,t); if(!s) return;
  if(i<0){ lshBg(x,W,H,t,rec); x.globalAlpha=lshE((t+.3)/.8); const fs=Math.min(W*.08,H*.08); x.font=lshFont(fs); x.textAlign='center'; x.textBaseline='middle'; lshWrap(x,s.title,W*.84).forEach((r,j)=>{ x.fillStyle='#fff'; x.fillText(r,W/2,H*.44+j*fs*1.1); }); x.font=lshFont(fs*.32,700); x.fillStyle='rgba(255,255,255,.7)'; x.fillText(s.artist,W/2,H*.44-fs*.95); x.globalAlpha=1; }
  else { x.save(); (LSH_DRAW[LSH.style]||LSH_DRAW.spotlight)(x,W,H,t,L,i,s,rec); x.restore(); }
  if(!rec) return; const fs=Math.max(12,Math.min(W,H)*.026); x.textAlign='left'; x.textBaseline='alphabetic'; x.globalAlpha=.75; x.font=lshFont(fs,700); x.fillStyle='#fff'; x.fillText(s.title+'  \u00b7  '+s.artist,W*.05,H-fs*2.2); x.globalAlpha=.45; x.font=lshFont(fs*.8,800); x.fillText('TREESH \u00b7 LYRIC SHOW',W*.05,H-fs*.9); x.globalAlpha=1; }
function lshPrep(s){ LSH.sid=s.id; LSH.L=lshLines(s); LSH.cols=lshCols(); LSH._ctk=''; LSH._pi=LSH._pp=null; LSH.art=null; const a=()=>{ const o=lshImg(s.coverArt,40); if(o) LSH.art=o; else if(LSH.sid===s.id) setTimeout(a,300); }; a(); lshPhotos(s).forEach(p=>lshImg(p.image,900)); lshImg(s.coverArt,900);
  const tt=document.querySelector('#lsh .lsh-tt'); if(tt) tt.innerHTML=`<b class="clamp-1">${esc(s.title)}</b><small class="clamp-1">${esc(s.artist)}</small>`; }
function lshFrame(){ if(!LSH.on) return; LSH.raf=requestAnimationFrame(lshFrame); const s=curSong(), cv=LSH.cv; if(!s||!cv) return; if(LSH.sid!==s.id){ lshPrep(s); lshSyncCtl(); }
  const d=Math.min(1.5,devicePixelRatio||1), W=innerWidth*d|0, H=innerHeight*d|0; if(cv.width!==W||cv.height!==H){ cv.width=W; cv.height=H; }
  LSH.lv=lshLv(); const R=LSH.rec, t=R?R.au.currentTime:(audio?audio.currentTime:0);
  lshDraw(LSH.x,W,H,t,false); if(R){ lshDraw(R.x,R.W,R.H,t,true); lshRecTick(t); }
  if(!(LSH._f=(LSH._f||0)+1)%6){ const dur=state.duration||(audio&&audio.duration)||0, bar=document.querySelector('#lsh .lsh-prog i'), a=document.querySelector('#lsh [data-lsh-tc]'), b=document.querySelector('#lsh [data-lsh-td]'); if(bar) bar.style.transform=`scaleX(${dur?Math.min(1,(audio.currentTime||0)/dur):0})`; if(a) a.textContent=fmt(audio.currentTime||0); if(b) b.textContent=fmt(dur); const pb=document.querySelector('#lsh [data-lsh="play"]'); if(pb&&pb._p!==audio.paused){ pb._p=audio.paused; pb.innerHTML=`<i data-lucide="${audio.paused?'play':'pause'}"></i>`; icons(); } } }
function lshSyncCtl(){ document.querySelectorAll('#lsh [data-lsh-st]').forEach(b=>{ const on=b.dataset.lshSt===LSH.style; b.classList.toggle('on',on); b.setAttribute('aria-checked',String(on)); }); }
function lshCtlHtml(){ return `<div class="lsh-top"><button type="button" data-lsh="close" data-testid="lsh-close" class="lsh-b press" aria-label="Close Lyric Show"><i data-lucide="x"></i></button><div class="lsh-tt min-w-0"></div><button type="button" data-lsh="rec" data-testid="lsh-record" class="lsh-save press"><i data-lucide="video"></i><span>Save video</span></button></div>
  <div class="lsh-recmenu" data-testid="lsh-record-menu" hidden><p>Save as a video</p><button type="button" data-lsh="rec-song" data-testid="lsh-record-song" class="press"><i data-lucide="disc-3"></i>Whole song</button><button type="button" data-lsh="rec-part" data-testid="lsh-record-part" class="press"><i data-lucide="map"></i>This part</button><button type="button" data-lsh="rec-30" data-testid="lsh-record-30" class="press"><i data-lucide="timer"></i>30 seconds from here</button></div>
  <div class="lsh-recbar" data-testid="lsh-recording" hidden><i class="lsh-dot"></i><span data-lsh-rt>Recording</span><button type="button" data-lsh="rec-stop" data-testid="lsh-record-stop" class="press">Stop & save</button></div>
  <div class="lsh-bot"><div class="lsh-ctrls" data-testid="lsh-controls"><span class="lsh-tc" data-lsh-tc>0:00</span><button type="button" data-lsh="prev" data-testid="lsh-prev" class="lsh-b press" aria-label="Previous song"><i data-lucide="skip-back"></i></button><button type="button" data-lsh="play" data-testid="lsh-play" class="lsh-b lsh-pp press" aria-label="Play or pause"><i data-lucide="${audio&&!audio.paused?'pause':'play'}"></i></button><button type="button" data-lsh="next" data-testid="lsh-next" class="lsh-b press" aria-label="Next song"><i data-lucide="skip-forward"></i></button><span class="lsh-tc" data-lsh-td>0:00</span></div>
  <div class="lsh-prog press" data-lsh="seek" data-testid="lsh-seek" role="slider" aria-label="Seek"><i></i></div>
  <div class="lsh-row no-scrollbar" role="radiogroup" aria-label="Animated look">${LSH_ST.map(([k,l,ic])=>`<button type="button" role="radio" aria-checked="${LSH.style===k}" data-lsh-st="${k}" data-testid="lsh-style-${k}" class="lsh-chip press${LSH.style===k?' on':''}"><i data-lucide="${ic}"></i>${l}</button>`).join('')}</div>
  <div class="lsh-row no-scrollbar" role="radiogroup" aria-label="Background">${LSH_BG.map(([k,l])=>`<button type="button" role="radio" aria-checked="${LSH.bg===k}" data-lsh-bg="${k}" data-testid="lsh-bg-${k}" class="lsh-chip is-sm press${LSH.bg===k?' on':''}">${l}</button>`).join('')}${LSH.bg==='solid'?`<label class="lsh-chip is-sm lsh-col press"><input type="color" value="${esc(LSH.c)}" data-lsh-c data-testid="lsh-color" aria-label="Background colour"><span style="background:${esc(LSH.c)}"></span>Colour</label>`:''}</div></div>`; }
function lshPaintCtl(){ const r=document.getElementById('lsh'); if(!r) return; r.querySelector('.lsh-ctl').innerHTML=lshCtlHtml(); icons(); const s=curSong(); if(s) lshPrep(s); LSH._f=0; }
function lshOpen(theme){ const s=curSong(); if(!s){ toast('Play a song first'); return; } if(!lshLines(s).length){ toast('No lyrics for this song yet'); return; } if(theme&&LSH_ST.some(x=>x[0]===theme)){ LSH.style=theme; lshSave(); }
  try{ npsClose(true); }catch(e){}
  let r=document.getElementById('lsh'); if(!r){ r=document.createElement('div'); r.id='lsh'; r.setAttribute('data-testid','lyric-show'); r.setAttribute('role','dialog'); r.setAttribute('aria-label','Lyric Show'); r.innerHTML='<canvas class="lsh-cv" data-testid="lsh-canvas"></canvas><div class="lsh-ctl"></div>'; document.body.appendChild(r); }
  r.classList.remove('is-out'); LSH.on=true; LSH.cv=r.querySelector('canvas'); LSH.x=LSH.cv.getContext('2d'); lshPaintCtl(); requestAnimationFrame(()=>r.classList.add('is-in')); cancelAnimationFrame(LSH.raf); LSH.raf=requestAnimationFrame(lshFrame); lshWake();
  try{ if(audio&&audio.paused) togglePlay(); }catch(e){} }
function lshClose(){ const r=document.getElementById('lsh'); if(!r) return; if(LSH.rec) lshRecEnd(false); LSH.on=false; cancelAnimationFrame(LSH.raf); clearTimeout(LSH.idle); r.classList.remove('is-in'); r.classList.add('is-out'); setTimeout(()=>{ if(!LSH.on) r.remove(); },320); }
function lshWake(){ const r=document.getElementById('lsh'); if(!r) return; r.classList.remove('is-idle'); clearTimeout(LSH.idle); LSH.idle=setTimeout(()=>{ const m=r.querySelector('.lsh-recmenu'); if(m&&!m.hidden) return; r.classList.add('is-idle'); },3200); }

/* save as a video: a clean copy of the show plus the song, recorded live */
async function lshRec(range){ const s=curSong(), r=document.getElementById('lsh'); if(!s||!r) return; r.querySelector('.lsh-recmenu').hidden=true;
  if(!window.MediaRecorder){ toast('Video saving isn\u2019t supported here','Try the latest Chrome, Edge or Safari'); return; }
  const vert=innerHeight>innerWidth, W=vert?1080:1920, H=vert?1920:1080, c=document.createElement('canvas'); c.width=W; c.height=H; let stream; try{ stream=c.captureStream(30); }catch(e){ toast('Video saving isn\u2019t supported here'); return; }
  const dur=state.duration||(audio&&audio.duration)||0; let t0=0, t1=dur||0;
  if(range==='part'){ const P=lysmParts(s), k=lysmCur(P); if(k>=0&&P[k].t!=null){ t0=P[k].t; t1=P[k].end||dur; } else { t0=audio.currentTime; t1=t0+30; } } else if(range==='30'){ t0=audio.currentTime; t1=Math.min(dur||t0+30,t0+30); }
  if(!(t1>t0)){ toast('Couldn\u2019t find that part'); return; }
  const au=new Audio(); au.crossOrigin='anonymous'; au.preload='auto'; au.src=s.audioUrl; let ac=null, withSound=true;
  try{ ac=new (window.AudioContext||window.webkitAudioContext)(); const n=ac.createMediaElementSource(au), d=ac.createMediaStreamDestination(); n.connect(d); n.connect(ac.destination); d.stream.getAudioTracks().forEach(tr=>stream.addTrack(tr)); }catch(e){ withSound=false; }
  try{ await new Promise((res,rej)=>{ au.onloadedmetadata=res; au.onerror=rej; setTimeout(res,6000); }); au.currentTime=t0; if(audio&&!audio.paused) togglePlay(); await au.play(); }catch(e){ try{ ac&&ac.close(); }catch(x){} toast('Couldn\u2019t record this song','The music can\u2019t be captured here'); return; }
  const mt=['video/mp4;codecs=avc1,mp4a.40.2','video/mp4','video/webm;codecs=vp9,opus','video/webm'].find(m=>{ try{ return MediaRecorder.isTypeSupported(m); }catch(e){ return false; } })||'';
  const rec=new MediaRecorder(stream,mt?{mimeType:mt,videoBitsPerSecond:8e6}:{}), parts=[]; rec.ondataavailable=e=>{ if(e.data&&e.data.size) parts.push(e.data); };
  LSH.rec={au,ac,rec,parts,t0,t1,x:c.getContext('2d'),W,H,name:s.title}; rec.start(500); r.classList.add('is-rec'); r.querySelector('.lsh-recbar').hidden=false; au.onended=()=>lshRecEnd(true);
  if(!withSound) toast('Recording without music','This browser can\u2019t capture the song'); }
function lshRecTick(t){ const R=LSH.rec; if(!R) return; const el=document.querySelector('#lsh [data-lsh-rt]'); if(el) el.textContent=`Recording ${fmt(Math.max(0,t-R.t0))} / ${fmt(R.t1-R.t0)}`; if(t>=R.t1-.02) lshRecEnd(true); }
async function lshRecEnd(save){ const R=LSH.rec; if(!R) return; LSH.rec=null; const r=document.getElementById('lsh'); if(r){ r.classList.remove('is-rec'); const b=r.querySelector('.lsh-recbar'); if(b) b.hidden=true; }
  try{ R.au.pause(); }catch(e){} await new Promise(res=>{ R.rec.onstop=res; try{ R.rec.stop(); }catch(e){ res(); } }); try{ R.ac&&R.ac.close(); }catch(e){}
  if(!save||!R.parts.length){ toast('Recording stopped'); return; }
  const blob=new Blob(R.parts,{type:R.rec.mimeType||'video/webm'}), ext=/mp4/.test(blob.type)?'mp4':'webm', a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=(R.name||'lyric-show').replace(/[^\w\s-]/g,'').trim().replace(/\s+/g,'-').toLowerCase()+'-lyric-show.'+ext; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href),60000);
  toast('Lyric video saved','Look in your downloads'); }

document.addEventListener('click',e=>{ const t=e.target.closest&&e.target.closest('[data-act="lsh-open"]'); if(t){ e.preventDefault(); e.stopImmediatePropagation(); const lp=document.getElementById('lyric-pop'); if(lp) lp.remove(); lshOpen(t.dataset.lshTheme||''); return; }
  if(!e.target.closest||!e.target.closest('#lsh')) return; lshWake(); const b=e.target.closest('[data-lsh],[data-lsh-st],[data-lsh-bg]'); if(!b) return; e.preventDefault(); e.stopImmediatePropagation();
  if(b.dataset.lshSt){ LSH.style=b.dataset.lshSt; lshSave(); lshSyncCtl(); return; }
  if(b.dataset.lshBg){ LSH.bg=b.dataset.lshBg; lshSave(); lshPaintCtl(); return; }
  const a=b.dataset.lsh, m=document.querySelector('#lsh .lsh-recmenu');
  if(a==='close') return lshClose(); if(LSH.rec&&/^(play|prev|next|seek)$/.test(a)) return;
  if(a==='play') return togglePlay(); if(a==='next') return nextTrack(true); if(a==='prev') return prevTrack();
  if(a==='seek'){ const r=b.getBoundingClientRect(), dur=state.duration||audio.duration||0; if(dur) seekTo(lshC((e.clientX-r.left)/r.width)*dur); return; }
  if(a==='rec'){ if(LSH.rec) return; m.hidden=!m.hidden; return; } if(a==='rec-song') return lshRec('song'); if(a==='rec-part') return lshRec('part'); if(a==='rec-30') return lshRec('30'); if(a==='rec-stop') return lshRecEnd(true); },true);
document.addEventListener('input',e=>{ const i=e.target.closest&&e.target.closest('[data-lsh-c]'); if(!i) return; LSH.c=i.value; lshSave(); const sw=i.parentElement.querySelector('span'); if(sw) sw.style.background=i.value; },true);
['pointermove','pointerdown','keydown'].forEach(ev=>document.addEventListener(ev,()=>{ if(LSH.on) lshWake(); },{passive:true}));
document.addEventListener('keydown',e=>{ if(!LSH.on) return; const typing=e.target&&/INPUT|TEXTAREA/.test(e.target.tagName);
  if(e.key==='Escape'){ e.preventDefault(); e.stopImmediatePropagation(); const m=document.querySelector('#lsh .lsh-recmenu'); if(m&&!m.hidden){ m.hidden=true; return; } lshClose(); }
  else if(!LSH.rec&&!typing&&(e.key===' '||e.key==='ArrowRight'||e.key==='ArrowLeft')){ e.preventDefault(); e.stopImmediatePropagation(); if(e.key===' ') togglePlay(); else if(e.shiftKey) (e.key==='ArrowRight'?nextTrack(true):prevTrack()); else seekTo(Math.max(0,audio.currentTime+(e.key==='ArrowRight'?5:-5))); } },true);
BK_LIST.unshift(['lsh',()=>!!(LSH.on&&document.getElementById('lsh')),()=>lshClose()]);
/* entry points: lyrics menu, lyric theme sheet ("Animated" inside the theme section), desktop lyrics section */
{ const _l=lytSheetHtml; lytSheetHtml=function(){ const h=_l.apply(this,arguments), k='<p class="lyt-foot">', i=h.indexOf(k); return curSong()&&i>=0?h.slice(0,i)+lshEntryHtml('lyt')+h.slice(i):h; }; }
if(typeof dnpSections==='function'){ const _d=dnpSections; dnpSections=function(s){ const h=_d.apply(this,arguments); return s&&lshLines(s).length?h.replace('<button type="button" data-act="toggle-lyrics" data-dnp-skip','<button type="button" data-act="lsh-open" data-dnp-skip class="dnp-btn press" data-testid="dnp-lyric-show"><i data-lucide="clapperboard"></i>Lyric Show</button><button type="button" data-act="toggle-lyrics" data-dnp-skip'):h; }; }
/* karaoke: letters fill smoothly with the music instead of popping on */
function kzFill(){ const sc=document.getElementById('kstage-scroll'); if(!sc) return; if(state.perfMode){ sc.classList.remove('kz'); return; } sc.classList.add('kz');
  const sp=_karSpans, ct=_karCharTimes; if(!sp||!ct) return; const t=audio?audio.currentTime:state.currentTime;
  for(let i=0;i<sp.length;i++){ const a=ct[i], b=ct[i+1]!=null&&ct[i+1]>a?ct[i+1]:a+.12, f=Math.max(0,Math.min(1,(t-a)/Math.max(.05,b-a))), v=f.toFixed(3); if(sp[i]._f!==v){ sp[i]._f=v; sp[i].style.setProperty('--f',v); } } }
{ const _uk=updateKaraoke; updateKaraoke=function(){ const r=_uk.apply(this,arguments); try{ if(karaokeActive()) kzFill(); }catch(e){} return r; }; }
