// Mouse and keyboard share one action vocabulary, so the whole game —
// title, duels, rewards, victory and defeat — works with either alone.

export function bindInput(handlers) {
  document.addEventListener("click", (event) => {
    const button = event.target.closest("[data-action]");
    if (!button || button.disabled) return;
    handlers.onAction(button.dataset.action, button.dataset);
  });

  document.addEventListener("keydown", (event) => {
    if (event.repeat) return;
    const key = event.key;
    if (key >= "1" && key <= "8") {
      handlers.onNumberKey(Number(key));
      return;
    }
    if (key === " " || key === "Enter") {
      event.preventDefault();
      handlers.onConfirmKey();
      return;
    }
    if (key === "h" || key === "H") handlers.onAction("help", {});
    else if (key === "m" || key === "M") handlers.onAction("mute", {});
    else if (key === "Escape") handlers.onAction("escape", {});
    else if (key === "r" || key === "R") handlers.onAction("restart", {});
  });
}
