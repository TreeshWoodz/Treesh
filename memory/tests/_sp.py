import asyncio,glob
from playwright.async_api import async_playwright
from PIL import Image
EXE=[x for x in glob.glob('/pw-browsers/chromium_headless_shell-*/*/*') if x.endswith(('headless_shell','headless-shell'))][-1]
W="""()=>{window.__L=[];const t=setInterval(()=>{const s=document.getElementById('app-splash'),v=document.getElementById('sp-veil');if(!s&&!v&&window.__spT0){__L.push(['gone',Math.round(performance.now()-__spT0)]);clearInterval(t);return}if(window.__spReady&&!window.__r1){window.__r1=1;__L.push(['ready',Math.round(performance.now()-(__spT0||performance.now()))])}if(window.__spLeaving&&v){__L.push([Math.round(performance.now()-__spT0),getComputedStyle(v).backdropFilter])}},60)}"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE)
    for w,h in [(414,896),(1440,900)]:
      g=await b.new_page(viewport={'width':w,'height':h}); await g.add_init_script("("+W+")()"); await g.goto('http://localhost:3000/index.html',wait_until='commit'); im=[]
      for i in range(200):
        if await g.evaluate("!!window.__spLeaving"): break
        await g.wait_for_timeout(15)
      for i in range(5):
        await g.screenshot(path='shots/zs.png'); im.append(Image.open('shots/zs.png').convert('RGB').resize((280,int(280*h/w)))); await g.wait_for_timeout(20)
      await g.wait_for_timeout(1500); print(w,await g.evaluate("__L")); S=Image.new('RGB',(1420,im[0].height)); [S.paste(x,(k*284,0)) for k,x in enumerate(im)]; S.save(f'shots/sp_{w}.png'); await g.close()
    await b.close()
asyncio.run(main())
