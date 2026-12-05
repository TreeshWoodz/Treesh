/* Profile decor: per-device stickers, effects and safe custom code (phone layer vs desktop layer) */
const DC_EMO=['✨','💖','⭐','🔥','🦋','🌙','☁️','🌸','👑','💎','🎧','🎤','🎶','💿','🌈','🍒','🧸','👾','💫','🖤','💜','🌟','😎','🫧'];
const DC_SHAPES={star:'<path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7L12 17.3 5.8 21l1.6-7L2 9.2l7.1-.6z"/>',heart:'<path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.3 3 4.5 6.6 4.5c2.1 0 3.5 1.2 5.4 3.2 1.9-2 3.3-3.2 5.4-3.2 3.6 0 5.7 3.8 4.2 7.3C19.5 16.4 12 21 12 21z"/>',sparkle:'<path d="M12 1l2.2 7.8L22 11l-7.8 2.2L12 21l-2.2-7.8L2 11l7.8-2.2z"/>',crown:'<path d="M2 7l5 4 5-7 5 7 5-4-2 12H4z"/>',bolt:'<path d="M13 1L3 14h7l-1 9 10-13h-7z"/>',note:'<path d="M9 3v12.3A3.5 3.5 0 1 0 11 18V8h8V3z"/>',flower:'<path d="M12 8a3 3 0 1 1 0 .01M12 2a3 3 0 0 1 0 6 3 3 0 0 1 0-6zm0 14a3 3 0 0 1 0 6 3 3 0 0 1 0-6zM2 12a3 3 0 0 1 6 0 3 3 0 0 1-6 0zm14 0a3 3 0 0 1 6 0 3 3 0 0 1-6 0z"/>',blob:'<path d="M17.5 4.5c3 2.4 4.6 6.6 3 10s-6 6.5-10 6-7.5-3.7-8-7.5 1.7-8 5.5-9.5 6.5-1.4 9.5 1z"/>'};
const DC_ANIMS=[['','Still'],['float','Float'],['spin','Spin'],['pulse','Pulse'],['wiggle','Wiggle'],['bounce','Bounce'],['glow','Glow']];
const DC_FX=['','✨','💖','⭐','🔥','🦋','🫧','🎶'];
const dcK=['m','d'];
function dcSt(t){ t=t||{}; const k=['emoji','shape','text','img'].includes(t.k)?t.k:'emoji'; let v=String(t.v||'').slice(0,k==='img'?1500:80); if(k==='img') v=spUrl(v); if(k==='shape'&&!DC_SHAPES[v]) v='star';
  return {id:spTxt(t.id,12)||Math.random().toString(36).slice(2,9),k,v,x:spNum(t.x,0,100,50),y:spNum(t.y,0,30000,200),s:spNum(t.s,12,520,k==='text'?40:80),r:spNum(t.r,-180,180,0),o:spNum(t.o,10,100,100),a:DC_ANIMS.some(x=>x[0]===t.a)?t.a:'',c:spHex(t.c,'#ff66cc'),f:SP_FONTS[t.f]!=null?t.f:'Permanent Marker'}; }
function dcLayer(l){ l=l||{}; const fx=l.fx||{}, f=v=>DC_FX.includes(v)?v:''; return {st:(Array.isArray(l.st)?l.st:[]).slice(0,40).map(dcSt).filter(s=>s.k!=='img'||s.v),css:spTxt(l.css,6000),html:spTxt(l.html,10000),fx:{tap:f(fx.tap),trail:f(fx.trail),cursor:f(fx.cursor)}}; }
function dcNorm(d){ d=d||{}; return {m:dcLayer(d.m),d:dcLayer(d.d)}; }
const _spn9zzzg=spNorm; spNorm=function(s){ const r=_spn9zzzg.apply(this,arguments); r.dev=dcNorm(s&&s.dev); return r; };
const dcHas=L=>!!(L&&(L.st.length||L.css||L.html||L.fx.tap||L.fx.trail||L.fx.cursor));
const dcNative=()=>matchMedia('(max-width:1023px)').matches?'m':'d';
const dcView=()=>state._dcView||dcNative();

