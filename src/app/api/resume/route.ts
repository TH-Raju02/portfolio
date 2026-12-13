import { getFile } from '@/lib/database/gridfs';
import { getCurrentSession } from '@/lib/auth/session';
import { resumeRepository } from '@/modules/resume/resume.repository';

export const runtime = 'nodejs';

/**
 * Public resume endpoint. Serves the active resume only when it is public.
 * The admin can preview a specific (possibly hidden) version with ?id=… — authorization checked here.
 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const id = url.searchParams.get('id');
  const download = url.searchParams.get('download') === '1';

  let resume;
  if (id) {
    if (!(await getCurrentSession())) return new Response('Not found', { status: 404 });
    resume = await resumeRepository.getById(id);
  } else {
    resume = await resumeRepository.getActive();
    if (resume?.visibility !== 'public') resume = null;
  }
  if (!resume) return new Response('Not found', { status: 404 });

  const file = await getFile('resumes', resume.fileId).catch(() => null);
  if (!file || file.contentType !== 'application/pdf') return new Response('Not found', { status: 404 });

  const safeName = resume.filename.replace(/[^a-zA-Z0-9._-]/g, '_');
  return new Response(new Uint8Array(file.data), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Length': String(file.length),
      'Content-Disposition': `${download ? 'attachment' : 'inline'}; filename="${safeName}"`,
      'Cache-Control': id ? 'private, no-store' : 'public, max-age=300',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
