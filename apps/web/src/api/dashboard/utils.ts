import {
  GrowthCoinTransactionSource,
  GrowthCoinTransactionSourceEvent
} from '@/__generated__/API';
import type { useCreateGrowthCoinTransactionMutation } from '@/api/growth-coin-transactions/create';
import { DashboardProgress } from './types';
import dayjs from 'dayjs';

export function markAsCompleted(draft: DashboardProgress, itemId: string) {
  if (draft.children?.length) {
    const now = dayjs().toISOString();
    const item = draft.children.find((item) => item.parentId === itemId);
    if (item) {
      item.completeTime = now;
    }

    // Check if all items are completed
    const allItemsCompleted = draft.children.every(
      (item) => item?.completeTime
    );
    if (allItemsCompleted) {
      draft.completeTime = now;
    }
  }
}

export const GROWTH_COINS_DASHBOARD_STREAK = 5;

export function grantCoinsOnCompletion(
  createGrowthCoinTransaction: ReturnType<
    typeof useCreateGrowthCoinTransactionMutation
  >['mutate'],
  cardId: string,
  currentProgress: DashboardProgress,
  previousProgress?: DashboardProgress
) {
  // Complete time should not exist before, but only exist in current progress
  if (!previousProgress?.completeTime && currentProgress?.completeTime) {
    createGrowthCoinTransaction({
      coinsAdded: GROWTH_COINS_DASHBOARD_STREAK,
      source: GrowthCoinTransactionSource.DASHBOARD,
      sourceEvent: GrowthCoinTransactionSourceEvent.GROWTH_LOOP_COMPLETED,
      analyticsElementId: `dashboard-card-${cardId}`
    });
  }
}
