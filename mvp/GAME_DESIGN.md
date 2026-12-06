# New World Game Design — Direction 0.2

> Status: proposed direction for prototyping, not final lore or balance. The previous game is a reference for interaction patterns and proven systems only. Its story, names, factions, characters, art, card identities, and strategy are NOT carried forward.

## 1. Product principle

Build a new strategy game on FK-MAP-021. Reuse the useful interaction grammar from the previous game—map-first play, draggable cards, deck editing, contextual targeting, route previews, layered HUD, player settings, and responsive touch controls—while inventing a distinct world, narrative, factions, card set, economy, visual language, and victory model.

Do not reuse legacy character names, faction names, card names, portraits, illustrations, lore, or old faction color coding. Do not copy card art or character art. Do not treat legacy balance values as design requirements.

## 2. Working concept: MERIDIAN — The Shattered Currents

Working title only; naming and lore need creative review.

A planet-wide shift in ocean currents has opened previously unreachable sea lanes and exposed new strategic passages between four continents and eight islands. Independent expedition coalitions race to chart the world, establish safe harbors, secure rare materials, and connect a network of navigation beacons. The player is a fleet-and-settlement commander, not a pre-existing hero from the old game.

The conflict is not a simple good-versus-evil war. Rival coalitions have competing economic, exploration, and military doctrines. The map is a living strategic network: ports create reach, supply routes sustain armies, islands provide forward staging, and control of chokepoints changes what the player can safely do.

### Strategic fantasy
"I can read the world, plan a route, commit scarce orders, and turn a small expedition into a network that controls the sea."

### Three provisional doctrine archetypes
Names and art are not locked:
- **Surveyors:** superior reconnaissance, route information, and discovery rewards; weaker direct assault.
- **Foundry League:** stronger infrastructure, production, and defensive positions; slower expansion.
- **Free Captains:** faster naval mobility, raids, and opportunistic captures; fragile supply and weaker static defenses.

These are design archetypes for testing asymmetry, not final faction names or lore.

## 3. Turn model — fast simultaneous planning (WEGO)

The MVP uses short planning phases followed by simultaneous resolution: players inspect the map and queue legal orders; orders lock; both sides resolve against the same phase snapshot using deterministic conflict rules; then the world advances and outcomes are revealed. This is not continuous real-time. It preserves deliberate mobile-friendly planning while allowing ships, weather, and opposing plans to meet during resolution. Exact phase timers remain open until usability tests.

## 4. Core match loop

1. **Survey:** spend an order or deploy a scout to reveal unknown coastlines, resources, neutral sites, and enemy traces.
2. **Plan:** inspect route risk, travel time, supply reach, and likely enemy response. The game previews consequences before commitment.
3. **Commit:** drag an order card from the hand onto a legal map target—fleet, region, port, route, settlement, or enemy formation.
4. **Resolve:** fleets sail, units move, construction progresses, and opponents respond. The world remains readable while actions resolve.
5. **Secure:** land at a valid beachhead, contest a site, then occupy it. Arrival alone never grants instant ownership.
6. **Connect:** establish supply and trade links between friendly ports. Isolated outposts become vulnerable and less productive.
7. **Adapt:** draw/recycle cards, refit the deck, unlock new operations, and react to the opponent's strategy.

A match should produce meaningful choices even when the player has only a few cards. Every card should have a clear target, cost, timing, counterplay, and visible consequence.

## 5. Card system — new content, familiar interaction

Cards are **orders and operations**, not reskinned legacy units or spells. The old game's successful hand/deck interaction can be retained, but all card names, art, mechanics, costs, and synergies must be original.

Proposed card families:
- **Command:** move, escort, regroup, blockade, land, withdraw.
- **Recon:** survey a region, shadow a fleet, reveal a route hazard, plant a false signal.
- **Logistics:** establish a supply line, resupply, trade, repair, construct a harbor.
- **Tactics:** ambush, feint, screen, sabotage, counter-raid.
- **Development:** upgrade a port, improve production, research a doctrine.

Prototype hand: four visible cards as an initial test, with a small deck. Cards are dual-use candidates: play the printed order on a legal target, or expend the card for a modest fallback action (such as emergency supply or basic movement). Essential actions must remain possible when the hand is poor. Hand size, draw cadence, fallback values, costs, and deck size must be playtested.

