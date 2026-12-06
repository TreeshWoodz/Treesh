# iteration_40: why the admin edit pencil is not visible on desktop
import asyncio, json
from playwright.async_api import async_playwright
from t11_queue import EXE, INIT
from t40_verify import DB
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE)
    for vp in [{'width':1440,'height':900},{'width':390,'height':844}]:
      ctx=await b.new_context(viewport=vp); await ctx.add_init_script(INIT)
      ses2={"access_token":"tok_us1","refresh_token":"ref_us1","user":{"id":"us1","email":"s@test.com"}}
      await ctx.add_init_script("if(!sessionStorage.getItem('q')){sessionStorage.setItem('q','1');localStorage.setItem('__mock_sb_db',%s);localStorage.setItem('__mock_sb_session',%s);}"%(json.dumps(json.dumps(DB)),json.dumps(json.dumps(ses2))))
      pg=await ctx.new_page(); await pg.goto('http://localhost:3000/_sbtest.html'); await pg.wait_for_timeout(6500)
      await pg.evaluate("()=>sxOpenProfile('alice')"); await pg.wait_for_timeout(3000)
      print(vp['width'],await pg.evaluate("""()=>{ const e=document.querySelector('[data-testid=user-profile-edit]'); const t=document.querySelector('#sx-root .sx-top-r'); const mo=document.querySelector('#sx-root [data-act=mod-open]');
        const f=x=>{ if(!x) return null; const r=x.getBoundingClientRect(), c=getComputedStyle(x); return [Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(r.height),c.display,c.visibility,c.opacity]; };
        return {edit:f(e), top:f(t), modOpen:f(mo), mod:!!(_sxV&&_sxV.d&&_sxV.d.mod), chain: e? (()=>{ let a=[],x=e; while(x&&x!==document.body){ const c=getComputedStyle(x); if(c.display==='none'||c.visibility==='hidden'||+c.opacity===0) a.push((x.id||x.className).toString().slice(0,50)+':'+c.display+'/'+c.visibility+'/'+c.opacity); x=x.parentElement; } return a; })():null }; }"""))
      vis=await pg.evaluate("()=>[...document.querySelectorAll('[data-act=mod-edit]')].filter(x=>x.getBoundingClientRect().width>0).map(x=>[x.dataset.testid,x.className.slice(0,40),Math.round(x.getBoundingClientRect().left)])")
      print('visible mod-edit',vis)
      ov=await pg.evaluate("()=>{ const t=[...document.querySelectorAll('header *')].filter(x=>x.children.length===0&&/Alice A/.test(x.textContent)); const mm=document.querySelector('header [data-testid*=markup], header [data-act*=mk]'); const f=x=>x&&x.getBoundingClientRect(); const a=f(t[0]), m=f(mm); return a&&m?{title:[a.left,a.right,a.top],mm:[m.left,m.right,m.top],overlap:a.left<m.right&&a.right>m.left&&Math.abs(a.top-m.top)<30, mmid:mm.dataset.testid}:{t:t.length,mm:!!mm}; }")
      print('title/markup overlap',ov)
      if vp['width']==1440:
        h=await pg.evaluate("()=>{ const e=document.elementFromPoint(440,45); const b=e&&e.closest('button'); return b&&[b.outerHTML.slice(0,200)]; }"); print('at pencil',h)
        await pg.mouse.click(440,45); await pg.wait_for_timeout(1200)
        print('mod panel after pencil click',await pg.locator('[data-testid=mod-quick-action-limits]').count())
      loc=pg.locator('[data-act=mod-edit]:visible')
      if await loc.count():
        await loc.first.click(); await pg.wait_for_timeout(1000)
        print('mod panel after pencil click',await pg.locator('[data-testid=mod-quick-action-limits]').count())
      await ctx.close()
    await b.close()
asyncio.run(main())
