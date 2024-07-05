import { getColorModeServer } from '@/actions/get-color-mode-server';
import { getCurrentUserServer } from '@/actions/get-current-user-server';
import { auth } from '@/auth';
import { i18nConfig } from '@/i18n/config';
import { getI18nServer, getI18nServerData } from '@/i18n/server';
import { dir } from '@/i18n/utils/dir';
import { LayoutProps } from '@/types';
import { InitializeDayjs, setupDayjsLocale } from '@/utils/initialize-dayjs';
import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import Script from 'next/script';
import { Providers } from './providers';
import './global.scss';

const { APP_URL } = process.env;

const inter = Inter({ subsets: ['latin'] });

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export async function generateMetadata({
  params,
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
      images: [],
    },
    twitter: {
      title,
      description,
      images: [],
    },
  };
}

export function generateStaticParams() {
  return i18nConfig.locales.map((lang) => ({ lang }));
}

export default async function RootLayout({
  children,
  params: { lang },
}: LayoutProps) {
  const [i18n, session, colorMode] = await Promise.all([
    getI18nServer(lang),
    auth(),
    getColorModeServer(),
    setupDayjsLocale(lang),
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
        <Script id="bufferEvents">
          {`
            analytics = window.analytics = [];
            var methods = [
              'load',
              'page',
              'track',
              'identify',
              'alias',
              'group',
              'ready',
              'reset',
              'getAnonymousId',
              'setAnonymousId',
              'getUserId',
              'getUserTraits',
              'getGroupId',
              'getGroupTraits',
              'startSession',
              'endSession',
              'getSessionId',
            ];
            for (var i = 0; i < methods.length; i++) {
              var method = methods[i];
              analytics[method] = (function (methodName) {
                return function () {
                  analytics.push([methodName].concat(Array.prototype.slice.call(arguments)));
                };
              })(method);
            }
        `}
        </Script>
      </head>
      <body className={inter.className}>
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
