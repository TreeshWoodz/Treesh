/* ---------- P9zzzn: desktop player sections: discovery rows live in the player (scroll down), Up Next stays in the queue, lyrics become a live auto-scrolling window ---------- */
const DNP_X=[['genre','disc-3',s=>'More '+esc(qxTitle(s.genre)),'Same genre'],['feat','mic-vocal',s=>'Featuring '+esc(s.artist),'Other tracks they appear on'],['written','pen-line',s=>'Written by '+esc(s.artist),'Writing credits'],['mixed','sliders-horizontal',s=>'Mixed &amp; mastered by '+esc(s.artist),'Mix and master credits']];
(function(){ const i=DNP_TABS.findIndex(t=>t[0]==='queue'); if(i>=0) DNP_TABS.splice(i,1); DNP_TABS.push(['genre','Genre'],['feat','Features'],['written','Writing'],['mixed','Mixing']); })();
const _dsec9zzzn=dnpSections; dnpSections=function(s){ let h=_dsec9zzzn.apply(this,arguments);
  h=h.replace(/<section class="dnp-sec" id="dnp-queue"[\s\S]*?<\/section>/,'').replace('<i data-lucide="maximize-2"></i>Full screen</button>','<i data-lucide="maximize-2"></i>Expand</button>');
  const L=qxLists(s), sim=new Set(dnpSimilar(s).map(x=>x.id)); L.genre=L.genre.filter(x=>!sim.has(x.id));
  const add=DNP_X.map(([id,ic,tf,sub])=>{ const items=(L[id]||[]).slice(0,12); return items.length?dnpSec(id,ic,tf(s),sub+' \u00b7 '+items.length+' track'+(items.length!==1?'s':''),'',`<div class="dnp-grid">${items.map((x,i)=>dnpCard(x,id,s,i)).join('')}</div>`):''; }).join('');
  const j=h.lastIndexOf('<p class="dnp-end">'); return j<0?h+add:h.slice(0,j)+add+h.slice(j); };
const qxDesk=matchMedia('(min-width:1024px)');
const _qxm9zzzn=qxMount; qxMount=function(){ if(qxDesk.matches){ const m=document.querySelector('#queue .qx-more'); if(m) m.remove(); return; } return _qxm9zzzn.apply(this,arguments); };
/* live lyrics window */
const DLY={user:0};
function dlyBox(){ return document.querySelector('#np .np9.dnp .dnp-sec[data-dnp-sec="lyrics"] .dnp-sb'); }
function dlyFollow(instant){ const c=dlyBox(); if(!c||Date.now()-DLY.user<2600) return; const l=c.querySelector('.dnp-ly-l.is-now')||c.querySelector('.dnp-ly-l'); if(!l) return;
  const y=l.offsetTop-c.clientHeight/2+l.offsetHeight/2; if(Math.abs(c.scrollTop-y)<2) return; c.scrollTo({top:Math.max(0,y),behavior:instant||dnpReduced()?'auto':'smooth'}); }
const _dlt9zzzn=dnpLyTick; dnpLyTick=function(){ const was=_dnp.li, r=_dlt9zzzn.apply(this,arguments); if(_dnp.li!==was) dlyFollow(false); return r; };
const _rnp9zzzn=renderNP; renderNP=function(){ const r=_rnp9zzzn.apply(this,arguments); try{ const c=dlyBox(); if(c&&c.querySelector('.dnp-ly-l')){ c.classList.add('dly-win'); c.setAttribute('data-testid','dnp-lyrics-window'); requestAnimationFrame(()=>dlyFollow(true)); } }catch(e){} return r; };
window.addEventListener('wheel',e=>{ const c=e.target&&e.target.closest&&e.target.closest('#np .dly-win'); if(!c) return; const dn=e.deltaY>0, can=dn?c.scrollTop+c.clientHeight<c.scrollHeight-1:c.scrollTop>0; if(!can) return; DLY.user=Date.now(); e.stopPropagation(); },{capture:true,passive:true});
window.addEventListener('pointerdown',e=>{ if(e.target&&e.target.closest&&e.target.closest('#np .dly-win')) DLY.user=Date.now(); },true);
