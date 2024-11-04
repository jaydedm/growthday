import { getColorModeServer } from '@/actions/get-color-mode-server';
import { getSubscriberInfoQuery } from '@/api/payments/get';
import { auth } from '@/auth';
import { AppLoadingBar } from '@/components/app-loading-bar';
import { i18nConfig } from '@/i18n/config';
import { getI18nServer, getI18nServerData } from '@/i18n/server';
import { dir } from '@/i18n/utils/dir';
import { register } from '@/instrumentation';
import {
  configureAmplifyServer,
  getServerGraphqlClient
} from '@/libs/amplify/server';
import { setupDayjsLocale } from '@/libs/dayjs';
import { FirstPromoterScript } from '@/libs/firstpromoter';
import { getServerQueryClient } from '@/libs/react-query/server';
import { RudderStackScript } from '@/libs/rudderstack';
import { BranchIOScript } from '@/libs/branch.io';
import { LayoutProps } from '@/types';
import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import Script from 'next/script';
import './global.scss';
import { Providers } from './providers';

// Note that environment variables cannot be destructured for client-side usage
// due to the way Next.js handles environment variable exposure. Client-side
// environment variables must be explicitly accessed through `process.env`
// with the appropriate `NEXT_PUBLIC_` prefix.
const APP_URL = process.env.NEXT_PUBLIC_APP_URL;

const inter = Inter({ subsets: ['latin'], display: 'swap' });

export const viewport = async (): Promise<Viewport> => {
  const colorScheme = await getColorModeServer();
  return {
    width: 'device-width',
    initialScale: 1,
    viewportFit: 'cover',
    colorScheme,
    themeColor: '#FF770E'
  };
};

register();
configureAmplifyServer();

export async function generateMetadata({
  params
}: LayoutProps): Promise<Metadata> {
  const i18n = await getI18nServer(params.lang);
  const title = i18n.t('app.title');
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

export function generateStaticParams() {
  return i18nConfig.locales.map((lang) => ({ lang }));
}

export default async function RootLayout({
  children,
  params: { lang }
}: LayoutProps) {
  const [i18n, session, colorMode] = await Promise.all([
    getI18nServer(lang),
    auth(),
    getColorModeServer(),
    setupDayjsLocale(lang)
  ]);

  const i18nSetupData = getI18nServerData(i18n);

  const graphqlClient = await getServerGraphqlClient();
  const queryClient = getServerQueryClient();

  if (session?.user) {
    queryClient.prefetchQuery(
      getSubscriberInfoQuery(graphqlClient, session.user.id)
    );
  }

  return (
    <html
      lang={lang}
      dir={dir(lang)}
      data-color-scheme={colorMode}
      data-mui-color-scheme={colorMode}
    >
      <head>
        <Script id="rudderstack-setup">{RudderStackScript}</Script>
        <Script id="firstpromoter-setup">{FirstPromoterScript}</Script>
        <Script id="branch.io-setup">{BranchIOScript}</Script>
      </head>
      <body className={inter.className}>
        <AppLoadingBar />
        <Providers
          session={session}
          lang={lang}
          i18nSetupData={i18nSetupData}
          colorMode={colorMode}
        >
          {children}
        </Providers>
      </body>
    </html>
  );
}
