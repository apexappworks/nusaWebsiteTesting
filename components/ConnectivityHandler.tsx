'use client';

import { useEffect } from 'react';
import { useToast } from '@/components/Toast';
import { useRouter } from 'next/navigation';

export default function ConnectivityHandler() {
  const { notify } = useToast();
  const router = useRouter();

  useEffect(() => {
    const handleOnline = () => {
      notify({ title: 'Back online', intent: 'success' });
    };

    const handleOffline = () => {
      notify({ title: "You're offline", intent: 'info' });
      
      // Softly route to offline page if navigating to dynamic pages
      const isDynamicPage = window.location.pathname.includes('/bike/') || 
                           window.location.pathname.includes('/dashboard');
      
      if (isDynamicPage && !navigator.onLine) {
        setTimeout(() => {
          router.push('/offline');
        }, 2000);
      }
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [notify, router]);

  return null;
}
