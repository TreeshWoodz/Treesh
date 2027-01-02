import os
import re, json, shutil, sys
P='/app/single_html/index.html'; M='/app/memory/'
DRY='--dry' in sys.argv
s=open(M+'index.before_p9.html',encoding='utf-8').read()
errs=[]
def rep(old,new,cnt=1,tag=''):
    global s
    n=s.count(old)
    if n!=cnt: errs.append(f'[{tag}] expected {cnt} got {n}: {old[:90]!r}'); return
    s=s.replace(old,new)
def rrep(pat,new,cnt=1,tag=''):
    global s
    n=len(re.findall(pat,s))
    if n!=cnt: errs.append(f'[{tag}] regex expected {cnt} got {n}'); return
    s=re.sub(pat,lambda m:new,s)

# ---- icons: built in, CDN only as a lazy fallback
rrep(r'<script src="https://unpkg\.com/lucide@latest/dist/umd/lucide\.js"[^>]*></script>\n','',1,'lucidetag')
ICONLINE="const icons = () => { try { if (window.lucide) lucide.createIcons(); } catch(e){} try { if (typeof pmEnhance==='function') pmEnhance(); } catch(e){} };\n"
ico=open(M+'p9_icons.js',encoding='utf-8').read().replace('__ICO__',open(M+'p9_icons_data.json',encoding='utf-8').read())
rep(ICONLINE,"const icons = () => { try { icoRender(); } catch(e){} try { if (typeof pmEnhance==='function') pmEnhance(); } catch(e){} };\n"+ico,1,'icons')
rep("if(window.lucide && document.querySelector('i[data-lucide]')) icons();","if(document.querySelector('i[data-lucide]')) icons();",1,'schedicons')
rep("\n  lucide.createIcons();\n","\n  icons();\n",1,'lucidecall')

# ---- sharp logo + new avatars
TUMBLR="https://64.media.tumblr.com/c3a9171b66dff3f4d1b204629d553f62/f0962fce333cd090-3d/s250x400/9cc28d33e0d7075a9d5122424756269c6a0e617c.png"
rep('const LOGO="'+TUMBLR+'";','const LOGO=TREESH_LOGO;',1,'logo1')
rep('src="'+TUMBLR+'"','src="${TREESH_LOGO}"',2,'logo2')
rrep(r'const PRESETS=\["https://static\.tumblr\.com/9leohrr/04Hspf8x9/icon-crazy\.png"[^\]]*\];','const PRESETS=OB_AVATARS;',1,'presets')

# ---- hero upload + backup buttons
rep('<i data-lucide="shuffle" style="width:16px;height:16px"></i> Shuffle all</button></div></div></section>',
    '<i data-lucide="shuffle" style="width:16px;height:16px"></i> Shuffle all</button><button data-act="add-music-open" data-testid="hero-upload-music" class="p9-hero-up press"><i data-lucide="upload" style="width:16px;height:16px"></i> Upload music</button></div></div></section>',1,'heroup')
rep('<button data-act="lyrics-export" data-testid="lyrics-export-button" class="press inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 text-sm font-semibold transition-colors hover:bg-white/10">',
    '<button data-act="lyrics-export" data-testid="lyrics-export-button" class="press p9-btn">',1,'lyexp')
rep('<label class="press inline-flex h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 text-sm font-semibold transition-colors hover:bg-white/10"><i data-lucide="upload" style="width:16px;height:16px"></i>Import backup',
    '<label data-testid="lyrics-import-button" class="press p9-btn is-ghost"><i data-lucide="upload" style="width:16px;height:16px"></i>Import backup',1,'lyimp')
rep('<button data-act="export-all-data" data-testid="export-all-data" class="press inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[color:var(--treesh-purple)] py-2.5 text-sm font-semibold text-white glow-purple">',
    '<button data-act="export-all-data" data-testid="export-all-data" class="press p9-btn">',1,'trexp')
rep('<label class="press inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 py-2.5 text-sm font-semibold text-white/80 transition-colors hover:bg-white/10"><i data-lucide="upload" style="width:15px;height:15px"></i>Import backup',
    '<label data-testid="transfer-import-button" class="press p9-btn is-ghost"><i data-lucide="upload" style="width:15px;height:15px"></i>Import backup',1,'trimp')

# ---- legal pages in the window viewer
for tid,key,ic,label in [('link-privacy','legal-privacy','shield-check','Privacy Policy'),('link-terms','legal-terms','scroll-text','Terms of Use')]:
    rep(f'<a href="https://treesh.app" target="_blank" rel="noopener" data-testid="{tid}" class="press flex items-center justify-between gap-3 px-4 py-3.5 transition-colors hover:bg-white/5"><span class="flex items-center gap-3 text-sm font-semibold"><i data-lucide="{ic}" class="text-white/60" style="width:17px;height:17px"></i>{label}</span><i data-lucide="external-link" class="text-white/40" style="width:16px;height:16px"></i></a>',
        f'<button type="button" data-act="legal-open" data-val="{key}" data-testid="{tid}" class="press flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors hover:bg-white/5"><span class="flex items-center gap-3 text-sm font-semibold"><i data-lucide="{ic}" class="text-white/60" style="width:17px;height:17px"></i>{label}</span><i data-lucide="chevron-right" class="text-white/40" style="width:16px;height:16px"></i></button>',1,'legal-'+key)

# ---- zodiac badge opens the hub, stars card, top artist
rep('<span class="inline-flex items-center gap-1 rounded-full border border-[color:var(--treesh-gold)]/40 bg-[color:var(--treesh-gold)]/10 px-2.5 py-1 text-xs font-semibold text-[color:var(--treesh-gold)]" data-testid="settings-profile-zodiac"><i data-lucide="sparkle" style="width:12px;height:12px"></i>${esc(z)}</span>',
    '<button type="button" data-act="zh-open" title="Open your stars" class="press inline-flex items-center gap-1 rounded-full border border-[color:var(--treesh-gold)]/40 bg-[color:var(--treesh-gold)]/10 px-2.5 py-1 text-xs font-semibold text-[color:var(--treesh-gold)]" data-testid="settings-profile-zodiac"><i data-lucide="${ZH_IC[ZH_SIGNS.findIndex(x=>x[1]===z)]||\'sparkle\'}" style="width:12px;height:12px"></i>${esc(z)}<i data-lucide="chevron-right" style="width:12px;height:12px;opacity:.6"></i></button>',1,'zbadge')
