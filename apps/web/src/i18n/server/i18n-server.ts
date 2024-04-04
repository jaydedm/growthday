import { I18n, setupI18n } from '@lingui/core';
import {
  getI18nContextInternal,
  setI18nContextInternal,
} from './i18n-server-context-internal';
import { loadCatalog } from './load-catalog';
import { I18nSetupData } from '../types';
import { cache } from 'react';

export const getI18nServer = cache(async (locale: string) => {
  const catalog = await loadCatalog(locale);
  const i18n = setupI18n({
    locale,
    messages: { [locale]: catalog },
  });
  if (!getI18nContextInternal()) {
    setI18nContextInternal(i18n);
  }
  return i18n;
});

export const getI18nServerData = (i18n: I18n): NonNullable<I18nSetupData> => {
  return {
    locale: i18n.locale,
    messages: {
      [i18n.locale]: i18n.messages,
    },
  };
};
