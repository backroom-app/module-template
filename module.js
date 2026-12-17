/* @8spine-meta
 * type: COVERS
 * category: modules
 */

// A starting point for a Backroom module. Replace api.example.com with your source,
// rename the id, and keep only the methods your source can do.
// The full format: https://joinbackroom.app/agents

const UA = 'my-covers/1.0 (Backroom module)';
const API = 'https://api.example.com/';
const TIMEOUT_MS = 15000;

async function getJSON(url, token) {
    const abort = new AbortController();
    const timer = setTimeout(function () { abort.abort(); }, TIMEOUT_MS);
    try {
        const headers = { 'User-Agent': UA, 'Accept': 'application/json' };
        if (token) headers['Authorization'] = 'Bearer ' + token;
        const res = await fetch(url, { headers: headers, signal: abort.signal });
        if (!res.ok) return null;
        return JSON.parse(await res.text());
    } catch (e) {
        return null;
    } finally {
        clearTimeout(timer);
    }
}

// getCovers({ album, artist, year }) -> [{ url, thumb, kind, release, source }]
// Every address handed back must be on this module's hosts. Nothing found: an empty list, not an error.
async function getCovers(input, context) {
    if (!input || !input.album || !input.artist) return [];
    const token = context && context.settings && context.settings.token ? context.settings.token.value : '';
    const query = new URLSearchParams({ album: input.album, artist: input.artist });
    if (input.year) query.set('year', String(input.year));
    const data = await getJSON(API + 'covers?' + query.toString(), token);
    if (!data || !Array.isArray(data.covers)) return [];
    return data.covers
        .filter(function (c) { return c && typeof c.url === 'string' && c.url.startsWith(API); })
        .map(function (c) {
            return {
                url: c.url,
                thumb: typeof c.thumb === 'string' && c.thumb.startsWith(API) ? c.thumb : c.url,
                kind: c.kind || 'front',
                release: c.release || '',
                source: 'Example',
            };
        });
}

return {
    id: 'my-covers',
    name: 'My Covers',
    version: '1.0.0',
    author: '<your name>',
    description: 'One line about what it does.',
    type: 'COVERS',
    hosts: ['api.example.com'],
    settings: {
        token: { label: 'API token', type: 'password', description: 'From example.com/settings', sendsTo: ['api.example.com'] },
    },
    getCovers: getCovers,
};
