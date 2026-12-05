import asyncio, json
from playwright.async_api import async_playwright
from _perfnp import EXE, INIT
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        ctx=await b.new_context(viewport={'width':390,'height':844}, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT)
        pg=await ctx.new_page(); await pg.goto('http://localhost:3000/'); await pg.wait_for_timeout(4000)
        await pg.evaluate("()=>{ playSong(SONGS[3],SONGS); }"); await pg.wait_for_timeout(1500)
        r=await pg.evaluate("""async()=>{ const out={}; const de=document.documentElement, m=document.querySelector('#mini [data-mini-root]');
          const T=async(k,fn)=>{ let best=1e9; for(let i=0;i<5;i++){ await new Promise(r=>setTimeout(r,30)); const t=performance.now(); fn(i); await Promise.resolve(); best=Math.min(best,performance.now()-t); } out[k]=Math.round(best*10)/10; };
          await T('noop',()=>{});
          await T('html new',i=>de.classList.add('zz-test-a'+i));
          await T('html toggle known',i=>de.classList.toggle('zz-test-a1'));
          await T('html known',()=>de.classList.add('np-cover'));
          await T('html known2',()=>de.classList.remove('np-cover'));
          await T('el class new',i=>m.classList.add('zz-q'+i)); await T('el class toggle',i=>m.classList.toggle('zz-q1')); const r=document.createElement('div'); r.className='fixed inset-0'; document.body.appendChild(r); await T('body child class',i=>r.classList.toggle('np-anim'));
          await T('el style',()=>{ m.style.opacity='0.99'; });
          await T('el data',()=>{ m.dataset.zz='1'; });
          return out; }""")
        print(r)
        await b.close()
asyncio.run(main())
