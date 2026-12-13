import { AuthCard } from '@/components/admin/auth-card';
import { ForgotPasswordForm } from '@/components/admin/auth-forms';

export const metadata = { title: 'Forgot password' };

export default function ForgotPasswordPage() {
  return (
    <AuthCard title="Reset password" description="A single-use link (valid 30 minutes) will be sent to the owner's recovery email.">
      <ForgotPasswordForm />
    </AuthCard>
  );
}
