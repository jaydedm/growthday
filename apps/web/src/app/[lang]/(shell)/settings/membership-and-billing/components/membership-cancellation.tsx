'use client';

import { useStreamingUserSubscriptions } from '@/api/payments/client';
import { SubscriptionCancellation } from './subscription-cancellation';
import { Trans } from '@lingui/macro';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import dayjs from 'dayjs';

export function MembershipCancellation() {
  const {
    active: { memberships: membershipSubscriptions }
  } = useStreamingUserSubscriptions();

  const membershipSubscription = membershipSubscriptions[0];

  if (!membershipSubscription) {
    return null;
  }

  const formattedMembershipStartDate = dayjs
    .tz(membershipSubscription.startDate)
    .format('MM/YYYY');

  return (
    <>
      <Stack direction="column">
        <Typography variant="h6" component="h3" fontWeight={600}>
          <Trans id="settings.membership-and-billing.membershipTitle">
            Membership
          </Trans>
        </Typography>
        <Box
          display="flex"
          alignItems="center"
          flexWrap="wrap"
          bgcolor="background.default"
          borderRadius={1}
          padding={2}
          gap={{ xs: 1, sm: 2, md: 3 }}
        >
          <Stack flexGrow={1} alignItems="center">
            <Typography fontWeight={500}>
              <Trans id="settings.membership-and-billing.memberSince">
                Member since{' '}
                <Typography
                  component="span"
                  variant="inherit"
                  color="text.secondary"
                  fontWeight="normal"
                >
                  {formattedMembershipStartDate}
                </Typography>
              </Trans>
            </Typography>
          </Stack>
          <SubscriptionCancellation
            subscription={membershipSubscription}
            buttonText={
              <Trans id="settings.membership-and-billing.cancelMembership">
                Cancel Membership
              </Trans>
            }
          />
        </Box>
      </Stack>
    </>
  );
}
