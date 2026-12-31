/* ---------- accounts + applications: people without an Icon page only ever see this full-screen space ---------- */
const isApplicant = () => signedIn() && state.auth.role === 'applicant';
const gate = { view:'boot', skip:false, forms:false, token:'', team:false, busy:false, err:'', email:'', apps:null, F:null, dir:'' };
const gated = () => gate.forms || !!gate.token || (!gate.skip && (!signedIn() || isApplicant()));
const LOGO = 'https://ik.imagekit.io/treesh/IMG_5825.png';
const POS_OPTS = [['center center', 'Center'], ['center top', 'Top'], ['center 25%', 'A little higher'], ['center 75%', 'A little lower'], ['center bottom', 'Bottom']];
const AP_ARTIST = [
  ['photos', 'Your photos', 'A clear photo of you, plus a wide one for the top of your page.', [['bgPos', 'Banner position on desktop', 'select', { opts: POS_OPTS }], ['bgPosMobile', 'Banner position on phones', 'select', { opts: POS_OPTS }]]],
  ['about', 'About you', 'Only your artist name is required.', [['name', 'Artist name', 'text', { req: 1, ph: 'Stage name', span: 2 }], ['role', 'What you do', 'text', { ph: 'Rapper, singer, producer…' }], ['location', 'Based in', 'text', { ph: 'Atlanta, GA' }], ['state', 'Home state', 'text', { list: 'us-states', ph: 'Pick a state or type a place' }], ['birthday', 'Birthday', 'text', { type: 'date' }]]],
  ['story', 'Your story', 'This shows on your page if you’re approved.', [['bio', 'Bio', 'textarea', { span: 2, ph: 'Where you’re from, your sound, what you’re about…' }], ['cashapp', 'Cash App', 'text', { ph: '$cashtag', span: 2 }]]]
];
const AP_MODEL = [
  ['photos', 'Your photos', 'Add a few. Tap the star on the one you want as your headshot.', [['bg-pos', 'Banner position on desktop', 'select', { opts: POS_OPTS }], ['bg-pos-mobile', 'Banner position on phones', 'select', { opts: POS_OPTS }]]],
  ['about', 'About you', 'Only your name is required.', MODEL_SECTIONS[0][2].filter(f => !['banner', 'bg-pos', 'bg-pos-mobile'].includes(f[0]))],
  ['sizes', 'Your measurements', 'Height is required. Fill in the rest if you know them.', MODEL_SECTIONS[1][2]],
  ['look', 'Your look', 'Pick what fits. You can skip any of these.', MODEL_SECTIONS[2][2]],
  ['work', 'Work and links', 'Where Treesh can see more of you.', [...MODEL_SECTIONS[3][2], ...MODEL_SECTIONS[4][2]]]
];
const apSteps = type => [...(type === 'model' ? AP_MODEL : AP_ARTIST), ['review', 'Check and send', 'Treesh admin reads every form. You can still change it after you send it.', []]];
const AP_ST = {
  pending: ['In review', 'hourglass', 'Treesh admin has your form. You can still change it.'],
  publishing: ['Being approved', 'loader', 'Treesh admin is approving this right now.'],
  declined: ['Not approved', 'message-square-warning', 'You can change your form and send it again.'],
  withdrawn: ['Stopped', 'circle-pause', 'Nobody will review this until you send it again.'],
  approved: ['Approved', 'badge-check', '']
};
const apType = t => t === 'model' ? 'Model' : 'Music artist';
const apPhoto = a => a.type === 'model' ? a.data.headshot : a.data.photo;
const bgImg = u => u ? `style="background-image:url(&quot;${esc(u)}&quot;)"` : '';
const apLabels = { photo:'Profile photo', bg:'Banner', banner:'Banner', photos:'Photos', headshot:'Headshot', meas:'Measurements' };
[...AP_ARTIST, ...AP_MODEL].forEach(s => s[3].forEach(f => { apLabels[f[0]] = f[1]; }));
function apRows(type, d, changed = []){
  const rows = [];
  apSteps(type).forEach(([k, , , fs]) => {
    if (k === 'sizes') MEAS.forEach(([m, l]) => { if (d.meas && d.meas[m] != null) rows.push([l, `${m === 'height' ? ftIn(d.meas[m]) : cmToIn(d.meas[m]) + ' in'} (${d.meas[m]} cm)`, changed.includes('meas')]); });
    fs.forEach(([f, l, t, o = {}]) => { if (!d[f]) return; const v = t === 'select' ? ((o.opts || []).find(x => x[0] === d[f]) || [0, d[f]])[1] : d[f]; rows.push([l, v, changed.includes(f)]); });
  });
  return `<dl class="ap-dl">${rows.map(([l, v, c]) => `<div class="${c ? 'chg' : ''}"><dt>${esc(l)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`;
}
function apPics(type, d){
  const list = type === 'model' ? [...d.photos.map(p => [p.url, p.url === d.headshot ? 'Headshot' : p.kind === 'digital' ? 'Digital' : 'Portfolio']), ...(d.banner ? [[d.banner, 'Banner']] : [])] : [[d.photo, 'Profile photo'], ...(d.bg ? [[d.bg, 'Banner']] : [])];
  return `<div class="ap-pics">${list.filter(x => x[0]).map(([u, l]) => `<figure><img src="${esc(u)}" alt="${esc(l)}" loading="lazy"><figcaption>${l}</figcaption></figure>`).join('')}</div>`;
}

function paintGate(){
  const on = gated(); document.body.classList.toggle('gated', on); $('#gate').hidden = !on;
  if (!on){ gate.view = 'boot'; return; }
  const inside = isApplicant() || gate.forms;
  if (gate.token) gate.view = 'newpass';
  else if (inside && !['home', 'form'].includes(gate.view)){ gate.view = 'home'; loadMine(); }
  else if (!inside && !['signin', 'signup', 'forgot', 'sent'].includes(gate.view)) gate.view = 'signin';
  renderGate();
}
const gfield = (id, label, type, o = {}) => `<div class="field"><label for="${id}">${label}</label><div class="with-btn"><input class="input" id="${id}" name="${o.name || id}" type="${type}" placeholder=" " autocomplete="${o.ac || 'off'}" value="${esc(o.v || '')}" ${type === 'email' ? 'inputmode="email" autocapitalize="none"' : ''} data-testid="${o.tid}">${type === 'password' ? `<button type="button" class="in-btn" data-g="peek" aria-label="Show password" data-testid="${o.tid}-show-btn">${icon('eye')}</button>` : ''}</div></div>`;
function renderGate(){
  const el = $('#gate'), v = gate.view;
  if (v === 'home') return renderMine();
  if (v === 'form') return renderForm();
  const off = !!state.auth.error && !signedIn(), sb = sbToken();
  const err = gate.err ? `<p class="g-err" role="alert" data-testid="gate-error">${icon('circle-alert')}<span>${esc(gate.err)}</span></p>` : '';
  const V = {
    signin: ['Sign in', 'Use your Treesh email and password.', `${gfield('g-email', 'Email', 'email', { ac:'username', v:gate.email, tid:'gate-email-input' })}${gfield('g-pass', 'Password', 'password', { ac:'current-password', tid:'gate-password-input' })}${err}<button class="btn btn-primary btn-big" data-testid="gate-signin-btn">Sign in</button><button type="button" class="g-link" data-g="forgot" data-testid="gate-forgot-btn">Forgot your password?</button>`],
    signup: ['Create your account', 'Free, and it works on treesh.app too.', `${gfield('g-name', 'Your name', 'text', { ac:'name', tid:'gate-name-input' })}${gfield('g-email', 'Email', 'email', { ac:'email', v:gate.email, tid:'gate-email-input' })}${gfield('g-pass', 'Password (8 or more characters)', 'password', { ac:'new-password', tid:'gate-password-input' })}${err}<button class="btn btn-primary btn-big" data-testid="gate-signup-btn">Create account</button>`],
    forgot: ['Reset your password', 'We’ll email you a link to pick a new one.', `${gfield('g-email', 'Email', 'email', { ac:'email', v:gate.email, tid:'gate-email-input' })}${err}<button class="btn btn-primary btn-big" data-testid="gate-forgot-send-btn">Email me a link</button><button type="button" class="g-link" data-g="signin" data-testid="gate-back-btn">Back to sign in</button>`],
    newpass: ['Pick a new password', 'You’ll be signed in right after.', `${gfield('g-pass', 'New password (8 or more characters)', 'password', { ac:'new-password', tid:'gate-password-input' })}${err}<button class="btn btn-primary btn-big" data-testid="gate-newpass-btn">Save password</button>`],
    sent: ['Check your email', gate.sent === 'forgot' ? `If ${esc(gate.email)} has an account, a reset link is on its way.` : `Open the link we sent to ${esc(gate.email)}, then sign in. Already have an account? Just sign in.`, `${err}<button type="button" class="btn btn-primary btn-big" data-g="signin" data-testid="gate-sent-signin-btn">Go to sign in</button>${gate.sent === 'signup' ? `<button type="button" class="g-link" data-g="resend" data-testid="gate-resend-btn">Send the email again</button>` : ''}`]
  }[v] || ['', '', ''];
  el.innerHTML = `<div class="g-split"><div class="g-hero"><img src="${LOGO}" alt="Treesh"><h1>Put your name on Treesh.</h1><p>Make an account, send your artist or model form, and follow it here until it’s approved.</p></div>
    <div class="g-panel" data-testid="gate-panel">${v === 'signin' || v === 'signup' ? `<div class="g-tabs" data-on="${v}"><i></i><button type="button" data-g="signin" class="${v === 'signin' ? 'on' : ''}" data-testid="gate-tab-signin">Sign in</button><button type="button" data-g="signup" class="${v === 'signup' ? 'on' : ''}" data-testid="gate-tab-signup">New account</button></div>` : ''}
      <form id="g-form" novalidate><h2 data-testid="gate-title">${V[0]}</h2><p class="g-sub" data-testid="gate-subtitle">${V[1]}</p>${V[2]}</form>
      ${v === 'signin' && sb ? `<button type="button" class="btn g-wide" data-g="treesh" data-testid="gate-treesh-btn">${icon('user-round-check')}Use my treesh.app sign-in</button>` : ''}
      ${off ? `<div class="g-off" data-testid="gate-offline"><span>${esc(state.auth.error)}</span><button type="button" class="btn btn-sm" data-g="retry" data-testid="gate-retry-btn">Try again</button><button type="button" class="btn btn-sm" data-g="skip" data-testid="gate-skip-btn">Work offline</button></div>` : ''}
      ${v === 'signin' ? `<div class="g-team ${gate.team ? 'open' : ''}"><button type="button" class="g-link" data-g="team" aria-expanded="${gate.team}" data-testid="gate-team-btn">${icon('shield-check')}Treesh team sign-in${icon('chevron-down', 'chev')}</button>${gate.team ? `<div class="g-team-in"><button type="button" class="btn g-wide" data-g="github" data-testid="gate-github-btn">${icon('github')}Continue with GitHub</button><form id="g-code">${gfield('g-passcode', 'Admin passcode', 'password', { ac:'off', tid:'gate-passcode-input' })}<button class="btn g-wide" data-testid="gate-passcode-btn">Sign in with passcode</button></form></div>` : ''}</div>` : ''}
    </div></div>`;
  icons();
}
async function gateDone(d){
  setAuth(d); await checkSession();
  gate.err = ''; gate.email = '';
  if (isApplicant()) return;
  reloadAll(); if (isAdmin()) checkActivityAlert();
  toast(isIcon() ? `Welcome, ${state.auth.login || 'Icon'}. Your changes go to Treesh admin for review.` : 'Signed in. This device stays signed in for 30 days.', 'ok', 4000);
  if (isIcon()) setTimeout(() => startTour(), 1500);
}
async function gateSend(fn){
  if (gate.busy) return; gate.busy = true; gate.err = '';
  $$('#gate button').forEach(b => { b.disabled = true; });
  const keep = $('#g-email') ? $('#g-email').value.trim() : gate.email; gate.email = keep;
  try { await fn(); } catch (e){ gate.err = e.message; if (e.code === 'confirm'){ gate.view = 'sent'; gate.sent = 'signup'; } }
  gate.busy = false; if (gated()) renderGate();
}
function wireGate(){
  const el = $('#gate'), go = v => { if ($('#g-email')) gate.email = $('#g-email').value.trim(); gate.view = v; gate.err = ''; renderGate(); const f = $('#g-form input'); if (f && innerWidth > 760) f.focus(); };
  el.addEventListener('submit', e => {
    e.preventDefault(); const q = id => ($('#' + id) || {}).value || '';
    const email = q('g-email').trim(), password = q('g-pass'), name = q('g-name').trim(), code = q('g-passcode');
    if (e.target.id === 'g-code') return code && gateSend(async () => gateDone(await authReq('POST', { passcode: code })));
    if (gate.view === 'signin') return gateSend(async () => gateDone(await authReq('POST', { email, password }, '/account/login')));
    if (gate.view === 'signup') return gateSend(async () => { const d = await authReq('POST', { name, email, password }, '/account/signup'); if (d.confirm){ gate.view = 'sent'; gate.sent = 'signup'; } else await gateDone(d); });
    if (gate.view === 'forgot') return gateSend(async () => { await authReq('POST', { email }, '/account/forgot'); gate.view = 'sent'; gate.sent = 'forgot'; });
    if (gate.view === 'newpass') return gateSend(async () => { const d = await authReq('POST', { access_token: gate.token, password }, '/account/password'); gate.token = ''; gate.view = 'boot'; toast('Password saved.', 'ok'); if (d.signedIn) await gateDone(d); else paintGate(); });
  });
  el.addEventListener('click', async e => {
    const b = e.target.closest('[data-g]'); if (!b || gate.busy) return; const a = b.dataset.g;
    if (['signin', 'signup', 'forgot'].includes(a)){ gate.token = ''; return go(a); }
    if (a === 'peek'){ const i = b.parentElement.querySelector('input'), on = i.type === 'password'; i.type = on ? 'text' : 'password'; b.innerHTML = icon(on ? 'eye-off' : 'eye'); b.setAttribute('aria-label', on ? 'Hide password' : 'Show password'); return icons(); }
    if (a === 'team'){ gate.team = !gate.team; return renderGate(); }
    if (a === 'github'){ location.href = `${API}/oauth/start?return=${encodeURIComponent(location.pathname)}`; return; }
    if (a === 'treesh'){ const t = sbToken(); return gateSend(async () => gateDone(await authReq('POST', { access_token: t && t.token }, '/account/token'))); }
    if (a === 'resend') return gateSend(async () => { await authReq('POST', { email: gate.email }, '/account/resend'); toast('Sent again. Check your spam folder too.', 'ok'); });
    if (a === 'retry') return checkSession();
    if (a === 'skip'){ gate.skip = true; paintGate(); return reloadAll(); }
    mineAct(a, b);
  });
  el.addEventListener('input', formInput); el.addEventListener('change', formPick);
  window.addEventListener('keydown', e => { if (gated() && (e.metaKey || e.ctrlKey) && /^(k|Enter)$/i.test(e.key)){ e.preventDefault(); e.stopImmediatePropagation(); } }, true);
}
async function gateHash(){
  const h = new URLSearchParams(location.hash.slice(1)), t = h.get('access_token'), type = h.get('type');
  if (!t && !h.get('error_description')) return;
  history.replaceState(null, '', location.pathname + location.search);
  if (!t){ gate.view = 'signin'; gate.err = 'That link has expired. Sign in, or ask for a new one.'; return; }
  if (type === 'recovery'){ gate.token = t; return; }
  try { await authReq('POST', { access_token: t }, '/account/token'); toast('Email confirmed. You’re signed in.', 'ok'); } catch (e){ gate.view = 'signin'; gate.err = e.message; }
}

/* my forms */
async function loadMine(){
  try { gate.apps = (await authReq('GET', null, '/apply')).apps; gate.loadErr = ''; }
  catch (e){ gate.loadErr = e.message; if (e.status === 401) return checkSession(); }
  if (gate.view === 'home') renderMine();
}
function openForms(){ gate.forms = true; paintGate(); }
function renderMine(){
  const apps = gate.apps, el = $('#gate'), left = apps ? ['artist', 'model'].filter(t => !apps.some(a => a.type === t) && !(isIcon() && t === 'artist')) : [];
  const card = a => { const s = AP_ST[a.status] || AP_ST.pending, edit = !['approved', 'publishing'].includes(a.status);
    return `<article class="ap-card st-${a.status}" data-id="${a.id}" data-testid="application-${a.type}"><div class="ap-ph" ${bgImg(apPhoto(a))}></div><div class="ap-in"><span class="ap-st" data-testid="application-status">${icon(s[1])}${s[0]}</span><h2 data-testid="application-name">${esc(a.data.name)}</h2><p>${apType(a.type)} form · sent ${when(a.updatedAt)}</p>
      <p class="ap-say">${a.status === 'approved' ? (a.type === 'model' ? 'Your model profile is on Treesh.' : 'You have an Icon page now.') : s[2]}</p>${a.note ? `<p class="ap-note" data-testid="application-note"><b>From Treesh:</b> ${esc(a.note)}</p>` : ''}
      <div class="ap-acts">${edit ? `<button class="btn btn-primary" data-g="edit" data-testid="application-edit-btn">${icon('pencil')}${a.status === 'pending' ? 'Change it' : 'Change and send again'}</button>` : ''}${a.status === 'pending' ? `<button class="btn" data-g="stop" data-testid="application-stop-btn">${icon('circle-pause')}Stop review</button>` : ''}${edit ? `<button class="btn btn-ghost-danger" data-g="delete" data-testid="application-delete-btn">${icon('trash-2')}Delete</button>` : ''}${a.status === 'approved' && a.type === 'artist' && !isIcon() ? `<button class="btn btn-primary" data-g="enter" data-testid="application-enter-btn">Open my Icon tools</button>` : ''}</div></div></article>`; };
  const pick = t => `<button type="button" class="ap-pick ${t}" data-g="new" data-type="${t}" data-testid="apply-${t}-btn"><span>${icon(t === 'model' ? 'camera' : 'mic-vocal')}</span><b>${t === 'model' ? 'Apply as a model' : 'Apply as a music artist'}</b><small>${hasApDraft(t) ? 'Pick up where you left off' : t === 'model' ? 'Photos, measurements and your look' : 'Photos, your name and your story'}</small>${icon('arrow-right', 'go')}</button>`;
  el.innerHTML = `<div class="g-page"><header class="g-top"><img src="${LOGO}" alt="Treesh"><span class="g-me"><b data-testid="gate-account-name">${esc(state.auth.login || 'Your account')}</b><small data-testid="gate-account-email">${esc(state.auth.account || '')}</small></span>${gate.forms ? `<button class="btn btn-sm" data-g="leave" data-testid="gate-leave-btn">${icon('x')}Close</button>` : `<button class="btn btn-sm" data-g="signout" data-testid="gate-signout-btn">${icon('log-out')}Sign out</button>`}</header>
    <div class="g-body soft-scroll"><h1 data-testid="gate-home-title">${apps && apps.length ? 'Your forms' : 'What do you want to apply for?'}</h1>
      ${!apps ? (gate.loadErr ? `<div class="g-off"><span data-testid="gate-load-error">${esc(gate.loadErr)}</span><button class="btn btn-sm" data-g="reload" data-testid="gate-reload-btn">Try again</button></div>` : `<div class="ap-card skel" data-testid="gate-loading"></div>`) : `${apps.map(card).join('')}${apps.length && left.length ? '<h3 class="g-h3">You can also</h3>' : ''}<div class="ap-picks">${left.map(pick).join('')}</div>`}
      ${isApplicant() && apps ? `<button type="button" class="g-link" data-g="claim" data-testid="gate-claim-btn">Already have an Icon page on Treesh? Link it to this account</button>` : ''}</div></div>`;
  icons();
}
async function mineAct(a, b){
  const card = b.closest('[data-id]'), app = card && gate.apps.find(x => x.id === card.dataset.id);
  const send = async (method, path, msg) => { try { gate.apps = (await authReq(method, null, path)).apps; toast(msg, 'ok'); } catch (e){ toast(e.message, 'bad', 5000); await loadMine(); } renderMine(); };
  if (a === 'reload') return loadMine();
  if (a === 'new') return openForm(b.dataset.type, null);
  if (a === 'edit') return openForm(app.type, app);
  if (a === 'enter'){ await checkSession(); if (!gated()) reloadAll(); return; }
  if (a === 'leave'){ gate.forms = false; return paintGate(); }
  if (a === 'signout'){ try { setAuth(await authReq('DELETE')); gate.apps = null; toast('Signed out on this device.', 'info'); } catch (e){ toast(e.message, 'bad'); } return; }
  if (a === 'stop'){ if (await confirmModal({ title:'Stop the review?', ico:'circle-pause', testid:'application-stop-modal', body:'<p>Treesh admin won’t review this form anymore. It stays here, and you can send it again any time.</p>', ok:'Stop review' })) send('POST', `/apply/${app.id}/withdraw`, 'Review stopped.'); return; }
  if (a === 'delete'){ if (await confirmModal({ title:'Delete this form?', ico:'trash-2', tone:'danger', testid:'application-delete-modal', body:'<p>It’s removed for you and for Treesh admin. You can’t get it back.</p>', ok:'Delete form', okKind:'btn-danger' })){ localStorage.removeItem(apKey(app.type)); send('DELETE', `/apply/${app.id}`, 'Form deleted.'); } return; }
  if (a === 'claim') return modal({ title:'Link your Icon page', ico:'link-2', testid:'claim-modal', body:`<p>Tell Treesh admin which Icon you are and how they can check it’s you.</p><div class="field"><label for="claim-note">Your Icon name and proof</label><textarea class="textarea" id="claim-note" rows="3" maxlength="300" placeholder=" " data-testid="claim-note-input"></textarea></div>`, actions:[{ label:'Cancel', testid:'claim-cancel-btn' }, { label:'Send request', kind:'btn-primary', testid:'claim-send-btn', onClick: async c => { const note = $('#claim-note').value.trim(); if (!note) return toast('Write your Icon name first.', 'bad'); try { await authReq('POST', { note }, '/icon-request'); c(); toast('Sent. You’ll get your Icon tools here once Treesh admin links it.', 'ok', 5000); } catch (e){ toast(e.message, 'bad'); } } }] });
  formAct(a, b);
}

/* the form */
const apKey = t => `treesh_mad_apply:${state.auth.uid}:${t}`;
const hasApDraft = t => !!safeJSON(localStorage.getItem(apKey(t))).data;
function openForm(type, app){
  const dr = safeJSON(localStorage.getItem(apKey(type))), useDraft = dr.data && (app ? dr.id === app.id && dr.rev === app.rev : !dr.id);
  const d = useDraft ? dr.data : app ? JSON.parse(JSON.stringify(app.data)) : {};
  gate.F = { type, id: app && app.id, rev: app && app.rev, live: app && app.status === 'pending', step: 0, unit: localStorage.getItem('treesh_mad_units') || 'in', up: {}, d: { meas:{}, photos:[], ...d } };
  gate.view = 'form'; gate.dir = ''; renderForm();
  if (useDraft) toast('Picked up where you left off.', 'info');
}
const saveForm = () => { const F = gate.F; if (F) localStorage.setItem(apKey(F.type), JSON.stringify({ id: F.id || '', rev: F.rev || 0, data: F.d })); };
function tile(k, label, cls){
  const F = gate.F, u = F.d[k], up = F.up[k];
  return `<div class="ap-tile ${cls} ${u ? 'has' : ''}" ${bgImg(u)}><button type="button" data-g="pickphoto" data-k="${k}" data-testid="apply-${k}-upload-btn"><span>${icon(up ? 'loader' : u ? 'image-up' : 'image-plus')}</span><b>${up || (u ? 'Change' : label)}</b></button>${u ? `<button type="button" class="icon-btn" data-g="rmphoto" data-k="${k}" aria-label="Remove" data-testid="apply-${k}-remove-btn">${icon('x')}</button>` : ''}</div>`;
}
function photosHtml(){
  const F = gate.F, link = k => `<button type="button" class="g-link" data-g="link" data-k="${k}" data-testid="apply-${k}-link-btn">${icon('link-2')}Paste a photo link instead</button>`;
  if (F.type === 'artist') return `<div class="ap-tiles">${tile('photo', 'Add your photo', 'sq')}${tile('bg', 'Add a banner (optional)', 'wide')}</div><p class="err" id="ap-err" data-testid="apply-error-photo"></p>${link('photo')}`;
  return `<div class="ap-grid">${F.d.photos.map((p, i) => `<div class="ap-shot ${p.url === F.d.headshot ? 'hs' : ''}" ${bgImg(p.url)} data-i="${i}" data-testid="apply-photo-${i}"><button type="button" class="icon-btn" data-g="star" aria-label="Use as headshot" data-testid="apply-photo-star-btn">${icon('star')}</button><button type="button" class="icon-btn" data-g="rmshot" aria-label="Remove" data-testid="apply-photo-remove-btn">${icon('x')}</button><button type="button" class="kd" data-g="kind" data-testid="apply-photo-kind-btn">${p.kind === 'digital' ? 'Digital' : 'Portfolio'}</button></div>`).join('')}<div class="ap-tile add"><button type="button" data-g="pickphoto" data-k="photos" data-testid="apply-photos-upload-btn"><span>${icon(F.up.photos ? 'loader' : 'image-plus')}</span><b>${F.up.photos || 'Add photos'}</b></button></div></div><p class="err" id="ap-err" data-testid="apply-error-photos"></p>${link('photos')}<div class="ap-tiles">${tile('banner', 'Add a banner (optional)', 'wide')}</div>`;
}
function renderForm(){
  const F = gate.F, st = apSteps(F.type), [key, title, sub, fields] = st[F.step], last = F.step === st.length - 1;
  const swap = h => h.replace(/data-testid="model-/g, 'data-testid="apply-');
  const sizes = key === 'sizes' ? `<div class="g-tabs unit" data-on="${F.unit === 'cm' ? 'signup' : 'signin'}"><i></i><button type="button" data-g="unit" data-u="in" class="${F.unit === 'in' ? 'on' : ''}" data-testid="apply-unit-in-btn">Feet and inches</button><button type="button" data-g="unit" data-u="cm" class="${F.unit === 'cm' ? 'on' : ''}" data-testid="apply-unit-cm-btn">Centimeters</button></div><div class="grid2">${MEAS.map(([k, l]) => `<div class="field" data-mf="${k}"><label for="m-${k}">${l}${k === 'height' ? ' <span class="req">*</span>' : ''}</label><input class="input" id="m-${k}" data-meas="${k}" placeholder="${k === 'height' ? (F.unit === 'cm' ? '178' : `5'10&quot;`) : (F.unit === 'cm' ? '86' : '34')}" value="${esc(showMeas(F.d.meas[k], F.unit, k === 'height'))}" data-testid="apply-${k}-input"><p class="err" data-testid="apply-error-${k}"></p></div>`).join('')}</div>` : '';
  const jump = `<div class="ap-jump">${st.slice(0, -1).map((s, i) => `<button type="button" class="sug" data-g="goto" data-i="${i}" data-testid="apply-goto-${s[0]}-btn">${icon('pencil')}${s[1]}</button>`).join('')}</div>`;
  $('#gate').innerHTML = `<div class="g-page g-formpage"><header class="g-top"><button type="button" class="icon-btn" data-g="closeform" aria-label="Close" data-testid="apply-close-btn">${icon('x')}</button><span class="g-me"><b>${F.id ? 'Change your form' : apType(F.type) + ' form'}</b><small data-testid="apply-step-count">Step ${F.step + 1} of ${st.length}</small></span></header>
    <div class="ap-bar"><i style="transform:scaleX(${(F.step + 1) / st.length})"></i></div>
    <div class="g-body soft-scroll"><div class="ap-step ${gate.dir}" data-step="${key}" data-testid="apply-step-${key}"><h1>${title}</h1><p class="g-sub">${sub}</p>${key === 'photos' ? photosHtml() : ''}${sizes}${fields.length ? `<div class="grid2">${swap(fields.map(modelFieldHtml).join(''))}</div>` : ''}${last ? `${apPics(F.type, F.d)}${apRows(F.type, F.d)}${jump}` : ''}</div></div>
    <footer class="g-foot">${F.step ? `<button type="button" class="btn" data-g="back" data-testid="apply-back-btn">${icon('arrow-left')}Back</button>` : ''}<button type="button" class="btn btn-primary" data-g="${last ? 'submit' : 'next'}" data-testid="apply-${last ? 'submit' : 'next'}-btn">${last ? (F.live ? 'Send changes' : 'Send to Treesh') : 'Next'}${icon(last ? 'send' : 'arrow-right')}</button></footer><input type="file" id="ap-file" accept="image/*" hidden data-testid="apply-file-input"></div>`;
  $$('[data-mk]', $('#gate')).forEach(i => { i.value = F.d[i.dataset.mk] || ''; });
  const cats = splitNames(F.d.categories || ''); $$('[data-chip]', $('#gate')).forEach(b => { b.dataset.g = 'chip'; b.classList.toggle('on', cats.includes(b.dataset.chip)); });
  icons();
}
function formInput(e){
  const F = gate.F, t = e.target; if (!F || gate.view !== 'form') return;
  if (t.dataset.mk) F.d[t.dataset.mk] = t.value; else if (t.dataset.meas){ const v = parseMeas(t.value, F.unit, t.dataset.meas === 'height'); if (v == null) delete F.d.meas[t.dataset.meas]; else F.d.meas[t.dataset.meas] = v; } else return;
  const f = t.closest('.field'); if (f) f.classList.remove('invalid'); saveForm();
}
async function shrink(file){
  try { const b = await createImageBitmap(file), k = Math.min(1, 2000 / Math.max(b.width, b.height)), c = document.createElement('canvas'); c.width = Math.round(b.width * k); c.height = Math.round(b.height * k); c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); return await new Promise(r => c.toBlob(x => r(x || file), 'image/jpeg', .88)); } catch { return file; }
}
async function sendPhoto(file){
  const body = await shrink(file), r = await fetch(`${API}/apply-upload`, { method:'POST', credentials:'same-origin', headers:{ 'Content-Type':'application/octet-stream' }, body }).catch(() => null), d = r ? await r.json().catch(() => ({})) : {};
  if (!r || !r.ok || !d.url) throw new Error(d.message || 'The photo didn’t upload. Check your connection and try again.');
  return d.url;
}
const putPhoto = (F, k, url) => { if (k !== 'photos') F.d[k] = url; else if (!F.d.photos.some(p => p.url === url)){ F.d.photos.push({ url, kind:'portfolio' }); if (!F.d.headshot) F.d.headshot = url; } saveForm(); };
async function formPick(e){
  if (e.target.id !== 'ap-file') return;
  const F = gate.F, k = F.pick, files = [...e.target.files].slice(0, 30 - F.d.photos.length); if (!files.length) return;
  const paint = () => { if (gate.F === F && gate.view === 'form' && apSteps(F.type)[F.step][0] === 'photos') renderForm(); }; gate.dir = 'still';
  for (let i = 0; i < files.length; i++){ F.up[k] = files.length > 1 ? `Uploading ${i + 1} of ${files.length}` : 'Uploading…'; paint(); try { putPhoto(F, k, await sendPhoto(files[i])); } catch (err){ toast(err.message, 'bad', 5000); } }
  delete F.up[k]; if (gate.F === F) gate.dir = 'still'; paint();
}
function stepError(F, i){
  const key = apSteps(F.type)[i][0], d = F.d;
  if (key === 'photos') return F.type === 'artist' ? (!d.photo && ['ap', 'Add a photo of you first.']) : (!d.photos.length && ['ap', 'Add at least one photo first.']);
  if (key === 'about' && !(d.name || '').trim()) return ['name', 'Add your name.'];
  if (key === 'sizes' && d.meas.height == null) return ['height', 'Add your height.'];
  return null;
}
function showStepError([k, msg]){
  if (k === 'ap'){ $('#ap-err').textContent = msg; $('#ap-err').style.display = 'block'; $('#ap-err').scrollIntoView({ block:'center' }); return; }
  const f = $(`#gate [data-mf="${k}"]`); f.classList.add('invalid'); $('.err', f).textContent = msg; $('input', f).focus();
}
async function formAct(a, b){
  const F = gate.F; if (!F) return;
  const to = (i, dir) => { F.step = i; gate.dir = dir; renderForm(); }, still = () => { gate.dir = 'still'; renderForm(); saveForm(); };
  if (a === 'next'){ if (Object.keys(F.up).length) return toast('Wait for your photo to finish uploading.', 'info'); const er = stepError(F, F.step); return er ? showStepError(er) : to(F.step + 1, ''); }
  if (a === 'back') return to(F.step - 1, 'back');
  if (a === 'goto') return to(+b.dataset.i, 'back');
  if (a === 'closeform'){ gate.view = 'home'; gate.F = null; return renderMine(); }
  if (a === 'unit'){ F.unit = b.dataset.u; localStorage.setItem('treesh_mad_units', F.unit); return still(); }
  if (a === 'chip'){ const s = new Set(splitNames(F.d.categories || '')); s.has(b.dataset.chip) ? s.delete(b.dataset.chip) : s.add(b.dataset.chip); F.d.categories = [...s].join(', '); b.classList.toggle('on'); return saveForm(); }
  if (a === 'pickphoto'){ if (F.up[b.dataset.k]) return; F.pick = b.dataset.k; const i = $('#ap-file'); i.multiple = F.pick === 'photos'; return i.click(); }
  if (a === 'rmphoto'){ F.d[b.dataset.k] = ''; return still(); }
  const shot = b.closest('[data-i]'), p = shot && F.d.photos[+shot.dataset.i];
  if (a === 'star'){ F.d.headshot = p.url; return still(); }
  if (a === 'kind'){ p.kind = p.kind === 'digital' ? 'portfolio' : 'digital'; return still(); }
  if (a === 'rmshot'){ F.d.photos.splice(+shot.dataset.i, 1); if (F.d.headshot === p.url) F.d.headshot = (F.d.photos[0] || {}).url || ''; return still(); }
  if (a === 'link') return modal({ title:'Paste a photo link', ico:'link-2', testid:'apply-link-modal', body:`<div class="field"><label for="ap-link">Photo link</label><input class="input" id="ap-link" placeholder="https://…" inputmode="url" data-testid="apply-link-input"></div>`, actions:[{ label:'Cancel', testid:'apply-link-cancel-btn' }, { label:'Add photo', kind:'btn-primary', testid:'apply-link-add-btn', onClick: c => { const v = $('#ap-link').value.trim(); if (!/^https:\/\/[^\s"'<>\\()|`]{4,600}$/i.test(v)) return toast('Paste a full link that starts with https://', 'bad'); putPhoto(F, b.dataset.k, v); c(); still(); } }] });
  if (a === 'submit'){
    const bad = apSteps(F.type).findIndex((_, i) => stepError(F, i)); if (bad > -1){ to(bad, 'back'); return showStepError(stepError(F, bad)); }
    if (gate.busy) return; gate.busy = true; b.disabled = true;
    try {
      gate.apps = (await authReq(F.id ? 'PUT' : 'POST', F.id ? { rev: F.rev, data: F.d } : { type: F.type, data: F.d }, F.id ? `/apply/${F.id}` : '/apply')).apps;
      localStorage.removeItem(apKey(F.type)); gate.F = null; gate.view = 'home'; renderMine(); toast(F.live ? 'Changes sent. Treesh admin has been told.' : 'Sent. Treesh admin will take a look.', 'ok', 5000);
    } catch (e){ toast(e.message, 'bad', 6000); b.disabled = false; }
    gate.busy = false;
  }
}

/* applications in Icon review (admin) */
state.apps = []; state.appsGone = [];
const appsPending = () => state.apps.filter(a => a.status === 'pending' || a.status === 'publishing');
async function loadApplications(){ try { const d = await authReq('GET', null, '/apply-admin'); state.apps = d.apps || []; state.appsGone = d.gone || []; } catch {} }
function appsHtml(open){
  const pend = appsPending(), rest = state.apps.filter(a => !pend.includes(a)).slice(0, 12), o = a => open.has(a.id);
  const card = a => `<article class="rv-card" data-app="${a.id}" data-testid="review-app-${a.id}"><div class="rv-top"><span class="rv-av" ${bgImg(apPhoto(a))}></span><div class="pr-tx"><b data-testid="review-app-name">${esc(a.data.name)}</b><small>${apType(a.type)} · ${esc((a.who || {}).email || '')} · ${when(a.updatedAt)}</small></div>${a.rev > 1 ? `<span class="ap-chg" data-testid="review-app-changed">Changed</span>` : ''}</div>
    ${a.changed.length ? `<p class="rv-note" data-testid="review-app-changes">Last change: ${esc(a.changed.map(k => apLabels[k] || k).join(', '))}</p>` : ''}${o(a) ? `<div data-testid="review-app-details">${apPics(a.type, a.data)}${apRows(a.type, a.data, a.changed)}</div>` : ''}
    <div class="rv-acts"><button class="btn btn-sm" data-ap="view" data-testid="review-app-view-btn">${icon(o(a) ? 'chevron-up' : 'eye')}${o(a) ? 'Hide form' : 'Read form'}</button><button class="btn btn-sm btn-ghost-danger" data-ap="decline" data-testid="review-app-decline-btn">Decline</button><button class="btn btn-sm btn-primary" data-ap="approve" data-testid="review-app-approve-btn">${icon('check')}Approve</button></div></article>`;
  return `<div class="rv-list">${pend.length ? pend.map(card).join('') : `<div class="empty" data-testid="review-apps-empty">${icon('user-round-plus')}<b>No forms waiting</b><span>When someone applies as an artist or model, their form shows up here.</span></div>`}</div>
    ${rest.length || state.appsGone.length ? `<div class="lbl-row rv-sub">Earlier</div>` : ''}${rest.map(a => `<div class="rv-done" data-testid="review-app-done-${a.id}"><span class="rv-av" ${bgImg(apPhoto(a))}></span><span class="pr-tx"><b>${esc(a.data.name)}</b><small>${apType(a.type)} · ${{ approved:'Approved', declined:'Declined', withdrawn:'Stopped by them' }[a.status]} · ${when(a.updatedAt)}</small></span></div>`).join('')}${state.appsGone.map(g => `<div class="rv-done" data-testid="review-app-gone-${g.id}"><span class="rv-av">${icon('trash-2')}</span><span class="pr-tx"><b>${esc(g.name)}</b><small>${apType(g.type)} · Deleted by them · ${when(g.t)}</small></span></div>`).join('')}`;
}
async function appAct(b, open, paint){
  const id = b.closest('[data-app]').dataset.app, a = state.apps.find(x => x.id === id), act = b.dataset.ap; if (!a) return;
  const post = (action, x = {}) => authReq('POST', { uid: a.uid, id: a.id, rev: a.rev, action, ...x }, '/apply-admin');
  if (act === 'view'){ open.has(id) ? open.delete(id) : open.add(id); return paint(); }
  if (act === 'decline') return modal({ title:`Decline ${a.data.name}?`, ico:'x', testid:'app-decline-modal', body:`<p>They’ll see your note and can change their form and send it again.</p><div class="field"><label for="ap-why">Note to them</label><textarea class="textarea" id="ap-why" rows="3" maxlength="500" placeholder=" " data-testid="app-decline-note"></textarea></div>`, actions:[{ label:'Cancel', testid:'app-decline-cancel-btn' }, { label:'Decline', kind:'btn-danger', testid:'app-decline-confirm-btn', onClick: async c => { try { await post('decline', { note: $('#ap-why').value.trim() }); c(); toast('Declined. They can see your note.', 'info'); } catch (e){ c(); toast(e.message, 'bad', 5000); } loadIconAdmin(); } }] });
  if (state.busy) return;
  const dupe = a.type === 'artist' ? rosterByName(a.data.name) : state.models.find(m => normKey(m.name) === normKey(a.data.name));
  if (!(await confirmModal({ title:`Approve ${a.data.name}?`, ico:'badge-check', testid:'app-approve-modal', body:`<p>Their ${a.type === 'model' ? 'model profile' : 'Icon page'} goes <b>live on Treesh now</b>${a.type === 'artist' ? ', and they can sign in to add songs. Their later changes still come to you first' : ''}.</p>${dupe ? `<p data-testid="app-approve-duplicate"><b>${esc(a.data.name)}</b> is already on Treesh. Approving adds a second page.</p>` : ''}`, ok:'Approve' }))) return;
  const doneKey = 'treesh_mad_app_published', mode = cfg.mode; b.disabled = true; state.busy = true; let started = false;
  try {
    const d = (await post('start')).app.data; started = true;
    let pageId = safeJSON(localStorage.getItem(doneKey))[a.id];
    if (!pageId){
      cfg.mode = 'live'; const model = a.type === 'model';
      await commitFile({ path: model ? cfg.modelsPath : cfg.iconsPath, create: model, message: `Add ${a.type}: ${d.name}`, branchKey: `${a.type}-${slug(d.name).slice(0, 40)}`, body: '', apply: t => {
        if (!model){ pageId = nextArtistId(parseRoster(t)); return insertArtist(t, buildArtistBlock({ ...d, id: pageId })); }
        const blocks = findModelBlocks(t).sort((x, y) => t.indexOf(x.raw) - t.indexOf(y.raw)); pageId = String(Math.max(0, ...blocks.map(x => parseInt(x.id, 10) || 0)) + 1);
        const pos = blocks.length ? t.lastIndexOf('\n', t.indexOf(blocks[0].raw) - 1) + 1 : 0; return t.slice(0, pos) + buildModelBlock({ ...d, id: pageId, video: ytId(d.video) }, null) + '\n\n' + t.slice(pos);
      } });
      localStorage.setItem(doneKey, JSON.stringify({ ...safeJSON(localStorage.getItem(doneKey)), [a.id]: pageId }));
    }
    await post('approve', { pageId: String(pageId) }); toast(`${d.name} is on Treesh.`, 'ok', 4000);
  } catch (e){ if (started) await post('release').catch(() => {}); toast(e.message, 'bad', 6000); }
  finally { cfg.mode = mode; state.busy = false; await loadIconAdmin(); }
}

/* home */
const homePaint = debounce(() => { if (state.view === 'home') renderHome(); }, 60);
function renderHome(){
  const ic = isIcon(), rv = isAdmin() ? state.iconPrs.filter(p => prState(p) === 'open').length + state.iconAdmin.requests.length + appsPending().length : 0, drafts = listDrafts().length, prs = state.allPrs.filter(p => prState(p) === 'open').length, h = new Date().getHours(), me = state.roster.find(a => a.id === state.auth.artistId);
  const acts = ic ? [['compose', 'cloud-upload', 'Upload a song', 'Audio, cover, lyrics'], ['catalog', 'library-big', 'My songs', 'Edit songs and lyrics'], ['profile', 'user-round', 'My page', 'Photo, banner, bio'], ['forms', 'camera', 'Model form', 'Apply or check on it']]
    : [['compose', 'cloud-upload', 'Upload a song', 'Audio, cover, lyrics'], ['catalog', 'library-big', 'Songs', 'Edit songs and lyrics'], ['artists', 'users-round', 'Artists', 'Pages and photos'], ['models', 'camera', 'Models', 'Profiles and comp cards'], ['blog', 'pen-line', 'Blog', 'Write a post'], ['whatsnew', 'megaphone', 'Updates', 'Tell people what’s new']];
  const todo = [rv && ['review', 'inbox', `${rv} waiting for your review`, 'Forms, changes and access requests'], drafts && ['drafts', 'notebook-pen', `${drafts} unfinished draft${drafts > 1 ? 's' : ''}`, 'Pick up where you left off'], prs && ['prs', 'send', ic ? `${prs} change${prs > 1 ? 's' : ''} in review` : `${prs} open pull request${prs > 1 ? 's' : ''}`, ic ? 'Waiting for Treesh admin' : 'Not live yet']].filter(Boolean);
  const songs = state.catalog.songs.filter(mine).slice(0, 8);
  $('#view-home').innerHTML = `<h1 class="hm-hi" data-testid="home-title">${h < 5 ? 'Up late' : h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'}${ic ? ', ' + esc(me ? me.name : myName()) : ''}</h1>
    ${todo.length ? `<div class="hm-todo">${todo.map(([k, i, t, s]) => `<button type="button" data-home="${k}" data-testid="home-${k}-btn"><span>${icon(i)}</span><em><b>${t}</b><small>${s}</small></em>${icon('chevron-right', 'go')}</button>`).join('')}</div>` : ''}
    <div class="hm-acts">${acts.map(([k, i, t, s], n) => `<button type="button" class="${n ? '' : 'main'}" data-home="${k}" data-testid="home-${k}-btn"><span>${icon(i)}</span><b>${t}</b><small>${s}</small></button>`).join('')}</div>
    ${songs.length ? `<div class="hm-row"><h2>${ic ? 'Your latest songs' : 'Latest songs'}</h2><button type="button" class="g-link" data-home="catalog" data-testid="home-all-songs-btn">See all</button></div><div class="hm-songs">${songs.map((s, i) => `<button type="button" data-home="song" data-i="${i}" data-testid="home-song-${i}"><img src="${esc(s.cover)}" alt="" loading="lazy"><b>${esc(s.title)}</b><small>${esc(s.artist)}</small></button>`).join('')}</div>` : ''}`;
  icons();
}
function wireHome(){
  $('#view-home').addEventListener('click', e => { const b = e.target.closest('[data-home]'); if (!b) return; const k = b.dataset.home;
    if (k === 'review') return openReview(); if (k === 'drafts') return $('#open-drafts').click(); if (k === 'prs') return $('#open-prs').click(); if (k === 'forms') return openForms();
    if (k === 'profile') return openArtistDrawer(state.roster.find(a => a.id === state.auth.artistId));
    if (k === 'song') return startEdit(state.catalog.songs.filter(mine)[+b.dataset.i]);
    switchView(k); });
}

/* phone shell: bars slide away while reading, panels are sheets you can pull down */
function wireShell(){
  const phone = matchMedia('(max-width:760px)'), body = document.body, seen = new WeakMap(); let lock = 0, acc = 0, idle = 0;
  const busy = () => $('.drawer,.modal-wrap,.tour-card,.topbar.menu-open,.studio') || /^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName);
  const rest = () => { clearTimeout(idle); idle = setTimeout(() => { if (phone.matches && state.view !== 'compose' && !busy()) set(true); }, 5000); };
  const set = hide => { acc = 0; if (body.classList.contains('ui-hide') !== hide){ body.classList.toggle('ui-hide', hide); lock = Date.now() + 480; } if (!hide) rest(); };
  document.addEventListener('scroll', e => {
    const el = e.target; if (!phone.matches || !el.closest || !el.closest('main')) return;
    const y = el.scrollTop, d = y - (seen.get(el) ?? y); seen.set(el, y); if (!d || Date.now() < lock) return;
    acc = Math.sign(d) === Math.sign(acc) ? acc + d : d;
    if (y < 10 || acc < -22) set(false); else if (acc > 26 && !$('.topbar.menu-open')) set(true); else rest();
  }, { capture:true, passive:true });
  document.addEventListener('click', () => { if (phone.matches) setTimeout(() => set(false), 0); }, true);
  document.addEventListener('focusin', e => { if (e.target.closest('.side,.topbar')) set(false); });
  phone.addEventListener('change', () => set(false)); rest();
  let drag = null;
  document.addEventListener('pointerdown', e => { const h = e.target.closest('.drawer-head'); if (phone.matches && h && !e.target.closest('button,a,input')) drag = { y: e.clientY, el: h.closest('.drawer'), id: e.pointerId, d: 0 }; });
  document.addEventListener('pointermove', e => { if (!drag || e.pointerId !== drag.id) return; drag.d = Math.max(0, e.clientY - drag.y); Object.assign(drag.el.style, { animation:'none', transition:'none', transform:`translateY(${drag.d}px)` }); });
  const drop = () => { if (!drag) return; const { el, d } = drag; drag = null; el.style.transition = 'transform .3s var(--ease)'; el.style.transform = d > 110 ? 'translateY(105%)' : 'none'; if (d > 110) setTimeout(() => { const x = $('[data-close]', el); if (x) x.click(); }, 220); };
  document.addEventListener('pointerup', drop); document.addEventListener('pointercancel', drop);
}

