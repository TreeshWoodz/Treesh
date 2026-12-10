# Files to copy into treeshwoodz/treesh, branch main

Made 2026-12-10 22:15 UTC, against main at `285d9c8 2026-12-10 15:55:51 -0500 Update version.json`.
Copy everything inside `to_main/` into the root of main, keeping the folders. Paths below are the same on main.

## New on main (3)
- `netlify/edge-functions/share-preview.mjs`
- `chunks/` (2 files)

## Replace the version on main (4)
- `index.html`
- `version.json`
- `studio/` (2 files)


## Already the same on main, nothing to do (116)
- `apple-touch-icon.png`
- `favicon.ico`
- `manifest.webmanifest`
- `netlify/functions/deploy-succeeded.mjs`
- `netlify/functions/icon.mjs`
- `netlify/push-lib.mjs`
- `privacy.html`
- `support.html`
- `sw-push.js`
- `terms.html`
- `treesh_logo.png`
- `content/help/d/` (49 files)
- `content/help/m/` (49 files)
- `icons/` (7 files)

## Changed on main since the last export: NOT included, needs a hand merge (1)
- `netlify/functions/push.mjs`

## Not shipped on purpose
- `_sbtest.html`: test page for the mock database
- `_sattest.html`: test page that simulates the iPhone status bar
- `template.html`: old template, nothing links to it
- `yarn.lock`: Netlify installs from package.json
- `confirm-signup/`: main already has confirm-signup.html (same redirect)
- `content/songs, lyrics, icons, models`: local test copies; main has the real content/*.html
- `tools/mad.html`: main has a newer M.A.D. (v5.4); not touched
