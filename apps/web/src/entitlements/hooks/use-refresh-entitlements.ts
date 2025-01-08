import { getSubscriberInfoQueryKey } from '@/entitlements/api/query-options';
import { RevenueCatSubscriber } from '@/entitlements/types';
import { checkForEntitlements } from '@/entitlements/utils';
import useStableCallback from '@/hooks/use-stable-callback';
import { useAuthStore } from '@/stores/auth-store-provider';
import { useQueryClient } from '@tanstack/react-query';
import keys from 'lodash-es/keys';
import { entitlementsStore } from '../store/entitlement-store';
import { useRef } from 'react';

const MAX_RETRY_COUNT = 10;
const RETRY_INTERVAL = 3000;

export function useRefreshEntitlements() {
  const queryClient = useQueryClient();
  const retryCountRef = useRef(0);
  const authStore = useAuthStore();
  const userId = authStore.useTracked.userId() ?? '';
  const queryKey = getSubscriberInfoQueryKey(userId);

  const checkEntitlements = (requiredEntitlements: string[]) => {
    const isFetching = queryClient.isFetching({ queryKey });

    if (isFetching) {
      setTimeout(() => checkEntitlements(requiredEntitlements), RETRY_INTERVAL);
      return;
    }

    const subscriberInfo =
      queryClient.getQueryData<RevenueCatSubscriber>(queryKey);

    const userEntitlements = keys(subscriberInfo?.entitlements) ?? [];

    const { missingEntitlements } = checkForEntitlements(
      userEntitlements,
      requiredEntitlements
    );

    const hasAllEntitlements = missingEntitlements.length === 0;
    const reachedMaxRetries = retryCountRef.current >= MAX_RETRY_COUNT;

    if (hasAllEntitlements || reachedMaxRetries) {
      entitlementsStore.set.isRefreshingEntitlements(false);
      return;
    }

    queryClient.refetchQueries({ queryKey });
    retryCountRef.current += 1;
    setTimeout(() => checkEntitlements(requiredEntitlements), RETRY_INTERVAL);
  };

  const fetchEntitlementsIfMissing = (requiredEntitlements: string[]) => {
    entitlementsStore.set.isRefreshingEntitlements(true);
    retryCountRef.current = 0;
    checkEntitlements(requiredEntitlements);
  };

  return useStableCallback(fetchEntitlementsIfMissing);
}
