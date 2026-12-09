"""python3 lazy_prep.py -> /tmp/lz_in.json for lazy_analyze.js (from the built index.html)"""
import json, re, sys
M='/app/memory/'
s=open('/app/single_html/index.html',encoding='utf-8').read()
hook='/* ---------- boot hook (called from init) ---------- */'
hi=s.index(hook); a=s.rindex('\n<script>\n',0,hi)+len('\n<script>\n'); b=s.index('\n</script>',hi)
a0=s.rindex('\n<script>\n',0,a-20)+len('\n<script>\n'); b0=s.index('\n</script>',a0)
main=s[a0:b0]+'\n;\n'+s[a:b]
CH=json.load(open(M+'lazy_chunks.json'))
out={'main':main,'chunks':{}}
for name,spec in CH.items():
    rs=[]
    for f in spec['files']:
        t=open(M+f,encoding='utf-8').read(); i=main.find(t)
        if i<0 or main.find(t,i+1)>=0: print('file not unique/found',f); sys.exit(1)
        rs.append({'text':t})
    for st,en in spec.get('core',[]):
        i=main.find(st); j=main.find(en,i)
        if i<0 or j<0 or main.count(st)!=1: print('core marker',st[:40],i,j,main.count(st)); sys.exit(1)
        rs.append({'st':st,'en':en})
    out['chunks'][name]=rs
json.dump(out,open(sys.argv[1] if len(sys.argv)>1 else '/app/memory/tests/lz_in.json','w'))
print('ok',len(main))
