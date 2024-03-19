'use client';

import { LanguageSwitcher } from '@/components/language-switcher';
import { Trans } from '@lingui/macro';
import { useLingui } from '@lingui/react';
import { useState, useEffect } from 'react';
import { useForm, SubmitHandler } from 'react-hook-form';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { signIn, getCurrentUser } from 'aws-amplify/auth';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import InputAdornment from '@mui/material/InputAdornment';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import FacebookIcon from '@mui/icons-material/Facebook';
import GoogleIcon from '@mui/icons-material/Google';
import VisibilityIcon from '@mui/icons-material/VisibilityOutlined';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOffOutlined';
import logoWithText from '@/assets/images/logo-with-text.svg';
import { useSnackbarStore } from '@/stores/use-snackbar-store';

type SignInFormInputs = {
  email: string;
  password: string;
};

export default function SignInForm() {
  const router = useRouter();
  const [passwordVisible, setPasswordVisible] = useState(false);
  const { reset: resetSnackbar, create: createSnackbar } = useSnackbarStore();
  const analytics = typeof window !== 'undefined' ? window.analytics : null;

  const { i18n } = useLingui();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignInFormInputs>();
  const onSubmit: SubmitHandler<SignInFormInputs> = async (data) =>
    handleSignIn(data);

  const handleSignIn = async (data: SignInFormInputs) => {
    try {
      analytics?.track('Click', {
        id: 'Sign-In-Button',
        type: 'BUTTON',
        parent_id: 'Sign In Page',
        name: 'Sign In Button'
      });
      resetSnackbar();
      const { isSignedIn } = await signIn({
        username: data.email,
        password: data.password,
      });

      if (isSignedIn) {
        const { userId } = await getCurrentUser();
        analytics?.identify(userId);
        router.push('/');
      } else {
        throw new Error('login failed');
      }
    } catch (e: any) {
      let message;
      if (e.message === 'password is required to signIn') {
        message = i18n.t('sign-in.password-required');
      }
      if (e.message === 'username is required to signIn') {
        message = i18n.t('sign-in.username-required');
      }
      if (e.message === 'Incorrect username or password.') {
        message = i18n.t('sign-in.incorrect-username-password');
      }
      if (e.message === 'There is already a signed in user.') {
        message = i18n.t('sign-in.already-signed-in');
      }
      if (message) {
        createSnackbar('error', message);
      }
    }
  };

  useEffect(() => {
    if (analytics) {
      try {
        analytics.page('Sign In Page');

        analytics.track('Element Visible', {
          id: 'Email-Input',
          type: 'TEXT',
          parent_id: 'Sign In Page',
          title: i18n.t('sign-in.email-placeholder'),
        });

        analytics.track('Element Visible', {
          id: 'Password-Input',
          type: 'TEXT',
          parent_id: 'Sign In Page',
          title: i18n.t('sign-in.password-placeholder'),
        });

        analytics.track('Element Visible', {
          id: 'Sign-In-Button',
          type: 'BUTTON',
          parent_id: 'Sign In Page',
          title: i18n.t('sign-in.sign-in-button'),
        });

        analytics.track('Element Visible', {
          id: 'Google-Sign-In-Button',
          type: 'BUTTON',
          parent_id: 'Sign In Page',
          title: i18n.t('sign-in.google-sign-in-button'),
        });

        analytics.track('Element Visible', {
          id: 'Facebook-Sign-In-Button',
          type: 'BUTTON',
          parent_id: 'Sign In Page',
          title: i18n.t('sign-in.facebook-sign-in-button'),
        });
      } catch (e) {
        console.log(e);
      }
    }
  }, [analytics]);

  return (
    <>
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          flexGrow: 1,
          width: {
            xs: '100%',
            sm: '350px',
          },
        }}
      >
        <Image
          src={logoWithText}
          width="171"
          height="32"
          alt="GrowthDay logo"
          style={{
            marginBottom: '25px',
            marginTop: '35px',
          }}
        />

        <Typography
          variant="h5"
          component="h1"
          sx={{
            mb: 1,
            fontWeight: 500,
          }}
        >
          <Trans id="sign-in.h1">Log into your account</Trans>
        </Typography>

        <Typography
          variant="body2"
          sx={{
            mb: 3,
            color: 'rgba(0,0,0,0.6)',
          }}
        >
          <Trans id="sign-in.trial-cta">
            New to GrowthDay? <Link href="/tbd">Start your free trial</Link>
          </Trans>
        </Typography>

        <form onSubmit={handleSubmit(onSubmit)}>
          <TextField
            {...register('email', { required: true })}
            color={errors.email ? 'error' : undefined}
            label={
              errors.email
                ? i18n.t('sign-in.email-required-input-label')
                : undefined
            }
            id="Email-Input"
            type="email"
            placeholder={i18n.t('sign-in.email-placeholder')}
            sx={{
              mb: 2,
              width: '100%',
            }}
            onClick={() => {
              analytics?.track('Click', {
                id: 'Email-Input',
                type: 'TEXT',
                parent_id: 'Sign In Page',
                name: 'Email Input',
              });
            }}
          />

          <TextField
            {...register('password', { required: true })}
            color={errors.password ? 'error' : undefined}
            label={
              errors.password
                ? i18n.t('sign-in.password-required-input-label')
                : undefined
            }
            id="Password-Input"
            data-testid="Password-Input"
            type={passwordVisible ? 'text' : 'password'}
            placeholder={i18n.t('sign-in.password-placeholder')}
            sx={{
              mb: 2,
              width: '100%',
            }}
            onClick={() => {
              analytics?.track('Click', {
                id: 'Password-Input',
                type: 'TEXT',
                parent_id: 'Sign In Page',
                name: 'Password Input',
              });
            }}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  {passwordVisible ? (
                    <VisibilityIcon
                      id="visibility-icon"
                      sx={{ '&:hover': { cursor: 'pointer' }}}
                      onClick={() => setPasswordVisible(!passwordVisible)}
                    />
                  ) : (
                    <VisibilityOffIcon
                      id="visibility-off-icon"
                      sx={{ '&:hover': { cursor: 'pointer' }}}
                      onClick={() => setPasswordVisible(true)}
                    />
                  )}
                </InputAdornment>
              ),
            }}
          />

          <Typography
            variant="body2"
            sx={{
              mb: 4,
            }}
          >
            <Link
              style={{ color: 'black', fontWeight: '100' }}
              href="/forgot-password"
            >
              <Trans id="sign-in.forgot-password-link">
                Forgot your password?
              </Trans>
            </Link>
          </Typography>

          <Button
            id="Sign-In-Button"
            data-testid="Sign-In-Button"
            type="submit"
            variant="contained"
            size="large"
            sx={{
              textTransform: 'none',
              fontWeight: '400',
              width: '100%',
              borderRadius: '25px',
            }}
          >
            <Trans id="sign-in.sign-in-button">Log In</Trans>
          </Button>
        </form>

        <Stack direction="row" spacing={1} sx={{ my: 3 }}>
          <Box sx={{ py: '10px', flexGrow: 1 }}>
            <Divider />
          </Box>

          <Typography variant="body2" sx={{ fontWeight: '400' }}>
            <Trans id="sign-in.or">Or</Trans>
          </Typography>
          <Box sx={{ py: '10px', flexGrow: 1 }}>
            <Divider />
          </Box>
        </Stack>

        <Button
          data-testid="Google-Sign-In-Button"
          id="Google-Sign-In-Button"
          variant="outlined"
          size="large"
          sx={{
            textTransform: 'none',
            fontWeight: '400',
            color: 'black',
            mb: 2,
            width: '100%',
            borderRadius: '25px',
          }}
          startIcon={<GoogleIcon color="primary" />}
          onClick={() => {
            analytics?.track('Click', {
              id: 'Google-Sign-In-Button',
              type: 'BUTTON',
              parent_id: 'Sign In Page',
              name: 'Google Sign In Button',
            });
          }}
        >
          <Trans id="sign-in.google-sign-in-button">Continue With Google</Trans>
        </Button>

        <Button
          data-testid="Facebook-Sign-In-Button"
          id="Facebook-Sign-In-Button"
          variant="outlined"
          size="large"
          sx={{
            textTransform: 'none',
            fontWeight: '400',
            color: 'black',
            mb: 2,
            width: '100%',
            borderRadius: '25px',
          }}
          startIcon={<FacebookIcon color="primary" />}
          onClick={() => {
            analytics?.track('Click', {
              id: 'Facebook-Sign-In-Button',
              type: 'BUTTON',
              parent_id: 'Sign In Page',
              name: 'Facebook Sign In Button',
            });
          }}
        >
          <Trans id="sign-in.facebook-sign-in-button">
            Continue With Facebook
          </Trans>
        </Button>
      </Box>
      <Box
        sx={{
          display: 'flex',
          width: '100%',
          padding: '12px',
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <Typography
          sx={{
            fontWeight: '300',
            fontSize: '0.7em',
            justifySelf: 'flex-end',
          }}
        >
          <Trans id="sign-in.copyright">
            &copy; 2024 GrowthDay. All Rights Reserved.
          </Trans>
        </Typography>
        <LanguageSwitcher trackParentId="Sign In Page" />
      </Box>
    </>
  );
}
