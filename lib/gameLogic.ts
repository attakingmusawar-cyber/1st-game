export type PlayerSymbol = 'X' | 'O';
export type CellValue = PlayerSymbol | null;
export type GameMode = 'pvp' | 'cpu';
export type Difficulty = 'easy' | 'medium' | 'hard';

export interface PlayerConfig {
  player1Name: string;
  player2Name: string;
  mode: GameMode;
  difficulty: Difficulty;
}

export type BoardOutcome =
  | { status: 'WIN'; winner: PlayerSymbol; line: [number, number, number] }
  | { status: 'DRAW'; winner: null; line: null }
  | { status: 'PLAYING'; winner: null; line: null };

export const WINNING_LINES: [number, number, number][] = [
  [0, 1, 2], // Top row
  [3, 4, 5], // Middle row
  [6, 7, 8], // Bottom row
  [0, 3, 6], // Left col
  [1, 4, 7], // Middle col
  [2, 5, 8], // Right col
  [0, 4, 8], // Main diagonal
  [2, 4, 6], // Anti-diagonal
];

export function evaluateBoard(board: CellValue[]): BoardOutcome {
  for (const line of WINNING_LINES) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return {
        status: 'WIN',
        winner: board[a] as PlayerSymbol,
        line,
      };
    }
  }

  if (board.every((cell) => cell !== null)) {
    return { status: 'DRAW', winner: null, line: null };
  }

  return { status: 'PLAYING', winner: null, line: null };
}

function getAvailableMoves(board: CellValue[]): number[] {
  const moves: number[] = [];
  for (let i = 0; i < board.length; i++) {
    if (board[i] === null) moves.push(i);
  }
  return moves;
}

function findImmediateWinningMove(
  board: CellValue[],
  player: PlayerSymbol
): number | null {
  for (const [a, b, c] of WINNING_LINES) {
    const values = [board[a], board[b], board[c]];
    const playerCount = values.filter((v) => v === player).length;
    const emptyCount = values.filter((v) => v === null).length;
    if (playerCount === 2 && emptyCount === 1) {
      if (board[a] === null) return a;
      if (board[b] === null) return b;
      return c;
    }
  }
  return null;
}

function minimax(
  board: CellValue[],
  depth: number,
  isMaximizing: boolean,
  alpha: number,
  beta: number
): number {
  const outcome = evaluateBoard(board);
  if (outcome.status === 'WIN') {
    return outcome.winner === 'O' ? 10 - depth : depth - 10;
  }
  if (outcome.status === 'DRAW') {
    return 0;
  }

  if (isMaximizing) {
    let best = -Infinity;
    for (let i = 0; i < 9; i++) {
      if (board[i] === null) {
        board[i] = 'O';
        const score = minimax(board, depth + 1, false, alpha, beta);
        board[i] = null;
        best = Math.max(best, score);
        alpha = Math.max(alpha, best);
        if (beta <= alpha) break;
      }
    }
    return best;
  } else {
    let best = Infinity;
    for (let i = 0; i < 9; i++) {
      if (board[i] === null) {
        board[i] = 'X';
        const score = minimax(board, depth + 1, true, alpha, beta);
        board[i] = null;
        best = Math.min(best, score);
        beta = Math.min(beta, best);
        if (beta <= alpha) break;
      }
    }
    return best;
  }
}

export function getComputerMove(
  board: CellValue[],
  difficulty: Difficulty
): number | null {
  const available = getAvailableMoves(board);
  if (available.length === 0) return null;

  if (difficulty === 'easy') {
    return available[Math.floor(Math.random() * available.length)];
  }

  if (difficulty === 'medium') {
    // Always seize an immediate win
    const winMove = findImmediateWinningMove(board, 'O');
    if (winMove !== null) return winMove;

    // 75% chance to block player's immediate winning move
    const blockMove = findImmediateWinningMove(board, 'X');
    if (blockMove !== null && Math.random() < 0.75) return blockMove;

    // Otherwise prefer center or corners half the time, else random
    if (board[4] === null && Math.random() < 0.6) return 4;
    return available[Math.floor(Math.random() * available.length)];
  }

  // Hard: Unbeatable minimax with randomized tie-breaking among equally optimal moves
  // Fast-path empty board to center/corner to keep opening instant & varied
  if (available.length === 9) {
    const openings = [0, 2, 4, 6, 8];
    return openings[Math.floor(Math.random() * openings.length)];
  }

  let bestScore = -Infinity;
  let bestMoves: number[] = [];

  for (const move of available) {
    const clone = [...board];
    clone[move] = 'O';
    const score = minimax(clone, 0, false, -Infinity, Infinity);
    if (score > bestScore) {
      bestScore = score;
      bestMoves = [move];
    } else if (score === bestScore) {
      bestMoves.push(move);
    }
  }

  return bestMoves[Math.floor(Math.random() * bestMoves.length)];
}
