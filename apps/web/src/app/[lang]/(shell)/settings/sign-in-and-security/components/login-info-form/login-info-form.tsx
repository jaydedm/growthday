'use client';
import { Stack } from '@mui/material';
import { FormContainer } from 'react-hook-form-mui';
import TextField from '@mui/material/TextField';
import { FetchUserAttributesOutput } from '@aws-amplify/auth';
import { useLingui } from '@lingui/react';
import Button from '@mui/material/Button';
import { EmailChangeDialog } from '@/app/[lang]/(shell)/settings/sign-in-and-security/components/login-info-form/email-change-dialog';
import {
  bindDialog,
  bindTrigger,
  usePopupState
} from 'material-ui-popup-state/hooks';
import { PasswordChangeDialog } from '@/app/[lang]/(shell)/settings/sign-in-and-security/components/login-info-form/password-change-dialog';
import { noop } from 'lodash-es';
import { authStore } from '@/stores/auth-store';
import { Trans } from '@lingui/macro';

/**
 * Component for displaying and managing user login information.
 */
export function LoginInfoForm() {
  const user = authStore.useTracked.user();
  const lingui = useLingui();
  const emailDialogState = usePopupState({
    variant: 'dialog'
  });

  const closeEmailDialog = () => {
    emailDialogState.close();
  };

  const passwordDialogState = usePopupState({
    variant: 'dialog'
  });

  const closePasswordDialog = () => {
    passwordDialogState.close();
  };

  return (
    <FormContainer onSuccess={noop}>
      <Stack direction={'column'} spacing={3}>
        <TextField
          required
          value={user?.email}
          label={lingui.i18n.t(
            `settings.sign-in-and-security.login-info.email-label`
          )}
          type="email"
          InputProps={{
            readOnly: true,
            endAdornment: (
              <Button
                variant={'text'}
                size={'small'}
                {...bindTrigger(emailDialogState)}
              >
                <Trans
                  id={
                    'settings.sign-in-and-security.login-info.email-change-label'
                  }
                >
                  Change
                </Trans>
              </Button>
            )
          }}
        />
        <TextField
          required
          value={'1234567890'}
          label={lingui.i18n.t(
            `settings.sign-in-and-security.login-info.password-label`
          )}
          type="password"
          InputProps={{
            readOnly: true,
            endAdornment: (
              <Button
                variant={'text'}
                size={'small'}
                {...bindTrigger(passwordDialogState)}
              >
                <Trans
                  id={
                    'settings.sign-in-and-security.login-info.password-change-label'
                  }
                >
                  Change
                </Trans>
              </Button>
            )
          }}
        />
      </Stack>
      <EmailChangeDialog
        currentEmail={user?.['email'] ?? ''}
        closeDialog={closeEmailDialog}
        {...bindDialog(emailDialogState)}
      />
      <PasswordChangeDialog
        closeDialog={closePasswordDialog}
        {...bindDialog(passwordDialogState)}
      />
    </FormContainer>
  );
}
