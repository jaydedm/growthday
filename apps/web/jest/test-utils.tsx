import { I18nProvider } from '@/i18n';
import { i18nConfig } from '@/i18n/config';
import { theme } from '@/utils/theme';
import { Messages } from '@lingui/core';
import { flatten } from 'dottie';
import { SessionProvider } from 'next-auth/react';
import { ReactNode } from 'react';
import {
  queryByAttribute,
  render as rtlRender,
  RenderOptions,
  RenderResult
} from '@testing-library/react';
import { Experimental_CssVarsProvider as CssVarsProvider } from '@mui/material/styles';
import { getQueryClient } from '@/libs/react-query/client';
import { QueryClientProvider } from '@tanstack/react-query';
import { Amplify } from 'aws-amplify';
import outputs from '@/__generated__/amplify_outputs.json';
import { AppSnackbarProvider } from '@/providers/app-snackbar-provider';
import { InitializeDayjs } from '@/libs/dayjs';

Amplify.configure(outputs, { ssr: true });

type CatalogDictionary = {
  [key: string]: string | CatalogDictionary;
};

export const testQueryClient = getQueryClient();

function render(
  ui: ReactNode,
  options?: Omit<RenderOptions, 'queries'> & {
    locale?: string;
    catalog?: CatalogDictionary;
  }
): RenderResult {
  const locale = options?.locale || i18nConfig.defaultLocale;
  const catalog = options?.catalog || {};
  const setupI18nProps = {
    locale,
    locales: [locale],
    messages: {
      [locale]: flatten(catalog) as Messages
    }
  };
  function wrapper({ children }: { children: ReactNode }) {
    return (
      <SessionProvider>
        <InitializeDayjs lang={locale} />
        <I18nProvider {...setupI18nProps}>
          <QueryClientProvider client={testQueryClient}>
            <CssVarsProvider theme={theme}>
              <AppSnackbarProvider />
              {children}
            </CssVarsProvider>
          </QueryClientProvider>
        </I18nProvider>
      </SessionProvider>
    );
  }
  return rtlRender(ui, { wrapper, ...options });
}

const getById = queryByAttribute.bind(null, 'id');

export * from '@testing-library/react';
export { render, getById };
