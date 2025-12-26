'use client';

import { useTranslations } from 'next-intl';
import { motion } from 'framer-motion';
import { Instagram, Users } from 'lucide-react';
import { Link } from '@/lib/i18n/routing';
import SearchBar from './SearchBar';

export default function Hero() {
  const t = useTranslations('hero');

  return (
    <section className="relative bg-gradient-nusa text-white py-20 md:py-32 overflow-hidden">
      <div className="absolute inset-0 bg-black/10"></div>
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <div className="mb-4">
            <span className="inline-block bg-white/20 backdrop-blur-sm border border-white/30 text-white px-4 py-2 rounded-full text-sm font-semibold tracking-wide">
              nusaride.com
            </span>
          </div>
          <h1 className="text-4xl md:text-6xl font-bold mb-6 drop-shadow-lg">{t('title')}</h1>
          <p className="text-lg md:text-xl text-white/95 max-w-3xl mx-auto drop-shadow-md">{t('subtitle')}</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <SearchBar />
        </motion.div>

        {/* Discount Banners */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="flex flex-col sm:flex-row gap-4 mt-8 max-w-2xl mx-auto"
        >
          <Link
            href="/contact"
            className="flex-1 flex items-center gap-3 bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl p-4 hover:bg-white/20 transition-all duration-300 group"
          >
            <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
              <Instagram className="w-5 h-5 text-white" />
            </div>
            <div className="text-left">
              <p className="text-sm font-semibold text-white">Get a discount</p>
              <p className="text-xs text-white/80">Post it on Instagram</p>
            </div>
          </Link>

          <Link
            href="/contact"
            className="flex-1 flex items-center gap-3 bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl p-4 hover:bg-white/20 transition-all duration-300 group"
          >
            <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
              <Users className="w-5 h-5 text-white" />
            </div>
            <div className="text-left">
              <p className="text-sm font-semibold text-white">Get a discount</p>
              <p className="text-xs text-white/80">Refer to a friend</p>
            </div>
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
