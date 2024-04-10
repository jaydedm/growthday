import type {
  GeneratedQuery,
  GeneratedSubscription,
} from '@aws-amplify/api-graphql';
import { QueryKey } from '@tanstack/react-query';
import { Variables } from 'graphql-request';

export function createQueryKey<
  TQueryFnData = any,
  TVariables extends Variables = {},
  TQueryKey extends QueryKey = QueryKey,
>(
  query:
    | GeneratedQuery<TVariables, TQueryFnData>
    | GeneratedSubscription<TVariables, TQueryFnData>,
  variables: TVariables = {} as TVariables
) {
  const { nextToken, ...rest } = variables || {};

  const operationName = query
    .toString()
    .match(/\b(query|mutation|subscription)\s+(\w+)/)?.[2];

  return [operationName, rest] as unknown as TQueryKey;
}
