'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import { Bookmark, BookmarkCheck, Heart, Link2, Share2, UserCheck, UserPlus } from 'lucide-react';
import { useToast } from '@/components/providers';
import { followCreatorAction, toggleLikeAction, toggleWatchlistAction } from '@/lib/actions/library';

export function SaveButton({
  contentId,
  initialActive = false,
  signedIn,
  compact = false,
}: {
  contentId: string;
  initialActive?: boolean;
  signedIn: boolean;
  compact?: boolean;
}) {
  const [active, setActive] = useState(initialActive);
  const [pending, startTransition] = useTransition();
  const toast = useToast();

  if (!signedIn) {
    return (
      <Link
        className={`btn btn-secondary ${compact ? 'btn-sm btn-icon' : ''}`}
        href={`/login?next=/watch/${contentId}`}
        aria-label="Sign in to save to your watchlist"
      >
        <Bookmark size={16} /> {!compact && 'Sign in to save'}
      </Link>
    );
  }

  return (
    <button
      type="button"
      className={`btn btn-secondary ${active ? 'is-saved' : ''} ${compact ? 'btn-sm btn-icon' : ''}`}
      aria-pressed={active}
      aria-label={active ? 'Remove from watchlist' : 'Add to watchlist'}
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          const result = await toggleWatchlistAction(contentId);
          if (result.ok) {
            setActive(Boolean(result.active));
          }
          toast(result.message, result.ok ? 'success' : 'error');
        })
      }
    >
      {active ? <BookmarkCheck size={16} /> : <Bookmark size={16} />}
      {!compact && (active ? 'Saved' : 'Watchlist')}
    </button>
  );
}

export function FollowButton({
  creatorId,
  initialActive = false,
  signedIn,
}: {
  creatorId: string;
  initialActive?: boolean;
  signedIn: boolean;
}) {
  const [active, setActive] = useState(initialActive);
  const [pending, startTransition] = useTransition();
  const toast = useToast();

  if (!signedIn) {
    return (
      <Link className="btn btn-secondary btn-sm" href="/login?next=/home">
        <UserPlus size={15} /> Sign in to follow
      </Link>
    );
  }

  return (
    <button
      type="button"
      className={`btn ${active ? 'btn-secondary' : 'btn-forest'} btn-sm`}
      aria-pressed={active}
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          const result = await followCreatorAction(creatorId);
          if (result.ok) setActive(Boolean(result.active));
          toast(result.message, result.ok ? 'success' : 'error');
        })
      }
    >
      {active ? <UserCheck size={15} /> : <UserPlus size={15} />}
      {pending ? 'Updating…' : active ? 'Following' : 'Follow'}
    </button>
  );
}

export function LikeButton({ targetId, signedIn }: { targetId: string; signedIn: boolean }) {
  const [active, setActive] = useState(false);
  const [pending, startTransition] = useTransition();
  const toast = useToast();

  if (!signedIn) {
    return (
      <Link className="short-action" href={`/login?next=/shorts`}>
        <Heart size={18} /> <span>Sign in to like</span>
      </Link>
    );
  }

  return (
    <button
      type="button"
      className={`short-action ${active ? 'is-active' : ''}`}
      aria-pressed={active}
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          const result = await toggleLikeAction('short', targetId);
          if (result.ok) setActive(Boolean(result.active));
          toast(result.message, result.ok ? 'success' : 'error');
        })
      }
    >
      <Heart size={18} fill={active ? 'currentColor' : 'none'} /> <span>{active ? 'Liked' : 'Like'}</span>
    </button>
  );
}

export function ShareButton({ title, path }: { title: string; path: string }) {
  const toast = useToast();
  const [pending, setPending] = useState(false);

  async function share() {
    setPending(true);
    const url = new URL(path, window.location.origin).toString();
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
      } else {
        await navigator.clipboard.writeText(url);
        toast('Link copied to clipboard.', 'success');
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
      toast('The link could not be shared. Copy it from the address bar instead.', 'error');
    } finally {
      setPending(false);
    }
  }

  return (
    <button type="button" className="short-action" onClick={share} disabled={pending}>
      <Share2 size={18} /> <span>Share</span>
    </button>
  );
}

export function CopyLinkButton({ path }: { path: string }) {
  const toast = useToast();
  return (
    <button
      type="button"
      className="btn btn-ghost btn-sm"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(new URL(path, window.location.origin).toString());
          toast('Link copied.', 'success');
        } catch {
          toast('Clipboard access was blocked.', 'error');
        }
      }}
    >
      <Link2 size={14} /> Copy link
    </button>
  );
}
