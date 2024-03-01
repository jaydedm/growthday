'use client';

import Link from 'next/link';
import Image from 'next/image';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import GoogleIcon from '@mui/icons-material/Google';
import FacebookIcon from '@mui/icons-material/Facebook';
import MenuItem from '@mui/material/MenuItem';
import FormControl from '@mui/material/FormControl';
import Select, { SelectChangeEvent } from '@mui/material/Select';
import i18n from '@/i18n';
import logoWithText from './logoWithText.svg';
import { useState } from 'react';
import { useParams } from 'next/navigation';
import navigate from '@/app/actions/navigate';

export default function SignIn() {
  const params = useParams<{ lang: string }>();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [lang, setLang] = useState(params.lang);

  const t = i18n(lang);

  const handleLangChange = (event: SelectChangeEvent) => {
    setLang(event.target.value);
    navigate(`/${event.target.value}/sign-in`);
  };

  return (
    <main>
      <Grid container>
        <Grid
          item
          xs={12}
          md={5}
          lg={4}
          sx={{ height: { xs: '75vh', md: '100vh' }, order: { xs: 2, md: 1 } }}
        >
          <Box
            sx={{
              height: { xs: '75vh', md: '100vh' },
              display: 'flex',
              flexDirection: 'column',
              justifyContent: {
                xs: 'flex-start',
                sm: 'center',
              },
              alignItems: 'center',
              borderRight: '1px solid #999',
            }}
          >
            <Box
              sx={{
                p: 2,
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
                style={{ marginTop: '60px', marginBottom: '25px' }}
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
                {t('sign-in', 'trial-cta-text')}&nbsp;
                <Link href='/tbd'>{t('sign-in', 'trial-cta-link-text')}</Link>
              </Typography>

              <TextField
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
                variant='contained'
                size='large'
                sx={{
                  textTransform: 'none',
                  fontWeight: '400',
                  width: '100%',
                  borderRadius: '25px',
                }}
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

            <Box sx={{ flexGrow: 1, display: { xs: 'none', md: 'block' } }} />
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
        <Grid
          item
          xs={12}
          md={7}
          lg={8}
          sx={{ height: { xs: '50vh', md: '100vh' }, order: { xs: 1, md: 2 } }}
        >
          <Box
            sx={{
              position: 'relative',
              height: { xs: '50vh', md: '100vh' },
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
              '&::before': {
                content: '""',
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                backgroundImage:
                  'linear-gradient(to top, rgba(0, 0, 0, 0), rgba(0, 0, 0, 0))',
                zIndex: 1,
              },
            }}
          >
            <Image
              priority
              fill
              alt='GrowthDay Sign In Image'
              src='https://img1.beachbodyimages.com/teambeachbody/image/upload/f_auto,q_auto:eco,w_auto/Teambeachbody/shared_assets/Shop/GrowthDay/Products/grow-pdp-930-960-en-us-092923.png'
            />
          </Box>
        </Grid>
      </Grid>
    </main>
  );
}
