import type { Metadata } from 'next';
import Link from 'next/link';
import { Info } from 'lucide-react';
import { LoginForm } from '@/components/auth-forms';
import { safeNextPath } from '@/lib/utils';

export const metadata: Metadata = { title: 'Sign in' };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string; message?: string }>;
}) {
  const params = await searchParams;
  const next = safeNextPath(params.next);

  return (
    <div className="auth-page">
      <span className="eyebrow">Welcome back</span>
      <h1>Sign in to Zimflix.</h1>
      <p className="auth-lede">Sign in with the email and password attached to your Zimflix account.</p>

      {params.error && (
        <div className="notice notice-warn">
          <Info size={18} aria-hidden="true" />
          <div>
            <strong>Sign-in link problem</strong>
            <p>{params.error}</p>
          </div>
        </div>
      )}
      {params.message && (
        <div className="notice notice-info">
          <Info size={18} aria-hidden="true" />
          <div>
            <p>{params.message}</p>
          </div>
        </div>
      )}

      <LoginForm next={next} />

      <div className="auth-divider">
        <span>New or returning?</span>
      </div>
      <div className="auth-secondary-actions">
        <Link className="btn btn-secondary btn-block" href="/register">
          Create an account
        </Link>
        <Link className="auth-inline-link" href="/verify-email">
          Resend a verification email
        </Link>
      </div>
    </div>
  );
}
