import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, CalendarDays, Clapperboard, UserRound } from 'lucide-react';
import { FollowButton } from '@/components/interactions';
import { PosterCard } from '@/components/media';
import { Badge, EmptyState, UnavailableNotice } from '@/components/ui';
import { getViewer } from '@/lib/auth/viewer';
import { getProfileByUsername, isFollowing, listCreatorContent } from '@/lib/data/catalogue';
import { formatDate } from '@/lib/utils';

export const metadata: Metadata = { title: 'Profile' };

export default async function ProfilePage({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  const viewer = await getViewer();
  const profileResult = await getProfileByUsername(username.toLowerCase());

  if (profileResult.unavailable) {
    return (
      <div className="app-page">
        <UnavailableNotice title="Profile service unavailable">
          {profileResult.error ?? 'The profile could not be read because the account service is not connected.'}
        </UnavailableNotice>
        <Link className="text-link" href="/home">
          <ArrowLeft size={14} /> Back to home
        </Link>
      </div>
    );
  }

  if (!profileResult.data) notFound();
  const profile = profileResult.data;
  const isSelf = viewer.user?.id === profile.id;
  const [content, followState] = await Promise.all([
    listCreatorContent(profile.id),
    viewer.user && !isSelf ? isFollowing(viewer.user.id, profile.id) : Promise.resolve({ data: false, unavailable: false }),
  ]);

  return (
    <div className="app-page profile-page">
      <div className="profile-hero">
        <div className="profile-avatar-wrap">
          {profile.avatar_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img className="profile-avatar" src={profile.avatar_url} alt="" />
          ) : (
            <span className="profile-avatar profile-avatar-fallback">
              {(profile.full_name ?? profile.username).slice(0, 1).toUpperCase()}
            </span>
          )}
          <span className="profile-avatar-ring" aria-hidden="true" />
        </div>
        <div className="profile-copy">
          <div className="profile-badges">
            <Badge tone={profile.role === 'admin' ? 'gold' : profile.role === 'creator' ? 'green' : 'neutral'}>
              {profile.role}
            </Badge>
            <Badge tone="outline">@{profile.username}</Badge>
          </div>
          <h1>{profile.full_name ?? profile.username}</h1>
          <p className="profile-handle">zimflix profile · @{profile.username}</p>
          {profile.bio ? (
            <p className="profile-bio">{profile.bio}</p>
          ) : (
            <p className="profile-bio is-muted">This profile has no published bio.</p>
          )}
          <p className="profile-joined">
            <CalendarDays size={13} /> Joined {formatDate(profile.created_at) ?? 'date unavailable'}
          </p>
          <div className="profile-actions">
            {isSelf ? (
              <Link className="btn btn-secondary" href="/settings/account">
                <UserRound size={15} /> Edit profile
              </Link>
            ) : (
              <FollowButton creatorId={profile.id} initialActive={Boolean(followState.data)} signedIn={Boolean(viewer.user)} />
            )}
            <Link className="btn btn-ghost" href="/browse">
              Browse catalogue
            </Link>
          </div>
          {followState.unavailable && (
            <p className="help-text">The follow state could not be verified, so the button may reflect an older state.</p>
          )}
        </div>
      </div>

      <section className="profile-content">
        <div className="section-heading">
          <div>
            <span className="eyebrow">Published work</span>
            <h2>Catalogue credits</h2>
            <p>Only published records linked to this profile are shown.</p>
          </div>
          <span className="filter-result">{content.data.length} title{content.data.length === 1 ? '' : 's'}</span>
        </div>

        {content.unavailable && (
          <UnavailableNotice compact title="Published work unavailable">
            {content.error ?? 'The catalogue could not be read, so this profile’s credits cannot be confirmed.'}
          </UnavailableNotice>
        )}
        {content.error && !content.unavailable && (
          <UnavailableNotice compact title="Credit query failed">
            {content.error}
          </UnavailableNotice>
        )}

        {content.data.length > 0 ? (
          <div className="poster-grid">
            {content.data.map((item) => (
              <PosterCard
                key={item.id}
                href={`/watch/${item.slug}`}
                title={item.title}
                subtitle={item.synopsis}
                image={item.poster_url}
                durationSeconds={item.duration_seconds}
                badge={item.kind.replace('_', ' ')}
                meta={item.release_year ? <span>{item.release_year}</span> : null}
              />
            ))}
          </div>
        ) : (
          !content.unavailable && (
            <EmptyState
              icon={<Clapperboard size={28} />}
              eyebrow="No published credits"
              title="No work is published under this profile yet."
              description="A credit appears when a published catalogue record is linked to this account."
              action={
                <Link className="btn btn-secondary" href="/browse">
                  Browse catalogue
                </Link>
              }
            />
          )
        )}
      </section>

      <div className="profile-foot">
        <Link className="text-link" href="/home">
          <ArrowLeft size={14} /> Back to home
        </Link>
        {isSelf && (
          <Link className="text-link" href="/settings/preferences">
            Manage preferences
          </Link>
        )}
      </div>
    </div>
  );
}
