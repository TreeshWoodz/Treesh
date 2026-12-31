// Runs the real Netlify function with stubbed Supabase, GitHub, Resend, ImageKit and Blobs: node backend/tests/test_github_mjs.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const mem = new Map();
globalThis.__store = { get: async k => mem.has(k) ? JSON.parse(mem.get(k)) : null, setJSON: async (k, v) => { mem.set(k, JSON.stringify(v)); }, delete: async k => { mem.delete(k); }, list: async ({ prefix }) => ({ blobs: [...mem.keys()].filter(k => k.startsWith(prefix)).map(key => ({ key })) }) };
Object.assign(process.env, { GITHUB_TOKEN: 'gh', MAD_PASSCODE: 'test-passcode-123', SUPABASE_URL: 'https://supa.test', SUPABASE_ANON_KEY: 'anon', RESEND_API_KEY: 're', MAD_ALERT_EMAIL: 'admin@test.dev', IMAGEKIT_PRIVATE_KEY: 'pk', IMAGEKIT_PUBLIC_KEY: 'pub' });
const src = readFileSync(new URL('../../netlify/functions/github.mjs', import.meta.url), 'utf8').replace("import { getStore } from '@netlify/blobs';", 'const getStore = () => globalThis.__store;');
writeFileSync('/tmp/github_under_test.mjs', src);
const roles = {}, users = {}, mails = [], rpc = [], store2 = []; let ghCalls = 0;
const J = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json' } });
globalThis.fetch = async (u, o = {}) => {
  u = String(u); const b = typeof o.body === 'string' ? JSON.parse(o.body) : {};
  if (u.includes('/auth/v1/signup')){ const c = !b.email.includes('confirm'); users[b.email] = { id: 'uid-' + b.email.split('@')[0], email: b.email, password: b.password, email_confirmed_at: c ? 'now' : null, user_metadata: b.data }; return J(c ? { access_token: 't:' + b.email } : { id: 1 }); }
  if (u.includes('/auth/v1/token')){ const x = users[b.email]; return x && x.password === b.password ? (x.email_confirmed_at ? J({ access_token: 't:' + b.email }) : J({ error_code: 'email_not_confirmed' }, 400)) : J({ error_code: 'invalid_credentials' }, 400); }
  if (u.includes('/auth/v1/user')){ const x = users[(o.headers.Authorization || '').slice(9)]; return x ? J(x) : J({}, 401); }
  if (u.includes('/rpc/my_status')) return J({ role: roles[(o.headers.Authorization || '').slice(9)] || 'user' });
  if (u.includes('/rest/v1/rpc/')){ rpc.push([u.split('/rpc/')[1], b, o.headers.Authorization]); return J({ ok: 1 }); }
  if (u.includes('/storage/v1/')){ store2.push(o.method + ' ' + u.split('/object/')[1]); return J(o.method === 'POST' ? [{ name: 'avatar.png' }] : {}); }
  if (u.includes('/rest/v1/')) return J([]);
  if (u.includes('api.resend.com')){ mails.push(b); return J({}); }
  if (u.includes('upload.imagekit.io')) return J({ url: 'https://ik.imagekit.io/treesh/mad/x.jpg' });
  ghCalls++; return J([]);
};
const fn = (await import('/tmp/github_under_test.mjs')).default;
const client = ip => { let ck = ''; return async (method, path, body, raw) => { const r = await fn(new Request('https://treesh.app/api/github' + path, { method, headers: { origin: 'https://treesh.app', cookie: ck, 'content-type': 'application/json' }, body: raw || (body ? JSON.stringify(body) : undefined) }), { ip }); const sc = r.headers.get('set-cookie'); if (sc) ck = sc.split(';')[0]; return { s: r.status, d: await r.json() }; }; };
const A = client('1.1.1.1'), B = client('2.2.2.2'), admin = client('3.3.3.3'), out = client('4.4.4.4');
const art = { name: 'Nova <b>', photo: 'https://ik.imagekit.io/a.jpg', bio: 'hi <img src=x onerror=1>' };
let r = await A('POST', '/account/signup', { name: 'Ana', email: 'A@x.co', password: 'longpass1' }); assert.equal(r.d.role, 'applicant');
r = await B('POST', '/account/signup', { name: 'Bo', email: 'b@x.co', password: 'longpass1' }); assert.equal(r.d.role, 'applicant');
r = await out('POST', '/account/signup', { name: 'C', email: 'confirm@x.co', password: 'longpass1' }); assert.ok(r.d.confirm);
r = await out('POST', '/account/login', { email: 'confirm@x.co', password: 'longpass1' }); assert.equal(r.d.code, 'confirm');
assert.equal((await out('POST', '/account/login', { email: 'a@x.co', password: 'nope-nope' })).s, 401);
assert.equal((await out('GET', '/apply')).s, 401);
await admin('POST', '/session', { passcode: 'test-passcode-123' });
assert.equal((await admin('GET', '/session')).d.role, 'admin');
r = await A('GET', '/session'); for (const k of ['email','repo','features','version','oauth']) assert.equal(r.d[k], undefined); assert.deepEqual((await out('GET', '/session')).d, { signedIn: false });
for (const [m, p] of [['GET', '/repo'], ['GET', '/repo/contents/content/icons.html'], ['GET', '/repo/pulls'], ['PUT', '/repo/contents/content/songs.html'], ['POST', '/repo/pulls'], ['GET', '/icon-admin'], ['POST', '/icon-admin'], ['GET', '/apply-admin'], ['POST', '/apply-admin'], ['GET', '/activity'], ['GET', '/imagekit-auth'], ['GET', '/cloudinary-sign'], ['POST', '/alert-test'], ['POST', '/link-report'], ['POST', '/mod'], ['POST', '/mod-login']]) assert.equal((await A(m, p, m === 'GET' ? null : {})).s, 403, `${m} ${p}`);
assert.equal(ghCalls, 0);
r = await A('POST', '/apply', { type: 'artist', data: art }); assert.equal(r.s, 200); let a = r.d.apps[0];
assert.ok(!/[<>]/.test(JSON.stringify(a.data)));
assert.equal((await A('POST', '/apply', { type: 'artist', data: art })).s, 409);
assert.equal((await A('POST', '/apply', { type: 'model', data: { name: 'x', meas: { height: 170 }, photos: [{ url: 'javascript:alert(1)' }] } })).s, 400);
assert.deepEqual((await B('GET', '/apply')).d.apps, []);
for (const [m, p] of [['PUT', `/apply/${a.id}`], ['DELETE', `/apply/${a.id}`], ['POST', `/apply/${a.id}/withdraw`]]) assert.equal((await B(m, p, m === 'DELETE' ? null : { data: art })).s, 404, 'other user cannot ' + m);
r = await A('PUT', `/apply/${a.id}`, { rev: 1, data: { ...art, name: 'Nova', location: 'Atlanta' } }); a = r.d.apps[0]; assert.equal(a.rev, 2); assert.ok(a.changed.includes('location'));
assert.ok(mails.at(-1).subject.includes('changed their application'));
assert.equal((await A('PUT', `/apply/${a.id}`, { rev: 1, data: art })).d.code, 'stale');
assert.equal((await admin('POST', '/apply-admin', { uid: a.uid, id: a.id, rev: 1, action: 'start' })).d.code, 'stale');
r = await A('POST', `/apply/${a.id}/withdraw`); a = r.d.apps[0]; assert.equal(a.status, 'withdrawn'); assert.ok(mails.at(-1).subject.includes('stopped'));
r = await A('PUT', `/apply/${a.id}`, { rev: a.rev, data: { ...art, name: 'Nova' } }); a = r.d.apps[0]; assert.equal(a.status, 'pending');
assert.equal((await admin('GET', '/apply-admin')).d.apps.length, 1);
assert.equal((await admin('POST', '/apply-admin', { uid: a.uid, id: a.id, rev: a.rev, action: 'approve', pageId: '99' })).s, 400);
assert.equal((await admin('POST', '/apply-admin', { uid: a.uid, id: a.id, rev: a.rev, action: 'start' })).s, 200);
assert.equal((await A('PUT', `/apply/${a.id}`, { data: art })).d.code, 'locked');
assert.equal((await admin('POST', '/apply-admin', { uid: a.uid, id: a.id, rev: a.rev, action: 'approve', pageId: '99' })).s, 200);
r = await A('GET', '/session'); assert.equal(r.d.role, 'icon'); assert.equal(r.d.artistId, '99');
assert.equal((await A('GET', '/apply-admin')).s, 403);
r = await B('POST', '/apply', { type: 'model', data: { name: 'Bo', meas: { height: 180 }, photos: [{ url: 'https://ik.imagekit.io/b.jpg' }] } }); assert.equal(r.s, 200);
assert.deepEqual((await B('DELETE', `/apply/${r.d.apps[0].id}`)).d.apps, []); assert.ok(mails.at(-1).subject.includes('deleted'));
assert.equal((await admin('GET', '/apply-admin')).d.gone.length, 1);
assert.equal((await B('POST', '/apply-upload', null, Buffer.from('<svg onload=1>'))).s, 415);
assert.equal((await B('POST', '/apply-upload', null, Buffer.from('ffd8ffe000112233', 'hex'))).s, 200);
// Treesh admins become M.A.D. admins; a claimed role in sign-up data or a moderator role does not count
const S = client('5.5.5.5'), F = client('6.6.6.6'), Mo = client('7.7.7.7');
r = await F('POST', '/account/signup', { name: 'Fake', email: 'fake@x.co', password: 'longpass1', role: 'admin' }); assert.equal(r.d.role, 'applicant');
await Mo('POST', '/account/signup', { name: 'Mo', email: 'mo@x.co', password: 'longpass1' }); roles['mo@x.co'] = 'moderator'; r = await Mo('POST', '/account/login', { email: 'mo@x.co', password: 'longpass1' }); assert.equal(r.d.role, 'applicant');
await S('POST', '/account/signup', { name: 'Sav', email: 'sav@x.co', password: 'longpass1' }); assert.equal((await S('GET', '/session')).d.role, 'applicant');
roles['sav@x.co'] = 'admin'; r = await S('POST', '/account/token', { access_token: 't:sav@x.co' }); assert.equal(r.d.role, 'admin'); assert.ok(r.d.expires - Date.now() <= 12 * 36e5);
assert.equal((await S('GET', '/session')).d.role, 'admin'); assert.equal((await S('GET', '/apply-admin')).s, 200);
const uid36 = '11111111-1111-4111-8111-111111111111', mod = (fn, args, access_token) => admin('POST', '/mod', { fn, args, access_token });
assert.equal((await mod('staff_log', { lim: 5 })).d.code, 'staff_signin'); assert.equal((await out('POST', '/mod', {})).s, 401); assert.equal((await A('POST', '/mod', { fn: 'staff_log' })).s, 403, 'icon blocked');
assert.equal((await mod('delete_user', {}, 'tk')).s, 400); assert.equal((await mod('constructor', {}, 'tk')).s, 400); assert.equal((await mod('staff_set_ban', { target: 'x' }, 'tk')).s, 400); assert.equal(rpc.length, 0);
assert.equal((await mod('staff_set_ban', { target: uid36, until: null, reason: 'x', evil: 1 }, 'tk')).s, 200); assert.deepEqual(rpc[0], ['staff_set_ban', { target: uid36, until: null, reason: 'x' }, 'Bearer tk']);
await mod('staff_delete_user', { target: uid36 }, 'tk'); assert.ok(store2.includes('DELETE avatars') && store2.includes('DELETE treesh-data'));
for (let i = 0; i < 8; i++) r = await out('POST', '/account/login', { email: 'b@x.co', password: 'bad-guess' }); assert.equal((await out('POST', '/account/login', { email: 'b@x.co', password: 'bad-guess' })).s, 429);
console.log('ALL PASS', mails.length, 'alerts');
