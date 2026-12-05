# Phase 9 progress (current fork) — read me after a context reset
User approved order: Undo/Redo -> Starlites admin edit -> Announcements (open/Edit/End, SQL+push.mjs) -> Photocap Pro -> Icon/MAD check + small fixes -> full test -> export to_main.
Later user asks (Dec): (a) fix chat-theme duet scroll bug [DONE], (b) new splash [DONE], (c) remove intrusive popups (What's New popups + Eco mode popup);
for What's New add a per-page/modal button/indicator users press to view what's new; once viewed the indicator hides.

DONE
- p9zzx.js/.css: LyricFlow undo/redo (shared history 100 steps, Ctrl/Cmd+Z, Ctrl+Y/Shift+Z, beforeinput historyUndo), Verses panel redo, phone "More" menu (Import/Export). Test: tests/lsundo.py (m/d) 40/37 pass.
- p9zzw.js: chat theme duet scroll fix (lyOwnScroll hook via patch_p9 rep 'lyownscroll'; alt rows reveal tolerance .15; receipt moves; refreshLyricLine dedupe). Test: tests/chatscroll.py (m/d) 9/9.
- Splash redesign in index.before_p9.html (chrome wordmark rise, aura, scan line). Old reps spbg/spjs/splashlight removed from patch_p9.py. Test: tests/splash.py [m|d] [l] [rm] [#hex] [seek].
- p9zzy.js/.css: admin Starlites editor (moderation Content row + own Stats Edit button; add/remove or set exact, reason, confirm; device applies mod_edits.stars_ops once by op id; staff notif copy), announcements full view (nv), Edited tag, admin Recent View/Edit/End, treesh_news_v2 sync (edited/ended). SQL: supabase_update_p9zzy.sql (validated on local PG15). push.mjs url ./?nt=n<id>. Test: tests/stars_news.py (m/d) 40/40.
- p9zzz.js/.css: no What's New auto popups (wnMaybeAuto no-op) and no Eco popup (ecoNotice no-op). Pages (library/artists/instrum/game/settings) get a 'What's new' pill at top of #view; player + LyricFlow get a sparkles icon button next to close. Tap -> wnOpen + mark seen + hide. Setting renamed 'What's New buttons'. Test: tests/wnpill.py (m/d) 29/28 pass.
- p9zzz.js also: Auto theme (Dark/Light/Auto, live follow), swipe-away mini player keeps your spot (treesh_park), Instrum dark glow (css). Tests: autotheme.py 16/16, pcpro.py 20-21/0 (+ light fix html.theme-light #modal2 .ps-root), madcheck.py 10/0.
- p9zzzz.js/.css: share-link guests (no profile): no welcome on arrival; gates (closeNP, dismissMini, next/prev manual, loadIndex/playSong song change, navigate off shared route, openSearch, openProfile, sxOpenProfile other, sxClose for ?u) -> welcome slides in (gs-in), Skip/finish -> replays the blocked action; then LS treesh_gs reminder card (top, snooze 15 min, interval 20s). Tab title dtSync. shareUrl(): ?song=&view=details / ?artist= (rewritten to #/song|#/artist before init). Tests: guestshare.py d/m 34/34, guestprofile.py 14/14.
- Edge fn single_html/netlify/edge-functions/share-preview.mjs (OG/title rewrite for ?song/?artist/?u, streams body; uses get_user_profile anon RPC). Added to export_main OWNED. Test: node tests/share_preview_test.mjs 20/20.
- p9zzzy.js/.css: fmtNum -> 1K/1.2M/1B/2.5T (floor), [data-star-count] tap toggles full number (MutationObserver decorates); global desktop wheel -> sideways rows (skips if a vertical scroller can take it; snap rows page-scroll). Nav-bar notifications on <1024px: topbar grows (padding-bottom anim), card absolute at bottom, veil, header height pinned so content doesn't jump. Tests: numwheel.py 10/10, navnotif.py m/ml/d pass.
- Guest reminder moved to bottom above mini/nav (gsrPos measures).
- QUEUE (user, in order): splash exit seamless for returning users; iPhone 11 PWA not full height (fine with ?query); (done: Starlites nums, wheel, nav notif, reminder bottom); iframe modals: refresh btn, no fullscreen on mobile, one expand/shrink toggle; then full regression + testing agent; export (main index.html/version.json = older copy of ours -> --trust).

NOTES
- /tmp is wiped on pod restart: rerun `python3 export_main.py --check` then copy /tmp/treesh_main/content/{songs,lyrics,icons}.html to /tmp/live_*.dot.html.
- Playwright exe: /pw-browsers/chromium_headless_shell-1248/chrome-headless-shell-linux-arm64/chrome-headless-shell
- Background subshells: use absolute paths (cd doesn't carry into `( ) &`).
- Local PG check: su postgres initdb /tmp/pgd/data, port 5499, stub auth/storage schemas, then all_in_one + push + updates. News table is public.announcements.

## Dec 2026 batch (in progress)
- DONE (local): game frame refresh btn (gfReload), single Expand/Shrink toggle, fullscreen only desktop (gfCanFS), blog refresh; app entrance p9zzzx.js (WAAPI appEnter on splash exit, any page/overlay; no-cache path keeps splash until catalog) tests/appenter.py 12/12.
- TODO J: ALL notifications in top bar by default (incl. update banner p9zzg verShow); replace setting notif-nav with "Notifications in the bottom bar" (mobile-nav grows upward, card above its buttons); desktop always top bar. Fallback floating toast if bar covered by overlay.
- TODO K (user answers): desktop NP keeps top bar + sidebar visible (NP fills main area); NP scrolls down to Lyrics, details/metadata, Queue, More from artist, Similar tracks; NP buttons (lyrics/queue/info) scroll to those sections on desktop. Mobile queue modal gets More from artist + Similar tracks sections.
- Then: testing_agent for all reported bugs (wheel, nums, nav notif, reminder bottom, game frame, entrance, J, K).
- DONE (local): J bar notifications (p9zzzy NB top/bottom, sticky update banner, setting toggle-notif-bottom; tests/navbars.py 28/28); island unfurl animation for all alerts; bottom bar padding fixed (gl-on > div padding leak).
- DONE (local): K desktop docked player p9zzzw.js/.css (dnp*: sections lyrics/details/queue/more/similar, tabs+mini chip on scroll, lerp wheel scroll, IO reveals, parallax hero, header z-61, #view hidden while docked, nav closes NP); queue drawer qx-more sections; L mini player docked in phone bottom bar (mdk*, setting toggle-mini-float); M desktop labels (dlApply on top bar, NP acts/top, game head).
