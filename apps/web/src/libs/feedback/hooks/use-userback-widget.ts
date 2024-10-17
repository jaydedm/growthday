'use client';

import { useCurrentLocale } from '@/i18n';
import { useQuery } from '@tanstack/react-query';
import Userback, { UserbackOptions } from '@userback/widget';

// Note that environment variables cannot be destructured for client-side usage
// due to the way Next.js handles environment variable exposure. Client-side
// environment variables must be explicitly accessed through `process.env`
// with the appropriate `NEXT_PUBLIC_` prefix.
const USERBACK_WIDGET_ACCESS_TOKEN =
  process.env.NEXT_PUBLIC_USERBACK_WIDGET_ACCESS_TOKEN ||
  'P-IvITLbkxEjqilrw9mFDt7v7aC';

/**
 * Custom hook to initialize and use the Userback widget with optional configuration.
 *
 * This hook utilizes the current locale for the widget's language setting and the react-query library
 * to manage the query for fetching and initializing the Userback widget.
 *
 * @param [ubOptions] - Optional configuration options for the Userback widget.
 *
 * @returns The result of the react-query `useQuery` hook, which includes the Userback widget instance.
 *
 * @example
 * const { data: userbackWidget, isLoading, error } = useUserbackWidget();
 */
export function useUserbackWidget(ubOptions?: UserbackOptions) {
  const language = useCurrentLocale();
  return useQuery({
    queryKey: ['userback'],
    queryFn: () =>
      Userback(USERBACK_WIDGET_ACCESS_TOKEN ?? '', {
        native_screenshot: false,
        ...ubOptions,
        widget_settings: {
          // @ts-ignore
          language,
          ...ubOptions?.widget_settings
        }
      }),
    staleTime: Infinity,
    enabled: !!USERBACK_WIDGET_ACCESS_TOKEN
  });
}
