import { createCollectionRepository } from '@/lib/crud/collection-repository';
import { ProjectModel } from './project.model';
import type { ProjectData, ProjectItem } from './project.schema';

export const projectRepository = createCollectionRepository<ProjectData, ProjectItem>(ProjectModel);
