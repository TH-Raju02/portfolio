import { createCollectionRepository } from '@/lib/crud/collection-repository';
import { SkillModel } from './skill.model';
import type { SkillData, SkillItem } from './skill.schema';

export const skillRepository = createCollectionRepository<SkillData, SkillItem>(SkillModel);
