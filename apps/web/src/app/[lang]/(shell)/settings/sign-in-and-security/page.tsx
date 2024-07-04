'use client';

import { Trans } from '@lingui/macro';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Divider from '@mui/material/Divider';
import { UserInfoForm } from '@/app/[lang]/(shell)/settings/sign-in-and-security/components/user-info-form';
import { useGetUserAttributes } from '@/app/[lang]/(shell)/settings/sign-in-and-security/api/user-attributes/read';
import { LoadingSkeleton } from '@/app/[lang]/(shell)/settings/sign-in-and-security/components/loading-skeleton';
import { LoginInfoForm } from '@/app/[lang]/(shell)/settings/sign-in-and-security/components/login-info-form/login-info-form';

/**
 * Page for sign in and security section of settings
 * Provides forms to update user information and login credentials
 */
export default function SignInAndSecurityPage() {
  const { data: userAttributes, isLoading } = useGetUserAttributes();

  return (
    <Box>
      <Typography
        data-testid="sign-in-and-security-title"
        variant="h5"
        component="h1"
      >
        <Trans id="settings.sign-in-and-security.title">
          Sign In And Security
        </Trans>
      </Typography>
      <Divider sx={{ my: 3 }} />
      <Box maxWidth={400}>
        {isLoading ? (
          <LoadingSkeleton />
        ) : (
          <>
            <UserInfoForm attributes={userAttributes} />
            <Box mt={7}>
              <Typography
                data-testid="sign-in-and-security-title"
                variant="h6"
                component="h2"
                mb={4}
              >
                <Trans id="settings.sign-in-and-security.login-title">
                  Login
                </Trans>
              </Typography>
              <LoginInfoForm attributes={userAttributes} />
            </Box>
          </>
        )}
      </Box>
    </Box>
  );
}
