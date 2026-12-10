const PERF_COLORS = ['#b779ff', '#ff7ac6', '#5ee6c4', '#ffc15e', '#6ab8ff', '#ff8a5c', '#a3e635'];
const perfOf = tx => { const m = String(tx).trim().match(/^\[[^\]:–—-]+(?::|\s[-–—]\s)\s*([^\]]+)\]$/); return m ? m[1].trim() : ''; };
const perfColor = n => { if (!n) return 'var(--purple)'; let h = 0; for (const c of normKey(n)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return PERF_COLORS[h % PERF_COLORS.length]; };
function renderLyrEditor(){
  const m = $('#lyr-main'), L = state.lyr; paintLyrSum();
  if (!L){ m.innerHTML = ''; const st = $('#studio'); st.classList.remove('in'); st.hidden = true; document.body.classList.remove('studio-open'); return; }
  lyrSyncSong(); const s = L.song, mine = state.playing === 'lyr', on = mine && !player.paused;
  const seg = (cls, attr, a, b, tid) => `<div class="seg ${cls}" data-mode="${b[3] ? 'live' : 'pr'}" data-testid="${tid}"><span class="ind"></span><button type="button" ${attr}="${a[0]}" class="${a[3] ? 'on' : ''}" data-testid="${a[4]}">${icon(a[1])}<span class="t">${a[2]}</span></button><button type="button" ${attr}="${b[0]}" class="${b[3] ? 'on' : ''}" data-testid="${b[4]}">${icon(b[1])}<span class="t">${b[2]}</span></button></div>`;
  const tabs = [['write', 'pencil-line', 'Write'], ['sync', 'timer', 'Sync'], ['preview', 'mic-vocal', 'Preview']];
  m.innerHTML = `<header class="st-head">
    <button class="icon-btn st-x" data-lact="close" title="Close studio" data-nolbl data-testid="lyric-studio-close-btn">${icon(L.compose ? 'chevron-down' : 'arrow-left')}</button>
    <div class="st-song"><small class="st-kick">Lyric Studio</small><b data-testid="lyrics-editor-title">${esc(s.title || 'Untitled song')}</b><small>${esc(s.h3 || s.artist || 'Add a title and artist first')}${L.orig ? ' · on Treesh' : ' · new lyrics'}<span class="st-dirty" ${L.dirty ? '' : 'hidden'}> · unsaved</span></small></div>
    <span class="lyr-stat" id="lyr-stat" title="Synced lines" data-testid="lyrics-sync-stat">${lyrCounts()}</span>
    <button class="icon-btn ${L.codeOpen ? 'on' : ''}" data-lact="codetoggle" title="Lyrics code" data-nolbl data-testid="lyrics-code-toggle">${icon('code-xml')}</button>
    ${L.compose ? `<button class="btn btn-primary btn-sm st-done" data-lact="close" data-testid="lyric-studio-done-btn">${icon('check')}Done</button>` : `<div class="st-pub">${seg('mode-seg', 'data-mode', ['pr', 'git-pull-request', 'Review', cfg.mode === 'pr', 'lyrics-mode-pr-btn'], ['live', 'zap', 'Go live', cfg.mode === 'live', 'lyrics-mode-live-btn'], 'lyrics-publish-mode-toggle')}<button class="btn btn-primary btn-sm" data-lact="save" id="lyr-save" data-testid="lyrics-save-btn">${icon('save')}<span id="lyr-save-label">${cfg.mode === 'live' ? 'Publish lyrics' : 'Open PR'}</span></button></div>`}
  </header>
  <nav class="st-tabs" data-testid="lyrics-mode-toggle"><span class="st-ind" style="--i:${Math.max(0, tabs.findIndex(t => t[0] === L.mode))}"></span>${tabs.map(([k, ic, t]) => `<button type="button" data-lmode="${k}" class="${L.mode === k ? 'on' : ''}" data-testid="lyrics-${k}-tab">${icon(ic)}<span>${t}</span></button>`).join('')}</nav>
  <div class="panel lyr-code-panel st-code ${L.codeOpen ? 'open' : ''}" id="lyr-code-panel" data-testid="lyrics-code-panel"><div class="panel-head">${icon('code-xml')}<b>Lyrics code</b><button type="button" class="btn btn-sm" data-lact="copy" style="margin-left:auto" data-testid="lyrics-copy-code-btn">${icon('copy')}Copy</button></div><pre class="code soft-scroll" id="lyr-code" data-testid="lyrics-generated-code"></pre></div>
  <div class="st-body soft-scroll" id="lyr-body"></div>
  <div class="st-dock" id="st-dock" hidden></div>
  <div class="st-transport" data-testid="lyrics-transport">
    <img class="st-cv" ${s.cover ? `src="${esc(s.cover)}"` : ''} alt="">
    <div class="st-tl"><input type="range" class="seek" id="lyr-seek" min="0" max="1000" value="${mine && player.duration ? Math.round(player.currentTime / player.duration * 1000) : 0}" aria-label="Seek" data-testid="lyrics-seek"><div class="st-times"><span id="lyr-time" data-testid="lyrics-current-time">${fmtTc(mine ? player.currentTime : 0)}</span><span id="lyr-dur">${fmtTime(mine ? player.duration : 0)}</span></div></div>
    <div class="st-ctl"><button class="icon-btn" data-lact="rew" title="Back 3 seconds" data-nolbl data-testid="lyrics-rewind-btn">${icon('rotate-ccw')}</button><button class="st-play ${on ? 'on' : ''}" id="lyr-play" data-lact="play" title="Play / pause" data-nolbl data-testid="lyrics-play-btn">${icon('play')}${icon('pause')}</button><button class="icon-btn" data-lact="fwd" title="Forward 3 seconds" data-nolbl data-testid="lyrics-forward-btn">${icon('rotate-cw')}</button></div>
  </div>`;
  renderLyrBody(); icons();
}
function paintLyrHead(){ const L = state.lyr; if (!L) return; const st = $('#lyr-stat'); if (st) st.textContent = lyrCounts(); const d = $('.st-dirty'); if (d) d.hidden = !L.dirty; }
function renderLyrBody(){
  const L = state.lyr, b = $('#lyr-body'), dock = $('#st-dock'); if (!b) return;
  b.dataset.mode = L.mode; dock.hidden = L.mode !== 'sync' || !L.lines.length; dock.innerHTML = '';
  if (L.mode === 'write'){
    b.innerHTML = `<div class="perf-chips" id="perf-chips" data-testid="lyrics-performer-chips"></div><textarea class="textarea lyr-text" id="lyr-text" placeholder="[Verse 1]&#10;First line…" data-testid="lyrics-textarea">${esc(L.lines.map(l => l.text).join('\n'))}</textarea>`;
    paintLyrBar(); paintPerfChips(); icons(); return refreshLyrCode();
  }
  if (!L.lines.length){ b.innerHTML = `<div class="empty" data-testid="lyrics-no-lines">${icon('pencil-line')}<b>No lines yet</b><span>Write the lyrics first, then come back to sync.</span><button type="button" class="btn btn-sm" data-lmode="write" data-testid="lyrics-go-write-btn">${icon('pencil-line')}Start writing</button></div>`; return icons(); }
  if (L.mode === 'preview') return renderKara();
  const ci = nextLine(L.cur); let perf = '';
  dock.innerHTML = `<div class="stamp-bar"><button class="icon-btn" data-lact="undo" title="Undo last stamp" data-nolbl data-testid="lyrics-undo-btn" ${L.undo.length ? '' : 'disabled'}>${icon('undo-2')}</button><button class="btn btn-primary st-set" data-lact="stamp" data-testid="lyrics-stamp-btn">${icon('stamp')}<span class="st-set-t"><b>Set time</b><small id="lyr-stamp-lbl" data-testid="lyrics-stamp-label">${esc(stampLabel())}</small></span></button><button class="icon-btn" data-lact="clearall" title="Clear all times" data-nolbl data-testid="lyrics-clear-all-btn">${icon('eraser')}</button></div>
  <div class="lyr-tune" id="lyr-tune" ${L.lines.some(l => l.t != null) ? '' : 'hidden'} data-testid="lyrics-fine-tune"><span id="lyr-tune-lbl" data-testid="lyrics-fine-tune-label">${esc(tuneLabel())}</span><button type="button" class="btn btn-sm" data-lact="nudge" data-d="-0.1" data-nolbl data-testid="lyrics-nudge-earlier-btn">−0.1s</button><button type="button" class="btn btn-sm" data-lact="nudge" data-d="0.1" data-nolbl data-testid="lyrics-nudge-later-btn">+0.1s</button><span class="sep">All</span><button type="button" class="btn btn-sm" data-lact="shift" data-d="-0.1" data-nolbl data-testid="lyrics-shift-earlier-btn">−0.1s</button><button type="button" class="btn btn-sm" data-lact="shift" data-d="0.1" data-nolbl data-testid="lyrics-shift-later-btn">+0.1s</button></div>`;
  b.innerHTML = `<p class="st-tip" data-testid="lyrics-sync-tip">${icon('info')}Play, then hit <b>Set time</b> (or Space) as each line starts. Hold a line to replay it. Tap <b>⋮</b> for more.</p>
  <ol class="lr-list" id="lr-list">${L.lines.map((l, i) => {
    if (isHdr(l.text)){ perf = perfOf(l.text); return `<li class="lr hdr" data-n="${i}" style="--pc:${perfColor(perf)}" data-testid="lyrics-line"><span class="tx" data-lact="pick" data-testid="lyrics-line-text">${esc(l.text.slice(1, -1))}</span>${perf ? `<em class="perf" data-testid="lyrics-performer-tag">${esc(perf)}</em>` : ''}<button class="icon-btn lr-more" data-lact="menu" title="Section options" data-nolbl data-testid="lyrics-line-menu-btn">${icon('more-vertical')}</button></li>`; }
    return `<li class="lr ${i === ci ? 'cur' : ''} ${perf ? 'has-perf' : ''}" data-n="${i}" style="--pc:${perfColor(perf)}" data-testid="lyrics-line"><input class="lt-in ${l.t != null ? 'set' : ''}" value="${fmtTc(l.t)}" placeholder="--:--.--" data-n="${i}" inputmode="decimal" aria-label="Time for line ${i + 1}" data-testid="lyrics-line-time"><span class="tx" data-lact="pick" data-testid="lyrics-line-text">${esc(l.text)}</span>${l.explain ? `<i class="ex-dot" title="Has an explanation"></i>` : ''}<button class="icon-btn lr-more" data-lact="menu" title="Line options" data-nolbl data-testid="lyrics-line-menu-btn">${icon('more-vertical')}</button>${L.open.has(i) ? `<input class="input ex" data-ex="${i}" value="${esc(l.explain)}" placeholder="What does this line mean?" data-testid="lyrics-explain-input">` : ''}</li>`;
  }).join('')}</ol>`;
  icons(); refreshLyrCode(); scrollCur();
}
function scrollCur(){ const row = $(`.lr[data-n="${nextLine(state.lyr.cur)}"]`), list = $('#lyr-body'); if (row && list && state.lyr.mode === 'sync') list.scrollTo({ top: Math.max(0, row.offsetTop - list.clientHeight / 2 + row.offsetHeight / 2), behavior: 'smooth' }); }
function songNames(){ const L = state.lyr, v = id => ($('#' + id) || {}).value || ''; const names = [L.compose ? v('f-artist') : L.song.artist, ...(L.compose ? (state.featured || []).map(x => typeof x === 'string' ? x : (x && x.name) || '') : splitNames(L.song.featuring))].join(',').split(/\s*(?:,|&|\+|\sx\s|feat\.?|ft\.?)\s*/i).map(x => x.trim()).filter(Boolean); return [...new Set(names)].slice(0, 8); }
function paintPerfChips(){
  const el = $('#perf-chips'); if (!el) return; const names = songNames();
  el.innerHTML = names.length ? `<span class="pc-lbl">${icon('mic-vocal')}Performer tag</span>${names.map(n => `<button type="button" class="pc-chip" data-perf="${esc(n)}" style="--pc:${perfColor(n)}" data-testid="lyrics-performer-chip">${esc(n)}</button>`).join('')}` : '';
  el.onclick = e => { const b = e.target.closest('[data-perf]'); if (!b) return; const ta = $('#lyr-text'), v = ta.value, at = ta.selectionStart, ls = v.lastIndexOf('\n', at - 1) + 1, le = v.indexOf('\n', at), line = v.slice(ls, le < 0 ? v.length : le);
    if (isHdr(line)){ ta.setSelectionRange(ls, le < 0 ? v.length : le); taInsert(ta, `[${line.slice(1, -1).split(':')[0].trim()}: ${b.dataset.perf}]`); }
    else lyrTool(ta, 'Verse'), (() => { const v2 = ta.value, p2 = ta.selectionStart, s2 = v2.lastIndexOf('[', p2), e2 = v2.indexOf(']', s2); if (s2 >= 0 && e2 > s2){ ta.setSelectionRange(s2, e2 + 1); taInsert(ta, `${v2.slice(s2, e2)}: ${b.dataset.perf}]`); } })();
    state.lyr.dirty = true; ta.dispatchEvent(new Event('input', { bubbles: true })); ta.focus(); };
}
function paintLyrSum(){
  const el = $('#lyr-sum'); if (!el) return;
  const L = state.lyr && state.lyr.compose ? state.lyr : null, lines = L ? L.lines : [], ly = lines.filter(l => !isHdr(l.text)), tot = ly.length, syn = ly.filter(l => l.t != null).length, secs = lines.length - tot;
  el.innerHTML = tot ? `<div class="ls-top"><b data-testid="lyrics-summary-count">${tot} line${tot === 1 ? '' : 's'} · ${secs} section${secs === 1 ? '' : 's'}</b><span class="lchip ${syn ? 'sync' : 'plain'}" data-testid="lyrics-summary-status">${syn === tot ? 'Synced' : syn ? `${syn}/${tot} synced` : 'Not synced'}</span></div><div class="ls-bar"><i style="width:${Math.round(syn / tot * 100)}%"></i></div><p class="ls-peek">${ly.slice(0, 3).map(l => esc(l.text)).join('<br>')}</p>` : `<p class="ls-empty" data-testid="lyrics-summary-empty">${icon('feather')}No lyrics yet. Write them in the studio, then tap along with the track to sync every line.</p>`;
  const lb = $('#open-studio-label'); if (lb) lb.textContent = !tot ? 'Write lyrics' : syn < tot ? 'Open Lyric Studio to sync' : 'Open Lyric Studio';
  icons();
}
function openStudio(){
  if (!state.lyr) composeLyrics(state.editing || null);
  const st = $('#studio'); st.hidden = false; document.body.classList.add('studio-open');
  renderLyrEditor(); requestAnimationFrame(() => st.classList.add('in'));
}
async function closeStudio(){
  const st = $('#studio'), L = state.lyr; if (st.hidden) return;
  if (L && !L.compose && L.dirty && !(await confirmModal({ title:'Discard unsaved lyrics?', ico:'alert-triangle', body:'<p>Your changes haven’t been saved.</p>', ok:'Discard', testid:'lyrics-discard-modal' }))) return;
  if (L && L.mode === 'write') syncFromText();
  closeLineMenu(); if (state.playing === 'lyr' && !player.paused) player.pause();
  st.classList.remove('in'); document.body.classList.remove('studio-open');
  setTimeout(() => { if (!st.classList.contains('in')) st.hidden = true; }, 320);
  if (L && !L.compose){ stopAudio(); state.lyr = null; renderLyrics(); }
  paintLyrSum(); if (typeof paintTools === 'function') paintTools();
}
function lineMenu(btn){
  closeLineMenu();
  const L = state.lyr, n = +btn.closest('.lr').dataset.n, l = L.lines[n], h = isHdr(l.text), r = btn.getBoundingClientRect();
  const items = h ? [['edit', 'pencil', 'Rename section'], ['toline', 'align-left', 'Turn into a line'], ['insert', 'plus', 'Insert line below'], ['delete', 'trash-2', 'Delete section', 1]]
    : [['settime', 'stamp', 'Set time to now'], ['earlier', 'chevrons-left', '0.1s earlier'], ['later', 'chevrons-right', '0.1s later'], ['replay', 'repeat', 'Replay this line'], ['clear', 'x', 'Clear time'], ['edit', 'pencil', 'Edit text'], ['explain', 'message-square-quote', 'Explain this line'], ['tosec', 'heading', 'Turn into a section'], ['insert', 'plus', 'Insert line below'], ['delete', 'trash-2', 'Delete line', 1]];
  const el = document.createElement('div'); el.className = 'lr-menu'; el.id = 'lr-menu'; el.setAttribute('data-testid', 'lyrics-line-menu');
  el.innerHTML = items.map(([k, ic, t, d]) => `<button type="button" data-lm="${k}" class="${d ? 'danger' : ''}" ${k === 'clear' && l.t == null ? 'disabled' : ''} data-testid="lyrics-menu-${k}">${icon(ic)}${t}</button>`).join('');
  document.body.appendChild(el); icons();
  const w = el.offsetWidth, hh = el.offsetHeight;
  el.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.right - w)) + 'px';
  el.style.top = (r.bottom + hh + 10 > innerHeight ? Math.max(8, r.top - hh - 6) : r.bottom + 6) + 'px';
  el.addEventListener('click', e => { const b = e.target.closest('[data-lm]'); if (!b || b.disabled) return; closeLineMenu(); lineOp(b.dataset.lm, n); });
}
function closeLineMenu(){ const m = $('#lr-menu'); if (m) m.remove(); }
function lineOp(k, n){
  const L = state.lyr, l = L.lines[n]; if (!l) return;
  const dirty = () => { L.dirty = true; renderLyrBody(); paintLyrHead(); };
  const restructure = () => { L.undo = []; L.open = new Set(); L.last = null; };
  if (k === 'settime'){ if (state.playing !== 'lyr') return toast('Play the track first, then set the time.', 'info', 2000); L.undo.push({ i:n, prev:l.t, cur:L.cur, last:L.last }); l.t = Math.round(player.currentTime * 100) / 100; L.last = n; return dirty(); }
  if (k === 'earlier' || k === 'later'){ if (l.t == null) return toast('Set a time for this line first.', 'info', 2000); l.t = Math.max(0, Math.round((l.t + (k === 'later' ? 0.1 : -0.1)) * 100) / 100); L.last = n; return dirty(); }
  if (k === 'replay') return replayLine(n);
  if (k === 'clear'){ l.t = null; return dirty(); }
  if (k === 'explain'){ L.open.has(n) ? L.open.delete(n) : L.open.add(n); renderLyrBody(); const x = $(`[data-ex="${n}"]`); if (x) x.focus(); return; }
  if (k === 'tosec'){ l.text = `[${l.text.replace(/^\[|\]$/g, '')}]`; l.t = null; return dirty(); }
  if (k === 'toline'){ l.text = l.text.slice(1, -1).trim() || 'New line'; return dirty(); }
  if (k === 'insert'){ L.lines.splice(n + 1, 0, { text:'New line', t:null, explain:'' }); restructure(); if (L.cur > n) L.cur++; dirty(); return editLine(n + 1); }
  if (k === 'delete'){ L.lines.splice(n, 1); restructure(); if (L.cur > n) L.cur--; return dirty(); }
  if (k === 'edit') return editLine(n);
}
function editLine(n){
  const L = state.lyr, row = $(`.lr[data-n="${n}"]`), tx = row && $('.tx', row); if (!tx) return;
  const h = isHdr(L.lines[n].text), inp = document.createElement('input');
  inp.className = 'input lr-edit'; inp.value = h ? L.lines[n].text.slice(1, -1) : L.lines[n].text; inp.setAttribute('data-testid', 'lyrics-line-edit-input');
  tx.replaceWith(inp); inp.focus(); inp.select();
  let done = false;
  const commit = ok => { if (done) return; done = true; const v = inp.value.replace(/\s+/g, ' ').trim(); if (ok && v){ L.lines[n].text = h ? `[${v.replace(/^\[|\]$/g, '')}]` : v; L.dirty = true; } renderLyrBody(); paintLyrHead(); };
  inp.addEventListener('keydown', e => { if (e.key === 'Enter'){ e.preventDefault(); commit(true); } if (e.key === 'Escape'){ e.stopPropagation(); commit(false); } });
  inp.addEventListener('blur', () => commit(true));
}
function renderKara(){
  const L = state.lyr, b = $('#lyr-body'); let perf = '';
  const timed = L.lines.some(l => l.t != null);
  b.innerHTML = `<div class="kara" id="kara" data-testid="karaoke-preview"><div class="k-badge" id="k-badge" hidden data-testid="karaoke-performer"></div>${timed ? '' : `<p class="k-hint" data-testid="karaoke-hint">${icon('timer')}Sync the lines first. Then they light up here as the song plays, the way Treesh shows them.</p>`}<div class="k-pad"></div>${L.lines.map((l, i) => {
    if (isHdr(l.text)){ perf = perfOf(l.text); return `<div class="k-sec" style="--pc:${perfColor(perf)}">${esc(l.text.slice(1, -1))}</div>`; }
    return `<p class="k-line ${l.t != null ? 'timed' : ''}" data-n="${i}" data-perf="${esc(perf)}" style="--pc:${perfColor(perf)}" data-testid="karaoke-line"><span>${esc(l.text)}</span></p>`;
  }).join('')}<div class="k-pad"></div></div>`;
  icons(); state.karaLive = -2; karaPaint(); if (state.playing === 'lyr' && !player.paused) karaLoop();
}
function karaPaint(){
  const L = state.lyr, k = $('#kara'); if (!L || !k || L.mode !== 'preview') return;
  const ct = state.playing === 'lyr' ? player.currentTime : 0, ls = L.lines;
  let live = -1; ls.forEach((l, i) => { if (!isHdr(l.text) && l.t != null && l.t <= ct && (live < 0 || l.t >= ls[live].t)) live = i; });
  const lt = live >= 0 ? ls[live].t : 0, nx = live >= 0 ? ls.find(x => !isHdr(x.text) && x.t != null && x.t > lt) : null;
  const p = live < 0 ? 0 : Math.max(0, Math.min(1, (ct - lt) / Math.max(0.4, ((nx ? nx.t : lt + 4) - lt) * 0.92)));
  if (live !== state.karaLive){
    state.karaLive = live;
    $$('.k-line', k).forEach(el => { const n = +el.dataset.n, t = ls[n].t; el.classList.toggle('live', n === live); el.classList.toggle('past', live >= 0 && t != null && t < lt); el.classList.toggle('next', !!nx && n === ls.indexOf(nx)); });
    const el = $(`.k-line[data-n="${live}"]`, k), body = $('#lyr-body');
    if (el && body) body.scrollTo({ top: el.offsetTop - body.clientHeight / 2 + el.offsetHeight / 2, behavior: 'smooth' });
    const bd = $('#k-badge'), who = el ? el.dataset.perf : '';
    if (bd){ bd.hidden = !who; if (who){ bd.textContent = who; bd.style.setProperty('--pc', perfColor(who)); bd.classList.remove('pop'); void bd.offsetWidth; bd.classList.add('pop'); } }
  }
  const el = live >= 0 && $(`.k-line[data-n="${live}"]`, k); if (el) el.style.setProperty('--p', p.toFixed(3));
}
function karaLoop(){ if (state.karaRaf) return; const tick = () => { state.karaRaf = 0; if (!state.lyr || state.lyr.mode !== 'preview' || player.paused || state.playing !== 'lyr') return; karaPaint(); state.karaRaf = requestAnimationFrame(tick); }; state.karaRaf = requestAnimationFrame(tick); }
function karaSeek(n){
  const L = state.lyr, l = L.lines[n]; if (!l || l.t == null) return toast('This line isn’t synced yet.', 'info', 1800);
  const go = () => { player.currentTime = Math.max(0, l.t - 0.3); state.karaLive = -2; karaPaint(); };
  if (state.playing !== 'lyr'){ lyrSyncSong(); if (!L.song.mp3) return toast('Add an audio link first.', 'bad'); playSrc(L.song.mp3, 'lyr'); setTimeout(go, 150); } else { go(); if (player.paused) player.play().catch(() => {}); }
}