rep("S.topCount+' play'+(S.topCount!==1?'s':'')):''}</div>`:''}","S.topCount+' play'+(S.topCount!==1?'s':'')):''}</div>`:''}${zhProfileCard(z)}",1,'zcard')
rep("topArtist:ta?(ta.indexOf('n:')===0?{name:ta.slice(2)}:ARTIST_BY_ID[ta]||null):null","topArtist:ta?pfTopArtist(ta):null",1,'pfta')
rep("ta?topCard('Top artist','profile-top-artist',ta.id?`data-act=\"artist-open\" data-id=\"${ta.id}\"`:'',`<span class=\"h-12 w-12 shrink-0 overflow-hidden rounded-full border border-white/15 bg-white/5\">${ta.image?img(ta.image,'h-full w-full object-cover'):''}</span>`",
    "ta?topCard('Top artist','profile-top-artist',ta.id?`data-act=\"artist-open\" data-id=\"${ta.id}\"`:`data-act=\"p9-search\" data-val=\"${esc(ta.name||'')}\"`,`<span class=\"grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-full border border-white/15 bg-white/5\" data-testid=\"profile-top-artist-img\">${ta.image?img(ta.image,'h-full w-full object-cover'):'<i data-lucide=\"mic-vocal\" style=\"width:18px;height:18px\"></i>'}</span>`",1,'pftacard')

# ---- bold / italic lyric markup survives into the player
rep("items.push({type:'line', t:(typeof l.t==='number'?l.t:null), text:l.text, explain:","items.push({type:'line', t:(typeof l.t==='number'?l.t:null), text:lyMd(l)?l.md:l.text, explain:",1,'lyback')

# ---- swipe down: voice + stars sheets too
rep("const HEAD='.pm-grab,.pf-grab,.pm-head,.pm-song,.st-head,.te-head,.te-tabs,.mk-sheet-head,.mk-sheet-grab,.um-head-top,[data-sheet-drag]';",
    "const HEAD='.pm-grab,.pf-grab,.pm-head,.pm-song,.st-head,.te-head,.te-tabs,.mk-sheet-head,.mk-sheet-grab,.um-head-top,.vx-grab,.vx-head,.zh-grab,[data-sheet-drag]';",1,'swhead')
rep("const p=t.closest('.pm-panel,#profile-panel,.mk-sheet,.um-panel'); if(!p) return;","const p=t.closest('.pm-panel,#profile-panel,.mk-sheet,.um-panel,[data-voice-panel],.zh-sheet'); if(!p||p.classList.contains('umm-p')) return;",1,'swpanel')
rep("function sheetClose(p){ if(p.id==='profile-panel'){ closeProfile(true); return; }",
    "function sheetClose(p){ if(p.id==='profile-panel'){ closeProfile(true); return; } if(p.classList.contains('zh-sheet')){ zhClose(); return; } if(p.hasAttribute('data-voice-panel')){ const b=document.querySelector('#voice-ov [data-act=\"voice-cancel\"]'); if(b) b.click(); return; }",1,'swclose')

# ---- swipe down: tablets via the handle, no entrance replay, reorder handles left alone
rep("S=null; if(window.innerWidth>=1024||e.touches.length!==1) return;","S=null; if(e.touches.length!==1) return;",1,'swgate')
rep("if(!head&&t.closest('input,textarea,select,[contenteditable=\"true\"],canvas,.st-frame,[data-no-swipe]')) return;","if(window.innerWidth>=1024&&!head) return; if(!head&&t.closest('input,textarea,select,[contenteditable=\"true\"],canvas,.st-frame,[data-no-swipe],[data-rhandle]')) return;",1,'swexcl')
rep("S.on=true; S.y0=tc.clientY; S.t0=performance.now(); S.p.classList.add('pm-dragging');","S.on=true; S.y0=tc.clientY; S.t0=performance.now(); S.p.classList.remove('panel-in'); S.p.classList.add('pm-dragging');",1,'swreplay')

# ---- Magic Markup: phone widths, hints
rep("${cfg.tint?' mk-tinted':''}${hid?' mk-is-hidden':''}","${cfg.tint?' mk-tinted':''}${cfg.mw?' mk-mw-'+cfg.mw:''}${hid?' mk-is-hidden':''}",1,'mkmw')
rep("const w=cfg.w||((blk.className.match(/mk-w-(\\w+)/)||[])[1])||'full'; const inner=blk.querySelector(':scope > .mk-inner'); const curH=",
    "const w=window.innerWidth<640?(cfg.mw||'full'):(cfg.w||((blk.className.match(/mk-w-(\\w+)/)||[])[1])||'full'); const inner=blk.querySelector(':scope > .mk-inner'); const curH=",1,'mksheetw')
rep('<p class="mk-hint sm:hidden">Phones show every section full width.</p>','<p class="mk-hint sm:hidden">Your phone layout is saved on its own, bigger screens keep theirs.</p>',1,'mkhint')
rep("    case 'mk-w': mkCfgSet({w:val}); break;","    case 'mk-w': mkCfgSet(window.innerWidth<640?{mw:val==='full'?'':val}:{w:val}); break;",1,'mkwact')
rep("Drag, resize and restyle anything. Tap Done when finished.'","Hold any section to move it. Drag the purple corner dot to resize.'",1,'mktoast')

