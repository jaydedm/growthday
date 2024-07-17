'use client';

import { useReportWebVitals } from 'next/web-vitals';

/**
 * Track metrics that aim to capture the user experience of a web page.
 * See https://nextjs.org/docs/app/building-your-application/optimizing/analytics#web-vitals
 */
export function WebVitals() {
  useReportWebVitals((metric) => {
    switch (metric.name) {
      case 'TTFB': {
        logVitals('Time to First Byte (TTFB): ', metric);
        break;
      }
      case 'FCP': {
        logVitals('First Contentful Paint (FCP): ', metric);
        break;
      }
      case 'LCP': {
        logVitals('Largest Contentful Paint (FCP): ', metric);
        break;
      }
      case 'FID': {
        logVitals('First Input Delay (FID): ', metric);
        break;
      }
      case 'CLS': {
        logVitals('Cumulative Layout Shift (CLS): ', metric);
        break;
      }
      case 'INP': {
        logVitals('Interaction to Next Paint (INP): ', metric);
        break;
      }
    }
  });
  return <></>;
}

function logVitals(message: string, metric: any) {
  if (process.env.NODE_ENV === 'development') {
    console.log(message, metric);
  }
  if (analytics) {
    analytics.track('Performance', {
      name: metric.name,
      rating: metric.rating,
      value: metric.value
    });
  }
}
