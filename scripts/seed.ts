/**
 * Seeds the database with the owner's real data (resume + confirmed answers + previous site)
 * and clearly-flagged sample content (sample: true) where no real data exists yet.
 *
 *   npm run seed
 *
 * Idempotent and non-destructive: a collection is only seeded while it is empty, and the
 * profile/settings documents only when missing. Edits made in the dashboard are never overwritten.
 */
import type { z } from 'zod';
import { defaultSections } from '@/config/sections';
import { connectDB, disconnectDB } from '@/lib/database/connection';
import type { CollectionRepository } from '@/lib/crud/collection-repository';
import { achievementRepository } from '@/modules/achievements/achievement.repository';
import { AchievementSchema } from '@/modules/achievements/achievement.schema';
import { certificationRepository } from '@/modules/certifications/certification.repository';
import { CertificationSchema } from '@/modules/certifications/certification.schema';
import { educationRepository } from '@/modules/education/education.repository';
import { EducationSchema } from '@/modules/education/education.schema';
import { experienceRepository } from '@/modules/experience/experience.repository';
import { ExperienceSchema } from '@/modules/experience/experience.schema';
import { profileRepository } from '@/modules/profile/profile.repository';
import { ProfileSchema } from '@/modules/profile/profile.schema';
import { projectRepository } from '@/modules/projects/project.repository';
import { ProjectSchema } from '@/modules/projects/project.schema';
import { serviceRepository } from '@/modules/services/service.repository';
import { ServiceSchema } from '@/modules/services/service.schema';
import { settingsRepository } from '@/modules/settings/settings.repository';
import { SettingsSchema } from '@/modules/settings/settings.schema';
import { skillRepository } from '@/modules/skills/skill.repository';
import { SkillSchema } from '@/modules/skills/skill.schema';
import { socialRepository } from '@/modules/social/social.repository';
import { SocialLinkSchema } from '@/modules/social/social.schema';

const img = (file: string, width: number, height: number) => ({ url: `/images/${file}`, provider: 'static' as const, id: '', width, height });

/* ── Profile (real; philosophy/objectives are drafts written from the resume) ── */
const profile = {
  name: 'Tofajjol Hosen Raju',
  headline: 'Full-Stack Engineer · Technical Team Lead',
  currentStatus: 'Operations Manager & Technical Team Lead at Sparktech Agency',
  yearsOfExperience: '3+',
  intro:
    'Full-stack engineer building high-performance web applications with the MERN stack, Next.js and TypeScript — and leading the teams that ship them.',
  bio: [
    'I am a full-stack software developer with 3 years of experience building high-performance web applications using MERN, Next.js and TypeScript. I focus on turning complex concepts into intuitive, production-ready user interfaces with an eye on performance, scalability and clean architecture.',
    'At Sparktech Agency (an SBU of Betopia Group) I grew from Software Engineer to Team Leader, Senior Software Engineer Team Lead and now Operations Manager & Technical Team Lead — bridging technical execution and business operations, leading cross-functional teams, streamlining agency workflows and managing core delivery pipelines.',
  ].join('\n\n'),
  philosophy:
    'Ship software that is fast, secure and maintainable — and build teams that can keep shipping it. Clear requirements, honest code reviews and steady delivery beat heroics.',
  objectives:
    'Keep growing at the intersection of engineering and operations: leading delivery teams, raising code quality and security standards, and building scalable products that serve clients well.',
  interests: [],
  strengths: ['Problem solving', 'Decision making', 'Team leadership', 'Client communication & requirement analysis', 'Code review & quality standards'],
  keySkills: ['React.js', 'Next.js', 'TypeScript', 'JavaScript', 'Node.js', 'Express.js', 'MongoDB'],
  location: 'Dhaka, Bangladesh',
  email: 'rajukhan894200@gmail.com',
  phone: '+8801841553543',
  whatsapp: { number: '+8801841553543', message: 'Hi Raju, I found your portfolio and would like to talk with you.', floatingButton: true },
  availability: { status: 'open' as const, label: 'Open to new opportunities' },
  languages: [{ name: 'English', level: 'Reading: High · Writing: Medium · Speaking: Medium' }],
  avatar: img('profile.jpg', 480, 600),
  cover: null,
};

const settings = {
  siteTitle: 'Tofajjol Hosen Raju — Full-Stack Engineer',
  tagline: 'Full-Stack Engineer · Technical Team Lead',
  seoDescription:
    'Portfolio of Tofajjol Hosen Raju, a full-stack engineer and technical team lead in Dhaka, Bangladesh, building web applications with React, Next.js, TypeScript, Node.js and MongoDB.',
  keywords: ['Tofajjol Hosen Raju', 'TH Raju', 'Full-Stack Engineer', 'MERN Developer', 'Next.js', 'TypeScript', 'Technical Team Lead', 'Dhaka', 'Bangladesh'],
  ogImage: null,
  favicon: null,
  defaultTheme: 'dark' as const,
  accentColor: '#3b82f6',
  secondaryColor: '#a855f7',
  footerText: 'Built with Next.js, Three.js and MongoDB.',
  loadingScreen: true,
  customCursor: true,
  heroEffects: true,
};

