import { LayoutProps } from '@/types';
import Box from '@mui/material/Box';
import { AppHeader } from './components/app-header';
import { LeftNav } from './components/left-nav';
import dynamic from 'next/dynamic';

const DifferentTimezoneDetectDialog = dynamic(
  () =>
    import(
      '@/app/[lang]/(shell)/components/different-timezone-detect-dialog'
    ).then((module) => module.DifferentTimezoneDetectDialog),
  { ssr: false }
);

export default async function ShellLayout({ children }: LayoutProps) {
  return (
    <Box display={'flex'} flexDirection={'column'} minHeight={'100%'}>
      <AppHeader />
      <LeftNav />
      <DifferentTimezoneDetectDialog />
      <Box
        component={'main'}
        sx={{ ml: { xs: '0px', sm: '200px' } }}
        flexGrow={1}
        position={'relative'}
      >
        {children}
      </Box>
    </Box>
  );
}
