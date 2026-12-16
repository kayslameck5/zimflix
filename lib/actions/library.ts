'use server';

import { revalidatePath } from 'next/cache';
import { getViewer } from '@/lib/auth/viewer';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { withTimeout } from '@/lib/utils';

export type ActionResult = {
  ok: boolean;
  message: string;
  active?: boolean;
};

const NEEDS_ACCOUNT = 'Sign in with a connected Zimflix account to use this feature.';

export async function toggleWatchlistAction(contentId: string): Promise<ActionResult> {
  if (!/^[0-9a-f-]{36}$/i.test(contentId)) return { ok: false, message: 'Invalid title.' };
  if (!isSupabaseConfigured) return { ok: false, message: NEEDS_ACCOUNT };
  const viewer = await getViewer();
  if (!viewer.user) return { ok: false, message: NEEDS_ACCOUNT };

  const supabase = await createServerSupabaseClient();
  if (!supabase) return { ok: false, message: NEEDS_ACCOUNT };

  try {
    const existing = await withTimeout(
      supabase
        .from('watchlists')
        .select('id')
        .eq('user_id', viewer.user.id)
        .eq('content_id', contentId)
        .maybeSingle(),
      6000,
      'Watchlist lookup',
    );
    if (existing.error) return { ok: false, message: existing.error.message };

    if (existing.data) {
      const { error } = await withTimeout(
        supabase.from('watchlists').delete().eq('id', existing.data.id).eq('user_id', viewer.user.id),
        6000,
        'Watchlist remove',
      );
      if (error) return { ok: false, message: error.message };
      revalidatePath('/watchlist');
      revalidatePath('/library');
      return { ok: true, active: false, message: 'Removed from your watchlist.' };
    }

    const { error } = await withTimeout(
      supabase.from('watchlists').insert({ user_id: viewer.user.id, content_id: contentId }),
      6000,
      'Watchlist add',
    );
    if (error) return { ok: false, message: error.message };
    revalidatePath('/watchlist');
    revalidatePath('/library');
    return { ok: true, active: true, message: 'Added to your watchlist.' };
  } catch {
    return { ok: false, message: NEEDS_ACCOUNT };
  }
}

export async function toggleLikeAction(
  targetType: 'content' | 'comment' | 'short',
  targetId: string,
): Promise<ActionResult> {
  if (!/^[0-9a-f-]{36}$/i.test(targetId)) return { ok: false, message: 'Invalid item.' };
  if (!isSupabaseConfigured) return { ok: false, message: NEEDS_ACCOUNT };
  const viewer = await getViewer();
  if (!viewer.user) return { ok: false, message: NEEDS_ACCOUNT };

  const supabase = await createServerSupabaseClient();
  if (!supabase) return { ok: false, message: NEEDS_ACCOUNT };

  try {
    const existing = await withTimeout(
      supabase
        .from('likes')
        .select('id')
        .eq('user_id', viewer.user.id)
        .eq('target_type', targetType)
        .eq('target_id', targetId)
        .maybeSingle(),
      6000,
      'Like lookup',
    );
    if (existing.error) return { ok: false, message: existing.error.message };

    if (existing.data) {
      const { error } = await withTimeout(
        supabase.from('likes').delete().eq('id', existing.data.id).eq('user_id', viewer.user.id),
        6000,
        'Like remove',
      );
      if (error) return { ok: false, message: error.message };
      return { ok: true, active: false, message: 'Like removed.' };
    }

    const { error } = await withTimeout(
      supabase.from('likes').insert({
        user_id: viewer.user.id,
        target_type: targetType,
        target_id: targetId,
      }),
      6000,
      'Like add',
    );
    if (error) return { ok: false, message: error.message };
    return { ok: true, active: true, message: 'Liked.' };
  } catch {
    return { ok: false, message: NEEDS_ACCOUNT };
  }
}

export async function followCreatorAction(creatorId: string): Promise<ActionResult> {
  if (!/^[0-9a-f-]{36}$/i.test(creatorId)) return { ok: false, message: 'Invalid creator.' };
  if (!isSupabaseConfigured) return { ok: false, message: NEEDS_ACCOUNT };
  const viewer = await getViewer();
  if (!viewer.user) return { ok: false, message: NEEDS_ACCOUNT };
  if (viewer.user.id === creatorId) return { ok: false, message: 'You cannot follow yourself.' };

  const supabase = await createServerSupabaseClient();
  if (!supabase) return { ok: false, message: NEEDS_ACCOUNT };

  try {
    const existing = await withTimeout(
      supabase
        .from('creator_follows')
        .select('id')
        .eq('follower_id', viewer.user.id)
        .eq('creator_id', creatorId)
        .maybeSingle(),
      6000,
      'Follow lookup',
    );
    if (existing.error) return { ok: false, message: existing.error.message };

    if (existing.data) {
      const { error } = await withTimeout(
        supabase.from('creator_follows').delete().eq('id', existing.data.id).eq('follower_id', viewer.user.id),
        6000,
        'Unfollow',
      );
      if (error) return { ok: false, message: error.message };
      return { ok: true, active: false, message: 'Unfollowed.' };
    }
    const { error } = await withTimeout(
      supabase.from('creator_follows').insert({ follower_id: viewer.user.id, creator_id: creatorId }),
      6000,
      'Follow',
    );
    if (error) return { ok: false, message: error.message };
    return { ok: true, active: true, message: 'Following.' };
  } catch {
    return { ok: false, message: NEEDS_ACCOUNT };
  }
}

