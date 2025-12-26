export type BikeType = 'scooter' | 'moped' | 'sports' | 'touring' | 'standard';

export type Bike = {
  id: string;
  providerId: string;
  title: string;
  type: BikeType;
  dailyPriceEUR: number;
  images: string[];
  location: {
    lat: number;
    lng: number;
    address: string;
    area?: string;
  };
  rating?: number;
  reviewsCount?: number;
  specs: {
    engineCC?: number;
    transmission?: 'manual' | 'automatic';
    depositEUR?: number;
    helmetIncluded?: boolean;
    surfRack?: boolean;
    mobileHolder?: boolean;
  };
  features?: string[];
  delivery?: {
    freeDelivery: boolean;
    paidDelivery: boolean;
    deliveryFee?: number;
  };
  pickup?: {
    freePickup: boolean;
    paidPickup: boolean;
    pickupFee?: number;
  };
  locations?: Array<{
    name: string;
    lat: number;
    lng: number;
  }>;
};

export type Testimonial = {
  name: string;
  text: string;
  country: string;
  rating?: number;
};
