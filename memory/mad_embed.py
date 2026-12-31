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
    css=''':host{all:initial;position:fixed;inset:env(safe-area-inset-top,0px) 0 0;background:#0a0a0b;box-shadow:0 -90px 0 90px #0a0a0b;z-index:2147480000;display:block;contain:layout style}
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
'''
    b0=h.index('<body'); b0=h.index('>',b0)+1; s0=h.index("<script>\n'use strict';",b0); s1=h.index('</script>',h.index('boot();\n})();',s0)); tail=h[s1+9:h.index('</body>',s1)]
    html=h[b0:s0]+tail
    html=one(html,'<nav class="tabs" id="tabs"','<button type="button" class="mad-back press" data-mad-exit data-testid="mad-back-btn"><i data-lucide="arrow-left"></i>Back to Treesh</button>\n  <nav class="tabs" id="tabs"')
    html=one(html,'<img class="top-logo"','<button type="button" class="icon-btn mad-exit" data-mad-exit aria-label="Back to Treesh" title="Back to Treesh" data-testid="mad-exit-btn"><i data-lucide="arrow-left"></i></button>\n  <img class="top-logo"')
    html=one(html,'<a class="brand" href="https://treesh.app"','<a class="brand" href="#" data-mad-exit')
    js=h[s0+len("<script>\n'use strict';\n"):s1]
    js=one(js,'const icons = () => window.lucide && window.lucide.createIcons();','const icons = () => HOST.icons();')
    js=one(js,'async function checkUpdate(){\n','async function checkUpdate(){\n  return;\n')
    js=one(js,'const t = sbToken(), old = t && t.exp && t.exp * 1000 < Date.now();','const t = await HOST.token(), old = false; if (!t) return HOST.signIn();')
    js=one(js,'setInterval(() => { if (isAdmin()){ loadPRs();','setInterval(() => { if (!HOST.visible()) return; if (isAdmin()){ loadPRs();')
    js=one(js,"document.querySelector('meta[name=\"mad-build\"]').content",json.dumps(re.search(r'<meta name="mad-build" content="([^"]*)"',h).group(1)))
    js=re.sub(r'(?<![\w.])innerHeight\b','HOST.h()',js); js=one(js,'r = btn.getBoundingClientRect();','r = HOST.rect(btn);'); js=one(js,'const r = el.getBoundingClientRect(), pad = 8','const r = HOST.rect(el), pad = 8')
    js=js.replace('Open M.A.D. on treesh.app.','It works on treesh.app.')
    go=re.search(r'const MAD_GO=`(.*?)`;',open(M+'p9zzr.js',encoding='utf-8').read(),re.S).group(1)
    api='''const VIEWS = ['compose','catalog','lyrics','projects','artists','models','blog','whatsnew'], NEW = { 'new-song':['compose','#new-song'], 'new-artist':['artists','#new-artist'], 'new-model':['models','#new-model'], 'new-post':['blog','#new-post'], bulk:['compose','#open-bulk'] };
HOST.api = { state, go: %s, application: () => takeApplication(), setIcon: () => isAdmin() || isIcon() ? null : iconSignIn(), role: () => state.auth.signedIn ? state.auth.role : '',
  open(k){ if (VIEWS.includes(k)) return switchView(k); if (NEW[k]){ switchView(NEW[k][0]); return $(NEW[k][1]).click(); } const b = $('#open-' + k); if (b) b.click(); } };
boot();
})();'''%go
    i=js.rindex('boot();\n})();'); js=js[:i]+api+js[i+len('boot();\n})();'):]
    rt=open(M+'mad_runtime.js',encoding='utf-8').read()
    out=rt.replace('__MAD_CSS__',json.dumps(css,ensure_ascii=False)).replace('__MAD_HTML__',json.dumps(html,ensure_ascii=False)).replace('/*__MAD_CODE__*/',js)
    os.makedirs(os.path.dirname(OUT),exist_ok=True); open(OUT,'w',encoding='utf-8').write(out)
    return hashlib.sha1(out.encode()).hexdigest()[:10]
if __name__=='__main__': print(build(),os.path.getsize(OUT))
