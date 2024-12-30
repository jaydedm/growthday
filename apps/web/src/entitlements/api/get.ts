import {
  getEntitlementsQuery,
  getOfferingQuery
} from '@/entitlements/api/query-options';
import { useGraphqlClient } from '@/libs/amplify/client';
import { useAuthStore } from '@/stores/auth-store-provider';
import { useSuspenseQuery, useQuery } from '@tanstack/react-query';

export function useGetEntitlements() {
  const authStore = useAuthStore();
  const graphqlClient = useGraphqlClient();
  const userId = authStore.useTracked.userId() ?? '';
  return useQuery(getEntitlementsQuery(graphqlClient, userId));
}

export function useStreamGetEntitlements() {
  const authStore = useAuthStore();
  const graphqlClient = useGraphqlClient();
  const userId = authStore.useTracked.userId() ?? '';
  return useSuspenseQuery(getEntitlementsQuery(graphqlClient, userId));
}

export function useGetOffering(id: string) {
  const graphqlClient = useGraphqlClient();
  return useQuery(getOfferingQuery(graphqlClient, id));
}

export function useStreamGetOffering(id: string) {
  const graphqlClient = useGraphqlClient();
  return useSuspenseQuery(getOfferingQuery(graphqlClient, id));
}
