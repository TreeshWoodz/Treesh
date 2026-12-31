'use strict';
/* DGC 2.0: the menu is a haunted hallway. Every mode is a door */
const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
const DOORS = () => [{ id: 'story', name: 'The Story', tag: 'Campaign', desc: 'Nine chapters. Every killer. Your choices decide who burns.', icon: 'book-open', bg: 'mv_table2' }]
  .concat(['classic', 'hunt', 'babysit', 'detention', 'bestie', 'lash', 'thane', 'hush', 'lullaby', 'impress'].map(id => { const m = modeById(id); return { id, name: m.name, tag: m.tag, desc: m.desc, icon: m.icon, voice: m.voice, sp: { classic: 'sp_hush', hunt: 'sp_bride', babysit: 'bba_crawl_0', detention: 'sp_teacher', bestie: 'sp_bestie', lash: 'sp_lash', thane: 'sp_thane', hush: 'sp_hush', lullaby: 'sp_bride', impress: 'sp_hush' }[id], bg: { classic: 'room_hall', hunt: 'h_hall', babysit: 'r_nursery', detention: 'mg_lockers', bestie: 'mg_room', lash: 'be_idle', thane: 'thane_stage', hush: 'room_closet', lullaby: 'r_attic', impress: 'mg_crowd' }[id], mode: true }; }))
  .concat([(() => { const d = dailyInfo(); return { id: 'daily', name: 'Nightly Challenge', tag: dailyPlayedToday() ? 'Practice' : 'Tonight', desc: `#${d.no}: ${d.mod.name}. ${d.mod.desc}`, icon: 'calendar-days', bg: 'key_art' }; })()]);
