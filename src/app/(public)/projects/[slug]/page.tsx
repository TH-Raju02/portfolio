import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ExternalLink, Lightbulb, Puzzle, Target, User } from 'lucide-react';
import { LinkButton } from '@/components/ui/button';
import { Badge, Container, GlassCard } from '@/components/ui/primitives';
import { GithubIcon } from '@/components/ui/brand-icons';
import { pageMetadata } from '@/lib/seo';
import { getProjectBySlug, isSectionEnabled } from '@/modules/content/content.service';

export async function generateMetadata(props: PageProps<'/projects/[slug]'>) {
  const { slug } = await props.params;
  const project = await getProjectBySlug(slug);
  if (!project) return { title: 'Project not found' };
  const meta = pageMetadata(project.name, project.summary, `/projects/${project.slug}`);
  return project.thumbnail?.url ? { ...meta, openGraph: { ...meta.openGraph, images: [project.thumbnail.url] } } : meta;
}

export default async function ProjectPage(props: PageProps<'/projects/[slug]'>) {
  const { slug } = await props.params;
  if (!/^[a-z0-9-]{1,80}$/.test(slug) || !(await isSectionEnabled('projects'))) notFound();
  const project = await getProjectBySlug(slug);
  if (!project) notFound();

  const blocks = [
    { icon: Puzzle, title: 'The challenge', body: project.challenges, color: 'text-warning' },
    { icon: Lightbulb, title: 'The solution', body: project.solutions, color: 'text-cyan' },
    { icon: Target, title: 'The results', body: project.results, color: 'text-success' },
  ].filter((b) => b.body);

  return (
    <article className="pt-32 pb-16">
      <Container className="max-w-5xl">
        <Link href="/projects" className="mb-8 inline-flex items-center gap-1.5 text-sm text-muted hover:text-fg">
          <ArrowLeft size={15} aria-hidden /> All projects
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="accent">{project.category}</Badge>
          {project.year && <Badge tone="muted">{project.year}</Badge>}
        </div>
        <h1 className="mt-4 text-4xl font-bold text-balance sm:text-5xl">{project.name}</h1>
        <p className="mt-4 max-w-3xl text-lg text-pretty text-muted">{project.summary}</p>

        <div className="mt-6 flex flex-wrap gap-3">
          {project.liveUrl && (
            <LinkButton href={project.liveUrl}>
              Visit live site <ExternalLink size={16} />
            </LinkButton>
          )}
          {project.githubUrl && (
            <LinkButton href={project.githubUrl} variant="secondary">
              <GithubIcon size={16} /> Source code
            </LinkButton>
          )}
        </div>

        {project.thumbnail?.url && (
          <div className="gradient-border relative mt-10 aspect-[16/9] overflow-hidden rounded-3xl">
            <Image src={project.thumbnail.url} alt={`${project.name} preview`} fill priority sizes="(max-width: 1024px) 100vw, 1000px" className="object-cover" />
          </div>
        )}

        <div className="mt-12 grid gap-8 lg:grid-cols-[1fr_280px]">
          <div className="space-y-6">
            {project.description && (
              <div className="space-y-4 text-base leading-relaxed text-pretty text-muted">
                {project.description.split(/\n{2,}/).map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            )}
            {blocks.map((b) => (
              <GlassCard key={b.title} className="p-6">
                <h2 className="mb-2 flex items-center gap-2 font-display text-lg font-semibold">
                  <b.icon size={18} className={b.color} aria-hidden /> {b.title}
                </h2>
                <p className="text-sm leading-relaxed whitespace-pre-line text-muted">{b.body}</p>
              </GlassCard>
            ))}
          </div>
          <aside className="space-y-5">
            {project.role && (
              <GlassCard className="p-5">
                <p className="mb-1 flex items-center gap-1.5 text-xs text-subtle">
                  <User size={13} aria-hidden /> My role
                </p>
                <p className="text-sm font-medium">{project.role}</p>
              </GlassCard>
            )}
            {project.technologies.length > 0 && (
              <GlassCard className="p-5">
                <p className="mb-3 text-xs text-subtle">Technologies</p>
                <ul className="flex flex-wrap gap-1.5">
                  {project.technologies.map((t) => (
                    <li key={t}>
                      <Badge tone="accent" className="font-mono text-[11px]">
                        {t}
                      </Badge>
                    </li>
                  ))}
                </ul>
              </GlassCard>
            )}
          </aside>
        </div>

        {project.screenshots.length > 0 && (
          <section aria-label="Screenshots" className="mt-14">
            <h2 className="mb-6 font-display text-2xl font-semibold">Screenshots</h2>
            <ul className="grid gap-5 sm:grid-cols-2">
              {project.screenshots.map((s, i) => (
                <li key={`${s.url}-${i}`} className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-line">
                  <a href={s.url} target="_blank" rel="noopener noreferrer" aria-label={`Open screenshot ${i + 1} full size`}>
                    <Image src={s.url} alt={`${project.name} screenshot ${i + 1}`} fill sizes="(max-width: 640px) 100vw, 50vw" className="object-cover transition-transform duration-500 hover:scale-105" />
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}
      </Container>
    </article>
  );
}
