'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2, Loader2, Send } from 'lucide-react';
import { useState, type BaseSyntheticEvent } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Field, inputClass } from '@/components/forms/field';
import { submitContactMessage } from '@/modules/contact/contact.actions';
import { ContactSchema, type ContactInput } from '@/modules/contact/contact.schema';

export function ContactForm() {
  const [startedAt, setStartedAt] = useState(0);
  const [status, setStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ContactInput>({
    resolver: zodResolver(ContactSchema),
    defaultValues: { name: '', email: '', subject: '', message: '', website: '', elapsedMs: 0 },
  });

  // Event timestamps (ms since page load) measure how long the visitor spent on the form — bots submit instantly.
  async function onSubmit(values: ContactInput, event?: BaseSyntheticEvent) {
    setStatus(null);
    const elapsedMs = startedAt && event ? Math.round(event.timeStamp - startedAt) : 0;
    const res = await submitContactMessage({ ...values, elapsedMs });
    if (res.ok) {
      setStatus({ type: 'success', message: res.message ?? 'Message sent' });
      reset();
      setStartedAt(0);
    } else {
      setStatus({ type: 'error', message: res.error });
      for (const [k, v] of Object.entries(res.fieldErrors ?? {})) setError(k as keyof ContactInput, { message: v });
    }
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      onFocus={(e) => {
        if (!startedAt) setStartedAt(e.timeStamp);
      }}
      noValidate
      className="grid gap-5"
      aria-describedby={status ? 'contact-status' : undefined}
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Your name" error={errors.name?.message} required>
          {(id, describedBy) => (
            <input id={id} aria-describedby={describedBy} autoComplete="name" className={inputClass} {...register('name')} />
          )}
        </Field>
        <Field label="Email" error={errors.email?.message} required>
          {(id, describedBy) => (
            <input id={id} type="email" aria-describedby={describedBy} autoComplete="email" className={inputClass} {...register('email')} />
          )}
        </Field>
      </div>
      <Field label="Subject" error={errors.subject?.message}>
        {(id, describedBy) => <input id={id} aria-describedby={describedBy} className={inputClass} {...register('subject')} />}
      </Field>
      <Field label="Message" error={errors.message?.message} required>
        {(id, describedBy) => (
          <textarea id={id} rows={6} aria-describedby={describedBy} className={`${inputClass} resize-y`} {...register('message')} />
        )}
      </Field>

      {/* Honeypot — hidden from people and assistive tech. */}
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Website
          <input tabIndex={-1} autoComplete="off" {...register('website')} />
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit" size="lg" disabled={isSubmitting}>
          {isSubmitting ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
          {isSubmitting ? 'Sending…' : 'Send message'}
        </Button>
        {status && (
          <p
            id="contact-status"
            role={status.type === 'error' ? 'alert' : 'status'}
            className={status.type === 'success' ? 'flex items-center gap-2 text-sm text-success' : 'text-sm text-danger'}
          >
            {status.type === 'success' && <CheckCircle2 size={16} />} {status.message}
          </p>
        )}
      </div>
    </form>
  );
}
