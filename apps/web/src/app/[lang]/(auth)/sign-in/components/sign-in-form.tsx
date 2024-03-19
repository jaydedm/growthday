'use client';

import { yupResolver } from '@hookform/resolvers/yup';
import { I18n } from '@lingui/core';
import { Trans } from '@lingui/macro';
import { useLingui } from '@lingui/react';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from '@mui/material/Link';
import { signInWithRedirect, signIn, getCurrentUser } from 'aws-amplify/auth';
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

type SignInFormInput = {
  email: string;
  password: string;
};

function validationSchemaResolver(i18n: I18n) {
  const schema: yup.ObjectSchema<SignInFormInput> = yup.object().shape({
    email: yup
      .string()
      .email(i18n.t('validations.invalidEmail'))
      .required(i18n.t('validations.required')),
    password: yup
      .string()
      .required(i18n.t('validations.required'))
      .matches(
        /^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9])(?=.*?[#?!@$%^&*-]).{8,}$/,
        i18n.t('validations.invalidPassword')
      ),
  });
  return yupResolver(schema);
}

export function SignInForm() {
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
        id: 'Sign-In-Button',
        type: 'BUTTON',
        parent_id: 'Sign In Page',
        name: 'Sign In Button',
      });
      setIsOpenSnackbar(false);
      const { isSignedIn } = await signIn({
        username: data.email,
        password: data.password,
        options: {
          authFlowType: 'USER_PASSWORD_AUTH',
        },
      });

      if (isSignedIn) {
        const { userId } = await getCurrentUser();
        analytics.identify(userId);
        router.push('/');
      } else {
        throw new Error('login failed');
      }
    } catch (e) {
      console.log('error: ', e);
      createSnackbar('error', i18n.t('sign-in.incorrect-username-password'));
    }
  };

  const handleSignInWithGoogle = async () => {
    try {
      setIsOpenSnackbar(false);
      analytics.track('Click', {
        id: 'Google-Sign-In-Button',
        type: 'BUTTON',
        parent_id: 'Sign In Page',
        name: 'Google Sign In Button',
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
        id: 'Facebook-Sign-In-Button',
        type: 'BUTTON',
        parent_id: 'Sign In Page',
        name: 'Facebook Sign In Button',
      });
      await signInWithRedirect({
        provider: 'Facebook',
      });
    } catch (e) {
      console.log('error: ', e);
      createSnackbar('error', i18n.t('error.something-went-wrong'));
    }
  };

  useEffect(() => {
    analytics.page('Sign In');
  }, []);

  return (
    <>
      <Stack spacing={0.5} direction="column">
        <Typography fontWeight="500" variant="h6">
          <Trans id="sign-in.h1">Log into your account</Trans>
        </Typography>
        <Typography color="text.secondary" variant="body2">
          <Trans id="sign-in.trial-cta">
            New to GrowthDay? <Link href="/sign-up">Start your free trial</Link>
          </Trans>
        </Typography>
      </Stack>
      <FormContainer formContext={formContext} onSuccess={handleSignIn}>
        <Stack spacing={4} direction="column">
          <Stack spacing={0} direction="column">
            <TextFieldElement
              data-testid="Email-Input"
              name="email"
              id="Email-Input"
              type="email"
              placeholder={i18n.t('sign-in.email-placeholder')}
              margin="normal"
              onClick={() => {
                analytics.track('Click', {
                  id: 'Email-Input',
                  type: 'TEXT',
                  parent_id: 'Sign In Page',
                  name: 'Email Input',
                });
              }}
            />
            <PasswordElement
              data-testid="Password-Input"
              name="password"
              id="Password-Input"
              placeholder={i18n.t('sign-in.password-placeholder')}
              margin="normal"
              onClick={() => {
                analytics.track('Click', {
                  id: 'Password-Input',
                  type: 'TEXT',
                  parent_id: 'Sign In Page',
                  name: 'Password Input',
                });
              }}
            />
            <Link variant="body2" href="/forgot-password">
              <Trans id="sign-in.forgot-password-link">
                Forgot your password?
              </Trans>
            </Link>
          </Stack>
          <LoadingButton
            loading={formContext.formState.isSubmitting}
            id="Sign-In-Button"
            data-testid="Sign-In-Button"
            type="submit"
            variant="contained"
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
            data-testid="Google-Sign-In-Button"
            id="Google-Sign-In-Button"
            variant="outlined"
            size="large"
            fullWidth
            startIcon={<GoogleLogo />}
            sx={{
              borderRadius: 6,
              borderColor: 'action.disabled',
              color: 'black',
            }}
            onClick={handleSignInWithGoogle}
          >
            <Trans id="sign-in.google-sign-in-button">
              Continue With Google
            </Trans>
          </Button>

          <Button
            data-testid="Facebook-Sign-In-Button"
            id="Facebook-Sign-In-Button"
            variant="outlined"
            size="large"
            fullWidth
            startIcon={<FacebookLogo />}
            sx={{
              borderRadius: 6,
              borderColor: 'action.disabled',
              color: 'black',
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
