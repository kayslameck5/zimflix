import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Store } from 'lucide-react';
import { Artwork } from '@/components/media';
import { CopyLinkButton } from '@/components/interactions';
import { Badge, UnavailableNotice } from '@/components/ui';
import { getProduct, getSeller } from '@/lib/data/catalogue';
import { formatPrice } from '@/lib/utils';

export const metadata: Metadata = { title: 'Market product' };

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const result = await getProduct(slug);

  if (result.unavailable) {
    return (
      <div className="app-page">
        <UnavailableNotice title="Product unavailable">
          {result.error ?? 'The product record could not be loaded.'}
        </UnavailableNotice>
        <Link className="text-link" href="/market">
          <ArrowLeft size={14} /> Back to Market
        </Link>
      </div>
    );
  }

  if (!result.data) notFound();
  const product = result.data;
  const seller = await getSeller(product.seller_id);

  return (
    <div className="app-page product-detail">
      <Link className="text-link" href="/market">
        <ArrowLeft size={14} /> All market products
      </Link>

      <div className="product-detail-grid">
        <div className="product-detail-art">
          <Artwork image={product.image_url} title={product.title} kind="square" />
        </div>
        <div className="product-detail-copy">
          <Badge tone="gold">{product.category ?? 'Market'}</Badge>
          <h1>{product.title}</h1>
          <p className="product-price">{formatPrice(product.price_cents, product.currency)}</p>
          <p className="watch-synopsis">{product.description ?? 'Product details are shown when supplied by the seller.'}</p>

          {seller.data && (
            <Link className="seller-inline" href={`/market/seller/${seller.data.slug}`}>
              <Store size={15} />
              <span>
                Sold by <strong>{seller.data.display_name}</strong>
                {seller.data.is_verified ? ' · verified seller record' : ' · seller profile'}
              </span>
            </Link>
          )}

          <CopyLinkButton path={`/market/product/${product.slug}`} />
        </div>
      </div>
    </div>
  );
}
