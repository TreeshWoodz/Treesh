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
function lshEntryHtml(){ return `<button type="button" data-act="lsh-open" data-testid="nps-lyric-show" class="lsh-entry press"><span class="lsh-entry-ic"><i data-lucide="clapperboard"></i></span><span class="min-w-0 flex-1 text-left"><b>Lyric Show</b><small>Full-screen lyric visuals, karaoke and more. Save it as a video.</small></span><i data-lucide="chevron-right"></i></button>`; }
{ const _h=npsHtml; npsHtml=function(){ let h=_h.apply(this,arguments); const k='<div class="nps-pp nps-lyt" id="nps-lyt-sec"', j=h.indexOf(k);
  if(j>=0){ const p=h.indexOf('</p>',j); h=h.slice(0,j)+npbxSecHtml()+h.slice(j,p+4)+lshEntryHtml()+h.slice(p+4); }
  else { const i=h.lastIndexOf('</div></div>'); if(i>=0) h=h.slice(0,i)+npbxSecHtml()+(curSong()?`<div class="nps-pp" data-testid="np-style-lyrics-show"><p class="nps-pp-h"><i data-lucide="mic-vocal"></i>Lyrics</p>${lshEntryHtml()}</div>`:'')+h.slice(i); }
  return h; }; }
document.addEventListener('click',e=>{ const t=e.target.closest&&e.target.closest('[data-npbx],[data-npbx-c]'); if(!t) return; e.preventDefault(); e.stopImmediatePropagation();
  if(t.dataset.npbxC){ state.npbx.c=t.dataset.npbxC; } else state.npbx.m=t.dataset.npbx; npbxSave(); npbxApply(); try{ npsSync(); }catch(x){} },true);
document.addEventListener('input',e=>{ const i=e.target.closest&&e.target.closest('[data-npbx-in]'); if(!i) return; state.npbx.c=i.value; npbxSave(); npbxApply(); const sec=i.closest('[data-testid="np-style-background"]'); if(sec) sec.style.setProperty('--npbx-c',i.value); sec&&sec.querySelectorAll('.npbx-sw').forEach(b=>b.classList.remove('on')); },true);
document.addEventListener('change',e=>{ if(e.target.closest&&e.target.closest('[data-npbx-in]')) try{ npsSync(); }catch(x){} },true);

/* ---------- Lyric Show ---------- */
const LSH_K='treesh_lsh', LSH_ST=[['concert','Concert','sparkles'],['karaoke','Karaoke','mic-vocal'],['kinetic','Kinetic','zap'],['stack','Scroll','align-left'],['type','Typewriter','keyboard']], LSH_BG=[['grad','Gradient'],['blur','Blurred art'],['wave','Waves'],['solid','Solid']];
const LSH=Object.assign({on:false,style:'concert',bg:'grad',c:'#2a1650'},LS.get(LSH_K,{})||{});
function lshSave(){ LS.set(LSH_K,{style:LSH.style,bg:LSH.bg,c:LSH.c}); }
let _lshFF='';
function lshFont(px,w){ if(!_lshFF){ const e=document.querySelector('.font-display'); _lshFF=e?getComputedStyle(e).fontFamily:'system-ui, sans-serif'; } return `${w||800} ${Math.round(px)}px ${_lshFF}`; }
const lshE=k=>1-Math.pow(1-Math.max(0,Math.min(1,k)),3), lshC=k=>Math.max(0,Math.min(1,k));
function lshLines(s){ let L=((s&&s.lyrics)||[]).filter(l=>!l.secOnly&&l.text&&String(l.text).trim());
  if(L.length&&!L.some(l=>typeof l.t==='number'&&l.t>0)){ const d=state.duration||(audio&&audio.duration)||180; L=L.map((l,i)=>Object.assign({},l,{t:i*d/L.length,words:null})); } return L; }
