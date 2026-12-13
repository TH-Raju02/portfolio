import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { Container } from '@/components/ui/primitives';
import { GAMES, type GameSlug } from '@/components/games/registry';
import { GameLoader } from '@/components/games/game-loader';
import { pageMetadata } from '@/lib/seo';
import { isSectionEnabled } from '@/modules/content/content.service';

const find = (slug: string) => GAMES.find((g) => g.slug === slug);

export function generateStaticParams() {
  return GAMES.map((g) => ({ game: g.slug }));
}

export async function generateMetadata(props: PageProps<'/games/[game]'>) {
  const g = find((await props.params).game);
  return g ? pageMetadata(g.title, g.blurb, `/games/${g.slug}`) : { title: 'Game not found' };
}

export default async function GamePage(props: PageProps<'/games/[game]'>) {
  const g = find((await props.params).game);
  if (!g || !(await isSectionEnabled('games'))) notFound();
  return (
    <div className="pt-28 pb-16">
      <Container className="max-w-4xl">
        <Link href="/games" className="mb-6 inline-flex items-center gap-1.5 text-sm text-muted hover:text-fg">
          <ArrowLeft size={15} aria-hidden /> Game Center
        </Link>
        <GameLoader slug={g.slug as GameSlug} />
      </Container>
    </div>
  );
}
