'use client';
import { AppProgressBar } from 'next-nprogress-bar';
import { useTheme } from '@mui/material';
import './app-loading-bar.scss';

/**
 * Loading bar shown while navigating between pages in the app
 */
export function AppLoadingBar() {
  const theme = useTheme();
  return (
    <AppProgressBar
      color={theme.palette.common.white}
      delay={200}
      shallowRouting
    />
  );
}
