import { Inter } from 'next/font/google';
import ClientProviders from '@/components/ClientProviders';
import { APP } from '@/lib/config';
import './globals.css';

const inter = Inter({ subsets: ['latin'], display: 'swap', preload: true });

export const metadata = {
  metadataBase: new URL(APP.baseUrl),
  title: {
    template: '%s — Nusa Ride',
    default: 'Nusa Ride — Motorcycle Rental Marketplace in Lombok',
  },
  description:
    'Discover the freedom of exploring Lombok on two wheels. Trusted providers, competitive prices, and seamless booking.',
  robots: {
    index: true,
    follow: true,
  },
  alternates: {
    canonical: '/',
    languages: {
      'en': '/en',
      'es': '/es',
    },
  },
  openGraph: {
    title: 'Nusa Ride — Motorcycle Rental Marketplace in Lombok',
    description:
      'Discover the freedom of exploring Lombok on two wheels. Trusted providers, competitive prices, and seamless booking.',
    type: 'website',
    siteName: 'Nusa Ride',
    locale: 'en_US',
    images: [
      {
        url: '/api/og?title=Nusa%20Ride',
        width: 1200,
        height: 630,
        alt: 'Nusa Ride',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Nusa Ride — Motorcycle Rental Marketplace in Lombok',
    description:
      'Discover the freedom of exploring Lombok on two wheels. Trusted providers, competitive prices, and seamless booking.',
    images: ['/api/og?title=Nusa%20Ride'],
  },
  icons: {
    icon: '/favicon.ico',
    apple: '/icons/icon-192.png',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  const theme = localStorage.getItem('nusa-theme-v1') || 'system';
                  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
                  const effective = theme === 'system' ? (prefersDark ? 'dark' : 'light') : theme;
                  if (effective === 'dark') {
                    document.documentElement.classList.add('dark');
                  }
                } catch (e) {
                  // SSR safety - do nothing if localStorage/window not available
                }
              })();
            `,
          }}
        />
        <meta name="theme-color" content="#F8FAFC" media="(prefers-color-scheme: light)" />
        <meta name="theme-color" content="#0B1220" media="(prefers-color-scheme: dark)" />
        <link rel="manifest" href="/manifest.webmanifest" />
      </head>
      <body className={inter.className}>
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-gradient-nusa focus:text-white focus:rounded-lg focus:shadow-lg"
        >
          Skip to content
        </a>
        <ClientProviders>
          <div id="main-content">{children}</div>
        </ClientProviders>
      </body>
    </html>
  );
}
