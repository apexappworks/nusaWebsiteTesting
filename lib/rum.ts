'use client';

export function initRUM() {
  if (typeof window === 'undefined') return;

  const consent = localStorage.getItem('nusa-cookie-consent');
  if (consent !== 'accepted') return;

  import('web-vitals').then(({ onCLS, onFID, onLCP, onFCP, onTTFB }) => {
    onCLS((metric) => {
      sendToAnalytics('CLS', metric.value);
    });

    onFID((metric) => {
      sendToAnalytics('FID', metric.value);
    });

    onLCP((metric) => {
      sendToAnalytics('LCP', metric.value);
    });

    onFCP((metric) => {
      sendToAnalytics('FCP', metric.value);
    });

    onTTFB((metric) => {
      sendToAnalytics('TTFB', metric.value);
    });
  });
}

function sendToAnalytics(metric: string, value: number) {
  if (window.dataLayer) {
    window.dataLayer.push({
      event: 'web_vitals',
      metric,
      value: Math.round(metric === 'CLS' ? value * 1000 : value),
    });
  }

  console.log(`[RUM] ${metric}:`, value);
}
