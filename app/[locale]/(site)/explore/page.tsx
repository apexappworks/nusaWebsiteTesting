import { Metadata } from 'next';
import ExploreContent from '@/components/ExploreContent.client';
import { APP } from '@/lib/config';

export async function generateMetadata({ params }: { params: { locale: string } }): Promise<Metadata> {
  const { locale } = params;
  const title = locale === 'es' ? 'Explorar Motos' : 'Explore Bikes';
  const description = locale === 'es' 
    ? 'Explora todas las motocicletas disponibles para alquilar en Lombok. Filtra por tipo, precio, área y calificación.'
    : 'Browse all available motorcycles for rent in Lombok. Filter by type, price, area, and rating.';

  return {
    title,
    description,
    alternates: {
      canonical: `/${locale}/explore`,
      languages: {
        'en': '/en/explore',
        'es': '/es/explore',
      },
    },
    openGraph: {
      title: `${title} — Nusa Ride`,
      description,
      type: 'website',
      locale: locale === 'es' ? 'es_ES' : 'en_US',
      url: `${APP.baseUrl}/${locale}/explore`,
      images: [
        {
          url: `/api/og?title=${encodeURIComponent(title)}`,
          width: 1200,
          height: 630,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${title} — Nusa Ride`,
      description,
    },
  };
}

export default function ExplorePage({ params }: { params: { locale: string } }) {
  const { locale } = params;

  return <ExploreContent />;
}
