"""mad.html -> single_html/chunks/mad.js: the whole M.A.D. tool, mounted in a shadow root inside the Treesh app. Returns a content hash."""
import re, json, hashlib, os
M='/app/memory/'; OUT='/app/single_html/chunks/mad.js'
def build():
    h=open(M+'mad.html',encoding='utf-8').read()
    def one(s,a,b,n=1):
        assert s.count(a)==n,(s.count(a),a[:90]); return s.replace(a,b)
    a=h.index('<style>')+7; z=h.index('</style>',a); css=h[a:z]
    css=one(css,'body{min-height:100vh;overflow-x:hidden}','mad-body{min-height:100vh}')
    css=re.sub(r':root\b','mad-html',css)
    css=re.sub(r'(?<![\w.#\-])(html|body)(?=[\s,.:\[{>])',r'mad-\1',css)
    css=re.sub(r'(?<![\w.#\-])mad-mad-','mad-',css)
    css=re.sub(r'env\(safe-area-inset-top[^)]*\)','0px',css); css=re.sub(r'100d?vh',lambda m:'calc('+m.group(0)+' - env(safe-area-inset-top,0px))',css)
    css=''':host{all:initial;position:fixed;top:0;right:0;bottom:0;left:0;z-index:25;display:block;contain:layout style}
:host([hidden]){display:none}
mad-html,mad-body{display:block}
mad-html{position:fixed;inset:0;overflow:hidden auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}
mad-body{outline:0;position:relative}
'''+css+'''
.mad-exit{flex:none;order:-2}
.side .mad-back{display:flex;align-items:center;gap:12px;width:100%;margin:0 0 14px;padding:10px 12px;border-radius:14px;font-size:14px;font-weight:700;color:var(--muted);transition:background-color .2s,color .2s}
.side .mad-back:hover{background:rgba(255,255,255,.06);color:#fff}
@media (min-width:1024px){.mad-exit{display:none}}
@media (max-width:1023px){.side .mad-back,.top-logo{display:none !important}}
mad-html,mad-html mad-body,.gate{background:none !important}
#ambient,.glowfield,.grain,.ui-peek,.mad-exit,.side .brand,.side .mad-back,.top-logo{display:none !important}
mad-html{overflow:hidden !important}
mad-html mad-body{display:flex;flex-direction:column;height:100%;min-height:0 !important;padding:0 !important}
mad-html mad-body .topbar,mad-html mad-body .side{position:relative !important;inset:auto !important;flex:none;transform:none !important;animation:none !important;background:none !important;box-shadow:none !important;backdrop-filter:none !important;-webkit-backdrop-filter:none !important;border:0 !important;border-radius:0 !important;margin:0 !important}
mad-html mad-body .topbar{order:0;padding:6px 16px !important;z-index:42}
mad-html mad-body .side{order:1;width:auto !important;display:block !important;padding:0 12px !important;border-bottom:1px solid var(--stroke) !important;z-index:31}
mad-html mad-body .side .tabs{display:flex !important;flex-direction:row !important;gap:4px;overflow:auto hidden;scrollbar-width:none}
mad-html mad-body .side .tab,mad-html mad-body .side .tab.active{flex:1 0 auto !important;flex-direction:row !important;justify-content:center !important;gap:8px;min-height:48px;padding:0 14px !important;border-radius:0 !important;background:none !important;box-shadow:none !important;font-size:0 !important;color:var(--muted)}
mad-html mad-body .side .tab::after{content:attr(data-short) !important;display:block !important;font-size:15px !important;font-weight:700}
mad-html mad-body .side .tab.active{color:var(--text) !important;box-shadow:inset 0 -3px 0 var(--purple) !important}
mad-html mad-body .side>:not(.tabs){display:none !important}
mad-html mad-body>main{order:2;position:relative !important;inset:auto !important;flex:1 1 auto;width:100%;height:auto !important;min-height:0;overflow:hidden auto !important;overscroll-behavior:contain;padding:16px 16px 32px !important}
mad-html mad-body .preview-col,mad-html mad-body .lyr-side,mad-html mad-body .proj-prev{top:0}
mad-html mad-body .dock,mad-html mad-body .reorder-bar,mad-html mad-body #rv-alert{bottom:12px !important}
mad-html mad-body .sub-nav{top:0 !important;transform:none !important;opacity:1 !important;pointer-events:auto !important}
mad-html .field label,mad-html label{max-width:100%}
mad-html .studio{background:none !important} mad-html mad-body:has(.studio:not([hidden]))>:is(main,.side,.topbar){visibility:hidden}
:host(.is-light) mad-html{--text:#17131f;--muted:rgba(23,19,31,.74);--dim:rgba(23,19,31,.6);--stroke:rgba(23,19,31,.2);--stroke-faint:rgba(23,19,31,.12);--bg0:#fff;--bg1:#fff;--bg2:#eeebf3;--purple-2:#7412d6}
:host(.is-light) :is(input,textarea,select){color:var(--text) !important} :host(.is-light) ::placeholder{color:var(--muted) !important;opacity:1}
:host(.is-light) :is(.modal,.drawer,.top-right,.toast,.lr-menu){background:#fff !important}
'''
    b0=h.index('<body'); b0=h.index('>',b0)+1; s0=h.index("<script>\n'use strict';",b0); s1=h.index('</script>',h.index('boot();\n})();',s0)); tail=h[s1+9:h.index('</body>',s1)]
    html=h[b0:s0]+tail
    html=one(html,'<nav class="tabs" id="tabs"','<button type="button" class="mad-back press" data-mad-exit data-testid="mad-back-btn"><i data-lucide="arrow-left"></i>Back to Treesh</button>\n  <nav class="tabs" id="tabs"')
    html=one(html,'<img class="top-logo"','<button type="button" class="icon-btn mad-exit" data-mad-exit aria-label="Back to Treesh" title="Back to Treesh" data-testid="mad-exit-btn"><i data-lucide="arrow-left"></i></button>\n  <img class="top-logo"')
    html=one(html,'<a class="brand" href="https://treesh.app"','<a class="brand" href="#" data-mad-exit')
    js=h[s0+len("<script>\n'use strict';\n"):s1]
    js=one(js,'const icons = () => window.lucide && window.lucide.createIcons();','const icons = () => HOST.icons();')
    js=one(js,'async function checkUpdate(){\n','async function checkUpdate(){\n  return;\n')
    js=one(js,'function sbToken(){\n','function sbToken(){\n  return HOST.tk || null;\n')
    js=one(js,"if (lastRole && lastRole !== 'applicant' && !signedIn()) return location.reload();","")
    js=one(js,"team: location.hash === '#team' || sessionStorage.getItem('mad_team') === '1'","team: !!HOST.team")
    js=one(js,'setInterval(() => { if (isAdmin()){ loadPRs();','setInterval(() => { if (!HOST.visible()) return; if (isAdmin()){ loadPRs();')
    js=one(js,"document.querySelector('meta[name=\"mad-build\"]').content",json.dumps(re.search(r'<meta name="mad-build" content="([^"]*)"',h).group(1)))
    js=re.sub(r'(?<![\w.])innerHeight\b','HOST.h()',js); js=re.sub(r'(?<![\w.])innerWidth\b','HOST.w()',js); js=one(js,'r = btn.getBoundingClientRect();','r = HOST.rect(btn);'); js=one(js,'const r = el.getBoundingClientRect(), pad = 8','const r = HOST.rect(el), pad = 8')
    js=js.replace('Open M.A.D. on treesh.app.','It works on treesh.app.')
    api=open(M+'mad_inline.js',encoding='utf-8').read()+'''HOST.api = INE;
boot();
})();'''
    i=js.rindex('boot();\n})();'); js=js[:i]+api+js[i+len('boot();\n})();'):]
    rt=open(M+'mad_runtime.js',encoding='utf-8').read()
    out=rt.replace('__MAD_CSS__',json.dumps(css,ensure_ascii=False)).replace('__MAD_HTML__',json.dumps(html,ensure_ascii=False)).replace('/*__MAD_CODE__*/',js)
    os.makedirs(os.path.dirname(OUT),exist_ok=True); open(OUT,'w',encoding='utf-8').write(out)
    return hashlib.sha1(out.encode()).hexdigest()[:10]
if __name__=='__main__': print(build(),os.path.getsize(OUT))
