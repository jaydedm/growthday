'use client';

import { Trans } from '@lingui/macro';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

export default function NotificationPreferencesPage() {
  return (
    <Box>
      <Typography
        data-testid="notification-preferences-title"
        variant="h5"
        component="h1"
      >
        <Trans id="settings.notification-preferences-title">
          Notification Preferences
        </Trans>
      </Typography>
    </Box>
  );
}
