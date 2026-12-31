# Treesh — PRD

## Original problem statement
Treesh web app: massive single-file architecture (`/app/single_html/index.html`), zero build steps for users, offline-first via LocalStorage/IndexedDB. Do not use npm/yarn, do not touch /app/frontend or /app/backend. Served at preview root by `python3 -m http.server 3000 --directory /app/single_html`. Respond in English.

## Build workflow (user-approved)
- Never edit `index.html` directly. Author in `/app/memory/p9*.js|css`, then run `python3 /app/memory/patch_p9.py && python3 /app/memory/build_sbtest.py` (rebuilds index.html from `index.before_p9.html` + the `_sbtest.html` mock harness).
- Icons: `node /app/memory/build_icons.js` refreshes the embedded icon set when new lucide names are used.

## Architecture
- Vanilla JS SPA + Tailwind CDN, Web Audio, Web Speech, lrclib.net, datamuse, Open-Meteo.
- localStorage = settings/state; IndexedDB `treesh_media` (tracks = custom music, assets = fonts/backdrops).
- Supabase (optional accounts): `profiles` table, `user_data` table (settings backup), `avatars` bucket (public), `treesh-data` bucket (private, fonts/backdrops), `delete_user()` RPC. SQL in `/app/memory/supabase_setup.sql`.
- `/confirm-signup/index.html` shim → `/?route=confirm-signup` (+query/hash) → in-app confirmation screen.

## Implemented
- Earlier phases: Instrum DAW, Backdrops, Music Manager, Games, Image Studio, crossfade, karaoke stage, onboarding revamp, Supabase accounts (P9g).
- 2026-10 Phase 9 (this session):
  - Sync engine: max 1 push / 30s, quiet writes, fonts/backdrops only when changed, custom music never uploaded, no push before a profile exists.
  - Onboarding: Welcome → Create account / Sign in / Continue as guest; guest button turns into "Sign in / Create account" row; account row now swaps on step change. Avatar uploads to `avatars/<uid>/avatar.*` on sync.
  - /confirm-signup page (ok / already / expired / error, resend link, Return to Treesh, URL cleaned, no reload loops).
  - Delete account (type DELETE; removes storage files, rpc delete_user, local sign-out).
  - Flick-to-close: Now Playing + all sheets use recent velocity.
  - Voice: Siri-style full-screen glass + glowing orb, tap outside closes, "change theme to <color>" = accent, "dark/light mode".
  - Music Manager: glass studio 100dvh mobile / 92% desktop, drag-drop + card-per-file queue, editor inside the studio (old modals retired).
  - Lyric Studio desktop: rail player above Find lyrics; preview matches Now Playing.
  - Magic Markup "Select": per-element move/resize/hide/restyle + breadcrumbs, saved per page (not on Settings).
  - Bigger Weather/Date widgets on desktop; What's New entries.
  - Privacy Policy + Terms updated for Treesh accounts.
  - Tested: iteration_16.json (~92% pass, 1 LOW bug fixed after) + self-tests (Music Manager upload/edit, Lyric Studio rail, legal pages).

- Phase 9 (Oct 8, 2026): What's Next chat crew = main + featured (section labels) + credited (featuring/artistIds); featured artists use their own catalog pic (initials if not in catalog), show in header avatars/names, side panel "In the chat", all greet; round-1 audio unlocked via silent WAV in the tap. Arcade games all live, Updated "October 8, 2026". Support top nav shorter (56/50px, no safe-area pad in iframe). This or That turntables, studio header merge, playlist shuffle/picker, mini player look, perf mode, pull-to-refresh, settings merges built & verified (iteration_24.json, 100%).
- Phase 9 (Oct 8, 2026, later): P0 fixes (double-tap, scrubber, resume, profile sheet anim; iteration_27). Lyric Themes (p9zp: Classic, Text Messages = wc-root chat w/ typing dots + read receipt, Neon, Typewriter, Notebook, Terminal, Comic, Polaroid; global + "Only for this song" pin; no box/background panel; Settings > Appearance) + Lyric Card styles (p9zq; Text Messages card has a permanent "Not real messages from <artist>" disclaimer). Singer (duet) colors now OFF by default, toggle in theme sheet. Starlites "New song discovered" repeat fixed (p9zm awardStars merge). Don't Get Caught LIVE (p9zr; mask 3D art, logo, banner in p9w_art/p9zm_art; 13+). Arcade filters + search + Notify me for future coming-soon games + open tracking (p9zr). Smart search redesign (p9zs: Top results, chips w/ counts, See all, recent/trending/jump-to, arrow+Enter nav, Ctrl+K and /, top panel desktop / bottom dock mobile). Support page + 8 new screenshots, What's New entries. Tested iteration_28 + iteration_29 (100%).
- Note: index.html had been stale; always run `python3 /app/memory/patch_p9.py && python3 /app/memory/build_sbtest.py` after edits.

