import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { doc, getDoc, collection, getDocs, query, where, limit } from 'firebase/firestore';
import { db } from '@/config/config';
import { Bike } from '@/lib/types';
import BikeCard from '@/components/BikeCard';
import BikeSpecs from '@/components/BikeSpecs';
import RatingStars from '@/components/RatingStars';
import MapPlaceholder from '@/components/MapPlaceholder';
import BikeGallery from '@/components/BikeGallery.client';
import BikeBookingCard from '@/components/BikeBookingCard.client';
import BikeReviews from '@/components/BikeReviews';
import Breadcrumbs from '@/components/Breadcrumbs';
import { getTranslations } from 'next-intl/server';
import { APP } from '@/lib/config';

// Serialize Firestore Timestamps to plain objects
function serializeBike(bikeData: any) {
  const serializeTimestamp = (timestamp: any) => {
    if (!timestamp) return timestamp;
    if (timestamp.toMillis) return timestamp.toMillis();
    if (timestamp.seconds) return timestamp.seconds * 1000 + Math.floor(timestamp.nanoseconds / 1000000);
    return timestamp;
  };

  return {
    ...bikeData,
    createdAt: serializeTimestamp(bikeData.createdAt),
    updatedAt: serializeTimestamp(bikeData.updatedAt),
    disabledAt: serializeTimestamp(bikeData.disabledAt),
    rejectedAt: serializeTimestamp(bikeData.rejectedAt),
    approvedAt: serializeTimestamp(bikeData.approvedAt),
  };
}

// Fetch bike from Firestore
async function getBikeById(id: string): Promise<any | null> {
  try {
    const bikeRef = doc(db, 'bikes', id);
    const bikeSnap = await getDoc(bikeRef);
    
    if (!bikeSnap.exists()) {
      return null;
    }
    
    const bikeData = {
      id: bikeSnap.id,
      ...bikeSnap.data()
    };
    
    return serializeBike(bikeData);
  } catch (error) {
    console.error('[getBikeById] Error:', error);
    return null;
  }
}

// Fetch related bikes
async function getRelatedBikes(bikeType: string, bikeArea: string, excludeId: string): Promise<any[]> {
  try {
    const bikesRef = collection(db, 'bikes');
    const q = query(
      bikesRef,
      where('active', '==', true),
      limit(10)
    );
    
    const snapshot = await getDocs(q);
    const allBikes = snapshot.docs.map(doc => {
      const bikeData = {
        id: doc.id,
        ...doc.data()
      } as any;
      return serializeBike(bikeData);
    });
    
    // Filter and sort in memory
    return allBikes
      .filter((b: any) => b.id !== excludeId)
      .filter((b: any) => {
        const bArea = b.location?.area || b.area;
        return b.type === bikeType || bArea === bikeArea;
      })
      .sort((a: any, b: any) => (b.rating || 0) - (a.rating || 0))
      .slice(0, 4);
  } catch (error) {
    console.error('[getRelatedBikes] Error:', error);
    return [];
  }
}

