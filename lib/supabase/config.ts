const rawUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
const rawKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();

/**
 * The public client is only considered configured when both values are present
 * and look like real settings. A dormant/unresolvable project still counts as
 * configured; every data call then fails honestly instead of pretending it is
 * an empty catalogue.
 */
export const supabaseConfig =
  rawUrl && rawKey && rawUrl.startsWith('https://') && rawUrl.includes('.supabase.co')
    ? { url: rawUrl, key: rawKey }
    : null;

export const isSupabaseConfigured = Boolean(supabaseConfig);

export const authConfig = {
  configured: isSupabaseConfigured,
  projectRef: supabaseConfig?.url.match(/https:\/\/([^.]+)\.supabase\.co/)?.[1] ?? null,
  adminAllowlist: (process.env.ADMIN_EMAILS ?? '')
    .split(',')
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean),
  serviceRoleConfigured: Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY),
} as const;
