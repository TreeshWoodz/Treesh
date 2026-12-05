/* ---------- P9zzy: admins edit Starlites (anyone's, their own too) + announcements open in full, can be edited or ended ---------- */
const ST_MAX_ADD=1000000, ST_MAX_SET=10000000, stN=n=>Math.round(+n||0).toLocaleString();
let _sted=null;
const stedNum=v=>{ const n=Number(String(v==null?'':v).replace(/[^\d-]/g,'')); return String(v).trim()!==''&&Number.isInteger(n)?n:null; };
function stedAfter(S){ const n=stedNum(S.amt); if(n==null) return null; if(S.mode==='set') return Math.max(0,n); return S.bal==null?null:Math.max(0,S.bal+n); }
function stedErr(S){ const n=stedNum(S.amt); if(n==null) return 'Enter a whole number'; if(S.mode==='add'&&(n===0||Math.abs(n)>ST_MAX_ADD)) return 'Add or remove between 1 and 1,000,000'; if(S.mode==='set'&&(n<0||n>ST_MAX_SET)) return 'Set a balance between 0 and 10,000,000'; return null; }
function stedWhat(S){ const n=stedNum(S.amt)||0, who=S.self?'your':S.handle+'\u2019s'; if(S.mode==='set') return 'Set '+who+' Starlites to '+stN(Math.max(0,n)); return (n<0?'Remove '+stN(-n)+' Starlites from ':'Add '+stN(n)+' Starlites to ')+(S.self?'your balance':S.handle); }
function stedHtml(){ const S=_sted, b=S.busy?' disabled':'', aft=stedAfter(S), er=S.err;
  const balTxt=S.bal==null?'<b class="font-doto" data-testid="stars-editor-balance">?</b><small>Not shared from their device yet</small>':`<b class="font-doto" data-testid="stars-editor-balance">${stN(S.bal)}</b><small>${S.self?'Your balance on this device':'Last shared by their device'}</small>`;
  const top=`<header class="sted-top"><span class="sted-ic"><i data-lucide="sparkles"></i></span><span class="min-w-0 flex-1"><b id="sted-t">${S.self?'Edit your Starlites':'Edit Starlites'}</b><small class="clamp-1">${esc(S.self?'Only admins can do this':S.name+' \u00b7 '+S.handle)}</small></span><button type="button" data-act="sted-close" class="sted-x press" aria-label="Close" data-testid="stars-editor-close"${b}><i data-lucide="x"></i></button></header>`;
  if(S.step==='confirm') return top+`<div class="sted-body" data-testid="stars-editor-confirm"><p class="sted-q">${esc(stedWhat(S))}?</p><p class="sted-qs">${aft!=null?'New balance: <b data-testid="stars-editor-confirm-after">'+stN(aft)+'</b>. ':''}${S.self?'It updates on this device right away.':'They get a notification, and it updates on their device the next time Treesh is open.'}${S.why.trim()?'<br>Reason: '+esc(S.why.trim()):''}</p>${er?`<p class="sted-err" role="alert" data-testid="stars-editor-error">${esc(er)}</p>`:''}
    <div class="sted-foot"><button type="button" data-act="sted-back" class="sba-btn lg press" data-testid="stars-editor-back"${b}>Back</button><button type="button" data-act="sted-go" class="sba-btn is-primary lg press${S.busy?' is-busy':''}" data-testid="stars-editor-save"${b}><i data-lucide="loader-circle" class="sba-spin"></i>${S.busy?'Saving\u2026':'<i data-lucide="check"></i>Confirm'}</button></div></div>`;
  const chips=(S.mode==='set'?[0,100,500,1000]:[-100,-10,10,50,100]).map(n=>`<button type="button" data-act="sted-chip" data-n="${n}" class="adm-chip press" data-testid="stars-editor-chip-${n}"${b}>${S.mode==='set'?stN(n):(n>0?'+':'\u2212')+stN(Math.abs(n))}</button>`).join('');
  return top+`<div class="sted-body"><div class="sted-bal">${balTxt}</div>
    <div class="adm-chips sted-mode" role="radiogroup" aria-label="How" data-testid="stars-editor-mode">${[['add','Add or remove'],['set','Set exact']].map(([k,l])=>`<button type="button" role="radio" aria-checked="${S.mode===k}" data-act="sted-mode" data-val="${k}" class="adm-chip press${S.mode===k?' on':''}" data-testid="stars-editor-mode-${k}"${b}>${l}</button>`).join('')}</div>
    <label class="sba-f"><span>${S.mode==='set'?'New balance':'Amount <i class="tsf-opt">use \u2212 to remove</i>'}</span><input id="sted-amt" type="text" inputmode="numeric" autocomplete="off" value="${esc(S.amt)}" placeholder="${S.mode==='set'?'e.g. 250':'e.g. 50 or -20'}" data-testid="stars-editor-amount"${b}></label>
    <div class="adm-chips sted-chips" data-testid="stars-editor-chips">${chips}</div>
    <label class="sba-f"><span>Reason <i class="tsf-opt">optional, they see it</i></span><input id="sted-why" type="text" maxlength="120" autocomplete="off" value="${esc(S.why)}" placeholder="Contest prize, refund, correction\u2026" data-testid="stars-editor-reason"${b}></label>
    <p class="sted-prev" data-testid="stars-editor-preview">${stedPrevTxt(S)}</p>
    <div class="sted-foot"><button type="button" data-act="sted-close" class="sba-btn lg press" data-testid="stars-editor-cancel"${b}>Cancel</button><button type="button" data-act="sted-review" class="sba-btn is-primary lg press" data-testid="stars-editor-review"${stedErr(S)?' disabled':''}><i data-lucide="arrow-right"></i>Review</button></div></div>`; }
