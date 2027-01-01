"""Builds /app/single_html/support.html from the topics below. Edit here, then run: python3 /app/memory/build_support.py
Topic = (question, answer, steps or [], screenshot or '', is_new). Screenshots live in content/help/v2/<name>.webp."""
import html, json, os, re, subprocess
M = '/app/memory/'; OUT = '/app/single_html/'
E = html.escape

CATS = [
 ('start', 'Getting started', 'compass', 'Accounts, finding your way around and search.', 'home', [
  ('Do I need an account?', 'No. Guests can listen, play and use every studio, and everything is saved in that browser. An account adds backup, sync between devices, friends, gifts and a public profile. You can sign up later and keep what you have.', [], '', 0),
  ('Create an account', 'You can sign up on the welcome screen or any time later.', ['Open Settings, then Account & privacy, then Your account.', 'Choose Create account and enter your email and a password.', 'Open the email from noreply@treesh.app and tap the link to confirm.'], '', 0),
  ('The confirmation email didn’t arrive', 'Check spam, junk and promotions for a message from noreply@treesh.app, and make sure the address you typed is right. If the link has expired, open it anyway: that page can send a new one. Still nothing? Write to us below.', [], '', 0),
  ('Find your way around', 'Home, Games, Studios and Icons are in the bar at the bottom on a phone and in the sidebar on a computer. Your profile picture opens your profile. Search, the voice assistant, notifications and Settings are at the top.', [], '', 0),
  ('Search for anything', 'One search box covers songs, artists, lyrics, games, people and settings. Use the chips to narrow it down. On a keyboard, press Ctrl+K, or ⌘K on a Mac.', [], 'search', 0),
  ('Use the voice assistant', 'Tap the mic at the top and say what you want, like “play something by OzMozes” or “switch to dark mode”. It stays open while you talk, and shrinks to the bottom when it changes something in the app so you can see the result. Tap it to make it big again.', [], '', 1),
 ]),
 ('music', 'Music & player', 'disc-3', 'Playing songs, your own music, playlists and sound.', 'player', [
  ('Add your own music', 'Songs you add to My Music stay on this device. They’re never uploaded, even when you’re signed in.', ['Open Studios, then My Music.', 'Tap Add songs from this device and pick your audio files.', 'Tap a song to change its title, artist, cover or lyrics.'], 'my-music', 1),
  ('Make a playlist', 'Create one from Home or from any song’s menu. You can rename it, reorder it and remove songs whenever you like.', [], '', 0),
  ('Change how the player looks', 'Open Now Playing and tap the theme button. You can change the cover style, background, buttons, lyrics and singer names, and see each change as you make it. Turn on Button titles there if you want names next to the icons.', [], '', 0),
  ('Equalizer and sound effects', 'In Now Playing, open the equalizer for presets, bass, mids and treble, plus speed, reverb and other effects. Crossfade and the sleep timer are in Settings, under Player & sound.', [], '', 0),
  ('Play on a TV or speaker', 'Open the devices button in Now Playing to use Google Cast or AirPlay. Your browser and the device both need to support it.', [], '', 0),
  ('See your listening recap', 'THE REPLAY is a recap of what you’ve played on Treesh. Open it from the slide on Home or from your profile. You can save or share the cards.', [], '', 0),
 ]),
 ('lyrics', 'Lyrics & karaoke', 'mic-vocal', 'Reading along, singing for a score and writing your own.', 'karaoke-player', [
  ('Turn on karaoke mode', 'Open a song’s lyrics, tap Options, then Karaoke mode. The words fill in as they’re sung.', [], '', 0),
  ('Sing and get a score', 'Treesh listens to your mic and compares your pitch and timing with the singer’s. Your voice isn’t recorded.', ['Turn on karaoke mode and tap the mic button at the top of the player. Or open Games, then Karaoke, to choose a song.', 'Turn on your mic, say whether you’re using headphones, and pick a level.', 'Follow the lines as you sing. Your result appears at the end.', 'Sing at least 60% of the song to save the score to your profile.'], 'karaoke', 1),
  ('Change the lyric style', 'Tap the theme button in Now Playing and open Lyrics. Styles include Text Messages, Neon, Typewriter, Notebook, Terminal, Comic and Polaroid. You can keep a style for one song only.', [], '', 0),
  ('Repeat or slow down part of a song', 'In the lyrics options, choose View Song Map. Tap a part to jump to it, loop one or more parts, and slow them down to practise.', [], '', 0),
  ('Hide strong language', 'Turn on Clean lyrics in Settings, under Lyrics, and choose how the words are covered. This changes the text only, not the audio.', [], '', 0),
  ('Write and time lyrics', 'LyricFlow in Studios is for writing lyrics and timing them to a song. Play the song and tap as each line is sung, then check it in the preview.', [], '', 0),
  ('Get rhyme suggestions', 'Open Rhymes in LyricFlow. Suggestions can float just below your cursor, or stay in one place under the tools if you turn off Float by my cursor. Highlight Rhyme Words gives each group of rhymes in a verse its own colour.', [], 'rhymes', 1),
 ]),
 ('studios', 'Studios', 'layout-grid', 'Make beats, edit photos and video, and DJ.', 'studios', [
  ('Instrum: make a beat', 'Program drums, play instruments, set the tempo, record your voice and export the track.', [], '', 0),
  ('Photocap: edit a photo', 'Crop, retouch, draw, add text and stickers, and stack filters. Inside photo fields elsewhere in Treesh, choose Edit in Photocap to edit the picture that’s being used.', [], '', 0),
  ('Photocap: edit a video', 'Choose Video when Photocap opens. Start from a template or blank, then trim, split, add titles and music, and export. Long 4K clips can take a while on older phones.', [], '', 0),
  ('Spinxi: DJ with two decks', 'Load a song on each deck and use the crossfader, or let Automix blend them. On a phone, turn it sideways.', [], '', 0),
  ('Magic Markup: rearrange Treesh', 'Move, resize, hide or restyle parts of a page. Every page is saved separately, and phone layouts are separate from computer layouts. To undo, open Magic Markup on that page and reset what you changed.', [], '', 0),
 ]),
 ('games', 'Games', 'gamepad-2', 'What you can play, and where scores are saved.', 'games', [
  ('What can I play?', 'Lyric games: What’s Next?, This or That and Karaoke. For models: Cover Shot. In the Arcade: FREA!, Vocotap, Chainz, Nects, Bronze Blitz, Ebonics, Sonoku, Don’t Get Caught and Hoop.', [], '', 0),
  ('See what a game is like first', 'Every Arcade game has its own page with six screenshots, details and your stats. Tap the game’s info button to open it.', [], 'game-page', 1),
  ('Cover Shot', 'A photo shoot game. Play with Treesh models or add your own photos, and take the shot when the pose is right. Photos you add are deleted when the game ends.', [], 'cover-shot', 1),
  ('Is Don’t Get Caught scary?', 'Yes. It has jump scares and is rated 13+. Headphones are recommended.', [], '', 0),
  ('My game stats are missing', 'Scores come from games played in this browser. Play on treesh.app, then open your profile and go to Stats again. Visitors see new numbers after your next sync.', [], '', 0),
 ]),
 ('starlites', 'Starlites & gifts', 'gift', 'Earning, buying, sending and receiving.', 'shop', [
  ('Earn Starlites', 'Open Treesh each day, keep a streak, find new songs, listen, play games and make beats.', [], '', 0),
  ('Buy Starlites', 'A person checks every payment, so they don’t arrive instantly. You’ll get a notification when they do.', ['Open Games, then Shop, then Get Starlites, and pick a pack.', 'Pay with Cash App or Current and put your order code in the note.', 'Come back to Treesh and tap I sent it.'], '', 0),
  ('Earned and purchased Starlites', 'Most things can be bought with either. Some items, including the biggest gifts, need purchased Starlites and say so before you buy.', [], '', 0),
  ('Send a gift', 'Choose a gift in the Shop, enter a @username, and add a note or extra Starlites if you like. Extra Starlites come out of your balance.', [], '', 0),
  ('3D gifts', 'Drag a 3D gift to spin it and tap it to set it off. Rocket, Crown, Supercar, Your Planet and Castle play full screen for the person who gets them.', [], 'gift-3d', 1),
  ('Accept or send back a gift', 'A gift only shows on your profile after you accept it. Accepting also gives you the Starlites it cost, plus any extra the sender added. If you send it back, the sender gets their Starlites back.', [], '', 1),
 ]),
 ('profiles', 'Profiles & friends', 'user-round', 'Your page, other people, photos and privacy.', 'profile', [
  ('Edit your profile', 'Open your profile and tap Edit profile to change your name, @username, bio, birthday, photo and banner. You can also double-tap your photo, banner, name or bio to jump straight to it.', [], '', 0),
  ('Style your page', 'Tap Style on your profile to choose a theme, background, fonts, page effect, song, photos and sections. Tap Save my space when you’re done.', [], '', 0),
  ('See a photo or banner full size', 'Tap someone’s profile photo or banner and choose View full image. Pinch or double-tap to zoom, and drag to move around. On a computer, use the scroll wheel.', [], 'photo-viewer', 1),
  ('Report a photo or banner', 'Tap the photo or banner, choose Report image and pick a reason. Treesh staff review it. The person isn’t told who sent the report.', [], 'photo-report', 1),
  ('Report or block a person', 'Open their profile, tap the ⋯ menu and choose Report or Block. Blocking ends the friendship, and they can’t find your page or send requests.', [], '', 0),
  ('Who can see my profile?', 'In Settings, under Account & privacy, make your profile public or private. Private means friends only. You can also hide single sections, like favourites or game stats.', [], '', 0),
  ('Comments on your profile', 'Signed-in people can leave comments, and nothing shows until you approve it. You can limit comments to friends when you edit your profile.', [], '', 0),
  ('Letters', 'Tap Letter on someone’s profile to choose paper, a seal and stickers, then send it. Unread letters disappear after 30 days. Links and HTML aren’t allowed, and adult language only goes between people whose birthdays show they’re 18 or older.', [], '', 0),
 ]),
 ('icons', 'Treesh Icons', 'star', 'For music artists and models with a page on Treesh.', 'icon-apply', [
  ('Become an Icon', 'It’s free and takes about five minutes. You can stop and come back to it.', ['Open Icons and choose Become an Icon.', 'Pick music artist or model and answer the questions.', 'Add up to 10 photos. Only Treesh admins can see them.', 'Send it. We’ll reply in your notifications.'], '', 1),
  ('What do Icons get?', 'Your own page, a verified badge, 10,000 Starlites when you’re accepted, and the ability to add new work. Music artists can submit songs and albums. Models can add photos and a comp card, and appear in Cover Shot.', [], '', 1),
  ('Edit your Icon page', 'Sign in and open your own page. Edit buttons appear beside the things you can change, like your bio, links, photos, songs and lyrics. An admin approves each change before anyone else sees it.', [], '', 1),
  ('Release a song', 'In My Music, choose Put a song on Treesh. Add the audio, cover and credits, then send it. An admin listens first, then it goes live for everyone.', [], '', 1),
  ('Move or resize your photo', 'When you edit your page’s profile photo or header image, drag to move it and use the size slider. You can also open it in Photocap.', [], '', 1),
 ]),
 ('settings', 'Settings & alerts', 'settings', 'How Treesh looks, sounds and gets your attention.', 'settings', [
  ('Change colours and light or dark mode', 'Open Settings, then Look & feel.', [], '', 0),
  ('Choose which alerts you get', 'Open Settings, then Notifications, to choose what you hear about and turn on push notifications. On an iPhone, add Treesh to your Home Screen first. Tapping an alert opens the song, page or person it’s about.', [], 'notifications', 1),
  ('Make Treesh easier to see or use', 'Settings, then Accessibility, has reduced motion, high contrast, bolder text and a more readable font.', [], '', 0),
  ('Treesh feels slow', 'Turn on Performance mode in Settings. Closing other browser tabs also helps, especially while exporting video.', [], '', 0),
  ('Turn off holiday decorations', 'Search Settings for “holiday”. You can follow the date, keep one theme or turn them off.', [], '', 0),
 ]),
 ('data', 'Your data', 'shield-check', 'What’s saved, where it goes and how to delete it.', '', [
  ('What syncs to my account?', 'Your profile, settings, playlists and lyric work. Music you add yourself never uploads.', [], '', 0),
  ('My changes aren’t on my other device', 'Sign in to the same account on both and give it about 30 seconds. Your own music, and things saved as a guest in another browser, don’t move by themselves. Use the backup file for those.', [], '', 0),
  ('Back up or move everything', 'In Settings, under Account & privacy, open Storage & data to export one backup file. Import it on your other device.', [], '', 0),
  ('Delete my account', 'In Settings, under Account & privacy, open Your account, choose Delete account and type DELETE. This removes your account and its files for good. Data saved in your browser stays until you clear it.', [], '', 0),
  ('The mic doesn’t work', 'Allow the microphone when your browser asks. If you said no before, turn it back on in the browser’s settings for treesh.app. Close other apps that are using the mic, then try again.', [], '', 0),
 ]),
]
OLD = {'library': 'music', 'now-playing': 'music', 'accounts': 'start', 'privacy': 'data', 'faq': 'start'}
TOPICS = ['Account & sign in', 'Music & playback', 'Lyrics & karaoke', 'Studios', 'Games', 'Starlites, gifts & payments', 'Profiles & friends', 'Treesh Icons', 'Privacy & data', 'Report a person', 'Bug report', 'Feature idea', 'Something else']


