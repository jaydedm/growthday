'use client';

import { Trans } from '@lingui/macro';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

export default function CommunityPage() {
  return (
    <Box>
      {/* <Typography data-testid="community-title" variant="h5" component="h1">
        <Trans id="community.title">Community</Trans>
      </Typography> */}
      <iframe
        title="Community"
        src="https://community.growthday.com?iframe=true"
        style={{
          width: '100%',
          height: 'calc(100vh - 60px)',
          border: 'none'
        }}
      />
    </Box>
  );
}
