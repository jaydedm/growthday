'use client';

import { Card } from '@braze/web-sdk';
import { useCallback, useEffect, useState } from 'react';
import { useBrazeSdk } from './use-braze-sdk';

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
 *   const cards = useBrazeCards({ type: 'promotion' });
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
  const [cards, setCards] = useState<Card[]>([]);
  const { data: braze } = useBrazeSdk();

  const filterCards = useCallback(
    (cards: Card[]) => {
      if (type) {
        return cards.filter((card) => card.extras['type'] === type);
      }
      return cards;
    },
    [type]
  );

  useEffect(() => {
    if (braze) {
      const cachedContent = braze.getCachedContentCards();
      setCards(filterCards(cachedContent.cards));

      const subscriberId = braze.subscribeToContentCardsUpdates(
        (updatedContent) => {
          setCards(filterCards(updatedContent.cards));
        }
      );

      return () => {
        if (subscriberId) {
          braze.removeSubscription(subscriberId);
        }
      };
    }
  }, [braze, filterCards]);

  const refresh = useCallback(() => {
    if (braze) {
      braze.requestContentCardsRefresh();
    }
  }, [braze]);

  return { cards, refresh };
}
