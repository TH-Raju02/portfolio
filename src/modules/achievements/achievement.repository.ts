import { createCollectionRepository } from '@/lib/crud/collection-repository';
import { AchievementModel } from './achievement.model';
import type { AchievementData, AchievementItem } from './achievement.schema';

export const achievementRepository = createCollectionRepository<AchievementData, AchievementItem>(AchievementModel);
