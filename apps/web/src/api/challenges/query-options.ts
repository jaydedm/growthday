import {
  EntityType,
  ModelSortDirection,
  ModelStringInput
} from '@/__generated__/API';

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
};

export function listChallengeProgressVariables({
  limit
}: ListChallengeProgressFilterInput) {
  return {
    limit: limit || 1000
  };
}

export function listChallengeProgressQueryKey(
  owner: string,
  filterInput: ListChallengeProgressFilterInput
) {
  return [
    'ListChallengeProgress',
    owner,
    listChallengeProgressVariables(filterInput)
  ] as const;
}

export type ListChallengeProgressQueryKey = ReturnType<
  typeof listChallengeProgressQueryKey
>;

export function getChallengeProgressQueryKey(owner: string, id: string) {
  return ['GetChallengeProgress', owner, { id }] as const;
}

export type GetChallengeProgressQueryKey = ReturnType<
  typeof getChallengeProgressQueryKey
>;
