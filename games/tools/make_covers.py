#!/usr/bin/env python3
"""Regenerate mode covers with the game's own renderer -> src/art.json (embedded by build.py)."""
import asyncio, base64, glob, json, os, re, sys
from playwright.async_api import async_playwright
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
html = open(D + '/frea.html', encoding='utf-8').read()
end = html.rfind('</script>'); i = html.rfind('})();', 0, end)
open('/tmp/frea_dev.html', 'w', encoding='utf-8').write(html[:i] + open(D + '/tools/covergen.js', encoding='utf-8').read() + html[i:])
exe = sorted(glob.glob('/pw-browsers/*/chrome-headless-shell-*/chrome-headless-shell'))
async def main():
    async with async_playwright() as pw:
        b = await pw.chromium.launch(executable_path=exe[-1] if exe else None)
        p = await b.new_page(); p.on('pageerror', lambda e: print('ERR', e, (e.stack or '')[:300]))
        await p.goto('file:///tmp/frea_dev.html'); await p.wait_for_timeout(2500)
        out = {}
        for k in await p.evaluate('CoverGen.keys'):
            try: out[k] = await p.evaluate('k=>CoverGen.render(k)', k)
            except Exception as e: print(k, str(e)[:300]); continue
            open('/tmp/s/cov_%s.webp' % k, 'wb').write(base64.b64decode(out[k].split(',')[1]))
        json.dump(out, open(D + '/src/art.json', 'w')); print(len(out), 'covers', sum(map(len, out.values())) // 1024, 'KB'); await b.close()
os.makedirs('/tmp/s', exist_ok=True); asyncio.run(main())
