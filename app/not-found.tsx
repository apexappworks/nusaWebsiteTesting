import { Link } from '@/lib/i18n/routing';
import { Home, Search } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-cloud flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="mb-8">
          <h1 className="text-9xl font-bold bg-gradient-nusa bg-clip-text text-transparent">404</h1>
          <h2 className="text-3xl font-bold text-ink mt-4 mb-2">Page Not Found</h2>
          <p className="text-gray-600">
            The page you&apos;re looking for doesn&apos;t exist or has been moved.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-gradient-nusa text-white rounded-lg font-semibold hover:opacity-90 transition-opacity"
          >
            <Home size={20} />
            Go Home
          </Link>
          <Link
            href="/explore"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
          >
            <Search size={20} />
            Explore Bikes
          </Link>
        </div>
      </div>
    </div>
  );
}
