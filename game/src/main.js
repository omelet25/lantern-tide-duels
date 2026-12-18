// Lantern Tide Duels — entry point. Wires state, rendering, sound,
// effects and input into one turn loop, and deals the opening duel
// behind the title sheet so the table is alive from the first frame.

import { makeRng, seedFromLocation } from "./rng.js";
import { newRun, startBattle, playHeroCard, resolveRivalTurn, offerRewards, chooseReward } from "./state.js";
import { renderTable } from "./render.js";
import { renderOverlay } from "./screens.js";
import { bindInput } from "./input.js";
import * as sound from "./audio.js";
import { spawnDamageNumber, spawnComboBanner, spawnSparkBurst, shakeTable, rainConfetti, showToast } from "./effects.js";

let rng = makeRng("boot");
let run = newRun("boot");
let phaseBeforeHelp = "title";

function refresh() {
  renderTable(run, sound.isMuted());
  renderOverlay(run);
}

function beginRun(seed) {
  rng = makeRng(seed);
  run = newRun(seed);
  startBattle(run, rng);
  run.phase = "title"; // the dealt duel waits behind the title sheet
  refresh();
}

function announceEvents(events, suit) {
  for (const event of events || []) {
    if (event.type === "damage") {
      spawnDamageNumber(event.target, event.amount, "damage");
      spawnSparkBurst(event.target, suit);
      sound.playDamageSound(event.amount >= 10);
      if (event.amount >= 9) shakeTable();
    } else if (event.type === "shield") {
      spawnDamageNumber(event.target, event.amount, "shield");
      sound.playShieldSound();
    } else if (event.type === "heal" && event.amount > 0) {
      spawnDamageNumber(event.target, event.amount, "heal");
      sound.playHealSound();
    } else if (event.type === "combo") {
      spawnComboBanner(suit);
      sound.playComboSound();
    } else if (event.type === "lanterns") {
      showToast("🏮 Four Lanterns lit! +1 energy, draw 1, +150 score");
      sound.playComboSound();
    }
  }
}

function afterBattleCheck() {
  if (run.phase === "reward") {
    offerRewards(run, rng);
    sound.playVictoryFanfare();
    rainConfetti();
  } else if (run.phase === "victory") {
    sound.playVictoryFanfare();
    rainConfetti();
  } else if (run.phase === "defeat") {
    sound.playDefeatDirge();
    shakeTable();
  }
}

function playCard(uid) {
  if (run.phase !== "battle") return;
  const result = playHeroCard(run, uid, rng);
  if (!result) return;
  if (result.error) {
    showToast("⚡ " + result.error);
    return;
  }
  sound.playCardSound(result.def.suit);
  refresh();
  announceEvents(result.events, result.def.suit);
  afterBattleCheck();
  refresh();
}

function endTurn() {
  if (run.phase !== "battle" || !run.battle || run.battle.busy || run.battle.over) return;
  run.battle.busy = true;
  sound.playTurnSound();
  refresh();
  // A short beat lets the rival's intent land as theatre, not teleportation.
  setTimeout(() => {
    const events = resolveRivalTurn(run, rng);
    if (run.battle) run.battle.busy = false;
    refresh();
    announceEvents(events, "ember");
    afterBattleCheck();
    refresh();
  }, 650);
}

function onAction(action, dataset) {
  if (action === "play") playCard(Number(dataset.uid));
  else if (action === "end-turn") endTurn();
  else if (action === "start") {
    run.phase = "battle";
    sound.playClickSound();
    showToast("⚔️ Read the INTENT banner, then play your cards!");
    refresh();
  } else if (action === "reward") {
    sound.playClickSound();
    chooseReward(run, dataset.reward, rng);
    showToast("⚔️ Duel " + (run.round + 1) + " — " + run.battle.rival.name + " awaits.");
    refresh();
  } else if (action === "restart") {
    sound.playClickSound();
    beginRun(seedFromLocation(""));
    run.phase = "battle";
    refresh();
  } else if (action === "help") {
    if (run.phase !== "help") phaseBeforeHelp = run.phase;
    run.phase = "help";
    refresh();
  } else if (action === "close-help" || action === "escape") {
    if (run.phase === "help") run.phase = phaseBeforeHelp;
    refresh();
  } else if (action === "mute") {
    const nowMuted = sound.setMuted(!sound.isMuted());
    showToast(nowMuted ? "🔇 Sound off" : "🔊 Sound on");
    refresh();
  }
}

function onNumberKey(number) {
  if (run.phase === "battle" && run.battle) {
    const held = run.battle.hero.hand[number - 1];
    if (held) playCard(held.uid);
  } else if (run.phase === "reward") {
    const choice = run.rewardChoices[number - 1];
    if (choice) onAction("reward", { reward: choice.id });
  }
}

function onConfirmKey() {
  if (run.phase === "title") onAction("start", {});
  else if (run.phase === "battle") endTurn();
  else if (run.phase === "victory" || run.phase === "defeat") onAction("restart", {});
  else if (run.phase === "help") onAction("close-help", {});
}

bindInput({ onAction, onNumberKey, onConfirmKey });
beginRun(seedFromLocation(window.location.search));

// A small read-only handle for curious players and automated checks:
// the visible state, never a back door into changing it.
window.LanternTide = {
  state() {
    const battle = run.battle;
    return {
      phase: run.phase,
      score: run.score,
      round: run.round,
      wins: run.wins,
      seed: run.seed,
      heroHp: battle ? battle.hero.hp : run.heroHp,
      foeHp: battle ? battle.foe.hp : null,
      energy: battle ? battle.hero.energy : null,
      hand: battle ? battle.hero.hand.map((held) => held.def.id) : [],
      intent: battle ? battle.intent : null,
    };
  },
};
