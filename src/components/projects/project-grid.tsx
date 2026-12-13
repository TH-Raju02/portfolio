'use client';

import Image from 'next/image';
import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, FolderGit2, Star } from 'lucide-react';
import { useMemo, useRef, useState, type PointerEvent } from 'react';
import { GithubIcon } from '@/components/ui/brand-icons';
import { Badge, EmptyState } from '@/components/ui/primitives';
import { cn } from '@/lib/utils';
import type { ProjectItem } from '@/modules/projects/project.schema';

function TiltCard({ project }: { project: ProjectItem }) {
  const ref = useRef<HTMLDivElement>(null);

  function onMove(e: PointerEvent<HTMLDivElement>) {
    const el = ref.current;
    if (!el || e.pointerType !== 'mouse') return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty('--rx', `${-py * 7}deg`);
    el.style.setProperty('--ry', `${px * 9}deg`);
    el.style.setProperty('--mx', `${(px + 0.5) * 100}%`);
    el.style.setProperty('--my', `${(py + 0.5) * 100}%`);
  }
  function onLeave() {
    ref.current?.style.setProperty('--rx', '0deg');
    ref.current?.style.setProperty('--ry', '0deg');
  }

  return (
    <div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className="group glass gradient-border relative flex h-full flex-col overflow-hidden rounded-2xl shadow-card transition-transform duration-300 ease-out [transform:perspective(900px)_rotateX(var(--rx,0))_rotateY(var(--ry,0))] motion-reduce:transform-none"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-10 opacity-0 transition-opacity duration-300 group-hover:opacity-100 bg-[radial-gradient(400px_circle_at_var(--mx,50%)_var(--my,50%),color-mix(in_oklab,var(--accent)_16%,transparent),transparent_60%)]"
      />
      <div className="relative aspect-[16/10] overflow-hidden bg-elevated">
        {project.thumbnail?.url ? (
          <Image
            src={project.thumbnail.url}
            alt={`${project.name} preview`}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
            className="object-cover transition-transform duration-700 group-hover:scale-105"
          />
        ) : (
          <div className="grid-bg absolute inset-0 grid place-items-center">
            <FolderGit2 size={42} className="text-subtle" aria-hidden />
          </div>
        )}
        <div className="absolute top-3 left-3 flex gap-2">
          <Badge className="bg-bg/70 backdrop-blur">{project.category}</Badge>
          {project.featured && (
            <Badge tone="warning" className="bg-bg/70 backdrop-blur">
              <Star size={11} aria-hidden /> Featured
            </Badge>
          )}
        </div>
      </div>
      <div className="flex flex-1 flex-col p-6">
        <h3 className="font-display text-lg font-semibold">
          <Link href={`/projects/${project.slug}`} className="after:absolute after:inset-0 after:z-20">
            {project.name}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted">{project.summary}</p>
        {project.technologies.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Technologies">
            {project.technologies.slice(0, 6).map((t) => (
              <li key={t}>
                <Badge tone="muted" className="font-mono text-[11px]">
                  {t}
                </Badge>
              </li>
            ))}
          </ul>
        )}
        <div className="relative z-30 mt-auto flex items-center gap-4 pt-5 text-sm">
          <Link href={`/projects/${project.slug}`} className="inline-flex items-center gap-1 text-accent hover:underline">
            Case study <ArrowUpRight size={15} aria-hidden />
          </Link>
          {project.liveUrl && (
            <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="text-muted hover:text-fg">
              Live
            </a>
          )}
          {project.githubUrl && (
            <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" aria-label={`${project.name} source code on GitHub`} className="text-muted hover:text-fg">
              <GithubIcon size={16} />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

export function ProjectGrid({ items, limit }: { items: ProjectItem[]; limit?: number }) {
  const categories = useMemo(() => ['All', ...Array.from(new Set(items.map((p) => p.category)))], [items]);
  const [active, setActive] = useState('All');
  const filtered = (active === 'All' ? items : items.filter((p) => p.category === active))
    .slice()
    .sort((a, b) => Number(b.featured) - Number(a.featured) || a.order - b.order)
    .slice(0, limit ?? Infinity);

  if (!items.length) return <EmptyState title="Projects are on the way" description="New case studies will appear here soon." />;

  return (
    <div>
      {categories.length > 2 && (
        <div role="tablist" aria-label="Filter projects by category" className="mb-8 flex flex-wrap gap-2">
          {categories.map((c) => (
            <button
              key={c}
              role="tab"
              type="button"
              aria-selected={active === c}
              onClick={() => setActive(c)}
              className={cn(
                'relative rounded-xl px-4 py-2 text-sm transition-colors',
                active === c ? 'text-fg' : 'text-muted hover:text-fg',
              )}
            >
              {active === c && (
                <motion.span layoutId="project-filter" className="absolute inset-0 -z-10 rounded-xl bg-surface-strong ring-1 ring-line-strong" />
              )}
              {c}
            </button>
          ))}
        </div>
      )}
      <motion.ul layout className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {filtered.map((p) => (
            <motion.li
              key={p._id}
              layout
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            >
              <TiltCard project={p} />
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>
    </div>
  );
}
