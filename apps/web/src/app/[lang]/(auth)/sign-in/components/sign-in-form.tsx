'use client';

import { yupResolver } from '@hookform/resolvers/yup';
import { I18n } from '@lingui/core';
import { Trans } from '@lingui/macro';
import { useLingui } from '@lingui/react';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from '@mui/material/Link';
import { signInWithRedirect, signIn as amplifySignIn, getCurrentUser, confirmSignIn } from 'aws-amplify/auth';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useSnackbarStore } from '@/stores/use-snackbar-store';
import LoadingButton from '@mui/lab/LoadingButton';
import { GoogleLogo } from '@/assets/logos/google-logo';
import { FacebookLogo } from '@/assets/logos/facebook-logo';
import {
  FormContainer,
  PasswordElement,
  TextFieldElement,
  useForm,
} from 'react-hook-form-mui';
import * as yup from 'yup';
import { useAuthStore } from '@/stores/use-auth-store';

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
        /^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9])(?=.*?[#?!@$%^&*-]).{8,}$/,
        i18n.t('validations.invalid-password')
      ),
  });
  return yupResolver(schema);
}

export function SignInForm() {
  const { signIn } = useAuthStore();
  const router = useRouter();
  const { setIsOpen: setIsOpenSnackbar, create: createSnackbar } =
    useSnackbarStore();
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
        name: 'Log in',
      });
      setIsOpenSnackbar(false);
      
      let { isSignedIn, nextStep } = await amplifySignIn({
        username: data.email,
        password: data.password,
        options: {
          authFlowType: 'USER_PASSWORD_AUTH',
        },
      });

      if (nextStep.signInStep === 'CONFIRM_SIGN_IN_WITH_NEW_PASSWORD_REQUIRED') {
        isSignedIn = (await confirmSignIn({ challengeResponse: data.password })).isSignedIn;
      }

      if (isSignedIn) {
        const authUser = await getCurrentUser();
        signIn(authUser);
        analytics.identify(authUser.userId, { email: data.email });
        router.push('/');
      } else {
        throw new Error('login failed');
      }
    } catch (e) {
      console.log('error: ', e);
      createSnackbar(
        'error',
        i18n.t('auth-errors.incorrect-username-password-error')
      );
    }
  };

  const handleSignInWithGoogle = async () => {
    try {
      setIsOpenSnackbar(false);
      analytics.track('Click', {
        element_id: 'google-sign-in-button',
        type: 'BUTTON',
        name: 'Continue With Google',
      });
      await signInWithRedirect({
        provider: 'Google',
      });
    } catch (e) {
      console.log('error: ', e);
      createSnackbar('error', i18n.t('error.something-went-wrong'));
    }
  };

  const handleSignInWithFacebook = async () => {
    try {
      setIsOpenSnackbar(false);
      analytics.track('Click', {
        element_id: 'facebook-sign-in-button',
        type: 'BUTTON',
        name: 'Continue With Facebook',
      });
      await signInWithRedirect({
        provider: 'Facebook',
      });
    } catch (e) {
      console.log('error: ', e);
      createSnackbar('error', i18n.t('error.something-went-wrong'));
    }
  };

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
              onClick={() => {
                analytics.track('Click', {
                  element_id: 'free-trial-button',
                  type: 'BUTTON',
                  name: 'Start your free trial',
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
              onClick={() => {
                analytics.track('Click', {
                  element_id: 'email-input',
                  type: 'TEXT',
                  name: 'Email Address',
                });
              }}
            />
            <PasswordElement
              id="password-input"
              data-testid="password-input"
              name="password"
              placeholder={i18n.t('sign-in.password-placeholder')}
              margin="normal"
              onClick={() => {
                analytics.track('Click', {
                  element_id: 'password-input',
                  type: 'TEXT',
                  name: 'Password',
                });
              }}
            />
            <Link
              variant="body2"
              href="/forgot-password"
              onClick={() => {
                analytics.track('Click', {
                  element_id: 'forgot-password-button',
                  type: 'BUTTON',
                  name: 'Forgot password?',
                });
              }}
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

          <Button
            id="google-sign-in-button"
            data-testid="google-sign-in-button"
            variant="outlined"
            size="large"
            fullWidth
            startIcon={<GoogleLogo />}
            sx={{
              borderColor: 'action.disabled',
              color: 'text.primary',
            }}
            onClick={handleSignInWithGoogle}
          >
            <Trans id="sign-in.google-sign-in-button">
              Continue With Google
            </Trans>
          </Button>

          <Button
            id="facebook-sign-in-button"
            data-testid="facebook-sign-in-button"
            variant="outlined"
            size="large"
            fullWidth
            startIcon={<FacebookLogo />}
            sx={{
              borderColor: 'action.disabled',
              color: 'text.primary',
            }}
            onClick={handleSignInWithFacebook}
          >
            <Trans id="sign-in.facebook-sign-in-button">
              Continue With Facebook
            </Trans>
          </Button>
        </Stack>
      </FormContainer>
    </>
  );
}
