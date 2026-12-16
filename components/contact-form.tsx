'use client';

import { useActionState } from 'react';
import { CheckCircle2, Send, TriangleAlert } from 'lucide-react';
import { sendContactMessageAction, type ContactState } from '@/lib/actions/contact';

const initialContactState: ContactState = { status: 'idle' };

const topics = [
  { value: 'general', label: 'General enquiry' },
  { value: 'rights', label: 'Rights, licensing or takedown' },
  { value: 'creator', label: 'Creator or educator interest' },
  { value: 'market', label: 'Market or seller enquiry' },
  { value: 'press', label: 'Press or investor enquiry' },
  { value: 'privacy', label: 'Privacy or security' },
];

export function ContactForm() {
  const [state, action, pending] = useActionState(sendContactMessageAction, initialContactState);

  return (
    <form action={action} className="contact-form" noValidate>
      {state.status !== 'idle' && state.message && (
        <p
          role="status"
          className={`form-status ${state.status === 'success' ? 'form-status-success' : 'form-status-error'}`}
        >
          {state.status === 'success' ? (
            <CheckCircle2 size={16} aria-hidden="true" />
          ) : (
            <TriangleAlert size={16} aria-hidden="true" />
          )}
          {state.message}
        </p>
      )}
      <div className="form-grid">
        <label className="field">
          <span className="field-label">Your name</span>
          <input
            className="input"
            name="name"
            autoComplete="name"
            required
            minLength={2}
            maxLength={120}
            aria-invalid={Boolean(state.fieldErrors?.name)}
            aria-describedby={state.fieldErrors?.name ? 'contact-name-error' : undefined}
          />
          {state.fieldErrors?.name && (
            <span className="form-error" id="contact-name-error">
              {state.fieldErrors.name}
            </span>
          )}
        </label>
        <label className="field">
          <span className="field-label">Email address</span>
          <input
            className="input"
            name="email"
            type="email"
            autoComplete="email"
            required
            maxLength={320}
            aria-invalid={Boolean(state.fieldErrors?.email)}
          />
          {state.fieldErrors?.email && <span className="form-error">{state.fieldErrors.email}</span>}
        </label>
        <label className="field field-full">
          <span className="field-label">Topic</span>
          <select className="select" name="topic" defaultValue="general" aria-invalid={Boolean(state.fieldErrors?.topic)}>
            {topics.map((topic) => (
              <option value={topic.value} key={topic.value}>
                {topic.label}
              </option>
            ))}
          </select>
          {state.fieldErrors?.topic && <span className="form-error">{state.fieldErrors.topic}</span>}
        </label>
        <label className="field field-full">
          <span className="field-label">
            Message <small>At least 10 characters</small>
          </span>
          <textarea
            className="textarea"
            name="message"
            required
            minLength={10}
            maxLength={4000}
            rows={7}
            aria-invalid={Boolean(state.fieldErrors?.message)}
          />
          {state.fieldErrors?.message && <span className="form-error">{state.fieldErrors.message}</span>}
        </label>
      </div>
      <label className="checkbox-row">
        <input type="checkbox" required />
        <span>
          I understand that this form is a message request, not an instant support channel, and that no account,
          purchase or rights clearance is created by sending it. See the <a href="/privacy">privacy notice</a>.
        </span>
      </label>
      <button className="btn btn-primary btn-lg" type="submit" disabled={pending}>
        {pending ? 'Sending request…' : 'Send message'} {!pending && <Send size={15} aria-hidden="true" />}
      </button>
      <p className="privacy-note">
        Do not send passwords, payment details, identity documents or confidential material. The form stores the message
        only if the Zimflix data service is connected; otherwise it reports that delivery failed.
      </p>
    </form>
  );
}
