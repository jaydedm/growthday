'use client'

import Link from 'next/link';
import Image from 'next/image';
import { useParams } from 'next/navigation';
import { useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import GoogleIcon from '@mui/icons-material/Google';
import FacebookIcon from '@mui/icons-material/Facebook';
import i18n from '@/i18n';

export default function SignIn() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const params = useParams<{ lang: string }>();
  const t = i18n(params.lang);
  return (
    <main>
      <Grid container>
        <Grid item xs={12} md={5} lg={4} sx={{ height: '100vh' }}>
          <Box
            sx={{
              height: '100vh',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: {
                xs: 'flex-start',
                sm: 'center'
              },
              alignItems: 'center',
              borderRight: '1px solid #999'
            }}
          >
            <Box
              sx={{
                p: 2,
                justifySelf: {
                  xs: 'flex-start',
                },
                width: {
                  xs: '100%',
                  sm: '350px'
                }
              }}
            >
              <Typography
                variant="h5"
                component="h1"
                sx={{
                  mt: {
                    xs: '0px',
                    sm: '100px'
                  },
                  mb: 1,
                  fontWeight: 500
                }}
              >
                {t('sign-in', 'h1')}
              </Typography>
              <Typography
                variant="body2"
                sx={{
                  mb: 3,
                  color: 'rgba(0,0,0,0.6)'
                }}
              >
                {t('sign-in', 'trial-cta-text')}&nbsp;
                <Link href="/tbd">{t('sign-in', 'trial-cta-link-text')}</Link>
              </Typography>

              <TextField
                type="email"
                placeholder={t('sign-in', 'email-placeholder')}
                sx={{
                  mb: 2,
                  width: '100%'
                }}
                value={email}
                onChange={e => setEmail(e.target.value)}
              />

              <TextField
                type="password"
                placeholder={t('sign-in', 'password-placeholder')}
                sx={{
                  mb: 2,
                  width: '100%'
                }}
                value={password}
                onChange={e => setPassword(e.target.value)}
              />

              <Typography
                variant="body2"
                sx={{
                  mb: 4
                }}
              >
                <Link href="/foo">
                  {t('sign-in', 'forgot-password-link')}
                </Link>
              </Typography>

              <Button
                variant="contained"
                size="large"
                sx={{
                  width: '100%',
                  borderRadius: '25px'
                }}
              >
                {t('sign-in', 'login-button')}
              </Button>

              <Stack direction="row" spacing={1} sx={{ my: 3 }}>
                <Box sx={{ py: '10px', flexGrow: 1 }}>
                  <Divider />
                </Box>

                <Typography variant="body2" sx={{ fontWeight: '400' }}>
                  {t('sign-in', 'or')}
                </Typography>
                <Box sx={{ py: '10px', flexGrow: 1 }}>
                  <Divider />
                </Box>
              </Stack>

              <Button
                variant="outlined"
                size="large"
                sx={{
                  mb: 2,
                  width: '100%',
                  borderRadius: '25px'
                }}
                startIcon={<GoogleIcon />}
              >
                {t('sign-in', 'google-button')}
              </Button>

              <Button
                variant="outlined"
                size="large"
                sx={{
                  mb: 2,
                  width: '100%',
                  borderRadius: '25px'
                }}
                startIcon={<FacebookIcon />}
              >
                {t('sign-in', 'facebook-button')}
              </Button>
            </Box>

            <Box
              sx={{
                width: '100%',
                display: 'flex',
                flexDirection: 'column',
                flexGrow: 1,
              }}
            >
              {/* <Box sx={{ display: 'flex', flexDirection: 'row', justifySelf: 'flex-end' }}> */}
              <Box sx={{ flexGrow: 1 }} />
              <Box sx={{ p: 1, display: 'flex', flexDirection: 'row' }}>
                <Typography sx={{ fontWeight: '300', fontSize: '0.7em', justifySelf: 'flex-end' }}>
                  &copy; {t('sign-in', 'copyright')}
                </Typography>
                <Box sx={{ flexGrow: 1 }} />
              </Box>
              {/* </Box> */}
            </Box>
          </Box>


        </Grid>
        <Grid item xs={12} md={7} lg={8} sx={{ height: '100vh' }}>
          <Box
            sx={{
              position: 'relative',
              height: '100vh',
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
                backgroundImage: 'linear-gradient(to top, rgba(0, 0, 0, 0), rgba(0, 0, 0, 0))',
                zIndex: 1,
              }
            }}
          >
            <Image
              fill
              alt="GrowthDay Sign In Image"
              src="https://img1.beachbodyimages.com/teambeachbody/image/upload/f_auto,q_auto:eco,w_auto/Teambeachbody/shared_assets/Shop/GrowthDay/Products/grow-pdp-930-960-en-us-092923.png"
            // style={{ objectFit: "cover" }}
            />
          </Box>
        </Grid>
      </Grid>
    </main>
  );
}
