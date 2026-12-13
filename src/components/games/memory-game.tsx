'use client';

import { motion } from 'motion/react';
import {
  Atom, Bot, Cloud, Cpu, Database, Gem, Globe, Heart, Moon, Rocket, Satellite, Star, Sun, Zap, type LucideIcon,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { DifficultyPicker, GameShell, Stat, type Difficulty } from './game-shell';
import { useHighScore } from '@/hooks/use-local-storage';
import { cn } from '@/lib/utils';

const ICONS: LucideIcon[] = [Atom, Bot, Cloud, Cpu, Database, Gem, Globe, Heart, Moon, Rocket, Satellite, Star, Sun, Zap];
const PAIRS: Record<Difficulty, { pairs: number; cols: string }> = {
  easy: { pairs: 6, cols: 'grid-cols-3 sm:grid-cols-4' },
  medium: { pairs: 8, cols: 'grid-cols-4' },
  hard: { pairs: 12, cols: 'grid-cols-4 sm:grid-cols-6' },
};

type Card = { id: number; icon: number; matched: boolean };

function shuffle<T>(arr: T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

function deal(difficulty: Difficulty): Card[] {
  const icons = shuffle(ICONS.map((_, i) => i)).slice(0, PAIRS[difficulty].pairs);
  return shuffle([...icons, ...icons]).map((icon, id) => ({ id, icon, matched: false }));
}

export default function MemoryGame() {
  const [difficulty, setDifficulty] = useState<Difficulty>('easy');
  const [cards, setCards] = useState<Card[]>(() => deal('easy'));
  const [flipped, setFlipped] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [newBest, setNewBest] = useState(false);
  const { best, submit } = useHighScore('memory', difficulty, 'lower');
  const won = cards.length > 0 && cards.every((c) => c.matched);

  useEffect(() => {
    if (!startedAt || won) return;
    const t = setInterval(() => setElapsed(Math.floor((performance.now() - startedAt) / 1000)), 500);
    return () => clearInterval(t);
  }, [startedAt, won]);

  function restart(d: Difficulty = difficulty) {
    setCards(deal(d));
    setFlipped([]);
    setMoves(0);
    setStartedAt(null);
    setElapsed(0);
    setNewBest(false);
  }

  function flip(index: number, at: number) {
    const card = cards[index];
    if (!card || card.matched || flipped.includes(index) || flipped.length === 2) return;
    if (!startedAt) setStartedAt(at);
    const next = [...flipped, index];
    setFlipped(next);
    if (next.length < 2) return;

    const total = moves + 1;
    setMoves(total);
    const [a, b] = next as [number, number];
    if (cards[a]!.icon === cards[b]!.icon) {
      const updated = cards.map((c, i) => (i === a || i === b ? { ...c, matched: true } : c));
      setCards(updated);
      setFlipped([]);
      if (updated.every((c) => c.matched)) setNewBest(submit(total));
    } else {
      setTimeout(() => setFlipped([]), 750);
    }
  }

  return (
    <GameShell
      title="Memory Match"
      instructions="Flip two cards at a time and find every pair in as few moves as possible. Cards are buttons — Tab and Enter work too."
      onRestart={() => restart()}
      controls={
        <DifficultyPicker
          value={difficulty}
          onChange={(d) => {
            setDifficulty(d);
            restart(d);
          }}
        />
      }
      stats={
        <>
          <Stat label="Moves" value={moves} accent />
          <Stat label="Time" value={`${elapsed}s`} />
          <Stat label="Best" value={best ?? '—'} />
        </>
      }
    >
      {won && (
        <p role="status" className="mb-5 text-center font-display text-lg text-success">
          Solved in {moves} moves and {elapsed}s{newBest ? ' — new best! 🏆' : '!'}
        </p>
      )}
      <div className={cn('mx-auto grid max-w-2xl gap-2.5 sm:gap-3', PAIRS[difficulty].cols)}>
        {cards.map((card, i) => {
          const open = card.matched || flipped.includes(i);
          const Icon = ICONS[card.icon]!;
          return (
            <button
              key={card.id}
              type="button"
              onClick={(e) => flip(i, e.timeStamp)}
              aria-label={open ? `Card ${i + 1}: ${Icon.displayName ?? 'symbol'}` : `Card ${i + 1}: hidden`}
              aria-pressed={open}
              disabled={card.matched}
              className="aspect-square [perspective:600px]"
            >
              <motion.span
                className="relative block h-full w-full [transform-style:preserve-3d]"
                animate={{ rotateY: open ? 180 : 0 }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              >
                <span className="glass absolute inset-0 grid place-items-center rounded-xl [backface-visibility:hidden]">
                  <span className="h-3 w-3 rounded-full bg-[linear-gradient(135deg,var(--cyan),var(--accent-2))] opacity-60" />
                </span>
                <span
                  className={cn(
                    'absolute inset-0 grid place-items-center rounded-xl border [backface-visibility:hidden] [transform:rotateY(180deg)]',
                    card.matched ? 'border-success/50 bg-success/10 text-success' : 'border-accent/50 bg-accent/15 text-cyan',
                  )}
                >
                  <Icon size={28} aria-hidden />
                </span>
              </motion.span>
            </button>
          );
        })}
      </div>
    </GameShell>
  );
}
