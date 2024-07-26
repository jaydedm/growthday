'use client';

import { Trans } from '@lingui/macro';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

export default function TeamsPage() {
  return (
    <Box>
      <Typography data-testid="teams-title" variant="h5" component="h1">
        <Trans id="settings.teams-title">Teams</Trans>
      </Typography>
    </Box>
  );
}
