'use strict';
/* Don't Get Caught: run engine (killer AI, rounds, items, scoring) */
const Run = { active: false, newAch: [] };
let R = null, api = null, rafId = 0, lastTs = 0;

const VERBS = { tiptoe: 'sneaking down the hall', safe: 'cracking his safe', radio: 'calling for help on his radio', lockpick: 'picking his lock', dial: 'dialing for help', scrub: 'scrubbing away the blood', stitch: 'stitching your wound', keys: 'stealing his keys', closet: 'breathing' };
function reasonText(r) {
  const m = R && R.mini;
  return ({
    seen: 'He turned around and saw you ' + (VERBS[m && m.id] || 'moving') + '.',
    time: 'The candle burned out. He found you in the dark.',
    breath: 'He heard you breathing through the slats.',
    heard: 'You made a sound. He heard every bit of it.',
    offkey: 'You went off-key while she was listening.',
    offlevel: 'Your hum wavered while she was listening.',
    impress: (m && m.imp && m.imp.fail) || 'He was not impressed.',
    bride: 'She heard you. She always hears you.',
    bestie: 'You didn\u2019t finish his 12 favors in time. Bestie is SO disappointed in you.',
    teacher: 'Miss Florence turned around. She saw everything. You\u2019re staying after class. Forever.',
    lash: 'Big Eyelash got PRESSED. Her girls held you down. The function is over, and so are you. #$%@.',
    thane: 'Thane\u2019s dark energy closed around you. For his final trick, you disappeared. Nobody clapped.',
    baby: 'You lost the baby. The parents came home early. They are not angry. They are hungry.',
    teacher_time: 'The bell rang and your work wasn\u2019t done. Miss Florence keeps you after class. Forever.',
    bestie_you: 'Eeny, meeny, miny\u2026 YOU. Bestie picked you. He always had a favorite.',
    cross: 'Two of them in one night. Your mind went first. Your body followed.',
    sneeze: 'You sneezed. He says bless you. He always says bless you.',
    under: 'He looked under the bed. You moved.',
    boss: 'Three lives. It wasn\u2019t enough. ' + killerById(Run.killer).name + ' finished the fight.',
    hunt: killerById(Run.killer).name + ' found you in the dark, a few steps from a wardrobe.',
    quit: 'You gave up. Something was waiting right behind you.'
  })[r] || 'He caught you.';
}

function runMods() {
  const c = traitById(S.trait).mods, p = Run.passive || {}, d = Run.daily ? dailyInfo().mod.id : '', df = diffById(Run.diff);
  return { noise: (c.noise || 1) * (d === 'heavy' ? 1.5 : 1), oxy: (c.oxy || 1) * (p.oxy ? 1.5 : 1), voice: (c.voice || 1) * (p.oxy ? 1.2 : 1), warn: (c.warn || 1) * (d === 'quick' ? 0.75 : 1) * df.warn, time: (c.time || 0) + (p.watch ? 8 : 0) + df.time,
    seeFakes: !!(c.seeFakes || p.lens), lens: !!p.lens, stars: (c.stars || 1) * (d === 'blood' ? 2 : 1) * df.stars, speed: c.speed || {}, timeMult: d === 'short' ? 0.8 : 1, paranoid: d === 'paranoid', blind: d === 'blind',
    fakeAdd: df.fake, hideBadge: !!df.hideBadge, hideView: !!df.hideView, imp: df.imp };
}

/* ---------- Killer AI ---------- */
function makeKiller(n, mods, mini) {
  const p = {
    awayMin: Math.max(1.25, 3.0 - n * 0.1), awayMax: Math.max(2.3, 5.4 - n * 0.18),
    warn: Math.max(0.4, 1.15 - n * 0.045) * mods.warn + (mods.lens ? 0.25 : 0),
    lookMin: 1.3 + Math.min(1, n * 0.05), lookMax: Math.min(mini.survive ? 3.3 : 9, 2.6 + Math.min(1.2, n * 0.06)),
    fake: Math.max(0, (mods.paranoid ? Math.min(0.45, 0.2 + n * 0.04) : n < 3 ? 0 : Math.min(0.38, (n - 2) * 0.06)) + mods.fakeAdd), dbl: mods.paranoid ? Math.min(0.32, 0.1 + n * 0.03) : n < 4 ? 0 : Math.min(0.28, (n - 3) * 0.045)
  };
  return { state: 'away', t: kr(2.4, 3.4), p, fake: false, dblNext: false, didDbl: false, lookAt: 0, warnAt: 0, stepT: 0 };
}
function kSet(k, st, t) { const from = k.state; k.state = st; k.t = t; onKiller(k, from, st); }
function killerStep(k, dt) {
  k.t -= dt;
  if (k.state === 'warn') { k.stepT -= dt; if (k.stepT <= 0) { Sfx.step(0.25 + Math.random() * 0.2); k.stepT = Math.max(0.12, k.p.warn / 4); } }
  if (k.t > 0) return;
  if (k.state === 'away') {
    if (k.dblNext) { k.dblNext = false; k.fake = false; kSet(k, 'warn', Math.max(0.32, k.p.warn * 0.5)); }
    else { k.fake = RNG.k() < k.p.fake; kSet(k, 'warn', k.p.warn * (k.fake ? kr(0.8, 1.15) : 1)); }
  } else if (k.state === 'warn') {
    if (k.fake) kSet(k, 'away', kr(k.p.awayMin * 0.6, k.p.awayMax * 0.8));
    else kSet(k, 'look', kr(k.p.lookMin, k.p.lookMax));
  } else if (k.state === 'look') {
    if (!k.didDbl && RNG.k() < k.p.dbl) { k.didDbl = true; k.dblNext = true; kSet(k, 'away', kr(0.5, 0.85)); }
    else { k.didDbl = false; kSet(k, 'away', kr(k.p.awayMin, k.p.awayMax)); }
  }
}
function forceTurn(w = 0.35) { if (!R || R.done || R.mini.noKiller) return; const k = R.k; if (Run.killer === 'bride') R.noise = clamp((R.noise || 0) + 25, 0, 100); if (k.state === 'away' || (k.state === 'warn' && k.fake)) { k.fake = false; k.dblNext = false; kSet(k, 'warn', Math.min(w, k.state === 'warn' ? k.t : w)); } }

