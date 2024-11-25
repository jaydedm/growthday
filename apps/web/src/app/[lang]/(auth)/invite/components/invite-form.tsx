'use client';

import { useCognitoCustomAuth } from '../api/use-cognito-custom-auth';
import { snackbarStore } from '@/stores/snackbar-store';
import { EMAIL_REGEX, OTP_REGEX } from '@/utils/regex';
import { yupResolver } from '@hookform/resolvers/yup';
import { I18n } from '@lingui/core';
import { Trans } from '@lingui/macro';
import { useLingui } from '@lingui/react';
import LoadingButton from '@mui/lab/LoadingButton';
import { Collapse, FormHelperText, InputLabel } from '@mui/material';
import FormControl from '@mui/material/FormControl';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { MuiOtpInput } from 'mui-one-time-password-input';
import { useRef } from 'react';
import {
  Controller,
  FormContainer,
  TextFieldElement,
  useForm
} from 'react-hook-form-mui';
import { useBoolean } from 'usehooks-ts';
import * as yup from 'yup';
import { ResendOtpButton } from './resend-otp-button';

export type InviteFormInput = {
  email: string;
  otp?: string;
};

function validationSchemaResolver(i18n: I18n, otpSent: boolean) {
  const schema: yup.ObjectSchema<InviteFormInput> = yup.object().shape({
    email: yup
      .string()
      .required(i18n.t('validations.required'))
      .matches(EMAIL_REGEX, i18n.t('validations.invalid-email')),
    otp: yup.string().when('email', {
      is: () => otpSent,
      then: (schema) =>
        schema
          .required(i18n.t('validations.required'))
          .matches(OTP_REGEX, i18n.t('validations.invalid-otp')),
      otherwise: (schema) => schema.notRequired()
    })
  });
  return yupResolver(schema);
}

function trackClickEvent(element_id: string, type: string = 'BUTTON') {
  analytics.track('Click', {
    element_id,
    type,
    parent_id: 'invite-page'
  });
}

export function InviteForm({ email }: { email: string }) {
  const { i18n } = useLingui();
  const otpInputRef = useRef<HTMLDivElement>();

  const {
    value: isLoading,
    setTrue: startLoading,
    setFalse: endLoading
  } = useBoolean();

  const { otpSent, initiateAuth, sendChallengeAnswer } =
    useCognitoCustomAuth(email);

  const defaultValues: InviteFormInput = {
    email,
    otp: ''
  };

  const formContext = useForm<InviteFormInput>({
    defaultValues,
    resolver: validationSchemaResolver(i18n, otpSent)
  });

  const handleSubmit = async (data: InviteFormInput) => {
    if (isLoading) return;

    startLoading();
    snackbarStore.set.close();

    try {
      if (otpSent) {
        trackClickEvent('invite-button');
        await sendChallengeAnswer(data.otp);
      } else {
        trackClickEvent('send-otp-button');
        await initiateAuth();
        endLoading();
        setTimeout(() => {
          // Set focus to first otp input box
          otpInputRef.current?.querySelector('input')?.focus?.();
        }, 300);
      }
    } catch (error: any) {
      console.error(error);
      snackbarStore.set.create('error', error.message);
      endLoading();
    }
  };

  return (
    <>
      <Stack spacing={0.5} direction="column">
        <Typography fontWeight="500" variant="h6">
          <Trans id="invite.heading">Welcome to GrowthDay!</Trans>
        </Typography>
        <Collapse in={otpSent}>
          <Typography color="text.secondary" variant="body2">
            <Trans id="invite.verificationMessage">
              Check your email for a verification code.
            </Trans>
          </Typography>
        </Collapse>
      </Stack>
      <FormContainer formContext={formContext} onSuccess={handleSubmit}>
        <Stack spacing={{ xs: 1.5, sm: 2, md: 3 }} direction="column">
          <TextFieldElement
            InputProps={{ readOnly: !!defaultValues.email }}
            id="email-input"
            data-testid="email-input"
            name="email"
            type="email"
            placeholder={i18n.t('invite.email-placeholder')}
            margin="none"
            aria-label={i18n.t('invite.email-placeholder')}
            label={i18n.t('invite.email-label')}
            required
            autoComplete="email"
            onClick={() => trackClickEvent('email-input', 'TEXT')}
          />
          <Collapse in={otpSent}>
            <Stack direction="column">
              <Controller
                name="otp"
                control={formContext.control}
                render={({ field, fieldState }) => (
                  <FormControl
                    required
                    error={fieldState.invalid}
                    variant="outlined"
                  >
                    <InputLabel htmlFor="otp-input">
                      {i18n.t('invite.otp-label')}
                    </InputLabel>
                    <MuiOtpInput
                      {...field}
                      onComplete={() =>
                        formContext.handleSubmit(handleSubmit)()
                      }
                      ref={otpInputRef}
                      id="otp-input"
                      data-testid="otp-input"
                      aria-label={i18n.t('invite.otp-placeholder')}
                      gap={1}
                      onClick={() => trackClickEvent('otp-input', 'TEXT')}
                      length={6}
                      validateChar={(character: string, index: number) =>
                        !isNaN(parseInt(character))
                      }
                    />{' '}
                    {fieldState.invalid ? (
                      <FormHelperText sx={{ ml: 0 }} error>
                        {fieldState.error?.message}
                      </FormHelperText>
                    ) : null}
                  </FormControl>
                )}
              />
              <ResendOtpButton
                disabled={isLoading}
                onResend={async () => {
                  trackClickEvent('resend-otp-button');
                  await initiateAuth();
                }}
              />
            </Stack>
          </Collapse>
          <LoadingButton
            id="invite-button"
            data-testid="invite-button"
            loading={isLoading}
            type="submit"
            size="large"
            fullWidth
            sx={{ borderRadius: 6 }}
          >
            {otpSent ? (
              <Trans id="invite.continue-button">Continue</Trans>
            ) : (
              <Trans id="invite.send-otp">Send OTP</Trans>
            )}
          </LoadingButton>
        </Stack>
      </FormContainer>
    </>
  );
}