/* ── Experience (real) ── */
const experience = [
  {
    company: 'Sparktech Agency',
    companyNote: 'An SBU of Betopia Group',
    location: 'Dhaka, Bangladesh',
    roles: [
      {
        title: 'Operations Manager & Technical Team Lead',
        start: '2026-01',
        current: true,
        summary:
          'Bridging the gap between technical execution and business operations, leading cross-functional teams, streamlining agency workflows, and managing core delivery pipelines.',
      },
      {
        title: 'Senior Software Engineer Team Lead',
        start: '2025-07',
        current: true,
        responsibilities: [
          'Managed and oversaw the performance of eight teams as Senior Software Engineer and Co-Head of the Department, ensuring seamless coordination and collaboration across all areas.',
        ],
      },
      {
        title: 'Team Leader',
        start: '2025-01',
        end: '2025-08',
        responsibilities: [
          'Managed department delivery operations, ensuring team targets and milestones were consistently met on schedule.',
          'Conducted rigorous code reviews to enforce code quality, security standards, and best practices across development teams.',
          'Oversaw team performance, resource allocation, and developer productivity as Senior Software Engineer and Co-Head of Department.',
        ],
      },
      {
        title: 'Software Engineer',
        start: '2024-02',
        end: '2025-08',
        responsibilities: [
          'Developed and maintained full-stack web applications using the MERN stack (MongoDB, Express.js, React, Node.js).',
          'Communicated directly with clients to analyze requirements, clarify specifications, and deliver tailored software solutions.',
          'Conducted thorough testing, debugging, and code optimization to ensure application reliability, performance, and high code quality.',
        ],
        technologies: ['MongoDB', 'Express.js', 'React', 'Node.js'],
      },
    ],
  },
  {
    company: 'Universe Soft Care',
    roles: [
      {
        title: 'Junior Software Engineer',
        start: '2023-08',
        end: '2023-11',
        responsibilities: [
          'Developed and maintained frontend features using React, Next.js, TypeScript, and ShadCN UI, prioritizing user experience.',
          'Built production-ready interfaces from concept using HTML, CSS, and JavaScript.',
          'Performed testing for usability and resolved bugs to support ongoing production and maintenance.',
        ],
        technologies: ['React', 'Next.js', 'TypeScript', 'ShadCN UI', 'HTML', 'CSS', 'JavaScript'],
      },
    ],
  },
];

/* ── Education (real) ── */
const education = [
  {
    degree: 'Bachelor of Science (BSc)',
    department: 'Computer Science & Engineering',
    institution: 'Northern University Bangladesh',
    inProgress: true,
    expectedGraduation: 'January 2027',
    result: 'CGPA 3.20 / 4.00 (in progress)',
  },
  {
    degree: 'Diploma in Engineering',
    department: 'Computer Science & Technology',
    institution: 'Feni Govt. Computer Institute',
    location: 'Feni',
    startYear: '2019',
    endYear: '2023',
    result: 'CGPA 3.80 / 4.00',
  },
  {
    degree: 'Secondary School Certificate (Dakhil)',
    institution: 'Al-Jameatul Falahia Kamil Madrasha',
    location: 'Feni',
    startYear: '2017',
    endYear: '2019',
    result: 'GPA 4.95 / 5.00',
  },
];

/* ── Skills (only what the resume supports; no invented proficiency levels) ── */
const skills = [
  ['React.js', 'Frontend Development'],
  ['Next.js', 'Frontend Development'],
  ['TypeScript', 'Frontend Development'],
  ['JavaScript', 'Frontend Development'],
  ['HTML & CSS', 'Frontend Development'],
  ['ShadCN UI', 'Frontend Development'],
  ['Node.js', 'Backend Development'],
  ['Express.js', 'Backend Development'],
  ['MERN stack', 'Full-Stack Development'],
  ['Testing, debugging & optimization', 'Full-Stack Development'],
  ['MongoDB', 'Database Management'],
  ['Code review & quality standards', 'Software Architecture'],
  ['Delivery & milestone management', 'Project Management'],
  ['Leading cross-functional teams', 'Team Leadership'],
  ['Agency workflow & operations', 'Business Operations'],
  ['Client requirement analysis', 'Communication'],
  ['Problem solving', 'Problem Solving'],
  ['Decision making', 'Problem Solving'],
].map(([name, category]) => ({ name, category }));

/* ── Certifications & achievements (from the previous portfolio) ── */
const certifications = [
  { name: 'Problem Solving (Basic)', issuer: 'HackerRank', image: img('certificates/hackerrank-problem-solving.webp', 829, 627) },
  { name: 'Python (Basic)', issuer: 'HackerRank', image: img('certificates/hackerrank-python.webp', 814, 617) },
  { name: 'Certified Ethical Hacker (CEH)', issuer: 'DASPiB', image: img('certificates/ceh.webp', 1600, 1130) },
  { name: 'Basic & First Aid Training', issuer: 'Bangladesh Red Crescent Society, Feni District Unit', image: img('certificates/red-crescent-first-aid.webp', 1600, 1276) },
  { name: 'Relationship Buildup and Management', issuer: 'Rotaract Club of Feni City', image: img('certificates/relationship-buildup.webp', 1600, 1131) },
];

