/* ---------- P9zzzs7: sticky notes you can stick anywhere. Many notes, drag + resize, double click / tap opens the Sticky notes board ---------- */
const STK_K='treesh_stickies', STK_COL=['yellow','pink','blue','green','purple','orange'];
const STK={list:LS.get(STK_K,[])||[],sel:null,tap:null};
const stkSave=()=>LS.set(STK_K,STK.list);
const stkPage=()=>state.view||'library';
function stkNew(o){ const n=Object.assign({id:'stk'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),text:'',color:STK_COL[STK.list.length%STK_COL.length],x:.5+(Math.random()-.5)*.2,y:.35+(Math.random()-.5)*.2,w:220,h:200,rot:+(Math.random()*4-2).toFixed(1),page:stkPage(),at:Date.now()},o||{}); STK.list.push(n); stkSave(); stkRender(); return n; }
function stkLayer(){ let L=document.getElementById('stk-layer'); if(!L){ L=document.createElement('div'); L.id='stk-layer'; L.setAttribute('data-testid','sticky-layer'); document.body.appendChild(L); } return L; }
function stkHtml(n){ const t=(n.text||'').trim();
  return `<div class="stk note-${n.color}" data-stk="${n.id}" data-testid="sticky-${n.id}" style="left:${(n.x*100).toFixed(3)}%;top:${(n.y*100).toFixed(3)}%;width:${n.w}px;height:${n.h}px;--r:${n.rot||0}deg" title="Drag to move. Double click to open your notes"><span class="mkw-note-tape" aria-hidden="true"></span>
    <button type="button" class="stk-x" data-stk-x="${n.id}" data-testid="sticky-close-${n.id}" aria-label="Unstick this note"><i data-lucide="x"></i></button>
    <p class="stk-t${t?'':' is-empty'}">${t?esc(t).replace(/\n/g,'<br>'):'Double click to write\u2026'}</p><span class="stk-rs" data-stk-rs="${n.id}" data-testid="sticky-resize-${n.id}" aria-hidden="true"></span></div>`; }
function stkRender(){ const L=stkLayer(), pg=stkPage(); const vis=STK.list.filter(n=>!n.off&&(n.page==='*'||n.page===pg)); L.innerHTML=vis.map(stkHtml).join(''); icons(); }
const _nav9zzzs7=navigate; navigate=function(){ const r=_nav9zzzs7.apply(this,arguments); try{ stkRender(); }catch(e){} return r; };
setTimeout(()=>{ try{ stkRender(); }catch(e){} },800);
/* drag + resize (mouse, pen, finger) */
document.addEventListener('pointerdown',e=>{ const el=e.target&&e.target.closest&&e.target.closest('#stk-layer .stk'); if(!el||e.target.closest('.stk-x')) return; const n=STK.list.find(x=>x.id===el.dataset.stk); if(!n) return; const rs=e.target.closest('.stk-rs');
  e.preventDefault(); const sx=e.clientX, sy=e.clientY, r0=el.getBoundingClientRect(); let moved=false; el.classList.add('is-grab'); el.style.zIndex=++STK.z||(STK.z=10);
  const mv=ev=>{ const dx=ev.clientX-sx, dy=ev.clientY-sy; if(!moved&&Math.hypot(dx,dy)<4) return; moved=true;
    if(rs){ n.w=Math.round(Math.max(140,Math.min(innerWidth-16,r0.width+dx))); n.h=Math.round(Math.max(120,Math.min(innerHeight-16,r0.height+dy))); el.style.width=n.w+'px'; el.style.height=n.h+'px'; }
    else { const l=Math.max(-r0.width*.6,Math.min(innerWidth-r0.width*.4,r0.left+dx)), t=Math.max(0,Math.min(innerHeight-40,r0.top+dy)); n.x=l/innerWidth; n.y=t/innerHeight; el.style.left=(n.x*100)+'%'; el.style.top=(n.y*100)+'%'; } };
  const up=()=>{ document.removeEventListener('pointermove',mv); el.classList.remove('is-grab'); if(moved) stkSave(); };
  document.addEventListener('pointermove',mv); document.addEventListener('pointerup',up,{once:true}); },true);
