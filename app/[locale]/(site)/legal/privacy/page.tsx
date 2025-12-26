import { useTranslations } from 'next-intl';
import Breadcrumbs from '@/components/Breadcrumbs';

export const metadata = {
  title: 'Privacy Policy',
};

export default function PrivacyPage() {
  const t = useTranslations('privacy');

  return (
    <div className="min-h-screen bg-cloud py-8 md:py-12">
      <div className="max-w-full sm:max-w-3xl lg:max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <Breadcrumbs items={[{ href: '/', label: 'Home' }, { label: t('title') }]} />

        <div className="bg-white rounded-xl shadow-md p-4 sm:p-6 lg:p-8">
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-ink mb-4">{t('title')}</h1>
          <p className="text-xs sm:text-sm text-gray-500 mb-6 lg:mb-8">{t('lastUpdated')}: November 2024</p>

          <div className="prose prose-sm sm:prose-base lg:prose-lg max-w-none space-y-4 sm:space-y-6">
            <section>
              <h2 className="text-2xl font-bold text-ink mb-3">{t('section1Title')}</h2>
              <p className="text-gray-700">{t('section1Content')}</p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-ink mb-3">{t('section2Title')}</h2>
              <p className="text-gray-700">{t('section2Content')}</p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-ink mb-3">{t('section3Title')}</h2>
              <p className="text-gray-700">{t('section3Content')}</p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-ink mb-3">{t('section4Title')}</h2>
              <p className="text-gray-700">{t('section4Content')}</p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-ink mb-3">{t('section5Title')}</h2>
              <p className="text-gray-700">{t('section5Content')}</p>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
