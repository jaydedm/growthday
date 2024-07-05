'use client';

import { QueryClient } from '@tanstack/react-query';
import memoize from 'lodash-es/memoize';

export const getQueryClient = memoize(function () {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60 * 1000,
        refetchOnWindowFocus: false,
        retry: false,
      },
      mutations: {
        retry: false,
        retryDelay: (failureCount) => 2 ** failureCount * 1000,
      },
    },
  });
});
