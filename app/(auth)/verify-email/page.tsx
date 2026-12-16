import type { Metadata } from 'next';
import Link from 'next/link';
import { MailCheck } from 'lucide-react';
import { ResendVerificationForm } from '@/components/auth-forms';

export const metadata: Metadata = { title: 'Verify your email' };

export default function VerifyEmailPage() {
  return (
    <div className="auth-page">
      <span className="eyebrow">Email verification</span>
      <h1>Check your inbox.</h1>
      <p className="auth-lede">Open the verification link in your email, then return to sign in.</p>

      <div className="auth-icon-block">
        <MailCheck size={26} />
        <div>
          <h2>Nothing arrived?</h2>
          <p>Check spam, confirm the address used at registration, and request another verification message below.</p>
        </div>
      </div>

      <ResendVerificationForm />
      <p className="auth-switch">
        Already verified? <Link href="/login">Sign in</Link>
      </p>
    </div>
  );
}
