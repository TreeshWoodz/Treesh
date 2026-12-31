import asyncio,glob
from playwright.async_api import async_playwright
EXE=[x for x in glob.glob('/pw-browsers/chromium_headless_shell-*/*/*') if x.endswith(('headless_shell','headless-shell'))][-1]
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=EXE); c=await b.new_context(viewport={'width':414,'height':896},has_touch=True,is_mobile=True); g=await c.new_page(); await g.goto('http://localhost:3000/index.html',wait_until='commit'); await g.wait_for_timeout(8500)
    k=g.get_by_text('Skip',exact=True)
    if await k.count(): await k.first.click()
    await g.wait_for_timeout(1500); await g.evaluate("ntcOpen(null)"); await g.wait_for_timeout(1300)
    n=await g.evaluate('ntAll().length')
    async def opt(t):
      print('open?',await g.evaluate("[state.ntOpen,!!document.getElementById('nt-root'),!!document.getElementById('pfb'),document.querySelector('#modal').children.length]")); await g.tap('[data-testid=topbar-profile-menu]',timeout=5000); await g.wait_for_timeout(700); await g.screenshot(path='shots/more.png'); await g.locator('[data-pfbm]',has_text=t).tap(timeout=4000); await g.wait_for_timeout(1300)
    await opt('Clear all'); print('cleared',n,'->',await g.evaluate('ntAll().length'),'undo shown',await g.locator('[data-testid=notification-undo-btn]').is_visible())
    await g.evaluate('ntUndo()'); await g.wait_for_timeout(300); await opt('Mark all'); print('unread',await g.evaluate('ntcCounts().unread')); await opt('Clear read'); print('after clear read',await g.evaluate('ntAll().length'))
    await opt('Notification settings'); print('settings',await g.locator('.nt-prefs').count()); await g.screenshot(path='shots/nts.png')
    await g.evaluate("ntcClose()"); await g.wait_for_timeout(600); await g.evaluate("openProfile()"); await g.wait_for_timeout(1500); await opt('Edit'); print('profile edit',await g.locator('#pfe.is-in').count()); await g.screenshot(path='shots/pfe.png')
    await g.evaluate("closeProfile()"); await g.wait_for_timeout(600); await g.evaluate("openEqualizer()"); await g.wait_for_timeout(900); await g.screenshot(path='shots/eq.png')
    await b.close()
asyncio.run(main())
