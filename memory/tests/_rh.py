import asyncio,re
from _mad import *
from _ine import form,save
PIC='https://ik.imagekit.io/treesh/IMG_7235.png'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE)
    # rhymes
    for w,h in ((390,844),(1440,900)):
      c,g=await app(b,w,h,Repo(),role='user'); await g.evaluate("lsFetchRhymes=async w=>['flow','know','though','glow','show']"); await g.evaluate('openLyricBlank()'); await g.wait_for_timeout(800)
      await g.locator('#ls-write').click(); await g.keyboard.press('Control+A'); await g.keyboard.press('Delete')
      for l in ['[Verse 1]','I been on the road with the flow','Everybody saying that they know','Writing every night','Under city light','[Verse 2]','Counting all my money','Nothing here is funny']+['la la line %d go'%i for i in range(18)]: await g.keyboard.type(l); await g.keyboard.press('Enter')
      B="(()=>{const p=document.querySelector('#ls-rhyme-pop'),s=getSelection().getRangeAt(0),t=document.querySelector('#ls-write'),c=lsCaretPx(t),o=t.getBoundingClientRect(),r=p.getBoundingClientRect();return [p.classList.contains('hidden'),Math.round(r.top-(o.top+c.top+c.lh)),Math.round(o.bottom-r.bottom)]})()"
      await g.keyboard.type('let it go'); await g.wait_for_timeout(700); print(w,'pop [hidden, gap below line, room]',await g.evaluate(B)); await g.keyboard.press('Control+Home'); await g.keyboard.press('ArrowDown'); await g.keyboard.press('End'); await g.keyboard.type(' so'); await g.wait_for_timeout(700); print('  near top',await g.evaluate(B))
      await T(g,'ls-rhymes-btn').click(); await g.wait_for_timeout(400); await T(g,'ls-rhyme-float').click(); await T(g,'ls-rhyme-hl').click(); await g.wait_for_timeout(700); print('  inline',await T(g,'ls-rhymes-inline').is_visible(),'pop hidden',await g.evaluate("document.querySelector('#ls-rhyme-pop').classList.contains('hidden')")); print('  colours',await g.evaluate("[...CSS.highlights].filter(x=>x[0].startsWith('lrh')).map(x=>x[0]+':'+[...x[1]].slice(0,7).map(String).join(','))")); await g.screenshot(path=f'/app/test_reports/ly_{w}.png')
      print('  tools same row',await g.evaluate("new Set([...document.querySelectorAll('.lsx-tools > button')].filter(b=>b.offsetWidth).map(b=>Math.round(b.getBoundingClientRect().top))).size"),g.er); await c.close()
    await b.close()
asyncio.run(main())
