'use client';

import { useRecaptcha } from '@/hooks/use-recaptcha';
import { generatePassword } from '../../utils/generate-password';
import { getAuthErrorMessage } from '../../utils/auth-error';
import { useCurrentLocale } from '@/i18n';
import { yupResolver } from '@hookform/resolvers/yup';
import { I18n } from '@lingui/core';
import { Trans } from '@lingui/macro';
import { useLingui } from '@lingui/react';
import { v4 as uuidV4 } from 'uuid';
import { useRouter } from 'next/navigation';
import Link from '@mui/material/Link';
import {
  signInWithRedirect,
  getCurrentUser,
  signUp,
  autoSignIn,
} from 'aws-amplify/auth';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useSnackbarStore } from '@/stores/use-snackbar-store';
import LoadingButton from '@mui/lab/LoadingButton';
import { GoogleLogo } from '@/assets/logos/google-logo';
import { FacebookLogo } from '@/assets/logos/facebook-logo';
import { FormContainer, TextFieldElement, useForm } from 'react-hook-form-mui';
import * as yup from 'yup';

type SignUpFormInput = {
  email: string;
};

function validationSchemaResolver(i18n: I18n) {
  const schema: yup.ObjectSchema<SignUpFormInput> = yup.object().shape({
    email: yup
      .string()
      .email(i18n.t('validations.invalid-email'))
      .required(i18n.t('validations.required')),
  });
  return yupResolver(schema);
}

export function SignUpForm() {
  const { recaptchaElement, isRecaptchaEnabled, executeRecaptcha } =
    useRecaptcha();
  const locale = useCurrentLocale();
  const router = useRouter();
  const { setIsOpen: setIsOpenSnackbar, create: createSnackbar } =
    useSnackbarStore();
  const { i18n } = useLingui();

  const formContext = useForm<SignUpFormInput>({
    defaultValues: {
      email: '',
    },
    resolver: validationSchemaResolver(i18n),
  });

  const handleSignUp = async (data: SignUpFormInput) => {
    try {
      analytics.track('Click', {
        element_id: 'sign-up-button',
        type: 'BUTTON'
      });
      setIsOpenSnackbar(false);

      const zoneinfo = Intl.DateTimeFormat().resolvedOptions().timeZone;

      const captcha = await executeRecaptcha();

      const { nextStep, isSignUpComplete } = await signUp({
        username: data.email,
        password: generatePassword(),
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

      if (isSignUpComplete && nextStep.signUpStep === 'COMPLETE_AUTO_SIGN_IN') {
        const { isSignedIn } = await autoSignIn();
        if (isSignedIn) {
          const { userId } = await getCurrentUser();
          analytics.identify(userId, { email: data.email });
          router.push('/plan');
        } else {
          throw new Error('login failed');
        }
      } else {
        throw new Error('signup failed');
      }
    } catch (error: any) {
      const message = getAuthErrorMessage({
        error,
        i18n,
        defaultMessage: i18n.t('auth-errors.signup-error'),
      });
      createSnackbar('error', message);
      if (error?.name === 'AutoSignInException') {
        router.push('/sign-in');
      }
    }
  };

  const handleSignUpWithGoogle = async () => {
    try {
      setIsOpenSnackbar(false);
      analytics.track('Click', {
        element_id: 'google-sign-up-button',
        type: 'BUTTON'
      });
      await signInWithRedirect({
        provider: 'Google',
      });
    } catch (e) {
      console.log('error: ', e);
      createSnackbar('error', i18n.t('error.something-went-wrong'));
    }
  };

  const handleSignUpWithFacebook = async () => {
    try {
      setIsOpenSnackbar(false);
      analytics.track('Click', {
        element_id: 'facebook-sign-up-button',
        type: 'BUTTON'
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
          <Trans id="sign-up.h1">What&apos;s your email</Trans>
        </Typography>
        <Typography color="text.secondary" variant="body2">
          <Trans id="sign-up.login-cta">
            Already have an account?{' '}
            <Link color="text.secondary" underline="always" href="/sign-in">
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
              onClick={() => {
                analytics.track('Click', {
                  element_id: 'email-input',
                  type: 'TEXT'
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
                >
                  terms of use
                </Link>{' '}
                and{' '}
                <Link
                  color="text.secondary"
                  underline="always"
                  href="https://growthday.com/privacy"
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
          >
            <Trans id="sign-up.sign-up-button">Sign Up</Trans>
          </LoadingButton>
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
          <Button
            data-testid="google-sign-up-button"
            id="google-sign-up-button"
            variant="outlined"
            size="large"
            fullWidth
            startIcon={<GoogleLogo />}
            sx={{
              borderColor: 'action.disabled',
              color: 'text.primary',
            }}
            onClick={handleSignUpWithGoogle}
          >
            <Trans id="sign-up.google-sign-up-button">
              Continue With Google
            </Trans>
          </Button>
          <Button
            data-testid="facebook-sign-up-button"
            id="facebook-sign-up-button"
            variant="outlined"
            size="large"
            fullWidth
            startIcon={<FacebookLogo />}
            sx={{
              borderColor: 'action.disabled',
              color: 'text.primary',
            }}
            onClick={handleSignUpWithFacebook}
          >
            <Trans id="sign-up.facebook-sign-up-button">
              Continue With Facebook
            </Trans>
          </Button>
        </Stack>
        {recaptchaElement}
      </FormContainer>
    </>
  );
}
