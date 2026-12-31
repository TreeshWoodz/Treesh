'use strict';
/* DGC 2.0 cinematics. shot: [img, title, line, camera, {seq:[[img, atMs]], sp:[sprite, anim], fx:'rain flash...', s:'sound'}] */
const STORIES = {
  classic: { name: 'Nightfall', who: 'Mr. Hush', shots: [
    ['mv_house', 'You don\u2019t remember the crash.', 'Headlights. Rain. Glass. Then a house that wasn\u2019t there before.', 'push', { fx: 'rain flash', s: 'thunder' }],
    ['st_n2', '{n}. Wake up. Quietly.', 'A house that smells like wet wood and pennies. Someone is standing at the end of the hall.', 'pull', { fx: 'dust', s: 'heart' }],
    ['room_hall', 'He walks when the lights blink.', 'Closer every time. Never a sound.', 'still', { sp: ['sp_hush', 'blink'], fx: 'dim', s: 'steps' }],
    ['hush_back', 'This is Mr. Hush.', 'He lets his guests learn his one rule the hard way: <b>he only kills what he sees.</b>', 'pushf', { seq: [['hush_turn', 2600], ['hush_front', 3300]], fx: 'dust', s: 'creak' }],
    ['st_n4', 'So work while he isn\u2019t looking.', 'Pick the locks. Call for help. When he turns, <b>freeze</b>. Survive until dawn.', 'shake', { fx: 'flash', s: 'stinger' }]] },
  hush: { name: 'Dead Silent', who: 'Mr. Hush', shots: [
    ['st_s1', 'Mr. Hush is tired of looking.', 'Tonight he closes his eyes. Tonight he just\u2026 listens.', 'pushf', { s: 'breath' }],
    ['st_s2', 'The house is recording.', 'Your microphone is live. Every floorboard, every breath, every whimper.', 'panr', { fx: 'glitch', s: 'static' }],
    ['closet_empty', 'You hide.', 'He puts his ear against the door.', 'push', { seq: [['room_closet', 2300], ['closet_look', 3900]], s: 'heart' }],
    ['st_s3', 'Don\u2019t make a sound.', 'Not a cough. Not a gasp. <b>If he hears you, he finds you.</b>', 'push', { fx: 'dim', s: 'silence' }],
    ['st_s4', 'He\u2019s closer than you think.', 'Stay quiet, {n}. Stay quiet until dawn.', 'pull', { sp: ['sp_hush', 'rush'], s: 'stinger' }]] },
  lullaby: { name: 'Lullaby', who: 'The Hollow Bride', shots: [
    ['st_l1', 'She was married in this house.', 'The guests left. The groom left. <b>She never did.</b>', 'panl', { fx: 'snow', s: 'box' }],
    ['bride_far', 'Nine days at the altar.', 'On the third, she asked them to sew her eyes shut.', 'push', { seq: [['bride_close', 3400]], fx: 'dust', s: 'breath' }],
    ['st_l2', 'The Hollow Bride cannot see.', 'But she still sings, and she still listens.', 'pushf', { fx: 'dim', s: 'box' }],
    ['st_l3', 'Hum her lullaby.', 'Match her note when she shifts it. Your voice is the only thing keeping you hidden.', 'push', { fx: 'snow' }],
    ['r_hall', 'Never stop while she\u2019s listening.', 'Go quiet at the wrong moment and <b>she will find your throat.</b>', 'still', { sp: ['sp_bride', 'float'], fx: 'dim', s: 'stinger' }]] },
  bestie: { name: 'Bestie', who: 'Bestie', shots: [
    ['st_b1', '3:07 AM.', 'Your phone lights up the whole room. It\u2019s Bestie. It\u2019s always Bestie.', 'push', { s: 'phone' }],
    ['st_b2', '\u201cHEYYY bestie!! quick favor?\u201d', 'Answer texts. Like the posts. Keep the group chat alive. Tiny things. Easy things.', 'pushf', { s: 'phone' }],
    ['st_b3', 'Your friends are all on the call.', 'Eight faces, laughing, sleepy, safe. <b>For now.</b>', 'panr', { fx: 'glitch', s: 'static' }],
    ['bestie_face', 'He asks nicely the first time.', 'Then he stops asking.', 'pushf', { seq: [['bestie_face_r2', 1900], ['bestie_face_r3', 3000], ['bestie_face_r5', 4000]], fx: 'glitch', s: 'heart' }],
    ['mg_room', 'Don\u2019t leave him on read.', 'Do what he asks, fast. Or Bestie takes them. <b>One. By. One.</b>', 'still', { sp: ['sp_bestie', 'rise'], fx: 'dim', s: 'stinger' }]] },
  detention: { name: 'Detention', who: 'Miss Florence', shots: [
    ['st_d1', 'Detention. 3:15 PM.', 'Everyone else went home. The rain didn\u2019t. The clock hasn\u2019t moved in an hour.', 'panl', { fx: 'rain', s: 'clock' }],
    ['st_d2', 'Miss Florence is so glad you stayed.', '\u201cWe\u2019re going to have <i>such</i> a productive afternoon, {n}.\u201d', 'pushf', { s: 'clock' }],
    ['teacher_b0', 'Do your work while she writes.', 'Every answer counts. Every glance away from the board is a gift.', 'push', { seq: [['teacher_bw0', 700], ['teacher_b0', 1400], ['teacher_bw0', 2100], ['teacher_p0', 3300], ['teacher_b0', 4100]], s: 'chalk' }],
    ['teacher_f0', 'She has a lot of patience.', 'It runs out in stages.', 'pushf', { seq: [['teacher_f1', 1500], ['teacher_f2', 2600], ['teacher_f3', 3600], ['teacher_f4', 4400]], fx: 'flash', s: 'heart' }],
    ['mg_lockers', 'Get caught slacking\u2026', '<b>and Miss Florence grades you.</b> In red.', 'still', { sp: ['sp_teacher', 'rush'], fx: 'dim', s: 'stinger' }]] },
  babysit: { name: 'Babysitter', who: 'Baby', shots: [
    ['bb_parents_w0', '11:58 PM. The parents are leaving.', 'They paid in cash. They didn\u2019t leave a phone number.', 'push', { seq: [['bb_parents_w1', 3300], ['bb_parents_w0', 3500], ['bb_parents_w1', 5000]], s: 'clock' }],
    ['st_y2', 'Baby is awake.', 'Baby is always awake. Baby has been waiting for you.', 'pushf', { s: 'giggle' }],
    ['r_hall', 'It crawls.', 'Down the hall. Up the walls. Across the ceiling. <b>Never lose sight of it for long.</b>', 'still', { sp: ['bba_crawl_0', 'crawl'], fx: 'dim', s: 'giggle' }],
    ['r_kitchen', 'It plays with whatever it finds.', 'Knives. Matches. You.', 'push', { sp: ['bba_knife_0', 'pop'], fx: 'dim', s: 'knock' }],
    ['st_y4', 'Six hours until they\u2019re home.', 'Stop whatever it\u2019s doing. Keep it safe until 6 AM. <b>Don\u2019t lose the baby.</b>', 'shake', { fx: 'flash', s: 'stinger' }]] },
  thane: { name: 'The Grand Illusion', who: 'Thane', shots: [
    ['st_t1', 'An invitation. No return address.', 'One ticket. Front row. Tonight only. The envelope is warm, and it\u2019s humming.', 'push', { fx: 'orbs', s: 'box' }],
    ['thane_stage', 'Every seat is empty but yours.', 'Thane takes a slow bow. He has been waiting a very long time for a volunteer.', 'pull', { sp: ['sp_thane', 'fade'], fx: 'orbs', s: 'thunder' }],
    ['thane_idle', 'Every trick has a secret.', 'Follow the cup. Remember the card. <b>See through it, or his Reach takes you.</b>', 'pushf', { seq: [['thane_cast', 1500], ['thane_cast1', 2300], ['thane_smoke', 3900]], fx: 'orbs', s: 'static' }],
    ['mg_wheel', 'He never misses.', 'Unless he wants to.', 'spin', { fx: 'dim', s: 'knock' }],
    ['thane_cast', 'And when the tricks run out\u2026', 'the magician takes off his face. <b>Survive the Last Trick.</b>', 'shake', { seq: [['thane_m1', 2000], ['thane_cast', 2200], ['thane_m1b', 2900], ['thane_m2', 3600]], fx: 'orbs flash', s: 'stinger' }]] },
  lash: { name: 'The Function', who: 'Big Eyelash', shots: [
    ['be_idle', '3:07 AM. The bass is shaking the windows.', 'You followed the music. You did NOT get an invite.', 'beat', { seq: [['be_twerk', 2200], ['be_idle', 3600]], fx: 'cash', s: 'beat' }],
    ['be_face', 'This is Big Eyelash.', 'Loud. Dramatic. Cursed. Her lashes see EVERYTHING.', 'pushf', { seq: [['be_blink', 1400], ['be_face', 1700], ['be_blink', 3200], ['be_face', 3500]], s: 'beat' }],
    ['be_cover', 'And those are her girls.', 'Lacy. Miss Tea. Nyx. They see you. They\u2019re already talking.', 'still', { sp: ['g_nyx', 'pop'], fx: 'dim', s: 'beat' }],
    ['be_hex', 'Every round is a test.', 'Twerk on beat. Clap back. Pay her cut. <b>Never insult the lashes.</b>', 'panr', { fx: 'cash', s: 'beat' }],
    ['be_rage', 'Get her PRESSED\u2026', '<b>and her girls pull up.</b> Survive PRESSED MODE.', 'shake', { seq: [['be_rage2', 1500], ['be_rage', 2100], ['be_rage2', 3400]], fx: 'flash', s: 'stinger' }]] },
  impress: { name: 'Impressions', who: 'Mr. Hush', shots: [
    ['st_i1', 'Mr. Hush is bored.', 'Dangerously, murderously bored.', 'pushf', { s: 'clock' }],
    ['mg_crowd', 'The dead have front-row seats.', 'They\u2019ve seen better. They\u2019ve all said so.', 'panr', { fx: 'dust', s: 'breath' }],
    ['st_i2', 'Tonight, you\u2019re the entertainment.', 'One spotlight. One microphone. One very tough crowd.', 'push', { s: 'static' }],
    ['st_i3', 'Sound like a pig. A car engine. A siren.', 'Use your real voice. He\u2019s scoring every snort.', 'panl', { s: 'heart' }],
    ['st_i4', 'Impress him.', '<b>Or else.</b>', 'shake', { s: 'stinger' }]] },
  hunt: { name: 'The Hunt', who: 'Everyone', shots: [
    ['h_hall', 'The lights go out.', 'All of them. All at once.', 'push', { fx: 'flash', s: 'slam' }],
    ['w_exit', 'The front door is locked.', 'The keys are somewhere in the dark. So is everything else.', 'pushf', { fx: 'dust', s: 'knock' }],
    ['r_hall', 'They all have a weakness.', 'One sees movement. One follows light. One only listens.', 'still', { sp: ['sp_teacher', 'blink'], fx: 'dim', s: 'steps' }],
    ['w_closet', 'You can hide.', 'Not for long. The house breathes in there too.', 'push', { s: 'breath' }],
    ['room_hall', 'Your flashlight has one battery.', '<b>Move.</b>', 'still', { sp: ['sp_lash', 'rush'], fx: 'dim', s: 'stinger' }]] }
};
const MOVIE = { name: 'Don\u2019t Get Caught', who: 'The Movie', shots: [
  ['mv_house', 'It\u2019s raining. You\u2019re almost home.', 'You\u2019ve driven this road a thousand times. There was never a house on it.', 'push', { fx: 'rain flash', s: 'thunder' }],
  ['mv_house', 'Someone is standing in the road.', 'He\u2019s smiling.', 'still', { sp: ['sp_hush', 'rush'], fx: 'rain flash', s: 'crash' }],
  ['h_hall', 'You wake up inside.', 'The door locks behind you. Somewhere above, a chair scrapes. Then seven more.', 'pull', { fx: 'dust', s: 'slam' }],
  ['hush_back', 'Mr. Hush keeps the house.', 'He only kills what he sees.', 'pushf', { seq: [['hush_turn', 2000], ['hush_front', 2700]], s: 'creak' }],
  ['bride_far', 'The Hollow Bride keeps the silence.', 'She sewed her eyes shut. She can hear your heart.', 'push', { seq: [['bride_close', 3000]], fx: 'snow', s: 'box' }],
  ['teacher_f0', 'Miss Florence keeps you after class.', 'Five mistakes. That\u2019s all she can forgive.', 'pushf', { seq: [['teacher_f2', 2400], ['teacher_f4', 3700]], fx: 'flash', s: 'clock' }],
  ['r_nursery', 'Baby keeps you awake.', 'It was here before the house was.', 'still', { sp: ['bba_crawl_0', 'crawl'], fx: 'dim', s: 'giggle' }],
  ['bestie_face', 'Bestie keeps you close.', 'He has your number. He has everyone\u2019s number.', 'pushf', { seq: [['bestie_face_r3', 2600], ['bestie_face_r5', 3800]], fx: 'glitch', s: 'phone' }],
  ['be_idle', 'Big Eyelash keeps the music on.', 'Ask her why she never lets it stop.', 'beat', { seq: [['be_rage', 3000]], fx: 'cash', s: 'beat' }],
  ['thane_stage', 'And Thane keeps what he makes disappear.', 'Every one of them was a guest once.', 'pull', { sp: ['sp_thane', 'fade'], fx: 'orbs', s: 'static' }],
  ['mv_table2', 'They\u2019ve set a place for you.', 'One guest wins. The house is very, very old, and it is always hungry.', 'push', { fx: 'dust ember', s: 'heart' }],
  ['key_art', 'Don\u2019t get caught.', '<b>Chapter One is waiting, {n}.</b>', 'shake', { fx: 'flash', s: 'stinger' }]] };
