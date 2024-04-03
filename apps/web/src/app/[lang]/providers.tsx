'use client';

import { useAnalyticsPageView } from '@/hooks/use-analytics-page-view';
import { I18nProvider } from '@/i18n';
import { I18nSetupData } from '@/i18n/types';
import InitializeDataDog from '@/utils/initialize-datadog';
import CssBaseline from '@mui/material/CssBaseline';
import { getInitColorSchemeScript } from '@mui/material/styles';
import { ReactNode, useEffect } from 'react';
import { AppRouterCacheProvider } from '@mui/material-nextjs/v14-appRouter';
import { theme } from '@/utils/theme';
import { Amplify } from 'aws-amplify';
import config from '@/amplifyconfiguration.json';
import AppSnackbar from '@/components/app-snackbar';
import { initializeRudderStack } from '@/utils/initialize-rudderstack';
import { fetchAuthSession, getCurrentUser } from 'aws-amplify/auth';
import { useAuthStore } from '@/stores/use-auth-store';
import { Experimental_CssVarsProvider as CssVarsProvider } from '@mui/material/styles';

Amplify.configure(config, { ssr: true });

type ProvidersProps = {
  children: ReactNode;
  colorMode: 'light' | 'dark';
  i18nSetupData: I18nSetupData;
  rudderStackProps: {
    writeKey?: string;
    dataPlaneURL?: string;
  };
};

export function Providers({
  children,
  colorMode,
  i18nSetupData,
  rudderStackProps,
}: ProvidersProps) {
  const { signIn } = useAuthStore();
  useAnalyticsPageView();

  useEffect(() => {
    void initializeRudderStack(rudderStackProps);
  }, [rudderStackProps]);

  useEffect(() => {
    const initialize = async () => {
      const authSession = await fetchAuthSession();
      if (authSession.tokens) {
        const user = await getCurrentUser();
        signIn(user);
      }
    };
    initialize().catch((e) => console.log(e));
  }, []);

  return (
    <>
      {getInitColorSchemeScript({ defaultMode: colorMode })}
      <InitializeDataDog />
      <I18nProvider {...i18nSetupData}>
        <AppRouterCacheProvider>
          <CssVarsProvider defaultMode={colorMode} theme={theme}>
            <CssBaseline />
            {children}
            <AppSnackbar />
          </CssVarsProvider>
        </AppRouterCacheProvider>
      </I18nProvider>
    </>
  );
}