function onKiller(k, from, to) {
  const kp = $('#kp'); if (!kp) return;
  kp.classList.remove('k-away', 'k-warn', 'k-look', 'k-fake'); kp.classList.add('k-' + to);
  const sc = $('#scr-game'); sc.classList.toggle('danger', to === 'look'); sc.classList.toggle('tense', to === 'warn');
  if (to === 'warn') { k.warnAt = now(); Run.killer === 'bride' ? Sfx.bell() : Sfx.creak(); if (k.fake && R.mods.seeFakes) kp.classList.add('k-fake'); haptic(120, 0.3); }
  if (to === 'look') {
    k.lookAt = now(); Sfx.tone(62, 0.6, 'sawtooth', 0.25, 45); Sfx.noise(0.25, 'lowpass', 500, 0.3); haptic(260, 0.95); shake(1);
    if (Run.killer !== 'bride' && !R.mini.survive && !R.mini.noSight && R.lastActive > k.warnAt && now() - R.lastActive < 0.2) { S.stats.close++; save(); toast('Close call!', 'Froze just in time.', 'good'); checkMetaAch(); }
  }
  if (to === 'away' && from === 'warn') Run.killer === 'bride' ? Sfx.tone(196, 0.9, 'sine', 0.05, 185) : Sfx.chuckle();
  renderKiller();
}
function renderKiller() {
  if (!R) return; const k = R.k, m = R.mini, bride = Run.killer === 'bride', view = bride ? 'bride' : m.view || 'default', st = m.noKiller ? 'look' : k.state;
  const labels = bride && !m.noSight ? { away: 'Far away', warn: 'Coming closer\u2026', look: 'RIGHT BESIDE YOU' } : Object.assign({ away: 'Back turned', warn: 'Turning\u2026', look: 'WATCHING' }, m.labels || {});
  const SETS = { bestie: ['bestie_art', 'bestie_art', 'bestie_art'], bride: ['bride_far', 'bride_far', 'bride_close'], bed: ['room_bedroom', 'room_bedroom', 'bed_awake'], closet: ['closet_empty', 'room_closet', 'closet_look'], judge: ['hush_front', 'hush_front', 'hush_front'], under: ['mg_bed', 'mg_bed', 'mg_bedface'], default: ['hush_back', 'hush_turn', 'hush_front'] };
  const src = (SETS[view] || SETS.default)[st === 'look' ? 2 : st === 'warn' ? 1 : 0], ims = $$('#kp .kp-im');
  if (ims.length) { const cur = ims.find(i => i.classList.contains('on')) || ims[0]; if (cur.dataset.src !== src) { if (!cur.dataset.src) { cur.src = img(src); cur.dataset.src = src; } else { const nx = ims.find(i => i !== cur); nx.src = img(src); nx.dataset.src = src; nx.classList.add('on'); cur.classList.remove('on'); } } }
  const b = $('#kp-badge'); if (!b) return;
  const fakeTxt = st === 'warn' && k.fake && R.mods.seeFakes;
  b.innerHTML = `<i data-lucide="${bride ? 'ear' : st === 'look' ? 'eye' : st === 'warn' ? 'triangle-alert' : 'eye-closed'}"></i>${fakeTxt ? 'Fake-out\u2026' : labels[st]}`;
  b.dataset.state = st; b.hidden = (R.mods.blind || R.mods.hideBadge) && !m.noKiller; $('#kp').classList.toggle('unseen', R.mods.hideView && !m.noKiller); $('#kp').dataset.view = view; icons();
}
function shake(lvl) { if (!S.set.shake) return; const g = $('#app'); g.classList.remove('shake', 'shake2'); void g.offsetWidth; g.classList.add(lvl > 1 ? 'shake2' : 'shake'); }

