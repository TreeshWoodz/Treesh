# Files to copy into treeshwoodz/treesh, branch main

Made 2026-12-31 15:44 UTC, against main at `850c534 2026-12-31 02:22:59 -0500 Add files via upload`.
Copy everything inside `to_main/` into the root of main, keeping the folders. Paths below are the same on main.

## New on main (1)
- `netlify/edge-functions/share-preview.mjs`

## Replace the version on main (8)
- `index.html`
- `version.json`
- `chunks/` (3 files)
- `studio/` (3 files)


## Already the same on main, nothing to do (117)
- `apple-touch-icon.png`
- `favicon.ico`
- `manifest.webmanifest`
- `netlify/functions/deploy-succeeded.mjs`
- `netlify/functions/icon.mjs`
- `netlify/functions/push.mjs`
- `netlify/push-lib.mjs`
- `privacy.html`
- `support.html`
- `sw-push.js`
- `terms.html`
- `treesh_logo.png`
- `content/help/d/` (49 files)
- `content/help/m/` (49 files)
- `icons/` (7 files)

## Changed on main since the last export: NOT included, needs a hand merge (0)
- (none)

## Not shipped on purpose
- `_sbtest.html`: test page for the mock database
- `_sattest.html`: test page that simulates the iPhone status bar
- `template.html`: old template, nothing links to it
- `yarn.lock`: Netlify installs from package.json
- `confirm-signup/`: main already has confirm-signup.html (same redirect)
- `content/songs, lyrics, icons, models`: local test copies; main has the real content/*.html
- `tools/mad.html`: main has a newer M.A.D. (v5.4); not touched
