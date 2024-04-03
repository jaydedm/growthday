import { I18nProvider } from '@/i18n';
import { i18nConfig } from '@/i18n/config';
import { getI18nServer, getI18nServerData } from '@/i18n/server';
import { dir } from '@/i18n/utils/dir';
import { LayoutProps } from '@/types';
import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import Script from 'next/script';
import { Providers } from './providers';
import InitializeDataDog from '@/utils/initialize-datadog';

const { APP_URL, RUDDERSTACK_DATA_PLANE_URL, RUDDERSTACK_WRITE_KEY } =
  process.env;

const rudderStackProps = {
  writeKey: RUDDERSTACK_WRITE_KEY,
  dataPlaneURL: RUDDERSTACK_DATA_PLANE_URL,
};

const inter = Inter({ subsets: ['latin'] });

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
};

export async function generateMetadata({
  params,
}: LayoutProps): Promise<Metadata> {
  const i18n = await getI18nServer(params.lang);
  const title = i18n.t('app.title');
  const description = i18n.t('app.description');
  const appUrl = process.env.APP_URL;
  return {
    title,
    description,
    metadataBase: appUrl ? new URL(appUrl) : null,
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
  const i18n = await getI18nServer(lang);
  const i18nSetupData = getI18nServerData(i18n);
  return (
    <html lang={lang} dir={dir(lang)}>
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
        <InitializeDataDog />
        <I18nProvider {...i18nSetupData}>
          <Providers rudderStackProps={rudderStackProps}>{children}</Providers>
        </I18nProvider>
      </body>
    </html>
  );
}
