import { toProduct } from './mapping';
import { Product } from './types';
import { readCsv, reduceToObject, writeJsonToFile } from './common';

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
 *         "name": "Apple Pro Monthly",
 *         "productNamespace": "01_Mastery_month_GD_Direct",
 *         "source": "APP_STORE",
 *         "billingInterval": "MONTH",
 *         "billingUnit": "GD",
 *         "productCategory": "CORE_APP_SUBSCRIPTION",
 *         "priceId": null,
 *         "productId": null,
 *         "entitlement": [2]
 *       }
 *     }
 *   }
 * }```
 *
 * @see {@link https://market.strapi.io/plugins/strapi-plugin-import-export-entries}
 */
export const processCsv = async (filePath: string) => {
  const products: Product[] = [];

  for await (const row of readCsv(filePath)) {
    try {
      products.push(toProduct(row));
    } catch (error: any) {
      console.error(error);
    }
  }

  const strapiProducts = {
    version: 2,
    data: {
      'api::product.product': reduceToObject(sortByProductNamespace(products))
    }
  };

  writeJsonToFile(strapiProducts, JSON_OUTPUT);

  console.dir(strapiProducts, { depth: null, colors: true });
};

function sortByProductNamespace(list: Product[]): Product[] {
  return list.sort((a, b) => {
    // sort by product namespace, e.g. `01_Mastery_monthly`
    if (a.productNamespace !== b.productNamespace) {
      return a.productNamespace - b.productNamespace;
    }
    // then sort by name
    return a.name.localeCompare(b.name);
  });
}

// Run the function
processCsv(CSV_INPUT);
