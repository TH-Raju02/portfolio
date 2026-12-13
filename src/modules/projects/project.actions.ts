'use server';

import { createCollectionAdmin } from '@/lib/crud/collection-admin';
import { TAGS } from '@/lib/cache/tags';
import { projectRepository } from './project.repository';
import { ProjectSchema } from './project.schema';

const admin = createCollectionAdmin({
  entity: 'project',
  schema: ProjectSchema,
  repo: projectRepository,
  tag: TAGS.projects,
  label: (d) => d.name,
  async beforeSave(data, id) {
    const existing = await projectRepository.findOne({ slug: data.slug });
    if (existing && existing._id !== id) return 'Another project already uses this slug';
    return null;
  },
});

export async function saveProject(input: unknown) {
  return admin.save(input);
}
export async function deleteProject(id: unknown) {
  return admin.remove(id);
}
export async function reorderProjects(ids: unknown) {
  return admin.reorder(ids);
}
export async function setProjectStatus(id: unknown, status: unknown) {
  return admin.setStatus(id, status);
}
