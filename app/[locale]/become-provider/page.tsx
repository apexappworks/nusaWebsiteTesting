'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/lib/firebase/AuthProvider';
import { useRouter } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { submitProviderApplication, getUserApplicationStatus } from '@/app/actions/providerApplication';
import RequireAuth from '@/components/RequireAuth';
import { Building2, User, Phone, MapPin, FileText, CheckCircle, Clock, XCircle, Loader2 } from 'lucide-react';

export default function BecomeProviderPage() {
  const t = useTranslations('becomeProvider');
  const { user } = useAuth();
  const router = useRouter();
  const locale = useLocale();

  const [loading, setLoading] = useState(false);
  const [checkingStatus, setCheckingStatus] = useState(true);
  const [applicationStatus, setApplicationStatus] = useState<any>(null);
  
  const [formData, setFormData] = useState({
    businessName: '',
    businessAddress: '',
    city: '',
    phoneNumber: '',
    taxId: '',
    bio: '',
    yearsOfExperience: '',
    numberOfBikes: '',
    acceptedTerms: false,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  // Check if user already has an application
  useEffect(() => {
    async function checkStatus() {
      if (!user) return;

      setCheckingStatus(true);
      const result = await getUserApplicationStatus(user.uid);
      
      if (result.success && result.hasApplication) {
        setApplicationStatus(result.application);
      }
      setCheckingStatus(false);
    }

    checkStatus();
  }, [user]);

  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.businessName.trim()) newErrors.businessName = t('validation.businessNameRequired');
    if (!formData.businessAddress.trim()) newErrors.businessAddress = t('validation.businessAddressRequired');
    if (!formData.city.trim()) newErrors.city = t('validation.cityRequired');
    if (!formData.phoneNumber.trim()) newErrors.phoneNumber = t('validation.phoneRequired');
    if (!formData.bio.trim()) newErrors.bio = t('validation.bioRequired');
    if (formData.bio.trim().length < 50) newErrors.bio = t('validation.bioMinLength');
    if (!formData.acceptedTerms) newErrors.acceptedTerms = t('validation.termsRequired');

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) return;
    if (!user) return;

    setLoading(true);

    const result = await submitProviderApplication(
      {
        businessName: formData.businessName,
        businessAddress: formData.businessAddress,
        city: formData.city,
        phoneNumber: formData.phoneNumber,
        taxId: formData.taxId || undefined,
        bio: formData.bio,
        yearsOfExperience: formData.yearsOfExperience ? parseInt(formData.yearsOfExperience) : undefined,
        numberOfBikes: formData.numberOfBikes ? parseInt(formData.numberOfBikes) : undefined,
        acceptedTerms: formData.acceptedTerms,
      },
      user.uid,
      user.email || '',
      user.displayName || 'User'
    );

    if (result.success) {
      // Refresh status
      const statusResult = await getUserApplicationStatus(user.uid);
      if (statusResult.success && statusResult.hasApplication) {
        setApplicationStatus(statusResult.application);
      }
    } else {
      alert(result.error || 'Failed to submit application');
    }

    setLoading(false);
  };

  if (checkingStatus) {
    return (
      <RequireAuth>
        <div className="min-h-screen bg-background flex items-center justify-center">
          <div className="text-center">
            <Loader2 className="w-12 h-12 animate-spin text-ocean mx-auto mb-4" />
            <p className="text-muted">{t('checkingStatus')}</p>
          </div>
        </div>
      </RequireAuth>
    );
  }

  // If user already has an application, show status
  if (applicationStatus) {
    return (
      <RequireAuth>
        <div className="min-h-screen bg-background py-12 px-4">
          <div className="max-w-3xl mx-auto">
            <div className="bg-card border border-border rounded-xl p-8">
              {/* Status Icon */}
              <div className="flex justify-center mb-6">
                {applicationStatus.status === 'pending' && (
                  <div className="w-20 h-20 bg-orange-100 dark:bg-orange-900/30 rounded-full flex items-center justify-center">
                    <Clock className="text-orange-600 dark:text-orange-400" size={40} />
                  </div>
                )}
                {applicationStatus.status === 'approved' && (
                  <div className="w-20 h-20 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center">
                    <CheckCircle className="text-green-600 dark:text-green-400" size={40} />
                  </div>
                )}
                {applicationStatus.status === 'rejected' && (
                  <div className="w-20 h-20 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center">
                    <XCircle className="text-red-600 dark:text-red-400" size={40} />
                  </div>
                )}
                {applicationStatus.status === 'under_review' && (
                  <div className="w-20 h-20 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center">
                    <FileText className="text-blue-600 dark:text-blue-400" size={40} />
                  </div>
                )}
              </div>

              {/* Status Message */}
              <div className="text-center mb-8">
                <h1 className="text-3xl font-bold text-text mb-2">
                  {applicationStatus.status === 'pending' && t('status.pending')}
                  {applicationStatus.status === 'approved' && t('status.approved')}
                  {applicationStatus.status === 'rejected' && t('status.rejected')}
                  {applicationStatus.status === 'under_review' && t('status.underReview')}
                </h1>
                <p className="text-muted">
                  {applicationStatus.status === 'pending' && t('status.pendingDesc')}
                  {applicationStatus.status === 'approved' && t('status.approvedDesc')}
                  {applicationStatus.status === 'rejected' && t('status.rejectedDesc')}
                  {applicationStatus.status === 'under_review' && t('status.underReviewDesc')}
                </p>
              </div>

              {/* Application Details */}
              <div className="bg-surface rounded-lg p-6 mb-6">
                <h3 className="font-semibold text-text mb-4">{t('status.detailsTitle')}</h3>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted">{t('status.businessName')}</span>
                    <span className="text-text font-medium">{applicationStatus.businessName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted">{t('status.city')}</span>
                    <span className="text-text font-medium">{applicationStatus.city}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted">{t('status.submitted')}</span>
                    <span className="text-text font-medium">
                      {applicationStatus.submittedAt?.toDate?.().toLocaleDateString() || 'N/A'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted">{t('status.status')}</span>
                    <span className={`font-medium ${
                      applicationStatus.status === 'pending' ? 'text-orange-600' :
                      applicationStatus.status === 'approved' ? 'text-green-600' :
                      applicationStatus.status === 'rejected' ? 'text-red-600' :
                      'text-blue-600'
                    }`}>
                      {applicationStatus.status.toUpperCase()}
                    </span>
                  </div>
                </div>
              </div>

              {/* Rejection Reason */}
              {applicationStatus.status === 'rejected' && applicationStatus.rejectionReason && (
                <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 mb-6">
                  <p className="text-sm text-red-800 dark:text-red-300">
                    <strong>{t('status.reason')}</strong> {applicationStatus.rejectionReason}
                  </p>
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-4">
                {applicationStatus.status === 'approved' && (
                  <button
                    onClick={() => router.push('/provider/dashboard')}
                    className="flex-1 px-6 py-3 bg-ocean text-white rounded-lg hover:bg-opacity-90 transition-colors"
                  >
                    {t('status.goToDashboard')}
                  </button>
                )}
                <button
                  onClick={() => router.push('/')}
                  className="flex-1 px-6 py-3 bg-surface border border-border text-text rounded-lg hover:bg-border transition-colors"
                >
                  {t('status.backToHome')}
                </button>
              </div>
            </div>
          </div>
        </div>
      </RequireAuth>
    );
  }

  // Show application form
  return (
    <RequireAuth>
      <div className="min-h-screen bg-background py-12 px-4">
        <div className="max-w-3xl mx-auto">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-br from-ocean to-turquoise rounded-full flex items-center justify-center mx-auto mb-4">
              <Building2 className="text-white" size={32} />
            </div>
            <h1 className="text-4xl font-bold text-text mb-2">{t('title')}</h1>
            <p className="text-muted">
              {t('subtitle')}
            </p>
          </div>

          {/* Benefits */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <div className="bg-card border border-border rounded-lg p-4 text-center">
              <div className="text-3xl mb-2">💰</div>
              <h3 className="font-semibold text-text mb-1">{t('benefits.earn')}</h3>
              <p className="text-sm text-muted">{t('benefits.earnDesc')}</p>
            </div>
            <div className="bg-card border border-border rounded-lg p-4 text-center">
              <div className="text-3xl mb-2">📊</div>
              <h3 className="font-semibold text-text mb-1">{t('benefits.management')}</h3>
              <p className="text-sm text-muted">{t('benefits.managementDesc')}</p>
            </div>
            <div className="bg-card border border-border rounded-lg p-4 text-center">
              <div className="text-3xl mb-2">🚀</div>
              <h3 className="font-semibold text-text mb-1">{t('benefits.grow')}</h3>
              <p className="text-sm text-muted">{t('benefits.growDesc')}</p>
            </div>
          </div>

          {/* Application Form */}
          <form onSubmit={handleSubmit} className="bg-card border border-border rounded-xl p-8">
            <h2 className="text-2xl font-bold text-text mb-6">{t('form.title')}</h2>

            {/* Business Information */}
            <div className="space-y-6 mb-8">
              <h3 className="text-lg font-semibold text-text flex items-center gap-2">
                <Building2 size={20} className="text-ocean" />
                {t('form.businessInfo')}
              </h3>

              <div>
                <label className="block text-sm font-medium text-text mb-2">
                  {t('form.businessName')} *
                </label>
                <input
                  type="text"
                  required
                  value={formData.businessName}
                  onChange={(e) => setFormData({ ...formData, businessName: e.target.value })}
                  className={`w-full px-4 py-3 bg-surface border rounded-lg focus:outline-none focus:ring-2 focus:ring-ocean ${
                    errors.businessName ? 'border-red-500' : 'border-border'
                  }`}
                  placeholder={t('form.businessNamePlaceholder')}
                />
                {errors.businessName && (
                  <p className="text-red-500 text-sm mt-1">{errors.businessName}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-text mb-2">
                  {t('form.businessAddress')} *
                </label>
                <input
                  type="text"
                  required
                  value={formData.businessAddress}
                  onChange={(e) => setFormData({ ...formData, businessAddress: e.target.value })}
                  className={`w-full px-4 py-3 bg-surface border rounded-lg focus:outline-none focus:ring-2 focus:ring-ocean ${
                    errors.businessAddress ? 'border-red-500' : 'border-border'
                  }`}
                  placeholder={t('form.businessAddressPlaceholder')}
                />
                {errors.businessAddress && (
                  <p className="text-red-500 text-sm mt-1">{errors.businessAddress}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-text mb-2">
                    {t('form.city')} *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className={`w-full px-4 py-3 bg-surface border rounded-lg focus:outline-none focus:ring-2 focus:ring-ocean ${
                      errors.city ? 'border-red-500' : 'border-border'
                    }`}
                    placeholder={t('form.cityPlaceholder')}
                  />
                  {errors.city && (
                    <p className="text-red-500 text-sm mt-1">{errors.city}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-text mb-2">
                    {t('form.phoneNumber')} *
                  </label>
                  <input
                    type="tel"
                    required
                    value={formData.phoneNumber}
                    onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                    className={`w-full px-4 py-3 bg-surface border rounded-lg focus:outline-none focus:ring-2 focus:ring-ocean ${
                      errors.phoneNumber ? 'border-red-500' : 'border-border'
                    }`}
                    placeholder={t('form.phonePlaceholder')}
                  />
                  {errors.phoneNumber && (
                    <p className="text-red-500 text-sm mt-1">{errors.phoneNumber}</p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-text mb-2">
                  {t('form.taxId')}
                </label>
                <input
                  type="text"
                  value={formData.taxId}
                  onChange={(e) => setFormData({ ...formData, taxId: e.target.value })}
                  className="w-full px-4 py-3 bg-surface border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-ocean"
                  placeholder={t('form.taxIdPlaceholder')}
                />
              </div>
            </div>

            {/* Additional Information */}
            <div className="space-y-6 mb-8">
              <h3 className="text-lg font-semibold text-text flex items-center gap-2">
                <User size={20} className="text-ocean" />
                {t('form.additionalInfo')}
              </h3>

              <div>
                <label className="block text-sm font-medium text-text mb-2">
                  {t('form.bio')}
                </label>
                <textarea
                  required
                  rows={5}
                  value={formData.bio}
                  onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                  className={`w-full px-4 py-3 bg-surface border rounded-lg focus:outline-none focus:ring-2 focus:ring-ocean resize-none ${
                    errors.bio ? 'border-red-500' : 'border-border'
                  }`}
                  placeholder={t('form.bioPlaceholder')}
                />
                <div className="flex justify-between mt-1">
                  {errors.bio ? (
                    <p className="text-red-500 text-sm">{errors.bio}</p>
                  ) : (
                    <span className="text-xs text-muted">{formData.bio.length} / 50 characters</span>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-text mb-2">
                    {t('form.yearsExperience')}
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="50"
                    value={formData.yearsOfExperience}
                    onChange={(e) => setFormData({ ...formData, yearsOfExperience: e.target.value })}
                    className="w-full px-4 py-3 bg-surface border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-ocean"
                    placeholder="0"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-text mb-2">
                    {t('form.numberOfBikes')}
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={formData.numberOfBikes}
                    onChange={(e) => setFormData({ ...formData, numberOfBikes: e.target.value })}
                    className="w-full px-4 py-3 bg-surface border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-ocean"
                    placeholder="0"
                  />
                </div>
              </div>
            </div>

            {/* Terms & Conditions */}
            <div className="mb-8 p-6 bg-yellow-50 dark:bg-yellow-900/10 border border-yellow-200 dark:border-yellow-800 rounded-lg">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.acceptedTerms}
                  onChange={(e) => setFormData({ ...formData, acceptedTerms: e.target.checked })}
                  className="mt-1 w-5 h-5 text-ocean bg-surface border-border rounded focus:ring-2 focus:ring-ocean"
                />
                <div className="flex-1">
                  <span className="text-text font-semibold">
                    {t('form.acceptTerms')}{' '}
                    <a
                      href={`/${locale}/supplier-agreement`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-ocean hover:text-turquoise underline"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {t('form.supplierAgreement')}
                    </a>
                    {' '}*
                  </span>
                  <p className="text-sm text-muted mt-2">
                    {t('form.termsDescription')}
                  </p>
                  {errors.acceptedTerms && (
                    <p className="text-red-500 text-sm mt-1">{errors.acceptedTerms}</p>
                  )}
                </div>
              </label>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full px-6 py-4 bg-gradient-to-r from-ocean to-turquoise text-white rounded-lg font-semibold hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="animate-spin" size={20} />
                  {t('form.submitButton')}...
                </>
              ) : (
                <>
                  <CheckCircle size={20} />
                  {t('form.submitButton')}
                </>
              )}
            </button>

            <p className="text-center text-sm text-muted mt-4">
              {t('form.reviewNotice')}
            </p>
          </form>
        </div>
      </div>
    </RequireAuth>
  );
}
