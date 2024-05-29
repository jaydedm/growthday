import { QueryKey } from '@tanstack/react-query';

export type RecentlyPlayedFilterInput = {
  entityId: string;
  parentEntityId?: string | null;
};

export function getRecentlyPlayedVariables({
  entityId,
  parentEntityId,
}: RecentlyPlayedFilterInput) {
  return {
    entityId: parentEntityId || entityId,
  };
}

export function getRecentlyPlayedQueryKey(
  variablesInput: RecentlyPlayedFilterInput
) {
  return [
    'GetRecentlyPlayed',
    getRecentlyPlayedVariables(variablesInput),
  ] as QueryKey;
}

export function listRecentlyPlayedQueryKey() {
  return ['ListRecentlyPlayed'] as QueryKey;
}
