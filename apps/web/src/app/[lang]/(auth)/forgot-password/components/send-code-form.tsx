'use client';

import { useSnackbarStore } from '@/stores/use-snackbar-store';
import { useLingui } from '@lingui/react';
import LoadingButton from '@mui/lab/LoadingButton';
import { useEffect } from 'react';
import { resetPassword } from 'aws-amplify/auth';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { FormContainer, TextFieldElement, useForm } from 'react-hook-form-mui';
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';
import { I18n } from '@lingui/core';
import { Trans } from '@lingui/macro';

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
      .email(i18n.t('validations.invalidEmail'))
      .required(i18n.t('validations.required')),
  });
  return yupResolver(schema);
}

export function SendCodeForm({ onFinish, email }: SendCodeFormProps) {
  const { i18n } = useLingui();
  const { create: createSnackbar } = useSnackbarStore();
  const formContext = useForm<SendCodeFormInput>({
    defaultValues: {
      email,
    },
    resolver: validationSchemaResolver(i18n),
  });

  const handleSendCode = async (data: SendCodeFormInput) => {
    try {
      analytics.track('Click', {
        id: 'Send-Code-Button',
        type: 'BUTTON',
        parent_id: 'Forgot Password Page',
        name: 'Send Code Button',
      });
      const { nextStep } = await resetPassword({ username: data.email });
      if (nextStep.resetPasswordStep === 'CONFIRM_RESET_PASSWORD_WITH_CODE') {
        analytics.track('Password Reset Email Sent');
      }
    } catch (error) {
      console.log(error);
    }
    createSnackbar('success', i18n.t('forgot-password.email-sent-message'));
    onFinish?.(data.email);
  };

  useEffect(() => {
    analytics.page('Forgot Password');
  }, []);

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
            data-testid="Email-Input"
            name="email"
            id="Email-Input"
            type="email"
            placeholder={i18n.t('forgot-password.email-placeholder')}
            margin="normal"
            onClick={() => {
              analytics.track('Click', {
                id: 'Email-Input',
                type: 'TEXT',
                parent_id: 'Forgot Password Page',
                name: 'Email Input',
              });
            }}
          />
          <Stack direction="column">
            <LoadingButton
              loading={formContext.formState.isSubmitting}
              id="Send-Code-Button"
              data-testid="Send-Code-Button"
              type="submit"
              variant="contained"
              size="large"
              fullWidth
              sx={{ borderRadius: 6 }}
            >
              <Trans id="forgot-password.send-code-button">Next</Trans>
            </LoadingButton>

            <Button
              id="Forgot-Password-Back-Button"
              data-testid="Forgot-Password-Back-Button"
              variant="text"
              size="large"
              fullWidth
              sx={{ borderRadius: 6 }}
              href="/sign-in"
              onClick={() => {
                analytics.track('Click', {
                  id: 'Forgot-Password-Back-Button',
                  type: 'BUTTON',
                  parent_id: 'Forgot Password Page',
                  name: 'Forgot Password Back Button',
                });
              }}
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
