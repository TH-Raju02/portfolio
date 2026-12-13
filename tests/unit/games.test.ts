import { describe, expect, it } from 'vitest';
import { bestMove, winnerOf } from '@/components/games/tic-tac-toe';

type Cell = 'X' | 'O' | null;
const b = (s: string): Cell[] => [...s].map((c) => (c === 'X' ? 'X' : c === 'O' ? 'O' : null));

describe('tic-tac-toe', () => {
  it('detects wins, draws and ongoing games', () => {
    expect(winnerOf(b('XXX......')).winner).toBe('X');
    expect(winnerOf(b('O...O...O')).line).toEqual([0, 4, 8]);
    expect(winnerOf(b('XOXXOOOXX')).winner).toBe('draw');
    expect(winnerOf(b('X........')).winner).toBeNull();
  });
  it('the minimax AI takes a win and blocks a loss', () => {
    expect(bestMove(b('OO.XX....'), 'O')).toBe(2);
    expect(bestMove(b('XX..O....'), 'O')).toBe(2);
  });
  it('never loses: perfect play from both sides is a draw', () => {
    const board: Cell[] = Array(9).fill(null);
    let turn: 'X' | 'O' = 'X';
    while (winnerOf(board).winner === null) {
      board[bestMove(board, turn)] = turn;
      turn = turn === 'X' ? 'O' : 'X';
    }
    expect(winnerOf(board).winner).toBe('draw');
  });
});
