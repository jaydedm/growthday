'use client';

import { Trans } from '@lingui/macro';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

export default function LifeScoresPage() {
  return (
    <Box>
      <Typography data-testid="life-scores-title" variant="h5" component="h1">
        <Trans id="life-scores.title">Life Scores</Trans>
      </Typography>
    </Box>
  );
}
