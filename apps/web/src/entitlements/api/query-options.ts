import { getOfferingSelectionSet, Offering } from '@/entitlements/types';
import { GraphqlClient } from '@/libs/amplify/types';
import { safeJsonParse } from '@/utils/safe-json';
import type { DefaultError } from '@tanstack/query-core';
import { UseSuspenseQueryOptions } from '@tanstack/react-query';
import keys from 'lodash-es/keys';

export function getEntitlementsQueryKey(owner: string) {
  return ['GetEntitlements', owner] as const;
}

export type GetEntitlementsQueryKey = ReturnType<
  typeof getEntitlementsQueryKey
>;

export function getEntitlementsQuery(
  graphqlClient: GraphqlClient,
  owner: string
): UseSuspenseQueryOptions<
  string[],
  DefaultError,
  string[],
  GetEntitlementsQueryKey
> {
  const queryKey = getEntitlementsQueryKey(owner);
  return {
    queryKey,
    queryFn: async () => {
      if (!owner) {
        return [];
      }
      const { data, errors } = await graphqlClient.queries.getEntitlements();

      if (errors?.length) {
        console.error(errors);
      }

      return keys(safeJsonParse(data?.subscriber?.entitlements as string));
    }
  };
}

export function getOfferingQueryKey(id: string) {
  return ['GetOffering', id] as const;
}

export type GetOfferingQueryKey = ReturnType<typeof getOfferingQueryKey>;

export function getOfferingQuery(
  graphqlClient: GraphqlClient,
  id: string
): UseSuspenseQueryOptions<
  Offering | null,
  DefaultError,
  Offering | null,
  GetOfferingQueryKey
> {
  const queryKey = getOfferingQueryKey(id);
  return {
    queryKey,
    queryFn: async () => {
      if (!id) {
        return null;
      }
      const { data, errors } = await graphqlClient.models.Offering.get(
        { id },
        { selectionSet: getOfferingSelectionSet }
      );

      if (errors?.length) {
        console.error(errors);
      }

      return (data as Offering) || null;
    }
  };
}
