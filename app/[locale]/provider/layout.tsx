'use client';

import { ReactNode } from 'react';
import RequireAuth from '@/components/RequireAuth';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Bike, Calendar, DollarSign, ArrowLeft, Home, Wallet, Settings } from 'lucide-react';
import { useTranslations } from 'next-intl';

export default function ProviderLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const t = useTranslations('provider');

  const navItems = [
    {
      label: t('nav.dashboard'),
      href: '/provider/dashboard',
      icon: LayoutDashboard,
    },
    {
      label: t('nav.myBikes'),
      href: '/provider/bikes',
      icon: Bike,
    },
    {
      label: t('nav.bookings'),
      href: '/provider/bookings',
      icon: Calendar,
    },
    {
      label: t('nav.earnings'),
      href: '/provider/earnings',
      icon: DollarSign,
    },
    {
      label: t('nav.payouts'),
      href: '/provider/payouts',
      icon: Wallet,
    },
  ];

  return (
    <RequireAuth>
      <div className="min-h-screen bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Provider Header */}
          <div className="mb-8">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-ocean to-turquoise rounded-lg flex items-center justify-center">
                  <Bike className="text-white" size={24} />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-text">{t('title')}</h1>
                  <p className="text-sm text-muted">{t('subtitle')}</p>
                </div>
              </div>
              <Link
                href="/"
                className="flex items-center gap-2 px-4 py-2 bg-surface border border-border text-text rounded-lg hover:bg-hover transition-colors"
              >
                <Home size={18} />
                <span className="hidden sm:inline">{t('browseAsUser')}</span>
                <ArrowLeft size={16} className="sm:hidden" />
              </Link>
            </div>
          </div>

          {/* Navigation */}
          <div className="mb-8 border-b border-border">
            <nav className="flex gap-6 overflow-x-auto">
              {navItems.map((item) => {
                const isActive = pathname?.includes(item.href);
                const Icon = item.icon;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors whitespace-nowrap ${
                      isActive
                        ? 'border-ocean text-ocean font-medium'
                        : 'border-transparent text-muted hover:text-text hover:border-border'
                    }`}
                  >
                    <Icon size={18} />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Content */}
          <div>{children}</div>
        </div>
      </div>
    </RequireAuth>
  );
}
