import Box from '@mui/material/Box';
import Grid from '@mui/material/Unstable_Grid2';
import Stack from '@mui/material/Stack';
import { ReactNode } from 'react';
import { GrowthDayLogoWithText } from '@/assets/logos/growthday-logo-with-text';
import { AuthFooter } from './components/auth-footer';
import { AuthCarousel } from './components/auth-carousel';

export default async function AuthLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <>
      <Grid container height="100vh" overflow="auto">
        <Grid
          p={4}
          flexDirection="column"
          justifyContent="space-between"
          display="flex"
          xs={12}
          md={6}
          lg={4}
        >
          <Stack
            spacing={4}
            margin="auto"
            width={372}
            maxWidth="100%"
            direction="column"
          >
            <GrowthDayLogoWithText />
            {children}
          </Stack>
          <Box py={2} />
          <AuthFooter />
        </Grid>
        <Grid
          display={{ xs: 'none', md: 'flex' }}
          xs={12}
          md={6}
          lg={8}
          height="100%"
          position="sticky"
          top={0}
        >
          <AuthCarousel />
        </Grid>
      </Grid>
    </>
  );
}
