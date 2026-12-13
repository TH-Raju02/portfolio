import { describe, expect, it } from 'vitest';
import { detectFileType, hasBlockedExtension, pdfLooksActive } from '@/lib/security/file-signature';
import { redact } from '@/lib/security/redact';
import { generateToken, hashToken, safeEqual } from '@/lib/auth/tokens';
import { hashPassword, verifyPassword } from '@/lib/auth/password';
import { buildWhatsAppUrl } from '@/lib/whatsapp';
import { safeJsonLd, slugify } from '@/lib/utils';
import { normalizeTrackedPath } from '@/modules/analytics/analytics.service';

describe('file signatures', () => {
  it('detects real types from magic bytes, not names', () => {
    expect(detectFileType(Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0]))).toBe('image/jpeg');
    expect(detectFileType(Buffer.from('%PDF-1.7\n.........'))).toBe('application/pdf');
    expect(detectFileType(Buffer.from('<html><script>x</script></html>'))).toBeNull();
    expect(detectFileType(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"/>'))).toBeNull();
    expect(detectFileType(Buffer.from([1, 2]))).toBeNull();
  });
  it('blocks dangerous extensions including double extensions', () => {
    for (const f of ['a.exe', 'x.svg', 'cv.pdf.html', 'run.PS1', 'x.php']) expect(hasBlockedExtension(f)).toBe(true);
    for (const f of ['photo.jpg', 'resume.pdf']) expect(hasBlockedExtension(f)).toBe(false);
  });
  it('flags active PDFs', () => {
    expect(pdfLooksActive(Buffer.from('%PDF-1.4 << /OpenAction << /S /JavaScript /JS (x) >> >>'))).toBe(true);
    expect(pdfLooksActive(Buffer.from('%PDF-1.4 << /Launch /F (cmd.exe) >>'))).toBe(true);
    expect(pdfLooksActive(Buffer.from('%PDF-1.4 << /Type /Catalog /Pages 2 0 R >>'))).toBe(false);
  });
});

describe('tokens and passwords', () => {
  it('generates unique 256-bit tokens and hashes them deterministically', () => {
    const a = generateToken();
    expect(a).not.toBe(generateToken());
    expect(Buffer.from(a, 'base64url')).toHaveLength(32);
    expect(hashToken(a)).toMatch(/^[a-f0-9]{64}$/);
    expect(safeEqual('abc', 'abc')).toBe(true);
    expect(safeEqual('abc', 'abd')).toBe(false);
  });
  it('hashes with Argon2id and verifies', async () => {
    const h = await hashPassword('Correct-Horse-9!');
    expect(h.startsWith('$argon2id$')).toBe(true);
    expect(await verifyPassword(h, 'Correct-Horse-9!')).toBe(true);
    expect(await verifyPassword(h, 'wrong')).toBe(false);
    expect(await verifyPassword('not-a-hash', 'x')).toBe(false);
  });
});

describe('redaction', () => {
  it('masks secrets and emails in log payloads', () => {
    const out = JSON.stringify(redact({ password: 'p', nested: { apiKey: 'k', sessionToken: 't' }, note: 'mail me at someone@example.com' }));
    expect(out).not.toMatch(/"p"|"k"|"t"|someone@/);
    expect(out).toContain('s***@example.com');
  });
});

describe('WhatsApp', () => {
  it('builds wa.me links with digits only and an encoded message', () => {
    expect(buildWhatsAppUrl('+880 1841-553543', 'Hi Raju & team')).toBe('https://wa.me/8801841553543?text=Hi%20Raju%20%26%20team');
    expect(buildWhatsAppUrl('+8801841553543')).toBe('https://wa.me/8801841553543');
    expect(buildWhatsAppUrl('123')).toBeNull();
  });
});

describe('output encoding', () => {
  it('safeJsonLd cannot break out of a script element', () => {
    const s = safeJsonLd({ name: '</script><script>alert(1)</script>', x: `a${String.fromCharCode(0x2028)}b` });
    expect(s).not.toContain('<');
    expect(s).not.toContain('>');
    expect(JSON.parse(s).name).toBe('</script><script>alert(1)</script>');
  });
  it('slugify and tracked paths are restricted', () => {
    expect(slugify('  Hello, World! 2026 ')).toBe('hello-world-2026');
    expect(normalizeTrackedPath('/projects/foo?x=1')).toBe('/projects/foo');
    expect(normalizeTrackedPath('/admin/dashboard')).toBeNull();
    expect(normalizeTrackedPath('/api/health')).toBeNull();
    expect(normalizeTrackedPath('javascript:alert(1)')).toBeNull();
    expect(normalizeTrackedPath('/<script>')).toBeNull();
  });
});
