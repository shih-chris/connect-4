import { COLUMNS, DIRECTIONS, ROWS, legalColumns, otherPlayer, winningLine } from "./rules.js";

export const DEFAULT_DIFFICULTY = "easy";
export const DIFFICULTIES = ["easy", "medium", "hard"];

const CENTER = Math.floor(COLUMNS / 2);
const COLUMN_ORDER = [3, 2, 4, 1, 5, 0, 6];
const WIN = 100_000;
const WINDOW_SCORES = [0, 1, 6, 30];
const WINDOWS = [];

for (let row = 0; row < ROWS; row++) {
  for (let column = 0; column < COLUMNS; column++) {
    for (const [vertical, horizontal] of DIRECTIONS) {
      const endRow = row + 3 * vertical;
      const endColumn = column + 3 * horizontal;
      if (endRow >= ROWS || endColumn < 0 || endColumn >= COLUMNS) continue;
      WINDOWS.push(Array.from({ length: 4 }, (_, step) => [
        row + step * vertical,
        column + step * horizontal,
      ]));
    }
  }
}

function evaluate(board, player) {
  let score = 0;
  for (const row of board) {
    if (row[CENTER] !== null) score += row[CENTER] === player ? 3 : -3;
  }
  for (const window of WINDOWS) {
    let own = 0;
    let opposing = 0;
    for (const [row, column] of window) {
      const piece = board[row][column];
      if (piece === player) own++;
      else if (piece !== null) opposing++;
    }
    if (opposing === 0) score += WINDOW_SCORES[own];
    else if (own === 0) score -= WINDOW_SCORES[opposing];
  }
  return score;
}

// Each score is from the current player's perspective. Search one move on
// the shared scratch board, then undo it before trying the next column.
function search(board, landingRows, columns, player, depth, ply, alpha, beta, emptyCells, deadline) {
  if (performance.now() >= deadline) return null;
  if (emptyCells === 0) return { score: 0 };
  if (depth === 0) return { score: evaluate(board, player) };

  let best = { score: -Infinity };
  const opponent = otherPlayer(player);
  for (const column of columns) {
    const row = landingRows[column];
    if (row < 0) continue;

    board[row][column] = player;
    landingRows[column]--;
    const won = winningLine(board, row, column, player).length > 0;
    const reply = won ? null : search(
      board, landingRows, COLUMN_ORDER, opponent, depth - 1, ply + 1,
      -beta, -alpha, emptyCells - 1, deadline,
    );
    board[row][column] = null;
    landingRows[column]++;

    if (!won && reply === null) return null;
    const score = won ? WIN - ply : -reply.score;
    if (score > best.score) best = { score, column };
    alpha = Math.max(alpha, score);
    if (alpha >= beta) break;
  }
  return best;
}

function immediateWins(board, landingRows, columns, player) {
  return columns.filter((column) => {
    const row = landingRows[column];
    board[row][column] = player;
    const won = winningLine(board, row, column, player).length > 0;
    board[row][column] = null;
    return won;
  });
}

export function chooseBotMove(match, difficulty, budgetMs = 300) {
  const available = legalColumns(match);
  if (available.length <= 1) return available[0];

  const board = match.board.map((row) => row.slice());
  const landingRows = Array.from({ length: COLUMNS }, (_, column) =>
    board.findLastIndex((row) => row[column] === null));
  const ordered = COLUMN_ORDER.filter((column) => landingRows[column] >= 0);
  const player = match.turn;
  const [winningMove] = immediateWins(board, landingRows, ordered, player);
  if (winningMove !== undefined) return winningMove;
  if (difficulty === "easy") return available[Math.floor(Math.random() * available.length)];

  const threats = immediateWins(board, landingRows, ordered, otherPlayer(player));
  if (threats.length === 1) return threats[0];

  const deadline = performance.now() + budgetMs;
  const emptyCells = ROWS * COLUMNS - match.moves.length;
  const maxDepth = Math.min(emptyCells, difficulty === "hard" ? 11 : 4);
  let best = ordered[0];
  for (let depth = 1; depth <= maxDepth; depth++) {
    const columns = [best, ...ordered.filter((column) => column !== best)];
    const result = search(board, landingRows, columns, player, depth, 0, -Infinity, Infinity, emptyCells, deadline);
    if (result === null) break;
    best = result.column;
    if (Math.abs(result.score) >= WIN - depth) break;
  }
  return best;
}
