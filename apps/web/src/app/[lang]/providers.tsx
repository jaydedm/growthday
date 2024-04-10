'use client';

import { useRenderCount } from '@/hooks/use-render-count';
import { I18nProvider } from '@/i18n';
import { I18nSetupData } from '@/i18n/types';
import { appStore } from '@/stores/app-store';
import { authStore } from '@/stores/auth-store';
import { InitializeDataDog } from '@/utils/initialize-datadog';
import { AuthUser } from '@aws-amplify/auth';
import CssBaseline from '@mui/material/CssBaseline';
import { getInitColorSchemeScript } from '@mui/material/styles';
import { ReactNode } from 'react';
import { AppRouterCacheProvider } from '@mui/material-nextjs/v14-appRouter';
import { theme } from '@/utils/theme';
import { Amplify } from 'aws-amplify';
import config from '@/amplifyconfiguration.json';
import AppSnackbar from '@/components/app-snackbar';
import { InitializeRudderstack } from '@/utils/initialize-rudderstack';
import { Experimental_CssVarsProvider as CssVarsProvider } from '@mui/material/styles';
import { SWRConfig } from 'swr';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { getQueryClient } from '@/utils/get-query-client';

Amplify.configure(config, { ssr: true });

type ProvidersProps = {
  children: ReactNode;
  colorMode: 'light' | 'dark';
  i18nSetupData: I18nSetupData;
  user: AuthUser | null;
};

/*
  This component is designed to ensure optimal performance by rendering only once.
  It's crucial for maintaining the server state synced to the client before even the first render.
  If there's a need to perform operations that might cause re-renders, those should be encapsulated
  within a separate component or handled in a way that doesn't affect this component's rendering.
*/
export function Providers({
  children,
  colorMode,
  i18nSetupData,
  user,
}: ProvidersProps) {
  const renderCount = useRenderCount();
  const queryClient = getQueryClient();
  
  appStore.set.colorModeState(colorMode);
  authStore.set.userState(user);
  authStore.set.setupClientHubListener();

  if (renderCount() > 1 && process.env.NODE_ENV !== 'production') {
    console.warn(
      `Rendered Count: ${renderCount()}. This component is designed to ensure optimal performance by rendering only once.`
    );
  }

  return (
    <>
      {getInitColorSchemeScript({ defaultMode: colorMode })}
      <InitializeDataDog />
      <InitializeRudderstack />
      <I18nProvider {...i18nSetupData}>
        <SWRConfig
          value={{
            revalidateOnMount: false,
            revalidateOnFocus: false,
            revalidateIfStale: false,
            revalidateOnReconnect: false,
          }}
        >
          <AppRouterCacheProvider>
            <QueryClientProvider client={queryClient}>
              <CssVarsProvider defaultMode={colorMode} theme={theme}>
                <CssBaseline />
                {children}
                <AppSnackbar />
              </CssVarsProvider>
            </QueryClientProvider>
          </AppRouterCacheProvider>
        </SWRConfig>
      </I18nProvider>
    </>
  );
}
