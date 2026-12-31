'use strict';
/* DGC 2.0: eighteen new mini-games. MINIS = killer-AI rooms, SUBS = scenes embedded inside the full-screen modes */
const every = (a, f) => a.map(f).join('');
const lanesHtml = (n, tid, lab) => every([...Array(n).keys()], i => `<button class="tip-foot" data-l="${i}" ${byT(tid + '-' + i)}>${lab[i]}</button>`);
const FUSE_C = [['#e63946', 'droplet'], ['#4dabf7', 'moon'], ['#f2b705', 'flame'], ['#5fd38d', 'leaf'], ['#c77dff', 'eye'], ['#f0e9e1', 'skull']];

/* ---------- Nightfall ---------- */
MINIS.fuse = {
  id: 'fuse', name: 'The Fuse Box', room: 'room_hall', icon: 'zap', noBtn: true, padBtns: true,
  hint: 'The power is out. Tap a wire on the left, then its matching socket on the right. You can only see the symbols when the box sparks. Every connection spits light: never touch it while he\u2019s looking.',
  mount(el, ctx) {
    const n = Math.min(6, 4 + Math.floor(ctx.night / 3)), boards = ctx.night >= 3 ? 2 : 1; let b = 0, done = 0, sel = -1, last = -9, fl = 0.4, ord = [], got = [];
    const build = () => { ord = seededShuffle([...Array(n).keys()], RNG.m); got = []; sel = -1; const L = seededShuffle([...Array(n).keys()], RNG.m), side = (a, s) => every(a, i => `<button class="fz-s ${s}" data-s="${s}" data-c="${i}" style="--c:${FUSE_C[i][0]}" ${byT(`fuse-${s}-${i}`)}><i data-lucide="${FUSE_C[i][1]}"></i></button>`);
      el.innerHTML = `<div class="mg mg-fuse"><div class="fz" ${byT('mg-fuse')}><div class="fz-c">${side(L, 'l')}</div><svg class="fz-w" viewBox="0 0 100 100" preserveAspectRatio="none"></svg><div class="fz-c">${side(ord, 'r')}</div></div><p class="mg-cap">Board ${b + 1}/${boards} \u00b7 match the symbols</p></div>`; build.L = L; icons(); };
    build();
    const y = (a, c) => (a.indexOf(c) + 0.5) / n * 100;
    el.onpointerdown = e => {
      const t = e.target.closest('.fz-s'); if (!t || t.classList.contains('ok')) return; e.preventDefault(); const c = +t.dataset.c; last = now();
      if (t.dataset.s === 'l') { sel = c; $$('.fz-s.sel', el).forEach(x => x.classList.remove('sel')); t.classList.add('sel'); Sfx.tick(); return; }
      if (sel < 0) return;
      if (c === sel) { got.push(c); done++; $$(`.fz-s[data-c="${c}"]`, el).forEach(x => { x.classList.remove('sel'); x.classList.add('ok'); }); const y1 = y(build.L, c), y2 = y(ord, c); $('.fz-w', el).insertAdjacentHTML('beforeend', `<path d="M0 ${y1} C 45 ${y1 + 12}, 55 ${y2 + 12}, 100 ${y2}" style="stroke:${FUSE_C[c][0]}"/>`); Sfx.noise(0.12, 'highpass', 3500, 0.22); sel = -1; fl = 0; ctx.add(100 / (n * boards) * 0.999);
        if (got.length === n) { if (++b < boards) build(); else { Sfx.tone(60, 0.8, 'sawtooth', 0.12, 120); ctx.add(1); } } }
      else { Sfx.noise(0.3, 'highpass', 1800, 0.35); Sfx.buzz(); haptic(150, 0.8); sel = -1; $$('.fz-s.sel', el).forEach(x => x.classList.remove('sel')); reFx($('.fz', el), 'zap'); ctx.forceTurn(0.45); }
    };
    return { update(dt) { fl -= dt; if (fl <= 0) { fl = rand(0.9, 1.7) + Math.min(0.8, ctx.night * 0.06); reFx($('.fz', el), 'spark'); Sfx.noise(0.05, 'highpass', 4500, 0.08); } }, isActive: () => now() - last < 0.4 };
  }
};
MINIS.under = {
  id: 'under', name: 'Under the Bed', room: 'mg_bed', icon: 'bed', verb: 'Pinch your nose', view: 'under', survive: true, reason: 'under',
  labels: { away: 'Pacing', warn: 'Kneeling\u2026', look: 'LOOKING UNDER' },
  hint: 'Dust. So much dust. HOLD to pinch your nose before you sneeze. But the moment he looks under the bed, let go and don\u2019t move a finger.',
  limit: n => 22 + n * 0.6,
  mount(el, ctx) {
    let sn = 20, sp = rand(4, 7); el.innerHTML = `<div class="mg mg-under"><div class="un-w" id="un-w" ${byT('mg-under')}></div><div class="ky-noise"><span>Sneeze</span><div class="meter"><i id="un-s" ${byT('mg-under-sneeze')}></i></div></div><p class="mg-cap" id="un-c">Don\u2019t. Sneeze.</p></div>`;
    return { update(dt, k) {
      sn = clamp(sn + (Input.hold ? -62 : (13 + ctx.night * 0.9) * (k.state === 'look' ? 0.7 : 1)) * dt, 0, 100); $('#un-s', el).style.width = sn + '%'; $('#un-s', el).classList.toggle('hot', sn > 70); $('#un-w', el).dataset.k = k.state;
      $('#un-c', el).textContent = k.state === 'look' ? 'He\u2019s right there.' : sn > 75 ? 'Ah\u2026 ahh\u2026' : Input.hold ? 'Holding your nose.' : 'Don\u2019t. Sneeze.'; ctx.set(ctx.elapsed() / ctx.limit * 100);
      if (sn > 75 && Math.random() < dt * 3) Sfx.noise(0.12, 'bandpass', 1700, 0.05); if (sn >= 100) { Sfx.noise(0.5, 'bandpass', 1500, 0.6, 0.8); sn = 45; if (!ctx.shielded()) ctx.caught('sneeze'); }
      sp -= dt; if (sp <= 0) { sp = rand(5, 9); const s = document.createElement('i'); s.className = 'un-sp'; s.style.setProperty('--y', rand(30, 85) + '%'); $('#un-w', el).appendChild(s); setTimeout(() => s.remove(), 5000); }
    }, isActive: () => Input.hold };
  }
};

