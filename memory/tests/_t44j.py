# T1 iteration 44: studios launch sheets + song menu: page-behind animation smoothness and panel first-frame
import asyncio, sys, json
from _t43h import *
SAMPLER=r"""(sel)=>new Promise(res=>{const out=[];const t0=performance.now();let clicked=false;
 const step=()=>{const t=performance.now()-t0;const v=document.getElementById('view');const cs=getComputedStyle(v);
   const bd=[...document.querySelectorAll('.pm-bd')].pop();const p=bd&&bd.querySelector('.pm-panel');const pr=p?p.getBoundingClientRect():null;
   out.push([Math.round(t),cs.transform==='none'?'none':cs.transform.replace(/matrix\(|\)/g,'').split(',').map(x=>(+x).toFixed(2)).filter((x,i)=>i==0||i==4).join('/'),(+cs.opacity).toFixed(2),pr?[Math.round(pr.left),Math.round(pr.top)]:null,p?getComputedStyle(p).opacity.slice(0,4):null]);
   if(!clicked){clicked=true;document.querySelector(sel).click();}
   if(t<900) requestAnimationFrame(step); else res(out);};
 requestAnimationFrame(step);})"""
CASES=[('instrum','studios','[data-testid=studios-open-instrum]'),('image','studios','[data-testid=studios-open-image]'),('lyric','studios','[data-testid=studios-open-lyric]'),('songmenu','home','[data-testid^=song-card-menu-button]')]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=EXE)
        ctx,pg,errs=await open_ctx(p,b,True)
        for name,view,sel in CASES:
            await pg.evaluate("()=>{try{closeModal()}catch(e){}}"); await pg.wait_for_timeout(900)
            await pg.evaluate(f"()=>navigate('{view}')"); await pg.wait_for_timeout(1800)
            if not await pg.evaluate(f"()=>!!document.querySelector('{sel}')"): print(name,'MISSING',sel); continue
            await pg.evaluate(f"()=>document.querySelector('{sel}').scrollIntoView({{block:'center'}})"); await pg.wait_for_timeout(400)
            out=await pg.evaluate(SAMPLER,sel)
            # detect jumps: largest frame-to-frame delta in translateX
            xs=[]
            for o in out:
                try: xs.append(float(o[1].split('/')[1]) if o[1]!='none' else 0.0)
                except: xs.append(None)
            d=[abs(xs[i]-xs[i-1]) for i in range(1,len(xs)) if xs[i] is not None and xs[i-1] is not None]
            distinct=len(set(x for x in xs if x is not None))
            print(name,'frames',len(out),'distinctX',distinct,'maxJump',max(d) if d else None,'final',out[-1])
            print('   first frames',out[:6])
            print('   mid',out[len(out)//2-2:len(out)//2+2])
            m=await measure(pg); print('   sheet',m.get('bdtid'),m.get('title'),m.get('panel'),'ncloses',m.get('ncloses'))
            await pg.screenshot(path=f'/tmp/t44_st_{name}.jpg',quality=40,type='jpeg')
            # close animation
            await pg.evaluate("()=>{window.__cl=[];const t0=performance.now();const f=()=>{const t=performance.now()-t0;window.__cl.push([Math.round(t),getComputedStyle(document.getElementById('view')).transform.replace(/matrix\\(|\\)/g,'').split(',').map(x=>(+x).toFixed(1))[4]]);if(t<800)requestAnimationFrame(f)};requestAnimationFrame(f)}")
            await pg.locator('[data-testid=popup-close]:visible').last.click(); await pg.wait_for_timeout(1000)
            cl=await pg.evaluate("()=>window.__cl"); print('   close X samples',[c for i,c in enumerate(cl) if i%5==0])
        print('ERRS',errs)
asyncio.run(main())
