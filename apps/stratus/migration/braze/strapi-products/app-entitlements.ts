import { toEntitlement, toProductNamespace } from './mapping';
import { Entitlement, ProductNamespace } from './types';
import { readCsv, reduceToObject, writeJsonToFile } from './common';

const CSV_INPUT = './data/entitlements.csv';
const JSON_OUTPUT = './output/strapi-entitlements.json';

/**
 * Asynchronously reads a CSV containing a list of entitlements merged
 * from Airtable and RevenueCat, transforms the records into a list of
 * `Entitlement`s in the structure that is understood
 * by Strapi Import/Export plugin:
 *
 * ```json
 * {
 *   "version": 2,
 *   "data": {
 *     "api::entitlement.entitlement": {
 *       "1": {
 *         "identifier": "Apple Pro Monthly",
 *         "revenueCatEntitlementId": "Apple Pro Monthly"
 *       }
 *     }
 *   }
 * }```
 *
 * @see {@link https://market.strapi.io/plugins/strapi-plugin-import-export-entries}
 */
export const processCsv = async (filePath: string) => {
  const entitlements: Entitlement[] = [];

  readCsv(filePath);

  for await (const row of readCsv(filePath)) {
    try {
      entitlements.push(toEntitlement(row));
    } catch (error: any) {
      console.error(error);
    }
  }

  const strapiEntitlements = {
    version: 2,
    data: {
      'api::entitlement.entitlement': reduceToObject(
        sortByIdentifier(uniqueByName(entitlements))
      )
    }
  };

  writeJsonToFile(strapiEntitlements, JSON_OUTPUT);

  console.dir(strapiEntitlements, { depth: null, colors: true });
};

function uniqueByName(list: Entitlement[]): Entitlement[] {
  return Array.from(
    new Map(list.map((it) => [it.identifier.toLowerCase(), it])).values()
  );
}

function sortByIdentifier(list: Entitlement[]): Entitlement[] {
  return list.sort((a, b) => {
    if (a.identifier < b.identifier) return -1;
    if (a.identifier > b.identifier) return 1;
    return 0;
  });
}

// Run the function
processCsv(CSV_INPUT);
