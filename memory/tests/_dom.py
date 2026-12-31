import asyncio
from _t43h import async_playwright, EXE, open_ctx
Q="""()=>{const f=e=>{const r=e.getBoundingClientRect(),c=getComputedStyle(e);return e.tagName+' '+(e.dataset.testid||'')+' .'+(e.getAttribute('class')||'').slice(0,110)+' '+[r.left,r.top,r.width,r.height].map(Math.round)+' '+c.position+' '+c.overflow+' b='+getComputedStyle(e,'::before').content+' a='+getComputedStyle(e,'::after').content};const L=[];document.querySelectorAll('header .topbar-surface > *:first-child, header .topbar-surface > *:first-child *, aside *, #mobile-nav [data-act*=profile], #mobile-nav [data-act*=profile] *, header [data-act*=profile]').forEach(e=>{if(!e.getClientRects().length)return;const t=e.dataset.testid||'';if(/logo|brand|profile|avatar|account/i.test(t+(e.getAttribute('class')||'')+(e.dataset.act||''))||(e.tagName==='IMG')||e.matches('header .topbar-surface > *:first-child, header .topbar-surface > *:first-child *, #mobile-nav *'))L.push(f(e)+'  < '+(e.parentElement.dataset.testid||e.parentElement.className.toString().slice(0,60)))});return L.slice(0,26)}"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE)
    for m in (True,False):
      ctx,pg,er=await open_ctx(p,b,m); await pg.evaluate("()=>navigate('library')"); await pg.wait_for_timeout(1200); print('==',m); [print(x) for x in await pg.evaluate(Q)]
    await b.close()
asyncio.run(main())
