import type { z } from 'zod';
import type { ActionResult } from '@/lib/utils/action-result';
import type { FieldDef } from './form-fields';
import { ICON_KEYS, SOCIAL_PLATFORMS } from '@/constants/icons';
import { formatRange } from '@/lib/utils';

import { EMPLOYMENT_TYPES, ExperienceSchema, type ExperienceItem } from '@/modules/experience/experience.schema';
import { saveExperience, deleteExperience, reorderExperience, setExperienceStatus } from '@/modules/experience/experience.actions';
import { EducationSchema, type EducationItem } from '@/modules/education/education.schema';
import { saveEducation, deleteEducation, reorderEducation, setEducationStatus } from '@/modules/education/education.actions';
import { ProjectSchema, type ProjectItem } from '@/modules/projects/project.schema';
import { saveProject, deleteProject, reorderProjects, setProjectStatus } from '@/modules/projects/project.actions';
import { PROFICIENCY_LABELS, SKILL_CATEGORIES, SkillSchema, type SkillItem } from '@/modules/skills/skill.schema';
import { saveSkill, deleteSkill, reorderSkills, setSkillStatus } from '@/modules/skills/skill.actions';
import { CertificationSchema, type CertificationItem } from '@/modules/certifications/certification.schema';
import { saveCertification, deleteCertification, reorderCertifications, setCertificationStatus } from '@/modules/certifications/certification.actions';
import { AchievementSchema, type AchievementItem } from '@/modules/achievements/achievement.schema';
import { saveAchievement, deleteAchievement, reorderAchievements, setAchievementStatus } from '@/modules/achievements/achievement.actions';
import { ServiceSchema, type ServiceItem } from '@/modules/services/service.schema';
import { saveService, deleteService, reorderServices, setServiceStatus } from '@/modules/services/service.actions';
import { SocialLinkSchema, type SocialLinkItem } from '@/modules/social/social.schema';
import { saveSocialLink, deleteSocialLink, reorderSocialLinks, setSocialLinkStatus } from '@/modules/social/social.actions';

type Actions = {
  save: (input: unknown) => Promise<ActionResult<unknown>>;
  remove: (id: unknown) => Promise<ActionResult<unknown>>;
  reorder: (ids: unknown) => Promise<ActionResult<unknown>>;
  setStatus: (id: unknown, status: unknown) => Promise<ActionResult<unknown>>;
};

type Resource<T> = {
  singular: string;
  schema: z.ZodType;
  fields: FieldDef[];
  defaults: Record<string, unknown>;
  itemTitle: (item: T) => string;
  itemSubtitle?: (item: T) => string;
  actions: Actions;
};

const opts = (values: readonly string[], empty = '—') => values.map((v) => ({ value: v, label: v || empty }));
const statusFields: FieldDef[] = [
  { name: 'status', label: 'Visibility', type: 'select', options: [{ value: 'published', label: 'Published' }, { value: 'draft', label: 'Draft (hidden)' }] },
  { name: 'sample', label: 'Sample content (shows a reminder in the dashboard)', type: 'switch' },
];

const experience: Resource<ExperienceItem> = {
  singular: 'company',
  schema: ExperienceSchema,
  fields: [
    { name: 'company', label: 'Company', type: 'text', required: true },
    { name: 'companyNote', label: 'Company note', type: 'text', hint: 'e.g. “An SBU of Betopia Group”' },
    { name: 'location', label: 'Location', type: 'text' },
    { name: 'website', label: 'Company website', type: 'url' },
    { name: 'companyLogo', label: 'Company logo', type: 'image' },
    {
      name: 'roles',
      label: 'Roles',
      type: 'group',
      hint: 'Add every position you held at this company, newest first.',
      itemLabel: (r, i) => `${(r.title as string) || `Role ${i + 1}`} · ${formatRange(r.start as string, r.end as string, r.current as boolean)}`,
      newItem: { title: '', employmentType: '', start: '', end: '', current: false, summary: '', responsibilities: [], achievements: [], technologies: [] },
      fields: [
        { name: 'title', label: 'Job title', type: 'text', required: true },
        { name: 'employmentType', label: 'Employment type', type: 'select', options: opts(EMPLOYMENT_TYPES, 'Not specified') },
        { name: 'start', label: 'Start (month)', type: 'month', required: true },
        { name: 'end', label: 'End (month)', type: 'month', hint: 'Leave empty if current' },
        { name: 'current', label: 'I currently hold this role', type: 'switch', wide: true },
        { name: 'summary', label: 'Summary', type: 'textarea', rows: 2 },
        { name: 'responsibilities', label: 'Responsibilities', type: 'list' },
        { name: 'achievements', label: 'Major achievements', type: 'list', rows: 3 },
        { name: 'technologies', label: 'Technologies used', type: 'list', rows: 3 },
      ],
    },
    ...statusFields,
  ],
  defaults: { company: '', companyNote: '', location: '', website: '', companyLogo: null, roles: [], status: 'published', sample: false },
  itemTitle: (e) => e.company,
  itemSubtitle: (e) => e.roles.map((r) => r.title).join(' · '),
  actions: { save: saveExperience, remove: deleteExperience, reorder: reorderExperience, setStatus: setExperienceStatus },
};

