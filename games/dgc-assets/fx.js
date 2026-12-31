'use strict';
/* DGC 2.0: sanity, dread director, killer crossovers, hidden tapes */
const byT = id => `data-testid="${id}"`;
const KCOL = { hush: '#c9d3c4', bride: '#9fc7d8', teacher: '#ffb3a7', bestie: '#4dd2ff', baby: '#f2d6a2', thane: '#b06bff', lash: '#ff4fa3', all: '#e63946' };
const SPRITE = { hush: 'sp_hush', bride: 'sp_bride', teacher: 'sp_teacher', bestie: 'sp_bestie', baby: 'bba_crawl_0', thane: 'sp_thane', lash: 'sp_lash' };
const reFx = (el, c) => { if (!el) return; el.classList.remove(c); void el.offsetWidth; el.classList.add(c); };

Sfx.pan = function (p, fn) {
  const ac = this.ctx(); if (!ac || !ac.createStereoPanner) return fn(); const sp = ac.createStereoPanner(), old = this.master;
  sp.pan.value = clamp(p, -1, 1); sp.connect(old); this.master = sp; try { fn(); } finally { this.master = old; } setTimeout(() => sp.disconnect(), 5000);
};
Sfx.stinger = function () { this.tone(1200, 0.9, 'sawtooth', 0.14, 320); this.tone(1273, 0.9, 'sawtooth', 0.12, 301); this.noise(0.5, 'highpass', 2000, 0.25); this.thump(0.9); };
Sfx.knock = function (n = 3, v = 0.45) { for (let i = 0; i < n; i++) { this.thump(v, i * 0.28); this.noise(0.05, 'lowpass', 900, v * 0.5, 1, i * 0.28); } };
Sfx.slam = function () { this.noise(0.35, 'lowpass', 420, 0.7); this.tone(62, 0.6, 'sine', 0.6, 30); };
Sfx.tape = function (on) { this.noise(0.07, 'highpass', 1500, 0.3); this.tone(on ? 180 : 420, 0.25, 'sawtooth', 0.05, on ? 420 : 90); };

