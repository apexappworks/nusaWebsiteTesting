'use client';

import { useState, useEffect } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { X, Upload, Plus, Trash2 } from 'lucide-react';
import { BikeFormData } from '@/app/actions/provider';
import BikeImageUploader from './BikeImageUploader';

interface BikeFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: BikeFormData) => Promise<void>;
  initialData?: Partial<BikeFormData>;
  mode: 'add' | 'edit';
}

const bikeTypes = [
  { value: 'scooter', label: 'Scooter' },
  { value: 'moped', label: 'Moped' },
  { value: 'sport', label: 'Sport' },
  { value: 'touring', label: 'Touring' },
  { value: 'standard', label: 'Standard' },
];

const transmissionTypes = [
  { value: 'automatic', label: 'Automatic' },
  { value: 'manual', label: 'Manual' },
];

// Predefined Features
const predefinedFeatures = [
  { value: 'abs_brakes', label: 'ABS Brakes' },
  { value: 'usb_charging', label: 'USB Charging' },
  { value: 'storage_box', label: 'Storage Box / Under-seat Storage' },
  { value: 'windshield', label: 'Windshield' },
  { value: 'gps', label: 'GPS / Navigation' },
  { value: 'bluetooth', label: 'Bluetooth Audio' },
  { value: 'alarm_system', label: 'Alarm System' },
  { value: 'disc_brakes', label: 'Disc Brakes (Front & Rear)' },
];

// Common Pickup Locations
const commonLocations = [
  'Mataram',
  'Senggigi',
  'Kuta Lombok',
  'Gili Trawangan',
  'Gili Meno',
  'Gili Air',
  'Lombok International Airport',
  'Ferry Port',
];