# ---- playlists: stacked covers
rrep(r"\$\{cover\?img\(cover\.coverArt,'h-full w-full object-cover transition-transform duration-500 group-hover:scale-105'\):`<div class=\"grid h-full w-full place-items-center bg-\[color:var\(--treesh-purple\)\]/15 text-\[color:var\(--treesh-purple\)\]\"><i data-lucide=\"list-music\" style=\"width:3\dpx;height:3\dpx\"></i></div>`\}","${plCardArt(pl)}",2,'plcard')
rrep(r"<span class=\"h-10 w-10 shrink-0 overflow-hidden rounded-lg[^\"]*\">\$\{cover\?img\(cover\.coverArt,'h-full w-full object-cover'\):`<span class=\"grid h-full w-full place-items-center text-\[color:var\(--treesh-purple\)\]\"><i data-lucide=\"list-music\" style=\"width:16px;height:16px\"></i></span>`\}</span>","<span class=\"block h-10 w-10 shrink-0\">${plStackHtml(pl,'pls-sm')}</span>",2,'plrow')
rep('<div class="grid h-14 w-14 shrink-0 place-items-center rounded-xl border border-white/10 bg-[color:var(--treesh-purple)]/15 text-[color:var(--treesh-purple)]"><i data-lucide="list-music" style="width:22px;height:22px"></i></div>','<span class="block h-14 w-14 shrink-0">${plStackHtml(pl,\'pls-sm\')}</span>',1,'pllist')
rrep(r"<span class=\"grid h-8 w-8 shrink-0 place-items-center overflow-hidden rounded-md \$\{cover\?'':'bg-\[color:var\(--treesh-purple\)\]/15 text-\[color:var\(--treesh-purple\)\]'\}\">\$\{cover\?img\(cover\.coverArt,'h-full w-full object-cover'\):'[^']*'\}</span>","<span class=\"block h-9 w-9 shrink-0\">${plStackHtml(pl,'pls-xs')}</span>",1,'plside')
rep('<div class="grid h-24 w-24 shrink-0 place-items-center rounded-2xl border border-white/10 bg-[color:var(--treesh-purple)]/15 text-[color:var(--treesh-purple)]"><i data-lucide="list-music" style="width:40px;height:40px"></i></div>','<div class="h-28 w-28 shrink-0" data-testid="playlist-detail-cover">${plStackHtml(pl,\'pls-hero\')}</div>',1,'plhero')

# ---- P9g: Treesh accounts (Supabase)
SBCFG=open(M+'p9g_config.js',encoding='utf-8').read()
rep('<script src="https://cdn.tailwindcss.com"></script>\n','<script src="https://cdn.tailwindcss.com"></script>\n<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>\n<script>\n'+SBCFG+'</script>\n',1,'sbcdn')
rep('   ${glThemesHtml(tab)}\n   ${npSettingsHtml(tab)}','   ${sbAccountCardHtml(tab)}\n   ${glThemesHtml(tab)}\n   ${npSettingsHtml(tab)}',1,'sbcard')
rep('      </div>\n    </footer>\n  </div>`;\n  obMount(shell);','      </div>\n      ${sbObRow()}\n    </footer>\n  </div>`;\n  obMount(shell);',1,'sbob')
rep('if(n||b) state._pfDraft={nick:n?n.value:null, bio:b?b.value:null, bday:d?d.value:null}; }',"const u=document.getElementById('set-uname'); if(n||b) state._pfDraft={nick:n?n.value:null, bio:b?b.value:null, bday:d?d.value:null, uname:u?u.value:null}; }",1,'sbdraft')
rep("const bio=dr.bio!=null?dr.bio:(p.bio||'');","const bio=dr.bio!=null?dr.bio:(p.bio||''); const uname=(dr.uname!=null?dr.uname:p.username)||'';",1,'sbuname')
rep('maxlength="40" class="h-11 w-full rounded-2xl border border-white/15 bg-white/5 px-4 text-sm outline-none focus:border-[color:var(--treesh-purple)]"></div>','maxlength="40" class="h-11 w-full rounded-2xl border border-white/15 bg-white/5 px-4 text-sm outline-none focus:border-[color:var(--treesh-purple)]"></div>${sbUnameField(uname)}',1,'sbufield')
rep('data-testid="settings-profile-name">${esc(shown)}</h1>','data-testid="settings-profile-name">${esc(shown)}</h1>${p.username?`<p class="pf-uname" data-testid="settings-profile-username">@${esc(p.username)}</p>`:\'\'}',1,'sbushow')
rep('case "save-profile": { const nick=$("#set-nick").value.trim()||"Friend";','case "save-profile": { const _un=sbUname(($("#set-uname")||{}).value, state.profile&&state.profile.username); if(_un===false) break; const nick=$("#set-nick").value.trim()||"Friend";',1,'sbsave1')
rep('bio:((($("#set-bio")||{}).value)||"").trim().slice(0,160)}); state._pfDraft=null;','bio:((($("#set-bio")||{}).value)||"").trim().slice(0,160),username:_un}); state._pfDraft=null;',1,'sbsave2')
rep('state.settingsEditProfile=false; toast("Profile saved"); renderShell(); renderView(); renderSidebarLibrary(); if(state.profileOpen) renderProfile(); break; }','state.settingsEditProfile=false; toast("Profile saved",sbUser()?"Syncing to your Treesh account":""); renderShell(); renderView(); renderSidebarLibrary(); if(state.profileOpen) renderProfile(); sbQueuePush(); break; }',1,'sbsave3')
rep('LS.set("treesh_profile",state.profile); if(onboard.bday){','LS.set("treesh_profile",state.profile); sbQueuePush(); if(onboard.bday){',1,'sbobfin')

rep('if(!state.profile){ onboard={step:0,nick:"",bday:"",avatar:""}; setTimeout(renderOnboarding,400); }','if(!state.profile){ onboard={step:0,nick:"",bday:"",avatar:""}; setTimeout(()=>{ if(!state.profile) renderOnboarding(); },400); }',1,'sbobboot')
rep('No signup, everything stays on this device.','No signup needed, everything stays on this device.',1,'sbobcopy')
rep('Everything in Treesh is saved only on this device.','Everything in Treesh is saved on this device. Signed in? Your profile also syncs to your account.',1,'sbstorecopy')