/* ---------- Sanity ---------- */
const Sanity = {
  v: 100, t: 6, dt: 14,
  reset() { this.v = 100; this.t = 6; this.dt = 10; this.paint(); },
  hit(n, why) { if (!Run.active || S.set.sanity === false) return; this.v = clamp(this.v - n, 0, 100); if (n > 6) { reFx($('#san'), 'hurt'); if (why) toast(why, 'Sanity ' + Math.round(this.v) + '%', 'bad'); } this.paint(); },
  heal(n) { this.v = clamp(this.v + n, 0, 100); this.paint(); },
  tier() { return S.set.sanity === false ? 0 : this.v < 25 ? 3 : this.v < 50 ? 2 : this.v < 75 ? 1 : 0; },
  paint() {
    const s = $('#san'), g = $('#scr-game'); if (!s) return; const t = this.tier(); s.hidden = S.set.sanity === false;
    s.style.setProperty('--v', this.v / 100); s.dataset.t = t; g.dataset.san = t; const b = $('#san-v'); if (b) b.textContent = Math.round(this.v);
    if (this.v < 25) unlock('unhinged');
  },
  tick(dt) {
    if (!R || !R.started || R.done) return; const look = !R.mini.noKiller && R.k.state === 'look';
    this.v = clamp(this.v - dt * (0.34 + Run.night * 0.03 + (look ? 1.5 : 0)), 0, 100); this.pt = (this.pt || 0) - dt; if (this.pt <= 0) { this.pt = 0.4; this.paint(); }
    if (R.mini.calm) return;
    this.dt -= dt; if (this.dt <= 0) { this.dt = rand(9, 17) - this.tier() * 2; Dread.play(); }
    const t = this.tier(); if (!t) return; this.t -= dt; if (this.t <= 0) { this.t = rand(11, 18) - t * 2.4; this.lie(t); }
  },
  lie(t) {
    const pool = ['toast', 'hud', 'whisper']; if (t >= 2) pool.push('face', 'eyes', 'roach', 'crack'); if (t >= 3) pool.push('over', 'crash', 'flip', 'face');
    let k = pick(pool); if (!S.set.flash && k === 'face') k = 'eyes'; this.lies[k](); S.stats.lies = (S.stats.lies || 0) + 1;
  },
  layer(html, ms, tid) { const d = document.createElement('div'); d.className = 'lie'; d.dataset.testid = tid; d.innerHTML = html; $('#scr-game').appendChild(d); setTimeout(() => d.remove(), ms); return d; },
  lies: {
    toast() { const m = pick([['Mom', 'where are you? the police are at the house'], ['Controller disconnected', 'Something else is holding it.'], ['Achievement unlocked', 'Look behind you \u00b7 bronze'], [Treesh.name(), 'stop playing. it knows your name.'], ['Front camera active', 'Recording\u2026'], ['1 new voicemail', 'From: your own number'], ['Save deleted', 'just kidding.']]); toast(m[0], m[1]); Sfx.tone(880, 0.1, 'sine', 0.06); },
    hud() { const e = pick(['#h-time', '#h-night', '#h-room', '#h-prog-t', '#kp-badge'].map(s => $(s)).filter(x => x && x.offsetParent)); if (!e) return this.whisper(); const o = e.innerHTML; e.classList.add('liar'); e.textContent = pick(['HE KNOWS', 'RUN', '666', 'BEHIND YOU', '0.0s', 'LET ME IN']); Sfx.noise(0.12, 'highpass', 2600, 0.08); setTimeout(() => { if (e.classList.contains('liar')) { e.classList.remove('liar'); e.innerHTML = o; } }, 700); },
    whisper() { const p = pick([-0.95, 0.95]); Sfx.pan(p, () => { Sfx.whisper(0.16); setTimeout(() => Sfx.pan(p, () => Sfx.whisper(0.12)), 500); }); Sanity.layer(`<em class="wsp ${p < 0 ? 'l' : 'r'}">${pick(['turn around', 'stay', 'he is right there', 'i\u2019m under the floor', 'you left the door open', esc(Treesh.name()).toLowerCase()])}</em>`, 2200, 'sanity-whisper'); },
    face() { Sanity.layer(`<img class="fl" src="${img(SCARE_IMG[pick(Object.keys(SCARE_IMG))])}" alt="">`, 190, 'sanity-face'); Sfx.noise(0.16, 'highpass', 1800, 0.3); haptic(70, 0.7); },
    eyes() { Sanity.layer(Array.from({ length: 9 }, () => `<i class="ey" style="left:${rand(4, 92)}%;top:${rand(6, 88)}%;--s:${rand(0.6, 1.7)};--d:${rand(0, 0.9)}s"></i>`).join(''), 2600, 'sanity-eyes'); Sfx.tone(52, 2, 'sine', 0.14, 44); },
    roach() { Sanity.layer(Array.from({ length: 11 }, () => `<i class="rc" style="--y:${rand(5, 95)}%;--d:${rand(0, 1.1)}s;--r:${rand(-14, 14)}deg"></i>`).join(''), 3200, 'sanity-roaches'); [0, 0.3, 0.6, 0.9].forEach(d => Sfx.noise(0.18, 'highpass', 5200, 0.05, 2, d)); },
    crack() { Sanity.layer('<svg class="ck" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M52 48L20 0M52 48L96 8M52 48L100 60M52 48L70 100M52 48L18 100M52 48L0 40M36 24L10 30M72 30L78 0M61 74L90 88M34 70L30 100"/></svg>', 1500, 'sanity-crack'); Sfx.noise(0.3, 'highpass', 3600, 0.4); shake(1); },
    over() { Run.paused = true; const d = Sanity.layer('<div class="fk"><h1>Caught</h1><p>He turned around and saw you.</p></div>', 2300, 'sanity-fake-over'); Sfx.scream(); setTimeout(() => { d.innerHTML = '<div class="fk"><h1>Not yet.</h1></div>'; d.classList.add('gl'); Sfx.chuckle(); }, 1300); setTimeout(() => { if ($('#modal').hidden) { Run.paused = false; lastTs = 0; } }, 2200); },
    crash() { Run.paused = true; Sanity.layer(`<div class="fk cr"><b>:(</b><p>Your device ran into a problem and it is <u>standing behind you</u>.<br>Collecting ${esc(Treesh.name())}\u2026 0% complete</p></div>`, 1900, 'sanity-crash'); Sfx.tone(110, 1.6, 'square', 0.05, 108); setTimeout(() => { if ($('#modal').hidden) { Run.paused = false; lastTs = 0; } }, 1850); },
    flip() { const a = $('#act'); a.classList.add('flipv'); Sfx.tone(300, 0.8, 'sine', 0.1, 60); setTimeout(() => a.classList.remove('flipv'), 1500); }
  }
};

