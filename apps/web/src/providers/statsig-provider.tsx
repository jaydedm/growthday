'use client';

import React, { useEffect } from 'react';
import {
  StatsigProvider as StatsignSDKProvider,
  useClientAsyncInit
} from '@statsig/react-bindings';
import { runStatsigAutoCapture } from '@statsig/web-analytics';
import { authStore } from '@/stores/auth-store';

export default function StatsigProvider({
  children
}: {
  children: React.ReactNode;
}) {
  const userId = authStore.useTracked.userId();

  const getTier = () => {
    const env = process.env.NEXT_PUBLIC_APP_ENV;
    if (env === 'prod') {
      return 'production';
    } else {
      return 'dev';
    }
  };

  const { client } = useClientAsyncInit(
    process.env.NEXT_PUBLIC_STATSIG_CLIENT_KEY!,
    {
      userID: userId || '',
      custom: {
        isLoggedIn: userId !== undefined,
        platform: 'web'
      }
    },
    {
      environment: {
        tier: getTier()
      }
    }
  );

  useEffect(() => {
    runStatsigAutoCapture(client);
  }, [client]);

  return <StatsignSDKProvider client={client}>{children}</StatsignSDKProvider>;
}
