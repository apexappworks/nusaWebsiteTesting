'use client';

export const dynamic = "force-dynamic";

import { useState } from 'react';
import { useProviderBikes } from '@/lib/hooks/useProviderBikes';
import { useAuth } from '@/lib/firebase/AuthProvider';
import { addBike, updateBike, deleteBike, toggleBikeAvailability } from '@/app/actions/provider';
import BikeFormModal from '@/components/provider/BikeFormModal';
import ConfirmDialog from '@/components/ConfirmDialog';
import { Plus, Edit, Trash2, Eye, EyeOff } from 'lucide-react';
import { useCurrency } from '@/lib/CurrencyProvider';
import { convert, formatCurrency } from '@/lib/currency';
import { useTranslations } from 'next-intl';
import type { BikeFormData } from '@/app/actions/provider';

export default function ProviderBikesPage() {
  const t = useTranslations('provider.bikes');
  const { user } = useAuth();
  const { bikes, loading } = useProviderBikes();
  const { currency } = useCurrency();
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBike, setEditingBike] = useState<any>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    type: 'danger' | 'success' | 'warning' | 'info';
    onConfirm: () => void;
  }>({ isOpen: false, title: '', message: '', type: 'info', onConfirm: () => {} });

  const handleAddBike = async (data: BikeFormData) => {
    if (!user) return;
    
    setSubmitting(true);
    try {
      const result = await addBike(user.uid, data);
      if (result.success) {
        setIsModalOpen(false);
        setEditingBike(null); // Clear form
        // Toast notification would go here
      } else {
        alert(result.error);
      }
    } catch (error) {
      console.error('[handleAddBike] Error:', error);
      alert(t('failedToAdd'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditBike = async (data: BikeFormData) => {
    if (!editingBike) return;
    
    setSubmitting(true);
    try {
      const result = await updateBike(editingBike.id, data);
      if (result.success) {
        setIsModalOpen(false);
        setEditingBike(null);
        // Toast notification would go here
      } else {
        alert(result.error);
      }
    } catch (error) {
      console.error('[handleEditBike] Error:', error);
      alert(t('failedToUpdate'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteBike = async (bikeId: string, bikeTitle: string) => {
    setConfirmDialog({
      isOpen: true,
      title: t('deleteBikeTitle'),
      message: t('deleteBikeMessage', { title: bikeTitle }),
      type: 'danger',
      onConfirm: async () => {
        try {
          const result = await deleteBike(bikeId);
          if (!result.success) {
            setConfirmDialog({
              isOpen: true,
              title: t('errorTitle'),
              message: result.error || t('failedToDelete'),
              type: 'danger',
              onConfirm: () => {},
            });
          }
        } catch (error) {
          console.error('[handleDeleteBike] Error:', error);
          setConfirmDialog({
            isOpen: true,
            title: t('errorTitle'),
            message: t('failedToDeleteRetry'),
            type: 'danger',
            onConfirm: () => {},
          });
        }
      },
    });
  };

  const handleToggleAvailability = async (bikeId: string, currentStatus: boolean) => {
    try {
      const result = await toggleBikeAvailability(bikeId, !currentStatus);
      if (!result.success) {
        alert(result.error);
      }
    } catch (error) {
      console.error('[handleToggleAvailability] Error:', error);
      alert(t('failedToToggle'));
    }
  };

  const openEditModal = (bike: any) => {
    setEditingBike(bike);
    setIsModalOpen(true);
  };

  const openAddModal = () => {
    setEditingBike(null);
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-text">{t('title')}</h1>
          <p className="text-muted mt-1 text-sm sm:text-base">{t('subtitle')}</p>
        </div>
        <button
          onClick={openAddModal}
          className="flex items-center justify-center gap-2 px-4 sm:px-6 py-2.5 sm:py-3 bg-ocean text-white rounded-lg hover:bg-opacity-90 transition-colors text-sm sm:text-base"
        >
          <Plus size={18} />
          {t('addNew')}
        </button>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 lg:gap-6 mb-6 sm:mb-8">
        <div className="bg-card border border-border rounded-xl p-3 sm:p-4 lg:p-6">
          <p className="text-xs sm:text-sm text-muted mb-2">{t('totalBikes')}</p>
          <p className="text-xl sm:text-2xl lg:text-3xl font-bold text-text">{loading ? t('loading') : bikes.length}</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-3 sm:p-4 lg:p-6">
          <p className="text-xs sm:text-sm text-muted mb-2">{t('activeBikes')}</p>
          <p className="text-xl sm:text-2xl lg:text-3xl font-bold text-green-600">
            {loading ? t('loading') : bikes.filter(b => b.active).length}
          </p>
        </div>
        <div className="bg-card border border-border rounded-xl p-3 sm:p-4 lg:p-6">
          <p className="text-xs sm:text-sm text-muted mb-2">{t('inactiveBikes')}</p>
          <p className="text-xl sm:text-2xl lg:text-3xl font-bold text-orange-600">
            {loading ? t('loading') : bikes.filter(b => !b.active && !b.rejected).length}
          </p>
        </div>
        <div className="bg-card border border-border rounded-xl p-3 sm:p-4 lg:p-6">
          <p className="text-xs sm:text-sm text-muted mb-2">{t('rejected')}</p>
          <p className="text-xl sm:text-2xl lg:text-3xl font-bold text-red-600">
            {loading ? t('loading') : bikes.filter(b => b.rejected).length}
          </p>
        </div>
      </div>

      {/* Bikes Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => (
            <div key={i} className="animate-pulse bg-card border border-border rounded-xl h-80" />
          ))}
        </div>
      ) : bikes.length === 0 ? (
        <div className="bg-card border border-border rounded-xl p-12 text-center">
          <div className="max-w-md mx-auto">
            <div className="w-20 h-20 bg-surface rounded-full flex items-center justify-center mx-auto mb-4">
              <Plus size={40} className="text-muted" />
            </div>
            <h3 className="text-xl font-bold text-text mb-2">{t('noBikes')}</h3>
            <p className="text-muted mb-6">
              {t('noBikesDesc')}
            </p>
            <button
              onClick={openAddModal}
              className="px-6 py-3 bg-ocean text-white rounded-lg hover:bg-opacity-90 transition-colors"
            >
              {t('addFirst')}
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {bikes.map(bike => (
            <div key={bike.id} className="bg-card border border-border rounded-xl overflow-hidden">
              {/* Bike Image */}
              <div className="h-48 bg-surface relative">
                {bike.images && bike.images[0] ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={bike.images[0]}
                    alt={bike.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-muted">
                    {t('noImage')}
                  </div>
                )}
                {bike.rejected && (
                  <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                    <span className="px-4 py-2 bg-red-500 text-white rounded-lg font-medium">
                      {t('rejected')}
                    </span>
                  </div>
                )}
                {!bike.active && !bike.rejected && (
                  <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                    <span className="px-4 py-2 bg-orange-500 text-white rounded-lg font-medium">
                      {t('inactive')}
                    </span>
                  </div>
                )}
              </div>

              {/* Bike Details */}
              <div className="p-6">
                <h3 className="text-lg font-bold text-text mb-2">{bike.title}</h3>
                <p className="text-sm text-muted mb-4 line-clamp-2">{bike.description}</p>

                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-sm text-muted">{t('dailyRate')}</p>
                    <p className="text-xl font-bold text-ocean">
                      {formatCurrency(convert(bike.dailyPriceEUR, 'EUR', currency), currency)}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted">{t('type')}</p>
                    <p className="text-sm font-medium text-text capitalize">{bike.type}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-sm text-muted mb-4">
                  <span className="px-2 py-1 bg-surface rounded">
                    {bike.engineCC}cc
                  </span>
                  <span className="px-2 py-1 bg-surface rounded capitalize">
                    {bike.transmission}
                  </span>
                  <span className="px-2 py-1 bg-surface rounded">
                    ⭐ {bike.rating.toFixed(1)} ({bike.reviewsCount})
                  </span>
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  {bike.rejected ? (
                    <div className="flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400">
                      <span className="text-sm font-medium">{t('rejectedByAdmin')}</span>
                    </div>
                  ) : (
                    <button
                      onClick={() => handleToggleAvailability(bike.id, bike.active)}
                      className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                        bike.active
                          ? 'bg-green-100 text-green-700 hover:bg-green-200 dark:bg-green-900/30 dark:text-green-400'
                          : 'bg-orange-100 text-orange-700 hover:bg-orange-200 dark:bg-orange-900/30 dark:text-orange-400'
                      }`}
                      title={bike.active ? t('markInactive') : t('markActive')}
                    >
                      {bike.active ? <Eye size={16} /> : <EyeOff size={16} />}
                      {bike.active ? t('active') : t('inactive')}
                    </button>
                  )}
                  <button
                    onClick={bike.rejected ? undefined : () => openEditModal(bike)}
                    disabled={bike.rejected}
                    className={`px-4 py-2 rounded-lg ${
                      bike.rejected 
                        ? 'bg-gray-100 text-gray-400 cursor-not-allowed dark:bg-gray-800 dark:text-gray-600'
                        : 'bg-blue-100 text-blue-700 hover:bg-blue-200 dark:bg-blue-900/30 dark:text-blue-400'
                    }`}
                    title={bike.rejected ? t('cannotEdit') : t('editBike')}
                  >
                    <Edit size={16} />
                  </button>
                  <button
                    onClick={() => handleDeleteBike(bike.id, bike.title)}
                    className="px-4 py-2 bg-red-100 text-red-700 hover:bg-red-200 rounded-lg dark:bg-red-900/30 dark:text-red-400"
                    title={t('deleteBikeAction')}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Bike Form Modal */}
      <BikeFormModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingBike(null);
        }}
        onSubmit={editingBike ? handleEditBike : handleAddBike}
        initialData={editingBike || undefined}
        mode={editingBike ? 'edit' : 'add'}
      />

      {/* Confirm Dialog */}
      <ConfirmDialog
        isOpen={confirmDialog.isOpen}
        onClose={() => setConfirmDialog({ ...confirmDialog, isOpen: false })}
        onConfirm={confirmDialog.onConfirm}
        title={confirmDialog.title}
        message={confirmDialog.message}
        type={confirmDialog.type}
        confirmText={t('delete')}
        cancelText={t('cancel', { ns: 'provider.bikeForm' })}
      />
    </div>
  );
}
