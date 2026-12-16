'use server';

import { createServerSupabaseClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { validEmail, withTimeout } from '@/lib/utils';

export type ContactState = {
  status: 'idle' | 'error' | 'success';
  message?: string;
  fieldErrors?: Record<string, string>;
};

const CONTACT_UNAVAILABLE =
  'The contact inbox is not connected yet, so this message was not sent. No delivery was simulated. Once message delivery is configured this form will queue the message for the Zimflix team.';

export async function sendContactMessageAction(
  _previous: ContactState,
  formData: FormData,
): Promise<ContactState> {
  const name = String(formData.get('name') ?? '').trim();
  const email = String(formData.get('email') ?? '').trim().toLowerCase();
  const topic = String(formData.get('topic') ?? '').trim();
  const message = String(formData.get('message') ?? '').trim();
  const fieldErrors: Record<string, string> = {};

  if (name.length < 2) fieldErrors.name = 'Enter your name.';
  if (!validEmail(email)) fieldErrors.email = 'Enter a valid email address.';
  if (!['general', 'rights', 'creator', 'market', 'press', 'privacy'].includes(topic))
    fieldErrors.topic = 'Choose a topic.';
  if (message.length < 10) fieldErrors.message = 'Tell us a little more (at least 10 characters).';
  if (message.length > 4000) fieldErrors.message = 'Keep messages under 4,000 characters.';
  if (Object.keys(fieldErrors).length) return { status: 'error', fieldErrors };

  if (!isSupabaseConfigured) return { status: 'error', message: CONTACT_UNAVAILABLE };
  const supabase = await createServerSupabaseClient();
  if (!supabase) return { status: 'error', message: CONTACT_UNAVAILABLE };

  try {
    const { error } = await withTimeout(
      supabase.from('contact_messages').insert({ name, email, topic, message }),
      8000,
      'Contact message',
    );
    if (error) return { status: 'error', message: CONTACT_UNAVAILABLE };
    return {
      status: 'success',
      message:
        'Your message has been queued for the Zimflix team. Delivery and response times depend on the support inbox configuration.',
    };
  } catch {
    return { status: 'error', message: CONTACT_UNAVAILABLE };
  }
}
