import 'server-only';
import { graphqlServerClient } from '@/utils/amplify-utils-server';
import { createQueryKey } from '@/utils/create-query-key';
import { GraphQLResult } from '@aws-amplify/api';
import { GeneratedQuery } from '@aws-amplify/api-graphql';

import {
  FetchInfiniteQueryOptions,
  FetchQueryOptions,
  InfiniteData,
  QueryClient,
  QueryKey,
} from '@tanstack/react-query';
import { GraphQLError } from 'graphql/error/GraphQLError';
import { cache } from 'react';

export const getServerQueryClient = cache(
  () =>
    new QueryClient({
      defaultOptions: {
        queries: {
          staleTime: 60 * 1000,
          refetchOnWindowFocus: false,
          retry: false,
        },
      },
    })
);

function createQueryOptions<
  TQueryFnData = any,
  TVariables extends Record<string, any> = {},
>(
  query: GeneratedQuery<TVariables, TQueryFnData>,
  variables: TVariables = {} as TVariables,
  options: Omit<
    FetchQueryOptions<TQueryFnData, GraphQLError[]>,
    'queryFn' | 'queryKey'
  > = {}
): FetchQueryOptions<TQueryFnData, GraphQLError[]> {
  const queryKey = createQueryKey(query, variables);
  return {
    queryKey,
    async queryFn() {
      const response = (await graphqlServerClient().graphql({
        query,
        variables,
      })) as GraphQLResult<TQueryFnData>;
      if (response.errors?.length) {
        throw response.errors;
      }
      return response.data;
    },
    ...options,
  };
}

export async function fetchGraphqlQuery<
  TQueryFnData = any,
  TVariables extends Record<string, any> = {},
>(
  query: GeneratedQuery<TVariables, TQueryFnData>,
  variables: TVariables = {} as TVariables,
  options: Omit<
    FetchQueryOptions<TQueryFnData, GraphQLError[]>,
    'queryFn' | 'queryKey'
  > = {}
) {
  return getServerQueryClient().fetchQuery<TQueryFnData, GraphQLError[]>(
    createQueryOptions(query, variables, options)
  );
}

export async function prefetchGraphqlQuery<
  TQueryFnData = any,
  TVariables extends Record<string, any> = {},
>(
  query: GeneratedQuery<TVariables, TQueryFnData>,
  variables: TVariables = {} as TVariables,
  options: Omit<
    FetchQueryOptions<TQueryFnData, GraphQLError[]>,
    'queryFn' | 'queryKey'
  > = {}
) {
  await getServerQueryClient().prefetchQuery<TQueryFnData, GraphQLError[]>(
    createQueryOptions(query, variables, options)
  );
}

function createInfiniteQueryOptions<
  TQueryFnData = any,
  TVariables extends Record<string, any> = {},
  TData = InfiniteData<TQueryFnData>,
>(
  dataKey: string,
  query: GeneratedQuery<TVariables, TQueryFnData>,
  variables: TVariables = {} as TVariables,
  options: Partial<
    Omit<
      FetchInfiniteQueryOptions<
        TQueryFnData,
        GraphQLError[],
        TData,
        QueryKey,
        string | undefined
      >,
      'queryFn' | 'queryKey'
    >
  > = {}
): FetchInfiniteQueryOptions<
  TQueryFnData,
  GraphQLError[],
  TData,
  QueryKey,
  string | undefined
> {
  const queryKey = createQueryKey(query, variables);
  return {
    queryKey,
    async queryFn({ pageParam }) {
      const response = (await graphqlServerClient().graphql({
        query,
        variables: { ...variables, nextToken: pageParam },
      })) as GraphQLResult<TQueryFnData>;
      if (response.errors?.length) {
        throw response.errors;
      }
      return response.data;
    },
    initialPageParam: undefined,
    getNextPageParam: (lastPage: any) => lastPage?.[dataKey]?.nextToken,
    ...options,
  };
}

export async function fetchGraphqlInfiniteQuery<
  TQueryFnData = any,
  TVariables extends Record<string, any> = {},
  TData = InfiniteData<TQueryFnData>,
>(
  dataKey: string,
  query: GeneratedQuery<TVariables, TQueryFnData>,
  variables: TVariables = {} as TVariables,
  options: Partial<
    Omit<
      FetchInfiniteQueryOptions<
        TQueryFnData,
        GraphQLError[],
        TData,
        QueryKey,
        string | undefined
      >,
      'queryFn' | 'queryKey'
    >
  > = {}
) {
  return getServerQueryClient().fetchInfiniteQuery<
    TQueryFnData,
    GraphQLError[],
    TData,
    QueryKey,
    string | undefined
  >(
    createInfiniteQueryOptions<TQueryFnData, TVariables, TData>(
      dataKey,
      query,
      variables,
      options
    )
  );
}

export async function prefetchGraphqlInfiniteQuery<
  TQueryFnData = any,
  TVariables extends Record<string, any> = {},
  TData = InfiniteData<TQueryFnData>,
>(
  dataKey: string,
  query: GeneratedQuery<TVariables, TQueryFnData>,
  variables: TVariables = {} as TVariables,
  options: Partial<
    Omit<
      FetchInfiniteQueryOptions<
        TQueryFnData,
        GraphQLError[],
        TData,
        QueryKey,
        string | undefined
      >,
      'queryFn' | 'queryKey'
    >
  > = {}
) {
  await getServerQueryClient().prefetchInfiniteQuery<
    TQueryFnData,
    GraphQLError[],
    TData,
    QueryKey,
    string | undefined
  >(
    createInfiniteQueryOptions<TQueryFnData, TVariables, TData>(
      dataKey,
      query,
      variables,
      options
    )
  );
}