/* ---------- Dead Silent ---------- */
MINIS.whisper = {
  id: 'whisper', name: 'The Whisper Lock', room: 'room_door', icon: 'ear', noBtn: true, reason: 'heard', grace: 0.5,
  hint: 'This door only opens for whispers. Whisper the words and keep the needle inside the band. Too loud and he hears you. When he turns, shut up completely.',
  mount(el, ctx) {
    const W = shuffle(['let me in', 'please', 'open for me', 'i was invited', 'he can\u2019t hear me', 'i live here', 'don\u2019t tell him']), n = 5, hw = Math.max(0.075, 0.13 - ctx.night * 0.004); let i = 0, h = 0, c = 0.2, lv = 0;
    el.innerHTML = `<div class="mg mg-whis"><p class="wh-w" id="wh-w" ${byT('mg-whisper-word')}></p><div class="wh-g" ${byT('mg-whisper')}><i class="wh-b" id="wh-b"></i><i class="wh-n" id="wh-n"></i></div><div class="wh-r">${every([...Array(n).keys()], () => '<i></i>')}</div><div class="meter"><i id="wh-m"></i></div><p class="mg-cap" id="wh-c">Whisper\u2026</p></div>`;
    const word = () => { $('#wh-w', el).textContent = '\u201c' + W[i] + '\u201d'; c = 0.16 + mr(0, 0.1); }; word();
    return { update(dt, k) {
      const f = Mic.read(); lv += (f.level - lv) * 0.25; const inb = Math.abs(lv - c) <= hw && k.state !== 'look'; $('#wh-n', el).style.left = clamp(lv / 0.5, 0, 1) * 100 + '%'; const b = $('#wh-b', el); b.style.left = (c - hw) / 0.5 * 100 + '%'; b.style.width = hw * 4 * 100 + '%';
      h = clamp(h + (inb ? dt : -dt * 0.4), 0, 1); $('#wh-m', el).style.width = h * 100 + '%'; $('#wh-c', el).textContent = k.state === 'look' ? 'SILENCE.' : lv > c + hw ? 'Too loud!' : lv < 0.05 ? 'Whisper the words\u2026' : inb ? 'It\u2019s listening\u2026' : 'A little louder\u2026';
      if (h >= 1) { h = 0; $$('.wh-r i', el)[i].classList.add('on'); i++; Sfx.lock(); ctx.add(100 / n * 0.999); if (i >= n) return ctx.add(1); word(); }
    }, isActive: () => lv > 0.12 };
  }
};
MINIS.glass = {
  id: 'glass', name: 'The Glass Floor', room: 'room_kitchen', icon: 'footprints', noBtn: true, padBtns: true,
  hint: 'He smashed every plate in the house. Watch where the shards glint, then step on the clean tile: LEFT, MIDDLE or RIGHT (\u2190 \u2193 \u2192). One crunch and he turns. Your mic is still live.',
  mount(el, ctx) {
    const N = 9 + Math.min(6, ctx.night), rows = Array.from({ length: N }, () => { const s = Math.floor(RNG.m() * 3), two = RNG.m() < 0.45 + ctx.night * 0.03; return [0, 1, 2].map(i => i !== s && (two || i === (s + 1) % 3)); }); let r = 0, last = -9, gl = 0;
    el.innerHTML = `<div class="mg mg-glass"><div class="gf" ${byT('mg-glass')}>${every(rows, (w, j) => `<div class="gf-r" data-r="${j}">${every(w, x => `<i class="${x ? 'sh' : ''}"></i>`)}</div>`)}</div><p class="mg-cap"><b id="gf-n">0</b>/${N} steps</p><div class="tip-feet">${lanesHtml(3, 'glass-step', ['Left', 'Middle', 'Right'])}</div></div>`;
    const view = () => { $$('.gf-r', el).forEach(x => { const d = +x.dataset.r - r; x.style.setProperty('--d', d); x.classList.toggle('near', d >= 0 && d < 2); x.classList.toggle('past', d < 0); }); gl = 0; }; view();
    const step = i => { if (now() - last < 0.22 || r >= N) return; last = now(); if (rows[r][i]) { Sfx.noise(0.25, 'highpass', 4200, 0.5); Sfx.jingle(); haptic(120, 0.8); reFx($('.gf', el), 'crunch'); ctx.forceTurn(0.4); Sanity.hit(5); gl = 0; return; } r++; Sfx.step(0.08); $('#gf-n', el).textContent = r; ctx.add(100 / N * 0.999); if (r >= N) return ctx.add(1); view(); };
    el.onpointerdown = e => { const b = e.target.closest('[data-l]'); if (b) { e.preventDefault(); step(+b.dataset.l); } }; ctx.onKey = k => { const m = { ArrowLeft: 0, a: 0, ArrowDown: 1, ArrowUp: 1, s: 1, w: 1, ArrowRight: 2, d: 2 }[k]; if (m !== undefined) step(m); };
    return { update(dt) { gl -= dt; if (gl <= 0) { gl = 1.6 + ctx.night * 0.07; reFx($('.gf', el), 'glint'); Sfx.tone(3600, 0.12, 'sine', 0.012); } }, isActive: () => now() - last < 0.34 };
  }
};

