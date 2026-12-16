'use client';

import { useState, type FormEvent } from 'react';
import { ArrowRight, CheckCircle2, Mail, TriangleAlert } from 'lucide-react';
import { BrandLoader } from '@/components/brand';

const interests = [
  'Everything',
  'Movies & entertainment',
  'Music & podcasts',
  'Zimflix Study',
  'Creator tools',
  'Zimflix Market',
];

export function WaitlistForm({ compact = false }: { compact?: boolean }) {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [interest, setInterest] = useState('Everything');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setStatus('idle');
    setMessage('');

    try {
      const response = await fetch('/api/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          name: name.trim(),
          interest,
        }),
      });
      const result = (await response.json()) as { error?: string; message?: string };
      if (!response.ok) throw new Error(result.error || 'The waitlist could not be saved.');
      setStatus('success');
      setMessage(
        result.message ||
          'Your interest has been recorded. Email confirmation depends on the Zimflix email service being connected.',
      );
      setEmail('');
      setName('');
    } catch (error) {
      setStatus('error');
      setMessage(error instanceof Error ? error.message : 'The waitlist could not be saved.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="waitlist-form" noValidate={false}>
      {!compact && (
        <div className="form-grid">
          <label className="field">
            <span className="field-label">
              Your name <small>Optional</small>
            </span>
            <input
              className="input"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="What should we call you?"
              maxLength={80}
              autoComplete="name"
            />
          </label>
          <label className="field">
            <span className="field-label">
              Most interested in <small>Optional</small>
            </span>
            <select className="select" value={interest} onChange={(event) => setInterest(event.target.value)}>
              {interests.map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>
          </label>
        </div>
      )}
      <label className="field">
        <span className="field-label">Email address</span>
        <span className="waitlist-email">
          <Mail size={17} aria-hidden="true" />
          <input
            type="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            autoComplete="email"
            maxLength={320}
            aria-label="Email address"
          />
          <button className="btn btn-primary" type="submit" disabled={loading}>
            {loading ? (
              <span className="btn-loading" aria-label="Submitting">
                <BrandLoader size={17} label="Submitting" />
              </span>
            ) : (
              <>
                Join the waitlist <ArrowRight size={15} aria-hidden="true" />
              </>
            )}
          </button>
        </span>
      </label>
      {status !== 'idle' && (
        <p role="status" className={`form-status ${status === 'success' ? 'form-status-success' : 'form-status-error'}`}>
          {status === 'success' ? <CheckCircle2 size={16} aria-hidden="true" /> : <TriangleAlert size={16} aria-hidden="true" />}
          {message}
        </p>
      )}
      <p className="privacy-note">
        We store your email only to manage launch interest. No payment details are requested, no account is created and
        no marketing is sent while email delivery remains unconfigured. Read the{' '}
        <a href="/privacy">privacy notice</a>.
      </p>
    </form>
  );
}
