/** Strips everything except digits, as required by WhatsApp click-to-chat. */
export function normalizeWhatsAppNumber(input: string): string {
  return input.replace(/\D/g, '');
}

/**
 * Builds an official click-to-chat URL: https://wa.me/<number>?text=<urlencoded>
 * Works on mobile (opens the app) and desktop (WhatsApp Web / Desktop).
 */
export function buildWhatsAppUrl(number: string, message?: string): string | null {
  const digits = normalizeWhatsAppNumber(number);
  if (digits.length < 8 || digits.length > 15) return null;
  const text = message?.trim();
  return `https://wa.me/${digits}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
}
