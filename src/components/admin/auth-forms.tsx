'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, KeyRound, Loader2, LogIn, Mail } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Field, inputClass } from '@/components/forms/field';
import { forgotPasswordAction, loginAction, resetPasswordAction } from '@/modules/auth/auth.actions';
import {
  ForgotPasswordSchema,
  LoginSchema,
  ResetPasswordSchema,
  type ForgotPasswordInput,
  type LoginInput,
  type ResetPasswordInput,
} from '@/modules/auth/auth.schema';

function Alert({ tone, children }: { tone: 'error' | 'success'; children: React.ReactNode }) {
  return (
    <p
      role={tone === 'error' ? 'alert' : 'status'}
      className={`rounded-xl border px-4 py-3 text-sm ${tone === 'error' ? 'border-danger/30 bg-danger/10 text-danger' : 'border-success/30 bg-success/10 text-success'}`}
    >
      {children}
    </p>
  );
}

function PasswordInput({ id, describedBy, autoComplete, ...rest }: React.InputHTMLAttributes<HTMLInputElement> & { describedBy?: string }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input id={id} type={show ? 'text' : 'password'} autoComplete={autoComplete} aria-describedby={describedBy} className={`${inputClass} pr-11`} {...rest} />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        className="absolute inset-y-0 right-0 grid w-11 place-items-center text-muted hover:text-fg"
        aria-label={show ? 'Hide password' : 'Show password'}
      >
        {show ? <EyeOff size={16} /> : <Eye size={16} />}
      </button>
    </div>
  );
}

export function LoginForm() {
  const router = useRouter();
  const [error, setErr] = useState('');
  const { register, handleSubmit, formState } = useForm<LoginInput>({ resolver: zodResolver(LoginSchema), defaultValues: { email: '', password: '' } });

  const onSubmit = handleSubmit(async (values) => {
    setErr('');
    const res = await loginAction(values);
    if (res.ok) {
      router.replace('/admin/dashboard');
      router.refresh();
    } else setErr(res.error);
  });

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      {error && <Alert tone="error">{error}</Alert>}
      <Field label="Email" error={formState.errors.email?.message}>
        {(id, d) => <input id={id} type="email" autoComplete="username" aria-describedby={d} className={inputClass} {...register('email')} />}
      </Field>
      <Field label="Password" error={formState.errors.password?.message}>
        {(id, d) => <PasswordInput id={id} describedBy={d} autoComplete="current-password" {...register('password')} />}
      </Field>
      <Button type="submit" size="lg" className="w-full" disabled={formState.isSubmitting}>
        {formState.isSubmitting ? <Loader2 size={18} className="animate-spin" /> : <LogIn size={18} />} Sign in
      </Button>
      <p className="text-center text-sm">
        <Link href="/admin/forgot-password" className="text-muted hover:text-fg">
          Forgot password?
        </Link>
      </p>
    </form>
  );
}

export function ForgotPasswordForm() {
  const [message, setMessage] = useState('');
  const { register, handleSubmit, formState } = useForm<ForgotPasswordInput>({ resolver: zodResolver(ForgotPasswordSchema), defaultValues: { email: '' } });
  const onSubmit = handleSubmit(async (values) => {
    const res = await forgotPasswordAction(values);
    setMessage(res.ok ? (res.message ?? '') : res.error);
  });
  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      {message && <Alert tone="success">{message}</Alert>}
      <Field label="Owner email" error={formState.errors.email?.message}>
        {(id, d) => <input id={id} type="email" autoComplete="username" aria-describedby={d} className={inputClass} {...register('email')} />}
      </Field>
      <Button type="submit" size="lg" className="w-full" disabled={formState.isSubmitting}>
        {formState.isSubmitting ? <Loader2 size={18} className="animate-spin" /> : <Mail size={18} />} Send reset link
      </Button>
      <p className="text-center text-sm">
        <Link href="/admin/login" className="text-muted hover:text-fg">
          Back to sign in
        </Link>
      </p>
    </form>
  );
}

export function ResetPasswordForm({ token }: { token: string }) {
  const router = useRouter();
  const [state, setState] = useState<{ tone: 'error' | 'success'; text: string } | null>(null);
  const { register, handleSubmit, formState } = useForm<ResetPasswordInput>({
    resolver: zodResolver(ResetPasswordSchema),
    defaultValues: { token, newPassword: '', confirmPassword: '' },
  });
  const onSubmit = handleSubmit(async (values) => {
    const res = await resetPasswordAction(values);
    if (res.ok) {
      setState({ tone: 'success', text: res.message ?? 'Password updated' });
      setTimeout(() => router.replace('/admin/login'), 1800);
    } else setState({ tone: 'error', text: res.error });
  });
  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      {state && <Alert tone={state.tone}>{state.text}</Alert>}
      <input type="hidden" {...register('token')} />
      <Field label="New password" error={formState.errors.newPassword?.message} hint="12+ characters with upper & lower case, a number and a symbol.">
        {(id, d) => <PasswordInput id={id} describedBy={d} autoComplete="new-password" {...register('newPassword')} />}
      </Field>
      <Field label="Confirm new password" error={formState.errors.confirmPassword?.message}>
        {(id, d) => <PasswordInput id={id} describedBy={d} autoComplete="new-password" {...register('confirmPassword')} />}
      </Field>
      <Button type="submit" size="lg" className="w-full" disabled={formState.isSubmitting || state?.tone === 'success'}>
        {formState.isSubmitting ? <Loader2 size={18} className="animate-spin" /> : <KeyRound size={18} />} Set new password
      </Button>
    </form>
  );
}
