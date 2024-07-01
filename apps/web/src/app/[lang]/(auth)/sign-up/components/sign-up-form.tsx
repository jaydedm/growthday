'use client';

import outputs from '@/__generated__/amplify_outputs.json';
import { useRecaptcha } from '@/hooks/use-recaptcha';
import { autoSignIn, signInWithRedirect, signUp } from 'aws-amplify/auth';
import jsCookie from 'js-cookie';
import Image from 'next/image';
import { v4 as uuidV4 } from 'uuid';
import { getAuthErrorMessage } from '../../utils/auth-error';
import { useCurrentLocale } from '@/i18n';
import { yupResolver } from '@hookform/resolvers/yup';
import { I18n } from '@lingui/core';
import { Trans } from '@lingui/macro';
import { useLingui } from '@lingui/react';
import { useRouter } from 'next/navigation';
import Link from '@mui/material/Link';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { snackbarStore } from '@/stores/snackbar-store';
import LoadingButton from '@mui/lab/LoadingButton';
import googleLogo from '@/assets/logos/google.webp';
import facebookLogo from '@/assets/logos/facebook.webp';
import { FormContainer, TextFieldElement, useForm } from 'react-hook-form-mui';
import PasswordElement from '../../components/password-element';
import * as yup from 'yup';

const identityProviders = outputs.auth.oauth.identity_providers;

type SignUpFormInput = {
  email: string;
  password: string;
};

function validationSchemaResolver(i18n: I18n) {
  const schema: yup.ObjectSchema<SignUpFormInput> = yup.object().shape({
    email: yup
      .string()
      .email(i18n.t('validations.invalid-email'))
      .required(i18n.t('validations.required')),
    password: yup
      .string()
      .required(i18n.t('validations.required'))
      .matches(
        /^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9])(?=.*?[!@#$%^&*()_+\-=\[\]{}|;:'",.<>\/?]).{8,}$/,
        i18n.t('validations.invalid-password')
      ),
  });
  return yupResolver(schema);
}

