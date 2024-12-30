'use client';

import { SignInCredentialsInput } from '@/stores/auth-store';
import { useAuthStore } from '@/stores/auth-store-provider';
import { getRedirectCookie } from '@/utils/redirect';
import { PASSWORD_REGEX } from '@/utils/regex';
import { useLingui } from '@lingui/react';
import LoadingButton from '@mui/lab/LoadingButton';
import { useRouter } from '@/hooks/use-router';
import Link from '@mui/material/Link';
import { confirmResetPassword, resetPassword } from 'aws-amplify/auth';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { snackbarStore } from '@/stores/snackbar-store';
import {
  FormContainer,
  PasswordElement,
  TextFieldElement,
  useForm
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
        .length(6, i18n.t('validations.character-length', { length: 6 }))
        .required(i18n.t('validations.required')),
      newPassword: yup
        .string()
        .required(i18n.t('validations.required'))
        .matches(PASSWORD_REGEX, i18n.t('validations.invalid-password')),
      confirmNewPassword: yup
        .string()
        .required(i18n.t('validations.required'))
        .oneOf([yup.ref('newPassword')], i18n.t('validations.password-match'))
    });
  return yupResolver(schema);
}

export function ConfirmResetPasswordForm({
  email,
  onReset
}: ConfirmResetPasswordFormProps) {
  const authStore = useAuthStore();
  const router = useRouter();
  const { i18n } = useLingui();
  const formContext = useForm<ConfirmResetPasswordFormInput>({
    defaultValues: {
      confirmationCode: '',
      newPassword: '',
      confirmNewPassword: ''
    },
    resolver: validationSchemaResolver(i18n)
  });

  const handleResendCode = async () => {
    try {
      analytics.track('Click', {
        element_id: 'resend-code-button',
        type: 'BUTTON'
      });
      await resetPassword({ username: email });
    } catch (e) {
      console.log('error: ', e);
    }
    snackbarStore.set.create(
      'success',
      i18n.t('forgot-password.email-sent-message')
    );
  };

  const handleConfirmResetPassword = async (
    data: ConfirmResetPasswordFormInput
  ) => {
    try {
      analytics.track('Click', {
        element_id: 'submit-code-button',
        type: 'BUTTON'
      });
      snackbarStore.set.close();
      await confirmResetPassword({
        username: email,
        newPassword: data.newPassword,
        confirmationCode: data.confirmationCode
      });
      const credentialsInput: SignInCredentialsInput = {
        email: email,
        password: data.newPassword
      };
      await authStore.set.signIn(credentialsInput, true);

      const redirectUrl = getRedirectCookie();
      router.replace(redirectUrl);
      snackbarStore.set.create(
        'success',
        i18n.t('forgot-password.password-reset-message')
      );
    } catch (e) {
      console.log('error: ', e);
      snackbarStore.set.create(
        'error',
        i18n.t('forgot-password.password-reset-error')
      );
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
            <Link
              color="text.secondary"
              underline="always"
              onClick={onReset}
              aria-label={i18n.t('forgot-password.aria.change-email')}
            >
              Change
            </Link>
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
              id="code-input"
              data-testid="code-input"
              type="text"
              name="confirmationCode"
              inputProps={{ maxlength: 6 }}
              placeholder={i18n.t('forgot-password.code-placeholder')}
              aria-label={i18n.t('forgot-password.code-placeholder')}
              required
              onClick={() => {
                analytics.track('Click', {
                  element_id: 'code-input',
                  type: 'TEXT'
                });
              }}
            />
            <Link
              id="resend-code-button"
              data-testid="resend-code-button"
              variant="body2"
              color="text.secondary"
              underline="always"
              onClick={handleResendCode}
              aria-label={i18n.t('forgot-password.resend-code-button')}
            >
              <Trans id="forgot-password.resend-code-button">Resend code</Trans>
            </Link>
          </Stack>
          <Stack spacing={2} direction="column">
            <PasswordElement
              id="new-password-input"
              data-testid="new-password-input"
              placeholder={i18n.t('forgot-password.new-password-placeholder')}
              name="newPassword"
              aria-label={i18n.t('forgot-password.new-password-placeholder')}
              required
              onClick={() => {
                analytics.track('Click', {
                  element_id: 'new-password-input',
                  type: 'TEXT'
                });
              }}
            />

            <PasswordElement
              id="confirm-password-input"
              data-testid="confirm-password-input"
              placeholder={i18n.t(
                'forgot-password.confirm-password-placeholder'
              )}
              name="confirmNewPassword"
              aria-label={i18n.t(
                'forgot-password.confirm-password-placeholder'
              )}
              required
              onClick={() => {
                analytics.track('Click', {
                  element_id: 'confirm-password-input',
                  type: 'TEXT'
                });
              }}
            />
          </Stack>
          <LoadingButton
            loading={formContext.formState.isSubmitting}
            id="submit-code-button"
            data-testid="submit-code-button"
            type="submit"
            size="large"
            fullWidth
            aria-label={i18n.t('forgot-password.aria.submit')}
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
            href="mailto:support@growthday.com"
            aria-label={i18n.t('forgot-password.aria.contact-support')}
          >
            support@growthday.com.
          </Link>
        </Trans>
      </Typography>
    </>
  );
}