function lshIdx(L,t){ let i=-1; for(let k=0;k<L.length;k++){ if((L[k].t||0)<=t+.05) i=k; else break; } return i; }
function lshCT(L,i){ const key=LSH.sid+':'+i; if(LSH._ctk===key) return LSH._ct; LSH._ctk=key; LSH._ct=_karComputeCharTimes(L,i,[...(L[i].text||'')].length); return LSH._ct; }
function lshWrap(x,txt,max){ const W=String(txt).split(/\s+/).filter(Boolean), R=[]; let cur=''; W.forEach(w=>{ const n=cur?cur+' '+w:w; if(cur&&x.measureText(n).width>max){ R.push(cur); cur=w; } else cur=n; }); if(cur) R.push(cur); return R; }
function lshGrain(){ if(LSH._gr) return LSH._gr; const c=document.createElement('canvas'); c.width=c.height=128; const x=c.getContext('2d'), d=x.createImageData(128,128); for(let i=0;i<d.data.length;i+=4){ const v=Math.random()*255|0; d.data[i]=d.data[i+1]=d.data[i+2]=v; d.data[i+3]=40; } x.putImageData(d,0,0); LSH._gr=c; return c; }
function lshArt(s){ LSH.art=null; LSH.tainted=false; if(!s||!s.coverArt) return; const go=cors=>{ const im=new Image(); if(cors) im.crossOrigin='anonymous'; im.onload=()=>{ const c=document.createElement('canvas'); c.width=c.height=36; const x=c.getContext('2d'); x.drawImage(im,0,0,36,36); LSH.art=c; LSH.tainted=!cors; }; im.onerror=()=>{ if(cors) go(false); }; im.src=s.coverArt; }; go(true); }
function lshBg(x,W,H,t,rec){ const m=LSH.bg, cols=LSH.cols;
  if(m==='wave'){ lshWaves(x,W,H,t,cols,LSH.lv||[0,0,0]); }
  else if(m==='solid'){ x.fillStyle=LSH.c; x.fillRect(0,0,W,H); const g=x.createRadialGradient(W/2,H*.4,0,W/2,H/2,Math.max(W,H)*.75); g.addColorStop(0,'rgba(255,255,255,.08)'); g.addColorStop(1,'rgba(0,0,0,.45)'); x.fillStyle=g; x.fillRect(0,0,W,H); }
  else if(m==='blur'&&LSH.art&&!(rec&&LSH.tainted)){ x.fillStyle='#000'; x.fillRect(0,0,W,H); x.imageSmoothingEnabled=true; x.imageSmoothingQuality='high'; const S=Math.max(W,H)*(1.25+.06*Math.sin(t*.25)); x.globalAlpha=.9; x.drawImage(LSH.art,(W-S)/2+Math.sin(t*.13)*W*.04,(H-S)/2+Math.cos(t*.11)*H*.04,S,S); x.globalAlpha=1; x.fillStyle='rgba(0,0,0,.42)'; x.fillRect(0,0,W,H); }
  else { x.fillStyle='#08070c'; x.fillRect(0,0,W,H); x.globalCompositeOperation='lighter'; const R=Math.max(W,H)*.62;
    cols.forEach((c,i)=>{ const cx=W*(.5+.34*Math.sin(t*.17+i*2.1)), cy=H*(.5+.32*Math.cos(t*.13+i*1.7)), g=x.createRadialGradient(cx,cy,0,cx,cy,R); g.addColorStop(0,c.replace(/[\d.]+\)$/,'.55)')); g.addColorStop(1,'rgba(0,0,0,0)'); x.fillStyle=g; x.fillRect(0,0,W,H); }); x.globalCompositeOperation='source-over'; }
  if(m!=='wave'){ x.globalAlpha=.07; x.fillStyle=x.createPattern(lshGrain(),'repeat'); x.save(); x.translate(Math.random()*128|0,Math.random()*128|0); x.fillRect(-128,-128,W+256,H+256); x.restore(); x.globalAlpha=1; } }
