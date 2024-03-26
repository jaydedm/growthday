'use client';

import { Trans } from '@lingui/macro';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

export default function SettingsPage() {
  return (
    <Box>
      <Typography data-testid="settings-title" variant="h5" component="h1">
        <Trans id="settings.title">Settings</Trans>
      </Typography>
    </Box>
  );
}
