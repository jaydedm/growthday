import { LayoutProps } from '@/types';
import Grid from '@mui/material/Unstable_Grid2';
import { MeetupsTabs } from './components/meetups-tabs';
import { Box } from '@mui/material';

export default function MeetupsFeedLayout({ children }: LayoutProps) {
  return (
    <Grid container gap={3} position={'relative'}>
      <Grid xs={12} lg={2.5} top={0}>
        {/*Rendering different versions of tabs for mobile vs desktop makes sure layout shift doesn't happen on server side*/}
        <Box display={{ xs: 'none', lg: 'block' }}>
          <MeetupsTabs />
        </Box>
        <Box justifyContent="center" display={{ xs: 'flex', lg: 'none' }}>
          <MeetupsTabs isMobile />
        </Box>
      </Grid>
      <Grid flex={1}>{children}</Grid>
    </Grid>
  );
}
