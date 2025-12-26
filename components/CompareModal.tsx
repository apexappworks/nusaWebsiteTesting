'use client';

import { useTranslations } from 'next-intl';
import Modal from './ui/Modal';
import RatingStars from './RatingStars';
import { useCurrency } from '@/lib/CurrencyProvider';
import { formatCurrency, eurToIdr } from '@/lib/currency';
import type { Bike } from '@/lib/types';

interface CompareModalProps {
  isOpen: boolean;
  onClose: () => void;
  bikes: Bike[];
}

export default function CompareModal({ isOpen, onClose, bikes }: CompareModalProps) {
  const t = useTranslations('compare');
  const tBike = useTranslations('bike');
  const { currency } = useCurrency();

  const specs = [
    { key: 'dailyPriceEUR', label: t('pricePerDay') },
    { key: 'type', label: t('type') },
    { key: 'location.area', label: t('area') },
    { key: 'specs.engineCC', label: t('engine') },
    { key: 'specs.transmission', label: t('transmission') },
    { key: 'specs.depositEUR', label: t('deposit') },
    { key: 'specs.helmetIncluded', label: t('helmetIncluded') },
    { key: 'rating', label: t('rating') },
  ];

  const getValue = (bike: Bike, key: string): any => {
    const keys = key.split('.');
    let value: any = bike;
    for (const k of keys) {
      value = value?.[k];
    }
    return value;
  };

  const formatValue = (bike: Bike, key: string) => {
    const value = getValue(bike, key);

    if (key === 'dailyPriceEUR') {
      const price = currency === 'EUR' ? value : eurToIdr(value);
      return formatCurrency(price, currency);
    }

    if (key === 'specs.depositEUR') {
      const deposit = currency === 'EUR' ? value : eurToIdr(value);
      return formatCurrency(deposit, currency);
    }

    if (key === 'specs.helmetIncluded') {
      return value ? '✓ Yes' : '✗ No';
    }

    if (key === 'rating') {
      return value ? <RatingStars rating={value} size={16} /> : 'N/A';
    }

    if (key === 'specs.transmission') {
      return value ? value.charAt(0).toUpperCase() + value.slice(1) : 'N/A';
    }

    if (key === 'type') {
      return value ? value.charAt(0).toUpperCase() + value.slice(1) : 'N/A';
    }

    return value || 'N/A';
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={t('compareTitle')} size="lg">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-200">
              <th scope="col" className="text-left py-3 px-4 font-medium text-gray-600 w-1/4">
                {t('specification')}
              </th>
              {bikes.map((bike) => (
                <th key={bike.id} scope="col" className="text-left py-3 px-4 font-semibold text-ink">
                  <div className="max-w-[200px]">
                    <p className="truncate">{bike.title}</p>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {specs.map((spec) => (
              <tr key={spec.key} className="hover:bg-gray-50">
                <td scope="row" className="py-3 px-4 font-medium text-gray-700">
                  {spec.label}
                </td>
                {bikes.map((bike) => (
                  <td key={bike.id} className="py-3 px-4 text-gray-900">
                    {formatValue(bike, spec.key)}
                  </td>
                ))}
              </tr>
            ))}
            <tr className="hover:bg-gray-50">
              <td scope="row" className="py-3 px-4 font-medium text-gray-700">
                {t('features')}
              </td>
              {bikes.map((bike) => (
                <td key={bike.id} className="py-3 px-4">
                  <ul className="text-sm text-gray-700 space-y-1">
                    {(bike.features ?? []).slice(0, 3).map((feature, idx) => (
                      <li key={idx}>• {feature}</li>
                    ))}
                  </ul>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </Modal>
  );
}
