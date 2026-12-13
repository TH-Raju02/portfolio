'use client';

import Image from 'next/image';
import { AnimatePresence, motion } from 'motion/react';
import { Building2, ChevronDown, ExternalLink, Trophy } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/primitives';
import { cn, formatDuration, formatRange } from '@/lib/utils';
import type { ExperienceItem } from '@/modules/experience/experience.schema';

/** Interactive career timeline: one node per company, expandable roles. */
export function ExperienceTimeline({ items }: { items: ExperienceItem[] }) {
  const firstRoleKey = items[0] ? `${items[0]._id}-0` : '';
  const [open, setOpen] = useState<Set<string>>(() => new Set(firstRoleKey ? [firstRoleKey] : []));

  const toggle = (key: string) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });

  return (
    <ol className="relative space-y-10 before:absolute before:top-2 before:bottom-2 before:left-[19px] before:w-px before:bg-[linear-gradient(180deg,var(--cyan),var(--accent),var(--accent-2),transparent)] sm:before:left-[23px]">
      {items.map((exp, ci) => {
        const starts = exp.roles.map((r) => r.start).filter(Boolean).sort();
        const anyCurrent = exp.roles.some((r) => r.current);
        const ends = exp.roles.map((r) => r.end).filter(Boolean).sort();
        const tenure = formatRange(starts[0], ends.at(-1), anyCurrent);
        const duration = formatDuration(starts[0], ends.at(-1), anyCurrent);

        return (
          <motion.li
            key={exp._id}
            initial={{ opacity: 0, x: -16 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.6, delay: ci * 0.05, ease: [0.16, 1, 0.3, 1] }}
            className="relative pl-14 sm:pl-16"
          >
            <span className="absolute top-0 left-0 grid h-10 w-10 place-items-center overflow-hidden rounded-xl border border-line-strong bg-elevated shadow-glow sm:h-12 sm:w-12">
              {exp.companyLogo?.url ? (
                <Image src={exp.companyLogo.url} alt={`${exp.company} logo`} width={48} height={48} className="h-full w-full object-cover" />
              ) : (
                <Building2 size={20} className="text-cyan" aria-hidden />
              )}
            </span>

            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <h3 className="font-display text-xl font-semibold sm:text-2xl">
                {exp.website ? (
                  <a href={exp.website} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 hover:text-accent">
                    {exp.company} <ExternalLink size={14} aria-hidden />
                  </a>
                ) : (
                  exp.company
                )}
              </h3>
              <p className="font-mono text-xs text-subtle">
                {tenure}
                {duration && <span className="text-muted"> · {duration}</span>}
              </p>
            </div>
            {(exp.companyNote || exp.location) && (
              <p className="mt-1 text-sm text-muted">{[exp.companyNote, exp.location].filter(Boolean).join(' · ')}</p>
            )}

            <ul className="mt-5 space-y-3">
              {exp.roles.map((role, ri) => {
                const key = `${exp._id}-${ri}`;
                const isOpen = open.has(key);
                const hasDetails = role.summary || role.responsibilities.length || role.achievements.length || role.technologies.length;
                return (
                  <li key={key} className={cn('glass rounded-2xl transition-colors', isOpen && 'border-line-strong')}>
                    <button
                      type="button"
                      onClick={() => hasDetails && toggle(key)}
                      aria-expanded={hasDetails ? isOpen : undefined}
                      className="flex w-full items-start justify-between gap-4 p-5 text-left"
                    >
                      <span>
                        <span className="flex flex-wrap items-center gap-2">
                          <span className="font-display text-base font-semibold sm:text-lg">{role.title}</span>
                          {role.current && <Badge tone="success">Current</Badge>}
                          {role.employmentType && <Badge tone="muted">{role.employmentType}</Badge>}
                        </span>
                        <span className="mt-1 block font-mono text-xs text-subtle">
                          {formatRange(role.start, role.end, role.current)}
                          <span className="text-muted"> · {formatDuration(role.start, role.end, role.current)}</span>
                        </span>
                      </span>
                      {hasDetails ? (
                        <ChevronDown size={18} className={cn('mt-1 shrink-0 text-muted transition-transform', isOpen && 'rotate-180')} aria-hidden />
                      ) : null}
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                          className="overflow-hidden"
                        >
                          <div className="space-y-4 px-5 pb-5 text-sm leading-relaxed text-muted">
                            {role.summary && <p>{role.summary}</p>}
                            {role.responsibilities.length > 0 && (
                              <ul className="space-y-2">
                                {role.responsibilities.map((r) => (
                                  <li key={r} className="flex gap-2.5">
                                    <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-cyan" aria-hidden />
                                    {r}
                                  </li>
                                ))}
                              </ul>
                            )}
                            {role.achievements.length > 0 && (
                              <ul className="space-y-2">
                                {role.achievements.map((a) => (
                                  <li key={a} className="flex gap-2.5 text-fg/90">
                                    <Trophy size={14} className="mt-1 shrink-0 text-warning" aria-hidden />
                                    {a}
                                  </li>
                                ))}
                              </ul>
                            )}
                            {role.technologies.length > 0 && (
                              <ul className="flex flex-wrap gap-1.5 pt-1" aria-label="Technologies">
                                {role.technologies.map((t) => (
                                  <li key={t}>
                                    <Badge tone="accent" className="font-mono text-[11px]">
                                      {t}
                                    </Badge>
                                  </li>
                                ))}
                              </ul>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </li>
                );
              })}
            </ul>
          </motion.li>
        );
      })}
    </ol>
  );
}
