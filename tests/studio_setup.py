# helper snippet (copied into browser_automation scripts): sets up compose + Lyric Studio with lyrics
SETUP = '''
await page.goto("https://music-catalog-sync.preview.emergentagent.com/songcoder.html")
await page.wait_for_timeout(2500)
await page.click('[data-testid=tool-media-btn]')
await page.fill('[data-testid=input-mp3]', 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3')
await page.click('[data-testid=tool-track-btn]')
await page.fill('[data-testid=input-title]', 'TEST_Studio')
await page.fill('[data-testid=input-artist]', 'Treesh Woodz, Chelly Banqz')
await page.click('[data-testid=tool-lyrics-btn]')
await page.click('[data-testid=open-lyric-studio-btn]')
await page.wait_for_timeout(500)
await page.fill('[data-testid=lyrics-textarea]', '[Verse 1: Chelly Banqz]\\nFirst line here\\nSecond line here\\n[Hook: Treesh Woodz]\\nHook line one\\nHook line two')
await page.click('[data-testid=lyrics-sync-tab]')
await page.wait_for_timeout(400)
'''
