// Rendering the duel table: rival panel and intent, the resonance ring,
// the hero's hand of readable cards, and the running ledger of the fight.

import { SUITS, SUIT_ORDER } from "./cards.js";
import { intentHeadline, intentAdvice } from "./ai.js";

function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
}

export function lifeBarHtml(hp, maxHp, who) {
  const pct = Math.max(0, Math.min(100, (hp / maxHp) * 100));
  return '<div class="life-bar"><div class="life-fill ' + who + '" style="width:' + pct + '%"></div>' +
    '<div class="life-text">❤️ ' + hp + " / " + maxHp + "</div></div>";
}

export function statusBadges(side) {
  const badges = [];
  if (side.shield > 0) badges.push('<span class="badge shield">🛡 Shield ' + side.shield + "</span>");
  if (side.burn > 0) badges.push('<span class="badge burn">🔥 Burn ' + side.burn + "</span>");
  if (side.weaken > 0) badges.push('<span class="badge weaken">🌀 Weakened −' + side.weaken + "</span>");
  return '<div class="badges">' + badges.join("") + "</div>";
}

export function renderTopbar(run, muted) {
  const battle = run.battle;
  const roundLabel = battle ? "Duel " + (run.round + 1) + " / 3 · Turn " + battle.turn : "The Ninth Tide";
  return '<div class="logo"><span class="lantern">🏮</span> LANTERN TIDE DUELS</div>' +
    '<div class="stat-chip"><small>SCORE</small> ⭐ ' + run.score + "</div>" +
    '<div class="stat-chip"><small>ROUND</small> ⚔️ ' + roundLabel + "</div>" +
    '<div class="stat-chip"><small>WINS</small> 🏆 ' + run.wins + " / 3</div>" +
    '<div class="spacer"></div>' +
    '<button class="icon-btn" data-action="help" title="How to play (H)">❓ Help</button>' +
    '<button class="icon-btn" data-action="mute" title="Toggle sound (M)">' + (muted ? "🔇 Muted" : "🔊 Sound") + "</button>" +
    '<button class="icon-btn" data-action="restart" title="Start a fresh run">↻ New run</button>';
}

export function renderEnemyZone(run) {
  const battle = run.battle;
  if (!battle) return "";
  const rival = battle.rival;
  const backs = battle.foe.hand.map((held, i) => {
    const tilt = (i - (battle.foe.hand.length - 1) / 2) * 5;
    return '<div class="card-back" style="--tilt:' + tilt + "deg;--delay:" + i * 0.07 + 's" title="Rival card"></div>';
  }).join("");
  return '<div class="foe-row">' +
    '<div class="foe-panel"><div class="portrait">' + rival.face + "</div><div>" +
    '<div class="foe-name">' + escapeHtml(rival.name) + "</div>" +
    '<div class="foe-title">' + escapeHtml(rival.title) + "</div>" +
    lifeBarHtml(battle.foe.hp, battle.foe.maxHp, "foe") + statusBadges(battle.foe) +
    "</div></div>" +
    '<div class="intent"><small>NEXT MOVE — INTENT</small>' +
    '<div class="intent-main">' + intentHeadline(battle.intent) + "</div>" +
    '<div class="intent-sub">' + escapeHtml(intentAdvice(battle.intent, battle.hero.shield)) + "</div></div>" +
    "</div>" +
    '<div class="enemy-hand" aria-label="Rival hand, ' + battle.foe.hand.length + ' cards">' + backs + "</div>";
}

export function renderArena(run) {
  const battle = run.battle;
  if (!battle) return "";
  const lit = SUIT_ORDER.map((suit) => {
    const on = battle.suitsLitThisBattle.has(suit);
    return '<span style="color:' + (on ? SUITS[suit].colour : "#5a628f") + '">' + SUITS[suit].mark + "</span>";
  }).join("");
  const played = battle.playedThisTurn.map((held) => {
    const def = held.def;
    return '<div class="played-card suit-' + def.suit + '" style="background:linear-gradient(165deg,#fff,' + SUITS[def.suit].colour + ')">' +
      "<div>" + SUITS[def.suit].mark + " " + escapeHtml(def.name) + '</div><div class="pc-power">' + def.power + "</div><div>" + def.kind + " · cost " + def.cost + "</div></div>";
  }).join("");
  const log = run.log.slice(0, 5).map((line) => '<div class="log-line">' + line + "</div>").join("");
  return '<div class="ledger"><h3>DUEL LEDGER</h3>' + log + "</div>" +
    '<div><div class="played-row">' + (played || '<div class="vs-badge">⚔️ VS ⚔️</div>') + "</div>" +
    '<div style="text-align:center;font-size:13px;color:var(--ink-dim);font-weight:700">Same suit twice in a turn = <b style="color:var(--gold)">Resonance +2</b></div></div>' +
    '<div class="resonance"><div class="ring">🏮<br>Four<br>Lanterns</div>' +
    '<div class="suits-lit">' + lit + "</div>" +
    '<div style="font-size:12.5px;color:var(--ink-dim);font-weight:700">' +
    (battle.fourLanternsLit ? "All four suits lit — blessing claimed!" : "Play all 4 suits in one duel for +1 energy, draw 1, +150.") +
    "</div></div>";
}