const education: Resource<EducationItem> = {
  singular: 'education',
  schema: EducationSchema,
  fields: [
    { name: 'degree', label: 'Degree', type: 'text', required: true },
    { name: 'institution', label: 'Institution', type: 'text', required: true },
    { name: 'department', label: 'Department / major', type: 'text' },
    { name: 'location', label: 'Location', type: 'text' },
    { name: 'startYear', label: 'Start year', type: 'text', placeholder: '2023' },
    { name: 'endYear', label: 'Graduation year', type: 'text', placeholder: '2027' },
    { name: 'inProgress', label: 'Currently studying', type: 'switch' },
    { name: 'expectedGraduation', label: 'Expected graduation', type: 'text', placeholder: 'January 2027' },
    { name: 'result', label: 'Result', type: 'text', placeholder: 'CGPA 3.20 / 4.00' },
    { name: 'achievements', label: 'Academic achievements', type: 'list', rows: 3 },
    { name: 'coursework', label: 'Relevant coursework', type: 'list', rows: 3 },
    { name: 'logo', label: 'Institution logo', type: 'image' },
    ...statusFields,
  ],
  defaults: { degree: '', institution: '', department: '', location: '', startYear: '', endYear: '', inProgress: false, expectedGraduation: '', result: '', achievements: [], coursework: [], logo: null, status: 'published', sample: false },
  itemTitle: (e) => e.degree,
  itemSubtitle: (e) => `${e.institution}${e.result ? ` · ${e.result}` : ''}`,
  actions: { save: saveEducation, remove: deleteEducation, reorder: reorderEducation, setStatus: setEducationStatus },
};

const projects: Resource<ProjectItem> = {
  singular: 'project',
  schema: ProjectSchema,
  fields: [
    { name: 'name', label: 'Project name', type: 'text', required: true },
    { name: 'slug', label: 'URL slug', type: 'text', required: true, hint: 'lowercase-with-dashes — used in /projects/<slug>' },
    { name: 'category', label: 'Category', type: 'text', required: true, placeholder: 'Web App' },
    { name: 'year', label: 'Year', type: 'text' },
    { name: 'summary', label: 'Short summary', type: 'textarea', rows: 2, required: true },
    { name: 'description', label: 'Full description', type: 'textarea', rows: 5 },
    { name: 'role', label: 'My role', type: 'text', wide: true },
    { name: 'technologies', label: 'Technologies', type: 'list', rows: 3 },
    { name: 'challenges', label: 'Challenges', type: 'textarea', rows: 3 },
    { name: 'solutions', label: 'Solutions', type: 'textarea', rows: 3 },
    { name: 'results', label: 'Results', type: 'textarea', rows: 3 },
    { name: 'liveUrl', label: 'Live URL', type: 'url' },
    { name: 'githubUrl', label: 'GitHub URL', type: 'url' },
    { name: 'thumbnail', label: 'Thumbnail', type: 'image' },
    { name: 'screenshots', label: 'Screenshots', type: 'images' },
    { name: 'featured', label: 'Featured project', type: 'switch' },
    ...statusFields,
  ],
  defaults: { name: '', slug: '', category: '', year: '', summary: '', description: '', role: '', technologies: [], challenges: '', solutions: '', results: '', liveUrl: '', githubUrl: '', thumbnail: null, screenshots: [], featured: false, status: 'published', sample: false },
  itemTitle: (p) => p.name,
  itemSubtitle: (p) => `${p.category}${p.featured ? ' · ★ featured' : ''} · /projects/${p.slug}`,
  actions: { save: saveProject, remove: deleteProject, reorder: reorderProjects, setStatus: setProjectStatus },
};

