import { Metadata } from 'next';
import { Link } from '@/lib/i18n/routing';
import { ArrowLeft, Clock, Calendar, XCircle, AlertTriangle } from 'lucide-react';
import { getTranslations } from 'next-intl/server';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('cancellationPolicy.metadata');
  return {
    title: t('title'),
    description: t('description'),
  };
}

export default async function CancellationPolicyPage() {
  const t = await getTranslations('cancellationPolicy');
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
          
          {/* Introduction */}
          <section>
            <p className="text-muted leading-relaxed">
              {t('intro')}
            </p>
          </section>

          {/* Policy 1: Total Flexibility */}
          <section>
            <div className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 border-2 border-green-200 dark:border-green-800 rounded-xl p-6">
              <div className="flex items-start gap-3 mb-4">
                <div className="mt-1 p-2 bg-green-100 dark:bg-green-900/40 rounded-lg">
                  <Clock className="h-6 w-6 text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-green-900 dark:text-green-300">
                    {t('policy1.title')}
                  </h2>
                  <p className="text-green-700 dark:text-green-400 font-semibold mt-1">
                    {t('policy1.subtitle')}
                  </p>
                </div>
              </div>
              
              <div className="space-y-4 ml-0 md:ml-14">
                <div className="bg-white dark:bg-gray-800/50 rounded-lg p-4">
                  <h3 className="text-lg font-semibold text-green-900 dark:text-green-300 mb-3">
                    {t('policy1.refundTitle')}
                  </h3>
                  <ul className="space-y-2">
                    <li className="flex items-start gap-2">
                      <span className="text-green-600 dark:text-green-400 mt-1">✓</span>
                      <span className="text-text">{t('policy1.condition1')}</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-green-600 dark:text-green-400 mt-1">✓</span>
                      <span className="text-text">{t('policy1.condition2')}</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-orange-600 dark:text-orange-400 mt-1">⚠</span>
                      <span className="text-text">{t('policy1.condition3')}</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-red-600 dark:text-red-400 mt-1">✕</span>
                      <span className="text-text">{t('policy1.condition4')}</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </section>

          {/* Policy 2: Standard */}
          <section>
            <div className="bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20 border-2 border-blue-200 dark:border-blue-800 rounded-xl p-6">
              <div className="flex items-start gap-3 mb-4">
                <div className="mt-1 p-2 bg-blue-100 dark:bg-blue-900/40 rounded-lg">
                  <Calendar className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-blue-900 dark:text-blue-300">
                    {t('policy2.title')}
                  </h2>
                  <p className="text-blue-700 dark:text-blue-400 font-semibold mt-1">
                    {t('policy2.subtitle')}
                  </p>
                </div>
              </div>
              
              <div className="space-y-4 ml-0 md:ml-14">
                <div className="bg-white dark:bg-gray-800/50 rounded-lg p-4">
                  <h3 className="text-lg font-semibold text-blue-900 dark:text-blue-300 mb-3">
                    {t('policy2.refundTitle')}
                  </h3>
                  <ul className="space-y-2">
                    <li className="flex items-start gap-2">
                      <span className="text-green-600 dark:text-green-400 mt-1">✓</span>
                      <span className="text-text">{t('policy2.condition1')}</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-orange-600 dark:text-orange-400 mt-1">⚠</span>
                      <span className="text-text">{t('policy2.condition2')}</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-orange-600 dark:text-orange-400 mt-1">⚠</span>
                      <span className="text-text">{t('policy2.condition3')}</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-red-600 dark:text-red-400 mt-1">✕</span>
                      <span className="text-text">{t('policy2.condition4')}</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </section>

          {/* Policy 3: Restrictive */}
          <section>
            <div className="bg-gradient-to-br from-orange-50 to-red-50 dark:from-orange-900/20 dark:to-red-900/20 border-2 border-orange-200 dark:border-orange-800 rounded-xl p-6">
              <div className="flex items-start gap-3 mb-4">
                <div className="mt-1 p-2 bg-orange-100 dark:bg-orange-900/40 rounded-lg">
                  <XCircle className="h-6 w-6 text-orange-600 dark:text-orange-400" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-orange-900 dark:text-orange-300">
                    {t('policy3.title')}
                  </h2>
                  <p className="text-orange-700 dark:text-orange-400 font-semibold mt-1">
                    {t('policy3.subtitle')}
                  </p>
                </div>
              </div>
              
              <div className="space-y-4 ml-0 md:ml-14">
                <div className="bg-white dark:bg-gray-800/50 rounded-lg p-4">
                  <h3 className="text-lg font-semibold text-orange-900 dark:text-orange-300 mb-3">
                    {t('policy3.refundTitle')}
                  </h3>
                  <ul className="space-y-2">
                    <li className="flex items-start gap-2">
                      <span className="text-orange-600 dark:text-orange-400 mt-1">⚠</span>
                      <span className="text-text">{t('policy3.condition1')}</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-orange-600 dark:text-orange-400 mt-1">⚠</span>
                      <span className="text-text">{t('policy3.condition2')}</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-red-600 dark:text-red-400 mt-1">✕</span>
                      <span className="text-text">{t('policy3.condition3')}</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </section>

          {/* Additional Clauses */}
          <section>
            <h2 className="text-2xl font-bold text-text mb-6">{t('additional.title')}</h2>
            
            <div className="space-y-6">
              {/* Force Majeure */}
              <div className="bg-yellow-50 dark:bg-yellow-900/20 border-l-4 border-yellow-400 dark:border-yellow-600 p-5 rounded-r-lg">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="h-6 w-6 text-yellow-600 dark:text-yellow-400 flex-shrink-0 mt-1" />
                  <div>
                    <h3 className="text-lg font-semibold text-yellow-900 dark:text-yellow-300 mb-2">
                      {t('additional.forceMajeure.title')}
                    </h3>
                    <p className="text-yellow-900 dark:text-yellow-100 leading-relaxed">{t('additional.forceMajeure.description')}</p>
                  </div>
                </div>
              </div>

              {/* Modifications */}
              <div className="bg-surface border border-border rounded-xl p-5">
                <h3 className="text-lg font-semibold text-text mb-2">
                  {t('additional.modifications.title')}
                </h3>
                <p className="text-muted leading-relaxed mb-2">
                  {t('additional.modifications.intro')}
                </p>
                <ul className="space-y-2 ml-6">
                  <li className="text-muted flex items-start gap-2">
                    <span className="text-ocean mt-1">•</span>
                    <span>{t('additional.modifications.point1')}</span>
                  </li>
                  <li className="text-muted flex items-start gap-2">
                    <span className="text-ocean mt-1">•</span>
                    <span>{t('additional.modifications.point2')}</span>
                  </li>
                </ul>
              </div>

              {/* No-Show */}
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-5">
                <h3 className="text-lg font-semibold text-red-900 dark:text-red-300 mb-2">
                  {t('additional.noShow.title')}
                </h3>
                <p className="text-red-900 dark:text-red-100 leading-relaxed">{t('additional.noShow.description')}</p>
              </div>
            </div>
          </section>

          {/* How to Cancel */}
          <section>
            <h2 className="text-2xl font-bold text-text mb-4">{t('howToCancel.title')}</h2>
            <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-5">
              <ol className="space-y-3">
                <li className="text-text flex items-start gap-3">
                  <span className="font-bold text-ocean">1.</span>
                  <span>{t('howToCancel.step1')}</span>
                </li>
                <li className="text-text flex items-start gap-3">
                  <span className="font-bold text-ocean">2.</span>
                  <span>{t('howToCancel.step2')}</span>
                </li>
                <li className="text-text flex items-start gap-3">
                  <span className="font-bold text-ocean">3.</span>
                  <span>{t('howToCancel.step3')}</span>
                </li>
                <li className="text-text flex items-start gap-3">
                  <span className="font-bold text-ocean">4.</span>
                  <span>{t('howToCancel.step4')}</span>
                </li>
                <li className="text-text flex items-start gap-3">
                  <span className="font-bold text-ocean">5.</span>
                  <span>{t('howToCancel.step5')}</span>
                </li>
              </ol>
            </div>
          </section>

          {/* Footer Note */}
          <div className="border-t border-border pt-8 mt-10">
            <div className="bg-surface rounded-xl p-6">
              <p className="text-sm text-muted mb-2" dangerouslySetInnerHTML={{ __html: t('footer.importantText') }} />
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
