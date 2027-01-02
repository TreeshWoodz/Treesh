/* Treesh M.A.D., mounted inside the app (built from mad.html by mad_embed.py) */
window.__madMount=(function(doc,win){ return async function(HOST){ 'use strict';
  const el=doc.createElement('div'); el.id='mad-host'; el.setAttribute('data-testid','mad-host'); el.hidden=true;
  const root=el.attachShadow({mode:'open'}); root.innerHTML='<style></style><mad-html><mad-body tabindex="-1"></mad-body></mad-html>';
  root.querySelector('style').textContent=__MAD_CSS__; const H=root.querySelector('mad-html'), B=root.querySelector('mad-body'); B.innerHTML=__MAD_HTML__;
  const tag=(src,has)=>has()?Promise.resolve():new Promise(r=>{ const s=doc.createElement('script'); s.src=src; s.onload=s.onerror=()=>r(); doc.head.appendChild(s); });
  let L=null; const luc=fetch('https://unpkg.com/lucide@0.460.0/dist/umd/lucide.min.js').then(r=>r.ok?r.text():'').then(t=>{ if(!t) return; const g={}; new Function('self','globalThis','module','exports','define',t)(g,g); L=g.lucide; }).catch(()=>{});
  if(!doc.getElementById('mad-fonts')){ const l=doc.createElement('link'); l.id='mad-fonts'; l.rel='stylesheet'; l.href='https://fonts.googleapis.com/css2?family=Manrope:wght@300..800&family=Special+Gothic+Expanded+One&family=Bebas+Neue&family=Doto:wght@400..900&display=swap'; doc.head.appendChild(l); }
  await Promise.all([luc,tag('https://cdn.jsdelivr.net/npm/sortablejs@1.15.2/Sortable.min.js',()=>!!win.Sortable),tag('https://cdnjs.cloudflare.com/ajax/libs/jsmediatags/3.9.5/jsmediatags.min.js',()=>!!win.jsmediatags)]);
  const pascal=n=>n.replace(/(^|-)([a-z0-9])/g,(m,a,c)=>c.toUpperCase());
  HOST.icons=()=>{ if(!L) return; root.querySelectorAll('i[data-lucide]').forEach(i=>{ const n=i.getAttribute('data-lucide'), d=L.icons[pascal(n)]; if(!d) return; const s=L.createElement(d); for(const a of i.attributes) if(a.name!=='class') s.setAttribute(a.name,a.value); s.setAttribute('class',('lucide lucide-'+n+' '+(i.getAttribute('class')||'')).trim()); i.replaceWith(s); }); };
  HOST.w=()=>el.clientWidth||win.innerWidth; HOST.h=()=>el.clientHeight||win.innerHeight; HOST.rect=x=>{ const r=x.getBoundingClientRect(), t=el.getBoundingClientRect(); return new DOMRect(r.x-t.left,r.y-t.top,r.width,r.height); };
  HOST.visible=()=>el.isConnected&&!el.hidden;
  const real=(o,k)=>{ const v=o[k]; return typeof v==='function'&&!/^[A-Z]/.test(k)?v.bind(o):v; };
  const inDoc=t=>t==='visibilitychange';
  const document=new Proxy(doc,{ get(o,k){ switch(k){ case 'body': return B; case 'documentElement': return H; case 'activeElement': return root.activeElement||B;
      case 'querySelector': case 'querySelectorAll': case 'getElementById': case 'dispatchEvent': return root[k].bind(root);
      case 'addEventListener': case 'removeEventListener': return (t,f,c)=>(inDoc(t)?doc:root)[k](t,f,c); } return real(o,k); }, set(o,k,v){ o[k]=v; return true; } });
  const addEventListener=(t,f,c)=>(t==='scroll'?root:win).addEventListener(t,f,c), removeEventListener=(t,f,c)=>(t==='scroll'?root:win).removeEventListener(t,f,c);
  const window=new Proxy(win,{ get(o,k){ switch(k){ case 'lucide': return L; case 'scrollTo': return H.scrollTo.bind(H); case 'scrollBy': return H.scrollBy.bind(H); case 'addEventListener': return addEventListener; case 'removeEventListener': return removeEventListener; } return real(o,k); } });
  const location={ get pathname(){ return win.location.pathname; }, get hostname(){ return win.location.hostname; }, get protocol(){ return win.location.protocol; }, get href(){ return win.location.href; }, set href(v){ win.location.href=v; }, reload:()=>win.location.reload(), hash:HOST.hash||'', search:HOST.search||'' };
  const history={ replaceState(){ location.hash=''; location.search=''; } };
  HOST.setHash=v=>{ location.hash=v; };
  /* typing and shortcuts in here stay in here */
  ['keydown','keyup','keypress'].forEach(t=>win.addEventListener(t,e=>{ if(!e.isTrusted||!HOST.visible()) return; const p=e.composedPath(), inside=p.includes(el); if(!inside) return; e.stopImmediatePropagation();
    const c=new KeyboardEvent(t,{key:e.key,code:e.code,location:e.location,repeat:e.repeat,isComposing:e.isComposing,keyCode:e.keyCode,which:e.which,charCode:e.charCode,ctrlKey:e.ctrlKey,metaKey:e.metaKey,shiftKey:e.shiftKey,altKey:e.altKey,bubbles:true,cancelable:true}); if(!(inside?p[0]:B).dispatchEvent(c)) e.preventDefault(); },true));
  ['click','pointerdown','pointerup','mousedown','touchstart','touchmove','touchend','wheel','input','change','submit','focusin','contextmenu','dragover','drop','paste'].forEach(t=>el.addEventListener(t,e=>e.stopPropagation(),{passive:true}));
  root.addEventListener('click',e=>{ const x=e.target.closest('[data-mad-exit]'); if(x){ e.preventDefault(); HOST.exit(); } });
  HOST.root=root; HOST.focus=()=>{ try{ B.focus({preventScroll:true}); }catch(e){} };
  HOST.layered=()=>!!root.querySelector('.modal-wrap,.lb,.drawer,.tour-card,.studio:not([hidden]),#lr-menu');
  doc.body.appendChild(el);
/*__MAD_CODE__*/
  return el; }; })(document,window);
