import { I18nProvider } from "@/i18n";
import { i18nConfig } from "@/i18n/config";
import { getI18nServer, getI18nServerData } from "@/i18n/server";
import { dir } from "@/i18n/utils/dir";
import CssBaseline from "@mui/material/CssBaseline";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Script from "next/script";
import { ReactNode } from "react";
import { Providers } from "./providers";

const inter = Inter({ subsets: ["latin"] });

interface RootLayoutProps {
  params: {
    lang: string;
  };
  children: ReactNode;
}

export async function generateMetadata({
  params,
}: RootLayoutProps): Promise<Metadata> {
  const i18n = await getI18nServer(params.lang);
  const title = i18n.t({
    id: "app.title",
    message: "GrowthDay Personal Development",
  });
  const description = i18n.t({
    id: "app.description",
    message:
      "Introducing GrowthDay, the world's first all-in-one personal development app for achieving your full potential! All your habit tracking, journaling, goal planning, courses, and life coaching in one place. Because self-improvement should be a way of life!",
  });
  return {
    title,
    description,
    metadataBase: new URL(process.env.APP_URL ?? ""),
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
}: RootLayoutProps) {
  const i18n = await getI18nServer(lang);
  const i18nSetupData = getI18nServerData(i18n);
  return (
    <html lang={lang} dir={dir(lang)}>
      <head>
        <Script id="bufferEvents">
          {`
            window.rudderanalytics = [];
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
              window.rudderanalytics[method] = (function (methodName) {
                return function () {
                  window.rudderanalytics.push([methodName].concat(Array.prototype.slice.call(arguments)));
                };
              })(method);
            }
        `}
        </Script>
      </head>
      <body className={inter.className}>
        <CssBaseline />
        <I18nProvider {...i18nSetupData}>
          <Providers>{children}</Providers>
        </I18nProvider>
      </body>
    </html>
  );
}

export const dynamic = "force-dynamic";
