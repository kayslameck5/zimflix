import type { Metadata } from 'next';
import Link from 'next/link';
import { ShoppingBag, Store, Truck } from 'lucide-react';
import { Artwork } from '@/components/media';
import { Badge, EmptyState, PageHeader, UnavailableNotice } from '@/components/ui';
import { listProducts } from '@/lib/data/catalogue';
import { formatPrice } from '@/lib/utils';

export const metadata: Metadata = { title: 'Market' };

export default async function MarketPage() {
  const result = await listProducts();

  return (
    <div className="app-page">
      <PageHeader
        eyebrow="Zimflix Market"
        title="Discover local makers."
        description="Browse products and sellers across film, music, learning, sport, local food, crafts, fashion, books, events and creator work."
        actions={
          <Link className="btn btn-secondary" href="/market/cart">
            <ShoppingBag size={15} /> Cart
          </Link>
        }
      />

      {result.unavailable && (
        <UnavailableNotice title="Market catalogue unavailable">
          {result.error ?? 'The catalogue service is not connected, so no product or seller records can be read.'}
        </UnavailableNotice>
      )}

      {result.data.length > 0 ? (
        <div className="product-grid">
          {result.data.map((product) => (
            <Link href={`/market/product/${product.slug}`} className="product-card" key={product.id}>
              <Artwork image={product.image_url} title={product.title} kind="square" />
              <div className="product-card-copy">
                <span className="product-category">{product.category ?? 'Local product'}</span>
                <h2>{product.title}</h2>
                <strong>{formatPrice(product.price_cents, product.currency)}</strong>
                <span className="product-stock">
                  {product.status === 'out_of_stock' ? 'Out of stock' : `${product.stock_count} in stock record`}
                </span>
                <Badge tone="outline">Local product</Badge>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<Store size={28} />}
          eyebrow={result.unavailable ? 'Service unavailable' : 'No products'}
          title={result.unavailable ? 'Market unavailable.' : 'No market products published.'}
          description="Discover local makers, sellers, products and creator work across Zimbabwe and the diaspora."
          action={
            <Link className="btn btn-secondary" href="/contact">
              <Truck size={14} /> Seller enquiry
            </Link>
          }
        />
      )}
    </div>
  );
}
