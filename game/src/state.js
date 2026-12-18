// Duel rules and run progression. Pure state transitions live here;
// rendering, sound and input only read the state and call these functions.

import { CARD_BY_ID, STARTER_DECK, SUIT_ORDER } from "./cards.js";
import { RIVALS, planRivalTurn, summariseIntent } from "./ai.js";

export const HERO_MAX_HP = 38;
export const HERO_BASE_ENERGY = 3;
export const HAND_SIZE = 5;
export const RESONANCE_BONUS = 2;

let uidCounter = 1;
export function mintCard(defId) {
  const def = CARD_BY_ID[defId];
  uidCounter += 1;
  return { uid: uidCounter, def };
}

export function newRun(seed) {
  return {
    seed,
    round: 0,
    score: 0,
    wins: 0,
    heroMaxHp: HERO_MAX_HP,
    heroHp: HERO_MAX_HP,
    bonusEnergy: 0,
    deckIds: STARTER_DECK.slice(),
    relics: [],
    phase: "title", // title | battle | reward | victory | defeat | help
    battle: null,
    rewardChoices: [],
    log: [],
  };
}

export function pushLog(run, text) {
  run.log.unshift(text);
  if (run.log.length > 7) run.log.length = 7;
}

function drawCards(battle, who, count, rng) {
  const side = battle[who];
  for (let i = 0; i < count; i += 1) {
    if (side.deck.length === 0) {
      if (side.discard.length === 0) return;
      side.deck = rng.shuffle(side.discard);
      side.discard = [];
    }
    if (side.hand.length >= 8) return;
    side.hand.push(side.deck.pop());
  }
}

export function startBattle(run, rng) {
  const rival = RIVALS[run.round];
  const battle = {
    rival,
    turn: 1,
    hero: {
      hp: run.heroHp,
      maxHp: run.heroMaxHp,
      shield: 0,
      energy: HERO_BASE_ENERGY + run.bonusEnergy,
      maxEnergy: HERO_BASE_ENERGY + run.bonusEnergy,
      hand: [],
      deck: rng.shuffle(run.deckIds.map(mintCard)),
      discard: [],
      burn: 0,
      weaken: 0,
    },
    foe: {
      hp: rival.maxHp,
      maxHp: rival.maxHp,
      shield: 0,
      hand: [],
      deck: rng.shuffle(rival.deck.map(mintCard)),
      discard: [],
      burn: 0,
      weaken: 0,
    },
    intent: null,
    intentPlan: [],
    playedThisTurn: [],
    suitCountsThisTurn: {},
    suitsLitThisBattle: new Set(),
    fourLanternsLit: false,
    busy: false,
    over: false,
  };
  run.battle = battle;
  run.phase = "battle";
  drawCards(battle, "hero", HAND_SIZE, rng);
  drawCards(battle, "foe", HAND_SIZE, rng);
  planIntent(run, rng);
  pushLog(run, "⚔️ <b>" + rival.name + "</b> steps into the lantern light.");
  return battle;
}

export function planIntent(run, rng) {
  const battle = run.battle;
  const view = {
    heroHp: battle.hero.hp,
    heroShield: battle.hero.shield,
    rivalHp: battle.foe.hp,
    rivalMaxHp: battle.foe.maxHp,
  };
  battle.intentPlan = planRivalTurn(battle.rival, battle.foe.hand, view, rng);
  battle.intent = summariseIntent(battle.intentPlan);
  return battle.intent;
}

// Damage first eats shield (unless piercing), then life. Returns hp lost.
export function applyDamage(target, amount, pierce) {
  let left = amount;
  if (!pierce && target.shield > 0) {
    const absorbed = Math.min(target.shield, left);
    target.shield -= absorbed;
    left -= absorbed;
  }
  target.hp = Math.max(0, target.hp - left);
  return left;
}

export function resonanceFor(battle, suit) {
  return (battle.suitCountsThisTurn[suit] || 0) >= 1;
}

