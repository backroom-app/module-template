# Backroom module template

A starting point for a [Backroom](https://joinbackroom.app) module. Press **Use this template**, or point your coding agent at this repository with a prompt from [joinbackroom.app/agents](https://joinbackroom.app/agents).

## What's here

- `module.js`: the module. It's the body of a function and ends with one `return { id, hosts, ... }`. This example is a cover module (`getCovers`) for a made-up `api.example.com`, with one password setting.
- `test-offline.mjs`: loads `module.js` the way Backroom does, with a fake `fetch`. Run `node test-offline.mjs`. It uses no live network.
- `AGENTS.md`: the module format, methods, settings and rules in one page, for your coding agent.
- `LICENSE`: MIT. Change it if you like.

## Make it yours

1. Change `id` (letters, numbers, dots, dashes and underscores; keep it the same forever), `name`, `author` and `description`.
2. Set `hosts` to every server the module fetches. Backroom blocks every other server.
3. Keep only the methods your source can do. The full list and their shapes are at [joinbackroom.app/agents](https://joinbackroom.app/agents).
4. Make `node test-offline.mjs` pass with sample replies from your source.
5. Push to a public repository and add the topic `backroom-module` (`gh repo edit --add-topic backroom-module`). This template doesn't have the topic, so it doesn't show in the app.

## Install

In Backroom, open Settings > Modules and paste

```
https://raw.githubusercontent.com/<you>/<repo>/main/module.js
```

then tap Add Module. Or find it under Made by People once the topic is set. A module from anyone but Backroom shows as Unverified.

## Rules

Use only official APIs, public data or data the user owns, and respect the source's terms and rate limits. Never ask for another service's password; keys go in a password setting. Return empty lists, not errors, when nothing is found. Don't minify or obfuscate: people read a module before they add it.
