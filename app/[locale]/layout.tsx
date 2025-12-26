import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';
import { notFound } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import CompareBar from '@/components/CompareBar';
import CookieConsent from '@/components/CookieConsent';

const locales = ['en', 'es'];

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  
  // Validate locale
  if (!locales.includes(locale)) {
    notFound();
  }
  
  console.log('🌍 LocaleLayout - Detected locale:', locale);
  
  // Load messages
  const messages = await getMessages({ locale });

  return (
    <NextIntlClientProvider messages={messages} locale={locale}>
      <Navbar />
      <main className="min-h-screen">{children}</main>
      <Footer />
      <CompareBar />
      <CookieConsent />
    </NextIntlClientProvider>
  );
}
