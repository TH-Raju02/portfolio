import { createCollectionRepository } from '@/lib/crud/collection-repository';
import { ExperienceModel } from './experience.model';
import type { ExperienceData, ExperienceItem } from './experience.schema';

export const experienceRepository = createCollectionRepository<ExperienceData, ExperienceItem>(ExperienceModel);
