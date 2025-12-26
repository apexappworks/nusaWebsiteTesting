'use client';

export const dynamic = "force-dynamic";

import Link from 'next/link';
import { CheckCircle, XCircle } from 'lucide-react';
import { useState, useEffect } from 'react';

const adminRoutes = [
  { name: 'Dashboard', path: '/admin/dashboard' },
  { name: 'Users', path: '/admin/users' },
  { name: 'Providers', path: '/admin/providers' },
  { name: 'Motorcycles', path: '/admin/motorcycles' },
  { name: 'Bookings', path: '/admin/bookings' },
  { name: 'Payments', path: '/admin/payments' },
  { name: 'Analytics', path: '/admin/analytics' },
  { name: 'Content', path: '/admin/content' },
  { name: 'Settings', path: '/admin/settings' },
  { name: 'Disputes', path: '/admin/disputes' },
  { name: 'Logs', path: '/admin/logs' },
];

export default function TestRoutesPage() {
  const [testResults, setTestResults] = useState<Record<string, boolean>>({});

  const testRoute = async (path: string) => {
    try {
      const response = await fetch(path);
      return response.ok;
    } catch (error) {
      return false;
    }
  };

  const runTests = async () => {
    const results: Record<string, boolean> = {};
    for (const route of adminRoutes) {
      const isAccessible = await testRoute(route.path);
      results[route.path] = isAccessible;
    }
    setTestResults(results);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-text">Admin Routes Test</h1>
        <p className="text-muted mt-1">Verify all admin panel routes are accessible</p>
      </div>

      <div className="bg-card border border-border rounded-xl p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-text">Route Status</h2>
          <button
            onClick={runTests}
            className="px-4 py-2 bg-ocean text-white rounded-lg hover:bg-opacity-90"
          >
            Test All Routes
          </button>
        </div>

        <div className="space-y-3">
          {adminRoutes.map((route) => (
            <div key={route.path} className="flex items-center justify-between p-4 bg-surface border border-border rounded-lg">
              <div className="flex-1">
                <Link href={route.path} className="text-ocean hover:underline font-medium">
                  {route.name}
                </Link>
                <p className="text-sm text-muted mt-1">{route.path}</p>
              </div>
              <div className="flex items-center gap-3">
                <Link
                  href={route.path}
                  className="px-3 py-1 bg-ocean text-white rounded text-sm hover:bg-opacity-90"
                >
                  Visit
                </Link>
                {testResults[route.path] !== undefined && (
                  <div className="flex items-center gap-2">
                    {testResults[route.path] ? (
                      <>
                        <CheckCircle className="text-green-500" size={20} />
                        <span className="text-sm text-green-600">Accessible</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="text-red-500" size={20} />
                        <span className="text-sm text-red-600">Not Found</span>
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-card border border-border rounded-xl p-6">
        <h2 className="text-xl font-bold text-text mb-4">Quick Links</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {adminRoutes.map((route) => (
            <Link
              key={route.path}
              href={route.path}
              className="p-3 bg-surface border border-border rounded-lg hover:bg-border text-center"
            >
              <p className="text-sm font-medium text-text">{route.name}</p>
            </Link>
          ))}
        </div>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
        <h3 className="font-semibold text-blue-900 mb-2">✅ Setup Complete</h3>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• Middleware updated to exclude /admin routes</li>
          <li>• All 12 admin pages created</li>
          <li>• Admin layout with sidebar navigation</li>
          <li>• Direct access without locale prefix</li>
        </ul>
      </div>
    </div>
  );
}