const NAV = [['shop', 'The Pantry', 'shopping-bag', 'shop-open-btn'], ['tapes', 'Tapes', 'cassette-tape', 'tapes-open-btn'], ['gallery', 'Killers', 'images', 'gallery-open-btn'], ['trophies', 'Trophies', 'trophy', 'achievements-open-btn'], ['settings', 'Settings', 'settings', 'settings-open-btn']];
let doorsL = [];
function renderTitle() {
  doorsL = DOORS(); if (UI.door == null) UI.door = Math.max(0, doorsL.findIndex(d => d.id === ((S.camp && S.camp.done) ? S.mode : 'story'))); UI.door = clamp(UI.door, 0, doorsL.length - 1); UI.row = 0; const best = bestNightAll();
  $('#scr-title').innerHTML = `<div class="hs" id="hs" ${byT('haunted-hall')}><i class="hs-wall" style="background-image:url(${img('h_hall')})"></i><i class="hs-lamp"></i><div class="mm-fog f1"></div><div class="mm-dust">${DUST}</div>
    <header class="mm-top"><button class="prof" data-act="go" data-to="shop" ${byT('user-profile-chip')} aria-label="Your profile and looks">${avatarHtml()}<span><small>${esc(rankOf(best))}${best ? ' \u00b7 Night ' + best : ''}</small><b ${byT('user-profile-name')}>${esc(Treesh.name())}</b></span></button><h1 class="logo hs-logo" ${byT('game-logo')}><small>Don\u2019t Get</small><span>Caught</span></h1><button class="stars-btn" data-act="go" data-to="shop" ${byT('title-starlites-btn')} aria-label="Spend Starlites in the Pantry">${starChip()}</button></header>
    <div class="hs-track" id="hs-track" ${byT('door-track')}>${every(doorsL, (d, i) => `<button class="hd" data-i="${i}" ${byT('door-' + d.id)} aria-label="${esc(d.name)}"><span class="hd-room" style="background-image:url(${img(d.bg)})">${d.sp ? `<img src="${img(d.sp)}" alt="" loading="lazy">` : ''}</span><span class="hd-leaf" style="background-image:url(${img('h_door')})"><em>${d.id === 'story' ? '\u2020' : d.id === 'daily' ? '\u263e' : ROMAN[i]}</em></span></button>`)}</div>
    <div class="hs-info"><button class="hs-ar" data-act="door-step" data-d="-1" ${byT('mode-prev-btn')} aria-label="Previous door"><i data-lucide="chevron-left"></i></button><div class="hs-txt" id="hs-txt"></div><button class="hs-ar" data-act="door-step" data-d="1" ${byT('mode-next-btn')} aria-label="Next door"><i data-lucide="chevron-right"></i></button></div>
    <nav class="hs-nav" ${byT('main-menu')}>${every(NAV, n => `<button data-act="${n[0] === 'settings' ? 'settings' : 'go'}" data-to="${n[0]}" ${byT(n[3])}><i data-lucide="${n[2]}"></i><span>${n[1]}</span></button>`)}</nav></div>
  ${UI.splashed ? '' : `<div class="splash" data-act="splash" ${byT('splash-screen')}><div class="title-bg" style="background-image:url(${img('mv_house')})"></div><i class="sp-rain"></i><div class="splash-b"><p class="kicker">Treesh Games presents</p><h1 class="logo"><small>Don\u2019t Get</small><span>Caught</span></h1><p class="splash-press" ${byT('splash-press')}>${matchMedia('(hover:none)').matches ? 'Tap to knock' : 'Press any key to knock'}</p><p class="splash-warn"><i data-lucide="headphones"></i>Headphones recommended \u00b7 Contains jump scares</p></div></div>`}`;
  if (!(S.tapes || []).length) { const t = document.createElement('button'); t.className = 'tape-drop menu'; t.dataset.testid = 'hidden-tape'; t.setAttribute('aria-label', 'Something on the floor'); t.innerHTML = '<i></i><i></i>'; t.onclick = e => { e.stopPropagation(); t.remove(); Tapes.collect(0); }; $('#hs').appendChild(t); }
  doorPaint(); icons(); doorDrag();
}
function doorPaint() {
  const d = doorsL[UI.door]; if (!d) return; $$('.hd').forEach((e, i) => { const o = i - UI.door; e.style.setProperty('--o', o); e.style.setProperty('--a', Math.abs(o)); e.classList.toggle('on', !o); e.classList.toggle('off', Math.abs(o) > 3); e.tabIndex = o ? -1 : 0; }); $('#hs').style.setProperty('--p', UI.door);
  const b = d.mode && S.stats.best[d.id]; $('#hs-txt').innerHTML = `<small ${byT('mode-tag')}>${esc(d.tag)}${b ? ' \u00b7 Best night ' + b : ''}${d.voice ? ' \u00b7 needs a mic' : ''}</small><h2 ${byT('mode-name')}>${esc(d.name)}</h2><p ${byT('mode-desc')}>${esc(d.desc)}</p><button class="btn btn-acc btn-xl" data-act="door-open" ${byT('start-game-btn')}><i data-lucide="door-open"></i>${d.id === 'story' ? (S.camp && S.camp.done ? 'Continue' : 'Begin the story') : 'Open the door'}</button>`; icons();
  if (d.mode && S.mode !== d.id) { S.mode = d.id; save(); }
}
function doorStep(n) { const to = clamp(UI.door + n, 0, doorsL.length - 1); if (to === UI.door) { Sfx.knock(1, 0.3); return; } UI.door = to; Sfx.pan(n > 0 ? 0.5 : -0.5, () => { Sfx.step(0.14); Sfx.creak(); }); doorPaint(); setTimeout(() => { if (UI.door === to && $('#scr-title').classList.contains('on')) Sfx.whisper(0.05); }, 420); }
function doorOpen() {
  const d = doorsL[UI.door], h = $('#hs'); if (!h || h.classList.contains('enter')) return; h.classList.add('enter'); Sfx.creak(); Sfx.slam(); haptic(60, 0.5);
  setTimeout(() => { h.classList.remove('enter'); if (d.id === 'story') go('campaign'); else if (d.id === 'daily') { renderDaily(); show('scr-loadout'); } else go('loadout'); }, 820);
}
function doorDrag() {
  const t = $('#hs-track'); let x0 = null, mv = false; t.addEventListener('pointerdown', e => { x0 = e.clientX; mv = false; }); t.addEventListener('pointermove', e => { if (x0 == null) return; const dx = e.clientX - x0; if (Math.abs(dx) > 46) { doorStep(dx < 0 ? 1 : -1); x0 = e.clientX; mv = true; } });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(v => t.addEventListener(v, () => { x0 = null; })); t.addEventListener('click', e => { const b = e.target.closest('.hd'); if (!b || mv) return; const i = +b.dataset.i; if (i === UI.door) doorOpen(); else doorStep(i - UI.door); });
}
function dismissSplash() {
  if (UI.splashed) return; UI.splashed = true; Sfx.ctx(); Sfx.knock(3, 0.6); setTimeout(() => { Sfx.creak(); Sfx.menuMusic(true); }, 800); const sp = $('#scr-title .splash'); if (sp) { sp.classList.add('out'); setTimeout(() => sp.remove(), 1000); }
}
setInterval(() => { if (!UI.splashed || Run.active || document.hidden || !$('#scr-title').classList.contains('on')) return; const ds = $$('.hd:not(.on):not(.off)'); if (ds.length) { const d = pick(ds), o = +d.style.getPropertyValue('--o'); reFx(d, 'rattle'); Sfx.pan(clamp(o * 0.6, -1, 1), () => Math.random() < 0.5 ? Sfx.knock(3, 0.35) : Sfx.creak()); } }, 9000);
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !Run.active && !$('#modal').hidden) return closeModal(); if (!$('#scr-title').classList.contains('on') || !$('#modal').hidden || $('.cine') || (e.target.matches && e.target.matches('input'))) return; if (!UI.splashed) { e.preventDefault(); return dismissSplash(); }
  const k = e.key, nav = $$('.hs-nav button'), L = k === 'ArrowLeft' || k === 'a', Rr = k === 'ArrowRight' || k === 'd'; const foc = () => nav.forEach((b, i) => b.classList.toggle('kf', UI.row === 1 && i === UI.nav));
  if (L || Rr) { e.preventDefault(); if (UI.row) { UI.nav = (UI.nav + (Rr ? 1 : -1) + nav.length) % nav.length; Sfx.tick(); foc(); } else doorStep(Rr ? 1 : -1); } else if (k === 'ArrowDown' || k === 's') { e.preventDefault(); UI.row = 1; UI.nav = UI.nav || 0; Sfx.tick(); foc(); } else if (k === 'ArrowUp' || k === 'w') { e.preventDefault(); UI.row = 0; Sfx.tick(); foc(); }
  else if ((k === 'Enter' || k === ' ') && !e.repeat) { e.preventDefault(); if (UI.row) nav[UI.nav].click(); else doorOpen(); }
});
