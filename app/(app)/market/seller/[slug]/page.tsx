import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, BadgeCheck, MapPin, Store } from 'lucide-react';
import { PosterCard } from '@/components/media';
import { Badge, UnavailableNotice } from '@/components/ui';
import { getSeller, listSellerProducts } from '@/lib/data/catalogue';

export const metadata: Metadata = { title: 'Market seller' };

export default async function SellerPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const result = await getSeller(slug);

  if (result.unavailable) {
    return (
      <div className="app-page">
        <UnavailableNotice title="Seller unavailable">
          {result.error ?? 'The seller record could not be loaded.'}
        </UnavailableNotice>
        <Link className="text-link" href="/market">
          <ArrowLeft size={14} /> Back to Market
        </Link>
      </div>
    );
  }

  if (!result.data) notFound();
  const seller = result.data;
  const products = await listSellerProducts(seller.id);

  return (
    <div className="app-page seller-page">
      <Link className="text-link" href="/market">
        <ArrowLeft size={14} /> All market products
      </Link>

      <header className="seller-header">
        <span className="seller-logo">
          {seller.logo_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={seller.logo_url} alt="" />
          ) : (
            <Store size={26} />
          )}
        </span>
        <div>
          <Badge tone={seller.is_verified ? 'green' : 'outline'}>
            {seller.is_verified ? 'Verified seller record' : 'Verification not confirmed'}
          </Badge>
          <h1>{seller.display_name}</h1>
          {seller.city && (
            <p className="watch-meta">
              <MapPin size={13} /> {seller.city}
            </p>
          )}
          {seller.bio && <p className="watch-synopsis">{seller.bio}</p>}
        </div>
        {seller.is_verified && <BadgeCheck size={28} aria-label="Verified seller record" />}
      </header>

      <h2 className="section-subtitle">Products</h2>
      {products.unavailable && (
        <UnavailableNotice compact title="Product list unavailable">
          {products.error ?? 'The seller’s product records could not be read.'}
        </UnavailableNotice>
      )}
      {products.data.length > 0 ? (
        <div className="product-grid">
          {products.data.map((product) => (
            <PosterCard
              key={product.id}
              href={`/market/product/${product.slug}`}
              title={product.title}
              image={product.image_url}
              kind="square"
              meta={<span>{product.currency} {(product.price_cents / 100).toFixed(2)}</span>}
              badge="Local product"
            />
          ))}
        </div>
      ) : (
        !products.unavailable && <p className="app-footnote">This seller has no published products.</p>
      )}
    </div>
  );
}
