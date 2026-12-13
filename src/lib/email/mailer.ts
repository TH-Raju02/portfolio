import 'server-only';
import nodemailer, { type Transporter } from 'nodemailer';
import { env } from '@/lib/env';
import { logError } from '@/lib/security/redact';

export type MailMessage = { to: string; subject: string; text: string; html?: string; replyTo?: string };

let transporter: Transporter | null = null;

export function isEmailConfigured(): boolean {
  const e = env();
  return Boolean(e.SMTP_HOST && e.SMTP_USER && e.SMTP_PASS);
}

function getTransporter(): Transporter | null {
  if (!isEmailConfigured()) return null;
  if (!transporter) {
    const e = env();
    transporter = nodemailer.createTransport({
      host: e.SMTP_HOST,
      port: e.SMTP_PORT,
      secure: e.SMTP_SECURE,
      auth: { user: e.SMTP_USER, pass: e.SMTP_PASS },
      requireTLS: !e.SMTP_SECURE,
    });
  }
  return transporter;
}

/**
 * Sends an email. When SMTP is not configured:
 *  - development: prints the message to the server console (so reset links can be tested locally)
 *  - production: returns false (callers decide how to degrade)
 */
export async function sendMail(msg: MailMessage): Promise<boolean> {
  const t = getTransporter();
  if (!t) {
    if (env().NODE_ENV !== 'production') {
      console.info(`\n──── [dev mail — SMTP not configured] ────\nTo: ${msg.to}\nSubject: ${msg.subject}\n\n${msg.text}\n────────────────────────────────────────\n`);
      return true;
    }
    return false;
  }
  try {
    await t.sendMail({ from: env().SMTP_FROM, ...msg });
    return true;
  } catch (err) {
    logError('mail', err);
    return false;
  }
}

export function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
}
