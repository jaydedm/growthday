'use client';

import { useGraphqlClient } from '@/utils/amplify-utils-client';
import { createQueryKey } from '@/utils/create-query-key';
import { GraphQLResult } from '@aws-amplify/api';
import type {
  GeneratedMutation,
  GeneratedQuery,
} from '@aws-amplify/api-graphql';
import { deepmerge } from '@mui/utils';
import {
  InfiniteData,
  QueryClient,
  QueryKey,
  useInfiniteQuery,
  UseInfiniteQueryOptions,
  useMutation,
  UseMutationOptions,
  useQuery,
  UseQueryOptions,
} from '@tanstack/react-query';
import { Variables } from 'graphql-request';
import { GraphQLError } from 'graphql/error/GraphQLError';

function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60 * 1000,
        refetchOnWindowFocus: false,
        retry: false,
      },
    },
  });
}

let browserQueryClient: QueryClient | undefined = undefined;

export function getQueryClient() {
  if (typeof window === 'undefined') {
    return makeQueryClient();
  } else {
    if (!browserQueryClient) browserQueryClient = makeQueryClient();
    return browserQueryClient;
  }
}

export function useGraphqlQuery<
  TQueryFnData = any,
  TVariables extends Variables = {},
  TData = TQueryFnData,
>(
  query: GeneratedQuery<TVariables, TQueryFnData>,
  variables: TVariables = {} as TVariables,
  options: Omit<
    UseQueryOptions<TQueryFnData, GraphQLError[], TData>,
    'queryFn' | 'queryKey'
  > = {}
) {
  const queryKey = createQueryKey(query, variables);
  const graphqlClient = useGraphqlClient();
  return useQuery<TQueryFnData, GraphQLError[], TData>({
    queryKey,
    async queryFn() {
      const response = (await graphqlClient.graphql({
        query,
        variables,
      })) as GraphQLResult<TQueryFnData>;
      if (response.errors?.length) {
        throw response.errors;
      }
      return response.data;
    },
    ...options,
  });
}

export function useGraphqlMutation<
  TData = any,
  TVariables extends Variables = {},
  TContext = unknown,
>(
  query: GeneratedMutation<TVariables, TData>,
  initialVariables: Partial<TVariables> = {} as Partial<TVariables>,
  options: Omit<
    UseMutationOptions<TData, GraphQLError[], Partial<TVariables>, TContext>,
    'mutationFn'
  > = {}
) {
  const graphqlClient = useGraphqlClient();
  return useMutation<TData, GraphQLError[], Partial<TVariables>, TContext>({
    async mutationFn(variables) {
      const mergedVariables = deepmerge(initialVariables, variables, {
        clone: true,
      }) as TVariables;
      const response = (await graphqlClient.graphql({
        query,
        variables: mergedVariables,
      })) as GraphQLResult<TData>;
      if (response.errors?.length) {
        throw response.errors;
      }
      return response.data;
    },
    ...options,
    onMutate(variables) {
      const mergedVariables = deepmerge(initialVariables, variables, {
        clone: true,
      }) as TVariables;
      return options.onMutate?.(mergedVariables);
    },
    onError(error, variables, context) {
      const mergedVariables = deepmerge(initialVariables, variables, {
        clone: true,
      }) as TVariables;
      return options.onError?.(error, mergedVariables, context);
    },
    onSettled(data, error, variables, context) {
      const mergedVariables = deepmerge(initialVariables, variables, {
        clone: true,
      }) as TVariables;
      return options.onSettled?.(data, error, mergedVariables, context);
    },
    onSuccess(data, variables, context) {
      const mergedVariables = deepmerge(initialVariables, variables, {
        clone: true,
      }) as TVariables;
      return options.onSuccess?.(data, mergedVariables, context);
    },
  });
}

export function useGraphqlInfiniteQuery<
  TQueryFnData = any,
  TVariables extends Variables = {},
  TInfiniteData = InfiniteData<TQueryFnData>,
  TData = TInfiniteData,
>(
  dataKey: string,
  query: GeneratedQuery<TVariables, TQueryFnData>,
  variables: TVariables = {} as TVariables,
  options: Partial<
    Omit<
      UseInfiniteQueryOptions<
        TQueryFnData,
        GraphQLError[],
        TData,
        TQueryFnData,
        QueryKey,
        string | undefined
      >,
      'queryFn' | 'queryKey'
    >
  > = {},
  queryKeyOverride?: QueryKey
) {
  const queryKey = queryKeyOverride ? queryKeyOverride : createQueryKey(query, variables);
  const graphqlClient = useGraphqlClient();
  return useInfiniteQuery<
    TQueryFnData,
    GraphQLError[],
    TData,
    QueryKey,
    string | undefined
  >({
    queryKey,
    async queryFn({ pageParam }) {
      const response = (await graphqlClient.graphql({
        query,
        variables: { ...variables, nextToken: pageParam },
      })) as GraphQLResult<TQueryFnData>;
      if (response.errors?.length) {
        throw response.errors;
      }
      return response.data;
    },
    initialPageParam: undefined,
    getNextPageParam: (lastPage) => (lastPage as any)?.[dataKey]?.nextToken,
    ...options,
  });
}
