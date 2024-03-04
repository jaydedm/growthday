import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

export default async function Home({ params: { lang }}: { params: { lang: string }}) {
  return (
    <main>
      <Box>
        <Typography data-testid="home-title" variant="h5" component="h1">Home</Typography>
      </Box>
    </main>
  );
}
