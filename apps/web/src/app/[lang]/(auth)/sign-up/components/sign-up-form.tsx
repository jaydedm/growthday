'use client';

import { useBoolean } from 'usehooks-ts';
import { SocialSignup } from '../../components/social-signup';
import { useRecaptcha } from '@/hooks/use-recaptcha';
import { authStore } from '@/stores/auth-store';
import { EMAIL_REGEX, PASSWORD_REGEX } from '@/utils/regex';
import { getAuthErrorMessage } from '../../utils/auth-error';
import { useCurrentLocale } from '@/i18n';
import { yupResolver } from '@hookform/resolvers/yup';
import { I18n } from '@lingui/core';
import { Trans } from '@lingui/macro';
import { useLingui } from '@lingui/react';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { snackbarStore } from '@/stores/snackbar-store';
import LoadingButton from '@mui/lab/LoadingButton';
import { FormContainer, TextFieldElement, useForm } from 'react-hook-form-mui';
import PasswordElement from '../../components/password-element';
import * as yup from 'yup';

type SignUpFormInput = {
  email: string;
  password: string;
};

function validationSchemaResolver(i18n: I18n) {
  const schema: yup.ObjectSchema<SignUpFormInput> = yup.object().shape({
    email: yup
      .string()
      .required(i18n.t('validations.required'))
      .matches(EMAIL_REGEX, i18n.t('validations.invalid-email')),
    password: yup
      .string()
      .required(i18n.t('validations.required'))
      .matches(PASSWORD_REGEX, i18n.t('validations.invalid-password'))
  });
  return yupResolver(schema);
}

export function SignUpForm() {
  const { recaptchaElement, isRecaptchaEnabled, executeRecaptcha } =
    useRecaptcha();
  const locale = useCurrentLocale();
  const { i18n } = useLingui();
  const {
    value: isLoading,
    setTrue: startLoading,
    setFalse: endLoading
  } = useBoolean();

  const formContext = useForm<SignUpFormInput>({
    defaultValues: {
      email: ''
    },
    resolver: validationSchemaResolver(i18n)
  });

  const handleSignUp = async (data: SignUpFormInput) => {
    startLoading();
    try {
      analytics.track('Click', {
        element_id: 'sign-up-button',
        type: 'BUTTON',
        parent_id: 'sign-up-page'
      });
      snackbarStore.set.close();

      const captcha = await executeRecaptcha();

      await authStore.set.signUp({
        username: data.email,
        password: data.password,
        locale,
        isRecaptchaEnabled,
        captcha
      });
    } catch (error: any) {
      console.log('error: ', error);
      const message = getAuthErrorMessage({
        error,
        i18n,
        defaultMessage: i18n.t('auth-errors.signup-error')
      });
      snackbarStore.set.create('error', message);
      endLoading();
    }
  };

  return (
    <>
      <Stack spacing={0.5} direction="column">
        <Typography fontWeight="500" variant="h6">
          <Trans id="sign-up.h1">What&apos;s your email</Trans>
        </Typography>
        <Typography color="text.secondary" variant="body2">
          <Trans id="sign-up.login-cta">
            Already have an account?{' '}
            <Link
              color="text.secondary"
              underline="always"
              href="/sign-in"
              aria-label={i18n.t('sign-up.aria.log-in')}
            >
              Log in
            </Link>
          </Trans>
        </Typography>
      </Stack>
      <FormContainer formContext={formContext} onSuccess={handleSignUp}>
        <Stack spacing={4} direction="column">
          <Stack spacing={2} direction="column">
            <TextFieldElement
              data-testid="email-input"
              name="email"
              id="email-input"
              type="email"
              placeholder={i18n.t('sign-up.email-placeholder')}
              margin="normal"
              aria-label={i18n.t('sign-up.email-placeholder')}
              required
              autoComplete="email"
              onClick={() => {
                analytics.track('Click', {
                  element_id: 'email-input',
                  type: 'TEXT',
                  parent_id: 'sign-up-page'
                });
              }}
            />
            <PasswordElement
              id="password-input"
              data-testid="password-input"
              name="password"
              placeholder={i18n.t('sign-up.password-placeholder')}
              margin="normal"
              aria-label={i18n.t('sign-up.password-placeholder')}
              required
              onClick={() => {
                analytics.track('Click', {
                  element_id: 'password-input',
                  type: 'TEXT',
                  parent_id: 'sign-up-page'
                });
              }}
            />
            <Typography
              textAlign="center"
              color="text.secondary"
              variant="caption"
            >
              <Trans id="sign-up.spam-warning">
                You&apos;re one step away from extraordinary growth in your
                life. Unsubscribe anytime. By registering, you agree to our{' '}
                <Link
                  target="_blank"
                  href="https://www.growthday.com/terms"
                  aria-label={i18n.t('sign-up.aria.terms-of-use')}
                >
                  terms of use
                </Link>{' '}
                and{' '}
                <Link
                  target="_blank"
                  href="https://www.growthday.com/privacy"
                  aria-label={i18n.t('sign-up.aria.privacy-policy')}
                >
                  privacy policy
                </Link>
                .
              </Trans>
            </Typography>
          </Stack>
          <LoadingButton
            loading={isLoading}
            id="sign-up-button"
            data-testid="sign-up-button"
            type="submit"
            size="large"
            fullWidth
            aria-label={i18n.t('sign-up.sign-up-button')}
          >
            <Trans id="sign-up.sign-up-button">Sign Up</Trans>
          </LoadingButton>
          <SocialSignup analyticsParentId="sign-up-page" />
        </Stack>
        {recaptchaElement}
      </FormContainer>
    </>
  );
}
