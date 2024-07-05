'use client';

import { useAnalyticsPageView } from '@/hooks/use-analytics-page-view';
import type { RudderAnalytics } from '@rudderstack/analytics-js';
import { useEffect } from 'react';

declare global {
  let analytics: RudderAnalytics;
  interface Window {
    analytics: RudderAnalytics;
  }
}

const {
  RUDDERSTACK_WRITE_KEY = '2bNHUInCScFN8PGAkfhYEWge947',
  RUDDERSTACK_DATA_PLANE_URL = 'https://growthdayfgltw.dataplane.rudderstack.com',
} = process.env;

export async function initializeRudderStack() {
  if (typeof window !== 'undefined') {
    const { RudderAnalytics } = await import('@rudderstack/analytics-js');
    const analyticsInstance = new RudderAnalytics();
    analyticsInstance.load(RUDDERSTACK_WRITE_KEY, RUDDERSTACK_DATA_PLANE_URL);
    analyticsInstance.ready(() => {
      console.log('rudderstack analytics initialized');
    });
    analytics = window.analytics = analyticsInstance;
  }
}

export function InitializeRudderstack() {
  useAnalyticsPageView();

  useEffect(() => {
    void initializeRudderStack();
  }, []);

  // Render nothing - this component is only included so that the init code
  // above will run client-side
  return null;
}

export const RudderStackScript = `
    analytics = window.analytics = [];
    var methods = [
      'load',
      'page',
      'track',
      'identify',
      'alias',
      'group',
      'ready',
      'reset',
      'getAnonymousId',
      'setAnonymousId',
      'getUserId',
      'getUserTraits',
      'getGroupId',
      'getGroupTraits',
      'startSession',
      'endSession',
      'getSessionId',
    ];
    for (var i = 0; i < methods.length; i++) {
      var method = methods[i];
      analytics[method] = (function (methodName) {
        return function () {
          analytics.push([methodName].concat(Array.prototype.slice.call(arguments)));
        };
      })(method);
    }
`;
