import asyncio, sys
from playwright.async_api import async_playwright
EXE="/pw-browsers/chromium_headless_shell-1248/chrome-headless-shell-linux-arm64/chrome-headless-shell"
MOBILE = len(sys.argv)>1 and sys.argv[1]=='m'; T='m' if MOBILE else 'd'
LIGHT = len(sys.argv)>2 and sys.argv[2]=='l'
ok=0; bad=0
def chk(n,c,x=''):
    global ok,bad
    if c: ok+=1; print('PASS',n)
    else: bad+=1; print('FAIL',n,x)
# white card with a red square in the middle (a photo with a plain background)
MKFILE = """async()=>{ const c=document.createElement('canvas'); c.width=400; c.height=300; const x=c.getContext('2d'); x.fillStyle='#ffffff'; x.fillRect(0,0,400,300); x.fillStyle='#e01010'; x.fillRect(150,100,100,100); x.fillStyle='#1040e0'; x.fillRect(20,20,40,40);
  const b=await new Promise(r=>c.toBlob(r,'image/png')); return new File([b],'redsq.png',{type:'image/png'}); }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=EXE)
        ctx = await (b.new_context(**p.devices['iPhone 13']) if MOBILE else b.new_context(viewport={'width':1400,'height':860}))
        await ctx.add_init_script("localStorage.setItem('treesh_theme',JSON.stringify('%s')); localStorage.setItem('treesh_whatsnew_off','true'); localStorage.setItem('treesh_eco_ask','1'); localStorage.setItem('treesh_profile',JSON.stringify({nickname:'Tess',birthday:'1990-01-01'}));" % ('light' if LIGHT else 'dark'))
        pg = await ctx.new_page(); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('http://localhost:3000/'); await pg.wait_for_timeout(4000)
        await pg.evaluate("()=>{ window.__applied=null; openCoverStudio(SONGS[2].coverArt,'Photocap',true,{aspect:1,out:[512,512],q:.92,title:'Photocap',onApply:(d)=>{ window.__applied=d; }}); }"); await pg.wait_for_timeout(2200)
        chk('Photocap open', await pg.locator('[data-testid=cover-studio]').is_visible())
        # adjustments incl. hue/blur/sharpen
        await pg.evaluate("()=>psTool('adjust')"); await pg.wait_for_timeout(500)
        adj = await pg.evaluate("()=>PS_ADJ.map(a=>a[0])")
        chk('adjustments include hue, blur, sharpen', all(k in adj for k in ('hue','blur','sharpen','brightness','contrast','saturation')), adj)
        await pg.evaluate("()=>{ psSet('hue',90); psQueue(); psSnap(); }"); await pg.wait_for_timeout(600)
        chk('hue applies to the canvas filter', 'hue-rotate(90deg)' in await pg.evaluate("()=>psCssFilter(_cv.adj||_cv)"), await pg.evaluate("()=>psCssFilter(_cv.adj||_cv)"))
        # wheel scrolls sideways rows (desktop)
        if not MOBILE:
            row = pg.locator('#ps-panel .ps-adj-row').first
            if await row.count():
                sl0 = await row.evaluate("e=>e.scrollLeft")
                box = await row.bounding_box(); await pg.mouse.move(box['x']+box['width']/2, box['y']+box['height']/2); await pg.mouse.wheel(0,240); await pg.wait_for_timeout(700)
                sl1 = await row.evaluate("e=>e.scrollLeft"); sw = await row.evaluate("e=>e.scrollWidth-e.clientWidth")
                chk('mouse wheel scrolls the adjustment row', sl1>sl0 or sw<=1, [sl0,sl1,sw])
        # image layer
        await pg.evaluate("()=>psTool('layers')"); await pg.wait_for_timeout(500)
        await pg.evaluate("async()=>{ const f=await ("+MKFILE+")(); await pcAddFile(f); }"); await pg.wait_for_timeout(1200)
        info = await pg.evaluate("()=>{ const L=_cv.layers.find(x=>x.photo); return L?{n:_cv.layers.length,sel:_cv.sel===L.id,img:!!document.querySelector('[data-cvl-id=\"'+L.id+'\"] img')}:null; }")
        chk('image becomes its own selected layer', info and info['sel'] and info['img'], info)
        chk('blend + remove background controls', await pg.locator('[data-testid=isl-blend]').count()==1 and await pg.locator('[data-testid=pc-bg-auto]').count()==1 and await pg.locator('[data-testid=pc-bg-tolerance]').count()==1)
        await pg.select_option('[data-testid=isl-blend]','multiply'); await pg.wait_for_timeout(400)
        chk('blend mode applied on the stage', await pg.evaluate("()=>{ const L=_cv.layers.find(x=>x.photo); return document.querySelector('[data-cvl-id=\"'+L.id+'\"]').style.mixBlendMode; }")=='multiply')
        await pg.screenshot(path=f'/tmp/pc_layers_{T}{"l" if LIGHT else ""}.jpg', quality=50)
        # magic wand: auto from edges
        await pg.locator('[data-testid=pc-bg-auto]').click(); await pg.wait_for_timeout(1800)
        r = await pg.evaluate("""async()=>{ const L=_cv.layers.find(x=>x.photo); const im=await psLoadImg(L.src); const c=document.createElement('canvas'); c.width=im.naturalWidth; c.height=im.naturalHeight; const x=c.getContext('2d'); x.drawImage(im,0,0); const a=(px,py)=>x.getImageData(px,py,1,1).data[3]; return {src0:!!L.src0, corner:a(2,2), red:a(200,150), blue:a(40,40), w:c.width}; }""")
        chk('auto remove: white background see-through, subject kept', r['src0'] and r['corner']==0 and r['red']==255 and r['blue']==255, r)
        chk('restore button appears', await pg.locator('[data-testid=pc-bg-restore]').count()==1)
        # tap a colour (magic wand on the blue square)
        await pg.locator('[data-testid=pc-bg-pick]').click(); await pg.wait_for_timeout(300)
        chk('pick mode note', await pg.locator('[data-testid=pc-pick-note]').count()==1)
        pt = await pg.evaluate("""()=>{ const L=_cv.layers.find(x=>x.photo); const img=document.querySelector('[data-cvl-id="'+L.id+'"] img'); const r=img.getBoundingClientRect(); return [r.left+r.width*(40/400), r.top+r.height*(40/300)]; }""")
        await pg.mouse.click(pt[0], pt[1]); await pg.wait_for_timeout(1800)
        r2 = await pg.evaluate("""async()=>{ const L=_cv.layers.find(x=>x.photo); const im=await psLoadImg(L.src); const c=document.createElement('canvas'); c.width=im.naturalWidth; c.height=im.naturalHeight; const x=c.getContext('2d'); x.drawImage(im,0,0); const a=(px,py)=>x.getImageData(px,py,1,1).data[3]; return {mode:L.pcMode, red:a(200,150), blue:a(40,40)}; }""")
        chk('tap a colour removes just that colour', r2['mode']=='pick' and r2['blue']==0 and r2['red']==255, r2)
        # tolerance slider
        await pg.evaluate("()=>{ const s=document.querySelector('[data-testid=pc-bg-tolerance]'); s.value=60; s.dispatchEvent(new Event('input',{bubbles:true})); }"); await pg.wait_for_timeout(200)
        chk('tolerance slider updates', await pg.evaluate("()=>_cv.pcTol")==60)
        # two finger pinch + twist on the selected layer
        g = await pg.evaluate("""()=>{ const st=document.getElementById('ps-stage'), r=st.getBoundingClientRect(), cx=r.left+r.width/2, cy=r.top+r.height/2, L=_cv.layers.find(x=>x.photo), s0=L.size, r0=L.rot||0;
          const ev=(t,id,x,y,pr)=>st.dispatchEvent(new PointerEvent(t,{pointerId:id,pointerType:'touch',isPrimary:pr,clientX:x,clientY:y,bubbles:true,cancelable:true}));
          ev('pointerdown',11,cx-40,cy,true); ev('pointerdown',12,cx+40,cy,false);
          ev('pointermove',12,cx+80*Math.cos(.5)/1,cy+80*Math.sin(.5),false); ev('pointermove',11,cx-80*Math.cos(.5),cy-80*Math.sin(.5),true);
          ev('pointerup',12,0,0,false); ev('pointerup',11,0,0,true); return [s0, L.size, r0, L.rot]; }""")
        chk('pinch resizes, twist rotates the layer', g[1]>g[0]*1.5 and abs((g[3]-g[2])-28.6)<3, g)
        # paint bucket
        await pg.evaluate("()=>psTool('draw')"); await pg.wait_for_timeout(400)
        await pg.locator('[data-testid=ps-brush-fill]').click(); await pg.wait_for_timeout(400)
        chk('fill tolerance dial', await pg.locator('#ps-panel [data-dial="tol"]').count()==1)
        n0 = await pg.evaluate("()=>_cv.strokes.length")
        cb = await pg.locator('#cv-canvas').bounding_box()
        await pg.evaluate("()=>{ const L=_cv.layers.find(x=>x.photo); L.hidden=true; cvRenderLayers(); }")
        await pg.mouse.click(cb['x']+8, cb['y']+8); await pg.wait_for_timeout(900)
        chk('paint bucket adds a fill', await pg.evaluate("()=>_cv.strokes.length")==n0+1 and await pg.evaluate("()=>_cv.strokes[_cv.strokes.length-1].b")=='fill')
        await pg.evaluate("()=>{ const L=_cv.layers.find(x=>x.photo); L.hidden=false; cvRenderLayers(); psSnap(); }")
        # history
        await pg.evaluate("()=>psTool('history')"); await pg.wait_for_timeout(500)
        rows = await pg.locator('#ps-panel .pch-row').count()
        labels = await pg.evaluate("()=>[...document.querySelectorAll('#ps-panel .pch-n')].map(e=>e.textContent)")
        chk('history lists the steps', rows>=6 and 'Paint bucket' in labels and 'Original' in labels and any('Blend' in l for l in labels), labels)
        await pg.locator('[data-testid=ps-hist-0]').click(); await pg.wait_for_timeout(700)
        chk('jump back to Original', await pg.evaluate("()=>_cv.layers.filter(x=>x.photo).length")==0 and await pg.evaluate("()=>_cv.strokes.length")==0)
        await pg.locator('[data-testid=ps-history-redo]').click(); await pg.wait_for_timeout(500)
        chk('redo steps forward', await pg.evaluate("()=>_cv.hist.length")==2)
        last = await pg.evaluate("()=>_cv.hist.length+_cv.fut.length-1")
        await pg.locator(f'[data-testid=ps-hist-{last}]').click(); await pg.wait_for_timeout(700)
        chk('jump to latest restores everything', await pg.evaluate("()=>_cv.layers.filter(x=>x.photo).length")==1 and await pg.evaluate("()=>_cv.strokes.length")==n0+1)
        await pg.screenshot(path=f'/tmp/pc_hist_{T}{"l" if LIGHT else ""}.jpg', quality=50)
        # apply bakes everything
        await pg.locator('[data-testid=cover-studio-apply]').click(); await pg.wait_for_timeout(2500)
        ap = await pg.evaluate("()=>window.__applied? (typeof window.__applied==='string'? window.__applied.slice(0,22) : Object.keys(window.__applied).join(',')) : null")
        chk('apply exports the image', bool(ap), ap)
        chk('no page errors', not errs, errs[:3])
        print('RESULT', ok, 'pass', bad, 'fail')
        await b.close()
asyncio.run(main())
