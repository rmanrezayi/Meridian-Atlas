# External Review Prompt — New Strategy Game

You are an independent senior game director, systems designer, and mobile strategy UX reviewer. Critique this game concept from first principles. Do not flatter the author and do not assume the previous game should be cloned.

## Context
We are building a new strategy game on a reviewed world map with four continents and eight islands. The old browser game is only a reference for interaction patterns that players already used successfully: map-first HUD, draggable cards, deck editing, contextual target selection, route previews, persistent player settings, audio/haptics, and mobile pan/zoom. We explicitly do NOT want to reuse its story, names, factions, characters, card content, artwork, portraits, color coding, or strategic objectives.

Working concept (provisional): **MERIDIAN — The Shattered Currents**. A major shift in global ocean currents opens new sea lanes and exposes strategic passages. Rival expedition coalitions compete to chart the world, establish ports, secure resources, and connect navigation beacons across four continents and eight islands. The desired player fantasy is: "I read the world, plan a route, commit scarce orders, and turn a small expedition into a network that controls the sea."

Three provisional asymmetric playstyle archetypes:
- Surveyors: reconnaissance, route intelligence, discovery rewards; weaker direct assault.
- Foundry League: infrastructure, production, defense; slower expansion.
- Free Captains: mobility, raids, opportunistic captures; fragile supply and weaker static defenses.
These are placeholders, not final faction names or lore.

## Proposed game loop
Survey unknown areas → plan route and inspect risk/supply → drag a command card onto a legal map target → fleets/units resolve actions → land and contest a site → establish supply/trade links → draw/recycle cards and adapt the deck.

Cards are original orders/operations rather than unit/spell cards:
- Command: move, escort, regroup, blockade, land, withdraw.
- Recon: survey, shadow a fleet, reveal a hazard, plant a false signal.
- Logistics: supply line, resupply, trade, repair, construct harbor.
- Tactics: ambush, feint, screen, sabotage, counter-raid.
- Development: upgrade port, production, research doctrine.

A five-card visible hand is only a starting hypothesis. Three candidate resources: Supplies, Materials, Credits, plus a regenerating Command meter. Occupation requires landing and holding/contesting; arrival alone never captures. Fog has unexplored, explored-but-stale, and currently-visible states.

Proposed victory routes:
1. Network control: hold and connect strategic ports/beacons.
2. Economic ascendancy: achieve trade/income target while maintaining routes.
3. Expedition prestige: discover and secure valuable sites.
Military domination may be possible but should not be the only viable path.

Initial prototype target: one player vs lightweight AI, 12–18 minute test match, 10–12 cards, 3 unit types (scout, fleet/transport, land force), 4–6 neutral sites, a complete explore → plan → order → travel → land → contest/capture → supply/return loop.

## Research already consulted
- Stormbound: tactical positional pressure from card-to-board deployment.
- Warcana: deckbuilding as a real-time strategy/base-defense command layer.
- Northgard: expansion pacing and multiple distinct victory routes.
- Bad North: readable island encounters and meaningful landing/position choices.
- GDC Race for the Galaxy: multi-use cards and resource conversion.
- Community discussions on fog of war, hidden information, counterplay, and cognitive overload.

## Your assignment
Give a rigorous critique and a concrete improved design. Address:

1. **Core fun:** What is the most compelling repeatable decision? What is generic or unconvincing?
2. **Genre and pace:** Should this be real-time, pause-and-plan, simultaneous short phases, or turn-based? Compare mobile usability, tension, and implementation risk. Pick one and explain why.
3. **Map gameplay:** How should four continents and eight islands create chokepoints, exploration, resource competition, and meaningful sea/land routes? What must be avoided?
4. **Cards:** Recommend hand size, deck size, draw cadence, costs, card families, multi-use vs single-use, and how to prevent dead hands or dominant cards. Give 8–12 example original cards with target, cost, effect, counterplay, and timing.
5. **Economy:** Are Supplies/Materials/Credits enough? Which should be removed or combined? How should supply lines and ports matter without turning into busywork?
6. **Combat and uncertainty:** Suggest a readable combat resolution model, scouting value, fog states, and fair counterplay. Avoid opaque dice outcomes.
7. **Victory:** Design 2–3 distinct but balanced victory routes. Explain how each forces opponents to react.
8. **AI:** What is the smallest credible AI opponent for the first playable build? Define its decision priorities and readable mistakes.
9. **First 10 minutes:** Give a minute-by-minute onboarding and escalation plan.
10. **UI/UX:** Propose a fresh visual direction and a mobile-first HUD/card interaction layout. Keep the interaction grammar, not the old visual identity.
11. **Scope:** Separate must-have MVP, next milestone, and tempting features to defer.
12. **Risks:** Identify the five highest design risks and cheap tests that can falsify each one.

## Constraints
- Do not copy any named commercial game's exact mechanics, art, lore, UI, card text, or faction identity.
- Do not reuse the previous game's names, characters, faction identities, cards, portraits, palette, or story.
- Do not recommend adding many resources or cards just to create apparent depth.
- Prefer meaningful tradeoffs, readable feedback, strong counterplay, and testable rules.
- Be candid. If the concept is weak, propose a stronger alternative and explain what should be discarded.

## Output format
Start with a one-paragraph verdict. Then provide:
- recommended core design (one clear direction),
- revised loop,
- example cards table,
- economy and victory rules,
- first-10-minutes tutorial,
- MVP scope and risks,
- five questions the developer must resolve.
End with the single most important prototype test to run first.
