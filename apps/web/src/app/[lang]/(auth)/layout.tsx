import { LayoutProps } from '@/types';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Unstable_Grid2';
import Stack from '@mui/material/Stack';
import { GrowthDayLogo } from '@/assets/logos/growthday';
import { AuthFooter } from './components/auth-footer';
import { AuthCarousel } from './components/auth-carousel';
import './auth-layout.scss';

export default async function AuthLayout({ children }: LayoutProps) {
  return (
    <>
      <Grid container height="100vh" overflow="auto">
        <Grid
          p={{ xs: 2, md: 4 }}
          flexDirection="column"
          justifyContent="space-between"
          display="flex"
          xs={12}
          md={6}
          lg={4}
        >
          <Stack
            spacing={{ xs: 1.5, sm: 2, md: 3 }}
            margin="auto"
            width={372}
            maxWidth="100%"
            direction="column"
          >
            <GrowthDayLogo />
            {children}
          </Stack>
          <Box py={{ xs: 1, sm: 2 }} />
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
