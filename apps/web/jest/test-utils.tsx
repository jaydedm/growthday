import { I18nProvider } from '@/i18n';
import { i18nConfig } from '@/i18n/config';
import { theme } from '@/utils/theme';
import { Messages } from '@lingui/core';
import { flatten } from 'dottie';
import { ReactNode } from 'react';
import {
  queryByAttribute,
  render as rtlRender,
  RenderOptions,
  RenderResult,
} from '@testing-library/react';
import { Experimental_CssVarsProvider as CssVarsProvider } from '@mui/material/styles';
import { getQueryClient } from '@/utils/react-query-client';
import { QueryClientProvider } from '@tanstack/react-query';
import { Amplify } from 'aws-amplify';
import config from '@/amplifyconfiguration.json';

Amplify.configure(config, { ssr: true });

type CatalogDictionary = {
  [key: string]: string | CatalogDictionary;
};

const mockAnalytics = jest.fn();
mockAnalytics.mockReturnValue({
  track: jest.fn(),
  page: jest.fn()
});
(global as any).analytics = mockAnalytics as any;
analytics = window.analytics = mockAnalytics as any;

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
      [locale]: flatten(catalog) as Messages,
    },
  };
  function wrapper({ children }: { children: ReactNode }) {
    const queryClient = getQueryClient();
    return (
      <I18nProvider {...setupI18nProps}>
        <QueryClientProvider client={queryClient}>
          <CssVarsProvider theme={theme}>
            {children}
          </CssVarsProvider>
        </QueryClientProvider>
      </I18nProvider>
    );
  }
  return rtlRender(ui, { wrapper, ...options });
}

const getById = queryByAttribute.bind(null, 'id');

export * from '@testing-library/react';
export { render, getById };
