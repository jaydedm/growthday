'use client';

import { Trans } from '@lingui/macro';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

export default function JournalPage() {
  return (
    <Box>
      <Typography data-testid="journal-title" variant="h5" component="h1">
        <Trans id="journal.title">Journal</Trans>
      </Typography>
    </Box>
  );
}
