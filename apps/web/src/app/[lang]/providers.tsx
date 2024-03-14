'use client';

import CssBaseline from '@mui/material/CssBaseline';
import { ReactNode } from 'react';
import { AppRouterCacheProvider } from '@mui/material-nextjs/v14-appRouter';
import { ThemeProvider } from '@mui/material/styles';
import { theme } from '@/utils/theme';
import { Amplify } from 'aws-amplify';
import config from '@/amplifyconfiguration.json';
import AppSnackbar from '@/components/app-snackbar';

Amplify.configure(config);

export function Providers({ children }: { children: ReactNode }) {
  return (
    <AppRouterCacheProvider>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {children}
        <AppSnackbar />
      </ThemeProvider>
    </AppRouterCacheProvider>
  );
}
