import { BookOpen, GraduationCap, Medal } from 'lucide-react';
import { Badge, GlassCard } from '@/components/ui/primitives';
import { Reveal } from '@/components/animations/reveal';
import type { EducationItem } from '@/modules/education/education.schema';

export function EducationList({ items }: { items: EducationItem[] }) {
  return (
    <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
      {items.map((e, i) => {
        const years = e.inProgress
          ? `${e.startYear ? `${e.startYear} – ` : ''}${e.expectedGraduation ? `Expected ${e.expectedGraduation}` : 'Present'}`
          : [e.startYear, e.endYear].filter(Boolean).join(' – ');
        return (
          <Reveal key={e._id} delay={i * 0.06} as="article">
            <GlassCard className="flex h-full flex-col p-6">
              <div className="mb-4 flex items-start justify-between gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-accent/10 text-accent">
                  <GraduationCap size={22} aria-hidden />
                </span>
                {e.inProgress ? <Badge tone="accent">In progress</Badge> : years ? <Badge tone="muted">{years}</Badge> : null}
              </div>
              <h3 className="font-display text-lg leading-snug font-semibold">{e.degree}</h3>
              {e.department && <p className="mt-1 text-sm text-fg/80">{e.department}</p>}
              <p className="mt-2 text-sm text-muted">
                {e.institution}
                {e.location && ` · ${e.location}`}
              </p>
              {e.inProgress && years && <p className="mt-1 font-mono text-xs text-subtle">{years}</p>}
              {e.result && (
                <p className="mt-4 inline-flex items-center gap-2 text-sm">
                  <Medal size={16} className="text-warning" aria-hidden />
                  <span className="font-medium">{e.result}</span>
                </p>
              )}
              {e.achievements.length > 0 && (
                <ul className="mt-4 space-y-1.5 text-sm text-muted">
                  {e.achievements.map((a) => (
                    <li key={a} className="flex gap-2">
                      <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-cyan" aria-hidden /> {a}
                    </li>
                  ))}
                </ul>
              )}
              {e.coursework.length > 0 && (
                <div className="mt-auto pt-5">
                  <p className="mb-2 flex items-center gap-1.5 text-xs text-subtle">
                    <BookOpen size={13} aria-hidden /> Relevant coursework
                  </p>
                  <ul className="flex flex-wrap gap-1.5">
                    {e.coursework.map((c) => (
                      <li key={c}>
                        <Badge tone="muted">{c}</Badge>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </GlassCard>
          </Reveal>
        );
      })}
    </div>
  );
}