# ---- P9h: welcome screen = Create account / Sign in / guest
rep("swap('[data-testid=\"onboarding-progress\"]'); const foot=swap('.obx-foot');","swap('[data-testid=\"onboarding-progress\"]'); const foot=swap('.obx-foot'); { const x=root.querySelector('[data-testid=\"onboarding-account-row\"]'), y=nw.querySelector('[data-testid=\"onboarding-account-row\"]'), f=root.querySelector('[data-testid=\"onboarding-footer\"]'); if(x&&y) x.replaceWith(y); else if(x) x.remove(); else if(y&&f) f.appendChild(y); }",1,'obrowswap')
rep('        ${onboard.step<4?`<button data-act="ob-next" data-testid="onboarding-next"','        ${(intro&&!sbUser()&&!state.profile)?sbWelcomeCta():onboard.step<4?`<button data-act="ob-next" data-testid="onboarding-next"',1,'obwelcome')
# ---- P9h: Magic Markup "Select" (element edits) button
rep("tb('layers','layers','Layers','mk-layers-button')","tb('layers','layers','Layers','mk-layers-button')+mkdTbBtn()",1,'mkdtb')
# ---- P9h: sheets close on a quick flick (recent velocity, lower bar)
rep("const d=Math.max(0,tc.clientY-S.y0); S.dy=d; S.p.style.transform=","const d=Math.max(0,tc.clientY-S.y0); S.dy=d; { const _n=performance.now(); (S.pts=S.pts||[]).push([_n,tc.clientY]); while(S.pts.length>2&&_n-S.pts[0][0]>90) S.pts.shift(); } S.p.style.transform=",1,'flick1')
rep("const v=s.dy/Math.max(1,performance.now()-s.t0);\n    if(s.dy>110||(v>.5&&s.dy>40)){ p.style.transition='transform .22s cubic-bezier(.4,0,1,1)';",
    "const _pa=s.pts&&s.pts[0], _pb=s.pts&&s.pts[s.pts.length-1]; const v=Math.max(s.dy/Math.max(1,performance.now()-s.t0),(_pa&&_pb&&_pb[0]>_pa[0])?(_pb[1]-_pa[1])/(_pb[0]-_pa[0]):0);\n    if(s.dy>100||(v>.35&&s.dy>22)){ p.style.transition='transform .18s cubic-bezier(.4,0,1,1)';",1,'flick2')

exec(open('/app/memory/patch_p9j_reps.txt',encoding='utf-8').read())
# ---- P9l: badges move to the Stats tab (with games + Starlites)
rrep(r'\n    <div class="mt-6 pf-bdg\$\{pfBdgOpen\(\)\?\' is-open\':\'\'\}" data-testid="profile-badges-section">[^\n]*?</div></div>\n   </div></section>`; \}','\n   </div></section>`; }',1,'pfbdgmove')
# ---- P9m: Users tab in search
rep("${searchTabBtn('lyrics','Lyrics')}${searchTabBtn('settings','Settings')}</div>","${searchTabBtn('lyrics','Lyrics')}${searchTabBtn('users','Users')}${searchTabBtn('settings','Settings')}</div>",1,'srchusers')
rep('function updateSearchTabs(){ ["songs","artists","lyrics","settings"].forEach(','function updateSearchTabs(){ ["songs","artists","lyrics","users","settings"].forEach(',1,'srchusers2')
# ---- P9l: Support + Feedback in System & About
rep('     </div>\n     <div class="mt-5 rounded-2xl border border-white/10 bg-white/[0.03] p-4">\n       <div class="flex items-center gap-2 text-sm font-semibold"><i data-lucide="copyright"','     </div>\n     ${tsAboutRows()}\n     <div class="mt-5 rounded-2xl border border-white/10 bg-white/[0.03] p-4">\n       <div class="flex items-center gap-2 text-sm font-semibold"><i data-lucide="copyright"',1,'tsabout')
rep('<p class="mb-4 pl-11 text-sm text-white/50">Legal &amp; app information.</p>','<p class="mb-4 pl-11 text-sm text-white/50">Help, legal &amp; app information.</p>',1,'tsaboutsub')
# ---- nicer cover placeholder (missing / broken art)
rrep(r'const FALLBACK = "data:image/svg\+xml;utf8," \+ encodeURIComponent\("[^\n]*?"\);', open(M+'p9q_fallback.txt',encoding='utf-8').read().strip(), 1, 'fallback')
# ---- boot
rep("  mkRenderChrome(); p7Init(); p8Init(); }\n","  mkRenderChrome(); p7Init(); p8Init(); p9Init(); }\n",1,'init')

# ---- P9t: Instrum one timeline (zoomable px/sec) + Studios card copy
rep("const IDAW_PPS=44, IDAW_TRACK_H=76, IDAW_RULER_H=20, IDAW_STRIP_W=134;","let IDAW_PPS=44; const IDAW_TRACK_H=76, IDAW_RULER_H=20, IDAW_STRIP_W=134;",1,'ixpps')
rep("desc:'Layer drums, 808s, leads and pads on a step sequencer. Play it live, then save or export to WAV.',chips:['10 instruments','Presets & swing','Metronome','Export WAV',",
    "desc:'Drums and vocals on one timeline. Program beats, record over them, mix every track and export the whole song.',chips:['Drums + vocals','Mixer','Arrange bars','Export WAV',",1,'ixcard')

# ---- P9z: loading screen uses the accent colour (set before first paint)
# ---- P9z: remember the original lyrics before edits replace them (revert in the player)
rep("if(SONG_BY_ID[id] && Array.isArray(ed[id])) SONG_BY_ID[id].lyrics=ed[id];","if(SONG_BY_ID[id] && Array.isArray(ed[id])){ const _s=SONG_BY_ID[id]; if(!_s._ly0&&_s.lyrics!==ed[id]) _s._ly0=_s.lyrics; _s.lyrics=ed[id]; }",1,'ly0')

rep('<div id="app-splash" role="status"','<div id="app-splash" role="status"',1,'splashchk')

# ---- P9zf: library grid cards (genre ellipsis, no play counts in the studio grid)
rep('<span class="ml-auto flex items-center gap-1.5">${mp?`','<span class="sc-tail ml-auto flex min-w-0 items-center gap-1.5">${mp?`',1,'sctail')
rep('${s.genre?`<span class="rounded-full border border-white/10 px-2 py-0.5 text-[10px] uppercase tracking-wide text-white/50">${esc(s.genre)}</span>`:""}',
    '${s.genre?`<span class="sc-genre rounded-full border border-white/10 px-2 py-0.5 text-[10px] uppercase tracking-wide text-white/50" title="${esc(s.genre)}">${esc(s.genre)}</span>`:""}',1,'scgenre')
rep("[d?fmt(d):'',s.genre||'',pc[s.id]?fmtNum(pc[s.id])+' plays':'']","[d?fmt(d):'',s.genre||'']",1,'umplays')
# ---- P9zf: library section menus open as sheets; empty My Music shows a plus on phones
rrep(r'const mobileMenu = `<details class="mm-menu relative sm:hidden">[\s\S]*?</details>`;',
    'const mobileMenu = count?`<button type="button" data-act="mm-menu-open" data-testid="my-music-menu" aria-label="More options" class="press grid h-9 w-9 place-items-center rounded-full border border-white/12 bg-white/5 text-white/80 sm:hidden"><i data-lucide="more-vertical" style="width:16px;height:16px"></i></button>`:`<button type="button" data-act="add-music-open" data-testid="my-music-add-mobile" aria-label="Add music" class="press grid h-9 w-9 place-items-center rounded-full bg-[color:var(--treesh-purple)] text-white glow-purple sm:hidden"><i data-lucide="plus" style="width:16px;height:16px"></i></button>`;',1,'mmmenu')
