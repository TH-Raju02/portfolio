import { ArrowRight, Download, FileText, Gamepad2 } from 'lucide-react';
import { LinkButton } from '@/components/ui/button';
import { Container, GlassCard } from '@/components/ui/primitives';
import { Reveal } from '@/components/animations/reveal';

export function ResumeCta({ title, hasResume }: { title: string; hasResume: boolean }) {
  if (!hasResume) return null;
  return (
    <section aria-label={title} className="py-16">
      <Container>
        <Reveal>
          <GlassCard glow className="flex flex-col items-start justify-between gap-6 p-8 sm:flex-row sm:items-center sm:p-10">
            <div className="flex items-start gap-4">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-accent/10 text-accent">
                <FileText size={24} aria-hidden />
              </span>
              <div>
                <h2 className="font-display text-2xl font-semibold">Prefer the one-page version?</h2>
                <p className="mt-1 text-muted">Preview or download my latest resume as a PDF.</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-3">
              <LinkButton href="/resume" variant="secondary">
                View resume <ArrowRight size={16} />
              </LinkButton>
              <LinkButton href="/api/resume?download=1" download>
                <Download size={16} /> Download PDF
              </LinkButton>
            </div>
          </GlassCard>
        </Reveal>
      </Container>
    </section>
  );
}

export function GamesTeaser({ title }: { title: string }) {
  return (
    <section aria-label={title} className="py-16">
      <Container>
        <Reveal>
          <div className="gradient-border relative overflow-hidden rounded-3xl p-8 sm:p-12">
            <div aria-hidden className="grid-bg absolute inset-0 opacity-70" />
            <div className="relative flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
              <div>
                <p className="mb-2 font-mono text-xs tracking-[0.25em] text-cyan uppercase">{'// '}{title}</p>
                <h2 className="font-display text-3xl font-semibold">Take a break. Play a quick game.</h2>
                <p className="mt-2 max-w-xl text-muted">
                  Tic Tac Toe, Memory Match, Snake, Reaction Test and Number Guess — scores saved locally, no account needed.
                </p>
              </div>
              <LinkButton href="/games" size="lg">
                <Gamepad2 size={18} /> Enter Game Center
              </LinkButton>
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
