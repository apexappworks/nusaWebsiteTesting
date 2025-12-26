'use client';

import { useTranslations } from 'next-intl';
import { useAuth } from '@/lib/firebase/AuthProvider';
import RequireAuth from '@/components/RequireAuth';
import { User, Mail } from 'lucide-react';

function AccountPageContent() {
  const t = useTranslations('account');
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-bg py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <div className="bg-card border border-border rounded-2xl shadow-xl p-8">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-16 h-16 bg-gradient-nusa rounded-full flex items-center justify-center text-white text-2xl font-bold">
              {user?.email?.[0].toUpperCase() || 'U'}
            </div>
            <div>
              <h1 className="text-3xl font-bold text-text">{t('title')}</h1>
              <p className="text-muted mt-1">{t('subtitle')}</p>
            </div>
          </div>

          <div className="space-y-6">
            <div className="border-t border-border pt-6">
              <h2 className="text-xl font-semibold text-text mb-4">{t('accountInfo')}</h2>
              
              <div className="space-y-4">
                <div className="flex items-center gap-3 p-4 bg-surface rounded-lg">
                  <Mail className="text-muted" size={20} />
                  <div>
                    <p className="text-sm text-muted">{t('emailAddress')}</p>
                    <p className="text-text font-medium">{user?.email}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-4 bg-surface rounded-lg">
                  <User className="text-muted" size={20} />
                  <div>
                    <p className="text-sm text-muted">{t('userId')}</p>
                    <p className="text-text font-mono text-sm">{user?.uid}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="border-t border-border pt-6">
              <p className="text-sm text-muted">
                {t('comingSoon')}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AccountPage() {
  return (
    <RequireAuth>
      <AccountPageContent />
    </RequireAuth>
  );
}
