'use server';

import { Messages } from '@lingui/core';

export async function loadCatalog(locale: string) {
  try {
    const catalog = await import(`@lingui/loader!~/locales/${locale}.json`);
    return catalog.messages as Messages;
  } catch (e) {
    console.error(`No catalog for locale "${locale}"`);
    return {};
  }
}
