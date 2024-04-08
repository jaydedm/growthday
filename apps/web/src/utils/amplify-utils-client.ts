'use client';

import { authStore } from '@/stores/auth-store';
import { encodeBase64 } from '@/utils/base64';
import { generateClient } from '@aws-amplify/api';
import type {
  GeneratedSubscription,
  GraphQLOptionsV6,
  GraphQLResponseV6,
} from '@aws-amplify/api-graphql';
import { AmplifyErrorParams } from '@aws-amplify/core/internals/utils';
import { useCallback, useMemo } from 'react';
import useSWR from 'swr';
import useSWRMutation from 'swr/mutation';
import useSWRSubscription from 'swr/subscription';
import useSWRInfinite from 'swr/infinite';

function useGraphqlClient(type: string, query: any) {
  if (query.toString().startsWith('query')) {
    throw new Error(`Expecting input.query to be a GraphQL ${type} string`);
  }
  const isSignedIn = authStore.useTracked.isSignedIn();
  const client = useMemo(
    () =>
      generateClient({
        authMode: isSignedIn ? 'userPool' : 'apiKey',
      }),
    [isSignedIn]
  );
  const key = `/amplify/${type}/${encodeBase64(query.toString())}`;
  return { client, key };
}

const getKey = (key: string) => (pageIndex: number, previousPageData: any) => {
  if (pageIndex === 0) {
    return `${key}?pageIndex=${pageIndex}`;
  }
  return `${key}?pageIndex=${pageIndex}&nextToken=${previousPageData.nextToken}`;
};

export function useGraphqlInfiniteQuery<
  Result extends
    | { items?: any[] | null; nextToken?: string | null }
    | undefined
    | null = any,
>(
  options: GraphQLOptionsV6,
  { initialData, dataKey }: { initialData?: any; dataKey?: string } = {}
) {
  const { client, key } = useGraphqlClient('query', options.query);

  const {
    data: queryData,
    size,
    error,
    setSize,
    isLoading,
    isValidating,
  } = useSWRInfinite<GraphQLResponseV6, AmplifyErrorParams[]>(
    getKey(key),
    async (queryKey: string) => {
      const searchParams = new URLSearchParams(queryKey.split('?')[1]);

      const pageIndex = searchParams.get('pageIndex');
      const nextToken = searchParams.get('nextToken');

      if (pageIndex === '0') {
        return initialData;
      }

      const result = await client.graphql({
        ...options,
        variables: { ...(options.variables ?? {}), nextToken } as any,
      });
      const errors = (result as any)?.errors;
      if (errors?.length) {
        throw errors;
      }
      const data = (result as any)?.data;
      if (data) {
        const objectKey = dataKey || Object.keys(data)[0];
        return data[objectKey];
      }
      return result;
    },
    {
      fallbackData: [initialData],
    }
  );

  const { data, hasMore, nextToken } = useMemo(() => {
    let data: NonNullable<NonNullable<Result>['items']> = [];
    let nextToken: string | null | undefined = null;
    queryData?.forEach((pageData) => {
      data = [
        ...data,
        ...((pageData as unknown as Result)?.items ?? []).filter(Boolean),
      ];
      nextToken = (pageData as unknown as Result)?.nextToken;
    });
    return { data, hasMore: !!nextToken, nextToken };
  }, [queryData]);

  const loadMore = useCallback(() => {
    void setSize((size) => size + 1);
  }, [setSize]);

  return {
    data,
    hasMore,
    isLoading,
    isValidating,
    queryData,
    loadMore,
    size,
    error,
    setSize,
    nextToken,
  };
}

export function useGraphqlQuery<
  FALLBACK_TYPES = unknown,
  TYPED_GQL_STRING extends string = string,
>(options: GraphQLOptionsV6<FALLBACK_TYPES, TYPED_GQL_STRING>) {
  const { client, key } = useGraphqlClient('query', options.query);

  return useSWR<
    GraphQLResponseV6<FALLBACK_TYPES, TYPED_GQL_STRING>,
    AmplifyErrorParams[]
  >(key, async () => {
    const result: GraphQLResponseV6<FALLBACK_TYPES, TYPED_GQL_STRING> =
      await client.graphql<FALLBACK_TYPES, TYPED_GQL_STRING>(options);
    const errors = (result as any)?.errors;
    if (errors?.length) {
      throw errors;
    }
    return result;
  });
}

export function useGraphqlMutation<
  FALLBACK_TYPES = unknown,
  TYPED_GQL_STRING extends string = string,
>(options: GraphQLOptionsV6<FALLBACK_TYPES, TYPED_GQL_STRING>) {
  const { client, key } = useGraphqlClient('mutation', options.query);
  return useSWRMutation<
    GraphQLResponseV6<FALLBACK_TYPES, TYPED_GQL_STRING>,
    AmplifyErrorParams[]
  >(
    key,
    async (
      key: string,
      {
        arg: variables,
      }: {
        arg: GraphQLOptionsV6<FALLBACK_TYPES, TYPED_GQL_STRING>['variables'];
      }
    ) => {
      const result: GraphQLResponseV6<FALLBACK_TYPES, TYPED_GQL_STRING> =
        await client.graphql<FALLBACK_TYPES, TYPED_GQL_STRING>({
          ...options,
          variables,
        });
      const errors = (result as any)?.errors;
      if (errors) {
        throw errors;
      }
      return result;
    }
  );
}

export function useGraphqlSubscription<
  FALLBACK_TYPES = unknown,
  TYPED_GQL_STRING extends string = string,
>(options: GraphQLOptionsV6<FALLBACK_TYPES, TYPED_GQL_STRING>) {
  const { client, key } = useGraphqlClient('subscription', options.query);
  return useSWRSubscription(key, (_, { next }) => {
    const sub = client
      .graphql(
        options as unknown as GraphQLOptionsV6<
          FALLBACK_TYPES,
          GeneratedSubscription<any, any>
        >
      )
      .subscribe((observer) => {
        next(observer.data);
      });
    return () => sub.unsubscribe();
  });
}
