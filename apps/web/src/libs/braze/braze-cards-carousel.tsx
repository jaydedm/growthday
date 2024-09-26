'use client';

import { Carousel } from '@/components/carousel';
import { useBrazeCards } from '@/libs/braze/use-braze-cards';
import Box from '@mui/material/Box';
import { BrazeCard } from './braze-card';

/**
 * Props for the BrazeCardsCarousel component.
 */
interface BrazeCardsCarouselProps {
  /**
   * The type of Braze cards to display in the carousel.
   */
  cardType?: string;
}

/**
 * A component that displays a carousel of Braze content cards.
 *
 * This component uses the useBrazeCards hook to fetch and filter Braze cards,
 * then displays them in a carousel using MUI Card components.
 *
 * @param props - The props for the component.
 * @returns A carousel of Braze content cards.
 *
 * @example
 * ```tsx
 * <BrazeCardsCarousel cardType="recommended" />
 * ```
 */
export function BrazeCardsCarousel({ cardType }: BrazeCardsCarouselProps) {
  const { data: cards, isLoading } = useBrazeCards({ type: cardType });

  return (
    <Box position="relative">
      <Carousel isLoading={isLoading}>
        {cards?.map((card) => <BrazeCard key={card.id} card={card} />)}
      </Carousel>
    </Box>
  );
}
