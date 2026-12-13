'use client';

import { useCallback, useSyncExternalStore } from 'react';

const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = () => cb();
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener('storage', onStorage);
  };
}

function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

/** JSON value persisted in localStorage (SSR-safe, synced across tabs). Values are validated by the caller's parser. */
export function useLocalStorage<T>(key: string, fallback: T, parse: (raw: unknown) => T | null = (v) => v as T) {
  const raw = useSyncExternalStore(subscribe, () => read(key), () => null);
  let value = fallback;
  if (raw !== null) {
    try {
      value = parse(JSON.parse(raw)) ?? fallback;
    } catch {
      value = fallback;
    }
  }
  const set = useCallback(
    (next: T) => {
      try {
        localStorage.setItem(key, JSON.stringify(next));
      } catch {
        /* storage full or disabled */
      }
      emit();
    },
    [key],
  );
  return [value, set] as const;
}

const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : null);

/** Best score per game/difficulty. `better` decides whether higher or lower wins. */
export function useHighScore(game: string, variant: string, better: 'higher' | 'lower') {
  const [best, setBest] = useLocalStorage<number | null>(`fos:hs:${game}:${variant}`, null, num);
  const submit = useCallback(
    (score: number) => {
      const isBetter = best === null || (better === 'higher' ? score > best : score < best);
      if (isBetter) setBest(score);
      return isBetter;
    },
    [best, better, setBest],
  );
  return { best, submit };
}
