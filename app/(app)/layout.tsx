import { redirect } from 'next/navigation';
import { getViewer, viewerLabel } from '@/lib/auth/viewer';
import { getUserLibraryCounts } from '@/lib/data/catalogue';
import {
  AppSidebar,
  AppTopbar,
  MobileTabBar,
  type ShellViewer,
} from '@/components/app-shell';

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const viewer = await getViewer();

  if (viewer.configured && !viewer.user) {
    redirect('/login?next=/home');
  }

  const counts = viewer.user ? await getUserLibraryCounts(viewer.user.id) : null;

  const shellViewer: ShellViewer = {
    configured: viewer.configured,
    unavailable: viewer.unavailable,
    displayName: viewer.user ? viewerLabel(viewer) : 'Guest',
    username: viewer.profile?.username ?? null,
    email: viewer.user?.email ?? null,
    isAdmin: viewer.isAdmin,
    isCreator: viewer.isCreator,
    isSignedIn: Boolean(viewer.user),
  };

  return (
    <div className="app-shell">
      <AppSidebar viewer={shellViewer} unreadCount={counts?.notifications ?? null} />
      <div className="app-column">
        <AppTopbar viewer={shellViewer} />
        <main id="main" className="app-main">
          {children}
        </main>
      </div>
      <MobileTabBar />
    </div>
  );
}
