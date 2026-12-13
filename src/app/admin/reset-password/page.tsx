import Link from 'next/link';
import { AuthCard } from '@/components/admin/auth-card';
import { ResetPasswordForm } from '@/components/admin/auth-forms';

export const metadata = { title: 'Choose a new password', referrer: 'no-referrer' as const };

export default async function ResetPasswordPage(props: PageProps<'/admin/reset-password'>) {
  const { token } = await props.searchParams;
  const value = typeof token === 'string' && /^[A-Za-z0-9_-]{20,200}$/.test(token) ? token : null;
  return (
    <AuthCard title="Choose a new password" description="All existing sessions will be signed out.">
      {value ? (
        <ResetPasswordForm token={value} />
      ) : (
        <p className="text-center text-sm text-muted">
          This reset link is invalid.{' '}
          <Link href="/admin/forgot-password" className="text-accent hover:underline">
            Request a new one
          </Link>
        </p>
      )}
    </AuthCard>
  );
}
