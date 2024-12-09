'use client';

import { useCancelSubscription } from '@/api/payments/cancel';
import { useStreamingUserSubscriptions } from '@/api/payments/client';
import { snackbarStore } from '@/stores/snackbar-store';
import { useLingui } from '@lingui/react';
import dayjs from 'dayjs';
import { AlertDialog } from '@/components/alert-dialog';
import { Trans } from '@lingui/macro';
import LoadingButton from '@mui/lab/LoadingButton';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import {
  bindDialog,
  bindTrigger,
  usePopupState
} from 'material-ui-popup-state/hooks';
import { Suspense } from 'react';

export function MembershipCancellationContent() {
  const { i18n } = useLingui();
  const {
    active: { memberships: membershipSubscriptions }
  } = useStreamingUserSubscriptions();
  const { mutateAsync, isPending } = useCancelSubscription();
  const popupState = usePopupState({ variant: 'dialog' });

  const membershipSubscription = membershipSubscriptions[0];

  if (!membershipSubscription) {
    return null;
  }

  const handleCancel = async () => {
    try {
      await mutateAsync({ subscriptionId: membershipSubscription.id });
    } catch (error) {
      console.error(error);
      snackbarStore.set.create(
        'error',
        i18n.t({
          id: 'settings.membership-and-billing.errorMessage',
          message: 'Something went wrong. Please try again!'
        })
      );
    }
  };

  const formattedMembershipStartDate = dayjs
    .tz(membershipSubscription.startDate)
    .format('MM/YYYY');

  return (
    <>
      <AlertDialog
        {...bindDialog(popupState)}
        onConfirm={handleCancel}
        title={
          <Trans id="settings.membership-and-billing.membershipCancelTitle">
            Before You Cancel
          </Trans>
        }
        description={
          <Trans id="settings.membership-and-billing.membershipCancelDescription">
            Sorry to see you go! You&apos;ll still have access to attend
            community Meetups and take free challenges, however you won&apos;t
            be able to use Growth Tools or access premium content
          </Trans>
        }
      />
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
          <LoadingButton
            {...bindTrigger(popupState)}
            loading={isPending}
            variant="text"
          >
            <Trans id="settings.membership-and-billing.cancelMembership">
              Cancel Membership
            </Trans>
          </LoadingButton>
        </Box>
      </Stack>
    </>
  );
}

export function MembershipCancellation() {
  return (
    <Suspense>
      <MembershipCancellationContent />
    </Suspense>
  );
}
