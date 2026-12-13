'use client';

import { useEffect, useRef, useState } from 'react';
import { GameShell, Stat } from './game-shell';
import { useHighScore } from '@/hooks/use-local-storage';
import { cn } from '@/lib/utils';

type Phase = 'idle' | 'waiting' | 'go' | 'result' | 'early';

export default function ReactionGame() {
  const [phase, setPhase] = useState<Phase>('idle');
  const [last, setLast] = useState<number | null>(null);
  const [history, setHistory] = useState<number[]>([]);
  const goAt = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { best, submit } = useHighScore('reaction', 'default', 'lower');

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  function trigger() {
    if (phase === 'idle' || phase === 'result' || phase === 'early') {
      setPhase('waiting');
      timer.current = setTimeout(() => {
        goAt.current = performance.now();
        setPhase('go');
      }, 1500 + Math.random() * 2500);
    } else if (phase === 'waiting') {
      if (timer.current) clearTimeout(timer.current);
      setPhase('early');
    } else if (phase === 'go') {
      const ms = Math.round(performance.now() - goAt.current);
      setLast(ms);
      setHistory((h) => [ms, ...h].slice(0, 5));
      submit(ms);
      setPhase('result');
    }
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Enter') {
        if ((e.target as HTMLElement).closest('button')) return; // the focused button handles it natively
        e.preventDefault();
        trigger();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  function restart() {
    if (timer.current) clearTimeout(timer.current);
    setPhase('idle');
    setLast(null);
    setHistory([]);
  }

  const avg = history.length ? Math.round(history.reduce((a, b) => a + b, 0) / history.length) : null;
  const copy: Record<Phase, { title: string; sub: string; cls: string }> = {
    idle: { title: 'Reaction test', sub: 'Click, tap or press Space to start', cls: 'bg-surface-strong' },
    waiting: { title: 'Wait for green…', sub: 'Don’t click yet', cls: 'bg-danger/25 border-danger/40' },
    go: { title: 'NOW!', sub: 'Click as fast as you can', cls: 'bg-success/30 border-success/60' },
    result: { title: `${last} ms`, sub: 'Click to try again', cls: 'bg-accent/15 border-accent/40' },
    early: { title: 'Too early!', sub: 'Click to try again', cls: 'bg-warning/20 border-warning/40' },
  };
  const c = copy[phase];

  return (
    <GameShell
      title="Reaction Speed"
      instructions="When the panel turns green, react as fast as you can. Works with mouse, touch, Space or Enter."
      onRestart={restart}
      stats={
        <>
          <Stat label="Last" value={last ? `${last} ms` : '—'} accent />
          <Stat label="Avg (5)" value={avg ? `${avg} ms` : '—'} />
          <Stat label="Best" value={best ? `${best} ms` : '—'} />
        </>
      }
    >
      <button
        type="button"
        onPointerDown={(e) => {
          e.preventDefault();
          trigger();
        }}
        onKeyDown={(e) => {
          if (e.key === ' ' || e.key === 'Enter') {
            e.preventDefault();
            trigger();
          }
        }}
        className={cn(
          'grid h-72 w-full place-items-center rounded-3xl border border-line-strong transition-colors duration-150 select-none sm:h-80',
          c.cls,
        )}
        aria-live="assertive"
      >
        <span>
          <span className="block font-display text-4xl font-bold sm:text-5xl">{c.title}</span>
          <span className="mt-2 block text-muted">{c.sub}</span>
        </span>
      </button>
    </GameShell>
  );
}
