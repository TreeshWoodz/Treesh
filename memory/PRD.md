# Treesh M.A.D. (Manage & Direct) — PRD (formerly Song Coder)

## Original problem
Make the Treesh song coder tool (live at https://treesh.app/tools/songcoder) way better and polished. Keep it ONE file (saved to GitHub). Ability to update Treesh's music catalog (https://treesh.app/content/songs → repo file content/songs.html) automatically after pressing an upload button. Follow-up: make it fit on mobile screens.

## User choices
- Repo TreeshWoodz/Treesh, branch main, catalog content/songs.html, tool lives in Tools folder
- Publish: GitHub token in-browser (localStorage), BOTH modes: Pull Request (review) and direct commit (go live)
- Media: Cloudinary unsigned preset upload AND paste URLs; read ID3 tags/artwork from MP3
- Catalog: add + browse/edit/delete
- Design: keep Treesh look (dark #0a0a0b, purple #9328ff, Manrope + Special Gothic Expanded + Doto) from main app index.html

## Architecture
- Deliverable: /app/Tools/songcoder.html (copy of /app/frontend/public/songcoder.html) — vanilla JS, CDN: lucide, jsmediatags, Google Fonts
- GitHub REST from browser: contents GET/PUT (sha), git refs, pulls; conflict retry on 409
- Catalog edit is surgical: raw <ul class="song"> blocks located in file text (comments skipped); unknown attrs/class preserved
- Preview-only test harness: /app/backend/server.py mocks GitHub at /api/mockgh (NOT part of deliverable); /app/frontend/public/content/* snapshot for read-only mode

## Implemented (2026-06)
- Compose: media dropzones (Cloudinary auto-upload w/ progress or link paste), ID3 autofill, roster-linked artist IDs, featured chips, genre/mood chips, date picker, credits, YouTube ID extraction, bio, badges; live preview + audio play; code viewer/copy; draft autosave; duplicate warning; validation; Ctrl/Cmd+Enter
- Publish: Review (PR) / Go live toggle; success/error modals; pending PR strip
- Catalog: search/filter/sort, play, edit, delete
- Settings drawer: token, owner/repo/branch/paths, Cloudinary, API base, test connection
- Fully responsive (mobile/tablet/desktop) — tested iteration_1 & iteration_2 (100%)

## Iteration 2 (2026-06)
- Release countdown: 'Drops on' datetime -> data-release="ISO+offset" on the song; preview + catalog show Dropping soon badge & live countdown (main app must read data-release and lock playback; user handles main app)
- Artists tab: roster grid (photo, role, id, location, cashapp, song counts) + New artist drawer (photo/background drop or URL, bg position, location, bio, Cash App, role) -> inserts <article class="artist"> at top of content/icons.html with next id
- Catalog reorder mode: drag (SortableJS) + top/up/down buttons; saves via Review/Go live; preserves comments/gaps
- Mode toggle synced across publish dock, reorder bar, artist drawer
- Tested iteration_3 (100%)

## Iteration 3 (2026-06)
- Artists: edit (prefilled drawer, in-place replace, unknown attrs preserved) & delete (warns about linked songs)
- Pin to top: one-tap pin on catalog cards (Review/Go live)
- Lyrics Studio tab (content/lyrics.html, served at /content/lyrics): song list w/ Synced/Plain/None status, Write mode (textarea, [Section] headers), Sync mode (tap/Space to stamp, undo, manual mm:ss.xx edit, per-line explanations, live karaoke highlight), save via Review/Go live, collapsible Lyrics code + Copy code
- Settings: Lyrics file path
- Tested iteration_4 (100%); lyrics copy-code self-tested

## Iteration 4 (2026-06)
- Artist form: collapsible Artist code panel + Copy code (new & edit)
- Bulk import: multi-file drop on Compose audio zone or Bulk import drawer; per-file ID3 read (title, artist+feat, album, genre, year, artwork), Cloudinary auto-upload when configured, Apply-to-all shared fields, per-item edit/preview/remove/send-to-Compose, duplicate warning, one commit/PR for all ready songs
- Tested iteration_5 (100%); live dup-chip nit fixed

## Iteration 5 (2026-06)
- Bulk credits: shared Written/Produced/Mixed by in Apply-to-all + per-item credit inputs; carried to upload & Compose
- Projects tab: groups catalog by data-album; editor (title, artist, cover=first track default, date=earliest default, slug, description, tracklist reorder/remove), live iframe preview, publishes standalone playable page to projects/<slug>.html (treesh.app/projects/<slug>) via Review/Go live; Copy code; Published status check
- commitFile supports creating new files; Settings: Project pages folder
- Tested iteration_6 (pass); mobile project editor overflow fixed

## Iteration 6 (2026-06)
- Renamed to "Treesh M.A.D." (Manage & Direct) — title, brand, all UI/PR text (file still Tools/songcoder.html; branch prefix songcoder/ kept)
- Models tab ("The Board") -> content/models.html (served /content/models), icons-style <article class="model"> blocks
  - Attributes: identity (division, board, age, pronouns, location, agency, availability, travel), measurements in cm+in (height/bust/waist/hips/inseam + height-ft), sizes (shoe, dress, suit, shirt, pants, bra), look (hair color/length/texture, eyes, skin tone, ethnicity, tattoos, piercings), work (experience, categories, skills, languages, credits), links (instagram, tiktok, portfolio, video, email), bio, headshot, photos (pipe list), digitals (pipe list)
  - Form: ft/in <-> cm toggle, category chips, validation, photo uploader (Cloudinary), link add, batch link import (URLs/HTML), tile kind toggle/headshot/reorder/remove, code panel + copy; add/edit/delete via Review/Go live; file auto-created
- Tested iteration_7 (100%)

## Iteration 7 (2026-06)
- Models saved as <div class="model" data-model-id data-name data-model-sort="[data-model-id]" data-bg data-bg-pos ...> (balanced-div parser; legacy article still readable)
- Scout filters: height min/max, board, city, availability, category + count + clear
- Comp cards: 5.5x8.5in front/back printable page (Print/Save PDF), Copy code/link, publish share page to models/<slug>.html (treesh.app/models/<slug>); Settings: Comp card folder
- Nav fix: 6 tabs equal width at all sizes (mobile icon+label, 761-1280 full-width 2nd row, >=1281 equal grid)
- Tested iteration_8 (100%), iteration_10 (nav)

## Iteration 8 (2026-06)
- Mobile nav (<=760px): inactive tabs icon-only, active tab expands with label; title/aria-label on tabs; 320px brand row compacted
- Draft autosave (localStorage): new song (treesh_songcoder_draft_v2, "Draft saved" pill, restore toast), per-song edit drafts (treesh_mad_edit_draft:<title|artist>, catalog "Draft" badge, Cancel edit confirms discard, cleared on save), model drafts (treesh_mad_model_draft:new|<id>, autosave status + Discard in drawer foot, "Resume draft" button, card "Draft" badge, cleared on save)
- Tested iteration_12 (nav/song drafts) + self-test (model drafts)

## Iteration 9 (2026-06)
- Draft Shelf: top-bar Drafts button + count badge -> side panel listing all song/model drafts (thumb, title, type, time, Resume, 2-step Clear, Clear all); missing song/model -> "not found" + Load as new
- SECURITY: no GitHub token in the browser. New Netlify Function /app/netlify/functions/github.mjs (path /api/github/*): passcode login (MAD_PASSCODE, timing-safe, 5 tries -> 15 min lock per instance), HMAC-signed HttpOnly Secure SameSite=Strict 30-day cookie, sign out, origin check, repo locked (MAD_REPO default TreeshWoodz/Treesh), allowlisted GitHub calls only
- Frontend: Settings = Secure sign-in (passcode/sign out) + Repository (branch/paths); legacy saved token auto-removed with toast; all GitHub calls via /api/github/repo
- Mock backend mirrors the function (/api/github/session + /api/github/repo/*), seeds content/models.html; passcode in backend/.env MAD_PASSCODE
- Tested iteration_13 (shelf), iteration_14 (secure sign-in, 17 backend + all frontend flows)

## Backlog
- P1: Lyrics editor for content/lyrics
- P2: Main-app patch to honor data-release (badge + playback lock)

## 2026 — Storage-loss investigation (main app, treesh.app)
- M.A.D. never clears storage. Icon updates only rewrite content/icons.html, and nothing in the main app wipes storage when the catalog changes (checked on live treesh.app: data survives a reload with the new icons file).
- Most likely cause: iOS evicted storage for the home-screen web app. The app never asked iOS to keep its storage.
- Patched main app saved as /app/deliverables/index.html (based on live treesh.app index):
  - Asks the browser for persistent storage at startup (navigator.storage.persist)
  - "Erase everything" now removes only Treesh-owned keys (treesh*, frea_, chainz_, vocotap_, voco_, nects_) instead of the whole localStorage/sessionStorage
  - Closing or cancelling a confirm dialog clears the pending confirm action, so it can't fire later
- Noted: artist #17 Jay Saulx is missing from live content/icons.html
- Pending (user deferred): end-to-end testing of Blog Coder, banner previews, PR Status, Sign-in Activity

## 2026-10 — Banner position fix + publishing (LIVE)
- Root cause: treesh.app ignored data-bg-pos-mobile and applied the old desktop px values (e.g. "center -200px") on every screen, pushing photos out of the frame.
- index.html on main: bnPosPct/bnPosFit/bnAttrs. Phones (<640px) use the Mobile value, larger screens use Desktop. px values are converted to a clamped % using the image's real size. Model heroes now use data-bg plus their bg positions.
- M.A.D.: pctPos is the same math as the site, the preview fits px values like the site does, drag starts from the fitted value, and the quick buttons are % (upper/lower).
- Published with the GitHub contents API (memory/gh_put.py, token from env only, never saved):
  - main: index.html, tools/mad.html (treesh.app/tools/mad), package.json (@netlify/blobs), netlify/functions/github.mjs (activity + Blobs lockout)
  - songcoder: Tools/songcoder.html, netlify/functions/github.mjs
- Patch script for the main index: memory/patch_main_index.py. The file uses CRLF line endings; always fetch the latest main index before patching.
- Verified live: /api/github/session returns activity:true (Blobs working); banners use mobile/desktop values.

## 2026-10 — Sign in with GitHub (LIVE, waiting on user's OAuth app env vars)
- github.mjs: GET /api/github/oauth/start?return=<path> → github.com authorize (state cookie mad_oauth, SameSite=Lax, Path=/api/github/oauth, 10 min). GET /api/github/oauth/callback swaps the code, calls /user, checks MAD_GITHUB_USERS (default TreeshWoodz, case-insensitive), issues the same mad_session (with login), logs activity (via github, signin/denied), then returns a same-site HTML hop to <return>?signin=github|denied|cancelled|expired|setup|error. The OAuth token is never stored.
- Session GET now also returns login + oauth (whether it's configured). Passcode compare trims whitespace on both sides.
- M.A.D.: "Continue with GitHub" button (settings-github-signin-btn), setup hint when OAuth isn't configured, ?signin= toasts, activity rows show "Signed in with GitHub · @login" / "GitHub account not allowed".
- Mock (server.py): /api/github/oauth/start skips github.com (?as=<login> to test denied, ?deny=1 for cancel); POST /api/mockgh/oauth/on|off toggles whether it's configured.
- User must create a GitHub OAuth App (callback https://treesh.app/api/github/oauth/callback) and set GITHUB_OAUTH_CLIENT_ID, GITHUB_OAUTH_CLIENT_SECRET (and optionally MAD_GITHUB_USERS) in Netlify (Functions scope), then redeploy.

## 2026-10 — Banner regression + What's New manager (BUILT, user uploads the files)
- Banner regression cause: the user re-uploaded index.html without the earlier fix. M.A.D. now saves % positions (pctString with HERO_BOX), has a "Fix all banners" bulk action (fixBannerPositions), and warns when the live index lacks bnPosFit. Tested: iteration_15 (7/7).
- What's New manager (iteration_16, 9/9): M.A.D. tab "What's New" writes content/whatsnew.json (cfg.wnPath).
  - Popups: managed/locked/hidden/code access, items editor, icon picker, bump version, schedule.
  - Carousel slides: code/managed/locked, full editor, art key or https link.
  - Lint, staged drafts (treesh_mad_wn_draft), publish bar, Site check.
  - Built-in snapshot WN_BUILTIN embedded (taken from the live site: 7 popups, 8 slides).
- Main-site loader: memory/wn_loader.js (sets window.__treeshWN, applies the file over WHATS_NEW/WNU, caches it in treesh_wn_content, supports ?wn-preview=<id>, page:/url: CTA actions, autoPopups master switch).
- memory/patch_main_index.py applies all main-site patches (storage, banner, model banner, loader) to any fresh index.html (CRLF safe).
- Files for the user to upload: deliverables/index.html → main /index.html; deliverables/tools/mad.html → main /tools/mad.html; deliverables/songcoder.html → songcoder branch Tools/songcoder.html. github.mjs and package.json are already live on main.

## 2026-10 — Icon accounts + admin Icon Review (BUILT, tested iteration_18 100%)
- Icons sign in with their Treesh account: M.A.D. reads the Supabase session already in this browser (localStorage `sb-*-auth-token`, same origin on treesh.app) and posts it to /api/github/icon-session. The server checks profiles.verified + profiles.verified_icon (default column fixed from artist_id to verified_icon), or the M.A.D. approved list.
- Icon mode: only Compose, Catalog and Artists. Only their own songs, profile and lyrics are shown. Go live, bulk, reorder, pin, new artist, Repository settings and activity are hidden. Every save opens a PR on icon/<id>/… titled "<Name>: …".
- Server scope (github.mjs iconGuard + mock): files limited to songs/icons/lyrics. Blocks are found with balanced nesting. Other people's blocks must stay identical and in order. Lyric blocks without ids are owned through the icon's song titles. Branch, ref and PR must use icon/<id>/ with base main. GET /pulls is filtered to the icon's own PRs. Merge, close, activity and icon-admin are admin only. Revoke kills existing icon sessions (icon-revoked blob).
- Unverified accounts get an "Ask for Icon access" form (/icon-request).
- Admin "Icon review" drawer (inbox button + count):
  - Changes tab: field-level diff (old → new, image thumbs, lyric line diff), Approve (squash merge), Reject with a note (stored in the PR body as "**Not approved:** note" plus a comment). Icons see the note under My changes.
  - Access tab: approve and link an Icon, decline, or revoke.
- Netlify env needed: SUPABASE_URL, SUPABASE_ANON_KEY (optional: MAD_ICON_TABLE, MAD_ICON_VERIFIED_COL, MAD_ICON_ARTIST_COL).
- Files to upload: deliverables/github.mjs → main netlify/functions/github.mjs; deliverables/tools/mad.html → main /tools/mad.html; deliverables/songcoder.html → songcoder branch Tools/songcoder.html.

## Backlog
- P2: Main-app patch to honor data-release (badge + playback lock)
- P2: Let icons upload audio without a Cloudinary preset on their device (server-signed audio uploads)

## 2026-10: Review alerts, approval notices and Icon welcome tour (BUILT, iteration_19 pass; polling checked live)
- Admin alerts: M.A.D. checks for new icon PRs and access requests every 60 s. A top-bar alert (#rv-alert) and a pulsing inbox badge show anything unseen (seen list in localStorage treesh_mad_review_seen; opening the review drawer marks everything seen). If the browser allows it, a notification fires while the tab is in the background ("Turn on" sits in the review drawer).
- Icon results in M.A.D.: toast when a change is approved or rejected (rejections include the note). The My changes badge turns green with a "New" chip on each row until seen (treesh_mad_icon_seen:<id>). Filter chips read In review / Approved / Not approved.
- treesh.app notices: memory/icon_notify.js is injected before </body> in deliverables/index.html, which was built from the LIVE treesh.app index (it also carries the pending wn_loader). It reads the Supabase session and POSTs to /api/github/icon-updates (new, no M.A.D. session needed), then shows bottom-right cards. Checks are throttled to once per 10 min per tab; seen time is stored in treesh_icon_review_seen.
- Welcome tour: 4 spotlight steps (Artists tab, Catalog tab, Lyrics card, My changes). Shows once per icon per device (treesh_mad_tour_done:<id>). Replay from Settings (icons only).
- patch_main_index.py also injects icon_notify.js.

## 2026-10: Quick reject reasons + email review alerts (iteration_20 pass)
- Reject modal: 7 built-in quick reasons as chips. Tapping stacks them, joined with " · ", plus extra text. Edit reasons lets the admin add or remove reasons and reset to defaults (localStorage treesh_mad_reject_reasons, per device).
- Email alerts via Resend REST from github.mjs: sendAlert/alertHtml run after an icon POST /pulls returns 201 and on a NEW icon-request. /alert-test is admin only. Session GET returns a masked `email`. Netlify env: RESEND_API_KEY, MAD_ALERT_EMAIL=savionce@proton.me, optional MAD_ALERT_FROM (default "Treesh M.A.D. <onboarding@resend.dev>") and MAD_URL. The preview is MOCKED: emails go to /api/mockgh/state emails[] (backend/.env MAD_ALERT_EMAIL).
- Settings → Sign-in section: "Email alerts" box with status and a "Send test email" button (admin only).

## 2026-10: Mobile labels (iteration_21 + fix)
- At ≤760px every icon-only button gets a small word under its icon (span.mlbl, added by a MutationObserver labeller with the MLBL short-name map). Tabs use data-short via ::after; the connection pill shows GitHub/Site/Offline/Icon. The Review/Go live switch shows words. Desktop is unchanged.
- The review alert sits at the bottom on mobile (#rv-alert override fixes the top+bottom stretch bug).

## 2026-10: JukeHost audio option (self-tested)
- JukeHost has NO public API (checked dev.jukehost.co.uk and community docs). Uploads only happen on their website.
- Compose → Audio link now has "Host on JukeHost" (opens jukehost.co.uk/library/upload in a new tab, with a tip toast and a reminder when you return) and "Paste link" (reads the clipboard).
- Any audio link is test-played (Audio preload=metadata): "JukeHost link works · m:ss", a JukeHost-specific fix tip on error, or a neutral note after 15 s.
- Icons get it too. Cloudinary audio upload with no preset now explains that JukeHost is the alternative.
- ImageKit (already built): ikUpload() in songcoder.html plus /imagekit-auth in github.mjs. Needs IMAGEKIT_PUBLIC_KEY and IMAGEKIT_PRIVATE_KEY in Netlify.

## 2026-10: Branded sender, broken link scanner, live diagnosis (self-tested)
- LIVE ISSUE: treesh.app/api/github/session returns no `oauth`/`version`, and /icon-updates isn't routed. The live Netlify function is an OLD github.mjs, so the Resend env vars do nothing until the latest deliverables/github.mjs is uploaded and redeployed. The env var name is MAD_ALERT_EMAIL; MAD_ALERT_KEY is now accepted too if it holds an email.
- Sender: tries "Treesh M.A.D. <mad@treesh.app>" (or MAD_ALERT_FROM) first. If Resend replies "domain … not verified", it retries from onboarding@resend.dev. /alert-test returns {from, fallback}, and Settings shows which sender was used.
- Session GET now returns version (MAD_VERSION '2026-10-09') and a non-secret `features` object {email, imagekit, icons, oauth}. Settings shows a "Server setup" checklist for the admin, or a "Server needs an update" notice when version is missing.
- Catalog "Check links": 4-way concurrent probe (Audio preload=metadata, Image), 20 s timeout = "too slow", missing link detection, URL de-dupe. Results panel has progress, Stop, Check again, Close, and rows with Edit (startEdit) and Audio link. Icons scan only their own songs.
- Note: headless Chromium can't decode AAC/M4A, so two M4A JukeHost tracks (served as audio/mpeg) get flagged in tests; real Chrome and Safari play them.

## 2026-10: Weekly link check, artist image scan, signed audio, page merges (iteration_22 100% + self-test)
- netlify/functions/link-check.mjs is a Netlify Scheduled Function ('0 13,14 * * 1' UTC; it only does the work when it's 9 AM in America/New_York). It calls the exported linkReport() in github.mjs: server-side Range GET probes of every song's audio/cover and artist photo/banner, 12-way concurrency, 22 s deadline. "New since last week" uses the blob link-check-last. It emails only when there are problems. Admin "Email me this report" (scan panel) → POST /link-report always emails. Note: Emergent crons were not used because production is on Netlify.
- The in-app scanner also checks Icon photos and banners (Edit opens the artist drawer).
- Signed Cloudinary audio uploads: GET /cloudinary-sign returns sha1("folder=…&timestamp=…"+secret). Icons are pinned to treesh/music/icons/<id>, max 100 MB. Env: CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET (CLOUDINARY_CLOUD_NAME defaults to treesh). The preset is only a fallback.
- Navigation: top tabs are Catalog (sub-nav Compose | Songs | Projects; icons don't see Projects), Icons (Artists | Models; hidden for icons), Blog, What's New. TAB_OF/SUB_OF live in switchView; tab-compose testid moved to the sub-nav button.
- Settings Repository and Cloudinary sections are admin-only (body.is-admin).
- MAD_VERSION 2026-10-10. Deliverables add deliverables/link-check.mjs → netlify/functions/link-check.mjs.

## 2026-10: Icon-mode button fixes after user report (iteration_23 + 24, 100%)
- LESSON: always re-test icon mode after nav/layout changes (the user caught jank I hadn't tested).
- Fixed: the hidden mode switch left an empty dock column, pushing the publish button off-screen on mobile (body.icon-mode .dock-inner single column). Publish label for icons is "Send for review" / "Send changes for review". The tab highlight now has the right width after sign-in (applyRole → switchView + rAF moveInd). The compose subtitle mentions admin review for icons.
- Icon desktop 761–1540px: the 2 tabs are centered on their own row (max 520px, topbar::after line-break).
- Artist drawer photo/banner dropzones now preview the current or pasted link (wireMiniDrop sync), for admin too.

## 2026-10: Image viewer, Preview as Icon, release countdown (iteration_25 + 26, 100%)
- Image viewer: capture-phase click on main/drawer/modal <img>, the catalog .cv area, or [data-zoom-bg] (artist card banner + photo) opens a fullscreen .lb. Pinch (pointer events), double-tap 1↔2.5×, wheel, +/− buttons, pan when zoomed, swipe-down / backdrop tap (outside the image, 280 ms timer) / Esc / × to close. Body scroll is locked while it's open. Skips buttons, links and dropzones.
- Preview as Icon (admin): review drawer + Settings button → pick an Icon. state.auth becomes a fake icon (preview:true) and state.realAuth is kept. Read-only guards in gh.req (non-GET), cloudUpload and ikUpload. #pv-banner (sticky above the topbar, --pvh) has "Their tour" (doesn't mark the tour done) and Exit. loadPRs filters icon PRs by icon/<artistId>/.
- Countdown: shortLeft() (2d 4h / 3h 12m / 12m 05s) and dropBadge() with data-countdown, ticked every second, switching to "Out now" (.out). Shown on catalog cards, project cards (earliest upcoming track), the compose preview, and PR rows (PR body <!-- mad-release: ISO --> added by the prBody wrapper).

## 2026-06 Sync fix
- Copied latest build to root `Tools/songcoder.html` (was stale Oct 2 version) and created `Tools/mad.html`. All copies now identical (md5 de5d9a2f…).
- Added build stamp (`<meta name="mad-build">`, shown at bottom of Settings) and update banner (re-fetches live file every 5 min + on tab focus/return, compares stamp; Refresh / Later (session skip)). BUMP the mad-build meta on every release. Always sync all 5 copies: frontend/public/songcoder.html, deliverables/songcoder.html, deliverables/tools/mad.html, Tools/songcoder.html, Tools/mad.html.
- v5.4: What's New popup. `NOTES` array (next to update-banner code) holds THIS build's notes; `admin:true` hides a note from Icons. Shown once per device when localStorage `treesh_mad_seen_build` differs from BUILD (first-time devices + Icons due for the tour just get the key set). Reopen via Settings → "What’s new" (s-whatsnew). On each release: bump mad-build meta AND rewrite NOTES.
- LEARNING: when rewriting NOTES via script, end of array is "\n];" — never search for the first "];" blindly (it once deleted 4KB of code). Validate with node new Function on <script> blocks after edits.
- v5.6: Mobile (<=760px) top-right buttons collapsed into #open-menu dropdown (.topbar.menu-open), badge #menu-count = drafts+prs+review counts; --tbh CSS var = topbar height; logo row hidden only in iframe (.in-frame).
- v6.0 PHASE 1 (2026-12): Treesh-style shell: <aside class="side"> (sidebar >=1024, bottom nav <1024, --nav-h), glass sticky topbar with #top-kicker/#top-title (set in switchView, body[data-view]), sticky .sub-nav (--snh), long-press replay (replayLine). Ref main app code: /app/ref/main.html (LyricFlow = "LYRIC STUDIO" ~line 6757).
- PHASE 2 NEXT: photo-editor song editor (100dvh, live preview centre, horizontal tool strip: Details/Cover/Audio/Lyrics/Credits/Release/Code; desktop sidebar+preview+right inspector) + LyricFlow-style lyric studio (Write/Sync/Preview tabs, big Set Time, bottom play bar, tag chips, per-artist coloured tags, per-line ⋮ menu nudge/set/insert/delete/line<->section, karaoke preview). PHASE 3: Icons/Blog/Updates/Drafts/Review screens + more features.
- Open nits from iteration_29: --pvh not re-measured on resize; toasts overlap topbar in admin preview & not centred on content column; topbar/content left edges misaligned at 1920; welcome toast over tour spotlight.
- v6.1 PHASE 2 (2026-12-10): Lyric Studio overlay #studio (renderLyrEditor/renderLyrBody/lineMenu/lineOp/renderKara/karaPaint/openStudio/closeStudio), photo-editor compose (edTool/paintTools, #ed-tools, cards data-tool, code card), Quick Duplicate (duplicateSong, catalog-duplicate-btn), treesh.app media links (vanity/checkVanity/convertAllLinks; deliverables/netlify-media-links.toml). Open from iteration_30: non-compose Lyrics list view (#view-lyrics) has no UI entry point; Check again / Convert have no busy state; karaoke past lines brighter than next; empty cover slot in studio transport.
- v6.2 (2026-12-12): Compose = 4-step uploader (ED_STEPS/ED_TITLES/edStep; #ed-tools is now .ed-steps; .ed-nav Back/Next; Code card in Publish). Mobile <=760: html/body overflow hidden, main is the scroll container (height 100dvh - tbh - nav-h), sub-nav top:0. Fixed after iteration_31: Publish dock overlapping Back on short phones, song card action row overflow, sub-nav cut at 360px. Open: 6px main overflow in mobile Compose; E badge in compact card; check shown on a step with errors; Songs toolbar scroll polish.

## 2026-12-31: v7.0 accounts + applications + redesign, v7.1 moderation
- Accounts: Supabase email/password proxied by github.mjs (/account/signup|login|token|forgot|resend|password). Roles: admin (no role in cookie), icon, applicant. Applicant is default-deny: only /apply*. Signed-out /session returns {signedIn:false} only.
- Applications: blobs `app/<uid>`; statuses pending/publishing/declined/withdrawn/approved; `rev` guards stale approvals. Admin: /apply-admin (start → commit live → approve). Approving an artist links the account as Icon; approving a model only publishes. Uploads: /apply-upload (server-side ImageKit).
- Signed-out users see only #gate. Admin sign-in is hidden at `/tools/mad#team`. Admin sign-out reloads the page.
- UI: Home view, floating glass bars with auto-hide (wireShell), drawers/modals as bottom sheets ≤760px, inset floating labels (pure CSS :has).
- Moderation (admin only): view `moderation`, POST /mod (allow-listed Supabase staff_* RPCs with the admin's own Treesh token from sb-*-auth-token or HttpOnly mad_staff cookie via /mod-login, 1 h). DB re-checks the staff role. NOT ported: announcements (staff_news*), shop orders (staff_shop_*).
- Tests: `node backend/tests/test_github_mjs.mjs` (production function, stubbed), `pytest backend/tests/test_mad_accounts_apps.py`.
- NOT verified: real Supabase/ImageKit/Resend, full regression of song publish / Icon mode / model form UI / small phones after v7.
- Backlog: announcements + shop orders in Moderation, email applicants on decision, remove hidden admin markup from the page source.

## 2026-12-31: v7.2 Treesh admins + main screen
- startAccount asks Supabase `my_status` (as the user): role admin → M.A.D. admin session (12 h, no role in cookie, uid kept). Moderators are NOT admins in M.A.D.
- treeshAuto: a live treesh.app sign-in signs in to M.A.D. on load, unless the user signed out of M.A.D. (localStorage mad_out) or #team is open.
- Removed (revoked) Icons no longer regain access through the verified flag; they need a new approval.
- Applicant main screen shows one Apply button; the artist/model choices are on the next screen (gate.view 'pick').

## 2027-01-01: v7.3 error guidance, v7.4 no sideways scrolling
- fixSteps(msg) + FIXES table in songcoder.html: admins get "How to fix" steps on toasts, status lines, publish errors, moderation and Home (catalog load error). Non-admins never see them. Add a FIXES row for every new admin-facing error. Weekly link email has fix lines too.
- Rule: no horizontally scrolling rows anywhere; rows wrap or are grids. Check with memory/v7/overflow.py.
- Sign-in headline: "Your talent on Treesh."

## 2027-01-01: v7.5
- Auto-hiding bars removed (user request). Do NOT bring them back. Bars are fixed at all times; sheets still pull down to close.
- Gate has a neutral "More ways to sign in" toggle (GitHub + passcode). No admin wording before it is tapped. #team still opens it expanded. GitHub sign-in leaves the iframe (window.top) when same-origin.
- Global search has a close button. Home "Add model photos" → pick model → drawer at Photos; model cards have an add-photos button.
- treeshAdmin logs "Treesh role check failed" to the function log.
- Gap: approved models cannot add photos themselves (their form locks on approval).