Card interaction requirements:
- Drag from hand to map; valid targets highlight and invalid targets explain why.
- Show cost, range, travel/resolve time, and risk before the player commits.
- Support tap-to-select then tap-target for touch accessibility.
- Allow cancel/undo before resolution where safe.
- Clearly distinguish a card being unavailable due to cost, cooldown, missing tech, or illegal target.
- Card detail view on tap/long-press; deck editor to swap active and reserve cards.
- The hand must not obscure the most important map action area on mobile.

## 6. Strategic systems

### Economy
Start with three readable resources, subject to balance tests:
- **Supplies:** sustain fleets, expeditions, and occupation forces.
- **Materials:** construct and upgrade ports, defenses, and infrastructure.
- **Intel:** unlock reconnaissance opportunities and support exploration progression.

A separate **Command** allowance limits how many orders can be committed per round. Credits are deferred unless playtests show that Supplies, Materials, and Intel cannot express the economy clearly.

### Territory and logistics
- Four continents and eight islands form the macro geography.
- Every strategic site has a stable ID, land/sea anchor, owner, production, vision, and valid approach routes.
- Ports extend naval reach; connected ports create supply corridors.
- Land forces must use validated land corridors; ships must use validated sea corridors.
- A capture requires landing/occupation and can be contested. A fleet merely passing a site does not capture it.
- A disconnected site has reduced production and is vulnerable to blockade.
- Neutral sites create early-game expansion decisions; high-value sites should have multiple viable approaches.

### Information
- Use layered fog: unexplored, explored-but-stale, and currently visible.
- Recon should provide actionable information, not just reveal pretty map art.
- Enemy traces can be approximate when out of vision; do not expose hidden unit state through shared UI or logs.
- Teammate vision sharing, if multiplayer is added, should be an explicit game rule and setting.

### Combat
- MVP combat should resolve through unit matchup, position, preparation, supply, and a small amount of uncertainty.
- Preview likely outcome bands and losses before commitment; avoid false precision.
- Keep counters legible: escort counters raiders, scouting counters ambush, blockade pressures ports, coastal defense counters landings.
- No instant win from a single card. Every powerful operation needs cost, warning, or counterplay.

## 7. Victory and match pacing

Prototype three alternative victory paths:
1. **Network control:** hold and connect a required number of strategic ports/beacons.
2. **Economic ascendancy:** reach a target trade/income score while maintaining supply routes.
3. **Expedition prestige:** discover and secure enough high-value sites.

Military domination remains possible, but should not be the only viable strategy. Victory paths must force opponents to respond rather than allow passive point farming.

Initial test target: a short 12–18 minute match against one lightweight AI opponent on the existing map, with a clear first 3-minute onboarding. This is a hypothesis, not a final session-length promise.

The three victory paths are Discovery (map and expedition objectives), Commerce (connected supply/trade network), and Maritime Control (holding strategically important passages/sites). Numerical thresholds and exact required sites remain unassigned until the real map graph and match simulations are tested.

## 8. Interface: preserve interaction grammar, invent the visual identity

Carry forward useful UX patterns only:
- Map-first full-screen play with pan, pinch zoom, and clear reset/fit controls.
- Compact top HUD for resources, command capacity, match state, and alerts.
- Bottom card hand with drag/drop and tap-to-target fallback.
- Contextual selection panel for the chosen site, fleet, unit, or route.
- Route preview and risk comparison before dispatch.
- Deck builder with active hand and reserve collection.
- Settings and profile access without covering the map.
- Event log/notification center for important outcomes.
- Responsive layout and accessible touch target sizes.

Reinvent all visual identity:
- New title/logo, typography, palette, icons, card frames, map markers, unit silhouettes, effects, sound, and illustration direction.
- Do not use the legacy navy/gold/cyan faction palette as an automatic default.
- Visual direction candidate: premium nautical cartography mixed with clean tactical instrument design—distinctive coast/sea materials, clear strategic overlays, and original iconography. Validate this against alternative directions before commissioning a large asset set.

## 9. Settings to carry as capabilities, not old styling