/* safe css: every rule is scoped to the profile, no fixed overlays, no scripts, only https urls */
function dcCss(css,scope){ if(!css||!css.trim()) return ''; let sh; try{ sh=new CSSStyleSheet(); sh.replaceSync(css); }catch(e){ return ''; }
  const bad=v=>/expression|javascript:|behavior|binding|@import/i.test(v)||(/url\(/i.test(v)&&!/^(?:[^u]|u(?!rl\())*(url\(\s*["']?(https:|data:image\/)[^)]*\)\s*,?\s*(?:[^u]|u(?!rl\())*)+$/i.test(v));
  const decl=(st,me)=>{ let o=''; for(let i=0;i<st.length;i++){ const p=st[i]; if(me&&!SAFE.test(p)) continue; let v=st.getPropertyValue(p); const pr=st.getPropertyPriority(p); if(bad(v)) continue; if(p==='position'&&/fixed/i.test(v)) v='absolute'; if(p==='z-index'&&+v>60) v='60'; o+=`${p}:${v}${pr?' !'+pr:''};`; } return o; };
  const self=s=>s.split(',').some(x=>/^(html|body|:root)\s*$/i.test(x.trim())), SAFE=/^(background|color|font|cursor|letter-spacing|text-shadow|accent-color|--)/;
  const sel=s=>s.split(',').map(x=>{ x=x.trim().replace(/^(html|body|:root)\b\s*/i,''); return scope+(x?' '+x:''); }).join(',');
  const walk=rules=>{ let o=''; for(const r of rules){ if(r instanceof CSSStyleRule) o+=`${sel(r.selectorText)}{${decl(r.style,self(r.selectorText))}}`; else if(r instanceof CSSMediaRule) o+=`@media ${r.conditionText}{${walk(r.cssRules)}}`; else if(typeof CSSSupportsRule!=='undefined'&&r instanceof CSSSupportsRule) o+=`@supports ${r.conditionText}{${walk(r.cssRules)}}`; else if(r instanceof CSSKeyframesRule&&!bad(r.cssText)) o+=r.cssText; else if(r instanceof CSSFontFaceRule&&!/url\(\s*["']?(?!https:)/i.test(r.cssText)) o+=r.cssText; } return o; };
  try{ return walk(sh.cssRules).slice(0,20000); }catch(e){ return ''; } }
function dcBox(html,key){ const csp=`default-src 'none'; img-src https: data:; media-src https:; style-src 'unsafe-inline' https:; font-src https: data:; script-src 'unsafe-inline' https:; frame-src https:; connect-src 'none'`;
  const doc=`<!doctype html><html><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${csp}"><meta name="viewport" content="width=device-width,initial-scale=1"><st${''}yle>html,body{margin:0;background:transparent;color:#fff;font-family:system-ui,sans-serif;overflow:hidden}img,video,iframe{max-width:100%}<\/st${''}yle></head><body>${html}<script>(function(){var s=function(){parent.postMessage({dcH:Math.ceil(document.documentElement.scrollHeight),dcK:${JSON.stringify(key)}},'*')};new ResizeObserver(s).observe(document.documentElement);addEventListener('load',s);s();})();<\/script></body></html>`;
  return `<section class="dc-box sp-card" data-testid="profile-code-box"><iframe class="dc-frame" data-dck="${esc(key)}" sandbox="allow-scripts" referrerpolicy="no-referrer" loading="lazy" title="Custom code" srcdoc="${esc(doc)}"></iframe></section>`; }
window.addEventListener('message',e=>{ const d=e.data; if(!d||typeof d.dcH!=='number') return; document.querySelectorAll('iframe.dc-frame').forEach(f=>{ if(f.contentWindow===e.source) f.style.height=Math.max(40,Math.min(1600,d.dcH))+'px'; }); });
function dcStHtml(t,i){ const inner=t.k==='emoji'?`<b style="font-size:${Math.round(t.s*.82)}px">${esc(t.v)}</b>`:t.k==='shape'?`<svg viewBox="0 0 24 24" fill="${t.c}">${DC_SHAPES[t.v]}</svg>`:t.k==='text'?`<b class="dc-tx" style="font-family:'${t.f}';font-size:${t.s}px;color:${t.c};--c:${t.c}">${esc(t.v)}</b>`:`<img src="${esc(t.v)}" alt="" draggable="false" referrerpolicy="no-referrer" loading="lazy">`;
  return `<span class="dc-st dc-k-${t.k}${t.a?' dc-a-'+t.a:''}" data-i="${i}" data-testid="profile-sticker-${i}" style="left:${t.x}%;top:${t.y}px;${t.k==='text'?'':`width:${t.s}px;`}--r:${t.r}deg;opacity:${t.o/100};z-index:${i+1}"><span class="dc-in">${inner}</span></span>`; }

/* paint a layer onto a profile scroll area */
function dcPaint(sc,dev,scopeKey,editing){ if(!sc) return; const L=dev&&dev[dcView()], v=dcView(), nat=dcNative();
  sc.querySelectorAll(':scope > .dc-layer, :scope > style.dc-css, .dc-box').forEach(x=>x.remove());
  sc.classList.toggle('dc-phone',v==='m'&&nat==='d'); sc.classList.toggle('dc-desk',v==='d'&&nat==='m'); if(v==='d'&&nat==='m') sc.style.setProperty('--dcz',(sc.clientWidth/1100).toFixed(4)); else sc.style.removeProperty('--dcz');
  sc.dataset.dcScope=scopeKey; sc.classList.add('dc-scope'); sc.classList.toggle('dc-editing',!!editing); sc.dataset.dcView=v;
  if(!L){ sc.removeAttribute('data-dc-fx'); return; }
  const plain=state._dcPlain&&!editing;
  if(L.css&&!plain){ const s=document.createElement('style'); s.className='dc-css'; s.textContent=dcCss(L.css,`.dc-scope[data-dc-scope="${scopeKey}"]`); sc.prepend(s); }
  if(L.html&&!plain){ const host=sc.querySelector('.sp-secs.is-post')||sc.querySelector('.sp-secs')||sc.querySelector('.pf-main')||sc; host.insertAdjacentHTML(host.classList.contains('sp-secs')?'beforeend':'afterbegin',dcBox(L.html,scopeKey+v)); }
  if(L.st.length||editing){ const ly=document.createElement('div'); ly.className='dc-layer'; ly.setAttribute('data-testid','profile-decor-layer'); ly.innerHTML=L.st.map(dcStHtml).join(''); sc.appendChild(ly); if(editing&&_dcSel!=null){ const e=ly.querySelector(`[data-i="${_dcSel}"]`); if(e) e.classList.add('on'); } }
  sc.dataset.dcFx=JSON.stringify(L.fx); }
let _dcSel=null, _dcEdDev=null;
function dcOwnDev(){ const S=spMine(); return S&&S.dev; }
function dcPaintOwn(){ const sc=document.getElementById('profile-scroll'); if(!sc||!state.profileOpen) return; dcPaint(sc,dcOwnDev(),'own',!!(_spEd&&_spEd.tab==='decor')); }
function dcPaintThem(){ const sc=document.getElementById('sx-scroll'), d=_sxV&&_sxV.d; if(!sc) return; dcPaint(sc,d&&d.data&&d.data.space?spNorm(d.data.space).dev:null,'them',false); }
function dcPaintAll(){ try{ dcPaintOwn(); }catch(e){ console.warn('decor',e); } try{ dcPaintThem(); }catch(e){ console.warn('decor',e); } try{ pfbSync(); }catch(e){} }
const _rp9zzzg=renderProfile; renderProfile=function(){ const r=_rp9zzzg.apply(this,arguments); dcPaintOwn(); return r; };
const _sx9zzzg=sxRender; sxRender=function(){ const r=_sx9zzzg.apply(this,arguments); dcPaintThem(); return r; };
const _sl9zzzg=spLive; spLive=function(){ const r=_sl9zzzg.apply(this,arguments); setTimeout(dcPaintOwn,0); setTimeout(dcPaintOwn,450); return r; };
window.addEventListener('resize',()=>{ clearTimeout(window._dcRz); window._dcRz=setTimeout(dcPaintAll,200); });

/* device view + plain view controls (shown in the top bar) */
function dcCurDev(){ const sx=document.getElementById('sx-root'); if(sx&&_sxV&&_sxV.d) return _sxV.d.data&&_sxV.d.data.space?spNorm(_sxV.d.data.space).dev:null; return state.profileOpen?dcOwnDev():null; }
function dcBarHtml(){ const D=dcCurDev(); if(!D) return ''; const own=!document.getElementById('sx-root')&&state.profileOpen, other=dcNative()==='m'?'d':'m', show=own||dcHas(D[other])||dcView()!==dcNative(), v=dcView(), L=D[v];
  return (show?`<button type="button" class="pfb-b press" data-act="dc-view" aria-label="${v==='m'?'Desktop view':'Phone view'}" title="${v==='m'?'See the desktop design':'See the phone design'}" data-testid="profile-view-toggle" style="--i:1"><i data-lucide="${v==='m'?'monitor':'smartphone'}"></i></button>`:'')+((L&&(L.css||L.html))||state._dcPlain?`<button type="button" class="pfb-b press${state._dcPlain?' is-mod':''}" data-act="dc-plain" aria-label="${state._dcPlain?'Show custom code':'Hide custom code'}" title="${state._dcPlain?'Show custom code':'Hide custom code'}" data-testid="profile-plain-toggle" style="--i:1"><i data-lucide="${state._dcPlain?'code':'code-xml'}"></i></button>`:''); }
const _pbp9zzzg=pfbPaint; pfbPaint=function(){ const r=_pbp9zzzg.apply(this,arguments); const el=document.getElementById('pfb'); if(!el) return r; const rep=el.classList.contains('rep'), host=rep?el.querySelector('.pfb-menu'):el.querySelector('.pfb-r'); let h=dcBarHtml(); if(rep) h=h.replace(/class="pfb-b press([^"]*)"([^>]*)aria-label="([^"]*)"([^>]*)>(<i[^>]*><\/i>)<\/button>/g,(m,c,a,l,b2,ic)=>`class="pfb-mi press${c}"${a}aria-label="${l}"${b2} role="menuitem">${ic}<span>${l.split('.')[0]}</span></button>`);
  if(host&&el._dc!==h){ const cur=el.querySelector('.dc-bar'); if(cur) cur.remove(); if(h){ host.insertAdjacentHTML('afterbegin',`<span class="dc-bar">${h}</span>`); icons(); } el._dc=h; } return r; };

/* effects: tap burst (phone), cursor + trail (desktop) */
let _dcTrailT=0;
function dcBurst(x,y,e,n){ for(let i=0;i<n;i++){ const p=document.createElement('span'); p.className='dc-p'; p.textContent=e; const a=Math.random()*Math.PI*2, d=30+Math.random()*60; p.style.cssText=`left:${x}px;top:${y}px;--dx:${Math.cos(a)*d}px;--dy:${Math.sin(a)*d-20}px;--rr:${(Math.random()*120-60)|0}deg`; document.body.appendChild(p); setTimeout(()=>p.remove(),900); } }
const dcFxOf=t=>{ const sc=t&&t.closest&&t.closest('.dc-scope[data-dc-fx]'); if(!sc||sc.closest('.dc-editing')) return null; try{ return JSON.parse(sc.dataset.dcFx); }catch(e){ return null; } };
document.addEventListener('pointerdown',e=>{ const fx=dcFxOf(e.target); if(fx&&fx.tap&&dcView()==='m') dcBurst(e.clientX,e.clientY,fx.tap,7); },{passive:true});
document.addEventListener('pointermove',e=>{ if(e.pointerType!=='mouse') return; const fx=dcFxOf(e.target); const sc=e.target.closest&&e.target.closest('.dc-scope'); if(sc) sc.style.cursor=fx&&fx.cursor&&dcView()==='d'?`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='32' height='32'><text y='26' font-size='26'>${fx.cursor}</text></svg>`)}") 4 4, auto`:''; if(!fx||!fx.trail||dcView()!=='d') return; const now=performance.now(); if(now-_dcTrailT<45) return; _dcTrailT=now; const p=document.createElement('span'); p.className='dc-p dc-trail'; p.textContent=fx.trail; p.style.cssText=`left:${e.clientX}px;top:${e.clientY}px;--dx:${(Math.random()*20-10)|0}px;--dy:${18+Math.random()*16}px;--rr:${(Math.random()*60-30)|0}deg`; document.body.appendChild(p); setTimeout(()=>p.remove(),900); },{passive:true});

/* editor: Decor tab */
SP_TABS.splice(1,0,['decor','Decor & code','sticker']);
function dcEdL(){ const S=state._spDraft; if(!S.dev) S.dev=dcNorm(); _dcEdDev=_dcEdDev||dcView(); return S.dev[_dcEdDev]; }
const _seb9zzzg=spEdBody; spEdBody=function(){ if(!_spEd||_spEd.tab!=='decor') return _seb9zzzg.apply(this,arguments); const L=dcEdL(), dv=_dcEdDev, t=_dcSel!=null?L.st[_dcSel]:null, o=dv==='m'?'d':'m', ol=state._spDraft.dev[o];
  const seg=`<div class="dc-seg" role="tablist">${[['m','Phone layer','smartphone'],['d','Desktop layer','monitor']].map(([k,l,ic])=>`<button type="button" data-act="dc-dev" data-val="${k}" aria-selected="${dv===k}" data-testid="decor-layer-${k}" class="press${dv===k?' on':''}"><i data-lucide="${ic}"></i>${l}${dcHas(state._spDraft.dev[k])?'<em></em>':''}</button>`).join('')}</div>`;
  const sel=t?`<div class="dc-selbox" data-testid="decor-selected"><p class="sp-ed-sub"><i data-lucide="mouse-pointer-2"></i>Selected sticker <span>Drag it on your profile to move it</span></p>
    ${t.k==='text'?`<label class="sp-f"><span>Text</span><input type="text" maxlength="80" value="${esc(t.v)}" data-dc="v" class="sp-in" data-testid="decor-sel-text"></label><div class="sp-chips">${['Permanent Marker','Pacifico','Bebas Neue','Press Start 2P','VT323','Lobster','Cinzel','Caveat'].map(f=>`<button type="button" data-act="dc-prop" data-k="f" data-val="${f}" class="sp-chip press${t.f===f?' on':''}" style="font-family:'${f}'">${f.split(' ')[0]}</button>`).join('')}</div>`:''}
    ${[['s','Size',12,520,'px'],['r','Rotate',-180,180,'\u00b0'],['o','Opacity',10,100,'%']].map(([k,l,a,b,u])=>`<label class="sp-f"><span>${l}<em data-dc-out="${k}">${t[k]}${u}</em></span><input type="range" min="${a}" max="${b}" value="${t[k]}" data-dc="${k}" data-unit="${u}" class="sp-range" data-testid="decor-sel-${k}"></label>`).join('')}
    ${t.k==='shape'||t.k==='text'?`<label class="sp-f sp-col"><span>Color</span><span class="sp-col-row"><input type="color" value="${t.c}" data-dc="c" data-testid="decor-sel-color"></span></label>`:''}
    <div class="sp-chips">${DC_ANIMS.map(([k,l])=>`<button type="button" data-act="dc-prop" data-k="a" data-val="${k}" data-testid="decor-anim-${k||'none'}" class="sp-chip press${t.a===k?' on':''}">${l}</button>`).join('')}</div>
    <div class="dc-row"><button type="button" data-act="dc-order" data-val="1" class="sp-mini press" data-testid="decor-front"><i data-lucide="bring-to-front"></i>Front</button><button type="button" data-act="dc-order" data-val="-1" class="sp-mini press" data-testid="decor-back"><i data-lucide="send-to-back"></i>Back</button><button type="button" data-act="dc-dup" class="sp-mini press" data-testid="decor-duplicate"><i data-lucide="copy"></i>Copy</button><button type="button" data-act="dc-del" class="sp-mini press is-danger" data-testid="decor-delete"><i data-lucide="trash-2"></i>Delete</button><button type="button" data-act="dc-desel" class="sp-mini press" data-testid="decor-done"><i data-lucide="check"></i>Done</button></div></div>`:'';
  const fx=dv==='m'?`<p class="sp-ed-sub"><i data-lucide="hand"></i>Tap burst <span>Phone only. Pops when visitors tap your page</span></p>${dcFxChips('tap',L.fx.tap)}`:`<p class="sp-ed-sub"><i data-lucide="mouse-pointer-click"></i>Custom cursor <span>Desktop only</span></p>${dcFxChips('cursor',L.fx.cursor)}<p class="sp-ed-sub"><i data-lucide="sparkles"></i>Cursor trail <span>Desktop only</span></p>${dcFxChips('trail',L.fx.trail)}`;
  return `<p class="sp-hint">Like the old MySpace days. Your <b>${dv==='m'?'phone':'desktop'}</b> layer is what ${dv==='m'?'phone':'desktop'} visitors see. Everyone can switch views from the top bar to see the other one.</p>${seg}
   ${sel}
   <p class="sp-ed-sub"><i data-lucide="smile-plus"></i>Stickers <span>${L.st.length}/40 \u00b7 tap to drop one on your page</span></p>
   <div class="dc-pal" data-testid="decor-emoji">${DC_EMO.map(e=>`<button type="button" data-act="dc-add" data-k="emoji" data-val="${e}" class="press" aria-label="Add ${e}">${e}</button>`).join('')}</div>
   <div class="dc-pal is-shapes" data-testid="decor-shapes">${Object.keys(DC_SHAPES).map(k=>`<button type="button" data-act="dc-add" data-k="shape" data-val="${k}" class="press" aria-label="Add ${k}" data-testid="decor-add-${k}"><svg viewBox="0 0 24 24" fill="currentColor">${DC_SHAPES[k]}</svg></button>`).join('')}</div>
   <div class="dc-row"><input type="text" id="dc-tx" maxlength="80" placeholder="Word art, e.g. thanks 4 the add" class="sp-in" data-testid="decor-text-input"><button type="button" data-act="dc-add" data-k="text" class="sp-mini press" data-testid="decor-add-text"><i data-lucide="type"></i>Add</button></div>
   <div class="dc-row"><input type="url" id="dc-img" placeholder="Image or GIF link (https://...)" class="sp-in" data-testid="decor-image-input"><button type="button" data-act="dc-add" data-k="img" class="sp-mini press" data-testid="decor-add-image"><i data-lucide="image-plus"></i>Add</button></div>
   ${fx}
   <p class="sp-ed-sub"><i data-lucide="code-xml"></i>Custom CSS <span>Styles your profile only. It can never touch the rest of Treesh</span></p>
   <textarea data-dc="css" rows="6" spellcheck="false" class="sp-in dc-code" placeholder=".sp-card { border: 2px dashed hotpink; }\nh1 { text-shadow: 0 0 12px #ff00ff; }" data-testid="decor-css">${esc(L.css)}</textarea>
   <p class="sp-ed-sub"><i data-lucide="square-code"></i>Code box <span>HTML, CSS and JavaScript run in a safe box on your page</span></p>
   <textarea data-dc="html" rows="6" spellcheck="false" class="sp-in dc-code" placeholder="<marquee>welcome 2 my page</marquee>" data-testid="decor-html">${esc(L.html)}</textarea>
   <div class="dc-row">${dcHas(ol)?`<button type="button" data-act="dc-copy" class="sp-mini press" data-testid="decor-copy-layer"><i data-lucide="copy-plus"></i>Copy from ${o==='m'?'phone':'desktop'}</button>`:''}${dcHas(L)?`<button type="button" data-act="dc-clear" class="sp-mini press is-danger" data-testid="decor-clear"><i data-lucide="eraser"></i>Clear this layer</button>`:''}</div>`; };
function dcFxChips(k,cur){ return `<div class="dc-pal is-fx">${DC_FX.map(e=>`<button type="button" data-act="dc-fx" data-k="${k}" data-val="${e}" class="press${cur===e?' on':''}" data-testid="decor-fx-${k}-${e?DC_FX.indexOf(e):'none'}" aria-label="${e||'None'}">${e||'<i data-lucide="ban"></i>'}</button>`).join('')}</div>`; }
function dcRefresh(paintEd){ dcPaintOwn(); if(paintEd) spEdPaint(); }
document.addEventListener('click',e=>{ const b=e.target&&e.target.closest&&e.target.closest('[data-act^="dc-"]'); if(!b) return; const a=b.dataset.act, v=b.dataset.val; e.preventDefault(); e.stopImmediatePropagation();
  if(a==='dc-view'){ state._dcView=dcView()==='m'?'d':'m'; if(state._dcView===dcNative()) state._dcView=null; dcPaintAll(); toast(dcView()==='m'?'Phone view':'Desktop view','You\u2019re seeing the '+(dcView()==='m'?'phone':'desktop')+' design'); return; }
  if(a==='dc-plain'){ state._dcPlain=!state._dcPlain; dcPaintAll(); return; }
  if(!_spEd||!state._spDraft) return; const L=dcEdL();
  if(a==='dc-dev'){ _dcEdDev=v; _dcSel=null; state._dcView=v===dcNative()?null:v; dcRefresh(true); pfbSync(); return; }
  if(a==='dc-add'){ if(L.st.length>=40){ toast('That\u2019s 40 stickers','Delete one to add more'); return; } const sc=document.getElementById('profile-scroll'), z=+(sc&&sc.style.getPropertyValue('--dcz'))||1; let val=v;
    if(b.dataset.k==='text'){ const i=document.getElementById('dc-tx'); val=(i&&i.value.trim())||'thanks 4 the add'; }
    if(b.dataset.k==='img'){ const i=document.getElementById('dc-img'); val=spUrl(i&&i.value); if(!val){ toast('Paste an https image or GIF link'); return; } }
    const y=sc?Math.round((sc.scrollTop+sc.clientHeight*.22)/z):200; L.st.push(dcSt({k:b.dataset.k,v:val,x:30+Math.random()*40,y,s:b.dataset.k==='img'?140:b.dataset.k==='text'?36:72,r:(Math.random()*24-12)|0,c:b.dataset.k==='text'?'#ffffff':'#ff66cc'})); _dcSel=L.st.length-1; dcRefresh(true); return; }
  if(a==='dc-fx'){ L.fx[b.dataset.k]=v; dcRefresh(true); return; }
  if(a==='dc-clear'){ state._spDraft.dev[_dcEdDev]=dcLayer(); _dcSel=null; dcRefresh(true); return; }
  if(a==='dc-copy'){ const o=_dcEdDev==='m'?'d':'m'; state._spDraft.dev[_dcEdDev]=dcLayer(JSON.parse(JSON.stringify(state._spDraft.dev[o]))); _dcSel=null; dcRefresh(true); toast('Copied','Now tweak it for this screen'); return; }
  const t=_dcSel!=null&&L.st[_dcSel]; if(!t) return;
  if(a==='dc-prop'){ t[b.dataset.k]=v; dcRefresh(true); }
  else if(a==='dc-del'){ L.st.splice(_dcSel,1); _dcSel=null; dcRefresh(true); }
  else if(a==='dc-desel'){ _dcSel=null; dcRefresh(true); }
  else if(a==='dc-dup'){ if(L.st.length<40){ L.st.push(dcSt(Object.assign({},t,{id:'',x:Math.min(95,t.x+6),y:t.y+30}))); _dcSel=L.st.length-1; dcRefresh(true); } }
  else if(a==='dc-order'){ const j=Math.max(0,Math.min(L.st.length-1,_dcSel+(+v))); if(j!==_dcSel){ const [x]=L.st.splice(_dcSel,1); L.st.splice(j,0,x); _dcSel=j; dcRefresh(true); } } },true);
let _dcCodeT=0;
document.addEventListener('input',e=>{ const t=e.target, k=t&&t.dataset&&t.dataset.dc; if(!k||!_spEd||!state._spDraft) return; e.stopImmediatePropagation(); const L=dcEdL();
  if(k==='css'||k==='html'){ L[k]=t.value.slice(0,k==='css'?6000:10000); clearTimeout(_dcCodeT); _dcCodeT=setTimeout(dcPaintOwn,500); return; }
  const s=_dcSel!=null&&L.st[_dcSel]; if(!s) return; s[k]=t.type==='range'?+t.value:t.value; const out=document.querySelector(`#sp-ed [data-dc-out="${k}"]`); if(out) out.textContent=t.value+(t.dataset.unit||''); dcPaintOwn(); },true);
/* drag stickers while editing */
let _dcDrag=null;
document.addEventListener('pointerdown',e=>{ const st=e.target&&e.target.closest&&e.target.closest('#profile-scroll.dc-editing .dc-st'); if(!st||!state._spDraft) return; e.preventDefault(); const i=+st.dataset.i, L=dcEdL(), ly=st.parentElement, sc=document.getElementById('profile-scroll'), z=+(sc.style.getPropertyValue('--dcz'))||1;
  if(_dcSel!==i){ _dcSel=i; spEdPaint(); ly.querySelectorAll('.dc-st.on').forEach(x=>x.classList.remove('on')); st.classList.add('on'); }
  _dcDrag={i,st,ly,z,L,px:e.clientX,py:e.clientY,x:L.st[i].x,y:L.st[i].y}; st.setPointerCapture&&st.setPointerCapture(e.pointerId); st.classList.add('is-drag'); },true);
document.addEventListener('pointermove',e=>{ const D=_dcDrag; if(!D) return; e.preventDefault(); const w=D.ly.getBoundingClientRect().width/ D.z||1, s=D.L.st[D.i]; s.x=Math.max(0,Math.min(100,D.x+(e.clientX-D.px)/D.z/w*100*D.z)); s.y=Math.max(0,Math.round(D.y+(e.clientY-D.py)/D.z)); D.st.style.left=s.x+'%'; D.st.style.top=s.y+'px'; },{passive:false});
document.addEventListener('pointerup',()=>{ if(!_dcDrag) return; _dcDrag.st.classList.remove('is-drag'); _dcDrag=null; },true);
const _spc9zzzg=spEdClose; spEdClose=function(){ _dcSel=null; _dcEdDev=null; const r=_spc9zzzg.apply(this,arguments); setTimeout(dcPaintOwn,30); return r; };
