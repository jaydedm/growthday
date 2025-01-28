import { LayoutProps } from '@/types';
import Box from '@mui/material/Box';
import { Metadata } from 'next';
import { AppHeader } from './components/app-header';
import { LeftNav } from './components/left-nav';
import dynamic from 'next/dynamic';

export const metadata: Metadata = {
  itunes: { appId: '1543291315' }
};

const DifferentTimezoneDetectDialog = dynamic(
  () =>
    import(
      '@/app/[lang]/(shell)/components/different-timezone-detect-dialog'
    ).then((module) => module.DifferentTimezoneDetectDialog),
  { ssr: false }
);

const OnboardingProvider = dynamic(
  () =>
    import('@/components/onboarding/onboarding-provider').then(
      (mod) => mod.OnboardingProvider
    ),
  { ssr: false }
);

const AppDevTools = dynamic(
  () =>
    import('@/components/dev-tools/app-dev-tools').then(
      (mod) => mod.AppDevTools
    ),
  { ssr: false }
);

export default async function ShellLayout({ children }: LayoutProps) {
  return (
    <Box display={'flex'} flexDirection={'column'} minHeight={'100%'}>
      <AppHeader />
      <LeftNav />
      <DifferentTimezoneDetectDialog />
      <OnboardingProvider />
      <Box
        component={'main'}
        sx={{ ml: { xs: '0px', sm: '70px', md: '200px' } }}
        flexGrow={1}
        position={'relative'}
      >
        {children}
        <AppDevTools />
      </Box>
    </Box>
  );
}
