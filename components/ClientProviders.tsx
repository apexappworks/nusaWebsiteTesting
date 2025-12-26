'use client';

import { ReactNode } from 'react';
import { ThemeProvider } from '@/lib/theme/ThemeProvider';
import { ToastProvider } from '@/components/Toast';
import { CurrencyProvider } from '@/lib/CurrencyProvider';
import { FavoritesProvider } from '@/lib/favorites';
import { CompareProvider } from '@/lib/compare';
import { AuthProvider } from '@/lib/firebase/AuthProvider';
import ConnectivityHandler from '@/components/ConnectivityHandler';

export default function ClientProviders({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider>
      <AuthProvider>
        <ToastProvider>
          <CurrencyProvider>
            <FavoritesProvider>
              <CompareProvider>
                {children}
                <ConnectivityHandler />
              </CompareProvider>
            </FavoritesProvider>
          </CurrencyProvider>
        </ToastProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