/* ---------- Lullaby ---------- */
const lullBase = { icon: 'music-2', noBtn: true, noSight: true, voice: true, room: 'room_closet', labels: { away: 'Dozing', warn: 'Leaning in\u2026', look: 'LISTENING' } };
const foldS = p => { let v = semis(p, Mic.base); while (v > 7) v -= 12; while (v < -7) v += 12; return v; };
MINIS.lull_box = Object.assign({}, lullBase, {
  id: 'lull_box', name: 'Her Music Box', hint: 'The box plays a short melody: LOW, MIDDLE or HIGH. Hum it back, one note at a time. While she\u2019s LISTENING, never go quiet.',
  mount(el, ctx) {
    const L = 3 + Math.min(3, Math.floor(ctx.night / 3)), G = 3, T = [-4, 0, 4], NM = ['LOW', 'MIDDLE', 'HIGH']; let g = 0, seq = [], pos = 0, h = 0, disc = 0, demo = 0;
    el.innerHTML = `<div class="mg mg-box"><div class="mb-c" ${byT('mg-musicbox')}></div><div class="meter"><i id="mb-h"></i></div><div class="lu-row"><span>Discord</span><div class="meter"><i id="mb-d"></i></div></div><p class="mg-cap" id="mb-t"></p></div>`;
    const draw = a => { $('.mb-c', el).innerHTML = every(seq, (s, i) => `<i class="n${s} ${i < pos ? 'ok' : i === pos && !demo ? 'cur' : ''} ${a === i ? 'play' : ''}"><b>${NM[s]}</b></i>`); };
    const start = () => { seq = Array.from({ length: L }, () => Math.floor(mr(0, 3))); pos = 0; demo = L * 0.55 + 0.6; draw(); seq.forEach((s, i) => setTimeout(() => { if (!el.isConnected || !$('.mb-c', el)) return; draw(i); Sfx.tone(Mic.base * 2 * Math.pow(2, T[s] / 12), 0.5, 'triangle', 0.16); }, 300 + i * 550)); }; start();
    return { update(dt, k) {
      const f = Mic.read(), on = f.voiced && f.level > 0.1; if (k.state === 'look' && !ctx.shielded()) disc += (on ? -0.6 : 1.1) * dt; else disc -= dt * 0.7; disc = clamp(disc, 0, 1); $('#mb-d', el).style.width = disc * 100 + '%'; if (disc >= 1) { disc = 0; return ctx.caught('offkey'); }
      if (demo > 0) { demo -= dt; $('#mb-t', el).textContent = 'Listen\u2026'; if (demo <= 0) { demo = 0; draw(); } return; }
      const v = on ? foldS(f.pitch) : null, c = v == null ? -1 : v < -1.9 ? 0 : v > 1.9 ? 2 : 1, w = seq[pos]; h = clamp(h + (c === w ? dt / 0.45 : -dt), 0, 1); $('#mb-h', el).style.width = h * 100 + '%';
      $('#mb-t', el).textContent = c < 0 ? (k.state === 'look' ? 'SING! She\u2019s listening!' : 'Hum: ' + NM[w]) : c === w ? 'Yes\u2026 hold it.' : c < w ? 'Higher\u2026' : 'Lower\u2026';
      if (h >= 1) { h = 0; pos++; Sfx.tone(Mic.base * 2 * Math.pow(2, T[w] / 12), 0.3, 'sine', 0.08); ctx.add(100 / (L * G) * 0.999); if (pos >= L) { if (++g >= G) return ctx.add(1); start(); } else draw(); }
    }, isActive: () => false };
  }
});
MINIS.lull_veil = Object.assign({}, lullBase, {
  id: 'lull_veil', name: 'The Veil', icon: 'wind', hint: 'Breathe while she\u2019s far. When she leans in, start ONE long note and don\u2019t let it waver until she passes. You only have so much breath.',
  mount(el, ctx) {
    R.k.p.awayMax = Math.min(R.k.p.awayMax, 3); R.k.p.awayMin = Math.min(R.k.p.awayMin, 1.8); R.k.p.lookMax = Math.min(R.k.p.lookMax, 3.4); let br = 100, a = null, off = 0, sm = []; const tol = Math.max(1.3, 2.4 - ctx.night * 0.08);
    el.innerHTML = `<div class="mg mg-veil"><div class="vl" id="vl" ${byT('mg-veil')}><i class="vl-b" style="background-image:url(${img('sp_bride')})"></i><i class="vl-l"></i><i class="vl-d" id="vl-d"></i></div><div class="lu-row"><span>Breath</span><div class="meter"><i id="vl-br"></i></div></div><p class="mg-cap" id="vl-c"></p></div>`;
    return { update(dt, k) {
      const f = Mic.read(), on = f.voiced && f.level > 0.1; br = clamp(br + (on ? -17 - ctx.night * 0.5 : 34) * dt, 0, 100); $('#vl-br', el).style.width = br + '%'; $('#vl', el).dataset.k = k.state;
      if (on) { sm.push(foldS(f.pitch)); if (sm.length > 6) sm.shift(); } else sm = []; const v = sm.length ? sm.slice().sort((x, y) => x - y)[sm.length >> 1] : null;
      if (k.state === 'look') { if (a == null && v != null && now() - k.lookAt > 0.25) a = v; let d = v == null || a == null ? 9 : Math.abs(v - a); if (d > 6) d = Math.abs(d - 12); const ok = d <= tol && br > 0; $('#vl-d', el).style.top = 50 - clamp(v == null ? 0 : v - (a || 0), -6, 6) * 7 + '%'; off = clamp(off + (ok ? -dt : dt), 0, 1); if (ok) ctx.add(100 / (6 + ctx.night * 0.25) * dt); if (off >= 0.95 && !ctx.shielded()) { off = 0; return ctx.caught('offkey'); } } else { a = null; off = 0; }
      $('#vl-c', el).textContent = k.state === 'look' ? (v == null ? 'SING. NOW.' : 'Hold it\u2026 don\u2019t waver\u2026') : k.state === 'warn' ? 'Start your note\u2026' : 'Breathe.';
    }, isActive: () => false };
  }
});