export async function generateMetadata({ params }: { params: { id: string; locale: string } }): Promise<Metadata> {
  const bike = await getBikeById(params.id);

  if (!bike) {
    return {
      title: 'Bike Not Found',
    };
  }

  const { locale } = params;
  // Handle both nested and flat structures
  const area = (bike as any).location?.area || (bike as any).area || 'Lombok';
  const transmission = (bike as any).specs?.transmission || (bike as any).transmission || 'Manual';
  const engineCC = (bike as any).specs?.engineCC || (bike as any).engineCC || 'N/A';
  const title = `${bike.title} — ${area}`;
  const description = `Rent ${bike.title} in ${area}. €${bike.dailyPriceEUR}/day. ${transmission} transmission, ${engineCC}cc engine. Book now!`;

  return {
    title,
    description,
    alternates: {
      canonical: `/${locale}/bike/${bike.id}`,
      languages: {
        'en': `/en/bike/${bike.id}`,
        'es': `/es/bike/${bike.id}`,
      },
    },
    openGraph: {
      title: `${title} | Nusa Ride`,
      description,
      type: 'website',
      locale: locale === 'es' ? 'es_ES' : 'en_US',
      url: `${APP.baseUrl}/${locale}/bike/${bike.id}`,
      images: [
        {
          url: bike.images[0],
          width: 1200,
          height: 630,
          alt: bike.title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${title} | Nusa Ride`,
      description,
      images: [bike.images[0]],
    },
  };
}

export default async function BikeDetailPage({ params }: { params: { id: string; locale: string } }) {
  const bike = await getBikeById(params.id);

  if (!bike) {
    notFound();
  }

  const { locale } = params;
  const t = await getTranslations('bike');

  // Handle both nested and flat structures
  const area = bike.location?.area || bike.area || 'Lombok';
  const transmission = bike.specs?.transmission || bike.transmission || 'Manual';
  const engineCC = bike.specs?.engineCC || bike.engineCC || 'N/A';

  const relatedBikes = await getRelatedBikes(bike.type, area, bike.id);

  const breadcrumbs = [
    { href: '/', label: 'Home' },
    { href: '/explore', label: 'Explore' },
    { href: `/explore?area=${area}`, label: area },
    { label: bike.title },
  ];

  // JSON-LD for Product
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    'name': bike.title,
    'image': bike.images,
    'description': `${transmission} transmission, ${engineCC}cc engine`,
    'brand': {
      '@type': 'Brand',
      'name': 'Nusa Ride Provider',
    },
    'offers': {
      '@type': 'Offer',
      'url': `${APP.baseUrl}/${locale}/bike/${bike.id}`,
      'priceCurrency': 'EUR',
      'price': bike.dailyPriceEUR,
      'availability': 'https://schema.org/InStock',
      'priceValidUntil': new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    },
    ...(bike.rating && {
      'aggregateRating': {
        '@type': 'AggregateRating',
        'ratingValue': bike.rating,
        'reviewCount': bike.reviewsCount || 1,
      },
    }),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="min-h-screen bg-bg py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumbs items={breadcrumbs} />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
          <div className="lg:col-span-2 space-y-4 sm:space-y-6">
            {/* Gallery */}
            <div className="bg-card border border-border rounded-xl shadow-md overflow-hidden">
              <BikeGallery images={bike.images} title={bike.title} />
            </div>

            {/* Header */}
            <div className="bg-card border border-border rounded-xl shadow-md p-4 sm:p-6">
              <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 mb-4">
                <div className="flex-1">
                  <h1 className="text-2xl sm:text-3xl font-bold text-text mb-3">{bike.title}</h1>
                  
                  {/* Price Display in Main Content */}
                  <div className="bg-gradient-nusa text-white px-3 sm:px-4 py-2 sm:py-3 rounded-lg mb-4 inline-block">
                    <div className="flex items-baseline gap-2">
                      <span className="text-xl sm:text-2xl font-bold">€{bike.dailyPriceEUR}</span>
                      <span className="text-xs sm:text-sm opacity-90">per day</span>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 mb-3">
                    {(bike.rating ?? 0) > 0 && (
                      <div className="flex items-center space-x-2">
                        <RatingStars rating={bike.rating!} size={18} />
                        <span className="text-xs sm:text-sm text-muted">
                          ({bike.reviewsCount || 0} {t('reviews')})
                        </span>
                      </div>
                    )}
                    <span className="text-xs sm:text-sm text-muted">
                      📍 {area}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <span className="bg-gradient-nusa text-white px-2 sm:px-3 py-1 rounded-full text-xs sm:text-sm font-medium capitalize">
                      {bike.type}
                    </span>
                    {transmission && (
                      <span className="bg-surface border border-border text-text px-2 sm:px-3 py-1 rounded-full text-xs sm:text-sm capitalize">
                        {transmission}
                      </span>
                    )}
                    {engineCC && (
                      <span className="bg-surface border border-border text-text px-2 sm:px-3 py-1 rounded-full text-xs sm:text-sm">
                        {engineCC}cc
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <BikeSpecs bike={bike} />

            {/* Cancellation Policy */}
            <div className="bg-card border border-border rounded-xl shadow-md p-4 sm:p-6">
              <h2 className="text-xl sm:text-2xl font-bold text-text mb-4">{t('cancellationPolicy')}</h2>
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 bg-green-500 rounded-full mt-2 flex-shrink-0"></div>
                  <div>
                    <p className="font-semibold text-text text-sm sm:text-base">{t('freeCancellation')}</p>
                    <p className="text-xs sm:text-sm text-muted">{t('freeCancellationDesc')}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 bg-yellow-500 rounded-full mt-2 flex-shrink-0"></div>
                  <div>
                    <p className="font-semibold text-text text-sm sm:text-base">{t('lateCancellation')}</p>
                    <p className="text-xs sm:text-sm text-muted">{t('lateCancellationDesc')}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 bg-red-500 rounded-full mt-2 flex-shrink-0"></div>
                  <div>
                    <p className="font-semibold text-text text-sm sm:text-base">{t('noShowPolicy')}</p>
                    <p className="text-xs sm:text-sm text-muted">{t('noShowPolicyDesc')}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Delivery & Pickup Options */}
            {(bike.delivery || bike.pickup) && (
              <div className="bg-card border border-border rounded-xl shadow-md p-4 sm:p-6">
                <h2 className="text-xl sm:text-2xl font-bold text-text mb-4 sm:mb-6">{t('deliveryPickup')}</h2>
                <div className="space-y-4 sm:space-y-6">
                  {bike.delivery && (
                    <div className="flex items-start gap-3">
                      <div className="w-2 h-2 bg-island rounded-full mt-2"></div>
                      <div className="flex-1">
                        <p className="font-semibold text-text">{t('deliveryOptions')}</p>
                        <div className="text-sm text-muted space-y-1 mb-3">
                          {bike.delivery.freeDelivery && <p>✓ {t('freeDeliveryAvailable')}</p>}
                          {bike.delivery.paidDelivery && (
                            <p>✓ {t('paidDeliveryAvailable')} (€{bike.delivery.deliveryFee})</p>
                          )}
                        </div>
                        
                        {/* Delivery Schedule */}
                        <div className="bg-surface rounded-lg p-3">
                          <p className="text-xs font-medium text-text mb-2">{t('availableDeliveryTimes')}</p>
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                            {['9:00 AM', '12:00 PM', '3:00 PM', '6:00 PM'].map((time) => (
                              <div key={time} className="text-xs bg-card border border-border rounded px-2 py-1 text-center">
                                {time}
                              </div>
                            ))}
                          </div>
                          <p className="text-xs text-muted mt-2">* {t('subjectToAvailability')}</p>
                        </div>
                      </div>
                    </div>
                  )}
                  {bike.pickup && (
                    <div className="flex items-start gap-3">
                      <div className="w-2 h-2 bg-island rounded-full mt-2"></div>
                      <div>
                        <p className="font-semibold text-text">{t('pickupOptions')}</p>
                        <div className="text-sm text-muted space-y-1">
                          {bike.pickup.freePickup && <p>✓ {t('freePickupAvailable')}</p>}
                          {bike.pickup.paidPickup && (
                            <p>✓ {t('paidPickupAvailable')} (€{bike.pickup.pickupFee})</p>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                  {bike.locations && bike.locations.length > 0 && (
                    <div className="flex items-start gap-3">
                      <div className="w-2 h-2 bg-ocean rounded-full mt-2"></div>
                      <div>
                        <p className="font-semibold text-text">{t('alternativeLocations')}</p>
                        <div className="text-sm text-muted space-y-1">
                          {bike.locations.map((loc: any, i: number) => (
                            <p key={i}>📍 {loc.name}</p>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Map */}
            <div className="bg-card border border-border rounded-xl shadow-md p-4 sm:p-6">
              <h2 className="text-xl sm:text-2xl font-bold text-text mb-4">{t('location')}</h2>
              <MapPlaceholder address={(bike as any).location?.address || area} />
              <p className="text-xs sm:text-sm text-muted mt-4 text-center">
                📍 {t('paymentsMapsComing')}
              </p>
            </div>

            {/* Customer Reviews */}
            <div className="bg-card border border-border rounded-xl shadow-md p-4 sm:p-6">
              <BikeReviews bikeId={bike.id} />
            </div>
          </div>

          {/* Booking Card */}
          <div className="lg:col-span-1">
            <div className="lg:sticky lg:top-20">
              <BikeBookingCard 
                bike={bike}
                dailyPriceEUR={bike.dailyPriceEUR}
              />
            </div>
          </div>
        </div>

        {/* Related Bikes */}
        {relatedBikes.length > 0 && (
          <div className="mt-16">
            <h2 className="text-3xl font-bold text-text mb-8">{t('relatedBikes')}</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedBikes.map((relatedBike) => (
                <BikeCard key={relatedBike.id} bike={relatedBike} />
              ))}
            </div>
          </div>
        )}
        </div>
      </div>
    </>
  );
}
