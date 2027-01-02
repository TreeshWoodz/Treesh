# Open requests (user, Jan 2027). Tick only when verified in a browser.
## Broken
- [ ] B1 Admin accept/decline Starlite payments does nothing (check SQL)
- [ ] B2 Notifications: many taps do nothing / go to wrong place
- [ ] B3 Other people's profile full screen: top + bottom bar hidden, can't exit
- [ ] B4 MAD What's New carousel can't be edited, and is missing current items
- [ ] B5 Profile-pic frames (Year on Treesh award etc.) not visible to other users
- [ ] B6 Notification settings: Back doesn't return to Notifications
- [ ] B7 Gift full-screen Accept click times out in test (/tmp/th2.py)
- [ ] B8 Notifications open with mini player: bar shrinks, mini has no background, rows hidden behind it
- [ ] B9 LyricFlow "Float by my cursor": rhyme box hidden behind phone keyboard
## Gifts
- [ ] G1 Better 3D models; rocket looks transparent
- [ ] G2 Tapping gift notification opens it full screen with animation
- [x] G3 dropped: user asked to remove trophy gifts
- [ ] G4 Every gift (not only 3D) has full-screen preview
- [ ] G5 Admin can edit purchased Starlites balance for users and self
- [ ] G6 Send a gift straight from someone's profile (recipient prefilled)
## Design
- [ ] D1 Notification date headers: no background. Tabs sticky. Title centred, sticky, shrinks on scroll
- [ ] D2 No settings modal has a coloured background (notif settings, profile options, all others)
- [ ] D3 LyricFlow buttons: Suggest rhymes, Float by my cursor, Highlight rhyme words. Where is auto-generate lyrics + timestamps?
- [ ] D4 Sing button on phones: floats right, in line with track + artist name
- [ ] D5 Become an Icon forms redesign (real buttons); perk "featured in Treesh games and other media"; spectacular perks page
- [ ] D6 My Music forms + remove coloured background/odd gaps; lyrics use LyricFlow
- [ ] D7 Profile options: "Edit account info"; new "Customize profile" opens theme editor
- [ ] D8 No line breaks in button text: edit Starlites, Moderation (Ban)
- [ ] D9 Album edit (MAD + everywhere): pick from all the artist's songs, add or remove
- [ ] D10 What's New carousel: add one more game and one thing
- [ ] D11 Holiday badges, new each year automatically (New Year 2027)
- [ ] D12 Icons page: Become an Icon card goes at the bottom of all content
- [ ] D13 Remove 'models coming soon' banner from Icons / Music Artists page, keep on Models page
## Carried over
- [ ] C1 Support page: build_support.py + support.tpl.html written; needs content/help/v2 screenshots + run
- [ ] C2 Verify: photo viewer/report, admin sign-in (p9adm), MAD sideways scroll, My Music swipe
- [ ] C3 PRD.md, export to /app/to_main, 7 conflicts
User must run in Supabase: supabase_update_gifts_and_reports.sql

- [ ] E1 FREA! and Vocotap update dates -> today
- [ ] E2 Game info pages: banner image missing

## Profiles (user, before the last items)
- [ ] P1 Icon page: button to open the linked user's profile, only when the viewer is signed in
- [ ] P2 Profile option: hide my profile from search results
- [ ] P3 Profile option: make my profile private (enforced in SQL, not only UI)

- [ ] P4 MAD tools become a real page like song info / icon profiles / settings, no background colour

## SECOND TO LAST
- [ ] Y1 Users can turn on auto-hide on scroll for the top bar and bottom bar, in Settings and in Magic Markup

## LAST (user: do after everything else)
- [ ] Z1 Admin tool: edit any content of main's index.html in the app, save to main as index-changed.html (server applies edits; index is >6MB so never send whole file)
- [ ] Z2 (user: very last) PhotoCap modal/tab where models see all their photos, edit each photo's details, or open it in the PhotoCap image editor
