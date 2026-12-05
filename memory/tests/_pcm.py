import asyncio
from playwright.async_api import async_playwright
from t11_queue import EXE, URL, INIT
R=[0,0]
def ck(n,c,x=''):
  R[0 if c else 1]+=1; print(('PASS ' if c else 'FAIL ')+n, '' if c else x)
async def run(b,tag,vp,mob):
    ctx=await b.new_context(viewport=vp,is_mobile=mob,has_touch=mob); await ctx.add_init_script(INIT); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
    await pg.goto(URL); await pg.wait_for_timeout(4500)
    src=await pg.evaluate("""()=>{ const c=document.createElement('canvas'); c.width=400; c.height=400; const x=c.getContext('2d'); x.fillStyle='#3366ff'; x.fillRect(0,0,400,400); return c.toDataURL(); }""")
    await pg.evaluate("(s)=>openCoverStudio(s,'Test',true,{aspect:1})",src); await pg.wait_for_timeout(1800)
    ck(f'{tag} no separate stickers tab',await pg.locator('#modal2 [data-ps-tool="stickers"].ps-tool').count()==0)
    t=pg.locator('#modal2 .ps-tool[data-ps-tool="text"]'); ck(f'{tag} combined tab label',(await t.inner_text()).strip()=='Text & Stickers',await t.inner_text())
    await t.click(); await pg.wait_for_timeout(700)
    ck(f'{tag} pane has text + emoji + pack + add image',await pg.locator('[data-testid=ps-text-panel]').count()==1 and await pg.locator('[data-testid=ps-text-stickers] .ps-pack button').count()>0 and await pg.locator('[data-testid=ps-add-photo]').count()==1 and await pg.locator('[data-testid=ps-text-stickers] [data-ps-emoji]').count()>0)
    n0=await pg.evaluate("()=>_cv.layers.length")
    await pg.locator('[data-testid=ps-text-stickers] .ps-pack button').first.click(); await pg.wait_for_timeout(600)
    ck(f'{tag} pack sticker adds layer',await pg.evaluate("()=>_cv.layers.length")==n0+1)
    await pg.locator('[data-testid=ps-text-stickers] [data-ps-emoji]').first.click(); await pg.wait_for_timeout(600)
    ck(f'{tag} emoji adds layer',await pg.evaluate("()=>_cv.layers.length")==n0+2)
    await pg.evaluate("()=>psTool('stickers')"); await pg.wait_for_timeout(500)
    ck(f'{tag} old stickers route lands on combined tab',await pg.evaluate("()=>_cv.tool")=='text' and await pg.locator('[data-testid=ps-text-stickers] .ps-pack').count()==1)
    await pg.screenshot(path=f'/app/memory/tests/_pcm_{tag}.jpg',quality=40)
    ck(f'{tag} no errors',not errs,errs); await ctx.close()
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE)
    await run(b,'m',{'width':390,'height':844},True); await run(b,'d',{'width':1440,'height':900},False)
    await b.close(); print('RESULT',R[0],'pass',R[1],'fail')
asyncio.run(main())
