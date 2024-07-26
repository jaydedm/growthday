'use client';
import { AppProgressBar } from 'next-nprogress-bar';
import { useTheme } from '@mui/material';
import { alpha } from '@mui/material/styles';

/**
 * Loading bar shown while navigating between pages in the app
 */
export function AppLoadingBar() {
  const theme = useTheme();
  return (
    <AppProgressBar
      color={alpha(theme.palette.common.white, 0.4)}
      delay={200}
    />
  );
}
