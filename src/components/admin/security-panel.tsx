'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { KeyRound, Loader2, LogOut, Monitor } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { Field, inputClass } from '@/components/forms/field';
import { Button } from '@/components/ui/button';
import { Badge, GlassCard } from '@/components/ui/primitives';
import { formatDateTime } from '@/lib/utils';
import { changePasswordAction, revokeOtherSessionsAction, revokeSessionAction } from '@/modules/auth/auth.actions';
import { ChangePasswordSchema, type ChangePasswordInput } from '@/modules/auth/auth.schema';
import { toast, toastResult } from './toast';

export type SessionView = { id: string; current: boolean; device: string; createdAt: string; lastSeenAt: string; expiresAt: string };

export function ChangePasswordForm() {
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ChangePasswordInput>({
    resolver: zodResolver(ChangePasswordSchema),
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
  });

  const submit = handleSubmit(async (values) => {
    const res = await changePasswordAction(values);
    if (res.ok) {
      toast('success', res.message ?? 'Password changed');
      reset();
    } else {
      toast('error', res.error);
      for (const [k, message] of Object.entries(res.fieldErrors ?? {})) setError(k as keyof ChangePasswordInput, { message });
    }
  });

  return (
    <GlassCard border={false} className="p-6">
      <h2 className="flex items-center gap-2 font-display font-semibold">
        <KeyRound size={18} className="text-cyan" aria-hidden /> Change password
      </h2>
      <p className="mt-1 text-sm text-muted">At least 12 characters with upper- and lower-case letters, a number and a symbol. Every other session is signed out afterwards.</p>
      <form onSubmit={submit} noValidate className="mt-5 grid gap-4 sm:grid-cols-3">
        <Field label="Current password" error={errors.currentPassword?.message} required>
          {(id, d) => <input id={id} type="password" autoComplete="current-password" aria-describedby={d} {...register('currentPassword')} aria-invalid={Boolean(errors.currentPassword)} className={inputClass} />}
        </Field>
        <Field label="New password" error={errors.newPassword?.message} required>
          {(id, d) => <input id={id} type="password" autoComplete="new-password" aria-describedby={d} {...register('newPassword')} aria-invalid={Boolean(errors.newPassword)} className={inputClass} />}
        </Field>
        <Field label="Confirm new password" error={errors.confirmPassword?.message} required>
          {(id, d) => <input id={id} type="password" autoComplete="new-password" aria-describedby={d} {...register('confirmPassword')} aria-invalid={Boolean(errors.confirmPassword)} className={inputClass} />}
        </Field>
        <div className="sm:col-span-3 flex justify-end">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting && <Loader2 size={16} className="animate-spin" />} Update password
          </Button>
        </div>
      </form>
    </GlassCard>
  );
}

export function SessionsList({ sessions }: { sessions: SessionView[] }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const others = sessions.filter((s) => !s.current).length;

  const run = (fn: () => Promise<Parameters<typeof toastResult>[0]>) =>
    start(async () => {
      const res = await fn();
      toastResult(res);
      if (res.ok) router.refresh();
    });

  return (
    <GlassCard border={false} className="p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 font-display font-semibold">
          <Monitor size={18} className="text-cyan" aria-hidden /> Active sessions
        </h2>
        <Button size="sm" variant="outline" disabled={pending || others === 0} onClick={() => run(() => revokeOtherSessionsAction())}>
          <LogOut size={14} /> Sign out all other sessions
        </Button>
      </div>
      <ul className="mt-4 divide-y divide-line">
        {sessions.map((s) => (
          <li key={s.id} className="flex flex-wrap items-center gap-3 py-3">
            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-2 text-sm">
                <span className="truncate">{s.device}</span>
                {s.current && <Badge tone="success">This device</Badge>}
              </p>
              <p className="text-xs text-muted">
                Signed in {formatDateTime(s.createdAt)} · last active {formatDateTime(s.lastSeenAt)} · expires {formatDateTime(s.expiresAt)}
              </p>
            </div>
            {!s.current && (
              <Button size="sm" variant="ghost" disabled={pending} onClick={() => run(() => revokeSessionAction(s.id))}>
                Sign out
              </Button>
            )}
          </li>
        ))}
      </ul>
    </GlassCard>
  );
}
