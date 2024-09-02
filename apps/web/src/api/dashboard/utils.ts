import { DashboardProgress } from './types';
import dayjs from 'dayjs';

export function markAsCompleted(draft: DashboardProgress, itemId: string) {
  const now = dayjs().toISOString();
  const item = draft.children?.find((item) => item.parentId === itemId);
  if (item) {
    item.completeTime = now;
  }

  // Check if all items are completed
  const allItemsCompleted = draft.children?.every((item) => item?.completeTime);
  if (allItemsCompleted) {
    draft.completeTime = now;
  }
}
