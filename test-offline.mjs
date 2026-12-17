// Loads module.js the way Backroom does (the file is a function body) with a fake fetch.
// No live network. Run: node test-offline.mjs
import fs from 'node:fs';
import assert from 'node:assert/strict';

const asked = [];
let serve = () => undefined;
globalThis.fetch = async (url, init) => {
  asked.push({ url, headers: (init && init.headers) || {} });
  const body = serve(new URL(url));
  return body === undefined ? { ok: false, text: async () => '' } : { ok: true, text: async () => JSON.stringify(body) };
};
const mod = new Function('AsyncStorage', fs.readFileSync(new URL('./module.js', import.meta.url), 'utf8'))(new Map());

// The shape Backroom checks before loading.
assert.match(mod.id, /^[A-Za-z0-9._-]+$/);
assert.ok(Array.isArray(mod.hosts) && mod.hosts.length > 0, 'a module without hosts does not load');
for (const h of mod.hosts) assert.match(h, /^[a-z0-9.-]+\.[a-z]{2,}$/, `${h}: exact host names only`);
assert.equal(typeof mod.getCovers, 'function');
for (const s of Object.values(mod.settings || {})) {
  if (s.type === 'password') assert.ok(s.sendsTo.every((h) => mod.hosts.includes(h)), 'a password goes only to its own hosts');
}
const settings = { token: { value: 'stand-in' } };

// Found: covers on the module's own host; one elsewhere is dropped.
serve = (u) => u.host === 'api.example.com' && u.pathname === '/covers' ? { covers: [
  { url: 'https://api.example.com/c/1.jpg', thumb: 'https://api.example.com/c/1-250.jpg', kind: 'front', release: 'US 2001' },
  { url: 'https://elsewhere.com/2.jpg' },
] } : undefined;
let covers = await mod.getCovers({ album: 'Discovery', artist: 'Daft Punk', year: 2001 }, { settings });
assert.deepEqual(covers, [{ url: 'https://api.example.com/c/1.jpg', thumb: 'https://api.example.com/c/1-250.jpg', kind: 'front', release: 'US 2001', source: 'Example' }]);
assert.equal(asked.at(-1).headers.Authorization, 'Bearer stand-in', 'the token setting reaches the request');
assert.ok(asked.every((a) => mod.hosts.includes(new URL(a.url).host)), 'only its own hosts are fetched');

// Nothing found, a failed request or missing input: an empty list, never a throw.
serve = () => ({ covers: [] });
assert.deepEqual(await mod.getCovers({ album: 'Nope', artist: 'Nobody' }, { settings }), []);
serve = () => undefined;
assert.deepEqual(await mod.getCovers({ album: 'Discovery', artist: 'Daft Punk' }, { settings }), []);
assert.deepEqual(await mod.getCovers({}, { settings }), []);

console.log('test-offline: all passed');