rrep(r"const menu = \(pls\.length && !selMode && !reMode\)\?`<details class=\"libpl-menu relative\">[\s\S]*?</details>`:'';",
    "const menu = (pls.length && !selMode && !reMode)?`<button type=\"button\" data-act=\"libpl-menu-open\" data-testid=\"lib-playlists-menu\" aria-label=\"Playlist options\" class=\"press grid h-9 w-9 place-items-center rounded-full border border-white/12 bg-white/5 text-white/80\"><i data-lucide=\"more-vertical\" style=\"width:16px;height:16px\"></i></button>`:'';",1,'plmenu')
# ---- P9zf: playlist page shuffle + add songs, empty playlists pick tracks right there
rep('<div class="flex items-center gap-3"><button data-act="playall-context" data-ctx="pl:${pl.id}" class="inline-flex items-center gap-2 rounded-full bg-[color:var(--treesh-purple)] px-5 py-2.5 text-sm font-semibold hover:opacity-90 glow-purple"><i data-lucide="play" style="width:16px;height:16px"></i> Play</button></div>',
    '<div class="flex items-center gap-2.5" data-testid="playlist-actions"><button data-act="playall-context" data-ctx="pl:${pl.id}" data-testid="playlist-play" class="press inline-flex items-center gap-2 rounded-full bg-[color:var(--treesh-purple)] px-5 py-2.5 text-sm font-semibold text-white hover:opacity-90 glow-purple"><i data-lucide="play" class="fill-current" style="width:16px;height:16px"></i> Play</button><button data-act="pl-shuffle" data-id="${pl.id}" data-testid="playlist-shuffle" class="press inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-semibold hover:bg-white/10"><i data-lucide="shuffle" style="width:16px;height:16px"></i> Shuffle</button><button data-act="pl-add-songs" data-id="${pl.id}" data-testid="playlist-add-songs" aria-label="Add songs" title="Add songs" class="press ml-auto grid h-10 w-10 place-items-center rounded-full border border-white/15 bg-white/5 hover:bg-white/10"><i data-lucide="list-plus" style="width:17px;height:17px"></i></button></div>',1,'plactions')
rep('<p class="text-sm text-white/50">Add songs using the \\u2022\\u2022\\u2022 menu on any track.</p><button data-act="nav" data-view="library" class="rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-semibold hover:bg-white/10">Browse Library</button>',
    '<p class="text-sm text-white/50">Pick a few tracks to get it going.</p><button data-act="pl-add-songs" data-id="${pl.id}" data-testid="playlist-empty-add" class="press inline-flex items-center gap-2 rounded-full bg-[color:var(--treesh-purple)] px-5 py-2.5 text-sm font-semibold text-white glow-purple"><i data-lucide="list-plus" style="width:16px;height:16px"></i>Add songs</button>',1,'plempty')
# ---- P9zf: the floating wand is gone, so is its setting
rep("""<div class="mt-4">${mkSwitch('mk-fab-toggle','','mk-fab-toggle-sheet',m.fab!==false,'wand-sparkles','Floating wand button','Drag it anywhere. If hidden, open Magic Markup from Settings')}${m.fabPos?'<button type="button" data-act="mk-fab-reset" data-testid="mk-fab-reset" class="mk-btn mt-2 w-full"><i data-lucide="locate-fixed"></i>Put the wand back in the corner</button>':''}</div>""",'',1,'nofab1')
rep("""<div class="mt-4">${tog('mk-fab-toggle','','layout-fab-toggle',m.fab!==false,'wand-sparkles','Floating wand button','Keep the Magic Markup button on screen. Drag it anywhere')}${m.fabPos?'<button data-act="mk-fab-reset" data-testid="layout-fab-reset" class="press mt-2 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm font-semibold text-white/80 hover:bg-white/10"><i data-lucide="locate-fixed" style="width:15px;height:15px"></i>Put the wand back in the corner</button>':''}</div>""",'',1,'nofab2')
rep("""    {id:'mk-fab',label:'Magic Markup button',desc:'Show the floating wand button',kw:'magic markup wand button floating',ic:'wand-sparkles',type:'toggle',get:()=>mkS().fab!==false,toggle:()=>{ const m=mkS(); m.fab=(m.fab===false); mkSave(); mkRenderChrome(); }},\n""",'',1,'nofab3')
# ---- P9zf: Font + Font color live in one card
rrep(r'\n    <div class="rounded-3xl border border-white/10 bg-white/\[0\.04\] p-5 sm:p-6">\n      <div class="mb-1 flex items-center justify-between gap-2"><div class="flex items-center gap-2\.5"><span [^\n]*?<h2 class="text-lg font-bold">Font color</h2>[^\n]*\n[^\n]*\n      <div class="space-y-2\.5">\n[^\n]*\n      </div>\n    </div>\n','\n',1,'fontcolorcut')
rep("saved on device storage.</p>`:''}\n      </div>\n    </div>\n",
    "saved on device storage.</p>`:''}\n      </div>\n      <div class=\"mt-4 rounded-2xl border border-white/10 bg-white/[0.03] p-3.5\" data-testid=\"settings-font-color\"><div class=\"mb-1 flex items-center justify-between gap-2\"><p class=\"flex items-center gap-2 text-sm font-semibold\"><i data-lucide=\"baseline\" style=\"width:15px;height:15px\" class=\"text-[color:var(--treesh-purple)]\"></i>Font color</p>${state.inkColor?`<button data-act=\"reset-ink-color\" data-testid=\"reset-ink-color\" class=\"press rounded-full border border-white/12 bg-white/5 px-3 py-1.5 text-xs font-semibold text-white/70 hover:bg-white/10\">Reset</button>`:''}</div><p class=\"mb-3 text-xs text-white/50\">Tint the main text across the app. Pick a shade that stays readable with your theme.</p>${colorRow('set-ink-color','reset-ink-color',state.inkColor,'baseline','Text color','Headings &amp; primary text')}</div>\n    </div>\n",1,'fontcolorin')
