export const ROWS = 6;
export const COLUMNS = 7;
export const FIRST = "first";
export const SECOND = "second";

export function otherPlayer(player) {
  return player === FIRST ? SECOND : FIRST;
}

export function newMatch() {
  return {
    board: Array.from({ length: ROWS }, () => Array(COLUMNS).fill(null)),
    moves: [],
    turn: FIRST,
    winning: [],
    result: null,
  };
}

export function legalColumns(match) {
  if (match.result) return [];
  return match.board[0].flatMap((cell, column) => cell === null ? [column] : []);
}

export const DIRECTIONS = [[0, 1], [1, 0], [1, 1], [1, -1]];

export function winningLine(board, row, column, player) {
  for (const [vertical, horizontal] of DIRECTIONS) {
    const line = [[row, column]];
    for (const direction of [-1, 1]) {
      let nextRow = row + vertical * direction;
      let nextColumn = column + horizontal * direction;
      while (board[nextRow]?.[nextColumn] === player) {
        line.push([nextRow, nextColumn]);
        nextRow += vertical * direction;
        nextColumn += horizontal * direction;
      }
    }
    if (line.length >= 4) return line;
  }
  return [];
}

export function drop(match, column) {
  if (match.result || !Number.isInteger(column) || column < 0 || column >= COLUMNS) {
    return false;
  }

  const row = match.board.findLastIndex((cells) => cells[column] === null);
  if (row === -1) return false;

  match.board[row][column] = match.turn;
  match.moves.push(column);
  match.winning = winningLine(match.board, row, column, match.turn);

  if (match.winning.length) {
    match.result = match.turn;
  } else if (match.moves.length === ROWS * COLUMNS) {
    match.result = "draw";
  } else {
    match.turn = otherPlayer(match.turn);
  }
  return true;
}

export function restoreMatch(moves) {
  const match = newMatch();
  if (!Array.isArray(moves) || moves.length > ROWS * COLUMNS) return match;

  for (const column of moves) {
    if (!drop(match, column)) return newMatch();
  }
  return match;
}
