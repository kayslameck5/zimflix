import type { Metadata } from 'next';
import Link from 'next/link';
import { ResetPasswordForm } from '@/components/auth-forms';

export const metadata: Metadata = { title: 'Choose a new password' };

export default function ResetPasswordPage() {
  return (
    <div className="auth-page">
      <span className="eyebrow">Account security</span>
      <h1>Choose a new password.</h1>
      <p className="auth-lede">Open the reset link sent to your email, then choose a new password.</p>

      <ResetPasswordForm />
      <p className="auth-switch">
        <Link href="/forgot-password">Request a new reset link</Link> · <Link href="/login">Back to sign in</Link>
      </p>
    </div>
  );
}
