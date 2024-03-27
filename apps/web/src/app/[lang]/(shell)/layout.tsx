import { ReactNode } from 'react';
import Box from '@mui/material/Box';
import { AppHeader } from './components/app-header';
import { LeftNav } from './components/left-nav';

export default async function ShellLayout({ children }: { children: ReactNode}) {
  return (
    <>
      <AppHeader />
      <LeftNav />
      <Box sx={{ pl: { xs: '0px', sm: '200px' }}}>
        {children}
      </Box>
    </>
  );
}