The previous game exposes useful settings categories. Rebuild them with new naming and visual design:
- Background music toggle and volume.
- Sound effects toggle and volume.
- Haptic feedback toggle.
- Unit/route label visibility.
- Visual-effects quality level (high/reduced).
- Player display name and avatar/profile controls.
- Developer/test mode gated separately from normal player settings.

Add only when useful: colorblind-friendly overlays, reduced motion, text scale, camera sensitivity, and language selection. Settings must persist locally and be validated on desktop and mobile.

## 10. MVP scope — build the fun before the empire

Do not attempt the full feature catalogue in one pass. The first complete playable slice should include:
- One player vs one lightweight AI opponent.
- The approved map, with reviewed strategic anchors and corridors.
- One starting port per side, 4–6 neutral strategic sites, and 2–3 resource sites.
- Three resources: Supplies, Materials, Intel; plus a limited Command allowance.
- First vertical slice: four original order cards, then expand toward 10–12 only after the loop works.
- First vertical slice: Scout and Convoy; add a simple combat unit only if playtests show that contesting sites needs it.
- Candidate structures: Harbor, Depot, Beacon; implement only those required by the slice.
- Explore → plan route → issue order → travel → discover/land → contest site → establish supply → return.
- First slice uses one temporary victory condition; add and balance the other two after map presence and logistics work.
- Save/load, pause, speed control, tutorial prompts, and match settings.

Only after this loop is fun should we add more units, cards, doctrines, campaign progression, multiplayer, or elaborate effects.

## 11. Technical constraints and map integration

- Keep FK-MAP-021 geometry unchanged.
- Keep the existing HTML image + DOM/SVG overlay + CSS transform renderer; no Canvas/WebGL rewrite.
- Build a new map registry with stable gameplay IDs, separate land anchors and docks, and explicit route corridors. Use a graph for strategic navigation, not pixel-by-pixel physics.
- The current SVG confirms four continent polygons and eight island polygons. The islands are arranged as two southern archipelagos (four western and four eastern); do not assume a three-large/five-small split or invent a crescent gulf/unique choke point without geometric verification.
- Derive strategic sites, island capacity, choke points, and sea lanes from measured geometry and validated approaches; do not assign regional economic roles based only on compass quadrant.
- Validate all anchors against actual land/water geometry. Never infer a dock from a visual marker or use the legacy portrait/landscape percentages as canonical world coordinates.
- Keep the new MVP isolated from the legacy root game and legacy save data.
- Use deterministic simulation rules where practical so automated tests can replay matches.
- Test real interactions in browser; syntax-only tests do not prove gameplay.

## 12. Research references and design takeaways

- **Stormbound:** card deployment can create board-position pressure and meaningful hand/deck choices. Borrow the clarity of card-to-board targeting, not its art, factions, or lane rules. https://store.steampowered.com/app/790600/Stormbound/
- **Warcana:** deckbuilding can structure a real-time strategy/base-defense loop. Its official overview makes the relationship between deck, base, and staged action explicit. Borrow the idea that deck choices shape strategic identity; avoid copying its horde/base-defense structure. https://www.team17.com/games/warcana
- **Northgard:** expansion, economy, and multiple victory paths create distinct strategic commitments. The Game Developer design interview is useful for understanding how expansion pacing supports varied victory conditions. https://www.gamedeveloper.com/design/crafting-the-multiple-victory-states-of-the-rts-i-northgard-i-
- **Bad North:** island-scale tactical readability and consequential landing/position choices. Borrow clarity and readable island encounters, not its Vikings, art, or squad rules. https://ninjutsugaming.com/en/reviews/bad-north/
- **GDC — Race for the Galaxy:** multi-use cards, resource conversion, and luck mitigation are relevant to designing a card system with more than one viable use. https://www.youtube.com/watch?v=JcyyeAww2wc
- **Community design discussion:** hidden information and multi-use cards can create meaningful uncertainty, but card choices must not become the only source of fog of war. https://www.reddit.com/r/tabletopgamedesign/comments/1wx84sb/design_discussion_emulating_the_starcraft/
- **Community RTS discussion:** map control is strategically useful when scouting gives information and control denies resources or routes. https://www.reddit.com/r/RealTimeStrategy/comments/dq4ltn/what_is_a_rts_that_rewards_map_exploration_and/

