'use client';

import { Trans } from '@lingui/macro';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

export default function MembershipAndBillingPage() {
  return (
    <Box>
      <Typography
        data-testid="membership-and-billing-title"
        variant="h5"
        component="h1"
      >
        <Trans id="settings.membership-and-billing.title">
          Membership and Billing
        </Trans>
      </Typography>
    </Box>
  );
}
