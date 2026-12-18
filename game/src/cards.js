// The card catalogue: four suits, each with its own shape, colour and temper.
// Ember burns, Tide flows and draws, Thorn guards and mends, Star bends luck.

export const SUITS = {
  ember: { id: "ember", name: "Ember", mark: "▲", colour: "#ff6b35", temper: "Burn and burst" },
  tide: { id: "tide", name: "Tide", mark: "●", colour: "#38b6ff", temper: "Flow and draw" },
  thorn: { id: "thorn", name: "Thorn", mark: "◆", colour: "#7ee081", temper: "Guard and mend" },
  star: { id: "star", name: "Star", mark: "★", colour: "#ffd23f", temper: "Luck and light" },
};

export const SUIT_ORDER = ["ember", "tide", "thorn", "star"];

function card(id, name, suit, cost, power, kind, art, text, fx) {
  return { id, name, suit, cost, power, kind, art, text, fx };
}

export const CARD_CATALOGUE = [
  // ---- Ember: direct damage, burn, finishing blows -----------------------
  card("ember-spark", "Spark Flick", "ember", 0, 3, "attack", "✦", "Deal 3. A free first spark for Resonance.", { dmg: 3 }),
  card("ember-dart", "Cinder Dart", "ember", 1, 6, "attack", "➶", "Deal 6.", { dmg: 6 }),
  card("ember-arc", "Lantern Arc", "ember", 1, 4, "attack", "☄", "Deal 4 and apply 2 Burn.", { dmg: 4, burn: 2 }),
  card("ember-wave", "Kindled Wave", "ember", 2, 9, "attack", "♨", "Deal 9.", { dmg: 9 }),
  card("ember-brand", "Brand of Ash", "ember", 2, 5, "attack", "♜", "Deal 5. Pierce: ignores Shield.", { dmg: 5, pierce: true }),
  card("ember-furnace", "Pocket Furnace", "ember", 2, 3, "trick", "⚒", "Gain 2 Energy. The coals remember.", { energy: 2 }),
  card("ember-comet", "Comet of Coals", "ember", 3, 14, "attack", "✺", "Deal 14. A falling hearth.", { dmg: 14 }),
  card("ember-pyre", "Slow Pyre", "ember", 3, 7, "attack", "♛", "Deal 7 and apply 4 Burn.", { dmg: 7, burn: 4 }),

  // ---- Tide: draw, weaken, steady pressure --------------------------------
  card("tide-splash", "Harbour Splash", "tide", 0, 2, "attack", "≈", "Deal 2. Draw 1 card.", { dmg: 2, draw: 1 }),
  card("tide-lash", "Salt Lash", "tide", 1, 5, "attack", "∿", "Deal 5.", { dmg: 5 }),
  card("tide-undertow", "Undertow", "tide", 1, 3, "trick", "◎", "Deal 3. Weaken foe by 3.", { dmg: 3, weaken: 3 }),
  card("tide-current", "Second Current", "tide", 1, 0, "trick", "↻", "Draw 2 cards.", { draw: 2 }),
  card("tide-surge", "Moonlit Surge", "tide", 2, 8, "attack", "☾", "Deal 8. Draw 1 card.", { dmg: 8, draw: 1 }),
  card("tide-mirror", "Mirror Pool", "tide", 2, 6, "guard", "◐", "Gain 6 Shield. Draw 1 card.", { shield: 6, draw: 1 }),
  card("tide-leviathan", "Paper Leviathan", "tide", 3, 12, "attack", "♞", "Deal 12. Weaken foe by 2.", { dmg: 12, weaken: 2 }),
  // ---- Thorn: shield, healing, patient counterplay ------------------------
  card("thorn-prick", "Thorn Prick", "thorn", 0, 2, "attack", "✿", "Deal 2. Gain 2 Shield.", { dmg: 2, shield: 2 }),
  card("thorn-hedge", "Lantern Hedge", "thorn", 1, 7, "guard", "♣", "Gain 7 Shield.", { shield: 7 }),
  card("thorn-salve", "Briar Salve", "thorn", 1, 5, "trick", "✚", "Heal 5. Gain 3 Shield.", { heal: 5, shield: 3 }),
  card("thorn-root", "Root Snare", "thorn", 1, 4, "attack", "⚘", "Deal 4. Weaken foe by 2.", { dmg: 4, weaken: 2 }),
  card("thorn-bulwark", "Old Bulwark", "thorn", 2, 12, "guard", "♟", "Gain 12 Shield.", { shield: 12 }),
  card("thorn-regrowth", "Regrowth Rite", "thorn", 2, 8, "trick", "❦", "Heal 8.", { heal: 8 }),
  card("thorn-maul", "Hedge Maul", "thorn", 2, 9, "attack", "⚔", "Deal 9. Gain 4 Shield.", { dmg: 9, shield: 4 }),
  card("thorn-heartwood", "Heartwood Aegis", "thorn", 3, 16, "guard", "♜", "Gain 16 Shield. Heal 4.", { shield: 16, heal: 4 }),

  // ---- Star: energy, combo fuel, radiant finishers ------------------------
  card("star-glint", "Glint", "star", 0, 1, "trick", "✧", "Gain 1 Energy.", { energy: 1 }),
  card("star-beam", "Star Beam", "star", 1, 6, "attack", "✴", "Deal 6.", { dmg: 6 }),
  card("star-omen", "Kind Omen", "star", 1, 0, "trick", "☼", "Draw 1. Gain 1 Energy.", { draw: 1, energy: 1 }),
  card("star-veil", "Veil of Sparks", "star", 1, 6, "guard", "✪", "Gain 6 Shield. Weaken foe by 1.", { shield: 6, weaken: 1 }),
  card("star-choir", "Lantern Choir", "star", 2, 8, "attack", "♫", "Deal 8. +4 if Resonance lit this turn.", { dmg: 8, resonanceBonus: 4 }),
  card("star-nova", "Ninth Nova", "star", 3, 15, "attack", "✹", "Deal 15. Pierce: ignores Shield.", { dmg: 15, pierce: true }),
  card("star-wish", "Borrowed Wish", "star", 2, 6, "trick", "☄", "Heal 6. Draw 2 cards.", { heal: 6, draw: 2 }),
];

export const CARD_BY_ID = Object.fromEntries(CARD_CATALOGUE.map((c) => [c.id, c]));

export function cardCount() {
  return CARD_CATALOGUE.length;
}

// The hero's starting deck: cheap sparks to light Resonance, real guards
// for the turns a foe winds up, and two finishers worth saving energy for.
export const STARTER_DECK = [
  "ember-spark", "ember-dart", "ember-dart", "ember-arc", "ember-wave",
  "tide-splash", "tide-lash", "tide-lash", "tide-undertow", "tide-surge",
  "thorn-prick", "thorn-hedge", "thorn-hedge", "thorn-salve", "thorn-bulwark",
  "star-glint", "star-beam", "star-beam", "star-omen", "star-choir",
];

export function describeFx(fx) {
  const parts = [];
  if (fx.dmg) parts.push(fx.dmg + " damage" + (fx.pierce ? " (pierce)" : ""));
  if (fx.shield) parts.push(fx.shield + " shield");
  if (fx.heal) parts.push("heal " + fx.heal);
  if (fx.draw) parts.push("draw " + fx.draw);
  if (fx.energy) parts.push("+" + fx.energy + " energy");
  if (fx.burn) parts.push(fx.burn + " burn");
  if (fx.weaken) parts.push("weaken " + fx.weaken);
  return parts.join(", ");
}