/* ---------- Run lifecycle ---------- */
function startRun(modeId, bring, opts = {}) {
  Run.daily = !!opts.daily; if (Run.daily) { modeId = 'classic'; bring = []; }
  Run.killer = modeId === 'bestie' ? 'bestie' : modeId === 'detention' ? 'teacher' : modeId === 'babysit' ? 'baby' : modeId === 'thane' ? 'thane' : modeId === 'lash' ? 'lash' : modeId === 'lullaby' ? 'bride' : (modeId === 'classic' || modeId === 'hush') && !Run.daily && killerUnlocked(S.killer) ? S.killer : 'hush';
  Run.camp = opts.camp || null; Run.sub = null; Run.paused = false; if (Run.camp) { bring = []; if (modeId === 'classic') Run.killer = Run.camp.k; }
  Run.dailyOfficial = false; Run.diff = Run.daily || Run.camp ? 'normal' : S.diff;
  if (Run.daily) {
    const di = dailyInfo(); Run.dailyKey = di.key; Run.bagRng = mulberry32(hashStr(di.key + ':bag'));
    if (!dailyPlayedToday()) { const y = new Date(Date.now() - 864e5).toISOString().slice(0, 10); S.daily.streak = S.daily.last === y ? S.daily.streak + 1 : 1; Object.assign(S.daily, { key: di.key, played: true, best: 0, last: di.key }); Run.dailyOfficial = true; }
  }
  Sfx.preloadVoices(Run.killer); ['hush_back', 'hush_turn', 'hush_front', 'bride_far', 'bride_close', 'room_bedroom', 'bed_awake', 'closet_empty', 'room_closet', 'closet_look', 'hush_scare', 'bride_scare'].forEach(n => { new Image().src = img(n); });
  Run.active = true; Run.mode = modeId; Run.night = 1; Run.pocket = 0; Run.key = Date.now(); Run.newAch = []; Run.usedItem = false; Run.bag = []; Run.lull = Math.random() < 0.5 ? 0 : 1;
  Run.passive = {}; Run.actives = {}; Run.rosary = false; Run.bring = bring.slice(); Run.t0 = Date.now(); Run.cleanNights = 0;
  bring.forEach(id => {
    const it = itemById(id); if (!it || !(S.inv[id] > 0)) return;
    if (it.type === 'passive') { S.inv[id]--; Run.passive[id] = true; S.stats.items++; }
    else if (it.type === 'guard') Run.rosary = !diffById(Run.diff).noRosary; else Run.actives[id] = 1;
  });
  S.stats.runs++; if (!Run.daily && !Run.camp) S.mode = modeId; save(); checkMetaAch();
  renderGameShell(); show('scr-game'); Sanity.reset(); Sfx.drone(true); nextRound();
}
const MODE_MINI = { bestie: () => bestieMini(), detention: () => teacherMini(), babysit: () => babyMini(), thane: () => thaneMini(), lash: () => lashMini(), hunt: () => huntMini() };
const FULL = ['bestie', 'teacher', 'baby', 'thane', 'lash', 'boss', 'hunt'];
function nextMini() {
  if (Run.camp) return campMini();
  if (!Run.daily && Run.night % 5 === 0 && BOSS_OF[Run.mode]) return bossMini(Run.killer === 'bride' ? 'bride' : BOSS_OF[Run.mode]);
  if (MODE_MINI[Run.mode]) return MODE_MINI[Run.mode]();
  if (Run.mode === 'lullaby') { Run.lull++; return MINIS[['lullaby_pitch', 'lull_box', 'lullaby_level', 'lull_veil'][Run.lull % 4]]; }
  if (Run.mode === 'impress' && Run.night % 3 !== 1) return MINIS[Run.night % 3 === 2 ? 'duet' : 'crowd'];
  if (Run.mode === 'impress') { if (!Run.bag.length) Run.bag = shuffle(IMPRESSIONS); return impressMini(Run.bag.pop()); }
  if (!Run.bag.length) { Run.bag = Run.daily ? seededShuffle(CLASSIC_ROOMS, Run.bagRng) : shuffle(CLASSIC_ROOMS.concat(Run.mode === 'hush' ? (Run.killer === 'bride' ? ['glass'] : ['whisper', 'glass']) : [])); if (Run.lastRoom && Run.bag[Run.bag.length - 1] === Run.lastRoom) Run.bag.unshift(Run.bag.pop()); }
  const id = Run.bag.pop(); Run.lastRoom = id; return MINIS[id];
}
function nextRound() {
  if (Run.daily) { RNG.k = mulberry32(hashStr(Run.dailyKey + ':k:' + Run.night)); RNG.m = mulberry32(hashStr(Run.dailyKey + ':m:' + Run.night)); } else { RNG.k = RNG.m = Math.random; }
  const m = nextMini(), n = Run.camp ? Run.camp.diff + Run.camp.step : Run.night, mods = runMods(), cl = Run.camp ? `Chapter ${Run.camp.i + 1} \u00b7 Part ${Run.camp.step + 1}/${CHAPS[Run.camp.i].steps.length}` : `Night ${n}${m.boss ? ' \u00b7 Boss Night' : n % 5 === 0 ? ' \u00b7 Checkpoint' : ''}`;
  if (api && api.destroy) api.destroy(); api = null; Input.tapCb = null; Input.hold = false;
  R = { mini: m, n, mods, t: 0, progress: 0, done: false, started: false, k: makeKiller(n, mods, m), shieldUntil: 0, adrenUntil: 0, lastActive: -9, loudT: 0, noise: 0 };
  R.limit = (m.limit ? m.limit(n) : 30 + Math.min(10, n * 0.3)) * (m.survive ? 1 : mods.timeMult) * (m.noKiller ? mods.imp : 1) + (m.noKiller ? 0 : mods.time);
  Run.sub = null; $$('.xo,.lie').forEach(x => x.remove()); Cross.arm(); $('#h-night').textContent = Run.camp ? Run.camp.i + 1 : n; $('#h-room').textContent = m.name; $('#act-bg').style.backgroundImage = `url(${img(m.room)})`;
  $('#act').classList.toggle('v-bestie', m.view === 'bestie'); $('#scr-game').classList.toggle('bestie-full', FULL.includes(m.view)); $('#scr-game').dataset.view = m.view || 'room'; $('#act').style.setProperty('--light', lightRGB()); $('#act').style.setProperty('--sub', `url(${img(Run.killer === 'bride' ? 'bride_scare' : 'hush_scare')})`); $('#h-time').hidden = mods.hideView; $('#nm-lim').hidden = mods.hideView;
  const btn = $('#act-btn'); btn.hidden = !!m.noBtn; btn.innerHTML = `<i data-lucide="${m.icon}"></i><span>${esc(m.verb || '')}</span><kbd class="kb-hint">Space</kbd><b class="gp pad-hint" data-b="A">A</b>`;
  $('#vm').hidden = Run.mode !== 'hush' || Run.killer === 'bride'; $('#nm').hidden = Run.killer !== 'bride' || !!m.noSight; $('#act-stage').innerHTML = ''; renderItems(); renderKiller(); updateHud();
  const intro = $('#act-intro');
  intro.innerHTML = `<div class="intro-card" data-testid="round-intro"><p class="kicker">${cl}</p><h2>${esc(m.name)}</h2>${Run.killer === 'bride' && !m.noKiller && !m.noSight ? `<p class="intro-bride"><i data-lucide="ear"></i> The Bride is blind. Keep the <b>noise meter</b> under her line. It drops as she gets closer.</p>` : ''}${Run.daily ? `<p class="intro-bride"><i data-lucide="${dailyInfo().mod.icon}"></i> Nightly #${dailyInfo().no}: ${esc(dailyInfo().mod.name)}</p>` : ''}${m.imp ? `<p class="intro-imp"><i data-lucide="${m.imp.icon}"></i> Sound like ${esc(m.imp.name)}</p>` : ''}<p>${esc(m.hint)}</p>${n >= MUTATE_AT && MUTATIONS[m.id] ? `<p class="intro-mut" data-testid="round-mutation"><i data-lucide="biohazard"></i><span><b>Mutation: ${MUTATIONS[m.id][0]}</b>${MUTATIONS[m.id][1]}</span></p>` : ''}${PAD_HINTS[m.id] ? `<p class="pad-hint intro-pad" data-testid="round-pad-hint"><i data-lucide="gamepad-2"></i>${PAD_HINTS[m.id]} \u00b7 X / Y / RB tools \u00b7 Start pause</p>` : ''}<button class="btn btn-acc" id="round-go" data-testid="round-begin-btn"><i data-lucide="play"></i>Begin<b class="gp pad-hint" data-b="A">A</b></button><small>or press <span class="kb-hint">Space</span><span class="pad-hint">A</span></small></div>`;
  intro.style.setProperty('--ib', `url(${img(m.room)})`); intro.hidden = false; intro.classList.toggle('boss', !!m.boss); icons(); Tapes.drop(intro); m.boss ? Sfx.stinger() : Sfx.shh();
  $('#round-go').onclick = beginRound;
  cancelAnimationFrame(rafId); lastTs = 0; rafId = requestAnimationFrame(loop);
}
function beginRound() {
  if (!R || R.started) return; R.started = true; $('#act-intro').hidden = true;
  const ctx = {
    night: R.n, mods: R.mods, mut: R.n >= MUTATE_AT && !!MUTATIONS[R.mini.id], get limit() { return R.limit; },
    speed: () => (R.mods.speed[R.mini.id] || 1) * (now() < R.adrenUntil ? 2 : 1),
    add: p => { if (R.done) return; R.progress = clamp(R.progress + p * (p > 0 && now() < R.adrenUntil && R.mini.id === 'stitch' ? 1 : 1), 0, 100); if (R.progress >= 100) win(); },
    set: p => { if (R.done) return; R.progress = clamp(p, 0, 100); if (R.progress >= 100 && !R.mini.survive) win(); },
    progress: () => R.progress, elapsed: () => R.t, forceTurn, caught: r => caught(r), shielded: () => now() < R.shieldUntil, onKey: null
  };
  R.ctx = ctx; api = R.mini.mount($('#act-stage'), ctx); icons();
}
function loop(ts) {
  rafId = requestAnimationFrame(loop);
  const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0; lastTs = ts;
  if (!R || R.done || !R.started || Run.paused) return;
  step(dt);
}
function step(dt) {
  const m = R.mini, k = R.k; if (Run.sub) { Sfx.heartbeat(dt, 140); return Run.sub.update(dt); } R.t += dt; Sanity.tick(dt); Cross.tick(dt); if (Run.paused || Run.sub || R.done) return;
  if (!m.noKiller) killerStep(k, dt);
  if (R.done) return;
  api.update(dt, k); if (R.done) return;
  const act = api.isActive(); if (act && !m.survive) R.lastActive = now();
  if (Run.killer === 'bride' && !m.noKiller && !m.noSight) {
    const sh = ctx_sh(); let gain = act && !sh ? (m.survive ? 22 : 34) * R.mods.noise : 0;
    if (Run.mode === 'hush' && !sh) { const f = Mic.read(); R.lvl = (R.lvl || 0) + (f.level - (R.lvl || 0)) * 0.35; if (R.lvl > 0.12) gain += R.lvl * 140 / R.mods.voice; }
    R.noise = clamp(R.noise + (gain ? gain : -26) * dt, 0, 100);
    const th = k.state === 'look' ? Math.max(16, 32 - R.n * 0.8) : k.state === 'warn' ? Math.max(48, 68 - R.n) : 96;
    $('#nm-f').style.width = R.noise + '%'; $('#nm-lim').style.left = th + '%'; $('#nm').classList.toggle('hot', R.noise > th * 0.8);
    if (R.noise > th && !sh) return caught('bride');
  } else if (Run.mode === 'hush') {
    const f = Mic.read(), lim = 0.42 * R.mods.voice; R.lvl = (R.lvl || 0) + (f.level - (R.lvl || 0)) * 0.35;
    if (R.lvl > lim) R.loudT += dt; else R.loudT = Math.max(0, R.loudT - dt * 2);
    $('#vm-f').style.width = (R.lvl * 100) + '%'; $('#vm-lim').style.left = (lim * 100) + '%'; $('#vm').classList.toggle('hot', R.lvl > lim);
    if (R.loudT > 0.25) { R.loudT = 0; if (k.state === 'look' && !ctx_sh()) return caught('heard'); forceTurn(0.3); toast('He heard you!', 'Quiet\u2026', 'bad'); }
  }
  if (Run.killer !== 'bride' && !m.noKiller && !m.noSight && k.state === 'look' && now() - k.lookAt > (m.grace || 0.14) && act && !ctx_sh()) return caught(m.reason || (m.survive ? 'breath' : 'seen'));
  if (R.t >= R.limit) { if (m.survive) return win(); return caught(m.endReason || (m.noKiller ? 'impress' : 'time')); }
  const bpm = api.bpm ? api.bpm() : m.noKiller ? 110 + R.progress * 0.5 : k.state === 'look' ? 165 : k.state === 'warn' ? 135 : 72 + R.progress * 0.45 + (R.t / R.limit) * 30;
  if (!m.noKiller && R.n >= 3 && S.set.flash && k.state === 'away' && Math.random() < dt * 0.015 * (1 + R.n * 0.06)) { const a = $('#act'); a.classList.remove('sub'); void a.offsetWidth; a.classList.add('sub'); Sfx.noise(0.08, 'highpass', 2500, 0.06); }
  Sfx.heartbeat(dt, bpm); updateHud();
}
const ctx_sh = () => now() < R.shieldUntil;
function updateHud() {
  if (!R) return; const left = Math.max(0, R.limit - R.t);
  $('#h-prog').style.width = R.progress + '%'; $('#h-prog-t').textContent = Math.floor(R.progress) + '%';
  $('#h-candle').style.width = (left / R.limit * 100) + '%'; $('#h-time').textContent = left.toFixed(1) + 's';
  $('.hud-candle').classList.toggle('low', left < 6 && !R.mini.survive);
  $('#h-pocket').textContent = fmt(Run.pocket);
  $('#act').classList.toggle('blackout', now() < R.shieldUntil); $('#act').classList.toggle('adren', now() < R.adrenUntil);
}

