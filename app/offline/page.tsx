import { WifiOff } from 'lucide-react';
import { Link } from '@/lib/i18n/routing';

export const metadata = {
  title: 'Offline',
};

export default function OfflinePage() {
  return (
    <div className="min-h-screen bg-bg flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="inline-flex p-6 bg-surface rounded-full mb-6">
          <WifiOff size={48} className="text-muted" />
        </div>
        <h1 className="text-3xl font-bold text-text mb-4">
          You&apos;re Offline
        </h1>
        <p className="text-muted mb-8">
          Explore and booking actions require an internet connection. Please check your network and try again.
        </p>
        <Link
          href="/"
          className="inline-block px-6 py-3 bg-gradient-nusa text-white rounded-lg font-medium hover:opacity-90 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
        >
          Go Home
        </Link>
      </div>
    </div>
  );
}
