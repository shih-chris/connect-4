import { BOT, COLUMNS, HUMAN, ROWS, drop, legalColumns, newMatch, restoreMatch } from "./rules.js";

const SAVE_KEY = "four-in-a-row:match:v1";
const board = document.querySelector("#board");
const status = document.querySelector("#status");
const newGame = document.querySelector("#new-game");

function loadMatch() {
  try {
    return restoreMatch(JSON.parse(localStorage.getItem(SAVE_KEY)));
  } catch {
    return newMatch();
  }
}

let match = loadMatch();
let botTimer;

const columns = Array.from({ length: COLUMNS }, (_, column) => {
  const button = document.createElement("button");
  button.className = "column";
  button.type = "button";

  const slots = Array.from({ length: ROWS }, () => {
    const slot = document.createElement("span");
    slot.setAttribute("aria-hidden", "true");
    button.append(slot);
    return slot;
  });

  button.addEventListener("click", () => {
    if (match.turn === HUMAN && drop(match, column)) update();
  });
  board.append(button);
  return { button, slots };
});

function render() {
  for (const [column, { button, slots }] of columns.entries()) {
    const cells = match.board.map((row) => row[column]);
    const contents = cells.toReversed().map((cell) => {
      if (cell === HUMAN) return "yours";
      if (cell === BOT) return "computer";
      return "empty";
    });
    button.setAttribute("aria-label", `Column ${column + 1}, bottom to top: ${contents.join(", ")}`);
    button.setAttribute("aria-disabled", String(Boolean(match.result || match.turn === BOT || cells[0])));

    for (const [row, slot] of slots.entries()) {
      slot.className = `slot ${cells[row] ?? "empty"}`;
      slot.classList.toggle("winning", match.winning.some(([r, c]) => r === row && c === column));
    }
  }

  const message = {
    [HUMAN]: "You win!",
    [BOT]: "Computer wins.",
    draw: "It’s a draw.",
  }[match.result] ?? (match.turn === HUMAN ? "Your turn" : "Computer’s turn");
  if (status.textContent !== message) status.textContent = message;
}

function update() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(match.moves));
  } catch {
    // The game remains playable when storage is unavailable.
  }
  render();
  scheduleBot();
}

function chooseBotMove(currentMatch) {
  const available = legalColumns(currentMatch);
  return available[Math.floor(Math.random() * available.length)];
}

function scheduleBot() {
  clearTimeout(botTimer);
  if (match.result || match.turn !== BOT) return;
  botTimer = setTimeout(() => {
    if (drop(match, chooseBotMove(match))) update();
  }, 300);
}

newGame.addEventListener("click", () => {
  match = newMatch();
  update();
});

render();
scheduleBot();
