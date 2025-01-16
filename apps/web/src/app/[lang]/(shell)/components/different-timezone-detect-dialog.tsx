'use client';

import { bindDialog, usePopupState } from 'material-ui-popup-state/hooks';
import { useMemo, MouseEvent, useEffect } from 'react';
import { useTimezoneSelect } from 'react-timezone-select';
import { getTimezoneInfo } from '@/components/forms/timezone-select/utils/get-timezone-info';
import dayjs from 'dayjs';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  Button,
  Box,
  Typography
} from '@mui/material';
import { useAuthStore } from '@/stores/auth-store-provider';
import LoadingButton from '@mui/lab/LoadingButton';
import { GrowthDayIconOnlyLogo } from '@/assets/logos/growthday-icon-only';
import { useUpdateUserAttributes } from '@/app/[lang]/(shell)/settings/sign-in-and-security/api/user-attributes/update';
import { snackbarStore } from '@/stores/snackbar-store';
import { useLingui } from '@lingui/react';
import { useLocalStorage } from 'usehooks-ts';
import { Trans } from '@lingui/macro';

export const differentTimezoneDetectStorageKey =
  'different-timezone-detect-dialog-visible';

/**
 * Component to display a dialog prompting the user to update their timezone if a different timezone is detected.
 */
export function DifferentTimezoneDetectDialog() {
  const authStore = useAuthStore();
  const { options: timezones } = useTimezoneSelect({ labelStyle: 'abbrev' });

  const isSignedIn = authStore.useTracked.isSignedIn();
  const user = authStore.useTracked.user();

  const userTimezone = useMemo(
    () => getTimezoneInfo(user?.zoneinfo, timezones),
    [timezones, user?.zoneinfo]
  );

  const guessedTimezone = useMemo(
    () => getTimezoneInfo(dayjs.tz.guess(), timezones),
    [timezones]
  );

  // Is the user in  a different timezone
  const isDifferentTimezone = useMemo(() => {
    return !!(
      guessedTimezone &&
      (!userTimezone || userTimezone.abbrev !== guessedTimezone?.abbrev)
    );
  }, [guessedTimezone, userTimezone]);

  const dialogState = usePopupState({
    variant: 'dialog'
  });

  // Should we show warning - let user control when they want to see the warning
  const [shouldShowWarning, setShouldShowWarning] = useLocalStorage(
    differentTimezoneDetectStorageKey,
    true
  );

  useEffect(() => {
    if (isSignedIn && isDifferentTimezone && shouldShowWarning) {
      dialogState.open();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSignedIn, isDifferentTimezone, shouldShowWarning]);

  const { mutateAsync: updateUserAttributes, isPending: timezoneUpdating } =
    useUpdateUserAttributes();

  const lingui = useLingui();

  const handleSubmit = async () => {
    snackbarStore.set.close();
    await updateUserAttributes(
      {
        userAttributes: {
          zoneinfo: guessedTimezone?.value ?? ''
        }
      },
      {
        onError() {
          snackbarStore.set.create(
            'error',
            lingui.i18n.t('error.something-went-wrong')
          );
        },
        onSuccess() {
          snackbarStore.set.create(
            'success',
            lingui.i18n.t({
              id: `different-timezone-detect-modal.update-success-message`,
              message: 'Timezone updated!'
            })
          );
        }
      }
    );
    dialogState.close();
  };

  const handleClose = (event: MouseEvent<HTMLButtonElement>) => {
    setShouldShowWarning(false);
    dialogState.close(event);
  };

  const userName = user?.name;
  const guessedTimezoneLabel = guessedTimezone?.label;
  const userTimezoneLabel = userTimezone?.label;

  const isOpen = isDifferentTimezone && dialogState.isOpen;

  return (
    <Dialog {...bindDialog(dialogState)} open={isOpen}>
      <DialogTitle>
        <Box display={'flex'} justifyContent={'center'} my={2}>
          <GrowthDayIconOnlyLogo />
        </Box>
        <Typography variant="h6" align={'center'} component={'p'}>
          <Trans id={'different-timezone-detect-modal.title'}>
            Hi {userName}, We detected a different Timezone
          </Trans>
        </Typography>
      </DialogTitle>
      <DialogContent>
        <Typography variant="body2" textAlign={'center'}>
          <Trans id={'different-timezone-detect-modal.description'}>
            GrowthDay uses timezones for your dashboard, notifications and
            events.
          </Trans>
        </Typography>
        <Typography variant="body2" textAlign={'center'}>
          <Trans id={'different-timezone-detect-modal.local-timezone-info'}>
            We currently detect that you&apos;re in{' '}
            <strong>{guessedTimezoneLabel}</strong>
          </Trans>
          <br />
          <br />
          {userTimezoneLabel ? (
            <Trans id={'different-timezone-detect-modal.app-timezone-info'}>
              Your GrowthDay account is set in{' '}
              <strong>{userTimezoneLabel}</strong>
            </Trans>
          ) : (
            <Trans
              id={'different-timezone-detect-modal.app-timezone-info-not-set'}
            >
              Your GrowthDay account timezone is not set.
            </Trans>
          )}
          <br />
          <br />
          <Trans
            id={
              'different-timezone-detect-modal.timezone-change-confirm-message'
            }
          >
            Would you like to change your timezone to{' '}
            <strong>{guessedTimezoneLabel}</strong>?
          </Trans>
        </Typography>
        <Box my={2}>
          <LoadingButton
            loading={timezoneUpdating}
            onClick={handleSubmit}
            fullWidth
            size={'large'}
          >
            <Trans id={'different-timezone-detect-modal.confirm-button'}>
              Yes, Change my settings
            </Trans>
          </LoadingButton>
        </Box>
        <Box my={2}>
          <Button variant={'text'} fullWidth onClick={handleClose}>
            <Trans id={'different-timezone-detect-modal.cancel-button'}>
              No, do not change my settings
            </Trans>
          </Button>
        </Box>
        <Typography align={'center'} variant="body2">
          <Trans id={'different-timezone-detect-modal.settings-caption'}>
            Note: You can change this timezone setting at any time by visiting
            settings
          </Trans>
        </Typography>
      </DialogContent>
    </Dialog>
  );
}