const SHOT_MS = 6400, storyOf = id => STORIES[id] || STORIES.classic;
const CSND = {
  thunder: () => { Sfx.noise(2.2, 'lowpass', 160, 0.8); Sfx.noise(0.3, 'highpass', 900, 0.2); }, heart: () => [0, 0.9, 1.8, 2.6, 3.3, 3.9].forEach(d => { Sfx.thump(0.45, d); Sfx.thump(0.3, d + 0.16); }), steps: () => [0.6, 1.5, 2.4, 3.2, 3.8].forEach((d, i) => setTimeout(() => Sfx.step(0.2 + i * 0.08), d * 1000)),
  creak: () => { Sfx.creak(); setTimeout(() => Sfx.stinger(), 2700); }, stinger: () => { setTimeout(() => Sfx.stinger(), 900); }, breath: () => { Sfx.noise(1.4, 'bandpass', 640, 0.12, 1.2, 0.4); Sfx.noise(1.6, 'bandpass', 440, 0.12, 1.2, 2.2); }, static: () => Sfx.noise(1.6, 'highpass', 2600, 0.07), silence: () => Sfx.tone(7400, 3.5, 'sine', 0.01),
  box: () => Sfx.musicBox(), phone: () => [0, 0.2, 1.4, 1.6, 2.8, 3].forEach(d => Sfx.tone(1400, 0.14, 'sine', 0.09, null, d)), clock: () => [0, 1, 2, 3, 4, 5].forEach(d => Sfx.tone(d % 2 ? 1500 : 1900, 0.03, 'square', 0.06, null, d)), chalk: () => [0.5, 0.9, 1.3, 1.9, 2.3].forEach(d => Sfx.noise(0.12, 'bandpass', 3600, 0.12, 6, d)),
  giggle: () => Sfx.pan(0.7, () => [0.4, 0.52, 0.64, 0.76, 0.88].forEach(d => Sfx.tone(1250 + d * 300, 0.09, 'sine', 0.07, null, d))), knock: () => setTimeout(() => Sfx.knock(3, 0.6), 700), slam: () => setTimeout(() => { Sfx.slam(); shake(2); }, 500), crash: () => setTimeout(() => { Sfx.slam(); Sfx.noise(1.4, 'highpass', 2200, 0.5); Sfx.scream(); }, 1700),
  beat: () => [0, 0.66, 1.1, 1.76, 2.2, 2.86, 3.3, 3.96].forEach((d, i) => { Sfx.tone(130, 0.35, 'sine', 0.45, 38, d); Sfx.noise(0.05, 'highpass', 7000, 0.05, 1, d + 0.22); if (i % 2) Sfx.noise(0.16, 'bandpass', 1500, 0.2, 1, d); })
};
const cineParts = fx => { let h = ''; if (/ember|orbs|cash|snow/.test(fx)) { const k = fx.match(/ember|orbs|cash|snow/)[0]; h = every([...Array(18).keys()], () => `<i class="p-${k}" style="left:${rand(0, 100).toFixed(0)}%;--d:${rand(3, 7).toFixed(1)}s;--dl:-${rand(0, 6).toFixed(1)}s;--s:${rand(0.6, 1.5).toFixed(2)}"></i>`); } return h; };

