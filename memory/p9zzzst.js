/* keep --fill in sync on every range slider */
(function(){ const fill=r=>{ const a=+r.min||0, b=r.max===''?100:+r.max, v=+r.value; r.style.setProperty('--fill',(b>a?Math.max(0,Math.min(100,(v-a)/(b-a)*100)):0)+'%'); };
  document.addEventListener('input',e=>{ const t=e.target; if(t&&t.type==='range') fill(t); },true);
  let q=0; const scan=()=>{ q=0; document.querySelectorAll('input[type=range]').forEach(r=>{ if(!r.classList.contains('rx')&&!r.classList.contains('rx-no')) r.classList.add(r.matches('.fader-v,.np9-range,#np input,.eq-track input,.acx-sl input,[orient=vertical]')?'rx-no':'rx'); fill(r); }); };
  new MutationObserver(()=>{ if(!q) q=requestAnimationFrame(scan); }).observe(document.documentElement,{childList:true,subtree:true});
  const d=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value'); Object.defineProperty(HTMLInputElement.prototype,'value',{configurable:true,get(){ return d.get.call(this); },set(v){ d.set.call(this,v); if(this.type==='range') fill(this); }});
  scan(); })();
