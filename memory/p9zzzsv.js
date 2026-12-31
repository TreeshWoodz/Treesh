/* ---------- P9zzzsv: long song titles in the player scroll (marquee); tap shows the whole title for 10s ---------- */
function npmqSync(){ const h=document.querySelector('#np [data-testid="np-title"]'); if(!h) return; const cs=curSong(), hasE=!!(cs&&cs.explicit&&(h.querySelector('.np9-e')||(h.parentElement&&h.parentElement.querySelector(':scope > .np9-e')))); const strip=()=>{ const c=h.cloneNode(true); c.querySelectorAll('.np9-e').forEach(x=>x.remove()); return c.textContent; }; const txt=(h.dataset.mqT!=null&&h.querySelector('.npmq-t'))?h.dataset.mqT:strip(); const EB=hasE?'<span class="np9-e np9-e-in" role="img" aria-label="Explicit" data-testid="np-explicit-tag">E</span>':'';
  if(hasE&&h.parentElement){ const sib=h.parentElement.querySelector(':scope > .np9-e'); if(sib) sib.remove(); }
  if(h.dataset.mqT===txt&&h.dataset.mqW==h.clientWidth) return;
  h.dataset.mqT=txt; h.dataset.mqW=h.clientWidth; h.classList.remove('np-mq','np-fit'); h.classList.add('np-mq-m'); h.innerHTML=esc(txt)+EB; const over=h.scrollWidth>h.clientWidth+2; h.classList.remove('np-mq-m');
  if(!over){ h.classList.toggle('np-fit',hasE); return; } const e=esc(txt)+EB; h.innerHTML=`<span class="npmq-t"><span>${e}</span><span class="npmq-dup" aria-hidden="true">${e.replace(' data-testid="np-explicit-tag"','')}</span></span>`; h.classList.add('np-mq'); h.setAttribute('title',txt); h.dataset.mqW=h.clientWidth;
  const w=h.querySelector('.npmq-t > span').offsetWidth; h.style.setProperty('--mq-d',Math.max(8,(w+48)/38)+'s'); }
(function(){ let q=0; const go=()=>{ q=0; try{ npmqSync(); }catch(e){} }; const kick=()=>{ if(!q) q=requestAnimationFrame(go); };
  const start=()=>{ const np=document.getElementById('np'); if(!np) return setTimeout(start,500); new MutationObserver(kick).observe(np,{childList:true,subtree:true,characterData:true}); kick(); }; start();
  addEventListener('resize',()=>{ const h=document.querySelector('#np [data-testid="np-title"]'); if(h) h.dataset.mqW=''; kick(); },{passive:true});
  document.addEventListener('click',e=>{ const h=e.target.closest&&e.target.closest('#np [data-testid="np-title"].np-mq'); if(!h) return; e.preventDefault(); e.stopPropagation(); clearTimeout(h._mqT);
    if(h.classList.contains('is-full')){ h.classList.remove('is-full'); return; } h.classList.add('is-full'); h._mqT=setTimeout(()=>h.classList.remove('is-full'),10000); },true); })();