function stedPrevTxt(S){ const e=stedErr(S); if(e) return String(S.amt).trim()?esc(e):'&nbsp;'; const a=stedAfter(S); return a!=null?'New balance: <b>'+stN(a)+'</b>':esc(stedWhat(S)); }
function stedPaint(){ let r=document.getElementById('sted-root'); if(!_sted){ if(r){ r.classList.add('is-out'); setTimeout(()=>r.remove(),240); } return; }
  const fresh=!r; if(fresh){ r=document.createElement('div'); r.id='sted-root'; r.className='sted is-in'; r.innerHTML='<div class="sted-bg" data-act="sted-close"></div><div class="sted-card" role="dialog" aria-modal="true" aria-labelledby="sted-t" data-testid="stars-editor"></div>'; document.body.appendChild(r); }
  const ae=document.activeElement, fid=ae&&/^sted-(amt|why)$/.test(ae.id||'')?ae.id:null, ss=fid?[ae.selectionStart,ae.selectionEnd]:null;
  r.querySelector('.sted-card').innerHTML=stedHtml(); icons();
  if(fresh) requestAnimationFrame(()=>requestAnimationFrame(()=>r.classList.remove('is-in')));
  const f=fid?document.getElementById(fid):fresh?document.getElementById('sted-amt'):null; if(f) try{ f.focus({preventScroll:true}); if(ss) f.setSelectionRange(ss[0],ss[1]); }catch(e){} }
function stedOpen(o){ if(stRole()!=='admin'){ toast('Only Treesh admins can change Starlites'); return; } _sted=Object.assign({mode:'add',amt:'',why:'',step:'edit',busy:false,err:null},o); stedPaint(); }
function stedClose(){ if(_sted&&_sted.busy) return; _sted=null; stedPaint(); }
async function stedGo(){ const S=_sted; if(!S||S.busy) return; const e=stedErr(S); if(e){ S.err=e; stedPaint(); return; }
  S.busy=true; S.err=null; stedPaint();
  try{ await sxRpc('staff_set_starlites',{target:S.id,mode:S.mode,amount:stedNum(S.amt),reason:S.why.trim()||null}); if(_sted!==S) return;
    const what=stedWhat(S); S.busy=false; _sted=null; stedPaint(); toast('Starlites updated',what);
    if(S.self){ try{ await stLoad(true); }catch(x){} } if(S.from==='mod'){ try{ modReload(); }catch(x){} } }
  catch(x){ if(_sted!==S) return; S.busy=false; S.err=/staff_set_starlites|Could not find/i.test(String(x&&x.message||x))?'Run supabase_update_p9zzy.sql in Supabase first.':sxErr(x); stedPaint(); } }
