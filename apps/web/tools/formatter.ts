import { CatalogFormatter, MessageType } from '@lingui/conf';
import { flatten, transform as unflatten } from 'dottie';

type CatalogDictionary = {
  [key: string]: string | CatalogDictionary;
};

function formatter(): CatalogFormatter {
  return {
    catalogExtension: '.json',
    serialize(catalog, { existing, locale }) {
      const existingCatalog = flatten(JSON.parse(existing ?? '{}')) as Record<
        string,
        string
      >;
      let outputCatalog: CatalogDictionary = {};
      for (let key in catalog) {
        const { translation } = catalog[key];
        outputCatalog[key] =
          existingCatalog[key] || (translation && translation !== key)
            ? translation
            : '';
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
          origin: [],
        };
      }
      return outputCatalog;
    },
  };
}

export { formatter };
