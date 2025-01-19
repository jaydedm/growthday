'use client';

import { snackbarStore } from '@/stores/snackbar-store';
import { useLingui } from '@lingui/react';
import LoadingButton from '@mui/lab/LoadingButton';
import { resetPassword } from 'aws-amplify/auth';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { FormContainer, TextFieldElement, useForm } from 'react-hook-form-mui';
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';
import { I18n } from '@lingui/core';
import { Trans } from '@lingui/macro';
import { EMAIL_REGEX } from '@/utils/regex';
import { useSearchParams } from 'next/navigation';

type SendCodeFormProps = {
  onFinish?: (email: string) => void;
  email: string;
};

type SendCodeFormInput = {
  email: string;
};

function validationSchemaResolver(i18n: I18n) {
  const schema: yup.ObjectSchema<SendCodeFormInput> = yup.object().shape({
    email: yup
      .string()
      .matches(EMAIL_REGEX, i18n.t('validations.invalid-email'))
      .required(i18n.t('validations.required'))
  });
  return yupResolver(schema);
}

export function SendCodeForm({ onFinish, email }: SendCodeFormProps) {
  const { i18n } = useLingui();
  const formContext = useForm<SendCodeFormInput>({
    defaultValues: {
      email
    },
    resolver: validationSchemaResolver(i18n)
  });

  const handleSendCode = async (data: SendCodeFormInput) => {
    try {
      analytics.track('Click', {
        element_id: 'send-code-button',
        type: 'BUTTON'
      });
      const { nextStep } = await resetPassword({ username: data.email });
      if (nextStep.resetPasswordStep === 'CONFIRM_RESET_PASSWORD_WITH_CODE') {
        analytics.track('Password Reset Email Sent');
      }
    } catch (e) {
      console.log('error: ', e);
    }
    snackbarStore.set.create(
      'success',
      i18n.t('forgot-password.email-sent-message')
    );
    onFinish?.(data.email);
  };

  const search = useSearchParams();

  return (
    <>
      <Stack spacing={0.5} direction="column">
        <Typography fontWeight="500" variant="h6">
          <Trans id="forgot-password.forgot-password-header">
            Forgot your password?
          </Trans>
        </Typography>
        <Typography color="text.secondary" variant="body2">
          <Trans id="forgot-password.forgot-password-text">
            Don&apos;t worry, it happens. Just tell us your email address and
            we&apos;ll send a verification code to it.
          </Trans>
        </Typography>
      </Stack>
      <FormContainer formContext={formContext} onSuccess={handleSendCode}>
        <Stack spacing={4} direction="column">
          <TextFieldElement
            data-testid="email-input"
            name="email"
            id="email-input"
            type="email"
            placeholder={i18n.t('forgot-password.email-placeholder')}
            margin="normal"
            aria-label={i18n.t('forgot-password.email-placeholder')}
            required
            onClick={() => {
              analytics.track('Click', {
                element_id: 'email-input',
                type: 'TEXT'
              });
            }}
          />
          <Stack direction="column">
            <LoadingButton
              loading={formContext.formState.isSubmitting}
              id="send-code-button"
              data-testid="send-code-button"
              type="submit"
              size="large"
              fullWidth
              aria-label={i18n.t('forgot-password.aria.send-code')}
            >
              <Trans id="forgot-password.send-code-button">Next</Trans>
            </LoadingButton>

            <Button
              id="forgot-password-back-button"
              data-testid="forgot-password-back-button"
              variant="text"
              size="large"
              fullWidth
              href={search.size ? `/sign-in?${search.toString()}` : `/sign-in`}
              onClick={() => {
                analytics.track('Click', {
                  element_id: 'forgot-password-back-button',
                  type: 'BUTTON'
                });
              }}
              aria-label={i18n.t('forgot-password.aria.back-to-sign-in')}
            >
              <Trans id="forgot-password.forgot-password-back-button">
                Back
              </Trans>
            </Button>
          </Stack>
        </Stack>
      </FormContainer>
    </>
  );
}
