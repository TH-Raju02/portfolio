import { getFile } from '@/lib/database/gridfs';
import { IMAGE_TYPES, type DetectedType } from '@/lib/security/file-signature';

export const runtime = 'nodejs';

/** Serves images stored in GridFS. Only image content types are ever served from this route. */
export async function GET(_req: Request, ctx: RouteContext<'/api/media/[id]'>) {
  const { id } = await ctx.params;
  if (!/^[a-f0-9]{24}$/.test(id)) return new Response('Not found', { status: 404 });
  const file = await getFile('media', id).catch(() => null);
  if (!file || !IMAGE_TYPES.includes(file.contentType as DetectedType)) return new Response('Not found', { status: 404 });
  return new Response(new Uint8Array(file.data), {
    headers: {
      'Content-Type': file.contentType,
      'Content-Length': String(file.length),
      'Cache-Control': 'public, max-age=31536000, immutable',
      'Content-Disposition': 'inline',
      'X-Content-Type-Options': 'nosniff',
      'Content-Security-Policy': "default-src 'none'; img-src 'self'; sandbox",
    },
  });
}