/* ---------- Dread: ambient scares in every mode ---------- */
const Dread = {
  play() {
    const p = rand(-1, 1), k = pick(['knock', 'steps', 'slam', 'breath', 'lights', 'shadow', 'hand', 'scrape', 'giggle']);
    if (k === 'knock') Sfx.pan(p, () => Sfx.knock(3, 0.3));
    if (k === 'steps') [0, 1, 2, 3, 4].forEach(i => setTimeout(() => Sfx.pan(clamp(-1 + i * 0.5, -1, 1), () => Sfx.step(0.16)), i * 380));
    if (k === 'slam') { Sfx.pan(p, () => Sfx.slam()); shake(1); }
    if (k === 'breath') Sfx.pan(p, () => { Sfx.noise(1.1, 'bandpass', 700, 0.1, 1.2); Sfx.noise(1.2, 'bandpass', 480, 0.09, 1.2, 1.3); });
    if (k === 'scrape') Sfx.pan(p, () => { Sfx.tone(210, 1.5, 'sawtooth', 0.035, 150); Sfx.noise(1.4, 'bandpass', 1300, 0.05, 9); });
    if (k === 'giggle') Sfx.pan(p, () => [0, 0.12, 0.24, 0.36].forEach(d => Sfx.tone(1250 + d * 500, 0.09, 'sine', 0.05, null, d)));
    const g = $('#scr-game');
    if (k === 'lights') { reFx(g, 'lightsout'); Sfx.noise(0.2, 'bandpass', 120, 0.3, 4); setTimeout(() => g.classList.remove('lightsout'), 1300); }
    if (k === 'shadow') { const d = document.createElement('i'); d.className = 'drd-sh'; d.style.setProperty('--img', `url(${img(SPRITE[pick(['hush', 'bride', 'teacher', 'thane'])])})`); d.dataset.testid = 'dread-shadow'; g.appendChild(d); Sfx.tone(48, 1.6, 'sine', 0.16, 40); setTimeout(() => d.remove(), 2200); }
    if (k === 'hand') { const d = document.createElement('i'); d.className = 'drd-hand'; d.style.left = rand(8, 80) + '%'; d.style.top = rand(12, 66) + '%'; d.style.setProperty('--r', rand(-30, 30) + 'deg'); g.appendChild(d); Sfx.pan(p, () => { Sfx.thump(0.4); Sfx.tone(900, 0.5, 'sine', 0.03, 500); }); setTimeout(() => d.remove(), 3600); }
  }
};

