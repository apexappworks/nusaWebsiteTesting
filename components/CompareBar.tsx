'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { X, GitCompare } from 'lucide-react';
import { useCompare } from '@/lib/compare';
import { motion, AnimatePresence } from 'framer-motion';
import bikesData from '@/data/bikes.json';
import type { Bike } from '@/lib/types';
import dynamic from 'next/dynamic';

const CompareModal = dynamic(() => import('./CompareModal'), { ssr: false });

const bikes = bikesData as Bike[];

export default function CompareBar() {
  const t = useTranslations('compare');
  const { ids, remove, clear } = useCompare();
  const [modalOpen, setModalOpen] = useState(false);

  if (ids.length === 0) return null;

  const selectedBikes = ids.map((id) => bikes.find((b) => b.id === id)).filter(Boolean) as Bike[];

  return (
    <>
      <AnimatePresence>
        <motion.div
          initial={{ y: 100 }}
          animate={{ y: 0 }}
          exit={{ y: 100 }}
          className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-gray-200 shadow-2xl"
        >
          <div className="max-w-7xl mx-auto px-4 py-4">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-4 flex-1 overflow-x-auto">
                <div className="flex items-center gap-2 flex-shrink-0">
                  <GitCompare className="text-ocean" size={20} />
                  <span className="font-semibold text-ink">{t('compareTitle')} ({ids.length})</span>
                </div>
                <div className="flex gap-2">
                  {selectedBikes.map((bike) => (
                    <div
                      key={bike.id}
                      className="flex items-center gap-2 px-3 py-2 bg-gray-100 rounded-lg"
                    >
                      <span className="text-sm font-medium text-ink truncate max-w-[150px]">
                        {bike.title}
                      </span>
                      <button
                        onClick={() => remove(bike.id)}
                        className="text-gray-500 hover:text-gray-700"
                        aria-label={`Remove ${bike.title}`}
                      >
                        <X size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-3 flex-shrink-0">
                <button
                  onClick={() => setModalOpen(true)}
                  className="px-6 py-2 bg-gradient-nusa text-white rounded-lg font-medium hover:opacity-90 transition-opacity"
                >
                  {t('compareButton')}
                </button>
                <button
                  onClick={clear}
                  className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
                >
                  {t('clearSelection')}
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      <CompareModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        bikes={selectedBikes}
      />
    </>
  );
}