document.addEventListener('click',e=>{ const t=e.target&&e.target.closest&&e.target.closest('[data-act^="sted-"],[data-act="mod-stars"],[data-act="stars-admin-edit"]'); if(!t) return; const a=t.dataset.act, S=_sted;
  if(a==='mod-stars'||a==='stars-admin-edit'){ e.preventDefault(); e.stopImmediatePropagation(); if(a==='stars-admin-edit'){ const u=sbUser(), me=stMe()||{}, p=(me.profile||{}); if(!u){ toast('Sign in first'); return; } stedOpen({id:u.id,name:p.display_name||'You',handle:'@'+(p.username||'you'),bal:+state.stars.points||0,self:true}); return; }
    const d=modT(); if(!d) return; const st=d.data&&d.data.stats, me=sbUser(); stedOpen({id:d.id,name:d.display_name||d.username,handle:'@'+d.username,bal:me&&me.id===d.id?(+state.stars.points||0):st&&st.points!=null?+st.points||0:null,self:!!(me&&me.id===d.id),from:'mod'}); return; }
  if(!S) return; e.preventDefault();
  if(a==='sted-close'){ stedClose(); return; }
  if(a==='sted-mode'){ if(S.mode!==t.dataset.val){ S.mode=t.dataset.val==='set'?'set':'add'; S.amt=''; S.err=null; stedPaint(); } return; }
  if(a==='sted-chip'){ const n=+t.dataset.n; S.amt=String(S.mode==='set'?n:(stedNum(S.amt)||0)+n); S.err=null; stedPaint(); return; }
  if(a==='sted-review'){ const er=stedErr(S); S.err=er; if(!er) S.step='confirm'; stedPaint(); return; }
  if(a==='sted-back'){ S.step='edit'; S.err=null; stedPaint(); return; }
  if(a==='sted-go') stedGo(); },true);
document.addEventListener('input',e=>{ const t=e.target, S=_sted; if(!S||!t||!/^sted-(amt|why)$/.test(t.id||'')) return; if(t.id==='sted-amt') S.amt=t.value; else S.why=t.value;
  const p=document.querySelector('[data-testid="stars-editor-preview"]'); if(p) p.innerHTML=stedPrevTxt(S); const r=document.querySelector('[data-testid="stars-editor-review"]'); if(r) r.disabled=!!stedErr(S); });
window.addEventListener('keydown',e=>{ if(!_sted) return; if(e.key==='Escape'){ e.stopImmediatePropagation(); stedClose(); } else if(e.key==='Enter'&&e.target&&/^sted-(amt|why)$/.test(e.target.id||'')){ e.preventDefault(); const r=document.querySelector('[data-testid="stars-editor-review"]'); if(r&&!r.disabled) r.click(); } },true);

/* moderation sheet: Starlites row on the Content tab */
const _mqc9zzy=mqcHtml; mqcHtml=function(d){ const h=_mqc9zzy.apply(this,arguments); const st=d.data&&d.data.stats, me=sbUser(), self=!!(me&&me.id===d.id), bal=self?(+state.stars.points||0):st&&st.points!=null?+st.points||0:null, adm=stRole()==='admin';
  const row=`<div class="mqc-row" data-testid="mod-c-stars"><span class="mqc-ic is-gold"><i data-lucide="sparkles"></i></span><span class="mqc-tx"><b>Starlites</b><small data-testid="mod-c-stars-balance">${bal==null?'Not shared yet':stN(bal)+' Starlites'}</small></span><span class="mqc-b">${adm?`<button type="button" data-act="mod-stars" data-testid="mod-c-stars-edit" class="sba-btn press"${_mod&&_mod.busy?' disabled':''}><i data-lucide="pencil"></i>Edit</button>`:'<em class="mqc-none">Admins only</em>'}</span></div>`;
  return h.replace('data-testid="mod-content-list">','data-testid="mod-content-list">'+row); };
