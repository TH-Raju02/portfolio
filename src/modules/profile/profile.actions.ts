'use server';

import { updateTag } from 'next/cache';
import { adminAction, audit } from '@/lib/crud/admin-action';
import { TAGS } from '@/lib/cache/tags';
import { fail, ok, zodFieldErrors } from '@/lib/utils/action-result';
import { profileRepository } from './profile.repository';
import { ProfileSchema, type Profile } from './profile.schema';

export async function updateProfile(input: unknown) {
  return adminAction<Profile>('profile.update', async () => {
    const parsed = ProfileSchema.safeParse(input);
    if (!parsed.success) return fail('Please fix the highlighted fields.', zodFieldErrors(parsed.error));
    const profile = await profileRepository.upsert(parsed.data);
    updateTag(TAGS.profile);
    await audit({ kind: 'content', action: 'profile.update', entity: 'profile', summary: parsed.data.name });
    return ok(profile, 'Profile saved');
  });
}
