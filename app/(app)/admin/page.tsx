import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Download, Filter, Search, ShieldCheck } from 'lucide-react';
import { AccessNotice, Badge, PageHeader, UnavailableNotice } from '@/components/ui';
import { requireAdminViewer } from '@/lib/auth/viewer';
import { getWaitlistPage } from '@/lib/admin/waitlist';
import { formatDate } from '@/lib/utils';

export const metadata: Metadata = { title: 'Admin dashboard' };
export const dynamic = 'force-dynamic';

function firstValue(value: string | undefined) {
  return typeof value === 'string' ? value.slice(0, 120) : '';
}

function adminHref(params: { page?: number; q?: string; interest?: string }) {
  const search = new URLSearchParams();
  if (params.q) search.set('q', params.q);
  if (params.interest && params.interest !== 'all') search.set('interest', params.interest);
  if (params.page && params.page > 1) search.set('page', String(params.page));
  const suffix = search.toString();
  return `/admin${suffix ? `?${suffix}` : ''}`;
}

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; q?: string; interest?: string }>;
}) {
  const params = await searchParams;
  const query = firstValue(params.q);
  const interest = firstValue(params.interest) || 'all';
  const requestedPage = Number(params.page ?? '1');
  const page = Number.isFinite(requestedPage) ? Math.max(1, Math.floor(requestedPage)) : 1;

  const guard = await requireAdminViewer();

  if (guard.state === 'unconfigured') {
    return (
      <div className="app-page admin-page">
        <PageHeader
          eyebrow="Administration"
          title="Protected dashboard"
          description="The shell is ready. No waitlist or account data is shown without authentication, administrator role and a connected database."
        />
        <div className="studio-status-banner">
          <ShieldCheck size={18} />
          <p>
            <strong>Admin service unavailable.</strong> Supabase and server-only service credentials are not configured.
            The service-role key is never exposed to the browser.
          </p>
        </div>
      </div>
    );
  }

  if (guard.state === 'forbidden') {
    return (
      <div className="app-page admin-page">
        <PageHeader eyebrow="Administration" title="Admin access required" description="This route is restricted." />
        <AccessNotice
          title="Your account is not an administrator"
          description="You are signed in, but no administrator role or server-only allowlist entry grants access. Nothing on this page reads protected records."
          href="/home"
          label="Return home"
        />
      </div>
    );
  }

  const result = await getWaitlistPage({ query, interest, page });
  const data = result.data;
  const pageSize = data?.pageSize ?? 25;
  const total = data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const currentPage = data?.page ?? page;
  const rows = data?.rows ?? [];

  const exportParams = new URLSearchParams();
  if (query) exportParams.set('q', query);
  if (interest !== 'all') exportParams.set('interest', interest);
  const exportHref = `/admin/waitlist/export${exportParams.toString() ? `?${exportParams.toString()}` : ''}`;

  return (
    <div className="app-page admin-page">
      <PageHeader
        eyebrow="Administration"
        title="Dashboard"
        description="Protected operational view. Admin authorisation is verified on the server; no private keys reach this page."
        actions={
          <Link className="btn btn-primary" href={exportHref}>
            <Download size={15} /> Export matching CSV
          </Link>
        }
      />

      <section className="admin-hero-card">
        <div>
          <span className="eyebrow">Current workspace</span>
          <h2>Waitlist signups</h2>
          <p>
            Preserved waitlist records, newest first. Filters affect this page and CSV. Export is capped at 5,000 rows
            per request; no signup is edited or removed here.
          </p>
        </div>
        <div className="admin-security-list">
          <span>
            <ShieldCheck size={14} /> Server-side admin check
          </span>
          <span>
            <ShieldCheck size={14} /> Service role remains server-only
          </span>
          <span>
            <ShieldCheck size={14} /> Existing RLS is not weakened
          </span>
        </div>
      </section>

      {result.unavailable && (
        <UnavailableNotice title="Waitlist admin unavailable">
          {result.error ?? 'The protected waitlist query could not run. No totals are being estimated.'}
        </UnavailableNotice>
      )}

      {result.error && !result.unavailable && (
        <UnavailableNotice title="Waitlist query failed">
          {result.error} — this is a live query failure, not an empty waitlist.
        </UnavailableNotice>
      )}

      <section className="settings-panel" aria-labelledby="waitlist-title">
        <div className="settings-panel-head">
          <div>
            <span className="eyebrow">Signups</span>
            <h2 id="waitlist-title">Waitlist records</h2>
            <p>
              {result.unavailable
                ? 'Service unavailable'
                : `${total} matching signup${total === 1 ? '' : 's'} · page ${currentPage} of ${totalPages}`}
            </p>
          </div>
          <Badge tone="neutral">Read-only</Badge>
        </div>

        <form className="admin-filters" method="get" action="/admin">
          <label className="field">
            <span className="field-label">Search email or name</span>
            <span className="admin-search-input">
              <Search size={15} aria-hidden="true" />
              <input className="input" name="q" defaultValue={query} maxLength={80} placeholder="name@example.com" />
            </span>
          </label>
          <label className="field">
            <span className="field-label">Interest</span>
            <select className="select" name="interest" defaultValue={interest}>
              <option value="all">All interests</option>
              {(data?.interests ?? []).map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
          <div className="admin-filter-actions">
            <button className="btn btn-primary" type="submit">
              <Filter size={14} /> Apply filters
            </button>
            <Link className="btn btn-secondary" href="/admin">
              Clear
            </Link>
          </div>
        </form>

        <div className="admin-table-wrap">
          <table className="admin-table waitlist-table">
            <thead>
              <tr>
                <th scope="col">Email</th>
                <th scope="col">Name</th>
                <th scope="col">Interest</th>
                <th scope="col">Joined</th>
                <th scope="col">ID</th>
              </tr>
            </thead>
            <tbody>
              {rows.length > 0 ? (
                rows.map((row) => (
                  <tr key={row.id}>
                    <td className="admin-primary-cell">
                      <a href={`mailto:${row.email}`}>{row.email}</a>
                    </td>
                    <td>{row.name ?? <span className="muted">Not provided</span>}</td>
                    <td>
                      <span className="chip chip-static">{row.interest || 'Everything'}</span>
                    </td>
                    <td>{formatDate(row.created_at, true) ?? row.created_at}</td>
                    <td className="admin-mono">{row.id.slice(0, 8)}…</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td className="admin-empty-cell" colSpan={5}>
                    {result.unavailable
                      ? 'No rows can be read until the protected service is restored.'
                      : query || interest !== 'all'
                        ? 'No waitlist records match these filters.'
                        : 'No waitlist signups recorded.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <nav className="pagination" aria-label="Waitlist pages">
            {currentPage > 1 ? (
              <Link className="btn btn-secondary btn-sm" href={adminHref({ page: currentPage - 1, q: query, interest })}>
                Previous
              </Link>
            ) : (
              <span className="btn btn-secondary btn-sm is-disabled">Previous</span>
            )}
            <span>
              Page {currentPage} of {totalPages}
            </span>
            {currentPage < totalPages ? (
              <Link className="btn btn-secondary btn-sm" href={adminHref({ page: currentPage + 1, q: query, interest })}>
                Next <ArrowRight size={13} />
              </Link>
            ) : (
              <span className="btn btn-secondary btn-sm is-disabled">Next</span>
            )}
          </nav>
        )}
      </section>

      <div className="app-info-grid admin-notes">
        <article>
          <h3>What this dashboard does not expose</h3>
          <p>Passwords, auth tokens, private user content, catalogue drafts and payment details are not read.</p>
        </article>
        <article>
          <h3>Preservation</h3>
          <p>The migration plan is additive. Existing waitlist rows, schema and row-level security policy are not replaced.</p>
        </article>
        <article>
          <h3>Access control</h3>
          <p>
            Middleware alone is not treated as protection. This page and the CSV route independently re-check an
            authenticated administrator before any service-role read.
          </p>
        </article>
      </div>
    </div>
  );
}
