import { MarketingFooter, MarketingHeader } from '@/components/site-chrome';

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="marketing-shell">
      <MarketingHeader />
      <main id="main" className="marketing-main">
        {children}
      </main>
      <MarketingFooter />
    </div>
  );
}
