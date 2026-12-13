'use client';

import { ArrowDown, ArrowUp, Check } from 'lucide-react';
import { useRef, useState, type FormEvent } from 'react';
import { DifficultyPicker, GameShell, Stat, type Difficulty } from './game-shell';
import { Button } from '@/components/ui/button';
import { inputClass } from '@/components/forms/field';
import { useHighScore } from '@/hooks/use-local-storage';

const CONFIG: Record<Difficulty, { max: number; tries: number }> = {
  easy: { max: 50, tries: 10 },
  medium: { max: 100, tries: 7 },
  hard: { max: 1000, tries: 10 },
};
const secretFor = (d: Difficulty) => Math.floor(Math.random() * CONFIG[d].max) + 1;

export default function NumberGuess() {
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [secret, setSecret] = useState(() => secretFor('medium'));
  const [guesses, setGuesses] = useState<number[]>([]);
  const [value, setValue] = useState('');
  const [error, setError] = useState('');
  const [newBest, setNewBest] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const { best, submit } = useHighScore('guess', difficulty, 'lower');
  const { max, tries } = CONFIG[difficulty];
  const won = guesses.at(-1) === secret;
  const lost = !won && guesses.length >= tries;
  const done = won || lost;

  function restart(d: Difficulty = difficulty) {
    setSecret(secretFor(d));
    setGuesses([]);
    setValue('');
    setError('');
    setNewBest(false);
    input.current?.focus();
  }

  function guess(e: FormEvent) {
    e.preventDefault();
    if (done) return;
    const n = Number(value);
    if (!Number.isInteger(n) || n < 1 || n > max) {
      setError(`Enter a whole number from 1 to ${max}`);
      return;
    }
    if (guesses.includes(n)) {
      setError('You already tried that number');
      return;
    }
    setError('');
    const next = [...guesses, n];
    setGuesses(next);
    setValue('');
    if (n === secret) setNewBest(submit(next.length));
  }

  const lastGuess = guesses.at(-1);
  const hint = lastGuess === undefined ? null : lastGuess < secret ? 'higher' : lastGuess > secret ? 'lower' : 'correct';

  return (
    <GameShell
      title="Number Guess"
      instructions={`I'm thinking of a number between 1 and ${max}. You have ${tries} tries — each guess tells you whether to go higher or lower.`}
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
          <Stat label="Tries left" value={tries - guesses.length} accent />
          <Stat label="Best" value={best ?? '—'} />
        </>
      }
    >
      <div className="mx-auto max-w-md">
        <div role="status" aria-live="polite" className="mb-6 min-h-16 text-center">
          {won && (
            <p className="font-display text-2xl text-success">
              <Check className="mr-1 inline" /> {secret} in {guesses.length} {guesses.length === 1 ? 'try' : 'tries'}!
              {newBest && <span className="block text-sm">New best! 🏆</span>}
            </p>
          )}
          {lost && <p className="font-display text-2xl text-danger">Out of tries — it was {secret}.</p>}
          {!done && hint === 'higher' && (
            <p className="flex items-center justify-center gap-2 font-display text-2xl text-cyan">
              <ArrowUp /> Go higher than {lastGuess}
            </p>
          )}
          {!done && hint === 'lower' && (
            <p className="flex items-center justify-center gap-2 font-display text-2xl text-accent-2">
              <ArrowDown /> Go lower than {lastGuess}
            </p>
          )}
          {hint === null && <p className="text-muted">Make your first guess.</p>}
        </div>

        <form onSubmit={guess} className="flex gap-3" noValidate>
          <label htmlFor="guess-input" className="sr-only">
            Your guess
          </label>
          <input
            id="guess-input"
            ref={input}
            type="number"
            inputMode="numeric"
            min={1}
            max={max}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            disabled={done}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? 'guess-error' : undefined}
            className={`${inputClass} text-center font-display text-xl`}
            placeholder={`1 – ${max}`}
          />
          <Button type="submit" disabled={done || !value}>
            Guess
          </Button>
        </form>
        {error && (
          <p id="guess-error" role="alert" className="mt-2 text-center text-sm text-danger">
            {error}
          </p>
        )}
        {done && (
          <div className="mt-4 text-center">
            <Button variant="secondary" onClick={() => restart()}>
              Play again
            </Button>
          </div>
        )}

        {guesses.length > 0 && (
          <ol className="mt-8 flex flex-wrap justify-center gap-2" aria-label="Previous guesses">
            {guesses.map((g) => (
              <li
                key={g}
                className={`rounded-lg border px-3 py-1 font-mono text-sm ${g === secret ? 'border-success/50 text-success' : g < secret ? 'border-cyan/40 text-cyan' : 'border-accent-2/40 text-accent-2'}`}
              >
                {g}
                {g === secret ? ' ✓' : g < secret ? ' ↑' : ' ↓'}
              </li>
            ))}
          </ol>
        )}
      </div>
    </GameShell>
  );
}
