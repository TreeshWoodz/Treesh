/* used by the in-place editors: same reading, checking and saving as the M.A.D. window, without its screens */
const INE = {
  role: () => signedIn() ? state.auth.role : '', id: () => String(state.auth.artistId || ''),
  check: () => checkSession(),
  passcode: async p => setAuth(await authReq('POST', { passcode: p })),
  icon: async t => setAuth(await authReq('POST', { access_token: t }, '/icon-session')),
  upload: (f, kind) => cloudUpload(f, kind, () => {}),
  model: () => ({ sections: MODEL_SECTIONS, meas: MEAS }),
  idOf: (t, n) => { const x = (t === 'model' ? state.models : state.roster).find(a => normKey(a.name) === normKey(n)); return x ? String(x.id) : ''; },
  genres: GENRES, moods: MOODS, cats: BLOG_CATS,
  async load(type){ const need = { song:[loadRoster, loadCatalog, loadLyrics], album:[loadRoster, loadCatalog], lyrics:[loadCatalog, loadLyrics], artist:[loadRoster], model:[loadModels], post:[loadPosts], news:[loadWN] }[type]; for (const f of need) await f(); },
  posts: () => state.posts.map(p => ({ id:p.id, title:p.title, date:p.date })),
  get(type, ref){
    if (type === 'album') return { h:{ name:ref.name || '' }, v:{ name:ref.name || '', picks:[...(ref.picks || [])] } };
    if (type === 'song' && ref.new) return { h:null, v:{ artist:isIcon() ? myName() : ref.artist || '', genre:'', explicit:false } };
    if (type === 'song' || type === 'lyrics'){
      const L = state.catalog.songs, s = L.find(x => normKey(x.title) === normKey(ref.title) && normKey(x.artist) === normKey(ref.artist)) || (L.filter(x => normKey(x.title) === normKey(ref.title)).length === 1 && L.find(x => normKey(x.title) === normKey(ref.title))); if (!s) return null;
      if (type === 'lyrics'){ const b = findLyric(s); return { h:{ s, b }, v:{ text: b ? b.lines.map(l => l.text).join('\n') : '' } }; }
      return { h:s, v:{ title:s.title, artist:s.artist, featuring:splitNames(s.featuring).join(', '), genre:s.genre, mood:s.mood, date:s.date, album:s.album, writtenBy:s.writtenBy, producer:s.producer, mixer:s.mixer, videographer:s.videographer, cover:s.cover, mp3:s.mp3, video:s.video, bio:s.bio, label:s.label, release:s.release, explicit:!!s.explicit, exclusive:!!s.exclusive, treeshchoice:!!s.treeshchoice } };
    }
    if (type === 'artist'){ if (!ref.id) return { h:null, v:{ role:'Music Artist', bgPos:'center center' } }; const a = state.roster.find(x => String(x.id) === String(ref.id)); return a && state.rosterRaw[a.id] ? { h:a, v:{ name:a.name, role:a.role, location:a.location, state:a.state, birthday:a.birthday, photo:a.image, bg:a.bg === a.image ? '' : a.bg, bgPos:a.bgPos, bgPosMobile:a.bgPosMobile, bio:a.bio, cashapp:a.cashapp, bgZoom:rawAttrs(state.rosterRaw[a.id])['data-bg-zoom'] || '', bgZoomMobile:rawAttrs(state.rosterRaw[a.id])['data-bg-zoom-mobile'] || '' } } : null; }
    if (type === 'model'){ const m = ref.new ? null : state.models.find(x => String(x.id) === String(ref.id) && (!ref.name || normKey(x.name) === normKey(ref.name))) || state.models.find(x => normKey(x.name) === normKey(ref.name)); if (!m && !ref.new) return null; const v = { photos: m ? m.photos.map(p => ({ ...p })) : [], headshot: m ? m.headshot : '' }; MODEL_KEYS.forEach(k => { v[k] = m ? m[k] || '' : ''; }); MEAS.forEach(([k]) => { v['mm-' + k] = m && m.meas[k] != null ? showMeas(m.meas[k], 'in', k === 'height') : ''; }); return { h:m, v }; }
    if (type === 'post'){ const p = state.posts.find(x => x.id === ref.id); return p ? { h:p, v:{ title:p.title, subtitle:p.subtitle, author:p.author, category:p.category, tags:(p.tags || []).join(', '), hero:p.hero, md:p.md } } : ref.new ? { h:null, v:{ author:'Treesh', category:"What's New" } } : null; }
    if (type === 'news'){ const d = wnNorm(JSON.parse(state.wn.base)), q = d.popups[ref.id], p = q && q.mode !== 'code' ? q : WN_BUILTIN.popups[ref.id]; return p ? { h:{ id:ref.id, p }, v:{ title:p.title, sub:p.sub, items:(p.items || []).map(i => ({ ...i })) } } : null; }
  },
  remap(old, text){
    const T = text.split(/\r?\n/).map(x => x.replace(/\s+/g, ' ').trim()).filter(Boolean), n = old.length, m = T.length, D = Array.from({ length:n + 1 }, () => new Uint16Array(m + 1));
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) D[i][j] = old[i].text === T[j] ? D[i + 1][j + 1] + 1 : Math.max(D[i + 1][j], D[i][j + 1]);
    const out = T.map(x => ({ text:x, t:null, explain:'' })), pairs = []; let i = 0, j = 0;
    while (i < n && j < m) if (old[i].text === T[j]) pairs.push([i++, j++]); else if (D[i + 1][j] >= D[i][j + 1]) i++; else j++;
    let a = -1, b = -1; [...pairs, [n, m]].forEach(([x, y]) => { if (x - a === y - b) for (let k = 1; k < x - a; k++) Object.assign(out[b + k], { t:old[a + k].t, explain:old[a + k].explain }); if (x < n) Object.assign(out[y], { t:old[x].t, explain:old[x].explain }); a = x; b = y; });
    return out;
  },
  async save(type, h, v, step){
    if (state.busy) throw new Error('Something is still saving. Try again in a moment.');
    const keep = cfg.mode, need = (ok, m, k) => { if (!ok) throw Object.assign(new Error(m), { field:k }); }, put = o => commitFile({ body:'_Sent from the page on Treesh_', ...o }, step), rep = (raw, next) => t => replaceRaw(t, raw, next);
    cfg.mode = isAdmin() ? 'live' : 'pr'; state.busy = true;
    try {
      if (type === 'song'){
        const featured = splitNames(v.featuring), auto = (a, F) => [a, ...F].map(rosterByName).filter(Boolean).map(r => String(r.id)), was = h ? auto(h.artist, splitNames(h.featuring)) : [], ids = [...new Set([...auto(v.artist, featured), ...(h ? songIds(h) : []).filter(x => !was.includes(x))])];
        const f = { ...v, featured, ids, video:ytId(v.video) }, e = validate(f), k = Object.keys(e)[0]; need(!k, e[k], k);
        need(!isIcon() || ids.includes(INE.id()), `Keep ${myName()} as the main or featured artist, so the song stays on your page.`, 'artist');
        need(h || isUrl(f.mp3), 'Add the audio.', 'mp3'); need(h || isUrl(f.cover), 'Add cover art.', 'cover'); need(h || !state.catalog.songs.some(s => normKey(s.title) === normKey(f.title) && normKey(s.artist) === normKey(f.artist)), `${f.title} is already on Treesh.`, 'title');
        const words = (v.lyrics || '').split(/\r?\n/).map(x => x.trim()).filter(Boolean); if (!h && words.length) state.pendingAlso = [{ path:cfg.lyricsPath, message:`Add lyrics: ${f.title}`, apply: t => insertLyric(t, buildLyricBlock({ title:f.title, artist:f.artist }, words.map(x => ({ text:x, t:null, explain:'' })))) }];
        const L = h && findLyric(h); if (L && (f.title !== h.title || f.artist !== h.artist)) state.pendingAlso = [{ path:cfg.lyricsPath, message:`Rename lyrics: ${f.title}`, apply: t => { const ex = findLyricBlocks(t).find(b => b.raw === L.raw); return ex ? replaceRaw(t, ex.raw, buildLyricBlock({ title:f.title, artist:f.artist }, ex.lines, ex)) : t; } }];
        return await commitChange({ kind:h ? 'edit' : 'add', block:buildBlock(f, h), target:h, title:f.title, artist:[f.artist, ...featured].join(' x ') }, f, step);
      }
      if (type === 'album'){
        need(v.name, 'Name the album.', 'name'); const L = state.catalog.songs, find = x => L.find(s => normKey(s.title) === normKey(x.title) && normKey(s.artist) === normKey(x.artist)), want = v.picks.map(find); need(want.length && !want.includes(undefined), 'One of those songs was renamed or removed. Close this and try again.', 'picks'); need(want.length > 1, 'Pick at least two songs.', 'picks');
        const had = h.name ? L.filter(s => normKey(s.album) === normKey(h.name)) : [], may = s => !isIcon() || mine(s), plan = [...want.filter(s => s.album !== v.name).map(s => [s, v.name]), ...had.filter(s => !want.includes(s)).map(s => [s, ''])]; need(plan.length, 'Nothing has changed yet.'); need(plan.every(([s]) => may(s)), 'Some songs here belong to another artist, so only Treesh admins can change them.', 'picks');
        const edits = plan.map(([s, al]) => { const x = INE.get('song', { title:s.title, artist:s.artist }).v; return [s.raw, buildBlock({ ...x, album:al, featured:splitNames(s.featuring), ids:songIds(s), video:ytId(x.video) }, s)]; });
        return await put({ path:cfg.songsPath, message:`${h.name ? 'Update' : 'New'} album: ${v.name}`, branchKey:`album-${slug(v.name).slice(0, 40)}`, apply: t => edits.reduce((a, [o, n]) => replaceRaw(a, o, n), t) });
      }
      if (type === 'lyrics'){ const lines = INE.remap(h.b ? h.b.lines : [], v.text); need(lines.length, 'Add some lyrics first.', 'text'); return await put({ path:cfg.lyricsPath, message:`${h.b ? 'Update' : 'Add'} lyrics: ${h.s.title} — ${h.s.artist}`, branchKey:`lyrics-${slug(h.s.title).slice(0, 40)}`, apply: t => { const ex = h.b && findLyricBlocks(t).find(b => b.raw === h.b.raw); if (h.b && !ex) throw new Error('Someone changed these lyrics while you were editing. Copy your text, cancel, and open them again.'); const block = buildLyricBlock(h.s, lines, ex); return ex ? replaceRaw(t, ex.raw, block) : insertLyric(t, block); } }); }
      if (type === 'artist'){
        const a = { ...v, role:v.role || 'Music Artist', cashapp:(v.cashapp || '').replace(/^\$/, ''), bio:(v.bio || '').replace(/\r\n/g, '\n').trim(), bg:v.bg || '', bgPosMobile:v.bgPosMobile || '' }, o = rosterByName(a.name || ''); need(a.name, 'Add a name.', 'name'); need(!o || (h && o.id === h.id), `${a.name} already has a page.`, 'name'); need(isUrl(a.photo), 'Add a profile photo.', 'photo'); need(!a.bg || isUrl(a.bg), 'The banner needs a full https:// link.', 'bg');
        a.bgPos = await pctString(a.bgPos || 'center center', a.bg || a.photo, 'desktop'); if (a.bgPosMobile) a.bgPosMobile = await pctString(a.bgPosMobile, a.bg || a.photo, 'mobile');
        const raw = h && state.rosterRaw[h.id], zm = at => { const o = { ...at }; [['data-bg-zoom', v.bgZoom], ['data-bg-zoom-mobile', v.bgZoomMobile]].forEach(([k, z]) => { if (+z > 1) o[k] = z; else delete o[k]; }); return o; }; return await put({ path:cfg.iconsPath, message:`${h ? 'Update' : 'Add'} artist: ${a.name}`, branchKey:`artist-${h ? 'edit-' : ''}${slug(a.name).slice(0, 40)}`, apply: h ? rep(raw, buildArtistBlock({ ...a, id:h.id }, zm(rawAttrs(raw)))) : t => insertArtist(t, buildArtistBlock({ ...a, id:nextArtistId(parseRoster(t)) }, zm({}))) });
      }
      if (type === 'model'){
        const md = { id:h ? h.id : '', meas:{}, photos:v.photos.filter(p => isUrl(p.url)), headshot:v.headshot }; MODEL_KEYS.forEach(k => { md[k] = (v[k] || '').trim(); }); MEAS.forEach(([k, l]) => { const x = (v['mm-' + k] || '').trim(); if (!x) return; const n = h && h.meas[k] != null && x === showMeas(h.meas[k], 'in', k === 'height') ? h.meas[k] : parseMeas(x, 'in', k === 'height'); need(n != null && !isNaN(n), `Check ${l.toLowerCase()}.`, 'mm-' + k); md.meas[k] = n; });
        if (!md.photos.some(p => p.url === md.headshot)) md.headshot = (md.photos[0] || {}).url || ''; md.video = ytId(md.video); md.instagram = md.instagram.replace(/^@?/, md.instagram ? '@' : '');
        const o = state.models.find(x => normKey(x.name) === normKey(md.name)); need(md.name, 'Add a name.', 'name'); need(!o || (h && o.id === h.id), `${md.name} is already on the board.`, 'name'); need(md.meas.height != null, 'Add a height.', 'mm-height'); need(md.photos.length, 'Add at least one photo.', 'photos');
        const raw = h && state.modelsRaw[h.id]; return await put({ path:cfg.modelsPath, create:true, message:`${h ? 'Update' : 'Add'} model: ${md.name}`, branchKey:`model-${slug(md.name).slice(0, 40)}`, apply: t => { if (h) return replaceRaw(t, raw, buildModelBlock(md, rawAttrs(raw))); const B = findModelBlocks(t).sort((x, y) => t.indexOf(x.raw) - t.indexOf(y.raw)); md.id = String(Math.max(0, ...B.map(b => parseInt(b.id, 10) || 0)) + 1); const pos = B.length ? t.lastIndexOf('\n', t.indexOf(B[0].raw) - 1) + 1 : 0; return t.slice(0, pos) + buildModelBlock(md, null) + '\n\n' + t.slice(pos); } });
      }
      if (type === 'post'){ need(v.title, 'Give the post a title.', 'title'); need((v.md || '').trim(), 'Write something first.', 'md'); let id = h ? h.id : slug(v.title).slice(0, 60) || 'post', n = 2; const b0 = id; while (!h && state.posts.some(p => p.id === id)) id = `${b0}-${n++}`; const block = buildPostBlock({ ...v, id, date:h ? h.date : new Date().toISOString(), tags:(v.tags || '').split(',').map(x => x.trim().replace(/^#/, '')).filter(Boolean) }); return await put({ path:cfg.blogPath, create:true, message:`${h ? 'Update' : 'New'} blog post: ${v.title}`, branchKey:`post-${slug(v.title).slice(0, 40)}`, apply: t => h ? replaceRaw(t, h.raw, block) : insertPost(t, block) }); }
      if (type === 'news'){ need(v.title, 'Add a title.', 'title'); const items = v.items.filter(i => i.title); need(items.length, 'Add at least one item.', 'items'); return await put({ path:cfg.wnPath, create:true, message:`What’s New: ${v.title}`, branchKey:'whatsnew', apply: t => { const d = wnNorm(JSON.parse(t || '{}')), q = d.popups[h.id]; d.popups[h.id] = { ...h.p, ...(q || {}), mode:q && q.mode === 'locked' ? 'locked' : 'managed', enabled:true, title:v.title, sub:v.sub || '', items, v:Math.max(+h.p.v || 0, +(q || {}).v || 0) + (v.again ? 1 : 0) }; d.updated = new Date().toISOString(); d.publishedBy = state.auth.login || ''; return wnClean(d); } }); }
    } finally { cfg.mode = keep; state.busy = false; state.pendingAlso = null; }
  }
};
