// Full-table screens: the title over a dealt duel, reward choices between
// rivals, the victory and defeat sheets, and the illustrated rulebook.

import { SUITS, SUIT_ORDER, cardCount } from "./cards.js";
import { RIVALS } from "./ai.js";
import { runSummary } from "./state.js";

function suitLegend() {
  return '<div class="suit-legend">' + SUIT_ORDER.map((suit) =>
    '<span class="legend-' + suit + '">' + SUITS[suit].mark + " " + SUITS[suit].name + " — " + SUITS[suit].temper + "</span>"
  ).join("") + "</div>";
}

export function titleScreenHtml(run) {
  const rival = RIVALS[0];
  return '<div class="scrim title-scrim"></div><div class="sheet title-sheet">' +
    '<h1 class="game-title">🏮 LANTERN <span class="tide-word">TIDE</span> DUELS 🏮</h1>' +
    '<p class="tagline">A ' + cardCount() + '-card duelling game — out-read three rivals, chain Resonance, light all four lanterns.</p>' +
    suitLegend() +
    '<button class="big-btn" data-action="start">▶ Begin vs ' + rival.face + " " + rival.name + "</button>" +
    '<button class="ghost-btn" data-action="help">❓ How to play</button>' +
    "</div>";
}

export function rewardScreenHtml(run) {
  const beaten = RIVALS[run.round];
  const next = RIVALS[run.round + 1];
  const choices = run.rewardChoices.map((reward) =>
    '<button class="reward-card" data-action="reward" data-reward="' + reward.id + '">' +
    '<div class="reward-icon">' + reward.icon + "</div><h4>" + reward.title + "</h4><p>" + reward.text + "</p></button>"
  ).join("");
  return '<div class="scrim"></div><div class="sheet">' +
    '<div class="result-word win">VICTORY!</div>' +
    '<p class="result-sub">' + beaten.face + " " + beaten.name + " bows out. ⭐ Score " + run.score +
    " · ❤️ Life " + run.heroHp + " / " + run.heroMaxHp + "</p>" +
    '<p style="margin-top:8px;font-weight:800">The tide offers one gift before ' + next.face + " " + next.name + " — " + next.blurb + "</p>" +
    '<div class="reward-row">' + choices + "</div>" +
    '<p style="margin-top:14px;color:var(--ink-dim);font-weight:700">Choose with the mouse, or press 1 · 2 · 3</p>' +
    "</div>";
}

export function victoryScreenHtml(run) {
  const summary = runSummary(run);
  return '<div class="scrim"></div><div class="sheet">' +
    '<div style="font-size:52px">🏆 🏮 🎉</div>' +
    '<div class="result-word win">CHAMPION!</div>' +
    '<p class="result-sub">All three rivals bow to the Lantern Keeper. The ninth tide is calm.</p>' +
    '<div class="score-line">' +
    '<span class="stat-chip"><small>FINAL SCORE</small> ⭐ ' + summary.score + "</span>" +
    '<span class="stat-chip"><small>DUELS WON</small> 🏆 ' + summary.wins + " / 3</span>" +
    '<span class="stat-chip"><small>LIFE LEFT</small> ❤️ ' + run.heroHp + " / " + run.heroMaxHp + "</span>" +
    '<span class="stat-chip"><small>DECK</small> 🃏 ' + summary.deckSize + " cards</span></div>" +
    (summary.relics.length ? '<p style="margin-top:12px;font-weight:800">Gifts claimed: ' + summary.relics.join(" · ") + "</p>" : "") +
    '<button class="big-btn" data-action="restart">↻ Duel again (new seed)</button>' +
    "</div>";
}

