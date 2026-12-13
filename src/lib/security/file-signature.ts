/**
 * Detects the real file type from its leading bytes ("magic numbers").
 * The client-supplied MIME type and extension are never trusted on their own.
 */
export type DetectedType = 'image/jpeg' | 'image/png' | 'image/webp' | 'image/gif' | 'image/avif' | 'application/pdf';

export function detectFileType(buf: Buffer): DetectedType | null {
  if (buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'image/jpeg';
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'image/png';
  if (buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') return 'image/webp';
  if (buf.toString('ascii', 0, 6) === 'GIF87a' || buf.toString('ascii', 0, 6) === 'GIF89a') return 'image/gif';
  if (buf.toString('ascii', 4, 8) === 'ftyp') {
    const brand = buf.toString('ascii', 8, 12);
    if (brand === 'avif' || brand === 'avis') return 'image/avif';
  }
  if (buf.toString('ascii', 0, 5) === '%PDF-') return 'application/pdf';
  return null;
}

export const IMAGE_TYPES: DetectedType[] = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'];

const BLOCKED_EXTENSIONS = /\.(exe|dll|bat|cmd|com|msi|sh|ps1|js|mjs|cjs|jar|vbs|scr|php|py|rb|pl|html?|svg|xml)$/i;

export function hasBlockedExtension(filename: string): boolean {
  return BLOCKED_EXTENSIONS.test(filename);
}

/** Rejects PDFs that embed JavaScript or auto-launch actions. */
export function pdfLooksActive(buf: Buffer): boolean {
  const text = buf.toString('latin1');
  return /\/(JavaScript|JS|Launch|EmbeddedFile|OpenAction\s*<<[^>]*\/JS)\b/.test(text);
}
