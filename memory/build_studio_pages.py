"""Writes /app/single_html/studio/{photocap,instrum}.html: branded entry pages that open the studio inside Treesh."""
import os
D='/app/single_html/studio'; os.makedirs(D,exist_ok=True)
P={'photocap':('PhotoCap','Photo and video studio','linear-gradient(135deg,#9328ff,#ff2d78)','<path d="m21.64 3.64-1.28-1.28a1.21 1.21 0 0 0-1.72 0L2.36 18.64a1.21 1.21 0 0 0 0 1.72l1.28 1.28a1.2 1.2 0 0 0 1.72 0L21.64 5.36a1.2 1.2 0 0 0 0-1.72"/><path d="m14 7 3 3"/><path d="M5 6v4"/><path d="M19 14v4"/><path d="M10 2v2"/><path d="M7 8H3"/><path d="M21 16h-4"/><path d="M11 3H9"/>'),
   'instrum':('Instrum','Beat maker','linear-gradient(135deg,#22d3ee,#9328ff)','<rect width="20" height="16" x="2" y="4" rx="2"/><path d="M6 8h.01"/><path d="M10 8h.01"/><path d="M14 8h.01"/><path d="M18 8h.01"/><path d="M8 12h8"/><path d="M6 16h12"/>'),
   'spinxi':('Spinxi','DJ mixer','linear-gradient(135deg,#ff7a2f,#2fe0d0)','<circle cx="12" cy="12" r="10"/><path d="M6 12c0-1.7.7-3.2 1.8-4.2"/><circle cx="12" cy="12" r="2"/><path d="M18 12c0 1.7-.7 3.2-1.8 4.2"/>'),
   'covershot':('Cover Shot','Photo shoot game','linear-gradient(135deg,#ff4d4d,#ffc56b)','<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/>')}
for k,(name,sub,grad,svg) in P.items():
    open(f'{D}/{k}.html','w').write(f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#08080a">
<title>{name} \u00b7 Treesh</title><meta name="description" content="{name}: the {sub.lower()} inside Treesh."><meta property="og:title" content="{name} \u00b7 Treesh"><meta property="og:image" content="https://ik.imagekit.io/treesh/IMG_7897.png">
<link rel="icon" href="../favicon.ico"><link rel="apple-touch-icon" href="../apple-touch-icon.png"><link rel="manifest" href="../manifest.webmanifest">
<style>html,body{{margin:0;height:100%;background:#08080a;color:#fff;font-family:system-ui,-apple-system,"Segoe UI",sans-serif}}body{{display:grid;place-items:center;overflow:hidden}}
.g{{position:fixed;inset:-20%;background:radial-gradient(40% 35% at 50% 45%,rgba(147,40,255,.35),transparent 70%);animation:p 2.4s ease-in-out infinite alternate}}
.c{{position:relative;display:flex;flex-direction:column;align-items:center;gap:14px;animation:i .7s cubic-bezier(.22,1,.36,1) both}}
.i{{width:76px;height:76px;border-radius:24px;display:grid;place-items:center;background:{grad};box-shadow:0 20px 60px -18px rgba(147,40,255,.8)}}
.i svg{{width:36px;height:36px}}h1{{margin:6px 0 0;font-size:28px;letter-spacing:-.02em}}p{{margin:0;font-size:12px;letter-spacing:.24em;text-transform:uppercase;opacity:.55}}
.b{{width:120px;height:3px;border-radius:9px;background:rgba(255,255,255,.1);overflow:hidden;margin-top:10px}}.b:after{{content:"";display:block;height:100%;width:40%;border-radius:9px;background:{grad};animation:l 1s ease-in-out infinite}}
@keyframes i{{from{{opacity:0;transform:translateY(12px) scale(.96)}}}}@keyframes p{{to{{opacity:.6;transform:scale(1.08)}}}}@keyframes l{{0%{{transform:translateX(-100%)}}100%{{transform:translateX(250%)}}}}</style>
<script>setTimeout(function(){{ location.replace('../?studio={k}'+location.hash); }},350);</script></head>
<body><div class="g"></div><main class="c" data-testid="studio-page-{k}"><div class="i"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">{svg}</svg></div><h1>{name}</h1><p>{sub}</p><div class="b"></div>
<noscript><a href="../?studio={k}" style="color:#fff">Open {name}</a></noscript></main></body></html>''')
print('studio pages ok')
