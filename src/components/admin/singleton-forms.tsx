'use client';

import { useRouter } from 'next/navigation';
import { AVAILABILITY, ProfileSchema, type Profile } from '@/modules/profile/profile.schema';
import { updateProfile } from '@/modules/profile/profile.actions';
import { SettingsSchema, type Settings } from '@/modules/settings/settings.schema';
import { updateSettings } from '@/modules/settings/settings.actions';
import { GlassCard } from '@/components/ui/primitives';
import { EntityForm } from './entity-form';
import type { FieldDef } from './form-fields';

function Section({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <GlassCard border={false} className="p-6">
      <h2 className="font-display font-semibold">{title}</h2>
      {description && <p className="mt-1 text-sm text-muted">{description}</p>}
      <div className="mt-5">{children}</div>
    </GlassCard>
  );
}

const PROFILE_FIELDS: FieldDef[] = [
  { name: 'name', label: 'Full name', type: 'text', required: true },
  { name: 'headline', label: 'Professional title', type: 'text', required: true, hint: 'Shown under your name in the hero' },
  { name: 'currentStatus', label: 'Current role / status line', type: 'text', wide: true },
  { name: 'yearsOfExperience', label: 'Years of experience', type: 'text', placeholder: '3+' },
  { name: 'location', label: 'Location', type: 'text' },
  { name: 'email', label: 'Public email', type: 'email' },
  { name: 'phone', label: 'Phone', type: 'text', placeholder: '+8801…' },
  { name: 'intro', label: 'Hero introduction', type: 'textarea', rows: 3 },
  { name: 'bio', label: 'About — biography', type: 'textarea', rows: 7 },
  { name: 'philosophy', label: 'Professional philosophy', type: 'textarea', rows: 3 },
  { name: 'objectives', label: 'Career objectives', type: 'textarea', rows: 3 },
  { name: 'keySkills', label: 'Key skills (hero chips, max 12)', type: 'list', rows: 4 },
  { name: 'strengths', label: 'Strengths', type: 'list', rows: 4 },
  { name: 'interests', label: 'Interests', type: 'list', rows: 3 },
  { name: 'availability.status', label: 'Availability', type: 'select', options: AVAILABILITY.map((v) => ({ value: v, label: v[0]!.toUpperCase() + v.slice(1) })) },
  { name: 'availability.label', label: 'Availability text', type: 'text', placeholder: 'Open to new opportunities' },
  { name: 'whatsapp.number', label: 'WhatsApp number', type: 'text', hint: 'International format, e.g. +8801841553543' },
  { name: 'whatsapp.floatingButton', label: 'Show floating WhatsApp button', type: 'switch' },
  { name: 'whatsapp.message', label: 'WhatsApp pre-filled message', type: 'textarea', rows: 2 },
  {
    name: 'languages',
    label: 'Languages',
    type: 'group',
    itemLabel: (l, i) => (l.name as string) || `Language ${i + 1}`,
    newItem: { name: '', level: '' },
    fields: [
      { name: 'name', label: 'Language', type: 'text', required: true },
      { name: 'level', label: 'Level', type: 'text', placeholder: 'Reading: High · Speaking: Medium' },
    ],
  },
  { name: 'avatar', label: 'Profile photo (hero)', type: 'image', hint: 'A high-resolution portrait (≥ 1000px) looks best in the 3D hero.' },
  { name: 'cover', label: 'Cover / background image', type: 'image' },
];

export function ProfileForm({ profile }: { profile: Profile }) {
  const router = useRouter();
  const { updatedAt: _u, ...values } = profile;
  void _u;
  return (
    <Section title="Personal information" description="Everything in the hero, About and contact sections. Changes go live immediately.">
      <EntityForm schema={ProfileSchema} fields={PROFILE_FIELDS} defaultValues={values} onSave={updateProfile} onSaved={() => router.refresh()} />
    </Section>
  );
}

const SETTINGS_FIELDS: FieldDef[] = [
  { name: 'siteTitle', label: 'Site title', type: 'text', required: true },
  { name: 'tagline', label: 'Tagline', type: 'text' },
  { name: 'seoDescription', label: 'SEO description', type: 'textarea', rows: 3, hint: 'Max 300 characters; used for search results and link previews.' },
  { name: 'keywords', label: 'SEO keywords', type: 'list', rows: 4 },
  { name: 'ogImage', label: 'Social share image (1200×630)', type: 'image', hint: 'Leave empty to use the generated image.' },
  { name: 'favicon', label: 'Favicon', type: 'image' },
  { name: 'defaultTheme', label: 'Default theme', type: 'select', options: [{ value: 'dark', label: 'Dark' }, { value: 'light', label: 'Light' }] },
  { name: 'accentColor', label: 'Primary accent', type: 'color' },
  { name: 'secondaryColor', label: 'Secondary accent', type: 'color' },
  { name: 'footerText', label: 'Footer text', type: 'text', wide: true },
  { name: 'loadingScreen', label: 'Boot screen on first visit', type: 'switch' },
  { name: 'customCursor', label: 'Custom cursor (desktop)', type: 'switch' },
  { name: 'heroEffects', label: '3D hero effects', type: 'switch' },
];

export function SettingsForm({ settings }: { settings: Settings }) {
  const router = useRouter();
  const { updatedAt: _u, sections: _s, ...values } = settings;
  void _u;
  void _s;
  return (
    <Section title="Website settings" description="SEO, branding and visual effects. Motion effects always respect the visitor's reduced-motion preference.">
      <EntityForm schema={SettingsSchema} fields={SETTINGS_FIELDS} defaultValues={values} onSave={updateSettings} onSaved={() => router.refresh()} />
    </Section>
  );
}
