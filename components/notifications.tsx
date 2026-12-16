'use client';

import { useTransition } from 'react';
import { CheckCheck } from 'lucide-react';
import { useToast } from '@/components/providers';
import { markNotificationsReadAction } from '@/lib/actions/library';

export function MarkAllReadButton({ disabled = false }: { disabled?: boolean }) {
  const [pending, startTransition] = useTransition();
  const toast = useToast();
  return (
    <button
      type="button"
      className="btn btn-secondary btn-sm"
      disabled={disabled || pending}
      onClick={() =>
        startTransition(async () => {
          const result = await markNotificationsReadAction();
          toast(result.message, result.ok ? 'success' : 'error');
        })
      }
    >
      <CheckCheck size={14} /> {pending ? 'Updating…' : 'Mark all read'}
    </button>
  );
}
