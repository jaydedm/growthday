'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { signIn, getCurrentUser } from 'aws-amplify/auth';
import Fab from '@mui/material/Fab';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Snackbar from '@mui/material/Snackbar';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import CloseIcon from '@mui/icons-material/Close';
import GoogleIcon from '@mui/icons-material/Google';
import FacebookIcon from '@mui/icons-material/Facebook';
import MenuItem from '@mui/material/MenuItem';
import FormControl from '@mui/material/FormControl';
import Select, { SelectChangeEvent } from '@mui/material/Select';
import i18n from '@/i18n';
import logoWithText from './logoWithText.svg';
import { useState } from 'react';
import { useParams } from 'next/navigation';

export default function SignIn() {
  const router = useRouter();
  const params = useParams<{ lang: string }>();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [lang, setLang] = useState(params.lang);
  const images = [
    'https://s3-alpha-sig.figma.com/img/5077/b0a9/f2a5c92e20501ed74773f26d0c7bc9dd?Expires=1710115200&Key-Pair-Id=APKAQ4GOSFWCVNEHN3O4&Signature=kpvdCS9hfTZkNuNNOGotTWsOmWcxaYr3GGo0yAjcH3rjSl~LPddDbsqkRV6nThgJLQrD93CnX2vtyKotdLj5D176-AwdUljYUynnDu2OCJ0A3ELrPqAk0XQOxBh7VbgDkIXYTw1IP6tJjYAzqCHB5ZyD0c74H3O-pl1klcp~rvtRTqlE6LBcTKOvVzIY6B5AFk8MsNXnNrfzZM~Alzfy5DfjU1JzeLtxnYB-n57EjW3rncphCaG6w5IOln-0Ih6afCV4dLSGdvp6rUqgC8tLAFXnLxhzZ6HrRPe0IkYRd8hB32ni9eI7fUuC9YX1JOPwE90rn37rkQ7pxw4ltnSo7g__',
    'https://s3-alpha-sig.figma.com/img/4a92/e2fe/83a84c3aaaacba58b59ebfd028b7bae0?Expires=1710115200&Key-Pair-Id=APKAQ4GOSFWCVNEHN3O4&Signature=KglGpkBCwNNaFvalzaNabZeQDpMT2a78IXVuCRCr8nFMi7KOiixIVfU8z2T9Anb~~4kUs6iWvM5YGJnmAtgMVmBVJ9Ujw~PehQD9RL1u~yj0FYrtUfe9qfPOGUBXcHja1tlhh5uGVQlEe5Kshx~aHI6oLyNfKmnqKLrsqaqlOXCTIuPMPKh2ID9IOJbRPoJ5O0E1Nj0QD4rKzFRdqN0OicMD6K2osZi1KLM22U4ZXfKl9~vLbpb4AHefYGE2Iz4wkxSOkfzta-p6BR3GiSQEymXGXdgZkl~uLTUFKTuvfDJcs2nMqXk2wMQj~ic6RcNV7t~fUj-sRLG1YTemOH5Zrg__',
    'https://img1.beachbodyimages.com/teambeachbody/image/upload/f_auto,q_auto:eco,w_auto/Teambeachbody/shared_assets/Shop/GrowthDay/Products/grow-pdp-930-960-en-us-092923.png',
  ];
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [snackbarSeverity, setSnackbarSeverity] = useState('success');
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const t = i18n(lang);

  const handleLangChange = (event: SelectChangeEvent) => {
    setLang(event.target.value);
    router.push(`/${event.target.value}/sign-in`);
  };

  const handleSignIn = async () => {
    try {
      setSnackbarOpen(false);
      setSnackbarMessage('');
      const { isSignedIn, nextStep } = await signIn({
        username: email,
        password,
      });
      if (isSignedIn) {
        const { signInDetails } = await getCurrentUser();
        const username = signInDetails?.loginId;
        setSnackbarSeverity('success');
        setSnackbarMessage(`${username} ${t('sign-in', 'is-signed-in')}`);
        setSnackbarOpen(true);
        router.push('/');
      } else {
        console.log('login not complete error: ', nextStep);
        if (nextStep.signInStep === 'CONFIRM_SIGN_IN_WITH_NEW_PASSWORD_REQUIRED') {
          throw new Error('password reset is required to signIn')
        } else {
          throw new Error('login failed');
        }
      }
    } catch (e: any) {
      console.log(e.message);
      if (e.message === 'password is required to signIn') {
        setSnackbarMessage(`${t('sign-in', 'password-required')}`);
      }
      if (e.message === 'username is required to signIn') {
        setSnackbarMessage(t('sign-in', 'username-required'));
      }
      if (e.message === 'Incorrect username or password.') {
        setSnackbarMessage(t('sign-in', 'incorrect-username-password'));
      }
      if (e.message === 'There is already a signed in user.') {
        setSnackbarMessage(t('sign-in', 'already-signed-in'));
      }
      if (e.message === ('password reset is required to signIn')) {
        setSnackbarMessage(`${t('sign-in', 'password-reset-required')}`);
      }
      setSnackbarSeverity('error');
      setSnackbarOpen(true);
    }
  };

  const handleSnackbarClose = (
    event: React.SyntheticEvent | Event,
    reason?: string
  ) => {
    if (reason === 'clickaway') {
      return;
    }
    setSnackbarOpen(false);
  };

  const snackbarAction = (
    <>
      <IconButton
        size='small'
        aria-label='close'
        color='inherit'
        onClick={handleSnackbarClose}
      >
        <CloseIcon fontSize='small' />
      </IconButton>
    </>
  );

  return (
    <main>
      <Grid container>
        <Grid
          item
          xs={12}
          md={5}
          sx={{ height: { xs: '75vh', md: '100vh' }, order: { xs: 2, md: 1 } }}
        >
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
                style={{ marginBottom: '25px' }}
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

              <TextField
                data-testid="email-input"
                type='email'
                placeholder={t('sign-in', 'email-placeholder')}
                sx={{
                  mb: 2,
                  width: '100%',
                }}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />

              <TextField
                data-testid="password-input"
                type='password'
                placeholder={t('sign-in', 'password-placeholder')}
                sx={{
                  mb: 2,
                  width: '100%',
                }}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />

              <Typography
                variant='body2'
                sx={{
                  mb: 4,
                }}
              >
                <Link style={{ color: 'black', fontWeight: '100' }} href='/foo'>
                  {t('sign-in', 'forgot-password-link')}
                </Link>
              </Typography>

              <Button
                data-testid="sign-in-button"
                variant='contained'
                size='large'
                sx={{
                  textTransform: 'none',
                  fontWeight: '400',
                  width: '100%',
                  borderRadius: '25px',
                }}
                onClick={handleSignIn}
              >
                {t('sign-in', 'login-button')}
              </Button>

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
              >
                {t('sign-in', 'google-button')}
              </Button>

              <Button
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
              >
                {t('sign-in', 'facebook-button')}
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
                  sx={{
                    fontWeight: '300',
                    fontSize: '0.7em',
                  }}
                  disableUnderline
                  id='lang-select'
                  value={lang}
                  label='lang'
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
        </Grid>
        <Grid item xs={12} md={7} sx={{ order: { xs: 1, md: 2 } }}>
          <Box
            sx={{
              height: {
                xs: '400px',
                md: '100vh',
              },
              position: 'relative',
              display: 'flex',
              p: '1em',
              pl: { xs: '1em', md: '0em' },
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            <Fab
              sx={{
                display: { xs: 'none', md: 'flex' },
                color: 'white',
                '&:hover': {
                  color: 'black',
                },
                border: '0.5px solid white',
                backgroundColor: 'transparent',
                position: 'absolute',
                top: 0,
                right: 0,
                mt: 6,
                mr: 5,
              }}
              aria-label='add'
              onClick={() => {
                setCurrentImageIndex((prevIndex) => {
                  return (prevIndex + 1) % images.length;
                });
              }}
            >
              <ArrowForwardIcon />
            </Fab>
            <Fab
              sx={{
                display: { xs: 'none', md: 'flex' },
                color: 'white',
                '&:hover': {
                  color: 'black',
                },
                border: '0.5px solid white',
                backgroundColor: 'transparent',
                position: 'absolute',
                top: 0,
                right: 0,
                mt: 6,
                mr: 14,
              }}
              aria-label='add'
              onClick={() => {
                setCurrentImageIndex((prevIndex) => {
                  return (prevIndex - 1 + images.length) % images.length;
                });
              }}
            >
              <ArrowBackIcon />
            </Fab>
            <Box
              sx={{
                display: 'flex',
                p: 4,
                flexDirection: 'column',
                justifyContent: 'flex-end',
                color: 'white',
                minHeight: '100%',
                minWidth: '100%',
                borderRadius: '25px',
                background: `url(${images[currentImageIndex]}) no-repeat center top`,
                backgroundSize: 'cover',
              }}
            >
              <Box
                sx={{
                  display: { xs: 'none', md: 'flex' },
                  flexDirection: 'column',
                  gap: 4,
                }}
              >
                <Typography variant='h5' sx={{ fontWeight: 'light' }}>
                  {t('sign-in', 'caption-placeholder')}
                </Typography>
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <Typography color='#FF770E'>Brendon Burchard</Typography>
                  <Divider sx={{ border: '0.01em solid grey', my: 0.5 }} />
                  <Typography
                    sx={{
                      color: 'rgba(255, 255, 255, 0.5)',
                      fontStyle: 'italic',
                    }}
                  >
                    {t('sign-in', 'caption-author-placeholder')}
                  </Typography>
                </Box>
              </Box>
            </Box>
          </Box>
        </Grid>
      </Grid>
      <Snackbar
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
        open={snackbarOpen}
        autoHideDuration={10000}
        onClose={handleSnackbarClose}
        message={snackbarMessage}
        action={snackbarAction}
      >
        <Alert
          data-testid="alert"
          onClose={handleSnackbarClose}
          severity={snackbarSeverity as any}
          variant='filled'
          sx={{ width: '100%' }}
        >
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </main>
  );
}
