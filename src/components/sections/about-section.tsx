import { Compass, Languages, Lightbulb, Target, Zap } from 'lucide-react';
import { Container, GlassCard, SectionHeading } from '@/components/ui/primitives';
import { Reveal } from '@/components/animations/reveal';
import type { Profile } from '@/modules/profile/profile.schema';

export function AboutSection({ profile, title, index, asPage }: { profile: Profile; title: string; index?: number; asPage?: boolean }) {
  const paragraphs = profile.bio.split(/\n{2,}/).filter(Boolean);
  const cards = [
    { icon: Compass, title: 'Career philosophy', body: profile.philosophy },
    { icon: Target, title: 'Career objectives', body: profile.objectives },
  ].filter((c) => c.body);

  return (
    <section id="about" aria-labelledby="about-title" className="py-24">
      <Container>
        <SectionHeading
          as={asPage ? 'h1' : 'h2'}
          index={index}
          eyebrow={title}
          title={
            <span id="about-title">
              The person behind the <span className="text-gradient">code</span>
            </span>
          }
        />
        <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
          <Reveal>
            <GlassCard className="h-full p-7 sm:p-9">
              <div className="space-y-5 text-base leading-relaxed text-pretty text-muted sm:text-lg">
                {paragraphs.length ? paragraphs.map((p, i) => <p key={i}>{p}</p>) : <p>{profile.intro}</p>}
              </div>
              {profile.yearsOfExperience && (
                <dl className="mt-8 grid grid-cols-2 gap-4 border-t border-line pt-6 sm:grid-cols-3">
                  <div>
                    <dt className="text-xs text-subtle">Experience</dt>
                    <dd className="font-display text-2xl font-semibold text-gradient">{profile.yearsOfExperience}</dd>
                  </div>
                  {profile.location && (
                    <div>
                      <dt className="text-xs text-subtle">Based in</dt>
                      <dd className="font-display text-lg font-medium">{profile.location}</dd>
                    </div>
                  )}
                </dl>
              )}
            </GlassCard>
          </Reveal>

          <div className="grid gap-5">
            {cards.map((c, i) => (
              <Reveal key={c.title} delay={i * 0.08}>
                <GlassCard className="p-6">
                  <c.icon className="mb-3 text-cyan" size={22} aria-hidden />
                  <h3 className="font-display text-lg font-semibold">{c.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{c.body}</p>
                </GlassCard>
              </Reveal>
            ))}
          </div>
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {profile.strengths.length > 0 && (
            <Reveal>
              <GlassCard className="h-full p-6">
                <h3 className="mb-4 flex items-center gap-2 font-display font-semibold">
                  <Zap size={18} className="text-accent" aria-hidden /> Strengths
                </h3>
                <ul className="space-y-2 text-sm text-muted">
                  {profile.strengths.map((s) => (
                    <li key={s} className="flex gap-2">
                      <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-cyan" aria-hidden />
                      {s}
                    </li>
                  ))}
                </ul>
              </GlassCard>
            </Reveal>
          )}
          {profile.interests.length > 0 && (
            <Reveal delay={0.08}>
              <GlassCard className="h-full p-6">
                <h3 className="mb-4 flex items-center gap-2 font-display font-semibold">
                  <Lightbulb size={18} className="text-accent-2" aria-hidden /> Professional interests
                </h3>
                <ul className="flex flex-wrap gap-2">
                  {profile.interests.map((s) => (
                    <li key={s} className="rounded-lg border border-line px-2.5 py-1 text-xs text-muted">
                      {s}
                    </li>
                  ))}
                </ul>
              </GlassCard>
            </Reveal>
          )}
          {profile.languages.length > 0 && (
            <Reveal delay={0.16}>
              <GlassCard className="h-full p-6">
                <h3 className="mb-4 flex items-center gap-2 font-display font-semibold">
                  <Languages size={18} className="text-magenta" aria-hidden /> Languages
                </h3>
                <ul className="space-y-2 text-sm">
                  {profile.languages.map((l) => (
                    <li key={l.name}>
                      <span className="font-medium">{l.name}</span>
                      {l.level && <span className="block text-xs text-muted">{l.level}</span>}
                    </li>
                  ))}
                </ul>
              </GlassCard>
            </Reveal>
          )}
        </div>
      </Container>
    </section>
  );
}