function lshTxt(x,txt,cx,y,fs,col,glow){ x.font=lshFont(fs); x.textAlign='center'; x.textBaseline='middle'; if(glow){ x.shadowColor=glow; x.shadowBlur=fs*.45; } x.fillStyle=col; x.fillText(txt,cx,y); x.shadowBlur=0; }
const LSH_DRAW={
  concert(x,W,H,t,L,i){ const fs=Math.min(W*.085,H*.085), cur=L[i], p=cur?t-cur.t:0, k=lshE(p/.5);
    if(cur){ x.font=lshFont(fs); const R=lshWrap(x,cur.text,W*.84), lh=fs*1.15, y0=H*.47-(R.length-1)*lh/2; x.save(); x.globalAlpha=k; x.translate(W/2,H*.47); x.scale(.9+.1*k,.9+.1*k); x.translate(-W/2,-H*.47); R.forEach((r,j)=>lshTxt(x,r,W/2,y0+j*lh+(1-k)*fs*.6,fs,'#fff',LSH.cols[0])); x.restore();
      const pv=L[i-1]; if(pv&&k<1){ x.globalAlpha=(1-k)*.8; x.font=lshFont(fs); const P=lshWrap(x,pv.text,W*.84); P.forEach((r,j)=>lshTxt(x,r,W/2,H*.47-(P.length-1)*lh/2+j*lh-k*fs*2.2,fs,'#fff')); x.globalAlpha=1; } }
    const nx=L[i+1]; if(nx){ x.globalAlpha=.38; x.font=lshFont(fs*.4,700); lshWrap(x,nx.text,W*.8).slice(0,2).forEach((r,j)=>lshTxt(x,r,W/2,H*.8+j*fs*.5,fs*.4,'#fff')); x.globalAlpha=1; } },
  karaoke(x,W,H,t,L,i){ const fs=Math.min(W*.075,H*.08), cur=L[i]; if(!cur) return LSH_DRAW.concert(x,W,H,t,L,i);
    const ct=lshCT(L,i), ch=[...cur.text]; x.font=lshFont(fs); x.textBaseline='middle'; x.textAlign='left'; const R=lshWrap(x,cur.text,W*.84), lh=fs*1.2, y0=H*.45-(R.length-1)*lh/2; let ci=0;
    R.forEach((r,j)=>{ while(ci<ch.length&&/\s/.test(ch[ci])) ci++; const w=x.measureText(r).width; let px=(W-w)/2; const y=y0+j*lh; x.fillStyle='rgba(255,255,255,.3)'; x.fillText(r,px,y);
      for(const c of r){ const cw=x.measureText(c).width; if(!/\s/.test(c)){ const a=ct[ci], b=ct[ci+1]!=null?ct[ci+1]:a+.12, f=lshC((t-a)/Math.max(.05,b-a)); if(f>0){ x.save(); x.beginPath(); x.rect(px-1,y-lh/2,f>=1?cw+2:cw*f,lh); x.clip(); x.shadowColor=LSH.cols[0]; x.shadowBlur=fs*.35; x.fillStyle='#fff'; x.fillText(c,px,y); x.restore(); } } ci++; px+=cw; } });
    const nx=L[i+1]; if(nx){ x.globalAlpha=.4; x.font=lshFont(fs*.5,700); x.textAlign='center'; lshWrap(x,nx.text,W*.8).slice(0,2).forEach((r,j)=>x.fillText(r,W/2,H*.76+j*fs*.62)); x.globalAlpha=1; } },
  kinetic(x,W,H,t,L,i){ const cur=L[i]; if(!cur) return LSH_DRAW.concert(x,W,H,t,L,i); const fs=Math.min(W*.1,H*.1), ct=lshCT(L,i), txt=cur.text;
    const words=[]; let idx=0; String(txt).split(/(\s+)/).forEach(tok=>{ if(tok&&!/^\s+$/.test(tok)) words.push({w:tok,t:ct[idx]!=null?ct[idx]:cur.t}); idx+=[...tok].length; });
    x.font=lshFont(fs,900); x.textBaseline='middle'; x.textAlign='left'; const sp=x.measureText(' ').width, rows=[[]]; let rw=0; words.forEach(o=>{ o.wd=x.measureText(o.w).width; if(rw&&rw+sp+o.wd>W*.86){ rows.push([]); rw=0; } rows[rows.length-1].push(o); rw+=(rw?sp:0)+o.wd; });
    const lh=fs*1.12, y0=H*.47-(rows.length-1)*lh/2, big=words.reduce((a,o)=>o.w.length>a.w.length?o:a,words[0]||{w:''});
    rows.forEach((r,j)=>{ const tw=r.reduce((a,o)=>a+o.wd,0)+sp*(r.length-1); let px=(W-tw)/2; r.forEach((o,n)=>{ const k=lshE((t-o.t)/.28); if(k>0){ x.save(); x.globalAlpha=k; const cx=px+o.wd/2, cy=y0+j*lh+(1-k)*fs*.5; x.translate(cx,cy); x.rotate((1-k)*((n%2)?.12:-.12)); x.scale(1.5-.5*k,1.5-.5*k); x.shadowColor=LSH.cols[(j+n)%3]; x.shadowBlur=fs*.4; x.fillStyle=o===big?LSH.cols[1].replace(/[\d.]+\)$/,'1)'):'#fff'; x.fillText(o.w,-o.wd/2,0); x.restore(); } px+=o.wd+sp; }); }); },
  stack(x,W,H,t,L,i){ const fs=Math.min(W*.06,H*.055), lh=fs*1.25, gap=fs*.7, X=W*.08; x.font=lshFont(fs); x.textBaseline='middle'; x.textAlign='left';
    const hOf=k=>{ if(!L[k]) return 0; return lshWrap(x,L[k].text,W*.84).length*lh+gap; };
    if(LSH._si!==i){ if(LSH._si!=null&&i===LSH._si+1) LSH._off=(LSH._off||0)+hOf(i-1); else LSH._off=0; LSH._si=i; } LSH._off=(LSH._off||0)*.86;
    let y=H*.42+LSH._off; for(let k=i-1;k>=Math.max(0,i-6);k--) y-=hOf(k); for(let k=Math.max(0,i-6);k<Math.min(L.length,i+10);k++){ const R=lshWrap(x,L[k].text,W*.84), d=Math.abs(k-i); x.globalAlpha=k===i?1:Math.max(.08,.42-d*.07); R.forEach((r,j)=>{ if(k===i){ x.shadowColor=LSH.cols[0]; x.shadowBlur=fs*.5; } x.fillStyle='#fff'; x.fillText(r,X,y+j*lh+lh/2); x.shadowBlur=0; }); y+=R.length*lh+gap; } x.globalAlpha=1; },
  type(x,W,H,t,L,i){ const cur=L[i]; if(!cur) return LSH_DRAW.concert(x,W,H,t,L,i); const fs=Math.min(W*.065,H*.07), ct=lshCT(L,i), ch=[...cur.text]; let n=0; while(n<ch.length&&t>=ct[n]) n++;
    x.font=`700 ${Math.round(fs)}px ui-monospace, SFMono-Regular, Menlo, monospace`; x.textBaseline='middle'; x.textAlign='left'; const shown=ch.slice(0,n).join(''), R=lshWrap(x,cur.text,W*.82), lh=fs*1.3, y0=H*.45-(R.length-1)*lh/2; let left=shown.length, lastX=W*.09, lastY=y0;
    R.forEach((r,j)=>{ const part=r.slice(0,Math.max(0,left)); left-=r.length+1; if(!part) return; x.shadowColor=LSH.cols[0]; x.shadowBlur=fs*.3; x.fillStyle='#fff'; x.fillText(part,W*.09,y0+j*lh); x.shadowBlur=0; lastX=W*.09+x.measureText(part).width; lastY=y0+j*lh; });
    if(Math.floor(t*2.2)%2===0||n<ch.length){ x.fillStyle=LSH.cols[1]; x.fillRect(lastX+fs*.08,lastY-fs*.45,fs*.09,fs*.9); } }
};
function lshDraw(x,W,H,t,rec){ lshBg(x,W,H,t,rec); const s=curSong(), L=LSH.L||[], i=lshIdx(L,t);
  if(i<0){ x.globalAlpha=lshE((t+.3)/.8); const fs=Math.min(W*.08,H*.08); x.font=lshFont(fs); lshWrap(x,s?s.title:'',W*.84).forEach((r,j)=>lshTxt(x,r,W/2,H*.44+j*fs*1.1,fs,'#fff',LSH.cols[0])); lshTxt(x,s?s.artist:'',W/2,H*.44-fs*.95,fs*.32,'rgba(255,255,255,.7)'); x.globalAlpha=1; }
  else { x.save(); (LSH_DRAW[LSH.style]||LSH_DRAW.concert)(x,W,H,t,L,i); x.restore(); }
  const fs=Math.max(12,Math.min(W,H)*.026); x.textAlign='left'; x.textBaseline='alphabetic'; x.globalAlpha=.75; x.font=lshFont(fs,700); x.fillStyle='#fff'; x.fillText((s?s.title:'')+'  \u00b7  '+(s?s.artist:''),W*.05,H-fs*2.2); x.globalAlpha=.45; x.font=lshFont(fs*.8,800); x.fillText('TREESH \u00b7 LYRIC SHOW',W*.05,H-fs*.9); x.globalAlpha=1; }
