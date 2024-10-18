'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useMemo } from 'react';
import { useBrazeSdk, BrazeType } from './use-braze-sdk';

/**
 * Props for the useBrazeCards hook.
 */
export interface UseBrazeCardsProps {
  /**
   * Optional type to filter the Braze content cards.
   * If provided, only cards with matching 'type' in their extras will be returned.
   */
  type?: string;
}

/**
 * Custom hook to fetch and filter Braze content cards.
 *
 * This hook waits for the Braze SDK to be ready, then fetches the cached content cards.
 * If a type is specified, it filters the cards based on that type.
 *
 * @param props - The props for the hook.
 * @returns An array of Braze content cards.
 *
 * @example
 * ```typescript
 * const MyComponent = () => {
 *   const { data: cards } = useBrazeCards({ type: 'promotion' });
 *
 *   return (
 *     <div>
 *       {cards.map(card => (
 *         <CardComponent key={card.id} card={card} />
 *       ))}
 *     </div>
 *   );
 * };
 * ```
 */
export function useBrazeCards({ type }: UseBrazeCardsProps = {}) {
  const { data: braze, isLoading, isPending } = useBrazeSdk();
  const queryClient = useQueryClient();

  const queryKey = useMemo(
    () => ['braze', 'cards', type ? { type } : {}] as const,
    [type]
  );

  const refresh = useCallback(() => {
    if (braze) {
      braze.requestContentCardsRefresh();
    }
  }, [braze]);

  useEffect(() => {
    if (braze?.isInitialized()) {
      refresh();
      const subscriberId = braze.subscribeToContentCardsUpdates(
        (updatedContent) => {
          queryClient.setQueryData<BrazeType.ContentCards>(
            queryKey,
            updatedContent
          );
        }
      );
      return () => {
        if (subscriberId) {
          braze.removeSubscription(subscriberId);
        }
      };
    }
  }, [refresh, braze, queryClient, queryKey]);

  const results = useQuery({
    queryKey,
    queryFn: async () => braze?.getCachedContentCards(),
    enabled: Boolean(braze),
    staleTime: Infinity,
    select: (data) => {
      const cards = data?.cards ?? [];
      if (type) {
        return cards.filter((card) => card.extras['type'] === type);
      }
      return cards;
    }
  });

  return useMemo(
    () => ({
      ...results,
      refetch: refresh,
      isLoading: results.isLoading || isLoading,
      isPending: results.isPending || isPending
    }),
    [refresh, results, isLoading, isPending]
  );
}
