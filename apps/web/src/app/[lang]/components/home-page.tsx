'use client';

import { Trans } from '@lingui/macro';
import { useEffect } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

export default function HomePage() {
  const analytics = typeof window !== 'undefined' ? window.analytics : null;

  useEffect(() => {
    if (analytics) {
      analytics.page('Home');
    }
  }, [analytics]);

  return (
    <Box>
      <Typography data-testid="home-title" variant="h5" component="h1">
        <Trans id="home.title">Home</Trans>
      </Typography>
    </Box>
  );
}
