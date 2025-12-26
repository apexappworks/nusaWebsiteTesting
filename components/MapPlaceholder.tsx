import { MapPin } from 'lucide-react';

interface MapPlaceholderProps {
  address: string;
}

export default function MapPlaceholder({ address }: MapPlaceholderProps) {
  return (
    <div className="bg-gradient-to-br from-ocean/20 to-turquoise/20 rounded-xl p-8 flex flex-col items-center justify-center min-h-[300px]">
      <MapPin className="text-ocean mb-4" size={48} />
      <p className="text-lg font-semibold text-ink mb-2">{address}</p>
      <p className="text-sm text-gray-600">Google Maps integration coming soon</p>
    </div>
  );
}
