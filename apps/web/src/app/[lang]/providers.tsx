'use client';

import { useAnalyticsPageView } from '@/hooks/use-analytics-page-view';
import CssBaseline from '@mui/material/CssBaseline';
import { ReactNode, useEffect } from 'react';
import { AppRouterCacheProvider } from '@mui/material-nextjs/v14-appRouter';
import { ThemeProvider } from '@mui/material/styles';
import { themeMap } from '@/utils/theme';
import { Amplify } from 'aws-amplify';
import config from '@/amplifyconfiguration.json';
import AppSnackbar from '@/components/app-snackbar';
import { initializeRudderStack } from '@/utils/initialize-rudderstack';

Amplify.configure(config, { ssr: true });

export function Providers({
  children,
  rudderStackProps,
}: {
  children: ReactNode;
  rudderStackProps: {
    writeKey?: string;
    dataPlaneURL?: string;
  };
}) {
  useAnalyticsPageView();

  useEffect(() => {
    void initializeRudderStack(rudderStackProps);
  }, [rudderStackProps]);

  return (
    <AppRouterCacheProvider>
      <ThemeProvider theme={themeMap.light}>
        <CssBaseline />
        {children}
        <AppSnackbar />
      </ThemeProvider>
    </AppRouterCacheProvider>
  );
}
