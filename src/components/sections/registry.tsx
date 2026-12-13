import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { SectionKey } from '@/config/sections';
import { Container, EmptyState, SectionHeading } from '@/components/ui/primitives';
import { HeroSection } from '@/components/hero/hero-section';
import { AboutSection } from './about-section';
import { ExperienceTimeline } from './experience-timeline';
import { EducationList } from './education-section';
import { SkillsGrid } from './skills-section';
import { CertificationGrid, AchievementList } from './credentials-section';
import { ServicesGrid } from './services-section';
import { ContactSection } from './contact-section';
import { GamesTeaser, ResumeCta } from './cta-sections';
import { ProjectGrid } from '@/components/projects/project-grid';
import {
  getAchievements,
  getActiveResume,
  getCertifications,
  getEducation,
  getExperience,
  getProfile,
  getProjects,
  getServices,
  getSettings,
  getSkills,
  getSocialLinks,
} from '@/modules/content/content.service';

export type SectionProps = { title: string; index?: number; asPage?: boolean; compact?: boolean };

function Shell({
  id,
  title,
  index,
  asPage,
  heading,
  description,
  children,
  more,
}: SectionProps & { id: string; heading: React.ReactNode; description?: string; children: React.ReactNode; more?: string }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={asPage ? 'pt-32 pb-16' : 'py-24'}>
      <Container>
        <SectionHeading as={asPage ? 'h1' : 'h2'} index={index} eyebrow={title} title={<span id={`${id}-title`}>{heading}</span>} description={description} />
        {children}
        {more && (
          <div className="mt-10">
            <Link href={more} className="inline-flex items-center gap-1.5 text-sm text-accent hover:underline">
              View all <ArrowRight size={15} aria-hidden />
            </Link>
          </div>
        )}
      </Container>
    </section>
  );
}

/**
 * Section registry: key → server component. Each loads only its own data.
 * Only keys defined here can ever render — database values merely select and order them.
 */
export const SECTION_REGISTRY: Record<SectionKey, (p: SectionProps) => Promise<React.ReactNode>> = {
  async hero() {
    const [profile, settings, socials, resume] = await Promise.all([getProfile(), getSettings(), getSocialLinks(), getActiveResume()]);
    return <HeroSection profile={profile} settings={settings} socials={socials} hasResume={Boolean(resume)} />;
  },

  async about(p) {
    const profile = await getProfile();
    return (
      <div className={p.asPage ? 'pt-8' : ''}>
        <AboutSection profile={profile} title={p.title} index={p.index} asPage={p.asPage} />
      </div>
    );
  },

  async experience(p) {
    const items = await getExperience();
    return (
      <Shell id="experience" {...p} heading={<>Career <span className="text-gradient">timeline</span></>} description="Roles, responsibilities and the teams I have helped grow.">
        {items.length ? <ExperienceTimeline items={items} /> : <EmptyState title="Experience coming soon" />}
      </Shell>
    );
  },

  async education(p) {
    const items = await getEducation();
    if (!items.length && !p.asPage) return null;
    return (
      <Shell id="education" {...p} heading={<>Education &amp; <span className="text-gradient">learning</span></>}>
        {items.length ? <EducationList items={items} /> : <EmptyState title="Education details coming soon" />}
      </Shell>
    );
  },

  async skills(p) {
    const items = await getSkills();
    return (
      <Shell id="skills" {...p} heading={<>Skills &amp; <span className="text-gradient">expertise</span></>} description="Technologies and capabilities I use in real, shipped work.">
        {items.length ? <SkillsGrid items={items} /> : <EmptyState title="Skills coming soon" />}
      </Shell>
    );
  },

  async projects(p) {
    const items = await getProjects();
    return (
      <Shell
        id="projects"
        {...p}
        heading={<>Selected <span className="text-gradient">work</span></>}
        description="Case studies with the problem, my role, the approach and the outcome."
        more={!p.asPage && items.length > 6 ? '/projects' : undefined}
      >
        <ProjectGrid items={items} limit={p.asPage ? undefined : 6} />
      </Shell>
    );
  },

  async certifications(p) {
    const items = await getCertifications();
    if (!items.length && !p.asPage) return null;
    return (
      <Shell id="certifications" {...p} heading={<>Certifications &amp; <span className="text-gradient">credentials</span></>}>
        {items.length ? <CertificationGrid items={items} /> : <EmptyState title="Certifications coming soon" />}
      </Shell>
    );
  },

  async achievements(p) {
    const items = await getAchievements();
    if (!items.length) return null;
    return (
      <Shell id="achievements" {...p} asPage={false} heading={<>Awards &amp; <span className="text-gradient">achievements</span></>}>
        <AchievementList items={items} />
      </Shell>
    );
  },

  async services(p) {
    const items = await getServices();
    if (!items.length && !p.asPage) return null;
    return (
      <Shell id="services" {...p} heading={<>How I can <span className="text-gradient">help</span></>} description="Engagements I take on — from hands-on engineering to leading delivery.">
        {items.length ? <ServicesGrid items={items} /> : <EmptyState title="Services coming soon" />}
      </Shell>
    );
  },

  async resume(p) {
    const resume = await getActiveResume();
    return <ResumeCta title={p.title} hasResume={Boolean(resume)} />;
  },

  async contact(p) {
    const [profile, socials] = await Promise.all([getProfile(), getSocialLinks()]);
    return (
      <div className={p.asPage ? 'pt-8' : ''}>
        <ContactSection profile={profile} socials={socials} title={p.title} index={p.index} asPage={p.asPage} />
      </div>
    );
  },

  async games(p) {
    return <GamesTeaser title={p.title} />;
  },
};
