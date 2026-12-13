'use client';

import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Pause, Play } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { DifficultyPicker, GameShell, Stat, type Difficulty } from './game-shell';
import { Button } from '@/components/ui/button';
import { useHighScore } from '@/hooks/use-local-storage';

const SIZE = 20;
const SPEED: Record<Difficulty, number> = { easy: 150, medium: 105, hard: 70 };
type Pt = { x: number; y: number };
type Dir = 'up' | 'down' | 'left' | 'right';
const VEC: Record<Dir, Pt> = { up: { x: 0, y: -1 }, down: { x: 0, y: 1 }, left: { x: -1, y: 0 }, right: { x: 1, y: 0 } };
const OPPOSITE: Record<Dir, Dir> = { up: 'down', down: 'up', left: 'right', right: 'left' };

function randomFood(snake: Pt[]): Pt {
  for (;;) {
    const p = { x: Math.floor(Math.random() * SIZE), y: Math.floor(Math.random() * SIZE) };
    if (!snake.some((s) => s.x === p.x && s.y === p.y)) return p;
  }
}

const initialSnake = (): Pt[] => [
  { x: 8, y: 10 },
  { x: 7, y: 10 },
  { x: 6, y: 10 },
];

export default function SnakeGame() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [score, setScore] = useState(0);
  const [state, setState] = useState<'ready' | 'running' | 'paused' | 'over'>('ready');
  const [newBest, setNewBest] = useState(false);
  const { best, submit } = useHighScore('snake', difficulty, 'higher');

  const game = useRef({ snake: initialSnake(), food: { x: 14, y: 10 } as Pt, dir: 'right' as Dir, queue: [] as Dir[], score: 0 });

  const draw = useCallback(() => {
    const c = canvas.current;
    const ctx = c?.getContext('2d');
    if (!c || !ctx) return;
    const css = getComputedStyle(document.documentElement);
    const cell = c.width / SIZE;
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.strokeStyle = css.getPropertyValue('--line').trim();
    ctx.lineWidth = 1;
    for (let i = 1; i < SIZE; i++) {
      ctx.beginPath();
      ctx.moveTo(i * cell, 0);
      ctx.lineTo(i * cell, c.height);
      ctx.moveTo(0, i * cell);
      ctx.lineTo(c.width, i * cell);
      ctx.stroke();
    }
    const { snake, food } = game.current;
    ctx.fillStyle = css.getPropertyValue('--magenta').trim();
    ctx.shadowColor = ctx.fillStyle;
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.arc(food.x * cell + cell / 2, food.y * cell + cell / 2, cell * 0.32, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 10;
    const head = css.getPropertyValue('--cyan').trim();
    const body = [css.getPropertyValue('--accent').trim(), css.getPropertyValue('--accent-2').trim()];
    snake.forEach((s, i) => {
      const t = i / Math.max(snake.length - 1, 1);
      ctx.fillStyle = i === 0 ? head : body[i % 2]!;
      ctx.shadowColor = ctx.fillStyle;
      ctx.globalAlpha = i === 0 ? 1 : 1 - t * 0.45;
      const pad = i === 0 ? 1.5 : 2.5;
      ctx.beginPath();
      ctx.roundRect(s.x * cell + pad, s.y * cell + pad, cell - pad * 2, cell - pad * 2, 5);
      ctx.fill();
    });
    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
  }, []);

  const reset = useCallback(() => {
    const snake = initialSnake();
    game.current = { snake, food: randomFood(snake), dir: 'right', queue: [], score: 0 };
    setScore(0);
    setNewBest(false);
    setState('ready');
    draw();
  }, [draw]);

  const turn = useCallback((d: Dir) => {
    const g = game.current;
    const last = g.queue.at(-1) ?? g.dir;
    if (d !== last && d !== OPPOSITE[last] && g.queue.length < 3) g.queue.push(d);
    setState((s) => (s === 'ready' ? 'running' : s));
  }, []);

  // Game loop
  useEffect(() => {
    if (state !== 'running') return;
    const id = setInterval(() => {
      const g = game.current;
      g.dir = g.queue.shift() ?? g.dir;
      const head = g.snake[0]!;
      const next = { x: head.x + VEC[g.dir].x, y: head.y + VEC[g.dir].y };
      const hitWall = next.x < 0 || next.y < 0 || next.x >= SIZE || next.y >= SIZE;
      const hitSelf = g.snake.slice(0, -1).some((s) => s.x === next.x && s.y === next.y);
      if (hitWall || hitSelf) {
        setState('over');
        setNewBest(submit(g.score));
        return;
      }
      g.snake.unshift(next);
      if (next.x === g.food.x && next.y === g.food.y) {
        g.score += 10;
        setScore(g.score);
        g.food = randomFood(g.snake);
      } else {
        g.snake.pop();
      }
      draw();
    }, SPEED[difficulty]);
    return () => clearInterval(id);
  }, [state, difficulty, draw, submit]);

  // Keyboard
  useEffect(() => {
    const map: Record<string, Dir> = {
      ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right',
      w: 'up', s: 'down', a: 'left', d: 'right', W: 'up', S: 'down', A: 'left', D: 'right',
    };
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (target.closest('input, textarea, select')) return;
      if (map[e.key]) {
        e.preventDefault();
        if (state !== 'over') turn(map[e.key]!);
      } else if (e.key === ' ' || e.key === 'p' || e.key === 'P') {
        e.preventDefault();
        setState((s) => (s === 'running' ? 'paused' : s === 'paused' ? 'running' : s));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [turn, state]);

  // Touch swipe
  useEffect(() => {
    const c = canvas.current;
    if (!c) return;
    let sx = 0, sy = 0;
    const start = (e: TouchEvent) => {
      sx = e.touches[0]!.clientX;
      sy = e.touches[0]!.clientY;
    };
    const end = (e: TouchEvent) => {
      const dx = e.changedTouches[0]!.clientX - sx;
      const dy = e.changedTouches[0]!.clientY - sy;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) return;
      turn(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up');
    };
    c.addEventListener('touchstart', start, { passive: true });
    c.addEventListener('touchend', end, { passive: true });
    return () => {
      c.removeEventListener('touchstart', start);
      c.removeEventListener('touchend', end);
    };
  }, [turn]);

  useEffect(() => {
    draw();
  }, [draw]);

  const pad = (d: Dir, Icon: typeof ArrowUp, label: string) => (
    <button
      type="button"
      onClick={() => state !== 'over' && turn(d)}
      aria-label={label}
      className="glass grid h-14 w-14 place-items-center rounded-xl active:scale-95"
    >
      <Icon size={22} />
    </button>
  );

  return (
    <GameShell
      title="Snake"
      instructions="Eat the energy orbs and avoid walls and your own tail. Arrow keys / WASD to steer, Space to pause, swipe or use the pad on touch screens."
      onRestart={reset}
      controls={
        <DifficultyPicker
          value={difficulty}
          onChange={(d) => {
            setDifficulty(d);
            reset();
          }}
        />
      }
      stats={
        <>
          <Stat label="Score" value={score} accent />
          <Stat label="Best" value={best ?? 0} />
        </>
      }
    >
      <div className="mx-auto flex max-w-md flex-col items-center gap-5">
        <div className="relative w-full">
          <canvas
            ref={canvas}
            width={600}
            height={600}
            className="aspect-square w-full touch-none rounded-2xl border border-line-strong bg-bg/60"
            role="img"
            aria-label={`Snake board. Score ${score}.`}
          />
          {state !== 'running' && (
            <div className="absolute inset-0 grid place-items-center rounded-2xl bg-bg/60 backdrop-blur-sm">
              <div className="text-center" role="status" aria-live="polite">
                {state === 'over' && (
                  <p className="mb-3 font-display text-2xl">
                    Game over · {score}
                    {newBest && <span className="block text-sm text-success">New high score! 🏆</span>}
                  </p>
                )}
                {state === 'paused' && <p className="mb-3 font-display text-2xl">Paused</p>}
                <Button
                  onClick={() => {
                    if (state === 'over') reset();
                    setState('running');
                  }}
                >
                  <Play size={16} /> {state === 'paused' ? 'Resume' : state === 'over' ? 'Play again' : 'Start'}
                </Button>
              </div>
            </div>
          )}
        </div>
        <div className="grid grid-cols-3 gap-2 sm:hidden" aria-label="Direction pad">
          <span />
          {pad('up', ArrowUp, 'Up')}
          <span />
          {pad('left', ArrowLeft, 'Left')}
          <button
            type="button"
            onClick={() => setState((s) => (s === 'running' ? 'paused' : 'running'))}
            aria-label="Pause or resume"
            className="glass grid h-14 w-14 place-items-center rounded-xl"
          >
            <Pause size={20} />
          </button>
          {pad('right', ArrowRight, 'Right')}
          <span />
          {pad('down', ArrowDown, 'Down')}
          <span />
        </div>
      </div>
    </GameShell>
  );
}
