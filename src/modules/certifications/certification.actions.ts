'use server';

import { createCollectionAdmin } from '@/lib/crud/collection-admin';
import { TAGS } from '@/lib/cache/tags';
import { certificationRepository } from './certification.repository';
import { CertificationSchema } from './certification.schema';

const admin = createCollectionAdmin({
  entity: 'certification',
  schema: CertificationSchema,
  repo: certificationRepository,
  tag: TAGS.certifications,
  label: (d) => `${d.name} — ${d.issuer}`,
});

export async function saveCertification(input: unknown) {
  return admin.save(input);
}
export async function deleteCertification(id: unknown) {
  return admin.remove(id);
}
export async function reorderCertifications(ids: unknown) {
  return admin.reorder(ids);
}
export async function setCertificationStatus(id: unknown, status: unknown) {
  return admin.setStatus(id, status);
}
