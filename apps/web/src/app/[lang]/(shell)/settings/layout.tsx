import { PageLayout } from '@/components/layouts/page-layout';
import { LayoutProps } from '@/types';
import { Box, Divider, Grid, Paper } from '@mui/material';
import Stack from '@mui/material/Stack';
import { SettingsMenu } from './components/settings-menu';

export default function SettingsLayout({ children }: LayoutProps) {
  return (
    <PageLayout>
      <Paper>
        <Stack
          spacing={0}
          direction={{ xs: 'column', lg: 'row' }}
          sx={{ minHeight: 'calc(100vh - 144px)' }}
        >
          {/*Desktop vertical settings menu*/}
          <Box
            width={{ xs: '100%', lg: 240 }}
            display={{ xs: 'none', lg: 'block' }}
            pt={2}
          >
            <SettingsMenu />
          </Box>
          <Divider
            orientation="vertical"
            flexItem
            sx={{ display: { xs: 'none', lg: 'block' } }}
          />
          <Box width={{ xs: '100%', lg: 'calc(100% - 240px)' }}>
            {/*Mobile horizontal settings menu*/}
            <Box display={{ xs: 'block', lg: 'none' }}>
              <SettingsMenu isMobile />
              <Divider />
            </Box>
            <Box sx={{ p: { xs: 2, md: 4 } }}>{children}</Box>
          </Box>
        </Stack>
      </Paper>
    </PageLayout>
  );
}
