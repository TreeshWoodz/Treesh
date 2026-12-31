'use strict';
/* DGC 2.0: Boss Nights. One showdown engine, a different fight per killer */
const BOSS = {
  hush: { bg: 'hush_back', sub: 'He is done waiting for you to move.', atk: ['freeze', 'lanes', 'hold', 'lanes', 'freeze', 'find'], t: { lanes: 'His hands come through the walls', freeze: 'He only sees movement', hold: 'Hold your breath', find: 'Which one is really him?' } },
  bride: { bg: 'bride_far', sub: 'Till death. Yours.', atk: ['hold', 'seq', 'freeze', 'lanes', 'seq', 'hold'], t: { hold: 'She\u2019s listening. Hold your breath', seq: 'Her wedding march. Repeat it', freeze: 'Not one sound', lanes: 'The veil sweeps the floor' } },
  teacher: { bg: 'teacher_b4', sub: 'This will be on the final.', atk: ['seq', 'lanes', 'find', 'freeze', 'seq', 'lanes'], t: { seq: 'Copy the lesson. Exactly', lanes: 'Rulers. Duck between them', find: 'Which one is your teacher?', freeze: 'Sit. Still.' } },
  bestie: { bg: 'bestie_art', sub: 'last favor. pinky promise.', atk: ['find', 'mash', 'seq', 'lanes', 'mash', 'find'], t: { find: 'find the REAL me ;)', mash: 'hang up. HANG UP. HANG UP', seq: 'unlock ur phone. fast', lanes: 'he\u2019s swiping at you' } },
  baby: { bg: 'r_nursery', sub: 'Baby wants up.', atk: ['mash', 'lanes', 'find', 'hold', 'mash', 'lanes'], t: { mash: 'It won\u2019t let go. Pry it off', lanes: 'It\u2019s throwing knives now', find: 'Which one is blinking?', hold: 'Shhh. It\u2019s almost asleep' } },
  thane: { bg: 'thane_stage', sub: 'One night only. Your last.', atk: ['find', 'lanes', 'seq', 'mash', 'find', 'lanes'], t: { find: 'Find the real Thane', lanes: 'Dark energy. Move', seq: 'Undo the spell', mash: 'Break the chains' } },
  lash: { bg: 'be_idle', sub: 'Round two, #$%@.', atk: ['lanes', 'seq', 'mash', 'freeze', 'lanes', 'seq'], t: { lanes: 'LASH WHIP', seq: 'Hit the choreography', mash: 'She\u2019s got your wig. PULL', freeze: 'Do NOT look at the lashes' } },
  all: { bg: 'mv_table2', sub: 'Everyone\u2019s hungry.', atk: [], t: {} }
};
const BARW = { ArrowLeft: 0, ArrowDown: 1, ArrowUp: 2, ArrowRight: 3, a: 0, s: 1, w: 2, d: 3 }, BIC = ['arrow-left', 'arrow-down', 'arrow-up', 'arrow-right'];
const ATK = {
  lanes(b, o) {
    const hits = 3 + (o.rage ? 1 : 0); let me = 1, h = 0, safe = 0, t = 0.7, st = 'gap', over = false; const tel = Math.max(0.55, 1.05 - o.N * 0.03 - (o.rage ? 0.15 : 0));
    b.innerHTML = `<div class="bl" ${byT('boss-lanes')}>${every([0, 1, 2], i => `<button data-l="${i}" ${byT('boss-lane-' + i)}></button>`)}<i class="bl-me">${playerAvatar()}</i></div>`; const mv = i => { me = clamp(i, 0, 2); $('.bl-me', b).style.setProperty('--x', me); Sfx.noise(0.05, 'lowpass', 900, 0.15); }; mv(1);
    b.onpointerdown = e => { const x = e.target.closest('[data-l]'); if (x) mv(+x.dataset.l); };
    return { update(dt) { if (over) return; t -= dt; if (t > 0) return; const L = $$('.bl button', b); if (st === 'gap') { safe = tR(0, 2); if (o.rage && safe === me) safe = (safe + tR(1, 2)) % 3; L.forEach((x, i) => { x.className = i === safe ? '' : 'tel'; }); st = 'tel'; t = tel; Sfx.tone(240, 0.2, 'sawtooth', 0.07, 420); } else if (st === 'tel') { L.forEach((x, i) => { if (i !== safe) x.className = 'hitx'; }); Sfx.slam(); shake(2); if (me !== safe) { over = true; return o.done(false); } h++; st = 'gap'; t = 0.42; if (h >= hits) { over = true; o.done(true); } } }, key(e) { if (e.type !== 'keydown') return; if (e.key === 'ArrowLeft' || e.key === 'a') mv(me - 1); if (e.key === 'ArrowRight' || e.key === 'd') mv(me + 1); } };
  },
  freeze(b, o) {
    let t = 2.6 + (o.rage ? 0.9 : 0), over = false, bait = 0.7; b.innerHTML = `<div class="bf" ${byT('boss-freeze')}><b>DON\u2019T TOUCH ANYTHING</b><div></div></div>`; const no = () => { if (!over) { over = true; o.done(false); } }; o.stage.onpointerdown = no;
    return { update(dt) { if (over) return; t -= dt; bait -= dt; if (bait <= 0) { bait = 0.8; $('.bf div', b).innerHTML = `<button style="left:${rand(5, 60)}%;top:${rand(0, 60)}%">${pick(['TAP NOW!', 'DODGE!', 'QUICK!', 'SAVE YOURSELF', 'SKIP'])}</button>`; Sfx.beep(900); } if (t <= 0) { over = true; o.stage.onpointerdown = null; o.done(true); } }, key(e) { if (e.type === 'keydown' && e.key !== 'Escape') no(); }, off() { o.stage.onpointerdown = null; } };
  },
  hold(b, o) {
    let held = false, t = 0, p = 0, st = 'go', sw = 1.2, bad = 0, over = false; b.innerHTML = `<div class="bh" ${byT('boss-hold')} data-s="go"><b>HOLD</b><button class="xo-hold">Hold</button><div class="meter big"><i></i></div></div>`; const x = $('.bh', b), h = $('button', b), S2 = v => { held = v; h.classList.toggle('down', v); };
    h.onpointerdown = e => { e.preventDefault(); try { h.setPointerCapture(e.pointerId); } catch (z) {} S2(true); }; h.onpointerup = h.onpointercancel = () => S2(false);
    return { update(dt) { if (over) return; t += dt; sw -= dt; if (sw <= 0) { st = st === 'go' ? 'no' : 'go'; sw = st === 'go' ? rand(0.9, 1.7) : rand(0.7, 1.1); x.dataset.s = st; $('b', x).textContent = st === 'go' ? 'HOLD' : 'LET GO'; st === 'go' ? Sfx.tone(300, 0.15, 'triangle', 0.12) : Sfx.tone(120, 0.25, 'sawtooth', 0.16); bad = 0; } if (held === (st === 'go')) { if (held) p += dt / (2.4 + (o.rage ? 0.6 : 0)); bad = 0; } else { bad += dt; if (bad > (st === 'go' ? 0.95 : 0.42)) { over = true; return o.done(false); } } $('.meter i', x).style.width = Math.min(1, p) * 100 + '%'; if (p >= 1) { over = true; o.done(true); } }, key(e) { if (e.key === ' ' && !e.repeat) S2(e.type === 'keydown'); } };
  },
  mash(b, o) {
    const need = 16 + o.N + (o.rage ? 5 : 0); let n = 0, t = 4.2, over = false; b.innerHTML = `<div class="bm"><button ${byT('boss-mash')}>TAP! TAP! TAP!</button><div class="meter big"><i></i></div></div>`; const hit = () => { if (over) return; n++; Sfx.noise(0.04, 'bandpass', 700 + n * 60, 0.2); haptic(15, 0.3); reFx($('button', b), 'pop'); if (n >= need) { over = true; o.done(true); } }; $('button', b).onpointerdown = e => { e.preventDefault(); hit(); };
    return { update(dt) { if (over) return; t -= dt; n = Math.max(0, n - dt * 1.6); $('.meter i', b).style.width = n / need * 100 + '%'; if (t <= 0) { over = true; o.done(false); } }, key(e) { if (e.type === 'keydown' && !e.repeat && (e.key === ' ' || BARW[e.key] != null)) hit(); } };
  },
  seq(b, o) {
    const L = 4 + Math.min(3, Math.floor(o.N / 3)) + (o.rage ? 1 : 0), q = Array.from({ length: L }, () => tR(0, 3)); let p = 0, t = 1.6 + L * Math.max(0.42, 0.68 - o.N * 0.02), over = false; const T = t;
    b.innerHTML = `<div class="bq" ${byT('boss-seq')}><div class="bq-s">${every(q, x => `<i data-a="${x}"><i data-lucide="${BIC[x]}"></i></i>`)}</div><div class="meter"><i></i></div><div class="bq-p">${every(BIC, (x, i) => `<button data-d="${i}" ${byT('boss-arrow-' + i)}><i data-lucide="${x}"></i></button>`)}</div></div>`; icons();
    const hit = i => { if (over) return; if (i !== q[p]) { over = true; return o.done(false); } $$('.bq-s>i', b)[p].classList.add('ok'); p++; Sfx.tone(440 + p * 90, 0.09, 'square', 0.07); if (p >= L) { over = true; o.done(true); } }; b.onpointerdown = e => { const x = e.target.closest('[data-d]'); if (x) hit(+x.dataset.d); };
    return { update(dt) { if (over) return; t -= dt; $('.meter i', b).style.width = clamp(t / T, 0, 1) * 100 + '%'; if (t <= 0) { over = true; o.done(false); } }, key(e) { if (e.type === 'keydown' && !e.repeat && BARW[e.key] != null) hit(BARW[e.key]); } };
  },
  find(b, o) {
    const n = o.rage ? 9 : 6, r = tR(0, n - 1), f = `url(${img(o.face)})`; let t = Math.max(2.4, 4.4 - o.N * 0.1), over = false; const T = t; b.innerHTML = `<div class="bnf" ${byT('boss-find')}>${every([...Array(n).keys()], i => `<button class="${i === r ? 'real' : ''}" data-i="${i}" style="background-image:${f}" ${byT('boss-face-' + i)}></button>`)}</div><div class="meter"><i></i></div>`;
    const go = i => { if (over) return; over = true; o.done(i === r); }; b.onpointerdown = e => { const x = e.target.closest('[data-i]'); if (x) go(+x.dataset.i); };
    return { update(dt) { if (over) return; t -= dt; $('.meter i', b).style.width = clamp(t / T, 0, 1) * 100 + '%'; if (t <= 0) go(-1); }, key(e) { if (e.type === 'keydown' && /^[1-9]$/.test(e.key) && +e.key <= n) go(+e.key - 1); } };
  },
  strike(b, o) {
    let t = 0, over = false; const T = Math.max(0.75, 1.25 - o.N * 0.03); b.innerHTML = `<button class="bkk" style="--t:${T}s" ${byT('boss-strike')}><i></i><b>STRIKE</b></button>`; const hit = () => { if (over) return; over = true; const d = Math.abs(t - T); o.done(d < 0.24, d < 0.09 ? 2 : 1); }; $(".bkk", b).onpointerdown = e => { e.preventDefault(); hit(); };
    return { update(dt) { if (over) return; t += dt; if (t > T + 0.3) { over = true; o.done(false); } }, key(e) { if (e.type === 'keydown' && !e.repeat && (e.key === ' ' || e.key === 'Enter')) hit(); } };
  }
};
function bossMini(who, opt = {}) {
  const D = BOSS[who], K = who === 'all' ? { name: 'The House' } : killerById(who);
  return {
    id: 'boss', boss: true, name: who === 'all' ? 'The Last Supper' : K.name, room: D.bg, icon: 'swords', noBtn: true, noKiller: true, view: 'boss', endReason: 'boss', gated: true, limit: () => 900, labels: { look: 'BOSS' },
    hint: 'BOSS NIGHT. You have three lives. Survive every attack, then strike when the ring closes. No hiding this time.',
    mount(el, ctx) {
      const list = who === 'all' ? (opt.foes && opt.foes.length ? opt.foes : ['hush']) : [who], T = { hp: 0, max: who === 'all' ? list.length * 2 + 3 : 8 + Math.min(4, Math.floor(ctx.night / 5)), life: 3, i: 0, g: null, busy: true, cur: list[0], c: 0 }; T.hp = T.max;
      el.innerHTML = `<div class="mg mg-boss"><div class="bs" id="bs" ${byT('boss-stage')} data-k="${T.cur}" style="--kc:${KCOL[T.cur]};--bg:url(${img(D.bg)})"><i class="bs-bg"></i><i class="bs-fog"></i><img class="bs-k" id="bs-k" src="${img(SPRITE[T.cur])}" alt=""><i class="bs-em"></i>
        <div class="bs-top"><div class="bs-l" id="bs-l" ${byT('boss-lives')}></div><div class="bs-hp"><small id="bs-n">${esc(who === 'all' ? 'The House' : K.name)}</small><div class="meter big"><i id="bs-h" ${byT('boss-hp')}></i></div></div><button class="os-pause" data-act="pause" ${byT('boss-pause-btn')} aria-label="Pause"><i data-lucide="pause"></i></button></div>
        <p class="bs-say" id="bs-say" ${byT('boss-attack-name')}></p><div class="bs-box" id="bs-box"></div>
        <div class="bs-card" id="bs-card" ${byT('boss-card')}><small>${who === 'all' ? 'The finale' : 'Boss Night'}</small><h2>${esc(who === 'all' ? 'The Last Supper' : K.name)}</h2><p>${esc(D.sub)}</p></div></div></div>`; icons();
      const bs = $('#bs', el), box = $('#bs-box', el), alive = () => R && !R.done && R.mini.boss, later = (ms, f) => setTimeout(() => { if (!alive()) return; if (Run.paused) return later(250, f); f(); }, ms);
      const hud = () => { $('#bs-l', el).innerHTML = every([0, 1, 2], i => `<i class="${i < T.life ? 'on' : ''}"></i>`); $('#bs-h', el).style.width = T.hp / T.max * 100 + '%'; ctx.set((1 - T.hp / T.max) * 99.9); bs.classList.toggle('rage', T.hp <= T.max / 2); bs.dataset.life = T.life; }; hud();
      const say = t => { const s = $('#bs-say', el); s.textContent = t; reFx(s, 'on'); };
      const face = k => { if (T.cur === k) return; T.cur = k; bs.dataset.k = k; bs.style.setProperty('--kc', KCOL[k]); const i = $('#bs-k', el); i.src = img(SPRITE[k]); reFx(i, 'in'); $('#bs-n', el).textContent = killerById(k).name; Sfx.stinger(); };
      const next = () => {
        let k = T.cur, a; if (T.c >= 2) { T.c = 0; a = 'strike'; } else { if (who === 'all') { k = list[Math.floor(T.i / 2) % list.length]; face(k); } const P = BOSS[k].atk; a = P[(who === 'all' ? T.i + Math.floor(T.i / 2) * 3 : T.i) % P.length]; T.i++; }
        say(a === 'strike' ? 'NOW. HIT BACK' : BOSS[k].t[a] || 'Survive'); box.innerHTML = ''; box.onpointerdown = null; T.busy = true; reFx(bs, 'wind');
        later(850, () => { T.g = ATK[a](box, { N: ctx.night, rage: T.hp <= T.max / 2, face: SCARE_IMG[k] === 'baby_scare_parents' ? 'baby_face' : k === 'hush' ? 'hush_front' : killerById(k).img, stage: bs, done: (ok, dmg) => res(a, ok, dmg) }); T.busy = false; icons(); });
      };
      const res = (a, ok, dmg) => {
        if (T.g && T.g.off) T.g.off(); T.g = null; T.busy = true;
        if (ok) { T.hp = Math.max(0, T.hp - (a === 'strike' ? (dmg || 1) : 1)); if (a !== 'strike') T.c++; reFx(bs, 'hurt'); Sfx.thump(0.8); Sfx.noise(0.2, 'bandpass', a === 'strike' ? 1400 : 700, 0.3); say(a === 'strike' ? (dmg > 1 ? 'PERFECT HIT' : 'HIT') : 'Dodged'); Sanity.heal(2); }
        else if (a === 'strike') { say('You missed'); Sfx.tone(160, 0.3, 'sawtooth', 0.1, 90); }
        else { T.life--; T.c = 0; reFx(bs, 'lunge'); Sfx.scream(); shake(3); haptic([80, 40, 220], 1); Sanity.hit(12); if (T.life <= 0) { hud(); Run.killer = T.cur; caught('boss'); if (R.done) return; T.life = 2; } }
        hud(); if (T.hp <= 0) { say(''); box.innerHTML = ''; bs.classList.add('dead'); Sfx.stinger(); Sfx.tone(300, 2.2, 'sawtooth', 0.14, 30); if (who !== 'all') { S.bosses = S.bosses || {}; S.bosses[who] = 1; unlock('boss1'); if (Object.keys(BOSS).filter(x => x !== 'all').every(x => S.bosses[x])) unlock('boss_all'); Run.pocket += 15; } return later(1700, () => ctx.set(100)); }
        later(ok ? 750 : 1150, next);
      };
      const key = e => { if (T.g && T.g.key && !Run.paused) { if (e.key === ' ' || /^Arrow/.test(e.key)) e.preventDefault(); T.g.key(e); } }; document.addEventListener('keydown', key); document.addEventListener('keyup', key);
      Sfx.stinger(); const v = (TAUNTS[T.cur] || {}).caught; if (v && who !== 'all') setTimeout(() => Sfx.speak(pick(v), T.cur), 500); later(2900, () => { $('#bs-card', el).classList.add('out'); next(); });
      let bt = 0; return { update(dt) { if (T.g) T.g.update(dt); bt -= dt; if (bt <= 0) { bt = T.hp <= T.max / 2 ? 0.42 : 0.56; Sfx.tone(46, 0.22, 'sine', 0.3, 34); if (Math.random() < 0.5) Sfx.noise(0.05, 'highpass', 6000, 0.04, 1, bt / 2); } }, bpm: () => 120 + (3 - T.life) * 20, isActive: () => false, destroy() { document.removeEventListener('keydown', key); document.removeEventListener('keyup', key); } };
    }
  };
}
const BOSS_OF = { classic: 'hush', hush: 'hush', lullaby: 'bride', bestie: 'bestie', detention: 'teacher', babysit: 'baby', thane: 'thane', lash: 'lash', impress: 'hush' };
