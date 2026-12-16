'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Settings, SlidersHorizontal, UserRound } from 'lucide-react';

const items = [
  { href: '/settings', label: 'Overview', icon: Settings },
  { href: '/settings/account', label: 'Account', icon: UserRound },
  { href: '/settings/preferences', label: 'Preferences', icon: SlidersHorizontal },
];

export function SettingsNav() {
  const pathname = usePathname();
  return (
    <nav className="settings-nav" aria-label="Settings">
      {items.map((item) => {
        const Icon = item.icon;
        const active = pathname === item.href;
        return (
          <Link key={item.href} href={item.href} className={active ? 'is-active' : ''} aria-current={active ? 'page' : undefined}>
            <Icon size={15} /> {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
