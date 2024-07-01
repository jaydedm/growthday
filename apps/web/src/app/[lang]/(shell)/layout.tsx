import { LayoutProps } from '@/types';
import Box from '@mui/material/Box';
import { AppHeader } from './components/app-header';
import { LeftNav } from './components/left-nav';

export default async function ShellLayout({ children }: LayoutProps) {
  return (
    <>
      <AppHeader />
      <LeftNav />
      <Box component={'main'} sx={{ pl: { xs: '0px', sm: '200px' } }}>
        {children}
      </Box>
    </>
  );
}