/* ---------- Hidden tapes ---------- */
const TAPES = [
  ['The Driver', 'I hit something on the road. No. Someone. He was just standing there, smiling. When I got out to look, there was only this house. And the door was already open.'],
  ['The Florist', 'She waited at the altar for nine days. On the third day she asked us to sew her eyes shut, so she wouldn\u2019t have to watch the door not open. We did it. God help us. We did it.'],
  ['The Student', 'Miss Florence used to be nice. Then the fire bell rang and nobody came to let us out. She just kept teaching. She said if we finished our work, the door would open. I finished mine. It didn\u2019t.'],
  ['The Sitter', 'There was never a crib. I asked the parents how old the baby is, and they both smiled, and they said: since the house was built.'],
  ['The Boyfriend', 'I threw the phone in the river. It was on my pillow this morning. The last voicemail is me, screaming. And it\u2019s dated tomorrow.'],
  ['The Stagehand', 'He doesn\u2019t make people vanish. He gives them to the house, and the house lets him keep his face. I looked under the stage. There are so many shoes.'],
  ['The DJ', 'I was only booked until two. It\u2019s been two for\u2026 I don\u2019t know how long. She says if the music stops, it gets in. She\u2019s keeping something OUT.'],
  ['The Locksmith', 'Every one of them was a guest once. Same crash. Same road. The house lets one guest win. And the winner has to wear the mask.'],
  ['The Last Host', 'I used to have a name. I wrote it on the wall behind the wardrobe. When you win, it hands you the mask. Please. Don\u2019t win. Burn it.'],
  ['You', 'You found them all. Again. You always do. You recorded this one. Last time you got this far, you put the mask on. This time\u2026 bring a match.']
];
const Tapes = {
  has: i => (S.tapes || []).includes(i), left() { return TAPES.map((_, i) => i).filter(i => !this.has(i) && (i < 9 || (S.tapes || []).length >= 9)); },
  collect(i) {
    if (i == null) i = this.left()[0]; if (i == null || this.has(i)) return; S.tapes = (S.tapes || []).concat(i); save(); Sfx.tape(true); toast('Tape found: ' + TAPES[i][0], `${S.tapes.length}/${TAPES.length} \u00b7 listen in The Tapes`, 'ach'); unlock('tape1'); if (S.tapes.length >= TAPES.length) unlock('tapes_all');
  },
  drop(host) {
    if (!this.left().length || Run.daily || Math.random() > 0.4) return; const b = document.createElement('button'); b.className = 'tape-drop'; b.dataset.testid = 'hidden-tape'; b.setAttribute('aria-label', 'Something is half-hidden here');
    b.style.left = rand(4, 84) + '%'; b.style.top = (Math.random() < 0.5 ? rand(6, 20) : rand(76, 88)) + '%'; b.style.setProperty('--r', rand(-40, 40) + 'deg'); b.innerHTML = '<i></i><i></i>'; b.onclick = e => { e.stopPropagation(); b.remove(); this.collect(pick(this.left())); }; host.appendChild(b);
  },
  src: null,
  async play(i) {
    this.stop(); const ac = Sfx.ctx(), buf = await Sfx.loadVoice('tape_' + (i + 1)); if (!ac || !buf) return toast('The tape is jammed', 'Try again', 'bad'); Sfx.tape(true); Sfx.menuMusic(false);
    const s = ac.createBufferSource(), hp = ac.createBiquadFilter(), lp = ac.createBiquadFilter(), g = ac.createGain(), n = ac.createBufferSource(), ng = ac.createGain(), lfo = ac.createOscillator(), lg = ac.createGain();
    s.buffer = buf; s.playbackRate.value = 0.97; lfo.frequency.value = 0.7; lg.gain.value = 0.012; lfo.connect(lg); lg.connect(s.playbackRate); hp.type = 'highpass'; hp.frequency.value = 380; lp.type = 'lowpass'; lp.frequency.value = 3100; g.gain.value = 1.8;
    n.buffer = Sfx.noiseBuf(); n.loop = true; ng.gain.value = 0.022; n.connect(ng); ng.connect(Sfx.master); s.connect(hp); hp.connect(lp); lp.connect(g); g.connect(Sfx.master); s.start(ac.currentTime + 0.5); n.start(); lfo.start();
    this.src = { s, n, lfo, i }; this.mark(); s.onended = () => { if (this.src && this.src.s === s) this.stop(); };
  },
  stop() { const x = this.src; if (!x) return; this.src = null; [x.s, x.n, x.lfo].forEach(o => { try { o.stop(); } catch (e) {} }); Sfx.tape(false); this.mark(); },
  mark() { $$('.tape').forEach(e => e.classList.toggle('playing', !!this.src && +e.dataset.id === this.src.i)); }
};
function renderTapes() {
  const got = (S.tapes || []).length;
  $('#scr-tapes').innerHTML = `${subTop('The Tapes')}<div class="troph"><p class="shop-intro">The guests before you left recordings. They\u2019re half-hidden all over the house: on the walls between nights, and on the floor in The Hunt. <b>${got}/${TAPES.length} found.</b></p>
    <div class="tape-grid" ${byT('tapes-grid')}>${TAPES.map((t, i) => Tapes.has(i) ? `<button class="tape" data-act="tape-play" data-id="${i}" ${byT('tape-' + (i + 1))}><span class="cas"><i></i><i></i></span><small>Tape ${i + 1}</small><b>${esc(t[0])}</b><p>\u201c${esc(t[1])}\u201d</p></button>` : `<div class="tape lk" ${byT('tape-' + (i + 1) + '-locked')}><span class="cas"><i></i><i></i></span><small>Tape ${i + 1}</small><b>???</b><p>Not found yet.</p></div>`).join('')}</div></div>`;
  icons(); Tapes.mark();
}

