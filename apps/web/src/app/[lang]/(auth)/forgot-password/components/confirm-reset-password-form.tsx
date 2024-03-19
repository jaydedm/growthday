'use client';

import { useLingui } from '@lingui/react';
import LoadingButton from '@mui/lab/LoadingButton';
import { useRouter } from 'next/navigation';
import Link from '@mui/material/Link';
import {
  confirmResetPassword,
  getCurrentUser,
  resetPassword,
  signIn,
} from 'aws-amplify/auth';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useSnackbarStore } from '@/stores/use-snackbar-store';
import {
  FormContainer,
  PasswordElement,
  TextFieldElement,
  useForm,
} from 'react-hook-form-mui';
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';
import { I18n } from '@lingui/core';
import { Trans } from '@lingui/macro';

type ConfirmResetPasswordFormProps = {
  email: string;
  onReset?: () => void;
};

type ConfirmResetPasswordFormInput = {
  newPassword: string;
  confirmationCode: string;
  confirmNewPassword: string;
};

function validationSchemaResolver(i18n: I18n) {
  const schema: yup.ObjectSchema<ConfirmResetPasswordFormInput> = yup
    .object()
    .shape({
      confirmationCode: yup
        .string()
        .length(6, i18n.t('validations.characterLength', { length: 6 }))
        .required(i18n.t('validations.required')),
      newPassword: yup
        .string()
        .required(i18n.t('validations.required'))
        .matches(
          /^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9])(?=.*?[#?!@$%^&*-]).{8,}$/,
          i18n.t('validations.invalidPassword')
        ),
      confirmNewPassword: yup
        .string()
        .required(i18n.t('validations.required'))
        .oneOf([yup.ref('newPassword')], i18n.t('validations.passwordMatch')),
    });
  return yupResolver(schema);
}

export function ConfirmResetPasswordForm({
  email,
  onReset,
}: ConfirmResetPasswordFormProps) {
  const router = useRouter();
  const { setIsOpen: setIsOpenSnackbar, create: createSnackbar } =
    useSnackbarStore();
  const { i18n } = useLingui();
  const formContext = useForm<ConfirmResetPasswordFormInput>({
    defaultValues: {
      confirmationCode: '',
      newPassword: '',
      confirmNewPassword: '',
    },
    resolver: validationSchemaResolver(i18n),
  });

  const handleResendCode = async () => {
    try {
      analytics.track('Click', {
        id: 'Resend-Code-Button',
        type: 'BUTTON',
        parent_id: 'Forgot Password Page',
        name: 'Resend Code Button',
      });
      await resetPassword({ username: email });
    } catch (error) {
      console.log(error);
    }
    createSnackbar('success', i18n.t('forgot-password.email-sent-message'));
  };

  const handleConfirmResetPassword = async (
    data: ConfirmResetPasswordFormInput
  ) => {
    try {
      analytics.track('Click', {
        id: 'Submit-Code-Button',
        type: 'BUTTON',
        parent_id: 'Forgot Password Page',
        name: 'Submit Code Button',
      });
      setIsOpenSnackbar(false);
      await confirmResetPassword({
        username: email,
        newPassword: data.newPassword,
        confirmationCode: data.confirmationCode,
      });
      const { isSignedIn } = await signIn({
        username: email,
        password: data.newPassword,
      });
      if (isSignedIn) {
        const { userId } = await getCurrentUser();
        analytics.identify(userId);
        router.push('/');
        createSnackbar(
          'success',
          i18n.t('forgot-password.password-reset-message')
        );
      }
    } catch (e) {
      console.log('error: ', e);
      createSnackbar('error', i18n.t('forgot-password.password-reset-error'));
    }
  };

  return (
    <>
      <Stack spacing={0.5} direction="column">
        <Typography fontWeight="500" variant="h6">
          <Trans id="forgot-password.enter-code-header">
            Enter the 6-digit code
          </Trans>
        </Typography>
        <Typography color="text.secondary" variant="body2">
          <Trans id="forgot-password.enter-code-text">
            Check {email} for a verification code.{' '}
            <Link onClick={onReset}>Change</Link>
          </Trans>
        </Typography>
      </Stack>
      <FormContainer
        formContext={formContext}
        onSuccess={handleConfirmResetPassword}
      >
        <Stack spacing={4} direction="column">
          <Stack direction="column">
            <TextFieldElement
              id="Code-Input"
              data-testid="Code-Input"
              type="text"
              name="confirmationCode"
              inputProps={{ maxlength: 6 }}
              placeholder={i18n.t('forgot-password.code-placeholder')}
              onClick={() => {
                analytics.track('Click', {
                  id: 'Code-Input',
                  type: 'TEXT',
                  parent_id: 'Forgot Password Page',
                  name: 'Code Input',
                });
              }}
            />
            <Link
              id="Resend-Code-Button"
              data-testid="Resend-Code-Button"
              variant="body2"
              onClick={handleResendCode}
            >
              <Trans id="forgot-password.resend-code-button">Resend code</Trans>
            </Link>
          </Stack>
          <Stack spacing={2} direction="column">
            <PasswordElement
              id="New-Password-Input"
              data-testid="New-Password-Input"
              placeholder={i18n.t('forgot-password.new-password-placeholder')}
              name="newPassword"
              onClick={() => {
                analytics.track('Click', {
                  id: 'New-Password-Input',
                  type: 'TEXT',
                  parent_id: 'Forgot Password Page',
                  name: 'New Password Input',
                });
              }}
            />

            <PasswordElement
              id="Confirm-Password-Input"
              data-testid="Confirm-Password-Input"
              placeholder={i18n.t(
                'forgot-password.confirm-password-placeholder'
              )}
              name="confirmNewPassword"
              onClick={() => {
                analytics.track('Click', {
                  id: 'Confirm-Password-Input',
                  type: 'TEXT',
                  parent_id: 'Forgot Password Page',
                  name: 'Confirm Password Input',
                });
              }}
            />
          </Stack>
          <LoadingButton
            loading={formContext.formState.isSubmitting}
            id="Submit-Code-Button"
            data-testid="Submit-Code-Button"
            type="submit"
            variant="contained"
            size="large"
            fullWidth
            sx={{ borderRadius: 6 }}
          >
            <Trans id="forgot-password.submit-code-button">Submit</Trans>
          </LoadingButton>
        </Stack>
      </FormContainer>
      <Typography color="text.secondary" variant="body2">
        <Trans id="forgot-password.spam-warning">
          It&apos;s also possible that the email may arrive in your spam folder.
          If you still are having problems accessing your account please reach
          out to{' '}
          <Link
            style={{ textDecoration: 'underline', color: 'black' }}
            href="mailto:support@growthday.com"
          >
            support@growthday.com.
          </Link>
        </Trans>
      </Typography>
    </>
  );
}