rep('<p class="mb-4 pl-11 text-sm text-white/50">Choose a typeface for the whole app.</p>','<p class="mb-4 pl-11 text-sm text-white/50">Choose a typeface and text color for the whole app.</p>',1,'fontsub')
rep("'font color text colour ink','type','display','Font color'),","'font color text colour ink','type','display','Font'),",1,'fontgo')
# ---- P9zf: "Glass themes" is just "Themes"; pull to refresh toggle
rep("Glass themes</h2></div>","Themes</h2></div>",1,'themes1')
rep("_sGo('go-glass','Glass themes',","_sGo('go-glass','Themes',",1,'themes2')
rep("'appearance','Glass themes')","'appearance','Themes')",1,'themes3')
rep("      ${toggleCard('toggle-whatsnew','settings-toggle-whatsnew'","      ${toggleCard('toggle-ptr','settings-toggle-ptr',ptrOn(),'refresh-cw','Pull to refresh','On phones, pull down at the top of a page to reload Treesh')}\n      ${toggleCard('toggle-whatsnew','settings-toggle-whatsnew'",1,'ptrtoggle')

rep("document.addEventListener('touchmove',e=>{ if(!S||S.dead) return; const tc=e.touches[0]; const dx=tc.clientX-S.x0, dy=tc.clientY-S.y0;","sheetMoveBind(e=>{ if(!S||S.dead) return; const tc=e.touches[0]; const dx=tc.clientX-S.x0, dy=tc.clientY-S.y0;",1,'shmv1')
rep("S.bd.style.opacity=String(Math.max(.2,1-d/650)); },{passive:false,capture:true});","S.bd.style.opacity=String(Math.max(.2,1-d/650)); });",1,'shmv2')
rep("  function draw(){ ctx.clearRect(0,0,w,h); const g=ctx.createRadialGradient(w/2,h*0.35","  function draw(){ if(ecoSkip('stars')){ raf=requestAnimationFrame(draw); return; } ctx.clearRect(0,0,w,h); const g=ctx.createRadialGradient(w/2,h*0.35",1,'eco1')
rep("const dpr=Math.min(window.devicePixelRatio||1,2); let w,h,stars=[],shoot=null","const dpr=ecoOn()?1:Math.min(window.devicePixelRatio||1,2); let w,h,stars=[],shoot=null",1,'eco2')
rep("function vizTick(){ _vizRAF=requestAnimationFrame(vizTick); if(!_vizCanvases.length){ return; }","function vizTick(){ _vizRAF=requestAnimationFrame(vizTick); if(!_vizCanvases.length||ecoSkip('viz')){ return; }",1,'eco3')
rep('return "Opening your library.";','return "Opening Home.";',2,'vxhome')
rep('style="width:15px;height:15px"></i>Starlites</h3></div>\n    <div class="flex items-center gap-3 rounded-2xl border border-[color:var(--treesh-gold)]/25','style="width:15px;height:15px"></i>Starlites</h3>${stAdminStarBtn()}</div>\n    <div class="flex items-center gap-3 rounded-2xl border border-[color:var(--treesh-gold)]/25',1,'stadminbtn')
rep("case 'ar-share': { const a=ARTIST_BY_ID[id]; const url=location.origin+location.pathname+'#/artist/'+encodeURIComponent(id);","case 'ar-share': { const a=ARTIST_BY_ID[id]; const url=shareUrl('artist',id);",1,'arshare')
rep('toast("Update notes turned off","Turn them back on in Settings", {star:false});','toast("What\'s New buttons hidden","Turn them back on in Settings", {star:false});',1,'wnoff')
rep('toast(state.whatsNewOff?"What\'s New popups off":"What\'s New popups on", null, {star:false});','toast(state.whatsNewOff?"What\'s New buttons hidden":"What\'s New buttons on", null, {star:false});',1,'wntoggle')
rep('if(idx>=0&&!paused){ const el=state.lyricLines[idx]; const cont=$("#np-lyrics"); if(el&&cont){','if(idx>=0&&!paused&&!lyOwnScroll()){ const el=state.lyricLines[idx]; const cont=$("#np-lyrics"); if(el&&cont&&el.getClientRects().length){',1,'lyownscroll')
if errs:
    print('\n'.join(errs)); sys.exit(1)

