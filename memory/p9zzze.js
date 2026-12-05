/* PhotoCap upgrade: Effects tab (vignette, grain, glow, fade, light leak, RGB split, pixelate, sharpen, duotone, halftone), one-tap looks, grouped tool rail */
const PC_FX=[['vignette','Vignette','circle-dot',0,100],['grain','Grain','sparkles',0,100],['glow','Glow','sun-dim',0,100],['fade','Fade','cloud',0,100],['leak','Light leak','sunset',0,100],['rgb','RGB split','layers-2',0,100],['pixel','Pixelate','grid-3x3',0,100],['sharpen','Sharpen','triangle',0,100],['duo','Duotone','blend',0,100],['tone','Halftone','circle-dashed',0,100]];
const PC_FXK=PC_FX.map(x=>x[0]);
PS_ADJ.push(...PC_FX);
const PC_LOOKS=[['clear','No effects','circle-off',{}],['disposable','Disposable','camera',{grain:45,vignette:35,fade:22,leak:30}],['dreamy','Dreamy','cloud-sun',{glow:55,fade:25,leak:15}],['glitch','Glitch','zap',{rgb:65,grain:22}],['noir','Film noir','film',{grain:50,vignette:60,sharpen:30}],['bit','8-bit','gamepad-2',{pixel:55,sharpen:20}],['crisp','Crisp','scan',{sharpen:65,vignette:12}],['duo','Treesh duo','palette',{duo:85,grain:12}],['zine','Zine print','newspaper',{tone:70,fade:10}],['golden','Golden hour','sunrise',{leak:60,glow:25,vignette:20}]];
{ const i=PS_TOOLS.findIndex(t=>t[0]==='filters'); PS_TOOLS.splice(i+1,0,['fx','Effects','wand-sparkles']); }
const _pcH=i=>{ let x=(i^61)^(i>>>16); x=x+(x<<3); x^=x>>>4; x=Math.imul(x,0x27d4eb2d); x^=x>>>15; return (x&255)/255-.5; };
function pcFxRun(d,W,H,p){ const k=n=>(+p[n]||0)/100;
  const px=k('pixel'); if(px){ const b=Math.max(3,Math.round((.15+Math.pow(px,1.3))*Math.max(W,H)/22)); for(let y=0;y<H;y+=b) for(let x=0;x<W;x+=b){ const ye=Math.min(H,y+b), xe=Math.min(W,x+b); let r=0,g=0,bl=0,n=0; for(let yy=y;yy<ye;yy++) for(let xx=x;xx<xe;xx++){ const j=(yy*W+xx)*4; r+=d[j]; g+=d[j+1]; bl+=d[j+2]; n++; } r/=n; g/=n; bl/=n; for(let yy=y;yy<ye;yy++) for(let xx=x;xx<xe;xx++){ const j=(yy*W+xx)*4; d[j]=r; d[j+1]=g; d[j+2]=bl; } } }
  const sh=k('sharpen'), gl=k('glow'); if(sh||gl){ const bl=Uint8ClampedArray.from(d); pcBlur(bl,W,H,Math.max(2,Math.round(Math.max(W,H)*(gl?.012:.004)))); for(let i=0;i<d.length;i+=4) for(let c=0;c<3;c++){ let v=d[i+c]; if(sh) v=v+(v-bl[i+c])*sh*1.6; if(gl){ const g=bl[i+c]*gl*.9; v=255-(255-v)*(255-g)/255; } d[i+c]=v; } }
  const rgb=k('rgb'); if(rgb){ const s=Math.max(1,Math.round(rgb*W*.012)), o=Uint8ClampedArray.from(d); for(let y=0;y<H;y++) for(let x=0;x<W;x++){ const i=(y*W+x)*4; d[i]=o[(y*W+Math.min(W-1,x+s))*4]; d[i+2]=o[(y*W+Math.max(0,x-s))*4+2]; } }
  const duo=k('duo'), tone=k('tone'), fade=k('fade'), leak=k('leak'), vig=k('vignette'), gr=k('grain'), cx=W/2, cy=H/2, R=Math.hypot(cx,cy), cell=Math.max(4,Math.round(Math.max(W,H)/90));
  if(!(duo||tone||fade||leak||vig||gr)) return;
  for(let y=0;y<H;y++) for(let x=0;x<W;x++){ const i=(y*W+x)*4; let r=d[i], g=d[i+1], b=d[i+2];
    if(duo){ const l=(r*.299+g*.587+b*.114)/255, dr=40+l*(255-40), dg=10+l*(140-10)+l*l*80, db=90+l*(160-90); r+=(dr-r)*duo; g+=(dg-g)*duo; b+=(db-b)*duo; }
    if(tone){ const l=(r*.299+g*.587+b*.114)/255, gx=(x%cell)-cell/2, gy=(y%cell)-cell/2, dot=Math.hypot(gx,gy)/(cell*.71)<(1-l)?0:1; const t=dot?255:20; r+=(t*(r/255*.4+.6)-r)*tone; g+=(t*(g/255*.4+.6)-g)*tone; b+=(t*(b/255*.4+.6)-b)*tone; }
    if(fade){ r=r*(1-fade*.28)+fade*38; g=g*(1-fade*.28)+fade*34; b=b*(1-fade*.25)+fade*44; }
    if(leak){ const t=Math.max(0,1-Math.hypot(x/W-.05,y/H-.0)/.95)*leak; r=255-(255-r)*(1-t*.85); g=255-(255-g)*(1-t*.45); b=255-(255-b)*(1-t*.15); }
    if(vig){ const t=Math.hypot(x-cx,y-cy)/R, m=1-vig*Math.pow(Math.max(0,t-.35)/.65,1.6)*.9; r*=m; g*=m; b*=m; }
    if(gr){ const n=_pcH(i)*gr*70; r+=n; g+=n; b+=n; }
    d[i]=r; d[i+1]=g; d[i+2]=b; } }