function lshPrep(s){ LSH.sid=s.id; LSH.L=lshLines(s); LSH.cols=lshCols(); LSH._ctk=''; LSH._si=null; LSH._off=0; lshArt(s); const tt=document.querySelector('#lsh .lsh-tt'); if(tt) tt.innerHTML=`<b class="clamp-1">${esc(s.title)}</b><small class="clamp-1">${esc(s.artist)}</small>`; }
function lshFrame(){ if(!LSH.on) return; LSH.raf=requestAnimationFrame(lshFrame); const s=curSong(), cv=LSH.cv; if(!s||!cv) return; if(LSH.sid!==s.id) lshPrep(s);
  const d=Math.min(1.5,devicePixelRatio||1), W=innerWidth*d|0, H=innerHeight*d|0; if(cv.width!==W||cv.height!==H){ cv.width=W; cv.height=H; }
  if(LSH.bg==='wave') LSH.lv=lshLv(); const R=LSH.rec, t=R?R.au.currentTime:(audio?audio.currentTime:0);
  lshDraw(LSH.x,W,H,t,false); if(R){ lshDraw(R.x,R.W,R.H,t,true); lshRecTick(t); } }
function lshCtlHtml(){ return `<div class="lsh-top"><button type="button" data-lsh="close" data-testid="lsh-close" class="lsh-b press" aria-label="Close Lyric Show"><i data-lucide="x"></i></button><div class="lsh-tt min-w-0"></div><button type="button" data-lsh="play" data-testid="lsh-play" class="lsh-b press" aria-label="Play or pause"><i data-lucide="${audio&&!audio.paused?'pause':'play'}"></i></button><button type="button" data-lsh="rec" data-testid="lsh-record" class="lsh-save press"><i data-lucide="video"></i><span>Save video</span></button></div>
  <div class="lsh-recmenu" data-testid="lsh-record-menu" hidden><p>Save as a video</p><button type="button" data-lsh="rec-song" data-testid="lsh-record-song" class="press"><i data-lucide="disc-3"></i>Whole song</button><button type="button" data-lsh="rec-part" data-testid="lsh-record-part" class="press"><i data-lucide="map"></i>This part</button><button type="button" data-lsh="rec-30" data-testid="lsh-record-30" class="press"><i data-lucide="timer"></i>30 seconds from here</button></div>
  <div class="lsh-recbar" data-testid="lsh-recording" hidden><i class="lsh-dot"></i><span data-lsh-rt>Recording</span><button type="button" data-lsh="rec-stop" data-testid="lsh-record-stop" class="press">Stop & save</button></div>
  <div class="lsh-bot"><div class="lsh-row no-scrollbar" role="radiogroup" aria-label="Show style">${LSH_ST.map(([k,l,ic])=>`<button type="button" role="radio" aria-checked="${LSH.style===k}" data-lsh-st="${k}" data-testid="lsh-style-${k}" class="lsh-chip press${LSH.style===k?' on':''}"><i data-lucide="${ic}"></i>${l}</button>`).join('')}</div>
  <div class="lsh-row no-scrollbar" role="radiogroup" aria-label="Background">${LSH_BG.map(([k,l])=>`<button type="button" role="radio" aria-checked="${LSH.bg===k}" data-lsh-bg="${k}" data-testid="lsh-bg-${k}" class="lsh-chip is-sm press${LSH.bg===k?' on':''}">${l}</button>`).join('')}${LSH.bg==='solid'?`<label class="lsh-chip is-sm lsh-col press"><input type="color" value="${esc(LSH.c)}" data-lsh-c data-testid="lsh-color" aria-label="Background colour"><span style="background:${esc(LSH.c)}"></span>Colour</label>`:''}</div></div>`; }
