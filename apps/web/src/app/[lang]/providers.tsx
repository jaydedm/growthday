'use client';

import { getAuthTokenServer } from '@/actions/get-auth-token-server';
import { PlayerProvider } from '@/components/player/components/player-provider';
import { useRenderCount } from '@/hooks/use-render-count';
import { I18nProvider } from '@/i18n';
import { I18nSetupData } from '@/i18n/types';
import { appStore } from '@/stores/app-store';
import { authStore } from '@/stores/auth-store';
import { User } from '@/types';
import { InitializeDataDog } from '@/utils/initialize-datadog';
import { InitializeDayjs } from '@/utils/initialize-dayjs';
import CssBaseline from '@mui/material/CssBaseline';
import { getInitColorSchemeScript } from '@mui/material/styles';
import { ReactNode } from 'react';
import { AppRouterCacheProvider } from '@mui/material-nextjs/v14-appRouter';
import { theme } from '@/utils/theme';
import { Amplify } from 'aws-amplify';
import outputs from '@/__generated__/amplify_outputs.json';
import AppSnackbar from '@/components/app-snackbar';
import { InitializeRudderstack } from '@/utils/initialize-rudderstack';
import { Experimental_CssVarsProvider as CssVarsProvider } from '@mui/material/styles';
import { QueryClientProvider } from '@tanstack/react-query';
import { getQueryClient } from '@/utils/react-query-client';
import { WebVitals } from '@/components/web-vitals';
import '@/utils/initialize-dayjs';

Amplify.configure(outputs, {
  ssr: true,
  API: {
    GraphQL: {
      headers: async () => {
        const token = await getAuthTokenServer();
        if (token) {
          return {
            Authorization: `Bearer ${token}`,
          };
        }
        return {};
      },
    },
  },
});

type ProvidersProps = {
  children: ReactNode;
  colorMode: 'light' | 'dark';
  i18nSetupData: I18nSetupData;
  user: User | null;
  lang: string;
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
  lang,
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
      <InitializeDayjs lang={lang} />
      <I18nProvider {...i18nSetupData}>
        <AppRouterCacheProvider>
          <QueryClientProvider client={queryClient}>
            <CssVarsProvider defaultMode={colorMode} theme={theme}>
              <CssBaseline />
              <WebVitals />
              {children}
              <PlayerProvider />
              <AppSnackbar />
            </CssVarsProvider>
          </QueryClientProvider>
        </AppRouterCacheProvider>
      </I18nProvider>
    </>
  );
}
