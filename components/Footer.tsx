'use client';

import { Link } from '@/lib/i18n/routing';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { Instagram } from 'lucide-react';

export default function Footer() {
  const t = useTranslations('footer');
  const tNav = useTranslations('navbar');

  return (
    <footer className="bg-surface border-t border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <div className="flex items-center space-x-2 mb-4">
              <Image
                src="/assets/nusaweb new logo.png"
                alt="Nusa Ride Logo"
                width={210}
                height={84}
                className="h-10 w-auto"
              />
            </div>
            <p className="text-sm text-muted">{t('tagline')}</p>
          </div>

          <div>
            <h3 className="font-semibold mb-4 text-text">{t('quickLinks')}</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/explore" className="text-muted hover:text-ocean transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean rounded px-1">
                  {tNav('explore')}
                </Link>
              </li>
              <li>
                <Link href="/about" className="text-muted hover:text-ocean transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean rounded px-1">
                  {tNav('about')}
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-muted hover:text-ocean transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean rounded px-1">
                  {tNav('contact')}
                </Link>
              </li>
              <li>
                <Link href="/terms-and-conditions" className="text-muted hover:text-ocean transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean rounded px-1">
                  {t('rentalAgreement')}
                </Link>
              </li>
              <li>
                <Link href="/cancellation-policy" className="text-muted hover:text-ocean transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean rounded px-1">
                  {t('cancellationPolicy')}
                </Link>
              </li>
              <li>
                <Link href="/supplier-agreement" className="text-muted hover:text-ocean transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean rounded px-1">
                  {t('supplierAgreement')}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold mb-4 text-text">{tNav('contact')}</h3>
            <p className="text-sm text-muted">Lombok, Indonesia</p>
            <p className="text-sm text-muted">info@nusaride.com</p>
            
            {/* Social Media */}
            <div className="mt-4">
              <h4 className="font-medium mb-3 text-text text-sm">Follow Us</h4>
              <a
                href="https://www.instagram.com/nusaride"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-muted hover:text-ocean transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean rounded p-1"
                aria-label="Follow Nusa Ride on Instagram"
              >
                <Instagram size={20} />
                <span className="text-sm">@nusaride</span>
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-border mt-8 pt-8 text-center text-sm text-muted">
          <p>{t('copyright')}</p>
        </div>
      </div>
    </footer>
  );
}
