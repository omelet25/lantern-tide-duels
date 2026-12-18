// Table feel: damage numbers, spark bursts, screen shake and confetti.
// All effects are short-lived DOM nodes in the fx layer above the table.

const SUIT_COLOURS = { ember: "#ff6b35", tide: "#38b6ff", thorn: "#7ee081", star: "#ffd23f" };

function fxLayer() {
  return document.getElementById("fx-layer");
}

function centreOf(selector, fallbackY) {
  const stage = document.getElementById("stage");
  const el = document.querySelector(selector);
  if (!el || !stage) return { x: 640, y: fallbackY };
  const a = el.getBoundingClientRect();
  const b = stage.getBoundingClientRect();
  return { x: a.left - b.left + a.width / 2, y: a.top - b.top + a.height / 2 };
}

export function spawnDamageNumber(target, amount, kind) {
  const layer = fxLayer();
  if (!layer || amount === 0) return;
  const at = centreOf(target === "foe" ? ".foe-panel" : ".hero-panel", target === "foe" ? 130 : 540);
  const node = document.createElement("div");
  node.className = "dmg-pop" + (kind === "heal" ? " heal" : kind === "shield" ? " shield-pop" : "");
  const sign = kind === "damage" ? "−" : "+";
  const icon = kind === "heal" ? " ✚" : kind === "shield" ? " 🛡" : "";
  node.textContent = sign + amount + icon;
  node.style.left = at.x + (Math.random() * 70 - 35) + "px";
  node.style.top = at.y + "px";
  layer.appendChild(node);
  setTimeout(() => node.remove(), 1150);
}

export function spawnComboBanner(suit) {
  const layer = fxLayer();
  if (!layer) return;
  const node = document.createElement("div");
  node.className = "dmg-pop combo-pop";
  node.textContent = "RESONANCE +2";
  node.style.left = "50%";
  node.style.top = "44%";
  node.style.color = SUIT_COLOURS[suit] || "#ffd23f";
  layer.appendChild(node);
  setTimeout(() => node.remove(), 1150);
}

export function spawnSparkBurst(target, suit) {
  const layer = fxLayer();
  if (!layer) return;
  const at = centreOf(target === "foe" ? ".foe-panel" : ".hero-panel", 300);
  for (let i = 0; i < 16; i += 1) {
    const spark = document.createElement("div");
    spark.className = "spark";
    const angle = (i / 16) * Math.PI * 2;
    const distance = 60 + Math.random() * 90;
    spark.style.left = at.x + "px";
    spark.style.top = at.y + "px";
    spark.style.background = SUIT_COLOURS[suit] || "#ffd23f";
    spark.style.setProperty("--dx", Math.cos(angle) * distance + "px");
    spark.style.setProperty("--dy", Math.sin(angle) * distance + "px");
    layer.appendChild(spark);
    setTimeout(() => spark.remove(), 850);
  }
}

export function shakeTable() {
  const table = document.getElementById("table");
  if (!table) return;
  table.classList.remove("shake");
  void table.offsetWidth;
  table.classList.add("shake");
  setTimeout(() => table.classList.remove("shake"), 460);
}

export function rainConfetti() {
  const layer = fxLayer();
  if (!layer) return;
  const colours = ["#ffd23f", "#ff6b35", "#38b6ff", "#7ee081", "#ff5470"];
  for (let i = 0; i < 70; i += 1) {
    const piece = document.createElement("div");
    piece.className = "confetti";
    piece.style.left = Math.random() * 100 + "%";
    piece.style.background = colours[i % colours.length];
    piece.style.animationDelay = Math.random() * 0.9 + "s";
    piece.style.transform = "rotate(" + Math.random() * 360 + "deg)";
    layer.appendChild(piece);
    setTimeout(() => piece.remove(), 3800);
  }
}

let toastTimer = null;
export function showToast(text) {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.textContent = text;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
}
