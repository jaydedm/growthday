'use client';

import { Trans } from '@lingui/macro';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

export default function PlanPage() {
  return (
    <Box>
      <Typography data-testid="plan-title" variant="h5" component="h1">
        <Trans id="plan.title">Plan</Trans>
      </Typography>
    </Box>
  );
}
