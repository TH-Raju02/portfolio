import { createCollectionRepository } from '@/lib/crud/collection-repository';
import { EducationModel } from './education.model';
import type { EducationData, EducationItem } from './education.schema';

export const educationRepository = createCollectionRepository<EducationData, EducationItem>(EducationModel);
