/* ---------- P9zzzsj: settings reorganized into clear groups + search across every setting ---------- */
SET_TABS.length=0; SET_TABS.push(['appearance','Look & theme','palette'],['audio','Player & sound','audio-lines'],['layout','Layout & motion','layout-dashboard'],['voice','Alerts & voice','bell-ring'],['account','Account & privacy','shield-check'],['access','Accessibility','accessibility'],['system','About','info']);
['layout','motion','access','sleep','lyrics'].forEach(k=>delete SET_TAB_ALIAS[k]); Object.assign(SET_TAB_ALIAS,{motion:'layout',sleep:'audio',lyrics:'audio',display:'appearance',personalize:'appearance',about:'system',privacy:'account',notifications:'voice'});
const SETJ_OLD=['appearance','audio','voice','account','system'];
const SETJ_MAP={'settings-glass':'appearance','settings-appearance':'appearance','settings-display':'appearance','settings-personalize':'appearance',
  'settings-player-look':'audio','settings-lyric-theme':'audio','settings-player-controls':'audio','settings-audio':'audio','settings-lyrics|artist':'audio','settings-sleep':'audio',
  'settings-layout':'layout','settings-navigation':'layout','settings-lyrics|motion':'layout',
  'settings-notifications':'voice','settings-voice':'voice',
  'sb-account-card':'account','settings-privacy':'account','settings-storage':'account',
  'settings-accessibility':'access','settings-about':'system','settings-danger':'system'};
const SETJ_INFO={appearance:'Theme, colors, text and fonts',audio:'Now Playing, lyrics, sound and sleep timer',layout:'Page layouts, navigation and animations',voice:'Notifications and the voice assistant',account:'Your account, app lock and saved data',access:'Contrast, motion and text sizing',system:'Version, help and reset'};
function setjKey(el){ const t=el.dataset.testid||''; if(t==='settings-lyrics'){ const h=((el.querySelector('h2,h3')||{}).textContent||'').toLowerCase(); return 'settings-lyrics|'+(h.indexOf('artist')>=0?'artist':h.indexOf('motion')>=0?'motion':'other'); } return t; }
function setjSecs(){ const seen=new Set(), out=[]; const keep=state.settingsTab;
  SETJ_OLD.forEach(old=>{ state.settingsTab=old; let h=''; try{ h=_vsSj.apply(this,[]); }catch(e){ console.warn('settings',old,e); } const t=document.createElement('template'); t.innerHTML=h; const p=t.content.querySelector('[data-testid^="settings-panel-"]'); if(!p) return;
    [...p.children].forEach(c=>{ if(c.classList.contains('hidden')||!c.innerHTML.trim()) return; const k=setjKey(c); if(k&&seen.has(k)) return; if(k) seen.add(k); const to=SETJ_MAP[k]||(k==='settings-lyrics|other'?'layout':old); out.push({k,to,el:c}); }); });
  state.settingsTab=keep; return out; }
const _vsSj=viewSettings; viewSettings=function(){ const tab=setTabNorm(state.settingsTab); state.settingsTab=tab; const q=(state.setQ||'').trim().toLowerCase();
  const all=setjSecs(), skel=document.createElement('template'); skel.innerHTML=_vsSj.apply(this,arguments); state.settingsTab=tab;
  const panel=skel.content.querySelector('[data-testid^="settings-panel-"]'); if(!panel) return skel.innerHTML;
  const order=Object.keys(SETJ_MAP); const list=q?all.filter(s=>s.el.textContent.toLowerCase().indexOf(q)>=0):all.filter(s=>s.to===tab).sort((a,b)=>{ const i=order.indexOf(a.k), j=order.indexOf(b.k); return (i<0?99:i)-(j<0?99:j); });
  panel.innerHTML=''; panel.setAttribute('data-testid','settings-panel-'+(q?'search':tab));
  const meta=SET_TABS.find(x=>x[0]===tab);
  panel.insertAdjacentHTML('beforeend',q?`<div class="setj-intro" data-testid="settings-search-summary"><i data-lucide="search"></i><span><b>${list.length} ${list.length===1?'section':'sections'}</b> match \u201c${esc(state.setQ.trim())}\u201d</span></div>`:`<div class="setj-intro" data-testid="settings-group-intro"><i data-lucide="${meta?meta[2]:'settings'}"></i><span><b>${esc(meta?meta[1]:'Settings')}</b>${esc(SETJ_INFO[tab]||'')}</span></div>`);
  list.forEach((s,i)=>{ s.el.classList.remove('hidden'); s.el.style.setProperty('--sj',Math.min(i,8)*45+'ms'); s.el.classList.add('setj-sec'); if(q){ const g=SET_TABS.find(x=>x[0]===s.to); s.el.insertAdjacentHTML('afterbegin',`<button type="button" data-act="setj-go" data-val="${s.to}" class="setj-where press" data-testid="settings-search-go-${esc(s.k.replace(/\|/g,'-'))}"><i data-lucide="${g?g[2]:'settings'}"></i>${esc(g?g[1]:'')}<i data-lucide="arrow-up-right"></i></button>`); } panel.appendChild(s.el); });
  if(!list.length) panel.insertAdjacentHTML('beforeend',`<div class="gmr-empty" data-testid="settings-search-empty"><i data-lucide="search-x"></i><p>No settings match that. Try a different word, like \u201ctheme\u201d, \u201clyrics\u201d or \u201cnotifications\u201d.</p></div>`);
  const bar=skel.content.querySelector('[data-testid="settings-tabs"]');
  if(bar){ bar.insertAdjacentHTML('beforebegin',`<label class="setj-search" data-testid="settings-search"><i data-lucide="search"></i><input id="setj-q" type="search" placeholder="Search settings" autocomplete="off" value="${esc(state.setQ||'')}" data-testid="settings-search-input" aria-label="Search settings">${q?'<button type="button" data-act="setj-clear" aria-label="Clear search" data-testid="settings-search-clear" class="press"><i data-lucide="x"></i></button>':''}</label>`); if(q) bar.classList.add('setj-dim'); }
  return skel.innerHTML; };
let _setjT=0;
document.addEventListener('input',e=>{ if(!e.target||e.target.id!=='setj-q') return; state.setQ=e.target.value; clearTimeout(_setjT); _setjT=setTimeout(()=>{ const pos=e.target.selectionStart; renderView(); const n=document.getElementById('setj-q'); if(n){ n.focus(); try{ n.setSelectionRange(pos,pos); }catch(x){} } },220); },true);
document.addEventListener('click',e=>{ const b=e.target&&e.target.closest&&e.target.closest('[data-act="setj-go"],[data-act="setj-clear"],[data-testid^="settings-tab-"]'); if(!b) return;
  if(b.dataset.act==='setj-go'){ e.preventDefault(); e.stopImmediatePropagation(); state.setQ=''; state.settingsTab=b.dataset.val; renderView(); scrollTo({top:0,behavior:'smooth'}); return; }
  if(b.dataset.act==='setj-clear'){ e.preventDefault(); e.stopImmediatePropagation(); state.setQ=''; renderView(); return; }
  if(state.setQ){ state.setQ=''; } },true);
/* Surface colors were removed from Settings: clear any saved ones so they don't stick with no way to change them */
try{ if(state.navColor||state.topbarColor||state.rowColor){ state.navColor=state.topbarColor=state.rowColor=''; LS.set('treesh_nav_color',''); LS.set('treesh_topbar_color',''); LS.set('treesh_row_color',''); applyCustomColors(); } }catch(e){}
