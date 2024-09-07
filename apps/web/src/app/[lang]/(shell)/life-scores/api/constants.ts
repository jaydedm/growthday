import { LifescoreType } from '../assessments/constants/labels';

export const lifescoreHistoryQueryKeyPrefix = 'lifescore-history';

export function getLifescoreHistoryQueryKey(
  lifescoreType: LifescoreType,
  dayRangeFilter: number
): [string, { lifescoreType: LifescoreType; dayRangeFilter: number }] {
  return [lifescoreHistoryQueryKeyPrefix, { dayRangeFilter, lifescoreType }];
}
