/**
 * React Query query key for the get checklist query.
 */
export function getChecklistQueryKey(date: string) {
  return ['GetChecklist', { date }];
}

/**
 * React Query query key for the get checklist query.
 */
export function listDailyRecurringChecklistItemsQueryKey() {
  return ['ListDailyRecurringChecklistItems', {}];
}
