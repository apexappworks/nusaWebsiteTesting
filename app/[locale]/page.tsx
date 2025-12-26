'use client';

import { useTranslations } from 'next-intl';
import { motion } from 'framer-motion';
import { Shield, CreditCard, MapPin, Loader2 } from 'lucide-react';
import { Link } from '@/lib/i18n/routing';
import { useState, useEffect } from 'react';
import { collection, query, where, getDocs, orderBy, limit } from 'firebase/firestore';
import { db } from '@/config/config';
import Hero from '@/components/Hero';
import FeatureStrip from '@/components/FeatureStrip';
import BikeCard from '@/components/BikeCard';
import TestimonialCard from '@/components/TestimonialCard';
import { Bike, Testimonial } from '@/lib/types';

export default function LandingPage() {
  const t = useTranslations('landing');
  const tHero = useTranslations('hero');
  
  const [bikes, setBikes] = useState<any[]>([]);
  const [testimonials, setTestimonials] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch featured bikes from Firestore
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // Fetch top-rated bikes
        const bikesRef = collection(db, 'bikes');
        const bikesQuery = query(
          bikesRef,
          where('active', '==', true),
          limit(6)
        );
        const bikesSnapshot = await getDocs(bikesQuery);
        const bikesData = bikesSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
          createdAt: doc.data().createdAt?.toMillis?.() || doc.data().createdAt,
          updatedAt: doc.data().updatedAt?.toMillis?.() || doc.data().updatedAt,
        })).filter((bike: any) => !bike.rejected); // Filter out rejected bikes for users
        
        // Sort by rating
        const sortedBikes = bikesData
          .filter((bike: any) => bike.rating && bike.rating >= 4.0)
          .sort((a: any, b: any) => (b.rating || 0) - (a.rating || 0))
          .slice(0, 6);
        
        setBikes(sortedBikes.length > 0 ? sortedBikes : bikesData.slice(0, 6));
        
        // Fetch testimonials
        const testimonialsRef = collection(db, 'testimonials');
        const testimonialsQuery = query(testimonialsRef, limit(3));
        const testimonialsSnapshot = await getDocs(testimonialsQuery);
        const testimonialsData = testimonialsSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        
        setTestimonials(testimonialsData);
        
      } catch (error) {
        console.error('[LandingPage] Error fetching data:', error);
        // Set empty arrays on error
        setBikes([]);
        setTestimonials([]);
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, []);

  const featuredBikes = bikes;

  const whyFeatures = [
    {
      icon: Shield,
      title: t('trustedProviders'),
      desc: t('trustedProvidersDesc'),
    },
    {
      icon: CreditCard,
      title: t('securePayments'),
      desc: t('securePaymentsDesc'),
    },
    {
      icon: MapPin,
      title: t('easyPickup'),
      desc: t('easyPickupDesc'),
    },
  ];

  return (
    <>
      <Hero />
      <FeatureStrip />

      {loading && (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="w-8 h-8 animate-spin text-ocean" />
          <span className="ml-3 text-muted">Loading featured bikes...</span>
        </div>
      )}

      {!loading && (<>
      <section className="py-16 bg-bg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-text mb-4">{t('featuredTitle')}</h2>
            <p className="text-muted max-w-2xl mx-auto">{t('featuredSubtitle')}</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredBikes.map((bike, index) => (
              <motion.div
                key={bike.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                <BikeCard bike={bike} />
              </motion.div>
            ))}
          </div>

          <div className="text-center mt-12">
            <Link
              href="/explore"
              className="inline-block px-8 py-3 bg-gradient-nusa text-white rounded-lg font-semibold hover:opacity-90 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
            >
              {tHero('cta')}
            </Link>
          </div>
        </div>
      </section>

      <section className="py-16 bg-surface">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-text mb-4">{t('whyTitle')}</h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {whyFeatures.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="bg-card border border-border rounded-xl shadow-md p-8 text-center"
              >
                <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-nusa rounded-full mb-4">
                  <feature.icon className="text-white" size={32} />
                </div>
                <h3 className="text-xl font-bold text-text mb-2">{feature.title}</h3>
                <p className="text-muted">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 bg-bg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-text mb-4">
              {t('testimonialsTitle')}
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {testimonials.map((testimonial, index) => (
              <motion.div
                key={testimonial.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                <TestimonialCard testimonial={testimonial} />
              </motion.div>
            ))}
          </div>
        </div>
      </section>
      </>)}

      <section className="py-20 bg-gradient-nusa text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4">{t('ctaTitle')}</h2>
            <p className="text-lg text-white/90 mb-8">{t('ctaSubtitle')}</p>
            <Link
              href="/explore"
              className="inline-block px-8 py-4 bg-white text-ocean rounded-lg font-semibold hover:bg-white/90 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-ocean"
            >
              {t('ctaButton')}
            </Link>
          </motion.div>
        </div>
      </section>
    </>
  );
}
