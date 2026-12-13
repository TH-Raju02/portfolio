import Image from 'next/image';
import { Award, BadgeCheck, ExternalLink, Trophy } from 'lucide-react';
import { Badge, GlassCard } from '@/components/ui/primitives';
import { Reveal } from '@/components/animations/reveal';
import { formatMonth } from '@/lib/utils';
import type { CertificationItem } from '@/modules/certifications/certification.schema';
import type { AchievementItem } from '@/modules/achievements/achievement.schema';

export function CertificationGrid({ items }: { items: CertificationItem[] }) {
  return (
    <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((c, i) => (
        <Reveal key={c._id} as="li" delay={(i % 3) * 0.06}>
          <GlassCard className="group flex h-full flex-col overflow-hidden">
            <div className="relative aspect-[4/3] overflow-hidden bg-elevated">
              {c.image?.url ? (
                <Image
                  src={c.image.url}
                  alt={`${c.name} certificate`}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
              ) : (
                <div className="grid h-full place-items-center">
                  <Award size={40} className="text-subtle" aria-hidden />
                </div>
              )}
            </div>
            <div className="flex flex-1 flex-col p-5">
              <h3 className="flex items-start gap-2 font-display font-semibold">
                <BadgeCheck size={18} className="mt-0.5 shrink-0 text-cyan" aria-hidden /> {c.name}
              </h3>
              <p className="mt-1 pl-6 text-sm text-muted">{c.issuer}</p>
              <div className="mt-3 flex flex-wrap gap-2 pl-6">
                {c.issueDate && <Badge tone="muted">Issued {formatMonth(c.issueDate)}</Badge>}
                {c.credentialId && <Badge tone="muted" className="font-mono">ID {c.credentialId}</Badge>}
              </div>
              {c.description && <p className="mt-3 pl-6 text-sm text-muted">{c.description}</p>}
              {c.verifyUrl && (
                <a
                  href={c.verifyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-auto inline-flex items-center gap-1.5 pt-4 pl-6 text-sm text-accent hover:underline"
                >
                  Verify credential <ExternalLink size={13} aria-hidden />
                </a>
              )}
            </div>
          </GlassCard>
        </Reveal>
      ))}
    </ul>
  );
}

export function AchievementList({ items }: { items: AchievementItem[] }) {
  return (
    <ul className="grid gap-5 md:grid-cols-2">
      {items.map((a, i) => (
        <Reveal key={a._id} as="li" delay={(i % 2) * 0.06}>
          <GlassCard className="flex h-full gap-5 p-5">
            {a.image?.url ? (
              <div className="relative h-24 w-32 shrink-0 overflow-hidden rounded-xl bg-elevated">
                <Image src={a.image.url} alt="" fill sizes="128px" className="object-cover" />
              </div>
            ) : (
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-warning/10 text-warning">
                <Trophy size={22} aria-hidden />
              </span>
            )}
            <div>
              <h3 className="font-display font-semibold">{a.title}</h3>
              <p className="mt-1 text-sm text-muted">{[a.issuer, a.date].filter(Boolean).join(' · ')}</p>
              {a.description && <p className="mt-2 text-sm text-muted">{a.description}</p>}
              {a.url && (
                <a href={a.url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-1 text-sm text-accent hover:underline">
                  Details <ExternalLink size={13} aria-hidden />
                </a>
              )}
            </div>
          </GlassCard>
        </Reveal>
      ))}
    </ul>
  );
}
