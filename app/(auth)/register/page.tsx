import type { Metadata } from 'next';
import { RegisterForm } from '@/components/auth-forms';

export const metadata: Metadata = { title: 'Create an account' };

export default function RegisterPage() {
  return (
    <div className="auth-page">
      <span className="eyebrow">Create your account</span>
      <h1>Join Zimflix.</h1>
      <p className="auth-lede">
        Create an account for your library, saved titles, preferences, playlists, creator tools and learning progress.
      </p>

      <RegisterForm />
    </div>
  );
}
