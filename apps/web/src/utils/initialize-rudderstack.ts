'use client';

import type { RudderAnalytics } from '@rudderstack/analytics-js';

declare global {
  let analytics: RudderAnalytics;
  interface Window {
    analytics: RudderAnalytics;
  }
}

export async function initializeRudderStack({
  writeKey,
  dataPlaneURL,
}: {
  writeKey?: string;
  dataPlaneURL?: string;
} = {}) {
  if (typeof window !== 'undefined') {
    const { RudderAnalytics } = await import('@rudderstack/analytics-js');
    const analyticsInstance = new RudderAnalytics();
    if (writeKey && dataPlaneURL) {
      analyticsInstance.load(writeKey, dataPlaneURL);
    }
    analyticsInstance.ready(() => {
      console.log('rudderstack analytics initialized');
    });
    analytics = window.analytics = analyticsInstance;
  }
}