function playCine(st, id, done, label) {
  const n = esc(Treesh.name()), fill = s => s.replace(/\{n\}/g, n); st.shots.forEach(s => { new Image().src = img(s[0]); const o = s[4] || {}; (o.seq || []).forEach(q => { new Image().src = img(q[0]); }); if (o.sp) new Image().src = img(o.sp[0]); });
  const el = document.createElement('div'); el.className = 'cine'; el.dataset.testid = 'story-cinematic'; el.dataset.story = id;
  el.innerHTML = `<div class="cn-stage" id="cn-stage"></div><i class="cn-grain"></i><i class="cn-bar t"></i><i class="cn-bar b"></i>
    <div class="cn-pips" ${byT('story-pips')}>${every(st.shots, (_, i) => `<i data-i="${i}"><b></b></i>`)}</div><button class="cn-skip" data-cn="skip" ${byT('story-skip-btn')}>Skip<i data-lucide="skip-forward"></i></button><div class="cn-cap" id="cn-cap" ${byT('story-caption')}></div>`;
  document.body.appendChild(el); icons(); Sfx.menuMusic(false); Sfx.drone(true); let i = -1, timer = 0, over = false, tms = []; const stage = $('#cn-stage', el), cap = $('#cn-cap', el);
  const end = () => { if (over) return; over = true; clearTimeout(timer); tms.forEach(clearTimeout); window.removeEventListener('keydown', key, true); el.classList.add('out'); if (!Run.active) Sfx.drone(false); Sfx.thump(0.4); setTimeout(() => { el.remove(); done && done(); }, 650); };
  const shot = k => {
    clearTimeout(timer); tms.forEach(clearTimeout); tms = []; if (k >= st.shots.length) return end(); i = k; const [src, title, line, cam, o = {}] = st.shots[k], last = k === st.shots.length - 1, fx = o.fx || '';
    $$('.cn-shot', stage).forEach(x => { x.classList.add('gone'); setTimeout(() => x.remove(), 1200); }); const sh = document.createElement('div'); sh.className = `cn-shot cam-${cam} ${fx.split(' ').filter(Boolean).map(f => 'fx-' + f).join(' ')}`; sh.style.setProperty('--img', `url(${img(src)})`); sh.dataset.testid = 'story-shot-' + k;
    sh.innerHTML = `<i class="cn-img blur"></i><i class="cn-img"></i>${o.sp ? `<img class="cn-sp a-${o.sp[1]}" src="${img(o.sp[0])}" alt="">` : ''}<div class="cn-fx">${cineParts(fx)}</div><i class="cn-vig"></i>`; stage.appendChild(sh); reFx(el, 'cut');
    (o.seq || []).forEach(([s, at]) => tms.push(setTimeout(() => { sh.style.setProperty('--img', `url(${img(s)})`); reFx(sh, 'swap'); Sfx.noise(0.08, 'highpass', 2400, 0.07); }, at))); if (o.sp && o.sp[0] === 'bba_crawl_0') { let f = 0; const c = setInterval(() => { const im = $('.cn-sp', sh); if (!im || !im.isConnected) return clearInterval(c); im.src = img('bba_crawl_' + (f ^= 1)); }, 170); }
    cap.innerHTML = `<small class="cn-kick">${esc(st.name)} &middot; ${esc(st.who)}</small><h2 class="cn-title" ${byT('story-title')} style="--ch:${title.length}">${fill(title)}</h2><p class="cn-line" ${byT('story-line')}>${fill(line)}</p>${last ? `<button class="btn btn-acc btn-xl cn-go" data-cn="done" ${byT('story-continue-btn')}><i data-lucide="skull"></i>${label || 'I understand'}</button>` : '<small class="cn-tap">tap to continue</small>'}`; icons();
    $$('.cn-pips i', el).forEach((p, j) => { p.className = j < k ? 'done' : j === k ? 'on' : ''; }); Sfx.thump(k ? 0.4 : 0.8); if (CSND[o.s]) CSND[o.s](); if (cam === 'shake') { shake(1); setTimeout(() => shake(2), 900); } if (!last) timer = setTimeout(() => shot(k + 1), SHOT_MS);
  };
  const next = () => { if (over) return; if (i === st.shots.length - 1) return end(); shot(i + 1); };
  function key(e) { if (over) return; if ([' ', 'Enter', 'ArrowRight'].includes(e.key)) { e.preventDefault(); e.stopPropagation(); if (!e.repeat) next(); } else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); end(); } }
  window.addEventListener('keydown', key, true); el.addEventListener('click', e => { e.stopPropagation(); const b = e.target.closest('[data-cn]'); Sfx.ctx(); if (b) return end(); next(); }); setTimeout(() => shot(0), 350);
}
const playStory = (id, done, fromMenu) => playCine(storyOf(id), id, done, fromMenu ? 'Back to stories' : 'I understand');

function renderStory() {
  const order = MODES.map(m => m.id), seen = S.seenStories || {};
  $('#scr-story').innerHTML = `${subTop('Killer Stories', 'campaign')}<div class="story-pick" ${byT('story-picker')}><p class="story-sub">Every killer in this house has a story. Pick one.</p><div class="story-grid">${every(order, (id, k) => { const st = storyOf(id); return `<button class="story-card" style="--img:url(${img(st.shots[0][0])});--i:${k}" data-act="story-play" data-id="${id}" ${byT('story-card-' + id)}><i class="sc-img"></i><span><small>${esc(st.who)}</small><b>${esc(st.name)}</b>${seen[id] ? '<em>Watched</em>' : '<em class="new">New</em>'}</span><i class="sc-play" data-lucide="play"></i></button>`; })}</div></div>`; icons();
}
function storyGate(mode, then) { S.seenStories = S.seenStories || {}; if (S.seenStories['v2_' + mode]) return then(); playStory(mode, () => { S.seenStories[mode] = S.seenStories['v2_' + mode] = true; save(); then(); }); }
