'use client';

import { useState, useEffect } from 'react';
import { useForm, SubmitHandler } from 'react-hook-form';
import Image from 'next/image';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { signIn, getCurrentUser } from 'aws-amplify/auth';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import FormControl from '@mui/material/FormControl';
import InputAdornment from '@mui/material/InputAdornment';
import MenuItem from '@mui/material/MenuItem';
import Select, { SelectChangeEvent } from '@mui/material/Select';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import FacebookIcon from '@mui/icons-material/Facebook';
import GoogleIcon from '@mui/icons-material/Google';
import VisibilityIcon from '@mui/icons-material/VisibilityOutlined';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOffOutlined';
import logoWithText from '@/app/images/logoWithText.svg';
import i18n from '@/i18n';
import useRudderStackAnalytics from '@/app/hooks/useRudderAnalytics';
import useSnackbarStore from '@/app/stores/use-snackbar-store';

type SignInFormInputs = {
  email: string
  password: string
}

export default function SignInForm() {
  const router = useRouter();
  const params = useParams<{ lang: string }>();
  const [passwordVisible, setPasswordVisible] = useState(false);
  const lang = params.lang
  const t = i18n(lang);
  const analytics = useRudderStackAnalytics();
  const { reset: resetSnackbar, create: createSnackbar } = useSnackbarStore();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignInFormInputs>();
  const onSubmit: SubmitHandler<SignInFormInputs> = async (data) => handleSignIn(data);

  const handleLangChange = (event: SelectChangeEvent) => {
    analytics?.track('Click', {
      id: 'lang-select',
      type: 'BUTTON',
      parent_id: 'Sign In',
      title: t('sign-in', 'sign-in-button')
    });
    router.push(`/${event.target.value}/sign-in`);
  };

  const handleSignIn = async (data: SignInFormInputs) => {
    try {
      analytics?.track('Click', {
        id: 'sign-in-button',
        type: 'BUTTON',
        parent_id: 'Sign In Page',
        title: t('sign-in', 'sign-in-button') // TODO: Force en-US after i18n lands
      });
      resetSnackbar();
      const { isSignedIn } = await signIn({
        username: data.email,
        password: data.password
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
        message = t('sign-in', 'password-required');
      }
      if (e.message === 'username is required to signIn') {
        message = t('sign-in', 'username-required');
      }
      if (e.message === 'Incorrect username or password.') {
        message = t('sign-in', 'incorrect-username-password');
      }
      if (e.message === 'There is already a signed in user.') {
        message = t('sign-in', 'already-signed-in');
      }
      createSnackbar('error', message);
    }
  };

  useEffect(() => {
    if(analytics) {
      try {
        analytics.page('Sign In');

        analytics.track('Element Visible', {
          id: 'email-input',
          type: 'TEXT',
          parent_id: 'Sign In Page',
          title: t('sign-in', 'email-placeholder')
        });

        analytics.track('Element Visible', {
          id: 'password-input',
          type: 'TEXT',
          parent_id: 'Sign In Page',
          title: t('sign-in', 'password-placeholder')
        });

        analytics.track('Element Visible', {
          id: 'sign-in-button',
          type: 'BUTTON',
          parent_id: 'Sign In Page',
          title: t('sign-in', 'sign-in-button')
        });

        analytics.track('Element Visible', {
          id: 'google-sign-in-button',
          type: 'BUTTON',
          parent_id: 'Sign In Page',
          title: t('sign-in', 'google-sign-in-button')
        });

        analytics.track('Element Visible', {
          id: 'facebook-sign-in-button',
          type: 'BUTTON',
          parent_id: 'Sign In Page',
          title: t('sign-in', 'facebook-sign-in-button')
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
          p: 2,
          pb: 0,
          height: { xs: '75vh', md: '100vh' },
          flexDirection: 'column',
          justifyContent: {
            xs: 'flex-start',
          },
          alignItems: 'center',
        }}
      >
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
            width='171'
            height='32'
            alt='GrowthDay logo'
            style={{
              marginBottom: '25px',
              marginTop: '35px'
            }}
          />

          <Typography
            variant='h5'
            component='h1'
            sx={{
              mb: 1,
              fontWeight: 500,
            }}
          >
            {t('sign-in', 'h1')}
          </Typography>

          <Typography
            variant='body2'
            sx={{
              mb: 3,
              color: 'rgba(0,0,0,0.6)',
            }}
          >
            {t('sign-in', 'trial-cta')}&nbsp;
            <Link href='/tbd'>{t('sign-in', 'trial-cta-link')}</Link>
          </Typography>

          <form onSubmit={handleSubmit(onSubmit)}>
            <TextField
              {...register('email', { required: true })}
              data-testid="email-input"
              color={errors.email ? 'error' : undefined}
              label={errors.email ? t('sign-in', 'email-required-input-label') : undefined}
              id="email-input"
              type='email'
              placeholder={t('sign-in', 'email-placeholder')}
              sx={{
                mb: 2,
                width: '100%',
              }}
              onClick={() => {
                analytics?.track('Click', {
                  id: 'email-input',
                  type: 'TEXT',
                  parent_id: 'Sign In',
                  title: t('sign-in', 'email-placeholder')
                });
              }}
            />

            <TextField
              {...register('password', { required: true })}
              data-testid="password-input"
              color={errors.password ? 'error' : undefined}
              label={errors.password ? t('sign-in', 'password-required-input-label') : undefined}
              id="password-input"
              type={passwordVisible ? 'text' : 'password'}
              placeholder={t('sign-in', 'password-placeholder')}
              sx={{
                mb: 2,
                width: '100%',
              }}
              onClick={() => {
                analytics?.track('Click', {
                  id: 'password-input',
                  type: 'TEXT',
                  parent_id: 'Sign In',
                  title: t('sign-in', 'password-placeholder')
                });
              }}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    {passwordVisible ? (
                      <VisibilityIcon onClick={() => setPasswordVisible(false)} />
                    ) : (
                      <VisibilityOffIcon onClick={() => setPasswordVisible(true)}  />
                    )}
                  </InputAdornment>
                ),
              }}
            />

            <Typography
              variant='body2'
              sx={{
                mb: 4,
              }}
            >
              <Link style={{ color: 'black', fontWeight: '100' }} href='/forgot-password'>
                {t('sign-in', 'forgot-password-link')}
              </Link>
            </Typography>

            <Button
              id="sign-in-button"
              data-testid="sign-in-button"
              type="submit"
              variant='contained'
              size='large'
              sx={{
                textTransform: 'none',
                fontWeight: '400',
                width: '100%',
                borderRadius: '25px',
              }}
            >
              {t('sign-in', 'sign-in-button')}
            </Button>
          </form>

          <Stack direction='row' spacing={1} sx={{ my: 3 }}>
            <Box sx={{ py: '10px', flexGrow: 1 }}>
              <Divider />
            </Box>

            <Typography variant='body2' sx={{ fontWeight: '400' }}>
              {t('sign-in', 'or')}
            </Typography>
            <Box sx={{ py: '10px', flexGrow: 1 }}>
              <Divider />
            </Box>
          </Stack>

          <Button
            data-testid='google-sign-in-button'
            id="google-sign-in-button"
            variant='outlined'
            size='large'
            sx={{
              textTransform: 'none',
              fontWeight: '400',
              color: 'black',
              mb: 2,
              width: '100%',
              borderRadius: '25px',
            }}
            startIcon={<GoogleIcon color='primary' />}
            onClick={() => {
              analytics?.track('Click', {
                id: 'google-sign-in-button',
                type: 'BUTTON',
                parent_id: 'Sign In Page',
                title: t('sign-in', 'google-sign-in-button')
              });
            }}
          >
            {t('sign-in', 'google-sign-in-button')}
          </Button>

          <Button
            data-testid='facebook-sign-in-button'
            id="facebook-sign-in-button"
            variant='outlined'
            size='large'
            sx={{
              textTransform: 'none',
              fontWeight: '400',
              color: 'black',
              mb: 2,
              width: '100%',
              borderRadius: '25px',
            }}
            startIcon={<FacebookIcon color='primary' />}
            onClick={() => {
              analytics?.track('Click', {
                id: 'facebook-sign-in-button',
                type: 'BUTTON',
                parent_id: 'Sign In Page',
                title: t('sign-in', 'facebook-sign-in-button')
              });
            }}
          >
            {t('sign-in', 'facebook-sign-in-button')}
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
            &copy; {t('sign-in', 'copyright')}
          </Typography>
          <FormControl variant='standard' sx={{ m: 1 }}>
            <Select
              data-testid='lang-select'
              id='lang-select'
              sx={{
                fontWeight: '300',
                fontSize: '0.7em',
              }}
              disableUnderline
              value={lang}
              label={t('sign-in', 'language-dropdown-label')}
              onChange={handleLangChange}
            >
              <MenuItem value={'en-US'}>
                {t('sign-in', 'language-dropdown-en-US')}
              </MenuItem>
              <MenuItem value={'es-ES'}>
                {t('sign-in', 'language-dropdown-es-ES')}
              </MenuItem>
            </Select>
          </FormControl>
        </Box>
      </Box>
    </>
  )
}