/* ---------- Impressions ---------- */
const crowdBase = { icon: 'theater', noBtn: true, noKiller: true, voice: true, view: 'judge', labels: { look: 'JUDGING' } };
MINIS.duet = Object.assign({}, crowdBase, {
  id: 'duet', name: 'The Duet', room: 'mg_crowd', hint: 'Mr. Hush wants to sing with you. He makes a rhythm of short and LONG sounds. Copy it back exactly. \u201cHA. HA. HAAAA.\u201d', limit: n => 44 - Math.min(10, n),
  mount(el, ctx) {
    const G = 3 + Math.min(2, Math.floor(ctx.night / 4)); let g = 0, seq = [], pos = 0, demo = 0, b = null, quiet = 0, miss = 0;
    el.innerHTML = `<div class="mg mg-duet"><p class="imp-ask">Copy him <b id="du-g">1/${G}</b></p><div class="du" ${byT('mg-duet')}></div><p class="mg-cap" id="du-c"></p></div>`;
    const draw = p => { $('.du', el).innerHTML = every(seq, (s, i) => `<i class="${s ? 'lg' : ''} ${i < pos ? 'ok' : ''} ${p === i ? 'play' : ''}">${s ? 'LONG' : 'ha'}</i>`); };
    const play = () => { pos = 0; b = null; let t = 0.4; draw(); seq.forEach((s, i) => { setTimeout(() => { if (!$('.du', el)) return; draw(i); Sfx.tone(s ? 150 : 210, s ? 0.75 : 0.16, 'sawtooth', 0.16, s ? 120 : 190); }, t * 1000); t += s ? 1 : 0.42; }); demo = t + 0.25; };
    const start = () => { seq = Array.from({ length: 3 + Math.min(2, g) }, () => Math.random() < 0.45 ? 1 : 0); $('#du-g', el).textContent = `${g + 1}/${G}`; play(); }; start();
    return { update(dt) {
      const f = Mic.read(); if (demo > 0) { demo -= dt; $('#du-c', el).textContent = 'Listen\u2026'; if (demo <= 0) { draw(); quiet = 0; } return; } $('#du-c', el).textContent = 'Your turn!';
      if (f.level > 0.2) { if (!b) b = { t: 0 }; b.t += dt; quiet = 0; } else if (b) { quiet += dt; if (quiet > 0.09) { const lg = b.t > 0.42 ? 1 : 0, l = b.t; b = null; if (l < 0.05) return; if (lg === seq[pos]) { pos++; Sfx.tone(660 + pos * 80, 0.08, 'triangle', 0.1); draw(); ctx.set((g + pos / seq.length) / G * 99.9); if (pos >= seq.length) { if (++g >= G) return ctx.set(100); setTimeout(() => R && !R.done && start(), 500); demo = 9; } } else { miss++; Sfx.honk(); reFx($('.du', el), 'bad'); if (miss >= 5) return ctx.caught('impress'); play(); } } }
    }, isActive: () => false };
  }
});
const CROWD = [['loud', 'LOUDER!', 'Shout something', 3.4], ['soft', 'whisper it\u2026', 'Soft voice only', 4], ['hold', 'HOLD that note!', 'One long sound', 4.4], ['laugh', 'LAUGH for us', 'HA! HA! HA! HA!', 4.2], ['hush', 'Shut. Up.', 'Total silence', 3], ['high', 'Higher! HIGHER!', 'Squeak!', 4]];
MINIS.crowd = Object.assign({}, crowdBase, {
  id: 'crowd', name: 'Tough Crowd', room: 'mg_crowd', hint: 'The dead are heckling. Do what they shout, right now: get loud, whisper, laugh, squeak, or shut up. Three flops and they come on stage.', limit: () => 90,
  mount(el, ctx) {
    const N = 7 + Math.min(4, ctx.night); let i = -1, q = null, left = 0, p = 0, b = false, flop = 0, bag = [], gap = 1.2;
    el.innerHTML = `<div class="mg mg-crowd" style="--cr:url(${img('mg_crowd')})"><div class="cr" ${byT('mg-crowd')}><div class="cr-b" id="cr-b"></div></div><div class="meter big"><i id="cr-p"></i></div><div class="meter"><i id="cr-t"></i></div><p class="mg-cap" id="cr-f">Flops 0/3</p></div>`;
    const next = () => { i++; if (i >= N) return ctx.set(100); if (!bag.length) bag = shuffle(CROWD); q = bag.pop(); left = q[3] * Math.max(0.65, 1 - ctx.night * 0.03) + 0.4; p = 0; b = true; const e = $('#cr-b', el); e.style.left = rand(4, 46) + '%'; e.style.top = rand(6, 50) + '%'; e.innerHTML = `<b>${q[1]}</b><small>${q[2]}</small>`; e.dataset.testid = 'crowd-' + q[0]; reFx(e, 'pop'); Sfx.tone(rand(120, 260), 0.2, 'sawtooth', 0.1, 100); };
    const res = ok => { q = null; gap = 0.7; $('#cr-b', el).innerHTML = ok ? '<b>Ha!</b>' : '<b>BOOO!</b>'; if (ok) { Sfx.noise(0.6, 'bandpass', 2200, 0.16, 0.6); ctx.set((i + 1) / N * 99.9); } else { flop++; Sfx.honk(); $('#cr-f', el).textContent = `Flops ${flop}/3`; $('.cr', el).insertAdjacentHTML('beforeend', `<i class="tom" style="left:${rand(10, 80)}%;top:${rand(20, 70)}%"></i>`); shake(1); if (flop >= 3) ctx.caught('impress'); } };
    return { update(dt) {
      const f = Mic.read(); if (!q) { gap -= dt; if (gap <= 0) next(); return; } left -= dt; const L = f.level, up = L > 0.28;
      if (q[0] === 'loud') p += L > 0.55 ? dt / 0.35 : 0; if (q[0] === 'soft') { p += L > 0.06 && L < 0.32 ? dt / 1.1 : 0; if (L > 0.5) return res(false); } if (q[0] === 'hold') p = L > 0.18 ? p + dt / 1.5 : Math.max(0, p - dt * 2); if (q[0] === 'laugh') { if (up && !b) p += 0.26; b = up; } if (q[0] === 'hush') { p += dt / 2.2; if (left < q[3] - 0.6 && L > 0.25) return res(false); } if (q[0] === 'high') p += f.voiced && f.pitch > 340 && L > 0.15 ? dt / 0.6 : 0;
      $('#cr-p', el).style.width = clamp(p, 0, 1) * 100 + '%'; $('#cr-t', el).style.width = clamp(left / (q[3] + 0.4), 0, 1) * 100 + '%'; if (p >= 1) res(true); else if (left <= 0) res(false);
    }, isActive: () => false };
  }
});
CLASSIC_ROOMS.push('fuse', 'under');
Object.assign(PAD_HINTS, { fuse: 'D-pad to choose a wire, A to connect', under: 'Hold A to pinch your nose', glass: 'D-pad to choose a tile, A to step' });