function lshPaintCtl(){ const r=document.getElementById('lsh'); if(!r) return; const c=r.querySelector('.lsh-ctl'); c.innerHTML=lshCtlHtml(); icons(); const s=curSong(); if(s){ LSH.sid=null; } }
function lshOpen(){ const s=curSong(); if(!s){ toast('Play a song first'); return; } if(!lshLines(s).length){ toast('No lyrics for this song yet'); return; } try{ npsClose(true); }catch(e){}
  let r=document.getElementById('lsh'); if(!r){ r=document.createElement('div'); r.id='lsh'; r.setAttribute('data-testid','lyric-show'); r.setAttribute('role','dialog'); r.setAttribute('aria-label','Lyric Show'); r.innerHTML='<canvas class="lsh-cv" data-testid="lsh-canvas"></canvas><div class="lsh-ctl"></div>'; document.body.appendChild(r); }
  LSH.on=true; LSH.cv=r.querySelector('canvas'); LSH.x=LSH.cv.getContext('2d'); lshPaintCtl(); requestAnimationFrame(()=>r.classList.add('is-in')); cancelAnimationFrame(LSH.raf); LSH.raf=requestAnimationFrame(lshFrame); lshWake();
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

document.addEventListener('click',e=>{ const t=e.target.closest&&e.target.closest('[data-act="lsh-open"]'); if(t){ e.preventDefault(); e.stopImmediatePropagation(); lshOpen(); return; }
  if(!e.target.closest||!e.target.closest('#lsh')) return; lshWake(); const b=e.target.closest('[data-lsh],[data-lsh-st],[data-lsh-bg]'); if(!b){ return; } e.preventDefault(); e.stopImmediatePropagation();
  if(b.dataset.lshSt){ LSH.style=b.dataset.lshSt; LSH._si=null; lshSave(); lshPaintCtl(); return; }
  if(b.dataset.lshBg){ LSH.bg=b.dataset.lshBg; lshSave(); lshPaintCtl(); return; }
  const a=b.dataset.lsh, m=document.querySelector('#lsh .lsh-recmenu');
  if(a==='close') return lshClose(); if(a==='play'){ if(LSH.rec) return; togglePlay(); setTimeout(lshPaintCtl,60); return; }
  if(a==='rec'){ if(LSH.rec) return; m.hidden=!m.hidden; return; } if(a==='rec-song') return lshRec('song'); if(a==='rec-part') return lshRec('part'); if(a==='rec-30') return lshRec('30'); if(a==='rec-stop') return lshRecEnd(true); },true);
document.addEventListener('input',e=>{ const i=e.target.closest&&e.target.closest('[data-lsh-c]'); if(!i) return; LSH.c=i.value; lshSave(); const sw=i.parentElement.querySelector('span'); if(sw) sw.style.background=i.value; },true);
['pointermove','pointerdown','keydown'].forEach(ev=>document.addEventListener(ev,()=>{ if(LSH.on) lshWake(); },{passive:true}));
document.addEventListener('keydown',e=>{ if(!LSH.on) return; if(e.key==='Escape'){ e.preventDefault(); e.stopImmediatePropagation(); const m=document.querySelector('#lsh .lsh-recmenu'); if(m&&!m.hidden){ m.hidden=true; return; } lshClose(); } else if(e.key===' '&&!LSH.rec&&!(e.target&&/INPUT|TEXTAREA/.test(e.target.tagName))){ e.preventDefault(); e.stopImmediatePropagation(); togglePlay(); setTimeout(lshPaintCtl,60); } },true);
BK_LIST.unshift(['lsh',()=>!!(LSH.on&&document.getElementById('lsh')),()=>lshClose()]);

/* karaoke: letters fill smoothly with the music instead of popping on */
function kzFill(){ const sc=document.getElementById('kstage-scroll'); if(!sc) return; if(state.perfMode){ sc.classList.remove('kz'); return; } sc.classList.add('kz');
  const sp=_karSpans, ct=_karCharTimes; if(!sp||!ct) return; const t=audio?audio.currentTime:state.currentTime;
  for(let i=0;i<sp.length;i++){ const a=ct[i], b=ct[i+1]!=null&&ct[i+1]>a?ct[i+1]:a+.12, f=Math.max(0,Math.min(1,(t-a)/Math.max(.05,b-a))), v=f.toFixed(3); if(sp[i]._f!==v){ sp[i]._f=v; sp[i].style.setProperty('--f',v); } } }
{ const _uk=updateKaraoke; updateKaraoke=function(){ const r=_uk.apply(this,arguments); try{ if(karaokeActive()) kzFill(); }catch(e){} return r; }; }
