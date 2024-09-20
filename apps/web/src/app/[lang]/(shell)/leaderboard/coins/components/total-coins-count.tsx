'use client';

import { getUserProfileQuery } from '@/api/user-profile/get';
import { useGraphqlClient } from '@/libs/amplify/client';
import { authStore } from '@/stores/auth-store';
import { useSuspenseQuery } from '@tanstack/react-query';

export function TotalCoinsCount() {
  const owner = authStore.useTracked.userId() ?? '';
  const graphqlClient = useGraphqlClient();
  const { data: userProfile } = useSuspenseQuery(
    getUserProfileQuery(graphqlClient, owner)
  );
  // TODO: Total coins for the user
  // return userProfile?.totalCoinsCount ?? 0;
  return 0;
}