// Play one hero card. Returns an event list the presentation layer animates:
// {type:'damage'|'shield'|'heal'|'combo'|'lanterns', amount, target}
export function playHeroCard(run, uid, rng) {
  const battle = run.battle;
  if (!battle || battle.over || battle.busy) return null;
  const index = battle.hero.hand.findIndex((held) => held.uid === uid);
  if (index < 0) return null;
  const held = battle.hero.hand[index];
  const def = held.def;
  if (def.cost > battle.hero.energy) return { error: "Not enough energy for " + def.name + "." };

  const events = [];
  battle.hero.energy -= def.cost;
  battle.hero.hand.splice(index, 1);
  battle.hero.discard.push(held);
  battle.playedThisTurn.push(held);

  const resonating = resonanceFor(battle, def.suit);
  battle.suitCountsThisTurn[def.suit] = (battle.suitCountsThisTurn[def.suit] || 0) + 1;
  battle.suitsLitThisBattle.add(def.suit);

  const fx = def.fx;
  if (fx.dmg) {
    let dmg = fx.dmg + (resonating ? RESONANCE_BONUS : 0);
    if (fx.resonanceBonus && resonating) dmg += fx.resonanceBonus;
    if (battle.hero.weaken > 0) dmg = Math.max(0, dmg - battle.hero.weaken);
    const lost = applyDamage(battle.foe, dmg, fx.pierce);
    run.score += lost * 10 + (resonating ? 25 : 0);
    events.push({ type: "damage", target: "foe", amount: dmg, hpLost: lost });
    if (resonating) events.push({ type: "combo", target: "foe", amount: RESONANCE_BONUS });
  }
  if (fx.shield) {
    const gained = fx.shield + (resonating ? RESONANCE_BONUS : 0);
    battle.hero.shield += gained;
    events.push({ type: "shield", target: "hero", amount: gained });
    if (resonating && !fx.dmg) events.push({ type: "combo", target: "hero", amount: RESONANCE_BONUS });
  }
  if (fx.heal) {
    const before = battle.hero.hp;
    battle.hero.hp = Math.min(battle.hero.maxHp, battle.hero.hp + fx.heal);
    events.push({ type: "heal", target: "hero", amount: battle.hero.hp - before });
  }
  if (fx.burn) battle.foe.burn += fx.burn;
  if (fx.weaken) battle.foe.weaken += fx.weaken;
  if (fx.energy) battle.hero.energy += fx.energy;
  if (fx.draw) drawCards(battle, "hero", fx.draw, rng);

  pushLog(run, "You play <b>" + def.name + "</b>" + (resonating ? " — Resonance! +" + RESONANCE_BONUS : "") + ".");

  // Lighting all four suits in one battle grants the Four Lanterns blessing.
  if (!battle.fourLanternsLit && SUIT_ORDER.every((suit) => battle.suitsLitThisBattle.has(suit))) {
    battle.fourLanternsLit = true;
    battle.hero.energy += 1;
    drawCards(battle, "hero", 1, rng);
    run.score += 150;
    events.push({ type: "lanterns", target: "hero", amount: 150 });
    pushLog(run, "🏮 <b>Four Lanterns lit!</b> +1 energy, draw 1, +150 score.");
  }

  if (battle.foe.hp <= 0) finishBattle(run, true);
  return { events, def };
}

// The rival executes its telegraphed plan, then a fresh turn begins.
export function resolveRivalTurn(run, rng) {
  const battle = run.battle;
  const events = [];
  if (!battle || battle.over) return events;

  // The rival's shield guarded against your turn; it fades as its own begins.
  battle.foe.shield = 0;
  if (battle.foe.burn > 0) {
    const lost = applyDamage(battle.foe, battle.foe.burn, true);
    events.push({ type: "damage", target: "foe", amount: battle.foe.burn, hpLost: lost, burn: true });
    pushLog(run, "🔥 Burn sears <b>" + battle.rival.name + "</b> for " + battle.foe.burn + ".");
    battle.foe.burn = Math.max(0, battle.foe.burn - 1);
    if (battle.foe.hp <= 0) {
      finishBattle(run, true);
      return events;
    }
  }

  for (const held of battle.intentPlan) {
    const at = battle.foe.hand.indexOf(held);
    if (at >= 0) battle.foe.hand.splice(at, 1);
    battle.foe.discard.push(held);
    const fx = held.def.fx;
    if (fx.dmg) {
      let dmg = fx.dmg;
      if (battle.foe.weaken > 0) dmg = Math.max(0, dmg - battle.foe.weaken);
      const lost = applyDamage(battle.hero, dmg, fx.pierce);
      events.push({ type: "damage", target: "hero", amount: dmg, hpLost: lost });
    }
    if (fx.shield) {
      battle.foe.shield += fx.shield;
      events.push({ type: "shield", target: "foe", amount: fx.shield });
    }
    if (fx.heal) {
      const before = battle.foe.hp;
      battle.foe.hp = Math.min(battle.foe.maxHp, battle.foe.hp + fx.heal);
      events.push({ type: "heal", target: "foe", amount: battle.foe.hp - before });
    }
    if (fx.burn) battle.hero.burn += fx.burn;
    if (fx.weaken) battle.hero.weaken += fx.weaken;
    if (fx.draw) drawCards(battle, "foe", fx.draw, rng);
    pushLog(run, battle.rival.face + " <b>" + battle.rival.name + "</b> plays " + held.def.name + ".");
    if (battle.hero.hp <= 0) {
      finishBattle(run, false);
      return events;
    }
  }

  if (battle.hero.burn > 0) {
    const lost = applyDamage(battle.hero, battle.hero.burn, true);
    events.push({ type: "damage", target: "hero", amount: battle.hero.burn, hpLost: lost, burn: true });
    pushLog(run, "🔥 Burn sears you for " + battle.hero.burn + ".");
    battle.hero.burn = Math.max(0, battle.hero.burn - 1);
    if (battle.hero.hp <= 0) {
      finishBattle(run, false);
      return events;
    }
  }

  // New hero turn: shield fades, energy refills, hand tops back up.
  battle.turn += 1;
  battle.hero.shield = 0;
  battle.hero.weaken = 0;
  battle.foe.weaken = 0;
  battle.hero.energy = battle.hero.maxEnergy;
  battle.playedThisTurn = [];
  battle.suitCountsThisTurn = {};
  drawCards(battle, "hero", Math.max(0, HAND_SIZE - battle.hero.hand.length), rng);
  drawCards(battle, "foe", Math.max(0, HAND_SIZE - battle.foe.hand.length), rng);
  planIntent(run, rng);
  return events;
}

