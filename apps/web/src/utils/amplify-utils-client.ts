'use client';

import { authStore } from '@/stores/auth-store';
import { generateClient } from '@aws-amplify/api';
import {
  GeneratedSubscription,
  GraphQLOptionsV6,
  GraphQLResponseV6,
} from '@aws-amplify/api-graphql';
import { AmplifyErrorParams } from '@aws-amplify/core/internals/utils';
import { useMemo } from 'react';
import useSWR from 'swr';
import useSWRMutation from 'swr/mutation';
import useSWRSubscription from 'swr/subscription';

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
  const key = `/amplify/${type}/${query.toString()}`;
  return { client, key };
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
