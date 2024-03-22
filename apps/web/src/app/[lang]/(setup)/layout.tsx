import { LogoutButton } from './components/logout-button';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import { ReactNode } from 'react';
import { GrowthDayLogoWithText } from '@/assets/logos/growthday-logo-with-text';

export default async function SetupLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <Box
      bgcolor={{ xs: 'background.paper', sm: 'background.default' }}
      px={{ xs: 1, sm: 2, md: 4 }}
      py={4}
      height="100vh"
      overflow="auto"
      position="relative"
    >
      <Box
        position="absolute"
        top={{ xs: 8, sm: 16 }}
        right={{ xs: 8, sm: 16 }}
        zIndex={1}
      >
        <LogoutButton />
      </Box>
      <Stack
        margin="auto"
        width={640}
        maxWidth="100%"
        spacing={3}
        direction="column"
      >
        <Box textAlign="center">
          <GrowthDayLogoWithText />
        </Box>
        {children}
      </Stack>
    </Box>
  );
}