export function finishBattle(run, heroWon) {
  const battle = run.battle;
  battle.over = true;
  run.heroHp = battle.hero.hp;
  if (heroWon) {
    run.wins += 1;
    run.score += 300 + battle.hero.hp * 15 + Math.max(0, 8 - battle.turn) * 40;
    run.phase = run.round >= RIVALS.length - 1 ? "victory" : "reward";
  } else {
    run.phase = "defeat";
  }
  return run.phase;
}

// Between duels the tide offers three gifts. Choosing one is the run's
// build decision: a new card, a deeper life pool, or more energy each turn.
export const REWARD_POOL = [
  { id: "card-comet", icon: "☄️", title: "Comet of Coals", text: "Add the 3-cost, 14-damage Ember finisher to your deck.", apply(run) { run.deckIds.push("ember-comet"); } },
  { id: "card-nova", icon: "✹", title: "Ninth Nova", text: "Add the piercing 15-damage Star nova to your deck.", apply(run) { run.deckIds.push("star-nova"); } },
  { id: "card-heartwood", icon: "♜", title: "Heartwood Aegis", text: "Add a 16-shield Thorn wall that also mends 4.", apply(run) { run.deckIds.push("thorn-heartwood"); } },
  { id: "card-leviathan", icon: "♞", title: "Paper Leviathan", text: "Add a 12-damage Tide leviathan that weakens.", apply(run) { run.deckIds.push("tide-leviathan"); } },
  { id: "card-pyre", icon: "♛", title: "Slow Pyre", text: "Add a 7-damage Ember pyre with 4 Burn.", apply(run) { run.deckIds.push("ember-pyre"); } },
  { id: "card-wish", icon: "☄", title: "Borrowed Wish", text: "Add a Star wish: heal 6 and draw 2.", apply(run) { run.deckIds.push("star-wish"); } },
  { id: "mend", icon: "✚", title: "Lantern Mend", text: "Heal 10 now and raise max life by 4.", apply(run) { run.heroMaxHp += 4; run.heroHp = Math.min(run.heroMaxHp, run.heroHp + 10); } },
  { id: "energy", icon: "⚡", title: "Fourth Lantern", text: "Gain +1 energy every turn for the rest of the run.", apply(run) { run.bonusEnergy += 1; } },
  { id: "ember-heart", icon: "▲", title: "Ember Heart", text: "Add two Ember cards: Kindled Wave and Brand of Ash.", apply(run) { run.deckIds.push("ember-wave", "ember-brand"); } },
  { id: "tide-heart", icon: "●", title: "Tide Heart", text: "Add two Tide cards: Second Current and Mirror Pool.", apply(run) { run.deckIds.push("tide-current", "tide-mirror"); } },
];

export function offerRewards(run, rng) {
  run.rewardChoices = rng.shuffle(REWARD_POOL).slice(0, 3);
  return run.rewardChoices;
}

export function chooseReward(run, rewardId, rng) {
  const reward = run.rewardChoices.find((choice) => choice.id === rewardId);
  if (!reward) return null;
  reward.apply(run);
  // The lantern-keeper catches a breath between duels.
  run.heroHp = Math.min(run.heroMaxHp, run.heroHp + 8);
  run.relics.push(reward.title);
  run.round += 1;
  run.rewardChoices = [];
  pushLog(run, "🎁 You take <b>" + reward.title + "</b>.");
  return startBattle(run, rng);
}

export function runSummary(run) {
  return {
    score: run.score,
    wins: run.wins,
    round: run.round + 1,
    deckSize: run.deckIds.length,
    relics: run.relics.slice(),
  };
}
