import asyncio,glob
from playwright.async_api import async_playwright
EXE=[x for x in glob.glob('/pw-browsers/chromium_headless_shell-*/*/*') if x.endswith(('headless_shell','headless-shell'))][-1]
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); g=await b.new_page(viewport={'width':414,'height':896}); await g.goto('http://localhost:3000/index.html',wait_until='commit'); await g.wait_for_timeout(7000)
    await g.evaluate("closeModal();state.view='settings';state.settingsTab='access';state.setOpen='';renderView()"); await g.wait_for_timeout(500)
    print(await g.evaluate("""()=>{const B=document.querySelector('.st-b');B.hidden=false;B.closest('.st-sec').classList.add('on');const out=[];
    for(const e of [B.firstElementChild,...B.querySelectorAll('section,.rounded-3xl')].slice(0,4)){const c=getComputedStyle(e);const o={el:e.tagName+'.'+e.className,bg:c.backgroundColor,img:c.backgroundImage.slice(0,120),bf:c.backdropFilter,sh:c.boxShadow.slice(0,60),before:getComputedStyle(e,'::before').content,rules:[]};
     const walk=rs=>{for(const r of rs){if(r.selectorText){try{if(e.matches(r.selectorText)&&/background|backdrop/.test(r.cssText))o.rules.push(r.selectorText.slice(0,260)+' => '+['background','background-color','background-image','backdrop-filter'].map(k=>r.style.getPropertyValue(k)+(r.style.getPropertyPriority(k)?'!':'')).join(' | ').slice(0,200))}catch(x){}}if(r.cssRules)walk(r.cssRules)}};
     for(const s of document.styleSheets){try{walk(s.cssRules)}catch(x){}}out.push(o)}return JSON.stringify(out,null,1)}"""))
    await b.close()
asyncio.run(main())
