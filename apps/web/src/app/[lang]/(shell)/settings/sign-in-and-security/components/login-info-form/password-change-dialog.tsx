import { PASSWORD_REGEX } from '@/utils/regex';
import {
  DialogTitle,
  Dialog,
  DialogProps,
  Box,
  DialogContent,
  Button
} from '@mui/material';
import { Trans } from '@lingui/macro';
import {
  FormContainer,
  FormContainerProps,
  useForm
} from 'react-hook-form-mui';
import { useLingui } from '@lingui/react';
import { useEffect, useMemo } from 'react';
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';
import DialogActions from '@mui/material/DialogActions';
import { snackbarStore } from '@/stores/snackbar-store';
import LoadingButton from '@mui/lab/LoadingButton';
import { useUpdatePassword } from '@/app/[lang]/(shell)/settings/sign-in-and-security/api/password/update';
import Stack from '@mui/material/Stack';
import { getChangePasswordError } from '@/app/[lang]/(shell)/settings/sign-in-and-security/components/login-info-form/utils/get-change-password-error';
import PasswordElement from '@/app/[lang]/(auth)/components/password-element';
import useStableCallback from '@/hooks/use-stable-callback';

const passwordFormId =
  'settings.sign-in-and-security.login-info.password-change-dialog-form';

type PasswordChangeDialogContentProps = {
  closeDialog?(): void;
};

/**
 * Component managing the content of the password change dialog.
 * @param closeDialog - Function to close the dialog.
 */
function PasswordChangeDialogContent({
  closeDialog
}: PasswordChangeDialogContentProps) {
  const onMount = useStableCallback(() => {
    analytics.track('Element Visible', {
      element_id: `password-change-form`,
      parent_id: `/settings/sign-in-and-security`,
      type: 'FORM'
    });
  });

  useEffect(() => {
    onMount();
  }, [onMount]);

  const lingui = useLingui();

  const defaultValues = {
    oldPassword: '',
    newPassword: '',
    confirmPassword: ''
  };

  const validationSchema: yup.ObjectSchema<typeof defaultValues> = useMemo(
    () =>
      yup.object({
        oldPassword: yup
          .string()
          .required(lingui.i18n.t('validations.required')),
        newPassword: yup
          .string()
          .required(lingui.i18n.t('validations.required'))
          .matches(
            PASSWORD_REGEX,
            lingui.i18n.t('validations.invalid-password')
          ),
        confirmPassword: yup
          .string()
          .required(lingui.i18n.t('validations.required'))
          .oneOf(
            [yup.ref('newPassword')],
            lingui.i18n.t('validations.password-match')
          )
      }),
    [lingui.i18n]
  );

  const validationResolver = useMemo(
    () => yupResolver(validationSchema),
    [validationSchema]
  );

  const { mutateAsync: updatePassword } = useUpdatePassword();

  const handleSubmit: FormContainerProps<
    typeof defaultValues
  >['onSuccess'] = async (values) => {
    snackbarStore.set.close();
    analytics.track('Click', {
      element_id: `submit`,
      parent_id: `password-change-form`,
      type: 'BUTTON'
    });
    try {
      // Update attributes
      await updatePassword({
        oldPassword: values.oldPassword,
        newPassword: values.newPassword
      });
      snackbarStore.set.create(
        'success',
        lingui.i18n.t({
          id: 'settings.sign-in-and-security.login-info.password-updated',
          message: 'Password updated!'
        })
      );
      closeDialog?.();
    } catch (error) {
      analytics.track('Element Visible', {
        element_id: `error`,
        parent_id: `password-change-form`,
        type: 'TEXT'
      });
      snackbarStore.set.create(
        'error',
        getChangePasswordError(error, lingui.i18n)
      );
    }
  };

  const formContext = useForm({
    defaultValues,
    mode: 'all',
    resolver: validationResolver
  });

  return (
    <>
      <DialogTitle sx={{ m: 0, p: 2 }}>
        <Trans id="settings.sign-in-and-security.login-info.password-dialog-title">
          Change password
        </Trans>
      </DialogTitle>
      <DialogContent>
        <Box mt={0.5}>
          <FormContainer
            FormProps={{
              id: passwordFormId
            }}
            onSuccess={handleSubmit}
            formContext={formContext}
          >
            <Stack direction={'column'} spacing={3} pt={1}>
              <PasswordElement
                required
                fullWidth
                name={'oldPassword'}
                label={lingui.i18n.t({
                  id: `settings.sign-in-and-security.login-info.old-password-label`,
                  message: 'Current password'
                })}
              />
              <PasswordElement
                required
                fullWidth
                name={'newPassword'}
                label={lingui.i18n.t({
                  id: `settings.sign-in-and-security.login-info.new-password-label`,
                  message: 'New password'
                })}
              />
              <PasswordElement
                required
                fullWidth
                name={'confirmPassword'}
                label={lingui.i18n.t({
                  id: `settings.sign-in-and-security.login-info.confirm-password-label`,
                  message: 'Confirm password'
                })}
              />
            </Stack>
          </FormContainer>
        </Box>
      </DialogContent>
      <DialogActions>
        <Button variant={'text'} color={'inherit'} onClick={closeDialog}>
          <Trans
            id={`settings.sign-in-and-security.login-info.password-dialog-cancel`}
          >
            Cancel
          </Trans>
        </Button>
        <LoadingButton
          loading={formContext.formState.isSubmitting}
          type="submit"
          form={passwordFormId}
          disabled={!formContext.formState.isValid}
        >
          <Trans
            id={`settings.sign-in-and-security.login-info.password-dialog-continue`}
          >
            Confirm
          </Trans>
        </LoadingButton>
      </DialogActions>
    </>
  );
}

export type PasswordChangeDialogProps = DialogProps &
  PasswordChangeDialogContentProps;

/**
 * Component rendering the dialog for changing the user's password.
 * @param rest - The props for the MUI Dialog component.
 * @param closeDialog - Function to close the dialog.
 */
export function PasswordChangeDialog({
  closeDialog,
  ...rest
}: PasswordChangeDialogProps) {
  return (
    <Dialog fullWidth {...rest}>
      <PasswordChangeDialogContent closeDialog={closeDialog} />
    </Dialog>
  );
}
