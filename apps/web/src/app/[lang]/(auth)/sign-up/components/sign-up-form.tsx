'use client';

import { generatePassword } from '@/app/[lang]/(auth)/utils/generate-password';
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
import * as yup from 'yup';

type SignUpFormInput = {
  email: string;
};

function validationSchemaResolver(i18n: I18n) {
  const schema: yup.ObjectSchema<SignUpFormInput> = yup.object().shape({
    email: yup
      .string()
      .required(i18n.t('validations.required'))
      .matches(EMAIL_REGEX, i18n.t('validations.invalid-email'))
  });
  return yupResolver(schema);
}

export function SignUpForm() {
  const { recaptchaElement, isRecaptchaEnabled, executeRecaptcha } =
    useRecaptcha({ parent_id: 'Sign Up Page' });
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
        parent_id: 'Sign Up Page'
      });
      snackbarStore.set.close();

      const captcha = await executeRecaptcha();

      await authStore.set.signUp({
        username: data.email,
        password: generatePassword(),
        locale,
        isRecaptchaEnabled,
        captcha,

        parent_id: 'Sign Up Page',
        element_id: 'sign-up-button'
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

  const handleLinkClick = (linkType: 'terms' | 'privacy') => {
    analytics.track('Click', {
      element_id: `${linkType}-link`,
      type: 'BUTTON',
      parent_id: 'Sign Up Page'
    });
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
        <Stack spacing={{ xs: 1.5, sm: 2, md: 3 }} direction="column">
          <TextFieldElement
            data-testid="email-input"
            name="email"
            id="email-input"
            type="email"
            placeholder={i18n.t('sign-up.email-placeholder')}
            margin="none"
            aria-label={i18n.t('sign-up.email-placeholder')}
            required
            autoComplete="email"
            onClick={() => {
              analytics.track('Click', {
                element_id: 'email-input',
                type: 'TEXT',
                parent_id: 'Sign Up Page'
              });
            }}
          />
          <Typography
            textAlign="center"
            color="text.secondary"
            variant="caption"
          >
            <Trans id="sign-up.spam-warning">
              You&apos;re one step away from extraordinary growth in your life.
              Unsubscribe anytime. By registering, you agree to our{' '}
              <Link
                target="_blank"
                href="https://www.growthday.com/terms"
                aria-label={i18n.t('sign-up.aria.terms-of-use')}
                onClick={() => handleLinkClick('terms')}
              >
                terms of use
              </Link>{' '}
              and{' '}
              <Link
                target="_blank"
                href="https://www.growthday.com/privacy"
                aria-label={i18n.t('sign-up.aria.privacy-policy')}
                onClick={() => handleLinkClick('privacy')}
              >
                privacy policy
              </Link>
              .
            </Trans>
          </Typography>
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