export function cardHtml(held, index, handCount, energy, resonating) {
  const def = held.def;
  const suit = SUITS[def.suit];
  const tilt = (index - (handCount - 1) / 2) * 2.6;
  const lift = Math.abs(index - (handCount - 1) / 2) * 5;
  const affordable = def.cost <= energy;
  return '<button class="card suit-' + def.suit + (affordable ? "" : " unaffordable") + '"' +
    ' data-action="play" data-uid="' + held.uid + '"' +
    ' style="--tilt:' + tilt + "deg;--lift:" + lift + "px;--delay:" + index * 0.06 + 's"' +
    ' aria-label="' + escapeHtml(def.name) + ", cost " + def.cost + ", " + escapeHtml(def.text) + '">' +
    '<span class="cost">' + def.cost + "</span>" +
    '<span class="suit-mark" style="color:' + suit.colour + '">' + suit.mark + "</span>" +
    '<div class="card-name">' + escapeHtml(def.name) + "</div>" +
    '<div class="art">' + def.art + "</div>" +
    '<div class="power-line"><span class="power">' + def.power + '</span><span class="kind">' +
    suit.mark + " " + suit.name + " " + def.kind + (resonating && (def.fx.dmg || def.fx.shield) ? " · +2" : "") + "</span></div>" +
    '<div class="card-text">' + escapeHtml(def.text) + "</div>" +
    '<span class="key-hint">' + (index + 1) + "</span></button>";
}

export function energyOrbsHtml(energy, maxEnergy) {
  let orbs = "";
  for (let i = 0; i < Math.max(maxEnergy, energy); i += 1) {
    orbs += '<span class="orb' + (i < energy ? "" : " spent") + '">⚡</span>';
  }
  return '<div class="energy" title="Energy">' + orbs + "<span>" + energy + " / " + maxEnergy + "</span></div>";
}

export function renderPlayerZone(run) {
  const battle = run.battle;
  if (!battle) return "";
  const hero = battle.hero;
  const cards = hero.hand.map((held, i) =>
    cardHtml(held, i, hero.hand.length, hero.energy, (battle.suitCountsThisTurn[held.def.suit] || 0) >= 1)
  ).join("");
  return '<div class="player-row">' +
    '<div class="hero-panel"><div class="portrait">🧙</div><div>' +
    '<div class="hero-name">You, the Lantern Keeper</div>' +
    lifeBarHtml(hero.hp, hero.maxHp, "player") + statusBadges(hero) +
    "</div>" + energyOrbsHtml(hero.energy, hero.maxEnergy) + "</div>" +
    '<div class="pile-chip">🂠 ' + hero.deck.length + "<small>DRAW PILE</small></div>" +
    '<div class="pile-chip">🗑 ' + hero.discard.length + "<small>DISCARD</small></div>" +
    '<button class="end-turn" data-action="end-turn"' + (battle.busy || battle.over ? " disabled" : "") + ">End Turn ⏭<br><small style='font-size:12px'>Space</small></button>" +
    "</div>" +
    '<div class="hand" aria-label="Your hand">' + cards + "</div>" +
    '<div class="hint-line">Click a card or press <b>1–' + hero.hand.length + "</b> to play it · <b>Space</b> ends the turn · <b>H</b> help · <b>M</b> mute · Read the red <b>INTENT</b> banner before you commit.</div>";
}

export function renderTable(run, muted) {
  document.getElementById("topbar").innerHTML = renderTopbar(run, muted);
  document.getElementById("enemy-zone").innerHTML = renderEnemyZone(run);
  document.getElementById("arena").innerHTML = renderArena(run);
  document.getElementById("player-zone").innerHTML = renderPlayerZone(run);
}