/* ---------- Killer crossovers ---------- */
const CROSS = {
  hush: { line: 'Mr. Hush is in the room.', rule: 'FREEZE. Touch nothing until he leaves.' },
  bride: { line: 'The Hollow Bride drifts through the wall.', rule: 'HOLD to hold your breath until she passes.' },
  teacher: { line: 'Miss Florence has a pop quiz!', rule: 'Answer before she loses patience.' },
  bestie: { line: 'Bestie is calling\u2026', rule: 'Answer. The buttons won\u2019t sit still.' },
  baby: { line: 'Something is crawling on the screen.', rule: 'Catch Baby 4 times.' },
  thane: { line: 'Thane steps out of the dark.', rule: 'One card is warm. Pick the one that glows.' },
  lash: { line: 'Big Eyelash kicked the door in.', rule: 'Compliment her. NOT the lashes.' }
};
const Cross = {
  t: 0, on: false,
  arm() { this.ready = !Run.daily && !Run.camp && Run.mode !== 'hunt' && R && !R.mini.boss && !R.mini.voice && Run.night >= 3 && Math.random() < Math.min(0.6, 0.3 + Run.night * 0.04); this.t = rand(9, 20); this.on = false; },
  tick(dt) { if (!this.ready || this.on || !R.started) return; this.t -= dt; if (this.t <= 0 && !R.mini.gated && !(R.k.state === 'look' && !R.mini.noKiller)) { this.ready = false; this.go(); } },
  gate(next) { if (this.ready && this.t <= 0 && !this.on) { this.ready = false; this.go(null, next); return true; } return false; },
  go(who, then) {
    who = who || pick(Object.keys(CROSS).filter(k => k !== Run.killer)); const c = CROSS[who]; this.on = true; Run.paused = true; Input.hold = false; Sfx.stinger(); shake(2); haptic([60, 40, 200], 0.9);
    const o = document.createElement('div'); o.className = 'xo x-' + who; o.dataset.testid = 'crossover'; o.dataset.killer = who; o.style.setProperty('--kc', KCOL[who]);
    o.innerHTML = `<i class="xo-rip"></i><img class="xo-k" src="${img(SPRITE[who])}" alt=""><div class="xo-b"><small>${esc(killerById(who).name)} broke in</small><h2>${esc(c.line)}</h2><p ${byT('crossover-rule')}>${esc(c.rule)}</p><div class="xo-g" id="xo-g" ${byT('crossover-game')}></div><div class="meter"><i id="xo-t"></i></div></div>`;
    document.body.appendChild(o); const g = $('#xo-g', o); let live = false, left = 4.5, tot = 4.5, raf = 0, last = 0, held = false, tick = null; const surv = who === 'hush' || who === 'bride';
    const end = ok => {
      if (!live) return; live = false; cancelAnimationFrame(raf); window.removeEventListener('keydown', key, true); window.removeEventListener('keyup', key, true); o.classList.add(ok ? 'won' : 'lost');
      if (ok) { Sfx.chime([659, 988]); Sanity.heal(8); S.stats.cross = (S.stats.cross || 0) + 1; save(); if (S.stats.cross >= 5) unlock('cross5'); } else { Sfx.scream(); shake(3); }
      setTimeout(() => { o.remove(); this.on = false; if (!$('#modal').hidden || !Run.active) return; Run.paused = false; lastTs = 0; if (!ok) { const dead = Sanity.v <= 12; Sanity.hit(35, killerById(who).name + ' got to you'); if (dead) return caught('cross'); } then && then(); }, ok ? 700 : 1000);
    };
    const key = e => { e.preventDefault(); e.stopPropagation(); if (!live) return; if (who === 'hush') return end(false); if (who === 'bride' && e.key === ' ') held = e.type === 'keydown'; if (e.type === 'keydown' && /^[1-4]$/.test(e.key)) { const b = $$('button', g)[+e.key - 1]; if (b) b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); } };
    window.addEventListener('keydown', key, true); window.addEventListener('keyup', key, true);
    const opts = (list, ok) => { g.innerHTML = list.map((x, i) => `<button data-v="${i}" ${byT('crossover-opt-' + i)}>${esc(x)}</button>`).join(''); g.onpointerdown = e => { const b = e.target.closest('button'); if (b && live) end(+b.dataset.v === ok); }; };
    if (who === 'hush') { left = tot = 3.2; g.innerHTML = '<b class="xo-big">DON\u2019T MOVE</b>'; o.addEventListener('pointerdown', () => end(false)); }
    if (who === 'bride') { left = tot = 3.8; g.innerHTML = `<button class="xo-hold" ${byT('crossover-hold')}>Hold your breath</button>`; const b = $('button', g); b.onpointerdown = e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (x) {} held = true; }; b.onpointerup = b.onpointercancel = () => { held = false; }; let grace = 1; tick = dt => { b.classList.toggle('down', held); if (!held) { grace -= dt; if (grace <= 0) end(false); } }; }
    if (who === 'teacher') { const a = tR(6, 14), b = tR(3, 9), s = a + b, l = shuffle([s, s + 1, s - 2, s + 10]); left = tot = 5.5; opts(l.map(String), l.indexOf(s)); g.insertAdjacentHTML('afterbegin', `<b class="xo-big">${a} + ${b} = ?</b>`); }
    if (who === 'bestie') { g.innerHTML = `<div class="xo-call"><button class="no" data-v="0">Decline</button><button class="yes" data-v="1" ${byT('crossover-answer')}>Answer</button></div>`; let m = 0.5; tick = dt => { m -= dt; if (m <= 0) { m = 0.62; $$('.xo-call button', g).forEach(b => { b.style.left = rand(2, 62) + '%'; b.style.top = rand(0, 68) + '%'; }); Sfx.tone(1320, 0.07, 'sine', 0.08); } }; g.onpointerdown = e => { const b = e.target.closest('button'); if (b && live) end(b.dataset.v === '1'); }; }
    if (who === 'baby') { let n = 0; left = tot = 6; const put = () => { g.innerHTML = `<button class="xo-baby" ${byT('crossover-baby')} style="left:${rand(0, 72)}%;top:${rand(0, 60)}%"><img src="${img('bba_crawl_' + (n % 2))}" alt="Baby"></button>`; Sfx.tone(1500, 0.1, 'sine', 0.06, 1900); }; g.classList.add('tall'); put(); g.onpointerdown = e => { if (!live || !e.target.closest('button')) return; if (++n >= 4) end(true); else put(); }; }
    if (who === 'thane') { const r = tR(0, 4); left = tot = 4; g.innerHTML = `<div class="xo-cards">${[0, 1, 2, 3, 4].map(i => `<button class="${i === r ? 'w' : ''}" data-v="${i}" ${byT('crossover-card-' + i)}></button>`).join('')}</div>`; g.onpointerdown = e => { const b = e.target.closest('button'); if (b && live) end(+b.dataset.v === r); }; }
    if (who === 'lash') { const l = shuffle([['The outfit? Museum. Put it in one.', 1], ['Are those lashes load-bearing?', 0], ['You look\u2026 fine.', 0]]); left = tot = 6; opts(l.map(x => x[0]), l.findIndex(x => x[1])); }
    setTimeout(() => { live = true; o.classList.add('live'); const f = ts => { if (!live) return; raf = requestAnimationFrame(f); const dt = last ? Math.min(0.05, (ts - last) / 1000) : 0; last = ts; left -= dt; $('#xo-t', o).style.width = clamp(left / tot, 0, 1) * 100 + '%'; Sfx.heartbeat(dt, 150); if (tick) tick(dt); if (live && left <= 0) end(surv); }; raf = requestAnimationFrame(f); }, 1100);
  }
};
ACH.push(
  { id: 'unhinged', name: 'Unhinged', desc: 'Let your sanity fall below 25%.', tier: 'bronze', icon: 'brain' }, { id: 'cross5', name: 'Full House', desc: 'Survive 5 killer break-ins.', tier: 'silver', icon: 'door-open' },
  { id: 'tape1', name: 'Is This Thing On?', desc: 'Find a hidden tape.', tier: 'bronze', icon: 'cassette-tape' }, { id: 'tapes_all', name: 'You Recorded This One', desc: 'Find all 10 tapes.', tier: 'platinum', icon: 'cassette-tape' },
  { id: 'boss1', name: 'Showdown', desc: 'Win a Boss Night.', tier: 'silver', icon: 'swords' }, { id: 'boss_all', name: 'House Cleaning', desc: 'Beat every killer\u2019s Boss Night.', tier: 'platinum', icon: 'crown' },
  { id: 'hunt1', name: 'Front Door', desc: 'Escape the house in The Hunt.', tier: 'silver', icon: 'flashlight' }, { id: 'hunt5', name: 'Lights Off', desc: 'Survive 5 nights of The Hunt.', tier: 'gold', icon: 'flashlight-off' },
  { id: 'snitch', name: 'Stitches', desc: 'Expose the snitch at The Function.', tier: 'bronze', icon: 'megaphone' },
  { id: 'camp1', name: 'The First Guest', desc: 'Finish a chapter of the story.', tier: 'bronze', icon: 'book-open' }, { id: 'end_host', name: 'Welcome Home', desc: 'Story ending: put on the mask.', tier: 'silver', icon: 'drama' },
  { id: 'end_car', name: 'Back Seat', desc: 'Story ending: drive away.', tier: 'silver', icon: 'car' }, { id: 'end_dawn', name: 'Bring a Match', desc: 'Story ending: burn it down.', tier: 'platinum', icon: 'flame' }
);