## 13. Open design questions for external review

1. Does fast simultaneous planning (WEGO) create better mobile depth than strict turn-taking?
2. Are three victory paths understandable and mutually viable on this geography?
3. Is a four-card hand and dual-use order system enough meaningful choice without excessive cognitive load?
4. Do Supplies, Materials, and Intel create enough strategic distinction, or is a separate currency necessary?
5. What is the smallest AI opponent that creates readable counterplay?
6. Which visual direction is distinctive and readable at phone scale?
7. What should the first 10 minutes teach, and what should remain hidden until later?

## 14. Non-goals for this milestone

- No legacy lore, characters, faction names, card names, art, portraits, or faction color coding.
- No full multiplayer/backend until the single-player core loop is fun and deterministic.
- No full 4X tech tree, dozens of resources, or large unit catalogue in the first MVP.
- No cosmetic map edits to FK-MAP-021.
- No merge to main or production integration without explicit user approval.


## 15. External review synthesis — GPT + Gemini

The two independent reviews converge on an expedition strategy built around geography, ocean conditions, information, command cards, and logistics. Adopt these combined decisions for prototyping:

- **Pacing:** fast simultaneous planning/resolution (WEGO), rather than continuous real-time. Validate phase duration in playtests.
- **Map model:** graph-based sea/coastal navigation over the unchanged FK-MAP-021 SVG. A 35–45 node graph is only a planning estimate; derive the actual graph from validated docks, coasts, and navigable corridors.
- **Ocean:** deterministic or seeded current cycles with a visible next-shift preview. Wind, storm, and fog are abstract regional modifiers, not fluid simulation.
- **Cards:** start with four in hand and test dual-use fallback actions. Do not lock deck size or draw cadence before playtests.
- **Economy:** begin with Supplies, Materials, and Intel plus Command allowance. Defer Credits unless a test demonstrates a separate economic need.
- **Units:** start with Scout and Convoy in the first slice. Add a combat vessel or land force only when the contest/capture loop requires it.
- **Information:** use unexplored / stale chart / currently visible states. Stale charts show last-known information, not live enemy state.
- **Nature:** later add at most one storm front and one migrating fauna group as graph agents. No full animal, fluid, or weather physics in the MVP.
- **AI:** one utility-scored opponent with legal information and a clear strategic bias; add more personas after the first complete match works.

### Map-grounding correction

Inspection of mvp/world.svg confirms four continent polygons and eight island polygons. The island polygons are split into two southern archipelagos of four each. Gemini's specific claim of three large southern islands plus five small islands, and its proposed crescent gulf/unique choke point, are not established by the current SVG and must not be encoded as facts. All strategic geography must be measured and validated.

### Deferred ideas

- Full ecological simulation, detailed animal physics, multiple human NPC factions, multiple AI opponents, complex naval combat, diplomacy, and broad technology trees.
- Hard-coded victory thresholds such as 100 points or four of six choke points before match simulation supports them.
- Exact phase timers and 10–12 turn match limits before usability tests.


## 16. Prototype implementation checkpoint — 2026-12-05

The first WEGO shell is now implemented in `mvp/index.html`:
- Planning queue with four original operations, a two-order Command cap, visible queued orders, and undo-before-lock.
- Lock/resolve advances a round using deterministic subphases (movement, survey, supply, establishment). This is staged deterministic resolution, not yet a full shared-snapshot conflict simulator.
- Supplies, Materials, Intel, and Command are represented in the HUD. Played cards cycle to the back of the hand after resolution.
- The current AI placeholder takes one basic survey or supply action each round; it does not yet move, expand, or contest.
- Initial MERIDIAN visual identity uses a distinct forest/stone and copper direction. This is an early prototype skin, not final art direction.
- Automated geometry checks confirm all 12 current strategic centers are inside the intended SVG land polygons and each has a candidate offshore approach point 45 world units beyond its nearest coast edge. This does not yet validate the complete navigation graph, route corridors, dock quality, or gameplay balance.
- Latest confirmed CI at this checkpoint: run 47487082070, 11 tests passed, including syntax and geometry assertions. Real browser/mobile acceptance remains pending.

