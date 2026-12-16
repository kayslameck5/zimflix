import 'server-only';
import { createAdminSupabaseClient } from '@/lib/supabase/admin';
import { withTimeout } from '@/lib/utils';
import type { TableResult, WaitlistSignup } from '@/lib/types/database';

export type WaitlistQuery = {
  query?: string;
  interest?: string;
  page?: number;
  pageSize?: number;
};

export type WaitlistPage = {
  rows: WaitlistSignup[];
  total: number;
  page: number;
  pageSize: number;
  interests: string[];
};

/**
 * Must only be called after requireAdminViewer() returned state 'ok'. The
 * service-role client is created inside this module and never reaches a client
 * component.
 */
export async function getWaitlistPage(options: WaitlistQuery = {}): Promise<TableResult<WaitlistPage | null>> {
  const supabase = createAdminSupabaseClient();
  if (!supabase) {
    return { data: null, unavailable: true, error: 'The admin service-role key is not configured.' };
  }

  const page = Math.max(1, Math.floor(options.page ?? 1));
  const pageSize = Math.min(100, Math.max(10, Math.floor(options.pageSize ?? 25)));
  const from = (page - 1) * pageSize;

  try {
    let request = supabase
      .from('waitlist_signups')
      .select('id,email,name,interest,created_at', { count: 'exact' });

    if (options.interest && options.interest !== 'all') {
      request = request.eq('interest', options.interest);
    }
    if (options.query) {
      const sanitised = options.query.replace(/[%_,()]/g, ' ').trim().slice(0, 80);
      if (sanitised) request = request.or(`email.ilike.%${sanitised}%,name.ilike.%${sanitised}%`);
    }

    const { data, error, count } = await withTimeout(
      request.order('created_at', { ascending: false }).range(from, from + pageSize - 1),
      8000,
      'Waitlist',
    );
    if (error) return { data: null, unavailable: false, error: error.message };

    return {
      data: {
        rows: (data as WaitlistSignup[] | null) ?? [],
        total: count ?? 0,
        page,
        pageSize,
        interests: [
          'Everything',
          'Movies & entertainment',
          'Music & podcasts',
          'Zimflix Study',
          'Creator tools',
          'Zimflix Market',
        ],
      },
      unavailable: false,
      error: null,
    };
  } catch (error) {
    return {
      data: null,
      unavailable: true,
      error: error instanceof Error ? error.message : 'The waitlist could not be loaded.',
    };
  }
}

const MAX_EXPORT_ROWS = 5000;

/**
 * Returns at most 5,000 matching signups for a CSV export. The caller must have
 * completed a server-side admin check immediately before calling this. Keeping
 * the cap explicit prevents an accidental unbounded service-role read.
 */
export async function getWaitlistExportRows(
  options: Pick<WaitlistQuery, 'query' | 'interest'> = {},
): Promise<TableResult<WaitlistSignup[]>> {
  const supabase = createAdminSupabaseClient();
  if (!supabase) {
    return { data: [], unavailable: true, error: 'The admin service-role key is not configured.' };
  }

  try {
    let request = supabase
      .from('waitlist_signups')
      .select('id,email,name,interest,created_at')
      .order('created_at', { ascending: false })
      .range(0, MAX_EXPORT_ROWS - 1);

    if (options.interest && options.interest !== 'all') {
      request = request.eq('interest', options.interest);
    }
    if (options.query) {
      const sanitised = options.query.replace(/[%_,()]/g, ' ').trim().slice(0, 80);
      if (sanitised) request = request.or(`email.ilike.%${sanitised}%,name.ilike.%${sanitised}%`);
    }

    const { data, error } = await withTimeout(request, 9000, 'Waitlist export');
    if (error) return { data: [], unavailable: false, error: error.message };
    return { data: (data as WaitlistSignup[] | null) ?? [], unavailable: false, error: null };
  } catch (error) {
    return {
      data: [],
      unavailable: true,
      error: error instanceof Error ? error.message : 'The waitlist export could not be prepared.',
    };
  }
}
