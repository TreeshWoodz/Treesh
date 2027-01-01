# Files to copy into treeshwoodz/treesh, branch main

Made 2027-01-01 02:53 UTC, against main at `16a49f6 2026-12-31 15:17:04 -0500 Update song: B.O.M. — SAVIONCE`.
Copy everything inside `to_main/` into the root of main, keeping the folders. Paths below are the same on main.

## New on main (55)
- `netlify/edge-functions/share-preview.mjs`
- `shots/` (54 files)

## Replace the version on main (5)
- `chunks/` (2 files)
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

## Changed on main since the last export: NOT included, needs a hand merge (7)
- `index.html`
- `version.json`
- `chunks/` (4 files)
- `studio/` (1 files)

## Not shipped on purpose
- `_sbtest.html`: test page for the mock database
- `_sattest.html`: test page that simulates the iPhone status bar
- `template.html`: old template, nothing links to it
- `yarn.lock`: Netlify installs from package.json
- `confirm-signup/`: main already has confirm-signup.html (same redirect)
- `content/songs, lyrics, icons, models`: local test copies; main has the real content/*.html
- `tools/mad.html`: main has a newer M.A.D. (v5.4); not touched