const skills: Resource<SkillItem> = {
  singular: 'skill',
  schema: SkillSchema,
  fields: [
    { name: 'name', label: 'Skill', type: 'text', required: true },
    { name: 'category', label: 'Category', type: 'select', options: opts(SKILL_CATEGORIES) },
    { name: 'proficiency', label: 'Proficiency label', type: 'select', options: opts(PROFICIENCY_LABELS, 'Not shown') },
    { name: 'note', label: 'Note', type: 'text' },
    ...statusFields,
  ],
  defaults: { name: '', category: 'Frontend Development', proficiency: '', note: '', status: 'published', sample: false },
  itemTitle: (s) => s.name,
  itemSubtitle: (s) => `${s.category}${s.proficiency ? ` · ${s.proficiency}` : ''}`,
  actions: { save: saveSkill, remove: deleteSkill, reorder: reorderSkills, setStatus: setSkillStatus },
};

const certifications: Resource<CertificationItem> = {
  singular: 'certification',
  schema: CertificationSchema,
  fields: [
    { name: 'name', label: 'Certification name', type: 'text', required: true },
    { name: 'issuer', label: 'Issuing organisation', type: 'text', required: true },
    { name: 'issueDate', label: 'Issue date', type: 'month' },
    { name: 'credentialId', label: 'Credential ID', type: 'text' },
    { name: 'verifyUrl', label: 'Verification URL', type: 'url', wide: true },
    { name: 'description', label: 'Description', type: 'textarea', rows: 2 },
    { name: 'image', label: 'Certificate image', type: 'image' },
    ...statusFields,
  ],
  defaults: { name: '', issuer: '', issueDate: '', credentialId: '', verifyUrl: '', description: '', image: null, status: 'published', sample: false },
  itemTitle: (c) => c.name,
  itemSubtitle: (c) => c.issuer,
  actions: { save: saveCertification, remove: deleteCertification, reorder: reorderCertifications, setStatus: setCertificationStatus },
};

const achievements: Resource<AchievementItem> = {
  singular: 'achievement',
  schema: AchievementSchema,
  fields: [
    { name: 'title', label: 'Title', type: 'text', required: true },
    { name: 'issuer', label: 'Issuer / event', type: 'text' },
    { name: 'date', label: 'Date', type: 'text', placeholder: '2021' },
    { name: 'url', label: 'Link', type: 'url' },
    { name: 'description', label: 'Description', type: 'textarea', rows: 3 },
    { name: 'image', label: 'Image', type: 'image' },
    ...statusFields,
  ],
  defaults: { title: '', issuer: '', date: '', url: '', description: '', image: null, status: 'published', sample: false },
  itemTitle: (a) => a.title,
  itemSubtitle: (a) => [a.issuer, a.date].filter(Boolean).join(' · '),
  actions: { save: saveAchievement, remove: deleteAchievement, reorder: reorderAchievements, setStatus: setAchievementStatus },
};

const services: Resource<ServiceItem> = {
  singular: 'service',
  schema: ServiceSchema,
  fields: [
    { name: 'title', label: 'Title', type: 'text', required: true },
    { name: 'icon', label: 'Icon', type: 'select', options: opts(ICON_KEYS) },
    { name: 'description', label: 'Description', type: 'textarea', rows: 3 },
    { name: 'features', label: 'Highlights', type: 'list', rows: 4 },
    ...statusFields,
  ],
  defaults: { title: '', icon: 'code', description: '', features: [], status: 'published', sample: false },
  itemTitle: (s) => s.title,
  itemSubtitle: (s) => s.description.slice(0, 90),
  actions: { save: saveService, remove: deleteService, reorder: reorderServices, setStatus: setServiceStatus },
};

const social: Resource<SocialLinkItem> = {
  singular: 'link',
  schema: SocialLinkSchema,
  fields: [
    { name: 'platform', label: 'Platform', type: 'select', options: opts(SOCIAL_PLATFORMS) },
    { name: 'label', label: 'Label (optional)', type: 'text' },
    { name: 'url', label: 'URL', type: 'url', required: true, wide: true },
    { name: 'handle', label: 'Handle', type: 'text' },
    ...statusFields,
  ],
  defaults: { platform: 'github', label: '', url: '', handle: '', status: 'published', sample: false },
  itemTitle: (s) => s.label || s.platform,
  itemSubtitle: (s) => s.url,
  actions: { save: saveSocialLink, remove: deleteSocialLink, reorder: reorderSocialLinks, setStatus: setSocialLinkStatus },
};

export const RESOURCES = { experience, education, projects, skills, certifications, achievements, services, social } as const;
export type ResourceKey = keyof typeof RESOURCES;
