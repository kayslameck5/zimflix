import type { Metadata } from 'next';
import Link from 'next/link';
import { ReceiptText } from 'lucide-react';
import { AccessNotice, EmptyState, PageHeader } from '@/components/ui';
import { getViewer } from '@/lib/auth/viewer';

export const metadata: Metadata = { title: 'Orders' };

export default async function OrdersPage() {
  const viewer = await getViewer();

  if (!viewer.user) {
    return (
      <div className="app-page">
        <PageHeader eyebrow="Zimflix Market" title="Your orders" description="Order history for your account." />
        <AccessNotice
          title="Sign in to view orders"
          description="Orders you place appear here."
          href="/login?next=/market/orders"
          label="Sign in"
        />
      </div>
    );
  }

  return (
    <div className="app-page">
      <PageHeader eyebrow="Zimflix Market" title="Your orders" description="Recent orders, delivery, returns and receipts." />
      <EmptyState
        icon={<ReceiptText size={28} />}
        eyebrow="No orders yet"
        title="No orders yet."
        description="Your orders will appear here."
        action={
          <Link className="btn btn-primary" href="/market">
            Browse Market
          </Link>
        }
      />
    </div>
  );
}
