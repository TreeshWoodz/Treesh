# Files to copy into treeshwoodz/treesh, branch main

Made 2026-12-06 17:51 UTC, against main at `5e5e42a 2026-12-05 17:36:29 -0500 Update version.json`.
Copy everything inside `to_main/` into the root of main, keeping the folders. Paths below are the same on main.

## New on main (1)
- `netlify/edge-functions/share-preview.mjs`

## Replace the version on main (2)
- `index.html`
- `version.json`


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
