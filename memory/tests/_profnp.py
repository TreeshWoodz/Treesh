import asyncio, json, sys, collections
from playwright.async_api import async_playwright
from _perfnp import EXE, INIT
def agg(prof, top=22):
    nodes={n['id']:n for n in prof['nodes']}
    dt=prof.get('timeDeltas',[]); smp=prof.get('samples',[])
    self_t=collections.Counter(); tot=collections.Counter()
    parent={}
    for n in prof['nodes']:
        for c in n.get('children',[]): parent[c]=n['id']
    for i,s in enumerate(smp):
        d=dt[i]/1000 if i<len(dt) else 0
        n=nodes[s]; cf=n['callFrame']; self_t[(cf['functionName'] or '(anon)')+':'+str(cf['lineNumber'])]+=d
        seen=set(); x=s
        while x in nodes:
            cf=nodes[x]['callFrame']; k=cf['functionName'] or '(anon)'
            if k not in seen: tot[k]+=d; seen.add(k)
            x=parent.get(x)
            if x is None: break
    print(' SELF', [(k,round(v)) for k,v in self_t.most_common(top)])
    t=0; chains=collections.Counter()
    for i,s_ in enumerate(smp):
        d=dt[i]/1000 if i<len(dt) else 0; t+=d
        cf=nodes[s_]['callFrame']
        if cf['functionName'] in ('pf','getClientRects','getBoundingClientRect','get offsetHeight','get offsetWidth','getComputedStyle','elementsFromPoint','get scrollHeight','get clientHeight'):
            ch=[]; x=parent.get(s_)
            while x in nodes and len(ch)<6:
                c=nodes[x]['callFrame']; ch.append((c['functionName'] or 'anon')+':'+str(c['lineNumber'])); x=parent.get(x)
            chains[(int(t//100)*100, cf['functionName'], ' < '.join(ch))]+=d
    for k,v in sorted(chains.items()):
        if v>4: print('  LAYOUT', k, round(v))
    print(' TOTAL', [(k,round(v)) for k,v in tot.most_common(top) if k not in ('(root)','(program)','(idle)')][:top])
async def main():
    rate=float(sys.argv[1]) if len(sys.argv)>1 else 4
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        ctx=await b.new_context(viewport={'width':390,'height':844}, has_touch=True, is_mobile=True, device_scale_factor=2)
        await ctx.add_init_script(INIT)
        pg=await ctx.new_page(); await pg.goto('http://localhost:3000/'); await pg.wait_for_timeout(4000)
        await pg.evaluate("()=>{ playSong(SONGS[3],SONGS); }"); await pg.wait_for_timeout(1500)
        cdp=await ctx.new_cdp_session(pg); await cdp.send('Emulation.setCPUThrottlingRate',{'rate':rate})
        await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval',{'interval':200})
        await cdp.send('Profiler.start'); await pg.tap('[data-testid=mini-player-expand-button]'); await pg.wait_for_timeout(1200)
        pr=(await cdp.send('Profiler.stop'))['profile']; print('OPEN'); agg(pr)
        await pg.wait_for_timeout(800)
        await cdp.send('Profiler.start'); await pg.tap('[data-testid=now-playing-close-button]'); await pg.wait_for_timeout(1000)
        pr=(await cdp.send('Profiler.stop'))['profile']; print('CLOSE'); agg(pr)
        await b.close()
asyncio.run(main())
