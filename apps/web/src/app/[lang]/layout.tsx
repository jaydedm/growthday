import { getColorModeServer } from '@/actions/get-color-mode-server';
import { auth } from '@/auth';
import { i18nConfig } from '@/i18n/config';
import { getI18nServer, getI18nServerData } from '@/i18n/server';
import { dir } from '@/i18n/utils/dir';
import { FirstPromoterScript } from '@/libs/firstpromoter/initialize';
import { LayoutProps } from '@/types';
import { configureAmplifyServer } from '@/utils/amplify-utils-server';
import { setupDayjsLocale } from '@/utils/initialize-dayjs';
import { RudderStackScript } from '@/utils/initialize-rudderstack';
import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import Script from 'next/script';
import { Providers } from './providers';
import './global.scss';
import { AppLoadingBar } from '@/components/app-loading-bar';

const { APP_URL } = process.env;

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

// @ts-ignore
export const dynamic = 'force-dynamic';
