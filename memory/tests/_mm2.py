import asyncio
from _mad import *
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); c,g=await app(b,1440,900,Repo(),role='user'); g.on('console',lambda m:print('LOG',m.type,m.text[:300]))
    await g.evaluate("""()=>{navigate('mymusic');for(const n of ['umQAdd','umCommitQueue','idbPut','loadUserSongs','umOpenNew','probeAudioDuration','umUpRender']){const o=eval(n);const w=function(){console.log('CALL',n,_umQ.length);let r;try{r=o.apply(this,arguments)}catch(e){console.log('THROW',n,e.message);throw e}if(r&&r.then)r.then(()=>console.log('DONE',n,USER_SONGS.length),e=>console.log('REJ',n,String(e&&e.message||e)));return r};eval(n+'=w')}document.addEventListener('change',e=>console.log('CHANGE doc',e.target.id),true)}"""); await g.wait_for_timeout(500)
    await g.locator('#um-files').set_input_files('/tmp/t.wav'); await g.wait_for_timeout(5000); print(await g.evaluate("[_umAdding,USER_SONGS.length,_umQ.length]"),g.er); await b.close()
asyncio.run(main())
