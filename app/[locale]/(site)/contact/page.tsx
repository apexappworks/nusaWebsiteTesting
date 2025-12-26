import { Metadata } from 'next';
import { Link } from '@/lib/i18n/routing';
import ContactForm from '@/components/ContactForm.client';
import { Mail, MessageSquare, MapPin, HelpCircle } from 'lucide-react';
import dynamic from 'next/dynamic';
import { getTranslations } from 'next-intl/server';

const MapPlaceholder = dynamic(
  () =>
    import('@/components/MapPlaceholder').catch(() =>
      Promise.resolve(() => (
        <div className="rounded-xl border dark:border-gray-700 p-10 text-center text-sm text-gray-500">
          Google Maps coming soon
        </div>
      ))
    ),
  { ssr: false }
);

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('contact.metadata');
  return {
    title: t('title'),
    description: t('description'),
  };
}

export default async function ContactPage() {
  const t = await getTranslations('contact');
  return (
    <main className="min-h-screen">
      {/* Hero */}
      <section className="bg-gradient-to-br from-ocean via-turquoise to-island text-white">
        <div className="container mx-auto px-4 py-12">
          <nav className="mb-3 text-white/80">
            <Link href="/" className="underline-offset-4 hover:underline">
              {t('breadcrumb.home')}
            </Link>
            <span className="mx-2">/</span>
            <span>{t('breadcrumb.current')}</span>
          </nav>
          <h1 className="text-4xl font-extrabold tracking-tight">{t('hero.title')}</h1>
          <p className="mt-2 max-w-2xl text-white/90">
            {t('hero.subtitle')}
          </p>
        </div>
      </section>

      <section className="container mx-auto grid gap-8 px-4 py-10 md:grid-cols-3">
        {/* Quick options */}
        <div className="space-y-4 md:col-span-1">
          <InfoCard
            icon={<Mail className="h-5 w-5" />}
            title={t('info.email.title')}
            desc={t('info.email.value')}
            action={
              <a 
                href="mailto:info@nusaride.com?cc=support@nusaride.com&subject=Contact%20Us%20Inquiry"
                className="text-ocean underline underline-offset-4 hover:text-turquoise transition-colors"
              >
                Open Email Client
              </a>
            }
          />
          <InfoCard
            icon={<MessageSquare className="h-5 w-5" />}
            title={t('info.whatsapp.title')}
            desc={t('info.whatsapp.value')}
          />
          <InfoCard
            icon={<HelpCircle className="h-5 w-5" />}
            title={t('info.help.title')}
            desc={t('info.help.description')}
            action={
              <Link href="/faq" className="text-ocean underline underline-offset-4">
                {t('info.help.link')}
              </Link>
            }
          />
        </div>

        {/* Form + Map */}
        <div className="md:col-span-2 grid gap-8">
          <ContactForm />
          <div className="rounded-2xl border dark:border-gray-700 p-4">
            <div className="mb-3 flex items-center gap-2">
              <MapPin className="h-5 w-5 text-ocean" />
              <h2 className="font-semibold">{t('location.title')}</h2>
            </div>
            <p className="mb-3 text-sm text-gray-600 dark:text-gray-300">
              {t('location.address')}
            </p>
            <MapPlaceholder address="Lombok, Indonesia" />
          </div>
        </div>
      </section>
    </main>
  );
}

function InfoCard({
  icon,
  title,
  desc,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  desc: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border dark:border-gray-700 p-5">
      <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-full bg-ocean/10 text-ocean dark:bg-ocean/20">
        {icon}
      </div>
      <h3 className="font-semibold">{title}</h3>
      <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">{desc}</p>
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
