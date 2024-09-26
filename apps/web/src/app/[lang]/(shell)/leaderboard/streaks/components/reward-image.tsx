'use client';

import { BrazeCard } from '@/libs/braze/braze-card';
import { useBrazeCards } from '@/libs/braze/use-braze-cards';

export function RewardImage() {
  const { data: cards } = useBrazeCards({ type: 'leaderboard-reward' });

  const firstCard = cards?.[0];

  if (!firstCard) {
    return null;
  }

  return <BrazeCard card={firstCard} sx={{ maxWidth: 120 }} />;
}
