// Rival duelists: three temperaments, three decks, three ways of thinking.
// Each rival telegraphs its intent, so every turn is a readable puzzle:
// race the damage, raise a shield, weaken the blow, or burn through guard.

export const RIVALS = [
  {
    id: "pip",
    name: "Pip the Spark-Tosser",
    title: "Harbour scamp · all offence",
    face: "🦊",
    maxHp: 28,
    energy: 2,
    temperament: "reckless",
    maxCards: 2,
    blurb: "Pip throws sparks first and reads the rules later. Guard the big turns.",
    deck: [
      "ember-spark", "ember-dart", "ember-dart", "ember-arc", "ember-wave",
      "star-beam", "tide-lash", "ember-spark", "thorn-prick", "ember-arc",
      "star-glint", "ember-dart", "tide-splash", "ember-wave", "star-beam",
    ],
  },
  {
    id: "mira",
    name: "Mira of the Hedge",
    title: "Thorn warden · patient guard",
    face: "🦉",
    maxHp: 33,
    energy: 2,
    temperament: "patient",
    maxCards: 2,
    blurb: "Mira hides behind hedges and mends every scratch. Pierce and Burn are your friends.",
    deck: [
      "thorn-hedge", "thorn-salve", "thorn-root", "tide-mirror", "thorn-hedge",
      "tide-lash", "thorn-maul", "thorn-salve", "star-veil", "thorn-hedge",
      "tide-undertow", "thorn-salve", "ember-arc", "thorn-maul", "star-beam",
    ],
  },
  {
    id: "vex",
    name: "Captain Vex",
    title: "Ninth-tide duellist · the final lantern",
    face: "🦑",
    maxHp: 43,
    energy: 3,
    temperament: "cunning",
    maxCards: 3,
    blurb: "Vex reads your shield, saves the nova, and strikes exactly when it hurts.",
    deck: [
      "ember-comet", "star-nova", "tide-leviathan", "ember-pyre", "star-choir",
      "tide-surge", "thorn-heartwood", "ember-brand", "star-wish", "tide-mirror",
      "ember-wave", "star-beam", "thorn-maul", "ember-arc", "tide-undertow",
      "star-omen", "ember-dart", "thorn-bulwark",
    ],
  },
];

export function rivalForRound(round) {
  return RIVALS[Math.min(round, RIVALS.length - 1)];
}

// Score one candidate card for a rival, given the visible state of the duel.
// The temperaments bend the same arithmetic in different directions.
export function scoreCardForRival(rival, cardDef, view) {
  const fx = cardDef.fx;
  let score = 0;
  const dmg = fx.dmg || 0;
  if (dmg) {
    score += dmg * 1.15;
    if (fx.pierce && view.heroShield >= 6) score += 5;
    if (dmg >= view.heroHp + view.heroShield) score += 60; // lethal: always take it
    if (dmg >= view.heroHp) score += 18;
  }
  if (fx.shield) score += fx.shield * (view.rivalHp < view.rivalMaxHp * 0.55 ? 0.95 : 0.45);
  if (fx.heal) score += Math.min(fx.heal, view.rivalMaxHp - view.rivalHp) * 1.05;
  if (fx.burn) score += fx.burn * 1.5;
  if (fx.weaken) score += fx.weaken * 0.8;
  if (fx.draw) score += fx.draw * 1.6;
  if (fx.energy) score += fx.energy * 1.4;

  if (rival.temperament === "reckless") {
    if (dmg) score += 3.2;
    if (fx.shield || fx.heal) score -= 2.4;
  } else if (rival.temperament === "patient") {
    if (fx.shield) score += 3.4;
    if (fx.heal && view.rivalHp < view.rivalMaxHp) score += 3.0;
    if (dmg && view.rivalHp > view.rivalMaxHp * 0.6) score -= 1.2;
  } else if (rival.temperament === "cunning") {
    if (view.heroShield >= 8 && dmg && !fx.pierce) score -= 3.5;
    if (view.heroHp <= 14 && dmg) score += 4.5;
    if (fx.weaken) score += 2.0;
  }
  // Prefer spending energy fully, but never waste a finisher on a full bar.
  score -= cardDef.cost * 0.35;
  return score;
}

// Choose the rival's whole turn up front: greedy by score within its energy,
// so the intent banner can promise exactly what will happen.
export function planRivalTurn(rival, hand, view, rng) {
  const pool = hand.slice();
  const plan = [];
  let energyLeft = rival.energy;
  let guard = 0;
  while (guard < (rival.maxCards || 2)) {
    guard += 1;
    let best = null;
    let bestScore = 0.4;
    for (const held of pool) {
      if (held.def.cost > energyLeft) continue;
      const jitter = rng ? rng.nextFloat() * 1.6 : 0;
      const value = scoreCardForRival(rival, held.def, view) + jitter;
      if (value > bestScore) {
        bestScore = value;
        best = held;
      }
    }
    if (!best) break;
    plan.push(best);
    energyLeft -= best.def.cost;
    pool.splice(pool.indexOf(best), 1);
    if (best.def.fx.energy) energyLeft += best.def.fx.energy;
  }
  return plan;
}

export function summariseIntent(plan) {
  const total = { dmg: 0, shield: 0, heal: 0, burn: 0, weaken: 0, pierce: false, cards: plan.length };
  for (const held of plan) {
    const fx = held.def.fx;
    total.dmg += fx.dmg || 0;
    total.shield += fx.shield || 0;
    total.heal += fx.heal || 0;
    total.burn += fx.burn || 0;
    total.weaken += fx.weaken || 0;
    if (fx.pierce && fx.dmg) total.pierce = true;
  }
  return total;
}

export function intentHeadline(intent) {
  if (intent.cards === 0) return "💤 Resting";
  if (intent.dmg >= 12) return "⚔️ Attack " + intent.dmg + (intent.pierce ? " pierce" : "");
  if (intent.dmg > 0 && intent.shield > 0) return "⚔️ " + intent.dmg + " · 🛡 " + intent.shield;
  if (intent.dmg > 0) return "⚔️ Attack " + intent.dmg + (intent.pierce ? " pierce" : "");
  if (intent.heal > 0 && intent.shield > 0) return "🛡 " + intent.shield + " · ✚ " + intent.heal;
  if (intent.shield > 0) return "🛡 Guard " + intent.shield;
  if (intent.heal > 0) return "✚ Mend " + intent.heal;
  return "✦ Gathering light";
}

export function intentAdvice(intent, heroShield) {
  if (intent.dmg === 0) return "No damage coming — spend the turn on damage or draw.";
  const through = Math.max(0, intent.dmg - (intent.pierce ? 0 : heroShield));
  if (through === 0) return "Your shield already covers this. Go on the attack.";
  if (intent.pierce) return "Piercing blow: shield will not help — weaken it or finish the rival.";
  return through + " damage would get through. Guard, weaken, or race it.";
}
