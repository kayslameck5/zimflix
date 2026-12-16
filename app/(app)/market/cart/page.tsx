import type { Metadata } from 'next';
import Link from 'next/link';
import { ShoppingBag } from 'lucide-react';
import { EmptyState, PageHeader } from '@/components/ui';

export const metadata: Metadata = { title: 'Market cart' };

export default function CartPage() {
  return (
    <div className="app-page">
      <PageHeader
        eyebrow="Zimflix Market"
        title="Cart"
        description="Your selected products."
        actions={
          <Link className="btn btn-secondary" href="/market">
            Continue shopping
          </Link>
        }
      />
      <EmptyState
        icon={<ShoppingBag size={28} />}
        eyebrow="Your cart is empty"
        title="Your cart is empty."
        description="Discover local makers and products."
        action={
          <Link className="btn btn-primary" href="/market">
            Browse products
          </Link>
        }
        secondaryAction={
          <Link className="btn btn-secondary" href="/market/orders">
            View orders
          </Link>
        }
      />
    </div>
  );
}
