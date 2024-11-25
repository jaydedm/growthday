import fs from 'fs';
import { parse } from 'csv-parse';
import path from 'path';
import { toProduct } from './mapping';
import { Product } from './types';

const CSV_INPUT = './data/products.csv';
const JSON_OUTPUT = './output/strapi-products.json';

/**
 * Asynchronously reads a CSV containing a list of products exported from Airtable,
 * transforms the records into a list of `Product`s in the structure
 * that is understood by Strapi Import/Export plugin:
 *
 * ```json
 * {
 *   "version": 2,
 *   "data": {
 *     "api::product.product": {
 *       "1": {
 *         "title": "Apple Pro Monthly",
 *         "productNamespace": "01_Pro_month_GD",
 *         "source": "APP_STORE",
 *         "frequency": "MONTH",
 *         "priceId": null,
 *         "productId": null,
 *         "entitlement": 2
 *       }
 *     }
 *   }
 * }```
 *
 * @see {@link https://market.strapi.io/plugins/strapi-plugin-import-export-entries}
 */
export const processCsv = async (filePath: string) => {
  const products: Product[] = [];
  const parser = fs.createReadStream(path.join(__dirname, filePath)).pipe(
    parse({
      columns: (header) => header.map((it) => it.toLowerCase()),
      delimiter: ';'
    })
  );

  for await (const row of parser) {
    try {
      products.push(toProduct(row));
    } catch (error: any) {
      console.error(error);
    }
  }

  const strapiProducts = {
    version: 2,
    data: {
      'api::product.product': reduceToObject(sortByTitle(products))
    }
  };

  const json = JSON.stringify(strapiProducts, null, 2);

  fs.writeFile(JSON_OUTPUT, json, 'utf8', (err) => {
    if (err) {
      console.error('Error writing file:', err);
      return;
    }
    console.info('JSON data has been written to data.json');
  });

  console.dir(strapiProducts, { depth: null, colors: true });

  return json;
};

function sortByTitle(list: Product[]): Product[] {
  return list.sort((a, b) => {
    if (a.title < b.title) return -1;
    if (a.title > b.title) return 1;
    return 0;
  });
}

function reduceToObject<T>(list: T[]): Record<number, T> {
  return list.reduce(
    (acc, item, index) => {
      acc[index + 1] = {
        id: index + 1,
        ...item
      };
      return acc;
    },
    {} as Record<number, T>
  );
}

// Run the function
processCsv(CSV_INPUT);
