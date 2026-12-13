import { z } from 'zod';

/** Trims and collapses control characters; rejects nothing by itself. */
const clean = (v: unknown) => (typeof v === 'string' ? v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim() : v);

export const shortText = (max = 120) => z.preprocess(clean, z.string().max(max));
export const requiredText = (max = 120, label = 'This field') =>
  z.preprocess(clean, z.string().min(1, `${label} is required`).max(max));
export const longText = (max = 5000) => z.preprocess(clean, z.string().max(max));

/** Only http(s) URLs — blocks javascript:, data:, vbscript: and other dangerous schemes. */
export const safeUrl = z.preprocess(
  clean,
  z
    .string()
    .max(2048)
    .refine((v) => {
      if (v === '') return true;
      try {
        const u = new URL(v);
        return u.protocol === 'https:' || u.protocol === 'http:';
      } catch {
        return false;
      }
    }, 'Enter a valid http(s) URL'),
);

/** Internal path (e.g. /api/media/…) or http(s) URL. */
export const imageUrl = z.preprocess(
  clean,
  z
    .string()
    .max(2048)
    .refine((v) => {
      if (v === '') return true;
      if (/^\/api\/media\/[a-f0-9]{24}$/.test(v) || /^\/images\/[\w./-]+$/.test(v)) return true;
      try {
        const u = new URL(v);
        return u.protocol === 'https:';
      } catch {
        return false;
      }
    }, 'Invalid image URL'),
);

export const ImageRefSchema = z.object({
  url: imageUrl,
  provider: z.enum(['imgbb', 'gridfs', 'static']).default('static'),
  id: shortText(64).default(''),
  width: z.coerce.number().int().min(0).max(20000).default(0),
  height: z.coerce.number().int().min(0).max(20000).default(0),
  deleteUrl: safeUrl.optional(),
});
export type ImageRef = z.output<typeof ImageRefSchema>;

export const optionalImage = ImageRefSchema.nullable().optional().default(null);

/** "YYYY-MM" month value (or empty). */
export const monthString = z.preprocess(
  clean,
  z.string().regex(/^(\d{4}-(0[1-9]|1[0-2]))?$/, 'Use the YYYY-MM format'),
);

export const yearString = z.preprocess(clean, z.string().regex(/^(\d{4})?$/, 'Use a 4-digit year'));

export const stringList = (maxItems = 30, maxLen = 300) =>
  z
    .array(shortText(maxLen))
    .max(maxItems)
    .transform((arr) => arr.filter((s) => s.length > 0));

export const STATUS = ['draft', 'published'] as const;
export const statusSchema = z.enum(STATUS).default('published');

export const objectId = z.string().regex(/^[a-f0-9]{24}$/, 'Invalid id');

export const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Use a #RRGGBB colour');

/** Fields shared by every orderable, publishable collection item. */
export const collectionBase = {
  status: statusSchema,
  sample: z.boolean().default(false),
};
