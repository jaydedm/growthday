'use client';

import { Trans } from '@lingui/macro';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { PageLayout } from '@/components/layouts/page-layout';

export default function ChallengesPage() {
  return (
    <PageLayout>
      <Box sx={{ p: 3 }}>
        <Typography data-testid="challenges-title" variant="h5" component="h1">
          <Trans id="challenges.title">Challenges</Trans>
        </Typography>
      </Box>
    </PageLayout>
  );
}
