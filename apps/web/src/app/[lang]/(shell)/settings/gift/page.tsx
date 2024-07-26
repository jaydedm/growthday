'use client';

import { Trans } from '@lingui/macro';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

export default function GiftPage() {
  return (
    <Box>
      <Typography data-testid="gift-title" variant="h5" component="h1">
        <Trans id="settings.gift-title">Give a gift</Trans>
      </Typography>
    </Box>
  );
}