document.addEventListener('click',e=>{ const x=e.target&&e.target.closest&&e.target.closest('[data-stk-x]'); if(!x) return; e.preventDefault(); e.stopImmediatePropagation(); const n=STK.list.find(s=>s.id===x.dataset.stkX); if(n){ n.off=true; stkSave(); stkRender(); toast('Note unstuck','It\u2019s still on your Sticky notes board'); } },true);
/* double click / double tap opens the board */
function stkTarget(t){ const f=t&&t.closest&&t.closest('#stk-layer .stk'); if(f) return {id:f.dataset.stk}; const w=t&&t.closest&&t.closest('[data-mk-widget="note"]'); if(w&&!document.querySelector('.mk-editing')){ const c=w.closest('[data-mk-id]'); return {wid:c?c.dataset.mkId:null}; } return null; }
document.addEventListener('dblclick',e=>{ if(e.target.closest&&e.target.closest('.stk-x,.stk-rs')) return; const t=stkTarget(e.target); if(!t) return; e.preventDefault(); stkOpen(t); },true);
document.addEventListener('pointerup',e=>{ if(e.pointerType!=='touch') return; const t=stkTarget(e.target); if(!t){ STK.tap=null; return; } const k=t.id||('w'+t.wid), now=Date.now();
  if(STK.tap&&STK.tap.k===k&&now-STK.tap.t<360&&Math.hypot(e.clientX-STK.tap.x,e.clientY-STK.tap.y)<26){ STK.tap=null; setTimeout(()=>stkOpen(t),20); } else STK.tap={k,t:now,x:e.clientX,y:e.clientY}; },true);
/* the board modal */
function stkWidgetNotes(){ const out=[]; try{ Object.keys(mkS().pages||{}).forEach(pg=>{ (mkPage(pg).widgets||[]).forEach(w=>{ if(w.type==='note') out.push({w,pg}); }); }); }catch(e){} return out; }
function stkOpen(t){ t=t||{}; STK.sel=t.id||(t.wid?'w:'+t.wid:null)||(STK.list[0]&&STK.list[0].id)||null; let m=document.getElementById('stkm'); if(!m){ m=document.createElement('div'); m.id='stkm'; document.body.appendChild(m); } m.className='stkm'; stkPaint(); requestAnimationFrame(()=>m.classList.add('is-in')); }
function stkCur(){ const s=STK.sel||''; if(s.startsWith('w:')){ const id=s.slice(2), f=stkWidgetNotes().find(x=>x.w.id===id); return f?{kind:'w',n:f.w,pg:f.pg}:null; } const n=STK.list.find(x=>x.id===s); return n?{kind:'s',n}:null; }
const STK_PAGES=()=>[['*','Every page']].concat((typeof NAV!=='undefined'?NAV:[]).map(n=>[n[0],n[1]]));
function stkPaint(){ const m=document.getElementById('stkm'); if(!m) return; const C=stkCur(), W=stkWidgetNotes();
  const tile=(id,n,lbl,on)=>`<button type="button" class="stkm-tile note-${n.color||'yellow'}${on?' is-on':''}${n.off?' is-off':''}" data-stkm-pick="${id}" data-testid="sticky-board-note-${id.replace(':','-')}" style="--r:${n.rot||0}deg"><span class="stkm-tt">${esc((n.text||'').trim()||'Empty note')}</span><small>${lbl}</small></button>`;
  const pgName=p=>p==='*'?'Every page':((STK_PAGES().find(x=>x[0]===p)||[0,p])[1]);
  const list=STK.list.map(n=>tile(n.id,n,n.off?'Not stuck':'On '+pgName(n.page),C&&C.kind==='s'&&C.n.id===n.id)).join('')+W.map(f=>tile('w:'+f.w.id,f.w,'Widget \u00b7 '+pgName(f.pg),C&&C.kind==='w'&&C.n.id===f.w.id)).join('');
  const ed=C?`<div class="stkm-ed note-${C.n.color||'yellow'}" data-testid="sticky-editor"><span class="mkw-note-tape" aria-hidden="true"></span><textarea id="stkm-text" data-testid="sticky-editor-text" maxlength="600" placeholder="Lyrics, shout-outs, to-dos\u2026">${esc(C.n.text||'')}</textarea></div>
    <div class="stkm-row"><span class="stkm-lb">Colour</span><div class="stkm-cols">${STK_COL.map(c=>`<button type="button" data-stkm-col="${c}" data-testid="sticky-color-${c}" class="stkm-c note-${c}${(C.n.color||'yellow')===c?' is-on':''}" aria-label="${c}"></button>`).join('')}</div></div>
    ${C.kind==='s'?`<div class="stkm-row"><span class="stkm-lb">Stuck on</span><select id="stkm-page" data-testid="sticky-page" class="stkm-sel">${STK_PAGES().map(([v,l])=>`<option value="${esc(v)}"${C.n.page===v?' selected':''}>${esc(l)}</option>`).join('')}</select></div>
    <div class="stkm-acts"><button type="button" data-stkm="toggle" data-testid="sticky-toggle-stuck" class="stkm-b press"><i data-lucide="${C.n.off?'pin':'pin-off'}"></i>${C.n.off?'Stick on screen':'Unstick'}</button><button type="button" data-stkm="del" data-testid="sticky-delete" class="stkm-b is-del press"><i data-lucide="trash-2"></i>Delete</button></div>`
    :`<div class="stkm-acts"><button type="button" data-stkm="popout" data-testid="sticky-popout" class="stkm-b press"><i data-lucide="sticky-note"></i>Stick a copy anywhere</button></div>`}`
    :`<div class="stkm-empty"><i data-lucide="sticky-note"></i><p>No notes yet. Make one and stick it anywhere.</p></div>`;
  m.innerHTML=`<div class="stkm-bd" data-stkm="close"></div><div class="stkm-card" role="dialog" aria-label="Sticky notes" data-testid="sticky-board"><div class="stkm-hd"><span class="stkm-ic"><i data-lucide="sticky-note"></i></span><div class="min-w-0 flex-1"><h3>Sticky notes</h3><small>${STK.list.length+W.length} note${STK.list.length+W.length!==1?'s':''} \u00b7 drag notes anywhere on the screen</small></div><button type="button" data-stkm="new" data-testid="sticky-new" class="stkm-new press"><i data-lucide="plus"></i>New note</button><button type="button" data-stkm="close" data-testid="sticky-board-close" class="stkm-x press" aria-label="Close"><i data-lucide="x"></i></button></div>
    <div class="stkm-body"><div class="stkm-list soft-scroll" data-testid="sticky-board-list">${list||''}</div><div class="stkm-side">${ed}</div></div></div>`;
  icons(); const ta=m.querySelector('#stkm-text'); if(ta) ta.addEventListener('input',()=>{ const c=stkCur(); if(!c) return; c.n.text=ta.value; if(c.kind==='s'){ stkSave(); stkRender(); } else { try{ mkSave(); }catch(e){} } const tt=m.querySelector('.stkm-tile.is-on .stkm-tt'); if(tt) tt.textContent=ta.value.trim()||'Empty note'; });
  const sel=m.querySelector('#stkm-page'); if(sel) sel.addEventListener('change',()=>{ const c=stkCur(); c.n.page=sel.value; c.n.off=false; stkSave(); stkRender(); stkPaint(); }); }
