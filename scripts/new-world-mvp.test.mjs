import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import navigation from "../mvp/navigation.js";

const html = readFileSync(new URL("../mvp/index.html", import.meta.url), "utf8");
const svg = readFileSync(new URL("../mvp/world.svg", import.meta.url), "utf8");

test("new world SVG keeps the approved 2:1 world plane", () => {
  assert.match(svg, /width="4096" height="2048" viewBox="0 0 4096 2048"/);
});

test("new world SVG contains exactly four continents and eight islands", () => {
  const ids = [...svg.matchAll(/data-id="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(ids.filter((id) => id.startsWith("continent_")).length, 4);
  assert.equal(ids.filter((id) => id.startsWith("island_arch_")).length, 8);
  assert.equal(new Set(ids).size, 12);
});

test("MVP has all twelve selectable destinations and versioned local save", () => {
  for (const id of [
    "capital", "north_port", "southwest_port", "southeast_port",
    "island_w1", "island_w2", "island_w3", "island_w4",
    "island_e1", "island_e2", "island_e3", "island_e4"
  ]) assert.match(html, new RegExp('id:"' + id + '"'));
  assert.match(html, /fk_meridian_wego_v1/);
  assert.match(html, /function resolveRound/);
  assert.match(html, /function queueCard/);
});

test("MVP inline JavaScript parses without syntax errors", () => {
  const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.equal(scripts.length, 1);
  assert.doesNotThrow(() => new vm.Script(scripts[0][1], { filename: "mvp/index.html" }));
});

test("MVP references its colocated world map asset", () => {
  assert.match(html, /src="\.\.\/mvp\/world\.svg"|src="\.\/world\.svg"/);
});

test("MVP exposes original command cards and map-target drag interaction", () => {
  for (const cardName of ["اعزام اکتشاف", "خوانش ساحل", "کاروان پشتیبانی", "ساخت لنگرگاه"]) {
    assert.ok(html.includes(cardName), "missing command card: " + cardName);
  }
  assert.match(html, /function queueCard/);
  assert.match(html, /state\.orders\.push/);
  assert.match(html, /dataTransfer\.setData/);
  assert.match(html, /addEventListener\("drop"/);
  assert.match(html, /fk_meridian_wego_v1/);
});

test("WEGO orders are queued before resolution and locked as a round", () => {
  assert.match(html, /id="lockBtn"/);
  assert.match(html, /id="queueList"/);
  assert.match(html, /id="undoOrderBtn"/);
  assert.ok(html.includes('undoOrderBtn").addEventListener("click"'));
  assert.match(html, /state\.orders\.push/);
  assert.ok(html.includes('$("lockBtn").addEventListener("click",resolveRound)'));
  assert.match(html, /state\.orders=\[\]/);
  assert.match(html, /state\.round\+\+/);
  assert.match(html, /state\.command=2/);
  assert.match(html, /resolutionOrder=playerOrders\.slice\(\)\.sort/);
});

test("WEGO prototype uses three resources and a bounded command allowance", () => {
  assert.match(html, /materials:8,supplies:6,intel:0,command:2/);
  assert.match(html, /state\.materials/);
  assert.match(html, /state\.supplies/);
  assert.match(html, /state\.intel/);
  assert.match(html, /state\.orders\.length>=state\.command/);
});

test("arrival and ownership remain separate actions", () => {
  assert.match(html, /state\.current=o\.targetId/);
  assert.match(html, /state\.owned\.push\(here\)/);
  assert.match(html, /if\(!state\.owned\.includes\(here\)/);
});


function parseMapGeometry() {
  const polygons = [...svg.matchAll(/<polygon data-id="([^"]+)" points="([^"]+)"/g)].map((m) => ({
    id: m[1],
    points: m[2].trim().split(/\s+/).map((pair) => pair.split(",").map(Number))
  }));
  const locationBlock = html.slice(html.indexOf(" const locations=["), html.indexOf(" ];", html.indexOf(" const locations=[")) + 3);
  const locations = [...locationBlock.matchAll(/\{id:"([^"]+)",name:"([^"]+)"[^}]*x:(\d+),y:(\d+),kind:"([^"]+)"\}/g)].map((m) => ({
    id: m[1], x: Number(m[3]), y: Number(m[4])
  }));
  return { polygons, locations };
}

function pointInPolygon(point, polygon) {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [xi, yi] = polygon[i], [xj, yj] = polygon[j];
    if ((yi > point.y) !== (yj > point.y) &&
      point.x < ((xj - xi) * (point.y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

function polygonCentroid(points) {
  let area = 0, x = 0, y = 0;
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const [x0, y0] = points[j], [x1, y1] = points[i];
    const cross = x0 * y1 - x1 * y0;
    area += cross; x += (x0 + x1) * cross; y += (y0 + y1) * cross;
  }
  return { x: x / (3 * area), y: y / (3 * area) };
}

function nearestCoastPoint(point, polygon) {
  let best = null;
  for (let i = 0; i < polygon.length; i++) {
    const a = polygon[i], b = polygon[(i + 1) % polygon.length];
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const t = Math.max(0, Math.min(1, ((point.x - a[0]) * dx + (point.y - a[1]) * dy) / (dx * dx + dy * dy)));
    const candidate = { x: a[0] + t * dx, y: a[1] + t * dy };
    const distance = Math.hypot(point.x - candidate.x, point.y - candidate.y);
    if (!best || distance < best.distance) best = { ...candidate, distance };
  }
  return best;
}

test("all twelve strategic anchors are inside their intended land polygons", () => {
  const { polygons, locations } = parseMapGeometry();
  assert.equal(locations.length, 12);
  for (const location of locations) {
    const containing = polygons.filter((polygon) => pointInPolygon(location, polygon.points));
    assert.equal(containing.length, 1, location.id + " must be inside exactly one land polygon");
    const expected = location.id === "capital" ? "continent_nw"
      : location.id === "north_port" ? "continent_ne"
      : location.id === "southwest_port" ? "continent_sw"
      : location.id === "southeast_port" ? "continent_se"
      : "island_arch_" + location.id.replace("island_", "");
    assert.equal(containing[0].id, expected, location.id + " is mapped to the intended polygon");
  }
});

test("each strategic anchor has a candidate offshore approach point", () => {
  const { polygons, locations } = parseMapGeometry();
  for (const location of locations) {
    const land = polygons.find((polygon) => pointInPolygon(location, polygon.points));
    const center = polygonCentroid(land.points);
    const coast = nearestCoastPoint(location, land.points);
    const vx = coast.x - center.x, vy = coast.y - center.y;
    const length = Math.hypot(vx, vy);
    const approach = { x: coast.x + (vx / length) * 45, y: coast.y + (vy / length) * 45 };
    assert.ok(!polygons.some((polygon) => pointInPolygon(approach, polygon.points)),
      location.id + " offshore candidate must be outside all land polygons");
  }
});


test("navigation exposes a safe offshore approach for every strategic site", () => {
  for (const id of navigation.siteIds) {
    const dock = navigation.dockFor(id);
    assert.ok(dock && Number.isFinite(dock.x) && Number.isFinite(dock.y), id + " needs a valid offshore approach");
  }
});

test("all strategic ports are connected by water-only navigable routes", () => {
  for (const from of navigation.siteIds) {
    for (const to of navigation.siteIds) {
      if (from === to) continue;
      const voyage = navigation.route(from, to);
      assert.ok(voyage, from + " must have a sea route to " + to);
      assert.ok(voyage.distance > 0);
      assert.ok(voyage.points.length >= 4);
      for (let i = 1; i < voyage.points.length - 2; i++) {
        assert.ok(navigation.isNavigableSegment(voyage.points[i], voyage.points[i + 1]),
          from + " -> " + to + " route segment must not cross land");
      }
    }
  }
});

test("navigation rejects invalid and same-site voyages", () => {
  assert.equal(navigation.route("unknown", "capital"), null);
  assert.equal(navigation.route("capital", "capital"), null);
});


test("AI plans legal voyages and can expand to neutral sites", () => {
  assert.match(html, /function planAiOrder\(\)/);
  assert.match(html, /function resolveAiOrder\(order\)/);
  assert.match(html, /action:"move",targetId:next\.id/);
  assert.match(html, /action:"claim",targetId:ai\.current/);
  assert.match(html, /ai\.owned\.push\(ai\.current\)/);
  assert.match(html, /state\.owned\.includes\(order\.targetId\)/);
  assert.match(html, /id="aiOwnedCount"/);
});


test("unexplored sites stay unnamed until survey or arrival reveals them", () => {
  assert.match(html, /discovered:\["capital"\]/);
  assert.match(html, /state\.discovered\.push\(o\.targetId\)/);
  assert.match(html, /label=!known\?"؟":stale\?"≈":l\.name/);
  assert.match(html, /known\?l\.name:"ساحل ناشناخته"/);
  assert.match(html, /ai\.discovered\.push\(ai\.current\)/);
  assert.match(html, /if\(!Array\.isArray\(state\.discovered\)\)/);
});


test("charted sites age into stale intel while current and owned sites stay fresh", () => {
  assert.match(html, /chartedAt:\{capital:1\}/);
  assert.match(html, /state\.round-\(state\.chartedAt\[l\.id\]\|\|0\)>=3/);
  assert.match(html, /owned\?'پایگاه شما':stale\?'نیازمند بازبینی'/);
  assert.match(html, /label=!known\?"؟":stale\?"≈":l\.name/);
  assert.match(html, /state\.chartedAt\[o\.targetId\]=state\.round/);
  assert.match(html, /state\.ai\.chartedAt/);
});


test("living world map includes shore shallows, vegetation, wildlife, clouds, and moving currents", () => {
  for (const token of ['id="shoreGlow"', 'id="tree"', 'id="palm"', 'id="deer"', 'id="bird"', 'id="whale"', '<animateTransform', 'stroke="#9be6df"']) {
    assert.ok(svg.includes(token), "world should include " + token);
  }
  assert.match(svg, /filter="url\(#shoreGlow\)"/);
});

test("game presentation is immersive and map-first rather than a dashboard page", () => {
  assert.match(html, /\.map-shell\{position:fixed;inset:0/);
  assert.match(html, /\.map-frame\{height:100dvh/);
  assert.match(html, /\.deck-panel\{position:fixed/);
  assert.match(html, /\.stats\{position:fixed/);
  assert.match(html, /\.phase-panel\{position:fixed/);
});


test("map zoom uses two-pointer pinch and wheel focal zoom without plus/minus controls", () => {
  assert.match(html, /activePointers=new Map\(\)/);
  assert.match(html, /pointerCenter=\(\)=>/);
  assert.match(html, /activePointers\.size===2/);
  assert.match(html, /frame\.addEventListener\("wheel"/);
  assert.ok(html.includes("Math.max(.9,Math.min(4.5"));
  assert.doesNotMatch(html, /id="zoomIn"|id="zoomOut"/);
});

const atlasSource = readFileSync(new URL("../mvp/world-atlas.js", import.meta.url), "utf8");
const atlasSandbox = { window: {}, document: { getElementById: () => null }, ResizeObserver: undefined, MutationObserver: undefined };
vm.runInNewContext(atlasSource, atlasSandbox);
const atlas = atlasSandbox.window.MeridianAtlas;

test("expanded world atlas preserves all four continents and original founding realms", () => {
  assert.equal(atlas.countries.length, 200);
  assert.equal(new Set(atlas.countries.map(c => c.continent)).size, 4);
  assert.equal(atlas.cities.length, 600);
  assert.ok(["vaelor","orsai","kharad","edras","merovar","sahrin","talar","namar","veyra","iskala","arveth","solkar"].every(id => atlas.countries.some(c => c.id === id)));
  assert.ok(atlas.countries.every(c => c.biome && c.climate && c.cities.length === 3));
  assert.ok(atlas.relief.some(r => r.kind === "ridge"));
  assert.ok(atlas.relief.some(r => r.kind === "river"));
});

test("world clock uses longitude-based local solar time against a stable UTC reference", () => {
  assert.equal(atlas.longitudeAt(0), -180);
  assert.equal(atlas.longitudeAt(2048), 0);
  assert.equal(atlas.longitudeAt(4096), 180);
  const west = atlas.solarTime(0, 720);
  const center = atlas.solarTime(2048, 720);
  const east = atlas.solarTime(4096, 720);
  assert.equal(west.hour, 0);
  assert.equal(center.hour, 12);
  assert.equal(east.hour, 0);
  assert.equal(west.day, 1);
  assert.equal(east.day, 2);
  assert.equal(west.minute, 0);
  assert.equal(atlas.latitudeAt(1024), 0);
});

test("apparent solar clock corrects longitude time with the equation of time", () => {
  for (const day of [1, 80, 172, 266, 355]) {
    const correction = atlas.equationOfTime(day);
    assert.ok(correction > -20 && correction < 20, "equation of time remains within physical bounds");
  }
  const mean = atlas.solarTime(2048, 720);
  const apparent = atlas.apparentSolarTime(2048, 720, 172);
  assert.equal(mean.hour, 12);
  assert.ok(apparent.equationOfTimeMinutes !== 0);
  assert.equal(atlas.apparentSolarTime(0, 720, 80).longitude, -180);
});

test("latitude drives seasonal daylight while the equator stays near twelve hours", () => {
  const equator = atlas.seasonalDaylight(1024, 172);
  const northPole = atlas.seasonalDaylight(0, 172);
  const southPole = atlas.seasonalDaylight(2048, 172);
  assert.ok(Math.abs(equator.hours - 12) < 0.1);
  assert.equal(northPole.polarDay, true);
  assert.equal(southPole.polarNight, true);
  assert.equal(atlas.seasonalDaylight(1024, 172).latitude, 0);
});

test("world clock and atlas layers are mounted in the map UI", () => {
  assert.match(html, /id="worldClock"/);
  assert.match(html, /id="atlasBorders"/);
  assert.match(html, /id="atlasLabels"/);
  assert.match(html, /id="atlasCities"/);
  assert.match(html, /id="atlasRelief"/);
  assert.match(html, /world-atlas\.js/);
  assert.match(html, /atlas-detail/);
});

test("camera updates are coalesced through animation frames and retain a bounded detail zoom", () => {
  assert.match(html, /requestAnimationFrame\(\(\)=>\{/);
  assert.ok(html.includes("Math.min(4.5,pinch.zoom*ratio)"));
  assert.ok(html.includes("Math.exp(-e.deltaY*.0022)"));
  assert.match(html, /setPointerCapture\(e\.pointerId\)/);
});

test("atlas cities remain inside their assigned continent landmasses", () => {
  const { polygons } = parseMapGeometry();
  for (const country of atlas.countries) {
    const land = polygons.find(p => p.id === country.continent);
    assert.ok(land, country.id + " must reference a real continent");
    for (const city of country.cities) {
      assert.ok(pointInPolygon(city, land.points), city.id + " must be on its assigned continent");
    }
  }
});

const empireSource = readFileSync(new URL("../mvp/empire-atlas.js", import.meta.url), "utf8");
const empireSandbox = {
  window: { MeridianAtlas: atlas },
  document: {
    getElementById: () => null,
    createElement: () => ({}),
    head: { appendChild: () => {} },
    dispatchEvent: () => {}
  },
  CustomEvent: function(name, options) { this.type = name; this.detail = options?.detail; },
  ResizeObserver: undefined,
  MutationObserver: undefined
};
vm.runInNewContext(empireSource, empireSandbox);
const empire = empireSandbox.window.MeridianEmpire;

test("world atlas expands to 200 original countries and 600 settlements", () => {
  assert.equal(empire.countries.length, 200);
  assert.equal(empire.cities.length, 600);
  assert.equal(new Set(empire.countries.map(c => c.id)).size, 200);
  assert.equal(new Set(empire.countries.map(c => c.name)).size, 200);
  for (const continent of empire.continents) {
    assert.equal(empire.countries.filter(c => c.continent === continent.id).length, 50);
  }
  assert.ok(empire.countries.every(c => c.ethnicity && c.ethnicities.length === 3 && c.language && c.government && c.resources.length));
  assert.equal(new Set(empire.cities.map(c => c.id)).size, 600);
  assert.ok(empire.countries.every(c => c.neighbors.length >= 1));
});

test("country borders define symmetric land neighbors and narrow settlement border crossings", () => {
  const byId=new Map(empire.countries.map(c=>[c.id,c]));
  for(const country of empire.countries){
    assert.ok(country.neighbors.length>0,country.id+" must share at least one real border");
    for(const neighborId of country.neighbors){
      const neighbor=byId.get(neighborId);
      assert.ok(neighbor,"neighbor must exist");
      assert.equal(neighbor.continent,country.continent,"land neighbors must share a continent");
      assert.ok(neighbor.neighbors.includes(country.id),"country adjacency must be symmetric");
    }
    for(const city of country.cities){
      assert.ok(city.neighbors.includes(country.cities.find(x=>x.id!==city.id).id),"local settlements must connect");
      const crossBorder=city.neighbors.map(id=>empire.cities.find(x=>x.id===id)).filter(x=>x&&x.countryId!==country.id);
      assert.ok(crossBorder.length<=country.neighbors.length,"a settlement may only cross borders to actual neighboring realms");
      assert.ok(crossBorder.every(x=>country.neighbors.includes(x.countryId)),"settlement links must follow shared national borders");
    }
  }
});

test("200 country Voronoi territories are clipped to their continent coast polygons", () => {
  const { polygons } = parseMapGeometry();
  for (const country of empire.countries) {
    const land = polygons.find(p => p.id === country.continent);
    assert.ok(land, country.id + " must belong to a real continent");
    assert.ok(country.polygon.split(" ").length >= 3, country.id + " must have a territory polygon");
    assert.ok(pointInPolygon(country.center, land.points), country.id + " must be located on its continent");
    assert.ok(pointInPolygon(country.center, country.polygon.split(" ").map(v => v.split(",").map(Number))), country.id + " seed must lie in its clipped country cell");
  }
});

const politicsSource = readFileSync(new URL("../mvp/world-politics.js", import.meta.url), "utf8");
const politicsSandbox = { window: {} };
vm.runInNewContext(politicsSource, politicsSandbox);
const politics = politicsSandbox.window.MeridianPolitics;

test("political engine supports country-city-ethnicity onboarding and multiple city starts", () => {
  let world = politics.createWorld(empire);
  const c1 = empire.countries[0], c2 = empire.countries.find(c => c.id !== c1.id && c.continent === c1.continent);
  world = politics.join(world, {playerId:"p1",displayName:"Player One",polityName:"Crown One",continent:c1.continent,countryId:c1.id,cityId:c1.cities[0].id,ethnicity:c1.ethnicity});
  world = politics.join(world, {playerId:"p2",displayName:"Player Two",polityName:"Crown Two",continent:c1.continent,countryId:c1.id,cityId:c1.cities[1].id,ethnicity:c1.ethnicities[1]});
  assert.equal(world.players.p1.status,"active");
  assert.equal(world.players.p2.status,"active");
  assert.equal(world.cities[c1.cities[0].id].ownerId,"p1");
  assert.equal(world.cities[c1.cities[1].id].ownerId,"p2");
});

test("political ownership produces a render-ready map state for borders, names, and city markers", () => {
  let world=politics.createWorld(empire);
  const a=empire.countries[0],b=empire.countries.find(c=>c.id!==a.id&&c.continent===a.continent);
  world=politics.join(world,{playerId:"atlas-owner",displayName:"Atlas Owner",polityName:"Copper League",continent:a.continent,countryId:a.id,cityId:a.cities[0].id,ethnicity:a.ethnicity});
  const view=empire.politicalView(world);
  const controlled=view.countries.find(c=>c.id===a.id);
  const independent=view.countries.find(c=>c.id===b.id);
  assert.equal(view.revision,world.revision);
  assert.equal(controlled.name,"Copper League");
  assert.equal(controlled.controllerId,"atlas-owner");
  assert.equal(controlled.status,"controlled");
  assert.equal(controlled.occupiedCities,1);
  assert.match(controlled.color,/^hsl\(/);
  assert.equal(controlled.cities.find(c=>c.id===a.cities[0].id).ownerId,"atlas-owner");
  assert.equal(independent.name,b.name);
  assert.equal(independent.status,"independent");
  assert.equal(view.players[0].name,"Copper League");
});

test("alliances require both signatures and block direct war between allies", () => {
  let world = politics.createWorld(empire);
  const a=empire.countries[0],b=empire.countries.find(c=>c.id!==a.id&&c.continent===a.continent);
  world=politics.join(world,{playerId:"a",displayName:"A",continent:a.continent,countryId:a.id,cityId:a.cities[0].id,ethnicity:a.ethnicity});
  world=politics.join(world,{playerId:"b",displayName:"B",continent:b.continent,countryId:b.id,cityId:b.cities[0].id,ethnicity:b.ethnicity});
  const proposed=politics.createAlliance(world,{fromId:"a",toId:"b",name:"Pact of Rivers",terms:["mutual defence"]});
  world=politics.acceptTreaty(proposed.state,{treatyId:proposed.treatyId,playerId:"b"});
  assert.equal(world.alliances.length,1);
  assert.throws(()=>politics.declareWar(world,{fromId:"a",toId:"b"}),/پیمان فعال/);
});

test("city conquest transfers ownership and eliminates a player after their last city is lost", () => {
  let world=politics.createWorld(empire);
  const a=empire.countries[0];
  const startCity=a.cities.find(city=>city.neighbors.some(id=>empire.cities.find(other=>other.id===id)?.countryId!==a.id));
  assert.ok(startCity,"a settlement on a real border gate is required");
  const targetId=startCity.neighbors.find(id=>empire.cities.find(other=>other.id===id)?.countryId!==a.id);
  const targetCity=empire.cities.find(city=>city.id===targetId);
  const b=empire.countries.find(country=>country.id===targetCity.countryId);
  world=politics.join(world,{playerId:"attacker",displayName:"A",continent:a.continent,countryId:a.id,cityId:startCity.id,ethnicity:a.ethnicity});
  world=politics.join(world,{playerId:"defender",displayName:"B",continent:b.continent,countryId:b.id,cityId:targetCity.id,ethnicity:b.ethnicity});
  world=politics.declareWar(world,{fromId:"attacker",toId:"defender"});
  const result=politics.conquerCity(world,{attackerId:"attacker",cityId:targetCity.id});
  assert.equal(result.state.cities[targetCity.id].ownerId,"attacker");
  assert.equal(result.eliminated,true);
  assert.equal(result.state.players.defender.status,"eliminated");
});

test("diplomatic statements require every named signatory before ratification", () => {
  let world=politics.createWorld(empire);
  const a=empire.countries[0],b=empire.countries.find(c=>c.id!==a.id&&c.continent===a.continent);
  world=politics.join(world,{playerId:"a",displayName:"A",continent:a.continent,countryId:a.id,cityId:a.cities[0].id,ethnicity:a.ethnicity});
  world=politics.join(world,{playerId:"b",displayName:"B",continent:b.continent,countryId:b.id,cityId:b.cities[0].id,ethnicity:b.ethnicity});
  const doc=politics.createStatement(world,{authorId:"a",signatories:["a","b"],title:"Treaty",body:"Terms agreed",kind:"treaty"});
  assert.equal(doc.state.statements[0].status,"awaiting_signatures");
  const signed=politics.signStatement(doc.state,{documentId:doc.documentId,playerId:"b"});
  assert.equal(signed.statements[0].status,"ratified");
});

test("ratified city-transfer agreements can transfer a city without a war", () => {
  let world=politics.createWorld(empire);
  const a=empire.countries[0],b=empire.countries.find(c=>a.neighbors.includes(c.id));
  world=politics.join(world,{playerId:"buyer",displayName:"Buyer",continent:a.continent,countryId:a.id,cityId:a.cities[0].id,ethnicity:a.ethnicity});
  world=politics.join(world,{playerId:"seller",displayName:"Seller",continent:b.continent,countryId:b.id,cityId:b.cities[0].id,ethnicity:b.ethnicity});
  const proposed=politics.proposeTreaty(world,{fromId:"seller",toId:"buyer",kind:"city_transfer",terms:[b.cities[0].id]});
  world=politics.acceptTreaty(proposed.state,{treatyId:proposed.treatyId,playerId:"buyer"});
  assert.equal(world.cities[b.cities[0].id].ownerId,"buyer");
  assert.equal(world.players.seller.status,"eliminated");
});

test("active non-aggression pacts prevent war declarations", () => {
  let world=politics.createWorld(empire);
  const a=empire.countries[0],b=empire.countries.find(c=>c.id!==a.id&&c.continent===a.continent);
  world=politics.join(world,{playerId:"pactA",displayName:"A",continent:a.continent,countryId:a.id,cityId:a.cities[0].id,ethnicity:a.ethnicity});
  world=politics.join(world,{playerId:"pactB",displayName:"B",continent:b.continent,countryId:b.id,cityId:b.cities[0].id,ethnicity:b.ethnicity});
  const proposed=politics.proposeTreaty(world,{fromId:"pactA",toId:"pactB",kind:"non_aggression",terms:["10 rounds"]});
  world=politics.acceptTreaty(proposed.state,{treatyId:proposed.treatyId,playerId:"pactB"});
  assert.throws(()=>politics.declareWar(world,{fromId:"pactA",toId:"pactB"}),/پیمان فعال/);
});


test("3D preview uses the same authoritative four-continent, eight-island coastlines", () => {
  const immersive = readFileSync(new URL("../mvp/immersive-lab.html", import.meta.url), "utf8");
  assert.equal(navigation.landPolygons.length, 12);
  assert.equal(navigation.landPolygons.filter((p) => p.id.startsWith("continent_")).length, 4);
  assert.equal(navigation.landPolygons.filter((p) => p.id.startsWith("island_arch_")).length, 8);
  assert.ok(navigation.landPolygons.every((p) => p.points.length >= 7));
  assert.match(immersive, /src="\.\/navigation\.js"/);
  assert.match(immersive, /window\.MeridianNavigation/);
  assert.match(immersive, /triangulatePolygon/);
  assert.doesNotMatch(immersive, /landShapes/);
});

test("3D preview JavaScript parses and has a graceful fallback", () => {
  const immersive = readFileSync(new URL("../mvp/immersive-lab.html", import.meta.url), "utf8");
  const scripts = [...immersive.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.equal(scripts.length, 1);
  assert.doesNotThrow(() => new vm.Script(scripts[0][1], { filename: "mvp/immersive-lab.html" }));
  assert.match(immersive, /3D ENGINE UNAVAILABLE/);
  assert.match(immersive, /3D IS TAKING TOO LONG/);
});
