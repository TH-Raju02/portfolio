import { Brain, Grid3x3, Hash, Timer, Worm, type LucideIcon } from 'lucide-react';

export const GAMES = [
  { slug: 'tic-tac-toe', title: 'Tic Tac Toe', blurb: 'Outsmart a minimax AI or challenge a friend.', icon: Grid3x3 },
  { slug: 'memory', title: 'Memory Match', blurb: 'Flip cards and find every pair in the fewest moves.', icon: Brain },
  { slug: 'snake', title: 'Snake', blurb: 'Classic arcade action with neon trails and three speeds.', icon: Worm },
  { slug: 'reaction', title: 'Reaction Speed', blurb: 'How fast are your reflexes? Measured in milliseconds.', icon: Timer },
  { slug: 'number-guess', title: 'Number Guess', blurb: 'Higher or lower? Find the secret number in time.', icon: Hash },
] as const satisfies ReadonlyArray<{ slug: string; title: string; blurb: string; icon: LucideIcon }>;

export type GameSlug = (typeof GAMES)[number]['slug'];
