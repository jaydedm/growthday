import { CatalogFormatter, MessageType } from '@lingui/conf';
import { flatten, transform as unflatten } from 'dottie';

type CatalogDictionary = {
  [key: string]: string | CatalogDictionary;
};

const keysToClear: string[] = [];

function formatter(): CatalogFormatter {
  return {
    catalogExtension: '.json',
    serialize(catalog, { existing, locale, sourceLocale }) {
      const existingCatalog = flatten(JSON.parse(existing ?? '{}')) as Record<
        string,
        string
      >;
      let outputCatalog: CatalogDictionary = {};
      for (let key in catalog) {
        const existingTranslation = existingCatalog[key];

        let newTranslation =
          (sourceLocale === locale
            ? catalog[key].message
            : catalog[key].translation) || '';

        if (newTranslation === key) {
          newTranslation = '';
        }

        if (!newTranslation) {
          newTranslation = existingTranslation || '';
        }

        if (
          sourceLocale === locale &&
          newTranslation &&
          existingTranslation !== newTranslation
        ) {
          keysToClear.push(key);
        }

        if (sourceLocale !== locale && keysToClear.includes(key)) {
          newTranslation = '';
        }

        outputCatalog[key] = newTranslation;
      }
      outputCatalog = unflatten(outputCatalog);

      return JSON.stringify(outputCatalog, null, 2);
    },
    parse(content) {
      let outputCatalog: Record<string, MessageType> = {};
      const catalog = flatten(JSON.parse(content)) as Record<string, string>;
      for (let key in catalog) {
        outputCatalog[key] = {
          translation: catalog[key],
          obsolete: false,
          message: '',
          origin: []
        };
      }
      return outputCatalog;
    }
  };
}

export { formatter };
