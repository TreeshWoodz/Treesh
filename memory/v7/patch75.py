import re
p='/app/frontend/public/songcoder.html'; s=open(p).read()
def R(a,b):
    global s
    assert a in s,a[:90]; s=s.replace(a,b,1)
# 1. bars stay put
s=re.sub(r'^@media \(max-width:760px\)\{body\.ui-hide[^\n]*\n','',s,flags=re.M)
s=re.sub(r'^@media \(max-width:760px\)\{\.ui-peek[^\n]*\n','',s,flags=re.M)
s=re.sub(r'^ *(body\.ui-hide|\.ui-peek)[^\n]*\n','',s,flags=re.M)
s=s.replace(',body.gated>.ui-peek{','{')
R('<button type="button" class="ui-peek" aria-label="Show menu" data-testid="show-bars-btn"></button>\n','')
R(" document.body.classList.remove('ui-hide');","")
a=s.index("  const phone = matchMedia('(max-width:760px)'), body = document.body, seen"); b=s.index("  let drag = null;",a)
s=s[:a]+"  const phone = matchMedia('(max-width:760px)');\n"+s[b:]
R("/* phone shell: bars slide away while reading, panels are sheets you can pull down */","/* phone panels are sheets you can pull down */")
R("The bars slide away while you scroll. Scroll up or tap to bring them back. Panels open as sheets you can pull down.","Panels open as sheets you can pull down to close.")
assert 'ui-hide' not in s and 'ui-peek' not in s
# 2. visible sign-in
a=s.index("      ${v === 'signin' && gate.team ?"); b=s.index("\n",a)
s=s[:a]+"""      ${v === 'signin' ? `<button type="button" class="g-link" data-g="more" aria-expanded="${gate.team}" data-testid="gate-more-btn">${gate.team ? 'Fewer ways to sign in' : 'More ways to sign in'}${icon(gate.team ? 'chevron-up' : 'chevron-down')}</button>${gate.team ? `<div class="g-team"><button type="button" class="btn g-wide" data-g="github" data-testid="gate-github-btn">${icon('github')}Continue with GitHub</button><form id="g-code">${gfield('g-passcode', 'Passcode', 'password', { ac:'off', tid:'gate-passcode-input' })}<button class="btn g-wide" data-testid="gate-passcode-btn">Sign in with passcode</button></form></div>` : ''}` : ''}"""+s[b:]
R("    if (a === 'github'){ sessionStorage.setItem('mad_team', '1'); location.href","    if (a === 'more'){ gate.email = $('#g-email').value.trim(); gate.team = !gate.team; gate.err = ''; renderGate(); if (gate.team) $('.g-team').scrollIntoView({ block:'end', behavior:'smooth' }); return; }\n    if (a === 'github'){ sessionStorage.setItem('mad_team', '1'); let w = window; try { if (window.top.location.origin === location.origin) w = window.top; } catch {} w.location.href")
# 3. search can be closed by touch
s=re.sub(r'(<div class="modal gs"[^>]*>)',r'\1<button type="button" class="icon-btn gs-x" data-nolbl data-gs-close aria-label="Close" data-testid="global-search-close-btn">${icon("x")}</button>',s)
R("    const ap = e.target.closest('[data-ap]');","    const ap = e.target.closest('[data-ap]');")
# 4. model photos
R("['models', 'camera', 'Models', 'Profiles and comp cards'],","['mphotos', 'image-plus', 'Add model photos', 'Pick a model, then upload'], ['models', 'camera', 'Models', 'Profiles and comp cards'],")
R("    if (k === 'song') return startEdit","    if (k === 'mphotos') return pickModelPhotos();\n    if (k === 'song') return startEdit")
R("function wireHome(){","""function openModelPhotos(m){
  openModelDrawer(m); const d = $('#m-drop'); if (!d) return;
  setTimeout(() => { if (document.activeElement) document.activeElement.blur(); d.closest('.set-sec').scrollIntoView({ block:'start' }); }, 380);
}
function pickModelPhotos(){
  const list = state.models.slice().sort((a, b) => a.name.localeCompare(b.name));
  modal({ title:'Add photos to which model?', ico:'image-plus', testid:'model-photos-modal', body:`<div class="md-list mp-list">${list.map(m => `<button type="button" class="md-row" data-mp="${esc(m.id)}" data-testid="model-photos-pick-${esc(m.id)}"><span class="rv-av" ${bgImg(m.headshot)}></span><span class="tx"><b>${esc(m.name)}</b><small>${m.photos.length} photo${m.photos.length === 1 ? '' : 's'}</small></span>${icon('chevron-right')}</button>`).join('')}<button type="button" class="md-row" data-mp="" data-testid="model-photos-new-btn"><span class="rv-av">${icon('user-plus')}</span><span class="tx"><b>New model</b><small>Make a profile with photos</small></span>${icon('chevron-right')}</button></div>`, actions:[{ label:'Cancel', testid:'model-photos-cancel-btn' }] });
  const box = $('.mp-list'); box.addEventListener('click', e => { const b = e.target.closest('[data-mp]'); if (!b) return; const m = state.models.find(x => x.id === b.dataset.mp); box.closest('.modal-wrap').remove(); openModelPhotos(m); });
}
function wireHome(){""")
R('<button class="icon-btn" data-mact="edit" data-id="${esc(m.id)}" title="Edit" data-testid="model-edit-btn">','<button class="icon-btn" data-mact="photos" data-id="${esc(m.id)}" title="Add photos" aria-label="Add photos" data-testid="model-add-photos-btn">${icon(\'image-plus\')}</button><button class="icon-btn" data-mact="edit" data-id="${esc(m.id)}" title="Edit" data-testid="model-edit-btn">')
i=s.index('</style>\n</head>\n<body')
s=s[:i]+""".gs{position:relative}.gs>.search{margin-right:54px}.gs-x{position:absolute;top:18px;right:16px;width:44px;height:44px}
.mp-list{max-height:52vh;overflow-y:auto;overflow-x:hidden;margin-top:6px}.mp-list .rv-av{display:grid;place-items:center}
"""+s[i:]
s=re.sub(r'(<meta name="mad-build" content=")\d[^"]+','\\g<1>2027-01-01 03:40 · v7.5',s,count=1)
open(p,'w').write(s)
p='/app/netlify/functions/github.mjs'; m=open(p).read()
a=".then(r => r.ok ? r.json() : null).catch(() => null);\n  const d = Array.isArray(r) ? r[0] : r;"
assert a in m
m=m.replace(a,".then(async r => { if (r.ok) return r.json(); console.error('Treesh role check failed:', r.status, (await r.text()).slice(0, 300)); return null; }).catch(e => { console.error('Treesh role check failed:', e.message); return null; });\n  const d = Array.isArray(r) ? r[0] : r;",1)
open(p,'w').write(m)
