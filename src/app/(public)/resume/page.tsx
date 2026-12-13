import { notFound } from 'next/navigation';
import { Download, ExternalLink, FileX2 } from 'lucide-react';
import { LinkButton } from '@/components/ui/button';
import { Badge, Container, EmptyState, GlassCard, SectionHeading } from '@/components/ui/primitives';
import { ExperienceTimeline } from '@/components/sections/experience-timeline';
import { EducationList } from '@/components/sections/education-section';
import { pageMetadata } from '@/lib/seo';
import {
  getActiveResume,
  getEducation,
  getExperience,
  getProfile,
  getSettings,
  getSkills,
} from '@/modules/content/content.service';

export async function generateMetadata() {
  const p = await getProfile();
  return pageMetadata('Resume', `Resume of ${p.name} — ${p.headline}. Download the PDF or browse the professional timeline.`, '/resume');
}

export default async function ResumePage() {
  const [settings, profile, resume, experience, education, skills] = await Promise.all([
    getSettings(),
    getProfile(),
    getActiveResume(),
    getExperience(),
    getEducation(),
    getSkills(),
  ]);
  const cfg = settings.sections.find((s) => s.key === 'resume');
  if (cfg && !cfg.enabled) notFound();

  return (
    <div className="pt-32 pb-16">
      <Container>
        <SectionHeading
          as="h1"
          eyebrow={cfg?.title ?? 'Resume'}
          title={
            <>
              {profile.name} — <span className="text-gradient">resume</span>
            </>
          }
          description={profile.headline}
        />

        {resume ? (
          <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
            <GlassCard className="overflow-hidden p-2">
              <iframe
                src="/api/resume#view=FitH"
                title={`${profile.name} resume (PDF preview)`}
                className="h-[78vh] min-h-[520px] w-full rounded-xl bg-white"
                loading="lazy"
              />
            </GlassCard>
            <div className="space-y-4">
              <GlassCard className="p-5">
                <p className="text-sm text-muted">Latest version</p>
                <p className="mt-1 font-medium break-all">{resume.filename}</p>
                <p className="mt-1 text-xs text-subtle">{(resume.size / 1024).toFixed(0)} KB · PDF</p>
                <div className="mt-5 grid gap-2">
                  <LinkButton href="/api/resume?download=1" download>
                    <Download size={16} /> Download PDF
                  </LinkButton>
                  <LinkButton href="/api/resume" variant="secondary" target="_blank" rel="noopener">
                    Open in new tab <ExternalLink size={15} />
                  </LinkButton>
                </div>
              </GlassCard>
              {skills.length > 0 && (
                <GlassCard className="p-5">
                  <p className="mb-3 text-sm text-muted">Core skills</p>
                  <ul className="flex flex-wrap gap-1.5">
                    {skills.slice(0, 18).map((s) => (
                      <li key={s._id}>
                        <Badge tone="muted">{s.name}</Badge>
                      </li>
                    ))}
                  </ul>
                </GlassCard>
              )}
            </div>
          </div>
        ) : (
          <EmptyState icon={<FileX2 size={36} />} title="Resume PDF not published yet" description="The timeline below is always up to date." />
        )}

        {experience.length > 0 && (
          <section aria-labelledby="resume-exp" className="mt-20">
            <h2 id="resume-exp" className="mb-10 font-display text-3xl font-semibold">
              Professional timeline
            </h2>
            <ExperienceTimeline items={experience} />
          </section>
        )}
        {education.length > 0 && (
          <section aria-labelledby="resume-edu" className="mt-20">
            <h2 id="resume-edu" className="mb-10 font-display text-3xl font-semibold">
              Education
            </h2>
            <EducationList items={education} />
          </section>
        )}
      </Container>
    </div>
  );
}
