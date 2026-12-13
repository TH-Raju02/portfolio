'use server';

import { createCollectionAdmin } from '@/lib/crud/collection-admin';
import { TAGS } from '@/lib/cache/tags';
import { skillRepository } from './skill.repository';
import { SkillSchema } from './skill.schema';

const admin = createCollectionAdmin({
  entity: 'skill',
  schema: SkillSchema,
  repo: skillRepository,
  tag: TAGS.skills,
  label: (d) => `${d.name} (${d.category})`,
});

export async function saveSkill(input: unknown) {
  return admin.save(input);
}
export async function deleteSkill(id: unknown) {
  return admin.remove(id);
}
export async function reorderSkills(ids: unknown) {
  return admin.reorder(ids);
}
export async function setSkillStatus(id: unknown, status: unknown) {
  return admin.setStatus(id, status);
}
