# 200-Country Multiplayer and Telegram Architecture

## World scale and starting positions

- The four approved continent coast polygons are unchanged.
- The atlas is divided into 200 original country regions: 50 per continent.
- Country boundaries are generated as Voronoi cells and clipped against their actual continent polygon. This keeps political borders on land and gives each country a distinct contiguous territory.
- Every country has a generated capital, town, and harbor (600 settlement/city records total). A player selects a continent, country, city, and ethnicity when joining.
- Multiple players may start in different unoccupied cities within the same country. The first player to occupy the country's selected capital becomes its initial sovereign; city ownership remains individually tracked.
- Names, ethnic identities, languages, governments, strategic traits, climate, biomes, and resource profiles are original fictional worldbuilding. No film/book/game character, faction, or protected lore is imported.

## Territory and elimination rules

- Every city has a stable ID, current owner, capital flag, and neighboring city IDs.
- A player begins by claiming one unoccupied city. The city is the player's initial seat of power.
- Neutral neighboring cities can be occupied if connected to a city the player controls.
- A city owned by another active player requires an active war or a ratified transfer/surrender agreement.
- Capturing a country's capital transfers its country-level controller and updates the country display name to the victor's polity name. The underlying geographic country/city IDs remain stable for saves, statistics, and rollback.
- A player is eliminated only when they own no cities. Elimination changes the player status and dissolves their active alliances; it does not delete their history, diplomacy, or match record.
- A conquered player may later return only through an explicit exile/re-entry game rule; not silently through the Telegram bot.

## Diplomacy and public records

- Alliances and treaties are proposals until every required signatory accepts.
- Treaty types can include alliance, mutual defence, non-aggression, trade, passage, ceasefire, annexation, and surrender.
- War declarations are structured game events, not ordinary chat messages.
- Diplomatic statements and agreements have immutable IDs, authors, signatories, signatures, status, timestamps/revisions, and public/private visibility.
- A Telegram channel is a public bulletin board. Posting a statement to the channel does not itself mutate game state. Only a verified bot/API command or a fully signed in-game document can do that.
- Channel posts should include a document ID and a Mini App link to the canonical record. Edited/deleted channel posts must not rewrite signed history.

## Telegram onboarding flow

1. /start -> choose language and view world map.
2. Select one of four continents.
3. Select an available country.
4. Select one available city (capital, town, or harbor).
5. Select one of that country's ethnicity options (or a user-defined name subject to moderation).
6. Confirm the founding charter and claim the city.
7. Bot returns a signed player/city receipt and opens the Telegram Mini App at the selected map location.

The bot should use inline keyboards with stable callback payload IDs, not city names as identifiers. Country/city availability must be rechecked server-side at confirmation to prevent two users claiming the same city concurrently.

## Server authority and scaling

The browser and Telegram client are untrusted presentation layers. They must never decide ownership, combat, alliance status, or player elimination.

Recommended production components:
- Telegram Bot API webhook with secret-token validation.
- Mini App backend verifying Telegram Web App initData HMAC and freshness on every authenticated session.
- PostgreSQL as the authoritative source of truth; transactions and unique constraints prevent double claims.
- Redis for short-lived sessions, rate limits, matchmaking queues, and event fan-out (not as the only source of truth).
- A command/event service for join, movement, occupation, war, treaty, signature, and elimination.
- Transactional outbox for reliable Telegram bot/channel announcements after database commits.
- WebSocket or bounded polling for map updates; clients subscribe only to visible regions and relevant diplomacy events.

Suggested core tables:
- players, countries, cities, city_ownership_history
- alliances, wars, treaties, treaty_signatures
- diplomatic_documents, document_signatures
- game_events, telegram_updates, outbox_messages
- player_sessions, moderation_actions

Suggested endpoints:
- POST /api/v1/onboarding/preview
- POST /api/v1/onboarding/claim
- GET /api/v1/world/continents/:id/countries
- GET /api/v1/countries/:id/cities
- POST /api/v1/cities/:id/occupy
- POST /api/v1/diplomacy/treaties
- POST /api/v1/diplomacy/treaties/:id/sign
- POST /api/v1/diplomacy/wars
- POST /api/v1/diplomacy/documents
- POST /api/v1/diplomacy/documents/:id/sign

Every mutating request requires authenticated player identity, idempotency key, server-side authorization, and a database transaction. Never accept player IDs, ownership claims, or signatures from an unsigned client payload.

## Current implementation boundary

Implemented in this feature branch:
- 200 generated country records (50 per continent), 600 settlements, unique original country names, biome/climate/resource/ethnicity/language/government/strategic-trait metadata.
- Country Voronoi territories clipped to the four continent coast polygons and rendered as dashed borders.
- Country names shown at continental zoom; settlement labels appear only at closer zoom to avoid map clutter.
- Pure JavaScript rules prototype for city claims, multiple city starts in one country, alliances requiring both signatures, war, city conquest, elimination, and multi-party statement signatures.
- Automated regression tests for atlas generation and core political rules.

Not yet implemented:
- Production backend, PostgreSQL schema/migrations, Telegram bot, webhook, Mini App authentication, channel publishing, anti-cheat, moderation, or live multi-user synchronization.
- The political rules module is a domain prototype, not a secure multiplayer server. Do not deploy it as a client-authoritative game.
- Live ownership styling and border renaming still need to be connected to persisted match state.
- Procedural borders need visual inspection on all zoom levels and a human geography pass for strategic balance.