MOD_ACT.starlites=['sparkles','changed the Starlites of']; ADM_C.starlites='is-amber'; try{ const F=ADM_F.find(x=>x[0]==='edit'); if(F&&F[2]&&!F[2].includes('starlites')) F[2].push('starlites'); }catch(e){}

/* their device: apply each Starlites change once */
function stOpsApply(ops){ const done=LS.get('treesh_star_ops',[])||[], seen=new Set(done), st=state.stars; let last=null, net=0;
  ops.forEach(op=>{ if(!op||!op.id||seen.has(op.id)) return; const a=Math.round(+op.amount||0), before=+st.points||0, after=op.mode==='set'?Math.max(0,a):Math.max(0,before+a);
    st.points=after; st.log=st.log||[]; st.log.unshift({t:Date.now(),a:after-before,r:'Treesh staff'+(op.reason?': '+String(op.reason).slice(0,120):'')}); if(st.log.length>50) st.log.length=50;
    seen.add(op.id); done.push(op.id); net+=after-before; last={op,after}; });
  if(!last) return false; LS.set('treesh_star_ops',done.slice(-60)); saveStars(); try{ updateStarDisplays(); }catch(e){} try{ sxPublishSoon(true); }catch(e){}
  toast(last.op.mode==='set'?'Your Starlites were set to '+stN(last.after):net>=0?'Treesh staff added '+stN(net)+' Starlites':'Treesh staff removed '+stN(-net)+' Starlites',(last.op.reason?'Reason: '+last.op.reason+' \u00b7 ':'')+'Balance: '+stN(last.after)); return true; }
const _sta9zzy=stApply; stApply=async function(d){ try{ const rev=+d.mod_rev||0, seen=+(localStorage.getItem('sbx_mod_rev')||0), E=d&&d.mod_edits; if(rev>seen&&E&&Array.isArray(E.stars_ops)) stOpsApply(E.stars_ops); }catch(e){ console.warn('starlites',e); } return _sta9zzy.apply(this,arguments); };
const _nsc9zzy=ntStaffCopy; ntStaffCopy=function(it){ const d=it.data||{}; if(d.action!=='starlites') return _nsc9zzy.apply(this,arguments); const x=d.detail||{}, n=Math.round(+x.amount||0);
  const t=x.mode==='set'?'Your Starlites balance is now '+stN(Math.max(0,n)):n>=0?'You got '+stN(n)+' Starlites from Treesh':'Treesh staff removed '+stN(-n)+' Starlites';
  return {t:esc(t),p:t,b:x.reason?'Reason: '+x.reason:'From Treesh staff',app:'Starlites'}; };
const _ntGo9zzy=ntGo; ntGo=function(id){ const it=ntFind(id);
  if(it&&it.kind==='staff'&&it.data&&it.data.action==='starlites'){ ntMarkRead([id],true); ntbDismiss(id); if(state.ntOpen){ ntcClose(); setTimeout(()=>openProfile('stats'),220); } else openProfile('stats'); return true; }
  if(it&&it.kind==='news'){ nvOpen(id); return true; }
  return _ntGo9zzy.apply(this,arguments); };
function stAdminStarBtn(){ return stRole()==='admin'?`<button type="button" data-act="stars-admin-edit" data-testid="stats-starlites-edit" class="sted-own press"><i data-lucide="pencil"></i>Edit</button>`:''; }

/* ---- announcements: tap to read in full, Edited tag, ended ones leave every bell ---- */
let _nwV2=true, _nv=null;
const nwMissing=er=>!!er&&(er.code==='PGRST202'||er.code==='42883'||/Could not find the function/i.test(er.message||''));
const _nf9zzy=newsFetch; newsFetch=async function(force){ if(!_nwV2) return _nf9zzy.apply(this,arguments);
  if(typeof sb==='undefined'||!sb||_nw.off||_nw.busy||navigator.onLine===false) return; if(!force&&Date.now()-_nw.at<3e5) return; _nw.busy=true; _nw.at=Date.now(); let fb=false;
  try{ const last=LS.get('treesh_news_last',null), {data,error}=await sb.rpc('treesh_news_v2',{after_id:+last||0,changed_since:LS.get('treesh_news_since',null)||null});
    if(error){ if(nwMissing(error)){ _nwV2=false; fb=true; } return; } newsApply(Array.isArray(data)?data:[],last==null); }
  catch(e){} finally{ _nw.busy=false; if(fb){ _nw.at=0; await _nf9zzy(true); } } };
