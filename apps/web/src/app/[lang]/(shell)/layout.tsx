import { ReactNode } from 'react';
import Box from '@mui/material/Box';
import { TopNav } from './components/top-nav';
import { LeftNav } from './components/left-nav';

export default async function ShellLayout({ children }: { children: ReactNode}) {
  return (
    <>
      <TopNav />
      <LeftNav />
      <Box sx={{ pl: { xs: '0px', sm: '200px' }}}>
        {children}
      </Box>
    </>
  );
}
