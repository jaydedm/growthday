import { GraphqlClient } from '@/libs/amplify/types';
import type { Schema } from '@/schema';
import type { DefaultError } from '@tanstack/query-core';
import { UseSuspenseQueryOptions } from '@tanstack/react-query';

export function getReferralProfileQueryKey() {
  return ['GetReferralProfile'] as const;
}

export type GetReferralProfileQueryKey = ReturnType<
  typeof getReferralProfileQueryKey
>;

export function getReferralEarningsSummaryQueryKey() {
  return ['GetReferralEarningsSummary'] as const;
}

export type GetReferralEarningsSummaryQueryKey = ReturnType<
  typeof getReferralEarningsSummaryQueryKey
>;

export type GetReferralProfile = Schema['ReferralProfile']['type'];
export type GetReferralEarningsSummary =
  Schema['ReferralEarningsSummary']['type'];

export function getReferralProfileQuery(
  graphqlClient: GraphqlClient,
  owner: string
): UseSuspenseQueryOptions<
  GetReferralProfile | null,
  DefaultError,
  GetReferralProfile | null,
  GetReferralProfileQueryKey
> {
  const queryKey = getReferralProfileQueryKey();
  return {
    queryKey,
    queryFn: async () => {
      if (!owner) {
        return null;
      }
      const { data, errors } = await graphqlClient.queries.getReferralProfile();
      if (errors?.length) {
        console.error(errors);
      }
      return data as GetReferralProfile;
    }
  };
}

export function getReferralEarningsSummaryQuery(
  graphqlClient: GraphqlClient,
  owner: string,
  startDate: string
): UseSuspenseQueryOptions<
  GetReferralEarningsSummary | null,
  DefaultError,
  GetReferralEarningsSummary | null,
  GetReferralEarningsSummaryQueryKey
> {
  const queryKey = getReferralEarningsSummaryQueryKey();
  return {
    queryKey,
    queryFn: async () => {
      if (!owner) {
        return null;
      }
      const { data, errors } =
        await graphqlClient.queries.getReferralEarningsSummary({ startDate });
      if (errors?.length) {
        console.error(errors);
      }
      return data as GetReferralEarningsSummary;
    }
  };
}
