const COLORS = [
  "Rosewater", "Flamingo", "Pink", "Mauve", "Red", "Maroon", "Peach",
  "Yellow", "Green", "Teal", "Sky", "Sapphire", "Blue", "Lavender",
];
const DEFAULT_COLORS = { first: "Rosewater", second: "Red" };
const STORAGE_KEY = "four-in-a-row:piece-colors";
const sides = document.querySelectorAll(".piece-sides button");
const swatches = document.querySelector("#piece-swatches");
const pair = document.querySelector("#piece-color-pair");
const selected = { ...DEFAULT_COLORS };
let activeSide = "first";

try {
  const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
  for (const [seat, legacy] of [["first", "human"], ["second", "bot"]]) {
    const color = saved?.[seat] ?? saved?.[legacy];
    if (COLORS.includes(color)) selected[seat] = color;
  }
} catch {
  // The default colors still work when storage is unavailable.
}

const colorButtons = COLORS.map((color) => {
  const button = document.createElement("button");
  button.type = "button";
  const sample = document.createElement("span");
  sample.className = "piece-swatch";
  sample.style.setProperty("--swatch", `var(--${color.toLowerCase()})`);
  sample.setAttribute("aria-hidden", "true");
  button.append(sample, color);
  button.addEventListener("click", () => {
    selected[activeSide] = color;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(selected));
    } catch {
      // Keep the selection for the current page when storage is unavailable.
    }
    render();
  });
  swatches.append(button);
  return { color, button };
});

function render() {
  for (const [side, color] of Object.entries(selected)) {
    document.documentElement.style.setProperty(`--${side}-piece`, `var(--${color.toLowerCase()})`);
  }
  for (const button of sides) {
    button.setAttribute("aria-pressed", String(button.dataset.side === activeSide));
  }
  for (const { color, button } of colorButtons) {
    button.setAttribute("aria-pressed", String(color === selected[activeSide]));
  }
  pair.textContent = `First: ${selected.first} · Second: ${selected.second}`;
}

for (const button of sides) {
  button.addEventListener("click", () => {
    activeSide = button.dataset.side;
    render();
  });
}

render();
