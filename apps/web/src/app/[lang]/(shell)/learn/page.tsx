'use client';

import { Trans } from '@lingui/macro';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

export default function LearnPage() {
  return (
    <Box>
      <Typography data-testid="learn-title" variant="h5" component="h1">
        <Trans id="learn.title">Learn</Trans>
      </Typography>
    </Box>
  );
}