export async function submitCommentAction(contentId: string, body: string): Promise<ActionResult> {
  if (!/^[0-9a-f-]{36}$/i.test(contentId)) return { ok: false, message: 'Invalid title.' };
  const text = body.trim().slice(0, 1200);
  if (text.length < 2) return { ok: false, message: 'Write a comment first.' };
  if (!isSupabaseConfigured) return { ok: false, message: NEEDS_ACCOUNT };
  const viewer = await getViewer();
  if (!viewer.user) return { ok: false, message: NEEDS_ACCOUNT };

  const supabase = await createServerSupabaseClient();
  if (!supabase) return { ok: false, message: NEEDS_ACCOUNT };
  try {
    const { error } = await withTimeout(
      supabase.from('comments').insert({
        content_id: contentId,
        user_id: viewer.user.id,
        body: text,
      }),
      6000,
      'Comment',
    );
    if (error) return { ok: false, message: error.message };
    revalidatePath('/shorts');
    return { ok: true, message: 'Comment posted.' };
  } catch {
    return { ok: false, message: NEEDS_ACCOUNT };
  }
}

export async function recordProgressAction(
  contentId: string,
  progressSeconds: number,
  completed = false,
): Promise<ActionResult> {
  if (!/^[0-9a-f-]{36}$/i.test(contentId)) return { ok: false, message: 'Invalid title.' };
  if (!Number.isFinite(progressSeconds) || progressSeconds < 0) {
    return { ok: false, message: 'Invalid progress value.' };
  }
  if (!isSupabaseConfigured) return { ok: false, message: NEEDS_ACCOUNT };
  const viewer = await getViewer();
  if (!viewer.user) return { ok: false, message: NEEDS_ACCOUNT };

  const supabase = await createServerSupabaseClient();
  if (!supabase) return { ok: false, message: NEEDS_ACCOUNT };

  try {
    const existing = await withTimeout(
      supabase
        .from('watch_history')
        .select('id')
        .eq('user_id', viewer.user.id)
        .eq('content_id', contentId)
        .maybeSingle(),
      6000,
      'Watch history lookup',
    );
    if (existing.error) return { ok: false, message: existing.error.message };

    if (existing.data) {
      const { error } = await withTimeout(
        supabase
          .from('watch_history')
          .update({
            progress_seconds: Math.floor(progressSeconds),
            completed,
            updated_at: new Date().toISOString(),
          })
          .eq('id', existing.data.id)
          .eq('user_id', viewer.user.id),
        6000,
        'Watch history update',
      );
      if (error) return { ok: false, message: error.message };
    } else {
      const { error } = await withTimeout(
        supabase.from('watch_history').insert({
          user_id: viewer.user.id,
          content_id: contentId,
          episode_id: null,
          progress_seconds: Math.floor(progressSeconds),
          completed,
        }),
        6000,
        'Watch history insert',
      );
      if (error) return { ok: false, message: error.message };
    }
    return { ok: true, message: 'Progress saved.' };
  } catch {
    return { ok: false, message: 'Playback progress could not be saved.' };
  }
}

export async function markNotificationsReadAction(): Promise<ActionResult> {
  if (!isSupabaseConfigured) return { ok: false, message: NEEDS_ACCOUNT };
  const viewer = await getViewer();
  if (!viewer.user) return { ok: false, message: NEEDS_ACCOUNT };
  const supabase = await createServerSupabaseClient();
  if (!supabase) return { ok: false, message: NEEDS_ACCOUNT };
  try {
    const { error } = await withTimeout(
      supabase
        .from('notifications')
        .update({ read_at: new Date().toISOString() })
        .eq('user_id', viewer.user.id)
        .is('read_at', null),
      6000,
      'Notifications',
    );
    if (error) return { ok: false, message: error.message };
    revalidatePath('/notifications');
    return { ok: true, message: 'Notifications marked as read.' };
  } catch {
    return { ok: false, message: NEEDS_ACCOUNT };
  }
}
