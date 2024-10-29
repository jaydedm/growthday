import { LayoutProps } from '@/types';
import Grid from '@mui/material/Unstable_Grid2';
import { MeetupsTabs } from './components/meetups-tabs';
import { Box, Card, CardContent } from '@mui/material';

export default function MeetupsFeedLayout({ children }: LayoutProps) {
  return (
    <Grid container gap={3} position={'relative'}>
      <Grid xs={12} lg={2.5} top={0}>
        <Box>
          <MeetupsTabs />
        </Box>
      </Grid>
      <Grid flex={1}>{children}</Grid>
    </Grid>
  );
}
