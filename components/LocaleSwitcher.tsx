'use client';

import { usePathname, useRouter } from '@/lib/i18n/routing';
import { Globe } from 'lucide-react';

export default function LocaleSwitcher() {
  const router = useRouter();
  const pathname = usePathname();
  
  // Extract locale from pathname to avoid SSR issues on Firebase
  const locale = (pathname.split('/')[1] || 'en') as 'en' | 'es';

  console.log('🌐 LocaleSwitcher - Current locale:', locale);
  console.log('🌐 LocaleSwitcher - Current pathname:', pathname);

  const switchLocale = (newLocale: 'en' | 'es') => {
    console.log('🔄 Switching locale from', locale, 'to', newLocale);
    
    if (newLocale === locale) {
      console.log('⚠️ Same locale, skipping');
      return;
    }
    
    // Use the internationalized router which handles locale switching automatically
    router.push(pathname, { locale: newLocale });
  };

  return (
    <div className="flex items-center space-x-1">
      <Globe size={16} className="text-gray-600" />
      <div className="inline-flex rounded-lg border border-gray-300 overflow-hidden">
        <button
          onClick={() => switchLocale('en')}
          className={`px-3 py-1 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-ocean ${
            locale === 'en'
              ? 'bg-gradient-nusa text-white'
              : 'bg-white text-gray-700 hover:bg-gray-50'
          }`}
          aria-label="Switch to English"
          aria-pressed={locale === 'en'}
        >
          EN
        </button>
        <button
          onClick={() => switchLocale('es')}
          className={`px-3 py-1 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-ocean ${
            locale === 'es'
              ? 'bg-gradient-nusa text-white'
              : 'bg-white text-gray-700 hover:bg-gray-50'
          }`}
          aria-label="Switch to Spanish"
          aria-pressed={locale === 'es'}
        >
          ES
        </button>
      </div>
    </div>
  );
}
