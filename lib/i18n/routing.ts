import { createSharedPathnamesNavigation } from 'next-intl/navigation';
import { useLocale as useNextIntlLocale } from 'next-intl';

export const locales = ['en', 'es'] as const;
export const localePrefix = 'always' as const;

export const {
  Link,
  redirect,
  usePathname,
  useRouter,
} = createSharedPathnamesNavigation({ locales, localePrefix });

// Re-export useLocale from next-intl
export const useLocale = useNextIntlLocale;

// Helper to get pathname without locale prefix
export const getPathname = (pathname: string): string => {
  const segments = pathname.split('/').filter(Boolean);
  if (segments.length > 0 && locales.includes(segments[0] as any)) {
    return '/' + segments.slice(1).join('/');
  }
  return pathname;
};
