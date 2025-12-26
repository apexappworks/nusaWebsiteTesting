import { isConfigured, useEmulator } from './config/firebaseEnv';

export const APP = {
  name: 'Nusa Ride',
  baseUrl: process.env.NEXT_PUBLIC_BASE_URL ?? 'http://localhost:3000',
  locales: ['en', 'es'] as const,
  defaultLocale: 'en' as const,
  commissionRate: 0.15,
  ogFallback: '/api/og',
  flags: {
    compare: true,
    favorites: true,
    cookieConsent: true,
    themeSwitch: true,
    useFirebase: isConfigured,
    useEmulator: useEmulator,
  },
  analytics: {
    gaId: process.env.NEXT_PUBLIC_GA_ID || '',
    metaPixelId: process.env.NEXT_PUBLIC_META_PIXEL_ID || '',
    hotjarId: process.env.NEXT_PUBLIC_HOTJAR_ID || '',
    hotjarSv: process.env.NEXT_PUBLIC_HOTJAR_SV || '',
  },
} as const;

export type Locale = (typeof APP.locales)[number];
