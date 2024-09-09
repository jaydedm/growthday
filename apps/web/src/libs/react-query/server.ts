import 'server-only';

import {
  defaultShouldDehydrateQuery,
  QueryClient
} from '@tanstack/react-query';
import { cache } from 'react';

export const getServerQueryClient = cache(
  () =>
    new QueryClient({
      defaultOptions: {
        queries: {
          staleTime: 60 * 1000,
          refetchOnWindowFocus: false,
          retry: false
        },
        dehydrate: {
          // include pending queries in dehydration
          shouldDehydrateQuery: (query) =>
            defaultShouldDehydrateQuery(query) ||
            query.state.status === 'pending'
        }
      }
    })
);
