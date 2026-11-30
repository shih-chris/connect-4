import { COLUMNS, FIRST, ROWS, SECOND, drop, newMatch, restoreMatch } from "./rules.js";
import { DEFAULT_DIFFICULTY, DIFFICULTIES, chooseBotMove } from "./bot.js";

const SAVE_KEY = "four-in-a-row:match:v1";
const PLAYER = "player";
const PLAYER_TYPES = { [PLAYER]: "Player", easy: "Easy Bot", medium: "Medium Bot", hard: "Hard Bot" };
const SEAT_NAMES = { [FIRST]: "First player", [SECOND]: "Second player" };
const board = document.querySelector("#board");
const status = document.querySelector("#status");
const newGame = document.querySelector("#new-game");
const setup = document.querySelector("#player-setup");
const pickers = { [FIRST]: document.querySelector("#first-player"), [SECOND]: document.querySelector("#second-player") };
const labels = { [FIRST]: document.querySelector("#first-label"), [SECOND]: document.querySelector("#second-label") };

function loadGame() {
  let saved;
  try {
    saved = JSON.parse(localStorage.getItem(SAVE_KEY));
  } catch {
    // Start with the defaults when storage is unavailable or unreadable.
  }
  const match = restoreMatch(Array.isArray(saved) ? saved : saved?.moves);
  const legacyDifficulty = DIFFICULTIES.includes(saved?.difficulty) ? saved.difficulty : DEFAULT_DIFFICULTY;
  const types = Object.keys(PLAYER_TYPES);
  return {
    match,
    players: {
      [FIRST]: types.includes(saved?.players?.first) ? saved.players.first : PLAYER,
      [SECOND]: types.includes(saved?.players?.second) ? saved.players.second : legacyDifficulty,
    },
    started: saved?.started === true || match.moves.length > 0,
  };
}

let { match, players, started } = loadGame();

let botTimer;
let botWorker;

for (const [seat, picker] of Object.entries(pickers)) {
  for (const [value, label] of Object.entries(PLAYER_TYPES)) picker.add(new Option(label, value));
  picker.value = players[seat];
  picker.addEventListener("change", () => {
    if (started) return;
    players[seat] = picker.value;
    update();
  });
}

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
    if (started && players[match.turn] === PLAYER && drop(match, column)) update();
  });
  board.append(button);
  return { button, slots };
});

function render() {
  setup.hidden = started;
  newGame.hidden = !started;
  for (const [seat, label] of Object.entries(labels)) {
    label.textContent = started ? `${SEAT_NAMES[seat]} · ${PLAYER_TYPES[players[seat]]}` : SEAT_NAMES[seat];
  }
  const canPlay = started && !match.result && players[match.turn] === PLAYER;
  for (const [column, { button, slots }] of columns.entries()) {
    const cells = match.board.map((row) => row[column]);
    const contents = cells.toReversed().map((cell) => SEAT_NAMES[cell] ?? "empty");
    button.setAttribute("aria-label", `Column ${column + 1}, bottom to top: ${contents.join(", ")}`);
    button.setAttribute("aria-disabled", String(!canPlay || cells[0] !== null));

    for (const [row, slot] of slots.entries()) {
      slot.className = `slot ${cells[row] ?? "empty"}`;
      slot.classList.toggle("winning", match.winning.some(([r, c]) => r === row && c === column));
    }
  }

  let message;
  if (!started) message = "Choose players to start";
  else if (match.result === "draw") message = "It’s a draw.";
  else if (match.result) message = `${SEAT_NAMES[match.result]} wins!`;
  else if (canPlay) message = `${SEAT_NAMES[match.turn]}’s turn`;
  else message = `${SEAT_NAMES[match.turn]} is thinking…`;
  if (status.textContent !== message) status.textContent = message;
}

function update() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({ moves: match.moves, players, started }));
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
  if (!started || match.result || players[match.turn] === PLAYER) return;
  botTimer = setTimeout(startBot, 180);
}

function startBot() {
  const difficulty = players[match.turn];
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

setup.addEventListener("submit", (event) => {
  event.preventDefault();
  if (started) return;
  started = true;
  update();
  if (players[FIRST] === PLAYER) columns[0].button.focus();
  else newGame.focus();
});

newGame.addEventListener("click", () => {
  match = newMatch();
  started = false;
  update();
  pickers[FIRST].focus();
});

render();
scheduleBot();