const _psPx9zzze=psPixels; psPixels=function(ctx,W,H,p){ const r=_psPx9zzze.apply(this,arguments); if(!_cv||_cv.taint||!PC_FXK.some(k=>+p[k])) return r; let id; try{ id=ctx.getImageData(0,0,W,H); }catch(e){ return r; } pcFxRun(id.data,W,H,p); ctx.putImageData(id,0,0); return r; };
const _psRT9zzze=psRenderTool; psRenderTool=function(){ const r=_psRT9zzze.apply(this,arguments); if(!_cv) return r; const pane=document.querySelector('#ps-panel .ps-pane');
  if(_cv.tool==='adjust'&&pane){ pane.querySelectorAll('[data-ps-adj]').forEach(b=>{ if(PC_FXK.includes(b.dataset.psAdj)) b.remove(); }); if(PC_FXK.includes(_cv.adjKey)){ _cv.adjKey=PS_ADJ[0][0]; return psRenderTool(); } }
  if(_cv.tool==='fx'&&pane){ if(!PC_FXK.includes(_cv.adjKey)) _cv.adjKey=PC_FXK[0]; const A=PC_FX.find(x=>x[0]===_cv.adjKey);
    pane.innerHTML=`<p class="ps-sub">One-tap looks</p><div class="pcx-looks no-scrollbar" data-testid="ps-fx-looks">${PC_LOOKS.map(([id,l,ic,v])=>`<button type="button" data-pcx-look="${id}" data-testid="ps-look-${id}" class="pcx-look${pcxLookOn(v)?' on':''}"><span><i data-lucide="${ic}"></i></span>${l}</button>`).join('')}</div>
      <p class="ps-sub">Fine-tune</p><div class="ps-adj-row no-scrollbar" id="ps-adj-row">${PC_FX.map(([key,l,ic,mn,mx])=>{ const v=_cv.adj[key]||0; return `<button type="button" data-ps-adj="${key}" data-testid="ps-fx-${key}" class="ps-adj${key===_cv.adjKey?' on':''}${v?' is-set':''}"><span class="ps-adj-ring" style="--p:${Math.abs(v)/mx*100}%"><i data-lucide="${ic}"></i></span><span>${l}</span></button>`; }).join('')}</div>${psDialHtml(A[0],A[3],A[4],A[1])}
      ${_cv.taint?'<p class="ps-hint"><i data-lucide="info"></i>Effects work on photos from your device. Upload this one to use them.</p>':'<p class="ps-hint"><i data-lucide="wand-sparkles"></i>Stack effects with filters and adjustments. Everything stays editable.</p>'}`;
    icons(); }
  return r; };
function pcxLookOn(v){ const ks=Object.keys(v); return ks.length?ks.every(k=>(_cv.adj[k]||0)===v[k])&&PC_FXK.filter(k=>!ks.includes(k)).every(k=>!_cv.adj[k]):PC_FXK.every(k=>!_cv.adj[k]); }
document.addEventListener('click',e=>{ const b=e.target&&e.target.closest&&e.target.closest('[data-pcx-look]'); if(!b||!_cv) return; e.preventDefault(); e.stopImmediatePropagation(); const L=PC_LOOKS.find(x=>x[0]===b.dataset.pcxLook); if(!L) return;
  PC_FXK.forEach(k=>{ _cv.adj[k]=L[3][k]||0; }); psQueue(); psRenderTool(); setTimeout(()=>psSnap(),0); },true);