const achievements = [{ title: 'MUJIB 100 Programming Contest-2021', issuer: 'Feni University', date: '2021', image: img('certificates/mujib-100-contest.webp', 1600, 1143) }];

const social = [
  { platform: 'github', url: 'https://github.com/TH-Raju', handle: 'TH-Raju' },
  { platform: 'linkedin', url: 'https://www.linkedin.com/in/th-raju/', handle: 'th-raju' },
  { platform: 'facebook', url: 'https://www.facebook.com/rjraju.r8/' },
  { platform: 'hackerrank', url: 'https://www.hackerrank.com/th_raju', handle: 'th_raju' },
];

/* ── SAMPLE content (sample: true) — placeholders to be replaced from the dashboard ── */
const projects = [
  {
    name: 'Sample Project · Agency Delivery Dashboard',
    slug: 'sample-agency-delivery-dashboard',
    category: 'Web App',
    summary: 'Placeholder project — replace it from the dashboard with a real case study.',
    description: 'This is sample content. Add your real projects in Admin → Projects, then delete this entry.',
    technologies: ['Next.js', 'TypeScript', 'MongoDB'],
    featured: true,
  },
  {
    name: 'Sample Project · E-commerce Platform',
    slug: 'sample-e-commerce-platform',
    category: 'Full-Stack',
    summary: 'Placeholder project — replace it from the dashboard with a real case study.',
    description: 'This is sample content. Add your real projects in Admin → Projects, then delete this entry.',
    technologies: ['React', 'Node.js', 'Express.js', 'MongoDB'],
  },
  {
    name: 'Sample Project · Booking Web App',
    slug: 'sample-booking-web-app',
    category: 'Frontend',
    summary: 'Placeholder project — replace it from the dashboard with a real case study.',
    description: 'This is sample content. Add your real projects in Admin → Projects, then delete this entry.',
    technologies: ['Next.js', 'ShadCN UI', 'TypeScript'],
  },
];

const services = [
  { title: 'Full-Stack Web Development', icon: 'code', description: 'End-to-end web applications with the MERN stack and Next.js, from data model to polished UI.' },
  { title: 'Frontend Engineering', icon: 'layout', description: 'Fast, accessible, production-ready interfaces with React, Next.js and TypeScript.' },
  { title: 'Backend & API Development', icon: 'server', description: 'Reliable Node.js and Express.js APIs backed by MongoDB.' },
  { title: 'Technical Leadership & Code Review', icon: 'users', description: 'Code reviews, quality and security standards, and team mentoring.' },
  { title: 'Delivery & Operations Management', icon: 'briefcase', description: 'Planning, milestone tracking and streamlined delivery pipelines for development teams.' },
  { title: 'Requirements Analysis', icon: 'message', description: 'Working directly with clients to turn ideas into clear, buildable specifications.' },
];

async function seedCollection(
  label: string,
  repo: CollectionRepository<never, never>,
  schema: z.ZodType,
  rows: Record<string, unknown>[],
  sample: boolean,
) {
  if ((await repo.count({ includeDrafts: true })) > 0) return console.log(`• ${label}: already has data — skipped`);
  for (const row of rows) await repo.create(schema.parse({ ...row, status: 'published', sample }) as never);
  console.log(`✓ ${label}: ${rows.length} added${sample ? ' (sample)' : ''}`);
}

async function main() {
  await connectDB();

  if (await profileRepository.get()) console.log('• profile: exists — skipped');
  else {
    await profileRepository.upsert(ProfileSchema.parse(profile));
    console.log('✓ profile');
  }
  if (await settingsRepository.get()) console.log('• settings: exist — skipped');
  else {
    await settingsRepository.upsert({ ...SettingsSchema.parse(settings), sections: defaultSections() });
    console.log('✓ settings + sections');
  }

  const R = <T>(r: T) => r as unknown as CollectionRepository<never, never>;
  await seedCollection('experience', R(experienceRepository), ExperienceSchema, experience, false);
  await seedCollection('education', R(educationRepository), EducationSchema, education, false);
  await seedCollection('skills', R(skillRepository), SkillSchema, skills, false);
  await seedCollection('certifications', R(certificationRepository), CertificationSchema, certifications, false);
  await seedCollection('achievements', R(achievementRepository), AchievementSchema, achievements, false);
  await seedCollection('social links', R(socialRepository), SocialLinkSchema, social, false);
  await seedCollection('projects', R(projectRepository), ProjectSchema, projects, true);
  await seedCollection('services', R(serviceRepository), ServiceSchema, services, true);

  console.log('\nDone. Upload the resume PDF in Admin → Resume to enable downloads.');
}

main()
  .catch((err: unknown) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => disconnectDB());
