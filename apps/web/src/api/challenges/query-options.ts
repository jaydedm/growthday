import {
  EntityType,
  ModelSortDirection,
  ModelStringInput
} from '@/__generated__/API';
import { QueryKey } from '@tanstack/react-query';

export type ListChallengesFilterInput = {
  limit?: number;
  publishAt?: ModelStringInput;
  sortDirection?: ModelSortDirection;
};

export function listChallengesVariables({
  limit,
  ...rest
}: ListChallengesFilterInput) {
  return {
    sortDirection: ModelSortDirection.DESC,
    entityType: EntityType.CHALLENGE,
    ...rest,
    limit: limit || 48
  };
}

export function listChallengesQueryKey(filterInput: ListChallengesFilterInput) {
  return ['ListChallenges', listChallengesVariables(filterInput)] as const;
}

export type ListChallengesQueryKey = ReturnType<typeof listChallengesQueryKey>;

export type ListChallengeProgressFilterInput = {
  limit?: number;
  sortDirection?: ModelSortDirection;
  endTime?: ModelStringInput;
};

export function listChallengeProgressVariables({
  limit,
  ...rest
}: ListChallengeProgressFilterInput) {
  return {
    sortDirection: ModelSortDirection.DESC,
    ...rest,
    limit: limit || 48
  };
}

export function listChallengeProgressQueryKey(
  filterInput: ListChallengeProgressFilterInput
) {
  return [
    'ListChallengeProgress',
    listChallengeProgressVariables(filterInput)
  ] as const;
}

export type ListChallengeProgressQueryKey = ReturnType<
  typeof listChallengeProgressQueryKey
>;

export function getChallengeProgressQueryKey(id: string) {
  return ['GetChallengeProgress', { id }] as const;
}

export type GetChallengeProgressQueryKey = ReturnType<
  typeof getChallengeProgressQueryKey
>;
