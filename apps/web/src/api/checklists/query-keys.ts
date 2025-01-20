/**
 * React Query query key for the get checklist query.
 */
export function getChecklistQueryKey(owner: string, date: string) {
  return ['GetChecklist', owner, { date }];
}

/**
 * React Query query key for the get checklist query.
 */
export function listDailyRecurringChecklistItemsQueryKey(owner: string) {
  return ['ListDailyRecurringChecklistItems', owner, {}];
}
