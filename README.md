# Meridian Atlas

Independent repository for the Meridian Atlas strategy game.

## Run locally
Serve the repository root with a static HTTP server and open `/mvp/` (or open `mvp/index.html` directly in a modern browser).

## 3D technical preview
Open `mvp/immersive-lab.html`. It requires WebGL and network access to load Babylon.js from its CDN.

## Tests
Requires Node.js 20 or newer:
```bash
npm test
```

## Structure
- `mvp/index.html` — map-first game prototype.
- `mvp/world-data.js`, `mvp/world-map.jpg`, `mvp/world.svg` — world data and map assets.
- `mvp/navigation.js`, `mvp/topdown-life.js` — navigation and living-world layer.
- `mvp/immersive-lab.html` — separate Babylon.js 3D technology preview.
- `mvp/empire-atlas.js`, `mvp/world-politics.js`, `mvp/combat-engine.js` — atlas, politics, and combat prototypes.
- `mvp/*.md` — design and review specifications.
- `scripts/` — automated tests.

This repository was separated from FarakhKart. Continue Meridian Atlas development here; the original repository is intentionally left unchanged. Telegram multiplayer documentation is planning only: no bot, webhook, or live multiplayer service is deployed.
