# T1 iteration 43 helper: signed-in mock context + popup (msh sheet) measurement
import asyncio, sys, json
from modpow import db, init, EXE
from playwright.async_api import async_playwright
PROF={"nickname":"Alice A","username":"alice","usernameSynced":"alice","birthday":"1990-01-01"}
async def open_ctx(p,b,mob=True):
    vp=p.devices['iPhone 13'] if mob else {'viewport':{'width':1440,'height':900}}
    ctx=await b.new_context(**vp); await ctx.add_init_script(init(db(),'ua1','a@test.com',PROF))
    pg=await ctx.new_page(); errs=[]
    pg.on('pageerror',lambda e:errs.append('PAGEERR '+str(e)[:200]))
    pg.on('console',lambda m:errs.append('CONSOLE '+m.text[:200]) if m.type=='error' else None)
    await pg.goto('http://localhost:3000/_sbtest.html'); await pg.wait_for_timeout(4500)
    await pg.evaluate("()=>{try{closeModal();}catch(e){}}")
    return ctx,pg,errs
MEASURE=r"""()=>{
 const vis=e=>e&&e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden'&&+getComputedStyle(e).opacity>0.05;
 const bds=[...document.querySelectorAll('.pm-bd')].filter(vis); if(!bds.length) return {open:false};
 const bd=bds[bds.length-1], p=bd.querySelector(':scope > .pm-panel')||bd.querySelector('.pm-panel'); if(!p) return {open:true,nopanel:true,bdtid:bd.dataset.testid};
 const r=p.getBoundingClientRect(); const tops=[...p.querySelectorAll('.msh-top')].filter(vis);
 const closes=[...p.querySelectorAll('[data-act$="close"],[aria-label="Close"],[aria-label="close"],[data-act="modal-close"]')].filter(b=>vis(b)&&!b.closest('.msh-hide')&&b.getBoundingClientRect().width>0);
 const top=tops[0]; const tt=top&&top.querySelector('.msh-t'); const ic=top&&top.querySelector('.msh-ic, svg, img');
 const hd=document.querySelector('#app .gl-main > header, #app header'), nv=document.getElementById('mobile-nav');
 const R=e=>{ if(!vis(e)) return null; const q=e.getBoundingClientRect(); return [Math.round(q.top),Math.round(q.bottom),Math.round(q.left),Math.round(q.right)]; };
 const titleLike=[...p.querySelectorAll('h1,h2,h3,h4')].filter(e=>vis(e)&&!e.closest('.msh-hide')).map(e=>e.textContent.trim().slice(0,40));
 const over=[...p.querySelectorAll('*')].filter(e=>{ if(!vis(e)) return false; const q=e.getBoundingClientRect(); return q.width>0&&(q.right>r.right+2||q.left<r.left-2)&&!e.closest('.overflow-x-auto,.no-scrollbar,[class*="scroll-x"],.msh-hide')&&getComputedStyle(e).position!=='fixed'; }).slice(0,4).map(e=>(e.dataset.testid||e.className||e.tagName).toString().slice(0,40));
 const sc=p.querySelector('.msh-scroll'); const cs=getComputedStyle(bd), ps=getComputedStyle(p), ts=top?getComputedStyle(top):null;
 const view=document.getElementById('view'); const vt=view?getComputedStyle(view).transform:'';
 return {open:true,bdtid:bd.dataset.testid||'',ptid:p.dataset.testid||'',msh:p.classList.contains('msh'),panel:[Math.round(r.top),Math.round(r.bottom),Math.round(r.left),Math.round(r.right)],
  ntop:tops.length,title:tt?tt.textContent:'',icon:!!ic,ncloses:closes.length,closes:closes.map(b=>b.dataset.testid||b.dataset.act||b.getAttribute('aria-label')),titles:titleLike,
  bdBlur:cs.backdropFilter||cs.webkitBackdropFilter, bdBg:cs.backgroundColor, panelBg:ps.backgroundColor, topBg:ts?ts.backgroundColor:'', viewT:vt, header:R(hd), nav:R(nv), over,
  scrollH:sc?[sc.scrollHeight,sc.clientHeight]:null};
}"""
async def measure(pg): return await pg.evaluate(MEASURE)
async def touch_swipe(pg,x0,y0,x1,y1,steps=8):
    cdp=await pg.context.new_cdp_session(pg)
    await cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x0,'y':y0}]})
    for i in range(1,steps+1):
        await cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x0+(x1-x0)*i/steps,'y':y0+(y1-y0)*i/steps}]}); await pg.wait_for_timeout(16)
    await cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]}); await pg.wait_for_timeout(700)
async def is_open(pg): return (await measure(pg)).get('open')