function renderItems() {
  const w = $('#h-items'); if (!w) return;
  const ids = Object.keys(Run.actives);
  w.innerHTML = ids.map((id, i) => { const it = itemById(id), left = Run.actives[id]; return `<button class="item-btn" data-item="${id}" ${left ? '' : 'disabled'} data-testid="item-slot-${i + 1}-btn" title="${esc(it.name)}"><i data-lucide="${it.icon}"></i><span>${esc(it.name)}</span><kbd class="kb-hint">${i + 1}</kbd><b class="gp pad-hint" data-b="${['X', 'Y', 'RB'][i]}">${['X', 'Y', 'RB'][i]}</b></button>`; }).join('')
    + (Run.rosary ? `<span class="item-pass" title="Saint's Rosary ready" data-testid="hud-rosary"><i data-lucide="cross"></i></span>` : '')
    + Object.keys(Run.passive).map(id => `<span class="item-pass" title="${esc(itemById(id).name)}"><i data-lucide="${itemById(id).icon}"></i></span>`).join('');
  icons();
}
function useItem(id) {
  if (!R || R.done || !R.started || !Run.actives[id] || !(S.inv[id] > 0)) return;
  if (api && api.item) api.item(id); Run.actives[id] = 0; S.inv[id]--; S.stats.items++; Run.usedItem = true; save();
  if (id === 'bell') { const k = R.k; if (k.state === 'away') k.t += 4; else { k.fake = false; kSet(k, 'away', 4); } Sfx.musicBox(); toast('Music Box', 'He wanders off to find it\u2026'); }
  if (id === 'blackout') { R.shieldUntil = now() + 3; Sfx.noise(0.3, 'lowpass', 300, 0.4); toast('Lights out', '3 seconds of darkness.'); }
  if (id === 'adren') { R.adrenUntil = now() + 6; Sfx.tone(200, 0.5, 'sawtooth', 0.12, 800); toast('Adrenaline', 'Move! Move! Move!'); }
  renderItems();
}

