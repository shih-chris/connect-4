import { BOT, COLUMNS, HUMAN, ROWS, drop, newMatch, restoreMatch } from "./rules.js";
import { DEFAULT_DIFFICULTY, DIFFICULTIES, chooseBotMove } from "./bot.js";

const SAVE_KEY = "four-in-a-row:match:v1";
const board = document.querySelector("#board");
const status = document.querySelector("#status");
const newGame = document.querySelector("#new-game");
const difficultyPicker = document.querySelector("#difficulty");

function loadMatch() {
  try {
    const saved = JSON.parse(localStorage.getItem(SAVE_KEY));
    return {
      match: restoreMatch(Array.isArray(saved) ? saved : saved?.moves),
      difficulty: DIFFICULTIES.includes(saved?.difficulty) ? saved.difficulty : DEFAULT_DIFFICULTY,
    };
  } catch {
    return { match: newMatch(), difficulty: DEFAULT_DIFFICULTY };
  }
}

let { match, difficulty } = loadMatch();
difficultyPicker.value = difficulty;

let botTimer;
let botWorker;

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
    localStorage.setItem(SAVE_KEY, JSON.stringify({ moves: match.moves, difficulty }));
  } catch {
    // The game remains playable when storage is unavailable.
  }
  render();
  scheduleBot();
}

function scheduleBot() {
  clearTimeout(botTimer);
  botWorker?.terminate();
  botWorker = undefined;
  if (match.result || match.turn !== BOT) return;
  botTimer = setTimeout(startBot, 180);
}

function startBot() {
  let worker;
  try {
    worker = new Worker(new URL("./bot-worker.js", import.meta.url), { type: "module" });
  } catch {
    if (drop(match, chooseBotMove(match, difficulty, 0))) update();
    return;
  }

  botWorker = worker;
  const finish = (column) => {
    if (botWorker !== worker) return;
    if (drop(match, column) || drop(match, chooseBotMove(match, difficulty, 0))) update();
  };
  worker.onmessage = ({ data }) => finish(data);
  worker.onerror = () => finish();
  botTimer = setTimeout(finish, 1500);
  worker.postMessage({ match, difficulty });
}

difficultyPicker.addEventListener("change", () => {
  difficulty = difficultyPicker.value;
  update();
});

newGame.addEventListener("click", () => {
  match = newMatch();
  update();
});

render();
scheduleBot();