function newsApply(rows,first){ const last=+LS.get('treesh_news_last',0)||0; let since=LS.get('treesh_news_since',null), ch=false;
  rows.forEach(r=>{ if(!r||r.id==null) return; const tt=Math.max(Date.parse(r.edited_at)||0,Date.parse(r.ended_at)||0); if(tt&&(!since||tt>Date.parse(since))) since=new Date(tt).toISOString();
    const id='n'+r.id, it=ntFind(id); if(!it) return;
    if(r.ended_at){ ntbDismiss(id); _nt=ntAll().filter(x=>x.id!==id); ch=true; if(_nv&&_nv.id===id) nvClose(true); return; }
    const e=Date.parse(r.edited_at)||0; if(e&&it.edited!==e){ it.title=String(r.title||'Treesh').slice(0,120); it.body=String(r.body||'').slice(0,300); it.url=/^(https:\/\/|\/)[^\s"'<>]*$/i.test(r.url||'')?r.url:''; it.edited=e; ch=true; try{ ntbRefresh(id); }catch(x){} if(_nv&&_nv.id===id) nvPaint(); } });
  if(since) LS.set('treesh_news_since',since);
  if(ch){ ntSave(true); try{ ntBell(); if(state.ntOpen) ntcPaint(true); }catch(x){} }
  const fresh=rows.filter(r=>r&&!r.ended_at&&+r.id>last); newsIngest(fresh,first);
  fresh.forEach(r=>{ const it=ntFind('n'+r.id), e=Date.parse(r.edited_at)||0; if(it&&e&&it.edited!==e){ it.edited=e; ch=true; } }); if(ch) ntSave(true); }
const _ntcRow9zzy=ntcRow; ntcRow=function(it){ const h=_ntcRow9zzy.apply(this,arguments); if(it.kind!=='news'||!it.edited) return h; return h.replace('<time ',`<span class="nt-edited" data-testid="nt-row-edited-${it.id}">Edited</span><time `); };
function nvUrlTxt(u){ try{ const x=new URL(u,location.href); return x.origin===location.origin?'Opens in Treesh':x.host+(x.pathname!=='/'?x.pathname:''); }catch(e){ return u; } }
function nvHtml(it){ const dt=new Date(it.t).toLocaleString(undefined,{weekday:'long',month:'long',day:'numeric',year:'numeric',hour:'numeric',minute:'2-digit'});
  return `<div class="nv-bg" data-act="nv-close"></div><article class="nv-card" role="dialog" aria-modal="true" aria-labelledby="nv-t" data-testid="news-view">
    <header class="nv-top"><span class="nv-logo"><img src="icons/icon-192.png" alt="" draggable="false"></span><span class="min-w-0 flex-1"><b>${it.kind==='update'?'App update':'Treesh news'}</b><time datetime="${new Date(it.t).toISOString()}" data-testid="news-view-date">${esc(dt)}</time></span><button type="button" data-act="nv-close" class="nv-x press" aria-label="Close" data-testid="news-view-close"><i data-lucide="x"></i></button></header>
    <div class="nv-scroll soft-scroll"><h2 id="nv-t" class="nv-t" data-testid="news-view-title">${esc(it.title||'Treesh')}</h2>
    ${it.ended?`<p class="nv-tag is-end" data-testid="news-view-ended"><i data-lucide="circle-stop"></i>Ended \u00b7 no one sees it anymore</p>`:it.edited?`<p class="nv-tag" data-testid="news-view-edited"><i data-lucide="pencil-line"></i>Edited ${esc(swAgo(it.edited))}</p>`:''}
    <div class="nv-body" data-testid="news-view-body">${it.body?esc(it.body):'<em>No message, just the headline.</em>'}</div>
    ${it.url?`<button type="button" data-act="nv-link" class="nv-link press" data-testid="news-view-link"><span class="nv-link-ic"><i data-lucide="link-2"></i></span><span class="min-w-0 flex-1"><small>Link</small><b class="clamp-1">${esc(nvUrlTxt(it.url))}</b></span><i data-lucide="arrow-up-right"></i></button>`:''}</div>
    <footer class="nv-foot"><button type="button" data-act="nv-close" class="nt-btn press" data-testid="news-view-done">Done</button>${it.url&&!it.ended?`<button type="button" data-act="nv-link" class="nt-btn is-primary press" data-testid="news-view-open"><i data-lucide="arrow-up-right"></i>Open link</button>`:''}</footer></article>`; }
function nvPaint(){ const r=document.getElementById('nv-root'); if(!r||!_nv) return; const it=_nv.obj||ntFind(_nv.id); if(!it) return; r.innerHTML=nvHtml(it); icons(); }
function nvShow(it,opt){ if(!it) return; let r=document.getElementById('nv-root'); _nv={id:it.id,obj:opt&&opt.obj?it:null,back:document.activeElement};
  if(!r){ r=document.createElement('div'); r.id='nv-root'; r.className='nv is-in'; document.body.appendChild(r); requestAnimationFrame(()=>requestAnimationFrame(()=>r.classList.remove('is-in'))); }
  r.innerHTML=nvHtml(it); icons(); const x=r.querySelector('[data-testid="news-view-done"]'); if(x) try{ x.focus({preventScroll:true}); }catch(e){} }
function nvOpen(id){ const it=ntFind(id); if(!it){ toast('This announcement has ended','It\u2019s no longer on Treesh'); return; } ntMarkRead([id],true); ntbDismiss(id); nvShow(it); }
function nvClose(ended){ const r=document.getElementById('nv-root'), b=_nv&&_nv.back; _nv=null; if(r){ r.classList.add('is-out'); setTimeout(()=>r.remove(),260); } if(ended) toast('That announcement has ended'); if(b&&b.isConnected) try{ b.focus({preventScroll:true}); }catch(e){} }
document.addEventListener('click',e=>{ const t=e.target&&e.target.closest&&e.target.closest('[data-act="nv-close"],[data-act="nv-link"]'); if(!t||!_nv) return; e.preventDefault(); e.stopImmediatePropagation();
  if(t.dataset.act==='nv-close'){ nvClose(); return; } const it=_nv.obj||ntFind(_nv.id); if(!it||!it.url) return; if(_nv.obj){ nvClose(); try{ puOpen(it.url); }catch(x){} return; } const id=_nv.id; nvClose(); newsOpen(id); },true);
window.addEventListener('keydown',e=>{ if(_nv&&e.key==='Escape'){ e.stopImmediatePropagation(); e.preventDefault(); nvClose(); } },true);
const _puo9zzy=puOpen; puOpen=function(url){ let u=null; try{ u=new URL(url,location.href); }catch(e){} const nt=u&&u.origin===location.origin&&u.searchParams.get('nt');
  if(nt&&/^n\d+$/.test(nt)){ const go=()=>{ if(ntFind(nt)) nvOpen(nt); else ntcOpen(null); }; Promise.resolve(newsFetch(true)).then(go,go); return; } return _puo9zzy.apply(this,arguments); };

/* Moderation → Announcements: Recent shows Edited / Ended, with View, Edit and End */
const _anLoad9zzy=anLoad; anLoad=async function(){ const A=_adm; if(!A||!A.an||!sb) return; try{ const {data,error}=await sb.rpc('staff_news'); if(_adm!==A) return;
    if(error){ if(nwMissing(error)){ A.an.v2=false; return _anLoad9zzy.apply(this,arguments); } A.an.list=[]; } else { A.an.v2=true; A.an.list=data||[]; } }catch(e){ if(_adm===A) A.an.list=[]; } if(_adm===A) admPaint(); };
function anRecentHtml(){ const N=_adm.an, L=N.list, w=N.working?' disabled':'';
  const item=(x,i)=>{ const end=!!x.ended_at, ed=!!x.edited_at, ask=N.endAsk===x.id, editing=N.edit&&N.edit.id===x.id;
    const tags=(end?'<span class="an-tag is-end" data-testid="announce-recent-ended-'+i+'">Ended</span>':'')+(ed&&!end?'<span class="an-tag" data-testid="announce-recent-edited-'+i+'">Edited</span>':'')+(editing?'<span class="an-tag is-on">Editing</span>':'');
    const acts=`<div class="an-acts"><button type="button" data-act="an-view" data-id="${x.id}" class="an-act press" data-testid="announce-view-${i}"><i data-lucide="eye"></i>View</button>${!end&&N.v2!==false&&x.kind!=='update'?`<button type="button" data-act="an-edit" data-id="${x.id}" class="an-act press" data-testid="announce-edit-${i}"${w}><i data-lucide="pencil"></i>Edit</button>`:''}${!end&&N.v2!==false?`<button type="button" data-act="an-end" data-id="${x.id}" class="an-act is-danger press" data-testid="announce-end-${i}"${w}><i data-lucide="circle-stop"></i>End</button>`:''}</div>`;
    const conf=ask?`<div class="an-ask" data-testid="announce-end-confirm-${i}"><p><b>End this announcement?</b><small>It leaves everyone\u2019s notification center and banners. Lock-screen alerts already delivered can\u2019t be pulled back.</small></p><div class="ie-btns"><button type="button" data-act="an-end-no" class="sba-btn press" data-testid="announce-end-cancel-${i}"${w}>Keep it</button><button type="button" data-act="an-end-yes" data-id="${x.id}" class="sba-btn is-danger press" data-testid="announce-end-yes-${i}"${w}><i data-lucide="circle-stop"></i>End it</button></div></div>`:'';
    return `<div class="an-item${end?' is-ended':''}" data-testid="announce-recent-${i}"><span class="an-item-ic${x.kind==='update'?' is-up':''}"><i data-lucide="${x.kind==='update'?'sparkles':'megaphone'}"></i></span><span class="min-w-0 flex-1"><b class="clamp-1">${esc(x.title)}</b>${x.body?`<small class="clamp-2">${esc(x.body)}</small>`:''}<span class="an-tags">${tags}</span>${conf||acts}</span><time>${esc(swAgo(Date.parse(x.created_at)))}</time></div>`; };
  const list=!L?`<div class="sx-load"><span class="sx-spin"></span></div>`:!L.length?`<p class="adm-none" data-testid="announce-recent-empty">Nothing sent in the last 30 days.</p>`:`<div class="an-list">${L.map(item).join('')}</div>`;
  return `<section class="adm-card an-recent" data-testid="announce-recent"><div class="adm-card-h"><span><b>Recent</b><small>${N.v2===false?'Run supabase_update_p9zzy.sql in Supabase to edit or end these.':'Tap View to see it the way members do. Edit fixes the text everywhere it shows in Treesh, End takes it down.'}</small></span></div>${list}</section>`; }
const _anMain9zzy=anMainHtml; anMainHtml=function(){ const N=_adm.an; let h=_anMain9zzy.apply(this,arguments); const k=h.indexOf('<section class="adm-card an-recent"'); if(k>=0) h=h.slice(0,k)+anRecentHtml();
  if(N.edit) h=h.replace('<div class="an-form" data-testid="announce-form">',`<div class="an-form is-edit" data-testid="announce-form"><div class="an-editing" data-testid="announce-editing"><i data-lucide="pencil-line"></i><span><b>Editing an announcement</b><small>Saved changes show up in every notification center with an Edited tag. Lock-screen alerts already delivered stay as they were.</small></span></div>`).replace(/data-act="an-aud" data-val="(all|members)" data-testid="announce-audience-\1" class="adm-chip press( on)?"/g,'$& disabled');
  return h; };
const _anFoot9zzy=anFootHtml; anFootHtml=function(){ const N=_adm.an; if(!N.edit) return _anFoot9zzy.apply(this,arguments); const w=N.working;
  return (N.err?`<div class="mq-status is-err" role="alert" data-testid="announce-error"><i data-lucide="triangle-alert"></i><span><b>Not saved</b><small>${esc(N.err)}</small></span></div>`:'')+`<div class="an-foot"><button type="button" data-act="an-edit-cancel" data-testid="announce-edit-cancel" class="sba-btn lg press"${w?' disabled':''}>Cancel</button><button type="button" data-act="an-edit-save" data-testid="announce-edit-save" class="sba-btn is-primary lg press${w?' is-busy':''}"${w||!N.title.trim()?' disabled':''}><i data-lucide="loader-circle" class="sba-spin"></i>${w?'Saving\u2026':'<i data-lucide="check"></i>Save changes'}</button></div>`; };
function anFind(id){ const N=_adm&&_adm.an; return N&&N.list?N.list.find(x=>String(x.id)===String(id)):null; }
async function anEditSave(){ const A=_adm, N=A&&A.an; if(!N||!N.edit||N.working) return; const u=N.url.trim();
  if(!N.title.trim()){ N.err='Give it a title.'; admPaint(); return; } if(u&&!(/^https:\/\/[^\s"'<>]+$/i.test(u)||/^\/[^\s"'<>]*$/.test(u))){ N.err='Links must start with https:// or / (a page in Treesh).'; admPaint(); return; }
  N.working=true; N.err=null; admPaint();
  try{ const r=await sxRpc('staff_news_edit',{nid:N.edit.id,new_title:N.title.trim(),new_body:N.body.trim(),new_url:u||null}); if(_adm!==A) return;
    toast(r&&r.changed===false?'Nothing changed':'Announcement updated',r&&r.changed===false?'It already says that':'Everyone sees the new text'); Object.assign(N,{edit:null,title:'',body:'',url:'',aud:'all',res:null}); anLoad(); newsFetch(true); }
  catch(e){ if(_adm!==A) return; N.err=sxErr(e); }
  N.working=false; admPaint(); }
async function anEnd(id){ const A=_adm, N=A&&A.an; if(!N||N.working) return; N.working=true; admPaint();
  try{ await sxRpc('staff_news_end',{nid:+id}); if(_adm!==A) return; toast('Announcement ended','It\u2019s gone from everyone\u2019s notifications'); N.endAsk=null; if(N.edit&&String(N.edit.id)===String(id)) Object.assign(N,{edit:null,title:'',body:'',url:''}); anLoad(); newsFetch(true); }
  catch(e){ if(_adm!==A) return; toast('Couldn\u2019t end it',sxErr(e)); }
  N.working=false; admPaint(); }
document.addEventListener('click',e=>{ const t=e.target&&e.target.closest&&e.target.closest('[data-act^="an-"]'); if(!t||!_adm||!_adm.an) return; const N=_adm.an, a=t.dataset.act;
  if(a==='an-view'){ const x=anFind(t.dataset.id); if(x) nvShow({id:'n'+x.id,kind:x.kind==='update'?'update':'news',t:Date.parse(x.created_at)||Date.now(),title:x.title,body:x.body||'',url:x.url||'',edited:Date.parse(x.edited_at)||0,ended:!!x.ended_at},{obj:true}); return; }
  if(a==='an-edit'){ const x=anFind(t.dataset.id); if(!x) return; Object.assign(N,{edit:{id:x.id},title:x.title||'',body:x.body||'',url:x.url||'',aud:x.audience==='members'?'members':'all',step:'edit',res:null,err:null,endAsk:null}); admPaint();
    setTimeout(()=>{ const i=document.getElementById('an-title'); if(i){ i.scrollIntoView({block:'center',behavior:'smooth'}); try{ i.focus({preventScroll:true}); }catch(x){} } },60); return; }
  if(a==='an-edit-cancel'){ Object.assign(N,{edit:null,title:'',body:'',url:'',aud:'all',err:null}); admPaint(); return; }
  if(a==='an-edit-save'){ anEditSave(); return; }
  if(a==='an-end'){ N.endAsk=+t.dataset.id; admPaint(); return; }
  if(a==='an-end-no'){ N.endAsk=null; admPaint(); return; }
  if(a==='an-end-yes'){ anEnd(t.dataset.id); return; } });
document.addEventListener('input',e=>{ const t=e.target; if(!t||!_adm||!_adm.an||!_adm.an.edit||!/^an-(title|body|url)$/.test(t.id||'')) return; const b=document.querySelector('[data-act="an-edit-save"]'); if(b&&!_adm.an.working) b.disabled=!_adm.an.title.trim(); });
