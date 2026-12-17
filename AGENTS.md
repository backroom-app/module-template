# Building a Backroom module

Backroom downloads `module.js` from an https address and runs it on the phone in a sandbox (JavaScriptCore). Keep this repository's layout: `module.js` at the root, `README.md`, `test-offline.mjs`, `LICENSE`, and the GitHub topic `backroom-module`.

## The file

`module.js` is the body of a function: plain JavaScript (no `import`, no `require`, no npm packages), helpers at the top, one `return { ... }` at the end.

Required in the returned object:
- `id`: letters, numbers, dots, dashes and underscores. Never change it once published.
- `hosts`: every server the module fetches, exact host names (`api.example.com`). No wildcards, IP addresses, ports or http. Backroom blocks every other request and redirect, and a module without `hosts` does not load.
- At least one method below. If you set `type`, export that type's method.

Optional: `name`, `version`, `author`, `description`, `type`, `settings`.

The sandbox has `fetch` (https, listed hosts only), `setTimeout`, `setInterval`, `console`, `atob`, `btoa`, `TextEncoder`, `TextDecoder`, `URL`, `URLSearchParams`, `Headers`, `FormData`, `AbortController`, `crypto` and `AsyncStorage` (`getItem`, `setItem`, `removeItem`; small strings, per module). No DOM, file system or Node APIs. Under 4 MB.

## Settings

```js
settings: {
  token: { label: 'API token', type: 'password', sendsTo: ['api.example.com'] },
  region: { label: 'Region', type: 'selector', defaultValue: 'us',
            options: [{ label: 'US', value: 'us' }, { label: 'UK', value: 'uk' }] },
}
```

Types: `selector`, `toggle`, `text`, `password`. Every method gets one extra last argument, `context`; read a setting as `context.settings.<key>.value`. A password reaches the module only as a stand-in: Backroom puts the real value only into requests to its `sendsTo` servers (which must be in `hosts`).

## Methods (export only what your source can do; all may be async)

| Type | Method | Answer |
|---|---|---|
| `MODULE` | `searchTracks(query, limit)` | `{ tracks: [{ id, title, artist, album, albumArtist, duration, artwork }] }`; add `getTrackStreamUrl(trackId, quality)` → `{ streamUrl }` to play |
| `LYRICS` | `getLyrics({ title, artist, album, duration, isrc })` | `[{ body, format: 'lrc' \| 'ttml' \| 'plain', source }]` |
| `COVERS` | `getCovers({ album, artist, year })` | `[{ url, thumb, kind, release, source }]` |
| `ARTWORK` | `getAnimatedArtwork({ album, artist })` | a moving cover address |
| `SCROBBLE` | `scrobble({ target, plays })` | an answer per play (also `scrobbleTargets`, `nowPlaying`) |
| `IMPORT` | `readPage` / `readFile` | playlists (no network of its own: Backroom makes the requests) |

Addresses a method hands back (artwork, streams, covers) must be on the module's own hosts. For `getAlbum`, `getArtist`, `getPlaylist`, `getDescription`, `getArtistBio`, `getMeanings`, `translateLines`, `romanizeLines` and `resolveLinks`, copy the shapes in Backroom's own modules at github.com/backroom-app.

## Rules

- Official APIs, public data or data the user owns only; respect terms and rate limits; send a User-Agent naming the module.
- Never ask for the user's password to another service. Keys go in a `password` setting.
- Return empty lists, not errors, when nothing is found. Time out slow requests.
- No minified or obfuscated code: people read a module before they add it.

## Done means

1. `node test-offline.mjs` passes (no live network in it).
2. Pushed to a public repository's default branch, with the topic `backroom-module`.
3. The install address is `https://raw.githubusercontent.com/<owner>/<repo>/<branch>/module.js`.
