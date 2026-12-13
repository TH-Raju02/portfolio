import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { notFound } from 'next/navigation';
import { Container, GlassCard, SectionHeading } from '@/components/ui/primitives';
import { GAMES } from '@/components/games/registry';
import { pageMetadata } from '@/lib/seo';
import { isSectionEnabled } from '@/modules/content/content.service';

export const metadata = pageMetadata('Game Center', 'Five quick browser games — Tic Tac Toe, Memory Match, Snake, Reaction Speed and Number Guess.', '/games');

export default async function GamesPage() {
  if (!(await isSectionEnabled('games'))) notFound();
  return (
    <div className="pt-32 pb-16">
      <Container>
        <SectionHeading
          as="h1"
          eyebrow="Game Center"
          title={
            <>
              Play <span className="text-gradient">mode</span> engaged
            </>
          }
          description="Lightweight games with keyboard and touch support. High scores stay on your device — no account needed."
        />
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {GAMES.map((g) => (
            <li key={g.slug}>
              <GlassCard className="group relative h-full p-6 transition-transform duration-500 hover:-translate-y-1">
                <span className="mb-5 grid h-14 w-14 place-items-center rounded-2xl bg-[linear-gradient(135deg,var(--cyan),var(--accent),var(--accent-2))] text-white shadow-[0_10px_30px_-10px_var(--accent)] transition-transform duration-500 group-hover:scale-110 group-hover:rotate-6">
                  <g.icon size={26} aria-hidden />
                </span>
                <h2 className="font-display text-xl font-semibold">
                  <Link href={`/games/${g.slug}`} className="after:absolute after:inset-0">
                    {g.title}
                  </Link>
                </h2>
                <p className="mt-2 text-sm text-muted">{g.blurb}</p>
                <ArrowUpRight className="absolute top-6 right-6 text-subtle transition group-hover:text-fg" size={20} aria-hidden />
              </GlassCard>
            </li>
          ))}
        </ul>
      </Container>
    </div>
  );
}
