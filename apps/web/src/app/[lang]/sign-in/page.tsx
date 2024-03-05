import Grid from '@mui/material/Grid';
import SignInCarousel from '@/app/components/sign-in-carousel';
import SignInCard from '@/app/components/sign-in-card';

export default async function SignIn() {
  return (
    <main>
      <Grid container>
        <Grid
          item
          xs={12}
          md={5}
          sx={{ height: { xs: '75vh', md: '100vh' }, order: { xs: 2, md: 1 } }}
        >
          <SignInCard />
        </Grid>
        <Grid item xs={12} md={7} sx={{ order: { xs: 1, md: 2 } }}>
          <SignInCarousel />
        </Grid>
      </Grid>
    </main>
  );
}
