# KlarKit Studio

KlarKit er et web-studio til Roblox UI. Du kan bygge skærme på et lærred, se et live logo, logge ind med Roblox og bede AI om at lave UI. Færdige kits og ikoner ligger stadig i sitet, og alt kan eksporteres som Luau til Roblox Studio.

## Kør lokalt

```bash
npm install
npm run dev
```

Åbn [http://127.0.0.1:3000](http://127.0.0.1:3000).

## Roblox-login

Opret en OAuth-app på [Roblox Creator Dashboard](https://create.roblox.com/dashboard/credentials) med scopes `openid` og `profile`.

Sæt disse miljøvariabler på serveren:

- `ROBLOX_CLIENT_ID`
- `ROBLOX_CLIENT_SECRET`
- `ROBLOX_REDIRECT_URI` — for eksempel `https://dit-domæne/api/auth/roblox/callback`

Lokalt kan redirect være `http://127.0.0.1:3000/api/auth/roblox/callback`.

## AI

Sæt enten `XAI_API_KEY` eller `OPENAI_API_KEY`. Uden nøgle bruger studioet en tydeligt markeret eksempel-AI.

## Brug i Roblox Studio

1. Byg UI i web-studioet, eller vælg et færdigt kit.
2. Kopiér Luau.
3. Opret et LocalScript under `StarterPlayer > StarterPlayerScripts`.
4. Indsæt koden og tryk Play.
