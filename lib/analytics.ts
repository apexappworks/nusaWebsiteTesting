'use client';

import { APP } from './config';

let analyticsEnabled = false;

export function enableAnalytics() {
  if (typeof window === 'undefined') return;
  
  analyticsEnabled = true;

  if (APP.analytics.gaId) {
    const script = document.createElement('script');
    script.src = `https://www.googletagmanager.com/gtag/js?id=${APP.analytics.gaId}`;
    script.async = true;
    document.head.appendChild(script);

    window.dataLayer = window.dataLayer || [];
    function gtag(...args: any[]) {
      window.dataLayer.push(args);
    }
    gtag('js', new Date());
    gtag('config', APP.analytics.gaId);
  }

  if (APP.analytics.metaPixelId) {
    const script = document.createElement('script');
    script.innerHTML = `
      !function(f,b,e,v,n,t,s)
      {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
      n.callMethod.apply(n,arguments):n.queue.push(arguments)};
      if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
      n.queue=[];t=b.createElement(e);t.async=!0;
      t.src=v;s=b.getElementsByTagName(e)[0];
      s.parentNode.insertBefore(t,s)}(window, document,'script',
      'https://connect.facebook.net/en_US/fbevents.js');
      fbq('init', '${APP.analytics.metaPixelId}');
      fbq('track', 'PageView');
    `;
    document.head.appendChild(script);
  }

  if (APP.analytics.hotjarId && APP.analytics.hotjarSv) {
    const script = document.createElement('script');
    script.innerHTML = `
      (function(h,o,t,j,a,r){
        h.hj=h.hj||function(){(h.hj.q=h.hj.q||[]).push(arguments)};
        h._hjSettings={hjid:${APP.analytics.hotjarId},hjsv:${APP.analytics.hotjarSv}};
        a=o.getElementsByTagName('head')[0];
        r=o.createElement('script');r.async=1;
        r.src=t+h._hjSettings.hjid+j+h._hjSettings.hjsv;
        a.appendChild(r);
      })(window,document,'https://static.hotjar.com/c/hotjar-','.js?sv=');
    `;
    document.head.appendChild(script);
  }
}

export function pageview(path: string) {
  if (!analyticsEnabled || typeof window === 'undefined') return;

  if (window.gtag) {
    window.gtag('config', APP.analytics.gaId, {
      page_path: path,
    });
  }

  if (window.fbq) {
    window.fbq('track', 'PageView');
  }
}

export function event(name: string, params?: Record<string, any>) {
  if (!analyticsEnabled || typeof window === 'undefined') return;

  if (window.gtag) {
    window.gtag('event', name, params);
  }

  if (window.fbq) {
    window.fbq('trackCustom', name, params);
  }
}

declare global {
  interface Window {
    dataLayer: any[];
    gtag?: (...args: any[]) => void;
    fbq?: (...args: any[]) => void;
  }
}
