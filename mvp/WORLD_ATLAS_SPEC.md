# World Atlas, Historical Era, and Clock Rules

## Scenario direction

The world is set in **Year 427 of the Age of Sails**: a fictional pre-industrial era inspired by late antiquity and early medieval seafaring, without reproducing a specific historical empire or culture. Navigation relies on sail, coastal knowledge, stars, sun, landmarks, and hand-drawn charts. There are no modern railways, aircraft, engines, GPS, or standardized national time zones.

## Geography hierarchy

- Four major continents and eight islands remain on the approved FK-MAP-021 coast geometry.
- Each continent is divided into three original countries (12 initial countries total).
- Each country has its own biome, climate profile, capital, and secondary settlement in the initial atlas dataset.
- Country boundaries are shown as dashed political/cartographic lines, not as coastlines. Their eventual canonical geometry must be clipped to the actual land polygons and reviewed at multiple zoom levels.
- Terrain overlays distinguish mountain ridges, contour/height bands, river valleys, plateaus, wetlands, and lowlands. The current SVG atlas is an initial relief annotation layer, not a finished 3D terrain model.
- Climate is assigned by latitude, elevation, prevailing winds, ocean influence, and seasonal rainfall. The current 12-country climate labels are first-pass worldbuilding data, to be refined after the heightfield and wind model exist.
- Vegetation and wildlife must be region-specific. Do not scatter one small-town set of trees and animals evenly over all land. Species density and visual assets should follow biome, elevation, season, and available water.

## Coordinate and time model

The map uses an equirectangular coordinate plane:
- Width: 4096 world units, mapping longitude -180° to +180°.
- Height: 2048 world units, mapping latitude +90° to -90°.
- Equator: y = 1024.
- Prime meridian: x = 2048.
- Longitude at x: x / 4096 * 360 - 180.
- Latitude at y: 90 - y / 2048 * 180.

The world clock is simulation time, not the player's device clock:
- UTC is the stable reference clock at the prime meridian (0° longitude).
- Local mean solar time is calculated from longitude at four minutes per degree east or west of UTC.
- The equator affects latitude and climate, not time-zone offset.
- The fictional setting predates standardized civil time zones and daylight-saving time; use local solar time rather than modern political time zones.
- A strategic WEGO round currently advances the simulation clock by six in-world hours. This is a prototype pacing rule; ship travel duration will later be derived from route length, vessel speed, wind, and sea state.
- Selecting any map coordinate updates the local solar clock; selecting a named settlement also shows its country and climate.

## Camera and performance

- Keep pinch zoom anchored around the midpoint of two fingers and preserve one-finger panning.
- Camera transforms are coalesced to one animation-frame update, use a compositor-friendly 3D transform, and retain a bounded maximum zoom intended for terrain, settlement, tree, and wildlife detail rather than street-level inspection.
- Keep the map plane and SVG overlays on a single transform; do not independently move labels, borders, and routes.
- Future 3D terrain should use LOD, instancing, compressed glTF assets, and reduced animation density at far zoom. Never load high-poly source meshes indiscriminately.

## Current implementation boundary

Implemented in this branch:
- 12 country records, 24 settlement records, biome/climate metadata, eight dashed country-divider paths, relief/ridge/contour/river annotations, and latitude/longitude helpers.
- A simulation UTC clock, local solar time at any tapped map coordinate, country/city identification near settlements, and climate text for the selected settlement.
- Frame-coalesced camera updates, pointer capture, increased but bounded zoom range, and wheel zoom.

Not yet complete:
- Fully clipped country polygons and authoritative country borders.
- Heightfield/mesh-based 3D relief, biome-driven vegetation placement, seasonal climate simulation, and species distribution.
- Route-dependent ship travel time, calendar months/seasons, and day/night lighting tied to local solar time.
- Real device/browser acceptance for touch latency and camera smoothness.

The current data is an authored fictional atlas draft. It is not a claim that the map corresponds to real-world national borders or modern time zones.
