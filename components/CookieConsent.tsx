'use client';

import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { Cookie, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { enableAnalytics } from '@/lib/analytics';

declare global {
  interface Window {
    nusaConsentAccepted?: () => void;
  }
}

export default function CookieConsent() {
  const t = useTranslations('cookie');
  const [show, setShow] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem('nusa-cookie-consent');
    if (!consent) {
      setShow(true);
    }
  }, []);

  const handleAccept = () => {
    localStorage.setItem('nusa-cookie-consent', 'accepted');
    setShow(false);

    enableAnalytics();

    if (typeof window.nusaConsentAccepted === 'function') {
      window.nusaConsentAccepted();
    }

    if (window.dataLayer) {
      window.dataLayer.push({ event: 'consent_accepted' });
    }
  };

  const handleDecline = () => {
    localStorage.setItem('nusa-cookie-consent', 'declined');
    setShow(false);
  };

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          className="fixed bottom-0 left-0 right-0 z-50 p-4 md:p-6"
        >
          <div className="max-w-6xl mx-auto bg-white rounded-xl shadow-2xl border border-gray-200 p-6">
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 p-2 bg-ocean/10 rounded-lg">
                <Cookie className="text-ocean" size={24} />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-ink mb-2">{t('title')}</h3>
                <p className="text-sm text-gray-600 mb-4">{t('body')}</p>
                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={handleAccept}
                    className="px-6 py-2 bg-gradient-nusa text-white rounded-lg font-medium hover:opacity-90 transition-opacity"
                  >
                    {t('accept')}
                  </button>
                  <button
                    onClick={handleDecline}
                    className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors"
                  >
                    {t('decline')}
                  </button>
                </div>
              </div>
              <button
                onClick={handleDecline}
                className="flex-shrink-0 text-gray-400 hover:text-gray-600 transition-colors"
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
