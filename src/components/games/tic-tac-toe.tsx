'use client';

import { motion } from 'motion/react';
import { Circle, X } from 'lucide-react';
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { DifficultyPicker, GameShell, Stat, type Difficulty } from './game-shell';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { cn } from '@/lib/utils';

type Cell = 'X' | 'O' | null;
type Mode = 'ai' | 'pvp';
const LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
] as const;

export function winnerOf(b: Cell[]): { winner: Cell | 'draw'; line: readonly number[] | null } {
  for (const line of LINES) {
    const [a, c, d] = line;
    if (b[a] && b[a] === b[c] && b[a] === b[d]) return { winner: b[a], line };
  }
  return { winner: b.every(Boolean) ? 'draw' : null, line: null };
}

/** Minimax with depth preference — the AI never loses on "hard". */
export function bestMove(board: Cell[], ai: 'X' | 'O'): number {
  const human = ai === 'X' ? 'O' : 'X';
  const score = (b: Cell[], depth: number, turn: 'X' | 'O'): number => {
    const { winner } = winnerOf(b);
    if (winner === ai) return 10 - depth;
    if (winner === human) return depth - 10;
    if (winner === 'draw') return 0;
    const scores: number[] = [];
    b.forEach((c, i) => {
      if (c) return;
      b[i] = turn;
      scores.push(score(b, depth + 1, turn === 'X' ? 'O' : 'X'));
      b[i] = null;
    });
    return turn === ai ? Math.max(...scores) : Math.min(...scores);
  };
  let best = -Infinity;
  let move = board.findIndex((c) => !c);
  board.forEach((c, i) => {
    if (c) return;
    const copy = board.slice();
    copy[i] = ai;
    const s = score(copy, 0, human);
    if (s > best) {
      best = s;
      move = i;
    }
  });
  return move;
}

function aiMove(board: Cell[], difficulty: Difficulty): number {
  const empty = board.map((c, i) => (c ? -1 : i)).filter((i) => i >= 0);
  const random = empty[Math.floor(Math.random() * empty.length)]!;
  const smartChance = difficulty === 'easy' ? 0.2 : difficulty === 'medium' ? 0.7 : 1;
  return Math.random() < smartChance ? bestMove(board, 'O') : random;
}

type Tally = { x: number; o: number; draw: number };
const parseTally = (v: unknown): Tally | null =>
  v && typeof v === 'object' && 'x' in v && 'o' in v && 'draw' in v ? (v as Tally) : null;

export default function TicTacToe() {
  const [board, setBoard] = useState<Cell[]>(Array(9).fill(null));
  const [turn, setTurn] = useState<'X' | 'O'>('X');
  const [mode, setMode] = useState<Mode>('ai');
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [tally, setTally] = useLocalStorage<Tally>('fos:ttt:tally', { x: 0, o: 0, draw: 0 }, parseTally);
  const cells = useRef<Array<HTMLButtonElement | null>>([]);
  const { winner, line } = winnerOf(board);

  /** Applies a board state and records the result once when the game ends. */
  function commit(next: Cell[]) {
    setBoard(next);
    const result = winnerOf(next).winner;
    if (result) {
      setTally({
        x: tally.x + (result === 'X' ? 1 : 0),
        o: tally.o + (result === 'O' ? 1 : 0),
        draw: tally.draw + (result === 'draw' ? 1 : 0),
      });
    }
  }

  useEffect(() => {
    if (mode !== 'ai' || turn !== 'O' || winner) return;
    const t = setTimeout(() => {
      const next = board.slice();
      next[aiMove(board, difficulty)] = 'O';
      commit(next);
      setTurn('X');
    }, 380);
    return () => clearTimeout(t);
    // commit is recreated each render; board/turn changes drive this effect.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [turn, mode, winner, difficulty, board]);

  function play(i: number) {
    if (board[i] || winner || (mode === 'ai' && turn === 'O')) return;
    const next = board.slice();
    next[i] = turn;
    commit(next);
    setTurn(turn === 'X' ? 'O' : 'X');
  }

  function restart() {
    setBoard(Array(9).fill(null));
    setTurn('X');
  }

  function onKey(e: KeyboardEvent, i: number) {
    const moves: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -3, ArrowDown: 3 };
    const d = moves[e.key];
    if (d === undefined) return;
    e.preventDefault();
    const n = (i + d + 9) % 9;
    cells.current[n]?.focus();
  }

  const status =
    winner === 'draw'
      ? "It's a draw!"
      : winner
        ? mode === 'ai'
          ? winner === 'X'
            ? 'You win! 🎉'
            : 'The AI wins this round.'
          : `Player ${winner} wins!`
        : mode === 'ai'
          ? turn === 'X'
            ? 'Your move (X)'
            : 'AI is thinking…'
          : `Player ${turn}'s turn`;

  return (
    <GameShell
      title="Tic Tac Toe"
      instructions="Get three in a row. Play against the AI or a friend. Arrow keys move between cells; Enter or Space places a mark."
      onRestart={restart}
      controls={
        <>
          <div role="radiogroup" aria-label="Mode" className="inline-flex rounded-xl border border-line bg-bg/40 p-1">
            {(['ai', 'pvp'] as const).map((m) => (
              <button
                key={m}
                type="button"
                role="radio"
                aria-checked={mode === m}
                onClick={() => {
                  setMode(m);
                  restart();
                }}
                className={cn('rounded-lg px-3 py-1.5 text-xs font-medium', mode === m ? 'bg-surface-strong text-fg' : 'text-muted')}
              >
                {m === 'ai' ? 'vs AI' : '2 players'}
              </button>
            ))}
          </div>
          {mode === 'ai' && <DifficultyPicker value={difficulty} onChange={(d) => { setDifficulty(d); restart(); }} />}
        </>
      }
      stats={
        <>
          <Stat label={mode === 'ai' ? 'You (X)' : 'X wins'} value={tally.x} accent />
          <Stat label={mode === 'ai' ? 'AI (O)' : 'O wins'} value={tally.o} />
          <Stat label="Draws" value={tally.draw} />
        </>
      }
    >
      <p role="status" aria-live="polite" className="mb-5 text-center font-display text-lg">
        {status}
      </p>
      <div className="mx-auto grid max-w-sm grid-cols-3 gap-3" role="grid" aria-label="Tic Tac Toe board">
        {board.map((c, i) => {
          const winning = line?.includes(i);
          return (
            <button
              key={i}
              ref={(el) => {
                cells.current[i] = el;
              }}
              type="button"
              onClick={() => play(i)}
              onKeyDown={(e) => onKey(e, i)}
              aria-label={`Row ${Math.floor(i / 3) + 1}, column ${(i % 3) + 1}: ${c ?? 'empty'}`}
              className={cn(
                'glass grid aspect-square place-items-center rounded-2xl transition hover:border-line-strong',
                winning && 'border-success/60 shadow-[0_0_30px_-6px_var(--success)]',
              )}
            >
              {c && (
                <motion.span initial={{ scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 400, damping: 18 }}>
                  {c === 'X' ? <X size={52} className="text-cyan" strokeWidth={2.5} /> : <Circle size={44} className="text-accent-2" strokeWidth={2.5} />}
                </motion.span>
              )}
            </button>
          );
        })}
      </div>
    </GameShell>
  );
}