function stkClose(){ const m=document.getElementById('stkm'); if(!m) return; m.classList.remove('is-in'); setTimeout(()=>{ if(!m.classList.contains('is-in')) m.remove(); },260); try{ if(stkWidgetNotes().length&&state.view) renderView(); }catch(e){} }
document.addEventListener('click',e=>{ const t=e.target; if(!t||!t.closest||!t.closest('#stkm')) return; const p=t.closest('[data-stkm-pick]'), c=t.closest('[data-stkm-col]'), a=t.closest('[data-stkm]'); if(!p&&!c&&!a) return; e.preventDefault(); e.stopImmediatePropagation();
  if(p){ STK.sel=p.dataset.stkmPick; stkPaint(); return; } const C=stkCur();
  if(c&&C){ C.n.color=c.dataset.stkmCol; if(C.kind==='s'){ stkSave(); stkRender(); } else { try{ mkSave(); }catch(e){} } stkPaint(); return; }
  const k=a.dataset.stkm; if(k==='close') return stkClose();
  if(k==='new'){ const n=stkNew(); STK.sel=n.id; stkPaint(); setTimeout(()=>{ const ta=document.getElementById('stkm-text'); ta&&ta.focus(); },60); return; }
  if(!C) return;
  if(k==='toggle'){ C.n.off=!C.n.off; if(!C.n.off&&C.n.page!=='*') C.n.page=stkPage(); stkSave(); stkRender(); stkPaint(); }
  else if(k==='del'){ STK.list=STK.list.filter(x=>x!==C.n); stkSave(); stkRender(); STK.sel=STK.list[0]&&STK.list[0].id||null; stkPaint(); toast('Note deleted'); }
  else if(k==='popout'){ const n=stkNew({text:C.n.text||'',color:C.n.color||'yellow'}); STK.sel=n.id; stkPaint(); toast('Stuck on this page','Drag it anywhere'); } },true);
document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&document.getElementById('stkm')&&!(e.target&&e.target.id==='stkm-text'&&false)){ e.stopImmediatePropagation(); stkClose(); } },true);
