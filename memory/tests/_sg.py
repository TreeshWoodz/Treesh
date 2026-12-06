import asyncio, json
from modpow import db, init, chk, newpage, EXE
import modpow
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=EXE)
        ctx, pg = await newpage(b,p,init(db(),'ua1','a@test.com',{"nickname":"Alice A","username":"alice","usernameSynced":"alice","birthday":"1990-01-01"}))
        await pg.evaluate("()=>{ openSearch(); state.searchTab='users'; state.searchQuery=''; refreshSearchResults(); }"); await pg.wait_for_timeout(800)
        chk('tips on empty', await pg.locator('[data-testid=users-search-tips]').count()==1)
        await pg.evaluate("()=>{ state.searchQuery='s'; refreshSearchResults(); }"); await pg.wait_for_timeout(1500)
        await pg.evaluate("()=>{ refreshSearchResults(); }"); await pg.wait_for_timeout(500)
        chk('filters', await pg.locator('[data-testid=users-search-filters]').count()==1)
        chk('quick add', await pg.locator('[data-testid=users-quick-add-staffy]').count()==1)
        await pg.screenshot(path='/tmp/sg1.png')
        await pg.locator('[data-testid=users-quick-add-staffy]').click(); await pg.wait_for_timeout(1200)
        chk('request sent', await pg.locator('[data-testid=users-quick-add-staffy]').count()==0)
        await pg.locator('[data-testid=users-filter-pending]').click(); await pg.wait_for_timeout(500)
        chk('pending filter', await pg.locator('[data-testid=search-result-user-staffy]').count()==1)
        await pg.locator('[data-testid=search-result-user-staffy]').click(); await pg.wait_for_timeout(1500)
        await pg.evaluate("()=>{ try{ sxClose&&sxClose(); }catch(e){} openSearch(); state.searchTab='users'; state.searchQuery=''; refreshSearchResults(); }"); await pg.wait_for_timeout(800)
        chk('recent people', await pg.locator('[data-testid=users-recent-staffy]').count()==1)
        await pg.screenshot(path='/tmp/sg2.png')
        print('RESULT',modpow.ok,'pass',modpow.bad,'fail'); await b.close()
asyncio.run(main())
