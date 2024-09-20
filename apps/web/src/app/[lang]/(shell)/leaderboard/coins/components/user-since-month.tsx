'use client';

import { getUserProfileQuery } from '@/api/user-profile/get';
import { useGraphqlClient } from '@/libs/amplify/client';
import { authStore } from '@/stores/auth-store';
import { useSuspenseQuery } from '@tanstack/react-query';
import dayjs from 'dayjs';

export function UserSinceMonth() {
  const owner = authStore.useTracked.userId() ?? '';
  const graphqlClient = useGraphqlClient();
  const { data: userProfile } = useSuspenseQuery(
    getUserProfileQuery(graphqlClient, owner)
  );
  return dayjs(userProfile?.createdAt).format('MMM YYYY');
}
