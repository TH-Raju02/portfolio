import 'server-only';
import { z } from 'zod';
import { env } from '@/lib/env';
import { deleteFile, putFile } from '@/lib/database/gridfs';
import type { ImageStorage, StoredImage } from './types';

/** Images stored in MongoDB GridFS and served from /api/media/<id>. Zero external dependencies. */
export const gridFsImageStorage: ImageStorage = {
  name: 'gridfs',
  async upload(data, filename, meta) {
    const id = await putFile('media', filename, data, { contentType: meta.contentType, width: meta.width, height: meta.height });
    return { url: `/api/media/${id}`, provider: 'gridfs', id, width: meta.width, height: meta.height };
  },
  async remove(image) {
    await deleteFile('media', image.id);
  },
};

const ImgbbResponse = z.object({
  success: z.literal(true),
  data: z.object({
    id: z.string(),
    url: z.url(),
    display_url: z.url().optional(),
    delete_url: z.url().optional(),
    width: z.coerce.number(),
    height: z.coerce.number(),
  }),
});

/** imgbb (https://api.imgbb.com). The API key is server-only and never sent to the browser. */
function createImgbbStorage(apiKey: string): ImageStorage {
  return {
    name: 'imgbb',
    async upload(data, filename) {
      const body = new FormData();
      body.set('image', data.toString('base64'));
      body.set('name', filename.replace(/\.[^.]+$/, ''));
      const res = await fetch(`https://api.imgbb.com/1/upload?key=${encodeURIComponent(apiKey)}`, {
        method: 'POST',
        body,
        signal: AbortSignal.timeout(30_000),
        cache: 'no-store',
      });
      if (!res.ok) throw new Error(`imgbb upload failed with status ${res.status}`);
      const parsed = ImgbbResponse.safeParse(await res.json());
      if (!parsed.success) throw new Error('imgbb returned an unexpected response');
      const d = parsed.data.data;
      const url = new URL(d.url);
      if (url.protocol !== 'https:' || url.hostname !== 'i.ibb.co') throw new Error('imgbb returned an untrusted URL');
      return { url: d.url, provider: 'imgbb', id: d.id, width: d.width, height: d.height, deleteUrl: d.delete_url };
    },
    async remove() {
      // imgbb offers no deletion API; the owner can use the stored deleteUrl manually.
    },
  };
}

export function getImageStorage(): ImageStorage {
  const key = env().IMGBB_API_KEY;
  return key ? createImgbbStorage(key) : gridFsImageStorage;
}

export async function removeImage(image: Pick<StoredImage, 'id' | 'provider'> | null | undefined) {
  if (!image?.id) return;
  if (image.provider === 'gridfs') await gridFsImageStorage.remove(image);
}
