import { streamCurrentUserProfile } from '@/app/[lang]/(shell)/profile/api/user-profile/read/server';
import { auth } from '@/auth';
import { getServerGraphqlClient } from '@/libs/amplify/server';
import { getServerQueryClient } from '@/libs/react-query/server';
import { Trans } from '@lingui/macro';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Divider from '@mui/material/Divider';
import { UserInfoForm } from '@/app/[lang]/(shell)/settings/sign-in-and-security/components/user-info-form';
import { LoginInfoForm } from '@/app/[lang]/(shell)/settings/sign-in-and-security/components/login-info-form';
import { PageProps } from '@/types';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import type { Metadata } from 'next';
import { getI18nServer } from '@/i18n/server/i18n-server';

// Note that environment variables cannot be destructured for client-side usage
// due to the way Next.js handles environment variable exposure. Client-side
// environment variables must be explicitly accessed through `process.env`
// with the appropriate `NEXT_PUBLIC_` prefix.
const APP_URL = process.env.NEXT_PUBLIC_APP_URL;

export async function generateMetadata({
  params
}: PageProps): Promise<Metadata> {
  const i18n = await getI18nServer(params.lang);
  const title = i18n.t({
    id: 'settings.sign-in-and-security.meta.title',
    message: 'Sign In And Security | GrowthDay Personal Development'
  });
  const description = i18n.t('app.description');
  return {
    title,
    description,
    metadataBase: APP_URL ? new URL(APP_URL) : null,
    openGraph: {
      title,
      description,
      images: []
    },
    twitter: {
      title,
      description,
      images: []
    }
  };
}

/**
 * Page for sign in and security section of settings
 * Provides forms to update user information and login credentials
 */
export default async function SignInAndSecurityPage({ params }: PageProps) {
  // Set up server i18n instance to use translation
  await getI18nServer(params.lang);
  const session = await auth();
  const graphqlClient = await getServerGraphqlClient();
  await streamCurrentUserProfile(graphqlClient, session);

  return (
    <HydrationBoundary state={dehydrate(getServerQueryClient())}>
      <Box>
        <Typography
          data-testid="sign-in-and-security-title"
          variant="h5"
          component="h1"
          fontWeight={600}
        >
          <Trans id="settings.sign-in-and-security.title">
            Sign In And Security
          </Trans>
        </Typography>
        <Divider sx={{ my: 3 }} />
        <Box maxWidth={'sm'}>
          <UserInfoForm />
          <Box mt={7}>
            <Typography
              data-testid="sign-in-and-security-title"
              variant="h6"
              component="h2"
              mb={4}
              fontWeight={600}
            >
              <Trans id="settings.sign-in-and-security.login-title">
                Login
              </Trans>
            </Typography>
            <LoginInfoForm />
          </Box>
        </Box>
      </Box>
    </HydrationBoundary>
  );
}
