import { toProductNamespace } from './mapping';
import { ProductNamespace } from './types';
import { readCsv, reduceToObject, writeJsonToFile } from './common';

const CSV_INPUT = './data/product-namespaces.csv';
const JSON_OUTPUT = './output/strapi-product-namespaces.json';

/**
 * Asynchronously reads a CSV containing a list of products namespaces exported
 * from Airtable, transforms the records into a list of `Product-namespace`s
 * in the structure that is understood by Strapi Import/Export plugin:
 *
 * ```json
 * {
 *   "version": 2,
 *   "data": {
 *     "api::product-namespace.product-namespace": {
 *       "1": {
 *         "name": "Apple Pro Monthly"
 *       }
 *     }
 *   }
 * }```
 *
 * @see {@link https://market.strapi.io/plugins/strapi-plugin-import-export-entries}
 */
export const processCsv = async (filePath: string) => {
  const productsNamespaces: ProductNamespace[] = [];

  readCsv(filePath);

  for await (const row of readCsv(filePath)) {
    try {
      productsNamespaces.push(toProductNamespace(row));
    } catch (error: any) {
      console.error(error);
    }
  }

  const strapiNamespaces = sortByName(uniqueByName(productsNamespaces));

  const strapiProducts = {
    version: 2,
    data: {
      'api::product-namespace.product-namespace':
        reduceToObject(strapiNamespaces)
    }
  };

  writeJsonToFile(strapiProducts, JSON_OUTPUT);

  console.dir(strapiProducts, { depth: null, colors: true });
};

function uniqueByName(list: ProductNamespace[]): ProductNamespace[] {
  return Array.from(
    new Map(list.map((it) => [it.name.toLowerCase(), it])).values()
  );
}

function sortByName(list: ProductNamespace[]): ProductNamespace[] {
  return list.sort((a, b) => {
    if (a.name < b.name) return -1;
    if (a.name > b.name) return 1;
    return 0;
  });
}

// Run the function
processCsv(CSV_INPUT);
