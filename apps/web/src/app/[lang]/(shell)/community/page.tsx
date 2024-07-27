'use client';

import { Trans } from '@lingui/macro';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { PageLayout } from '@/components/layouts/page-layout';

export default function CommunityPage() {
  return (
    <PageLayout>
      <Box>
        <Typography data-testid="community-title" variant="h5" component="h1">
          <Trans id="community.title">Community</Trans>
        </Typography>
      </Box>
    </PageLayout>
  );
}
