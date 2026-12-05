/* ---------- P9zzzsb: THE REPLAY, slide fits the What's New row + a more wondrous opening screen ---------- */
const _wnrSlSb=wnrSlide; wnrSlide=function(){ return _wnrSlSb.apply(this,arguments).replace(/loading="lazy"/g,'loading="eager" decoding="async"'); };
const _rslSb=rpSlides; rpSlides=function(S){ const L=_rslSb.apply(this,arguments); try{ const i=L.findIndex(s=>s.k==='intro'); if(i<0) return L;
    const faces=(S.faces||[]).slice(0,8), cov=S.songs&&S.songs[0]&&S.songs[0].s&&S.songs[0].s.coverArt, y=String(S.y||rpYear());
    const R=n=>{ let x=Math.sin(n*9301+49297)*233280; return x-Math.floor(x); };
    const stars=Array.from({length:34},(_,k)=>`<i style="--x:${(R(k)*100).toFixed(1)}%;--y:${(R(k+50)*100).toFixed(1)}%;--s:${(1+R(k+9)*2.2).toFixed(1)}px;--t:${(2+R(k+3)*4).toFixed(1)}s;--d:${(-R(k+7)*6).toFixed(1)}s"></i>`).join('');
    const notes=Array.from({length:7},(_,k)=>`<i style="--x:${8+k*13}%;--t:${7+R(k+21)*5}s;--d:${-R(k+31)*10}s;--r:${(R(k+41)*40-20).toFixed(0)}deg" data-lucide="${['music-2','music','music-4','sparkle'][k%4]}"></i>`).join('');
    const word=(w,o)=>[...w].map((c,j)=>`<span style="--j:${j+o}">${c}</span>`).join('');
    L[i].h=`<div class="rpw" data-testid="replay-intro">
      <div class="rpw-rays" aria-hidden="true"></div><div class="rpw-stars" aria-hidden="true">${stars}</div><div class="rpw-notes" aria-hidden="true">${notes}</div>
      <div class="rpw-stagearea" aria-hidden="true"><div class="rpw-vinyl"><span class="rpw-groove"></span><span class="rpw-label">${cov?img(cov,'h-full w-full object-cover','loading="eager" alt=""').replace('loading="lazy" ',''):''}</span><span class="rpw-shine"></span></div>
        <div class="rpw-orbit">${faces.map((f,k)=>`<span style="--i:${k};--n:${faces.length}">${img(f,'h-full w-full object-cover','alt=""').replace('loading="lazy"','loading="eager"')}</span>`).join('')}</div></div>
      <div class="rpw-copy"><p class="rpw-kick">${esc(S.name||'Hey')}, it&rsquo;s time.</p>
        <h1 class="rpw-title" aria-label="THE REPLAY"><span class="rpw-the">${word('THE',0)}</span><span class="rpw-big">${word('REPLAY',3)}</span></h1>
        <p class="rpw-year" aria-label="${y}">${[...y].map((c,j)=>`<b style="--j:${j}"><em>${c}</em></b>`).join('')}</p>
        <p class="rpw-sub">Your year in music on Treesh</p>
        <span class="rpw-tap"><i data-lucide="hand"></i>Tap to begin</span></div></div>`;
  }catch(e){} return L; };
