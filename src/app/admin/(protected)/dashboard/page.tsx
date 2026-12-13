import Link from 'next/link';
import { AlertTriangle, ArrowRight, Briefcase, Code2, Eye, FolderKanban, Mail, Plus, Settings, User } from 'lucide-react';
import { PageHeader } from '@/components/admin/admin-shell';
import { ViewsChart } from '@/components/admin/views-chart';
import { GlassCard } from '@/components/ui/primitives';
import { requireAdminPage } from '@/lib/auth/session';
import { formatDateTime } from '@/lib/utils';
import { listActivity } from '@/modules/activity/activity.service';
import { analyticsSummary } from '@/modules/analytics/analytics.service';
import { contactRepository } from '@/modules/contact/contact.repository';
import { experienceRepository } from '@/modules/experience/experience.repository';
import { projectRepository } from '@/modules/projects/project.repository';
import { skillRepository } from '@/modules/skills/skill.repository';
import { educationRepository } from '@/modules/education/education.repository';
import { certificationRepository } from '@/modules/certifications/certification.repository';
import { achievementRepository } from '@/modules/achievements/achievement.repository';
import { serviceRepository } from '@/modules/services/service.repository';

export const metadata = { title: 'Dashboard' };

const SAMPLE_SOURCES = [
  { label: 'Projects', href: '/admin/projects', repo: projectRepository },
  { label: 'Experience', href: '/admin/experience', repo: experienceRepository },
  { label: 'Education', href: '/admin/education', repo: educationRepository },
  { label: 'Skills', href: '/admin/skills', repo: skillRepository },
  { label: 'Certifications', href: '/admin/certifications', repo: certificationRepository },
  { label: 'Achievements', href: '/admin/achievements', repo: achievementRepository },
  { label: 'Services', href: '/admin/services', repo: serviceRepository },
];

export default async function DashboardPage() {
  await requireAdminPage();
  const [projects, experience, skills, messages, views, activity, samples] = await Promise.all([
    projectRepository.count({ includeDrafts: true }),
    experienceRepository.count({ includeDrafts: true }),
    skillRepository.count({ includeDrafts: true }),
    contactRepository.counts(),
    analyticsSummary(30),
    listActivity({ limit: 8 }),
    Promise.all(SAMPLE_SOURCES.map(async (s) => ({ ...s, count: await s.repo.countSamples() }))),
  ]);
  const pendingSamples = samples.filter((s) => s.count > 0);

  const tiles = [
    { label: 'Projects', value: projects, icon: FolderKanban, href: '/admin/projects' },
    { label: 'Experience entries', value: experience, icon: Briefcase, href: '/admin/experience' },
    { label: 'Skills', value: skills, icon: Code2, href: '/admin/skills' },
    { label: 'Messages', value: messages.total, sub: messages.unread ? `${messages.unread} unread` : 'All read', icon: Mail, href: '/admin/messages' },
    { label: 'Page views (30 days)', value: views.total, icon: Eye, href: '#views' },
  ];

  return (
    <>
      <PageHeader title="Dashboard" description="An overview of your portfolio content, visitors and recent activity." />

      {pendingSamples.length > 0 && (
        <div role="note" className="mb-6 flex gap-3 rounded-2xl border border-warning/30 bg-warning/10 p-4 text-sm">
          <AlertTriangle size={18} className="mt-0.5 shrink-0 text-warning" aria-hidden />
          <div>
            <p className="font-medium text-fg">Sample content is still published</p>
            <p className="mt-1 text-muted">
              Replace or delete the items marked <strong>Sample</strong>:{' '}
              {pendingSamples.map((s, i) => (
                <span key={s.href}>
                  <Link href={s.href} className="text-accent hover:underline">
                    {s.label} ({s.count})
                  </Link>
                  {i < pendingSamples.length - 1 ? ', ' : ''}
                </span>
              ))}
              . The profile philosophy and objectives texts are drafts written from your resume — review them in{' '}
              <Link href="/admin/profile" className="text-accent hover:underline">
                Profile
              </Link>
              .
            </p>
          </div>
        </div>
      )}

      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {tiles.map((t) => (
          <li key={t.label}>
            <Link href={t.href} className="block">
              <GlassCard border={false} className="p-5 transition hover:border-line-strong">
                <t.icon size={18} className="text-cyan" aria-hidden />
                <p className="mt-3 font-display text-3xl font-semibold tabular-nums">{t.value}</p>
                <p className="mt-0.5 text-xs text-muted">{t.label}</p>
                {t.sub && <p className="mt-1 text-xs text-accent">{t.sub}</p>}
              </GlassCard>
            </Link>
          </li>
        ))}
      </ul>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <GlassCard border={false} className="p-6" id="views">
          <div className="mb-4 flex items-baseline justify-between">
            <h2 className="font-display font-semibold">Daily page views</h2>
            <p className="text-xs text-muted">Last 30 days · cookie-less</p>
          </div>
          <ViewsChart series={views.series} />
          {views.topPaths.length > 0 && (
            <div className="mt-5 border-t border-line pt-4">
              <p className="mb-2 text-xs text-subtle">Top pages</p>
              <ul className="space-y-1 text-sm">
                {views.topPaths.map((p) => (
                  <li key={p.path} className="flex justify-between">
                    <span className="truncate font-mono text-xs text-muted">{p.path}</span>
                    <span className="tabular-nums">{p.views}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </GlassCard>

        <div className="space-y-6">
          <GlassCard border={false} className="p-6">
            <h2 className="mb-4 font-display font-semibold">Quick actions</h2>
            <ul className="grid gap-2 text-sm">
              {[
                { href: '/admin/projects', label: 'Add a project', icon: Plus },
                { href: '/admin/profile', label: 'Edit profile', icon: User },
                { href: '/admin/resume', label: 'Upload resume', icon: FolderKanban },
                { href: '/admin/settings', label: 'Site settings', icon: Settings },
              ].map((a) => (
                <li key={a.href}>
                  <Link href={a.href} className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted hover:bg-surface hover:text-fg">
                    <a.icon size={16} aria-hidden /> <span className="flex-1">{a.label}</span> <ArrowRight size={14} aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          </GlassCard>

          <GlassCard border={false} className="p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display font-semibold">Recent activity</h2>
              <Link href="/admin/activity" className="text-xs text-accent hover:underline">
                View all
              </Link>
            </div>
            {activity.items.length === 0 ? (
              <p className="text-sm text-muted">No activity yet.</p>
            ) : (
              <ul className="space-y-3 text-sm">
                {activity.items.map((a) => (
                  <li key={a._id} className="flex items-start gap-2">
                    <span className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${a.success === false ? 'bg-danger' : 'bg-success'}`} aria-hidden />
                    <span className="min-w-0 flex-1">
                      <span className="font-mono text-xs">{a.action}</span>
                      {a.summary && <span className="block truncate text-xs text-muted">{a.summary}</span>}
                    </span>
                    <time className="shrink-0 text-[11px] text-subtle">{formatDateTime(a.createdAt)}</time>
                  </li>
                ))}
              </ul>
            )}
          </GlassCard>
        </div>
      </div>
    </>
  );
}
