import 'server-only';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { withTimeout } from '@/lib/utils';
import type { Content, TableResult } from '@/lib/types/database';

export type StudioStats = {
  total: number;
  published: number;
  drafts: number;
  processing: number;
  unavailable: boolean;
  error: string | null;
};

export async function getStudioContent(userId: string): Promise<TableResult<Content[]>> {
  const client = await createServerSupabaseClient();
  if (!client) return { data: [], unavailable: true, error: null };
  try {
    const { data, error } = await withTimeout(
      client
        .from('content')
        .select('*')
        .eq('creator_id', userId)
        .order('updated_at', { ascending: false })
        .limit(100),
      7000,
      'Creator content',
    );
    if (error) return { data: [], unavailable: false, error: error.message };
    return { data: (data as Content[] | null) ?? [], unavailable: false, error: null };
  } catch (error) {
    return {
      data: [],
      unavailable: true,
      error: error instanceof Error ? error.message : 'Creator content could not be loaded.',
    };
  }
}

export function summariseStudio(content: Content[]): StudioStats {
  return {
    total: content.length,
    published: content.filter((item) => item.status === 'published').length,
    drafts: content.filter((item) => item.status === 'draft').length,
    processing: content.filter((item) => item.status === 'processing').length,
    unavailable: false,
    error: null,
  };
}
