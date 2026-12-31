#!/usr/bin/env python3
"""Build FREA! into ONE self-contained file: games/frea.html
base.html (original game) + src/*.css injected before </head> + src/*.js modules before </body>.
Run:  python3 /app/games/build.py"""
import os, re
D = os.path.dirname(os.path.abspath(__file__))
S = os.path.join(D, 'src')
html = open(os.path.join(S, 'base.html'), encoding='utf-8').read()
CSS = ['polish.css', 'studio.css', 'zenplus.css', 'hud.css', 'party.css', 'zenplay.css', 'hud2.css', 'desktop.css', 'zenedit.css', 'rewards.css', 'tiles.css', 'copycat.css', 'modals.css', 'perf.css', 'emotewheel.css', 'platpreview.css', 'settingsui.css', 'hud3.css', 'desk2.css', 'spectate.css', 'balls.css', 'arcade3.css', 'zenbuild.css', 'house2.css', 'movienight.css', 'freaworld.css', 'ui4.css', 'studio2.css', 'zen3.css', 'shop3.css']
JS = ['treesh.js', 'style.js', 'parts.js', 'cosmetics2.js', 'furni.js', 'seasonal.js', 'trophies.js', 'house.js', 'polish.js', 'arenas.js', 'zenplus.js', 'actions.js', 'actions2.js', 'touch.js', 'zenart.js', 'items3.js', 'zenplay.js', 'movienight.js', 'studio.js', 'modes.js', 'modeplus.js', 'modesettings.js', 'copycat.js', 'arcade3.js', 'newmodes.js', 'dig.js', 'chairs.js', 'hoopsplus.js', 'hoops3.js', 'balls.js', 'hud.js', 'hud2.js', 'party.js', 'zenedit.js', 'zenbuild.js', 'house2.js', 'rewards.js', 'tiles.js', 'smartai.js', 'navai.js', 'lobbyrow.js', 'platskin.js', 'hoops2.js', 'hnsmaps.js', 'spectate.js', 'fx2.js', 'unstick.js', 'redlight2.js', 'hns3.js', 'freaworld.js', 'zen3.js', 'emotewheel.js', 'platpreview.js', 'settingsui.js', 'ui4.js', 'studio2.js', 'sound2.js', 'perf.js']
ART = os.path.join(S, 'art.json')
if os.path.exists(ART): html = html.replace('/*FREA_ART*/window.FREA_ART={}', 'window.FREA_ART=' + open(ART, encoding='utf-8').read(), 1)
css = '\n'.join(open(os.path.join(S, f), encoding='utf-8').read() for f in CSS if os.path.exists(os.path.join(S, f)))
js = '\n'.join('/* ---- %s ---- */\n' % f + open(os.path.join(S, f), encoding='utf-8').read() for f in JS if os.path.exists(os.path.join(S, f)))
i = html.rfind('</head>'); html = html[:i] + '<style id="frea-polish">\n' + css + '\n</style>\n' + html[i:]
# modules are injected INSIDE the game's main IIFE (full closure access to game internals)
end = html.rfind('</script>'); i = html.rfind('})();', 0, end)
html = html[:i] + '\n/* ===== FREA! PLUS MODULES ===== */\n' + js + '\n' + html[i:]
open(os.path.join(D, 'frea.html'), 'w', encoding='utf-8').write(html)
print('built frea.html', len(html), 'bytes')
