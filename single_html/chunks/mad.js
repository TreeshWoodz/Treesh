/* Treesh M.A.D., mounted inside the app (built from mad.html by mad_embed.py) */
window.__madMount=(function(doc,win){ return async function(HOST){ 'use strict';
  const el=doc.createElement('div'); el.id='mad-host'; el.setAttribute('data-testid','mad-host'); el.hidden=true;
  const root=el.attachShadow({mode:'open'}); root.innerHTML='<style></style><mad-html><mad-body tabindex="-1"></mad-body></mad-html>';
  root.querySelector('style').textContent=":host{all:initial;position:fixed;top:0;right:0;bottom:0;left:0;z-index:25;display:block;contain:layout style}\n:host([hidden]){display:none}\nmad-html,mad-body{display:block}\nmad-html{position:fixed;inset:0;overflow:hidden auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}\nmad-body{outline:0;position:relative}\n\nmad-html{\n  --bg0:#0a0a0b; --bg1:#121214; --bg2:#1a1a1f;\n  --purple:#9328ff; --purple-2:#b779ff; --purple-soft:rgba(147,40,255,.22); --purple-faint:rgba(147,40,255,.10);\n  --stroke:rgba(255,255,255,.13); --stroke-faint:rgba(255,255,255,.07);\n  --text:#f5f5f7; --muted:rgba(245,245,247,.58); --dim:rgba(245,245,247,.34);\n  --ok:#3ddc97; --warn:#ffb547; --err:#ff5c7a;\n  --ease:cubic-bezier(.22,1,.36,1);\n  --glow:0 0 0 1px rgba(147,40,255,.35),0 0 32px rgba(147,40,255,.28);\n  --focus:0 0 0 1px rgba(255,255,255,.08),0 0 0 4px var(--purple-soft);\n  --display:'Special Gothic Expanded One','Manrope',sans-serif;\n  --sans:'Manrope',system-ui,sans-serif;\n  --doto:'Doto','Manrope',monospace;\n  --mono:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;\n  color-scheme:dark;\n}\n*,*::before,*::after{box-sizing:border-box}\n*{-webkit-tap-highlight-color:transparent}\nmad-html,mad-body{margin:0;background:var(--bg0);color:var(--text);font-family:var(--sans);-webkit-font-smoothing:antialiased;font-size:15px;line-height:1.5}\nmad-body{min-height:calc(100vh - env(safe-area-inset-top,0px))}\n::selection{background:var(--purple-soft);color:#fff}\nbutton,input,select,textarea{font:inherit;color:inherit}\nbutton{cursor:pointer;border:0;background:none;padding:0}\nimg{-webkit-user-drag:none}\na{color:var(--purple-2)}\n[hidden]{display:none !important}\n.soft-scroll::-webkit-scrollbar{width:8px;height:8px}\n.soft-scroll::-webkit-scrollbar-thumb{background:rgba(255,255,255,.14);border-radius:999px}\n.soft-scroll::-webkit-scrollbar-track{background:transparent}\nsvg.lucide{width:18px;height:18px;stroke-width:2;flex:none}\n\n/* ambient */\n#ambient{position:fixed;inset:-10%;z-index:0;background-size:cover;background-position:center;filter:blur(90px) saturate(1.4);opacity:0;transition:opacity .9s var(--ease),background-image .9s;pointer-events:none}\n#ambient.on{opacity:.28}\n.glowfield{position:fixed;inset:0;z-index:0;pointer-events:none;background:radial-gradient(60% 50% at 12% -10%,rgba(147,40,255,.20),transparent 70%),radial-gradient(40% 40% at 100% 0%,rgba(147,40,255,.08),transparent 70%)}\n.grain{position:fixed;inset:0;z-index:1;pointer-events:none;opacity:.06;mix-blend-mode:overlay;background-image:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")}\n\n/* top bar */\n.topbar{position:sticky;top:0;z-index:30;display:flex;align-items:center;gap:18px;padding:14px clamp(16px,3vw,40px);background:rgba(10,10,11,.72);backdrop-filter:blur(22px);-webkit-backdrop-filter:blur(22px);border-bottom:1px solid var(--stroke-faint)}\n.brand{display:flex;align-items:center;gap:12px;min-width:0;text-decoration:none;color:inherit}\n.brand img{width:36px;height:36px;border-radius:11px;box-shadow:0 0 0 1px var(--stroke),0 8px 24px rgba(147,40,255,.25)}\n.brand b{display:block;font-family:var(--display);font-weight:400;font-size:15px;letter-spacing:.2em;line-height:1}\n.brand small{display:block;margin-top:5px;font-size:10px;letter-spacing:.32em;text-transform:uppercase;color:var(--dim);line-height:1}\n.tabs{position:relative;display:flex;margin:0 auto;padding:4px;border-radius:999px;background:rgba(255,255,255,.05);border:1px solid var(--stroke-faint)}\n.tab{position:relative;z-index:1;display:flex;align-items:center;gap:8px;padding:9px 20px;border-radius:999px;font-weight:700;font-size:13px;color:var(--muted);transition:color .25s var(--ease)}\n.tab.active{color:#fff}\n.tab .count{font-family:var(--doto);font-weight:800;font-size:13px;color:var(--purple-2)}\n.tab-ind{position:absolute;z-index:0;top:4px;bottom:4px;border-radius:999px;background:var(--purple);box-shadow:var(--glow);transition:left .42s var(--ease),width .42s var(--ease)}\n.tab.active .count{color:#fff}\n.top-right{display:flex;align-items:center;gap:10px}\n.conn{display:flex;align-items:center;gap:9px;padding:8px 14px;border-radius:999px;border:1px solid var(--stroke-faint);background:rgba(255,255,255,.04);font-size:12px;font-weight:600;color:var(--muted);white-space:nowrap;transition:border-color .2s,background-color .2s}\n.conn:hover{border-color:var(--stroke);background:rgba(255,255,255,.07)}\n.dot{width:8px;height:8px;border-radius:50%;background:var(--dim);flex:none}\n.conn[data-state=github] .dot{background:var(--ok);box-shadow:0 0 10px var(--ok)}\n.conn[data-state=site] .dot{background:var(--warn);box-shadow:0 0 10px var(--warn)}\n.conn[data-state=offline] .dot{background:var(--err);box-shadow:0 0 10px var(--err)}\n.icon-btn{display:inline-grid;place-items:center;width:40px;height:40px;border-radius:50%;border:1px solid var(--stroke-faint);background:rgba(255,255,255,.04);color:var(--text);transition:background-color .2s,border-color .2s,transform .15s}\n.icon-btn:hover{background:rgba(255,255,255,.09);border-color:var(--stroke)}\n.icon-btn:active{transform:scale(.92)}\n.icon-btn.danger:hover{background:rgba(255,92,122,.14);border-color:rgba(255,92,122,.4);color:var(--err)}\n\n.brand{flex:none;white-space:nowrap}\n.in-frame .brand{display:none}.in-frame .top-right{margin-left:auto}\n.tabs{flex:0 1 auto;min-width:0}\n@media (max-width:1540px) and (min-width:761px){\n  .topbar{flex-wrap:wrap;row-gap:12px}\n  .tabs{order:3;width:100%;margin:0;display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr)}\n  .tab{min-width:0;overflow:hidden;justify-content:center;padding:9px 10px}\n  .top-right{margin-left:auto}\n  mad-body.icon-mode .tabs{max-width:520px;margin:0 auto}\n  mad-body.icon-mode .topbar::after{content:'';order:2;flex-basis:100%;height:0;margin-bottom:-12px}\n}\n@media (min-width:1541px){\n  .tabs{display:grid;grid-auto-flow:column;grid-auto-columns:1fr}\n  .tab{justify-content:center;padding:9px 18px}\n}\n\n/* layout */\nmain{position:relative;z-index:2;max-width:1320px;margin:0 auto;padding:clamp(20px,3vw,40px) clamp(16px,3vw,40px) 120px}\n.view{animation:viewIn .5s var(--ease) both}\n@keyframes viewIn{from{opacity:0}to{opacity:1}}\n.page-head{display:flex;align-items:flex-end;justify-content:space-between;gap:20px;margin-bottom:28px;flex-wrap:wrap}\n.eyebrow{font-size:11px;font-weight:700;letter-spacing:.3em;text-transform:uppercase;color:var(--purple-2)}\n.page-head h1{margin:8px 0 0;font-family:var(--display);font-weight:400;font-size:clamp(26px,3.4vw,40px);line-height:1.05;letter-spacing:.02em}\n.page-head p{margin:10px 0 0;color:var(--muted);max-width:520px}\n.compose-grid{display:grid;grid-template-columns:minmax(0,1fr) 380px;gap:32px;align-items:start}\n.compose-grid>*,.card,.field,.grid2>*,.drops>*,.preview-col,.pv-card>*{min-width:0}\n\n/* cards */\n.card{position:relative;margin-bottom:22px;padding:24px;border-radius:26px;background:rgba(255,255,255,.035);border:1px solid var(--stroke-faint);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);animation:rise .6s var(--ease) both}\n.card:nth-child(2){animation-delay:.05s}.card:nth-child(3){animation-delay:.1s}.card:nth-child(4){animation-delay:.15s}.card:nth-child(5){animation-delay:.2s}.card:nth-child(6){animation-delay:.25s}\n@keyframes rise{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}\n.card-head{display:flex;align-items:baseline;gap:14px;margin-bottom:20px}\n.card-head .num{font-family:var(--doto);font-weight:800;font-size:18px;color:var(--purple-2);line-height:1}\n.card-head h2{margin:0;font-family:var(--display);font-weight:400;font-size:13px;letter-spacing:.16em;text-transform:uppercase}\n.card-head p{margin:0 0 0 auto;font-size:12px;color:var(--dim);text-align:right}\n.grid2{display:grid;grid-template-columns:1fr 1fr;gap:18px}\n.grid3{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}\n.span2{grid-column:1/-1}\n\n/* fields */\n.field{display:flex;flex-direction:column;gap:8px;min-width:0}\n.field>label,.lbl{display:flex;align-items:center;gap:8px;font-size:11px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--muted)}\n.req{color:var(--purple-2)}\n.lbl-action{margin-left:auto;font-size:11px;font-weight:700;letter-spacing:.04em;text-transform:none;color:var(--purple-2);padding:2px 8px;border-radius:999px;transition:background-color .2s}\n.lbl-action:hover{background:var(--purple-faint)}\n.input,.select,.textarea{width:100%;padding:13px 15px;border-radius:15px;background:rgba(255,255,255,.045);border:1px solid var(--stroke);color:var(--text);outline:none;font-size:15px;transition:border-color .2s,box-shadow .2s,background-color .2s}\n.input::placeholder,.textarea::placeholder{color:var(--dim)}\n.input:hover,.select:hover,.textarea:hover{border-color:rgba(255,255,255,.2)}\n.input:focus,.select:focus,.textarea:focus{border-color:var(--purple);box-shadow:var(--focus);background:rgba(255,255,255,.06)}\n.select{appearance:none;background-image:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%23aaa' stroke-width='2.5'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\");background-repeat:no-repeat;background-position:right 14px center;padding-right:38px}\n.select option{background:var(--bg1);color:var(--text)}\n.textarea{min-height:120px;resize:vertical;line-height:1.55}\n.field.invalid .input,.field.invalid .chip-input,.field.invalid .drop{border-color:var(--err) !important;box-shadow:0 0 0 4px rgba(255,92,122,.14)}\n.err{display:none;margin:0;font-size:12px;font-weight:600;color:var(--err)}\n.field.invalid .err{display:block}\n.hint{margin:0;font-size:12px;color:var(--dim)}\n.hint.warn{color:var(--warn)}\n.with-btn{position:relative}\n.with-btn .input{padding-right:52px}\n.with-btn .in-btn{position:absolute;right:6px;top:50%;transform:translateY(-50%);width:38px;height:38px;border-radius:11px;display:grid;place-items:center;color:var(--muted);transition:background-color .2s,color .2s}\n.with-btn .in-btn:hover{background:rgba(255,255,255,.08);color:#fff}\n.sr-date{position:absolute;right:6px;bottom:0;width:1px;height:1px;opacity:0;pointer-events:none}\n\n/* chips */\n.chip-input{display:flex;flex-wrap:wrap;align-items:center;gap:8px;min-height:50px;padding:7px 9px;border-radius:15px;background:rgba(255,255,255,.045);border:1px solid var(--stroke);transition:border-color .2s,box-shadow .2s}\n.chip-input:focus-within{border-color:var(--purple);box-shadow:var(--focus)}\n.chip-input input{flex:1;min-width:120px;border:0;outline:0;background:transparent;padding:6px;font-size:15px}\n.chip{display:inline-flex;align-items:center;gap:6px;padding:6px 8px 6px 12px;border-radius:999px;background:var(--purple-soft);border:1px solid rgba(147,40,255,.5);font-size:13px;font-weight:600;animation:pop .3s var(--ease)}\n.chip button{display:grid;place-items:center;width:20px;height:20px;border-radius:50%;color:var(--muted)}\n.chip button:hover{background:rgba(255,255,255,.15);color:#fff}\n.chip button svg{width:13px;height:13px}\n@keyframes pop{from{transform:scale(.7);opacity:0}to{transform:none;opacity:1}}\n.suggest{display:flex;flex-wrap:wrap;gap:6px}\n.sug{padding:5px 11px;border-radius:999px;font-size:12px;font-weight:600;color:var(--muted);background:rgba(255,255,255,.04);border:1px solid var(--stroke-faint);transition:background-color .2s,color .2s,border-color .2s,transform .15s}\n.sug:hover{color:#fff;border-color:var(--stroke);background:rgba(255,255,255,.08)}\n.sug:active{transform:scale(.94)}\n.sug.on{color:#fff;background:var(--purple-soft);border-color:rgba(147,40,255,.55)}\n\n/* drop zones */\n.drops{display:grid;grid-template-columns:1.35fr 1fr;gap:18px}\n.drop{position:relative;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:10px;min-height:196px;padding:22px;border-radius:22px;border:1.5px dashed rgba(255,255,255,.18);background:rgba(255,255,255,.025);text-align:center;cursor:pointer;overflow:hidden;transition:border-color .25s,background-color .25s,box-shadow .25s,transform .25s var(--ease)}\n.drop:hover{border-color:rgba(147,40,255,.6);background:var(--purple-faint)}\n.drop.over{border-color:var(--purple);background:var(--purple-soft);box-shadow:var(--glow);transform:scale(1.01)}\n.drop .ico{display:grid;place-items:center;width:52px;height:52px;border-radius:16px;background:rgba(147,40,255,.16);color:var(--purple-2)}\n.drop .ico svg{width:24px;height:24px}\n.drop b{font-size:15px}\n.drop span.sub{font-size:12px;color:var(--dim)}\n.drop.has-file{border-style:solid;border-color:rgba(147,40,255,.45)}\n.drop-cover{padding:0}\n.drop-cover img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}\n.drop-cover .shade{position:absolute;inset:auto 0 0 0;padding:14px;background:linear-gradient(transparent,rgba(0,0,0,.8));font-size:12px;font-weight:600;text-align:left}\n.file-row{display:flex;align-items:center;gap:12px;width:100%;text-align:left}\n.file-row .meta{min-width:0;flex:1}\n.file-row .meta b{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.file-row .meta span{font-family:var(--doto);font-weight:700;font-size:13px;color:var(--muted)}\n.progress{position:relative;width:100%;height:6px;border-radius:999px;background:rgba(255,255,255,.1);overflow:hidden}\n.progress i{position:absolute;inset:0 auto 0 0;width:0;border-radius:inherit;background:linear-gradient(90deg,var(--purple),var(--purple-2));box-shadow:0 0 12px var(--purple);transition:width .2s}\n.status-line{display:flex;align-items:center;gap:8px;width:100%;font-size:12px;font-weight:600;color:var(--muted);text-align:left}\n.status-line.ok{color:var(--ok)}.status-line.warn{color:var(--warn)}.status-line.bad{color:var(--err)}\n.status-line svg{width:15px;height:15px}\n.url-row{margin-top:14px}\n\n/* eq loader */\n.eq{display:inline-flex;align-items:flex-end;gap:3px;height:16px}\n.eq span{display:block;width:3px;height:100%;background:currentColor;border-radius:2px;transform-origin:bottom;animation:teq .9s ease-in-out infinite}\n.eq span:nth-child(2){animation-delay:.15s}.eq span:nth-child(3){animation-delay:.3s}.eq span:nth-child(4){animation-delay:.45s}\n@keyframes teq{0%,100%{transform:scaleY(.3)}50%{transform:scaleY(1)}}\n.spin{animation:spin 1s linear infinite}\n@keyframes spin{to{transform:rotate(360deg)}}\n\n/* roster */\n.roster{display:flex;gap:14px;overflow-x:auto;padding:4px 2px 10px;scroll-snap-type:x proximity}\n.ros{flex:none;width:76px;display:flex;flex-direction:column;align-items:center;gap:8px;scroll-snap-align:start}\n.ros .av{position:relative;width:62px;height:62px;border-radius:50%;padding:3px;border:2px solid transparent;transition:border-color .25s,transform .25s var(--ease),box-shadow .25s}\n.ros .av img{width:100%;height:100%;border-radius:50%;object-fit:cover;filter:grayscale(.85) brightness(.7);transition:filter .25s}\n.ros:hover .av{transform:translateY(-3px)}\n.ros:hover .av img{filter:none}\n.ros .nm{font-size:11px;font-weight:600;color:var(--muted);text-align:center;line-height:1.2;max-width:76px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.ros .role{position:absolute;left:50%;bottom:-6px;transform:translateX(-50%);padding:1px 7px;border-radius:999px;font-size:9px;font-weight:800;letter-spacing:.1em;background:var(--purple);color:#fff;box-shadow:0 4px 10px rgba(0,0,0,.4)}\n.ros.on .av{border-color:var(--purple);box-shadow:var(--glow)}\n.ros.on .av img{filter:none}\n.ros.on .nm{color:#fff}\n.ros .rid{font-family:var(--doto);font-weight:800;font-size:11px;color:var(--dim)}\n\n/* badge toggles */\n.tog{display:flex;align-items:flex-start;gap:12px;padding:15px;border-radius:18px;border:1px solid var(--stroke-faint);background:rgba(255,255,255,.03);text-align:left;transition:border-color .25s,background-color .25s,transform .15s}\n.tog:hover{border-color:var(--stroke)}\n.tog:active{transform:scale(.98)}\n.tog .tico{display:grid;place-items:center;width:36px;height:36px;border-radius:12px;background:rgba(255,255,255,.06);color:var(--muted);flex:none;transition:background-color .25s,color .25s}\n.tog b{display:block;font-size:14px}\n.tog small{display:block;font-size:12px;color:var(--dim);line-height:1.35;margin-top:2px}\n.tog.on{border-color:rgba(147,40,255,.6);background:var(--purple-faint)}\n.tog.on .tico{background:var(--purple);color:#fff;box-shadow:0 0 18px rgba(147,40,255,.5)}\n\n/* preview column */\n.preview-col{position:sticky;top:92px;display:flex;flex-direction:column;gap:18px;animation:rise .7s var(--ease) .1s both}\n.pv-card{position:relative;border-radius:30px;overflow:hidden;background:var(--bg1);border:1px solid var(--stroke-faint);box-shadow:0 30px 80px rgba(0,0,0,.55)}\n.pv-cover{position:relative;aspect-ratio:1/1;background:linear-gradient(135deg,#1c1424,#0d0d10)}\n.pv-cover img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity .5s}\n.pv-cover img.ok{opacity:1}\n.pv-empty{position:absolute;inset:0;display:grid;place-items:center;color:var(--dim)}\n.pv-empty svg{width:44px;height:44px;stroke-width:1.4}\n.pv-play{position:absolute;right:18px;bottom:18px;width:58px;height:58px;border-radius:50%;display:grid;place-items:center;background:var(--purple);color:#fff;box-shadow:var(--glow),0 14px 30px rgba(0,0,0,.5);transition:transform .2s var(--ease),opacity .2s}\n.pv-play:hover{transform:scale(1.07)}\n.pv-play:active{transform:scale(.94)}\n.pv-play:disabled{opacity:.35;cursor:not-allowed;transform:none}\n.pv-play svg{width:24px;height:24px;fill:currentColor}\n.pv-bar{height:3px;background:rgba(255,255,255,.08)}\n.pv-bar i{display:block;height:100%;width:0;background:var(--purple);box-shadow:0 0 10px var(--purple);transition:width .25s linear}\n.pv-info{padding:20px 22px 22px}\n.badges{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px;min-height:0}\n.badge{display:inline-flex;align-items:center;gap:5px;padding:3px 8px;border-radius:6px;font-size:10px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;background:rgba(255,255,255,.1);color:#fff}\n.badge.e{background:#fff;color:#000}\n.badge.x{background:var(--purple)}\n.badge svg{width:11px;height:11px}\n.pv-info h2{margin:0;font-size:22px;font-weight:700;line-height:1.25;word-break:break-word}\n.pv-info h3{margin:6px 0 0;font-family:var(--display);font-weight:400;font-size:12px;letter-spacing:.1em;text-transform:uppercase;background:linear-gradient(180deg,#fff 0%,#9a8fb0 140%);-webkit-background-clip:text;background-clip:text;color:transparent}\n.pv-meta{display:grid;grid-template-columns:1fr 1fr;gap:1px;margin:0;border-top:1px solid var(--stroke-faint);background:var(--stroke-faint)}\n.pv-meta div{padding:12px 22px;background:var(--bg1)}\n.pv-meta dt{font-size:10px;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:var(--dim)}\n.pv-meta dd{margin:3px 0 0;font-size:13px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.pv-meta dd.d{font-family:var(--doto);font-weight:800;font-size:14px}\n\n.panel{border-radius:22px;background:rgba(255,255,255,.035);border:1px solid var(--stroke-faint);overflow:hidden}\n.panel-head{display:flex;align-items:center;gap:10px;padding:14px 16px 14px 20px;cursor:pointer;user-select:none}\n.panel-head b{font-family:var(--display);font-weight:400;font-size:11px;letter-spacing:.16em;text-transform:uppercase}\n.panel-head .chev{margin-left:auto;transition:transform .3s var(--ease)}\n.panel.open .panel-head .chev{transform:rotate(180deg)}\n.code{display:none;max-height:260px;overflow:auto;margin:0;padding:0 20px 18px;font-family:var(--mono);font-size:11.5px;line-height:1.6;white-space:pre-wrap;word-break:break-all;color:rgba(245,245,247,.7);user-select:text}\n.panel.open .code{display:block}\n.c-k{color:var(--purple-2)}.c-v{color:#e9d8ff}.c-t{color:#7ee0c3}\n\n.dock{display:flex;flex-direction:column;gap:12px;padding:16px;border-radius:24px;background:rgba(18,18,20,.8);border:1px solid var(--stroke-faint);backdrop-filter:blur(22px);-webkit-backdrop-filter:blur(22px)}\n.seg{position:relative;display:grid;grid-template-columns:1fr 1fr;padding:4px;border-radius:999px;background:rgba(255,255,255,.05);border:1px solid var(--stroke-faint)}\n.seg button{position:relative;z-index:1;display:flex;align-items:center;justify-content:center;gap:7px;padding:9px 10px;border-radius:999px;font-size:12px;font-weight:700;color:var(--muted);transition:color .25s}\n.seg button.on{color:#fff}\n.seg button svg{width:15px;height:15px}\n.seg .ind{position:absolute;z-index:0;top:4px;bottom:4px;left:4px;width:calc(50% - 4px);border-radius:999px;background:rgba(255,255,255,.12);border:1px solid var(--stroke);transition:transform .4s var(--ease)}\n.seg[data-mode=live] .ind{transform:translateX(100%)}\n.mode-note{margin:0;font-size:12px;color:var(--dim);text-align:center;min-height:18px}\n.btn{display:inline-flex;align-items:center;justify-content:center;gap:9px;padding:13px 20px;border-radius:999px;font-weight:700;font-size:14px;border:1px solid var(--stroke);background:rgba(255,255,255,.05);transition:background-color .2s,border-color .2s,box-shadow .25s,transform .15s,opacity .2s;white-space:nowrap}\n.btn:hover{background:rgba(255,255,255,.1)}\n.btn:active{transform:scale(.97)}\n.btn:disabled{opacity:.5;cursor:not-allowed;transform:none}\n.btn-primary{background:var(--purple);border-color:transparent;color:#fff;box-shadow:0 10px 30px rgba(147,40,255,.35)}\n.btn-primary:hover{background:#a043ff;box-shadow:var(--glow),0 12px 34px rgba(147,40,255,.45)}\n.btn-big{width:100%;padding:17px 22px;font-size:15px}\n.btn-sm{padding:9px 14px;font-size:12px}\n.btn-danger{background:var(--err);border-color:transparent;color:#fff}\n.btn-danger:hover{background:#ff7590}\n.btn-row{display:grid;grid-template-columns:1fr 1fr;gap:10px}\n.kbd{font-family:var(--mono);font-size:10px;padding:2px 6px;border-radius:6px;background:rgba(255,255,255,.14);color:rgba(255,255,255,.8)}\n\n.edit-banner{display:flex;align-items:center;gap:14px;margin-bottom:22px;padding:14px 16px 14px 20px;border-radius:20px;background:linear-gradient(90deg,rgba(147,40,255,.2),rgba(147,40,255,.05));border:1px solid rgba(147,40,255,.45);animation:rise .4s var(--ease) both}\n.edit-banner img{width:44px;height:44px;border-radius:12px;object-fit:cover;background:var(--bg2)}\n.edit-banner .t{min-width:0;flex:1}\n.edit-banner .t small{display:block;font-size:10px;font-weight:800;letter-spacing:.2em;text-transform:uppercase;color:var(--purple-2)}\n.edit-banner .t b{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.dup{display:flex;gap:10px;align-items:center;padding:12px 14px;border-radius:14px;background:rgba(255,181,71,.08);border:1px solid rgba(255,181,71,.3);color:var(--warn);font-size:13px;font-weight:600;margin-top:4px}\n\n/* catalog */\n.cat-tools{display:flex;flex-wrap:wrap;gap:12px;align-items:center;margin-bottom:22px}\n.search{position:relative;flex:1;min-width:220px}\n.search svg{position:absolute;left:15px;top:50%;transform:translateY(-50%);color:var(--dim)}\n.search .input{padding-left:44px;border-radius:999px}\n.cat-tools .select{width:auto;min-width:150px;border-radius:999px}\n.notice{display:flex;align-items:center;gap:14px;padding:16px 18px;margin-bottom:22px;border-radius:20px;border:1px solid rgba(255,181,71,.3);background:rgba(255,181,71,.06);font-size:14px}\n.notice svg{color:var(--warn)}\n.notice .btn{margin-left:auto}\n.prs{margin-bottom:26px}\n.prs-list{display:flex;gap:10px;overflow-x:auto;padding-bottom:6px}\n.pr{flex:none;display:flex;align-items:center;gap:10px;padding:10px 14px;border-radius:14px;border:1px solid var(--stroke-faint);background:rgba(255,255,255,.04);font-size:13px;font-weight:600;color:var(--text);text-decoration:none;transition:border-color .2s,background-color .2s}\n.pr:hover{border-color:rgba(147,40,255,.5);background:var(--purple-faint)}\n.pr .n{font-family:var(--doto);font-weight:800;color:var(--purple-2)}\n.lbl-row{display:flex;align-items:center;gap:10px;margin-bottom:12px;font-size:11px;font-weight:700;letter-spacing:.18em;text-transform:uppercase;color:var(--muted)}\n.cat-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:24px}\n.song{position:relative;display:flex;flex-direction:column;border-radius:24px;overflow:hidden;background:var(--bg1);border:1px solid var(--stroke-faint);transition:transform .3s var(--ease),border-color .3s,box-shadow .3s;animation:rise .5s var(--ease) both}\n.song:hover{transform:translateY(-5px);border-color:var(--stroke);box-shadow:0 24px 50px rgba(0,0,0,.5)}\n.song .cv{position:relative;aspect-ratio:1/1;background:linear-gradient(135deg,#1c1424,#0d0d10)}\n.song .cv img{width:100%;height:100%;object-fit:cover;display:block}\n.song .acts{position:absolute;inset:0;display:flex;align-items:flex-end;justify-content:space-between;gap:8px;padding:12px;background:linear-gradient(transparent 45%,rgba(0,0,0,.78));opacity:0;transition:opacity .25s}\n.song:hover .acts,.song.playing .acts,.song:focus-within .acts{opacity:1}\n.song .acts .grp{display:flex;gap:8px}\n.song .acts .icon-btn{background:rgba(10,10,11,.6);backdrop-filter:blur(10px);border-color:var(--stroke)}\n.song .acts .play{width:46px;height:46px;background:var(--purple);border-color:transparent;box-shadow:var(--glow)}\n.song .acts .play svg{fill:currentColor}\n.song .inf{padding:14px 16px 16px}\n.song .inf h3{margin:0;font-size:15px;font-weight:700;line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.song .inf p{margin:3px 0 0;font-size:12px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.song .inf .row{display:flex;align-items:center;gap:6px;margin-top:10px;flex-wrap:wrap}\n.song .g{padding:2px 8px;border-radius:999px;font-size:10px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;background:rgba(255,255,255,.06);color:var(--muted)}\n.song .idx{position:absolute;left:12px;top:12px;padding:2px 8px;border-radius:8px;font-family:var(--doto);font-weight:800;font-size:12px;background:rgba(10,10,11,.6);backdrop-filter:blur(8px)}\n.song.playing{border-color:rgba(147,40,255,.6);box-shadow:var(--glow)}\n.song .pbar{height:3px;background:rgba(255,255,255,.06)}\n.song .pbar i{display:block;height:100%;width:0;background:var(--purple)}\n.empty{grid-column:1/-1;display:flex;flex-direction:column;align-items:center;gap:14px;padding:70px 20px;border-radius:26px;border:1px dashed var(--stroke);text-align:center;color:var(--muted)}\n.empty svg{width:34px;height:34px;color:var(--dim)}\n.skel{border-radius:24px;aspect-ratio:.78;background:linear-gradient(100deg,rgba(255,255,255,.03) 30%,rgba(255,255,255,.07) 50%,rgba(255,255,255,.03) 70%);background-size:200% 100%;animation:shim 1.3s linear infinite}\n@keyframes shim{to{background-position:-200% 0}}\n\n/* drawer */\n.scrim{position:fixed;inset:0;z-index:60;background:rgba(0,0,0,.55);backdrop-filter:blur(4px);animation:fadeIn .25s ease both}\n@keyframes fadeIn{from{opacity:0}to{opacity:1}}\n.drawer{position:fixed;top:0;right:0;bottom:0;z-index:61;width:min(480px,100%);display:flex;flex-direction:column;background:rgba(18,18,20,.96);border-left:1px solid var(--stroke);box-shadow:-30px 0 80px rgba(0,0,0,.6);animation:drawerIn .45s var(--ease) both}\n@keyframes drawerIn{from{transform:translateX(100%)}to{transform:none}}\n.drawer-head{display:flex;align-items:center;gap:12px;padding:20px 22px;border-bottom:1px solid var(--stroke-faint)}\n.drawer-head h2{margin:0;font-family:var(--display);font-weight:400;font-size:16px;letter-spacing:.14em;text-transform:uppercase}\n.drawer-head .icon-btn{margin-left:auto}\n.drawer-body{flex:1;overflow-y:auto;padding:22px}\n.drawer-foot{display:flex;gap:10px;padding:16px 22px;border-top:1px solid var(--stroke-faint)}\n.drawer-foot .btn{flex:1}\n.set-sec{margin-bottom:28px}\n.set-sec h3{display:flex;align-items:center;gap:10px;margin:0 0 6px;font-size:14px;font-weight:700}\n.set-sec h3 svg{color:var(--purple-2)}\n.set-sec>p{margin:0 0 16px;font-size:12.5px;color:var(--dim)}\n.set-sec .field{margin-bottom:14px}\n.checks{display:flex;flex-direction:column;gap:8px;margin-top:12px}\n.checks .status-line{font-size:13px}\n\n/* modal */\n.modal-wrap{position:fixed;inset:0;z-index:80;display:grid;place-items:center;padding:20px;background:rgba(0,0,0,.6);backdrop-filter:blur(6px);animation:fadeIn .25s ease both}\n.modal{width:min(460px,100%);padding:28px;border-radius:28px;background:var(--bg1);border:1px solid var(--stroke);box-shadow:0 40px 100px rgba(0,0,0,.7);animation:panelIn .45s var(--ease) both}\n@keyframes panelIn{from{opacity:0;transform:translateY(16px) scale(.95)}to{opacity:1;transform:none}}\n.modal .m-ico{display:grid;place-items:center;width:56px;height:56px;border-radius:18px;margin-bottom:18px;background:var(--purple-soft);color:var(--purple-2)}\n.modal .m-ico svg{width:26px;height:26px}\n.modal.danger .m-ico{background:rgba(255,92,122,.14);color:var(--err)}\n.modal.success .m-ico{background:rgba(61,220,151,.14);color:var(--ok)}\n.modal h2{margin:0 0 8px;font-family:var(--display);font-weight:400;font-size:19px;letter-spacing:.04em;line-height:1.25}\n.modal .m-body{color:var(--muted);font-size:14px}\n.modal .m-body p{margin:0 0 10px}\n.modal .m-acts{display:flex;flex-wrap:wrap;gap:10px;justify-content:flex-end;margin-top:22px}\n\n/* toasts */\n.toasts{position:fixed;top:84px;left:50%;z-index:90;display:flex;flex-direction:column;align-items:center;gap:10px;transform:translateX(-50%);pointer-events:none;width:min(440px,calc(100% - 32px))}\n.toast{display:flex;align-items:center;gap:10px;padding:12px 18px;border-radius:16px;background:rgba(26,26,31,.95);border:1px solid var(--stroke);box-shadow:0 20px 50px rgba(0,0,0,.5);font-size:13.5px;font-weight:600;pointer-events:auto;animation:toastIn .35s var(--ease) both}\n.toast.out{animation:toastOut .28s ease both}\n.build-stamp{display:flex;align-items:center;gap:6px;margin:22px 0 4px;font-size:11.5px;color:var(--dim);font-variant-numeric:tabular-nums;letter-spacing:.02em}.build-stamp svg{width:14px;height:14px}\n.upd-bar{position:fixed;top:calc(16px + 0px);left:50%;z-index:95;display:flex;align-items:center;gap:10px;padding:8px 8px 8px 16px;max-width:calc(100% - 24px);border-radius:999px;background:rgba(26,26,31,.96);border:1px solid rgba(147,40,255,.45);box-shadow:0 20px 60px rgba(0,0,0,.6),0 0 0 4px rgba(147,40,255,.08);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);font-size:13px;font-weight:600;transform:translateX(-50%);animation:updIn .45s var(--ease) both}\n.upd-bar>svg{width:16px;height:16px;flex:none;color:#b47bff}.upd-bar span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.upd-bar em{font-style:normal;color:var(--dim);font-weight:500}.upd-bar .btn{flex:none}\n.upd-x{flex:none;display:grid;place-items:center;width:32px;height:32px;border-radius:50%;border:0;background:transparent;color:var(--dim);cursor:pointer;transition:background-color .2s,color .2s}.upd-x:hover{background:rgba(255,255,255,.08);color:#fff}.upd-x svg{width:16px;height:16px}\n@media (max-width:520px){.upd-bar em{display:none}}\n.mn-list{list-style:none;margin:4px 0 0;padding:0;display:flex;flex-direction:column;gap:12px;text-align:left}\n.mn-list li{display:flex;align-items:flex-start;gap:12px;opacity:0;animation:rise .4s var(--ease) both}\n.mn-list li>span:first-child{flex:none;display:grid;place-items:center;width:32px;height:32px;border-radius:10px;background:var(--purple-faint);color:var(--purple-2)}.mn-list li svg{width:16px;height:16px}\n.mn-list b{display:block;font-size:13.5px}.mn-list small{display:block;font-size:12.5px;color:var(--dim);line-height:1.45}\n.mn-build{margin:14px 0 0 !important;font-size:11.5px;color:var(--dim);font-variant-numeric:tabular-nums}\n@keyframes updIn{from{opacity:0;transform:translate(-50%,-16px)}to{opacity:1;transform:translateX(-50%)}}\n.toast.ok svg{color:var(--ok)}.toast.bad svg{color:var(--err)}.toast.info svg{color:var(--purple-2)}\n@keyframes toastIn{from{opacity:0;transform:translateY(-14px) scale(.96)}to{opacity:1;transform:none}}\n@keyframes toastOut{to{opacity:0;transform:translateY(-10px)}}\n\n/* release countdown */\n.badge.soon{background:linear-gradient(90deg,#ff8a3d,#ff3d7f);color:#fff}\n.pv-count{display:flex;flex-wrap:wrap;align-items:center;gap:6px 8px;margin:14px 0 0;padding:9px 12px;border-radius:12px;background:rgba(255,138,61,.1);border:1px solid rgba(255,138,61,.3);color:#ffb37d;font-size:12px;font-weight:700}\n.pv-count b{margin-left:auto;font-family:var(--doto);font-weight:900;font-size:15px;color:#fff;white-space:nowrap}\n.pv-count svg{width:15px;height:15px}\n.song .cd{display:block;margin-top:8px;font-family:var(--doto);font-weight:800;font-size:12px;color:#ffb37d}\ninput[type=datetime-local].input{min-height:50px}\n\n/* reorder */\n.ro-head{display:flex;align-items:center;gap:12px;margin-bottom:18px;padding:14px 18px;border-radius:18px;background:var(--purple-faint);border:1px solid rgba(147,40,255,.35);font-size:13.5px;color:var(--muted)}\n.ro-head svg{color:var(--purple-2)}\n.cat-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}\n.ro-row{display:flex;align-items:center;gap:12px;padding:8px 10px 8px 6px;border-radius:16px;background:rgba(255,255,255,.035);border:1px solid var(--stroke-faint);transition:border-color .2s,background-color .2s}\n.ro-row.moved{border-color:rgba(147,40,255,.45);background:var(--purple-faint)}\n.ro-row .handle{display:grid;place-items:center;width:36px;height:44px;border-radius:10px;color:var(--dim);cursor:grab;touch-action:none;flex:none}\n.ro-row .handle:hover{color:#fff;background:rgba(255,255,255,.06)}\n.ro-row .handle:active{cursor:grabbing}\n.ro-row .pos{width:30px;flex:none;font-family:var(--doto);font-weight:800;font-size:14px;color:var(--purple-2);text-align:center}\n.ro-row img{width:44px;height:44px;flex:none;border-radius:10px;object-fit:cover;background:var(--bg2)}\n.ro-row .t{flex:1;min-width:0}\n.ro-row .t b{display:block;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.ro-row .t small{display:block;font-size:12px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.ro-row .mv{display:flex;gap:4px;flex:none}\n.ro-row .mv .icon-btn{width:34px;height:34px}\n.ro-ghost{opacity:.4;border-style:dashed;border-color:var(--purple)}\n.ro-chosen{box-shadow:var(--glow);background:var(--bg2)}\n.reorder-bar{position:fixed;left:12px;right:12px;bottom:calc(16px + env(safe-area-inset-bottom));z-index:26;margin:0 auto;width:fit-content;max-width:calc(100% - 24px);display:flex;align-items:center;gap:10px;padding:8px 8px 8px 18px;border-radius:999px;background:rgba(18,18,20,.94);border:1px solid var(--stroke);box-shadow:0 20px 60px rgba(0,0,0,.6);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);animation:rise .4s var(--ease) both}\n.reorder-bar .cnt{font-size:13px;font-weight:600;color:var(--muted);white-space:nowrap}\n.reorder-bar .cnt b{font-family:var(--doto);font-weight:900;color:#fff;font-size:15px}\n.reorder-bar .seg{width:104px}\n.reorder-bar .seg button .t{display:none}\n.reorder-bar .btn{padding:11px 18px}\n\n/* artists */\n.art-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:22px}\n.artist-card{position:relative;overflow:hidden;border-radius:26px;border:1px solid var(--stroke-faint);background:var(--bg1);padding:28px 18px 20px;text-align:center;animation:rise .5s var(--ease) both;transition:transform .3s var(--ease),border-color .3s,box-shadow .3s}\n.artist-card:hover{transform:translateY(-4px);border-color:var(--stroke);box-shadow:0 24px 50px rgba(0,0,0,.5)}\n.artist-card .bg{position:absolute;inset:0;background-size:cover;background-position:center;opacity:.32;filter:saturate(1.2)}\n.artist-card .bg::after{content:\"\";position:absolute;inset:0;background:linear-gradient(180deg,rgba(18,18,20,.15),var(--bg1) 80%)}\n.artist-card>*:not(.bg){position:relative}\n.ph{border-radius:50%;padding:4px;border:2px solid var(--purple);box-shadow:var(--glow);background-color:var(--bg2);background-size:cover;background-position:center;background-clip:content-box}\n.artist-card .ph{width:104px;height:104px;margin:0 auto 14px}\n.artist-card h3{margin:0;font-size:17px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.artist-card .role{margin:4px 0 0;font-family:var(--display);font-size:10px;letter-spacing:.16em;text-transform:uppercase;color:var(--muted)}\n.artist-card .meta{display:flex;justify-content:center;flex-wrap:wrap;gap:6px;margin-top:12px}\n.artist-card .meta span{display:inline-flex;align-items:center;gap:5px;max-width:100%;padding:3px 9px;border-radius:999px;font-size:11px;font-weight:600;background:rgba(255,255,255,.07);color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.artist-card .meta svg{width:12px;height:12px}\n.artist-card .meta .id{font-family:var(--doto);font-weight:800;color:var(--purple-2)}\n.artist-card .songs{margin:10px 0 0;font-size:12px;color:var(--dim)}\n.rid-pill{margin-left:auto;padding:4px 10px;border-radius:999px;font-family:var(--doto);font-weight:800;font-size:13px;color:var(--purple-2);background:var(--purple-faint)}\n.rid-pill+.icon-btn{margin-left:0 !important}\n.a-hero{position:relative;height:150px;margin:-22px -22px 62px;background:linear-gradient(135deg,#21142f,#0d0d10);background-size:cover;background-position:center}\n.a-hero::after{content:\"\";position:absolute;inset:0;background:linear-gradient(transparent 25%,rgba(18,18,20,.97))}\n.a-hero .ph{position:absolute;left:22px;bottom:-46px;z-index:1;width:100px;height:100px}\n.a-hero .nm{position:absolute;left:136px;right:22px;bottom:-42px;z-index:1;min-width:0}\n.a-hero .nm b{display:block;font-size:18px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.a-hero .nm small{display:block;font-family:var(--display);font-size:10px;letter-spacing:.14em;text-transform:uppercase;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.mini-drops{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:14px}\n.drop.mini{min-height:120px;padding:14px;gap:6px;background-size:cover;background-position:center}\n.drop.mini .ico{width:40px;height:40px;border-radius:12px}\n.drop.mini .ico svg{width:20px;height:20px}\n.drop.mini b{font-size:13px}\n.drop.mini.has-file .ico,.drop.mini.has-file b{opacity:0}\n.mini-status{position:absolute;left:8px;right:8px;bottom:8px}\n.mini-status .status-line{padding:5px 8px;border-radius:9px;background:rgba(0,0,0,.65);font-size:11px}\n.drawer-foot.col{flex-direction:column}\n.drawer .set-sec .field,.drawer .grid2{margin-bottom:14px}\n.drawer .grid2 .field{margin-bottom:0}\n\n/* artist card actions */\n.artist-card .a-acts{position:absolute !important;top:10px;right:10px;z-index:2;display:flex;gap:6px;opacity:0;transition:opacity .2s}\n.artist-card:hover .a-acts,.artist-card:focus-within .a-acts{opacity:1}\n.artist-card .a-acts .icon-btn{width:34px;height:34px;background:rgba(10,10,11,.6);backdrop-filter:blur(8px)}\n\n/* lyrics */\n.lyr-grid{display:grid;grid-template-columns:320px minmax(0,1fr);gap:24px;align-items:start}\n.lyr-side{position:sticky;top:92px;display:flex;flex-direction:column;gap:12px;min-width:0}\n.lyr-list{max-height:calc(calc(100vh - env(safe-area-inset-top,0px)) - 290px);overflow:auto;display:flex;flex-direction:column;gap:4px;padding-right:4px}\n.lyr-item{display:flex;align-items:center;gap:10px;width:100%;padding:8px;border-radius:14px;border:1px solid transparent;text-align:left;transition:background-color .2s,border-color .2s}\n.lyr-item:hover{background:rgba(255,255,255,.05)}\n.lyr-item.on{background:var(--purple-faint);border-color:rgba(147,40,255,.5)}\n.lyr-item img{width:42px;height:42px;border-radius:10px;object-fit:cover;background:var(--bg2);flex:none}\n.lyr-item .t,.lyr-head .t{flex:1;min-width:0}\n.lyr-item b,.lyr-item small,.lyr-head b,.lyr-head small{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.lyr-item b{font-size:13.5px}.lyr-item small,.lyr-head small{font-size:12px;color:var(--muted)}\n.lchip{flex:none;padding:2px 8px;border-radius:999px;font-size:10px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;background:rgba(255,255,255,.06);color:var(--dim)}\n.lchip.sync{background:rgba(61,220,151,.12);color:var(--ok)}.lchip.plain{background:rgba(255,181,71,.1);color:var(--warn)}\n.lyr-main{min-width:0;padding:22px;border-radius:26px;background:rgba(255,255,255,.035);border:1px solid var(--stroke-faint)}\n.lyr-head{display:flex;align-items:center;gap:14px;margin-bottom:18px}\n.lyr-head img{width:56px;height:56px;border-radius:14px;object-fit:cover;background:var(--bg2);flex:none}\n.lyr-head b{font-size:18px}\n.lyr-back{display:none !important}\n.lyr-stat{flex:none;font-family:var(--doto);font-weight:800;font-size:14px;color:var(--purple-2);white-space:nowrap}\n.lyr-player{display:flex;align-items:center;gap:12px;padding:10px 14px 10px 10px;border-radius:999px;background:var(--bg1);border:1px solid var(--stroke-faint);margin-bottom:14px}\n.lyr-player .lp{width:46px;height:46px;border-radius:50%;display:grid;place-items:center;background:var(--purple);color:#fff;box-shadow:var(--glow);flex:none;transition:transform .15s}\n.lyr-player .lp:active{transform:scale(.92)}\n.lyr-player .lp svg{fill:currentColor}\n.tc{font-family:var(--doto);font-weight:800;font-size:15px;min-width:78px}\n.seek{flex:1;min-width:40px;accent-color:var(--purple)}\n.lyr-tools{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:14px}\n.lyr-tools .seg{width:220px}\n.lyr-text{min-height:420px;line-height:1.8}\n.stamp-bar{position:sticky;top:76px;z-index:3;display:flex;gap:10px;align-items:center;margin-bottom:12px;padding:10px;border-radius:20px;background:rgba(18,18,20,.94);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);border:1px solid var(--stroke)}\n.stamp-bar .btn-primary{flex:1;min-width:0}\n.stamp-bar .btn-primary span{overflow:hidden;text-overflow:ellipsis}\n.lr-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:4px;max-height:60vh;overflow:auto}\n.lr{display:grid;grid-template-columns:96px minmax(0,1fr) auto auto;gap:8px;align-items:center;padding:6px 8px;border-radius:12px;border:1px solid transparent;transition:background-color .2s,border-color .2s}\n.lr.cur{border-color:var(--purple);background:var(--purple-faint)}\n.lyr-tune{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:-2px 0 12px;padding:0 4px;font-size:12px;color:var(--dim);font-variant-numeric:tabular-nums}.lyr-tune[hidden]{display:none}\n.lyr-tune>span:first-child{min-width:120px;color:var(--muted);font-weight:600}.lyr-tune .sep{margin-left:10px}.lyr-tune .btn{padding:5px 10px;font-size:11.5px}\n.stamp-bar .btn-primary{touch-action:manipulation;-webkit-user-select:none;user-select:none}\n.lr .tx{color:var(--muted);cursor:pointer;font-size:14.5px;line-height:1.4;transition:color .2s,text-shadow .2s}\n.lr.live .tx{color:#fff;text-shadow:0 0 18px rgba(147,40,255,.7)}\n.lr .tx{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}\n.lr.replay{border-color:rgba(147,40,255,.45);animation:lpPulse 1s ease-in-out infinite}\n.lr.replay.hit{background:var(--purple-soft);border-color:var(--purple);box-shadow:0 0 0 1px rgba(147,40,255,.35),0 0 28px rgba(147,40,255,.3);animation:none}\n.lr.replay.hit .tx{color:#fff;text-shadow:0 0 18px rgba(147,40,255,.8)}\n@keyframes lpPulse{50%{background:rgba(147,40,255,.1)}}\n.lr.hdr .tx{font-family:var(--display);font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:var(--purple-2)}\n.lr .ex{grid-column:2/-1;font-size:13px;padding:8px 10px}\n.lr .icon-btn{width:32px;height:32px}\n.lr .icon-btn.on{color:var(--purple-2);border-color:rgba(147,40,255,.5)}\n.lt-in{width:100%;padding:7px 6px;border-radius:10px;background:rgba(255,255,255,.05);border:1px solid var(--stroke-faint);font-family:var(--doto);font-weight:800;font-size:13px;text-align:center;outline:none;color:var(--text)}\n.lt-in:focus{border-color:var(--purple)}\n.lt-in.set{color:var(--ok)}\n.lyr-code-panel{margin-top:16px}\n.lyr-code-panel .panel-head{gap:10px}\n.lyr-code-panel .panel-head .chev{margin-left:0}\n.lyr-foot{display:flex;gap:10px;align-items:center;margin-top:18px;flex-wrap:wrap}\n.lyr-foot .seg{width:220px}\n.lyr-foot .btn-primary{flex:1}\n\n/* bulk import */\n.drawer.wide{width:min(820px,100%)}\n.q-drop{min-height:130px;margin-bottom:14px}\n#q-cloud-hint{margin:0 0 14px}\n.q-shared{display:flex;flex-direction:column;gap:10px;margin-bottom:18px;padding:14px;border-radius:18px;background:rgba(255,255,255,.03);border:1px solid var(--stroke-faint)}\n.q-shared .q-fields{grid-template-columns:repeat(4,minmax(0,1fr))}\n.q-shared .btn{align-self:flex-start}\n.input.sm{padding:9px 11px;border-radius:11px;font-size:13px}\n.q-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:12px}\n.q-item{display:flex;flex-direction:column;gap:10px;padding:12px;border-radius:18px;background:rgba(255,255,255,.035);border:1px solid var(--stroke-faint);animation:rise .4s var(--ease) both;transition:border-color .3s}\n.q-item.ready{border-color:rgba(61,220,151,.4)}\n.q-top{display:flex;gap:12px;align-items:center;min-width:0}\n.q-cv{width:56px;height:56px;flex:none;display:grid;place-items:center;border-radius:12px;background:var(--bg2) center/cover no-repeat;color:var(--dim)}\n.q-meta{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px}\n.q-meta b{font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.q-st{display:inline-flex;align-items:center;gap:6px;min-width:0;font-size:12px;font-weight:600;color:var(--muted)}\n.q-st>span:last-child{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.q-st svg{width:14px;height:14px}\n.q-st.ready{color:var(--ok)}.q-st.needs{color:var(--warn)}.q-st.bad{color:var(--err)}.q-st.busy{color:var(--purple-2)}\n.q-acts{display:flex;gap:6px;flex:none}\n.q-acts .icon-btn{width:34px;height:34px}\n.q-fields{display:grid;gap:8px}\n.q-item .q-fields{grid-template-columns:repeat(6,minmax(0,1fr))}\n.q-item .q-fields input{grid-column:span 2}\n.q-item .q-fields input:nth-child(n+4){grid-column:span 3}\n\n/* models */\n.m-hero{display:flex;align-items:center;gap:16px;margin-bottom:22px;min-width:0}\n.m-hero>div:last-child{min-width:0}\n.m-pv{width:84px;height:112px;flex:none;border-radius:16px;background:var(--bg2) center/cover no-repeat;border:2px solid var(--purple);box-shadow:var(--glow)}\n.m-hero b{display:block;font-size:20px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.m-hero small{display:block;color:var(--muted);font-size:13px;margin-top:4px}\n.m-sec{padding-top:6px}\n.m-sec h3 small{margin-left:auto;font-size:11px;font-weight:600;color:var(--dim)}\n.m-photo-tools{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:12px}\n.m-link-col{display:flex;flex-direction:column;gap:10px;min-width:0}\n.m-link-col .field{margin-bottom:0 !important}\n.m-import{margin-bottom:14px}.m-import summary{cursor:pointer;margin-bottom:10px;font-size:13px;font-weight:700;color:var(--purple-2)}.m-import textarea{min-height:90px;margin-bottom:10px}\n.m-photos{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:10px}\n.m-ph{position:relative;aspect-ratio:3/4;overflow:hidden;border-radius:14px;border:2px solid transparent;background:var(--bg2) center/cover no-repeat;animation:pop .3s var(--ease)}\n.m-ph.hs{border-color:var(--purple);box-shadow:var(--glow)}\n.m-ph.hs::before{content:\"Headshot\";position:absolute;left:6px;bottom:42px;padding:3px 7px;border-radius:6px;background:var(--purple);font-size:10px;font-weight:800}\n.m-kind{position:absolute;top:6px;left:6px;padding:3px 8px;border-radius:999px;background:rgba(0,0,0,.65);color:#fff;font-size:10px;font-weight:800;letter-spacing:.06em;text-transform:uppercase}\n.m-busy{position:absolute;left:6px;right:6px;top:30px;display:flex;align-items:center;gap:6px;padding:3px 6px;border-radius:6px;background:rgba(0,0,0,.65);font-size:11px;font-weight:700;color:var(--purple-2)}.m-busy.warn{color:var(--warn)}\n.m-pa{position:absolute;left:0;right:0;bottom:0;display:flex;justify-content:space-between;padding:6px;background:linear-gradient(transparent,rgba(0,0,0,.85))}\n.m-pa .icon-btn{width:30px;height:30px;background:rgba(10,10,11,.6)}\n.m-ph.hs [data-pa=star]{color:var(--warn)}\n.m-unit{width:200px;margin-bottom:14px}\n.grid3.m-meas{grid-template-columns:repeat(5,minmax(0,1fr))}\n.model-card{position:relative;overflow:hidden;border-radius:24px;background:var(--bg1);border:1px solid var(--stroke-faint);animation:rise .5s var(--ease) both;transition:transform .3s var(--ease),border-color .3s}\n.model-card:hover{transform:translateY(-4px);border-color:var(--stroke)}\n.mc-img{position:relative;aspect-ratio:3/4;display:grid;place-items:center;color:var(--dim);background:var(--bg2) center/cover no-repeat}\n.mc-av{position:absolute;left:10px;top:10px;padding:3px 9px;border-radius:999px;font-size:10px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;background:rgba(61,220,151,.9);color:#04150d}\n.mc-av.booked,.mc-av.onhold{background:rgba(255,92,122,.9);color:#fff}.mc-av.limited{background:rgba(255,181,71,.92);color:#1d1100}\n.model-card .a-acts{position:absolute;top:10px;right:10px;display:flex;gap:6px;opacity:0;transition:opacity .2s}\n.model-card:hover .a-acts,.model-card:focus-within .a-acts{opacity:1}\n.model-card .a-acts .icon-btn{width:34px;height:34px;background:rgba(10,10,11,.6);backdrop-filter:blur(8px)}\n.mc-inf{padding:14px 16px 16px}\n.mc-inf h3{margin:0;font-size:16px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.mc-inf p{margin:3px 0 0;font-size:12px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.mc-stats{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.5fr) minmax(0,.8fr);gap:6px;margin-top:12px}\n.mc-stats span{padding:7px 8px;border-radius:10px;background:rgba(255,255,255,.04);min-width:0}\n.mc-stats small{display:block;font-size:9px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:var(--dim)}\n.mc-stats b{display:block;font-family:var(--doto);font-weight:900;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n\n.mod-tools .select{min-width:130px}\n.comp-modal{width:min(1180px,100%);max-height:calc(calc(100vh - env(safe-area-inset-top,0px)) - 40px);display:flex;flex-direction:column;padding:22px}\n.comp-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin-bottom:14px}\n.comp-head h2{margin:0}\n.comp-frame{width:100%;height:min(72vh,860px);border:1px solid var(--stroke);border-radius:18px;background:#0a0a0b}\n.comp-modal .hint{margin:10px 0 0;word-break:break-all}\n\n/* projects */\n.proj-card{padding:0;color:inherit;font:inherit}\n.proj-head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:20px}\n.proj-layout{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:24px;align-items:start}\n.proj-layout>*{min-width:0}\n.proj-prev{position:sticky;top:92px;min-width:0}\n.proj-prev iframe{display:block;width:100%;height:calc(calc(100vh - env(safe-area-inset-top,0px)) - 210px);min-height:480px;border:1px solid var(--stroke);border-radius:24px;background:#0a0a0b}\n.proj-foot{position:sticky;bottom:12px;z-index:4;padding:12px;border-radius:24px;background:rgba(18,18,20,.92);border:1px solid var(--stroke);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px)}\n.q-item .q-credits input{grid-column:span 2 !important}\n\n/* drafts */\n.eyebrow-row{display:flex;align-items:center;gap:12px;flex-wrap:wrap}\n.draft-pill{display:inline-flex;align-items:center;gap:6px;padding:4px 10px;border-radius:999px;font-size:11px;font-weight:700;color:var(--ok);background:rgba(61,220,151,.1);border:1px solid rgba(61,220,151,.28);animation:pop .3s var(--ease)}\n.draft-pill svg{width:13px;height:13px}\n.draft-pill.edit{color:var(--warn);background:rgba(255,181,71,.08);border-color:rgba(255,181,71,.3)}\n.badge.draft{background:rgba(255,181,71,.16);color:var(--warn)}\n.mc-draft{position:absolute;left:10px;bottom:10px;display:inline-flex;align-items:center;gap:5px;padding:3px 9px;border-radius:999px;font-size:10px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;background:rgba(255,181,71,.92);color:#1d1100}\n.mc-draft svg{width:12px;height:12px}\n.m-draft{display:flex;align-items:center;gap:8px;font-size:12px;font-weight:600;color:var(--ok)}\n.m-draft svg{width:14px;height:14px}\n.m-draft .lbl-action{color:var(--err)}\n.m-draft .lbl-action:hover{background:rgba(255,92,122,.12)}\n\n/* responsive */\n@media (max-width:1060px){\n  .proj-layout{grid-template-columns:minmax(0,1fr)}\n  .proj-prev{position:relative;top:0}\n  .proj-prev iframe{height:70vh}\n  .lyr-grid{grid-template-columns:1fr}\n  .lyr-side{position:relative;top:0}\n  .lyr-list{max-height:none}\n  .lyr-grid.has-sel .lyr-side,.lyr-grid:not(.has-sel) .lyr-main{display:none}\n  .lyr-back{display:inline-grid !important}\n  .compose-grid{grid-template-columns:1fr}\n  .preview-col{position:relative;top:0;order:-1;animation:none}\n  .pv-card{display:grid;grid-template-columns:132px 1fr}\n  .pv-cover{aspect-ratio:auto;min-height:132px}\n  .pv-play{width:44px;height:44px;right:10px;bottom:10px}\n  .pv-play svg{width:18px;height:18px}\n  .pv-bar{display:none}\n  .pv-info{padding:16px 18px}\n  .pv-info h2{font-size:18px}\n  .pv-meta{grid-column:1/-1}\n  .dock{position:fixed;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:25;padding:10px;border-radius:999px;box-shadow:0 20px 60px rgba(0,0,0,.6)}\n  .dock .btn-big{padding:14px 18px}\n  .dock .btn-row,.dock .mode-note{display:none}\n  .dock-inner{display:grid;grid-template-columns:1fr 1.4fr;gap:10px;align-items:center}\n  .panel-code .code{max-height:200px}\n  .m-actions{display:grid !important}\n  main{padding-bottom:150px}\n}\n@media (min-width:1061px){.dock-inner{display:contents}.m-actions{display:none}}\n@media (max-width:760px){\n  .topbar{flex-wrap:wrap;gap:12px}\n  .tabs{order:3;width:100%;margin:0}\n  .tab{flex:1 1 0;min-width:0;justify-content:center;gap:0;padding:11px 0;font-size:0;line-height:1;white-space:nowrap;overflow:hidden}\n  .tab svg{width:19px;height:19px}\n  .tab.active{flex:0 0 auto;gap:7px;padding:11px 16px;font-size:12.5px}\n  .tab .count{display:none}\n  .conn .conn-text{display:none}\n  .top-right{margin-left:auto}\n  .grid2,.drops{grid-template-columns:1fr}\n  .grid3{grid-template-columns:1fr}\n  .card{padding:18px;border-radius:22px}\n  .card-head p{display:none}\n  .cat-grid{grid-template-columns:repeat(2,1fr);gap:14px}\n  .song .acts{opacity:1}\n  .toasts{top:120px}\n  .input,.select,.textarea,.chip-input input{font-size:16px}\n  main{padding-left:14px;padding-right:14px}\n  .topbar{padding:12px 14px}\n  .page-head{margin-bottom:20px}\n  .page-head .btn{width:100%}\n  .drop{min-height:150px;padding:18px}\n  .drop-cover{min-height:220px}\n  .pv-card{grid-template-columns:112px 1fr;border-radius:24px}\n  .pv-cover{min-height:112px}\n  .pv-meta div{padding:10px 16px}\n  .cat-tools{gap:10px}\n  .search{flex:1 1 100%;min-width:0}\n  .cat-tools .select{flex:1 1 calc(50% - 30px);min-width:0}\n  .song .inf{padding:12px}\n  .song .acts{padding:8px}\n  .song .acts .icon-btn{width:34px;height:34px}\n  .song .acts .play{width:40px;height:40px}\n  .notice{flex-wrap:wrap}\n  .notice .btn{margin-left:0;width:100%}\n  .edit-banner{flex-wrap:wrap}\n  .edit-banner .btn{width:100%}\n  .modal{padding:22px;border-radius:24px}\n  .modal .m-acts .btn{flex:1}\n  .drawer-body{padding:18px}\n  .a-hero{margin:-18px -18px 62px}\n  .art-grid{grid-template-columns:repeat(2,1fr);gap:12px}\n  .artist-card{padding:20px 10px 14px;border-radius:20px}\n  .artist-card .ph{width:78px;height:78px}\n  .artist-card h3{font-size:15px}\n  .ro-row{gap:8px}\n  .ro-row img{width:38px;height:38px}\n  .ro-row .pos{width:22px;font-size:12px}\n  .ro-row .mv .icon-btn{width:32px;height:32px}\n  .ro-head{font-size:12.5px}\n  .artist-card .a-acts,.model-card .a-acts{opacity:1}\n  .m-photo-tools{grid-template-columns:1fr}\n  .grid3.m-meas{grid-template-columns:1fr 1fr}\n  .comp-modal{padding:14px;border-radius:20px}\n  .comp-frame{height:62vh}\n  .comp-modal .m-acts .btn{flex:1 1 calc(50% - 5px);padding:11px 10px;font-size:12.5px}\n  .m-photos{grid-template-columns:repeat(3,minmax(0,1fr))}\n\n  .q-item .q-fields input,.q-item .q-fields input:nth-child(n+4),.q-item .q-credits input{grid-column:1/-1 !important}\n\n  .q-shared .q-fields{grid-template-columns:1fr 1fr}\n  .q-top{flex-wrap:wrap}\n  .q-meta{flex-basis:calc(100% - 70px)}\n  .q-acts{margin-left:auto}\n  .lyr-main{padding:14px;border-radius:20px}\n  .lyr-head b{font-size:16px}\n  .lr{grid-template-columns:82px minmax(0,1fr) auto;padding:6px 4px}\n  .lr [data-lact=clear]{display:none}\n  .tc{min-width:62px;font-size:13px}\n  #lyr-dur{display:none}\n  .lyr-tools .seg,.lyr-foot .seg{width:100%}\n  .lyr-foot .btn-primary{flex:1 1 100%}\n  .stamp-bar{top:118px}\n}\n@media (max-width:480px){\n  .brand small{display:none}\n\n  .ro-row .mv .icon-btn[data-mv=top]{display:none}\n  .reorder-bar{padding-left:14px;gap:6px}\n  .reorder-bar .btn{padding:10px 14px}\n  .mini-drops{grid-template-columns:1fr}\n  .seg button .t{display:none}\n  .seg button{padding:10px}\n  .dock-inner{grid-template-columns:104px 1fr}\n  .cat-grid{gap:10px}\n  .song{border-radius:18px}\n  .song .inf h3{font-size:13px}\n  .song .idx{display:none}\n  .roster{gap:10px}\n  .ros{width:66px}\n  .ros .av{width:54px;height:54px}\n}\n@media (max-width:760px){\n  .lyr-foot.proj-foot{flex-wrap:nowrap;gap:8px;padding:8px;border-radius:999px}\n  .lyr-foot.proj-foot .seg{width:96px;flex:none}\n  .lyr-foot.proj-foot .seg .t{display:none}\n  .lyr-foot.proj-foot .seg button{padding:10px 6px}\n  .lyr-foot.proj-foot [data-pact=copy]{flex:none;width:44px;height:44px;padding:0;font-size:0;gap:0}\n  .lyr-foot.proj-foot .btn-primary{flex:1 1 auto;min-width:0;padding:12px 14px;font-size:13px}\n}\n/* secure sign-in */\n.auth-box{margin-top:14px}\n#s-signin-box .field{margin-bottom:12px !important}\n.gh-btn{width:100%;justify-content:center;background:#f5f3ff;color:#0b0a10;border-color:transparent;font-weight:700}\n.gh-btn:hover:not(:disabled){background:#fff;transform:translateY(-1px)}\n.gh-btn:disabled{opacity:.45;cursor:not-allowed}\n.or-line{display:flex;align-items:center;gap:10px;margin:14px 0 12px;font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:var(--muted,#8b8698)}\n.or-line::before,.or-line::after{content:\"\";flex:1;height:1px;background:rgba(255,255,255,.1)}\n/* profile preview */\n#a-hero{display:none}\n.pp{margin:0 0 22px}\n.pp-bar{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}\n.pp-bar .view-seg{margin:0}\n.pp-stage{position:relative;margin-top:10px;overflow:hidden;border-radius:22px;border:1px solid var(--stroke);background:#06050a}\n.pp-stage.mobile{width:min(100%,300px);margin-left:auto;margin-right:auto;border-radius:30px;border:6px solid #1c1b22}\n.pp-screen{transform-origin:top left;background:#07060b;font-family:var(--sans)}\n.pp-hero{position:relative;isolation:isolate;overflow:hidden;display:flex;align-items:flex-end;min-height:405px;color:#fff;background:#151320 center/cover no-repeat;cursor:grab;touch-action:none;user-select:none}\n.pp-hero:active{cursor:grabbing}\n.desktop .pp-hero{min-height:450px;border-radius:34px;margin:24px}\n.pp-shade{position:absolute;inset:0;z-index:-1;background:radial-gradient(120% 90% at 15% 110%,rgba(147,40,255,.45),transparent 60%),linear-gradient(180deg,rgba(6,5,10,.15),rgba(6,5,10,.45) 45%,rgba(6,5,10,.96));pointer-events:none}\n.pp-inner{display:flex;flex-direction:column;gap:16px;width:100%;padding:20px;pointer-events:none}\n.desktop .pp-inner{flex-direction:row;align-items:flex-end;padding:36px}\n.pp-av{position:relative;width:112px;aspect-ratio:1;flex:none}.desktop .pp-av{width:168px}\n.pp-ring{position:absolute;inset:-5px;border-radius:50%;background:conic-gradient(var(--purple),#ff2d78,#c3ab69,var(--purple))}\n.pp-img{position:absolute;inset:0;border-radius:50%;border:3px solid #0b0a10;background:#222 center/cover no-repeat}\n.pp-kick{margin:0;font-size:11px;font-weight:800;letter-spacing:.22em;text-transform:uppercase;color:#c3ab69}\n.pp-name{margin:4px 0 0;font-family:'Bebas Neue',var(--sans);font-weight:400;font-size:52px;line-height:.86;text-shadow:0 10px 40px rgba(0,0,0,.5);overflow-wrap:anywhere}.desktop .pp-name{font-size:108px}\n.pp-loc{margin:6px 0 0;font-size:13px;color:rgba(255,255,255,.72)}\n.pp-stats{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}.pp-stats span{padding:7px 12px;border-radius:14px;font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:rgba(255,255,255,.65);background:rgba(255,255,255,.08)}.pp-stats b{font-family:var(--doto);font-size:16px;color:#fff;margin-right:5px}\n.pp-acts{display:flex;gap:8px;margin-top:14px}.pp-btn{display:inline-flex;align-items:center;height:42px;padding:0 18px;border-radius:999px;font-size:13px;font-weight:800;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.2)}.pp-btn.primary{background:var(--purple);border-color:transparent}\n.pp-below{padding:18px 22px 26px}.desktop .pp-below{padding:0 48px 40px}.pp-below h2{margin:0 0 8px;font-size:18px}.pp-below p{margin:0;font-size:14px;line-height:1.6;color:rgba(255,255,255,.7)}\n.pp-pos{display:inline-flex;align-items:center;gap:6px;font-family:var(--doto);font-weight:800;font-size:12px;color:var(--purple-2)}\n/* blog + markup + search */\n.blog-grid{grid-template-columns:repeat(auto-fill,minmax(270px,1fr))}\n.post-card .mc-img{aspect-ratio:16/10}\n.post-card .mc-img svg{width:34px;height:34px}\n.post-card .mc-inf p{white-space:normal;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}\n.post-card .pc-meta{font-family:var(--doto);font-weight:800;font-size:11.5px;color:var(--purple-2) !important}\n.md-bar{display:flex;flex-wrap:wrap;gap:3px;padding:6px;border:1px solid var(--stroke);border-bottom:0;border-radius:15px 15px 0 0;background:rgba(255,255,255,.04)}\n.md-bar button{display:inline-grid;place-items:center;min-width:34px;height:34px;padding:0 8px;border-radius:9px;font-size:11.5px;font-weight:800;color:var(--muted);transition:background-color .15s,color .15s,transform .1s}\n.md-bar button:hover{background:rgba(255,255,255,.09);color:#fff}\n.md-bar button:active{transform:scale(.9)}\n.md-bar button svg{width:16px;height:16px}\n.md-sep{width:1px;margin:5px 3px;background:var(--stroke)}\n.md-bar+.textarea{border-radius:0 0 15px 15px}\n.md-stats{margin-top:8px;font-family:var(--doto);font-weight:800;font-size:12px;color:var(--dim)}\n.p-md{min-height:460px;font-family:var(--mono);font-size:13.5px;line-height:1.7}\n.p-split{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:14px;align-items:start}\n.p-split[data-v=write]{grid-template-columns:1fr}.p-split[data-v=write] .p-pv{display:none}\n.p-split[data-v=preview]{grid-template-columns:1fr}.p-split[data-v=preview] .p-ed{display:none}\n.p-frame{display:block;width:100%;height:560px;border:1px solid var(--stroke);border-radius:18px;background:#0a0a0b}\n.view-seg{align-self:flex-start;display:inline-flex;gap:4px;padding:4px;margin-bottom:12px;border-radius:999px;background:rgba(255,255,255,.05);border:1px solid var(--stroke-faint)}\n.view-seg button{padding:7px 14px;border-radius:999px;font-size:12px;font-weight:700;color:var(--muted);transition:background-color .2s,color .2s}\n.view-seg button.on{background:var(--purple);color:#fff}\n.sub-nav{margin:0 0 18px;animation:viewIn .4s var(--ease) both}\n.sub-nav .view-seg{margin:0}\n.sub-nav .view-seg button{display:inline-flex;align-items:center;gap:7px;padding:9px 18px;font-size:13px}\n.sub-nav .view-seg button svg{width:15px;height:15px}\n.sub-nav .count{font-family:var(--doto);font-weight:900;font-size:11px;opacity:.8}\n.md-help{margin:10px 0 0;font-size:12px;color:var(--dim)}.md-help code{font-family:var(--mono);color:var(--purple-2)}\n#lyr-bar .md-bar button{font-size:11px}\n.gs-wrap{place-items:start center;padding-top:10vh}\n.gs{width:min(620px,100%);padding:16px}\n.gs .search{display:block;min-width:0}\n.gs-list{max-height:min(60vh,520px);overflow:auto;margin-top:10px}\n.gs-g{padding:12px 8px 6px;font-size:10px;font-weight:800;letter-spacing:.18em;text-transform:uppercase;color:var(--purple-2)}\n.gs-item{display:flex;align-items:center;gap:12px;width:100%;padding:8px;border-radius:12px;text-align:left;transition:background-color .15s}\n.gs-item.on,.gs-item:hover{background:var(--purple-faint)}\n.gs-ic{display:grid;place-items:center;width:38px;height:38px;flex:none;overflow:hidden;border-radius:10px;background:rgba(255,255,255,.06);color:var(--purple-2)}\n.gs-ic img{width:100%;height:100%;object-fit:cover}\n.gs-t{min-width:0}.gs-t b,.gs-t small{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.gs-t b{font-size:14px}.gs-t small{font-size:12px;color:var(--muted)}\n.gs-foot{display:flex;gap:6px;align-items:center;margin:10px 4px 0}\n.view-search{margin:0 0 22px}\n.drawer-search{margin-bottom:14px}\n@media (max-width:760px){.p-split{grid-template-columns:1fr}.p-frame{height:70vh}.gs-wrap{padding-top:12px}}\n/* pr tracker + activity */\n.drafts-btn .d-count.pr-count{background:var(--purple);color:#fff}\n.icon-btn.alert{position:relative}\n.icon-btn.alert::after{content:\"\";position:absolute;top:2px;right:2px;width:9px;height:9px;border-radius:50%;background:var(--err);box-shadow:0 0 0 2px #0a0a0b,0 0 10px var(--err)}\n.pr-filters{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:16px}\n.pr-filters .sug b{margin-left:6px;font-family:var(--doto);font-weight:900}\n.pr-rows{display:flex;flex-direction:column;gap:10px}\n.pr-row{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:14px;padding:13px 14px;border-radius:18px;border:1px solid var(--stroke-faint);background:rgba(255,255,255,.03);color:var(--text);text-decoration:none;animation:rise .4s var(--ease) both;transition:border-color .2s,background-color .2s,transform .2s var(--ease)}\n.pr-row:hover{border-color:var(--stroke);background:rgba(255,255,255,.06);transform:translateX(-3px)}\n.pr-row>svg{color:var(--dim)}\n.pr-st{display:inline-flex;align-items:center;gap:5px;padding:4px 10px;border-radius:999px;font-size:11px;font-weight:800;letter-spacing:.04em}\n.pr-st svg{width:13px;height:13px}\n.pr-st.open{background:rgba(61,220,151,.12);color:var(--ok)}\n.pr-st.merged{background:var(--purple-soft);color:var(--purple-2)}\n.pr-st.closed{background:rgba(255,92,122,.12);color:var(--err)}\n.pr-tx{min-width:0;display:flex;flex-direction:column;gap:4px}\n.pr-tx b{font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.pr-tx small{font-size:11.5px;color:var(--dim);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.pr-tx small .n{font-family:var(--doto);font-weight:800;color:var(--purple-2)}\n.act-box{margin-top:18px;padding:16px;border-radius:18px;border:1px solid var(--stroke-faint);background:rgba(255,255,255,.03)}\n.act-head{display:flex;align-items:center;gap:8px;margin-bottom:10px;font-size:13px}\n.act-head svg{width:15px;height:15px;color:var(--purple-2)}\n.act-list{list-style:none;margin:12px 0 0;padding:0;display:flex;flex-direction:column;gap:6px}\n.act{display:grid;grid-template-columns:30px minmax(0,1fr);gap:10px;align-items:start;padding:9px 10px;border-radius:12px;background:rgba(255,255,255,.025)}\n.act .ai{display:grid;place-items:center;width:30px;height:30px;border-radius:10px}\n.act .ai svg{width:15px;height:15px}\n.act.signin .ai{background:rgba(61,220,151,.12);color:var(--ok)}\n.act.wrong .ai{background:rgba(255,181,71,.12);color:var(--warn)}\n.act.locked .ai{background:rgba(255,92,122,.14);color:var(--err)}\n.act b{font-size:13px}\n.act .me{margin-left:6px;padding:1px 7px;border-radius:999px;font-size:10px;font-weight:800;background:var(--purple-soft);color:var(--purple-2)}\n.act small{display:block;margin-top:2px;font-size:11.5px;color:var(--dim);line-height:1.45}\n@media (max-width:400px){.brand>span{display:none}}\n/* draft shelf */\n.drafts-btn{position:relative}\n.drafts-btn.has{border-color:rgba(255,181,71,.45);color:var(--warn)}\n.drafts-btn .d-count{position:absolute;top:-5px;right:-5px;min-width:19px;height:19px;padding:0 5px;border-radius:999px;display:grid;place-items:center;font-family:var(--doto);font-size:11px;font-weight:800;line-height:1;background:var(--warn);color:#1d1100;box-shadow:0 0 0 2px #0a0a0b;animation:pop .3s var(--ease)}\n.dr-note{display:flex;align-items:center;gap:8px;margin:0 0 18px;font-size:12.5px;color:var(--dim)}\n.dr-note svg{width:14px;height:14px;flex:none}\n.dr-list{display:flex;flex-direction:column;gap:10px}\n.dr-row{display:grid;grid-template-columns:52px minmax(0,1fr) auto;align-items:center;gap:14px;padding:12px;border-radius:18px;border:1px solid var(--stroke-faint);background:rgba(255,255,255,.03);animation:rise .4s var(--ease) both;transition:border-color .2s,background-color .2s}\n.dr-row:hover{border-color:var(--stroke);background:rgba(255,255,255,.05)}\n.dr-row.missing{border-style:dashed;border-color:rgba(255,92,122,.4)}\n.dr-th{width:52px;height:52px;border-radius:14px;overflow:hidden;display:grid;place-items:center;background:var(--purple-faint);color:var(--purple-2)}\n.dr-th img{width:100%;height:100%;object-fit:cover}\n.dr-tx{min-width:0;display:flex;flex-direction:column;gap:5px}\n.dr-tx b{font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.dr-tx small{display:flex;flex-wrap:wrap;align-items:center;gap:3px 10px;font-size:11.5px;color:var(--dim)}\n.dr-type{display:inline-flex;align-items:center;gap:4px;font-weight:700;color:var(--ok)}\n.dr-type.song-edit,.dr-type.model-edit{color:var(--warn)}\n.dr-type svg,.dr-miss svg{width:12px;height:12px}\n.dr-miss{display:inline-flex;align-items:center;gap:5px;font-size:11px;font-weight:700;color:var(--err)}\n.dr-acts{display:flex;align-items:center;gap:6px}\n.dr-acts .btn svg{width:14px;height:14px}\n.dr-acts .icon-btn{width:36px;height:36px}\n.dr-acts .icon-btn.arm{background:var(--err);border-color:transparent;color:#fff}\n@media (max-width:480px){.dr-row{grid-template-columns:44px minmax(0,1fr)}.dr-th{width:44px;height:44px}.dr-acts{grid-column:1/-1;justify-content:flex-end}}\n@media (max-width:370px){.brand{gap:9px}.brand img{width:32px;height:32px}.brand b{font-size:13px;letter-spacing:.12em}.top-right{gap:6px}.icon-btn#open-settings{width:36px;height:36px}}\n@media (prefers-reduced-motion:reduce){*{animation-duration:.01ms !important;transition-duration:.01ms !important}}\n/* what's new manager */\n.wn-top{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);gap:14px;margin-bottom:8px}\n.wn-stats{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}\n.wn-stats span{display:flex;flex-direction:column;justify-content:center;padding:12px;border-radius:16px;background:rgba(255,255,255,.035);border:1px solid var(--stroke-faint);font-size:11px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--dim)}\n.wn-stats b{font-family:var(--doto);font-weight:900;font-size:24px;color:#fff;letter-spacing:0}\n.wn-sec-head{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin:30px 0 12px}\n.wn-sec-head h2,.wn-sec-head h3{display:flex;align-items:center;gap:10px;margin:0;font-family:var(--display);font-weight:400;font-size:13px;letter-spacing:.16em;text-transform:uppercase}\n.wn-sec-head h2 svg,.wn-sec-head h3 svg{color:var(--purple-2)}\n.wn-sec-head>.btn,.wn-sec-head>.wn-seg{margin-left:auto}\n.wn-sec-head>.wn-seg+.btn{margin-left:0}\n.wn-sec-head.sm{margin:6px 0 0}\n.wn-seg{margin:0}.wn-seg button{display:inline-flex;align-items:center;gap:6px}.wn-seg svg{width:14px;height:14px}\n.wn-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(290px,1fr));gap:16px}\n.wn-card{display:flex;flex-direction:column;gap:10px;padding:18px;border-radius:22px;background:rgba(255,255,255,.035);border:1px solid var(--stroke-faint);animation:rise .5s var(--ease) both;transition:border-color .25s,transform .25s var(--ease)}\n.wn-card:hover{border-color:var(--stroke);transform:translateY(-3px)}\n.wn-card.off{opacity:.55}\n.wn-card-top{display:flex;align-items:center;gap:12px;min-width:0}\n.wn-card-top .t{flex:1;min-width:0}.wn-card-top b,.wn-card-top small{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.wn-card-top small{font-size:12px;color:var(--dim)}\n.wn-ic{display:grid;place-items:center;width:42px;height:42px;flex:none;border-radius:14px;background:var(--purple-soft);color:var(--purple-2)}\n.wn-sub{margin:0;font-size:13px;color:var(--muted)}\n.wn-meta{display:flex;flex-wrap:wrap;gap:6px}.wn-meta span{display:inline-flex;align-items:center;gap:5px;padding:3px 9px;border-radius:999px;font-size:11px;font-weight:700;background:rgba(255,255,255,.06);color:var(--muted)}.wn-meta svg{width:12px;height:12px}\n.wn-acts{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-top:auto}.wn-acts .icon-btn{width:34px;height:34px}.wn-acts .btn{margin-right:auto}\n.wn-acc{display:inline-flex;align-items:center;gap:5px;padding:4px 10px;border-radius:999px;font-size:11px;font-weight:800;white-space:nowrap}.wn-acc svg{width:12px;height:12px}\n.wn-acc.code{background:rgba(255,255,255,.07);color:var(--muted)}.wn-acc.managed{background:rgba(61,220,151,.12);color:var(--ok)}.wn-acc.locked{background:rgba(255,181,71,.12);color:var(--warn)}.wn-acc.hidden{background:rgba(255,92,122,.12);color:var(--err)}\n.wn-slides{display:flex;flex-direction:column;gap:8px;margin-top:12px}\n.wn-slide{display:flex;align-items:center;gap:12px;padding:10px;border-radius:18px;background:rgba(255,255,255,.035);border:1px solid var(--stroke-faint);animation:rise .4s var(--ease) both}\n.wn-slide.off{opacity:.5}\n.wn-slide .t{flex:1;min-width:0}.wn-slide .t small{font-size:10px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:var(--purple-2)}.wn-slide .t b,.wn-slide .t span{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.wn-slide .t span{font-size:12px;color:var(--dim)}\n.wn-slide-a{display:flex;gap:4px;flex-wrap:wrap;justify-content:flex-end}.wn-slide-a .icon-btn{width:32px;height:32px}\n.wn-thumb{display:grid;place-items:center;width:64px;height:48px;flex:none;overflow:hidden;border-radius:12px;background:linear-gradient(135deg,var(--a),var(--b));color:#fff}.wn-thumb img{width:100%;height:100%;object-fit:cover}\n.wn-access{display:flex;flex-direction:column;gap:8px;margin-top:12px}\n.wn-acc-row{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.3fr);gap:12px;align-items:center;padding:10px 12px;border-radius:16px;background:rgba(255,255,255,.03);border:1px solid var(--stroke-faint)}\n.wn-acc-row .t b,.wn-acc-row .t small{display:block}.wn-acc-row .t small{font-size:12px;color:var(--dim)}\n.wn-acc-row .select{padding:10px 36px 10px 12px;font-size:13px}\n.wn-ed{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:22px;align-items:start}\n.wn-form{display:flex;flex-direction:column;gap:14px;min-width:0}.wn-form .field,.wn-form .grid2{margin:0 !important}.wn-form .edit-banner{margin:0}\n.wn-pv-col{position:sticky;top:0;min-width:0}\n.wn-stage{margin:0 auto;transition:width .3s var(--ease)}.wn-stage.phone{width:min(100%,340px)}.wn-stage.desktop{width:100%}\n.wn-items{display:flex;flex-direction:column;gap:10px}\n.wn-item{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:10px;align-items:start;padding:10px;border-radius:16px;background:rgba(255,255,255,.03);border:1px solid var(--stroke-faint);animation:pop .25s var(--ease)}\n.wn-item-f{display:flex;flex-direction:column;gap:6px;min-width:0}\n.textarea.sm{min-height:62px;padding:9px 11px;border-radius:11px;font-size:13px}\n.wn-item-a{display:grid;grid-template-columns:1fr 1fr;gap:4px}.wn-item-a .icon-btn,.wn-item>.icon-btn{width:32px;height:32px}\n.wn-lint{display:flex;flex-direction:column;gap:6px}.wn-lint:empty{display:none}.wn-lint .dup{margin:0}.wn-lint .lbl-action{margin-left:auto}\n.wn-colors{display:flex;align-items:center;gap:8px}.wn-colors input{width:48px;height:42px;padding:0;border:1px solid var(--stroke);border-radius:12px;background:none;cursor:pointer}\n.wn-icons{display:grid;grid-template-columns:repeat(auto-fill,minmax(84px,1fr));gap:6px;max-height:min(56vh,480px);overflow:auto;margin-top:12px}\n.wn-icons button{display:flex;flex-direction:column;align-items:center;gap:6px;padding:12px 4px;border-radius:12px;border:1px solid transparent;transition:background-color .15s,border-color .15s}\n.wn-icons button:hover,.wn-icons button.on{background:var(--purple-faint);border-color:rgba(147,40,255,.45)}\n.wn-icons small{max-width:100%;font-size:10px;color:var(--dim);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.wnp{padding:24px;border-radius:28px;background:#0f0e14;border:1px solid rgba(255,255,255,.1);box-shadow:0 30px 80px rgba(0,0,0,.6);color:#fff}\n.wnp-hero{text-align:center}.wnp-ic{display:inline-grid;place-items:center;width:56px;height:56px;border-radius:18px;background:linear-gradient(135deg,var(--purple),#ff2d78);box-shadow:0 0 30px rgba(147,40,255,.5)}.wnp-ic svg{width:26px;height:26px}\n.wnp-eye{margin:14px 0 0;font-size:10px;font-weight:800;letter-spacing:.24em;text-transform:uppercase;color:var(--purple-2)}\n.wnp h3{margin:4px 0 0;font-size:24px;font-weight:800;color:#fff}.wnp-sub{margin:4px 0 0;font-size:14px;color:rgba(255,255,255,.6)}\n.wnp-rows{display:flex;flex-direction:column;gap:8px;max-height:46vh;overflow:auto;margin-top:18px;text-align:left}\n.wnp-row{display:flex;gap:12px;padding:12px;border-radius:16px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.06)}\n.wnp-ric{display:grid;place-items:center;width:36px;height:36px;flex:none;border-radius:12px;background:rgba(147,40,255,.18);color:var(--purple-2)}\n.wnp-row b{display:block;font-size:15px;line-height:1.3;color:#fff}.wnp-row p{margin:2px 0 0;font-size:13.5px;line-height:1.5;color:rgba(255,255,255,.6)}\n.wnp-btn{display:block;margin-top:18px;padding:14px;border-radius:999px;background:var(--purple);text-align:center;font-weight:800}\n.wnp-off{display:block;margin-top:8px;text-align:center;font-size:12px;font-weight:600;color:rgba(255,255,255,.4)}\n.wnu-pv{position:relative;isolation:isolate;height:380px;overflow:hidden;border-radius:24px;border:1px solid rgba(255,255,255,.1);color:#fff;background:radial-gradient(120% 90% at 85% 8%,color-mix(in srgb,var(--a) 50%,#0b0a12) 0%,#0b0a12 62%),#0b0a12}\n.wn-stage.desktop .wnu-pv{height:340px}\n.wnu-pv .g{position:absolute;z-index:-1;width:70%;aspect-ratio:1;border-radius:50%;filter:blur(60px)}.wnu-pv .g.a{right:-18%;top:-30%;background:var(--a);opacity:.5}.wnu-pv .g.b{left:-24%;bottom:-40%;background:var(--b);opacity:.35}\n.wnu-pv .grid{position:absolute;inset:0;z-index:-1;background-image:linear-gradient(rgba(255,255,255,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.05) 1px,transparent 1px);background-size:28px 28px;-webkit-mask-image:radial-gradient(70% 60% at 75% 25%,#000,transparent);mask-image:radial-gradient(70% 60% at 75% 25%,#000,transparent)}\n.wnu-pv .art{position:absolute;right:-4%;top:2%;width:50%;max-width:260px;aspect-ratio:1;display:grid;place-items:center}.wnu-pv .art img{width:100%;height:100%;object-fit:contain}\n.wnu-glyph{display:grid;place-items:center;width:62%;aspect-ratio:1;border-radius:28%;background:linear-gradient(135deg,var(--a),var(--b));box-shadow:0 20px 60px color-mix(in srgb,var(--a) 50%,transparent)}.wnu-glyph svg{width:46%;height:46%}\n.wnu-pv .copy{position:absolute;left:0;right:0;bottom:0;padding:22px;display:flex;flex-direction:column;gap:8px}\n.wnu-pv .k{display:inline-flex;align-items:center;gap:6px;align-self:flex-start;padding:5px 10px;border-radius:999px;background:rgba(255,255,255,.1);font-size:11px;font-weight:800;letter-spacing:.06em;text-transform:uppercase}.wnu-pv .k svg{width:13px;height:13px}.wnu-pv .k em{font-style:normal;padding:1px 6px;border-radius:999px;background:var(--a);font-size:9px}\n.wnu-pv h3{margin:0;font-size:30px;font-weight:800;line-height:1.05}.wnu-pv p{margin:0;font-size:14px;color:rgba(255,255,255,.72);max-width:420px}\n.wnu-pv .chips{display:flex;flex-wrap:wrap;gap:6px}.wnu-pv .chips span{padding:4px 10px;border-radius:999px;background:rgba(255,255,255,.08);font-size:11px;font-weight:700}\n.wnu-pv .cta{display:inline-flex;align-items:center;gap:8px;align-self:flex-start;margin-top:4px;padding:11px 18px;border-radius:999px;background:#fff;color:#0b0a12;font-weight:800;font-size:13px}.wnu-pv .cta svg{width:15px;height:15px}\n@media (max-width:900px){.wn-ed{grid-template-columns:1fr}.wn-pv-col{position:relative;order:-1}.wn-top{grid-template-columns:1fr}}\n@media (max-width:760px){.wn-stats b{font-size:19px}.wn-acc-row{grid-template-columns:1fr}.wn-slide{flex-wrap:wrap}.wn-slide-a{width:100%}.wn-sec-head>.btn,.wn-sec-head>.wn-seg{margin-left:0}.wn-grid{grid-template-columns:1fr}.wn-bar .cnt{display:none}}\n.wn-note{width:min(240px,32vw);padding:9px 12px;font-size:13px}\n.wn-hist{display:flex;flex-direction:column;gap:10px}\n.wn-ver{padding:14px;border-radius:18px;background:rgba(255,255,255,.035);border:1px solid var(--stroke-faint);animation:rise .4s var(--ease) both;transition:border-color .2s}\n.wn-ver.open{border-color:rgba(147,40,255,.45)}\n.wn-ver-top{display:flex;align-items:center;gap:12px;min-width:0}.wn-ver-top .t{flex:1;min-width:0}.wn-ver-top b,.wn-ver-top small{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.wn-ver-top small{font-size:12px;color:var(--dim)}.wn-ver-top small a{color:var(--purple-2)}\n.wn-ver-dot{width:10px;height:10px;flex:none;border-radius:50%;background:rgba(255,255,255,.25)}.wn-ver-dot.live{background:var(--ok);box-shadow:0 0 0 4px rgba(61,220,151,.18)}\n.wn-ver-chg{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0 0 22px}.wn-ver-chg span{display:inline-flex;align-items:center;gap:5px;padding:3px 9px;border-radius:999px;background:rgba(255,255,255,.06);font-size:11.5px;color:var(--muted)}.wn-ver-chg svg{width:12px;height:12px}\n.wn-ver-acts{display:flex;gap:8px;margin:12px 0 0 22px}\n.wn-cmp{display:flex;flex-direction:column;gap:6px;margin:12px 0 0 22px;padding-top:12px;border-top:1px solid var(--stroke-faint)}.wn-cmp .hint{margin:0 0 4px}\n.wn-cmp-row{display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:12px;background:rgba(255,255,255,.03)}.wn-cmp-row>svg{width:15px;height:15px;color:var(--purple-2);flex:none}.wn-cmp-row span{flex:1;min-width:0;font-size:13px}.wn-cmp-row .icon-btn{width:32px;height:32px}\n@media (max-width:760px){.wn-note{width:100%;order:-1}.wn-bar{flex-wrap:wrap}}\n.lyr-main.in-compose{min-height:0;padding:0;border:0;background:none}\n.lyr-main.in-compose .lyr-text{min-height:220px}\n.lyr-main.in-compose .lr-list{max-height:420px}\n.lyr-compose-note{display:flex;align-items:center;gap:8px;margin:12px 0 0}.lyr-compose-note svg{width:15px;height:15px;color:var(--purple-2)}\n/* icon accounts + review */\nmad-body.icon-mode .mode-seg,mad-body.icon-mode .tab[data-view=projects],mad-body.icon-mode .tab[data-view=models],mad-body.icon-mode .tab[data-view=blog],mad-body.icon-mode .tab[data-view=whatsnew],mad-body.icon-mode #open-bulk,mad-body.icon-mode #new-artist,mad-body.icon-mode #art-fix,mad-body.icon-mode #cat-reorder,mad-body.icon-mode [data-act=pin],mad-body.icon-mode [data-aact=delete],mad-body.icon-mode .admin-only{display:none !important}\n.icon-signin-btn{width:100%;justify-content:center;background:linear-gradient(135deg,rgba(147,40,255,.28),rgba(255,61,154,.18));border-color:rgba(183,121,255,.45);font-weight:700}\n.icon-signin-btn:hover{border-color:var(--purple-2);transform:translateY(-1px)}\n.conn.icon .dot{background:var(--purple-2);box-shadow:0 0 0 4px var(--purple-faint)}\n.drawer.wide{width:min(660px,100%)}\n.rv-count{background:var(--warn) !important;color:#1a1206 !important}\n.rv-seg b{margin-left:6px;font-family:var(--doto);font-weight:900}\n.rv-list{display:flex;flex-direction:column;gap:14px}\n.rv-card{padding:16px;border-radius:20px;border:1px solid var(--stroke-faint);background:rgba(255,255,255,.035);animation:rise .45s var(--ease) both}\n.rv-top{display:flex;align-items:center;gap:12px;min-width:0}\n.rv-av{flex:none;width:40px;height:40px;border-radius:50%;background:var(--purple-faint) center/cover no-repeat;border:1px solid var(--stroke);display:grid;place-items:center;font-weight:800;color:var(--purple-2)}\n.rv-acts{display:flex;flex-wrap:wrap;align-items:center;justify-content:flex-end;gap:8px;margin-top:14px}\n.rv-acts .select{flex:1 1 180px;width:auto}\n.btn-ghost-danger{color:var(--err);border-color:rgba(255,92,122,.35)}\n.btn-ghost-danger:hover{background:rgba(255,92,122,.1)}\n.rv-note{margin:12px 0 0;padding:10px 12px;border-radius:12px;background:rgba(255,255,255,.04);font-size:13px;color:var(--muted)}\n.rv-diff{margin-top:14px;display:flex;flex-direction:column;gap:12px}\n.rv-item{border-radius:16px;border:1px solid var(--stroke-faint);background:rgba(0,0,0,.25);overflow:hidden}\n.rv-ih{display:flex;align-items:center;gap:10px;padding:10px 14px;border-bottom:1px solid var(--stroke-faint);font-size:13px}\n.rv-k{font-size:10px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:var(--dim)}\n.rv-ih b{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.rv-badge{margin-left:auto;padding:3px 9px;border-radius:999px;font-size:10px;font-weight:800;letter-spacing:.06em;text-transform:uppercase}\n.rv-badge.add{background:rgba(61,220,151,.12);color:var(--ok)}.rv-badge.edit{background:rgba(255,181,71,.12);color:var(--warn)}.rv-badge.del{background:rgba(255,92,122,.12);color:var(--err)}\n.rv-row{display:grid;grid-template-columns:120px minmax(0,1fr) minmax(0,1fr);gap:10px;padding:10px 14px;font-size:12.5px;border-top:1px solid rgba(255,255,255,.04)}\n.rv-row:first-of-type{border-top:0}\n.rv-row .k{font-weight:700;color:var(--muted)}\n.rv-row .v{min-width:0;overflow-wrap:anywhere;white-space:pre-wrap}\n.rv-row .v.old{color:rgba(255,140,160,.9);text-decoration:line-through;text-decoration-color:rgba(255,92,122,.5)}\n.rv-row .v.new{color:#9ff0c9}\n.rv-row.solo{grid-template-columns:120px minmax(0,1fr)}\n.rv-row img{display:block;width:72px;height:72px;object-fit:cover;border-radius:10px;margin-bottom:6px;border:1px solid var(--stroke)}\n.rv-none{color:var(--dim);font-style:normal}\n.rv-lines{padding:8px 0;font-family:var(--mono);font-size:12px}\n.rv-lines div{padding:2px 14px;white-space:pre-wrap;overflow-wrap:anywhere}\n.rv-lines .a{background:rgba(61,220,151,.08);color:#9ff0c9}.rv-lines .d{background:rgba(255,92,122,.08);color:rgba(255,140,160,.95)}.rv-lines .s{color:var(--dim);font-style:italic;font-family:var(--sans)}\n.rv-sub{margin:26px 0 12px}\n.rv-done{display:flex;align-items:flex-start;gap:12px;padding:12px 14px;border-radius:16px;border:1px solid var(--stroke-faint);margin-bottom:8px}\n.pr-note{display:flex;align-items:flex-start;gap:6px;margin-top:4px;font-size:12px;color:rgba(255,160,175,.95);white-space:normal !important}\n.pr-note svg{flex:none;width:13px;height:13px;margin-top:2px}\ndiv.pr-row:hover{transform:none}\n@media (max-width:620px){.rv-row,.rv-row.solo{grid-template-columns:1fr;gap:4px}}\nmad-body:not(.icon-mode) .icon-only{display:none !important}\nmad-body:not(.is-admin) .admin-only{display:none !important}\nmad-body.icon-mode .sub-nav [data-go=projects]{display:none !important}\nmad-body.icon-mode .dock-inner{grid-template-columns:1fr !important}\nmad-body.icon-mode .mode-note{text-align:center}\n.jh-row{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}\n.lb{position:fixed;inset:0;z-index:400;display:grid;place-items:center;background:rgba(5,4,10,.94);touch-action:none;overscroll-behavior:contain;animation:lbIn .22s var(--ease) both;-webkit-user-select:none;user-select:none}\n.lb.out{opacity:0;transition:opacity .2s}\n@keyframes lbIn{from{opacity:0}}\n.lb-img{max-width:min(94vw,1400px);max-height:84vh;object-fit:contain;border-radius:14px;box-shadow:0 30px 90px rgba(0,0,0,.6);transform-origin:center;will-change:transform;pointer-events:none}\n.lb-bar{position:fixed;top:calc(14px + 0px);right:14px;display:flex;align-items:center;gap:6px;padding:6px;border-radius:999px;background:rgba(20,18,26,.85);border:1px solid var(--stroke);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px)}\n.lb-pct{min-width:48px;text-align:center;font-family:var(--doto);font-weight:900;font-size:13px;color:var(--muted)}\n.lb-hint{position:fixed;bottom:calc(18px + env(safe-area-inset-bottom));left:0;right:0;margin:0;text-align:center;font-size:12px;color:var(--dim);pointer-events:none}\nmain img,.drawer img,[data-zoom-bg]{cursor:zoom-in}\nmain button img,main a img,.drop img{cursor:inherit}\n.badge.soon.out{background:rgba(61,220,151,.14);color:var(--ok);border-color:rgba(61,220,151,.3)}\n.pv-banner{position:sticky;top:0;z-index:60;display:flex;align-items:center;justify-content:center;gap:12px;flex-wrap:wrap;padding:8px 14px;background:linear-gradient(90deg,rgba(147,40,255,.9),rgba(255,61,154,.85));color:#fff;font-size:13px;font-weight:600}\n.pv-banner>svg{width:16px;height:16px}\n.pv-banner .btn{background:rgba(0,0,0,.25);border-color:rgba(255,255,255,.35);color:#fff}\n.pv-banner .btn-primary{background:#fff;color:#1a0b2e;border-color:#fff}\nmad-body.previewing .topbar{top:var(--pvh,44px)}\n@media (max-width:620px){.pv-banner{gap:8px;padding:7px 10px;font-size:12px}.pv-banner>span{flex:1 1 100%;text-align:center}}\n.scan-panel{margin:0 0 22px;padding:18px;border-radius:22px;border:1px solid var(--stroke-faint);background:rgba(255,255,255,.035);animation:rise .4s var(--ease) both}\n.scan-head{display:flex;align-items:center;gap:12px;flex-wrap:wrap}\n.scan-head b{font-size:15px}\n.scan-head .hint{flex:1 1 auto}\n.scan-bar{height:6px;margin-top:14px;border-radius:999px;background:rgba(255,255,255,.07);overflow:hidden}\n.scan-bar i{display:block;height:100%;width:0;border-radius:inherit;background:linear-gradient(90deg,var(--purple),var(--purple-2));transition:width .3s var(--ease)}\n.scan-list{display:flex;flex-direction:column;gap:8px;margin-top:16px}\n.scan-row{display:flex;align-items:center;gap:12px;padding:10px 12px;border-radius:16px;background:rgba(0,0,0,.25);border:1px solid var(--stroke-faint)}\n.scan-row img,.scan-row .ph{flex:none;width:44px;height:44px;border-radius:10px;object-fit:cover;background:rgba(255,255,255,.06)}\n.scan-row .tx{flex:1 1 auto;min-width:0}\n.scan-row .tx b{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:14px}\n.scan-row .tx small{display:block;color:var(--dim);font-size:12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.scan-tags{display:flex;flex-wrap:wrap;gap:5px;margin-top:6px}\n.scan-tag{padding:2px 8px;border-radius:999px;font-size:10.5px;font-weight:800;letter-spacing:.03em}\n.scan-tag.bad{background:rgba(255,92,122,.13);color:#ff8ca0}.scan-tag.missing{background:rgba(255,181,71,.13);color:var(--warn)}.scan-tag.slow{background:rgba(255,255,255,.08);color:var(--muted)}\n.scan-ok{display:flex;align-items:center;gap:8px;margin-top:14px;color:var(--ok);font-size:13.5px}\n.scan-tag{white-space:nowrap}\n@media (max-width:620px){.scan-row{flex-wrap:wrap}.scan-row .tx{flex:1 1 calc(100% - 60px)}.scan-row .btn{flex:1 1 0;justify-content:center}.scan-head .hint{flex-basis:100%;order:2}}\n.jh-btn{border-color:rgba(183,121,255,.4);background:rgba(147,40,255,.12)}\n.jh-btn:hover{border-color:var(--purple-2);background:rgba(147,40,255,.2)}\n.jh-status{display:flex;align-items:flex-start;gap:6px;margin-top:8px;font-size:12.5px}\n.jh-status svg{flex:none;width:14px;height:14px;margin-top:2px}\n.jh-status.ok{color:var(--ok)}.jh-status.bad{color:var(--warn)}\n.srv-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:7px;font-size:12.5px}\n.srv-list li{display:flex;align-items:flex-start;gap:7px;color:var(--muted)}\n.srv-list li svg{flex:none;width:15px;height:15px;margin-top:1px}\n.srv-list li.ok svg{color:var(--ok)}.srv-list li.no svg{color:var(--warn)}\n.srv-list li b{color:#fff;font-weight:700}\n/* mobile labels: a small word under every icon-only button on phones */\n.mlbl{display:none}\n@media (max-width:760px){\n  .mlbl{display:block;max-width:64px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:9.5px;font-weight:700;letter-spacing:.02em;line-height:1.1;color:var(--muted);pointer-events:none}\n  .has-mlbl{display:inline-flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;width:auto !important;min-width:42px;height:auto !important;min-height:42px;padding:5px 6px 4px !important;border-radius:14px !important}\n  .has-mlbl>svg{flex:none;width:17px;height:17px}\n  .has-mlbl:hover .mlbl,.has-mlbl.on .mlbl{color:#fff}\n  .icon-btn.danger.has-mlbl .mlbl{color:rgba(255,140,160,.9)}\n  .topbar{gap:8px 10px}\n  .top-right{gap:3px;flex:1 1 auto;justify-content:flex-end;min-width:0}\n  .top-right .has-mlbl{min-width:44px;max-width:52px;padding:6px 1px 5px !important}\n  .top-right .mlbl{font-size:9px;letter-spacing:0}\n  .conn{flex-direction:column;gap:5px;padding:9px 2px 6px;min-width:44px;border-radius:14px}\n  .conn::after{font-size:9px !important}\n  .conn::after{content:attr(data-short);font-size:9.5px;font-weight:700;letter-spacing:.02em;line-height:1.1;color:var(--muted)}\n  .tab,.tab.active{flex:1 1 0;flex-direction:column;gap:4px;padding:8px 0 7px;font-size:0}\n  .tab::after{content:attr(data-short);font-size:9.5px;font-weight:700;letter-spacing:.01em;line-height:1.1;max-width:100%;overflow:hidden;text-overflow:ellipsis}\n  .tab svg{width:18px;height:18px}\n  .tabs{border-radius:20px}\n  .tab-ind{border-radius:16px}\n  .seg button .t,.lyr-foot.proj-foot .seg .t{display:block !important;font-size:9.5px;line-height:1.1}\n  .seg button,.lyr-foot.proj-foot .seg button{flex-direction:column;gap:3px;padding:6px 4px !important}\n  .song .acts{flex-wrap:wrap;gap:4px}\n  .song .acts .has-mlbl{min-width:36px;min-height:38px;padding:4px 4px 3px !important}\n  .song .acts .has-mlbl .mlbl{font-size:8.5px}\n  #rv-alert{top:auto;bottom:calc(96px + env(safe-area-inset-bottom));border-radius:20px}\n}\n@media (max-width:400px){.tab::after{font-size:8.5px;letter-spacing:-.01em}.tabs{padding:3px}}\n.mob-menu{display:none}\n@media (max-width:760px){\n  .brand{flex:1 0 100%}\n  .in-frame .brand{display:none}\n  .tabs{order:3;flex:1 1 0;width:auto;min-width:0}\n  .mob-menu{order:4;position:relative;display:inline-grid;flex:none;align-self:stretch;width:54px;height:auto;border-radius:20px;background:rgba(255,255,255,.05)}\n  .mob-menu svg{grid-area:1/1;width:20px;height:20px;transition:opacity .2s,transform .25s var(--ease)}\n  .mob-menu .mm-close,.mob-menu.on .mm-open{opacity:0;transform:rotate(-90deg) scale(.6)}\n  .mob-menu.on .mm-close{opacity:1;transform:none}\n  .mob-menu.on{background:var(--purple-soft);border-color:rgba(147,40,255,.55)}\n  .brand>span{display:block}\n  .mm-count{position:absolute;top:-6px;right:-6px;min-width:20px;height:20px;padding:0 5px;border-radius:999px;display:grid;place-items:center;font-family:var(--doto);font-size:11px;font-weight:900;line-height:1;background:var(--purple);color:#fff;box-shadow:0 0 0 3px var(--bg0);animation:pop .3s var(--ease)}\n  .top-right{position:absolute;top:calc(100% + 8px);right:14px;z-index:40;width:min(270px,calc(100vw - 28px));flex-direction:column;align-items:stretch;justify-content:flex-start;gap:2px;margin:0 !important;padding:8px;border-radius:22px;background:rgba(18,18,20,.97);border:1px solid var(--stroke);box-shadow:0 24px 60px rgba(0,0,0,.65);backdrop-filter:blur(22px);-webkit-backdrop-filter:blur(22px);transform-origin:top right;opacity:0;transform:translateY(-6px) scale(.96);visibility:hidden;pointer-events:none;transition:opacity .18s ease,transform .24s var(--ease),visibility 0s linear .24s}\n  .topbar.menu-open .top-right{opacity:1;transform:none;visibility:visible;pointer-events:auto;transition:opacity .18s ease,transform .24s var(--ease)}\n  .top-right>button{display:flex !important;flex-direction:row !important;align-items:center;justify-content:flex-start !important;gap:12px !important;width:100% !important;max-width:none !important;min-width:0 !important;min-height:46px !important;height:auto !important;padding:10px 12px !important;border-radius:14px !important;border:0;background:transparent;font-size:14px;font-weight:600;color:var(--text);text-align:left;transition:background-color .15s}\n  .top-right>button:active,.top-right>button:hover{background:rgba(255,255,255,.06)}\n  .top-right>[hidden]{display:none !important}\n  .top-right>button>svg{width:18px !important;height:18px !important;color:var(--purple-2)}\n  .top-right .mlbl{max-width:none;font-size:14px !important;font-weight:600;letter-spacing:0 !important;color:var(--text) !important}\n  .top-right .d-count{position:static;margin-left:auto}\n  .top-right .conn{margin-bottom:4px;border:1px solid var(--stroke-faint);background:rgba(255,255,255,.03)}\n  .top-right .conn::after{content:none}\n  .top-right .conn .dot{margin:0 5px}\n  .top-right .conn .conn-text{display:block;min-width:0;overflow:hidden;text-overflow:ellipsis;font-size:13px;color:var(--muted)}\n  .stamp-bar{top:calc(var(--tbh,106px) + 10px)}\n  .toasts{top:calc(var(--tbh,106px) + 12px)}\n}\n.rv-chips{display:flex;flex-wrap:wrap;gap:7px;text-align:left}\n.rv-chips .sug{display:inline-flex;align-items:center;gap:6px}\n.rv-chip-x{display:grid;place-items:center;width:16px;height:16px;margin-right:-4px;border-radius:50%;background:rgba(255,92,122,.2);color:#ffb3c0;font-size:12px;line-height:1}\n.rv-chip-x:hover{background:var(--err);color:#fff}\n.rv-addr{display:flex;gap:8px;margin-top:10px}.rv-addr .input{flex:1}\n.rv-reason-tools{display:flex;justify-content:space-between;gap:14px;margin-top:10px}.rv-reason-tools .lbl-action{margin:0}\n#open-review.pulse{border-color:rgba(255,181,71,.6);color:var(--warn);animation:rvPulse 1.6s var(--ease) infinite}\n@keyframes rvPulse{0%{box-shadow:0 0 0 0 rgba(255,181,71,.55)}70%{box-shadow:0 0 0 12px rgba(255,181,71,0)}100%{box-shadow:0 0 0 0 rgba(255,181,71,0)}}\n.rv-alert{position:fixed;top:84px;left:50%;z-index:58;display:flex;align-items:center;gap:12px;max-width:min(620px,calc(100% - 24px));padding:10px 10px 10px 16px;border-radius:999px;background:rgba(26,20,8,.92);border:1px solid rgba(255,181,71,.45);box-shadow:0 18px 50px rgba(0,0,0,.55);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);font-size:13.5px;transform:translateX(-50%);animation:rvDrop .5s var(--ease) both}\n@keyframes rvDrop{from{opacity:0;transform:translate(-50%,-14px)}}\n.rv-alert>svg{flex:none;color:var(--warn)}\n.rv-alert span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.rv-alert .btn{flex:none}\n.rv-notify{display:flex;align-items:center;gap:10px;margin:0 0 16px;padding:10px 14px;border-radius:14px;border:1px dashed var(--stroke);font-size:12.5px;color:var(--muted)}\n.rv-notify .btn{margin-left:auto}\n.pr-new{flex:none;align-self:flex-start;margin-left:6px;padding:2px 7px;border-radius:999px;font-size:10px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;background:var(--ok);color:#04150d}\n.drafts-btn .d-count.fresh{background:var(--ok);color:#04150d}\n.tour-hole{position:fixed;z-index:300;border-radius:16px;pointer-events:none;box-shadow:0 0 0 9999px rgba(5,4,10,.74),0 0 0 2px var(--purple-2),0 0 40px rgba(147,40,255,.55);transition:top .45s var(--ease),left .45s var(--ease),width .45s var(--ease),height .45s var(--ease)}\n.tour-shield{position:fixed;inset:0;z-index:299}\n.tour-card{position:fixed;z-index:301;width:min(340px,calc(100% - 24px));padding:20px;border-radius:22px;background:rgba(20,18,26,.97);border:1px solid var(--stroke);box-shadow:0 30px 80px rgba(0,0,0,.6);transition:top .45s var(--ease),left .45s var(--ease);animation:rise .4s var(--ease) both}\n.tour-card .tc-step{font-family:var(--doto);font-weight:900;font-size:13px;color:var(--purple-2);letter-spacing:.1em}\n.tour-card h3{margin:6px 0 8px;font-family:var(--display);font-size:18px;letter-spacing:.02em}\n.tour-card p{margin:0;font-size:13.5px;line-height:1.55;color:var(--muted)}\n.tour-card .tc-foot{display:flex;align-items:center;gap:8px;margin-top:18px}\n.tour-card .tc-dots{display:flex;gap:5px;margin-right:auto}\n.tour-card .tc-dots i{width:7px;height:7px;border-radius:50%;background:rgba(255,255,255,.18);transition:background-color .3s,width .3s}\n.tour-card .tc-dots i.on{width:18px;border-radius:999px;background:var(--purple)}\n.tour-card .tc-skip{font-size:12px;font-weight:700;color:var(--dim)}\n.tour-card .tc-skip:hover{color:#fff}\n\n/* ================= SHELL v6 (Treesh-style sidebar / bottom nav) ================= */\nmad-html{--side-w:248px;--nav-h:0px}\n.press{transition:transform .13s ease}.press:active{transform:scale(.95)}\n.side{position:fixed;left:0;top:0;bottom:0;z-index:31;width:var(--side-w);display:flex;flex-direction:column;padding:24px 14px 16px;background:rgba(0,0,0,.4);backdrop-filter:blur(40px) saturate(1.2);-webkit-backdrop-filter:blur(40px) saturate(1.2);border-right:1px solid rgba(255,255,255,.1);animation:sideIn .6s var(--ease) both}\n@keyframes sideIn{from{opacity:0;transform:translateX(-14px)}to{opacity:1;transform:none}}\n.side .brand{padding:0 10px 24px}\nmad-body .side .tabs{order:0;display:flex;flex-direction:column;align-items:stretch;gap:4px;width:auto;max-width:none;margin:0;padding:0;background:none;border:0;border-radius:0}\n.side .tab-ind{display:none}\nmad-body .side .tab{flex:none;justify-content:flex-start;gap:12px;width:auto;padding:12px 16px;border-radius:14px;font-size:14px;font-weight:600;line-height:1.2;color:rgba(255,255,255,.6);overflow:visible;transition:background-color .2s,color .2s,box-shadow .25s,transform .13s}\nmad-body .side .tab::after{content:none}\nmad-body .side .tab:hover{background:rgba(255,255,255,.05);color:#fff}\nmad-body .side .tab.active{background:rgba(255,255,255,.1);color:#fff;box-shadow:var(--glow)}\nmad-body .side .tab:active{transform:scale(.97)}\nmad-body .side .tab svg{width:18px;height:18px;flex:none}\nmad-body .side .tab .count{display:inline;margin-left:auto;font-size:12px}\n.side-sep{height:1px;margin:14px 8px;background:rgba(255,255,255,.08)}\n.side-new{display:flex;align-items:center;gap:12px;padding:10px 12px;border-radius:18px;border:1px dashed rgba(147,40,255,.45);background:rgba(147,40,255,.08);text-align:left;transition:background-color .2s,transform .13s}\n.side-new:hover{background:rgba(147,40,255,.16)}\n.side-new>span{flex:none;display:grid;place-items:center;width:38px;height:38px;border-radius:12px;background:rgba(147,40,255,.22);color:var(--purple-2)}.side-new svg{width:18px;height:18px}\n.side-new em{font-style:normal;min-width:0}.side-new b{display:block;font-size:14px}.side-new small{display:block;font-size:11.5px;color:var(--muted)}\n.side-foot{margin:auto 0 0;padding:0 10px;font-size:10px;line-height:1.7;color:rgba(255,255,255,.3)}\nmad-body{padding-left:var(--side-w)}\nmad-body .topbar{position:sticky;top:12px;z-index:30;flex-wrap:nowrap;gap:14px;margin:12px clamp(16px,2.6vw,36px) 0;padding:10px 12px 10px 20px;border:1px solid rgba(255,255,255,.1);border-radius:20px;background:rgba(0,0,0,.3);backdrop-filter:blur(40px) saturate(1.2);-webkit-backdrop-filter:blur(40px) saturate(1.2);animation:viewIn .5s var(--ease) both}\nmad-body.icon-mode .topbar::after{display:none}\nmad-body .topbar{box-shadow:0 -26px 0 0 #0a0a0b}\nmad-body.previewing .topbar{top:calc(var(--pvh,44px) + 8px)}\n.top-logo{display:none;flex:none;width:32px;height:32px;border-radius:10px;box-shadow:0 0 0 1px var(--stroke)}\n.top-title{flex:1 1 auto;min-width:0;line-height:1.1}\n.top-title small{display:block;font-family:var(--display);font-size:10px;letter-spacing:.26em;text-transform:uppercase;color:var(--purple-2)}\n.top-title b{display:block;margin-top:3px;font-size:18px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;animation:titleIn .4s var(--ease) both}\n@keyframes titleIn{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}\nmad-body .top-right{flex:none;margin-left:auto;gap:8px}\nmad-body .top-right>.icon-btn{width:44px;height:44px;border-radius:999px;border:1px solid rgba(255,255,255,.15);background:rgba(255,255,255,.05)}\nmad-body .top-right>.icon-btn:hover{background:rgba(255,255,255,.1)}\nmad-body main{max-width:1320px;padding-top:clamp(18px,2.4vw,30px)}\n.stamp-bar{top:calc(var(--tbh,76px) + 20px)}\n@media (max-width:1023px){\n  mad-body{padding-left:0}\n  .side{top:auto;left:0;right:0;bottom:0;width:auto;flex-direction:row;align-items:stretch;padding:6px 8px calc(env(safe-area-inset-bottom) + 6px);background:rgba(0,0,0,.72);border-right:0;border-top:1px solid rgba(255,255,255,.1);z-index:40;animation:navUp .6s var(--ease) both}\n  @keyframes navUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}\n  .side .brand,.side-sep,.side-new,.side-foot{display:none !important}\n  mad-body .side .tabs{flex:1 1 auto;flex-direction:row;gap:2px}\n  mad-body .side .tab,mad-body .side .tab.active{flex:1 1 0;min-width:0;flex-direction:column;justify-content:center;align-items:center;gap:4px;padding:7px 2px 6px;border-radius:12px;font-size:0;background:none;box-shadow:none;color:rgba(255,255,255,.55)}\n  mad-body .side .tab::after{content:attr(data-short);display:block;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:10px;font-weight:600;letter-spacing:.01em;line-height:1.1}\n  mad-body .side .tab.active{color:var(--purple-2)}\n  mad-body .side .tab svg{width:21px;height:21px;transition:transform .3s var(--ease)}\n  mad-body .side .tab.active svg{transform:translateY(-1px) scale(1.08);filter:drop-shadow(0 0 10px rgba(147,40,255,.55))}\n  mad-body .side .tab .count{display:none}\n  mad-body main{padding-bottom:calc(var(--nav-h) + 48px)}\n  mad-body .dock{bottom:calc(var(--nav-h) + 10px)}\n  mad-body .reorder-bar{bottom:calc(var(--nav-h) + 12px)}\n  mad-body #rv-alert{top:auto;bottom:calc(var(--nav-h) + 12px)}\n  mad-body .topbar{margin:10px 12px 0;top:10px}\n}\n@media (max-width:760px){\n  mad-body .topbar{gap:10px;margin:8px 10px 0;top:8px;padding:6px 6px 6px 8px;border-radius:18px}\n  .top-logo{display:block}.in-frame .top-logo{display:none}.in-frame .top-title{padding-left:6px}\n  .top-title small{font-size:9px;letter-spacing:.22em}.top-title b{font-size:16px}\n  mad-body .mob-menu{order:0;align-self:center;width:44px;height:44px;border-radius:999px;border:1px solid rgba(255,255,255,.15);background:rgba(255,255,255,.05)}\n  mad-body .top-right{right:8px;margin:0}\n  mad-body .top-right>.icon-btn{width:100% !important;height:auto !important;border:0;background:transparent}\n  .stamp-bar{top:calc(var(--tbh,62px) + 14px)}\n  .toasts{top:calc(var(--tbh,62px) + 16px)}\n}\n\n.sub-nav{position:sticky;top:calc(var(--tbh,70px) + 22px);z-index:28;width:fit-content;max-width:100%;border-radius:999px}\n.sub-nav .view-seg{background:rgba(14,14,16,.78);backdrop-filter:blur(24px) saturate(1.2);-webkit-backdrop-filter:blur(24px) saturate(1.2);border-color:rgba(255,255,255,.1);box-shadow:0 12px 32px rgba(0,0,0,.35)}\n.preview-col{top:calc(var(--tbh,70px) + var(--snh,0px) + 34px)}\n.stamp-bar{top:calc(var(--tbh,76px) + var(--snh,0px) + 30px)}\n@media (max-width:1060px){mad-body[data-view=compose] main{padding-bottom:calc(var(--nav-h) + 130px)}}\n@media (max-width:1023px){.sub-nav{top:calc(var(--tbh,62px) + 18px)}}\n@media (max-width:760px){.sub-nav{top:calc(var(--tbh,62px) + 16px)}.sub-nav .view-seg{overflow-x:auto;scrollbar-width:none;max-width:100%}.sub-nav .view-seg::-webkit-scrollbar{display:none}.stamp-bar{top:calc(var(--tbh,62px) + var(--snh,0px) + 24px)}}\n\n.vanity-status{display:flex;align-items:center;gap:8px;font-size:12.5px;color:var(--muted)}.vanity-status svg{width:15px;height:15px;color:#ffc15e}.vanity-status.ok svg{color:#5ee6a4}\n.vanity-toml{max-height:180px;font-size:11px;margin:6px 0 10px}\n.vanity-list{list-style:none;margin:0 0 12px;padding:0}.vanity-list li{display:flex;justify-content:space-between;gap:12px;padding:8px 0;border-bottom:1px solid var(--stroke-faint);font-size:13px}\n\n/* ================= LYRIC STUDIO (LyricFlow-style) ================= */\nmad-body.studio-open{overflow:hidden}\n.studio{position:fixed;inset:0;z-index:70;display:flex;flex-direction:column;background:#0a0a0b;opacity:0;transform:translateY(28px) scale(.985);transition:opacity .28s ease,transform .42s var(--ease)}\n.studio.in{opacity:1;transform:none}\n.studio::before{content:'';position:absolute;inset:0 0 auto;height:320px;pointer-events:none;background:radial-gradient(60% 100% at 50% 0,rgba(147,40,255,.22),transparent 70%)}\n.studio .lyr-main{position:relative;flex:1;min-height:0;display:flex;flex-direction:column;width:100%;max-width:880px;margin:0 auto;padding:calc(0px + 12px) 16px 0;border:0;border-radius:0;background:none}\n.st-head{display:flex;align-items:center;gap:10px;padding:2px 0 12px;animation:titleIn .45s var(--ease) both}\n.st-x{flex:none;width:42px;height:42px;border-radius:999px;border:1px solid rgba(255,255,255,.15);background:rgba(255,255,255,.05)}\n.st-head>.icon-btn{flex:none;width:42px;height:42px;border-radius:999px}.st-head>.icon-btn.on{background:var(--purple-soft);border-color:rgba(147,40,255,.55)}\n.st-song{flex:1;min-width:0;line-height:1.15}\n.st-kick{display:block;font-family:var(--display);font-size:9.5px;letter-spacing:.26em;text-transform:uppercase;color:var(--purple-2)}\n.st-song b{display:block;margin-top:3px;font-size:17px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.st-song small:not(.st-kick){display:block;margin-top:2px;font-size:12px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.st-dirty{color:#ffc15e}\n.st-pub{display:flex;align-items:center;gap:8px}\n.st-done{flex:none}\n.st-tabs{position:relative;display:grid;grid-template-columns:repeat(3,1fr);margin:0 0 12px;padding:4px;border-radius:999px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.08)}\n.st-tabs button{position:relative;z-index:1;display:flex;align-items:center;justify-content:center;gap:8px;padding:11px 6px;border:0;border-radius:999px;background:none;color:rgba(255,255,255,.6);font-size:13.5px;font-weight:700;transition:color .25s}\n.st-tabs button svg{width:16px;height:16px}.st-tabs button.on{color:#fff}\n.st-ind{position:absolute;top:4px;bottom:4px;left:4px;width:calc((100% - 8px) / 3);border-radius:999px;background:var(--purple);box-shadow:0 8px 24px rgba(147,40,255,.45);transform:translateX(calc(var(--i,0) * 100%));transition:transform .5s var(--ease)}\n.st-code{display:none;margin:0 0 10px}.st-code.open{display:block;animation:rise .3s var(--ease) both}.st-code pre{max-height:28vh}\n.st-body{position:relative;flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:2px 2px 18px;-webkit-mask-image:linear-gradient(180deg,transparent 0,#000 14px,#000 calc(100% - 24px),transparent);mask-image:linear-gradient(180deg,transparent 0,#000 14px,#000 calc(100% - 24px),transparent)}\n.st-body[data-mode=write]{display:flex;flex-direction:column;gap:10px}\n.st-body #lyr-bar{overflow-x:auto;scrollbar-width:none;flex:none}.st-body #lyr-bar::-webkit-scrollbar{display:none}\n.st-body #lyr-bar>*{flex-wrap:nowrap !important;width:max-content;min-width:100%}\n.st-body .lyr-text{flex:1;min-height:240px;resize:none;font-size:16px;line-height:1.75;border-radius:20px}\n.perf-chips{display:flex;align-items:center;gap:8px;overflow-x:auto;scrollbar-width:none;flex:none}.perf-chips:empty{display:none}.perf-chips::-webkit-scrollbar{display:none}\n.pc-lbl{display:inline-flex;align-items:center;gap:6px;flex:none;font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--dim)}.pc-lbl svg{width:13px;height:13px}\n.pc-chip{flex:none;padding:7px 13px;border-radius:999px;border:1px solid color-mix(in srgb,var(--pc) 45%,transparent);background:color-mix(in srgb,var(--pc) 14%,transparent);color:var(--pc);font-size:12.5px;font-weight:700;transition:transform .13s,background-color .2s}.pc-chip:active{transform:scale(.94)}\n.st-tip{display:flex;align-items:center;gap:8px;margin:0 0 10px;font-size:12.5px;color:var(--dim)}.st-tip svg{flex:none;width:14px;height:14px}.st-tip b{color:var(--muted)}\n.st-body .lr-list{max-height:none;overflow:visible;display:flex;flex-direction:column;gap:6px;margin:0;padding:0}\n.st-body .lr{position:relative;display:grid;grid-template-columns:auto minmax(0,1fr) auto auto;align-items:center;gap:10px;padding:7px 4px 7px 8px;border-radius:16px;border:1px solid transparent;background:rgba(255,255,255,.03);animation:rise .35s var(--ease) both;transition:background-color .2s,border-color .2s}\n.st-body .lr.has-perf::before{content:'';position:absolute;left:0;top:12px;bottom:12px;width:3px;border-radius:3px;background:var(--pc)}\n.st-body .lr .tx{font-size:15px;font-weight:600;line-height:1.35;cursor:pointer;overflow-wrap:anywhere}\n.st-body .lr .lt-in{width:94px;padding:8px 10px;border-radius:12px;font-family:var(--doto);font-size:13px;font-weight:800;text-align:center}\n.st-body .lr.cur{border-color:var(--purple);background:var(--purple-faint)}\n.st-body .lr.live .tx{color:#fff;text-shadow:0 0 18px rgba(147,40,255,.7)}\n.st-body .lr.hdr{grid-template-columns:auto minmax(0,1fr) auto;justify-content:start;padding:16px 4px 4px 6px;background:none}\n.st-body .lr.hdr .tx{font-family:var(--display);font-size:11px;letter-spacing:.22em;text-transform:uppercase;color:var(--pc)}\n.perf{justify-self:start;font-style:normal;font-size:11px;font-weight:800;padding:3px 10px;border-radius:999px;background:color-mix(in srgb,var(--pc) 18%,transparent);color:var(--pc)}\n.lr-more{width:34px;height:34px;border:0 !important;background:none !important}\n.ex-dot{width:7px;height:7px;border-radius:50%;background:var(--purple-2)}\n.st-body .lr .ex{grid-column:1/-1}\n.lr-edit{min-width:0;padding:8px 12px;font-size:15px}\n.st-dock{flex:none;padding:10px 0 8px;border-top:1px solid rgba(255,255,255,.06);animation:rise .35s var(--ease) both}\n.st-dock .stamp-bar{position:static;display:flex;align-items:center;gap:10px;margin:0;padding:0;background:none;border:0;box-shadow:none;backdrop-filter:none}\n.st-set{flex:1;min-width:0;min-height:62px;justify-content:flex-start;gap:14px;padding:12px 22px;border-radius:999px;touch-action:manipulation;box-shadow:0 14px 40px rgba(147,40,255,.45);transition:transform .12s,box-shadow .2s}\n.st-set:active{transform:scale(.97);box-shadow:0 6px 18px rgba(147,40,255,.6)}\n.st-set svg{width:22px;height:22px;flex:none}\n.st-set-t{display:flex;flex-direction:column;align-items:flex-start;min-width:0;line-height:1.2}.st-set-t b{font-size:16px}.st-set-t small{max-width:100%;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;font-size:12px;font-weight:600;opacity:.85}\n.st-dock .stamp-bar .icon-btn{flex:none;width:50px;height:50px;border-radius:999px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.05)}\n.st-dock .lyr-tune{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;justify-content:center;margin:8px 0 0;padding:0}\n.st-transport{flex:none;display:grid;grid-template-columns:44px minmax(0,1fr) auto;align-items:center;gap:12px;margin:0 -16px;padding:10px 16px calc(env(safe-area-inset-bottom) + 12px);background:rgba(0,0,0,.55);backdrop-filter:blur(30px);-webkit-backdrop-filter:blur(30px);border-top:1px solid rgba(255,255,255,.08)}\n.st-cv{width:44px;height:44px;border-radius:12px;object-fit:cover;background:rgba(255,255,255,.06)}.st-cv:not([src]){visibility:hidden}\n.st-tl{min-width:0}.st-tl .seek{width:100%;display:block}\n.st-times{display:flex;justify-content:space-between;margin-top:4px;font-family:var(--doto);font-size:11px;font-weight:800;color:var(--muted)}\n.st-ctl{display:flex;align-items:center;gap:6px}.st-ctl .icon-btn{width:40px;height:40px;border-radius:999px;border:0;background:none}\n.st-play{display:grid;place-items:center;width:54px;height:54px;border:0;border-radius:999px;background:#fff;color:#0a0a0b;box-shadow:0 10px 30px rgba(255,255,255,.14);transition:transform .13s}\n.st-play:active{transform:scale(.92)}\n.st-play svg{grid-area:1/1;width:22px;height:22px;transition:opacity .2s,transform .3s var(--ease)}\n.st-play .lucide-pause,.st-play.on .lucide-play{opacity:0;transform:scale(.4) rotate(-45deg)}.st-play.on .lucide-pause{opacity:1;transform:none}\n.lr-menu{position:fixed;z-index:76;min-width:224px;padding:6px;border-radius:18px;background:rgba(20,20,23,.97);border:1px solid rgba(255,255,255,.12);box-shadow:0 24px 60px rgba(0,0,0,.65);backdrop-filter:blur(24px);-webkit-backdrop-filter:blur(24px);animation:menuIn .2s var(--ease) both}\n.lr-menu button{display:flex;align-items:center;gap:12px;width:100%;padding:10px 12px;border:0;border-radius:12px;background:none;color:var(--text);font-size:14px;font-weight:600;text-align:left;transition:background-color .15s}\n.lr-menu button:hover,.lr-menu button:active{background:rgba(255,255,255,.07)}.lr-menu button svg{width:16px;height:16px;color:var(--purple-2)}\n.lr-menu .danger,.lr-menu .danger svg{color:#ff6b81}.lr-menu button:disabled{opacity:.35;pointer-events:none}\n@keyframes menuIn{from{opacity:0;transform:scale(.94) translateY(-4px)}to{opacity:1;transform:none}}\n.kara{position:relative;padding:0 6px}\n.k-pad{height:30vh}\n.k-sec{margin:28px 0 6px;font-family:var(--display);font-size:10.5px;letter-spacing:.26em;text-transform:uppercase;color:var(--pc);opacity:.85}\n.k-line{margin:0;padding:8px 0;font-size:clamp(22px,4.6vw,36px);font-weight:800;line-height:1.25;letter-spacing:-.01em;color:rgba(255,255,255,.24);transform-origin:left center;transition:color .4s ease,transform .5s var(--ease),opacity .4s}\n.k-line.timed{cursor:pointer}.k-line.past{color:rgba(255,255,255,.5)}.k-line.next{color:rgba(255,255,255,.42)}\n.k-line.live{transform:scale(1.04)}\n.k-line.live span{background:linear-gradient(90deg,#fff 0,#fff calc(var(--p,0) * 100%),rgba(255,255,255,.4) calc(var(--p,0) * 100% + 1%));-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 0 22px color-mix(in srgb,var(--pc) 60%,transparent))}\n.k-badge{position:sticky;top:8px;z-index:2;display:inline-flex;margin:0 0 4px;padding:6px 14px;border-radius:999px;font-size:12px;font-weight:800;color:#0a0a0b;background:var(--pc);box-shadow:0 10px 30px color-mix(in srgb,var(--pc) 45%,transparent)}\n.k-badge.pop{animation:pop .4s var(--ease)}\n.k-hint{display:flex;gap:10px;align-items:flex-start;margin:0;padding:14px 16px;border-radius:16px;background:rgba(255,255,255,.04);color:var(--muted);font-size:13.5px;line-height:1.5}.k-hint svg{flex:none;width:16px;height:16px;margin-top:2px}\n@media (max-width:560px){.st-pub .seg .t{display:none}.st-pub .seg button{padding:8px 10px}#lyr-save-label{display:none}.st-tabs button{font-size:13px}.st-play{width:50px;height:50px}.st-ctl .icon-btn{width:36px;height:36px}}\n\n/* ================= COMPOSE (step-by-step, Treesh style) ================= */\n.st-tip{display:block;line-height:1.5}.st-tip svg{display:inline-block;vertical-align:-2px;margin-right:6px}\n@media (max-width:420px){.st-head .lyr-stat{display:none}}\n.lyr-sum{margin:2px 0 16px}.ls-top{display:flex;justify-content:space-between;align-items:center;gap:10px}.ls-top b{font-size:14px}\n.ls-bar{height:6px;margin:10px 0;border-radius:99px;background:rgba(255,255,255,.08);overflow:hidden}.ls-bar i{display:block;height:100%;border-radius:inherit;background:linear-gradient(90deg,var(--purple),#ff7ac6);transition:width .6s var(--ease)}\n.ls-peek{margin:0;color:var(--muted);font-size:14px;line-height:1.65}\n.ls-empty{display:flex;gap:10px;margin:0;color:var(--muted);font-size:14px;line-height:1.55}.ls-empty svg{flex:none;width:16px;height:16px;margin-top:3px;color:var(--purple-2)}\n.open-studio{width:100%;justify-content:center}\nmad-body[data-view=compose] main{padding-bottom:12px}\n#view-compose .m-actions{display:none !important}\n#view-compose .page-head{display:flex;flex-direction:row;align-items:center;justify-content:space-between;gap:10px;margin:0 0 8px}\n#view-compose .page-head h1,#view-compose .page-head>div>p{display:none}\n#view-compose .page-head>.btn{flex:none;width:auto;padding:8px 14px;font-size:12.5px}\n#view-compose:not([hidden]){display:flex;flex-direction:column;height:calc(calc(100dvh - env(safe-area-inset-top,0px)) - var(--tbh,62px) - var(--snh,0px) - var(--nav-h,0px) - 96px);min-height:440px}\n#view-compose .compose-grid{flex:1;min-height:0;display:grid;grid-template-columns:minmax(0,1fr) minmax(300px,380px);grid-template-rows:auto minmax(0,1fr) auto;grid-template-areas:\"steps stage\" \"form stage\" \"nav stage\";gap:0 28px;align-items:stretch}\n#view-compose .compose-grid>*{min-width:0}\n#view-compose .pv-card,#view-compose .dock{flex:none}\n.ed-steps{grid-area:steps;display:flex;align-items:flex-start;padding:4px 0 18px}\n.ed-step{position:relative;flex:1;display:flex;flex-direction:column;align-items:center;gap:7px;padding:0;border:0;background:none;color:rgba(255,255,255,.45);font-size:12px;font-weight:700;transition:color .3s}\n.ed-step::before{content:'';position:absolute;top:15px;left:calc(-50% + 18px);right:calc(50% + 18px);height:2px;border-radius:2px;background:rgba(255,255,255,.1);transition:background-color .4s}\n.ed-step:first-child::before{display:none}\n.ed-step.on::before,.ed-step.past::before{background:var(--purple)}\n.ed-step .n{position:relative;display:grid;place-items:center;width:32px;height:32px;border-radius:999px;border:1.5px solid rgba(255,255,255,.18);background:#0a0a0b;font-family:var(--doto);font-size:14px;font-weight:900;transition:background-color .3s,border-color .3s,box-shadow .3s,transform .3s var(--ease)}\n.ed-step .n>*{grid-area:1/1;transition:opacity .2s,transform .3s var(--ease)}.ed-step .n svg{width:15px;height:15px;opacity:0;transform:scale(.4)}\n.ed-step.done:not(.on) .n b{opacity:0;transform:scale(.4)}.ed-step.done:not(.on) .n svg{opacity:1;transform:none}\n.ed-step.past .n,.ed-step.done .n{border-color:var(--purple);color:var(--purple-2)}\n.ed-step.on{color:#fff}.ed-step.on .n{background:var(--purple);border-color:var(--purple);color:#fff;box-shadow:0 0 0 6px rgba(147,40,255,.16);transform:scale(1.06)}\n.ed-step.bad .n{border-color:#ff5c7a;color:#ff5c7a}.ed-step.bad .l{color:#ff8da1}\n#song-form{grid-area:form;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:0 2px 24px;scrollbar-width:thin}\n#song-form>.card[data-tool]{display:none;margin:0 0 30px;padding:0;border:0;border-radius:0;background:none;box-shadow:none;backdrop-filter:none}\n#song-form>.card.on{display:block;animation:stepIn .4s var(--ease) both}\n#view-compose[data-dir=back] #song-form>.card.on{animation-name:stepBack}\n#song-form>.card.on+.card.on{padding-top:26px;border-top:1px solid rgba(255,255,255,.07)}\n@keyframes stepIn{from{opacity:0;transform:translateX(22px)}to{opacity:1;transform:none}}\n@keyframes stepBack{from{opacity:0;transform:translateX(-22px)}to{opacity:1;transform:none}}\n#song-form .card-head{margin-bottom:16px}#song-form .card-head .num{display:none}\n#song-form .card-head h2{font-size:12px}#song-form .card-head p{font-size:12.5px}\n.ed-nav{grid-area:nav;display:flex;gap:10px;padding:12px 0 2px;border-top:1px solid rgba(255,255,255,.06)}\n.ed-nav .btn{min-height:52px;border-radius:999px;font-size:15px}\n.ed-back{flex:none;padding:0 20px}.ed-next{flex:1;justify-content:center}\n#view-compose .preview-col{grid-area:stage;position:relative;top:0;min-height:0;display:flex;flex-direction:column;justify-content:safe center;gap:16px;animation:none}\n#view-compose .pv-card{width:100%;max-width:min(380px,calc(calc(100dvh - env(safe-area-inset-top,0px)) - 540px));align-self:center}\n@media (max-height:900px) and (min-width:1061px){#view-compose .pv-meta{display:none}}\n@media (max-width:1060px){\n  #view-compose:not([hidden]){height:calc(calc(100dvh - env(safe-area-inset-top,0px)) - var(--tbh,62px) - var(--snh,0px) - var(--nav-h,0px) - 92px);min-height:400px}\n  #view-compose .compose-grid{display:flex;flex-direction:column;align-items:stretch}\n  .ed-steps{order:0;padding:2px 0 14px}\n  #view-compose .preview-col{order:1;flex:none;gap:10px;margin:0 0 14px}\n  #song-form{order:2;flex:1;padding-bottom:16px}\n  .ed-nav{order:3;padding-bottom:0}\n  #view-compose .pv-card{display:grid;grid-template-columns:56px minmax(0,1fr);align-items:center;max-width:none;padding:6px;border-radius:18px;box-shadow:none;background:rgba(255,255,255,.04)}\n  #view-compose .pv-cover{aspect-ratio:1;min-height:0;border-radius:12px}\n  #view-compose .pv-play{width:28px;height:28px;right:4px;bottom:4px}#view-compose .pv-play svg{width:12px;height:12px}\n  #view-compose .pv-meta,#view-compose .pv-bar,#view-compose .pv-info .badges,#view-compose .pv-count{display:none}\n  #view-compose .pv-info{margin:0 !important;padding:2px 12px !important;transform:none !important}\n  #view-compose .pv-info h2{font-size:16px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#view-compose .pv-info h3{margin-top:2px;font-size:10.5px}\n  #view-compose .dock{display:none}\n  #view-compose[data-step=publish] .preview-col{flex:1;justify-content:safe center;margin:0}\n  #view-compose[data-step=publish] #song-form{display:none}\n  #view-compose[data-step=publish] .pv-card{display:block;width:clamp(170px,calc(calc(100dvh - env(safe-area-inset-top,0px)) - 650px),320px);align-self:center;padding:0;border-radius:24px;background:var(--bg1);box-shadow:0 30px 80px rgba(0,0,0,.55);animation:stepIn .4s var(--ease) both}\n  #view-compose[data-step=publish] .pv-cover{border-radius:0}\n  #view-compose[data-step=publish] .pv-info{padding:14px 16px !important}#view-compose[data-step=publish] .pv-info h2{font-size:20px}\n  #view-compose[data-step=publish] .pv-play{width:44px;height:44px;right:12px;bottom:12px}#view-compose[data-step=publish] .pv-play svg{width:18px;height:18px}\n  #view-compose[data-step=publish] .dock{display:flex;position:static;width:100%;padding:6px;border-radius:999px;box-shadow:none}\n  #view-compose[data-step=publish] .dock .mode-note{display:none}\n  #view-compose[data-step=publish] .ed-nav{border-top:0}\n  #song-form .drops{gap:12px}\n}\n\n/* ================= MOBILE APP SHELL + UPLOADER ================= */\n.ed-title{grid-area:title;margin:0 0 18px}.ed-title b{display:block;font-size:24px;font-weight:800;letter-spacing:-.01em;line-height:1.15}.ed-title small{display:block;margin-top:6px;font-size:13.5px;line-height:1.45;color:var(--muted)}\n.ed-title.in{animation:titleIn .45s var(--ease) both}\n#view-compose .compose-grid{grid-template-rows:auto auto minmax(0,1fr) auto;grid-template-areas:\"steps stage\" \"title stage\" \"form stage\" \"nav stage\"}\n@media (min-width:1061px){mad-body[data-view=compose]{overflow:hidden}}\n@media (max-width:760px){\n  mad-html,mad-body{height:100%;overflow:hidden;overscroll-behavior:none}\n  mad-body .topbar{position:relative;top:0}\n  mad-body main{height:calc(calc(100dvh - env(safe-area-inset-top,0px)) - var(--tbh,62px) - 8px - var(--nav-h,66px));overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;padding:12px 14px 20px !important}\n  .sub-nav{top:0}\n  mad-body[data-view=compose] main{overflow:hidden;padding-bottom:10px !important}\n  #view-compose:not([hidden]){height:calc(100% - var(--snh,50px) - 12px);min-height:0}\n  #view-compose .page-head{display:none}\n  #view-compose .compose-grid{gap:0}\n  .ed-steps{padding:2px 4px 12px}\n  .ed-step .n{width:28px;height:28px;font-size:12.5px}.ed-step::before{top:13px}.ed-step{font-size:11px;gap:5px}\n  #view-compose .ed-title{order:1;margin:0 0 12px}.ed-title b{font-size:21px}.ed-title small{font-size:12.5px}\n  #view-compose .preview-col{order:2;margin:0 0 12px}\n  #song-form{order:3}\n  .ed-nav{order:4;padding-top:10px}\n  .ed-nav .btn{min-height:50px}\n  #view-compose[data-step=publish] .ed-title{margin-bottom:6px}\n  #view-compose[data-step=publish] .preview-col{order:3}\n  #view-compose[data-step=publish] .ed-nav{order:4}\n  #view-compose[data-step=publish] .pv-card{width:clamp(160px,calc(calc(100dvh - env(safe-area-inset-top,0px)) - 640px),300px)}\n  .btn{min-width:0;max-width:100%}\n  .btn>span,.btn .t{min-width:0;overflow:hidden;text-overflow:ellipsis}\n  .btn-row,.drawer-foot,.page-head,.m-foot,.modal .m-actions,.lyr-foot{flex-wrap:wrap}\n  .page-head>div{min-width:0}\n  .drawer-foot>.btn{flex:1 1 auto}\n  img,pre,table,video,iframe{max-width:100%}\n  input,select,textarea{max-width:100%}\n  .toasts{top:calc(var(--tbh,62px) + 14px)}\n}\n\n@media (max-width:760px){\n  .page-head{margin-bottom:14px;gap:10px}\n  .page-head .eyebrow{font-size:10px}\n  .page-head h1{font-size:26px;line-height:1.1}\n  .page-head>div>p{display:none}\n  .page-head>.btn,.page-head>div>.btn{width:auto;flex:none;padding:9px 14px;font-size:12.5px}\n  .cat-tools{display:flex;flex-wrap:nowrap;align-items:center;gap:8px;overflow-x:auto;scrollbar-width:none;margin-left:-14px;margin-right:-14px;padding:2px 14px 6px;scroll-snap-type:x proximity}\n  .cat-tools::-webkit-scrollbar{display:none}\n  .cat-tools>*{flex:none;scroll-snap-align:start}\n  .cat-tools>.search{width:78vw}\n  .cat-tools>.select{width:auto;min-width:140px}\n  .cat-tools>.icon-btn{width:46px;height:46px}\n  .cat-tools .has-mlbl .mlbl{display:none}\n}\n\n@media (max-width:760px){\n  #view-compose[data-step=publish] .preview-col{min-height:0;overflow-y:auto;overscroll-behavior:contain}\n  #view-compose[data-step=publish] .pv-card{width:clamp(120px,calc(calc(100dvh - env(safe-area-inset-top,0px)) - 600px),300px)}\n  .sub-nav{width:100%}\n  .sub-nav .view-seg{display:flex;width:100%;overflow:hidden}\n  .sub-nav .view-seg button{flex:1 1 0;min-width:0;justify-content:center;padding:9px 6px;font-size:12.5px;white-space:nowrap}\n  .sub-nav .view-seg button svg{flex:none}\n}\n@media (max-width:360px){.sub-nav .view-seg button svg{display:none}}\n@media (max-width:760px) and (max-height:720px){\n  #view-compose[data-step=publish] .pv-card{display:grid;grid-template-columns:64px minmax(0,1fr);align-items:center;width:100%;padding:6px;border-radius:18px;box-shadow:none;background:rgba(255,255,255,.04)}\n  #view-compose[data-step=publish] .pv-cover{border-radius:12px}\n  #view-compose[data-step=publish] .pv-info{padding:2px 12px !important}#view-compose[data-step=publish] .pv-info h2{font-size:16px}\n  #view-compose[data-step=publish] .pv-play{width:28px;height:28px;right:4px;bottom:4px}\n}\n.song .acts .grp{flex-wrap:wrap;justify-content:flex-end;gap:6px;min-width:0;max-width:100%}\n.song .acts .grp .mlbl{display:none !important}\n.song .acts .grp .icon-btn{flex-direction:row !important;padding:0 !important;min-width:0 !important;width:34px !important;height:34px !important}\n\n/* ================= v7: GLASS FIELDS, SHEETS, FLOATING PHONE BARS ================= */\n.field>label,.lbl{font-size:12.5px;font-weight:600;letter-spacing:.01em;text-transform:none}\n.field:has(>label):has(>.input,>.select,>.textarea,>.with-btn){position:relative}\n.field:has(>.input,>.select,>.textarea,>.with-btn)>label{position:absolute;z-index:1;top:10px;left:17px;right:17px;height:18px;pointer-events:none;white-space:nowrap;overflow:hidden;color:rgba(255,255,255,.55);transform-origin:left top;transition:transform .28s var(--ease),color .2s}\n.field>label button,.field>label .lbl-action{pointer-events:auto}\n.field:has(>label)>.input,.field:has(>label)>.select,.field:has(>label)>.textarea,.field:has(>label)>.with-btn>.input{min-height:62px;padding-top:29px;padding-bottom:9px;font-size:16px;font-weight:600}\n.field:has(>label)>.textarea{padding-top:33px;min-height:130px}\n.field:has(>.input:placeholder-shown:not(:focus):not([type=date]):not([type=datetime-local]),>.textarea:placeholder-shown:not(:focus),>.with-btn>.input:placeholder-shown:not(:focus))>label{transform:translateY(11px) scale(1.16);color:rgba(255,255,255,.62)}\n.field:has(>label)>.input:placeholder-shown:not(:focus)::placeholder,.field:has(>label)>.textarea:placeholder-shown:not(:focus)::placeholder,.field:has(>label)>.with-btn>.input:placeholder-shown:not(:focus)::placeholder{color:transparent}\n.field:focus-within>label{color:var(--purple-2) !important}\n.input,.select,.textarea{border-color:rgba(255,255,255,.1);border-radius:20px;background:linear-gradient(180deg,rgba(255,255,255,.075),rgba(255,255,255,.03));box-shadow:inset 0 1px 0 rgba(255,255,255,.08);transition:border-color .25s,box-shadow .35s,background-color .25s}\n.input.sm{border-radius:13px}\n.input:focus,.select:focus,.textarea:focus{border-color:rgba(183,121,255,.75);box-shadow:inset 0 1px 0 rgba(255,255,255,.12),0 0 0 4px rgba(147,40,255,.16),0 14px 44px rgba(147,40,255,.3)}\n.input[type=date]{color-scheme:dark}\n.modal .field{margin:14px 0 0}\n.g-link{display:inline-flex;align-items:center;gap:8px;align-self:center;padding:10px 6px;border:0;background:none;color:rgba(255,255,255,.72);font-size:14px;font-weight:600;transition:color .2s}.g-link:hover{color:#fff}.g-link svg{width:16px;height:16px;flex:none}\nbutton:focus-visible,a:focus-visible{outline:2px solid var(--purple-2);outline-offset:3px}\n\n/* sign-in + applicant space */\nmad-body.gated{padding-left:0;overflow:hidden}\nmad-body.gated>.side,mad-body.gated>.topbar,mad-body.gated>main,mad-body.gated>#rv-alert,mad-body.gated>#pv-banner,mad-body.gated>.ui-peek{display:none !important}\n.gate{position:fixed;inset:0;z-index:50;overflow:hidden;background:radial-gradient(90% 60% at 12% 0,rgba(147,40,255,.34),transparent 62%),radial-gradient(70% 50% at 100% 100%,rgba(255,110,190,.13),transparent 60%),#0a0a0b}\n.g-boot{height:100%;display:grid;place-items:center}.g-boot img{width:64px;height:64px;border-radius:20px;animation:gPulse 1.4s ease-in-out infinite}@keyframes gPulse{50%{opacity:.4;transform:scale(.94)}}\n.g-split{height:100%;display:grid;grid-template-columns:minmax(0,1.1fr) minmax(400px,.9fr);align-items:center;gap:40px;max-width:1180px;margin:0 auto;padding:40px;overflow-y:auto}\n.g-hero{align-self:center;animation:rise .7s var(--ease) both}.g-hero img{width:58px;height:58px;border-radius:18px;box-shadow:0 0 0 1px var(--stroke)}\n.g-hero h1{margin:30px 0 16px;max-width:11ch;font-family:var(--display);font-weight:400;font-size:clamp(34px,4.6vw,60px);line-height:1.06;text-wrap:balance}\n.g-hero p{max-width:42ch;margin:0;color:rgba(255,255,255,.7);font-size:16px;line-height:1.6}\n.g-panel{display:flex;flex-direction:column;gap:14px;padding:26px;border-radius:32px;border:1px solid rgba(255,255,255,.12);background:rgba(16,14,22,.62);backdrop-filter:blur(36px) saturate(1.3);-webkit-backdrop-filter:blur(36px) saturate(1.3);box-shadow:0 40px 120px rgba(0,0,0,.5),inset 0 1px 0 rgba(255,255,255,.1);animation:rise .7s .08s var(--ease) both}\n.g-panel form{display:flex;flex-direction:column;gap:12px}.g-panel h2{margin:8px 0 0;font-size:24px;font-weight:800}.g-sub{margin:-6px 0 8px;color:rgba(255,255,255,.66);font-size:14.5px;line-height:1.5;overflow-wrap:anywhere}\n.g-tabs{position:relative;display:grid;grid-template-columns:1fr 1fr;padding:4px;border-radius:999px;background:rgba(255,255,255,.06)}\n.g-tabs i{position:absolute;top:4px;bottom:4px;left:4px;width:calc(50% - 4px);border-radius:999px;background:var(--purple);transition:transform .45s var(--ease)}.g-tabs[data-on=signup] i{transform:translateX(100%)}\n.g-tabs button{position:relative;min-height:44px;border:0;background:none;color:rgba(255,255,255,.65);font-size:14px;font-weight:700}.g-tabs button.on{color:#fff}.g-tabs.unit{max-width:380px;margin:0 0 16px}\n.g-wide{width:100%}.g-team{display:grid;gap:10px}.g-team .g-h3{margin:8px 0 0}\n.g-err{display:flex;gap:10px;margin:0;padding:12px 14px;border-radius:16px;background:rgba(255,92,122,.12);color:#ffb3c1;font-size:14px;line-height:1.45}.g-err svg{flex:none;width:18px;height:18px;margin-top:1px}\n.g-off{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 14px;border-radius:16px;background:rgba(255,255,255,.05);font-size:13.5px;color:rgba(255,255,255,.75)}\n.g-page{height:100%;display:flex;flex-direction:column;max-width:760px;margin:0 auto}\n.g-top{flex:none;display:flex;align-items:center;gap:12px;padding:calc(0px + 16px) 20px 12px}.g-top>img{width:40px;height:40px;border-radius:13px}.g-me{flex:1;min-width:0;line-height:1.3}.g-me b,.g-me small{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.g-me small{color:rgba(255,255,255,.6);font-size:12.5px}\n.g-top .icon-btn{width:44px;height:44px}\n.g-body{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:14px 20px calc(env(safe-area-inset-bottom) + 28px)}\n.g-body h1{margin:6px 0 18px;font-size:clamp(26px,5vw,36px);font-weight:800;letter-spacing:-.02em;line-height:1.12;text-wrap:balance}.g-body h1+.g-sub{margin:-8px 0 20px}.g-h3{margin:26px 0 12px;font-size:16px}\n.ap-picks{display:grid;gap:12px}.ap-pick{position:relative;display:grid;grid-template-columns:auto 1fr auto;column-gap:16px;align-items:center;padding:22px;border-radius:28px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.05);text-align:left;transition:background-color .25s,transform .15s,box-shadow .3s;animation:rise .5s var(--ease) both}\n.ap-pick:hover{background:rgba(255,255,255,.09);box-shadow:0 20px 60px rgba(147,40,255,.2)}.ap-pick:active{transform:scale(.98)}\n.ap-pick>span{grid-row:1/3;display:grid;place-items:center;width:58px;height:58px;border-radius:20px;background:rgba(147,40,255,.28);color:#dcbcff}.ap-pick.model>span{background:rgba(255,110,190,.2);color:#ffb9dd}.ap-pick b{font-size:18px}.ap-pick small{grid-column:2;color:rgba(255,255,255,.66);font-size:13.5px}.ap-pick .go{grid-area:1/3/3/4;width:20px;height:20px}\n.ap-card{display:grid;grid-template-columns:150px minmax(0,1fr);margin:0 0 16px;border-radius:28px;overflow:hidden;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.05);animation:rise .5s var(--ease) both}.ap-card.skel{height:190px;animation:gPulse 1.4s infinite}\n.ap-ph{min-height:190px;background:rgba(255,255,255,.05) center/cover}.ap-in{padding:20px;min-width:0}.ap-in h2{margin:10px 0 2px;font-size:22px;overflow-wrap:anywhere}.ap-in p{margin:0;color:rgba(255,255,255,.66);font-size:13.5px;line-height:1.5}.ap-say{margin-top:10px !important;color:#fff !important}\n.ap-st{display:inline-flex;align-items:center;gap:7px;padding:6px 12px;border-radius:999px;background:rgba(255,193,94,.15);color:#ffd48c;font-size:12.5px;font-weight:700}.ap-st svg{width:14px;height:14px}.st-approved .ap-st{background:rgba(61,220,151,.15);color:#7df0bd}.st-declined .ap-st{background:rgba(255,92,122,.15);color:#ff9fb2}.st-withdrawn .ap-st{background:rgba(255,255,255,.1);color:rgba(255,255,255,.75)}\n.ap-note{margin-top:12px !important;padding:12px 14px;border-radius:16px;background:rgba(255,92,122,.1);color:#fff !important;overflow-wrap:anywhere}\n.ap-acts{display:flex;flex-wrap:wrap;gap:8px;margin-top:16px}.ap-acts .btn{min-height:44px;padding:10px 16px;font-size:13.5px}\n.ap-bar{flex:none;height:4px;margin:0 20px 6px;border-radius:9px;background:rgba(255,255,255,.1);overflow:hidden}.ap-bar i{display:block;height:100%;border-radius:inherit;background:var(--purple-2);transform-origin:left;transition:transform .5s var(--ease)}\n.ap-step{animation:stepIn .4s var(--ease) both}.ap-step.back{animation-name:stepBack}.ap-step.still{animation:none}.gate .grid2{gap:12px}\n.g-foot{flex:none;display:flex;gap:10px;padding:12px 20px calc(env(safe-area-inset-bottom) + 14px)}.g-foot .btn{min-height:56px;font-size:16px}.g-foot .btn-primary{flex:1}\n.ap-tiles{display:grid;grid-template-columns:1fr 2fr;gap:12px}.ap-tile{position:relative;min-height:190px;border-radius:24px;border:1.5px dashed rgba(255,255,255,.22);background:rgba(255,255,255,.04) center/cover;overflow:hidden}.ap-tile.wide:only-child{grid-column:1/-1;min-height:120px}\n.ap-tile.has{border-style:solid;border-color:rgba(255,255,255,.14)}.ap-tile>button:first-child{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:10px;border:0;background:none;color:#fff;font-size:14px}.ap-tile>button:first-child b{text-align:center}.ap-tile.has>button:first-child{justify-content:flex-end;background:linear-gradient(transparent 50%,rgba(0,0,0,.7))}.ap-tile.has>button:first-child span{display:none}\n.ap-tile span{display:grid;place-items:center;width:50px;height:50px;border-radius:17px;background:rgba(147,40,255,.26);color:#dcbcff}.ap-tile .lucide-loader{animation:spin 1.2s linear infinite}.ap-tile>.icon-btn{position:absolute;top:8px;right:8px;background:rgba(0,0,0,.6)}\n.ap-step[data-step=photos] .err{margin:10px 0 0}.ap-step[data-step=photos] .g-link{margin:4px 0 12px}.ap-step .ap-tiles+.grid2{margin-top:14px}\n.ap-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:10px}.ap-shot,.ap-tile.add{position:relative;min-height:0;aspect-ratio:3/4;border-radius:22px;background:rgba(255,255,255,.05) center/cover}.ap-shot{box-shadow:inset 0 0 0 1px rgba(255,255,255,.12)}.ap-shot.hs{box-shadow:0 0 0 2.5px var(--purple-2)}\n.ap-shot .icon-btn{position:absolute;top:7px;right:7px;background:rgba(0,0,0,.6)}.ap-shot .icon-btn:first-child{right:auto;left:7px}.ap-shot.hs .icon-btn:first-child{background:var(--purple)}.ap-shot .kd{position:absolute;left:7px;bottom:7px;min-height:32px;padding:4px 12px;border:0;border-radius:999px;background:rgba(0,0,0,.66);font-size:12px;font-weight:700}\n.ap-pics{display:flex;gap:10px;overflow-x:auto;scrollbar-width:none;margin:0 0 14px;padding-bottom:2px}.ap-pics figure{flex:none;margin:0}.ap-pics img{display:block;height:150px;min-width:90px;max-width:260px;object-fit:cover;border-radius:18px;background:rgba(255,255,255,.05)}.ap-pics figcaption{margin-top:6px;font-size:12px;color:rgba(255,255,255,.6)}\n.ap-dl{display:grid;gap:0;margin:0 0 14px}.ap-dl>div{display:grid;grid-template-columns:minmax(100px,34%) 1fr;gap:14px;padding:11px 0;border-bottom:1px solid rgba(255,255,255,.07)}.ap-dl dt{color:rgba(255,255,255,.6);font-size:13.5px}.ap-dl dd{margin:0;font-size:14.5px;font-weight:600;white-space:pre-wrap;overflow-wrap:anywhere}.ap-dl .chg dd{color:#ffd48c}\n.ap-jump{display:flex;flex-wrap:wrap;gap:8px}.ap-jump .sug{min-height:40px}.ap-jump svg{width:13px;height:13px;margin-right:7px;vertical-align:-1px}\n.ap-chg{flex:none;margin-left:auto;padding:4px 10px;border-radius:999px;background:rgba(255,193,94,.16);color:#ffd48c;font-size:12px;font-weight:700}.rv-card .rv-av,.rv-done .rv-av{background-size:cover;background-position:center}\n\n/* home */\n.gate .mlbl{display:none !important}.gate .icon-btn{flex-direction:row !important;width:44px !important;height:44px !important;min-width:0 !important;padding:0 !important}.gate .ap-tile>.icon-btn,.gate .ap-shot .icon-btn{width:38px !important;height:38px !important}\n.g-tabs+form>h2{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}.g-tabs+form>.g-sub{margin:4px 4px 6px}\n.hm-hi{margin:4px 0 24px;font-size:clamp(28px,4vw,44px);font-weight:800;letter-spacing:-.02em;line-height:1.08}\n.hm-todo{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px;margin:0 0 14px}\n.hm-todo button{display:flex;align-items:center;gap:14px;padding:14px 16px;border-radius:22px;border:1px solid rgba(255,193,94,.25);background:rgba(255,193,94,.07);text-align:left;transition:background-color .2s,transform .15s}.hm-todo button:hover{background:rgba(255,193,94,.13)}.hm-todo button:active,.hm-acts button:active{transform:scale(.98)}\n.hm-todo span{color:#ffd48c}.hm-todo em{flex:1;min-width:0;font-style:normal}.hm-todo b,.hm-todo small{display:block}.hm-todo b{font-size:15px}.hm-todo small{margin-top:2px;font-size:13px;color:rgba(255,255,255,.62)}.hm-todo svg{width:20px;height:20px}\n.hm-acts{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}\n.hm-acts button{display:flex;flex-direction:column;align-items:flex-start;gap:3px;min-height:148px;padding:20px;border-radius:28px;border:1px solid rgba(255,255,255,.1);background:rgba(255,255,255,.045);text-align:left;transition:background-color .25s,transform .15s,box-shadow .3s;animation:rise .5s var(--ease) both}.hm-acts button:hover{background:rgba(255,255,255,.085)}\n.hm-acts span{margin-bottom:auto;color:var(--purple-2)}.hm-acts svg{width:26px;height:26px}.hm-acts b{margin-top:16px;font-size:17px}.hm-acts small{font-size:13px;color:rgba(255,255,255,.62)}\n.hm-acts .main{grid-column:span 2;border:0;background:var(--purple);box-shadow:0 24px 60px rgba(147,40,255,.34)}.hm-acts .main:hover{background:#a043ff}.hm-acts .main span,.hm-acts .main small{color:rgba(255,255,255,.88)}.hm-acts .main b{font-size:22px}\n.hm-row{display:flex;align-items:center;justify-content:space-between;margin:32px 0 10px}.hm-row h2{margin:0;font-size:18px}\n.hm-songs{display:grid;grid-auto-flow:column;grid-auto-columns:150px;gap:14px;overflow-x:auto;scrollbar-width:none;scroll-snap-type:x proximity;padding-bottom:6px}.hm-songs button{min-width:0;padding:0;border:0;background:none;text-align:left;scroll-snap-align:start}.hm-songs img{width:150px;height:150px;border-radius:22px;object-fit:cover;background:rgba(255,255,255,.06);transition:transform .4s var(--ease)}.hm-songs button:hover img{transform:scale(1.03)}.hm-songs b,.hm-songs small{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.hm-songs b{margin-top:9px;font-size:14px}.hm-songs small{color:rgba(255,255,255,.6);font-size:12.5px}\n.top-title small{letter-spacing:.12em}\n\n@media (max-width:760px){\n  .g-split{display:flex;flex-direction:column;justify-content:safe flex-end;align-items:stretch;gap:22px;padding:calc(0px + 22px) 14px calc(env(safe-area-inset-bottom) + 14px)}\n  .g-hero{align-self:flex-start;padding:0 8px}.g-hero img{width:48px;height:48px;border-radius:15px}.g-hero h1{margin:18px 0 8px;font-size:32px}.g-hero p{font-size:14.5px}\n  .g-panel{padding:16px;border-radius:30px}\n  .ap-card{grid-template-columns:1fr}.ap-ph{min-height:180px;background-position:center 25%}.ap-acts .btn{flex:1 1 auto}\n  .gate .grid2{grid-template-columns:1fr}.ap-tiles{grid-template-columns:1fr 1.4fr}.ap-tile{min-height:170px}.ap-grid{grid-template-columns:repeat(2,1fr)}\n  .hm-acts{grid-template-columns:1fr 1fr;gap:10px}.hm-acts button{min-height:124px;padding:16px;border-radius:24px}.hm-hi{margin-bottom:18px}\n\n  mad-body main{position:fixed;inset:0;height:auto;padding:calc(var(--tbh,62px) + 0px + 22px) 14px calc(var(--nav-h,66px) + 30px) !important;transition:padding .35s var(--ease)}\n  mad-body .topbar{position:fixed;top:calc(0px + 8px);left:0;right:0;border-radius:24px;background:rgba(18,15,26,.66);box-shadow:0 16px 44px rgba(0,0,0,.4),inset 0 1px 0 rgba(255,255,255,.1);animation:none;transition:transform .42s var(--ease)}\n  mad-body .side{left:12px;right:12px;bottom:calc(env(safe-area-inset-bottom) + 10px);padding:5px;border:1px solid rgba(255,255,255,.12);border-radius:26px;background:rgba(18,15,26,.72);box-shadow:0 20px 50px rgba(0,0,0,.5),inset 0 1px 0 rgba(255,255,255,.1);animation:none;transition:transform .42s var(--ease)}\n  mad-body .side .tab,mad-body .side .tab.active{min-height:50px;border-radius:20px}mad-body .side .tab.active{background:rgba(147,40,255,.26);color:#fff}\n  .sub-nav{top:0;transition:transform .42s var(--ease),margin .35s var(--ease)}\n  mad-body:not([data-view=compose]) .sub-nav{position:sticky;top:0}\n  mad-body.ui-hide .topbar{transform:translateY(calc(-100% - 0px - 14px))}\n  mad-body.ui-hide .side{transform:translateY(calc(100% + env(safe-area-inset-bottom) + 16px))}\n  mad-body.ui-hide .sub-nav{transform:translateY(calc(-100% - 8px))}\n  mad-body.ui-hide[data-view=compose] main{padding-top:calc(0px + 12px) !important;padding-bottom:calc(env(safe-area-inset-bottom) + 14px) !important}\n  mad-body.ui-hide[data-view=compose] .sub-nav{margin-top:calc(-1 * var(--snh,50px))}\n  mad-body.ui-hide #view-compose:not([hidden]){height:100%}\n  .ui-peek{position:fixed;left:50%;bottom:0;z-index:39;width:88px;height:24px;margin-left:-44px;padding:0;border:0;background:none;opacity:0;pointer-events:none;transition:opacity .3s}.ui-peek::after{content:'';position:absolute;left:22px;right:22px;top:9px;height:5px;border-radius:9px;background:rgba(255,255,255,.5)}mad-body.ui-hide .ui-peek{opacity:1;pointer-events:auto}\n\n  .drawer,.drawer.wide{top:auto;left:8px;right:8px;bottom:calc(env(safe-area-inset-bottom) + 8px);width:auto;max-height:calc(calc(100dvh - env(safe-area-inset-top,0px)) - 60px);border:1px solid rgba(255,255,255,.13);border-radius:32px;background:rgba(17,15,24,.92);backdrop-filter:blur(36px) saturate(1.3);-webkit-backdrop-filter:blur(36px) saturate(1.3);box-shadow:0 -10px 80px rgba(0,0,0,.6),inset 0 1px 0 rgba(255,255,255,.1);overflow:hidden;animation:sheetUp .5s var(--ease) both}\n  @keyframes sheetUp{from{transform:translateY(105%)}to{transform:none}}\n  .drawer-head{position:relative;padding:26px 16px 12px;touch-action:none;border-bottom:0}.drawer-head::before{content:'';position:absolute;top:10px;left:50%;width:44px;height:5px;margin-left:-22px;border-radius:9px;background:rgba(255,255,255,.3)}\n  .drawer-head h2{font-family:var(--sans);font-size:20px;font-weight:800;letter-spacing:-.01em;text-transform:none}\n  .drawer-body{padding:8px 16px 20px;overscroll-behavior:contain}.drawer-foot{padding:12px 16px 16px}\n  .modal-wrap{align-items:end;padding:10px 8px calc(env(safe-area-inset-bottom) + 8px)}.modal{width:100%;max-height:calc(calc(100dvh - env(safe-area-inset-top,0px)) - 40px);overflow-y:auto;padding:22px;border-radius:32px;background:rgba(20,17,28,.95);animation:sheetUp .45s var(--ease) both}.modal .m-acts .btn{flex:1 1 auto;min-height:50px}\n}\n@media (max-width:760px) and (max-height:740px){.g-hero p{display:none}.g-hero h1{font-size:26px;margin:12px 0 0}}\n@media (max-width:1060px) and (min-width:761px){.hm-acts{grid-template-columns:repeat(3,1fr)}.g-split{grid-template-columns:1fr 1fr;gap:24px;padding:24px}.g-panel{min-width:0}}\n@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:.01ms !important;transition-duration:.01ms !important}}\n\n/* v7 polish */\n.page-head .eyebrow:not(#compose-eyebrow){display:none}\n.rv-card .ap-pics{margin-top:14px}\n.song .mlbl,.sg-play .mlbl{display:none !important}\n@media (max-width:760px){\n  mad-body[data-view=compose] main{padding-bottom:calc(var(--nav-h,66px) + 24px) !important}\n  mad-body.ui-hide .sub-nav{transform:translateY(calc(-100% - var(--tbh,62px) - 60px))}\n  .cat-tools{scroll-padding:14px}\n  #view-compose:not([data-step=publish]) .preview-col{display:none}\n  #view-compose[data-step=media] #song-form .card-head{display:none}\n  #song-form .drop{min-height:132px;padding:16px}\n  #rv-preview{min-width:0;padding:0;width:44px;height:44px;font-size:0;gap:0}#rv-preview .mlbl{display:none}\n  .drawer-head h2{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0;flex:1}\n  .drawer-head .mlbl{display:none !important}.drawer-head .icon-btn{flex-direction:row !important;width:44px !important;height:44px !important;padding:0 !important;flex:none}\n  .rv-seg{display:flex;width:100%}.rv-seg button{flex:1;min-width:0;justify-content:center;padding-left:6px;padding-right:6px}\n  .rv-card .rv-acts{display:grid;grid-template-columns:1fr 1fr;gap:8px}.rv-card .rv-acts>:first-child{grid-column:1/-1}.rv-card .rv-acts .btn{min-height:46px}\n}\n.field:has(>.with-btn)>label{right:64px}\n.field>label:has(.lbl-action){transform:none !important}\n.field:has(>.input:placeholder-shown:not(:focus):not([type=date]):not([type=datetime-local]),>.textarea:placeholder-shown:not(:focus),>.with-btn>.input:placeholder-shown:not(:focus))>label{max-width:calc((100% - 34px)/1.16)}\n#song-form,.drawer-body,.lyr-list,.lr-list,.gs-list,.wn-icons,.wnp-rows,.st-body,.preview-col,.g-split,.g-body,.modal{overflow-x:hidden}\n@media (max-width:760px){mad-body.ui-hide .sub-nav{opacity:0;pointer-events:none}mad-body.ui-hide[data-view=compose] main{padding-bottom:calc(env(safe-area-inset-bottom) + 28px) !important}}\n.ui-peek{display:none}\nmad-body.icon-mode .hm-acts button:last-child{grid-column:span 2}\n@media (min-width:761px){.hm-acts{grid-template-columns:repeat(4,minmax(0,1fr)) !important}mad-body.icon-mode .hm-acts{grid-template-columns:repeat(5,minmax(0,1fr)) !important}mad-body.icon-mode .hm-acts button:last-child{grid-column:auto}}\n@media (max-width:760px){.ui-peek{display:block}}\nmad-body:not(.is-admin) .tab[data-view=moderation]{display:none !important}\n@media (max-width:1023px){mad-body .side .tab[data-view=moderation]{display:none !important}}\n.md-search{max-width:640px}.md-secs{display:flex;gap:8px;margin:12px 0 18px;overflow-x:auto;scrollbar-width:none}.md-secs .sug{flex:none;display:inline-flex;align-items:center;gap:8px;min-height:42px;padding:8px 16px}.md-secs svg{width:15px;height:15px}\n.md-list{display:grid;gap:6px}.md-row{display:flex;align-items:center;gap:14px;width:100%;min-height:62px;padding:10px 14px;border:0;border-radius:20px;background:rgba(255,255,255,.04);text-align:left;transition:background-color .2s}.md-row:not(:disabled):hover{background:rgba(255,255,255,.08)}.md-row .tx{flex:1;min-width:0}.md-row b,.md-row small{display:block;overflow:hidden;text-overflow:ellipsis}.md-row b{font-size:15px}.md-row small{margin-top:2px;color:rgba(255,255,255,.62);font-size:13px}.md-row>svg{flex:none;width:18px;height:18px;opacity:.5}\n.md-row .rv-av,.drawer-head .rv-av{flex:none;background-size:cover;background-position:center}.md-tags{display:flex;gap:5px;flex-wrap:wrap;justify-content:flex-end}.md-tag{padding:4px 10px;border-radius:999px;background:rgba(255,255,255,.1);font-style:normal;font-size:12px;font-weight:700}.md-tag.bad{background:rgba(255,92,122,.16);color:#ff9fb2}.md-tag.warn{background:rgba(255,193,94,.16);color:#ffd48c}.md-tag.ok{background:rgba(61,220,151,.15);color:#7df0bd}\n.md-login{display:grid;gap:12px;max-width:440px}.md-login h2{margin:0;font-size:22px}.md-login .g-sub{margin:-4px 0 6px}\n.md-who{margin:0 0 14px;color:rgba(255,255,255,.7)}.md-now{margin:0;padding:11px 14px;border-radius:14px;background:rgba(255,193,94,.1);font-size:13.5px}\n.md-tool{border-radius:22px;background:rgba(255,255,255,.045);margin:0 0 8px}.md-tool summary{display:flex;align-items:center;gap:14px;min-height:64px;padding:12px 16px;list-style:none;cursor:pointer}.md-tool summary::-webkit-details-marker{display:none}.md-tool summary>svg{flex:none;width:20px;height:20px;color:var(--purple-2)}.md-tool summary span{flex:1}.md-tool summary b,.md-tool summary small{display:block}.md-tool summary small{margin-top:2px;color:rgba(255,255,255,.62);font-size:13px}.md-tool .chev{transition:transform .3s var(--ease)}.md-tool[open] .chev{transform:rotate(180deg)}\n.md-in{display:grid;gap:10px;padding:4px 14px 16px}.md-in .ap-acts{margin-top:4px}.md-chips{display:flex;flex-wrap:wrap;gap:7px}.md-chips .sug{min-height:40px;padding:8px 14px}.md-chips .sug.on,.md-secs .sug.on{background:var(--purple);color:#fff;border-color:transparent}\n\n.mad-exit{flex:none;order:-2}\n.side .mad-back{display:flex;align-items:center;gap:12px;width:100%;margin:0 0 14px;padding:10px 12px;border-radius:14px;font-size:14px;font-weight:700;color:var(--muted);transition:background-color .2s,color .2s}\n.side .mad-back:hover{background:rgba(255,255,255,.06);color:#fff}\n@media (min-width:1024px){.mad-exit{display:none}}\n@media (max-width:1023px){.side .mad-back,.top-logo{display:none !important}}\nmad-html,mad-html mad-body,.gate{background:none !important}\n#ambient,.glowfield,.grain,.ui-peek,.mad-exit,.side .brand,.side .mad-back,.top-logo{display:none !important}\nmad-html{overflow:hidden !important}\nmad-html mad-body{display:flex;flex-direction:column;height:100%;min-height:0 !important;padding:0 !important}\nmad-html mad-body .topbar,mad-html mad-body .side{position:relative !important;inset:auto !important;flex:none;transform:none !important;animation:none !important;background:none !important;box-shadow:none !important;backdrop-filter:none !important;-webkit-backdrop-filter:none !important;border:0 !important;border-radius:0 !important;margin:0 !important}\nmad-html mad-body .topbar{order:0;padding:6px 16px !important;z-index:42}\nmad-html mad-body .side{order:1;width:auto !important;display:block !important;padding:0 12px !important;border-bottom:1px solid var(--stroke) !important;z-index:31}\nmad-html mad-body .side .tabs{display:flex !important;flex-direction:row !important;gap:4px;overflow:auto hidden;scrollbar-width:none}\nmad-html mad-body .side .tab,mad-html mad-body .side .tab.active{flex:1 0 auto !important;flex-direction:row !important;justify-content:center !important;gap:8px;min-height:48px;padding:0 14px !important;border-radius:0 !important;background:none !important;box-shadow:none !important;font-size:0 !important;color:var(--muted)}\nmad-html mad-body .side .tab::after{content:attr(data-short) !important;display:block !important;font-size:15px !important;font-weight:700}\nmad-html mad-body .side .tab.active{color:var(--text) !important;box-shadow:inset 0 -3px 0 var(--purple) !important}\nmad-html mad-body .side>:not(.tabs){display:none !important}\nmad-html mad-body>main{order:2;position:relative !important;inset:auto !important;flex:1 1 auto;width:100%;height:auto !important;min-height:0;overflow:hidden auto !important;overscroll-behavior:contain;padding:16px 16px 32px !important}\nmad-html mad-body .preview-col,mad-html mad-body .lyr-side,mad-html mad-body .proj-prev{top:0}\nmad-html mad-body .dock,mad-html mad-body .reorder-bar,mad-html mad-body #rv-alert{bottom:12px !important}\nmad-html mad-body .sub-nav{top:0 !important;transform:none !important;opacity:1 !important;pointer-events:auto !important}\nmad-html .field label,mad-html label{max-width:100%}\nmad-html .studio{background:none !important} mad-html mad-body:has(.studio:not([hidden]))>:is(main,.side,.topbar){visibility:hidden}\n:host(.is-light) mad-html{--text:#17131f;--muted:rgba(23,19,31,.74);--dim:rgba(23,19,31,.6);--stroke:rgba(23,19,31,.2);--stroke-faint:rgba(23,19,31,.12);--bg0:#fff;--bg1:#fff;--bg2:#eeebf3;--purple-2:#7412d6}\n:host(.is-light) :is(input,textarea,select){color:var(--text) !important} :host(.is-light) ::placeholder{color:var(--muted) !important;opacity:1}\n:host(.is-light) :is(.modal,.drawer,.top-right,.toast,.lr-menu){background:#fff !important}\n"; const H=root.querySelector('mad-html'), B=root.querySelector('mad-body'); B.innerHTML="\n<div id=\"gate\" class=\"gate\" data-testid=\"gate\"><div class=\"g-boot\"><img src=\"https://ik.imagekit.io/treesh/IMG_5825.png\" alt=\"Loading\"></div></div>\n<button type=\"button\" class=\"ui-peek\" aria-label=\"Show menu\" data-testid=\"show-bars-btn\"></button>\n<div id=\"ambient\"></div><div class=\"glowfield\"></div><div class=\"grain\"></div>\n\n<div class=\"pv-banner\" id=\"pv-banner\" hidden data-testid=\"preview-banner\"><i data-lucide=\"eye\"></i><span>Previewing as <b id=\"pv-banner-name\" data-testid=\"preview-banner-name\"></b> · read-only</span><button type=\"button\" class=\"btn btn-sm\" id=\"pv-tour\" data-testid=\"preview-tour-btn\"><i data-lucide=\"map\"></i>Their tour</button><button type=\"button\" class=\"btn btn-sm btn-primary\" id=\"pv-exit\" data-testid=\"preview-exit-btn\"><i data-lucide=\"log-out\"></i>Exit</button></div>\n<aside class=\"side\" data-testid=\"sidebar\">\n  <a class=\"brand\" href=\"#\" data-mad-exit data-testid=\"brand-link\">\n    <img src=\"https://ik.imagekit.io/treesh/IMG_5825.png\" alt=\"Treesh\">\n    <span><b>TREESH M.A.D.</b><small>Manage &amp; Direct</small></span>\n  </a>\n  <button type=\"button\" class=\"mad-back press\" data-mad-exit data-testid=\"mad-back-btn\"><i data-lucide=\"arrow-left\"></i>Back to Treesh</button>\n  <nav class=\"tabs\" id=\"tabs\" data-testid=\"view-tabs\">\n    <span class=\"tab-ind\" id=\"tab-ind\"></span>\n    <button class=\"tab active\" data-view=\"home\" data-short=\"Home\" title=\"Home\" aria-label=\"Home\" data-testid=\"tab-home\"><i data-lucide=\"house\"></i>Home</button>\n    <button class=\"tab\" data-view=\"catalog\" data-short=\"Catalog\" title=\"Catalog\" aria-label=\"Catalog\" data-testid=\"tab-catalog\"><i data-lucide=\"library-big\"></i>Catalog <span class=\"count\" id=\"cat-count\" data-testid=\"catalog-count\">··</span></button>\n    <button class=\"tab\" data-view=\"artists\" data-short=\"Icons\" title=\"Icons\" aria-label=\"Icons\" data-testid=\"tab-artists\"><i data-lucide=\"users-round\"></i>Icons <span class=\"count\" id=\"art-count\" data-testid=\"artists-count\">··</span></button>\n    <button class=\"tab\" data-view=\"blog\" data-short=\"Blog\" title=\"Blog\" aria-label=\"Blog\" data-testid=\"tab-blog\"><i data-lucide=\"newspaper\"></i>Blog</button>\n    <button class=\"tab\" data-view=\"whatsnew\" data-short=\"Updates\" title=\"What’s New\" aria-label=\"What’s New\" data-testid=\"tab-whatsnew\"><i data-lucide=\"party-popper\"></i>What’s New</button>\n    <button class=\"tab\" data-view=\"moderation\" data-short=\"Mod\" title=\"Moderation\" aria-label=\"Moderation\" data-testid=\"tab-moderation\"><i data-lucide=\"gavel\"></i>Moderation</button>\n  </nav>\n  <div class=\"side-sep\"></div>\n  <button type=\"button\" class=\"side-new press\" id=\"side-new\" data-testid=\"sidebar-new-song-btn\"><span><i data-lucide=\"plus\"></i></span><em><b>Compose</b><small>Add or edit a song</small></em></button>\n  <p class=\"side-foot\">&copy; 2026 Treesh Woodz<br><span class=\"build-val\"></span></p>\n</aside>\n<header class=\"topbar\">\n  <button type=\"button\" class=\"icon-btn mad-exit\" data-mad-exit aria-label=\"Back to Treesh\" title=\"Back to Treesh\" data-testid=\"mad-exit-btn\"><i data-lucide=\"arrow-left\"></i></button>\n  <img class=\"top-logo\" src=\"https://ik.imagekit.io/treesh/IMG_5825.png\" alt=\"Treesh\" data-testid=\"top-logo\">\n  <div class=\"top-title\"><small id=\"top-kicker\" data-testid=\"top-kicker\">Catalog</small><b id=\"top-title\" data-testid=\"top-title\">Compose</b></div>\n  <button type=\"button\" class=\"icon-btn mob-menu\" id=\"open-menu\" aria-label=\"Menu\" aria-expanded=\"false\" data-nolbl data-testid=\"mobile-menu-btn\"><i data-lucide=\"menu\" class=\"mm-open\"></i><i data-lucide=\"x\" class=\"mm-close\"></i><span class=\"mm-count\" id=\"menu-count\" hidden data-testid=\"mobile-menu-count\">0</span></button>\n  <div class=\"top-right\" data-testid=\"top-actions\">\n    <button class=\"conn\" id=\"conn\" data-state=\"offline\" data-testid=\"connection-pill\"><span class=\"dot\"></span><span class=\"conn-text\" id=\"conn-text\">Connecting…</span></button>\n    <button class=\"icon-btn\" id=\"open-search\" title=\"Search everything (⌘K)\" aria-label=\"Search everything\" data-testid=\"open-global-search-btn\"><i data-lucide=\"search\"></i></button>\n    <button class=\"icon-btn drafts-btn\" id=\"open-drafts\" title=\"Drafts\" aria-label=\"Drafts\" data-testid=\"open-drafts-btn\"><i data-lucide=\"notebook-pen\"></i><span class=\"d-count\" id=\"drafts-count\" hidden data-testid=\"drafts-count\">0</span></button>\n    <button class=\"icon-btn drafts-btn\" id=\"open-prs\" title=\"Pull requests\" aria-label=\"Pull requests\" data-testid=\"open-prs-btn\"><i data-lucide=\"git-pull-request\"></i><span class=\"d-count pr-count\" id=\"prs-count\" hidden data-testid=\"prs-open-count\">0</span></button>\n    <button class=\"icon-btn drafts-btn\" id=\"open-review\" hidden title=\"Icon review\" aria-label=\"Icon review\" data-testid=\"open-review-btn\"><i data-lucide=\"inbox\"></i><span class=\"d-count rv-count\" id=\"review-count\" hidden data-testid=\"review-count\">0</span></button>\n    <button class=\"icon-btn\" id=\"open-settings\" title=\"Settings\" data-testid=\"open-settings-btn\"><i data-lucide=\"settings-2\"></i></button>\n  </div>\n</header>\n\n<div class=\"rv-alert\" id=\"rv-alert\" hidden role=\"status\" data-testid=\"review-alert\"><i data-lucide=\"bell-ring\"></i><span id=\"rv-alert-text\" data-testid=\"review-alert-text\"></span><button class=\"btn btn-sm btn-primary\" id=\"rv-alert-open\" data-testid=\"review-alert-open-btn\">Review</button><button class=\"icon-btn\" id=\"rv-alert-close\" title=\"Dismiss\" data-testid=\"review-alert-close-btn\"><i data-lucide=\"x\"></i></button></div>\n\n<main>\n  <section class=\"view\" id=\"view-home\" data-testid=\"home-view\"></section>\n  <section class=\"view\" id=\"view-moderation\" hidden data-testid=\"moderation-view\"></section>\n  <div class=\"sub-nav\" id=\"sub-music\" data-testid=\"music-subnav\"><div class=\"view-seg\"><button type=\"button\" data-go=\"compose\" class=\"on\" data-testid=\"tab-compose\"><i data-lucide=\"disc-3\"></i><span id=\"tab-compose-label\">Compose</span></button><button type=\"button\" data-go=\"catalog\" data-testid=\"subnav-songs\"><i data-lucide=\"library-big\"></i>Songs</button><button type=\"button\" data-go=\"projects\" data-testid=\"subnav-projects\"><i data-lucide=\"disc-album\"></i>Projects</button></div></div>\n  <div class=\"sub-nav\" id=\"sub-icons\" hidden data-testid=\"icons-subnav\"><div class=\"view-seg\"><button type=\"button\" data-go=\"artists\" data-testid=\"subnav-artists\"><i data-lucide=\"users-round\"></i>Artists</button><button type=\"button\" data-go=\"models\" data-testid=\"subnav-models\"><i data-lucide=\"camera\"></i>Models <span class=\"count\" id=\"mod-count\" data-testid=\"models-count\">··</span></button></div></div>\n  <!-- COMPOSE -->\n  <section class=\"view\" id=\"view-compose\" data-testid=\"compose-view\">\n    <div class=\"page-head\">\n      <div>\n        <div class=\"eyebrow-row\"><div class=\"eyebrow\" id=\"compose-eyebrow\">New release</div><span class=\"draft-pill\" id=\"draft-status\" hidden data-testid=\"draft-status\"><i data-lucide=\"save\"></i><span id=\"draft-text\" data-testid=\"draft-status-text\"></span></span></div>\n        <h1 id=\"compose-title\">Drop a song into the Woodz.</h1>\n        <p id=\"compose-sub\">Fill in the track, preview it live, then upload. It lands in the Treesh catalog as a pull request or goes straight live.</p>\n      </div>\n      <button class=\"btn\" id=\"open-bulk\" data-testid=\"open-bulk-import-btn\"><i data-lucide=\"files\"></i>Bulk import<span id=\"open-bulk-count\" data-testid=\"bulk-queue-count\"></span></button>\n    </div>\n\n    <div class=\"edit-banner\" id=\"edit-banner\" hidden data-testid=\"edit-banner\">\n      <img id=\"edit-cover\" alt=\"\">\n      <div class=\"t\"><small>Editing catalog song</small><b id=\"edit-name\"></b></div>\n      <button class=\"btn btn-sm\" id=\"cancel-edit\" data-testid=\"cancel-edit-btn\"><i data-lucide=\"x\"></i>Cancel edit</button>\n    </div>\n\n    <div class=\"compose-grid\">\n      <nav class=\"ed-tools soft-scroll\" id=\"ed-tools\" role=\"tablist\" aria-label=\"Editor tools\" data-testid=\"editor-tools\"></nav>\n      <form id=\"song-form\" novalidate autocomplete=\"off\" data-testid=\"song-form\">\n\n        <div class=\"card\" data-tool=\"media\">\n          <div class=\"card-head\"><span class=\"num\">01</span><h2>Media</h2><p>Drop files, or paste hosted links</p></div>\n          <div class=\"drops\">\n            <div class=\"field\" data-f=\"mp3\">\n              <div class=\"drop\" id=\"drop-audio\" tabindex=\"0\" data-testid=\"audio-dropzone\">\n                <div class=\"ico\"><i data-lucide=\"audio-lines\"></i></div>\n                <b>Drop the track</b>\n                <span class=\"sub\">MP3, WAV, M4A · reads title, artist &amp; artwork · drop several to bulk import</span>\n              </div>\n              <input type=\"file\" id=\"file-audio\" accept=\"audio/*,.mp3,.wav,.m4a,.aac,.flac,.ogg\" multiple hidden data-testid=\"audio-file-input\">\n            </div>\n            <div class=\"field\" data-f=\"cover\">\n              <div class=\"drop drop-cover\" id=\"drop-cover\" tabindex=\"0\" data-testid=\"cover-dropzone\">\n                <div class=\"ico\"><i data-lucide=\"image-plus\"></i></div>\n                <b>Cover art</b>\n                <span class=\"sub\">Square image, 1000px+</span>\n              </div>\n              <input type=\"file\" id=\"file-cover\" accept=\"image/*\" hidden data-testid=\"cover-file-input\">\n            </div>\n          </div>\n          <div class=\"grid2 url-row\">\n            <div class=\"field\" data-f=\"mp3\">\n              <label for=\"f-mp3\">Audio link <span class=\"req\">*</span></label>\n              <input class=\"input\" id=\"f-mp3\" placeholder=\"https://audio.jukehost.co.uk/…\" data-testid=\"input-mp3\">\n              <p class=\"err\" data-testid=\"error-mp3\"></p>\n              <div class=\"jh-row\" data-testid=\"jukehost-row\">\n                <button type=\"button\" class=\"btn btn-sm jh-btn\" id=\"jh-open\" data-testid=\"jukehost-open-btn\"><i data-lucide=\"external-link\"></i>Host on JukeHost</button>\n                <button type=\"button\" class=\"btn btn-sm\" id=\"jh-paste\" data-testid=\"jukehost-paste-btn\"><i data-lucide=\"clipboard-paste\"></i>Paste link</button>\n              </div>\n              <p class=\"hint jh-status\" id=\"mp3-check\" hidden data-testid=\"mp3-link-check\"></p>\n            </div>\n            <div class=\"field\" data-f=\"cover\">\n              <label for=\"f-cover\">Cover art link <span class=\"req\">*</span></label>\n              <input class=\"input\" id=\"f-cover\" placeholder=\"https://res.cloudinary.com/treesh/…\" data-testid=\"input-cover\">\n              <p class=\"err\" data-testid=\"error-cover\"></p>\n            </div>\n          </div>\n        </div>\n\n        <div class=\"card\" data-tool=\"track\">\n          <div class=\"card-head\"><span class=\"num\">02</span><h2>The Track</h2><p>What listeners see first</p></div>\n          <div class=\"grid2\">\n            <div class=\"field span2\" data-f=\"title\">\n              <label for=\"f-title\">Track title <span class=\"req\">*</span></label>\n              <input class=\"input\" id=\"f-title\" placeholder=\"Welcome to the Woodz\" data-testid=\"input-title\">\n              <p class=\"err\" data-testid=\"error-title\"></p>\n              <div class=\"dup\" id=\"dup-warn\" hidden data-testid=\"duplicate-warning\"><i data-lucide=\"copy\"></i><span></span></div>\n            </div>\n            <div class=\"field\" data-f=\"artist\">\n              <label for=\"f-artist\">Main artist <span class=\"req\">*</span></label>\n              <input class=\"input\" id=\"f-artist\" list=\"roster-list\" placeholder=\"Pick or type a name\" data-testid=\"input-artist\">\n              <datalist id=\"roster-list\"></datalist>\n              <p class=\"err\" data-testid=\"error-artist\"></p>\n            </div>\n            <div class=\"field\" data-f=\"featured\">\n              <label>Featuring</label>\n              <div class=\"chip-input\" id=\"feat-box\" data-testid=\"featured-chip-input\">\n                <span id=\"feat-chips\"></span>\n                <input id=\"f-feat\" list=\"roster-list\" placeholder=\"Add artist, press Enter\" data-testid=\"input-featured\">\n              </div>\n            </div>\n            <div class=\"field\" data-f=\"genre\">\n              <label for=\"f-genre\">Genre <span class=\"req\">*</span></label>\n              <input class=\"input\" id=\"f-genre\" list=\"genre-list\" placeholder=\"rap, R&amp;B, pop…\" data-testid=\"input-genre\">\n              <datalist id=\"genre-list\"></datalist>\n              <div class=\"suggest\" id=\"genre-sug\" data-testid=\"genre-suggestions\"></div>\n              <p class=\"err\" data-testid=\"error-genre\"></p>\n            </div>\n            <div class=\"field\" data-f=\"mood\">\n              <label for=\"f-mood\">Mood</label>\n              <input class=\"input\" id=\"f-mood\" placeholder=\"party, fun\" data-testid=\"input-mood\">\n              <div class=\"suggest\" id=\"mood-sug\" data-testid=\"mood-suggestions\"></div>\n            </div>\n            <div class=\"field\" data-f=\"date\">\n              <label for=\"f-date\">Release date <button type=\"button\" class=\"lbl-action\" id=\"date-today\" data-testid=\"date-today-btn\">Today</button></label>\n              <div class=\"with-btn\">\n                <input class=\"input\" id=\"f-date\" placeholder=\"May 10, 2025\" data-testid=\"input-date\">\n                <button type=\"button\" class=\"in-btn\" id=\"date-pick\" title=\"Pick a date\" data-testid=\"date-picker-btn\"><i data-lucide=\"calendar-days\"></i></button>\n                <input type=\"date\" class=\"sr-date\" id=\"f-date-native\" tabindex=\"-1\" aria-hidden=\"true\">\n              </div>\n            </div>\n            <div class=\"field\" data-f=\"album\">\n              <label for=\"f-album\">Album / project</label>\n              <input class=\"input\" id=\"f-album\" placeholder=\"LOVE: the ExPerience\" data-testid=\"input-album\">\n            </div>\n            <div class=\"field span2\" data-f=\"release\">\n              <label for=\"f-release\">Drops on <span style=\"text-transform:none;letter-spacing:0;font-weight:600;color:var(--dim)\">(upcoming songs only)</span> <button type=\"button\" class=\"lbl-action\" id=\"release-clear\" data-testid=\"release-clear-btn\">Clear</button></label>\n              <input type=\"datetime-local\" class=\"input\" id=\"f-release\" data-testid=\"input-release\">\n              <p class=\"hint\" id=\"release-hint\" data-testid=\"release-hint\">Set a drop time and the song gets a “Dropping soon” badge, with playback locked until then.</p>\n            </div>\n          </div>\n        </div>\n\n        <div class=\"card\" id=\"c-lyrics\" data-tool=\"lyrics\" data-testid=\"compose-lyrics-card\">\n          <div class=\"card-head\"><span class=\"num\">♪</span><h2>Lyrics</h2><p>Write the words, then tap along with the track to sync each line. They publish with the song.</p></div>\n          <div class=\"lyr-sum\" id=\"lyr-sum\" data-testid=\"lyrics-summary\"></div>\n          <button type=\"button\" class=\"btn btn-primary btn-big open-studio\" id=\"open-studio\" data-testid=\"open-lyric-studio-btn\"><i data-lucide=\"mic-vocal\"></i><span id=\"open-studio-label\">Write lyrics</span></button>\n        </div>\n        <div class=\"card\" data-tool=\"profiles\">\n          <div class=\"card-head\"><span class=\"num\">03</span><h2>Linked profiles</h2><p>Where this song shows on artist pages</p></div>\n          <div class=\"roster soft-scroll\" id=\"roster\" data-testid=\"roster-strip\"></div>\n          <p class=\"hint\" id=\"ids-hint\" data-testid=\"linked-ids-hint\">Main &amp; featured artists link automatically. Tap others to link them too (e.g. group members).</p>\n        </div>\n\n        <div class=\"card\" data-tool=\"credits\">\n          <div class=\"card-head\"><span class=\"num\">04</span><h2>Credits</h2><p>Give everyone their flowers</p></div>\n          <div class=\"grid2\">\n            <div class=\"field\">\n              <label for=\"f-written\">Written by <button type=\"button\" class=\"lbl-action\" id=\"fill-writers\" data-testid=\"fill-writers-btn\">Use artists</button></label>\n              <input class=\"input\" id=\"f-written\" placeholder=\"Who wrote it\" data-testid=\"input-written-by\">\n            </div>\n            <div class=\"field\">\n              <label for=\"f-producer\">Produced by</label>\n              <input class=\"input\" id=\"f-producer\" placeholder=\"Who made the beat\" data-testid=\"input-producer\">\n            </div>\n            <div class=\"field\">\n              <label for=\"f-mixer\">Mixed by</label>\n              <input class=\"input\" id=\"f-mixer\" placeholder=\"Who mixed it\" data-testid=\"input-mixer\">\n            </div>\n            <div class=\"field\">\n              <label for=\"f-videographer\">Videographer</label>\n              <input class=\"input\" id=\"f-videographer\" placeholder=\"Who shot the video\" data-testid=\"input-videographer\">\n            </div>\n          </div>\n        </div>\n\n        <div class=\"card\" data-tool=\"story\">\n          <div class=\"card-head\"><span class=\"num\">05</span><h2>Story &amp; badges</h2><p>Context that makes it hit</p></div>\n          <div class=\"grid2\">\n            <div class=\"field\">\n              <label for=\"f-video\">YouTube video</label>\n              <input class=\"input\" id=\"f-video\" placeholder=\"Paste a YouTube link or ID\" data-testid=\"input-video\">\n              <p class=\"hint\" id=\"video-hint\"></p>\n            </div>\n            <div class=\"field\">\n              <label for=\"f-label\">Shelf label</label>\n              <select class=\"select\" id=\"f-label\" data-testid=\"select-label\">\n                <option value=\"\">None</option>\n                <option value=\"fave\">Fave</option>\n                <option value=\"exclusive\">Exclusive</option>\n              </select>\n            </div>\n            <div class=\"field span2\">\n              <label for=\"f-bio\">Bio <span class=\"lbl-action\" id=\"bio-count\" style=\"cursor:default\">0</span></label>\n              <textarea class=\"textarea\" id=\"f-bio\" placeholder=\"What's the song about? Where did it come from?\" data-testid=\"input-bio\"></textarea>\n            </div>\n            <div class=\"span2 grid3\" id=\"toggles\">\n              <button type=\"button\" class=\"tog\" data-flag=\"explicit\" data-testid=\"toggle-explicit\"><span class=\"tico\"><i data-lucide=\"shield-alert\"></i></span><span><b>Explicit</b><small>Shows the E tag</small></span></button>\n              <button type=\"button\" class=\"tog\" data-flag=\"exclusive\" data-testid=\"toggle-exclusive\"><span class=\"tico\"><i data-lucide=\"gem\"></i></span><span><b>Exclusive</b><small>Only on Treesh</small></span></button>\n              <button type=\"button\" class=\"tog\" data-flag=\"treeshchoice\" data-testid=\"toggle-treeshchoice\"><span class=\"tico\"><i data-lucide=\"sparkles\"></i></span><span><b>Treesh Choice</b><small>Staff pick spotlight</small></span></button>\n            </div>\n          </div>\n        </div>\n      </form>\n\n      <aside class=\"preview-col\" data-testid=\"preview-column\">\n        <div class=\"pv-card\" data-testid=\"preview-card\">\n          <div class=\"pv-cover\">\n            <div class=\"pv-empty\"><i data-lucide=\"disc-3\"></i></div>\n            <img id=\"pv-img\" alt=\"\" data-testid=\"preview-cover\">\n            <button type=\"button\" class=\"pv-play\" id=\"pv-play\" disabled title=\"Preview audio\" data-nolbl data-testid=\"preview-play-btn\"><i data-lucide=\"play\"></i></button>\n          </div>\n          <div class=\"pv-bar\"><i id=\"pv-bar\"></i></div>\n          <div>\n            <div class=\"pv-info\">\n              <div class=\"badges\" id=\"pv-badges\" data-testid=\"preview-badges\"></div>\n              <h2 id=\"pv-title\" data-testid=\"preview-title\">Untitled</h2>\n              <h3 id=\"pv-artist\" data-testid=\"preview-artist\">Artist</h3>\n              <p class=\"pv-count\" id=\"pv-count\" hidden data-testid=\"preview-countdown\"><i data-lucide=\"timer\"></i><span id=\"pv-when\">Drops</span><b id=\"pv-left\"></b></p>\n            </div>\n          </div>\n          <dl class=\"pv-meta\">\n            <div><dt>Genre</dt><dd id=\"pv-genre\" data-testid=\"preview-genre\">—</dd></div>\n            <div><dt>Released</dt><dd id=\"pv-date\" data-testid=\"preview-date\">—</dd></div>\n            <div><dt>Length</dt><dd class=\"d\" id=\"pv-dur\" data-testid=\"preview-duration\">--:--</dd></div>\n            <div><dt>Profiles</dt><dd class=\"d\" id=\"pv-ids\" data-testid=\"preview-ids\">—</dd></div>\n          </dl>\n        </div>\n\n        <div class=\"panel panel-code\" id=\"code-panel\" data-testid=\"code-panel\">\n          <div class=\"panel-head\" id=\"code-toggle\" data-testid=\"code-panel-toggle\"><i data-lucide=\"code-xml\"></i><b>Catalog code</b><i class=\"chev\" data-lucide=\"chevron-down\"></i></div>\n          <pre class=\"code soft-scroll\" id=\"code\" data-testid=\"generated-code\"></pre>\n        </div>\n\n        <div class=\"btn-row m-actions\">\n          <button type=\"button\" class=\"btn btn-sm\" data-copy data-testid=\"mobile-copy-code-btn\"><i data-lucide=\"copy\"></i>Copy code</button>\n          <button type=\"button\" class=\"btn btn-sm\" data-reset data-testid=\"mobile-reset-form-btn\"><i data-lucide=\"rotate-ccw\"></i>Start over</button>\n        </div>\n\n        <div class=\"dock\" data-testid=\"publish-dock\">\n          <div class=\"dock-inner\">\n            <div class=\"seg mode-seg\" id=\"mode-seg\" data-mode=\"pr\" data-testid=\"publish-mode-toggle\">\n              <span class=\"ind\"></span>\n              <button type=\"button\" data-mode=\"pr\" class=\"on\" data-testid=\"mode-pr-btn\"><i data-lucide=\"git-pull-request\"></i><span class=\"t\">Review</span></button>\n              <button type=\"button\" data-mode=\"live\" data-testid=\"mode-live-btn\"><i data-lucide=\"zap\"></i><span class=\"t\">Go live</span></button>\n            </div>\n            <button type=\"button\" class=\"btn btn-primary btn-big\" id=\"publish\" data-testid=\"upload-to-catalog-btn\"><i data-lucide=\"upload-cloud\"></i><span id=\"publish-label\">Upload to catalog</span></button>\n          </div>\n          <p class=\"mode-note\" id=\"mode-note\" data-testid=\"mode-note\"></p>\n          <div class=\"btn-row\">\n            <button type=\"button\" class=\"btn btn-sm\" id=\"copy-code\" data-testid=\"copy-code-btn\"><i data-lucide=\"copy\"></i>Copy code</button>\n            <button type=\"button\" class=\"btn btn-sm\" id=\"reset-form\" data-testid=\"reset-form-btn\"><i data-lucide=\"rotate-ccw\"></i>Start over</button>\n          </div>\n        </div>\n      </aside>\n    </div>\n  </section>\n\n  <!-- CATALOG -->\n  <section class=\"view\" id=\"view-catalog\" hidden data-testid=\"catalog-view\">\n    <div class=\"page-head\">\n      <div>\n        <div class=\"eyebrow\">content/songs.html</div>\n        <h1>The Catalog</h1>\n        <p id=\"cat-sub\">Every song on Treesh. Play, edit or remove any track.</p>\n      </div>\n      <button class=\"btn\" id=\"new-song\" data-testid=\"catalog-new-song-btn\"><i data-lucide=\"plus\"></i>New song</button>\n    </div>\n    <div class=\"notice\" id=\"ro-notice\" hidden data-testid=\"readonly-notice\"><i data-lucide=\"lock\"></i><span id=\"ro-text\">Read-only view. Sign in from Settings to edit or delete songs.</span><button class=\"btn btn-sm\" id=\"ro-connect\" data-testid=\"readonly-connect-btn\">Sign in</button></div>\n    <div class=\"prs\" id=\"prs\" hidden data-testid=\"pending-prs\">\n      <div class=\"lbl-row\"><i data-lucide=\"git-pull-request\"></i>Waiting for review</div>\n      <div class=\"prs-list soft-scroll\" id=\"prs-list\"></div>\n    </div>\n    <div class=\"cat-tools\">\n      <label class=\"search\"><i data-lucide=\"search\"></i><input class=\"input\" id=\"cat-search\" placeholder=\"Search songs, artists, producers…\" data-testid=\"catalog-search-input\"></label>\n      <select class=\"select\" id=\"cat-artist\" data-testid=\"catalog-artist-filter\"><option value=\"\">All artists</option></select>\n      <select class=\"select\" id=\"cat-genre\" data-testid=\"catalog-genre-filter\"><option value=\"\">All genres</option></select>\n      <select class=\"select\" id=\"cat-sort\" data-testid=\"catalog-sort\"><option value=\"order\">Catalog order</option><option value=\"az\">Title A–Z</option><option value=\"artist\">Artist</option></select>\n      <button class=\"icon-btn\" id=\"cat-refresh\" title=\"Refresh from source\" data-testid=\"catalog-refresh-btn\"><i data-lucide=\"refresh-cw\"></i></button>\n      <button class=\"btn btn-sm\" id=\"cat-scan\" data-testid=\"catalog-scan-btn\"><i data-lucide=\"link-2\"></i>Check links</button>\n      <button class=\"btn btn-sm\" id=\"cat-reorder\" data-testid=\"catalog-reorder-btn\"><i data-lucide=\"arrow-down-up\"></i>Reorder</button>\n    </div>\n    <div class=\"ro-head\" id=\"ro-head\" hidden data-testid=\"reorder-help\"><i data-lucide=\"grip-vertical\"></i><span>Drag the handle (or use the arrows) to set the order. The top of this list is the top of Treesh.</span></div>\n    <div class=\"scan-panel\" id=\"scan-panel\" hidden data-testid=\"link-scan-panel\"></div>\n    <div class=\"cat-grid\" id=\"cat-grid\" data-testid=\"catalog-grid\"></div>\n    <ol class=\"cat-list\" id=\"cat-list\" hidden data-testid=\"reorder-list\"></ol>\n    <div class=\"reorder-bar\" id=\"reorder-bar\" hidden data-testid=\"reorder-bar\">\n      <span class=\"cnt\"><b id=\"ro-moved\" data-testid=\"reorder-moved-count\">0</b> moved</span>\n      <div class=\"seg mode-seg\" data-mode=\"pr\" data-testid=\"reorder-mode-toggle\"><span class=\"ind\"></span><button type=\"button\" data-mode=\"pr\" class=\"on\" title=\"Review (pull request)\" data-testid=\"reorder-mode-pr-btn\"><i data-lucide=\"git-pull-request\"></i><span class=\"t\">Review</span></button><button type=\"button\" data-mode=\"live\" title=\"Go live\" data-testid=\"reorder-mode-live-btn\"><i data-lucide=\"zap\"></i><span class=\"t\">Go live</span></button></div>\n      <button class=\"icon-btn\" id=\"ro-cancel\" title=\"Cancel\" data-testid=\"reorder-cancel-btn\"><i data-lucide=\"x\"></i></button>\n      <button class=\"btn btn-primary\" id=\"ro-save\" data-testid=\"reorder-save-btn\"><i data-lucide=\"check\"></i><span id=\"ro-save-label\">Save for review</span></button>\n    </div>\n  </section>\n\n  <!-- LYRICS -->\n  <section class=\"view\" id=\"view-lyrics\" hidden data-testid=\"lyrics-view\">\n    <div class=\"page-head\">\n      <div>\n        <div class=\"eyebrow\">content/lyrics.html</div>\n        <h1>Lyrics Studio</h1>\n        <p>Write the words, then tap along with the track to time-sync every line.</p>\n      </div>\n    </div>\n    <div class=\"lyr-grid\" id=\"lyr-grid\">\n      <aside class=\"lyr-side\">\n        <label class=\"search\"><i data-lucide=\"search\"></i><input class=\"input\" id=\"lyr-search\" placeholder=\"Find a song…\" data-testid=\"lyrics-search-input\"></label>\n        <div class=\"lyr-list soft-scroll\" id=\"lyr-list\" data-testid=\"lyrics-song-list\"></div>\n      </aside>\n    </div>\n  </section>\n\n  <!-- PROJECTS -->\n  <section class=\"view\" id=\"view-projects\" hidden data-testid=\"projects-view\">\n    <div class=\"page-head\">\n      <div>\n        <div class=\"eyebrow\">treesh.app/projects</div>\n        <h1>Projects</h1>\n        <p>Songs that share an album become a project. Publish each one as a playable page with cover, tracklist and release date.</p>\n      </div>\n    </div>\n    <div class=\"cat-tools view-search\" id=\"proj-tools\"><label class=\"search\"><i data-lucide=\"search\"></i><input class=\"input\" id=\"proj-search\" placeholder=\"Search projects or their songs…\" data-testid=\"projects-search-input\"></label></div>\n    <div class=\"art-grid\" id=\"proj-grid\" data-testid=\"projects-grid\"></div>\n    <div id=\"proj-editor\" hidden data-testid=\"project-editor\"></div>\n  </section>\n\n  <!-- ARTISTS -->\n  <section class=\"view\" id=\"view-artists\" hidden data-testid=\"artists-view\">\n    <div class=\"page-head\">\n      <div>\n        <div class=\"eyebrow\">content/icons.html</div>\n        <h1>The Roster</h1>\n        <p>Every artist with a profile on Treesh. Add someone new and they’re ready to tag on songs.</p>\n      </div>\n      <button class=\"btn btn-primary\" id=\"new-artist\" data-testid=\"new-artist-btn\"><i data-lucide=\"user-plus\"></i>New artist</button>\n    </div>\n    <div class=\"cat-tools view-search\"><label class=\"search\"><i data-lucide=\"search\"></i><input class=\"input\" id=\"art-search\" placeholder=\"Search artists by name, role, ID…\" data-testid=\"artists-search-input\"></label></div>\n    <div class=\"notice\" id=\"art-fix\" hidden data-testid=\"artists-fix-banners-notice\"><i data-lucide=\"crop\"></i><span id=\"art-fix-text\" data-testid=\"artists-fix-banners-text\"></span><button class=\"btn btn-sm\" id=\"art-fix-btn\" data-testid=\"artists-fix-banners-btn\">Fix all banners</button></div>\n    <div class=\"art-grid\" id=\"art-grid\" data-testid=\"artists-grid\"></div>\n  </section>\n\n  <!-- MODELS -->\n  <section class=\"view\" id=\"view-models\" hidden data-testid=\"models-view\">\n    <div class=\"page-head\">\n      <div>\n        <div class=\"eyebrow\">content/models.html</div>\n        <h1>The Board</h1>\n        <p>Scout-ready model profiles with measurements, sizes, look, experience and photos.</p>\n      </div>\n      <button class=\"btn btn-primary\" id=\"new-model\" data-testid=\"new-model-btn\"><i data-lucide=\"user-plus\"></i>New model</button>\n    </div>\n    <div class=\"notice\" id=\"mod-note\" hidden data-testid=\"models-file-missing\"><i data-lucide=\"file-plus\"></i><span>content/models.html doesn’t exist yet. It’s created automatically when you add the first model.</span></div>\n    <div class=\"cat-tools mod-tools\" data-testid=\"models-filters\"><label class=\"search\"><i data-lucide=\"search\"></i><input class=\"input\" id=\"mod-search\" placeholder=\"Search name, board, city, category…\" data-testid=\"models-search-input\"></label>\n      <select class=\"select\" id=\"mf-min\" data-testid=\"models-filter-height-min\"></select><select class=\"select\" id=\"mf-max\" data-testid=\"models-filter-height-max\"></select>\n      <select class=\"select\" id=\"mf-board\" data-testid=\"models-filter-board\"></select><select class=\"select\" id=\"mf-city\" data-testid=\"models-filter-city\"></select>\n      <select class=\"select\" id=\"mf-avail\" data-testid=\"models-filter-availability\"></select><select class=\"select\" id=\"mf-cat\" data-testid=\"models-filter-category\"></select>\n      <button class=\"btn btn-sm\" id=\"mf-clear\" hidden data-testid=\"models-filter-clear-btn\"><i data-lucide=\"x\"></i>Clear filters</button></div>\n    <p class=\"hint\" id=\"mf-count\" style=\"margin:-8px 0 18px\" data-testid=\"models-filter-count\"></p>\n    <div class=\"cat-grid\" id=\"mod-grid\" data-testid=\"models-grid\"></div>\n  </section>\n  <!-- BLOG -->\n  <section class=\"view\" id=\"view-blog\" hidden data-testid=\"blog-view\">\n    <div class=\"page-head\">\n      <div>\n        <div class=\"eyebrow\">content/blog.html · treesh.app/blog</div>\n        <h1>The Blog</h1>\n        <p>Write in markdown with a full toolbar, preview it in the Treesh blog style, then publish. Every “## Heading” becomes its own card with a Jump-to menu.</p>\n      </div>\n      <div style=\"display:flex;gap:10px;flex-wrap:wrap\"><button class=\"btn\" id=\"import-30\" data-testid=\"blog-import-starter-btn\"><i data-lucide=\"download\"></i>Bring in “Treesh 3.0”</button><button class=\"btn btn-primary\" id=\"new-post\" data-testid=\"new-post-btn\"><i data-lucide=\"pen-line\"></i>New post</button></div>\n    </div>\n    <div class=\"notice\" id=\"blog-note\" hidden data-testid=\"blog-file-missing\"><i data-lucide=\"file-plus\"></i><span>content/blog.html doesn’t exist yet. It’s created automatically when you publish the first post.</span></div>\n    <div class=\"cat-tools\"><label class=\"search\"><i data-lucide=\"search\"></i><input class=\"input\" id=\"blog-search\" placeholder=\"Search titles, tags, text…\" data-testid=\"blog-search-input\"></label><select class=\"select\" id=\"blog-cat\" data-testid=\"blog-category-filter\"></select></div>\n    <p class=\"hint\" id=\"blog-count\" style=\"margin:-8px 0 18px\" data-testid=\"blog-count\"></p>\n    <div class=\"cat-grid blog-grid\" id=\"blog-grid\" data-testid=\"blog-grid\"></div>\n  </section>\n  <section class=\"view\" id=\"view-whatsnew\" hidden data-testid=\"whatsnew-view\">\n    <div class=\"page-head\">\n      <div>\n        <div class=\"eyebrow\">content/whatsnew.json · treesh.app</div>\n        <h1>What’s New</h1>\n        <p>Edit the update popups each page shows, run the Home carousel, schedule news and choose what M.A.D. is allowed to change.</p>\n      </div>\n      <div style=\"display:flex;gap:10px;flex-wrap:wrap\"><button class=\"btn\" id=\"wn-history\" data-testid=\"wn-history-btn\"><i data-lucide=\"history\"></i>History</button><button class=\"btn\" id=\"wn-check\" data-testid=\"wn-site-check-btn\"><i data-lucide=\"stethoscope\"></i>Site check</button></div>\n    </div>\n    <div id=\"wn-body\" data-testid=\"wn-body\"></div>\n  </section>\n</main>\n\n<div id=\"drawer-root\"></div>\n<div id=\"modal-root\"></div>\n<div class=\"studio\" id=\"studio\" hidden data-testid=\"lyric-studio\"><div class=\"lyr-main\" id=\"lyr-main\" data-testid=\"lyrics-editor\"></div></div>\n<div class=\"toasts\" id=\"toasts\" data-testid=\"toast-container\"></div>\n\n<template id=\"tpl-post\">\n  <div class=\"scrim\" data-close></div>\n  <aside class=\"drawer wide\" data-testid=\"post-drawer\">\n    <div class=\"drawer-head\"><i data-lucide=\"pen-line\"></i><h2 id=\"p-head\">New post</h2><span class=\"rid-pill\" id=\"p-id\" title=\"Post address: treesh.app/blog?post=…\" data-testid=\"post-id\"></span><button class=\"icon-btn\" data-close data-testid=\"close-post-drawer-btn\"><i data-lucide=\"x\"></i></button></div>\n    <div class=\"drawer-body soft-scroll\">\n      <div class=\"grid2\">\n        <div class=\"field span2\"><label for=\"p-title\">Title <span class=\"req\">*</span></label><input class=\"input\" id=\"p-title\" placeholder=\"What’s the drop?\" data-testid=\"post-title-input\"></div>\n        <div class=\"field span2\"><label for=\"p-subtitle\">Subtitle</label><input class=\"input\" id=\"p-subtitle\" placeholder=\"One-liner that sells the piece\" data-testid=\"post-subtitle-input\"></div>\n        <div class=\"field\"><label for=\"p-author\">Author</label><input class=\"input\" id=\"p-author\" placeholder=\"Treesh Editorial\" data-testid=\"post-author-input\"></div>\n        <div class=\"field\"><label for=\"p-category\">Category</label><input class=\"input\" id=\"p-category\" list=\"p-cats\" data-testid=\"post-category-input\"><datalist id=\"p-cats\"></datalist></div>\n        <div class=\"field\"><label for=\"p-date\">Date &amp; time</label><input class=\"input\" id=\"p-date\" type=\"datetime-local\" data-testid=\"post-date-input\"></div>\n        <div class=\"field\"><label for=\"p-tags\">Tags</label><input class=\"input\" id=\"p-tags\" placeholder=\"3.0, update, music\" data-testid=\"post-tags-input\"></div>\n        <div class=\"field span2\"><label for=\"p-hero\">Hero image <button type=\"button\" class=\"lbl-action\" id=\"p-hero-up\" data-testid=\"post-hero-upload-btn\">Upload</button></label><input class=\"input\" id=\"p-hero\" placeholder=\"https://res.cloudinary.com/treesh/…\" data-testid=\"post-hero-input\"></div>\n      </div>\n      <div class=\"field\" style=\"margin-top:18px\">\n        <label>Post</label>\n        <div class=\"view-seg\" id=\"p-view\" data-v=\"split\" data-testid=\"post-view-toggle\"><button type=\"button\" data-v=\"write\" data-testid=\"post-view-write\">Write</button><button type=\"button\" data-v=\"split\" class=\"on\" data-testid=\"post-view-split\">Split</button><button type=\"button\" data-v=\"preview\" data-testid=\"post-view-preview\">Preview</button></div>\n        <div class=\"p-split\" id=\"p-split\" data-v=\"split\">\n          <div class=\"p-ed\"><div id=\"p-bar\"></div><textarea class=\"textarea p-md\" id=\"p-md\" spellcheck=\"true\" placeholder=\"Opening paragraph (becomes the intro card)…&#10;&#10;## First section {Badge}&#10;Write with **bold**, *italic*, ==highlight==, [links](https://treesh.app)…&#10;&#10;+++&#10;## Hidden behind “Read more”\" data-testid=\"post-markdown-input\"></textarea>\n            <div class=\"md-stats\" id=\"p-stats\" data-testid=\"post-stats\"></div>\n            <p class=\"md-help\"><code>## Title {Badge} {gold:NEW} {accent}</code> new card · <code>+++</code> read more · <code>&gt; [!tip]</code> callout · <code>[[Button]](url)</code> · <code>@youtube(url)</code> · <code>- [ ]</code> checklist · ⌘B ⌘I ⌘U ⌘K ⌘E</p></div>\n          <div class=\"p-pv\"><iframe class=\"p-frame\" id=\"p-frame\" title=\"Post preview\" sandbox=\"allow-same-origin\" data-testid=\"post-preview-frame\"></iframe></div>\n        </div>\n      </div>\n      <div class=\"panel\" id=\"p-code-panel\" style=\"margin-top:16px\" data-testid=\"post-code-panel\"><div class=\"panel-head\"><i data-lucide=\"code-xml\"></i><b>Post code</b><button type=\"button\" class=\"lbl-action\" id=\"p-copy2\" data-testid=\"post-copy-code-inline-btn\">Copy code</button><i data-lucide=\"chevron-down\" class=\"chev\"></i></div><pre class=\"code\" id=\"p-code\" data-testid=\"post-code\"></pre></div>\n    </div>\n    <div class=\"drawer-foot col\">\n      <div class=\"m-draft\" id=\"p-draft\" hidden data-testid=\"post-draft-status\"><i data-lucide=\"save\"></i><span id=\"p-draft-text\"></span><button type=\"button\" class=\"lbl-action\" id=\"p-draft-discard\" data-testid=\"post-draft-discard-btn\">Discard draft</button></div>\n      <div class=\"seg mode-seg\" data-mode=\"pr\" data-testid=\"post-mode-toggle\"><span class=\"ind\"></span><button type=\"button\" data-mode=\"pr\" class=\"on\" data-testid=\"post-mode-pr-btn\"><i data-lucide=\"git-pull-request\"></i><span class=\"t\">Review</span></button><button type=\"button\" data-mode=\"live\" data-testid=\"post-mode-live-btn\"><i data-lucide=\"zap\"></i><span class=\"t\">Go live</span></button></div>\n      <div class=\"btn-row\"><button class=\"btn\" id=\"p-copy\" data-testid=\"post-copy-code-btn\"><i data-lucide=\"copy\"></i>Copy code</button><button class=\"btn btn-primary\" id=\"p-save\" data-testid=\"post-publish-btn\"><i data-lucide=\"send\"></i><span id=\"p-save-label\">Publish post</span></button></div>\n    </div>\n  </aside>\n</template>\n\n<template id=\"tpl-prs\">\n  <div class=\"scrim\" data-close></div>\n  <aside class=\"drawer\" data-testid=\"prs-drawer\">\n    <div class=\"drawer-head\"><i data-lucide=\"git-pull-request\"></i><h2>Pull requests</h2><button class=\"icon-btn\" id=\"pr-refresh\" title=\"Refresh\" style=\"margin-left:auto\" data-testid=\"prs-refresh-btn\"><i data-lucide=\"refresh-cw\"></i></button><button class=\"icon-btn\" data-close style=\"margin-left:0\" data-testid=\"close-prs-btn\"><i data-lucide=\"x\"></i></button></div>\n    <div class=\"drawer-body soft-scroll\">\n      <p class=\"dr-note\"><i data-lucide=\"info\"></i>Last 50 pull requests opened by M.A.D. Tap one to open it on GitHub.</p>\n      <label class=\"search drawer-search\"><i data-lucide=\"search\"></i><input class=\"input\" id=\"pr-search\" placeholder=\"Search pull requests…\" data-testid=\"prs-search-input\"></label>\n      <div class=\"pr-filters\" id=\"pr-filters\" data-testid=\"prs-filters\"></div>\n      <div class=\"pr-rows\" id=\"pr-rows\" data-testid=\"prs-list\"></div>\n    </div>\n  </aside>\n</template>\n\n<template id=\"tpl-review\">\n  <div class=\"scrim\" data-close></div>\n  <aside class=\"drawer wide\" data-testid=\"review-drawer\">\n    <div class=\"drawer-head\"><i data-lucide=\"inbox\"></i><h2>Icon review</h2><button class=\"btn btn-sm\" id=\"rv-preview\" style=\"margin-left:auto\" data-testid=\"review-preview-btn\"><i data-lucide=\"eye\"></i>Preview as Icon</button><button class=\"icon-btn\" id=\"rv-refresh\" title=\"Refresh\" style=\"margin-left:0\" data-testid=\"review-refresh-btn\"><i data-lucide=\"refresh-cw\"></i></button><button class=\"icon-btn\" data-close style=\"margin-left:0\" data-testid=\"close-review-btn\"><i data-lucide=\"x\"></i></button></div>\n    <div class=\"drawer-body soft-scroll\">\n      <p class=\"dr-note\"><i data-lucide=\"shield-check\"></i>Nothing goes live until you approve it.</p>\n      <div class=\"rv-notify\" id=\"rv-notify\" data-testid=\"review-browser-alerts\"></div>\n      <div class=\"view-seg rv-seg\" id=\"rv-seg\" data-testid=\"review-tabs\"><button type=\"button\" data-v=\"apps\" data-testid=\"review-tab-apps\">New people<b id=\"rv-n-apps\">0</b></button><button type=\"button\" data-v=\"changes\" class=\"on\" data-testid=\"review-tab-changes\">Changes<b id=\"rv-n-changes\">0</b></button><button type=\"button\" data-v=\"access\" data-testid=\"review-tab-access\">Access<b id=\"rv-n-access\">0</b></button></div>\n      <div id=\"rv-body\" data-testid=\"review-body\"></div>\n    </div>\n  </aside>\n</template>\n\n<template id=\"tpl-drafts\">\n  <div class=\"scrim\" data-close></div>\n  <aside class=\"drawer\" data-testid=\"drafts-drawer\">\n    <div class=\"drawer-head\"><i data-lucide=\"notebook-pen\"></i><h2>Drafts</h2><span class=\"rid-pill\" id=\"dr-count\" title=\"Saved drafts\" data-testid=\"drafts-drawer-count\">0</span><button class=\"icon-btn\" data-close data-testid=\"close-drafts-btn\"><i data-lucide=\"x\"></i></button></div>\n    <div class=\"drawer-body soft-scroll\">\n      <p class=\"dr-note\"><i data-lucide=\"hard-drive\"></i>Unfinished songs, models and posts, saved automatically in this browser.</p>\n      <label class=\"search drawer-search\"><i data-lucide=\"search\"></i><input class=\"input\" id=\"dr-search\" placeholder=\"Search drafts…\" data-testid=\"drafts-search-input\"></label>\n      <div class=\"dr-list\" id=\"dr-list\" data-testid=\"drafts-list\"></div>\n    </div>\n    <div class=\"drawer-foot\">\n      <button class=\"btn btn-danger\" id=\"dr-clear-all\" data-testid=\"drafts-clear-all-btn\"><i data-lucide=\"trash-2\"></i>Clear all</button>\n    </div>\n  </aside>\n</template>\n\n<template id=\"tpl-settings\">\n  <div class=\"scrim\" data-close></div>\n  <aside class=\"drawer\" data-testid=\"settings-drawer\">\n    <div class=\"drawer-head\"><i data-lucide=\"settings-2\"></i><h2>Settings</h2><button class=\"icon-btn\" data-close data-testid=\"close-settings-btn\"><i data-lucide=\"x\"></i></button></div>\n    <div class=\"drawer-body soft-scroll\">\n      <div class=\"set-sec\">\n        <h3><i data-lucide=\"shield-check\"></i>Secure sign-in</h3>\n        <p>This device stays signed in for 30 days. Sign out if you share it.</p>\n        <div class=\"checks\" id=\"s-auth\" data-testid=\"settings-auth-status\"></div>\n        <div id=\"s-signin-box\" class=\"auth-box\">\n          <button type=\"button\" class=\"btn btn-sm gh-btn\" id=\"s-github\" data-testid=\"settings-github-signin-btn\"><i data-lucide=\"github\"></i>Continue with GitHub</button>\n          <small class=\"hint\" id=\"s-github-hint\" hidden style=\"display:block;margin-top:8px\" data-testid=\"settings-github-setup-hint\">GitHub sign-in isn’t set up on the server yet. Add GITHUB_OAUTH_CLIENT_ID and GITHUB_OAUTH_CLIENT_SECRET in Netlify, then redeploy.</small>\n          <div class=\"or-line\">Treesh Icons</div>\n          <button type=\"button\" class=\"btn btn-sm icon-signin-btn\" id=\"s-treesh\" data-testid=\"settings-treesh-signin-btn\"><i data-lucide=\"badge-check\"></i>Sign in with my Treesh account</button>\n          <small class=\"hint\" style=\"display:block;margin-top:8px\" data-testid=\"settings-treesh-hint\">For verified Icons. Edit your own profile, songs and lyrics. Every change goes to admin review first.</small>\n          <div class=\"or-line\">or use your passcode</div>\n          <div class=\"field\">\n            <label for=\"s-pass\">Passcode</label>\n            <div class=\"with-btn\"><input class=\"input\" id=\"s-pass\" type=\"password\" placeholder=\"Your M.A.D. passcode\" autocomplete=\"current-password\" autocapitalize=\"off\" autocorrect=\"off\" spellcheck=\"false\" data-testid=\"settings-passcode-input\"><button type=\"button\" class=\"in-btn\" id=\"s-eye\" title=\"Show / hide\" data-testid=\"settings-passcode-toggle\"><i data-lucide=\"eye\"></i></button></div>\n          </div>\n          <button type=\"button\" class=\"btn btn-primary btn-sm\" id=\"s-signin\" data-testid=\"settings-signin-btn\"><i data-lucide=\"log-in\"></i>Sign in</button>\n        </div>\n        <button type=\"button\" class=\"btn btn-sm auth-box icon-only\" id=\"s-tour\" data-testid=\"settings-replay-tour-btn\"><i data-lucide=\"map\"></i>Replay the welcome tour</button>\n        <button type=\"button\" class=\"btn btn-sm auth-box\" id=\"s-signout\" hidden data-testid=\"settings-signout-btn\"><i data-lucide=\"log-out\"></i>Sign out on this device</button>\n        <div class=\"act-box\" id=\"s-activity\" hidden data-testid=\"signin-activity\">\n          <div class=\"act-head\"><i data-lucide=\"shield-ellipsis\"></i><b>Sign-in activity</b><button type=\"button\" class=\"lbl-action\" id=\"s-act-refresh\" data-testid=\"signin-activity-refresh-btn\">Refresh</button></div>\n          <div id=\"s-act-sum\" data-testid=\"signin-activity-summary\"></div>\n          <ul class=\"act-list\" id=\"s-act-list\" data-testid=\"signin-activity-list\"></ul>\n          <button type=\"button\" class=\"lbl-action\" id=\"s-act-more\" hidden style=\"margin:10px 0 0\" data-testid=\"signin-activity-more-btn\">Show all</button>\n        </div>\n        <div class=\"act-box\" id=\"s-email\" hidden data-testid=\"settings-email-alerts\">\n          <div class=\"act-head\"><i data-lucide=\"mail\"></i><b>Email alerts</b></div>\n          <p class=\"hint\" id=\"s-email-status\" style=\"margin:0 0 12px\" data-testid=\"settings-email-status\"></p>\n          <button type=\"button\" class=\"btn btn-sm\" id=\"s-email-test\" data-testid=\"settings-email-test-btn\"><i data-lucide=\"send\"></i>Send test email</button>\n          <button type=\"button\" class=\"btn btn-sm\" id=\"s-preview\" data-testid=\"settings-preview-icon-btn\"><i data-lucide=\"eye\"></i>Preview as Icon</button>\n          <p class=\"hint\" id=\"s-email-from\" style=\"margin:10px 0 0\" data-testid=\"settings-email-from\"></p>\n        </div>\n        <div class=\"act-box\" id=\"s-server\" hidden data-testid=\"settings-server-status\"></div>\n      </div>\n      <div class=\"set-sec admin-only\" data-testid=\"settings-repo-section\">\n        <h3><i data-lucide=\"github\"></i>Repository</h3>\n        <p>Locked to <b id=\"s-repo-name\" data-testid=\"settings-repo-name\">TreeshWoodz/Treesh</b> by the server. Branch and file paths can be changed here.</p>\n        <div class=\"grid2\">\n          <div class=\"field\"><label for=\"s-branch\">Branch</label><input class=\"input\" id=\"s-branch\" data-testid=\"settings-branch-input\"></div>\n          <div class=\"field\"><label for=\"s-songs\">Catalog file</label><input class=\"input\" id=\"s-songs\" data-testid=\"settings-songs-path-input\"></div>\n          <div class=\"field\"><label for=\"s-lyrics\">Lyrics file</label><input class=\"input\" id=\"s-lyrics\" data-testid=\"settings-lyrics-path-input\"></div>\n          <div class=\"field\"><label for=\"s-projects\">Project pages folder</label><input class=\"input\" id=\"s-projects\" data-testid=\"settings-projects-dir-input\"></div>\n          <div class=\"field\"><label for=\"s-models\">Models file</label><input class=\"input\" id=\"s-models\" data-testid=\"settings-models-path-input\"></div>\n          <div class=\"field\"><label for=\"s-blog\">Blog file</label><input class=\"input\" id=\"s-blog\" data-testid=\"settings-blog-path-input\"></div>\n          <div class=\"field\"><label for=\"s-comp\">Comp card folder</label><input class=\"input\" id=\"s-comp\" data-testid=\"settings-comp-dir-input\"></div>\n          <div class=\"field span2\"><label for=\"s-icons\">Artists file</label><input class=\"input\" id=\"s-icons\" data-testid=\"settings-icons-path-input\"></div>\n        </div>\n        <button type=\"button\" class=\"btn btn-sm\" id=\"s-test\" data-testid=\"settings-test-connection-btn\"><i data-lucide=\"plug-zap\"></i>Test connection</button>\n        <div class=\"checks\" id=\"s-checks\" data-testid=\"settings-connection-results\"></div>\n      </div>\n      <div class=\"set-sec admin-only\" data-testid=\"settings-links-section\">\n        <h3><i data-lucide=\"link-2\"></i>treesh.app media links</h3>\n        <p>Uploads get links like <code>treesh.app/content/images/…</code> and <code>treesh.app/content/track/…</code>. Netlify forwards them to ImageKit, Cloudinary or JukeHost. Paste this block near the top of <b>netlify.toml</b> in the site repo, above any catch-all <code>/*</code> rule, then deploy.</p>\n        <p class=\"vanity-status\" id=\"s-vanity\" data-testid=\"settings-links-status\"></p>\n        <pre class=\"code soft-scroll vanity-toml\" id=\"s-vanity-toml\" data-testid=\"settings-links-toml\"></pre>\n        <div class=\"btn-row\"><button type=\"button\" class=\"btn btn-sm\" id=\"s-vanity-copy\" data-testid=\"settings-links-copy-btn\"><i data-lucide=\"copy\"></i>Copy block</button><button type=\"button\" class=\"btn btn-sm\" id=\"s-vanity-recheck\" data-testid=\"settings-links-recheck-btn\"><i data-lucide=\"refresh-cw\"></i>Check again</button><button type=\"button\" class=\"btn btn-sm btn-primary\" id=\"s-vanity-all\" data-testid=\"settings-convert-links-btn\"><i data-lucide=\"wand-sparkles\"></i>Convert all links</button></div>\n      </div>\n      <div class=\"set-sec admin-only\" data-testid=\"settings-cloudinary-section\">\n        <h3><i data-lucide=\"cloud-upload\"></i>Cloudinary uploads</h3>\n        <p>Optional. Add an <b>unsigned upload preset</b> (Cloudinary → Settings → Upload → Upload presets) and dropped files upload automatically. Leave it empty to paste links instead.</p>\n        <div class=\"grid2\">\n          <div class=\"field\"><label for=\"s-cloud\">Cloud name</label><input class=\"input\" id=\"s-cloud\" placeholder=\"treesh\" data-testid=\"settings-cloud-name-input\"></div>\n          <div class=\"field\"><label for=\"s-preset\">Upload preset</label><input class=\"input\" id=\"s-preset\" placeholder=\"songcoder_unsigned\" data-testid=\"settings-preset-input\"></div>\n          <div class=\"field span2\"><label for=\"s-folder\">Folder</label><input class=\"input\" id=\"s-folder\" placeholder=\"treesh/music\" data-testid=\"settings-folder-input\"></div>\n        </div>\n      </div>\n      <p class=\"build-stamp\" data-testid=\"settings-build-stamp\"><i data-lucide=\"git-commit-horizontal\"></i>Build <span class=\"build-val\"></span><button type=\"button\" class=\"lbl-action\" id=\"s-whatsnew\" data-testid=\"settings-whats-new-btn\">What’s new</button></p>\n    </div>\n    <div class=\"drawer-foot\">\n      <button class=\"btn\" data-close data-testid=\"settings-cancel-btn\">Cancel</button>\n      <button class=\"btn btn-primary\" id=\"s-save\" data-testid=\"settings-save-btn\"><i data-lucide=\"check\"></i>Save</button>\n    </div>\n  </aside>\n</template>\n\n<template id=\"tpl-artist\">\n  <div class=\"scrim\" data-close></div>\n  <aside class=\"drawer\" data-testid=\"artist-drawer\">\n    <div class=\"drawer-head\"><i data-lucide=\"user-plus\"></i><h2>New artist</h2><span class=\"rid-pill\" id=\"a-id\" title=\"Next available ID\" data-testid=\"artist-next-id\"></span><button class=\"icon-btn\" data-close data-testid=\"close-artist-drawer-btn\"><i data-lucide=\"x\"></i></button></div>\n    <div class=\"drawer-body soft-scroll\">\n      <div id=\"a-pp\"></div>\n      <div class=\"a-hero\" id=\"a-hero\" data-testid=\"artist-preview\"><div class=\"ph\" id=\"a-ph\"></div><div class=\"nm\"><b id=\"a-pv-name\" data-testid=\"artist-preview-name\">New artist</b><small id=\"a-pv-sub\">Music Artist</small></div></div>\n      <div class=\"mini-drops\">\n        <div class=\"field\" data-af=\"photo\"><span class=\"lbl\">Profile photo <span class=\"req\">*</span></span>\n          <div class=\"drop mini\" id=\"a-drop-photo\" tabindex=\"0\" data-testid=\"artist-photo-dropzone\"><div class=\"ico\"><i data-lucide=\"user-round\"></i></div><b>Drop photo</b><div class=\"mini-status\"></div></div>\n          <input type=\"file\" id=\"a-file-photo\" accept=\"image/*\" hidden data-testid=\"artist-photo-file-input\"></div>\n        <div class=\"field\" data-af=\"bg\"><span class=\"lbl\">Background</span>\n          <div class=\"drop mini\" id=\"a-drop-bg\" tabindex=\"0\" data-testid=\"artist-bg-dropzone\"><div class=\"ico\"><i data-lucide=\"image\"></i></div><b>Drop banner</b><div class=\"mini-status\"></div></div>\n          <input type=\"file\" id=\"a-file-bg\" accept=\"image/*\" hidden data-testid=\"artist-bg-file-input\"></div>\n      </div>\n      <div class=\"field\" data-af=\"name\" style=\"margin-bottom:14px\"><label for=\"a-name\">Artist name <span class=\"req\">*</span></label><input class=\"input\" id=\"a-name\" placeholder=\"Stage name\" data-testid=\"artist-name-input\"><p class=\"err\" data-testid=\"artist-error-name\"></p></div>\n      <div class=\"grid2\">\n        <div class=\"field\"><label for=\"a-role\">Role</label><input class=\"input\" id=\"a-role\" list=\"role-list\" placeholder=\"Music Artist\" data-testid=\"artist-role-input\"><datalist id=\"role-list\"><option value=\"Music Artist\"><option value=\"Rapper\"><option value=\"Singer\"><option value=\"Producer\"><option value=\"Songwriter\"><option value=\"DJ\"></datalist></div>\n        <div class=\"field\"><label for=\"a-location\">Location</label><input class=\"input\" id=\"a-location\" placeholder=\"Atlanta, GA\" data-testid=\"artist-location-input\"></div>\n        <div class=\"field\"><label for=\"a-state\">Home state</label><input class=\"input\" id=\"a-state\" list=\"us-states\" placeholder=\"Pick a state or type another place\" data-testid=\"artist-state-input\"></div>\n        <div class=\"field\"><label for=\"a-birthday\">Birthday</label><input class=\"input\" type=\"date\" id=\"a-birthday\" data-testid=\"artist-birthday-input\"></div>\n      </div>\n      <div class=\"field\" data-af=\"photo\" style=\"margin-bottom:14px\"><label for=\"a-photo\">Photo link <span class=\"req\">*</span></label><input class=\"input\" id=\"a-photo\" placeholder=\"https://ik.imagekit.io/treesh/…\" data-testid=\"artist-photo-input\"><p class=\"err\" data-testid=\"artist-error-photo\"></p></div>\n      <div class=\"field\" data-af=\"bg\" style=\"margin-bottom:14px\"><label for=\"a-bg\">Background link <span style=\"text-transform:none;letter-spacing:0;font-weight:600;color:var(--dim)\">(defaults to photo)</span></label><input class=\"input\" id=\"a-bg\" placeholder=\"https://…\" data-testid=\"artist-bg-input\"><p class=\"err\" data-testid=\"artist-error-bg\"></p></div>\n      <div class=\"field\" style=\"margin-bottom:14px\"><label for=\"a-bgpos\">Desktop banner position</label><input class=\"input\" id=\"a-bgpos\" value=\"center center\" data-testid=\"artist-bgpos-input\">\n        <div class=\"suggest\"><button type=\"button\" class=\"sug\" data-bgpos=\"center center\">center</button><button type=\"button\" class=\"sug\" data-bgpos=\"center top\">top</button><button type=\"button\" class=\"sug\" data-bgpos=\"center 25%\">upper</button><button type=\"button\" class=\"sug\" data-bgpos=\"center 75%\">lower</button><button type=\"button\" class=\"sug\" data-bgpos=\"center bottom\">bottom</button></div></div>\n      <div class=\"field\" style=\"margin-bottom:14px\"><label for=\"a-bgpos-m\">Mobile banner position <span style=\"text-transform:none;letter-spacing:0;font-weight:600;color:var(--dim)\">(defaults to desktop)</span></label><input class=\"input\" id=\"a-bgpos-m\" placeholder=\"center top\" data-testid=\"artist-bgpos-mobile-input\"></div>\n      <div class=\"field\" style=\"margin-bottom:14px\"><label for=\"a-bio\">Bio <span class=\"lbl-action\" id=\"a-bio-count\" style=\"cursor:default\">0 chars</span></label><textarea class=\"textarea\" id=\"a-bio\" placeholder=\"Where they’re from, their sound, what they’re about…\" data-testid=\"artist-bio-input\"></textarea></div>\n      <div class=\"field\"><label for=\"a-cashapp\">Cash App</label><div class=\"with-btn\"><input class=\"input\" id=\"a-cashapp\" placeholder=\"$cashtag\" data-testid=\"artist-cashapp-input\"></div></div>\n      <div class=\"panel lyr-code-panel\" id=\"a-code-panel\" data-testid=\"artist-code-panel\"><div class=\"panel-head\" id=\"a-code-toggle\" data-testid=\"artist-code-toggle\"><i data-lucide=\"code-xml\"></i><b>Artist code</b><button type=\"button\" class=\"btn btn-sm\" id=\"a-copy\" style=\"margin-left:auto\" data-testid=\"artist-copy-code-btn\"><i data-lucide=\"copy\"></i>Copy code</button><i class=\"chev\" data-lucide=\"chevron-down\"></i></div><pre class=\"code soft-scroll\" id=\"a-code\" data-testid=\"artist-generated-code\"></pre></div>\n    </div>\n    <div class=\"drawer-foot col\">\n      <div class=\"seg mode-seg\" data-mode=\"pr\" data-testid=\"artist-mode-toggle\"><span class=\"ind\"></span><button type=\"button\" data-mode=\"pr\" class=\"on\" data-testid=\"artist-mode-pr-btn\"><i data-lucide=\"git-pull-request\"></i><span class=\"t\">Review</span></button><button type=\"button\" data-mode=\"live\" data-testid=\"artist-mode-live-btn\"><i data-lucide=\"zap\"></i><span class=\"t\">Go live</span></button></div>\n      <button class=\"btn btn-primary btn-big\" id=\"a-save\" data-testid=\"artist-save-btn\"><i data-lucide=\"user-plus\"></i><span id=\"a-save-label\">Add to roster</span></button>\n    </div>\n  </aside>\n</template>\n\n<template id=\"tpl-model\">\n  <div class=\"scrim\" data-close></div>\n  <aside class=\"drawer wide\" data-testid=\"model-drawer\">\n    <div class=\"drawer-head\"><i data-lucide=\"camera\"></i><h2>New model</h2><span class=\"rid-pill\" id=\"m-id\" data-testid=\"model-next-id\"></span><button class=\"icon-btn\" data-close data-testid=\"close-model-drawer-btn\"><i data-lucide=\"x\"></i></button></div>\n    <div class=\"drawer-body soft-scroll\">\n      <div id=\"m-pp\"></div>\n      <div class=\"m-hero\"><div class=\"m-pv\" id=\"m-pv\" data-testid=\"model-preview-photo\"></div><div><b id=\"m-pv-name\" data-testid=\"model-preview-name\">New model</b><small id=\"m-pv-sub\" data-testid=\"model-preview-stats\"></small></div></div>\n      <div class=\"set-sec m-sec\"><h3><i data-lucide=\"images\"></i>Photos<small id=\"m-ph-count\" data-testid=\"model-photo-count\">0 photos</small></h3>\n        <div class=\"m-photo-tools\">\n          <div class=\"drop q-drop\" id=\"m-drop\" tabindex=\"0\" data-testid=\"model-photo-dropzone\"><div class=\"ico\"><i data-lucide=\"image-plus\"></i></div><b>Upload photos</b><span class=\"sub\">Drop or choose several images</span></div>\n          <input type=\"file\" id=\"m-file\" accept=\"image/*\" multiple hidden data-testid=\"model-photo-file-input\">\n          <div class=\"m-link-col\">\n            <div class=\"field\"><label for=\"m-kind\">Add new photos as</label><select class=\"select\" id=\"m-kind\" data-testid=\"model-photo-kind-select\"><option value=\"portfolio\">Portfolio shot</option><option value=\"digital\">Digital / polaroid</option></select></div>\n            <div class=\"with-btn\"><input class=\"input\" id=\"m-link\" placeholder=\"Paste an image link\" data-testid=\"model-photo-link-input\"><button type=\"button\" class=\"in-btn\" id=\"m-add-link\" title=\"Add link\" data-testid=\"model-photo-add-link-btn\"><i data-lucide=\"plus\"></i></button></div>\n          </div>\n        </div>\n        <details class=\"m-import\"><summary data-testid=\"model-import-toggle\">Import a batch of links</summary><textarea class=\"textarea\" id=\"m-import-text\" placeholder=\"Paste a list of image URLs, or HTML from a portfolio page with img tags\" data-testid=\"model-import-textarea\"></textarea><button type=\"button\" class=\"btn btn-sm\" id=\"m-import\" data-testid=\"model-import-btn\"><i data-lucide=\"download\"></i>Import photos</button></details>\n        <div class=\"m-photos\" id=\"m-photos\" data-testid=\"model-photos-grid\"></div>\n      </div>\n      <div id=\"m-sections\"></div>\n      <div class=\"panel lyr-code-panel\" id=\"m-code-panel\" data-testid=\"model-code-panel\"><div class=\"panel-head\" id=\"m-code-toggle\" data-testid=\"model-code-toggle\"><i data-lucide=\"code-xml\"></i><b>Model code</b><button type=\"button\" class=\"btn btn-sm\" id=\"m-copy\" style=\"margin-left:auto\" data-testid=\"model-copy-code-btn\"><i data-lucide=\"copy\"></i>Copy code</button><i class=\"chev\" data-lucide=\"chevron-down\"></i></div><pre class=\"code soft-scroll\" id=\"m-code\" data-testid=\"model-generated-code\"></pre></div>\n    </div>\n    <div class=\"drawer-foot col\">\n      <div class=\"m-draft\" id=\"m-draft\" hidden data-testid=\"model-draft-status\"><i data-lucide=\"save\"></i><span id=\"m-draft-text\" data-testid=\"model-draft-text\"></span><button type=\"button\" class=\"lbl-action\" id=\"m-draft-discard\" data-testid=\"model-draft-discard-btn\">Discard draft</button></div>\n      <div class=\"seg mode-seg\" data-mode=\"pr\" data-testid=\"model-mode-toggle\"><span class=\"ind\"></span><button type=\"button\" data-mode=\"pr\" class=\"on\" data-testid=\"model-mode-pr-btn\"><i data-lucide=\"git-pull-request\"></i><span class=\"t\">Review</span></button><button type=\"button\" data-mode=\"live\" data-testid=\"model-mode-live-btn\"><i data-lucide=\"zap\"></i><span class=\"t\">Go live</span></button></div>\n      <button class=\"btn btn-primary btn-big\" id=\"m-save\" data-testid=\"model-save-btn\"><i data-lucide=\"user-plus\"></i><span id=\"m-save-label\">Add to board</span></button>\n    </div>\n  </aside>\n</template>\n\n<template id=\"tpl-bulk\">\n  <div class=\"scrim\" data-close></div>\n  <aside class=\"drawer wide\" data-testid=\"bulk-drawer\">\n    <div class=\"drawer-head\"><i data-lucide=\"files\"></i><h2>Bulk import</h2><span class=\"rid-pill\" id=\"q-count\" title=\"Songs in queue\" data-testid=\"queue-count\">0</span><button class=\"icon-btn\" data-close data-testid=\"close-bulk-btn\"><i data-lucide=\"x\"></i></button></div>\n    <div class=\"drawer-body soft-scroll\">\n      <div class=\"drop q-drop\" id=\"q-drop\" tabindex=\"0\" data-testid=\"bulk-dropzone\"><div class=\"ico\"><i data-lucide=\"audio-lines\"></i></div><b>Drop several tracks</b><span class=\"sub\">Title, artist, album, genre &amp; artwork are read from each file</span></div>\n      <input type=\"file\" id=\"q-file\" accept=\"audio/*,.mp3,.wav,.m4a,.aac,.flac,.ogg\" multiple hidden data-testid=\"bulk-file-input\">\n      <p class=\"hint warn\" id=\"q-cloud-hint\" data-testid=\"bulk-cloud-hint\">Cloudinary isn’t set up, so paste a hosted audio and cover link for each song (or add an upload preset in Settings).</p>\n      <div class=\"q-shared\"><span class=\"lbl\">Apply to all</span><div class=\"q-fields\"><input class=\"input sm\" id=\"q-s-artist\" list=\"roster-list\" placeholder=\"Main artist\" data-testid=\"bulk-shared-artist\"><input class=\"input sm\" id=\"q-s-genre\" list=\"genre-list\" placeholder=\"Genre\" data-testid=\"bulk-shared-genre\"><input class=\"input sm\" id=\"q-s-album\" placeholder=\"Album / project\" data-testid=\"bulk-shared-album\"><input class=\"input sm\" id=\"q-s-date\" placeholder=\"Release date\" data-testid=\"bulk-shared-date\"><input class=\"input sm\" id=\"q-s-written\" placeholder=\"Written by\" data-testid=\"bulk-shared-written-by\"><input class=\"input sm\" id=\"q-s-producer\" placeholder=\"Produced by\" data-testid=\"bulk-shared-producer\"><input class=\"input sm\" id=\"q-s-mixer\" placeholder=\"Mixed by\" data-testid=\"bulk-shared-mixer\"></div><button type=\"button\" class=\"btn btn-sm\" id=\"q-apply\" data-testid=\"bulk-apply-all-btn\"><i data-lucide=\"copy-check\"></i>Apply to all</button></div>\n      <ol class=\"q-list\" id=\"q-list\" data-testid=\"queue-list\"></ol>\n    </div>\n    <div class=\"drawer-foot col\">\n      <p class=\"hint\" id=\"q-summary\" style=\"text-align:center\" data-testid=\"queue-summary\"></p>\n      <div class=\"seg mode-seg\" data-mode=\"pr\" data-testid=\"bulk-mode-toggle\"><span class=\"ind\"></span><button type=\"button\" data-mode=\"pr\" class=\"on\" data-testid=\"bulk-mode-pr-btn\"><i data-lucide=\"git-pull-request\"></i><span class=\"t\">Review</span></button><button type=\"button\" data-mode=\"live\" data-testid=\"bulk-mode-live-btn\"><i data-lucide=\"zap\"></i><span class=\"t\">Go live</span></button></div>\n      <button class=\"btn btn-primary btn-big\" id=\"q-upload\" disabled data-testid=\"bulk-upload-btn\"><i data-lucide=\"upload-cloud\"></i><span id=\"q-upload-label\">Upload songs</span></button>\n    </div>\n  </aside>\n</template>\n\n\n<datalist id=\"us-states\"><option value=\"Alabama\"><option value=\"Alaska\"><option value=\"Arizona\"><option value=\"Arkansas\"><option value=\"California\"><option value=\"Colorado\"><option value=\"Connecticut\"><option value=\"Delaware\"><option value=\"Florida\"><option value=\"Georgia\"><option value=\"Hawaii\"><option value=\"Idaho\"><option value=\"Illinois\"><option value=\"Indiana\"><option value=\"Iowa\"><option value=\"Kansas\"><option value=\"Kentucky\"><option value=\"Louisiana\"><option value=\"Maine\"><option value=\"Maryland\"><option value=\"Massachusetts\"><option value=\"Michigan\"><option value=\"Minnesota\"><option value=\"Mississippi\"><option value=\"Missouri\"><option value=\"Montana\"><option value=\"Nebraska\"><option value=\"Nevada\"><option value=\"New Hampshire\"><option value=\"New Jersey\"><option value=\"New Mexico\"><option value=\"New York\"><option value=\"North Carolina\"><option value=\"North Dakota\"><option value=\"Ohio\"><option value=\"Oklahoma\"><option value=\"Oregon\"><option value=\"Pennsylvania\"><option value=\"Rhode Island\"><option value=\"South Carolina\"><option value=\"South Dakota\"><option value=\"Tennessee\"><option value=\"Texas\"><option value=\"Utah\"><option value=\"Vermont\"><option value=\"Virginia\"><option value=\"Washington\"><option value=\"West Virginia\"><option value=\"Wisconsin\"><option value=\"Wyoming\"><option value=\"Washington, D.C.\"><option value=\"Puerto Rico\"><option value=\"Outside the US\"></datalist>\n";
  const tag=(src,has)=>has()?Promise.resolve():new Promise(r=>{ const s=doc.createElement('script'); s.src=src; s.onload=s.onerror=()=>r(); doc.head.appendChild(s); });
  let L=null; const luc=fetch('https://unpkg.com/lucide@0.460.0/dist/umd/lucide.min.js').then(r=>r.ok?r.text():'').then(t=>{ if(!t) return; const g={}; new Function('self','globalThis','module','exports','define',t)(g,g); L=g.lucide; }).catch(()=>{});
  if(!doc.getElementById('mad-fonts')){ const l=doc.createElement('link'); l.id='mad-fonts'; l.rel='stylesheet'; l.href='https://fonts.googleapis.com/css2?family=Manrope:wght@300..800&family=Special+Gothic+Expanded+One&family=Bebas+Neue&family=Doto:wght@400..900&display=swap'; doc.head.appendChild(l); }
  await Promise.all([luc,tag('https://cdn.jsdelivr.net/npm/sortablejs@1.15.2/Sortable.min.js',()=>!!win.Sortable),tag('https://cdnjs.cloudflare.com/ajax/libs/jsmediatags/3.9.5/jsmediatags.min.js',()=>!!win.jsmediatags)]);
  const pascal=n=>n.replace(/(^|-)([a-z0-9])/g,(m,a,c)=>c.toUpperCase());
  HOST.icons=()=>{ if(!L) return; root.querySelectorAll('i[data-lucide]').forEach(i=>{ const n=i.getAttribute('data-lucide'), d=L.icons[pascal(n)]; if(!d) return; const s=L.createElement(d); for(const a of i.attributes) if(a.name!=='class') s.setAttribute(a.name,a.value); s.setAttribute('class',('lucide lucide-'+n+' '+(i.getAttribute('class')||'')).trim()); i.replaceWith(s); }); };
  HOST.w=()=>el.clientWidth||win.innerWidth; HOST.h=()=>el.clientHeight||win.innerHeight; HOST.rect=x=>{ const r=x.getBoundingClientRect(), t=el.getBoundingClientRect(); return new DOMRect(r.x-t.left,r.y-t.top,r.width,r.height); };
  HOST.visible=()=>el.isConnected&&!el.hidden;
  const real=(o,k)=>{ const v=o[k]; return typeof v==='function'&&!/^[A-Z]/.test(k)?v.bind(o):v; };
  const inDoc=t=>t==='visibilitychange';
  const document=new Proxy(doc,{ get(o,k){ switch(k){ case 'body': return B; case 'documentElement': return H; case 'activeElement': return root.activeElement||B;
      case 'querySelector': case 'querySelectorAll': case 'getElementById': case 'dispatchEvent': return root[k].bind(root);
      case 'addEventListener': case 'removeEventListener': return (t,f,c)=>(inDoc(t)?doc:root)[k](t,f,c); } return real(o,k); }, set(o,k,v){ o[k]=v; return true; } });
  const addEventListener=(t,f,c)=>(t==='scroll'?root:win).addEventListener(t,f,c), removeEventListener=(t,f,c)=>(t==='scroll'?root:win).removeEventListener(t,f,c);
  const window=new Proxy(win,{ get(o,k){ switch(k){ case 'lucide': return L; case 'scrollTo': return H.scrollTo.bind(H); case 'scrollBy': return H.scrollBy.bind(H); case 'addEventListener': return addEventListener; case 'removeEventListener': return removeEventListener; } return real(o,k); } });
  const location={ get pathname(){ return win.location.pathname; }, get hostname(){ return win.location.hostname; }, get protocol(){ return win.location.protocol; }, get href(){ return win.location.href; }, set href(v){ win.location.href=v; }, reload:()=>win.location.reload(), hash:HOST.hash||'', search:HOST.search||'' };
  const history={ replaceState(){ location.hash=''; location.search=''; } };
  HOST.setHash=v=>{ location.hash=v; };
  /* typing and shortcuts in here stay in here */
  ['keydown','keyup','keypress'].forEach(t=>win.addEventListener(t,e=>{ if(!e.isTrusted||!HOST.visible()) return; const p=e.composedPath(), inside=p.includes(el); if(!inside) return; e.stopImmediatePropagation();
    const c=new KeyboardEvent(t,{key:e.key,code:e.code,location:e.location,repeat:e.repeat,isComposing:e.isComposing,keyCode:e.keyCode,which:e.which,charCode:e.charCode,ctrlKey:e.ctrlKey,metaKey:e.metaKey,shiftKey:e.shiftKey,altKey:e.altKey,bubbles:true,cancelable:true}); if(!(inside?p[0]:B).dispatchEvent(c)) e.preventDefault(); },true));
  ['click','pointerdown','pointerup','mousedown','touchstart','touchmove','touchend','wheel','input','change','submit','focusin','contextmenu','dragover','drop','paste'].forEach(t=>el.addEventListener(t,e=>e.stopPropagation(),{passive:true}));
  root.addEventListener('click',e=>{ const x=e.target.closest('[data-mad-exit]'); if(x){ e.preventDefault(); HOST.exit(); } });
  HOST.root=root; HOST.focus=()=>{ try{ B.focus({preventScroll:true}); }catch(e){} };
  HOST.layered=()=>!!root.querySelector('.modal-wrap,.lb,.drawer,.tour-card,.studio:not([hidden]),#lr-menu');
  doc.body.appendChild(el);
(() => {
/* ---------- config ---------- */
const CFG_KEY = 'treesh_songcoder_cfg_v2', DRAFT_KEY = 'treesh_songcoder_draft_v2';
const API = '/api/github';
const DEFAULTS = { owner:'TreeshWoodz', repo:'Treesh', branch:'main', songsPath:'content/songs.html', iconsPath:'content/icons.html', lyricsPath:'content/lyrics.html', projectsDir:'projects', modelsPath:'content/models.html', blogPath:'content/blog.html', wnPath:'content/whatsnew.json', compDir:'models', mode:'pr', cloudName:'treesh', preset:'', folder:'treesh/music' };
const SITE = { wn:['/content/whatsnew.json','https://treesh.app/content/whatsnew.json'], blog:['/content/blog','/content/blog.html','https://treesh.app/content/blog'], models:['/content/models','/content/models.html','https://treesh.app/content/models'], lyrics:['/content/lyrics','/content/lyrics.html','https://treesh.app/content/lyrics'], songs:['/content/songs','/content/songs.html','https://treesh.app/content/songs'], icons:['/content/icons','/content/icons.html','https://treesh.app/content/icons'] };
const GENRES = ['rap','hip hop','hip pop','R&B','pop','trap','drill','dance','rock','alternative','spoken word','storytelling'];
const MOODS = ['party','fun','club','romantic','sad','motivation','thrill','sensual','peaceful','savage','inspirational'];
let cfg = { ...DEFAULTS, ...safeJSON(localStorage.getItem(CFG_KEY)) };
const hadOldToken = !!cfg.token;
delete cfg.token; delete cfg.apiBase; cfg.owner = DEFAULTS.owner; cfg.repo = DEFAULTS.repo;

const state = { view:'home', catalog:{ text:'', songs:[], source:'', error:'' }, roster:[], featured:[], manualIds:[], flags:{ explicit:false, exclusive:false, treeshchoice:false }, editing:null, allPrs:[], prsLoading:false, prPaint:null, auth:{ signedIn:false, expires:null, error:'' }, iconPrs:[], iconAdmin:{ requests:[], approved:[] }, rvDiff:{}, reviewPaint:null, localAudio:'', localCover:'', duration:0, busy:false, prs:[], playing:null };

/* ---------- utils ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
function safeJSON(s){ try { return JSON.parse(s) || {}; } catch { return {}; } }
const esc = s => String(s ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const normKey = s => String(s ?? '').toLowerCase().replace(/[\u2018\u2019\u201c\u201d]/g,"'").replace(/[^a-z0-9]+/g,'');
const slug = s => String(s ?? '').toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'') || 'song';
const isUrl = s => /^https?:\/\/[^\s]+\.[^\s]+/i.test(s || '');
const icon = (n, cls = '') => `<i data-lucide="${n}" class="${cls}"></i>`;
const icons = () => HOST.icons();
const val = id => ($('#' + id).value || '').trim();
const debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
const fmtTime = s => !s || !isFinite(s) ? '--:--' : `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
function fmtDate(iso){ const [y, m, d] = iso.split('-').map(Number); return y && m && d ? `${MONTHS[m - 1]} ${d}, ${y}` : ''; }
function localToIso(v){ if (!v) return ''; const d = new Date(v); if (isNaN(d)) return ''; const off = -d.getTimezoneOffset(), a = Math.abs(off); return `${v.length === 16 ? v + ':00' : v}${off >= 0 ? '+' : '-'}${String(Math.floor(a / 60)).padStart(2, '0')}:${String(a % 60).padStart(2, '0')}`; }
function isoToLocal(iso){ const d = new Date(iso); if (!iso || isNaN(d)) return ''; const p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`; }
const isUpcoming = iso => !!iso && new Date(iso) > Date.now();
const fmtWhen = iso => new Date(iso).toLocaleString('en-US', { month:'short', day:'numeric', year:'numeric', hour:'numeric', minute:'2-digit' });
function countdown(iso){ const ms = new Date(iso) - Date.now(); if (!(ms > 0)) return ''; const p = n => String(n).padStart(2, '0'); const d = Math.floor(ms / 864e5); return `${d ? d + 'd ' : ''}${p(Math.floor(ms / 36e5) % 24)}h ${p(Math.floor(ms / 6e4) % 60)}m ${p(Math.floor(ms / 1e3) % 60)}s`; }
const escText = s => String(s ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
function toIso(text){ if (!/\d{4}/.test(text)) return ''; const d = new Date(text); if (isNaN(d)) return ''; return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; }
function splitNames(s){ return String(s || '').split(/\s*(?:,|&|\+)\s*/).map(x => x.trim()).filter(Boolean); }
function joinNames(a){ return a.length < 2 ? (a[0] || '') : a.length === 2 ? `${a[0]} & ${a[1]}` : `${a.slice(0, -1).join(', ')} & ${a[a.length - 1]}`; }
function ytId(v){
  v = String(v || '').trim(); if (/^[\w-]{11}$/.test(v)) return v;
  let u; try { u = new URL(/^[a-z][\w+.-]*:\/\//i.test(v) ? v : 'https://' + v.replace(/^\/+/, '')); } catch { return v; }
  const h = u.hostname.toLowerCase().replace(/^(www|m|music|gaming|studio)\./, ''), ok = id => /^[\w-]{11}$/.test(id || '') ? id : '';
  let id = '';
  if (/^(youtu\.be|you\.tube|y2u\.be|youtube\.app\.goo\.gl)$/.test(h)) id = ok(u.pathname.split('/')[1]);
  else if (/(^|\.)youtube(-nocookie|kids|education)?\.com$|^youtube\.googleapis\.com$/.test(h)){
    const nested = u.searchParams.get('u') || u.searchParams.get('continue');
    id = ok(u.searchParams.get('v')) || ok(u.searchParams.get('vi')) || ok((u.pathname.match(/^\/(?:shorts|embed|live|v|e|vi|watch|clip)\/([\w-]{11})/) || [])[1]) || (nested ? ok(ytId(nested.startsWith('/') ? 'https://youtube.com' + nested : nested)) : '');
  }
  return id || v;
}
document.addEventListener('input', e => { const el = e.target; if (!el.matches || !el.matches('#f-video,[data-mk="video"]') || !/[./]/.test(el.value)) return; const id = ytId(el.value); if (id !== el.value.trim() && /^[\w-]{11}$/.test(id)){ el.value = id; el.dispatchEvent(new Event('change', { bubbles:true })); toast(`YouTube link trimmed to the video ID ${id}`, 'ok', 2200); } }, true);
function fromB64(b64){ const bin = atob(b64.replace(/\s/g, '')); const bytes = Uint8Array.from(bin, c => c.charCodeAt(0)); return new TextDecoder('utf-8').decode(bytes); }
function toB64(text){ const bytes = new TextEncoder().encode(text); let bin = ''; for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000)); return btoa(bin); }
function saveCfg(){ const { owner, repo, ...keep } = cfg; localStorage.setItem(CFG_KEY, JSON.stringify(keep)); }
const signedIn = () => state.auth.signedIn;
async function authReq(method, body, path = '/session'){
  let r;
  try { r = await fetch(`${API}${path}`, { method, credentials:'same-origin', cache:'no-store', headers: body ? { 'Content-Type':'application/json' } : {}, body: body ? JSON.stringify(body) : undefined }); }
  catch { throw new Error('Can’t reach the M.A.D. server. Check your connection.'); }
  let d = null; try { d = await r.json(); } catch {}
  if (!r.ok || !d) throw Object.assign(new Error((d && d.message) || (r.status === 404 ? 'Secure sign-in isn’t available here. It works on treesh.app.' : `Sign-in error ${r.status}`)), { status: r.status, code: d && d.code, data: d });
  return d;
}
function setAuth(d){
  state.auth = { signedIn: !!d.signedIn, expires: d.expires || null, login: d.login || '', oauth: d.oauth ?? state.auth.oauth, role: d.signedIn ? d.role || 'admin' : null, email: d.email || '', version: d.version || '', features: d.features || null, emailFrom: state.auth.emailFrom || '', artistId: d.signedIn && d.artistId ? String(d.artistId) : '', uid: d.uid || '', account: d.account || '', error:'' };
  if (d.repo && d.repo.includes('/')) [cfg.owner, cfg.repo] = d.repo.split('/');
  applyRole();
}
async function checkSession(){ try { setAuth(await authReq('GET')); } catch (e){ state.auth = { signedIn:false, expires:null, error:e.message }; applyRole(); } }

/* ---------- icon accounts: verified Treesh Icons edit only their own content, always through admin review ---------- */
const isIcon = () => !!state.auth.signedIn && state.auth.role === 'icon';
const isAdmin = () => !!state.auth.signedIn && state.auth.role === 'admin';
const songIds = s => String(s.ids || '').split(',').map(x => x.trim()).filter(Boolean);
const mine = s => !isIcon() || songIds(s).includes(state.auth.artistId);
const myName = () => { const a = state.roster.find(x => x.id === state.auth.artistId); return a ? a.name : state.auth.login || 'Icon'; };
let lastRole = null;
function applyRole(){
  
  lastRole = state.auth.role || null;
  const ic = isIcon(), saved = safeJSON(localStorage.getItem(CFG_KEY));
  document.body.classList.toggle('icon-mode', ic); document.body.classList.toggle('is-admin', isAdmin());
  cfg.branch = ic ? 'main' : saved.branch || DEFAULTS.branch;
  setMode(ic ? 'pr' : saved.mode === 'live' ? 'live' : 'pr');
  $('#open-review').hidden = !isAdmin(); if (!isAdmin()){ state.iconPrs = []; state.iconAdmin = { requests:[], approved:[] }; $('#rv-alert').hidden = true; }
  paintReviewCount();
  $('#open-prs').title = ic ? 'My changes' : 'Pull requests';
  if (ic && ['projects', 'models', 'blog', 'whatsnew'].includes(state.view)) switchView('home'); else switchView(state.view);
  setEditUI(); requestAnimationFrame(moveInd);
  $('#compose-sub').textContent = ic ? 'Fill in the track and preview it live. When you send it, Treesh admin reviews it before it goes on Treesh.' : 'Fill in the track, preview it live, then upload. It lands in the Treesh catalog as a pull request or goes straight live.';
  paintGate();
}
function sbToken(){
  return HOST.tk || null;
  for (let i = 0; i < localStorage.length; i++){
    const k = localStorage.key(i); if (!/^sb-.+-auth-token$/.test(k || '')) continue;
    const d = safeJSON(localStorage.getItem(k)), s = d.currentSession || d;
    if (s && s.access_token) return { token: s.access_token, exp: +s.expires_at || 0 };
  }
  return null;
}
async function iconSignIn(done){
  const t = sbToken(), old = t && t.exp && t.exp * 1000 < Date.now();
  if (!t || old) return modal({ title: old ? 'Your Treesh sign-in expired' : 'Sign in to Treesh first', ico:'user-round', testid:'icon-signin-needed-modal', body:`<p>${old ? 'Open treesh.app in this browser so your sign-in refreshes' : 'Open treesh.app in this browser and sign in to your Treesh account'}, then come back here and tap <b>Sign in with my Treesh account</b>.</p>`, actions:[{ label:'Close', testid:'icon-signin-needed-close-btn' }, { label:'Open Treesh', kind:'btn-primary', icon:'arrow-up-right', href:'https://treesh.app', testid:'icon-signin-open-treesh-link' }] });
  try {
    setAuth(await authReq('POST', { access_token: t.token }, '/icon-session'));
    toast(`Welcome, ${myName()}. You can edit your profile, songs and lyrics. Every change goes to admin review.`, 'ok', 6000);
    reloadAll(); if (done) done();
    setTimeout(() => startTour(), 1200);
  } catch (e){
    if (e.code === 'icon_unverified') return openAccessRequest(t.token, e.data || {});
    toast(e.message, 'bad', 6000);
  }
}
function openAccessRequest(token, d){
  const opts = state.roster.slice().sort((a, b) => a.name.localeCompare(b.name)).map(a => `<option value="${esc(a.id)}">${esc(a.name)}</option>`).join('');
  if (d.requested) return modal({ title:'Request sent', ico:'hourglass', testid:'icon-access-modal', body:`<p data-testid="icon-access-pending">Thanks${d.name ? ', ' + esc(d.name) : ''}. Your request is waiting for Treesh admin. Sign in again once you’re approved.</p>`, actions:[{ label:'Close', testid:'icon-access-close-btn' }] });
  modal({ title:'Ask for Icon access', ico:'badge-check', testid:'icon-access-modal',
    body:`<p>${d.name ? `<b>${esc(d.name)}</b>, your` : 'Your'} Treesh account isn’t verified for M.A.D. yet. Tell Treesh admin which Icon you are.</p>
      ${opts ? `<div class="field" style="margin:14px 0"><label for="ar-icon">I am</label><select class="select" id="ar-icon" data-testid="icon-access-select"><option value="">Pick your Icon page</option>${opts}</select></div>` : ''}
      <div class="field"><label for="ar-note">Note for admin (optional)</label><textarea class="textarea" id="ar-note" rows="3" maxlength="300" placeholder="e.g. My Instagram is @…" data-testid="icon-access-note"></textarea></div>`,
    actions:[{ label:'Not now', testid:'icon-access-cancel-btn' }, { label:'Send request', kind:'btn-primary', icon:'send', testid:'icon-access-send-btn', onClick: async c => {
      const artistId = $('#ar-icon') ? $('#ar-icon').value : '';
      if ($('#ar-icon') && !artistId) return toast('Pick your Icon page first.', 'bad');
      try { await authReq('POST', { access_token: token, artistId, note: $('#ar-note').value.trim() }, '/icon-request'); c(); toast('Request sent. You can sign in once Treesh admin approves it.', 'ok', 5000); }
      catch (e){ toast(e.message, 'bad'); }
    } }] });
}

/* ---------- toasts & modals ---------- */
function toast(msg, kind = 'info', ms = 3200){
  const ic = { ok:'check-circle-2', bad:'alert-circle', info:'info' }[kind] || 'info';
  const el = document.createElement('div');
  el.className = `toast ${kind}`; el.setAttribute('data-testid', 'toast');
  el.innerHTML = `${icon(ic)}<span>${esc(msg)}</span>`;
  $('#toasts').appendChild(el); icons();
  setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 300); }, ms);
}
function modal({ title, body = '', ico = 'info', tone = '', actions = [], testid = 'modal' }){
  const wrap = document.createElement('div');
  wrap.className = 'modal-wrap';
  wrap.innerHTML = `<div class="modal ${tone}" data-testid="${testid}"><div class="m-ico">${icon(ico)}</div><h2>${esc(title)}</h2><div class="m-body">${body}</div><div class="m-acts"></div></div>`;
  const close = () => { wrap.remove(); document.removeEventListener('keydown', onKey); };
  const onKey = e => { if (e.key === 'Escape') close(); };
  actions.forEach(a => {
    const b = document.createElement(a.href ? 'a' : 'button');
    b.className = `btn ${a.kind || ''}`; b.innerHTML = (a.icon ? icon(a.icon) : '') + esc(a.label);
    b.setAttribute('data-testid', a.testid || 'modal-action');
    if (a.href){ b.href = a.href; b.target = '_blank'; b.rel = 'noopener'; b.style.textDecoration = 'none'; b.style.color = '#fff'; }
    b.addEventListener('click', () => { if (a.onClick) a.onClick(close); else if (!a.href) close(); });
    $('.m-acts', wrap).appendChild(b);
  });
  wrap.addEventListener('click', e => { if (e.target === wrap) close(); });
  document.addEventListener('keydown', onKey);
  $('#modal-root').appendChild(wrap); icons();
  return close;
}
const confirmModal = opts => new Promise(res => modal({ ...opts, actions:[
  { label:'Cancel', testid:'confirm-cancel-btn', onClick: c => { c(); res(false); } },
  { label:opts.ok || 'Confirm', kind:opts.okKind || 'btn-primary', icon:opts.okIcon, testid:'confirm-ok-btn', onClick: c => { c(); res(true); } }
] }));

/* ---------- GitHub ---------- */
const encPath = p => p.split('/').map(encodeURIComponent).join('/');
function ghError(status, msg){
  const m = {
    401: 'Signed out. Sign in again in Settings.',
    403: /rate limit/i.test(msg || '') ? 'GitHub rate limit hit. Try again in a few minutes.' : 'The server’s GitHub token can’t write here. Give it Contents + Pull requests (read & write).',
    404: 'Not found. Check owner, repo, branch and file path in Settings.',
    409: 'The catalog changed on GitHub while you worked. Refresh and try again.',
    422: msg || 'GitHub couldn’t process that request.'
  };
  return m[status] || `GitHub error ${status}${msg ? ': ' + msg : ''}`;
}
const gh = {
  async req(path, opts = {}){
    if (state.auth.preview && (opts.method || 'GET') !== 'GET') throw Object.assign(new Error('Preview mode is read-only. Exit the preview to make changes.'), { status: 0, code: 'preview' });
    let r;
    try {
      r = await fetch(`${API}/repo${path}`, { ...opts, credentials:'same-origin', cache:'no-store', headers:{ Accept:'application/vnd.github+json', ...(opts.body ? { 'Content-Type':'application/json' } : {}) } });
    } catch { const e = new Error('Can’t reach the M.A.D. server. Check your connection.'); e.status = 0; throw e; }
    let d = null; try { d = await r.json(); } catch {}
    if (!r.ok){
      if (d && d.code === 'session' && state.auth.signedIn && !state.auth.preview) setAuth({ signedIn:false });
      const e = new Error(d && d.code ? d.message : ghError(r.status, d && d.message)); e.status = r.status; throw e;
    }
    return d;
  },
  repo(){ return this.req(''); },
  async getFile(path, ref){ const d = await this.req(`/contents/${encPath(path)}?ref=${encodeURIComponent(ref)}`); if (!d || typeof d.content !== 'string') throw new Error(`${path} isn’t a file GitHub can return (over 1 MB?)`); return { text: fromB64(d.content), sha: d.sha }; },
  putFile(path, text, sha, message, branch){ return this.req(`/contents/${encPath(path)}`, { method:'PUT', body: JSON.stringify({ message, content: toB64(text), sha, branch }) }); },
  async headSha(branch){ return (await this.req(`/git/ref/heads/${encPath(branch)}`)).object.sha; },
  createBranch(name, sha){ return this.req('/git/refs', { method:'POST', body: JSON.stringify({ ref:`refs/heads/${name}`, sha }) }); },
  openPR(o){ return this.req('/pulls', { method:'POST', body: JSON.stringify(o) }); },
  listPRs(){ return this.req('/pulls?state=all&per_page=100'); }
};

/* ---------- catalog parsing ---------- */
function findSongBlocks(text){
  const lower = text.toLowerCase(), comments = [], out = [];
  const cre = /<!--[\s\S]*?-->/g; let m;
  while ((m = cre.exec(text))) comments.push([m.index, m.index + m[0].length]);
  const re = /<ul\b(?:[^>"']|"[^"]*"|'[^']*')*>/gi;
  while ((m = re.exec(text))){
    const start = m.index;
    if (comments.some(([a, b]) => start >= a && start < b)) continue;
    const cm = m[0].match(/\bclass\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
    if (!cm || !/(^|\s)song(\s|$)/i.test(cm[1] ?? cm[2])) continue;
    const close = lower.indexOf('</ul>', re.lastIndex);
    if (close < 0) break;
    out.push({ start, end: close + 5, raw: text.slice(start, close + 5) });
    re.lastIndex = close + 5;
  }
  return out;
}
function parseBlock(b, i){
  const t = document.createElement('template'); t.innerHTML = b.raw;
  const el = t.content.querySelector('ul'), attrs = {};
  for (const a of el.attributes) attrs[a.name.toLowerCase()] = a.value;
  const g = k => (attrs['data-' + k] || '').trim();
  const img = el.querySelector('img');
  return { ...b, index: i, attrs, title: g('track'), artist: g('artist'), ids: g('artist-id'), featuring: g('featuring'), genre: g('genre'), mood: g('mood'), date: g('creation-date'), writtenBy: g('written-by'), producer: g('producer'), mixer: g('mixer'), videographer: g('videographer'), cover: g('coverart') || (img && img.getAttribute('src')) || '', mp3: g('mp3'), video: g('video'), bio: attrs['data-bio'] || '', album: g('album'), label: g('label'), release: g('release'), explicit: 'data-explicit' in attrs, exclusive: 'data-exclusive' in attrs, treeshchoice: 'data-treeshchoice' in attrs, h3: ((el.querySelector('h3') || {}).textContent || '').trim() };
}
const parseCatalog = text => findSongBlocks(text).map(parseBlock);
function parseRoster(text){
  const doc = new DOMParser().parseFromString(text, 'text/html');
  return [...doc.querySelectorAll('article.artist')].map(el => {
    const img = el.querySelector('img.artist__image') || el.querySelector('img'), roleEl = el.querySelector('.artist__label .capital');
    const g = k => (el.getAttribute(k) || '').trim();
    return { id: g('data-artist-id'), name: g('data-name'), image: (img && img.getAttribute('src')) || g('data-bg'), bg: g('data-bg'), bgPos: g('data-bg-pos') || 'center center', bgPosMobile: g('data-bg-pos-mobile'), location: g('data-location'), state: g('data-state'), birthday: g('data-birthday'), bio: g('data-bio'), cashapp: g('data-cashapp'), role: roleEl ? roleEl.textContent.trim() : 'Music Artist' };
  }).filter(a => a.id && a.name).sort((a, b) => a.name.localeCompare(b.name));
}

/* ---------- code generation ---------- */
const KNOWN = new Set(['class','data-track','data-artist-id','data-artist','data-featuring','data-genre','data-mood','data-creation-date','data-written-by','data-producer','data-mixer','data-videographer','data-coverart','data-mp3','data-video','data-bio','data-album','data-label','data-explicit','data-exclusive','data-treeshchoice','data-release']);
function buildBlock(f, original){
  const parts = [], add = (k, v) => parts.push(`${k}="${esc(v)}"`);
  add('class', original ? (original.attrs.class || 'song') : 'song');
  add('data-track', f.title); add('data-artist-id', f.ids.join(',')); add('data-artist', f.artist);
  if (f.featured.length) add('data-featuring', joinNames(f.featured));
  add('data-genre', f.genre); add('data-mood', f.mood); add('data-creation-date', f.date);
  add('data-written-by', f.writtenBy); add('data-producer', f.producer); add('data-mixer', f.mixer); add('data-videographer', f.videographer);
  add('data-coverart', f.cover); add('data-mp3', f.mp3); add('data-video', f.video); add('data-bio', f.bio);
  if (f.album) add('data-album', f.album);
  if (f.label) add('data-label', f.label);
  if (f.release) add('data-release', f.release);
  if (original) Object.entries(original.attrs).forEach(([k, v]) => { if (!KNOWN.has(k)) add(k, v); });
  ['explicit','exclusive','treeshchoice'].forEach(k => { if (f[k]) parts.push(`data-${k}=""`); });
  const line = [f.artist, ...f.featured].filter(Boolean).join(' x ');
  const txt = s => String(s ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  return `<ul ${parts.join(' ')}><span>
                      <section><img src="${esc(f.cover)}" alt="${esc(f.title)}" class="coverart"></section>
                      <section>
                        <song-info-tag>
                          <h2>${txt(f.title)}</h2>
                          <h3>${txt(line)}</h3>
                        </song-info-tag>
                      </section>
                    </span></ul>`;
}
function highlight(code){
  return esc(code).replace(/([a-z][\w-]*)=&quot;([\s\S]*?)&quot;/g, '<span class="c-k">$1</span>=<span class="c-v">&quot;$2&quot;</span>').replace(/&lt;(\/?)(ul|span|section|img|song-info-tag|h2|h3|div|p|article)\b/g, '&lt;$1<span class="c-t">$2</span>');
}
function applyOp(text, op){
  if (op.kind === 'reorder'){
    const blocks = findSongBlocks(text), pool = new Map();
    const changed = new Error('The catalog changed on GitHub since you started reordering. Refresh and try again.');
    if (blocks.length !== op.order.length) throw changed;
    blocks.forEach(b => pool.set(b.raw, (pool.get(b.raw) || 0) + 1));
    op.order.forEach(r => { const n = pool.get(r); if (!n) throw changed; pool.set(r, n - 1); });
    let out = '', last = 0;
    blocks.forEach((b, i) => { out += text.slice(last, b.start) + op.order[i]; last = b.end; });
    return out + text.slice(last);
  }
  if (op.kind === 'add'){
    const blocks = findSongBlocks(text);
    const pos = blocks.length ? text.lastIndexOf('\n', blocks[0].start - 1) + 1 : 0;
    return text.slice(0, pos) + op.block + '\n\n' + text.slice(pos);
  }
  const idx = text.indexOf(op.target.raw);
  if (idx < 0) throw new Error('This song changed on GitHub since you loaded it. Refresh the catalog and try again.');
  const after = text.slice(idx + op.target.raw.length);
  if (op.kind === 'edit') return text.slice(0, idx) + op.block + after;
  return text.slice(0, idx).replace(/[ \t]*$/, '') + after.replace(/^[ \t]*\r?\n/, '');
}

/* ---------- form ---------- */
const rosterByName = n => state.roster.find(a => normKey(a.name) === normKey(n));
function autoIds(){
  const ids = [], push = id => { if (id && !ids.includes(String(id))) ids.push(String(id)); };
  const m = rosterByName(val('f-artist')); if (m) push(m.id);
  state.featured.forEach(n => { const r = rosterByName(n); if (r) push(r.id); });
  return ids;
}
function computeIds(){ const ids = autoIds(); state.manualIds.forEach(id => { if (!ids.includes(id)) ids.push(id); }); return ids; }
function readForm(){
  return { title: val('f-title'), artist: val('f-artist'), featured: [...state.featured], ids: computeIds(), genre: val('f-genre'), mood: val('f-mood'), date: val('f-date'), album: val('f-album'), writtenBy: val('f-written'), producer: val('f-producer'), mixer: val('f-mixer'), videographer: val('f-videographer'), cover: val('f-cover'), mp3: val('f-mp3'), video: ytId(val('f-video')), bio: $('#f-bio').value.replace(/\r\n/g, '\n').trim(), label: $('#f-label').value, release: localToIso(val('f-release')), ...state.flags };
}
function validate(f){
  const e = {};
  if (!f.title) e.title = 'Give the track a name.';
  if (!f.artist) e.artist = 'Who’s the main artist?';
  if (!f.genre) e.genre = 'Pick a genre.';
  if (!f.mp3) e.mp3 = state.localAudio ? 'Local files can’t go in the catalog. Paste a hosted link or set up Cloudinary.' : 'Add a hosted audio link, or drop a file.';
  else if (!isUrl(f.mp3)) e.mp3 = 'Needs to be a public https:// link.';
  if (!f.cover) e.cover = state.localCover ? 'Paste a hosted link for this image, or set up Cloudinary.' : 'Add a cover art link, or drop an image.';
  else if (!isUrl(f.cover)) e.cover = 'Needs to be a public https:// link.';
  return e;
}
function showErrors(e){
  $$('.field[data-f]').forEach(fl => {
    const k = fl.dataset.f, bad = !!e[k];
    fl.classList.toggle('invalid', bad);
    const p = $('.err', fl); if (p) p.textContent = e[k] || '';
  });
  const bad = $('#song-form > .card[data-tool] .field.invalid'); if (bad && $('#ed-tools').children.length) edTool(bad.closest('.card').dataset.tool);
  if (typeof paintTools === 'function') paintTools();
}
const FIELD_IDS = ['f-title','f-artist','f-genre','f-mood','f-date','f-album','f-written','f-producer','f-mixer','f-videographer','f-cover','f-mp3','f-video','f-bio','f-label','f-release'];
function fillForm(d){
  FIELD_IDS.forEach(id => { $('#' + id).value = d[id] || ''; });
  state.featured = [...(d.featured || [])]; state.manualIds = [...(d.manualIds || [])];
  state.flags = { explicit: !!d.explicit, exclusive: !!d.exclusive, treeshchoice: !!d.treeshchoice };
}
function snapshot(){
  const d = {}; FIELD_IDS.forEach(id => { d[id] = $('#' + id).value; });
  return { ...d, featured: state.featured, manualIds: state.manualIds, ...state.flags };
}
const EDIT_DRAFT = 'treesh_mad_edit_draft:', MODEL_DRAFT = 'treesh_mad_model_draft:';
const editKey = s => EDIT_DRAFT + normKey(s.title + '|' + s.artist);
const hasDraft = k => !!safeJSON(localStorage.getItem(k)).savedAt;
const when = t => new Date(t).toLocaleString([], new Date(t).toDateString() === new Date().toDateString() ? { hour:'numeric', minute:'2-digit' } : { month:'short', day:'numeric', hour:'numeric', minute:'2-digit' });
function storeDraft(k, snap, empty){
  if (empty) return localStorage.removeItem(k);
  const { savedAt, ...prev } = safeJSON(localStorage.getItem(k));
  if (!savedAt || JSON.stringify(prev) !== JSON.stringify(snap)) localStorage.setItem(k, JSON.stringify({ ...snap, savedAt: Date.now() }));
}
function writeDraft(){
  const snap = snapshot(), e = state.editing;
  storeDraft(e ? editKey(e) : DRAFT_KEY, snap, e ? JSON.stringify(snap) === state.editBase : !FIELD_IDS.some(id => snap[id]) && !snap.featured.length);
  paintDraft();
}
function paintDraft(){
  const e = state.editing, d = safeJSON(localStorage.getItem(e ? editKey(e) : DRAFT_KEY)), el = $('#draft-status');
  el.hidden = !d.savedAt; el.classList.toggle('edit', !!e);
  if (d.savedAt) $('#draft-text').textContent = `${e ? 'Unsaved edits kept' : 'Draft saved'} · ${when(d.savedAt)}`;
  paintDraftCount();
}
const saveDraft = debounce(writeDraft, 400);
function clearMedia(){
  [state.localAudio, state.localCover].forEach(u => u && URL.revokeObjectURL(u));
  state.localAudio = ''; state.localCover = ''; state.duration = 0;
  resetDrop('audio'); resetDrop('cover');
}
function resetForm(){
  fillForm({}); clearMedia(); showErrors({}); stopAudio();
  localStorage.removeItem(DRAFT_KEY); refreshAll(); composeLyrics(null);
}

function renderFeatured(){
  $('#feat-chips').innerHTML = state.featured.map((n, i) => `<span class="chip" data-testid="featured-chip">${esc(n)}<button type="button" data-rm="${i}" aria-label="Remove ${esc(n)}" data-nolbl data-testid="featured-chip-remove">${icon('x')}</button></span>`).join('');
  $('#feat-chips').style.display = state.featured.length ? 'contents' : 'none';
  icons();
}
function addFeatured(name){
  name = name.trim(); if (!name) return;
  const r = rosterByName(name); name = r ? r.name : name;
  if (normKey(name) === normKey(val('f-artist'))) return toast('That’s already the main artist.', 'info');
  if (!state.featured.some(n => normKey(n) === normKey(name))) state.featured.push(name);
  $('#f-feat').value = ''; refreshAll();
}
function renderRoster(){
  const auto = autoIds(), main = rosterByName(val('f-artist'));
  $('#roster').innerHTML = state.roster.length ? state.roster.map(a => {
    const isMain = main && main.id === a.id, isAuto = auto.includes(a.id), isMan = state.manualIds.includes(a.id);
    const role = isMain ? 'MAIN' : isAuto ? 'FEAT' : isMan ? 'LINK' : '';
    return `<button type="button" class="ros ${role ? 'on' : ''}" data-id="${esc(a.id)}" title="${esc(a.name)} · #${esc(a.id)}" data-testid="roster-artist-${esc(a.id)}"><span class="av"><img src="${esc(a.image)}" alt="" loading="lazy">${role ? `<span class="role">${role}</span>` : ''}</span><span class="nm">${esc(a.name)}</span><span class="rid">#${esc(a.id)}</span></button>`;
  }).join('') : `<p class="hint">Artist roster not loaded yet. Sign in or open this tool on treesh.app.</p>`;
}
function renderSuggest(){
  const cat = state.catalog.songs;
  const gset = new Map(); [...GENRES, ...cat.map(s => s.genre)].forEach(g => { if (g && !gset.has(normKey(g))) gset.set(normKey(g), g); });
  const genres = [...gset.values()];
  $('#genre-list').innerHTML = genres.map(g => `<option value="${esc(g)}">`).join('');
  const cur = normKey(val('f-genre'));
  $('#genre-sug').innerHTML = genres.slice(0, 10).map(g => `<button type="button" class="sug ${normKey(g) === cur ? 'on' : ''}" data-genre="${esc(g)}" data-testid="genre-chip">${esc(g)}</button>`).join('');
  const moodsNow = splitMoods(val('f-mood')).map(normKey);
  $('#mood-sug').innerHTML = MOODS.map(m => `<button type="button" class="sug ${moodsNow.includes(normKey(m)) ? 'on' : ''}" data-mood="${esc(m)}" data-testid="mood-chip">${esc(m)}</button>`).join('');
}
const splitMoods = s => String(s || '').split(/[,\s]+/).filter(Boolean);

function renderPreview(){
  const f = readForm();
  const src = isUrl(f.cover) ? f.cover : state.localCover;
  const img = $('#pv-img');
  if (src && img.dataset.src !== src){ img.classList.remove('ok'); img.dataset.src = src; img.onload = () => img.classList.add('ok'); img.onerror = () => img.classList.remove('ok'); img.src = src; }
  if (!src){ img.classList.remove('ok'); img.removeAttribute('src'); img.dataset.src = ''; }
  const amb = $('#ambient');
  if (src){ amb.style.backgroundImage = `url("${src.replace(/"/g, '%22')}")`; amb.classList.add('on'); } else amb.classList.remove('on');
  $('#pv-title').textContent = f.title || 'Untitled';
  $('#pv-artist').textContent = [f.artist || 'Artist', ...f.featured].join(' x ');
  $('#pv-genre').textContent = f.genre || '—';
  $('#pv-date').textContent = f.date || '—';
  $('#pv-ids').textContent = f.ids.length ? f.ids.map(i => '#' + i).join(' ') : '—';
  $('#pv-dur').textContent = fmtTime(state.duration);
  const b = [];
  const soon = isUpcoming(f.release);
  if (soon) b.push(dropBadge(f.release, 'badge-dropping-soon'));
  $('#pv-count').hidden = !soon;
  if (soon){ $('#pv-when').textContent = `Drops ${fmtWhen(f.release)}`; $('#pv-left').textContent = countdown(f.release); }
  $('#release-hint').textContent = !f.release ? 'Set a drop time and the song gets a “Dropping soon” badge, with playback locked until then.' : soon ? `Locked until ${fmtWhen(f.release)} (your local time). Saved as ${f.release}.` : 'That time has passed, so no badge will show.';
  $('#release-hint').classList.toggle('warn', !!f.release && !soon);
  if (f.explicit) b.push('<span class="badge e" data-testid="badge-explicit">E</span>');
  if (f.exclusive) b.push(`<span class="badge x" data-testid="badge-exclusive">${icon('gem')}Exclusive</span>`);
  if (f.treeshchoice) b.push(`<span class="badge" data-testid="badge-treeshchoice">${icon('sparkles')}Treesh Choice</span>`);
  if (f.label) b.push(`<span class="badge">${esc(f.label)}</span>`);
  $('#pv-badges').innerHTML = b.join(''); $('#pv-badges').style.display = b.length ? 'flex' : 'none';
  $('#pv-play').disabled = !(isUrl(f.mp3) || state.localAudio);
  $('#code').innerHTML = highlight(buildBlock(f, state.editing));
  $('#bio-count').textContent = `${f.bio.length} chars`;
  $('#video-hint').textContent = f.video && f.video !== val('f-video') ? `Video ID: ${f.video}` : '';
  const dup = !state.editing && f.title && state.catalog.songs.find(s => normKey(s.title) === normKey(f.title) && (!f.artist || normKey(s.artist) === normKey(f.artist)));
  $('#dup-warn').hidden = !dup;
  if (dup) $('#dup-warn span').textContent = `“${dup.title}” by ${dup.artist} is already in the catalog.`;
  $$('#toggles .tog').forEach(t => t.classList.toggle('on', !!state.flags[t.dataset.flag]));
  icons();
}
function refreshAll(){ renderFeatured(); renderRoster(); renderSuggest(); renderPreview(); saveDraft(); }

/* ---------- media ---------- */
const cloudReady = (kind = 'image') => kind === 'audio' ? signedIn() || !!(cfg.cloudName && cfg.preset) : signedIn();
// Images go to ImageKit (free plan, 20 MB max). The M.A.D. server signs each upload so the private key never reaches the browser.
async function ikUpload(file, onProgress){
  if (state.auth.preview) throw new Error('Preview mode is read-only. Exit the preview to upload.');
  if (!/^image\//.test(file.type || 'image/')) throw new Error('Only images can be uploaded here.');
  if (file.size > 20 * 1024 * 1024) throw new Error('ImageKit’s free plan takes images up to 20 MB.');
  const r = await fetch(`${API}/imagekit-auth`, { credentials:'same-origin', cache:'no-store' }).catch(() => null);
  const a = r ? await r.json().catch(() => ({})) : {};
  if (!r || !r.ok) throw new Error(a.message || 'Couldn’t reach the M.A.D. server to sign the upload.');
  return new Promise((res, rej) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', a.uploadUrl || 'https://upload.imagekit.io/api/v1/files/upload');
    xhr.upload.onprogress = e => e.lengthComputable && onProgress(e.loaded / e.total);
    xhr.onload = () => { const d = safeJSON(xhr.responseText); if (xhr.status < 300 && d.url) res(vanity(d.url)); else rej(new Error(d.message || `ImageKit upload failed (${xhr.status})`)); };
    xhr.onerror = () => rej(new Error('Network error while uploading to ImageKit.'));
    const fd = new FormData();
    fd.append('file', file); fd.append('fileName', (file.name || 'image').replace(/[^\w.\-]+/g, '-')); fd.append('publicKey', a.publicKey); fd.append('token', a.token); fd.append('expire', String(a.expire)); fd.append('signature', a.signature); fd.append('useUniqueFileName', 'true'); fd.append('folder', a.folder || '/mad');
    xhr.send(fd);
  });
}
function cloudUpload(file, kind, onProgress){
  if (state.auth.preview) return Promise.reject(new Error('Preview mode is read-only. Exit the preview to upload.'));
  if (kind !== 'audio') return ikUpload(file, onProgress);
  return (signedIn() ? cloudSigned(file, onProgress).catch(e => { if (e.code === 'cloudinary' && cfg.preset) return cloudUnsigned(file, onProgress); throw e; }) : cfg.preset ? cloudUnsigned(file, onProgress) : Promise.reject(new Error('Sign in to M.A.D. to upload audio, or tap “Host on JukeHost” and paste the link.')));
}
// Signed audio upload: the M.A.D. server signs it, so no Cloudinary preset is needed (icons land in their own folder).
async function cloudSigned(file, onProgress){
  const r = await fetch(`${API}/cloudinary-sign`, { credentials:'same-origin', cache:'no-store' }).catch(() => null);
  const a = r ? await r.json().catch(() => ({})) : {};
  if (!r || !r.ok) throw Object.assign(new Error(a.message || 'Couldn’t start the audio upload. Try again.'), { code: a.code });
  if (file.size > (a.maxBytes || 104857600)) throw new Error('Cloudinary takes audio files up to 100 MB.');
  return new Promise((res, rej) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', a.uploadUrl || `https://api.cloudinary.com/v1_1/${encodeURIComponent(a.cloudName)}/video/upload`);
    xhr.upload.onprogress = e => e.lengthComputable && onProgress(e.loaded / e.total);
    xhr.onload = () => { const d = safeJSON(xhr.responseText); if (xhr.status < 300 && d.secure_url) res(vanity(d.secure_url)); else rej(new Error((d.error && d.error.message) || `Upload failed (${xhr.status})`)); };
    xhr.onerror = () => rej(new Error('Network error while uploading.'));
    const fd = new FormData(); fd.append('file', file); fd.append('api_key', a.apiKey); fd.append('timestamp', a.timestamp); fd.append('signature', a.signature); fd.append('folder', a.folder);
    xhr.send(fd);
  });
}
function cloudUnsigned(file, onProgress){
  const kind = 'audio';
  return new Promise((res, rej) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', `https://api.cloudinary.com/v1_1/${encodeURIComponent(cfg.cloudName)}/${kind === 'audio' ? 'video' : 'image'}/upload`);
    xhr.upload.onprogress = e => e.lengthComputable && onProgress(e.loaded / e.total);
    xhr.onload = () => { const d = safeJSON(xhr.responseText); if (xhr.status < 300 && d.secure_url) res(vanity(d.secure_url)); else rej(new Error((d.error && d.error.message) || `Upload failed (${xhr.status})`)); };
    xhr.onerror = () => rej(new Error('Network error while uploading.'));
    const fd = new FormData(); fd.append('file', file); fd.append('upload_preset', cfg.preset); if (cfg.folder) fd.append('folder', cfg.folder);
    xhr.send(fd);
  });
}
/* ---------- JukeHost: no upload API, so M.A.D. opens their uploader and checks the pasted direct link ---------- */
const JH_UPLOAD = 'https://jukehost.co.uk/library/upload';
const isJukeHost = u => { try { return /(^|\.)jukehost\.co\.uk$/i.test(new URL(u).hostname); } catch { return false; } };
let mp3Probe = null, mp3Timer = 0, jhAway = false;
function checkMp3(){
  const el = $('#mp3-check'), u = val('f-mp3');
  clearTimeout(mp3Timer); if (mp3Probe){ mp3Probe.removeAttribute('src'); mp3Probe = null; }
  if (!isUrl(u)){ el.hidden = true; return; }
  const jh = isJukeHost(u), what = jh ? 'JukeHost link' : 'Audio link';
  el.hidden = false; el.className = 'hint jh-status'; el.innerHTML = `${icon('loader-2')}<span>Checking that it plays…</span>`; icons(); const sp = $('svg', el); if (sp) sp.classList.add('spin');
  mp3Timer = setTimeout(() => {
    const a = mp3Probe = new Audio(); a.preload = 'metadata';
    const done = (ok, d) => {
      if (mp3Probe !== a) return; mp3Probe = null; a.removeAttribute('src');
      el.className = 'hint jh-status ' + (ok ? 'ok' : ok === false ? 'bad' : '');
      el.innerHTML = ok ? `${icon('check-circle-2')}<span>${what} works · ${fmtTime(d)}</span>`
        : ok === false ? `${icon('alert-triangle')}<span>${jh ? 'This JukeHost link didn’t play. In your JukeHost Library, tap Copy next to the track and paste that direct link.' : 'This link didn’t play here. Make sure it’s a direct link to an MP3 or WAV file.'}</span>`
        : `${icon('clock')}<span>Couldn’t check it in time. It may still work, so try the preview player.</span>`;
      icons();
    };
    a.addEventListener('loadedmetadata', () => done(true, a.duration), { once: true });
    a.addEventListener('error', () => done(false), { once: true });
    setTimeout(() => done(null), 15000);
    a.src = u;
  }, 450);
}
function setMp3(u){ const f = $('#f-mp3'); f.value = u; f.dispatchEvent(new Event('input', { bubbles: true })); }
function wireJukeHost(){
  $('#f-mp3').addEventListener('input', checkMp3);
  $('#jh-open').addEventListener('click', () => { window.open(JH_UPLOAD, '_blank', 'noopener'); jhAway = true; toast('Upload your track on JukeHost, tap Copy next to it in your Library, then come back and tap Paste link.', 'info', 7000); });
  $('#jh-paste').addEventListener('click', async () => {
    let t = '';
    try { t = (await navigator.clipboard.readText()).trim(); } catch { $('#f-mp3').focus(); return toast('Long-press the Audio link box and choose Paste.', 'info', 5000); }
    if (!isUrl(t)) return toast('Your clipboard doesn’t have a link yet. In JukeHost, tap Copy next to your track first.', 'bad', 5000);
    setMp3(t); toast(isJukeHost(t) ? 'JukeHost link added.' : 'Audio link added.', 'ok');
  });
  addEventListener('focus', () => { if (jhAway && !val('f-mp3') && state.view === 'compose'){ jhAway = false; toast('Copied your JukeHost link? Tap Paste link to drop it in.', 'info', 6000); } });
}
const DROP_DEFAULT = {};
function resetDrop(kind){ const d = $('#drop-' + kind); d.className = 'drop' + (kind === 'cover' ? ' drop-cover' : ''); d.innerHTML = DROP_DEFAULT[kind]; icons(); }
function dropStatus(kind, html){ const s = $(`#drop-${kind} .status-line`); if (s) s.outerHTML = html; icons(); }
const statusHtml = (cls, ic, msg, tid) => `<div class="status-line ${cls}" data-testid="${tid}">${ic === 'eq' ? '<span class="eq"><span></span><span></span><span></span><span></span></span>' : icon(ic)}<span>${esc(msg)}</span></div>`;
function readTags(file){
  return new Promise(res => {
    if (!window.jsmediatags) return res({});
    try { window.jsmediatags.read(file, { onSuccess: t => res(t.tags || {}), onError: () => res({}) }); } catch { res({}); }
  });
}
async function handleAudio(file){
  if (!file) return;
  if (!/^audio\//.test(file.type) && !/\.(mp3|wav|m4a|aac|flac|ogg)$/i.test(file.name)) return toast('That doesn’t look like an audio file.', 'bad');
  if (state.localAudio) URL.revokeObjectURL(state.localAudio);
  state.localAudio = URL.createObjectURL(file);
  const d = $('#drop-audio'); d.className = 'drop has-file';
  d.innerHTML = `<div class="file-row"><div class="ico">${icon('audio-lines')}</div><div class="meta"><b data-testid="audio-file-name">${esc(file.name)}</b><span id="audio-meta">${(file.size / 1048576).toFixed(1)} MB</span></div><button type="button" class="icon-btn" data-clear="audio" title="Remove" data-testid="audio-clear-btn">${icon('x')}</button></div><div class="progress" hidden><i></i></div>${statusHtml('', 'eq', 'Reading tags…', 'audio-status')}`;
  icons();
  const probe = new Audio(); probe.preload = 'metadata'; probe.src = state.localAudio;
  probe.onloadedmetadata = () => { state.duration = probe.duration; const m = $('#audio-meta'); if (m) m.textContent = `${fmtTime(probe.duration)} · ${(file.size / 1048576).toFixed(1)} MB`; renderPreview(); };
  const tags = await readTags(file);
  const base = file.name.replace(/\.[^.]+$/, '').replace(/[_]+/g, ' ').trim();
  const dash = base.split(/\s+-\s+/);
  if (!val('f-title')) $('#f-title').value = tags.title || (dash.length > 1 ? dash.slice(1).join(' - ') : base);
  const tagArtist = tags.artist || (dash.length > 1 ? dash[0] : '');
  if (!val('f-artist') && tagArtist){ const names = splitNames(tagArtist.replace(/\s+(?:feat\.?|ft\.?|x)\s+/gi, ',')); const m = rosterByName(names[0]); $('#f-artist').value = m ? m.name : names[0]; names.slice(1).forEach(n => { const r = rosterByName(n); const nm = r ? r.name : n; if (!state.featured.some(x => normKey(x) === normKey(nm))) state.featured.push(nm); }); }
  if (!val('f-album') && tags.album) $('#f-album').value = tags.album;
  if (!val('f-genre') && tags.genre) $('#f-genre').value = String(tags.genre).replace(/^\(\d+\)/, '').trim();
  if (!val('f-date') && tags.year && /^\d{4}$/.test(String(tags.year).trim())) $('#f-date').value = String(tags.year).trim();
  if (!val('f-date') && !tags.year) $('#f-date').value = fmtDate(new Date().toISOString().slice(0, 10));
  if (tags.picture && !val('f-cover') && !state.localCover){
    const blob = new Blob([new Uint8Array(tags.picture.data)], { type: tags.picture.format || 'image/jpeg' });
    handleCover(new File([blob], slug(val('f-title')) + '-cover.' + ((tags.picture.format || '').split('/')[1] || 'jpg'), { type: blob.type }), true);
  }
  refreshAll();
  const found = [tags.title && 'title', tags.artist && 'artist', tags.picture && 'artwork'].filter(Boolean);
  if (cloudReady('audio')) upload('audio', file);
  else dropStatus('audio', statusHtml('warn', 'info', `${found.length ? 'Read ' + found.join(', ') + '. ' : ''}Preview only: paste the hosted link below or set up Cloudinary.`, 'audio-status'));
}
function handleCover(file, fromTags){
  if (!file || !/^image\//.test(file.type)) return toast('That doesn’t look like an image.', 'bad');
  if (state.localCover) URL.revokeObjectURL(state.localCover);
  state.localCover = URL.createObjectURL(file);
  const d = $('#drop-cover'); d.className = 'drop drop-cover has-file';
  d.innerHTML = `<img src="${state.localCover}" alt="" data-testid="cover-local-preview"><div class="shade"><div class="progress" hidden><i></i></div>${statusHtml('', 'image', fromTags ? 'Artwork found in the audio file' : file.name, 'cover-status')}</div><button type="button" class="icon-btn" data-clear="cover" style="position:absolute;top:10px;right:10px;background:rgba(0,0,0,.5)" title="Remove" data-testid="cover-clear-btn">${icon('x')}</button>`;
  icons(); renderPreview();
  if (cloudReady()) upload('cover', file);
  else dropStatus('cover', statusHtml('warn', 'info', 'Preview only. Paste a hosted link below.', 'cover-status'));
}
async function upload(kind, file){
  const d = $('#drop-' + kind), bar = $('.progress', d);
  bar.hidden = false;
  dropStatus(kind, statusHtml('', 'eq', 'Uploading to Cloudinary… 0%', `${kind}-status`));
  try {
    const url = await cloudUpload(file, kind, p => { $('i', bar).style.width = `${Math.round(p * 100)}%`; const s = $(`#drop-${kind} .status-line span:last-child`); if (s) s.textContent = `Uploading to ${kind === 'audio' ? 'Cloudinary' : 'ImageKit'}… ${Math.round(p * 100)}%`; });
    $(kind === 'audio' ? '#f-mp3' : '#f-cover').value = url;
    bar.hidden = true;
    dropStatus(kind, statusHtml('ok', 'check-circle-2', 'Uploaded & linked', `${kind}-status`));
    toast(kind === 'audio' ? 'Track uploaded.' : 'Cover uploaded.', 'ok');
    refreshAll();
  } catch (e){
    bar.hidden = true;
    dropStatus(kind, statusHtml('bad', 'alert-circle', e.message + ' Paste a link instead.', `${kind}-status`));
  }
}
function wireDrop(kind, handler){
  const d = $('#drop-' + kind), inp = $('#file-' + kind);
  DROP_DEFAULT[kind] = d.innerHTML;
  d.addEventListener('click', e => { const c = e.target.closest('[data-clear]'); if (c){ e.stopPropagation(); if (kind === 'audio'){ state.localAudio && URL.revokeObjectURL(state.localAudio); state.localAudio = ''; state.duration = 0; stopAudio(); } else { state.localCover && URL.revokeObjectURL(state.localCover); state.localCover = ''; } resetDrop(kind); refreshAll(); return; } inp.click(); });
  d.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); inp.click(); } });
  const pick = files => kind === 'audio' && files.length > 1 ? queueFiles(files) : handler(files[0]);
  inp.addEventListener('change', () => { pick(inp.files); inp.value = ''; });
  ['dragenter','dragover'].forEach(ev => d.addEventListener(ev, e => { e.preventDefault(); d.classList.add('over'); }));
  ['dragleave','drop'].forEach(ev => d.addEventListener(ev, e => { e.preventDefault(); d.classList.remove('over'); }));
  d.addEventListener('drop', e => pick(e.dataTransfer.files));
}

/* ---------- audio player ---------- */
const player = new Audio(); player.preload = 'none';
function setPlayIcons(){
  const on = !player.paused;
  $('#pv-play').innerHTML = icon(on && state.playing === 'preview' ? 'pause' : 'play');
  $$('.q-item').forEach(li => { const b = $('[data-qact=play]', li); if (b) b.innerHTML = icon(on && state.playing === 'q' + li.dataset.qid ? 'pause' : 'play'); });
  const lp = $('.lyr-player .lp'); if (lp) lp.innerHTML = icon(on && state.playing === 'lyr' ? 'pause' : 'play');
  $$('.song').forEach(el => { const me = on && state.playing === el.dataset.key; el.classList.toggle('playing', me); const b = $('.play', el); if (b) b.innerHTML = icon(me ? 'pause' : 'play'); });
  icons();
}
function playSrc(src, key){
  if (state.playing === key && !player.paused){ player.pause(); return; }
  if (player.dataset.src !== src){ player.src = src; player.dataset.src = src; }
  state.playing = key;
  player.play().catch(() => toast('Couldn’t play that audio link.', 'bad'));
}
function stopAudio(){ player.pause(); state.playing = null; setPlayIcons(); }
player.addEventListener('play', setPlayIcons); player.addEventListener('pause', setPlayIcons); player.addEventListener('ended', setPlayIcons);
player.addEventListener('timeupdate', () => {
  const p = player.duration ? (player.currentTime / player.duration) * 100 : 0;
  if (state.playing === 'preview'){ $('#pv-bar').style.width = p + '%'; if (!state.duration && player.duration) { state.duration = player.duration; $('#pv-dur').textContent = fmtTime(player.duration); } }
  const el = state.playing && $(`.song[data-key="${state.playing}"] .pbar i`); if (el) el.style.width = p + '%';
});

/* ---------- loading ---------- */
async function fetchSite(urls, test){
  for (const u of urls){
    try { const r = await fetch(u, { cache:'no-store' }); if (r.ok){ const t = await r.text(); if (test.test(t)) return t; } } catch {}
  }
  throw new Error('unreachable');
}
async function loadText(kind){
  const path = { songs: cfg.songsPath, icons: cfg.iconsPath, lyrics: cfg.lyricsPath, models: cfg.modelsPath, blog: cfg.blogPath }[kind], test = { blog: /class\s*=\s*["'][^"']*\bpost\b/i, models: /class\s*=\s*["']model\b/i, songs: /<ul[^>]*class\s*=\s*["'][^"']*\bsong\b/i, icons: /class\s*=\s*["']artist\b/i, lyrics: /class\s*=\s*["']lyric\b/i }[kind];
  if (signedIn()){ const { text } = await gh.getFile(path, cfg.branch); return { text, source:'github' }; }
  return { text: await fetchSite(SITE[kind], test), source:'site' };
}
async function loadRoster(){
  let list = [], text = '';
  try { text = (await loadText('icons')).text; list = parseRoster(text); } catch {}
  setRoster(list, text);
}
function setRoster(list, text){
  state.roster = list; state.rosterRaw = {};
  findArtistBlocks(text || '').forEach(b => { state.rosterRaw[b.id] = b.raw; });
  $('#roster-list').innerHTML = state.roster.map(a => `<option value="${esc(a.name)}">`).join('');
  renderRoster(); renderPreview(); renderArtists();
}
async function loadCatalog(){
  state.reorder = null;
  if (state.view === 'catalog') renderCatalogSkeleton();
  try {
    const { text, source } = await loadText('songs');
    state.catalog = { text, songs: parseCatalog(text), source, error:'' };
  } catch (e){
    state.catalog = { text:'', songs:[], source:'', error: e.message === 'unreachable' ? 'Couldn’t reach the live catalog from here. Sign in from Settings.' : e.message };
  }
  updateConn(); renderCatalog(); renderSuggest(); renderPreview(); renderArtists(); if (state.shelfPaint) state.shelfPaint();
  if (signedIn() && state.catalog.source === 'github') loadPRs();
}
async function loadPRs(){
  state.prsLoading = true; if (state.prPaint) state.prPaint();
  try { const all = await gh.listPRs(); state.allPrs = all.filter(p => p.head && (isIcon() ? String(p.head.ref).startsWith(`icon/${state.auth.artistId}/`) : /^songcoder\//.test(p.head.ref))).slice(0, 50); state.iconPrs = isAdmin() ? all.filter(p => p.head && /^icon\//.test(p.head.ref)) : []; } catch { state.allPrs = []; state.iconPrs = []; }
  state.prsLoading = false; state.prs = state.allPrs.filter(p => prState(p) === 'open');
  homePaint(); renderPRs(); paintPrCount(); paintReviewCount(); iconResultToasts(); if (state.prPaint) state.prPaint(); if (state.reviewPaint) state.reviewPaint(); rvCheckNew();
}
function updateConn(){
  const c = $('#conn'), t = $('#conn-text'), src = state.catalog.source;
  const st = src === 'github' ? 'github' : src === 'site' ? 'site' : 'offline';
  c.dataset.state = st; c.classList.toggle('icon', isIcon());
  t.textContent = st === 'github' ? (isIcon() ? `${myName()} · Icon` : `${cfg.owner}/${cfg.repo} · ${cfg.branch}`) : st === 'site' ? 'Read-only · treesh.app' : (signedIn() ? 'GitHub error' : 'Not signed in');
  c.title = state.catalog.error || t.textContent; c.dataset.short = st === 'github' ? (isIcon() ? 'Icon' : 'GitHub') : st === 'site' ? 'Site' : 'Offline';
  $('#cat-count').textContent = state.catalog.songs.length || '··';
}

/* ---------- catalog view ---------- */
function renderCatalogSkeleton(){ $('#cat-grid').innerHTML = Array.from({ length: 8 }, () => '<div class="skel"></div>').join(''); }
function renderPRs(){
  $('#prs').hidden = !state.prs.length;
  $('#prs-list').innerHTML = state.prs.map(p => `<a class="pr" href="${esc(p.html_url)}" target="_blank" rel="noopener" data-testid="pending-pr-${p.number}"><span class="n">#${p.number}</span>${esc(p.title)}${icon('arrow-up-right')}</a>`).join('');
  icons();
}
function renderCatalog(){
  const c = state.catalog, canEdit = c.source === 'github', ro = !!state.reorder;
  $('#cat-grid').hidden = ro; $('#cat-list').hidden = !ro; $('#reorder-bar').hidden = !ro; $('#ro-head').hidden = !ro; $('.cat-tools').hidden = ro;
  if (ro) return renderReorder();
  $('#ro-notice').hidden = canEdit || (!c.source && !c.error);
  $('#ro-text').textContent = c.error || 'Read-only view from treesh.app. Sign in from Settings to edit or delete songs.';
  const artists = [...new Set(c.songs.map(s => s.artist).filter(Boolean).map(a => a))].sort((a, b) => a.localeCompare(b));
  const genres = [...new Set(c.songs.map(s => s.genre).filter(Boolean))].sort((a, b) => a.localeCompare(b));
  const fill = (sel, list, first) => { const v = sel.value; sel.innerHTML = `<option value="">${first}</option>` + list.map(x => `<option value="${esc(x)}">${esc(x)}</option>`).join(''); sel.value = list.includes(v) ? v : ''; };
  fill($('#cat-artist'), artists, 'All artists'); fill($('#cat-genre'), genres, 'All genres');
  const q = normKey($('#cat-search').value), fa = $('#cat-artist').value, fg = $('#cat-genre').value, sort = $('#cat-sort').value;
  let list = c.songs.filter(s => mine(s) && (!fa || s.artist === fa) && (!fg || s.genre === fg) && (!q || normKey([s.title, s.artist, s.featuring, s.h3, s.genre, s.producer, s.writtenBy, s.album].join(' ')).includes(q)));
  if (sort === 'az') list = [...list].sort((a, b) => a.title.localeCompare(b.title));
  if (sort === 'artist') list = [...list].sort((a, b) => a.artist.localeCompare(b.artist) || a.title.localeCompare(b.title));
  if (!c.songs.length){
    $('#cat-grid').innerHTML = `<div class="empty" data-testid="catalog-empty">${icon(c.error ? 'cloud-off' : 'music-4')}<b>${c.error ? 'Catalog unavailable' : 'No songs yet'}</b><span>${esc(c.error || 'Add the first one from Compose.')}</span>${c.error ? '<button class="btn btn-sm" data-open-settings data-testid="catalog-empty-settings-btn">Open settings</button>' : ''}</div>`;
    return icons();
  }
  if (isIcon() && !c.songs.some(mine)){ $('#cat-grid').innerHTML = `<div class="empty" data-testid="catalog-icon-empty">${icon('music-4')}<b>No songs linked to you yet</b><span>Add one from Compose with ${esc(myName())} as the main or featured artist.</span></div>`; return icons(); }
  if (!list.length){ $('#cat-grid').innerHTML = `<div class="empty" data-testid="catalog-no-results">${icon('search-x')}<b>No matches</b><span>Try another search or filter.</span></div>`; return icons(); }
  $('#cat-grid').innerHTML = list.map((s, i) => {
    const key = 's' + s.index;
    return `<article class="song" data-key="${key}" data-i="${s.index}" style="animation-delay:${Math.min(i, 16) * 25}ms" data-testid="catalog-song-card">
      <div class="cv">${s.cover ? `<img src="${esc(s.cover)}" alt="" loading="lazy">` : ''}<span class="idx">${String(s.index + 1).padStart(2, '0')}</span>
        <div class="acts"><button class="icon-btn play" data-act="play" title="Play" data-testid="catalog-play-btn">${icon('play')}</button><div class="grp">
          <button class="icon-btn" data-act="pin" title="Pin to top" data-testid="catalog-pin-btn">${icon('pin')}</button>
          <button class="icon-btn" data-act="edit" title="Edit" data-testid="catalog-edit-btn">${icon('pencil')}</button>
          <button class="icon-btn" data-act="dup" title="Duplicate as new song" data-testid="catalog-duplicate-btn">${icon('copy-plus')}</button>
          <button class="icon-btn danger" data-act="delete" title="Delete" data-testid="catalog-delete-btn">${icon('trash-2')}</button></div></div></div>
      <div class="pbar"><i></i></div>
      <div class="inf"><h3 title="${esc(s.title)}" data-testid="catalog-song-title">${esc(s.title)}</h3><p>${esc(s.h3 || s.artist)}</p>
        <div class="row">${s.genre ? `<span class="g">${esc(s.genre)}</span>` : ''}${isUpcoming(s.release) ? dropBadge(s.release, 'catalog-soon-badge') : ''}${s.explicit ? '<span class="badge e">E</span>' : ''}${s.exclusive ? '<span class="badge x">EXCL</span>' : ''}${s.treeshchoice ? `<span class="badge">${icon('sparkles')}</span>` : ''}${hasDraft(editKey(s)) ? `<span class="badge draft" title="Unsaved edits kept in this browser" data-testid="catalog-draft-badge">${icon('pencil-line')}Draft</span>` : ''}</div>${isUpcoming(s.release) ? `<span class="cd" data-countdown="${esc(s.release)}" data-testid="catalog-countdown">Drops in ${countdown(s.release)}</span>` : ''}</div>
    </article>`;
  }).join('');
  setPlayIcons();
}
function requireGitHub(){
  if (state.catalog.source === 'github' || signedIn()) return true;
  modal({ title:'Sign in first', ico:'shield-check', body:'<p>Editing, deleting and uploading write to your repo through the secure M.A.D. server. Sign in with your passcode in Settings. Your GitHub token stays on the server.</p>', actions:[{ label:'Not now', testid:'connect-later-btn' }, { label:'Sign in', kind:'btn-primary', icon:'settings-2', testid:'connect-open-settings-btn', onClick: c => { c(); openSettings(); } }], testid:'connect-github-modal' });
  return false;
}
function startEdit(s){
  if (!requireGitHub()) return;
  if (!mine(s)) return toast('Icons can only edit their own songs. Ask Treesh admin to add you to this one.', 'bad', 5000);
  writeDraft(); stopAudio(); clearMedia();
  const featured = splitNames(s.featuring);
  state.editing = s;
  fillForm({ 'f-title': s.title, 'f-artist': s.artist, 'f-genre': s.genre, 'f-mood': s.mood, 'f-date': s.date, 'f-album': s.album, 'f-written': s.writtenBy, 'f-producer': s.producer, 'f-mixer': s.mixer, 'f-videographer': s.videographer, 'f-cover': s.cover, 'f-mp3': s.mp3, 'f-video': s.video, 'f-bio': s.bio, 'f-label': s.label, 'f-release': isoToLocal(s.release), featured, explicit: s.explicit, exclusive: s.exclusive, treeshchoice: s.treeshchoice });
  const auto = autoIds();
  state.manualIds = s.ids.split(',').map(x => x.trim()).filter(x => x && !auto.includes(x));
  if (!['', 'fave', 'exclusive'].includes(s.label)){ const o = document.createElement('option'); o.value = o.textContent = s.label; $('#f-label').appendChild(o); $('#f-label').value = s.label; }
  showErrors({}); setEditUI(); refreshAll();
  state.editBase = JSON.stringify(snapshot());
  const dr = safeJSON(localStorage.getItem(editKey(s)));
  if (dr.savedAt){ fillForm(dr); refreshAll(); toast(`Restored your unsaved edits from ${when(dr.savedAt)}.`, 'info', 4000); }
  composeLyrics(s);
  paintDraft(); switchView('compose'); window.scrollTo({ top:0, behavior:'smooth' });
}
function exitEdit(keep = true){
  if (!state.editing) return;
  if (keep) writeDraft(); else localStorage.removeItem(editKey(state.editing));
  state.editing = null; state.editBase = null; setEditUI(); const d = safeJSON(localStorage.getItem(DRAFT_KEY)); fillForm(d); clearMedia(); showErrors({}); refreshAll(); paintDraft(); renderCatalog(); composeLyrics(null);
}
async function cancelEdit(){
  if (JSON.stringify(snapshot()) !== state.editBase && !(await confirmModal({ title:'Discard your edits?', ico:'undo-2', tone:'danger', testid:'discard-edits-modal', body:'<p>Your unsaved changes to this song will be cleared. The catalog version stays as it is.</p>', ok:'Discard edits', okKind:'btn-danger', okIcon:'trash-2' }))) return;
  exitEdit(false);
}
function setEditUI(){
  const e = state.editing;
  $('#edit-banner').hidden = !e;
  if (e){ $('#edit-name').textContent = `${e.title} · ${e.artist}`; $('#edit-cover').src = e.cover || ''; }
  $('#compose-eyebrow').textContent = e ? 'Edit mode' : 'New release';
  $('#compose-title').textContent = e ? 'Fine-tune this track.' : 'Drop a song into the Woodz.';
  $('#publish-label').textContent = isIcon() ? (e ? 'Send changes for review' : 'Send for review') : e ? 'Save changes' : 'Upload to catalog';
  $('#tab-compose-label').textContent = e ? 'Editing' : 'Compose';
}
async function deleteSong(s){
  if (!requireGitHub()) return;
  if (!mine(s)) return toast('Icons can only edit their own songs. Ask Treesh admin to add you to this one.', 'bad', 5000);
  const live = cfg.mode === 'live';
  const ok = await confirmModal({ title:`Remove “${s.title}”?`, ico:'trash-2', tone:'danger', testid:'delete-confirm-modal', body:`<p>${esc(s.h3 || s.artist)}</p><p>${live ? 'This goes <b>live immediately</b>. The song disappears from Treesh after Netlify redeploys.' : isIcon() ? 'Treesh admin reviews the removal first. The song stays live until it’s approved.' : 'A <b>pull request</b> will be opened. The song stays live until you merge it.'}</p>`, ok: live ? 'Delete now' : isIcon() ? 'Send for review' : 'Open removal PR', okKind:'btn-danger', okIcon:'trash-2' });
  if (!ok) return;
  toast(live ? 'Removing song…' : 'Opening pull request…', 'info', 2000);
  try { const r = await commitChange({ kind:'delete', target:s, title:s.title, artist:s.artist }); done(r, 'delete', s.title); }
  catch (e){ failModal(e); }
}

/* ---------- reorder ---------- */
let sortable = null;
function startReorder(){
  if (!requireGitHub() || !state.catalog.songs.length) return;
  stopAudio();
  state.reorder = { order: state.catalog.songs.map(s => s.index) };
  renderCatalog();
}
function cancelReorder(){ state.reorder = null; renderCatalog(); }
const movedCount = () => state.reorder.order.filter((idx, pos) => idx !== pos).length;
function renderReorder(){
  const list = $('#cat-list');
  list.innerHTML = state.reorder.order.map((idx, pos) => {
    const s = state.catalog.songs[idx];
    return `<li class="ro-row ${idx !== pos ? 'moved' : ''}" data-i="${idx}" data-testid="reorder-row"><button type="button" class="handle" title="Drag to move" aria-label="Drag ${esc(s.title)}" data-testid="reorder-handle">${icon('grip-vertical')}</button><span class="pos">${String(pos + 1).padStart(2, '0')}</span><img ${s.cover ? `src="${esc(s.cover)}"` : ''} alt="" loading="lazy"><div class="t"><b data-testid="reorder-row-title">${esc(s.title)}</b><small>${esc(s.h3 || s.artist)}</small></div><div class="mv"><button type="button" class="icon-btn" data-mv="top" title="Move to top" data-testid="reorder-top-btn">${icon('arrow-up-to-line')}</button><button type="button" class="icon-btn" data-mv="up" title="Move up" data-testid="reorder-up-btn">${icon('chevron-up')}</button><button type="button" class="icon-btn" data-mv="down" title="Move down" data-testid="reorder-down-btn">${icon('chevron-down')}</button></div></li>`;
  }).join('');
  const n = movedCount();
  $('#ro-moved').textContent = n; $('#ro-save').disabled = !n || state.busy;
  icons();
  if (window.Sortable && !sortable) sortable = window.Sortable.create(list, { handle:'.handle', animation:180, ghostClass:'ro-ghost', chosenClass:'ro-chosen', onEnd: () => { if (!state.reorder) return; state.reorder.order = $$('.ro-row', list).map(r => +r.dataset.i); renderReorder(); } });
}
function moveRow(btn){
  const row = btn.closest('.ro-row'), o = state.reorder.order, from = o.indexOf(+row.dataset.i);
  const to = btn.dataset.mv === 'top' ? 0 : btn.dataset.mv === 'up' ? from - 1 : from + 1;
  if (to < 0 || to >= o.length || to === from) return;
  o.splice(to, 0, o.splice(from, 1)[0]);
  renderReorder();
  const moved = $(`.ro-row[data-i="${row.dataset.i}"]`); if (moved) moved.scrollIntoView({ block:'nearest', behavior:'smooth' });
}
async function saveReorder(){
  const moved = movedCount(); if (!moved || state.busy) return;
  const songs = state.reorder.order.map(i => state.catalog.songs[i]);
  const btn = $('#ro-save'), lbl = $('#ro-save-label');
  state.busy = true; btn.disabled = true;
  try {
    const r = await commitChange({ kind:'reorder', order: songs.map(s => s.raw), titles: songs.map(s => `${s.title} — ${s.h3 || s.artist}`), moved }, null, s => { lbl.textContent = s; });
    state.reorder = null; renderCatalog(); done(r, 'reorder', '');
    if (r.mode === 'live') setTimeout(loadCatalog, 800);
  } catch (e){ failModal(e); }
  finally { state.busy = false; btn.disabled = false; setMode(cfg.mode); }
}

/* ---------- shared raw helpers ---------- */
function commentRanges(text){ const r = [], re = /<!--[\s\S]*?-->/g; let m; while ((m = re.exec(text))) r.push([m.index, m.index + m[0].length]); return r; }
const inRanges = (rs, i) => rs.some(([a, b]) => i >= a && i < b);
function replaceRaw(text, raw, next){
  const idx = raw ? text.indexOf(raw) : -1;
  if (idx < 0) throw new Error('This changed on GitHub since you loaded it. Refresh and try again.');
  const after = text.slice(idx + raw.length);
  return next != null ? text.slice(0, idx) + next + after : text.slice(0, idx).replace(/[ \t]*$/, '') + after.replace(/^[ \t]*\r?\n/, '');
}
function findArtistBlocks(text){
  const cr = commentRanges(text), out = [], re = /<article\b(?:[^>"']|"[^"]*"|'[^']*')*>[\s\S]*?<\/article>/gi; let m;
  while ((m = re.exec(text))){
    if (inRanges(cr, m.index) || !/class\s*=\s*["'][^"']*\bartist\b/i.test(m[0].slice(0, m[0].indexOf('>')))) continue;
    const id = (m[0].match(/data-artist-id\s*=\s*"([^"]*)"/i) || [])[1];
    if (id) out.push({ id: id.trim(), raw: m[0] });
  }
  return out;
}
function rawAttrs(raw){ const t = document.createElement('template'); t.innerHTML = raw; const el = t.content.firstElementChild, o = {}; if (el) for (const a of el.attributes) o[a.name.toLowerCase()] = a.value; return o; }

/* ---------- artists ---------- */
const nextArtistId = roster => String(roster.reduce((m, a) => Math.max(m, parseInt(a.id, 10) || 0), 0) + 1);
const KNOWN_A = new Set(['class','data-artist-id','data-name','data-artist-sort','data-bg','data-location','data-state','data-birthday','data-bio','data-bg-pos','data-bg-pos-mobile','data-cashapp']);
function buildArtistBlock(a, orig){
  const at = ['class="artist"', `data-artist-id="${esc(a.id)}"`, `data-name="${esc(a.name)}"`, 'data-artist-sort="[data-artist-id]"', `data-bg="${esc(a.bg || a.photo)}"`];
  if (a.location) at.push(`data-location="${esc(a.location)}"`);
  if (a.state) at.push(`data-state="${esc(a.state)}"`); if (a.birthday) at.push(`data-birthday="${esc(a.birthday)}"`);
  at.push(`data-bio="${esc(a.bio)}"`, `data-bg-pos="${esc(a.bgPos || 'center center')}"`); if (a.bgPosMobile) at.push(`data-bg-pos-mobile="${esc(a.bgPosMobile)}"`);
  if (a.cashapp) at.push(`data-cashapp="${esc(a.cashapp)}"`);
  if (orig) Object.entries(orig).forEach(([k, v]) => { if (!KNOWN_A.has(k)) at.push(`${k}="${esc(v)}"`); });
  return `<article ${at.join(' ')}>
                      <div class="artist__thumbnail">
                        <img class="artist__blur" src="${esc(a.photo)}" alt="Artist" />
                        <img class="artist__image" src="${esc(a.photo)}" alt="Artist" />
                        <div class="artist__ring"></div>
                        <div class="artist__ring artist__ring--outer"></div>
                      </div>
                      <div class="artist__label">
                        <p>${escText(a.name)}</p>
                        <p class="capital">${escText(a.role || 'Music Artist')}</p>
                      </div>
                    </article>`;
}
function insertArtist(text, block){
  const m = text.match(/<article\b[^>]*class\s*=\s*["'][^"']*\bartist\b/i);
  const pos = m ? text.lastIndexOf('\n', m.index - 1) + 1 : 0;
  return text.slice(0, pos) + block + '\n\n' + text.slice(pos);
}
function renderArtists(){
  $('#art-count').textContent = state.roster.length || '··';
  const pxN = state.roster.filter(a => hasPx(a.bgPos) || hasPx(a.bgPosMobile)).length;
  $('#art-fix').hidden = !pxN;
  $('#art-fix-text').textContent = `${pxN} banner${pxN === 1 ? ' uses' : 's use'} old pixel positions, which can push the photo out of frame on treesh.app. Convert them to percentages that keep each photo filling its banner.`;
  const counts = {};
  state.catalog.songs.forEach(s => s.ids.split(',').map(x => x.trim()).filter(Boolean).forEach(id => { counts[id] = (counts[id] || 0) + 1; }));
  const bgUrl = u => `background-image:url(&quot;${esc(u)}&quot;)`;
  const aq = normKey($('#art-search').value), alist = state.roster.filter(a => (!isIcon() || a.id === state.auth.artistId) && (!aq || normKey(Object.values(a).join(' ')).includes(aq)));
  $('#art-grid').innerHTML = state.roster.length ? (alist.length ? '' : `<div class="empty" data-testid="artists-no-results">${icon('search-x')}<b>No matches</b><span>Try another name.</span></div>`) + alist.map((a, i) => `<article class="artist-card" style="animation-delay:${Math.min(i, 12) * 30}ms" data-testid="artist-card-${esc(a.id)}"><div class="bg" data-zoom-bg data-testid="artist-card-banner" style="${bgUrl(a.bg || a.image)};background-position:${pctPos(a.bgPos).join('% ')}%"></div><div class="a-acts"><button class="icon-btn" data-aact="edit" data-id="${esc(a.id)}" title="Edit" data-testid="artist-edit-btn">${icon('pencil')}</button><button class="icon-btn danger" data-aact="delete" data-id="${esc(a.id)}" title="Remove" data-testid="artist-delete-btn">${icon('trash-2')}</button></div><div class="ph" data-zoom-bg data-testid="artist-card-photo" style="${bgUrl(a.image)}"></div><h3 data-testid="artist-card-name">${esc(a.name)}</h3><p class="role">${esc(a.role)}</p><div class="meta"><span class="id">#${esc(a.id)}</span>${a.location ? `<span>${icon('map-pin')}${esc(a.location)}</span>` : ''}${a.cashapp ? `<span>${icon('dollar-sign')}${esc(a.cashapp)}</span>` : ''}</div><p class="songs">${counts[a.id] || 0} song${counts[a.id] === 1 ? '' : 's'}</p></article>`).join('')
    : `<div class="empty" data-testid="artists-empty">${icon('users-round')}<b>Roster not loaded</b><span>Sign in from Settings, or open this tool on treesh.app.</span><button class="btn btn-sm" data-open-settings data-testid="artists-empty-settings-btn">Open settings</button></div>`;
  icons();
}
function wireMiniDrop(kind, local, onChange){
  const d = $('#a-drop-' + kind), inp = $('#a-file-' + kind), url = $('#a-' + kind), st = $('.mini-status', d);
  const setStatus = (cls, ic, msg) => { st.innerHTML = statusHtml(cls, ic, msg, `artist-${kind}-status`); icons(); };
  const handle = async file => {
    if (!file || !/^image\//.test(file.type)) return toast('That doesn’t look like an image.', 'bad');
    if (local[kind]) URL.revokeObjectURL(local[kind]);
    local[kind] = URL.createObjectURL(file);
    d.style.backgroundImage = `url("${local[kind]}")`; d.classList.add('has-file'); onChange();
    if (!cloudReady()) return setStatus('warn', 'info', 'Preview only. Paste a link below.');
    setStatus('', 'eq', 'Uploading… 0%');
    try { url.value = await cloudUpload(file, 'image', p => setStatus('', 'eq', `Uploading… ${Math.round(p * 100)}%`)); setStatus('ok', 'check-circle-2', 'Uploaded & linked'); onChange(); }
    catch (e){ setStatus('bad', 'alert-circle', e.message); }
  };
  d.addEventListener('click', () => inp.click());
  d.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); inp.click(); } });
  inp.addEventListener('change', () => { handle(inp.files[0]); inp.value = ''; });
  ['dragenter','dragover'].forEach(ev => d.addEventListener(ev, e => { e.preventDefault(); d.classList.add('over'); }));
  ['dragleave','drop'].forEach(ev => d.addEventListener(ev, e => { e.preventDefault(); d.classList.remove('over'); }));
  d.addEventListener('drop', e => handle(e.dataTransfer.files[0]));
  const sync = () => { if (local[kind]) return; const v = url.value.trim(), ok = isUrl(v); d.style.backgroundImage = ok ? `url("${v.replace(/"/g, '%22')}")` : ''; d.classList.toggle('has-file', ok); };
  url.addEventListener('input', sync); sync();
}
function openArtistDrawer(ed){
  if (isIcon() && (!ed || ed.id !== state.auth.artistId)) return toast('Icons can only edit their own profile.', 'bad');
  if (!requireGitHub()) return;
  if (ed && !state.rosterRaw[ed.id]) return toast('Couldn’t find this artist in the file. Refresh and try again.', 'bad');
  const root = $('#drawer-root');
  root.innerHTML = ''; root.appendChild($('#tpl-artist').content.cloneNode(true));
  if (ed){
    $('.drawer', root).dataset.edit = '1'; $('.drawer-head h2', root).textContent = 'Edit artist';
    [['a-name', ed.name], ['a-role', ed.role], ['a-location', ed.location], ['a-state', ed.state], ['a-birthday', ed.birthday], ['a-photo', ed.image], ['a-bg', ed.bg === ed.image ? '' : ed.bg], ['a-bgpos', ed.bgPos], ['a-bgpos-m', ed.bgPosMobile], ['a-bio', ed.bio], ['a-cashapp', ed.cashapp]].forEach(([id, v]) => { $('#' + id).value = v || ''; });
  }
  const close = () => { root.innerHTML = ''; document.removeEventListener('keydown', onKey); };
  const onKey = e => { if (e.key === 'Escape') close(); };
  document.addEventListener('keydown', onKey);
  $$('[data-close]', root).forEach(b => b.addEventListener('click', close));
  $('#a-id').textContent = '#' + (ed ? ed.id : nextArtistId(state.roster));
  const local = { photo:'', bg:'' };
  const read = () => ({ name: val('a-name'), role: val('a-role') || 'Music Artist', location: val('a-location'), state: val('a-state'), birthday: val('a-birthday'), photo: val('a-photo'), bg: val('a-bg'), bgPos: val('a-bgpos') || 'center center', bgPosMobile: val('a-bgpos-m'), bio: $('#a-bio').value.replace(/\r\n/g, '\n').trim(), cashapp: val('a-cashapp').replace(/^\$/, '') });
  let ppA = null;
  setTimeout(() => { ppA = mountProfilePreview($('#a-pp'), () => { const a = read(), ph = isUrl(a.photo) ? a.photo : local.photo, bg = isUrl(a.bg) ? a.bg : (local.bg || ph); return { bg, photo: ph, name: a.name || 'New artist', kick: a.role, loc: a.location, bio: a.bio, posD: a.bgPos, posM: a.bgPosMobile, stats: [[ed ? state.catalog.songs.filter(x => x.ids.split(',').map(y => y.trim()).includes(ed.id)).length : 0, 'Tracks'], ['0', 'Your plays'], ['0', 'Liked']] }; }, { mobile: () => $('#a-bgpos-m'), desktop: () => $('#a-bgpos') }); posChips($('#a-bgpos-m'), 'artist-bgpos-mobile'); }, 0);
  const preview = () => {
    const a = read(), ph = isUrl(a.photo) ? a.photo : local.photo, bg = isUrl(a.bg) ? a.bg : (local.bg || ph);
    $('#a-hero').style.backgroundImage = bg ? `url("${bg}")` : ''; $('#a-hero').style.backgroundPosition = pctPos(a.bgPos).join('% ') + '%';
    $('#a-ph').style.backgroundImage = ph ? `url("${ph}")` : '';
    $('#a-pv-name').textContent = a.name || 'New artist';
    $('#a-pv-sub').textContent = [a.role, a.location].filter(Boolean).join(' · ');
    $('#a-bio-count').textContent = `${a.bio.length} chars`;
    if (ppA) ppA();
    $$('[data-bgpos]', root).forEach(b => b.classList.toggle('on', b.dataset.bgpos === a.bgPos));
    if ($('#a-code-panel').classList.contains('open')) $('#a-code').innerHTML = highlight(artistCode());
  };
  const artistCode = () => buildArtistBlock({ ...read(), id: ed ? ed.id : nextArtistId(state.roster) }, ed ? rawAttrs(state.rosterRaw[ed.id]) : null);
  $('#a-code-toggle').addEventListener('click', e => {
    if (e.target.closest('#a-copy')) return copyText(artistCode(), 'Artist code copied.');
    $('#a-code-panel').classList.toggle('open'); preview();
  });
  wireMiniDrop('photo', local, preview); wireMiniDrop('bg', local, preview);
  $('.drawer-body', root).addEventListener('input', e => { const fl = e.target.closest('.field'); if (fl) fl.classList.remove('invalid'); preview(); });
  $$('[data-bgpos]', root).forEach(b => b.addEventListener('click', () => { $('#a-bgpos').value = b.dataset.bgpos; preview(); }));
  $('#a-save').addEventListener('click', async () => {
    if (state.busy) return;
    const a = read(), e = {};
    if (!a.name) e.name = 'Every artist needs a name.'; else if (rosterByName(a.name) && (!ed || rosterByName(a.name).id !== ed.id)) e.name = `${a.name} is already on the roster.`;
    if (!a.photo) e.photo = local.photo ? 'Paste a hosted link for this photo, or set up Cloudinary.' : 'Add a profile photo link, or drop an image.'; else if (!isUrl(a.photo)) e.photo = 'Needs to be a public https:// link.';
    if (a.bg && !isUrl(a.bg)) e.bg = 'Needs to be a public https:// link.';
    $$('.field[data-af]', root).forEach(fl => { fl.classList.toggle('invalid', !!e[fl.dataset.af]); const p = $('.err', fl); if (p) p.textContent = e[fl.dataset.af] || ''; });
    if (Object.keys(e).length) return toast('Fix the highlighted fields.', 'bad');
    const btn = $('#a-save'), lbl = $('#a-save-label');
    state.busy = true; btn.disabled = true;
    let newId = '';
    try {
      a.bgPos = await pctString(a.bgPos, a.bg || a.photo, 'desktop'); if (a.bgPosMobile) a.bgPosMobile = await pctString(a.bgPosMobile, a.bg || a.photo, 'mobile');
      const raw = ed && state.rosterRaw[ed.id];
      const r = ed ? await commitFile({ path: cfg.iconsPath, message: `Update artist: ${a.name}`, branchKey: `artist-edit-${slug(a.name).slice(0, 40)}`, body: `Updates artist #${ed.id} in \`${cfg.iconsPath}\`.\n\n_Submitted with Treesh M.A.D._`, apply: t => replaceRaw(t, raw, buildArtistBlock({ ...a, id: ed.id }, rawAttrs(raw))) }, s => { lbl.textContent = s; })
      : await commitFile({ path: cfg.iconsPath, message: `Add artist: ${a.name}`, branchKey: `artist-${slug(a.name).slice(0, 40)}`,
        body: `Adds a new artist to \`${cfg.iconsPath}\`.\n\n| Field | Value |\n|---|---|\n${[['Name', a.name], ['Role', a.role], ['Location', a.location], ['Cash App', a.cashapp && '$' + a.cashapp], ['Photo', a.photo], ['Background', a.bg]].filter(r => r[1]).map(([k, v]) => `| ${k} | ${String(v).replace(/\|/g, '\\|')} |`).join('\n')}\n\n<img src="${a.photo}" width="140">\n\n${a.bio}\n\n_Submitted with Treesh M.A.D._`,
        apply: t => { newId = nextArtistId(parseRoster(t)); return insertArtist(t, buildArtistBlock({ ...a, id: newId })); } }, s => { lbl.textContent = s; });
      close(); done(r, ed ? 'artist-edit' : 'artist', `${a.name} (#${ed ? ed.id : newId})`);
    } catch (err){ failModal(err); }
    finally { state.busy = false; if (document.body.contains(btn)){ btn.disabled = false; setMode(cfg.mode); } }
  });
  setMode(cfg.mode); preview(); icons();
  setTimeout(() => $('#a-name').focus(), 300);
}

async function fixBannerPositions(){
  if (state.busy || !requireGitHub()) return;
  const btn = $('#art-fix-btn'), todo = state.roster.filter(a => hasPx(a.bgPos) || hasPx(a.bgPosMobile)), map = {};
  state.busy = true; btn.disabled = true; btn.textContent = 'Measuring photos…';
  try {
    for (const a of todo){ const url = a.bg || a.image; map[a.id] = { d: await pctString(a.bgPos, url, 'desktop'), m: a.bgPosMobile && await pctString(a.bgPosMobile, url, 'mobile') }; }
    const setAttr = (raw, name, v) => raw.replace(new RegExp(`(\\s${name}\\s*=\\s*")[^"]*(")`, 'i'), (_, a, b) => a + esc(v) + b);
    const r = await commitFile({ path: cfg.iconsPath, message: `Fix banner positions for ${todo.length} artist${todo.length === 1 ? '' : 's'}`, branchKey: 'banner-positions',
      body: `Converts old pixel banner offsets to percentages so every photo fills its banner on treesh.app.\n\n| Artist | Desktop | Phone |\n|---|---|---|\n${todo.map(a => `| ${a.name} | ${a.bgPos} → ${map[a.id].d} | ${hasPx(a.bgPosMobile) ? `${a.bgPosMobile} → ${map[a.id].m}` : a.bgPosMobile || '—'} |`).join('\n')}\n\n_Submitted with Treesh M.A.D._`,
      apply: t => { let out = t; findArtistBlocks(t).forEach(b => { const c = map[b.id]; if (!c) return; let nb = setAttr(b.raw, 'data-bg-pos', c.d); if (c.m) nb = setAttr(nb, 'data-bg-pos-mobile', c.m); out = out.replace(b.raw, () => nb); }); return out; } },
      st => { btn.textContent = st; });
    done(r, 'artist-edit', `${todo.length} banner position${todo.length === 1 ? '' : 's'}`);
  } catch (err){ failModal(err); }
  finally { state.busy = false; btn.disabled = false; btn.textContent = 'Fix all banners'; }
}
async function deleteArtist(a){
  if (!requireGitHub()) return;
  const raw = state.rosterRaw[a.id]; if (!raw) return toast('Couldn’t find this artist in the file. Refresh and try again.', 'bad');
  const linked = state.catalog.songs.filter(s => s.ids.split(',').map(x => x.trim()).includes(a.id)).length, live = cfg.mode === 'live';
  const ok = await confirmModal({ title:`Remove ${a.name}?`, ico:'user-x', tone:'danger', testid:'artist-delete-confirm-modal', body:`<p>Profile #${esc(a.id)} comes off the Treesh roster.</p>${linked ? `<p><b>${linked} song${linked === 1 ? '' : 's'}</b> still link to #${esc(a.id)}. They keep playing but won’t show on a profile.</p>` : ''}<p>${live ? 'This goes <b>live immediately</b>.' : 'A <b>pull request</b> will be opened for review.'}</p>`, ok: live ? 'Remove now' : 'Open removal PR', okKind:'btn-danger', okIcon:'trash-2' });
  if (!ok) return;
  try { const r = await commitFile({ path: cfg.iconsPath, message: `Remove artist: ${a.name}`, branchKey: `artist-delete-${slug(a.name).slice(0, 40)}`, body: `Removes artist #${a.id} (${a.name}) from \`${cfg.iconsPath}\`.\n\n_Submitted with Treesh M.A.D._`, apply: t => replaceRaw(t, raw, null) }); done(r, 'artist-delete', a.name); }
  catch (e){ failModal(e); }
}
async function pinSong(s){
  if (!requireGitHub() || state.busy) return;
  if (s.index === 0) return toast('Already at the top of Treesh.', 'info');
  state.busy = true;
  toast(cfg.mode === 'live' ? `Pinning “${s.title}” to the top…` : 'Opening pull request…', 'info', 2200);
  const songs = [s, ...state.catalog.songs.filter(x => x !== s)];
  try { const r = await commitChange({ kind:'reorder', pin: s.title, order: songs.map(x => x.raw), titles: songs.map(x => `${x.title} — ${x.h3 || x.artist}`), moved: s.index + 1 }); done(r, 'pin', s.title); if (r.mode === 'live') setTimeout(loadCatalog, 800); }
  catch (e){ failModal(e); }
  finally { state.busy = false; }
}

/* ---------- lyrics ---------- */
state.lyrics = { text:'', blocks:[], source:'' }; state.lyr = null;
const parseTc = v => { v = String(v || '').trim(); if (!v) return null; const p = v.split(':').map(Number); if (p.some(isNaN)) return null; return p.length === 3 ? p[0] * 3600 + p[1] * 60 + p[2] : p.length === 2 ? p[0] * 60 + p[1] : p[0]; };
const fmtTc = t => { if (t == null || !isFinite(t)) return ''; t = Math.round(t * 100) / 100; const m = Math.floor(t / 60); return `${String(m).padStart(2, '0')}:${(t - m * 60).toFixed(2).padStart(5, '0')}`; };
const isHdr = tx => /^\[.+\]$/.test(String(tx).trim());
function parseLyricBlock(b){
  const t = document.createElement('template'); t.innerHTML = b.raw; const el = t.content.firstElementChild;
  const lines = [...el.querySelectorAll('p')].filter(p => !p.closest('.metadata')).map(p => ({ text: p.textContent.replace(/\s+/g, ' ').trim(), t: parseTc(p.getAttribute('data-minutes')) ?? parseTc(p.getAttribute('data-seconds')), explain: (p.getAttribute('data-explain') || '').trim() })).filter(l => l.text);
  return { ...b, attrs: rawAttrs(b.raw), track: (el.getAttribute('data-track') || '').trim(), artist: (el.getAttribute('data-artist') || '').trim(), lines };
}
function findLyricBlocks(text){
  const cr = commentRanges(text), out = [], re = /<div\b(?:[^>"']|"[^"]*"|'[^']*')*>/gi; let m;
  while ((m = re.exec(text))){
    if (inRanges(cr, m.index)) continue;
    const cm = m[0].match(/\bclass\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
    if (!cm || !/(^|\s)lyric(\s|$)/i.test(cm[1] ?? cm[2])) continue;
    const tok = /<div\b|<\/div\s*>/gi; tok.lastIndex = re.lastIndex; let depth = 1, t;
    while (depth && (t = tok.exec(text))) depth += t[0][1] === '/' ? -1 : 1;
    if (depth) break;
    out.push(parseLyricBlock({ start: m.index, end: tok.lastIndex, raw: text.slice(m.index, tok.lastIndex) }));
    re.lastIndex = tok.lastIndex;
  }
  return out;
}
const findLyric = s => { const B = state.lyrics.blocks; return B.find(b => normKey(b.track) === normKey(s.title) && normKey(b.artist) === normKey(s.artist)) || B.find(b => normKey(b.track) === normKey(s.title)); };
function buildLyricBlock(s, lines, orig){
  const at = ['class="lyric"', `data-track="${esc(s.title)}"`, `data-artist-id="${esc(orig ? (orig.attrs['data-artist-id'] || '') : s.ids)}"`, `data-artist="${esc(s.artist)}"`];
  if (orig) Object.entries(orig.attrs).forEach(([k, v]) => { if (!['class','data-track','data-artist-id','data-artist'].includes(k)) at.push(`${k}="${esc(v)}"`); });
  const ps = lines.map(l => { const ex = l.explain ? ` data-explain="${esc(l.explain)}"` : ''; return isHdr(l.text) ? `<p${ex}>${escText(l.text)}</p>` : l.t != null ? `<p data-minutes="${fmtTc(l.t)}"${ex}>${escText(l.text)}</p>` : `<p data-seconds=""${ex}>${escText(l.text)}</p>`; });
  return `<div ${at.join(' ')}>\n\t<div class="metadata">\n\t\t<div class="artist">${escText(s.artist)}</div>\n  <div class="track">${escText(s.title)}</div>\n\t\t</div>\n\n\t${ps.join('\n')}\n</div>`;
}
function insertLyric(text, block){ const bl = findLyricBlocks(text); const pos = bl.length ? text.lastIndexOf('\n', bl[0].start - 1) + 1 : text.length; return text.slice(0, pos) + block + '\n\n' + text.slice(pos); }
async function loadLyrics(){ try { const { text, source } = await loadText('lyrics'); setLyrics(text, source); } catch { setLyrics('', ''); } }
function setLyrics(text, source){ state.lyrics = { text, blocks: findLyricBlocks(text), source: source ?? state.lyrics.source }; if (!state.lyr || (state.lyr.compose && !state.lyr.dirty)) composeLyrics(state.editing || null); }
function composeLyrics(s){
  const orig = s ? findLyric(s) : null;
  state.lyr = { compose:true, song: s ? { ...s } : { title:'', artist:'', ids:'', mp3:'', cover:'', h3:'', raw:'__new__' }, orig, lines: orig ? orig.lines.map(l => ({ ...l })) : [], mode: orig && orig.lines.length ? 'sync' : 'write', cur:0, undo:[], open:new Set(), dirty:false };
  state.lyr.cur = firstUnsynced(); renderLyrEditor();
}
function lyrSyncSong(){ const L = state.lyr; if (!L || !L.compose) return; const v = id => ($('#' + id) || {}).value || ''; L.song.title = v('f-title').trim() || L.song.title; L.song.artist = v('f-artist').trim() || L.song.artist; if (isUrl(v('f-mp3'))) L.song.mp3 = v('f-mp3').trim(); if (isUrl(v('f-cover'))) L.song.cover = v('f-cover').trim(); }
function lyricsAlso(f){
  const L = state.lyr; if (!L || !L.compose) return [];
  if (L.mode === 'write') syncFromText();
  if (!L.dirty || !L.lines.length) return [];
  const s = { ...L.song, title: f.title, artist: f.artist, ids: Array.isArray(f.ids) ? f.ids.join(',') : (f.ids || L.song.ids || '') };
  return [{ path: cfg.lyricsPath, message: `${L.orig ? 'Update' : 'Add'} lyrics: ${f.title}`, apply: t => { const ex = L.orig && findLyricBlocks(t).find(b => b.raw === L.orig.raw); if (L.orig && !ex) throw new Error('These lyrics changed on GitHub since you opened them. Refresh and try again.'); const block = buildLyricBlock(s, L.lines, ex); return ex ? replaceRaw(t, ex.raw, block) : insertLyric(t, block); } }];
}
function lyrStatus(s){ const b = findLyric(s); if (!b || !b.lines.length) return ['none', 'None']; return b.lines.some(l => l.t != null) ? ['sync', 'Synced'] : ['plain', 'Plain']; }
function renderLyrics(){
  const q = normKey($('#lyr-search').value), songs = state.catalog.songs.filter(s => mine(s) && (!q || normKey(s.title + s.artist + s.h3).includes(q)));
  $('#lyr-list').innerHTML = songs.length ? songs.map(s => { const [c, l] = lyrStatus(s); return `<button class="lyr-item ${state.lyr && state.lyr.song.raw === s.raw ? 'on' : ''}" data-i="${s.index}" data-testid="lyrics-song-item"><img ${s.cover ? `src="${esc(s.cover)}"` : ''} alt="" loading="lazy"><span class="t"><b>${esc(s.title)}</b><small>${esc(s.h3 || s.artist)}</small></span><span class="lchip ${c}" data-testid="lyrics-status-chip">${l}</span></button>`; }).join('') : `<p class="hint">${state.catalog.songs.length ? 'No matches.' : 'Catalog not loaded yet.'}</p>`;
  $('#lyr-grid').classList.toggle('has-sel', !!state.lyr);
  renderLyrEditor();
}
const firstUnsynced = () => { const i = state.lyr.lines.findIndex(l => !isHdr(l.text) && l.t == null); return i < 0 ? 0 : i; };
const lyrCounts = () => { const L = state.lyr.lines; return `${L.filter(l => l.t != null).length}/${L.filter(l => !isHdr(l.text)).length}`; };
async function openLyrics(s){
  if (!mine(s)) return toast('Icons can only edit their own songs. Ask Treesh admin to add you to this one.', 'bad', 5000);
  if (state.lyr && state.lyr.dirty && state.lyr.song.raw !== s.raw && !(await confirmModal({ title:'Discard unsaved lyrics?', ico:'alert-triangle', body:'<p>Your changes to this song haven’t been saved.</p>', ok:'Discard', testid:'lyrics-discard-modal' }))) return;
  stopAudio();
  const orig = findLyric(s);
  state.lyr = { song: s, orig, lines: orig ? orig.lines.map(l => ({ ...l })) : [], mode: orig && orig.lines.length ? 'sync' : 'write', cur: 0, undo: [], open: new Set(), dirty: false };
  state.lyr.cur = firstUnsynced();
  renderLyrics(); openStudio();
}
const PERF_COLORS = ['#b779ff', '#ff7ac6', '#5ee6c4', '#ffc15e', '#6ab8ff', '#ff8a5c', '#a3e635'];
const perfOf = tx => { const m = String(tx).trim().match(/^\[[^\]:–—-]+(?::|\s[-–—]\s)\s*([^\]]+)\]$/); return m ? m[1].trim() : ''; };
const perfColor = n => { if (!n) return 'var(--purple)'; let h = 0; for (const c of normKey(n)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return PERF_COLORS[h % PERF_COLORS.length]; };
function renderLyrEditor(){
  const m = $('#lyr-main'), L = state.lyr; paintLyrSum();
  if (!L){ m.innerHTML = ''; const st = $('#studio'); st.classList.remove('in'); st.hidden = true; document.body.classList.remove('studio-open'); return; }
  lyrSyncSong(); const s = L.song, mine = state.playing === 'lyr', on = mine && !player.paused;
  const seg = (cls, attr, a, b, tid) => `<div class="seg ${cls}" data-mode="${b[3] ? 'live' : 'pr'}" data-testid="${tid}"><span class="ind"></span><button type="button" ${attr}="${a[0]}" class="${a[3] ? 'on' : ''}" data-testid="${a[4]}">${icon(a[1])}<span class="t">${a[2]}</span></button><button type="button" ${attr}="${b[0]}" class="${b[3] ? 'on' : ''}" data-testid="${b[4]}">${icon(b[1])}<span class="t">${b[2]}</span></button></div>`;
  const tabs = [['write', 'pencil-line', 'Write'], ['sync', 'timer', 'Sync'], ['preview', 'mic-vocal', 'Preview']];
  m.innerHTML = `<header class="st-head">
    <button class="icon-btn st-x" data-lact="close" title="Close studio" data-nolbl data-testid="lyric-studio-close-btn">${icon(L.compose ? 'chevron-down' : 'arrow-left')}</button>
    <div class="st-song"><small class="st-kick">Lyric Studio</small><b data-testid="lyrics-editor-title">${esc(s.title || 'Untitled song')}</b><small>${esc(s.h3 || s.artist || 'Add a title and artist first')}${L.orig ? ' · on Treesh' : ' · new lyrics'}<span class="st-dirty" ${L.dirty ? '' : 'hidden'}> · unsaved</span></small></div>
    <span class="lyr-stat" id="lyr-stat" title="Synced lines" data-testid="lyrics-sync-stat">${lyrCounts()}</span>
    <button class="icon-btn ${L.codeOpen ? 'on' : ''}" data-lact="codetoggle" title="Lyrics code" data-nolbl data-testid="lyrics-code-toggle">${icon('code-xml')}</button>
    ${L.compose ? `<button class="btn btn-primary btn-sm st-done" data-lact="close" data-testid="lyric-studio-done-btn">${icon('check')}Done</button>` : `<div class="st-pub">${seg('mode-seg', 'data-mode', ['pr', 'git-pull-request', 'Review', cfg.mode === 'pr', 'lyrics-mode-pr-btn'], ['live', 'zap', 'Go live', cfg.mode === 'live', 'lyrics-mode-live-btn'], 'lyrics-publish-mode-toggle')}<button class="btn btn-primary btn-sm" data-lact="save" id="lyr-save" data-testid="lyrics-save-btn">${icon('save')}<span id="lyr-save-label">${cfg.mode === 'live' ? 'Publish lyrics' : 'Save for review'}</span></button></div>`}
  </header>
  <nav class="st-tabs" data-testid="lyrics-mode-toggle"><span class="st-ind" style="--i:${L.tabI ?? Math.max(0, tabs.findIndex(t => t[0] === L.mode))}"></span>${tabs.map(([k, ic, t]) => `<button type="button" data-lmode="${k}" class="${L.mode === k ? 'on' : ''}" data-testid="lyrics-${k}-tab">${icon(ic)}<span>${t}</span></button>`).join('')}</nav>
  <div class="panel lyr-code-panel st-code ${L.codeOpen ? 'open' : ''}" id="lyr-code-panel" data-testid="lyrics-code-panel"><div class="panel-head">${icon('code-xml')}<b>Lyrics code</b><button type="button" class="btn btn-sm" data-lact="copy" style="margin-left:auto" data-testid="lyrics-copy-code-btn">${icon('copy')}Copy</button></div><pre class="code soft-scroll" id="lyr-code" data-testid="lyrics-generated-code"></pre></div>
  <div class="st-body soft-scroll" id="lyr-body"></div>
  <div class="st-dock" id="st-dock" hidden></div>
  <div class="st-transport" data-testid="lyrics-transport">
    <img class="st-cv" ${s.cover ? `src="${esc(s.cover)}"` : ''} alt="">
    <div class="st-tl"><input type="range" class="seek" id="lyr-seek" min="0" max="1000" value="${mine && player.duration ? Math.round(player.currentTime / player.duration * 1000) : 0}" aria-label="Seek" data-testid="lyrics-seek"><div class="st-times"><span id="lyr-time" data-testid="lyrics-current-time">${fmtTc(mine ? player.currentTime : 0)}</span><span id="lyr-dur">${fmtTime(mine ? player.duration : 0)}</span></div></div>
    <div class="st-ctl"><button class="icon-btn" data-lact="rew" title="Back 3 seconds" data-nolbl data-testid="lyrics-rewind-btn">${icon('rotate-ccw')}</button><button class="st-play ${on ? 'on' : ''}" id="lyr-play" data-lact="play" title="Play / pause" data-nolbl data-testid="lyrics-play-btn">${icon('play')}${icon('pause')}</button><button class="icon-btn" data-lact="fwd" title="Forward 3 seconds" data-nolbl data-testid="lyrics-forward-btn">${icon('rotate-cw')}</button></div>
  </div>`;
  const ti = Math.max(0, tabs.findIndex(t => t[0] === L.mode)); L.tabI = ti;
  requestAnimationFrame(() => requestAnimationFrame(() => { const ind = $('.st-ind', m); if (ind) ind.style.setProperty('--i', ti); }));
  renderLyrBody(); icons();
}
function paintLyrHead(){ const L = state.lyr; if (!L) return; const st = $('#lyr-stat'); if (st) st.textContent = lyrCounts(); const d = $('.st-dirty'); if (d) d.hidden = !L.dirty; }
function renderLyrBody(){
  const L = state.lyr, b = $('#lyr-body'), dock = $('#st-dock'); if (!b) return;
  b.dataset.mode = L.mode; dock.hidden = L.mode !== 'sync' || !L.lines.length; dock.innerHTML = '';
  if (L.mode === 'write'){
    b.innerHTML = `<div class="perf-chips" id="perf-chips" data-testid="lyrics-performer-chips"></div><textarea class="textarea lyr-text" id="lyr-text" placeholder="[Verse 1]&#10;First line…" data-testid="lyrics-textarea">${esc(L.lines.map(l => l.text).join('\n'))}</textarea>`;
    paintLyrBar(); paintPerfChips(); icons(); return refreshLyrCode();
  }
  if (!L.lines.length){ b.innerHTML = `<div class="empty" data-testid="lyrics-no-lines">${icon('pencil-line')}<b>No lines yet</b><span>Write the lyrics first, then come back to sync.</span><button type="button" class="btn btn-sm" data-lmode="write" data-testid="lyrics-go-write-btn">${icon('pencil-line')}Start writing</button></div>`; return icons(); }
  if (L.mode === 'preview') return renderKara();
  const ci = nextLine(L.cur); let perf = '';
  dock.innerHTML = `<div class="stamp-bar"><button class="icon-btn" data-lact="undo" title="Undo last stamp" data-nolbl data-testid="lyrics-undo-btn" ${L.undo.length ? '' : 'disabled'}>${icon('undo-2')}</button><button class="btn btn-primary st-set" data-lact="stamp" data-testid="lyrics-stamp-btn">${icon('stamp')}<span class="st-set-t"><b>Set time</b><small id="lyr-stamp-lbl" data-testid="lyrics-stamp-label">${esc(stampLabel())}</small></span></button><button class="icon-btn" data-lact="clearall" title="Clear all times" data-nolbl data-testid="lyrics-clear-all-btn">${icon('eraser')}</button></div>
  <div class="lyr-tune" id="lyr-tune" ${L.lines.some(l => l.t != null) ? '' : 'hidden'} data-testid="lyrics-fine-tune"><span id="lyr-tune-lbl" data-testid="lyrics-fine-tune-label">${esc(tuneLabel())}</span><button type="button" class="btn btn-sm" data-lact="nudge" data-d="-0.1" data-nolbl data-testid="lyrics-nudge-earlier-btn">−0.1s</button><button type="button" class="btn btn-sm" data-lact="nudge" data-d="0.1" data-nolbl data-testid="lyrics-nudge-later-btn">+0.1s</button><span class="sep">All</span><button type="button" class="btn btn-sm" data-lact="shift" data-d="-0.1" data-nolbl data-testid="lyrics-shift-earlier-btn">−0.1s</button><button type="button" class="btn btn-sm" data-lact="shift" data-d="0.1" data-nolbl data-testid="lyrics-shift-later-btn">+0.1s</button></div>`;
  b.innerHTML = `<p class="st-tip" data-testid="lyrics-sync-tip">${icon('info')}Play, then hit <b>Set time</b> (or Space) as each line starts. Hold a line to replay it. Tap <b>⋮</b> for more.</p>
  <ol class="lr-list" id="lr-list">${L.lines.map((l, i) => {
    if (isHdr(l.text)){ perf = perfOf(l.text); return `<li class="lr hdr" data-n="${i}" style="--pc:${perfColor(perf)}" data-testid="lyrics-line"><span class="tx" data-lact="pick" data-testid="lyrics-line-text">${esc(l.text.slice(1, -1))}</span>${perf ? `<em class="perf" data-testid="lyrics-performer-tag">${esc(perf)}</em>` : ''}<button class="icon-btn lr-more" data-lact="menu" title="Section options" data-nolbl data-testid="lyrics-line-menu-btn">${icon('more-vertical')}</button></li>`; }
    return `<li class="lr ${i === ci ? 'cur' : ''} ${perf ? 'has-perf' : ''}" data-n="${i}" style="--pc:${perfColor(perf)}" data-testid="lyrics-line"><input class="lt-in ${l.t != null ? 'set' : ''}" value="${fmtTc(l.t)}" placeholder="--:--.--" data-n="${i}" inputmode="decimal" aria-label="Time for line ${i + 1}" data-testid="lyrics-line-time"><span class="tx" data-lact="pick" data-testid="lyrics-line-text">${esc(l.text)}</span>${l.explain ? `<i class="ex-dot" title="Has an explanation"></i>` : ''}<button class="icon-btn lr-more" data-lact="menu" title="Line options" data-nolbl data-testid="lyrics-line-menu-btn">${icon('more-vertical')}</button>${L.open.has(i) ? `<input class="input ex" data-ex="${i}" value="${esc(l.explain)}" placeholder="What does this line mean?" data-testid="lyrics-explain-input">` : ''}</li>`;
  }).join('')}</ol>`;
  icons(); refreshLyrCode(); scrollCur();
}
function scrollCur(){ const row = $(`.lr[data-n="${nextLine(state.lyr.cur)}"]`), list = $('#lyr-body'); if (row && list && state.lyr.mode === 'sync') list.scrollTo({ top: Math.max(0, row.offsetTop - list.clientHeight / 2 + row.offsetHeight / 2), behavior: 'smooth' }); }
function songNames(){ const L = state.lyr, v = id => ($('#' + id) || {}).value || ''; const names = [L.compose ? v('f-artist') : L.song.artist, ...(L.compose ? (state.featured || []).map(x => typeof x === 'string' ? x : (x && x.name) || '') : splitNames(L.song.featuring))].join(',').split(/\s*(?:,|&|\+|\sx\s|feat\.?|ft\.?)\s*/i).map(x => x.trim()).filter(Boolean); return [...new Set(names)].slice(0, 8); }
function paintPerfChips(){
  const el = $('#perf-chips'); if (!el) return; const names = songNames();
  el.innerHTML = names.length ? `<span class="pc-lbl">${icon('mic-vocal')}Performer tag</span>${names.map(n => `<button type="button" class="pc-chip" data-perf="${esc(n)}" style="--pc:${perfColor(n)}" data-testid="lyrics-performer-chip">${esc(n)}</button>`).join('')}` : '';
  el.onclick = e => { const b = e.target.closest('[data-perf]'); if (!b) return; const ta = $('#lyr-text'), v = ta.value, at = ta.selectionStart, ls = v.lastIndexOf('\n', at - 1) + 1, le = v.indexOf('\n', at), line = v.slice(ls, le < 0 ? v.length : le);
    if (isHdr(line)){ ta.setSelectionRange(ls, le < 0 ? v.length : le); taInsert(ta, `[${line.slice(1, -1).split(':')[0].trim()}: ${b.dataset.perf}]`); }
    else lyrTool(ta, 'Verse'), (() => { const v2 = ta.value, p2 = ta.selectionStart, s2 = v2.lastIndexOf('[', p2), e2 = v2.indexOf(']', s2); if (s2 >= 0 && e2 > s2){ ta.setSelectionRange(s2, e2 + 1); taInsert(ta, `${v2.slice(s2, e2)}: ${b.dataset.perf}]`); } })();
    state.lyr.dirty = true; ta.dispatchEvent(new Event('input', { bubbles: true })); ta.focus(); };
}
function paintLyrSum(){
  const el = $('#lyr-sum'); if (!el) return;
  const L = state.lyr && state.lyr.compose ? state.lyr : null, lines = L ? L.lines : [], ly = lines.filter(l => !isHdr(l.text)), tot = ly.length, syn = ly.filter(l => l.t != null).length, secs = lines.length - tot;
  el.innerHTML = tot ? `<div class="ls-top"><b data-testid="lyrics-summary-count">${tot} line${tot === 1 ? '' : 's'} · ${secs} section${secs === 1 ? '' : 's'}</b><span class="lchip ${syn ? 'sync' : 'plain'}" data-testid="lyrics-summary-status">${syn === tot ? 'Synced' : syn ? `${syn}/${tot} synced` : 'Not synced'}</span></div><div class="ls-bar"><i style="width:${Math.round(syn / tot * 100)}%"></i></div><p class="ls-peek">${ly.slice(0, 3).map(l => esc(l.text)).join('<br>')}</p>` : `<p class="ls-empty" data-testid="lyrics-summary-empty">${icon('feather')}No lyrics yet. Write them in the studio, then tap along with the track to sync every line.</p>`;
  const lb = $('#open-studio-label'); if (lb) lb.textContent = !tot ? 'Write lyrics' : syn < tot ? 'Open Lyric Studio to sync' : 'Open Lyric Studio';
  icons();
}
function openStudio(){
  if (!state.lyr) composeLyrics(state.editing || null);
  const st = $('#studio'); st.hidden = false; document.body.classList.add('studio-open');
  renderLyrEditor(); requestAnimationFrame(() => st.classList.add('in'));
}
async function closeStudio(){
  const st = $('#studio'), L = state.lyr; if (st.hidden) return;
  if (L && !L.compose && L.dirty && !(await confirmModal({ title:'Discard unsaved lyrics?', ico:'alert-triangle', body:'<p>Your changes haven’t been saved.</p>', ok:'Discard', testid:'lyrics-discard-modal' }))) return;
  if (L && L.mode === 'write') syncFromText();
  closeLineMenu(); if (state.playing === 'lyr' && !player.paused) player.pause();
  st.classList.remove('in'); document.body.classList.remove('studio-open');
  setTimeout(() => { if (!st.classList.contains('in')) st.hidden = true; }, 320);
  if (L && !L.compose){ stopAudio(); state.lyr = null; renderLyrics(); }
  paintLyrSum(); if (typeof paintTools === 'function') paintTools();
}
function lineMenu(btn){
  closeLineMenu();
  const L = state.lyr, n = +btn.closest('.lr').dataset.n, l = L.lines[n], h = isHdr(l.text), r = HOST.rect(btn);
  const items = h ? [['edit', 'pencil', 'Rename section'], ['toline', 'align-left', 'Turn into a line'], ['insert', 'plus', 'Insert line below'], ['delete', 'trash-2', 'Delete section', 1]]
    : [['settime', 'stamp', 'Set time to now'], ['earlier', 'chevrons-left', '0.1s earlier'], ['later', 'chevrons-right', '0.1s later'], ['replay', 'repeat', 'Replay this line'], ['clear', 'x', 'Clear time'], ['edit', 'pencil', 'Edit text'], ['explain', 'message-square-quote', 'Explain this line'], ['tosec', 'heading', 'Turn into a section'], ['insert', 'plus', 'Insert line below'], ['delete', 'trash-2', 'Delete line', 1]];
  const el = document.createElement('div'); el.className = 'lr-menu'; el.id = 'lr-menu'; el.setAttribute('data-testid', 'lyrics-line-menu');
  el.innerHTML = items.map(([k, ic, t, d]) => `<button type="button" data-lm="${k}" class="${d ? 'danger' : ''}" ${k === 'clear' && l.t == null ? 'disabled' : ''} data-testid="lyrics-menu-${k}">${icon(ic)}${t}</button>`).join('');
  document.body.appendChild(el); icons();
  const w = el.offsetWidth, hh = el.offsetHeight;
  el.style.left = Math.max(8, Math.min(HOST.w() - w - 8, r.right - w)) + 'px';
  el.style.top = (r.bottom + hh + 10 > HOST.h() ? Math.max(8, r.top - hh - 6) : r.bottom + 6) + 'px';
  el.addEventListener('click', e => { const b = e.target.closest('[data-lm]'); if (!b || b.disabled) return; closeLineMenu(); lineOp(b.dataset.lm, n); });
}
function closeLineMenu(){ const m = $('#lr-menu'); if (m) m.remove(); }
function lineOp(k, n){
  const L = state.lyr, l = L.lines[n]; if (!l) return;
  const dirty = () => { L.dirty = true; renderLyrBody(); paintLyrHead(); };
  const restructure = () => { L.undo = []; L.open = new Set(); L.last = null; };
  if (k === 'settime'){ if (state.playing !== 'lyr') return toast('Play the track first, then set the time.', 'info', 2000); L.undo.push({ i:n, prev:l.t, cur:L.cur, last:L.last }); l.t = Math.round(player.currentTime * 100) / 100; L.last = n; return dirty(); }
  if (k === 'earlier' || k === 'later'){ if (l.t == null) return toast('Set a time for this line first.', 'info', 2000); l.t = Math.max(0, Math.round((l.t + (k === 'later' ? 0.1 : -0.1)) * 100) / 100); L.last = n; return dirty(); }
  if (k === 'replay') return replayLine(n);
  if (k === 'clear'){ l.t = null; return dirty(); }
  if (k === 'explain'){ L.open.has(n) ? L.open.delete(n) : L.open.add(n); renderLyrBody(); const x = $(`[data-ex="${n}"]`); if (x) x.focus(); return; }
  if (k === 'tosec'){ l.text = `[${l.text.replace(/^\[|\]$/g, '')}]`; l.t = null; return dirty(); }
  if (k === 'toline'){ l.text = l.text.slice(1, -1).trim() || 'New line'; return dirty(); }
  if (k === 'insert'){ L.lines.splice(n + 1, 0, { text:'New line', t:null, explain:'' }); restructure(); if (L.cur > n) L.cur++; dirty(); return editLine(n + 1); }
  if (k === 'delete'){ L.lines.splice(n, 1); restructure(); if (L.cur > n) L.cur--; return dirty(); }
  if (k === 'edit') return editLine(n);
}
function editLine(n){
  const L = state.lyr, row = $(`.lr[data-n="${n}"]`), tx = row && $('.tx', row); if (!tx) return;
  const h = isHdr(L.lines[n].text), inp = document.createElement('input');
  inp.className = 'input lr-edit'; inp.value = h ? L.lines[n].text.slice(1, -1) : L.lines[n].text; inp.setAttribute('data-testid', 'lyrics-line-edit-input');
  tx.replaceWith(inp); inp.focus(); inp.select();
  let done = false;
  const commit = ok => { if (done) return; done = true; const v = inp.value.replace(/\s+/g, ' ').trim(); if (ok && v){ L.lines[n].text = h ? `[${v.replace(/^\[|\]$/g, '')}]` : v; L.dirty = true; } renderLyrBody(); paintLyrHead(); };
  inp.addEventListener('keydown', e => { if (e.key === 'Enter'){ e.preventDefault(); commit(true); } if (e.key === 'Escape'){ e.stopPropagation(); commit(false); } });
  inp.addEventListener('blur', () => commit(true));
}
function renderKara(){
  const L = state.lyr, b = $('#lyr-body'); let perf = '';
  const timed = L.lines.some(l => l.t != null);
  b.innerHTML = `<div class="kara" id="kara" data-testid="karaoke-preview"><div class="k-badge" id="k-badge" hidden data-testid="karaoke-performer"></div>${timed ? '' : `<p class="k-hint" data-testid="karaoke-hint">${icon('timer')}Sync the lines first. Then they light up here as the song plays, the way Treesh shows them.</p>`}<div class="k-pad"></div>${L.lines.map((l, i) => {
    if (isHdr(l.text)){ perf = perfOf(l.text); return `<div class="k-sec" style="--pc:${perfColor(perf)}">${esc(l.text.slice(1, -1))}</div>`; }
    return `<p class="k-line ${l.t != null ? 'timed' : ''}" data-n="${i}" data-perf="${esc(perf)}" style="--pc:${perfColor(perf)}" data-testid="karaoke-line"><span>${esc(l.text)}</span></p>`;
  }).join('')}<div class="k-pad"></div></div>`;
  icons(); state.karaLive = -2; karaPaint(); if (state.playing === 'lyr' && !player.paused) karaLoop();
}
function karaPaint(){
  const L = state.lyr, k = $('#kara'); if (!L || !k || L.mode !== 'preview') return;
  const ct = state.playing === 'lyr' ? player.currentTime : 0, ls = L.lines;
  let live = -1; ls.forEach((l, i) => { if (!isHdr(l.text) && l.t != null && l.t <= ct && (live < 0 || l.t >= ls[live].t)) live = i; });
  const lt = live >= 0 ? ls[live].t : 0, nx = live >= 0 ? ls.find(x => !isHdr(x.text) && x.t != null && x.t > lt) : null;
  const p = live < 0 ? 0 : Math.max(0, Math.min(1, (ct - lt) / Math.max(0.4, ((nx ? nx.t : lt + 4) - lt) * 0.92)));
  if (live !== state.karaLive){
    state.karaLive = live;
    $$('.k-line', k).forEach(el => { const n = +el.dataset.n, t = ls[n].t; el.classList.toggle('live', n === live); el.classList.toggle('past', live >= 0 && t != null && t < lt); el.classList.toggle('next', !!nx && n === ls.indexOf(nx)); });
    const el = $(`.k-line[data-n="${live}"]`, k), body = $('#lyr-body');
    if (el && body) body.scrollTo({ top: el.offsetTop - body.clientHeight / 2 + el.offsetHeight / 2, behavior: 'smooth' });
    const bd = $('#k-badge'), who = el ? el.dataset.perf : '';
    if (bd){ bd.hidden = !who; if (who){ bd.textContent = who; bd.style.setProperty('--pc', perfColor(who)); bd.classList.remove('pop'); void bd.offsetWidth; bd.classList.add('pop'); } }
  }
  const el = live >= 0 && $(`.k-line[data-n="${live}"]`, k); if (el) el.style.setProperty('--p', p.toFixed(3));
}
function karaLoop(){ if (state.karaRaf) return; const tick = () => { state.karaRaf = 0; if (!state.lyr || state.lyr.mode !== 'preview' || player.paused || state.playing !== 'lyr') return; karaPaint(); state.karaRaf = requestAnimationFrame(tick); }; state.karaRaf = requestAnimationFrame(tick); }
function karaSeek(n){
  const L = state.lyr, l = L.lines[n]; if (!l || l.t == null) return toast('This line isn’t synced yet.', 'info', 1800);
  const go = () => { player.currentTime = Math.max(0, l.t - 0.3); state.karaLive = -2; karaPaint(); };
  if (state.playing !== 'lyr'){ lyrSyncSong(); if (!L.song.mp3) return toast('Add an audio link first.', 'bad'); playSrc(L.song.mp3, 'lyr'); setTimeout(go, 150); } else { go(); if (player.paused) player.play().catch(() => {}); }
}
const nextLine = from => { const A = state.lyr.lines; let i = Math.max(0, from); while (i < A.length && isHdr(A[i].text)) i++; return i; };
const lyricNo = i => state.lyr.lines.slice(0, i + 1).filter(l => !isHdr(l.text)).length;
function stampLabel(){ const L = state.lyr, i = nextLine(L.cur), l = L.lines[i]; return l ? `Line ${lyricNo(i)} · ${l.text}` : 'All lines stamped · tap a line to redo'; }
function tuneLabel(){ const L = state.lyr, l = L.lines[L.last]; return l && l.t != null ? `Line ${lyricNo(L.last)} · ${fmtTc(l.t)}` : 'Last stamp'; }
function paintStamp(changed){
  const L = state.lyr, ci = nextLine(L.cur);
  changed.forEach(i => { const inp = $(`.lt-in[data-n="${i}"]`); if (inp){ inp.value = fmtTc(L.lines[i].t); inp.classList.toggle('set', L.lines[i].t != null); } });
  $$('.lr.cur').forEach(r => r.classList.remove('cur')); const row = $(`.lr[data-n="${ci}"]`); if (row) row.classList.add('cur');
  $('#lyr-stamp-lbl').textContent = stampLabel(); $('#lyr-tune-lbl').textContent = tuneLabel();
  $('#lyr-tune').hidden = !L.lines.some(l => l.t != null); $('[data-lact="undo"]').disabled = !L.undo.length;
  paintLyrHead(); scrollCur(); refreshLyrCodeSoon();
}
function lyrCode(){ const L = state.lyr; if (L.mode === 'write') syncFromText(); return buildLyricBlock(L.song, L.lines, L.orig); }
function refreshLyrCode(){ const L = state.lyr, pre = $('#lyr-code'); if (L && pre && L.codeOpen) pre.innerHTML = highlight(lyrCode()); }
function syncFromText(){
  const L = state.lyr, ta = $('#lyr-text'); if (!ta) return;
  const old = L.lines, used = new Set();
  L.lines = ta.value.split('\n').map(x => x.replace(/\s+/g, ' ').trim()).filter(Boolean).map((text, i) => {
    let j = old[i] && old[i].text === text && !used.has(i) ? i : old.findIndex((l, k) => l.text === text && !used.has(k));
    if (j >= 0) used.add(j);
    return { text, t: j >= 0 ? old[j].t : null, explain: j >= 0 ? old[j].explain : '' };
  });
}
function stamp(){
  const t = player.currentTime, L = state.lyr; if (!L || L.mode !== 'sync' || !L.lines.length) return;
  if (state.playing !== 'lyr' || player.paused) return toast('Play the track first, then stamp along.', 'info', 2000);
  const i = nextLine(L.cur);
  if (i >= L.lines.length) return toast('Every line is stamped. Tap a line to restamp from there.', 'ok', 2200);
  L.undo.push({ i, prev: L.lines[i].t, cur: L.cur, last: L.last });
  L.lines[i].t = Math.round(t * 100) / 100; L.last = i;
  L.cur = nextLine(i + 1); L.dirty = true;
  paintStamp([i]);
}
function nudge(d, all){
  const L = state.lyr, ix = all ? L.lines.map((l, i) => i).filter(i => L.lines[i].t != null) : L.lines[L.last] && L.lines[L.last].t != null ? [L.last] : [];
  if (!ix.length) return toast('Stamp a line first.', 'info', 1800);
  ix.forEach(i => { L.lines[i].t = Math.max(0, Math.round((L.lines[i].t + d) * 100) / 100); }); L.dirty = true;
  paintStamp(ix);
}
async function lyrAction(btn){
  const L = state.lyr, a = btn.dataset.lact, li = btn.closest('.lr'), n = li ? +li.dataset.n : -1;
  if (a === 'back' || a === 'close') return closeStudio();
  if (a === 'menu') return lineMenu(btn);
  if (a === 'fwd'){ if (state.playing === 'lyr') player.currentTime = Math.min(player.duration || 1e9, player.currentTime + 3); return; }
  if (a === 'play'){ lyrSyncSong(); if (!L.song.mp3) return toast(L.compose ? 'Add the audio link (or upload the track) above first.' : 'This song has no audio link.', 'bad'); return playSrc(L.song.mp3, 'lyr'); }
  if (a === 'rew'){ if (state.playing === 'lyr') player.currentTime = Math.max(0, player.currentTime - 3); return; }
  if (a === 'stamp') return stamp();
  if (a === 'nudge' || a === 'shift') return nudge(+btn.dataset.d, a === 'shift');
  if (a === 'undo'){ const u = L.undo.pop(); if (u){ L.lines[u.i].t = u.prev; L.cur = u.cur; L.last = u.last; L.dirty = true; } }
  if (a === 'clearall'){ if (!(await confirmModal({ title:'Clear every timestamp?', ico:'eraser', body:'<p>The words stay. Only the timings are removed.</p>', ok:'Clear times', testid:'lyrics-clear-all-modal' }))) return; L.lines.forEach(l => { l.t = null; }); L.undo = []; L.cur = firstUnsynced(); L.dirty = true; }
  if (a === 'pick'){ L.cur = n; const t = L.lines[n].t; if (t != null){ L.last = n; if (state.playing === 'lyr') player.currentTime = t; } }
  if (a === 'explain'){ L.open.has(n) ? L.open.delete(n) : L.open.add(n); }
  if (a === 'clear'){ L.lines[n].t = null; L.dirty = true; }
  if (a === 'save') return saveLyrics();
  if (a === 'copy') return copyText(lyrCode(), 'Lyrics code copied.');
  if (a === 'codetoggle'){ L.codeOpen = !L.codeOpen; $('#lyr-code-panel').classList.toggle('open', L.codeOpen); btn.classList.toggle('on', L.codeOpen); return refreshLyrCode(); }
  renderLyrBody(); paintLyrHead();
  if (a === 'explain' && L.open.has(n)) { const x = $(`[data-ex="${n}"]`); if (x) x.focus(); }
}
async function saveLyrics(){
  const L = state.lyr; if (!L || state.busy) return;
  if (L.mode === 'write') syncFromText();
  if (!L.lines.length) return toast('Add some lyrics first.', 'bad');
  if (!requireGitHub()) return;
  const s = L.song, btn = $('#lyr-save'), lbl = $('#lyr-save-label'), timed = L.lines.filter(l => l.t != null).length;
  state.busy = true; btn.disabled = true;
  try {
    const r = await commitFile({ path: cfg.lyricsPath, message: `${L.orig ? 'Update' : 'Add'} lyrics: ${s.title} — ${s.artist}`, branchKey: `lyrics-${slug(s.title).slice(0, 40)}`,
      body: `${L.orig ? 'Updates' : 'Adds'} lyrics for **${s.title}** by ${s.h3 || s.artist} in \`${cfg.lyricsPath}\`.\n\n${L.lines.length} lines, ${timed} time-synced.\n\n_Submitted with Treesh M.A.D._`,
      apply: t => { const ex = L.orig && findLyricBlocks(t).find(b => b.raw === L.orig.raw); if (L.orig && !ex) throw new Error('These lyrics changed on GitHub since you opened them. Refresh and try again.'); const block = buildLyricBlock(s, L.lines, ex); return ex ? replaceRaw(t, ex.raw, block) : insertLyric(t, block); } }, x => { lbl.textContent = x; });
    L.dirty = false; if (r.mode === 'live') L.orig = findLyric(s);
    renderLyrics(); done(r, 'lyrics', s.title);
  } catch (e){ failModal(e); }
  finally { state.busy = false; const b2 = $('#lyr-save'); if (b2) b2.disabled = false; setMode(cfg.mode); }
}
const refreshLyrCodeSoon = debounce(refreshLyrCode, 250);
function wireLyrics(){
  $('#lyr-search').addEventListener('input', renderLyrics);
  $('#lyr-list').addEventListener('click', e => { const b = e.target.closest('.lyr-item'); if (b) openLyrics(state.catalog.songs[+b.dataset.i]); });
  const main = $('#lyr-main');
  main.addEventListener('click', e => {
    const lm = e.target.closest('[data-lmode]');
    if (lm){ const L = state.lyr; if (lm.dataset.lmode === L.mode) return; if (L.mode === 'write') syncFromText(); L.mode = lm.dataset.lmode; L.cur = firstUnsynced(); return renderLyrEditor(); }
    const kl = e.target.closest('.k-line'); if (kl) return karaSeek(+kl.dataset.n);
    const row = e.target.closest('.lr'); if (row && row.dataset.lp){ delete row.dataset.lp; return; }
    const b = e.target.closest('[data-lact]'); if (!b || b.disabled || (b.dataset.lact === 'stamp' && e.detail)) return; lyrAction(b);
  });
  main.addEventListener('pointerdown', e => { if (e.button || !e.target.closest('[data-lact="stamp"]')) return; e.preventDefault(); stamp(); });
  main.addEventListener('pointerdown', e => {
    const row = e.target.closest('.lr'); if (row) delete row.dataset.lp;
    if (e.button || !row || e.target.closest('input,button')) return;
    const x = e.clientX, y = e.clientY, evs = ['pointermove', 'pointerup', 'pointercancel'];
    const off = () => evs.forEach(t => document.removeEventListener(t, cancel));
    const cancel = ev => { if (ev.type !== 'pointermove' || Math.hypot(ev.clientX - x, ev.clientY - y) > 8){ clearTimeout(timer); off(); } };
    const timer = setTimeout(() => { off(); row.dataset.lp = '1'; setTimeout(() => delete row.dataset.lp, 1500); replayLine(+row.dataset.n); }, 450);
    evs.forEach(t => document.addEventListener(t, cancel));
  });
  main.addEventListener('contextmenu', e => { if (e.target.closest('.lr .tx')) e.preventDefault(); });
  main.addEventListener('input', e => {
    const L = state.lyr; if (!L) return;
    if (e.target.id === 'lyr-text'){ L.dirty = true; refreshLyrCodeSoon(); }
    if (e.target.dataset.ex != null){ L.lines[+e.target.dataset.ex].explain = e.target.value.trim(); L.dirty = true; refreshLyrCodeSoon(); }
    if (e.target.id === 'lyr-seek' && state.playing === 'lyr' && player.duration) player.currentTime = (+e.target.value / 1000) * player.duration;
  });
  main.addEventListener('change', e => {
    if (!e.target.classList.contains('lt-in')) return;
    const L = state.lyr, n = +e.target.dataset.n, v = e.target.value.trim(), t = parseTc(v);
    if (v && t == null) return toast('Use a time like 01:23.45', 'bad');
    L.lines[n].t = v ? t : null; L.dirty = true; renderLyrBody(); $('#lyr-stat').textContent = lyrCounts();
  });
  const spaceStamp = e => e.code === 'Space' && state.lyr && !$('#studio').hidden && state.lyr.mode === 'sync' && !e.target.closest('input,textarea,select,[contenteditable]') && !$('.modal-wrap');
  document.addEventListener('keydown', e => {
    if (!spaceStamp(e)) return;
    e.preventDefault(); if (document.activeElement && document.activeElement.matches('button, a')) document.activeElement.blur();
    if (!e.repeat) stamp();
  });
  document.addEventListener('keyup', e => { if (spaceStamp(e)) e.preventDefault(); });
  document.addEventListener('keydown', e => { if (e.key !== 'Escape' || $('#studio').hidden || $('.modal-wrap')) return; if ($('#lr-menu')) return closeLineMenu(); if (!e.target.closest('input,textarea')) closeStudio(); });
  document.addEventListener('pointerdown', e => { if ($('#lr-menu') && !e.target.closest('#lr-menu, [data-lact="menu"]')) closeLineMenu(); }, true);
  main.addEventListener('scroll', closeLineMenu, true);
  const playUi = () => { const b = $('#lyr-play'); if (b) b.classList.toggle('on', state.playing === 'lyr' && !player.paused); if (state.playing === 'lyr' && !player.paused) karaLoop(); };
  player.addEventListener('play', playUi); player.addEventListener('pause', playUi); player.addEventListener('ended', playUi);
  $('#open-studio').addEventListener('click', openStudio);
  player.addEventListener('timeupdate', () => {
    if (state.playing !== 'lyr' || !state.lyr || !['lyrics', 'compose'].includes(state.view)) return;
    const ct = player.currentTime, tEl = $('#lyr-time'), sk = $('#lyr-seek'), du = $('#lyr-dur');
    if (tEl) tEl.textContent = fmtTc(ct);
    if (sk && player.duration && document.activeElement !== sk) sk.value = Math.round((ct / player.duration) * 1000);
    if (du) du.textContent = fmtTime(player.duration);
    let live = -1; state.lyr.lines.forEach((l, i) => { if (l.t != null && l.t <= ct && (live < 0 || l.t >= state.lyr.lines[live].t)) live = i; });
    $$('.lr').forEach(r => r.classList.toggle('live', +r.dataset.n === live));
    if (state.lyr.mode === 'preview' && player.paused) karaPaint();
  });
}

let replay = null;
async function replayLine(n){
  const L = state.lyr, l = L && L.lines[n]; if (!l) return;
  if (l.t == null) return toast('Stamp this line first, then long-press to replay it.', 'info', 2200);
  if (state.playing !== 'lyr'){ lyrSyncSong(); if (!L.song.mp3) return toast('Add an audio link first.', 'bad'); playSrc(L.song.mp3, 'lyr'); }
  const nx = L.lines.slice(n + 1).find(x => !isHdr(x.text) && x.t != null && x.t > l.t);
  $$('.lr.replay').forEach(r => r.classList.remove('replay', 'hit'));
  const row = $(`.lr[data-n="${n}"]`); if (row) row.classList.add('replay');
  replay = { n, at: l.t, end: nx ? nx.t : l.t + 4, row };
  player.currentTime = Math.max(0, l.t - 2); if (player.paused) player.play().catch(() => {});
  if (navigator.vibrate) try { navigator.vibrate(10); } catch {}
  const tick = () => {
    if (!replay || replay.row !== row) return;
    const ct = player.currentTime;
    if (ct >= replay.at && row) row.classList.add('hit');
    if (ct >= replay.end || player.paused){ if (!player.paused) player.pause(); row && row.classList.remove('replay', 'hit'); replay = null; return; }
    requestAnimationFrame(tick);
  };
  setTimeout(() => requestAnimationFrame(tick), 120);
}

/* ---------- bulk import ---------- */
state.queue = [];
let qSeq = 0;
const EQ = '<span class="eq"><span></span><span></span><span></span><span></span></span>';
function splitTagArtist(str){ const fix = n => { const r = rosterByName(n); return r ? r.name : n; }; const names = splitNames(String(str || '').replace(/\s+(?:feat\.?|ft\.?|featuring|x)\s+/gi, ',')).map(fix); return { artist: names[0] || '', featured: names.slice(1) }; }
function qErrors(it){ const e = []; if (!it.title) e.push('title'); if (!it.artist) e.push('artist'); if (!it.genre) e.push('genre'); if (!isUrl(it.mp3)) e.push('audio link'); if (!isUrl(it.cover)) e.push('cover link'); return e; }
function qStatus(it){ if (it.busy) return ['busy', it.busy]; const e = qErrors(it); return e.length ? ['needs', 'Needs ' + e.join(', ')] : ['ready', 'Ready to upload']; }
async function queueFiles(files){
  const list = [...files].filter(f => /^audio\//.test(f.type) || /\.(mp3|wav|m4a|aac|flac|ogg)$/i.test(f.name));
  if (!list.length) return toast('No audio files in that drop.', 'bad');
  const items = list.map(file => ({ id: ++qSeq, file, name: file.name, localAudio: URL.createObjectURL(file), localCover: '', title:'', artist:'', featured:[], genre:'', album:'', date:'', writtenBy:'', producer:'', mixer:'', mp3:'', cover:'', busy:'Reading tags…', progress:0, err:'' }));
  state.queue.push(...items); openBulk();
  toast(`${items.length} track${items.length > 1 ? 's' : ''} added to the queue.`, 'ok');
  for (const it of items) await processItem(it);
}
async function processItem(it){
  const tags = await readTags(it.file);
  const base = it.name.replace(/\.[^.]+$/, '').replace(/_+/g, ' ').trim(), dash = base.split(/\s+-\s+/);
  it.title = tags.title || (dash.length > 1 ? dash.slice(1).join(' - ') : base);
  Object.assign(it, splitTagArtist(tags.artist || (dash.length > 1 ? dash[0] : '')));
  it.album = tags.album || ''; it.genre = tags.genre ? String(tags.genre).replace(/^\(\d+\)/, '').trim() : '';
  it.date = tags.year && /^\d{4}$/.test(String(tags.year).trim()) ? String(tags.year).trim() : fmtDate(new Date().toISOString().slice(0, 10));
  let coverFile = null;
  if (tags.picture){ const type = tags.picture.format || 'image/jpeg'; coverFile = new File([new Uint8Array(tags.picture.data)], `${slug(it.title)}-cover.${type.split('/')[1] || 'jpg'}`, { type }); it.localCover = URL.createObjectURL(coverFile); }
  it.busy = '';
  if (!state.queue.includes(it)) return;
  renderQueue();
  if (!cloudReady('audio')) return;
  try {
    it.busy = 'Uploading audio…'; updateItem(it);
    it.mp3 = await cloudUpload(it.file, 'audio', p => { it.progress = p; updateItem(it); });
    if (coverFile){ it.busy = 'Uploading cover…'; it.progress = 0; updateItem(it); it.cover = await cloudUpload(coverFile, 'image', p => { it.progress = p; updateItem(it); }); }
  } catch (e){ it.err = e.message + ' Paste links instead.'; }
  it.busy = ''; it.progress = 0; renderQueue();
}
function itemHtml(it, i){
  const [st, msg] = qStatus(it), cov = isUrl(it.cover) ? it.cover : it.localCover;
  const dup = isQDup(it);
  const inp = (k, ph, extra = '') => `<input class="input sm" id="q-${it.id}-${k}" data-qid="${it.id}" data-qf="${k}" value="${esc(it[k])}" placeholder="${ph}" ${extra} data-testid="queue-input-${k}">`;
  return `<li class="q-item ${st}" data-qid="${it.id}" data-testid="queue-item">
    <div class="q-top"><div class="q-cv" style="${cov ? `background-image:url(&quot;${esc(cov)}&quot;)` : ''}">${cov ? '' : icon('music-4')}</div>
      <div class="q-meta"><b title="${esc(it.name)}">${String(i + 1).padStart(2, '0')} · ${esc(it.name)}</b><span class="q-st ${st}" data-testid="queue-item-status">${st === 'busy' ? EQ : icon(st === 'ready' ? 'check-circle-2' : 'alert-circle')}<span>${esc(msg)}</span></span><span class="q-st needs q-dup" ${dup ? '' : 'hidden'} data-testid="queue-item-duplicate">${icon('copy')}Already in the catalog</span>${it.err ? `<span class="q-st bad">${esc(it.err)}</span>` : ''}${it.featured.length ? `<span class="q-st">Featuring ${esc(joinNames(it.featured))}</span>` : ''}</div>
      <div class="q-acts"><button type="button" class="icon-btn" data-qact="play" title="Preview" data-testid="queue-play-btn">${icon(state.playing === 'q' + it.id && !player.paused ? 'pause' : 'play')}</button><button type="button" class="icon-btn" data-qact="compose" title="Edit in Compose" data-testid="queue-compose-btn">${icon('pencil')}</button><button type="button" class="icon-btn danger" data-qact="remove" title="Remove" data-testid="queue-remove-btn">${icon('x')}</button></div></div>
    <div class="progress" ${it.busy && it.progress ? '' : 'hidden'}><i style="width:${Math.round(it.progress * 100)}%"></i></div>
    <div class="q-fields">${inp('title', 'Title')}${inp('artist', 'Main artist', 'list="roster-list"')}${inp('genre', 'Genre', 'list="genre-list"')}${inp('mp3', 'https://… audio link')}${inp('cover', 'https://… cover link')}</div>
    <div class="q-fields q-credits">${inp('writtenBy', 'Written by')}${inp('producer', 'Produced by')}${inp('mixer', 'Mixed by')}</div>
  </li>`;
}
const isQDup = it => !!it.title && state.catalog.songs.some(s => normKey(s.title) === normKey(it.title) && normKey(s.artist) === normKey(it.artist));
function updateItem(it){
  const li = $(`.q-item[data-qid="${it.id}"]`); if (!li) return;
  $('.q-dup', li).hidden = !isQDup(it);
  const [st, msg] = qStatus(it), s = $('.q-st', li), pg = $('.progress', li);
  li.className = `q-item ${st}`; s.className = `q-st ${st}`;
  s.innerHTML = (st === 'busy' ? EQ : icon(st === 'ready' ? 'check-circle-2' : 'alert-circle')) + `<span>${esc(msg)}</span>`;
  pg.hidden = !(it.busy && it.progress); $('i', pg).style.width = `${Math.round(it.progress * 100)}%`;
  icons(); updateBulkFoot();
}
function renderQueue(){
  $('#open-bulk-count').textContent = state.queue.length ? ` · ${state.queue.length}` : '';
  const list = $('#q-list'); if (!list) return;
  const a = document.activeElement, fid = a && /^q-\d/.test(a.id) ? a.id : '', sel = fid ? [a.selectionStart, a.selectionEnd] : null;
  list.innerHTML = state.queue.length ? state.queue.map(itemHtml).join('') : `<div class="empty" data-testid="queue-empty">${icon('list-music')}<b>Queue is empty</b><span>Drop several tracks above to get started.</span></div>`;
  if (fid){ const el = $('#' + fid); if (el){ el.focus(); try { el.setSelectionRange(...sel); } catch {} } }
  icons(); updateBulkFoot();
}
function updateBulkFoot(){
  const b = $('#q-upload'); if (!b) return;
  const n = state.queue.length, r = state.queue.filter(it => qStatus(it)[0] === 'ready').length;
  $('#q-count').textContent = n;
  $('#q-summary').textContent = n ? `${r} ready · ${n - r} need attention` : 'Nothing queued yet';
  b.disabled = !r || state.busy;
  if (!state.busy) $('#q-upload-label').textContent = r ? `Upload ${r} song${r > 1 ? 's' : ''}` : 'Upload songs';
}
function removeItem(it, keepUrls){ if (!keepUrls) [it.localAudio, it.localCover].forEach(u => u && URL.revokeObjectURL(u)); state.queue = state.queue.filter(x => x !== it); if (state.playing === 'q' + it.id) stopAudio(); }
function sendToCompose(it, close){
  if (state.editing){ state.editing = null; setEditUI(); }
  stopAudio(); clearMedia();
  fillForm({ 'f-title': it.title, 'f-artist': it.artist, 'f-genre': it.genre, 'f-album': it.album, 'f-date': it.date, 'f-mp3': it.mp3, 'f-cover': it.cover, 'f-written': it.writtenBy, 'f-producer': it.producer, 'f-mixer': it.mixer, featured: it.featured });
  state.localAudio = it.localAudio; state.localCover = it.localCover;
  removeItem(it, true); close(); showErrors({}); refreshAll(); switchView('compose');
  toast(`“${it.title || it.name}” moved to Compose.`, 'ok');
}
function openBulk(){
  if ($('#q-list')) return renderQueue();
  const root = $('#drawer-root');
  root.innerHTML = ''; root.appendChild($('#tpl-bulk').content.cloneNode(true));
  const close = () => { root.innerHTML = ''; document.removeEventListener('keydown', onKey); renderQueue(); };
  const onKey = e => { if (e.key === 'Escape' && !$('.modal-wrap')) close(); };
  document.addEventListener('keydown', onKey);
  $$('[data-close]', root).forEach(b => b.addEventListener('click', close));
  $('#q-cloud-hint').hidden = cloudReady('audio');
  const d = $('#q-drop'), inp = $('#q-file');
  d.addEventListener('click', () => inp.click());
  d.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); inp.click(); } });
  inp.addEventListener('change', () => { queueFiles(inp.files); inp.value = ''; });
  ['dragenter','dragover'].forEach(ev => d.addEventListener(ev, e => { e.preventDefault(); d.classList.add('over'); }));
  ['dragleave','drop'].forEach(ev => d.addEventListener(ev, e => { e.preventDefault(); d.classList.remove('over'); }));
  d.addEventListener('drop', e => queueFiles(e.dataTransfer.files));
  $('#q-apply').addEventListener('click', () => {
    const sh = { artist: val('q-s-artist'), genre: val('q-s-genre'), album: val('q-s-album'), date: val('q-s-date'), writtenBy: val('q-s-written'), producer: val('q-s-producer'), mixer: val('q-s-mixer') };
    if (!Object.values(sh).some(Boolean)) return toast('Fill in a shared field first.', 'info');
    if (!state.queue.length) return toast('Queue is empty.', 'info');
    state.queue.forEach(it => { Object.entries(sh).forEach(([k, v]) => { if (v) it[k] = v; }); if (sh.artist) it.featured = it.featured.filter(n => normKey(n) !== normKey(sh.artist)); });
    renderQueue(); toast('Applied to every song in the queue.', 'ok');
  });
  const list = $('#q-list');
  list.addEventListener('input', e => { const f = e.target.dataset.qf; if (!f) return; const it = state.queue.find(x => x.id === +e.target.dataset.qid); if (!it) return; it[f] = e.target.value.trim(); updateItem(it); });
  list.addEventListener('change', e => {
    if (e.target.dataset.qf !== 'cover') return;
    const it = state.queue.find(x => x.id === +e.target.dataset.qid), cv = it && $(`.q-item[data-qid="${it.id}"] .q-cv`); if (!cv) return;
    const u = isUrl(it.cover) ? it.cover : it.localCover;
    cv.style.backgroundImage = u ? `url("${u.replace(/"/g, '%22')}")` : ''; cv.innerHTML = u ? '' : icon('music-4'); icons();
  });
  list.addEventListener('click', e => {
    const b = e.target.closest('[data-qact]'); if (!b) return;
    const it = state.queue.find(x => x.id === +b.closest('.q-item').dataset.qid); if (!it) return;
    if (b.dataset.qact === 'play') playSrc(isUrl(it.mp3) ? it.mp3 : it.localAudio, 'q' + it.id);
    if (b.dataset.qact === 'compose') sendToCompose(it, close);
    if (b.dataset.qact === 'remove'){ removeItem(it); renderQueue(); }
  });
  $('#q-upload').addEventListener('click', bulkUpload);
  setMode(cfg.mode); renderQueue();
}
async function bulkUpload(){
  const ready = state.queue.filter(it => qStatus(it)[0] === 'ready');
  if (!ready.length || state.busy || !requireGitHub()) return;
  const btn = $('#q-upload'), lbl = $('#q-upload-label');
  state.busy = true; btn.disabled = true;
  const songs = ready.map(it => { const ids = []; [it.artist, ...it.featured].forEach(n => { const r = rosterByName(n); if (r && !ids.includes(r.id)) ids.push(r.id); }); return { title: it.title, artist: it.artist, featured: it.featured, ids, genre: it.genre, mood:'', date: it.date, album: it.album, writtenBy: it.writtenBy, producer: it.producer, mixer: it.mixer, videographer:'', cover: it.cover, mp3: it.mp3, video:'', bio:'', label:'', release:'', explicit:false, exclusive:false, treeshchoice:false }; });
  const block = songs.map(f => buildBlock(f, null)).join('\n\n'), n = songs.length, cell = v => String(v).replace(/\|/g, '\\|');
  try {
    const r = await commitFile({ path: cfg.songsPath, message: `Add ${n} song${n > 1 ? 's' : ''}: ${songs.map(s => s.title).join(', ')}`.slice(0, 140), branchKey: `bulk-${n}`,
      body: `Adds ${n} songs to \`${cfg.songsPath}\`.\n\n| # | Track | Artist | Genre |\n|---|---|---|---|\n${songs.map((s, i) => `| ${i + 1} | ${cell(s.title)} | ${cell([s.artist, ...s.featured].join(' x '))} | ${cell(s.genre)} |`).join('\n')}\n\n_Submitted with Treesh M.A.D._`,
      apply: t => applyOp(t, { kind:'add', block }) }, s => { lbl.textContent = s; });
    ready.forEach(it => removeItem(it)); renderQueue(); done(r, 'bulk', `${n} song${n > 1 ? 's' : ''}`);
    if (r.mode === 'live') setTimeout(loadCatalog, 800);
  } catch (e){ failModal(e); }
  finally { state.busy = false; updateBulkFoot(); }
}

/* ---------- projects ---------- */
state.project = null;
const SITE_URL = 'https://treesh.app';
const projUrl = p => `${SITE_URL}/${cfg.projectsDir.replace(/^\/+|\/+$/g, '')}/${p.slug}`;
const projPath = p => `${cfg.projectsDir.replace(/^\/+|\/+$/g, '')}/${p.slug}.html`;
function albums(){
  const m = new Map();
  state.catalog.songs.forEach(s => { if (!s.album) return; const k = normKey(s.album); if (!m.has(k)) m.set(k, { key: k, name: s.album, songs: [] }); m.get(k).songs.push(s); });
  return [...m.values()].sort((a, b) => b.songs.length - a.songs.length || a.name.localeCompare(b.name));
}
function projDefaults(al){
  const cnt = {}; al.songs.forEach(s => { cnt[s.artist] = (cnt[s.artist] || 0) + 1; });
  const artist = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0] || '';
  const dated = al.songs.map(s => ({ s, t: /\d{4}/.test(s.date) ? Date.parse(s.date) : NaN })).filter(x => !isNaN(x.t)).sort((a, b) => a.t - b.t);
  return { title: al.name, artist, cover: (al.songs.find(s => s.cover) || {}).cover || '', date: dated.length ? dated[0].s.date : (al.songs.find(s => s.date) || {}).date || '', desc: '', slug: slug(al.name) };
}
function renderProjects(){
  const grid = $('#proj-grid'), ed = $('#proj-editor');
  grid.hidden = !!state.project; ed.hidden = !state.project;
  if (state.project) return renderProjEditor();
  const pq = normKey($('#proj-search').value); $('#proj-tools').hidden = !!state.project;
  const list = albums().filter(al => !pq || normKey(al.name + ' ' + al.songs.map(x => x.title + ' ' + x.artist).join(' ')).includes(pq));
  grid.innerHTML = list.length ? list.map((al, i) => { const d = projDefaults(al); return `<button class="song proj-card" data-key="${esc(al.key)}" style="animation-delay:${Math.min(i, 12) * 30}ms;text-align:left" data-testid="project-card"><div class="cv">${d.cover ? `<img src="${esc(d.cover)}" alt="" loading="lazy">` : ''}</div><div class="inf"><h3 data-testid="project-card-title">${esc(al.name)}</h3><p>${esc(d.artist)}</p><div class="row"><span class="g" data-testid="project-card-count">${al.songs.length} track${al.songs.length > 1 ? 's' : ''}</span>${d.date ? `<span class="g">${esc(d.date)}</span>` : ''}${(() => { const up = al.songs.map(x => x.release).filter(isUpcoming).sort()[0]; return up ? dropBadge(up, 'project-soon-badge') : ''; })()}</div></div></button>`; }).join('')
    : `<div class="empty" data-testid="projects-empty">${icon('disc-album')}<b>No projects yet</b><span>Give songs the same “Album / project” in Compose and they’ll group here.</span></div>`;
  icons();
}
function openProject(key){
  const al = albums().find(a => a.key === key); if (!al) return;
  state.project = { ...projDefaults(al), tracks: [...al.songs], all: [...al.songs], status: '' };
  renderProjects(); window.scrollTo(0, 0); checkProject();
}
async function checkProject(){
  const p = state.project; if (!p) return;
  if (!signedIn()){ p.status = 'unknown'; return paintProjStatus(); }
  p.status = 'checking'; paintProjStatus();
  try { await gh.getFile(projPath(p), cfg.branch); p.status = 'published'; } catch (e){ p.status = e.status === 404 ? 'new' : 'unknown'; }
  paintProjStatus();
}
function paintProjStatus(){
  const el = $('#proj-status'), p = state.project; if (!el || !p) return;
  const m = { checking:['', 'Checking…'], published:['sync', 'Published'], new:['plain', 'Not published yet'], unknown:['', 'Status unknown'] }[p.status] || ['', ''];
  el.className = `lchip ${m[0]}`; el.textContent = m[1];
  const lbl = $('#proj-save-label'); if (lbl && !state.busy) lbl.textContent = `${p.status === 'published' ? 'Update' : 'Publish'} page${cfg.mode === 'pr' ? ' (PR)' : ''}`;
}
function buildProjectPage(p){
  const tracks = p.tracks.map(s => ({ t: s.title, a: s.h3 || s.artist, src: s.mp3, c: s.cover || p.cover, e: s.explicit, r: s.release || '' }));
  const data = JSON.stringify({ cover: p.cover, tracks }).replace(/</g, '\\u003c');
  const n = tracks.length, desc = p.desc || `${p.title} by ${p.artist} — ${n} track${n === 1 ? '' : 's'} on Treesh.`;
  const svg = d => `<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="${d}"/></svg>`;
  const PLAY = 'M8 5v14l11-7z', PREV = 'M6 6h2v12H6zm3.5 6 8.5 6V6z', NEXT = 'M16 6h2v12h-2zM6 18l8.5-6L6 6z';
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escText(p.title)} · ${escText(p.artist)} · Treesh</title>
<meta name="description" content="${esc(desc)}">
<meta property="og:type" content="music.album">
<meta property="og:title" content="${esc(p.title)} by ${esc(p.artist)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${esc(p.cover)}">
<meta property="og:url" content="${esc(projUrl(p))}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0a0a0b">
<link rel="icon" href="https://ik.imagekit.io/treesh/IMG_5825.png">
<link href="https://fonts.googleapis.com/css2?family=Manrope:wght@400..800&family=Special+Gothic+Expanded+One&family=Doto:wght@700..900&display=swap" rel="stylesheet">
<style>
:root{--p:#9328ff;--p2:#b779ff;--bg:#0a0a0b;--t:#f5f5f7;--m:rgba(245,245,247,.6);--s:rgba(255,255,255,.08)}
*{box-sizing:border-box}html,body{margin:0;background:var(--bg);color:var(--t);font-family:Manrope,system-ui,sans-serif;-webkit-font-smoothing:antialiased}
.bg{position:fixed;inset:-10%;z-index:0;background:url("${esc(p.cover)}") center/cover;filter:blur(90px) saturate(1.4);opacity:.35;pointer-events:none}
main{position:relative;z-index:1;max-width:1000px;margin:0 auto;padding:32px 20px 150px}
.top{display:inline-flex;align-items:center;gap:10px;margin-bottom:44px;color:var(--t);text-decoration:none;font-family:'Special Gothic Expanded One',sans-serif;font-size:13px;letter-spacing:.2em}
.top img{width:32px;height:32px;border-radius:10px}
.hero{display:grid;grid-template-columns:minmax(0,320px) 1fr;gap:40px;align-items:end}
.cv{display:block;width:100%;aspect-ratio:1;border-radius:28px;object-fit:cover;background:#18181c;box-shadow:0 40px 90px rgba(0,0,0,.6)}
.ey{font-size:11px;font-weight:800;letter-spacing:.3em;text-transform:uppercase;color:var(--p2)}
h1{margin:10px 0 10px;font-family:'Special Gothic Expanded One',sans-serif;font-weight:400;font-size:clamp(30px,5.2vw,56px);line-height:1.04;word-break:break-word}
.by{font-size:18px;font-weight:700}
.meta{margin-top:8px;color:var(--m);font-size:14px}.meta b{font-family:Doto,monospace;font-weight:900;color:var(--t)}
.desc{margin:18px 0 0;max-width:560px;color:var(--m);line-height:1.6;white-space:pre-line}
.all{display:inline-flex;align-items:center;gap:10px;margin-top:24px;padding:14px 26px;border:0;border-radius:999px;background:var(--p);color:#fff;font:700 15px Manrope,sans-serif;cursor:pointer;box-shadow:0 0 34px rgba(147,40,255,.45);transition:transform .15s}
.all:active{transform:scale(.96)}
ol{list-style:none;margin:48px 0 0;padding:0}
li{display:grid;grid-template-columns:40px 50px minmax(0,1fr) auto;gap:14px;align-items:center;padding:10px;border-radius:16px;cursor:pointer;transition:background-color .2s}
li:hover{background:rgba(255,255,255,.05)}li.on{background:rgba(147,40,255,.18)}
li .n{font-family:Doto,monospace;font-weight:900;text-align:center;color:var(--p2)}
li img{width:50px;height:50px;border-radius:12px;object-fit:cover;background:#18181c}
li b,li small{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}li b{font-size:15px}li small{margin-top:2px;color:var(--m);font-size:13px}
.e{display:inline-block;margin-left:6px;padding:0 5px;border-radius:4px;background:#fff;color:#000;font-size:10px;font-weight:800;vertical-align:2px}
.d{font-family:Doto,monospace;font-weight:800;font-size:14px;color:var(--m)}
li.lock{cursor:not-allowed;opacity:.55}li.lock .d{color:#ffb37d;font-family:Manrope,sans-serif;font-size:12px;font-weight:700}
.bar{position:fixed;left:12px;right:12px;bottom:12px;z-index:5;max-width:1000px;margin:0 auto;display:none;align-items:center;gap:12px;padding:10px 14px 14px 10px;border-radius:26px;background:rgba(18,18,20,.92);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);border:1px solid var(--s);box-shadow:0 20px 60px rgba(0,0,0,.6)}
.bar.on{display:flex}.bar img{width:46px;height:46px;border-radius:14px;object-fit:cover}
.bar .i{flex:1;min-width:0}.bar .i b,.bar .i small{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.bar .i small{color:var(--m);font-size:12px}
.bar button{display:grid;place-items:center;width:42px;height:42px;border:0;border-radius:50%;background:rgba(255,255,255,.08);color:#fff;cursor:pointer}
.bar .pp{background:var(--p)}
.pg{position:absolute;left:20px;right:20px;bottom:6px;height:3px;border-radius:3px;background:var(--s);overflow:hidden}.pg i{display:block;height:100%;width:0;background:var(--p)}
.foot{margin-top:40px;color:var(--m);font-size:13px}.foot a{color:var(--p2)}
@media (max-width:720px){.hero{grid-template-columns:1fr;gap:24px}.cv{max-width:320px}li{grid-template-columns:28px 44px minmax(0,1fr) auto;gap:10px;padding:8px}li img{width:44px;height:44px}}
</style>
</head>
<body>
<div class="bg"></div>
<main>
<a class="top" href="${SITE_URL}"><img src="https://ik.imagekit.io/treesh/IMG_5825.png" alt="">TREESH</a>
<section class="hero">
<img class="cv" src="${esc(p.cover)}" alt="${esc(p.title)} cover">
<div>
<div class="ey">${n > 1 ? 'Project' : 'Single'}</div>
<h1>${escText(p.title)}</h1>
<div class="by">${escText(p.artist)}</div>
<div class="meta">${p.date ? escText(p.date) + ' · ' : ''}<b>${n}</b> track${n === 1 ? '' : 's'}</div>
${p.desc ? `<p class="desc">${escText(p.desc)}</p>` : ''}
<button class="all" id="all">${svg(PLAY)}Play all</button>
</div>
</section>
<ol id="list">
${tracks.map((t, i) => `<li data-i="${i}"><span class="n">${i + 1}</span><img src="${esc(t.c)}" alt="" loading="lazy"><span><b>${escText(t.t)}${t.e ? '<span class="e">E</span>' : ''}</b><small>${escText(t.a)}</small></span><span class="d"></span></li>`).join('\n')}
</ol>
<p class="foot">Listen to more on <a href="${SITE_URL}">treesh.app</a></p>
</main>
<div class="bar" id="bar"><img id="bc" alt=""><div class="i"><b id="bt"></b><small id="ba"></small></div><button id="bp" aria-label="Previous">${svg(PREV)}</button><button class="pp" id="bpp" aria-label="Play or pause">${svg(PLAY)}</button><button id="bn" aria-label="Next">${svg(NEXT)}</button><div class="pg"><i id="bpg"></i></div></div>
<script>
var D = ${data}, A = new Audio(), cur = -1, rows = [].slice.call(document.querySelectorAll('#list li'));
var PLAY = '${PLAY}', PAUSE = 'M6 5h4v14H6zm8 0h4v14h-4z';
function g(id){ return document.getElementById(id); }
function fmt(s){ return isFinite(s) ? Math.floor(s / 60) + ':' + ('0' + Math.floor(s % 60)).slice(-2) : ''; }
function locked(t){ return t.r && new Date(t.r) > Date.now(); }
function icon(d){ g('bpp').querySelector('path').setAttribute('d', d); }
function play(i){
  if (i < 0 || i >= D.tracks.length) return;
  var t = D.tracks[i]; if (locked(t)) return;
  if (i === cur){ A.paused ? A.play() : A.pause(); return; }
  cur = i; A.src = t.src; A.play();
  g('bc').src = t.c || D.cover; g('bt').textContent = t.t; g('ba').textContent = t.a; g('bar').classList.add('on');
  rows.forEach(function(r, k){ r.classList.toggle('on', k === i); });
}
function step(dir){ for (var i = cur + dir; i >= 0 && i < D.tracks.length; i += dir){ if (!locked(D.tracks[i])) return play(i); } }
rows.forEach(function(r, i){
  var t = D.tracks[i], d = r.querySelector('.d');
  r.onclick = function(){ play(i); };
  if (locked(t)){ r.classList.add('lock'); d.textContent = 'Drops ' + new Date(t.r).toLocaleDateString('en-US', { month:'short', day:'numeric' }); return; }
  var m = new Audio(); m.preload = 'metadata'; m.src = t.src; m.onloadedmetadata = function(){ d.textContent = fmt(m.duration); };
});
g('all').onclick = function(){ for (var i = 0; i < D.tracks.length; i++){ if (!locked(D.tracks[i])) return play(i); } };
g('bpp').onclick = function(){ cur < 0 ? g('all').onclick() : (A.paused ? A.play() : A.pause()); };
g('bp').onclick = function(){ step(-1); }; g('bn').onclick = function(){ step(1); };
A.onplay = function(){ icon(PAUSE); }; A.onpause = function(){ icon(PLAY); }; A.onended = function(){ step(1); };
A.ontimeupdate = function(){ g('bpg').style.width = (A.duration ? A.currentTime / A.duration * 100 : 0) + '%'; };
<\/script>
</body>
</html>
`;
}
function renderProjEditor(){
  const p = state.project, ed = $('#proj-editor');
  const f = (id, k, label, ph, tid, extra = '') => `<div class="field"><label for="${id}">${label}</label><input class="input" id="${id}" data-pk="${k}" value="${esc(p[k])}" placeholder="${ph}" ${extra} data-testid="${tid}"></div>`;
  ed.innerHTML = `<div class="proj-head"><button class="btn btn-sm" data-pact="back" data-testid="project-back-btn">${icon('arrow-left')}All projects</button><span class="lchip" id="proj-status" data-testid="project-status"></span></div>
  <div class="proj-layout">
    <div class="proj-form">
      <div class="card"><div class="card-head"><span class="num">01</span><h2>Project page</h2><p>Defaults come from the tracks</p></div>
        <div class="grid2">
          <div class="span2">${f('p-title', 'title', 'Project title', 'Album name', 'project-title-input')}</div>
          ${f('p-artist', 'artist', 'Artist', 'Main artist', 'project-artist-input', 'list="roster-list"')}
          ${f('p-date', 'date', 'Release date', 'May 10, 2025', 'project-date-input')}
          <div class="span2">${f('p-cover', 'cover', 'Cover link', 'https://…', 'project-cover-input')}</div>
          <div class="span2">${f('p-slug', 'slug', 'Page address', 'love-the-experience', 'project-slug-input')}<p class="hint" id="p-url" data-testid="project-url"></p></div>
          <div class="field span2"><label for="p-desc">Description</label><textarea class="textarea" id="p-desc" data-pk="desc" placeholder="What’s this project about?" data-testid="project-desc-input">${esc(p.desc)}</textarea></div>
        </div>
      </div>
      <div class="card"><div class="card-head"><span class="num">02</span><h2>Tracklist</h2><p><button type="button" class="lbl-action" data-pact="resettracks" data-testid="project-reset-tracks-btn">Reset</button></p></div>
        <ol class="cat-list" id="p-tracks" data-testid="project-tracklist"></ol>
      </div>
    </div>
    <div class="proj-prev"><div class="lbl-row">${icon('eye')}Live preview</div><iframe id="p-frame" sandbox="allow-scripts" title="Project page preview" data-testid="project-preview-frame"></iframe></div>
  </div>
  <div class="lyr-foot proj-foot"><div class="seg mode-seg" data-mode="${cfg.mode}" data-testid="project-mode-toggle"><span class="ind"></span><button type="button" data-mode="pr" class="${cfg.mode === 'pr' ? 'on' : ''}" data-testid="project-mode-pr-btn">${icon('git-pull-request')}<span class="t">Review</span></button><button type="button" data-mode="live" class="${cfg.mode === 'live' ? 'on' : ''}" data-testid="project-mode-live-btn">${icon('zap')}<span class="t">Go live</span></button></div><button class="btn" data-pact="copy" data-testid="project-copy-code-btn">${icon('copy')}Copy code</button><button class="btn btn-primary" data-pact="publish" id="proj-save" data-testid="project-publish-btn">${icon('globe')}<span id="proj-save-label">Publish page</span></button></div>`;
  renderProjTracks(); refreshProjPreview(); paintProjStatus(); icons();
}
function renderProjTracks(){
  const p = state.project;
  $('#p-tracks').innerHTML = p.tracks.length ? p.tracks.map((s, i) => `<li class="ro-row" data-n="${i}" data-testid="project-track-row"><span class="pos">${String(i + 1).padStart(2, '0')}</span><img ${s.cover ? `src="${esc(s.cover)}"` : ''} alt=""><div class="t"><b>${esc(s.title)}</b><small>${esc(s.h3 || s.artist)}</small></div><div class="mv"><button type="button" class="icon-btn" data-pact="up" title="Move up" data-testid="project-track-up-btn">${icon('chevron-up')}</button><button type="button" class="icon-btn" data-pact="down" title="Move down" data-testid="project-track-down-btn">${icon('chevron-down')}</button><button type="button" class="icon-btn danger" data-pact="drop" title="Leave off this page" data-testid="project-track-remove-btn">${icon('x')}</button></div></li>`).join('') : '<p class="hint">No tracks. Press Reset to bring them back.</p>';
  icons();
}
const refreshProjPreview = debounce(() => {
  const p = state.project, fr = $('#p-frame'); if (!p || !fr) return;
  fr.srcdoc = buildProjectPage(p);
  $('#p-url').textContent = `Lives at ${projUrl(p)}`;
}, 300);
async function projAction(btn){
  const p = state.project, a = btn.dataset.pact, row = btn.closest('.ro-row'), n = row ? +row.dataset.n : -1;
  if (a === 'back'){ state.project = null; return renderProjects(); }
  if (a === 'copy') return copyText(buildProjectPage(p), 'Page code copied.');
  if (a === 'publish') return publishProject();
  if (a === 'resettracks') p.tracks = [...p.all];
  if (a === 'up' && n > 0) p.tracks.splice(n - 1, 0, p.tracks.splice(n, 1)[0]);
  if (a === 'down' && n < p.tracks.length - 1) p.tracks.splice(n + 1, 0, p.tracks.splice(n, 1)[0]);
  if (a === 'drop') p.tracks.splice(n, 1);
  renderProjTracks(); refreshProjPreview();
}
async function publishProject(){
  const p = state.project; if (state.busy) return;
  const errs = [!p.title && 'a title', !p.artist && 'an artist', !isUrl(p.cover) && 'a cover link', !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(p.slug) && 'a page address (lowercase letters, numbers and dashes)', !p.tracks.length && 'at least one track'].filter(Boolean);
  if (errs.length) return toast(`Add ${errs.join(', ')}.`, 'bad', 4000);
  if (!requireGitHub()) return;
  const btn = $('#proj-save'), lbl = $('#proj-save-label'), upd = p.status === 'published';
  state.busy = true; btn.disabled = true;
  try {
    const r = await commitFile({ path: projPath(p), create: true, apply: () => buildProjectPage(p), message: `${upd ? 'Update' : 'Publish'} project page: ${p.title} — ${p.artist}`, branchKey: `project-${p.slug.slice(0, 40)}`,
      body: `${upd ? 'Updates' : 'Publishes'} the project page for **${p.title}** by ${p.artist} at \`${projPath(p)}\` (${projUrl(p)}).\n\n${p.tracks.map((s, i) => `${i + 1}. ${s.title}`).join('\n')}\n\n<img src="${p.cover}" width="160">\n\n_Submitted with Treesh M.A.D._` }, s => { lbl.textContent = s; });
    if (r.mode === 'live') p.status = 'published';
    done(r, 'project', p.title, { href: projUrl(p) });
  } catch (e){ failModal(e); }
  finally { state.busy = false; btn.disabled = false; paintProjStatus(); }
}
function wireProjects(){
  $('#proj-grid').addEventListener('click', e => { const c = e.target.closest('.proj-card'); if (c) openProject(c.dataset.key); });
  const ed = $('#proj-editor');
  ed.addEventListener('click', e => { const b = e.target.closest('[data-pact]'); if (b && !b.disabled) projAction(b); });
  ed.addEventListener('input', e => { const k = e.target.dataset.pk; if (!k || !state.project) return; state.project[k] = k === 'desc' ? e.target.value.trim() : e.target.value.trim(); refreshProjPreview(); });
  ed.addEventListener('change', e => { if (e.target.id === 'p-slug'){ const v = slug(e.target.value); e.target.value = state.project.slug = v; refreshProjPreview(); checkProject(); } });
}

/* ---------- models ---------- */
state.models = []; state.modelsRaw = {}; state.modelsMissing = false;
const opt = a => a.map(x => [x, x]);
const MODEL_SECTIONS = [
  ['Identity', 'Who scouts are looking at', [
    ['name', 'Model name', 'text', { req: 1, ph: 'Professional name', span: 2 }],
    ['birthday', 'Birthday', 'text', { type:'date' }], ['state', 'Home state', 'text', { list:'us-states', ph:'Pick a state or type another place' }],
    ['division', 'Division', 'select', { opts: opt(['Women', 'Men', 'Non-binary', 'Teens', 'Kids']) }],
    ['board', 'Board', 'select', { opts: opt(['Main', 'Development / New Faces', 'Commercial', 'Curve', 'Petite', 'Fitness', 'Mature / Classic', 'Parts']) }],
    ['age', 'Age', 'text', { ph: '22', mode: 'numeric' }],
    ['pronouns', 'Pronouns', 'text', { ph: 'she/her' }],
    ['location', 'Based in', 'text', { ph: 'Atlanta, GA' }],
    ['banner', 'Banner image', 'text', { ph: 'Defaults to the headshot', span: 2 }],
    ['bg-pos', 'Desktop banner position', 'text', { ph: 'center top' }],
    ['bg-pos-mobile', 'Mobile banner position', 'text', { ph: 'Defaults to desktop' }],
    ['agency', 'Agency', 'text', { ph: 'Independent / mother agency' }],
    ['availability', 'Availability', 'select', { opts: opt(['Available', 'Limited', 'Booked', 'On hold']) }],
    ['travel', 'Travel', 'select', { opts: opt(['Will travel', 'Local only', 'With notice', 'Has passport']) }]
  ]],
  ['Sizes', 'Standard sizing for wardrobe & fittings', [
    ['shoe', 'Shoe (US)', 'text', { ph: '8.5' }], ['dress', 'Dress (US)', 'text', { ph: '4' }],
    ['suit', 'Suit / jacket', 'text', { ph: '40R' }], ['shirt', 'Shirt / top', 'text', { ph: 'M' }],
    ['pants', 'Pants (waist x length)', 'text', { ph: '30x32' }], ['bra', 'Bra', 'text', { ph: '34B' }]
  ]],
  ['Look', 'Features that get you cast', [
    ['hair-color', 'Hair color', 'select', { opts: opt(['Black', 'Dark brown', 'Brown', 'Light brown', 'Blonde', 'Red', 'Auburn', 'Gray', 'Colored', 'Bald / shaved']) }],
    ['hair-length', 'Hair length', 'select', { opts: opt(['Shaved', 'Short', 'Medium', 'Long', 'Extra long']) }],
    ['hair-texture', 'Hair texture', 'select', { opts: opt(['Straight', 'Wavy', 'Curly', 'Coily', 'Locs', 'Braids']) }],
    ['eye-color', 'Eye color', 'select', { opts: opt(['Brown', 'Dark brown', 'Hazel', 'Green', 'Blue', 'Gray', 'Amber']) }],
    ['skin-tone', 'Skin tone', 'text', { ph: 'Deep, medium, fair…' }],
    ['ethnicity', 'Ethnicity (optional)', 'text', { ph: 'As the model describes it' }],
    ['tattoos', 'Tattoos', 'select', { opts: opt(['None', 'Small / hidden', 'Visible', 'Many']) }],
    ['piercings', 'Piercings', 'text', { ph: 'Ears, nose…' }]
  ]],
  ['Work', 'Experience & what they book', [
    ['experience', 'Experience', 'select', { opts: opt(['New face', 'Developing', 'Experienced', 'Professional']) }],
    ['categories', 'Categories', 'chips', { span: 2, opts: ['Runway', 'Editorial', 'Commercial', 'Print', 'E-commerce', 'Beauty', 'Fitness', 'Swim', 'Lingerie', 'Hand / parts', 'Music video', 'Promo / events', 'Influencer', 'Acting'] }],
    ['skills', 'Special skills', 'text', { ph: 'Dance, acting, sports, instruments…', span: 2 }],
    ['languages', 'Languages', 'text', { ph: 'English, Spanish' }],
    ['credits', 'Notable credits', 'text', { ph: 'Brands, shows, campaigns' }]
  ]],
  ['Links & booking', 'Where scouts can see more', [
    ['instagram', 'Instagram', 'text', { ph: '@handle' }], ['tiktok', 'TikTok', 'text', { ph: '@handle' }],
    ['portfolio', 'Portfolio link', 'text', { ph: 'https://…' }], ['video', 'Walk / intro video', 'text', { ph: 'YouTube link or ID' }],
    ['email', 'Booking email', 'text', { ph: 'bookings@…', span: 2 }],
    ['bio', 'Bio', 'textarea', { span: 2, ph: 'Personality, background, what makes them stand out' }]
  ]]
];
const MEAS = [['height', 'Height'], ['bust', 'Bust / chest'], ['waist', 'Waist'], ['hips', 'Hips'], ['inseam', 'Inseam']];
const MODEL_KEYS = MODEL_SECTIONS.flatMap(s => s[2].map(f => f[0]));
const inToCm = v => Math.round(v * 2.54 * 10) / 10, cmToIn = v => Math.round(v / 2.54 * 10) / 10;
const ftIn = cm => { const t = Math.round(cm / 2.54); return `${Math.floor(t / 12)}'${t % 12}"`; };
function parseMeas(v, unit, isHeight){
  v = String(v || '').trim(); if (!v) return null;
  const m = v.match(/^(\d+)\s*(?:'|’|ft)\s*(\d+(?:\.\d+)?)?/i);
  if (unit === 'in' && isHeight && m) return inToCm(+m[1] * 12 + +(m[2] || 0));
  const n = parseFloat(v); if (isNaN(n)) return null;
  return unit === 'in' ? inToCm(n) : n;
}
const showMeas = (cm, unit, isHeight) => cm == null ? '' : unit === 'cm' ? String(cm) : isHeight ? ftIn(cm) : String(cmToIn(cm));
const measLine = m => [m.bust, m.waist, m.hips].every(x => x != null) ? [m.bust, m.waist, m.hips].map(x => Math.round(cmToIn(x))).join('-') : '';
function findArticleBlocks(text, cls, idAttr){
  const cr = commentRanges(text), out = [], re = /<article\b(?:[^>"']|"[^"]*"|'[^']*')*>[\s\S]*?<\/article>/gi, cre = new RegExp(`class\\s*=\\s*["'][^"']*\\b${cls}\\b`, 'i'); let m;
  while ((m = re.exec(text))){
    if (inRanges(cr, m.index) || !cre.test(m[0].slice(0, m[0].indexOf('>')))) continue;
    const id = (m[0].match(new RegExp(`${idAttr}\\s*=\\s*"([^"]*)"`, 'i')) || [])[1];
    if (id) out.push({ id: id.trim(), raw: m[0] });
  }
  return out;
}
function parseModels(text){
  return findModelBlocks(text).map(b => {
    const a = rawAttrs(b.raw), g = k => (a['data-' + k] || '').trim(), num = k => g(k) === '' || isNaN(+g(k)) ? null : +g(k);
    const photos = [...g('photos').split('|').filter(Boolean).map(url => ({ url, kind: 'portfolio' })), ...g('digitals').split('|').filter(Boolean).map(url => ({ url, kind: 'digital' }))];
    const o = { id: b.id, raw: b.raw, attrs: a, headshot: g('headshot'), photos, meas: {} };
    MODEL_KEYS.forEach(k => { o[k] = g(k); });
    MEAS.forEach(([k]) => { o.meas[k] = num(k + '-cm'); });
    o.banner = g('bg') && g('bg') !== o.headshot ? g('bg') : '';
    return o;
  });
}
const MODEL_KNOWN = new Set(['class', 'data-model-id', 'data-model-sort', 'data-bg', 'data-bg-pos', 'data-headshot', 'data-photos', 'data-digitals', 'data-height-ft', ...MODEL_KEYS.map(k => 'data-' + k), ...MEAS.flatMap(([k]) => [`data-${k}-cm`, `data-${k}-in`])]);
function buildModelBlock(md, orig){
  const at = ['class="model"', `data-model-id="${esc(md.id)}"`, `data-name="${esc(md.name)}"`, 'data-model-sort="[data-model-id]"'], add = (k, v) => { if (v !== '' && v != null) at.push(`data-${k}="${esc(v)}"`); };
  MODEL_KEYS.filter(k => k !== 'name' && k !== 'banner' && k !== 'bg-pos').forEach(k => add(k, md[k]));
  MEAS.forEach(([k]) => { const cm = md.meas[k]; if (cm == null) return; add(k + '-cm', cm); add(k + '-in', cmToIn(cm)); });
  if (md.meas.height != null) add('height-ft', ftIn(md.meas.height));
  const port = md.photos.filter(p => p.kind === 'portfolio').map(p => p.url), dig = md.photos.filter(p => p.kind === 'digital').map(p => p.url);
  add('bg', isUrl(md.banner) ? md.banner : md.headshot); add('bg-pos', md['bg-pos'] || 'center top'); add('headshot', md.headshot); add('photos', port.join('|')); add('digitals', dig.join('|'));
  if (orig) Object.entries(orig).forEach(([k, v]) => { if (!MODEL_KNOWN.has(k)) at.push(`${k}="${esc(v)}"`); });
  const sub = [md.board, md.meas.height != null ? ftIn(md.meas.height) : '', measLine(md.meas)].filter(Boolean).join(' · ');
  return `<div ${at.join(' ')}>
                      <div class="model__thumbnail">
                        <img class="model__blur" src="${esc(md.headshot)}" alt="Model" />
                        <img class="model__image" src="${esc(md.headshot)}" alt="${esc(md.name)}" />
                        <div class="model__ring"></div>
                      </div>
                      <div class="model__label">
                        <p>${escText(md.name)}</p>
                        <p class="capital">${escText(sub || 'Model')}</p>
                      </div>
                      <div class="model__photos" hidden>
${md.photos.map((p, i) => `                        <img src="${esc(p.url)}" alt="${esc(md.name)} ${p.kind} ${i + 1}" data-kind="${p.kind}" loading="lazy" />`).join('\n')}
                      </div>
                    </div>`;
}
async function loadModels(){
  let text = ''; state.modelsMissing = false;
  try { text = (await loadText('models')).text; } catch { state.modelsMissing = true; }
  setModels(text);
}
function setModels(text){
  state.models = parseModels(text || ''); state.modelsRaw = {};
  state.models.forEach(m => { state.modelsRaw[m.id] = m.raw; });
  $('#mod-count').textContent = state.models.length || '··';
  if (state.view === 'models') renderModels();
  homePaint();
  if (state.shelfPaint) state.shelfPaint();
}
function renderModels(){
  const q = normKey($('#mod-search').value);
  const pass = modelFilter(), list = state.models.filter(m => (!q || normKey([m.name, m.location, m.board, m.categories, m.agency].join(' ')).includes(q)) && pass(m));
  $('#mf-count').textContent = state.models.length ? `Showing ${list.length} of ${state.models.length} model${state.models.length === 1 ? '' : 's'}` : '';
  $('#mod-note').hidden = !state.modelsMissing;
  $('#mod-grid').innerHTML = list.length ? list.map((m, i) => `<article class="model-card" style="animation-delay:${Math.min(i, 12) * 30}ms" data-testid="model-card-${esc(m.id)}">
      <div class="mc-img" style="${m.headshot ? `background-image:url(&quot;${esc(m.headshot)}&quot;)` : ''}">${m.headshot ? '' : icon('user-round')}<span class="mc-av ${normKey(m.availability)}">${esc(m.availability || 'Available')}</span>${hasDraft(MODEL_DRAFT + m.id) ? `<span class="mc-draft" title="Unsaved edits kept in this browser" data-testid="model-draft-badge">${icon('pencil-line')}Draft</span>` : ''}
        <div class="a-acts"><button class="icon-btn" data-mact="comp" data-id="${esc(m.id)}" title="Comp card" data-testid="model-comp-btn">${icon('id-card')}</button><button class="icon-btn" data-mact="edit" data-id="${esc(m.id)}" title="Edit" data-testid="model-edit-btn">${icon('pencil')}</button><button class="icon-btn danger" data-mact="delete" data-id="${esc(m.id)}" title="Remove" data-testid="model-delete-btn">${icon('trash-2')}</button></div></div>
      <div class="mc-inf"><h3 data-testid="model-card-name">${esc(m.name)}</h3><p>${esc([m.board, m.location].filter(Boolean).join(' · '))}</p>
        <div class="mc-stats"><span><small>Height</small><b>${m.meas.height != null ? ftIn(m.meas.height) : '—'}</b></span><span><small>B-W-H</small><b>${measLine(m.meas) || '—'}</b></span><span><small>Photos</small><b>${m.photos.length}</b></span></div></div>
    </article>`).join('')
    : `<div class="empty" data-testid="models-empty">${icon('camera')}<b>${state.models.length ? 'No matches' : 'No models yet'}</b><span>${state.models.length ? 'Try another search.' : 'Add the first model and Treesh M.A.D. will create content/models.html for you.'}</span></div>`;
  icons();
}
function modelFieldHtml([k, label, type, o = {}]){
  const id = 'm-' + k, sp = o.span ? ' span2' : '', req = o.req ? ' <span class="req">*</span>' : '';
  if (type === 'select') return `<div class="field${sp}"><label for="${id}">${label}</label><select class="select" id="${id}" data-mk="${k}" data-testid="model-${k}-input"><option value="">—</option>${o.opts.map(([v, t]) => `<option value="${esc(v)}">${esc(t)}</option>`).join('')}</select></div>`;
  if (type === 'textarea') return `<div class="field${sp}"><label for="${id}">${label}</label><textarea class="textarea" id="${id}" data-mk="${k}" placeholder="${esc(o.ph || '')}" data-testid="model-${k}-input"></textarea></div>`;
  if (type === 'chips') return `<div class="field${sp}"><span class="lbl">${label}</span><div class="suggest" id="${id}" data-chips="${k}" data-testid="model-${k}-chips">${o.opts.map(c => `<button type="button" class="sug" data-chip="${esc(c)}">${esc(c)}</button>`).join('')}</div></div>`;
  return `<div class="field${sp}" data-mf="${k}"><label for="${id}">${label}${req}</label><input class="input" id="${id}" data-mk="${k}" ${o.type ? `type="${o.type}"` : ''} ${o.list ? `list="${o.list}"` : ''} placeholder="${esc(o.ph || '')}" ${o.mode ? `inputmode="${o.mode}"` : ''} data-testid="model-${k}-input"><p class="err" data-testid="model-error-${k}"></p></div>`;
}
function openModelDrawer(ed){
  if (!requireGitHub()) return;
  const root = $('#drawer-root'), unitKey = 'treesh_mad_units';
  root.innerHTML = ''; root.appendChild($('#tpl-model').content.cloneNode(true));
  let closed = false;
  const close = (keep = true) => { if (closed) return; if (keep) writeM(); closed = true; window.removeEventListener('beforeunload', writeM); root.innerHTML = ''; document.removeEventListener('keydown', onKey); paintModelBtn(); renderModels(); if (keep && hasDraft(dKey)) toast('Draft kept. Pick up where you left off any time.', 'info'); };
  const onKey = e => { if (e.key === 'Escape' && !$('.modal-wrap')) close(); };
  document.addEventListener('keydown', onKey);
  $$('[data-close]', root).forEach(b => b.addEventListener('click', () => close()));
  const nextId = String(state.models.reduce((m, x) => Math.max(m, parseInt(x.id, 10) || 0), 0) + 1);
  const M = { id: ed ? ed.id : nextId, unit: localStorage.getItem(unitKey) || 'in', meas: ed ? { ...ed.meas } : {}, photos: ed ? ed.photos.map(p => ({ ...p })) : [], headshot: ed ? ed.headshot : '' };
  if (ed) $('.drawer-head h2', root).textContent = 'Edit model';
  $('#m-id').textContent = '#' + M.id;
  $('#m-sections').innerHTML = MODEL_SECTIONS.map(([t, hint, fields], i) => `${i === 1 ? measHtml() : ''}<div class="set-sec m-sec"><h3>${icon(['id-card', 'shirt', 'scan-face', 'briefcase', 'link'][i])}${t}<small>${hint}</small></h3><div class="grid2">${fields.map(modelFieldHtml).join('')}</div></div>`).join('');
  function measHtml(){ return `<div class="set-sec m-sec"><h3>${icon('ruler')}Measurements<small>What every scout checks first</small></h3><div class="seg m-unit" data-mode="${M.unit === 'cm' ? 'live' : 'pr'}" data-testid="model-unit-toggle"><span class="ind"></span><button type="button" data-unit="in" class="${M.unit === 'in' ? 'on' : ''}" data-testid="model-unit-in-btn">ft / in</button><button type="button" data-unit="cm" class="${M.unit === 'cm' ? 'on' : ''}" data-testid="model-unit-cm-btn">cm</button></div><div class="grid3 m-meas">${MEAS.map(([k, l]) => `<div class="field" data-mf="${k}"><label for="mm-${k}">${l}${k === 'height' ? ' <span class="req">*</span>' : ''}</label><input class="input" id="mm-${k}" data-meas="${k}" inputmode="decimal" data-testid="model-${k}-input"><p class="hint" id="mmh-${k}"></p><p class="err" data-testid="model-error-${k}"></p></div>`).join('')}</div></div>`; }
  const fillMeas = () => MEAS.forEach(([k]) => { $('#mm-' + k).value = showMeas(M.meas[k], M.unit, k === 'height'); $('#mm-' + k).placeholder = M.unit === 'cm' ? (k === 'height' ? '178' : '86') : (k === 'height' ? `5'10"` : '34'); });
  if (ed) MODEL_KEYS.forEach(k => { const el = $(`[data-mk="${k}"]`, root); if (el) el.value = ed[k] || ''; });
  const chosen = new Set(ed ? splitNames(ed.categories) : []);
  const paintChips = () => $$('[data-chip]', root).forEach(b => b.classList.toggle('on', chosen.has(b.dataset.chip)));
  const dKey = MODEL_DRAFT + (ed ? ed.id : 'new');
  const snapM = () => ({ f: Object.fromEntries(MODEL_KEYS.map(k => [k, ($(`[data-mk="${k}"]`, root) || {}).value || ''])), cats: [...chosen], meas: Object.fromEntries(Object.entries(M.meas).filter(([, v]) => v != null)), photos: M.photos.filter(p => isUrl(p.url)).map(({ url, kind }) => ({ url, kind })), headshot: M.headshot });
  const baseM = JSON.stringify(snapM());
  const paintM = () => { const d = safeJSON(localStorage.getItem(dKey)); $('#m-draft').hidden = !d.savedAt; if (d.savedAt) $('#m-draft-text').textContent = `Draft autosaved · ${when(d.savedAt)}`; paintDraftCount(); };
  const writeM = () => { if (closed) return; const s = snapM(); storeDraft(dKey, s, JSON.stringify(s) === baseM); paintM(); };
  const saveM = debounce(writeM, 400);
  const dr = safeJSON(localStorage.getItem(dKey));
  if (dr.savedAt){
    Object.entries(dr.f || {}).forEach(([k, v]) => { const el = $(`[data-mk="${k}"]`, root); if (el) el.value = v; });
    chosen.clear(); (dr.cats || []).forEach(c => chosen.add(c));
    M.meas = { ...(dr.meas || {}) }; M.photos = (dr.photos || []).map(p => ({ ...p })); M.headshot = dr.headshot || '';
    setTimeout(() => toast(`Restored your ${ed ? 'unsaved edits' : 'draft'} from ${when(dr.savedAt)}.`, 'info', 4000), 50);
  }
  window.addEventListener('beforeunload', writeM);
  $('#m-draft-discard').addEventListener('click', () => { localStorage.removeItem(dKey); close(false); openModelDrawer(ed); toast('Draft discarded.', 'info'); });
  const read = () => { const o = { id: M.id, meas: M.meas, photos: M.photos.filter(p => isUrl(p.url)).map(({ url, kind }) => ({ url, kind })) }; MODEL_KEYS.forEach(k => { const el = $(`[data-mk="${k}"]`, root); o[k] = el ? el.value.trim() : ''; }); o.categories = [...chosen].join(', '); o.video = ytId(o.video); o.instagram = o.instagram.replace(/^@?/, o.instagram ? '@' : ''); o.headshot = isUrl(M.headshot) && o.photos.some(p => p.url === M.headshot) ? M.headshot : (o.photos[0] || {}).url || ''; return o; };
  const code = () => buildModelBlock(read(), ed ? rawAttrs(state.modelsRaw[ed.id]) : null);
  let ppM = null;
  setTimeout(() => { if (!$('#m-pp')) return; ppM = mountProfilePreview($('#m-pp'), () => { const md = read(), h = md.meas.height; return { bg: isUrl(md.banner) ? md.banner : md.headshot, photo: md.headshot, name: md.name || 'New model', kick: md.division || 'Model', loc: md.location, bio: md.bio, posD: md['bg-pos'] || 'center top', posM: md['bg-pos-mobile'], stats: [[h != null ? ftIn(h) : '', 'Height'], [md.board || '', 'Board'], [md.availability || 'Available', '']] }; }, { mobile: () => $('[data-mk="bg-pos-mobile"]', root), desktop: () => $('[data-mk="bg-pos"]', root) }); posChips($('[data-mk="bg-pos"]', root), 'model-bgpos-desktop'); posChips($('[data-mk="bg-pos-mobile"]', root), 'model-bgpos-mobile'); }, 0);
  const preview = () => {
    const md = read();
    $('#m-pv').style.backgroundImage = md.headshot ? `url("${md.headshot}")` : ''; $('#m-pv-name').textContent = md.name || 'New model';
    $('#m-pv-sub').textContent = [md.meas.height != null ? ftIn(md.meas.height) : '', measLine(md.meas), md.location].filter(Boolean).join(' · ') || 'Measurements show here';
    MEAS.forEach(([k]) => { const cm = M.meas[k]; $('#mmh-' + k).textContent = cm == null ? '' : M.unit === 'cm' ? (k === 'height' ? ftIn(cm) : cmToIn(cm) + ' in') : cm + ' cm'; });
    if (ppM) ppM();
    if ($('#m-code-panel').classList.contains('open')) $('#m-code').innerHTML = highlight(code());
  };
  const paintPhotos = () => {
    $('#m-photos').innerHTML = M.photos.length ? M.photos.map((p, i) => `<div class="m-ph ${p.url === M.headshot || (!isUrl(M.headshot) && i === 0) ? 'hs' : ''} ${isUrl(p.url) ? '' : 'local'}" data-i="${i}" style="background-image:url(&quot;${esc(p.local || p.url)}&quot;)" data-testid="model-photo-tile">
        <button type="button" class="m-kind" data-pa="kind" title="Switch portfolio / digital" data-testid="model-photo-kind-btn">${p.kind === 'digital' ? 'Digital' : 'Portfolio'}</button>
        ${p.busy ? `<span class="m-busy">${EQ}${esc(p.busy)}</span>` : isUrl(p.url) ? '' : '<span class="m-busy warn">Needs a link</span>'}
        <div class="m-pa"><button type="button" class="icon-btn" data-pa="star" title="Use as headshot" data-testid="model-photo-headshot-btn">${icon('star')}</button><button type="button" class="icon-btn" data-pa="left" title="Move earlier" data-testid="model-photo-left-btn">${icon('chevron-left')}</button><button type="button" class="icon-btn danger" data-pa="remove" title="Remove" data-testid="model-photo-remove-btn">${icon('x')}</button></div></div>`).join('')
      : `<p class="hint" data-testid="model-photos-empty">No photos yet. Upload, paste links or import a batch. The first photo becomes the headshot.</p>`;
    $('#m-ph-count').textContent = `${M.photos.filter(p => isUrl(p.url)).length} photos`;
    icons(); preview(); saveM();
  };
  const addUrls = (urls, kind) => { let n = 0; urls.forEach(u => { u = u.trim().replace(/[),.;]+$/, ''); if (isUrl(u) && !M.photos.some(p => p.url === u)){ M.photos.push({ url: u, kind }); n++; } }); paintPhotos(); return n; };
  const addFiles = files => {
    const imgs = [...files].filter(f => /^image\//.test(f.type)); if (!imgs.length) return toast('No images in that drop.', 'bad');
    const kind = $('#m-kind').value;
    imgs.forEach(async f => {
      const p = { url: '', local: URL.createObjectURL(f), kind, busy: cloudReady() ? 'Uploading…' : '' };
      M.photos.push(p); paintPhotos();
      if (!cloudReady()) return;
      try { p.url = await cloudUpload(f, 'image', pr => { p.busy = `Uploading ${Math.round(pr * 100)}%`; }); } catch (e){ toast(e.message, 'bad'); }
      p.busy = ''; paintPhotos();
    });
    if (!cloudReady()) toast('Sign in to M.A.D. to upload photos to ImageKit, or paste hosted links.', 'info', 4500);
  };
  const d = $('#m-drop'), inp = $('#m-file');
  d.addEventListener('click', () => inp.click());
  inp.addEventListener('change', () => { addFiles(inp.files); inp.value = ''; });
  ['dragenter', 'dragover'].forEach(ev => d.addEventListener(ev, e => { e.preventDefault(); d.classList.add('over'); }));
  ['dragleave', 'drop'].forEach(ev => d.addEventListener(ev, e => { e.preventDefault(); d.classList.remove('over'); }));
  d.addEventListener('drop', e => addFiles(e.dataTransfer.files));
  $('#m-add-link').addEventListener('click', () => { const v = val('m-link'); if (!isUrl(v)) return toast('Paste a full https:// image link.', 'bad'); addUrls([v], $('#m-kind').value); $('#m-link').value = ''; });
  $('#m-link').addEventListener('keydown', e => { if (e.key === 'Enter'){ e.preventDefault(); $('#m-add-link').click(); } });
  $('#m-import').addEventListener('click', () => { const t = $('#m-import-text').value, urls = [...new Set((t.match(/https?:\/\/[^\s"'<>]+/g) || []))]; if (!urls.length) return toast('No links found. Paste URLs, a list, or HTML with <img> tags.', 'bad'); const n = addUrls(urls, $('#m-kind').value); $('#m-import-text').value = ''; toast(`Imported ${n} photo${n === 1 ? '' : 's'}.`, 'ok'); });
  $('#m-photos').addEventListener('click', e => {
    const b = e.target.closest('[data-pa]'); if (!b) return; const i = +b.closest('.m-ph').dataset.i, p = M.photos[i];
    if (b.dataset.pa === 'kind') p.kind = p.kind === 'digital' ? 'portfolio' : 'digital';
    if (b.dataset.pa === 'star'){ if (!isUrl(p.url)) return toast('Give this photo a hosted link first.', 'info'); M.headshot = p.url; }
    if (b.dataset.pa === 'left' && i > 0) M.photos.splice(i - 1, 0, M.photos.splice(i, 1)[0]);
    if (b.dataset.pa === 'remove'){ if (p.local) URL.revokeObjectURL(p.local); M.photos.splice(i, 1); }
    paintPhotos();
  });
  $('.m-unit', root).addEventListener('click', e => { const b = e.target.closest('[data-unit]'); if (!b) return; M.unit = b.dataset.unit; localStorage.setItem(unitKey, M.unit); $('.m-unit', root).dataset.mode = M.unit === 'cm' ? 'live' : 'pr'; $$('[data-unit]', root).forEach(x => x.classList.toggle('on', x === b)); fillMeas(); preview(); });
  root.addEventListener('input', e => {
    const k = e.target.dataset.meas; if (k){ M.meas[k] = parseMeas(e.target.value, M.unit, k === 'height'); }
    const fl = e.target.closest('.field'); if (fl) fl.classList.remove('invalid');
    if (k || e.target.dataset.mk){ preview(); saveM(); }
  });
  $('#m-sections').addEventListener('click', e => { const c = e.target.closest('[data-chip]'); if (!c) return; chosen.has(c.dataset.chip) ? chosen.delete(c.dataset.chip) : chosen.add(c.dataset.chip); paintChips(); preview(); saveM(); });
  $('#m-code-toggle').addEventListener('click', e => { if (e.target.closest('#m-copy')) return copyText(code(), 'Model code copied.'); $('#m-code-panel').classList.toggle('open'); preview(); });
  $('#m-save').addEventListener('click', async () => {
    if (state.busy) return;
    const md = read(), err = {};
    if (!md.name) err.name = 'Every model needs a name.'; else if (state.models.some(x => normKey(x.name) === normKey(md.name) && (!ed || x.id !== ed.id))) err.name = `${md.name} is already on the board.`;
    if (md.meas.height == null) err.height = 'Height is the first thing scouts look for.';
    $$('.field[data-mf]', root).forEach(fl => { const k = fl.dataset.mf; fl.classList.toggle('invalid', !!err[k]); const p = $('.err', fl); if (p) p.textContent = err[k] || ''; });
    if (!md.photos.length) return toast('Add at least one photo with a hosted link.', 'bad');
    if (M.photos.some(p => p.busy)) return toast('Wait for uploads to finish.', 'info');
    if (Object.keys(err).length){ const f = $('.field.invalid', root); if (f) f.scrollIntoView({ block: 'center', behavior: 'smooth' }); return toast('Fix the highlighted fields.', 'bad'); }
    const skipped = M.photos.filter(p => !isUrl(p.url)).length;
    const btn = $('#m-save'), lbl = $('#m-save-label'), raw = ed && state.modelsRaw[ed.id];
    state.busy = true; btn.disabled = true;
    try {
      const r = await commitFile({ path: cfg.modelsPath, create: true, message: `${ed ? 'Update' : 'Add'} model: ${md.name}`, branchKey: `model-${ed ? 'edit-' : ''}${slug(md.name).slice(0, 40)}`,
        body: `${ed ? 'Updates' : 'Adds'} model **${md.name}** (#${md.id}) in \`${cfg.modelsPath}\`.\n\n| Height | B-W-H (in) | Board | Based in | Photos |\n|---|---|---|---|---|\n| ${ftIn(md.meas.height)} | ${measLine(md.meas) || '—'} | ${md.board || '—'} | ${md.location || '—'} | ${md.photos.length} |\n\n<img src="${md.headshot}" width="160">\n\n_Submitted with Treesh M.A.D._`,
        apply: t => { if (ed) return replaceRaw(t, raw, buildModelBlock(md, rawAttrs(raw))); const blocks = findModelBlocks(t).sort((x, y) => t.indexOf(x.raw) - t.indexOf(y.raw)); md.id = String(Math.max(+M.id, ...blocks.map(b => (parseInt(b.id, 10) || 0) + 1))); const block = buildModelBlock(md, null), pos = blocks.length ? t.lastIndexOf('\n', t.indexOf(blocks[0].raw) - 1) + 1 : 0; return t.slice(0, pos) + block + '\n\n' + t.slice(pos); } }, s => { lbl.textContent = s; });
      localStorage.removeItem(dKey); close(false); done(r, ed ? 'model-edit' : 'model', `${md.name} (#${md.id})`);
      if (skipped) toast(`${skipped} photo${skipped > 1 ? 's' : ''} without a hosted link ${skipped > 1 ? 'were' : 'was'} left out.`, 'info', 4500);
    } catch (e){ failModal(e); }
    finally { state.busy = false; if (document.body.contains(btn)){ btn.disabled = false; lbl.textContent = ed ? 'Save model' : 'Add to board'; } }
  });
  fillMeas(); paintChips(); paintPhotos(); setMode(cfg.mode); icons();
  $('#m-save-label').textContent = ed ? 'Save model' : 'Add to board';
  setTimeout(() => $('#m-name').focus(), 300);
}
async function deleteModel(m){
  if (!requireGitHub()) return;
  const raw = state.modelsRaw[m.id], live = cfg.mode === 'live';
  const ok = await confirmModal({ title: `Remove ${m.name}?`, ico: 'user-x', tone: 'danger', testid: 'model-delete-confirm-modal', body: `<p>Model #${esc(m.id)} comes off the Treesh board.</p><p>${live ? 'This goes <b>live immediately</b>.' : 'A <b>pull request</b> will be opened for review.'}</p>`, ok: live ? 'Remove now' : 'Open removal PR', okKind: 'btn-danger', okIcon: 'trash-2' });
  if (!ok) return;
  try { const r = await commitFile({ path: cfg.modelsPath, message: `Remove model: ${m.name}`, branchKey: `model-delete-${slug(m.name).slice(0, 40)}`, body: `Removes model #${m.id} (${m.name}) from \`${cfg.modelsPath}\`.\n\n_Submitted with Treesh M.A.D._`, apply: t => replaceRaw(t, raw, null) }); done(r, 'model-delete', m.name); }
  catch (e){ failModal(e); }
}
function paintModelBtn(){ const r = hasDraft(MODEL_DRAFT + 'new'); $('#new-model').innerHTML = `${icon(r ? 'pencil-line' : 'user-plus')}${r ? 'Resume draft' : 'New model'}`; icons(); paintDraftCount(); }
function wireModels(){
  $('#new-model').addEventListener('click', () => openModelDrawer());
  $('#mod-search').addEventListener('input', renderModels);
  $('#mod-grid').addEventListener('click', e => { const b = e.target.closest('[data-mact]'); if (!b) return; const m = state.models.find(x => x.id === b.dataset.id); if (!m) return; b.dataset.mact === 'comp' ? openComp(m) : b.dataset.mact === 'edit' ? openModelDrawer(m) : deleteModel(m); });
  initModelFilters();
  ['mf-min', 'mf-max', 'mf-board', 'mf-city', 'mf-avail', 'mf-cat'].forEach(id => $('#' + id).addEventListener('input', renderModels));
  $('#mf-clear').addEventListener('click', () => { ['mf-min', 'mf-max', 'mf-board', 'mf-city', 'mf-avail', 'mf-cat'].forEach(id => { $('#' + id).value = ''; }); renderModels(); });
}

/* ---------- model blocks, filters & comp cards ---------- */
function findDivBlocks(text, cls, idAttr){
  const cr = commentRanges(text), out = [], re = /<div\b(?:[^>"']|"[^"]*"|'[^']*')*>/gi, cre = new RegExp(`(^|\\s)${cls}(\\s|$)`, 'i'); let m;
  while ((m = re.exec(text))){
    if (inRanges(cr, m.index)) continue;
    const cm = m[0].match(/\bclass\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
    if (!cm || !cre.test(cm[1] ?? cm[2])) continue;
    const tok = /<div\b|<\/div\s*>/gi; tok.lastIndex = re.lastIndex; let depth = 1, t;
    while (depth && (t = tok.exec(text))) depth += t[0][1] === '/' ? -1 : 1;
    if (depth) break;
    const id = (m[0].match(new RegExp(`${idAttr}\\s*=\\s*"([^"]*)"`, 'i')) || [])[1];
    if (id) out.push({ id: id.trim(), raw: text.slice(m.index, tok.lastIndex), start: m.index });
    re.lastIndex = tok.lastIndex;
  }
  return out;
}
const findModelBlocks = t => [...findDivBlocks(t, 'model', 'data-model-id'), ...findArticleBlocks(t, 'model', 'data-model-id')];
const HEIGHTS = Array.from({ length: 23 }, (_, i) => 58 + i);
function initModelFilters(){
  const hOpts = HEIGHTS.map(n => `<option value="${inToCm(n)}">${Math.floor(n / 12)}'${n % 12}" · ${Math.round(inToCm(n))} cm</option>`).join('');
  $('#mf-min').innerHTML = `<option value="">Min height</option>${hOpts}`; $('#mf-max').innerHTML = `<option value="">Max height</option>${hOpts}`;
  const f = (k) => MODEL_SECTIONS.flatMap(s => s[2]).find(x => x[0] === k)[3].opts;
  $('#mf-board').innerHTML = '<option value="">All boards</option>' + f('board').map(([v]) => `<option>${esc(v)}</option>`).join('');
  $('#mf-avail').innerHTML = '<option value="">Any availability</option>' + f('availability').map(([v]) => `<option>${esc(v)}</option>`).join('');
  $('#mf-cat').innerHTML = '<option value="">Any category</option>' + f('categories').map(v => `<option>${esc(v)}</option>`).join('');
}
function modelFilter(){
  const sel = $('#mf-city'), cities = [...new Set(state.models.map(m => m.location).filter(Boolean))].sort(), cv = sel.value;
  sel.innerHTML = '<option value="">All cities</option>' + cities.map(c => `<option>${esc(c)}</option>`).join(''); sel.value = cities.includes(cv) ? cv : '';
  const min = parseFloat($('#mf-min').value), max = parseFloat($('#mf-max').value), b = $('#mf-board').value, c = sel.value, a = $('#mf-avail').value, cat = $('#mf-cat').value;
  const active = [min, max].some(x => !isNaN(x)) || b || c || a || cat;
  $('#mf-clear').hidden = !active;
  return m => { const h = m.meas.height;
    if (!isNaN(min) && !(h != null && h >= min - 0.5)) return false;
    if (!isNaN(max) && !(h != null && h <= max + 0.5)) return false;
    return (!b || m.board === b) && (!c || m.location === c) && (!a || (m.availability || 'Available') === a) && (!cat || splitNames(m.categories).includes(cat)); };
}
const compDir = () => cfg.compDir.replace(/^\/+|\/+$/g, '');
const compUrl = m => `${SITE_URL}/${compDir()}/${slug(m.name)}`;
function buildCompPage(m){
  const M = m.meas, h = M.height != null ? ftIn(M.height) : '', inch = k => M[k] != null ? `${Math.round(cmToIn(M[k]))}"` : '', both = k => M[k] != null ? `${cmToIn(M[k])}" / ${M[k]} cm` : '';
  const stat = (l, v) => v ? `<div><small>${l}</small><b>${escText(v)}</b></div>` : '', line = (l, v) => v ? `<p><span>${l}</span>${escText(v)}</p>` : '';
  const extra = m.photos.map(p => p.url).filter(u => u && u !== m.headshot).slice(0, 4), url = compUrl(m), sub = [m.board, m.location].filter(Boolean).join(' · ');
  const bg = u => `background-image:url('${esc(u).replace(/'/g, '%27')}')`;
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escText(m.name)} · Comp Card · Treesh M.A.D.</title>
<meta property="og:title" content="${esc(m.name)} · Comp Card">
<meta property="og:description" content="${esc([h, measLine(M), m.location].filter(Boolean).join(' · '))}">
<meta property="og:image" content="${esc(m.headshot)}">
<meta property="og:url" content="${esc(url)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="https://ik.imagekit.io/treesh/IMG_5825.png">
<link href="https://fonts.googleapis.com/css2?family=Manrope:wght@400..800&family=Special+Gothic+Expanded+One&display=swap" rel="stylesheet">
<style>
@page{size:5.5in 8.5in;margin:0}
*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{margin:0;padding:28px;display:flex;flex-wrap:wrap;justify-content:center;gap:28px;background:#0a0a0b;color:#111;font-family:Manrope,sans-serif}
.side{position:relative;display:flex;flex-direction:column;width:5.5in;height:8.5in;overflow:hidden;background:#fff;box-shadow:0 30px 80px rgba(0,0,0,.5)}
.hs{flex:1;background:#e5e5e5 center top/cover no-repeat}
.band{padding:18px 22px 22px}
.nm{font-family:'Special Gothic Expanded One',sans-serif;font-size:30px;line-height:1;letter-spacing:.03em;text-transform:uppercase}
.sub{margin-top:7px;font-size:10px;font-weight:800;letter-spacing:.24em;text-transform:uppercase;color:#9328ff}
.stats{display:grid;grid-template-columns:repeat(4,1fr);gap:9px 12px;margin-top:14px}
.stats small,.info span{display:block;font-size:7.5px;font-weight:800;letter-spacing:.16em;text-transform:uppercase;color:#8a8a8a}
.stats b{font-size:13px}
.grid{display:grid;grid-template-columns:1fr 1fr;grid-auto-rows:1fr;gap:6px;height:60%;padding:6px}
.grid div{background:#e5e5e5 center top/cover no-repeat}
.grid.one{grid-template-columns:1fr}
.info{display:grid;grid-template-columns:1.1fr 1fr;gap:16px;padding:14px 22px;font-size:11px}
.info h4{margin:0 0 8px;font-size:8px;letter-spacing:.22em;text-transform:uppercase;color:#9328ff}
.info p{margin:0 0 6px;font-weight:700;word-break:break-word}
.ft{position:absolute;left:22px;right:22px;bottom:12px;display:flex;justify-content:space-between;gap:10px;font-size:7.5px;font-weight:800;letter-spacing:.2em;text-transform:uppercase;color:#aaa}
@media print{body{display:block;padding:0;background:none}.side{box-shadow:none;break-after:page;page-break-after:always}}
@media screen and (min-width:641px) and (max-width:1220px){.side{zoom:.86}}
@media (max-width:640px){body{padding:14px;gap:14px}.side{width:100%;height:auto;aspect-ratio:5.5/8.5}.nm{font-size:24px}}
</style>
</head>
<body>
<section class="side">
<div class="hs" style="${bg(m.headshot)}"></div>
<div class="band">
<div class="nm">${escText(m.name)}</div>
${sub ? `<div class="sub">${escText(sub)}</div>` : ''}
<div class="stats">${stat('Height', h)}${stat('Bust', inch('bust'))}${stat('Waist', inch('waist'))}${stat('Hips', inch('hips'))}${stat('Shoe', m.shoe)}${stat('Dress', m.dress)}${stat('Hair', m['hair-color'])}${stat('Eyes', m['eye-color'])}</div>
</div>
</section>
<section class="side">
<div class="grid ${extra.length < 2 ? 'one' : ''}">${(extra.length ? extra : [m.headshot]).map(u => `<div style="${bg(u)}"></div>`).join('')}</div>
<div class="info">
<div><h4>Measurements</h4>${line('Height', h && `${h} / ${M.height} cm`)}${line('Bust / chest', both('bust'))}${line('Waist', both('waist'))}${line('Hips', both('hips'))}${line('Inseam', both('inseam'))}${line('Shoe', m.shoe)}${line('Dress / suit', [m.dress, m.suit].filter(Boolean).join(' / '))}</div>
<div><h4>Booking</h4>${line('Agency', m.agency)}${line('Email', m.email)}${line('Instagram', m.instagram)}${line('Portfolio', m.portfolio)}${line('Based in', m.location)}${line('Availability', m.availability)}</div>
</div>
<div class="ft"><span>Treesh M.A.D.</span><span>${escText(url.replace(/^https?:\/\//, ''))}</span></div>
</section>
</body>
</html>
`;
}
function openComp(m){
  const wrap = document.createElement('div'), html = buildCompPage(m), url = compUrl(m);
  wrap.className = 'modal-wrap';
  wrap.innerHTML = `<div class="modal comp-modal" data-testid="comp-card-modal"><div class="comp-head"><div><h2>${esc(m.name)}</h2><p class="hint">Comp card · prints on 5.5 × 8.5 in, front and back</p></div><button class="icon-btn" data-c="close" title="Close" data-testid="comp-close-btn">${icon('x')}</button></div>
    <iframe class="comp-frame" title="Comp card preview" data-testid="comp-card-frame"></iframe>
    <p class="hint" data-testid="comp-share-url">Share link after publishing: <b>${esc(url)}</b></p>
    <div class="m-acts"><button class="btn" data-c="code" data-testid="comp-copy-code-btn">${icon('code-xml')}Copy code</button><button class="btn" data-c="link" data-testid="comp-copy-link-btn">${icon('link')}Copy link</button><button class="btn" data-c="publish" data-testid="comp-publish-btn">${icon('globe')}<span>${cfg.mode === 'live' ? 'Publish share page' : 'Open PR for page'}</span></button><button class="btn btn-primary" data-c="print" data-testid="comp-print-btn">${icon('printer')}Print / Save PDF</button></div></div>`;
  const fr = $('.comp-frame', wrap); fr.srcdoc = html;
  const close = () => { wrap.remove(); document.removeEventListener('keydown', onKey); };
  const onKey = e => { if (e.key === 'Escape' && $('.modal-wrap:last-child') === wrap) close(); };
  document.addEventListener('keydown', onKey);
  wrap.addEventListener('click', async e => {
    if (e.target === wrap) return close();
    const b = e.target.closest('[data-c]'); if (!b || b.disabled) return;
    const c = b.dataset.c;
    if (c === 'close') close();
    if (c === 'print'){ try { fr.contentWindow.focus(); fr.contentWindow.print(); } catch { toast('Couldn’t open the print dialog. Copy the code and print it instead.', 'bad'); } }
    if (c === 'code') copyText(html, 'Comp card code copied.');
    if (c === 'link') copyText(url, 'Share link copied. Publish the page so it opens.');
    if (c === 'publish'){
      if (!requireGitHub() || state.busy) return;
      state.busy = true; b.disabled = true; const sp = $('span', b), orig = sp.textContent;
      try { const r = await commitFile({ path: `${compDir()}/${slug(m.name)}.html`, create: true, apply: () => html, message: `Publish comp card: ${m.name}`, branchKey: `comp-${slug(m.name).slice(0, 40)}`, body: `Publishes the comp card for **${m.name}** (#${m.id}) at ${url}.\n\n<img src="${m.headshot}" width="160">\n\n_Submitted with Treesh M.A.D._` }, s => { sp.textContent = s; }); done(r, 'comp', `${m.name} comp card`, { href: url }); }
      catch (err){ failModal(err); }
      finally { state.busy = false; b.disabled = false; sp.textContent = orig; }
    }
  });
  $('#modal-root').appendChild(wrap); icons();
}

/* ---------- publish ---------- */
function prBody(op, f){
  if (f && isUpcoming(f.release) && op.kind !== 'delete') return prBodyCore(op, f) + `\n<!-- mad-release: ${f.release} -->`;
  return prBodyCore(op, f);
}
function prBodyCore(op, f){
  if (op.kind === 'reorder') return `Reorders songs in \`${cfg.songsPath}\` (${op.moved} moved).\n\nNew top of the catalog:\n${op.titles.slice(0, 15).map((t, i) => `${i + 1}. ${t}`).join('\n')}\n\n_Submitted with Treesh M.A.D._`;
  const rows = f ? [['Track', f.title], ['Artist', [f.artist, ...f.featured].join(' x ')], ['Genre', f.genre], ['Mood', f.mood], ['Released', f.date], ['Written by', f.writtenBy], ['Produced by', f.producer], ['Mixed by', f.mixer], ['Audio', f.mp3], ['Cover', f.cover], ['Video', f.video && `https://youtu.be/${f.video}`], ['Badges', ['explicit','exclusive','treeshchoice'].filter(k => f[k]).join(', ')]].filter(r => r[1]) : [['Track', op.title], ['Artist', op.artist]];
  const verb = { add:'Adds a new song to', edit:'Updates a song in', delete:'Removes a song from' }[op.kind];
  return `${verb} \`${cfg.songsPath}\`.\n\n| Field | Value |\n|---|---|\n${rows.map(([k, v]) => `| ${k} | ${String(v).replace(/\|/g, '\\|').replace(/\n/g, ' ')} |`).join('\n')}\n${f && f.cover ? `\n<img src="${f.cover}" width="160">\n` : ''}\n_Submitted with Treesh M.A.D._`;
}
function commitChange(op, f, step){
  const verb = { add:'Add', edit:'Update', delete:'Remove' }[op.kind];
  const message = op.pin ? `Pin to top: ${op.pin}` : op.kind === 'reorder' ? `Reorder catalog: ${op.moved} song${op.moved === 1 ? '' : 's'} moved` : `${verb} song: ${op.title} — ${op.artist}`;
  return commitFile({ path: cfg.songsPath, apply: t => applyOp(t, op), message, body: prBody(op, f), branchKey: op.pin ? `pin-${slug(op.pin).slice(0, 40)}` : op.kind === 'reorder' ? 'reorder' : `${op.kind}-${slug(op.title).slice(0, 40)}` }, step);
}
function afterLive(path, next){
  if (path === cfg.songsPath){ state.catalog = { text: next, songs: parseCatalog(next), source:'github', error:'' }; updateConn(); renderCatalog(); renderArtists(); }
  if (path === cfg.iconsPath) setRoster(parseRoster(next), next);
  if (path === cfg.lyricsPath) setLyrics(next);
  if (path === cfg.modelsPath){ state.modelsMissing = false; setModels(next); }
  if (path === cfg.blogPath){ state.postsMissing = false; setPosts(next); }
}
async function commitFile({ path, apply, message, body, branchKey, create }, step = () => {}){
  const extras = path === cfg.songsPath && state.pendingAlso ? state.pendingAlso : []; state.pendingAlso = null;
  for (let attempt = 0; attempt < 2; attempt++){
    step('Reading the latest file…');
    let text = '', sha;
    try { ({ text, sha } = await gh.getFile(path, cfg.branch)); } catch (e){ if (!(create && e.status === 404)) throw e; }
    const next = apply(text), skipMain = next === text && extras.length;
    const putExtras = async br => { for (const x of extras){ step('Saving lyrics…'); let t2 = '', s2; try { ({ text: t2, sha: s2 } = await gh.getFile(x.path, br)); } catch (e){ if (e.status !== 404) throw e; } const n2 = x.apply(t2); await gh.putFile(x.path, n2, s2, x.message, br); if (br === cfg.branch) afterLive(x.path, n2); } };
    try {
      if (cfg.mode === 'live' && !isIcon()){
        step('Publishing to ' + cfg.branch + '…');
        if (!skipMain){ await gh.putFile(path, next, sha, message, cfg.branch); afterLive(path, next); }
        await putExtras(cfg.branch);
        return { mode:'live' };
      }
      step('Creating a review branch…');
      const branch = `${isIcon() ? `icon/${state.auth.artistId}` : 'songcoder'}/${branchKey}-${Date.now().toString(36)}`;
      await gh.createBranch(branch, await gh.headSha(cfg.branch));
      step('Committing the change…');
      if (!skipMain) await gh.putFile(path, next, sha, message, branch);
      await putExtras(branch);
      step('Opening pull request…');
      const pr = await gh.openPR(isIcon() ? { title: `${myName()}: ${message}`, head: branch, base: cfg.branch, body: `> Sent for review by **${myName()}** (Icon #${state.auth.artistId}) from M.A.D.\n\n${body || ''}` } : { title: message, head: branch, base: cfg.branch, body });
      state.prs = [pr, ...state.prs]; state.allPrs = [pr, ...state.allPrs]; renderPRs(); paintPrCount();
      return { mode:'pr', pr };
    } catch (e){ if (e.status === 409 && attempt === 0) continue; throw e; }
  }
}
function done(r, kind, title, extra = {}){
  const verb = { add:'added', edit:'updated', delete:'removed', reorder:'reordered', artist:'added to the roster', 'artist-edit':'updated', 'artist-delete':'removed from the roster', pin:'pinned to the top', lyrics:'saved', bulk:'added', project:'published', model:'added to the board', 'model-edit':'updated', 'model-delete':'removed from the board', comp:'published', post:'published on the blog', 'post-edit':'updated', 'post-delete':'removed from the blog', whatsnew:'published' }[kind];
  const what = kind === 'reorder' ? 'The new song order' : `“${esc(title)}”`;
  const view = kind === 'whatsnew' ? 'whatsnew' : /^post/.test(kind) ? 'blog' : /^model/.test(kind) ? 'models' : /^artist/.test(kind) ? 'artists' : kind === 'lyrics' ? 'lyrics' : 'catalog';
  const viewLbl = { models:['View board','camera'], artists:['View roster','users-round'], lyrics:['Back to lyrics','mic-vocal'], blog:['View blog','newspaper'], whatsnew:['Back to What’s New','party-popper'], catalog:['View catalog','library-big'] }[view];
  if (r.mode === 'pr' && isIcon()) return modal({ title:'Sent for review', ico:'send', tone:'success', testid:'publish-success-modal', body:`<p><b>#${r.pr.number}</b> · ${esc(r.pr.title)}</p><p data-testid="icon-review-sent-text">Treesh admin will look it over. Once it’s approved, ${what} goes live on Treesh. Track it in My changes.</p>`, actions:[{ label:'Close', testid:'success-close-btn' }, { label:'My changes', kind:'btn-primary', icon:'git-pull-request', testid:'success-open-my-changes-btn', onClick: c => { c(); openPrPanel(); } }] });
  if (r.mode === 'pr') modal({ title:'Pull request opened', ico:'git-pull-request', tone:'success', testid:'publish-success-modal', body:`<p><b>#${r.pr.number}</b> · ${esc(r.pr.title)}</p><p>${kind === 'reorder' ? 'Merge it on GitHub and the new order goes live on Treesh.' : `Merge it on GitHub and ${what} gets ${verb} on Treesh.`}</p>`, actions:[{ label:'Close', testid:'success-close-btn' }, { label:'Review on GitHub', kind:'btn-primary', icon:'arrow-up-right', href:r.pr.html_url, testid:'success-open-pr-link' }] });
  else modal({ title: { delete:'Removed from Treesh', artist:'Artist added', 'artist-edit':'Artist updated', 'artist-delete':'Artist removed', reorder:'New order is live', pin:'Pinned to the top', lyrics:'Lyrics are live', project:'Project page is live', model:'Model added', 'model-edit':'Model updated', post:'Post is live', 'post-edit':'Post updated', 'post-delete':'Post removed', whatsnew:'What’s New is live', 'model-delete':'Model removed', comp:'Comp card is live' }[kind] || 'Live on Treesh', ico: kind === 'pin' ? 'pin' : 'zap', tone:'success', testid:'publish-success-modal', body:`<p>${kind === 'reorder' ? 'The catalog order was updated' : what + ' was ' + verb} on <b>${esc(cfg.branch)}</b>.</p><p>Netlify usually redeploys within a minute.</p>`, actions:[{ label:'Close', testid:'success-close-btn' }, extra.href ? { label:'Open page', kind:'btn-primary', icon:'arrow-up-right', href: extra.href, testid:'success-open-page-link' } : { label: viewLbl[0], kind:'btn-primary', icon: viewLbl[1], testid:'success-view-catalog-btn', onClick: c => { c(); switchView(view); } }] });
}
function failModal(e){
  modal({ title:'That didn’t go through', ico:'alert-triangle', tone:'danger', testid:'publish-error-modal', body:`<p data-testid="publish-error-message">${esc(e.message)}</p>`, actions:[{ label:'Close', testid:'error-close-btn' }, ...(e.status === 401 || e.status === 403 || e.status === 404 ? [{ label:'Open settings', kind:'btn-primary', icon:'settings-2', testid:'error-open-settings-btn', onClick: c => { c(); openSettings(); } }] : [])] });
}
async function publish(){
  if (state.busy) return;
  const f = readForm(), errs = validate(f);
  showErrors(errs);
  if (Object.keys(errs).length){
    const first = $('.field.invalid'); if (first) first.scrollIntoView({ behavior:'smooth', block:'center' });
    return toast(`Fix ${Object.keys(errs).length} field${Object.keys(errs).length > 1 ? 's' : ''} first.`, 'bad');
  }
  if (!requireGitHub()) return;
  if (isIcon() && !computeIds().includes(state.auth.artistId)) return toast(`Add ${myName()} as the main or featured artist so the song links to your profile.`, 'bad', 5000);
  const editing = state.editing, kind = editing ? 'edit' : 'add';
  const btn = $('#publish'), label = $('#publish-label'), orig = label.textContent;
  state.busy = true; btn.disabled = true; btn.querySelector('svg, i').outerHTML = icon('loader-2', 'spin'); icons();
  try {
    const also = lyricsAlso(f); state.pendingAlso = also;
    const r = await commitChange({ kind, block: buildBlock(f, editing), target: editing, title: f.title, artist: [f.artist, ...f.featured].join(' x ') }, f, s => { label.textContent = s; });
    if (also.length && state.lyr) state.lyr.dirty = false;
    done(r, kind, f.title);
    if (also.length) toast(`Lyrics went out in the same ${r.mode === 'pr' ? 'pull request' : 'publish'}.`, 'ok', 4000);
    if (editing){ localStorage.removeItem(editKey(editing)); state.editing = null; state.editBase = null; setEditUI(); fillForm(safeJSON(localStorage.getItem(DRAFT_KEY))); clearMedia(); refreshAll(); if (r.mode === 'live') switchView('catalog'); }
    else resetForm();
    if (editing) composeLyrics(null);
    if (r.mode === 'live') setTimeout(loadCatalog, 800);
  } catch (e){ state.pendingAlso = null; failModal(e); }
  finally { state.busy = false; btn.disabled = false; label.textContent = state.editing ? 'Save changes' : orig; const sv = btn.querySelector('svg, i'); if (sv) sv.outerHTML = icon('upload-cloud'); icons(); }
}
async function copyText(code, msg){
  try { await navigator.clipboard.writeText(code); }
  catch { const t = document.createElement('textarea'); t.value = code; document.body.appendChild(t); t.select(); document.execCommand('copy'); t.remove(); }
  toast(msg, 'ok');
}
const copyCode = () => copyText(buildBlock(readForm(), state.editing), 'Catalog code copied.');

/* ---------- mode + views ---------- */
function setMode(m){
  if (isIcon()) m = 'pr';
  cfg.mode = m; if (!isIcon()) saveCfg();
  $$('.mode-seg').forEach(s => { s.dataset.mode = m; $$('button', s).forEach(b => b.classList.toggle('on', b.dataset.mode === m)); });
  $('#mode-note').textContent = isIcon() ? 'Every change goes to Treesh admin for review first.' : m === 'pr' ? 'Saved for you to approve before it goes live.' : 'Goes straight to Treesh. Live in a minute or two.';
  if (!state.busy){
    $('#ro-save-label').textContent = m === 'live' ? 'Publish order' : 'Save for review';
    const al = $('#a-save-label'), edit = !!$('.drawer[data-edit]'); if (al) al.textContent = isIcon() ? 'Send for review' : edit ? (m === 'live' ? 'Save artist now' : 'Save for review') : (m === 'live' ? 'Add to roster now' : 'Add for review');
    paintProjStatus();
    const ll = $('#lyr-save-label'); if (ll) ll.textContent = isIcon() ? 'Send for review' : m === 'live' ? 'Publish lyrics' : 'Open PR';
  }
}
function moveInd(){ const a = $('.tab.active'), ind = $('#tab-ind'); if (!a) return; ind.style.left = a.offsetLeft + 'px'; ind.style.width = a.offsetWidth + 'px'; }
const SUB_OF = { compose:'music', catalog:'music', projects:'music', artists:'icons', models:'icons' }, TAB_OF = { compose:'catalog', projects:'catalog', models:'artists' };
function switchView(v){
  if (isIcon() && (v === 'projects' || v === 'models')) v = TAB_OF[v];
  if (v === 'moderation' && !isAdmin()) v = 'home';
  state.view = v; document.body.dataset.view = v;
  const tab = TAB_OF[v] || v;
  $('#top-kicker').textContent = { catalog:'Catalog', artists:'Icons', blog:'Stories', whatsnew:'Updates', lyrics:'Catalog' }[tab] || 'M.A.D.';
  $('#top-title').textContent = { home:'Home', moderation:'Moderation', compose: $('#tab-compose-label') ? $('#tab-compose-label').textContent : 'Compose', catalog:'Songs', projects:'Projects', artists:'Artists', models:'Models', lyrics:'Lyrics', blog:'Blog', whatsnew:'What’s New' }[v] || '';
  $$('.tab').forEach(t => t.classList.toggle('active', t.dataset.view === (TAB_OF[v] || v)));
  ['music', 'icons'].forEach(g => { const el = $('#sub-' + g); el.hidden = SUB_OF[v] !== g || (isIcon() && g === 'icons'); $$('[data-go]', el).forEach(b => b.classList.toggle('on', b.dataset.go === v)); });
  $('#view-moderation').hidden = v !== 'moderation'; if (v === 'moderation') mdLoad();
  $('#view-home').hidden = v !== 'home'; if (v === 'home') renderHome();
  $('#view-compose').hidden = v !== 'compose'; $('#view-catalog').hidden = v !== 'catalog'; $('#view-artists').hidden = v !== 'artists'; $('#view-lyrics').hidden = v !== 'lyrics'; $('#view-projects').hidden = v !== 'projects'; $('#view-models').hidden = v !== 'models';
  moveInd(); window.scrollTo(0, 0); $('main').scrollTop = 0; document.body.classList.remove('ui-hide');
  if (v === 'catalog') renderCatalog();
  if (v === 'artists') renderArtists();
  if (v === 'lyrics') renderLyrics();
  if (v === 'projects') renderProjects();
  if (v === 'models') renderModels();
  $('#view-blog').hidden = v !== 'blog'; if (v === 'blog') renderBlog();
  $('#view-whatsnew').hidden = v !== 'whatsnew'; if (v === 'whatsnew') renderWN();
}

/* ---------- settings ---------- */
/* ---------- accounts + applications: people without an Icon page only ever see this full-screen space ---------- */
const isApplicant = () => signedIn() && state.auth.role === 'applicant';
const gate = { view:'boot', forms:false, token:'', team: !!HOST.team, busy:false, err:'', email:'', apps:null, F:null, dir:'' };
const gated = () => gate.forms || !!gate.token || !signedIn() || isApplicant();
const LOGO = 'https://ik.imagekit.io/treesh/IMG_5825.png';
const POS_OPTS = [['center center', 'Center'], ['center top', 'Top'], ['center 25%', 'A little higher'], ['center 75%', 'A little lower'], ['center bottom', 'Bottom']];
const AP_ARTIST = [
  ['photos', 'Your photos', 'A clear photo of you, plus a wide one for the top of your page.', [['bgPos', 'Banner position on desktop', 'select', { opts: POS_OPTS }], ['bgPosMobile', 'Banner position on phones', 'select', { opts: POS_OPTS }]]],
  ['about', 'About you', 'Only your artist name is required.', [['name', 'Artist name', 'text', { req: 1, ph: 'Stage name', span: 2 }], ['role', 'What you do', 'text', { ph: 'Rapper, singer, producer…' }], ['location', 'Based in', 'text', { ph: 'Atlanta, GA' }], ['state', 'Home state', 'text', { list: 'us-states', ph: 'Pick a state or type a place' }], ['birthday', 'Birthday', 'text', { type: 'date' }]]],
  ['story', 'Your story', 'This shows on your page if you’re approved.', [['bio', 'Bio', 'textarea', { span: 2, ph: 'Where you’re from, your sound, what you’re about…' }], ['cashapp', 'Cash App', 'text', { ph: '$cashtag', span: 2 }]]]
];
const AP_MODEL = [
  ['photos', 'Your photos', 'Add a few. Tap the star on the one you want as your headshot.', [['bg-pos', 'Banner position on desktop', 'select', { opts: POS_OPTS }], ['bg-pos-mobile', 'Banner position on phones', 'select', { opts: POS_OPTS }]]],
  ['about', 'About you', 'Only your name is required.', MODEL_SECTIONS[0][2].filter(f => !['banner', 'bg-pos', 'bg-pos-mobile'].includes(f[0]))],
  ['sizes', 'Your measurements', 'Height is required. Fill in the rest if you know them.', MODEL_SECTIONS[1][2]],
  ['look', 'Your look', 'Pick what fits. You can skip any of these.', MODEL_SECTIONS[2][2]],
  ['work', 'Work and links', 'Where Treesh can see more of you.', [...MODEL_SECTIONS[3][2], ...MODEL_SECTIONS[4][2]]]
];
const apSteps = type => [...(type === 'model' ? AP_MODEL : AP_ARTIST), ['review', 'Check and send', 'Treesh reads every form. You can still change it after you send it.', []]];
const AP_ST = {
  pending: ['In review', 'hourglass', 'Treesh has your form. You can still change it.'],
  publishing: ['Being approved', 'loader', 'Treesh is approving this right now.'],
  declined: ['Not approved', 'message-square-warning', 'You can change your form and send it again.'],
  withdrawn: ['Stopped', 'circle-pause', 'Nobody will review this until you send it again.'],
  approved: ['Approved', 'badge-check', '']
};
const apType = t => t === 'model' ? 'Model' : 'Music artist';
const apPhoto = a => a.type === 'model' ? a.data.headshot : a.data.photo;
const bgImg = u => u ? `style="background-image:url(&quot;${esc(u)}&quot;)"` : '';
const apLabels = { photo:'Profile photo', bg:'Banner', banner:'Banner', photos:'Photos', headshot:'Headshot', meas:'Measurements' };
[...AP_ARTIST, ...AP_MODEL].forEach(s => s[3].forEach(f => { apLabels[f[0]] = f[1]; }));
function apRows(type, d, changed = []){
  const rows = [];
  apSteps(type).forEach(([k, , , fs]) => {
    if (k === 'sizes') MEAS.forEach(([m, l]) => { if (d.meas && d.meas[m] != null) rows.push([l, `${m === 'height' ? ftIn(d.meas[m]) : cmToIn(d.meas[m]) + ' in'} (${d.meas[m]} cm)`, changed.includes('meas')]); });
    fs.forEach(([f, l, t, o = {}]) => { if (!d[f]) return; const v = t === 'select' ? ((o.opts || []).find(x => x[0] === d[f]) || [0, d[f]])[1] : d[f]; rows.push([l, v, changed.includes(f)]); });
  });
  return `<dl class="ap-dl">${rows.map(([l, v, c]) => `<div class="${c ? 'chg' : ''}"><dt>${esc(l)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`;
}
function apPics(type, d){
  const list = type === 'model' ? [...d.photos.map(p => [p.url, p.url === d.headshot ? 'Headshot' : p.kind === 'digital' ? 'Digital' : 'Portfolio']), ...(d.banner ? [[d.banner, 'Banner']] : [])] : [[d.photo, 'Profile photo'], ...(d.bg ? [[d.bg, 'Banner']] : [])];
  return `<div class="ap-pics">${list.filter(x => x[0]).map(([u, l]) => `<figure><img src="${esc(u)}" alt="${esc(l)}" loading="lazy"><figcaption>${l}</figcaption></figure>`).join('')}</div>`;
}

function paintGate(){
  const on = gated(); document.body.classList.toggle('gated', on); $('#gate').hidden = !on;
  if (!on){ gate.view = 'boot'; return; }
  const inside = isApplicant() || gate.forms;
  if (gate.token) gate.view = 'newpass';
  else if (inside && !['home', 'form'].includes(gate.view)){ gate.view = 'home'; loadMine(); }
  else if (!inside && !['signin', 'signup', 'forgot', 'sent'].includes(gate.view)) gate.view = 'signin';
  renderGate();
}
const gfield = (id, label, type, o = {}) => `<div class="field"><label for="${id}">${label}</label><div class="with-btn"><input class="input" id="${id}" name="${o.name || id}" type="${type}" placeholder=" " autocomplete="${o.ac || 'off'}" value="${esc(o.v || '')}" ${type === 'email' ? 'inputmode="email" autocapitalize="none"' : ''} data-testid="${o.tid}">${type === 'password' ? `<button type="button" class="in-btn" data-g="peek" aria-label="Show password" data-testid="${o.tid}-show-btn">${icon('eye')}</button>` : ''}</div></div>`;
function renderGate(){
  const el = $('#gate'), v = gate.view;
  if (v === 'home') return renderMine();
  if (v === 'form') return renderForm();
  const off = !!state.auth.error && !signedIn(), sb = sbToken();
  const err = gate.err ? `<p class="g-err" role="alert" data-testid="gate-error">${icon('circle-alert')}<span>${esc(gate.err)}</span></p>` : '';
  const V = {
    signin: ['Sign in', 'Use your Treesh email and password.', `${gfield('g-email', 'Email', 'email', { ac:'username', v:gate.email, tid:'gate-email-input' })}${gfield('g-pass', 'Password', 'password', { ac:'current-password', tid:'gate-password-input' })}${err}<button class="btn btn-primary btn-big" data-testid="gate-signin-btn">Sign in</button><button type="button" class="g-link" data-g="forgot" data-testid="gate-forgot-btn">Forgot your password?</button>`],
    signup: ['Create your account', 'Free, and it works on treesh.app too.', `${gfield('g-name', 'Your name', 'text', { ac:'name', tid:'gate-name-input' })}${gfield('g-email', 'Email', 'email', { ac:'email', v:gate.email, tid:'gate-email-input' })}${gfield('g-pass', 'Password (8 or more characters)', 'password', { ac:'new-password', tid:'gate-password-input' })}${err}<button class="btn btn-primary btn-big" data-testid="gate-signup-btn">Create account</button>`],
    forgot: ['Reset your password', 'We’ll email you a link to pick a new one.', `${gfield('g-email', 'Email', 'email', { ac:'email', v:gate.email, tid:'gate-email-input' })}${err}<button class="btn btn-primary btn-big" data-testid="gate-forgot-send-btn">Email me a link</button><button type="button" class="g-link" data-g="signin" data-testid="gate-back-btn">Back to sign in</button>`],
    newpass: ['Pick a new password', 'You’ll be signed in right after.', `${gfield('g-pass', 'New password (8 or more characters)', 'password', { ac:'new-password', tid:'gate-password-input' })}${err}<button class="btn btn-primary btn-big" data-testid="gate-newpass-btn">Save password</button>`],
    sent: ['Check your email', gate.sent === 'forgot' ? `If ${esc(gate.email)} has an account, a reset link is on its way.` : `Open the link we sent to ${esc(gate.email)}, then sign in. Already have an account? Just sign in.`, `${err}<button type="button" class="btn btn-primary btn-big" data-g="signin" data-testid="gate-sent-signin-btn">Go to sign in</button>${gate.sent === 'signup' ? `<button type="button" class="g-link" data-g="resend" data-testid="gate-resend-btn">Send the email again</button>` : ''}`]
  }[v] || ['', '', ''];
  el.innerHTML = `<div class="g-split"><div class="g-hero"><img src="${LOGO}" alt="Treesh"><h1>Put your name on Treesh.</h1><p>Make an account, send your artist or model form, and follow it here until it’s approved.</p></div>
    <div class="g-panel" data-testid="gate-panel">${v === 'signin' || v === 'signup' ? `<div class="g-tabs" data-on="${v}"><i></i><button type="button" data-g="signin" class="${v === 'signin' ? 'on' : ''}" data-testid="gate-tab-signin">Sign in</button><button type="button" data-g="signup" class="${v === 'signup' ? 'on' : ''}" data-testid="gate-tab-signup">New account</button></div>` : ''}
      <form id="g-form" novalidate><h2 data-testid="gate-title">${V[0]}</h2><p class="g-sub" data-testid="gate-subtitle">${V[1]}</p>${V[2]}</form>
      ${v === 'signin' && sb ? `<button type="button" class="btn g-wide" data-g="treesh" data-testid="gate-treesh-btn">${icon('user-round-check')}Use my treesh.app sign-in</button>` : ''}
      ${off ? `<div class="g-off" data-testid="gate-offline"><span>Can’t connect right now.</span><button type="button" class="btn btn-sm" data-g="retry" data-testid="gate-retry-btn">Try again</button></div>` : ''}
      ${v === 'signin' && gate.team ? `<div class="g-team"><h3 class="g-h3">Team</h3><button type="button" class="btn g-wide" data-g="github" data-testid="gate-github-btn">${icon('github')}Continue with GitHub</button><form id="g-code">${gfield('g-passcode', 'Passcode', 'password', { ac:'off', tid:'gate-passcode-input' })}<button class="btn g-wide" data-testid="gate-passcode-btn">Sign in with passcode</button></form></div>` : ''}
    </div></div>`;
  icons();
}
async function gateDone(d){
  setAuth(d); await checkSession();
  gate.err = ''; gate.email = ''; if (signedIn()) teamOff();
  if (isApplicant()) return;
  reloadAll(); if (isAdmin()) checkActivityAlert();
  toast(isIcon() ? `Welcome, ${state.auth.login || 'Icon'}. Your changes go to Treesh for review.` : 'Signed in. This device stays signed in for 30 days.', 'ok', 4000);
  if (isIcon()) setTimeout(() => startTour(), 1500);
}
async function gateSend(fn){
  if (gate.busy) return; gate.busy = true; gate.err = '';
  $$('#gate button').forEach(b => { b.disabled = true; });
  const keep = $('#g-email') ? $('#g-email').value.trim() : gate.email; gate.email = keep;
  try { await fn(); } catch (e){ gate.err = e.message; if (e.code === 'confirm'){ gate.view = 'sent'; gate.sent = 'signup'; } }
  gate.busy = false; if (gated()) renderGate();
}
function wireGate(){
  const el = $('#gate'), go = v => { if ($('#g-email')) gate.email = $('#g-email').value.trim(); gate.view = v; gate.err = ''; renderGate(); const f = $('#g-form input'); if (f && HOST.w() > 760) f.focus(); };
  el.addEventListener('submit', e => {
    e.preventDefault(); const q = id => ($('#' + id) || {}).value || '';
    const email = q('g-email').trim(), password = q('g-pass'), name = q('g-name').trim(), code = q('g-passcode');
    if (e.target.id === 'g-code') return code && gateSend(async () => gateDone(await authReq('POST', { passcode: code })));
    if (gate.view === 'signin') return gateSend(async () => gateDone(await authReq('POST', { email, password }, '/account/login')));
    if (gate.view === 'signup') return gateSend(async () => { const d = await authReq('POST', { name, email, password }, '/account/signup'); if (d.confirm){ gate.view = 'sent'; gate.sent = 'signup'; } else await gateDone(d); });
    if (gate.view === 'forgot') return gateSend(async () => { await authReq('POST', { email }, '/account/forgot'); gate.view = 'sent'; gate.sent = 'forgot'; });
    if (gate.view === 'newpass') return gateSend(async () => { const d = await authReq('POST', { access_token: gate.token, password }, '/account/password'); gate.token = ''; gate.view = 'boot'; toast('Password saved.', 'ok'); if (d.signedIn) await gateDone(d); else paintGate(); });
  });
  el.addEventListener('click', async e => {
    const b = e.target.closest('[data-g]'); if (!b || gate.busy) return; const a = b.dataset.g;
    if (['signin', 'signup', 'forgot'].includes(a)){ gate.token = ''; return go(a); }
    if (a === 'peek'){ const i = b.parentElement.querySelector('input'), on = i.type === 'password'; i.type = on ? 'text' : 'password'; b.innerHTML = icon(on ? 'eye-off' : 'eye'); b.setAttribute('aria-label', on ? 'Hide password' : 'Show password'); return icons(); }
    if (a === 'github'){ sessionStorage.setItem('mad_team', '1'); location.href = `${API}/oauth/start?return=${encodeURIComponent(location.pathname)}`; return; }
    if (a === 'treesh'){ const t = sbToken(); return gateSend(async () => gateDone(await authReq('POST', { access_token: t && t.token }, '/account/token'))); }
    if (a === 'resend') return gateSend(async () => { await authReq('POST', { email: gate.email }, '/account/resend'); toast('Sent again. Check your spam folder too.', 'ok'); });
    if (a === 'retry') return checkSession();
    mineAct(a, b);
  });
  el.addEventListener('input', formInput); el.addEventListener('change', formPick);
  window.addEventListener('keydown', e => { if (gated() && (e.metaKey || e.ctrlKey) && /^(k|Enter)$/i.test(e.key)){ e.preventDefault(); e.stopImmediatePropagation(); } }, true);
}
const teamOff = () => { gate.team = false; sessionStorage.removeItem('mad_team'); if (location.hash === '#team') history.replaceState(null, '', location.pathname + location.search); };
async function gateHash(){
  const h = new URLSearchParams(location.hash.slice(1)), t = h.get('access_token'), type = h.get('type');
  if (!t && !h.get('error_description')) return;
  history.replaceState(null, '', location.pathname + location.search);
  if (!t){ gate.view = 'signin'; gate.err = 'That link has expired. Sign in, or ask for a new one.'; return; }
  if (type === 'recovery'){ gate.token = t; return; }
  try { await authReq('POST', { access_token: t }, '/account/token'); toast('Email confirmed. You’re signed in.', 'ok'); } catch (e){ gate.view = 'signin'; gate.err = e.message; }
}

/* my forms */
async function loadMine(){
  try { gate.apps = (await authReq('GET', null, '/apply')).apps; gate.loadErr = ''; }
  catch (e){ gate.loadErr = e.message; if (e.status === 401) return checkSession(); }
  if (gate.view === 'home') renderMine();
}
function openForms(){ gate.forms = true; paintGate(); }
function renderMine(){
  const apps = gate.apps, el = $('#gate'), left = apps ? ['artist', 'model'].filter(t => !apps.some(a => a.type === t) && !(isIcon() && t === 'artist')) : [];
  const card = a => { const s = AP_ST[a.status] || AP_ST.pending, edit = !['approved', 'publishing'].includes(a.status);
    return `<article class="ap-card st-${a.status}" data-id="${a.id}" data-testid="application-${a.type}"><div class="ap-ph" ${bgImg(apPhoto(a))}></div><div class="ap-in"><span class="ap-st" data-testid="application-status">${icon(s[1])}${s[0]}</span><h2 data-testid="application-name">${esc(a.data.name)}</h2><p>${apType(a.type)} form · sent ${when(a.updatedAt)}</p>
      <p class="ap-say">${a.status === 'approved' ? (a.type === 'model' ? 'Your model profile is on Treesh.' : 'You have an Icon page now.') : s[2]}</p>${a.note ? `<p class="ap-note" data-testid="application-note"><b>From Treesh:</b> ${esc(a.note)}</p>` : ''}
      <div class="ap-acts">${edit ? `<button class="btn btn-primary" data-g="edit" data-testid="application-edit-btn">${icon('pencil')}${a.status === 'pending' ? 'Change it' : 'Change and send again'}</button>` : ''}${a.status === 'pending' ? `<button class="btn" data-g="stop" data-testid="application-stop-btn">${icon('circle-pause')}Stop review</button>` : ''}${edit ? `<button class="btn btn-ghost-danger" data-g="delete" data-testid="application-delete-btn">${icon('trash-2')}Delete</button>` : ''}${a.status === 'approved' && a.type === 'artist' && !isIcon() ? `<button class="btn btn-primary" data-g="enter" data-testid="application-enter-btn">Open my Icon tools</button>` : ''}</div></div></article>`; };
  const pick = t => `<button type="button" class="ap-pick ${t}" data-g="new" data-type="${t}" data-testid="apply-${t}-btn"><span>${icon(t === 'model' ? 'camera' : 'mic-vocal')}</span><b>${t === 'model' ? 'Apply as a model' : 'Apply as a music artist'}</b><small>${hasApDraft(t) ? 'Pick up where you left off' : t === 'model' ? 'Photos, measurements and your look' : 'Photos, your name and your story'}</small>${icon('arrow-right', 'go')}</button>`;
  el.innerHTML = `<div class="g-page"><header class="g-top"><img src="${LOGO}" alt="Treesh"><span class="g-me"><b data-testid="gate-account-name">${esc(state.auth.login || 'Your account')}</b><small data-testid="gate-account-email">${esc(state.auth.account || '')}</small></span>${gate.forms ? `<button class="btn btn-sm" data-g="leave" data-testid="gate-leave-btn">${icon('x')}Close</button>` : `<button class="btn btn-sm" data-g="signout" data-testid="gate-signout-btn">${icon('log-out')}Sign out</button>`}</header>
    <div class="g-body soft-scroll"><h1 data-testid="gate-home-title">${apps && apps.length ? 'Your forms' : 'What do you want to apply for?'}</h1>
      ${!apps ? (gate.loadErr ? `<div class="g-off"><span data-testid="gate-load-error">${esc(gate.loadErr)}</span><button class="btn btn-sm" data-g="reload" data-testid="gate-reload-btn">Try again</button></div>` : `<div class="ap-card skel" data-testid="gate-loading"></div>`) : `${apps.map(card).join('')}${apps.length && left.length ? '<h3 class="g-h3">You can also</h3>' : ''}<div class="ap-picks">${left.map(pick).join('')}</div>`}
      ${isApplicant() && apps ? `<button type="button" class="g-link" data-g="claim" data-testid="gate-claim-btn">Already have an Icon page on Treesh? Link it to this account</button>` : ''}</div></div>`;
  icons();
}
async function mineAct(a, b){
  const card = b.closest('[data-id]'), app = card && gate.apps.find(x => x.id === card.dataset.id);
  const send = async (method, path, msg) => { try { gate.apps = (await authReq(method, null, path)).apps; toast(msg, 'ok'); } catch (e){ toast(e.message, 'bad', 5000); await loadMine(); } renderMine(); };
  if (a === 'reload') return loadMine();
  if (a === 'new') return openForm(b.dataset.type, null);
  if (a === 'edit') return openForm(app.type, app);
  if (a === 'enter'){ await checkSession(); if (!gated()) reloadAll(); return; }
  if (a === 'leave'){ gate.forms = false; return paintGate(); }
  if (a === 'signout'){ try { setAuth(await authReq('DELETE')); gate.apps = null; toast('Signed out on this device.', 'info'); } catch (e){ toast(e.message, 'bad'); } return; }
  if (a === 'stop'){ if (await confirmModal({ title:'Stop the review?', ico:'circle-pause', testid:'application-stop-modal', body:'<p>Treesh won’t review this form anymore. It stays here, and you can send it again any time.</p>', ok:'Stop review' })) send('POST', `/apply/${app.id}/withdraw`, 'Review stopped.'); return; }
  if (a === 'delete'){ if (await confirmModal({ title:'Delete this form?', ico:'trash-2', tone:'danger', testid:'application-delete-modal', body:'<p>It’s removed for you and for Treesh. You can’t get it back.</p>', ok:'Delete form', okKind:'btn-danger' })){ localStorage.removeItem(apKey(app.type)); send('DELETE', `/apply/${app.id}`, 'Form deleted.'); } return; }
  if (a === 'claim') return modal({ title:'Link your Icon page', ico:'link-2', testid:'claim-modal', body:`<p>Tell Treesh which Icon you are and how they can check it’s you.</p><div class="field"><label for="claim-note">Your Icon name and proof</label><textarea class="textarea" id="claim-note" rows="3" maxlength="300" placeholder=" " data-testid="claim-note-input"></textarea></div>`, actions:[{ label:'Cancel', testid:'claim-cancel-btn' }, { label:'Send request', kind:'btn-primary', testid:'claim-send-btn', onClick: async c => { const note = $('#claim-note').value.trim(); if (!note) return toast('Write your Icon name first.', 'bad'); try { await authReq('POST', { note }, '/icon-request'); c(); toast('Sent. You’ll get your Icon tools here once Treesh links it.', 'ok', 5000); } catch (e){ toast(e.message, 'bad'); } } }] });
  formAct(a, b);
}

/* the form */
const apKey = t => `treesh_mad_apply:${state.auth.uid}:${t}`;
const hasApDraft = t => !!safeJSON(localStorage.getItem(apKey(t))).data;
function openForm(type, app){
  const dr = safeJSON(localStorage.getItem(apKey(type))), useDraft = dr.data && (app ? dr.id === app.id && dr.rev === app.rev : !dr.id);
  const d = useDraft ? dr.data : app ? JSON.parse(JSON.stringify(app.data)) : {};
  gate.F = { type, id: app && app.id, rev: app && app.rev, live: app && app.status === 'pending', step: 0, unit: localStorage.getItem('treesh_mad_units') || 'in', up: {}, d: { meas:{}, photos:[], ...d } };
  gate.view = 'form'; gate.dir = ''; renderForm();
  if (useDraft) toast('Picked up where you left off.', 'info');
}
const saveForm = () => { const F = gate.F; if (F) localStorage.setItem(apKey(F.type), JSON.stringify({ id: F.id || '', rev: F.rev || 0, data: F.d })); };
function tile(k, label, cls){
  const F = gate.F, u = F.d[k], up = F.up[k];
  return `<div class="ap-tile ${cls} ${u ? 'has' : ''}" ${bgImg(u)}><button type="button" data-g="pickphoto" data-k="${k}" data-testid="apply-${k}-upload-btn"><span>${icon(up ? 'loader' : u ? 'image-up' : 'image-plus')}</span><b>${up || (u ? 'Change' : label)}</b></button>${u ? `<button type="button" class="icon-btn" data-g="rmphoto" data-k="${k}" aria-label="Remove" data-testid="apply-${k}-remove-btn">${icon('x')}</button>` : ''}</div>`;
}
function photosHtml(){
  const F = gate.F, link = k => `<button type="button" class="g-link" data-g="link" data-k="${k}" data-testid="apply-${k}-link-btn">${icon('link-2')}Paste a photo link instead</button>`;
  if (F.type === 'artist') return `<div class="ap-tiles">${tile('photo', 'Add your photo', 'sq')}${tile('bg', 'Add a banner (optional)', 'wide')}</div><p class="err" id="ap-err" data-testid="apply-error-photo"></p>${link('photo')}`;
  return `<div class="ap-grid">${F.d.photos.map((p, i) => `<div class="ap-shot ${p.url === F.d.headshot ? 'hs' : ''}" ${bgImg(p.url)} data-i="${i}" data-testid="apply-photo-${i}"><button type="button" class="icon-btn" data-g="star" aria-label="Use as headshot" data-testid="apply-photo-star-btn">${icon('star')}</button><button type="button" class="icon-btn" data-g="rmshot" aria-label="Remove" data-testid="apply-photo-remove-btn">${icon('x')}</button><button type="button" class="kd" data-g="kind" data-testid="apply-photo-kind-btn">${p.kind === 'digital' ? 'Digital' : 'Portfolio'}</button></div>`).join('')}<div class="ap-tile add"><button type="button" data-g="pickphoto" data-k="photos" data-testid="apply-photos-upload-btn"><span>${icon(F.up.photos ? 'loader' : 'image-plus')}</span><b>${F.up.photos || 'Add photos'}</b></button></div></div><p class="err" id="ap-err" data-testid="apply-error-photos"></p>${link('photos')}<div class="ap-tiles">${tile('banner', 'Add a banner (optional)', 'wide')}</div>`;
}
function renderForm(){
  const F = gate.F, st = apSteps(F.type), [key, title, sub, fields] = st[F.step], last = F.step === st.length - 1;
  const swap = h => h.replace(/data-testid="model-/g, 'data-testid="apply-').replace(/<option value="">—/g, `<option value="">${key === 'photos' ? 'Automatic' : 'Choose one'}`);
  const sizes = key === 'sizes' ? `<div class="g-tabs unit" data-on="${F.unit === 'cm' ? 'signup' : 'signin'}"><i></i><button type="button" data-g="unit" data-u="in" class="${F.unit === 'in' ? 'on' : ''}" data-testid="apply-unit-in-btn">Feet and inches</button><button type="button" data-g="unit" data-u="cm" class="${F.unit === 'cm' ? 'on' : ''}" data-testid="apply-unit-cm-btn">Centimeters</button></div><div class="grid2">${MEAS.map(([k, l]) => `<div class="field" data-mf="${k}"><label for="m-${k}">${l}${k === 'height' ? ' <span class="req">*</span>' : ''}</label><input class="input" id="m-${k}" data-meas="${k}" placeholder="${k === 'height' ? (F.unit === 'cm' ? '178' : `5'10&quot;`) : (F.unit === 'cm' ? '86' : '34')}" value="${esc(showMeas(F.d.meas[k], F.unit, k === 'height'))}" data-testid="apply-${k}-input"><p class="err" data-testid="apply-error-${k}"></p></div>`).join('')}</div>` : '';
  const jump = `<div class="ap-jump">${st.slice(0, -1).map((s, i) => `<button type="button" class="sug" data-g="goto" data-i="${i}" data-testid="apply-goto-${s[0]}-btn">${icon('pencil')}${s[1]}</button>`).join('')}</div>`;
  $('#gate').innerHTML = `<div class="g-page g-formpage"><header class="g-top"><button type="button" class="icon-btn" data-g="closeform" aria-label="Close" data-testid="apply-close-btn">${icon('x')}</button><span class="g-me"><b>${F.id ? 'Change your form' : apType(F.type) + ' form'}</b><small data-testid="apply-step-count">Step ${F.step + 1} of ${st.length}</small></span></header>
    <div class="ap-bar"><i style="transform:scaleX(${(F.step + 1) / st.length})"></i></div>
    <div class="g-body soft-scroll"><div class="ap-step ${gate.dir}" data-step="${key}" data-testid="apply-step-${key}"><h1>${title}</h1><p class="g-sub">${sub}</p>${key === 'photos' ? photosHtml() : ''}${sizes}${fields.length ? `<div class="grid2">${swap(fields.map(modelFieldHtml).join(''))}</div>` : ''}${last ? `${apPics(F.type, F.d)}${apRows(F.type, F.d)}${jump}` : ''}</div></div>
    <footer class="g-foot">${F.step ? `<button type="button" class="btn" data-g="back" data-testid="apply-back-btn">${icon('arrow-left')}Back</button>` : ''}<button type="button" class="btn btn-primary" data-g="${last ? 'submit' : 'next'}" data-testid="apply-${last ? 'submit' : 'next'}-btn">${last ? (F.live ? 'Send changes' : 'Send to Treesh') : 'Next'}${icon(last ? 'send' : 'arrow-right')}</button></footer><input type="file" id="ap-file" accept="image/*" hidden data-testid="apply-file-input"></div>`;
  $$('[data-mk]', $('#gate')).forEach(i => { i.value = F.d[i.dataset.mk] || ''; });
  const cats = splitNames(F.d.categories || ''); $$('[data-chip]', $('#gate')).forEach(b => { b.dataset.g = 'chip'; b.classList.toggle('on', cats.includes(b.dataset.chip)); });
  icons();
}
function formInput(e){
  const F = gate.F, t = e.target; if (!F || gate.view !== 'form') return;
  if (t.dataset.mk) F.d[t.dataset.mk] = t.value; else if (t.dataset.meas){ const v = parseMeas(t.value, F.unit, t.dataset.meas === 'height'); if (v == null) delete F.d.meas[t.dataset.meas]; else F.d.meas[t.dataset.meas] = v; } else return;
  const f = t.closest('.field'); if (f) f.classList.remove('invalid'); saveForm();
}
async function shrink(file){
  try { const b = await createImageBitmap(file), k = Math.min(1, 2000 / Math.max(b.width, b.height)), c = document.createElement('canvas'); c.width = Math.round(b.width * k); c.height = Math.round(b.height * k); c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); return await new Promise(r => c.toBlob(x => r(x || file), 'image/jpeg', .88)); } catch { return file; }
}
async function sendPhoto(file){
  const body = await shrink(file), r = await fetch(`${API}/apply-upload`, { method:'POST', credentials:'same-origin', headers:{ 'Content-Type':'application/octet-stream' }, body }).catch(() => null), d = r ? await r.json().catch(() => ({})) : {};
  if (!r || !r.ok || !d.url) throw new Error(d.message || 'The photo didn’t upload. Check your connection and try again.');
  return d.url;
}
const putPhoto = (F, k, url) => { if (k !== 'photos') F.d[k] = url; else if (!F.d.photos.some(p => p.url === url)){ F.d.photos.push({ url, kind:'portfolio' }); if (!F.d.headshot) F.d.headshot = url; } saveForm(); };
async function formPick(e){
  if (e.target.id !== 'ap-file') return;
  const F = gate.F, k = F.pick, files = [...e.target.files].slice(0, 30 - F.d.photos.length); if (!files.length) return;
  const paint = () => { if (gate.F === F && gate.view === 'form' && apSteps(F.type)[F.step][0] === 'photos') renderForm(); }; gate.dir = 'still';
  for (let i = 0; i < files.length; i++){ F.up[k] = files.length > 1 ? `Uploading ${i + 1} of ${files.length}` : 'Uploading…'; paint(); try { putPhoto(F, k, await sendPhoto(files[i])); } catch (err){ toast(err.message, 'bad', 5000); } }
  delete F.up[k]; if (gate.F === F) gate.dir = 'still'; paint();
}
function stepError(F, i){
  const key = apSteps(F.type)[i][0], d = F.d;
  if (key === 'photos') return F.type === 'artist' ? (!d.photo && ['ap', 'Add a photo of you first.']) : (!d.photos.length && ['ap', 'Add at least one photo first.']);
  if (key === 'about' && !(d.name || '').trim()) return ['name', 'Add your name.'];
  if (key === 'sizes' && d.meas.height == null) return ['height', 'Add your height.'];
  return null;
}
function showStepError([k, msg]){
  if (k === 'ap'){ $('#ap-err').textContent = msg; $('#ap-err').style.display = 'block'; $('#ap-err').scrollIntoView({ block:'center' }); return; }
  const f = $(`#gate [data-mf="${k}"]`); f.classList.add('invalid'); $('.err', f).textContent = msg; $('input', f).focus();
}
async function formAct(a, b){
  const F = gate.F; if (!F) return;
  const to = (i, dir) => { F.step = i; gate.dir = dir; renderForm(); }, still = () => { gate.dir = 'still'; renderForm(); saveForm(); };
  if (a === 'next'){ if (Object.keys(F.up).length) return toast('Wait for your photo to finish uploading.', 'info'); const er = stepError(F, F.step); return er ? showStepError(er) : to(F.step + 1, ''); }
  if (a === 'back') return to(F.step - 1, 'back');
  if (a === 'goto') return to(+b.dataset.i, 'back');
  if (a === 'closeform'){ gate.view = 'home'; gate.F = null; return renderMine(); }
  if (a === 'unit'){ F.unit = b.dataset.u; localStorage.setItem('treesh_mad_units', F.unit); return still(); }
  if (a === 'chip'){ const s = new Set(splitNames(F.d.categories || '')); s.has(b.dataset.chip) ? s.delete(b.dataset.chip) : s.add(b.dataset.chip); F.d.categories = [...s].join(', '); b.classList.toggle('on'); return saveForm(); }
  if (a === 'pickphoto'){ if (F.up[b.dataset.k]) return; F.pick = b.dataset.k; const i = $('#ap-file'); i.multiple = F.pick === 'photos'; return i.click(); }
  if (a === 'rmphoto'){ F.d[b.dataset.k] = ''; return still(); }
  const shot = b.closest('[data-i]'), p = shot && F.d.photos[+shot.dataset.i];
  if (a === 'star'){ F.d.headshot = p.url; return still(); }
  if (a === 'kind'){ p.kind = p.kind === 'digital' ? 'portfolio' : 'digital'; return still(); }
  if (a === 'rmshot'){ F.d.photos.splice(+shot.dataset.i, 1); if (F.d.headshot === p.url) F.d.headshot = (F.d.photos[0] || {}).url || ''; return still(); }
  if (a === 'link') return modal({ title:'Paste a photo link', ico:'link-2', testid:'apply-link-modal', body:`<div class="field"><label for="ap-link">Photo link</label><input class="input" id="ap-link" placeholder="https://…" inputmode="url" data-testid="apply-link-input"></div>`, actions:[{ label:'Cancel', testid:'apply-link-cancel-btn' }, { label:'Add photo', kind:'btn-primary', testid:'apply-link-add-btn', onClick: c => { const v = $('#ap-link').value.trim(); if (!/^https:\/\/[^\s"'<>\\()|`]{4,600}$/i.test(v)) return toast('Paste a full link that starts with https://', 'bad'); putPhoto(F, b.dataset.k, v); c(); still(); } }] });
  if (a === 'submit'){
    const bad = apSteps(F.type).findIndex((_, i) => stepError(F, i)); if (bad > -1){ to(bad, 'back'); return showStepError(stepError(F, bad)); }
    if (gate.busy) return; gate.busy = true; b.disabled = true;
    try {
      gate.apps = (await authReq(F.id ? 'PUT' : 'POST', F.id ? { rev: F.rev, data: F.d } : { type: F.type, data: F.d }, F.id ? `/apply/${F.id}` : '/apply')).apps;
      localStorage.removeItem(apKey(F.type)); gate.F = null; gate.view = 'home'; renderMine(); toast(F.live ? 'Changes sent. Treesh has been told.' : 'Sent. Treesh will take a look.', 'ok', 5000);
    } catch (e){ toast(e.message, 'bad', 6000); b.disabled = false; }
    gate.busy = false;
  }
}

/* applications in Icon review (admin) */
state.apps = []; state.appsGone = [];
const appsPending = () => state.apps.filter(a => a.status === 'pending' || a.status === 'publishing');
async function loadApplications(){ try { const d = await authReq('GET', null, '/apply-admin'); state.apps = d.apps || []; state.appsGone = d.gone || []; } catch {} }
function appsHtml(open){
  const pend = appsPending(), rest = state.apps.filter(a => !pend.includes(a)).slice(0, 12), o = a => open.has(a.id);
  const card = a => `<article class="rv-card" data-app="${a.id}" data-testid="review-app-${a.id}"><div class="rv-top"><span class="rv-av" ${bgImg(apPhoto(a))}></span><div class="pr-tx"><b data-testid="review-app-name">${esc(a.data.name)}</b><small>${apType(a.type)} · ${esc((a.who || {}).email || '')} · ${when(a.updatedAt)}</small></div>${a.rev > 1 ? `<span class="ap-chg" data-testid="review-app-changed">Changed</span>` : ''}</div>
    ${a.changed.length ? `<p class="rv-note" data-testid="review-app-changes">Last change: ${esc(a.changed.map(k => apLabels[k] || k).join(', '))}</p>` : ''}${o(a) ? `<div data-testid="review-app-details">${apPics(a.type, a.data)}${apRows(a.type, a.data, a.changed)}</div>` : ''}
    <div class="rv-acts"><button class="btn btn-sm" data-ap="view" data-testid="review-app-view-btn">${icon(o(a) ? 'chevron-up' : 'eye')}${o(a) ? 'Hide form' : 'Read form'}</button><button class="btn btn-sm btn-ghost-danger" data-ap="decline" data-testid="review-app-decline-btn">Decline</button><button class="btn btn-sm btn-primary" data-ap="approve" data-testid="review-app-approve-btn">${icon('check')}Approve</button></div></article>`;
  return `<div class="rv-list">${pend.length ? pend.map(card).join('') : `<div class="empty" data-testid="review-apps-empty">${icon('user-round-plus')}<b>No forms waiting</b><span>When someone applies as an artist or model, their form shows up here.</span></div>`}</div>
    ${rest.length || state.appsGone.length ? `<div class="lbl-row rv-sub">Earlier</div>` : ''}${rest.map(a => `<div class="rv-done" data-testid="review-app-done-${a.id}"><span class="rv-av" ${bgImg(apPhoto(a))}></span><span class="pr-tx"><b>${esc(a.data.name)}</b><small>${apType(a.type)} · ${{ approved:'Approved', declined:'Declined', withdrawn:'Stopped by them' }[a.status]} · ${when(a.updatedAt)}</small></span></div>`).join('')}${state.appsGone.map(g => `<div class="rv-done" data-testid="review-app-gone-${g.id}"><span class="rv-av">${icon('trash-2')}</span><span class="pr-tx"><b>${esc(g.name)}</b><small>${apType(g.type)} · Deleted by them · ${when(g.t)}</small></span></div>`).join('')}`;
}
async function appAct(b, open, paint){
  const id = b.closest('[data-app]').dataset.app, a = state.apps.find(x => x.id === id), act = b.dataset.ap; if (!a) return;
  const post = (action, x = {}) => authReq('POST', { uid: a.uid, id: a.id, rev: a.rev, action, ...x }, '/apply-admin');
  if (act === 'view'){ open.has(id) ? open.delete(id) : open.add(id); return paint(); }
  if (act === 'decline') return modal({ title:`Decline ${a.data.name}?`, ico:'x', testid:'app-decline-modal', body:`<p>They’ll see your note and can change their form and send it again.</p><div class="field"><label for="ap-why">Note to them</label><textarea class="textarea" id="ap-why" rows="3" maxlength="500" placeholder=" " data-testid="app-decline-note"></textarea></div>`, actions:[{ label:'Cancel', testid:'app-decline-cancel-btn' }, { label:'Decline', kind:'btn-danger', testid:'app-decline-confirm-btn', onClick: async c => { try { await post('decline', { note: $('#ap-why').value.trim() }); c(); toast('Declined. They can see your note.', 'info'); } catch (e){ c(); toast(e.message, 'bad', 5000); } loadIconAdmin(); } }] });
  if (state.busy) return;
  const dupe = a.type === 'artist' ? rosterByName(a.data.name) : state.models.find(m => normKey(m.name) === normKey(a.data.name));
  if (!(await confirmModal({ title:`Approve ${a.data.name}?`, ico:'badge-check', testid:'app-approve-modal', body:`<p>Their ${a.type === 'model' ? 'model profile' : 'Icon page'} goes <b>live on Treesh now</b>${a.type === 'artist' ? ', and they can sign in to add songs. Their later changes still come to you first' : ''}.</p>${dupe ? `<p data-testid="app-approve-duplicate"><b>${esc(a.data.name)}</b> is already on Treesh. Approving adds a second page.</p>` : ''}`, ok:'Approve' }))) return;
  const doneKey = 'treesh_mad_app_published', mode = cfg.mode; b.disabled = true; state.busy = true; let started = false;
  try {
    const d = (await post('start')).app.data; started = true;
    let pageId = safeJSON(localStorage.getItem(doneKey))[a.id];
    if (!pageId){
      cfg.mode = 'live'; const model = a.type === 'model';
      await commitFile({ path: model ? cfg.modelsPath : cfg.iconsPath, create: model, message: `Add ${a.type}: ${d.name}`, branchKey: `${a.type}-${slug(d.name).slice(0, 40)}`, body: '', apply: t => {
        if (!model){ pageId = nextArtistId(parseRoster(t)); return insertArtist(t, buildArtistBlock({ ...d, id: pageId })); }
        const blocks = findModelBlocks(t).sort((x, y) => t.indexOf(x.raw) - t.indexOf(y.raw)); pageId = String(Math.max(0, ...blocks.map(x => parseInt(x.id, 10) || 0)) + 1);
        const pos = blocks.length ? t.lastIndexOf('\n', t.indexOf(blocks[0].raw) - 1) + 1 : 0; return t.slice(0, pos) + buildModelBlock({ ...d, id: pageId, video: ytId(d.video) }, null) + '\n\n' + t.slice(pos);
      } });
      localStorage.setItem(doneKey, JSON.stringify({ ...safeJSON(localStorage.getItem(doneKey)), [a.id]: pageId }));
    }
    await post('approve', { pageId: String(pageId) }); toast(`${d.name} is on Treesh.`, 'ok', 4000);
  } catch (e){ if (started) await post('release').catch(() => {}); toast(e.message, 'bad', 6000); }
  finally { cfg.mode = mode; state.busy = false; await loadIconAdmin(); }
}

/* home */
const homePaint = debounce(() => { if (state.view === 'home') renderHome(); }, 60);
function renderHome(){
  const ic = isIcon(), rv = isAdmin() ? state.iconPrs.filter(p => prState(p) === 'open').length + state.iconAdmin.requests.length + appsPending().length : 0, drafts = listDrafts().length, prs = state.allPrs.filter(p => prState(p) === 'open').length, h = new Date().getHours(), me = state.roster.find(a => a.id === state.auth.artistId);
  const acts = ic ? [['compose', 'cloud-upload', 'Upload a song', 'Audio, cover, lyrics'], ['catalog', 'library-big', 'My songs', 'Edit songs and lyrics'], ['profile', 'user-round', 'My page', 'Photo, banner, bio'], ['forms', 'camera', 'Model form', 'Apply or check on it']]
    : [['compose', 'cloud-upload', 'Upload a song', 'Audio, cover, lyrics'], ['catalog', 'library-big', 'Songs', 'Edit songs and lyrics'], ['artists', 'users-round', 'Artists', 'Pages and photos'], ['models', 'camera', 'Models', 'Profiles and comp cards'], ['blog', 'pen-line', 'Blog', 'Write a post'], ['whatsnew', 'megaphone', 'Updates', 'Tell people what’s new'], ['moderation', 'gavel', 'Moderation', 'Bans, mutes, roles, verified']];
  const todo = [rv && ['review', 'inbox', `${rv} waiting for your review`, 'Forms, changes and access requests'], drafts && ['drafts', 'notebook-pen', `${drafts} unfinished draft${drafts > 1 ? 's' : ''}`, 'Pick up where you left off'], prs && ['prs', 'send', ic ? `${prs} change${prs > 1 ? 's' : ''} in review` : `${prs} open pull request${prs > 1 ? 's' : ''}`, ic ? 'Waiting for review' : 'Not live yet']].filter(Boolean);
  const songs = state.catalog.songs.filter(mine).slice(0, 8);
  $('#view-home').innerHTML = `<h1 class="hm-hi" data-testid="home-title">${h < 5 ? 'Up late' : h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'}${ic ? ', ' + esc(me ? me.name : myName()) : ''}</h1>
    ${todo.length ? `<div class="hm-todo">${todo.map(([k, i, t, s]) => `<button type="button" data-home="${k}" data-testid="home-${k}-btn"><span>${icon(i)}</span><em><b>${t}</b><small>${s}</small></em>${icon('chevron-right', 'go')}</button>`).join('')}</div>` : ''}
    <div class="hm-acts">${acts.map(([k, i, t, s], n) => `<button type="button" class="${n ? '' : 'main'}" data-home="${k}" data-testid="home-${k}-btn"><span>${icon(i)}</span><b>${t}</b><small>${s}</small></button>`).join('')}</div>
    ${songs.length ? `<div class="hm-row"><h2>${ic ? 'Your latest songs' : 'Latest songs'}</h2><button type="button" class="g-link" data-home="catalog" data-testid="home-all-songs-btn">See all</button></div><div class="hm-songs">${songs.map((s, i) => `<button type="button" data-home="song" data-i="${i}" data-testid="home-song-${i}"><img src="${esc(s.cover)}" alt="" loading="lazy"><b>${esc(s.title)}</b><small>${esc(s.artist)}</small></button>`).join('')}</div>` : ''}`;
  icons();
}
function wireHome(){
  $('#view-home').addEventListener('click', e => { const b = e.target.closest('[data-home]'); if (!b) return; const k = b.dataset.home;
    if (k === 'review') return openReview(); if (k === 'drafts') return $('#open-drafts').click(); if (k === 'prs') return $('#open-prs').click(); if (k === 'forms') return openForms();
    if (k === 'profile') return openArtistDrawer(state.roster.find(a => a.id === state.auth.artistId));
    if (k === 'song') return startEdit(state.catalog.songs.filter(mine)[+b.dataset.i]);
    switchView(k); });
}

/* ---------- moderation (admins): same staff tools as the treesh.app moderation panel ---------- */
const MD_DUR = [['1h', '1 hour', 36e5], ['1d', '1 day', 864e5], ['3d', '3 days', 2592e5], ['7d', '1 week', 6048e5], ['30d', '30 days', 2592e6], ['perm', 'Permanent', 3155760e6], ['custom', 'Pick a date', 0]];
const MD_SECS = [['users', 'Everyone', 'users'], ['suspended', 'Banned', 'ban'], ['muted', 'Muted', 'volume-x'], ['staff', 'Staff', 'shield'], ['verified', 'Verified', 'badge-check'], ['log', 'Activity', 'history']];
const MD_ACT = { ban:'banned', unban:'lifted the ban on', mute:'muted', unmute:'unmuted', edit:'edited', verify:'verified', unverify:'removed verification from', make_mod:'made a moderator:', remove_mod:'removed moderator from', make_admin:'made an admin:', remove_admin:'removed admin from', delete:'deleted' };
const MD_LIM = [['Pages', [['library', 'Library'], ['artists', 'Icons & artists'], ['studios', 'Studios'], ['game', 'Game'], ['playlists', 'Playlists & favorites'], ['blog', 'Blog']]], ['Studio tools', [['instrum', 'Instrum'], ['photocap', 'Photocap'], ['lyricflow', 'LyricFlow'], ['uploads', 'My Music uploads']]], ['Features', [['lyrics', 'Lyrics in the player'], ['eq', 'Equalizer'], ['games', 'Playing games'], ['search', 'Search'], ['markup', 'Magic Markup'], ['replay', 'THE REPLAY'], ['social', 'Other people’s profiles']]]];
const MD = { sec:'users', q:'', rows:null, total:0, err:null, seq:0, d:null, busy:false };
const mdUntil = t => !t ? '' : Date.parse(t) - Date.now() > 50 * 315576e5 ? 'permanently' : 'until ' + when(t);
async function modCall(fn, args = {}){ const t = sbToken(), ok = t && (!t.exp || t.exp * 1000 > Date.now()); return (await authReq('POST', { fn, args, access_token: ok ? t.token : '' }, '/mod')).data; }
async function mdLoad(more){
  const seq = ++MD.seq, q = MD.q.trim(); if (!more) MD.rows = null; MD.err = null; renderMod();
  try {
    const r = q && MD.sec !== 'users' ? await modCall('search_users', { q }) : MD.sec === 'users' ? await modCall('staff_users', { filt:'all', sort_by:'new', q, lim:50, skip: more ? MD.rows.length : 0 }) : MD.sec === 'log' ? await modCall('staff_log', { lim:200 }) : await modCall('staff_list', { kind: MD.sec });
    if (seq !== MD.seq) return; const rows = Array.isArray(r) ? r : (r && r.rows) || []; MD.rows = more ? [...MD.rows, ...rows] : rows; MD.total = (r && r.total) || MD.rows.length;
  } catch (e){ if (seq !== MD.seq) return; MD.err = e; }
  renderMod();
}
const mdAv = u => `<span class="rv-av" ${isUrl(u.avatar_url) ? bgImg(u.avatar_url) : ''}>${isUrl(u.avatar_url) ? '' : esc((u.display_name || u.username || '?')[0].toUpperCase())}</span>`;
const mdTags = u => [(u.suspended || u.banned_until) && ['Banned', 'bad'], u.muted_until && ['Muted', 'warn'], u.verified && ['Verified', 'ok'], u.role === 'admin' && ['Admin', ''], u.role === 'moderator' && ['Moderator', '']].filter(Boolean).map(([t, c]) => `<i class="md-tag ${c}">${t}</i>`).join('');
function renderMod(){
  const el = $('#view-moderation'), typing = document.activeElement && document.activeElement.id === 'md-q', E = MD.err;
  const list = E ? (E.code === 'staff_signin' ? `<form id="md-login" class="md-login" data-testid="moderation-login"><h2>Connect your Treesh staff account</h2><p class="g-sub">These tools use your own Treesh account, so every action is logged under your name.</p>${gfield('md-email', 'Treesh email', 'email', { ac:'username', tid:'moderation-email-input' })}${gfield('md-pass', 'Password', 'password', { ac:'current-password', tid:'moderation-password-input' })}<button class="btn btn-primary btn-big" data-testid="moderation-connect-btn">Connect</button></form>`
      : `<div class="empty" data-testid="moderation-error">${icon('triangle-alert')}<b>Couldn’t load this</b><span>${esc(E.message)}</span><button class="btn btn-sm" data-md="reload" data-testid="moderation-retry-btn">Try again</button></div>`)
    : !MD.rows ? '<div class="ap-card skel" data-testid="moderation-loading"></div>'
    : !MD.rows.length ? `<div class="empty" data-testid="moderation-empty">${icon('user-search')}<b>${MD.q ? 'No one matches' : 'Nobody here'}</b><span>${MD.q ? 'Try their exact @username.' : 'This list is empty right now.'}</span></div>`
    : MD.sec === 'log' && !MD.q ? MD.rows.map((x, i) => { const who = x.target_username || x.target_name, d = x.detail || {}; return `<button type="button" class="md-row" ${x.target_username ? `data-md="open" data-u="${esc(x.target_username)}"` : 'disabled'} data-testid="moderation-log-${i}"><span class="tx"><b>@${esc(x.actor_username || 'staff')} ${esc(MD_ACT[x.action] || x.action)} ${who ? '@' + esc(who) : 'an account'}</b><small>${when(x.created_at)}${d.until ? ' · ' + esc(mdUntil(d.until)) : ''}${d.reason ? ' · ' + esc(d.reason) : ''}</small></span></button>`; }).join('')
    : MD.rows.map(u => `<button type="button" class="md-row" data-md="open" data-u="${esc(u.username)}" data-testid="moderation-user-${esc(u.username)}">${mdAv(u)}<span class="tx"><b>${esc(u.display_name || u.username)}</b><small>@${esc(u.username)}${u.ban_reason ? ' · ' + esc(u.ban_reason) : ''}</small></span><span class="md-tags">${mdTags({ ...u, suspended: u.suspended || MD.sec === 'suspended' })}</span>${icon('chevron-right')}</button>`).join('') + (MD.sec === 'users' && MD.total > MD.rows.length ? `<button class="btn g-wide" data-md="more" data-testid="moderation-more-btn">Show more</button>` : '');
  el.innerHTML = `<div class="field md-search"><label for="md-q">Find someone by @username or name</label><input class="input" id="md-q" type="search" placeholder=" " autocapitalize="none" autocomplete="off" value="${esc(MD.q)}" data-testid="moderation-search-input"></div><div class="md-secs" role="tablist">${MD_SECS.map(([k, l, i]) => `<button type="button" role="tab" aria-selected="${MD.sec === k}" class="sug ${MD.sec === k ? 'on' : ''}" data-md="sec" data-v="${k}" data-testid="moderation-tab-${k}">${icon(i)}${l}</button>`).join('')}</div><div class="md-list" data-testid="moderation-list">${list}</div>`;
  if (typing){ const q = $('#md-q'); q.focus(); q.setSelectionRange(q.value.length, q.value.length); }
  icons();
}
async function mdOpen(u){
  try { const d = await modCall('get_user_profile', { uname: String(u).replace(/^@/, '') }); if (!d || !d.mod || !['admin', 'moderator'].includes(d.mod.viewer_role)) return toast('Your Treesh account isn’t staff, so it can’t open this.', 'bad', 5000); MD.lim = null; MD.limErr = ''; if (d.mod.viewer_role === 'admin') try { MD.lim = await modCall('staff_get_limits', { target: d.id }); } catch (e){ MD.limErr = e.message; } MD.d = d; mdSheet(); }
  catch (e){ if (e.code === 'staff_signin'){ $('#drawer-root').innerHTML = ''; MD.err = e; renderMod(); } else toast(e.message, 'bad', 5000); }
}
function mdSheet(){
  const d = MD.d, M = d.mod, L = M.live || d, adm = M.viewer_role === 'admin', can = adm || d.role !== 'admin', root = $('#drawer-root'), keep = $$('details[open]', root).map(x => x.dataset.t);
  const f = (id, label, v = '', o = '') => `<div class="field"><label for="${id}">${label}</label><input class="input" id="${id}" value="${esc(v)}" placeholder=" " ${o} data-testid="${id}"></div>`;
  const btn = (a, l, k = 'btn-primary') => `<button type="button" class="btn ${k}" data-md="${a}" data-testid="moderation-${a}-btn">${l}</button>`;
  const dur = k => `<div class="field"><label for="md-${k}-dur">How long</label><select class="select" id="md-${k}-dur" data-dur="${k}" data-testid="md-${k}-dur">${MD_DUR.map(([v, l]) => `<option value="${v}" ${v === '1d' ? 'selected' : ''}>${l}</option>`).join('')}</select></div><div class="field" id="md-${k}-when" hidden><label for="md-${k}-until">Until</label><input class="input" type="datetime-local" id="md-${k}-until" data-testid="md-${k}-until"></div>`;
  const now = (t, r) => t ? `<p class="md-now">Now: ${esc(mdUntil(t))}${r ? ' · ' + esc(r) : ''}</p>` : '';
  const lim = MD.lim && (!MD.lim.until || Date.parse(MD.lim.until) > Date.now()) ? MD.lim : null, on = new Set((lim && lim.keys) || []);
  const T = [
    adm && ['ban', 'ban', 'Ban', 'Signs them out and keeps them out', now(M.banned_until, M.ban_reason) + dur('ban') + f('md-ban-why', 'Reason, shown to them', '', 'maxlength="300"') + `<div class="ap-acts">${btn('ban', M.banned_until ? 'Update ban' : 'Ban', 'btn-danger')}${M.banned_until ? btn('unban', 'Lift ban', '') : ''}</div>`],
    can && ['mute', 'volume-x', 'Mute', 'Their profile changes stay private until it ends', now(M.muted_until, M.mute_reason) + dur('mute') + f('md-mute-why', 'Reason (optional)', '', 'maxlength="300"') + `<div class="ap-acts">${btn('mute', M.muted_until ? 'Update mute' : 'Mute')}${M.muted_until ? btn('unmute', 'Unmute', '') : ''}</div>`],
    adm && ['limits', 'lock', 'Restrict access', 'Turn off parts of Treesh for them', MD.limErr ? `<p class="md-now">${esc(MD.limErr)}</p>` : (lim ? now(lim.until, lim.reason) || '' : '') + MD_LIM.map(([g, ks]) => `<p class="lbl">${g}</p><div class="md-chips">${ks.map(([k, l]) => `<button type="button" class="sug ${on.has(k) ? 'on' : ''}" aria-pressed="${on.has(k)}" data-md="lim" data-k="${k}" data-testid="md-lim-${k}">${l}</button>`).join('')}</div>`).join('') + dur('lim') + f('md-lim-why', 'Reason (optional)', '', 'maxlength="300"') + `<div class="ap-acts">${btn('limsave', 'Restrict')}${lim ? btn('limclear', 'Lift all', '') : ''}</div>`],
    can && ['profile', 'user-pen', 'Edit profile', 'Name, username, bio, photos', f('md-name', 'Display name', L.display_name || '', 'maxlength="40"') + f('md-uname', 'Username', L.username || '', 'maxlength="20" autocapitalize="none"') + `<div class="field"><label for="md-bio">Bio</label><textarea class="textarea" id="md-bio" maxlength="160" placeholder=" " data-testid="md-bio">${escText(L.bio || '')}</textarea></div><div class="ap-acts">${btn('profile', 'Save profile')}${L.avatar_url ? btn('rmavatar', 'Remove photo', '') : ''}${L.banner_url ? btn('rmbanner', 'Remove banner', '') : ''}</div>`],
    adm && ['verify', 'badge-check', 'Verified', 'The check, and their Icon page', `<div class="field"><label for="md-icon">Treesh Icon page (optional)</label><select class="select" id="md-icon" data-testid="md-icon"><option value="">No Icon page</option>${state.roster.slice().sort((a, b) => a.name.localeCompare(b.name)).map(a => `<option value="${esc(a.id)}" ${a.id === String(d.verified_icon || '') ? 'selected' : ''}>${esc(a.name)}</option>`).join('')}</select></div><div class="ap-acts">${btn('verify', d.verified ? 'Save' : 'Verify')}${d.verified ? btn('unverify', 'Remove check', '') : ''}</div>`],
    adm && ['role', 'shield', 'Role', 'Member, moderator or admin', `<div class="field"><label for="md-role">Role</label><select class="select" id="md-role" data-testid="md-role">${[['user', 'Member'], ['moderator', 'Moderator: mutes and edits profiles'], ['admin', 'Admin: can do everything']].map(([v, l]) => `<option value="${v}" ${v === (d.role || 'user') ? 'selected' : ''}>${l}</option>`).join('')}</select></div><div class="ap-acts">${btn('role', 'Save role')}</div>`],
    adm && ['stars', 'star', 'Starlites', 'Change their balance', `<div class="field"><label for="md-star-mode">What to do</label><select class="select" id="md-star-mode" data-testid="md-star-mode"><option value="add">Add (use a minus to take away)</option><option value="set">Set the balance to</option></select></div>${f('md-star-amt', 'Amount', '', 'inputmode="numeric"')}${f('md-star-why', 'Reason (optional)', '', 'maxlength="300"')}<div class="ap-acts">${btn('stars', 'Save Starlites')}</div>`],
    adm && ['joined', 'calendar', 'Join date', 'Fix the date on their profile', `<div class="field"><label for="md-joined">Joined</label><input class="input" type="date" id="md-joined" min="2000-01-01" data-testid="md-joined"></div><div class="ap-acts">${btn('joined', 'Save date')}</div>`],
    adm && d.role !== 'admin' && ['delete', 'trash-2', 'Delete account', 'Erases everything. It can’t be undone', f('md-del', `Type ${esc(d.username)} to confirm`, '', 'autocapitalize="none" autocomplete="off"') + `<div class="ap-acts">${btn('delete', 'Delete account', 'btn-danger')}</div>`]
  ].filter(Boolean);
  root.innerHTML = `<div class="scrim" data-md="close"></div><aside class="drawer wide" data-testid="moderation-sheet"><div class="drawer-head">${mdAv(L)}<h2 data-testid="moderation-person-name">${esc(d.display_name || d.username)}</h2><button class="icon-btn" data-md="close" data-close aria-label="Close" data-testid="moderation-close-btn">${icon('x')}</button></div><div class="drawer-body soft-scroll"><p class="md-who">@${esc(d.username)} ${mdTags({ ...d, ...M, role: d.role })}</p>${can ? '' : '<p class="md-now">Moderators can’t act on admins.</p>'}${T.map(([k, i, t, s, h]) => `<details class="md-tool" data-t="${k}" name="md" ${keep.includes(k) ? 'open' : ''} data-testid="moderation-tool-${k}"><summary>${icon(i)}<span><b>${t}</b><small>${s}</small></span>${icon('chevron-down', 'chev')}</summary><div class="md-in">${h}</div></details>`).join('')}</div></aside>`;
  icons();
}
async function mdAct(b){
  const a = b.dataset.md, d = MD.d, v = id => ($('#' + id) || { value:'' }).value.trim(), u = d ? '@' + d.username : '';
  if (a === 'sec'){ MD.sec = b.dataset.v; MD.q = ''; return mdLoad(); }
  if (a === 'reload') return mdLoad(); if (a === 'more') return mdLoad(true); if (a === 'open') return mdOpen(b.dataset.u);
  if (a === 'close'){ $('#drawer-root').innerHTML = ''; MD.d = null; return; }
  if (a === 'lim'){ b.classList.toggle('on'); b.setAttribute('aria-pressed', b.classList.contains('on')); return; }
  if (MD.busy) return;
  const until = k => { const x = MD_DUR.find(z => z[0] === v(`md-${k}-dur`)), t = x[0] === 'custom' ? Date.parse(v(`md-${k}-until`)) : Date.now() + x[2]; if (!(t > Date.now() + 3e4)){ toast('Pick a time in the future.', 'bad'); return null; } return new Date(t).toISOString(); };
  const ask = (title, body, ok) => confirmModal({ title, ico:'triangle-alert', tone:'danger', testid:'moderation-confirm-modal', body:`<p>${body}</p>`, ok, okKind:'btn-danger' });
  const run = async (fn, args, msg) => { MD.busy = true; try { await modCall(fn, { target: d.id, ...args }); toast(msg, 'ok'); if (fn === 'staff_delete_user'){ $('#drawer-root').innerHTML = ''; MD.d = null; } else await mdOpen(args.changes && args.changes.username || d.username); mdLoad(); } catch (e){ toast(e.message, 'bad', 6000); } MD.busy = false; };
  if (a === 'ban'){ const t = until('ban'), reason = v('md-ban-why'); if (t && await ask(`Ban ${u}?`, 'They’re signed out and can’t sign in ' + esc(mdUntil(t)) + '.', 'Ban')) run('staff_set_ban', { until:t, reason }, `${u} is banned.`); return; }
  if (a === 'unban') return run('staff_set_ban', { until:null, reason:null }, 'Ban lifted.');
  if (a === 'mute'){ const t = until('mute'); if (t) run('staff_set_mute', { until:t, reason: v('md-mute-why') }, `${u} is muted.`); return; }
  if (a === 'unmute') return run('staff_set_mute', { until:null, reason:null }, `${u} is unmuted.`);
  if (a === 'limsave'){ const keys = $$('[data-md=lim].on').map(x => x.dataset.k); if (!keys.length) return toast('Pick what to turn off.', 'bad'); const t = until('lim'); if (t) run('staff_set_limits', { lims:{ keys, until:t, reason: v('md-lim-why') } }, 'Restrictions saved.'); return; }
  if (a === 'limclear') return run('staff_set_limits', { lims:null }, 'Restrictions lifted.');
  if (a === 'profile'){ const L = d.mod.live || d, n = { display_name: v('md-name'), username: v('md-uname').replace(/^@+/, '').toLowerCase(), bio: v('md-bio') }, changes = Object.fromEntries(Object.entries(n).filter(([k, x]) => x !== (L[k] || ''))); if (!n.display_name) return toast('Enter a name.', 'bad'); if (!/^[a-z0-9_.]{3,20}$/.test(n.username)) return toast('Usernames need 3 to 20 letters, numbers, _ or .', 'bad'); if (!Object.keys(changes).length) return toast('Nothing changed.', 'info'); return run('staff_edit_profile', { changes }, 'Profile saved.'); }
  if (a === 'rmavatar' || a === 'rmbanner'){ const p = a === 'rmavatar'; if (await ask(`Remove ${u}’s ${p ? 'photo' : 'banner'}?`, 'It’s removed for everyone.', 'Remove')) run('staff_edit_profile', { changes: p ? { remove_avatar:true } : { remove_banner:true } }, p ? 'Photo removed.' : 'Banner removed.'); return; }
  if (a === 'verify') return run('staff_set_verified', { on_off:true, icon: v('md-icon') || null }, `${u} is verified.`);
  if (a === 'unverify') return run('staff_set_verified', { on_off:false, icon:null }, 'Check removed.');
  if (a === 'role'){ const r = v('md-role'), cur = d.role || 'user'; if (r === cur) return toast('That’s already their role.', 'info'); if ((r === 'admin' || cur === 'admin') && !await ask(r === 'admin' ? `Make ${u} an admin?` : `Remove admin from ${u}?`, r === 'admin' ? 'Admins can ban, delete accounts and change anyone’s role, including yours.' : 'They lose admin powers right away.', r === 'admin' ? 'Make admin' : 'Remove admin')) return; return run('staff_set_role', { new_role:r }, 'Role saved.'); }
  if (a === 'stars'){ const n = +v('md-star-amt'), mode = v('md-star-mode'); if (!v('md-star-amt') || !Number.isInteger(n) || (mode === 'add' ? !n || Math.abs(n) > 1e6 : n < 0 || n > 1e7)) return toast(mode === 'add' ? 'Add or remove between 1 and 1,000,000.' : 'Set a balance between 0 and 10,000,000.', 'bad'); return run('staff_set_starlites', { mode, amount:n, reason: v('md-star-why') || null }, 'Starlites saved.'); }
  if (a === 'joined'){ const t = Date.parse(v('md-joined') + 'T12:00:00'); if (!(t >= Date.parse('2000-01-01') && t < Date.now() + 864e5)) return toast('Pick a date between 2000 and today.', 'bad'); return run('staff_set_joined', { joined_ms:t }, 'Join date saved.'); }
  if (a === 'delete'){ if (v('md-del').replace(/^@+/, '').toLowerCase() !== d.username.toLowerCase()) return toast(`Type ${d.username} to confirm.`, 'bad'); if (await ask(`Delete ${u} for good?`, 'Their account, profile and saved data are erased. This can’t be undone.', 'Delete forever')) run('staff_delete_user', {}, 'Account deleted.'); }
}
function wireMod(){
  const find = debounce(() => mdLoad(), 350);
  document.addEventListener('click', e => { const b = e.target.closest('[data-md]'); if (b && isAdmin()) mdAct(b); });
  document.addEventListener('change', e => { const k = e.target.dataset && e.target.dataset.dur; if (k) $(`#md-${k}-when`).hidden = e.target.value !== 'custom'; });
  const el = $('#view-moderation');
  el.addEventListener('input', e => { if (e.target.id === 'md-q'){ MD.q = e.target.value; find(); } });
  el.addEventListener('click', e => { const b = e.target.closest('[data-g=peek]'); if (b){ const i = b.parentElement.querySelector('input'); i.type = i.type === 'password' ? 'text' : 'password'; } });
  el.addEventListener('submit', async e => { e.preventDefault(); const b = $('button.btn-primary', e.target); b.disabled = true; try { await authReq('POST', { email: $('#md-email').value.trim(), password: $('#md-pass').value }, '/mod-login'); toast('Connected.', 'ok'); mdLoad(); } catch (err){ toast(err.message, 'bad', 5000); b.disabled = false; } });
}

/* phone shell: bars slide away while reading, panels are sheets you can pull down */
function wireShell(){
  const phone = matchMedia('(max-width:760px)'), body = document.body, seen = new WeakMap(); let lock = 0, acc = 0, idle = 0;
  const busy = () => $('.drawer,.modal-wrap,.tour-card,.topbar.menu-open,.studio') || /^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName);
  const rest = () => { clearTimeout(idle); idle = setTimeout(() => { if (phone.matches && state.view !== 'compose' && !busy()) set(true); }, 5000); };
  const set = hide => { acc = 0; if (body.classList.contains('ui-hide') !== hide){ body.classList.toggle('ui-hide', hide); lock = Date.now() + 480; } if (!hide) rest(); };
  document.addEventListener('scroll', e => {
    const el = e.target; if (!phone.matches || !el.closest || !el.closest('main')) return;
    const y = el.scrollTop, d = y - (seen.get(el) ?? y); seen.set(el, y); if (!d || Date.now() < lock) return;
    acc = Math.sign(d) === Math.sign(acc) ? acc + d : d;
    if (y < 10 || acc < -22) set(false); else if (acc > 26 && !$('.topbar.menu-open')) set(true); else rest();
  }, { capture:true, passive:true });
  document.addEventListener('click', () => { if (phone.matches) setTimeout(() => set(false), 0); }, true);
  document.addEventListener('focusin', e => { if (e.target.closest('.side,.topbar')) set(false); });
  phone.addEventListener('change', () => set(false)); rest();
  let drag = null;
  document.addEventListener('pointerdown', e => { const h = e.target.closest('.drawer-head'); if (phone.matches && h && !e.target.closest('button,a,input')) drag = { y: e.clientY, el: h.closest('.drawer'), id: e.pointerId, d: 0 }; });
  document.addEventListener('pointermove', e => { if (!drag || e.pointerId !== drag.id) return; drag.d = Math.max(0, e.clientY - drag.y); Object.assign(drag.el.style, { animation:'none', transition:'none', transform:`translateY(${drag.d}px)` }); });
  const drop = () => { if (!drag) return; const { el, d } = drag; drag = null; el.style.transition = 'transform .3s var(--ease)'; el.style.transform = d > 110 ? 'translateY(105%)' : 'none'; if (d > 110) setTimeout(() => { const x = $('[data-close]', el); if (x) x.click(); }, 220); };
  document.addEventListener('pointerup', drop); document.addEventListener('pointercancel', drop);
}


/* ---------- draft shelf ---------- */
const DTYPES = { 'song-new':['New song','disc-3'], 'song-edit':['Song edit','pencil-line'], 'model-new':['New model','user-plus'], 'model-edit':['Model edit','camera'], 'post-new':['New post','pen-line'], 'post-edit':['Post edit','newspaper'] };
function listDrafts(){
  const out = [];
  for (let i = 0; i < localStorage.length; i++){
    const k = localStorage.key(i), d = safeJSON(localStorage.getItem(k));
    if (!d.savedAt) continue;
    if (k === DRAFT_KEY) out.push({ k, d, type:'song-new', title:d['f-title'], sub:d['f-artist'], img:d['f-cover'] });
    else if (k.startsWith(EDIT_DRAFT)){ const s = state.catalog.songs.find(x => editKey(x) === k); out.push({ k, d, type:'song-edit', ref:s, missing:!s && state.catalog.songs.length > 0, title:d['f-title'], sub:d['f-artist'], img:d['f-cover'] }); }
    else if (k.startsWith(POST_DRAFT)){ const id = k.slice(POST_DRAFT.length), isNew = id === 'new', p = !isNew && state.posts.find(x => x.id === id); out.push({ k, d, type:isNew ? 'post-new' : 'post-edit', ref:p, missing:!isNew && !p && state.posts.length > 0, title:d.title, sub:d.category, img:d.hero }); }
    else if (k.startsWith(MODEL_DRAFT)){
      const id = k.slice(MODEL_DRAFT.length), isNew = id === 'new', m = !isNew && state.models.find(x => x.id === id), f = d.f || {};
      out.push({ k, d, type:isNew ? 'model-new' : 'model-edit', ref:m, missing:!isNew && !m && state.models.length > 0, title:f.name, sub:f.location || f.division, img:d.headshot || ((d.photos || [])[0] || {}).url });
    }
  }
  return out.sort((a, b) => b.d.savedAt - a.d.savedAt);
}
function paintDraftCount(){
  const n = listDrafts().length, c = $('#drafts-count');
  c.hidden = !n; c.textContent = n; $('#open-drafts').classList.toggle('has', n > 0);
}
const draftRow = x => {
  const [lbl, ic] = DTYPES[x.type], song = x.type.startsWith('song');
  return `<div class="dr-row ${x.missing ? 'missing' : ''}" data-k="${esc(x.k)}" data-testid="draft-row">
    <div class="dr-th">${isUrl(x.img) ? `<img src="${esc(x.img)}" alt="" loading="lazy">` : icon(ic)}</div>
    <div class="dr-tx"><b data-testid="draft-row-title">${esc(x.title || (song ? 'Untitled song' : x.type.startsWith('post') ? 'Untitled post' : 'Unnamed model'))}</b>
      <small><span class="dr-type ${x.type}" data-testid="draft-row-type">${icon(ic)}${lbl}</span>${x.sub ? `<span>${esc(x.sub)}</span>` : ''}<span data-testid="draft-row-time">${when(x.d.savedAt)}</span></small>
      ${x.missing ? `<span class="dr-miss" data-testid="draft-missing-flag">${icon('circle-alert')}${song ? 'Song' : x.type === 'post-edit' ? 'Post' : 'Model'} not found</span>` : ''}</div>
    <div class="dr-acts"><button class="btn btn-sm" data-act="resume" data-testid="draft-resume-btn">${icon(x.missing ? 'file-plus-2' : 'play')}${x.missing ? 'Load as new' : 'Resume'}</button><button class="icon-btn" data-act="clear" title="Clear draft" data-testid="draft-clear-btn">${icon('trash-2')}</button></div>
  </div>`;
};
function clearDraft(x){
  if (x.type === 'song-edit' && state.editing && editKey(state.editing) === x.k) return exitEdit(false);
  if (x.type === 'song-new' && !state.editing) return resetForm();
  localStorage.removeItem(x.k);
}
async function resumeDraft(x, close){
  if (x.type === 'song-new'){ close(); if (state.editing) exitEdit(); return switchView('compose'); }
  if (x.type === 'model-new'){ close(); return openModelDrawer(); }
  if (x.type === 'post-new'){ close(); switchView('blog'); return openPostDrawer(); }
  if (x.type === 'post-edit' && x.ref){ close(); switchView('blog'); return openPostDrawer(x.ref); }
  if (x.ref){ close(); return x.type === 'song-edit' ? startEdit(x.ref) : openModelDrawer(x.ref); }
  const song = x.type === 'song-edit', post = x.type === 'post-edit';
  if (!x.missing) return toast(`Load the ${song ? 'catalog' : post ? 'blog' : 'model board'} first: sign in from Settings.`, 'info');
  const newK = song ? DRAFT_KEY : post ? POST_DRAFT + 'new' : MODEL_DRAFT + 'new';
  if (hasDraft(newK) && !(await confirmModal({ title:'Replace your new draft?', ico:'replace', testid:'replace-draft-modal', body:`<p>You already have an unsaved new ${song ? 'song' : post ? 'post' : 'model'} draft. Loading this one will replace it.</p>`, ok:'Replace draft', okKind:'btn-danger' }))) return;
  close();
  const { savedAt, ...d } = x.d;
  if (song){
    if (state.editing) exitEdit();
    fillForm(d); clearMedia(); showErrors({}); refreshAll(); localStorage.removeItem(x.k); writeDraft(); renderCatalog(); switchView('compose');
    return toast('Loaded as a new song. Review it, then upload.', 'ok');
  }
  localStorage.setItem(newK, JSON.stringify({ ...d, savedAt: Date.now() })); localStorage.removeItem(x.k);
  if (post){ switchView('blog'); return openPostDrawer(); }
  paintModelBtn(); renderModels(); openModelDrawer();
}
function openDrafts(){
  const root = $('#drawer-root');
  root.innerHTML = ''; root.appendChild($('#tpl-drafts').content.cloneNode(true));
  const close = () => { state.shelfPaint = null; root.innerHTML = ''; document.removeEventListener('keydown', onKey); };
  const onKey = e => { if (e.key === 'Escape' && !$('.modal-wrap')) close(); };
  document.addEventListener('keydown', onKey);
  $$('[data-close]', root).forEach(b => b.addEventListener('click', close));
  const refresh = () => { paintDraft(); paintModelBtn(); renderCatalog(); renderModels(); };
  const paint = () => {
    const dq = normKey($('#dr-search').value), list = listDrafts().filter(x => !dq || normKey(`${x.title} ${x.sub} ${DTYPES[x.type][0]}`).includes(dq));
    $('#dr-count').textContent = list.length; $('#dr-clear-all').disabled = !list.length;
    $('#dr-list').innerHTML = list.length ? list.map(draftRow).join('') : `<div class="empty" data-testid="drafts-empty">${icon('notebook-pen')}<b>No drafts right now</b><span>Anything you start in Compose or on the model board is kept here automatically.</span></div>`;
    icons();
  };
  state.shelfPaint = () => { if ($('#dr-list')) paint(); };
  $('#dr-search').addEventListener('input', paint);
  $('#dr-list').addEventListener('click', e => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const x = listDrafts().find(y => y.k === b.closest('.dr-row').dataset.k); if (!x) return paint();
    if (b.dataset.act === 'resume') return resumeDraft(x, close);
    if (!b.classList.contains('arm')){
      b.classList.add('arm'); b.title = 'Click again to clear'; b.innerHTML = icon('check'); icons();
      return setTimeout(() => { if (b.isConnected){ b.classList.remove('arm'); b.title = 'Clear draft'; b.innerHTML = icon('trash-2'); icons(); } }, 3000);
    }
    clearDraft(x); refresh(); paint(); toast('Draft cleared.', 'info');
  });
  $('#dr-clear-all').addEventListener('click', async () => {
    const list = listDrafts();
    if (!list.length || !(await confirmModal({ title:`Clear all ${list.length} draft${list.length === 1 ? '' : 's'}?`, ico:'trash-2', tone:'danger', testid:'clear-all-drafts-modal', body:'<p>Every unsaved song and model draft in this browser will be removed. This can’t be undone.</p>', ok:'Clear all', okKind:'btn-danger', okIcon:'trash-2' }))) return;
    list.forEach(clearDraft); refresh(); paint(); toast('All drafts cleared.', 'info');
  });
  paint();
}

/* ---------- text markup tools (blog + lyrics) ---------- */
function taInsert(ta, text, selFrom, selTo){
  ta.focus();
  const ok = document.queryCommandSupported && document.queryCommandSupported('insertText') && document.execCommand('insertText', false, text);
  if (!ok){ ta.setRangeText(text, ta.selectionStart, ta.selectionEnd, 'end'); ta.dispatchEvent(new Event('input', { bubbles:true })); }
  if (selFrom != null) ta.setSelectionRange(selFrom, selTo);
}
function taWrap(ta, before, after, ph){
  const s = ta.selectionStart, e = ta.selectionEnd, v = ta.value, sel = v.slice(s, e);
  if (sel && v.slice(s - before.length, s) === before && v.slice(e, e + after.length) === after){
    ta.setSelectionRange(s - before.length, e + after.length); return taInsert(ta, sel, s - before.length, e - before.length);
  }
  const inner = sel || ph; taInsert(ta, before + inner + after, s + before.length, s + before.length + inner.length);
}
function taLines(ta, fn){
  const v = ta.value, a = v.lastIndexOf('\n', ta.selectionStart - 1) + 1, z0 = v.indexOf('\n', ta.selectionEnd), z = z0 < 0 ? v.length : z0;
  const out = fn(v.slice(a, z).split('\n')).join('\n');
  ta.setSelectionRange(a, z); taInsert(ta, out, a, a + out.length);
}
const taPrefix = (ta, p, rx) => taLines(ta, ls => { const all = ls.every(l => rx.test(l)); return ls.map((l, i) => all ? l.replace(rx, '') : (typeof p === 'function' ? p(i) : p) + l.replace(rx, '')); });

const MD_TOOLS = [
  ['bold','bold','Bold (⌘B)'],['italic','italic','Italic (⌘I)'],['underline','underline','Underline (⌘U)'],['strike','strikethrough','Strikethrough'],['mark','highlighter','Highlight'],['code','code','Inline code (⌘E)'],'|',
  ['h2','heading-2','Section heading (new card)'],['h3','heading-3','Subheading'],['h4','heading-4','Small heading'],['quote','quote','Quote'],['callout','message-square-warning','Callout box'],'|',
  ['ul','list','Bullet list'],['ol','list-ordered','Numbered list'],['check','list-checks','Checklist'],'|',
  ['link','link','Link (⌘K)'],['button','mouse-pointer-click','Button link'],['img','image','Image by link'],['upload','image-up','Upload image'],['yt','youtube','YouTube video'],'|',
  ['badge','tag','Badge on this section'],['more','chevrons-down','Read more break'],['hr','minus','Divider'],['pre','square-code','Code block'],'|',['undo','undo-2','Undo'],['redo','redo-2','Redo']
];
const toolbar = (tools, kind) => `<div class="md-bar" role="toolbar" data-bar="${kind}" data-testid="${kind}-toolbar">${tools.map(t => t === '|' ? '<span class="md-sep"></span>' : `<button type="button" data-tool="${t[0]}" title="${esc(t[2])}" aria-label="${esc(t[2])}" data-testid="${kind}-tool-${t[0]}">${t[3] === 'txt' ? esc(t[1]) : icon(t[1])}</button>`).join('')}</div>`;
function mdTool(ta, k, onUpload){
  const ask = (q, d) => { const r = prompt(q, d); return r == null ? null : r.trim(); };
  const block = s => { const v = ta.value, at = ta.selectionStart, pre = at && v[at - 1] !== '\n' ? '\n\n' : (at > 1 && v[at - 2] !== '\n' ? '\n' : ''); taInsert(ta, pre + s + '\n'); };
  ({
    bold: () => taWrap(ta, '**', '**', 'bold text'), italic: () => taWrap(ta, '*', '*', 'italic text'), underline: () => taWrap(ta, '++', '++', 'underlined'),
    strike: () => taWrap(ta, '~~', '~~', 'struck'), mark: () => taWrap(ta, '==', '==', 'highlighted'), code: () => taWrap(ta, '`', '`', 'code'),
    h2: () => taPrefix(ta, '## ', /^#{1,6}\s+/), h3: () => taPrefix(ta, '### ', /^#{1,6}\s+/), h4: () => taPrefix(ta, '#### ', /^#{1,6}\s+/),
    quote: () => taPrefix(ta, '> ', /^>\s?/), callout: () => taPrefix(ta, i => i ? '> ' : '> [!tip] ', /^>\s?(\[!\w+\]\s*)?/),
    ul: () => taPrefix(ta, '- ', /^\s*[-*]\s+(\[[ x]\]\s+)?/), ol: () => taPrefix(ta, i => `${i + 1}. `, /^\s*\d+[.)]\s+/), check: () => taPrefix(ta, '- [ ] ', /^\s*[-*]\s+\[[ x]\]\s+/),
    link: () => { const u = ask('Link address', 'https://'); if (u) taWrap(ta, '[', `](${u})`, 'link text'); },
    button: () => { const u = ask('Button link', 'https://treesh.app'); if (u) taWrap(ta, '[[', `]](${u})`, 'Listen now'); },
    img: () => { const u = ask('Image link', 'https://'); if (!u) return; const c = ask('Caption (optional)', ''); block(`![${c || ''}](${u}${c ? ` "${c.replace(/"/g, '')}"` : ''})`); },
    upload: () => onUpload && onUpload(url => block(`![](${url})`)),
    yt: () => { const u = ask('YouTube link', 'https://youtu.be/'); if (u) block(`@youtube(${u})`); },
    badge: () => { const b = ask('Badge text (gold:NEW for a gold badge, accent for a purple edge)', 'NEW'); if (!b) return; const v = ta.value, h0 = v.lastIndexOf('\n## ', ta.selectionStart - 1), h = h0 >= 0 ? h0 + 1 : v.startsWith('## ') ? 0 : -1; if (h < 0) return toast('Put the cursor inside a “## Section” first.', 'info'); const e = v.indexOf('\n', h), z = e < 0 ? v.length : e; ta.setSelectionRange(z, z); taInsert(ta, ` {${b}}`); },
    more: () => block('\n+++\n'), hr: () => block('---'), pre: () => { const s = ta.selectionStart; block('```\ncode\n```'); ta.setSelectionRange(ta.value.indexOf('code', s), ta.value.indexOf('code', s) + 4); },
    undo: () => { ta.focus(); document.execCommand('undo'); }, redo: () => { ta.focus(); document.execCommand('redo'); }
  }[k] || (() => {}))();
}
function mdKeys(e, ta, run){
  if (!(e.metaKey || e.ctrlKey)) return;
  const k = { b:'bold', i:'italic', u:'underline', k:'link', e:'code' }[e.key.toLowerCase()];
  if (k){ e.preventDefault(); run(k); }
}

const LYR_TOOLS = [['Intro','[Intro]','Intro tag','txt'],['Verse','[Verse]','Verse tag (auto-numbered)','txt'],['Pre','[Pre-Chorus]','Pre-Chorus tag','txt'],['Chorus','[Chorus]','Chorus tag','txt'],['Hook','[Hook]','Hook tag','txt'],['Bridge','[Bridge]','Bridge tag','txt'],['Outro','[Outro]','Outro tag','txt'],'|',
  ['adlib','(ad-lib)','Wrap in parentheses (ad-lib)','txt'],['repeat','repeat','Repeat last chorus'],['dup','copy-plus','Duplicate line'],['cap','case-sensitive','Capitalize each line'],['upper','case-upper','UPPERCASE / lowercase'],['clean','sparkles','Clean up spacing'],'|',['undo','undo-2','Undo'],['redo','redo-2','Redo']];
function lyrTool(ta, k){
  const tag = t => { const v = ta.value, at = ta.selectionStart, pre = at && v[at - 1] !== '\n' ? '\n\n' : (at > 1 && v[at - 2] !== '\n' && v.trim() ? '\n' : ''); taInsert(ta, `${pre}${t}\n`); };
  if (['Intro','Pre','Chorus','Hook','Bridge','Outro'].includes(k)) return tag({ Pre:'[Pre-Chorus]' }[k] || `[${k}]`);
  if (k === 'Verse') return tag(`[Verse ${(ta.value.match(/^\[Verse\b/gim) || []).length + 1}]`);
  ({
    adlib: () => taWrap(ta, '(', ')', 'yeah'),
    repeat: () => { const v = ta.value, m = [...v.matchAll(/^\[(Chorus|Hook)[^\]]*\][^\n]*\n([\s\S]*?)(?=\n\s*\n|\n\[|$)/gim)].pop(); if (!m) return toast('Add a [Chorus] first.', 'info'); tag(m[0].trim()); },
    dup: () => taLines(ta, ls => [...ls, ...ls]),
    cap: () => taLines(ta, ls => ls.map(l => isHdr(l) ? l : l.replace(/^(\s*\(?)(\p{L})/u, (m, a, b) => a + b.toUpperCase()))),
    upper: () => taLines(ta, ls => { const up = ls.join('') === ls.join('').toUpperCase(); return ls.map(l => isHdr(l) ? l : up ? l.toLowerCase() : l.toUpperCase()); }),
    clean: () => { ta.setSelectionRange(0, ta.value.length); taInsert(ta, ta.value.replace(/[ \t]+$/gm, '').replace(/^[ \t]+/gm, '').replace(/[ \t]{2,}/g, ' ').replace(/\n{3,}/g, '\n\n').trim() + '\n'); toast('Cleaned up spacing.', 'ok'); },
    undo: () => { ta.focus(); document.execCommand('undo'); }, redo: () => { ta.focus(); document.execCommand('redo'); }
  }[k] || (() => {}))();
}
const lyrStats = v => { const ls = v.split('\n'), sec = ls.filter(isHdr).length, lines = ls.filter(l => l.trim() && !isHdr(l)).length, words = (v.replace(/\[[^\]]*\]/g, '').match(/\S+/g) || []).length; return `${lines} lines · ${sec} sections · ${words} words`; };

/* ---------- markdown -> Treesh blog html ---------- */
const attrUrl = u => (/^(https?:|mailto:|\/|#)/i.test(u) ? u : '#').replace(/"/g, '&quot;');
function mdInline(s){
  s = escText(s); const codes = [];
  s = s.replace(/`([^`]+)`/g, (m, c) => `\u0000${codes.push(c) - 1}\u0000`);
  s = s.replace(/!\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g, (m, a, u) => `<img src="${attrUrl(u)}" alt="${a.replace(/"/g, '&quot;')}" loading="lazy">`);
  s = s.replace(/\[\[([^\]]+)\]\]\(([^)\s]+)\)/g, (m, t, u) => `<a class="post-btn" href="${attrUrl(u)}">${t}</a>`);
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, t, u) => `<a href="${attrUrl(u)}"${/^https?:/i.test(u) && !/treesh\.app/i.test(u) ? ' target="_blank" rel="noopener"' : ''}>${t}</a>`);
  s = s.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\+\+(.+?)\+\+/g, '<u>$1</u>').replace(/==(.+?)==/g, '<mark>$1</mark>').replace(/~~(.+?)~~/g, '<del>$1</del>').replace(/(^|[^*\w])\*([^*\n]+)\*/g, '$1<em>$2</em>');
  return s.replace(/\u0000(\d+)\u0000/g, (m, i) => `<code>${codes[i]}</code>`);
}
function mdBlocks(md){
  const L = md.split('\n'), out = []; let i = 0, m;
  const list = (rx, tag) => { const buf = []; while (i < L.length && rx.test(L[i])){ const t = L[i++].replace(rx, ''), c = tag === 'ul' && t.match(/^\[( |x)\]\s+/i); buf.push(c ? `<li class="check${c[1].trim() ? ' done' : ''}">${mdInline(t.slice(c[0].length))}</li>` : `<li>${mdInline(t)}</li>`); } out.push(`<${tag}>${buf.join('')}</${tag}>`); };
  while (i < L.length){
    const l = L[i];
    if (/^```/.test(l)){ const buf = []; i++; while (i < L.length && !/^```/.test(L[i])) buf.push(L[i++]); i++; out.push(`<pre><code>${escText(buf.join('\n'))}</code></pre>`); continue; }
    if (!l.trim()){ i++; continue; }
    if (/^\s*(-{3,}|\*{3,})\s*$/.test(l)){ out.push('<hr>'); i++; continue; }
    if ((m = l.match(/^(#{3,4})\s+(.*)$/))){ out.push(`<h${m[1].length}>${mdInline(m[2])}</h${m[1].length}>`); i++; continue; }
    if ((m = l.match(/^@youtube\((.+)\)\s*$/))){ out.push(`<div class="post-video"><iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(ytId(m[1]))}" title="YouTube video" loading="lazy" allowfullscreen></iframe></div>`); i++; continue; }
    if ((m = l.match(/^!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)\s*$/))){ out.push(`<figure><img src="${attrUrl(m[2])}" alt="${escText(m[1]).replace(/"/g, '&quot;')}" loading="lazy">${m[3] ? `<figcaption>${mdInline(m[3])}</figcaption>` : ''}</figure>`); i++; continue; }
    if (/^>\s?/.test(l)){ const buf = []; while (i < L.length && /^>\s?/.test(L[i])) buf.push(L[i++].replace(/^>\s?/, '')); const c = buf[0].match(/^\[!(note|tip|warning)\]\s*/i); if (c) buf[0] = buf[0].slice(c[0].length); out.push(c ? `<div class="callout ${c[1].toLowerCase()}">${mdInline(buf.join(' '))}</div>` : `<blockquote>${mdInline(buf.join(' '))}</blockquote>`); continue; }
    if (/^\s*[-*]\s+/.test(l)){ list(/^\s*[-*]\s+/, 'ul'); continue; }
    if (/^\s*\d+[.)]\s+/.test(l)){ list(/^\s*\d+[.)]\s+/, 'ol'); continue; }
    const buf = [l]; i++;
    while (i < L.length && L[i].trim() && !/^(#{3,4}\s|>|\s*[-*]\s|\s*\d+[.)]\s|```|\s*-{3,}\s*$|@youtube\(|!\[)/.test(L[i])) buf.push(L[i++]);
    out.push(`<p>${buf.map(mdInline).join('<br>')}</p>`);
  }
  return out.join('\n');
}
const tocLabel = (badges, title) => (badges.find(b => !/^(gold:|accent$)/i.test(b)) || title.split(/[:(—–]/)[0].trim().split(/\s+/).slice(0, 3).join(' '));
function renderPostBody(md){
  const chunks = [{ head:null, lines:[] }]; let more = -1;
  md.replace(/\r/g, '').split('\n').forEach(l => {
    if (/^##\s+/.test(l)) chunks.push({ head: l.replace(/^##\s+/, ''), lines: [] });
    else if (/^\+\+\+\s*$/.test(l)){ if (more < 0) more = chunks.length; chunks.push({ head:null, lines:[] }); }
    else chunks[chunks.length - 1].lines.push(l);
  });
  const used = {}, toc = [];
  const html = chunks.map((c, n) => {
    const body = mdBlocks(c.lines.join('\n'));
    if (!c.head) return body.trim() ? `<div class="glass${n ? '' : ' post-intro'}">${body}</div>` : '';
    const badges = [], title = c.head.replace(/\s*\{([^}]+)\}/g, (m, b) => { badges.push(b.trim()); return ''; }).trim();
    let id = 'section-' + slug(title).slice(0, 40); while (used[id]) id += '-2'; used[id] = 1;
    toc.push(`<a href="#${id}" class="toc-link">${escText(tocLabel(badges, title))}</a>`);
    const bh = badges.filter(b => !/^accent$/i.test(b)).map(b => `<span class="badge${/^gold:/i.test(b) ? ' gold' : ''}">${escText(b.replace(/^gold:/i, ''))}</span>`).join('');
    return `<div class="${toc.length % 2 ? 'glass-strong' : 'glass'}${badges.some(b => /^accent$/i.test(b)) ? ' accent' : ''}" id="${id}">${bh ? `<div class="post-badges">${bh}</div>` : ''}<h2>${mdInline(title)}</h2>${body}</div>`;
  });
  const rest = html.slice(1), k = more < 0 ? rest.length : more - 1, extra = rest.slice(k).join('\n');
  return `${html[0]}${toc.length > 1 ? `<div class="glass legend-toc"><div class="legend-title">Jump to</div><div class="toc-grid">${toc.join('')}</div></div>` : ''}<div id="postContent">${rest.slice(0, k).join('\n')}${extra.trim() ? `<div class="read-more-wrap" id="readMoreWrap">${extra}</div><button class="read-more-toggle" id="readMoreToggle" aria-expanded="false">Read more</button>` : ''}</div>`;
}
const readMins = md => Math.max(1, Math.round((md.match(/\S+/g) || []).length / 220));
const POST_CSS = `:root{--p:#9328ff;--p2:#b77aff;--ps:rgba(147,40,255,.22);--gold:#c3ab69;--t:#f0f0f5;--d:rgba(255,255,255,.62);--b:rgba(255,255,255,.1)}*{box-sizing:border-box}body{margin:0;background:#0a0a0b;color:var(--t);font-family:Manrope,system-ui,sans-serif;line-height:1.7;-webkit-font-smoothing:antialiased}.wrap{max-width:820px;margin:0 auto;padding:2rem 1.2rem 3rem}.cat{display:flex;align-items:center;gap:.6rem;font-size:.7rem;font-weight:700;text-transform:uppercase;letter-spacing:.12em;color:rgba(255,255,255,.35)}.cat i{width:8px;height:8px;border-radius:50%;background:var(--p);box-shadow:0 0 12px var(--p)}h1{font-family:'Special Gothic Expanded One',Manrope,sans-serif;font-weight:400;font-size:clamp(2rem,6vw,3rem);line-height:1.1;margin:1rem 0 .4rem}h1 small{display:block;font-family:Manrope,sans-serif;font-size:1rem;font-weight:500;color:var(--d);margin-top:.6rem}.hl{background:linear-gradient(135deg,var(--p),var(--p2));-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}.divider{width:60px;height:3px;border-radius:9px;background:linear-gradient(90deg,var(--p),transparent);margin:1rem 0}.byline{display:flex;flex-wrap:wrap;gap:.6rem;justify-content:space-between;padding:.6rem 0;margin-bottom:1.2rem;border-bottom:1px solid var(--b);font-size:.82rem;color:var(--d)}.hero{width:100%;border-radius:22px;margin:0 0 1.2rem;border:1px solid var(--b)}.glass,.glass-strong{background:rgba(255,255,255,.045);border:1px solid var(--b);border-radius:24px;padding:1.5rem 1.7rem;margin:1.1rem 0}.glass-strong{background:rgba(255,255,255,.07)}.accent{border-left:3px solid var(--p)}.post-intro p:first-child{font-size:1.1rem;font-weight:500;color:rgba(255,255,255,.9)}.legend-title{font-size:.7rem;font-weight:800;text-transform:uppercase;letter-spacing:.12em;color:var(--d);margin-bottom:.6rem}.toc-grid{display:flex;flex-wrap:wrap;gap:.5rem}.toc-link{padding:.35rem .85rem;border-radius:100px;background:var(--ps);color:var(--p2);font-size:.8rem;font-weight:700;text-decoration:none}.post-badges{display:flex;gap:.6rem;flex-wrap:wrap}.badge{display:inline-block;font-size:.62rem;font-weight:700;text-transform:uppercase;letter-spacing:.08em;padding:.22rem .7rem;border-radius:100px;background:var(--ps);color:var(--p2);border:1px solid rgba(147,40,255,.3)}.badge.gold{background:rgba(195,171,105,.15);color:var(--gold);border-color:rgba(195,171,105,.35)}h2{font-size:1.5rem;margin:.3rem 0 .4rem;line-height:1.25}h3{font-size:1.15rem;margin:1.2rem 0 .3rem}h4{font-size:1rem;margin:1rem 0 .2rem}p,li{color:var(--d);margin:.55rem 0}a{color:var(--p2);font-weight:600}ul,ol{padding-left:1.3rem}li.check{list-style:none;margin-left:-1.3rem}li.check::before{content:"☐ ";color:var(--p2)}li.check.done::before{content:"☑ "}blockquote{border-left:3px solid var(--p);background:rgba(147,40,255,.06);padding:.8rem 1.1rem;border-radius:0 14px 14px 0;margin:1rem 0;font-style:italic;color:var(--d)}.callout{padding:.9rem 1.1rem;border-radius:14px;margin:1rem 0;background:rgba(61,220,151,.08);border:1px solid rgba(61,220,151,.3);color:#c9f5e2}.callout.note{background:rgba(147,40,255,.08);border-color:rgba(147,40,255,.35);color:#e6d6ff}.callout.warning{background:rgba(255,181,71,.08);border-color:rgba(255,181,71,.35);color:#ffe2b0}mark{background:rgba(147,40,255,.35);color:#fff;padding:0 .2em;border-radius:4px}figure{margin:1rem 0}img{max-width:100%;border-radius:18px;border:1px solid var(--b)}figcaption{font-size:.8rem;color:var(--d);text-align:center;margin-top:.4rem}code{background:rgba(255,255,255,.06);padding:.15rem .4rem;border-radius:6px;color:#e0c7ff}pre{background:#0f0f13;border:1px solid var(--b);border-radius:14px;padding:1rem;overflow:auto}pre code{background:none;padding:0}hr{border:0;height:1px;background:var(--b);margin:1.6rem 0}.post-btn{display:inline-block;padding:.65rem 1.3rem;border-radius:100px;background:var(--p);color:#fff;text-decoration:none;box-shadow:0 8px 24px rgba(147,40,255,.35)}.post-video{position:relative;aspect-ratio:16/9;margin:1rem 0}.post-video iframe{position:absolute;inset:0;width:100%;height:100%;border:0;border-radius:18px}.read-more-wrap{border-top:1px dashed var(--b);margin-top:1rem;padding-top:.4rem}.read-more-wrap::before{content:"Read more ↓";display:block;font-size:.7rem;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:var(--p2)}.read-more-toggle{display:none}`;
function postPreviewDoc(p){
  const t = (p.title || 'Untitled post').trim().split(' '), last = t.length > 1 ? t.pop() : '';
  const d = p.date ? new Date(p.date) : null;
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&family=Special+Gothic+Expanded+One&display=swap" rel="stylesheet"><style>${POST_CSS}</style></head><body><div class="wrap"><div class="cat"><i></i>${escText(p.category || 'Blog')}</div><h1>${escText(t.join(' '))}${last ? ` <span class="hl">${escText(last)}</span>` : ''}${p.subtitle ? `<small>${escText(p.subtitle)}</small>` : ''}</h1><div class="divider"></div><div class="byline"><span>${d && !isNaN(d) ? d.toLocaleString('en-US', { month:'long', day:'numeric', year:'numeric', hour:'numeric', minute:'2-digit' }) : ''}${p.author ? ' · ' + escText(p.author) : ''}</span><span>${p.tags.map(x => `<span class="badge">${escText(x)}</span>`).join(' ')}</span></div>${isUrl(p.hero) ? `<img class="hero" src="${attrUrl(p.hero)}" alt="">` : ''}${renderPostBody(p.md || '') || '<p>Start writing to see your post…</p>'}</div></body></html>`;
}

/* ---------- blog ---------- */
const POST_DRAFT = 'treesh_mad_post_draft:';
const BLOG_CATS = ["What's New", 'Release Notes', 'Artist Spotlight', 'Culture', 'Tech', 'Editorial'];
const BLOG_SHELL = '<!-- Treesh blog posts · managed by Treesh M.A.D. · read by treesh.app/blog -->\n<section class="posts">\n</section>\n';
const POST30 = { id:'treesh-3-0', title:'Treesh 3.0', subtitle:'Music to Live For — now with more of everything', author:'Treesh', date:'2026-07-27T11:30:00-04:00', category:'Release Notes', tags:['3.0'], hero:'', md: "If you've been here for a minute, you know Treesh is built around the Icons\u2014the artists we actually listen to, not what gets pushed on us.\n\nWe just pushed 3.0 live, and it's a lot. Instead of rambling, here's what actually changed.\n\n## The Player Is Now Full Screen (Finally) {Player}\n\nNo more squinting at a little mini-player. Tap any track and the player takes over the whole screen. The artwork fills the background, the vinyl spins in real time (no gimmicks\u2014it matches the playback), and the colour scheme shifts with whatever you're playing. It feels like the song has its own space now.\n\n## Karaoke Mode, For Real {gold:Karaoke}\n\nYou can follow lyrics word\u2011by\u2011word as the track plays. Not the old\u2011school scrolling kind\u2014it highlights each syllable as it hits. Perfect for learning verses, rapping along, or just showing off. You can even blow it up to full\u2011screen karaoke if that's your thing.\n\n## Instrum: A Beat Studio Inside the App {Studio} {gold:NEW}\n\nThis is the one we're most excited about. Instrum is a full step sequencer built straight into Treesh. No downloads, no external gear\u2014just your browser.\n\n- 10 instruments \u2014 kick, snare, hats, 808 bass, synth leads, pads, and more\n- Layer them on the grid, adjust BPM, swing, and volume\n- Play it live, save your project, or export it as a WAV\n\nIt's a pocket studio, and it actually works.\n\n+++\n\n## Upload Your Own Tracks {gold:Custom}\n\nWe finally added the ability to add your own music. MP3, WAV, M4A, OGG\u2014drop your file, add cover art, fill in the metadata, and it lives right next to the Icons' catalog. Your personal library, fully integrated.\n\n## What's Next? (The Lyric Game) {Game}\n\nPick a song. We show you a line, you guess the next one. Type it or say it out loud\u2014voice recognition works. Build streaks, earn points, and test how well you actually know these tracks. It's harder than it sounds.\n\n## This or That: Head\u2011to\u2011Head Listening {gold:Versus}\n\nTwo tracks, 30\u2011second snippets, one choice. Pick which one you're feeling more. Your winner keeps racking up wins, and three skips ends your run. It's a quick way to figure out what you actually like without overthinking it.\n\n## Lyric Cards You Can Share {Share}\n\nFound a line that hit different? Now you can turn it into a shareable image card. Pick a theme, tweak the background, adjust the text size\u2014make it yours and send it out.\n\n## You Can Actually Make It Look Like You Want\n\nWe added a ton of customisation because not everybody wants the same setup.\n\n- Pick any accent colour (not just the default purple)\n- Swap the background between space, aurora, solid, or upload your own image\n- Change the app font (Google Fonts or your own uploaded file)\n- Light mode, dark mode, or surface colours for the nav and song rows\n\n## Accessibility Is Built In, Not Bolted On\n\nHigh contrast, reduced motion, a dyslexia\u2011friendly font (Atkinson Hyperlegible), text scaling, and proper keyboard focus rings. If you need it, it's there.\n\n## Parental Controls That Actually Work\n\nAge gate is enforced. If you're under 18, explicit tracks stay hidden until a parent or guardian unlocks them with a PIN. No workarounds.\n\n## Starlites Rewards\n\nYou earn points for listening, discovering new songs, playing games, and making beats. Daily check\u2011ins keep your streak going. It's small, but it's a nice nod to the people actually using the app.\n\n## What We Cleaned Up\n\n- Library loads faster now with real\u2011time sync\n- Search is smarter\u2014typos don't break it\n- Queue management is smoother (drag, reorder, remove)\n- Playlist sharing works with one tap\n- Some lyrics now come with explanations for context\n\n## What's Next?\n\nWe're already working on collaborative playlists, live listening parties, more Instrum instruments, and deeper artist profiles with event info.\n\n## Bottom Line {accent}\n\nTreesh is black‑owned, independent, and built for the underground—artists and listeners who want something real.\n\n**3.0 is live. Go stream.**\n\n[[→ treesh.app]](https://treesh.app)" };
state.posts = []; state.postsMissing = false;
function findPostBlocks(text){
  const out = [], re = /<article\b[^>]*\bclass\s*=\s*["'][^"']*\bpost\b[^"']*["'][^>]*>/gi; let m;
  while ((m = re.exec(text))){ const end = text.indexOf('</article>', re.lastIndex); if (end < 0) break; out.push(text.slice(m.index, end + 10)); re.lastIndex = end + 10; }
  return out;
}
const unesc = s => { const t = document.createElement('textarea'); t.innerHTML = s; return t.value; };
function parsePosts(text){
  return findPostBlocks(text).map(raw => {
    const a = rawAttrs(raw), g = k => (a['data-' + k] || '').trim(), md = raw.match(/<template class="post-md">([\s\S]*?)<\/template>/);
    return { raw, id: g('post-id'), title: g('title'), subtitle: g('subtitle'), author: g('author'), date: g('date'), category: g('category'), tags: g('tags').split('|').filter(Boolean), hero: g('hero'), md: md ? unesc(md[1]) : '' };
  }).sort((x, y) => (Date.parse(y.date) || 0) - (Date.parse(x.date) || 0));
}
function buildPostBlock(p){
  const at = ['class="post"', `data-post-id="${esc(p.id)}"`, ...['title', 'subtitle', 'author', 'date', 'category', 'hero'].filter(k => p[k]).map(k => `data-${k}="${esc(p[k])}"`), ...(p.tags.length ? [`data-tags="${esc(p.tags.join('|'))}"`] : [])];
  return `<article ${at.join(' ')}>\n<template class="post-md">${escText(p.md)}</template>\n<div class="post-body">\n${renderPostBody(p.md)}\n</div>\n</article>`;
}
function insertPost(text, block){
  const t = text.trim() ? text : BLOG_SHELL, m = t.match(/<section\b[^>]*class\s*=\s*["']posts["'][^>]*>/i);
  if (!m) return block + '\n\n' + t;
  const at = m.index + m[0].length; return t.slice(0, at) + '\n' + block + '\n' + t.slice(at);
}
async function loadPosts(){
  let text = ''; state.postsMissing = false;
  try { text = (await loadText('blog')).text; } catch { state.postsMissing = true; }
  setPosts(text);
}
function setPosts(text){ state.posts = parsePosts(text || ''); if (state.view === 'blog') renderBlog(); if (state.shelfPaint) state.shelfPaint(); }
const postWhen = d => { const x = new Date(d); return d && !isNaN(x) ? x.toLocaleDateString('en-US', { month:'short', day:'numeric', year:'numeric' }) : 'No date'; };
function renderBlog(){
  const q = normKey($('#blog-search').value), cat = $('#blog-cat').value, cats = [...new Set([...BLOG_CATS, ...state.posts.map(p => p.category).filter(Boolean)])];
  $('#blog-cat').innerHTML = `<option value="">All categories</option>${cats.map(c => `<option ${c === cat ? 'selected' : ''}>${esc(c)}</option>`).join('')}`;
  $('#blog-note').hidden = !state.postsMissing; $('#import-30').hidden = state.posts.some(p => p.id === POST30.id);
  const list = state.posts.filter(p => (!cat || p.category === cat) && (!q || normKey([p.title, p.subtitle, p.author, p.category, p.tags.join(' '), p.md].join(' ')).includes(q)));
  $('#blog-count').textContent = state.posts.length ? `Showing ${list.length} of ${state.posts.length} post${state.posts.length === 1 ? '' : 's'}` : '';
  $('#blog-grid').innerHTML = list.length ? list.map((p, i) => `<article class="model-card post-card" style="animation-delay:${Math.min(i, 12) * 30}ms" data-testid="post-card">
    <div class="mc-img" style="${isUrl(p.hero) ? `background-image:url(&quot;${esc(p.hero)}&quot;)` : ''}">${isUrl(p.hero) ? '' : icon('newspaper')}<span class="mc-av">${esc(p.category || 'Blog')}</span>${hasDraft(POST_DRAFT + p.id) ? `<span class="mc-draft" data-testid="post-draft-badge">${icon('pencil-line')}Draft</span>` : ''}
      <div class="a-acts"><button class="icon-btn" data-pact="copy" data-id="${esc(p.id)}" title="Copy code" data-testid="post-copy-btn">${icon('copy')}</button><button class="icon-btn" data-pact="edit" data-id="${esc(p.id)}" title="Edit" data-testid="post-edit-btn">${icon('pencil')}</button><button class="icon-btn danger" data-pact="delete" data-id="${esc(p.id)}" title="Delete" data-testid="post-delete-btn">${icon('trash-2')}</button></div></div>
    <div class="mc-inf"><h3 data-testid="post-card-title">${esc(p.title)}</h3><p>${esc(p.subtitle || '')}</p><p class="pc-meta">${postWhen(p.date)} · ${readMins(p.md)} min read${p.tags.length ? ' · ' + p.tags.map(t => '#' + esc(t)).join(' ') : ''}</p></div></article>`).join('')
    : `<div class="empty" data-testid="blog-empty">${icon('newspaper')}<b>${state.posts.length ? 'No matches' : 'No posts yet'}</b><span>${state.posts.length ? 'Try another search.' : 'Write the first post, or bring in “Treesh 3.0”.'}</span></div>`;
  icons();
}
async function copyText(text, msg){ try { await navigator.clipboard.writeText(text); } catch { const t = document.createElement('textarea'); t.value = text; document.body.appendChild(t); t.select(); document.execCommand('copy'); t.remove(); } toast(msg, 'ok'); }
async function deletePost(p){
  if (!requireGitHub()) return;
  const live = cfg.mode === 'live';
  if (!(await confirmModal({ title:`Delete “${p.title}”?`, ico:'trash-2', tone:'danger', testid:'post-delete-confirm-modal', body:`<p>The post comes off treesh.app/blog.</p><p>${live ? 'This goes <b>live immediately</b>.' : 'A <b>pull request</b> will be opened for review.'}</p>`, ok: live ? 'Delete now' : 'Open removal PR', okKind:'btn-danger', okIcon:'trash-2' }))) return;
  try { const r = await commitFile({ path: cfg.blogPath, message:`Remove blog post: ${p.title}`, branchKey:`post-delete-${slug(p.title).slice(0, 40)}`, body:`Removes “${p.title}” from \`${cfg.blogPath}\`.\n\n_Submitted with Treesh M.A.D._`, apply: t => replaceRaw(t, p.raw, null) }); done(r, 'post-delete', p.title); }
  catch (e){ failModal(e); }
}
const P_FIELDS = ['title', 'subtitle', 'author', 'category', 'date', 'tags', 'hero', 'md'];
function openPostDrawer(ed, seed){
  const root = $('#drawer-root');
  root.innerHTML = ''; root.appendChild($('#tpl-post').content.cloneNode(true));
  const f = k => $('#p-' + k), dKey = POST_DRAFT + (ed ? ed.id : 'new'), src = seed || ed;
  $('#p-head').textContent = ed ? 'Edit post' : 'New post';
  $('#p-cats').innerHTML = BLOG_CATS.map(c => `<option value="${esc(c)}">`).join('');
  const fill = o => { P_FIELDS.forEach(k => { f(k).value = k === 'tags' ? (o.tags || []).join(', ') : k === 'date' ? isoToLocal(o.date) : (o[k] || ''); }); };
  if (src) fill(src); else { f('author').value = 'Treesh'; f('category').value = "What's New"; f('date').value = isoToLocal(new Date().toISOString()); }
  const read = () => ({ title: f('title').value.trim(), subtitle: f('subtitle').value.trim(), author: f('author').value.trim(), category: f('category').value.trim(), date: localToIso(f('date').value), tags: f('tags').value.split(',').map(x => x.trim().replace(/^#/, '')).filter(Boolean), hero: f('hero').value.trim(), md: f('md').value });
  const raw = () => Object.fromEntries(P_FIELDS.map(k => [k, f(k).value]));
  const base = JSON.stringify(raw());
  const dr = safeJSON(localStorage.getItem(dKey));
  if (dr.savedAt){ P_FIELDS.forEach(k => { if (k in dr) f(k).value = dr[k]; }); setTimeout(() => toast(`Restored your ${ed ? 'unsaved edits' : 'draft'} from ${when(dr.savedAt)}.`, 'info', 4000), 50); }
  else if (seed) setTimeout(() => toast('Imported. Review it, then publish.', 'info'), 50);
  let closed = false;
  const postId = () => ed ? ed.id : (() => { let id = slug(f('title').value).slice(0, 60) || 'post', n = 2, b = id; while (state.posts.some(p => p.id === id)) id = `${b}-${n++}`; return id; })();
  const paintM = () => { const d = safeJSON(localStorage.getItem(dKey)); $('#p-draft').hidden = !d.savedAt; if (d.savedAt) $('#p-draft-text').textContent = `Draft autosaved · ${when(d.savedAt)}`; paintDraftCount(); };
  const writeP = () => { if (closed) return; const s = raw(); storeDraft(dKey, s, JSON.stringify(s) === base); paintM(); };
  const saveP = debounce(writeP, 400);
  const code = () => buildPostBlock({ ...read(), id: postId() });
  const preview = debounce(() => { if (closed) return; const p = read(), words = (p.md.match(/\S+/g) || []).length; $('#p-frame').srcdoc = postPreviewDoc(p); $('#p-stats').textContent = `${words} words · ${readMins(p.md)} min read · ${(p.md.match(/^##\s/gm) || []).length} sections`; $('#p-id').textContent = postId(); if ($('#p-code-panel').classList.contains('open')) $('#p-code').textContent = code(); }, 250);
  const close = (keep = true) => { if (closed) return; if (keep) writeP(); closed = true; window.removeEventListener('beforeunload', writeP); root.innerHTML = ''; document.removeEventListener('keydown', onKey); if (state.view === 'blog') renderBlog(); if (keep && hasDraft(dKey)) toast('Draft kept. Pick up where you left off any time.', 'info'); };
  const onKey = e => { if (e.key === 'Escape' && !$('.modal-wrap')) close(); };
  document.addEventListener('keydown', onKey); window.addEventListener('beforeunload', writeP);
  $$('[data-close]', root).forEach(b => b.addEventListener('click', () => close()));
  const ta = f('md'), upload = cb => { if (!cloudReady()) return toast('Sign in to M.A.D. to upload images to ImageKit, or use “Image by link”.', 'info'); const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*'; i.onchange = async () => { const file = i.files[0]; if (!file) return; toast('Uploading image…', 'info'); try { cb(await cloudUpload(file, 'image', () => {})); toast('Image uploaded.', 'ok'); } catch (e){ toast(e.message, 'bad'); } }; i.click(); };
  $('#p-bar').innerHTML = toolbar(MD_TOOLS, 'post'); icons();
  $('#p-bar').addEventListener('click', e => { const b = e.target.closest('[data-tool]'); if (b) mdTool(ta, b.dataset.tool, upload); });
  ta.addEventListener('keydown', e => mdKeys(e, ta, k => mdTool(ta, k, upload)));
  $('#p-hero-up').addEventListener('click', () => upload(url => { f('hero').value = url; preview(); saveP(); }));
  root.addEventListener('input', () => { preview(); saveP(); });
  $$('#p-view button').forEach(b => b.addEventListener('click', () => { $('#p-view').dataset.v = b.dataset.v; $$('#p-view button').forEach(x => x.classList.toggle('on', x === b)); $('#p-split').dataset.v = b.dataset.v; }));
  $('#p-code-panel .panel-head').addEventListener('click', () => { $('#p-code-panel').classList.toggle('open'); $('#p-code').textContent = code(); });
  const copy = () => copyText(code(), 'Post code copied.');
  $('#p-copy').addEventListener('click', copy); $('#p-copy2').addEventListener('click', e => { e.stopPropagation(); copy(); });
  $('#p-draft-discard').addEventListener('click', () => { localStorage.removeItem(dKey); close(false); openPostDrawer(ed); toast('Draft discarded.', 'info'); });
  $('#p-save-label').textContent = ed ? 'Save changes' : 'Publish post';
  $('#p-save').addEventListener('click', async () => {
    const p = read();
    if (!p.title || !p.md.trim()){ toast(!p.title ? 'Give the post a title.' : 'Write something first.', 'bad'); return (!p.title ? f('title') : ta).focus(); }
    if (!requireGitHub()) return;
    const post = { ...p, id: postId() }, block = buildPostBlock(post), btn = $('#p-save'); btn.disabled = true;
    try {
      const r = await commitFile({ path: cfg.blogPath, create: true, message: `${ed ? 'Update' : 'New'} blog post: ${post.title}`, branchKey: `post-${slug(post.title).slice(0, 40)}`, body: `${ed ? 'Updates' : 'Adds'} “${post.title}” in \`${cfg.blogPath}\` (treesh.app/blog?post=${post.id}).\n\n_Submitted with Treesh M.A.D._`, apply: t => ed ? replaceRaw(t, ed.raw, block) : insertPost(t, block) }, m => { $('#p-save-label').textContent = m; });
      localStorage.removeItem(dKey); close(false); done(r, ed ? 'post-edit' : 'post', post.title);
    } catch (e){ failModal(e); if ($('#p-save')){ btn.disabled = false; $('#p-save-label').textContent = ed ? 'Save changes' : 'Publish post'; } }
  });
  preview(); paintM(); setTimeout(() => f('title').focus(), 300);
}
function wireBlog(){
  $('#new-post').addEventListener('click', () => openPostDrawer());
  $('#import-30').addEventListener('click', () => openPostDrawer(null, POST30));
  $('#blog-search').addEventListener('input', renderBlog); $('#blog-cat').addEventListener('change', renderBlog);
  $('#blog-grid').addEventListener('click', e => { const b = e.target.closest('[data-pact]'); if (!b) return; const p = state.posts.find(x => x.id === b.dataset.id); if (!p) return; ({ copy: () => copyText(p.raw, 'Post code copied.'), edit: () => openPostDrawer(p), delete: () => deletePost(p) })[b.dataset.pact](); });
}

/* ---------- lyrics markup bar ---------- */
function paintLyrBar(){
  const ta = $('#lyr-text'); if (!ta || $('#lyr-bar')) return;
  ta.insertAdjacentHTML('beforebegin', `<div id="lyr-bar">${toolbar(LYR_TOOLS, 'lyrics')}</div>`);
  ta.insertAdjacentHTML('afterend', '<div class="md-stats" id="lyr-stats" data-testid="lyrics-stats"></div>');
  const stat = () => { if ($('#lyr-stats')) $('#lyr-stats').textContent = lyrStats(ta.value); };
  $('#lyr-bar').addEventListener('click', e => { const b = e.target.closest('[data-tool]'); if (b) lyrTool(ta, b.dataset.tool); stat(); });
  ta.addEventListener('input', stat); stat(); icons();
}

/* ---------- global search ---------- */
function searchAll(q){
  const k = normKey(q); if (!k) return [];
  const hit = (...xs) => normKey(xs.join(' ')).includes(k), out = [];
  const add = (group, ic, items) => items.slice(0, 6).forEach(x => out.push({ group, ic, ...x }));
  add('Songs', 'disc-3', state.catalog.songs.filter(s => hit(s.title, s.artist, s.h3, s.genre, s.album)).map(s => ({ t: s.title, sub: s.artist, img: s.cover, go: () => { switchView('catalog'); $('#cat-search').value = s.title; renderCatalog(); } })));
  add('Artists', 'users-round', state.roster.filter(a => hit(...Object.values(a))).map(a => ({ t: a.name, sub: a.role || '#' + a.id, go: () => { switchView('artists'); openArtistDrawer(a); } })));
  add('Models', 'camera', state.models.filter(m => hit(m.name, m.location, m.board, m.categories, m.agency)).map(m => ({ t: m.name, sub: [m.board, m.location].filter(Boolean).join(' · '), img: m.headshot, go: () => { switchView('models'); openModelDrawer(m); } })));
  add('Lyrics', 'mic-vocal', state.catalog.songs.filter(s => hit(s.title, s.artist)).map(s => ({ t: s.title, sub: 'Open in lyrics editor', go: () => { startEdit(s); setTimeout(() => { edTool('lyrics'); openStudio(); }, 400); } })));
  add('Projects', 'disc-album', albums().filter(al => hit(al.name, ...al.songs.map(x => x.title + ' ' + x.artist))).map(al => ({ t: al.name || al.key, sub: 'Project page', go: () => { switchView('projects'); openProject(al.key); } })));
  add('Blog posts', 'newspaper', state.posts.filter(p => hit(p.title, p.subtitle, p.tags.join(' '), p.category, p.md)).map(p => ({ t: p.title, sub: postWhen(p.date), img: p.hero, go: () => { switchView('blog'); openPostDrawer(p); } })));
  add('Drafts', 'notebook-pen', listDrafts().filter(x => hit(x.title, x.sub, DTYPES[x.type][0])).map(x => ({ t: x.title || 'Untitled', sub: DTYPES[x.type][0], go: () => resumeDraft(x, () => {}) })));
  return out;
}
function openSearch(){
  if ($('#gs-wrap')) return;
  const wrap = document.createElement('div'); wrap.className = 'modal-wrap gs-wrap'; wrap.id = 'gs-wrap';
  wrap.innerHTML = `<div class="modal gs" data-testid="global-search-modal"><label class="search"><i data-lucide="search"></i><input class="input" id="gs-q" placeholder="Search songs, artists, models, lyrics, projects, posts, drafts…" autocomplete="off" data-testid="global-search-input"></label><div class="gs-list soft-scroll" id="gs-list" data-testid="global-search-results"></div><p class="hint gs-foot"><span class="kbd">↑</span><span class="kbd">↓</span> move · <span class="kbd">Enter</span> open · <span class="kbd">Esc</span> close</p></div>`;
  $('#modal-root').appendChild(wrap); icons();
  let res = [], cur = 0;
  const close = () => { wrap.remove(); document.removeEventListener('keydown', onKey, true); };
  const pick = i => { const r = res[i]; if (!r) return; close(); r.go(); };
  const paint = () => {
    const q = $('#gs-q').value; res = searchAll(q); cur = Math.min(cur, Math.max(0, res.length - 1));
    let g = '';
    $('#gs-list').innerHTML = !q.trim() ? '<p class="hint" style="padding:14px">Type to search everything in M.A.D.</p>' : res.length ? res.map((r, i) => `${r.group !== g ? `<div class="gs-g">${(g = r.group, esc(r.group))}</div>` : ''}<button class="gs-item ${i === cur ? 'on' : ''}" data-i="${i}" data-testid="global-search-result"><span class="gs-ic">${isUrl(r.img) ? `<img src="${esc(r.img)}" alt="">` : icon(r.ic)}</span><span class="gs-t"><b>${esc(r.t)}</b><small>${esc(r.sub || '')}</small></span></button>`).join('') : '<p class="hint" style="padding:14px" data-testid="global-search-empty">No matches.</p>';
    icons(); const on = $('.gs-item.on', wrap); if (on) on.scrollIntoView({ block:'nearest' });
  };
  const onKey = e => {
    if (e.key === 'Escape'){ e.preventDefault(); e.stopPropagation(); return close(); }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp'){ e.preventDefault(); cur = (cur + (e.key === 'ArrowDown' ? 1 : -1) + res.length) % Math.max(1, res.length); paint(); }
    if (e.key === 'Enter'){ e.preventDefault(); pick(cur); }
  };
  document.addEventListener('keydown', onKey, true);
  wrap.addEventListener('click', e => { if (e.target === wrap) return close(); const b = e.target.closest('.gs-item'); if (b) pick(+b.dataset.i); });
  $('#gs-q').addEventListener('input', () => { cur = 0; paint(); });
  paint(); setTimeout(() => $('#gs-q').focus(), 30);
}

/* ---------- profile preview (phone / desktop) ---------- */
const POS_KW = { left:0, top:0, center:50, right:100, bottom:100 };
/* Same math as treesh.app's bnPosPct: legacy px offsets become a clamped % so the photo always fills the banner. */
function pctPos(v, iw, ih, cw, ch){
  const t = String(v || 'center').trim().toLowerCase().split(/\s+/).slice(0, 2), out = [50, 50], taken = [false, false];
  const s = iw && ih && cw && ch ? Math.max(cw / iw, ch / ih) : 0, over = [iw * s - cw, ih * s - ch], side = k => k === 'top' || k === 'bottom' ? 1 : k === 'left' || k === 'right' ? 0 : -1;
  const val = (k, ax) => { let n = 50; if (k in POS_KW) n = POS_KW[k]; else if (/%$/.test(k)) n = parseFloat(k); else if (/px$/.test(k)) n = over[ax] > 0.5 ? -parseFloat(k) / over[ax] * 100 : 50; return Math.max(0, Math.min(100, isNaN(n) ? 50 : n)); };
  t.forEach(k => { const ax = side(k); if (ax >= 0){ out[ax] = val(k, ax); taken[ax] = true; } });
  t.forEach(k => { if (side(k) >= 0) return; const ax = taken[0] ? 1 : 0; if (taken[ax]) return; out[ax] = val(k, ax); taken[ax] = true; });
  return out.map(n => Math.round(n * 10) / 10);
}
const imgDims = {};
// treesh.app banner sizes used to turn old pixel offsets into percentages (what the preview shows is exactly what gets saved)
const HERO_BOX = { mobile:[356, 405], desktop:[1100, 450] };
const hasPx = v => /-?\d+(\.\d+)?px/i.test(v || '');
const imgSize = url => new Promise(res => { if (!url) return res(null); if (imgDims[url]) return res(imgDims[url]); const im = new Image(); im.onload = () => { imgDims[url] = [im.naturalWidth, im.naturalHeight]; res(imgDims[url]); }; im.onerror = () => res(null); im.src = url; });
async function pctString(v, url, dev){
  if (!hasPx(v)) return v;
  const d = await imgSize(url) || [], [x, y] = pctPos(v, d[0], d[1], ...HERO_BOX[dev]);
  return `${x}% ${y}%`;
}
function natSize(url, cb){
  if (!url) return null; if (imgDims[url]) return imgDims[url];
  if (!(url in imgDims)){ imgDims[url] = null; const im = new Image(); im.onload = () => { imgDims[url] = [im.naturalWidth, im.naturalHeight]; cb(); }; im.src = url; }
  return null;
}
function posChips(input, testid){
  if (!input || input.dataset.chips) return; input.dataset.chips = '1';
  input.insertAdjacentHTML('afterend', `<div class="suggest" style="margin-top:8px">${[['top', 'center top'], ['center', 'center center'], ['bottom', 'center bottom'], ['left', 'left center'], ['right', 'right center']].map(([l, v]) => `<button type="button" class="sug" data-pos="${v}" data-testid="${testid}-${l}">${l}</button>`).join('')}</div>`);
  input.nextElementSibling.addEventListener('click', e => { const b = e.target.closest('[data-pos]'); if (!b) return; input.value = b.dataset.pos; input.dispatchEvent(new Event('input', { bubbles:true })); });
}
let bannerFixCheck;
const siteBannerFix = () => bannerFixCheck || (bannerFixCheck = location.hostname.endsWith('treesh.app') ? fetch('/', { cache:'no-store' }).then(r => r.text()).then(t => /bnPosFit/.test(t)).catch(() => true) : Promise.resolve(true));
function mountProfilePreview(host, get, inputs){
  let dev = 'mobile';
  host.innerHTML = `<div class="pp" data-testid="profile-preview"><div class="pp-bar"><div class="view-seg"><button type="button" data-dev="mobile" class="on" data-testid="profile-preview-mobile-btn">${icon('smartphone')} Phone</button><button type="button" data-dev="desktop" data-testid="profile-preview-desktop-btn">${icon('monitor')} Desktop</button></div><span class="pp-pos" data-testid="profile-preview-position"></span></div>
    <div class="pp-stage mobile" data-testid="profile-preview-stage"><div class="pp-screen"><section class="pp-hero" data-testid="profile-preview-banner" title="Drag to reposition the banner"><span class="pp-shade"></span><div class="pp-inner"><div class="pp-av"><span class="pp-ring"></span><span class="pp-img"></span></div><div style="min-width:0"><p class="pp-kick"></p><h1 class="pp-name" data-testid="profile-preview-name"></h1><p class="pp-loc"></p><div class="pp-stats"></div><div class="pp-acts"><span class="pp-btn primary">Play</span><span class="pp-btn">Shuffle</span></div></div></div></section><div class="pp-below"><h2>About</h2><p class="pp-bio"></p></div></div></div>
    <p class="hint" style="margin-top:8px">Drag the banner to set the ${'<b id="pp-dev-lbl">phone</b>'} position, or use the quick buttons below.</p>
    <p class="hint warn pp-warn" hidden style="margin-top:6px" data-testid="profile-preview-site-warning">${icon('triangle-alert')} treesh.app’s index.html is missing the banner fix, so the site uses the Desktop position on phones too. Re-add the fix to index.html to get separate phone positions.</p></div>`;
  siteBannerFix().then(ok => { const w = $('.pp-warn', host); if (w) w.hidden = ok; });
  const stage = $('.pp-stage', host), scr = $('.pp-screen', host), hero = $('.pp-hero', host), input = () => inputs[dev]();
  const fit = () => { const W = dev === 'mobile' ? 390 : 1200, w = stage.clientWidth || W, k = Math.min(1, w / W); scr.style.width = W + 'px'; scr.style.transform = `scale(${k})`; stage.style.height = scr.offsetHeight * k + 'px'; return k; };
  const update = () => {
    if (!host.isConnected) return;
    const d = get(), pos = (dev === 'mobile' ? d.posM || d.posD : d.posD) || 'center center', ok = isUrl(d.bg) || /^blob:/.test(d.bg || '');
    fit();
    const [iw, ih] = (ok && natSize(d.bg, update)) || [];
    fitted = pctPos(pos, iw, ih, ...HERO_BOX[dev]);
    hero.style.backgroundImage = ok ? `url("${d.bg}")` : ''; hero.style.backgroundPosition = `${fitted[0]}% ${fitted[1]}%`;
    $('.pp-img', host).style.backgroundImage = d.photo ? `url("${d.photo}")` : '';
    $('.pp-kick', host).textContent = d.kick || ''; $('.pp-name', host).textContent = d.name || 'Name';
    $('.pp-loc', host).textContent = d.loc || ''; $('.pp-bio', host).textContent = d.bio || 'Bio shows here.';
    $('.pp-stats', host).innerHTML = (d.stats || []).filter(x => x[0] !== '' && x[0] != null).map(([n, l]) => `<span><b>${esc(n)}</b>${esc(l)}</span>`).join('');
    $('.pp-pos', host).textContent = `${dev === 'mobile' ? 'Phone' : 'Desktop'}: ${/px/.test(pos) ? `${pos} → shows as ${fitted[0]}% ${fitted[1]}%` : pos}`;
    fit();
  };
  let fitted = [50, 50];
  $$('[data-dev]', host).forEach(b => b.addEventListener('click', () => { dev = b.dataset.dev; $$('[data-dev]', host).forEach(x => x.classList.toggle('on', x === b)); stage.className = 'pp-stage ' + dev; $('#pp-dev-lbl', host).textContent = dev === 'mobile' ? 'phone' : 'desktop'; update(); }));
  let drag = null;
  hero.addEventListener('pointerdown', e => { const [x, y] = fitted; drag = { x, y, sx: e.clientX, sy: e.clientY, k: fit() }; hero.setPointerCapture(e.pointerId); });
  hero.addEventListener('pointermove', e => {
    if (!drag) return;
    const r = hero.getBoundingClientRect(), cl = v => Math.max(0, Math.min(100, Math.round(v)));
    const nx = cl(drag.x - (e.clientX - drag.sx) / r.width * 150), ny = cl(drag.y - (e.clientY - drag.sy) / r.height * 150), el = input();
    if (!el) return; el.value = `${nx}% ${ny}%`; el.dispatchEvent(new Event('input', { bubbles:true }));
  });
  const end = () => { drag = null; }; hero.addEventListener('pointerup', end); hero.addEventListener('pointercancel', end);
  window.addEventListener('resize', update);
  if (window.ResizeObserver) new ResizeObserver(() => { if (host.isConnected) fit(); }).observe(scr);
  icons(); update();
  return update;
}

/* ---------- pull request tracker ---------- */
const PR_ST = { open:['Open','git-pull-request'], merged:['Merged','git-merge'], closed:['Closed','git-pull-request-closed'] };
const prState = p => p.merged_at ? 'merged' : p.state === 'closed' ? 'closed' : 'open';
const prDate = iso => iso ? new Date(iso).toLocaleDateString([], { month:'short', day:'numeric', year:'numeric' }) : '';
function paintPrCount(){
  const fresh = isIcon() ? iconFresh().length : 0, n = state.allPrs.filter(p => prState(p) === 'open').length + fresh, c = $('#prs-count');
  c.hidden = !n; c.textContent = n; c.classList.toggle('fresh', fresh > 0);
}
const PR_ICON = { open:'In review', merged:'Approved', closed:'Not approved' };
const rejectNote = p => ((p.body || '').match(/\*\*Not approved:\*\* ([\s\S]*?)\n<!-- mad-reject -->/) || [])[1] || '';
const prRow = p => {
  if (isIcon()){
    const st = prState(p), note = st === 'closed' && rejectNote(p), when = st === 'merged' ? `Approved ${prDate(p.merged_at)}` : st === 'closed' ? `Reviewed ${prDate(p.closed_at)}` : `Sent ${prDate(p.created_at)}`;
    return `<div class="pr-row" data-testid="pr-row-${p.number}"><span class="pr-st ${st}" data-testid="pr-row-status">${icon(PR_ST[st][1])}${PR_ICON[st]}</span><span class="pr-tx"><b data-testid="pr-row-title">${esc(p.title.replace(/^[^:]+:\s*/, ''))}</b><small><span class="n">#${p.number}</span> · ${when}</small>${prRelease(p) ? dropBadge(prRelease(p), 'pr-row-release') : ''}${note ? `<span class="pr-note" data-testid="pr-row-reject-note">${icon('message-square-warning')}${esc(note)}</span>` : ''}</span>${state.prFresh && state.prFresh.has(p.number) ? '<span class="pr-new" data-testid="pr-row-new">New</span>' : ''}</div>`;
  }
  const st = prState(p), [lbl, ic] = PR_ST[st], when = st === 'merged' ? `Merged ${prDate(p.merged_at)}` : st === 'closed' ? `Closed ${prDate(p.closed_at)}` : `Opened ${prDate(p.created_at)}`;
  return `<a class="pr-row" href="${esc(p.html_url)}" target="_blank" rel="noopener" data-testid="pr-row-${p.number}">
    <span class="pr-st ${st}" data-testid="pr-row-status">${icon(ic)}${lbl}</span>
    <span class="pr-tx"><b data-testid="pr-row-title">${esc(p.title)}</b><small><span class="n">#${p.number}</span> · ${when}${st !== 'open' ? ` · opened ${prDate(p.created_at)}` : ''}</small></span>${icon('arrow-up-right')}</a>`;
};
function openPrPanel(){
  const root = $('#drawer-root');
  root.innerHTML = ''; root.appendChild($('#tpl-prs').content.cloneNode(true));
  let filter = 'all';
  const close = () => { state.prPaint = null; state.prFresh = null; root.innerHTML = ''; document.removeEventListener('keydown', onKey); };
  const onKey = e => { if (e.key === 'Escape' && !$('.modal-wrap')) close(); };
  document.addEventListener('keydown', onKey);
  $$('[data-close]', root).forEach(b => b.addEventListener('click', close));
  state.prFresh = new Set();
  if (isIcon()){ $('.drawer-head h2', root).textContent = 'My changes'; $('.dr-note', root).innerHTML = `${icon('info')}Everything you sent to Treesh admin, and what they decided.`; }
  const paint = () => {
    if (!$('#pr-rows')) return;
    if (isIcon() && state.prFresh){ iconFresh().forEach(p => state.prFresh.add(p.number)); iconMarkSeen(); paintPrCount(); }
    const all = state.allPrs, n = k => k === 'all' ? all.length : all.filter(p => prState(p) === k).length;
    $('#pr-filters').innerHTML = ['all', 'open', 'merged', 'closed'].map(k => `<button class="sug ${filter === k ? 'on' : ''}" data-f="${k}" data-testid="prs-filter-${k}">${k === 'all' ? 'All' : isIcon() ? PR_ICON[k] : PR_ST[k][0]}<b>${n(k)}</b></button>`).join('');
    const pq = normKey($('#pr-search').value), list = (filter === 'all' ? all : all.filter(p => prState(p) === filter)).filter(p => !pq || normKey(`${p.title} ${p.number} ${p.head && p.head.ref}`).includes(pq));
    $('#pr-rows').innerHTML = !signedIn()
      ? `<div class="empty" data-testid="prs-signed-out">${icon('shield-check')}<b>Sign in to see pull requests</b><span>PR status comes from GitHub through the secure M.A.D. server.</span><button class="btn btn-sm" id="pr-signin" data-testid="prs-signin-btn">Open settings</button></div>`
      : state.prsLoading && !all.length ? `<div class="empty" data-testid="prs-loading"><span class="eq"><span></span><span></span><span></span><span></span></span><b>Loading pull requests…</b></div>`
      : list.length ? list.map(prRow).join('') : `<div class="empty" data-testid="prs-empty">${icon('git-pull-request')}<b>${all.length ? 'Nothing here' : 'No pull requests yet'}</b><span>${all.length ? 'Try another filter.' : 'Uploads in Review mode open a pull request here.'}</span></div>`;
    icons();
    const si = $('#pr-signin'); if (si) si.addEventListener('click', () => { close(); openSettings(); });
  };
  state.prPaint = paint;
  $('#pr-search').addEventListener('input', paint);
  $('#pr-filters').addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (b){ filter = b.dataset.f; paint(); } });
  $('#pr-refresh').addEventListener('click', async () => { const b = $('#pr-refresh svg'); if (b) b.classList.add('spin'); await loadPRs(); if ($('#pr-refresh svg')) $('#pr-refresh svg').classList.remove('spin'); toast('Pull requests refreshed.', 'info'); });
  paint(); if (signedIn()) loadPRs();
}

/* ---------- icon review (admin) ---------- */
async function loadIconAdmin(){
  if (!isAdmin()) return;
  await loadApplications();
  try { const d = await authReq('GET', null, '/icon-admin'); state.iconAdmin = { requests: d.requests || [], approved: d.approved || [] }; } catch {}
  paintReviewCount(); if (state.reviewPaint) state.reviewPaint(); rvCheckNew();
}
function paintReviewCount(){
  const n = state.iconPrs.filter(p => prState(p) === 'open').length + state.iconAdmin.requests.length + appsPending().length, c = $('#review-count'); homePaint();
  c.hidden = !n; c.textContent = n;
}
const rvWho = p => { const id = String(p.head && p.head.ref || '').split('/')[1] || '', a = state.roster.find(x => x.id === id); return { id, name: a ? a.name : `Icon #${id}`, img: a ? a.image : '' }; };
function rvBlocks(text){
  const out = [], re = /<!--[\s\S]*?-->|<(article|div|ul)\b((?:[^>"']|"[^"]*"|'[^']*')*)>/gi; let m;
  while ((m = re.exec(text))){
    if (!m[1]) continue;
    const cm = m[2].match(/\bclass\s*=\s*(?:"([^"]*)"|'([^']*)')/i), cls = cm ? (cm[1] ?? cm[2]) : '';
    const kind = (cls.split(/\s+/).find(c => /^(artist|song|lyric|model)$/i.test(c)) || '').toLowerCase();
    if (!kind) continue;
    const tok = new RegExp(`<${m[1]}\\b|<\\/${m[1]}\\s*>`, 'gi'); tok.lastIndex = re.lastIndex; let depth = 1, t;
    while (depth && (t = tok.exec(text))) depth += t[0][1] === '/' ? -1 : 1;
    if (depth) break;
    const raw = text.slice(m.index, tok.lastIndex), a = rawAttrs(raw);
    out.push({ raw, kind, a, key: kind + '|' + (kind === 'artist' ? a['data-artist-id'] : kind === 'model' ? a['data-model-id'] : normKey(a['data-track'])) });
    re.lastIndex = tok.lastIndex;
  }
  return out;
}
const RV_KIND = { artist:'Profile', song:'Song', lyric:'Lyrics', model:'Model' };
const RV_LBL = { 'data-name':'Name', 'data-bio':'Bio', 'data-bg':'Banner', photo:'Photo', role:'Role', 'data-location':'City', 'data-state':'Home state', 'data-birthday':'Birthday', 'data-bg-pos':'Banner position', 'data-bg-pos-mobile':'Phone banner position', 'data-cashapp':'Cash App', 'data-track':'Title', 'data-artist':'Artist', 'data-artist-id':'Linked Icons', 'data-genre':'Genre', 'data-mood':'Mood', 'data-creation-date':'Released', 'data-written-by':'Written by', 'data-producer':'Producer', 'data-mixer':'Mixed by', 'data-videographer':'Videographer', 'data-coverart':'Cover', 'data-mp3':'Audio', 'data-video':'YouTube video', 'data-label':'Label', 'data-release':'Release time', 'data-album':'Album', 'data-explicit':'Explicit', 'data-exclusive':'Exclusive', 'data-treeshchoice':'Treesh Choice', h3:'Display artist' };
const RV_SKIP = new Set(['class', 'data-artist-sort', 'data-model-sort']);
function rvFields(b){
  const o = {}, t = document.createElement('template'); t.innerHTML = b.raw; const el = t.content.firstElementChild;
  Object.entries(b.a).forEach(([k, v]) => { if (!RV_SKIP.has(k)) o[k] = v; });
  if (el && b.kind === 'artist'){ const im = el.querySelector('img.artist__image') || el.querySelector('img'); if (im) o.photo = im.getAttribute('src') || ''; const r = el.querySelector('p.capital'); if (r) o.role = r.textContent.trim(); }
  if (el && b.kind === 'song'){ const h = el.querySelector('h3'); if (h) o.h3 = h.textContent.trim(); }
  const lines = b.kind === 'lyric' && el ? [...el.querySelectorAll('p')].filter(p => !p.closest('.metadata')).map(p => (p.getAttribute('data-minutes') ? `[${p.getAttribute('data-minutes')}] ` : '') + p.textContent.replace(/\s+/g, ' ').trim()).filter(Boolean) : null;
  return { o, lines };
}
function rvVal(k, v){
  if (v === undefined) return '<i class="rv-none">—</i>';
  if (v === '') return /(explicit|exclusive|treeshchoice)$/.test(k) ? 'On' : '<i class="rv-none">empty</i>';
  if (/^(data-bg|photo|data-coverart|data-headshot)$/.test(k) && isUrl(v)) return `<img src="${esc(v)}" alt="" loading="lazy">${esc(v)}`;
  return esc(v);
}
function lineDiff(a, b){
  const n = a.length, m = b.length, d = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1)), out = [];
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) d[i][j] = a[i] === b[j] ? d[i + 1][j + 1] + 1 : Math.max(d[i + 1][j], d[i][j + 1]);
  let i = 0, j = 0;
  while (i < n && j < m){ if (a[i] === b[j]){ out.push([' ', a[i++]]); j++; } else if (d[i + 1][j] >= d[i][j + 1]) out.push(['-', a[i++]]); else out.push(['+', b[j++]]); }
  while (i < n) out.push(['-', a[i++]]); while (j < m) out.push(['+', b[j++]]);
  return out;
}
function rvLines(a, b){
  const df = lineDiff(a, b), keep = df.map((x, i) => x[0] !== ' ' || [-1, 1].some(o => df[i + o] && df[i + o][0] !== ' '));
  let html = '', skip = 0;
  df.forEach((x, i) => { if (!keep[i]){ skip++; return; } if (skip){ html += `<div class="s">${skip} unchanged line${skip === 1 ? '' : 's'}</div>`; skip = 0; } html += `<div class="${x[0] === '+' ? 'a' : x[0] === '-' ? 'd' : ''}">${x[0]} ${esc(x[1])}</div>`; });
  if (skip) html += `<div class="s">${skip} unchanged line${skip === 1 ? '' : 's'}</div>`;
  return `<div class="rv-lines" data-testid="review-lyric-lines">${html || '<div class="s">No line changes</div>'}</div>`;
}
function rvItem(oldB, newB){
  const b = newB || oldB, type = !oldB ? 'add' : !newB ? 'del' : 'edit', name = b.a['data-name'] || b.a['data-track'] || 'Untitled';
  const A = oldB ? rvFields(oldB) : { o:{}, lines:[] }, B = newB ? rvFields(newB) : { o:{}, lines:[] };
  let body = '';
  if (type === 'edit'){
    const keys = [...new Set([...Object.keys(A.o), ...Object.keys(B.o)])].filter(k => A.o[k] !== B.o[k]);
    body = keys.map(k => `<div class="rv-row" data-testid="review-field-change"><span class="k">${esc(RV_LBL[k] || k.replace(/^data-/, '').replace(/-/g, ' '))}</span><div class="v old">${rvVal(k, A.o[k])}</div><div class="v new">${rvVal(k, B.o[k])}</div></div>`).join('');
    if (b.kind === 'lyric' && (A.lines || []).join('\n') !== (B.lines || []).join('\n')) body += rvLines(A.lines || [], B.lines || []);
    if (!body) body = '<div class="rv-row solo"><span class="k">Layout</span><div class="v">Only spacing or markup changed.</div></div>';
  } else if (type === 'add'){
    body = Object.entries(B.o).filter(([k, v]) => v !== '' || /(explicit|exclusive|treeshchoice)$/.test(k)).map(([k, v]) => `<div class="rv-row solo" data-testid="review-field-new"><span class="k">${esc(RV_LBL[k] || k.replace(/^data-/, '').replace(/-/g, ' '))}</span><div class="v new">${rvVal(k, v)}</div></div>`).join('');
    if (b.kind === 'lyric') body += rvLines([], B.lines || []);
  } else body = `<div class="rv-row solo"><span class="k">Removed</span><div class="v old">This ${RV_KIND[b.kind].toLowerCase()} comes off Treesh.</div></div>`;
  return `<div class="rv-item" data-testid="review-item"><div class="rv-ih"><span class="rv-k">${RV_KIND[b.kind]}</span><b data-testid="review-item-name">${esc(name)}</b><span class="rv-badge ${type}" data-testid="review-item-type">${{ add:'New', edit:'Edited', del:'Removed' }[type]}</span></div>${body}</div>`;
}
function rvCompare(a, b){
  const A = rvBlocks(a), B = rvBlocks(b), rawA = new Set(A.map(x => x.raw)), rawB = new Set(B.map(x => x.raw));
  const gone = A.filter(x => !rawB.has(x.raw)), added = B.filter(x => !rawA.has(x.raw)), out = [];
  added.forEach(n => { const i = gone.findIndex(o => o.key === n.key); out.push([i < 0 ? null : gone.splice(i, 1)[0], n]); });
  out.forEach(pair => { if (!pair[0]){ const i = gone.findIndex(o => o.kind === pair[1].kind); if (i >= 0) pair[0] = gone.splice(i, 1)[0]; } });
  gone.forEach(o => out.push([o, null]));
  return out.map(([o, n]) => rvItem(o, n));
}
async function rvDiff(p){
  const files = await gh.req(`/pulls/${p.number}/files`), out = [];
  for (const f of files || []){
    const get = async ref => { try { return (await gh.getFile(f.filename, ref)).text; } catch (e){ if (e.status === 404) return ''; throw e; } };
    const [a, b] = await Promise.all([get((p.base && p.base.sha) || 'main'), get((p.head && p.head.sha) || p.head.ref)]);
    out.push(...rvCompare(a, b));
  }
  return out.length ? out.join('') : '<p class="hint" data-testid="review-no-changes">No profile, song or lyric changes found.</p>';
}
async function rvApprove(p){
  if (!(await confirmModal({ title:`Approve #${p.number}?`, ico:'check-circle-2', testid:'review-approve-modal', body:`<p>${esc(p.title)}</p><p>This merges it into <b>main</b>. It goes live on Treesh after Netlify redeploys.</p>`, ok:'Approve & publish', okIcon:'check' }))) return;
  try {
    await gh.req(`/pulls/${p.number}/merge`, { method:'PUT', body: JSON.stringify({ merge_method:'squash', commit_title:`${p.title} (#${p.number})` }) });
    Object.assign(p, { state:'closed', merged_at: new Date().toISOString(), closed_at: new Date().toISOString() });
    toast(`#${p.number} approved. It’s live after Netlify redeploys.`, 'ok', 5000);
    paintReviewCount(); if (state.reviewPaint) state.reviewPaint(); reloadAll();
  } catch (e){ failModal(e.status === 405 || e.status === 409 ? Object.assign(new Error('GitHub can’t merge this one automatically, usually because the same file changed after it was sent. Reject it with a note asking them to send it again.'), { status: e.status }) : e); }
}
const REASONS_KEY = 'treesh_mad_reject_reasons';
const REASONS_DEFAULT = ['Blurry or low-quality photo', 'Missing credits', 'Wrong cover art', 'Audio quality', 'Spelling or typos', 'Not your content', 'Needs more detail'];
const getReasons = () => { const r = safeJSON(localStorage.getItem(REASONS_KEY)).list; return Array.isArray(r) ? r : REASONS_DEFAULT.slice(); };
const setReasons = l => localStorage.setItem(REASONS_KEY, JSON.stringify({ list: l }));
function wireReasons(){
  const box = $('#rv-reasons'), picked = new Set(); let editing = false;
  const paint = () => {
    const list = getReasons();
    box.innerHTML = `<div class="rv-chips" data-testid="reject-reasons">${list.map((r, i) => `<button type="button" class="sug${picked.has(r) ? ' on' : ''}" data-i="${i}" data-testid="reject-reason-${i}">${esc(r)}${editing ? `<span class="rv-chip-x" data-x="${i}" title="Remove" data-testid="reject-reason-remove-${i}">×</span>` : ''}</button>`).join('') || '<span class="hint">No quick reasons yet.</span>'}</div>
      ${editing ? `<div class="rv-addr"><input class="input sm" id="rv-new-reason" maxlength="60" placeholder="Add a reason…" data-testid="reject-reason-new-input"><button type="button" class="btn btn-sm" id="rv-add-reason" data-testid="reject-reason-add-btn">${icon('plus')}Add</button></div>` : ''}
      <div class="rv-reason-tools"><button type="button" class="lbl-action" id="rv-edit-reasons" data-testid="reject-reasons-edit-btn">${editing ? 'Done' : 'Edit reasons'}</button>${editing ? '<button type="button" class="lbl-action" id="rv-reset-reasons" data-testid="reject-reasons-reset-btn">Reset to defaults</button>' : ''}</div>`;
    icons(); if (editing) $('#rv-new-reason').focus();
  };
  const add = () => { const v = $('#rv-new-reason').value.trim().replace(/\s+/g, ' '); if (!v) return; const l = getReasons(); if (!l.some(x => x.toLowerCase() === v.toLowerCase())) setReasons([...l, v]); paint(); };
  box.addEventListener('click', e => {
    const x = e.target.closest('[data-x]');
    if (x){ e.stopPropagation(); const l = getReasons(); picked.delete(l[+x.dataset.x]); l.splice(+x.dataset.x, 1); setReasons(l); return paint(); }
    const c = e.target.closest('[data-i]'); if (c){ const r = getReasons()[+c.dataset.i]; picked.has(r) ? picked.delete(r) : picked.add(r); return paint(); }
    if (e.target.closest('#rv-edit-reasons')){ editing = !editing; return paint(); }
    if (e.target.closest('#rv-reset-reasons')){ setReasons(REASONS_DEFAULT.slice()); return paint(); }
    if (e.target.closest('#rv-add-reason')) add();
  });
  box.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'rv-new-reason'){ e.preventDefault(); add(); } });
  paint();
  return () => getReasons().filter(r => picked.has(r));
}
function rvReject(p){
  let picked = () => [];
  modal({ title:`Reject #${p.number}?`, ico:'message-square-x', tone:'danger', testid:'review-reject-modal', body:`<p>${esc(p.title)}</p><div class="field"><label>Quick reasons <span class="hint" style="display:inline">· tap to add</span></label><div id="rv-reasons"></div></div><div class="field"><label for="rv-note">Anything else for ${esc(rvWho(p).name)}?</label><textarea class="textarea" id="rv-note" rows="3" maxlength="400" placeholder="e.g. Please use a sharper photo." data-testid="review-reject-note-input"></textarea></div><p class="hint" style="margin-top:8px">They’ll see this in M.A.D. under My changes.</p>`,
    actions:[{ label:'Cancel', testid:'review-reject-cancel-btn' }, { label:'Reject change', kind:'btn-danger', icon:'x', testid:'review-reject-confirm-btn', onClick: async c => {
      const extra = $('#rv-note').value.trim().replace(/\s+/g, ' '), chips = picked(), note = [chips.join(' · '), extra].filter(Boolean).join('. ') || 'No reason given.', body = `${p.body || ''}\n\n---\n**Not approved:** ${note}\n<!-- mad-reject -->`;
      try {
        const np = await gh.req(`/pulls/${p.number}`, { method:'PATCH', body: JSON.stringify({ state:'closed', body }) });
        gh.req(`/issues/${p.number}/comments`, { method:'POST', body: JSON.stringify({ body:`Not approved: ${note}` }) }).catch(() => {});
        Object.assign(p, np && np.number ? np : { state:'closed', closed_at: new Date().toISOString(), body });
        c(); toast(`#${p.number} rejected. ${rvWho(p).name} will see your note.`, 'info', 4000); paintReviewCount(); if (state.reviewPaint) state.reviewPaint();
      } catch (e){ toast(e.message, 'bad'); }
    } }] });
  picked = wireReasons();
}
async function rvAccess(uid, action, artistId){
  try { await authReq('POST', { uid, action, artistId }, '/icon-admin'); toast({ approve:'Access approved. They can sign in now.', decline:'Request declined.', revoke:'Access turned off.' }[action], action === 'approve' ? 'ok' : 'info'); await loadIconAdmin(); }
  catch (e){ toast(e.message, 'bad'); }
}
function openReview(){
  const root = $('#drawer-root');
  root.innerHTML = ''; root.appendChild($('#tpl-review').content.cloneNode(true));
  let tab = appsPending().length || !state.iconPrs.some(p => prState(p) === 'open') ? 'apps' : 'changes'; const open = new Set();
  const close = () => { state.reviewPaint = null; root.innerHTML = ''; document.removeEventListener('keydown', onKey); };
  const onKey = e => { if (e.key === 'Escape' && !$('.modal-wrap')) close(); };
  document.addEventListener('keydown', onKey);
  $$('[data-close]', root).forEach(b => b.addEventListener('click', close));
  const iconOpts = sel => '<option value="">Pick their Icon…</option>' + state.roster.slice().sort((a, b) => a.name.localeCompare(b.name)).map(a => `<option value="${esc(a.id)}"${a.id === sel ? ' selected' : ''}>${esc(a.name)} (#${esc(a.id)})</option>`).join('');
  const iconName = id => { const a = state.roster.find(x => x.id === id); return a ? a.name : `Icon #${id}`; };
  const card = p => { const w = rvWho(p), o = open.has(p.number);
    return `<article class="rv-card" data-n="${p.number}" data-testid="review-pr-${p.number}"><div class="rv-top"><span class="rv-av" style="${w.img ? `background-image:url(&quot;${esc(w.img)}&quot;)` : ''}">${w.img ? '' : esc(w.name[0])}</span><div class="pr-tx"><b data-testid="review-pr-title">${esc(p.title)}</b><small><span class="n">#${p.number}</span> · <span data-testid="review-pr-icon">${esc(w.name)}</span> · ${prDate(p.created_at)}</small></div></div>
      ${o ? `<div class="rv-diff" data-testid="review-pr-diff">${state.rvDiff[p.number] || `<p class="hint" data-testid="review-diff-loading">Loading changes…</p>`}</div>` : ''}
      <div class="rv-acts"><button class="btn btn-sm" data-rv="view" data-testid="review-view-btn">${icon(o ? 'eye-off' : 'eye')}${o ? 'Hide changes' : 'View changes'}</button><button class="btn btn-sm btn-ghost-danger" data-rv="reject" data-testid="review-reject-btn">${icon('x')}Reject</button><button class="btn btn-sm btn-primary" data-rv="approve" data-testid="review-approve-btn">${icon('check')}Approve</button></div></article>`; };
  const doneRow = p => { const st = prState(p), note = st === 'closed' && rejectNote(p);
    return `<div class="rv-done" data-testid="review-done-${p.number}"><span class="pr-st ${st}">${icon(PR_ST[st][1])}${PR_ICON[st]}</span><span class="pr-tx"><b>${esc(p.title)}</b><small><span class="n">#${p.number}</span> · ${prDate(p.merged_at || p.closed_at)}</small>${note ? `<span class="pr-note">${icon('message-square-warning')}${esc(note)}</span>` : ''}</span></div>`; };
  const paint = () => {
    if (!$('#rv-body')) return;
    const prs = state.iconPrs, openPrs = prs.filter(p => prState(p) === 'open'), past = prs.filter(p => prState(p) !== 'open').slice(0, 10), { requests, approved } = state.iconAdmin;
    $('#rv-n-changes').textContent = openPrs.length; $('#rv-n-access').textContent = requests.length; $('#rv-n-apps').textContent = appsPending().length;
    $$('#rv-seg button').forEach(b => b.classList.toggle('on', b.dataset.v === tab));
    $('#rv-body').innerHTML = tab === 'apps' ? appsHtml(open) : tab === 'changes'
      ? `<div class="rv-list">${openPrs.length ? openPrs.map(card).join('') : `<div class="empty" data-testid="review-changes-empty">${icon('check-check')}<b>All caught up</b><span>When an Icon edits their profile, songs or lyrics, it shows up here.</span></div>`}</div>${past.length ? `<div class="lbl-row rv-sub">Recently reviewed</div>${past.map(doneRow).join('')}` : ''}`
      : `<div class="rv-list">${requests.length ? requests.map(r => `<article class="rv-card" data-uid="${esc(r.uid)}" data-testid="review-request-${esc(r.uid)}"><div class="rv-top"><span class="rv-av">${esc((r.name || '?')[0])}</span><div class="pr-tx"><b data-testid="review-request-name">${esc(r.name)}</b><small>${esc(r.email || '')} · asked ${prDate(new Date(r.t).toISOString())}</small></div></div>${r.note ? `<p class="rv-note" data-testid="review-request-note">“${esc(r.note)}”</p>` : ''}<div class="rv-acts"><select class="select input sm" data-rv-icon data-testid="review-request-icon-select">${iconOpts(r.artistId)}</select><button class="btn btn-sm" data-rv="decline" data-testid="review-request-decline-btn">Decline</button><button class="btn btn-sm btn-primary" data-rv="grant" data-testid="review-request-approve-btn">${icon('check')}Approve</button></div></article>`).join('') : `<div class="empty" data-testid="review-access-empty">${icon('user-check')}<b>No access requests</b><span>Treesh members who aren’t verified yet can ask for access from Settings.</span></div>`}</div>
        ${approved.length ? `<div class="lbl-row rv-sub">Approved in M.A.D.</div>${approved.map(r => `<div class="rv-done" data-uid="${esc(r.uid)}" data-testid="review-approved-${esc(r.uid)}"><span class="rv-av">${esc((r.name || '?')[0])}</span><span class="pr-tx"><b>${esc(r.name)}</b><small>${esc(iconName(r.artistId))} · ${esc(r.email || '')}</small></span><button class="btn btn-sm btn-ghost-danger" data-rv="revoke" style="margin-left:auto" data-testid="review-revoke-btn">Revoke</button></div>`).join('')}` : ''}
        <p class="hint" style="margin-top:18px">Members marked Verified with an Icon link in Treesh’s mod panel can sign in without a request.</p>`;
    icons(); rvMarkSeen();
  };
  state.reviewPaint = paint;
  paintNotify();
  $('#rv-notify').addEventListener('click', e => { if (e.target.closest('#rv-notify-on')) Notification.requestPermission().then(paintNotify, paintNotify); });
  $('#rv-seg').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b){ tab = b.dataset.v; paint(); } });
  $('#rv-body').addEventListener('click', async e => {
    const ap = e.target.closest('[data-ap]'); if (ap) return appAct(ap, open, paint);
    const b = e.target.closest('[data-rv]'); if (!b) return;
    const el = b.closest('[data-n],[data-uid]'), act = b.dataset.rv;
    if (el.dataset.uid){
      const sel = $('[data-rv-icon]', el);
      if (act === 'grant' && !sel.value) return toast('Pick which Icon this account belongs to.', 'bad');
      if (act === 'revoke' && !(await confirmModal({ title:'Turn off access?', ico:'user-x', tone:'danger', testid:'review-revoke-modal', body:'<p>They’re signed out of M.A.D. right away. Changes already waiting stay in the list.</p>', ok:'Revoke', okKind:'btn-danger' }))) return;
      b.disabled = true; return rvAccess(el.dataset.uid, act === 'grant' ? 'approve' : act, sel ? sel.value : '');
    }
    const p = state.iconPrs.find(x => x.number === +el.dataset.n); if (!p) return;
    if (act === 'approve') return rvApprove(p);
    if (act === 'reject') return rvReject(p);
    if (open.has(p.number)){ open.delete(p.number); return paint(); }
    open.add(p.number); paint();
    if (!state.rvDiff[p.number]){
      try { state.rvDiff[p.number] = await rvDiff(p); } catch (err){ state.rvDiff[p.number] = `<p class="hint" data-testid="review-diff-error">Couldn’t load the changes: ${esc(err.message)}</p>`; }
      paint();
    }
  });
  $('#rv-preview').addEventListener('click', pickPreviewIcon);
  $('#rv-refresh').addEventListener('click', async () => { const s = $('#rv-refresh svg'); if (s) s.classList.add('spin'); state.rvDiff = {}; await Promise.all([loadPRs(), loadIconAdmin()]); if ($('#rv-refresh svg')) $('#rv-refresh svg').classList.remove('spin'); toast('Review list refreshed.', 'info'); });
  paint(); loadPRs(); loadIconAdmin();
}

/* ---------- review alerts (admin) + review results (icons) ---------- */
const RV_SEEN = 'treesh_mad_review_seen';
state.rvAlerted = new Set(); state.iconToasted = new Set(); state.prFresh = null;
const rvItems = () => [...state.iconPrs.filter(p => prState(p) === 'open').map(p => ({ key:'pr' + p.number, text:`${rvWho(p).name} sent “${p.title.replace(/^[^:]+:\s*/, '')}” for review` })), ...state.iconAdmin.requests.map(r => ({ key:`rq${r.uid}:${r.t}`, text:`${r.name} asked for Icon access` })), ...appsPending().map(a => ({ key:`ap${a.id}:${a.rev}`, text: a.rev > 1 ? `${a.data.name} changed their application` : `${a.data.name} applied as ${a.type === 'model' ? 'a model' : 'an artist'}` })), ...state.apps.filter(a => a.status === 'withdrawn').map(a => ({ key:`aw${a.id}:${a.rev}`, text:`${a.data.name} stopped their application` })), ...state.appsGone.map(g => ({ key:'ag' + g.id, text:`${g.name} deleted their application` }))];
function rvCheckNew(){
  if (!isAdmin()) return;
  const seen = new Set(safeJSON(localStorage.getItem(RV_SEEN)).keys || []), unseen = rvItems().filter(x => !seen.has(x.key)), fresh = unseen.filter(x => !state.rvAlerted.has(x.key));
  $('#open-review').classList.toggle('pulse', unseen.length > 0);
  if (!unseen.length){ $('#rv-alert').hidden = true; return; }
  if (!fresh.length) return;
  fresh.forEach(x => state.rvAlerted.add(x.key));
  const msg = n => n.length === 1 ? n[0].text : `${n.length} new items are waiting for your review`;
  $('#rv-alert-text').textContent = msg(unseen); $('#rv-alert').hidden = false; icons();
  if ('Notification' in window && Notification.permission === 'granted' && document.hidden){
    try { const n = new Notification('Treesh M.A.D. · Icon review', { body: msg(fresh), icon:'https://ik.imagekit.io/treesh/IMG_7235.png', tag:'mad-review' }); n.onclick = () => { window.focus(); openReview(); n.close(); }; } catch {}
  }
}
function rvMarkSeen(){ localStorage.setItem(RV_SEEN, JSON.stringify({ keys: rvItems().map(x => x.key) })); $('#rv-alert').hidden = true; $('#open-review').classList.remove('pulse'); }
function paintNotify(){
  const el = $('#rv-notify'); if (!el) return;
  const P = 'Notification' in window ? Notification.permission : 'unsupported';
  el.innerHTML = P === 'granted' ? `${icon('bell-ring')}<span data-testid="review-browser-alerts-status">Browser alerts are on. You’ll get one when an Icon sends something while M.A.D. is in the background.</span>`
    : P === 'denied' ? `${icon('bell-off')}<span data-testid="review-browser-alerts-status">Browser alerts are blocked for this site. Allow notifications in your browser settings to turn them on.</span>`
    : P === 'unsupported' ? `${icon('bell-off')}<span data-testid="review-browser-alerts-status">This browser can’t show alerts. M.A.D. still checks every minute while it’s open.</span>`
    : `${icon('bell')}<span data-testid="review-browser-alerts-status">Get a browser alert when an Icon sends something while M.A.D. is in the background.</span><button type="button" class="btn btn-sm" id="rv-notify-on" data-testid="review-browser-alerts-on-btn">Turn on</button>`;
  el.hidden = P === 'denied' || P === 'unsupported';
  icons();
}
const iconSeenKey = () => 'treesh_mad_icon_seen:' + state.auth.artistId;
const iconReviewed = () => state.allPrs.filter(p => prState(p) !== 'open');
const iconFresh = () => { const seen = new Set(safeJSON(localStorage.getItem(iconSeenKey())).n || []); return iconReviewed().filter(p => !seen.has(p.number)); };
function iconMarkSeen(){ localStorage.setItem(iconSeenKey(), JSON.stringify({ n: iconReviewed().map(p => p.number) })); }
function iconResultToasts(){
  if (!isIcon()) return;
  iconFresh().filter(p => !state.iconToasted.has(p.number)).forEach(p => {
    state.iconToasted.add(p.number);
    const t = p.title.replace(/^[^:]+:\s*/, ''), ok = prState(p) === 'merged', n = rejectNote(p);
    toast(ok ? `Approved: “${t}” is live on Treesh.` : `Not approved: “${t}”${n ? ' · ' + n : ''}`, ok ? 'ok' : 'bad', 9000);
  });
}

/* ---------- icon welcome tour ---------- */
const TOUR = [
  { sel:'[data-testid=tab-artists]', view:'artists', title:'Your profile', text:'Open Icons and tap the pencil on your card to change your photo, banner, bio, city, birthday or Cash App.' },
  { sel:'[data-testid=tab-catalog]', view:'catalog', title:'Your songs', text:'Catalog shows every song you’re on. Edit the details, swap the cover or audio, or ask to remove one.' },
  { sel:'#c-lyrics', view:'compose', scroll:true, title:'Lyrics', text:'In Catalog → Compose, add a new song with you as the artist. Write the lyrics here, then tap along with the track to sync each line.' },
  { sel:'[data-testid=open-prs-btn]', title:'My changes', text:'Nothing goes live right away. Treesh admin reviews every change, and you’ll see Approved or their note right here.' }
];
function startTour(force){
  if (!isIcon() || $('.tour-card')) return;
  const key = 'treesh_mad_tour_done:' + state.auth.artistId;
  if (!force && localStorage.getItem(key)) return;
  $('#drawer-root').innerHTML = '';
  let i = 0;
  const shield = document.createElement('div'), hole = document.createElement('div'), card = document.createElement('div');
  shield.className = 'tour-shield'; hole.className = 'tour-hole'; card.className = 'tour-card';
  hole.setAttribute('data-testid', 'tour-spotlight'); card.setAttribute('data-testid', 'tour-card'); card.setAttribute('role', 'dialog');
  document.body.append(shield, hole, card);
  const place = () => {
    let el = $(TOUR[i].sel); if (!el) return;
    const tc = el.closest('#song-form > .card[data-tool]'); if (tc && !tc.classList.contains('on')) edTool(tc.dataset.tool);
    if (el.closest('.top-right') && getComputedStyle(el.closest('.top-right')).visibility === 'hidden') el = $('#open-menu');
    const r = HOST.rect(el), pad = 8, h = Math.min(r.height, HOST.h() * .55);
    Object.assign(hole.style, { top:`${r.top - pad}px`, left:`${r.left - pad}px`, width:`${r.width + pad * 2}px`, height:`${h + pad * 2}px` });
    const cw = card.offsetWidth, ch = card.offsetHeight, below = r.top + h + pad + 14;
    card.style.top = `${below + ch < HOST.h() - 12 ? below : Math.max(12, r.top - pad - 14 - ch)}px`;
    card.style.left = `${Math.max(12, Math.min(HOST.w() - cw - 12, r.left + r.width / 2 - cw / 2))}px`;
  };
  const end = () => { if (!state.auth.preview) localStorage.setItem(key, '1'); [shield, hole, card].forEach(e => e.remove()); removeEventListener('resize', place); removeEventListener('scroll', place, true); document.removeEventListener('keydown', onKey); };
  const go = d => { const n = i + d; if (n < 0) return; if (n >= TOUR.length) return end(); i = n; show(); };
  const onKey = e => { if (e.key === 'Escape') end(); if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); };
  const show = () => {
    const st = TOUR[i];
    if (st.view && state.view !== st.view) switchView(st.view);
    card.innerHTML = `<div class="tc-step" data-testid="tour-step">${i + 1} / ${TOUR.length}</div><h3 data-testid="tour-title">${esc(st.title)}</h3><p data-testid="tour-text">${esc(st.text)}</p><div class="tc-foot"><span class="tc-dots">${TOUR.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('')}</span>${i < TOUR.length - 1 ? '<button type="button" class="tc-skip" data-t="skip" data-testid="tour-skip-btn">Skip</button>' : ''}${i ? '<button type="button" class="btn btn-sm" data-t="back" data-testid="tour-back-btn">Back</button>' : ''}<button type="button" class="btn btn-sm btn-primary" data-t="next" data-testid="tour-next-btn">${i === TOUR.length - 1 ? 'Got it' : 'Next'}</button></div>`;
    const el = $(st.sel); if (el && st.scroll) window.scrollBy(0, el.getBoundingClientRect().top - 110);
    requestAnimationFrame(place);
  };
  card.addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (!b) return; if (b.dataset.t === 'skip') end(); else go(b.dataset.t === 'back' ? -1 : 1); });
  addEventListener('resize', place); addEventListener('scroll', place, true); document.addEventListener('keydown', onKey);
  show();
}

/* ---------- mobile labels ---------- */
const MLBL = { 'Search everything (⌘K)':'Search', 'Search everything':'Search', 'Pull requests':'Changes', 'My changes':'Changes', 'Icon review':'Review', 'Refresh from source':'Refresh', 'Show / hide':'Show', 'Preview audio':'Play', 'Pick a date':'Date', 'Play / pause':'Play', 'Back 3 seconds':'−3 sec', 'Undo last stamp':'Undo', 'Clear all times':'Clear all', 'Explain this line':'Explain', 'Clear time':'Clear', 'Edit in Compose':'Edit', 'Leave off this page':'Remove', 'Comp card':'Comp', 'Use as headshot':'Headshot', 'Move earlier':'Earlier', 'Clear draft':'Clear', 'Copy code':'Copy', 'Open on treesh.app (published version)':'Open', 'Show on treesh.app':'Show', 'Hide on treesh.app':'Hide', 'Delete popup':'Delete', 'Give back to index.html':'Reset', 'Preview this version':'Preview', 'Drag to move':'Drag', 'Move to top':'Top', 'Move up':'Up', 'Move down':'Down', 'Pin to top':'Pin', 'Add link':'Add', 'Dismiss':'Close', 'Review (pull request)':'Review' };
function mLabel(el){
  if (el.dataset.mlbl) return el.dataset.mlbl;
  const t = (el.getAttribute('title') || el.getAttribute('aria-label') || '').trim();
  if (!t) return el.matches('[data-close], [id$="-close"], [data-testid*="close"]') || el.querySelector('.lucide-x') ? 'Close' : el.querySelector('.lucide-refresh-cw') ? 'Refresh' : '';
  if (MLBL[t]) return MLBL[t];
  if (/^Pick icon/.test(t)) return 'Icon';
  if (/^(Remove|Drag) /.test(t)) return t.split(' ')[0];
  return t.length > 10 ? t.split(/\s+/)[0] : t;
}
const iconOnly = el => !!el.querySelector(':scope > svg, :scope > i[data-lucide]') && [...el.childNodes].every(n => n.nodeType === 3 ? !n.textContent.trim() : n.nodeType !== 1 || /^(svg|i)$/i.test(n.tagName) || n.classList.contains('d-count') || n.classList.contains('mlbl'));
function labelButtons(root){
  (root.matches && root.matches('button, a') ? [root] : []).concat($$('button, a', root)).forEach(el => {
    if (el.hasAttribute('data-nolbl') || el.closest('.chip, .tabs, .tour-card') || el.classList.contains('conn')) return;
    const has = el.querySelector(':scope > .mlbl');
    if (!iconOnly(el)){ if (has){ has.remove(); el.classList.remove('has-mlbl'); } return; }
    const lbl = mLabel(el); if (!lbl) return;
    if (has){ if (has.textContent !== lbl) has.textContent = lbl; return; }
    const sp = document.createElement('span'); sp.className = 'mlbl'; sp.textContent = lbl;
    const badge = el.querySelector(':scope > .d-count'); el.insertBefore(sp, badge || null); el.classList.add('has-mlbl');
  });
}
let mlblQ = null;
new MutationObserver(ms => { if (!mlblQ) mlblQ = requestAnimationFrame(() => { mlblQ = null; labelButtons(document.body); }); }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['title'] });

/* ---------- broken link scanner: test-plays every song's audio and loads every cover ---------- */
state.scan = null;
const probeAudio = u => new Promise(res => {
  const a = new Audio(); let t = 0; a.preload = 'metadata';
  const end = v => { clearTimeout(t); a.removeAttribute('src'); a.load(); res(v); };
  a.addEventListener('loadedmetadata', () => end('ok'), { once: true });
  a.addEventListener('error', () => end('bad'), { once: true });
  t = setTimeout(() => end('slow'), 20000); a.src = u;
});
const probeImage = u => new Promise(res => {
  const i = new Image(); let t = 0;
  const end = v => { clearTimeout(t); i.onload = i.onerror = null; res(v); };
  i.onload = () => end(i.naturalWidth ? 'ok' : 'bad'); i.onerror = () => end('bad');
  t = setTimeout(() => end('slow'), 20000); i.src = u;
});
const SCAN_TAG = { audio:{ bad:'Audio won’t play', missing:'No audio link', slow:'Audio too slow to confirm' }, cover:{ bad:'Cover won’t load', missing:'No cover link', slow:'Cover too slow to confirm' }, photo:{ bad:'Photo won’t load', missing:'No photo', slow:'Photo too slow to confirm' }, banner:{ bad:'Banner won’t load', missing:'No banner', slow:'Banner too slow to confirm' } };
async function runScan(){
  if (state.scan && state.scan.running) return;
  const songs = state.catalog.songs.filter(mine).map(s => ({ type:'song', ref:s, title:s.title, sub:s.h3 || s.artist, thumb:s.cover, links:{ audio:s.mp3, cover:s.cover } }));
  const artists = state.roster.filter(a => !isIcon() || a.id === state.auth.artistId).map(a => ({ type:'artist', ref:a, title:a.name, sub:'Icon profile', thumb:a.image, links: a.bg ? { photo:a.image, banner:a.bg } : { photo:a.image } }));
  const all = [...songs, ...artists], cache = new Map();
  if (!all.length) return toast('Nothing to check yet.', 'info');
  const S = state.scan = { running: true, stop: false, total: all.length, done: 0, issues: [], at: 0 };
  paintScan();
  const check = (kind, u) => { if (!isUrl(u)) return Promise.resolve('missing'); const k = (kind === 'audio' ? 'a|' : 'i|') + u; if (!cache.has(k)) cache.set(k, (kind === 'audio' ? probeAudio : probeImage)(u)); return cache.get(k); };
  let next = 0;
  const worker = async () => {
    while (!S.stop && next < all.length){
      const it = all[next++], keys = Object.keys(it.links), res = await Promise.all(keys.map(k => check(k, it.links[k])));
      it.st = Object.fromEntries(keys.map((k, i) => [k, res[i]]));
      if (res.some(r => r !== 'ok')) S.issues.push(it);
      S.done++; paintScan();
    }
  };
  await Promise.all(Array.from({ length: 4 }, worker));
  S.running = false; S.at = Date.now();
  S.issues.sort((a, b) => all.indexOf(a) - all.indexOf(b));
  paintScan();
  if (!S.stop) toast(S.issues.length ? `${S.issues.length} item${S.issues.length === 1 ? ' needs' : 's need'} a look.` : `All ${S.total} songs and Icons look good.`, S.issues.length ? 'info' : 'ok', 5000);
}
function paintScan(){
  const P = $('#scan-panel'), S = state.scan; if (!P) return;
  if (!S){ P.hidden = true; return; }
  P.hidden = false;
  const pct = Math.round(S.done / S.total * 100), bad = S.issues.filter(x => Object.values(x.st).some(v => v === 'bad' || v === 'missing')).length;
  const tags = x => Object.entries(x.st).filter(([, v]) => v !== 'ok').map(([k, v]) => `<span class="scan-tag ${v}" data-testid="scan-tag-${k}-${v}">${SCAN_TAG[k][v]}</span>`).join('');
  const thumbOk = x => isUrl(x.thumb) && (x.st.cover || x.st.photo) === 'ok';
  const row = (x, i) => `<div class="scan-row" data-i="${i}" data-testid="scan-row-${i}">${thumbOk(x) ? `<img src="${esc(x.thumb)}" alt="" loading="lazy"${x.type === 'artist' ? ' style="border-radius:50%"' : ''}>` : '<span class="ph"></span>'}<div class="tx"><b data-testid="scan-row-title">${esc(x.title)}</b><small data-testid="scan-row-kind">${esc(x.sub)}</small><div class="scan-tags">${tags(x)}</div></div>${x.type === 'song' && x.st.audio !== 'missing' && isUrl(x.links.audio) ? `<a class="btn btn-sm" href="${esc(x.links.audio)}" target="_blank" rel="noopener" data-testid="scan-open-audio-btn">${icon('external-link')}Audio</a>` : ''}<button type="button" class="btn btn-sm btn-primary" data-scan-edit="${i}" data-testid="scan-edit-btn">${icon('pencil')}Edit</button></div>`;
  P.innerHTML = S.running
    ? `<div class="scan-head"><b data-testid="scan-progress-text">Checking ${S.done} of ${S.total}…</b><span class="hint">Test-playing audio, loading covers and Icon photos. You can keep working.</span><button type="button" class="btn btn-sm" id="scan-stop" data-testid="scan-stop-btn">${icon('square')}Stop</button></div><div class="scan-bar"><i style="width:${pct}%" data-testid="scan-progress-bar"></i></div>${S.issues.length ? `<div class="scan-list">${S.issues.map(row).join('')}</div>` : ''}`
    : `<div class="scan-head"><b data-testid="scan-summary">${S.issues.length ? `${S.issues.length} of ${S.done} need a look` : `All ${S.done} songs and Icons look good`}</b><span class="hint">${S.stop ? 'Stopped early · ' : ''}${bad ? `${bad} broken or missing` : ''}${bad && S.issues.length > bad ? ' · ' : ''}${S.issues.length > bad ? `${S.issues.length - bad} too slow to confirm` : ''}${S.issues.length ? ' · ' : ''}checked ${new Date(S.at).toLocaleTimeString([], { hour:'numeric', minute:'2-digit' })}</span>${isAdmin() ? `<button type="button" class="btn btn-sm" id="scan-email" data-testid="scan-email-btn">${icon('mail')}Email me this report</button>` : ''}<button type="button" class="btn btn-sm" id="scan-again" data-testid="scan-again-btn">${icon('refresh-cw')}Check again</button><button type="button" class="icon-btn" id="scan-close" title="Close" data-testid="scan-close-btn">${icon('x')}</button></div>${S.issues.length ? `<div class="scan-list" data-testid="scan-list">${S.issues.map(row).join('')}</div>` : `<div class="scan-ok" data-testid="scan-all-good">${icon('check-circle-2')}Every audio link plays, and every cover and Icon photo loads.</div>`}${isAdmin() ? '<p class="hint" style="margin-top:12px">Every Monday at 9 AM Eastern the server checks these links too, and emails you if any are broken.</p>' : ''}`;
  icons();
}
function wireScan(){
  $('#cat-scan').addEventListener('click', runScan);
  $('#scan-panel').addEventListener('click', e => {
    if (e.target.closest('#scan-stop')){ state.scan.stop = true; return; }
    if (e.target.closest('#scan-again')){ state.scan = null; return runScan(); }
    if (e.target.closest('#scan-close')){ state.scan = null; return paintScan(); }
    const em = e.target.closest('#scan-email');
    if (em){ em.disabled = true; toast('Checking links on the server…', 'info'); authReq('POST', {}, '/link-report').then(d => { const p = d.problems.length; toast(d.emailed && d.emailed.ok ? `Report emailed to ${d.emailed.to}: ${p ? `${p} link${p === 1 ? ' needs' : 's need'} a look` : 'all links answered fine'}.` : `Server check done: ${p} problem${p === 1 ? '' : 's'}. Email not sent: ${(d.emailed && d.emailed.message) || 'alerts aren’t set up'}`, d.emailed && d.emailed.ok ? 'ok' : 'info', 8000); }).catch(err => toast(err.message, 'bad', 6000)).finally(() => { em.disabled = false; }); return; }
    const b = e.target.closest('[data-scan-edit]'); if (b){ const x = state.scan.issues[+b.dataset.scanEdit]; if (x) x.type === 'song' ? startEdit(x.ref) : openArtistDrawer(x.ref); }
  });
}

/* ---------- image viewer: tap an image, pinch / double-tap / wheel to zoom, drag to pan, swipe down to close ---------- */
const ZOOM_SKIP = 'button, a, label, .drop, .tour-card, .lb, .sug, .chip, .rv-av, .tc-dots';
function openViewer(src){
  if (!src || $('.lb')) return;
  const lb = document.createElement('div'); lb.className = 'lb'; lb.setAttribute('data-testid', 'image-viewer'); lb.setAttribute('role', 'dialog');
  lb.innerHTML = `<img class="lb-img" src="${esc(src)}" alt="" draggable="false" data-testid="image-viewer-img"><div class="lb-bar"><button type="button" class="icon-btn" data-z="-1" title="Zoom out" data-testid="image-viewer-zoom-out">${icon('zoom-out')}</button><span class="lb-pct" data-testid="image-viewer-zoom">100%</span><button type="button" class="icon-btn" data-z="1" title="Zoom in" data-testid="image-viewer-zoom-in">${icon('zoom-in')}</button><button type="button" class="icon-btn" data-z="0" title="Close" data-testid="image-viewer-close">${icon('x')}</button></div><p class="lb-hint">Pinch or double-tap to zoom · swipe down to close</p>`;
  document.body.appendChild(lb); icons();
  const img = $('.lb-img', lb), pts = new Map(); let s = 1, x = 0, y = 0, start = null, lastTap = 0, dragY = 0, tapT = 0;
  const prevOverflow = document.body.style.overflow; document.body.style.overflow = 'hidden';
  const clamp = () => { s = Math.min(6, Math.max(1, s)); if (s === 1){ x = 0; y = 0; } else { const r = img.getBoundingClientRect(), w = r.width / s, h = r.height / s, mx = Math.max(0, (w * s - HOST.w()) / 2 + 40), my = Math.max(0, (h * s - HOST.h()) / 2 + 40); x = Math.min(mx, Math.max(-mx, x)); y = Math.min(my, Math.max(-my, y)); } };
  const paint = (anim) => { img.style.transition = anim ? 'transform .25s var(--ease)' : 'none'; img.style.transform = `translate(${x}px, ${y + dragY}px) scale(${s})`; lb.style.backgroundColor = `rgba(5,4,10,${dragY ? Math.max(.35, .94 - Math.abs(dragY) / 500) : .94})`; $('.lb-pct', lb).textContent = Math.round(s * 100) + '%'; };
  const zoomAt = (ns, cx, cy) => { const ox = cx - HOST.w() / 2, oy = cy - HOST.h() / 2, k = ns / s; x = ox - (ox - x) * k; y = oy - (oy - y) * k; s = ns; clamp(); };
  const close = () => { document.body.style.overflow = prevOverflow; lb.classList.add('out'); setTimeout(() => lb.remove(), 200); document.removeEventListener('keydown', onKey); };
  const onKey = e => { if (e.key === 'Escape') close(); if (e.key === '+' || e.key === '=') { zoomAt(s * 1.5, HOST.w() / 2, HOST.h() / 2); paint(true); } if (e.key === '-') { zoomAt(s / 1.5, HOST.w() / 2, HOST.h() / 2); paint(true); } };
  document.addEventListener('keydown', onKey);
  $('.lb-bar', lb).addEventListener('click', e => { const b = e.target.closest('[data-z]'); if (!b) return; const z = +b.dataset.z; if (!z) return close(); zoomAt(z > 0 ? s * 1.5 : s / 1.5, HOST.w() / 2, HOST.h() / 2); paint(true); });
  lb.addEventListener('wheel', e => { e.preventDefault(); zoomAt(s * (e.deltaY < 0 ? 1.15 : 1 / 1.15), e.clientX, e.clientY); paint(false); }, { passive: false });
  lb.addEventListener('pointerdown', e => {
    if (e.target.closest('.lb-bar')) return;
    lb.setPointerCapture(e.pointerId); pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const now = Date.now();
    if (pts.size === 1 && now - lastTap < 300){ clearTimeout(tapT); zoomAt(s > 1.05 ? 1 : 2.5, e.clientX, e.clientY); paint(true); lastTap = 0; start = null; return; }
    lastTap = now;
    const p = [...pts.values()];
    start = p.length === 2 ? { d: Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y), s, mx: (p[0].x + p[1].x) / 2, my: (p[0].y + p[1].y) / 2, x, y } : { px: e.clientX, py: e.clientY, x, y, moved: false };
  });
  lb.addEventListener('pointermove', e => {
    if (!pts.has(e.pointerId) || !start) return;
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const p = [...pts.values()];
    if (p.length === 2 && start.d){ const d = Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y), mx = (p[0].x + p[1].x) / 2, my = (p[0].y + p[1].y) / 2; s = start.s; x = start.x + (mx - start.mx); y = start.y + (my - start.my); zoomAt(start.s * d / start.d, mx, my); paint(false); return; }
    if (p.length === 1 && start.px != null){ const dx = e.clientX - start.px, dy = e.clientY - start.py; if (Math.abs(dx) + Math.abs(dy) > 6) start.moved = true; if (s > 1){ x = start.x + dx; y = start.y + dy; clamp(); } else dragY = dy; paint(false); }
  });
  const up = e => {
    if (!pts.has(e.pointerId)) return; pts.delete(e.pointerId);
    if (s === 1 && Math.abs(dragY) > 110) return close();
    if (start && start.px != null && !start.moved && s === 1 && pts.size === 0){ const r = img.getBoundingClientRect(), inImg = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom; if (!inImg){ clearTimeout(tapT); tapT = setTimeout(close, 280); } }
    dragY = 0; start = pts.size ? { px: [...pts.values()][0].x, py: [...pts.values()][0].y, x, y } : null; clamp(); paint(true);
  };
  lb.addEventListener('pointerup', up); lb.addEventListener('pointercancel', up);
  paint(false);
}
document.addEventListener('click', e => {
  const t = e.target;
  if (!t.closest || t.closest(ZOOM_SKIP)) return;
  const cv = !t.matches('img') && t.closest('main .song .cv'), img = t.matches('img') && t.closest('main, .drawer, .modal') ? t : cv ? cv.querySelector('img') : null, bg = !img && t.closest('[data-zoom-bg]');
  if (!img && !bg) return;
  if (img && (img.naturalWidth || 0) < 40) return;
  const src = img ? img.currentSrc || img.src : (getComputedStyle(bg).backgroundImage.match(/url\(["']?(.*?)["']?\)/) || [])[1];
  if (!src) return;
  e.preventDefault(); e.stopPropagation(); openViewer(src);
}, true);

/* ---------- song editor (step-by-step) ---------- */
const ED_STEPS = [['media', 'Media', ['media']], ['details', 'Details', ['track', 'profiles', 'credits', 'story']], ['lyrics', 'Lyrics', ['lyrics']], ['publish', 'Publish', ['code']]];
const ED_TITLES = { media:['Add the track & cover', 'Drop files or paste links. M.A.D. reads the title and artwork for you.'], details:['Tell listeners about it', 'Title, artists, genre, credits and the story behind it.'], lyrics:['Add the words', 'Optional. Write them, then sync every line in the Lyric Studio.'], publish:['Ready to drop', 'Check the card, then send it for review or go live.'] };
function edStep(i){
  const v = $('#view-compose'); if (!v) return;
  i = Math.max(0, Math.min(ED_STEPS.length - 1, i)); const prev = state.edStep ?? 0; state.edStep = i;
  const [key, , tools] = ED_STEPS[i]; v.dataset.step = key; v.dataset.dir = i >= prev ? 'fwd' : 'back';
  const tt = $('#ed-title'); if (tt){ tt.querySelector('b').textContent = ED_TITLES[key][0]; tt.querySelector('small').textContent = ED_TITLES[key][1]; tt.classList.remove('in'); void tt.offsetWidth; tt.classList.add('in'); }
  $$('#song-form > .card[data-tool]').forEach(c => c.classList.toggle('on', tools.includes(c.dataset.tool)));
  $$('#ed-tools .ed-step').forEach((b, j) => { b.classList.toggle('on', j === i); b.classList.toggle('past', j < i); b.setAttribute('aria-current', j === i ? 'step' : 'false'); });
  $('#ed-back').hidden = i === 0; const nx = ED_STEPS[i + 1]; $('#ed-next').hidden = !nx; if (nx) $('#ed-next-label').textContent = `Next: ${nx[1]}`;
  $('#song-form').scrollTop = 0; paintTools();
}
function edTool(k){ const i = ED_STEPS.findIndex(st => st[2].includes(k)); if (i >= 0) edStep(i); }
function paintTools(){
  const v = id => ($('#' + id) || {}).value || '', L = state.lyr && state.lyr.compose ? state.lyr : null;
  const done = { media: (isUrl(v('f-mp3')) || !!state.localAudio) && (isUrl(v('f-cover')) || !!state.localCover), details: !!(v('f-title').trim() && v('f-artist').trim()), lyrics: !!(L && L.lines.length) };
  $$('#ed-tools .ed-step').forEach((b, j) => { const [key, , tools] = ED_STEPS[j]; b.classList.toggle('done', !!done[key]); b.classList.toggle('bad', tools.some(t => { const c = $(`#song-form > .card[data-tool="${t}"]`); return c && $('.field.invalid', c); })); });
}
(() => {
  const strip = $('#ed-tools'), form = $('#song-form');
  strip.className = 'ed-steps'; strip.setAttribute('aria-label', 'Steps');
  strip.innerHTML = ED_STEPS.map(([k, t], i) => `<button type="button" class="ed-step" data-step="${i}" data-testid="step-${k}-btn"><span class="n"><b>${i + 1}</b>${icon('check')}</span><span class="l">${t}</span></button>`).join('');
  const cc = document.createElement('div'); cc.className = 'card'; cc.dataset.tool = 'code'; cc.setAttribute('data-testid', 'compose-code-card');
  cc.innerHTML = `<div class="card-head"><span class="num">&lt;/&gt;</span><h2>Catalog code</h2><p>What goes into ${esc(cfg.songsPath)}</p></div>`;
  cc.appendChild($('#code-panel')); const row = $('.dock .btn-row'); if (row) cc.appendChild(row); form.appendChild(cc);
  form.insertAdjacentHTML('beforebegin', `<div class="ed-title" id="ed-title" data-testid="step-title"><b></b><small></small></div>`);
  form.insertAdjacentHTML('afterend', `<div class="ed-nav" data-testid="step-nav"><button type="button" class="btn ed-back" id="ed-back" data-testid="step-back-btn">${icon('arrow-left')}Back</button><button type="button" class="btn btn-primary ed-next" id="ed-next" data-testid="step-next-btn"><span id="ed-next-label">Next</span>${icon('arrow-right')}</button></div>`);
  strip.addEventListener('click', e => { const b = e.target.closest('.ed-step'); if (b) edStep(+b.dataset.step); });
  $('#ed-back').addEventListener('click', () => edStep(state.edStep - 1));
  $('#ed-next').addEventListener('click', () => edStep(state.edStep + 1));
  form.addEventListener('input', debounce(paintTools, 200));
  $('#c-lyrics').addEventListener('dblclick', openStudio);
  edStep(0); icons();
})();
async function duplicateSong(s){
  if (!mine(s)) return toast('Icons can only duplicate their own songs.', 'bad', 4000);
  if (state.editing) return toast('Save or cancel the song you’re editing first.', 'info', 3500);
  const L0 = state.lyr && state.lyr.compose ? state.lyr : null, hasDraft = ['f-title', 'f-mp3', 'f-cover'].some(id => $('#' + id).value.trim()) || state.localAudio || state.localCover || (L0 && L0.lines.length);
  if (hasDraft && !(await confirmModal({ title:'Replace your current draft?', ico:'copy-plus', body:`<p>Your unsaved new song in Compose (including its audio, cover and lyrics) is replaced with a copy of <b>${esc(s.title)}</b>’s credits.</p>`, ok:'Replace draft', testid:'duplicate-confirm-modal' }))) return;
  fillForm({ 'f-artist': s.artist, 'f-genre': s.genre, 'f-mood': s.mood, 'f-album': s.album, 'f-written': s.writtenBy, 'f-producer': s.producer, 'f-mixer': s.mixer, 'f-videographer': s.videographer, 'f-label': ['fave', 'exclusive'].includes(s.label) ? s.label : '', featured: splitNames(s.featuring), explicit: s.explicit });
  const auto = autoIds(); state.manualIds = String(s.ids || '').split(',').map(x => x.trim()).filter(x => x && !auto.includes(x));
  clearMedia(); showErrors({}); refreshAll(); composeLyrics(null);
  switchView('compose'); edStep(1);
  toast(`Copied credits, genre and artists from “${s.title}”. Add the new title, audio and cover.`, 'ok', 5000);
  setTimeout(() => $('#f-title').focus(), 250);
}

/* ---------- treesh.app media links ---------- */
const VANITY_RE = /https?:\/\/(?:ik\.imagekit\.io\/treesh\/|res\.cloudinary\.com\/[\w-]+\/(?:video|image)\/upload\/|audio\.jukehost\.co\.uk\/)[^\s"'<>()\\]+/gi;
const cloudId = () => String(cfg.cloudName || 'treesh').replace(/[^\w-]/g, '');
function vanity(u){
  const v = String(u || '').trim(); if (!state.vanityOk || !/^https?:\/\//i.test(v)) return u;
  const cn = cloudId(); let m;
  if ((m = v.match(/^https?:\/\/ik\.imagekit\.io\/treesh\/(.+)$/i))) return `${SITE_URL}/content/images/${m[1]}`;
  if ((m = v.match(new RegExp(`^https?://res\\.cloudinary\\.com/${cn}/video/upload/(.+)$`, 'i')))) return `${SITE_URL}/content/track/c/${m[1]}`;
  if ((m = v.match(new RegExp(`^https?://res\\.cloudinary\\.com/${cn}/image/upload/(.+)$`, 'i')))) return `${SITE_URL}/content/images/c/${m[1]}`;
  if ((m = v.match(/^https?:\/\/audio\.jukehost\.co\.uk\/(.+)$/i))) return `${SITE_URL}/content/track/j/${m[1]}`;
  return u;
}
const vanityAll = t => t.replace(VANITY_RE, x => vanity(x));
const vanityToml = () => [['/content/images/c/*', `https://res.cloudinary.com/${cloudId()}/image/upload/:splat`], ['/content/images/*', 'https://ik.imagekit.io/treesh/:splat'], ['/content/track/c/*', `https://res.cloudinary.com/${cloudId()}/video/upload/:splat`], ['/content/track/j/*', 'https://audio.jukehost.co.uk/:splat']].map(([f, t]) => `[[redirects]]\n  from = "${f}"\n  to = "${t}"\n  status = 200`).join('\n\n');
function checkVanity(){ return new Promise(res => { const im = new Image(), done = ok => { state.vanityOk = ok; res(ok); }; const to = setTimeout(() => done(false), 8000); im.onload = () => { clearTimeout(to); done(im.naturalWidth > 0); }; im.onerror = () => { clearTimeout(to); done(false); }; im.src = `${SITE_URL}/content/images/IMG_5825.png?mad=${Date.now()}`; }); }
checkVanity();
document.addEventListener('change', e => { const el = e.target; if (!el.matches || !el.matches('input.input, textarea') || !el.value) return; const v = el.value.split('\n').map(x => vanity(x)).join('\n'); if (v !== el.value){ el.value = v; el.dispatchEvent(new Event('input', { bubbles:true })); } }, true);
async function convertAllLinks(){
  if (isIcon() || !requireGitHub()) return;
  if (!state.vanityOk && !(await checkVanity())) return toast('Deploy the netlify.toml block first. M.A.D. switches links once treesh.app forwards them.', 'bad', 6000);
  const btn = $('#s-vanity-all'); if (btn) btn.disabled = true;
  try {
    const changed = [];
    for (const p of [cfg.songsPath, cfg.iconsPath, cfg.lyricsPath, cfg.modelsPath, cfg.blogPath, cfg.wnPath]){
      try { const { text, sha } = await gh.getFile(p, cfg.branch); const n = (text.match(VANITY_RE) || []).filter(x => vanity(x) !== x).length; if (n) changed.push({ p, sha, n, next: vanityAll(text) }); } catch {}
    }
    if (!changed.length) return toast('Every link already uses treesh.app.', 'ok');
    const total = changed.reduce((a, c) => a + c.n, 0), live = cfg.mode === 'live';
    if (!(await confirmModal({ title:`Convert ${total} link${total === 1 ? '' : 's'}?`, ico:'wand-sparkles', body:`<ul class="vanity-list">${changed.map(c => `<li><code>${esc(c.p)}</code><b>${c.n}</b></li>`).join('')}</ul><p>${live ? 'This goes live right away.' : 'This opens one pull request for review.'}</p>`, ok: live ? 'Convert & publish' : 'Open PR', testid:'convert-links-modal' }))) return;
    const msg = 'Switch media links to treesh.app';
    if (live){ for (const c of changed){ await gh.putFile(c.p, c.next, c.sha, msg, cfg.branch); afterLive(c.p, c.next); } return toast(`Converted ${total} links. Live now.`, 'ok', 4000); }
    const branch = `songcoder/links-${Date.now().toString(36)}`;
    await gh.createBranch(branch, await gh.headSha(cfg.branch));
    for (const c of changed) await gh.putFile(c.p, c.next, c.sha, msg, branch);
    const pr = await gh.openPR({ title: msg, head: branch, base: cfg.branch, body: `Rewrites ${total} ImageKit / Cloudinary / JukeHost links to treesh.app/content/… in ${changed.length} file${changed.length === 1 ? '' : 's'}.\n\n_Submitted with Treesh M.A.D._` });
    state.prs = [pr, ...state.prs]; state.allPrs = [pr, ...state.allPrs]; renderPRs(); paintPrCount();
    toast(`Pull request opened for ${total} links.`, 'ok', 4000);
  } catch (e){ failModal(e); }
  finally { if (btn) btn.disabled = false; }
}

/* ---------- mobile menu ---------- */
(() => {
  const bar = $('.topbar'), btn = $('#open-menu'), box = $('.top-right'), cnt = $('#menu-count'), ids = ['drafts-count', 'prs-count', 'review-count'];
  const set = open => { bar.classList.toggle('menu-open', open); btn.classList.toggle('on', open); btn.setAttribute('aria-expanded', open); };
  btn.addEventListener('click', e => { e.stopPropagation(); set(!bar.classList.contains('menu-open')); });
  box.addEventListener('click', e => { if (e.target.closest('button')) set(false); });
  document.addEventListener('click', e => { if (!e.target.closest('.top-right, #open-menu')) set(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') set(false); });
  const paint = () => { const n = ids.reduce((s, id) => { const el = $('#' + id); return s + (el && !el.closest('[hidden]') ? parseInt(el.textContent, 10) || 0 : 0); }, 0); cnt.hidden = !n; cnt.textContent = n > 99 ? '99+' : n; };
  const mo = new MutationObserver(paint);
  ids.forEach(id => mo.observe($('#' + id), { attributes:true, childList:true, characterData:true, subtree:true }));
  mo.observe($('#open-review'), { attributes:true, attributeFilter:['hidden'] });
  paint();
  new ResizeObserver(() => document.documentElement.style.setProperty('--tbh', bar.offsetHeight + 'px')).observe(bar);
  const side = $('.side'), mq = matchMedia('(max-width:1023px)'), navH = () => document.documentElement.style.setProperty('--nav-h', (mq.matches ? side.offsetHeight : 0) + 'px');
  new ResizeObserver(navH).observe(side); mq.addEventListener('change', navH); navH();
  const snH = () => { const v = $$('.sub-nav').find(n => !n.hidden); document.documentElement.style.setProperty('--snh', (v ? v.offsetHeight : 0) + 'px'); };
  const ro = new ResizeObserver(snH); $$('.sub-nav').forEach(n => { ro.observe(n); new MutationObserver(snH).observe(n, { attributes:true, attributeFilter:['hidden'] }); });
})();

/* ---------- build stamp & update banner ---------- */
const BUILD = "2026-12-31 20:30 \u00b7 v7.1";
let updSeen = '', updBusy = false, updLast = 0;
async function checkUpdate(){
  return;
  if (updBusy || location.protocol === 'file:' || Date.now() - updLast < 30e3) return;
  updBusy = true; updLast = Date.now();
  try {
    const r = await fetch(`${location.pathname}?v=${Date.now()}`, { cache: 'no-store' });
    const live = r.ok && ((await r.text()).match(/<meta name="mad-build" content="([^"]+)"/) || [])[1];
    if (live && live !== BUILD && live !== updSeen && sessionStorage.getItem('mad-upd-skip') !== live) showUpdate(live);
  } catch {} finally { updBusy = false; }
}
function showUpdate(live){
  updSeen = live; $('.upd-bar')?.remove();
  const bar = document.createElement('div');
  bar.className = 'upd-bar'; bar.setAttribute('data-testid', 'update-banner'); bar.setAttribute('role', 'status');
  bar.innerHTML = `${icon('sparkles')}<span data-testid="update-banner-text">New version ready<em> · ${esc(live)}</em></span><button type="button" class="btn btn-primary btn-sm" data-testid="update-banner-refresh-btn">${icon('refresh-cw')}Refresh</button><button type="button" class="upd-x" aria-label="Later" data-nolbl data-testid="update-banner-dismiss-btn">${icon('x')}</button>`;
  bar.querySelector('.btn').onclick = () => location.reload();
  bar.querySelector('.upd-x').onclick = () => { sessionStorage.setItem('mad-upd-skip', live); bar.remove(); };
  document.body.appendChild(bar); icons();
}
const NOTES = [
  { ic:'house', t:'A simple Home', d:'Everything you can do is on one screen, with anything waiting for you at the top.' },
  { ic:'smartphone', t:'More room on phones', d:'The bars slide away while you scroll. Scroll up or tap to bring them back. Panels open as sheets you can pull down.' },
  { ic:'text-cursor-input', t:'Clearer forms', d:'Bigger glass fields with labels that move out of your way.' },
  { ic:'gavel', t:'Moderation', d:'Ban, mute, restrict, verify and edit Treesh accounts without leaving M.A.D.', admin:true },
  { ic:'user-round-plus', t:'New people can apply', d:'Artists and models can make an account and send a form. You’ll find them in Icon review.', admin:true }
];
const BUILD_SEEN_KEY = 'treesh_mad_seen_build';
function whatsNew(){
  const list = NOTES.filter(n => !n.admin || !isIcon());
  if (!list.length) return;
  modal({ title:'What’s new in M.A.D.', ico:'megaphone', testid:'whats-new-modal',
    body:`<ul class="mn-list">${list.map((n, i) => `<li style="animation-delay:${80 + i * 70}ms" data-testid="whats-new-item"><span>${icon(n.ic)}</span><span><b>${esc(n.t)}</b><small>${esc(n.d)}</small></span></li>`).join('')}</ul><p class="mn-build" data-testid="whats-new-build">Build ${esc(BUILD)}</p>`,
    actions:[{ label:'Got it', kind:'btn-primary', icon:'check', testid:'whats-new-close-btn' }] });
}
function maybeWhatsNew(){
  const seen = localStorage.getItem(BUILD_SEEN_KEY), tourDue = isIcon() && !localStorage.getItem('treesh_mad_tour_done:' + state.auth.artistId);
  localStorage.setItem(BUILD_SEEN_KEY, BUILD);
  if (seen && seen !== BUILD && !tourDue) setTimeout(whatsNew, 900);
}
setInterval(checkUpdate, 5 * 60e3);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') checkUpdate(); });
window.addEventListener('focus', checkUpdate);

/* ---------- release countdown ---------- */
function shortLeft(iso){
  const ms = new Date(iso) - Date.now(); if (!(ms > 0)) return '';
  const d = Math.floor(ms / 864e5), h = Math.floor(ms / 36e5) % 24, m = Math.floor(ms / 6e4) % 60, sec = Math.floor(ms / 1e3) % 60;
  return d ? `${d}d ${h}h` : h ? `${h}h ${m}m` : `${m}m ${String(sec).padStart(2, '0')}s`;
}
const dropBadge = (iso, tid) => iso ? `<span class="badge soon${isUpcoming(iso) ? '' : ' out'}" data-countdown="${esc(iso)}" data-testid="${tid}">${icon('timer')}<span class="cd-t">${isUpcoming(iso) ? 'Drops in ' + shortLeft(iso) : 'Out now'}</span></span>` : '';
const prRelease = p => ((p.body || '').match(/<!-- mad-release: ([^ ]+) -->/) || [])[1] || '';

/* ---------- preview as Icon (admin, read-only) ---------- */
function pickPreviewIcon(){
  if (!isAdmin()) return;
  const opts = state.roster.slice().sort((a, b) => a.name.localeCompare(b.name)).map(a => `<option value="${esc(a.id)}">${esc(a.name)} (#${esc(a.id)})</option>`).join('');
  modal({ title:'Preview as an Icon', ico:'eye', testid:'preview-icon-modal', body:`<p>See M.A.D. exactly the way an Icon does: their tabs, songs, profile and My changes. Nothing can be saved while you preview.</p><div class="field" style="margin-top:14px"><label for="pv-icon">Icon</label><select class="select" id="pv-icon" data-testid="preview-icon-select">${opts}</select></div>`,
    actions:[{ label:'Cancel', testid:'preview-icon-cancel-btn' }, { label:'Start preview', kind:'btn-primary', icon:'eye', testid:'preview-icon-start-btn', onClick: c => { const id = $('#pv-icon').value; c(); startPreview(id); } }] });
}
function startPreview(id){
  const a = state.roster.find(x => x.id === id); if (!a || !isAdmin()) return;
  state.realAuth = state.auth; $('#drawer-root').innerHTML = ''; state.reviewPaint = null;
  state.auth = { ...state.realAuth, role:'icon', artistId: a.id, login: a.name, preview: true };
  document.body.classList.add('previewing'); $('#pv-banner-name').textContent = a.name; $('#pv-banner').hidden = false;
  requestAnimationFrame(() => document.body.style.setProperty('--pvh', $('#pv-banner').offsetHeight + 'px'));
  applyRole(); reloadAll(); switchView('compose'); toast(`Previewing as ${a.name}. Saving is turned off.`, 'info', 4000);
}
function exitPreview(){
  if (!state.auth.preview) return;
  state.auth = state.realAuth; state.realAuth = null; $('.tour-card') && document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
  document.body.classList.remove('previewing'); $('#pv-banner').hidden = true;
  $('#drawer-root').innerHTML = ''; applyRole(); reloadAll(); switchView('compose'); toast('Back to your admin view.', 'ok');
}
const previewBlock = () => { if (!state.auth.preview) return false; toast('Preview mode is read-only. Exit the preview to make changes.', 'bad', 4500); return true; };

/* ---------- sign-in activity ---------- */
const SEEN_KEY = 'treesh_mad_activity_seen';
const ACT = { signin:['Signed in','log-in'], wrong:['Wrong passcode','key-round'], locked:['Locked out','lock'], denied:['GitHub account not allowed','user-x'], gh_error:['GitHub sign-in failed','triangle-alert'] };
const actRow = e => {
  let [lbl, ic] = ACT[e.result] || [e.result, 'info'];
  if (e.via === 'github'){ lbl = e.result === 'gh_error' ? `${lbl} · ${esc(e.why || '?')}` : `${e.result === 'signin' ? 'Signed in with GitHub' : lbl} · @${esc(e.login || '?')}`; if (e.result === 'signin') ic = 'github'; }
  const where = [e.city, e.country].filter(Boolean).join(', ') || 'Unknown location';
  return `<li class="act ${esc(e.result)}" data-testid="signin-activity-item"><span class="ai">${icon(ic)}</span><div><b data-testid="signin-activity-result">${lbl}</b>${e.current ? '<span class="me" data-testid="signin-activity-this-device">This device</span>' : ''}<small>${new Date(e.t).toLocaleString([], { month:'short', day:'numeric', hour:'numeric', minute:'2-digit' })} · ${esc(where)}<br>${esc(e.device)} · IP ${esc(e.ip)}</small></div></li>`;
};
async function checkActivityAlert(){
  if (!isAdmin()) return;
  try {
    const d = await authReq('GET', null, '/activity'), seen = +localStorage.getItem(SEEN_KEY) || 0;
    const n = (d.entries || []).filter(e => e.t > seen && e.result !== 'signin').length;
    $('#open-settings').classList.toggle('alert', n > 0);
    if (n) toast(`${n} failed sign-in ${n === 1 ? 'try' : 'tries'} since you last checked. See Settings → Sign-in activity.`, 'bad', 7000);
  } catch {}
}

const GH_WHY = {
  incorrect_client_credentials: 'GitHub sign-in failed: the Client secret in Netlify doesn’t match your GitHub OAuth app. Generate a new secret, paste it into GITHUB_OAUTH_CLIENT_SECRET, then redeploy.',
  redirect_uri_mismatch: 'GitHub sign-in failed: set the OAuth app’s callback URL to https://treesh.app/api/github/oauth/callback.',
  bad_verification_code: 'GitHub sign-in code expired. Tap Continue with GitHub again.',
  state_expired: 'GitHub sign-in took longer than 10 minutes. Tap Continue with GitHub again.',
  state_missing: 'GitHub sign-in link was incomplete. Tap Continue with GitHub again.',
  state_mismatch: 'GitHub sign-in was started in another tab. Tap Continue with GitHub again.',
  application_suspended: 'GitHub says your OAuth app is suspended. Check it in GitHub → Developer settings.',
  network: 'Couldn’t reach GitHub. Check your connection and try again.'
};
function signinNotice(){
  const q = new URLSearchParams(location.search), r = q.get('signin'), why = q.get('why') || '';
  if (!r) return;
  const quiet = !signedIn() && !gate.team; if (signedIn()) teamOff();
  q.delete('signin'); q.delete('why'); history.replaceState(null, '', location.pathname + (q.toString() ? `?${q}` : '') + location.hash);
  const msg = {
    github: [state.auth.signedIn ? `Signed in with GitHub${state.auth.login ? ` as @${state.auth.login}` : ''}. This device stays signed in for 30 days.` : 'GitHub said yes, but this browser blocked the sign-in cookie. Try again or use your passcode.', state.auth.signedIn ? 'ok' : 'bad'],
    denied: [`${why ? '@' + why : 'That GitHub account'} isn’t allowed in M.A.D. Sign out of GitHub and sign in as TreeshWoodz, or add ${why || 'it'} to MAD_GITHUB_USERS in Netlify.`, 'bad'],
    cancelled: ['GitHub sign-in was cancelled.', 'info'],
    expired: ['GitHub sign-in timed out. Please try again.', 'bad'],
    setup: ['GitHub sign-in isn’t set up on the server yet. Use your passcode for now.', 'bad'],
    error: [GH_WHY[why] || `GitHub sign-in failed${why ? ` (${why})` : ''}. Try again in a moment.`, 'bad']
  }[r];
  if (msg && !quiet) toast(msg[0], msg[1], msg[1] === 'bad' ? 12000 : 6000);
}
/* ---------- What's New manager (content/whatsnew.json, read by the loader in treesh.app's index.html) ---------- */
const WN_BUILTIN = {"popups": {"library": {"v": 6, "date": "October 8, 2026", "title": "Home", "sub": "A new way around Treesh.", "items": [{"icon": "search", "title": "Smarter search", "desc": "One search for songs, artists, lyrics, games, users and settings, with a top result, See all, recent and trending searches. Press Ctrl+K or / on a keyboard."}, {"icon": "house", "title": "Library is now Home", "desc": "Your songs, playlists and the What’s New carousel live on Home, right in the middle of the bottom bar. Profile sits at the far right."}, {"icon": "panel-bottom", "title": "New bottom bar", "desc": "The bar now reads Icons, Library, Profile, Studios and Games. Settings moved to the gear at the top of the screen."}, {"icon": "arrow-up-down", "title": "Reorder your tabs", "desc": "Open Magic Markup, then Pages, to move tabs up or down or hide the ones you don’t use. Profile always stays."}, {"icon": "quote", "title": "Quote widget", "desc": "Add a quote widget in Magic Markup with bars from Treesh songs, then tap shuffle for another one."}]}, "artists": {"v": 2, "title": "Icons", "sub": "A cleaner way to explore artists.", "items": [{"icon": "quote", "title": "Icons only", "desc": "Quotes and voice tips now only feature Treesh Icons and their songs."}, {"icon": "sparkles", "title": "Fresh Icon profiles", "desc": "Every Icon has a new layout that puts their best tracks front and center."}, {"icon": "badge-check", "title": "Your uploads stay yours", "desc": "Songs you add show a YOURS tag and never mix in with official Icon tracks."}], "date": "October 8, 2026"}, "instrum": {"v": 2, "title": "Instrum Studio", "sub": "Beat Maker and Vocals are now one studio.", "items": [{"icon": "audio-lines", "title": "One timeline for everything", "desc": "Drum lanes and vocal tracks now sit on the same timeline and play together. Every bar of your beat can be different."}, {"icon": "mic", "title": "Record over your beat", "desc": "Press the red button and Treesh records at the playhead while the song plays."}, {"icon": "sliders-vertical", "title": "A real mixer", "desc": "Volume, pan, mute/solo and reverb for every drum lane and vocal track."}, {"icon": "layout-template", "title": "Arrange your song", "desc": "Select bars to duplicate, insert, repeat or delete them. Vocals move with the bars."}, {"icon": "download", "title": "Export the whole song", "desc": "WAV export now includes your vocals, FX and mix. Older beats and takes open right in the new timeline."}, {"icon": "sliders-horizontal", "title": "Smoother studio", "desc": "The studio opens with a cleaner motion and tidier controls that fit any screen size."}, {"icon": "drum", "title": "Presets, swing and metronome", "desc": "Start from a preset, add groove with swing, keep time with the metronome, then save your beats."}], "date": "October 8, 2026"}, "game": {"v": 3, "title": "Games & Things", "sub": "Don’t Get Caught is live.", "items": [{"icon": "ghost", "title": "Don’t Get Caught is live", "desc": "A horror mini-game gauntlet. Mr. Hush only kills what he sees, and The Hollow Bride hunts by sound. Freeze, stay quiet and survive. Ages 13+."}, {"icon": "sliders-horizontal", "title": "Arcade filters & search", "desc": "Sort the Arcade by Recently updated, Newly added, Coming soon, age rating, Most played by you or A–Z, or type a game’s name in the search box."}, {"icon": "bell", "title": "Notify me", "desc": "Coming-soon games get a Notify me button, and Treesh tells you when they go live."}, {"icon": "zap", "title": "Bronze Blitz is live", "desc": "A match-3 that celebrates the culture. Swap vinyl, crowns, kicks and djembes across 30 levels and 5 modes, from Timed Blitz to Endless Zen. Rated for all ages."}, {"icon": "layout-grid", "title": "Sonoko is live", "desc": "Sudoku logic meets card-game chaos. Match color or number, drop each card in its correct cell and call SONOKO! on your last one. Ages 6+."}, {"icon": "message-circle-more", "title": "Ebonics is live", "desc": "Decode AAVE, finish iconic phrases, call Real or Cap and flip phrases with an AI judge. 7 modes and a 50-term Lexicon. Ages 13+."}], "date": "October 8, 2026"}, "settings": {"v": 4, "date": "October 8, 2026", "title": "Settings", "sub": "Make Treesh truly yours.", "items": [{"icon": "leaf", "title": "Eco mode", "desc": "Same Treesh look with lighter work. Floating 3D art holds still and heavy effects pause, so older phones stay smooth. It can turn on by itself on older phones."}, {"icon": "sparkles", "title": "Meet Urias", "desc": "Your voice assistant has a name. Say “Hey Urias” before a command, or rename it in Settings, Voice. Tips stay tucked behind the tip button."}, {"icon": "refresh-cw", "title": "Pull to refresh", "desc": "On your phone, pull down at the top of a page to reload Treesh. You can turn it off in Settings."}, {"icon": "baseline", "title": "Font and color together", "desc": "Your typeface and text color now live in one card under Appearance."}, {"icon": "log-out", "title": "A clean sign out", "desc": "Signing out clears your profile, settings, playlists, favorites and stats from this device. Your own music stays put."}, {"icon": "mail", "title": "Confirm your email in style", "desc": "New accounts get a Treesh confirmation page that signs you right in."}, {"icon": "trash-2", "title": "Delete your account", "desc": "Remove your Treesh account and cloud backup any time from Settings, Account."}]}, "player": {"v": 7, "date": "October 8, 2026", "title": "Music Player", "sub": "A richer way to listen.", "items": [{"icon": "swatch-book", "title": "Lyric themes", "desc": "Tap the swatch next to the lyrics: Text Messages, Karaoke Neon, Typewriter, Notebook, Retro Terminal, Comic Bubbles or Polaroid Story. Pin a theme to one song if you like."}, {"icon": "message-circle", "title": "Lyrics as a group chat", "desc": "Text Messages turns each line into a text bubble from the artist, with typing dots and read receipts. They’re lyrics, not real messages."}, {"icon": "palette", "title": "Singer colors are optional", "desc": "Lines on songs with more than one artist now use one color by default. Turn on Color lines by singer in the Lyric theme sheet."}, {"icon": "image", "title": "Themed lyric cards", "desc": "Lyric cards can use any lyric theme as their style."}, {"icon": "chevron-down", "title": "Swipe the mini player away", "desc": "Swipe the mini player down to close it. It stays closed the next time you open Treesh, until you play something."}, {"icon": "paintbrush", "title": "Restyle the mini player", "desc": "In Magic Markup, pick a glass, solid or accent look, choose which controls show and move it to the top, bottom or sides."}, {"icon": "chevron-down", "title": "Flick to close", "desc": "Flick Now Playing down from anywhere and it closes right away."}]}, "lyricstudio": {"v": 2, "title": "Lyric Studio", "sub": "Time your lyrics like a pro.", "items": [{"icon": "monitor-play", "title": "Desktop studio layout", "desc": "On big screens the player sits in the left column while you write or sync, and the preview looks exactly like Now Playing."}, {"icon": "pencil", "title": "Write and sync", "desc": "Type or paste your lyrics, then tap the space bar to time each line while the track plays."}, {"icon": "whole-word", "title": "Word by word timing", "desc": "Open Word timing on any line to set the exact moment each word is sung."}], "date": "October 7, 2026"}}, "slides": [{"id": "dgc", "art": "dgc_main", "k": "New game", "t": "Don’t Get Caught", "d": "Freeze when Mr. Hush turns around, stay quiet for the Hollow Bride and survive every round.", "chips": ["Horror", "Mini-games", "Ages 13+"], "cta": "See the game", "ic": "eye-off", "a": "#e63946", "b": "#4a0a10", "go": "dgc"}, {"id": "karaoke", "art": "karaoke", "k": "New game", "t": "Karaoke", "d": "Sing any song on Treesh, follow the notes and see how close you got.", "chips": ["Use your mic", "Scores", "Any song"], "cta": "Start singing", "ic": "mic-vocal", "a": "#ff3d9a", "b": "#3a0a52", "go": "karaoke"}, {"id": "gifts3d", "art": "gifts", "k": "New in the Shop", "t": "3D gifts and trophies", "d": "Spin them, tap them, send them. Every music Icon has their own trophy.", "chips": ["21 gifts", "Full screen", "Send to friends"], "cta": "See the gifts", "ic": "gift", "a": "#ffc533", "b": "#5a1a7a", "go": "shop"}, {"id": "image", "art": "image_main", "k": "New studio", "t": "Photocap", "d": "Design covers, posts and stickers with layers, text and filters.", "chips": ["Layers", "Stickers", "Filters"], "cta": "Start creating", "ic": "wand-sparkles", "a": "#ff2d78", "b": "#ffb347", "go": "image"}, {"id": "accounts", "art": "", "k": "Treesh accounts", "t": "Online accounts", "d": "Back up your profile, claim your @username and find your friends.", "chips": ["Cloud backup", "@username", "Friends"], "cta": "Create account", "ic": "cloud", "a": "#22d3ee", "b": "#6d5bff", "go": "acct"}, {"id": "instrum", "art": "instrum_main", "k": "Studio update", "t": "Instrum Groovebox", "d": "Big pads, swipeable bars and a full timeline when you need it.", "chips": ["16 pads", "Vocals", "Timeline"], "cta": "Make a beat", "ic": "sliders-horizontal", "a": "#f5c451", "b": "#ff6b3d", "go": "instrum"}]};
const WN_PAGES = { library:'Home', artists:'Icons', studios:'Studios', game:'Games & Things', settings:'Settings', player:'Music Player', lyricstudio:'Lyric Studio', instrum:'Instrum Studio', blog:'Blog' };
const WN_ACTIONS = [['karaoke','Karaoke'], ['shop','Shop'], ['wn','What’s Next game'], ['tot','This or That'], ['image','Image Studio'], ['instrum','Instrum Studio'], ['acct','Account / sign up'], ['game:','Game info card'], ['page:','Open a page'], ['url:','Open a link']];
const WN_GAMES = ['bronze-blitz', 'sonoku', 'ebonics', 'whatsnext', 'tot', 'chainz', 'frea', 'hoop', 'nects', 'vocotap', 'dgc'];
const WN_ART = ['bronze-blitz_main', 'sonoku_main', 'ebonics_main', 'whatsnext_main', 'image_main', 'instrum_main', 'tot_main', 'lyric_main', 'music_main', 'vocotap_main', 'bronze_main', 'nects_main', 'chainz_main', 'frea_main', 'hoop_main', 'dgc_main'];
const WN_ACCESS = { code:['Code','file-code-2','index.html is in charge. M.A.D. only shows it.'], managed:['Managed','pencil-line','M.A.D. controls it. Edit freely.'], locked:['Locked','lock','Live as is. Unlock to edit.'], hidden:['Hidden','eye-off','Turned off on treesh.app.'] };
const WN_DRAFT = 'treesh_mad_wn_draft';
const wnCopy = o => JSON.parse(JSON.stringify(o));
const wnBlank = () => ({ version:1, updated:'', settings:{ autoPopups:true }, popups:{}, slides:{ mode:'code', list:[] } });
const wnNorm = d => { const o = { ...wnBlank(), ...(d && typeof d === 'object' ? d : {}) }; o.settings = { autoPopups:true, ...(o.settings || {}) }; if (!o.popups || typeof o.popups !== 'object') o.popups = {}; o.slides = { mode:'code', list:[], ...(o.slides || {}) }; if (!Array.isArray(o.slides.list)) o.slides.list = []; const S = o.slides; if (S.mode !== 'code' && Array.isArray(S.list)){ const have = S.list.map(x => x.id), seen = S.seen || []; S.list = [...WN_BUILTIN.slides.filter(x => !have.includes(x.id) && !seen.includes(x.id)).map(x => ({ ...wnCopy(x), enabled:true })), ...S.list]; S.seen = [...new Set([...seen, ...WN_BUILTIN.slides.map(x => x.id)])]; } return o; };
const wnClean = d => JSON.stringify(d, (k, v) => k[0] === '_' ? undefined : v, 2) + '\n';
const wnDirty = () => wnClean(state.wn.data) !== state.wn.base;
const wnPage = id => WN_PAGES[id] || id;
const wnToday = () => new Date().toLocaleDateString('en-US', { month:'long', day:'numeric', year:'numeric' });
const wnIdOf = s => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
const wnWhen = x => x.from || x.until ? `${x.from ? 'from ' + x.from : ''}${x.from && x.until ? ' ' : ''}${x.until ? 'until ' + x.until : ''}` : '';
state.wn = { data: wnBlank(), base: wnClean(wnBlank()), missing:false, loaded:false };
let wnSiteP;
const wnSiteIndex = () => wnSiteP || (wnSiteP = location.hostname.endsWith('treesh.app') ? fetch('/', { cache:'no-store' }).then(r => r.text()).catch(() => null) : Promise.resolve(null));

async function loadWN(){
  let text = '', missing = false;
  try { text = signedIn() ? (await gh.getFile(cfg.wnPath, cfg.branch)).text : await fetchSite(SITE.wn, /^\s*\{/); } catch { missing = true; }
  let d = wnBlank();
  if (text) try { d = wnNorm(JSON.parse(text)); } catch { toast(`${cfg.wnPath} isn’t valid JSON, so M.A.D. started from scratch.`, 'bad', 6000); }
  state.wn = { data: d, base: text ? wnClean(d) : wnClean(wnBlank()), missing, loaded:true };
  const dr = safeJSON(localStorage.getItem(WN_DRAFT));
  if (dr && dr.data){ state.wn.data = wnNorm(dr.data); state.wn.restored = true; state.wn.stale = dr.base !== state.wn.base; }
  renderWN();
}
function wnChanged(){ try { if (wnDirty()) localStorage.setItem(WN_DRAFT, JSON.stringify({ base: state.wn.base, data: state.wn.data, t: Date.now() })); else localStorage.removeItem(WN_DRAFT); } catch {} renderWN(); }
function wnChangeCount(){
  const a = wnNorm(safeJSON(state.wn.base)), b = state.wn.data, same = (x, y) => JSON.stringify(x || null, (k, v) => k[0] === '_' ? undefined : v) === JSON.stringify(y || null, (k, v) => k[0] === '_' ? undefined : v);
  let n = [...new Set([...Object.keys(a.popups), ...Object.keys(b.popups)])].filter(k => !same(a.popups[k], b.popups[k]) || b.popups[k]?._bump).length;
  if (!same(a.slides, b.slides)) n++; if (!same(a.settings, b.settings)) n++;
  return n;
}
function wnRows(){
  const d = state.wn.data;
  return [...new Set([...Object.keys(WN_BUILTIN.popups), ...Object.keys(d.popups)])].map(id => {
    const b = WN_BUILTIN.popups[id], p = d.popups[id], own = p && p.mode !== 'code';
    return { id, b, p, src: own ? p : b, custom: !b, access: !own ? 'code' : p.enabled === false ? 'hidden' : p.mode === 'locked' ? 'locked' : 'managed' };
  }).filter(r => r.src);
}
function wnSetAccess(id, to){
  const d = state.wn.data, b = WN_BUILTIN.popups[id], cur = d.popups[id];
  if (to === 'code'){ if (!b) return toast('This popup only exists in M.A.D. Delete it instead.', 'bad'); delete d.popups[id]; }
  else { const p = cur && cur.mode !== 'code' ? cur : { ...wnCopy(b), mode:'managed', enabled:true }; p.mode = to === 'locked' ? 'locked' : 'managed'; p.enabled = to !== 'hidden'; d.popups[id] = p; }
  wnChanged();
}
function wnSetSlideAccess(to){
  const S = state.wn.data.slides;
  if (to !== 'code' && !S.list.length) S.seen = WN_BUILTIN.slides.map(x => x.id), S.list = WN_BUILTIN.slides.map(s => ({ ...wnCopy(s), enabled:true }));
  S.mode = to; wnChanged();
}
const wnLint = (texts) => {
  const out = [], all = texts.join(' ');
  if (/[\u2013\u2014]/.test(all)) out.push(['dash', 'Treesh copy rule: no em or en dashes. Use a comma or a period.']);
  texts.forEach((t, i) => { if (i % 2 === 0 && t && t.length > 48) out.push(['', `“${t.slice(0, 30)}…” is long for a title (${t.length}/48).`]); if (i % 2 === 1 && t && t.length > 170) out.push(['', `A description is ${t.length} characters. Keep it under 170 so it fits on phones.`]); });
  return out;
};
const wnFixDashes = s => String(s || '').replace(/\s*[\u2013\u2014]\s*/g, ', ');

function wnAccessPill(a){ const [l, ic] = WN_ACCESS[a]; return `<span class="wn-acc ${a}">${icon(ic)}${l}</span>`; }
function wnPopupCard(r, i){
  const s = r.src, locked = r.access === 'locked', code = r.access === 'code', items = s.items || [];
  return `<article class="wn-card${r.access === 'hidden' ? ' off' : ''}" style="animation-delay:${Math.min(i, 10) * 35}ms" data-testid="wn-popup-card-${esc(r.id)}">
    <div class="wn-card-top"><span class="wn-ic">${icon((items[0] && items[0].icon) || 'sparkles')}</span><div class="t"><b data-testid="wn-popup-title-${esc(r.id)}">${esc(s.title || r.id)}</b><small>${esc(wnPage(r.id))} · #${esc(r.id)}${r.custom ? ' · new page' : ''}</small></div><span data-testid="wn-popup-access-${esc(r.id)}">${wnAccessPill(r.access)}</span></div>
    ${s.sub ? `<p class="wn-sub">${esc(s.sub)}</p>` : ''}
    <div class="wn-meta"><span>v${esc(s.v || 1)}${r.p && r.p._bump ? ' → re-shows' : ''}</span><span>${items.length} item${items.length === 1 ? '' : 's'}</span>${s.date ? `<span>${esc(s.date)}</span>` : ''}${wnWhen(s) ? `<span>${icon('calendar-clock')}${esc(wnWhen(s))}</span>` : ''}</div>
    <div class="wn-acts">
      ${code ? `<button class="btn btn-sm" data-wa="take" data-id="${esc(r.id)}" data-testid="wn-popup-take-btn-${esc(r.id)}">${icon('hand')}Manage in M.A.D.</button>` : `<button class="btn btn-sm btn-primary" data-wa="edit" data-id="${esc(r.id)}" ${locked ? 'disabled title="Unlock to edit"' : ''} data-testid="wn-popup-edit-btn-${esc(r.id)}">${icon(locked ? 'lock' : 'pencil-line')}Edit</button>`}
      <button class="icon-btn" data-wa="preview" data-id="${esc(r.id)}" title="Preview" data-testid="wn-popup-preview-btn-${esc(r.id)}">${icon('eye')}</button>
      <a class="icon-btn" href="${SITE_URL}/?wn-preview=${encodeURIComponent(r.id)}" target="_blank" rel="noopener" title="Open on treesh.app (published version)" data-testid="wn-popup-site-link-${esc(r.id)}">${icon('external-link')}</a>
      ${code ? '' : `<button class="icon-btn" data-wa="lock" data-id="${esc(r.id)}" title="${locked ? 'Unlock' : 'Lock'}" data-testid="wn-popup-lock-btn-${esc(r.id)}">${icon(locked ? 'lock-open' : 'lock')}</button>
      <button class="icon-btn" data-wa="hide" data-id="${esc(r.id)}" ${locked ? 'disabled' : ''} title="${r.access === 'hidden' ? 'Show on treesh.app' : 'Hide on treesh.app'}" data-testid="wn-popup-hide-btn-${esc(r.id)}">${icon(r.access === 'hidden' ? 'eye' : 'eye-off')}</button>
      <button class="icon-btn danger" data-wa="${r.custom ? 'delete' : 'reset'}" data-id="${esc(r.id)}" ${locked ? 'disabled' : ''} title="${r.custom ? 'Delete popup' : 'Give back to index.html'}" data-testid="wn-popup-${r.custom ? 'delete' : 'reset'}-btn-${esc(r.id)}">${icon(r.custom ? 'trash-2' : 'undo-2')}</button>`}
    </div></article>`;
}
function wnSlideThumb(s){ return `<span class="wn-thumb" style="--a:${esc(s.a || '#9328ff')};--b:${esc(s.b || '#ff3d9a')}">${/^https:/.test(s.art || '') ? `<img src="${esc(s.art)}" alt="">` : icon(s.ic || 'sparkles')}</span>`; }
function wnSlidesHtml(){
  const S = state.wn.data.slides, own = S.mode !== 'code', locked = S.mode === 'locked', list = own ? S.list : WN_BUILTIN.slides;
  const rows = list.map((s, i) => `<div class="wn-slide${own && s.enabled === false ? ' off' : ''}" data-testid="wn-slide-row-${esc(s.id)}">${wnSlideThumb(s)}
    <div class="t"><small>${esc(s.k || '')}</small><b>${esc(s.t || 'Untitled slide')}</b><span>${esc((WN_ACTIONS.find(a => a[0] && (s.go || '').startsWith(a[0])) || ['', s.go || 'no action'])[1])}${(s.go || '').includes(':') ? ' · ' + esc(s.go.split(':').slice(1).join(':')) : ''}${wnWhen(s) ? ' · ' + esc(wnWhen(s)) : ''}</span></div>
    ${own ? `<div class="wn-slide-a"><button class="icon-btn" data-sa="up" data-i="${i}" ${locked || !i ? 'disabled' : ''} title="Move up" data-testid="wn-slide-up-btn-${i}">${icon('arrow-up')}</button><button class="icon-btn" data-sa="down" data-i="${i}" ${locked || i === list.length - 1 ? 'disabled' : ''} title="Move down" data-testid="wn-slide-down-btn-${i}">${icon('arrow-down')}</button><button class="icon-btn" data-sa="toggle" data-i="${i}" ${locked ? 'disabled' : ''} title="${s.enabled === false ? 'Show' : 'Hide'}" data-testid="wn-slide-toggle-btn-${i}">${icon(s.enabled === false ? 'eye' : 'eye-off')}</button><button class="icon-btn" data-sa="dup" data-i="${i}" ${locked ? 'disabled' : ''} title="Duplicate" data-testid="wn-slide-dup-btn-${i}">${icon('copy')}</button><button class="icon-btn" data-sa="edit" data-i="${i}" ${locked ? 'disabled' : ''} title="Edit" data-testid="wn-slide-edit-btn-${i}">${icon('pencil-line')}</button><button class="icon-btn danger" data-sa="del" data-i="${i}" ${locked ? 'disabled' : ''} title="Delete" data-testid="wn-slide-delete-btn-${i}">${icon('trash-2')}</button></div>` : ''}</div>`).join('');
  return `<div class="wn-sec-head"><h2>${icon('gallery-horizontal')}Home carousel slides</h2>${wnSeg('wn-slide-mode', S.mode, ['code', 'managed', 'locked'])}${own && !locked ? `<button class="btn btn-sm" data-wa="new-slide" data-testid="wn-new-slide-btn">${icon('plus')}New slide</button>` : ''}</div>
    <p class="hint">${own ? (locked ? 'Locked: these slides stay live exactly as they are. Switch to Managed to edit.' : 'M.A.D. controls the carousel. Order here is the order on Home. Song and artist slides are still added automatically.') : 'index.html controls these slides. Switch to Managed to edit, reorder, schedule or add your own.'}</p>
    <div class="wn-slides" data-testid="wn-slides-list">${rows || '<div class="empty">No slides. Add one.</div>'}</div>`;
}
function wnSeg(id, cur, opts){ return `<div class="view-seg wn-seg" id="${id}" data-testid="${id}">${opts.map(o => `<button type="button" data-v="${o}" class="${o === cur ? 'on' : ''}" data-testid="${id}-${o}">${icon(WN_ACCESS[o][1])}${WN_ACCESS[o][0]}</button>`).join('')}</div>`; }
function renderWN(){
  if (state.view !== 'whatsnew') return;
  const w = state.wn, d = w.data, rows = wnRows(), n = wnChangeCount();
  $('#wn-body').innerHTML = !w.loaded ? '<div class="skel" style="aspect-ratio:auto;height:220px"></div>' : `
    ${w.restored ? `<div class="notice" data-testid="wn-draft-notice">${icon('notebook-pen')}<span>Restored your unpublished What’s New changes from this device.${w.stale ? ' <b>Heads up:</b> the file changed on GitHub since then. Publishing will replace it.' : ''}</span><button class="btn btn-sm" data-wa="discard" data-testid="wn-discard-draft-btn">Discard</button></div>` : ''}
    ${w.missing ? `<div class="notice" data-testid="wn-file-missing">${icon('file-plus')}<span>${esc(cfg.wnPath)} doesn’t exist yet. It’s created the first time you publish.</span></div>` : ''}
    <div class="notice" id="wn-loader-warn" hidden data-testid="wn-loader-warning">${icon('triangle-alert')}<span>treesh.app’s index.html doesn’t have the What’s New loader, so changes here won’t show on the site yet.</span><button class="btn btn-sm" data-wa="check" data-testid="wn-loader-check-btn">Site check</button></div>
    <div class="wn-top">
      <button type="button" class="tog${d.settings.autoPopups !== false ? ' on' : ''}" data-wa="auto" data-testid="wn-auto-popups-toggle"><span class="tico">${icon('bell-ring')}</span><span><b>Auto-open popups</b><small>${d.settings.autoPopups !== false ? 'Popups open the first time someone visits a page with news.' : 'Off: nobody gets popups automatically. Badges still show.'}</small></span></button>
      <div class="wn-stats"><span><b>${rows.filter(r => r.access !== 'code').length}</b>managed</span><span><b>${rows.filter(r => r.access === 'locked').length}</b>locked</span><span><b>${rows.filter(r => r.access === 'hidden').length}</b>hidden</span><span><b>${d.slides.mode === 'code' ? WN_BUILTIN.slides.length : d.slides.list.filter(s => s.enabled !== false).length}</b>slides</span></div>
    </div>
    <div class="wn-sec-head"><h2>${icon('message-square-text')}Page popups</h2><button class="btn btn-sm" data-wa="new-popup" data-testid="wn-new-popup-btn">${icon('plus')}New popup</button></div>
    <div class="wn-grid" data-testid="wn-popups-grid">${rows.map(wnPopupCard).join('')}</div>
    ${wnSlidesHtml()}
    <div class="wn-sec-head"><h2>${icon('shield-check')}Access</h2></div>
    <p class="hint">Choose what M.A.D. is allowed to change. Code leaves it to index.html, Managed lets you edit, Locked keeps it live but frozen, Hidden turns it off on treesh.app.</p>
    <div class="wn-access" data-testid="wn-access-table">${rows.map(r => `<label class="wn-acc-row"><span class="t"><b>${esc(r.src.title || r.id)}</b><small>${esc(wnPage(r.id))} popup</small></span><select class="select" data-acc="${esc(r.id)}" data-testid="wn-access-select-${esc(r.id)}">${['code', 'managed', 'locked', 'hidden'].filter(o => !(o === 'code' && r.custom)).map(o => `<option value="${o}" ${o === r.access ? 'selected' : ''}>${WN_ACCESS[o][0]} · ${WN_ACCESS[o][2]}</option>`).join('')}</select></label>`).join('')}
      <label class="wn-acc-row"><span class="t"><b>Home carousel</b><small>All update slides</small></span><select class="select" data-acc="__slides" data-testid="wn-access-select-slides">${['code', 'managed', 'locked'].map(o => `<option value="${o}" ${o === d.slides.mode ? 'selected' : ''}>${WN_ACCESS[o][0]} · ${WN_ACCESS[o][2]}</option>`).join('')}</select></label></div>
    <div class="reorder-bar wn-bar" ${n ? '' : 'hidden'} data-testid="wn-publish-bar"><span class="cnt"><b data-testid="wn-change-count">${n}</b> unpublished change${n === 1 ? '' : 's'}</span><input class="input sm wn-note" id="wn-note" maxlength="60" placeholder="Note for history (optional)" value="${esc(state.wnNote || '')}" data-testid="wn-publish-note-input"><button class="btn btn-sm" data-wa="discard" data-testid="wn-discard-btn">Discard</button><button class="btn btn-primary" id="wn-publish" data-wa="publish" data-testid="wn-publish-btn">${icon(cfg.mode === 'live' ? 'zap' : 'git-pull-request')}<span>${cfg.mode === 'live' ? 'Publish live' : 'Open PR'}</span></button></div>`;
  icons();
  wnSiteIndex().then(t => { const el = $('#wn-loader-warn'); if (el) el.hidden = t == null || /__treeshWN/.test(t); });
}
async function wnSiteCheck(){
  const t = await wnSiteIndex();
  if (t == null) return modal({ title:'Site check', ico:'stethoscope', testid:'wn-site-check-modal', body:'<p>Open M.A.D. at <b>treesh.app/tools/mad</b> to check the live site.</p>', actions:[{ label:'Close', testid:'wn-site-check-close-btn' }] });
  const file = await fetch('/content/whatsnew.json', { cache:'no-store' }).then(r => r.ok).catch(() => false);
  const rows = [['What’s New loader', /__treeshWN/.test(t)], ['Banner fix (phone and desktop positions)', /bnPosFit/.test(t)], ['Storage safety (keeps data on iPhone)', /persistStorage/.test(t)], [`${cfg.wnPath} published`, file]];
  modal({ title:'Site check', ico:'stethoscope', testid:'wn-site-check-modal', body:`<div class="checks">${rows.map(([l, ok], i) => statusHtml(ok ? 'ok' : 'bad', ok ? 'circle-check' : 'circle-x', l, 'wn-site-check-' + i)).join('')}</div>${rows.some(r => !r[1]) ? '<p style="margin-top:12px">When you upload your own index.html, start from the newest version on main so these fixes stay in.</p>' : ''}`, actions:[{ label:'Close', testid:'wn-site-check-close-btn' }] });
}
function wnPopupPreview(p){
  return `<div class="wnp" data-testid="wn-popup-preview"><div class="wnp-hero"><span class="wnp-ic">${icon('sparkles')}</span><p class="wnp-eye">What’s new${p.date ? ` · ${esc(p.date)}` : ''}</p><h3>${esc(p.title || 'Untitled')}</h3>${p.sub ? `<p class="wnp-sub">${esc(p.sub)}</p>` : ''}</div>
    <div class="wnp-rows">${(p.items || []).map(it => `<div class="wnp-row"><span class="wnp-ric">${icon(it.icon || 'sparkles')}</span><div><b>${esc(it.title)}</b><p>${esc(it.desc)}</p></div></div>`).join('') || '<p class="hint">Add an item to see it here.</p>'}</div>
    <span class="wnp-btn">Got it</span><span class="wnp-off">Turn off update notes</span></div>`;
}
function wnSlidePreview(s){
  const art = /^https:/.test(s.art || '') ? `<img src="${esc(s.art)}" alt="">` : `<span class="wnu-glyph">${icon(s.ic || 'sparkles')}</span>`;
  return `<div class="wnu-pv" style="--a:${esc(s.a || '#9328ff')};--b:${esc(s.b || '#ff3d9a')}" data-testid="wn-slide-preview"><span class="g a"></span><span class="g b"></span><span class="grid"></span><div class="art">${art}</div>
    <div class="copy"><span class="k">${icon(s.ic || 'sparkles')}${esc(s.k || 'Kicker')}<em>New</em></span><h3>${esc(s.t || 'Slide title')}</h3><p>${esc(s.d || '')}</p><div class="chips">${(s.chips || []).slice(0, 4).map(c => `<span>${esc(c)}</span>`).join('')}</div><span class="cta">${esc(s.cta || 'Open')}${icon('arrow-right')}</span></div></div>`;
}
function wnIconPick(cur){
  return new Promise(res => {
    const all = Object.keys((window.lucide && window.lucide.icons) || {}).map(k => k.replace(/([a-z0-9])([A-Z])/g, '$1-$2').replace(/([a-zA-Z])(\d)/g, '$1-$2').toLowerCase());
    const wrap = document.createElement('div'); wrap.className = 'modal-wrap gs-wrap';
    wrap.innerHTML = `<div class="modal gs" data-testid="wn-icon-picker"><label class="search">${icon('search')}<input class="input" placeholder="Search ${all.length} icons… (heart, game, mic)" data-testid="wn-icon-search-input" value=""></label><div class="wn-icons soft-scroll"></div><div class="gs-foot"><span class="hint">Current: <b>${esc(cur || 'none')}</b></span><button class="btn btn-sm" style="margin-left:auto" data-x data-testid="wn-icon-cancel-btn">Cancel</button></div></div>`;
    const grid = $('.wn-icons', wrap), inp = $('input', wrap), close = v => { wrap.remove(); res(v); };
    const paint = () => { const q = inp.value.trim().toLowerCase(); grid.innerHTML = all.filter(n => !q || n.includes(q)).slice(0, 140).map(n => `<button type="button" data-ic="${n}" title="${n}" class="${n === cur ? 'on' : ''}" data-testid="wn-icon-option-${n}">${icon(n)}<small>${n}</small></button>`).join('') || '<p class="hint">No icons match.</p>'; icons(); };
    inp.addEventListener('input', paint);
    wrap.addEventListener('click', e => { const b = e.target.closest('[data-ic]'); if (b) close(b.dataset.ic); else if (e.target === wrap || e.target.closest('[data-x]')) close(null); });
    $('#modal-root').appendChild(wrap); paint(); setTimeout(() => inp.focus(), 50);
  });
}
function wnDrawer(title, testid, formHtml, onMount){
  const root = $('#drawer-root');
  root.innerHTML = `<div class="scrim" data-close></div><aside class="drawer wide" data-testid="${testid}"><div class="drawer-head"><h2>${esc(title)}</h2><button class="icon-btn" data-close data-testid="wn-drawer-close-btn">${icon('x')}</button></div>
    <div class="drawer-body"><div class="wn-ed"><div class="wn-form">${formHtml}<div class="wn-lint" data-testid="wn-lint"></div></div><div class="wn-pv-col"><div class="view-seg" data-testid="wn-preview-device"><button type="button" data-dev="phone" class="on" data-testid="wn-preview-phone-btn">${icon('smartphone')} Phone</button><button type="button" data-dev="desktop" data-testid="wn-preview-desktop-btn">${icon('monitor')} Desktop</button></div><div class="wn-stage phone" data-testid="wn-preview-stage"></div></div></div></div>
    <div class="drawer-foot"><button class="btn" data-close data-testid="wn-drawer-cancel-btn">Cancel</button><button class="btn btn-primary" id="wn-apply" data-testid="wn-apply-btn">${icon('check')}Save to changes</button></div></aside>`;
  const close = () => { root.innerHTML = ''; document.removeEventListener('keydown', onKey); };
  const onKey = e => { if (e.key === 'Escape' && !$('#modal-root .modal-wrap')) close(); };
  document.addEventListener('keydown', onKey);
  $$('[data-close]', root).forEach(b => b.addEventListener('click', close));
  $$('[data-dev]', root).forEach(b => b.addEventListener('click', () => { $$('[data-dev]', root).forEach(x => x.classList.toggle('on', x === b)); $('.wn-stage', root).className = 'wn-stage ' + b.dataset.dev; }));
  onMount(root, close); icons();
}
const wnDateIn = (id, v, label) => `<div class="field"><label for="${id}">${label}</label><input class="input" type="date" id="${id}" value="${esc(v || '')}" data-testid="${id}-input"></div>`;
function wnLintPaint(root, texts, fix){
  const l = wnLint(texts);
  $('.wn-lint', root).innerHTML = l.map(([k, m]) => `<div class="dup">${icon('triangle-alert')}<span>${esc(m)}</span>${k === 'dash' ? '<button type="button" class="lbl-action" data-fixdash data-testid="wn-fix-dashes-btn">Fix</button>' : ''}</div>`).join('');
  const b = $('[data-fixdash]', root); if (b) b.addEventListener('click', fix); icons();
}

function openWNPopup(id){
  const isNew = id == null, d = state.wn.data, b = id && WN_BUILTIN.popups[id];
  const src = isNew ? { title:'', sub:'', date: wnToday(), items:[{ icon:'sparkles', title:'', desc:'' }], v:0 } : wnCopy(d.popups[id] && d.popups[id].mode !== 'code' ? d.popups[id] : b);
  const p = { title:'', sub:'', date:'', from:'', until:'', items:[], ...src };
  let bump = isNew || !!(d.popups[id] && d.popups[id]._bump);
  const pages = Object.keys(WN_PAGES).filter(k => isNew ? !wnRows().some(r => r.id === k) : true);
  const form = `${isNew ? `<div class="field"><label for="wn-page">Page</label><select class="select" id="wn-page" data-testid="wn-popup-page-select">${pages.map(k => `<option value="${k}">${esc(WN_PAGES[k])} (#${k})</option>`).join('')}<option value="__custom">Another page (type its id)…</option></select><input class="input" id="wn-page-custom" hidden placeholder="Page id from the treesh.app link, e.g. studios" data-testid="wn-popup-page-custom-input"><p class="hint">The popup opens the first time someone visits this page on treesh.app.</p></div>` : `<div class="edit-banner"><div class="t"><small>${esc(wnPage(id))} popup</small><b>#${esc(id)} · v${esc(p.v || 1)}</b></div></div>`}
    <div class="field"><label for="wn-title">Title <span class="req">*</span></label><input class="input" id="wn-title" maxlength="80" data-testid="wn-popup-title-input"></div>
    <div class="field"><label for="wn-sub">Subtitle</label><input class="input" id="wn-sub" maxlength="140" data-testid="wn-popup-sub-input"></div>
    <div class="grid2"><div class="field"><label for="wn-date">Date shown <button type="button" class="lbl-action" id="wn-today" data-testid="wn-popup-today-btn">Today</button></label><input class="input" id="wn-date" placeholder="October 9, 2026" data-testid="wn-popup-date-input"></div><div></div>${wnDateIn('wn-from', p.from, 'Show from')}${wnDateIn('wn-until', p.until, 'Show until')}</div>
    <button type="button" class="tog${bump ? ' on' : ''}" id="wn-bump" data-testid="wn-popup-bump-toggle"><span class="tico">${icon('bell-plus')}</span><span><b>Show again to everyone</b><small>On: everyone sees this popup again once. Off: quiet fix, nobody gets it again.</small></span></button>
    <div class="wn-sec-head sm"><h3>${icon('list')}Items</h3><button type="button" class="btn btn-sm" id="wn-add-item" data-testid="wn-popup-add-item-btn">${icon('plus')}Add item</button></div>
    <div class="wn-items" id="wn-items" data-testid="wn-popup-items"></div>`;
  wnDrawer(isNew ? 'New popup' : 'Edit popup', 'wn-popup-drawer', form, (root, close) => {
    const f = k => $('#wn-' + k, root);
    f('title').value = p.title || ''; f('sub').value = p.sub || ''; f('date').value = p.date || '';
    const texts = () => p.items.flatMap(it => [it.title, it.desc]).concat([p.title, p.sub]);
    const paint = () => { $('.wn-stage', root).innerHTML = wnPopupPreview(p); icons(); wnLintPaint(root, texts(), () => { p.title = wnFixDashes(p.title); p.sub = wnFixDashes(p.sub); p.items.forEach(it => { it.title = wnFixDashes(it.title); it.desc = wnFixDashes(it.desc); }); f('title').value = p.title; f('sub').value = p.sub; items(); }); };
    const items = () => {
      f('items').innerHTML = p.items.map((it, i) => `<div class="wn-item" data-i="${i}"><button type="button" class="icon-btn" data-ia="icon" title="Pick icon: ${esc(it.icon)}" data-testid="wn-item-icon-btn-${i}">${icon(it.icon || 'sparkles')}</button><div class="wn-item-f"><input class="input sm" data-if="title" maxlength="80" placeholder="Item title" value="${esc(it.title)}" data-testid="wn-item-title-input-${i}"><textarea class="textarea sm" data-if="desc" rows="2" placeholder="What changed, in one or two friendly sentences" data-testid="wn-item-desc-input-${i}">${escText(it.desc)}</textarea></div><div class="wn-item-a"><button type="button" class="icon-btn" data-ia="up" ${i ? '' : 'disabled'} title="Move up" data-testid="wn-item-up-btn-${i}">${icon('arrow-up')}</button><button type="button" class="icon-btn" data-ia="down" ${i < p.items.length - 1 ? '' : 'disabled'} title="Move down" data-testid="wn-item-down-btn-${i}">${icon('arrow-down')}</button><button type="button" class="icon-btn" data-ia="dup" title="Duplicate" data-testid="wn-item-dup-btn-${i}">${icon('copy')}</button><button type="button" class="icon-btn danger" data-ia="del" title="Remove" data-testid="wn-item-remove-btn-${i}">${icon('trash-2')}</button></div></div>`).join('') || '<p class="hint">No items yet.</p>';
      paint();
    };
    f('items').addEventListener('input', e => { const row = e.target.closest('[data-i]'); if (!row || !e.target.dataset.if) return; p.items[+row.dataset.i][e.target.dataset.if] = e.target.value; paint(); });
    f('items').addEventListener('click', async e => { const btn = e.target.closest('[data-ia]'), row = e.target.closest('[data-i]'); if (!btn || !row) return; const i = +row.dataset.i, a = btn.dataset.ia, L = p.items;
      if (a === 'icon'){ const n = await wnIconPick(L[i].icon); if (n) L[i].icon = n; }
      if (a === 'up' && i) [L[i - 1], L[i]] = [L[i], L[i - 1]]; if (a === 'down' && i < L.length - 1) [L[i + 1], L[i]] = [L[i], L[i + 1]];
      if (a === 'dup') L.splice(i + 1, 0, { ...L[i] }); if (a === 'del') L.splice(i, 1); items(); });
    f('add-item').addEventListener('click', () => { p.items.push({ icon:'sparkles', title:'', desc:'' }); items(); const t = $$('[data-if=title]', root).pop(); if (t) t.focus(); });
    ['title', 'sub', 'date', 'from', 'until'].forEach(k => f(k).addEventListener('input', () => { p[k] = f(k).value; paint(); }));
    f('today').addEventListener('click', () => { p.date = f('date').value = wnToday(); paint(); });
    f('bump').addEventListener('click', () => { bump = !bump; f('bump').classList.toggle('on', bump); });
    if (isNew) f('page').addEventListener('change', () => { f('page-custom').hidden = f('page').value !== '__custom'; });
    f('apply').addEventListener('click', () => {
      const pid = isNew ? (f('page').value === '__custom' ? wnIdOf(f('page-custom').value) : f('page').value) : id;
      if (!pid) return toast('Pick a page for this popup.', 'bad');
      if (isNew && wnRows().some(r => r.id === pid)) return toast(`${wnPage(pid)} already has a popup. Edit that one instead.`, 'bad');
      if (!p.title.trim()) return toast('Every popup needs a title.', 'bad');
      const its = p.items.filter(it => it.title.trim() || it.desc.trim()); if (!its.length) return toast('Add at least one item.', 'bad');
      const prev = d.popups[pid], out = { mode: prev && prev.mode === 'locked' ? 'locked' : 'managed', enabled: prev ? prev.enabled !== false : true, v: Math.max(1, +p.v || (b ? b.v : 0) || 1), date: p.date.trim(), title: p.title.trim(), sub: p.sub.trim(), items: its.map(it => ({ icon: it.icon || 'sparkles', title: it.title.trim(), desc: it.desc.trim() })) };
      if (p.from) out.from = p.from; if (p.until) out.until = p.until; if (bump) out._bump = true;
      d.popups[pid] = out; close(); wnChanged(); toast(`${out.title} saved to your changes. Publish when you’re ready.`, 'ok');
    });
    items();
  });
}

function openWNSlide(i){
  const S = state.wn.data.slides, isNew = i == null;
  const s = { id:'', k:'New', t:'', d:'', chips:[], cta:'Open', go:'page:library', ic:'sparkles', a:'#9328ff', b:'#ff3d9a', art:'', enabled:true, from:'', until:'', ...(isNew ? {} : wnCopy(S.list[i])) };
  const kind = (WN_ACTIONS.find(a => a[0].endsWith(':') && s.go.startsWith(a[0])) || WN_ACTIONS.find(a => a[0] === s.go) || ['page:'])[0];
  const target = kind.endsWith(':') ? s.go.slice(kind.length) : '';
  const form = `<div class="grid2"><div class="field"><label for="wn-k">Kicker</label><input class="input" id="wn-k" maxlength="30" placeholder="New game" data-testid="wn-slide-kicker-input"></div><div class="field"><label for="wn-t">Title <span class="req">*</span></label><input class="input" id="wn-t" maxlength="40" data-testid="wn-slide-title-input"></div></div>
    <div class="field"><label for="wn-d">Description</label><textarea class="textarea sm" id="wn-d" rows="2" maxlength="160" data-testid="wn-slide-desc-input"></textarea></div>
    <div class="field"><label for="wn-chips">Chips <small class="hint">up to 4, comma separated</small></label><input class="input" id="wn-chips" placeholder="Match-3, 30 levels, All ages" data-testid="wn-slide-chips-input"></div>
    <div class="grid2"><div class="field"><label for="wn-cta">Button label</label><input class="input" id="wn-cta" maxlength="24" data-testid="wn-slide-cta-input"></div>
      <div class="field"><label for="wn-go">Button action</label><select class="select" id="wn-go" data-testid="wn-slide-action-select">${WN_ACTIONS.map(([v, l]) => `<option value="${v}" ${v === kind ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></div>
      <div class="field span2" id="wn-target-f"><label for="wn-target" id="wn-target-l">Target</label><input class="input" id="wn-target" list="wn-target-list" data-testid="wn-slide-target-input"><datalist id="wn-target-list"></datalist></div></div>
    <div class="grid2"><div class="field"><label>Icon</label><button type="button" class="btn" id="wn-ic" data-testid="wn-slide-icon-btn"></button></div><div class="field"><label>Colors</label><div class="wn-colors"><input type="color" id="wn-a" data-testid="wn-slide-color-a-input"><input type="color" id="wn-b" data-testid="wn-slide-color-b-input"><button type="button" class="lbl-action" id="wn-swap" data-testid="wn-slide-swap-colors-btn">Swap</button></div></div></div>
    <div class="field"><label for="wn-art">Artwork <small class="hint">a built-in Treesh image, or an https link</small></label><input class="input" id="wn-art" list="wn-art-list" placeholder="bronze-blitz_main or https://res.cloudinary.com/…" data-testid="wn-slide-art-input"><datalist id="wn-art-list">${WN_ART.map(a => `<option value="${a}">`).join('')}</datalist>${cloudReady() ? `<button type="button" class="btn btn-sm" id="wn-art-up" style="margin-top:8px;align-self:flex-start" data-testid="wn-slide-art-upload-btn">${icon('upload')}Upload image</button>` : '<p class="hint">Sign in to upload images to ImageKit.</p>'}<p class="hint">Built-in art keys only show on treesh.app. The preview shows the icon instead.</p></div>
    <div class="grid2">${wnDateIn('wn-from', s.from, 'Show from')}${wnDateIn('wn-until', s.until, 'Show until')}</div>
    <button type="button" class="tog${s.enabled !== false ? ' on' : ''}" id="wn-on" data-testid="wn-slide-enabled-toggle"><span class="tico">${icon('eye')}</span><span><b>Show on Home</b><small>Turn off to keep the slide here without showing it.</small></span></button>`;
  wnDrawer(isNew ? 'New slide' : 'Edit slide', 'wn-slide-drawer', form, (root, close) => {
    const f = k => $('#wn-' + k, root);
    f('k').value = s.k; f('t').value = s.t; f('d').value = s.d; f('chips').value = (s.chips || []).join(', '); f('cta').value = s.cta; f('target').value = target; f('a').value = /^#[0-9a-f]{6}$/i.test(s.a) ? s.a : '#9328ff'; f('b').value = /^#[0-9a-f]{6}$/i.test(s.b) ? s.b : '#ff3d9a'; f('art').value = s.art;
    const goOf = () => { const k = f('go').value; return k.endsWith(':') ? k + f('target').value.trim() : k; };
    const tgt = () => { const k = f('go').value; f('target-f').hidden = !k.endsWith(':'); f('target-l').textContent = { 'game:':'Game', 'page:':'Page id', 'url:':'Link (https://)' }[k] || 'Target'; $('#wn-target-list', root).innerHTML = (k === 'game:' ? WN_GAMES : k === 'page:' ? Object.keys(WN_PAGES) : []).map(v => `<option value="${v}">`).join(''); };
    const paint = () => { s.k = f('k').value; s.t = f('t').value; s.d = f('d').value; s.chips = f('chips').value.split(',').map(x => x.trim()).filter(Boolean).slice(0, 4); s.cta = f('cta').value; s.go = goOf(); s.a = f('a').value; s.b = f('b').value; s.art = f('art').value.trim(); s.from = f('from').value; s.until = f('until').value;
      f('ic').innerHTML = `${icon(s.ic)}${esc(s.ic)}`; $('.wn-stage', root).innerHTML = wnSlidePreview(s); icons();
      wnLintPaint(root, [s.t, s.d], () => { f('t').value = wnFixDashes(f('t').value); f('d').value = wnFixDashes(f('d').value); paint(); }); };
    root.addEventListener('input', e => { if (e.target.closest('.wn-form')) paint(); });
    f('go').addEventListener('change', () => { tgt(); paint(); });
    f('ic').addEventListener('click', async () => { const n = await wnIconPick(s.ic); if (n){ s.ic = n; paint(); } });
    f('swap').addEventListener('click', () => { const a = f('a').value; f('a').value = f('b').value; f('b').value = a; paint(); });
    f('on').addEventListener('click', () => { s.enabled = s.enabled === false; f('on').classList.toggle('on', s.enabled); });
    const up = f('art-up'); if (up) up.addEventListener('click', () => { const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*'; inp.onchange = async () => { const file = inp.files[0]; if (!file) return; up.disabled = true; up.textContent = 'Uploading…'; try { f('art').value = await cloudUpload(file, 'image', () => {}); paint(); toast('Artwork uploaded.', 'ok'); } catch (e){ toast(e.message, 'bad'); } finally { up.disabled = false; up.innerHTML = `${icon('upload')}Upload image`; icons(); } }; inp.click(); });
    f('apply').addEventListener('click', () => {
      paint();
      if (!s.t.trim()) return toast('Every slide needs a title.', 'bad');
      if (s.go.startsWith('url:') && !/^url:https:\/\/\S+$/.test(s.go)) return toast('Links need to start with https://', 'bad');
      if (/:(\s*)$/.test(s.go)) return toast('Pick a target for the button action.', 'bad');
      if (s.art && !/^https:\/\//.test(s.art) && !WN_ART.includes(s.art)) return toast('Artwork must be a built-in art key or an https link.', 'bad');
      const out = { id: s.id || wnIdOf(s.t) || 'slide', k: s.k.trim(), t: s.t.trim(), d: s.d.trim(), chips: s.chips, cta: s.cta.trim() || 'Open', go: s.go, ic: s.ic, a: s.a, b: s.b, art: s.art, enabled: s.enabled !== false };
      if (s.from) out.from = s.from; if (s.until) out.until = s.until;
      const clash = S.list.some((x, j) => x.id === out.id && j !== i); if (clash) out.id += '-' + Date.now().toString(36).slice(-3);
      if (isNew) S.list.unshift(out); else S.list[i] = out;
      close(); wnChanged(); toast(`${out.t} saved to your changes.`, 'ok');
    });
    tgt(); paint();
  });
}
function wnPreviewModal(id){
  const r = wnRows().find(x => x.id === id); if (!r) return;
  modal({ title:`${wnPage(id)} popup`, ico:'eye', testid:'wn-preview-modal', body: wnPopupPreview(r.src), actions:[{ label:'Close', testid:'wn-preview-close-btn' }] });
}
function wnSummary(){
  const d = state.wn.data, rows = wnRows().filter(r => r.access !== 'code');
  return `Updates \`${cfg.wnPath}\` (What’s New popups and Home carousel).\n\n| Popup | Access | Version | Items |\n|---|---|---|---|\n${rows.map(r => `| ${r.src.title} (#${r.id}) | ${WN_ACCESS[r.access][0]} | v${r.src.v || 1} | ${(r.src.items || []).length} |`).join('\n') || '| none | | | |'}\n\nCarousel: **${WN_ACCESS[d.slides.mode][0]}**${d.slides.mode !== 'code' ? ` · ${d.slides.list.filter(s => s.enabled !== false).length} visible slides` : ''} · Auto-open popups: **${d.settings.autoPopups !== false ? 'on' : 'off'}**\n\n_Submitted with Treesh M.A.D._`;
}
async function wnPublish(){
  if (state.busy || !requireGitHub()) return;
  const d = state.wn.data;
  Object.entries(d.popups).forEach(([id, p]) => { if (p._bump){ const b = WN_BUILTIN.popups[id]; p.v = Math.max(+p.v || 0, b ? b.v : 0) + 1; delete p._bump; } });
  const note = (state.wnNote || '').trim();
  d.updated = new Date().toISOString(); d.note = note; d.publishedBy = state.auth.login || '';
  const next = wnClean(d), btn = $('#wn-publish');
  state.busy = true; if (btn) btn.disabled = true;
  try {
    const r = await commitFile({ path: cfg.wnPath, create:true, message: note ? `What’s New: ${note}` : 'Update What’s New popups and slides', branchKey:'whatsnew', body: wnSummary(), apply: () => next }, st => { const s = btn && $('span', btn); if (s) s.textContent = st; });
    state.wn.base = next; state.wn.missing = false; state.wn.restored = false; state.wnNote = ''; localStorage.removeItem(WN_DRAFT);
    done(r, 'whatsnew', 'What’s New');
  } catch (e){ failModal(e); }
  finally { state.busy = false; renderWN(); }
}
function wnDiff(a, b){
  a = wnNorm(a); b = wnNorm(b);
  const out = [], J = x => JSON.stringify(x || null, (k, v) => k[0] === '_' ? undefined : v);
  const acc = (d, id) => { const p = d.popups[id]; return !p || p.mode === 'code' ? 'code' : p.enabled === false ? 'hidden' : p.mode === 'locked' ? 'locked' : 'managed'; };
  new Set([...Object.keys(a.popups), ...Object.keys(b.popups)]).forEach(id => {
    const pa = a.popups[id], pb = b.popups[id];
    if (J(pa) === J(pb)) return;
    const xa = acc(a, id), xb = acc(b, id), built = !!WN_BUILTIN.popups[id];
    let what = !pa ? (built ? `now ${WN_ACCESS[xb][0]}` : 'added') : !pb ? (built ? 'back to Code' : 'removed') : xa !== xb ? `${WN_ACCESS[xa][0]} → ${WN_ACCESS[xb][0]}` : 'edited';
    if (pa && pb && xa === xb){ const n = (pb.items || []).length - (pa.items || []).length; if (n) what += ` (${n > 0 ? '+' : ''}${n} item${Math.abs(n) === 1 ? '' : 's'})`; if ((+pb.v || 0) > (+pa.v || 0)) what += ', re-shows'; }
    out.push({ key:'popup:' + id, label:`${wnPage(id)} popup ${what}`, ic:'message-square-text' });
  });
  if (J(a.slides) !== J(b.slides)){
    const sa = a.slides, sb = b.slides; let t;
    if (sa.mode !== sb.mode) t = `Carousel ${WN_ACCESS[sa.mode][0]} → ${WN_ACCESS[sb.mode][0]}`;
    else { const ia = sa.list.map(s => s.id), ib = sb.list.map(s => s.id), add = ib.filter(x => !ia.includes(x)).length, rem = ia.filter(x => !ib.includes(x)).length; t = `Carousel: ${[add && `${add} slide${add === 1 ? '' : 's'} added`, rem && `${rem} removed`, !add && !rem && 'slides edited or reordered'].filter(Boolean).join(', ')}`; }
    out.push({ key:'slides', label:t, ic:'gallery-horizontal' });
  }
  if (J(a.settings) !== J(b.settings)) out.push({ key:'settings', label:`Auto-open popups ${b.settings.autoPopups !== false ? 'on' : 'off'}`, ic:'bell-ring' });
  return out;
}
const wnWhenFull = d => d ? new Date(d).toLocaleString('en-US', { month:'short', day:'numeric', year:'numeric', hour:'numeric', minute:'2-digit' }) : '';
const wnKeepV = (p, cur) => ({ ...wnCopy(p), v: Math.max(+p.v || 1, +(cur && cur.v) || 0) });
function wnRestorePart(key, src){
  const d = state.wn.data;
  if (key === 'slides') d.slides = wnCopy(wnNorm(src).slides);
  else if (key === 'settings') d.settings = wnCopy(wnNorm(src).settings);
  else { const id = key.slice(6), old = src.popups[id]; if (old) d.popups[id] = wnKeepV(old, d.popups[id]); else delete d.popups[id]; }
  wnChanged();
}
function wnRollback(src, when){
  const d = wnNorm(wnCopy(src)), cur = state.wn.data;
  Object.keys(d.popups).forEach(id => { d.popups[id] = wnKeepV(d.popups[id], cur.popups[id]); });
  state.wn.data = d; state.wnNote = `Roll back to ${when}`; wnChanged();
}
async function openWNHistory(){
  if (!requireGitHub()) return;
  const root = $('#drawer-root');
  root.innerHTML = `<div class="scrim" data-close></div><aside class="drawer" data-testid="wn-history-drawer"><div class="drawer-head"><h2>What’s New history</h2><button class="icon-btn" data-close data-testid="wn-history-close-btn">${icon('x')}</button></div>
    <div class="drawer-body"><p class="hint" style="margin:0 0 16px">Every published version of ${esc(cfg.wnPath)} on <b>${esc(cfg.branch)}</b>. Rolling back loads a version as unpublished changes, so nothing goes live until you publish.${cfg.mode === 'live' ? '' : ' Versions sent as pull requests show up here once they’re merged.'}</p><div class="wn-hist" id="wn-hist" data-testid="wn-history-list"><div class="skel" style="aspect-ratio:auto;height:110px"></div><div class="skel" style="aspect-ratio:auto;height:110px"></div></div></div></aside>`;
  const close = () => { root.innerHTML = ''; document.removeEventListener('keydown', onKey); };
  const onKey = e => { if (e.key === 'Escape' && !$('#modal-root .modal-wrap')) close(); };
  document.addEventListener('keydown', onKey);
  $$('[data-close]', root).forEach(b => b.addEventListener('click', close));
  icons();
  let list, open = -1;
  try {
    const cs = await gh.req(`/commits?path=${encodeURIComponent(cfg.wnPath)}&sha=${encodeURIComponent(cfg.branch)}&per_page=25`);
    list = await Promise.all(cs.map(async c => { let data = null; try { data = wnNorm(JSON.parse((await gh.getFile(cfg.wnPath, c.sha)).text)); } catch {}
      return { sha: c.sha, url: c.html_url, msg: ((c.commit && c.commit.message) || '').split('\n')[0], date: c.commit && c.commit.author && c.commit.author.date, by: (c.author && c.author.login) || (c.commit && c.commit.author && c.commit.author.name) || '', data }; }));
  } catch (e){ const h = $('#wn-hist', root); if (h) h.innerHTML = `<div class="empty" data-testid="wn-history-error">${esc(e.status === 403 ? 'The M.A.D. server on treesh.app needs the latest github.mjs to read history.' : e.message)}</div>`; return; }
  const host = $('#wn-hist', root); if (!host) return;
  const compare = (h) => { const ch = wnDiff(state.wn.data, h.data);
    return `<div class="wn-cmp" data-testid="wn-history-compare">${ch.length ? `<p class="hint">Restoring this version would change:</p>${ch.map(c => `<div class="wn-cmp-row" data-testid="wn-history-diff-${esc(c.key.replace(':', '-'))}">${icon(c.ic)}<span>${esc(c.label)}</span>${c.key.startsWith('popup:') && h.data.popups[c.key.slice(6)] ? `<button class="icon-btn" data-ha="pv" data-key="${esc(c.key)}" title="Preview this version" data-testid="wn-history-preview-btn-${esc(c.key.slice(6))}">${icon('eye')}</button>` : ''}<button class="btn btn-sm" data-ha="restore" data-key="${esc(c.key)}" data-testid="wn-history-restore-btn-${esc(c.key.replace(':', '-'))}">${icon('undo-2')}Restore</button></div>`).join('')}` : '<p class="hint">Same as your current What’s New.</p>'}</div>`; };
  const paint = () => {
    host.innerHTML = list.length ? list.map((h, i) => { const ch = h.data ? wnDiff((list[i + 1] && list[i + 1].data) || wnBlank(), h.data) : [];
      return `<div class="wn-ver${open === i ? ' open' : ''}" style="animation-delay:${Math.min(i, 8) * 40}ms" data-testid="wn-history-row-${i}"><div class="wn-ver-top"><span class="wn-ver-dot${i === 0 ? ' live' : ''}"></span><div class="t"><b data-testid="wn-history-title-${i}">${esc((h.data && h.data.note) || h.msg || 'Update')}</b><small>${esc(wnWhenFull(h.date))}${h.data && h.data.publishedBy ? ' · @' + esc(h.data.publishedBy) : h.by ? ' · ' + esc(h.by) : ''} · <a href="${esc(h.url || '#')}" target="_blank" rel="noopener">${esc(h.sha.slice(0, 7))}</a></small></div>${i === 0 ? '<span class="wn-acc managed" data-testid="wn-history-live-badge">Live now</span>' : ''}</div>
        <div class="wn-ver-chg">${h.data ? (ch.slice(0, 4).map(c => `<span>${icon(c.ic)}${esc(c.label)}</span>`).join('') + (ch.length > 4 ? `<span>+${ch.length - 4} more</span>` : '') || '<span>No visible changes</span>') : '<span>File removed in this version</span>'}</div>
        ${h.data ? `<div class="wn-ver-acts"><button class="btn btn-sm" data-ha="compare" data-i="${i}" data-testid="wn-history-compare-btn-${i}">${icon('git-compare')}${open === i ? 'Hide' : 'Compare'}</button><button class="btn btn-sm btn-primary" data-ha="rollback" data-i="${i}" data-testid="wn-history-rollback-btn-${i}">${icon('history')}Roll back</button></div>` : ''}
        ${open === i ? compare(h) : ''}</div>`; }).join('') : '<div class="empty" data-testid="wn-history-empty">No published versions yet. Publish What’s New once to start the history.</div>';
    icons();
  };
  host.addEventListener('click', async e => {
    const b = e.target.closest('[data-ha]'); if (!b) return;
    const a = b.dataset.ha, h = a === 'compare' || a === 'rollback' ? list[+b.dataset.i] : list[open];
    if (a === 'compare'){ open = open === +b.dataset.i ? -1 : +b.dataset.i; return paint(); }
    if (a === 'pv') return modal({ title:`${wnPage(b.dataset.key.slice(6))} popup · ${wnWhenFull(h.date)}`, ico:'eye', testid:'wn-history-preview-modal', body: wnPopupPreview(h.data.popups[b.dataset.key.slice(6)]), actions:[{ label:'Close', testid:'wn-history-preview-close-btn' }] });
    if (a === 'restore'){ wnRestorePart(b.dataset.key, h.data); toast('Restored into your unpublished changes. Publish to make it live.', 'ok'); return paint(); }
    if (a === 'rollback'){
      const when = wnWhenFull(h.date);
      if (!(await confirmModal({ title:'Roll back What’s New?', ico:'history', testid:'wn-rollback-confirm-modal', body:`<p>Everything in What’s New goes back to how it was on <b>${esc(when)}</b>. It loads as unpublished changes, so nothing goes live until you publish.</p>`, ok:'Roll back', okIcon:'history' }))) return;
      wnRollback(h.data, when); close(); toast(`Version from ${when} loaded. Review it, then publish.`, 'ok', 6000);
    }
  });
  paint();
}
function wnBind(){
  $('#view-whatsnew').addEventListener('click', async e => {
    const t = e.target.closest('[data-wa],[data-sa],.wn-seg [data-v]'); if (!t || t.disabled) return;
    const d = state.wn.data, S = d.slides, id = t.dataset.id;
    if (t.matches('.wn-seg [data-v]')) return wnSetSlideAccess(t.dataset.v);
    if (t.dataset.sa){ const i = +t.dataset.i, L = S.list, a = t.dataset.sa;
      if (a === 'edit') return openWNSlide(i);
      if (a === 'up' && i) [L[i - 1], L[i]] = [L[i], L[i - 1]]; if (a === 'down' && i < L.length - 1) [L[i + 1], L[i]] = [L[i], L[i + 1]];
      if (a === 'toggle') L[i].enabled = L[i].enabled === false; if (a === 'dup') L.splice(i + 1, 0, { ...wnCopy(L[i]), id: L[i].id + '-copy', enabled:false });
      if (a === 'del'){ if (!(await confirmModal({ title:`Delete “${L[i].t}”?`, ico:'trash-2', tone:'danger', testid:'wn-slide-delete-confirm-modal', body:'<p>The slide is removed from your changes. It leaves the site when you publish.</p>', ok:'Delete', okKind:'btn-danger', okIcon:'trash-2' }))) return; L.splice(i, 1); }
      return wnChanged(); }
    const a = t.dataset.wa;
    if (a === 'auto'){ d.settings.autoPopups = d.settings.autoPopups === false; return wnChanged(); }
    if (a === 'new-popup') return openWNPopup(null);
    if (a === 'new-slide') return openWNSlide(null);
    if (a === 'edit') return openWNPopup(id);
    if (a === 'take'){ wnSetAccess(id, 'managed'); return openWNPopup(id); }
    if (a === 'preview') return wnPreviewModal(id);
    if (a === 'lock') return wnSetAccess(id, wnRows().find(r => r.id === id).access === 'locked' ? 'managed' : 'locked');
    if (a === 'hide') return wnSetAccess(id, wnRows().find(r => r.id === id).access === 'hidden' ? 'managed' : 'hidden');
    if (a === 'reset'){ if (await confirmModal({ title:'Give it back to index.html?', ico:'undo-2', testid:'wn-reset-confirm-modal', body:'<p>Your M.A.D. edits to this popup are dropped and the version written in index.html shows again.</p>', ok:'Give back', okIcon:'undo-2' })) wnSetAccess(id, 'code'); return; }
    if (a === 'delete'){ if (await confirmModal({ title:'Delete this popup?', ico:'trash-2', tone:'danger', testid:'wn-delete-confirm-modal', body:`<p>The ${esc(wnPage(id))} popup is removed when you publish.</p>`, ok:'Delete', okKind:'btn-danger', okIcon:'trash-2' })){ delete d.popups[id]; wnChanged(); } return; }
    if (a === 'discard'){ if (await confirmModal({ title:'Discard unpublished changes?', ico:'undo-2', tone:'danger', testid:'wn-discard-confirm-modal', body:'<p>Everything goes back to what’s published.</p>', ok:'Discard', okKind:'btn-danger', okIcon:'undo-2' })){ localStorage.removeItem(WN_DRAFT); state.wn.data = wnNorm(safeJSON(state.wn.base)); state.wn.restored = false; renderWN(); } return; }
    if (a === 'check') return wnSiteCheck();
    if (a === 'publish') return wnPublish();
  });
  $('#view-whatsnew').addEventListener('change', e => { const s = e.target.closest('[data-acc]'); if (!s) return; if (s.dataset.acc === '__slides') wnSetSlideAccess(s.value); else wnSetAccess(s.dataset.acc, s.value); });
  $('#wn-check').addEventListener('click', wnSiteCheck);
  $('#wn-history').addEventListener('click', openWNHistory);
  $('#view-whatsnew').addEventListener('input', e => { if (e.target.id === 'wn-note') state.wnNote = e.target.value; });
}
function reloadAll(){ if (gated()) return; updateConn(); loadRoster(); loadCatalog(); loadLyrics(); loadModels(); loadPosts(); loadWN(); loadIconAdmin(); }
function openSettings(){
  const root = $('#drawer-root');
  root.innerHTML = ''; root.appendChild($('#tpl-settings').content.cloneNode(true));
  const map = { 's-branch':'branch', 's-songs':'songsPath', 's-icons':'iconsPath', 's-lyrics':'lyricsPath', 's-projects':'projectsDir', 's-models':'modelsPath', 's-blog':'blogPath', 's-comp':'compDir', 's-cloud':'cloudName', 's-preset':'preset', 's-folder':'folder' };
  Object.entries(map).forEach(([id, k]) => { $('#' + id).value = cfg[k] || ''; });
  root.querySelector('.build-val').textContent = BUILD; checkUpdate();
  $('#s-whatsnew').onclick = whatsNew;
  const paintVanity = () => { $('#s-vanity').innerHTML = state.vanityOk ? `${icon('circle-check')}Active. New links use treesh.app.` : `${icon('circle-dashed')}Not set up yet. Links stay on the original hosts until the block below is live.`; $('#s-vanity').classList.toggle('ok', !!state.vanityOk); icons(); };
  $('#s-vanity-toml').textContent = vanityToml(); paintVanity();
  $('#s-vanity-copy').onclick = () => copyText(vanityToml(), 'netlify.toml block copied.');
  $('#s-vanity-recheck').onclick = async () => { await checkVanity(); paintVanity(); toast(state.vanityOk ? 'treesh.app links are live.' : 'Not live yet. Deploy the netlify.toml block, then check again.', state.vanityOk ? 'ok' : 'info'); };
  $('#s-vanity-all').onclick = convertAllLinks;
  const close = () => { root.innerHTML = ''; document.removeEventListener('keydown', onKey); };
  const onKey = e => { if (e.key === 'Escape') close(); };
  document.addEventListener('keydown', onKey);
  $$('[data-close]', root).forEach(b => b.addEventListener('click', close));
  const read = () => { const o = {}; Object.entries(map).forEach(([id, k]) => { o[k] = ($('#' + id).value || '').trim(); }); o.branch = o.branch || 'main'; return o; };
  const paintAuth = () => {
    const a = state.auth;
    $('#s-auth').innerHTML = isIcon() ? statusHtml('ok', 'badge-check', `Signed in as ${esc(myName())} (Icon #${esc(a.artistId)}) until ${new Date(a.expires).toLocaleDateString([], { month:'short', day:'numeric', year:'numeric' })}. You can edit your own profile, songs and lyrics. Every change goes to admin review.`, 'auth-status')
      : a.signedIn ? statusHtml('ok', 'shield-check', `Signed in${a.login ? ` as @${esc(a.login)}` : ''} on this device until ${new Date(a.expires).toLocaleDateString([], { month:'short', day:'numeric', year:'numeric' })}`, 'auth-status')
      : statusHtml(a.error ? 'bad' : 'warn', 'shield-alert', a.error || 'Not signed in on this device. Catalog is read-only.', 'auth-status');
    $('#s-signin-box').hidden = a.signedIn; $('#s-github').disabled = !a.oauth; $('#s-github-hint').hidden = !!a.oauth || !!a.error; $('#s-signout').hidden = !a.signedIn || !!a.preview; $('#s-activity').hidden = !isAdmin(); $('#s-email').hidden = !isAdmin();
    $('#s-email-from').innerHTML = a.emailFrom === 'mad@treesh.app' ? `${icon('badge-check')} Sending from <b>mad@treesh.app</b>.` : a.emailFrom ? `${icon('info')} Last test came from Resend’s test address, because treesh.app isn’t verified in Resend yet (Resend → Domains → Add domain). Once it is, alerts come from <b>mad@treesh.app</b> on their own.` : 'Alerts come from <b>mad@treesh.app</b> once treesh.app is verified in Resend. Until then they use Resend’s test address.';
    const f = a.features, sv = $('#s-server'), row = (ok, label, fix) => `<li class="${ok ? 'ok' : 'no'}" data-testid="server-feature">${icon(ok ? 'check-circle-2' : 'circle-dashed')}<span><b>${label}</b>${ok ? '' : ` · ${fix}`}</span></li>`;
    sv.hidden = !(a.version === '' || (isAdmin() && f));
    sv.innerHTML = a.version === '' ? `<div class="act-head"><i data-lucide="server-crash"></i><b>Server needs an update</b></div><p class="hint" style="margin:0" data-testid="server-outdated">Your Netlify function is an older version, so Icon accounts, review emails and GitHub sign-in can’t run yet. Upload the latest <code>github.mjs</code> to <code>netlify/functions/</code> and redeploy.</p>`
      : isAdmin() && f ? `<div class="act-head"><i data-lucide="server"></i><b>Server setup</b><small class="hint" style="margin-left:auto">v${esc(a.version)}</small></div><ul class="srv-list">${row(f.email, 'Email alerts', 'add RESEND_API_KEY and MAD_ALERT_EMAIL')}${row(f.imagekit, 'ImageKit uploads', 'add IMAGEKIT_PUBLIC_KEY and IMAGEKIT_PRIVATE_KEY')}${row(f.icons, 'Icon accounts', 'add SUPABASE_URL and SUPABASE_ANON_KEY')}${row(f.oauth, 'GitHub sign-in', 'add GITHUB_OAUTH_CLIENT_ID and GITHUB_OAUTH_CLIENT_SECRET')}${row(f.audio, 'Audio uploads (no preset)', 'add CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET')}</ul><p class="hint" style="margin:8px 0 0">Change these in Netlify → Site configuration → Environment variables, then redeploy.</p>` : '';
    $('#s-email-status').innerHTML = a.email ? `Alerts go to <b data-testid="settings-email-to">${esc(a.email)}</b> when an Icon sends a change or asks for access.` : 'Not set up yet. In Netlify, add <code>RESEND_API_KEY</code> and <code>MAD_ALERT_EMAIL</code>, then redeploy.'; $('#s-repo-name').textContent = `${cfg.owner}/${cfg.repo}`; icons();
    if (isAdmin()) loadActivity();
  };
  let actAll = false, actData = null;
  const paintActivity = () => {
    if (!$('#s-act-list') || !actData) return;
    const d = actData, list = d.entries || [], n = d.failed24h || 0;
    $('#s-act-sum').innerHTML = !d.stored ? statusHtml('warn', 'alert-circle', 'Activity storage is off. Add @netlify/blobs to package.json and redeploy.', 'signin-activity-storage')
      : statusHtml(n ? 'warn' : 'ok', n ? 'shield-alert' : 'shield-check', n ? `${n} failed ${n === 1 ? 'try' : 'tries'} in the last 24 hours` : 'No failed tries in the last 24 hours', 'signin-activity-failed');
    $('#s-act-list').innerHTML = list.length ? list.slice(0, actAll ? 100 : 8).map(actRow).join('') : '<li class="hint" data-testid="signin-activity-empty">No sign-ins recorded yet.</li>';
    $('#s-act-more').hidden = actAll || list.length <= 8; $('#s-act-more').textContent = `Show all ${list.length}`;
    localStorage.setItem(SEEN_KEY, String(Date.now())); $('#open-settings').classList.remove('alert'); icons();
  };
  const loadActivity = async () => {
    if (!$('#s-act-sum')) return;
    $('#s-act-sum').innerHTML = statusHtml('', 'eq', 'Loading activity…', 'signin-activity-loading');
    try { actData = await authReq('GET', null, '/activity'); paintActivity(); }
    catch (e){ if ($('#s-act-sum')) $('#s-act-sum').innerHTML = statusHtml('bad', 'x-circle', e.message, 'signin-activity-error'); }
  };
  $('#s-act-refresh').addEventListener('click', loadActivity);
  $('#s-act-more').addEventListener('click', () => { actAll = true; paintActivity(); });
  const signIn = async () => {
    const p = $('#s-pass').value, b = $('#s-signin');
    if (!p) return $('#s-pass').focus();
    b.disabled = true;
    try { setAuth(await authReq('POST', { passcode: p })); await checkSession(); $('#s-pass').value = ''; toast('Signed in. This device stays signed in for 30 days.', 'ok'); reloadAll(); }
    catch (e){ state.auth.error = e.message; toast(e.message, 'bad'); $('#s-pass').select(); }
    b.disabled = false; paintAuth();
  };
  $('#s-signin').addEventListener('click', signIn);
  $('#s-treesh').addEventListener('click', () => iconSignIn(paintAuth));
  $('#s-tour').addEventListener('click', () => { close(); startTour(true); });
  $('#s-preview').addEventListener('click', () => { close(); pickPreviewIcon(); });
  $('#s-email-test').addEventListener('click', async e => {
    const b = e.currentTarget; b.disabled = true;
    try {
      const d = await authReq('POST', {}, '/alert-test'); state.auth.emailFrom = d.from || '';
      toast(d.fallback ? `Test email sent to ${d.to} from Resend’s test address. Verify treesh.app in Resend to send from mad@treesh.app.` : `Test email sent to ${d.to} from ${d.from || 'mad@treesh.app'}. Check your inbox (and spam).`, 'ok', 8000);
      paintAuth();
    }
    catch (err){ toast(err.message, 'bad', 7000); }
    b.disabled = false;
  });
  $('#s-github').addEventListener('click', () => { location.href = `${API}/oauth/start?return=${encodeURIComponent(location.pathname)}`; });
  $('#s-pass').addEventListener('keydown', e => { if (e.key === 'Enter'){ e.preventDefault(); signIn(); } });
  $('#s-signout').addEventListener('click', async () => {
    try { setAuth(await authReq('DELETE')); } catch { state.auth = { signedIn:false, expires:null, error:'' }; }
    state.allPrs = []; state.prs = []; state.rvDiff = {}; renderPRs(); paintPrCount();
    
  });
  paintAuth();
  $('#s-eye').addEventListener('click', () => { const t = $('#s-pass'); t.type = t.type === 'password' ? 'text' : 'password'; });
  $('#s-test').addEventListener('click', async () => {
    const box = $('#s-checks'), prev = cfg; cfg = { ...cfg, ...read() };
    const line = (cls, ic, m, id) => statusHtml(cls, ic, m, id);
    box.innerHTML = line('', 'eq', 'Checking…', 'check-running'); icons();
    const out = [];
    try {
      if (!signedIn()) throw Object.assign(new Error('Sign in first.'), { status: -1 });
      const repo = await gh.repo();
      out.push(line('ok', 'check-circle-2', `Found ${repo.full_name}${repo.private ? ' (private)' : ''}`, 'check-repo'));
      out.push(repo.permissions && repo.permissions.push ? line('ok', 'check-circle-2', 'Server token can write to this repo', 'check-write') : line('bad', 'x-circle', 'Server token is read-only. Give it Contents: read & write.', 'check-write'));
      const { text } = await gh.getFile(cfg.songsPath, cfg.branch);
      out.push(line('ok', 'check-circle-2', `${parseCatalog(text).length} songs in ${cfg.songsPath} on ${cfg.branch}`, 'check-songs'));
      try { const r = parseRoster((await gh.getFile(cfg.iconsPath, cfg.branch)).text); out.push(line('ok', 'check-circle-2', `${r.length} artists in ${cfg.iconsPath}`, 'check-icons')); }
      catch (e){ out.push(line('warn', 'alert-circle', `Artists file: ${e.message}`, 'check-icons')); }
    } catch (e){ out.push(line('bad', 'x-circle', e.message + (e.status === 404 && cfg.branch !== cfg.branch.toLowerCase() ? ` Branch names are case-sensitive; try “${cfg.branch.toLowerCase()}”.` : ''), 'check-error')); }
    cfg = prev; box.innerHTML = out.join(''); icons();
  });
  $('#s-save').addEventListener('click', () => {
    cfg = { ...cfg, ...read() }; saveCfg(); close(); setMode(cfg.mode);
    toast('Settings saved.', 'ok'); reloadAll();
  });
  icons(); if (!signedIn()) setTimeout(() => $('#s-pass').focus(), 300);
}

/* ---------- events ---------- */
function wire(){
  wireLyrics(); wireProjects(); wireModels(); wireBlog();
  wireDrop('audio', handleAudio); wireDrop('cover', f => handleCover(f, false));
  $('#song-form').addEventListener('input', e => {
    if (e.target.id === 'f-feat') return;
    const fl = e.target.closest('.field'); if (fl && fl.classList.contains('invalid')){ fl.classList.remove('invalid'); }
    if (e.target.id === 'f-artist') state.featured = state.featured.filter(n => normKey(n) !== normKey(val('f-artist')));
    refreshAll();
  });
  $('#song-form').addEventListener('submit', e => e.preventDefault());
  $('#f-feat').addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ','){ e.preventDefault(); addFeatured(e.target.value); }
    if (e.key === 'Backspace' && !e.target.value && state.featured.length){ state.featured.pop(); refreshAll(); }
  });
  $('#f-feat').addEventListener('change', e => { if (rosterByName(e.target.value)) addFeatured(e.target.value); });
  $('#f-feat').addEventListener('blur', e => { if (e.target.value.trim()) addFeatured(e.target.value); });
  $('#feat-box').addEventListener('click', e => { const b = e.target.closest('[data-rm]'); if (b){ state.featured.splice(+b.dataset.rm, 1); refreshAll(); } else $('#f-feat').focus(); });
  $('#roster').addEventListener('click', e => {
    const b = e.target.closest('.ros'); if (!b) return;
    const id = b.dataset.id;
    if (autoIds().includes(id)) return toast('Linked automatically as the main or featured artist.', 'info');
    state.manualIds = state.manualIds.includes(id) ? state.manualIds.filter(x => x !== id) : [...state.manualIds, id];
    refreshAll();
  });
  $('#genre-sug').addEventListener('click', e => { const b = e.target.closest('[data-genre]'); if (!b) return; $('#f-genre').value = b.dataset.genre; $('#f-genre').closest('.field').classList.remove('invalid'); refreshAll(); });
  $('#mood-sug').addEventListener('click', e => {
    const b = e.target.closest('[data-mood]'); if (!b) return;
    let list = splitMoods(val('f-mood')); const m = b.dataset.mood;
    list = list.some(x => normKey(x) === normKey(m)) ? list.filter(x => normKey(x) !== normKey(m)) : [...list, m];
    $('#f-mood').value = list.join(','); refreshAll();
  });
  $('#toggles').addEventListener('click', e => { const t = e.target.closest('.tog'); if (!t) return; state.flags[t.dataset.flag] = !state.flags[t.dataset.flag]; refreshAll(); });
  $('#date-today').addEventListener('click', () => { $('#f-date').value = fmtDate(new Date().toISOString().slice(0, 10)); refreshAll(); });
  $('#date-pick').addEventListener('click', () => { const n = $('#f-date-native'); n.value = toIso(val('f-date')); try { n.showPicker(); } catch { n.focus(); n.click(); } });
  $('#f-date-native').addEventListener('change', e => { if (e.target.value){ $('#f-date').value = fmtDate(e.target.value); refreshAll(); } });
  $('#fill-writers').addEventListener('click', () => { const n = [val('f-artist'), ...state.featured].filter(Boolean); if (!n.length) return toast('Add the artists first.', 'info'); $('#f-written').value = joinNames(n); refreshAll(); });
  $('#pv-play').addEventListener('click', () => { const f = readForm(); playSrc(isUrl(f.mp3) ? f.mp3 : state.localAudio, 'preview'); });
  $('#code-toggle').addEventListener('click', () => $('#code-panel').classList.toggle('open'));
  $('#copy-code').addEventListener('click', copyCode);
  $('[data-copy]').addEventListener('click', copyCode);
  $('[data-reset]').addEventListener('click', () => $('#reset-form').click());
  $('#reset-form').addEventListener('click', async () => { if (state.editing) return cancelEdit(); if (await confirmModal({ title:'Start over?', ico:'rotate-ccw', body:'<p>This clears every field in the form.</p>', ok:'Clear form', testid:'reset-confirm-modal' })) resetForm(); });
  $('#publish').addEventListener('click', publish);
  document.addEventListener('click', e => { const b = e.target.closest('.mode-seg button'); if (b) setMode(b.dataset.mode); });
  $('#release-clear').addEventListener('click', () => { $('#f-release').value = ''; refreshAll(); });
  $('#f-release').addEventListener('change', e => { if (e.target.value && !val('f-date')){ $('#f-date').value = fmtDate(e.target.value.slice(0, 10)); refreshAll(); } });
  $('#cat-reorder').addEventListener('click', startReorder);
  $('#ro-cancel').addEventListener('click', cancelReorder);
  $('#ro-save').addEventListener('click', saveReorder);
  $('#cat-list').addEventListener('click', e => { const b = e.target.closest('[data-mv]'); if (b) moveRow(b); });
  $('#new-artist').addEventListener('click', () => openArtistDrawer());
  $('#art-fix-btn').addEventListener('click', fixBannerPositions);
  wnBind();
  $('#open-bulk').addEventListener('click', openBulk);
  $('#art-grid').addEventListener('click', e => {
    if (e.target.closest('[data-open-settings]')) return openSettings();
    const b = e.target.closest('[data-aact]'); if (!b) return;
    const a = state.roster.find(x => x.id === b.dataset.id); if (!a) return;
    if (b.dataset.aact === 'edit') openArtistDrawer(a); else deleteArtist(a);
  });
  setInterval(() => {
    const rel = localToIso(val('f-release')), left = rel && countdown(rel);
    if (!left !== $('#pv-count').hidden) renderPreview(); else if (left) $('#pv-left').textContent = left;
    $$('[data-countdown]').forEach(el => { const l = shortLeft(el.dataset.countdown), t = el.querySelector('.cd-t') || el; t.textContent = l ? `Drops in ${l}` : 'Out now'; el.classList.toggle('out', !l); });
  }, 1000);
  $('#cancel-edit').addEventListener('click', cancelEdit);
  $$('.tab').forEach(t => t.addEventListener('click', () => switchView(t.dataset.view)));
  $('#side-new').addEventListener('click', () => { const b = $('[data-testid="tab-compose"]'); if (b) b.click(); });
  $$('.build-val').forEach(el => { el.textContent = BUILD; });
  $('#open-settings').addEventListener('click', openSettings);
  $('#open-drafts').addEventListener('click', openDrafts);
  $('#open-prs').addEventListener('click', openPrPanel);
  $('#open-review').addEventListener('click', openReview);
  wireJukeHost();
  wireScan();
  $('#pv-exit').addEventListener('click', exitPreview);
  $('#pv-tour').addEventListener('click', () => startTour(true));
  $$('.sub-nav [data-go]').forEach(b => b.addEventListener('click', () => switchView(b.dataset.go)));
  $('#rv-alert-open').addEventListener('click', openReview);
  $('#rv-alert-close').addEventListener('click', () => { $('#rv-alert').hidden = true; });
  $('#open-search').addEventListener('click', openSearch);
  document.addEventListener('keydown', e => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k' && !e.target.closest('.p-md')){ e.preventDefault(); openSearch(); } });
  $('#art-search').addEventListener('input', renderArtists); $('#proj-search').addEventListener('input', renderProjects);
  window.addEventListener('storage', paintDraftCount);
  $('#conn').addEventListener('click', openSettings);
  $('#ro-connect').addEventListener('click', openSettings);
  $('#new-song').addEventListener('click', () => { if (state.editing) exitEdit(); switchView('compose'); });
  $('#cat-refresh').addEventListener('click', async () => { const b = $('#cat-refresh'); b.firstElementChild.classList.add('spin'); await Promise.all([loadCatalog(), loadRoster()]); toast('Catalog refreshed.', 'ok', 1800); });
  ['cat-search','cat-artist','cat-genre','cat-sort'].forEach(id => $('#' + id).addEventListener('input', renderCatalog));
  $('#cat-grid').addEventListener('click', e => {
    if (e.target.closest('[data-open-settings]')) return openSettings();
    const a = e.target.closest('[data-act]'), card = e.target.closest('.song'); if (!a || !card) return;
    const s = state.catalog.songs[+card.dataset.i]; if (!s) return;
    if (a.dataset.act === 'play'){ if (!s.mp3) return toast('No audio link on this song.', 'bad'); playSrc(s.mp3, card.dataset.key); }
    if (a.dataset.act === 'edit') startEdit(s);
    if (a.dataset.act === 'dup') duplicateSong(s);
    if (a.dataset.act === 'pin') pinSong(s);
    if (a.dataset.act === 'delete') deleteSong(s);
  });
  document.addEventListener('keydown', e => { if ((e.metaKey || e.ctrlKey) && e.key === 'Enter' && state.view === 'compose'){ e.preventDefault(); publish(); } });
  window.addEventListener('resize', moveInd);
  window.addEventListener('beforeunload', writeDraft);
}

/* ---------- boot ---------- */
function boot(){
  wire(); wireGate(); wireHome(); wireMod(); wireShell(); icons();
  const d0 = safeJSON(localStorage.getItem(DRAFT_KEY));
  fillForm(d0);
  setMode(cfg.mode === 'live' ? 'live' : 'pr');
  refreshAll(); paintDraft(); moveInd(); paintModelBtn();
  if (document.fonts) document.fonts.ready.then(moveInd);
  if (hadOldToken){ saveCfg(); toast('Your old saved GitHub token was removed from this device. Sign in with your passcode instead.', 'info', 6000); }
  gateHash().then(checkSession).then(() => { signinNotice(); if (gated()) return; reloadAll(); if (isAdmin()) checkActivityAlert(); maybeWhatsNew(); if (isIcon()) setTimeout(() => startTour(), 1500); });
  setInterval(() => { if (!HOST.visible()) return; if (isAdmin()){ loadPRs(); loadIconAdmin(); } else if (isIcon()) loadPRs(); }, 60000);
}
/* used by the in-place editors: same reading, checking and saving as the M.A.D. window, without its screens */
const INE = {
  role: () => signedIn() ? state.auth.role : '', id: () => String(state.auth.artistId || ''),
  check: () => checkSession(),
  passcode: async p => setAuth(await authReq('POST', { passcode: p })),
  icon: async t => setAuth(await authReq('POST', { access_token: t }, '/icon-session')),
  upload: (f, kind) => cloudUpload(f, kind, () => {}),
  model: () => ({ sections: MODEL_SECTIONS, meas: MEAS }),
  idOf: (t, n) => { const x = (t === 'model' ? state.models : state.roster).find(a => normKey(a.name) === normKey(n)); return x ? String(x.id) : ''; },
  genres: GENRES, moods: MOODS, cats: BLOG_CATS,
  async load(type){ const need = { song:[loadRoster, loadCatalog, loadLyrics], album:[loadRoster, loadCatalog], lyrics:[loadCatalog, loadLyrics], artist:[loadRoster], model:[loadModels], post:[loadPosts], news:[loadWN] }[type]; for (const f of need) await f(); },
  posts: () => state.posts.map(p => ({ id:p.id, title:p.title, date:p.date })),
  get(type, ref){
    if (type === 'album') return { h:{ name:ref.name || '' }, v:{ name:ref.name || '', picks:[...(ref.picks || [])] } };
    if (type === 'song' && ref.new) return { h:null, v:{ artist:isIcon() ? myName() : ref.artist || '', genre:'', explicit:false } };
    if (type === 'song' || type === 'lyrics'){
      const L = state.catalog.songs, s = L.find(x => normKey(x.title) === normKey(ref.title) && normKey(x.artist) === normKey(ref.artist)) || (L.filter(x => normKey(x.title) === normKey(ref.title)).length === 1 && L.find(x => normKey(x.title) === normKey(ref.title))); if (!s) return null;
      if (type === 'lyrics'){ const b = findLyric(s); return { h:{ s, b }, v:{ text: b ? b.lines.map(l => l.text).join('\n') : '' } }; }
      return { h:s, v:{ title:s.title, artist:s.artist, featuring:splitNames(s.featuring).join(', '), genre:s.genre, mood:s.mood, date:s.date, album:s.album, writtenBy:s.writtenBy, producer:s.producer, mixer:s.mixer, videographer:s.videographer, cover:s.cover, mp3:s.mp3, video:s.video, bio:s.bio, label:s.label, release:s.release, explicit:!!s.explicit, exclusive:!!s.exclusive, treeshchoice:!!s.treeshchoice } };
    }
    if (type === 'artist'){ if (!ref.id) return { h:null, v:{ role:'Music Artist', bgPos:'center center' } }; const a = state.roster.find(x => String(x.id) === String(ref.id)); return a && state.rosterRaw[a.id] ? { h:a, v:{ name:a.name, role:a.role, location:a.location, state:a.state, birthday:a.birthday, photo:a.image, bg:a.bg === a.image ? '' : a.bg, bgPos:a.bgPos, bgPosMobile:a.bgPosMobile, bio:a.bio, cashapp:a.cashapp, bgZoom:rawAttrs(state.rosterRaw[a.id])['data-bg-zoom'] || '', bgZoomMobile:rawAttrs(state.rosterRaw[a.id])['data-bg-zoom-mobile'] || '' } } : null; }
    if (type === 'model'){ const m = ref.new ? null : state.models.find(x => String(x.id) === String(ref.id) && (!ref.name || normKey(x.name) === normKey(ref.name))) || state.models.find(x => normKey(x.name) === normKey(ref.name)); if (!m && !ref.new) return null; const v = { photos: m ? m.photos.map(p => ({ ...p })) : [], headshot: m ? m.headshot : '' }; MODEL_KEYS.forEach(k => { v[k] = m ? m[k] || '' : ''; }); MEAS.forEach(([k]) => { v['mm-' + k] = m && m.meas[k] != null ? showMeas(m.meas[k], 'in', k === 'height') : ''; }); return { h:m, v }; }
    if (type === 'post'){ const p = state.posts.find(x => x.id === ref.id); return p ? { h:p, v:{ title:p.title, subtitle:p.subtitle, author:p.author, category:p.category, tags:(p.tags || []).join(', '), hero:p.hero, md:p.md } } : ref.new ? { h:null, v:{ author:'Treesh', category:"What's New" } } : null; }
    if (type === 'news'){ const d = wnNorm(JSON.parse(state.wn.base)), q = d.popups[ref.id], p = q && q.mode !== 'code' ? q : WN_BUILTIN.popups[ref.id]; return p ? { h:{ id:ref.id, p }, v:{ title:p.title, sub:p.sub, items:(p.items || []).map(i => ({ ...i })) } } : null; }
  },
  remap(old, text){
    const T = text.split(/\r?\n/).map(x => x.replace(/\s+/g, ' ').trim()).filter(Boolean), n = old.length, m = T.length, D = Array.from({ length:n + 1 }, () => new Uint16Array(m + 1));
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) D[i][j] = old[i].text === T[j] ? D[i + 1][j + 1] + 1 : Math.max(D[i + 1][j], D[i][j + 1]);
    const out = T.map(x => ({ text:x, t:null, explain:'' })), pairs = []; let i = 0, j = 0;
    while (i < n && j < m) if (old[i].text === T[j]) pairs.push([i++, j++]); else if (D[i + 1][j] >= D[i][j + 1]) i++; else j++;
    let a = -1, b = -1; [...pairs, [n, m]].forEach(([x, y]) => { if (x - a === y - b) for (let k = 1; k < x - a; k++) Object.assign(out[b + k], { t:old[a + k].t, explain:old[a + k].explain }); if (x < n) Object.assign(out[y], { t:old[x].t, explain:old[x].explain }); a = x; b = y; });
    return out;
  },
  async save(type, h, v, step){
    if (state.busy) throw new Error('Something is still saving. Try again in a moment.');
    const keep = cfg.mode, need = (ok, m, k) => { if (!ok) throw Object.assign(new Error(m), { field:k }); }, put = o => commitFile({ body:'_Sent from the page on Treesh_', ...o }, step), rep = (raw, next) => t => replaceRaw(t, raw, next);
    cfg.mode = isAdmin() ? 'live' : 'pr'; state.busy = true;
    try {
      if (type === 'song'){
        const featured = splitNames(v.featuring), auto = (a, F) => [a, ...F].map(rosterByName).filter(Boolean).map(r => String(r.id)), was = h ? auto(h.artist, splitNames(h.featuring)) : [], ids = [...new Set([...auto(v.artist, featured), ...(h ? songIds(h) : []).filter(x => !was.includes(x))])];
        const f = { ...v, featured, ids, video:ytId(v.video) }, e = validate(f), k = Object.keys(e)[0]; need(!k, e[k], k);
        need(!isIcon() || ids.includes(INE.id()), `Keep ${myName()} as the main or featured artist, so the song stays on your page.`, 'artist');
        need(h || isUrl(f.mp3), 'Add the audio.', 'mp3'); need(h || isUrl(f.cover), 'Add cover art.', 'cover'); need(h || !state.catalog.songs.some(s => normKey(s.title) === normKey(f.title) && normKey(s.artist) === normKey(f.artist)), `${f.title} is already on Treesh.`, 'title');
        const words = (v.lyrics || '').split(/\r?\n/).map(x => x.trim()).filter(Boolean); if (!h && words.length) state.pendingAlso = [{ path:cfg.lyricsPath, message:`Add lyrics: ${f.title}`, apply: t => insertLyric(t, buildLyricBlock({ title:f.title, artist:f.artist }, words.map(x => ({ text:x, t:null, explain:'' })))) }];
        const L = h && findLyric(h); if (L && (f.title !== h.title || f.artist !== h.artist)) state.pendingAlso = [{ path:cfg.lyricsPath, message:`Rename lyrics: ${f.title}`, apply: t => { const ex = findLyricBlocks(t).find(b => b.raw === L.raw); return ex ? replaceRaw(t, ex.raw, buildLyricBlock({ title:f.title, artist:f.artist }, ex.lines, ex)) : t; } }];
        return await commitChange({ kind:h ? 'edit' : 'add', block:buildBlock(f, h), target:h, title:f.title, artist:[f.artist, ...featured].join(' x ') }, f, step);
      }
      if (type === 'album'){
        need(v.name, 'Name the album.', 'name'); const L = state.catalog.songs, find = x => L.find(s => normKey(s.title) === normKey(x.title) && normKey(s.artist) === normKey(x.artist)), want = v.picks.map(find); need(want.length && !want.includes(undefined), 'One of those songs was renamed or removed. Close this and try again.', 'picks'); need(want.length > 1, 'Pick at least two songs.', 'picks');
        const had = h.name ? L.filter(s => normKey(s.album) === normKey(h.name)) : [], may = s => !isIcon() || mine(s), plan = [...want.filter(s => s.album !== v.name).map(s => [s, v.name]), ...had.filter(s => !want.includes(s)).map(s => [s, ''])]; need(plan.length, 'Nothing has changed yet.'); need(plan.every(([s]) => may(s)), 'Some songs here belong to another artist, so only Treesh admins can change them.', 'picks');
        const edits = plan.map(([s, al]) => { const x = INE.get('song', { title:s.title, artist:s.artist }).v; return [s.raw, buildBlock({ ...x, album:al, featured:splitNames(s.featuring), ids:songIds(s), video:ytId(x.video) }, s)]; });
        return await put({ path:cfg.songsPath, message:`${h.name ? 'Update' : 'New'} album: ${v.name}`, branchKey:`album-${slug(v.name).slice(0, 40)}`, apply: t => edits.reduce((a, [o, n]) => replaceRaw(a, o, n), t) });
      }
      if (type === 'lyrics'){ const lines = INE.remap(h.b ? h.b.lines : [], v.text); need(lines.length, 'Add some lyrics first.', 'text'); return await put({ path:cfg.lyricsPath, message:`${h.b ? 'Update' : 'Add'} lyrics: ${h.s.title} — ${h.s.artist}`, branchKey:`lyrics-${slug(h.s.title).slice(0, 40)}`, apply: t => { const ex = h.b && findLyricBlocks(t).find(b => b.raw === h.b.raw); if (h.b && !ex) throw new Error('Someone changed these lyrics while you were editing. Copy your text, cancel, and open them again.'); const block = buildLyricBlock(h.s, lines, ex); return ex ? replaceRaw(t, ex.raw, block) : insertLyric(t, block); } }); }
      if (type === 'artist'){
        const a = { ...v, role:v.role || 'Music Artist', cashapp:(v.cashapp || '').replace(/^\$/, ''), bio:(v.bio || '').replace(/\r\n/g, '\n').trim(), bg:v.bg || '', bgPosMobile:v.bgPosMobile || '' }, o = rosterByName(a.name || ''); need(a.name, 'Add a name.', 'name'); need(!o || (h && o.id === h.id), `${a.name} already has a page.`, 'name'); need(isUrl(a.photo), 'Add a profile photo.', 'photo'); need(!a.bg || isUrl(a.bg), 'The banner needs a full https:// link.', 'bg');
        a.bgPos = await pctString(a.bgPos || 'center center', a.bg || a.photo, 'desktop'); if (a.bgPosMobile) a.bgPosMobile = await pctString(a.bgPosMobile, a.bg || a.photo, 'mobile');
        const raw = h && state.rosterRaw[h.id], zm = at => { const o = { ...at }; [['data-bg-zoom', v.bgZoom], ['data-bg-zoom-mobile', v.bgZoomMobile]].forEach(([k, z]) => { if (+z > 1) o[k] = z; else delete o[k]; }); return o; }; return await put({ path:cfg.iconsPath, message:`${h ? 'Update' : 'Add'} artist: ${a.name}`, branchKey:`artist-${h ? 'edit-' : ''}${slug(a.name).slice(0, 40)}`, apply: h ? rep(raw, buildArtistBlock({ ...a, id:h.id }, zm(rawAttrs(raw)))) : t => insertArtist(t, buildArtistBlock({ ...a, id:nextArtistId(parseRoster(t)) }, zm({}))) });
      }
      if (type === 'model'){
        const md = { id:h ? h.id : '', meas:{}, photos:v.photos.filter(p => isUrl(p.url)), headshot:v.headshot }; MODEL_KEYS.forEach(k => { md[k] = (v[k] || '').trim(); }); MEAS.forEach(([k, l]) => { const x = (v['mm-' + k] || '').trim(); if (!x) return; const n = h && h.meas[k] != null && x === showMeas(h.meas[k], 'in', k === 'height') ? h.meas[k] : parseMeas(x, 'in', k === 'height'); need(n != null && !isNaN(n), `Check ${l.toLowerCase()}.`, 'mm-' + k); md.meas[k] = n; });
        if (!md.photos.some(p => p.url === md.headshot)) md.headshot = (md.photos[0] || {}).url || ''; md.video = ytId(md.video); md.instagram = md.instagram.replace(/^@?/, md.instagram ? '@' : '');
        const o = state.models.find(x => normKey(x.name) === normKey(md.name)); need(md.name, 'Add a name.', 'name'); need(!o || (h && o.id === h.id), `${md.name} is already on the board.`, 'name'); need(md.meas.height != null, 'Add a height.', 'mm-height'); need(md.photos.length, 'Add at least one photo.', 'photos');
        const raw = h && state.modelsRaw[h.id]; return await put({ path:cfg.modelsPath, create:true, message:`${h ? 'Update' : 'Add'} model: ${md.name}`, branchKey:`model-${slug(md.name).slice(0, 40)}`, apply: t => { if (h) return replaceRaw(t, raw, buildModelBlock(md, rawAttrs(raw))); const B = findModelBlocks(t).sort((x, y) => t.indexOf(x.raw) - t.indexOf(y.raw)); md.id = String(Math.max(0, ...B.map(b => parseInt(b.id, 10) || 0)) + 1); const pos = B.length ? t.lastIndexOf('\n', t.indexOf(B[0].raw) - 1) + 1 : 0; return t.slice(0, pos) + buildModelBlock(md, null) + '\n\n' + t.slice(pos); } });
      }
      if (type === 'post'){ need(v.title, 'Give the post a title.', 'title'); need((v.md || '').trim(), 'Write something first.', 'md'); let id = h ? h.id : slug(v.title).slice(0, 60) || 'post', n = 2; const b0 = id; while (!h && state.posts.some(p => p.id === id)) id = `${b0}-${n++}`; const block = buildPostBlock({ ...v, id, date:h ? h.date : new Date().toISOString(), tags:(v.tags || '').split(',').map(x => x.trim().replace(/^#/, '')).filter(Boolean) }); return await put({ path:cfg.blogPath, create:true, message:`${h ? 'Update' : 'New'} blog post: ${v.title}`, branchKey:`post-${slug(v.title).slice(0, 40)}`, apply: t => h ? replaceRaw(t, h.raw, block) : insertPost(t, block) }); }
      if (type === 'news'){ need(v.title, 'Add a title.', 'title'); const items = v.items.filter(i => i.title); need(items.length, 'Add at least one item.', 'items'); return await put({ path:cfg.wnPath, create:true, message:`What’s New: ${v.title}`, branchKey:'whatsnew', apply: t => { const d = wnNorm(JSON.parse(t || '{}')), q = d.popups[h.id]; d.popups[h.id] = { ...h.p, ...(q || {}), mode:q && q.mode === 'locked' ? 'locked' : 'managed', enabled:true, title:v.title, sub:v.sub || '', items, v:Math.max(+h.p.v || 0, +(q || {}).v || 0) + (v.again ? 1 : 0) }; d.updated = new Date().toISOString(); d.publishedBy = state.auth.login || ''; return wnClean(d); } }); }
    } finally { cfg.mode = keep; state.busy = false; state.pendingAlso = null; }
  }
};
HOST.api = INE;
boot();
})();

  return el; }; })(document,window);
