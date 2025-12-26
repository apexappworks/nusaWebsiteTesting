'use client';

import { DollarSign } from 'lucide-react';
import { useCurrency } from '@/lib/CurrencyProvider';

export default function CurrencySwitcher() {
  const { currency, setCurrency } = useCurrency();

  return (
    <div className="flex items-center space-x-1">
      <DollarSign size={16} className="text-gray-600" />
      <div className="inline-flex rounded-lg border border-gray-300 overflow-hidden">
        <button
          onClick={() => setCurrency('EUR')}
          className={`px-3 py-1 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-ocean ${
            currency === 'EUR'
              ? 'bg-gradient-nusa text-white'
              : 'bg-white text-gray-700 hover:bg-gray-50'
          }`}
          aria-label="Switch to EUR"
          aria-pressed={currency === 'EUR'}
        >
          EUR
        </button>
        <button
          onClick={() => setCurrency('IDR')}
          className={`px-3 py-1 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-ocean ${
            currency === 'IDR'
              ? 'bg-gradient-nusa text-white'
              : 'bg-white text-gray-700 hover:bg-gray-50'
          }`}
          aria-label="Switch to IDR"
          aria-pressed={currency === 'IDR'}
        >
          IDR
        </button>
      </div>
    </div>
  );
}
