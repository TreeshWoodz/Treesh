/* ---------- P9mad: every M.A.D. tool inside the app. The tool itself is chunks/mad.js, loaded on first use ---------- */
const MAD={v:'__MADV__',host:null,busy:null,H:null};
const MAD_TOOLS=[['Music',[['new-song','New song','plus'],['catalog','Songs','library'],['lyrics','Lyrics','mic'],['bulk','Bulk import','files',1],['projects','Projects','folder',1]]],['Icons',[['artists','Artists','users'],['new-artist','New artist','user-plus',1],['models','Models','camera',1],['new-model','New model','user-plus',1]]],['Site',[['blog','Blog','newspaper',1],['new-post','New post','pencil',1],['whatsnew','What\u2019s New','sparkles',1]]],['Review',[['review','Icon review','inbox',1],['prs','Changes','git-pull-request'],['drafts','Drafts','notebook-pen'],['search','Search all','search'],['settings','Sign-in and settings','settings-2']]]];
function madShown(){ return !!MAD.host&&!MAD.host.hidden; }
async function madToken(){ try{ const {data}=await sb.auth.getSession(); const s=data&&data.session; return s?{token:s.access_token,exp:s.expires_at}:null; }catch(e){ return null; } }
function madClose(){ if(!madShown()) return; MAD.host.hidden=true; syncScrollLock(); if(_adm) icvAdmLoad(); }
function madBack(){ if(MAD.H.layered()) MAD.H.root.querySelector('mad-body').dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true})); else madClose(); }
function madLoad(opt){ if(MAD.busy) return MAD.busy; const H=MAD.H=Object.assign({token:madToken,exit:madClose,signIn:()=>{ madClose(); toast('Sign in to Treesh first','Then open M.A.D. again'); sbAuthOpen('signin'); }},opt);
  return MAD.busy=new Promise((ok,no)=>{ if(window.__madMount) return ok(); const s=document.createElement('script'); s.src='chunks/mad.js?v='+MAD.v; s.onload=ok; s.onerror=()=>{ s.remove(); no(new Error('mad chunk')); }; document.head.appendChild(s); }).then(()=>window.__madMount(H)).then(el=>{ MAD.host=el; }).catch(e=>{ MAD.busy=null; const x=document.getElementById('mad-host'); if(x) x.remove(); throw e; }); }
function madWait(fn,n){ return new Promise(r=>{ let i=0; const t=setInterval(()=>{ let v=false; try{ v=fn(); }catch(e){} if(v||++i>(n||60)){ clearInterval(t); r(!!v); } },250); }); }
let _madOpening=false;
madOpen=async function(tg){ tg=tg||{}; if(!madCan()&&tg.type!=='access'&&tg.type!=='signin'){ toast('M.A.D. is for Treesh admins and verified Icons'); return; } if(_madOpening) return; _madOpening=true;
  const first=!MAD.host; if(first) toast('Opening M.A.D.');
  try{ await madLoad({hash:tg.type==='application'?'#application':'',search:tg.search||''}); }catch(e){ console.error(e); toast('Couldn\u2019t open M.A.D.','Check your connection and try again'); return; }finally{ _madOpening=false; }
  const H=MAD.H, A=H.api; MAD.host.hidden=false; syncScrollLock(); H.focus();
  if(tg.type==='application'&&!first){ H.setHash('#application'); A.application(); }
  if(tg.type==='tool') A.open(tg.tool);
  if(tg.type==='song'||tg.type==='artist'){ const ok=await madWait(()=>A.state.catalog.songs.length>0&&(A.state.roster||[]).length>0); if(ok&&madShown()&&A.go(tg)!=='ok') toast('Couldn\u2019t find that in M.A.D.','Search for it in the catalog'); }
  if(tg.type==='access'||(!first?false:stRole()!=='admin'&&!!madIconId())){ await madWait(()=>(A.state.roster||[]).length>0,40); if(madShown()&&!A.role()) A.setIcon(); } };