## Repo workflow (from Oct 10, 2026, user's rule) — READ FIRST
- Source of truth = GitHub `treeshwoodz/treesh`, branch **main** (public; clone read-only). The user copies files to main by hand; the agent can't push (Save to GitHub pushes the whole workspace to EmergentTreesh).
- BEFORE every task: `python3 /app/memory/export_main.py --check` (pulls main into /tmp/treesh_main and flags files main changed since our last export). On a conflict, bring main's change into our sources first (index.html: port it into memory/p9* or index.before_p9.html; other files: take main's version into /app/single_html), never overwrite it.
- AFTER every task (built + tested): `python3 /app/memory/export_main.py` -> `/app/to_main/` (only the changed site files, in main's layout) + `/app/TO_MAIN_LIST.md` (new / replace / same / conflicts / not shipped). Tell the user to copy `to_main/` into main. Baseline hashes: memory/main_sync.json.
- Never ship memory, tests, _sbtest.html, template.html, yarn.lock, confirm-signup/ (main has confirm-signup.html), local content/songs|lyrics|icons|models (main has the real content/*.html).
- Main-owned, don't touch unless asked: tools/mad.html (M.A.D. v5.4, newer than memory/mad.src.html; patch_mad.py anchors don't match it any more), netlify/functions/github.mjs + link-check.mjs (M.A.D. proxy; its Icon accounts open PRs as icon/<artistId>/..., the same prefix icon.mjs reviews), netlify.toml, package.json (merge only: export_main.py keeps main's deps and adds ours), every other page on main.
- main's index.html uses CRLF line endings; we ship LF (export compares with CRLF stripped).
- Icon harness (tests/icon_dev.mjs) reads /tmp/live_{songs,lyrics,icons}.dot.html: copy them from /tmp/treesh_main/content/*.html.

## Pending / Backlog
- User action (push): copy /app/to_main/ into main (see /app/TO_MAIN_LIST.md); run `/app/memory/supabase_push.sql` in Supabase; Netlify env vars VAPID_PUBLIC_KEY + VAPID_PRIVATE_KEY (NEW production pair given to the user in chat on Oct 10, stored nowhere in /app on purpose: the repo is public; the old pair in memory/tests/vapid_test_keys.json leaked and is test-only), SUPABASE_SECRET_KEY or SUPABASE_SERVICE_ROLE_KEY, PUSH_HOOK_SECRET (generated inside Supabase by supabase_push.sql; its last query shows it), optional VAPID_SUBJECT (mailto:); deploy index.html, version.json, sw-push.js, icons/badge-96.png, package.json, netlify/. Edit memory/release.json before a release to change the update push text.
- User action: run `/app/memory/supabase_update_p9p.sql` in Supabase SQL editor (if supabase_social.sql already ran; else run supabase_social.sql). Earlier: supabase_setup.sql; add `https://treesh.app/confirm-signup**` to Supabase Auth Redirect URLs.
- On hold (user): Music Studio upload flow & sort UI; Image Studio text page merge with emojis.
- P1: Manual device check of flick-to-close (CDP touch is flaky in automation).
- P2: Configurable default homepage.
- P2: Vocotap & Nects stats (need game files), Instrum polish, Find Lyrics improvements.

## Testing notes
Seed: `localStorage.setItem('treesh_whatsnew_off','true'); localStorage.setItem('treesh_profile', JSON.stringify({nickname:'Tester',birthday:'2000-01-01'}))`. Account flows: use `/_sbtest.html` (fake Supabase, see test_credentials.md).

## Next up (queued from earlier requests)
- P1: Voice assistant mic deactivation bug; Zodiac modal flick-to-close (goes right instead of centering); Profile Space settings lost on sign-out/in.
- P2: Admin controls & moderation redesign; Music Studio modal header merge; Playlist & Library UI redesign; Magic Markup for the mini player; hide #app-shell behind full-screen modals on mobile (perf).

## Oct 9, 2026 session (in order)
1. DONE favicon/home-screen icons: `memory/build_favicons.py` -> single_html/favicon.ico, apple-touch-icon.png, icons/*.png (v=7255), static manifest.webmanifest; one-time iOS Home Screen note p9zzb.js.
2. DONE (verified already fixed) text-view Cherry/Billion/letter avatars. Perf: stars+mk loops stop under cv-hide (p9zi), #bg-layer hidden (p9zf.css).
3. DONE Icon edits via PRs. User decisions: Icon edits own songs (cover, audio, video, bio, genre/mood, credits, date, album/label, explicit, full lyrics; NOT title/artist names/ids/treeshchoice/exclusive); new songs allowed (main artist locked); featured = own verses only; profile: photo, banner+pos, bio, location, cashapp, role label (NOT name/id); Treesh Admin role approves (merge)/rejects (close) in dashboard "Icon edits"; server-side scope checks in netlify/functions/icon.mjs + env GITHUB_TOKEN, SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY. Moderation: my_status() rpc -> role, verified, verified_icon (= artist id).
   - M.A.D. Icon mode: user built/uploads their own mad.html. `patch_mad.py` fixed (CSS goes into the first `</style></head>` only); generated tools/mad.html NOT kept in single_html.
   - Admin queue (Oct 9): p9zzc.js/.css. Moderation rail "Treesh Icons > Icon edits" (admins only) + overview card; Waiting/Reviewed tabs; detail pane with scope-check banner, per-file changes (field old->new, image previews, lyric +/- diff), Approve (confirm) / Reject (optional note -> GitHub comment). Escape closes the pane first. API base `/api/icon` (override window.TREESH_ICON_API).
   - icon.mjs review() now diffs against the PR merge base (an earlier approval no longer looks like a revert / fails the check).
   - Tests: tests/icon_api_test.mjs 46/46 (needs `node tests/icon_dev.mjs` on :8790, fake GitHub with commit snapshots + merge-base), iteration_33.json (UI 100%).
4. DONE account users' customizations reverting: root cause = account backup was a whole-device snapshot; a device left open (or Home Screen app vs Safari) pushed its stale copy over newer changes from another device (also overwrote profiles row + public Space). Fix p9zzd.js: key-by-key 3-way merge vs last-synced base (treesh_sb_base), per-key change times (treesh_sb_kt; newer edit wins on true conflicts), merge before every push, 3-way pull, legacy devices use a synthetic base, in-memory state refresh (profile, likes, playlists, fav lyrics, lyric edits) or reload at next safe pull. Assets (banner, Space bg, fonts) merge per id (p9g.js assetBase/assetSigs). Tests: tests/twodev.py 11/11; spso/syncrl/pfedit_sync clean.
5. Text Messages view (Cherry alternation, bracket headers, letter avatars) verified fixed in our build on live content (tests/txtview.py); treesh.app still serves an older index.html, user must upload the new build.
6. DONE (Oct 10) Playlist sort & filters (p9zze.js/.css). Sorts: Custom (drag, default), Recently added (pl.added map, legacy = list order), Title A–Z, Artist, Most played, Newest release (creationDate), Duration (cached in treesh_durs local-only, measured in background via preload=metadata); reverse toggle; sort saved per playlist (pl.sort/pl.sortRev in treesh_playlists → synced). Filters (reset on leaving): search, Artist menu (main + featured), Genre & mood menu, Has lyrics, Hide explicit, Unplayed. Play/Shuffle/row taps use exactly the visible list (resolveCtxList + plShuffle override); Play turns shuffle off. Non-custom sort: no drag handles, "Back to custom order" + "Save this order". Drag reorder now keeps songs hidden from view. Menus: popover on desktop, bottom sheet on phones. Tests: tests/plsort.py 35/35, iteration_34.json 100%.

7. DONE (Oct 10) Push notifications + new-version banner (user choices: built-in Web Push/VAPID via Netlify functions + Supabase; pushes for friend activity, staff actions, new versions, admin announcements; Settings switch + ONE-time ask after sign-in or 2nd visit; banner on return to screen + every 10 min; admin Announcements composer).
   - Server: netlify/functions/push.mjs (/api/push key|subscribe|unsubscribe|test|notify|announce), netlify/push-lib.mjs, netlify/functions/deploy-succeeded.mjs (production deploy + changed version.json -> 'update' announcement + push), package.json (web-push). SQL: memory/supabase_push.sql (push_subscriptions, treesh_push_state, announcements, treesh_push_config, pg_net trigger on notifications -> /api/push/notify with x-treesh-push secret, treesh_news rpc).
   - Client: sw-push.js (shows notifications; skips + postMessages when a Chromium tab is focused; click focuses/opens ?nt=o<id> / ?nt=n<id> / ?v=), p9zzf.js/.css (Settings + notification prefs push card, 4 types, test, iOS Home Screen steps, blocked help, one-time ask, sign-in/out relink, old nt-sys toggle replaced), p9zzg.js/.css (TREESH_VER from build hash vs /version.json -> top banner Refresh/Later; Treesh news + updates in the bell (Online tab, kind news/update, Open link); Moderation > Announcements composer w/ lock-screen preview, confirm, result, recent list; What's New entry). icons/badge-96.png (build_favicons.py). release.json = version.json title/notes.
   - Tests: tests/push_api_test.mjs 64/64 (harness tests/push_dev.mjs), tests/push_ui.py 47/47 desktop+mobile, nt.py regression clean, iteration_35.json 100%.

8. DONE (Oct 10) Switched to main as source of truth: export_main.py + to_main/ (114 new + index.html + merged package.json). Fixed a head script in index.html that unregistered EVERY service worker on load (would have killed push every visit): now keeps /sw-push.js, still clears others, reload only if an old SW was in control. push-lib/icon.mjs also accept SUPABASE_ANON_KEY / SUPABASE_SERVICE_ROLE_KEY. Verified main+to_main overlay: npm install ok, all 5 functions import, 57 songs from main's content, no errors/404s; push_api 64/64, icon_api 46/46 (main's content), push_ui 47/47.

9. DONE (Oct 10) Secrets: memory/vapid_keys.json + push_hook_secret.txt had been pushed to the PUBLIC EmergentTreesh branch -> moved to memory/tests/ as test-only (vapid_test_keys.json, push_hook_test_secret.txt), new production VAPID pair handed to the user in chat only, supabase_push.sql now makes the hook secret inside the DB (gen_random_uuid x2), shows it at the end, rotates the leaked value if present. SQL verified on a real Postgres 15 with stubs (idempotent, trigger body/header/timeout, cancelled skipped, news visibility, anon/authenticated denied, hook failure never blocks inserts). NEVER write secrets into /app (Save to GitHub pushes everything to a public repo).
10. DONE (Oct 10) Desktop sidebar order Home, Icons, Studios, Game (p9zzh.js mkNavDesk + base template call; phones keep Game, Studios, Home, Icons, Profile; a Magic Markup custom order still wins; its reorder list shows the desktop order on >=1024px).

11. DONE (Oct 12) iOS 26 Home Screen app viewport: sticky page tabs pin under the measured top bar (--hdr-h, p9zzp.js); standalone height fix (html.ios-pwa, --app-h from a fixed-layer probe, vp-lie re-dock, CSS dvh -> var(--app-h,100dvh) at build, Tailwind dvh overrides p9zzp.css); removed double safe-area-bottom on Instrum phone tabs / Magic Markup panels. Song Page Similar vibe = genre family + mood tags with reason chips. Needs on-device check. Queue: memory/current_tasks.md (Fork 4).

## Request queue (Oct 8, 2026, in order)
1. New games: Bronze Blitz / Sonoko (/games/sonoku) / Ebonics: bios, ages (All / 6+ / 13+), logos + banners (+ Hoop logo/banner), arcade stats on profile, What's New updates on every page.
2. P0 bugs: double-tap, scrubber, lyric tap-to-seek, resume last song, profile sheet animates from the bottom nav on mobile.
3. P1: Urias polish, Zodiac flick-to-close.
4. LAST: update the Support page with detailed explanations + screenshots of everything.

## Dec 2026 – Phase 9 player/queue batch (done, verified with local Playwright suites)
- Queue: swipe/mouse-drag/trackpad-slide right to close (player follows the drag), back arrow left + "Up Next" right; discovery rows (more from, similar (rebuilt scoring + refresh), same genre, featuring, written by, mixed & mastered by) on phones; refresh on song change; queue scroll kept on re-render. (p9zzzq)
- Lyrics: dock + action row stay put (FLIP glide), cover/title/artist morph into lyrics header, other content rises, lyric lines cascade upward; bug fixed where queue could not push content aside after closing lyrics (npContent fill). (p9zzzp)
- In-player sheets (Song details, Add to playlist) open like the queue, swipe-to-close, back arrow. (p9zzzp)
- Lyrics spotlight header (big cover, full title, singer photo pills under it) in idle + optional always-on setting (Style panel + Settings). (p9zzzp)
- Desktop player: no full-screen->docked slide on open (dnp-set), full screen toggle (np-fullscreen-toggle, remembered). (p9zzzo)
- What's New: seen state is now a signature of the items, so any update shows the button again unless turned off. Version 3.69 in Settings > System & About. (p9zzzo)
- Pages always open at scrollTop 0 (instrum fix: scroll-lock restore reset on navigate). Scroll lock no longer uses body position:fixed (iPhone height shrink fix, untested on real device). (p9zzzo, base syncScrollLock)
- Desktop docked player: discovery sections moved into the player (genre/featuring/writing/mixing + tabs), Up Next section removed (queue button opens the queue), queue has no discovery rows on desktop, lyrics section = live auto-scrolling window with Expand, section entrance animations replay every time they scroll into view. (p9zzzn, p9zzzw)
- Profile: page tabs + section tabs stick tight under the close row with solid pills. (p9zzzm)
- Tests: memory/tests/qswipe.py, lysheet.py, _morph.py, dfull.py, t10_regress.py all pass. dnp.py has outdated expectations (Up Next section, wheel over the lyrics window now scrolls the lyrics).

## Open request queue (Dec 2026, newest last) – NOT done yet
1. Settings/options taps "blink" (full re-render) and shift scroll of current div.
2. Iframe windows (minimized) resizable in any direction like the games window.
3. Icons cover banner: honor MAD tools reposition/resize (reference: uploaded mad.html.txt artifact 62597262-c05e-4aab-83bb-d1a830594fa2).
4. Models pages (md* in index.before_p9.html ~10843): design features, user is about to launch them.
5. Photocap modal overhaul: more features/effects, reorganized tabs.
6. Astrology/Zodiac modal in Games & Things > Things tab with cover + logo (like Hoops) and an "at a glance" card.
7. Starlites reward notification reported persistent (could not reproduce with normal toasts; need screenshot) + top bar padding around it.
8. Mobile bottom bar should shrink back when no mini player (esp. after opening a user profile).
9. Search > Users tab: list all users (12+ per screen), infinite scroll, filters.
10. Sidebar "View profile" on desktop reported not clickable (could not reproduce at 1440/1280 widths).
11. THE REPLAY: year-in-review modal (Dec 1–31 only), from profile/home, shareable infographic, start tracking needed stats now.
12. Screenshot watermark on player: browsers cannot detect screenshots; option = always-on subtle "Treesh Music" mark in auto-hide mode.
13. Music Studio (rename from "Your Music Studio", custom music): redesign, collapse the many upload buttons into one clear flow.
14. Instrum: import Treesh Music tracks or own custom music as audio tracks; DAW edits (trim, reverb, slowed/sped up, etc.).
15. Player EQ: playback speed (slowed / sped up) + effects (reverb etc.) right inside the EQ.
- Also done late in this batch: idle-player copyright mark "Treesh Music" + logo (bottom-right, only while controls are hidden) – real screenshot detection is not possible in browsers. Desktop queue button now opens the real queue (window-capture interception removed in p9zzzw).
16. (DO LAST) Desktop sidebar + top bar fully customizable (order, show/hide, pin items, style) and editable through Magic Markup.

## Dec 2026 – THE REPLAY (done, memory/tests/replay.py 34/34)
- p9zzzl.js/.css. Year-round tracker in LS `treesh_replay_v1` (listening seconds per day/hour/song, plays per song, first play). Before enough data exists it uses all-time play counts.
- Visible Dec 1–31 only, and only for a signed-in account (sbUser) that is at least 30 days old. LS `treesh_replay_preview`='1' previews outside December (account rules still apply); 'force' skips everything (testing only).
- 17 story slides: intro, guess-your-#1 quiz, minutes count-up, song of the year (play button), top 5, #1 artist, genre bars, listening clock, mood, fun equivalents, first song, biggest day + streak + weekend share, catalog explored ring + explicit share, aura orb, more stats, personality, infographic card.
- Story controls: auto-advance with progress bars, hold or the pause button to pause, tap or swipe to move, keyboard arrows, Esc to close.
- Card actions: save as PNG (canvas), share (Web Share), show on profile (LS `treesh_replay_show`), watch again.
- Entry points: banner at the top of Library, plus own profile (marked "Showcased" when pinned).

## Newest requests (not done)
17. What's New carousel on desktop: redesign NEW MUSIC / NEW ARTIST slides (use the empty right side, e.g. up to 3 latest tracks for artists), center the content vertically, label artists that aren't new "ESTABLISHED".
18. Home: merge "Welcome to the Woodz" into the What's New section (remove its container/background), put Shuffle all + Custom music buttons under the carousel.
19. Weather widget upgrade with many more info options (do after the current tasks).

## Dec 2026 — PhotoCap / Instrum / Profile polish (p9zzzf.js/.css)
- PhotoCap: Stickers tab merged into "Text & Stickers" (text, Treesh pack, emoji, Add image); old stickers route redirects. Test _pcm.py 14/0.
- Instrum mobile: sticky transport gets solid band when stuck so page content no longer peeks around the top bar.
- Profile: docked bottom bar collapses (no empty mini-player gap) while profile open; sticky page tabs hug top bar (6px) with solid backing band when stuck.

## Dec 5 2026 — big polish batch (all built via patch_p9.py, focused Playwright suites in /app/memory/tests)
- PhotoCap: pixelate fixed (averaged blocks, stronger) things_pc 22/0; Text & Stickers merged + Recently used row; brush default black + desktop brush tip preview (pstip 5/0); desktop layout = grids + sliders, no sideways scrolling; filter stacking via "Set filter" with undo (psset 6/0); double-click/tap text to edit inline; Original view hides text/sticker layers (pstxt 8/0).
- Player: song details sheet shows full song-page content (batch_dec2); Song map (tap verse tag → jump to any part, p9zzzs2, lyt 20/0); lyrics-only desktop centred header + theatrical singer stage with real spotlights, no flicker (p9zzzs3, lyst 15/0); side-by-side lyrics keeps cover style + view-transition morph; full track name wraps, E tag glued; lyric theme merged into Player style sheet (separate button removed); resume auto-scroll button more robust.
- Equalizer 2.0 in-player sheet: curve, speed (keep pitch), reverb/echo/8D/lo-fi/bass (p9zzzs4, eqx 18/0). Instrum presets in toolbar behind Presets button (ixpr 12/0). Instrum mobile sticky transport backing.
- Weather: 7 more optional details (all OFF by default) + widget scrolls when content overflows.
- Splash: shiny accent-tinted chrome title + random "Welcome back, name" greetings after title.
- Profiles: sticky tabs hug top bar; bottom bar no longer stays tall when mini player hidden; desktop profile grows from sidebar button; admins can change join dates (p9zzzs5 + supabase_update_p9zzzs5.sql must be run in Supabase; jdx 6/0).
- Game windows: minimized bar = maximize + menu only; resize from edges/corners; Win11-style snap (halves/quarters desktop, top/bottom phone) (p9zzzs6, gfw 13/0).
- THE REPLAY: only Icons + custom-music artists counted; Replay is now its own interactive What's New slide (wnr 8/0, replay 34/0). Removed "Sing, write..." subtitle.
- Backlog: Instrum full DAW (import/edit tracks + custom music, premium DAW features); icons profile banner image issue (needs details/screenshot); Magic Markup sidebar/top-bar customisation (last).
- Dec 5 2026: Sticky notes 2.0 (p9zzzs7): stick many notes anywhere on screen (per page or every page), drag + resize, persist; double click/tap any note (or the Sticky note widget) opens the Sticky notes board (new/edit/colour/page/unstick/delete, "stick a copy" for widget notes). stk.py 24/0.

## Session 2026-12-06 (p9zzzs9 → p9zzzsh)
Done (self-tests + testing agent iteration_40 ≈95% pass):
- p9zzzs9: admin "Limits" tile restricts pages/tools/features per user (SQL supabase_update_p9zzzs9.sql: moderation.limits, staff_get_limits/staff_set_limits/my_limits); restricted modal + locked nav.
- Weather widget two-column layout when wide (container queries, p9zzzi.css).
- p9zzzsa: Magic Markup polish: tap section → tap again edits element, Esc steps back, undo/redo (Ctrl+Z), coach chip, calmer section chrome, looks grid.
- p9zzzsb: Replay slide fills What's New row; new wondrous intro (vinyl, rays, orbit faces, letter reveal); no music-note icons.
- p9zzzsc: Profile settings in a popup (Change theme at top); decor item list with remove / remove all / remove code; mobile bottom bar stays (hidden only when maximized), dims except profile pic, shows the viewed person's avatar, tapping a page closes the profile first.
- p9zzzsd: game/thing like-dislike + filters; Library "Top songs"; Icons sort/filter chips; Top Tracks week/month/year dropdown.
- p9zzzse: Style-my-space popup draggable + minimize + put-back; sign in/out curtain; hideable Models teaser; zodiac uses accent (toggle to sign color); "Treesh Mystic" removed.
- p9zzzsf: PhotoCap Set-filter black bug fixed; drawings become their own layers (on top of stickers), New drawing layer button, live stroke overlay; draw layers named.
- p9zzzsg: People search: recent people, filters, quick Add, exact match.
- p9zzzsh: PhotoCap Cards (postcard/wall/page): animated text, effects, Magic Ink replay, Treesh song or audio link, share live link #/card/ID (SQL supabase_update_p9zzzsh.sql: public.cards), save video (MediaRecorder).
- Live site = GitHub main (treeshwoodz/treesh); latest export in /app/to_main (see /app/TO_MAIN_LIST.md). User must upload it + run the two new SQL files.

## Backlog (user asked, not done yet)
- P0 Mobile profiles: back button inside someone's activity/stats should go back, not close profile.
- P0 Space popup drag: only top blank area moves it; grab line drags down to minimize/close; snap-back/close indicator when moved.
- P0 Games filters missing on What's Next / This or That heroes; allow like/dislike for them.
- P1 Magic Markup: apply theme to ALL or selected pages; mobile toolbar tooltips + labels in overflow menu.
- P1 Settings page reorganization (customizations scattered).
- P1 Instrum: audio tracks above beat tracks; full DAW mode (import/cut/arrange).
- P1 Numerology: ask for full real name (first/middle/last) with accuracy warning.
- P1 Users tab: browse grid of all accounts, new/old filters, add/block from list, block + report functions.
- P2 Test-report leftovers: Models teaser X overlaps "Take a peek"; Replay mobile cropping; use display name in Replay kicker.
- Last: Magic Markup desktop sidebar/top-bar customization.

- 2026-12: Quick sign in redesigned Snapchat-style: the saved-account picker fills the sign-in popup, swipe sideways through up to 3 recent accounts, tap one and enter the password only (p9zzzsg). Sign-in/out loading screen uses the Treesh top-bar logo (p9zzzse). Test: tests/_qs.py 15/15.

## Dec 2026 update
- Mobile popups (p9zzzso): queue-style sheets between top/bottom bars, back arrow + cover/icon + title, own scroll body, page slides out left, swipe right / bar tap close, top bar pinned, tracks toast height, player-aware (sits under NP header). Desktop unchanged.
- Treesh Connect (p9zzzsq): Cast Web Sender SDK (Default Media Receiver, sender-driven queue), AirPlay (webkitShowPlaybackTargetPicker), Remote Playback API fallback, in-player sheet, unsupported/mirroring help, cast metadata + absolute mediaSession artwork. Tests: tests/_tc.py (stubbed SDK) 31/31.
- Double-tap own profile name/bio/avatar/banner/status/song to edit (p9zzzsr). tests/_pfq.py.
- Settings: Surface colors removed, transparent tabs bar. Magic Markup More menu labels fixed. Splash greeting fades out; smoother splash exit. Instrum sticky transport: no black block. iOS PWA profile bottom offset uses fixed-layer height.
- OG/Twitter preview image -> https://ik.imagekit.io/treesh/IMG_7897.png (1254x1254).
## Backlog
- P0: PhotoCap -> full photo+video media studio (multi-track timeline, trims/splits, transitions, titles, keyframes, color looks, speed, music, export) — designed, NOT built yet.
- P1: Face ID password fill; Remaining popups with duplicate headers (iteration_41); Song info popup title outside player.
- PhotoCap Studio video editor (p9zzzss): launcher Photo/Video modes; multi-track timeline (T1,V2,V1,A1,A2 + add tracks), move/trim/razor/split/ripple/duplicate/markers/snap/zoom, undo/redo, 7 transitions, 7 animated title styles, motion keyframes, 12 looks + 9 adjustments, speed/volume/fades, freeze/save frame, Treesh songs as music, autosave (IndexedDB), real-time MP4/WebM export. tests/_vs.py (mobile 24/24, desktop 25/25).
- Cast queue: Up next sent to receiver via queueLoad; Treesh follows receiver auto-advance (tests/_tcq.py).
- Face ID password fill already existed (p9zzzsg qbGo).
- Open video studio findings (iteration_42): project-setting undo, media-bin delete undo, loop reset after export, export first-frame lag, title opens Motion tab, close returns Home, MM:SS:FF timecode, mobile A1/A2 visibility, full-length songs on A1.

## Dec 2026 — polish + lazy chunks + popup sweep
- Video Studio polish: undo covers project shape/fps/bg + media-bin deletes (blobs purged on close), loop restored after export, export recorder pauses while media buffers (no frozen first frames), titles open Text tab, close returns to PhotoCap launcher, Escape never closes studio, MM:SS.FF timecode, Shift+S split, range arrows don't nudge clips, recent delete confirm, songs trimmed to video length, mobile shows all 5 tracks + shorter sheets.
- Video templates: Reel (9:16), Lyric video (16:9, timed lyrics), Album teaser (1:1, cover art + OUT NOW) from launcher card or studio Templates tab; tests/_vst.py.
- Unified range sliders (p9zzzst.js/css, class .rx auto-added; colour-gradient sliders excluded).
- PhotoCap + Instrum load on demand: lazy_build.js (run by patch_p9.py, LZ_OFF=1 to skip) cuts them into single_html/chunks/{photocap,instrum}.js, stubs + sync loader + idle prefetch; config lazy_chunks.json (_guard list for no-op stubs). export_main.py ships chunks/.
- Lyrics: "All lyric tags" in mobile Lyrics options menu + "Lyric tags" button on desktop lyrics card.
- Popup/profile sweep (p9zzzsu.js/css): edit profile + notifications fit between bars on phones; notifications restyled as a phone sheet (back arrow, swipe right, page steps aside); profile ⋮ menu as sheet; Close/Cancel rows removed in sheets; wallpapers header swipe; Escape in focused dialog inputs; double-tap + Status fixed; sheets animate page away smoothly (viewIn fill fix) with no first-frame flash or downward drift; bottom-nav taps from another user's profile navigate.
- Known open: desktop Escape closes Edit profile with unsaved text; history.back doesn't close sheets; status input needs a scroll in the phone tray.
- Dec 2026 (cont.): chunks also embedded in index.html as inert <script type="text/plain" id="lz-*"> (works even if chunks/ isn't uploaded); studio entry pages single_html/studio/{photocap,instrum}.html (build_studio_pages.py, run by patch_p9.py) redirect to /?studio=… which opens the studio in-app (p9zzzsw.js); export ships studio/. LyricFlow start screen redesigned (p9zzzsw.js/css). Player title marquee + tap for full title 10s (p9zzzsv.js/css, desktop too). Notifications: phone actions live in the top bar (pfbSrc kind 'nt'), back + title on one row, summary under title. "Your Music Studio" renamed "My Music".
- ROOT CAUSE (Studios frozen on iOS): synchronous mshDecorate inside a MutationObserver stopped Tailwind CDN (WebKit) from generating classes for new popups, so `.pm-bd` lost `z-[210]` and the page (`.gl-main`, z-10) sat on top and swallowed every tap. Fix: decorate back on rAF, first-frame hidden via CSS (mshReveal), and static z-index CSS for `.pm-bd.z-[210]/[240]` (p9zzzsu.css). Verified with Playwright WebKit (z-index 210, LyricFlow tap works). NOTE: headless WebKit here renders ~1fps, so animation-dependent checks are unreliable; WebKit is installed at /pw-browsers (PLAYWRIGHT_BROWSERS_PATH=/pw-browsers).
- Notifications: prefs page has back only (no X); top bar shows no "Inbox" text.
- Blur: What's new track no longer will-change (Safari blur bug); glass buttons blur; solid fallback via @supports not + html.no-blur.
- PENDING (requested, not started): performer-pill themes in Player Theme > Lyrics section (many styles, shown on ALL lyric themes, themed), new performer-pill settings replacing the old ones.

## Dec 2026 — Performer pill countdown, Song Map rename, back-gesture fix
- Performer pills: new "Part countdown" option (Off / Last 10s / Always) in Player Theme > Performer pills and Settings panel; ring + seconds left in the current part, pulses red in last 5s (p9zzzsx.js/.css, perfOpts().cd). Test: tests/_ppc.py 8/8.
- Lyrics menu item renamed "All lyric tags" -> "View Song Map" (also desktop button + dock).
- Back gesture: popstate consumption now gated inside base router listener via window.__bkPop (fixed profile quick-edit regression). tests/_bk.py 9/9, _pfq.py 7/7.

## 2026-12 iteration 43 fixes
- Name auto-fit now measures correctly on fresh load (own profile H1); top-bar profile title excluded from auto-fit (was collapsing to 0.4 zoom).
- Mobile notifications top bar: Back (Close) button restored next to menu; menu labelled "Notification options".
- Open from iteration_43: desktop settings tabs overflow bar; profile-button click swallowed after 3s hold; double-click also opens own profile under tabs panel; Replay gift heading overlaps header on mobile.
- NEXT (user request): music player lyrics + player theme upgrades.

## 2026-12 Song Map replay + mobile fixes (p9zzztd.js/.css)
- Song Map: per-part replay loop button (lyt-loop-k), multi-select mode (lyt-select-toggle -> pick parts -> lyt-loop-selected) loops picked parts in order; floating "Replaying" chip with stop (lyl-chip / lyl-stop). Stops when song changes or user seeks away.
- Mobile: notifications top bar shows Treesh logo (topbar-nt-logo); profile panel no longer runs under bottom bar when mini player present (pfBars measures nav row + re-measures after open); banner/photo edit sheets opened over profile now have a solid background.
- Test: /app/memory/tests/_lyl.py

## 2026-12 remaining fixes
- Desktop settings tabs fit their bar (safe centering, tighter padding, scrollable fallback) at 1280/1440/1920.
- Profile button: hold no longer swallows the next press; double press opens tabs without leaving own profile open.
- Replay gift slide on phone starts below the Replay header.
- Test: /app/memory/tests/_rf.py

## 2026-12 Player theme backgrounds + Lyric Show (p9zzzte.js/.css)
- Player Theme > Background: Original, Moving gradient (album colours), Blurred art + grain, Music waves (react to analyser), Solid colour (swatches + any colour). Live on the player behind the sheet. LS treesh_np_bg.
- Lyric Show (#lsh canvas): "Animated" looks Spotlight (artist photo, per-singer), Poster (giant words, photo-filled word), Orbit (lyric circles artist photo, beat pulse), Warp (star tunnel), Kinetic, Glitch. Backgrounds Gradient/Blurred/Waves/Solid. Controls prev/play/next + seek, auto-hide. Save video: whole song / this part / 30s (MediaRecorder).
- Entry points: Player Theme lyrics section ("Animated" row), lyrics menu item "Lyric Show" (lyrictool-lsh-open), desktop lyrics section button.
- Karaoke: smooth per-letter fill driven by audio.currentTime (class .kz, --f var).
- Mobile sheets over full-screen overlays (studios etc.) get a solid background (.msh-solid in p9zzzso).
- Test: tests/_lsh.py (38/38)

## 2026-12 Practice speed + Clean lyrics (p9zzztf.js/.css)
- Song Map replay: speed 0.5x/0.75x/0.9x/1x (pitch kept) in replay chip (lyl-speed-*) and Song Map replay bar (lyt-speed-*); stopping replay or changing songs returns to 1x.
- Clean lyrics: Off / F*** / #$%! / **** — Player Theme lyrics section (nps-clean-*), Settings under Performer pills (settings-clean-*), lyrics menu toggle (lyrictool-cln-toggle). Same-length masking keeps karaoke timings; LyricFlow editing always gets the real words; LS treesh_clean_lyrics.
- Tests: tests/_psc.py, _psc2.py
- Roadmap next: Equalizer overhaul, Light Mode audit, album redesign, notifications updates, polish/QA.

## 2026-12 Album/EQ/notifications/settings/game pages (p9zzztg, p9zzzth, p9zzzti)
- Album page = in-app route #/album/<key> (top bar, sidebar, bottom bar stay), hero with tilt cover + vinyl, track list with now-playing bars, artists row, more albums. Back button (album-close).
- Equalizer: Easy preset tiles with mini curves, Quick tone (Bass/Mids/Treble), draggable live curve that breathes with the music, animated preset transitions.
- Notification links: puOpen/newsOpen route ?song= (plays + opens player), ?artist=, ?album=, ?playlist=, #/view/param; treesh.app links handled in-app; DB rows' data.url/link now kept.
- Settings: Performer pills + Clean lyrics moved to "Player & sound" tab. Performer pill colour overrides (Text/Names/Badge/Pills, Auto or any colour) on every style + automatic contrast fixer.
- Lyric Show: real singers per part (lysmParts artists, "A & B"), "Artist photo" background option; other backgrounds now work (photo becomes a framed portrait).
- Confirm dialogs (.pm-alert) are never turned into full-height phone sheets (LyricFlow discard height bug).
- PhotoCap: popups (export etc. in #vs-ov) are phone bottom sheets; import hardened (IndexedDB + audio peak decode timeouts, big files) — live import tested OK on Chromium; awaiting user device details if still failing.
- Game info = full game page (banner, logo, Play, stats, About, More to play), bottom sheet on phones.
- Song Map replay pill docks above the mini player / bottom bar when the player is closed.
- Desktop full screen: top bar hidden whenever player covers the screen; watermark logo shown bottom-right in full screen.
- Tests: tests/_aeq.py, _r5.py, _r6.py, _lsh3.py
- Pending: new Lyric Show looks built around animated artist photos (user said do LAST).

## Dec 2026 update
- Notebook lyric theme: active line text wrapped in .nb-ink span; marker sweeps across words row-by-row paced to line duration (p9zzztk.js/.css)
- Lyric multi-select redesign: count/select-all/done pill + bottom action bar with bulk Favorite (p9zzztk.js/.css)
- LyricFlow "Transcribe with AI": free on-device Whisper (transformers.js, Xenova/whisper-base.en) writes + times lyrics into LRC box (p9zzztl.js) — model run not verified in preview
- Surprise: Chameleon colours — app accent follows playing song's cover palette; toggle in Settings → Player & sound (p9zzztm.js)
- Still pending: PhotoCap video timeline/templates, album page redesign, game pages, Lyric Show collaborators/backgrounds, notification actions, discard-modal sizing

## Dec 2026 - PhotoCap fixes, album page, lyric selection, Your Woodz
- PhotoCap video: waveform size bug (#vs-root svg rule shrank them to 17px), preview canvas height on same-width shape changes, mixed imports keep good files + "x of n" progress, timeline auto-fits after import, add-track sheet instead of browser prompt, all desktop tabs visible, new templates Photo memories (4:5) + Night recap (9:16).
- Album page: real track lengths (plsMeasure), your plays, credits, bio read more, per-track menu, smaller phone hero; now-playing marker fixed when sorted. (p9zzztj/p9zzztg)
- Lyric selection: one dock under the lyrics (count, select all, done, favorite/copy/note/fix/card), never covers text, shift-click range. (p9zzztk)
- NEW Your Woodz (p9zzztn.js/.css): canvas forest grown from playCounts; daily mystery song (+15), 5 fireflies, campfire streak, spirits at 1/5/12/25/45 trees, postcard. Cards on Home (switch in Settings > Player & sound) and Game page. Data is per device: LS treesh_woodz, treesh_woodz_hue.
- Chameleon colours now OFF by default.
- Test: tests/_wz.py m|d (run build_sbtest.py after patch_p9.py)
- User asked to stop work on the notebook highlighter (assumed working, never confirmed by them).
- Next: game pages, Lyric Show collaborators, notification actions, LyricFlow discard modal; Whisper transcription still unverified.

## Dec 2026 - Game pages, Lyric Show collaborators, settings + player theme reorganized (p9zzzto.js/.css)
- Game pages: root cause of blank screen = Back while a game was open changed the page underneath but left the game overlay up (view stays visibility:hidden via cv-hide), and leftover back presses closed the next game. Now 'gf' is in BK_LIST, so Back closes the game first. #/game/<key> links resolve to the game page; unknown games show a friendly page; 320px header overflow fixed.
- Lyric Show: every singer on a part gets a photo (split photo in Spotlight/Orbit/Glitch, polaroids in Poster, rings in Warp, tiles in Kinetic; initials when no photo). Toggle 'Artist photos on/off' in show controls (LS lsh.faces, default on).
- Settings: menu hub (9 topics) -> one topic -> collapsible sections. Phone: hub then topic with All settings/back; desktop: menu left, topic right. Mapping in STN. Header Settings button always opens the hub.
- Player theme sheet: tabs Player / Buttons / Lyrics / Singers; long style lists show 6 + Show all.
- Test: tests/_st.py
- Lyric Show 'Full-screen artist' background (lsh-bg-photo, was 'Artist photo'): fills the screen in all looks incl. Warp, splits for two singers, independent of 'Singer photos' toggle.
- Verified by testing agent, test_reports/iteration_44.json. Open minor finding: unknown #/game/<key> falls back to the games list without a message.

- Fixed: Privacy Policy, Terms of Use and Help Center share GAME_BY_KEY only so they can open in the game frame. They are flagged doc:true; anything listing GAME_BY_KEY must skip g.doc (More to play, Replay stats, game links). Test: tests/_leg.py

## Dec 2026 - Spinxi, notification taps, PhotoCap Video on iPhone, Home changes
- Spinxi DJ mixer (p9zzztq.js -> chunks/spinxi.js; launcher in p9zzztp.js). '_ext' in lazy_chunks.json = never embedded or prefetched, so chunks/spinxi.js MUST be on main. AudioWorklet decks, 3-band EQ, filter, 6 effects, loops, hot cues, scratch, sync, automix, recording, samples, own files in IndexedDB treesh_spinxi. Landscape only (rotate screen in portrait). Test tests/_spx.py c|w.
- Notifications (p9zzztp.js): app notes store it.go; ntRoute handles song/artist/album/playlist/game/view/studio; pushes open their target; sw-push.js leaves the tapped link in cache 'treesh-tap' in case the message is missed.
- PhotoCap Video: file input is attached to the page and clips are unlocked in the play tap (iOS). Live site had no chunks/ folder and an old version.json.
- Your Woodz is OFF on Home by default (new key treesh_woodz.onHome). What's New carousel: only game slide is Don't Get Caught.
- GitHub handover: python3 export_main.py -> /app/to_main + to_main.zip + TO_MAIN_LIST.md

## Dec 31 2026 - Smoothness, page transitions, What's New sheet, MySpace profiles, legal pages (p9zzztw.js/.css)
- What's New sheet redesigned with the icon of its page; Icons nav uses a people icon; FREA! updated Dec 31, 2026.
- Page change: NO blur (user found it laggy). Visible blocks fade up and out, new ones rise in; opacity + translate only.
- Welcome screen waits for the loading screen and animates in/out over the blurred app. Lyrics Options sits by the player theme button; label only with Button titles on.
- Profiles: headline, scrolling message, details, interests, name styles, page effects, cursors, photos, YouTube video, blog, comments wall, view counter.
- Comments + view counter NEED supabase_update_p9zzztw.sql run in Supabase (also appended to supabase_all_in_one.sql). Tested only against the mock database.
- Privacy, Terms, Support pages updated Dec 31, 2026.
- Tests: tests/_new.py, _n2.py, _n3.py, _pf.py. Not measured on a real iPhone 11.

## Dec 31, 2026
- Letters (p9letters.src.js/.css, letters.src.sql -> run gen_letters.py, then patch_p9.py): composer, animated envelope, preview, toss/read/report/reply, 30-day expiry for unread. Rules live in SQL (treesh_text_check, treesh_adult; unknown birthday = under 18). NEEDS supabase_all_in_one.sql run by the user.
- Comments: owner always approves, no links/HTML/strong language, style tools; default who = everyone signed in.
- Profiles redesigned (p9pfx.js/.css), welcome redesigned on phones, default name "Friend", avatars locked 1:1, Don't Get Caught updated Dec 31 2026.
- Shop: sideways scroll and hidden payment sheet fixed. Tests: tests/_lt.py, _ob2.py, _shop.py, _fin.py, tests/letters.sql (Postgres on /tmp/pg:5599).
- Not verified: LyricFlow audio transcription end to end; translations need native-speaker review; no real iPhone test.

## Dec 31, 2026 - Unstyled site, PhotoCap Video on iPhone, main handover
- Unstyled site cause (from user screenshot): layout depended on cdn.tailwindcss.com; when it fails the page loses its layout. patch_p9.py now compiles Tailwind 3.4.17 (tw.cfg.js, tw.in.css) into <style id="tw">. Class names built from string pieces are NOT picked up: write full class names. Compare test: tests/_tw.py (needs the old build as single_html/_cdn.html).
- Main had chunks/photocap.js's content uploaded as studio/photocap.html, and an old chunks/photocap.js, so PhotoCap fixes never went live.
- PhotoCap Video: song menu above the editor, import retry, templates open the file picker, clips show thumbnail until their frame loads. Passed in WebKit with the iPhone 11 profile (tests/_pv2.py), not on a real iPhone.
- LyricFlow tool row is one matching grid (p9pfx.css). Your Woodz removed from Home and Settings, still under Games & Things.
- User wants current main (treeshwoodz/treesh) as the base: always fetch it first with export_main.py --check.
- Voice (p9vx.js/.css): vxSnap counts only visible app changes (page, theme, accent, overlays, modals); shrinks on those, stays small until tapped, never auto-closes. Mic waits for the previous session to end before restarting, reopens after each reply unless music is playing or the user typed. "Listening" only shows once audio starts. Test: tests/_vx.py (fake mic that goes deaf on overlap). Not tested on a real iPhone.
- LyricFlow tools: one row, equal size, one colour per tool (p9vx.css).
