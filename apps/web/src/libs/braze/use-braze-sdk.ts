'use client';

import { useCurrentLocale } from '@/i18n';
import type * as BrazeType from '@braze/web-sdk';
import { useQuery } from '@tanstack/react-query';

// Note that environment variables cannot be destructured for client-side usage
// due to the way Next.js handles environment variable exposure. Client-side
// environment variables must be explicitly accessed through `process.env`
// with the appropriate `NEXT_PUBLIC_` prefix.
const BRAZE_API_KEY = process.env.NEXT_PUBLIC_BRAZE_API_KEY;
const BRAZE_SDK_ENDPOINT = process.env.NEXT_PUBLIC_BRAZE_SDK_ENDPOINT;
const APP_ENV = process.env.NEXT_PUBLIC_APP_ENV || 'dev';
const NODE_ENV = process.env.NODE_ENV;

declare global {
  interface Window {
    braze: typeof BrazeType | undefined;
  }
}

/**
 * This hook uses `useQuery` from React Query to dynamically import the Braze SDK
 * and attach it to the global `window` object. The Braze SDK instance is fetched
 * asynchronously and is returned as part of the query result.
 *
 * @returns An object containing the Braze SDK instance or any loading or error state information.
 *
 * @example
 * ```typescript
 * // Example usage in a React component
 * import { useBrazeSdk } from '@/hooks/useBrazeSdk';
 *
 * function MyComponent() {
 *   const { data: braze, isLoading, isError } = useBrazeSdk();
 *
 *   if (isLoading) return <div>Loading Braze SDK...</div>;
 *   if (isError) return <div>Error loading Braze SDK.</div>;
 *
 *   braze?.logCustomEvent('event_name');
 *   return <div>Braze SDK is ready to use!</div>;
 * }
 * ```
 */
export function useBrazeSdk() {
  const currentLocale = useCurrentLocale();
  return useQuery({
    queryKey: ['braze'],
    queryFn: async () => {
      window.braze = await import('@braze/web-sdk');
      window.braze.initialize(BRAZE_API_KEY!, {
        localization: currentLocale,
        baseUrl: BRAZE_SDK_ENDPOINT!,
        enableLogging: NODE_ENV === 'development' || APP_ENV === 'dev'
      });
      return window.braze;
    },
    enabled: Boolean(BRAZE_API_KEY && BRAZE_SDK_ENDPOINT),
    staleTime: Infinity
  });
}

export { BrazeType };
