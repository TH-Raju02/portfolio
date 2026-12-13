import { NextResponse } from 'next/server';
import { revalidateTag } from 'next/cache';
import sharp from 'sharp';
import { requireAdmin, UnauthorizedError } from '@/lib/auth/session';
import { audit } from '@/lib/crud/admin-action';
import { TAGS } from '@/lib/cache/tags';
import { putFile } from '@/lib/database/gridfs';
import { getImageStorage } from '@/lib/storage/image-storage';
import { detectFileType, hasBlockedExtension, IMAGE_TYPES, pdfLooksActive } from '@/lib/security/file-signature';
import { rateLimit } from '@/lib/security/rate-limit';
import { logError } from '@/lib/security/redact';
import { slugify } from '@/lib/utils';
import { resumeRepository } from '@/modules/resume/resume.repository';

export const runtime = 'nodejs';

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const MAX_PDF_BYTES = 10 * 1024 * 1024;
const MAX_REQUEST_BYTES = MAX_PDF_BYTES + 512 * 1024;

const json = (body: unknown, status = 200) => NextResponse.json(body, { status });

export async function POST(request: Request) {
  let session;
  try {
    session = await requireAdmin();
  } catch (err) {
    if (err instanceof UnauthorizedError) return json({ ok: false, error: 'Unauthorized' }, 401);
    throw err;
  }

  const limit = await rateLimit('upload', session.adminId, 60, 60 * 60);
  if (!limit.allowed) return json({ ok: false, error: 'Upload limit reached. Try again later.' }, 429);

  const declared = Number(request.headers.get('content-length') ?? '0');
  if (!declared || declared > MAX_REQUEST_BYTES) return json({ ok: false, error: 'File is too large' }, 413);

  try {
    const form = await request.formData();
    const kind = form.get('kind');
    const file = form.get('file');
    if (!(file instanceof File)) return json({ ok: false, error: 'No file received' }, 400);
    if (kind !== 'image' && kind !== 'resume') return json({ ok: false, error: 'Invalid upload kind' }, 400);
    if (!file.name || file.name.length > 200 || hasBlockedExtension(file.name)) {
      return json({ ok: false, error: 'This file type is not allowed' }, 415);
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const detected = detectFileType(buffer);
    const baseName = slugify(file.name.replace(/\.[^.]+$/, '')) || 'file';

    if (kind === 'image') {
      if (buffer.length > MAX_IMAGE_BYTES) return json({ ok: false, error: 'Images must be 5 MB or smaller' }, 413);
      if (!detected || !IMAGE_TYPES.includes(detected)) {
        return json({ ok: false, error: 'Only JPEG, PNG, WebP, GIF or AVIF images are allowed' }, 415);
      }
      // Re-encode: strips EXIF/GPS metadata and any appended payload; normalises orientation and size.
      const { data, info } = await sharp(buffer, { limitInputPixels: 40_000_000, animated: false })
        .rotate()
        .resize({ width: 2400, height: 2400, fit: 'inside', withoutEnlargement: true })
        .webp({ quality: 85 })
        .toBuffer({ resolveWithObject: true });
      const stored = await getImageStorage().upload(data, `${baseName}-${Date.now()}.webp`, {
        width: info.width,
        height: info.height,
        contentType: 'image/webp',
      });
      await audit({ kind: 'content', action: 'media.upload', entity: 'media', entityId: stored.id, summary: stored.provider });
      return json({ ok: true, image: stored });
    }

    // Resume (PDF)
    if (buffer.length > MAX_PDF_BYTES) return json({ ok: false, error: 'PDF must be 10 MB or smaller' }, 413);
    if (detected !== 'application/pdf') return json({ ok: false, error: 'Only PDF files are allowed' }, 415);
    if (pdfLooksActive(buffer)) {
      return json({ ok: false, error: 'This PDF contains scripts or embedded files and was rejected' }, 415);
    }
    const visibility = form.get('visibility') === 'hidden' ? 'hidden' : 'public';
    const filename = `${baseName}.pdf`;
    const fileId = await putFile('resumes', filename, buffer, { contentType: 'application/pdf' });
    const resume = await resumeRepository.createActive({ fileId, filename, size: buffer.length, visibility });
    revalidateTag(TAGS.resume, { expire: 0 });
    await audit({ kind: 'content', action: 'resume.upload', entity: 'resume', entityId: resume._id, summary: filename });
    return json({ ok: true, resume });
  } catch (err) {
    logError('upload', err);
    return json({ ok: false, error: 'Upload failed. Please try another file.' }, 500);
  }
}