function madTiles(admin){ return MAD_TOOLS.map(([g,L])=>[g,L.filter(t=>admin||!t[3])]).filter(x=>x[1].length).map(([g,L])=>`<p class="mdt-h">${g}</p><div class="mdt">${L.map(([k,l,ic])=>`<button type="button" data-mad-tool="${k}" data-testid="mad-tool-${k}" class="press"><i data-lucide="${ic}"></i><span>${l}</span></button>`).join('')}</div>`).join(''); }
document.addEventListener('click',e=>{ const b=e.target.closest&&e.target.closest('[data-mad-tool]'); if(b&&!state.mkEdit) madOpen(b.dataset.madTool==='access'?{type:'access'}:{type:'tool',tool:b.dataset.madTool}); });
BK_LIST.unshift(['mad',madShown,madBack]); { const _o=overlaysOpen; overlaysOpen=function(){ return madShown()||_o.apply(this,arguments); }; }
/* admin console: a page with every tool */
{ const _p=admPaint; admPaint=function(){ const r=_p.apply(this,arguments), A=_adm, b=document.querySelector('#adm-rail .icv-rail'); if(!A||!b||stRole()!=='admin') return r; let n=b.querySelector('[data-val="mad"]'); if(!n){ b.insertAdjacentHTML('beforeend','<button type="button" data-act="adm-sec" data-val="mad" data-testid="admin-nav-mad" class="adm-nav press"><i data-lucide="wrench"></i><span class="adm-nl">M.A.D. tools</span></button>'); n=b.lastElementChild; icons(); } const on=!A.q&&A.sec==='mad'; n.classList.toggle('on',on); n.setAttribute('aria-current',on?'page':'false'); return r; }; }
{ const _m=admMainHtml; admMainHtml=function(){ return _adm&&!_adm.q&&_adm.sec==='mad'&&stRole()==='admin'?admHead('M.A.D. tools','Add and edit everything on Treesh.')+madTiles(true):_m.apply(this,arguments); }; }
/* a verified Icon gets the tools they can use on their own card */
{ const _s=sbAccountCardHtml; sbAccountCardHtml=function(){ const h=_s.apply(this,arguments), k='<div class="sba-acts"><button type="button" data-act="mad-open" data-testid="icon-open-mad"'; return h&&h.includes(k)?h.replace(k,madTiles(false)+k):h; }; }
/* people who already have a page can ask for access from the Icons page */
{ const _c=icvCard; icvCard=function(){ const h=_c.apply(this,arguments); return madCan()?h:h+'<button type="button" class="mdt-claim press" data-mad-tool="access" data-testid="icon-claim-page">Already have a page on Treesh? Ask to manage it</button>'; }; }
icvMad=async function(id){ const a=_adm.apps.find(x=>x.id===id); try{ const pics=await icvSign(a); localStorage.setItem('mad_application',JSON.stringify({t:Date.now(),kind:a.kind,data:a.data,pics})); madOpen({type:'application'}); }catch(e){ toast('Couldn\u2019t open M.A.D.',sxErr(e)); } };
/* back from GitHub sign-in */
{ const q=new URLSearchParams(location.search); if(q.get('signin')&&/^(github|denied|cancelled|expired|setup|error)$/.test(q.get('signin'))){ const s=location.search; q.delete('signin'); q.delete('why'); const r=q.toString(); history.replaceState(history.state,'',location.pathname+(r?'?'+r:'')+location.hash); const _i=p9Init; p9Init=function(){ const x=_i.apply(this,arguments); setTimeout(()=>madOpen({type:'signin',search:s}),1200); return x; }; } }
/* ---------- game / page windows: the window header already clears the notch, so the page inside must not leave room for it again ---------- */
const GFI_RE=/env\(\s*safe-area-inset-(top|right|bottom|left)\s*(?:,(?:[^()]|\([^()]*\))*)?\)/g, GFI_K={right:'--gf-sar',bottom:'--gf-sab',left:'--gf-sal'};
const gfiFix=t=>t.replace(GFI_RE,(m,s)=>s==='top'?'0px':`var(${GFI_K[s]},env(safe-area-inset-${s},0px))`);
function gfiRules(L){ for(const r of L){ if(r.style&&r.style.cssText.includes('safe-area-inset')&&!r.style.cssText.includes('--gf-sa')) r.style.cssText=gfiFix(r.style.cssText); if(r.cssRules&&r.cssRules.length) gfiRules(r.cssRules); } }
function gfiRun(d){ for(const s of d.styleSheets){ try{ gfiRules(s.cssRules); }catch(e){} } d.querySelectorAll('[style*="safe-area-inset"]').forEach(e=>{ if(!e.style.cssText.includes('--gf-sa')) e.style.cssText=gfiFix(e.style.cssText); }); }
function gfiDoc(){ const f=document.getElementById('gf-frame'); try{ const d=f&&f.contentDocument; return d&&d.documentElement&&d.URL!=='about:blank'?d:null; }catch(e){ return null; } }
function gfiSync(){ const d=gfiDoc(); if(!d) return; gfiRun(d); const min=!!(state.gameFrame&&state.gameFrame.min); Object.values(GFI_K).forEach(k=>min?d.documentElement.style.setProperty(k,'0px'):d.documentElement.style.removeProperty(k));
  if(!d._gfi){ d._gfi=1; let t=0; new d.defaultView.MutationObserver(ms=>{ if(!t&&ms.some(m=>[...m.addedNodes].some(n=>/^(STYLE|LINK)$/.test(n.nodeName)))) t=setTimeout(()=>{ t=0; gfiRun(d); },120); }).observe(d.documentElement,{childList:true,subtree:true}); } }
{ const _l=gfLoaded; gfLoaded=function(){ const r=_l.apply(this,arguments); gfiSync(); [400,1500,4000].forEach(t=>setTimeout(gfiSync,t)); return r; }; const _t=gameFrameToggleMin; gameFrameToggleMin=function(){ const r=_t.apply(this,arguments); gfiSync(); return r; }; }