def slug(t): return re.sub(r'[^a-z0-9]+', '-', t.lower().replace('’', '')).strip('-')


def shot(n, alt): return f'<button type="button" class="shot" data-shot="{n}" aria-label="Enlarge screenshot: {E(alt)}" data-testid="support-shot-{n}"><img src="content/help/v2/{n}.webp" width="585" height="1266" alt="{E(alt)}" loading="lazy" decoding="async"></button>'


def topic(c, t):
    q, a, steps, sh, new = t; i = c + '-' + slug(q)
    body = f'<p>{E(a)}</p>' + (f'<ol>{"".join(f"<li>{E(s)}</li>" for s in steps)}</ol>' if steps else '')
    return f'<details class="t" id="{i}" data-testid="support-topic-{i}"><summary><span>{E(q)}</span>{"<em>New</em>" if new else ""}<i data-i="chevron-down"></i></summary><div class="t-b{" has-shot" if sh else ""}"><div>{body}</div>{shot(sh, q) if sh else ""}</div></details>'


def cat(c):
    k, name, ic, d, sh, ts = c
    return f'<section class="cat{"" if sh else " no-shot"}" id="{k}" data-testid="support-area-{k}"><header><h2>{E(name)}</h2><p>{E(d)}</p></header><div class="cat-b"><div class="ts">{"".join(topic(k, t) for t in ts)}</div>{shot(sh, name) if sh else ""}</div></section>'


