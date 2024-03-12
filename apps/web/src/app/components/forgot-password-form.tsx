'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { useRouter, useParams } from 'next/navigation';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import FormControl from '@mui/material/FormControl';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import MenuItem from '@mui/material/MenuItem';
import Select, { SelectChangeEvent } from '@mui/material/Select';
import Snackbar from '@mui/material/Snackbar';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import CloseIcon from '@mui/icons-material/Close';
import VisibilityIcon from '@mui/icons-material/VisibilityOutlined';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOffOutlined';
import logoWithText from '@/app/images/logoWithText.svg';
import i18n from '@/i18n';
import useRudderStackAnalytics from '@/app/hooks/useRudderAnalytics';
import {
  resetPassword,
  type ResetPasswordOutput,
  confirmResetPassword,
} from 'aws-amplify/auth';
import Link from 'next/link';

export default function ForgotPasswordForm() {
  const router = useRouter();
  const params = useParams<{ lang: string }>();
  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState<string>('');
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [confirmNewPassword, setConfirmNewPassword] = useState<string>('');
  const [confirmationCodeSent, setConfirmationCodeSent] =
    useState<boolean>(false);
  const [confirmationCode, setConfirmationCode] = useState<string>('');
  const [snackbarSeverity, setSnackbarSeverity] = useState('success');
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const lang = params.lang;
  const t = i18n(lang);
  const analytics = useRudderStackAnalytics();

  async function handleResetPassword() {
    try {
      analytics?.track('Click', {
        id: 'forgot-password-button',
        type: 'BUTTON',
        parent_id: 'Forgot Password',
        title: t('forgot-password', 'forgot-password-button')
      });
      const output = await resetPassword({ username: email });
      handleResetPasswordNextSteps(output);
    } catch (error) {
      console.log(error);
    }
  }

  function handleResetPasswordNextSteps(output: ResetPasswordOutput) {
    const { nextStep } = output;
    switch (nextStep.resetPasswordStep) {
      case 'CONFIRM_RESET_PASSWORD_WITH_CODE':
        const codeDeliveryDetails = nextStep.codeDeliveryDetails;
        console.log(
          `Confirmation code was sent to ${codeDeliveryDetails.deliveryMedium}`
        );
        analytics?.track('Password Reset Email Sent');
        setConfirmationCodeSent(true);

        analytics?.track('Element Visible', {
          id: 'code-input',
          type: 'TEXT',
          parent_id: 'Forgot Password',
          title: t('forgot-password', 'code-placeholder')
        });

        analytics?.track('Element Visible', {
          id: 'new-password-input',
          type: 'TEXT',
          parent_id: 'Forgot Password',
          title: t('forgot-password', 'new-password-placeholder')
        });

        analytics?.track('Element Visible', {
          id: 'confirm-password-input',
          type: 'TEXT',
          parent_id: 'Forgot Password',
          title: t('forgot-password', 'confirm-password-placeholder')
        });

        analytics?.track('Element Visible', {
          id: 'submit-code-button',
          type: 'BUTTON',
          parent_id: 'Forgot Password',
          title: t('forgot-password', 'submit-code-button')
        });

        setSnackbarMessage(`Code sent to ${email}.`);
        setSnackbarOpen(true);
        break;
      case 'DONE':
        console.log('Successfully reset password.');
        break;
    }
  }

  async function handleConfirmResetPassword() {
    try {
      analytics?.track('Click', {
        id: 'submit-code-button',
        type: 'BUTTON',
        parent_id: 'Forgot Password',
        title: t('forgot-password', 'submit-code-button')
      });
      await confirmResetPassword({
        username: email,
        confirmationCode,
        newPassword,
      });
    } catch (error) {
      console.log(error);
    } finally {
      analytics?.track('Password Reset Confirmed');
      setSnackbarMessage('Password reset.');
      setSnackbarOpen(true);
      setTimeout(() => {
        router.push('/sign-in');
      }, 1000);
    }
  }

  const handleLangChange = (event: SelectChangeEvent) => {
    analytics?.track('Language Changed');
    router.push(`/${event.target.value}/forgot-password`);
  };

  const handleBack = () => {
    analytics?.track('Click', {
      id: 'forgot-password-back-button',
      type: 'BUTTON',
      parent_id: 'Forgot Password',
      title: t('forgot-password', 'forgot-password-back-button')
    });
    router.push('/sign-in');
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
        size="small"
        aria-label="close"
        color="inherit"
        onClick={handleSnackbarClose}
      >
        <CloseIcon fontSize="small" />
      </IconButton>
    </>
  );

  useEffect(() => {
    if (analytics) {
      try {
        analytics.page('Forgot Password');
        
        analytics.track('Element Visible', {
          id: 'email-input',
          type: 'TEXT',
          parent_id: 'Forgot Password',
          title: t('sign-in', 'email-placeholder')
        });

        analytics.track('Element Visible', {
          id: 'forgot-password-button',
          type: 'BUTTON',
          parent_id: 'Forgot Password',
          title: t('forgot-password', 'forgot-password-button')
        });

        analytics.track('Element Visible', {
          id: 'forgot-password-back-button',
          type: 'BUTTON',
          parent_id: 'Forgot Password',
          title: t('forgot-password', 'forgot-password-back-button')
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
            width="171"
            height="32"
            alt="GrowthDay logo"
            style={{
              marginBottom: '25px',
              marginTop: '35px',
            }}
          />
          {confirmationCodeSent ? (
            <>
              <Typography
                variant="h5"
                component="h1"
                sx={{
                  mb: 1,
                  fontWeight: 500,
                }}
              >
                {t('forgot-password', 'enter-code')}
              </Typography>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleConfirmResetPassword();
                }}
              >
                <TextField
                  id="code-input"
                  data-testid="code-input"
                  type="text"
                  placeholder={t('forgot-password', 'code-placeholder')}
                  sx={{
                    mb: 1,
                    width: '100%',
                  }}
                  value={confirmationCode}
                  onChange={(e) => setConfirmationCode(e.target.value)}
                />
                <Box
                  sx={{
                    mb: 4,
                  }}
                >
                  <Typography
                    variant="body2"
                    sx={{
                      fontWeight: 400,
                      textDecoration: 'underline',
                      cursor: 'pointer',
                    }}
                    onClick={handleResetPassword}
                  >
                    {t('forgot-password', 'resend-code')}
                  </Typography>
                </Box>
                <TextField
                  data-testid='new-password'
                  type={passwordVisible ? 'text' : 'password'}
                  placeholder={t('forgot-password', 'new-password-placeholder')}
                  sx={{
                    mb: 2,
                    width: '100%',
                  }}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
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
                <TextField
                  id="confirm-password-input"
                  data-testid="confirm-password"
                  type="password"
                  placeholder={t(
                    'forgot-password',
                    'confirm-password-placeholder'
                  )}
                  sx={{
                    mb: 2,
                    width: '100%',
                  }}
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                />
                <Stack gap={4} sx={{ mt: 2 }}>
                  <Button
                    type="submit"
                    id="submit-code-button"
                    data-testid="submit-code-button"
                    variant="contained"
                    size="large"
                    sx={{
                      textTransform: 'none',
                      fontWeight: '400',
                      width: '100%',
                      borderRadius: '25px',
                    }}
                  >
                    {t('forgot-password', 'submit-code-button')}
                  </Button>
                  <Typography
                    sx={{
                      fontWeight: '300',
                      fontSize: '0.7em',
                      justifySelf: 'flex-end',
                    }}
                  >
                    {t('forgot-password', 'spam-warning')}{' '}
                    <Link
                      style={{ textDecoration: 'underline', color: 'black' }}
                      href="mailto:support@growthday.com"
                    >
                      support@growthday.com.
                    </Link>
                  </Typography>
                </Stack>
              </form>
            </>
          ) : (
            <>
              <Typography
                variant="h5"
                component="h1"
                sx={{
                  mb: 1,
                  fontWeight: 500,
                }}
              >
                {t('forgot-password', 'forgot-password-header')}
              </Typography>

              <Typography
                variant="body2"
                sx={{
                  mb: 3,
                  color: 'rgba(0,0,0,0.6)',
                }}
              >
                {t('forgot-password', 'forgot-password-text')}
              </Typography>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleResetPassword();
                }}
              >
                <TextField
                  data-testid="email-input"
                  id="email-input"
                  type="email"
                  placeholder={t('sign-in', 'email-placeholder')}
                  sx={{
                    mb: 2,
                    width: '100%',
                  }}
                  value={email}
                  onClick={() => {
                    analytics?.track('Click', {
                      id: 'email-input',
                      type: 'TEXT',
                      parent_id: 'Sign In',
                      title: t('sign-in', 'email-placeholder')
                    });
                  }}
                  onChange={(e) => setEmail(e.target.value)}
                />
                <Stack gap={1}>
                  <Button
                    type="submit"
                    id="forgot-password-button"
                    data-testid="forgot-password-button"
                    variant="contained"
                    size="large"
                    sx={{
                      textTransform: 'none',
                      fontWeight: '400',
                      width: '100%',
                      borderRadius: '25px',
                    }}
                  >
                    {t('forgot-password', 'forgot-password-button')}
                  </Button>
                  <Button
                    id="forgot-password-back-button"
                    data-testid="forgot-password-back-button"
                    variant="text"
                    size="large"
                    sx={{
                      textTransform: 'none',
                      fontWeight: '400',
                      width: '100%',
                      borderRadius: '25px',
                    }}
                    onClick={handleBack}
                  >
                    {t('forgot-password', 'forgot-password-back-button')}
                  </Button>
                </Stack>
              </form>
            </>
          )}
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
          <FormControl variant="standard" sx={{ m: 1 }}>
            <Select
              sx={{
                fontWeight: '300',
                fontSize: '0.7em',
              }}
              disableUnderline
              id="lang-select"
              value={lang}
              label="lang"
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
      <Snackbar
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
        open={snackbarOpen}
        autoHideDuration={5000}
        onClose={handleSnackbarClose}
        message={snackbarMessage}
        action={snackbarAction}
      >
        <Alert
          data-testid="alert"
          onClose={handleSnackbarClose}
          severity={snackbarSeverity as any}
          variant="filled"
          sx={{ width: '100%' }}
        >
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </>
  );
}
