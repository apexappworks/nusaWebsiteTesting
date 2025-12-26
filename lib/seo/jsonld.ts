import type { Bike } from '@/lib/types';
import { APP } from '@/lib/config';

export function bikeJsonLd(bike: Bike) {
  // Handle both nested and flat structures
  const area = (bike as any).location?.area || (bike as any).area || 'Lombok';
  
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: bike.title,
    image: bike.images,
    brand: {
      '@type': 'Brand',
      name: 'Nusa Ride Provider',
    },
    description: `${bike.type} motorcycle rental in ${area}, Lombok`,
    ...(bike.rating && {
      aggregateRating: {
        '@type': 'AggregateRating',
        ratingValue: bike.rating,
        reviewCount: bike.reviewsCount || 0,
        bestRating: 5,
        worstRating: 1,
      },
    }),
    offers: {
      '@type': 'Offer',
      price: bike.dailyPriceEUR,
      priceCurrency: 'EUR',
      availability: 'https://schema.org/InStock',
      url: `${APP.baseUrl}/bike/${bike.id}`,
    },
  };
}

export function listingJsonLd(bikes: Bike[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    itemListElement: bikes.map((bike, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: {
        '@type': 'Product',
        name: bike.title,
        image: bike.images[0],
        url: `${APP.baseUrl}/bike/${bike.id}`,
        offers: {
          '@type': 'Offer',
          price: bike.dailyPriceEUR,
          priceCurrency: 'EUR',
        },
      },
    })),
  };
}

export function faqJsonLd(items: Array<{ question: string; answer: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };
}
