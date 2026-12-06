import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { readFileSync } from "node:fs";
const politicsSource = readFileSync(new URL("../mvp/world-politics.js", import.meta.url), "utf8");
const combatSource = readFileSync(new URL("../mvp/combat-engine.js", import.meta.url), "utf8");
const sandbox = { window: {} };
vm.runInNewContext(politicsSource, sandbox);
vm.runInNewContext(combatSource, sandbox);
const combat = sandbox.window.MeridianCombat;

test("combat is deterministic for the same battle input", () => {
  const input = { battleId:"battle-001", attacker:{troops:500,training:5,morale:70}, defender:{troops:350,training:4,morale:65}, terrain:"hills", fortification:2, siegeRounds:1 };
  assert.deepEqual({...combat.resolveBattle(input)}, {...combat.resolveBattle(input)});
});
test("terrain, fortification and supply materially affect combat strength", () => {
  const force = { troops:500,training:5,morale:70 };
  const open = combat.resolveBattle({battleId:"open",attacker:force,defender:{troops:300},terrain:"plains"});
  const mountain = combat.resolveBattle({battleId:"mountain",attacker:force,defender:{troops:300},terrain:"mountains",fortification:4,defenderSupply:1});
  assert.ok(mountain.defencePower > open.defencePower);
  const starved = combat.resolveBattle({battleId:"starved",attacker:force,defender:{troops:300},attackerSupply:0});
  assert.ok(starved.attackPower < open.attackPower);
});
test("battle casualties are bounded and remaining forces never become negative", () => {
  const result = combat.resolveBattle({battleId:"losses",attacker:{troops:10},defender:{troops:8},attackerSupply:.1});
  assert.ok(result.attackerLosses <= 10 && result.defenderLosses <= 8);
  assert.ok(result.attackerRemaining >= 0 && result.defenderRemaining >= 0);
});
test("siege pressure is capped and requires supply", () => {
  const supplied = combat.resolveBattle({battleId:"siege",attacker:{troops:400},defender:{troops:400},siegeRounds:20,attackerSupply:1});
  const cutOff = combat.resolveBattle({battleId:"cutoff",attacker:{troops:400},defender:{troops:400},siegeRounds:20,attackerSupply:0});
  assert.equal(supplied.siegePressure,.38);
  assert.equal(cutOff.siegePressure,0);
});
test("political battle adapter requires adjacency and captures only after victory", () => {
  const cityA={id:"a",ownerId:"att",neighbors:["b"]}, cityB={id:"b",ownerId:"def",neighbors:["a"]};
  const world={revision:2,players:{att:{supplies:10},def:{supplies:10}},cities:{a:cityA,b:cityB},wars:[{attackerId:"att",defenderId:"def",status:"active"}],events:[]};
  sandbox.window.MeridianPolitics.ownedCities=state=>Object.values(state.cities).filter(c=>c.ownerId==="att");
  sandbox.window.MeridianPolitics.conquerCity=(state)=>({state:{...state,cities:{...state.cities,b:{...state.cities.b,ownerId:"att"}}},eliminated:false,defenderId:"def"});
  const result=combat.applyBattleToPolitics(world,{battleId:"capture",attackerId:"att",cityId:"b",attacker:{troops:1000,training:10,morale:100},defender:{troops:1,training:0,morale:0},terrain:"plains"});
  assert.equal(result.state.cities.b.ownerId,"att");
  assert.equal(result.battle.captured,true);
});
test("political battle adapter refuses non-adjacent attacks", () => {
  const world={revision:1,players:{att:{}},cities:{a:{id:"a",ownerId:"att",neighbors:[]},b:{id:"b",ownerId:"def",neighbors:[]}},wars:[],events:[]};
  assert.throws(()=>combat.applyBattleToPolitics(world,{battleId:"nope",attackerId:"att",cityId:"b",attacker:{troops:100},defender:{troops:10}}),/هم‌مرز/);
});
