import { LayoutProps } from '@/types';
import { getServerColorMode } from '@/utils/get-server-color-mode';
import Box from '@mui/material/Box';
import { AppHeader } from './components/app-header';
import { LeftNav } from './components/left-nav';

export default async function ShellLayout({ children }: LayoutProps) {
  const colorMode = getServerColorMode();
  return (
    <>
      <AppHeader colorMode={colorMode} />
      <LeftNav />
      <Box sx={{ pl: { xs: '0px', sm: '200px' } }}>{children}</Box>
    </>
  );
}
