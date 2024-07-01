'use client';

import { yupResolver } from '@hookform/resolvers/yup';
import { I18n } from '@lingui/core';
import { Trans } from '@lingui/macro';
import { useLingui } from '@lingui/react';
import { signInWithRedirect } from 'aws-amplify/auth';
import jsCookie from 'js-cookie';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import Link from '@mui/material/Link';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { snackbarStore } from '@/stores/snackbar-store';
import LoadingButton from '@mui/lab/LoadingButton';
import facebookLogo from '@/assets/logos/facebook.webp';
import googleLogo from '@/assets/logos/google.webp';
import { FormContainer, TextFieldElement, useForm } from 'react-hook-form-mui';
import PasswordElement from '../../components/password-element';
import * as yup from 'yup';
import { authStore } from '@/stores/auth-store';
import outputs from '@/__generated__/amplify_outputs.json';

const identityProviders = outputs.auth.oauth.identity_providers;

type SignInFormInput = {
  email: string;
  password: string;
};

function validationSchemaResolver(i18n: I18n) {
  const schema: yup.ObjectSchema<SignInFormInput> = yup.object().shape({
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

export function SignInForm() {
  const router = useRouter();
  const { i18n } = useLingui();

  const formContext = useForm<SignInFormInput>({
    defaultValues: {
      email: '',
      password: '',
    },
    resolver: validationSchemaResolver(i18n),
  });

  const handleSignIn = async (data: SignInFormInput) => {
    try {
      analytics.track('Click', {
        element_id: 'sign-in-button',
        type: 'BUTTON',
      });
      snackbarStore.set.close();

      let { isSignedIn } = await authStore.set.signIn({
        username: data.email,
        password: data.password,
      });

      if (isSignedIn) {
        router.replace(jsCookie.get('redirect-url') || '/');
      } else {
        throw new Error('login failed');
      }
    } catch (e) {
      console.log('error: ', e);
      snackbarStore.set.create(
        'error',
        i18n.t('auth-errors.incorrect-username-password-error')
      );
    }
  };

  const handleSignInWithGoogle = async () => {
    try {
      snackbarStore.set.close();
      analytics.track('Click', {
        element_id: 'google-sign-in-button',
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

  const handleSignInWithFacebook = async () => {
    try {
      snackbarStore.set.close();
      analytics.track('Click', {
        element_id: 'facebook-sign-in-button',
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
          <Trans id="sign-in.h1">Log into your account</Trans>
        </Typography>
        <Typography color="text.secondary" variant="body2">
          <Trans id="sign-in.trial-cta">
            New to GrowthDay?{' '}
            <Link
              id="free-trial-button"
              data-testid="free-trial-button"
              href="/sign-up"
              color="text.secondary"
              underline="always"
              onClick={() => {
                analytics.track('Click', {
                  element_id: 'free-trial-button',
                  type: 'BUTTON',
                });
              }}
            >
              Start your free trial
            </Link>
          </Trans>
        </Typography>
      </Stack>
      <FormContainer formContext={formContext} onSuccess={handleSignIn}>
        <Stack spacing={4} direction="column">
          <Stack spacing={0} direction="column">
            <TextFieldElement
              id="email-input"
              data-testid="email-input"
              name="email"
              type="email"
              placeholder={i18n.t('sign-in.email-placeholder')}
              margin="normal"
              aria-label={i18n.t('sign-in.email-placeholder')}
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
              placeholder={i18n.t('sign-in.password-placeholder')}
              margin="normal"
              required
              onClick={() => {
                analytics.track('Click', {
                  element_id: 'password-input',
                  type: 'TEXT',
                });
              }}
            />
            <Link
              variant="body2"
              color="text.secondary"
              underline="always"
              href="/forgot-password"
              onClick={() => {
                analytics.track('Click', {
                  element_id: 'forgot-password-button',
                  type: 'BUTTON',
                });
              }}
              sx={{ alignSelf: 'flex-start' }}
            >
              <Trans id="sign-in.forgot-password-link">
                Forgot your password?
              </Trans>
            </Link>
          </Stack>
          <LoadingButton
            id="sign-in-button"
            data-testid="sign-in-button"
            loading={formContext.formState.isSubmitting}
            type="submit"
            size="large"
            fullWidth
            sx={{ borderRadius: 6 }}
          >
            <Trans id="sign-in.sign-in-button">Log In</Trans>
          </LoadingButton>

          {(isGoogleAuthEnabled || isFacebookAuthEnabled) && (
            <Stack direction="row" spacing={1} my={3}>
              <Box py={1.25} flex={1}>
                <Divider />
              </Box>
              <Typography color="text.secondary" px={1} variant="body2">
                <Trans id="sign-in.or">Or</Trans>
              </Typography>
              <Box py={1.25} flex={1}>
                <Divider />
              </Box>
            </Stack>
          )}

          {isGoogleAuthEnabled && (
            <Button
              id="google-sign-in-button"
              data-testid="google-sign-in-button"
              variant="outlined"
              size="large"
              fullWidth
              startIcon={
                <Image
                  width={20}
                  height={20}
                  src={googleLogo}
                  alt={i18n.t('sign-in.google-logo')}
                />
              }
              sx={{
                borderColor: 'action.disabled',
                color: 'text.primary',
              }}
              onClick={handleSignInWithGoogle}
              aria-label={i18n.t('sign-in.google-sign-in-button')}
            >
              <Trans id="sign-in.google-sign-in-button">
                Continue With Google
              </Trans>
            </Button>
          )}

          {isFacebookAuthEnabled && (
            <Button
              id="facebook-sign-in-button"
              data-testid="facebook-sign-in-button"
              variant="outlined"
              size="large"
              fullWidth
              startIcon={
                <Image
                  width={20}
                  height={20}
                  src={facebookLogo}
                  alt={i18n.t('sign-in.facebook-logo')}
                />
              }
              sx={{
                borderColor: 'action.disabled',
                color: 'text.primary',
              }}
              onClick={handleSignInWithFacebook}
              aria-label={i18n.t('sign-in.facebook-sign-in-button')}
            >
              <Trans id="sign-in.facebook-sign-in-button">
                Continue With Facebook
              </Trans>
            </Button>
          )}
        </Stack>
      </FormContainer>
    </>
  );
}
