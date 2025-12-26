'use client';

import { useTranslations } from 'next-intl';
import { Search, MapPin, Calendar } from 'lucide-react';
import { useRouter } from '@/lib/i18n/routing';
import { useState, FormEvent } from 'react';

export default function SearchBar() {
  const t = useTranslations('search');
  const tTypes = useTranslations('bikeTypes');
  const router = useRouter();
  const [area, setArea] = useState('');
  const [bikeType, setBikeType] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const handleSearch = (e?: FormEvent) => {
    if (e) e.preventDefault();
    
    const params = new URLSearchParams();
    if (area.trim()) params.set('area', area.trim());
    if (bikeType) params.set('type', bikeType);
    if (startDate) params.set('startDate', startDate);
    if (endDate) params.set('endDate', endDate);
    
    const queryString = params.toString();
    router.push(`/explore${queryString ? `?${queryString}` : ''}` as any);
  };

  return (
    <form onSubmit={handleSearch} className="bg-card border border-border rounded-2xl shadow-2xl p-6 md:p-8 max-w-5xl mx-auto">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="relative">
          <label className="block text-sm font-medium text-text mb-2">{t('area')}</label>
          <div className="relative">
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" size={20} />
            <input
              type="text"
              placeholder={t('areaPlaceholder')}
              value={area}
              onChange={(e) => setArea(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-surface border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-ocean text-text placeholder:text-muted"
            />
          </div>
        </div>

        <div className="relative">
          <label htmlFor="startDate" className="block text-sm font-medium text-text mb-2">
            {t('pickupDate')}
          </label>
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-muted pointer-events-none" size={20} />
            <input
              id="startDate"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-surface border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-ocean text-text"
            />
          </div>
        </div>

        <div className="relative">
          <label htmlFor="endDate" className="block text-sm font-medium text-text mb-2">
            {t('returnDate')}
          </label>
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-muted pointer-events-none" size={20} />
            <input
              id="endDate"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              min={startDate || undefined}
              className="w-full pl-10 pr-4 py-3 bg-surface border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-ocean text-text"
            />
          </div>
        </div>

        <div className="relative">
          <label className="block text-sm font-medium text-text mb-2">{t('bikeType')}</label>
          <select
            value={bikeType}
            onChange={(e) => setBikeType(e.target.value)}
            className="w-full px-4 py-3 bg-surface border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-ocean text-text"
          >
            <option value="">{t('allTypes')}</option>
            <option value="scooter">{tTypes('scooter')}</option>
            <option value="moped">{tTypes('moped')}</option>
            <option value="sports">{tTypes('sports')}</option>
            <option value="touring">{tTypes('touring')}</option>
            <option value="standard">{tTypes('standard')}</option>
          </select>
        </div>
      </div>

      <button
        type="submit"
        className="w-full mt-6 bg-gradient-nusa text-white py-4 rounded-lg font-semibold hover:opacity-90 transition-opacity flex items-center justify-center space-x-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean focus-visible:ring-offset-2 focus-visible:ring-offset-card"
      >
        <Search size={20} />
        <span>{t('searchButton')}</span>
      </button>
    </form>
  );
}
