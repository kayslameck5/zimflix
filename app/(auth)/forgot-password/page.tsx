import type { Metadata } from 'next';
import Link from 'next/link';
import { ForgotPasswordForm } from '@/components/auth-forms';

export const metadata: Metadata = { title: 'Reset your password' };

export default function ForgotPasswordPage() {
  return (
    <div className="auth-page">
      <span className="eyebrow">Password help</span>
      <h1>Reset your password.</h1>
      <p className="auth-lede">Enter your account email address and we’ll send a reset link.</p>

      <ForgotPasswordForm />
      <p className="auth-switch">
        Need to verify an address? <Link href="/verify-email">Resend verification</Link>
      </p>
    </div>
  );
}
