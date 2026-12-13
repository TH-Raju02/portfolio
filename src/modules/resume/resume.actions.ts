'use server';

import { updateTag } from 'next/cache';
import { z } from 'zod';
import { adminAction, audit } from '@/lib/crud/admin-action';
import { TAGS } from '@/lib/cache/tags';
import { deleteFile } from '@/lib/database/gridfs';
import { fail, ok } from '@/lib/utils/action-result';
import { objectId } from '@/lib/validation/common';
import { resumeRepository } from './resume.repository';

export async function setResumeVisibility(id: unknown, visibility: unknown) {
  return adminAction<null>('resume.visibility', async () => {
    const p = z.object({ id: objectId, visibility: z.enum(['public', 'hidden']) }).safeParse({ id, visibility });
    if (!p.success) return fail('Invalid request');
    if (!(await resumeRepository.setVisibility(p.data.id, p.data.visibility))) return fail('Resume not found');
    updateTag(TAGS.resume);
    await audit({ kind: 'content', action: 'resume.visibility', entity: 'resume', entityId: p.data.id, summary: p.data.visibility });
    return ok(null, p.data.visibility === 'public' ? 'Resume is now public' : 'Resume hidden');
  });
}

export async function activateResume(id: unknown) {
  return adminAction<null>('resume.activate', async () => {
    const p = objectId.safeParse(id);
    if (!p.success) return fail('Invalid id');
    if (!(await resumeRepository.activate(p.data))) return fail('Resume not found');
    updateTag(TAGS.resume);
    await audit({ kind: 'content', action: 'resume.activate', entity: 'resume', entityId: p.data });
    return ok(null, 'Active resume updated');
  });
}

export async function deleteResume(id: unknown) {
  return adminAction<null>('resume.delete', async () => {
    const p = objectId.safeParse(id);
    if (!p.success) return fail('Invalid id');
    const removed = await resumeRepository.softDelete(p.data);
    if (!removed) return fail('Resume not found');
    await deleteFile('resumes', removed.fileId);
    updateTag(TAGS.resume);
    await audit({ kind: 'content', action: 'resume.delete', entity: 'resume', entityId: p.data });
    return ok(null, 'Resume deleted');
  });
}
