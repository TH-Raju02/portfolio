import { redirect } from 'next/navigation';
import { AuthCard } from '@/components/admin/auth-card';
import { LoginForm } from '@/components/admin/auth-forms';
import { getCurrentSession } from '@/lib/auth/session';

export const metadata = { title: 'Sign in' };

export default async function LoginPage() {
  if (await getCurrentSession()) redirect('/admin/dashboard');
  return (
    <AuthCard title="Owner sign in" description="Private control center. Authorised access only.">
      <LoginForm />
    </AuthCard>
  );
}