export function SignUpForm() {
  const { recaptchaElement, isRecaptchaEnabled, executeRecaptcha } =
    useRecaptcha();
  const locale = useCurrentLocale();
  const router = useRouter();
  const { i18n } = useLingui();

  const formContext = useForm<SignUpFormInput>({
    defaultValues: {
      email: '',
    },
    resolver: validationSchemaResolver(i18n),
  });

  const handleSignUp = async (data: SignUpFormInput) => {
    let redirectUrl = jsCookie.get('redirect-url');
    try {
      analytics.track('Click', {
        element_id: 'sign-up-button',
        type: 'BUTTON',
      });
      snackbarStore.set.close();

      const captcha = await executeRecaptcha();

      const zoneinfo = Intl.DateTimeFormat().resolvedOptions().timeZone;

      const signUpOutput = await signUp({
        username: data.email,
        password: data.password,
        options: {
          autoSignIn: true,
          userAttributes: {
            email: data.email,
            zoneinfo,
            locale,
            'custom:uuid': uuidV4(),
          },
          validationData: {
            captcha,
          },
          clientMetadata: {
            ...(!isRecaptchaEnabled ? { bypassCaptcha: 'true' } : {}),
          },
        },
      });

      if (signUpOutput.nextStep.signUpStep === 'COMPLETE_AUTO_SIGN_IN') {
        const signInOutput = await autoSignIn();
        if (!redirectUrl) {
          redirectUrl = signInOutput.isSignedIn ? '/plan' : '/sign-in';
        }
        router.push(redirectUrl);
      } else {
        throw new Error('signup failed');
      }
    } catch (error: any) {
      const message = getAuthErrorMessage({
        error,
        i18n,
        defaultMessage: i18n.t('auth-errors.signup-error'),
      });
      snackbarStore.set.create('error', message);
      if (error?.name === 'AutoSignInException') {
        router.push('/sign-in');
      }
    }
  };

  const handleSignUpWithGoogle = async () => {
    try {
      snackbarStore.set.close();
      analytics.track('Click', {
        element_id: 'google-sign-up-button',
        type: 'BUTTON',
      });
      await signInWithRedirect({
        provider: 'Google',
      });
    } catch (e) {
      console.log('error: ', e);
      snackbarStore.set.create('error', i18n.t('error.something-went-wrong'));
    }
  };

  const handleSignUpWithFacebook = async () => {
    try {
      snackbarStore.set.close();
      analytics.track('Click', {
        element_id: 'facebook-sign-up-button',
        type: 'BUTTON',
      });
      await signInWithRedirect({
        provider: 'Facebook',
      });
    } catch (e) {
      console.log('error: ', e);
      snackbarStore.set.create('error', i18n.t('error.something-went-wrong'));
    }
  };

  const isGoogleAuthEnabled = identityProviders.includes('GOOGLE');
  const isFacebookAuthEnabled = identityProviders.includes('FACEBOOK');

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
              onClick={() => {
                analytics.track('Click', {
                  element_id: 'email-input',
                  type: 'TEXT',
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
                  color="text.secondary"
                  underline="always"
                  href="https://growthday.com/terms"
                  aria-label={i18n.t('sign-up.aria.terms-of-use')}
                >
                  terms of use
                </Link>{' '}
                and{' '}
                <Link
                  color="text.secondary"
                  underline="always"
                  href="https://growthday.com/privacy"
                  aria-label={i18n.t('sign-up.aria.privacy-policy')}
                >
                  privacy policy
                </Link>
                .
              </Trans>
            </Typography>
          </Stack>
          <LoadingButton
            loading={formContext.formState.isSubmitting}
            id="sign-up-button"
            data-testid="sign-up-button"
            type="submit"
            size="large"
            fullWidth
            aria-label={i18n.t('sign-up.sign-up-button')}
          >
            <Trans id="sign-up.sign-up-button">Sign Up</Trans>
          </LoadingButton>
          {(isGoogleAuthEnabled || isFacebookAuthEnabled) && (
            <Stack direction="row" spacing={1} my={3}>
              <Box py={1.25} flex={1}>
                <Divider />
              </Box>
              <Typography color="text.secondary" px={1} variant="body2">
                <Trans id="sign-up.or">Or</Trans>
              </Typography>
              <Box py={1.25} flex={1}>
                <Divider />
              </Box>
            </Stack>
          )}
          {isGoogleAuthEnabled && (
            <Button
              data-testid="google-sign-up-button"
              id="google-sign-up-button"
              variant="outlined"
              size="large"
              fullWidth
              startIcon={
                <Image
                  width={20}
                  height={20}
                  src={googleLogo}
                  alt={i18n.t('sign-up.google-logo')}
                />
              }
              sx={{
                borderColor: 'action.disabled',
                color: 'text.primary',
              }}
              onClick={handleSignUpWithGoogle}
              aria-label={i18n.t('sign-up.google-sign-up-button')}
            >
              <Trans id="sign-up.google-sign-up-button">
                Continue With Google
              </Trans>
            </Button>
          )}

          {isFacebookAuthEnabled && (
            <Button
              data-testid="facebook-sign-up-button"
              id="facebook-sign-up-button"
              variant="outlined"
              size="large"
              fullWidth
              startIcon={
                <Image
                  width={20}
                  height={20}
                  src={facebookLogo}
                  alt={i18n.t('sign-up.facebook-logo')}
                />
              }
              sx={{
                borderColor: 'action.disabled',
                color: 'text.primary',
              }}
              onClick={handleSignUpWithFacebook}
              aria-label={i18n.t('sign-up.facebook-sign-up-button')}
            >
              <Trans id="sign-up.facebook-sign-up-button">
                Continue With Facebook
              </Trans>
            </Button>
          )}
        </Stack>
        {recaptchaElement}
      </FormContainer>
    </>
  );
}
