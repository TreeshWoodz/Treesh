/* ---------- P9mad: the M.A.D. window, opened from account settings only. The tool is chunks/mad.js, loaded on first use; the in-place editors (p9ine.js) use the same file without showing it ---------- */
const MAD={v:'__MADV__',host:null,busy:null,H:null};
function madShown(){ return !!MAD.host&&!MAD.host.hidden; }
async function madToken(){ try{ const {data}=await sb.auth.getSession(); const s=data&&data.session; return s?{token:s.access_token,exp:s.expires_at}:null; }catch(e){ return null; } }
function madClose(){ if(!madShown()) return; MAD.host.hidden=true; syncScrollLock(); }
function madBack(){ if(MAD.H.layered()) MAD.H.root.querySelector('mad-body').dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true})); else madClose(); }
async function madLoad(search){ const tk=await madToken(); if(MAD.H) MAD.H.tk=tk; if(MAD.busy) return MAD.busy; const H=MAD.H={tk,team:madAdm(),exit:madClose,hash:'',search:search||''};
  return MAD.busy=new Promise((ok,no)=>{ if(window.__madMount) return ok(); const s=document.createElement('script'); s.src='chunks/mad.js?v='+MAD.v; s.onload=ok; s.onerror=()=>{ s.remove(); no(new Error('Couldn\u2019t load the editor. Check your connection and try again.')); }; document.head.appendChild(s); }).then(()=>window.__madMount(H)).then(el=>{ MAD.host=el; }).catch(e=>{ MAD.busy=null; const x=document.getElementById('mad-host'); if(x) x.remove(); throw e; }); }
let _madOpening=false;
madOpen=async function(search){ search=typeof search==='string'?search:''; if(!madCan()&&!search){ toast('M.A.D. is for Treesh admins and verified Icons'); return; } if(_madOpening) return; _madOpening=true; if(!MAD.host) toast('Opening M.A.D.');
  try{ await madLoad(search); if(!madAdm()) await ineAuth().catch(()=>{}); MAD.host.hidden=false; syncScrollLock(); MAD.H.focus(); }catch(e){ console.error(e); toast('Couldn\u2019t open M.A.D.',e.message); }finally{ _madOpening=false; } };
BK_LIST.unshift(['mad',madShown,madBack]); { const _o=overlaysOpen; overlaysOpen=function(){ return madShown()||_o.apply(this,arguments); }; }
/* back from GitHub sign-in, which starts in that window */
{ const q=new URLSearchParams(location.search); if(q.get('signin')&&/^(github|denied|cancelled|expired|setup|error)$/.test(q.get('signin'))){ const s=location.search; q.delete('signin'); q.delete('why'); const r=q.toString(); history.replaceState(history.state,'',location.pathname+(r?'?'+r:'')+location.hash); const _i=p9Init; p9Init=function(){ const x=_i.apply(this,arguments); setTimeout(()=>{ const k=new URLSearchParams(s).get('signin'), u=sessionStorage.getItem('treesh_adm_gh'); sessionStorage.removeItem('treesh_adm_gh'); if(u) admBack(k); else madOpen(s); },2200); return x; }; } }
/* ---------- game / page windows: the window header already clears the notch, so the page inside must not leave room for it again ---------- */
const GFI_RE=/env\(\s*safe-area-inset-(top|right|bottom|left)\s*(?:,(?:[^()]|\([^()]*\))*)?\)/g, GFI_K={right:'--gf-sar',bottom:'--gf-sab',left:'--gf-sal'};
const gfiFix=t=>t.replace(GFI_RE,(m,s)=>s==='top'?'0px':`var(${GFI_K[s]},env(safe-area-inset-${s},0px))`);
function gfiRules(L){ for(const r of L){ if(r.style&&r.style.cssText.includes('safe-area-inset')&&!r.style.cssText.includes('--gf-sa')) r.style.cssText=gfiFix(r.style.cssText); if(r.cssRules&&r.cssRules.length) gfiRules(r.cssRules); } }
function gfiRun(d){ for(const s of d.styleSheets){ try{ gfiRules(s.cssRules); }catch(e){} } d.querySelectorAll('[style*="safe-area-inset"]').forEach(e=>{ if(!e.style.cssText.includes('--gf-sa')) e.style.cssText=gfiFix(e.style.cssText); }); }
function gfiDoc(){ const f=document.getElementById('gf-frame'); try{ const d=f&&f.contentDocument; return d&&d.documentElement&&d.URL!=='about:blank'?d:null; }catch(e){ return null; } }
function gfiSync(){ const d=gfiDoc(); if(!d) return; gfiRun(d); const min=!!(state.gameFrame&&state.gameFrame.min); Object.values(GFI_K).forEach(k=>min?d.documentElement.style.setProperty(k,'0px'):d.documentElement.style.removeProperty(k));
  if(!d._gfi){ d._gfi=1; let t=0; new d.defaultView.MutationObserver(ms=>{ if(!t&&ms.some(m=>[...m.addedNodes].some(n=>/^(STYLE|LINK)$/.test(n.nodeName)))) t=setTimeout(()=>{ t=0; gfiRun(d); },120); }).observe(d.documentElement,{childList:true,subtree:true}); } }
{ const _l=gfLoaded; gfLoaded=function(){ const r=_l.apply(this,arguments); gfiSync(); [400,1500,4000].forEach(t=>setTimeout(gfiSync,t)); return r; }; const _t=gameFrameToggleMin; gameFrameToggleMin=function(){ const r=_t.apply(this,arguments); gfiSync(); return r; }; }
