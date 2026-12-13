'use client';

import dynamic from 'next/dynamic';
import { Skeleton } from '@/components/ui/primitives';
import type { GameSlug } from './registry';

const loading = () => <Skeleton className="h-[520px] w-full rounded-3xl" />;

/** Each game is its own lazily-loaded chunk, isolated from the main portfolio bundle. */
const GAME_COMPONENTS: Record<GameSlug, React.ComponentType> = {
  'tic-tac-toe': dynamic(() => import('./tic-tac-toe'), { ssr: false, loading }),
  memory: dynamic(() => import('./memory-game'), { ssr: false, loading }),
  snake: dynamic(() => import('./snake-game'), { ssr: false, loading }),
  reaction: dynamic(() => import('./reaction-game'), { ssr: false, loading }),
  'number-guess': dynamic(() => import('./number-guess'), { ssr: false, loading }),
};

export function GameLoader({ slug }: { slug: GameSlug }) {
  const Game = GAME_COMPONENTS[slug];
  return <Game />;
}
