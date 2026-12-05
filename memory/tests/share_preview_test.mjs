// node tests/share_preview_test.mjs  -> runs the edge function against main's content + our index.html
import fs from 'node:fs';
const fn = (await import('/app/single_html/netlify/edge-functions/share-preview.mjs'));
const MAIN = '/tmp/treesh_main', HTML = fs.readFileSync('/app/single_html/index.html');
globalThis.Netlify = { env: { get: k => ({ SUPABASE_URL: 'https://sb.test', SUPABASE_PUBLISHABLE_KEY: 'pub' })[k] } };
let calls = [];
globalThis.fetch = async (u, o) => { calls.push(String(u));
  if (String(u).endsWith('/content/songs.html')) return new Response(fs.readFileSync(MAIN + '/content/songs.html', 'utf8'));
  if (String(u).endsWith('/content/icons.html')) return new Response(fs.readFileSync(MAIN + '/content/icons.html', 'utf8'));
  if (String(u).includes('/rpc/get_user_profile')) { const b = JSON.parse(o.body); if (b.uname === 'alice') return new Response(JSON.stringify({ username: 'alice', display_name: 'Alice "A" <3', avatar_url: 'https://img.test/a.png', bio: 'Hi there' }), { headers: { 'content-type': 'application/json' } }); return new Response('null'); }
  return new Response('', { status: 404 }); };
const next = () => { let i = 0; const CH = 997; const body = new ReadableStream({ pull(c) { if (i >= HTML.length) { c.close(); return; } c.enqueue(HTML.subarray(i, i + CH)); i += CH; } });
  return new Response(body, { status: 200, headers: { 'content-type': 'text/html; charset=utf-8', 'content-length': String(HTML.length), etag: 'x' } }); };
let ok = 0, bad = 0; const chk = (n, c, x) => { if (c) { ok++; console.log('PASS', n); } else { bad++; console.log('FAIL', n, x ?? ''); } };
const run = async q => { const r = await fn.default(new Request('https://treesh.app/' + q), { next }); if (!r) return null; return { r, t: await r.text() }; };
const meta = (t, k) => { const m = t.match(new RegExp(`<meta\\s+(?:property|name)="${k}"\\s+content="([^"]*)"`)); return m && m[1]; };

// derive the app's id for the first song the same way the app does
const songs = fs.readFileSync(MAIN + '/content/songs.html', 'utf8');
const first = songs.match(/<ul class="song"[^>]*data-track="([^"]*)"[^>]*data-artist="([^"]*)"[^>]*data-coverart="([^"]*)"/);
const sid = (first[2] + '-' + first[1]).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
let x = await run('?song=' + sid);
chk('song: title', x && x.t.includes(`<title>${first[1]} \u00b7 ${first[2]} | Treesh</title>`), x && x.t.match(/<title>[^<]*<\/title>/)[0]);
chk('song: og:image is the cover', x && meta(x.t, 'og:image') === first[3], x && meta(x.t, 'og:image'));
chk('song: twitter image too', x && meta(x.t, 'twitter:image') === first[3]);
chk('song: og:title', x && meta(x.t, 'og:title').startsWith(first[1]));
chk('song: old fixed image size tags removed', x && !/og:image:width/.test(x.t.slice(0, 8000)));
chk('song: og:url added', x && x.t.includes('<meta property="og:url" content="https://treesh.app/?song=' + sid));
chk('song: rest of the page intact', x && x.t.length > HTML.length - 2000 && x.t.endsWith(HTML.toString('utf8').slice(-200)));
chk('song: no content-length / etag', x && !x.r.headers.get('content-length') && !x.r.headers.get('etag'));
x = await run('?song=' + sid + '&view=details');
chk('song page link same preview', x && meta(x.t, 'og:image') === first[3]);
const ic = fs.readFileSync(MAIN + '/content/icons.html', 'utf8').match(/<article class="artist" data-artist-id="([^"]*)" data-name="([^"]*)"/);
x = await run('?artist=' + ic[1]);
chk('icon: title is the name', x && x.t.includes(`<title>${ic[2]} | Treesh</title>`), x && x.t.match(/<title>[^<]*<\/title>/)[0]);
chk('icon: picture', x && /^https:\/\//.test(meta(x.t, 'og:image')) && !meta(x.t, 'og:image').includes('Treesh%20Card'), x && meta(x.t, 'og:image'));
chk('icon: description mentions songs', x && /song/.test(meta(x.t, 'og:description')), x && meta(x.t, 'og:description'));
x = await run('?u=alice');
chk('profile: escaped title', x && x.t.includes('<title>Alice &quot;A&quot; &lt;3 (@alice) | Treesh</title>'), x && x.t.match(/<title>[^<]*<\/title>/)[0]);
chk('profile: avatar', x && meta(x.t, 'og:image') === 'https://img.test/a.png');
chk('profile: bio as description', x && meta(x.t, 'og:description') === 'Hi there');
x = await run('?u=nobody');
chk('unknown profile: default preview', x && x.t.includes('<title>Treesh</title>'));
x = await run('?song=not-a-song');
chk('unknown song: default preview untouched', x && x.t === HTML.toString('utf8'));
chk('plain app link: function steps aside', (await fn.default(new Request('https://treesh.app/'), { next })) === undefined);
const n0 = calls.length; await run('?song=' + sid); chk('catalog cached', calls.length === n0, calls.length - n0);
chk('config paths', JSON.stringify(fn.config.path) === '["/","/index.html"]');
console.log('RESULT', ok, 'pass', bad, 'fail');
