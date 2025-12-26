'use client';

import { useTranslations } from 'next-intl';
import RequireAuth from '@/components/RequireAuth';
import BookingList from '@/components/dashboard/BookingList';

function BookingsPageContent() {
  const t = useTranslations('booking');

  return (
    <div className="min-h-screen bg-bg py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-text">{t('list.title')}</h1>
          <p className="text-muted mt-2">{t('list.subtitle')}</p>
        </div>

        <BookingList />
      </div>
    </div>
  );
}

export default function BookingsPage() {
  return (
    <RequireAuth>
      <BookingsPageContent />
    </RequireAuth>
  );
}
