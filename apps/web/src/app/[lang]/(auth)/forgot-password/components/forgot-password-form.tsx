'use client';

import { LanguageSwitcher } from '@/components/language-switcher';
import { Trans } from '@lingui/macro';
import { useLingui } from '@lingui/react';
import { useState, useEffect } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  resetPassword,
  type ResetPasswordOutput,
  confirmResetPassword,
} from 'aws-amplify/auth';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import InputAdornment from '@mui/material/InputAdornment';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import VisibilityIcon from '@mui/icons-material/VisibilityOutlined';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOffOutlined';
import logoWithText from '@/assets/images/logo-with-text.svg';
import { useRudderStackAnalytics } from '@/hooks/use-rudder-analytics';
import { useSnackbarStore } from '@/stores/use-snackbar-store';

export default function ForgotPasswordForm() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState<string>('');
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [confirmNewPassword, setConfirmNewPassword] = useState<string>('');
  const [confirmationCodeSent, setConfirmationCodeSent] =
    useState<boolean>(false);
  const [confirmationCode, setConfirmationCode] = useState<string>('');
  const analytics = useRudderStackAnalytics();
  const { create: createSnackbar } = useSnackbarStore();

  const { i18n } = useLingui();

  async function handleResetPassword() {
    try {
      analytics?.track('Click', {
        id: 'send-code-button',
        type: 'BUTTON',
        parent_id: 'Forgot Password',
        title: i18n.t('forgot-password.send-code-button'),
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
          title: i18n.t('forgot-password.code-placeholder'),
        });

        analytics?.track('Element Visible', {
          id: 'new-password-input',
          type: 'TEXT',
          parent_id: 'Forgot Password',
          title: i18n.t('forgot-password.new-password-placeholder'),
        });

        analytics?.track('Element Visible', {
          id: 'confirm-password-input',
          type: 'TEXT',
          parent_id: 'Forgot Password',
          title: i18n.t('forgot-password.confirm-password-placeholder'),
        });

        analytics?.track('Element Visible', {
          id: 'submit-code-button',
          type: 'BUTTON',
          parent_id: 'Forgot Password',
          title: i18n.t('forgot-password.submit-code-button'),
        });

        createSnackbar('success', i18n.t('forgot-password.email-sent-message'));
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
        title: i18n.t('forgot-password.submit-code-button'),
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

      createSnackbar(
        'success',
        i18n.t('forgot-password.password-reset-message')
      );
      setTimeout(() => {
        router.push('/sign-in');
      }, 1000);
    }
  }

  const handleBack = () => {
    analytics?.track('Click', {
      id: 'forgot-password-back-button',
      type: 'BUTTON',
      parent_id: 'Forgot Password',
      title: i18n.t('forgot-password.forgot-password-back-button'),
    });
    router.push('/sign-in');
  };

  useEffect(() => {
    if (analytics) {
      try {
        analytics.page('Forgot Password');

        analytics.track('Element Visible', {
          id: 'email-input',
          type: 'TEXT',
          parent_id: 'Forgot Password',
          title: i18n.t('sign-in.email-placeholder'),
        });

        analytics.track('Element Visible', {
          id: 'send-code-button',
          type: 'BUTTON',
          parent_id: 'Forgot Password',
          title: i18n.t('forgot-password.send-code-button'),
        });

        analytics.track('Element Visible', {
          id: 'forgot-password-back-button',
          type: 'BUTTON',
          parent_id: 'Forgot Password',
          title: i18n.t('forgot-password.forgot-password-back-button'),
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
              <Trans id="forgot-password.enter-code">
                Enter the 6-digit code
              </Trans>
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
                placeholder={i18n.t('forgot-password.code-placeholder')}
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
                  <Trans id="forgot-password.resend-code">Resend code</Trans>
                </Typography>
              </Box>
              <TextField
                data-testid="new-password"
                type={passwordVisible ? 'text' : 'password'}
                placeholder={i18n.t('forgot-password.new-password-placeholder')}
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
                        <VisibilityIcon
                          onClick={() => setPasswordVisible(false)}
                        />
                      ) : (
                        <VisibilityOffIcon
                          onClick={() => setPasswordVisible(true)}
                        />
                      )}
                    </InputAdornment>
                  ),
                }}
              />
              <TextField
                id="confirm-password-input"
                data-testid="confirm-password"
                type="password"
                placeholder={i18n.t(
                  'forgot-password.confirm-password-placeholder'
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
                  <Trans id="forgot-password.submit-code-button">Submit</Trans>
                </Button>
                <Typography
                  sx={{
                    fontWeight: '300',
                    fontSize: '0.7em',
                    justifySelf: 'flex-end',
                  }}
                >
                  <Trans id="forgot-password.spam-warning">
                    It&apos;s also possible that the email may arrive in your
                    spam folder. If you still are having problems accessing your
                    account please reach out to{' '}
                    <Link
                      style={{ textDecoration: 'underline', color: 'black' }}
                      href="mailto:support@growthday.com"
                    >
                      support@growthday.com.
                    </Link>
                  </Trans>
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
              <Trans id="forgot-password.forgot-password-header">
                Forgot your password?
              </Trans>
            </Typography>

            <Typography
              variant="body2"
              sx={{
                mb: 3,
                color: 'rgba(0,0,0,0.6)',
              }}
            >
              <Trans id="forgot-password.forgot-password-text">
                Don&apos;t worry, it happens. Just tell us your email address
                and we&apos;ll send a verification code to it.
              </Trans>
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
                placeholder={i18n.t('sign-in.email-placeholder')}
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
                    title: i18n.t('sign-in.email-placeholder'),
                  });
                }}
                onChange={(e) => setEmail(e.target.value)}
              />
              <Stack gap={1}>
                <Button
                  type="submit"
                  id="send-code-button"
                  data-testid="send-code-button"
                  variant="contained"
                  size="large"
                  sx={{
                    textTransform: 'none',
                    fontWeight: '400',
                    width: '100%',
                    borderRadius: '25px',
                  }}
                >
                  <Trans id="forgot-password.send-code-button">Next</Trans>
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
                  <Trans id="forgot-password.forgot-password-back-button">
                    Back
                  </Trans>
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
          <Trans id="sign-in.copyright">
            &copy; 2024 GrowthDay. All Rights Reserved.
          </Trans>
        </Typography>
        <LanguageSwitcher trackParentId="Forgot Password Page" />
      </Box>
    </>
  );
}
