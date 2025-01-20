import { LifescoreType } from '../assessments/constants/labels';

export const lifescoreHistoryQueryKeyPrefix = 'lifescore-history';

export function getLifescoreHistoryQueryKey(
  owner: string,
  lifescoreType: LifescoreType,
  dayRangeFilter: number
) {
  return [
    lifescoreHistoryQueryKeyPrefix,
    owner,
    { dayRangeFilter, lifescoreType }
  ] as const;
}
