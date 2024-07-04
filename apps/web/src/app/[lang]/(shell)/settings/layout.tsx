import { LayoutProps } from '@/types';
import { PageLayout } from '@/components/layouts/page-layout';
import { Box, Divider, Grid } from '@mui/material';
import SettingsMenu from '@/app/[lang]/(shell)/settings/components/settings-menu';

export default function SettingsLayout({ children }: LayoutProps) {
  return (
    <PageLayout>
      <Grid container sx={{ bgcolor: 'background.paper', borderRadius: 1 }}>
        {/*Desktop vertical settings menu*/}
        <Grid
          item
          xs="auto"
          sx={{
            // Hidden is deprecated
            display: { xs: 'none', md: 'block' },
          }}
        >
          <SettingsMenu />
        </Grid>
        <Divider
          orientation="vertical"
          flexItem
          sx={{
            display: { xs: 'none', md: 'block' },
          }}
        />
        <Grid item xs>
          <Box sx={{ p: { xs: 4 } }}>
            {/*Mobile horizontal settings menu*/}
            <Box
              sx={{
                display: { md: 'none', xs: 'block' },
                mb: 3,
              }}
            >
              <SettingsMenu isMobile />
              <Divider />
            </Box>
            {children}
          </Box>
        </Grid>
      </Grid>
    </PageLayout>
  );
}
