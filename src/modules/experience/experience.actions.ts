'use server';

import { createCollectionAdmin } from '@/lib/crud/collection-admin';
import { TAGS } from '@/lib/cache/tags';
import { experienceRepository } from './experience.repository';
import { ExperienceSchema } from './experience.schema';

const admin = createCollectionAdmin({
  entity: 'experience',
  schema: ExperienceSchema,
  repo: experienceRepository,
  tag: TAGS.experience,
  label: (d) => d.company,
});

export async function saveExperience(input: unknown) {
  return admin.save(input);
}
export async function deleteExperience(id: unknown) {
  return admin.remove(id);
}
export async function reorderExperience(ids: unknown) {
  return admin.reorder(ids);
}
export async function setExperienceStatus(id: unknown, status: unknown) {
  return admin.setStatus(id, status);
}