rep('  <script>\n  /* boot splash:','  <script>\n'+open(M+'holiday_core.js',encoding='utf-8').read()+'  </script>\n  <script>\n  /* boot splash:',1,'holiday')
if errs: print(errs); sys.exit(1)
A=json.load(open(M+'p9_assets.json',encoding='utf-8'))
avs=[v for k,v in A.items() if not k.startswith('_')]
rep("body=`<p class=\"mk-lbl\">Show in navigation</p><div class=\"space-y-1.5\">${MK_NAV.map(([id,label,ic])=>mkSwitch('mk-page-toggle',id,'mk-page-toggle-'+id,id==='settings'||!m.hidden.includes(id),ic,label,'',id==='settings')).join('')}</div>","body=`${mkNavEditHtml()}",1,'mknavedit')
js='\n'.join(open(M+f,encoding='utf-8').read() for f in ['p9a.js','p9b.js','p9c.js','p9d.js','p9e.js','p9g.js','p9h.js','p9i.js','p9j.js','p9k.js','p9l.js','p9m.js','p9n.js','p9o.js','p9p.js','p9q.js','p9r.js','p9s.js','p9t.js','p9u.js','p9v.js','p9w.js','p9x.js','p9y.js','p9z.js','p9za.js','p9zb.js','p9zc.js','p9zd.js','p9ze.js','p9zf.js','p9zg.js','p9zh.js','p9zi.js','p9zj.js','p9zk.js','p9zl.js','p9zm.js','p9zn.js','p9zo.js','p9zp.js','p9zq.js','p9zr.js','p9zs.js','p9zt.js','p9zu.js','p9zv.js','p9zw.js','p9zx.js','p9zy.js','p9zz.js','p9zza.js','p9zzb.js','p9zzc.js','p9zzd.js','p9zze.js','p9zzf.js','p9zzg.js','p9zzh.js','p9zzl.js','p9zzm.js','p9zzn.js','p9zzo.js','p9zzp.js','p9zzq.js','p9zzr.js','p9zzs.js','p9zzt.js','p9zzu.js','p9zzv.js','p9zzw.js','p9zzx.js','p9zzy.js','p9zzz.js','p9zzzz.js','p9zzzy.js','p9zzzx.js','p9zzzw.js','p9zzzv.js','p9zzzu.js','p9zzzt.js','p9zzzs.js','p9zzzr.js','p9zzzq.js','p9zzzp.js','p9zzzo.js','p9zzzn.js','p9zzzm.js','p9zzzl.js','p9zzzk.js','p9zzzj.js','p9zzzi.js','p9zzzh.js','p9zzzg.js','p9zzze.js','p9zzzd.js','p9zzzc.js','p9zzzb.js','p9zzzf.js','p9zzzs2.js','p9zzzs3.js','p9zzzs4.js','p9zzzs5.js','p9zzzs6.js','p9zzzs7.js','p9zzzs8.js','p9zzzs9.js','p9zzzsa.js','p9zzzsb.js','p9zzzsc.js','p9zzzsd.js','p9zzzse.js','p9zzzsf.js','p9zzzsg.js','p9zzzsh.js','p9zzzsi.js','p9zzzsj.js','p9zzzsk.js','p9zzzsl.js','p9zzzsm.js','p9zzzsn.js','p9zzzso.js','p9zzzsq.js','p9zzzsr.js','p9zzzss.js','p9zzzst.js','p9zzzsu.js','p9zzzsv.js','p9zzzsw.js','p9zzzsx.js','p9zzzsy.js','p9zzzsz.js','p9zzzta.js','p9zzztb.js','p9zzztc.js','p9zzztd.js','p9zzzte.js','p9zzztf.js','p9zzztg.js','p9zzzth.js','p9zzzti.js','p9zzztj.js','p9zzztk.js','p9zzztl.js','p9zzztm.js','p9zzztn.js','p9zzzto.js','p9zzztp.js','p9zzztr.js','p9zzzts.js','p9zzztu.js','p9zzztv.js','p9zzztw.js','p9zzztx.js','p9shop.js','p9mood.js','p9lang.js','p9pfx.js','p9letters.js','p9vx.js','p9kk.js','p9gift.js','p9setx.js','p9pfz.js','p9cvs.js','p9cvl.js','p9icap.js','p9icv.js','p9mad.js','p9ine.js','p9ifr.js','p9mym.js','p9lrh.js','p9gpx.js','p9ntx.js','p9g3d.js','p9pv.js','p9adm.js','p9jan.js','p9ixe.js','p9page.js','p9zzztq.js'])
js=js.replace('__P9W_ART__',open(M+'p9w_art.json',encoding='utf-8').read()).replace('__P9ZM_ART__',open(M+'p9zm_art.json',encoding='utf-8').read()).replace('__P9_LOGO__',A['_logo']).replace('__P9_AVATARS__',json.dumps(avs))
import json as _j, os as _os; _sd='/app/single_html/shots'; js=js.replace('__SHOTS__',_j.dumps(sorted({f.rsplit('-',1)[0] for f in (_os.listdir(_sd) if _os.path.isdir(_sd) else []) if all(_os.path.exists(f'{_sd}/{f.rsplit("-",1)[0]}-{i}.webp') for i in range(1,7))})))
import sys as _sy; _sy.path.insert(0,M); import mad_embed as _me; js=js.replace('__MADV__',_me.build())
js=js.replace('__LANGS__',open(M+'lang.json',encoding='utf-8').read())
import hashlib as _h; _g=open(M+'gifts3d.js',encoding='utf-8').read(); _gw=lambda: open('/app/single_html/chunks/gifts3d.js','w',encoding='utf-8').write(_g); js=js.replace('__G3V__',_h.sha1(_g.encode()).hexdigest()[:8])
js=js.replace('__SHOP_CATALOG__',open(M+'shop_catalog.json',encoding='utf-8').read())
import datetime as _dt; js=js.replace('__TREESH_BUILD_DATE__',_dt.datetime.now().strftime('%B %-d, %Y'))
def lsx_light():
    ink='29,26,36'; out=[]
    keep=':not(.glow-purple):not([class*="treesh-purple)]"])'
    out.append(f'.lsx-light .text-white{keep}{{ color:rgb({ink}) !important; }}')
    for a in [90,85,80,75,70,65,60,55,50,45,40,35,30,25]:
        out.append(f'.lsx-light .text-white\\/{a}{keep}, .lsx-light .hover\\:text-white\\/{a}:hover{{ color:rgba({ink},{min(0.95,a/100+0.06):.2f}) !important; }}')
    out.append(f'.lsx-light .hover\\:text-white:hover{{ color:rgb({ink}) !important; }}')
    for a in ['5','8','10','12','15','20','\\[0\\.02\\]','\\[0\\.03\\]','\\[0\\.04\\]','\\[0\\.06\\]']:
        out.append(f'.lsx-light .bg-white\\/{a}, .lsx-light .hover\\:bg-white\\/{a}:hover{{ background-color:rgba({ink},.05) !important; }}')
    for a in ['8','10','12','15','20','25','30']:
        out.append(f'.lsx-light .border-white\\/{a}{{ border-color:rgba({ink},.12) !important; }}')
    out.append(f'.lsx-light .placeholder-white\\/30::placeholder{{ color:rgba({ink},.4) !important; }}')
    out.append(f'.lsx-light .bg-black\\/25{{ background-color:rgba({ink},.06) !important; }}')
    out.append('.lsx-light .np-line{ color:rgba(29,26,36,.42); } .lsx-light .np-line.is-active, .lsx-light .np-line.active{ color:#1d1a24; }')
    return '\n'.join(out)
