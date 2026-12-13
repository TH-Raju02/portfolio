'use server';

import { createCollectionAdmin } from '@/lib/crud/collection-admin';
import { TAGS } from '@/lib/cache/tags';
import { educationRepository } from './education.repository';
import { EducationSchema } from './education.schema';

const admin = createCollectionAdmin({
  entity: 'education',
  schema: EducationSchema,
  repo: educationRepository,
  tag: TAGS.education,
  label: (d) => `${d.degree} — ${d.institution}`,
});

export async function saveEducation(input: unknown) {
  return admin.save(input);
}
export async function deleteEducation(id: unknown) {
  return admin.remove(id);
}
export async function reorderEducation(ids: unknown) {
  return admin.reorder(ids);
}
export async function setEducationStatus(id: unknown, status: unknown) {
  return admin.setStatus(id, status);
}
