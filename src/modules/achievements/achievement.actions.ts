'use server';

import { createCollectionAdmin } from '@/lib/crud/collection-admin';
import { TAGS } from '@/lib/cache/tags';
import { achievementRepository } from './achievement.repository';
import { AchievementSchema } from './achievement.schema';

const admin = createCollectionAdmin({
  entity: 'achievement',
  schema: AchievementSchema,
  repo: achievementRepository,
  tag: TAGS.achievements,
  label: (d) => d.title,
});

export async function saveAchievement(input: unknown) {
  return admin.save(input);
}
export async function deleteAchievement(id: unknown) {
  return admin.remove(id);
}
export async function reorderAchievements(ids: unknown) {
  return admin.reorder(ids);
}
export async function setAchievementStatus(id: unknown, status: unknown) {
  return admin.setStatus(id, status);
}