export function defeatScreenHtml(run) {
  const rival = run.battle ? run.battle.rival : RIVALS[run.round];
  return '<div class="scrim"></div><div class="sheet">' +
    '<div style="font-size:52px">🌧️ 🕯️ 🌊</div>' +
    '<div class="result-word lose">DEFEAT</div>' +
    '<p class="result-sub">' + rival.face + " " + rival.name + " snuffs your lantern on duel " + (run.round + 1) + " of 3.</p>" +
    '<div class="score-line">' +
    '<span class="stat-chip"><small>SCORE</small> ⭐ ' + run.score + "</span>" +
    '<span class="stat-chip"><small>DUELS WON</small> 🏆 ' + run.wins + " / 3</span>" +
    '<span class="stat-chip"><small>RIVAL LIFE LEFT</small> ❤️ ' + (run.battle ? run.battle.foe.hp : 0) + "</span></div>" +
    '<p style="margin-top:12px;font-weight:800">Tip: ' + rival.blurb + "</p>" +
    '<button class="big-btn" data-action="restart">↻ Try again (new seed)</button>' +
    '<button class="ghost-btn" data-action="help">❓ Review the rules</button>' +
    "</div>";
}

export function helpScreenHtml() {
  const rivals = RIVALS.map((rival, i) =>
    "<li>" + rival.face + " <b>Duel " + (i + 1) + ": " + rival.name + "</b> (" + rival.maxHp + " life) — " + rival.blurb + "</li>"
  ).join("");
  return '<div class="scrim"></div><div class="sheet help-sheet">' +
    "<h2>🏮 How to play Lantern Tide Duels</h2>" +
    "<h3>The goal</h3><p>Win three duels in a row. Each turn you spend ⚡ energy on cards, then the rival " +
    "plays the move its red <b>INTENT</b> banner promised. Reduce the rival to 0 life before it does the same to you. " +
    "Between duels, choose one of three gifts to grow your deck.</p>" +
    "<h3>Reading a card</h3><ul>" +
    "<li>The blue orb (top-left) is the <b>energy cost</b>. The big number is its <b>power</b>.</li>" +
    "<li>The suit mark — ▲ Ember, ● Tide, ◆ Thorn, ★ Star — is colour <i>and</i> shape, so it reads at a glance.</li>" +
    "<li>Greyed cards cost more energy than you have left this turn.</li></ul>" +
    "<h3>Combos worth chasing</h3><ul>" +
    "<li><b>Resonance:</b> the second card of the same suit in one turn deals or guards for +2.</li>" +
    "<li><b>Four Lanterns:</b> play all four suits during one duel for +1 energy, draw 1 and +150 score.</li>" +
    "<li><b>Burn</b> sears at the start of the victim's turn and fades by 1. <b>Weaken</b> shaves the next attacks. " +
    "<b>Pierce</b> ignores shield. Shield fades at the start of your next turn, so time it against the intent.</li></ul>" +
    "<h3>The three rivals</h3><ul>" + rivals + "</ul>" +
    "<h3>Controls</h3><p>Mouse: click a card to play it, click <b>End Turn</b> when spent. " +
    "Keyboard: <kbd>1</kbd>–<kbd>8</kbd> play hand cards, <kbd>Space</kbd> or <kbd>Enter</kbd> ends the turn, " +
    "<kbd>H</kbd> opens this help, <kbd>M</kbd> mutes, <kbd>Esc</kbd> closes overlays. " +
    "Add <kbd>?seed=anything</kbd> to the address to replay the exact same shuffle.</p>" +
    '<div style="text-align:center"><button class="big-btn" data-action="close-help">✔ Back to the duel</button></div>' +
    "</div>";
}

export function renderOverlay(run) {
  const overlay = document.getElementById("overlay");
  let html = "";
  if (run.phase === "title") html = titleScreenHtml(run);
  else if (run.phase === "reward") html = rewardScreenHtml(run);
  else if (run.phase === "victory") html = victoryScreenHtml(run);
  else if (run.phase === "defeat") html = defeatScreenHtml(run);
  else if (run.phase === "help") html = helpScreenHtml();
  overlay.innerHTML = html;
  overlay.classList.toggle("open", html !== "");
  overlay.dataset.screen = run.phase;
}
