'use server';

import { createCollectionAdmin } from '@/lib/crud/collection-admin';
import { TAGS } from '@/lib/cache/tags';
import { serviceRepository } from './service.repository';
import { ServiceSchema } from './service.schema';

const admin = createCollectionAdmin({
  entity: 'service',
  schema: ServiceSchema,
  repo: serviceRepository,
  tag: TAGS.services,
  label: (d) => d.title,
});

export async function saveService(input: unknown) {
  return admin.save(input);
}
export async function deleteService(id: unknown) {
  return admin.remove(id);
}
export async function reorderServices(ids: unknown) {
  return admin.reorder(ids);
}
export async function setServiceStatus(id: unknown, status: unknown) {
  return admin.setStatus(id, status);
}
