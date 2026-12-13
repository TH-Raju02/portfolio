'use server';

import { z } from 'zod';
import { adminAction, audit } from '@/lib/crud/admin-action';
import { env } from '@/lib/env';
import { escapeHtml, sendMail } from '@/lib/email/mailer';
import { rateLimit } from '@/lib/security/rate-limit';
import { getClientIp, hashIp } from '@/lib/security/request';
import { logError } from '@/lib/security/redact';
import { fail, ok, zodFieldErrors, type ActionResult } from '@/lib/utils/action-result';
import { objectId } from '@/lib/validation/common';
import { contactRepository } from './contact.repository';
import { ContactSchema } from './contact.schema';

/** Public contact form submission: validated, rate-limited, spam-filtered, stored, then emailed. */
export async function submitContactMessage(input: unknown): Promise<ActionResult<null>> {
  try {
    const parsed = ContactSchema.safeParse(input);
    if (!parsed.success) return fail('Please fix the highlighted fields.', zodFieldErrors(parsed.error));
    const data = parsed.data;

    // Silently accept obvious bots so they learn nothing.
    if (data.website || (data.elapsedMs > 0 && data.elapsedMs < 2500)) return ok(null, 'Message sent');

    const ipHash = hashIp(await getClientIp());
    const [burst, daily] = await Promise.all([
      rateLimit('contact:burst', ipHash, 3, 10 * 60),
      rateLimit('contact:daily', ipHash, 10, 24 * 60 * 60),
    ]);
    if (!burst.allowed || !daily.allowed) {
      return fail('You have sent several messages recently. Please try again later or use WhatsApp.');
    }

    await contactRepository.create({
      name: data.name,
      email: data.email,
      subject: data.subject,
      message: data.message,
      ipHash,
    });

    const to = env().CONTACT_NOTIFY_EMAIL ?? env().ADMIN_EMAIL;
    if (to) {
      const subject = `Portfolio message: ${(data.subject || 'New message').replace(/[\r\n]+/g, ' ').slice(0, 120)}`;
      void sendMail({
        to,
        replyTo: data.email,
        subject,
        text: `From: ${data.name} <${data.email}>\n\n${data.message}`,
        html: `<p><strong>From:</strong> ${escapeHtml(data.name)} &lt;${escapeHtml(data.email)}&gt;</p><p style="white-space:pre-wrap">${escapeHtml(data.message)}</p>`,
      });
    }
    return ok(null, 'Message sent — thank you! I will get back to you soon.');
  } catch (err) {
    logError('contact.submit', err);
    return fail('Could not send your message right now. Please try WhatsApp or email instead.');
  }
}

export async function setMessageRead(id: unknown, read: unknown) {
  return adminAction<null>('contact.read', async () => {
    const p = z.object({ id: objectId, read: z.boolean() }).safeParse({ id, read });
    if (!p.success) return fail('Invalid request');
    if (!(await contactRepository.setRead(p.data.id, p.data.read))) return fail('Message not found');
    return ok(null);
  });
}

export async function deleteMessage(id: unknown) {
  return adminAction<null>('contact.delete', async () => {
    const p = objectId.safeParse(id);
    if (!p.success) return fail('Invalid id');
    if (!(await contactRepository.softDelete(p.data))) return fail('Message not found');
    await audit({ kind: 'content', action: 'contact.delete', entity: 'contact', entityId: p.data });
    return ok(null, 'Message deleted');
  });
}
