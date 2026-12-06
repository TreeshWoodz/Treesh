/* ---------- P9zzzsn: numerology asks for your real birth name (first, middle, last) for an accurate reading, or lets you use your profile name ---------- */
const NB_K='treesh_birth_name';
function nbGet(){ const v=LS.get(NB_K,null); return v&&typeof v==='object'?v:null; }
function nbFull(v){ return v?[v.first,v.middle,v.last].map(x=>String(x||'').trim()).filter(Boolean).join(' '):''; }
function nbVal(ch){ return ((ch.charCodeAt(0)-97)%9)+1; }
function nbNum(s,f){ const L=String(s||'').toLowerCase().replace(/[^a-z]/g,'').split('').filter(f||(()=>true)); return L.length?zhRed(L.reduce((a,c)=>a+nbVal(c),0)):null; }
const NB_V=c=>'aeiou'.indexOf(c)>=0;
const _zhNumsNb=zhNums; zhNums=function(){ const N=_zhNumsNb.apply(this,arguments); if(!N) return N; const v=nbGet(), full=v&&v.mode==='real'?nbFull(v):''; if(full){ N.name=nbNum(full); N.soul=nbNum(full,NB_V); N.pers=nbNum(full,c=>!NB_V(c)); N.full=full; } return N; };
function nbFormHtml(v,editing){ v=v||{}; const f=(k,l,ph,req)=>`<label class="nb-f"><span>${l}${req?'':' <em>if you have one</em>'}</span><input id="nb-${k}" value="${esc(v[k]||'')}" placeholder="${ph}" autocomplete="${k==='first'?'given-name':k==='last'?'family-name':'additional-name'}" autocapitalize="words" spellcheck="false" data-testid="numerology-name-${k}"></label>`;
  return `<div class="zh-card nb-card" data-testid="numerology-name-prompt"><div class="nb-hd"><span class="nb-orb"><i data-lucide="scroll-text"></i></span><div><b>${editing?'Edit your birth name':'What\u2019s your birth name?'}</b><p>Numerology reads the full name you were given at birth, the way it\u2019s written on your birth certificate. Every letter carries a number.</p></div></div>
    <div class="nb-grid">${f('first','First name','e.g. Jasmine',true)}${f('middle','Middle name','e.g. Marie',false)}${f('last','Last name','e.g. Carter',true)}</div>
    <p class="nb-warn" data-testid="numerology-name-warning"><i data-lucide="triangle-alert"></i><span>Use your real birth name. Nicknames, usernames or a changed name give a reading that isn\u2019t accurate to numerology.</span></p>
    <p class="nb-msg" id="nb-msg" data-testid="numerology-name-msg"></p>
    <div class="nb-acts"><button type="button" data-act="nb-save" data-testid="numerology-name-save" class="nb-btn is-p press"><i data-lucide="sparkles"></i>Get my reading</button>${editing?`<button type="button" data-act="nb-cancel" data-testid="numerology-name-cancel" class="nb-btn press">Cancel</button>`:`<button type="button" data-act="nb-profile" data-testid="numerology-use-profile-name" class="nb-btn press"><i data-lucide="user-round"></i>Use my profile name instead</button>`}</div>
    <p class="nb-fine"><i data-lucide="lock"></i>Your birth name stays private on this device. It\u2019s never shown on your profile.</p></div>`; }
const _zhNumHtmlNb=zhNumHtml; zhNumHtml=function(){ const N=zhNums(); if(!N) return _zhNumHtmlNb.apply(this,arguments); const v=nbGet();
  if(state._nbEdit||!v||!v.mode) return nbFormHtml(v,!!state._nbEdit&&!!v);
  let h=_zhNumHtmlNb.apply(this,arguments);
  if(v.mode==='real'&&N.full){ h=h.replace(/<div class="zh-card"><div class="zh-card-k"><i data-lucide="hash"><\/i>Core numbers<\/div>/,`<div class="zh-card"><div class="zh-card-k"><i data-lucide="hash"></i>Core numbers</div>`);
    h=h.replace(/Name number \u00b7 [^<]*/, 'Expression \u00b7 your full name');
    const extra=`${N.soul!=null?zhNumCard('soul','Soul urge \u00b7 the vowels, your inner wish',N.soul):''}${N.pers!=null?zhNumCard('personality','Personality \u00b7 the consonants, how others see you',N.pers):''}`;
    h=h.replace(/(<div class="zh-card"><div class="zh-card-k"><i data-lucide="hash"><\/i>Core numbers<\/div>[\s\S]*?)(<\/div>\s*<div class="zh-card"><div class="zh-card-k"><i data-lucide="calendar-days">)/,`$1${extra}$2`);
    return `<div class="nb-bar is-real" data-testid="numerology-name-banner"><i data-lucide="badge-check"></i><span>Reading for <b data-testid="numerology-full-name">${esc(N.full)}</b></span><button type="button" data-act="nb-edit" data-testid="numerology-name-edit" class="press">Edit</button></div>${h}`; }
  const pn=(state.profile&&state.profile.nickname)||'';
  return `<div class="nb-bar is-warn" data-testid="numerology-name-banner"><i data-lucide="triangle-alert"></i><span>Using your profile name${pn?` <b>${esc(pn)}</b>`:''}. Name numbers won\u2019t be accurate.</span><button type="button" data-act="nb-edit" data-testid="numerology-add-birth-name" class="press">Add birth name</button></div>${h}`; };
document.addEventListener('click',e=>{ const b=e.target&&e.target.closest&&e.target.closest('[data-act^="nb-"]'); if(!b) return; e.preventDefault(); e.stopImmediatePropagation(); const a=b.dataset.act, g=k=>((document.getElementById('nb-'+k)||{}).value||'').trim();
  if(a==='nb-save'){ const v={first:g('first'),middle:g('middle'),last:g('last'),mode:'real'}; const m=document.getElementById('nb-msg'); if(!v.first||!v.last||!/[a-z]/i.test(v.first+v.last)){ if(m){ m.textContent='Add at least your first and last name.'; m.classList.add('on'); } return; } LS.set(NB_K,v); state._nbEdit=false; toast('Reading updated','Your numbers now come from '+nbFull(v)); zhRender(); return; }
  if(a==='nb-profile'){ LS.set(NB_K,Object.assign({},nbGet()||{},{mode:'profile'})); state._nbEdit=false; zhRender(); return; }
  if(a==='nb-edit'){ state._nbEdit=true; zhRender(); return; } if(a==='nb-cancel'){ state._nbEdit=false; zhRender(); } },true);
