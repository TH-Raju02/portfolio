'use server';

import { createCollectionAdmin } from '@/lib/crud/collection-admin';
import { TAGS } from '@/lib/cache/tags';
import { socialRepository } from './social.repository';
import { SocialLinkSchema } from './social.schema';

const admin = createCollectionAdmin({
  entity: 'social',
  schema: SocialLinkSchema,
  repo: socialRepository,
  tag: TAGS.social,
  label: (d) => `${d.platform}: ${d.url}`,
});

export async function saveSocialLink(input: unknown) {
  return admin.save(input);
}
export async function deleteSocialLink(id: unknown) {
  return admin.remove(id);
}
export async function reorderSocialLinks(ids: unknown) {
  return admin.reorder(ids);
}
export async function setSocialLinkStatus(id: unknown, status: unknown) {
  return admin.setStatus(id, status);
}
