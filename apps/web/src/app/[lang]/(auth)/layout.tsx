import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import AuthCarousel from '@/app/components/auth-carousel';

export default async function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <Grid container>
        <Grid
          item
          xs={12}
          md={5}
          sx={{ height: { xs: '75vh', md: '100vh' }, order: { xs: 2, md: 1 } }}
        >
          <Box
            sx={{
              display: 'flex',
              p: 2,
              pb: 0,
              height: { xs: '75vh', md: '100vh' },
              flexDirection: 'column',
              justifyContent: {
                xs: 'flex-start',
              },
              alignItems: 'center',
            }}
          >
            {children}
          </Box>
        </Grid>
        <Grid item xs={12} md={7} sx={{ order: { xs: 1, md: 2 } }}>
          <Box
            sx={{
              display: {
                xs: 'none',
                sm: 'flex',
              },
              height: {
                xs: '400px',
                md: '100vh',
              },
              position: 'relative',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            <AuthCarousel />
          </Box>
        </Grid>
      </Grid>
    </>
  );
}