The next implementation milestone is a sparse, geometry-grounded sea graph with route preview and legal-target validation. Do not treat the direct movement placeholder as final navigation.


## 17. Geometry-based navigation milestone — 2026-12-05

A first executable sea-route layer is now connected to the WEGO movement card:
- New isolated module: `mvp/navigation.js`. It reads the unchanged FK-MAP-021 land polygons encoded from the approved SVG and derives an offshore approach point for each of the 12 strategic sites.
- The prototype navigation surface is a 48-world-unit grid. Water cells are searched with four-neighbor breadth-first search; candidate sea segments are sampled against all land polygons and rejected if they cross land.
- All 12 sites currently have routes to the other 11 sites: 132 directed origin/destination pairs pass automated checks. The route preview is drawn on the map before a movement order is added to the queue.
- Movement orders reject unreachable destinations and scale supply cost with route length (capped at four supplies). The routefinder recomputes the voyage at resolution, so a stale queued route cannot bypass legality.
- Regression suite: GitHub Actions run 47487614019 passed all 14 tests on commit f108c1dce6469e89bed5858a9b99d8c9d3c5cfee, including all-pairs connectivity and land-crossing checks.

Limitations:
- This is a coarse grid routefinder, not a designer-authored navigation graph. It does not yet model currents, hazardous waters, ship classes, narrow-channel clearance, or dynamic blockades.
- The line from a land site marker to its offshore approach is a port-access visual segment; the sea portion between offshore approaches is what is checked against land.
- No real browser/mobile visual acceptance has been performed. The route overlay, pan/zoom behavior, touch interaction, and map readability still need manual validation.

Next: validate route rendering on desktop/mobile, then make the AI choose legal routes and contest neutral sites. Do not expand card count or add combat until this strategic loop works.


## 18. First competitive AI loop — 2026-12-05

The AI now uses the same geometry-based routefinder as the player:
- It plans one order per round, preferring to move to the nearest reachable site that is not already owned by either side.
- It pays the same distance-scaled supply cost and material cost for movement.
- After reaching a neutral site, it establishes an outpost on a later round if it can afford the action.
- It replenishes supplies when low and falls back to a survey when it has no affordable expansion.
- If the player captures the AI's planned destination earlier in the same resolution, the AI move is cancelled rather than silently occupying a player-owned site.
- The HUD now shows both player and AI outpost counts.

This is a greedy baseline AI, not a full strategic opponent: it does not reason about future network connectivity, defend holdings, attack player ports, use fog/current information, or adapt its card/command economy.

CI run 47487759862 passed all 15 tests on commit 65762ee43504d99396e4f439f7622b36e90b49c9. Browser/mobile playtesting and balance validation remain open.


## 19. First exploration fog layer — 2026-12-05

- The player's chart begins with only the starting harbor known. Unsurveyed strategic sites display an unknown marker/name rather than their full place name and region.
- A survey order reveals the selected site and awards Intel; arriving at a site also reveals it.
- AI discovery is tracked separately and its own movement/survey reveals sites for the AI. (The current prototype does not yet render a separate AI information view.)
- Existing local saves are given a safe discovery default on load, including the player's current site and the AI's current site.
- Stale-chart aging, visibility radius, current information, and hidden enemy orders are not implemented yet.

GitHub Actions run 47488519770 passed all 16 tests on commit 7e1952b2cd9d98ff94498cec9df39268012c0b6e. This is a basic exploration-information layer, not a complete fog-of-war system.


## 20. Stale-chart information aging — 2026-12-05

The first fog layer now distinguishes:
- **Unexplored:** marker shows `؟`; site name/region are hidden.
- **Charted:** survey or arrival reveals the site and records the round of last reliable information.
- **Stale:** after three rounds without a refresh, a non-owned/non-occupied site displays a stale marker and “needs review” status.
- **Currently visible / secured:** the player's current site and owned ports remain fresh regardless of chart age.

Surveying and arriving refresh the chart timestamp. The AI maintains its own discovery timestamps, although a separate AI information display is not implemented yet.

GitHub Actions run 47488694036 passed all 17 tests on commit c60eea1492348a53fe6f9028a98093b9ba1479ee. Currents, visibility radius, and hidden enemy orders remain future work.