export default function BikeFormModal({ isOpen, onClose, onSubmit, initialData, mode }: BikeFormModalProps) {
  const locale = useLocale();
  const t = useTranslations('provider.bikeForm');
  
  const getInitialFormData = (): BikeFormData => ({
    title: initialData?.title || '',
    description: initialData?.description || '',
    type: initialData?.type || 'scooter',
    dailyPriceEUR: initialData?.dailyPriceEUR || 0,
    area: initialData?.area || '',
    address: initialData?.address || '',
    engineCC: initialData?.engineCC || 125,
    transmission: initialData?.transmission || 'automatic',
    helmetIncluded: initialData?.helmetIncluded !== undefined ? initialData.helmetIncluded : true,
    depositEUR: initialData?.depositEUR || 50,
    features: initialData?.features || [],
    surfRackAvailable: initialData?.surfRackAvailable || false,
    phoneHolderAvailable: initialData?.phoneHolderAvailable || false,
    freeDelivery: initialData?.freeDelivery || false,
    paidDelivery: initialData?.paidDelivery || false,
    deliveryFeeEUR: initialData?.deliveryFeeEUR || 0,
    freePickup: initialData?.freePickup || false,
    paidPickup: initialData?.paidPickup || false,
    pickupFeeEUR: initialData?.pickupFeeEUR || 0,
    pickupLocations: initialData?.pickupLocations || [],
    cancellationPolicy: initialData?.cancellationPolicy || 'standard',
    images: initialData?.images || [],
  });

  const [formData, setFormData] = useState<BikeFormData>(getInitialFormData());
  const [newLocation, setNewLocation] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Reset form when modal opens or initialData changes
  useEffect(() => {
    if (isOpen) {
      setFormData({
        title: initialData?.title || '',
        description: initialData?.description || '',
        type: initialData?.type || 'scooter',
        dailyPriceEUR: initialData?.dailyPriceEUR || 0,
        area: initialData?.area || '',
        address: initialData?.address || '',
        engineCC: initialData?.engineCC || 125,
        transmission: initialData?.transmission || 'automatic',
        helmetIncluded: initialData?.helmetIncluded !== undefined ? initialData.helmetIncluded : true,
        depositEUR: initialData?.depositEUR || 50,
        features: initialData?.features || [],
        surfRackAvailable: initialData?.surfRackAvailable || false,
        phoneHolderAvailable: initialData?.phoneHolderAvailable || false,
        freeDelivery: initialData?.freeDelivery || false,
        paidDelivery: initialData?.paidDelivery || false,
        deliveryFeeEUR: initialData?.deliveryFeeEUR || 0,
        freePickup: initialData?.freePickup || false,
        paidPickup: initialData?.paidPickup || false,
        pickupFeeEUR: initialData?.pickupFeeEUR || 0,
        pickupLocations: initialData?.pickupLocations || [],
        cancellationPolicy: initialData?.cancellationPolicy || 'standard',
        images: initialData?.images || [],
      });
      setNewLocation('');
      setError('');
    }
  }, [isOpen, initialData]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    // Validate images
    if (!formData.images || formData.images.length === 0) {
      setError('Please upload a bike image before submitting');
      return;
    }
    
    setSubmitting(true);
    try {
      await onSubmit(formData);
      onClose();
    } catch (error) {
      console.error('Form submission error:', error);
      setError('Failed to save bike. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const toggleFeature = (featureValue: string) => {
    setFormData(prev => {
      const hasFeature = prev.features.includes(featureValue);
      return {
        ...prev,
        features: hasFeature
          ? prev.features.filter(f => f !== featureValue)
          : [...prev.features, featureValue]
      };
    });
  };

  const addLocation = () => {
    if (newLocation.trim() && !formData.pickupLocations.includes(newLocation.trim())) {
      setFormData(prev => ({
        ...prev,
        pickupLocations: [...prev.pickupLocations, newLocation.trim()]
      }));
      setNewLocation('');
    }
  };

  const removeLocation = (index: number) => {
    setFormData(prev => ({
      ...prev,
      pickupLocations: prev.pickupLocations.filter((_, i) => i !== index)
    }));
  };

  const addCommonLocation = (location: string) => {
    if (!formData.pickupLocations.includes(location)) {
      setFormData(prev => ({
        ...prev,
        pickupLocations: [...prev.pickupLocations, location]
      }));
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-2 sm:p-4">
      <div className="bg-card border border-border rounded-xl max-w-3xl w-full max-h-[95vh] sm:max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-card border-b border-border px-4 sm:px-6 py-3 sm:py-4 flex items-center justify-between">
          <h2 className="text-lg sm:text-xl lg:text-2xl font-bold text-text">
            {mode === 'add' ? t('title.add') : t('title.edit')}
          </h2>
          <button
            onClick={onClose}
            className="p-1.5 sm:p-2 hover:bg-surface rounded-lg transition-colors"
          >
            <X size={20} className="text-muted sm:w-6 sm:h-6" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-4 sm:space-y-6">
          {/* Basic Info */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-text">{t('sections.basicInfo')}</h3>
            
            <div>
              <label className="block text-sm font-medium text-text mb-2">
                {t('fields.bikeTitle')} *
              </label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-4 py-3 bg-surface border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-ocean"
                placeholder={t('placeholders.bikeTitle')}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-text mb-2">
                {t('fields.description')} *
              </label>
              <textarea
                required
                rows={4}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-4 py-3 bg-surface border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-ocean resize-none"
                placeholder={t('placeholders.description')}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-text mb-2">
                  {t('fields.type')} *
                </label>
                <select
                  required
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
                  className="w-full px-4 py-3 bg-surface border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-ocean"
                >
                  {bikeTypes.map(type => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-text mb-2">
                  {t('fields.engineCC')} *
                </label>
                <input
                  type="number"
                  required
                  min="50"
                  max="2000"
                  value={formData.engineCC}
                  onChange={(e) => setFormData({ ...formData, engineCC: parseInt(e.target.value) })}
                  className="w-full px-4 py-3 bg-surface border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-ocean"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-text mb-2">
                {t('fields.transmission')} *
              </label>
              <select
                required
                value={formData.transmission}
                onChange={(e) => setFormData({ ...formData, transmission: e.target.value as any })}
                className="w-full px-4 py-3 bg-surface border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-ocean"
              >
                {transmissionTypes.map(type => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Bike Images */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-text">{t('sections.bikeImage')} *</h3>
            <p className="text-sm text-muted">{t('sections.bikeImageDesc')}</p>
            
            <BikeImageUploader
              images={formData.images || []}
              onChange={(images) => setFormData({ ...formData, images })}
              maxImages={1}
              required={true}
            />
          </div>

          {/* Location */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-text">{t('sections.location')}</h3>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-text mb-2">
                  {t('fields.area')} *
                </label>
                <input
                  type="text"
                  required
                  value={formData.area}
                  onChange={(e) => setFormData({ ...formData, area: e.target.value })}
                  className="w-full px-4 py-3 bg-surface border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-ocean"
                  placeholder={t('placeholders.area')}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-text mb-2">
                  {t('fields.address')} *
                </label>
                <input
                  type="text"
                  required
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  className="w-full px-4 py-3 bg-surface border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-ocean"
                  placeholder={t('placeholders.address')}
                />
              </div>
            </div>
          </div>

          {/* Pricing */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-text">{t('sections.pricing')}</h3>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-text mb-2">
                  {t('fields.dailyPrice')} *
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  step="0.01"
                  value={formData.dailyPriceEUR}
                  onChange={(e) => setFormData({ ...formData, dailyPriceEUR: parseFloat(e.target.value) })}
                  className="w-full px-4 py-3 bg-surface border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-ocean"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-text mb-2">
                  {t('fields.deposit')} *
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  step="0.01"
                  value={formData.depositEUR}
                  onChange={(e) => setFormData({ ...formData, depositEUR: parseFloat(e.target.value) })}
                  className="w-full px-4 py-3 bg-surface border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-ocean"
                />
              </div>
            </div>
          </div>

          {/* Cancellation Policy */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-text">{t('sections.cancellationPolicy')} *</h3>
            <p className="text-sm text-muted">{t('sections.cancellationPolicyDesc')}</p>
            
            <select
              required
              value={formData.cancellationPolicy}
              onChange={(e) => setFormData({ ...formData, cancellationPolicy: e.target.value as 'flexible' | 'standard' | 'restrictive' })}
              className="w-full px-4 py-3 bg-surface border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-ocean"
            >
              <option value="flexible">Total Flexibility - Worry-Free Trip (100% refund up to 7 days before)</option>
              <option value="standard">Standard - Planned Route (90% refund up to 30 days before)</option>
              <option value="restrictive">Restrictive - Firm Booking (75% refund up to 60 days before)</option>
            </select>
            
            <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
              <p className="text-blue-900 dark:text-blue-100 text-sm">
                📋 <strong>{t('note')}:</strong> {t('cancellationPolicyNote')} <a href={`/${locale}/cancellation-policy`} target="_blank" rel="noopener noreferrer" className="underline hover:text-ocean">{t('viewFullPolicy')}</a>
              </p>
            </div>
          </div>

          {/* Features */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-text">{t('sections.features')}</h3>
            <p className="text-sm text-muted">{t('sections.featuresDesc')}</p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {predefinedFeatures.map((feature) => (
                <label key={feature.value} className="flex items-center gap-3 p-3 bg-surface border border-border rounded-lg cursor-pointer hover:bg-hover transition-colors">
                  <input
                    type="checkbox"
                    checked={formData.features.includes(feature.value)}
                    onChange={() => toggleFeature(feature.value)}
                    className="w-5 h-5 text-ocean bg-surface border-border rounded focus:ring-2 focus:ring-ocean"
                  />
                  <span className="text-text">{feature.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Additional Specifications */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-text">{t('sections.additionalSpecs')}</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <label className="flex items-center gap-3 p-3 bg-surface border border-border rounded-lg cursor-pointer hover:bg-hover transition-colors">
                <input
                  type="checkbox"
                  checked={formData.surfRackAvailable}
                  onChange={(e) => setFormData({ ...formData, surfRackAvailable: e.target.checked })}
                  className="w-5 h-5 text-ocean bg-surface border-border rounded focus:ring-2 focus:ring-ocean"
                />
                <span className="text-text">{t('features.surfRack')}</span>
              </label>

              <label className="flex items-center gap-3 p-3 bg-surface border border-border rounded-lg cursor-pointer hover:bg-hover transition-colors">
                <input
                  type="checkbox"
                  checked={formData.phoneHolderAvailable}
                  onChange={(e) => setFormData({ ...formData, phoneHolderAvailable: e.target.checked })}
                  className="w-5 h-5 text-ocean bg-surface border-border rounded focus:ring-2 focus:ring-ocean"
                />
                <span className="text-text">{t('features.phoneHolder')}</span>
              </label>
            </div>
          </div>

          {/* Delivery & Pickup Options */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-text">{t('sections.delivery')}</h3>
            
            <div className="space-y-3">
              <label className="flex items-center gap-3 p-3 bg-surface border border-border rounded-lg cursor-pointer hover:bg-hover transition-colors">
                <input
                  type="checkbox"
                  checked={formData.freeDelivery}
                  onChange={(e) => setFormData({ ...formData, freeDelivery: e.target.checked, paidDelivery: e.target.checked ? false : formData.paidDelivery })}
                  className="w-5 h-5 text-ocean bg-surface border-border rounded focus:ring-2 focus:ring-ocean"
                />
                <div>
                  <span className="text-text font-medium">{t('delivery.freeTitle')}</span>
                  <p className="text-xs text-muted">{t('delivery.freeDesc')}</p>
                </div>
              </label>

              <label className="flex items-center gap-3 p-3 bg-surface border border-border rounded-lg cursor-pointer hover:bg-hover transition-colors">
                <input
                  type="checkbox"
                  checked={formData.paidDelivery}
                  onChange={(e) => setFormData({ ...formData, paidDelivery: e.target.checked, freeDelivery: e.target.checked ? false : formData.freeDelivery })}
                  className="w-5 h-5 text-ocean bg-surface border-border rounded focus:ring-2 focus:ring-ocean"
                />
                <div className="flex-1">
                  <span className="text-text font-medium">{t('delivery.paidTitle')}</span>
                  <p className="text-xs text-muted">{t('delivery.paidDesc')}</p>
                </div>
              </label>

              {formData.paidDelivery && (
                <div className="ml-8">
                  <label className="block text-sm font-medium text-text mb-2">
                    {t('fields.deliveryFee')} *
                  </label>
                  <input
                    type="number"
                    required={formData.paidDelivery}
                    min="0"
                    step="0.01"
                    value={formData.deliveryFeeEUR || 0}
                    onChange={(e) => setFormData({ ...formData, deliveryFeeEUR: parseFloat(e.target.value) || 0 })}
                    className="w-full px-4 py-3 bg-surface border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-ocean"
                    placeholder="e.g., 10.00"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Pickup Service Options */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-text">{t('sections.pickup')}</h3>
            
            <div className="space-y-3">
              <label className="flex items-center gap-3 p-3 bg-surface border border-border rounded-lg cursor-pointer hover:bg-hover transition-colors">
                <input
                  type="checkbox"
                  checked={formData.freePickup}
                  onChange={(e) => setFormData({ ...formData, freePickup: e.target.checked, paidPickup: e.target.checked ? false : formData.paidPickup })}
                  className="w-5 h-5 text-ocean bg-surface border-border rounded focus:ring-2 focus:ring-ocean"
                />
                <div>
                  <span className="text-text font-medium">{t('pickup.freeTitle')}</span>
                  <p className="text-xs text-muted">{t('pickup.freeDesc')}</p>
                </div>
              </label>

              <label className="flex items-center gap-3 p-3 bg-surface border border-border rounded-lg cursor-pointer hover:bg-hover transition-colors">
                <input
                  type="checkbox"
                  checked={formData.paidPickup}
                  onChange={(e) => setFormData({ ...formData, paidPickup: e.target.checked, freePickup: e.target.checked ? false : formData.freePickup })}
                  className="w-5 h-5 text-ocean bg-surface border-border rounded focus:ring-2 focus:ring-ocean"
                />
                <div className="flex-1">
                  <span className="text-text font-medium">{t('pickup.paidTitle')}</span>
                  <p className="text-xs text-muted">{t('pickup.paidDesc')}</p>
                </div>
              </label>

              {formData.paidPickup && (
                <div className="ml-8">
                  <label className="block text-sm font-medium text-text mb-2">
                    {t('fields.pickupFee')} *
                  </label>
                  <input
                    type="number"
                    required={formData.paidPickup}
                    min="0"
                    step="0.01"
                    value={formData.pickupFeeEUR || 0}
                    onChange={(e) => setFormData({ ...formData, pickupFeeEUR: parseFloat(e.target.value) || 0 })}
                    className="w-full px-4 py-3 bg-surface border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-ocean"
                    placeholder="e.g., 5.00"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Pickup Locations */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-text">{t('sections.pickupLocations')}</h3>
            <p className="text-sm text-muted">{t('sections.pickupLocationsDesc')}</p>
            
            {/* Quick Add Common Locations */}
            <div>
              <p className="text-sm font-medium text-text mb-2">{t('quickAdd')}:</p>
              <div className="flex flex-wrap gap-2">
                {commonLocations.map((location) => (
                  <button
                    key={location}
                    type="button"
                    onClick={() => addCommonLocation(location)}
                    disabled={formData.pickupLocations.includes(location)}
                    className="px-3 py-1.5 text-sm bg-surface border border-border rounded-lg hover:bg-ocean hover:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-surface disabled:hover:text-text"
                  >
                    {location}
                  </button>
                ))}
              </div>
            </div>

            {/* Custom Location Input */}
            <div className="flex gap-2">
              <input
                type="text"
                value={newLocation}
                onChange={(e) => setNewLocation(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addLocation())}
                className="flex-1 px-4 py-3 bg-surface border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-ocean"
                placeholder={t('placeholders.customLocation')}
              />
              <button
                type="button"
                onClick={addLocation}
                className="px-4 py-3 bg-ocean text-white rounded-lg hover:bg-opacity-90 flex items-center gap-2"
              >
                <Plus size={20} />
                {t('add')}
              </button>
            </div>

            {/* Selected Locations */}
            {formData.pickupLocations.length > 0 && (
              <div>
                <p className="text-sm font-medium text-text mb-2">{t('selectedLocations', {count: formData.pickupLocations.length})}:</p>
                <div className="flex flex-wrap gap-2">
                  {formData.pickupLocations.map((location, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-2 px-3 py-2 bg-surface border border-border rounded-lg"
                    >
                      <span className="text-sm text-text">{location}</span>
                      <button
                        type="button"
                        onClick={() => removeLocation(index)}
                        className="text-red-500 hover:text-red-600"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Options */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-text">{t('sections.options')}</h3>
            
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.helmetIncluded}
                onChange={(e) => setFormData({ ...formData, helmetIncluded: e.target.checked })}
                className="w-5 h-5 text-ocean bg-surface border-border rounded focus:ring-2 focus:ring-ocean"
              />
              <span className="text-text">{t('options.includeHelmet')}</span>
            </label>
          </div>

          {/* Error Message */}
          {error && (
            <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
              <p className="text-sm text-red-600 dark:text-red-400 font-medium">⚠️ {error}</p>
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 pt-4 sm:pt-6 border-t border-border">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 sm:px-6 py-2.5 sm:py-3 bg-surface border border-border text-text rounded-lg hover:bg-border transition-colors text-sm sm:text-base"
            >
              {t('buttons.cancel')}
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 px-4 sm:px-6 py-2.5 sm:py-3 bg-ocean text-white rounded-lg hover:bg-opacity-90 transition-colors disabled:opacity-50 text-sm sm:text-base"
            >
              {submitting ? t('buttons.saving') : mode === 'add' ? t('buttons.addBike') : t('buttons.saveChanges')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
