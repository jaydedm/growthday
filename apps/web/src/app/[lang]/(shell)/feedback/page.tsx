'use client';

import { Trans } from '@lingui/macro';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

export default function FeedbackPage() {
  return (
    <Box>
      <Typography data-testid="feedback-title" variant="h5" component="h1">
        <Trans id="feedback.title">Feedback</Trans>
      </Typography>
    </Box>
  );
}