function win() {
  if (R.done) return; R.done = true; Input.hold = false;
  $$('.lie').forEach(x => x.remove()); Sanity.heal(14); if (Run.camp) return campStep();
  const m = R.mini, n = Run.night, left = R.limit - R.t, swift = !m.survive && !m.noKiller && left > R.limit / 2, base = Math.round((4 + n * 2) * R.mods.stars), gain = base + (swift ? Math.round(base / 2) : 0);
  Run.pocket += gain; if (swift) unlock('swift');
  if (R.ctx && R.ctx.mut) { S.stats.mutated = (S.stats.mutated || 0) + 1; if (S.stats.mutated >= 10) unlock('mutant'); }
  if (!Run.daily && Run.diff === 'hard' && n >= 5 && unlock('hard5')) toast('Unseen difficulty unlocked', 'Audio only. Good luck.', 'ach'); if (!Run.daily && Run.diff === 'unseen' && n >= 3) unlock('unseen3'); S.stats.rounds++;
  const rk = m.imp ? 'impress' : m.id; S.stats.rooms[rk] = (S.stats.rooms[rk] || 0) + 1;
  if (m.imp) { S.stats.imp[m.imp.id] = (S.stats.imp[m.imp.id] || 0) + 1; unlock('imp1'); if (IMPRESSIONS.every(i => S.stats.imp[i.id])) unlock('impall'); }
  if (n > (S.stats.best[Run.mode] || 0)) S.stats.best[Run.mode] = n;
  if (!Run.usedItem) Run.cleanNights++;
  save(); Sfx.chime(); $('#scr-game').classList.remove('danger', 'tense');
  if (n >= 10 && unlock('bride_unlock')) toast('Something else is listening\u2026', 'The Hollow Bride is now playable.', 'ach'); if (Run.killer === 'bride' && Run.mode !== 'lullaby' && n >= 5) unlock('bride5');
  if (Run.dailyOfficial && n > S.daily.best) S.daily.best = n;
  unlock('night1'); if (n >= 5) unlock('night5'); if (n >= 10) unlock('night10'); if (n >= 20) unlock('night20');
  if (!m.survive && !m.noKiller && left < 2) unlock('wire');
  if (Run.cleanNights >= 5 && !Run.usedItem) unlock('clean5');
  if (Run.mode === 'hush' && n >= 3) unlock('silent3'); if (Run.mode === 'lullaby' && n >= 3) unlock('lull3');
  checkMetaAch();
  const cp = n % 5 === 0, intro = $('#act-intro');
  intro.innerHTML = `<div class="intro-card win" data-testid="round-cleared"><p class="kicker">Night ${n} survived</p><h2>${m.boss ? m.name + ' falls.' : m.imp ? 'He applauds.' : pick(['Still breathing.', 'You made it.', 'Not tonight.'])}</h2><p class="pocket-line"><i data-lucide="sparkles"></i> +${gain} Starlites${swift ? ' (Swift bonus!)' : ''} in your pocket \u00b7 <b>${fmt(Run.pocket)}</b> total</p>
    ${m.id === 'lash' ? IG_BTN : ''}
    ${cp ? `<p class="cp-txt">A window is open. Escape now and keep everything (+${10 * n} bonus), or push deeper. If he catches you, you lose half your pocket.</p><div class="row"><button class="btn btn-gold" id="esc-btn" data-testid="escape-btn"><i data-lucide="door-open"></i>Escape (+${fmt(Run.pocket + 10 * n)})</button><button class="btn btn-ghost" id="next-btn" data-testid="next-round-btn"><i data-lucide="skull"></i>Push on<b class="gp pad-hint" data-b="A">A</b></button></div>`
      : `<p class="cp-txt">Pocketed Starlites are banked at checkpoints (every 5 nights). Get caught and you lose half.</p><button class="btn btn-acc" id="next-btn" data-testid="next-round-btn"><i data-lucide="chevron-right"></i>Next room<b class="gp pad-hint" data-b="A">A</b></button>`}</div>`;
  intro.hidden = false; intro.classList.remove('boss'); icons(); Tapes.drop(intro);
  $('#next-btn').onclick = () => { Run.night++; nextRound(); };
  if (cp) $('#esc-btn').onclick = escapeRun;
}
function campStep() {
  const c = Run.camp, last = c.step >= CHAPS[c.i].steps.length - 1, intro = $('#act-intro'); Run.pocket += 10; $('#scr-game').classList.remove('danger', 'tense'); Sfx.chime(); S.stats.rounds++; save(); if (last) return setTimeout(campWin, 700);
  intro.innerHTML = `<div class="intro-card win" data-testid="round-cleared"><p class="kicker">Chapter ${c.i + 1}</p><h2>It isn\u2019t over.</h2><p class="cp-txt">${CHAPS[c.i].steps[c.step + 1] === 'boss' ? esc(killerById(c.k).name) + ' is done playing.' : 'Deeper into the house.'}</p><button class="btn btn-acc" id="next-btn" data-testid="next-round-btn"><i data-lucide="chevron-right"></i>Keep going</button></div>`;
  intro.hidden = false; icons(); Tapes.drop(intro); $('#next-btn').onclick = () => { c.step++; nextRound(); };
}
function caught(reason) {
  if (!R || R.done) return;
  if (Run.rosary && reason !== 'quit') {
    Run.rosary = false; S.inv.rosary = Math.max(0, (S.inv.rosary || 0) - 1); S.stats.items++; Run.usedItem = true; save(); unlock('saved');
    R.shieldUntil = now() + 1.6; const k = R.k; if (!R.mini.noKiller) { k.fake = false; kSet(k, 'away', 4); } else R.t = Math.max(0, R.t - 5);
    flash('white'); Sfx.chime([1320, 990, 1760]); toast('The Rosary burns', 'You live\u2026 this time.', 'good'); renderItems(); return;
  }
  R.done = true; Input.hold = false; Run.sub = null; $$('.lie,.xo').forEach(x => x.remove()); if (api && api.destroy) api.destroy();
  S.stats.deaths++; unlock('first_blood');
  const kept = Math.floor(Run.pocket / 2); endRun(false, kept, reason);
}
function escapeRun() { if (Run.mode === 'bestie' && !Run.bEnd) { Run.bEnd = true; return bestieEnding(escapeRun); } Run.bEnd = false; const n = Run.night, amt = Run.pocket + 10 * n; S.stats.escapes++; unlock('escape'); if (n >= 10) unlock('escape10'); endRun(true, amt, 'escape'); }
function endRun(escaped, bank, reason) {
  Run.active = false; Run.paused = false; cancelAnimationFrame(rafId); Sfx.drone(false);
  S.stats.playMs += Date.now() - Run.t0;
  const survivedN = escaped ? Run.night : Run.night - 1; let dailyBonus = 0;
  if (Run.dailyOfficial) { dailyBonus = survivedN * 8 + Math.min(7, S.daily.streak) * 10; bank += dailyBonus; unlock('daily1'); if (S.daily.streak >= 3) unlock('daily3'); }
  const banked = bank > 0 ? Treesh.earn(bank, Run.daily ? 'Don\u2019t Get Caught: Nightly' : 'Don\u2019t Get Caught', Run.key) : 0;
  if (banked > (S.stats.bestBank || 0)) S.stats.bestBank = banked; save(); checkMetaAch();
  const survived = survivedN, tk = reason === 'quit' ? null : pickTaunt(reason === 'impress' ? 'hush' : Run.killer, escaped ? 'escape' : reason === 'time' ? 'time' : reason === 'impress' ? 'impress' : 'caught');
  if (tk || (!escaped && reason !== 'quit')) { const gk = reason === 'impress' ? 'hush' : Run.killer, gl = S.gallery[gk] = S.gallery[gk] || { lines: {}, caught: 0 }; if (tk) gl.lines[tk] = 1; if (!escaped && reason !== 'quit') gl.caught++; save(); checkMetaAch(); }
  const res = { camp: Run.camp, escaped, banked, reason, survived, mode: Run.mode, daily: Run.daily, official: Run.dailyOfficial, dailyBonus, killer: reason === 'impress' ? 'hush' : Run.killer, taunt: tk, text: escaped ? 'You slipped out the back door before dawn.' : reasonText(reason) };
  if (escaped || reason === 'quit') { Mic.stop(); renderOver(res); show('scr-over'); if (tk) setTimeout(() => Sfx.speak(tk, res.killer), 500); }
  else jumpScare(res);
}
function flash(c) { if (!S.set.flash) return; const f = $('#flash'); f.style.background = c; f.classList.remove('go'); void f.offsetWidth; f.classList.add('go'); }
function jumpScare(res) { runScare(res.killer, jxCap(res), res.taunt, () => { Mic.stop(); renderOver(res); show('scr-over'); }, res.reason === 'impress'); }
function runScare(k, cap, taunt, done, comedic) {
  const js = $('#js'); k = JX[k] ? k : 'hush'; js.className = 'jx-' + k; js.innerHTML = JX[k]() + cap; if (taunt) setTimeout(() => Sfx.speak(taunt, k), 1500);
  js.hidden = false; js.classList.toggle('noflash', !S.set.flash); reFx(js, 'go'); const im = $('.jq', js); (JXQ[k] || []).forEach(([n, at]) => setTimeout(() => { if (im && im.isConnected) { im.src = img(n); reFx(im, 'cut'); Sfx.noise(0.07, 'highpass', 1800, 0.3); } }, at));
  JX_SFX[k](); if (comedic) setTimeout(() => Sfx.honk(), 1900); haptic([80, 40, 80, 600, 700], 1); setTimeout(() => { js.hidden = true; js.classList.remove('go'); done && done(); }, 3700);
}
const jxCap = res => `<div class="js-cap"><b>${res.killer === 'lash' ? '#$%@!' : res.reason === 'impress' ? esc(res.text) : 'CAUGHT'}</b>${res.taunt && S.set.taunts ? `<i data-testid="jumpscare-taunt">\u201c${esc(TAUNT_TEXT[res.taunt])}\u201d</i>` : ''}</div>`;
const jq = (k, first, extra = '') => () => `<div class="jx" data-testid="jumpscare-${k}"><img class="jq" src="${img(first)}" alt="" data-testid="jumpscare-image">${extra}</div>`;
const JXQ = { hush: [['hush_turn', 420], ['hush_front', 780], ['hush_scare', 1100]], bride: [['bride_close', 700], ['bride_scare', 1150]], teacher: [['teacher_f1', 250], ['teacher_f2', 470], ['teacher_f3', 660], ['teacher_f4', 820], ['teacher_scare', 1100]], bestie: [['bestie_face_r3', 850], ['bestie_face_r5', 1200]], baby: [['bba_crawl_1', 160], ['bba_crawl_0', 320], ['bba_crawl_1', 480], ['bba_crawl_0', 640], ['bba_crawl_1', 800], ['baby_scare_parents', 1150]] };
const JX = {
  hush: jq('hush', 'hush_back', '<i class="jx-match"></i>'), bride: jq('bride', 'bride_far', '<i class="jx-veil"></i><i class="jx-veil b"></i>'), teacher: jq('teacher', 'teacher_f0', '<b class="jx-f">F</b>'), baby: jq('baby', 'bba_crawl_0', '<i class="jx-hands"></i>'),
  bestie: () => jq('bestie', 'bestie_face', every(['bestieee', 'why did u stop', 'look up', 'LOOK UP', 'im behind u', ':)', ':)', ':)'], (t, i) => `<em style="--i:${i}">${t}</em>`))(),
  thane: () => `<div class="jx" data-testid="jumpscare-thane"><div class="jx-card"><i class="half l" style="background-image:url(${img('thane_face')})"></i><i class="half r" style="background-image:url(${img('thane_face')})"></i></div><img class="jx-mon" src="${img('thane_scare')}" alt="" data-testid="jumpscare-image"><i class="jx-bolt"></i><i class="jx-bolt b2"></i></div>`,
  lash: () => `<div class="jx" data-testid="jumpscare-lash"><img class="jx-face" src="${img('be_scare')}" alt="" data-testid="jumpscare-image">${[...Array(14).keys()].map(i => `<i class="cash" style="--a:${i * 26}deg;--d:${(0.9 + Math.random() * 0.3).toFixed(2)}s"></i>`).join('')}<i class="lid top"></i><i class="lid bot"></i></div>`
};
const jxHit = (ms, f) => { setTimeout(() => { Sfx.scream(); Sfx.stinger(); f && f(); shake(3); }, ms); };
const JX_SFX = {
  hush: () => { Sfx.noise(0.25, 'highpass', 2400, 0.12); Sfx.step(0.5); setTimeout(() => Sfx.step(0.7), 420); jxHit(1100); }, bride: () => { Sfx.tone(420, 1.1, 'sine', 0.12, 860); Sfx.noise(1.1, 'bandpass', 700, 0.14, 2); jxHit(1150, () => Sfx.tone(1480, 1.4, 'sawtooth', 0.12, 700)); },
  teacher: () => { [0, 0.25, 0.47, 0.66, 0.82].forEach((d, i) => Sfx.tone(300 + i * 160, 0.16, 'square', 0.1, null, d)); jxHit(1100, () => Sfx.slam()); }, bestie: () => { [0, 0.12, 0.24, 0.36, 0.48, 0.6, 0.72, 0.84].forEach((d, i) => Sfx.tone(1200 + i * 90, 0.09, 'sine', 0.12, null, d)); jxHit(1200); }, baby: () => { [0, 0.16, 0.32, 0.48, 0.64, 0.8].forEach((d, i) => Sfx.noise(0.06, 'highpass', 2000, 0.1 + i * 0.05, 1, d)); Sfx.tone(1300, 1, 'sine', 0.06, 2100); jxHit(1150); },
  thane: () => { Sfx.tone(180, 1, 'sawtooth', 0.12, 1800); Sfx.noise(1, 'highpass', 1500, 0.12); setTimeout(() => { Sfx.scream(); Sfx.tone(55, 1.2, 'sawtooth', 0.25, 30); shake(3); }, 1000); },
  lash: () => { Sfx.noise(0.35, 'bandpass', 900, 0.35, 8); Sfx.tone(900, 0.3, 'sawtooth', 0.12, 120); setTimeout(() => Sfx.thump(0.9), 300); setTimeout(() => { Sfx.scream(); Sfx.tone(1000, 0.35, 'sine', 0.12); shake(3); }, 900); }
};
function pauseRun() {
  if (!Run.active) return; Run.paused = true; Input.hold = false;
  openModal(`<h3>Paused</h3><p>He\u2019s still in the house. If you quit now, you keep half your pocket (${fmt(Math.floor(Run.pocket / 2))} Starlites).</p><div class="row"><button class="btn btn-acc" data-act="resume" data-testid="pause-resume-btn"><i data-lucide="play"></i>Resume</button><button class="btn btn-ghost" data-act="quit-run" data-testid="pause-quit-btn"><i data-lucide="log-out"></i>Quit run</button></div>`, () => { Run.paused = false; lastTs = 0; });
}
document.addEventListener('visibilitychange', () => { if (document.hidden && Run.active && R && R.started && !R.done && !Run.paused) pauseRun(); });
