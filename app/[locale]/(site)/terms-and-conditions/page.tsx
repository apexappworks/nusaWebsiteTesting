import { Metadata } from 'next';
import { Link } from '@/lib/i18n/routing';
import { ArrowLeft, AlertTriangle, Shield, FileCheck, Key } from 'lucide-react';
import { getTranslations } from 'next-intl/server';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('termsAndConditions.metadata');
  return {
    title: t('title'),
    description: t('description'),
  };
}

export default async function TermsAndConditionsPage() {
  const t = await getTranslations('termsAndConditions');
  return (
    <div className="min-h-screen bg-bg">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-ocean via-turquoise to-island text-white">
        <div className="max-w-full sm:max-w-4xl lg:max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-14">
          <nav className="mb-4 text-white/80 text-sm">
            <Link href="/" className="underline-offset-4 hover:underline">
              {t('breadcrumb.home')}
            </Link>
            <span className="mx-2">/</span>
            <span>{t('breadcrumb.current')}</span>
          </nav>
          <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold tracking-tight">
            {t('hero.title')}
          </h1>
          <p className="mt-3 max-w-2xl text-sm sm:text-base text-white/90">
            {t('hero.subtitle')}
          </p>
        </div>
      </section>

      {/* Main Content */}
      <div className="max-w-full sm:max-w-4xl lg:max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        <div className="bg-card border border-border rounded-2xl shadow-xl p-4 sm:p-6 md:p-8 lg:p-10 space-y-6 sm:space-y-8 lg:space-y-10">
          
          {/* Section 1 */}
          <section>
            <div className="flex items-start gap-3 mb-4">
              <div className="mt-1 p-2 bg-ocean/10 rounded-lg">
                <FileCheck className="h-6 w-6 text-ocean" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-text">{t('section1.title')}</h2>
              </div>
            </div>
            
            <div className="space-y-4 ml-0 md:ml-14">
              <div>
                <h3 className="text-lg font-semibold text-text mb-2">{t('section1.purpose.title')}</h3>
                <p className="text-muted leading-relaxed">
                  {t('section1.purpose.text')}
                </p>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-text mb-2">{t('section1.role.title')}</h3>
                <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-5">
                  <p className="text-blue-900 dark:text-blue-100 leading-relaxed" dangerouslySetInnerHTML={{ __html: t('section1.role.text') }} />
                </div>
              </div>
            </div>
          </section>

          {/* Section 2 */}
          <section>
            <div className="flex items-start gap-3 mb-4">
              <div className="mt-1 p-2 bg-island/10 rounded-lg">
                <Key className="h-6 w-6 text-island" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-text">{t('section2.title')}</h2>
              </div>
            </div>
            
            <div className="space-y-4 ml-0 md:ml-14">
              <p className="text-muted">
                {t('section2.intro')}
              </p>
              
              <ul className="space-y-3">
                <li className="text-muted flex items-start gap-2">
                  <span className="text-ocean mt-1 font-bold">•</span>
                  <span dangerouslySetInnerHTML={{ __html: t('section2.personalDoc') }} />
                </li>
                <li className="text-muted flex items-start gap-2">
                  <span className="text-ocean mt-1 font-bold">•</span>
                  <span dangerouslySetInnerHTML={{ __html: t('section2.license') }} />
                </li>
                <li className="text-muted flex items-start gap-2">
                  <span className="text-ocean mt-1 font-bold">•</span>
                  <span dangerouslySetInnerHTML={{ __html: t('section2.confirmation') }} />
                </li>
                <li className="text-muted flex items-start gap-2">
                  <span className="text-ocean mt-1 font-bold">•</span>
                  <span dangerouslySetInnerHTML={{ __html: t('section2.minAge') }} />
                </li>
              </ul>

              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-5 mt-4">
                <p className="text-red-900 dark:text-red-100 leading-relaxed" dangerouslySetInnerHTML={{ __html: t('section2.warning') }} />
              </div>
            </div>
          </section>

          {/* Section 3 */}
          <section>
            <h2 className="text-2xl font-bold text-text mb-4">{t('section3.title')}</h2>
            
            <div className="space-y-4 ml-0 md:ml-6">
              <div>
                <h3 className="text-lg font-semibold text-text mb-2">{t('section3.payment.title')}</h3>
                <p className="text-muted leading-relaxed">
                  {t('section3.payment.text')}
                </p>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-text mb-2">{t('section3.cancellation.title')}</h3>
                <p className="text-muted leading-relaxed">
                  {t('section3.cancellation.text')} <Link href="/cancellation-policy" className="text-ocean hover:underline">{t('section3.cancellation.link')}</Link>
                </p>
              </div>
            </div>
          </section>

          {/* Section 4 */}
          <section>
            <h2 className="text-2xl font-bold text-text mb-4">{t('section4.title')}</h2>
            
            <div className="space-y-6 ml-0 md:ml-6">
              <div>
                <h3 className="text-lg font-semibold text-text mb-3">{t('section4.responsibility.title')}</h3>
                <p className="text-muted mb-3" dangerouslySetInnerHTML={{ __html: t('section4.responsibility.intro') }} />
                <ul className="space-y-2">
                  <li className="text-muted flex items-start gap-2">
                    <span className="text-red-600 mt-1">✕</span>
                    <span>{t('section4.responsibility.alcohol')}</span>
                  </li>
                  <li className="text-muted flex items-start gap-2">
                    <span className="text-red-600 mt-1">✕</span>
                    <span>{t('section4.responsibility.subletting')}</span>
                  </li>
                  <li className="text-muted flex items-start gap-2">
                    <span className="text-red-600 mt-1">✕</span>
                    <span>{t('section4.responsibility.overload')}</span>
                  </li>
                  <li className="text-muted flex items-start gap-2">
                    <span className="text-red-600 mt-1">✕</span>
                    <span>{t('section4.responsibility.offroad')}</span>
                  </li>
                  <li className="text-muted flex items-start gap-2">
                    <span className="text-red-600 mt-1">✕</span>
                    <span>{t('section4.responsibility.racing')}</span>
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-text mb-2">{t('section4.accident.title')}</h3>
                <p className="text-muted leading-relaxed">
                  {t('section4.accident.text')}
                </p>
              </div>
            </div>
          </section>

          {/* Section 5 - CRITICAL */}
          <section>
            <div className="bg-yellow-50 dark:bg-yellow-900/20 border-2 border-yellow-400 dark:border-yellow-600 rounded-xl p-6">
              <div className="flex items-start gap-3 mb-4">
                <AlertTriangle className="h-8 w-8 text-yellow-600 dark:text-yellow-400 flex-shrink-0" />
                <div>
                  <h2 className="text-2xl font-bold text-yellow-900 dark:text-yellow-300">
                    {t('section5.title')}
                  </h2>
                  <p className="text-yellow-800 dark:text-yellow-200 font-bold mt-2">
                    {t('section5.subtitle')}
                  </p>
                </div>
              </div>
              
              <p className="text-yellow-900 dark:text-yellow-100 leading-relaxed mb-3" dangerouslySetInnerHTML={{ __html: t('section5.intro') }} />
              <ul className="space-y-2">
                <li className="text-yellow-900 dark:text-yellow-100 flex items-start gap-2">
                  <span className="text-yellow-600 mt-1">•</span>
                  <span>{t('section5.accident')}</span>
                </li>
                <li className="text-yellow-900 dark:text-yellow-100 flex items-start gap-2">
                  <span className="text-yellow-600 mt-1">•</span>
                  <span>{t('section5.mechanical')}</span>
                </li>
                <li className="text-yellow-900 dark:text-yellow-100 flex items-start gap-2">
                  <span className="text-yellow-600 mt-1">•</span>
                  <span>{t('section5.breach')}</span>
                </li>
                <li className="text-yellow-900 dark:text-yellow-100 flex items-start gap-2">
                  <span className="text-yellow-600 mt-1">•</span>
                  <span>{t('section5.fines')}</span>
                </li>
              </ul>
              <p className="text-yellow-900 dark:text-yellow-100 font-bold mt-4">
                {t('section5.conclusion')}
              </p>
            </div>
          </section>

          {/* Section 6 */}
          <section>
            <h2 className="text-2xl font-bold text-text mb-4">{t('section6.title')}</h2>
            
            <div className="space-y-4 ml-0 md:ml-6">
              <div>
                <h3 className="text-lg font-semibold text-text mb-2">{t('section6.deadlines.title')}</h3>
                <p className="text-muted leading-relaxed">
                  {t('section6.deadlines.text')}
                </p>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-text mb-2">{t('section6.fuel.title')}</h3>
                <p className="text-muted leading-relaxed">
                  {t('section6.fuel.text')}
                </p>
              </div>
            </div>
          </section>

          {/* Footer Note */}
          <div className="border-t border-border pt-8 mt-10">
            <div className="bg-surface rounded-xl p-6">
              <p className="text-sm text-muted mb-2">
                {t('footer.acknowledgment')}
              </p>
              <p className="text-sm text-muted">
                <strong className="text-text">{t('footer.lastUpdatedLabel')}</strong> {t('footer.lastUpdatedDate')}
              </p>
            </div>
          </div>
        </div>

        {/* Back Button */}
        <div className="mt-8 text-center">
          <Link 
            href="/"
            className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-nusa text-white rounded-lg hover:opacity-90 transition-opacity font-semibold"
          >
            <ArrowLeft size={20} />
            {t('backToHome')}
          </Link>
        </div>
      </div>
    </div>
  );
}
