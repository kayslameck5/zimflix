import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  BadgeCheck,
  BookOpen,
  Clapperboard,
  LibraryBig,
  Lock,
  Sparkles,
} from 'lucide-react';
import { EmptyState, PageHeader, UnavailableNotice } from '@/components/ui';
import { requireCreatorViewer } from '@/lib/auth/viewer';
import { getStudioContent, summariseStudio } from '@/lib/data/studio';
import { formatDate } from '@/lib/utils';

export const metadata: Metadata = { title: 'Creator studio' };

export default async function CreatorPage() {
  const viewer = await requireCreatorViewer();

  if (!viewer) {
    return (
      <div className="app-page creator-page">
        <PageHeader
          eyebrow="Creator studio"
          title="Creator studio"
          description="Catalogue, content status, rights, creator profiles and creator resources."
        />
      </div>
    );
  }

  if (!viewer.user) {
    return (
      <div className="app-page creator-page">
        <PageHeader eyebrow="Creator studio" title="Creator access" description="Sign in to check your creator status." />
      </div>
    );
  }

  if (!viewer.isCreator) {
    return (
      <div className="app-page creator-page">
        <PageHeader
          eyebrow="Creator studio"
          title="Creator access"
          description="Creator studio is available to verified creators and administrators."
        />
        <EmptyState
          icon={<Lock size={28} />}
          eyebrow="Creator role"
          title="Creator studio for verified creators."
          description="Creator and administrator accounts can access creator studio. Contact Zimflix for a creator enquiry."
          action={
            <Link className="btn btn-primary" href="/contact">
              Contact the team <ArrowRight size={14} />
            </Link>
          }
          secondaryAction={
            <Link className="btn btn-secondary" href="/home">
              Return home
            </Link>
          }
        />
      </div>
    );
  }

  const studio = await getStudioContent(viewer.user.id);
  const stats = summariseStudio(studio.data);
  const profileUsername = viewer.profile?.username ?? null;

  return (
    <div className="app-page creator-page">
      <PageHeader
        eyebrow="Creator studio"
        title={viewer.profile?.full_name ? `${viewer.profile.full_name}’s studio` : 'Creator studio'}
        description="Catalogue, content status, rights, creator profiles and creator resources."
        actions={
          profileUsername ? (
            <Link className="btn btn-secondary" href={`/profile/${profileUsername}`}>
              <BadgeCheck size={15} /> Public profile
            </Link>
          ) : undefined
        }
      />

      {studio.unavailable && (
        <UnavailableNotice title="Studio content unavailable">
          {studio.error ?? 'Your content records could not be read. No empty state here means no content exists.'}
        </UnavailableNotice>
      )}
      {studio.error && !studio.unavailable && (
        <UnavailableNotice title="Studio query failed">
          {studio.error} — this is a live read failure, not an empty studio.
        </UnavailableNotice>
      )}

      <section className="studio-stat-grid" aria-label="Studio content summary">
        <article>
          <span>Total records</span>
          <strong>{stats.total}</strong>
          <small>{studio.unavailable ? 'Unable to load' : 'Linked to your account'}</small>
        </article>
        <article>
          <span>Published</span>
          <strong>{stats.published}</strong>
          <small>Published catalogue records</small>
        </article>
        <article>
          <span>Drafts</span>
          <strong>{stats.drafts}</strong>
          <small>Draft records</small>
        </article>
        <article>
          <span>Processing</span>
          <strong>{stats.processing}</strong>
          <small>Processing + ready</small>
        </article>
      </section>

      <section className="settings-panel studio-content-panel">
        <div className="settings-panel-head">
          <div>
            <span className="eyebrow">Catalogue</span>
            <h2>Your records</h2>
            <p>Showing up to 100 records linked to your creator account.</p>
          </div>
          <Clapperboard size={20} />
        </div>

        {studio.data.length > 0 ? (
          <div className="admin-table-wrap">
            <table className="admin-table studio-table">
              <thead>
                <tr>
                  <th scope="col">Title</th>
                  <th scope="col">Format</th>
                  <th scope="col">Status</th>
                  <th scope="col">Updated</th>
                  <th scope="col">Public</th>
                </tr>
              </thead>
              <tbody>
                {studio.data.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <strong>{item.title}</strong>
                      {item.synopsis && <small>{item.synopsis}</small>}
                    </td>
                    <td>{item.kind.replace('_', ' ')}</td>
                    <td>
                      <span className={`status-pill status-${item.status}`}>{item.status}</span>
                    </td>
                    <td>{formatDate(item.updated_at, true)}</td>
                    <td>
                      {item.status === 'published' ? (
                        <Link className="text-link" href={`/watch/${item.slug}`}>
                          Open watch page <ArrowRight size={12} />
                        </Link>
                      ) : (
                        <span className="muted">Private</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          !studio.unavailable && (
            <EmptyState
              icon={<LibraryBig size={28} />}
              eyebrow="No records"
              title="Create your first record."
              description="Your published, draft and processing content appears here."
              action={
                <Link className="btn btn-secondary" href="/contact">
                  Contact the team
                </Link>
              }
            />
          )
        )}
      </section>

      <CreatorPlan />
    </div>
  );
}

function CreatorPlan() {
  return (
    <div className="app-info-grid studio-not-enabled">
      <article>
        <BookOpen size={18} />
        <h3>Content + rights</h3>
        <p>Check clearance, accurate credit, rights information, captions, metadata and audience details.</p>
      </article>
      <article>
        <Sparkles size={18} />
        <h3>Creator guidance</h3>
        <p>
          Read the <Link href="/content-guidelines">content guidelines</Link>, <Link href="/copyright">copyright process</Link>{' '}
          and <Link href="/terms">terms</Link>.
        </p>
      </article>
      <article>
        <Lock size={18} />
        <h3>Contact Zimflix</h3>
        <p>Creator, educator, musician, podcast, sport, publisher and partnership enquiries.</p>
        <Link className="text-link" href="/contact">Contact Zimflix</Link>
      </article>
    </div>
  );
}
