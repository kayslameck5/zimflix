'use client';

import { useActionState, useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, Eye, EyeOff, LogIn, TriangleAlert, UserPlus } from 'lucide-react';
import {
  loginAction,
  registerAction,
  requestPasswordResetAction,
  resendVerificationAction,
  updatePasswordAction,
  type AuthFormState,
} from '@/lib/actions/auth';

const initialAuthState: AuthFormState = { status: 'idle' };

function Status({ state }: { state: AuthFormState }) {
  if (state.status === 'idle' || !state.message) return null;
  return (
    <p
      role="status"
      className={`form-status ${state.status === 'success' ? 'form-status-success' : 'form-status-error'}`}
    >
      {state.status === 'success' ? <CheckCircle2 size={16} /> : <TriangleAlert size={16} />}
      {state.message}
    </p>
  );
}

function PasswordField({
  name,
  label,
  autoComplete,
  error,
  help,
}: {
  name: string;
  label: string;
  autoComplete: string;
  error?: string;
  help?: string;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <label className="field">
      <span className="field-label">
        {label} {help && <small>{help}</small>}
      </span>
      <span className="password-input-wrap">
        <input
          className="input"
          type={visible ? 'text' : 'password'}
          name={name}
          required
          minLength={8}
          autoComplete={autoComplete}
          aria-invalid={Boolean(error)}
        />
        <button
          type="button"
          className="password-toggle"
          aria-label={visible ? 'Hide password' : 'Show password'}
          onClick={() => setVisible((value) => !value)}
        >
          {visible ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </span>
      {error && <span className="form-error">{error}</span>}
    </label>
  );
}

export function LoginForm({ next = '/home' }: { next?: string }) {
  const [state, action, pending] = useActionState(loginAction, initialAuthState);

  return (
    <form action={action} className="auth-form" noValidate>
      <Status state={state} />
      <input type="hidden" name="next" value={next} />
      <label className="field">
        <span className="field-label">Email address</span>
        <input
          className="input"
          type="email"
          name="email"
          autoComplete="email"
          required
          defaultValue={state.email}
          aria-invalid={Boolean(state.fieldErrors?.email)}
        />
        {state.fieldErrors?.email && <span className="form-error">{state.fieldErrors.email}</span>}
      </label>
      <PasswordField
        name="password"
        label="Password"
        autoComplete="current-password"
        error={state.fieldErrors?.password}
      />
      <div className="auth-row">
        <label className="checkbox-row">
          <input type="checkbox" name="remember" defaultChecked />
          <span>Keep me signed in on this device</span>
        </label>
        <Link className="auth-inline-link" href="/forgot-password">
          Forgot password?
        </Link>
      </div>
      <button className="btn btn-primary btn-lg btn-block" type="submit" disabled={pending}>
        {pending ? 'Checking account…' : 'Sign in'} {!pending && <LogIn size={15} />}
      </button>
      <p className="auth-switch">
        New to Zimflix? <Link href="/register">Create an account</Link>
      </p>
    </form>
  );
}

export function RegisterForm() {
  const [state, action, pending] = useActionState(registerAction, initialAuthState);

  return (
    <form action={action} className="auth-form" noValidate>
      <Status state={state} />
      <div className="form-grid">
        <label className="field">
          <span className="field-label">Full name</span>
          <input
            className="input"
            name="full_name"
            autoComplete="name"
            required
            minLength={2}
            maxLength={120}
            aria-invalid={Boolean(state.fieldErrors?.full_name)}
          />
          {state.fieldErrors?.full_name && <span className="form-error">{state.fieldErrors.full_name}</span>}
        </label>
        <label className="field">
          <span className="field-label">
            Username <small>3–24 characters</small>
          </span>
          <input
            className="input"
            name="username"
            autoComplete="username"
            required
            pattern="[a-z0-9_]{3,24}"
            maxLength={24}
            aria-invalid={Boolean(state.fieldErrors?.username)}
          />
          {state.fieldErrors?.username && <span className="form-error">{state.fieldErrors.username}</span>}
        </label>
        <label className="field field-full">
          <span className="field-label">Email address</span>
          <input
            className="input"
            type="email"
            name="email"
            autoComplete="email"
            required
            defaultValue={state.email}
            aria-invalid={Boolean(state.fieldErrors?.email)}
          />
          {state.fieldErrors?.email && <span className="form-error">{state.fieldErrors.email}</span>}
        </label>
        <PasswordField
          name="password"
          label="Password"
          autoComplete="new-password"
          help="At least 8 characters"
          error={state.fieldErrors?.password}
        />
        <PasswordField
          name="confirm_password"
          label="Confirm password"
          autoComplete="new-password"
          error={state.fieldErrors?.confirm_password}
        />
        <label className="field field-full">
          <span className="field-label">Preferred language</span>
          <select className="select" name="language" defaultValue="en">
            <option value="en">English (default)</option>
            <option value="sn">chiShona — contextual interface</option>
            <option value="nd">isiNdebele — contextual interface</option>
          </select>
          <span className="help-text">Choose your preferred interface language.</span>
        </label>
      </div>
      <label className="checkbox-row">
        <input type="checkbox" name="terms" required />
        <span>
          I accept the <Link href="/terms">terms of use</Link> and acknowledge the{' '}
          <Link href="/privacy">privacy notice</Link>.
        </span>
      </label>
      {state.fieldErrors?.terms && <span className="form-error">{state.fieldErrors.terms}</span>}
      <button className="btn btn-primary btn-lg btn-block" type="submit" disabled={pending}>
        {pending ? 'Creating request…' : 'Create account'} {!pending && <UserPlus size={15} />}
      </button>
      <p className="auth-switch">
        Already have an account? <Link href="/login">Sign in</Link>
      </p>
    </form>
  );
}

export function ForgotPasswordForm() {
  const [state, action, pending] = useActionState(requestPasswordResetAction, initialAuthState);

  return (
    <form action={action} className="auth-form" noValidate>
      <Status state={state} />
      <label className="field">
        <span className="field-label">Account email address</span>
        <input
          className="input"
          type="email"
          name="email"
          autoComplete="email"
          required
          defaultValue={state.email}
          aria-invalid={Boolean(state.fieldErrors?.email)}
        />
        {state.fieldErrors?.email && <span className="form-error">{state.fieldErrors.email}</span>}
      </label>
      <button className="btn btn-primary btn-lg btn-block" type="submit" disabled={pending}>
        {pending ? 'Sending request…' : 'Request reset link'}
      </button>
      <p className="auth-switch">
        Remembered it? <Link href="/login">Back to sign in</Link>
      </p>
    </form>
  );
}

export function ResetPasswordForm() {
  const [state, action, pending] = useActionState(updatePasswordAction, initialAuthState);

  return (
    <form action={action} className="auth-form" noValidate>
      <Status state={state} />
      <PasswordField
        name="password"
        label="New password"
        autoComplete="new-password"
        help="At least 8 characters"
        error={state.fieldErrors?.password}
      />
      <PasswordField
        name="confirm_password"
        label="Confirm new password"
        autoComplete="new-password"
        error={state.fieldErrors?.confirm_password}
      />
      <button className="btn btn-primary btn-lg btn-block" type="submit" disabled={pending}>
        {pending ? 'Updating password…' : 'Update password'}
      </button>
      {state.status === 'success' && (
        <Link className="btn btn-secondary btn-block" href="/login">
          Continue to sign in
        </Link>
      )}
    </form>
  );
}

export function ResendVerificationForm() {
  const [state, action, pending] = useActionState(resendVerificationAction, initialAuthState);

  return (
    <form action={action} className="auth-form" noValidate>
      <Status state={state} />
      <label className="field">
        <span className="field-label">Email address used to register</span>
        <input
          className="input"
          type="email"
          name="email"
          autoComplete="email"
          required
          defaultValue={state.email}
          aria-invalid={Boolean(state.fieldErrors?.email)}
        />
        {state.fieldErrors?.email && <span className="form-error">{state.fieldErrors.email}</span>}
      </label>
      <button className="btn btn-secondary btn-block" type="submit" disabled={pending}>
        {pending ? 'Requesting…' : 'Resend verification email'}
      </button>
    </form>
  );
}
