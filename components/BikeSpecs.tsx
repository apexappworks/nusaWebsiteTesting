import { useTranslations } from 'next-intl';
import { Bike } from '@/lib/types';
import { Gauge, Settings, DollarSign, Shield, Waves, Smartphone } from 'lucide-react';

interface BikeSpecsProps {
  bike: Bike;
}

export default function BikeSpecs({ bike }: BikeSpecsProps) {
  const t = useTranslations('bike');

  // Handle both nested and flat structures
  const bikeData = bike as any;
  const engineCC = bikeData.specs?.engineCC || bikeData.engineCC;
  const transmission = bikeData.specs?.transmission || bikeData.transmission;
  const depositEUR = bikeData.specs?.depositEUR || bikeData.depositEUR;
  const helmetIncluded = bikeData.specs?.helmetIncluded ?? bikeData.helmetIncluded;
  const surfRack = bikeData.specs?.surfRack ?? bikeData.surfRackAvailable ?? bikeData.surfRack;
  const mobileHolder = bikeData.specs?.mobileHolder ?? bikeData.phoneHolderAvailable ?? bikeData.mobileHolder;

  return (
    <div className="bg-card border border-border rounded-xl shadow-md p-6">
      <h2 className="text-2xl font-bold text-text mb-6">{t('specs')}</h2>
      <div className="grid grid-cols-2 gap-4">
        {engineCC && (
          <div className="flex items-start space-x-3">
            <Gauge className="text-ocean mt-1" size={20} />
            <div>
              <p className="text-sm text-muted">{t('engine')}</p>
              <p className="font-semibold text-text">{engineCC}cc</p>
            </div>
          </div>
        )}

        {transmission && (
          <div className="flex items-start space-x-3">
            <Settings className="text-ocean mt-1" size={20} />
            <div>
              <p className="text-sm text-muted">{t('transmission')}</p>
              <p className="font-semibold text-text capitalize">{transmission}</p>
            </div>
          </div>
        )}


        {helmetIncluded && (
          <div className="flex items-start space-x-3">
            <Shield className="text-island mt-1" size={20} />
            <div>
              <p className="text-sm text-muted">{t('helmetIncluded')}</p>
              <p className="font-semibold text-island">Yes</p>
            </div>
          </div>
        )}

        {surfRack && (
          <div className="flex items-start space-x-3">
            <Waves className="text-island mt-1" size={20} />
            <div>
              <p className="text-sm text-muted">Surf Rack</p>
              <p className="font-semibold text-island">Available</p>
            </div>
          </div>
        )}

        {mobileHolder && (
          <div className="flex items-start space-x-3">
            <Smartphone className="text-island mt-1" size={20} />
            <div>
              <p className="text-sm text-muted">Phone Holder</p>
              <p className="font-semibold text-island">Included</p>
            </div>
          </div>
        )}
      </div>

      {bike.features && bike.features.length > 0 && (
        <div className="mt-6">
          <h3 className="font-semibold text-text mb-3">{t('features')}</h3>
          <div className="flex flex-wrap gap-2">
            {bike.features.map((feature) => (
              <span
                key={feature}
                className="bg-surface border border-border text-text px-3 py-1 rounded-full text-sm"
              >
                {feature}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
