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
  usePopupState,
} from 'material-ui-popup-state/hooks';

export type LoginInfoFormProps = {
  attributes: FetchUserAttributesOutput | null | undefined;
};

/**
 * Component for displaying and managing user login information.
 * @param attributes - The user attributes fetched from AWS Amplify.
 */
export function LoginInfoForm({ attributes }: LoginInfoFormProps) {
  const lingui = useLingui();
  const dialogState = usePopupState({
    variant: 'dialog',
  });

  const closeDialog = () => {
    dialogState.close();
  };

  return (
    <FormContainer>
      <Stack direction={'column'} spacing={3}>
        <TextField
          value={attributes?.email}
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
                {...bindTrigger(dialogState)}
              >
                Change
              </Button>
            ),
          }}
        />
        <TextField
          value={'1234567890'}
          label={lingui.i18n.t(
            `settings.sign-in-and-security.login-info.password-label`
          )}
          type="password"
          InputProps={{
            readOnly: true,
            endAdornment: (
              <Button variant={'text'} size={'small'}>
                Change
              </Button>
            ),
          }}
        />
      </Stack>
      <EmailChangeDialog
        currentEmail={attributes?.['email'] ?? ''}
        closeDialog={closeDialog}
        {...bindDialog(dialogState)}
      />
    </FormContainer>
  );
}
