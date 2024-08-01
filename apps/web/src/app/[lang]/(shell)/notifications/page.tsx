'use client';
import { Trans } from '@lingui/macro';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { PageLayout } from '@/components/layouts/page-layout';

export default function NotificationsPage() {
  return (
    <PageLayout>
      <Box>
        <Typography
          data-testid="notifications-title"
          variant="h5"
          component="h1"
        >
          <Trans id="notifications.title">Notifications</Trans>
        </Typography>
      </Box>
    </PageLayout>
  );
}
