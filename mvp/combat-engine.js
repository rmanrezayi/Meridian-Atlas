/* Deterministic land-combat rules for MERIDIAN. Simulation module; server authority is required for multiplayer. */
(() => {
  const assert = (condition, message) => { if (!condition) throw new Error(message); };
  const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
  const hash = value => {
    let h = 2166136261;
    for (const ch of String(value)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
    return h >>> 0;
  };
  function battlePower(force, terrain, posture, supplyRatio) {
    const terrainBonus = ({ plains: 1, forest: .88, hills: .78, mountains: .62, marsh: .72, desert: .82, coast: .9 })[terrain] ?? .85;
    const postureBonus = ({ assault: 1.12, balanced: 1, cautious: .9, siege: .82, defend: 1.08 })[posture] ?? 1;
    return Math.max(0, force.troops * (1 + force.training * .012) *
      (1 + force.morale * .003) * terrainBonus * postureBonus *
      (.55 + .45 * clamp(supplyRatio, 0, 1)));
  }
  function resolveBattle(input) {
    const {
      battleId, attacker, defender, terrain = "plains", attackerPosture = "assault",
      defenderPosture = "defend", attackerSupply = 1, defenderSupply = 1,
      fortification = 0, siegeRounds = 0
    } = input;
    assert(battleId && attacker && defender, "شناسه نبرد و دو نیروی درگیر الزامی است");
    for (const [label, force] of [["مهاجم", attacker], ["مدافع", defender]]) {
      assert(Number.isFinite(force.troops) && force.troops > 0, label + ": تعداد نیرو باید مثبت باشد");
      assert(Number.isFinite(force.training ?? 0) && Number.isFinite(force.morale ?? 50), label + ": داده نیروی نامعتبر است");
    }
    assert(Number.isFinite(fortification) && fortification >= 0, "استحکامات نامعتبر است");
    assert(Number.isInteger(siegeRounds) && siegeRounds >= 0, "مدت محاصره نامعتبر است");
    const siegePressure = Math.min(.38, siegeRounds * .055) * clamp(attackerSupply, 0, 1);
    const fortBonus = 1 + Math.min(.65, fortification * .12) * (1 - siegePressure);
    const attackPower = battlePower(attacker, terrain, attackerPosture, attackerSupply);
    const defencePower = battlePower(defender, terrain, defenderPosture, defenderSupply) * fortBonus * (1 - siegePressure);
    const variance = .92 + (hash(battleId) % 161) / 1000;
    const score = attackPower * variance / Math.max(1, defencePower);
    const attackerWins = score >= 1;
    const ratio = attackPower / Math.max(1, attackPower + defencePower);
    const attackerLossRate = clamp((attackerWins ? .09 : .19) + ratio * .12 + (attackerSupply < .5 ? .08 : 0), .06, .42);
    const defenderLossRate = clamp((attackerWins ? .2 : .1) + (1 - ratio) * .1 + siegePressure * .28, .05, .48);
    const attackerLosses = Math.min(attacker.troops, Math.ceil(attacker.troops * attackerLossRate));
    const defenderLosses = Math.min(defender.troops, Math.ceil(defender.troops * defenderLossRate));
    const result = {
      battleId, outcome: attackerWins ? "attacker_victory" : "defender_holds",
      terrain, attackPower: Math.round(attackPower), defencePower: Math.round(defencePower),
      attackerLosses, defenderLosses,
      attackerRemaining: attacker.troops - attackerLosses,
      defenderRemaining: defender.troops - defenderLosses,
      attackerMoraleDelta: attackerWins ? 7 : -13,
      defenderMoraleDelta: attackerWins ? -18 : 5,
      siegeRounds, siegePressure: Number(siegePressure.toFixed(3)),
      attackerSupplyCost: Math.max(1, Math.ceil(attacker.troops / 80) + (attackerPosture === "assault" ? 1 : 0)),
      defenderSupplyCost: Math.max(0, Math.ceil(defender.troops / 120)),
      captured: attackerWins,
      deterministicKey: hash(battleId)
    };
    return Object.freeze(result);
  }
  function applyBattleToPolitics(world, args) {
    assert(window.MeridianPolitics, "موتور سیاست باید پیش از موتور نبرد بارگذاری شود");
    const target = world.cities[args.cityId];
    assert(target, "شهر هدف وجود ندارد");
    const attackerCities = window.MeridianPolitics.ownedCities(world, args.attackerId);
    assert(attackerCities.some(city => city.neighbors.includes(args.cityId)), "شهر هدف هم‌مرز با قلمرو مهاجم نیست");
    const defenderId = target.ownerId;
    if (defenderId) {
      assert(world.wars.some(w => w.status === "active" &&
        ((w.attackerId === args.attackerId && w.defenderId === defenderId) ||
         (w.attackerId === defenderId && w.defenderId === args.attackerId))), "برای حمله به شهر دشمن جنگ فعال لازم است");
    }
    const battle = resolveBattle(args);
    const next = JSON.parse(JSON.stringify(world));
    next.players[args.attackerId].supplies = Math.max(0, (next.players[args.attackerId].supplies ?? 10) - battle.attackerSupplyCost);
    if (defenderId) next.players[defenderId].supplies = Math.max(0, (next.players[defenderId].supplies ?? 10) - battle.defenderSupplyCost);
    const event = { type: "battle_resolved", cityId: args.cityId, attackerId: args.attackerId, defenderId, ...battle, revision: next.revision + 1 };
    if (battle.captured) {
      const captured = window.MeridianPolitics.conquerCity(next, { attackerId: args.attackerId, cityId: args.cityId });
      captured.state.events.push(event);
      captured.state.revision++;
      return { ...captured, battle };
    }
    next.events.push(event);
    next.revision++;
    return { state: next, eliminated: false, defenderId, battle };
  }
  window.MeridianCombat = { resolveBattle, applyBattleToPolitics, battlePower };
})();
