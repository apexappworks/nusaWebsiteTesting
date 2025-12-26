'use client';

import { useTranslations } from 'next-intl';
import { Search, Calendar, Bike } from 'lucide-react';
import { motion } from 'framer-motion';

export default function FeatureStrip() {
  const t = useTranslations('steps');

  const steps = [
    { icon: Search, title: t('search'), desc: t('searchDesc') },
    { icon: Calendar, title: t('book'), desc: t('bookDesc') },
    { icon: Bike, title: t('ride'), desc: t('rideDesc') },
  ];

  return (
    <section className="py-16 bg-cloud">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {steps.map((step, index) => (
            <motion.div
              key={step.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="text-center"
            >
              <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-nusa rounded-full mb-4">
                <step.icon className="text-white" size={32} />
              </div>
              <h3 className="text-xl font-bold text-ink mb-2">{step.title}</h3>
              <p className="text-gray-600">{step.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
