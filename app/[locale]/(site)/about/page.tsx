import { Metadata } from 'next';
import { Link } from '@/lib/i18n/routing';
import { Shield, CreditCard, MapPin, Sparkles, Bike, Clock } from 'lucide-react';
import testimonials from '@/data/testimonials.json';
import { getTranslations } from 'next-intl/server';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('about.metadata');
  return {
    title: t('title'),
    description: t('description'),
  };
}

export default async function AboutPage() {
  const t = await getTranslations('about');
  const stats = [
    { label: t('stats.providers'), value: '25+' },
    { label: t('stats.bikes'), value: '180+' },
    { label: t('stats.rating'), value: '4.8★' },
  ];

  return (
    <main className="min-h-screen">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-ocean via-turquoise to-island text-white">
        <div className="container mx-auto px-4 py-14">
          <nav className="mb-4 text-white/80">
            <Link href="/" className="underline-offset-4 hover:underline">
              {t('breadcrumb.home')}
            </Link>
            <span className="mx-2">/</span>
            <span>{t('breadcrumb.current')}</span>
          </nav>
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight">
            {t('hero.title')}
          </h1>
          <p className="mt-3 max-w-2xl text-white/90">
            {t('hero.subtitle')}
          </p>

          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            {stats.map((s) => (
              <div key={s.label} className="rounded-2xl bg-white/10 px-5 py-4 backdrop-blur">
                <div className="text-2xl font-bold">{s.value}</div>
                <div className="text-sm opacity-90">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="container mx-auto grid gap-6 px-4 py-12 md:grid-cols-3">
        <ValueCard
          icon={<Shield className="h-5 w-5" />}
          title={t('values.trusted.title')}
          desc={t('values.trusted.description')}
        />
        <ValueCard
          icon={<CreditCard className="h-5 w-5" />}
          title={t('values.secure.title')}
          desc={t('values.secure.description')}
        />
        <ValueCard
          icon={<MapPin className="h-5 w-5" />}
          title={t('values.pickup.title')}
          desc={t('values.pickup.description')}
        />
      </section>

      {/* How it works */}
      <section className="container mx-auto px-4 py-10">
        <h2 className="text-2xl font-bold mb-6">{t('howItWorks.title')}</h2>
        <div className="grid gap-6 md:grid-cols-3">
          <StepCard icon={<Sparkles className="h-5 w-5" />} title={t('howItWorks.search.title')}>
            {t('howItWorks.search.description')}
          </StepCard>
          <StepCard icon={<CreditCard className="h-5 w-5" />} title={t('howItWorks.book.title')}>
            {t('howItWorks.book.description')}
          </StepCard>
          <StepCard icon={<Bike className="h-5 w-5" />} title={t('howItWorks.ride.title')}>
            {t('howItWorks.ride.description')}
          </StepCard>
        </div>
      </section>

      {/* Safety & Support */}
      <section className="container mx-auto px-4 py-10">
        <div className="rounded-2xl border dark:border-gray-700 p-6 md:p-8">
          <h2 className="text-2xl font-bold mb-4">{t('safety.title')}</h2>
          <ul className="grid gap-3 md:grid-cols-2 text-gray-700 dark:text-gray-300">
            <li>• {t('safety.helmet')}</li>
            <li>• {t('safety.cancellation')}</li>
            <li>• {t('safety.verified')}</li>
            <li>
              • {t('safety.support')}{' '}
              <Clock className="inline h-4 w-4" />
            </li>
          </ul>
        </div>
      </section>

      {/* Testimonials (if data exists) */}
      <section className="container mx-auto px-4 py-10">
        <h2 className="text-2xl font-bold mb-6">{t('testimonials.title')}</h2>
        <div className="grid gap-6 md:grid-cols-3">
          {(Array.isArray(testimonials) ? testimonials.slice(0, 3) : []).map(
            (t: any, i: number) => (
              <article key={i} className="rounded-2xl border dark:border-gray-700 p-5">
                <p className="text-gray-700 dark:text-gray-300">&quot;{t.text}&quot;</p>
                <div className="mt-3 text-sm text-gray-500 dark:text-gray-400">— {t.name}</div>
              </article>
            )
          )}
        </div>
      </section>

      {/* CTA banner */}
      <section className="container mx-auto px-4 pb-16">
        <div className="rounded-2xl bg-gradient-to-r from-ocean via-turquoise to-island p-6 text-white flex items-center justify-between gap-6">
          <div>
            <h3 className="text-xl font-semibold">{t('cta.title')}</h3>
            <p className="text-white/90">
              {t('cta.description')}
            </p>
          </div>
          <Link
            href="/explore"
            className="rounded-md bg-white px-4 py-2 font-semibold text-ink hover:opacity-90"
          >
            {t('cta.button')}
          </Link>
        </div>
      </section>
    </main>
  );
}

function ValueCard({
  icon,
  title,
  desc,
}: {
  icon: React.ReactNode;
  title: string;
  desc: string;
}) {
  return (
    <div className="rounded-2xl border dark:border-gray-700 p-6">
      <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-full bg-ocean/10 text-ocean dark:bg-ocean/20">
        {icon}
      </div>
      <h3 className="font-semibold">{title}</h3>
      <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">{desc}</p>
    </div>
  );
}

function StepCard({
  icon,
  title,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border dark:border-gray-700 p-6">
      <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-ocean to-turquoise text-white">
        {icon}
      </div>
      <h3 className="font-semibold">{title}</h3>
      <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">{children}</p>
    </div>
  );
}
