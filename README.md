# Metro Rush Legends

Metro Rush Legends is a browser-based 3D endless runner inspired by the quick readability and reward cadence of games like Subway Surfers. It uses Vite, Three.js, LocalStorage persistence, PWA metadata, and Poki SDK placeholders so it is ready to adapt for Poki, Vercel, Netlify, or any static host.

## Features

- Three.js endless runner with three-lane movement, jumping, sliding, dash, hoverboard, guard chase, procedural track recycling, trains, barriers, coins, powerups, weather, day/night shifts, camera shake, and neon lighting.
- Desktop controls with Arrow keys, WASD, Space, Shift, and B. Mobile supports swipe and tap.
- Retention systems: daily missions, daily rewards, battle pass preview, achievements, events, mystery reward surfaces, leaderboards, share flow, fast early XP, and combo/near-miss bonuses.
- Monetization-ready placeholders for rewarded revive, coin rewards, commercial breaks, cosmetic-only shop, and Poki lifecycle calls.
- PWA support through `manifest.webmanifest` and production service worker registration.
- Modular code split into game core, UI, missions, storage, audio, input, and Poki bridge adapters.

## Run Locally

```bash
npm install
npm run dev
```

Open the Vite URL shown in the terminal. The game is designed for both portrait mobile and desktop browser play.

## Build

```bash
npm run build
npm run preview
```

The production bundle is emitted to `dist/`.

## Deploy To Vercel

1. Import this folder as a Vercel project.
2. Use `npm run build` as the build command.
3. Use `dist` as the output directory.
4. Keep the project as a static frontend. No backend is required.

## Deploy To Netlify

1. Create a new site from this folder.
2. Build command: `npm run build`
3. Publish directory: `dist`

## Poki Publishing Guide

The adapter lives at `src/systems/poki.js`.

- `PokiBridge.init()` calls `PokiSDK.init()` and `gameLoadingFinished()` when the SDK is present.
- `PokiBridge.gameplayStart()` and `gameplayStop()` wrap active play sessions.
- `PokiBridge.rewardedBreak()` is used for revive and free reward flows.
- `PokiBridge.commercialBreak()` is used after game over.
- The game remains playable without Poki SDK, which keeps local development and other portals simple.

Before Poki submission, connect their official SDK script, privacy requirements, and final ad placement rules. Keep all purchases cosmetic or rewarded, not pay-to-win.

## Cloud Save

LocalStorage is implemented in `src/systems/storage.js`. The `cloudSavePlaceholder()` function is intentionally isolated so a Firebase or Supabase adapter can replace it without touching game logic.

Suggested schema:

```json
{
  "userId": "string",
  "coins": 0,
  "gems": 0,
  "xp": 0,
  "level": 1,
  "bestScore": 0,
  "inventory": {},
  "stats": {},
  "updatedAt": "ISO date"
}
```

## Optimization Notes

- Geometry uses primitives and emissive materials to avoid heavy asset downloads.
- Track chunks are recycled instead of recreated.
- The renderer caps pixel ratio at 2 for mobile thermals.
- Vite chunks Three.js separately for better caching.
- Replace placeholder primitives with compressed glTF/GLB models when art is available.
- Use KTX2/Basis textures and Draco or Meshopt compression for production assets.
- Keep first-load art under the portal budget and lazy-load optional skins, maps, and seasonal assets after first input.

## Asset Replacement

The current build uses code-generated placeholder art. To upgrade:

- Put optimized models in `public/assets/models`.
- Put compressed textures in `public/assets/textures`.
- Add an asset loader module that preloads only the selected character, map, and common obstacles.
- Keep silhouettes exaggerated so trains, low barriers, and high barriers stay readable at speed on mobile.

## Roadmap Hooks

- Multiplayer ghost mode: serialize prior run lane/action snapshots and replay a translucent runner.
- Ranked mode: submit verified score packets after game over.
- Clan system: store clan IDs in cloud save and aggregate weekly scores.
- Replay system: record seed, timestamped inputs, and final score.
- Boss chase: add authored obstacle waves at distance milestones.
