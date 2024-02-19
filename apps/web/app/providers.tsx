'use client';

import { Authenticator } from '@aws-amplify/ui-react';
import { AppRouterCacheProvider } from '@mui/material-nextjs/v14-appRouter';
import {
  Experimental_CssVarsProvider as CssVarsProvider,
} from '@mui/material/styles';
import React from 'react';
import theme from './theme';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <Authenticator.Provider>
      <AppRouterCacheProvider>
        <CssVarsProvider theme={theme}>
          {children}
        </CssVarsProvider>
      </AppRouterCacheProvider>
    </Authenticator.Provider>
  );
}