css='\n'.join(open(M+f,encoding='utf-8').read() for f in ['p9a.css','p9b.css','p9e.css','p9g.css','p9h.css','p9j.css','p9k.css','p9l.css','p9m.css','p9n.css','p9o.css','p9p.css','p9q.css','p9r.css','p9s.css','p9t.css','p9u.css','p9v.css','p9w.css','p9x.css','p9y.css','p9z.css','p9za.css','p9zb.css','p9zc.css','p9zd.css','p9ze.css','p9zf.css','p9zg.css','p9zh.css','p9zi.css','p9zj.css','p9zk.css','p9zl.css','p9zo.css','p9zp.css','p9zr.css','p9zs.css','p9zt.css','p9zu.css','p9zv.css','p9zx.css','p9zz.css','p9zza.css','p9zzb.css','p9zzc.css','p9zze.css','p9zzf.css','p9zzg.css','p9zzj.css','p9zzi.css','p9zzk.css','p9zzl.css','p9zzn.css','p9zzo.css','p9zzp.css','p9zzq.css','p9zzr.css','p9zzs.css','p9zzt.css','p9zzu.css','p9zzv.css','p9zzw.css','p9zzx.css','p9zzy.css','p9zzz.css','p9zzzz.css','p9zzzy.css','p9zzzw.css','p9zzzv.css','p9zzzu.css','p9zzzt.css','p9zzzs.css','p9zzzr.css','p9zzzq.css','p9zzzp.css','p9zzzo.css','p9zzzn.css','p9zzzm.css','p9zzzl.css','p9zzzk.css','p9zzzj.css','p9zzzi.css','p9zzzh.css','p9zzzg.css','p9zzzf.css','p9zzze.css','p9zzzd.css','p9zzzc.css','p9zzzb.css','p9zzzs2.css','p9zzzs3.css','p9zzzs4.css','p9zzzs5.css','p9zzzs6.css','p9zzzs7.css','p9zzzs8.css','p9zzzs9.css','p9zzzsa.css','p9zzzsb.css','p9zzzsc.css','p9zzzsd.css','p9zzzse.css','p9zzzsf.css','p9zzzsg.css','p9zzzsh.css','p9zzzsi.css','p9zzzsj.css','p9zzzsk.css','p9zzzsl.css','p9zzzsm.css','p9zzzsn.css','p9zzzso.css','p9zzzsq.css','p9zzzsr.css','p9zzzss.css','p9zzzst.css','p9zzzsu.css','p9zzzsv.css','p9zzzsw.css','p9zzzsx.css','p9zzzsy.css','p9zzzsz.css','p9zzzta.css','p9zzztb.css','p9zzztc.css','p9zzztd.css','p9zzzte.css','p9zzztf.css','p9zzztg.css','p9zzzth.css','p9zzzti.css','p9zzztj.css','p9zzztk.css','p9zzztl.css','p9zzztm.css','p9zzztn.css','p9zzzto.css','p9zzztr.css','p9zzztu.css','p9zzztv.css','p9zzztw.css','p9zzztx.css','p9shop.css','p9mood.css','p9pfx.css','p9letters.css','p9vx.css','p9kk.css','p9gift.css','p9setx.css','p9pfz.css','p9cvl.css','p9icv.css','p9mad.css','p9ine.css','p9ext.css','p9g3d.css','p9pv.css','p9adm.css','p9mym.css','p9jan.css','p9ixe.css','p9page.css']).replace('__LSX_LIGHT_OVERRIDES__',lsx_light())
hook='/* ---------- boot hook (called from init) ---------- */'
if s.count(hook)!=1: print('hook count',s.count(hook)); sys.exit(1)
s=s.replace(hook,js+'\n'+hook)
if s.count('</style>\n</head>')!=1: print('style end count',s.count('</style>\n</head>')); sys.exit(1)
s=s.replace('</style>\n</head>','\n'+css+'\n</style>\n</head>')
def _dvh(css):
    return re.sub(r'(?<![\w+/.-])(\d+(?:\.\d+)?)dvh\b', lambda m: 'var(--app-h,100dvh)' if m.group(1)=='100' else 'calc(var(--app-h,100dvh)*%g)'%(float(m.group(1))/100), css)
_st=re.findall(r'<style[^>]*>.*?</style>', s, flags=re.S)
if len(_st)!=1: print('style blocks', len(_st)); sys.exit(1)
s=s.replace(_st[0], _dvh(_st[0]))
sys.path.insert(0,M); from copy_p9 import apply_copy
s,_cm=apply_copy(s)
for x in _cm: print('copy miss',x)
for ph in ['__P9_','__P9W_','__P9ZM_','__ICO__','__LSX_']:
    if ph in s: print('placeholder left',ph); sys.exit(1)
import subprocess as _tw
s,_n=re.subn(r'<script src="https://cdn\.tailwindcss\.com"></script>\n','',s)
s,_m=re.subn(r'<script>\s*tailwind\.config = \{.*?\};\s*</script>\n','',s,flags=re.S)
if (_n,_m)!=(1,1): print('tailwind tags',_n,_m); sys.exit(1)
open('/tmp/tw_full.html','w',encoding='utf-8').write(s)
_r=_tw.run(['npx','-y','tailwindcss@3.4.17','-c',M+'tw.cfg.js','-i',M+'tw.in.css','-o','/tmp/tw_out.css','--minify'],capture_output=True,text=True)
if _r.returncode: print('tailwind build failed',_r.stderr[-600:]); sys.exit(1)
_css=open('/tmp/tw_out.css',encoding='utf-8').read()
if s.count('</style>\n</head>')!=1: print('tailwind slot',s.count('</style>\n</head>')); sys.exit(1)
s=s.replace('</style>\n</head>','</style>\n<style id="tw">'+_css+'</style>\n</head>'); print('tailwind built in',len(_css))
import hashlib
if s.count("const TREESH_VER='__TREESH_VER__';")!=1: print('version slot missing'); sys.exit(1)
VER=hashlib.sha1(s.encode('utf-8')).hexdigest()[:10]
s=s.replace("const TREESH_VER='__TREESH_VER__';","const TREESH_VER='"+VER+"';")
if not DRY:
    REL=json.load(open(M+'release.json',encoding='utf-8'))
    open('/app/single_html/version.json','w',encoding='utf-8').write(json.dumps({'v':VER,'title':REL.get('title',''),'notes':REL.get('notes','')},ensure_ascii=False)+'\n')
    print('version', VER)
out='/tmp/index.p9.html' if DRY else P
open(out,'w',encoding='utf-8').write(s); print('ok', out, len(s))
if not DRY and not os.environ.get('LZ_OFF'):
    import subprocess as _sp
    _r=_sp.run(['node',M+'lazy_build.js'],capture_output=True,text=True)
    print(_r.stdout.strip()[-300:], _r.stderr.strip()[-800:])
    if _r.returncode: sys.exit(1)
if not DRY:
    _sp2=__import__('subprocess').run(['python3',M+'build_studio_pages.py'],capture_output=True,text=True); print(_sp2.stdout.strip(), _sp2.stderr.strip()[-300:])

_gw()