/* ---------- Embedded scenes: SUBS[id](box, {N, done(ok, why)}) => {update, key} ---------- */
const subHead = (n, t) => `<div class="sg-h"><b ${byT('subgame-name')}>${n}</b><small>${t}</small></div>`;
const subT = '<div class="meter sg-t"><i></i></div>';
const SUB_INFO = { live: ['Live Location', 'He\u2019s on his way. Tap a street corner to block it. Don\u2019t let his dot reach your house.'], spot: ['Spot Him', 'He\u2019s in one of your photos. Tap him before he gets closer.'], note: ['Pass the Note', 'Pass it desk to desk to the star. Never pass it through her gaze.'], hall: ['Hall Pass', 'When she appears, hide in the locker that opens. LEFT or RIGHT.'], monitor: ['Baby Monitor', 'Tap the camera where Baby is. Do NOT tap the other thing.'], bottle: ['Midnight Bottle', 'Pour, warm, shake. Get it wrong and it screams.'] };
const SUBS = {
  live(box, o) {
    const S5 = 5, node = (x, y) => y * S5 + x, home = node(2, 4), T = 13 + Math.min(8, o.N); let at = node(tR(0, 4), 0), t = T, st = 1.4, blocks = [], over = false;
    box.innerHTML = subHead(...SUB_INFO.live) + `<div class="lv" ${byT('sub-live')}>${every([...Array(25).keys()], i => `<button class="${i === home ? 'hom' : ''}" data-i="${i}" ${byT('live-node-' + i)}>${i === home ? '<i data-lucide="house"></i>' : ''}</button>`)}<i class="lv-b" style="background-image:url(${img('bestie_face')})"></i></div>` + subT; icons();
    const nb = i => [[-1, 0], [1, 0], [0, -1], [0, 1]].map(([a, b]) => [i % S5 + a, Math.floor(i / S5) + b]).filter(([a, b]) => a >= 0 && b >= 0 && a < S5 && b < S5).map(([a, b]) => node(a, b));
    const path = () => { const q = [home], d = { [home]: 0 }; while (q.length) { const c = q.shift(); nb(c).forEach(n => { if (d[n] == null && !blocks.includes(n)) { d[n] = d[c] + 1; q.push(n); } }); } return d; };
    const put = () => { const b = $('.lv-b', box); b.style.left = (at % S5 + 0.5) * 20 + '%'; b.style.top = (Math.floor(at / S5) + 0.5) * 20 + '%'; $$('.lv button', box).forEach((x, i) => x.classList.toggle('blkd', blocks.includes(i))); }; put();
    const end = (ok, w) => { if (over) return; over = true; o.done(ok, w); };
    box.onpointerdown = e => { const b = e.target.closest('.lv button'); if (!b || over) return; const i = +b.dataset.i; if (i === at || i === home || blocks.includes(i)) return; blocks.push(i); if (blocks.length > 4) blocks.shift(); Sfx.thump(0.3); put(); };
    return { update(dt) { if (over) return; t -= dt; st -= dt; $('.sg-t i', box).style.width = t / T * 100 + '%'; if (t <= 0) return end(true); if (st <= 0) { st = Math.max(0.55, 1 - o.N * 0.05); let d = path(), c = nb(at).filter(n => d[n] != null); if (!c.length) { blocks.splice(0, 2); Sfx.noise(0.3, 'lowpass', 600, 0.4); toast('He walked through it', '', 'bad'); d = path(); c = nb(at).filter(n => d[n] != null); } c.sort((a, b) => d[a] - d[b]); if (c.length) at = c[0]; Sfx.tone(700 + (4 - (d[at] || 0)) * 120, 0.09, 'sine', 0.1); put(); if (at === home) { Sfx.knock(4, 0.6); end(false, 'i\u2019m at ur door. open it. :)'); } } } };
  },
  spot(box, o) {
    let n = 0, left = 7, over = false; const N = 3 + (o.N >= 3 ? 1 : 0), rm = ['mg_room', 'room_bedroom', 'r_living', 'room_hall'];
    const put = () => { const h = 16 + n * 11, x = rand(4, 84), y = rand(6, 86 - h); box.innerHTML = subHead(...SUB_INFO.spot) + `<div class="sp" ${byT('sub-spot')} style="background-image:url(${img(rm[n % 4])})"><button class="sp-b" ${byT('spot-him')} style="left:${x}%;top:${y}%;height:${h}%;--o:${Math.max(0.5, 0.85 - o.N * 0.04 + n * 0.05)}"><img src="${img('sp_bestie')}" alt=""></button><small>IMG_0${667 + n}.jpg</small></div>` + subT; left = 7.5 - Math.min(2.5, o.N * 0.3); }; put();
    let m = 0; const end = (ok, w) => { if (over) return; over = true; o.done(ok, w); };
    box.onpointerdown = e => { if (over) return; if (e.target.closest('.sp-b')) { Sfx.noise(0.08, 'highpass', 4000, 0.2); reFx($('.sp', box), 'snap'); if (++n >= N) return end(true); setTimeout(() => !over && put(), 260); left = 9; } else if (e.target.closest('.sp')) { if (++m >= 4) end(false, 'not even close. i was RIGHT there.'); else { left -= 1; Sfx.buzz(); } } };
    return { update(dt) { if (over) return; left -= dt; const b = $('.sg-t i', box); if (b) b.style.width = clamp(left / 7.5, 0, 1) * 100 + '%'; if (left <= 0) end(false, 'boo. i was behind u the whole time.'); } };
  },
  note(box, o) {
    const W = 4, H = 4; let at = 12 + tR(0, 3), goal = tR(0, 3), gz = tR(0, 3), gt = 1.4, ax = 'c', left = 18, over = false, last = -9; const bad = new Set(shuffle([4, 5, 6, 7, 8, 9, 10, 11]).slice(0, Math.min(3, 1 + Math.floor(o.N / 2))));
    if ([4, 5, 6, 7].every(i => bad.has(i))) bad.clear();
    box.innerHTML = subHead(...SUB_INFO.note) + `<div class="nt-g" ${byT('sub-note')}><i class="nt-z"></i>${every([...Array(16).keys()], i => `<button data-i="${i}" class="${bad.has(i) ? 'sn' : ''} ${i === goal ? 'goal' : ''}" ${byT('note-desk-' + i)}><i data-lucide="${bad.has(i) ? 'megaphone' : i === goal ? 'star' : 'user-round'}"></i></button>`)}</div>` + subT; icons();
    const put = () => $$('.nt-g button', box).forEach((b, i) => { b.classList.toggle('at', i === at); b.classList.toggle('can', Math.abs(i % W - at % W) + Math.abs(Math.floor(i / W) - Math.floor(at / W)) === 1); }), seen = i => ax === 'c' ? i % W === gz : Math.floor(i / W) === gz;
    const gaze = () => { const z = $('.nt-z', box); z.dataset.ax = ax; z.style.setProperty('--g', gz); }; put(); gaze(); const end = (ok, w) => { if (over) return; over = true; o.done(ok, w); };
    const mv = i => { if (over || !$(`.nt-g button[data-i="${i}"]`, box).classList.contains('can')) return; if (bad.has(i)) return end(false, 'That one\u2019s a snitch.'); last = now(); if (seen(i) || seen(at)) { at = i; put(); return end(false, 'I\u2019ll take that note, sweetie.'); } at = i; Sfx.noise(0.1, 'highpass', 2600, 0.12); put(); if (at === goal) end(true); };
    box.onpointerdown = e => { const b = e.target.closest('.nt-g button'); if (b) mv(+b.dataset.i); };
    return { update(dt) { if (over) return; left -= dt; gt -= dt; $('.sg-t i', box).style.width = left / 18 * 100 + '%'; if (gt <= 0) { gt = Math.max(0.75, 1.5 - o.N * 0.08); ax = Math.random() < 0.6 ? 'c' : 'r'; gz = tR(0, 3); gaze(); Sfx.tick(); } if (left <= 0) end(false, 'Too slow. Bell\u2019s about to ring.'); }, key(e) { const d = { ArrowUp: -4, ArrowDown: 4, ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d && e.type === 'keydown' && at + d >= 0 && at + d < 16) { e.preventDefault(); mv(at + d); } } };
  },
  hall(box, o) {
    const N = 5 + Math.min(4, o.N); let i = 0, side = 0, live = false, left = 0, tot = 1, gap = 1.4, over = false;
    box.innerHTML = subHead(...SUB_INFO.hall) + `<div class="hl" ${byT('sub-hall')} style="--bg:url(${img('mg_lockers')})"><i class="hl-bg"></i><i class="hl-t" style="background-image:url(${img('sp_teacher')})"></i><button class="hl-l" data-d="-1" ${byT('hall-left')}><i data-lucide="arrow-left"></i></button><button class="hl-r" data-d="1" ${byT('hall-right')}><i data-lucide="arrow-right"></i></button><small id="hl-n">0/${N}</small></div>` + subT; icons();
    const h = $('.hl', box), end = (ok, w) => { if (over) return; over = true; o.done(ok, w); };
    const go = d => { if (over) return; if (!live) return; live = false; h.classList.remove('come'); if (d !== side) return end(false, d ? 'That locker was occupied.' : 'No running in the halls.'); i++; $('#hl-n', box).textContent = `${i}/${N}`; h.classList.add('hid'); Sfx.slam(); setTimeout(() => h.classList.remove('hid'), 650); h.dataset.o = ''; h.style.setProperty('--z', 1 + i * 0.09); if (i >= N) return end(true); gap = rand(0.9, 1.9); };
    box.onpointerdown = e => { const b = e.target.closest('[data-d]'); if (b) go(+b.dataset.d); };
    return { update(dt) { if (over) return; if (live) { left -= dt; $('.sg-t i', box).style.width = clamp(left / tot, 0, 1) * 100 + '%'; if (left <= 0) go(0); return; } gap -= dt; if (gap <= 0) { side = Math.random() < 0.5 ? -1 : 1; live = true; left = tot = Math.max(0.75, 1.55 - o.N * 0.06 - i * 0.05); h.dataset.o = side < 0 ? 'l' : 'r'; h.style.setProperty('--tt', tot + 's'); reFx(h, 'come'); Sfx.pan(side * 0.9, () => Sfx.creak()); Sfx.stinger(); } }, key(e) { if (e.type !== 'keydown') return; if (e.key === 'ArrowLeft' || e.key === 'a') go(-1); if (e.key === 'ArrowRight' || e.key === 'd') go(1); } };
  },
  monitor(box, o) {
    const need = 4 + Math.min(3, Math.floor(o.N / 2)), rm = ['r_nursery', 'r_kitchen', 'r_attic', 'r_bath', 'r_hall', 'r_living']; let got = 0, at = 0, dec = 1, mv = 0, left = 20, over = false;
    box.innerHTML = subHead(...SUB_INFO.monitor) + `<div class="mo" ${byT('sub-monitor')}>${every(rm, (r, i) => `<button data-i="${i}" style="--bg:url(${img(r)})" ${byT('monitor-cam-' + i)}><i class="mo-f"></i><small>CAM ${i + 1}</small></button>`)}</div>` + subT;
    const put = () => { at = tR(0, 5); do { dec = tR(0, 5); } while (dec === at); mv = Math.max(1.1, 2.4 - o.N * 0.12); $$('.mo button', box).forEach((b, i) => { const f = $('.mo-f', b); f.className = 'mo-f ' + (i === at ? 'baby' : i === dec ? 'dec' : ''); f.style.backgroundImage = i === at ? `url(${img(pick(['bba_crawl_0', 'bba_glare', 'baby_sprite']))})` : i === dec ? `url(${img(pick(['sp_hush', 'sp_bride']))})` : 'none'; reFx(b, 'stat'); }); Sfx.noise(0.18, 'highpass', 2200, 0.1); }; put(); const end = (ok, w) => { if (over) return; over = true; o.done(ok, w); };
    box.onpointerdown = e => { const b = e.target.closest('.mo button'); if (!b || over) return; const i = +b.dataset.i; if (i === dec) { b.classList.add('hot'); Sfx.scream(); return end(false, 'That wasn\u2019t Baby. It waved.'); } if (i !== at) { left -= 2; Sfx.buzz(); return; } got++; Sfx.chime([880]); if (got >= need) return end(true); put(); };
    return { update(dt) { if (over) return; left -= dt; mv -= dt; $('.sg-t i', box).style.width = clamp(left / 20, 0, 1) * 100 + '%'; if (mv <= 0) put(); if (left <= 0) end(false, 'The cameras went dark.'); } };
  },
  bottle(box, o) {
    let s = 0, v = 0, dir = 1, hold = false, left = 17, shk = 0, sd = 0, over = false; const z = rand(0.55, 0.8), zw = Math.max(0.08, 0.15 - o.N * 0.006), need = 12 + o.N;
    const steps = [['Hold to pour. Let go at the line.', 'Pour the milk'], ['Tap when the heat is in the zone.', 'Stop the heat'], ['Shake it! Tap left, right, left\u2026', '']], end = (ok, w) => { if (over) return; over = true; o.done(ok, w); };
    const draw = () => { box.innerHTML = subHead('Midnight Bottle', steps[s][0]) + `<div class="bo" ${byT('sub-bottle')} data-s="${s}"><div class="bo-b"><i class="bo-m"></i>${s === 0 ? `<i class="bo-z" style="bottom:${(z - zw / 2) * 100}%;height:${zw * 100}%"></i>` : ''}</div>${s === 1 ? `<div class="bo-h"><i class="bo-z" style="left:${(z - zw) * 100}%;width:${zw * 200}%"></i><i class="bo-n"></i></div>` : ''}<div class="tip-feet">${s < 2 ? `<button class="tip-foot" data-x="0" ${byT('bottle-action')}>${steps[s][1]}</button>` : `<button class="tip-foot" data-x="1" ${byT('bottle-left')}>Left</button><button class="tip-foot" data-x="2" ${byT('bottle-right')}>Right</button>`}</div></div>` + subT; }; draw();
    const nx = () => { s++; v = 0; Sfx.chime([700 + s * 120]); if (s > 2) return end(true); draw(); }, bad = () => end(false, 'It tastes wrong. It KNOWS it tastes wrong.');
    const act = (x, dn) => { if (over) return; if (s === 0) { if (dn) hold = true; else if (hold) { hold = false; Math.abs(v - z) <= zw / 2 + 0.02 ? nx() : v < z ? 0 : bad(); } } else if (dn && s === 1) { Math.abs(v - z) <= zw + 0.02 ? nx() : bad(); } else if (dn && s === 2 && x && x !== sd) { sd = x; shk++; Sfx.noise(0.08, 'bandpass', 900, 0.2); $('.bo-b', box).style.transform = `rotate(${x === 1 ? -22 : 22}deg)`; if (shk >= need) nx(); } };
    box.onpointerdown = e => { const b = e.target.closest('[data-x]'); if (b) { try { b.setPointerCapture(e.pointerId); } catch (q) {} act(+b.dataset.x, true); } }; box.onpointerup = box.onpointercancel = () => act(0, false);
    return { update(dt) { if (over) return; left -= dt; $('.sg-t i', box).style.width = clamp(left / 17, 0, 1) * 100 + '%'; if (left <= 0) return end(false, 'Baby got tired of waiting.'); if (s === 0) { if (hold) { v = Math.min(1, v + dt * 0.5); if (Math.random() < 0.2) Sfx.noise(0.06, 'lowpass', 700, 0.06); if (v >= 1) return bad(); } $('.bo-m', box).style.height = v * 100 + '%'; } if (s === 1) { v += dir * dt * (0.8 + o.N * 0.06); if (v > 1 || v < 0) { dir *= -1; v = clamp(v, 0, 1); } $('.bo-n', box).style.left = v * 100 + '%'; } }, key(e) { const dn = e.type === 'keydown'; if (e.repeat) return; if (e.key === ' ') { e.preventDefault(); act(0, dn); } if (e.key === 'ArrowLeft') act(1, dn); if (e.key === 'ArrowRight') act(2, dn); } };
  },
  knife(box, o) {
    const N = 6 + Math.min(5, o.N); let a = 0, va = 0, dir = 0, k = 0, tg = null, ft = 1, hit = 0, over = false; const D = 360;
    box.innerHTML = o.head + `<div class="kw" ${byT('sub-knife')}><i class="kw-w" style="background-image:url(${img('mg_wheel')})"></i><div class="kw-r"><div class="kw-me">${playerAvatar()}</div></div><div class="kw-k"></div></div><small class="tt-sm" id="kw-n">Knives 0/${N}</small><div class="tip-feet"><button class="tip-foot" data-d="-1" ${byT('knife-left')}><i data-lucide="rotate-ccw"></i></button><button class="tip-foot" data-d="1" ${byT('knife-right')}><i data-lucide="rotate-cw"></i></button></div>`; icons();
    const df = (x, y) => Math.abs(((x - y) % D + 540) % D - 180), end = (ok, w) => { if (over) return; over = true; setTimeout(() => o.done(ok, w), 350); };
    box.onpointerdown = e => { const b = e.target.closest('[data-d]'); if (b) { try { b.setPointerCapture(e.pointerId); } catch (x) {} dir = +b.dataset.d; } }; box.onpointerup = box.onpointercancel = () => { dir = 0; };
    return { update(dt) {
      if (over) return; va += (dir * 230 - va) * Math.min(1, dt * 7); a = (a + va * dt + D) % D; $('.kw-r', box).style.transform = `rotate(${a}deg)`; $('.kw-w', box).style.transform = `rotate(${a * 0.5}deg)`; ft -= dt;
      if (!tg && ft <= 0) { tg = { a: (a + rand(-24, 24) + D) % D, two: o.N >= 4 && Math.random() < 0.4 }; tg.b = (tg.a + 70) % D; ft = Math.max(0.6, 1.15 - o.N * 0.05); $('.kw-k', box).insertAdjacentHTML('beforeend', every(tg.two ? [tg.a, tg.b] : [tg.a], x => `<i class="aim" style="--a:${x}deg;--t:${ft}s"></i>`)); Sfx.tone(2200, 0.08, 'sine', 0.05); }
      else if (tg && ft <= 0) { const h = df(a, tg.a) < 21 || (tg.two && df(a, tg.b) < 21); $$('.aim', box).forEach(x => { x.className = 'kn'; }); Sfx.thump(0.7); Sfx.noise(0.06, 'highpass', 3000, 0.35); if (h) { hit++; shake(3); haptic(200, 1); reFx($('.kw', box), 'ouch'); } k++; tg = null; ft = 0.3; $('#kw-n', box).textContent = `Knives ${k}/${N} \u00b7 hits ${hit}/2`; if (hit >= 2) return end(false, 'He never misses twice.'); if (k >= N) end(true); }
    }, key(e) { const d = { ArrowLeft: -1, a: -1, ArrowRight: 1, d: 1 }[e.key]; if (d) dir = e.type === 'keydown' ? d : 0; } };
  },
  seance(box, o) {
    const G = [['MARA', 'MARK', 'MIRA', 'MORA'], ['ELIAS', 'ELISE', 'ELSIE', 'ELIZA'], ['THEO', 'THEA', 'TESS', 'TEDD'], ['ROSA', 'ROSE', 'ROSS', 'RUSE']], set = pick(G), w = pick(set), AB = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', pos = c => { const i = AB.indexOf(c), r = i < 13 ? 0 : 1, j = i % 13; return [19.5 + j * 5.1, (r ? 66 : 45) - Math.sin(j / 12 * Math.PI) * 11]; };
    box.innerHTML = o.head + `<div class="se" ${byT('sub-seance')} style="background-image:url(${img('mg_board')})">${every([...AB], c => `<b style="left:${pos(c)[0]}%;top:${pos(c)[1]}%">${c}</b>`)}<i class="se-p" id="se-p"></i></div><small class="tt-sm" id="se-s">Watch the planchette. It rests longest on the true letters.</small><div class="se-o" hidden>${every(shuffle(set), n => `<button data-n="${n}" ${byT('seance-' + n)}>${n}</button>`)}</div>`;
    const st = []; [...w].forEach(c => { if (o.N >= 2 && Math.random() < 0.5) st.push([pick([...AB]), 0]); st.push([c, 1]); }); let i = -1, t = 0.6, ask = false, left = 7, over = false; const slow = Math.max(0.7, 1.05 - o.N * 0.04);
    box.onpointerdown = e => { const b = e.target.closest('[data-n]'); if (!b || over || !ask) return; over = true; o.done(b.dataset.n === w, `The board said ${w}.`); };
    return { update(dt) { if (over) return; if (ask) { left -= dt; $('#se-s', box).textContent = `Who is lying? ${Math.ceil(left)}`; if (left <= 0) { over = true; o.done(false, 'The spirit got bored.'); } return; } t -= dt; if (t > 0) return; i++; if (i >= st.length) { ask = true; $('.se-o', box).hidden = false; Sfx.chime([440, 415]); return; } const [c, tr] = st[i], p = $('#se-p', box), q = pos(c); p.style.left = q[0] + '%'; p.style.top = q[1] + '%'; p.classList.toggle('tr', !!tr); t = tr ? slow : slow * 0.42; Sfx.noise(0.35, 'bandpass', 500, 0.12, 3); if (tr) Sfx.tone(196, 0.5, 'sine', 0.06, null, 0.3); } };
  },
  glue(box, o) {
    const W = 320, H = 170, P = u => [30 + u * 260, 120 - Math.sin(u * Math.PI) * 82 + Math.sin(u * 9 + o.N) * 5]; let u = 0, off = 0, p = null, over = false, sk = 0; const r = Math.max(13, 21 - o.N);
    box.innerHTML = o.head + `<div class="gl" ${byT('sub-glue')} style="background-image:url(${img('be_face')})"><canvas width="${W}" height="${H}" ${byT('glue-canvas')}></canvas></div><div class="meter"><i id="gl-m"></i></div><small class="tt-sm">Press the glowing tip and follow it along the lash line</small>`;
    const cv = $('canvas', box), c = cv.getContext('2d'), at = e => { const b = cv.getBoundingClientRect(); p = [(e.clientX - b.left) / b.width * W, (e.clientY - b.top) / b.height * H]; }, end = (ok, w) => { if (over) return; over = true; o.done(ok, w); };
    cv.onpointerdown = e => { e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (x) {} at(e); }; cv.onpointermove = e => { if (p) at(e); }; cv.onpointerup = cv.onpointercancel = () => { p = null; };
    return { update(dt) {
      if (over) return; sk += dt * (3 + o.N * 0.4); const q = P(u), x = q[0] + Math.sin(sk * 1.7) * o.N * 0.6, y = q[1] + Math.cos(sk * 2.3) * o.N * 0.6, on = p && Math.hypot(p[0] - x, p[1] - y) < r; if (on) { u += dt / (5.2 - Math.min(1.4, o.N * 0.15)); off = Math.max(0, off - dt * 0.5); } else if (u > 0) { off += dt; if (Math.random() < dt * 6) Sfx.noise(0.05, 'bandpass', 3000, 0.08); }
      $('#gl-m', box).style.width = clamp(off / 1.3, 0, 1) * 100 + '%'; c.clearRect(0, 0, W, H); c.lineWidth = r * 1.7; c.strokeStyle = 'rgba(255,79,163,.22)'; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i <= 30; i++) c.lineTo(...P(i / 30)); c.stroke(); c.lineWidth = 3; c.strokeStyle = '#120008'; c.beginPath(); for (let i = 0; i <= u * 40; i++) { const a = P(i / 40); c.moveTo(...a); c.lineTo(a[0] + (i / 40 - 0.5) * 34, a[1] - 34); } c.stroke(); c.fillStyle = on ? '#fff' : '#ff4fa3'; c.shadowColor = '#ff4fa3'; c.shadowBlur = 18; c.beginPath(); c.arc(x, y, 9, 0, 7); c.fill(); c.shadowBlur = 0;
      if (off >= 1.3) return end(false, 'You glued her EYEBROW. #$%@!'); if (u >= 1) end(true);
    } };
  },
  snitch(box, o) {
    const G = GUESTS.map(g => g.n), s = tR(0, 2), tru = (st, c) => st[1] ? st[0] !== c : st[0] === c, fits = (sts, c) => sts.every((x, i) => tru(x, c) === (i !== c)); let sts; do { sts = [0, 1, 2].map(i => { let x; do { x = [tR(0, 2), Math.random() < 0.5]; } while (tru(x, s) !== (i !== s)); return x; }); } while ([0, 1, 2].filter(c => fits(sts, c)).length !== 1);
    let left = Math.max(9, 17 - o.N * 0.8), over = false; const tot = left; Sfx.speak(GUESTS[tR(0, 2)].v[1], 'guest');
    box.innerHTML = o.head + `<div class="sn" ${byT('sub-snitch')}>${every(GUESTS, (g, i) => `<button data-g="${i}" ${byT('snitch-' + i)}><img src="${img(g.im)}" alt=""><b>${g.n}</b><p>\u201c${sts[i][0] === i ? (sts[i][1] ? 'It wasn\u2019t me.' : 'Fine. It was me.') : (sts[i][1] ? `It wasn\u2019t ${G[sts[i][0]]}.` : `It was ${G[sts[i][0]]}.`)}\u201d</p></button>`)}</div>` + subT;
    const end = (ok, w) => { if (over) return; over = true; o.done(ok, w); };
    box.onpointerdown = e => { const b = e.target.closest('[data-g]'); if (!b || over) return; const ok = +b.dataset.g === s; $(`[data-g="${s}"]`, box).classList.add('guilty'); if (ok) unlock('snitch'); end(ok, `It was ${G[s]}. You blamed the wrong girl. #$%@.`); };
    return { update(dt) { if (over) return; left -= dt; $('.sg-t i', box).style.width = clamp(left / tot, 0, 1) * 100 + '%'; if (left <= 0) end(false, `It was ${G[s]}. Too slow, #$%@.`); } };
  }
};
const GUESTS = [
  { n: 'Lacy', im: 'g_lacy', v: ['g_lacy1', 'g_lacy2'], h: ['Who DRESSED you?', 'I\u2019ve seen better moves on a shopping cart. #$%@.', 'The wig? Not yours. The shame? Yours.', 'Security! Oh wait, she ate them.'] },
  { n: 'Miss Tea', im: 'g_tea', v: ['g_tea1', 'g_tea2'], h: ['Mmm. I\u2019m telling EVERYBODY.', 'I don\u2019t gossip. I broadcast.', 'You\u2019re sweating through the vibes, boo.', 'Sip. Sip. #$%@.'] },
  { n: 'Nyx', im: 'g_nyx', v: ['g_nyx1', 'g_nyx2'], h: ['Those shoes are a hate crime.', 'I can\u2019t see you. That\u2019s a choice.', 'Oh, they\u2019re STILL here? #$%@.', 'My ex died in this room. Better dancer.'] }
];
/* Freeze the host mode and run a scene on top of it */
function openSub(host, id, done) {
  if (Run.sub) return; const d = document.createElement('div'); d.className = 'subg s-' + id; d.dataset.testid = 'subgame'; d.dataset.sub = id; d.innerHTML = '<div class="sg-b"></div>'; host.appendChild(d); Sfx.stinger(); shake(1);
  const fin = (ok, why) => { if (!Run.sub) return; document.removeEventListener('keydown', key); document.removeEventListener('keyup', key); Run.sub = null; d.classList.add(ok ? 'won' : 'lost'); d.insertAdjacentHTML('beforeend', `<div class="sg-r" ${byT('subgame-result')}><i data-lucide="${ok ? 'check' : 'skull'}"></i><b>${ok ? 'Survived' : 'Failed'}</b><small>${ok ? '' : esc(why || '')}</small></div>`); icons(); ok ? (Sfx.chime([784, 1047]), Sanity.heal(10)) : (Sfx.tone(120, 0.6, 'sawtooth', 0.2, 50), shake(2), Sanity.hit(16)); setTimeout(() => { d.remove(); if (R && !R.done) done(ok, why); }, 1150); };
  const g = SUBS[id]($('.sg-b', d), { N: R.n, done: fin }), key = e => { if (g.key && !Run.paused) g.key(e); }; document.addEventListener('keydown', key); document.addEventListener('keyup', key); Run.sub = g; icons();
}