def build():
    src = open(M + 'support.tpl.html', encoding='utf-8').read()
    nav = ''.join(f'<a href="#{c[0]}" data-testid="support-nav-{c[0]}"><i data-i="{c[2]}"></i>{E(c[1])}</a>' for c in CATS)
    new = ''.join(f'<li><a href="#{c[0]}-{slug(t[0])}">{E(t[0])}</a></li>' for c in CATS for t in c[5] if t[4] and t[0] in NEWS)
    out = src.replace('__NAV__', nav).replace('__NEW__', new).replace('__CATS__', ''.join(cat(c) for c in CATS)).replace('__OLD__', json.dumps(OLD)).replace('__TOPICS__', ''.join(f'<option>{E(t)}</option>' for t in TOPICS))
    names = sorted(set(re.findall(r'data-i="([a-z0-9-]+)"', out)) | {'circle-check', 'triangle-alert'})
    js = "const L=require('/app/memory/lucide_src.js'),n=JSON.parse(process.argv[1]),o={};n.forEach(k=>{const i=L.icons[k.split('-').map(w=>w[0].toUpperCase()+w.slice(1)).join('')];if(!i){console.error('missing icon',k);process.exit(1)}o[k]=i.map(([t,a])=>'<'+t+Object.keys(a).map(x=>' '+x+'=\"'+a[x]+'\"').join('')+'/>').join('')});console.log(JSON.stringify(o))"
    r = subprocess.run(['node', '-e', js, json.dumps(names)], capture_output=True, text=True, check=True)
    ic = json.loads(r.stdout)
    out = re.sub(r'<i data-i="([a-z0-9-]+)"></i>', lambda m: f'<svg class="i" viewBox="0 0 24 24" aria-hidden="true">{ic[m.group(1)]}</svg>', out)
    open(OUT + 'support.html', 'w', encoding='utf-8').write(out)
    miss = [s for s in sorted(set(re.findall(r'data-shot="([a-z0-9-]+)"', out))) if not os.path.exists(OUT + f'content/help/v2/{s}.webp')]
    print('support.html', len(out), 'topics', sum(len(c[5]) for c in CATS), 'missing shots', miss)


NEWS = {'Sing and get a score', '3D gifts', 'See a photo or banner full size', 'Become an Icon', 'Cover Shot', 'Get rhyme suggestions', 'Add your own music'}
if __name__ == '__main__': build()
