'use client';

import { Trans } from '@lingui/macro';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

export default function ChallengesPage() {
  return (
    <Box>
      <Typography data-testid="challenges-title" variant="h5" component="h1">
        <Trans id="challenges.title">Challenges</Trans>
      </Typography>
    </Box>
  );
}
