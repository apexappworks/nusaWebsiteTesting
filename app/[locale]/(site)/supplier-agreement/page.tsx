import { Metadata } from 'next';
import { Link } from '@/lib/i18n/routing';
import { ArrowLeft, Handshake, DollarSign, Shield, Award, TrendingUp } from 'lucide-react';
import { getTranslations } from 'next-intl/server';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('supplierAgreement.metadata');
  return {
    title: t('title'),
    description: t('description'),
  };
}

export default async function SupplierAgreementPage() {
  const t = await getTranslations('supplierAgreement');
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
        
        {/* Contracting Parties */}
        <div className="bg-card border border-border rounded-2xl shadow-xl p-4 sm:p-6 lg:p-8 mb-6 lg:mb-10">
          <h2 className="text-2xl sm:text-3xl font-bold text-text mb-4 sm:mb-6">{t('parties.title')}</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 lg:gap-8">
            {/* Party A */}
            <div className="bg-surface rounded-xl p-6 border border-border">
              <h3 className="text-xl font-bold text-ocean mb-4">{t('parties.intermediary.title')}</h3>
              <div className="space-y-3 text-sm">
                <div>
                  <p className="font-semibold text-text">{t('parties.intermediary.legalName')}</p>
                  <p className="text-muted">{t('parties.intermediary.legalNameValue')}</p>
                </div>
                <div>
                  <p className="font-semibold text-text">{t('parties.intermediary.representedBy')}</p>
                  <p className="text-muted">{t('parties.intermediary.representedByValue')}</p>
                </div>
                <div>
                  <p className="font-semibold text-text">{t('parties.intermediary.address')}</p>
                  <p className="text-muted">{t('parties.intermediary.addressValue')}</p>
                </div>
                <div>
                  <p className="font-semibold text-text">{t('parties.intermediary.registration')}</p>
                  <p className="text-muted">{t('parties.intermediary.registrationValue')}</p>
                </div>
                <div>
                  <p className="font-semibold text-text">{t('parties.intermediary.email')}</p>
                  <p className="text-muted">{t('parties.intermediary.emailValue')}</p>
                </div>
              </div>
              <p className="text-xs text-muted mt-4 italic">{t('parties.intermediary.hereinafter')}</p>
            </div>

            {/* Party B */}
            <div className="bg-surface rounded-xl p-6 border border-border">
              <h3 className="text-xl font-bold text-island mb-4">{t('parties.supplier.title')}</h3>
              <div className="space-y-3 text-sm">
                <div>
                  <p className="font-semibold text-text">{t('parties.supplier.legalName')}</p>
                  <p className="text-muted">{t('parties.supplier.legalNameValue')}</p>
                </div>
                <div>
                  <p className="font-semibold text-text">{t('parties.supplier.representedBy')}</p>
                  <p className="text-muted">{t('parties.supplier.representedByValue')}</p>
                </div>
                <div>
                  <p className="font-semibold text-text">{t('parties.supplier.address')}</p>
                  <p className="text-muted">{t('parties.supplier.addressValue')}</p>
                </div>
                <div>
                  <p className="font-semibold text-text">{t('parties.supplier.registration')}</p>
                  <p className="text-muted">{t('parties.supplier.registrationValue')}</p>
                </div>
                <div>
                  <p className="font-semibold text-text">{t('parties.supplier.email')}</p>
                  <p className="text-muted">{t('parties.supplier.emailValue')}</p>
                </div>
              </div>
              <p className="text-xs text-muted mt-4 italic">{t('parties.supplier.hereinafter')}</p>
            </div>
          </div>
        </div>

        {/* Clauses */}
        <div className="bg-card border border-border rounded-2xl shadow-xl p-4 sm:p-6 md:p-8 lg:p-10 space-y-6 sm:space-y-8 lg:space-y-10">
          
          {/* Clause 1 */}
          <section>
            <div className="flex items-start gap-3 mb-4">
              <div className="mt-1 p-2 bg-ocean/10 rounded-lg">
                <Handshake className="h-6 w-6 text-ocean" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-text">{t('clause1.title')}</h2>
              </div>
            </div>
            
            <div className="space-y-4 ml-0 md:ml-14">
              <div>
                <h3 className="text-lg font-semibold text-text mb-2">{t('clause1.purpose.title')}</h3>
                <p className="text-muted leading-relaxed">
                  {t('clause1.purpose.text')}
                </p>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-text mb-2">{t('clause1.function.title')}</h3>
                <p className="text-muted leading-relaxed">
                  {t('clause1.function.text')}
                </p>
              </div>
            </div>
          </section>

          {/* Clause 2 */}
          <section>
            <h2 className="text-2xl font-bold text-text mb-4">{t('clause2.title')}</h2>
            <div className="space-y-4 ml-0 md:ml-6">
              <div className="flex items-start gap-3">
                <span className="text-ocean mt-1 font-bold">•</span>
                <div dangerouslySetInnerHTML={{ __html: t('clause2.supply') }} />
              </div>
              <div className="flex items-start gap-3">
                <span className="text-ocean mt-1 font-bold">•</span>
                <div dangerouslySetInnerHTML={{ __html: t('clause2.insurance') }} />
              </div>
              <div className="flex items-start gap-3">
                <span className="text-ocean mt-1 font-bold">•</span>
                <div dangerouslySetInnerHTML={{ __html: t('clause2.pricing') }} />
              </div>
              <div className="flex items-start gap-3">
                <span className="text-ocean mt-1 font-bold">•</span>
                <div dangerouslySetInnerHTML={{ __html: t('clause2.service') }} />
              </div>
            </div>
          </section>

          {/* Clause 3 */}
          <section>
            <h2 className="text-2xl font-bold text-text mb-4">{t('clause3.title')}</h2>
            <div className="space-y-4 ml-0 md:ml-6">
              <div className="flex items-start gap-3">
                <span className="text-ocean mt-1 font-bold">•</span>
                <div dangerouslySetInnerHTML={{ __html: t('clause3.platform') }} />
              </div>
              <div className="flex items-start gap-3">
                <span className="text-ocean mt-1 font-bold">•</span>
                <div dangerouslySetInnerHTML={{ __html: t('clause3.collection') }} />
              </div>
              <div className="flex items-start gap-3">
                <span className="text-ocean mt-1 font-bold">•</span>
                <div dangerouslySetInnerHTML={{ __html: t('clause3.settlement') }} />
              </div>
            </div>
          </section>

          {/* Clause 4 - Economic Regime */}
          <section>
            <div className="flex items-start gap-3 mb-4">
              <div className="mt-1 p-2 bg-island/10 rounded-lg">
                <DollarSign className="h-6 w-6 text-island" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-text">{t('clause4.title')}</h2>
              </div>
            </div>
            
            <div className="space-y-6 ml-0 md:ml-14">
              <div>
                <h3 className="text-lg font-semibold text-text mb-2">{t('clause4.standard.title')}</h3>
                <div className="bg-surface border border-border rounded-lg p-4">
                  <p className="text-text font-bold">{t('clause4.standard.text')}</p>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-text mb-2">{t('clause4.taxes.title')}</h3>
                <p className="text-muted">{t('clause4.taxes.text')}</p>
              </div>

              <div className="bg-gradient-to-r from-yellow-50 to-yellow-100 dark:from-yellow-900/20 dark:to-yellow-800/20 border border-yellow-200 dark:border-yellow-700 rounded-xl p-6">
                <div className="flex items-center gap-2 mb-3">
                  <Award className="h-6 w-6 text-yellow-600 dark:text-yellow-400" />
                  <h3 className="text-lg font-semibold text-yellow-900 dark:text-yellow-100">{t('clause4.launch.title')}</h3>
                </div>
                <p className="text-yellow-800 dark:text-yellow-200 font-semibold">
                  {t('clause4.launch.highlight')}
                </p>
                <p className="text-yellow-700 dark:text-yellow-300 text-sm mt-1">
                  {t('clause4.launch.text')}
                </p>
              </div>

              <div className="bg-gradient-to-r from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 border border-blue-200 dark:border-blue-700 rounded-xl p-6">
                <div className="flex items-center gap-2 mb-3">
                  <Award className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                  <h3 className="text-lg font-semibold text-blue-900 dark:text-blue-100">{t('clause4.performance.title')}</h3>
                </div>
                <p className="text-blue-800 dark:text-blue-200 font-semibold mb-2">
                  {t('clause4.performance.highlight')}
                </p>
                <p className="text-blue-700 dark:text-blue-300 text-sm">
                  {t('clause4.performance.text')}
                </p>
                <p className="text-blue-700 dark:text-blue-300 text-sm mt-2" dangerouslySetInnerHTML={{ __html: t('clause4.performance.bonus') }} />
              </div>

              <div className="bg-gradient-to-r from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 border border-green-200 dark:border-green-700 rounded-xl p-6">
                <div className="flex items-center gap-2 mb-3">
                  <TrendingUp className="h-6 w-6 text-green-600 dark:text-green-400" />
                  <h3 className="text-lg font-semibold text-green-900 dark:text-green-100">{t('clause4.volume.title')}</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-green-200 dark:border-green-700">
                        <th className="text-left py-2 text-green-900 dark:text-green-100">{t('clause4.volume.tableHeader1')}</th>
                        <th className="text-left py-2 text-green-900 dark:text-green-100">{t('clause4.volume.tableHeader2')}</th>
                      </tr>
                    </thead>
                    <tbody className="text-green-800 dark:text-green-200">
                      <tr className="border-b border-green-200 dark:border-green-700">
                        <td className="py-2">{t('clause4.volume.tier1')}</td>
                        <td className="py-2 font-semibold">{t('clause4.volume.tier1Discount')}</td>
                      </tr>
                      <tr className="border-b border-green-200 dark:border-green-700">
                        <td className="py-2">{t('clause4.volume.tier2')}</td>
                        <td className="py-2 font-semibold">{t('clause4.volume.tier2Discount')}</td>
                      </tr>
                      <tr>
                        <td className="py-2">{t('clause4.volume.tier3')}</td>
                        <td className="py-2 font-semibold">{t('clause4.volume.tier3Discount')}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </section>

          {/* Clause 5 - Liability */}
          <section>
            <div className="flex items-start gap-3 mb-4">
              <div className="mt-1 p-2 bg-red-100 dark:bg-red-900/20 rounded-lg">
                <Shield className="h-6 w-6 text-red-600 dark:text-red-400" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-text">{t('clause5.title')}</h2>
              </div>
            </div>
            
            <div className="space-y-6 ml-0 md:ml-14">
              <div>
                <h3 className="text-lg font-semibold text-text mb-2">{t('clause5.exoneration.title')}</h3>
                <div className="bg-yellow-50 dark:bg-yellow-900/20 border-l-4 border-yellow-400 dark:border-yellow-600 p-5 rounded-r-lg">
                  <p className="text-yellow-900 dark:text-yellow-100 leading-relaxed">
                    {t('clause5.exoneration.text')}
                  </p>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-text mb-2">{t('clause5.indemnity.title')}</h3>
                <p className="text-muted leading-relaxed">
                  {t('clause5.indemnity.text')}
                </p>
              </div>

              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-6">
                <h3 className="text-lg font-semibold text-red-900 dark:text-red-100 mb-2">{t('clause5.reputational.title')}</h3>
                <p className="text-red-800 dark:text-red-200 leading-relaxed" dangerouslySetInnerHTML={{ __html: t('clause5.reputational.text') }} />
              </div>

              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-6">
                <h3 className="text-lg font-semibold text-red-900 dark:text-red-100 mb-2">{t('clause5.penalty.title')}</h3>
                <p className="text-red-800 dark:text-red-200 leading-relaxed mb-3">
                  {t('clause5.penalty.text1')}
                </p>
                <p className="text-red-800 dark:text-red-200 leading-relaxed" dangerouslySetInnerHTML={{ __html: t('clause5.penalty.text2') }} />
              </div>
            </div>
          </section>

          {/* Clause 6 */}
          <section>
            <h2 className="text-2xl font-bold text-text mb-4">{t('clause6.title')}</h2>
            <div className="space-y-4 ml-0 md:ml-6">
              <div>
                <h3 className="text-lg font-semibold text-text mb-2">{t('clause6.duration.title')}</h3>
                <p className="text-muted">{t('clause6.duration.text')}</p>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-text mb-2">{t('clause6.termination.title')}</h3>
                <p className="text-muted">
                  {t('clause6.termination.text')}
                </p>
              </div>
            </div>
          </section>

          {/* Clause 7 */}
          <section>
            <h2 className="text-2xl font-bold text-text mb-4">{t('clause7.title')}</h2>
            <div className="space-y-3 ml-0 md:ml-6">
              <p className="text-muted" dangerouslySetInnerHTML={{ __html: t('clause7.law') }} />
              <p className="text-muted" dangerouslySetInnerHTML={{ __html: t('clause7.jurisdiction') }} />
            </div>
          </section>

          {/* Signature Section */}
          <section className="border-t border-border pt-8 mt-10">
            <h2 className="text-2xl font-bold text-text mb-6 text-center">{t('signature.title')}</h2>
            <div className="grid md:grid-cols-2 gap-8">
              <div className="bg-surface rounded-xl p-6 border border-border">
                <h3 className="font-bold text-ocean mb-4">{t('signature.intermediaryTitle')}</h3>
                <div className="space-y-3 text-sm">
                  <p className="text-muted">{t('signature.name')} {t('signature.nameValue')}</p>
                  <p className="text-muted">{t('signature.roleTitle')} {t('signature.titleValue')}</p>
                  <div className="mt-6 pt-6 border-t border-border">
                    <p className="text-muted text-xs">{t('signature.signatureLabel')}</p>
                  </div>
                </div>
              </div>
              <div className="bg-surface rounded-xl p-6 border border-border">
                <h3 className="font-bold text-island mb-4">{t('signature.supplierTitle')}</h3>
                <div className="space-y-3 text-sm">
                  <p className="text-muted">{t('signature.name')} {t('signature.supplierNameValue')}</p>
                  <p className="text-muted">{t('signature.roleTitle')} {t('signature.supplierTitleValue')}</p>
                  <div className="mt-6 pt-6 border-t border-border">
                    <p className="text-muted text-xs">{t('signature.signatureLabel')}</p>
                  </div>
                </div>
              </div>
            </div>
          </section>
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
